/* GENERATED from src/seat-seal.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Footing 6.0.1 — the seal: when setup has finished, every structure is given its seat (seat.js).

   It is the last file of the simulation to wrap setup (step-frame.js, after it, wraps only the step), so its setup
   runs after every generator, every mode and every scenario has made and moved what it makes. In order:

   1. Every free-standing run whose footing falls more than 0.3 m along it is stepped: split into level panels whose
      footing falls no more than that, between 0.6 and 6 m long. The run's own object becomes the first panel and keeps
      its place in the list; the others are added at the end, so every structure's id is still its place (the sight
      field needs that). A panel keeps everything the run had (material, team, climbable, what crushes it) and its share
      of the run's strength by length: a stepped wall breaks where it is hit, panel by panel, as a real one does.
   2. Every object is seated, its seat fields and kept box written.
   3. What was built from the old list is built again: the climbable list (shores.js), the structure grid and the 6.0
      sight field; the sight workers are sent the world afresh.

   The seal draws no dice and reads nothing but the ground, so the page, a headless run and the workers seal the same
   battle the same way. With S.seatModel.on false it does nothing at all. */
(function(){
const {Simulation:S}=CinderSim,P=S.prototype;
const M=S.seatModel;if(!M)return;
const setup=P.setup;
const now=typeof performance!=='undefined'&&performance.now?()=>performance.now():()=>Date.now();

/* A free-standing run: not part of a building, not a vehicle or a rigid thing, standing on the ground, long and thin. */
function isRun(o     ){
 if(o.building!=null||o.vehicle||o.transport||(o.z||0)!==0)return false;
 if(o.fixture&&M.rigid[o.fixture]===1)return false;
 const L=Math.max(o.w,o.d),T=Math.min(o.w,o.d);
 /* a panel is of a run, however short it is for its thickness, and is judged again if the ground under it changes
    (Lie of the land seals again over the ditches it digs: a hedge bank's 2.5 m panel then fell half a metre) */
 return o.panelOf!=null&&L>=M.rules.runMin||L>=M.rules.runMin&&L>=M.rules.runRatio*T;
}
/* The panels of run o, as [start, end] along it, or null if one level panel will do. The footing follows the lowest
   ground across the run, read every 25 cm along it (on its centre line and both its faces); a panel grows until the
   fall of that footing line under it would pass the tolerance. Ground falling across a thick run (a hedge bank on a
   hillside) is no reason to step it: no panel along it would be any more level. */
/* (The ring 7.89) a turned run (its yaw, Boxes that turn 7.65) is read and cut along its own length, not the map's x or y:
   a bridge pier turned to the ring's heading, 9.9 m long, was cut along x, and its panels stood beside it, one of them a
   metre into a lane, where traffic struck it. A run square to the map is read as before, to the bit. */
const axisOf=(o     )=>{const along=o.w>=o.d,c=Math.cos(o.yaw),s=Math.sin(o.yaw);return along?{ux:c,uy:s,vx:-s,vy:c,T:o.d}:{ux:-s,uy:c,vx:c,vy:s,T:o.w};};
function panelsOf(sim     ,o     ){
 const R=M.rules,along=o.w>=o.d,L=along?o.w:o.d,a0=(along?o.x:o.y)-L/2,A=o.yaw?axisOf(o):null;
 const n=Math.max(1,Math.ceil(L/R.sample)),lo=new Float64Array(n+1);
 let LO=Infinity,HI=-Infinity;
 for(let i=0;i<=n;i++){const c=a0+L*i/n,t=L*i/n-L/2;let l=Infinity;
  for(let k=-1;k<=1;k++){
   const x=A?o.x+A.ux*t+A.vx*k*A.T/2:along?c:o.x+k*o.w/2,y=A?o.y+A.uy*t+A.vy*k*A.T/2:along?o.y+k*o.d/2:c,g=sim.groundBeforeCuts(x,y);if(g<l)l=g;}
  lo[i]=l;if(l<LO)LO=l;if(l>HI)HI=l;}
 if(HI-LO<=R.stepTol)return null;
 const out=[];let s=0;
 while(s<n){
  let l=lo[s],h=lo[s],e=s;
  for(let i=s+1;i<=n;i++){
   const nl=Math.min(l,lo[i]),nh=Math.max(h,lo[i]),len=L*(i-s)/n;
   if(len>R.panelMax+1e-9)break;
   if(nh-nl>R.stepTol&&L*(e-s)/n>=R.panelMin)break;
   l=nl;h=nh;e=i;
  }
  if(e===s)e=Math.min(n,s+Math.max(1,Math.ceil(R.panelMin/(L/n))));
  /* A last piece too short to stand alone takes what it needs from the panel before it (which stays level, being
     shorter), or joins it when that would leave the panel before too short. */
  if(e<n&&L*(n-e)/n<R.panelMin){const e2=n-Math.ceil(R.panelMin/(L/n)-1e-9);e=e2>s&&L*(e2-s)/n>=R.panelMin?e2:n;}
  out.push([L*s/n,L*e/n]);s=e;
 }
 return out.length>1?out:null;
}
const OWN     ={id:1,x:1,y:1,w:1,d:1,hp:1,maxHp:1,_wb:1,_sc:1,_z0:1,_zt:1};
function step(sim     ,o     ,cuts     ,stats     ){
 const along=o.w>=o.d,L=along?o.w:o.d,a0=(along?o.x:o.y)-L/2,hp=o.hp,maxHp=o.maxHp;
 const A=o.yaw?axisOf(o):null,cx=o.x,cy=o.y,W0=o.w,D0=o.d;
 const keys=Object.keys(o).filter(k=>OWN[k]!==1);
 /* the run a panel is of: a panel stepped again (Lie of the land seals again over the ground it dug) stays of its run */
 const run=o.panelOf!=null?o.panelOf:o.id;
 for(let i=0;i<cuts.length;i++){
  const [s,e]=cuts[i],len=e-s,m=a0+(s+e)/2;
  let p=o;
  if(i>0){p={id:sim.objects.length};for(const k of keys)p[k]=o[k];sim.objects.push(p);}
  /* (a turned run's panel: its middle along the run's own length, its length its share of the run's) */
  if(A){const t=(s+e)/2-L/2;p.x=cx+A.ux*t;p.y=cy+A.uy*t;if(along){p.w=len;p.d=D0;}else{p.w=W0;p.d=len;}}
  else if(along){p.x=m;p.y=o.y;p.w=len;p.d=o.d;}else{p.x=o.x;p.y=m;p.w=o.w;p.d=len;}
  p.hp=hp*len/L;p.maxHp=maxHp*len/L;
  p.panelOf=run;
 }
 stats.runs++;stats.panels+=cuts.length;stats.metres+=L;
}
P.sealSeats=function(){
 if(!M.on)return null;
 const t0=now(),objs=this.objects,n0=objs.length,stats     ={objects:n0,runs:0,panels:0,metres:0,seated:0,ms:0};
 /* 1. stepping: every run is judged on the list as setup left it */
 for(let i=0;i<n0;i++){const o=objs[i];if(o==null||!isRun(o))continue;const cuts=panelsOf(this,o);if(cuts)step(this,o,cuts,stats);}
 /* 2. seats */
 for(const o of this.objects)if(o!=null&&this.seatObject(o))stats.seated++;
 /* 3. what was built from the list before */
 if(this._climbList){this._climbList=this.objects.filter((o     )=>o.climb);this.climbables=this._climbList.length;}
 this._grid=null;this.rebuildSpatial();
 this._sightField=undefined;this._sightWorld=undefined;
 this._sealed=true;this._seatPre=undefined;
 stats.ms=now()-t0;stats.boxes=this.objects.length;
 this._seal=stats;
 return stats;
};
P.setup=function(){
 if(!M.on)return setup.apply(this,arguments);
 this._sealed=false;this._seatOpen=true;
 let r;try{r=setup.apply(this,arguments);}finally{this._seatOpen=false;}
 /* (High ground) the buildings' plots levelled where they stand on a slope (battlefield.js layPads), before anything
    is seated on the ground */
 if(this.layPads)this.layPads();
 if(M.on)this.sealSeats();
 return r;
};
})();
