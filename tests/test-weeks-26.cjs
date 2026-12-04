/* Depth 2.6 — the campaign's weeks, and the night they are fought in.

   Reconnaissance, raid and deception weeks; a staff estimate that learns from what operations
   actually cost; men who get tired; and the night drills that decide whether a patrol comes back — the
   flare drill, aiming in the dark, a muzzle flash giving a man away, hands full with a casualty.
   Shape and direction, not golden numbers. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
const S=CinderSim.Simulation,C=CinderCampaign,{dist}=CinderSim,W=C.weeksModel;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
function battle(c,seed){
 const settings=C.operationSettings(c);
 S.settings={...settings,environment:settings.biome,fires:'off',campaignState:c,scenario:'none',compactLayout:''};
 return new S(seed||((c.seed+c.operation*7919)>>>0));
}
const run=(s,seconds,until)=>{for(let i=0;i<seconds*30&&!s.result;i++){s.step(1/30);if(until&&until())return true;}return false;};
function special(kind,seed){
 const c=C.newCampaign({seed,strength:64});
 c.drones=0;   // what the patrol, the raid and the deception do themselves; drones over them are Factions 4.3's
 assert.equal(C.setOperationKind(c,kind),null,'a '+kind+' could not be ordered');
 const s=battle(c);s.reinsDefault='auto';
 return{c,s};
}
function field(seed,extra){
 S.settings={aiProfile:'tactical',timeOfDay:'night',weather:'CLEAR',lighting:'natural',environment:'barren',
  squads:3,scenario:'none',compactLayout:'',mapSize:360,armour:'none',transport:'none',fireSupport:'none',fires:'off',...extra};
 const s=new S(seed);
 s.objects=[];s.buildings=[];s.zones=[];s.relief=[];s.rebuildSpatial();
 return s;
}

/* ---- the week card ------------------------------------------------------------------------------ */

test('The week has more verbs than attack and hold: reconnoitre, raid and deceive, before holding',()=>{
 const c=C.newCampaign({seed:3,strength:64});
 const kinds=C.weekChoices(c).map(x=>x.kind);
 for(const k of ['recon','raid','deceive'])assert(kinds.includes(k),'no '+k+' on the week card: '+kinds.join(','));
 const hold=kinds.indexOf('hold');
 if(hold>=0)assert(kinds.indexOf('recon')<hold,'holding comes before the patrol');
 /* The patrol is the best four at moving and looking. */
 const patrol=C.reconPatrol(c);
 assert.equal(patrol.length,W.recon.men);
});

/* ---- reconnaissance ---------------------------------------------------------------------------- */

test('A patrol goes out alone, at night, against a garrison asleep in its holes with a sentry awake in each section',()=>{
 const {c,s}=special('recon',11);
 const ours=s.units.filter(u=>u.team===0&&u.alive&&!u.editorRemoved);
 assert.equal(ours.length,W.recon.men,'the whole company went on the patrol');
 assert.equal(s.timeOfDay,'night');
 for(const q of s.squads.filter(x=>x.team===1)){
  const men=s.units.filter(u=>u.squad===q.key&&u.alive&&!u.editorRemoved);
  if(!men.length)continue;
  assert.equal(men.filter(u=>!u.resting).length,1,q.key+' has '+men.filter(u=>!u.resting).length+' men awake');
 }
 /* It starts out of a sentry's hearing, on our side, with their positions on theirs. */
 const P0=s.patrol;
 const start=Math.min(...ours.map(u=>dist(u,P0.objective)));
 assert(start>=Math.min(W.recon.standoff+60,s.map.w*.4),'the patrol starts '+start.toFixed(0)+' m from the position');
 for(const p of s.opPositions(s.campaignOp))assert(Math.abs(p.x-s.bases[0])>=s.map.w*.4,'a position of theirs is on our side of the ground');
 assert(ours.every(u=>u.roeOrder==='hold'),'the patrol is free to fire before it is found');
});

test('The patrol comes back with a count, and the staff plan the next attack on it',()=>{
 /* A patrol that is found can be lost — one in six of them is, old dice or new (Minds 5.2 measured both) — and on
    this seed it now is. What is tested is what a patrol that comes back brings: the first of these seeds whose
    patrol does. */
 let c,s,out;
 for(const seed of [11,12,13,14]){
  ({c,s}=special('recon',seed));
  run(s,W.recon.limit+5);
  assert(s.result,'the patrol never finished');
  out=s.campaignOutcome();
  if(out.recon&&out.recon.returned>0)break;
 }
 assert.equal(out.result,'HOLD','a patrol moved the front');
 assert.equal(out.kind,'recon');
 assert(out.recon.returned>0,'nobody came back');
 assert(out.recon.seen>0||out.recon.works>0,'it came back with nothing');
 assert(out.recon.estimate>=out.recon.seen,'the estimate is less than the men counted');
 const front=c.front,key=c.theatre.objective;
 C.applyOutcome(c,out);
 assert.equal(c.front,front,'the front moved');
 const rec=c.opfor.known[key];
 assert(rec&&rec.by==='patrol','the count is not on the staff picture of '+key);
 assert.equal(rec.garrison,out.recon.estimate);
});

/* ---- the raid ----------------------------------------------------------------------------------- */

test('A raid found far out comes back; found close, it charges; in position unseen, it waits for its box',()=>{
 const {s}=special('raid',33);
 const P0=s.patrol,obj=P0.objective;
 assert(P0.outpost,'no outpost to raid');
 const ours=s.units.filter(u=>u.team===0&&u.alive&&!u.editorRemoved);
 assert(Math.min(...ours.map(u=>dist(u,obj)))>=Math.min(W.raid.startBack*.8,s.map.w*.35),'the raid starts inside their hearing');
 const put=d=>{const to=Math.sign(s.bases[0]-obj.x)||1;ours.forEach((u,i)=>{const p=s.standable({x:obj.x+to*(d+(i%3)),y:obj.y+(i%5-2)*2});Object.assign(u,{x:p.x,y:p.y,path:[]});});s.rebuildSpatial();};
 /* Found at sixty metres: off. */
 put(60);s.raiseAlarm('test');s.resolveObjectives(1/30);
 assert.equal(P0.phase,'exfil');assert(P0.aborted,'a raid found sixty metres out went in');
 /* Found at twenty: in, at the run. */
 const {s:s2}=special('raid',33);
 const Q=s2.patrol,obj2=Q.objective,ours2=s2.units.filter(u=>u.team===0&&u.alive&&!u.editorRemoved);
 const to=Math.sign(s2.bases[0]-obj2.x)||1;
 ours2.forEach((u,i)=>{const p=s2.standable({x:obj2.x+to*(20+(i%3)),y:obj2.y+(i%5-2)*2});Object.assign(u,{x:p.x,y:p.y,path:[]});});
 s2.rebuildSpatial();s2.raiseAlarm('test');s2.resolveObjectives(1/30);
 assert.equal(Q.phase,'assault');assert(Q.charge,'a raid found at twenty metres did not charge');
 /* Unseen at the assault position: it lies still for the box, and goes when it lands. */
 const {s:s3}=special('raid',33);
 const R=s3.patrol;
 for(const u of s3.units)if(u.team===1)u.resting=true;
 const mine=s3.units.filter(u=>u.team===0&&u.alive&&!u.editorRemoved);
 mine.forEach((u,i)=>{const at=i<mine.length/2?R.from:R.support;const p=s3.standable({x:at.x+(i%3)-1,y:at.y+(i%4)-1.5});Object.assign(u,{x:p.x,y:p.y,path:[]});});
 s3.rebuildSpatial();
 s3.resolveObjectives(1/30);
 if(R.boxId!=null){
  assert.equal(R.phase,'infiltrate','the raid went before its box');
  run(s3,90,()=>R.phase!=='infiltrate');
  assert.equal(R.phase,'assault','the raid never went in');
  const m=s3.missionById(R.boxId);
  assert(m&&(m.state==='EFFECT'||m.state==='COMPLETE'),'the raid went in before the box came down');
 }else assert.equal(R.phase,'assault','with no box to wait for, the raid did not go');
 assert(R.charge,'a raid going in on its zero hour did not charge');
});

test('Men caught in their holes put their hands up, and the raid walks them home to its own edge',()=>{
 const {s}=special('raid',77);
 const P0=s.patrol,obj=P0.objective;
 run(s,2);
 /* Everybody else off: one of theirs asleep, two of ours standing over him. */
 const sleeper=s.units.find(u=>u.team===1&&u.squad===P0.outpost.key&&u.resting&&u.alive);
 assert(sleeper,'nobody asleep at the outpost');
 for(const u of s.units)if(u.team===1&&u!==sleeper){u.alive=false;u.editorRemoved=true;}
 const person=s.ensurePerson(sleeper);person.traits={...person.traits,composure:.3,discipline:.3};
 const ours=s.units.filter(u=>u.team===0&&u.alive&&!u.editorRemoved);
 ours.forEach((u,i)=>{const p=s.standable({x:sleeper.x+(i<2?3+i:30+i),y:sleeper.y+(i<2?0:(i%5-2)*2)});Object.assign(u,{x:p.x,y:p.y,path:[]});});
 s.rebuildSpatial();
 P0.phase='assault';P0.since=s.time;
 s.raidSurprise();
 assert(sleeper.pw,'a man woken with two rifles over him fought: '+sleeper.intent);
 const cage=s.prisonerCage(0);
 assert(s.offTheField(cage,0),'the raid\'s prisoners are taken to a cage on the field, not to its own edge');
 run(s,260,()=>P0.prisoners>0);
 assert(P0.prisoners>=1,'the prisoner never got home: '+sleeper.pw.state+', '+sleeper.intent);
});

/* ---- deception, the estimate, fatigue ------------------------------------------------------------ */

test('Deception makes a blind staff look the wrong way; a staff with a good picture sees through it',()=>{
 const rate=intel=>{
  let through=0;
  for(let seed=1;seed<=30;seed++){
   const c=C.newCampaign({seed,strength:64});
   const decoy=C.weekChoices(c).find(x=>x.kind==='deceive').decoys[0].key;
   C.opforOf(c).intel=intel;
   const r=C.deceive(c,decoy);assert(typeof r!=='string',r);
   assert(c.deception&&!c.deception.pending,'the deception was never judged');
   if(c.deception.seenThrough)through++;
   else assert.equal(C.opforOf(c).expects,decoy,'a staff that believed it is not looking at the decoy');
   /* And not twice running: they would see through a second one at once. */
   assert.equal(typeof C.deceive(c,decoy),'string');
  }
  return through;
 };
 const sharp=rate(.9),blind=rate(.1);
 assert(sharp>blind,'a sharp staff saw through '+sharp+' of 30 and a blind one '+blind);
 assert(blind<10,'a blind staff saw through '+blind+' of 30');
});

test('The staff\'s estimate learns: a staff that keeps under-calling casualties corrects for it, and says so',()=>{
 const c=C.newCampaign({seed:8,strength:64});
 const plain=C.operationEstimate(c,'attack');
 c.estimates={history:[1,2,3].map(i=>({op:i,kind:'attack',predicted:2,actual:7})),pending:null};
 const low=C.estimateBias(c,'attack');
 assert(low.factor>1.5,'three operations at three times the estimate moved it by '+low.factor.toFixed(2));
 const e=C.operationEstimate(c,'attack');
 assert(e.losses[1]>plain.losses[1],'the corrected estimate is no higher');
 assert.match(C.estimateNote(c,'attack'),/low/);
 c.estimates.history=[1,2,3].map(i=>({op:i,kind:'attack',predicted:8,actual:2}));
 assert(C.estimateBias(c,'attack').factor<.8);
 assert.match(C.estimateNote(c,'attack'),/high/);
});

test('Men who fight week after week get tired, rest brings them back, and a tired man is slower and shorter-fused',()=>{
 const c=C.newCampaign({seed:9,strength:64});
 const went=C.available(c).slice(0,10);
 C.applyOutcome(c,{result:'HOLD',kind:'attack',duration:1200,soldiers:went.map(s=>({id:s.id,state:'FIT'}))});
 for(const s of went)assert(s.fatigue>=W.fatigue.fight,'a man who fought is not tired');
 const before=went[0].fatigue;
 C.holdLine(c);
 assert(went[0].fatigue<before,'a week holding the line did not rest him');
 assert.equal(C.fatigueWord(0),'fresh');
 for(const s of c.roster)s.fatigue=.8;
 assert.equal(C.fatigueWord(C.companyFatigue(c)),'exhausted');
 const s=battle(c);
 const men=s.units.filter(u=>u.team===0&&u.campaignId!=null&&u.alive);
 assert(men.length&&men.every(u=>u.fatigue>=.5&&u.morale<1),'the battle does not know they are tired');
});

/* ---- the night ----------------------------------------------------------------------------------- */

test('The flare drill: under one of their flares a man on the move goes flat and still, and moves on after it',()=>{
 const s=field(4242);
 const u=s.units.find(v=>v.team===0&&v.weapon==='RIFLE'),e=s.units.find(v=>v.team===1&&v.weapon==='RIFLE');
 Object.assign(u,{x:60,y:60,posture:'stand'});Object.assign(e,{x:180,y:60});
 u.path=s.pathTo(u,{x:120,y:60});
 const route=u.path;
 assert(route.length,'no route');
 assert(!s.flareDrill(u),'a man froze with no flare up');
 const f=s.fireFlare(e,{x:u.x,y:u.y},'HAND');
 for(let t=0;t<10&&!f.burning;t+=.5){s.time+=.5;s.stepFlares(.5);}
 /* A candle takes a moment to come up to full brightness (flares.js). */
 for(let t=0;t<1;t+=.25){s.time+=.25;s.stepFlares(.25);}
 assert(f.burning&&s.enemyLightOn(u)>=S.flareModel.lit,'the flare never lit him');
 assert(s.flareDrill(u),'lit by their flare, he kept walking');
 assert.equal(u.posture,'prone');assert.equal(u.path.length,0);
 /* His own side's flare over him is not a reason to stop. */
 const v=s.units.find(x=>x.team===1&&x!==e);
 v.path=s.pathTo(v,{x:v.x+20,y:v.y});
 Object.assign(v,{x:u.x+5,y:u.y});
 assert(!s.flareDrill(v)||s.enemyLightOn(v)>=S.flareModel.lit,'a man froze under his own side\'s flare');
 /* Nobody lies still for ever. */
 s.time+=S.flareModel.freezeFor+1;s.stepFlares(.1);
 assert(!s.flareDrill(u),'still lying there after '+(S.flareModel.freezeFor+1)+' s');
 assert(u.path.length,'he did not take his route up again');
});

test('In the dark a rifleman\'s fire is wider; under a flare it closes up; a night sight gives him the day back',()=>{
 const s=field(4242);
 const u=s.units.find(v=>v.team===0&&v.weapon==='RIFLE'),e=s.units.find(v=>v.team===1&&v.weapon==='RIFLE');
 u.nightSight=false;   // his own eyes to start with: the night sight is given him below (Factions 4.3 issues goggles)
 Object.assign(e,{x:u.x+100,y:u.y});u.memory={x:e.x,y:e.y,time:s.time,id:e.id,source:'sight'};u.aimTarget=e.id;
 const at=tod=>{const was=s.timeOfDay;s.timeOfDay=tod;const v=s.weaponSpec(u).spread;s.timeOfDay=was;return v;};
 const day=at('day'),night=at('night');
 assert(night>day*1.5,'at night '+night.toFixed(2)+' against '+day.toFixed(2)+' by day');
 const f=s.fireFlare(null,{x:e.x,y:e.y},'MORTAR');
 for(let t=0;t<40&&!f.burning;t+=.5){s.time+=.5;s.stepFlares(.5);}
 /* Measured again now: a man settles as the seconds pass, and his day's figure with him. */
 const lit=at('night'),day2=at('day');
 assert(lit<night&&lit>day2,'under a flare '+lit.toFixed(2)+' (day now '+day2.toFixed(2)+')');
 assert(lit/day2<night/day,'the flare did not close his fire up: '+(lit/day2).toFixed(2)+' of day, against '+(night/day).toFixed(2)+' in the dark');
 u.nightSight=true;
 assert.equal(at('night'),at('day'));
});

test('In the dark a man lying still is a shape nobody sees at seventy metres; firing, his muzzle flash gives him away',()=>{
 const s=field(4242);
 const obs=s.units.find(v=>v.team===0&&v.weapon==='RIFLE'),e=s.units.find(v=>v.team===1&&v.weapon==='RIFLE');
 for(const u of s.units)if(u!==obs&&u!==e){u.alive=false;u.editorRemoved=true;}
 Object.assign(obs,{x:60,y:60,posture:'stand',path:[],nightSight:false});Object.assign(e,{x:130,y:60,posture:'prone',path:[]});   // the naked eye (Factions 4.3 issues goggles)
 assert(s.sight(obs,e),'no line of sight');
 const look=seconds=>{for(let t=0;t<seconds;t+=.4){s.time+=.4;s.perceive(obs);if(obs.seen.includes(e.id))return true;}return false;};
 assert(!look(10),'a man lying still in the dark was seen at 70 m');
 e.shotAt=s.time;
 assert(look(2.8),'a man firing at night was not seen by his flash');
});

test('Hands full: a man carrying a casualty does not fire his rifle',()=>{
 const s=field(4242,{timeOfDay:'day'});
 const [u,w]=s.units.filter(v=>v.team===0&&!v.vehicle);
 const e=s.units.find(v=>v.team===1&&v.weapon==='RIFLE');
 Object.assign(u,{x:60,y:60,path:[],posture:'stand'});Object.assign(e,{x:120,y:60,path:[],posture:'stand'});
 s.rebuildSpatial();
 /* Long enough on the trigger for any sight picture to be taken. */
 const fire=()=>{const before=s.projectiles.length;for(let i=0;i<80;i++){s.time+=.1;u.cooldown=0;u.rounds=30;u.suppression=0;u.seen=[e.id];s.shoot(u,e);}return s.projectiles.length-before;};
 u.dragging=w.id;w.draggedBy=u.id;
 assert.equal(fire(),0,'he fired with a man across his shoulders');
 u.dragging=null;w.draggedBy=null;
 assert(fire()>0,'with his hands free he still did not fire');
});

console.log(n+' weeks checks passed');
