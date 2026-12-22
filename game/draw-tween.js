/* GENERATED from src/draw-tween.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Engine 6.0 — the picture between the battle's steps.

   The battle steps at a fixed rate — sixty a second, thirty once there are more than two hundred men on the
   field (battle-scale.js) — and the screen draws whenever the browser lets it. Every man, vehicle and round
   used to be drawn where the latest step had left him, so the picture only moved when a step happened: at
   sixty frames a second on a battle stepping at thirty, every other frame repeated the one before it, and the
   frame clock beating against the step clock turned a steady trunk turn of 298 degrees a second into jumps of
   10, 5 and 13 degrees where it should have been 10, 10 and 8 (recorded battles replayed; UPDATE-ENGINE-60.md). Here is kept where
   each moving thing was before the latest step and where that step left it, and the renderers ask where it is
   at the moment being drawn: that far from one to the other, by how far the page's clock has got towards the
   next step (`alpha`). The picture runs up to one step behind the battle, 17 to 33 milliseconds, and moves on
   every frame.

   Never across a jump. A man who moved further in one step than a man can (three metres in a thirtieth of a
   second is ninety metres a second), who changed state in it (got into or out of a vehicle, went down, was
   picked up), or who was moved by something other than the step (the editor, a man in the player's hands
   between steps) is drawn where he is.

   Presentation only. Nothing here writes to the battle: it reads fields before and after `sim.step`, and the
   drawing reads it. index.html loads it after portraits.js, so the headless battles never see it.

   THE RULE for whoever draws: a man or a vehicle, and anything drawn on him or beside him (a ring, a label, a mark,
   a bar, a wake), is drawn where he is between the steps, through game.js's drawnAt, drawnAngle, drawnTurret,
   drawnZ, drawnTime and drawnView (him with the drawn place and heading, for a drawing that reads him whole);
   gl-world.js has its own short names for the same, dX, dY, dA, dT. Sorting by depth may stay
   on the live place. What is left on the live place is listed in UPDATE-ENGINE-60.md.

   Also here, because they are pure and the tests can reach them: the frame's budget for stepping (game.js),
   the spring a watched man's head turns on (pov-control.js, gl-world.js), and the drawn legs' heading
   (gl-world.js). */
(function(root){
'use strict';
const PI=Math.PI,TAU=PI*2;
function wrap(a     ){a=(a+PI)%TAU;if(a<0)a+=TAU;return a-PI;}
function lerp(a     ,b     ,t     ){return a+(b-a)*t;}
/* The short way round: 350 degrees to 10 goes through 0, not back through 180. */
function lerpAngle(a     ,b     ,t     ){return a+wrap(b-a)*t;}

/* Further than this in one step is not movement but a jump, and is not drawn as a slide (metres). A man at a
   flat sprint covers 0.25 m in a thirtieth of a second; a vehicle on a road about 0.7; a strike aircraft about 6. */
const LIMIT={man:3,vehicle:8,air:40};
/* A turn of more than this in one step is a placement (`faceNow`, a scenario's start), not a turn: a man turns
   at most 5.2 radians a second, 0.17 in a thirtieth (senses.js). Radians. */
const SNAP=1.2;

let on=true;
let SIM     =null,BT=-1,AT=-1;               // the battle, its tick before and after the latest step
let VALID=false,ALPHA=1,H=1/60,TIME=0,FRAME=0;

/* ---- men: by index in sim.units, in typed arrays (there may be two thousand of them) ---------------------- */
let CAP=0,PREF       =[],CREF       =[];
let PX     ,PY     ,PA     ,PH     ,PT     ,CX     ,CY     ,CA     ,CH     ,CT     ,PF     ,CF     ,VF     ,VB     ;
function grow(n     ){
 let c=CAP||256;while(c<n)c*=2;
 if(c===CAP)return;
 const f=(old     )=>{const a=new Float64Array(c);if(old)a.set(old);return a;},g=(old     )=>{const a=new Int32Array(c);if(old)a.set(old);return a;};
 PX=f(PX);PY=f(PY);PA=f(PA);PH=f(PH);PT=f(PT);CX=f(CX);CY=f(CY);CA=f(CA);CH=f(CH);CT=f(CT);
 PF=g(PF);CF=g(CF);VF=g(VF);VB=g(VB);
 CAP=c;
}
/* What a man is, for the purpose of not sliding him across a change of it. */
function manFlags(u     ){return(u.alive?1:0)|(u.mounted?2:0)|(u.carried?4:0)|(u.editorRemoved?8:0)|(u.draggedBy!=null?16:0)|(u.vehicle?32:0);}
const num=(v     )=>typeof v==='number'?v:NaN;

/* ---- everything else that moves: vehicles, transports and craft, aircraft, drones --------------------------- */
const OBJ=new WeakMap();
/* Fields kept: 0 x, 1 y, 2 z, 3 angle, 4 turretAngle, 5 heading. */
const NF=6;
function objFlags(o     ){return(o.hp>0?1:0)|(o.destroyed?2:0)|(o.departed?4:0)|(o.editorRemoved?8:0);}
function objRec(o     ,lim     ){let r=OBJ.get(o);if(!r){r={bt:-2,at:-2,pf:0,cf:0,p:new Float64Array(NF),c:new Float64Array(NF),lim,vf:-1,vb:0};OBJ.set(o,r);}return r;}
function readObj(o     ,a     ){a[0]=num(o.x);a[1]=num(o.y);a[2]=num(o.z);a[3]=num(o.angle);a[4]=num(o.turretAngle);a[5]=num(o.heading);}
function eachObject(s     ,fn     ){
 const V=s.vehicles;if(V)for(let i=0;i<V.length;i++)fn(V[i],LIMIT.vehicle);
 if(s.tank&&!(V&&V.indexOf(s.tank)>=0))fn(s.tank,LIMIT.vehicle);
 const T=s.transports;if(T)for(let i=0;i<T.length;i++)fn(T[i],LIMIT.vehicle);
 const B=s.boats;if(B)for(let i=0;i<B.length;i++)fn(B[i],LIMIT.vehicle);
 const A=s.aircraft;if(A)for(let i=0;i<A.length;i++)fn(A[i],LIMIT.air);
 /* (One rotor, and from One fleet 7.194 always: a mission's record of an aircraft is not drawn; the aircraft is, as one of
    s.rotors) */
 const D=s.drones;if(D&&D.list)for(let i=0;i<D.list.length;i++)fn(D.list[i],LIMIT.air);
}

/* ---- the aircraft of parts (rotors.ts): their own records, for their own fields ---------------------------------

   An aircraft of parts is drawn and looked out of (river-fx.js, river-cabin.js), and at sixty steps a second and some
   forty frames, 43% of frames carried two steps: an eye in a cabin went 0.92 m and 1.83 m by turns at 55 m/s. Kept here
   as everything else that moves is, with what it has that a vehicle has not: the height of the bottom of its fuselage
   over the datum (rotorBase, the ground under it and its height over it), its attitude, its rotors' phases, its speed
   and its state. Fields: 0 x, 1 y, 2 base, 3 angle, 4 pitch, 5 roll, 6 rotorPhase, 7 tailPhase, 8 speed, 9 leg (Wheels
   7.121: how far its legs reach below where the drawing stands them, flight.ts legReach, the battle's own stroke; carried
   between the steps with its base, so the wheels drawn on the ground stay on it while the hull sinks over them), 10 rolled (Round 7.129: how far it has
   rolled on its wheels, flight.ts wheelRolled; its wheels turn by it). */
const ROT=new WeakMap(),NR=11;
function eachRotor(s     ,fn     ){const R=s.rotors;if(R)for(let i=0;i<R.length;i++)fn(R[i]);}
function rotRec(h     ){let r=ROT.get(h);if(!r){r={bt:-2,at:-2,ps:null,cs:null,p:new Float64Array(NR),c:new Float64Array(NR)};ROT.set(h,r);}return r;}
function readRotor(s     ,h     ,a     ){a[0]=num(h.x);a[1]=num(h.y);a[2]=s.rotorBase?num(s.rotorBase(h)):num(h.h);a[3]=num(h.angle);a[4]=num(h.pitch);a[5]=num(h.roll);
 a[6]=num(h.rotorPhase);a[7]=num(h.tailPhase);a[8]=num(h.speed);a[9]=legOf(h);a[10]=rolledOf(h);}
function legOf(h     ){const FL=root.CinderFlight;return FL&&FL.legReach?num(FL.legReach(h)):0;}
/* (Round 7.129) how far it has rolled on its wheels (flight.ts wheelRolled), the eleventh field: lerped, its wheels turn
   smoothly between the steps */
function rolledOf(h     ){const FL=root.CinderFlight;return FL&&FL.wheelRolled?num(FL.wheelRolled(h)):0;}

/* Rounds in the air before the latest step. One that was not is new in it, and its tracer comes out of the
   muzzle that is drawn rather than the point the simulation fired it from. */
let OLD=new WeakSet();
/* Where each round was when the drawing first saw it — where it was fired from, or burst from — as [x, y, z]. Not
   every round moves in the step it is made in: a fragment is put into the list while the rounds are being moved
   (ballistics.js), a mounted gun fires after they have been, and the player's round is made between steps
   (possess.js), each standing still at the muzzle until the next step. Its first move then comes in a step it was
   already there for, and a tail drawn one step's flight behind the head reached back past the muzzle: 14.5 m behind a
   carrier's gun, 31.7 m back through a burst, for a frame or two of every one (Engine 6.0 review). */
let ORIGIN=new WeakMap();
function seen(R     ){if(R)for(let i=0;i<R.length;i++){const p=R[i];if(!ORIGIN.has(p))ORIGIN.set(p,[p.px,p.py,p.pz]);}}

/* ---- the loop's side (game.js) --------------------------------------------------------------------------- */
function before(s     ){
 if(!on||!s)return;
 if(s!==SIM){SIM=s;PREF=[];CREF=[];OLD=new WeakSet();ORIGIN=new WeakMap();AT=-1;}
 BT=s.tick;
 const U=s.units,n=U.length;
 if(n>CAP)grow(n);
 for(let i=0;i<n;i++){
  const u=U[i];PREF[i]=u;
  PX[i]=num(u.x);PY[i]=num(u.y);PA[i]=num(u.angle);PH[i]=num(u.head);PT[i]=num(u._travel);PF[i]=manFlags(u);
 }
 eachObject(s,(o     ,lim     )=>{const r=objRec(o,lim);readObj(o,r.p);r.pf=objFlags(o);r.bt=BT;r.lim=lim;});
 eachRotor(s,(h     )=>{const r=rotRec(h);readRotor(s,h,r.p);r.ps=h.state;r.bt=BT;});
 /* A round made between steps (the player's) is first seen here, still at the muzzle. */
 const R=s.projectiles;if(R)for(let i=0;i<R.length;i++)OLD.add(R[i]);
 seen(R);
}
function after(s     ){
 if(!on||!s||s!==SIM)return;
 AT=s.tick;
 const U=s.units,n=U.length;
 if(n>CAP)grow(n);
 for(let i=0;i<n;i++){
  const u=U[i];CREF[i]=u;
  CX[i]=num(u.x);CY[i]=num(u.y);CA[i]=num(u.angle);CH[i]=num(u.head);CT[i]=num(u._travel);CF[i]=manFlags(u);
 }
 eachObject(s,(o     ,lim     )=>{const r=objRec(o,lim);readObj(o,r.c);r.cf=objFlags(o);r.at=AT;r.lim=lim;});
 eachRotor(s,(h     )=>{const r=rotRec(h);readRotor(s,h,r.c);r.cs=h.state;r.at=AT;});
 /* A round new in the step: where it was before its move in it, or where it was made if it has not moved yet. */
 seen(s.projectiles);
}
/* Once a frame, before drawing: how far between the last two steps this frame is. */
function frame(s     ,alpha     ,h     ){
 FRAME++;
 ALPHA=alpha>0?alpha<1?alpha:1:0;H=h||1/60;
 VALID=on&&!!s&&s===SIM&&s.tick===AT&&BT===AT-1;
 TIME=s?VALID?s.time-(1-ALPHA)*H:s.time:0;
 HELD=0;
}
/* (From life 7.336) The battle as its latest step left it, for a drawing that keeps something from step to step and
   draws between the two itself (pose-carry.ts, a man's whole pose): while held, every question below is answered
   with the thing as it stands and the battle's own time, as if the picture were of the step. Counted, so a hold
   inside a hold is one. */
let HELD=0,HV=false,HT=0;
function hold(v     ){
 if(v){if(HELD++===0){HV=VALID;HT=TIME;if(VALID){VALID=false;TIME=SIM.time;}}}
 else if(HELD>0&&--HELD===0){VALID=HV;TIME=HT;}
}

/* ---- the drawing's side ----------------------------------------------------------------------------------- */
/* A man's verdict for this frame, from what was kept: bit 1 his turning may be drawn between the steps,
   bit 2 his position may. */
function manOk(i     ,u     ){
 if(VF[i]===FRAME)return VB[i];
 let b=0;
 if(PREF[i]===u&&CREF[i]===u&&PF[i]===CF[i]){
  b=1;
  const dx     =CX[i]-PX[i],dy     =CY[i]-PY[i];
  if(dx*dx+dy*dy<=LIMIT.man*LIMIT.man)b|=2;
 }
 VF[i]=FRAME;VB[i]=b;return b;
}
function isMan(o     ){const i=o.id;return typeof i==='number'&&i<CAP&&PREF[i]===o;}
function objOk(o     ){
 const r=OBJ.get(o);if(!r)return null;
 if(r.vf===FRAME)return r.vb?r:null;
 let b=0;
 if(r.bt===BT&&r.at===AT&&r.pf===r.cf){
  b=1;
  const dx=r.c[0]-r.p[0],dy=r.c[1]-r.p[1],dz=Number.isFinite(r.c[2]+r.p[2])?r.c[2]-r.p[2]:0;
  if(dx*dx+dy*dy+dz*dz<=r.lim*r.lim)b|=2;
 }
 r.vf=FRAME;r.vb=b;return b?r:null;
}
/* Position: x and y together, and only if neither has been touched since the step. */
function posMan(o     ,k     ){
 const i=o.id;
 if(!(manOk(i,o)&2)||o.x!==CX[i]||o.y!==CY[i])return null;
 return k?PY[i]+(CY[i]-PY[i])*ALPHA:PX[i]+(CX[i]-PX[i])*ALPHA;
}
function posObj(o     ,k     ){
 const r=objOk(o);if(!r||!(r.vb&2)||o.x!==r.c[0]||o.y!==r.c[1])return null;
 return lerp(r.p[k],r.c[k],ALPHA);
}
function x(o     ){
 if(!VALID||ALPHA>=1||!o)return o&&o.x;
 const v=isMan(o)?posMan(o,0):posObj(o,0);
 return v==null?o.x:v;
}
function y(o     ){
 if(!VALID||ALPHA>=1||!o)return o&&o.y;
 const v=isMan(o)?posMan(o,1):posObj(o,1);
 return v==null?o.y:v;
}
function z(o     ){
 if(!VALID||ALPHA>=1||!o||isMan(o))return o&&o.z;
 const r=objOk(o);if(!r||!(r.vb&2)||o.z!==r.c[2]||!Number.isFinite(r.p[2]))return o.z;
 return lerp(r.p[2],r.c[2],ALPHA);
}
/* An angle kept in `P`/`C` (men) or slot `k` (everything else), short way round, unless it snapped. */
function angMan(o     ,live     ,P     ,C     ){
 const i=o.id;
 if(!(manOk(i,o)&1)||live!==C[i]||!Number.isFinite(P[i]))return live;
 const d=wrap(C[i]-P[i]);
 return Math.abs(d)>SNAP?live:C[i]-d*(1-ALPHA);
}
function angObj(o     ,live     ,k     ){
 const r=objOk(o);if(!r||live!==r.c[k]||!Number.isFinite(r.p[k]))return live;
 const d=wrap(r.c[k]-r.p[k]);
 return Math.abs(d)>SNAP?live:r.c[k]-d*(1-ALPHA);
}
/* The trunk (a man) or the hull (a vehicle): what `o.angle` says, between the steps. */
function angle(o     ){
 if(!o)return undefined;
 const live=o.angle;
 if(!VALID||ALPHA>=1||typeof live!=='number')return live;
 return isMan(o)?angMan(o,live,PA,CA):angObj(o,live,3);
}
function head(u     ){
 if(!u)return undefined;
 const live=u.head;
 if(!VALID||ALPHA>=1||typeof live!=='number'||!isMan(u))return live;
 return angMan(u,live,PH,CH);
}
function travel(u     ){
 if(!u)return undefined;
 const live=u._travel;
 if(!VALID||ALPHA>=1||typeof live!=='number'||!isMan(u))return live;
 return angMan(u,live,PT,CT);
}
function turret(v     ){
 if(!v)return undefined;
 const live=v.turretAngle;
 if(!VALID||ALPHA>=1||typeof live!=='number')return live;
 return angObj(v,live,4);
}
function heading(d     ){
 if(!d)return undefined;
 const live=d.heading;
 if(!VALID||ALPHA>=1||typeof live!=='number')return live;
 return angObj(d,live,5);
}
/* {x,y} where it is drawn, for overlays: a new object each call, so two can be held at once. */
function at(o     ){return{x:x(o),y:y(o)};}
/* A round: where its head is at the drawn moment, where the tracer's tail is (one step's flight behind, never
   behind where it was fired from: along the line of flight, a tail that would be is put at that point), and
   whether it was fired in the latest step (its tail is then the drawn muzzle, if the caller has one). Fills `out`. */
function round(p     ,out     ){
 out.fresh=false;
 if(!VALID||ALPHA>=1){out.hx=p.x;out.hy=p.y;out.hz=p.z;out.tx=p.px;out.ty=p.py;out.tz=p.pz;out.fresh=!OLD.has(p);return out;}
 const dx=p.x-p.px,dy=p.y-p.py,dz=p.z-p.pz,a=ALPHA;
 out.hx=p.px+dx*a;out.hy=p.py+dy*a;out.hz=p.pz+dz*a;
 out.fresh=!OLD.has(p);
 if(out.fresh){out.tx=p.px;out.ty=p.py;out.tz=p.pz;}
 else{
  out.tx=out.hx-dx;out.ty=out.hy-dy;out.tz=out.hz-dz;
  const o=ORIGIN.get(p);
  if(o!==undefined&&(out.tx-o[0])*dx+(out.ty-o[1])*dy+(out.tz-o[2])*dz<0){out.tx=o[0];out.ty=o[1];out.tz=o[2];}
 }
 return out;
}
/* An aircraft of parts at the moment drawn, into `out`: x, y, base, angle, pitch, roll, rotorPhase, tailPhase, speed,
   state, and `tween` (drawn between the steps, or as the latest step left it). The heading the short way round; the
   rotors' phases the way they turn, the forward difference a full turn round, since a step takes the main rotor 19
   degrees and the tail rotor 112, and the short way round would run a tail rotor backwards. Never across a change of
   state, a move since the step, or a jump further than an aircraft flies in one. */
function rotor(h     ,out     ){
 const r=ROT.get(h),a=ALPHA;
 let ok=!!r&&VALID&&a<1&&r.bt===BT&&r.at===AT&&r.ps===r.cs&&r.cs===h.state&&h.x===r.c[0]&&h.y===r.c[1];
 if(ok){const dx=r.c[0]-r.p[0],dy=r.c[1]-r.p[1],dz=r.c[2]-r.p[2];ok=dx*dx+dy*dy+dz*dz<=LIMIT.air*LIMIT.air;}
 out.state=h.state;out.tween=ok;
 if(!ok){
  out.x=h.x;out.y=h.y;out.base=r&&r.at===AT&&h.x===r.c[0]&&h.y===r.c[1]?r.c[2]:SIM&&SIM.rotorBase?SIM.rotorBase(h):h.h||0;
  out.angle=h.angle;out.pitch=h.pitch||0;out.roll=h.roll||0;out.rotorPhase=h.rotorPhase||0;out.tailPhase=h.tailPhase||0;out.speed=h.speed||0;
  out.leg=r&&r.at===AT&&h.x===r.c[0]&&h.y===r.c[1]?r.c[9]:legOf(h);
  out.rolled=r&&r.at===AT&&h.x===r.c[0]&&h.y===r.c[1]?r.c[10]:rolledOf(h);
  return out;
 }
 const P=r.p,C=r.c,fwd=(p     ,c     )=>p+((c-p)%TAU+TAU)%TAU*a;
 out.x=lerp(P[0],C[0],a);out.y=lerp(P[1],C[1],a);out.base=lerp(P[2],C[2],a);
 out.angle=lerpAngle(P[3],C[3],a);out.pitch=lerp(P[4],C[4],a);out.roll=lerp(P[5],C[5],a);
 out.rotorPhase=fwd(P[6],C[6]);out.tailPhase=fwd(P[7],C[7]);out.speed=lerp(P[8],C[8],a);out.leg=lerp(P[9],C[9],a);out.rolled=lerp(P[10],C[10],a);
 return out;
}

/* ---- the frame's budget for stepping (game.js) --------------------------------------------------------------

   A battle the machine cannot step in real time used to be stepped as far as the clock said it should be, up to
   ten steps a frame: at fifty milliseconds a step that was two or three steps between pictures, so the picture
   froze for a tenth of a second and then jumped three steps, and fell further behind. Now stepping has a budget
   of wall time in each frame: one step is always taken when one is due, another only if it fits, and whatever
   the clock still owes after that is let go. Slower than real time, the battle runs in even slow motion, a
   step or so a picture, instead of in lurches. Every step is the same fixed `h`, in the same order, so the
   battle is the one it would have been; only how much of it is drawn per second changes.

   `step()` runs one step; `clock()` is milliseconds. Returns the steps taken, the time left over (never more
   than one step, so the drawing's alpha stays in 0..1), and the debt let go. A step that answers false had none to
   take (a battle fought on its own thread whose next step has not come yet: ghost-thread.ts): the clock keeps what it
   is owed for the next frame, up to one step, as for a step that did not fit. */
function runSteps(acc     ,h     ,budgetMs     ,maxSteps     ,clock     ,step     ){
 const t0=clock();let n=0;
 while(acc>=h&&n<maxSteps){
  if(n>0&&(clock()-t0)*(n+1)/n>budgetMs)break;      // the next step, at the mean so far, would overrun
  if(step()===false)break;
  acc-=h;n++;
 }
 let dropped=0;
 if(acc>h){dropped=acc-h;acc=h;}
 return{n,acc,dropped,ms:clock()-t0};
}

/* ---- a head turning (pov-control.js watch, gl-world.js povUnitEye) ------------------------------------------

   A camera on a man's head that turned as a first-order lag reached 783-939 degrees a second, at full speed
   from the first frame (recorded heads replayed; UPDATE-ENGINE-60.md). A head does not: active head turns peak at
   about 600 degrees a second (voluntary 420-805; Laurutis & Robinson 1986,
   https://pmc.ncbi.nlm.nih.gov/articles/PMC1182533), and a pointing movement's speed rises from nothing and
   falls back to nothing in a bell (Flash & Hogan 1985, https://www.jneurosci.org/content/5/7/1688).

   So the head goes in two stages, each a critically damped spring solved exactly over a 1/240 s piece: where
   it means to look (`r`) chases the target no faster than 600 degrees a second, and the head (`x`) chases
   that. One spring alone starts at its hardest — a 90 degree turn was already doing 115 degrees a second
   in the first sixtieth — where two in a row start from rest and stop into rest. With w 30 a 90 degree turn
   peaks at about 510 degrees a second 130 ms in and is 95% done in 300 ms; 10 degrees is done in 270 ms;
   170 degrees is held at the cap for a moment; nothing overshoots. It follows a steady turn about 0.12 s
   behind. `s` is {x,v,r,rv}; `headInit(a)` makes one at rest at `a`. */
const HEAD={w:30,vmax:600*PI/180};
function headInit(a     ){return{x:a,v:0,r:a,rv:0};}
function headStep(s     ,target     ,dt     ,o     ){
 o=o||HEAD;
 if(!(dt>0)||!Number.isFinite(target))return s.x;
 const n=Math.min(64,Math.max(1,Math.ceil(dt*240))),h=dt/n,w=o.w,vmax=o.vmax,ex=Math.exp(-w*h);
 for(let i=0;i<n;i++){
  const r0=s.r;
  let e=s.r-target,c=s.rv+w*e,r=target+(e+c*h)*ex,rv=(s.rv-w*c*h)*ex;
  if(r-r0>vmax*h){r=r0+vmax*h;rv=vmax;}else if(r0-r>vmax*h){r=r0-vmax*h;rv=-vmax;}
  s.r=r;s.rv=rv;
  e=s.x-r;c=s.v+w*e;s.x=r+(e+c*h)*ex;s.v=(s.v-w*c*h)*ex;
 }
 if(!Number.isFinite(s.x+s.v+s.r+s.rv)){s.x=s.r=target;s.v=s.rv=0;}
 return s.x;
}
/* The same for a bearing: the short way round to it, and kept within a turn of zero so that a man who turns
   round and round does not wind the numbers up. Returns the bearing, in -π..π. */
function headTurn(s     ,bearing     ,dt     ,o     ){
 headStep(s,s.r+wrap(bearing-s.r),dt,o);
 if(s.x>TAU*2||s.x<-TAU*2){const k=Math.round(s.x/TAU)*TAU;s.x-=k;s.r-=k;}
 return wrap(s.x);
}

/* ---- the drawn legs' heading (gl-world.js poseLiving) --------------------------------------------------------

   The legs went where the last step's displacement pointed, through hard thresholds on how far that was off the
   trunk: within 1.1 radians the legs took it, past 2.2 they turned back to the trunk with the stride reversed,
   between them trunk ± 0.6 — so a man drifting round the 1.1 line flicked his legs 29 degrees and back, and in
   0.65-0.9% of man-steps they jumped more than 30 degrees (UPDATE-ENGINE-60.md). Now the direction is that of his
   drawn velocity, filtered (tau 0.08 s); off the trunk it maps continuously — the travel itself up to 0.9 rad,
   then easing back to the trunk at 2.35, where walking backwards takes over — the backwards call has a
   hysteresis band (on past 2.35, off under 1.95) so a man on the line does not flicker between the two, and the
   legs' yaw itself follows on a critically damped spring (w 22/s). `m` holds the state: lvx, lvy (filtered
   velocity), legs (yaw), lvl (its rate), back, ltr (last travel). Returns {yaw, flipped}: `flipped` is true
   on the frame he changes between forwards and backwards, so the stride's phase can be carried over.
   (Square hips 7.398) His legs turn toward the way he goes by no more than LEGS.twist, 0.13 rad: the most the recorded
   men's hips turned against their chests, 24 degrees over every frame of theirs with a step in it, less the 16 that a
   man's own stride turns them walking straight on. Going off the way his chest faces, the recorded men keep their hips
   with it (the median within 4 degrees, whatever the angle) and step across or sideways (stepDirOf; ragdoll.ts ACROSS;
   moves.ts asks for such steps in the legs' frame); LEGS.fwd, 0.9, turned his hips 52 degrees under a chest held where
   it was, and swung them round under it as his way wandered. `most`, where given, is the turn allowed in place of it
   (gl-world.ts gives LEGS.fwd on skis and snowshoes, which go the way they point). `cover`, given for a man drawn from
   the recording, is how far off his legs it can step him: past LEGS.twist his legs turn toward his way as far as keeps it
   within `cover`, and never further than LEGS.fwd allowed (eased back as before). The recording has few steps across
   (nine in ten of its steps forward of sideways go within 20 degrees of the way the hips face; walk.bin), and a step it
   does not have is drawn with his feet crossed: the playback holds the foot that is down where it was put and lands the
   other where a straight step would. 0.25 rad, 14 degrees: the widest that drew no crossed feet with his chest held 30
   to 60 degrees off his way, walking and running (0.3 crossed them in one picture in twelve walking, 0.35 in one in
   five). LEGS.square false is the drawing as it was.
   (Steps across 7.401) `far`: past what the recorded steps can take him, the gait steps him (farStep, below). */
const LEGS={tau:.08,moveSpeed:.15,fwd:.9,back:2.35,unback:1.95,w:22,square:true,twist:.13,cover:.25,
 far:{on:true,lo:.667,hi:2.79,gap:.14,dwell:.35}};
function legsStep(m     ,vx     ,vy     ,trunk     ,moving     ,dt     ,most         ,cover         ){
 if(m.legs==null){m.legs=trunk;m.lvl=0;m.lvx=0;m.lvy=0;m.back=false;m.ltr=trunk;}
 if(dt>0){const k=1-Math.exp(-dt/LEGS.tau);m.lvx+=(vx-m.lvx)*k;m.lvy+=(vy-m.lvy)*k;}
 const sp=Math.hypot(m.lvx,m.lvy);
 let want=trunk,flipped=false;
 if(moving&&sp>LEGS.moveSpeed){
  const tr=Math.atan2(m.lvy,m.lvx);m.ltr=tr;
  const off=wrap(tr-trunk),a=Math.abs(off);
  const back=m.back?a>LEGS.unback:a>LEGS.back;
  if(back!==m.back){m.back=back;flipped=true;}
  if(!back){
   const fw=most!=null?most:LEGS.square?LEGS.twist:LEGS.fwd;
   let f=a<=fw?a:fw*Math.max(0,(LEGS.back-a)/(LEGS.back-fw));
   if(cover!=null&&a-cover>f)f=Math.min(a-cover,LEGS.fwd*Math.max(0,(LEGS.back-a)/(LEGS.back-LEGS.fwd)));
   want=trunk+Math.sign(off)*f;
  }
 }else if(m.back){m.back=false;flipped=true;}
 /* Critically damped, solved exactly for the step (gl-world.js settle), on the short way round. */
 if(dt>0){
  const tgt=m.legs+wrap(want-m.legs),w=LEGS.w,e0=m.legs-tgt,v0=m.lvl,ex=Math.exp(-w*dt),c=v0+w*e0;
  m.legs=wrap(tgt+(e0+c*dt)*ex);m.lvl=(v0-w*c*dt)*ex;
 }
 return{yaw:m.legs,flipped};
}
/* (Square hips 7.398) The way he steps, in his legs' frame: his drawn velocity as legsStep filters it, turned into the
   frame of legs at `yaw`, as [forward, to his left] (ragdoll.ts's figure, whose left is (sin, -cos) of his heading), a
   unit vector written into `out`. Backwards too, as it is: a step back is a step along the way he goes, the stride run
   forwards (turning it round as he changed to going backwards would throw each foot to the other side of his hip).
   Null below LEGS.moveSpeed, where the way he goes is too uncertain to step along. */
function stepDirOf(m     ,yaw        ,out          ){
 const vx=m.lvx||0,vy=m.lvy||0,v=Math.hypot(vx,vy);
 if(!(v>LEGS.moveSpeed))return null;
 const c=Math.cos(yaw),s=Math.sin(yaw);
 out[0]=(vx*c+vy*s)/v;out[1]=(vx*s-vy*c)/v;
 return out;
}

/* (Steps across 7.401) Whether his way goes further across his chest than the recorded steps can take him, so that the
   gait steps him (gl-world.ts movesOf does not ask the recording). Going ahead of his chest, the recording reaches as far
   as his hips may turn under it and its steps go off his hips: 23.9 degrees (the most a recorded pelvis turns off its
   chest, every walk.bin row with a step in it) and LEGS.cover's 14.3, 0.667 rad (38.2 degrees). Further, it turned his
   hips past what any recorded man's turn to follow his way (46 degrees at 60 off), and from 70 off it lands a step
   ahead of his hips that crosses his feet in a third of pictures. Going back past his chest, its backward steps reach
   20 degrees either side of straight back, 2.79 rad (160 degrees: none crossed walking, one picture in twenty running;
   at 155, one in four and one in five). Between, the gait keeps his hips within a few degrees of his chest and never
   crosses his feet. Read off the way legsStep filters (m.lvx, m.lvy), and held: he goes back to the recording only when
   his way comes `gap` (8 degrees) back inside what it reaches, so that a way wandering about an edge does not hand him
   to and fro. Nor does he change again before he has stepped one way `dwell` s, as long as a leg takes to swing through a
   step at the quickest (ragdoll.ts HOLD.swing): without it, half his turns with the gait in a battle lasted under half a
   second (seed 23), the shortest two pictures, his way swinging past an edge and back at a corner of his route or a quick
   turn of his chest, and nobody changes how he steps for less than a step. Going to the gait he does not wait for his way
   to stay over the edge: a chest turning at a man's quickest goes from 38 to past 100 degrees in that time, and the
   recording crossed his feet on the way (a third of the gait's runners' first half second had them crossed, waiting).
   Coming back he waits until his way has been inside `dwell` s, so a way that only touched the edge keeps him with the
   gait. Below LEGS.moveSpeed his way is too uncertain to read, and he stays as he was. m.far, m.farT (how long his way
   has been over the edge), m.farS (how long since he last changed), m.farAt. LEGS.far.on false, with ragdoll.ts
   HANDOVER.on false and HOLD.steer 0, is the drawing as it was: no hand-over for his way, and the recording and the
   hold start as they did (gl-world.ts movesOf's feet, the hold's H.rd). */
function farStep(m     ,trunk        ,now        ){
 const F=LEGS.far;
 if(!F.on){m.far=false;return false;}
 const dt=m.farAt!=null&&now>m.farAt?Math.min(.25,now-m.farAt):0;m.farAt=now;
 m.farS=(m.farS==null?1e9:m.farS)+dt;
 const vx=m.lvx||0,vy=m.lvy||0;
 if(Math.hypot(vx,vy)>LEGS.moveSpeed){
  const a=Math.abs(wrap(Math.atan2(vy,vx)-trunk));
  const over=m.far?a<F.lo-F.gap||a>F.hi+F.gap:a>F.lo&&a<F.hi;
  m.farT=over?(m.farT||0)+dt:0;
  if(over&&m.farS>=F.dwell&&(!m.far||m.farT>=F.dwell)){m.far=!m.far;m.farT=0;m.farS=0;}
 }
 return !!m.far;
}

const API={
 before,after,frame,hold,
 get alpha(){return VALID?ALPHA:1;},get time(){return TIME;},get valid(){return VALID;},get step(){return H;},get frameNo(){return FRAME;},
 get on(){return on;},set on(v){on=!!v;if(!on){VALID=false;SIM=null;}},
 x,y,z,angle,head,travel,turret,heading,at,round,rotor,
 wrap,lerp,lerpAngle,runSteps,headInit,headStep,headTurn,legsStep,stepDirOf,farStep,
 LIMIT,SNAP,HEAD,LEGS
};
if(typeof module!=='undefined'&&module.exports)module.exports=API;
else root.CinderTween=API;
})(typeof window!=='undefined'?window:globalThis);
