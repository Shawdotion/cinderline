/* Hybrid H0 — the deterministic maths kit (HYBRID.md §5): its two halves give the same bits, and both are as good as
   V8's own Math.

   - dmath.js and the Rust half (rust/dmath, through a core's dm_batch) agree to the bit on every input: 200,000 a
     function, over the ranges a core uses and well beyond (signed zeros, subnormals, huge and tiny arguments, the
     edges of exp's range, multiples of pi/2);
   - against V8's Math (Node's): exp, ln, log10, sin, cos, atan, atan2 and hypot the same bits; pow within one ulp; so
     a core loses nothing a man could notice by using the kit, and gains that it is the same in every engine and year;
   - since Stage 2's M0, when the simulation itself moved onto the kit (STAGE2-PLAN §5.1 item 12): tan, acos, cbrt,
     expm1 and tanh the same bits as V8's too, and sin, cos and tan of LARGE arguments (2^20 to 2^1023, past the
     medium reduction, where the kit now reduces as V8 does, by Payne and Hanek) the same bits as V8's;
   - jmin, jmax, clamp and jsign are JavaScript's Math.min, Math.max and Math.sign to the bit, -0 and NaN included
     (f64::min, max and signum are not), and the kit's livingDice is living.js's S.livingDice;
   - the batch table (dm_batch / D.batch) names the same function at every index in both halves.

   A few seconds. node tests/test-hybrid-dmath.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,D=CinderDMath,CW=CinderWasm;
const tests=[];let n=0,failed=0;
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const cores=JSON.parse(JSON.stringify(fs.readdirSync(base+'wasm').filter(f=>/\.json$/.test(f)).map(f=>f.replace(/\.json$/,''))));
assert.ok(cores.length>0,'no core in wasm/');
const core=CW.loadSync(cores[0]);
assert.ok(core,cores[0]+' loads ('+(CW.why[cores[0]]||'')+')');
const ex=core.exports,p=core.manifest.prefix;

let seed=20261016;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const N=+process.env.N||200000;
function batch(f,a,b){
 const n=a.length,bytes=n*8;
 const pa=ex[p+'alloc'](bytes)>>>0,pb=ex[p+'alloc'](bytes)>>>0,po=ex[p+'alloc'](bytes)>>>0;
 new Float64Array(ex.memory.buffer,pa,n).set(a);new Float64Array(ex.memory.buffer,pb,n).set(b);
 ex.dm_batch(f,pa,pb,po,n);
 const out=new Float64Array(ex.memory.buffer,po,n).slice();
 ex[p+'free'](pa,bytes);ex[p+'free'](pb,bytes);ex[p+'free'](po,bytes);
 return out;
}
function ulps(a,b){
 if(Object.is(a,b)||(a!==a&&b!==b))return 0;
 const f=new Float64Array([a,b]),i=new BigInt64Array(f.buffer);let x=i[0],y=i[1];
 if(x<0n)x=-0x8000000000000000n-x;if(y<0n)y=-0x8000000000000000n-y;const d=x-y;return Number(d<0n?-d:d);
}
const same=(a,b)=>Object.is(a,b)||(a!==a&&b!==b);
const specials=[0,-0,1,-1,0.5,-0.5,2,1e-300,-1e-300,5e-324,-5e-324,2.2250738585072014e-308,1e308,-1e308,Infinity,-Infinity,NaN,
 709.782712893384,709.79,-745.1332191019411,-745.14,Math.PI,Math.PI/2,-Math.PI/2,Math.PI/4,1e6,-1e6,3e7,-3e7];
const CASES=[
 {name:'exp',v8:Math.exp,gen:()=>(r()-.5)*1500,tol:0},
 {name:'ln',v8:Math.log,gen:()=>Math.pow(10,(r()-.5)*600),tol:0},
 {name:'log10',v8:Math.log10,gen:()=>Math.pow(10,(r()-.5)*600),tol:0},
 {name:'sin',v8:Math.sin,gen:()=>r()<0.2?Math.floor((r()-.5)*2000)*Math.PI/2:(r()-.5)*1e5,tol:0},
 {name:'cos',v8:Math.cos,gen:()=>r()<0.2?Math.floor((r()-.5)*2000)*Math.PI/2:(r()-.5)*1e5,tol:0},
 {name:'atan',v8:Math.atan,gen:()=>(r()-.5)*Math.pow(10,Math.floor(r()*8)-3),tol:0},
 {name:'atan2',v8:Math.atan2,gen:()=>(r()-.5)*1000,gen2:()=>(r()-.5)*1000,tol:0},
 {name:'pow',v8:Math.pow,gen:()=>r()*100,gen2:()=>(r()-.5)*20,tol:1},
 {name:'hypot',v8:Math.hypot,gen:()=>(r()-.5)*Math.pow(10,Math.floor(r()*6)-2),gen2:()=>(r()-.5)*Math.pow(10,Math.floor(r()*6)-2),tol:0},
 {name:'norm',v8:(x,y)=>Math.sqrt(x*x+y*y),gen:()=>(r()-.5)*100,gen2:()=>(r()-.5)*100,tol:0},
 {name:'jsign',v8:Math.sign,gen:()=>r()<0.1?(r()<0.5?0:-0):(r()-.5)*10,tol:0},
 {name:'jmin',v8:Math.min,gen:()=>r()<0.1?(r()<0.5?0:-0):(r()-.5)*10,gen2:()=>r()<0.1?(r()<0.5?0:-0):(r()-.5)*10,tol:0},
 {name:'jmax',v8:Math.max,gen:()=>r()<0.1?(r()<0.5?0:-0):(r()-.5)*10,gen2:()=>r()<0.1?(r()<0.5?0:-0):(r()-.5)*10,tol:0},
 {name:'clamp',v8:(x,y)=>Math.max(-1,Math.min(y,x)),gen:()=>(r()-.5)*10,gen2:()=>r()<0.1?-0:(r()-.5)*10,tol:0},
 /* M0's additions, and the large arguments of the trigonometric functions (any binary exponent from 20 to 1023) */
 {name:'tan',v8:Math.tan,gen:()=>r()<0.2?Math.floor((r()-.5)*2000)*Math.PI/2:(r()-.5)*1e5,tol:0},
 {name:'acos',v8:Math.acos,gen:()=>r()<0.05?(r()-.5)*4:r()*2-1,tol:0},
 {name:'cbrt',v8:Math.cbrt,gen:()=>(r()-.5)*Math.pow(10,(r()-.5)*640),tol:0},
 {name:'expm1',v8:Math.expm1,gen:()=>r()<0.5?(r()-.5)*4:(r()-.5)*1500,tol:0},
 {name:'tanh',v8:Math.tanh,gen:()=>r()<0.5?(r()-.5)*4:(r()-.5)*60,tol:0},
 ...['sin','cos','tan'].map(fn=>({name:fn+' (large arguments)',fn,v8:Math[fn],gen:()=>(r()<0.5?1:-1)*(1+r())*Math.pow(2,20+Math.floor(r()*1004)),tol:0})),
];
test('The batch table names the same functions in both halves',()=>{
 assert.equal(D.BATCH_NAMES.length,20);
 for(const c of CASES)assert.ok(D.BATCH_NAMES.includes(c.fn||c.name),c.name+' is in the kit\'s batch table');
 assert.ok(D.BATCH_NAMES.includes('livingDice'));
});
const results={};
for(const c of CASES)test(c.name+': the JavaScript and Rust halves agree to the bit; '+(c.tol?'within '+c.tol+' ulp of':'the same bits as')+' V8\'s Math',()=>{
 const f=D.BATCH_NAMES.indexOf(c.fn||c.name);
 const a=new Float64Array(N),b=new Float64Array(N);
 for(let i=0;i<N;i++){a[i]=i<specials.length?specials[i]:c.gen();b[i]=c.gen2?(i<specials.length?specials[(i*7)%specials.length]:c.gen2()):0;}
 const w=batch(f,a,b),js=D.batch(f,a,b,new Float64Array(N));
 let mismatch=0,first=null,maxU=0,sameV8=0,m=0;
 for(let i=0;i<N;i++){
  if(!same(js[i],w[i])){mismatch++;if(!first)first={x:a[i],y:b[i],js:js[i],wasm:w[i]};}
  if(i>=specials.length){const v=c.gen2?c.v8(a[i],b[i]):c.v8(a[i]);const u=ulps(js[i],v);m++;if(u===0)sameV8++;if(u>maxU)maxU=u;}
 }
 results[c.name]={mismatch,maxUlpVsV8:maxU,sameAsV8:+(sameV8/m*100).toFixed(2)};
 assert.equal(mismatch,0,c.name+': the halves differ, first at '+JSON.stringify(first));
 assert.ok(maxU<=c.tol,c.name+': '+maxU+' ulp from V8 (allowed '+c.tol+')');
});
test('jmin, jmax, clamp and jsign keep -0 and NaN as JavaScript does, in both halves',()=>{
 const xs=[0,-0,NaN,1,-1],a=[],b=[];for(const x of xs)for(const y of xs){a.push(x);b.push(y);}
 const A=Float64Array.from(a),Bv=Float64Array.from(b);
 for(const [name,v8] of [['jmin',Math.min],['jmax',Math.max],['jsign',x=>Math.sign(x)],['clamp',(x,y)=>Math.max(-1,Math.min(y,x))]]){
  const f=D.BATCH_NAMES.indexOf(name),w=batch(f,A,Bv);
  for(let i=0;i<A.length;i++){const want=v8(A[i],Bv[i]);assert.ok(same(w[i],want),name+'('+A[i]+', '+Bv[i]+'): core '+w[i]+', JavaScript '+want);
   assert.ok(same(D[name](A[i],...(name==='clamp'?[-1,Bv[i]]:[Bv[i]])),name==='clamp'?Math.max(-1,Math.min(Bv[i],A[i])):want));}
 }
 assert.ok(Object.is(D.jsign(-0),-0)&&Object.is(D.jmin(0,-0),-0)&&Object.is(D.jmax(-0,0),0));
});
test('The kit\'s dice are living.js\'s, in both halves',()=>{
 const f=D.BATCH_NAMES.indexOf('livingDice'),M=20000,a=new Float64Array(M),b=new Float64Array(M);
 for(let i=0;i<M;i++){a[i]=Math.floor(r()*4e9)-2e9;b[i]=Math.floor(r()*1e6);}
 const w=batch(f,a,b);let bad=0;
 for(let i=0;i<M;i++){const g=S.livingDice(a[i],b[i],3);if(!same(g,w[i])||!same(g,D.livingDice(a[i],b[i],3)))bad++;}
 assert.equal(bad,0,'livingDice: the halves and living.js differ '+bad+' times');
 results.livingDice={mismatch:bad};
});

const t0=Date.now();
for(const [name,f] of tests){try{f();console.log('PASS '+name);n++;}catch(e){failed++;console.log('FAIL '+name+'\n     '+String(e.message||e).split('\n')[0]);}}
console.log('  '+JSON.stringify(results));
console.log(failed?failed+' hybrid kit checks failed':n+' hybrid kit checks passed in '+((Date.now()-t0)/1000).toFixed(1)+' s');
process.exitCode=failed?1:0;
