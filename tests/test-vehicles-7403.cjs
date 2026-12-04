/* Vehicles too 7.40.3: shapes and directions. Every vehicle is made with the fields the battle's files come to hang on it
   (vehicles.js makeVehicle, S.vehicleShape), so the vehicles of a battle keep one layout to the JavaScript engine, as men
   have since One layout 7.40.2; and a man's scanning drift (experience.js) weighs the certainties that grew in a look from
   a note of what each was (weapons.js, trucks.js, z-percept.js) instead of copying them all. Both exact: the same battle
   either way. This test fails when an edition hangs new fields on vehicles without declaring them, and names them.
   node tests/test-vehicles-7403.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),v8=require('node:v8');
v8.setFlagsFromString('--allow-natives-syntax');
const same=new Function('a','b','return %HaveSameMap(a,b)');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
/* a battle with armour on both sides: 480 m, eight sections a side, its carriers and tanks */
function armour(seed){S.settings={mode:'battle',mapSize:480,environment:'woodland',armour:'full',transport:'full'};const s=new S(seed);s.setAutoplay(true);return s;}
function outbreak(seed,men){const M=S.outbreakModel.missions.evacuate;
 S.settings={aiProfile:'tactical',weather:'CLEAR',lighting:'natural',environment:'barren',mode:'skirmish',scenario:'outbreak',
  outbreak:{mission:'evacuate',men,stage:'overrun'},squads:Math.max(3,Math.ceil(men/6)),mapSize:M.map,timeOfDay:M.tod,armour:'none',
  transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',districtStyle:M.ground,compactLayout:'',
  landingPrep:{},factions:['coalition','federation'],season:'auto'};
 const s=new S(seed);s.setAutoplay(true);return s;}
const run=(s,secs)=>{const end=s.time+secs;while(s.time<end&&!s.result)s.step(s.stepSeconds||1/30);return s;};
function layouts(list){
 const g=[];for(const o of list){if(!o||typeof o!=='object')continue;const x=g.find(x=>same(x[0],o));if(x)x.push(o);else g.push([o]);}
 g.sort((a,b)=>b.length-a.length);
 const a=g[0]?Object.keys(g[0][0]):[],odd=new Set();
 for(const x of g.slice(1))for(const k of Object.keys(x[0]))if(!a.includes(k))odd.add(k);
 return{n:g.length,sizes:g.map(x=>x.length),odd:[...odd]};}
const digest=s=>{const dv=new DataView(new ArrayBuffer(8));let h=0x811c9dc5;const mix=v=>{dv.setFloat64(0,+v||0);for(let i=0;i<8;i++)h=Math.imul(h^dv.getUint8(i),16777619)>>>0;};
 for(const u of s.units){mix(u.x);mix(u.y);mix(u.angle);mix(u.alive?1:0);mix(u.suppression);mix(u.morale);mix(u.hp);if(u.spotted)for(const k in u.spotted)mix(u.spotted[k]);}
 for(const v of s.vehicles||[]){mix(v.x);mix(v.y);mix(v.angle);mix(v.hp);mix(v.turretAngle);}
 if(s.Z&&s.Z.c){const c=s.Z.c;for(let r=0;r<s.Z.n;r++){mix(c.x[r]);mix(c.y[r]);mix(c.flag[r]);}}
 mix(s.stats.shots);mix(s.stats.hits);return h.toString(16)+' shots '+s.stats.shots;};

let A=null;const fought=()=>A||(A=run(armour(2),40));
test('the vehicles of an armoured battle keep one layout',()=>{
 const s=fought(),V=(s.vehicles||[]).filter(v=>v&&!v.editorRemoved);
 assert.ok(V.length>=4,'vehicles in the battle ('+V.length+')');
 const L=layouts(V);
 assert.ok(L.n<=2,L.n+' layouts among '+V.length+' vehicles ('+L.sizes.join(',')+'); undeclared: '+L.odd.join(' '));
});

test('without the declarations each vehicle has its own',()=>{
 S.vehicleShape.on=false;let s;try{s=run(armour(2),40);}finally{S.vehicleShape.on=true;}
 const V=(s.vehicles||[]).filter(v=>v&&!v.editorRemoved),L=layouts(V);
 assert.ok(L.n>2,L.n+' layouts among '+V.length+' vehicles');
});

test('the same battle with the vehicles declared or not',()=>{
 const on=digest(run(armour(4),25));
 S.vehicleShape.on=false;let off;try{off=digest(run(armour(4),25));}finally{S.vehicleShape.on=true;}
 assert.equal(on,off);
});

test('the scanning drift weighs the same certainties from its note as from a copy of them all',()=>{
 const P=S.prototype;let drifted=0;const q=P.quirk;
 P.quirk=function(u,id){const k=q.call(this,u,id);if(id==='scan-drift'&&k)drifted++;return k;};
 let on;try{on=digest(run(outbreak(3,40),30));}finally{P.quirk=q;}
 S.speedPerceive.drift=false;let off;try{off=digest(run(outbreak(3,40),30));}finally{S.speedPerceive.drift=true;}
 assert.ok(drifted>20,'looks by men with a drift ('+drifted+')');
 assert.equal(on,off);
});

let failed=0;
for(const [n,f] of tests){try{f();console.log('ok  - '+n);}catch(e){failed++;console.log('FAIL - '+n+'\n      '+(e&&e.message));}}
console.log(failed?failed+' of '+tests.length+' failed':'all '+tests.length+' passed');
process.exit(failed?1:0);
