/* GENERATED from src/battle-scale.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Theatre 5.0 — battles at every size: a handful of men, or a battalion's worth.

   The battle was built for two companies. The generator made the same number of sections a side, never
   more than twelve; a campaign that wanted to send three sections at an outpost held by one still built a
   company a side and emptied what it did not use; and a fight of three hundred men ran at a third of real
   time, because the simulation steps sixty times a second whatever is on the field.

   Three things here, all of them plumbing:

     THE STEP. A battle with more than two hundred men on the field steps thirty times a second instead of
     sixty. Everything a man decides is already timed in seconds (he thinks every third of a second or so,
     whatever the step), so what halves is the cost of moving, flying and bleeding, not how often anybody
     looks or decides; the tests and the benchmarks have always run the simulation at thirty. The choice is
     made once, when the battle is set up, from how many men are in it, so a battle replays the way it was
     fought.

     SECTIONS ON DEMAND. `addSections(team, n, at, opts)` raises whole sections of a side's own army — its
     templates, its weapons, its kit, its names — at a place, for a battle that wants more of one side than
     of the other: a defence in depth with its reserve behind it, an offensive coming in waves, an outpost of
     one section in front of a position.

     THE TWELVE. The generator's ceiling on sections a side is now thirty-two, which is what a battalion
     battle needs from it; nothing asks for more than it did before unless it is one. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const baseSetup=P.setup;

const SCALE     ={
 big:200,                  // men on the field above which the battle steps at thirty
 bigStep:1/30,step:1/60,
 templates:{
  ASSAULT:['RIFLE','RIFLE','MG','AT','MEDIC','RIFLE','RIFLE'],
  SUPPORT:['MG','MG','RIFLE','MARKSMAN','MEDIC','AT'],
  RECON:['SCOUT','SCOUT','MARKSMAN','RIFLE','MEDIC','AT'],
  PIONEER:['ENGINEER','ENGINEER','RIFLE','MG','MEDIC','AT']
 },
 mix:[['ASSAULT',.55],['SUPPORT',.25],['PIONEER',.1],['RECON',.1]]
};
S.battleScale=SCALE;

/* Men on the field, of both sides: not the unmanned slots, not the men held off it. */
P.menOnField=function(){
 let n=0;
 for(const u of this.units)if(!u.zombie&&!u.editorRemoved&&!u.vehicle)n++;
 return n;
};
/* What the step is chosen from: the men, and the infected in a town full of them (outbreak.js) — two hundred of them
   moving, sensing and fighting cost what two hundred men do. */
P.bodiesOnField=function(){
 let n=0;
 for(const u of this.units)if(!u.editorRemoved&&!u.vehicle&&(u.alive||!u.zombie))n++;
 /* Stage 2: the infected that are rows of the store (z-store.js), on their feet, as the units were counted */
 if(this.Z&&this.Z.open)n+=this.Z.count();
 return n;
};
P.setup=function(){
 baseSetup.call(this);
 /* The step the page runs this battle at (game.js reads it). A battalion's set piece (campaign-tasks.js) is
    stepped at thirty whatever is on the field at the start: its second wave and its reserve come later. */
 this.stepSeconds=this.bigBattle||this.bodiesOnField()>SCALE.big?SCALE.bigStep:SCALE.step;
 this._stepCheckAt=this.time+ADAPT.every;
};

/* Living 1 (B; precinct.md §2.4): the step follows the load. It was chosen once, from what was on the field at the
   start; a town that fills with the infected after the first shots, or a siege of six that becomes three hundred,
   went on at sixty. Now, at most once every ten seconds of the battle: above two hundred bodies it steps at thirty,
   and back at sixty only below a hundred and fifty (the gap keeps it from going back and forth). A battalion's set
   piece stays at thirty. The page reads stepSeconds between steps (game.js), so the change falls between steps, on
   the battle's own clock: the same for a seed every time. S.adaptiveStepModel.on is the switch. */
const ADAPT={on:true,every:10,back:150};
S.adaptiveStepModel=ADAPT;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('adaptiveStepModel'))L.push('adaptiveStepModel');}
const baseStep=P.step;
P.step=function(dt     ){
 const r=baseStep.call(this,dt);
 if(ADAPT.on&&!this.bigBattle&&this.time>=(this._stepCheckAt??0)){
  this._stepCheckAt=this.time+ADAPT.every;
  const n=this.bodiesOnField();
  if(n>SCALE.big)this.stepSeconds=SCALE.bigStep;
  else if(n<ADAPT.back)this.stepSeconds=SCALE.step;
 }
 return r;
};

/* Whole sections of a side's army, at a place: `n` of them, each laid out in a loose file round its point,
   facing `face` if given. Returns the sections made. */
P.addSections=function(team     ,n     ,at     ,opts     ){
 opts=opts||{};
 const made=[];
 const pick=(k     )=>{let r=this.random(),acc     =0;for(const [t,w] of SCALE.mix){acc+=w;if(r<=acc)return t;}return'ASSAULT';};
 const prefix=opts.prefix||(team?'RED':'BLUE');
 const base=this.squads.filter((q     )=>q.team===team).length;
 for(let i=0;i<n;i++){
  const type=opts.type||pick(i);
  const roles=SCALE.templates[type].slice(0,opts.size||SCALE.templates[type].length);
  const key=opts.keys&&opts.keys[i]||prefix+' '+(base+i+1)+(opts.suffix?' '+opts.suffix:'');
  const spread=opts.spread||18;
  const centre=Array.isArray(at)?at[i%at.length]:{x:at.x+(n>1?((i/(n-1))-.5)*spread*2:0),y:at.y+(this.random()-.5)*spread*.6};
  const q     ={key,team,type,initial:roles.length,index:base+i,aggression:opts.aggression||(.8+this.random()*.4),flankSign:this.random()<.5?-1:1};
  if(opts.campaignName)q.campaignName=opts.campaignName+(n>1?' '+(i+1):'');
  this.squads.push(q);
  const men       =[];
  roles.forEach((role     ,j     )=>{
   let p={x:clamp(centre.x+(j%3-1)*1.7+(this.random()-.5)*.6,4,this.map.w-4),y:clamp(centre.y+(Math.floor(j/3)-1)*1.7+(this.random()-.5)*.6,4,this.map.h-4)};
   if(this.standable)p=this.standable(p,.32);
   const u=this.newInfantry(team,role,key,p);
   u.role=role;u.squadType=type;u.cooldown=1+this.random()*2;u.think=this.random()*.6;
   if(opts.face)u.angle=CinderDMath.atan2(opts.face.y-u.y,opts.face.x-u.x);
   if(opts.posture)u.posture=opts.posture;
   if(opts.intent)u.intent=opts.intent;
   men.push(u);
  });
  made.push({squad:q,men});
 }
 return made;
};

/* Sections a side has on the field, with their men. */
P.sectionsOf=function(team     ){
 const out=[];
 for(const q of this.squads){
  if(q.team!==team)continue;
  const men=this.units.filter((u     )=>u.squad===q.key&&!u.editorRemoved&&!u.zombie);
  if(men.length)out.push({squad:q,men});
 }
 return out;
};
})();
