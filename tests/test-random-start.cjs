/* The game opens on a random skirmish (random-start.js), drawn (The draw 7.11): an even fight or an uneven one.

   What these check: that the draw is a function of the operation seed and the coin falls about half and half; that an
   even fight keeps each seed's old draw of sizes, ground and vehicles, brings every supporting arm, and is fought by any
   two armies of the game on the same footing; that every uneven fight in the table comes up; that the battle built from
   a draw is the battle the draw describes, on both halves; and that where and when are left to the atlas, which
   may refuse a draw and have it drawn again. Half of all draws are encounters (Into contact 7.342, checked in
   test-intocontact-7342.cjs); the coin between even and uneven falls among the rest. Shape and direction, not golden
   numbers. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
require('../game/random-start.js');
const S=CinderSim.Simulation,R=globalThis.CinderRandomSkirmish;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
/* the settings the page builds from a draw (operation-controls.js, ui-shell.js, random-start.js's launch) */
function settingsOf(d){
 const st={aiProfile:'tactical',timeOfDay:d.timeOfDay,weather:'CLEAR',lighting:'natural',environment:'barren',biome:'auto',fires:'off',
  mode:d.mode,scenario:d.scenario,compactLayout:d.compactLayout,squads:d.squads,mapSize:d.mapSize,armour:d.armour,transport:d.transport,
  obstacles:d.obstacles,fireSupport:d.fireSupport,vehicleLoadout:d.vehicleLoadout,airborneHeld:0,factions:[d.factionBlue,d.factionRed],drones:d.drones,draw:d.draw};
 if(d.squadsBlue!=='')st.squadsBlue=+d.squadsBlue;
 if(d.squadsRed!=='')st.squadsRed=+d.squadsRed;
 if(st.factions.includes('machines')){if(d.foundryFrames!=='')st.foundryFrames=+d.foundryFrames;st.foundryYear=d.foundryYear;}
 if(d.sides)st.sides=d.sides;
 return st;
}
const build=(d,seed)=>{S.settings=JSON.parse(JSON.stringify(settingsOf(d)));return new S(seed);};
const seedsOf=pred=>{const out=[];for(let s=1;s<=4000&&out.length<3;s++)if(pred(R.roll(s)))out.push(s);return out;};

test('A draw is a function of its seed, and the coin falls about half and half',()=>{
 for(let seed=1;seed<=300;seed++)assert.deepEqual(R.roll(seed),R.roll(seed),'seed '+seed+' drew twice differently');
 let even=0,rest=0;for(let seed=1;seed<=8000;seed++){const h=R.roll(seed*7919+13).draw.half;if(h!=='encounter')rest++;if(h==='even')even++;}
 assert(rest>3600&&rest<4400,'not encounters in 8000: '+rest);
 assert(even>rest*.45&&even<rest*.55,'even fights in '+rest+': '+even);
});

test('An even fight: the old draw of each seed, every arm on both sides, two armies drawn from all the armies',()=>{
 const armies=new Set();let checked=0;
 for(let seed=1;seed<=3000;seed++){
  const d=R.roll(seed);if(d.draw.half!=='even')continue;
  const g=R.ground(seed);
  for(const k of ['squads','mapSize','armour','transport','obstacles','fireSupport'])assert.equal(d[k],g[k],'seed '+seed+': '+k+' moved off the old draw');
  assert.equal(d.sides,null,'seed '+seed+': an even fight with a side of its own');
  assert.equal(d.squadsBlue,'');assert.equal(d.squadsRed,'');assert.equal(d.timeOfDay,'day');
  assert(!(d.armour==='none'&&d.transport==='none'),'seed '+seed+' has no vehicles at all');
  armies.add(d.factionBlue);armies.add(d.factionRed);checked++;
 }
 assert(checked>600,'even fights checked: '+checked);
 assert.equal(armies.size,R.draw.armies.length,'armies drawn: '+[...armies]);
 for(const seed of seedsOf(d=>d.draw.half==='even').concat(seedsOf(d=>d.draw.half==='even'&&d.factionRed==='machines').slice(0,1))){
  const d=R.roll(seed),s=build(d,seed);
  for(const t of [0,1]){
   assert.equal(s.factionKey(t),t?d.factionRed:d.factionBlue,'seed '+seed+' side '+t+': army');
   assert.equal(s.squads.filter(q=>q.team===t&&!q.droneCrew).length,d.squads,'seed '+seed+' side '+t+': sections');
   const sup=s.support[t];
   assert(sup.available.mortar>0&&sup.available.gun>0&&sup.available.air>0,'seed '+seed+' side '+t+': support '+JSON.stringify(sup.available));
  }
  assert.deepEqual(s.support[0].available,s.support[1].available,'seed '+seed+': the same support both sides');
  assert.equal(s.droneAllowance(0)>0,s.droneAllowance(1)>0,'seed '+seed+': drones over one side only');
  assert(/against/.test(d.draw.line)&&d.draw.line.includes(String(d.mapSize)),d.draw.line);
 }
});

test('An uneven fight: every twist comes up, and each battle is the one its draw describes',()=>{
 const seen=new Set();for(let seed=1;seed<=3000;seed++){const d=R.roll(seed);if(d.draw.half==='uneven')seen.add(d.draw.twist);}
 assert.deepEqual([...seen].sort(),Object.keys(R.twists).sort(),'twists drawn');
 const fielded=(s,t)=>s.units.filter(u=>u.team===t&&!u.vehicle&&!u.droneCrew&&!u.editorRemoved);
 const tracked=(s,t)=>s.vehicles.filter(v=>v.team===t&&/armor|tank|basilisk|kestrel|carrier/i.test(v.id+' '+(v.name||''))).length;
 const missions=(s,t)=>Object.values(s.support[t].available).reduce((a,b)=>a+b,0);
 const training=(s,t)=>{const m=fielded(s,t).map(u=>s.ensurePerson(u).training);return m.reduce((a,b)=>a+b,0)/m.length;};
 for(const twist of Object.keys(R.twists)){
  const seed=seedsOf(d=>d.draw.twist===twist)[0],d=R.roll(seed),A=d.draw.side,B=1-A,s=build(d,seed);
  const why='seed '+seed+' ('+twist+', side '+A+')';
  if(twist==='foundry'){
   assert.equal(s.factionKey(B),'machines',why);
   assert.equal(fielded(s,B).length,+d.foundryFrames,why+': frames');
   assert(missions(s,A)>=2*12&&missions(s,B)===0,why+': support '+missions(s,A)+' against '+missions(s,B));
   assert.equal(s.droneLevel(A),4,why);
   assert.equal(s.vehicles.filter(v=>v.team===B).length,0,why+': the works on foot');
  }
  if(twist==='swarm'){assert.equal(s.droneLevel(A),4,why);assert(s.droneLevel(B)<=1,why);assert(s.crewsOf(A).length>s.crewsOf(B).length+5,why+': crews');}
  if(twist==='armour'){assert(tracked(s,A)>=2,why);assert.equal(tracked(s,B),0,why);}
  if(twist==='guns'){assert(missions(s,A)>=2*12,why);assert.equal(missions(s,B),0,why);}
  if(twist==='air'){assert.equal(s.support[A].available.air,6,why);assert.equal(s.support[B].available.air,undefined,why);assert(s.support[B].available.gun>0,why);}
  if(twist==='night'){assert.equal(S.settings.timeOfDay,'night',why);assert(fielded(s,A).length*2<fielded(s,B).length,why+': a few against many');}
  if(twist==='veterans'){assert(training(s,A)>training(s,B)+.3,why+': training '+training(s,A).toFixed(2)+' against '+training(s,B).toFixed(2));}
  if(twist==='gunships'){
   for(let i=0;i<45;i++)s.step(1/30);
   const air=(s.rotors||[]).filter(h=>h.team===A&&h.type.role==='gunship');
   assert.equal(air.length,2,why+': gunships');assert.equal((s.rotors||[]).filter(h=>h.team===B).length,0,why);
  }
  assert.equal(d.draw.title,R.titles[twist]);assert(d.draw.line.length>40,d.draw.line);
 }
});

test('Where and when are the atlas\'s: left empty without it, and a draw it refuses is drawn again',()=>{
 for(let seed=1;seed<=200;seed++){const d=R.placed(seed);assert.deepEqual(d,R.roll(seed));assert.equal(d.where,null);assert.equal(d.when,null);}
 /* a stand-in atlas that places every fight but the Foundry against itself */
 globalThis.CinderAtlas={placeDraw:(d,seed)=>d.factionBlue==='machines'&&d.factionRed==='machines'?null:{...d,where:{reach:'stub'},when:{seed}}};
 try{
  let refused=0;
  for(let seed=1;seed<=3000;seed++){
   const d=R.placed(seed),first=R.roll(seed);
   if(first.factionBlue==='machines'&&first.factionRed==='machines')refused++;
   assert(!(d.factionBlue==='machines'&&d.factionRed==='machines'),'seed '+seed+': a refused draw stood');
   assert.deepEqual(d.where,{reach:'stub'});assert.deepEqual(R.placed(seed),d,'seed '+seed+' placed twice differently');
  }
  assert(refused>8,'refused draws met: '+refused);
 }finally{delete globalThis.CinderAtlas;}
});

console.log(n+' random-start checks passed');
