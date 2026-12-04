/* GENERATED from src/town-worker.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* town-worker.js — Stage 2, K4 (STAGE2-PLAN.md §5.5; R32): the town's pre-roll off the page's thread. Exact.

   A FIRST NIGHT starts on a town run from its first case to the first call the police attend (town-lod.js
   S.townPreroll): at a standard town that is seconds of the page standing still, and more as towns grow. Here it runs in
   a worker, by depot-async.js's pattern: the worker loads the page's own list of files (index.html, up to the first file
   that draws), runs the same S.townPreroll on the same spec and posts the town back; the page revives it (its event heap
   a heap again, S.townRevive) and keeps it, keyed by (seed, spec), until the battle that asked for it takes it
   (S.townPrerollCached, which S.firstNightPreroll asks first). It is the same code on the same dice, so the town that
   comes back is the one the page would have made: the same digest either way (test-living-2-know.cjs runs it through a
   real thread and compares). Where a worker cannot be had (the page opened from a file, an old browser, a town that
   would not cross) it runs here, after letting the page draw once, and resolves the same way.

   This file is both: loaded by the page, it defines S.townPrerollAsync; started as a worker (new Worker('town-worker.js'))
   it loads the files and answers.

   S.townWorkerModel.on is the switch (S.living2ExactSwitches): off, the pre-roll runs on the page as before. */
(function(root){
'use strict';
/* ---- as a worker ---- */
if(typeof root.importScripts==='function'&&typeof root.CinderSim==='undefined'){
 let ready=false;
 const load=()=>{
  if(ready)return;
  const xhr=new XMLHttpRequest();xhr.open('GET','index.html',false);xhr.send(null);
  const list=[...String(xhr.responseText).matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
  const stop=list.indexOf('portraits.js');
  root.importScripts(...list.slice(0,stop<0?list.length:stop));
  ready=true;
 };
 root.onmessage=e=>{
  const {id,spec,opts}=e.data||{};
  try{
   load();
   const S=root.CinderSim.Simulation,t0=Date.now();
   const R=S.townPreroll(spec,opts);
   root.postMessage({id,type:'done',result:R,ms:Date.now()-t0});
  }catch(err     ){root.postMessage({id,type:'error',message:String(err&&err.message||err)});}
 };
 return;
}
/* ---- on the page ---- */
const S=root.CinderSim&&root.CinderSim.Simulation;if(!S)return;
const TW=Object.assign(S.townWorkerModel||(S.townWorkerModel={on:true}),{cache:new Map(),stats:{worker:0,inline:0,taken:0,failed:0,lastMs:null}});
let worker     =null,broken=false,serial=0;
function getWorker(){
 if(broken||typeof root.Worker==='undefined'||!root.location||root.location.protocol==='file:')return null;
 if(worker)return worker;
 try{worker=new root.Worker('town-worker.js');}catch(e){broken=true;worker=null;}
 return worker;
}
/* Grown or not is part of the town (town-grow.js S.townGrowAsked: the spec's own word, else the battle's settings). The
   worker has no settings, so the page names it in the spec; the battle's lookup, which passes none, is answered by its
   settings (release 6.3: without this a grown FIRST NIGHT in the page took the worker's filler town and Stage 1's
   district). */
const grownOf=(spec     )=>spec&&spec.grown!=null?!!spec.grown:!!(S.settings&&S.settings.town&&S.settings.town.grown);
const keyOf=(spec     ,opts     )=>JSON.stringify([spec&&spec.seed|0,spec&&spec.size||'standard',grownOf(spec),opts||{}]);
S.townPrerollKey=keyOf;
function runHere(spec     ,opts     ){TW.stats.inline++;return S.townPreroll(spec,opts);}
/* The pre-roll, off the page when it can be: resolves to S.townPreroll's {town, call, tries, fizzled, seedPerson}. */
S.townPrerollAsync=function(spec     ,opts     ){
 spec=spec||{};
 if(!TW.on)return Promise.resolve(S.townPreroll(spec,opts));
 const k=keyOf(spec,opts);
 if(TW.cache.has(k))return Promise.resolve(TW.cache.get(k));
 const w=getWorker();
 const run=w?new Promise((resolve,reject)=>{
  const id=++serial;
  const onMessage=(e     )=>{const m=e.data||{};if(m.id!==id)return;
   w.removeEventListener('message',onMessage);w.removeEventListener('error',onError);
   if(m.type==='done'){const R=m.result;if(R&&R.town)S.townRevive(R.town);TW.stats.worker++;TW.stats.lastMs=m.ms;resolve(R);}
   else reject(new Error(m.message||'The pre-roll failed.'));};
  const onError=(e     )=>{w.removeEventListener('message',onMessage);w.removeEventListener('error',onError);broken=true;worker=null;try{w.terminate();}catch(err){}reject(e);};
  w.addEventListener('message',onMessage);w.addEventListener('error',onError);
  w.postMessage({id,spec,opts:opts||{}});
 }).catch(err=>{
  TW.stats.failed++;
  if(typeof console!=='undefined')console.warn('Town pre-roll ran on the page:',err&&err.message||err);
  return runHere(spec,opts);
 }):new Promise(resolve=>setTimeout(()=>resolve(runHere(spec,opts)),30));
 return run.then(R=>{TW.cache.set(k,R);return R;});
};
/* A pre-rolled town for this spec, taken once (a battle changes the town it is given). */
S.townPrerollCached=function(spec     ,opts     ){
 if(!TW.on)return null;
 const k=keyOf(spec,opts),R=TW.cache.get(k);
 if(!R)return null;
 TW.cache.delete(k);TW.stats.taken++;return R;
};
/* FIRST NIGHT's, with the arguments S.firstNightPreroll passes (town-lod.js), so the battle finds it. */
S.firstNightPrerollAsync=function(spec     ){
 spec=spec||{};
 /* (6.3.2) LATER IN THE NIGHT runs on in the worker too, in the options only when asked for (town-lod.js runOn). */
 const op     ={maxHours:spec.maxHours||5,tries:spec.tries||6,seedOpts:spec.seedOpts};if(spec.later)op.later=spec.later;
 return S.townPrerollAsync({seed:spec.seed|0,size:spec.size||'standard',grown:!!spec.grown},op);
};
})(typeof globalThis!=='undefined'?globalThis:this);
