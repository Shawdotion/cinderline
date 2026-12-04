/* People 5.5 — the people in an infected town: who they are, how fast they go, what frightens them, and the
   soldiers taking them out.

   Shape and direction, not golden numbers: that people walk, jog and run at human speeds, and the frail cannot run;
   that what a person's own logic asks for is the pace he goes at, not a soldier's; that hidden, he keeps still while
   one of them goes past and runs when one is on him; that a gun going off beside him puts him down for a moment, and
   less each time; that a section with people in tow waits for them; that none of the infected starts in the rooms
   where people have been holding out; and that grabbed, a person fights with his hands. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
const S=CinderSim.Simulation,P=S.prototype,F=S.peopleModel;
let n=0;const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function rescue(seed){
 const M=S.outbreakModel.missions.rescue;
 S.settings={mode:'skirmish',scenario:'outbreak',outbreak:{mission:'rescue',men:8},squads:3,mapSize:M.map,timeOfDay:'day',weather:'CLEAR',
  armour:'none',transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',districtStyle:M.ground,factions:['coalition','federation']};
 const s=new S(seed||5);s.setAutoplay(true);return s;
}
const people=s=>s.outbreak.civilians.map(id=>s.units[id]).filter(Boolean);
/* A clear stretch of ground, twenty-five metres of it east-west, nobody near. */
function openGround(s){
 for(let y=12;y<s.map.h-12;y+=3)for(let x=12;x<s.map.w-40;x+=3){
  let ok=true;for(let k=0;k<=26&&ok;k+=1)if(s.blocked(x+k,y,.6))ok=false;
  if(ok&&!s.units.some(u=>u.alive&&Math.abs(u.x-x-12)<30&&Math.abs(u.y-y)<20))return{x,y};
 }
 return null;
}
function clearOfInfected(s,p,r){for(const z of s.infectedAll())if(z.zombie&&dist(z,p)<r){z.alive=false;z.editorRemoved=true;}}

test('People go at human speeds: a walk of a metre and a quarter to a metre and a half, a run for the fit, none for the frail',()=>{
 const frail={fit:.32,wind:1},middling={fit:.75,wind:1},fit={fit:1.12,wind:1};
 for(const c of [frail,middling,fit]){const w=S.peopleSpeed(c,'walk');assert(w>=1.2&&w<=1.6,'walk '+w.toFixed(2)+' m/s for fit '+c.fit);}
 assert(S.peopleSpeed(fit,'run')>4.5,'the fit man runs at '+S.peopleSpeed(fit,'run').toFixed(2)+' m/s');
 assert.equal(S.peopleSpeed(frail,'run'),S.peopleSpeed(frail,'jog'),'the frail can run');
 assert(S.peopleSpeed({fit:1.12,wind:.1},'run')<S.peopleSpeed(fit,'run'),'out of breath, he runs as fast as ever');
 /* ...and the town's people are a spread of people, not one. */
 const s=rescue(5),fits=people(s).map(u=>u.civ.fit);
 assert(Math.max(...fits)-Math.min(...fits)>.25,'everybody in the house is equally fit: '+fits.map(x=>x.toFixed(2)).join(' '));
});

test("A person's pace is his own: running from them, he is not slowed to a soldier's walk",()=>{
 const s=rescue(5);
 const g=openGround(s);assert(g,'no open ground on this map');
 clearOfInfected(s,{x:g.x+12,y:g.y},40);
 const u=people(s)[0];
 Object.assign(u,{x:g.x,y:g.y});u.civ.met=true;u.civ.state='FOLLOW';u.civ.fit=1;u.civ.wind=1;
 u.civ.speed=S.peopleSpeed(u.civ,'run');u.civ.pace='sprint';u.think=99;u.posture='stand';u.path=[{x:g.x+25,y:g.y}];
 s.choosePace(u);
 assert.equal(u.pace,'sprint','the soldiers\' pace logic set him to '+u.pace);
 /* His speed once he is going: with a body under him (Move 6.1) a man takes a second or so to get up to a run from a
    standstill, as anybody does (an elite sprinter covers about 3.3 m in his first second), so the second second is
    the one that says what pace he is running at. */
 for(let i=0;i<30;i++){u.think=99;s.step(1/30);}
 const from={x:u.x,y:u.y};
 for(let i=0;i<30;i++){u.think=99;s.step(1/30);}
 const v=dist(u,from);
 assert(v>3.5,'he ran at '+v.toFixed(2)+' m/s, asked for '+u.civ.speed.toFixed(2));
});

test('Hidden, a person keeps still while one of them goes past; one on top of him and he runs',()=>{
 const s=rescue(5);
 const g=openGround(s);clearOfInfected(s,{x:g.x+12,y:g.y},40);
 const u=people(s)[0];Object.assign(u,{x:g.x+12,y:g.y});u.civ.met=false;u.civ.state='HIDING';u.civ.fear=.3;u.civ.panicUntil=0;
 for(const v of s.units)if(!v.zombie&&v.team===0&&v!==u&&dist(v,u)<12){v.x+=40;}
 const z=s.spawnInfected({x:g.x+20,y:g.y},'walker','IDLE');
 z.zs.mode='WANDER';z.zs.target=null;
 s.time+=.5;s.thinkCivilian(u);
 assert(!(u.civ.panicUntil>s.time),'he bolted from one walking past eight metres off');
 assert.equal(u.civ.speed,0,'he moved');
 Object.assign(z,{x:g.x+14.5,y:g.y});
 s.time+=.5;s.thinkCivilian(u);
 assert(u.civ.panicUntil>s.time,'one on top of him and he stayed put');
 assert(u.civ.speed>3,'he ran at '+u.civ.speed.toFixed(2)+' m/s');
});

test('A gun going off beside him puts him down for a moment, and less each time',()=>{
 const s=rescue(5);
 const g=openGround(s);clearOfInfected(s,{x:g.x+12,y:g.y},40);
 const u=people(s)[0];Object.assign(u,{x:g.x+12,y:g.y});u.civ.met=true;u.civ.state='FOLLOW';u.civ.nerve=.3;u.civ.used=0;u.civ.bangAt=-99;
 const k=[];
 for(let i=0;i<3;i++){
  s.time+=3;u.civ.thoughtAt=s.time-.4;
  s.outbreak.noise.push({x:u.x+3,y:u.y,r:180,kind:'rifle',at:s.time-.1});
  u.civ.cowerUntil=0;s.thinkCivilian(u);
  k.push(u.civ.cowerUntil-s.time);
  if(i===0)assert.equal(u.posture,'crouch','a rifle three metres off and he stood there');
 }
 assert(k[0]>.2,'no flinch at all: '+k[0]);
 assert(k[2]<k[0],'the third shot frightened him as much as the first: '+k.map(x=>x.toFixed(2)).join(' '));
});

test('A section with people in tow slows for them, and stops and waits when they fall behind',()=>{
 const s=rescue(5);
 const ppl=people(s).slice(0,3);
 const lead=s.units.find(u=>u.team===0&&!u.civilian&&u.alive);
 const men=s.units.filter(u=>u.squad===lead.squad&&u.alive&&!u.civilian);
 for(const p of ppl){p.civ.met=true;p.civ.state='FOLLOW';p.civ.leader=lead.id;Object.assign(p,{x:lead.x+1,y:lead.y+1});}
 s.outbreak.peopleAt=0;s.stepPeople();
 const E=()=>s.outbreak.escorts[lead.squad];
 assert(E()&&!E().wait,'it waits with the people beside it');
 for(const p of ppl)Object.assign(p,{x:lead.x+35,y:lead.y});
 s.time+=.3;s.outbreak.peopleAt=0;s.stepPeople();
 assert(E().wait,'thirty-five metres behind and the section goes on');
 const m=men.find(x=>!x.errand)||men[0];m.errand=null;m.path=[{x:m.x+5,y:m.y}];
 assert.equal(s.movementFactor(m),0,'waiting, a man of it still walks');
 for(const p of ppl)Object.assign(p,{x:lead.x+1.5,y:lead.y});
 s.time+=.3;s.outbreak.peopleAt=0;s.stepPeople();
 assert(!E().wait,'they caught up and it still waits');
});

test('None of the infected starts in the rooms where people have been holding out',()=>{
 for(const seed of [5,6,7,8]){
  const s=rescue(seed);
  let least=Infinity;
  for(const p of people(s))for(const z of s.infectedAll())if(z.zombie&&z.alive)least=Math.min(least,dist(p,z));
  assert(least>5,'seed '+seed+': one of them starts '+least.toFixed(1)+' m from the people');
 }
});

test('Grabbed, a person fights with his hands, not a rifle butt',()=>{
 const s=rescue(5);
 const u=people(s)[0];
 assert.equal(s.meleeWeapon(u).label,'Bare hands');
});

for(const [name,f] of tests){f();console.log('PASS '+name);n++;}
console.log(n+' People 5.5 checks passed');
