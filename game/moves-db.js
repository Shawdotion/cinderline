/* GENERATED from src/moves-db.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* moves-db.ts (In step, piece 1: notes/design/IN-STEP.md, 1): the recorded man's frames, made into the rows the search
   looks through for the one nearest how a man is moving and where he is going. Presentation only: it reads a file and
   does arithmetic, and nothing in it knows the battle.

   WHAT IT READS. assets/moves/walk.bin, made by tools/moves/walkpack.cjs from eighty-five takes of three actors: forty
   each of ACCAD's Male1 and Male2, standing, walking and running, with their starts, stops, turns, backwards and side
   steps, then five of CMU's subject 104 jogging, set off from standing, steady and brought to a stand (12,126 frames
   at 30 a second; motion capture from the ACCAD Open Motion Project, The Ohio State University, CC BY 3.0, and from
   the CMU Graphics Lab Motion Capture Database, mocap.cs.cmu.edu, created with funding from NSF EIA-0196217). The
   second actor is there for his pace: Male1 walks no faster than 1.18 m/s, Male2's walk is 1.65, near the battle's
   1.7. The third is there for a loaded man's run (A jog, 2026-12-21): the ACCAD men's steady runs go at 3.5 to 4.5
   m/s, and he jogs at 2.7 to 3.4. Little-endian: a u32, the length of a JSON header; the header; zero bytes to a multiple of four;
   then each array its full length, frame by frame:
     joints  i16 x 45   pelvis to right foot (ragdoll.ts J 0-14), mm, in the take's own frame (x forward at its first
                        frame, y to his right, z up, from the floor under his hips there), at the game's standard man
     root    f32 x 3    where he is going: x, y on the floor and his facing (rad, from +x toward +y), smoothed
     contact u8 x 2     left, right foot on the ground
     phase   f32        the step's: 0 at a footfall, rising evenly in time to 1 at the next; -1 where he takes no step
     side    u8         the foot whose fall began the step (0 left, 1 right; 255 none)
     swing   f32 x 2    each foot's share of its swing's way over the ground (0 lifting, 1 landing; 1 while down)
   The header: {format:'cinder-moves/1', source, licence, dt, frames, joints, clips:[{name, take, actor, first, n, kind,
   restStart, restEnd, speed, cadence, step, footfalls}], floor}; a clip's actor is 'Male1', 'Male2' or 'CMU104' (a
   file made before the second actor came has none, and is all Male1's).

   WHAT IT MAKES. A row is a frame: the takes' own in order, then each again mirrored (left for right: y and the facing
   negated, left and right swapped in the joints, contact, side and swing; the phase the same). Row i's mirror is row
   i + own. The mirror doubles what the man can do from each actor: every turn to the left is a turn to the right, and
   a step begun on either foot can be carried on from either.
     ft      31 features, the man as the search compares him, in the row's own frame (on the floor under his root,
             x the way it faces, y to his right): left foot place (3), right foot place (3), their velocities (3, 3),
             the pelvis's velocity (3), the root's place 10, 20 and 30 frames on (x, y each), its facing then (cos and
             sin of the turn from now, each), the step's phase (cos and sin of 2 pi phase; 0, 0 where he takes no step),
             the head from the pelvis (forward and up: how he carries his trunk), less the recorded man's own
             standing's (A jog, 2026-12-21: as the drawing takes it, so men built differently compare).
             Velocities are central differences in the take (one-sided at its ends) turned into the row's frame;
             places past the take's end are held at its last.
     pose    joints 0-14 in the row's own frame, metres: what is drawn
     ok      the row may be jumped to (30 frames of its take lie ahead of it, or the take ends with him at rest), and
             for what, as bits: 1 walking, 2 running (30 frames of that gait ahead, or that gait to the take's end at
             rest), 4 coming to rest (its take ends with him at rest), 8 and 16 setting off to walk or to run (he stands
             set to go); 0 where it may not be jumped to
     gait    the gait of the row's step, as the battle tells a walk from a run (locomotion.ts): 1 a walk, 2 a run, 3
             either (a row he stands in, before his first step or after his last, or a standing take)
     fits    what the row is for, as bits: 1 a walk's step, 2 a run's, 4 coming to rest, 8 setting off to walk, 16 to
             run (a row he stands in: before his first step or between two, for setting off; after his last, only
             for coming to rest)
     nx      the next row in the take, -1 at its last frame
     ord               the row in each SLOT (In step, 2026-12-17): the rows laid by where they lie, so near rows share
                       a box (layOut below)
     fo                the order the search adds the features in, most telling first (FO below; speed, never the answer)
     blo/bhi, slo/shi   each run of 16 slots, and of 64: each feature's least and most over their rows (the search
             passes over a box whose nearest corner is further than the best row found)
     and for the playback: take, frame, mirrored, actor (0 Male1, 1 Male2, 2 CMU104: a mirror is its take's actor's), phase,
     side, contact, swing, speed (the root's, m/s), rate (the step's own, steps/s, 0 where none) and root (x, y,
     facing in its take's frame, so a man can be moved along it).

   NORMALISED. Each feature less its mean over all rows, over its group's spread (the mean of the group's features'
   standard deviations), times the group's weight: so within a group a centimetre weighs the same along each axis
   (a foot's height is not made to count as much as its reach), and each group then counts for its weight: feet
   places .75, feet velocities 1, pelvis velocity 1, places ahead 1, facings ahead 1.5, phase 1. ft is kept
   normalised; the means and scales (weight over spread) are kept, and a query is made the same way with db.norm.

     CinderMovesDb.read(bytes) -> db           an ArrayBuffer or Uint8Array of walk.bin
     CinderMovesDb.load(url?) -> Promise<db>   the page's way: fetch it (opened from a file, or if the fetch fails, the
                                               embedded copy beside it, walk.embed.js); under Node it reads the file
     CinderMovesDb.readFile(path?) -> db       Node's way (by default the game's own assets/moves/walk.bin)
     CinderMovesDb.GROUPS, NAMES, JOINTS, MIRROR, NF, NJ   the feature groups, names, the joints, left for right
     CinderMovesDb.db, .rev                    the one load read (null until then) and a count that goes up when it changes
     db.norm(raw31[, out31]) -> out31          a query's features normalised as the rows' are
     db.row(take, frame, mirrored) -> row      the row of a take's frame */
(function(root     ){
'use strict';
const URL_='assets/moves/walk.bin';
const NJ=15,NF=31,AHEAD=[10,20,30],JUMP=30;
const JOINTS=['pelvis','chest','head','lSh','lEl','lHa','rSh','rEl','rHa','lHi','lKn','lFo','rHi','rKn','rFo'];
/* the joint each is in a mirror: left for right */
const MIRROR=[0,1,2,6,7,8,3,4,5,12,13,14,9,10,11];
const PELVIS=0,HEAD=2,LFO=11,RFO=14;
/* the actors, numbered as a row's actor numbers them */
const ACTORS=['Male1','Male2','CMU104'];
const NAMES=['lFoot.x','lFoot.y','lFoot.z','rFoot.x','rFoot.y','rFoot.z','lFootV.x','lFootV.y','lFootV.z','rFootV.x','rFootV.y','rFootV.z',
 'pelvisV.x','pelvisV.y','pelvisV.z','ahead10.x','ahead10.y','ahead20.x','ahead20.y','ahead30.x','ahead30.y',
 'turn10.cos','turn10.sin','turn20.cos','turn20.sin','turn30.cos','turn30.sin','phase.cos','phase.sin'];
const GROUPS=[
 {name:'feet',at:0,n:6,w:.75,what:'the feet\'s places'},
 {name:'feetV',at:6,n:6,w:1,what:'the feet\'s velocities'},
 {name:'pelvisV',at:12,n:3,w:1,what:'the pelvis\'s velocity'},
 {name:'ahead',at:15,n:6,w:1,what:'where the root will be, 10, 20 and 30 frames on'},
 {name:'turn',at:21,n:6,w:1.5,what:'the way it will face then, as the turn from now'},
 {name:'phase',at:27,n:2,w:1,what:'the step\'s phase'},
 /* (In step 7.372) how he carries his trunk, so that a jump keeps it: without it the search took a sprinter's start's
    lean for a walk's, and the join's difference swung his head 15 to 35 cm in a step */
 {name:'trunk',at:29,n:2,w:1,what:'the head from the pelvis, forward and up: the trunk\'s lean and carriage'}];

/* (In step, the search for less, 2026-12-17) THE ORDER the search adds a row's features in, most telling first: by how
   much each added to the costs of the walk bed's five plans' 814 searches (tools/moves/searchbench.cjs): ahead30.x,
   turn30.sin, turn20.sin and the feet's x first (12, 12, 9, 8 and 8 per cent), the last fifteen under 4 per cent
   between them. A sum over the best is stopped sooner; the answer is the same in any order (moves-core.js). */
const FO=[19,26,24,3,0,12,25,27,17,9,6,22,23,28,29,15,20,30,13,11,8,1,4,21,18,2,7,10,5,14,16];
/* (In step, the search for less, 2026-12-17) THE SLOTS. The search passes over a box of rows by its bound, and a box
   is only as useful as it is tight. Boxes of rows one after another in a take span a whole step (16 frames is half a
   second): every place a foot takes and every phase, so half the boxes of 64 were opened at every search. Laid by
   where they lie, a box holds rows near one another, whatever take they come from: the rows are halved again and again
   across the feature most spread among them, at the median (by that feature, then by row, so the halves come out the
   same every time), the first half a whole number of boxes (of 64 while a half is over 128 rows, then of 16), until a
   half is one box. The rows keep their own order everywhere else (ties go to the first in the recording; nx; the
   takes): the search reads a slot's row from ord. */
function layOut(ft              ,N        ){
 const ord=new Int32Array(N);
 for(let i=0;i<N;i++)ord[i]=i;
 const key=(r        ,d        )=>ft[r*NF+d];
 /* the k-th of ord[lo, hi) by feature d, then by row, put in its place with the lesser before it (Wirth's select) */
 const select=(lo        ,hi        ,k        ,d        )=>{
  let l=lo,r=hi-1;
  while(l<r){
   const x=ord[k],xv=key(x,d);
   let i=l,j=r;
   do{
    while(key(ord[i],d)<xv||key(ord[i],d)===xv&&ord[i]<x)i++;
    while(xv<key(ord[j],d)||key(ord[j],d)===xv&&x<ord[j])j--;
    if(i<=j){const t=ord[i];ord[i]=ord[j];ord[j]=t;i++;j--;}
   }while(i<=j);
   if(j<k)l=i;
   if(k<i)r=j;
  }
 };
 const split=(lo        ,hi        )=>{
  const n=hi-lo;
  if(n<=16)return;
  let bd=0,bs=-1;
  for(let d=0;d<NF;d++){
   let mn=Infinity,mx=-Infinity;
   for(let i=lo;i<hi;i++){const v=key(ord[i],d);if(v<mn)mn=v;if(v>mx)mx=v;}
   if(mx-mn>bs){bs=mx-mn;bd=d;}
  }
  const unit=n>128?64:16,mid=lo+Math.ceil(n/(2*unit))*unit;
  if(mid>=hi)return;
  select(lo,hi,mid,bd);
  split(lo,mid);split(mid,hi);
 };
 split(0,N);
 return ord;
}

function read(bytes     ){
 const u8            =bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);
 const dv=new DataView(u8.buffer,u8.byteOffset,u8.byteLength);
 const hn=dv.getUint32(0,true);
 const header=JSON.parse(new TextDecoder().decode(u8.subarray(4,4+hn)));
 if(header.format!=='cinder-moves/1')throw new Error('moves-db: not a file of moves (format '+header.format+')');
 if(!header.joints||header.joints.length!==NJ)throw new Error('moves-db: '+(header.joints&&header.joints.length)+' joints, not '+NJ);
 const F=header.frames,N=2*F,dt=header.dt,clips=header.clips;
 let o=4+hn;o+=(4-o%4)%4;
 const need=o+F*(45*2+3*4+2+4+1+2*4);
 if(u8.byteLength!==need)throw new Error('moves-db: '+u8.byteLength+' bytes, where its header makes '+need);
 /* the takes' own frames as stored, read value by value (little-endian whatever the machine) */
 const J=new Float64Array(F*45),R=new Float64Array(F*3),C=new Uint8Array(F*2),PH=new Float32Array(F),SD=new Uint8Array(F),SW=new Float32Array(F*2);
 for(let i=0;i<F*45;i++,o+=2)J[i]=dv.getInt16(o,true)/1000;
 for(let i=0;i<F*3;i++,o+=4)R[i]=dv.getFloat32(o,true);
 for(let i=0;i<F*2;i++,o++)C[i]=u8[o];
 for(let i=0;i<F;i++,o+=4)PH[i]=dv.getFloat32(o,true);
 for(let i=0;i<F;i++,o++)SD[i]=u8[o];
 for(let i=0;i<F*2;i++,o+=4)SW[i]=dv.getFloat32(o,true);
 /* every row's joints and root in its take's frame: the own as stored, then the mirror, left for right */
 const P=new Float64Array(N*45),RT=new Float64Array(N*3);
 const take=new Int16Array(N),frame=new Int32Array(N),mirrored=new Uint8Array(N),actor=new Uint8Array(N),phase=new Float32Array(N),side=new Uint8Array(N);
 const contact=new Uint8Array(N*2),swing=new Float32Array(N*2),rootA=new Float32Array(N*3),speed=new Float32Array(N),rate=new Float32Array(N);
 const pose=new Float32Array(N*45),ok=new Uint8Array(N),nx=new Int32Array(N);
 for(let i=0;i<F;i++){
  const m=i+F;
  for(let j=0;j<NJ;j++){
   const a=i*45+j*3,b=m*45+j*3,s=i*45+MIRROR[j]*3;
   P[a]=J[a];P[a+1]=J[a+1];P[a+2]=J[a+2];
   P[b]=J[s];P[b+1]=-J[s+1];P[b+2]=J[s+2];
  }
  RT[i*3]=R[i*3];RT[i*3+1]=R[i*3+1];RT[i*3+2]=R[i*3+2];
  RT[m*3]=R[i*3];RT[m*3+1]=-R[i*3+1];RT[m*3+2]=-R[i*3+2];
  phase[i]=phase[m]=PH[i];
  side[i]=SD[i];side[m]=SD[i]===255?255:1-SD[i];
  contact[i*2]=C[i*2];contact[i*2+1]=C[i*2+1];contact[m*2]=C[i*2+1];contact[m*2+1]=C[i*2];
  swing[i*2]=SW[i*2];swing[i*2+1]=SW[i*2+1];swing[m*2]=SW[i*2+1];swing[m*2+1]=SW[i*2];
 }
 for(let i=0;i<N*3;i++)rootA[i]=RT[i];
 /* row by row, take by take: the bookkeeping, the pose in the row's own frame and its features, raw */
 const raw=new Float64Array(N*NF);
 for(let half=0;half<2;half++)for(let t=0;t<clips.length;t++){
  const c=clips[t],r0=half*F+c.first,n=c.n,who=c.actor==null?0:ACTORS.indexOf(c.actor);
  if(who<0)throw new Error('moves-db: take '+c.take+' is by '+c.actor+', an actor not known');
  for(let f=0;f<n;f++){
   const r=r0+f,x0=RT[r*3],y0=RT[r*3+1],th=RT[r*3+2],cs=Math.cos(th),sn=Math.sin(th),q=r*NF;
   take[r]=t;frame[r]=f;mirrored[r]=half;actor[r]=who;
   ok[r]=f+JUMP<=n-1||c.restEnd?1:0;
   nx[r]=f<n-1?r+1:-1;
   /* neighbours for the differences: either side, or the frame itself at an end of the take */
   const a=f>0?r-1:r,b=f<n-1?r+1:r,h=(b-a)*dt;
   speed[r]=Math.hypot(RT[b*3]-RT[a*3],RT[b*3+1]-RT[a*3+1])/h;
   for(let j=0;j<NJ;j++){
    const p=r*45+j*3,dx=P[p]-x0,dy=P[p+1]-y0;
    pose[p]=dx*cs+dy*sn;pose[p+1]=dy*cs-dx*sn;pose[p+2]=P[p+2];
   }
   /* the feet's places */
   for(let k=0;k<2;k++){
    const p=r*45+(k?RFO:LFO)*3,d=q+k*3,dx=P[p]-x0,dy=P[p+1]-y0;
    raw[d]=dx*cs+dy*sn;raw[d+1]=dy*cs-dx*sn;raw[d+2]=P[p+2];
   }
   /* the feet's and the pelvis's velocities in the take, turned into the row's frame */
   for(let k=0;k<3;k++){
    const j=k===0?LFO:k===1?RFO:PELVIS,pa=a*45+j*3,pb=b*45+j*3,d=q+6+k*3;
    const vx=(P[pb]-P[pa])/h,vy=(P[pb+1]-P[pa+1])/h,vz=(P[pb+2]-P[pa+2])/h;
    raw[d]=vx*cs+vy*sn;raw[d+1]=vy*cs-vx*sn;raw[d+2]=vz;
   }
   /* where the root will be, and the way it will face, 10, 20 and 30 frames on (held at the take's last) */
   for(let k=0;k<3;k++){
    const e=r0+Math.min(n-1,f+AHEAD[k]),dx=RT[e*3]-x0,dy=RT[e*3+1]-y0,turn=RT[e*3+2]-th;
    raw[q+15+k*2]=dx*cs+dy*sn;raw[q+16+k*2]=dy*cs-dx*sn;
    raw[q+21+k*2]=Math.cos(turn);raw[q+22+k*2]=Math.sin(turn);
   }
   const ph=phase[r];
   raw[q+27]=ph<0?0:Math.cos(2*Math.PI*ph);raw[q+28]=ph<0?0:Math.sin(2*Math.PI*ph);
   /* the trunk: the head from the pelvis, forward (in the row's frame) and up */
   {const pp=r*45+PELVIS*3,hh=r*45+HEAD*3,dx=P[hh]-P[pp],dy=P[hh+1]-P[pp+1];raw[q+29]=dx*cs+dy*sn;raw[q+30]=P[hh+2]-P[pp+2];}
  }
  /* each step's own rate: a step begins where the phase is 0 and runs to the next footfall (the next 0, or -1 where
     he then stands); its rate is one over its time */
  for(let f=0;f<n;f++){
   if(phase[r0+f]!==0)continue;
   let e=f+1;while(e<n&&phase[r0+e]>0)e++;
   if(e>=n)continue;
   const hz=1/((e-f)*dt);
   for(let k=f;k<e;k++)rate[r0+k]=hz;
  }
 }
 /* (A jog, 2026-12-21) THE TRUNK AS IT IS DRAWN: the head from the pelvis less the recorded man's own standing's, as
    the drawing takes it (moves.ts rawFig: the trunk moved as the recorded trunk moved from the recorded man's
    standing). Two men built differently are then compared by how each carries his trunk, not by how each is built.
    Standing, the ACCAD men's heads are 5.1 and 4.9 cm forward of their pelvises and CMU's jogger's 8.1 cm behind his
    (his hip joints sit forward of the foot of his spine); at a steady run, 23.6, 20.4 and -2.0. Asked for the ACCAD
    runners' carriage, every row of his jog was 25 to 30 cm out and never came near; from each man's standing they
    are 18.5, 15.5 and 6.1 cm forward, and he is found. His standing as moves.ts takes it: over his standing takes, else the first
    10 frames of the takes he begins at rest */
 {
  const nA=ACTORS.length,sf=new Float64Array(nA),su=new Float64Array(nA),sn=new Float64Array(nA),hasStand=new Uint8Array(nA);
  const who=(c     )=>c.actor==null?0:ACTORS.indexOf(c.actor);
  for(const c of clips)if(c.kind==='stand')hasStand[who(c)]=1;
  for(const c of clips){
   const a=who(c),n=c.kind==='stand'?c.n:!hasStand[a]&&c.restStart?Math.min(10,c.n):0;
   for(let f=0;f<n;f++){const q=(c.first+f)*NF;sf[a]+=raw[q+29];su[a]+=raw[q+30];sn[a]++;}
  }
  for(let r=0;r<N;r++){const a=actor[r];if(sn[a]>0){raw[r*NF+29]-=sf[a]/sn[a];raw[r*NF+30]-=su[a]/sn[a];}}
 }
 /* (In step 7.372) WHAT EACH ROW IS FOR, as the battle tells a walk from a run (locomotion.ts: by the step's rate at
    the speed, the walk's law below 2.55 steps a second and the run's from it), so that a man the battle has walking is
    never drawn running, nor running walking, nor standing while he goes. A step of a running take is a run where it
    leaves the ground (the lower foot FLIGHT and more above where a foot stands, at some frame of it) or comes RUN_RATE
    and more steps a second; else (the walks in a run's way into and out of a walk, a run's pivot on a planted foot) a
    walk. A walking take's steps are walks, its turns and pivots too. fits, as bits: 1 a walk's step, 2 a run's; 4 the
    take ends with him at rest; 8 he stands set to walk off, 16 set to run off, before his first step or between two (a
    pause in a take: "walk backwards, stop, walk forward" stands still between, and a man the battle walks on is not
    drawn standing; a man getting set for a run is getting set for it: these are for setting off, never for a man
    going); a row he stands in after his last step is for nothing but coming to rest. A take begun mid-stride is its
    first step's before its first footfall. gait is the walk or run of it (3 where he stands). A row may be jumped to (ok, the same bits) for a gait where 30 frames of that gait lie ahead of it in its
    take (JUMP, as for any jump) or the rest of the take is that gait and his standing at its end; for setting off and
    coming to rest where it may be jumped to at all. The mirror is its own row's. */
 const FLIGHT=.05,RUN_RATE=2.4,gait=new Uint8Array(N),fits=new Uint8Array(N);
 {
  let zf=0,nz=0;
  for(let i=0;i<F;i++)for(let k=0;k<2;k++)if(contact[i*2+k]){zf+=P[i*45+(k?RFO:LFO)*3+2];nz++;}
  zf=nz?zf/nz:0;
  for(const c of clips){
   const r0=c.first,n=c.n,rest=c.restEnd?4:0;
   if(c.kind==='stand'){for(let f=0;f<n;f++){const r=r0+f;gait[r]=3;fits[r]=4;ok[r]=ok[r]?4:0;}continue;}
   const falls          =[],labels          =[];
   for(let f=0;f<n;f++)if(phase[r0+f]===0)falls.push(f);
   for(let i=0;i<falls.length;i++){
    const f=falls[i],e=i+1<falls.length?falls[i+1]:n;
    let g=1;
    if(c.kind==='run'){
     let hi=-Infinity;
     for(let k=f;k<e;k++){const r=(r0+k)*45,z=Math.min(P[r+LFO*3+2],P[r+RFO*3+2]);if(z>hi)hi=z;}
     g=hi-zf>=FLIGHT||rate[r0+f]>=RUN_RATE?2:1;
    }
    labels.push(g);
   }
   const own=c.kind==='run'?2:1,g0=labels.length?labels[0]:own,gl=labels.length?labels[labels.length-1]:own;
   const off=c.kind==='run'?16:g0===2?16:8;
   let at=-1;
   for(let f=0;f<n;f++){
    while(at+1<falls.length&&falls[at+1]<=f)at++;
    const r=r0+f;
    if(at<0){if(phase[r]<0){gait[r]=3;fits[r]=off;}else{gait[r]=g0;fits[r]=g0;}}
    else if(phase[r]<0){gait[r]=3;fits[r]=at+1<falls.length?(labels[at+1]===2?16:8):0;}
    else{gait[r]=labels[at];fits[r]=labels[at];}
    fits[r]|=rest;
   }
   /* ok: for a gait, a run of JUMP rows of it ahead (or it to the take's end at rest); else as the row fits */
   const jump=new Uint8Array(n);
   for(const b of [1,2]){
    let len=0;
    for(let f=n-1;f>=0;f--){
     const r=r0+f;
     len=fits[r]&b?len+1:0;
     if(ok[r]&&(len-1>=JUMP||c.restEnd&&len===n-f))jump[f]|=b;
    }
   }
   for(let f=0;f<n;f++){const r=r0+f;ok[r]=ok[r]?jump[f]|fits[r]&28:0;}
  }
  for(let r=0;r<F;r++){gait[r+F]=gait[r];fits[r+F]=fits[r];ok[r+F]=ok[r];}
 }
 /* normalised: less the mean, over the group's spread, times its weight */
 const mean=new Float64Array(NF),sd=new Float64Array(NF),scale=new Float64Array(NF);
 for(let r=0;r<N;r++)for(let d=0;d<NF;d++)mean[d]+=raw[r*NF+d];
 for(let d=0;d<NF;d++)mean[d]/=N;
 for(let r=0;r<N;r++)for(let d=0;d<NF;d++){const e=raw[r*NF+d]-mean[d];sd[d]+=e*e;}
 for(let d=0;d<NF;d++)sd[d]=Math.sqrt(sd[d]/N);
 for(const g of GROUPS){
  let s=0;for(let d=g.at;d<g.at+g.n;d++)s+=sd[d];s/=g.n;
  for(let d=g.at;d<g.at+g.n;d++)scale[d]=s>0?g.w/s:0;
 }
 const ft=new Float32Array(N*NF);
 for(let r=0;r<N;r++)for(let d=0;d<NF;d++)ft[r*NF+d]=(raw[r*NF+d]-mean[d])*scale[d];
 /* the slots (In step, 2026-12-17): the rows laid by where they lie, so a box holds near rows and is tight */
 const ord=layOut(ft,N);
 /* the boxes: each run of `size` slots, each feature's least and most over their rows */
 const box=(size        )=>{
  const nb=Math.ceil(N/size),lo=new Float32Array(nb*NF).fill(Infinity),hi=new Float32Array(nb*NF).fill(-Infinity);
  for(let i=0;i<N;i++){
   const b=Math.floor(i/size)*NF,q=ord[i]*NF;
   for(let d=0;d<NF;d++){const v=ft[q+d];if(v<lo[b+d])lo[b+d]=v;if(v>hi[b+d])hi[b+d]=v;}
  }
  return [lo,hi];
 };
 const b16=box(16),b64=box(64);
 const first=clips.map((c     )=>c.first);
 const db     ={header,clips,rows:N,own:F,NF,NJ,dt,ft,ok,nx,pose,ord,fo:Float64Array.from(FO),blo:b16[0],bhi:b16[1],slo:b64[0],shi:b64[1],mean,scale,
  take,frame,mirrored,actor,phase,side,contact,swing,speed,rate,root:rootA,gait,fits,
  norm(x     ,out      ){const o=out||new Float64Array(NF);for(let d=0;d<NF;d++)o[d]=(x[d]-mean[d])*scale[d];return o;},
  row(t        ,f        ,m      ){return (m?F:0)+first[t]+f;}};
 return db;
}
function use(db     ){api.db=db;api.rev++;return db;}
function readFile(p         ){
 if(typeof require!=='function')throw new Error('moves-db: readFile is Node\'s; a page uses load');
 const fs=require('node:fs'),path=require('node:path');
 return read(fs.readFileSync(p||path.join(__dirname,URL_)));
}
function fromBase64(s        ){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}
/* A page opened from a file cannot fetch: then (and if the fetch fails) the embedded copy beside the file, the same
   bytes as text, added to the page as a script only when it is needed (as the skin's, rig-skin.ts). Its global is
   CinderMovesEmbedded, keyed by the file's name (walk), so other banks of moves can sit beside it. */
function load(url         ){
 const u=url||URL_,key=(u.split('/').pop()||'').replace(/\.bin$/,'');
 const isNode=typeof process==='object'&&!!(process&&process.versions&&process.versions.node)&&!root.document;
 if(isNode)return new Promise((res     )=>res(use(readFile(require('node:path').join(__dirname,u)))));
 const embedded=()=>new Promise((res     ,rej     )=>{
  const have=()=>root.CinderMovesEmbedded&&root.CinderMovesEmbedded[key];
  if(have())return res(fromBase64(have()));
  const doc=root.document;if(!doc)return rej(new Error('moves-db: no page to add the embedded copy to'));
  const s=doc.createElement('script');s.src=u.replace(/\.bin$/,'.embed.js');
  s.onload=()=>have()?res(fromBase64(have())):rej(new Error('moves-db: the embedded copy is empty'));
  s.onerror=()=>rej(new Error('moves-db: no embedded copy beside '+u));
  doc.head.appendChild(s);
 });
 const fetched=()=>fetch(u).then((r     )=>{if(!r.ok)throw new Error('moves-db: '+u+' '+r.status);return r.arrayBuffer();});
 const fromFile=root.location&&root.location.protocol==='file:';
 const bytes              =fromFile||typeof fetch!=='function'?embedded():fetched().catch(embedded);
 return bytes.then((b     )=>use(read(b)));
}
const api     ={read,load,readFile,use,GROUPS,NAMES,JOINTS,MIRROR,NF,NJ,AHEAD,JUMP,URL:URL_,db:null,rev:0};
root.CinderMovesDb=api;
if(typeof module==='object'&&module&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
