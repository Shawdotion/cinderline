/* Into contact 7.342 (encounters.js, random-start.js): battles that open with the two sides already close.

   What these check: that about half of the opening draws are encounters, every kind among them, each fought by two
   different armies of men with nothing on tracks; that each kind is found on the country's own ground and laid there,
   its two sides far closer than start lines at the edges, its defence holding named positions and an attacker who
   found it out knowing where it is; that the same seed lays the same encounter, while a battle that asks for none is
   laid as before; and that an ambush lies up with its fire held until the campaign ambush's rule springs it. Shape and
   direction, not golden numbers. */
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
const KINDS=['wood','ridges','crest','flank','hamlet','crossing','ambush'];
/* a skirmish of three sections a side of two armies, nothing else, on `size` metres, laid as `kind` (or not at all) */
function build(kind,seed,size){
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',biome:'auto',fires:'off',
  mode:'skirmish',scenario:'none',compactLayout:'',squads:3,squadsBlue:3,squadsRed:3,mapSize:size,armour:'none',transport:'none',
  obstacles:'none',fireSupport:'none',drones:0,factions:['coalition','federation'],...(kind?{encounter:{kind,A:0}}:{})};
 return new S(seed);
}
const men=(s,t)=>s.units.filter(u=>u.alive&&u.team===t&&!u.vehicle&&!(s.embarked&&s.embarked(u)));
function nearest(s){let d=Infinity;for(const a of men(s,0))for(const b of men(s,1))d=Math.min(d,Math.hypot(a.x-b.x,a.y-b.y));return d;}

test('Half the openings are encounters, every kind among them, two armies of men with nothing on tracks',()=>{
 const seen={};let enc=0;
 for(let seed=1;seed<=3000;seed++){
  const d=R.roll(seed);
  if(d.draw.half!=='encounter')continue;
  enc++;seen[d.encounter.kind]=(seen[d.encounter.kind]||0)+1;
  const why='seed '+seed+' ('+d.encounter.kind+')';
  assert.notEqual(d.factionBlue,d.factionRed,why+': one army against itself');
  assert(![d.factionBlue,d.factionRed].includes('machines'),why+': the Foundry');
  assert.equal(d.armour,'none',why);assert.equal(d.obstacles,'none',why);
  assert(R.meet.ground[d.encounter.kind].includes(d.mapSize),why+': ground '+d.mapSize);
  for(const v of [d.squadsBlue,d.squadsRed])assert(v>=2&&v<=4,why+': sections '+v);
  assert(d.draw.line.includes(String(d.mapSize))&&d.draw.line.length>60,why+': '+d.draw.line);
 }
 assert(enc>1350&&enc<1650,'encounters in 3000: '+enc);
 assert.deepEqual(Object.keys(seen).sort(),KINDS.slice().sort(),'kinds drawn');
});

test('Each kind is found on the country\'s own ground and laid there, the two sides close',()=>{
 const sizes={wood:800,ridges:1500,crest:800,flank:1000,hamlet:800,crossing:1000,ambush:800};
 for(const kind of KINDS){
  const s=build(kind,7,sizes[kind]),E=s.encounter,why=kind+' on seed 7';
  assert(E,why+': not laid');assert.equal(E.kind,kind,why+': laid as '+(E&&E.kind));
  assert.equal(s.compactLayout,'country',why);
  /* start lines at the edges would put them the whole width apart, less a margin */
  assert(nearest(s)<0.85*sizes[kind],why+': nearest '+Math.round(nearest(s))+' m');
  assert(men(s,0).length>=20&&men(s,1).length>=20,why+': men '+men(s,0).length+'/'+men(s,1).length);
  /* a defence: holding named positions, every man on ground he can stand on */
  if(E.defend){
   const m=s.missionFor(E.defend.team);
   assert.equal(m.type,'DEFEND',why+': the defence was told '+m.type);
   assert(m.positions.length>=3,why+': positions '+m.positions.length);
  }
  for(const u of [...men(s,0),...men(s,1)])assert(Number.isFinite(u.x)&&Number.isFinite(u.y),why+': a man off the ground');
 }
});

test('What a side found out is on its picture; the same seed lays the same encounter; none asked, none laid',()=>{
 const s=build('hamlet',7,800),E=s.encounter,k=E.know[0];
 s.step(0.1);
 const co=s.companyNode(k.team);
 const of=new Set(men(s,k.of).map(u=>u.id));
 const told=(co.reports||[]).filter(r=>of.has(r.id)).length;
 assert(told>=men(s,k.of).length*0.8,'the attackers were told of '+told+' of '+men(s,k.of).length+' defenders');
 const a=build('crest',2,800),b=build('crest',2,800);
 assert.deepEqual(a.units.map(u=>[u.x,u.y]),b.units.map(u=>[u.x,u.y]),'one seed laid twice differently');
 const plain=build(null,7,1000);
 assert(!plain.encounter,'an encounter nobody asked for');
 assert(nearest(plain)>800,'a plain battle\'s sides start at its edges: '+Math.round(nearest(plain)));
});

test('An ambush lies up with its fire held, and the patrol\'s lead in the killing ground springs it',()=>{
 const s=build('ambush',7,800),K=s.encounter.spring,lying=men(s,K&&K.team);
 assert(K&&K.at==null,'no ambush waiting to be sprung');
 assert(lying.length&&lying.every(u=>u.roe==='hold'&&u.encounterHold),'the ambush is not lying up with its fire held');
 assert(!s.sectionAllowsWork||lying.every(u=>!s.sectionAllowsWork(u)),'a man lying up may be set to work');
 assert(lying.every(u=>['prone','crouch'].includes(s.viewPosture(u,{x:K.x,y:K.y}))),'a man lying up would get to his feet to look');
 assert.equal(s.missionFor(K.of).type,'CUSTOM','the patrol is not walking its road');
 s.encounterSpringCheck();
 assert.equal(K.at,null,'sprung with the patrol '+Math.round(nearest(s))+' m off and nobody seen');
 const lead=men(s,K.of)[0];lead.x=K.x;lead.y=K.y;
 s.encounterSpringCheck();
 assert(K.at!=null&&/killing ground/.test(K.why),'not sprung by the lead in the killing ground: '+K.why);
 assert(lying.every(u=>u.roe==='free'&&!u.encounterHold),'still held after it was sprung');
});

console.log(n+' into-contact checks passed');
