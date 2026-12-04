/* GENERATED from src/mode-siege.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Fortress: a garrison that does not grow, and an enemy who keeps coming.

   A fixed garrison in a compound, and between attacks you BUILD. Every wave held earns supplies;
   supplies become sandbag walls, wire and a better aid post. The attack comes from a different
   bearing each time, so a wall that saved you last time is in the wrong place now. Nobody is
   coming to help. You survive the set number of assaults or you do not.

   (Trench used to live here too, as the same shape on different ground: one line of sandbags and
   waves walking at it. It is its own mode now, in mode-trench.js, because a trench is not a
   perimeter.)

   Everything below uses machinery that already exists: the objects are the same cover objects,
   the attackers are ordinary infantry under the ordinary company commander, and the casualties
   are handled by the real medical chain. What this file adds is the ground, the clock, the
   pressure curve, and the two missions: the garrison defends the keep, facing the way its own
   reports say the attack is coming; the raid is ordered to take it. */
(function(root){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const setup=P.setup,step=P.step,resolve=P.resolveObjectives;

const SIEGE     ={
 fortress:{
  waves:12,
  base:6,growth:1.15,cap:26,
  interval:[62,86],
  garrison:12,
  wire:false
 }
};
S.siegeRules=SIEGE;

/* Supplies earned for holding, which fortress mode spends on building. */
const SUPPLY_PER_WAVE=55;
/* A raid. Sections of up to eight, under a commander ordered to go in: he assaults at odds his own
   judgement would call too thin, because that is what he was sent to do. The wave is over when it
   has stopped pressing — nobody within reach of the position and nobody firing at it — for a
   while, or when it has been at it for long enough that it has shot its bolt. */
const RAID={section:8,press:{attackRatio:.55},reach:30,firing:10,stalled:40,maxLength:420};

function isSiege(sim     ){return sim.mode==='fortress';}

/* ---- setting up --------------------------------------------------------------------------- */

P.setup=function(){
 setup.call(this);
 if(!isSiege(this))return;
 const rules={...SIEGE[this.mode]};
 rules.waves=clamp(Math.round(S.settings?.waves??12),1,200);
 this.siege={
  rules,wave:0,state:'FORMING',nextAt:26,
  held:0,supplies:120,
  attackersLeft:0,peakWave:0
 };
 this.setupFortress(rules);
 /* The net was built for the units the operation generator made, and those are gone: ids in it
    now point at different men. Start it again on the garrison. */
 if(this.commandNet)this.resetCommandNet();
 this.sectionAI={};this.plans={};
 this.operationLimit=3600;
 /* Everything the operation generator put on the field before this file rebuilt the ground has
    to go, or it is still there — standing in the new map at its old coordinates. A Basilisk
    parked inside the compound, and its crew becoming casualties when the map moved underneath
    it, was the leading cause of death in a fortress garrison. */
 this.vehicles=[];
 this.tank=null;
 this.transports=[];
 /* No guns on either side: it is a raid, repeated, and nobody has brought any. */
 if(this.support)for(const side of this.support){side.available={};side.missions=[];}
};

/* ---- the ground -------------------------------------------------------------------------- */

P.setupFortress=function(rules     ){
 /* Big enough that a raid forms up out of sight of the walls and has to cross ground to get to
    them — a raid that appeared fifty metres out in the open was a raid that died where it stood. */
 this.map={w:240,h:220};
 this.objects=[];this.buildings=[];this.zones=[];this.relief=[];this.roads=[];
 this.sites=[];this.smokes=[];if(this.smokeField)this.smokeField=null;this.ammoCaches=[];
 const cx=this.map.w/2,cy=this.map.h/2;
 this.keep={x:cx,y:cy,r:26};

 /* A field fortification, not a castle.

    The first version of this was a continuous two-metre wall around a yard, and it produced a
    garrison that could not fight: a wall that high is something you shelter behind, so the
    cover-seeking AI correctly put every defender with his back to it and his head down, and
    nobody could see out of the compound until the enemy was standing in a gateway. Twelve men
    lost to six.

    What replaces it is what a defended position actually looks like — a ring of separate
    sandbag emplacements, chest high, with gaps between them. Each one is cover the existing
    tactical model already understands and already uses properly: a man gets behind it, and
    because it is 1.0 m and he is 1.6 m standing, he can shoot over it. The gaps are sight
    lines out and fire lanes in, which is the trade a real perimeter makes. */
 const R=17;
 this.emplacements=[];
 for(let i=0;i<12;i++){
  const a=i*(Math.PI*2/12);
  const x=cx+CinderDMath.cos(a)*R,y=cy+CinderDMath.sin(a)*R;
  const along=a+Math.PI/2;
  const len=4.6;
  const o=this.object(x,y,
   Math.max(1.1,Math.abs(CinderDMath.cos(along))*len),
   Math.max(1.1,Math.abs(CinderDMath.sin(along))*len),
   1,'sand',420);
  o.fixture='emplacement';o.team=0;
  this.emplacements.push(o);
 }
 /* The keep: a building in the middle with real walls, real doors and a roof. It is where the
    aid post is, it is what the garrison falls back into, and it is the only thing on the
    position that stops a heavy round. */
 this.object(cx-5,cy-5,10.6,.6,3.2,'brick',1100);
 this.object(cx-5,cy+5,10.6,.6,3.2,'brick',1100);
 this.object(cx-5,cy,.6,10.6,3.2,'brick',1100);
 this.object(cx+5,cy-3.4,.6,3.2,3.2,'brick',1100);   // the east wall, with a door in it
 this.object(cx+5,cy+3.4,.6,3.2,3.2,'brick',1100);
 const aid=this.object(cx,cy,2.4,2.4,1.2,'concrete',1400);
 aid.fixture='aid';aid.team=0;aid.shelter=true;
 this.dugouts=[aid];
 this.buildings.push({id:0,x:cx,y:cy,w:11,d:11,material:'brick'});

 /* Broken ground outside: a perimeter with a bare glacis all round it is a shooting gallery
    for whoever is inside, and a perimeter with cover right up to the wire is indefensible.
    Some of each, at the ranges where each matters. */
 for(let i=0;i<24;i++){
  const a=this.random()*Math.PI*2,r=R+9+this.random()*30;
  const x=clamp(cx+CinderDMath.cos(a)*r,4,this.map.w-4),y=clamp(cy+CinderDMath.sin(a)*r,4,this.map.h-4);
  const o=this.object(x,y,1.4+this.random()*2.6,1.2+this.random()*2.2,.9+this.random()*1.4,
   this.random()<.4?'brick':'concrete',280);
  o.fixture='rubble';
 }
 /* Further out, the ground a raid comes across: the ruins of a hamlet, walls and rubble, a ditch
    or two, the folds a man goes to ground in. Close in it is cover for the attack's base of fire;
    far out it is where the raid forms up unseen. */
 for(let i=0;i<5;i++){
  const a=i*(Math.PI*2/5)+this.random()*.9,r=62+this.random()*34;
  const x=clamp(cx+CinderDMath.cos(a)*r,10,this.map.w-10),y=clamp(cy+CinderDMath.sin(a)*r,10,this.map.h-10);
  this.makeBuilding(x,y,6+this.random()*4,6+this.random()*4,this.random()<.5?'brick':'concrete');
 }
 for(let i=0;i<46;i++){
  const a=this.random()*Math.PI*2,r=48+this.random()*62;
  const x=clamp(cx+CinderDMath.cos(a)*r,4,this.map.w-4),y=clamp(cy+CinderDMath.sin(a)*r,4,this.map.h-4);
  if(this.buildings.some((b     )=>Math.abs(x-b.x)<b.w/2+2&&Math.abs(y-b.y)<b.d/2+2))continue;
  const o=this.object(x,y,1.2+this.random()*2.4,1+this.random()*2,.7+this.random()*1.3,
   this.random()<.5?'brick':'concrete',260);
  o.fixture='rubble';
 }
 if(this.addMicroTerrain)this.addMicroTerrain(Math.max(this.map.w,this.map.h));
 // A wire belt, well out, so an assault is slowed where it can be seen and shot at.
 for(let i=0;i<10;i++){
  const a=i*(Math.PI*2/10)+.3;
  this.zones.push({x:clamp(cx+CinderDMath.cos(a)*(R+13),4,this.map.w-4),
                   y:clamp(cy+CinderDMath.sin(a)*(R+13),4,this.map.h-4),r:5,type:'wire'});
 }

 this.bases=[cx,cx];
 this.sectors=[{name:'THE KEEP',x:cx,y:cy,weight:2}]
  .map((p,i)=>({...p,id:i,control:0,owner:0,contested:false}));
 this.sectorScore=[0,0];
 this.rebuildSpatial();
 this.garrison(rules.garrison,cy,0,{x:cx,spread:9,ring:R-3});
 this.log('FORTRESS','Hold the position. '+rules.waves+
  ' assaults, no relief, and whatever you can build between them.');
};

/* The garrison. A fixed number of men, of the composition a real defended position has: mostly
   riflemen, two machine guns because that is what holds a frontage, a marksman, a medic and an
   engineer to do the work. Everything else on the map is removed. */

P.garrison=function(count     ,y     ,team     ,opt     ){
 opt=opt||{};
 const n=clamp(Math.round(S.settings?.garrison??count),3,40);
 this.units=[];this.squads=[];
 const roles=[];
 roles.push('MG','MG','MARKSMAN','MEDIC','ENGINEER');
 while(roles.length<n)roles.push(roles.length%5===0?'AT':'RIFLE');
 roles.length=n;
 const perSection=Math.max(4,Math.ceil(n/3));
 let index=0;
 const sections=Math.ceil(roles.length/perSection);
 for(let i=0;i<roles.length;i+=perSection){
  const members=roles.slice(i,i+perSection);
  const key=['ALPHA','BRAVO','CHARLIE','DELTA','ECHO'][index]||('SECTION '+(index+1));
  this.squads.push({key,team,type:members.includes('MG')?'SUPPORT':'ASSAULT',
   initial:members.length,index,aggression:.5,flankSign:index%2?1:-1});
  members.forEach((role,j)=>{
   let p;
   if(opt.ring){
    // A perimeter: sections spaced round it rather than strung out along one line.
    const a=(index/sections)*Math.PI*2+(j-members.length/2)*.14;
    p={x:clamp((opt.x??this.map.w/2)+CinderDMath.cos(a)*opt.ring,4,this.map.w-4),
       y:clamp(y+CinderDMath.sin(a)*opt.ring,4,this.map.h-4)};
   }else{
    const span=opt.spread||this.map.w*.34;
    const x=clamp((opt.x??this.map.w/2)+((index-1)*span)+(j-members.length/2)*2.1,4,this.map.w-4);
    p={x,y:y+2.6+((j%2)?1.2:0)};
   }
   for(let tries=0;this.blocked(p.x,p.y,.35)&&tries<12;tries++)
    p={x:clamp(p.x+(this.random()-.5)*4,4,this.map.w-4),y:clamp(p.y+(this.random()-.5)*4,4,this.map.h-4)};
   const u=this.newInfantry(team,role,key,p);
   u.stanceOrder='auto';
   u.posture='crouch';
  });
  index++;
 }
 this.units.forEach((u     ,i     )=>u.id=i);
 this.planAt=0;
 return this.units.length;
};

/* ---- the attack ---------------------------------------------------------------------------- */

P.siegeWaveSize=function(wave     ){
 const r=this.siege.rules;
 return Math.min(r.cap,Math.round(r.base*Math.pow(r.growth,wave-1)));
};

/* Where they come from: one bearing that changes every time, which is what stops a perimeter
   being solved once. */
P.siegeSpawnPoints=function(count     ,wave     ){
 const points=[];
 const bearing=this.random()*Math.PI*2;
 const R=Math.min(this.map.w,this.map.h)*.46;
 const cx=this.keep.x,cy=this.keep.y;
 for(let i=0;i<count;i++){
  const spread=((i/(count-1||1))-.5)*1.1;
  const a=bearing+spread;
  points.push({
   x:clamp(cx+CinderDMath.cos(a)*R,3,this.map.w-3),
   y:clamp(cy+CinderDMath.sin(a)*R,3,this.map.h-3)
  });
 }
 this.siege.bearing=bearing;
 return points;
};

P.launchSiegeWave=function(){
 const s=this.siege;
 s.wave++;
 s.peakWave=Math.max(s.peakWave,s.wave);
 const count=this.siegeWaveSize(s.wave);
 /* A raid comes in sections, not as one crowd: two at the least, so one can fire while the other
    goes in, and no section bigger than a section. */
 const sections=count>=6?Math.max(2,Math.ceil(count/RAID.section)):1;
 const keys=[];
 for(let i=0;i<sections;i++){
  const key='WAVE '+s.wave+(sections>1?' '+'ABCD'[i]:'');
  keys.push(key);
  this.squads.push({key,team:1,type:i===0&&sections>1?'SUPPORT':'ASSAULT',initial:0,
   index:this.squads.filter((q     )=>q.team===1).length,aggression:1.3,flankSign:(s.wave+i)%2?1:-1});
 }
 const points=this.siegeSpawnPoints(count,s.wave);
 let made=0;
 for(const [n,p] of points.entries()){
  let at=p;
  for(let tries=0;this.blocked(at.x,at.y,.4)&&tries<10;tries++)
   at={x:clamp(p.x+(this.random()-.5)*7,3,this.map.w-3),y:clamp(p.y+(this.random()-.5)*7,3,this.map.h-3)};
  if(this.blocked(at.x,at.y,.4))continue;
  /* The composition of an assault wave. Later waves bring the weapons that solve the problem
     the earlier ones ran into: machine guns to beat down the parapet, then anti-tank launchers
     against a dug-in position, then men who are simply better at it. */
  const role=made%9===4?'MG':(s.wave>3&&made%11===7)?'AT':made%13===9?'MARKSMAN':'RIFLE';
  /* Neighbours on the frontage are in the same section. */
  const key=keys[Math.min(sections-1,Math.floor(n*sections/points.length))];
  const u=this.newInfantry(1,role,key,at);
  this.squads.find((q     )=>q.key===key).initial++;
  u.stanceOrder='auto';
  u.aggression=1.3;
  made++;
 }
 /* A raid is its own command, briefed before it set off: its commander is not the dead man who led
    the last one, and he does not spend the first quarter-minute finding out he is in charge. Nor
    does he start from the last raid's stance — he was sent to press it home. */
 if(this.commandNet){
  delete this.commandNet.company[1];
  this.commandNet.platoons=this.commandNet.platoons.filter((p     )=>p.team!==1);
  this.refreshCommandStructure?.();
 }
 if(this.setStance){this.setStance(1,'aggressive');(this._stanceAt??={})[1]=this.time+30;}
 s.attackersLeft=made;
 s.state='ASSAULT';
 s.waveStart=this.time;
 s.pressedAt=this.time;
 this.planAt=0;
 this.log('WAVE '+s.wave,made+(made===1?' man':' men')+' are coming at the compound from the '+this.bearingName(s.bearing)+'.');
 return made;
};
P.bearingName=function(a     ){
 const names=['east','south-east','south','south-west','west','north-west','north','north-east'];
 return names[Math.round(((a%(Math.PI*2))+Math.PI*2)%(Math.PI*2)/(Math.PI/4))%8];
};

/* ---- shelter ---------------------------------------------------------------------------------

   A man under earth and concrete is not protected by a factor; he is somewhere the fragments and
   the overpressure do not reach at all, and what kills him is a direct hit on the entrance.
   Twelve per cent is that, expressed as a number. It applies to anybody inside, including an
   attacker who has got into one, because the concrete does not know whose side he is on. */
const SHELTER_PROTECTION=.12;
P.inShelter=function(u     ){
 if(!this.dugouts||!this.dugouts.length)return null;
 for(const o of this.dugouts){
  if(o.hp<=0)continue;
  if(Math.abs(u.x-o.x)<o.w/2+.7&&Math.abs(u.y-o.y)<o.d/2+.7)return o;
 }
 return null;
};
const baseDamage=P.damage;
P.damage=function(u     ,amount     ,owner     ){
 if(isSiege(this)&&amount>0&&this.inShelter(u))amount*=SHELTER_PROTECTION;
 return baseDamage.call(this,u,amount,owner);
};

/* ---- the clock ------------------------------------------------------------------------------ */

P.siegeDirector=function(dt     ){
 const s=this.siege;
 const attackers=this.units.filter((u     )=>u.alive&&u.team===1&&!u.zombie).length;
 const defenders=this.units.filter((u     )=>u.alive&&u.team===0&&!u.zombie).length;

 if(!defenders){
  this.result='DEFEAT';
  this.endReason='The compound fell at assault '+s.wave;
  return;
 }
 if(s.state==='FORMING'){
  if(this.time>=s.nextAt)this.launchSiegeWave();
  return;
 }
 if(s.state==='ASSAULT'){
  /* An attack is over when it is stopped, which is not the same as when the last man is dead.
     Real assaults break: the survivors go to ground a hundred metres out and stay there. So the
     wave is judged repulsed when none of it has been within reach of the position, or firing at
     it, for a while — a raid lying in cover and shooting is still a raid — and the remnants go
     back instead of standing up into the fire again. */
  const pressing=this.units.some((u     )=>u.alive&&u.team===1&&!u.zombie&&!u.incapacitated&&
   (dist(u,this.keep)<RAID.reach||this.time-(u.shotAt??-99)<RAID.firing));
  if(pressing)s.pressedAt=this.time;
  if(attackers>0){
   const stalled=this.time-(s.pressedAt||this.time);
   if(stalled<RAID.stalled&&this.time-(s.waveStart||0)<RAID.maxLength)return;
   this.log('WAVE BROKEN','Wave '+s.wave+' will not come on again. The survivors are going back.');
  }
  // Stopped, either way. One place counts it, so a wave cannot be held twice.
  this.waveHeld(defenders);
 }
};

/* The wave is over. Retire whoever is left of it, pay the garrison, set the clock, and check
   whether that was the last one. This is the ONLY place any of that happens: it used to be in
   two, and a wave that broke rather than dying was counted twice — which is why the readout
   said ten waves held at wave five.

   The survivors of a broken attack leave the field. They are removed rather than left lying out
   there for the rest of the battle: they are not coming back, keeping them costs a step every
   frame, and a wave that never empties never ends. Their casualties stay where they are, because
   those are the ground you are looking at afterwards. */
P.waveHeld=function(defenders     ){
 const s=this.siege,rules=s.rules;
 for(const u of this.units){
  if(u.team!==1||!u.alive||u.zombie)continue;
  u.alive=false;u.dead=true;u.retired=true;u.editorRemoved=true;u.path=[];
 }
 /* ...and its sections are off the order of battle: the next raid's commander does not count the
    last raid's dead as his own losses. */
 for(const q of this.squads)if(q.team===1)q.retired=q.destroyed=true;
 s.held++;
 s.supplies+=SUPPLY_PER_WAVE;
 this.supplies[0]=(this.supplies[0]||0)+SUPPLY_PER_WAVE;
 /* Ammunition comes up between attacks. A garrison that cannot be resupplied is a garrison
    that loses to the wave after its magazines run out rather than to the enemy. */
 if(this.resupplyGarrison)this.resupplyGarrison();
 s.state='FORMING';
 s.nextAt=this.time+rules.interval[0]+this.random()*(rules.interval[1]-rules.interval[0]);
 const left=defenders!==undefined?defenders:this.units.filter((u     )=>u.alive&&u.team===0&&!u.zombie).length;
 this.log('WAVE HELD','Wave '+s.wave+' is stopped. '+left+' still on their feet. '+
  Math.round(s.nextAt-this.time)+' seconds until the next.');
 this.commandEvent?.(0,'SITREP','WAVE '+s.wave+' STOPPED, '+left+' EFFECTIVE, OUT');
 if(s.held>=rules.waves){
  this.result='VICTORY';
  this.endReason='All '+rules.waves+' assaults held with '+left+' still standing';
 }
};
/* Full magazines and a fresh dressing, from the stores in the keep. */
P.resupplyGarrison=function(){
 for(const u of this.units){
  if(!u.alive||u.team!==0||u.zombie)continue;
  /* Magazines, not a round count: the logistics model carries them individually, and a
     garrison resupplied by setting one number would still have empty magazines in its pouches. */
  if(u.magazines&&this.magazineSize){
   const size=this.magazineSize(u);
   const want=Math.max(u.magazines.length,4);
   for(const m of u.magazines)m.rounds=m.size||size;
   while(u.magazines.length<want)u.magazines.push({rounds:size,size});
   if(this.syncReserve)this.syncReserve(u);
  }else if(u.reserveRounds!==undefined){const w=this.weaponSpec?this.weaponSpec(u):null;if(w)u.reserveRounds=w.reserve;}
  u.medical=Math.max(u.medical||0,4);
 }
};

/* ---- the missions ----------------------------------------------------------------------------

   The garrison holds the keep from the emplacements round it, a section to a sector, and a section
   stays in its sector: a perimeter whose sections walk round it to wherever the last report came
   from is a perimeter with nobody in position when the attack arrives, and an empty back wall is
   an invitation to the party sent round it. Once its own men have reported the attack — seen it,
   or heard it — the sector it is coming at faces it. The bearing comes from the garrison's picture,
   never from where the wave was actually put.

   The raid is ordered to take the keep, and goes in at odds its own commander would call thin. */
P.fortressPositions=function(){
 const k=this.keep,R=15.5;
 const n=Math.min(4,Math.max(1,(this.squads||[]).filter((q     )=>q.team===0&&!q.destroyed&&this.units.some((u     )=>u.alive&&u.squad===q.key)).length));
 /* The threat, as the garrison knows it: its own reports, not where the raid was put. */
 const reports=(this.picture?this.picture(0):[]).filter((r     )=>this.time-r.time<45&&dist(r,k)<140);
 const mass=reports.length&&this.contactMass?this.contactMass(reports):null;
 const threat=mass?CinderDMath.atan2(mass.y-k.y,mass.x-k.x):null;
 const gap=(a     ,b     )=>Math.abs(CinderDMath.atan2(CinderDMath.sin(a-b),CinderDMath.cos(a-b)));
 const sectors=Array.from({length:n},(_,i)=>i*Math.PI*2/n+.3);
 const main=threat===null?-1:sectors.reduce((best,a,i)=>gap(a,threat)<gap(sectors[best],threat)?i:best,0);
 return sectors.map((a,i)=>{
  /* The sector the attack is coming at faces the attack; the rest face their own front. */
  const look=i===main?{x:mass.x,y:mass.y}:{x:k.x+CinderDMath.cos(a)*70,y:k.y+CinderDMath.sin(a)*70};
  return{id:'sector'+n+'-'+i,x:clamp(k.x+CinderDMath.cos(a)*R,4,this.map.w-4),y:clamp(k.y+CinderDMath.sin(a)*R,4,this.map.h-4),
   face:look,weight:i===main?3:1,name:'the '+this.bearingName(a)+' sector'+(i===main?', where the attack is':'')};
 });
};
(S.missionHooks??=[]).push(function(           team     ){
 if(!isSiege(this)||!this.keep)return null;
 const k=this.keep;
 if(team===1)return{type:'SEIZE',press:RAID.press,
  objectives:[{id:0,x:k.x,y:k.y,r:12,weight:2,owner:0,name:'the keep'}]};
 return{type:'DEFEND',reserve:false,positions:this.fortressPositions()};
});

P.resolveObjectives=function(dt     ){
 if(!isSiege(this))return resolve.call(this,dt);
 const s=this.siege;
 this.capture=clamp(s.held/s.rules.waves,0,1);
};

P.step=function(dt     ){
 step.call(this,dt);
 if(!isSiege(this)||this.result||this.aftermath)return;
 this.siegeDirector(dt);
};

/* What the interface needs to say. */
P.siegeStatus=function(){
 if(!isSiege(this))return null;
 const s=this.siege;
 return{
  mode:this.mode,wave:s.wave,held:s.held,
  target:s.rules.waves,
  state:s.state,
  nextIn:s.state==='FORMING'?Math.max(0,Math.ceil(s.nextAt-this.time)):null,
  bombardIn:null,
  defenders:this.units.filter((u     )=>u.alive&&u.team===0&&!u.zombie).length,
  attackers:this.units.filter((u     )=>u.alive&&u.team===1&&!u.zombie).length,
  supplies:Math.round(this.supplies?.[0]||0)
 };
};
})(typeof globalThis!=='undefined'?globalThis:this);
