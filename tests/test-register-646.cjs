/* Hands 6.4.6: the register (notables.js). Shapes; seconds.
   - the register holds the film's two, each with a story, a body, skills, where he is now and what he can be posted as
   - the personnel database lists them with everyone (source 'register'), and its close-combat fields can be asked
   - the duel yard fights them by name: their names, bodies, skills and kit, the same every time
   node tests/test-register-646.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/',html=fs.readFileSync(base+'index.html','utf8');
for(const f of [...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1])){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,DB=globalThis.CinderDB;
const tests=[];const test=(n,f)=>tests.push([n,f]);

test('The register holds the film\'s two, each with a story, a body, skills, a place and what he can be posted as',()=>{
 for(const k of ['kesler','ishida']){
  const N=S.notable(k);assert(N,k);
  assert(N.lore.length>=2&&N.lore.join(' ').length>400,k+': a story');
  assert(N.body.stature>1.5&&N.body.mass>50,k+': a body');assert(N.cqc.edged>.85,k+': an expert with the edge');
  assert(N.where&&N.unit&&N.postable.length>=1,k+': a place and a posting');
 }
});

test('The personnel database lists them with everyone, and its close-combat fields can be asked',()=>{
 assert.deepEqual(DB.find('source:register sort:name').map(r=>r.name),['Daniel Kesler','Kaito Ishida']);
 assert.deepEqual(DB.find('edged>=95').map(r=>r.name),['Kaito Ishida']);
 const r=DB.get('n:kesler');assert.equal(r.place,'register');assert(r.postable.length>=1&&r.lore.length>100);
});

test('The duel yard fights them by name, the same men every time',()=>{
 const run=()=>{S.settings={mode:'skirmish',scenario:'duel',duelArms:'yard',duelYard:{slow:1,arena:'mat',a:{person:'kesler'},b:{person:'ishida'}},mapSize:120,environment:'summer',timeOfDay:'day'};
  const s=new S(3);s.setAutoplay(true);return s;};
 const a=run(),b=run();
 for(const s of [a,b]){
  assert.deepEqual(s.units.map(u=>s.ensurePerson(u).name),['Daniel Kesler','Kaito Ishida']);
  assert.deepEqual(s.units.map(u=>s.meleeObjOf(u)),['katana','katana']);
  assert.deepEqual(s.units.map(u=>u.duelDress),['hakama','hakama']);
 }
 assert.deepEqual(a.units.map(u=>a.bodyOf(u).stature.toFixed(3)),b.units.map(u=>b.bodyOf(u).stature.toFixed(3)));
 assert(Math.abs(a.bodyOf(a.units[0]).stature-1.78)<.03,'Kesler is 1.78 m: '+a.bodyOf(a.units[0]).stature.toFixed(2));
});

let ok=0;const t0=Date.now();
for(const [n,f] of tests){try{f();ok++;console.log('ok  ',n);}catch(e){console.log('FAIL',n,'\n     ',e.message);}}
console.log(ok+' of '+tests.length+' passed in '+((Date.now()-t0)/1000).toFixed(1)+' s');
process.exitCode=ok===tests.length?0:1;
