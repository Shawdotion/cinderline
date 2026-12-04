/* GENERATED from src/drills.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Drills 2.9 — any man on the range, or through the shoot house: fought out in the simulation, and as
   good as he actually is.

   The depot measured a man's shooting as a figure drawn from his aptitude: "nineteen of twenty-eight,
   an eleven centimetre group". Nobody saw the nineteen hits. A drill is the same thing done for real —
   the man himself, with his own skills as the simulation has them (a candidate's true aptitude, which
   the depot is still trying to measure; a soldier's own skills), put on a firing point or at the door
   of the shoot house, and everything that happens is the ordinary simulation: he has to see the
   target before he can shoot it (perception), get a sight picture (handling), and the round goes where
   his aim and the ballistics send it. The day is a day: the wind, the light, and the man's own draw.

   THE RANGE. Six lanes, firing points at the near end, target lines at a hundred to three hundred
   metres behind low mantlets, and the butts across the far end.
     GROUPING       Prone at a hundred metres: four groups of five, taken slowly, measured with a rule.
                    The group is where each round actually crossed the target's plane.
     APPLICATION    Figure targets come up at a hundred to three hundred metres, from the prone, the
                    kneeling and the standing, for five to ten seconds each, and go down when hit. He
                    has to find it, aim and hit it before it goes.
     NIGHT          The same, with no light but the sky.

   THE SHOOT HOUSE. The depot's house, rooms off a corridor and a far room, with figure targets in the
   rooms: most of them armed, some of them not. A man or a pair clears it room by room against the
   clock. Telling one from the other takes a moment — how long depends on how good his eyes are — and
   a man with poor fire discipline, hurried, shoots before he has looked at the hands. What that costs
   is a round in somebody who was not a threat, and it goes on his record.

   The same drill, from the same seed and the same men, is the same drill: that is what lets it be
   recorded when it is run and watched afterwards (personnel.js). */
(function(root){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const baseSetup=P.setup,baseStep=P.step,baseThink=P.thinkUnit,basePerceive=P.perceive,baseHit=P.applyProjectileHit,
 baseResolve=P.resolveObjectives,baseSurrender=P.resolveSurrender,baseAftermath=P.aftermathApplies,
 baseBreakOff=P.checkBreakOff,baseCulminate=P.checkCulmination,baseMelee=P.updateMelee,baseIssue=P.grenadeIssue,
 baseBriefed=P.briefedEnemy;

const DRILL={
 range:{
  firingLine:14,lanes:6,laneGap:10,firstLane:8,
  targetAt:[100,150,200,250,300],
  /* There is no special accuracy on the range. A man on a firing point is not afraid, not moving,
     supported, and shooting at something that does not move: the general model of a deliberate shot
     (experience.js `fireCalm`) gives him his fundamentals, which is what a range measures — and a snap
     shot at a figure that has just come up is a little less deliberate than the fifth round of a
     group, as it is. The same man in a fight shoots like a man in a fight. */
  practices:{
   grouping:{key:'grouping',label:'Grouping at 100 m',range:100,posture:'prone',groups:4,per:5,
    between:[2.6,4.2],rest:10,limit:220,
    note:'Prone at a hundred metres. Four groups of five, taken slowly, measured with a rule.'},
   application:{key:'application',label:'Application of fire',rounds:2,gap:[3,6],limit:260,
    /* [range, posture, seconds up] */
    exposures:[[100,'prone',8],[150,'prone',8],[200,'prone',9],[250,'prone',10],[300,'prone',10],
     [100,'crouch',6],[200,'crouch',8],[150,'stand',6],[100,'stand',5],[250,'crouch',9]],
    note:'Figure targets at a hundred to three hundred metres, from the prone, the kneeling and the standing, up for five to ten seconds and down when hit.'},
   night:{key:'night',label:'Night firing',night:true,rounds:2,gap:[3,6],limit:280,
    exposures:[[100,'prone',9],[150,'prone',9],[200,'prone',10],[100,'crouch',8],[150,'crouch',9],
     [100,'prone',8],[200,'prone',10],[150,'prone',9]],
    note:'The same targets with no light but the sky. Half the course finds out what its groups actually are.'}
  }
 },
 house:{
  limit:300,
  /* Figure targets: how many armed and how many not, and how many at most to a room. */
  threats:[4,6],noshoots:[1,2],perRoom:2,
  /* Telling a threat from a man who is not one: a glance for a good eye close in, longer for a poor
     one, further off or in bad light (seconds). */
  read:{base:.3,eye:.55,acquire:.3,far:.035,farther:.008,dark:1.6},   // far: a second by thirty metres (the house); farther: the rate past thirty (Battle Lane 5.8)
  /* How likely a man is to fire before he has read the figure: worse the poorer his fire discipline
     and the less his composure, and worse still when he is being shot at. */
  haste:{base:.52,discipline:.55,composure:.22,stress:.35,max:.6},
  note:'The depot’s shoot house against the clock: armed figures and unarmed ones in the rooms, cleared room by room.'
 }
};
S.drillModel=DRILL;

/* ---- the range ------------------------------------------------------------------------------------ */

const R     =DRILL.range;
const laneY=(i     )=>R.firstLane+i*R.laneGap;
const RANGE={
 key:'range',label:'Depot rifle range',w:340,h:R.firstLane*2+(R.lanes-1)*R.laneGap,squads:1,men:8,vehicles:0,academy:true,drillGround:true,
 /* Ground for drills only: a strip of firing lanes is not a battlefield, so neither the PLAY screen nor
    the setup form offers it. */
 hidden:true,
 approach:{x:6,y:30},rear:{x:334,y:30},
 note:'Six lanes; firing points at the near end, target lines at a hundred to three hundred metres behind their mantlets, and the butts.',
 build(sim     ,a     ){
  const H=RANGE.h;
  /* The butts: a high bank of sand across the far end that stops everything. */
  a.wall(330,1,330,H-1,{material:'sand',h:5,hp:5000,t:3});
  /* Mantlets: a low bank in front of each target on each line, so a target that is down is hidden and
     a round that falls short goes into the bank. */
  for(const range of R.targetAt)for(let i=0;i<R.lanes;i++)
   a.prop(R.firingLine+range-1.6,laneY(i),.9,2.6,.45,'sand',3000);
  /* The range hut behind the firing point, and a flag pole. */
  const hut=a.building(4,RANGE.h/2,5,6);
  a.wall(1.5,RANGE.h/2-3,6.5,RANGE.h/2-3,{building:hut.id,material:'brick',h:2.6});
  a.wall(1.5,RANGE.h/2+3,6.5,RANGE.h/2+3,{building:hut.id,material:'brick',h:2.6});
  a.wall(1.5,RANGE.h/2-3,1.5,RANGE.h/2+3,{building:hut.id,material:'brick',h:2.6});
  a.wall(6.5,RANGE.h/2-3,6.5,RANGE.h/2+3,{building:hut.id,material:'brick',h:2.6,gaps:[[RANGE.h/2,1.2]]});
  return{sectors:[{name:'FIRING POINT',x:R.firingLine,y:RANGE.h/2}],bases:[R.firingLine,326]};
 }
};
S.drillGrounds={range:RANGE};
/* Registered with the other authored grounds so that a drill's setup is the ordinary setup of one: the
   ground is laid before everything that reads the map (compact-maps.js). */
if(S.compactLayouts)S.compactLayouts.range=RANGE;

/* ---- setting it up ------------------------------------------------------------------------------ */

P.setup=function(){
 baseSetup.call(this);
 this.drill=null;
 const d=S.settings&&S.settings.drill;
 if(!d||S.settings.scenario!=='drill'||this.mode!=='skirmish')return;
 this.applyDrill(d);
};

/* The man as the drill needs him: a unit carrying his own name, skills and temperament. */
function dress(sim     ,u     ,man     ){
 const p=sim.ensurePerson(u);
 if(!p)return;
 p.name=man.name;p.experience=man.experience||'Recruit';p.serviceMonths=man.serviceMonths||0;
 if(man.portraitKey)p.portraitKey=man.portraitKey;
 if(man.skills)p.skills={...p.skills,...man.skills};
 p.skillsAtStart=p.skills?{...p.skills}:null;
 if(man.traits)p.traits={...p.traits,...man.traits};
 p.quirks=[];
 p.training=sim.skillAverage?sim.skillAverage(p):(p.training||.5);
 /* Close Quarters 2: what he knows of rooms, when the drill says (man.cqb: a level such as 'INF', an archetype such as
    'pol12', or {force, years, era, ...}; cqb-know.js P.cqbDress). Drawn from his person key, so the same man every run. */
 if(man.cqb!=null&&sim.cqbDress)sim.cqbDress(u,man.cqb,man.cqbKey||man.portraitKey||null);
}

P.applyDrill=function(spec     ){
 /* The battle lane (battle-lane.js) is a drill of its own, run by its own conducting officer. */
 const kind=spec.kind==='house'?'house':spec.kind==='lane'&&S.drillLane?'lane':'range';
 const ground=kind==='range'?RANGE:kind==='lane'?S.compactLayouts&&S.compactLayouts.lane:(S.compactLayouts&&S.compactLayouts.shoothouse);
 if(!ground)return;
 if(this.compactLayout!==ground.key)this.applyCompactLayout?.(ground);
 this.scenario='drill';
 const practice=kind==='range'?(R.practices[spec.practice]||R.practices.application):null;
 this.drill={id:spec.id||null,kind,practice:practice?practice.key:kind,label:spec.label||(practice?practice.label:kind==='lane'?'The battle lane':'The shoot house'),
  men:{},targets:[],lanes:[],step:0,phase:'READY',since:0,endex:null,done:false,rooms:{},log:[],night:!!(practice&&practice.night)};
 /* The men. Our side's first units become them; everybody else leaves the field. */
 const ours=this.units.filter((u     )=>u.team===0&&!u.vehicle&&!u.zombie);
 const men=(spec.men||[]).slice(0,kind==='range'?R.lanes:kind==='lane'?1:2);
 const used       =[];
 const squad=this.squads.find((q     )=>q.team===0)||{key:'DRILL',team:0};
 men.forEach((man     ,i     )=>{
  const u=ours[i];if(!u)return;
  u.squad=squad.key;
  const role='RIFLE';
  if(u.weapon!==role){u.weapon=role;u.role=role;u.weaponId=null;}
  u.weaponId=null;this.ensureWeapon?.(u);
  if(this.initAmmunition){u.magazines=null;this.initAmmunition(u);this.syncReserve?.(u);}
  u.grenadeLoad=null;u.grenades=undefined;u.flareKit={};
  u.person=null;dress(this,u,man);
  u.drillMan={id:man.id,name:man.name,lane:i,index:i};
  u.morale=1;u.suppression=0;u.path=[];u.goal=null;u.slot=null;u.stanceOrder='auto';u.isCommander=i===0;
  used.push(u);
 });
 /* A copy: the figures are pushed onto the unit list, and must not end up on the list of men. */
 this.units=used.slice();
 this.units.forEach((u     ,i     )=>{u.id=i;});
 for(const u of used)this.drill.men[u.id]={id:u.drillMan.id,name:u.drillMan.name,unit:u.id,lane:u.drillMan.lane,
  shots:0,hits:0,exposures:0,firstShot:[],hitTimes:[],groups:[],paper:[],threats:0,noshoots:0};
 this.squads=[{...squad,key:squad.key,team:0,initial:used.length,index:0,campaignName:kind==='range'?'Range detail':kind==='lane'?'Battle lane':'Shoot house'}];
 this.vehicles=[];this.transports=[];this.tank=this.vehicles[0]||{id:'tank',vehicle:true,x:-100,y:-100,hp:0,alive:false,path:[],w:4.6,d:2.6};
 /* The targets' own "section", which never thinks and never moves: the range's staff, not a section of anybody's. */
 this.squads.push({key:'TARGETS',team:1,type:'ASSAULT',initial:0,index:0,aggression:0,flankSign:1,campaignName:'Targets',staff:true});
 if(kind==='range')this.setupRange(practice,used);
 else if(kind==='lane')this.setupLane(spec,used);
 else this.setupHouse(spec,used);
 this.squads.find((q     )=>q.key==='TARGETS').initial=this.drill.targets.length;
 this.operationLimit=(practice?practice.limit:kind==='lane'?S.drillLane.limit:DRILL.house.limit)+20;
 this.rebuildSpatial();
 this.resetCommandNet?.();
 this.log('DRILL',this.drill.label+': '+used.map(u=>this.drill.men[u.id].name).join(', ')+'.');
};

/* A target is a figure that stands, can be seen and can be hit, and does nothing else: a unit of the
   other side that never thinks, never moves and never fires. Down, it is off the field altogether. */
P.makeDrillTarget=function(x     ,y     ,facing     ,info     ){
 const u=this.newInfantry(1,'RIFLE','TARGETS',{x,y});
 u.drillTarget={...info,up:false,hits:[],upAt:null,downAt:null};
 u.manual=true;u.roe='hold';u.posture=info.posture||'stand';u.angle=facing;u.path=[];
 u.alive=false;u.editorRemoved=true;
 this.drill.targets.push(u.id);
 return u;
};
P.raiseTarget=function(t     ){
 if(!t||!t.drillTarget||t.drillTarget.up)return;
 t.drillTarget.up=true;t.drillTarget.upAt=this.time;t.drillTarget.downAt=null;
 t.alive=true;t.editorRemoved=false;t.dead=false;t.incapacitated=false;t.hp=100;t.path=[];
 if(t.vitals){t.vitals.bleed=0;t.vitals.blood=1;}
 t.wounds=[];
};
P.lowerTarget=function(t     ,why     ){
 if(!t||!t.drillTarget||!t.drillTarget.up)return;
 t.drillTarget.up=false;t.drillTarget.downAt=this.time;t.drillTarget.why=why||'down';
 t.alive=false;t.editorRemoved=true;t.path=[];
 /* Nobody holds a sight picture on a board that has gone down, or keeps watching where it was. */
 for(const u of this.units)if(u.team===0){u.seen=(u.seen||[]).filter((id     )=>id!==t.id);if(u.aimTarget===t.id)u.aimTarget=null;
  if(u.memory&&u.memory.id===t.id)u.memory=null;}
};

P.setupRange=function(practice     ,men     ){
 const d=this.drill;
 men.forEach((u     ,i     )=>{
  const y=laneY(i);
  u.x=R.firingLine;u.y=y;CinderSim.menMoved();u.angle=0;u.manual=true;u.roe='hold';u.posture='prone';
  u.stanceOrder='prone';
  /* Told to engage the figure in front of him at whatever range it comes up (experience.js). */
  u.fireOrder=true;
  const lane     ={i,unit:u.id,y,targets:{}};
  for(const range of R.targetAt){
   const t=this.makeDrillTarget(R.firingLine+range,y,Math.PI,{lane:i,range,kind:'figure',posture:'stand'});
   lane.targets[range]=t.id;
  }
  d.lanes.push(lane);
 });
 d.seq=0;d.phase='READY';d.since=0;d.nextAt=4;
 if(practice.key==='grouping'){d.group=0;d.inGroup=0;}
};

/* ---- the shoot house ------------------------------------------------------------------------------ */

P.setupHouse=function(spec     ,men     ){
 const d=this.drill,H=DRILL.house;
 const b=(this.buildings||[]).find((x     )=>x.rooms&&x.rooms.length);
 d.house=b?b.id:null;
 const r=this.drillRandom();
 const rooms=b?b.rooms.filter((x     )=>x.kind!=='corridor'):[];
 for(const room of rooms)d.rooms[room.id]={id:room.id,kind:room.kind,entered:null};
 const threats=H.threats[0]+Math.floor(r()*(H.threats[1]-H.threats[0]+1));
 const noshoots=H.noshoots[0]+Math.floor(r()*(H.noshoots[1]-H.noshoots[0]+1));
 const kinds=[...Array(threats).fill('threat'),...Array(noshoots).fill('noshoot')];
 for(let i=kinds.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[kinds[i],kinds[j]]=[kinds[j],kinds[i]];}
 const count     ={};
 let placed=0;
 for(const kind of kinds){
  for(let tries=0;tries<40;tries++){
   const room=rooms[Math.floor(r()*rooms.length)];
   if(!room||(count[room.id]||0)>=H.perRoom)continue;
   const x=room.x0+1+r()*(room.x1-room.x0-2),y=room.y0+1+r()*(room.y1-room.y0-2);
   if(this.blocked(x,y,.4))continue;
   if(d.targets.some((id     )=>dist(this.unitById(id),{x,y})<1.8))continue;
   /* Facing the way into the room: at the door he will come through. */
   const door=(b.doors||[]).filter((o     )=>o.rooms&&o.rooms.includes(room.id)).sort((p     ,q     )=>Math.hypot(p.x-x,p.y-y)-Math.hypot(q.x-x,q.y-y))[0];
   /* A shoot house puts its figures where a man coming in will find them — not behind the furniture
      where nobody entering can see them, which is a test of nothing. Seen, head and shoulders, from a
      pace inside one of the room's doors. */
   const inside=door?{x:door.x+Math.sign(room.cx-door.x)*(door.axis==='v'?1:0)+(door.axis==='h'?0:0),
    y:door.y+Math.sign(room.cy-door.y)*(door.axis==='h'?1:0)}:null;
   if(inside&&this.ray({x:inside.x,y:inside.y,z:1.5},{x,y,z:1.3}))continue;
   const facing=door?CinderDMath.atan2(door.y-y,door.x-x):Math.PI;
   const t=this.makeDrillTarget(x,y,facing,{kind,room:room.id,posture:r()<.25?'crouch':'stand'});
   this.raiseTarget(t);
   count[room.id]=(count[room.id]||0)+1;placed++;break;
  }
 }
 /* The man, or the pair, at the start line outside the west door. */
 const start={x:5,y:7};
 men.forEach((u     ,i     )=>{
  u.x=start.x+(i%2)*1.2;u.y=start.y+i*1.1;CinderSim.menMoved();u.angle=0;u.manual=false;u.roe='free';u.posture='stand';
  u.read={};u.hasty={};
 });
 /* On their feet at the start line until the run begins (Close Quarters 5.6): the section's first look at the
    battle came before its task did, and with the house briefed as held it took the men down flat in the sand to
    hold — for the second before it was told to clear it. It waits for the task. */
 if(this.sectionState){const sec=this.sectionState((this.squads.find((q     )=>q.team===0)||{}).key);if(sec)sec.next=Math.max(sec.next||0,1.05);}
 d.phase='RUNNING';d.since=0;d.started=0;
 this.log('DRILL','The shoot house: '+kinds.filter(k=>k==='threat').length+' armed figures and '+kinds.filter(k=>k!=='threat').length+
  ' unarmed in '+Object.keys(d.rooms).length+' rooms. '+(men.length>1?'A pair':'One man')+' against the clock.');
};
/* The drill's own dice, from the operation seed, so that the house is laid out the same way every time
   the same drill is run — and does not move the battle's own dice by drawing from them. */
P.drillRandom=function(){
 /* Mixed first: an LCG started from neighbouring seeds gives nearly the same first draws, and every
    house was laid out alike. */
 let s=((this.operationSeed||1)^0x5d17c0de)>>>0;
 s=Math.imul(s^(s>>>16),2246822519)>>>0;s=Math.imul(s^(s>>>13),3266489917)>>>0;s=(s^(s>>>16))>>>0;
 return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
};

/* The run through the house is not a section attack — a man alone, told to attack, is a base of fire
   with nobody to fire for, and emptied his magazines into the doorway from the start line. It is the
   clearing drill itself (cqc.js): stack at the door, in, the corners, "clear", the next door. On the
   range the men are on their firing points and nobody plans anything for them. The figures are told
   to hold, and cannot do anything else. */
(S.missionHooks??=[]).push(function(           team     ){
 const d=this.drill;
 if(!d||this.result||d.kind==='lane')return null;
 if(team===0&&d.kind==='house'){
  const b=(this.buildings||[]).find((x     )=>x.id===d.house);
  return{type:'CUSTOM',plan(           t     ,free     ,picture     ,tasks     ,why     ){
   for(const q of free)tasks[q.key]=S._newTask('CLEAR',{x:b?b.x:this.sectors[0].x,y:b?b.y:this.sectors[0].y},
    {building:b?b.id:null,reason:'Clearing the shoot house'});
   why.push('The shoot house, room by room');
  }};
 }
 return{type:'CUSTOM',plan(t     ,free     ,picture     ,tasks     ,why     ){why.push(team===0?'On the firing point':'Figures');}};
});
P.briefedEnemy=function(team     ){
 const d=this.drill;
 if(d&&d.kind==='house'&&team===0&&this.sectors[0])
  return this.positionEyes?this.positionEyes(this.sectors[0]):[{x:this.sectors[0].x,y:this.sectors[0].y}];
 return baseBriefed?baseBriefed.call(this,team):[];
};

/* ---- the men and the figures ------------------------------------------------------------------- */

P.thinkUnit=function(u     ){
 const d=this.drill;
 if(!d)return baseThink.call(this,u);
 /* A figure does nothing. */
 if(u.drillTarget){u.path=[];return;}
 /* On the range a man is on his firing point in the position he has been told: he looks and he shoots,
    and nothing moves him. */
 if(d.kind==='range'&&u.drillMan){
  this.perceive(u);
  u.path=[];u.goal=null;u.posture=u.stanceOrder==='auto'?'prone':u.stanceOrder;
  u.intent=u.roe==='hold'?'On the firing point: waiting':'On the firing point';
  return;
 }
 return baseThink.call(this,u);
};

/* What he can see. On the range, his own lane's figure and nothing else. In the house he sees every
   figure he sees — he knows somebody is there, and the room is not clear while he does — and the first
   sight of each starts him reading it: whether it is armed. */
P.perceive=function(u     ){
 basePerceive.call(this,u);
 const d=this.drill;
 if(!d||!u||!u.drillMan)return;
 if(d.kind==='range'){
  const lane=d.lanes[u.drillMan.lane];
  const mine=new Set(lane?Object.values(lane.targets):[]);
  u.seen=(u.seen||[]).filter((id     )=>mine.has(id));
  return;
 }
 const H=DRILL.house,p=this.ensurePerson(u)||{},sk=p.skills||{},tr=p.traits||{};
 for(const id of u.seen||[]){
  const t=this.unitById(id);
  if(!t||!t.drillTarget||u.read[id]!=null)continue;
  /* The first sight of him. How long he takes to read, and whether he waits to. */
  const dark=this.timeOfDay==='night'&&!(this.hasLocalLight&&this.hasLocalLight())?H.read.dark:1;
  u.read[id]=this.time+(H.read.base+H.read.eye*(1-(sk.observation??.5))+H.read.acquire*(1-(sk.acquisition??.5))+
   H.read.far*Math.min(dist(u,t),30)+H.read.farther*Math.max(0,dist(u,t)-30))*dark;
  const haste=clamp(H.haste.base-H.haste.discipline*(sk.discipline??.5)-H.haste.composure*(tr.composure??.5)+
   H.haste.stress*(u.suppression||0),0,H.haste.max);
  u.hasty[id]=this.drillRandom2(u,id)<haste;
 }
 /* A figure he has read as unarmed is no longer a contact: nothing to watch, nothing to keep his head
    turned towards. Left as one, his eyes kept going back to the unarmed man in the first room while he
    was supposed to be clearing the next, and he called rooms clear with armed figures in them. */
 const harmless=(id     )=>{const t=this.unitById(id);return t&&t.drillTarget&&t.drillTarget.kind==='noshoot'&&u.read[id]!=null&&this.time>=u.read[id];};
 if((u.seen||[]).some(harmless))u.seen=u.seen.filter((id     )=>!harmless(id));
 if(u.memory&&u.memory.id!=null&&harmless(u.memory.id))u.memory=null;
};
/* What he will shoot at. A figure he has not yet read is not yet a target — unless he is the kind of
   man who shoots first, on this one; one he has read as unarmed is not a target at all. */
const baseSelect=P.selectTarget;
P.selectTarget=function(u     ,visible     ){
 const d=this.drill;
 if(d&&(d.kind==='house'||d.kind==='lane')&&u&&u.drillMan&&u.read){
  visible=(visible||[]).filter((t     )=>{
   if(!t||!t.drillTarget)return true;
   const read=u.read[t.id]!=null&&this.time>=u.read[t.id];
   if(t.drillTarget.kind==='noshoot')return !read&&!!u.hasty[t.id];
   return read||!!u.hasty[t.id];
  });
  if(!visible.length)return null;
 }
 return baseSelect?baseSelect.call(this,u,visible):visible[0];
};
/* A draw that belongs to one man and one figure, not to the battle's stream. */
P.drillRandom2=function(u     ,id     ){
 let s=(((this.operationSeed||1)*2654435761)^((u.drillMan?.index||0)*97+id*7919))>>>0;
 s=(Math.imul(s^(s>>>15),2246822519))>>>0;s=(Math.imul(s^(s>>>13),3266489917))>>>0;
 return((s^(s>>>16))>>>0)/4294967296;
};

/* A figure hit. On the range it goes down, unless it is the grouping board; in the house an armed
   figure is down and an unarmed one is a round where no round should be. Nobody is wounded. */
P.applyProjectileHit=function(u     ,p     ){
 const d=this.drill;
 if(!d||!u||!u.drillTarget)return baseHit.call(this,u,p);
 const by=this.drill.men[p.owner];
 const T=u.drillTarget;
 if(p.energy)p.energy=Math.min(p.energy,1);
 if(!T.up)return;
 T.hits.push({by:p.owner,at:this.time,x:p.x,y:p.y,z:p.z,region:p.hitRegion||null});
 if(d.kind==='range'){
  if(d.practice==='grouping'){this.paperHit(u,p);return;}
  if(by){by.hits++;by.hitTimes.push(Math.round((this.time-(T.upAt||this.time))*10)/10);}
  T.hitBy=p.owner;
  this.lowerTarget(u,'hit');
  return;
 }
 /* The house. */
 if(by){if(T.kind==='threat')by.threats++;else by.noshoots++;}
 if(T.kind==='noshoot'){
  d.noshootHit=(d.noshootHit||0)+1;
  this.log('DRILL','NO-SHOOT: '+(by?by.name:'a round')+' has put a round into an unarmed figure.');
 }
 this.lowerTarget(u,T.kind==='threat'?'hit':'noshoot');
};

/* ---- the grouping board ---------------------------------------------------------------------------

   Where each round crossed the plane of his target, in centimetres off his point of aim — the paper,
   measured with a rule. A round that hit the figure crossed it where it hit. */
P.paperHit=function(t     ,p     ){
 if(p.paperDone)return;
 p.paperDone=true;
 const man=this.drill.men[p.owner];if(!man)return;
 const T=t.drillTarget,ground=this.heightAt?.(t.x,t.y)||0;
 const aim={y:t.y,z:ground+1.3};
 man.paper.push({dy:Math.round((p.y-aim.y)*1000)/10,dz:Math.round((p.z-aim.z)*1000)/10,group:p.drillGroup??this.drill.group??0});
 man.hits++;
};
P.paperCross=function(){
 const d=this.drill;
 if(!d||d.practice!=='grouping')return;
 for(const p of this.projectiles){
  if(p.paperDone||p.team!==0)continue;
  const man=d.men[p.owner];if(!man)continue;
  const lane=d.lanes[man.lane];if(!lane)continue;
  const t=this.unitById(lane.targets[DRILL.range.practices.grouping.range]);if(!t)continue;
  const px=p.px??p.x,x=p.x;
  if(px<t.x&&x>=t.x){
   const f=(t.x-px)/Math.max(1e-6,x-px);
   const y=(p.py??p.y)+(p.y-(p.py??p.y))*f,z=(p.pz??p.z)+(p.z-(p.pz??p.z))*f;
   this.paperHit(t,{...p,y,z,owner:p.owner});
   p.paperDone=true;
  }
 }
};

/* ---- the conducting officer ---------------------------------------------------------------------- */

P.stepDrill=function(dt     ){
 const d=this.drill;
 if(!d||d.done)return;
 const men=this.units.filter((u     )=>u.drillMan);
 /* Rounds and first shots, from the shots the men actually took. */
 for(const u of men){
  const m=d.men[u.id];
  if(u.shotAt===this.time&&m.lastShot!==this.time){
   m.lastShot=this.time;m.shots++;
   /* The round belongs to the group it was fired in, whenever it arrives. */
   for(const p of this.projectiles)if(p.owner===u.id&&p.drillGroup===undefined)p.drillGroup=d.group||0;
   if(d.kind==='range'&&d.upAt!=null&&m.firstFor!==d.seq){m.firstFor=d.seq;m.firstShot.push(Math.round((this.time-d.upAt)*10)/10);}
   if(d.kind==='range'&&d.practice!=='grouping'){m.roundsThis=(m.roundsThis||0)+1;
    if(m.roundsThis>=(R.practices[d.practice].rounds||2))u.roe='hold';}
   if(d.practice==='grouping'){m.inGroup=(m.inGroup||0)+1;u.roe='hold';
    const g=R.practices.grouping;m.readyAt=this.time+g.between[0]+this.random()*(g.between[1]-g.between[0]);}
  }
 }
 if(d.kind==='range')this.stepRange(dt,men);
 else if(d.kind==='lane')this.stepLane(dt,men);
 else this.stepHouse(dt,men);
};
/* Move 6.1's body: on, ready times read it (locomotion.js). */
const locoOn=()=>!!(S.locomotionModel&&S.locomotionModel.on);
P.stepRange=function(dt     ,men     ){
 const d=this.drill,pr=R.practices[d.practice];
 if(d.practice==='grouping'){
  this.paperCross();
  const g=pr;
  if(d.phase==='READY'){
   if(this.time<d.nextAt)return;
   for(const lane of d.lanes){const t=this.unitById(lane.targets[g.range]);this.raiseTarget(t);}
   for(const u of men){u.stanceOrder=g.posture;u.posture=g.posture;u.roe='hold';d.men[u.id].inGroup=0;d.men[u.id].readyAt=this.time+2;}
   d.phase='GROUP';d.group=0;d.upAt=this.time;
   this.log('DRILL','Grouping: first group of five. Carry on in your own time.');
   return;
  }
  if(d.phase==='GROUP'){
   let all=true;
   for(const u of men){
    const m=d.men[u.id];
    /* Move 6.1: and he is down in the position, read from his body: getting down or up takes the time it takes, and
       a slow man is not fired off his elbows on the way down. */
    if(m.inGroup<g.per){all=false;if(u.roe==='hold'&&this.time>=(m.readyAt||0)&&(!locoOn()||u.posture===g.posture))u.roe='free';}
    else u.roe='hold';
   }
   if(all||this.time-d.upAt>70){
    for(const u of men)u.roe='hold';
    d.group++;
    if(d.group>=g.groups){this.finishDrill('Four groups fired.');return;}
    d.phase='REST';d.nextAt=this.time+g.rest;
    this.log('DRILL','Group '+d.group+' complete. Patch the targets.');
   }
   return;
  }
  if(d.phase==='REST'&&this.time>=d.nextAt){
   for(const u of men){d.men[u.id].inGroup=0;d.men[u.id].readyAt=this.time+1.5;}
   d.phase='GROUP';d.upAt=this.time;
  }
  return;
 }
 /* Application, and at night. One exposure at a time, every lane together. */
 if(d.phase==='READY'||d.phase==='GAP'){
  if(this.time<d.nextAt)return;
  const ex=pr.exposures[d.seq];
  if(!ex){this.finishDrill('All '+pr.exposures.length+' exposures fired.');return;}
  const [range,posture,up]=ex;
  /* Move 6.1: the exposure counts from the target going up, as on a range; getting into the position comes out of it,
     and he fires once he is in it (stepRange, UP). */
  for(const u of men){u.stanceOrder=posture;u.posture=posture;const wait=locoOn()&&u.posture!==posture;u.roe=wait?'hold':'free';d.men[u.id].waitPos=wait;d.men[u.id].roundsThis=0;d.men[u.id].exposures++;}
  for(const lane of d.lanes)this.raiseTarget(this.unitById(lane.targets[range]));
  d.phase='UP';d.upAt=this.time;d.upFor=up;d.range=range;
  return;
 }
 if(d.phase==='UP'){
  if(locoOn())for(const u of men){const m=d.men[u.id];if(m&&m.waitPos&&u.posture===u.stanceOrder){m.waitPos=false;u.roe='free';}}
  const lanesUp=d.lanes.filter((l     )=>this.unitById(l.targets[d.range])?.drillTarget.up).length;
  if(this.time-d.upAt>=d.upFor||!lanesUp){
   for(const lane of d.lanes){const t=this.unitById(lane.targets[d.range]);if(t&&t.drillTarget.up)this.lowerTarget(t,'time');}
   for(const u of men)u.roe='hold';
   d.seq++;d.phase='GAP';d.upAt=null;
   d.nextAt=this.time+pr.gap[0]+this.random()*(pr.gap[1]-pr.gap[0]);
  }
 }
};
P.stepHouse=function(dt     ,men     ){
 const d=this.drill;
 const b=(this.buildings||[]).find((x     )=>x.id===d.house);
 /* Which rooms have been entered, and when. */
 if(b)for(const room of b.rooms||[]){
  const rec=d.rooms[room.id];if(!rec||rec.entered!=null)continue;
  if(men.some((u     )=>u.alive&&u.x>room.x0+.3&&u.x<room.x1-.3&&u.y>room.y0+.3&&u.y<room.y1-.3))rec.entered=Math.round(this.time*10)/10;
 }
 const up=d.targets.map((id     )=>this.unitById(id)).filter((t     )=>t&&t.drillTarget.up&&t.drillTarget.kind==='threat');
 if(!up.length){this.finishDrill('House clear.');return;}
 /* Or he says it is: the clearing drill has been through every room and called it clear. If an armed
    figure is still standing, he walked past it — which is what the drill is there to find out. */
 const sec=this.sectionAI&&this.sectionAI[men[0]?.squad];
 if(sec&&sec.cqc&&sec.cqc.done&&!sec.cqc.failed){
  d.saidClearAt??=this.time;
  if(this.time-d.saidClearAt>3)this.finishDrill('Called clear with '+up.length+' armed figure'+(up.length===1?'':'s')+' still standing.');
 }
};
P.finishDrill=function(why     ){
 const d=this.drill;
 if(d.done)return;
 d.done=true;d.endex=why;d.duration=Math.round(this.time*10)/10;
 for(const u of this.units)if(u.drillMan)u.roe='hold';
 if(d.kind==='house'){
  for(const id of d.targets){const t=this.unitById(id);if(t&&t.drillTarget.kind==='threat'&&t.drillTarget.up)d.missed=(d.missed||0)+1;}
 }
 this.result='ENDEX';
 this.endReason=why;
 this.log('ENDEX',why);
};

/* ---- the rest of the battle, which a drill does not have ----------------------------------------- */

P.step=function(dt     ){
 baseStep.call(this,dt);
 if(!this.drill||this.result)return;
 /* Figures do not move, bleed or wander off, and a man on the range does not leave his point. */
 for(const id of this.drill.targets){const t=this.unitById(id);if(t){t.path=[];t.goal=null;}}
 this.stepDrill(dt);
};
P.resolveObjectives=function(dt     ){
 if(!this.drill)return baseResolve.call(this,dt);
 if(this.result)return;
 if(this.time>=this.operationLimit)this.finishDrill(this.drill.kind==='house'?'Time. The house is not clear.':this.drill.kind==='lane'?'Time. The lane is not finished.':'Time.');
};
if(baseSurrender)P.resolveSurrender=function(){if(this.drill)return;return baseSurrender.call(this);};
/* Nobody weighs his strength against a range's: the commander's appreciations — "Red is at half our
   strength: break off the attack" — and his changes of stance are not about paper figures. The planner
   itself still runs (the shoot house's clearing drill comes from it); only the posture it reads is held. */
const basePosture=P.updatePosture,baseStance=P.stepCommanderStance;
if(basePosture)P.updatePosture=function(){if(this.drill){this.forcePosture=['NORMAL','NORMAL'];return;}return basePosture.call(this);};
if(baseStance)P.stepCommanderStance=function(){if(this.drill)return;return baseStance.call(this);};
if(baseAftermath)P.aftermathApplies=function(){return this.drill?false:baseAftermath.call(this);};
if(baseBreakOff)P.checkBreakOff=function(){if(this.drill)return;return baseBreakOff.call(this);};
if(baseCulminate)P.checkCulmination=function(){if(this.drill)return;return baseCulminate.call(this);};
if(baseMelee)P.updateMelee=function(dt     ){if(this.drill)return;return baseMelee.call(this,dt);};
if(baseIssue)P.grenadeIssue=function(u     ){const load=baseIssue.call(this,u);if(this.drill){for(const k in load)load[k]=0;}return load;};

/* ---- what the conducting officer writes down ----------------------------------------------------- */

/* A group's size: the widest spread between any two rounds of it, in centimetres. */
function extremeSpread(points     ){
 let best=0;
 for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++)
  best=Math.max(best,Math.hypot(points[i].dy-points[j].dy,points[i].dz-points[j].dz));
 return Math.round(best*10)/10;
}
P.drillOutcome=function(){
 const d=this.drill;if(!d)return null;
 const men=Object.values     (d.men).map(m=>{
  const out     ={id:m.id,name:m.name,lane:m.lane,shots:m.shots};
  if(d.kind==='range'&&d.practice==='grouping'){
   const groups=[];
   for(let g=0;g<R.practices.grouping.groups;g++){
    const pts=m.paper.filter((p     )=>p.group===g);
    if(pts.length>=2)groups.push({n:pts.length,size:extremeSpread(pts),
     mpi:{dy:Math.round(pts.reduce((s     ,p     )=>s+p.dy,0)/pts.length),dz:Math.round(pts.reduce((s     ,p     )=>s+p.dz,0)/pts.length)}});
   }
   out.groups=groups;
   out.best=groups.length?Math.min(...groups.map(g=>g.size)):null;
   out.mean=groups.length?Math.round(groups.reduce((s,g)=>s+g.size,0)/groups.length*10)/10:null;
   out.onBoard=m.paper.filter((p     )=>Math.abs(p.dy)<50&&Math.abs(p.dz)<50).length;
   out.paper=m.paper.slice(0,40);
  }else if(d.kind==='range'){
   out.exposures=m.exposures;out.hits=m.hits;
   out.firstShot=m.firstShot.length?Math.round(m.firstShot.reduce((s     ,v     )=>s+v,0)/m.firstShot.length*10)/10:null;
   out.hitTime=m.hitTimes.length?Math.round(m.hitTimes.reduce((s     ,v     )=>s+v,0)/m.hitTimes.length*10)/10:null;
  }else{
   out.threats=m.threats;out.noshoots=m.noshoots;
  }
  return out;
 });
 const res     ={kind:d.kind,practice:d.practice,label:d.label,duration:d.duration??Math.round(this.time),reason:d.endex,men,night:d.night};
 if(d.kind==='house'){
  const all=d.targets.map((id     )=>this.unitById(id)).filter(Boolean);
  res.threats=all.filter((t     )=>t.drillTarget.kind==='threat').length;
  res.noshoots=all.filter((t     )=>t.drillTarget.kind==='noshoot').length;
  res.cleared=!all.some((t     )=>t.drillTarget.kind==='threat'&&t.drillTarget.up);
  res.noshootHit=d.noshootHit||0;
  res.rooms=Object.values     (d.rooms).map(r=>({id:r.id,kind:r.kind,entered:r.entered}));
 }
 return res;
};
})(typeof globalThis!=='undefined'?globalThis:this);
