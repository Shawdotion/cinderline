/* GENERATED from src/muster-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The lines 7.26 — the battalion's ground, drawn where the place's own drawing has nothing for it.

   places-fx.js draws the place's furniture into one mesh, made once, and offers a kind it does not know to
   GL.placePropKinds before it falls back to a plain box. src/cantonment.ts lays such kinds, and this file brings
   their shapes; and it draws, every frame, what changes:

     THE TOWERS      (prop `watchtower`) a boarded box on four legs with a roof over it. The battle stands the sentry
                     on the ground between the legs (NOT YET RAISED, cantonment.ts), but the tower is drawn at its
                     full height, since that is what stands there. The legs are the ground's own `post`s; the
                     ladder up the back is drawn here, as the ground has none.
     THE VERANDAH    (prop `verandah`) the roof over the armoury's hatches, and with it the bars of the hatches
                     under it: a hatch is a window the ground has marked barred (o.barred, cantonment.ts) and
                     nothing else drew the bars. They are made once with the verandah because they stand still.
     THE ARMS RACKS  (prop `armsrack`, once the ground lays its racks by that word) the steel frame, and every frame
                     the weapons that are in it: a line of the armoury's book (sim.armoury) whose state is 'in'
                     stands in its slot, one that has been drawn leaves the slot empty. Only drawn to an eye near
                     enough to see a rifle.
     THE RED FLAGS   flown from the range's poles (PL.lines.range.flags) while sim.range.red says the range is live,
                     streaming in the battle's own wind (sim.windAt), as the windsocks do.
     THE FIGURES     a figure of the range (u.drillTarget.gallery) is a unit of the battle, but it is a sheet on a
                     frame and the static `target` prop draws it there: so it is never drawn as a man, and is kept
                     off the map, the minimap and every list that asks `visible`.
     THE SLEEPERS    a man asleep in his cot is parked, and the page draws units. Where the camera is close enough
                     to see into a room, its point is given to the battle (sim.battalionEyes), and the battle puts
                     the room's sleepers back on their cots as units, lying down: the battle's own mechanism.

   Presentation only, but for the one thing the battle asks the page for (where it is looking). */
(function(root){
'use strict';
if(typeof document==='undefined')return;
const FX=root.CinderMusterFX={flags:true,racks:true,eyes:true,figures:true};
const finite=Number.isFinite;
const isFig=(u     )=>!!(u&&u.drillTarget&&u.drillTarget.gallery!=null);
const lines=()=>{const s=root.sim;return s&&s.place&&s.place.lines?s.place.lines:null;};

/* ---- made once, with the place's mesh -------------------------------------------------------------------------- */

/* The tower's two parts. o.z is the floor's (or the roof slab's) height over the ground; z is the ground there plus
   it. The box: a plank floor 10 cm thick and a breastwork of boards round it to o.h (1.1 m, a standing sentry's
   chest). The ladder: two stringers and rungs every 30 cm (EST), up the back, the side away from where the sentry
   faces, a little proud of the box so a man climbing it clears the floor's edge. */
const TOWER={plank:.1,board:.05,rung:.3,ladder:.5,stand:.25};
function watchtower(M     ,o     ,z     ,I     ,R     ){
 const x=o.x,y=o.y,w=o.w,d=o.d,h=o.h,f=o.facing||0;
 /* a roof is drawn as the place's roofs are, from a man's eyes only (R): on the map the sentry under it is seen */
 if(o.part==='roof'){
  const Rf=R||M;
  Rf.box(x,y,z,w,d,h,0,'#5d5850','#6b665d');
  Rf.box(x,y,z-.1,w-.3,d-.3,.1,0,'#4f4a43');
  return;
 }
 M.box(x,y,z-TOWER.plank,w,d,TOWER.plank,0,'#6e5a3f','#7d6748');
 const t=TOWER.board,col='#7b6547',seam='#5f4e37';
 for(const [cx,cy,ww,dd] of [[x,y-d/2+t/2,w,t],[x,y+d/2-t/2,w,t],[x-w/2+t/2,y,t,d],[x+w/2-t/2,y,t,d]]){
  M.box(cx,cy,z,ww,dd,h,0,col);
  for(let k=1;k<5;k++)M.box(cx,cy,z+h*k/5,ww+.01,dd+.01,.012,0,seam);
 }
 /* the ladder, from the ground to a hand-hold above the floor */
 const g=z-(o.towerH!=null?o.towerH:(o.z||0)),bx=-Math.cos(f),by=-Math.sin(f),sx=-by,sy=bx;
 const out=w/2+TOWER.stand,lx=x+bx*out,ly=y+by*out,top=z+.9,half=TOWER.ladder/2;
 for(const s of [-1,1])M.rod([lx+sx*s*half,ly+sy*s*half,g],[lx+sx*s*half,ly+sy*s*half,top],.06,'#6a563c');
 for(let r=g+TOWER.rung;r<top-.05;r+=TOWER.rung)M.rod([lx-sx*half,ly-sy*half,r],[lx+sx*half,ly+sy*half,r],.035,'#6a563c');
}

/* The verandah: corrugated iron on a timber plate (its posts are the ground's `post`s), and the hatches under it.
   A hatch's sill is the top of the wall the ground marked barred under it, its head the underside of the wall over
   it; bars of 20 mm every 12 cm or so (EST, a grille's spacing: too close for a man to pass), and a ledge on the sill
   for the rifle to be laid on as it is handed out. */
const HATCH={bar:.02,every:.12,sill:1,head:2.1,w:1.3};
function verandah(M     ,o     ,z     ,I     ,R     ){
 const x=o.x,y=o.y,w=o.w,d=o.d,n0=Math.round(w/.6),Rf=R||M;
 /* its iron is a roof, drawn from a man's eyes only as the place's roofs are, so the map sees the queues under it */
 Rf.box(x,y,z,w,d,.05,0,'#7d8280','#8a8f8c');
 for(let k=0;k<=n0;k++)Rf.box(x-w/2+k*w/n0,y,z+.05,.03,d,.02,0,'#6f7472');
 M.box(x,y+d/2-.08,z-.18,w,.16,.18,0,'#6e5a3f');
 const L=lines(),A=L&&L.armoury,S=root.sim;
 if(!A||!A.hatches||!S)return;
 for(const H of A.hatches){
  let sill=HATCH.sill,head=HATCH.head;
  for(const q of S.objects){
   if(!q||q.building!==A.building||Math.abs(q.y-H.y)>.5||Math.abs(q.x-H.x)>HATCH.w/2+.01)continue;
   if(q.barred)sill=(q.z||0)+q.h;else if(q.z>0)head=Math.min(head,q.z);
  }
  const gz=I&&I.hAt?I.hAt(H.x,H.y):z-(o.z||0),n=Math.round(HATCH.w/HATCH.every);
  for(let i=0;i<=n;i++){const bx=H.x-HATCH.w/2+i*HATCH.w/n;M.rod([bx,H.y,gz+sill],[bx,H.y,gz+head],HATCH.bar,'#3b3f42');}
  M.box(H.x,H.y,gz+sill-.04,HATCH.w+.1,.5,.04,0,'#7d6748');
 }
}

/* An arms rack: a steel frame holding a company's rifles upright, butts in a trough, a chained locking bar along the
   top through the trigger guards. Its size is the ground's (6 x 0.6 x 1.8 m), its slots the armoury's. */
let racksDrawn     =null;
function armsrack(M     ,o     ,z     ){
 racksDrawn=root.sim;
 const x=o.x,y=o.y,w=o.w,d=o.d,along=w>=d,L=Math.max(w,d),S=Math.min(w,d),n=Math.round(L/1.5);
 for(let i=0;i<=n;i++){const t=-L/2+i*L/n;M.box(x+(along?t:0),y+(along?0:t),z,along?.05:S,along?S:.05,1.2,0,'#4f565b');}
 M.box(x,y,z,along?L:.3,along?.3:L,.12,0,'#5a6166');
 M.box(x,y,z+1.05,along?L:.06,along?.06:L,.05,0,'#4f565b');
 M.box(x,y,z+.62,along?L:.04,along?.04:L,.03,0,'#3b4044');
}

const GL=root.CinderGL;
if(GL){GL.placePropKinds=GL.placePropKinds||{};Object.assign(GL.placePropKinds,{watchtower,verandah,armsrack});}

/* ---- every frame --------------------------------------------------------------------------------------------- */

const G=()=>GL&&GL.active&&GL.api?GL.api:null;
let COL     =null;
const colours     =(A     )=>COL||(COL={red:A.col('#c62a20'),steel:A.col('#33383b'),wood:A.col('#5b4630'),mg:A.col('#2b2f30')});

/* A red flag on its pole: 1.8 by 1.2 m (EST, a range flag is flown big enough to be read from the danger area's
   edge), hoisted to the pole's top. It hangs as the windsock hangs (airbase-fx.js): limp below 1.5 m/s, straight
   out at 8, the angle between in proportion. */
const FLAG={fly:1.8,hoist:1.2,cols:6,calm:1.5,full:8,hang:80*Math.PI/180,far:2600};
const PTS       =[];for(let i=0;i<=FLAG.cols;i++)PTS.push([[0,0,0],[0,0,0]]);
function drawFlag(A     ,C     ,F     ,t     ,i     ){
 const S=root.sim,g=A.hAt(F.x,F.y),top=g+F.h,w=S.windAt?S.windAt(F.x,F.y,F.h,t):(S.wind||{x:0,y:0}),v=Math.hypot(w.x||0,w.y||0);
 const dx=v>.15?w.x/v:1,dy=v>.15?w.y/v:0,nx=-dy,ny=dx,fill=Math.max(0,Math.min(1,(v-FLAG.calm)/(FLAG.full-FLAG.calm)));
 const hang=FLAG.hang*(1-fill),amp=.05+.04*Math.min(v,10)/10;
 for(let j=0;j<=FLAG.cols;j++){
  const u=j/FLAG.cols,r=u*FLAG.fly,wave=amp*u*Math.sin(u*6-t*(3+v*.4)+i*1.3);
  const ax=F.x+dx*r*Math.cos(hang)+nx*wave,ay=F.y+dy*r*Math.cos(hang)+ny*wave,dz=-r*Math.sin(hang);
  const a       =PTS[j][0],b       =PTS[j][1];
  a[0]=ax;a[1]=ay;a[2]=top+dz;b[0]=ax;b[1]=ay;b[2]=top-FLAG.hoist+dz;
 }
 const N=[nx,ny,0],cloth=A.MAT_CLOTH||0;
 for(let j=0;j<FLAG.cols;j++){const a       =PTS[j][0],b       =PTS[j][1],c       =PTS[j+1][1],e       =PTS[j+1][0];
  A.tri(a,b,c,C.red,cloth,N,N,N);A.tri(a,c,e,C.red,cloth,N,N,N);}
}

/* The weapons in the racks: one upright in each slot whose line is in. Drawn to an eye within `near` metres of the
   armoury, or on the map when the ground in view is narrower than `wide` metres. */
const RACK={near:45,wide:110};
function drawRacks(A     ,C     ,S     ,L     ,eye     ){
 const AR=S.armoury,O=AR&&AR.open,ar=L.armoury;if(!O||!O.racks||!ar||!ar.racks)return;
 const cx=(ar.verandah.x0+ar.verandah.x1)/2,cy=ar.verandah.y0-6;
 if(eye){if(Math.hypot(eye.x-cx,eye.y-cy)>RACK.near)return;}
 else{const V=A.view;if(!V||V.x1-V.x0>RACK.wide||!A.inView(cx,cy,30))return;}
 const q=A.quatYaw(0);
 for(const R of ar.racks){
  const r=O.racks.find((k     )=>k.key===String(R.id));if(!r)continue;
  const along=R.w>=R.d,Lr=Math.max(R.w,R.d),n=R.holds||r.holds||34,g=A.hAt(R.x,R.y);
  for(let i=0;i<r.slots.length&&i<n;i++){
   const uid=r.slots[i];if(uid==null)continue;
   const line=AR.racks[AR.of[uid]];if(!line||line.state!=='in')continue;
   const tt=-Lr/2+(i+.5)*Lr/n,x=R.x+(along?tt:0),y=R.y+(along?0:tt);
   const mg=/MG/.test(String(line.role||'')),len=mg?1.2:1;
   A.boxI(x,y,g+.1,along?.04:.2,along?.2:.04,.32,q,C.wood);
   A.boxI(x,y,g+.42,.045,.045,len*.4,q,mg?C.mg:C.steel);
   A.boxI(x,y,g+.42+len*.4,.02,.02,len*.42,q,C.steel);
  }
 }
}

/* Where the camera is, for the battle's sleepers: a man's eyes (or the free camera) wherever he is; the map's middle
   when it shows a piece of ground narrow enough to see a man lying on a cot. Told twice a second. */
const EYES={wide:110,every:500};
let eyesAt=0;
function tellEyes(A     ,S     ,eye     ){
 if(FX.eyes===false||typeof S.battalionEyes!=='function'||!S.battalion)return;
 const now=performance.now();if(now-eyesAt<EYES.every&&now>=eyesAt)return;eyesAt=now;
 const V=A.view;
 const pts=eye&&finite(eye.x)&&finite(eye.y)?[{x:eye.x,y:eye.y}]
  :V&&finite(V.x0)&&V.x1-V.x0<EYES.wide?[{x:(V.x0+V.x1)/2,y:(V.y0+V.y1)/2}]:[];
 S.battalionEyes(pts);
}

let broken=false;
function drawAll(){
 const A=G(),S=root.sim,L=lines();
 if(!A||!S||!L||broken)return;
 try{
  const P0=GL.pov,eye=P0&&P0.on&&P0.eye?P0.eye:null,C=colours(A),t=A.dT?A.dT():S.time;
  tellEyes(A,S,eye);
  const R=L.range;
  if(FX.flags!==false&&R&&R.flags&&S.range&&S.range.red)for(let i=0;i<R.flags.length;i++){
   const F=R.flags[i];
   if(eye?Math.hypot(F.x-eye.x,F.y-eye.y)>FLAG.far:!A.inView(F.x,F.y,6))continue;
   drawFlag(A,C,F,t,i);
  }
  if(FX.racks!==false&&racksDrawn===S)drawRacks(A,C,S,L,eye);
 }catch(e){broken=true;console.warn('Cinderline: the lines\' moving parts are off (muster-fx.js).',e);}
}

/* The figures: never a man. `visible` is what the map, the minimap, the man's drawing and the lists ask. */
if(typeof visible==='function'){const before=visible;visible=function(u     ){return FX.figures!==false&&isFig(u)?false:before(u);};}

let hooked=false;
function hook(){
 if(hooked||typeof appendTacticalEntries!=='function')return;
 hooked=true;
 const previousEntries=appendTacticalEntries;
 appendTacticalEntries=function(entries     ){
  previousEntries(entries);
  if(lines())entries.push({depth:1e9,draw:drawAll});
 };
}
hook();
if(!hooked)document.addEventListener('DOMContentLoaded',hook);
Object.assign(FX,{TOWER,HATCH,FLAG,RACK,EYES,watchtower,verandah,armsrack,draw:drawAll,isFig});
})(typeof globalThis!=='undefined'?globalThis:this);
