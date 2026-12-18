/* GENERATED from src/moves-core.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* In step — the recorded movement's search, the twin: the definition, in JavaScript. rust/moves/src/phases.rs is its
   translation, expression for expression, and the two give the same bits in every column (the kernel fuzz,
   S.cores.fuzz).

   WHAT IT DOES. The recording is rows, a frame each. A row's FEATURES are 29 numbers that say how the man stands and
   where he is going in that frame (his feet and their speeds, his pelvis's speed, where he will be and which way he
   will face over the next second, the step's phase), each made comparable with the rest (moves-db.js). A query is the
   same 29 numbers for the man in the battle, now. The search finds the row whose features are nearest:

       cost(r) = sum over d of (q[d] - f[r][d])^2           (in 64 bits, d in order; f[r] the row's features)

   and the man is drawn from that row on, if it beats the row he is playing (the continuation).

   EXACT, AND CHEAP. Costing all 23,480 rows is 730,000 subtractions a search. The rows lie in SLOTS, laid by where
   they lie (moves-db.js: near rows in one box), and each run of 16 slots has, for each feature, its least and its
   most over the rows in them, and so has each run of 64. The nearest a row in a box could possibly be is the box's
   BOUND, the sum of the squared gaps from the query to each feature's [least, most] (nought where the query lies
   inside). A box whose bound is over the best row found so far is passed over without a row of it being looked at.
   Nothing is guessed: the answer is the row costing every row gives, the same row and the same bits
   (tests/test-instep-core.cjs holds it to that loop).
   - Cheaper (In step, 2026-12-17; tools/moves/searchbench.cjs measures it). Each box of 64 is first bounded over the
     five most telling features alone (fo: the order the features are added in), which is a bound too, and the boxes
     are opened least first (a heap); the best found in the first is nearly the answer, and once the least box left is
     over it, so is every box after it, and the search ends. Every sum, a box's or a row's, adds the features most
     telling first, so it is over the best, and stopped, sooner.
   - Laid as read (2026-12-17). The store keeps what the search reads by slot, in the order it is read
     (moves-schema.js): a box's rows side by side, each row's features in the order they are added, each box's least
     and most of a feature side by side. Laid by row, a box's 16 rows were 16 places in 2.9 MB of features, and in the
     battle, where other work has the memory between one search and the next, the search waited on each. The sums are
     the same sums in the same order: the same answer, rows costed and boxes passed over.
   - Why that order changes no answer: a sum stopped early is only ever stopped over LIM = best x (1 + 2^-40). Each
     difference, square and addition rounds once, so a sum of 31 squares, added in any order, is within 33 x 2^-53 of
     its exact value (none of them is negative), and a gap is no more than the difference it bounds: so a part of a
     box's bound over LIM puts every row in it, its cost added in the features' own order, over the best. 2^-40 is
     8,192 x 2^-53, more than a hundred times the 67 x 2^-53 that the two sums' roundings and LIM's can make together.
     A row not stopped is costed whole in the features' own order (THE COST), and that cost alone decides.
   - Why the continuation is the bar: a jump costs a join in the drawing, so it is taken only to a row strictly nearer
     than the one playing on; and with that cost as the best from the start, most boxes are passed over at once.
   - Why ties go to the first: the boxes are met in any order, so a row replaces the best when it costs less, or the
     same and comes first in the recording. Two rows the same (a man standing still, a frame and its neighbour) give
     the earlier one; the continuation keeps its place against a row that only equals it.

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
 /* THE COST of the row in slot s against the query: every feature, in its own order, d = 0 to 30, read where the slot
    keeps it (POS[d]). Taken whole for the row playing now (the bar) and for a row not stopped. */
 function cost(q     ,fs     ,s        ){
  const o=s*NF;let t=0;
  for(let d=0;d<NF;d++){const e=q[d]-fs[o+POS[d]];t=t+e*e;}
  return t;
 }
 /* THE ORDER the features are added in: fo when it is a permutation of 0 to 30, else their own, read each search; POS
    where each feature is in it. A broken order is never used, as it could add a feature twice and another not at all.
    The query is put in it too (QO), so that a row's sum and a box's bound read their numbers one after another. */
 const FO=new Int32Array(NF),POS=new Int32Array(NF),QO=new Float64Array(NF);
 function order(){
  const fo=z.fo;let seen=0,good=true;
  for(let k=0;k<NF;k++){
   const v=fo[k];
   if(!(v>=0&&v<NF)||Math.floor(v)!==v){good=false;break;}
   if(((seen>>>v)&1)!==0){good=false;break;}
   seen=seen|(1<<v);FO[k]=v;
  }
  if(!good)for(let k=0;k<NF;k++)FO[k]=k;
  for(let k=0;k<NF;k++)POS[FO[k]]=k;
 }
 /* THE GAP from x to [lo, hi], squared: (a + |a|)/2 + (c + |c|)/2 of a = lo - x and c = x - hi is exactly the one of
    them over nought, or nought, where lo is no more than hi, with no branch that goes one way or the other at random
    feature by feature (phases.rs has the measure). */
 /* THE HEAP of boxes of 64 waiting, by their first bound pb, least first, the lower box first where two are the same. */
 function down(i        ,m        ){
  const pb=z.pb,hp=z.hp;
  for(;;){
   const l=2*i+1;
   if(l>=m)return;
   let c=l;
   const r=l+1;
   if(r<m&&(pb[hp[r]]<pb[hp[l]]||pb[hp[r]]===pb[hp[l]]&&hp[r]<hp[l]))c=r;
   if(pb[hp[c]]<pb[hp[i]]||pb[hp[c]]===pb[hp[i]]&&hp[c]<hp[i]){const t=hp[i];hp[i]=hp[c];hp[c]=t;i=c;}
   else return;
  }
 }
 /* THE SEARCH: the bar; each box of 64 bounded over the first K0 features of the order; the boxes opened least first,
    each one's bound finished, then its boxes of 16, then their rows, every sum stopped once it is over LIM. A row not
    stopped is costed whole (THE COST), and it is the best when it costs less than the best, or the same and comes
    first. Where the stops fall changes how much is added up, never the answer. */
 /* MARG is 1 + 2^-40 written out (exact, as phases.rs has it) */
 const K0=5,MARG=1.0000000000009094947017729282379150390625;
 function search(){
  const n=countOf(z.ctrl[T_ROWS]),nb=countOf(z.ctrl[T_B16]),ns=countOf(z.ctrl[T_B64]);
  const q=z.q,fs=z.fs,os=z.os,ord=z.ord,so=z.so,sl=z.sl,bl=z.bl,pb=z.pb,hp=z.hp;
  /* the gaits a row may be jumped to for: a row is taken when its ok has one of these bits (1 to 255; else every gait) */
  const m0=z.ctrl[T_MASK],mask=m0>=1&&m0<=255?Math.floor(m0):255;
  order();
  for(let k=0;k<NF;k++)QO[k]=q[FO[k]];
  let best=Infinity,curCost=-1;
  const c=z.ctrl[T_CUR];
  if(c>=0&&c<n){
   const sc=so[Math.floor(c)];
   if(sc>=0&&sc<n){
    const k=cost(q,fs,sc);
    curCost=k;
    if((os[sc]&mask)!==0)best=k;
   }
  }
  let at=-1,costed=0,skip16=0,open64=0;
  let lim=best*MARG;
  /* the first bounds; a box that may hold a row not over LIM waits */
  let m=0;
  for(let s=0;s<ns;s++){
   const o=s*NF*2;let v=0;
   for(let k=0;k<K0;k++){
    const x=QO[k],a=sl[o+2*k]-x,e=x-sl[o+2*k+1];
    const g=(a+Math.abs(a))*0.5+(e+Math.abs(e))*0.5;
    v=v+g*g;
   }
   if(!(v>lim)){pb[s]=v;hp[m]=s;m++;}
  }
  for(let i=(m>>1)-1;i>=0;i--)down(i,m);
  while(m>0){
   const s=hp[0];
   m--;hp[0]=hp[m];down(0,m);
   if(pb[s]>lim)break;
   const o=s*NF*2;let v=pb[s];
   for(let k=K0;k<NF;k++){
    const x=QO[k],a=sl[o+2*k]-x,e=x-sl[o+2*k+1];
    const g=(a+Math.abs(a))*0.5+(e+Math.abs(e))*0.5;
    v=v+g*g;
    if(v>lim)break;
   }
   if(v>lim)continue;
   open64++;
   const b1=Math.min(s*PER+PER,nb);
   for(let b=s*PER;b<b1;b++){
    const ob=b*NF*2;let w=0;
    for(let k=0;k<NF;k++){
     const x=QO[k],a=bl[ob+2*k]-x,e=x-bl[ob+2*k+1];
     const g=(a+Math.abs(a))*0.5+(e+Math.abs(e))*0.5;
     w=w+g*g;
     if(w>lim)break;
    }
    if(w>lim){skip16++;continue;}
    const i1=Math.min(b*B16+B16,n);
    for(let i=b*B16;i<i1;i++){
     const r=ord[i];
     if(!(r>=0&&r<n))continue;
     if((os[i]&mask)===0)continue;
     costed++;
     const ro=i*NF;let sum=0,k=0;
     for(;k<NF;k++){const e=QO[k]-fs[ro+k];sum=sum+e*e;if(sum>lim)break;}
     if(k<NF)continue;
     const full=cost(q,fs,i);
     if(full<best||full===best&&at>=0&&r<at){best=full;at=r;lim=best*MARG;}
    }
   }
  }
  const res=z.res;
  res[R_BEST]=at;
  res[R_COST]=at>=0?best:-1;
  res[R_CUR]=curCost;
  res[R_COSTED]=costed;
  res[R_SKIP16]=skip16;
  res[R_SKIP64]=ns-open64;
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
  /* the rows' features and oks, by row (the store keeps them by slot: laid below as moves.js put lays them) */
  const F=new Float32Array(n*NF),OK=new Uint8Array(n);
  let take=0;
  for(let r=0;r<n;r++){
   const id=100+r;
   if(take<=0){take=8+Math.floor(die(id,1)*192);for(let d=0;d<NF;d++)x[d]=(die(id,10+d)-.5)*4*big;}
   take--;
   const same=r>0&&die(id,2)<.08;
   for(let d=0;d<NF;d++){
    if(same){F[r*NF+d]=F[(r-1)*NF+d];continue;}
    if(smooth)x[d]+=(die(id,40+d)-.5)*.2*big;else x[d]=(die(id,40+d)-.5)*4*big;
    F[r*NF+d]=x[d];
   }
   OK[r]=kind===4?0:kind===5?1:die(id,3)<.9?1+Math.floor(die(id,5)*3):0;
   v.nx[r]=kind===6?Math.floor(die(id,4)*(n+8))-4:take>0&&r+1<n?r+1:-1;
   for(let k=0;k<NP;k++)v.pose[r*NP+k]=(die(id,80+k)-.5)*3;
  }
  /* the slots: the rows in their order, shuffled (as moves-db.js lays them, by where they lie, any order will do), or
     broken (rows past the end, before the first, one row twice: the search must still be its twin) */
  for(let i=0;i<n;i++)v.ord[i]=i;
  if(die(9,1)<.7)for(let i=n-1;i>0;i--){const j=Math.floor(die(9,10+i)*(i+1)),t=v.ord[i];v.ord[i]=v.ord[j];v.ord[j]=t;}
  if(kind===11&&n>0)for(let k=0;k<3;k++)v.ord[Math.floor(die(9,5000+k)*n)]=[n+2,-3,0][k];
  /* the order the features are added in: their own, a shuffle of them, or broken (a feature twice, one past the
     last, a half) */
  const fk=Math.floor(die(8,1)*5);
  for(let k=0;k<NF;k++)v.fo[k]=k;
  if(fk>=1)for(let k=NF-1;k>0;k--){const j=Math.floor(die(8,10+k)*(k+1)),t=v.fo[k];v.fo[k]=v.fo[j];v.fo[j]=t;}
  if(fk===3)v.fo[Math.floor(die(8,2)*NF)]=v.fo[0];
  if(fk===4)v.fo[Math.floor(die(8,2)*NF)]=[NF,2.5,-1][Math.floor(die(8,3)*3)];
  /* laid as the search reads: the order put lays in (fo when it is one, else the features' own), a slot's row's
     features in it and its ok, each row's slot (rows in no slot have none; kind 11 breaks one more), and the boxes,
     each feature's least and most over the rows in their slots, side by side (slots with no row keep any numbers) */
  const FO=new Int32Array(NF);let seen=0,good=true;
  for(let k=0;k<NF;k++){const f=v.fo[k];if(!(f>=0&&f<NF)||Math.floor(f)!==f||((seen>>>f)&1)!==0){good=false;break;}seen=seen|(1<<f);FO[k]=f;}
  if(!good)for(let k=0;k<NF;k++)FO[k]=k;
  for(let r=0;r<n;r++)v.so[r]=-1;
  for(let i=0;i<n;i++){
   const r=v.ord[i];
   if(r>=0&&r<n){v.so[r]=i;v.os[i]=OK[r];for(let k=0;k<NF;k++)v.fs[i*NF+k]=F[r*NF+FO[k]];}
   else{v.os[i]=1;for(let k=0;k<NF;k++)v.fs[i*NF+k]=(die(9,7000+i*NF+k)-.5)*4;}
  }
  if(kind===11&&n>0)v.so[Math.floor(die(9,6000)*n)]=[n+5,-2,n][Math.floor(die(9,6001)*3)];
  const make=(L     ,per        ,count        )=>{
   for(let b=0;b<count;b++)for(let k=0;k<NF;k++){
    let a=Infinity,c=-Infinity;
    const i1=Math.min(n,b*per+per);
    for(let i=b*per;i<i1;i++){const r=v.ord[i];if(!(r>=0&&r<n))continue;const f=v.fs[i*NF+k];if(f<a)a=f;if(f>c)c=f;}
    if(!(a<=c)){a=0;c=0;}
    L[b*NF*2+2*k]=a;L[b*NF*2+2*k+1]=c;
   }
  };
  make(v.bl,B16,nb);make(v.sl,B64,ns);
  if(kind===7)for(let k=0;k<nb*NF;k++){v.bl[2*k]=(die(5,k)-.5)*6;v.bl[2*k+1]=(die(6,k)-.5)*6;}
  if(kind===8&&nb>0){const k=Math.floor(die(7,1)*nb*NF);v.bl[2*k]=v.bl[2*k+1]+.25;}
  v.ctrl[T_ROWS]=n;
  v.ctrl[T_B16]=kind===9?Math.max(0,nb-1):nb;
  v.ctrl[T_B64]=kind===10?Math.max(0,ns-1):ns;
  /* the query */
  const qk=Math.floor(die(2,1)*4),near=n>0?Math.floor(die(2,2)*n):0;
  for(let d=0;d<NF;d++){
   const at=qk<2&&n>0?F[near*NF+d]:0;
   v.q[d]=qk===0?at+(die(2,10+d)-.5)*.05:qk===1?at:qk===2?(die(2,10+d)-.5)*6*big:d===5?1e200:(die(2,10+d)-.5)*6;
  }
  /* the row playing now, and the place to sample */
  const ck=Math.floor(die(3,1)*6);
  v.ctrl[T_CUR]=ck===0?-1:ck===1?near:ck===2?Math.floor(die(3,2)*n):ck===3?n+Math.floor(die(3,3)*3):ck===4?near+.5:-0;
  v.ctrl[T_MASK]=[0,1,2,3,255,2.5,-1,300][Math.floor(die(3,4)*8)];
  const tk=Math.floor(die(4,1)*6);
  v.ctrl[T_T]=tk===0?-.5:tk===1?n+3:tk===2?-0:tk===3?Math.floor(die(4,2)*n):die(4,2)*(n-1);
  /* what a phase leaves alone stays as it was: the answers start as something else than nought, and so does the
     search's heap (what a search leaves in it must be its twin's too) */
  for(let k=0;k<8;k++)v.res[k]=7;
  for(let k=0;k<v.pb.length;k++){v.pb[k]=-2;v.hp[k]=9;}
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
