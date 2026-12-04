/* GENERATED from src/depot-async.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Field Kit 3.1 — running a campaign step in the background (depot-worker.js).

   `CinderCampaign.stepAsync(c, op, extra, onProgress)` runs a founding week ('founding'), a week held on
   the line ('hold') or an operation's outcome ('outcome', extra = the outcome) off the page's thread, then
   writes the result into `c` in place, so everything holding the campaign still holds it. It resolves to
   the step's report. Where a worker cannot be had — the page opened from a file, an old browser — it runs
   the step here instead, after letting the page draw once, and resolves the same way. Only one step runs
   at a time. */
(function(root){
'use strict';
const C=root.CinderCampaign;
if(!C)return;
let worker     =null,broken=false,serial=0,busy     =null;
function getWorker(){
 if(broken||typeof Worker==='undefined'||!root.location||root.location.protocol==='file:')return null;
 if(worker)return worker;
 try{worker=new Worker('depot-worker.js');}catch(e){broken=true;worker=null;}
 return worker;
}
function replaceInPlace(c     ,next     ){
 for(const k of Object.keys(c))if(!(k in next))delete c[k];
 Object.assign(c,next);
}
function runHere(c     ,op     ,extra     ){
 if(op==='founding')return C.foundingWeek(c);
 if(op==='hold')return C.holdLine(c);
 if(op==='outcome')return C.applyOutcome(c,extra);
 return null;
}
C.stepBusy=()=>!!busy;
C.stepAsync=function(c     ,op     ,extra     ,onProgress     ){
 if(busy)return busy.then(()=>C.stepAsync(c,op,extra,onProgress));
 const w=getWorker();
 const run=w?new Promise((resolve,reject)=>{
  const id=++serial;
  const onMessage=(e     )=>{
   const m=e.data||{};if(m.id!==id)return;
   if(m.type==='progress'){if(onProgress)try{onProgress(m.text);}catch(err){}return;}
   w.removeEventListener('message',onMessage);w.removeEventListener('error',onError);
   if(m.type==='done'){replaceInPlace(c,m.campaign);resolve(m.report);}
   else reject(new Error(m.message||'The step failed.'));
  };
  const onError=(e     )=>{w.removeEventListener('message',onMessage);w.removeEventListener('error',onError);
   broken=true;worker=null;try{w.terminate();}catch(err){}reject(e);};
  w.addEventListener('message',onMessage);w.addEventListener('error',onError);
  w.postMessage({id,op,campaign:c,outcome:op==='outcome'?extra:undefined});
 }).catch(err=>{
  /* The worker could not do it: do it here, where it would have been done anyway. */
  if(typeof console!=='undefined')console.warn('Campaign step ran on the page:',err&&err.message||err);
  return runHere(c,op,extra);
 }):new Promise(resolve=>setTimeout(()=>resolve(runHere(c,op,extra)),30));
 busy=run.finally(()=>{busy=null;});
 return run;
};
})(typeof globalThis!=='undefined'?globalThis:this);
