/* Compact maps and the three reduced scenarios. */
const assert=require('node:assert/strict');
for(const f of ['sim','tactics','operations','wounds','ballistics','battlefield','modes','sandbox','weapons','people','zombies','armor','vehicles','medical','environment','combat-options','fieldcraft','ai-net','ai-picture','ai-section','ai-company','ai-soldier','ai-orders','ai-vehicles','reinforcements','trucks','experience','comms','fire-support','ammunition','arsenal','melee','compact-maps','mode-uplink','mode-house','mode-duel'])require('../game/'+f+'.js');
const S=CinderSim.Simulation,{dist}=CinderSim;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
function run(s,seconds){for(let i=0;i<Math.ceil(seconds*30)&&!s.result;i++)s.step(1/30);return s;}

/* ---- compact maps -------------------------------------------------------------------------- */

test('Every compact layout builds a map of its stated size with a real interior',()=>{
 for(const key of Object.keys(S.compactLayouts)){
  const layout=S.compactLayouts[key];
  S.settings={squads:4,mapSize:180,mode:'skirmish',compactLayout:key};
  const s=new S(741);
  assert.equal(s.compactLayout,key);
  assert.deepEqual(s.map,{w:layout.w,h:layout.h});
  assert(s.objects.length>20,key+' has too little geometry: '+s.objects.length);
  assert(s.buildings.length>=1,key+' has no building');
  assert(s.sectors.length===3,key+' should have three objectives');
  for(const sector of s.sectors)
   assert(sector.x>0&&sector.x<layout.w&&sector.y>0&&sector.y<layout.h,key+' sector is off the map');
 }
});

test('A small map is a small force, deployed on clear ground',()=>{
 for(const key of Object.keys(S.compactLayouts)){
  const layout=S.compactLayouts[key];
  S.settings={squads:6,mapSize:180,mode:'skirmish',compactLayout:key};
  const s=new S(741);
  assert(s.squads.length<=layout.squads*2,key+' kept too many sections');
  assert(s.units.length<=layout.squads*layout.men*2,key+' kept too many men');
  const stuck=s.units.filter(u=>s.blocked(u.x,u.y,.35)).length;
  assert(stuck===0,key+' spawned '+stuck+' men inside geometry');
  assert(s.units.every(u=>u.x>0&&u.x<layout.w&&u.y>0&&u.y<layout.h),key+' deployed somebody off the map');
 }
});

test('Doorways are real gaps a man can walk through',()=>{
 S.settings={squads:4,mapSize:180,mode:'skirmish',compactLayout:'tenement'};
 const s=new S(741);
 const building=s.buildings[0];
 const layout=s.buildingLayout(building);
 assert(layout.entrances.length>0,'the block must be enterable');
 assert(layout.positions.length>1,'and have interior positions to hold');
 // And the inside is genuinely broken up: a line down the length is blocked somewhere.
 const across=s.sight({x:building.x-building.w/2+1,y:building.y},{x:building.x+building.w/2-1,y:building.y});
 assert.equal(across,false,'the corridor should not be a clean lane end to end');
});

test('The fight happens, and it happens at compact-map distances',()=>{
 S.settings={squads:4,mapSize:180,mode:'skirmish',compactLayout:'farmhouse'};
 const s=new S(741);s.setAutoplay(true);
 const engagements=[];
 const shoot=s.shoot.bind(s);
 s.shoot=function(u,t){if(t&&t.x!==undefined)engagements.push(dist(u,t));return shoot(u,t);};
 run(s,240);
 assert(engagements.length>5,'somebody has to shoot');
 engagements.sort((a,b)=>a-b);
 const median=engagements[Math.floor(engagements.length/2)];
 assert(median<45,'a farmhouse fight is a close one: median '+median.toFixed(1)+' m');
});

test('Every compact layout resolves rather than stalling',()=>{
 for(const key of Object.keys(S.compactLayouts)){
  S.settings={squads:4,mapSize:180,mode:'skirmish',compactLayout:key};
  const s=new S(9001);s.setAutoplay(true);
  run(s,420);
  assert(s.result,key+' did not resolve in seven minutes');
  for(const u of s.units)assert(Number.isFinite(u.x+u.y+u.hp));
 }
});

/* ---- uplink ---------------------------------------------------------------------------------- */

function uplink(seed){
 S.settings={squads:3,mapSize:180,mode:'skirmish',scenario:'uplink',fireSupport:'none'};
 const s=new S(seed||741);s.setAutoplay(true);return s;
}

test('The mast does not exist until somebody builds it',()=>{
 const s=uplink();
 assert.equal(s.uplink.built,false);
 assert.equal(s.uplink.owner,-1);
 assert.equal(s.uplink.work,0);
 assert.equal(s.uplinkMast(),null);
 assert.equal(s.sectors[0].name,'UPLINK');
 assert(!s.blocked(s.uplink.x,s.uplink.y,1.2),'the site must be standable on');
});

test('Work needs men on the site, an engineer is faster, and a contest stops it',()=>{
 const s=uplink();
 const u=s.units.find(v=>!v.team&&v.weapon!=='ENGINEER');
 u.x=s.uplink.x;u.y=s.uplink.y;u.suppression=0;
 s.uplink.crewAt=Infinity;                     // hold the working party still for the test
 const before=s.uplink.work;
 s.updateUplink(1);
 const rifleman=s.uplink.work-before;
 assert(rifleman>0);
 const engineer=s.units.find(v=>!v.team&&v.weapon==='ENGINEER');
 if(engineer){
  u.x=-50;engineer.x=s.uplink.x;engineer.y=s.uplink.y;engineer.suppression=0;
  const at=s.uplink.work;
  s.updateUplink(1);
  assert(s.uplink.work-at>rifleman,'an engineer puts it up faster');
 }
 // Contested: one of each on the site and nothing moves.
 const red=s.units.find(v=>v.team===1);
 red.x=s.uplink.x;red.y=s.uplink.y;
 u.x=s.uplink.x;u.y=s.uplink.y;
 const held=s.uplink.work;
 s.updateUplink(1);
 assert.equal(s.uplink.work,held,'nobody builds while it is contested');
});

test('A raised mast belongs to the side that raised it and earns while it is held',()=>{
 const s=uplink();
 s.uplink.work=.99;
 const u=s.units.find(v=>!v.team);
 u.x=s.uplink.x;u.y=s.uplink.y;u.suppression=0;
 s.uplink.crewAt=Infinity;
 for(let i=0;i<40&&!s.uplink.built;i++)s.updateUplink(.1);
 assert.equal(s.uplink.built,true);
 assert.equal(s.uplink.owner,0);
 assert(s.uplinkMast(),'there is a mast on the map');
 const before=s.uplink.score[0];
 s.updateUplink(1);
 assert(s.uplink.score[0]>before,'and it earns');
});

test('It can be taken intact, or brought down',()=>{
 const s=uplink();
 s.uplink.work=1;s.raiseMast(0);
 s.uplink.crewAt=Infinity;
 // Clear the site and stand a red man on it.
 for(const u of s.units)if(!u.team){u.x=-80;u.y=-80;}
 const red=s.units.find(v=>v.team===1);
 red.x=s.uplink.x;red.y=s.uplink.y;
 for(let i=0;i<Math.ceil(S.uplinkRules.captureSeconds)+3&&s.uplink.owner!==1;i++)s.updateUplink(1);
 assert.equal(s.uplink.owner,1,'a cleared site changes hands');
 // And destroying it returns the site to half-built.
 s.uplinkMast().hp=0;
 s.updateUplink(.1);
 assert.equal(s.uplink.built,false);
 assert.equal(s.uplink.owner,-1);
 assert(s.uplink.work>0&&s.uplink.work<1,'some of the work survives');
});

test('The advantage at three fifths is material, not a multiplier',()=>{
 S.settings={squads:3,mapSize:180,mode:'skirmish',scenario:'uplink',fireSupport:'mortars'};
 const s=new S(741);s.setAutoplay(true);
 s.uplink.work=1;s.raiseMast(0);
 const mortars=s.support[0].available.mortar;
 s.uplink.score[0]=s.uplink.target*S.uplinkRules.advantage;
 const transports=(s.transports||[]).length;
 s.updateUplink(.1);
 assert.equal(s.uplink.advantage[0],true);
 assert((s.ammoCaches||[]).length>0,'ammunition is put on the ground');
 assert(s.transports.length>transports,'and a section is sent, by road');
 assert(s.support[0].available.mortar>mortars,'and another fire mission is released');
 // Once only.
 const caches=s.ammoCaches.length;
 s.updateUplink(.1);
 assert.equal(s.ammoCaches.length,caches);
});

test('The scenario resolves by score, by elimination or on the clock',()=>{
 const s=uplink();
 s.uplink.score[0]=s.uplink.target;
 s.resolveObjectives(.1);
 assert.equal(s.result,'VICTORY');
 const draw=uplink();
 draw.time=draw.operationLimit;
 draw.resolveObjectives(.1);
 assert.equal(draw.result,'DRAW');
});

test('A full uplink operation is fought and finished',()=>{
 const seeds=[741,3312];
 let built=0,finished=0;
 for(const seed of seeds){
  const s=uplink(seed);
  run(s,600);
  if(s.uplink.built||s.uplink.work>0)built++;
  if(s.result)finished++;
  assert(s.uplink.score.every(v=>v>=0&&Number.isFinite(v)));
 }
 assert.equal(built,seeds.length,'the mast should be worked on in every battle');
 assert.equal(finished,seeds.length,'and every battle should end');
});

/* ---- the house ------------------------------------------------------------------------------- */

function house(seed){
 S.settings={squads:3,mapSize:120,mode:'survival',scenario:'house'};
 const s=new S(seed||741);s.setAutoplay(true);return s;
}

test('One man, one house, and the things already in it',()=>{
 const s=house();
 assert.equal(s.scenario,'house');
 assert.equal(s.units.filter(u=>!u.zombie).length,1,'exactly one survivor');
 const man=s.units[0];
 assert.equal(man.magazines.length,S.houseRules.magazines);
 assert(s.infectedAll().filter(u=>u.zombie).length>=S.houseRules.initial,'the house is occupied');
 assert.equal(s.buildings.length,1);
 assert(s.objects.length>25,'nine rooms need walls');
 assert(!s.blocked(man.x,man.y,.35),'he starts somewhere he can stand');
 assert(dist(man,s.houseExit)>15,'and a long way from the way out');
});

test('He starts inside the house, not in the open beside it',()=>{
 const s=house();
 const man=s.units[0],b=s.buildings[0];
 assert(Math.abs(man.x-b.x)<b.w/2&&Math.abs(man.y-b.y)<b.d/2,'the south door is a doorway, not a field');
});

test('There is no economy and no convoy on a forty-metre map',()=>{
 const s=house();
 run(s,120);
 assert.equal((s.transports||[]).length,0);
 assert.equal(s.modeState.queues[0].length,0);
});

test('It ends one way or the other, and it is decided at arm’s length',()=>{
 /* One sweep, two claims: the scenario always resolves and is winnable both ways, and the
    fighting in it is close. Running the seeds twice to ask two questions doubled the cost of
    this file for nothing. */
 const outcomes={};let melee=0,runs=0;
 for(const seed of [741,9001,3312,5150,271,88]){
  const s=house(seed);
  run(s,950);
  runs++;
  outcomes[s.result||'unresolved']=(outcomes[s.result||'unresolved']||0)+1;
  assert(s.result,'seed '+seed+' never resolved');
  assert.match(s.endReason,/stair|house|down/i);
  if((s.units[0].wounds||[]).some(w=>w.cause==='blade'||w.cause==='blunt'))melee++;
 }
 assert(!outcomes.unresolved);
 assert(outcomes.VICTORY>0,'it has to be winnable: '+JSON.stringify(outcomes));
 assert(outcomes.DEFEAT>0,'and losable: '+JSON.stringify(outcomes));
 /* At least half. Until 2.5 the survivor's section drill called the stair "reached" five metres
    short of it and dug in behind the stairwell wall, so every run that was not won outright ended
    with them on him; now he makes for the stair itself, and a clean run through is possible. */
 /* Most of them, in the whole game: test-infected-53.cjs asks that of the full stack, where a man under this much
    pressure shoots like one (fear, the hold he has to correct). This file's short stack has none of that, and since
    men go for the head (Infected 5.3) its lone man drops most of them before they reach him — ten in sixteen came to
    hands before, four after, where the whole game has eight in twelve both times. Here it is enough that it happens. */
 assert(melee>=1,'nobody came to close combat: '+melee+'/'+runs);
});

/* ---- the duel ---------------------------------------------------------------------------------- */

function duel(arms,seed){
 S.settings={squads:3,mapSize:120,mode:'skirmish',scenario:'duel',duelArms:arms||'pistol'};
 const s=new S(seed||741);s.setAutoplay(true);return s;
}

test('Two men, one yard, and what they were given',()=>{
 for(const arms of Object.keys(S.duelArms)){
  const s=duel(arms);
  assert.equal(s.units.length,2,arms);
  assert.equal(s.units[0].team,0);
  assert.equal(s.units[1].team,1);
  assert(s.map.w<32&&s.map.h<26,'it is a yard, not a battlefield');
  for(const u of s.units)assert(!s.blocked(u.x,u.y,.35),arms+': he starts where he can stand');
 }
});

test('Knives and fists mean no firearms at all',()=>{
 for(const arms of ['knife','fists']){
  const s=duel(arms);
  for(const u of s.units){
   assert.equal(u.rounds,0,arms);
   assert.equal(u.reserveRounds,0,arms);
   assert.equal((u.magazines||[]).length,0,arms);
  }
  assert.equal(s.meleeWeapon(s.units[0]).label,arms==='knife'?'Knife':'Bare hands');
 }
});

test('A mixed pairing is one pistol against one knife',()=>{
 const s=duel('mixed');
 assert(s.units[0].rounds>0,'one of them has a pistol');
 assert.equal(s.units[1].rounds,0,'the other has a knife');
 assert.equal(s.meleeWeapon(s.units[1]).label,'Knife');
});

test('Every arms set resolves, and quickly',()=>{
 for(const arms of Object.keys(S.duelArms)){
  const results={};let slowest=0;
  for(let seed=1;seed<=5;seed++){
   const s=duel(arms,seed*97+3);
   run(s,260);
   assert(s.result,arms+' seed '+seed+' never resolved');
   results[s.result]=(results[s.result]||0)+1;
   slowest=Math.max(slowest,s.time);
  }
  assert(!results.unresolved,arms);
  assert(slowest<=260,arms+' took '+slowest.toFixed(0)+'s');
 }
});

test('A man with nothing to shoot with closes the distance',()=>{
 const s=duel('knife');
 const [a,b]=s.units;
 const opening=dist(a,b);
 run(s,30);
 assert(dist(a,b)<opening||s.result,'somebody has to come forward');
});

console.log(n+' scenario checks passed');
