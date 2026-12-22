/* GENERATED from src/moves.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* In step — the recorded movement, as the page and the tests use it: the host of the moves core (rust/moves; its twin
   moves-core.js; the layout moves-schema.js). No drawing here; this file loads without a canvas.

   ONE WORLD. The rows are the recording made ready (moves-db.js); the man who walks them is the battle's man, drawn
   through his own pose at the battle's place, speed and footfalls (IN-STEP.md 3). This file keeps no man of its own:
   it holds the recording in the core's store and answers two questions of it, for whichever man asks.

   THE BINDING
     CinderMoves.put(db)              the recording into the core's store. db = {rows N, ft Float32Array(N*31), ok
                                      Uint8Array(N), nx Int32Array(N), pose Float32Array(N*45), ord Int32Array(N) (the
                                      row in each slot; without it the rows in their order), fo (the order the features
                                      are added in; without it their own), blo, bhi Float32Array(ceil(N/16)*31) (each
                                      run of 16 slots), slo, shi Float32Array(ceil(N/64)*31)}. The store is made larger
                                      when the recording needs it. A db not of that shape, whose ord is not an order of
                                      the rows, or whose boxes do not hold their slots' rows (the search would not be
                                      exact), is refused with the reason
     r = CinderMoves.search(q, cur)   the row nearest the query q (31 numbers, made as moves-db.js makes a row's) that
                                      beats the row playing now, cur (-1 or null: none): r = {best (-1: none beats it),
                                      cost (-1: none), curCost (-1: no row playing), costed (rows costed), skip16, skip64
                                      (boxes passed over)}. One object, the same each call: read it before the next
     CinderMoves.sample(t, out)       the pose at t (a row, and the fraction of the way on to the next in its take) into
                                      out (45 numbers); without out, the store's own, to be read before the next call
     CinderMoves.searchAll(q, cur)    the same answer the plain way: every row that may be jumped to costed in turn, from
                                      the db as given. The reference the tests hold the search to; never used to draw
     CinderMoves.stats, .kind         what the calls have done; 'wasm' (the core) or 'js' (its twin), null before a put
     CinderMoves.reset()              forget the store: the next put makes it again, on the engine the setting names then
   The playback (below, THE PLAYBACK) walks the battle's men by it. */
(function(root     ){
'use strict';
const Z     =root.CinderMovesSchema,ci=Z.ci,ri=Z.ri;
const NF        =Z.NF,NP        =Z.NP,B16        =Z.B16,B64        =Z.B64;
let E     =null,DB     =null;
const ST={puts:0,searches:0,samples:0,costed:0,skip16:0,skip64:0};
const R={best:-1,cost:-1,curCost:-1,costed:0,skip16:0,skip64:0};

/* The engine (S.cores): the core once it has loaded and passed the kernel fuzz in this browser, else the twin; the two
   give the same answers to the bit.
   - No copy of a phase's write set (writeSetCopy): a phase writes only its answer, never what it was given, so a core
     that traps is answered again by the twin from the same store.
   - No sampled shadow (sampleEvery 0): the shadow copies the store whole before a phase and digests it after (the
     recording is not a section named `rows`, which it would take only to its count), some 5 MB, and it shadows every
     call until the next search: hundreds of samples a frame. The kernel fuzz the core passes before 'auto' takes it is
     the check instead. */
function core(){
 if(E)return E;
 const S     =root.CinderSim&&root.CinderSim.Simulation;
 if(!S||!S.cores)return null;
 E=S.cores.get('moves',{writeSetCopy:false,sampleEvery:0});
 return E;
}
function reset(){E=null;DB=null;PR=null;LOADING=null;MEN=new WeakMap();}

/* The search's bound is a bound only if each box holds its rows: every feature of every row between the box's least
   and most. Checked once, when the recording is put (some 400,000 comparisons for the whole of it), as the store will
   hold the numbers (32 bits). Null when they hold, else where they do not. */
function boxesHold(ft              ,ord            ,N        ,per        ,count        ,lo              ,hi              ){
 for(let b=0;b<count;b++){
  const i1=Math.min(N,b*per+per);
  for(let i=b*per;i<i1;i++){
   const r=ord[i];
   for(let d=0;d<NF;d++){
    const f=ft[r*NF+d],l=lo[b*NF+d],h=hi[b*NF+d];
    if(!(l<=f&&f<=h))return 'box of '+per+' number '+b+' does not hold row '+r+' (slot '+i+') in feature '+d+' ('+f+' is not in ['+l+', '+h+'])';
   }
  }
 }
 return null;
}
const KINDS     ={ft:Float32Array,ok:Uint8Array,nx:Int32Array,pose:Float32Array,blo:Float32Array,bhi:Float32Array,slo:Float32Array,shi:Float32Array};
/* The order the features are added in: db.fo when it is a permutation of 0 to 30, else their own (the core's own rule,
   moves-core.js order(), so the store is laid in the order the core reads it in). */
function orderOf(fo     ){
 const o=new Int32Array(NF);let seen=0,good=fo!=null&&fo.length===NF;
 for(let k=0;good&&k<NF;k++){
  const v=fo[k];
  if(!(v>=0&&v<NF)||Math.floor(v)!==v||((seen>>>v)&1)!==0){good=false;break;}
  seen=seen|(1<<v);o[k]=v;
 }
 if(!good)for(let k=0;k<NF;k++)o[k]=k;
 return o;
}
/* (Laid as read) a box's least and most of each feature, side by side, in the order the features are added */
function lay(to              ,lo              ,hi              ,count        ,FO            ){
 for(let b=0;b<count;b++){
  const o=b*NF*2,ob=b*NF;
  for(let k=0;k<NF;k++){to[o+2*k]=lo[ob+FO[k]];to[o+2*k+1]=hi[ob+FO[k]];}
 }
}
function put(db     ){
 const e=core();
 if(!e)return false;
 const N=Math.max(0,Math.floor(+db.rows||0)),nb=Math.ceil(N/B16),ns=Math.ceil(N/B64);
 const need     ={ft:N*NF,ok:N,nx:N,pose:N*NP,blo:nb*NF,bhi:nb*NF,slo:ns*NF,shi:ns*NF};
 /* the store's own types: a search and the plain loop then cost the very same numbers */
 for(const k in need){
  const a=db[k];
  if(!(a instanceof KINDS[k]))throw new Error('CinderMoves.put: db.'+k+' must be a '+KINDS[k].name);
  if(a.length<need[k])throw new Error('CinderMoves.put: db.'+k+' holds '+a.length+' numbers, and '+N+' rows need '+need[k]);
 }
 /* the slots: an order of the rows, each row in one slot, or the search would leave a row out or cost one twice */
 let ord            ;
 if(db.ord==null){ord=new Int32Array(N);for(let i=0;i<N;i++)ord[i]=i;}
 else{
  ord=db.ord;
  if(!(ord instanceof Int32Array)||ord.length<N)throw new Error('CinderMoves.put: db.ord must be an Int32Array of '+N);
  const seen=new Uint8Array(N);
  for(let i=0;i<N;i++){const r=ord[i];if(!(r>=0&&r<N)||seen[r])throw new Error('CinderMoves.put: db.ord is not an order of the rows (slot '+i+' holds '+r+')');seen[r]=1;}
 }
 const bad=boxesHold(db.ft,ord,N,B16,nb,db.blo,db.bhi)||boxesHold(db.ft,ord,N,B64,ns,db.slo,db.shi);
 if(bad)throw new Error('CinderMoves.put: the '+bad+': the search would not be exact');
 /* A step boundary (barrier: the twin's store handed to the core once the core is ready), then room: a re-layout,
    between calls, when the recording is past three quarters of the store (the engine's own rule, so that no later
    boundary grows it again). */
 e.barrier();
 e.ensure({db:N,bx:nb,bb:ns});
 const v=e.views();
 /* by row, what sample reads */
 v.nx.set(db.nx.length===N?db.nx:db.nx.subarray(0,N));
 v.pose.set(db.pose.length===N*NP?db.pose:db.pose.subarray(0,N*NP));
 /* (Laid as read, 2026-12-17) by slot, what the search reads, in the order it reads it: a box's rows side by side,
    each row's features in the order they are added, each box's least and most of a feature side by side. The search
    then reads the store in runs, as the memory brings it in, 64 bytes at a time, where it read a row here and a row
    there (UPDATE-LAIDASREAD-7389.md) */
 const FO=orderOf(db.fo),ft=db.ft,ok=db.ok,fs=v.fs,os=v.os,so=v.so;
 for(let k=0;k<NF;k++)v.fo[k]=FO[k];
 for(let s=0;s<N;s++){
  const r=ord[s],o=s*NF,ro=r*NF;
  so[r]=s;os[s]=ok[r];
  for(let k=0;k<NF;k++)fs[o+k]=ft[ro+FO[k]];
 }
 v.ord.set(ord.length===N?ord:ord.subarray(0,N));
 lay(v.bl,db.blo,db.bhi,nb,FO);lay(v.sl,db.slo,db.shi,ns,FO);
 v.ctrl[ci.rows]=N;v.ctrl[ci.boxes16]=nb;v.ctrl[ci.boxes64]=ns;v.ctrl[ci.cur]=-1;v.ctrl[ci.t]=0;
 DB=db;ST.puts++;
 return true;
}
/* The search, on the core (or its twin). Each search is a step boundary too, so a page that began on the twin goes
   over to the core at the first search after the core is ready. */
function search(q                   ,cur              ,mask              ){
 const e=E;
 if(!e||!DB)return null;
 e.barrier();
 const v=e.views();
 for(let d=0;d<NF;d++)v.q[d]=q[d];
 v.ctrl[ci.cur]=cur==null?-1:cur;
 v.ctrl[ci.mask]=mask==null?0:mask;
 e.search();
 const res=v.res;
 R.best=res[ri.best];R.cost=res[ri.cost];R.curCost=res[ri.curCost];
 R.costed=res[ri.costed];R.skip16=res[ri.skip16];R.skip64=res[ri.skip64];
 ST.searches++;ST.costed+=R.costed;ST.skip16+=R.skip16;ST.skip64+=R.skip64;
 return R;
}
/* The pose at t. No boundary here: a sample is many a frame, and the search is where the engine changes hands. */
function sample(t        ,out      ){
 const e=E;
 if(!e||!DB)return null;
 const v=e.views();
 v.ctrl[ci.t]=t;
 e.sample();
 ST.samples++;
 const o=v.out;
 if(!out)return o;
 for(let k=0;k<NP;k++)out[k]=o[k];
 return out;
}
/* THE PLAIN LOOP: every row that may be jumped to, costed whole, in turn, from the db as given, with the same bar
   (the row playing now when it may be jumped to) and the same rule (strictly under, so ties go to the first). The
   search must give its row and its cost to the bit. */
function searchAll(q                   ,cur              ,mask              ){
 const db=DB;
 if(!db)return null;
 const N=Math.max(0,Math.floor(+db.rows||0)),ft=db.ft,ok=db.ok,mk=mask!=null&&mask>=1&&mask<=255?Math.floor(mask):255;
 const costOf=(r        )=>{const o=r*NF;let s=0;for(let d=0;d<NF;d++){const e=q[d]-ft[o+d];s=s+e*e;}return s;};
 let best=Infinity,at=-1,curCost=-1,costed=0;
 const c=cur==null?-1:cur;
 if(c>=0&&c<N){const r=Math.floor(c);curCost=costOf(r);if((ok[r]&mk)!==0)best=curCost;}
 for(let r=0;r<N;r++){
  if((ok[r]&mk)===0)continue;
  costed++;
  const k=costOf(r);
  if(k<best){best=k;at=r;}
 }
 return{best:at,cost:at>=0?best:-1,curCost,costed};
}
/* ==== THE PLAYBACK (IN-STEP.md 3) ======================================================================================

   A man of the battle walked and run as the recorded man walks and runs. The man is the battle's: where he is, which
   way his legs go and how fast he is going are the battle's (his drawn place, the drawing's legs, his velocity,
   acceleration and route), and so are his footfalls. The battle counts his steps (locomotion.ts: u._stride, 0 to 1 a
   step, at u._strideHz steps a second) and the footstep sounds, the prints in the snow and his balance read that count.
   Here the recording is asked, a few times a second, for the frame nearest how he is moving and where he is going, and
   played at the rate that keeps its steps on the battle's: the drawn heel comes down when the battle's foot does. He
   asks among the rows of the battle's gait (a man it has walking walks, one it has running runs; moves-db.ts tells
   the recorded steps apart as the battle does), step by step, as a man plans his next step as he puts a foot down:
   at each footfall of what he is playing (and
   setting off, at the end of a take, and now and then while what he plays takes no step), and he keeps the take he is
   on unless another fits clearly better (K.keep), as a man keeps his gait until something makes him change it.
   Nothing is written to the battle; ragdoll.ts livingPose puts what this gives (s.rec) on his own bones.

   WHAT IS HIS, AND WHAT IS THE RECORDING'S
   - His bones. The recorded legs (hip to ankle 0.858 m, measured over every row) are drawn out to his (the figure's
     thigh and shin, 0.91 m): the lower body scaled by their ratio about the floor, so his knees bend as the recorded
     knees bend. His trunk keeps its own size and stance (ragdoll.ts standFigure) and moves as the recorded trunk moved
     from the recorded man's own standing: the lean, the sway, the turn against the hips.
   - His step. The recorded step is drawn out or taken in to the battle's (his speed over his footfalls), held for a
     step; a foot's flight by the step it ends, to the ground. A foot on the ground stays where it came down in the world. A foot in the air flies the recorded flight, moved
     to begin where it lifted and to end where the recording puts it, by the share of its own flight flown (from-life.ts's
     law: the flight moved by what was off at its start, less as it goes, none at its end).
   - The joins. A jump to another frame, setting off and coming to rest are not blended in time. At a join each foot
     stays where it is (down: held, and kept down through what is left of a flight it could not fly; in the air: its
     flight re-begun from there), and the trunk is left where it is drawn in this picture, the difference let go as the
     step the new frame begins is taken (by its own progress, gone at the next footfall).
     Setting off he begins from the game's own standing; coming to rest, his last step brings each foot and his trunk to
     it (the stop the recording ends on, moved to end on his). At rest his feet stay as they came to rest. A foot comes
     down where it was coming down: what its flight had still to make up when it landed it lands with, and the next
     flight makes it up.

   THE CALL
     rec = CinderMoves.drive(u, A, now)   gl-world.ts poseLiving, for a man drawn on his feet (some of him standing):
                                          A his pose's arguments (x, y, facing, legs, build, strideScale), now the
                                          battle time drawn. rec (47 numbers): joints 0-14 in the figure's frame
                                          (forward, his left, up; the standard man, bare of breath, shot and weight
                                          shifting, which livingPose adds as for any pose), the pelvis, hips, knees and
                                          feet in the frame his legs are then turned into and the trunk in his trunk's;
                                          the knees as the recorded knees (which way each bends); [45] his arms' swing and
                                          [46] his weapon's bob, from the recorded stride. Null: the drawing as it was
                                          (a man who has stood since he was put there, or no recording loaded yet)
     CinderMoves.ready(db)                the recording into the store and made ready to play (the page loads it itself
                                          at the first man drawn so: assets/moves/walk.bin)
     CinderMoves.K                        on (the switch); long (s between asks while what he plays takes no step;
                                          quick while he is moving); reach (m a held foot may be past his leg before
                                          he asks for a step; 0: never); knee (m the way each leg bends is moved
                                          forward of the recorded knee); keep
                                          (another frame is taken only at under this share of the cost of the one
                                          playing); near (frames on in the same take that
                                          are the take going on, and as many back); lock (the phase lock's gain, of the play's rate a step
                                          out of step); rate (its bounds); warp (the step's); hold (s stopped before he
                                          is let go to the old pose if the recording has not come to rest: with both
                                          feet down he comes to rest as he is); gap (s
                                          missed that begins him again); speeds (Even keel 7.397: a man going is asked
                                          for as he is, and as he would be drawn from a recording 1/w as fast, its
                                          steps drawn in by the step's warp w: the best of them is taken; a man at a
                                          run only); ease (Even keel 7.397: m/s, the fastest a join's difference in
                                          his trunk is eased away)
     CinderMoves.trace                    null, or an array the playback pushes what it does into (the measures)
     CinderMoves.manOf(u)                 the playback's own record of a man (tests and measures) */
const K     ={on:true,long:.5,quick:1/15,reach:.1,keep:.75,knee:.03,near:3,lock:1,rate:[.8,1.25],play:[.5,2],warp:[.75,1.35],hold:2.5,gap:.25,span:[6,30],speeds:[1,.875,.75],ease:.35};
const JP=0,JC=1,JH=2,JLS=3,JRS=6,JLH=9,JLK=10,JLF=11,JRH=12,JRK=13,JRF=14;
const LOWER_J=[JP,JLH,JLK,JLF,JRH,JRK,JRF],UPPER_J=[JC,JH,JLS,JRS];
/* (Even keel 7.397) the arms' joints: each elbow and hand, kept in the figure as shares of the arm's reach from its
   shoulder (rawFig), eased over a join as the trunk is (join, poseNow) */
const JLEL=4,JLHA=5,JREL=7,JRHA=8,ARM_J=[JLEL,JLHA,JREL,JRHA];
/* the joints a join or a hand-over moves (the knees follow their hips; the feet are held in the world) */
const TRUNK_J=[JP,JC,JH,JLS,JRS,JLH,JRH];
const wrapA=(a        )=>{a=(a+Math.PI)%(Math.PI*2);if(a<0)a+=Math.PI*2;return a-Math.PI;};
let PR     =null,MEN=new WeakMap         (),LOADING     =null;
let LEGL=0;
const S45=new Float64Array(45),S2=new Float64Array(45),RAW=new Float64Array(45),QN=new Float64Array(NF),W2=new Float64Array(2);
/* (Even keel 7.397) the best over the speeds asked for (drive), and the one speed asked for where there is no step */
const RB     ={best:-1,cost:-1,curCost:-1,costed:0,w:1},ONE=[1];

/* PREPARED once from the recording: his legs against the recorded legs, the floor a recorded foot stands on, each
   recorded man's own standing, and for every row the end of its take, how far into the take's last step it is, whether
   a foot is on its last flight, and how many frames to the next footfall. */
function prepare(db     ){
 const N=db.rows,P=db.pose,F=db.own,clips=db.clips,RDm=root.CinderRagdoll;
 let leg=0,zc=0,nc=0;
 for(let r=0;r<N;r++){
  const o=r*45;
  for(let k=0;k<2;k++){
   const h=o+(k?36:27),n=o+(k?39:30),f=o+(k?42:33);
   leg+=Math.hypot(P[n]-P[h],P[n+1]-P[h+1],P[n+2]-P[h+2])+Math.hypot(P[f]-P[n],P[f+1]-P[n+1],P[f+2]-P[n+2]);
   if(db.contact[r*2+k]){zc+=P[f+2];nc++;}
  }
 }
 leg/=2*N;zc=nc?zc/nc:0;
 const L=RDm&&RDm.LEG,lam=L?(L.thigh+L.shin)/leg:1;
 LEGL=L?L.thigh+L.shin:0;
 const end=new Int32Array(N),endW=new Float32Array(N),last=new Uint8Array(N*2),toFall=new Int32Array(N),actor=new Uint8Array(N);
 const stepLen=new Float32Array(N),RT=db.root;
 let nA=1;
 for(let half=0;half<2;half++)for(let t=0;t<clips.length;t++){
  const c=clips[t],r0=half*F+c.first,r1=r0+c.n-1,a=db.actor?db.actor[r0]:0;
  if(a+1>nA)nA=a+1;
  let next=-1;
  for(let r=r1;r>=r0;r--){end[r]=r1;actor[r]=a;toFall[r]=next<0?r1-r:next-r;if(db.phase[r]===0)next=r;}
  /* (In step 7.372) each step's length, for every row of it (warpAt): the way the root went from its footfall to the
     next, taken over his stride (half the step's own and a quarter each of the steps either side; the take's first and
     last steps their own). A recorded man's left and right steps are not the same length (0.60 and 0.66 m in one of
     Male1's takes) and the battle's are: drawn out step by step the warp went 1.01, 1.14, 1.01, and a foot that came
     down by one step's stood its stance through the next's, beyond his leg's reach by its end (dragged 0.9 cm). Over the
     stride the warp keeps the recorded man's own unevenness, and still follows him setting off, his steps growing */
  const falls          =[],lens          =[];
  for(let r=r0;r<=r1;r++){
   if(db.phase[r]!==0)continue;
   if(falls.length){const f0=falls[falls.length-1];let s=0;for(let q=f0;q<r;q++)s+=Math.hypot(RT[q*3+3]-RT[q*3],RT[q*3+4]-RT[q*3+1]);lens.push(s);}
   falls.push(r);
  }
  for(let n=0;n<lens.length;n++){
   const b=lens[n],s=n>0&&n+1<lens.length?(lens[n-1]+2*b+lens[n+1])/4:b;
   for(let q=falls[n];q<falls[n+1];q++)stepLen[q]=s;
  }
  if(!c.restEnd)continue;
  /* the last step: from the take's second-last footfall to its end */
  let f1=-1,f2=-1;
  for(let r=r0;r<=r1;r++)if(db.phase[r]===0){f2=f1;f1=r;}
  const ls=f2>=0?f2:r0;
  for(let r=ls;r<=r1;r++)endW[r]=r1>ls?(r-ls)/(r1-ls):1;
  /* each foot's last flight: from its last lift to its landing */
  for(let k=0;k<2;k++){
   let lift=-1;
   for(let r=r1;r>r0;r--)if(db.contact[(r-1)*2+k]&&!db.contact[r*2+k]){lift=r;break;}
   if(lift<0)continue;
   for(let r=lift;r<=r1&&!db.contact[r*2+k];r++)last[r*2+k]=1;
  }
 }
 /* each recorded man's standing, left for right as well: his joints from his pelvis, over his standing takes (else the
    first frames of the takes he begins at rest) */
 const rest=new Float64Array(nA*2*45);
 for(let a=0;a<nA;a++){
  const rows          =[];
  const who=(c     )=>db.actor?db.actor[c.first]:0;
  for(const c of clips)if(who(c)===a&&c.kind==='stand')for(let f=0;f<c.n;f++)rows.push(c.first+f);
  if(!rows.length)for(const c of clips)if(who(c)===a&&c.restStart)for(let f=0;f<Math.min(10,c.n);f++)rows.push(c.first+f);
  if(!rows.length)continue;
  for(let half=0;half<2;half++){
   const o=(a*2+half)*45;
   for(const r0 of rows){const r=(r0+half*F)*45;for(let q=0;q<45;q++)rest[o+q]+=(P[r+q]-P[r+q%3])/rows.length;}
  }
 }
 /* (Even keel 7.397) each row's pelvis velocity less its root's, in the row's own frame (forward, his right): what the
    recording adds to the way its root goes. Drawn, his root goes the battle's way at the battle's speed and his pelvis
    goes with it, and this on top (query). The same neighbours as the features' own differences (moves-db.ts read) */
 const relV=new Float32Array(N*2),ftN=db.ft,mean=db.mean,scale=db.scale,dt=db.dt;
 for(let r=0;r<N;r++){
  const a=db.frame[r]>0?r-1:r,b=db.nx[r]>=0?r+1:r,h=(b-a)*dt;
  if(!(h>0)||!scale[12]||!scale[13])continue;
  const th=RT[r*3+2],cs=Math.cos(th),sn=Math.sin(th),vx=(RT[b*3]-RT[a*3])/h,vy=(RT[b*3+1]-RT[a*3+1])/h;
  relV[r*2]=ftN[r*NF+12]/scale[12]+mean[12]-(vx*cs+vy*sn);
  relV[r*2+1]=ftN[r*NF+13]/scale[13]+mean[13]-(vy*cs-vx*sn);
 }
 /* (Even keel 7.397) HOW THE RECORDED MEN CARRY THE TRUNK at a walk and at a run: the head forward of the pelvis (the
    trunk feature as the recording keeps it: since A jog, 2026-12-21, less each recorded man's own standing, moves-db.ts)
    as c0 + c1 v + c2 a over every row of the gait that steps, v the root's speed and a its rate of change over 5 frames
    either side in the take; least squares. On walk.bin, CMU's jogger in it: walking 0.040 + 0.0080 v + 0.031 a,
    running 0.159 + 0.0021 v + 0.030 a (m, m/s, m/s^2): a runner's head 16 cm further forward of his hips than when he
    stands, and 3 cm more for each m/s^2 he is speeding up, as a man leans into his start and back on his brakes (at
    7.397, the head from the pelvis as recorded and the ACCAD men alone: 0.091 + 0.0063 v + 0.028 a and 0.226 - 0.0004 v
    + 0.027 a). The query asks for it (query) */
 const carry=new Float64Array(6).fill(NaN);
 for(let g=1;g<=2;g++){
  const M=[0,0,0,0,0,0,0,0,0],B=[0,0,0];let n=0;
  for(let r=0;r<N;r++){
   if(db.gait[r]!==g||db.phase[r]<0||!scale[29])continue;
   const f=db.frame[r],n0=clips[db.take[r]].n,a0=Math.max(0,f-5),b0=Math.min(n0-1,f+5);
   if(b0-a0<4)continue;
   const x1=db.speed[r],x2=(db.speed[r-f+b0]-db.speed[r-f+a0])/((b0-a0)*dt),y=ftN[r*NF+29]/scale[29]+mean[29],X=[1,x1,x2];
   for(let p=0;p<3;p++){B[p]+=X[p]*y;for(let q=0;q<3;q++)M[p*3+q]+=X[p]*X[q];}
   n++;
  }
  if(n<30)continue;
  /* the normal equations by elimination (three unknowns) */
  for(let c=0;c<3;c++){
   let pv=c;for(let r=c+1;r<3;r++)if(Math.abs(M[r*3+c])>Math.abs(M[pv*3+c]))pv=r;
   if(pv!==c){for(let q=0;q<3;q++){const t=M[c*3+q];M[c*3+q]=M[pv*3+q];M[pv*3+q]=t;}const t=B[c];B[c]=B[pv];B[pv]=t;}
   if(!(Math.abs(M[c*3+c])>1e-12))break;
   for(let r=0;r<3;r++)if(r!==c){const k=M[r*3+c]/M[c*3+c];for(let q=0;q<3;q++)M[r*3+q]-=k*M[c*3+q];B[r]-=k*B[c];}
  }
  for(let p=0;p<3;p++)carry[(g-1)*3+p]=B[p]/M[p*3+p];
 }
 /* the stand to begin a man from: the middle of the first standing take */
 const sc=clips.find((c     )=>c.kind==='stand');
 PR={lam,zc,leg,end,endW,last,toFall,actor,rest,nA,stepLen,relV,carry,standRow:sc?sc.first+(sc.n>>1):0,rows:N};
 MEN=new WeakMap();
 return PR;
}
function ready(db     ){if(!put(db))return false;prepare(db);return true;}
/* In a page: the recording read (CinderMovesDb.load), into the store and made ready, once, at the first man asked for */
function loadOnce(){
 const MD=root.CinderMovesDb;
 if(LOADING||!MD||!root.document)return;
 LOADING=(MD.db?Promise.resolve(MD.db):MD.load()).then((db     )=>{if(!ready(db))LOADING=null;})
  .catch((e     )=>{api.loadError=String(e&&e.message||e);});
}

/* His standing in the figure's frame (ragdoll.ts standFigure: the stand pose's own numbers, for a man not striding),
   kept for his build */
const STANDS=new WeakMap         ();let STAND0     =null;
function standOf(B     ){
 const RDm=root.CinderRagdoll;
 if(!B){if(!STAND0)STAND0=RDm.standFigure(null,new Float64Array(45));return STAND0;}
 let s=STANDS.get(B);if(!s){s=RDm.standFigure(B,new Float64Array(45));STANDS.set(B,s);}
 return s;
}
/* The frame of a man's lower body: his place, the way his legs are turned, his height and breadth. His figure's
   (forward, his left) to the world's and back, as ragdoll.ts qFigure lays a joint and livingPose turns his legs. */
let FX=0,FY=0,CL=1,SL=0,HS=1,WS=1;
function toW(fw        ,lf        ,o     ,i        ){o[i]=FX+(CL*fw+SL*lf*WS)*HS;o[i+1]=FY+(SL*fw-CL*lf*WS)*HS;}
function toF(wx        ,wy        ,o     ,i        ){const dx=wx-FX,dy=wy-FY;o[i]=(dx*CL+dy*SL)/HS;o[i+1]=(dx*SL-dy*CL)/(WS*HS);}

/* The recorded pose (row frame: forward, his right, up) to his figure, bare: the lower body drawn out to his legs on
   his ground (the foot's point at the figure's own height when down), the feet's reach along his way by the step's
   warp; the trunk his own standing on his pelvis, turned into his trunk's frame (dd: the turn his legs are given from
   it), moved as the recorded trunk moved from the recorded man's standing. */
function rawFig(S     ,i        ,sig        ,dd        ,stand     ,O     ){
 const pr=PR,lam=pr.lam,zc=pr.zc,fz=stand[JLF*3+2];
 for(let n=0;n<7;n++){
  const j=LOWER_J[n],o=j*3,sx=j===JLF||j===JRF?sig:1;
  O[o]=S[o]*lam*sx;O[o+1]=-S[o+1]*lam;O[o+2]=(S[o+2]-zc)*lam+fz;
 }
 const c=Math.cos(dd),s=Math.sin(dd),px=O[0]*c+O[1]*s,py=O[1]*c-O[0]*s,pz=O[2];
 const R=pr.rest,ro=(pr.actor[i]*2+DB.mirrored[i])*45;
 for(let n=0;n<4;n++){
  const j=UPPER_J[n],o=j*3;
  const dx=S[o]-S[0]-R[ro+o],dy=S[o+1]-S[1]-R[ro+o+1],dz=S[o+2]-S[2]-R[ro+o+2];
  O[o]=px+stand[o]-stand[0]+dx;O[o+1]=py+stand[o+1]-stand[1]-dy;O[o+2]=pz+stand[o+2]-stand[2]+dz;
 }
 /* (Even keel 7.397) the arms: each elbow and hand from its shoulder over the arm's reach in this frame (shoulder to
    elbow to hand: the recorded bones stretch 1 to 3 per cent from one frame to the next, and the reach is taken with
    them, so the share keeps the frame's own bend). Not drawn out to his legs: holdWeapon puts them on his own reach
    (ragdoll.ts freeHand) */
 for(let k=0;k<2;k++){
  const s=(k?JRS:JLS)*3,e=(k?JREL:JLEL)*3,h=(k?JRHA:JLHA)*3;
  const q=1/(Math.hypot(S[e]-S[s],S[e+1]-S[s+1],S[e+2]-S[s+2])+Math.hypot(S[h]-S[e],S[h+1]-S[e+1],S[h+2]-S[e+2])||1);
  O[e]=(S[e]-S[s])*q;O[e+1]=(S[s+1]-S[e+1])*q;O[e+2]=(S[e+2]-S[s+2])*q;
  O[h]=(S[h]-S[s])*q;O[h+1]=(S[s+1]-S[h+1])*q;O[h+2]=(S[h+2]-S[s+2])*q;
 }
}
/* (Even keel 7.397) a figure's arms at rest (ragdoll.ts freeArm), for a man set off from the game's own standing: the
   first join eases his arms from there */
function armsAtRest(o     ){
 const F=root.CinderRagdoll.freeArm;
 for(let k=0;k<2;k++){
  const s=k?-1:1,e=(k?JREL:JLEL)*3,h=(k?JRHA:JLHA)*3;
  o[e]=F.elbow[0];o[e+1]=s*F.elbow[1];o[e+2]=F.elbow[2];o[h]=F.hand[0];o[h+1]=s*F.hand[1];o[h+2]=F.hand[2];
 }
}
/* The step's warp at row i: the battle's step (his speed over his footfall rate) over the recorded one drawn to his
   legs; none where either takes no step.
   (In step 7.372) The recorded step is the way the root went over it (PR.stepLen). It was the root's speed at the row
   over the step's rate, which is the step only where the speed holds through it: setting off from standing the speed
   at the first footfall is 0.05 m/s and the step a third of a metre, so the step came out 8 times too short and the
   warp at its bound, 1.35, putting the foot down past his leg's reach. */
function warpAt(i        ,sp        ,hz        ){
 const db=DB,rr=db.rate[i],sl=PR.stepLen[i];
 if(!(hz>0&&rr>0&&sp>.2&&sl*rr>.1))return 1;
 const w=sp/hz/(PR.lam*sl);
 return w<K.warp[0]?K.warp[0]:w>K.warp[1]?K.warp[1]:w;
}
/* (In step 7.372) A FLIGHT'S WARP: foot k, in the air at row i, comes down to end a step, and its flight is drawn out by
   that step's warp (the step from the footfall before its landing, with the battle's step as it is now), kept to the
   ground: a flight is never re-begun by a change of warp. Walking, that step began just before it lifted; running, it
   begins at the other foot's fall while it is in the air. */
function flightWarp(i        ,k        ,sp        ,hz        ){
 const db=DB,e=PR.end[i];
 let L=i;while(L<e&&!db.contact[L*2+k])L++;
 let f=L-1;while(f>0&&db.phase[f]!==0&&db.take[f-1]===db.take[f]&&db.mirrored[f-1]===db.mirrored[f])f--;
 return warpAt(f,sp,hz);
}
function newMan(){
 const foot=()=>({lk:0,fresh:0,stay:0,wx:0,wy:0,dx:0,dy:0,dz:0,s0:0,ex:0,ey:0,rx:0,ry:0,sg:1});
 return{on:false,rest:false,t:-1,at:-1e9,sAt:-1e9,still:0,rho:1,sig:1,lastPh:-2,gp:0,fell:false,ask:false,feet:[foot(),foot()],
  fig:new Float64Array(45),off:new Float64Array(45),o0:0,span:1,endAt:-1,endFig:new Float64Array(45),out:new Float64Array(47),outAt:NaN,
  joins:0,lands:0};
}
/* the bare pose of the end of a take (the stop the recording ends on), kept while it is the one ahead */
function endFigOf(st     ,e        ,dd        ,stand     ){
 if(st.endAt===e)return st.endFig;
 sample(e,S2);rawFig(S2,e,1,dd,stand,st.endFig);st.endAt=e;
 return st.endFig;
}
/* Where his route has him s metres on (PX, PY), and its way there (PD): along his route's points from where he is, the
   last of them if it is shorter; with no route, straight on the way he is going */
let PX=0,PY=0,PD=0;
function along(x0        ,y0        ,ux        ,uy        ,path     ,s        ){
 let d=Math.atan2(uy,ux);
 if(!path){PX=x0+ux*s;PY=y0+uy*s;PD=d;return;}
 let px=x0,py=y0,left=s;
 const n=Math.min(path.length,12);
 for(let i=0;i<n;i++){
  const q=path[i],dx=q.x-px,dy=q.y-py,l=Math.hypot(dx,dy);
  if(l>1e-6)d=Math.atan2(dy,dx);
  if(l>=left){PX=l>1e-6?px+dx*left/l:px;PY=l>1e-6?py+dy*left/l:py;PD=d;return;}
  left-=l;px=q.x;py=q.y;
 }
 PX=px;PY=py;PD=d;
}
/* THE BATTLE'S GAIT (locomotion.ts): he runs where his step's rate is the run's law (2.55 a second and more for the
   standard man, his own legs' Froude factor taken out), else he walks; not yet stepping, the gait of the speed he is
   setting off for, and stopped with nowhere to go, either; stepping as a walk on his way into a run or out of one (his
   pace a run's: the battle counts a run's first and last steps by the walk's law), either. The rows wanted are that
   gait's, and those he stands in. */
const WALK=1,RUN=2,REST=4,OFF_WALK=8,OFF_RUN=16;
function gaitOf(u     ){
 const S=root.CinderSim&&root.CinderSim.Simulation,L=S&&S.locomotionModel,ST=L&&L.stride;
 if(!ST)return 255;
 const c=u._lcap,fr=c&&c.fr>0?c.fr:1,hz=u._strideHz||0;
 const toRun=(u._V||0)*fr>ST.runAt;
 if(hz>0)return hz/fr>=ST.run[0]?RUN:toRun?WALK|RUN:WALK;
 if(!(u.path&&u.path.length))return WALK|RUN;
 return toRun?RUN:WALK;
}
/* His push-off setting off, the battle's (locomotion.ts moveMan): all his legs have (u._lcap.a0) when he is hurried
   (as locomotion.ts hurried(): a run, a sprint, an entry, or under fire), else no more than an unhurried man's
   (LOCO.easy.drive) */
function drivePush(u     ){
 const S=root.CinderSim&&root.CinderSim.Simulation,L=S&&S.locomotionModel,c=u._lcap,easy=L&&L.easy?L.easy.drive:0;
 const a0=c&&c.a0>0?c.a0:easy,p=u.slotPace||u.pace,hurried=p==='run'||p==='sprint'||p==='entry'||(u.suppression||0)>.5;
 return hurried?a0:Math.min(a0,easy);
}
/* THE QUERY, normalised as the rows are: his pose and the step's phase as they are drawn (the playing row's own,
   or the standing row's setting off), and where the battle has him going: his route ahead at his speed, sped up or
   slowed as the battle is speeding or slowing him (to a stop at its end), in his legs' frame and the recorded man's
   metres, and the way it turns.
   (Even keel 7.397) w: the warp he would be drawn at, his speed as a recording's 1/w as fast would be (1: his own). The
   recording has no steady run under 3.06 m/s (Male2's C3_Run; Male1's is 4.3 and more), and the battle runs a loaded
   man at 1.5 to 3. At his own speed only the starts, stops and turns pass through his, and he was drawn from them:
   leaning on into a start, or back on the brakes, and back and forth between them, 9 degrees back to 27 forward in
   eight seconds of a straight run. Asked as well for a run 1/w as fast, the steady run is found, and played with its
   steps drawn in by w, which the playback does to every step it plays (warpAt).
   (A jog, 2026-12-21) The recording now has a steady jog: CMU's jogger at 2.7 to 2.9 m/s (his 06_StandToJog after its
   first step) and 3.3 to 3.4 (04_Jog). Asked at his own speed, a man run straight at 2.8 m/s is drawn from it as it was
   recorded (on a bare field, 06's frames 44 to 67 over and over, the recorded man at 2.64 to 2.90 m/s). The slower asks
   stay: a man runs slower than the jog too, and turns at a run, and one join in five is still made at w under 1 (seed
   23, 30-40 s); asked at his own speed alone, a runner was drawn from a stop in 7% of running pictures, not 4% */
function query(st     ,u     ,A     ,legs        ,sp        ,hasPath         ,path     ,w        ,gm        ){
 const db=DB,pr=PR,ft=db.ft,mean=db.mean,scale=db.scale;
 const src=(st.t>=0?Math.floor(st.t):pr.standRow)*NF;
 for(let d=0;d<15;d++)QN[d]=ft[src+d];
 QN[27]=ft[src+27];QN[28]=ft[src+28];QN[29]=ft[src+29];QN[30]=ft[src+30];
 const x0=A.x,y0=A.y,vx=u._vx||0,vy=u._vy||0;
 let ux,uy;
 if(sp>.05){ux=vx/sp;uy=vy/sp;}
 else if(hasPath&&Math.hypot(path[0].x-x0,path[0].y-y0)>1e-6){const dx=path[0].x-x0,dy=path[0].y-y0,l=Math.hypot(dx,dy);ux=dx/l;uy=dy/l;}
 else{ux=Math.cos(legs);uy=Math.sin(legs);}
 let a=sp>.05?(u._ax||0)*ux+(u._ay||0)*uy:0;
 /* setting off: his push (the lean-filtered acceleration is behind it for a step) */
 if(hasPath&&sp<=.5){const p=drivePush(u)*(1-sp/2);if(p>a)a=p;}
 const dir0=Math.atan2(uy,ux),cl=Math.cos(legs),sl=Math.sin(legs),lam=pr.lam;
 /* (Even keel 7.397) the pelvis's velocity as he is drawn: the battle's (his root's), in his legs' frame and the recorded
    man's metres, and the recorded pelvis's own about its root (PR.relV). It was the playing row's own, which is the
    recorded man's speed, not his: a man the battle ran at 2.82 m/s straight on, put once into the braking end of a run
    to a stand (2.3 m/s and slowing), asked at every footfall for a pelvis at 2.3 and a trunk leaning back as that one
    leant, and that end of that take was what came nearest, every time, for as long as he ran: his trunk 8 degrees back
    where a runner's leans 15 forward. Up the trunk sits on a speed that is his own */
 {
  const r=(st.t>=0?Math.floor(st.t):pr.standRow)*2,bx=(vx*cl+vy*sl)/(lam*w),by=(vy*cl-vx*sl)/(lam*w);
  QN[12]=(bx+pr.relV[r]-mean[12])*scale[12];QN[13]=(by+pr.relV[r+1]-mean[13])*scale[13];
 }
 /* (Steps across 7.401) setting off from the gait's stride (A.feetWere, gl-world.ts movesOf): his feet where the gait
    drew them, and the gait's phase (0 at the left heel's fall; a step's phase is twice it, the foot that fell the half
    it is in), so that the step found is the one he is in, the same foot down and the other as far through its swing.
    Asked for a stand's feet and phase, as at every other start, the walker handed back from the gait was found a row
    with his planted foot late in its swing: it flew from where it stood to the row's in 0.15 s, along the ground and
    a centimetre into it (9 m/s; the drill of a man walking east, his chest swung 70 degrees either side of 50). The
    heights: the standing row's ankle under the lower foot, the other as far above it as drawn. The feet's velocities
    stay the stand's: a foot planted is still and a foot swinging is in the air, which the places already say */
 const W=st.t<0?A.feetWere:null;
 if(W){
  const sr=pr.standRow*NF,zlo=Math.min(W.lz,W.rz);
  for(let k=0;k<2;k++){
   const d=k*3,dx=(k?W.rx:W.lx)-x0,dy=(k?W.ry:W.ly)-y0,z=ft[sr+d+2]/scale[d+2]+mean[d+2]+((k?W.rz:W.lz)-zlo)/lam;
   QN[d]=((dx*cl+dy*sl)/lam-mean[d])*scale[d];QN[d+1]=((dy*cl-dx*sl)/lam-mean[d+1])*scale[d+1];QN[d+2]=(z-mean[d+2])*scale[d+2];
  }
  const p=(2*W.gp)%1;
  QN[27]=(Math.cos(2*Math.PI*p)-mean[27])*scale[27];QN[28]=(Math.sin(2*Math.PI*p)-mean[28])*scale[28];
 }
 /* (Even keel 7.397) going, the trunk asked for is the one the recorded men carry at his gait, speed and speeding up
    (PR.carry), not the playing row's. Asked for as it was, the trunk held him in whatever he was playing: a runner in
    the braking end of a run to a walk asked for its upright trunk, the steady run's (23 cm forward) cost 10 to 14 more
    than the brake's own at every footfall, and he played the take from its frame 18 into the brake at 29 to 39 and
    back to 18, a step at a time, for as long as he ran: 29 of every 100 pictures of a man running on drew his trunk
    back, as on the brakes. A jump still keeps its trunk where the carriage stays: a walk's (9 cm forward) asks for no
    sprinter's start (40). Standing and setting off, the row's own */
 if(sp>.5){
  const i0=st.t>=0?Math.floor(st.t):-1,g=(gm&RUN)&&!(gm&WALK)?1:(gm&WALK)&&!(gm&RUN)?0:i0>=0&&db.gait[i0]===2?1:0;
  const c0=pr.carry[g*3],c1=pr.carry[g*3+1],c2=pr.carry[g*3+2];
  if(c0===c0&&c1===c1&&c2===c2)QN[29]=(c0+c1*sp/(lam*w)+c2*a/(lam*w)-mean[29])*scale[29];
 }
 for(let k=0;k<3;k++){
  const tk=root.CinderMovesDb.AHEAD[k]*db.dt;
  let s;
  if(a>=0)s=sp*tk+.5*a*tk*tk;
  else{const ts=sp/-a;s=tk<ts?sp*tk+.5*a*tk*tk:sp*sp/(-2*a);}
  /* (a recording 1/w as fast goes 1/w as far in the time, its stop the same time off) */
  along(x0,y0,ux,uy,hasPath?path:null,s/w);
  const dx=PX-x0,dy=PY-y0,lx=(dx*cl+dy*sl)/lam,ly=(dy*cl-dx*sl)/lam,turn=PD-dir0;
  const o=15+k*2,p=21+k*2,ct=Math.cos(turn),stn=Math.sin(turn);
  QN[o]=(lx-mean[o])*scale[o];QN[o+1]=(ly-mean[o+1])*scale[o+1];
  QN[p]=(ct-mean[p])*scale[p];QN[p+1]=(stn-mean[p+1])*scale[p+1];
 }
}
/* THE PLAY: on through the take at the rate that keeps the recorded step's phase on the battle's (the battle's foot e of
   a step ahead: played 1 + lock x e as fast, within bounds, times the battle's step rate over the recorded); with no
   step on either side, as recorded. To the end of the take and no further. */
function advance(st     ,dt        ,hz        ,phB        ){
 const db=DB,t=st.t,i=Math.floor(t),rr=db.rate[i],ph=db.phase[i];
 let rho=1;
 if(hz>0&&rr>0&&ph>=0){
  let p=ph+(t-i)*rr*db.dt;if(p>.9999)p=.9999;
  let e=phB-p;e-=Math.round(e);
  let k=1+K.lock*e;k=k<K.rate[0]?K.rate[0]:k>K.rate[1]?K.rate[1]:k;
  rho=hz/rr*k;rho=rho<K.play[0]?K.play[0]:rho>K.play[1]?K.play[1]:rho;
 }
 st.rho=rho;
 const e=PR.end[i];let t2=t+dt/db.dt*rho;if(t2>e)t2=e;
 st.t=t2;
 /* a foot came down in what he is playing */
 st.fell=false;
 for(let r=i+1,r2=Math.floor(t2);r<=r2;r++)if(db.contact[r*2]&&!db.contact[r*2-2]||db.contact[r*2+1]&&!db.contact[r*2-1])st.fell=true;
}
/* (In step 7.372) WHETHER A FOOT THAT IS DOWN CAN FLY what is left of foot k's flight at row b: what it has to make up
   (from where it is held to where the flight is drawn at b) is no more than the recorded foot still goes to its landing.
   A join lifted a foot that was down into whatever flight the new row had, and the flight made up the difference in
   what was left of it: a foot just come down, put into the last frame of a stop's last step, went 10 cm in a picture,
   one put into a side step's last frame 21 cm. A man does not lift a foot that is down to put it down again a hand
   away in a thirtieth of a second; he keeps it down, as he will have it when the flight would have landed. */
function canFly(st     ,b        ,k        ,sp        ,hz        ){
 const db=DB,pr=PR,e=pr.end[b],P=db.pose,RT=db.root,o=(k?JRF:JLF)*3,lam=pr.lam,j=o;
 let L=b;while(L<e&&!db.contact[L*2+k])L++;
 let left=0,px=0,py=0;
 for(let r=b;r<=L;r++){
  const c=Math.cos(RT[r*3+2]),s=Math.sin(RT[r*3+2]),fx=P[r*45+o],fy=P[r*45+o+1];
  const wx=RT[r*3]+fx*c-fy*s,wy=RT[r*3+1]+fx*s+fy*c;
  if(r>b)left+=Math.hypot(wx-px,wy-py);
  px=wx;py=wy;
 }
 const ft=st.feet[k],sg=flightWarp(b,k,sp,hz);
 toW(RAW[j]/st.sig*sg,RAW[j+1],W2,0);
 return Math.hypot(ft.wx-W2[0],ft.wy-W2[1])<=left*lam;
}
/* A JOIN: to row b. Each foot stays where it is drawn (down: held there; in the air: its flight re-begun from there),
   and the trunk is left where it is drawn, the difference let go over the new frame's step. */
function join(st     ,b        ,dd        ,stand     ,sp        ,hz        ,u     ,now        ){
 const db=DB;
 st.t=b;st.sig=warpAt(b,sp,hz);st.lastPh=db.phase[b];
 sample(b,S45);rawFig(S45,b,st.sig,dd,stand,RAW);
 /* (In step 7.372) the trunk as it is drawn at b: with the end of a stop moved onto his standing as far as b is into
    the stop's last step. Left out, a join into a stop's last step moved his trunk and hips by that much in the picture
    after it (his knee 8 cm with them, his feet held) */
 const ew=PR.endW[b];
 if(ew>0){st.endAt=-1;const ef=endFigOf(st,PR.end[b],dd,stand);for(let n=0;n<TRUNK_J.length;n++){const o=TRUNK_J[n]*3;for(let c=0;c<3;c++)RAW[o+c]+=ew*(stand[o+c]-ef[o+c]);}}
 let big=0,bj=-1;
 for(let n=0;n<TRUNK_J.length;n++){const o=TRUNK_J[n]*3;for(let c=0;c<3;c++){const d=st.fig[o+c]-RAW[o+c];st.off[o+c]=d;if(Math.abs(d)>big){big=Math.abs(d);bj=TRUNK_J[n]*3+c;}}}
 /* (Even keel 7.397) the arms' difference too, eased away as the trunk's (not counted in the trunk's jump, traced) */
 for(let n=0;n<4;n++){const o=ARM_J[n]*3;for(let c=0;c<3;c++)st.off[o+c]=st.fig[o+c]-RAW[o+c];}
 st.o0=b;const tf=PR.toFall[b];st.span=tf<K.span[0]?K.span[0]:tf>K.span[1]?K.span[1]:tf;
 /* (Even keel 7.397) and no quicker than the recorded men change their carriage (K.ease: 0.35 m/s, as fast as nine
    in ten frames of the recorded starts move a man's head forward of his hips, taken over a third of a second so that
    his stride's own sway is left out; turning 0.25, braking 0.14). Asked for his carriage (query), a join can move his
    trunk 20 cm and more, from a brake's upright to a run's lean; eased by the next footfall alone, 6 frames off, his
    head went at a metre a second and more, and 45 in every 1000 pictures of a man running turned his trunk more than
    1.5 degrees from the last (27 in 7.396, whose runners were drawn upright from brakes); eased so, 31 */
 const need=big/(K.ease*db.dt);if(need>st.span)st.span=need>K.span[1]?K.span[1]:need;
 for(let k=0;k<2;k++){
  const j=(k?JRF:JLF)*3,ft=st.feet[k];
  const fz=st.fig[j+2]-RAW[j+2];
  ft.stay=0;
  if(db.contact[b*2+k]){ft.lk=1;ft.fresh=0;}
  else if(ft.lk&&!canFly(st,b,k,sp,hz)){ft.stay=1;ft.fresh=0;}
  else{ft.lk=0;ft.fresh=1;}
  ft.ex=ft.ey=ft.rx=ft.ry=0;
  if(Math.abs(fz)>big){big=Math.abs(fz);bj=j+2;}
 }
 st.endAt=-1;st.joins++;
 const T=api.trace;if(T)T.push({k:'join',id:u.id,t:now,row:b,take:db.take[b],frame:db.frame[b],mirrored:db.mirrored[b],trunk:big,at:bj,from:st.from});
}
/* THE POSE at the playing frame: the recorded, drawn to his figure; the join's difference as much as is left; the end
   of a stop moved to end on his standing; each foot held or flown; the knees with their hips. Into st.out. */
function poseNow(st     ,A     ,dd        ,stand     ,sp        ,hz        ,u     ,now        ){
 const db=DB,pr=PR,t=st.t,i=Math.floor(t),O=st.out;
 /* the step's warp, held for a step: worked out again at each footfall.
    (In step 7.372) The feet take theirs as they lift (ft.sg, below; flightWarp): a flight is drawn out by the warp of
    the step it ends and keeps it to the ground. A change at the other foot's fall re-began a flight in the air, and the
    flight made up the change in what was left of it, 13 cm a picture on a runner's foot; and a foot landing in the
    picture of the change came down 8 cm from where it was coming down. */
 const ph=db.phase[i];
 if(ph===0&&st.lastPh!==0||ph>=0&&st.lastPh>=0&&ph<st.lastPh)st.sig=warpAt(i,sp,hz);
 st.lastPh=ph;
 sample(t,S45);rawFig(S45,i,st.sig,dd,stand,O);
 const w=st.span>0?Math.max(0,Math.min(1,(t-st.o0)/st.span)):1,ew=pr.endW[i];
 const ef=ew>0||pr.last[i*2]||pr.last[i*2+1]?endFigOf(st,pr.end[i],dd,stand):null;
 for(let n=0;n<TRUNK_J.length;n++){
  const o=TRUNK_J[n]*3;
  for(let c=0;c<3;c++){let v=O[o+c]+st.off[o+c]*(1-w);if(ew>0)v+=ew*(stand[o+c]-ef[o+c]);O[o+c]=v;}
 }
 for(let n=0;n<4;n++){const o=ARM_J[n]*3;for(let c=0;c<3;c++)O[o+c]+=st.off[o+c]*(1-w);}
 /* the knees: the way each leg bends, from his hip, a little forward (K.knee): the knee is only that way
    (livingPose's two-bone reach), and a knee recorded nearly straight gives no way, or a way that flips from one frame
    to the next; a man's knee bends forward.
    (In step 7.372) The way is the recorded knee's own bend: its offset square to the recorded leg's hip-foot line (the
    step's warp left out). It was the recorded thigh, of which the reach takes only the part square to the DRAWN hip-foot
    line; where the drawn foot is not the recorded one (held where it fell, flown on from where it was, the step drawn
    out) the drawn line leans off the recorded one, and the thigh's 40 cm and more along the recorded line leant with it
    into a way pointing back against the bend. What was left was 2 to 6 cm, and it swung 40 to 110 degrees from one
    picture to the next on a leg bent 20 cm: the knee jumped 15 cm. The recorded bend is square to its own line
    whatever the drawn foot does; on the recorded leg itself the way is the same as before. */
 const lam=pr.lam;
 for(let k=0;k<2;k++){
  const h=(k?JRH:JLH)*3,n=(k?JRK:JLK)*3,f=(k?JRF:JLF)*3;
  const ax=S45[n]-S45[h],ay=S45[h+1]-S45[n+1],az=S45[n+2]-S45[h+2];
  let lx=S45[f]-S45[h],ly=S45[h+1]-S45[f+1],lz=S45[f+2]-S45[h+2];
  const ll=Math.hypot(lx,ly,lz)||1;lx/=ll;ly/=ll;lz/=ll;
  const al=ax*lx+ay*ly+az*lz;
  O[n]=O[h]+(ax-lx*al)*lam+K.knee;O[n+1]=O[h+1]+(ay-ly*al)*lam;O[n+2]=O[h+2]+(az-lz*al)*lam;
 }
 /* each foot: down, held where it came down; in the air, the recorded flight moved from where it lifted, and on the
    last flight of a stop, to where he will stand */
 for(let k=0;k<2;k++){
  const j=(k?JRF:JLF)*3,ft=st.feet[k],c=db.contact[i*2+k];
  /* (In step 7.372) the share of its flight flown at t, as the pose is sampled at t (this frame and the next): read at
     the frame alone it moved a recorded frame at a time, 1/30 s, under pictures of 1/60, so a flight's correction stood
     still one picture and went twice as far the next, on top of the foot's own swing */
  let s=db.swing[i*2+k];
  if(!c&&db.nx[i]>=0)s+=(db.swing[db.nx[i]*2+k]-s)*(t-i);
  if(c){
   ft.stay=0;
   if(!ft.lk){
    /* down where it was coming down: the flight's end (at its own warp), and what it had still to make up */
    O[j]=S45[j]*pr.lam*ft.sg;
    toW(O[j]+ft.ex,O[j+1]+ft.ey,W2,0);ft.lk=1;ft.fresh=0;ft.wx=W2[0]+ft.rx;ft.wy=W2[1]+ft.ry;ft.ex=ft.ey=ft.rx=ft.ry=0;st.lands++;
    const T=api.trace;if(T)T.push({k:'land',id:u.id,t:now,foot:k,stride:u._stride,hz:u._strideHz||0,row:i});
   }
  }else if(!ft.stay){
   /* (the recorded flight drawn out by the warp it began with) */
   const lift=ft.lk||ft.fresh;
   if(lift)ft.sg=flightWarp(i,k,sp,hz);
   O[j]=S45[j]*pr.lam*ft.sg;
   let ex=0,ey=0;
   if(pr.last[i*2+k]){ex=stand[j]-ef[j];ey=stand[j+1]-ef[j+1];}
   toW(O[j]+s*ex,O[j+1]+s*ey,W2,0);
   /* lifting (or a flight re-begun): from where the foot is */
   if(lift){ft.dz=ft.fresh?st.fig[j+2]-O[j+2]:0;ft.lk=0;ft.fresh=0;ft.dx=ft.wx-W2[0];ft.dy=ft.wy-W2[1];ft.s0=s<.999?s:0;}
   ft.ex=ex;ft.ey=ey;
   let q=ft.s0<.999?(1-s)/(1-ft.s0):0;q=q<0?0:q>1?1:q;
   ft.rx=ft.dx*q;ft.ry=ft.dy*q;
   ft.wx=W2[0]+ft.rx;ft.wy=W2[1]+ft.ry;O[j+2]+=ft.dz*q;
  }
  toF(ft.wx,ft.wy,O,j);
  /* a foot held beyond his leg's reach (he has gone on from it): he asks for a step at once */
  if(ft.lk&&K.reach>0){const h=(k?JRH:JLH)*3,L=LEGL;if(L>0&&Math.hypot(O[j]-O[h],O[j+1]-O[h+1],O[j+2]-O[h+2])>L+K.reach)st.ask=true;}
 }
 /* his arms and weapon in step: the recorded stride's phase as the gait's (0 at the left heel's fall) */
 const sd=db.side[i];
 if(ph>=0&&sd!==255){let p=ph+(t-i)*db.rate[i]*db.dt;if(p>.9999)p=.9999;st.gp=(p*.5+(sd===0?0:.5))%1;}
 const ss=Math.max(0,Math.min(1,A.strideScale??1));
 O[45]=Math.sin(st.gp*Math.PI*2)*ss;O[46]=ss*.012*Math.cos(Math.PI*4*st.gp);
 for(let q=0;q<45;q++)st.fig[q]=O[q];
}
function drive(u     ,A     ,now        ){
 if(!K.on)return null;
 if(!PR||!DB||!E){loadOnce();return null;}
 const db=DB,pr=PR;
 let st=MEN.get(u);if(!st){st=newMan();MEN.set(u,st);}
 if(st.outAt===now)return st.on?st.out:null;
 const dt=now-st.at;st.at=now;st.outAt=now;
 if(!(dt>=0&&dt<=K.gap))st.on=false;
 /* (Steps across 7.401) drawn by the gait the picture before (gl-world.ts A.feetWere: his way went further across his
    chest than the recorded steps go, or the game stood him), he is taken again from there, however short the gap */
 const W=A.feetWere;
 if(W)st.on=false;
 /* his lower body's frame: livingPose turns it to his legs past 0.02 rad off his trunk */
 const f=A.facing||0,legs=A.legs!=null?A.legs:f,dl=wrapA(legs-f),turned=Math.abs(dl)>.02,yawL=turned?legs:f,dd=turned?dl:0;
 const B=A.build;FX=A.x;FY=A.y;CL=Math.cos(yawL);SL=Math.sin(yawL);HS=B&&B.h||1;WS=B&&B.w||1;
 const stand=standOf(B);
 const vx=u._vx||0,vy=u._vy||0,sp=Math.hypot(vx,vy),hz=u._strideHz>0?u._strideHz:0,phB=u._stride||0;
 const path=u.path,hasPath=!!(path&&path.length),going=hasPath&&sp>.05||sp>.3;
 const T=api.trace;
 let posed=false,joined=false,fromGait=false;
 if(!st.on){
  if(!going)return null;
  /* setting off from the game's own standing, his feet where it puts them. (Steps across 7.401) From the gait, his feet
     where it drew them: one down held where it stands, one in the air flown on from there (join), at its height over the
     other. Put where the game's standing has them, they jumped as far as a stride from where the gait had them, in a
     picture */
  st.on=true;st.rest=false;st.t=-1;st.still=0;st.sAt=-1e9;st.ask=true;st.fell=false;
  for(let q=0;q<45;q++)st.fig[q]=stand[q];
  armsAtRest(st.fig);
  const zlo=W?Math.min(W.lz,W.rz):0;
  for(let k=0;k<2;k++){
   const j=(k?JRF:JLF)*3,ft=st.feet[k];
   if(W){ft.wx=k?W.rx:W.lx;ft.wy=k?W.ry:W.ly;toF(ft.wx,ft.wy,st.fig,j);st.fig[j+2]+=Math.max(0,(k?W.rz:W.lz)-zlo)/HS;const dn=k?W.dr:W.dl;ft.lk=dn?1:0;ft.fresh=dn?0:1;}
   else{toW(stand[j],stand[j+1],W2,0);ft.lk=1;ft.fresh=0;ft.wx=W2[0];ft.wy=W2[1];}
   ft.stay=0;ft.ex=ft.ey=ft.rx=ft.ry=0;
  }
  fromGait=!!W;
  if(T)T.push({k:'start',id:u.id,t:now,fromGait:!!W});
 }
 if(going)st.still=0;else st.still+=dt>0?dt:0;
 if(st.rest){
  /* at rest: as he came to rest; his feet turn with his legs as a man standing turns (the old standing's way) */
  if(!going){for(let k=0;k<2;k++){const j=(k?JRF:JLF)*3,ft=st.feet[k];toW(st.out[j],st.out[j+1],W2,0);ft.wx=W2[0];ft.wy=W2[1];}
   const ss=Math.max(0,Math.min(1,A.strideScale??1));st.out[45]=Math.sin(st.gp*Math.PI*2)*ss;st.out[46]=ss*.012*Math.cos(Math.PI*4*st.gp);
   return st.out;}
  st.rest=false;st.sAt=-1e9;st.ask=true;st.fell=false;
  for(let k=0;k<2;k++){const ft=st.feet[k];ft.lk=1;ft.fresh=0;ft.stay=0;ft.ex=ft.ey=ft.rx=ft.ry=0;}
  if(T)T.push({k:'start',id:u.id,t:now,fromRest:true});
 }else if(st.still>K.hold){
  /* (In step 7.372) stopped this long with both feet down, he is standing: he comes to rest as he is. He was let go to
     the old pose, which stands its own feet under him: the hand-over put them down 23 cm from where his were in a
     picture, whenever the take he stood in had not ended by then (a stand joined late, its 45 frames to play) */
  if(st.feet[0].lk&&st.feet[1].lk&&!st.feet[0].stay&&!st.feet[1].stay){st.rest=true;if(T)T.push({k:'rest',id:u.id,t:now,held:true});return st.out;}
  st.on=false;if(T)T.push({k:'let go',id:u.id,t:now});
  return null;
 }else if(st.t>=0){
  /* (In step 7.372) on to this picture's frame, and its pose drawn at once: a join is made from where he is now. It
     was made from the picture before, so the picture of a join stood still where it had been (his trunk held where
     it was, a foot in the air re-begun from where it was, a foot coming down held a picture short of where it came
     down), and the flight made up the picture it lost in what was left of it, 10 cm and more on a runner's foot */
  advance(st,dt,hz,phB);
  poseNow(st,A,dd,stand,sp,hz,u,now);posed=true;
 }
 /* ask again: setting off and leaving rest, at each footfall of what he plays, at the end of a take that does not end
    with him standing, and every K.long s while what he plays takes no step. The take's last footfall, its end and
    setting off take the best there is; otherwise he goes on unless the best fits clearly better (K.keep). */
 const i0=st.t>=0?Math.floor(st.t):-1;
 const atEnd=i0>=0&&st.t>=pr.end[i0]-1&&!(db.clips[db.take[i0]].restEnd&&!going);
 const lastFall=st.fell&&i0+pr.toFall[i0]>=pr.end[i0];
 /* what he is to be given: going, his gait's rows (and setting off, the standing set to go off in it); stopped, rows
    of takes that end with him at rest. A row playing that is none of these is left at its next footfall (or, where
    it takes no step, at the next ask) */
 let gm=REST;
 /* (setting off: only from standing; a man slowing mid-stride below it keeps to steps) */
 if(going){gm=gaitOf(u);if(sp<.5&&(i0<0||db.phase[i0]<0))gm|=(gm&WALK?OFF_WALK:0)|(gm&RUN?OFF_RUN:0);}
 const wrong=i0>=0&&(db.fits[i0]&gm)===0;
 const idle=i0>=0&&db.phase[i0]<0&&now-st.sAt>=(sp>.3?K.quick:K.long);
 if(st.t<0||st.ask||st.fell||atEnd||idle){
  const cur=i0;
  let us=0;const t0=T&&root.performance?root.performance.now():0;
  /* (Even keel 7.397) the best row at each speed asked for (K.speeds: his own, and a recording 1/w as fast, query),
     and the best of those; the row playing at whichever it fits best. Standing, setting off or coming to rest, his
     own alone: there the warp has no step to draw in */
  /* The slower speeds for a man at a run alone (gm: his stride's cadence a run's, or near it). The recording walks
     steadily at every speed a man walks at (its steady walking from 0.75 to 1.75 m/s); its steady runs went from 3.06
     m/s, faster than a loaded man runs (2.3 to 2.9 m/s), and only the run has to be asked for slower. Asked of every
     man going, the search cost 16 to 29 us a man a picture. (A jog, 2026-12-21) With CMU's jog from 2.7 m/s the slower
     asks are kept (query); asked once, not three times, the drive costs 7% fewer rows (tools/moves/drivebench.cjs:
     2.56 million against 2.86) and a runner is drawn from a stop nearly twice as often */
  const ws=going&&sp>.5&&(gm&RUN)?K.speeds:ONE;
  let r     =null;
  for(let n=0;n<ws.length;n++){
   query(st,u,A,legs,sp,hasPath,path,ws[n],gm);
   /* (a tool's) the search as it is asked, for tools/moves/searchbench.cjs to replay against the core alone */
   if(api.onSearch)api.onSearch(QN,cur,gm);
   const q=search(QN,cur,gm);
   if(!q)break;
   if(!r){r=RB;RB.best=q.best;RB.cost=q.cost;RB.curCost=q.curCost;RB.costed=q.costed;RB.w=ws[n];continue;}
   r.costed+=q.costed;
   if(q.best>=0&&(r.best<0||q.cost<r.cost)){r.best=q.best;r.cost=q.cost;r.w=ws[n];}
   if(q.curCost>=0&&!(r.curCost>=0&&r.curCost<=q.curCost))r.curCost=q.curCost;
  }
  if(T&&root.performance)us=(root.performance.now()-t0)*1000;
  st.sAt=now;
  const must=st.t<0||st.ask||atEnd||lastFall||wrong;
  st.ask=false;
  if(r&&r.best>=0){
   /* where he is in what he plays is going on with it: the next K.near frames of the take, and (In step 7.372) the
      K.near before, which he has just played. A man does not do over the last tenth of a second: asked again with his
      foot held past his reach, the frame before won by a hair (7.69 against 7.81), he went back to it, played on to
      where he had been, asked, and went back again, his trunk stood still at every other picture and the held foot
      dragged 23 cm. (At a take's end he must go somewhere, if only back.) */
   const b=r.best,back=cur-b;
   const same=cur>=0&&db.take[b]===db.take[cur]&&db.mirrored[b]===db.mirrored[cur]&&-back<=K.near&&(back<=0||back<=K.near&&!atEnd);
   /* a jump he need not make puts down no foot that is in the air (a foot down may lift: its flight is begun from
      where it is) */
   const agree=cur<0||!(db.contact[b*2]&&!db.contact[cur*2])&&!(db.contact[b*2+1]&&!db.contact[cur*2+1]);
   if(!same&&(must||agree&&(!(r.curCost>=0)||r.cost<K.keep*r.curCost))){st.from=cur;join(st,b,dd,stand,sp,hz,u,now);joined=true;}
   /* (Steps across 7.401) taken from the gait: his trunk and arms the frame's own from the first, not eased from the game's
      standing; the drawing lets his body go from where the gait drew it (ragdoll.ts handOverPose) */
   if(joined&&fromGait)st.off.fill(0);
  }
  if(T)T.push({k:'search',id:u.id,t:now,us,best:r?r.best:-1,cost:r?r.cost:-1,curCost:r?r.curCost:-1,costed:r?r.costed:0,w:r?r.w:1,must,joined,
   why:st.fell?(wrong?'gait':lastFall?'last fall':'fall'):atEnd?'end':idle?'idle':'start',gait:gm,
   agree:r&&r.best>=0&&cur>=0?!(db.contact[r.best*2]&&!db.contact[cur*2])&&!(db.contact[r.best*2+1]&&!db.contact[cur*2+1]):true});
 }
 if(st.t<0){st.on=false;return null;}
 if(!posed||joined)poseNow(st,A,dd,stand,sp,hz,u,now);
 /* come to rest: the take has ended with him standing, and the battle has him going nowhere */
 const i=Math.floor(st.t);
 if(!going&&st.t>=pr.end[i]&&db.clips[db.take[i]].restEnd){st.rest=true;if(T)T.push({k:'rest',id:u.id,t:now});}
 return st.out;
}
const api     ={onSearch:null,put,search,sample,searchAll,reset,engine:core,boxesHold,ready,prepare,drive,K,trace:null,loadError:null,
 manOf:(u     )=>MEN.get(u)||null,
 get prepared(){return PR;},
 get kind(){return E?E.kind:null;},get db(){return DB;},get views(){return E?E.views():null;},
 get stats(){return Object.assign({kind:E?E.kind:null,why:E?E.why:null,rows:DB?DB.rows:0},ST);}};
root.CinderMoves=api;
if(typeof module==='object'&&module&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
