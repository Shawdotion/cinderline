/* GENERATED from src/depot-worker.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Field Kit 3.1 — the depot's week, off the page's thread.

   A week at the depot is not a few lines of arithmetic any more: every range day is fired a detail at a
   time and every exercise is fought, in the simulation, and a founding course of a hundred and twenty men
   takes the better part of a minute to put through one of them. Done on the page, the page stopped for
   that long. Done here, it keeps drawing and says how far the week has got.

   This worker loads the same files the simulation and the campaign are made of — the page's own list,
   read from index.html, up to the first file that draws anything — and runs one campaign step on a copy of
   the campaign: a founding week, a week held on the line, or an operation's outcome. The copy comes back
   and replaces the page's. It is the same code on the same state, so the result is the one the page would
   have got. */
'use strict';
let ready     =null;
function load(){
 if(ready)return ready;
 const xhr=new XMLHttpRequest();
 xhr.open('GET','index.html',false);xhr.send(null);
 const list=[...String(xhr.responseText).matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
 const stop=list.indexOf('portraits.js');
 importScripts(...list.slice(0,stop<0?list.length:stop));
 ready=true;
 return ready;
}
self.onmessage=e=>{
 const {id,op,campaign,outcome}=e.data||{};
 try{
  load();
  const C=self.CinderCampaign;
  let last=0;
  self.CinderProgress=(p     )=>{
   const now=Date.now();if(now-last<120)return;last=now;
   postMessage({id,type:'progress',text:p&&p.text||''});
  };
  let report=null;
  if(op==='founding')report=C.foundingWeek(campaign);
  else if(op==='hold')report=C.holdLine(campaign);
  else if(op==='outcome')report=C.applyOutcome(campaign,outcome);
  else throw new Error('Unknown step: '+op);
  self.CinderProgress=null;
  postMessage({id,type:'done',campaign,report:report&&JSON.parse(JSON.stringify(report))});
 }catch(err     ){
  postMessage({id,type:'error',message:String(err&&err.stack||err)});
 }
};
