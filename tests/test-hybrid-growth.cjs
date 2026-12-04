/* Hybrid H0 — growth by re-layout between steps, never inside a phase (HYBRID.md §4.2, HY-13; STAGE2 §3.6 proof 4).

   A typed array over a core's memory is detached when the memory grows, and then reads nothing and drops what is
   written: so no phase may grow memory, the host grows the store only between steps (a new store at the new
   capacities, every column copied, bound again, the old freed), and whoever holds views compares the epoch.
   - A battle that starts with room for 64 rows and 4 men and brings 2,000 rows and 60 men grows at step boundaries
     only (the engine refuses a re-layout inside a phase), with S.cores.debug's assertion round every phase call
     (memory.buffer.byteLength the same after the call as before) never firing, and room never set; its digest is the
     digest of the same battle started with room for all of them — on the core and on the twin, all four the same.
   - Each re-layout moves the epoch on (the engine's and S.cores.epoch); views taken before it are not the views after,
     and a core's old views over a grown memory read nothing (which is why the epoch exists).
   - A list too small for a step sets the control block's room word, is cut short the same way in both halves, the
     loss is counted, and the next step boundary grows it: room is clear again from then on.
   - A phase that grows the core's memory is caught by the debug assertion, which names the phase.

   Shape and direction, a few seconds. node tests/test-hybrid-growth.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,CW=CinderWasm;
const HD=require('../game/hdemo-twin.js'),HO=require('../game/hdemo-host.js'),Z=require('../game/hdemo-schema.js');
S.cores.debug=true;
S.cores.register('hdemo',HD.spec);
const tests=[];let n=0,failed=0;
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const STEPS=+process.env.STEPS||600;
/* 40 rows and 3 men at the start; the rest arrive in waves, the biggest a bulk add of 900 rows at once. */
const ADDS=[[60,160,9],[150,300,12],[240,900,16],[330,380,12],[420,220,8]];
const W0=()=>HO.world(23,{rows:40,men:3,w:140,h:100,adds:ADDS});
function battle(kind,caps){
 const W=W0(),E=S.cores.get('hdemo',{kind,caps});HO.setup(E,W);
 let roomEver=0,maxRows=0,maxMen=0;const epochs=[E.epoch];
 const r=HO.run(E,W,STEPS,(E2)=>{const v=E2.views();roomEver|=v.count[Z.ki.room];maxRows=Math.max(maxRows,v.ctrl[Z.ci.n]);maxMen=Math.max(maxMen,v.ctrl[Z.ci.m]);
  if(epochs[epochs.length-1]!==E2.epoch)epochs.push(E2.epoch);});
 return{E,r,roomEver,maxRows,maxMen,epochs};
}
const runs={};
test('From room for 64 rows and 4 men to 2,000 and 60: grown between steps only, the same battle as one started big, core and twin alike',()=>{
 for(const kind of ['wasm','js'])for(const size of ['small','big']){
  const caps=size==='small'?{rows:64,men:4,events:8,contacts:8}:{rows:3000,men:80};
  runs[kind+size]=battle(kind,caps);
 }
 const s=runs.wasmsmall,b=runs.wasmbig;
 assert.equal(s.E.kind,'wasm');assert.equal(runs.jssmall.E.kind,'js');
 assert.equal(s.maxRows,2000);assert.equal(s.maxMen,60);
 assert.ok(s.E.stats.relayouts>=5,'the small store grew several times ('+s.E.stats.relayouts+')');
 assert.equal(b.E.stats.relayouts,0,'the big one never needed to');
 assert.ok(s.E.caps.rows>=2000&&s.E.caps.men>=60);
 for(const k of Object.keys(runs)){assert.equal(runs[k].roomEver,0,k+': room was set');assert.equal(runs[k].E.stats.room,0);
  assert.equal(runs[k].E.views().count[Z.ki.dropped],0,k+': a list lost entries');}
 const d=Object.fromEntries(Object.entries(runs).map(([k,v])=>[k,v.r.digest]));
 assert.equal(d.wasmsmall,d.wasmbig,'the core: grown = started big');
 assert.equal(d.jssmall,d.jsbig,'the twin: grown = started big');
 assert.equal(d.wasmsmall,d.jssmall,'the core = the twin');
 assert.deepEqual(runs.wasmsmall.r.tally,runs.jsbig.r.tally);
 console.log('  digest '+d.wasmsmall+' in all four; the small store grew '+s.E.stats.relayouts+' times to '+JSON.stringify(s.E.caps)+'; '+
  s.r.tally.reaches+' reaches, '+s.r.tally.groans+' groans');
});
test('Each re-layout moves the epoch on, and views from before it are not the views after',()=>{
 const W=W0(),E=S.cores.get('hdemo',{kind:'wasm',caps:{rows:64,men:4}});HO.setup(E,W);
 const e0=E.epoch,g0=S.cores.epoch,v0=E.views(),r0=E.stats.relayouts;
 HO.addRows(E,W,1500);
 assert.ok(E.stats.relayouts>r0,'a bulk add grew the store before the rows were written');
 assert.ok(E.epoch>e0&&S.cores.epoch>g0,'the epoch moved on');
 const v1=E.views();
 assert.notEqual(v1,v0,'a new views object');
 assert.ok(v1.x.buffer!==v0.x.buffer||v1.x.byteOffset!==v0.x.byteOffset,'over the new store');
 assert.equal(v1.ctrl[Z.ci.n],1540);
 /* the old views were over the core's memory before it grew: detached, they read nothing */
 assert.ok(v0.x.length===0||v0.x.buffer!==v1.x.buffer,'old views over grown memory are detached or elsewhere');
 HO.run(E,W,30);
 assert.equal(E.stats.room,0);
});
test('A list too small for a step sets room, loses the same entries in both halves, and is grown at the next boundary',()=>{
 const out={};
 for(const kind of ['wasm','js']){
  const W=HO.world(29,{rows:400,men:12,w:60,h:40}),E=S.cores.get('hdemo',{kind,caps:{rows:600,men:16,contacts:2,events:4},derive:false});
  HO.setup(E,W);
  const rec=[];let grewAt=-1;
  HO.run(E,W,120,(E2,k)=>{const v=E2.views();rec.push(v.count[Z.ki.room]);if(grewAt<0&&(E2.caps.contacts>2||E2.caps.events>4))grewAt=k;});
  out[kind]={rec,grewAt,dropped:E.views().count[Z.ki.dropped],caps:E.caps,digest:E.digest(),relayouts:E.stats.relayouts,firstRoom:rec.findIndex(x=>x)};
 }
 const w=out.wasm;
 assert.ok(w.firstRoom>=0,'a list was full');
 assert.ok(w.dropped>0,'the loss was counted');
 assert.ok(w.grewAt>w.firstRoom,'grown after the step that was full ('+w.grewAt+' after '+w.firstRoom+')');
 assert.ok(w.caps.contacts>2||w.caps.events>4);
 assert.equal(w.rec.slice(-20).every(x=>x===0),true,'room is clear once grown');
 assert.deepEqual(out.wasm.rec,out.js.rec);assert.equal(out.wasm.digest,out.js.digest,'the same truncation in both halves');
 console.log('  room first set at step '+w.firstRoom+', '+w.dropped+' entries lost, grown at step '+w.grewAt+' to '+JSON.stringify(w.caps));
});
test('A phase that grows the core\'s memory is caught by the debug assertion, which names it',()=>{
 const real=CW.instantiate(CW.loadSync('hdemo')),ex=real.exports;
 const odd={exports:Object.assign({},ex,{hd_step(){ex.hd_step();ex.memory.grow(1);}})};
 const W=HO.world(31,{rows:50,men:3}),E=S.cores.get('hdemo',{instance:odd});HO.setup(E,W);
 assert.throws(()=>HO.run(E,W,3),/the phase step grew the core's memory/);
});
test('A re-layout asked for inside a phase is refused',()=>{
 const twin=HD.spec.twin;let tried=null,E=null,before=0;
 HD.spec.twin=(v,L)=>{const t=twin(v,L),st=t.step;t.step=()=>{if(E)try{E.ensure({rows:10000});}catch(e){tried=e;}st();};return t;};
 try{const W=HO.world(37,{rows:50,men:3});E=S.cores.get('hdemo',{kind:'js',caps:{rows:64,men:4}});HO.setup(E,W);before=E.stats.relayouts;HO.run(E,W,2);}
 finally{HD.spec.twin=twin;}
 assert.ok(tried,'the re-layout was asked for');
 assert.match(String(tried.message),/inside a phase/);
 assert.equal(E.stats.relayouts,before,'nothing was laid out again inside the phase');
});

const t0=Date.now();
for(const [name,f] of tests){try{f();console.log('PASS '+name);n++;}catch(e){failed++;console.log('FAIL '+name+'\n     '+String(e.message||e).split('\n')[0]);}}
console.log(failed?failed+' hybrid growth checks failed':n+' hybrid growth checks passed in '+((Date.now()-t0)/1000).toFixed(1)+' s');
process.exitCode=failed?1:0;
