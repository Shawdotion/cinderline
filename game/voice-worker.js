/* GENERATED from src/voice-worker.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Spoken 7.279 — the voice worker: the voice model (voice-model.js) off the page's thread, one line at a time, the most
   urgent first.

   A worker of its own, not the sound worker's (sound-worker.js): a line takes a tenth of a second to half a second on
   the graphics card, and more on the processor alone, and a shot's or a room's take must not wait behind it. It loads
   onnxruntime-web, the word reader and the model the first time the page asks (voice-live.js start), and says each
   line it is sent: a flash call before a shout, a shout before priority traffic, routine last; within a rank, in the
   order they came. The page drops a line it no longer wants (overtaken, or the battle gone) before it is begun.

   The decoder runs on the graphics card where the browser offers WebGPU, on the processor's threads where not (about
   a tenth of the line's length to say it on the card, half to the whole of it on the processor: measured on the
   bench, design-work/voices-human/web). The two smaller graphs run on the processor either way.

   A line for the net is also put through the radio chain here (radio-chain.js: his mic, the set, the link, the
   listener's receiver and earphone), a tenth of a second of arithmetic kept off the page's thread; a line said before
   in the same voice and moment comes back to be chained alone. */
(function(root){
'use strict';
const W     =root;
const RANK     ={flash:0,shout:1,priority:2,routine:3,later:4};
/* (In the hull 7.286) The order of the queue: a flash call; then what is for the listener's own ears (ear: his headset,
   his crew's intercom in his earphones, the loudest speech he hears), by rank; then the rest by rank. And a line the page
   will not want after a time (by: the wall clock, ms) is dropped unsaid if its turn comes after it: a shout made too late
   to be heard with what it was for is thrown away by the page, and making it only delays every line behind it (a
   battle in the page, the decoder on the graphics card, a tank's commander's hatch: three of fifteen calls never heard
   and a crew's FIRE heard 11 s after it was said, with this queue as it was and each call as long as it was then:
   UPDATE-HULL-7286.md). */
const order=(j     )=>j.rank==='flash'?0:j.ear?1:2;
let queue       =[],busy=false,serial=0;
const post=(m     ,t        )=>W.postMessage(m,t||[]);

async function load(d     ){
 const base=d.base;
 try{
  W.importScripts(base+'vendor/onnxruntime-web/ort.min.js',base+'voice-tongue.js',base+'voice-g2p.js',base+'voice-model.js',base+'radio-chain.js');
  const ort=W.ort;
  ort.env.wasm.wasmPaths=base+'vendor/onnxruntime-web/';
  ort.env.wasm.numThreads=d.threads||2;
  try{ort.env.webgpu.powerPreference='high-performance';}catch(e){}
  let ep='wasm';
  if(d.gpu!==false&&W.navigator&&W.navigator.gpu){try{if(await W.navigator.gpu.requestAdapter({powerPreference:'high-performance'}))ep='webgpu';}catch(e){}}
  await W.CinderVoiceModel.load({ort,base:base+'assets/voice/',ep,threads:d.threads||2});
  post({type:'status',state:'ready',stats:W.CinderVoiceModel.stats});
 }catch(e     ){
  post({type:'status',state:'failed',error:String(e&&e.stack||e),stats:W.CinderVoiceModel?W.CinderVoiceModel.stats:null});
 }
 pump();
}

async function pump(){
 const VM=W.CinderVoiceModel;
 if(busy||!queue.length||!VM||!VM.ready)return;
 queue.sort((a,b)=>order(a)-order(b)||(RANK[a.rank]??3)-(RANK[b.rank]??3)||a.n-b.n);
 let job=queue.shift();
 while(job&&job.by&&Date.now()>job.by){post({type:'dropped',id:job.id});job=queue.shift();}
 if(!job)return;
 busy=true;
 try{
  if(job.type==='chain'){
   const c=W.CinderRadioChain.render(job.audio,job.sr,job.radio);
   post({type:'done',id:job.id,wet:c.audio,chain:c.info},[c.audio.buffer]);
  }else{
   const r=await VM.render(job.text,job.voice,job.moment,job.opt);
   const c=job.radio?W.CinderRadioChain.render(r.audio,r.sr,job.radio):null;
   post({type:'done',id:job.id,audio:r.audio,sr:r.sr,words:r.words,info:r.info,wet:c&&c.audio,chain:c&&c.info},c?[r.audio.buffer,c.audio.buffer]:[r.audio.buffer]);
  }
 }catch(e     ){post({type:'error',id:job.id,error:String(e&&e.stack||e)});}
 busy=false;
 pump();
}

W.onmessage=(e     )=>{
 const d=e.data||{};
 if(d.type==='load')load(d);
 else if(d.type==='say'||d.type==='chain'){queue.push({...d,n:++serial});pump();}
 else if(d.type==='drop'){const was=queue.length;queue=queue.filter(q=>q.id!==d.id);if(queue.length<was)post({type:'dropped',id:d.id});}
};
})(typeof globalThis!=='undefined'?globalThis:this);
