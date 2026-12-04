/* GENERATED from src/holdout.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living 1, area A — holding a building: furniture into the doorways, posts at the windows (LIVING-PLAN §8.3 A;
   living-organized.md M8 parts 2-3; precinct.md §5.4's station house and school, which are holdouts).

   A group that has decided to hold where it is (groups.js, the FORTIFY a household chooses) has to do it with what is
   in the building: before door leaves exist (Stage 4), a doorway is barred by moving the furniture already in the
   rooms into it (district-gen.js furnish: tables, cabinets, beds, sofas, desks, pews). That is work, and it takes the
   time it takes:

   - Carrying. A piece is as heavy as its size and stuff make it (EST: wood furniture about 35 kg a cubic metre of its
     box, steel about 150); one person carries under 40 kg, two above, three above 90, and nobody moves 150. Lifting
     and manoeuvring it through the rooms takes 20 s and half a second a kilogram, over the square root of the carriers
     (30-90 s a piece, EST); the walking is the walking.
   - Barring. The piece goes across the opening, inside the wall, and is one barricade with its own hit points; a
     second piece behind it braces it (×2, EST). It stops the infected's way in and the group's way out alike: opening
     it again is the same work.
   - Noise. Dragging furniture is a sound (about 82 dB at 1 m, EST): it carries a few metres by day and eight or nine at
     night, and what hears it comes to look (the level function, horde: sound-level.js when it is there).
   - Method (organized M8 §2, by know-how). Doctrine: post a watch toward the likeliest approach, bar the threatened
     side first and every door after, put the lights out, armed men back from the windows facing out. Naive: bar the
     door the trouble was seen at, and another only when somebody sees one of them at it; lights on, everybody at the
     front. The forgotten back door is not scripted: it is the naive method meeting a building with two doors.
   - Repair. A barricade that has lost half its hit points is braced again from what is left in the rooms.
   - What the group must know. A barricade broken through ('holdout:breach'), one of them inside the rooms
     ('holdout:inside'), a member turned inside ('holdout:turned'): the battle's events (living.js livingAt), for the
     group's own deliberation to weigh (groups.js). Nothing here decides to leave.

   The infected tear at what stands between them and what they are after: one blocked by a barricade in the way of
   where it is going tears at it, at its own rate and its type's damage a bite (zombies.js breach), as the siege's horde
   tears at cover when it is walled in.

   API (LIVING-PLAN Appendix B): P.holdoutStart(G, buildingId, opts) -> holdout; P.holdoutState(G) -> {openings, posts,
   watcher, log}. G is a group {id, members:[unit ids]} (or an array of units); opts {threat:{x,y}, method:'doctrine'|
   'naive', lightsOut}. S.holdoutModel.on is the switch (S.livingSwitches); nothing here runs until somebody starts a
   holdout, and nothing a holdout does happens with the switch off. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;

const HO={
 on:true,
 carry:{one:40,two:90,most:150},                               // kg: one carrier, two, three; nobody above most
 lift:{base:20,perKg:.5},                                      // seconds: base, and per kg over √carriers (EST)
 braced:2,                                                     // a barricade with a second piece behind it
 repairAt:.5,                                                  // share of its hit points at which it is braced again
 drag:82,                                                      // dB at 1 m (EST 75-90)
 near:1.3,                                                     // metres: at the piece, at the door
 tear:1.25,                                                    // metres: a barricade this close in its way is torn at
 stats:{started:0,carried:0,placed:0,repairs:0,torn:0,breached:0,inside:0,posts:0,lightsOut:0,tears:0}
};
S.holdoutModel=HO;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('holdoutModel'))L.push('holdoutModel');}

const base={think:P.thinkUnit};
let inner     =null;

/* ---- the building ------------------------------------------------------------------------------------------------ */
function inRoom(b     ,x     ,y     ){for(const r of b.rooms||[])if(x>r.x0&&x<r.x1&&y>r.y0&&y<r.y1)return r;return null;}
/* Which side of an exterior doorway is in: the one with a room of the building. */
function insideOf(b     ,d     ){
 const n=d.axis==='v'?{x:1,y:0}:{x:0,y:1};
 return inRoom(b,d.x+n.x*.8,d.y+n.y*.8)?n:{x:-n.x,y:-n.y};
}
/* kg: the piece's box times what a box of its material weighs as a piece, not as solid stuff (materials.js `pieceKg`:
   wood 35, steel 150, brick and sand 400, concrete 500 a cubic metre, EST; anything else the default 400). */
function massOf(o     ){return o.w*o.d*o.h*(CinderMaterials.of(o).pieceKg??CinderMaterials.DEFAULT.pieceKg) ;}
function carriersFor(kg     ){return kg<HO.carry.one?1:kg<HO.carry.two?2:kg<HO.carry.most?3:0;}

/* ---- starting ---------------------------------------------------------------------------------------------------- */
P.holdoutStart=function(G     ,buildingId     ,opts     ){
 if(!HO.on)return null;
 opts=opts||{};
 const b=(this.buildings||[]).find((x     )=>x.id===buildingId);
 if(!b)return null;
 const members=(Array.isArray(G)?G:(G.members||[])).map((m     )=>typeof m==='object'?m:this.entity?.(m)).filter(Boolean);
 const list=this.holdouts||(this.holdouts=[]);
 const id=list.length;
 const doors=(b.doors||[]).map((d     ,i     )=>({i,kind:'door',x:d.x,y:d.y,axis:d.axis,w:d.w,exterior:!!d.exterior,in:null,pieces:[],barred:false,breached:false,maxHp:0}))
  .filter((o     )=>o.exterior);
 for(const o of doors)o.in=insideOf(b,o);
 const windows=(b.windows||[]).filter((w     )=>Math.abs(w.x-b.x)>b.w/2-.6||Math.abs(w.y-b.y)>b.d/2-.6)
  .map((w     ,i     )=>({i,kind:'window',x:w.x,y:w.y,axis:w.axis,room:w.room,in:null,post:null}));
 for(const o of windows)o.in=insideOf(b,o);
 const H={id,gid:Array.isArray(G)?null:(G.id??null),b:b.id,method:opts.method==='naive'?'naive':'doctrine',
  threat:opts.threat?{x:opts.threat.x,y:opts.threat.y}:null,members:members.map((u     )=>u.id),
  doors,windows,posts:[],watcher:null,log:[],used:new Set(),said:{},startedAt:this.time,lightsOut:false};
 list.push(H);
 if(G&&!Array.isArray(G))G.holdout=id;
 for(const u of members)u.hold={hid:id,task:null};
 HO.stats.started++;
 this.holdoutPlan(H);
 this.log?.('HOLDOUT','They are holding the '+(b.kind||'building')+': '+doors.length+' door'+(doors.length===1?'':'s')+' to bar.');
 return H;
};
P.holdoutOf=function(G     ){const id=typeof G==='number'?G:G&&G.holdout;return(this.holdouts||[])[id]||null;};
P.holdoutState=function(G     ){
 const H=this.holdoutOf(G);if(!H)return null;
 return{openings:H.doors.map((o     )=>({kind:o.kind,x:o.x,y:o.y,barred:o.barred,breached:o.breached,pieces:o.pieces.length,
   hp:o.pieces.reduce((s     ,id     )=>{const p=this.objects[id];return s+(p&&p.hp>0?p.hp:0);},0),maxHp:o.maxHp}))
  .concat(H.windows.map((w     )=>({kind:'window',x:w.x,y:w.y,post:w.post}))),
  posts:H.posts.slice(),watcher:H.watcher,log:H.log.slice()};
};
function said(sim     ,H     ,kind     ,data     ){
 H.log.push({t:Math.round(sim.time*10)/10,kind,...(data||{})});
 if(sim.livingAt)sim.livingAt(sim.time,'holdout:'+kind,H.id,data||null);
}

/* ---- planning: once a second ------------------------------------------------------------------------------------- */
/* Pieces still in the building that people can move, nearest to a point first. */
function pieces(sim     ,H     ,b     ,to     ){
 const out=[];
 for(const o of sim.objects){
  if(o.building!==b.id||!o.furniture||o.hp<=0||o.barricade||H.used.has(o.id))continue;
  const kg=massOf(o),n=carriersFor(kg);if(!n)continue;
  out.push({o,kg,n,d:Math.hypot(o.x-to.x,o.y-to.y)});
 }
 return out.sort((a,b)=>a.d-b.d||a.o.id-b.o.id);
}
const armed=(u     )=>!u.noFirearm&&((u.rounds||0)>0||(u.magazines||[]).some((m     )=>m.rounds>0));
const free=(u     )=>u&&u.alive&&!u.incapacitated&&!u.dead&&!u.zombie&&u.hold&&!u.hold.task&&!u.hold.out;
/* Who takes a task: the first free (Living 1); with Stage 2's methods (group-plan.js, S.groupPlanModel, and the spot in
   full) the free member whose bid for it is highest, and who complies when the lead assigns it. */
function pickFree(sim     ,H     ,men     ,kind     ,at     ){
 if(H.full&&sim.groupPick&&S.groupPlanModel&&S.groupPlanModel.on===true)return sim.groupPick(H,men.filter(free),kind,at);
 return men.find(free);
}
P.holdoutPlan=function(H     ){
 const b=this.buildings.find((x     )=>x.id===H.b);if(!b)return;
 const men=H.members.map((id     )=>this.entity?.(id)).filter((u     )=>u&&u.alive&&!u.zombie&&!u.incapacitated);
 if(!men.length)return;
 const threat=H.threat||this.holdoutThreat(H,b);
 /* Lights: doctrine puts them out; the naive leave them on, because people want to see. */
 if(H.method==='doctrine'&&!H.lightsOut&&this.power){
  H.lightsOut=true;
  for(const l of this.power.lights)if(l.kind==='room'&&l.building===b.id&&l.on){l.on=false;l.offBy=men[0].id;if(l.lit){l.lit=false;this.lightChanged(l);}HO.stats.lightsOut++;}
 }
 /* Which doors, in which order. */
 const byThreat=(o     )=>threat?Math.hypot(o.x-threat.x,o.y-threat.y):o.i;
 let doors=H.doors.filter((o     )=>!o.breached).slice().sort((a     ,c     )=>byThreat(a)-byThreat(c)||a.i-c.i);
 if(H.method==='naive'){
  const seen=this.holdoutSeenAt(H,b);
  doors=doors.filter((o     ,k     )=>k===0||o.iso||seen.some((p     )=>Math.hypot(p.x-o.x,p.y-o.y)<25));
 }
 /* Posts: the watch first (doctrine), armed men at the windows facing the trouble. */
 if(H.method==='doctrine'&&H.watcher==null){
  const w=H.windows.slice().sort((a     ,c     )=>byThreat(a)-byThreat(c))[0];
  const u=pickFree(this,H,men,'watch',w);
  if(w&&u){this.holdoutPost(H,u,w,'watch');H.watcher=u.id;}
 }
 /* Carrying: each door wants two pieces, and a third when it has been broken into its last. */
 for(const o of doors){
  const live=o.pieces.filter((id     )=>{const p=this.objects[id];return p&&p.hp>0;});
  const hp=live.reduce((s     ,id     )=>s+this.objects[id].hp,0);
  const coming=men.filter((u     )=>u.hold&&u.hold.task&&u.hold.task.kind==='carry'&&u.hold.task.door===o.i).length;
  const want=(live.length<2?2-live.length:0)+(o.maxHp&&hp<o.maxHp*HO.repairAt&&live.length<3?1:0);
  let need=want-(coming?1:0);
  while(need>0){
   const lead=pickFree(this,H,men,'carry',o);if(!lead)break;
   const pk=pieces(this,H,b,{x:o.x,y:o.y})[0];if(!pk)break;
   const crew=[lead];
   for(const u of men)if(crew.length<pk.n&&u!==lead&&free(u))crew.push(u);
   if(crew.length<pk.n){
    /* Not enough hands for the nearest: the nearest any of them can lift. */
    const alt=pieces(this,H,b,{x:o.x,y:o.y}).find(q=>q.n<=crew.length);if(!alt)break;
    Object.assign(pk,alt);
   }
   H.used.add(pk.o.id);
   const lift=HO.lift.base+HO.lift.perKg*pk.kg/Math.sqrt(crew.length);
   const task={kind:'carry',obj:pk.o.id,door:o.i,phase:'go',lift,crew:crew.map(u=>u.id),lead:lead.id,at:{x:pk.o.x,y:pk.o.y},repair:live.length>0&&hp<o.maxHp*HO.repairAt};
   for(const u of crew)u.hold.task=Object.assign({},task,{helper:u!==lead});
   need--;
  }
 }
 /* Then posts for the armed who are left (doctrine keeps one hand back for the carrying still to come). */
 const armedFree=men.filter((u     )=>free(u)&&armed(u));
 const wins=H.windows.filter((w     )=>w.post==null).sort((a     ,c     )=>byThreat(a)-byThreat(c));
 const keepForCarry=H.method==='doctrine'?1:0;
 for(const u of armedFree.slice(0,Math.max(0,armedFree.length-keepForCarry))){
  const w=wins.shift();if(!w)break;
  if(H.method==='naive'&&threat&&Math.hypot(w.x-threat.x,w.y-threat.y)>Math.hypot(b.w,b.d))break;
  this.holdoutPost(H,u,w,'post');
 }
};
/* Where the trouble is: what the members have seen of the infected, else the way they came. */
P.holdoutThreat=function(H     ,b     ){
 const seen=this.holdoutSeenAt(H,b);
 if(seen.length){let x=0,y=0;for(const p of seen){x+=p.x;y+=p.y;}return{x:x/seen.length,y:y/seen.length};}
 return null;
};
P.holdoutSeenAt=function(H     ,b     ){
 const out=[];
 for(const id of H.members){
  const u=this.entity?.(id);if(!u||!u.alive)continue;
  for(const sid of u.seen||[]){const z=this.entity?.(sid);if(z&&z.zombie&&z.alive)out.push({x:z.x,y:z.y});}
  if(u.civ&&u.civ.threat){const z=this.entity?.(u.civ.threat);if(z&&z.zombie)out.push({x:z.x,y:z.y});}
 }
 return out;
};
P.holdoutPost=function(H     ,u     ,w     ,kind     ){
 const b=this.buildings.find((x     )=>x.id===H.b);
 const at={x:w.x+w.in.x*1.4,y:w.y+w.in.y*1.4};
 const p=this.floorIn&&b&&w.room!=null?this.floorIn(b.rooms.find((r     )=>r.id===w.room)||b.rooms[0],at):at;
 u.hold.task={kind,window:w.i,at:{x:p.x,y:p.y},face:{x:w.x-w.in.x*40,y:w.y-w.in.y*40},phase:'go'};
 w.post=u.id;H.posts.push({unit:u.id,window:w.i,kind});
 HO.stats.posts++;
};

/* ---- the work, on the members' own thinks ------------------------------------------------------------------------- */
/* Something on top of him: the work waits, and he does what anybody does. */
function inDanger(sim     ,u     ){
 /* Stage 2 (request o-z1): with the store the squares near him answer; without it the old loop. */
 if(sim.Z){let hit=false;sim.forInfectedNear(u.x,u.y,4,(v     )=>{if(hit||!v.zombie||!v.alive)return;const dx=v.x-u.x,dy=v.y-u.y;if(dx*dx+dy*dy<16)hit=true;});if(hit)return true;}
 else for(const v of sim.infectedAll()){if(!v.zombie||!v.alive)continue;const dx=v.x-u.x,dy=v.y-u.y;if(dx*dx+dy*dy<16)return true;}
 return!!(u.melee&&u.melee.grappledBy!=null);
}
/* A person of the town walks at his own pace (outbreak.js thinkCivilian keeps it); on the group's work he walks. */
function walking(u     ){if(u.civ){u.civ.speed=Math.max(u.civ.speed||0,1.3*(u.civ.fit||.8));u.civ.pace='walk';u.pace='walk';}}
P.holdoutWork=function(u     ){
 const t=u.hold.task,H=this.holdouts[u.hold.hid];
 if(!H){u.hold.task=null;return false;}
 const b=this.buildings.find((x     )=>x.id===H.b);
 if(t.kind==='post'||t.kind==='watch'){
  if(dist(u,t.at)>.8){walking(u);if(!u.path||!u.path.length||this.time>(t.pathAt||0)){t.pathAt=this.time+2;u.path=this.pathTo(u,t.at);}u.intent=t.kind==='watch'?'Going to keep watch':'Going to a window';return true;}
  /* At the window: he looks and, if he is armed, fights from it as he would anywhere; he does not leave it. */
  if(t.kind==='post'&&armed(u)){u.roe='free';u.roeOrder='free';}
  inner.call(this,u);
  u.path=[];
  if(!(u.seen&&u.seen.length))u.angle=CinderDMath.atan2(t.face.y-u.y,t.face.x-u.x);
  u.intent=t.kind==='watch'?'Keeping watch from a window':'At a window, facing out';
  return true;
 }
 walking(u);
 /* Carrying. A helper goes where the lead goes. */
 const o=this.objects[t.obj],door=H.doors.find((d     )=>d.i===t.door);
 if(!o||o.hp<=0||!door||door.breached){this.holdoutDone(H,u);return false;}
 if(t.helper){
  const lead=this.entity?.(t.lead);
  if(!lead||!lead.hold||!lead.hold.task||lead.hold.task.obj!==t.obj||!lead.alive){this.holdoutDone(H,u);return false;}
  const at=lead.hold.task.phase==='bring'||lead.hold.task.phase==='place'?{x:lead.x,y:lead.y}:{x:o.x,y:o.y};
  if(dist(u,at)>1.2){if(!u.path||!u.path.length||this.time>(t.pathAt||0)){t.pathAt=this.time+1.5;u.path=this.pathTo(u,at);}}else u.path=[];
  u.intent='Carrying furniture to a door';
  return true;
 }
 let depth=.8+.6*door.pieces.length;
 /* (Stage 2, the spot in full) Behind what is already there: a bed across the doorway is deeper than 0.6 m, and the
    next piece was carried to a point inside the first, where nobody can stand (traced: a carrier "carrying furniture to
    a door" for 150 s on FIRST NIGHT's map). */
 if((H.full||H.horde)&&HF.on===true){depth=.25;for(const id of door.pieces){const p=this.objects[id];if(p&&p.hp>0&&!(p.barricade&&p.barricade.open))depth+=Math.min(p.w,p.d)+.05;}depth+=.7;}
 const doorIn={x:door.x+door.in.x*depth,y:door.y+door.in.y*depth};
 if(t.phase==='go'){
  if(dist(u,o)>Math.max(o.w,o.d)/2+HO.near){if(!u.path||!u.path.length||this.time>(t.pathAt||0)){t.pathAt=this.time+2;u.path=this.pathTo(u,{x:o.x,y:o.y});}u.intent='Going for a piece of furniture';return true;}
  /* All hands at it? */
  const crew=t.crew.map((id     )=>this.entity?.(id)).filter((v     )=>v&&v.alive&&!v.incapacitated);
  if(crew.length<carriersFor(massOf(o))){t.wait=(t.wait||0)+.4;if(t.wait>20){this.holdoutDone(H,u);return false;}u.path=[];u.intent='Waiting for a hand with it';return true;}
  if(crew.some((v     )=>v!==u&&dist(v,o)>Math.max(o.w,o.d)/2+HO.near+.6)){u.path=[];u.intent='Waiting for a hand with it';return true;}
  t.phase='lift';t.until=this.time+t.lift/2;u.path=[];
  this.holdoutNoise(o.x,o.y);
 }
 if(t.phase==='lift'){u.path=[];u.intent='Shifting furniture';if(this.time<t.until)return true;t.phase='bring';HO.stats.carried++;}
 if(t.phase==='bring'){
  if(dist(u,doorIn)>HO.near){if(!u.path||!u.path.length||this.time>(t.pathAt||0)){t.pathAt=this.time+2;u.path=this.pathTo(u,doorIn);}u.intent='Carrying furniture to a door';return true;}
  t.phase='place';t.until=this.time+t.lift/2;u.path=[];
 }
 if(t.phase==='place'){
  u.path=[];u.intent='Barring the door';
  if(this.time<t.until)return true;
  this.holdoutPlace(H,b,door,o,t.repair);
  this.holdoutDone(H,u);
  return true;
 }
 return true;
};
P.holdoutDone=function(H     ,u     ){
 const t=u.hold&&u.hold.task;if(!t)return;
 if(t.kind==='carry'&&!t.helper)for(const id of t.crew){const v=this.entity?.(id);if(v&&v!==u&&v.hold&&v.hold.task&&v.hold.task.obj===t.obj)v.hold.task=null;}
 u.hold.task=null;
};
/* The piece across the opening, inside the wall; another behind it braces it. */
P.holdoutPlace=function(H     ,b     ,door     ,o     ,repair     ){
 const k=door.pieces.filter((id     )=>{const p=this.objects[id];return p&&p.hp>0;}).length;
 const long=Math.max(o.w,o.d),thick=Math.max(.4,Math.min(o.w,o.d));
 const span=Math.max(long,door.w+.3),off=.25+thick/2+k*(thick+.05);
 const cx=door.x+door.in.x*off,cy=door.y+door.in.y*off;
 /* Where it goes must be in the building and clear of anybody standing there: a man in a doorway is not built in. He is
    pushed into the room, and the checks at the trigger are told (menShifted, men-index.js). */
 if(!inRoom(b,cx,cy))return false;
 for(const u of this.units){if(!u.alive||u.dead)continue;if(Math.abs(u.x-cx)<(door.axis==='v'?thick:span)/2+.25&&Math.abs(u.y-cy)<(door.axis==='v'?span:thick)/2+.25){
  if(u.zombie)return false;
  const s=door.in;u.x+=s.x*(thick+.4);u.y+=s.y*(thick+.4);if(this.menShifted)this.menShifted(u);}}
 o.x=cx;o.y=cy;
 if(door.axis==='v'){o.w=thick;o.d=span;}else{o.w=span;o.d=thick;}
 o.barricade={hid:H.id,door:door.i,n:k};
 o.maxHp=Math.max(o.maxHp||0,o.hp);
 door.pieces.push(o.id);
 /* A second piece behind the first braces it. */
 if(k===1){const front=this.objects[door.pieces[0]];if(front&&front.hp>0&&!front.braced){front.braced=true;front.hp*=HO.braced;front.maxHp=Math.max(front.maxHp||0,front.hp);}}
 door.barred=true;
 door.maxHp=door.pieces.reduce((s     ,id     )=>{const p=this.objects[id];return s+(p&&p.hp>0?(p.maxHp||p.hp):0);},0);
 (this._barricades||(this._barricades=[])).push(o);
 HO.stats.placed++;if(repair)HO.stats.repairs++;
 this.holdoutNoise(cx,cy);
 said(this,H,repair?'braced':'barred',{door:door.i,piece:o.id});
 if(this.requestGridRebuild)this.requestGridRebuild();else this.rebuildSpatial();
 return true;
};
/* Dragging furniture is a sound: the level at 1 m against tonight's background and the margin (sound-level.js when it
   is there; otherwise the same arithmetic, without the buildings in the way). */
P.holdoutNoise=function(x     ,y     ){
 if(this.soundEvent){this.soundEvent('drag',x,y,{L1:HO.drag});return;}
 const tod=(S.settings&&S.settings.timeOfDay)||'day',bg=tod==='night'?40:tod==='dusk'?48:55;
 let margin=20;try{margin=S.livingParam('wakeMargin');}catch(e){}
 const reach=Math.pow(10,(HO.drag-3-bg-margin)/20);
 if(this.outbreakNoise)this.outbreakNoise(x,y,reach,'drag');
};

/* ---- the infected at a barricade ----------------------------------------------------------------------------------- */
/* A barricade within reach that lies the way it is going (its next point, or what it is after). */
P.barricadeInWay=function(u     ){
 const B=this._barricades;if(!B||!B.length)return null;
 let tx=null,ty=null;
 if(u.path&&u.path.length){tx=u.path[0].x;ty=u.path[0].y;}
 else if(u.zs&&u.zs.target){tx=u.zs.target.x;ty=u.zs.target.y;}
 if(tx==null)return null;
 const hx=tx-u.x,hy=ty-u.y,hl=Math.hypot(hx,hy)||1;
 let best=null,bd=Infinity;
 for(const o of B){
  if(o.hp<=0||o.barricade&&o.barricade.open)continue;
  const nx=clamp(u.x,o.x-o.w/2,o.x+o.w/2),ny=clamp(u.y,o.y-o.d/2,o.y+o.d/2),d=Math.hypot(nx-u.x,ny-u.y);
  if(d>HO.tear||d>=bd)continue;
  if(d>.05&&((nx-u.x)*hx+(ny-u.y)*hy)/(d*hl)<.35)continue;
  best=o;bd=d;
 }
 return best;
};
P.thinkUnit=function(u     ){
 const r=base.think.call(this,u);
 if(!HO.on||!u||!u.alive)return r;
 if(u.zombie){
  if(!this._barricades||!this._barricades.length||this.time<(u.staggerUntil||0))return r;
  const o=this.barricadeInWay(u);if(!o)return r;
  const t=(S.zombieTypes&&S.zombieTypes[u.zombie])||{rate:1.2,breach:7};
  u.path=[];u.intent='Tearing at a barricade';
  u.angle=CinderDMath.atan2(o.y-u.y,o.x-u.x);
  if(this.time>(u.meleeAt||0)){
   u.meleeAt=this.time+(t.rate||1.2);
   o.hp-=t.breach||7;HO.stats.tears++;
   if(this.sound)this.sound('breach',{x:o.x,y:o.y});
   if(o.hp<=0){
    o.hp=0;HO.stats.torn++;this.structureFell?.(o);/* (Clear air 7.174) */
    const H=this.holdouts&&this.holdouts[o.barricade.hid],door=H&&H.doors.find((d     )=>d.i===o.barricade.door);
    if(door&&door.pieces.every((id     )=>{const p=this.objects[id];return!p||p.hp<=0;})){door.breached=true;door.barred=false;HO.stats.breached++;said(this,H,'breach',{door:door.i,by:u.id});}
    if(this.requestGridRebuild)this.requestGridRebuild();else this.rebuildSpatial();
   }
  }
  return r;
 }
 return r;
};
/* The members' work goes before whatever else their own think would have them do, unless something is on them. */
inner=P.thinkUnit;
P.thinkUnit=function(u     ){
 if(HO.on&&u&&u.hold&&u.hold.task&&u.alive&&!u.incapacitated&&!u.zombie&&!inDanger(this,u)){
  if(this.holdoutWork(u))return;
 }
 return inner.call(this,u);
};

/* ---- once a second: plans, and what the group must know ------------------------------------------------------------- */
P.stepHoldouts=function(){
 const L=this.holdouts;if(!L||!L.length)return;
 if(Math.floor(this.time)===Math.floor(this.time-(this._lastDt||1/30)))return;
 for(const H of L){
  const b=this.buildings.find((x     )=>x.id===H.b);if(!b)continue;
  this.holdoutPlan(H);
  /* A barricade torn through by a hunter's own tearing (zombies.js hordeTear, infected-mind.js): the group hears of it
     as it does when torn here. */
  for(const door of H.doors){
   if(!door.barred||door.breached||!door.pieces.length)continue;
   if(door.pieces.every((id     )=>{const p=this.objects[id];return!p||p.hp<=0;})){door.breached=true;door.barred=false;HO.stats.breached++;said(this,H,'breach',{door:door.i,by:null});}
  }
  /* One of them inside the rooms. */
  if(!H.said.inside)for(const v of this.infectedAll()){
   if(!v.zombie||!v.alive)continue;
   if(Math.abs(v.x-b.x)>b.w/2||Math.abs(v.y-b.y)>b.d/2)continue;
   if(inRoom(b,v.x,v.y)){H.said.inside=true;HO.stats.inside++;said(this,H,'inside',{by:v.id,x:Math.round(v.x),y:Math.round(v.y)});break;}
  }
  /* A member turned inside. */
  for(const id of H.members){
   const u=this.entity?.(id);
   if(u&&u.turned&&!H.said['turned'+id]&&inRoom(b,u.x,u.y)){H.said['turned'+id]=true;said(this,H,'turned',{who:id});}
  }
 }
};
/* ==== Stage 2, O2 — THE SPOT IN FULL (S.holdoutFullModel; organized M8; STAGE2-PLAN §5.6) ===========================
   FOUND, AND PUT RIGHT. In four FIRST NIGHTs no household on the map held out (holdoutModel.stats.started 0): the
   households barred their doors only off the map, where nothing is drawn. Traced on a standard night (design-work/
   stage2/o/o2/holdtrace.cjs, 8 minutes): of 241 decisions on the map by people in a house, 196 had HOLD available and
   15 had it best; two households adopted it; one reached this file. Two faults, both O's: the group's adoption built the
   adopter's ctx without the battle (group-mind.js, groups.js), so HOLD acted as if off the map and groups.js's closed form
   returned at once for a person on the map; and the one that arrived handed this file the town group, whose members are
   register ids, read here as unit ids: nobody to carry. With the switch on, the adopter acts on the map, and the town
   group's members are found by their units.
   WHAT A GROUP DOES WITH A BUILDING, in the order trained men do it (FM 3-06.11 ch. 5, FM 3-21.8, as organized M8 reads
   them), for a threat that does not shoot back but comes from every side:
   1. CHOOSING. Every building within 60 m of them is weighed (EST weights, published below): exterior doors per able
      member past one for two (a household of three holds a house of two doors; it cannot hold a school of four), the
      windows they could man, brick or concrete against wood, a second door (a way out), room (3.5 m² a person to sleep,
      Sphere 2018), keys (their own house; a stranger's means glass broken, which is noise), what they have seen inside,
      and the walk. Their own house unless another is better by a clear margin; another group's holdout is not theirs.
   2. THE METHOD is the planner's (the group's fortify lead): a soldier or an officer works by doctrine (the watch first,
      the threatened side, one door barred so that it can be opened, the lights out); a tradesman braces every piece he
      places; anyone else works as people do (the door they came in by, the side the last one was seen, the lights on).
   3. THE WATCH. A watcher posted is relieved on a rota by doctrine (two hours, EST) and not at all by the naive. He sees
      what his eyes give him (outbreak.js, senses.js: nothing here limits it); what falls with time on post is his
      NOTICING it as something to raise the house for (Mackworth 1948: about 12 % fewer signals over the first half hour,
      EST). One he did not notice he notices when it is within 12 m. Raised, the house turns to it: the posts face it.
   4. THE KEEP. Children and the frail go to an inner room with the fewest doors and stay there.
   5. THE DOOR (intake). Those who come to it asking in (people of the town going to join them, a rescue party's file)
      are let in by the group's policy (group-mind.js): turned away, let in, or looked at first, 10-20 s, and asked to
      strip, 45-90 s, when the bitten are put out; a bite is found by the keeper's know-how and where it is (a leg or the
      body under clothes only by the strip check), and by the signs once they show. A barred door is opened for them and
      barred again: the same work as barring it.
   6. THE BITTEN. One of their own seen bitten, or who tells, is shut in a room of his own and its door barred from
      outside ('isolate'), or put out of the door ('out').
   7. ABANDONING is the group's decision (group-mind.js), not this file's. What moves it is told to every member as he
      would see it: one of them inside, fewer able hands than openings under attack, rounds short of what is coming
      (three a put-down, EST), fire within 15 m, one of their own turned inside. A member whose own or group decision
      takes him elsewhere leaves; with every door barred the nearest is opened first (the prepared way out costs the
      time it costs). When nobody is left, the holdout has ended.
   Stores (G's ledger) and climbing in at windows (Stage 3) are not here. Off the map the closed form is groups.js's. */
const HF=Object.assign(S.holdoutFullModel||(S.holdoutFullModel={on:true}),{
 choose:{near:40,within:60,margin:.15,perDoor:1,ratioFree:.5,fan:.03,brick:.3,wayOut:.2,room:3.5,roomCost:2,keys:.3,breakIn:-.15,inside:-1,route:-.01},
 keepAge:14,frail:.35,
 rota:{doctrine:7200,trades:7200,naive:Infinity},
 mackworth:{drop:.12,over:1800,near:12},
 inspect:{look:[10,20],strip:[45,90],all:2},
 gateNear:6,enterFor:12,
 trigger:{perOpening:1,rpk:3,fire:15,within:40,again:60},
 leave:['GOTO_POLICE','GOTO_KIN','LEAVE','JOIN','HOSPITAL','HELP','GO_HOME']
});
HF.stats=Object.assign(HF.stats||{},{started:0,elsewhere:0,byMethod:{doctrine:0,trades:0,naive:0},relieved:0,noticed:0,missed:0,alerts:0,keep:0,
 arrivals:0,admitted:0,turnedAway:0,inspected:0,stripped:0,bitesFound:0,bitesMissed:0,isolated:0,putOut:0,opened:0,closed:0,triggers:{},left:0,ended:0});
const VISIBLE=new Set(['arm','hand','forearm','neck','head','face']);
const tOf=(sim     )=>sim.town?sim.town.clock.at0+sim.time:sim.time;
const seedOf=(sim     )=>sim.town?sim.town.seed:(sim.operationSeed||sim.seed||1);
const tgOf=(sim     ,H     )=>H.full&&H.full.tg!=null&&sim.town?sim.town.reg.groups[H.full.tg]:null;
const roomsDoors=(b     ,r     )=>(b.doors||[]).filter((d     )=>(d.rooms||[]).includes(r.id)).length;

/* ---- choosing ---- */
P.holdoutScore=function(b     ,units     ,home     ,seen     ,c     ){
 const C=HF.choose;
 const ext=(b.doors||[]).filter((d     )=>d.exterior).length;
 if(!ext||!b.rooms||!b.rooms.length||b.ruined)return null;
 const PP=this.town?this.town.reg.persons:null;
 const able=Math.max(1,units.filter((u     )=>!(PP&&u.pid!=null&&(PP.age[u.pid]<HF.keepAge||PP.fit[u.pid]<HF.frail))).length);
 let area=0;for(const r of b.rooms)area+=r.area||(r.x1-r.x0)*(r.y1-r.y0);
 let s=-C.perDoor*Math.max(0,ext/able-C.ratioFree);
 s+=C.fan*Math.min((b.windows||[]).length,2*able);
 if(CinderMaterials.of(b).masonry)s+=C.brick;
 if(ext>=2)s+=C.wayOut;
 const need=C.room*units.length;if(area<need)s-=C.roomCost*(1-area/need);
 s+=home?C.keys:C.breakIn;
 let inside=0;for(const p of seen)if(Math.abs(p.x-b.x)<b.w/2&&Math.abs(p.y-b.y)<b.d/2&&inRoom(b,p.x,p.y))inside++;
 s+=C.inside*Math.min(2,inside);
 s+=C.route*Math.hypot(b.x-c.x,b.y-c.y);
 return s;
};
function seenBy(sim     ,units     ){
 const out=[];
 for(const u of units){
  for(const sid of u.seen||[]){const z=sim.entity?.(sid);if(z&&z.zombie&&z.alive)out.push({x:z.x,y:z.y});}
  if(u.civ&&u.civ.seenZ)for(const p of u.civ.seenZ)if(sim.time-p.t<30)out.push({x:p.x,y:p.y});
 }
 return out;
}
P.holdoutMethodOf=function(planner     ){
 if(!planner)return'naive';
 if(planner.police||!planner.civilian)return'doctrine';
 const T=this.town;if(!T||planner.pid==null||!S.townHasKnowhow)return'naive';
 if(S.townHasKnowhow(T,planner.pid,'soldier')||S.townHasKnowhow(T,planner.pid,'police'))return'doctrine';
 if(S.townHasKnowhow(T,planner.pid,'building'))return'trades';
 return'naive';
};
/* The inner rooms: the keep (fewest doors, furthest from the outside doors) and another for the bitten. */
function innerRooms(b     ){
 const ext=(b.doors||[]).filter((d     )=>d.exterior);
 return(b.rooms||[]).filter((r     )=>r.kind!=='courtyard'&&roomsDoors(b,r)>0).map((r     )=>{
  let far=Infinity;for(const d of ext)far=Math.min(far,Math.hypot(d.x-r.cx,d.y-r.cy));
  return{r,doors:roomsDoors(b,r),far:isFinite(far)?far:0};
 }).sort((a     ,c     )=>a.doors-c.doors||c.far-a.far||a.r.id-c.r.id);
}
const startBase=P.holdoutStart;
P.holdoutStart=function(G     ,buildingId     ,opts     ){
 if(HF.on!==true||!HO.on)return startBase.call(this,G,buildingId,opts);
 const T=this.town,isTG=!!(T&&G&&!Array.isArray(G)&&T.reg&&T.reg.groups&&T.reg.groups[G.id]===G);
 if(isTG&&G.holdoutOnMap!=null){const H0=(this.holdouts||[])[G.holdoutOnMap];if(H0&&!H0.ended)return H0;}
 const b0=(this.buildings||[]).find((x     )=>x.id===buildingId);if(!b0)return null;
 let units=isTG?G.members.map((pid     )=>this.unitOf(pid)):(Array.isArray(G)?G:(G.members||[])).map((m     )=>typeof m==='object'?m:this.entity?.(m));
 units=units.filter((u     )=>u&&u.alive&&!u.zombie&&!u.dead&&!u.lifted&&!u.editorRemoved&&!u.hold&&Math.hypot(u.x-b0.x,u.y-b0.y)<HF.choose.near+Math.max(b0.w,b0.d));
 if(!units.length)return null;
 let cx=0,cy=0;for(const u of units){cx+=u.x;cy+=u.y;}const c={x:cx/units.length,y:cy/units.length};
 const seen=seenBy(this,units);
 const held=new Set((this.holdouts||[]).filter((H     )=>!H.ended).map((H     )=>H.b));
 const s0=this.holdoutScore(b0,units,true,seen,c);
 let best=b0,bs=s0??-Infinity;
 for(const b of this.buildings){
  if(b===b0||held.has(b.id)||Math.hypot(b.x-c.x,b.y-c.y)>HF.choose.within)continue;
  const s=this.holdoutScore(b,units,false,seen,c);
  if(s!=null&&s>bs+(best===b0?HF.choose.margin:0)){bs=s;best=b;}
 }
 /* The planner: the group's fortify lead, else its leader, else the first of them. */
 let planner=null;
 if(isTG){const lp=G.leads&&G.leads.fortify>=0?G.leads.fortify:G.leader;planner=units.find((u     )=>u.pid===lp)||null;}
 planner=planner||units[0];
 const method=opts&&opts.method||this.holdoutMethodOf(planner);
 const H=startBase.call(this,{id:isTG?G.id:(G&&G.id!=null?G.id:null),members:units},best.id,Object.assign({},opts||{},{method:method==='naive'?'naive':'doctrine'}));
 if(!H)return null;
 const inner=innerRooms(best);
 const thr=H.threat||this.holdoutThreat(H,best);
 const exit=H.doors.slice().sort((a     ,o     )=>(thr?Math.hypot(o.x-thr.x,o.y-thr.y)-Math.hypot(a.x-thr.x,a.y-thr.y):o.i-a.i)||a.i-o.i)[0]||null;
 H.full={tg:isTG?G.id:null,method,planner:planner.id,from:best!==b0?b0.id:null,score:Math.round(bs*1000)/1000,
  watch:{by:null,since:null,noticed:new Set(),missed:new Set()},alerted:null,gate:{cur:null,turned:new Set()},
  triggers:{},exit:exit?exit.i:null,keep:inner[0]?inner[0].r.id:null,iso:inner[1]?inner[1].r.id:null,isoDoor:null,isolated:[],left:[],bitSeen:new Set()};
 if(isTG)G.holdoutOnMap=H.id;
 if(isTG&&S.groupDecidePolicy)S.groupDecidePolicy(T,G,tOf(this));
 HF.stats.started++;HF.stats.byMethod[method]=(HF.stats.byMethod[method]||0)+1;if(best!==b0)HF.stats.elsewhere++;
 said(this,H,'chose',{b:best.id,kind:best.kind,from:best!==b0?b0.id:null,score:H.full.score,method,planner:planner.id});
 return H;
};
/* A tradesman braces what he places: every piece is braced from the first. */
const placeBase=P.holdoutPlace;
P.holdoutPlace=function(H     ,b     ,door     ,o     ,repair     ){
 const ok=placeBase.call(this,H,b,door,o,repair);
 if(ok&&H.full&&H.full.method==='trades'&&!o.braced){o.braced=true;o.hp*=HO.braced;o.maxHp=Math.max(o.maxHp||0,o.hp);door.maxHp=door.pieces.reduce((s     ,id     )=>{const p=this.objects[id];return s+(p&&p.hp>0?(p.maxHp||p.hp):0);},0);}
 return ok;
};

/* ---- a barred door opened, and barred again (the same work) ---- */
P.holdoutOpen=function(H     ,door     ,open     ){
 const b=this.buildings.find((x     )=>x.id===H.b);if(!b)return false;
 const side=door.axis==='v'?{x:0,y:1}:{x:1,y:0};
 let k=0,moved=false;
 for(const id of door.pieces){
  const o=this.objects[id];if(!o||o.hp<=0||!o.barricade)continue;
  if(open&&!o.barricade.open){
   o.barricade.home={x:o.x,y:o.y};
   const sgn=k%2?1:-1,off=Math.max(o.w,o.d)/2+door.w/2+.5;
   let p={x:o.x+side.x*off*sgn,y:o.y+side.y*off*sgn};
   if(!inRoom(b,p.x,p.y))p={x:o.x-side.x*off*sgn+door.in.x*.6,y:o.y-side.y*off*sgn+door.in.y*.6};
   o.x=p.x;o.y=p.y;o.barricade.open=true;moved=true;
  }else if(!open&&o.barricade.open&&o.barricade.home){
   for(const u of this.units){if(!u.alive||u.dead||u.zombie)continue;if(Math.abs(u.x-o.barricade.home.x)<o.w/2+.3&&Math.abs(u.y-o.barricade.home.y)<o.d/2+.3){u.x+=door.in.x*1.2;u.y+=door.in.y*1.2;if(this.menShifted)this.menShifted(u);}}
   o.x=o.barricade.home.x;o.y=o.barricade.home.y;o.barricade.open=false;moved=true;
  }
  k++;
 }
 if(!moved)return false;
 door.open=!!open;door.barred=!open&&door.pieces.some((id     )=>{const o=this.objects[id];return o&&o.hp>0;});
 if(open)HF.stats.opened++;else HF.stats.closed++;
 said(this,H,open?'opened':'closed',{door:door.i});
 if(this.requestGridRebuild)this.requestGridRebuild();else this.rebuildSpatial();
 return true;
};

/* ---- each second ---- */
const planBase=P.holdoutPlan;
P.holdoutPlan=function(H     ){
 if(!H.full||HF.on!==true)return planBase.call(this,H);
 if(H.ended)return;
 const b=this.buildings.find((x     )=>x.id===H.b);if(!b)return;
 this.holdoutFullBefore(H,b);
 if(H.ended)return;
 planBase.call(this,H);
 this.holdoutFullAfter(H,b);
};
P.holdoutFullBefore=function(H     ,b     ){
 const T=this.town,PP=T?T.reg.persons:null,F=H.full;
 const men=H.members.map((id     )=>this.entity?.(id)).filter((u     )=>u&&u.alive&&!u.zombie&&!u.dead);
 /* Leaving: a member whose decision takes him elsewhere goes, through a door opened for him. */
 const leaving=[];
 if(PP)for(const u of men){
  if(u.pid==null||PP.tier[u.pid]!==0||(u.hold&&u.hold.task&&u.hold.task.kind==='unbar'))continue;
  if(HF.leave.includes(S.townOptionName(PP.plan[u.pid]))||u.hold&&u.hold.out)leaving.push(u);
 }
 if(leaving.length){
  const open=H.doors.find((d     )=>!d.iso&&(d.open||d.breached||!d.barred));
  if(open||!inRoom(b,leaving[0].x,leaving[0].y)){for(const u of leaving)this.holdoutRelease(H,u);}
  else if(!men.some((u     )=>u.hold&&u.hold.task&&u.hold.task.kind==='unbar')){
   const ex=H.doors.find((d     )=>d.i===F.exit&&!d.iso)||H.doors.filter((d     )=>!d.iso)[0];
   const u=ex?leaving.slice().sort((a,c)=>Math.hypot(a.x-ex.x,a.y-ex.y)-Math.hypot(c.x-ex.x,c.y-ex.y)||a.id-c.id)[0]:null;
   if(u&&ex){this.holdoutDone(H,u);if(u.hold){const w=H.windows.find((x     )=>x.post===u.id);if(w){w.post=null;H.posts=H.posts.filter((p     )=>p.unit!==u.id);}if(H.watcher===u.id)H.watcher=null;
    u.hold.task={kind:'unbar',door:ex.i,phase:'go',at:{x:ex.x+ex.in.x*1.1,y:ex.y+ex.in.y*1.1}};}}
  }
 }
 if(!H.members.length||!H.members.some((id     )=>{const u=this.entity?.(id);return u&&u.alive&&!u.zombie;})){
  H.ended=this.time;HF.stats.ended++;said(this,H,'ended',{left:F.left.length});
  const TG=tgOf(this,H);if(TG&&TG.holdoutOnMap===H.id)TG.holdoutOnMap=null;
  return;
 }
 /* The keep: children and the frail to the inner room. */
 if(F.keep!=null&&PP){
  const r=b.rooms.find((x     )=>x.id===F.keep);
  for(const u of men){if(!u.hold||u.hold.task||u.pid==null)continue;
   if(PP.age[u.pid]<HF.keepAge||PP.fit[u.pid]<HF.frail){const p=this.floorIn?this.floorIn(r,{x:r.cx,y:r.cy}):{x:r.cx,y:r.cy};u.hold.task={kind:'keep',at:{x:p.x,y:p.y},phase:'go'};HF.stats.keep++;}}
 }
};
P.holdoutRelease=function(H     ,u     ){
 this.holdoutDone(H,u);
 const w=H.windows.find((x     )=>x.post===u.id);if(w){w.post=null;H.posts=H.posts.filter((p     )=>p.unit!==u.id);}
 if(H.watcher===u.id)H.watcher=null;
 H.members=H.members.filter((id     )=>id!==u.id);H.full.left.push(u.id);
 if(u.hold&&u.hold.out){const T=this.town;if(T&&u.pid!=null){const PP=T.reg.persons;PP.plan[u.pid]=0;S.townScheduleDecision(T,u.pid,'learned',tOf(this),.9);}}
 u.hold=null;u.o2left=H.id;HF.stats.left++;
 said(this,H,'left',{who:u.id});
};
P.holdoutFullAfter=function(H     ,b     ){
 const T=this.town,PP=T?T.reg.persons:null,F=H.full,TG=tgOf(this,H);
 const men=H.members.map((id     )=>this.entity?.(id)).filter((u     )=>u&&u.alive&&!u.zombie&&!u.dead&&!u.incapacitated);
 /* The rota. */
 if(H.watcher!=null){const w=this.entity?.(H.watcher);
  if(!w||!w.alive||!w.hold||!w.hold.task||w.hold.task.kind!=='watch'){H.watcher=null;F.watch.by=null;}
  else if(F.watch.by===w.id&&F.watch.since!=null&&this.time-F.watch.since>(HF.rota[F.method]??Infinity)){
   const win=H.windows.find((x     )=>x.post===w.id);if(win)win.post=null;H.posts=H.posts.filter((p     )=>p.unit!==w.id);
   w.hold.task=null;H.watcher=null;F.watch.by=null;HF.stats.relieved++;said(this,H,'relieved',{who:w.id});
  }
 }
 /* Raised by the watch: the house faces it. Posts on the far side are freed for the plan to put them toward it. */
 if(F.alerted&&this.time-F.alerted.t<1.5){
  H.threat={x:F.alerted.x,y:F.alerted.y};
  const far=Math.hypot(b.w,b.d);
  for(const p of H.posts.slice()){if(p.kind!=='post')continue;const w=H.windows.find((x     )=>x.i===p.window),u=this.entity?.(p.unit);
   if(!w||!u||!u.hold||!u.hold.task)continue;if(Math.hypot(w.x-F.alerted.x,w.y-F.alerted.y)>far&&!(u.seen&&u.seen.length)){w.post=null;H.posts=H.posts.filter((q     )=>q!==p);u.hold.task=null;}}
 }
 /* Arms: what the group has at home, fetched (group-plan.js). */
 if(this.groupArmUp)this.groupArmUp(H,men);
 /* The door. */
 if(T)this.holdoutGate(H,b,men);
 /* One of their own seen bitten, or who told. */
 if(PP&&TG&&TG.policy)for(const u of men){
  if(u.pid==null||F.isolated.includes(u.id)||!u.exposure&&PP.state[u.pid]!==S.townStates.exposed)continue;
  if(!F.bitSeen.has(u.id)){
   const told=PP.conceal[u.pid]===2,seen=u.bittenAt!=null&&this.time-u.bittenAt<3&&men.some((v     )=>v!==u&&Math.hypot(v.x-u.x,v.y-u.y)<8);
   if(!told&&!seen)continue;
   F.bitSeen.add(u.id);
  }
  this.holdoutBitten(H,b,u,TG.policy.bitten);
 }
 /* What moves the group to leave, told to each of them as he would see it. */
 if(T)this.holdoutTriggers(H,b,men);
};

/* ---- the door ---- */
P.holdoutGate=function(H     ,b     ,men     ){
 const T=this.town,PP=T.reg.persons,F=H.full,TG=tgOf(this,H),G=F.gate;
 const join=S.townOptionCode?S.townOptionCode('JOIN'):-1;
 const ext=H.doors.filter((d     )=>!d.iso);
 /* Who is at the door asking in. */
 if(!G.cur&&this.outbreak){
  let best=null,bd=HF.gateNear;
  for(const id of this.outbreak.civilians){
   const u=this.unitById(id);if(!u||!u.alive||u.zombie||u.dead||u.lifted||u.hold||u.pid==null||PP.tier[u.pid]!==0||G.turned.has(u.id)||u.o2left===H.id)continue;
   const asking=u.o2to===H.id||TG&&PP.plan[u.pid]===join&&PP.planTgt[u.pid]===TG.id;if(!asking)continue;
   if(inRoom(b,u.x,u.y))continue;
   for(const d of ext){const dd=Math.hypot(u.x-d.x,u.y-d.y);if(dd<bd){bd=dd;best={u,d};}}
  }
  if(best){G.cur={id:best.u.id,door:best.d.i,phase:'wait',t:this.time,until:null,verdict:null};HF.stats.arrivals++;}
 }
 const cur=G.cur;if(!cur)return;
 const a=this.unitById(cur.id),door=H.doors.find((d     )=>d.i===cur.door);
 if(!a||!a.alive||a.zombie||!door){
  if(door&&door.open&&cur.opened)this.holdoutOpen(H,door,false);
  G.cur=null;return;
 }
 a.o2wait={hid:H.id,at:{x:door.x-door.in.x*1.6,y:door.y-door.in.y*1.6}};
 /* A keeper, inside the door. */
 let k=men.find((u     )=>u.hold&&u.hold.task&&u.hold.task.kind==='gate');
 if(!k){k=pickFree(this,H,men,'gate',door);if(k)k.hold.task={kind:'gate',door:door.i,at:{x:door.x+door.in.x*1.4,y:door.y+door.in.y*1.4},phase:'go'};}
 if(!k)return;
 const at=Math.hypot(k.x-k.hold.task.at.x,k.y-k.hold.task.at.y)<1.2;
 const pol=TG&&TG.policy||{intake:'all',bitten:'isolate'};
 const die=(q     )=>S.livingDice(T.seed,0x35000000+(a.pid|0),H.id*8+q);
 if(cur.phase==='wait'){
  if(!at)return;
  if(pol.intake==='nobody'&&!(TG&&TG.members.some((m     )=>S.townTie&&S.townTie(T,m,a.pid)>=.6))){cur.verdict='refused';cur.phase='done';}
  else{const I=HF.inspect;cur.look=pol.intake==='inspect';cur.phase='inspect';
   cur.until=this.time+(cur.look?I.look[0]+(I.look[1]-I.look[0])*die(0):I.all);if(cur.look)HF.stats.inspected++;}
 }
 if(cur.phase==='inspect'&&this.time>=cur.until){
  const ex=a.exposure,exposed=!!ex||PP.state[a.pid]===S.townStates.exposed;
  let found=false;
  if(cur.look&&exposed){
   const kc=k.pid!=null&&TG&&TG.competence[k.pid]?TG.competence[k.pid].medical||0:0;
   const clock=ex&&ex.clock?(this.time-ex.at)/ex.clock:null,vis=!ex||VISIBLE.has(ex.part);
   found=die(1)<S.groupFindBite(T,a.pid,kc,false,clock)*(vis||clock!=null&&clock>=HF.find.signsAt?1:.2);
   if(!found&&pol.bitten==='out'&&!cur.strip){
    /* Asked to strip: a man hiding his bite refuses, and a refusal is a sign. */
    if(PP.conceal[a.pid]===1)found=true;
    else{cur.strip=true;HF.stats.stripped++;cur.until=this.time+HF.inspect.strip[0]+(HF.inspect.strip[1]-HF.inspect.strip[0])*die(2);cur.strip2=die(3)<S.groupFindBite(T,a.pid,kc,true,clock);return;}
   }
  }
  if(cur.strip&&cur.strip2)found=true;
  if(exposed&&cur.look){if(found)HF.stats.bitesFound++;else HF.stats.bitesMissed++;}
  cur.verdict=found?(pol.bitten==='out'?'refused':'isolate'):'in';cur.phase=cur.verdict==='refused'?'done':'open';
  said(this,H,'door',{who:a.id,verdict:cur.verdict,look:!!cur.look,strip:!!cur.strip});
 }
 if(cur.phase==='open'){
  if(door.barred&&!door.open){if(!cur.openAt)cur.openAt=this.time+HO.lift.base/2;if(this.time<cur.openAt)return;this.holdoutOpen(H,door,true);cur.opened=true;}
  cur.phase='enter';cur.until=this.time+HF.enterFor;
 }
 if(cur.phase==='enter'){
  const inside=inRoom(b,a.x,a.y);
  if(inside||this.time>cur.until){
   if(inside){
    a.o2wait=null;
    a.hold={hid:H.id,task:null};H.members.push(a.id);HF.stats.admitted++;
    if(TG&&a.pid!=null){S.groupJoin(T,TG,a.pid,tOf(this));PP.plan[a.pid]=S.townOptionCode('HOLD');}
    if(cur.verdict==='isolate'){H.full.bitSeen.add(a.id);this.holdoutBitten(H,b,a,'isolate');}
   }
   cur.phase='close';cur.closeAt=this.time+HO.lift.base/2;
  }else{a.path=this.pathTo?this.pathTo(a,{x:door.x+door.in.x*2,y:door.y+door.in.y*2}):[];return;}
 }
 if(cur.phase==='close'){if(this.time<cur.closeAt)return;if(cur.opened)this.holdoutOpen(H,door,false);cur.phase='done';}
 if(cur.phase==='done'){
  if(cur.verdict==='refused'){G.turned.add(a.id);a.o2wait=null;HF.stats.turnedAway++;
   if(a.pid!=null){PP.plan[a.pid]=0;S.townScheduleDecision(T,a.pid,'learned',tOf(this),.8);}a.intent='Turned away at the door';}
  if(k.hold&&k.hold.task&&k.hold.task.kind==='gate')k.hold.task=null;
  G.cur=null;
 }
};

/* ---- the bitten ---- */
P.holdoutBitten=function(H     ,b     ,u     ,policy     ){
 const F=H.full;if(F.isolated.includes(u.id))return;
 if(policy==='out'){
  F.isolated.push(u.id);HF.stats.putOut++;
  if(u.hold){this.holdoutDone(H,u);u.hold.out=true;}
  said(this,H,'putOut',{who:u.id});
  return;
 }
 const r=F.iso!=null?b.rooms.find((x     )=>x.id===F.iso):null;if(!r)return;
 F.isolated.push(u.id);HF.stats.isolated++;
 if(u.hold){this.holdoutDone(H,u);const w=H.windows.find((x     )=>x.post===u.id);if(w){w.post=null;H.posts=H.posts.filter((p     )=>p.unit!==u.id);}if(H.watcher===u.id)H.watcher=null;
  const p=this.floorIn?this.floorIn(r,{x:r.cx,y:r.cy}):{x:r.cx,y:r.cy};u.hold.task={kind:'isolate',at:{x:p.x,y:p.y},phase:'go',room:r.id};}
 /* Its door, barred from outside the room. */
 if(!F.isoDoor){
  const d=(b.doors||[]).find((x     )=>!x.exterior&&(x.rooms||[]).includes(r.id));
  if(d){const n=d.axis==='v'?{x:1,y:0}:{x:0,y:1},intoRoom=Math.hypot(d.x+n.x*.8-r.cx,d.y+n.y*.8-r.cy)<Math.hypot(d.x-n.x*.8-r.cx,d.y-n.y*.8-r.cy);
   const o={i:100+H.doors.length,kind:'door',x:d.x,y:d.y,axis:d.axis,w:d.w,exterior:false,iso:true,in:intoRoom?{x:-n.x,y:-n.y}:n,pieces:[],barred:false,breached:false,maxHp:0};
   H.doors.push(o);F.isoDoor=o.i;}
 }
 said(this,H,'isolated',{who:u.id,room:r.id});
};

/* ---- what moves them to leave ---- */
P.holdoutTriggers=function(H     ,b     ,men     ){
 const T=this.town,PP=T.reg.persons,F=H.full,R=HF.trigger;
 const fire=(why     ,n     )=>{
  const last=F.triggers[why];if(last!=null&&this.time-last<R.again)return;
  F.triggers[why]=this.time;HF.stats.triggers[why]=(HF.stats.triggers[why]||0)+1;
  said(this,H,'trigger',{why,n});
  const tT=tOf(this),FR=S.townFrameCode;
  for(const u of men){if(u.pid==null||PP.tier[u.pid]!==0)continue;
   const q=S.townToTown(T,u.x,u.y),cell=S.townCellAt(T.plan,q.x,q.y);
   S.townLearn(T,u.pid,{kind:'attack',cell,n:Math.max(1,n|0),frame:FR?FR.dead:-1,conf:1,channel:'eye',from:-1,alarm:.95},tT);
   S.townScheduleDecision(T,u.pid,'learned',tT,.95);}
 };
 if(H.said.inside)fire('inside',1);
 const seen=seenBy(this,men);
 /* Openings under attack against able hands. */
 const ext=H.doors.filter((d     )=>!d.iso);
 const threatened=ext.filter((d     )=>seen.some(p=>Math.hypot(p.x-d.x,p.y-d.y)<15)).length;
 const able=men.filter((u     )=>u.pid==null||PP.age[u.pid]>=HF.keepAge&&PP.fit[u.pid]>=HF.frail).length;
 if(threatened&&able/threatened<R.perOpening)fire('fewHands',threatened);
 /* Rounds against what is coming. */
 const coming=new Set();for(const u of men)for(const sid of u.seen||[]){const z=this.entity?.(sid);if(z&&z.zombie&&z.alive&&Math.hypot(z.x-b.x,z.y-b.y)<R.within)coming.add(sid);}
 const rounds=men.filter((u     )=>u.townArmed||armed(u)).reduce((s     ,u     )=>s+(u.rounds||0)+(u.reserveRounds||0),0);
 if(coming.size>=3&&men.some((u     )=>u.townArmed)&&rounds<R.rpk*coming.size)fire('rounds',coming.size);
 /* Fire. */
 for(const f of this.fires||[]){if(f.intensity>0&&Math.abs(f.x-b.x)<b.w/2+R.fire&&Math.abs(f.y-b.y)<b.d/2+R.fire){fire('fire',1);break;}}
 /* One of their own turned inside. */
 for(const k in H.said)if(k.startsWith('turned')&&H.said[k]===true){H.said[k]='told';const TG=tgOf(this,H);if(TG){TG.turnedInside=true;if(S.groupDecidePolicy)S.groupDecidePolicy(T,TG,tOf(this));}fire('turned',1);}
};

/* ---- the full tasks, on the members' own thinks ---- */
const workBase=P.holdoutWork;
P.holdoutWork=function(u     ){
 const t=u.hold.task,H=this.holdouts[u.hold.hid];
 if(!H||!H.full||HF.on!==true)return workBase.call(this,u);
 const b=this.buildings.find((x     )=>x.id===H.b);
 const goTo=(at     ,why     )=>{if(dist(u,at)>.8){walking(u);if(!u.path||!u.path.length||this.time>(t.pathAt||0)){t.pathAt=this.time+2;u.path=this.pathTo(u,at);}u.intent=why;return true;}u.path=[];return false;};
 switch(t.kind){
  case'watch':{
   const r=workBase.call(this,u);
   if(dist(u,t.at)<=.8)this.holdoutNotice(H,u);
   return r;
  }
  case'keep':if(goTo(t.at,'To the inner room'))return true;u.intent='In the inner room, kept back';u.posture='crouch';return true;
  case'isolate':if(goTo(t.at,'To a room of his own: he is bitten'))return true;u.intent='Shut in a room of his own: bitten';return true;
  case'gate':{
   if(goTo(t.at,'To the door: somebody is asking in'))return true;
   const d=H.doors.find((x     )=>x.i===t.door);if(d)u.angle=CinderDMath.atan2(-d.in.y,-d.in.x);
   const c=H.full.gate.cur;u.intent=!c?'At the door':c.phase==='inspect'?(c.strip?'At the door: a strip check, in the back room':'At the door: looking them over, hands, arms, neck'):c.phase==='open'||c.phase==='close'?'At the door: shifting the barricade':'At the door';
   return true;
  }
  case'unbar':{
   const d=H.doors.find((x     )=>x.i===t.door);if(!d||d.open||d.breached||!d.barred){u.hold.task=null;return false;}
   if(goTo(t.at,'To the door: opening the way out'))return true;
   if(t.phase==='go'){t.phase='lift';t.until=this.time+HO.lift.base/2;}
   u.intent='Shifting the barricade off the door';
   if(this.time>=t.until){this.holdoutOpen(H,d,true);u.hold.task=null;}
   return true;
  }
 }
 return workBase.call(this,u);
};
/* The watcher at his window: what he sees he notices as it comes, less of it the longer he has been on post. */
P.holdoutNotice=function(H     ,u     ){
 const F=H.full,W=F.watch,M=HF.mackworth;
 if(W.by!==u.id){W.by=u.id;W.since=this.time;}
 const c=u.civ,id=c&&c.watch?c.watch.id:null;if(id==null)return;
 const z=this.entity?.(id);if(!z||!z.zombie||!z.alive)return;
 if(W.noticed.has(id))return;
 const d=Math.hypot(z.x-u.x,z.y-u.y);
 if(!W.missed.has(id)){
  const decline=M.drop*Math.min(1,(this.time-W.since)/M.over)*(1+(u.fatigue||0));
  if(S.livingDice(seedOf(this),0x36000000+u.id,id)<decline){W.missed.add(id);HF.stats.missed++;return;}
 }else if(d>M.near)return;
 W.noticed.add(id);HF.stats.noticed++;
 const fresh=!F.alerted||this.time-F.alerted.t>20||Math.hypot(F.alerted.x-z.x,F.alerted.y-z.y)>15;
 F.alerted={t:this.time,x:z.x,y:z.y,by:u.id};
 if(fresh){HF.stats.alerts++;said(this,H,'watch',{by:u.id,x:Math.round(z.x),y:Math.round(z.y),d:Math.round(d)});
  this.log?.('HOLDOUT','"One of them, '+Math.round(d)+' metres out!" The house turns to it.');}
};
/* Waiting at the door, and kept in the room: the work before the person's own think. */
const thinkFull=P.thinkUnit;
P.thinkUnit=function(u     ){
 if(HF.on===true&&u&&u.o2wait&&u.alive&&!u.zombie&&!u.hold&&!inDanger(this,u)){
  const w=u.o2wait,H=this.holdouts&&this.holdouts[w.hid];
  if(H&&H.full&&H.full.gate.cur&&H.full.gate.cur.id===u.id&&H.full.gate.cur.phase!=='enter'){
   if(dist(u,w.at)>1){walking(u);if(!u.path||!u.path.length)u.path=this.pathTo(u,w.at);}else u.path=[];
   u.intent='Waiting at the door to be let in';return;
  }
  if(!H||!H.full||!H.full.gate.cur||H.full.gate.cur.id!==u.id)u.o2wait=null;
 }
 return thinkFull.call(this,u);
};

if(S.onStepEnd)S.onStepEnd('holdout',function(           dt     ){this._lastDt=dt;if(HO.on)this.stepHoldouts();});
})();
