/* GENERATED from src/fire-control.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Depth 2.6 — whose fire controls which ground.

   "We cannot move until that gun is down" is the most important sentence in a firefight and until
   now the player had to work it out from tracers. Fire superiority is where rounds are going: ground
   one side's fire is sweeping is ground the other side cannot cross standing up. So the simulation
   keeps, while the overlay is on, a coarse map of the recent paths of every side's rounds — four
   metres a cell, each round's flight since the last step laid into the cells it crossed, the whole
   thing decaying with a half-life of a few seconds — and the renderer tints each cell by whose fire
   is dominating it.

   It is a readout. Nothing in the simulation reads it, it moves nothing, and it costs nothing while
   it is off. */
(function(root){
'use strict';
const {Simulation:S,clamp}=CinderSim,P=S.prototype;
const setup=P.setup,step=P.step;

const FIREMAP={cell:4,tau:7,show:.6,full:14};
S.fireMapModel=FIREMAP;

P.setFireMap=function(on     ){
 this.fireMapOn=!!on;
 if(on&&!this.fireMap)this.resetFireMap();
 return this.fireMapOn;
};
P.resetFireMap=function(){
 const C=FIREMAP.cell,gw=Math.ceil(this.map.w/C)+1,gh=Math.ceil(this.map.h/C)+1;
 this.fireMap={gw,gh,C,teams:[new Float32Array(gw*gh),new Float32Array(gw*gh)],w:this.map.w,h:this.map.h};
};
/* Lay a segment of a round's flight into its side's cells: one count per cell it crosses. */
function lay(M     ,team     ,ax     ,ay     ,bx     ,by     ){
 const arr=M.teams[team];if(!arr)return;
 const C=M.C,L=Math.hypot(bx-ax,by-ay),n=Math.max(1,Math.ceil(L/(C*.5)));
 let last=-1;
 for(let i=0;i<=n;i++){
  const x=ax+(bx-ax)*i/n,y=ay+(by-ay)*i/n;
  if(x<0||y<0||x>M.w||y>M.h)continue;
  const k=Math.floor(y/C)*M.gw+Math.floor(x/C);
  if(k===last)continue;last=k;
  arr[k]+=1;
 }
}
P.stepFireMap=function(dt     ){
 if(!this.fireMapOn)return;
 if(!this.fireMap||this.fireMap.w!==this.map.w||this.fireMap.h!==this.map.h)this.resetFireMap();
 const M=this.fireMap,k=CinderDMath.exp(-dt/FIREMAP.tau);
 for(const arr of M.teams)for(let i=0;i<arr.length;i++)if(arr[i])arr[i]=arr[i]*k<.01?0:arr[i]*k;
 for(const p of this.projectiles||[]){
  if(p.kind==='fragment'||(p.team!==0&&p.team!==1))continue;
  lay(M,p.team,p.px??p.x,p.py??p.y,p.x,p.y);
 }
};
/* Whose fire is on a point: each side's recent rounds through its cell, and which dominates. */
P.fireControlAt=function(x     ,y     ){
 const M=this.fireMap;if(!M)return{blue:0,red:0,side:null};
 const k=Math.floor(clamp(y,0,M.h)/M.C)*M.gw+Math.floor(clamp(x,0,M.w)/M.C);
 const blue=M.teams[0][k]||0,red=M.teams[1][k]||0;
 return{blue,red,side:blue<FIREMAP.show&&red<FIREMAP.show?null:blue>=red?0:1};
};

P.setup=function(){
 setup.call(this);
 this.fireMap=null;
 this.fireMapOn=!!S.fireMapShown;
 if(this.fireMapOn)this.resetFireMap();
};
P.step=function(dt     ){
 if(this.result)return;
 step.call(this,dt);
 this.stepFireMap(dt);
};
})(typeof globalThis!=='undefined'?globalThis:this);
