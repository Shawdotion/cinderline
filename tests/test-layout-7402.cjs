/* One layout 7.40.2: shapes and directions. A man, a handle on a row of the infected and a row's mind's state are each
   made with every field the battle's files come to hang on them (soldier-shape.js, z-store.js), so that all of a kind keep
   one layout to the JavaScript engine all battle: a read of a field then meets one layout, not dozens, and is a load at
   a known place rather than a search. Nothing reads which fields a man has, so the battle is the same to the bit with
   the declarations or without. This test fails when an edition hangs new fields on men or handles without declaring
   them and the layouts split again: add the names it prints to soldier-shape.js or z-store.js SIDE_LATER.
   node tests/test-layout-7402.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),v8=require('node:v8');
v8.setFlagsFromString('--allow-natives-syntax');
const same=new Function('a','b','return %HaveSameMap(a,b)');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
function outbreak(seed,men){const M=S.outbreakModel.missions.evacuate;
 S.settings={aiProfile:'tactical',weather:'CLEAR',lighting:'natural',environment:'barren',mode:'skirmish',scenario:'outbreak',
  outbreak:{mission:'evacuate',men,stage:'overrun'},squads:Math.max(3,Math.ceil(men/6)),mapSize:M.map,timeOfDay:M.tod,armour:'none',
  transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',districtStyle:M.ground,compactLayout:'',
  landingPrep:{},factions:['coalition','federation'],season:'auto'};
 const s=new S(seed);s.setAutoplay(true);return s;}
function skirmish(seed){S.settings={mode:'skirmish',squads:6,mapSize:240,environment:'woodland',armour:'none',transport:'none'};const s=new S(seed);s.setAutoplay(true);return s;}
/* (2026-12-10) a skirmish over a kilometre with side 0 holding a base (camp.ts): its men's camp life and every man's watch
   (beeps.ts) were hung on men undeclared, 8 layouts among 906 men, and neither battle above has a base */
function based(seed){S.settings={mode:'skirmish',squads:6,mapSize:1000,environment:'woodland',armour:'none',transport:'none',evacuation:true};const s=new S(seed);s.setAutoplay(true);return s;}
/* the objects in groups of one layout, largest first; with the fields of the second that the first lacks, and so on */
function layouts(list){
 const g=[];for(const o of list){if(!o||typeof o!=='object')continue;const x=g.find(x=>same(x[0],o));if(x)x.push(o);else g.push([o]);}
 g.sort((a,b)=>b.length-a.length);
 const a=g[0]?Object.keys(g[0][0]):[],odd=new Set();
 for(const x of g.slice(1))for(const k of Object.keys(x[0]))if(!a.includes(k))odd.add(k);
 return{n:g.length,sizes:g.map(x=>x.length),odd:[...odd]};}
const run=(s,secs)=>{const end=s.time+secs;while(s.time<end&&!s.result)s.step(1/30);return s;};
const soldiers=s=>s.units.filter(u=>u.alive&&!u.editorRemoved&&!u.civilian&&!u.zombie&&!u.vehicle);

test('every soldier keeps one layout, in a town full of the infected, in a woodland skirmish and at a base',()=>{
 const a=run(outbreak(7,40),40),b=run(skirmish(3),40),c=run(based(3),20);
 assert.ok(c.camps&&c.camps.length>=1,'the base battle has its base');
 for(const [name,s] of [['the evacuation',a],['the skirmish',b],['the base',c]]){
  const L=layouts(soldiers(s));
  assert.ok(soldiers(s).length>=20,name+': men on their feet');
  assert.ok(L.n<=2,name+': '+L.n+' layouts among '+soldiers(s).length+' soldiers ('+L.sizes.join(',')+'); undeclared: '+L.odd.join(' '));
 }
});

test('every handle on a row, and every row\'s mind, keeps one layout',()=>{
 const s=run(outbreak(7,40),40),H=s.Z.H.filter(h=>h);
 const L=layouts(H),M=layouts(H.map(h=>h.zs));
 assert.ok(H.length>=200,'handles ('+H.length+')');
 assert.ok(L.n<=2,L.n+' layouts among '+H.length+' handles ('+L.sizes.join(',')+'); undeclared: '+L.odd.join(' '));
 assert.ok(M.n<=2,M.n+' layouts among their minds ('+M.sizes.join(',')+'); undeclared: '+M.odd.join(' '));
});

test('without the declarations they split, as they had since 7.3 fell behind',()=>{
 S.speedMove.layout=false;S.zStoreModel.layout=false;
 let s;try{s=run(outbreak(7,40),40);}finally{S.speedMove.layout=true;S.zStoreModel.layout=true;}
 const L=layouts(soldiers(s)),H=layouts(s.Z.H.filter(h=>h));
 assert.ok(L.n>4||H.n>4,'soldiers '+L.n+', handles '+H.n+' layouts');
});

test('the battle is the same to the bit with the declarations or without',()=>{
 const digest=s=>{const dv=new DataView(new ArrayBuffer(8));let h=0x811c9dc5;const mix=v=>{dv.setFloat64(0,+v||0);for(let i=0;i<8;i++)h=Math.imul(h^dv.getUint8(i),16777619)>>>0;};
  for(const u of s.units){mix(u.x);mix(u.y);mix(u.angle);mix(u.alive?1:0);mix(u.suppression);mix(u.morale);mix(u.hp);}
  const c=s.Z.c;for(let r=0;r<s.Z.n;r++){mix(c.x[r]);mix(c.y[r]);mix(c.flag[r]);}mix(s.stats.shots);mix(s.stats.hits);return h.toString(16)+' shots '+s.stats.shots;};
 const on=digest(run(outbreak(3,30),30));
 S.speedMove.layout=false;S.zStoreModel.layout=false;
 let off;try{off=digest(run(outbreak(3,30),30));}finally{S.speedMove.layout=true;S.zStoreModel.layout=true;}
 assert.equal(on,off);
});

let failed=0;
for(const [n,f] of tests){try{f();console.log('ok  - '+n);}catch(e){failed++;console.log('FAIL - '+n+'\n      '+(e&&e.message));}}
console.log(failed?failed+' of '+tests.length+' failed':'all '+tests.length+' passed');
process.exit(failed?1:0);
