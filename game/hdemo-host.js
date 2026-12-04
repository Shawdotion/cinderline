/* GENERATED from src/hdemo-host.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Hybrid H0 — a small battle for the demonstration core, as a host would run one (the tests' host; the game's first is
   Stage 2's z-store.js). It writes only at the moments HYBRID §4.2 allows: before a step (rows and men added, the men
   moved by their own march and by what the crowd asked of them, the rows' targets) and after it (the events read and
   answered). Everything it writes is a function of the store and of its own dice, so whichever side steps the store —
   the core, the twin, a core stood down in the middle — the same battle comes out, and its digest says so.

   const W = world(seed, {rows, men, w, h, adds: [[step, rows, men], ...]});
   const E = S.cores.get('hdemo', {caps}); setup(E, W);
   run(E, W, steps, each?) -> {digest, tally}      each(E, k) after every step */
(function(root){
'use strict';
const Z=typeof CinderHDemoSchema!=='undefined'?CinderHDemoSchema:require('./hdemo-schema.js');
const D=typeof CinderDMath!=='undefined'?CinderDMath:require('./dmath.js');
const {ci,pi,FLAG,EV,EVW,PARAMS}=Z;
function world(seed     ,o     ){
 o=o||{};
 return{seed,w:o.w||120,h:o.h||90,rows0:o.rows!=null?o.rows:300,men0:o.men!=null?o.men:12,adds:(o.adds||[]).slice(),nextRow:1,nextMan:1,
  dt:1/30,tally:{reaches:0,groans:0,flinches:0,added:0}};
}
const die=(W     ,id     ,k     )=>D.livingDice(W.seed,id,k);
function addRows(E     ,W     ,k     ){
 if(k<=0)return;
 let v=E.views();const n=v.ctrl[ci.n];
 E.ensure({rows:n+k});v=E.views();
 const m=v.ctrl[ci.m];
 for(let i=n;i<n+k;i++){
  const id=W.nextRow++;
  const edge=die(W,id,1)<0.5;
  v.x[i]=edge?die(W,id,2)*W.w:(die(W,id,2)<0.5?0.5:W.w-0.5);v.y[i]=edge?(die(W,id,3)<0.5?0.5:W.h-0.5):die(W,id,3)*W.h;
  v.px[i]=v.x[i];v.py[i]=v.y[i];
  v.tx[i]=W.w*0.5;v.ty[i]=W.h*0.5;
  v.E[i]=0;v.ph[i]=die(W,id,4)*6.283185307179586;
  v.vx[i]=0;v.vy[i]=0;v.hx[i]=1;v.hy[i]=0;
  v.vmax[i]=0.8+die(W,id,5)*2.2;v.rad[i]=0.2+die(W,id,6)*0.1;v.rid[i]=id;
  v.flag[i]=FLAG.ON|FLAG.DESIRE|(die(W,id,7)<0.15?FLAG.LOW:0);v.cnt[i]=0;
  if(m>0){const j=id%m;v.tx[i]=v.mx[j];v.ty[i]=v.my[j];}
  if(id%17===0){v.tx[i]=W.w+5;v.ty[i]=v.y[i];}   // a few want to leave: the map's edge stops them
 }
 v.ctrl[ci.n]=n+k;W.tally.added+=k;
}
function addMen(E     ,W     ,k     ){
 if(k<=0)return;
 let v=E.views();const m=v.ctrl[ci.m];
 E.ensure({men:m+k});v=E.views();
 for(let j=m;j<m+k;j++){
  const id=W.nextMan++;
  v.mx[j]=W.w*(0.3+0.4*die(W,1e6+id,1));v.my[j]=W.h*(0.3+0.4*die(W,1e6+id,2));v.mr[j]=0.3;v.mid[j]=id;
  v.mdx[j]=0;v.mdy[j]=0;v.mcnt[j]=0;
 }
 v.ctrl[ci.m]=m+k;
}
function setup(E     ,W     ){
 const v=E.views();
 for(const [name,val] of Object.entries(PARAMS))v.param[pi[name]]=val;
 v.ctrl[ci.w]=W.w;v.ctrl[ci.h]=W.h;v.ctrl[ci.n]=0;v.ctrl[ci.m]=0;v.ctrl[ci.time]=0;v.ctrl[ci.groanSec]=-1;v.ctrl[ci.seed]=W.seed;
 addMen(E,W,W.men0);addRows(E,W,W.rows0);
}
/* Before a step: what was due to arrive arrives; each man marches on a slow circle and gives way as the crowd asked
   (mdx, mdy, from the last step); every three seconds each row is told where its man now is. */
function before(E     ,W     ,k     ){
 for(const a of W.adds)if(a[0]===k){addMen(E,W,a[2]||0);addRows(E,W,a[1]||0);}
 const v=E.views(),m=v.ctrl[ci.m],n=v.ctrl[ci.n],t=k*W.dt;
 for(let j=0;j<m;j++){
  const a=t*0.2+j*0.7;
  v.mx[j]=Math.max(1,Math.min(W.w-1,v.mx[j]+Math.cos(a)*1.1*W.dt+v.mdx[j]));
  v.my[j]=Math.max(1,Math.min(W.h-1,v.my[j]+Math.sin(a)*1.1*W.dt+v.mdy[j]));
 }
 if(k%90===0&&m>0)for(let i=0;i<n;i++){if(v.rid[i]%17===0)continue;const j=v.rid[i]%m;v.tx[i]=v.mx[j];v.ty[i]=v.my[j];}
}
/* After it: the events read. A reach makes the man step back from the row that reached (the host's answer; a core
   never decides what a reach does, HYBRID A.4); a groan is counted. */
function after(E     ,W     ){
 const v=E.views(),ne=v.ctrl[ci.nEv],m=v.ctrl[ci.m];
 for(let e=0;e<ne;e++){
  const o=e*EVW,kind=v.ev[o];
  if(kind===EV.groan){W.tally.groans++;continue;}
  if(kind===EV.reach){
   W.tally.reaches++;
   const i=v.ev[o+1],j=v.ev[o+2];
   if(j>=0&&j<m){const dx=v.mx[j]-v.x[i],dy=v.my[j]-v.y[i],d=Math.sqrt(dx*dx+dy*dy);
    if(d>1e-6){v.mx[j]=Math.max(1,Math.min(W.w-1,v.mx[j]+dx/d*0.2));v.my[j]=Math.max(1,Math.min(W.h-1,v.my[j]+dy/d*0.2));W.tally.flinches++;}}
  }
 }
}
function run(E     ,W     ,steps     ,each     ){
 for(let k=0;k<steps;k++){before(E,W,k);E.stepAll(W.dt);after(E,W);if(each)each(E,k);}
 return{digest:E.digest(),tally:Object.assign({},W.tally)};
}
const api={world,setup,addRows,addMen,before,after,run};
root.CinderHDemoHost=api;
if(typeof module==='object'&&module&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
