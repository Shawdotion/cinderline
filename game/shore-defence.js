/* GENERATED from src/shore-defence.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Shores 5.9 — how a beach is held: the defences' doctrines (seaborne.js lists them), as behaviour.

     HOLD THEM AT THE WATER   every position forward and firing from the first boat; the guns registered on the foot
                              of the wall and the sand; a small reserve. (The first beach, landing.js, is this.)
     LET THEM LAND            The Japanese defence from Peleliu on: the beach held by outposts, the main positions on
                              the high ground behind it with interlocking fields of fire, and a rule of fire discipline
                              — nobody fires until the beach is full of men and their tanks and the guns can have them
                              all, and then everybody does, with every mortar and gun registered on the beach. At Iwo
                              Jima the first waves were ashore and bunched at the first terrace for most of an hour
                              before it opened. A position that is found, or is about to be overrun, fires anyway.
     SCREEN AND STRIKE        a thin screen at the water and the strength in a reserve with armour behind it, sent at
                              the landing the moment it is clear where the landing is — the argument the panzer
                              reserve was, and the mobile defence of every army after it.
     THE TRANSPARENT BEACH    few men, spread out, with anti-tank teams for whatever comes up the beach on tracks or
                              wheels; the guns registered and quick, and drones over the shore watching for them.
     THE MACHINE COAST        sentry guns at the top of the beach — a weapon on a mast with a camera and a thermal sight,
                              firing at whatever moves in its arc — drones in hives behind it, a handful of men.

   And every defence has its period's guns behind it: a defence is not a defence without the mortars and the guns that
   are registered on the ground in front of it (registered-fire.js), whatever the battle's own SUPPORTING ARMS say.
   Figures are judgment, ordered against each other, not measured. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const BEACH=S.beachModel,DEF=S.landingDefences;
if(!BEACH||!DEF)return;

const SD     ={
 /* The defence's own indirect fire, a stretch: missions by kind. */
 support:{edge:{mortar:6},depth:{mortar:8,gun:4},mobile:{mortar:6,gun:2},sensor:{mortar:6,gun:6},autonomous:{gun:6}},
 /* The attack's own: the companies' mortars. */
 attackMortars:6,
 /* Fire discipline: the beach is full when this share of the men in the first waves are ashore (and at least so many);
    or this long after the first boats touched; a position fires anyway at an enemy this close, or under fire. */
 discipline:{share:.45,least:12,after:240,close:60,underFire:.3},
 /* The reserve that strikes: when it comes, and its armour by era. */
 strike:{after:[100,170],armour:{'1944':'saker',cold:'carrier',present:'tank',now:'tank',next:'tank'}},
 /* A sentry gun: how much hitting it takes, and what does it. */
 sentry:{hp:100,through:8000,sensor:.18,blast:.6,per:4}
};
S.shoreDefenceModel=SD;

/* ---- the order the positions are manned in --------------------------------------------------------------- */
P.coastDefenceOrder=function(){const DF=this.landingDefence&&this.landingDefence();return DF?DF.order:['exit','line','depth','village'];};

/* ---- the guns behind each side -------------------------------------------------------------------------------- */
const baseRaise=P.raiseLandingForces;
P.raiseLandingForces=function(){
 const first=!this._raised;
 baseRaise.call(this);
 if(!first||!this.landingDoctrine||!this.landingDoctrine()||!this.support)return;
 const DF=this.landingDefence(),n=this.beachSectors||1,A=S.supportAssets||{};
 const add=(team     ,kind     ,missions     )=>{
  const s=this.support[team];if(!s||!A[kind])return;
  s.available[kind]=Math.max(s.available[kind]||0,missions*n);
  s.readyAt[kind]??=0;
  if(n>1)s.between={...(s.between||{}),[kind]:(A[kind].between||70)/n};
 };
 for(const [k,m] of Object.entries(SD.support[DF.key]||{}))add(1,k,m);
 add(0,'mortar',SD.attackMortars);
 /* The machine coast's guns on their masts. */
 if(DF.sentries)this.raiseSentries(DF.sentries);
};

/* ---- fire discipline ------------------------------------------------------------------------------------ */
/* Whose post is an outpost (they fire from the start): the ways off the beach, and on the first beach the draw. */
const outpost=(p     )=>p&&(p.site==='exit'||p.site==null&&(p.weight||1)>=1.4);
P.disciplineHeld=function(){
 const Lg=this.landing,DF=this.landingDefence&&this.landingDefence();
 if(!Lg||!DF||!DF.discipline)return false;
 const D=Lg.discipline??(Lg.discipline={held:true});
 if(!D.held)return false;
 if(this.time<(D.look||0))return true;
 D.look=this.time+.5;
 const C=SD.discipline;
 const first=(Lg.craft||[]).filter((c     )=>c.wave<=2).reduce((s     ,c     )=>s+(c.men?c.men.length:0),0)+this.units.filter((u     )=>u.team===0&&u.landedAt!=null).length;
 const ashore=this.units.filter((u     )=>u.team===0&&u.alive&&u.landedAt!=null&&!u.mounted).length;
 const full=ashore>=Math.max(C.least,first*C.share);
 const late=Lg.touchdown!=null&&this.time>Lg.touchdown+C.after;
 if(full||late){
  D.held=false;D.openedAt=this.time;
  this.log('LANDING','Their whole line opens up: '+(full?'the beach is full':'they have waited long enough')+', and every gun they have registered on it fires.');
  this.commandEvent?.(1,'DECISION','Fire discipline lifted: all positions engage; defensive fire on the beach');
  /* Every registered number on the beach, now. */
  for(const t of (this.registered&&this.registered[1])||[]){t.called=-1e9;}
  return false;
 }
 return true;
};
const baseThink=P.thinkUnit;
P.thinkUnit=function(u     ){
 const r=baseThink.call(this,u);
 if(!u||u.team!==1||!u.alive||!this.landing||!this.disciplineHeld())return r;
 const post=(this.landing.posts||[]).find((p     )=>p.key===u.squad);
 if(!post||outpost(post))return r;
 const C=SD.discipline;
 const close=(u.seen||[]).some((id     )=>{const e=this.entity(id);return e&&e.alive!==false&&dist(e,u)<C.close;});
 if(close||u.suppression>C.underFire||u.firedFree){u.firedFree=true;return r;}
 /* Waiting: down, weapon ready, not a round fired. */
 u.roe='hold';if((this.postureWant?this.postureWant(u):u.posture)==='stand')u.posture='crouch';
 u.intent='Fire discipline: waiting for the beach to fill';
 return r;
};
const baseRegistered=P.stepRegistered;
if(baseRegistered)P.stepRegistered=function(){
 if(this.landing&&this.disciplineHeld()){
  /* Their guns wait with their men: the registered numbers are for the moment the line opens. */
  const keep=this.registered;this.registered=[keep[0],[]];
  try{baseRegistered.call(this);}finally{this.registered=keep;}
  return;
 }
 return baseRegistered.call(this);
};

/* ---- the reserve that strikes --------------------------------------------------------------------------------- */
const baseBrief=P.briefLanding;
P.briefLanding=function(){
 baseBrief.call(this);
 const DF=this.landingDefence&&this.landingDefence(),Lg=this.landing;
 if(!DF||!Lg)return;
 /* A reserve built to strike is on its way as soon as it is clear where the landing is. */
 if(DF.early&&Lg.reserve&&Lg.reserve.due!=null)Lg.reserve.due=(Lg.touchdown||60)+SD.strike.after[0]+this.random()*(SD.strike.after[1]-SD.strike.after[0]);
};
const baseReserve=P.stepReserve;
P.stepReserve=function(){
 const R=this.landing&&this.landing.reserve,was=!!(R&&R.came);
 baseReserve.call(this);
 if(!R||was||!R.came)return;
 const DF=this.landingDefence&&this.landingDefence();if(!DF||!DF.armour||!this.makeVehicle)return;
 const D=this.landingDoctrine(),cls=SD.strike.armour[D.era]||'tank',F=this.beachFeatures;
 for(let i=0;i<DF.armour;i++){
  const from=F.reserveFrom[i%F.reserveFrom.length];
  const p=this.standable({x:from.x-6-i*8,y:from.y+(i%2?6:-6)},1.8);
  const v=this.makeVehicle(1,cls,{x:p.x,y:p.y,angle:Math.PI},'reserve-'+cls+'-'+i);
  v.squad='RESERVE ARMOUR';v.home={x:p.x,y:p.y};
 }
 this.log('LANDING','Their reserve has armour with it: '+DF.armour+' '+((S.vehicleClasses[cls]||{}).name||'tanks')+'.');
};
/* The size of the reserve is the defence's (landing.js asks). */
P.landingReserveSize=function(){
 const DF=this.landingDefence&&this.landingDefence();
 return DF?DF.reserve:BEACH.reserve.sections;
};

/* ---- sentry guns -------------------------------------------------------------------------------------------- */
/* On the defence's own sites at the top of the beach: the exits' boxes and the line's pits, a few to a stretch. */
P.raiseSentries=function(per     ){
 const Lg=this.landing,F=this.beachFeatures,n=this.beachSectors||1;
 const spots=[];
 for(let k=0;k<n;k++){
  const mine=(F.sites||[]).filter((s     )=>s.k===k);
  const pts=[];
  for(const s of mine){if(s.box)pts.push({x:s.box.x-2.6,y:s.box.y});for(const q of s.pits||[])pts.push({x:q.x-1.6,y:q.y});}
  if(!pts.length)for(const b of F.boxes||[])if(Math.floor(b.y/(this.beachSectorH||BEACH.h))===k)pts.push({x:b.x-2.6,y:b.y});
  pts.sort((a,b)=>a.x-b.x);
  for(let i=0;i<Math.min(per,pts.length);i++)spots.push({k,...pts[Math.floor(i*pts.length/per)]});
 }
 if(!spots.length)return;
 const key='RED SENTRIES';
 this.squads.push({key,team:1,type:'SENTRY',initial:spots.length,index:80,aggression:0,flankSign:1,noMerge:true,sentries:true});
 for(const s of spots){
  const u=this.newInfantry(1,'MG',key,this.standable({x:s.x,y:s.y}));
  u.machine={hp:SD.sentry.hp,maxHp:SD.sentry.hp};u.nightSight=true;u.posture='stand';u.manual=true;u.intent='Sentry gun: watching its arc';
  u.angle=CinderDMath.atan2(0,-1);
 }
 Lg.sentries=spots.length;
 this.log('LANDING','Sentry guns at the top of the beach: '+spots.length+'.');
};
/* A machine: it does not tire, flinch, bleed or go to ground; it watches, and fires at what it sees. */
const baseThink2=P.thinkUnit;
P.thinkUnit=function(u     ){
 if(u&&u.machine){
  if(!u.alive)return;
  u.suppression=0;u.morale=1;u.fatigue=0;u.path=[];u.goal=null;u.posture='stand';u.pinned=false;
  this.perceive?.(u);
  u.roe='free';
  u.intent=u.seen&&u.seen.length?'Sentry gun: engaging':'Sentry gun: watching its arc';
  return;
 }
 return baseThink2.call(this,u);
};
/* Hit: most rounds glance off its shield; what hurts it is something heavy, or a round in its sensor head. */
const baseHit=P.applyProjectileHit;
P.applyProjectileHit=function(u     ,p     ){
 if(!u||!u.machine)return baseHit.call(this,u,p);
 if(u.dead)return;
 const E=Math.max(0,p.energy||0),M=SD.sentry;
 const dmg=E>M.through?E/400:this.random()<M.sensor?E/90:0;
 this.machineDamage(u,dmg);
};
const baseDamage=P.damage;
P.damage=function(u     ,n     ,owner     ){
 if(!u||!u.machine)return baseDamage.call(this,u,n,owner);
 this.machineDamage(u,n*SD.sentry.blast);
};
P.machineDamage=function(u     ,n     ){
 if(!(n>0)||u.dead)return;
 u.machine.hp-=n;
 if(u.machine.hp<=0){
  if(this.incapacitate)this.incapacitate(u,true,'sentry gun destroyed');else{u.alive=false;u.dead=true;}
  u.intent='Sentry gun: destroyed';
 }
};
/* Nobody treats, drags or takes a sentry gun prisoner. */
const baseFind=P.findCasualty;
if(baseFind)P.findCasualty=function(u     ){const v=baseFind.call(this,u);return v&&v.machine?null:v;};

/* For the interface. */
P.defenceReport=function(){
 const Lg=this.landing,DF=this.landingDefence&&this.landingDefence();if(!Lg||!DF)return null;
 return{defence:DF.label,discipline:DF.discipline?(Lg.discipline&&!Lg.discipline.held?'open':'holding'):null,
  sentries:Lg.sentries?this.units.filter((u     )=>u.machine&&u.alive).length+'/'+Lg.sentries:null,
  reserve:Lg.reserve&&Lg.reserve.came?'come':'waiting'};
};
})();
