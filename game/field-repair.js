/* GENERATED from src/field-repair.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Field Kit 3.1 — mending vehicles in the field, and getting the ones that cannot be mended home.

   A vehicle hit and not killed used to stay exactly as the hit left it for the rest of the battle: a thrown
   track was a tank parked where it stopped, however quiet it got round it and however many engineers
   stood about. Crews spend a great deal of their lives fixing their vehicles, and a good deal of that is
   under the eyes of the enemy.

   THE CREW'S OWN WORK, with what the vehicle carries. A broken or thrown track is split, the damaged
   links knocked out and replaced from the spares on the hull, and the track rejoined — heavy, slow work
   for two men outside the armour. Vision blocks and periscopes are swapped for the spares. A turret whose
   power traverse has gone is cranked by hand. A gun that has jammed is cleared. A damaged engine or final
   drive is nursed along to part of its power — no more, in a field. What cannot be done in a field is not:
   a powerpack that has gone, a gun that has been wrecked.
   ENGINEERS do the crew's work faster, and more of it: they patch a holed hull with plate and weld, and
   get a damaged engine or final drive further back towards whole.
   RECOVERY. A vehicle that cannot move and cannot be made to move — its engine gone, its spare track
   used — is towed out by another of its side's tracked vehicles that is not fighting: the tow backs up to
   it, the crews make the cable fast, and the pair crawl back to the start line.

   SAFETY FIRST. Nobody climbs out of a tank to work on its tracks in the enemy's sight or under fire: work
   starts when the vehicle has been quiet — nothing in view, nothing hitting it — for a while, and stops
   the moment that changes; the men get back in. The player can order a repair on his own vehicles; the
   crew still will not do it under fire.

   The men outside are men: a round or a burst near the hull while they are out can hurt them, and a hurt
   crewman is hurt. Deterministic; the only dice are the ones the damage model already rolls. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const baseSetup=P.setup,baseStep=P.step,basePlan=P.planVehicle,baseFire=P.vehicleFirepower,baseImpact=P.vehicleImpact,baseRide=P.stepTransportAI;

const REPAIR     ={
 /* The jobs, in the order a crew does them: what it mends, how far, how long it takes two men (s), and
    whether a crew can do it or it wants engineers. `spare` is what it uses from the hull. */
 jobs:[
  {key:'track',systems:['tracksLeft','tracksRight'],below:.55,to:.9,time:150,spare:'track',label:'rejoining the track',wheeled:'changing the wheel'},
  {key:'drive',systems:['engine','transmission'],below:.6,above:0,to:.62,time:140,label:'nursing the drive along',engineers:{to:.8,time:110}},
  {key:'optics',systems:['optics'],below:.75,to:.85,time:40,spare:'optics',label:'swapping the vision blocks'},
  {key:'traverse',systems:['turretDrive'],below:.45,to:.5,time:45,label:'rigging the hand traverse'},
  {key:'gun',systems:['mainGun'],below:.7,above:0,to:.72,time:70,label:'clearing and repairing the gun'},
  {key:'suspension',systems:['suspension'],below:.6,to:.8,time:95,label:'replacing a roadwheel'},
  {key:'hull',systems:['structure'],below:.75,to:.85,time:110,engineersOnly:true,label:'plating and welding the hull'}
 ],
 spares:{track:2,optics:3},
 quiet:25,              // seconds with nothing in view and nothing hitting it before a crew gets out
 engineerRange:70,      // metres an engineer will go to a vehicle being mended
 engineerSpeed:1.7,     // how much faster the work goes with an engineer on it
 alone:.55,             // ...and how much slower with only one man able to get out
 hurtOut:.18,           // chance a man outside is hit when the hull is hit or a burst lands beside it
 /* Recovery. */
 tow:{range:160,hook:28,speed:.38,gap:1.2}
};
S.repairModel=REPAIR;
const WORDS     ={track:'track',drive:'engine and final drive',optics:'sights',traverse:'turret traverse',gun:'gun',suspension:'running gear',hull:'hull'};

/* ---- what is wrong with it ---------------------------------------------------------------------------- */

P.repairSpares=function(v     ){return v.spares||(v.spares={...REPAIR.spares});};
/* The next job on the vehicle that the men there can do, or null. */
P.nextRepair=function(v     ,engineers     ){
 if(!v||!v.systems||v.destroyed||v.knockedOut||v.editorRemoved)return null;
 const spares=this.repairSpares(v);
 for(const j of REPAIR.jobs){
  if(j.engineersOnly&&!engineers)continue;
  for(const s of j.systems){
   const now=s==='structure'?v.structure:v.systems[s];
   if(now==null)continue;
   const to=engineers&&j.engineers?j.engineers.to:j.to;
   if(!(now<j.below||engineers&&j.engineers&&now<to-.05))continue;
   if(j.above!=null&&!(now>j.above))continue;
   if(j.spare&&!(spares[j.spare]>0))continue;
   return{job:j,system:s,from:now,to:Math.max(now,to)};
  }
 }
 return null;
};
P.repairable=function(v     ){return !!this.nextRepair(v,true);};
/* Beyond a field: it cannot move and nothing here can make it. */
P.needsRecovery=function(v     ){
 if(!v||!v.systems||v.destroyed||v.knockedOut||v.editorRemoved)return false;
 /* (the chassis 7.26) bogged, its driver has rocked it and given up for now (vehicle-drive.js, v.mired): it is waiting
    for a tow, and a tow is what pulls it out */
 if(v.mired)return true;
 const s=v.systems,spares=this.repairSpares(v);
 const trackGone=(s.tracksLeft<=0||s.tracksRight<=0)&&!(spares.track>0);
 return s.engine<=0||s.transmission<=0||trackGone;
};
/* (the chassis 7.26) Recovery for what is broken (needsRecovery without a bog), and how far a bogged one is pulled: two
   of its lengths and five metres (EST: out of its own ruts and the soft patch it made, onto ground the tower has just
   driven); and how far a casualty may have moved before the tower goes to where it is now. */
function recoveryWreck(sim     ,v     ){
 const s=v.systems,spares=sim.repairSpares(v);
 const trackGone=(s.tracksLeft<=0||s.tracksRight<=0)&&!(spares.track>0);
 return s.engine<=0||s.transmission<=0||trackGone;
}
const PULL={lengths:2,more:5},TOW_MOVED=3;
/* The crew who can get out to work: able, and not dead in a seat. */
P.crewOut=function(v     ){return (v.crew||[]).filter((c     )=>this.crewAble&&this.crewAble(c)&&!c.dismounted);};
/* Quiet round it: nothing in view, nothing hitting it, for long enough. */
P.vehicleQuiet=function(v     ){
 if((v.seen||[]).length)return false;
 if((v.suppression||0)>.05)return false;
 if(this.time-(v.lastHit?.time??-99)<REPAIR.quiet)return false;
 if(this.time-(v.lastSeenEnemyAt??-99)<REPAIR.quiet)return false;
 return true;
};

/* ---- the work --------------------------------------------------------------------------------------- */

P.startRepair=function(v     ,forced     ){
 const eng=this.engineersAt(v).length>0;
 const next=this.nextRepair(v,eng);
 if(!next)return false;
 v.repair={job:next.job.key,system:next.system,progress:0,since:this.time,forced:!!forced,side:this.repairSide(v,next.system)};
 v.path=[];v.intent='Crew out: '+(this.vehicleClass(v).wheeled&&next.job.wheeled?next.job.wheeled:next.job.label);
 this.log('REPAIR',(this.vehicleClass(v).name||'Vehicle')+': the crew are out '+(this.vehicleClass(v).wheeled&&next.job.wheeled?next.job.wheeled:next.job.label)+'.');
 return true;
};
/* Which side of the hull the men are on: the side of the track they are mending, else the side away from
   the enemy. */
P.repairSide=function(v     ,system     ){
 if(system==='tracksLeft')return 1;if(system==='tracksRight')return -1;
 const b=this.enemyBearing?this.enemyBearing(v.team,v):0;
 const left=-CinderDMath.sin(v.angle||0)*CinderDMath.cos(b)+CinderDMath.cos(v.angle||0)*CinderDMath.sin(b);
 return left>0?-1:1;
};
P.engineersAt=function(v     ){
 return this.units.filter((u     )=>u.alive&&u.team===v.team&&u.weapon==='ENGINEER'&&u.repairing===v.id&&dist(u,v)<Math.max(v.w||4,v.d||2)/2+2.4);
};
P.stopRepair=function(v     ,why     ){
 if(!v.repair)return;
 v.repair=null;if(why)v.intent=why;
 for(const u of this.units)if(u.repairing===v.id){u.repairing=null;if(u.errand&&u.errand.repair)u.errand=null;u.slotMoved=true;}
};
P.stepRepair=function(v     ,dt     ){
 const R=v.repair;
 if(v.destroyed||v.knockedOut||v.editorRemoved){this.stopRepair(v,null);return;}
 /* Back inside the moment it is not quiet. */
 if(!this.vehicleQuiet(v)&&!(R.forced&&(v.suppression||0)<.05&&!(v.seen||[]).length)){this.stopRepair(v,'Crew back inside: under fire');v.repairWaitUntil=this.time+REPAIR.quiet;return;}
 const out=this.crewOut(v);
 if(!out.length){this.stopRepair(v,'Nobody able to get out to work on it');return;}
 const eng=this.engineersAt(v).length;
 const job     =REPAIR.jobs.find((j     )=>j.key===R.job);
 const time=eng&&job.engineers?job.engineers.time:job.time;
 const rate=(out.length>=2?1:REPAIR.alone)*(eng?REPAIR.engineerSpeed:1);
 R.progress+=dt*rate/time;
 R.men=Math.min(2,out.length)+Math.min(2,eng);
 if(R.progress<1)return;
 const to=eng&&job.engineers?job.engineers.to:job.to;
 if(R.system==='structure')v.structure=Math.max(v.structure,to);
 else v.systems[R.system]=Math.max(v.systems[R.system],to);
 if(job.spare){const sp=this.repairSpares(v);sp[job.spare]=Math.max(0,(sp[job.spare]||0)-1);}
 const name=this.vehicleClass(v).name||'Vehicle';
 this.log('REPAIR',name+': '+(R.system==='tracksLeft'?'left track':R.system==='tracksRight'?'right track':WORDS[job.key])+' '+(job.key==='track'?'back on':'mended')+(eng?' with the engineers':'')+'.');
 this.stopRepair(v,null);
 v.repairsDone=(v.repairsDone||0)+1;
 this.updateVehicleState?.(v,0);
 /* On to the next thing, if there is one and it is still quiet. */
 if(this.nextRepair(v,eng>0))this.startRepair(v,R.forced);
 else v.intent=this.vehicleMobility(v)>0?'Repaired: back in action':'Repaired as far as a field allows';
};
/* A hit on the hull, or a burst beside it, finds the men working outside it. */
if(baseImpact)P.vehicleImpact=function(v     ,p     ,hit     ){
 const rec=baseImpact.call(this,v,p,hit);
 if(v&&v.repair)this.hurtOutside(v,'hit on the hull while they were out working');
 return rec;
};
P.hurtOutside=function(v     ,cause     ){
 const out=this.crewOut(v).slice(0,2);
 for(let i=0;i<out.length;i++){
  if(this.random()>=REPAIR.hurtOut)continue;
  const index=v.crew.indexOf(out[i]);
  if(index>=0)this.injureCrew(v,index,.35+this.random()*.5,cause,null);
 }
 this.stopRepair(v,'Crew back inside: hit while working');
 v.repairWaitUntil=this.time+REPAIR.quiet;
};
/* While two men are out on the track, the gun is not being fought as well as it was. */
if(baseFire)P.vehicleFirepower=function(v     ){
 const f=baseFire.call(this,v);
 return v&&v.repair?f*.5:f;
};

/* ---- the engineers ----------------------------------------------------------------------------------- */

P.engineerForRepair=function(u     ){
 if(!u||!u.alive||u.weapon!=='ENGINEER'||u.buildSite||u.repairing!=null||u.dragging!=null||u.treating!=null||u.manual)return null;
 if((u.seen||[]).length||u.suppression>.2)return null;
 const sec=this.sectionAI?.[u.squad];
 if(sec&&(sec.task&&sec.task.keepTogether||!(sec.waiting||!sec.task||['HOLD','DEFEND','RESERVE','CONSOLIDATE'].includes(sec.drill))))return null;
 let best=null,bd=REPAIR.engineerRange;
 for(const v of this.vehicles||[]){
  if(v.team!==u.team||!v.repair&&!v.repairWanted||v.destroyed||v.knockedOut)continue;
  if(this.engineersAt(v).length+this.units.filter((w     )=>w.repairing===v.id).length>=2)continue;
  const d=dist(u,v);if(d<bd){bd=d;best=v;}
 }
 return best;
};

/* ---- recovery ------------------------------------------------------------------------------------- */

P.towFor=function(v     ){
 let best=null,bd=REPAIR.tow.range;
 for(const t of this.vehicles||[]){
  if(t===v||t.team!==v.team||t.editorRemoved||t.hp<=0||t.knockedOut||t.destroyed||t.towing||t.towedBy!=null||t.casevac||t.lift||t.repair||t.repairWanted)continue;
  const cls=this.vehicleClass(t);if(cls.wheeled||!(v.transport&&v._ch?cls.mass>=v._ch.m/1e3*.5:cls.mass>=v.mass*.5||cls.mass>=(this.vehicleClass(v).mass||10)*.5))continue;
  if(this.vehicleUnderAI&&!this.vehicleUnderAI(t))continue;
  if((this.vehicleMobility?this.vehicleMobility(t):1)<.6)continue;
  /* Not one that is in the fight: a vehicle closing on the enemy or holding a battle position is not
     taken out of it for a tow, and nor is one that has had the enemy in sight lately. */
  const job=t.task&&t.task.type;if(job&&['CLOSE','BATTLE','COVER'].includes(job))continue;
  if((t.seen||[]).length||this.time-(t.lastSeenEnemyAt??-99)<30)continue;
  const d=dist(t,v);if(d<bd){bd=d;best=t;}
 }
 return best;
};
P.stepTow=function(t     ,dt     ){
 const T=t.towing,v=(this.vehicles||[]).find((x     )=>x.id===T.id)||(T.lorry?(this.transports||[]).find((x     )=>x.id===T.id&&!x.departed):undefined);
 /* ((the chassis 7.26, fix round) the cable cast off, the tower drives on a length before it goes about its own business
    (towClear, below)) */
 if(T.phase==='clear'){if(!(t.path||[]).length||this.time-T.since>TOWWAY.clearFor){t.towing=null;t.path=[];}return;}
 /* (the chassis 7.26: the cable cast off, the tower has its own pace again, and the dead weight is left on its brakes) */
 const drop=(why     )=>{if(v){v.towedBy=null;}if(T.rope){if(T.rope.J)this.chassisUnjoin(T.rope.J);if(T.capWas==null)delete t.speedCap;else t.speedCap=T.capWas;t.faceTo=T.faceWas;if(v)v.ctl=null;}t.towing=null;t.path=[];if(why)t.intent=why;};
 const onCh=!!(this.chassisBody&&this.chassisBody(t)&&v&&this.chassisBody(v));
 if(!v||v.destroyed||v.knockedOut||t.hp<=0||t.knockedOut||t.destroyed){drop(null);return;}
 if((t.seen||[]).length&&T.phase!=='tow'){drop('Recovery abandoned: enemy in sight');return;}
 /* (the chassis 7.26) On bodies, the casualty is where it is, and a tow is for one that cannot get itself out: one
    bogged (v.mired) waits for the tow it has called, its crew do not drive on as their while runs out; one that no
    longer needs it, or has moved off from where the tower is going to (driven, or pushed), is not towed; and the cable
    is made fast only to one within its length (before, a casualty that had driven on 54 m was hooked on a 5.2 m rope and
    flung end over end at 543 g: review-movers miredtow.cjs). */
 if(onCh&&T.phase!=='tow'){
  if(v.mired)v.mired.until=Math.max(v.mired.until,this.time+1);
  if(!this.needsRecovery(v)){drop('Recovery: no longer needed');return;}
  if(T.vat&&Math.hypot(v.x-T.vat.x,v.y-T.vat.y)>TOW_MOVED){T.at=null;T.vat=null;T.phase='go';T.since=this.time;t.intent='Recovery: it has moved, going to it';if(T.rope){t.faceTo=T.faceWas;T.rope=null;}}
 }
 const back=(t.angle||0)+Math.PI;
 if(T.phase==='go'){
  /* Up to its front, facing away, so the cable goes straight. */
  if(!T.at){
   /* Its front, or its back if something is parked at the front. */
   const L=(v.w||4)/2+(t.w||4)/2+REPAIR.tow.gap;
   /* ((the chassis 7.26, fix round) on bodies, of the two ends the one the pair can be drawn out from: room ahead of the
      tower there for the dead weight to come in line behind it, then the end that faces nearer the way home, then the
      nearer (towEnd, below). Before, its front whenever there was room to stand there: with home behind it, the tow
      began with a load to be turned through 180 degrees) */
   let best=null;
   for(const a of [v.angle||0,(v.angle||0)+Math.PI]){
    const p={x:v.x+CinderDMath.cos(a)*L,y:v.y+CinderDMath.sin(a)*L};
    if(p.x<5||p.y<5||p.x>this.map.w-5||p.y>this.map.h-5||this.blocked(p.x,p.y,(t.navRadius||1.6)*.9,true)||this.hullAt&&this.hullAt(t,p))continue;
    if(!onCh){T.at=p;T.face=a;break;}
    const sc=towEnd(this,t,v,p,a);
    if(!best||sc<best.sc)best={p,a,sc};
   }
   if(best){T.at=best.p;T.face=best.a;T.goBest=null;T.goPlans=0;}
   if(!T.at){v.towWaitUntil=this.time+30;drop('Recovery: no room to get at it');return;}
   if(onCh)T.vat={x:v.x,y:v.y};
   /* ((fix round) on bodies, a way round the hulls between, his casualty given room beside it: towApproach, below) */
   t.path=onCh?towApproach(this,t,v,T.at):[];
   if(!t.path.length)t.path=this.routeNear?this.routeNear(t,T.at):this.pathTo(t,T.at,true);
  }
  /* ((fix round) on bodies, his way used up short of the place the cable is made fast from (his driver gave way, backed
     off, went round): planned to it again from where he is, twice, before he makes do with where he stands. Made fast
     from beside the casualty, the cable runs off his tail sideways and no way home can be drawn from there without
     turning the load on the spot) */
  if(onCh&&!t.path.length&&dist(t,T.at)>=3.5&&(T.goPlans||0)<TOWWAY.goPlans){
   T.goPlans=(T.goPlans||0)+1;t.path=towApproach(this,t,v,T.at);
   if(!t.path.length)t.path=this.routeNear?this.routeNear(t,T.at):this.pathTo(t,T.at,true);
  }
  /* ((fix round) on bodies, getting no nearer: within a length of the place, held there (his driver giving way to the
     casualty beside it, going round it and round again) for TOWWAY.near seconds, the cable is made fast from there; held
     further off for TOWWAY.goStall, that end is given up and remembered, and the crews try again in a while) */
  let near=false;
  if(onCh){
   const d=dist(t,T.at);
   if(T.goBest==null||d<T.goBest-.5){T.goBest=d;T.goAt=this.time;}
   const stalled=this.time-T.goAt;
   if(d<(t.w||4)&&stalled>TOWWAY.near)near=true;
   else if(stalled>TOWWAY.goStall){v.towWaitUntil=this.time+TOWWAY.retry;(v.towTried||(v.towTried=[])).push(T.face);drop('Recovery: no way to reach it');return;}
  }
  if(near||dist(t,T.at)<3.5||!t.path.length&&dist(t,v)<(t.w+v.w)/2+4){T.phase='hook';T.since=this.time;t.path=[];t.intent='Recovery: making the tow fast';
   /* (the chassis 7.26) its back to the casualty while the cable is made fast: a tracked tower turns on the spot to face
      away from it (vehicle-drive.js's faceTo at rest), so the cable runs straight off its tail */
   if(onCh){T.faceWas=t.faceTo;T.rope={len:0,eye:0,T:0};t.faceTo=T.face;}}
  else if(!t.path.length&&this.time-T.since>30){v.towWaitUntil=this.time+30;drop('Recovery: no way to reach it');}
  return;
 }
 if(T.phase==='hook'){
  t.path=[];
  if(this.time-T.since>=REPAIR.tow.hook){
   T.phase='tow';T.since=this.time;v.towedBy=t.id;
   /* (the chassis 7.26) the cable: from the tower's tail to the eye at the casualty's nearer end, as long as it lies now
      and no shorter than the old gap, no longer than that and four metres (EST: a tow cable and its shackles); the pair
      go at the old towing pace, the tower's driver keeping to it (speedCap), and the casualty in neutral, brakes off.
      (wave 3) The cable is a joint between the two bodies (chassis.ts chassisJoin, below) */
   if(onCh&&T.rope){
    const tailX=t.x-CinderDMath.cos(t.angle||0)*(t.w||4)/2,tailY=t.y-CinderDMath.sin(t.angle||0)*(t.w||4)/2,va=v.angle||0;
    const front=(tailX-v.x)*CinderDMath.cos(va)+(tailY-v.y)*CinderDMath.sin(va)>=0;
    T.rope.eye=(front?1:-1)*(v.w||4)/2;
    const ex=v.x+CinderDMath.cos(va)*T.rope.eye,ey=v.y+CinderDMath.sin(va)*T.rope.eye,lies=Math.hypot(ex-tailX,ey-tailY);
    /* (out of the cable's reach: the tower closes up again, it does not make fast a cable that would be short) */
    if(lies>REPAIR.tow.gap+ROPE.reach){v.towedBy=null;T.phase='go';T.at=null;T.vat=null;T.since=this.time;t.faceTo=T.faceWas;T.rope=null;t.intent='Recovery: closing up to make the tow fast';return;}
    T.rope.len=clamp(lies,REPAIR.tow.gap,REPAIR.tow.gap+ROPE.reach);
    T.rope.J=this.chassisJoin(t,[-(t.w||4)/2,0,ROPE.z],v,[T.rope.eye,0,ROPE.z],{kind:'rope',len:T.rope.len,f:ROPE.f,zeta:ROPE.zeta,most:ROPE.breaks,name:'recovery cable'});
    if(!T.rope.J){v.towedBy=null;drop('Recovery: the cable could not be made fast');return;}
    T.capWas=t.speedCap!=null?t.speedCap:null;
    const pace=(this.vehicleClass(t).speed||2)*REPAIR.tow.speed;t.speedCap=T.capWas>0&&T.capWas<pace?T.capWas:pace;
    t.faceTo=T.faceWas;
   }
   let home=this.rallyPoint?this.rallyPoint(t.team,t):{x:this.bases[t.team],y:t.y};
   /* (the chassis 7.26) only bogged, nothing broken: pulled out the way the tower faces, a few lengths onto ground it
      has just driven, and let go to go on by itself (a tow does not take a sound vehicle off to the start line) */
   if(onCh&&T.rope&&!recoveryWreck(this,v)){
    const pull=PULL.lengths*(v.w||4)+PULL.more,fa=t.angle||0;T.pull={x:v.x,y:v.y,len:pull};
    home={x:clamp(t.x+CinderDMath.cos(fa)*pull,5,this.map.w-5),y:clamp(t.y+CinderDMath.sin(fa)*pull,5,this.map.h-5)};
   }
   T.home=home;t.path=onCh&&T.rope?towWay(this,t,home,v):this.routeNear?this.routeNear(t,home):this.pathTo(t,home,true);
   /* ((fix round) on bodies there may be no way the pair can take going forward from here: the cable is cast off, and
      the crews try again in a while) */
   if(!t.path.length){
    v.towedBy=null;
    /* (on bodies, the crews try again in a while, from the other end: this one is remembered as no way out) */
    if(onCh&&T.rope){v.towWaitUntil=this.time+TOWWAY.retry;(v.towTried||(v.towTried=[])).push(T.face);}
    drop('Recovery: no way back from here');return;
   }
   if(onCh&&T.rope){const e=t.path[t.path.length-1];T.wayEnd={x:e.x,y:e.y};}
   t.intent='Recovery: towing the '+(vName(this,v)||'vehicle')+' back';
   this.log('RECOVERY',(this.vehicleClass(t).name||'A vehicle')+' is towing the '+(vName(this,v)||'damaged vehicle')+' out.');
  }
  return;
 }
 /* Towing: slowly, and the dead weight behind follows the cable. */
 /* ((wave 3) on bodies: the cable's pull, for whoever shows it; and parted, past its breaking load, as a snatch can part
    one: the tow is off, and another may be tried in a while) */
 if(T.rope&&T.rope.J){
  T.rope.T=T.rope.J.T;
  if(T.rope.J.broken){v.towWaitUntil=this.time+30;this.log('RECOVERY','The tow cable on the '+(vName(this,v)||'vehicle')+' has parted.');drop('Recovery: the cable parted');return;}
  if(onCh){towOn(this,t,v,T,drop);return;}
 }
 const L=(t.w||4)/2+(v.w||4)/2+REPAIR.tow.gap;
 const tx=t.x+CinderDMath.cos(back)*L,ty=t.y+CinderDMath.sin(back)*L;
 /* (the chassis 7.26: not placed; the cable draws it, below) */
 if(!(onCh&&T.rope)&&(!this.blocked(tx,ty,(v.navRadius||1.6)*.8,true)||Math.hypot(tx-v.x,ty-v.y)<.5)){v.x=tx;v.y=ty;v.angle=t.angle;}
 if(T.pull&&(Math.hypot(v.x-T.pull.x,v.y-T.pull.y)>=T.pull.len||!t.path.length&&dist(t,T.home)<8)){
  drop('Recovery: pulled it out');v.mired=null;v._cvRock=null;v._cvStk=null;v.intent='Pulled out: on again';
  this.log('RECOVERY','The '+(this.vehicleClass(v).name||'vehicle')+' has been pulled out.');return;
 }
 if(!t.path.length&&dist(t,T.home)>=8){t.path=T.rope&&T.rope.J?towWay(this,t,T.home):this.routeNear?this.routeNear(t,T.home):this.pathTo(t,T.home,true);if(!t.path.length){drop('Recovery: stuck, the tow is cast off');return;}}
 if(!T.pull&&dist(t,T.home)<8){
  drop('Recovery: brought in');v.intent='Recovered to the start line';v.recovered=true;
  this.log('RECOVERY','The '+(this.vehicleClass(v).name||'vehicle')+' has been brought back to the start line.');
 }
};
/* The tow crawls. */
/* (the chassis 7.26) On bodies, the casualty is not driven but drawn: in neutral, its brakes off, nobody steering, and the
   cable (below) pulls it; the tower is driven at the towing pace by its own driver (its speedCap), with its own clock,
   where the old tow slowed the clock it was driven by. */
const baseDrive=P.driveVehicle;
if(baseDrive)P.driveVehicle=function(v     ,dt     ){
 if(v&&v.towedBy!=null){
  if(this.chassisBody&&this.chassisBody(v)){const C=v.ctl||(v.ctl={});C.throttle=0;C.brake=0;C.steer=0;C.dir=0;C.handbrake=false;C.wake=true;v.speedNow=Math.abs(v.chd?v.chd.kmh/3.6:0);v._driven=true;return;}
  v.speedNow=0;return;
 }
 if(v&&v.repair&&this.vehicleMobility&&this.vehicleMobility(v)>0){v.path=[];v.speedNow=0;return;}
 /* ((wave 3, fix round) on bodies, with the casualty on his cable, the tower's driver draws it along the way home as a
    driver with a load behind him does (towDrive, below): forward only, on the way's wide turns, never turning on the
    spot or backing (a rope does not push), and not giving way to his own load. Wave 3 had him driven as any vehicle with
    his casualty taken out of every look he made: backing off something ahead he reversed into it ten times in one
    pull-out (review-movers-3 F2), and with the way home behind him he turned on the spot and swung the load round on
    the cable (F1).) */
 if(v&&v.towing&&v.towing.phase==='tow'){if(v.towing.rope){if(v.towing.rope.J&&this.chassisDrive&&this.chassisBody&&this.chassisBody(v)){towDrive(this,v,dt);return;}baseDrive.call(this,v,dt);return;}const s=v.speedNow||0;baseDrive.call(this,v,dt*REPAIR.tow.speed);return;}
 return baseDrive.call(this,v,dt);
};
/* The cable between the two bodies: a joint of the chassis (chassis.ts chassisJoin), a rope from the tower's tail to the
   eye at the casualty's nearer end, 0.6 m up. It pulls and does not push: past its length a spring and a damper along it,
   T = k (d - len) + c d', never less than nought, equal and opposite at its two ends at every substep, the two bodies
   stepped together (wave 2 had each body predict where the other's end would be, a few per cent apart at a pull's
   start). It rings at f = 2 Hz with the pair's give along it, 0.4 of critical (EST: a steel cable with its shackles and
   the hulls' give; the rope alone is stiffer, EA / L = about 31 MN / 4 m = 8 MN/m for 28 mm of 6x36 rope at a rope
   modulus of 100 GPa on its 314 mm^2 of steel, a ring of about 2.5 Hz on 30 t, so the shackles and hulls in series bring it
   down to about 2). It parts past its breaking load, `breaks`: a 28 mm 6x36 IWRC wire rope of grade 1770, whose
   minimum breaking force is K d^2 Rr = 0.356 x 28^2 x 1770 N = 494 kN (EN 12385-4's factor for that construction; EST
   that a tracked vehicle's tow cable is such a rope). A snatch past that parts it, as a real one does. `reach`: how much
   longer than the old gap the cable may lie when it is made fast (m, EST: a tow cable and its shackles). */
const ROPE={f:2,zeta:.4,z:.6,reach:4,breaks:494e3};
REPAIR.rope=ROPE;
/* (wave 3, fix round) The tow on bodies: the way home, the tower's driving with the load behind, and how it ends.

   THE WAY. A tracked vehicle can turn on the spot, but not with a casualty on its cable: its tail swings into the dead
   weight a gap behind it, and drags it sideways (review-movers-3 F1: in a woodland skirmish the way home lay 12 m behind
   the tower, the wide way out ahead was shut by a compound's wall 13 m off, the old fallback was the route as it came,
   and the tower turned 160 degrees on the spot with 100-160 kN on the cable). A tow is drawn out forward and turned
   wide: so the way is looked for, widest first (a radius r of two of the tower's lengths, then one, then half, EST),
   among: the battle's route from where he stands (to home, or as near it as a vehicle comes: routeNear), if it leaves
   within the turn-on-the-spot angle of his nose (60 degrees, vehicle-drive.js's pivot); out ahead as far as is clear
   (two radii at most, half a radius at least) and the route from there; and, home lying behind, out ahead and round by a point a turn's width to one side (home's side
   first, then the other), and the route from there. Each route is drawn tight first (string-pulled: from each point to
   the furthest one in clear sight, so that its legs are long and its corners are where the ground makes them: the
   battle's routes are one-metre cells whose 45-degree zigzags TOW.way could only round at 1.2 m, F7), then its corners
   rounded at r (towbar.ts TOW.way, an arc to each, the largest that fits in half of the shorter leg), and taken only
   if every corner came out at a quarter of r or more (and half of the tower's length or more), the tower's own track
   is clear, and so is the chord the dead weight cuts across each bend (its middle a trail behind the tower's, trail =
   half the tower, the cable and half the casualty: a towed load cuts the inside of a bend by about trail^2 / 2r). None
   of those: the same again down to the tightest a tracked tower turns moving with a load behind it (a fifth of its
   length, EST: a skid turn about its inner track, the load dragged round inside it). All under the tower's own crush
   level (trees.js: a tank's way through the saplings it pushes over), the router given a copy of the tower (its class).
   Still none: no way the pair can take going forward from here; the tow is not begun, that end is remembered, and the
   crews try again in a minute from the other.

   THE DRIVING. Along that way by the movers' driver (reinforcements.js chassisDrive, driver.ts underneath), with his
   load named (o.load): forward only, the turns steered at their radius (a tracked hull steered on a bend by its
   steering unit, never pivoted), his looks ahead not stopped by his own load behind him, other hulls waited for. Held
   two minutes by one, or pushing and not moving twice over (the pair bogged, the load caught on something), the way is
   looked for again from there, round the hulls in it; the third time, the tow is cast off.

   THE END. Brought in when the tower is within 8 m of home (as before), or, home being somewhere a vehicle cannot come
   within 8 m of (inside a building, F6), when he is within a length of the way's end: as near as the way goes. Then the cable is cast off and the tower drives on a length straight ahead before it is given back to its
   own orders (towClear), so that it does not start its next move with its tail against its own casualty (F1: it stood
   'going round the Kestrel' for a minute and a half). */
const TOWWAY={lengths:2,ks:[1,.5,.25],offNose:1.05,least:.25,leastL:.5,ahead:[2,1.5,1,.5],stuck:2,heldFor:120,replans:2,retry:60,clearFor:15,pass:1.5,goPlans:2,leastLast:.2,near:20,goStall:90};
REPAIR.towWay=TOWWAY;
/* (for probes, and anything that would show a tow's way: the way home a tower with casualty `cas` on its cable is given) */
REPAIR.wayHome=(sim     ,t     ,home     ,cas     )=>towWay(sim,t,home,cas,false);
const wrapR=(a     )=>CinderDMath.atan2(CinderDMath.sin(a),CinderDMath.cos(a));
function inMapAt(sim     ,p     ){return p.x>=5&&p.y>=5&&p.x<=sim.map.w-5&&p.y<=sim.map.h-5;}
/* From each point to the furthest one after it in clear sight (as far as forty points on). */
function pulled(sim     ,from     ,route     ,nav     ){
 const out=[];let a=from,i=0;
 while(i<route.length){
  let j=i;
  for(let k=i+1;k<route.length&&k<i+40;k++){if(sim.chordClear(a,route[k],nav))j=k;else break;}
  out.push(route[j]);a=route[j];i=j+1;
 }
 return out;
}
/* The tower's track along the rounded way, and the chord the load cuts a trail behind it (from every other point). */
function clearWay(sim     ,pts     ,nav     ,navC     ,trail     ){
 for(let i=1;i<pts.length;i++)if(!sim.chordClear(pts[i-1],pts[i],nav))return false;
 for(let i=0;i<pts.length;i+=2){
  let j=i,run=0;
  while(j+1<pts.length&&run<trail){run+=Math.hypot(pts[j+1].x-pts[j].x,pts[j+1].y-pts[j].y);j++;}
  if(j>i+1&&!sim.chordClear(pts[i],pts[j],navC))return false;
 }
 return true;
}
function towWay(sim     ,t     ,home     ,cas      ,avoid      ){
 const W=S.towModel&&S.towModel.way;
 if(!W)return[];
 const was=sim._crushing;sim._crushing=sim.crushLevelOf?sim.crushLevelOf(t):0;
 if(avoid)sim._navAvoid=sim.hulls().filter((o     )=>o!==t&&(!cas||o.id!==cas.id)&&Math.hypot(o.x-t.x,o.y-t.y)<90);
 try{return wayFor(sim,t,home,cas,W);}finally{sim._crushing=was;if(avoid)sim._navAvoid=null;}
}
function wayFor(sim     ,t     ,home     ,cas     ,W     ){
 const a=t.angle||0,c=CinderDMath.cos(a),s=CinderDMath.sin(a),nav=t.navRadius||1.6,Lt=t.w||4,me={x:t.x,y:t.y};
 const navC=cas&&cas.navRadius||nav,R=t.towing&&t.towing.rope;
 const trail=Lt/2+(R&&R.len>0?R.len:REPAIR.tow.gap)+(cas?(cas.w||4)/2:0);
 const routes=new Map();
 const routeFrom=(p     )=>{const k=p.x.toFixed(2)+','+p.y.toFixed(2);if(!routes.has(k)){const u=Object.assign(Object.create(t),{x:p.x,y:p.y,path:[]});routes.set(k,sim.routeNear?sim.routeNear(u,home):sim.pathTo(u,home,true));}return routes.get(k);};
 /* (twice: first as wide as the casualty can be drawn round easily; then, nothing found, the tightest a tracked tower can
    turn moving with a load (a fifth of its length, EST: a skid turn about its inner track, the load dragged round inside
    it), so long as its first leg needs no turn on the spot and the load's cut across each bend is clear) */
 for(const last of [false,true])for(const k of TOWWAY.ks){
  const r=k*TOWWAY.lengths*Lt,tries       =[[]],least=last?TOWWAY.leastLast*Lt:Math.max(TOWWAY.least*r,TOWWAY.leastL*Lt);
  let ahead=null;
  for(const f of TOWWAY.ahead){const q={x:t.x+c*f*r,y:t.y+s*f*r};if(inMapAt(sim,q)&&sim.chordClear(me,q,nav)){ahead=q;break;}}
  if(ahead){
   tries.push([ahead]);
   const hx=home.x-ahead.x,hy=home.y-ahead.y,sd0=-hx*s+hy*c>=0?1:-1;
   if(hx*c+hy*s<0)for(const sd of [sd0,-sd0]){const sp={x:ahead.x-s*sd*2*r,y:ahead.y+c*sd*2*r};if(inMapAt(sim,sp)&&sim.chordClear(ahead,sp,nav))tries.push([ahead,sp]);}
  }
  for(const leg of tries){
   const from=leg.length?leg[leg.length-1]:me,route=routeFrom(from);
   if(!route.length)continue;
   const pts=[me].concat(leg,pulled(sim,from,route,nav));
   if(pts.length<2)continue;
   const q=pts[1];
   if(Math.abs(wrapR(CinderDMath.atan2(q.y-me.y,q.x-me.x)-a))>TOWWAY.offNose)continue;
   const way=W(pts,r);
   if(way.least<least)continue;
   if(!clearWay(sim,way.pts,nav*.94,navC*.94,trail))continue;
   return way.pts.slice(1);
  }
 }
 return[];
}
/* Which end of the casualty a tower stands at (lower is better): room ahead of the tower there for the load to come in
   line behind it (the casualty's length and the cable's, EST); then, broken down, how far off the way home that end
   faces (a load turned through 180 degrees is the hardest tow there is); and the nearer of the two to the tower, by a
   radian for every two of the casualty's lengths further (EST: going round to its far end takes a while, and is the
   approach vehicle-drive.js's driver makes worst). One only bogged is pulled out the way the tower stands to it (home
   is a few lengths on from the tower). (Pulled out backwards, along the ruts it made going in, would be the better way
   out of a bog; but the approach to a casualty's far side is vehicle-drive.js's slowest manoeuvre, a hull close beside
   his route: requests/core.md, open.) An end a way home could not be drawn from, or not reached, is tried last. */
function towEnd(sim     ,t     ,v     ,p     ,a     ){
 const nav=t.navRadius||1.6,r=TOWWAY.lengths*(t.w||4),need=(v.w||4)+REPAIR.tow.gap+ROPE.reach;
 const c=CinderDMath.cos(a),s=CinderDMath.sin(a);
 const was=sim._crushing;sim._crushing=sim.crushLevelOf?sim.crushLevelOf(t):0;
 let run=0;
 try{for(const d of [2*r,r,need]){const q={x:p.x+c*d,y:p.y+s*d};if(inMapAt(sim,q)&&sim.chordClear(p,q,nav)){run=d;break;}}}finally{sim._crushing=was;}
 let off=0;
 if(recoveryWreck(sim,v)){const home=sim.rallyPoint?sim.rallyPoint(t.team,v):{x:sim.bases[t.team],y:v.y};off=Math.abs(wrapR(CinderDMath.atan2(home.y-p.y,home.x-p.x)-a));}
 /* (an end a way home could not be drawn from last time is tried last) */
 const tried=(v.towTried||[]).some((f     )=>Math.abs(wrapR(f-a))<.5)?20:0;
 return tried+(run>=need?0:10)+off+dist(t,p)/(2*(v.w||4))-run/1e3;
}
/* The tower's way to the place the cable is made fast from: round the hulls between, the casualty among them with room
   beside it for his driver's hull look (TOWWAY.pass a side, EST: his margin and a little). The battle's own way round
   hulls (vehicle-drive.js pathAroundHulls) passes a long hull with its sides 0.7 m apart, which his hull look refuses:
   going round to a casualty's far end he stood 'going round' it for two minutes (fix/gotrace.cjs, 133.7 s; now 26.0 s). */
function towApproach(sim     ,t     ,v     ,at     ){
 const pad=TOWWAY.pass,box={x:v.x,y:v.y,w:(v.w||4)+2*pad,d:(v.d||2)+2*pad};
 sim._navAvoid=sim.hulls().filter((o     )=>o!==t&&o!==v&&Math.hypot(o.x-t.x,o.y-t.y)<90).concat([box]);
 try{
  let way=sim.pathTo(t,at,true);
  /* (already in close beside it, inside that room, the way starts by drawing off it: straight ahead, or straight back,
     out of it and a couple of metres, and on from there) */
  const R=Math.max(box.w,box.d)/2+(t.navRadius||1.6);
  if(!way.length&&dist(t,v)<R){
   const a=t.angle||0,c=CinderDMath.cos(a),s=CinderDMath.sin(a);
   for(const k of [1,-1]){
    const out=R-dist(t,v)+2,q={x:t.x+c*k*out,y:t.y+s*k*out};
    if(!inMapAt(sim,q)||!sim.chordClear(t,q,(t.navRadius||1.6)*.9)||Math.hypot(q.x-v.x,q.y-v.y)<R)continue;
    const on=sim.pathTo(Object.assign(Object.create(t),{x:q.x,y:q.y,path:[]}),at,true);
    if(on.length){way=[q].concat(on);break;}
   }
  }
  return way;
 }finally{sim._navAvoid=null;}
}
/* The tower driven with its load (above, THE DRIVING). */
function towDrive(sim     ,t     ,dt     ){
 const T=t.towing,path=t.path||(t.path=[]),x=t.x,y=t.y;
 const top=(t.speedCap>0?t.speedCap:(sim.vehicleClass(t).speed||2)*REPAIR.tow.speed)*(sim.vehicleMobility?Math.max(0,sim.vehicleMobility(t)):1);
 const was=sim._crushing;sim._crushing=sim.crushLevelOf?sim.crushLevelOf(t):0;
 let r=null;
 try{r=sim.chassisDrive(t,path,{top,load:T.id},dt);}finally{sim._crushing=was;}
 t._driven=true;
 /* (what it is now on that it could push through, it has pushed through: trees.js, whose wrapper this drive does not pass) */
 if(sim.crushUnder&&sim.crushLevelOf&&sim.crushLevelOf(t)&&(Math.abs(t.x-x)>1e-4||Math.abs(t.y-y)>1e-4))sim.crushUnder(t,CinderDMath.atan2(t.y-y,t.x-x));
 if(!r)return;
 if(r.state==='stuck')T.stuckN=(T.stuckN||0)+1;
 T.heldT=r.state==='held'?(T.heldT||0)+dt:0;
 if(T.heldT>TOWWAY.heldFor){T.heldT=0;T.stuckN=TOWWAY.stuck;}
}
/* The tow on bodies, each step of it (above, THE END), after the cable's pull has been read. */
function towOn(sim     ,t     ,v     ,T     ,drop     ){
 const Lt=t.w||4,name=vName(sim,v)||'vehicle',path=t.path||[];
 const end=T.wayEnd,atEnd=!!end&&Math.hypot(t.x-end.x,t.y-end.y)<Lt;
 if(T.pull&&(Math.hypot(v.x-T.pull.x,v.y-T.pull.y)>=T.pull.len||atEnd||!path.length&&dist(t,T.home)<8)){
  drop('Recovery: pulled it out');v.mired=null;v._cvRock=null;v._cvStk=null;v.intent='Pulled out: on again';
  sim.log('RECOVERY','The '+name+' has been pulled out.');towClear(sim,t,v);return;
 }
 if(!T.pull&&(dist(t,T.home)<8||atEnd)){
  drop('Recovery: brought in');v.intent='Recovered to the start line';v.recovered=true;
  sim.log('RECOVERY','The '+name+' has been brought back to the start line.');towClear(sim,t,v);return;
 }
 /* held, or stuck, or the way used up short of its end: the way looked for again from here, round the hulls in it; the
    third time, cast off */
 if((T.stuckN||0)>=TOWWAY.stuck||!path.length){
  T.stuckN=0;T.replans=(T.replans||0)+1;
  const way=T.replans>TOWWAY.replans?[]:towWay(sim,t,T.home,v,true);
  if(!way.length){
   v.towWaitUntil=sim.time+TOWWAY.retry;
   sim.log('RECOVERY','The tow on the '+name+' is stuck and has been cast off.');drop('Recovery: stuck, the tow is cast off');return;
  }
  t.path=way;const e=way[way.length-1];T.wayEnd={x:e.x,y:e.y};
 }
}
/* The cable cast off: the tower drives on a length straight ahead if that is clear (its own length, EST), and is then
   given back to its own orders (planVehicle is held while it has a tow record). */
function towClear(sim     ,t     ,v     ){
 if(!(sim.chassisBody&&sim.chassisBody(t)))return;
 const a=t.angle||0,L=t.w||4,q={x:t.x+CinderDMath.cos(a)*L,y:t.y+CinderDMath.sin(a)*L};
 const was=sim._crushing;sim._crushing=sim.crushLevelOf?sim.crushLevelOf(t):0;
 let ok=false;try{ok=inMapAt(sim,q)&&sim.chordClear(t,q,t.navRadius||1.6)&&!(sim.hullAt&&sim.hullAt(t,q));}finally{sim._crushing=was;}
 if(!ok)return;
 t.towing={id:v.id,phase:'clear',since:sim.time};t.path=[q];
}

/* ---- who decides ------------------------------------------------------------------------------------ */

/* ((the chassis 7.26, fix round) A lorry stuck fast on its wheels (reinforcements.js pushed: bogged, or in a ditch it could
   not carry, after its runs at it: v.mired) calls for a tow as a battle vehicle does, and the side's recovery answers it
   the same way: the nearest tracked vehicle of its side that is not in the fight and heavy enough comes, makes its cable
   fast and pulls it out (stepTow; a lorry is a body like any other, chassis.ts chassisJoin), and the lorry goes on.
   Before, its driver said he was waiting for a tow, and none was ever sent: recovery looked only at the battle's
   vehicles (review-movers-3 F9: four rounds of 'waiting for a tow' in 400 s at a 1.8 m ditch). With no tower to be had
   the crew say so, and try it again themselves when their while is up. Only on bodies: off, no lorry is ever mired.) */
P.lorryCare=function(t     ){
 if(!t||t.hp<=0||t.departed||t.towedBy!=null||!(this.chassisBody&&this.chassisBody(t)))return;
 if((this.vehicles||[]).some((x     )=>x.towing&&x.towing.id===t.id))return;
 if(this.time<(t.towWaitUntil||0))return;
 /* (not under fire: nobody gets out to make a cable fast to a lorry that is being shot at, as for a vehicle) */
 if(this.time-(t.lastHitAt??t.underFire??-99)<REPAIR.quiet)return;
 const w=this.towFor(t),where=t.mired.ground==='ditch'?'Stuck in the ditch':t.mired.ground==='stuck'?'Stuck fast':'Bogged';
 if(w){w.towing={id:t.id,phase:'go',since:this.time,at:null,lorry:true};t.intent=where+': waiting for recovery';}
 else t.intent=where+': no recovery vehicle free, the crew will try again';
};
/* What the tow calls the casualty: its class's name, or a lorry's. */
function vName(sim     ,v     ){return v&&v.transport?(sim.truckClass?sim.truckClass(v).name.toLowerCase():'lorry'):sim.vehicleClass(v).name;}

/* The crew's own decision, for a vehicle the simulation is fighting: mend what can be mended when it is
   quiet; ask for a tow when it cannot be. A mobile vehicle with something wrong goes back into cover
   first (the old "damaged: back to the start line" in ai-vehicles.js does that), and mends it there. */
P.vehicleCare=function(v     ){
 if(!v||v.editorRemoved||v.destroyed||v.knockedOut||v.hp<=0)return;
 if((v.seen||[]).length)v.lastSeenEnemyAt=this.time;
 if(v.repair||v.towing||v.towedBy!=null)return;
 /* A tow already on its way to it is its recovery: nobody else is sent. */
 if((this.vehicles||[]).some((t     )=>t.towing&&t.towing.id===v.id))return;
 const ai=this.vehicleUnderAI?this.vehicleUnderAI(v):v.team===1;
 const wanted=this.nextRepair(v,true);
 v.repairWanted=!!wanted;
 if(!wanted&&!this.needsRecovery(v)){v.repairOrdered=false;return;}
 if(!ai&&!v.repairOrdered)return;
 const moving=(v.speedNow||0)>.2&&(v.path||[]).length;
 if(moving&&!v.repairOrdered)return;
 /* Stuck where it stopped, with the enemy in view and something to mend: the crew put smoke between
    themselves and him first, and get out behind it once it has taken his view of them. */
 if(wanted&&!this.vehicleQuiet(v)&&(this.vehicleMobility?this.vehicleMobility(v)<=0:false)&&this.vehicleSmoke){
  const seen=(v.seen||[]).map((id     )=>this.entity(id)).filter(Boolean).sort((a     ,b     )=>dist(a,v)-dist(b,v))[0];
  const threat=seen||(v.lastHit&&v.lastHit.owner!=null?this.entity(v.lastHit.owner):null)||null;
  if(threat&&this.vehicleSmoke(v,threat))v.intent='Smoke out: screening the crew so they can get out to the track';
 }
 if(this.time<(v.repairWaitUntil||0))return;
 if(wanted&&this.vehicleQuiet(v)&&this.nextRepair(v,this.engineersAt(v).length>0)){this.startRepair(v,!!v.repairOrdered);return;}
 if(this.needsRecovery(v)&&!this.nextRepair(v,true)&&this.vehicleQuiet(v)&&!v.recovered){
  /* ((the chassis 7.26, fix round) on bodies, one broken down where a tow would leave it is there already: within the
     8 m of its start line a tower is brought in at, and its own length and the cable behind that. Before, a Kestrel whose
     engine went 9 m from its start line was hooked up for a tow of 12 m, which the tower made by swinging it round on
     the cable, review-movers-3 F1) */
  if(this.chassisBody&&this.chassisBody(v)&&recoveryWreck(this,v)){
   const home=this.rallyPoint?this.rallyPoint(v.team,v):{x:this.bases[v.team],y:v.y};
   if(dist(v,home)<8+(v.w||4)+REPAIR.tow.gap){v.recovered=true;v.intent='At the start line: waiting for the fitters';return;}
  }
  const t=this.time>=(v.towWaitUntil||0)?this.towFor(v):null;
  if(t){t.towing={id:v.id,phase:'go',since:this.time,at:null};v.intent='Waiting for recovery';}
 }
};
/* The player's order: mend it now, as soon as the crew can safely get out. */
P.orderRepair=function(id     ){
 const v=(this.vehicles||[]).find((x     )=>x.id===id);
 if(!v||v.destroyed||v.knockedOut)return'That vehicle is beyond repair.';
 if(!this.nextRepair(v,true))return this.needsRecovery(v)?'Nothing the crew can do here: it needs recovering.':'There is nothing to mend.';
 v.repairOrdered=true;v.repairWaitUntil=0;
 if(!this.vehicleQuiet(v))return'The crew will get out to work on it as soon as it is quiet.';
 return this.startRepair(v,true)?null:'The crew cannot start on it yet.';
};
if(basePlan)P.planVehicle=function(v     ){if(v&&(v.repair||v.towing||v.towedBy!=null))return;return basePlan.call(this,v);};
if(baseRide)P.stepTransportAI=function(){
 const marked=[];
 for(const v of this.vehicles||[])if((v.repair||v.towing||v.towedBy!=null)&&!v.lift){v.lift={phase:'repair'};marked.push(v);}
 try{return baseRide.apply(this,arguments);}finally{for(const v of marked)if(v.lift&&v.lift.phase==='repair')v.lift=null;}
};

P.setup=function(){baseSetup.call(this);for(const v of this.vehicles||[]){v.repair=null;v.towing=null;v.towedBy=null;}};
P.step=function(dt     ){
 if(this.result&&!this.aftermath)return baseStep.call(this,dt);
 baseStep.call(this,dt);
 if(this.aiAuthoredScene&&this.aiAuthoredScene())return;
 const think=this.tick%15===0;
 for(const v of this.vehicles||[]){
  if(v.repair)this.stepRepair(v,dt);
  if(v.towing)this.stepTow(v,dt);
  if(think)this.vehicleCare(v);
 }
 if(think)for(const t of this.transports||[])if(t.mired)this.lorryCare(t);
 /* Engineers go to a vehicle being mended, a few times a second. */
 if(this.tick%20===0)for(const u of this.units){
  if(u.weapon!=='ENGINEER'||!u.alive)continue;
  if(u.repairing!=null){
   const v=(this.vehicles||[]).find((x     )=>x.id===u.repairing);
   if(!v||!v.repair&&!v.repairWanted||v.destroyed||u.suppression>.3){u.repairing=null;if(u.errand&&u.errand.repair)u.errand=null;u.slotMoved=true;continue;}
   const side=v.repair?v.repair.side:1,a=(v.angle||0)+Math.PI/2*side;
   const at=this.standable({x:v.x+CinderDMath.cos(a)*((v.d||2)/2+1),y:v.y+CinderDMath.sin(a)*((v.d||2)/2+1)});
   u.errand={until:this.time+8,at,why:'Engineer: working on the '+(this.vehicleClass(v).name||'vehicle'),stay:true,posture:'crouch',repair:true};
   if(dist(u,at)>1.6&&!u.path.length)u.path=this.pathTo(u,at);
   continue;
  }
  const v=this.engineerForRepair(u);
  if(v){u.repairing=v.id;u.intent='Engineer: going to help mend the '+(this.vehicleClass(v).name||'vehicle');}
 }
};
/* What the repair looks like to the interface. */
P.repairReport=function(v     ){
 if(!v)return null;
 const next=this.nextRepair(v,true);
 return{working:v.repair?{job:v.repair.job,label:(REPAIR.jobs.find((j     )=>j.key===v.repair.job)||{}).label,progress:Math.round(v.repair.progress*100),men:v.repair.men||0}:null,
  wanted:next?{job:next.job.key,label:next.job.label,engineers:!!next.job.engineersOnly}:null,
  recovery:this.needsRecovery(v)&&!next,towing:!!v.towing,towedBy:v.towedBy!=null,spares:{...this.repairSpares(v)},ordered:!!v.repairOrdered};
};
})();
