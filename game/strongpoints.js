/* GENERATED from src/strongpoints.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Senses 2.7 — why men go into buildings.

   The complaint was fair: even on a small town map, sections fought AROUND the houses. They had
   nothing to go in for. The cover search treated a room like any other place with a wall in front of
   it, and it only ever looked for spots a pace from a wall — so the one position every manual on
   fighting in built-up areas describes, the rifleman standing back in the room, in its shadow, firing
   out through the window from a couple of metres inside it, was not a position the search could see.
   And nothing made that position hard to see from outside, which is the whole reason it is taught.

   Three things, each of them what a room actually is:

     THE SHADOW   By day the inside of a room is a few per cent as bright as the street. A man at the
                  window is a shape in a frame; a man two metres back from it is next to invisible
                  until he fires, and even his flash is inside the room. At night it turns round: a room
                  with a light burning in it is a lit box in a dark street, and the man in it is on show.
     THE PLACES   The search is given the rifleman's positions in every room near it: at the window,
                  and set back from it in the room's depth, each judged by the same geometry the rounds
                  use — what the threat can see of him kneeling, what he can see of the threat standing.
     THE WORTH    A position that is protected, has a view, and has a roof over it and a room around
                  it is worth walking further for than a pace of wall in the street.

   What this does not do: storeys. The map is one storey high, so the upper-floor window that in a
   real town is the best position on the street does not exist here. And a room is still a room when
   the thing coming at it is a tank gun or a rocket — the walls stop what they stop and no more, and a
   burst inside a room is worse than one outside it (grenades.js). Buildings are strong, not safe. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const coverPoints=P.coverPointsNear,adapted=P.adapted;

const HOLD={
 windowDepth:.9,           // metres inside a window: the man at the window
 setBack:2.3,              // metres inside it: the man in the room's shadow
 doorDepth:1.7,            // metres inside an outside door
 /* Cover-search worth, in the search's own units (a metre of walking is .8). */
 worthBack:4,worthWindow:2.4,worthRoof:.8,
 /* The shadow, as a share of how fast an observer outside makes him out: at the window, a metre or
    two in, further back. Firing, his flash still shows, but from inside the room. */
 shade:{window:.6,mid:.35,back:.2},firingShade:{window:.85,back:.5},shadeRange:.72,
 litRoom:1.3,              // a man in a lit room at night, seen from the dark
 darkRoom:.75              // ...and in a dark one
};
S.strongpointModel=HOLD;

/* The room a point is in: {b, room}, or null outside or in a roofless ruin. */
P.roomAt=function(p     ){
 const b=this.buildingAt?this.buildingAt(p.x,p.y):null;
 if(!b||!b.rooms)return null;
 for(const r of b.rooms)if(p.x>r.x0&&p.x<r.x1&&p.y>r.y0&&p.y<r.y1)return{b,room:r};
 return{b,room:null};
};
P.roomAtCached=function(v     ){
 if(v._rmT===this.tick&&v._rmX===v.x&&v._rmY===v.y)return v._rm;
 v._rmT=this.tick;v._rmX=v.x;v._rmY=v.y;
 return v._rm=this.roomAt(v);
};
/* The openings of a room to the outside, each with the way into the room. */
function openings(b     ,room     ){
 const out       =[];
 if(!room)return out;
 const inward=(axis     ,x     ,y     )=>axis==='v'?{x:Math.sign((room.cx??(room.x0+room.x1)/2)-x)||1,y:0}:{x:0,y:Math.sign((room.cy??(room.y0+room.y1)/2)-y)||1};
 for(const w of b.windows||[])if(w.room===room.id)out.push({x:w.x,y:w.y,n:inward(w.axis,w.x,w.y),kind:'window'});
 for(const d of b.doors||[])if(d.exterior&&d.rooms&&d.rooms.includes(room.id))out.push({x:d.x,y:d.y,n:inward(d.axis,d.x,d.y),kind:'door'});
 return out;
}
P.roomOpenings=function(b     ,room     ){return openings(b,room);};
/* How far a man is back from the nearest opening of his room. */
function setBackOf(v     ,where     ){
 let best=Infinity;
 for(const o of openings(where.b,where.room)){const d=Math.hypot(v.x-o.x,v.y-o.y);if(d<best)best=d;}
 return best;
}

/* ---- the shadow ----------------------------------------------------------------------------------- */

if(adapted)P.adapted=function(u     ,v     ,rate     ,range     ,night     ){
 const E=adapted.call(this,u,v,rate,range,night);
 if(!v||v.vehicle||!E.rate)return E;
 const where=this.roomAtCached(v);
 if(!where||!where.room)return E;
 const mine=this.roomAtCached(u);
 if(mine&&mine.b===where.b)return E;                    // in the same building: no shadow between them
 if(!night){
  const back=setBackOf(v,where);
  const firing=this.time-(v.shotAt??-99)<3;
  const k=firing?(back>1.5?HOLD.firingShade.back:HOLD.firingShade.window)
   :back<.8?HOLD.shade.window:back<2?HOLD.shade.mid:HOLD.shade.back;
  E.rate*=k;E.range*=HOLD.shadeRange;
 }else{
  /* At night what matters is whether the room is lit. */
  /* (Out of the corner of his eye 7.426) by the town's network, or by lamps of the house's own (interior-light.ts interiorLamps: the
     Stronghold's and the range's), which were not asked: a man in 65 lux of lamplight was taken for one in a dark room */
  const lit=this.power&&this.power.lights.some((l     )=>l.kind==='room'&&l.lit&&l.building===where.b.id&&l.room===where.room.id)
   ||!!(this.interiorLamps&&this.interiorLamps.has(where.b.id+':'+where.room.id));
  E.rate*=lit?HOLD.litRoom:HOLD.darkRoom;
 }
 return E;
};

/* ---- the places ------------------------------------------------------------------------------------ */

P.buildingPoints=function(near     ,radius     ){
 const out=[];
 for(const b of this.buildings||[]){
  if(b.roofless||b.ruined||!b.rooms)continue;
  if(Math.abs(b.x-near.x)>radius+b.w/2||Math.abs(b.y-near.y)>radius+b.d/2)continue;
  for(const room of b.rooms){
   if(room.kind==='stairs'||room.kind==='corridor')continue;
   for(const o of openings(b,room)){
    if(Math.hypot(o.x-near.x,o.y-near.y)>radius+3)continue;
    const depths     =o.kind==='window'?[[HOLD.windowDepth,'window'],[HOLD.setBack,'back']]:[[HOLD.doorDepth,'door']];
    for(const [d,kind] of depths){
     const x=o.x+o.n.x*d,y=o.y+o.n.y*d;
     /* Inside the room still, with its walls a body's width away. */
     if(x<=room.x0+.4||x>=room.x1-.4||y<=room.y0+.4||y>=room.y1-.4)continue;
     out.push({x,y,inside:true,b:b.id,room:room.id,setBack:d,kind,ground:false});
    }
   }
  }
 }
 return out;
};
P.coverPointsNear=function(near     ,radius     ){
 const out=coverPoints?coverPoints.call(this,near,radius):[];
 if(this.buildings&&this.buildings.length)for(const p of this.buildingPoints(near,radius*1.6))out.push(p);
 return out;
};

/* ---- the worth ------------------------------------------------------------------------------------- */

const lightCost=P.lightCost;
P.positionCost=function(c     ,u     ,info     ){
 let s=lightCost?lightCost.call(this,c,u):0;
 if(c.inside&&info&&info.prot&&(info.view||!(info.opts&&info.opts.fire))){
  s-=c.kind==='back'?HOLD.worthBack:c.kind==='window'?HOLD.worthWindow:HOLD.worthRoof;
 }else if(c.inside)s-=HOLD.worthRoof;
 return s;
};

/* ---- holding a building --------------------------------------------------------------------------

   A section told to hold ground, to put fire onto something, to wait, or to fix an enemy while the
   other team goes round, does it from the building overlooking the place if there is one: men in the
   rooms on the side facing the enemy, each at a window or back from it where the room is deep enough,
   the gun at the best of them — and whoever there is no room for on an ordinary line beside it. A
   building "overlooks" the place when its windows on the enemy's side are near enough to the place to
   hold it (a sector is held from within twelve metres) and the geometry gives a man standing at them a
   view of the enemy. Worked out once and kept, like a line: men do not change houses because a search
   came out a metre different. */
const HOLDING={near:16,nearFire:30,facing:.3,min:2,keep:20,fan:[20,35,55],spread:[-.4,0,.4],field:2};
const lineSlots=P.lineSlots;
/* A field of fire: how much of the ground towards the enemy a man standing here can see — a fan of
   points from twenty to fifty-five metres out, either side of the bearing. Not one point a hundred
   metres off through the whole town, which nothing can see. */
P.fieldOfFire=function(p     ,bearing     ){
 let n=0;
 for(const r of HOLDING.fan)for(const a of HOLDING.spread){
  const q=this.clampMap?this.clampMap({x:p.x+CinderDMath.cos(bearing+a)*r,y:p.y+CinderDMath.sin(bearing+a)*r},2):{x:p.x+CinderDMath.cos(bearing+a)*r,y:p.y+CinderDMath.sin(bearing+a)*r};
  if(this.viewFrom?this.viewFrom(p,q,'stand'):true)n++;
 }
 return n;
};
P.strongpointFor=function(at     ,target     ,opts     ){
 const fire=!!(opts&&opts.fire)||!/^reserve/.test(opts&&opts.task||'');
 const reach=/^(support|hasty)/.test(opts&&opts.task||'')?HOLDING.nearFire:HOLDING.near;
 const toT={x:target.x-at.x,y:target.y-at.y},tl=Math.hypot(toT.x,toT.y)||1;toT.x/=tl;toT.y/=tl;
 const bearing=CinderDMath.atan2(toT.y,toT.x);
 /* Every building overlooking the place gives what windows it has on the enemy's side: most houses
    have one or two on a face, so a section holds the place from the two or three round it. */
 const all=[];let best=null,bestScore=-Infinity;
 for(const b of this.buildings||[]){
  if(b.roofless||b.ruined||!b.rooms)continue;
  if(Math.abs(b.x-at.x)>reach+b.w/2+2||Math.abs(b.y-at.y)>reach+b.d/2+2)continue;
  const places=[];let field=0;
  for(const room of b.rooms){
   if(room.kind==='stairs'||room.kind==='corridor')continue;
   for(const o of openings(b,room)){
    if(o.kind!=='window')continue;
    /* A window on the enemy's side or across it: not one whose way into the room points at him. */
    if(o.n.x*toT.x+o.n.y*toT.y>HOLDING.facing)continue;
    if(Math.hypot(o.x-at.x,o.y-at.y)>reach)continue;
    for(const [d,kind] of [[HOLD.setBack,'back'],[HOLD.windowDepth,'window']]       ){
     const x=Math.round(o.x+o.n.x*d),y=Math.round(o.y+o.n.y*d);
     if(x<=room.x0||x>=room.x1||y<=room.y0||y>=room.y1)continue;
     if(this.blocked(x,y,.3))continue;
     const p     ={x,y,kind,b:b.id,room:room.id,window:{x:o.x,y:o.y}};
     const f=fire?this.fieldOfFire(p,bearing):HOLDING.field;
     if(f<HOLDING.field)continue;
     p.field=f;field+=f;
     places.push(p);break;                          // one man to a window: back if he can see from there
    }
   }
  }
  if(!places.length)continue;
  all.push(...places);
  const score=Math.min(places.length,8)*2+field*.15-Math.hypot(b.x-at.x,b.y-at.y)*.08;
  if(score>bestScore){bestScore=score;best=b.id;}
 }
 if(all.length<HOLDING.min)return null;
 return{b:best,places:all.sort((a     ,c     )=>c.field-a.field)};
};
P.lineSlots=function(sec     ,men     ,at     ,target     ,opts     ){
 opts=opts||{};
 if(!this.buildings||!this.buildings.length||!men.length||opts.noBuildings||!target)return lineSlots.call(this,sec,men,at,target,opts);
 const key=(opts.task||'')+':'+Math.round(at.x/6)+':'+Math.round(at.y/6)+':'+Math.round(target.x/15)+':'+Math.round(target.y/15);
 let H=sec.strongpoint;
 const fresh=!H||H.key!==key||this.time-H.time>HOLDING.keep||(H.b!=null&&(this.buildings[H.b]?.ruined));
 if(fresh){
  const sp=this.strongpointFor(at,target,opts);
  H=sec.strongpoint={key,time:this.time,b:sp?sp.b:null,places:sp?sp.places:[],assigned:{}};
  if(sp&&(!sec.strongpointLogged||sec.strongpointLogged!==sp.b)){
   sec.strongpointLogged=sp.b;
   const b=this.buildings[sp.b];
   this.log?.(sec.key+' / BUILDING',(this.squadCallsign?this.squadCallsign(sec.key):sec.key)+' is into the '+(b.kind||'building')+' overlooking the position: '+sp.places.length+' firing positions on the enemy side.');
  }
 }
 if(!H.places.length)return lineSlots.call(this,sec,men,at,target,opts);
 /* The gun first, to the best place; then each man to the nearest free one. Kept from last time where
    the man and the place are both still there. */
 const order=[...men].sort((a,b)=>(a.weapon==='MG'?-1:0)-(b.weapon==='MG'?-1:0)||a.id-b.id);
 const free     =new Set(H.places.map((_     ,i     )=>i)),inside=[],rest=[];
 const kept     ={};
 for(const u of order){const i=H.assigned[u.id];if(i!=null&&free.has(i)){free.delete(i);kept[u.id]=i;}}
 for(const u of order){
  let i=kept[u.id];
  if(i==null){
   let bd=Infinity;
   for(const j of free){const d=dist(u,H.places[j]);if(d<bd){bd=d;i=j;}}
   if(i!=null)free.delete(i);
  }
  if(i==null){rest.push(u);continue;}
  H.assigned[u.id]=i;inside.push(u);
  const p=H.places[i];
  this.setSlot(u,{x:p.x,y:p.y,posture:opts.posture||'fire',pace:opts.pace||'walk',task:opts.task,
   fire:opts.fire||{mode:'free'},face:target,building:p.b,
   why:p.kind==='back'?'Holding the building: back from the window, in the room\'s shadow':'Holding the building: at the window'});
 }
 if(rest.length)lineSlots.call(this,sec,rest,at,target,opts);
};

P.strongpointReport=function(team     ){
 const men=this.units.filter((u     )=>u.alive&&!u.vehicle&&!u.zombie&&(team==null||u.team===team));
 let inside=0,back=0;
 for(const u of men){const w=this.roomAt(u);if(w&&w.room){inside++;if(setBackOf(u,w)>1.5)back++;}}
 return{men:men.length,inside,setBack:back};
};
})();
