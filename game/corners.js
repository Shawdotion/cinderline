/* GENERATED from src/corners.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Combined Arms 3.0 — corners: leaning round cover, and firing blind over it.

   Two things a man in cover does that the model did not let him do.

   LEANING. Behind the corner of a building, a door frame, a window jamb or the end of a wall, the only way
   to see what is on the other side is to put his head out past the edge. A man who knows his business puts
   out no more of himself than he has to — an eye, a shoulder and the weapon — and a man who does not leans
   right out. The head goes out a few tens of centimetres, the chest a little less, the hips hardly at all
   and nothing below them. What that changes is geometry, not a rule: he looks from where his head is
   (operations.js sight), he fires from where his weapon is (sim.js shoot), rounds strike what is out past
   the edge (bodyVolumes here), and the enemy sees, and aims at, what is showing (operations.js
   aimPointFor). A head at the edge of a wall is a small thing and is picked out more slowly than a man —
   until it fires, and the flash gives it away.

   FIRING BLIND. A man who will not put his head up — pinned, or with the enemy close and coming — can still
   put his weapon up: over the top of the wall or round the corner, and fire at where he thinks they are
   without seeing them. It hits almost nothing. What it does is crack over the heads of the men it is fired
   at, which is sometimes all that stands between him and them. Trained men are taught not to — it is
   ammunition gone for nothing, and it can hit anybody — and mostly do not unless the enemy is on top of
   them; frightened and badly trained men do it a great deal. Up there are his hands and his weapon, not
   his head, so that is what can be hit.

   Who decides is the soldier (ai-soldier.js): he leans when he wants to see and cannot from where he is,
   and asks himself whether to fire blind when he is down in cover. The renderer draws `u.lean` and
   `u.blind`; nothing here knows what mode it is in. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const baseStep=P.step,baseVolumes=P.bodyVolumes,baseConspicuity=P.conspicuity,baseSpec=P.weaponSpec,
      baseShoot=P.shoot,baseHit=P.applyProjectileHit,basePerceive=P.perceive,baseSetup=P.setup;
/* The battle's seed as it was given, for draws of a man's own (blindFire): `seed` itself is the stream. */
P.setup=function(...args       ){if(this.handSeed==null)this.handSeed=this.seed>>>0;return baseSetup.apply(this,args);};

const LEAN     ={
 reach:[.22,.32,.45],      // metres his head goes out past his feet, tried shortest first by a man who knows how
 knows:.5,                 // ...which is a man with this much fieldcraft; below it he leans right out
 rate:2.4,                 // metres a second his head moves out or back in: a lean is a fifth of a second
 /* How far each part of him goes with his head. */
 part:{brain:1,head:1,chest:.62,arms:.72,abdomen:.28,legs:0},
 gun:.9,                   // the weapon, at his cheek, is nearly where his eye is
 shows:.4,                 // how much slower a head and a shoulder at a corner is picked out than a man
 showsFiring:.75,          // ...and when it is firing: the flash is not much smaller for it
 recheck:1.6,              // seconds before he works out again which way to lean from the same spot
 corner:{tall:1.6,long:1.2,off:.45,from:.3}   // cover spots at the ends of walls: taller and longer than
                                              // this, a man hugging it this far off and this far in from its end
};
S.leanModel=LEAN;

const BLIND     ={
 weapons:new Set(['RIFLE','MG','GRENADIER','ENGINEER','SCOUT','MEDIC','BREACHER','SUPPLY','PISTOL']),
 range:120,                // beyond this, fire nobody can see the fall of is not even suppression
 pistolRange:25,
 near:[20,70],             // the enemy this close is everything; beyond the second figure it is little
 stale:10,                 // seconds: he fires at a place he knows about, not one he half remembers
 over:{prone:.95,crouch:2.05},   // the highest top of cover, above his own ground, he can hold a weapon over
 kneelHidden:1.15,         // ...and the lowest that still hides a kneeling man's eyes
 raise:.12,                // the muzzle this far above it
 reach:2.5,                // ...and the cover must be this close in front of him
 burst:[1.2,2.4],          // seconds with the weapon up
 cadence:[.2,.35],         // seconds between rounds from a rifle: as fast as the trigger goes
 rest:[2.5,6],             // seconds before he does it again, fewer the more frightened he is
 decide:[1.6,3],           // seconds between asking himself
 spread:3,                 // times his ordinary dispersion across: nothing about it is aimed
 vertical:.035,            // radians either way up and down, about a level he is holding
 error:[2,.08],            // metres, and this many per metre of range, off where he thinks they are
 lift:[.3,1.1],            // metres high: a weapon held up blind climbs
 rise:3                    // seconds he gives himself to get onto a knee (or up) to do it, before he thinks better of it (EST; Move 6.1)
};
S.blindFireModel=BLIND;

/* ---- leaning ------------------------------------------------------------------------------------ */

/* Where a part of him is while he leans: his head all the way out, his legs where they were. */
P.leanPart=function(u     ,part     ){
 const f=LEAN.part[part]??1;
 return{x:u.x+(u.leanX||0)*f,y:u.y+(u.leanY||0)*f};
};
/* To see `look` from `p` at `posture`: which side to lean out, and how far. Null if leaning will not do it.
   The side is across the line to what he is looking at, which is the way he faces. A lean that would put
   his head into the wall he is against sees nothing: a ray begun inside a solid is blocked where it starts. */
P.leanView=function(p     ,look     ,posture     ,skill     ){
 if(!look||!this.viewFrom)return null;
 const f=CinderDMath.atan2(look.y-p.y,look.x-p.x),sx=-CinderDMath.sin(f),sy=CinderDMath.cos(f);
 const R=LEAN.reach,full=R[R.length-1];
 for(const side of [1,-1]){
  if(!this.viewFrom({x:p.x+sx*side*full,y:p.y+sy*side*full},look,posture))continue;
  let reach=full;
  if((skill??0)>=LEAN.knows)for(let i=0;i<R.length-1;i++){
   if(!this.viewFrom({x:p.x+sx*side*R[i],y:p.y+sy*side*R[i]},look,posture))continue;
   /* (Quarters 7.424) his gun is not as far out as his eye, and has to clear the edge too (come-up.ts) */
   if(this.gunRound&&S.comeUpModel.on===true){const g=(R[i]*LEAN.gun-S.comeUpModel.clear)*side;if(!this.gunRound(p,p.x+sx*g,p.y+sy*g,look,posture,side))continue;}
   reach=R[i];break;
  }
  return{side,reach};
 }
 return null;
};
/* The same question for a man where he is, remembered for a second or two while he stays put. */
P.cornerPlan=function(u     ,look     ,posture     ){
 const c=u.cornerPlan;
 if(c&&this.time<c.until&&c.posture===posture&&Math.abs(c.x-u.x)<.3&&Math.abs(c.y-u.y)<.3&&dist(c.look,look)<3)return c.plan;
 const skill=this.skill?this.skill(u,'fieldcraft'):.5;
 const plan=this.leanView(u,look,posture,skill);
 u.cornerPlan={until:this.time+LEAN.recheck,posture,x:u.x,y:u.y,look:{x:look.x,y:look.y},plan};
 return plan;
};
/* Lean out (or come back in, with no plan). Facing what he is leaning out to look at. */
P.setLean=function(u     ,plan     ,look     ){
 if(!plan){if(u.leanTo)u.leanTo=0;return;}
 u.leanTo=plan.side*plan.reach;
 if(look)u.angle=CinderDMath.atan2(look.y-u.y,look.x-u.x);
};

/* Places to lean from: hugging the end of a wall, just in from the edge, on either face — a garden wall, a
   hedge, a shed, the corner of a house. Asked only for firing positions; they are no better than any other
   spot to hide at. A house is the exception that has its own rules (strongpoints.js, cqc.js): inside it,
   men fight from the rooms, back from the windows and off the doors, and a window jamb or a door frame is
   not offered; outside it, only its real corners are, and only to a man who is outside it. */
const inFootprint=(p     ,b     ,m=0)=>Math.abs(p.x-b.x)<b.w/2+m&&Math.abs(p.y-b.y)<b.d/2+m;
const atCorner=(p     ,b     )=>Math.abs(Math.abs(p.x-b.x)-b.w/2)<.7&&Math.abs(Math.abs(p.y-b.y)-b.d/2)<.7;
P.cornerCandidates=function(near     ,radius     ){
 const out       =[],C=this.GRID_CELL||6,pad=this.GRID_PAD||2,cells=this.cells,K=LEAN.corner;
 if(!cells)return out;
 const seen=new Set(),houses=new Map();
 const house=(id     )=>{if(!houses.has(id))houses.set(id,(this.buildings||[]).find((b     )=>b.id===id)||null);return houses.get(id);};
 const x0=Math.floor((near.x-radius)/C)+pad,x1=Math.floor((near.x+radius)/C)+pad,
       y0=Math.floor((near.y-radius)/C)+pad,y1=Math.floor((near.y+radius)/C)+pad;
 for(let gx=Math.max(0,x0);gx<=Math.min(this.gridW-1,x1);gx++)for(let gy=Math.max(0,y0);gy<=Math.min(this.gridH-1,y1);gy++){
  const list=cells[gy*this.gridW+gx];if(!list)continue;
  for(const o of list){
   if(seen.has(o)||o.vehicle||o.hp<=0||(o.z||0)>1.2||o.h<K.tall)continue;seen.add(o);
   /* A tree thick enough to be cover is a corner on every side (The Wing 4.8): a man behind a trunk fires
      from beside it, leaning out past the bark, not through it. */
   if(o.fixture==='tree'){
    if(o.felled||o.w<(S.treeModel?.coverTrunk??.34))continue;
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
     const p={x:o.x+dx*(o.w/2+K.off),y:o.y+dy*(o.d/2+K.off),o,corner:true};
     if(dist(p,near)<=radius)out.push(p);
    }
    continue;
   }
   const alongX=o.w>=o.d,len=alongX?o.w:o.d,thick=alongX?o.d:o.w;
   if(len<K.long)continue;
   const H=o.building!=null?house(o.building):null;
   if(o.building!=null&&(!H||inFootprint(near,H)))continue;
   for(const end of [-1,1]){
    const tip=alongX?{x:o.x+end*len/2,y:o.y}:{x:o.x,y:o.y+end*len/2};
    if(H&&!atCorner(tip,H))continue;
    for(const face of [-1,1]){
     const a=end*(len/2-K.from),b=face*(thick/2+K.off);
     const p=alongX?{x:o.x+a,y:o.y+b,o,corner:true}:{x:o.x+b,y:o.y+a,o,corner:true};
     if(H&&inFootprint(p,H,.05))continue;
     if(dist(p,near)<=radius)out.push(p);
    }
   }
  }
 }
 return out;
};

/* ---- somewhere else next time ---------------------------------------------------------------------

   A man who has just been up looking and firing, and gone down again, is watched: somebody has his sights
   on the place his head went down, and will have him the moment it comes up there again (weapons.js holds
   an aim on a spot). A man who knows his business comes up somewhere else — a metre along the wall, on
   the other side of the gap he was at — and costs the watcher a swing and a settle. At long range a metre
   is nothing to the watcher and he does not bother; close, it is the difference. He moves low, while he
   is down anyway, and stays inside the place his section gave him. */
const SHIFT={range:60,knows:.45,by:.9,arrived:.25};
S.peekShiftModel=SHIFT;
P.peekShift=function(u     ,threat     ,look     ,s     ,cover     ){
 u.peekSpot=null;
 if(!s||!threat||dist(u,threat)>SHIFT.range)return;
 if((this.skill?this.skill(u,'fieldcraft'):.5)<SHIFT.knows)return;
 /* Along the cover: across the line to the threat, to the other side of his place from where he is. */
 const a=CinderDMath.atan2(threat.y-s.y,threat.x-s.x),px=-CinderDMath.sin(a),py=CinderDMath.cos(a);
 const now=(u.x-s.x)*px+(u.y-s.y)*py;
 const order=Math.abs(now)>.3?[-Math.sign(now)*SHIFT.by,0]:this.handDraw(u,11)<.5?[SHIFT.by,-SHIFT.by]:[-SHIFT.by,SHIFT.by];
 /* (Quarters 7.424) for a man who has to go round it, nearer steps too: a column's end is nearer than a wall's */
 const short=!!(u.comeUpPlan&&u.comeUpPlan.plan&&!u.comeUpPlan.plan.gun);
 if(short)for(const k of [.67,.47])for(const off of [SHIFT.by,-SHIFT.by])order.push(off*k);
 for(const off of order){
  const q={x:s.x+px*off,y:s.y+py*off};
  if(Math.hypot(q.x-u.x,q.y-u.y)<.4||this.blocked(q.x,q.y,.3))continue;
  if(!this.protectedAt(q,threat,cover))continue;
  /* (Quarters 7.424) a man whose gun does not clear it from his full height wants an end to go round */
  if(look&&(short||!this.viewPosture(q,look))&&!this.leanView(q,look,cover,0))continue;
  u.peekSpot={x:q.x,y:q.y,sx:s.x,sy:s.y};
  this.stats.peekShifts=(this.stats.peekShifts||0)+1;
  return;
 }
};
/* While he is down: on his way there, if he has somewhere to go. */
P.toPeekSpot=function(u     ,s     ){
 const q=u.peekSpot;
 if(!q||q.sx!==s.x||q.sy!==s.y){u.peekSpot=null;return false;}
 if(Math.hypot(q.x-u.x,q.y-u.y)<=SHIFT.arrived)return false;
 u.path=[{x:q.x,y:q.y}];u.slotPace='walk';
 u.intent='Down: moving along his cover to come up somewhere else';
 return true;
};

/* ---- firing blind --------------------------------------------------------------------------------- */

/* How he can get his weapon up without his head: over the top of the cover just in front of him if it is
   low enough to reach over, or else round its edge. Null: neither. */
P.blindHold=function(u     ,threat     ){
 const g=this.heightAt?.(u.x,u.y)||0,gt=this.heightAt?.(threat.x,threat.y)||0;
 const low=u.posture==='prone';
 const chest={x:u.x,y:u.y,z:g+(low?.35:.8)},aim={x:threat.x,y:threat.y,z:gt+1.2};
 const d=dist(u,threat)||1;
 const hit=this.ray(chest,aim);
 /* Blind fire is from behind something. With nothing close between him and them he is not in cover — he
    is lying in the open not yet sure of what he is looking at — and there is nothing to fire over or round. */
 if(!hit||hit.t*d>BLIND.reach+1)return null;
 if(hit.t*d<BLIND.reach){
  let top;
  if(hit.o.terrain)top=(this.heightAt?.(chest.x+(aim.x-chest.x)*hit.t,chest.y+(aim.y-chest.y)*hit.t)||0)+.08;
  else{const b=this.worldBox?this.worldBox(hit.o):hit.o;top=(b.z||0)+b.h;}
  /* Lying down he can reach over a log or a low wall; over anything higher he comes up on a knee to do it,
     if the wall still hides his head when he is kneeling — over a lower one he would simply look. */
  let posture=low?'prone':'crouch';
  if(low&&top-g>BLIND.over.prone&&top-g<=BLIND.over.crouch&&top-g>=BLIND.kneelHidden&&this.protectedAt(u,threat,'crouch'))posture='crouch';
  if(top-g<=BLIND.over[posture]){
   const t=Math.max(0,hit.t-.1/d);
   return{x:chest.x+(aim.x-chest.x)*t,y:chest.y+(aim.y-chest.y)*t,z:top+BLIND.raise,mode:'over',posture,ux:u.x,uy:u.y};
  }
 }
 const posture=low?'prone':'crouch';
 const view=this.leanView(u,threat,posture,0);
 if(view){
  const f=CinderDMath.atan2(threat.y-u.y,threat.x-u.x),r=view.reach+.15;
  return{x:u.x-CinderDMath.sin(f)*view.side*r,y:u.y+CinderDMath.cos(f)*view.side*r,z:g+(low?.35:1.05),mode:'round',posture,ux:u.x,uy:u.y};
 }
 return null;
};
/* Whether he is still where he took his hold (half a metre: a man shifting on his knee, not one moved off it). */
function heldAt(u     ,B     ){const h=B.how;return !h||h.ux==null||Math.hypot(u.x-h.ux,u.y-h.uy)<=.5;}
const BLIND_SAYS     ={over:'Firing blind over the top',round:'Firing blind round the corner'};
/* His own dice, not the battle's. Whether a man fires blind is asked of many men who then do not; drawn
   from the simulation's one stream, merely asking changed every later draw in the battle, so that adding
   a thing nobody did changed who lived. A draw is his, the moment's and the question's, and the battle's
   own stream moves only for rounds actually fired (the same idea as senses.js hearing). */
function hash(a     ,b     ,c     ){
 let h=Math.imul((a|0)^0x9e3779b9,0x85ebca6b)^Math.imul((b|0)+0x632be5ab,0xc2b2ae35)^Math.imul((c|0)+0x27d4eb2f,0x165667b1);
 h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;h=Math.imul(h,0x297a2d39);h^=h>>>15;
 return(h>>>0)/4294967296;
}
P.handDraw=function(u     ,k     ){
 const n=typeof u.id==='number'?u.id:String(u.id).split('').reduce((s,c)=>s*31+c.charCodeAt(0)|0,7);
 return hash(n^(this.handSeed|0),Math.floor(this.time*20),k);
};
/* A man down in cover, with an enemy he knows of and cannot see: does he put his weapon up and fire
   without looking? Returns true while he is doing it. */
P.blindFire=function(u     ,threat     ){
 const B=u.blind;
 /* Move 6.1: getting there first. A man flat behind a wall has to come up onto a knee to put his rifle over it, and
    his body takes about half a second of his second or two to do it (locomotion.js); the burst starts when he is
    there, not when he made up his mind. A man who cannot get there in time thinks better of it. */
 if(B&&B.rise){
  if(B.how.posture)u.posture=B.how.posture;
  if(B.how.posture&&u.posture!==B.how.posture){
   if(this.time<B.rise.by){u.intent='Coming up to fire blind';return true;}
   u.blind={next:this.time+B.rise.rest,until:0};return false;
  }
  this.openBlind(u,B);
 }
 if(B&&B.at&&this.time<B.until){
  /* (Muzzles 7.30) The hold is a place in the world beside the cover he chose it from: a man moved off that place (shoved
     by a hull, crawling, settling) is no longer holding his weapon there, and the burst is over. Before this his rounds
     went on leaving the old place, once 14.7 m from him. */
  if(!heldAt(u,B)){B.until=this.time;return false;}
  if(B.how.posture)u.posture=B.how.posture;
  u.fireAt=B.at;u.intent=BLIND_SAYS[B.how.mode];return true;
 }
 if(B&&this.time<B.next)return false;
 if(!threat||u.roe==='hold'||u.conserving||!(u.rounds>0)||!BLIND.weapons.has(u.weapon))return false;
 if(u.path&&u.path.length)return false;                     // on the move, even along his cover
 if((u.seen||[]).length)return false;                       // he can see somebody: he aims at him
 if(this.time-(threat.time??this.time)>BLIND.stale)return false;
 const pistol=u.weapon==='PISTOL'||u.activeSlot==='secondary';
 const d=dist(u,threat);
 if(d<3||d>(pistol?BLIND.pistolRange:BLIND.range))return false;
 /* Nothing is kept down by fire that cannot be frightened by it. */
 if(threat.id!=null&&this.meleeOnly){const e=this.entity(threat.id);if(e&&this.meleeOnly(e))return false;}
 u.blind={next:this.time+BLIND.decide[0]+this.handDraw(u,1)*(BLIND.decide[1]-BLIND.decide[0]),until:0};
 /* The urge: how frightened he is and how close they are. What holds it back is fire discipline. A trained
    man with the enemy at sixty metres and rounds going over keeps his head down and waits; with them at
    twenty and coming he puts his rifle over the wall like anybody else. */
 const disc=this.skill?this.skill(u,'discipline'):.5,comp=this.skill?this.skill(u,'composure'):.5;
 const fear=u.suppression*(1-comp*.6);
 const near=clamp((BLIND.near[1]-d)/(BLIND.near[1]-BLIND.near[0]),.15,1);
 const p=clamp((fear+near)*(1.15-disc)-.25,0,.85);
 if(!(this.handDraw(u,2)<p))return false;
 const how=this.blindHold(u,threat);
 if(!how)return false;
 const err=BLIND.error[0]+d*BLIND.error[1],a=this.handDraw(u,3)*Math.PI*2,r=Math.sqrt(this.handDraw(u,4))*err;
 const x=clamp(threat.x+CinderDMath.cos(a)*r,1,this.map.w-1),y=clamp(threat.y+CinderDMath.sin(a)*r,1,this.map.h-1);
 const at={x,y,aimZ:(this.heightAt?.(x,y)||0)+1.2+BLIND.lift[0]+this.handDraw(u,5)*(BLIND.lift[1]-BLIND.lift[0]),
  id:'blind:'+u.id+':'+Math.round(this.time*10)};
 /* Up for a second or two of firing — counted from when his weapon is ready to fire again. */
 const up=Math.max(0,u.cooldown||0)+BLIND.burst[0]+this.handDraw(u,6)*(BLIND.burst[1]-BLIND.burst[0]);
 const rest=(BLIND.rest[0]+this.handDraw(u,7)*(BLIND.rest[1]-BLIND.rest[0]))*(1.2-fear*.6);
 /* Move 6.1: his body is not yet where the hold needs it. He goes for it now; the window opens when he is there. */
 const L=S.locomotionModel;
 if(L&&L.on&&how.posture&&u.posture!==how.posture){
  u.blind={at,how,since:this.time,until:0,next:Infinity,rise:{by:this.time+BLIND.rise,up,rest,ready:.3+this.handDraw(u,8)*.25}};
  u.leanTo=0;u.posture=how.posture;u.angle=CinderDMath.atan2(y-u.y,x-u.x);u.intent='Coming up to fire blind';
  return true;
 }
 u.blind={at,how,since:this.time,until:this.time+up,
  next:this.time+up+rest};
 u.leanTo=0;
 if(how.posture)u.posture=how.posture;
 /* No sight picture to take: the time it takes is getting the weapon up there. */
 u.fireAt=at;u.aimTarget=at.id;u.aimReady=this.time+.3+this.handDraw(u,8)*.25;
 u.angle=CinderDMath.atan2(y-u.y,x-u.x);
 u.intent=BLIND_SAYS[how.mode];
 this.stats.blindBursts=(this.stats.blindBursts||0)+1;
 return true;
};
/* The burst opens: he is up where the hold needs him (Move 6.1). Up for as long as he decided, counted from now. */
P.openBlind=function(u     ,B     ){
 const R=B.rise;B.rise=null;B.until=this.time+R.up;B.next=B.until+R.rest;
 u.fireAt=B.at;u.aimTarget=B.at.id;u.aimReady=this.time+R.ready;
 u.angle=CinderDMath.atan2(B.at.y-u.y,B.at.x-u.x);
 u.intent=BLIND_SAYS[B.how.mode];
 this.stats.blindBursts=(this.stats.blindBursts||0)+1;
};
/* Seeing nobody ends a man's sight picture (weapons.js) — but a man firing blind has none to lose, and
   starting one again every time he looked at nothing kept every burst waiting out a full aim. */
P.perceive=function(u     ){
 const B=u&&u.blind,keep=B&&B.at&&this.time<B.until?u.aimTarget:undefined;
 const r=basePerceive.call(this,u);
 if(keep!=null&&u.aimTarget==null&&!(u.seen||[]).length)u.aimTarget=keep;
 return r;
};
/* The shot gate's answer for blind fire: no question asked, laid at the height he guessed. */
P.blindAim=function(u     ,target     ){
 const B=u.blind;
 if(!B||!B.at||target!==B.at||this.time>=B.until)return null;
 return{z:B.at.aimZ,part:'blind'};
};

/* ---- where his weapon is ---------------------------------------------------------------------------- */

P.gunPoint=function(u     ){
 if(!u||u.vehicle)return null;
 const B=u.blind;
 if(B&&B.how&&this.time<B.until&&heldAt(u,B))return B.how;
 if(u.lean){
  const g=this.heightAt?.(u.x,u.y)||0;
  return{x:u.x+u.leanX*LEAN.gun,y:u.y+u.leanY*LEAN.gun,z:g+(u.posture==='prone'?.5:u.posture==='crouch'?1.1:1.6)*(this.bodyK?this.bodyK(u):1)};
 }
 return null;
};
P.weaponSpec=function(u     ,need     ){
 const w=baseSpec.call(this,u,need),B=u&&u.blind;
 if(!S.specNeeds(need,'spread')||!w||!B||!B.at||this.time>=B.until)return w;
 w.spread=(w.spread||1)*BLIND.spread;// this call's own spec (weapons.js)
 return w;
};
P.shoot=function(u     ,target     ){
 const B=u&&u.blind;
 if(!(B&&B.at&&this.time<B.until))return baseShoot.call(this,u,target);
 const n=this.projectiles.length,r=baseShoot.call(this,u,target);
 if(this.projectiles.length>n){
  const p=this.projectiles.at(-1);
  p.blind=true;this.stats.blindShots=(this.stats.blindShots||0)+1;
  /* A weapon held up over a wall is held about level: its error is to the sides and upwards, not into
     the ground a few metres in front of him — which is where a man's ordinary error, three times over,
     put half of it. Laid for the height he guessed, a couple of degrees either way. */
  const h=Math.hypot(p.vx,p.vy);
  if(h>1&&B.at.aimZ!=null){
   const tof=Math.max(.02,Math.hypot(B.at.x-p.x,B.at.y-p.y)/h);
   p.vz=(B.at.aimZ-p.z)/tof+.5*9.81*tof+h*(this.random()-.5)*2*BLIND.vertical;
  }
  /* Nothing to settle between rounds: he works the trigger as fast as it will go. A machine gun keeps
     its own bursts. */
  if(u.weapon!=='MG')u.cooldown=Math.min(u.cooldown,BLIND.cadence[0]+this.random()*(BLIND.cadence[1]-BLIND.cadence[0]));
 }
 return r;
};
if(baseHit)P.applyProjectileHit=function(u     ,p     ){
 if(p&&p.blind)this.stats.blindHits=(this.stats.blindHits||0)+1;
 return baseHit.call(this,u,p);
};

/* ---- what shows of him ------------------------------------------------------------------------------- */

P.bodyVolumes=function(u     ){
 const boxes=baseVolumes.call(this,u);
 /* Living 1b (F, S.lyingBodyModel): a man lying down lies along the ground (battlefield.js), so what he slides out past
    the edge lies on the ground out there. A man on his feet leans from his feet: his head stays as high over them. */
 const lie=u.lean&&u.posture==='prone'&&S.lyingBodyModel&&S.lyingBodyModel.on&&this.heightAt;
 if(u.lean)for(const b of boxes){const f=LEAN.part[b.region]??0;if(f){const g0=lie?this.heightAt(b.x,b.y):0;b.x+=u.leanX*f;b.y+=u.leanY*f;if(lie)b.z+=this.heightAt(b.x,b.y)-g0;}}
 const B=u.blind;
 if(B&&B.how&&this.time<B.until){const h=B.how;boxes.push({region:'arms',x:h.x,y:h.y,w:.22,d:.22,z:h.z-.16,h:.22});}
 return boxes;
};
/* Read straight after the sight test that found only his head out past the edge (operations.js). */
P.conspicuity=function(v     ){
 const c=baseConspicuity.call(this,v);
 if(this._sightPart!==v)return c;
 return c*(this.time-(v.shotAt??-99)<(S.conspicuityModel?.firingFor??3)?LEAN.showsFiring:LEAN.shows);
};

/* ---- each step: the lean eases, and ends when he moves --------------------------------------------- */
P.step=function(dt     ){
 baseStep.call(this,dt);
 for(const u of this.units){
  if(u.lean===undefined&&u.leanTo===undefined&&!u.blind)continue;
  const still=u.alive&&!u.mounted&&!u.incapacitated&&!(u.path&&u.path.length)&&u.dragging==null&&!u.carried;
  const want=still?(u.leanTo||0):0,now=u.lean||0;
  u.lean=now<want?Math.min(want,now+LEAN.rate*dt):now>want?Math.max(want,now-LEAN.rate*dt):now;
  if(u.lean){const a=u.angle||0;u.leanX=-CinderDMath.sin(a)*u.lean;u.leanY=CinderDMath.cos(a)*u.lean;}
  else{u.lean=0;u.leanX=0;u.leanY=0;}
  const B=u.blind;
  if(B&&B.at&&(this.time>=B.until||!still)){
   if(u.fireAt===B.at)u.fireAt=null;
   if(!still)B.until=0;
  }
 }
};
})();
