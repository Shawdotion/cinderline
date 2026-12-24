/* GENERATED from src/body.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Weight 6.1 — a load slot, kept by the frame (PLAN-61 Appendix A) so that index.html need not change again.
   Owner: Motor (W2, stages B1-B3).
   The man's upper body and weapon (u.motor): plans, the hold, the trigger, recoil from the weapon's frame, bodyImpulse, placeMotor.

   MELEE M1a (melee.md §4.2, §4.3, §15.3 B1, §15.12; MELEE-M1A-REVISED.md item 1): the Motor has not landed, so B fills
   this slot with 61-body §11's subset, here, not in a melee file, so the Motor adopts it in place. Owner in M1: B.

   THE BODY THAT FIGHTS. No canned motion: every strike, thrust, parry, grab, shove and recovery is a trajectory worked
   out for this man, now, from his own body (S.bodyOf: arm length, mass, grip strength), the object's mass, point of
   balance and moment of inertia about the grip (melee-arms.js phys), his footing (men-balance.js), his fatigue, his
   fear and his skill. Three things decide a blow, and none is a dice roll:
   - the PHYSICS. A swing is a rotation about the shoulder chain, the torque falling with speed on Hill's line
     τ(ω) = τ0·(1 − ω/ω0), against his arms' own moving inertia plus the object's about the pivot; and the wrists must
     turn the object too, giving at most τ_W. That wrist limit is what makes a heavy, far-weighted object slow to arrive
     and slow to stop (the claymore against the katana against the knife) with nothing tuned to make it so. τ0 232 N·m
     and ω0 20.5 rad/s were fitted to five measured strikes (Sprenger et al. 2016; Siegenthaler et al. 2018) for a
     middling man (design-work/melee/results.txt E1); he brings his own: τ0 by his grip strength, his arms' inertia by
     his mass and arm length. A thrust drives the hand along its line, force on its own force-velocity line, moving the
     object, his arm and, in a lunge, a share of his body. Braking is eccentric work, stronger than concentric (EST 1.3×):
     a heavy object carries on past its target and must be stopped and brought back by the same arms.
   - the PATH. Minimum jerk (Flash & Hogan 1985): each phase is a quintic from where the joint is, moving as it is, to
     where it is going; the strike phase arrives at its target at the speed the physics gives (a quintic with an end
     velocity), so the drawn blow and the struck blow are one.
   - the MAN. Skill buys a shorter premotor time, an economical path (a smaller wind-up, so less to read), a smaller
     endpoint error and a truer edge; never strength his body does not have. Fear spoils fine control first: the
     endpoint error grows with speed (signal-dependent noise: Harris & Wolpert 1998; Meyer et al. 1988), the edge wanders,
     the wind-up grows (the panicked man flails) and the start is late; gross force is kept (adrenaline).

   THE CONTRACT (what C, M and P build against):

   S.Plan(x0, v0, a0, x1, T[, v1, a1])   a minimum-jerk quintic for one channel (rad or m), from position, velocity and
                               acceleration to x1 after T s, at rest unless v1 and a1 are given (a strike arriving
                               moving). plan.at(t) -> {x, v, a} at t s after its start (held at x1, moving on at v1,
                               after T). Pure arithmetic.
   S.bodyChannels              the registry: register(name, {tauMax, inertia}), get(name), names(). Registered here:
                               thrust, roll, shoulder, elbow (the standard man's limits; each man's come from his body).
                               In M1a a man's arms run one plan at a time, so the torque budget is shared by
                               construction: a new intent starts where his arms are and waits for what they carry to be
                               braked (the Motor, when it lands, splits it across channels in place).
   P.bodyIntent(u, kind, args) -> plan | null
                               kind 'strike' {obj, tech ('cut'|'thrust'|'swing'|'punch'|'butt'|'stamp'), target {x,y,z}
                               (world; z above his ground, else by part), part, line ('diag'|'down'|'flat'|'up'), side,
                               lunge, arc (rad of clear chamber: the arc check's answer), chamber (a wind-up he chooses,
                               rad), skill, fear (overrides; the duel yard)}; 'parry' {obj, line | target}; 'grab' {other,
                               part}; 'frame' {other}; 'shove' {other}; 'brace'; 'recover'. obj: an S.meleeObjects key, a
                               record with phys, or null (his hands). Every one starts from where his arms are and how they
                               are moving now, so a new intent in the middle of a heavy swing waits for the swing to be
                               braked (commitment emerges). Under S.menBalanceModel (null while it is off).
                               plan = {kind, tech, t0 (absolute: his movement starts, after his premotor time), T (s from
                               t0 to contact), tContact (absolute: the striking point arrives), tEnd (absolute: back at
                               guard), v (m/s at contact), me (kg effective at the striking point), E (J, ½·me·v²), path
                               (m the striking point travels to contact), chamber (rad of wind-up), reach (m), short (m
                               the striking point falls short of the target; 0 when it reaches), lat (s), cue (absolute:
                               when the intent can first be read), telegraph (s from cue to the strike phase), err (m sd at
                               the endpoint), miss {across, up, along} (m, his own dice: where this blow lands off the
                               aim), edgeErr (rad), recover (s from contact to guard), J (N·s, a shove), overreach {x,y}
                               (N·s into his own balance if a lunge or shove meets nothing), side, obj, hands}.
                               null: he cannot (no balance to strike from, no room for the arc, both hands held).
   P.bodyImpulse(u, channel, J, at)
                               'com' (J {x,y} N·s at his centre of mass) or a joint of S.cqcJoints (J {x,y,z} at that
                               segment: a blow, a shove, a grip's pull); at = the absolute time inside the step. A blow
                               high on the body tips him more than one at his hips (the inverted pendulum about his
                               ankles). zbody.js keeps the infected's 'com'; men's go to men-balance.js (P.manImpulse).
   P.bodyPointAt(u, t[, along]) -> {p:[x,y,z], v:[x,y,z], phase} | null   the striking point (the object's hit point, or
                               the fist; or the point `along` m from his hands) in world metres and m/s at absolute time
                               t: what melee-contact.js meets at an event's time.
   P.bodyState(u) -> the plan he is on, or null.
   P.bodyActive(u)             he has something to show (men-balance.js: a stagger, a fall); P.bodyExport() writes u.cqc
                               for every such man (men-balance.js's step-end hook calls it, after the balance).
   u.cqc (written at each step's end while he has a plan, a hit or a disturbed balance, and S.meleeModel is on; deleted a
   second after; drawing reads, never writes):
     {t, tech, phase ('chamber'|'strike'|'contact'|'recover'|'hold'|'fall'|'getup'), s (0..1 through it), side, aim,
      guard, J, J0 (Float32Array(3·16): joints now and at the last export, in his frame: origin on the ground under the
      pelvis, x along u.angle, y to his left, z up), obj {key, grip, tip} | null, grips [{joint, other, otherJoint}],
      hit {joint, J, at} | null, wounds [{joint, kind, at}], strike {p, v} | null (world, the striking point now)}
   S.cqcJoints                 the joint names, in the order of J. */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S}=root.CinderSim,P=S.prototype;
const DM=()=>root.CinderDMath;
const clamp=(x     ,a     ,b     )=>x<a?a:x>b?b:x;

class Plan{                                                                                                                                                        
 constructor(x0     ,v0     ,a0     ,x1     ,T     ,v1      ,a1      ){
  this.x0=x0;this.x1=x1;this.T=T>0?T:1e-6;this.v1=v1||0;
  const t=this.T,d=x1-x0,v=v0*t,a=a0*t*t,V=(v1||0)*t,A=(a1||0)*t*t;
  this.c1=v;this.c2=a/2;
  this.c3=10*d-6*v-4*V-1.5*a+.5*A;this.c4=-15*d+8*v+7*V+1.5*a-A;this.c5=6*d-3*v-3*V-.5*a+.5*A;
 }
 at(t     ){
  if(!(t<this.T))return{x:this.x1+this.v1*(t-this.T),v:this.v1,a:0};
  const T=this.T,s=t>0?t/T:0;
  const x=this.x0+s*(this.c1+s*(this.c2+s*(this.c3+s*(this.c4+s*this.c5))));
  const v=(this.c1+s*(2*this.c2+s*(3*this.c3+s*(4*this.c4+s*5*this.c5))))/T;
  const a=(2*this.c2+s*(6*this.c3+s*(12*this.c4+s*20*this.c5)))/(T*T);
  return{x,v,a};
 }
}
S.Plan=Plan;

if(!S.bodyChannels){
 const reg=new Map();
 S.bodyChannels={
  register(name     ,spec     ){reg.set(name,{name,tauMax:+(spec&&spec.tauMax)||0,inertia:+(spec&&spec.inertia)||0});return reg.get(name);},
  get(name     ){return reg.get(name)||null;},
  names(){return[...reg.keys()];}
 };
}
if(!S.cqcJoints)S.cqcJoints=['pelvis','chest','neck','head','lSh','lEl','lWr','rSh','rEl','rWr','lHip','lKn','lAn','rHip','rKn','rAn'];
const JN=S.cqcJoints,JI     ={};JN.forEach((n     ,i     )=>JI[n]=i);

/* ---- the numbers (S.bodyMotor; EST unless cited) ---------------------------------------------------------------- */
const BM     =S.bodyMotor={
 /* A swing (§4.3). tau0/w0 fitted (above); rg the grip's radius from the shoulder chain's pivot, Ib2/Ib1 the arms' and
    trunk's own moving inertia (two hands, one), kappa the share of it behind the blow at contact, tauW the wrists
    (two hands a hand's breadth apart about 50 N·m, one hand 25: EST), one: a one-handed swing's share of the torque.
    theta: the full arc to contact of a swing, a knife's slash and a butt stroke (rad). ecc: eccentric over concentric
    torque (braking; EST 1.3, the literature's 1.2-1.8). back: the return's top speed over w0 (not all-out). */
 swing:{tau0:232,w0:20.5,rg:.45,Ib2:.55,Ib1:.30,kappa:.35,one:.6,tauW2:50,tauW1:25,ecc:1.3,back:.6,wind:.5,
  theta:{swing:2.4,cut:1.3,butt:1.6},cutIb:.5},
 /* A thrust: F0 N and v0 m/s for a middling man (proto.cjs: 330 + 260·strength, 8 + 4.5·speed at .5; a punch so reaches
    7.3 m/s in about 105 ms over 0.5 m, as a middling man does: Walilko's boxers 9.1). armMass: one arm's share of his
    mass (Winter 2009: .028 + .016 + .006). armShare .75 of it moves; two hands 1.6×; a lunge puts .12 of his body
    behind it and reaches .35 m further (scaled by his legs). two: two hands push 1.7× one. */
 thrust:{F0:460,v0:10.25,armMass:.05,armShare:.75,couple:[.4,.85],two:1.6,twoF:1.7,lunge:.35,lungeShare:.12,guard:.42,
  knuckles:.6,     // of his hand's length: a fist's striking point before his wrist (the figure draws the hand so far)
  /* (Cold steel 7.392) run: m, the least a thrust is driven (the hand from its guard); back: of his arm, the most his hand
     is drawn back along the line for a point too long for one this close, and chest: of his arm before his middle, no
     nearer than that (the hilt at his breastbone; both EST); jam: m, the least run of a point that is still a thrust
     (EST): less, and it starts in him, no blow */
  run:.12,back:.25,chest:.25,jam:.04},
 /* (Cold steel 7.392) what he holds while his hands push a man off, hold him off or take hold of him: up and back past his
    own shoulder, clear of the one he has his hands on (his frame: forward, to his own side, up; EST). It was held along
    the push, and a shoving swordsman's blade stood 0.8 m out of the back of the walker he pushed. */
 clear:[-.3,.25,.92],
 /* (Cold steel 7.392) he bends to strike what is low (one on the ground): his trunk pitched forward from the hips, up to
    max (rad), his knees giving knee of his hips' height at the most (EST), only as far as brings what he strikes with
    to it (margin m inside his reach), for an aim below his hips; down: s, the least time he takes to bend (EST). A blow at a
    head on the ground was laid from his standing shoulders: the drawn arc stopped 0.2-0.3 m above the head it struck.
    Bent as far as he goes and still short, he sinks on his heels (squat: the most his hips go down, of their height, EST).
    The bend takes its own time before the blow lands: his trunk turned at up to w rad/s, a rad/s/s, his hips lowered at
    up to vz m/s, az m/s/s (EST: a quick bob to the ground about 0.4 s). It was squeezed into the blow's own 0.1 s, which
    his solid body (flesh-men.ts) could not follow: the drawn knife came 20-35 cm short of where the battle had it land. */
 stoop:{max:1.05,knee:.25,squat:.45,margin:.04,down:.25,w:5,a:40,vz:1.2,az:10},
 /* A stamp or a kick: the leg's push (knee extension: S.bodyOf strength.knee over the standard man's), EST. */
 stamp:{F0:1100,v0:6,legShare:.16,D:.45},
 /* A two-hand shove (§4.9): arms and legs behind it, capped by what his feet can hold on this ground (μ·M·g: on dry
    ground 500-680 N, as CCOHS's braced push), held for push s. */
 shove:{share:.3,D:.35,push:.2},
 /* Reaching, parrying, framing: hand moves inside the arm's limits (EST: fast reaches peak at 2-5 m/s). */
 reach:{vmax:4.5,amax:45,close:.1},
 /* A parry between men (M1b, under S.meleeMenModel): a short ballistic move of the hands, not a reach: peak speeds as a
    punch's (4-7 m/s; a cross covers 0.5 m in about 0.22 s, Piorkowski 2011) and accelerations of 100-200 m/s² (EST), by
    his skill (x .7 for a man who never fought to x 1.2 for an expert); what he holds still slows it by its inertia. */
 parry:{vmax:6,amax:140,skill:[.7,1.2]},
 /* The man (EST): premotor time (61-body §2.5: .20 − .10·skill + .06·fear); the wind-up's size (economy); endpoint sd
    = k·mean speed; the edge's sd at contact; readable pre-movement in the untrained (shoulder, breath, eyes). */
 rt:{base:.20,skill:.10,fear:.06},
 econ:{base:1.15,skill:.35,fear:.25},
 err:{base:.012,skill:.008,fear:.8},
 edge:{base:.35,skill:.28,fear:.6},
 pre:.15,
 guard:.9,                           // rad: the guard's angle back toward the chamber
 lag:1.1,                            // rad: the wrist cocked in the chamber
 std:{arm:.77,mass:80},              // the standard man (physique.js: .44 × 1.75 m of arm)
 stance:{square:.92,fighting:1,braced:1},
 posture:{stand:1,crouch:.8,prone:.45},
 partZ:{head:.93,face:.92,neck:.87,chest:.72,trunk:.65,belly:.58,groin:.5,arm:.62,hand:.5,leg:.3,knee:.28,foot:.04},
 jointZ:{head:.93,neck:.87,chest:.72,lSh:.82,rSh:.82,lEl:.63,rEl:.63,lWr:.48,rWr:.48,pelvis:.53,lHip:.53,rHip:.53,lKn:.29,rKn:.29,lAn:.04,rAn:.04},
 linger:1,                           // s u.cqc stays after it all ends
 stats:{plans:0,nulls:0,impulses:0,exports:0,into:0,drawn:0,jams:0,stoops:0,bends:0,lowFar:0}
};
S.bodyChannels.register('thrust',{tauMax:460,inertia:3.2});      // N and kg along the line, the middling man
S.bodyChannels.register('roll',{tauMax:25,inertia:.02});
S.bodyChannels.register('shoulder',{tauMax:232,inertia:.55});
S.bodyChannels.register('elbow',{tauMax:70,inertia:.08});

const ON=()=>!!(S.menBalanceModel&&S.menBalanceModel.on);
const MEN_ON=()=>!!(S.meleeMenModel&&S.meleeMenModel.on&&S.meleeModel&&S.meleeModel.on);
const POSE=()=>!!(S.meleeModel&&S.meleeModel.on);

/* ---- the object -------------------------------------------------------------------------------------------------- */
const FIST={key:null,m:0,L:0,Ig:0,pob:0,hit:0,hands:1,point:null,edge:null,grip:null};
function objOf(o     ){
 if(o==null)return FIST;
 const rec=typeof o==='string'?(S.meleeObjects&&S.meleeObjects[o]):o;
 if(!rec)return FIST;
 const ph=rec.phys||rec,m=+ph.m||((+ph.shaft||0)+(+ph.head||0));
 const L=+ph.L||0,hAt=ph.headAt!=null?+ph.headAt:L;
 const pob=ph.pob!=null?+ph.pob:m>0?(((+ph.shaft||0)*L/2+(+ph.head||0)*hAt)/m):0;
 const Ig=ph.Ig!=null?+ph.Ig:((+ph.shaft||0)*L*L/3+(+ph.head||0)*hAt*hAt);
 return{key:typeof o==='string'?o:(rec.key||null),m,L,Ig,pob,hit:ph.hit!=null?+ph.hit:L,hands:ph.hands===2?2:1,
  point:ph.point||null,edge:ph.edge||null,grip:ph.grip>=0&&ph.grip<L?+ph.grip:null};
}

/* ---- the man ----------------------------------------------------------------------------------------------------- */
function fearOf(sim     ,u     ){
 const bpm=sim.arousalBpm?sim.arousalBpm(u):0;
 return clamp(Math.max(u.suppression||0,(bpm-115)/60),0,1);       // Grossman's bands (heart.js): fine control from 115
}
function manOf(sim     ,u     ,args     ,hands     ,side     ){
 const b=sim.bodyOf?sim.bodyOf(u):S.bodyOf(u),seg=b.seg,std=BM.std;
 const armK=seg.arm/std.arm,massK=b.mass/std.mass;
 const skill=clamp(args.skill!=null?+args.skill:u.cqcSkill!=null?+u.cqcSkill:sim.meleeSkill?sim.meleeSkill(u):.5,0,1);
 const fear=clamp(args.fear!=null?+args.fear:fearOf(sim,u),0,1);
 const fat=clamp(u.fatigue||0,0,1);
 const L=u.injury&&u.injury.limbs,armHurt=L?(hands===2?(L.lArm+L.rArm)/2:side==='L'?L.lArm:L.rArm):0;
 const bal=sim.manBalance?sim.manBalance(u):null,stance=(bal&&bal.stance)||(u.mbal&&u.mbal.stance)||'square';
 const ph=u._ph!=null?u._ph:1,post=ph>=.78?'stand':ph>=.34?'crouch':'prone';
 const mu=u._lcap&&u._lcap.mu?u._lcap.mu:.8;
 const ground=clamp(mu/.6,.4,1)*(BM.stance[stance]||1)*BM.posture[post]*(bal&&bal.mode==='sway'?.85:1);
 const t=sim.talentOf?sim.talentOf(u):null,spd=t&&t.attr&&t.attr.speed!=null?t.attr.speed:.5;
 /* (Blows 7.80) a built body's arms are driven by the actuators that drive its legs: they move at its legs' top speed
    against a man's (physique.js S.bodyBuilt limbs.k), not at a man's worked from his talent, as locomotion.js drives its
    legs; and its actuators hold its joints at contact (lk: the thrust's coupling, below). melee-arms.js meleeDerive, which
    judges the blow, reads the same. */
 const lk=b.limbs&&b.limbs.k>0?b.limbs.k:0;
 const tech=(.8+.25*skill)/.925,quick=lk||.9+.2*spd;
 const str=b.strength.index*(1-.3*fat)*clamp(1-armHurt,0,1);
 const M=u._lcap&&u._lcap.mass>0?u._lcap.mass:b.mass;
 const K0=S.bodySizeModel&&S.bodySizeModel.standard&&S.bodySizeModel.standard.strength.knee;
 const knee=b.strength.knee&&!b.std&&K0?b.strength.knee/K0:1;
 return{b,seg,stature:b.stature,mass:b.mass,M,armK,massK,skill,fear,fat,stance,post,ground,mu,lk,
  tau0:BM.swing.tau0*str*ground,w0:BM.swing.w0*tech*quick,
  F0:BM.thrust.F0*str*ground,v0:BM.thrust.v0*tech*quick,
  leg:BM.stamp.F0*knee*(1-.3*fat)*clamp(mu/.6,.4,1),
  Ib2:BM.swing.Ib2*massK*armK*armK,Ib1:BM.swing.Ib1*massK*armK*armK,rg:BM.swing.rg*armK,
  armM:BM.thrust.armMass*b.mass,bal};
}

/* ---- the physics: a torque-limited swing and a force-limited thrust, from rest (1 ms steps; plain arithmetic) ---- */
function swingRun(tau0     ,w0     ,I     ,aW     ,Th     ){
 let w=0,th=0,t=0;const dt=.001;
 while(t<3){
  const f=1-w/w0,a=Math.min(tau0*(f>0?f:0)/I,aW),w1=w+a*dt,th1=th+w1*dt;
  if(th1>=Th){const k=(Th-th)/(th1-th);return{T:t+k*dt,w:w+(w1-w)*k};}
  if(a<=1e-9&&w1<=1e-9)break;
  w=w1;th=th1;t+=dt;
 }
 return{T:t,w,stuck:true};
}
function lineRun(F0     ,v0     ,m     ,D     ){
 let v=0,x=0,t=0;const dt=.001;
 while(t<3){
  const f=1-v/v0,v1=v+F0*(f>0?f:0)/m*dt,x1=x+v1*dt;
  if(x1>=D){const k=(D-x)/(x1-x);return{T:t+k*dt,v:v+(v1-v)*k};}
  if(v1<=1e-9)break;
  v=v1;x=x1;t+=dt;
 }
 return{T:t,v,stuck:true};
}
/* The shortest minimum-jerk move inside a top speed and a top acceleration (61-body §2.5). */
function Tlim(D     ,vmax     ,amax     ){D=Math.abs(D);if(D<1e-9)return 0;return Math.max(1.875*D/vmax,Math.sqrt(5.774*D/amax));}

/* ---- his frame --------------------------------------------------------------------------------------------------- */
function toFrame(u     ,p     ){
 const D=DM(),a=u.angle||0,c=D.cos(a),s=D.sin(a),dx=p.x-u.x,dy=p.y-u.y;
 return[dx*c+dy*s,dx*s-dy*c,p.z];   // (Right-handed) y to his left, (sin a, -cos a) in this world
}
function toWorld(u     ,q     ,out     ){
 const D=DM(),a=u.angle||0,c=D.cos(a),s=D.sin(a);
 out[0]=u.x+q[0]*c+q[1]*s;out[1]=u.y+q[0]*s-q[1]*c;out[2]=q[2];return out;   // (Right-handed) as toFrame
}
const sub=(a     ,b     )=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a     ,b     )=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a     ,k     )=>[a[0]*k,a[1]*k,a[2]*k];
const dot=(a     ,b     )=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=(a     )=>Math.sqrt(dot(a,a)),unit=(a     )=>{const l=len(a);return l>1e-9?mul(a,1/l):[1,0,0];};
function shoulders(m     ,side     ){
 const sw=m.seg.shoulderW||.4,z=m.seg.shoulderH*(m.post==='crouch'?.78:1);
 const L=stoopPt(m,[0,sw/2,z]),R=stoopPt(m,[0,-sw/2,z]);
 return{L,R,mid:stoopPt(m,[0,0,z]),own:side==='L'?L:R};
}
/* (Cold steel 7.392) a point of his upper body as he is bent (m.stoop {th, kd}): turned forward th about his hips, which his
   knees have let down kd; the pose bends him the same (poseInto: dv.lean, dv.dz) */
function stoopPt(m     ,p     ){
 const s=m.stoop;if(!s)return p;
 const D=DM(),hz=m.seg.hipH,c=D.cos(s.th),sn=D.sin(s.th),z=p[2]-hz;
 return[p[0]*c+z*sn,p[1],hz-s.kd-p[0]*sn+z*c];
}
/* how far he bends to reach T (his frame) with what reaches R from his shoulder: the least pitch that brings his shoulder
   within R - margin of it (it comes nearer as he bends: halved twelve times), the most he can if even that is short */
function stoopTo(m     ,T     ,side     ,R     ){
 const sw=(m.seg.shoulderW||.4)/2,S0=[0,side==='L'?sw:-sw,m.seg.shoulderH],B=BM.stoop,lim=R-B.margin,hz=m.seg.hipH;
 const at=(th     ,kd     )=>{m.stoop={th,kd,T:0,short:0};return len(sub(T,stoopPt(m,S0)));};
 const far=(th     )=>at(th,B.knee*hz*th/B.max);
 if(far(0)<=lim){m.stoop=null;return null;}
 if(far(B.max)>lim){
  /* bent as far as he goes and still short: down on his heels, as far as brings it to him (and no further) */
  const k0=B.knee*hz,k1=Math.max(k0,B.squat*hz),d1=at(B.max,k1);
  if(d1>lim)m.stoop.short=d1-lim;
  else{let lo=k0,hi=k1;for(let i=0;i<12;i++){const mid=(lo+hi)/2;if(at(B.max,mid)>lim)lo=mid;else hi=mid;}at(B.max,hi);}
 }else{
  let lo=0,hi=B.max;
  for(let i=0;i<12;i++){const mid=(lo+hi)/2;if(far(mid)>lim)lo=mid;else hi=mid;}
  far(hi);
 }
 /* the time it takes: the longer of the turn of his trunk and the lowering of his hips (Tlim: the shortest minimum-jerk move
    inside a top speed and a top acceleration) */
 const st=m.stoop;st.T=Math.max(B.down,Tlim(st.th,B.w,B.a),Tlim(st.kd,B.vz,B.az));
 return st;
}
/* how far into his bend he is at t on a plan that has one: down over its own time from its start (the blow waits on it:
   bodyIntent), up again over its way back */
function stoopW(bp     ,t     ){
 const p=bp&&bp.plan,s=p&&p.stoop;if(!s||!bp.segs)return 0;
 const a=clamp((t-p.t0)/Math.max(.05,Math.min(s.T||BM.stoop.down,p.tContact-p.t0)),0,1);
 let r0=Infinity,r1=-Infinity;for(const g of bp.segs)if(g.ph==='recover'&&g.t1<1e8){r0=Math.min(r0,g.t0);r1=Math.max(r1,g.t1);}
 const b=r1>r0?clamp((t-r0)/(r1-r0),0,1):0;
 return mj5(a)*(1-mj5(b));
}
function stoopInto(bp     ,t     ,out     ){const w=stoopW(bp,t);if(w>0){const s=bp.plan.stoop;out.lean+=s.th*w;out.dz+=s.kd*w;}}
/* (Cold steel 7.392) the line a thrust is driven along: from his guard (BM.thrust.guard of his arm before him, at his side
   unless both hands are on it, a little under his aim between his hip and his shoulder) to his aim T, in his frame; back,
   m he can draw his hand back along it (BM.thrust.back, .chest); room, m the point oh before his hand has to run
   before it reaches his aim with his hand drawn all the way back. One line for the plan (bodyIntent) and for the choice
   of blow (bodyPointRoom). */
function thrustLine(m     ,T     ,side     ,two     ,oh     ){
 const sz=m.seg.shoulderH*(m.post==='crouch'?.78:1);
 const G=stoopPt(m,[BM.thrust.guard*m.seg.arm,(two?0:side==='L'?.12:-.12),clamp(T[2]-.1,Math.min(m.seg.hipH,sz-.22),Math.max(sz-.22,sz))]);
 const toT=sub(T,G),dist=len(toT),dir=unit(toT);
 /* drawn back along the line no further than his arm folds, nor nearer his middle than his chest: a line steep up at a
    face drew the hand 0.55 m down it to his thigh when the chest alone was the limit */
 const back=Math.max(0,Math.min(BM.thrust.back*m.seg.arm,dir[0]>1e-3?(G[0]-BM.thrust.chest*m.seg.arm)/dir[0]:0));
 return{G,dir,dist,back,room:dist-oh+back};
}
/* (Cold steel 7.392) the room a point in his hand has on one this close (thrustLine, aimed at his face): m it could run.
   null: nothing with a point in his hand. bodyPointFits: room for a thrust (BM.thrust.jam), or nothing to ask. Pure. */
P.bodyPointRoom=function(u     ,key     ,v     ){
 if(!ON()||!u||!v||u.zombie)return null;
 const o=objOf(key);
 if(o.key==null||!o.point||o.grip==null||!(o.L-o.grip>o.hit))return null;
 const hands=o.hands||1,m=manOf(this,u,{},hands,'R');
 const T=targetOf(this,u,m,{target:{x:v.x,y:v.y},other:v,part:'face'});
 if(T[2]<m.seg.hipH)stoopTo(m,T,'R',m.seg.arm*.92+o.L-o.grip);
 return thrustLine(m,T,'R',hands===2,o.L-o.grip).room;
};
P.bodyPointFits=function(u     ,key     ,v     ){const r=this.bodyPointRoom(u,key,v);return r==null||r>=BM.thrust.jam;};
/* (Cold steel 7.392) how far before his feet he reaches a point z m up (one lying), bent as far as he goes and down on his
   heels (stoopTo's most): m along his facing to a point before him, what he holds as bodyIntent lays the blow (a point
   thrust by its whole length past his hand). 0: not that low with it, whatever he does; null: not low, or off. Pure.
   melee-contact.ts closes him to one lying by it, so that he comes near enough before he strikes. */
P.bodyLowReach=function(u     ,key     ,tech     ,z     ){
 if(!ON()||!u||u.zombie)return null;
 const o=objOf(key),hands=o.hands||1,m     =manOf(this,u,{},hands,'R');
 if(!(z<m.seg.hipH))return null;
 const pt=tech==='thrust'&&o.point&&o.grip!=null&&o.L-o.grip>o.hit;
 const B=BM.stoop,R=m.seg.arm*.92+(pt?o.L-(o.grip       ):o.hit)-B.margin,sw=(m.seg.shoulderW||.4)/2;
 m.stoop={th:B.max,kd:Math.max(B.knee,B.squat)*m.seg.hipH,T:0,short:0};
 const S0=stoopPt(m,[0,-sw,m.seg.shoulderH]),r2=R*R-sw*sw-(S0[2]-z)*(S0[2]-z);
 return r2>0?S0[0]+Math.sqrt(r2):0;
};
/* ...and to the point p (world: x, y, z over his own ground) as he faces now: how much short of it he is, bent as bodyIntent
   would bend him (stoopTo); 0 or less: he reaches it (0: upright). null: not low, or off. Pure. */
P.bodyLowShort=function(u     ,key     ,tech     ,p     ){
 if(!ON()||!u||u.zombie||!p)return null;
 const o=objOf(key),hands=o.hands||1,m     =manOf(this,u,{},hands,'R'),T=toFrame(u,p);
 if(!(T[2]<m.seg.hipH))return null;
 const pt=tech==='thrust'&&o.point&&o.grip!=null&&o.L-o.grip>o.hit;
 const st=stoopTo(m,T,'R',m.seg.arm*.92+(pt?o.L-(o.grip       ):o.hit));
 return st?st.short:0;
};
function targetOf(sim     ,u     ,m     ,args     ){
 const t=args.target,part=args.part||'chest';
 if(t&&t.x!=null){
  const q=toFrame(u,t);
  if(t.z==null){const o=args.other!=null?(typeof args.other==='object'?args.other:sim.entity?sim.entity(args.other):null):null;
   const H=o&&!o.vehicle?(sim.bodyOf(o).stature):m.stature;q[2]=H*(BM.partZ[part]||.72);}
  return q;
 }
 return[m.seg.reach*.95,0,m.stature*(BM.partZ[part]||.72)];
}

/* ---- the dice: his own (living.js livingDice), never the battle's --------------------------------------------------- */
function rnd(sim     ,u     ,bp     ){
 const id=typeof u.id==='number'?u.id:0;
 return S.livingDice((sim.diceSeed>>>0)^0x6d1e7a5b,id,bp.n++);
}
function gauss(sim     ,u     ,bp     ){
 const D=DM(),a=Math.max(1e-12,rnd(sim,u,bp)),b=rnd(sim,u,bp);
 return Math.sqrt(-2*D.ln(a))*D.cos(6.283185307179586*b);
}

/* ---- the plan state on him ---------------------------------------------------------------------------------------- */
function stateOf(u     ){return u._bp||(u._bp={n:0,plan:null,geo:null,segs:null,hit:null,J:null,J0:null,until:0});}
P.bodyState=function(u     ){return u&&u._bp&&u._bp.plan||null;};
function active(sim     ,u     ){(sim._bodyActive||(sim._bodyActive=new Set())).add(u);}

/* Where the channel is and how it moves at time t: the plan's piecewise quintics. */
function chanAt(bp     ,t     ){
 const sg=bp.segs;if(!sg||!sg.length)return{x:0,v:0,i:-1};
 if(t<sg[0].t0){const p=sg[0].p.at(0);return{x:p.x,v:0,i:-1};}
 for(let i=0;i<sg.length;i++){const g=sg[i];if(t<g.t1||i===sg.length-1){const p=g.p.at(t-g.t0);return{x:p.x,v:p.v,i,g};}}
 return{x:0,v:0,i:-1};
}
/* The geometry: the hand (grip) and the object's tip in his frame, for a channel value. */
function handAt(geo     ,q     ){
 if(geo.type==='arc'){
  const D=DM(),Th=geo.Th,f=Th>1e-6?clamp(q/Th,-1,1.5):0;
  const r=geo.r1+(geo.r0-geo.r1)*clamp(f,0,1),c=D.cos(q),s=D.sin(q);
  const grip=add(geo.piv,add(mul(geo.e1,r*c),mul(geo.e2,r*s)));
  const w=q+geo.lag*clamp(f,0,1),cw=D.cos(w),sw=D.sin(w);
  const dir=add(mul(geo.e1,cw),mul(geo.e2,sw));
  return{grip,tip:add(grip,mul(dir,geo.hit)),dir};
 }
 /* what he holds points where it is held (geo.odir: a parry across the line, a guard), else along the move (a thrust) */
 const grip=add(geo.G,mul(geo.dir,q)),od=geo.odir||geo.dir;
 return{grip,tip:add(grip,mul(od,geo.hit)),dir:od};
}

/* The hands from where they are (Motion 6.4.9). Every plan was to start from where his arms are (the contract above), and
   a parry or a recovery did; but a cut has its own path (an arc in the plane of its line), and from a parry, a guard or a
   blow on another line that path does not start where his hands are: the hands were moved there in an instant, 0.3-1 m
   (56 of 79 changes of plan in four film fights). Now a plan whose path starts elsewhere brings the hands from where
   they are onto it, on the same minimum-jerk curve as everything else: over the whole of the wind-up for a cut, over
   the move itself for a parry, a guard or a recovery, and for a blow with no wind-up left (one raised and held) in its
   first moments. A blow is always back on its own path before the last 0.12 s, which is what the parry follows, so where
   it lands is where the physics says. A model change: the time to reach the path is spent, and the wind-up's shape is his. */
function handAtT(geo     ,q     ,t     ){
 const h=handAt(geo,q),F=geo.from;
 if(!F||!(t<F.t1))return h;
 const w=t<=F.t0?0:mj5((t-F.t0)/(F.t1-F.t0)),grip=add(F.grip,mul(sub(h.grip,F.grip),w));
 const dir=unit(add(mul(F.dir,1-w),mul(h.dir,w)));
 return{grip,tip:add(grip,mul(dir,geo.hit)),dir};
}

/* ---- P.bodyIntent ------------------------------------------------------------------------------------------------- */
P.bodyIntent=function(u     ,kind     ,args     ){
 if(!ON()||!u||u.dead||!u.alive||u.zombie)return null;
 args=args||{};
 const now=args.at!=null?+args.at:this.time,bp=stateOf(u);
 const bal=this.manBalance?this.manBalance(u):null;
 const fallen=bal&&(bal.mode==='stagger'||bal.mode==='falling'||bal.mode==='down');
 const oIn=args.obj!==undefined?args.obj:bp.objIn!==undefined?bp.objIn:null,o=objOf(oIn);   // what is in his hand stays there
 const tech=kind==='strike'||kind==='ready'?(args.tech||(o.key==null?'punch':o.point&&!o.edge?'thrust':'swing')):kind;
 const hands=args.hands||(tech==='punch'||tech==='cut'||tech==='stamp'?1:o.hands);
 const side=args.side||'R';
 /* both hands held by grips (grapple.js): he cannot strike with a hand, only knee, stamp or butt with his head */
 const gr=this.gripsOn?this.gripsOn(u):[];
 let held=0;for(const g of gr)if(g&&g.held===u.id&&(g.part==='lWr'||g.part==='rWr'||g.part==='lEl'||g.part==='rEl'))held++;
 if(kind!=='brace'&&kind!=='recover'&&tech!=='stamp'&&held>=2){BM.stats.nulls++;return null;}
 if(fallen&&kind!=='recover'&&kind!=='brace'&&!(bal.mode==='down'&&kind==='strike')){BM.stats.nulls++;return null;}
 /* (Flesh and bone) off his feet his arms are where his body has them (flesh-men.ts), not in the standing frame a blow
    is laid in: a man flat on the ground punched a standing jaw at 1.5 m (69 of 81 blows thrown from the ground landed,
    all between 1.0 and 1.7 m up). What a man on the ground does is his body's own (flesh-moves.ts). */
 if(u._solid===2&&kind!=='recover'&&kind!=='brace'){BM.stats.nulls++;return null;}
 const m=manOf(this,u,args,hands,side);
 /* where his arms are now and how they move: a new intent starts there, and a swing in flight must first be braked */
 const cur     =bp.plan&&bp.segs?chanAt(bp,now):null;
 let fromHand=null,fromDir=null,brake=0;
 /* (M1b on: a plan that has run its course still has his hands where it left them, until the export lets it go) */
 if(cur&&bp.geo&&(now<bp.until||MEN_ON()&&MO.cont.held&&bp.plan)){
  const h=handAtT(bp.geo,cur.x,now);fromHand=h.grip;fromDir=h.dir;
  /* the time to stop what is moving (the channel's rate in the physics' units, braked eccentrically) */
  const vq=Math.abs(cur.v)*(bp.geo.kq||1);
  brake=bp.geo.aMax>0?vq/(BM.swing.ecc*bp.geo.aMax):0;
 }
 const lat=Math.max(0,BM.rt.base-BM.rt.skill*m.skill+BM.rt.fear*m.fear)+(kind==='recover'?0:brake)*(kind==='parry'?.6:1);
 const t0=now+lat;
 const plan     ={kind,tech,side,hands,obj:o.key,t0,T:0,tContact:t0,tEnd:t0,v:0,me:0,E:0,path:0,chamber:0,reach:0,short:0,
  lat,cue:t0,telegraph:0,err:0,miss:{across:0,up:0,along:0},edgeErr:0,recover:0,J:0,overreach:null,at:now};
 const T=targetOf(this,u,m,args);
 /* (Cold steel 7.392) one low (on the ground) and out of his reach as he stands: he bends to it (BM.stoop), and the blow is
    laid from where his bent body has his shoulders and his guard */
 /* (not a weapon raised as one comes: he walks to one lying upright with it up, and bends as he brings it down) */
 if(kind==='strike'&&tech!=='stamp'&&T[2]<m.seg.hipH){
  const pt=tech==='thrust'&&o.point&&o.grip!=null&&o.L-(o.grip       )>o.hit;
  const st=stoopTo(m,T,side,m.seg.arm*.92+(pt?o.L-(o.grip       ):o.hit));
  /* out of his reach even bent and down on his heels: no blow from here (he comes nearer first, meleeStandOff) */
  if(st&&st.short>0&&kind==='strike'){(m       ).stoop=null;BM.stats.nulls++;BM.stats.lowFar++;return null;}
  if(st){plan.stoop={th:st.th,kd:st.kd,T:st.T};BM.stats.stoops++;}
 }
 const sh=shoulders(m,side);
 let geo     ,segs=[];
 if((kind==='strike'||kind==='ready')&&(tech==='swing'||tech==='cut'||tech==='butt')){
  /* ---- a swing: the arc, the wind-up, the strike, the follow-through and the way back ----
     'ready' (6.4.1) is the wind-up alone, held: a man who sees it coming raises what he swings and keeps it cocked, so
     that when it comes into reach only the blow is left (a fire axe's wind-up is about 0.6 s of its 1.1) */
  const one=hands===1,piv=one?sh.own:sh.mid,ln=args.line||'diag',ss=side==='L'?1:-1;
  const e1=unit(sub(T,piv));
  let c=ln==='down'?[-.3,0,1]:ln==='flat'?[-.3,ss,0]:ln==='up'?[-.3,ss*.6,-.6]:[-.3,ss*.7,.65];
  c=unit(sub(c,mul(e1,dot(c,e1))));
  const Ib=(one?m.Ib1:m.Ib2)*(tech==='cut'?BM.swing.cutIb:1);
  const Iw=o.Ig+o.m*(m.rg*m.rg+2*m.rg*o.pob),I=Ib+Iw;
  const tauW=(one?BM.swing.tauW1:BM.swing.tauW2)*(.8+.4*m.b.strength.index)*(1-.3*m.fat);
  const aW=o.m>0?tauW/Math.max(1e-6,o.Ig+o.m*o.pob*m.rg):1e9;
  const tau=m.tau0*(one?BM.swing.one:1),aMax=Math.min(tau/I,aW);
  let Th=(BM.swing.theta[tech]||2.4)*(BM.econ.base-BM.econ.skill*m.skill+BM.econ.fear*m.fear);
  if(args.chamber!=null)Th=+args.chamber;
  if(args.arc!=null)Th=Math.min(Th,+args.arc);
  if(Th<.3){BM.stats.nulls++;return null;}                    // no room to swing at all
  const run=swingRun(tau,m.w0,I,aW,Th),r=m.rg+o.hit;
  const reachC=Math.min(m.seg.arm*.92,Math.max(m.rg,len(sub(T,piv))-o.hit));
  geo={type:'arc',piv,e1,e2:c,Th,r0:m.rg*.85,r1:reachC,lag:BM.lag*(o.m>0?1:.3),hit:o.hit,aMax};
  const g0=Math.min(BM.guard,Th);
  const fromQ=fromHand&&bp.geo&&bp.geo.type==='arc'?clamp(cur.x,-Th,Th):g0;
  const Tc=Tlim(Th-fromQ,BM.swing.wind*m.w0,aMax);
  const w=run.w,aB=Math.min(BM.swing.ecc*tau/I,BM.swing.ecc*aW),thF=w*w/(2*aB),tF=w>0?2*thF/w:0;
  const Tr=Tlim(g0+thF,BM.swing.back*m.w0,aMax);
  const tS=t0+Tc,tC=tS+run.T;
  /* the drawn arc carries the struck speed: the channel's rate at contact is the physics' speed at the striking point
     over how fast the drawn tip moves per radian there (the wrist uncocking into the blow adds to it), and the
     follow-through carries the tip as far as the braking does */
  const e=1e-3,h0=handAt(geo,0).tip,kS=len(sub(handAt(geo,e).tip,h0))/e,kF=len(sub(handAt(geo,-e).tip,h0))/e;
  const wq=kS>1e-6?w*r/kS:w,qF=kF>1e-6?thF*r/kF:thF;geo.kq=kS>1e-6?kS/r:1;
  segs.push({t0,t1:tS,p:new Plan(fromQ,0,0,Th,Tc||1e-6),ph:'chamber'});
  if(kind==='ready')Object.assign(plan,{T:tS-t0,tContact:tS,tEnd:tS,chamber:Th-fromQ,reach:reachC+o.hit+len(piv.slice(0,2).concat(0))});
  else{
  segs.push({t0:tS,t1:tC,p:new Plan(Th,0,0,0,run.T,-wq,0),ph:'strike'});
  segs.push({t0:tC,t1:tC+tF,p:new Plan(0,-wq,0,-qF,tF||1e-6),ph:'recover'});
  segs.push({t0:tC+tF,t1:tC+tF+Tr,p:new Plan(-qF,0,0,g0,Tr||1e-6),ph:'recover'});
  Object.assign(plan,{T:tC-t0,tContact:tC,tEnd:tC+tF+Tr,v:w*r,me:(Iw+BM.swing.kappa*Ib)/(r*r),chamber:Th-fromQ,
   path:Th*(reachC+o.hit),reach:reachC+o.hit+len(piv.slice(0,2).concat(0)),recover:tF+Tr,omega:w,I,aW,tauW});
  plan.short=Math.max(0,len(sub(T,piv))-(m.seg.arm*.92+o.hit));
  plan.cue=Math.min(t0,now+Math.max(0,lat-BM.pre*(1-m.skill)*(1+m.fear)))+(Tc>0?0:.05);
  plan.telegraph=Math.max(0,tS-plan.cue);
  }
 }else if(kind==='ready'){BM.stats.nulls++;return null;
 }else if(kind==='strike'||kind==='shove'){
  /* ---- a thrust, a punch, a stab, a stamp, a shove: the hand (or the foot) driven along its line ---- */
  const isStamp=tech==='stamp',isShove=kind==='shove',two=hands===2||isShove;
  const lunge=!!args.lunge,legK=m.seg.hipH/(.53*1.75);
  const fist=o.key==null&&!isStamp&&!isShove&&MO.on&&MEN_ON()&&S.fighter&&S.fighter.on;
  /* (Cold steel 7.392) a thrust with a point meets with the point, not the place a cut lands best (the striking point is
     that place, 7 cm short of a combat knife's point and 22 cm short of a katana's): the point is brought to his aim, and
     it is the point that is followed into him. His arm reaches as far as it did, so the point reaches the further. */
  const tipAt=!fist&&!isStamp&&!isShove&&o.point&&o.grip!=null&&o.L-o.grip>o.hit?o.L-o.grip:null;
  const oh=fist?(BM.thrust.knuckles||0)*(m.seg.hand||0):tipAt!=null?tipAt:o.hit;
  /* the hand is on the line of what it is driven at: brought to its height, a little under it (the point rising into
     the face meets the face, not the throat beneath it), between his hip and his shoulder (EST; the 6.4 review, now that
     the contact meets the point where it is, a stab at the eye from a guard at the chest went up into the throat) */
  const L0     =isStamp?null:thrustLine(m,T,side,two,oh);
  let G=isStamp?[.1,side==='L'?.12:-.12,.45*m.seg.kneeH]:L0.G;
  const dir=isStamp?unit(sub(T,G)):L0.dir;
  let dist=isStamp?len(sub(T,G)):L0.dist;
  /* (Cold steel 7.392) one too close for the point: his hand drawn back along the line, as far as the point needs for its
     run and his arm lets it (to his chest); not room for even a jab's run, and there is no thrust with it. Before, the
     hand drove its 12 cm from the guard whatever was there: an arming sword's point 0.82 m before his hand, at a walker
     0.92 m away, started out of the walker's back. */
  let drawn=0;
  if(tipAt!=null&&dist-oh<BM.thrust.run){
   if(L0.room<BM.thrust.jam){BM.stats.jams++;BM.stats.nulls++;return null;}
   drawn=Math.min(L0.back,BM.thrust.run-(dist-oh));G=sub(G,mul(dir,drawn));dist+=drawn;BM.stats.drawn++;
  }
  /* (From life 7.336) a fist strikes with its knuckles, most of a hand's length before his wrist. The striking point was his
     wrist itself, so the drawn hand went its own length into what it struck (measured: a fist 4 cm or more inside the
     head it hit in a sixth of all pictures). The point reaches as far as it did; his wrist stops that much short. */
  const maxExt=(isStamp?BM.stamp.D*legK:(m.seg.arm-BM.thrust.guard*m.seg.arm+.12))+(lunge?BM.thrust.lunge*legK:0)-(fist?oh-o.hit:0)+drawn;
  /* a point drawn back to his chest and still short of its run is driven what room there is (a jab), not on through him */
  const need=tipAt!=null&&dist-oh<BM.thrust.run?dist-oh:Math.max(BM.thrust.run,dist-oh),D=Math.min(need,maxExt);
  let F,v0,mm;
  if(isStamp){F=m.leg;v0=BM.stamp.v0*(m.lk||1);mm=BM.stamp.legShare*m.mass;}   // (Blows 7.80) a frame's leg is the actuator lk is measured from
  else{
   F=m.F0*(two?BM.thrust.twoF:1);v0=m.v0;
   /* how much of the arm comes with it is learned (6.4.1; melee-arms.js MOTOR_DEF.thrust.couple): .4 of it for a man who never
      fought to .85 for an expert; a shove keeps .75 (it is a push, held). (Blows 7.80) A built body's actuators hold wrist,
      elbow and shoulder at contact as the expert has learned to: its arm at the locked end, whatever its skill. */
   const cp=BM.thrust.couple||[.4,.85],share=isShove?BM.thrust.armShare:m.lk?cp[1]:cp[0]+(cp[1]-cp[0])*clamp(m.skill,0,1);
   mm=o.m+m.armM*share*(two?BM.thrust.two:1)+(lunge?BM.thrust.lungeShare*m.mass:0)+(isShove?BM.shove.share*m.mass:0);
  }
  const run=lineRun(F,v0,mm,D),v=run.v;
  /* arms with nothing left in them (F 0) move nothing: a plan whose hand comes back after for ever has no place for it at any
     time, and from his pose that went into every man who had hold of him, and stopped the battle (7.407) */
  if(!(v>0)){BM.stats.nulls++;return null;}
  geo={type:'line',G,dir,hit:oh,aMax:F/mm};
  if(isShove&&o.key!=null&&MEN_ON())geo.odir=unit([BM.clear[0],side==='L'?BM.clear[1]:-BM.clear[1],BM.clear[2]]);
  const fromX=0,aB=BM.swing.ecc*F/mm,xF=isShove?0:v*v/(2*aB),tF=isShove?BM.shove.push:(v>0?2*xF/v:0);
  const Tr=Tlim(D+xF,.6*v0,F/mm);
  const tC=t0+run.T;
  segs.push({t0,t1:tC,p:new Plan(fromX,0,0,D,run.T,v,0),ph:'strike'});
  segs.push({t0:tC,t1:tC+tF,p:isShove?new Plan(D,0,0,D,tF):new Plan(D,v,0,D+xF,tF||1e-6),ph:isShove?'hold':'recover'});
  segs.push({t0:tC+tF,t1:tC+tF+Tr,p:new Plan(D+xF,0,0,0,Tr||1e-6),ph:'recover'});
  Object.assign(plan,{T:run.T,tContact:tC,tEnd:tC+tF+Tr,v,me:mm,path:D,chamber:0,reach:len(G)+maxExt+oh,
   short:Math.max(0,need-maxExt),recover:tF+Tr});
  if(isShove){
   /* the push he can hold: his arms on their line, no more than his feet can hold on this ground (μ·M·g) */
   const Fp=Math.min(F*.8,m.mu*m.M*9.81);
   plan.J=mm*v+Fp*BM.shove.push;
  }
  plan.lunge=lunge;
  if(lunge||isShove){const D2=DM(),a=u.angle||0,k=(lunge?BM.thrust.lungeShare:BM.shove.share)*m.mass*v;
   const wd=[dir[0]*D2.cos(a)+dir[1]*D2.sin(a),dir[0]*D2.sin(a)-dir[1]*D2.cos(a)];   // (Right-handed) his frame into the world
   plan.overreach={x:wd[0]*k,y:wd[1]*k};}
  /* a thrust shows little before it moves: the untrained man's drawn-back hand is his telegraph */
  plan.cue=Math.min(t0,now+Math.max(0,lat-BM.pre*(1-m.skill)*(1+m.fear)))+.04;
  plan.telegraph=Math.max(0,t0-plan.cue);
 }else{
  /* ---- a parry, a grab, a frame, a recovery, a brace: the hand to a place, at rest there ---- */
  const one=hands===1,obj=o;
  let G=fromHand||[BM.thrust.guard*m.seg.arm,side==='L'?.12:-.12,m.seg.shoulderH-.22];
  let E;
  if(kind==='recover'&&args.target&&MEN_ON())E=T;          // back to a guard of his own (M1b: melee-men.js names it)
  else if(kind==='recover'||kind==='brace')E=[BM.thrust.guard*m.seg.arm,side==='L'?.12:-.12,m.seg.shoulderH-.22];
  else if(kind==='frame')E=[.35*m.seg.arm,0,m.seg.shoulderH-.12];
  else if(kind==='grab')E=T;
  else{const ln=args.line,z=ln==='high'?m.stature*.95:ln==='low'?m.seg.hipH:m.seg.shoulderH;
   E=args.target?T:[.45*m.seg.arm,ln==='left'?.3:ln==='right'?-.3:0,z];}
  const toE=sub(E,G),dist=len(toE),dir=unit(toE);
  /* a heavy object is slow to bring across: its inertia about the shoulder on the arms' torque */
  const I=(one?m.Ib1:m.Ib2)+obj.Ig+obj.m*(m.rg*m.rg+2*m.rg*obj.pob),aRot=m.tau0*(one?BM.swing.one:1)/I;
  const fast=kind==='parry'&&MEN_ON()&&BM.parry,sk=fast?BM.parry.skill[0]+(BM.parry.skill[1]-BM.parry.skill[0])*m.skill:1;
  const amax=Math.min((fast?BM.parry.amax*sk:BM.reach.amax)*(m.F0/BM.thrust.F0),aRot*(m.rg+obj.hit*.5));
  const vmax=(fast?BM.parry.vmax*sk:BM.reach.vmax)*(m.v0/BM.thrust.v0);
  const reachMax=m.seg.arm*.95;
  const Dm=kind==='grab'?Math.min(dist,Math.max(0,reachMax-len(sub(G,shoulders(m,side).own))+dist)):dist;
  const Tm=Tlim(Dm,vmax,amax),tC=t0+Tm+(kind==='grab'?BM.reach.close:0);
  geo={type:'line',G,dir,hit:obj.hit,aMax:amax};
  /* Men against men (M1b): an object brought to a parry is held across the line it meets (args.odir, in his frame), and one
     brought back to guard or braced is held up and forward, point toward the man in front of him (EST: a middle guard),
     not pointing along the way the hand moved */
  if(obj.key!=null&&(kind==='parry'||kind==='recover'||kind==='brace')&&MEN_ON())geo.odir=unit(args.odir||[.5,side==='L'?.08:-.08,.86]);
  else if(obj.key!=null&&(kind==='frame'||kind==='grab')&&MEN_ON())geo.odir=unit([BM.clear[0],side==='L'?BM.clear[1]:-BM.clear[1],BM.clear[2]]);
  segs.push({t0,t1:t0+Tm,p:new Plan(0,0,0,Dm,Tm||1e-6),ph:kind==='recover'?'recover':'strike'});
  segs.push({t0:t0+Tm,t1:t0+Tm+1e9,p:new Plan(Dm,0,0,Dm,1),ph:'hold'});
  Object.assign(plan,{T:tC-t0,tContact:tC,tEnd:tC,path:Dm,reach:reachMax+obj.hit,short:kind==='grab'?Math.max(0,len(sub(E,shoulders(m,side).own))-reachMax):0});
  plan.cue=t0;
  if(kind==='brace'&&this.manStance)this.manStance(u,'braced');
 }
 /* the endpoint: signal-dependent noise, his own dice (across, up and along the movement; along twice across) */
 if(plan.path>0&&plan.T>0){
  const vm=plan.path/Math.max(1e-3,plan.tContact-(segs[0].ph==='chamber'?segs[1].t0:t0));
  plan.err=(BM.err.base-BM.err.skill*m.skill)*(1+BM.err.fear*m.fear)*vm;
  plan.miss={across:plan.err*.5*gauss(this,u,bp),up:plan.err*.5*gauss(this,u,bp),along:plan.err*gauss(this,u,bp)};
 }
 if(o.edge&&kind==='strike')plan.edgeErr=(BM.edge.base-BM.edge.skill*m.skill)*(1+BM.edge.fear*m.fear)*gauss(this,u,bp);
 plan.E=.5*plan.me*plan.v*plan.v;
 plan.skill=m.skill;plan.fear=m.fear;
 /* (Cold steel 7.392) bent before it lands: the blow waits on his bend (BM.stoop), his hands held where its path starts */
 if(plan.stoop&&segs.length){
  const sh=Math.max(0,t0+plan.stoop.T-plan.tContact);
  if(sh>0){for(const g of segs){g.t0+=sh;g.t1+=sh;}plan.T+=sh;plan.tContact+=sh;plan.tEnd+=sh;plan.telegraph+=sh;BM.stats.bends++;}
 }
 /* from where his hands are onto the plan's own path (handAtT, above) */
 if(MEN_ON()&&MO.cont.on&&fromHand&&geo&&segs.length){
  const s0=segs[0],h0=handAt(geo,s0.p.at(0).x),far=len(sub(h0.grip,fromHand));
  if(far>.01||dot(h0.dir,fromDir)<.999){
   let t1;
   if(kind==='strike'||kind==='ready'){
    /* a blow starts where its own path starts: his hands must first get there, at a reach's speed (BM.reach), over its
       wind-up if it has one; what the wind-up does not cover is time added before the blow (a fist left out is a slow
       next punch, and an opening). The blow's own path, and so where and how hard it lands, is as planned. */
    const Tb=Tlim(far,BM.reach.vmax*(m.v0/BM.thrust.v0),BM.reach.amax*(m.F0/BM.thrust.F0));
    const ch=segs.find(g=>g.ph==='chamber'),Tc=ch?ch.t1-ch.t0:0,sh=Math.max(0,Tb-Tc);
    if(sh>0){for(const g of segs){g.t0+=sh;g.t1+=sh;}plan.T+=sh;plan.tContact+=sh;plan.tEnd+=sh;plan.telegraph+=sh;}
    t1=ch?ch.t1:t0+Math.max(Tb,.03);
   }else{
    /* a parry, a guard, a recovery: the hands go on the plan's own line already; what turns is what they hold, and the
       wrists turn it (their torque on its inertia about the hands: a katana a quarter turn in about 0.12 s), not as slowly
       as the hands travel */
    const ang=Math.acos(clamp(dot(h0.dir,fromDir),-1,1)),tw=(hands===2?BM.swing.tauW2:BM.swing.tauW1)*(.8+.4*m.b.strength.index);
    const aR=tw/Math.max(.01,o.Ig+.02),Tr=Math.sqrt(5.774*ang/aR);
    t1=far>.01?(s0.t1<1e8?s0.t1:t0+.15):t0+Tr;
   }
   geo.from={grip:fromHand,dir:fromDir,t0,t1:Math.max(t1,t0+.03)};
  }
 }
 /* A motion that cannot be made is no plan, as a swing with no room is (above). Faces in the crowd 7.37.24: a pistol
    swung by a man whose arm put no speed into it (the swing's run at w = 0) came back with its time to contact no
    number, and a frame planned the same way put that time on the melee's clock, which stopped the step (the relay,
    seed 3, at 4:50). Every caller already takes null as "he cannot", and the frame falls back to its own timing. */
 if(!Number.isFinite(plan.tContact)){BM.stats.nulls++;BM.stats.noTime=(BM.stats.noTime|0)+1;return null;}
 /* the drawing's memory of the change (Motion 6.4.9): the body goes from the old plan's drive into the new one's */
 /* (Cold steel 7.392) ...from where the new plan starts (t0, his reaction after it is chosen): until then his arms are on
    the old one, as the battle has them (melee-contact.ts mcMeet: a blow is checked only by a plan already started). The
    drawing went over as he chose, and a blow the battle landed after that was drawn 10 cm short, or up off the head it
    struck into the shove he had chosen next. */
 if(MO.on){const d=drawOf(u);d.prev=bp.plan&&bp.geo&&bp.segs?{plan:bp.plan,geo:bp.geo,segs:bp.segs}:null;d.none=!bp.plan;d.sw=Math.max(now,plan.t0);d.made=this.time;d.seen=d.te;}
 bp.plan=plan;bp.geo=geo;bp.segs=segs;bp.until=kind==='grab'||kind==='frame'||kind==='parry'||kind==='brace'||kind==='ready'?Infinity:plan.tEnd;
 bp.aim=args.part||null;bp.guard=args.line||null;bp.objKey=o.key;bp.objIn=oIn;
 BM.stats.plans++;
 active(this,u);
 /* (From life 7.336) a man with some training who puts his hands to a fight takes his fighting stance (men-balance.ts: a
    longer base against a push); the export gives it up when his body has nothing more to do. Not a man in a
    grapple, whose stance is grapple.ts's and wrestle.ts's to say. */
 if(MO.stance.takes&&kind!=='recover'&&kind!=='brace'&&this.manStance&&!gr.length&&(!u.mbal||u.mbal.stance==='square')
  &&(plan.skill!=null?plan.skill:u.cqcSkill!=null?+u.cqcSkill:.5)>=MO.stance.fights){
  if(this.manStance(u,'fighting')==='fighting')u.mbal.byFight=true;
 }
 if(u.mbal&&u.mbal.byFight)u.mbal.fightT=this.time;
 return plan;
};

/* ---- held where it is (6.4.1) -------------------------------------------------------------------------------------
   A blade or a head stuck in a body keeps his hands where the blow left them until it is worked free (melee-contact.js):
   the follow-through and the way back become a hold at the contact. */
P.bodyHold=function(u     ,until     ){
 const bp=u&&u._bp;if(!ON()||!bp||!bp.segs||!bp.plan)return;
 if(MO.on){const d=drawOf(u);d.prev={plan:bp.plan,geo:bp.geo,segs:bp.segs};d.none=false;d.sw=d.made=this.time;d.seen=d.te;}
 const i=bp.segs.findIndex((s     )=>s.ph==='recover');if(i<1)return;
 const g=bp.segs[i-1],x=g.p.at(g.t1-g.t0).x,t1=Math.max(until,g.t1+1e-3);
 bp.segs=bp.segs.slice(0,i).concat([{t0:g.t1,t1,p:new Plan(x,0,0,x,t1-g.t1),ph:'hold'}]);
 bp.until=Math.max(bp.until||0,t1);
};

/* ---- stopped where it met something (M1b) -------------------------------------------------------------------------
   A blow that lands, or meets a parry, does not sweep on through the body or the other man's blade as if through air:
   its arms are where they were at the moment it met (the channel's value then), held until `until`, and the way back
   starts from there (melee-men.js asks for 'recover' then). */
P.bodyStop=function(u     ,t     ,until     ){
 const bp=u&&u._bp;if(!ON()||!bp||!bp.segs||!bp.plan)return;
 if(MO.on){const d=drawOf(u);d.prev={plan:bp.plan,geo:bp.geo,segs:bp.segs};d.none=false;d.sw=t;d.made=this.time;d.seen=d.te;}
 const c=chanAt(bp,t),t1=Math.max(until,t+1e-3);
 const keep=bp.segs.filter((g     )=>g.t1<=t+1e-9).map((g     )=>g);
 const cut=bp.segs.find((g     )=>g.t0<t&&g.t1>t);
 if(cut)keep.push({t0:cut.t0,t1:t,p:cut.p,ph:cut.ph});
 bp.segs=keep.concat([{t0:t,t1,p:new Plan(c.x,0,0,c.x,t1-t),ph:'hold'}]);
 bp.until=t1;
};

/* ---- into what it met (Cold steel 7.392) -------------------------------------------------------------------------
   A blow that lands goes into him as far as the battle says, from where it met him (melee-contact.ts: a point its wound's
   depth along its own track, an edge its depth over the cosine of its path to the skin, a blow none), and stops there:
   from the speed it met him at to rest over that depth, in twice the time it would take at that speed (a steady force,
   the flesh's, against it). Held until `until`, or `hold` s after it comes to rest if that is later; with `back`,
   brought back to his guard by his own plan's way back (a
   blow on one of the infected, and a plain contact: nothing else brings it back). `along`: the point of the object that
   met him, m from his hands (null: the striking point). Before, the steel was stopped where the plan had its contact,
   or not at all: drawn 24 to 35 cm past the skin while the battle had it 0 to 8 cm in, and on through the infected. */
P.bodyInto=function(u     ,tm     ,s     ,until     ,back     ,along     ,hold      ){
 const bp=u&&u._bp;if(!ON()||!bp||!bp.segs||!bp.plan||!bp.geo)return false;
 const r=intoSegs(bp,tm,s,until,back,along,hold);
 /* no speed to stop it from (a press, a blow at its end): held where it met him */
 if(!r){const th=Math.max(until||0,tm+Math.max(1e-3,+hold||0));this.bodyStop(u,tm,th);return{t:tm,until:th,end:th};}
 if(MO.on){const d=drawOf(u);d.prev={plan:bp.plan,geo:bp.geo,segs:bp.segs};d.none=false;d.sw=tm;d.made=this.time;d.seen=d.te;}
 bp.segs=r.segs;bp.until=r.end;
 BM.stats.into++;
 return{t:r.t,until:r.until,end:r.end};
};
/* A blow that lands after he has chosen his next one, before that one starts (its own path still his arms', so the
   battle follows it: melee-contact.ts mcMeet): the drawing's memory of it (drawOf(u).prev) goes as far in as it went and
   stops there, until his hands go over to the next at its start (handsFrom). It ran on through the one it struck. */
P.bodyIntoPrev=function(u     ,plan     ,tm     ,s     ,along     ){
 const d=DRAW.get(u);if(!ON()||!MO.on||!d||!d.prev||d.prev.plan!==plan||!d.prev.segs||!d.prev.geo)return false;
 const r=intoSegs(d.prev,tm,s,0,false,along,0);if(!r)return false;
 d.prev={plan:d.prev.plan,geo:d.prev.geo,segs:r.segs};d.hf=null;
 BM.stats.into++;
 return true;
};
/* the point of what he holds, m from his hands (null: its striking point), in his frame on a plan's record at t */
function pointOn(rec     ,t     ,along     ){const c=chanAt(rec,t),h=handAtT(rec.geo,c.x,t);return along!=null?add(h.grip,mul(h.dir,along)):h.tip;}
/* the way into him on a plan's record {plan, geo, segs}: its segments to tm kept, then in by s and held (null: nothing
   moving to stop) */
function intoSegs(rec     ,tm     ,s     ,until     ,back     ,along     ,hold     ){
 const c=chanAt(rec,tm),vp=len(sub(pointOn(rec,tm,along),pointOn(rec,tm-.001,along)))*1000,cv=Math.abs(c.v);
 if(c.i<0||!(vp>.05)||!(cv>1e-6))return null;
 /* the point that met him moves vp/cv m for each of the channel's units (one along a line; its radius on an arc) */
 const sIn=Math.max(0,+s||0),x1=c.x+(c.v>0?1:-1)*sIn*cv/vp,Tin=clamp(2*sIn/vp,.004,.3),t1=tm+Tin,th=Math.max(until||0,t1+Math.max(1e-3,+hold||0));
 const last=rec.segs[rec.segs.length-1];
 const keep=rec.segs.filter((g     )=>g.t1<=tm+1e-9);
 const cut=rec.segs.find((g     )=>g.t0<tm&&g.t1>tm);
 if(cut)keep.push({t0:cut.t0,t1:tm,p:cut.p,ph:cut.ph});
 keep.push({t0:tm,t1,p:new Plan(c.x,c.v,0,x1,Tin),ph:'strike'});
 keep.push({t0:t1,t1:th,p:new Plan(x1,0,0,x1,th-t1),ph:'hold'});
 let end=th;
 if(back&&last&&last.ph==='recover'){const Tr=Math.max(.15,last.t1-last.t0);keep.push({t0:th,t1:th+Tr,p:new Plan(x1,0,0,last.p.x1,Tr),ph:'recover'});end=th+Tr;}
 return{segs:keep,t:t1,until:th,end};
}

/* ---- the other hand (M1b) ------------------------------------------------------------------------------------------
   Where the hand his plan does not move is, in the world (poseInto's rest, the drawn one): with a one-handed plan it is free,
   at his chest or at his chin; with two hands on the object it is on the object, and null is returned. */
P.bodyOffHand=function(u     ){
 const bp=u&&u._bp;if(!bp||!bp.plan||bp.plan.hands===2)return null;
 /* (From life 7.336) where his body has it: the pose last made (the export, a step old at most), the hand that is drawn */
 const cq=u.cqc;
 if(cq&&cq.J&&this.time-cq.t<.05&&MO.on&&MEN_ON()&&S.fighter&&S.fighter.on&&S.fighter.guard&&S.fighter.guard.on){
  const o=(bp.plan.side==='L'?JI.rWr:JI.lWr)*3;return toWorld(u,[cq.J[o],cq.J[o+1],cq.J[o+2]],[0,0,0]);}
 const b=this.bodyOf?this.bodyOf(u):S.bodyOf(u),g=b.seg,H=b.stature;
 const st=(u.mbal&&u.mbal.stance)||'square',FTo=MO.on&&MEN_ON()&&S.fighter&&S.fighter.on&&S.fighterStance;
 const inSt=FTo?S.fighterShare(u,this.time,st!=='square',false):st!=='square'?1:0;
 const drop=inSt*.05*H,shz=g.shoulderH-drop,s=bp.plan.side==='L'?-1:1;
 const q=u._mmHigh&&MEN_ON()?[.25*g.arm,s*.12,H*.84-drop]:[.3*g.arm,s*.14,shz-.28];
 /* (From life 7.336) under a blow of his own it goes with his head, as it is drawn (poseInto's rest) */
 if(FTo){
  const sk=clamp(bp.plan.skill!=null?bp.plan.skill:u.cqcSkill!=null?+u.cqcSkill:.5,0,1),o=bp.objKey!=null?objOf(bp.objKey):null;
  const fst=S.fighterStance({fight:st!=='square',share:inSt,sk,longTwo:!!(o&&o.hands===2&&o.L>=.6),H,hw:(g.hipW||.3)*.27},FST);
  if(S.fighterBlowAt(u,this.time,fst,FB)){const r=rideOf(FB,g.shoulderH+.05-g.hipH);q[0]+=r[0];q[1]+=r[1];q[2]+=r[2];}
 }
 return toWorld(u,q,[0,0,0]);
};

/* (From life 7.336) How far a fighter's head is before his hips as he stands in his stance (m; 0 standing square): the battle
   measures a reach to his front (melee-contact.ts mcFront). His stance's own, not his lean of the moment, so a man does
   not shift his ground with every blow the other throws. */
P.bodyFront=function(u     ){
 if(!(MO.on&&MEN_ON()&&S.fighter&&S.fighter.on&&S.fighterStance)||!u||!u.mbal||!u.mbal.stance||u.mbal.stance==='square')return 0;
 const b=this.bodyOf?this.bodyOf(u):S.bodyOf(u),g=b.seg,bp=u._bp,o=bp&&bp.objKey!=null?objOf(bp.objKey):null;
 const sk=clamp(bp&&bp.plan&&bp.plan.skill!=null?bp.plan.skill:u.cqcSkill!=null?+u.cqcSkill:.5,0,1);
 return S.fighterStance({fight:true,share:1,sk,longTwo:!!(o&&o.hands===2&&o.L>=.6),H:b.stature,hw:(g.hipW||.3)*.27},FST).hx;
};
/* (From life 7.336) Where a standing man's head, chest and belly are, off where they stand upright over his feet (his frame:
   forward, to his left, up), from his body as it was last made (the export, a step old at most). A blow's aim and the
   boxes it is met on go by it (melee-contact.ts), so a man leaning into his own blow, or down in his stance, is struck
   where he is, and a fist stops on the head that is drawn. Null with no body made this last tenth of a second, or with
   the fighter off: he is as he stands, over his feet. */
P.bodyShift=function(u     ,out     ){
 const c=u&&u.cqc,F=S.fighter;
 if(!c||!c.J||!F||!F.on||!F.struck||!F.struck.on||!MO.on||!MEN_ON()||!(this.time-c.t<.1))return null;
 const b=this.bodyOf?this.bodyOf(u):S.bodyOf(u),g=b.seg,J=c.J;
 const hz=b.stature-.115,nz=g.shoulderH+.05,cz=g.hipH+.6*(g.shoulderH-g.hipH),pz=g.hipH;
 const h=JI.head*3,n=JI.neck*3,ch=JI.chest*3,p=JI.pelvis*3;
 out.head[0]=J[h];out.head[1]=J[h+1];out.head[2]=J[h+2]-hz;
 out.chest[0]=(J[ch]+J[n])/2;out.chest[1]=(J[ch+1]+J[n+1])/2;out.chest[2]=(J[ch+2]-cz+J[n+2]-nz)/2;
 out.abdomen[0]=(J[p]+J[ch])/2;out.abdomen[1]=(J[p+1]+J[ch+1])/2;out.abdomen[2]=(J[p+2]-pz+J[ch+2]-cz)/2;
 return out;
};

/* (Cold steel 7.392) HIS PARTS AS THEY ARE. The blows meet a man's boxes (melee-contact.ts boxesOf), laid as he stands upright,
   and his body is not always upright: he leans, crouches, falls, lies and gets up again, and his body (the export, as
   bodyShift reads it) has each part where it is. For each part the boxes ride (his head, chest, belly, each arm and each
   leg, from its root to its end: the foot of his neck to his head, the chest to the neck, the pelvis to the chest, shoulder
   to wrist, hip to ankle): its root as he stands (a0) and now (a1), and M, which takes a place in it as he stands to where
   that place is now: the turn from the part as it stands to the part as it is (its length one way, his front square to
   it: both as melee-figure.ts partAxes finds them), and its length's stretch (a bent arm is shorter from shoulder to wrist
   than a hanging one); Mi undoes it, so a place struck on him now is said as he stands. As he stands: as the fighter's body
   stands him (poseInto: the hip joints .27 of his hips' breadth out, the shoulders' .4 of his shoulders'; the heights
   bodyShift reads). Null as bodyShift is. */
const BPK       =[['head','neck','head'],['chest','chest','neck'],['abdomen','pelvis','chest'],['lArm','lSh','lWr'],['rArm','rSh','rWr'],
 ['lLeg','lHip','lAn'],['rLeg','rHip','rAn']];
const cross3=(a     ,b     )=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
/* a part's own axes: along it (ax), his front square to it with a share of his up (so that it is never lost), the third */
function axesOf(ax     ,fr     ,up     ){
 const e1=unit(ax),fs=dot(fr,e1),us=dot(up,e1);
 let e2=[fr[0]-e1[0]*fs+.3*(up[0]-e1[0]*us),fr[1]-e1[1]*fs+.3*(up[1]-e1[1]*us),fr[2]-e1[2]*fs+.3*(up[2]-e1[2]*us)];
 e2=len(e2)>1e-6?unit(e2):unit(cross3(e1,Math.abs(e1[2])<.9?[0,0,1]:[1,0,0]));
 return[e1,e2,cross3(e1,e2)];
}
P.bodyParts=function(u     ,out     ){
 const c=u&&u.cqc,F=S.fighter;
 if(!c||!c.J||!F||!F.on||!F.struck||!F.struck.on||!MO.on||!MEN_ON()||!(this.time-c.t<.1))return null;
 const b=this.bodyOf?this.bodyOf(u):S.bodyOf(u),g=b.seg,J=c.J;
 const hw=(g.hipW||.3)*.27,sw=(g.shoulderW||.4)*.4,shz=g.shoulderH,pz=g.hipH,cz=pz+.6*(shz-pz),nz=shz+.05,hz=b.stature-.115;
 const wz=shz-g.upperArm-g.forearm,az=pz-g.thigh-g.shank;
 const R0     ={neck:[0,0,nz],head:[0,0,hz],chest:[0,0,cz],pelvis:[0,0,pz],lSh:[0,sw,shz],rSh:[0,-sw,shz],lWr:[0,sw,wz],rWr:[0,-sw,wz],
  lHip:[0,hw,pz],rHip:[0,-hw,pz],lAn:[0,hw,az],rAn:[0,-hw,az]};
 const at=(j     )=>{const o=JI[j]*3;return[J[o],J[o+1],J[o+2]];};
 /* his up and front now (pelvis to neck; across his shoulders to his left, and up: left x up is his front in his frame) */
 const up=unit(sub(at('neck'),at('pelvis'))),fr0=cross3(sub(at('lSh'),at('rSh')),up),fr=len(fr0)>1e-6?unit(fr0):[1,0,0];
 for(const [k,ja,jb] of BPK){
  const a0=R0[ja],b0=R0[jb],a1=at(ja),b1=at(jb),d0=sub(b0,a0),d1=sub(b1,a1),L0=len(d0),L1=len(d1);
  const E=axesOf(d0,[1,0,0],[0,0,1]),Fp=axesOf(len(d1)>1e-6?d1:d0,fr,up),kk=clamp(L1/Math.max(L0,1e-6),.4,1.4);
  const T=out[k]||(out[k]={a0:[0,0,0],a1:[0,0,0],M:new Array(9),Mi:new Array(9),R:new Array(9)});
  for(let i=0;i<3;i++){T.a0[i]=a0[i];T.a1[i]=a1[i];
   for(let j=0;j<3;j++){
    const r=Fp[0][i]*E[0][j]+Fp[1][i]*E[1][j]+Fp[2][i]*E[2][j];T.R[i*3+j]=r;
    T.M[i*3+j]=r+(kk-1)*Fp[0][i]*E[0][j];                  // the turn, after the stretch along the part as he stands
   }}
  /* Mi = (its stretch undone) after (its turn undone): the transpose of R, less the stretch along it */
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)T.Mi[i*3+j]=T.R[j*3+i]+(1/kk-1)*E[0][i]*Fp[0][j];
 }
 return out;
};

/* ---- the striking point at any moment (for contact at an event's exact time) -------------------------------------- */
P.bodyPointAt=function(u     ,t     ,along     ){
 const bp=u&&u._bp;if(!bp||!bp.plan||!bp.geo)return null;
 const c=chanAt(bp,t),c2=chanAt(bp,t-.001);
 const h=handAtT(bp.geo,c.x,t),h2=handAtT(bp.geo,c2.x,t-.001);
 /* along: another point of the object, m from his hands (the 6.4 review: the blade's inner part, when he is too close
    for its striking point to meet the body) */
 const p=toWorld(u,along!=null?add(h.grip,mul(h.dir,along)):h.tip,[0,0,0]),p2=toWorld(u,along!=null?add(h2.grip,mul(h2.dir,along)):h2.tip,[0,0,0]);
 return{p,v:[(p[0]-p2[0])*1000,(p[1]-p2[1])*1000,(p[2]-p2[2])*1000],phase:c.g?c.g.ph:'chamber'};
};

/* (Cold steel 7.392) the way what he holds lies at t on his plan: a unit vector in the world, from his hands toward its point
   (melee-contact.ts: the line a blade's wound lies along). null: no plan. Pure. */
P.bodyAxisAt=function(u     ,t     ){
 const bp=u&&u._bp;if(!bp||!bp.plan||!bp.geo)return null;
 const c=chanAt(bp,t),h=handAtT(bp.geo,c.x,t),D=DM(),a=u.angle||0,ca=D.cos(a),sa=D.sin(a),d=h.dir;
 return[d[0]*ca+d[1]*sa,d[0]*sa-d[1]*ca,d[2]];
};

/* ---- the world pushes the body ------------------------------------------------------------------------------------ */
P.bodyImpulse=function(u     ,channel     ,J     ,at     ){
 if(!u||!J||u.zombie||!ON())return;
 const t=at!=null?at:this.time;
 if(channel==='com'){if(this.manImpulse)this.manImpulse(u,{x:+J.x||0,y:+J.y||0},t,J.why||'blow');return;}
 const k=JI[channel];if(k===undefined)return;
 BM.stats.impulses++;
 const bp=stateOf(u);bp.hit={joint:channel,J:[+J.x||0,+J.y||0,+J.z||0],at:t,p:J.p||null};   // p: where it met him (world), when the giver knows
 /* the inverted pendulum about his ankles: an impulse at height h moves his centre of mass as J·h/(1.1·l) (l the
    centre of mass's height; 1.1 for the body's own inertia about its centre: EST) */
 const f=clamp((BM.jointZ[channel]||.55)/(1.1*.56),.4,1.6);
 if(this.manImpulse)this.manImpulse(u,{x:(+J.x||0)*f,y:(+J.y||0)*f},t,J.why||'blow');
 active(this,u);
};

/* ---- the export: u.cqc each step's end (men-balance.js's step-end hook calls it after the balance) ---------------- */
/* (From life 7.336) a wrist nearer its shoulder than the arm can fold (the difference of its two bones) put the elbow out along
   the line between them, further than the upper arm is long: 60 cm in one picture, as a fist at the chin passed the
   shoulder (most of the yard's arm jumps). The line is now no shorter than the fold and a hand's breadth, where the
   elbow is off to the side the pole says.
   An arm folded that far has its line from the way a folded arm lies (fold: forward and across his chest), the more the
   nearer the wrist is: the bearing of a wrist a few centimetres from its shoulder swings with every small movement of
   either, and the elbow swung with it (34 cm in a picture, a guard hand at the chin beside a shoulder that turned). */
function ik(S0     ,W     ,a     ,b     ,pole     ,fold      ){
 const d=sub(W,S0),l=len(d),lo=Math.abs(a-b)+.08,L=Math.max(lo,Math.min(l,a+b-1e-4));
 const u=fold&&l<lo?unit(add(d,mul(fold,lo-l))):unit(d);
 const x=(a*a-b*b+L*L)/(2*L),h=Math.sqrt(Math.max(0,a*a-x*x));
 const p=unit(sub(pole,mul(u,dot(pole,u))));
 return add(S0,add(mul(u,x),mul(p,h)));
}
function put(J     ,name     ,p     ){const i=JI[name]*3;J[i]=p[0];J[i+1]=p[1];J[i+2]=p[2];}
function rotZ(p     ,c     ,s     ){return[p[0]*c-p[1]*s,p[0]*s+p[1]*c,p[2]];}
/* ---- the body behind the hands (Motion 6.4.9) ---------------------------------------------------------------------
   The arms have always moved on the plan (the quintics above) while the trunk, the hips and the feet stood set, and a man
   between actions held his last pose like a statue. A blow is not thrown by the arms: the hips turn first, then the chest,
   then the arms and the blade (the proximal-to-distal sequence of every striking and throwing skill: Putnam 1993), the
   weight goes onto the front foot as the hands go out and back as they come in, and he breathes. So the body here is
   driven by the same plan as the hands, read a little ahead: the hips turn toward where the hands will be in 80 ms, the
   chest toward where they will be in 40 ms, the trunk leans out as they reach out and back as they rise, and the weight
   shifts with them; the knees bend because the feet stay planted while the hips move (the legs' own lengths). A man who
   never fought arms the blow (the gains are smaller); an expert puts his body behind it. The hands themselves are never
   moved by any of this: they are where the plan has them, which is where the contact meets them.
   Between actions he breathes, at a rate his arousal and his fatigue set, and his weight sways as a standing man's does,
   more when he is tired or frightened. Drawing only: nothing in the battle reads u.cqc's joints. */
const MO=S.bodyMotion=Object.assign(S.bodyMotion||{},{
 on:true,
 lead:{pelvis:.08,chest:.04},          // s the hips and the chest run ahead of the hands (EST, after Putnam 1993's sequence)
 yaw:{pelvis:.45,chest:.8,maxP:.55,maxC:.95,near:.18},   // of the hands' bearing off his front; caps (rad); m in front
 lean:{ext:.5,high:.25,min:-.1,max:.26},   // rad per metre the hands are out past a guard, per metre above the shoulder
 shift:{ext:.4,min:-.06,max:.12},     // m of weight onto the front foot per metre out (EST)
 skill:[.55,1],                        // the gains for a man who never fought .. an expert (EST: the novice arms it)
 stance:{len:[.2,.34],two:1.15,wid:[1.1,1.25],slide:.9,from:.04,trained:.4,   // ankle to ankle × stature; × half hip width
  takes:true,fights:.3,keeps:1.5},               // a man of this skill who puts his hands to a fight takes a fighting stance (melee-men.ts's trained)
 breath:{rest:13,perBpm:.25,max:44,amp:[.004,.012]},   // breaths a minute at rest (12-16) to heavy work (40-50); m
 sway:{amp:.006,f:[.21,.37]},          // m: quiet standing sways a few mm (EST), more with fatigue and fear
 blend:{sw:.12,carry:.45,raise:.2},
 /* every plan from where the hands are, in the battle itself (handAtT; a finished plan's hands are where it left them). OFF in
    6.4.9: measured, it takes from parries the help the old instant hands gave them (expert katana: 7 blows in 55 turned aside
    over eight duels, then none in 33), and the parry's own geometry must be made to hold first (a defender who steps or turns
    while his parry is up carries it off the line). Until then the drawing brings the hands across (handsFrom, below). */
 cont:{on:false,held:false},
 draw:{v:3.5,min:.06,max:.3,clear:.06},    // s: one plan's body into the next's; into and out of carrying it
 carry:{fwd:.22,lat:.08,z:.08,pitch:-.62}   // the object carried low in his hand, point forward and down (EST)
});
const DRAW=new WeakMap();               // the drawing's own memory per man: the plan before, when it changed, his breath
/* When the change shows: a plan is often dated back (an answer to his reaction time ago), but the pictures before it was
   made were drawn on the old one, so the drawing goes over from when it was made, never from earlier.
   (From life 7.336) "From when it was made" showed a blow that landed running on through the man it hit: the battle stops
   the hand at the moment it met (bodyStop, dated to that moment) a step after, and until that step's own time the old
   plan was drawn, the fist 7 cm into him and back in the next picture. The pictures of a step are drawn after it has
   run, up to its time, so what was drawn on the old plan ends at the step before (seen: his last export then), and
   the change shows from there. */
const swOf=(d     )=>Math.max(d.sw,d.seen!=null?d.seen:d.made!=null?d.made:-1e9);
const drawOf=(u     )=>{let d=DRAW.get(u);if(!d)DRAW.set(u,d={prev:null,sw:-1e9,none:true,br:null,J:null,J0:null,wR:null,wL:null,made:null,seen:null,te:null,dvP:null,dv0:null,dvL:null});return d;};
/* (From life 7.336) how far a blow's recorded body carries his neck from where it is in his stance (fb: fighter.ts's; zn: his
   neck above his hips). The hand that is not striking is a guard at his chin and goes with his head: the same in the
   drawing and where the contact meets that hand (P.bodyOffHand). */
function rideOf(fb     ,zn     ){const D=DM(),cl=D.cos(fb.lf);return[fb.px+zn*D.sin(fb.lf),fb.py+zn*cl*D.sin(fb.ls),fb.pz+zn*(cl*D.cos(fb.ls)-1)];}
/* (From life 7.336) a hand cannot be somewhere else at once. What each wrist is on (a plan, what he carries, its rest at his
   chest or at his chin) is kept by the export with where the wrist was drawn; when that changes and the new place is
   not where the hand was, it goes there as a reach: from where it was drawn, its time by the distance at a fast reach's
   speed (MO.draw), done before a blow lands. handsFrom above does this from one plan to the next; this is for the
   changes it does not see: a bare hand from its rest onto a plan and back (which had no carry to go between), a hand
   coming onto a hilt, a plan changed again before the hands were across. d: the drawing's memory of him; W: where the
   wrist's own source has it now; the offset to draw it by is returned (null: none). Only the export (adv) writes. */
function reach(d     ,name     ,key     ,W     ,t     ,adv     ,plan     ){
 let m=d[name];
 if(!m){if(!adv)return null;m=d[name]={key,p:[W[0],W[1],W[2]],t,x:null};return null;}
 if(adv){
  if(m.key!==key&&t-m.t<.1){
   const off=sub(m.p,W),dist=len(off);
   if(dist>.01){
    let T=clamp(dist/MO.draw.v,MO.draw.min,MO.draw.max);
    if(plan&&plan.kind==='strike')T=Math.min(T,Math.max(.02,plan.tContact-MO.draw.clear-m.t));
    m.x={t0:m.t,T,off};
   }else m.x=null;
  }
  m.key=key;
 }
 let o=null;
 const x=m.x;
 if(x){const s=(t-x.t0)/x.T;if(s<1)o=mul(x.off,1-mj5(s));else if(adv)m.x=null;}
 if(adv){m.p[0]=W[0]+(o?o[0]:0);m.p[1]=W[1]+(o?o[1]:0);m.p[2]=W[2]+(o?o[2]:0);m.t=t;}
 return o;
}
const EMPTY={plan:null,geo:null,segs:null,objKey:null};
const mj5=(x     )=>{x=clamp(x,0,1);return x*x*x*(10+x*(-15+6*x));};
/* where the hands work on a plan at time t, in his frame: a third of the way up what they hold */
function workAt(geo     ,segs     ,t     ){
 const c=chanAt({segs},t),h=handAtT(geo,c.x,t);
 return add(h.grip,mul(sub(h.tip,h.grip),.35));
}
function driveOf(m     ,geo     ,segs     ,t     ,sk     ,out     ){
 const wp=workAt(geo,segs,t+MO.lead.pelvis),wc=workAt(geo,segs,t+MO.lead.chest),n=MO.yaw.near;
 const bear=(w     )=>Math.atan2(w[1],Math.max(n,w[0])),ext=(w     )=>Math.hypot(w[0],w[1])-.42*m.arm;
 const k=MO.skill[0]+(MO.skill[1]-MO.skill[0])*sk;
 out.yP=clamp(MO.yaw.pelvis*bear(wp)*k,-MO.yaw.maxP,MO.yaw.maxP);
 out.yC=clamp(MO.yaw.chest*bear(wc)*k,-MO.yaw.maxC,MO.yaw.maxC);
 out.lean=clamp((MO.lean.ext*ext(wc)-MO.lean.high*Math.max(0,wc[2]-m.shz))*k,MO.lean.min,MO.lean.max);
 out.w=clamp(MO.shift.ext*ext(wp)*k,MO.shift.min,MO.shift.max);
 return out;
}
const Z4=()=>({yP:0,yC:0,lean:0,w:0,dz:0});
/* what he carries with no plan: low in his right hand, point forward and down */
function carryOf(m     ,key     ,pz     ,hw     ){
 if(key==null)return null;
 const o=objOf(key);if(!(o.hit>0))return null;
 const C=MO.carry,D=DM(),gr=[C.fwd,-(hw+C.lat),pz+C.z],dir=[D.cos(C.pitch),-.12,D.sin(C.pitch)],l=len(dir);
 return{grip:gr,tip:add(gr,mul(dir,o.hit/l)),dir:mul(dir,1/l)};
}
/* The hands across, in the drawing (Motion 6.4.9, while MO.cont is off): a new plan whose path starts somewhere other than
   where his hands were drawn at the change brings them there over a moment, at about a fast reach's speed; always done
   before a blow's contact (by MO.draw.clear), so where it lands is drawn where it lands. */
function handsFrom(dr     ,bp     ,t     ,h     ){
 if(MO.cont.on||!dr||!dr.prev||!dr.prev.geo||!bp.plan||!h.grip)return h;
 /* a moment drawn before the change (the picture runs up to a step behind the battle): the plan he was on then */
 const sw=swOf(dr);
 if(t<sw){const pc=chanAt(dr.prev,t);return handAtT(dr.prev.geo,pc.x,t);}
 if(!dr.hf||dr.hf.sw!==sw||dr.hf.plan!==bp.plan){
  const pc=chanAt(dr.prev,sw),o=handAtT(dr.prev.geo,pc.x,sw),c0=chanAt(bp,sw),n0=handAtT(bp.geo,c0.x,sw);
  const d=len(sub(n0.grip,o.grip)),ang=Math.acos(clamp(dot(n0.dir,o.dir),-1,1));
  let T=clamp(Math.max(d/MO.draw.v,ang*.08),MO.draw.min,MO.draw.max);
  if(bp.plan.kind==='strike')T=Math.min(T,Math.max(.02,bp.plan.tContact-MO.draw.clear-sw));
  dr.hf={sw,plan:bp.plan,grip:o.grip,dir:o.dir,T,far:d>.01||ang>.03};
 }
 const F=dr.hf;if(!F.far||t>=sw+F.T)return h;
 const w=mj5((t-sw)/F.T),grip=add(F.grip,mul(sub(h.grip,F.grip),w)),dir=unit(add(mul(F.dir,1-w),mul(h.dir,w)));
 return{grip,tip:add(grip,mul(dir,len(sub(h.tip,h.grip)))),dir};
}
/* where: {x, y, f} his place and facing as he is drawn at t (the figure's, between two steps), else the battle's now;
   adv: this is the export, the one pose a step that moves his feet's memory on (fighter.ts). */
const FST     ={},FB     ={},GQ=[0,0,0];
/* ---- (From life 7.336) nothing through anything: his arms kept out of his own body and out of another man's --------------- *
   The pose puts each hand where his plan or his guard has it and bends the elbow to suit; nothing in that knows his own
   chest is in the way, or another man. Each part of a man is a rounded rod: a line between two joints with a radius,
   the width the figure draws (S.trunkThick here, kit.ts S.limbsOf for his limbs in their sleeves). Two rods are through
   each other by
        depth = rA + rB - d        d: the least distance between their two lines (segNear)
   Where a forearm with its hand is in a rod it must stay out of, it is moved out along the line between the two nearest
   points by that depth, shared between its elbow and its wrist by where along it the touch is, and his bones are made
   their own lengths again; a few passes, since moving out of one can move into the next. His own trunk, head and
   thighs give no way, nor another man's; where two men's arms meet each gives half, reckoned from where the other's
   arm would be at this same moment with nothing in its way (his pose made again without this pass), so the two
   halves make the whole and neither waits a step on the other: against his last export a punching arm was 10 cm
   behind itself. A hand that holds something stays on it and gives no way. Measured before, two trained men boxing: a limb
   2 cm or more inside the other man in a third of all pictures after they kept their distance (forearm through
   forearm), and a man's own forearm in his own chest in a tenth. */
const KO     =MO.keep={on:true,gap:.004,passes:5,near:2.2,fresh:.1,hand:.6,
 lean:.35,      // rad: (From life 7.336) the most he leans back from the hips to keep his head and chest out of the other man's (EST)
 yield:true,    // (From life 7.336) where arms meet arms, one man gives way against the other's as drawn (false: each gives half)
 knees:true,knee:.8,kneeSteps:8,   // (From life 7.336) a knee turned aside out of a leg, by at most this (rad), tried in this many steps
                                   // each way (EST: a knee turns out or in about this far over a planted foot)
 stats:{calls:0,moved:0,leant:0,knees:0}};
const KJ=new Float32Array(48);
const KL     ={thigh:[0,0],shin:[0,0],upper:[0,0],fore:[0,0],foreBare:[0,0],neck:0,hips:0},KT     ={},KV     ={},KN     ={s:0,t:0,d:0,x:0,y:0,z:0};
const KS       =[];for(let i=0;i<24;i++)KS.push({ax:0,ay:0,az:0,bx:0,by:0,bz:0,r:0,k:1,fx:0,fy:0,fz:0});
/* How thick his trunk, head and hand are (radii, m): the figure draws these (melee-figure.ts build), and arms are kept
   out of them. The trunk is thicker with fat than the limbs are (EST: the standard man's 18 % sets the scale). */
S.trunkThick=function(b     ,out      ){
 const G=b.girth||1,T=G*Math.max(.85,Math.min(1.45,1+1.2*((b.fat==null?.18:b.fat)-.18))),o=out||{};
 o.T=T;o.abdomen=.135*T;o.thorax=.15*T;o.head=((b.seg&&b.seg.head)||.23)*.5*(b.box&&b.box.head?Math.min(1.1,b.box.head):1);o.hand=.0375*G;
 return o;
};
/* the least distance between two pieces of line, where on each (s on the first, t on the second), and the way from the
   second to the first (Ericson, Real-Time Collision Detection, 5.1.9) */
function segNear(p0x     ,p0y     ,p0z     ,p1x     ,p1y     ,p1z     ,q     ,o     ){
 const d1x=p1x-p0x,d1y=p1y-p0y,d1z=p1z-p0z,d2x=q.bx-q.ax,d2y=q.by-q.ay,d2z=q.bz-q.az,rx=p0x-q.ax,ry=p0y-q.ay,rz=p0z-q.az;
 const a=d1x*d1x+d1y*d1y+d1z*d1z,e=d2x*d2x+d2y*d2y+d2z*d2z,f=d2x*rx+d2y*ry+d2z*rz;
 let s=0,tt=0;
 if(a<=1e-9&&e<=1e-9){s=0;}
 else if(a<=1e-9)tt=clamp(f/e,0,1);
 else{
  const c=d1x*rx+d1y*ry+d1z*rz;
  if(e<=1e-9)s=clamp(-c/a,0,1);
  else{
   const bb=d1x*d2x+d1y*d2y+d1z*d2z,den=a*e-bb*bb;
   s=den>1e-12?clamp((bb*f-c*e)/den,0,1):0;tt=(bb*s+f)/e;
   if(tt<0){tt=0;s=clamp(-c/a,0,1);}else if(tt>1){tt=1;s=clamp((bb-c)/a,0,1);}
  }
 }
 o.s=s;o.t=tt;o.x=rx+d1x*s-d2x*tt;o.y=ry+d1y*s-d2y*tt;o.z=rz+d1z*s-d2z*tt;o.d=Math.sqrt(o.x*o.x+o.y*o.y+o.z*o.z);
 return o;
}
/* the man nearest him whose body the battle has a pose of, close enough to touch (found each step by the export) */
function nearMan(sim     ,u     ){
 const A=sim._bodyActive;if(!A||A.size<2)return null;
 let best=null,bd=KO.near*KO.near;
 for(const v of A){if(v===u||!v.cqc||!v.cqc.J)continue;const dx=v.x-u.x,dy=v.y-u.y,d=dx*dx+dy*dy;if(d<bd){bd=d;best=v;}}
 return best;
}
/* (From life 7.336) Where the two men's arms meet, one gives way: his arms are kept out of the other's as the other will be
   drawn (that man's own keep-out, which leaves this man's arms to him), so both are drawn clear. Each had given half
   against where the other's arm would be with nothing in the way, and wherever both had also moved for something else
   (off a head, off a chest: 8 to 20 cm) they went through each other again, 4 to 8 cm deep in a picture in thirty. The
   one who gives way is the one with the lower id; the other is posed first, inside this one's pose (KJF), and once. */
const KJF=new Float32Array(48),KQ     ={ax:0,ay:0,az:0,bx:0,by:0,bz:0,r:0,k:1,fx:0,fy:0,fz:0};
const KR       =[];for(let i=0;i<6;i++)KR.push({ax:0,ay:0,az:0,bx:0,by:0,bz:0,r:0,k:1});
const KP=[0,0,0],LEAN     ={th:0,nx:0,ny:0,px:0,py:0,pz:0},UPPER=['chest','neck','head','lSh','lEl','lWr','rSh','rEl','rWr'];
let NEST=false;
const yieldsTo=(u     ,v     )=>!v.zombie&&(typeof u.id==='number'&&typeof v.id==='number'?u.id<v.id:String(u.id)<String(v.id));
/* a point of his frame leant as keepOut last leant him: what he holds goes with his hands */
function leanPt(p     ){
 const D=DM(),c=D.cos(LEAN.th),s=D.sin(LEAN.th),rx=p[0]-LEAN.px,ry=p[1]-LEAN.py,rz=p[2]-LEAN.pz,h=rx*LEAN.nx+ry*LEAN.ny,h2=h*c+rz*s;
 return[LEAN.px+rx+(h2-h)*LEAN.nx,LEAN.py+ry+(h2-h)*LEAN.ny,LEAN.pz-h*s+rz*c];
}
function keepOut(sim     ,u     ,b     ,J     ,t     ,flat     ,fixL     ,fixR     ){
 const v=flat?null:nearMan(sim,u),cv=v&&v.cqc,fresh=!!(cv&&t-cv.t<KO.fresh+.1),yields=fresh&&KO.yield&&!NEST&&yieldsTo(u,v);
 /* his pose at this same moment: for the man who gives way, as he will be drawn (made first: it uses what follows here);
    else with his arms where they would be with nothing in the way */
 let R     =null,VJ=KJ;
 if(yields){
  NEST=true;
  try{const r=poseInto(sim,v,v._bp||EMPTY,t,KJF,null,false,false);R={grip:r.grip,key:r.key,two:r.two,side:r.side};}finally{NEST=false;}
  VJ=KJF;
 }else if(fresh)R=poseInto(sim,v,v._bp||EMPTY,t,KJ,null,false,true);
 LEAN.th=0;
 const g=b.seg,TT=S.trunkThick(b,KT),LW=S.limbsOf?S.limbsOf(b,'issue',KL):null,D=DM();
 const rE=LW?LW.fore[0]/2:.05,rW=Math.max(LW?LW.fore[1]/2:.04,TT.hand),rU=LW?(LW.upper[0]+LW.upper[1])/4:.05,rTh=LW?(LW.thigh[0]+LW.thigh[1])/4:.08;
 const hl=KO.hand*(g.hand||.19);
 KO.stats.calls++;
 const vb=R?(sim.bodyOf?sim.bodyOf(v):S.bodyOf(v)):null,VT=vb?S.trunkThick(vb,KV):null;
 const rSh=LW?(LW.shin[0]+LW.shin[1])/4:.06,VW=vb&&S.limbsOf?S.limbsOf(vb,'issue',KL):null;   // (his own read first: KL holds both)
 const vE=VW?VW.fore[0]/2:.05,vU=VW?(VW.upper[0]+VW.upper[1])/4:.05,vTh=VW?(VW.thigh[0]+VW.thigh[1])/4:.08,vSh=VW?(VW.shin[0]+VW.shin[1])/4:.06;
 const cu=D.cos(u.angle||0),su=D.sin(u.angle||0),cw=R?D.cos(v.angle||0):1,sw=R?D.sin(v.angle||0):0;
 /* a point of his, from his frame into this man's */
 const into=(x     ,y     ,z     ,q     ,end     )=>{
  const wx=v.x+x*cw+y*sw-u.x,wy=v.y+x*sw-y*cw-u.y,X=wx*cu+wy*su,Y=wx*su-wy*cu;
  if(end){q.bx=X;q.by=Y;q.bz=z;}else{q.ax=X;q.ay=Y;q.az=z;}
 };
 /* (From life 7.336) his head and chest out of the other man's head, chest and middle: he leans back from his hips, by half
    of where they meet as the other would stand, or, giving way, by what is left of it as the other will be drawn. Two
    men who threw at the same moment had met head through head, 11 cm deep. A point h above his hips goes back about h
    times the angle; the most he leans for it is KO.lean. */
 if(R&&KO.lean>0){
  const share=yields?1:.5,pv=JI.pelvis*3,px=J[pv],py=J[pv+1],pz=J[pv+2];
  into(0,0,0,KQ,0);const ol=Math.hypot(KQ.ax,KQ.ay)||1,ox=-KQ.ax/ol,oy=-KQ.ay/ol;
  let need=0,nx=0,ny=0,hc=1;
  for(let a=0;a<3;a++){
   const A0=(a===0?JI.head:a===1?JI.chest:JI.pelvis)*3,A1=(a===0?JI.head:a===1?JI.neck:JI.chest)*3,ra=a===0?TT.head:a===1?TT.thorax:TT.abdomen;
   for(let c=0;c<3;c++){
    const B0=(c===0?JI.head:c===1?JI.chest:JI.pelvis)*3,B1=(c===0?JI.head:c===1?JI.neck:JI.chest)*3;
    into(VJ[B0],VJ[B0+1],VJ[B0+2],KQ,0);into(VJ[B1],VJ[B1+1],VJ[B1+2],KQ,1);KQ.r=c===0?VT.head:c===1?VT.thorax:VT.abdomen;
    segNear(J[A0],J[A0+1],J[A0+2],J[A1],J[A1+1],J[A1+2],KQ,KN);
    const dep=(ra+KQ.r+KO.gap-KN.d)*share,h=J[A0+2]+(J[A1+2]-J[A0+2])*KN.s-pz;
    if(!(dep>0)||h<.15)continue;
    /* out along the line between them where it lies across; straight up or down, or right through: away from the other */
    const hn=Math.hypot(KN.x,KN.y),across=hn>.3*KN.d&&hn>1e-6,w=across?dep*KN.d/hn:dep;
    if(w/h>need/hc){need=w;hc=h;nx=across?KN.x/hn:ox;ny=across?KN.y/hn:oy;}
   }
  }
  if(need>0){
   const th=Math.min(KO.lean,need/hc),c=D.cos(th),s=D.sin(th);
   for(const nm of UPPER){const o=JI[nm]*3,rx=J[o]-px,ry=J[o+1]-py,rz=J[o+2]-pz,h=rx*nx+ry*ny,h2=h*c+rz*s;J[o]+=(h2-h)*nx;J[o+1]+=(h2-h)*ny;J[o+2]=pz-h*s+rz*c;}
   LEAN.th=th;LEAN.nx=nx;LEAN.ny=ny;LEAN.px=px;LEAN.py=py;LEAN.pz=pz;KO.stats.leant++;
  }
 }
 /* (From life 7.336) his knees out of the other man's legs and out of his own other leg: a knee turns aside about the line
    from his hip to his ankle (the foot stays where it is), by as little as clears it, the first way that does. The man
    who gives way turns his against the other's as drawn, so whatever the other has turned is not turned twice. Two
    men's leading knees, bent forward over their feet, met between them when they stood 0.8 m apart: 11 cm deep. */
 if(R&&KO.knees){
  for(let side=0;side<2;side++){
   const H=(side?JI.rHip:JI.lHip)*3,Kn=(side?JI.rKn:JI.lKn)*3,A=(side?JI.rAn:JI.lAn)*3;
   let m2=0;
   const put=(i     ,j     ,r     ,own     )=>{
    const q=KR[m2++],a=JI[i]*3,c=JI[j]*3;
    if(own){q.ax=J[a];q.ay=J[a+1];q.az=J[a+2];q.bx=J[c];q.by=J[c+1];q.bz=J[c+2];}else{into(VJ[a],VJ[a+1],VJ[a+2],q,0);into(VJ[c],VJ[c+1],VJ[c+2],q,1);}
    q.r=r;
   };
   put('lHip','lKn',vTh,false);put('rHip','rKn',vTh,false);put('lKn','lAn',vSh,false);put('rKn','rAn',vSh,false);
   put(side?'lHip':'rHip',side?'lKn':'rKn',rTh,true);put(side?'lKn':'rKn',side?'lAn':'rAn',rSh,true);
   const hx=J[H],hy=J[H+1],hz=J[H+2],ax=J[A]-hx,ay=J[A+1]-hy,az=J[A+2]-hz,al=Math.hypot(ax,ay,az);
   if(!(al>.05))continue;
   const ux=ax/al,uy=ay/al,uz=az/al,kx=J[Kn]-hx,ky=J[Kn+1]-hy,kz=J[Kn+2]-hz,p=kx*ux+ky*uy+kz*uz,rx=kx-p*ux,ry=ky-p*uy,rz=kz-p*uz;
   const wx=uy*rz-uz*ry,wy=uz*rx-ux*rz,wz=ux*ry-uy*rx;
   /* the deepest his thigh and shin lie in any of them, the knee turned phi about the line */
   const deep=(phi     )=>{
    const c=D.cos(phi),s=D.sin(phi);KP[0]=hx+p*ux+rx*c+wx*s;KP[1]=hy+p*uy+ry*c+wy*s;KP[2]=hz+p*uz+rz*c+wz*s;
    let worst=0;
    for(let i=0;i<m2;i++){
     const q=KR[i];
     segNear(hx,hy,hz,KP[0],KP[1],KP[2],q,KN);let d=rTh+q.r+KO.gap-KN.d;if(d>worst)worst=d;
     segNear(KP[0],KP[1],KP[2],J[A],J[A+1],J[A+2],q,KN);d=rSh+q.r+KO.gap-KN.d;if(d>worst)worst=d;
    }
    return worst;
   };
   let best=0,bd=deep(0);
   for(let k=1;k<=KO.kneeSteps&&bd>1e-4;k++)for(const sg of [1,-1]){const phi=sg*k*KO.knee/KO.kneeSteps,d=deep(phi);if(d<bd-1e-4){bd=d;best=phi;}}
   if(best){deep(best);J[Kn]=KP[0];J[Kn+1]=KP[1];J[Kn+2]=KP[2];KO.stats.knees++;}
  }
 }
 /* his front, for a rod his arm has gone right through: out the way he faces */
 const ls=JI.lSh*3,rs=JI.rSh*3;let fx=J[ls+1]-J[rs+1],fy=-(J[ls]-J[rs]);const fl=Math.hypot(fx,fy)||1;fx/=fl;fy/=fl;
 let n=0;
 const own=(i     ,j     ,r     )=>{const q=KS[n++],a=JI[i]*3,c=JI[j]*3;q.ax=J[a];q.ay=J[a+1];q.az=J[a+2];q.bx=J[c];q.by=J[c+1];q.bz=J[c+2];q.r=r;q.k=1;q.fx=fx;q.fy=fy;q.fz=0;};
 own('pelvis','chest',TT.abdomen);own('chest','neck',TT.thorax);own('head','head',TT.head);own('lHip','lKn',rTh);own('rHip','rKn',rTh);
 const nOwn=n;
 if(R){
  const vObj=!!(R.grip&&R.key!=null);
  const ch=JI.chest*3,mx=J[ch],my=J[ch+1],mz=J[ch+2];
  const oth=(i     ,j     ,r     ,k     )=>{
   const q=KS[n++],a=JI[i]*3,c=JI[j]*3;into(VJ[a],VJ[a+1],VJ[a+2],q,0);into(VJ[c],VJ[c+1],VJ[c+2],q,1);q.r=r;q.k=k;
   /* gone right through one of his: back toward this man's own chest */
   const hx=mx-(q.ax+q.bx)/2,hy=my-(q.ay+q.by)/2,hz=mz-(q.az+q.bz)/2,h=Math.hypot(hx,hy,hz)||1;q.fx=hx/h;q.fy=hy/h;q.fz=hz/h;
   return q;
  };
  oth('pelvis','chest',VT.abdomen,1);oth('chest','neck',VT.thorax,1);oth('head','head',VT.head,1);
  oth('lHip','lKn',vTh,1);oth('rHip','rKn',vTh,1);oth('lKn','lAn',vSh,1);oth('rKn','rAn',vSh,1);
  /* his arms with their hands: the man who gives way keeps out of all of them as they will be drawn; the other out of his
     upper arms (where a fist stops on a shoulder, only the man whose fist it is can give), and of a forearm only whose
     hand holds something, which gives no way (with KO.yield false, each gave half of the rest against where the
     other's would be with nothing in the way) */
  for(let k=0;k<2;k++){
   const held=vObj&&(R.two||R.side===(k?'R':'L'));
   oth(k?'rSh':'lSh',k?'rEl':'lEl',vU,1);
   if(!(yields||held||!KO.yield))continue;
   const q=oth(k?'rEl':'lEl',k?'rWr':'lWr',Math.max(vE,VT.hand),yields||held?1:.5);
   const ex=q.bx-q.ax,ey=q.by-q.ay,ez=q.bz-q.az,el=Math.hypot(ex,ey,ez)||1,vh=KO.hand*((vb.seg&&vb.seg.hand)||.19);
   q.bx+=ex/el*vh;q.by+=ey/el*vh;q.bz+=ez/el*vh;
  }
 }
 let any=false;
 for(let side=0;side<2;side++){
  if(side?fixR:fixL)continue;
  const so=(side?JI.rSh:JI.lSh)*3,eo=(side?JI.rEl:JI.lEl)*3,wo=(side?JI.rWr:JI.lWr)*3;
  const sx=J[so],sy=J[so+1],sz=J[so+2];let ex=J[eo],ey=J[eo+1],ez=J[eo+2],wx=J[wo],wy=J[wo+1],wz=J[wo+2];
  const L1=Math.hypot(ex-sx,ey-sy,ez-sz),L2=Math.hypot(wx-ex,wy-ey,wz-ez);if(!(L1>.05&&L2>.05))continue;
  /* his own other forearm with its hand: the left gives half to where the right would be, the right the rest */
  let m=n;
  {const q=KS[m++],a=(side?JI.lEl:JI.rEl)*3,c=(side?JI.lWr:JI.rWr)*3,ox=J[c]-J[a],oy=J[c+1]-J[a+1],oz=J[c+2]-J[a+2],ol=Math.hypot(ox,oy,oz)||1;
   q.ax=J[a];q.ay=J[a+1];q.az=J[a+2];q.bx=J[c]+ox/ol*hl;q.by=J[c+1]+oy/ol*hl;q.bz=J[c+2]+oz/ol*hl;q.r=rW;q.k=side?1:.5;q.fx=fx;q.fy=fy;q.fz=0;}
  let moved=false;
  for(let pass=0;pass<KO.passes;pass++){
   let hit=false;
   for(let i=0;i<m;i++){
    const q=KS[i],k1=(L2+hl)/L2;
    /* his forearm with its hand, from his elbow to his knuckles */
    segNear(ex,ey,ez,ex+(wx-ex)*k1,ey+(wy-ey)*k1,ez+(wz-ez)*k1,q,KN);
    const sp=KN.s*k1,dep=((sp<1?rE+(rW-rE)*sp:rW)+q.r+KO.gap-KN.d)*q.k;
    if(dep>1e-5){
     /* out along the line between the nearest points; through its middle, the way set for it, joined without a jump */
     const lack=Math.max(0,.5*q.r-KN.d);let nx=KN.x+q.fx*lack,ny=KN.y+q.fy*lack,nz=KN.z+q.fz*lack;const nl=Math.hypot(nx,ny,nz);
     if(nl>1e-6){
      nx/=nl;ny/=nl;nz/=nl;
      const wE=1-sp,wW=sp,kk=dep/(wE*wE+wW*wW);
      ex+=nx*kk*wE;ey+=ny*kk*wE;ez+=nz*kk*wE;wx+=nx*kk*wW;wy+=ny*kk*wW;wz+=nz*kk*wW;hit=true;
     }
    }
    /* his upper arm against another man (his own trunk carries it) */
    if(i>=nOwn&&i<n){
     segNear(sx,sy,sz,ex,ey,ez,q,KN);
     const du=(rU+q.r+KO.gap-KN.d)*q.k;
     if(du>1e-5&&KN.s>.15&&KN.d>1e-6){const kk=du/(KN.s*KN.d);ex+=KN.x*kk;ey+=KN.y*kk;ez+=KN.z*kk;wx+=KN.x*kk;wy+=KN.y*kk;wz+=KN.z*kk;hit=true;}
    }
    if(hit){
     /* his bones their own lengths again: the elbow about his shoulder, the wrist about the elbow */
     let l=Math.hypot(ex-sx,ey-sy,ez-sz)||1;ex=sx+(ex-sx)*L1/l;ey=sy+(ey-sy)*L1/l;ez=sz+(ez-sz)*L1/l;
     l=Math.hypot(wx-ex,wy-ey,wz-ez)||1;wx=ex+(wx-ex)*L2/l;wy=ey+(wy-ey)*L2/l;wz=ez+(wz-ez)*L2/l;
    }
   }
   if(!hit)break;
   moved=true;
  }
  if(moved){J[eo]=ex;J[eo+1]=ey;J[eo+2]=ez;J[wo]=wx;J[wo+1]=wy;J[wo+2]=wz;any=true;}
 }
 if(any)KO.stats.moved++;
}
function poseInto(sim     ,u     ,bp     ,t     ,J     ,where      ,adv      ,raw      ){
 const b=sim.bodyOf?sim.bodyOf(u):S.bodyOf(u),g=b.seg,H=b.stature,D=DM();
 const st=(u.mbal&&u.mbal.stance)||'square',fight=st!=='square';
 const FT=MO.on&&MEN_ON()&&S.fighter&&S.fighter.on&&S.fighterStance?S.fighter:null;
 /* (From life 7.336) how far into his stance he is: going into it and out of it take him a moment (fighter.ts) */
 const inSt=FT?S.fighterShare(u,t,fight,!!adv):fight?1:0;
 const ph=u._ph!=null?u._ph:1,drop=inSt*.05*H+(ph<1?(1-Math.max(ph,.55))*.9*g.hipH:0);
 /* (From life 7.336) his joints are where the figure has them standing (melee-figure.ts standPose: the hip joints .27 of his
    hips' breadth out, the shoulder joints .4 of his shoulders'). The fighting body had them at the outside of his
    hips and of his shoulders: 36 cm between the heads of his thighs where a man has about 19, his feet under them
    41 cm apart, and a man who went from standing to fighting grew that much wider. hb: half his hips' breadth, which
    what he carries at his side still clears. */
 const hb=(g.hipW||.3)/2,hw=FT?(g.hipW||.3)*.27:hb,sw=FT?(g.shoulderW||.4)*.4:(g.shoulderW||.4)/2;
 const pz0=g.hipH-drop,shz0=g.shoulderH-drop;
 const mo=MO.on&&MEN_ON(),dr=DRAW.get(u)||null;
 const c=bp.segs?chanAt(bp,t):null;
 let gr=null,tip=null,dir=null;
 if(bp.geo&&c){const h=handsFrom(DRAW.get(u),bp,t,handAtT(bp.geo,c.x,t));gr=h.grip;tip=h.tip;dir=h.dir;}
 const side=bp.plan&&bp.plan.side==='L'?'L':'R',two=bp.plan&&bp.plan.hands===2;
 const sk=clamp(bp.plan&&bp.plan.skill!=null?bp.plan.skill:u.cqcSkill!=null?+u.cqcSkill:.5,0,1);
 const m={shz:shz0,arm:g.arm,H};
 /* the body's drive: the plan he is on, blended in from the one before it (a new plan's look-ahead is not the old one's) */
 let dv     =Z4();
 const key=bp.plan?bp.objKey:(bp.objKey!=null?bp.objKey:u.meleeObj||null);
 let carry=null,from=null,fs=1;
 const o=key!=null?objOf(key):null,longTwo=!!(o&&o.hands===2&&o.L>=.6);
 /* (From life 7.336) how he stands is fighter.ts's when it is on: the leading foot his own, not the striking hand's; the
    length and the turn of it a recorded fighter's, on the battle's own width and drop. And under a straight blow his
    body is the recorded man's, not the hands' bearing: the export tells fighter.ts what his hands are on, and it
    answers at any drawn moment with what his blows add */
 const fst=FT?S.fighterStance({fight,share:inSt,sk,longTwo,H,hw},FST):null;
 let fb     =null,rec=false,recWas=false;
 if(fst){
  const str=!!(bp.plan&&bp.plan.kind==='strike'&&bp.geo&&bp.geo.type==='line'&&bp.plan.tech!=='stamp');
  if(adv)S.fighterBlowStep(u,t,bp.plan,c&&c.g?c.g.ph:null,dr?(dr.seen!=null?dr.seen:dr.made):null,
   str?{hx:bp.geo.G[0]+bp.geo.dir[0]*(bp.plan.path||0),hy:bp.geo.G[1]+bp.geo.dir[1]*(bp.plan.path||0),hz:bp.geo.G[2]+bp.geo.dir[2]*(bp.plan.path||0),L:g.upperArm+g.forearm+g.hand*.5,sw,hs:g.shoulderH-g.hipH,shz:g.shoulderH,two,sk}:null,fst);
  if(S.fighterBlowAt(u,t,fst,FB))fb=FB;
  /* a blow whose body is the recorded one has no drive of the old kind, now or as the plan before this one */
  const L=S.fighterBlows(u);
  if(L)for(const e of L){if(e.plan===bp.plan)rec=true;if(dr&&dr.prev&&e.plan===dr.prev.plan)recWas=true;}
 }
 if(mo){
  if(bp.plan&&bp.geo&&!rec)driveOf(m,bp.geo,bp.segs,t,sk,dv);
  stoopInto(bp,t,dv);   // (Cold steel 7.392) bent to one low, as the plan was laid
  /* (From life 7.336) his body goes over from where it was drawn (kept by the export), not from where the plan before would
     have had it: a plan given up a step after it was made (he chose a blow and the other stepped off) was itself
     still going over from the one before, and the body under it jumped to where that plan alone would have put it
     (his chest 12 degrees in a picture). */
  const dm=FT?(adv?drawOf(u):dr):null;
  if(dm&&adv&&dm.dvP!==dm.prev){dm.dvP=dm.prev;dm.dv0=dm.dvL?{yP:dm.dvL.yP,yC:dm.dvL.yC,lean:dm.dvL.lean,w:dm.dvL.w,dz:dm.dvL.dz||0}:null;}
  if(dm&&dm.dv0&&dm.dvP===dm.prev){
   if(t-swOf(dm)<MO.blend.sw){const pv=dm.dv0,s=mj5((t-swOf(dm))/MO.blend.sw);for(const k in dv)dv[k]=pv[k]+(dv[k]-pv[k])*s;}
  }else if(dr&&dr.prev&&t-swOf(dr)<MO.blend.sw){
   const pv=recWas?Z4():driveOf(m,dr.prev.geo,dr.prev.segs,t,sk,Z4()),s=mj5((t-swOf(dr))/MO.blend.sw);
   stoopInto(dr.prev,t,pv);
   for(const k in dv)dv[k]=pv[k]+(dv[k]-pv[k])*s;
  }
  if(dm&&adv){const L=dm.dvL||(dm.dvL={yP:0,yC:0,lean:0,w:0,dz:0});L.yP=dv.yP;L.yC=dv.yC;L.lean=dv.lean;L.w=dv.w;L.dz=dv.dz;}
  /* no plan: what he holds is carried low; coming out of a plan into the carry, or raising it from the carry into one,
     the hands go between the two over a moment (the blade is not in the fight while it is low) */
  if(!bp.plan){
   carry=carryOf(m,key,pz0,hb);
   if(carry&&dr&&dr.prev&&t-swOf(dr)<MO.blend.carry){
    const pc=chanAt(dr.prev,t),h=handAtT(dr.prev.geo,pc.x,t);from={grip:h.grip,tip:h.tip,two:dr.prev.plan&&dr.prev.plan.hands===2,side:dr.prev.plan&&dr.prev.plan.side};
    fs=mj5((t-swOf(dr))/MO.blend.carry);
   }
  }else if(dr&&dr.none&&gr&&t-swOf(dr)<MO.blend.raise){
   const k0=carryOf(m,key,pz0,hb);if(k0){from={grip:k0.grip,tip:k0.tip,two:false,side:'R'};fs=mj5((t-swOf(dr))/MO.blend.raise);}
  }
 }
 /* breathing (its phase kept by the export, so a changing rate never jumps it) and the sway of a man standing */
 let br=0,sx=0,sy=0;
 if(mo&&dr&&dr.br){
  const B=dr.br,ph2=B.ph+(t-B.t)*B.w;br=B.a*D.sin(ph2);
  const A=MO.sway.amp*B.s,id=(typeof u.id==='number'?u.id:0)*1.37;
  sx=A*D.sin(6.283185307179586*MO.sway.f[0]*t+id);sy=A*.7*D.sin(6.283185307179586*MO.sway.f[1]*t+id*2.1);
 }
 /* his feet: a fighting stance from his training and what he holds (a long thing in two hands wider and longer, the foot
    on the side of the forward hand leading; anything else as before, the other foot leading) */
 let lead=fight?(side==='R'?1:-1):0;
 if(mo&&fight&&longTwo)lead=side==='R'?-1:1;
 if(fst){lead=fst.lead;dv.yP+=fst.yP;dv.yC+=fst.yC;}
 if(fb){dv.yP+=fb.yP;dv.yC+=fb.yC;dv.lean+=fb.lf;}
 let sl=.18*g.hipH,back=.4,wid=1.15;
 if(mo&&fight){const S2=MO.stance;sl=H*(S2.len[0]+(S2.len[1]-S2.len[0])*sk)*(longTwo?S2.two:1)*.55;back=.45/.55;wid=S2.wid[0]+(S2.wid[1]-S2.wid[0])*sk;}
 const lAn=[lead>0?sl:lead<0?-sl*back:0,hw*wid,.07],rAn=[lead<0?sl:lead>0?-sl*back:0,-hw*wid,.07];
 /* his feet are places on the ground (fighter.ts): moved on once a step by the export, read here at the drawn moment
    and turned into his frame as he is drawn */
 let kept=false;
 if(fst){
  lAn[0]=fst.lx;lAn[1]=fst.ly;rAn[0]=fst.rx;rAn[1]=fst.ry;
  if(adv)S.fighterStep(sim,u,t,fst);
  kept=S.fighterFeetAt(u,t,where&&where.x!=null?where.x:u.x,where&&where.y!=null?where.y:u.y,where&&where.f!=null?where.f:(u.angle||0),lAn,rAn);
 }
 /* the rear foot under a blow of the rear hand: it turns on its ball and the heel swings out (recorded) */
 if(fb&&lead){const f=lead>0?rAn:lAn;f[0]+=fb.bx;f[1]+=fb.by;f[2]+=fb.bz;}
 /* the front foot slides on with a trained man's cut as his weight goes onto it, and back as it comes off (EST) */
 if(mo&&lead&&sk>=MO.stance.trained&&!fst){const f=lead>0?lAn:rAn;f[0]+=Math.max(0,dv.w-MO.stance.from)*MO.stance.slide;}
 /* a lunge: the front foot goes out with the thrust (body.js's lunge reach is the leg's) */
 if(mo&&lead&&bp.plan&&bp.plan.lunge&&bp.geo&&bp.geo.type==='line'&&c){const f=lead>0?lAn:rAn,legK=g.hipH/(.53*1.75);f[0]+=BM.thrust.lunge*legK*clamp(c.x/Math.max(.05,bp.plan.path||.3),0,1);}
 /* his feet (M1b): a step of footwork (melee-men.js u._mmStep: where his body goes, from when, how long) moves the foot
    on the side he steps toward first and brings the other after it, each lifted a hand's breadth as it goes; walking or
    running in a fight (locomotion.js's stride) swings them on his stride. The body is where the step has put it, so a
    planted foot stays where it is on the ground while the body passes over it. */
 if(MEN_ON()&&!kept){
  const st=u._mmStep,ca=D.cos(u.angle||0),sa=D.sin(u.angle||0),mj=(x     )=>{x=clamp(x,0,1);return x*x*x*(10+x*(-15+6*x));};
  if(st&&t>=st.t0&&t<st.t0+st.T){
   const s=(t-st.t0)/st.T,mx=st.dx*ca+st.dy*sa,my=st.dx*sa-st.dy*ca,fb=mj(s);
   const lFirst=mx*lAn[0]+my*lAn[1]>=mx*rAn[0]+my*rAn[1];
   const f1=mj(s/.6),f2=mj((s-.4)/.6),fl=lFirst?f1:f2,fr=lFirst?f2:f1;
   const lift=(a     ,b     )=>.07*D.sin(Math.PI*clamp((s-a)/b,0,1));
   lAn[0]+=mx*(fl-fb);lAn[1]+=my*(fl-fb);lAn[2]+=lFirst?lift(0,.6):lift(.4,.6);
   rAn[0]+=mx*(fr-fb);rAn[1]+=my*(fr-fb);rAn[2]+=lFirst?lift(.4,.6):lift(0,.6);
  }else if(u._strideHz>0&&(u._vx||u._vy)){
   const vx=u._vx*ca+u._vy*sa,vy=u._vx*sa-u._vy*ca,sp=Math.sqrt(vx*vx+vy*vy);
   if(sp>.2){
    const A=Math.min(.38,sp/(4*u._strideHz)),ph=6.283185307179586*(u._stride||0),k=D.sin(ph),ux=vx/sp,uy=vy/sp;
    lAn[0]+=ux*A*k;lAn[1]+=uy*A*k;rAn[0]-=ux*A*k;rAn[1]-=uy*A*k;
    lAn[2]+=.06*Math.max(0,D.cos(ph));rAn[2]+=.06*Math.max(0,-D.cos(ph));
   }
  }
 }
 /* the pelvis: where the weight has gone, turned by the hips, and as low as the planted feet make it (the legs' lengths) */
 const cP=D.cos(dv.yP),sP=D.sin(dv.yP);
 const pzT=pz0+(fb?fb.pz:0)-(dv.dz||0);   // (Cold steel 7.392) his knees give as he bends to one low
 let px=dv.w+sx+(fb?fb.px:0),py=sy+(fb?fb.py:0),pz=pzT;
 const lHip0=[px-hw*sP,py+hw*cP],rHip0=[px+hw*sP,py-hw*cP],leg=(g.thigh+g.shank)*.99;
 /* a leg stretched out behind him lifts its heel before it pulls his hips down (the ankle comes up over the ball of the foot) */
 if(kept)for(const [hp,an] of [[lHip0,lAn],[rHip0,rAn]]){
  if(an[0]>hp[0]-.05)continue;
  const h=Math.hypot(hp[0]-an[0],hp[1]-an[1]),need=pzT-Math.sqrt(Math.max(0,leg*leg-h*h));
  if(need>an[2])an[2]=Math.min(need,an[2]+FT.feet.heel*H/1.75);
 }
 for(const [hp,an] of [[lHip0,lAn],[rHip0,rAn]]){const h=Math.hypot(hp[0]-an[0],hp[1]-an[1]);pz=Math.min(pz,an[2]+Math.sqrt(Math.max(0,leg*leg-h*h)));}
 if(!mo)pz=pz0;
 const pel=[px,py,pz],lHip=[lHip0[0],lHip0[1],pz],rHip=[rHip0[0],rHip0[1],pz];
 /* the trunk: turned by the chest's yaw and leaned on the pelvis; the breath lifts the chest and what it carries */
 const cC=D.cos(dv.yC),sC=D.sin(dv.yC),cL=D.cos(dv.lean),sL=D.sin(dv.lean);
 const cR=fb?D.cos(fb.ls):1,sR=fb?D.sin(fb.ls):0;         // (From life 7.336) leant to his left, under a blow
 const up=(q     )=>{const x=q[0]*cC-q[1]*sC,y=q[0]*sC+q[1]*cC,z=q[2],x1=x*cL+z*sL,z1=-x*sL+z*cL;return[px+x1,py+y*cR+z1*sR,pz-y*sR+z1*cR];};
 const chest=up([.3*br,0,.6*(g.shoulderH-g.hipH)+br*.5]),neck=up([0,0,shz0+.05-pz0+br]),head=up([0,0,H-.115-drop-pz0+br]);
 const lSh=up([0,sw,shz0-pz0+br]),rSh=up([0,-sw,shz0-pz0+br]);
 if(fst&&fst.hx){head[0]+=fst.hx;neck[0]+=.5*fst.hx;}       // a fighter's head is forward of his chest (recorded)
 if(fb){head[0]+=fb.hx;head[1]+=fb.hy;head[2]+=fb.hz;neck[0]+=.5*fb.hx;neck[1]+=.5*fb.hy;neck[2]+=.5*fb.hz;}
 put(J,'pelvis',pel);put(J,'chest',chest);put(J,'neck',neck);put(J,'head',head);put(J,'lSh',lSh);put(J,'rSh',rSh);
 const ua=g.upperArm,fa=g.forearm+g.hand*.5;
 /* the hand that is not on the plan: at his chest, or (M1b) up at his chin in a man who keeps his guard up (melee-men.js
    u._mmHigh), the same place the contact meets it (P.bodyOffHand): it stays where the contact has it, whatever the trunk does */
 /* (From life 7.336) his free hands are his body's. A fighter with his guard up holds them as the recorded man does, each
    from his head (fighter.ts fighterGuard: the leading one out before him, the rear one beside his jaw), and under a
    blow of his own the hand that does not strike does what the recorded man's did. Any other free hand is carried
    with his trunk as it shifts and leans. They were places over his feet: his trunk, going forward or leaning into a
    blow, passed through them (measured: his own hand 4 cm or more inside his head or chest in a third of pictures). */
 const high=!!(u._mmHigh&&MEN_ON()),guard=!!(FT&&FT.guard&&FT.guard.on&&fst&&fst.lead&&high&&S.fighterGuard);
 const rest0=(s     )=>high?[.25*g.arm,s*.12,H*.84-drop]:[.3*g.arm,s*.14,shz0-.28];
 const rest=(s     )=>{
  if(guard){
   const ld=(s>0)===(lead>0),o=S.fighterGuard(fst,ld,GQ),q=[head[0]+o[0],head[1]+o[1],head[2]+o[2]];
   if(fb){if(ld){q[0]+=fb.flx;q[1]+=fb.fly;q[2]+=fb.flz;}else{q[0]+=fb.frx;q[1]+=fb.fry;q[2]+=fb.frz;}}
   return q;
  }
  const q=rest0(s);
  if(!FT)return q;
  const z=q[2]-pz0,x1=q[0]*cL+z*sL,z1=-q[0]*sL+z*cL;
  return[px+x1,py+q[1]*cR+z1*sR,pz-q[1]*sR+z1*cR];
 };
 let hG=gr,hT=tip,hD=dir,hS=side,hTwo=two;
 if(carry){hG=carry.grip;hT=carry.tip;hD=carry.dir;hS='R';hTwo=false;}
 if(from&&hG){const f2=fs;hG=add(from.grip,mul(sub(hG,from.grip),f2));hT=add(from.tip,mul(sub(hT,from.tip),f2));hD=unit(sub(hT,hG));
  if(f2<.5){hTwo=!!from.two;hS=from.side==='L'?'L':'R';}}
 let rW=hS==='R'&&hG?hG:rest(-1),lW=hS==='L'&&hG?hG:rest(1);
 /* two hands on a long hilt keep their places on it (the right by the guard, the left behind it) whichever side the cut
    comes from: a swordsman does not change his grip between cuts, and drawn so the wrists slid along it in an instant */
 if(hTwo&&hG&&hD){const bk=sub(hG,mul(hD,.11));if(mo&&longTwo){rW=hG;lW=bk;}else if(hS==='R')lW=bk;else rW=bk;}
 if(FT&&FT.hands.on){
  const d=adv?drawOf(u):dr;
  if(d){
   const free=guard?'guard':high?'chin':'chest',held=hG?(carry||!bp.plan?'carry':bp.plan):null,main=hTwo&&mo&&longTwo?'R':hS;
   const onR=!!(held&&(hS==='R'||hTwo)),onL=!!(held&&(hS==='L'||hTwo));
   const oR=reach(d,'wR',onR?held:free,rW,t,adv,onR?bp.plan:null),oL=reach(d,'wL',onL?held:free,lW,t,adv,onL?bp.plan:null);
   if(oR)rW=add(rW,oR);if(oL)lW=add(lW,oL);
   const om=held?(main==='R'?oR:oL):null;
   if(om){hG=add(hG,om);if(hT)hT=add(hT,om);}
  }
 }
 put(J,'rWr',rW);put(J,'lWr',lW);
 /* (From life 7.336) which way an elbow points: out and down from an arm that is out; under its shoulder when the hand is
    folded up beside it (a guard at his chin: the forearm stands up from an elbow by his ribs). With one pole for both,
    a fist at the chin lay straight against it (the wrist in and up of the shoulder, the pole out and down), where the
    elbow's side is not defined: it swung a quarter of a metre in a picture as his shoulder turned past his fist. */
 const pole=(sh     ,w     ,sd     )=>{
  if(!FT)return rotZ([-.3,sd,-.8],cC,sC);
  const k=clamp((len(sub(w,sh))-.15)/.15,0,1),s=k*k*(3-2*k);
  return rotZ([.3-.6*s,sd*(.15+.85*s),-1+.2*s],cC,sC);
 };
 const pr=pole(rSh,rW,-1),pl=pole(lSh,lW,1);
 const fr=FT?rotZ([.76,.6,.25],cC,sC):null,fl=FT?rotZ([.76,-.6,.25],cC,sC):null;
 put(J,'rEl',ik(rSh,rW,ua,fa,pr,fr));put(J,'lEl',ik(lSh,lW,ua,fa,pl,fl));
 put(J,'lHip',lHip);put(J,'rHip',rHip);put(J,'lAn',lAn);put(J,'rAn',rAn);
 const kp=rotZ([1,0,0],D.cos(dv.yP*.5),D.sin(dv.yP*.5));
 /* (From life 7.336) in a fighting stance the leading knee points nearly at the man he faces and the rear one out with his hips */
 /* (From life 7.336) the leading knee stands over its foot, toward the man he faces. It went a third of the way round with
    his hips: inward, and further in as they turned into a blow, so two men's leading knees met on the line between
    them (measured: one's thigh 4 cm or more inside the other's in a sixth of pictures). */
 const kpA=fst&&lead?[1,0,0]:kp,kpB=fst&&lead?rotZ([1,0,0],D.cos(dv.yP),D.sin(dv.yP)):kp;
 put(J,'lKn',ik(lHip,lAn,g.thigh,g.shank,lead<0?kpB:kpA));put(J,'rKn',ik(rHip,rAn,g.thigh,g.shank,lead>0?kpB:kpA));
 /* lying, falling, getting up: the whole figure turned about the line of his ankles toward the fall */
 const mb=u.mbal,mode=mb&&mb.mode;
 let beta=0,fd=[1,0];
 if(mode==='falling'){beta=1.5708*clamp((t-mb.t0)/Math.max(.1,mb.fallFor||.85),0,1);}
 else if(mode==='down'||ph<.34)beta=1.5708;
 else if(mode==='rising')beta=1.5708*clamp(1-(ph-.12)/.88,0,1);
 if(mb&&mb.dir){const a=u.angle||0,ca=D.cos(a),sa=D.sin(a);fd=[mb.dir.x*ca+mb.dir.y*sa,mb.dir.x*sa-mb.dir.y*ca];}
 /* (Flesh and bone) a man off his feet is his solid body (flesh-men.ts), not this plan turned over as a plank: the plan
    stays upright where he is, for the pose he gets up to */
 if(u._solid===2)beta=0;
 /* (From life 7.336) his arms out of his own body and out of the man beside him; a hand on what he holds stays on it */
 if(FT&&KO.on&&!raw){
  const obj=!!(hG&&key!=null);keepOut(sim,u,b,J,t,beta>0,obj&&(hS==='L'||hTwo),obj&&(hS==='R'||hTwo));
  if(LEAN.th&&hG){hG=leanPt(hG);if(hT)hT=leanPt(hT);}   // leant back from the other man: what he holds goes with his hands
 }
 if(beta>0){
  const cb=D.cos(beta),sb=D.sin(beta);
  for(let i=0;i<JN.length;i++){
   const x=J[i*3],y=J[i*3+1],z=J[i*3+2],along=x*fd[0]+y*fd[1],across=-x*fd[1]+y*fd[0];
   const a2=along*cb+z*sb,z2=-along*sb+z*cb;
   J[i*3]=a2*fd[0]-across*fd[1];J[i*3+1]=a2*fd[1]+across*fd[0];J[i*3+2]=Math.max(.05,z2);
  }
 }
 return{grip:hG,tip:hT,c,key:hG?key:null,side:hS,two:hTwo};
}
function phaseOf(sim     ,u     ,bp     ,c     ,t     ){
 const mb=u.mbal,mode=mb&&mb.mode;
 if(mode==='falling'||mode==='down')return['fall',mode==='falling'?clamp((t-mb.t0)/Math.max(.1,mb.fallFor||.85),0,1):1];
 if(mode==='rising')return['getup',clamp(((u._ph||.12)-.12)/.88,0,1)];
 const p=bp.plan;if(!p||!c||!c.g)return['hold',1];
 if(Math.abs(t-p.tContact)<.03&&p.kind==='strike')return['contact',.5];
 const g=c.g;return[g.ph,clamp((t-g.t0)/Math.max(1e-6,g.t1-g.t0),0,1)];
}
/* His breath (Motion 6.4.9): its rate from his heart (u.bpm: arousal and work together) and his fatigue, about 13 a minute
   at rest to 44 at the end of his strength; the phase is carried on, so a rate that changes never jumps it. And how much he
   sways: more tired, more frightened. */
/* (Struggle 7.236) the law, one for his drawing and his voice (grasp.ts: the breath blown under a load): breaths a minute */
S.breathRate=function(u     ){const bpm=u.bpm>0?u.bpm:75,fat=clamp(u.fatigue||0,0,1),R=MO.breath;return clamp(R.rest+R.perBpm*Math.max(0,bpm-70)+18*fat,R.rest,R.max);};
function breathe(sim     ,u     ,t     ){
 const d=drawOf(u),B=d.br,fat=clamp(u.fatigue||0,0,1),R=MO.breath;
 const rr=S.breathRate(u),w=6.283185307179586*rr/60;
 const a=R.amp[0]+(R.amp[1]-R.amp[0])*clamp((rr-R.rest)/(R.max-R.rest),0,1),sw=1+2*fat+1.5*fearOf(sim,u);
 if(!B)d.br={ph:((typeof u.id==='number'?u.id:0)*2.39)%6.283185307179586,t,w,a,s:sw};
 else{B.ph=(B.ph+(t-B.t)*B.w)%6.283185307179586;B.t=t;B.w=w;B.a=a;B.s=sw;}
}
P.bodyExport=function(){
 /* the duel (Motion 6.4.9): every fighter is drawn as his own body all the time, not handed back to the battle's figure
    between actions (which drew the rifle the yard had taken from him, and a section commander's radio) */
 const keepAll=MO.on&&MEN_ON()&&POSE()&&this.scenario==='duel';
 const A=keepAll?(this._bodyActive||(this._bodyActive=new Set())):this._bodyActive;if(!A)return;
 if(keepAll)for(const u of this.units)if(u&&u.alive&&!u.dead&&!u.zombie&&!u.editorRemoved&&!u.vehicle)A.add(u);
 if(!A.size)return;
 const t=this.time,show=POSE();
 for(const u of A){
  const bp=u._bp;
  const busy=bp&&(bp.plan&&t<bp.until+BM.linger||bp.hit&&t<bp.hit.at+BM.linger)||u.mbal&&u.mbal.mode&&u.mbal.mode!=='steady';
  if(busy&&u.mbal&&u.mbal.byFight&&bp&&bp.plan)u.mbal.fightT=t;
  if(bp&&!busy&&bp.plan&&MO.on){const d=drawOf(u);d.prev={plan:bp.plan,geo:bp.geo,segs:bp.segs};d.none=false;d.sw=t;}
  if(!u.alive||u.dead||!busy||!bp){
   if(bp&&!busy){bp.plan=null;bp.segs=null;bp.geo=null;}
   /* (From life 7.336) he stays in his stance between blows: a moment after his hands were last on a plan he is still in
      it and still the body's to draw (he stood up out of it, and was today's figure again, in every gap) */
   const holds=!busy&&bp&&u.alive&&!u.dead&&u.mbal&&u.mbal.byFight&&t-(u.mbal.fightT||0)<MO.stance.keeps;
   if(!busy&&!holds&&u.mbal&&u.mbal.byFight){u.mbal.byFight=false;if(u.mbal.stance==='fighting'&&this.manStance)this.manStance(u,'square');}
   /* (6.7.5) cleared, not deleted: a deleted field turns a man into a table the engine searches by name (test-tempo-51) */
  if(!holds&&!(keepAll&&show&&u.alive&&!u.dead&&!u.zombie&&!u.editorRemoved)){if(u.cqc)u.cqc=null;A.delete(u);continue;}
  }
  if(!show){if(u.cqc)u.cqc=null;continue;}
  if(MO.on)breathe(this,u,t);
  const q=bp||EMPTY,hold=bp||drawOf(u);
  const n=JN.length*3,J0=hold.J||new Float32Array(n),J=hold.J0&&hold.J0!==J0?hold.J0:new Float32Array(n);
  const r=poseInto(this,u,q,t,J,null,true);
  drawOf(u).te=t;
  if(!hold.J)J0.set(J);
  hold.J0=J0;hold.J=J;
  const [phase,s]=phaseOf(this,u,q,r.c,t);
  const ws=[];if(u.wounds)for(let i=Math.max(0,u.wounds.length-6);i<u.wounds.length;i++){const w=u.wounds[i];if(w&&w.part&&JI[w.part]!==undefined)ws.push({joint:w.part,kind:w.mech||w.cause||'',at:w.at!=null?w.at:w.t});}
  const grips=[];if(this.gripsOn)for(const g of this.gripsOn(u)){if(!g)continue;const by=g.holder===u.id;grips.push({joint:by?(g.by==='teeth'?'head':'rWr'):g.part,other:by?g.held:g.holder,otherJoint:by?g.part:(g.by==='teeth'?'head':'rWr')});}
  const sp=q.plan&&q.geo&&r.tip?this.bodyPointAt(u,t):null;
  u.cqc={t,tech:q.plan?q.plan.tech:null,phase,s,side:q.plan?q.plan.side:r.side||'R',aim:q.aim||null,guard:q.guard||null,J,J0,A:drawOf(u).A||null,
   obj:r.key!=null&&r.grip?{key:r.key,grip:r.grip,tip:r.tip}:null,drop:u._mfDrop||null,grips,hit:q.hit||null,wounds:ws,
   strike:sp?{p:sp.p,v:sp.v}:null};
  BM.stats.exports++;
 }
};
/* A man the body has something to show for (a fall, a stagger): men-balance.js says so. */
P.bodyActive=function(u     ){if(u&&!u.zombie)active(this,u);};
/* His joints at any moment, for the drawing (Motion 6.4.9): the same pose the export makes, at the moment the picture is
   drawn rather than at the step's end, so the drawn body moves on the plan's own curves between steps, not on straight
   lines between two exports. In his frame, with what he holds ({grip, tip, key, side}); null if the body has nothing of
   him. Reads only. */
S.bodyDrawOf=(u     )=>DRAW.get(u)||null;   // the drawing's memory of him (read by the gallery's tools)
/* (Flesh and bone) the plan's pose for any man, fighter or not, into J (his frame); ph: at this body height rather than his
   own (the pose a man off his feet gets up to). For flesh-men.ts, which holds his solid body to it. */
S.bodyPlanInto=function(sim     ,u     ,t     ,J     ,ph      ){
 if(!MO.on||!u||!sim||u.zombie)return null;
 const was=u._ph;
 if(ph!=null)u._ph=ph;
 try{return poseInto(sim,u,u._bp||EMPTY,t,J,null);}finally{if(ph!=null)u._ph=was;}
};
S.bodyPoseAt=function(sim     ,u     ,t     ,J     ,where      ){
 if(!MO.on||!u||!sim)return null;
 if(!u._bp&&!DRAW.get(u))return null;
 return poseInto(sim,u,u._bp||EMPTY,t,J,where);
};
})(typeof globalThis!=='undefined'?globalThis:this);
