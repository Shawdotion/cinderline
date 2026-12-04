/* Hybrid H0 — a trap in mid-battle (HYBRID.md §7.4, HY-14).

   A core is built with panic = abort, so a failed bounds check inside a phase is `unreachable`, thrown out of the call
   with the store half written. The engine catches it, stands the core down for the battle, and the twin carries on.
   With no special build: the test hands the engine the real module, wrapped so that at one step, inside the call and
   after the engine's own capacity check, the control block says there are a hundred more rows than the store holds;
   the core's own bounds check aborts on the first row past the end. Then:
   - with the phase's write set copied before the call (the engine's default under 1 MB), the copy is put back and the
     twin runs the phase: the battle's digest is the twin-only battle's, and the stats say trap, the phase, the step,
     identical: true — in the body phase, in the first phase of a step (begin) and in the last (groans);
   - with the copy forced off, the twin carries on from the store as the core left it: the battle goes on, the stats
     say identical: false and name the phase, and the digest is not the twin-only one (which is what the copy is for);
   - neither leaves a NaN in the store;
   - a count past its capacity before a call is the host's bug, caught by the engine before the core sees it: an error
     naming the section, and the core is not stood down for it.

   Shape and direction, about two seconds. node tests/test-hybrid-trap.cjs */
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
const STEPS=+process.env.STEPS||450;
const W0=()=>HO.world(11,{rows:260,men:10,adds:[[150,120,4]]});
function battle(opts){const W=W0(),E=S.cores.get('hdemo',opts);HO.setup(E,W);const r=HO.run(E,W,STEPS);return{E,r};}
/* The real module, its phase `phase` wrapped: at its k-th call (or the first after it on which the phase will do any
   work: groans speaks once a second) the row count is pushed past the store's end for the length of the call, so the
   core's own bounds check traps. */
function trapping(phase,k){
 const real=CW.instantiate(CW.loadSync('hdemo')),ex=real.exports;let calls=0,E=null,done=false;
 const works=v=>phase!=='groans'||Math.floor(v.ctrl[Z.ci.time]/v.param[Z.pi.groanEvery])!==v.ctrl[Z.ci.groanSec];
 const odd={exports:Object.assign({},ex,{['hd_'+phase](...a){
  if(++calls<k||done||!works(E.views()))return ex['hd_'+phase](...a);
  done=true;
  const v=E.views(),was=v.ctrl[Z.ci.n];v.ctrl[Z.ci.n]=E.caps.rows+100;
  try{return ex['hd_'+phase](...a);}finally{E.views().ctrl[Z.ci.n]=was;}
 }})};
 return{odd,bind(e){E=e;},calls:()=>calls};
}
function noNaN(E){
 const v=E.views(),L=E.L,rows=v.ctrl[Z.ci.n];
 for(const c of L.cols){if(c.type!=='f64'&&c.type!=='f32')continue;const s=L.sections[c.sec];
  const end=s.name==='rows'?rows*c.w:s.count>=0?v.ctrl[s.count]*c.w:v[c.name].length;
  for(let i=0;i<end;i++)if(v[c.name][i]!==v[c.name][i])return c.name+'['+i+']';}
 return null;
}
let ref=null;
const twinOnly=()=>ref||(ref=battle({kind:'js'}).r.digest);

for(const [phase,k] of [['step',200],['begin',120],['groans',300]])test('A trap in '+phase+' at step '+k+': the twin carries on, and the battle is the twin\'s to the bit',()=>{
 const W=W0(),t=trapping(phase,k);
 const E=S.cores.get('hdemo',{instance:t.odd});t.bind(E);
 assert.equal(E.kind,'wasm');
 HO.setup(E,W);const r=HO.run(E,W,STEPS);
 assert.ok(t.calls()>=k,'the wrapped phase ran');
 assert.equal(E.kind,'js','the core is stood down');
 assert.ok(E.stats.trap,'a trap is recorded');
 assert.equal(E.stats.trap.phase,phase);assert.ok(E.stats.trap.step>=k&&E.stats.trap.step<k+31,'trapped at step '+E.stats.trap.step);
 assert.match(E.stats.trap.message,/unreachable/i);
 assert.equal(E.stats.identical,true);assert.equal(E.stats.stoodDown,true);
 assert.equal(r.digest,twinOnly(),'the battle after the trap is the twin-only battle');
 assert.equal(noNaN(E),null,'a NaN in the store: '+noNaN(E));
 console.log('  '+E.stats.why+'; digest '+r.digest+' as the twin-only battle');
});
test('Without the write set copied: the battle goes on, no longer identical, and says so',()=>{
 const W=W0(),t=trapping('step',200);
 const E=S.cores.get('hdemo',{instance:t.odd,writeSetCopy:false});t.bind(E);
 HO.setup(E,W);const r=HO.run(E,W,STEPS);
 assert.equal(E.kind,'js');assert.equal(E.stats.identical,false);assert.equal(E.stats.trap.phase,'step');
 assert.notEqual(r.digest,twinOnly(),'the rows moved twice in the trapped step, so the battle is not the twin-only one');
 assert.equal(noNaN(E),null,'a NaN in the store: '+noNaN(E));
 console.log('  identical: false, phase '+E.stats.trap.phase+', digest '+r.digest+' against '+twinOnly());
});
test('A count past its capacity is caught before the call, as the host\'s bug, not as a trap',()=>{
 const W=W0(),E=S.cores.get('hdemo',{kind:'wasm'});
 assert.equal(E.kind,'wasm');
 HO.setup(E,W);HO.run(E,W,10);
 const v=E.views();v.ctrl[Z.ci.n]=E.caps.rows+1;
 assert.throws(()=>{for(let i=0;i<Z.PHASES.length;i++)E[Z.PHASES[i].name](...(i===0?[1/30]:[]));},/rows count \d+ is past its capacity/);
 assert.equal(E.stats.trap,null);assert.equal(E.kind,'wasm','the core is not stood down for the host\'s bug');
});

const t0=Date.now();
for(const [name,f] of tests){try{f();console.log('PASS '+name);n++;}catch(e){failed++;console.log('FAIL '+name+'\n     '+String(e.message||e).split('\n')[0]);}}
console.log(failed?failed+' hybrid trap checks failed':n+' hybrid trap checks passed in '+((Date.now()-t0)/1000).toFixed(1)+' s');
process.exitCode=failed?1:0;
