/* Hybrid H0 — the switch, the hand-over, the kernel fuzz and the sampled shadow (HYBRID.md §7.2, §7.3, §3.3, §8.4).

   A core is a speed-up: with it on or off, missing or refused, the battle is the same to the bit.
   - The demonstration battle's digest is the same on the core ('wasm') as on the twin ('js'), on two seeds;
     CINDERLINE_CORES overrides the setting.
   - The core missing, a .wasm one byte different from the one its manifest names, a core built for another schema
     and one of another version: each time the engine is the twin, says why, and the digest is the same.
   - Twin, then the core, then the twin again, handed over at step boundaries: the twin's digest throughout.
   - The kernel fuzz (20 random states, every phase on both, the stores compared byte for byte; the kit's edges) passes
     on the real core, and fails on a twin out by 1e-9 m in one row's step, naming the column; an engine asked for in
     'auto' with that twin is the twin, and says the fuzz is why.
   - The shadow, sampled every so many steps until every coverage counter has moved: an honest core is kept and its
     coverage is complete; a core out by 1e-9 m is caught at the first sampled step, stood down, and the battle is the
     twin's; a core that goes wrong between samples is caught at the next sample and the battle is marked no longer
     identical.

   Shape and direction, a few seconds. node tests/test-hybrid-switch.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,CW=CinderWasm;
const HD=require('../game/hdemo-twin.js'),HO=require('../game/hdemo-host.js'),Z=require('../game/hdemo-schema.js');
S.cores.debug=true;
S.cores.register('hdemo',HD.spec);
const tests=[];let n=0,failed=0;
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const STEPS=+process.env.STEPS||450;
const W0=seed=>HO.world(seed,{rows:300,men:12,adds:[[200,150,6]]});
function battle(seed,opts,steps,each){const W=W0(seed),E=S.cores.get('hdemo',opts);HO.setup(E,W);const r=HO.run(E,W,steps||STEPS,each);return{E,r};}
const refs={};
const twinOnly=seed=>refs[seed]||(refs[seed]=battle(seed,{kind:'js'}).r.digest);
/* the real module, with one export replaced */
function doctored(over){const ex=CW.instantiate(CW.loadSync('hdemo')).exports;const odd={exports:Object.assign({},ex)};Object.assign(odd.exports,over(ex));return odd;}

test('The core and the twin fight the same battle, and CINDERLINE_CORES chooses',()=>{
 for(const seed of [3,4]){
  const a=battle(seed,{kind:'wasm'}),b=battle(seed,{kind:'js'});
  assert.equal(a.E.kind,'wasm');assert.equal(b.E.kind,'js');
  assert.equal(a.r.digest,b.r.digest,'seed '+seed);assert.deepEqual(a.r.tally,b.r.tally);
  refs[seed]=b.r.digest;
  console.log('  seed '+seed+': '+a.r.digest+' both; '+a.r.tally.reaches+' reaches, '+a.r.tally.groans+' groans');
 }
 const was=process.env.CINDERLINE_CORES;
 try{
  S.cores.setting.hdemo='wasm';process.env.CINDERLINE_CORES='js';assert.equal(S.cores.get('hdemo').kind,'js');
  S.cores.setting.hdemo='js';process.env.CINDERLINE_CORES='auto';assert.equal(S.cores.get('hdemo').kind,'wasm');
  delete process.env.CINDERLINE_CORES;assert.equal(S.cores.get('hdemo').kind,'js','the setting, with no override');
 }finally{if(was===undefined)delete process.env.CINDERLINE_CORES;else process.env.CINDERLINE_CORES=was;delete S.cores.setting.hdemo;}
});
test('Missing, corrupt or refused: the twin, the reason, the same battle',()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'cinder-switch-'));
 const viaBase=(dir,f)=>{S.cores.forget('hdemo');CW.setBase(dir);try{return f();}finally{CW.setBase(null);S.cores.forget('hdemo');}};
 try{
  const missing=viaBase(tmp,()=>battle(3,{}));
  assert.equal(missing.E.kind,'js');assert.match(missing.E.why,/missing/);assert.equal(missing.r.digest,twinOnly(3));
  const bytes=fs.readFileSync(base+'wasm/hdemo.wasm');bytes[bytes.length-1]^=1;
  fs.writeFileSync(path.join(tmp,'hdemo.wasm'),bytes);fs.copyFileSync(base+'wasm/hdemo.json',path.join(tmp,'hdemo.json'));
  const corrupt=viaBase(tmp,()=>battle(3,{}));
  assert.equal(corrupt.E.kind,'js');assert.match(corrupt.E.why,/sha-256/);assert.equal(corrupt.r.digest,twinOnly(3));
  const schema=battle(3,{instance:doctored(()=>({hd_schema_hash:()=>12345}))});
  assert.equal(schema.E.kind,'js');assert.match(schema.E.why,/schema/);assert.equal(schema.r.digest,twinOnly(3));
  const version=battle(3,{instance:doctored(()=>({hd_version:()=>Z.REV+1}))});
  assert.equal(version.E.kind,'js');assert.match(version.E.why,/version/);assert.equal(version.r.digest,twinOnly(3));
  for(const x of [missing,corrupt,schema,version])console.log('  why: '+x.E.why);
 }finally{fs.rmSync(tmp,{recursive:true,force:true});}
});
test('Twin, then the core, then the twin again, handed over at step boundaries: the twin\'s battle',()=>{
 const W=W0(4),E=S.cores.get('hdemo',{kind:'js'});HO.setup(E,W);
 const kinds=[];
 const r=HO.run(E,W,STEPS,(E2,k)=>{if(k===150)assert.equal(E2.handOver('wasm'),true);if(k===300)assert.equal(E2.handOver('js'),true);kinds.push(E2.kind);});
 assert.equal(kinds[100],'js');assert.equal(kinds[200],'wasm');assert.equal(kinds[400],'js');
 assert.equal(E.stats.handOvers,2);
 assert.equal(r.digest,twinOnly(4));
});
test('The kernel fuzz passes on the real core, and fails on a twin out by a hair, naming the column',()=>{
 const ok=S.cores.fuzz('hdemo',{states:20});
 assert.equal(ok.ok,true,ok.why);assert.equal(ok.states,20);
 const twin=HD.spec.twin;
 const odd=Object.assign({},HD.spec,{file:'hdemo',twin:(v,L)=>{const t=twin(v,L),st=t.step;t.step=()=>{st();if(v.ctrl[Z.ci.n]>5)v.x[5]=v.x[5]+1e-9;};return t;}});
 S.cores.register('hdemo-hair',odd);
 const bad=S.cores.fuzz('hdemo-hair',{states:20});
 assert.equal(bad.ok,false);assert.equal(bad.phase,'step');assert.equal(bad.first.column,'x');assert.equal(bad.first.index,5);
 const E=S.cores.get('hdemo-hair');
 assert.equal(E.kind,'js');assert.match(E.why,/fuzz/);
 console.log('  '+ok.states+' states and the kit\'s edges in '+ok.ms+' ms; the doctored twin: '+bad.why);
});
test('The shadow keeps an honest core until its coverage is complete, and the battle is the same',()=>{
 const {E,r}=battle(3,{kind:'wasm',sampleEvery:30},600);
 assert.equal(E.kind,'wasm');assert.equal(E.stats.stoodDown,false);
 assert.deepEqual(E.stats.coverageLeft,[],'every coverage counter moved in a sampled step: left '+E.stats.coverageLeft.join(', '));
 assert.ok(E.stats.sampled>=3&&E.stats.sampled<20,'sampled '+E.stats.sampled+' steps, then stopped');
 assert.equal(r.digest,battle(3,{kind:'js'},600).r.digest);
 console.log('  sampled '+E.stats.sampled+' steps; coverage complete; kept');
});
test('The shadow stands down a core out by a hair at the first sampled step, and the battle is the twin\'s',()=>{
 let E=null;
 const odd=doctored(ex=>({hd_step(){ex.hd_step();const v=E.views();if(v.ctrl[Z.ci.n]>5)v.x[5]=v.x[5]+1e-9;}}));
 const W=W0(3);E=S.cores.get('hdemo',{instance:odd});HO.setup(E,W);
 const r=HO.run(E,W,STEPS);
 assert.equal(E.kind,'js');assert.equal(E.stats.stoodDown,true);
 assert.equal(E.stats.mismatch.phase,'step');assert.equal(E.stats.mismatch.step,1);
 assert.equal(E.stats.mismatch.column,'x');assert.equal(E.stats.mismatch.index,5);
 assert.equal(E.stats.identical,true,'caught in the core\'s first step');
 assert.equal(r.digest,twinOnly(3));
 console.log('  '+E.stats.why);
});
test('A core that goes wrong between samples is caught at the next one, and the battle is marked no longer identical',()=>{
 let calls=0,E=null;
 const odd=doctored(ex=>({hd_step(){ex.hd_step();if(++calls>=50){const v=E.views();v.x[7]=v.x[7]+1e-9;}}}));
 const W=W0(4);E=S.cores.get('hdemo',{instance:odd,sampleEvery:40});HO.setup(E,W);
 const r=HO.run(E,W,STEPS);
 assert.equal(E.kind,'js');assert.equal(E.stats.mismatch.step,81,'the sample after it went wrong');
 assert.equal(E.stats.identical,false);
 assert.notEqual(r.digest,twinOnly(4),'the steps between samples were the core\'s');
});

const t0=Date.now();
for(const [name,f] of tests){try{f();console.log('PASS '+name);n++;}catch(e){failed++;console.log('FAIL '+name+'\n     '+String(e.message||e).split('\n')[0]);}}
console.log(failed?failed+' hybrid switch checks failed':n+' hybrid switch checks passed in '+((Date.now()-t0)/1000).toFixed(1)+' s');
process.exitCode=failed?1:0;
