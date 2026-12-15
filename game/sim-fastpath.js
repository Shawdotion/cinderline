/* GENERATED from src/sim-fastpath.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Exact fast paths for the simulation's hottest questions.

   Line of sight was about sixty per cent of every simulation step. Every man re-perceives two or
   three times a second, and perceiving is a ray to every enemy in range — on a 180 m map that is
   every enemy — so a hundred men cast about fourteen thousand rays a second. Each ray built a
   candidate list (and, through reinforcements.js, two more arrays), tested every candidate to
   find the NEAREST obstruction, then marched the height field up to it.

   But a sight check does not want the nearest obstruction. It wants to know whether there is
   one. When the thing being looked at is a man — who is never a collision solid — the answer is
   yes the moment ANY solid is struck, and nothing after that can change it. So the walk stops at
   the first wall, and the terrain is only marched when nothing solid was in the way.

   THE ANSWER IS THE SAME ANSWER. This file reproduces the exact chain it replaces —
   operations.js's grid walk and vehicle list, reinforcements.js's transports, battlefield.js's
   world boxes and ground, mounts.js's rule that a ray starting inside a hull is not blocked by
   it — and wherever the early answer could differ from the original's (a target that is itself
   solid; a ray starting inside a vehicle it strikes) it hands the question to the original code
   unchanged. If any of those functions has been replaced by the time it runs, it does the same.
   The seeded determinism harness compares full-precision state against the unmodified build.

   Engine 6.0 — the walk over numbers, and three narrowings, each the same answer by the same argument.

   The walk over numbers. Each structure the walk met was an object to be read: its hit points, a stamp written on it
   so it was not tested twice, battlefield.js's worldBox called to fetch its box lifted onto the ground (six fields
   compared to be sure it was still good), and the slab test returning a new object on every hit. In a woodland
   skirmish of 330 men that was about 1.9 microseconds a line, four thousand lines a step. Now the battle's grid is
   copied, whenever it is rebuilt, into two arrays of numbers (where each cell's structures start, and their places in
   the structure list), and each structure's box is kept as its six edges in a third, filled the first time the walk
   tests it (by calling worldBox, exactly when the original would have). The edges are worked out as sim.js's slab
   test works them out (min = centre - size/2, max = min + size), once, and the test is sim.js's on them, the same
   divisions in the same order. Hit points are read from the structure at the moment of asking — a structure can fall
   in the middle of a step, and the grid is only tidied of the fallen every sixty steps — except while the end-of-step
   batch is being worked out, when nothing can fall: then they are read once into a fourth array for the whole batch
   (sight-lines.js). About 0.5 microseconds a line on the same lines.

   Everything kept is kept against the grid it was made from: the structure list, its length, the grid's version
   (every place in the battle that moves, fells, breaches or flattens a structure rebuilds the grid and so counts it
   up, and navigation, cqc.js and ground-sense.js already rely on that), and the cells themselves. A box is kept over a
   rebuild only if worldBox would still hand back the very box it was made from; one worldBox already keeps when the
   grid is copied is taken up then, since asking for it again would only hand it back. A structure in a cell that is not
   the one at its place in the list (a list swapped without the grid being rebuilt) sends every line back to the 5.9
   walk over the structures themselves until the grid is rebuilt.

   1. The wall that hid him last time. A man hidden from another by a wall a third of a second ago is nearly always
      (88% of blocked lines in a woodland skirmish) hidden by the same wall now: men move a few centimetres between
      looks. If the line still meets that wall's box, the only question left is whether the walk would come to the
      wall: it goes through the cells exactly as it always did, but looks at no structure in them, only at whether the
      cell is one of the wall's own, and stops there. Then the line is blocked: the full walk would have come to the
      wall too, or stopped sooner at another, and any strike blocks. If the line misses the wall, or the walk never
      comes to its cells, the full walk is done from the start. The remembered wall is a guess to check first; it can
      never change an answer. Remembered as its place in the structure list, one number for each pair of men, so the
      table holds nothing alive (0.1 MB at 166 men, 16 MB at 2,000).
   2. A vehicle looked at. The line to a vehicle ends inside its hull, so the original asks for the NEAREST thing
      struck and compares it with the vehicle: every structure along the whole line was gathered into an array and
      tested, then the ground marched. Lines to vehicles cost about ten times a line to a man, 2.4-3.7% of all lines
      and 4% of a step in a skirmish with armour. Knowing where the line enters the hull, the answer is the same if
      the walk stops at the first structure struck before that point (it, or something nearer, is the nearest, and
      it is not the hull), the vehicles and transports are taken in the original's order with its tie rule (an
      earlier candidate wins a tie), and the ground is asked with the same cap. A transport looked at is the same
      question one place further down that order, after every vehicle: trucks.js has every man look at every enemy
      transport outside the batch, and in the battalion landing those lines to the landing craft, all sent to the
      full ray at 15 microseconds each, were a fifth of the step.
   3. A point looked at. protectedAt and viewFrom (ai-section.js) and the ground a section reads (ground-sense.js)
      only ask whether anything at all is in the way, of a point nothing can be — the any-strike question, which
      they had asked of the full nearest-hit ray. 5.4-7.2 times faster (with the walk's end below; measured
      side by side in one process, so indicative only). Once a wall hides the point, the rest of
      the line is walked only through cells holding a structure still waiting for its box, and not at all once
      none is waiting anywhere.

   Leaving a box test out must not leave out anything the test did. The one thing a test does besides answer is
   worldBox's: the first time a structure is asked for, its box is lifted onto the ground under it and kept on the
   structure, and the ground under it is read then. So the wall's own walk (1) is only trusted where every structure
   in every cell it passes has its box kept already — each cell counts the structures in it still waiting for theirs —
   and a walk that may stop early on a question the original asked of the whole line (2 and 3) still asks every
   structure along the rest of it that is waiting for its box, without testing it, as it asks every vehicle and
   transport. The battle is then the same whatever the ground does later. */
(function(){
'use strict';
const {Simulation:S,segmentBox}=CinderSim,P=S.prototype;
const baseLOS=P.losBlocked;
const ray=P.ray,candidates=P.collisionCandidates,worldBox=P.worldBox,groundHit=P.groundHit;
if(!baseLOS||!ray||!candidates||!worldBox||!groundHit)return;
/* What follows answers in place of operations.js's losBlocked and never calls it on the way: a wrapper of losBlocked
   loaded before this file would be passed over for every line to a man, a point or a hull. So the answers here are
   given only while what this wraps is the core itself (operations.js marks it); otherwise every line goes to the
   chain as it stands. Wrap losBlocked after this file, or not at all (UPDATE-ENGINE-60.md). */
const CORE=baseLOS.core===true;
/* Clear sight 7.37.21. A layer of collisionCandidates added after this file loads (rotors.ts's aircraft parts, life.js's
   dogs, craft.js's river craft, all since 7.4 and 7.10) stood this whole file aside in every battle, whether or not it
   had anything to add: every line of sight went the long way, through the candidate list and the nearest strike, which
   in a 120-man outbreak was a third of the step. Such a layer now says when it adds nothing: P.collisionCandidates.inner
   is what it wraps, and .quiet(a, b), asked with the battle as this, is true when for that stretch it hands back exactly
   the list it was given. While every layer above the chain reproduced here is quiet, the chain's answer is the one this
   file gives, so it gives it; a layer that is not quiet, or says nothing, and the original answers as before. */
function plainCandidates(sim     ,a     ,b     ){
 let f=sim.collisionCandidates;
 for(let k=0;k<16;k++){
  if(f===candidates)return true;
  const q=f&&f.quiet,inner=f&&f.inner;
  if(typeof q!=='function'||typeof inner!=='function'||q.call(sim,a,b)!==true)return false;
  f=inner;
 }
 return false;
}
S.plainCandidates=plainCandidates;

/* Switches, for side-by-side timing and checking in one process: each off is the 5.9 path (walkObjects, walkNearer,
   the original's own calls), kept as the oracle the tests hold the fast answers to. It is an oracle for exact
   editions only: an intended change to how a line is worked out is made on both paths, or the 5.9 path and the tests
   that compare with it are retired together. `check` (the tests):
   stop on any kept box that worldBox would no longer hand back as it is, which is a structure reshaped without the
   grid being rebuilt (operations.js rebuildSpatial, THE RULE). */
const MODEL     ={field:true,hint:true,vehicleTargets:true,points:true,groundFirst:true,stats:null,check:false,patch:true,hullEye:true,over:true};
S.losFastModel=MODEL;
/* Whether the last line to a hull that was not answered by a structure was hidden by the ground (vehicleLOS): only
   ever which question is asked first, never the answer. */
const GROUND={first:false};

/* (As it stands 7.97) within the hull's footprint as it stands, turned with its heading (battlefield.js S.inHullXY) */
const IH=S.inHullXY,inHull=IH?(p     ,v     )=>IH(v,p.x,p.y):(p     ,v     )=>Math.abs(p.x-v.x)<=v.w/2&&Math.abs(p.y-v.y)<=v.d/2;
/* worldBox would hand back o's kept box as it is, without working it out again: battlefield.js's boxKept
   (S.worldBoxKept), written out here so that it learns only the shapes of object asked of it here. A copy: whatever
   is added to battlefield.js's rule is added to both of these, or the field goes on trusting edges worldBox would
   have worked out afresh (test-engine-60-sight.cjs compares the three on every field of every box in a battle). */
/* (As it stands 7.97) a hull's box by its heading: the box's hv says it was made by the hull's rule (S.boxYaw) */
const BY=S.boxYaw||((o     )=>o.yaw);
const kept=(o     )=>{const c=o._wb;return c!==undefined&&c.sx===o.x&&c.sy===o.y&&c.sz===o.z&&c.w===o.w&&c.d===o.d&&c.sh===o.h&&c.yaw===(c.hv===1?BY(o):o.yaw);};
/* The same test for the vehicles and transports alone, written out again so that it learns only their few shapes:
   asked of every structure as well, as kept is, it reads them all the slow way (the battalion landing asks it of
   sixty landing craft on each of 370 lines a step). */
const keptHull=(o     )=>{const c=o._wb;return c!==undefined&&c.sx===o.x&&c.sy===o.y&&c.sz===o.z&&c.w===o.w&&c.d===o.d&&c.sh===o.h&&c.yaw===(c.hv===1?BY(o):o.yaw);};
MODEL.kept=kept;MODEL.keptHull=keptHull;
/* With MODEL.check on: structure k's kept edges are still those of the box worldBox would hand back. */
function stale(F     ,k     ){const o=F.objs[k];
 if(!(o._wb===F.wb[k]&&kept(o)))throw new Error('sight field: structure '+k+' ('+(o.fixture||o.material||'?')+') was reshaped without the grid being rebuilt (operations.js rebuildSpatial, THE RULE)');}

/* ---- the field ------------------------------------------------------------------------------------------------

   cs/ci   the grid: cell c's structures are ci[cs[c]..cs[c+1]), by their place in the structure list, in the grid's order
   box     structure k's box as its edges (x0, x1, y0, y1, z0, z1) at 6k, once ok[k]: worldBox(o) would hand back
           wb[k], the box they were worked out from, and do nothing else
   rect    the cells structure k is in (x0, x1, y0, y1): always a whole rectangle of them; empty where it is not
   unb     how many structures in each cell are still waiting for their box (never fewer than there are), and ub
           all of those counts added up: 0 once every structure in the grid has its box
   al      hit points read once for a whole batch (inBatch), as 1 standing, 0 fallen; as, an: the batch each was read
           in (Room: read the first time a line of the batch meets the structure, standingIn)
   veh     some structure is also a vehicle: mounts.js's rule would then reach into the grid, and the narrowings
           2 and 3 hand back; foreign: a cell holds a structure not at its own place in the list (see above)
   cb, cv  (Over the walls 7.347) cell c's box at 5c, once cv[c]: the square round the plans of every structure in it
           (x0, x1, y0, y1) and the highest top among them, a millimetre out each way (cellBox) */
function field(sim     ){
 const F=sim._sightField;
 if(F!==undefined&&F.objs===sim.objects&&F.n===sim.objects.length&&F.cells===sim.cells&&F.gw===sim.gridW){
  if(F.gv===sim.gridVersion)return F;
  if(MODEL.patch&&patch(sim,F)){if(MODEL.stats)MODEL.stats.patch=(MODEL.stats.patch||0)+1;return F;}
 }
 if(MODEL.stats)MODEL.stats.pack=(MODEL.stats.pack||0)+1;
 return pack(sim,F);
}
/* (Only what changed 7.346) The field brought up to the grid's version by what changed, not packed again. Where no cell has
   changed since the field was packed (the grid is the same array: operations.ts gridUpdate), the packed cells, every
   structure's cells and the counts of what each cell holds stand as they are, and the only thing a new version can have
   changed is the box of a structure the grid saw moved within its own cells, or raised, lowered or turned in place
   (S.gridDelta lists them, for each of the grid's last sixteen versions). Each of those is asked again what pack asks
   of every structure: whether its kept edges still stand, and whether a box is kept for it now; and a structure that
   starts or stops waiting for its box is counted in or out of the cells it is in, as pack would count it. A structure
   whose cells are not a plain rectangle (rect empty, but in the grid) cannot be counted that way, and the field is
   packed. Any version the record cannot speak for, and the field is packed, as before. Off (MODEL.patch false): packed
   on every new version, as before, for the checks to set the two side by side. */
function patch(sim     ,F     ){
 const GD=S.gridDelta,to=sim.gridVersion,from=F.gv;
 if(typeof GD!=='function'||!(to>from)||to-from>16)return false;
 /* a rebuild asked for and not yet made (living.ts requestGridRebuild): something has changed since the last that no
    record lists, and pack, asking every structure, would see it */
 if(sim._gridDue===true){if(MODEL.stats)MODEL.stats.due=(MODEL.stats.due||0)+1;return false;}
 const objs=F.objs,ok=F.ok,wb=F.wb,R=F.rect,cnt=F.cnt,U=F.unb,GW=F.gw;
 for(let v=from+1;v<=to;v++){const l=GD(sim,v);if(l===null)return false;
  for(let q=0;q<l.length;q++){const k=l[q],r=k*4;if(R[r+1]<R[r]&&cnt[k]!==0)return false;}}
 for(let v=from+1;v<=to;v++){const l=GD(sim,v);
  for(let q=0;q<l.length;q++){const k=l[q],o=objs[k],was=ok[k];
   if(o==null){ok[k]=0;}
   else{if(was===1&&!(o._wb===wb[k]&&kept(o)))ok[k]=0;
    if(ok[k]===0&&kept(o))edges(F,k,o._wb);}
   const now=ok[k];
   if(now!==was){const r=k*4,d=now===0?1:-1;
    for(let gy=R[r+2];gy<=R[r+3];gy++)for(let gx=R[r];gx<=R[r+1];gx++){U[gy*GW+gx]+=d;F.ub+=d;}}
   clearCells(F,k);}}
 F.gv=to;F.inBatch=false;
 if(MODEL.check)fieldCheck(F);
 return true;
}
/* With MODEL.check on, after each patch: every kept box is the one worldBox would hand back as it is, and no cell counts
   fewer structures waiting for their box than it holds (walk passes a cell over on that count). */
function fieldCheck(F     ){
 const objs=F.objs,ok=F.ok,cs=F.cs,ci=F.ci,U=F.unb,NC=cs.length-1;let all=0;
 for(let k=0;k<F.n;k++)if(ok[k]===1)stale(F,k);
 for(let c=0;c<NC;c++){let w=0;for(let m=cs[c];m<cs[c+1];m++)if(ok[ci[m]]===0)w++;
  if(U[c]<w)throw new Error('sight field: cell '+c+' counts '+U[c]+' structures waiting for their box and holds '+w);all+=w;}
 if(F.ub<all)throw new Error('sight field: '+F.ub+' structures counted waiting for their box, '+all+' wait');
 void objs;
}
function pack(sim     ,F     ){
 const objs=sim.objects,n=objs.length,cells=sim.cells,GW=sim.gridW|0,GH=sim.gridH|0,NC=GW*GH;
 /* The same list, perhaps longer: the boxes already worked out stand if worldBox would still hand them back. */
 const keep=F!==undefined&&F.objs===objs&&n>=F.n;
 if(!keep||n>F.cap){
  const cap=Math.max(64,n+(n>>1)),G={objs,n:0,cap,gv:NaN,cells:null,gw:-1,box:new Float64Array(cap*6),ok:new Uint8Array(cap),wb:new Array(cap),
   st:new Int32Array(cap),al:new Uint8Array(cap),as:new Uint32Array(cap),an:0,rect:new Int32Array(cap*4),cnt:new Int32Array(cap),last:new Int32Array(cap),
   yw:new Uint8Array(cap),yt:new Float64Array(cap*4),
   cs:null,ci:null,unb:null,ub:0,stamp:0,inBatch:false,veh:false,foreign:false,cb:null,cv:null};
  if(keep){G.box.set(F.box);G.ok.set(F.ok);G.yw.set(F.yw);G.yt.set(F.yt);for(let k=0;k<F.n;k++)G.wb[k]=F.wb[k];G.stamp=F.stamp;G.st.set(F.st);G.cs=F.cs;G.ci=F.ci;G.unb=F.unb;G.cb=F.cb;G.cv=F.cv;}
  F=sim._sightField=G;
 }
 const ok=F.ok,wb=F.wb,R=F.rect,cnt=F.cnt,last=F.last;
 let veh=false,parts=false;
 for(let k=0;k<n;k++){const o=objs[k];
  if(o==null){ok[k]=0;continue;}
  if(o.vehicle)veh=true;
  if(o.parts)parts=true;   // (Both sides) a thing of parts (a bench's legs) is met by its parts, which the packed boxes are not
  if(ok[k]===1&&!(o._wb===wb[k]&&kept(o)))ok[k]=0;
  /* A box worldBox already keeps (a round's path asked for it, say) is taken as it is: asking again would only
     hand it back. */
  if(ok[k]===0&&kept(o))edges(F,k,o._wb);
  const r=k*4;R[r]=GW;R[r+1]=-1;R[r+2]=GH;R[r+3]=-1;cnt[k]=0;last[k]=-1;
 }
 /* The grid, by place in the list; where each structure is; and how many in each cell still want their box. */
 let foreign=!cells;
 const cs=F.cs!==null&&F.cs.length===NC+1?F.cs:new Int32Array(NC+1),unb=F.unb!==null&&F.unb.length===NC?F.unb:new Int32Array(NC);
 let tot=0;
 /* (Glass) a clear thing (a pane) is not walked for sight: left out of the packed cells */
 if(cells)for(let c=0;c<NC;c++){cs[c]=tot;const l=cells[c];if(l!=null)for(let i=0;i<l.length;i++)if(!(l[i]!=null&&l[i].clear))tot++;}
 cs[NC]=tot;
 const ci=F.ci!==null&&F.ci.length>=tot?F.ci:new Int32Array(tot+(tot>>2)+16);
 let ub=0;
 if(cells)for(let c=0,m=0;c<NC&&!foreign;c++){const l=cells[c];let u=0;
  if(l!=null){const gx=c%GW,gy=(c-gx)/GW;
   for(let i=0;i<l.length;i++){const o=l[i],k=o!=null?o.id:undefined;if(o!=null&&o.clear)continue;
    if(typeof k!=='number'||objs[k]!==o){foreign=true;break;}
    ci[m++]=k;if(ok[k]===0)u++;
    const r=k*4;
    if(last[k]===c)cnt[k]=-1e9;   // twice in one cell: not a plain rectangle
    last[k]=c;cnt[k]++;
    if(gx<R[r])R[r]=gx;if(gx>R[r+1])R[r+1]=gx;if(gy<R[r+2])R[r+2]=gy;if(gy>R[r+3])R[r+3]=gy;}}
  unb[c]=u;ub+=u;}
 /* A structure is in every cell of the rectangle round the cells it is in, once each, or the hint does not use it. */
 for(let k=0;k<n;k++){const r=k*4;if(R[r+1]>=R[r]&&cnt[k]!==(R[r+1]-R[r]+1)*(R[r+3]-R[r+2]+1)){R[r]=GW;R[r+1]=-1;}}
 /* (Over the walls 7.347) each cell's box is worked out again the first time a line comes to it (cellBox) */
 const cb=F.cb!==null&&F.cb.length===NC*5?F.cb:new Float64Array(NC*5),cv=F.cv!==null&&F.cv.length===NC?F.cv:new Uint8Array(NC);cv.fill(0);
 F.cs=cs;F.ci=ci;F.unb=unb;F.ub=ub;F.n=n;F.gv=sim.gridVersion;F.cells=cells;F.gw=sim.gridW;F.veh=veh;F.foreign=foreign;F.parts=parts;F.inBatch=false;F.cb=cb;F.cv=cv;
 return F;
}
/* Room: whether structure k stands, in a batch (S.losBatch): its hit points read the first time a line of the batch
   meets it, and kept for the rest of the batch. Nothing falls while a batch is worked out, so this is what reading
   every structure's hit points at its start gave, without reading all of them (153,000 on a 5 km map, 7 ms a step)
   for the few hundred its lines pass. */
function standingIn(F     ,objs     ,k     ){
 if(F.as[k]===F.an)return F.al[k]===1;
 F.as[k]=F.an;const o=objs[k],up=o!=null&&o.hp>0;F.al[k]=up?1:0;return up;
}
/* Structure k's edges from its box c, worked out as sim.js's slab test works them out; and kept. */
function edges(F     ,k     ,c     ){
 const B=F.box,j=k*6;
 if(c.yaw){turnedEdges(F,k,c);F.wb[k]=c;F.ok[k]=1;return;}
 F.yw[k]=0;
 let m=c.x-c.w/2;B[j]=m;B[j+1]=m+c.w;m=c.y-c.d/2;B[j+2]=m;B[j+3]=m+c.d;m=c.z||0;B[j+4]=m;B[j+5]=m+c.h;
 F.wb[k]=c;F.ok[k]=1;
}
/* (Boxes that turn 7.65) A turned structure's edges are its own, about its middle (as sim.js's segmentTurned turns the
   line), with its middle, cosine and sine kept beside them: hitK turns each line into its frame before hitAt. */
function turnedEdges(F     ,k     ,c     ){
 const B=F.box,j=k*6,T=F.yt,q=k*4;
 let m=-c.w/2;B[j]=m;B[j+1]=m+c.w;m=-c.d/2;B[j+2]=m;B[j+3]=m+c.d;m=c.z||0;B[j+4]=m;B[j+5]=m+c.h;
 F.yw[k]=1;T[q]=c.x;T[q+1]=c.y;T[q+2]=c.yc!==undefined?c.yc:CinderDMath.cos(c.yaw);T[q+3]=c.ys!==undefined?c.ys:CinderDMath.sin(c.yaw);
}
/* Structure k's box, as the original fetched it on its first test. */
function fill(sim     ,F     ,k     ,o     ){
 const c=sim.worldBox(o);
 /* A structure that cannot keep its box (frozen) is boxed afresh every time, as worldBox does. */
 if(o._wb!==c){if(c.yaw){turnedEdges(F,k,c);return;}F.yw[k]=0;const B=F.box,j=k*6;let m=c.x-c.w/2;B[j]=m;B[j+1]=m+c.w;m=c.y-c.d/2;B[j+2]=m;B[j+3]=m+c.d;m=c.z||0;B[j+4]=m;B[j+5]=m+c.h;return;}
 edges(F,k,c);
 const R=F.rect,r=k*4,U=F.unb,GW=F.gw;
 for(let gy=R[r+2];gy<=R[r+3];gy++)for(let gx=R[r];gx<=R[r+1];gx++){U[gy*GW+gx]--;F.ub--;}
 clearCells(F,k);
}
/* (Over the walls 7.347) Structure k's edges have been written: the boxes of the cells it is in are worked out again. */
function clearCells(F     ,k     ){
 const R=F.rect,r=k*4,cv=F.cv,GW=F.gw;if(cv===null)return;
 for(let gy=R[r+2];gy<=R[r+3];gy++)for(let gx=R[r];gx<=R[r+1];gx++)cv[gy*GW+gx]=0;
}
/* (Over the walls 7.347) Cell c's box: the square round the plans of the structures in it, a turned one by the square
   round it (its half-lengths along x and y by its cosine and sine), and the highest of their tops; a millimetre out each
   way, which is far more than the rounding in any test it stands for (a box's edges are a few kilometres at most, so
   the rounding is under a millionth of a millimetre). Asked only of a cell where no structure waits for its box, so
   every edge is a kept one. A structure with an edge that is not a number can be struck by hitAt anywhere (its tests
   never fail), so a cell holding one has a box round everything. */
function cellBox(F     ,c     ){
 const cs=F.cs,ci=F.ci,B=F.box,T=F.yt,yw=F.yw,CB=F.cb,o=c*5;
 let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity,zt=-Infinity,bad=false;
 for(let m=cs[c],e=cs[c+1];m<e;m++){const k=ci[m],j=k*6;
  const top=B[j+5];if(!(top<=zt))zt=top;
  if(yw[k]===1){const q=k*4,cx=T[q],cy=T[q+1],co=Math.abs(T[q+2]),si=Math.abs(T[q+3]),hw=Math.max(-B[j],B[j+1]),hd=Math.max(-B[j+2],B[j+3]);
   const hx=co*hw+si*hd,hy=si*hw+co*hd,a0=cx-hx,a1=cx+hx,b0=cy-hy,b1=cy+hy;
   if(!(a0<=a1&&b0<=b1))bad=true;else{if(a0<x0)x0=a0;if(a1>x1)x1=a1;if(b0<y0)y0=b0;if(b1>y1)y1=b1;}}
  else{const a0=B[j],a1=B[j+1],b0=B[j+2],b1=B[j+3];
   if(!(a0<=a1&&b0<=b1))bad=true;else{if(a0<x0)x0=a0;if(a1>x1)x1=a1;if(b0<y0)y0=b0;if(b1>y1)y1=b1;}}
  if(!(B[j+4]<=top))bad=true;}
 if(bad||zt!==zt){x0=-Infinity;x1=Infinity;y0=-Infinity;y1=Infinity;zt=Infinity;}
 CB[o]=x0-1e-3;CB[o+1]=x1+1e-3;CB[o+2]=y0-1e-3;CB[o+3]=y1+1e-3;CB[o+4]=zt+1e-3;F.cv[c]=1;
}
/* (Over the walls 7.347) True when the line a + t*d, 0 <= t <= 1, can strike nothing in cell c: its plan misses the
   cell's box, or it is over the highest top in the cell wherever its plan is inside that box. Every structure in the
   cell is inside the box, so none of them can be struck anywhere along the line, and leaving them untested in this
   cell leaves every answer as it was: nothing the walk would have found is in it, and a structure in it that is in a
   later cell too is met there as before. The line is straight, so its height over the stretch is least at one end. */
function overCell(F     ,c     ,ax     ,ay     ,az     ,dx     ,dy     ,dz     ,fx     ,fy     ){
 if(F.cv[c]===0)cellBox(F,c);
 const CB=F.cb,o=c*5;
 let lo=0,hi=1,t1,t2,t;
 if(fx){if(ax<CB[o]||ax>CB[o+1])return true;}
 else{t1=(CB[o]-ax)/dx;t2=(CB[o+1]-ax)/dx;if(t1>t2){t=t1;t1=t2;t2=t;}if(t1>lo)lo=t1;if(t2<hi)hi=t2;if(lo>hi)return true;}
 if(fy){if(ay<CB[o+2]||ay>CB[o+3])return true;}
 else{t1=(CB[o+2]-ay)/dy;t2=(CB[o+3]-ay)/dy;if(t1>t2){t=t1;t1=t2;t2=t;}if(t1>lo)lo=t1;if(t2<hi)hi=t2;if(lo>hi)return true;}
 const z0=az+dz*lo,z1=az+dz*hi;
 return (z0<z1?z0:z1)>CB[o+4];
}
/* With MODEL.check on: a cell the walk passed over holds nothing the line strikes (counted in MODEL.stats.over). */
function overCheck(F     ,c     ,ax     ,ay     ,az     ,dx     ,dy     ,dz     ,fx     ,fy     ,fz     ){
 if(MODEL.stats)MODEL.stats.over=(MODEL.stats.over||0)+1;
 for(let m=F.cs[c],e=F.cs[c+1];m<e;m++){const k=F.ci[m];
  if(hitK(F,k,ax,ay,az,dx,dy,dz,fx,fy,fz)>=0)throw new Error('sight field: cell '+c+' was passed over and structure '+k+' in it is struck');}
}
function stampOf(F     ){if(F.stamp>=0x7ffffff0){F.st.fill(0);F.stamp=0;}return ++F.stamp;}
/* sim.js's segmentBox on structure k's edges, for the line a + t*d: the same operations in the same order (the
   per-axis direction and its |d|<1e-9 test are the line's, worked out once). Where the line meets the box, or -1. */
function hitAt(B     ,j     ,ax     ,ay     ,az     ,dx     ,dy     ,dz     ,fx     ,fy     ,fz     ){
 let lo=0,hi=1,t1,t2,t,min,max;
 min=B[j];max=B[j+1];
 if(fx){if(ax<min||ax>max)return -1;}
 else{t1=(min-ax)/dx;t2=(max-ax)/dx;if(t1>t2){t=t1;t1=t2;t2=t;}
  if(t1>lo)lo=t1;hi=Math.min(hi,t2);if(lo>hi)return -1;}
 min=B[j+2];max=B[j+3];
 if(fy){if(ay<min||ay>max)return -1;}
 else{t1=(min-ay)/dy;t2=(max-ay)/dy;if(t1>t2){t=t1;t1=t2;t2=t;}
  if(t1>lo)lo=t1;hi=Math.min(hi,t2);if(lo>hi)return -1;}
 min=B[j+4];max=B[j+5];
 if(fz){if(az<min||az>max)return -1;}
 else{t1=(min-az)/dz;t2=(max-az)/dz;if(t1>t2){t=t1;t1=t2;t2=t;}
  if(t1>lo)lo=t1;hi=Math.min(hi,t2);if(lo>hi)return -1;}
 return lo>=0&&lo<=1?lo:-1;
}
/* (Boxes that turn 7.65) hitAt for structure k: a turned one with the line turned into its own frame first (the same
   turn as sim.js segmentTurned), the rest as before. */
function hitK(F     ,k     ,ax     ,ay     ,az     ,dx     ,dy     ,dz     ,fx     ,fy     ,fz     ){
 if(F.yw[k]!==1)return hitAt(F.box,k*6,ax,ay,az,dx,dy,dz,fx,fy,fz);
 const T=F.yt,q=k*4,c=T[q+2],s=T[q+3],px=ax-T[q],py=ay-T[q+1];
 const lx=px*c+py*s,ly=-px*s+py*c,ldx=dx*c+dy*s,ldy=-dx*s+dy*c;
 return hitAt(F.box,k*6,lx,ly,az,ldx,ldy,dz,Math.abs(ldx)<1e-9,Math.abs(ldy)<1e-9,fz);
}
/* The structure `ignore` stands for, by place, or -1: only a structure at its own place is ever in the grid. */
const placeOf=(objs     ,o     )=>o!=null&&typeof o.id==='number'&&objs[o.id]===o?o.id:-1;
/* The walk for a man looked at: operations.js's cell walk, stopping at the first structure struck (its place), or -1.
   With `tb` it is the walk for a question the original asked of the whole line (2 and 3): whether any structure is
   struck at or before tb along it (Infinity: anywhere), and past the answer every structure is still asked for its
   box, untested. Only a structure still waiting for its box has anything to ask, so past the answer a cell where
   none waits is passed over, and the walk ends there once none waits anywhere: a 390 m cover question in a
   woodland skirmish, hidden ninety-nine times in a hundred, had walked on past the wall through every one of its
   sixty-odd cells, structure by structure, to ask boxes that were all kept already (5.8 microseconds a question,
   4.0 now). */
function walk(sim     ,F     ,a     ,b     ,ignore     ,tb     ){
 const C=sim.GRID_CELL,pad=sim.GRID_PAD,GW=sim.gridW,GH=sim.gridH,cs=F.cs,ci=F.ci,objs=F.objs,unb=F.unb;
 const B=F.box,ok=F.ok,st=F.st,inB=F.inBatch,stamp=stampOf(F),ik=placeOf(objs,ignore),whole=tb!==undefined,chk=MODEL.check;
 const ax=a.x,ay=a.y,az=a.z,dx=b.x-ax,dy=b.y-ay,dz=b.z-az,fx=Math.abs(dx)<1e-9,fy=Math.abs(dy)<1e-9,fz=Math.abs(dz)<1e-9;
 /* (Over the walls 7.347) A cell whose box the line passes over or beside is not looked into: in seed 23's skirmish a
    line to a man is a kilometre and 140 cells, and of the 178 structures it tested 97% were below it where it passed
    them. Not for a line with an end or a length that is not a number, which hitAt can find striking anything. */
 const over=MODEL.over===true&&Number.isFinite(ax)&&Number.isFinite(ay)&&Number.isFinite(az)&&Number.isFinite(dx)&&Number.isFinite(dy)&&Number.isFinite(dz);
 let gx=Math.floor(ax/C)+pad,gy=Math.floor(ay/C)+pad;
 const ex=Math.floor(b.x/C)+pad,ey=Math.floor(b.y/C)+pad;
 const stepX=dx>0?1:dx<0?-1:0,stepY=dy>0?1:dy<0?-1:0;
 const tDeltaX=dx!==0?Math.abs(C/dx):Infinity,tDeltaY=dy!==0?Math.abs(C/dy):Infinity;
 let tMaxX=dx!==0?(((gx-pad)+(stepX>0?1:0))*C-ax)/dx:Infinity;
 let tMaxY=dy!==0?(((gy-pad)+(stepY>0?1:0))*C-ay)/dy:Infinity;
 let struck=-1;
 for(let guard=0;guard<4096;guard++){
  if(gx>=0&&gy>=0&&gx<GW&&gy<GH){const c=gy*GW+gx;
   if(struck>=0){if(F.ub===0)return struck;}
   if(struck<0&&over&&unb[c]===0&&cs[c+1]>cs[c]&&overCell(F,c,ax,ay,az,dx,dy,dz,fx,fy)){if(chk)overCheck(F,c,ax,ay,az,dx,dy,dz,fx,fy,fz);}
   else if(struck<0||unb[c]!==0)for(let m=cs[c],e=cs[c+1];m<e;m++){const k=ci[m];
    if(st[k]!==stamp&&(inB?standingIn(F,objs,k):objs[k].hp>0)){st[k]=stamp;if(k!==ik){
     if(ok[k]===0)fill(sim,F,k,objs[k]);else if(chk)stale(F,k);
     if(struck<0){const t=hitK(F,k,ax,ay,az,dx,dy,dz,fx,fy,fz);if(t>=0&&(!whole||t<=tb)){struck=k;if(!whole||F.ub===0)return k;}}}}}}
  if(gx===ex&&gy===ey)break;
  if(tMaxX<tMaxY){if(tMaxX>1)break;gx+=stepX;tMaxX+=tDeltaX;}
  else{if(tMaxY>1)break;gy+=stepY;tMaxY+=tDeltaY;}
 }
 return struck;
}
/* The walk for a line already known to be blocked, of a question the original asked of the whole line: no structure
   is tested, but every one along it still waiting for its box is asked for it, as the original's candidates all were. */
function boxAlong(sim     ,F     ,a     ,b     ,ignore     ){
 if(F.ub===0)return;
 const C=sim.GRID_CELL,pad=sim.GRID_PAD,GW=sim.gridW,GH=sim.gridH,cs=F.cs,ci=F.ci,objs=F.objs,unb=F.unb;
 const ok=F.ok,st=F.st,inB=F.inBatch,stamp=stampOf(F),ik=placeOf(objs,ignore);
 const dx=b.x-a.x,dy=b.y-a.y;
 let gx=Math.floor(a.x/C)+pad,gy=Math.floor(a.y/C)+pad;
 const ex=Math.floor(b.x/C)+pad,ey=Math.floor(b.y/C)+pad;
 const stepX=dx>0?1:dx<0?-1:0,stepY=dy>0?1:dy<0?-1:0;
 const tDeltaX=dx!==0?Math.abs(C/dx):Infinity,tDeltaY=dy!==0?Math.abs(C/dy):Infinity;
 let tMaxX=dx!==0?(((gx-pad)+(stepX>0?1:0))*C-a.x)/dx:Infinity;
 let tMaxY=dy!==0?(((gy-pad)+(stepY>0?1:0))*C-a.y)/dy:Infinity;
 for(let guard=0;guard<4096;guard++){
  if(gx>=0&&gy>=0&&gx<GW&&gy<GH){const c=gy*GW+gx;
   if(F.ub===0)return;
   if(unb[c]!==0)for(let m=cs[c],e=cs[c+1];m<e;m++){const k=ci[m];
    if(st[k]!==stamp&&(inB?standingIn(F,objs,k):objs[k].hp>0)){st[k]=stamp;if(k!==ik&&ok[k]===0)fill(sim,F,k,objs[k]);}}}
  if(gx===ex&&gy===ey)break;
  if(tMaxX<tMaxY){if(tMaxX>1)break;gx+=stepX;tMaxX+=tDeltaX;}
  else{if(tMaxY>1)break;gy+=stepY;tMaxY+=tDeltaY;}
 }
}
/* The remembered wall H (1 above): true if the line meets its box and the walk comes to one of its cells, every
   structure in every cell on the way (its own included) already boxed. The walk is the same walk, cell for cell. */
function wallStands(sim     ,F     ,a     ,b     ,ignore     ,H     ){
 const objs=F.objs,R=F.rect,r=H*4,x0=R[r],x1=R[r+1],y0=R[r+2],y1=R[r+3];
 if(x1<x0||F.ok[H]!==1||H===placeOf(objs,ignore)||!(F.inBatch?standingIn(F,objs,H):objs[H].hp>0))return false;
 if(MODEL.check)stale(F,H);
 const ax=a.x,ay=a.y,az=a.z,dx=b.x-ax,dy=b.y-ay,dz=b.z-az;
 if(hitK(F,H,ax,ay,az,dx,dy,dz,Math.abs(dx)<1e-9,Math.abs(dy)<1e-9,Math.abs(dz)<1e-9)<0)return false;
 const C=sim.GRID_CELL,pad=sim.GRID_PAD,GW=sim.gridW,GH=sim.gridH,unb=F.unb;
 let gx=Math.floor(ax/C)+pad,gy=Math.floor(ay/C)+pad;
 const ex=Math.floor(b.x/C)+pad,ey=Math.floor(b.y/C)+pad;
 const stepX=dx>0?1:dx<0?-1:0,stepY=dy>0?1:dy<0?-1:0;
 const tDeltaX=dx!==0?Math.abs(C/dx):Infinity,tDeltaY=dy!==0?Math.abs(C/dy):Infinity;
 let tMaxX=dx!==0?(((gx-pad)+(stepX>0?1:0))*C-ax)/dx:Infinity;
 let tMaxY=dy!==0?(((gy-pad)+(stepY>0?1:0))*C-ay)/dy:Infinity;
 for(let guard=0;guard<4096;guard++){
  if(gx>=0&&gy>=0&&gx<GW&&gy<GH){if(unb[gy*GW+gx]!==0)return false;if(gx>=x0&&gx<=x1&&gy>=y0&&gy<=y1)return true;}
  if(gx===ex&&gy===ey)break;
  if(tMaxX<tMaxY){if(tMaxX>1)break;gx+=stepX;tMaxX+=tDeltaX;}
  else{if(tMaxY>1)break;gy+=stepY;tMaxY+=tDeltaY;}
 }
 return false;
}
/* ---- the 5.9 walk, kept for a grid the field cannot take (a cell holding a structure not at its place in the list)
   and for the switch: operations.js's cell walk over the structures themselves. With `whole`, every structure past
   the first strike is still asked for its box. */
function walkObjects(sim     ,source     ,target     ,ignore     ,whole     ){
 const C=sim.GRID_CELL,pad=sim.GRID_PAD,GW=sim.gridW,GH=sim.gridH,cells=sim.cells;
 const stamp=sim._ccStamp=(sim._ccStamp||0)+1;
 let struck=false;
 if(cells){
  const a=source,bb=target,dx=bb.x-a.x,dy=bb.y-a.y;
  let gx=Math.floor(a.x/C)+pad,gy=Math.floor(a.y/C)+pad;
  const ex=Math.floor(bb.x/C)+pad,ey=Math.floor(bb.y/C)+pad;
  const stepX=dx>0?1:dx<0?-1:0,stepY=dy>0?1:dy<0?-1:0;
  const tDeltaX=dx!==0?Math.abs(C/dx):Infinity,tDeltaY=dy!==0?Math.abs(C/dy):Infinity;
  let tMaxX=dx!==0?(((gx-pad)+(stepX>0?1:0))*C-a.x)/dx:Infinity;
  let tMaxY=dy!==0?(((gy-pad)+(stepY>0?1:0))*C-a.y)/dy:Infinity;
  for(let guard=0;guard<4096;guard++){
   if(gx>=0&&gy>=0&&gx<GW&&gy<GH){const list=cells[gy*GW+gx];
    if(list)for(let i=0;i<list.length;i++){const o=list[i];
     if(o.hp>0&&o._cc!==stamp){o._cc=stamp;if(o!==ignore&&!o.clear){
      if(struck)sim.worldBox(o);
      else if(segmentBox(source,target,sim.worldBox(o))){if(!whole)return true;struck=true;}}}}}
   if(gx===ex&&gy===ey)break;
   if(tMaxX<tMaxY){if(tMaxX>1)break;gx+=stepX;tMaxX+=tDeltaX;}
   else{if(tMaxY>1)break;gy+=stepY;tMaxY+=tDeltaY;}
  }
 }
 return struck;
}
/* vehicleLOS's walk over the structures themselves, when the field is switched off. */
function walkNearer(sim     ,source     ,target     ,ignore     ,tb     ){
 const C=sim.GRID_CELL,pad=sim.GRID_PAD,GW=sim.gridW,GH=sim.gridH,cells=sim.cells;
 const stamp=sim._ccStamp=(sim._ccStamp||0)+1;
 let blocked=false;
 if(cells){
  const a=source,bb=target,dx=bb.x-a.x,dy=bb.y-a.y;
  let gx=Math.floor(a.x/C)+pad,gy=Math.floor(a.y/C)+pad;
  const ex=Math.floor(bb.x/C)+pad,ey=Math.floor(bb.y/C)+pad;
  const stepX=dx>0?1:dx<0?-1:0,stepY=dy>0?1:dy<0?-1:0;
  const tDeltaX=dx!==0?Math.abs(C/dx):Infinity,tDeltaY=dy!==0?Math.abs(C/dy):Infinity;
  let tMaxX=dx!==0?(((gx-pad)+(stepX>0?1:0))*C-a.x)/dx:Infinity;
  let tMaxY=dy!==0?(((gy-pad)+(stepY>0?1:0))*C-a.y)/dy:Infinity;
  for(let guard=0;guard<4096;guard++){
   if(gx>=0&&gy>=0&&gx<GW&&gy<GH){const list=cells[gy*GW+gx];
    if(list)for(let i=0;i<list.length;i++){const o=list[i];
     if(o.hp>0&&o._cc!==stamp){o._cc=stamp;if(o!==ignore&&!o.clear){
      if(blocked)sim.worldBox(o);
      else{const h=segmentBox(source,target,sim.worldBox(o));if(h&&h.t<=tb)blocked=true;}}}}}
   if(gx===ex&&gy===ey)break;
   if(tMaxX<tMaxY){if(tMaxX>1)break;gx+=stepX;tMaxX+=tDeltaX;}
   else{if(tMaxY>1)break;gy+=stepY;tMaxY+=tDeltaY;}
  }
 }
 return blocked;
}

/* (Over the walls 7.347) Whether a vehicle or a transport other than H and `ignore` is struck before H along the line,
   by the original's list (operations.js collisionCandidates, reinforcements.js: the vehicles standing, each once, then
   the transports not gone) and its tie rule (one listed before H wins a tie, one after it must be nearer). Every one of
   them has been boxed already on this line, so this boxes nothing. */
function before(sim     ,source     ,target     ,ignore     ,H     ,tH     ){
 const vs=sim.vehicles,ts=sim.transports,stamp=sim._ccStamp=(sim._ccStamp||0)+1;
 let ahead=true;
 if(vs)for(let i=0;i<vs.length;i++){const v=vs[i];
  if(!(v.hp>0)||v._cc===stamp)continue;v._cc=stamp;
  if(v===H){ahead=false;continue;}
  if(v===ignore)continue;
  const h=segmentBox(source,target,sim.worldBox(v));
  if(h&&(ahead?h.t<=tH:h.t<tH))return true;}
 if(ts)for(let i=0;i<ts.length;i++){const t=ts[i];
  if(t.departed)continue;
  if(t===H){ahead=false;continue;}
  if(t===ignore)continue;
  const h=segmentBox(source,target,sim.worldBox(t));
  if(h&&(ahead?h.t<=tH:h.t<tH))return true;}
 return false;
}

/* ---- the hint table and the batch ------------------------------------------------------------------------------
   For each man looking (by id) and each man looked at (by id), the wall that last hid one from the other, as its
   place in the structure list plus one. sight-lines.js names the looker's row while it works out a batch. In memory
   the sight workers can share where there is such memory (sight-workers.js): a guess is a guess whoever made it. */
S.losHints=function(sim     ){
 const n=sim.units.length;let H=sim._losHints;
 if(H===undefined||H.w<n){const w=Math.max(64,(n+63)&~63);
  H=sim._losHints={w,tab:typeof SharedArrayBuffer!=='undefined'?new Int32Array(new SharedArrayBuffer(w*w*4)):new Int32Array(w*w)};}
 return H;
};
/* The end-of-step batch: nothing falls while it is worked out, so every structure's hit points are read once. */
S.losBatch=function(sim     ,on     ){
 if(!on){const F=sim._sightField;if(F!==undefined)F.inBatch=false;return;}
 if(!sim.cells||!MODEL.field)return;
 /* Room: a new batch's number; each structure's hit points are read as its lines first meet it (standingIn). */
 const F=field(sim);
 F.an=(F.an+1)>>>0;if(F.an===0){F.as.fill(0);F.an=1;}
 F.inBatch=true;
};

/* The line to a vehicle or a transport `b`, answered as operations.js losBlocked over mounts.js ray over
   battlefield.js ray would answer it; undefined where that is not certain, for the original to answer.

   A transport looked at is the same question as a vehicle looked at, a place further down the original's list of
   candidates (reinforcements.js puts the transports after the vehicles): every vehicle comes before it, and so wins
   a tie with it. trucks.js has every man look at every enemy transport as well as at the men, outside the batch: in
   the battalion landing that is about 370 lines a step to the landing craft, every one of which went to the full
   nearest-hit ray at 15 microseconds, a fifth of the whole step. */
function vehicleLOS(sim     ,source     ,target     ,ignore     ,b     ,F     ,F0     ){
 if(b===ignore)return undefined;
 const vs=sim.vehicles,ts=sim.transports;
 /* One of this.vehicles once, standing, and no transport; or one of this.transports once, not gone, and no vehicle;
    and never a structure in the grid as well (the grid holds only structures at their own place in the list). And
    no hull round the eye that the line strikes: mounts.js would cast again without it. Counted and looked for in
    one pass over each list (the battalion landing has sixty transports); a hull is only ever boxed here if the
    original would box it too, being one of its candidates, and the one looked at only once it is known to be. */
 /* (The eye in a hull 7.347) Two hulls round the eye are still the original's; one is answered here, below. */
 const most=MODEL.hullEye&&ignore==null?2:1;
 let inV=0,inT=0,round=null,rounds=0;
 if(vs)for(let i=0;i<vs.length;i++){const v=vs[i];
  if(v===b){inV++;continue;}
  if(rounds<most&&v!==ignore&&v.hp>0&&v.vehicle&&inHull(source,v)&&segmentBox(source,target,sim.worldBox(v))){round=v;rounds++;}}
 if(ts)for(let i=0;i<ts.length;i++){const t=ts[i];
  if(t===b){inT++;continue;}
  if(rounds<most&&!t.departed&&t!==ignore&&t.vehicle&&inHull(source,t)&&segmentBox(source,target,sim.worldBox(t))){round=t;rounds++;}}
 if(rounds>=most||inV+inT!==1||(inV===1?!(b.hp>0):b.departed))return undefined;
 if(F0!==null&&placeOf(F0.objs,b)>=0)return undefined;
 if(inHull(source,b))return undefined;
 /* (The eye in a hull 7.347) A man riding in a carrier looks out through its hull: mounts.js casts the line, strikes the
    hull round his eye first, and casts it again with that hull left out, and nothing else left out (it is left out in
    place of the line's own `ignore`, which is none here). Whatever the first cast met first, the answer is the second
    cast's: if the hull was first, it is the second cast; if something else was, that thing is struck before the hull
    looked at in the second cast too, or is that hull, and either way the two agree; and the ground is asked to the
    same place. So it is this same question with the hull round the eye as the one left out. Every such line had gone to
    the original, two full casts of three hundred structures each: in seed 23's skirmish, with the sections riding,
    one line in eighteen and 7.5% of the battle's time. Switch: MODEL.hullEye. */
 if(rounds===1){ignore=round;if(MODEL.stats)MODEL.stats.hullEye=(MODEL.stats.hullEye||0)+1;}
 const hb=segmentBox(source,target,sim.worldBox(b));
 /* (Room for a battalion) A line that passes over the hull it is drawn to. A vehicle is looked at 1.7 m over the ground
    under it (sight-lines.js body), and a car or a motorbike is lower than that, so the line ends in the air over its
    roof and never meets its box. The original then has no hull to find among its candidates, and the line is blocked
    if anything at all is struck along it: this question with the hull's place past the end of the line (tb Infinity:
    every strike is before it) and the ground asked to the end, as the original asks it. Every such line had been handed
    back to the original: in a base with two cars and three motorbikes in its park, one line in forty, a quarter of the
    whole battle's time. */
 const tb=hb?hb.t:Infinity,cap=hb?tb:undefined;
 /* The line is blocked if a structure is struck at or before the hull, a vehicle or a transport by the tie rule, or
    the ground before it: one or another, so the order they are asked in changes nothing but the cost. The ground is
    asked first while it is what has been hiding the hulls (GROUND), and then the structures along the line are only
    asked for their boxes. In the battalion landing nine lines to a landing craft in ten end on the beach between,
    the craft being down at the waterline, after a walk past every obstacle on the beach testing each: asked the
    other way round such a line costs 5.4 microseconds, not 6.5. */
 let blocked=false,asked=false;
 if(F!==null&&MODEL.groundFirst&&GROUND.first){asked=true;const g=sim.groundHit(source,target,cap);
  if(g&&g.t<tb){blocked=true;boxAlong(sim,F,source,target,ignore);if(MODEL.stats)MODEL.stats.groundFirst=(MODEL.stats.groundFirst||0)+1;}
  else GROUND.first=false;}
 if(!blocked)blocked=F!==null?walk(sim,F,source,target,ignore,tb)>=0:walkNearer(sim,source,target,ignore,tb);
 /* Vehicles, then transports, in the original's order: one before the target wins a tie, one after it must be
    strictly nearer. Once the line is blocked the rest are only boxed, and only those whose box is not kept. */
 const stamp=sim._ccStamp=(sim._ccStamp||0)+1;
 let before=true;
 if(vs)for(let i=0;i<vs.length;i++){const v=vs[i];
  if(v===b){before=false;v._cc=stamp;continue;}
  if(!(v.hp>0)||v._cc===stamp)continue;v._cc=stamp;
  if(v===ignore)continue;
  if(blocked){if(!keptHull(v))sim.worldBox(v);continue;}
  const h=segmentBox(source,target,sim.worldBox(v));
  if(h&&(before?h.t<=tb:h.t<tb))blocked=true;}
 if(ts)for(let i=0;i<ts.length;i++){const t=ts[i];
  if(t===b){before=false;continue;}
  if(t.departed||t===ignore)continue;
  if(blocked){if(!keptHull(t))sim.worldBox(t);continue;}
  const h=segmentBox(source,target,sim.worldBox(t));
  if(h&&(before?h.t<=tb:h.t<tb))blocked=true;}
 if(blocked)return true;
 if(asked)return false;
 const g=sim.groundHit(source,target,cap);
 if(g&&g.t<tb){GROUND.first=true;return true;}
 return false;
}

P.losBlocked=function(source     ,target     ,ignore     ,b     ){
 if(!CORE||this.ray!==ray||this.worldBox!==worldBox||this.groundHit!==groundHit||this.collisionCandidates!==candidates&&!plainCandidates(this,source,target))
  return baseLOS.call(this,source,target,ignore,b);
 const F0=this.cells?field(this):null;
 /* The narrowings 2 and 3 need every structure candidate to be a plain structure from the list. */
 /* (Both sides) a battle with things of parts walks its things one by one (walkObjects: segmentBox meets their parts) */
 const plain=F0===null||!F0.veh&&!F0.foreign&&!F0.parts,F=F0!==null&&MODEL.field&&!F0.foreign&&!F0.parts?F0:null;
 /* Only a man, or a point, can be looked at this way: neither is ever a candidate, so any strike blocks. */
 const point=b==null;
 if(point){if(!MODEL.points||!plain)return baseLOS.call(this,source,target,ignore,b);}
 else if(typeof b.id!=='number'||this.unitById(b.id)!==b){
  if(MODEL.vehicleTargets&&plain){
   const r=vehicleLOS(this,source,target,ignore,b,F,F0);if(r!==undefined){if(MODEL.stats)MODEL.stats.veh++;return r;}}
  return baseLOS.call(this,source,target,ignore,b);
 }
 // 1. Static structures: operations.js's cell walk, stopping at the first strike.
 let struck=false;
 if(F!==null){
  if(point)struck=walk(this,F,source,target,ignore,Infinity)>=0;
  else{
   /* The wall that hid him last time, while sight-lines.js works out a batch. */
   const row=MODEL.hint&&this._losHintRow>=0?this._losHintRow:-1;
   if(row>=0){
    /* A row of the infected's store (Stage 2: id S.Z_BASE = 2^24 and up) is past the table: its hint is kept in a Map
       beside it, by the looker's row and the row's zid. A guess either way; wallStands checks it before it is believed. */
    const L=this._losHints,tab=L.tab,id=b.id,zm=id>=16777216?(L.z||(L.z=new Map())):null,zk=zm!==null?row*16777216+(id-16777216):0;
    const H=(zm!==null?(zm.get(zk)||0):tab[row+id])-1;
    if(H>=0&&H<F.n){if(wallStands(this,F,source,target,ignore,H)){if(MODEL.stats)MODEL.stats.hint++;return true;}if(MODEL.stats)MODEL.stats.miss++;}
    const k=walk(this,F,source,target,ignore,undefined);
    if(k>=0){if(zm!==null)zm.set(zk,k+1);else tab[row+id]=k+1;return true;}
   }
   else if(walk(this,F,source,target,ignore,undefined)>=0)return true;
  }
 }
 else if(walkObjects(this,source,target,ignore,point)){if(!point)return true;struck=true;}
 // 2. Vehicles and transports. A ray that starts inside a hull is not blocked by that hull: mounts.js casts it
 //    again with the hull left out, and the man looking out of the back of a lorry sees past the lorry. Every
 //    such ray used to go to the original for its answer, which made each sight line of a man riding in a
 //    vehicle several times dearer than anybody else's, and a battle with its transport out half again as dear
 //    (Tempo 5.1). The answer is the same here: if anything else solid is struck, the line is blocked whichever
 //    of them the original met first; if the one hull is all that is struck, it is left out and the ground
 //    decides. Two hulls round the eye, or an observer's own hull that the second cast no longer leaves out,
 //    are still the original's to answer.
 //    A point a wall already hides, with nothing to leave out, is hidden whatever else the line meets: the hulls
 //    are only asked for their boxes, as the original's nearest-hit ray asked every candidate for its box.
 let inside=0,tH=0,ignV=false,round=null;
 const quick=struck&&!ignore,vs=this.vehicles;
 if(vs){const stamp=this._ccStamp=(this._ccStamp||0)+1;
  for(let i=0;i<vs.length;i++){const v=vs[i];
  if(!(v.hp>0)||v._cc===stamp)continue;v._cc=stamp;
  if(v===ignore){ignV=true;continue;}
  if(quick){if(!keptHull(v))this.worldBox(v);continue;}
  const h=segmentBox(source,target,this.worldBox(v));
  if(h){
   if(v.vehicle&&inHull(source,v)){inside++;tH=h.t;round=v;}
   else struck=true;
  }}}
 const ts=this.transports;
 if(ts)for(let i=0;i<ts.length;i++){const t=ts[i];
  if(t.departed)continue;
  if(t===ignore){ignV=true;continue;}
  if(quick){if(!keptHull(t))this.worldBox(t);continue;}
  const h=segmentBox(source,target,this.worldBox(t));
  if(h){
   if(t.vehicle&&inHull(source,t)){inside++;tH=h.t;round=t;}
   else struck=true;
  }}
 /* For a point, a hull round the eye with the observer's own hull left out: the second cast would box that hull.
    (Over the walls 7.347) With one hull round the eye and the one left out a live vehicle or transport (a crew asking
    whether a launcher riding in a carrier sees a place it might stand: ai-vehicles.js), it is answered here. The first
    cast meets the hull round the eye first unless something comes before it by the original's rule (a structure at or
    before it, a hull or a transport listed before it at or before it, or after it before it, the ground before it, asked
    to the same place as the first cast asks it): then that is struck, and the line is blocked. Otherwise the second
    cast leaves out the hull round the eye and no longer the one left out, which it boxes, and the line is blocked if
    anything else was struck, or that one is, or the ground. Those lines had gone to the original: two casts of three
    hundred structures. */
 if(point&&inside&&ignore){
  if(!(MODEL.hullEye&&inside===1&&ignV&&placeOf(this.objects,ignore)<0))return baseLOS.call(this,source,target,ignore,b);
  if(MODEL.stats)MODEL.stats.hullEyePoint=(MODEL.stats.hullEyePoint||0)+1;
  let first=!(struck&&((F!==null?walk(this,F,source,target,ignore,tH)>=0:walkNearer(this,source,target,ignore,tH))||before(this,source,target,ignore,round,tH)));
  if(first&&tH>0){const g=this.groundHit(source,target,tH);if(g&&g.t<tH)first=false;}
  if(!first)return true;
  if(segmentBox(source,target,this.worldBox(ignore))||struck)return true;
  return !!this.groundHit(source,target,undefined);
 }
 if(struck)return true;
 if(inside>1||inside&&ignore)return baseLOS.call(this,source,target,ignore,b);
 // 3. Nothing solid in the way: the ground, uncapped, exactly as battlefield.js asks it.
 return !!this.groundHit(source,target,undefined);
};
})();
