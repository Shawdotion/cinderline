/* GENERATED from src/why-layers.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The why (On sight 7.395), its first half: the ladder of layers a shot climbs, kept as the battle loads.

   Whether a man fires is decided by a chain of methods, and every one of them is a ladder: a file keeps the method as
   it found it, installs its own and calls the old one from it, so a shot asked for at the top passes down through
   every file that has an opinion about it (sixty-odd for the shot, sixteen for the choice of target) and any of them
   can stop it by not calling the one beneath. Read from the outside there is only the top rung, and a man who sees an
   enemy and does not fire says nothing about which rung kept the round in the rifle.

   So this file is loaded straight after sim.js, before anybody wraps anything, and turns the chain's methods into
   doors that remember who came through them: each wrap a file installs is kept in S.whyLayers with the file and line
   that installed it, and is itself wrapped once, by a function that calls straight through. Only when a watched man
   (S.whyWatch.men, set by why.ts) makes the call does the rung note that it was reached and what it returned, into one
   frame per call: the rungs it went down, outermost first, the answer each gave, and whether a round left (the
   battle's shot count). A frame that never reached the bottom was stopped by the deepest rung it reached.

   Nothing here changes anything: the same function is called with the same arguments and `this`, its answer is
   returned unchanged, and nothing draws on a die; a battle watched and the same battle unwatched are the same to the
   bit (test-onsight-7395.cjs). Unwatched, a rung costs one comparison and one call.

   A DEVELOPER'S INSTRUMENT (decided 2026-12-20). It is loaded with every page but installs itself only in a developer's:
   with the global CINDER_DEV true (the tools in tools/ai set it before they load the battle), `dev` in the page's
   address (index.html?dev), or `cinderline.dev` set to 'on' in the browser (localStorage). Anywhere else this file, why.ts
   and why-ui.ts do nothing at all: the chain's methods stay the battle's own, and a game played carries none of it. */
(function(root     ){
'use strict';
if(!root.CinderSim)return;
function devOn(){
 if(root.CINDER_DEV===true)return true;
 try{const L=root.location;if(L&&/[?&]dev(=(1|on|true))?(&|$)/.test(String(L.search||'')+'&'+String(L.hash||'').replace(/^#/,'')))return true;}catch(e){/* no address */}
 try{if(root.localStorage&&root.localStorage.getItem('cinderline.dev')==='on')return true;}catch(e){/* no storage */}
 return false;
}
if(!devOn())return;
const P=root.CinderSim.Simulation.prototype;
/* The shot's chain, top to bottom of a step: whom he shoots at, the shot, whether his weapon is on it, whether it is
   up, whether he lets the round go now. */
const CHAIN=['selectTarget','shoot','shotGate','raiseGate','pressHold'];
const LAYERS     ={};
const W     ={n:0,men:new Set(),frame:null,note:null};
/* The file and line that ran the code which made this Error: the first frame of the stack outside this file and
   why.ts. Line and column are the TypeScript's own (the build keeps both). */
const SELF=/why-layers\.|why\.js|why\.ts/;
function writer(stack     ){
 const lines=String(stack||'').split('\n');
 for(let i=1;i<lines.length;i++){
  const s=lines[i];if(SELF.test(s))continue;
  const m=/([A-Za-z0-9_.\-]+)\.(?:js|ts|cjs)(?:\?[^:)]*)?:(\d+):(\d+)/.exec(s);
  if(!m)continue;
  const fn=/at\s+(?:new\s+)?([^\s(]+)\s*\(/.exec(s);
  return{file:m[1]+'.ts',line:+m[2],fn:fn?fn[1].replace(/^Simulation\./,'P.'):''};
 }
 return{file:'?',line:0,fn:''};
}
function rung(name        ,f     ,layer     ){
 return function(         ){
  if(W.n===0||!W.men.has(arguments[0]))return f.apply(this,arguments);
  const up=W.frame;
  if(up&&up.name===name&&up.u===arguments[0]){up.path.push(layer);const r=f.apply(this,arguments);up.ret.push(layer,r);return r;}
  const sim=this,fr     ={name,u:arguments[0],arg:arguments[1],path:[layer],ret:[],writes:[],up,t:sim.time,tick:sim.tick,
   shots:sim.stats?sim.stats.shots:0,r:undefined,fired:false};
  W.frame=fr;let r;
  try{r=f.apply(this,arguments);fr.ret.push(layer,r);}
  finally{W.frame=up;}
  fr.r=r;fr.fired=!!sim.stats&&sim.stats.shots>fr.shots;
  if(W.note)W.note(sim,fr);
  return r;
 };
}
for(const name of CHAIN){
 const L       =LAYERS[name]=[];
 const had=Object.getOwnPropertyDescriptor(P,name);
 let impl=P[name];
 if(typeof impl==='function'){const layer={file:'sim.ts',line:0,base:true,name};L.push(layer);impl=rung(name,impl,layer);}
 Object.defineProperty(P,name,{configurable:true,enumerable:had?!!had.enumerable:true,
  get(){return impl;},
  set(f     ){
   const at=writer(new Error().stack),layer={file:at.file,line:at.line,base:!L.length,name};
   L.push(layer);impl=typeof f==='function'?rung(name,f,layer):f;
  }});
}
const S=root.CinderSim.Simulation;
S.whyLayers=LAYERS;S.whyWatch=W;S.whyWriter=writer;S.whyChain=CHAIN;S.whyDev=true;
})(typeof window!=='undefined'?window:globalThis);
