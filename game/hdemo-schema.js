/* GENERATED from src/hdemo-schema.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Hybrid H0 — the demonstration core's layout and revision (rust/hdemo; its twin is hdemo-twin.js). Tests only: the
   game does not load it (index.html does not name it).

   The schema text is the core's column list, letter for letter: rust/hdemo/src/lib.rs gives the same list to zrow's
   store! macro, which writes the same text, and the core refuses to bind a store whose hash is not its own. Change a
   column here and there together, then node build-wasm.cjs (test-hybrid-stale.cjs says so if you forget: this file is
   in the core's twinHash).

   Sections: the fixed block (the control block's numbers, the counters with the room word first, the parameters);
   the rows (live count ctrl[4]); the men the rows meet (ctrl[5]), written by the host before a step, with what the
   step asked of each (mdx, mdy, mcnt) out; the step's events, 8 numbers each (ctrl[6]); the step's man-row contacts
   (ctrl[7]). Positions and times are f64, velocity and heading f32 (as Appendix A's row has them). */
(function(root){
'use strict';
const SCHEMA='hdemo/1'+
 '|fixed;ctrl:f64*16;count:u32*16;param:f64*16;'+
 '|rows@4;x:f64;y:f64;px:f64;py:f64;tx:f64;ty:f64;E:f64;ph:f64;vx:f32;vy:f32;hx:f32;hy:f32;vmax:f32;rad:f32;rid:i32;flag:u16;cnt:u8;'+
 '|men@5;mx:f64;my:f64;mdx:f64;mdy:f64;mr:f32;mid:i32;mcnt:u16;'+
 '|events@6;ev:f64*8;'+
 '|contacts@7;crow:u32;cman:u32;cnx:f32;cny:f32;cov:f32;';
/* The core's revision: rust/hdemo's REV (hd_version) must be the same. */
const REV=1;
const PREFIX='hd_';
const CTRL=['time','dt','w','h','n','m','nEv','nCt','tick','seed','groanSec','spare11','spare12','spare13','spare14','spare15'];
const COUNT=['room','dropped','rowContacts','manContacts','wallStops','reaches','groans','low','steps','spare9','spare10','spare11',
 'spare12','spare13','spare14','spare15'];
const PARAM=['cell','tau','near','wobble','wfreq','reachE','eDecay','groan0','groanEvery','square','manShare','low','gait','moving','eKick',
 'spare15'];
/* What a step uses unless the host says otherwise (EST throughout: a demonstration, not a model of anything). */
const PARAMS={cell:2,tau:0.4,near:2,wobble:0.3,wfreq:0.7,reachE:0.5,eDecay:8,groan0:35,groanEvery:1,square:16,manShare:0.25,low:0.45,
 gait:0.75,moving:0.3,eKick:1};
const FLAG={ON:1,LOW:2,DESIRE:4,HELD:8};
const ROOM={contacts:1,events:2};
const EV={groan:1,reach:3};
const EVW=8;
const ci=Object.fromEntries(CTRL.map((n,i)=>[n,i])),ki=Object.fromEntries(COUNT.map((n,i)=>[n,i])),pi=Object.fromEntries(PARAM.map((n,i)=>[n,i]));
/* The phases of a step, in order, and the columns each writes (HYBRID §7.4: one writer a column, so a phase's write
   set is known, and the engine copies it before each call to restore it if the call traps). */
const PHASES=[
 {name:'begin',args:1,writes:['ctrl','count','px','py','mdx','mdy','mcnt']},
 {name:'step',writes:['ctrl','count','x','y','vx','vy','hx','hy','E','cnt','mdx','mdy','mcnt','ev','crow','cman','cnx','cny','cov']},
 {name:'groans',writes:['ctrl','count','ev']}
];
/* The counters the sampled shadow waits for (HYBRID §7.2): every branch worth checking has run in a sampled step. */
const COVERAGE=['rowContacts','manContacts','wallStops','reaches','groans','low'];
const CAPS={rows:256,men:16,events:512,contacts:256};
/* The lists a step fills are sized from what can fill them, so that a store grown from a small start never truncates
   one (HYBRID A.6): a man's disc is touched by at most about 16 rows, and the events of a step are at most a reach for
   each of those contacts and a groan a row. */
function derive(c     ){
 const out=Object.assign({},c);
 out.contacts=Math.max(out.contacts||0,16*(out.men||0));
 out.events=Math.max(out.events||0,16*(out.men||0)+(out.rows||0)+64);
 return out;
}
const C=typeof CinderWasm!=='undefined'?CinderWasm:require('./wasm-core.js');
const S0=C.schema(SCHEMA);
const layout=(caps     )=>C.layout(S0,Object.assign({},CAPS,caps||{}));
const api={SCHEMA,REV,PREFIX,HASH:S0.hash,schema:S0,CTRL,COUNT,PARAM,PARAMS,FLAG,ROOM,EV,EVW,ci,ki,pi,PHASES,COVERAGE,CAPS,derive,layout};
root.CinderHDemoSchema=api;
if(typeof module==='object'&&module&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
