/* GENERATED from src/moves-core.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* In step — the recorded movement's search, the twin: the definition, in JavaScript. rust/moves/src/phases.rs is its
   translation, expression for expression, and the two give the same bits in every column (the kernel fuzz,
   S.cores.fuzz).

   WHAT IT DOES. The recording is rows, a frame each. A row's FEATURES are 29 numbers that say how the man stands and
   where he is going in that frame (his feet and their speeds, his pelvis's speed, where he will be and which way he
   will face over the next second, the step's phase), each made comparable with the rest (moves-db.js). A query is the
   same 29 numbers for the man in the battle, now. The search finds the row whose features are nearest:

       cost(r) = sum over d of (q[d] - ft[r][d])^2          (in 64 bits, d in order)

   and the man is drawn from that row on, if it beats the row he is playing (the continuation).

   EXACT, AND CHEAP. Costing all 13,608 rows is 400,000 subtractions a man a tenth of a second. The rows lie in boxes:
   each run of 16 rows has, for each feature, its least and its most, and so has each run of 64. The nearest a row in a
   box could possibly be is the box's BOUND, the sum of the squared gaps from the query to each feature's [least, most]
   (nought where the query lies inside). Rows close in a take are close in features, so a box is tight, and a box whose
   bound is no better than the best row found so far is passed over without a row of it being looked at. Nothing is
   guessed: the answer is the row costing every row gives, the same row and the same bits (tests/test-instep-core.cjs
   holds it to that loop).
   - Why the bound holds to the last bit: phases.rs bound.
   - Why the continuation is the bar: a jump costs a join in the drawing, so it is taken only to a row strictly nearer
     than the one playing on; and with that cost as the best from the start, most boxes are passed over at once.
   - Why ties go to the first: a row replaces the best only when it is strictly under it, and the rows are met in
     their order. Two rows the same (a man standing still, a frame and its neighbour) give the earlier one; the
     continuation keeps its place against a row that only equals it.

   THE SAMPLE. The pose between row i and the next in its take, a of the way on: pose[i] + (pose[j] - pose[i]) * a.

   twin(views, L) -> {search(), sample()}; fuzz(seed) -> {caps, steps, init(views, L)}; spec: what
   S.cores.register('moves', spec) takes. */
(function(root     ){
'use strict';
const Z=root.CinderMovesSchema||require('./moves-schema.js');
const D=root.CinderDMath||require('./dmath.js');
const {NF,NP,B16,B64,PER,ci,ri}=Z;
const T_CUR=ci.cur,T_T=ci.t,T_MASK=ci.mask,T_ROWS=ci.rows,T_B16=ci.boxes16,T_B64=ci.boxes64;
const R_BEST=ri.best,R_COST=ri.cost,R_CUR=ri.curCost,R_COSTED=ri.costed,R_SKIP16=ri.skip16,R_SKIP64=ri.skip64;
const countOf=(x     )=>x>0?Math.floor(x):0;

function twin(z     ,L     ){
 /* THE COST of row r against the query: every feature, in order. Taken whole for the row playing now (the bar). */
 function cost(q     ,ft     ,r        ){
  const o=r*NF;let s=0;
  for(let d=0;d<NF;d++){const e=q[d]-ft[o+d];s=s+e*e;}
  return s;
 }
 /* THE BOUND of box b: the sum, in the same order, of the squared gap from the query to each feature's [least, most],
    nought inside; stopped once it is not under the best (the sum only grows: the box is passed over all the same). No
    row of the box costs less, as the machine computes both (phases.rs says why). The gap is (a + |a|)/2 + (c + |c|)/2
    of a = least - q and c = q - most: exactly the one of them that is over nought, or nought, where the least is no
    more than the most, with no branch that goes one way or the other at random feature by feature (phases.rs has the
    measure). */
 function bound(q     ,lo     ,hi     ,b        ,best        ){
  const o=b*NF;let s=0;
  for(let d=0;d<NF;d++){
   const x=q[d],a=lo[o+d]-x,c=x-hi[o+d];
   const g=(a+Math.abs(a))*0.5+(c+Math.abs(c))*0.5;
   s=s+g*g;
   if(!(s<best))break;
  }
  return s;
 }
 /* THE SEARCH: the bar, then the boxes of 64 in turn, each one's boxes of 16, each one's rows, all by index. A box
    whose bound is not under the best is passed over whole; an ok row's cost is stopped once its partial sum is not
    under the best (the sum only grows); a row strictly under the best is the best. Where the stops fall changes how
    much is added up, never the answer: res is the same with them or without. */
 function search(){
  const n=countOf(z.ctrl[T_ROWS]),nb=countOf(z.ctrl[T_B16]),ns=countOf(z.ctrl[T_B64]);
  const q=z.q,ft=z.ft,ok=z.ok;
  /* the gaits a row may be jumped to for: a row is taken when its ok has one of these bits (1 to 255; else every gait) */
  const m=z.ctrl[T_MASK],mask=m>=1&&m<=255?Math.floor(m):255;
  let best=Infinity,curCost=-1;
  const c=z.ctrl[T_CUR];
  if(c>=0&&c<n){
   const r=Math.floor(c),k=cost(q,ft,r);
   curCost=k;
   if((ok[r]&mask)!==0)best=k;
  }
  let at=-1,costed=0,skip16=0,skip64=0;
  for(let s=0;s<ns;s++){
   if(!(bound(q,z.slo,z.shi,s,best)<best)){skip64++;continue;}
   const b1=Math.min(s*PER+PER,nb);
   for(let b=s*PER;b<b1;b++){
    if(!(bound(q,z.blo,z.bhi,b,best)<best)){skip16++;continue;}
    const r1=Math.min(b*B16+B16,n);
    for(let r=b*B16;r<r1;r++){
     if((ok[r]&mask)!==0){
      costed++;
      const o=r*NF;
      let sum=0;
      for(let d=0;d<NF;d++){
       const e=q[d]-ft[o+d];
       sum=sum+e*e;
       if(!(sum<best))break;
      }
      if(sum<best){best=sum;at=r;}
     }
    }
   }
  }
  const res=z.res;
  res[R_BEST]=at;
  res[R_COST]=at>=0?best:-1;
  res[R_CUR]=curCost;
  res[R_COSTED]=costed;
  res[R_SKIP16]=skip16;
  res[R_SKIP64]=skip64;
 }
 /* THE SAMPLE: the pose at t, held within the rows; nothing written when there are none. Not over nought (nought, -0,
    NaN) is the first row, made +0, so that t - floor(t) is the same zero in both halves. */
 function sample(){
  const n=countOf(z.ctrl[T_ROWS]);
  if(n===0)return;
  let t=z.ctrl[T_T];
  if(!(t>0))t=0;
  const top=n-1;
  if(t>top)t=top;
  const i=Math.floor(t),a=t-i;
  const x=z.nx[i];
  let j=i;
  if(x>=0&&x<n)j=x;
  const P=z.pose,pi=i*NP,pj=j*NP,out=z.out;
  for(let k=0;k<NP;k++){const v=P[pi+k];out[k]=v+(P[pj+k]-v)*a;}
 }
 return{search,sample};
}

/* ---- the kernel fuzz's states -----------------------------------------------------------------------------------
   A recording of a few hundred rows, thrown about: features that walk smoothly through takes (tight boxes, as a
   recording's are) or jump at random (loose ones), rows repeated (ties), none or all of them ok, the next row any row or
   past the end; boxes made right, or made wrong (any numbers, or one with its least over its most: the search does not
   check them, and the core must still be its twin), or counted short; a query near a row, on one, anywhere, or so far
   that every cost is infinite; the row playing now none, the query's own, any, past the end, between two, or -0; the
   place to sample before the first row, past the last, -0, on a row or between two. */
function fuzz(seed     ){
 const die=(id     ,k     )=>D.livingDice(seed,id,k);
 const kind=Math.floor(die(1,1)*12);
 const n=kind===0?0:kind===1?1+Math.floor(die(1,2)*20):40+Math.floor(die(1,2)*660);
 const nb=Math.ceil(n/B16),ns=Math.ceil(n/B64),room=Math.floor(die(1,3)*4);
 return{caps:{db:n+room,bx:nb+room,bb:ns+room},steps:3,init(v     ){
  const big=kind===3?1000:1,smooth=kind!==2;
  const x=new Float64Array(NF);
  let take=0;
  for(let r=0;r<n;r++){
   const id=100+r;
   if(take<=0){take=8+Math.floor(die(id,1)*192);for(let d=0;d<NF;d++)x[d]=(die(id,10+d)-.5)*4*big;}
   take--;
   const same=r>0&&die(id,2)<.08;
   for(let d=0;d<NF;d++){
    if(same){v.ft[r*NF+d]=v.ft[(r-1)*NF+d];continue;}
    if(smooth)x[d]+=(die(id,40+d)-.5)*.2*big;else x[d]=(die(id,40+d)-.5)*4*big;
    v.ft[r*NF+d]=x[d];
   }
   v.ok[r]=kind===4?0:kind===5?1:die(id,3)<.9?1+Math.floor(die(id,5)*3):0;
   v.nx[r]=kind===6?Math.floor(die(id,4)*(n+8))-4:take>0&&r+1<n?r+1:-1;
   for(let k=0;k<NP;k++)v.pose[r*NP+k]=(die(id,80+k)-.5)*3;
  }
  /* the boxes, each feature's least and most over its rows */
  const make=(lo     ,hi     ,per        ,count        )=>{
   for(let b=0;b<count;b++)for(let d=0;d<NF;d++){
    let a=Infinity,c=-Infinity;
    const r1=Math.min(n,b*per+per);
    for(let r=b*per;r<r1;r++){const f=v.ft[r*NF+d];if(f<a)a=f;if(f>c)c=f;}
    if(!(a<=c)){a=0;c=0;}
    lo[b*NF+d]=a;hi[b*NF+d]=c;
   }
  };
  make(v.blo,v.bhi,B16,nb);make(v.slo,v.shi,B64,ns);
  if(kind===7)for(let k=0;k<nb*NF;k++){v.blo[k]=(die(5,k)-.5)*6;v.bhi[k]=(die(6,k)-.5)*6;}
  if(kind===8&&nb>0){const k=Math.floor(die(7,1)*nb*NF);v.blo[k]=v.bhi[k]+.25;}
  v.ctrl[T_ROWS]=n;
  v.ctrl[T_B16]=kind===9?Math.max(0,nb-1):nb;
  v.ctrl[T_B64]=kind===10?Math.max(0,ns-1):ns;
  /* the query */
  const qk=Math.floor(die(2,1)*4),near=n>0?Math.floor(die(2,2)*n):0;
  for(let d=0;d<NF;d++){
   const at=qk<2&&n>0?v.ft[near*NF+d]:0;
   v.q[d]=qk===0?at+(die(2,10+d)-.5)*.05:qk===1?at:qk===2?(die(2,10+d)-.5)*6*big:d===5?1e200:(die(2,10+d)-.5)*6;
  }
  /* the row playing now, and the place to sample */
  const ck=Math.floor(die(3,1)*6);
  v.ctrl[T_CUR]=ck===0?-1:ck===1?near:ck===2?Math.floor(die(3,2)*n):ck===3?n+Math.floor(die(3,3)*3):ck===4?near+.5:-0;
  v.ctrl[T_MASK]=[0,1,2,3,255,2.5,-1,300][Math.floor(die(3,4)*8)];
  const tk=Math.floor(die(4,1)*6);
  v.ctrl[T_T]=tk===0?-.5:tk===1?n+3:tk===2?-0:tk===3?Math.floor(die(4,2)*n):die(4,2)*(n-1);
  /* what a phase leaves alone stays as it was: the answers start as something else than nought */
  for(let k=0;k<8;k++)v.res[k]=7;
  for(let k=0;k<NP;k++)v.out[k]=-3;
 }};
}
const spec={schema:Z.SCHEMA,rev:Z.REV,prefix:Z.PREFIX,phases:Z.PHASES,twin,layout:Z.layout,caps:Z.CAPS,fuzz,dtArg:-1};
const api={twin,fuzz,spec};
root.CinderMovesCore=api;
const CS     =root.CinderSim;
if(CS&&CS.Simulation&&CS.Simulation.cores&&!CS.Simulation.cores.names().includes('moves'))CS.Simulation.cores.register('moves',spec);
if(typeof module==='object'&&module&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
