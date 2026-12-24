/* GENERATED from src/z-percept.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* z-percept.js — V's (STAGE2-PLAN.md §4.7; D-S2-6, R21; living-agents.md M10): crowd percepts.

   A man who looks down a street full of them sees a crowd: about how many, where, which way it is going; and, each as
   itself, the ones at the front of it, the ones close to him, the one that breaks from it toward him and the one he is
   aiming at. He does not make out two thousand separate figures one by one, and neither should the battle make him:
   with the store of the infected (z-store.js, Z's) a man looking round is handed every row within 2 km and his eyes are
   asked a line of sight to each (sim.js perceptionCandidates; weapons.js perceive), so the cost of looking grows as men
   times infected (LIVING-PLAN §3.10, R21), and it is spent on a thing no man does.

   CLUSTERS (once a second; plan §4.7). The rows on the map are counted into the men index's 16 m squares; a square
   holding at least four is joined to each of the eight round it that also holds four, and each group of joined squares
   is a crowd: its rows, how many, their middle, how far they spread, which way and how fast they go as a body. A crowd
   is what men perceive, nothing more: no infected reads it (agents M7). It keeps its name from one second to the next
   while most of its rows are the ones it had (a crowd that splits: the larger part keeps it), so a man's count of it,
   and his store's, follow it.

   WHO IS AN INDIVIDUAL to the man looking (plan §4.7, D-S2-6), handed to his eyes as any man is:
     - every row within 15 m of him (the near field, EST);
     - the FRONT RANK: the nearest row of the crowd in each 2 degree sector of bearing from him (EST: a man's shoulders
       at 15-30 m span 1-2 degrees);
     - any row closing on him faster than its crowd does by 0.5 m/s (the one that breaks toward him);
     - any row he or a man of his section aimed at within the last 3 s (weapons.js's aim point: what they are watching;
       his section, because what his mates are firing at he is watching too, EST);
     - every row in no crowd (a few standing apart are a few figures, each seen or not as itself).
   His eyes do with them what they do with a man: the light, the field of his eye, the line of sight, the time a shape
   takes to make out (weapons.js). NOTHING IS UNSEEN: the rest of a crowd is perceived over the shoulders of its front
   rank — every row of it in a sector whose front he made out, out to the range his eye reaches by the light that front
   stood in — and bodies hide no bodies (D-S2-6). So a crowd whose front is all behind a wall is not seen at all, and one
   coming round a corner is counted as more of it comes round.

   THE PERCEPT. For each crowd he sees, u.crowds holds {id, n, x, y, ext, vx, vy, heading, speed, closing, near, far,
   ind, rest, down, t}: n is HIS count, not the truth (below); x, y and ext where the part he sees is and how far it
   spreads; vx, vy its velocity as a body (heading in radians, speed in m/s); closing how fast it comes at him (m/s, less
   than 0 going away); near and far the nearest and farthest he sees of it; ind how many of it he holds as individuals,
   rest = n - ind at the least 0, the mass behind them; down how many of it are crawling or down; t when.
   HIS COUNT is agents M10's: below five a man sees how many; above, a glance is an estimate, n·exp(σε), whose error
   grows with the number (σ the adult Weber fraction for numerosity, 0.11: Halberda & Feigenson 2008), wider under
   stress and in the dark (EST, up to 0.25), and above twenty an untrained eye compresses, 20·(n/20)^0.9 (Izard &
   Dehaene 2008; trained men, counting in fives and tens, half the bias, EST). He keeps a count while the crowd stays
   within a tenth of what he counted, for 3 s (EST; know.js keeps it so), so it does not jump about at every look. The
   count is K's: S.countEstimate and P.knowCrowd, which also puts the crowd in his store (talk.js, know.js; K1). Until
   K1 lands S.countEstimate is the gate's stub, which says the true number, and this file counts by the same rule on the
   man's own dice (never the battle's stream).
   A row of a crowd he has in view that steps out of the mass (into the front rank, or toward him) is no stranger: it
   starts with the certainty of the crowd it came from (0.9, EST, as a figure he has watched), so the front rank's
   shuffling does not make him lose sight of a crowd he is watching.

   WHAT READS IT: what is coming at him, in zFirePlan and the withdrawal's read (O's fire-modes.js and withdraw.js:
   requests/o-v1.diff), the section's picture (K's ai-picture.js: k-v1.diff) and the card (S.crowdCardLines; z-draw.js
   registers it with the draw layers). selectTarget reads individuals only, as it does today: a man fires at a figure,
   never at a percept.

   THE SWITCH: S.crowdPerceptModel (S.living2Switches), which needs the store (S.zStoreModel). Off, or with no store,
   every row in his bound is handed to his eyes, as sim.js does, and nothing here runs: the First Night release's battle
   to the bit (the proofs of plan §9.2). The rows are read through the store's contract (requests/z-v1.diff): Z.n, Z.c's
   x, y, vx, vy, flag, zid, Z.handle(row), Z.rowOf(zid), Z.perceiveR. */
(function(root){
'use strict';
const {Simulation:S,clamp}=CinderSim,P=S.prototype;
const D=root.CinderDMath;
const FL=(root.CinderZSchema&&root.CinderZSchema.FLAG)||{ON:1,LOW:8,DOWN:64,DEAD:1024};
const ON=FL.ON,LOW=FL.LOW,DOWN=FL.DOWN,DEAD=FL.DEAD;
const ZBASE=S.Z_BASE||16777216;
const PI=Math.PI;

/* The switch is living.js's (S.crowdPerceptModel, in S.living2Switches); its table is extended here, never replaced. */
const CP=Object.assign(S.crowdPerceptModel||(S.crowdPerceptModel={on:true}),{
 square:16,           // m: the men index's squares (men-index.js; z-core.js zc_index16), of which crowds are made
 min:4,               // rows a square holds to be part of a crowd (plan §4.7)
 every:1,             // s: the crowds made again (plan §4.7)
 near:15,             // m: the near field, every row in it an individual (EST, plan §4.7)
 sector:2,            // degrees: the front rank's sectors of bearing (EST: a man's shoulders at 15-30 m, plan §4.7)
 closing:.5,          // m/s: closing on him faster than its crowd by this, an individual (plan §4.7)
 aimed:3,             // s: a row he or his section aimed at within this, an individual (plan §4.7)
 keep:3,              // s: a count kept while its crowd stays within `drift` of what was counted (EST; know.js's)
 drift:.1,
 inherit:.9,          // the certainty a row of a crowd in view starts with when it steps out of the mass (EST)
 fresh:3,             // s: a percept older than this is not his any more (the card, the readers)
 nightSight:2.2,      // weapons.js: a night sight's reach in the dark
 /* agents M10's counting, for the stand-in until K1 (know.js S.countEstimate has the same rule) */
 count:{subitize:4,weber:.11,stress:.07,dark:.07,max:.25,above:20,exponent:.9,trainedBias:.5},
 time:false,          // measurement: the ms this file spends, in stats.ms
 stats:{clusterings:0,clusters:0,clustered:0,looks:0,rows:0,individuals:0,mass:0,percepts:0,counted:0,kept:0,inherited:0,
  restale:0,ms:0}
});
const NS=Math.round(360/CP.sector);           // sectors round a man
const SW=2*PI/NS;
const countOf=(x     )=>x>0?Math.floor(x):0;
const now=()=>(typeof performance!=='undefined'&&performance.now)?performance.now():Date.now();

/* ---- the stand-in count (until K1: talk.js's S.countEstimate is the gate's stub, the true number) ------------------- */
const GATE_STUB='function(n,observer){returnn;}';
const isStub=(f     )=>typeof f!=='function'||String(f).replace(/\s+/g,'')===GATE_STUB;
function gauss(o     ){
 const r=o.rand,a=Math.max(1e-9,r()),b=r();
 return Math.sqrt(-2*D.ln(a))*D.cos(2*PI*b);
}
function countStandIn(n     ,o     ){
 if(!(n>0))return 0;
 const C=CP.count;o=o||{};
 if(n<=C.subitize||typeof o.rand!=='function')return n;
 const m=n>C.above?C.above*Math.pow(n/C.above,1-(1-C.exponent)*(o.trained?C.trainedBias:1)):n;
 const sigma=Math.min(C.max,C.weber+C.stress*clamp(o.stress||0,0,1)+C.dark*clamp(o.dark||0,0,1));
 return Math.max(1,Math.round(m*D.exp(sigma*gauss(o))));
}
let stubF     =null,stubIs=true;
const stubNow     =()=>{const f=S.countEstimate;if(f!==stubF){stubF=f;stubIs=isStub(f);}return stubIs;};
const countEstimate=(n     ,o     )=>stubNow()?countStandIn(n,o):S.countEstimate(n,o);
/* The observer, as know.js makes him for a man on the map (K1's P.knowObserver when it is there): trained (a soldier or
   an officer), stress (his fear, else his suppression), dark (where the crowd is), and his own dice. */
P.crowdObserver=function(u     ,at     ){
 if(this.knowObserver)return this.knowObserver(u,at);
 let light=1;
 if(this.levelAtCached){try{const v=this.levelAtCached({x:at.x,y:at.y});if(v>=0)light=clamp(v,0,1);}catch(e){}}
 else if(this.ambientLight)light=clamp(this.ambientLight(),0,1);
 const trained=!!(u.police||(u.team===0&&!u.civilian&&!u.townPerson));
 const stress=clamp(u.civ?u.civ.fear||0:(u.suppression||0)*.8,0,1);
 const seed=this.diceSeed|0,id=typeof u.id==='number'?u.id:0x51ed27;
 return{trained,stress,dark:1-light,rand:()=>S.livingDice(seed^0x63726f,id,(u._cpk=(u._cpk|0)+1))};
};

/* ---- the crowds ------------------------------------------------------------------------------------------------------ */
function State(           sim     ,Z     ){
 this.Z=Z;this.c=null;this.sec=-1;this.n=0;this.cap=0;
 this.zid=new Uint32Array(0);this.cid=new Int32Array(0);this.sq=new Int32Array(0);
 this.gw=0;this.gh=0;this.cnt=new Int32Array(0);this.lab=new Int32Array(0);this.stack=[];
 this.K=[];this.mem=new Int32Array(0);this.sparse=new Int32Array(0);this.nsparse=0;
 this.prevZid=new Uint32Array(0);this.prevCid=new Int32Array(0);this.prevN=0;this.nextId=1;
 this.aimT=-1;this.aims=new Map();
 this.stamp=1;this.mark=new Int32Array(0);
 this.frames=[];this.depth=0;
}
/* The battle's crowds, made again when a second has passed, the store's views were made again, or rows were compacted
   (a member's zid is not the one it had). */
P.crowdState=function(){
 const Z=this.Z;if(!Z||Z.open===false||!Z.c)return null;
 let st=this._cpState;
 if(!st||st.Z!==Z)st=this._cpState=new (State       )(this,Z);
 const sec=Math.floor(this.time/CP.every);
 const n=countOf(Z.n);
 if(st.sec!==sec||st.c!==Z.c||n<st.n||n>st.cap)this.crowdCluster(st);
 return st;
};
P.crowdCluster=function(st     ){
 const t0=CP.time?now():0;
 const Z=st.Z,c=Z.c,n=countOf(Z.n),W=+this.map.w,H=+this.map.h,q=CP.square;
 st.c=c;st.sec=Math.floor(this.time/CP.every);
 if(n>st.cap){const cap=Math.max(64,Math.ceil(n*1.5));
  st.cap=cap;st.zid=new Uint32Array(cap);st.cid=new Int32Array(cap);st.sq=new Int32Array(cap);st.mark=new Int32Array(cap);
  st.mem=new Int32Array(cap);st.sparse=new Int32Array(cap);}
 const gw=Math.max(1,Math.floor(W/q)+1),gh=Math.max(1,Math.floor(H/q)+1);
 if(gw*gh!==st.cnt.length){st.cnt=new Int32Array(gw*gh);st.lab=new Int32Array(gw*gh);}
 st.gw=gw;st.gh=gh;
 const cnt=st.cnt,lab=st.lab,sq=st.sq,zid=st.zid;
 cnt.fill(0);lab.fill(-1);
 /* each row on the map into its square, clamped into the field as the men index clamps a man off its edge */
 for(let r=0;r<n;r++){
  zid[r]=c.zid[r];
  const f=c.flag[r];
  if((f&ON)===0||(f&DEAD)!==0){sq[r]=-1;continue;}
  let sx=Math.floor(clamp(c.x[r],0,W)/q),sy=Math.floor(clamp(c.y[r],0,H)/q);
  if(sx>gw-1)sx=gw-1;if(sy>gh-1)sy=gh-1;
  const s=sy*gw+sx;sq[r]=s;cnt[s]++;
 }
 /* the squares that hold enough, joined to their neighbours that do, in the order of the squares */
 let K=0;const stack=st.stack;
 for(let s=0;s<gw*gh;s++){
  if(cnt[s]<CP.min||lab[s]>=0)continue;
  lab[s]=K;stack.length=0;stack.push(s);
  while(stack.length){
   const a=stack.pop(),ax=a%gw,ay=(a-ax)/gw;
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
    const bx=ax+dx,by=ay+dy;if(bx<0||by<0||bx>=gw||by>=gh)continue;
    const b=by*gw+bx;if(cnt[b]>=CP.min&&lab[b]<0){lab[b]=K;stack.push(b);}
   }
  }
  K++;
 }
 /* the rows by crowd, each crowd's in row order (a counting sort), and those in none */
 const Ks=st.K;Ks.length=K;
 for(let k=0;k<K;k++)Ks[k]={k,id:0,n:0,off:0,x:0,y:0,vx:0,vy:0,ext:0,x0:Infinity,y0:Infinity,x1:-Infinity,y1:-Infinity};
 const cid=st.cid;let ns=0;
 for(let r=0;r<n;r++){
  const s=sq[r];if(s<0){cid[r]=-1;continue;}
  const k=lab[s];cid[r]=k;
  if(k<0){st.sparse[ns++]=r;continue;}
  const C=Ks[k];C.n++;C.x+=c.x[r];C.y+=c.y[r];C.vx+=c.vx[r];C.vy+=c.vy[r];
 }
 st.nsparse=ns;
 let off=0;for(let k=0;k<K;k++){const C=Ks[k];C.off=off;off+=C.n;C.x/=C.n;C.y/=C.n;C.vx/=C.n;C.vy/=C.n;C.fill=C.off;}
 for(let r=0;r<n;r++){const k=cid[r];if(k>=0){const C=Ks[k];st.mem[C.fill++]=r;}}
 for(let k=0;k<K;k++){
  const C=Ks[k];let e=0;
  for(let m=C.off;m<C.off+C.n;m++){const r=st.mem[m],X=c.x[r],Y=c.y[r],dx=X-C.x,dy=Y-C.y,d=dx*dx+dy*dy;
   if(d>e)e=d;if(X<C.x0)C.x0=X;if(Y<C.y0)C.y0=Y;if(X>C.x1)C.x1=X;if(Y>C.y1)C.y1=Y;}
  C.ext=Math.sqrt(e);
 }
 /* names: each crowd takes the name most of its rows had (rows and the last crowds both run in increasing zid), the
    larger claim first; a name is given once, and a crowd that finds none is new */
 const votes=new Map();
 {let p=0;const pz=st.prevZid,pc=st.prevCid,pn=st.prevN;
  for(let r=0;r<n;r++){
   const k=cid[r];if(k<0)continue;
   const z=zid[r];while(p<pn&&pz[p]<z)p++;
   if(p<pn&&pz[p]===z&&pc[p]>0){const key=k*4294967296+pc[p];votes.set(key,(votes.get(key)||0)+1);}
  }}
 const claims=[];for(const [key,v] of votes){const k=Math.floor(key/4294967296),id=key-k*4294967296;claims.push({k,id,v});}
 claims.sort((a,b)=>b.v-a.v||a.k-b.k||a.id-b.id);
 const taken=new Set();
 for(const cl of claims){const C=Ks[cl.k];if(C.id||taken.has(cl.id))continue;C.id=cl.id;taken.add(cl.id);}
 for(let k=0;k<K;k++){const C=Ks[k];if(!C.id)C.id=st.nextId++;}
 if(st.prevZid.length<st.cap){st.prevZid=new Uint32Array(st.cap);st.prevCid=new Int32Array(st.cap);}
 for(let r=0;r<n;r++){st.prevZid[r]=zid[r];const k=cid[r];st.prevCid[r]=k>=0?Ks[k].id:0;}
 st.prevN=n;st.n=n;
 CP.stats.clusterings++;CP.stats.clusters+=K;CP.stats.clustered+=off;
 if(CP.time)CP.stats.ms+=now()-t0;
};
/* The rows his section aimed at within CP.aimed seconds (weapons.js's aim point on each man: {x, y, t, id}), once a
   step: section key (or the man's own id, for a man in none) -> [zid]. */
function aimsOf(sim     ,st     ){
 if(st.aimT===sim.tick)return st.aims;
 st.aimT=sim.tick;const A=st.aims;A.clear();
 const us=sim.units;
 for(let i=0;i<us.length;i++){
  const v=us[i],a=v.aimPoint;
  if(!a||typeof a.id!=='number'||a.id<ZBASE||!(sim.time-a.t<CP.aimed)||!v.alive)continue;
  const key=v.squad!=null?'s'+v.squad:'u'+v.id;
  let l=A.get(key);if(!l)A.set(key,l=[]);l.push(a.id-ZBASE);
 }
 return A;
}
/* A frame of one man's look: which rows of which crowds were handed to his eyes, each member's sector and distance, the
   front of each sector; kept until his look is over (looks may nest: a frame a depth). */
function frameAt(st     ){
 const d=st.depth;let F=st.frames[d];
 if(!F)F=st.frames[d]={u:null,t:-1,n:0,cap:0,row:new Int32Array(0),sec:new Int16Array(0),dist:new Float64Array(0),
  cl:[],ncl:0,fr:[],fd:[],fs:[],stamp:0,sel:[]};
 return F;
}
function ensureFrame(F     ,need     ){
 if(need<=F.cap)return;
 const cap=Math.max(256,Math.ceil(need*1.5));
 const row=new Int32Array(cap),sec=new Int16Array(cap),dist=new Float64Array(cap);
 row.set(F.row.subarray(0,F.n));sec.set(F.sec.subarray(0,F.n));dist.set(F.dist.subarray(0,F.n));
 F.row=row;F.sec=sec;F.dist=dist;F.cap=cap;
}
function sectorsFor(F     ,j     ){
 if(!F.fr[j]){F.fr[j]=new Int32Array(NS);F.fd[j]=new Float64Array(NS);F.fs[j]=new Int32Array(NS);}
 return j;
}

/* ---- whom a man might see -------------------------------------------------------------------------------------------- */
const baseCandidates=P.perceptionCandidates;
P.perceptionCandidates=function(u     ){
 const Z=this.Z;
 if(!CP.on||!Z||Z.open===false||!Z.c||!u||u.isRow||u.zombie)return baseCandidates.call(this,u);
 const st=this.crowdState();if(!st)return baseCandidates.call(this,u);
 const t0=CP.time?now():0;
 /* everybody and every vehicle, as sim.js gives them; then the rows his eyes are handed, in row order */
 const out=[...this.units,...this.vehicles];
 const c=Z.c,n=countOf(Z.n),ux=u.x,uy=u.y,R=Z.perceiveR>0?Z.perceiveR:2000,R2=R*R,near2=CP.near*CP.near;
 const F=frameAt(st);F.u=u;F.t=this.time;F.n=0;F.ncl=0;
 const sel=F.sel;sel.length=0;
 const mark=st.mark,stamp=++st.stamp;
 const pick=(r     )=>{if(mark[r]!==stamp){mark[r]=stamp;sel.push(r);}};
 const inBound=(r     )=>{const dx=c.x[r]-ux,dy=c.y[r]-uy;return dx*dx+dy*dy<=R2;};
 /* those in no crowd, and those added since the crowds were made */
 let stale=false;
 for(let k=0;k<st.nsparse;k++){const r=st.sparse[k];if(c.zid[r]!==st.zid[r]){stale=true;break;}const f=c.flag[r];if((f&ON)!==0&&(f&DEAD)===0&&inBound(r))pick(r);}
 for(let r=st.n;r<n;r++){const f=c.flag[r];if((f&ON)!==0&&(f&DEAD)===0&&inBound(r))pick(r);}
 /* what he and his section are aiming at */
 const A=aimsOf(this,st),aimed=A.get(u.squad!=null?'s'+u.squad:'u'+u.id);
 if(aimed)for(const z of aimed){const r=Z.rowOf?Z.rowOf(z):-1;if(r>=0&&r<n){const f=c.flag[r];if((f&ON)!==0&&(f&DEAD)===0){pick(r);}}}
 /* the crowds: near field, breakers and the aimed-at as themselves; the front rank by sector; the rest remembered for
    the count after his eyes have done */
 for(let k=0;k<st.K.length&&!stale;k++){
  const C=st.K[k];
  if(C.x1<ux-R||C.x0>ux+R||C.y1<uy-R||C.y0>uy+R)continue;
  const dxc=C.x-ux,dyc=C.y-uy,dc=Math.sqrt(dxc*dxc+dyc*dyc)||1;
  const ck=-(C.vx*dxc+C.vy*dyc)/dc+CP.closing;
  const j=F.ncl++;sectorsFor(F,j);
  const fr=F.fr[j],fd=F.fd[j],fs=F.fs[j],fstamp=++F.stamp;
  const rec=F.cl[j]||(F.cl[j]={});
  rec.C=C;rec.off=F.n;rec.secs=rec.secs||[];rec.secs.length=0;rec.stamp=fstamp;
  ensureFrame(F,F.n+C.n);
  for(let m=C.off,e=C.off+C.n;m<e;m++){
   const r=st.mem[m];
   if(c.zid[r]!==st.zid[r]){stale=true;break;}
   const f=c.flag[r];if((f&ON)===0||(f&DEAD)!==0)continue;
   const dx=c.x[r]-ux,dy=c.y[r]-uy,d2=dx*dx+dy*dy;if(d2>R2)continue;
   const d=Math.sqrt(d2);
   let s=Math.floor((D.atan2(dy,dx)+PI)/SW);if(s>=NS)s=NS-1;else if(s<0)s=0;
   const w=F.n++;F.row[w]=r;F.sec[w]=s;F.dist[w]=d;
   if(fs[s]!==fstamp){fs[s]=fstamp;fd[s]=d2;fr[s]=r;rec.secs.push(s);}
   else if(d2<fd[s]){fd[s]=d2;fr[s]=r;}
   if(d2<=near2)pick(r);
   else if(d>0&&-(c.vx[r]*dx+c.vy[r]*dy)/d>ck)pick(r);
  }
  if(stale)break;
  rec.len=F.n-rec.off;
  for(let i=0;i<rec.secs.length;i++)pick(fr[rec.secs[i]]);
 }
 if(stale){
  /* rows compacted under the crowds (the store's compaction runs at the second's first step; a look in the same step
     before it is impossible, but a store driven by hand can do it): make them again and look again; and if they moved
     again under that, this look is sim.js's (every row handed to his eyes), never a battle stopped by a throw */
  CP.stats.restale++;st.sec=-1;this.crowdState();
  if(st.again)return baseCandidates.call(this,u);
  st.again=true;try{return this.perceptionCandidates(u);}finally{st.again=false;}
 }
 sel.sort((a     ,b     )=>a-b);
 /* a row stepping out of a crowd he has in view starts with the certainty of the crowd */
 const prev=u.crowds&&u.crowds.length&&this.time-u.crowdsT<=CP.fresh?u.crowds:null;
 if(prev&&u.spotted){
  for(let j=0;j<F.ncl;j++){
   const rec=F.cl[j],P_=prev.find((p     )=>p.id===rec.C.id);if(!P_||!P_._secs)continue;
   for(let w=rec.off,e=rec.off+rec.len;w<e;w++){
    const r=F.row[w];if(mark[r]!==stamp||!P_._secs.has(F.sec[w])||F.dist[w]>P_.far+CP.square)continue;
    /* (Drift 7.40.3) written down with what it was, for experience.js's scanning drift (weapons.js perceive says why) */
    const id=ZBASE+c.zid[r];if(!(u.spotted[id]>=CP.inherit)){if(this._grewFor===u&&this._grewLog)this._grewLog.push(id,u.spotted[id]||0);u.spotted[id]=CP.inherit;CP.stats.inherited++;}
   }
  }
 }
 for(let i=0;i<sel.length;i++)out.push(Z.handle(sel[i]));
 CP.stats.looks++;CP.stats.rows+=F.n+st.nsparse;CP.stats.individuals+=sel.length;
 F.used=true;
 if(CP.time)CP.stats.ms+=now()-t0;
 return out;
};

/* ---- after his eyes: what he made of each crowd ----------------------------------------------------------------------- */
const basePerceive=P.perceive;
if(basePerceive)P.perceive=function(u     ){
 const Z=this.Z;
 if(!CP.on||!Z||Z.open===false||!u||u.isRow||u.zombie)return basePerceive.call(this,u);
 const st=this.crowdState();if(!st)return basePerceive.call(this,u);
 st.depth++;
 const F=frameAt(st);F.used=false;F.u=null;
 let out;
 try{out=basePerceive.call(this,u);}
 finally{st.depth--;}
 if(F.used&&F.u===u&&F.t===this.time)this.crowdForm(u,st,F);
 return out;
};
/* A man's sight range as weapons.js reckons it before the light at what he looks at: his weapon's, the day's
   visibility, and a night sight in the dark. */
function sightRange(sim     ,u     ){
 const base=(u.weapon==='MARKSMAN'?800:u.weapon==='SCOUT'?600:u.vehicle?600:500)*(sim.visibility??1);
 const dark=!!(sim.darkRate&&sim.ambientLight&&sim.ambientLight()<.9);
 return base*(dark&&!byLaw(sim)&&(sim.gogglesOn?sim.gogglesOn(u):u.nightSight)?CP.nightSight:1);
}
/* (As dark as it is 7.421) by the law of sight what goggles make of it depends on the light at what he looks at (flares.ts tubeFactor) */
const byLaw=(sim     )=>!!(S.nightLit&&S.nightLit()&&sim.tubeFactor);
P.crowdForm=function(u     ,st     ,F     ){
 const t0=CP.time?now():0;
 const Z=st.Z,c=Z.c,mark=st.mark,seenStamp=++st.stamp;
 /* whom he made out (weapons.js's seen; outbreak.js keeps the quiet ones he saw apart, in sighted) */
 for(const list of [u.seen,u.sighted]){
  if(!list)continue;
  for(const id of list){if(typeof id!=='number'||id<ZBASE)continue;const r=Z.rowOf?Z.rowOf(id-ZBASE):-1;if(r>=0)mark[r]=seenStamp;}
 }
 const range=sightRange(this,u),tube=byLaw(this)&&!!(this.isDark&&this.isDark()&&this.gogglesOn&&this.gogglesOn(u)),lit=!!(this.lightFactor&&(this.hasLocalLight?this.hasLocalLight():this.flares&&this.flares.length));
 const out=[];
 for(let j=0;j<F.ncl;j++){
  const rec=F.cl[j],C=rec.C,fr=F.fr[j],fs=F.fs[j];
  /* the sectors whose front he made out, and how far his eye reaches in each by the light the front stood in */
  const reach=new Map();
  for(const s of rec.secs){
   if(fs[s]!==rec.stamp)continue;
   const r=fr[s];if(mark[r]!==seenStamp)continue;
   let k=range;if(lit||tube){const h=Z.handle(r);k*=tube?this.tubeFactor(h,u):this.lightFactor(h);}
   reach.set(s,k);
  }
  let n=0,ind=0,down=0,sx=0,sy=0,svx=0,svy=0,dmin=Infinity,dmax=0;
  const per=F.per||(F.per=[]);per.length=0;
  for(let w=rec.off,e=rec.off+rec.len;w<e;w++){
   const r=F.row[w],d=F.dist[w],self=mark[r]===seenStamp;
   if(!self){const k=reach.get(F.sec[w]);if(k===undefined||d>k)continue;}
   n++;if(self)ind++;per.push(r);
   if((c.flag[r]&(LOW|DOWN))!==0)down++;
   sx+=c.x[r];sy+=c.y[r];svx+=c.vx[r];svy+=c.vy[r];if(d<dmin)dmin=d;if(d>dmax)dmax=d;
  }
  if(!n)continue;
  const x=sx/n,y=sy/n,vx=svx/n,vy=svy/n;
  let e=0;for(let i=0;i<per.length;i++){const r=per[i];const dx=c.x[r]-x,dy=c.y[r]-y,q=dx*dx+dy*dy;if(q>e)e=q;}
  const dx=x-u.x,dy=y-u.y,dd=Math.sqrt(dx*dx+dy*dy)||1;
  const p={id:C.id,n,x,y,ext:Math.sqrt(e),vx,vy,heading:D.atan2(vy,vx),speed:Math.sqrt(vx*vx+vy*vy),closing:-(vx*dx+vy*dy)/dd,
   near:dmin,far:dmax,ind,rest:0,down,t:this.time};
  Object.defineProperty(p,'_n',{value:n,enumerable:false,writable:true});
  Object.defineProperty(p,'_secs',{value:new Set(reach.keys()),enumerable:false,writable:true});
  p.n=this.crowdCount(u,p);
  p.rest=Math.max(0,p.n-ind);
  out.push(p);
  CP.stats.percepts++;CP.stats.mass+=n-ind;
 }
 u.crowds=out;u.crowdsT=this.time;
 if(CP.time)CP.stats.ms+=now()-t0;
};
/* His count of a crowd he sees n of: K's when K's store answers (P.knowCrowd, K1), else the same rule here, kept while
   the crowd stays within a tenth of what he counted and for CP.keep seconds. */
P.crowdCount=function(u     ,p     ){
 const n=p._n;
 const k=this.knowCrowd?this.knowCrowd(u,{n,x:p.x,y:p.y,spread:p.ext,id:'z'+p.id,kind:'group'}):null;
 if(k&&k.n>0){CP.stats.counted++;return k.n;}
 const memo=u._cpMemo||(u._cpMemo={}),m=memo[p.id];
 if(m&&this.time-m.t<CP.keep&&Math.abs(m.n-n)<=CP.drift*m.n){CP.stats.kept++;return m.nh;}
 const nh=countEstimate(n,this.crowdObserver(u,p));
 memo[p.id]={n,nh,t:this.time};CP.stats.counted++;
 return nh;
};

/* ---- for the readers ------------------------------------------------------------------------------------------------- */
/* His crowds now (none older than CP.fresh). */
P.crowdsOf=function(u     ){return u&&u.crowds&&this.time-(u.crowdsT??-99)<=CP.fresh?u.crowds:[];};
/* What of his crowds is coming at him within R, as the time sums count what is coming (zFirePlan, wdRead): for each
   crowd coming at him (closing at 0.3 m/s or more, or within 10 m), the mass behind the individuals he holds (rest),
   spread evenly from its near edge to its far (or R), at the speed it comes at him. fn(d, vs, crowd, x, y) once a body,
   nearest first within a crowd, (x, y) the point d metres from him toward the crowd's middle; at most the nearest `max`
   of each crowd (the time sums look at the first 30 to arrive). Returns how many. */
P.crowdComing=function(u     ,R     ,fn     ,max     ){
 max=max==null?30:max;let k=0;
 for(const p of this.crowdsOf(u)){
  if(p.near>R||!(p.rest>0))continue;
  if(p.closing<.3&&p.near>10)continue;
  const vs=Math.max(.3,p.closing),dx=p.x-u.x,dy=p.y-u.y,dc=Math.sqrt(dx*dx+dy*dy)||1;
  const span=Math.max(0,Math.min(p.far,R)-p.near),m=p.rest;
  for(let i=0;i<m&&i<max;i++,k++){const d=p.near+span*(i+1)/(m+1);fn(d,vs,p,u.x+dx/dc*d,u.y+dy/dc*d);}
 }
 return k;
};
/* How many more than the figures they made out a set of men believe they see, in crowds: each crowd once (by its
   name), at the largest count any of them holds of the mass behind its individuals. */
P.crowdRestOf=function(men     ){
 const best=new Map();
 for(const u of men)for(const p of this.crowdsOf(u)){const b=best.get(p.id);if(b===undefined||p.rest>b)best.set(p.id,p.rest);}
 let n=0;for(const v of best.values())n+=v;return n;
};

/* ---- the card ---------------------------------------------------------------------------------------------------- */
const COMPASS=['east','south-east','south','south-west','west','north-west','north','north-east'];
const compass=(a     )=>COMPASS[((Math.round(a/(PI/4))%8)+8)%8];
function about(n     ){
 if(n<10)return String(n);
 const r=n<30?5:n<100?10:n<1000?50:100;
 return String(Math.max(r,Math.round(n/r)*r));
}
/* One line a crowd, as a man says it: "a crowd of about 200, north, 120 m, coming at us". */
S.crowdLine=function(p     ,from     ){
 const n=p.n,dx=p.x-from.x,dy=p.y-from.y,d=Math.sqrt(dx*dx+dy*dy);
 const what=n<=4?(n===1?'one of them':n+' of them'):n<=20?'a group of about '+about(n):'a crowd of about '+about(n);
 const where=d<CP.near?'on us':compass(D.atan2(dy,dx))+', '+(d<100?Math.round(d/5)*5:Math.round(d/10)*10)+' m';
 const go=p.closing>.4?'coming at us':p.speed>.4?'moving '+compass(p.heading):'standing';
 return what+', '+where+', '+go;
};
/* The card's lines for a man: his own crowds, and for a section's leader those his men within voice of him see that he
   does not (shouted, not transmitted: ai-picture.js sectionPicture's rule), each said as its finder counts it. */
S.crowdCardLines=function(sim     ,u     ){
 if(!sim||!u||!sim.crowdsOf)return[];
 const own=sim.crowdsOf(u),lines=own.map((p     )=>S.crowdLine(p,u)),have=new Set(own.map((p     )=>p.id));
 const node=sim.commandNet&&sim.commandNet.squads&&u.squad!=null?sim.commandNet.squads[u.squad]:null;
 if(node&&node.leader===u.id){
  const voice=(S.netModel&&S.netModel.voice)||18;
  for(const v of sim.units){
   if(v===u||!v.alive||v.squad!==u.squad||v.zombie)continue;
   if(Math.hypot(v.x-u.x,v.y-u.y)>voice)continue;
   for(const p of sim.crowdsOf(v))if(!have.has(p.id)){have.add(p.id);lines.push(S.crowdLine(p,u)+' (says '+(v.person&&v.person.name||'a man of the section')+')');}
  }
 }
 return lines;
};
P.crowdCardLines=function(id     ){const u=this.unitById?this.unitById(id):this.units[id];return u?S.crowdCardLines(this,u):[];};

root.CinderZPercept={CP,NS,countStandIn,isStub,sightRange:(sim     ,u     )=>sightRange(sim,u),about};
})(typeof globalThis!=='undefined'?globalThis:this);
