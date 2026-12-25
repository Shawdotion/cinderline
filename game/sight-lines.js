/* GENERATED from src/sight-lines.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Cores 5.4 — the sight lines men will need, worked out before they need them.

   Seeing is the largest single cost in a big battle: every man, two or three times a second, asks for a line to
   nearly every enemy, and each line is a walk through the ground and the buildings between them. Those questions
   were asked one at a time, in the middle of each man's turn, on the battle's one thread.

   But which men will look round in the next step is known at the end of this one (a man thinks when his think
   timer runs out, sim.js), and so is where everybody is. So at the end of each step the battle writes down every
   line the men about to look round will want — from each man's eye to every enemy's body, and past the edge of a
   corner to the head and shoulder of a man leaning round it — and works them out together, before the next step
   begins. When the next step's man looks round, his lines are already there.

   That is one step of latency in what a man sees — a thirtieth of a second, a tenth of the time it takes an eye and
   a brain to register anything — and it is the same latency for everybody. Smoke is still looked through as it is
   at the moment of looking (operations.js), and a man who looks round when nobody expected him to (something made
   him) works his lines out on the spot, as before.

   Worked out together, the lines can be worked out anywhere: on the battle's own thread, or on the machine's other
   cores (sight-workers.js), with the same answer either way — the next step does not begin until the answers are
   in. */
(function(){
'use strict';
const {Simulation:S}=CinderSim,P=S.prototype;
const baseStep=P.step,basePerceive=P.perceive;
if(!baseStep||!basePerceive||!P.losBlocked)return;

const LINES={on:true,rows:true};
S.sightLineModel=LINES;
/* Room: each looker's reach (weapons.js sightReach), with a margin for how far he and a man he looks at can move
   between the end of this step, where the batch is written down, and his look in the next (a hull at 30 m/s goes a
   metre in a step). A looker it gives no reach for leaves nothing out. */
const REACH=S.sightReachModel||(S.sightReachModel={on:true,margin:5});
const reachOf=(sim     ,u     )=>{if(REACH.on!==true||!sim.sightReach)return Infinity;const R=sim.sightReach(u);return R>0&&R<Infinity?R+REACH.margin:Infinity;};
const ROWS_FOR=1;   // seconds a row a look asked about stays in the batch (Faces in the crowd 7.37.24)

/* The points operations.js `sight` uses, with the same arithmetic in the same order. */
function eye(sim     ,a     ,o     ){if(a.vpOf){o.x=a.wx;o.y=a.wy;o.z=a.wz;return o;}return sim.eyeAt(a,o);}   // (one eye: operations.js eyeAt, a prone man's at his head; (Vision points 7.99) a vehicle's place it sees from, vision.ts)
function body(sim     ,b     ,o     ){return sim.lookPoint(b,o);}
function leaning(sim     ,b     ,o     ){return sim.leanPoint(b,o);}

/* Everything a line needs, written down once: each man looking (his eye, whether he is a hull that his own lines
   leave out, his side) and each man or vehicle looked at (its body, the leaning head if there is one, its side). A
   line is a looker and a target; the batch asks every pair of them that are on different sides, a man never of
   himself, in the order the 5.4 batch did (looker by looker, target by target), and keeps the answers in one array
   of bytes, a row to a looker: 1 seen, 2 seen by the leaning head, 0 not seen, -1 not asked.

   Engine 6.0. The 5.4 batch wrote each pair down as an object of its own, with the target's body (and the ground
   under it) worked out again for every man looking at it, and indexed the answers as a map for each looker: in a
   woodland skirmish of 330 men, 4,300 objects and as many map entries a step, about 5% of the step before a single
   line was looked along. Now each eye and each body is worked out once, the pairs are only their places in the two
   lists, and a man's answer is found by his row and the target's column. */
P.sightBatch=function(dt     ){
 const lookers=[],targets=[],next=this.time+dt;
 /* A man looks round when his think runs out (sim.js). A vehicle's crew every thirtieth step, or when it has not looked
    for a second (operations.js, mounts.js); a gunner in a hatch when his next look is due (mounts.js). */
 for(const u of this.units)if(u.alive&&!u.vehicle&&!u.zombie&&u.think-dt<=0)lookers.push(u);
 for(const v of this.vehicles||[]){
  if(!(v.hp>0)||v.editorRemoved)continue;
  /* (Vision points 7.99) a row for each place its seeing is done from, where it has them (vision.ts), its eye at each */
  if((this.tick+1)%30===0||next-(v.lastPerception??-99)>1){const V=this.visionRows?this.visionRows(v):null;if(V!==null)for(let i=0;i<V.length;i++)lookers.push(V[i]);else lookers.push(v);}
  for(const m of v.mounts||[])if(m.exposed&&m.alive!==false&&next>=(m.lookAt??0))lookers.push(m);
 }
 if(!lookers.length)return null;
 for(const v of this.units)if(v.alive&&!v.editorRemoved)targets.push(v);
 for(const v of this.vehicles||[])if(v.alive&&!v.editorRemoved)targets.push(v);
 /* Faces in the crowd 7.37.24. The infected are rows of their store (z-store.js) since Stage 2, not men in this.units, and so
    were in no batch: every line from a man to one of them was worked out in the middle of his look, on the page's own
    thread, in a crowd battle most of the lines there are (the evacuation of an overrun town: 2,575 in one step at a
    minute in, every one to a row). Every row a man's look has asked about in the last second (`wantRow` below: z-percept.js
    hands a look the rows he can make out one by one) is now a body in the batch, as a man is, with the same one step of
    latency; a row no look has asked about lately is worked out where it is asked, as before. Which rows those are is the
    battle's own doing, its looks: never whether a row happens to have a handle, which anything may make by asking (a
    panel reading a rescue's options), and which is only ever a view of the row (z-store.js). */
 /* (Those that count 7.38.1) The asking is kept by zid (`wantRow` below) and the rows are taken in row order, which is
    zid order, so each finds its column by its zid in an array (`colZ`), not by a map of objects: the same rows, the same
    answers, at a fraction of the cost per row a look asks about. */
 const Z=LINES.rows===false?null:this.Z,firstRow=targets.length,W=this._wantZ;
 if(Z&&Z.open!==false&&Z.H&&Z.c&&W!==undefined){
  const keep=this.time-ROWS_FOR,H=Z.H,zc=Z.c.zid,n=Z.n,m=W.length;
  for(let r=0;r<n;r++){const z=zc[r];if(z<m&&W[z]>=keep){const h=H[r];if(h!=null&&h.r>=0&&h.alive)targets.push(h);}}
 }
 const nRow=targets.length-firstRow,zid0=nRow?targets[firstRow].zid:0;
 const colZ     =nRow?new Int32Array(targets[targets.length-1].zid-zid0+1):null;
 const nL=lookers.length,nT=targets.length,p={x:0,y:0,z:0};
 const eyes=new Float64Array(nL*3),ign=new Array(nL),lt=new Int32Array(nL),self=new Int32Array(nL),lid=new Int32Array(nL),reach=new Float64Array(nL);
 const bodies=new Float64Array(nT*3),leans=new Float64Array(nT*3),hasLean=new Uint8Array(nT),tt=new Int32Array(nT);
 /* Sides as numbers: equal numbers for sides that are ===, and a number of its own for every side that is not even
    equal to itself. A side that is a small whole number (every battle's are 0 and 1) is its own number; any other
    is numbered from 2^30 up as it is met. */
 const sides=new Map();let odd=-1;
 const side=(t     )=>{if(typeof t==='number'&&t>=0&&t<0x40000000&&t===(t|0))return t|0;if(t!==t)return odd--;
  let k=sides.get(t);if(k===undefined)sides.set(t,k=0x40000000+sides.size);return k;};
 /* Where each target is in the list: a man by his id (each a place in a table as long as the battle's list of men),
    anything else by a map. The last place wins, as the 5.4 batch's map of maps let the last answer stand. */
 const nU=this.units.length,colU=new Int32Array(nU),tv=new Map(),li=new Map();
 let dup=false;
 /* The lookers' sides first: a target only needs its body worked out (and the ground under it read) if somebody
    looking is on another side. A step with one or two men due to look round, all of one side, had worked out every
    man's body on both sides, and indexed every man in a map: a small batch was dearer to write down than the 5.4
    one (the battalion landing, 450 men, often has a single looker). */
 let one=-1;
 for(let r=0;r<nL;r++){const s=side(lookers[r].team);lt[r]=s;one=r===0?s:one===s?one:-1;}
 for(let c=0;c<nT;c++){const v     =targets[c],o=c*3,s=side(v.team);tt[c]=s;
  if(c>=firstRow){const k=v.zid-zid0;if(colZ[k]!==0)dup=true;colZ[k]=c+1;}
  else{const id=v.id;
   if(typeof id==='number'&&id>=0&&id<nU&&this.units[id]===v){if(colU[id]!==0)dup=true;colU[id]=c+1;}
   else{if(tv.has(v))dup=true;tv.set(v,c);}}
  if(s===one&&one>=0)continue;
  body(this,v,p);bodies[o]=p.x;bodies[o+1]=p.y;bodies[o+2]=p.z;
  if(v.lean&&!v.vehicle){leaning(this,v,p);leans[o]=p.x;leans[o+1]=p.y;leans[o+2]=p.z;hasLean[c]=1;}
  /* (Quarters 7.424) ...or over the top of something, where his eye is (operations.ts sight) */
  else if(c<firstRow&&!v.vehicle&&this.headOver&&this.headOver(v)){this.eyeAt(v,p);leans[o]=p.x;leans[o+1]=p.y;leans[o+2]=p.z;hasLean[c]=1;}}
 const L={tick:this.tick,nL,nT,L:lookers,T:targets,eyes,ign,lt,self,lid,reach,bodies,leans,hasLean,tt,dup,li,colU,tv,colZ,zid0,answers:null};
 for(let r=0;r<nL;r++){const u=lookers[r],o=r*3;
  const own=u.vpOf||u;   // (a vehicle's place it sees from is the vehicle's: its own hull left out, its own column, its reach)
  eye(this,u,p);eyes[o]=p.x;eyes[o+1]=p.y;eyes[o+2]=p.z;
  ign[r]=own.vehicle?own:null;
  self[r]=columnOf(this,L,own);
  lid[r]=typeof u.id==='number'&&this.units[u.id]===u?u.id:-1;
  reach[r]=reachOf(this,own);
  li.set(u,r);}
 return L;
};
/* Target b's column in batch L (its last, if it is listed twice), or -1. */
function columnOf(sim     ,L     ,b     ){
 if(b.isRow===true){const Z=L.colZ;if(Z===null||Z===undefined)return -1;const k=b.zid-L.zid0;if(!(k>=0&&k<Z.length))return -1;const c=Z[k]-1;return c>=0&&L.T[c]===b?c:-1;}
 const id=b.id;
 if(typeof id==='number'&&id>=0&&id<L.colU.length&&sim.units[id]===b){const c=L.colU[id]-1;return c>=0&&L.T[c]===b?c:-1;}
 const c=L.tv.get(b);return c===undefined?-1:c;
}
/* Pairs from..to of a batch (pair k is looker k/nT, target k%nT), answered into out: here, or on another core with
   the targets and the hulls left out (T, IGN) as that core's copies of them (sight-worker.js). */
P.solveSightLines=function(B     ,T     ,IGN     ,out     ,from     ,to     ){
 const nT=B.nT,eyes=B.eyes,bodies=B.bodies,leans=B.leans,hasLean=B.hasLean,lt=B.lt,tt=B.tt,self=B.self,lid=B.lid,dup=B.dup,reach=B.reach||null;
 const s={x:0,y:0,z:0},t={x:0,y:0,z:0},l={x:0,y:0,z:0};
 /* Each looker's row of remembered walls (sim-fastpath.js): a guess to check first, never an answer. Nothing falls
    while the batch is worked out, so the structures' hit points are read once for all of it. */
 const H=S.losHints?S.losHints(this):null;
 if(S.losBatch)S.losBatch(this,true);
 try{
  let r=-1,end=-1,ig=null,side=0,me=-1,u=null,r2=Infinity;
  for(let k=from;k<to;k++){
   if(k>=end){r=(k/nT)|0;end=(r+1)*nT;const o=r*3;s.x=eyes[o];s.y=eyes[o+1];s.z=eyes[o+2];
    ig=IGN[r];side=lt[r];me=self[r];u=dup?B.L[r]:null;
    this._losHintRow=H!==null&&lid[r]>=0&&lid[r]<H.w?lid[r]*H.w:-1;
    /* Room: further than his look can reach (weapons.js sightReach), not worked out: -1, as a line not asked. */
    const rr=reach!==null?reach[r]:Infinity;r2=rr<Infinity?rr*rr:Infinity;}
   const c=k-r*nT;
   /* A target listed twice (never seen, but possible): a man's own column is then not one place, so whether he is
      looking at himself is asked of the objects themselves. Such a batch is the battle's own to work out, never
      the workers' (sight-workers.js refuses it). */
   if(tt[c]===side||(dup?T[c]===u:c===me)){out[k]=-1;continue;}
   const o=c*3,v=T[c];t.x=bodies[o];t.y=bodies[o+1];t.z=bodies[o+2];
   if(r2!==Infinity){const dx=t.x-s.x,dy=t.y-s.y;if(dx*dx+dy*dy>=r2){out[k]=-1;continue;}}
   if(!this.losBlocked(s,t,ig,v)){out[k]=1;continue;}
   if(hasLean[c]===1){l.x=leans[o];l.y=leans[o+1];l.z=leans[o+2];out[k]=this.losBlocked(s,l,ig,v)?0:2;}
   else out[k]=0;
  }
 }finally{this._losHintRow=-1;if(S.losBatch)S.losBatch(this,false);}
 return out;
};
/* The answer to each line, as operations.js `sight` would give it before smoke: seen, and by which part. */
P.solveSightBatch=function(batch     ){
 const n=batch.nL*batch.nT;
 return this.solveSightLines(batch,batch.T,batch.ign,new Int8Array(n),0,n);
};

P.step=function(dt     ){
 /* The lines worked out at the end of the last step are this step's. */
 const pending=this._sightNext;this._sightNext=null;
 /* ...answered by the first time one is asked for, so that work done on other cores overlaps the start of the step. */
 this._sightLines=pending&&pending.tick===this.tick?pending:null;
 baseStep.call(this,dt);
 this._sightLines=null;
 if(!LINES.on||this.result)return;
 const batch=this.sightBatch(dt);
 if(!batch)return;
 if(this.postSightBatch&&this.postSightBatch(batch)){this._sightNext=batch;return;}
 batch.answers=this.solveSightBatch(batch);
 this._sightNext=batch;
};
/* Only a man's own looking round reads the lines written down for him. */
P.perceive=function(u     ){
 const was=this._perceiver;this._perceiver=u;
 try{return basePerceive.call(this,u);}finally{this._perceiver=was;}
};
/* Faces in the crowd 7.37.24: a row a man's look asks about (here, or by its byte in the batch below), kept with the
   battle time it was last asked: those of the last ROWS_FOR seconds are the rows the next batch holds. Only a look asks
   (the perceiver is the one looking), so only the battle's own looks decide it. (Those that count 7.38.1) The time is
   kept by the row's zid in an array of the battle's, not in a map whose rows were then found through the map of handles:
   a zid is never given twice and a live row keeps its one handle, so it is the same record. */
function wantRow(sim     ,b     ){
 const z=b.zid;let W=sim._wantZ;
 if(W===undefined||!(z<W.length)){const N=new Float64Array(Math.max(1024,(z+1)*2)).fill(-Infinity);if(W!==undefined)N.set(W);sim._wantZ=W=N;}
 W[z]=sim.time;
}
P._sightPre=function(a     ,b     ){
 const L=this._sightLines;
 if(this._perceiver===a&&b.isRow===true)wantRow(this,b);
 if(!L||this._perceiver!==a)return undefined;
 if(!L.answers){
  if(L.pending&&this.waitSightBatch)this.waitSightBatch(L);
  if(!L.answers){this._sightLines=null;return undefined;}
 }
 /* A man asks for all his lines together: his row is looked up once. */
 let r;if(L.lastA===a)r=L.lastRow;else{r=L.li.get(a);L.lastA=a;L.lastRow=r;}
 if(r===undefined)return undefined;
 const c=columnOf(this,L,b);if(c<0)return undefined;
 const x=L.answers[r*L.nT+c];
 return x===1?SEEN:x===2?{visible:true,part:b}:x===0?UNSEEN:undefined;
};
const SEEN={visible:true,part:null},UNSEEN={visible:false,part:null};
/* Speed 7.3 (weapons.js perceive): a man's whole row, for a look that asks every line of it. `_sightRow(a)` makes
   _sightPre's tests and finds his row as it does, and gives the batch (its lastRow his row), or null where _sightPre
   would answer nothing for him. It never waits: with the answers still out on other cores it gives undefined, and the
   look asks its lines one by one, so that the battle waits for them where it always did, at the first line looked
   along (_sightPre). S.sightRowAnswer(sim, L, row * L.nT, b) is then the byte _sightPre reads for b (1 seen, 2 seen by
   the leaning head, 0 not seen), or -1 where it would answer nothing. */
P._sightRow=function(a     ){
 const L=this._sightLines;
 if(!L||this._perceiver!==a)return null;
 if(!L.answers)return undefined;
 let r;if(L.lastA===a)r=L.lastRow;else{r=L.li.get(a);L.lastA=a;L.lastRow=r;}
 return r===undefined?null:L;
};
S.sightRowAnswer=function(sim     ,L     ,base     ,b     ){if(b.isRow===true)wantRow(sim,b);const c=columnOf(sim,L,b);return c<0?-1:L.answers[base+c];};
})();
