/* GENERATED from src/z-fight.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The infected's fighting body, as a plan (decided 2026-12-15).

   One of the infected in a close fight was drawn from a table of poses: its arms eased out by a number when it attacked
   (they jumped 70 to 80 cm in a step), its hands a mean 113 cm from the part the battle said they held, its head never
   moved to what it bit, and a man on the ground was bitten by one standing over him. The battle now keeps one solid body
   for each fighter (flesh.ts), and a solid body on its feet is HELD to a plan: where each of its sixteen joints means to
   be. This file is that plan for one of the infected. It is the intent of a body, made of the movements a body makes, and
   it reads only what a unit and a row of the store both have (its place, its facing, its kind, zb, bal, its grips).

   HOW IT IS MADE. Five points of it go after what it means to do, each as fast as a body can and no faster: the ground
   under its hips (after its place in the battle), its two hands, its head, and the way it faces. A point that is on a goal
   which moves as a movement stays on it exactly; a goal that is set somewhere else in one step (the battle's lurch at
   the end of a reach, the first placing of a holder) is crossed to, speeding up and slowing down. So nothing in the plan
   can jump, whatever the battle does to its place. The rest of the body is worked out from those five and from what
   touches the ground:

   LEGS. A foot on the ground stays where it is in the world while the body passes over it. It comes off the ground when
   the hips have passed half a contact beyond it (contact = speed x the share of the stride a foot bears, Perry 1992: 60 %
   of a walking stride, under 40 % running) and lands that far ahead of where its hip will then be. The stride's time is
   the kind's cadence (zbody.ts). Its hips are as low as the planted feet make them. One whose leg will not bear (zb.legs),
   and every one that is not a runner, by its own dice, drags a leg: a short, low step that lands wide and a little behind
   (the carriage the drawn figure had, ragdoll.ts zombiePose). Its hips keep out of his legs and hips, and stand off from
   them by as much as a leg of its own has gone into one of his.
   TRUNK AND HEAD. The stoop, sway and hang of the head are its kind's (zombiePose's figures). The chain hips, chest, neck,
   head is laid from that carriage to where the head is (reaching backwards and forwards along the chain, Aristidou and
   Lasenby 2011), inside what a spine and a neck can do (flesh.ts's ranges: the trunk bends 50 degrees, the head leans
   50). It looks at what it goes for; when it holds, it leans in, and its shoulders give way to what its arms can reach
   and to the man's own body, which it does not pass through.
   ARMS. Two bones from the shoulder to the hand, the elbow down and out. Going for a man its arms come up as it closes;
   through the battle's reach (grapple.ts GR.reachT, 0.22 to 0.42 s by kind) each hand travels to where it will take hold
   and arrives when the grip is made, with the bell-shaped speed of a reach (Flash and Hogan 1985); holding, each hand
   is on the part the grip names, on the surface of the man's solid body, on the half of a limb that faces its shoulder
   and where nothing else of him is. Its elbow is turned round the line from shoulder to hand as far as keeps the arm out
   of him, and its hand is put out of him; a hand has hold (and is in hands) only while it touches the part.
   THE BITE. A movement of head and trunk to the part, begun early enough to arrive when its act falls due (meleeAt), held
   there while the jaws are closed, and drawn back. The part: where grapple.ts reads his body (his held arm, a leg, his
   frame) the part it would take; where grapple.ts throws dice (a man on the ground; the neck or the face in close) the
   nearest of those its mouth can get to. The plan says where the mouth means to be and when, and whether it has reached
   (P.zFightBite), so the battle can decide a bite by that.
   A MAN ON THE GROUND. It comes down to him: a step in, the rear knee to the ground beside its other foot (the shin lies
   back from where that foot stood, so nothing slides), the other knee as that foot is drawn back, its hands onto him,
   its head down to the bite; and up again by one foot, then standing over it. Times: a healthy younger adult sits down
   in 1.55 s (sd 0.33) and stands up in 1.44 s (sd 0.36) (an inertial-sensor study of sit-to-stand, arXiv 2107.06859);
   going down onto the knees lowers the hips about as far, so those are taken for the whole of each (EST), and each
   kind's own tempo multiplies them.

   Staggering, falling and lying are not here: zbody.ts moves its place, and the solid body gives and falls.

   THE CONTRACT
     S.zFight                the numbers (on, near, ..., stats). The switch is S.zFight.on (S.meleeSwitches, S.livingSwitches).
     P.zFightWants(z)        whether it needs a fighting body now: it holds or is held, a reach is in flight, it is at a
                             bite or on its knees, or a living man is within S.zFight.near of it.
     P.zFightPlan(z, t, J)   writes the plan's pose at battle time t into J (Float32Array(48): sixteen joints x, y, z in
                             ITS frame: the origin on the ground under (z.x, z.y), x along z.angle, y to its left, z up;
                             the order of S.cqcJoints) and returns
                               {hands:[{hand:'l'|'r'|'teeth', man, cap, s, grip,  j, d, x, y, z, press}], phase, s, feet,
                                knees, man, lag, bite, W}
                             hands: each hand that HAS hold (its joint j is on the hold): cap is the part of the man's
                               solid body (CinderFlesh.parts), s how far along it, d the distance its joint keeps from
                               that point of the part's middle line (m: the pin's d), x y z the joint's place in the world.
                             phase: 'walk' | 'reach' | 'hold' | 'bite' | 'stepin' | 'knee1' | 'knee2' | 'kneel' | 'rise' |
                               'crawl' | 'down'; s how far through it (0 to 1) where it has a length.
                             feet, knees: {l, r: {on, x, y, z}}: what is planted on the ground, in the world.
                             lag: m between the ground under its hips and its place in the battle.
                             W: the same pose in the world (Float64Array(48), z above the map's zero).
                             Once a battle step for each one, in the order the bodies are stepped; asked twice at one
                             time it answers the same.
     P.zFightBite(z)         the plan's word on its bite, or null: {man, part, rule, cap, s, at, ph, reached, gap, hx, hy,
                             hz, x, y, z}: part the battle's name of the part its mouth goes for ('neck' | 'face' |
                             'upper' | 'forearm' | 'hand' | 'trunk' | 'leg'), cap and s that place on his solid body;
                             rule the part grapple.ts's own reading of his body named (null where grapple.ts throws
                             dice); ph 'lunge' | 'on' | 'back'; at the battle time its mouth means to arrive; reached
                             whether the mouth is on the part now (gap, m, the mouth's surface from the part's, within
                             S.zFight.jaw); hx hy hz the middle of its head when its mouth is on the part; x y z the
                             mouth in the world.
     P.zFightBuild(z)        the lengths the plan is made with (m), and big, its kind's size against the man it was.
     P.zFightJaws(z)         what its jaws close on now: the part of the man nearest its mouth, within S.zFight.jaw.
     P.zFightKneels(z)       whether it is on its knees by a man (going down, kneeling, or getting up from them).
     S.zNearPart(p, cr, he, x, y, z)   the part of a solid body (its joints p, radii cr, forearm-to-hand he) nearest a
                             point: {cap, s, gap, x, y, z, nx, ny, nz, name}; one object, written afresh at each call.
     this._zGround           the men off their feet (their bodies free) with one of the infected within S.zFight.near,
                             by id, made afresh with this._zFighters: grapple.ts chooses for them (groundChoose).

   Deterministic: CinderDMath for every sine and angle, its own dice by its id, no Math.random, no clock. What it keeps
   between steps (its feet, its hands, its head) is kept here by the unit or the row's handle (a handle is one object for
   the row's life, z-store.ts), so no field is added to either; it is not in a snapshot, and after one it starts afresh
   with its feet under it. */
(function(root     ){
'use strict';
const {Simulation:S}=root.CinderSim,P=S.prototype;
const DM=()=>root.CinderDMath;
const sqrt=Math.sqrt,abs=Math.abs,PI=3.141592653589793;
const clamp=(v     ,a     ,b     )=>v<a?a:v>b?b:v;

const ZF     =S.zFight={
 on:true,
 near:3,                 // m: within this of a living man it has a fighting body
 scan:.25,               // s between looks for a man when it has none to hand
 faceFrom:2.2,           // m: from here it faces the man and not its way
 reachFrom:2.4,          // m: its arms begin to come up; they are out when it is 1 m off (the drawn figure's attack range)
 leanIn:.15,             // rad more stoop when it reaches or holds (zombiePose's attack lean)
 kneelFrom:1.1,          // m from a man on the ground at which it goes down to him
 kneelSlide:.4,          // m/s a knee on the ground is pushed along it off a man who has come under it (EST: a knee shuffled, about a third of a walking foot's speed)
 riseFrom:.95,           // m its place has gone from its knees before it gets up to follow
 leadMax:.5,             // m: the most the ground under its hips is ever meant to be from its place (a step)
 legOut:{gain:.5,back:1.5,max:.35},   // its hips stand off from his legs: the share of the depth taken each step, 1/s back, m at most
 still:.06,              // m/s under which it is standing, not walking
 off:.13,                // m a standing foot may be from under its hip before it is put there again
 rest:.12,               // s both feet stay down between two such steps
 quick:.2,               // s: the quickest step, when its hips are leaving a foot behind (EST: a lunge's step)
 dip:.08,                // m its hips may sink over a long step before the step is hurried (EST)
 slip:.08,               // m a hand that has hold may be stretched from its hold before it has let go
 /* m its hips go from over its feet when it bends to bite: back as its trunk goes forward (a hip hinge), down as its
    knees bend, a little forward or aside. EST: about a foot's length back before a body must step. */
 hinge:{back:.28,fwd:.12,side:.08,down:.22},
 jaw:.06,                // m: its teeth reach this far beyond where its face can come (a gape of 5 cm; and the parts are round rods)
 gap:.004,               // m kept between its plan and his surface (flesh.ts keeps .003)
 tol:.03,                // m: a hand this near its hold has hold of it
 mouth:.9,               // of its head's radius: how near the middle of its head comes to what its teeth are on (the same)
 collar:.9,              // rad either side of the line to it that two hands on a collar sit
 /* What a body can do. EST, each from one movement: the lurch of a reach is half a metre in about a third of a second
    (GR.lurch, GR.reachT), a mean 1.6 m/s, so its hips catch up at 2.2; a sprint start is 8 to 10 m/s2. A reach of 0.65 m
    in 0.32 s with the bell-shaped speed peaks at 1.875 x the mean, 3.8 m/s, and 5.77 d/T2 = 37 m/s2. A head on its neck
    and trunk: a fast voluntary turn of 40 to 60 degrees takes about 0.3 s (Zangemeister, Jones and Stark 1981 give the
    main sequence; the figure is the usual one, not read from their table), which with the trunk's own pitch is about
    2.4 m/s at the mouth. */
 root:{v:2.2,a:9,turn:4,turnA:40},
 hand:{v:5,a:50,vf:12},     // vf: m/s a hold may move and the hand on it go with it (EST: a bat swung, its hands at 7 m/s)
 head:{v:2.4,a:30},
 trunk:{v:2.2,a:26},      // rad/s, rad/s2: its stoop and twist
 hip:{v:1.2,a:9},         // m/s, m/s2: its hips up and down and from foot to foot
 /* a foot in the air: it follows its swing exactly, and what its landing place does at the last moment (a man's leg
    comes into it) it goes after no faster than this. EST: a walking foot peaks near three times the body's speed, a
    quick step's at 4 to 5 m/s; tol: m from its landing place at which it is put down. */
 foot:{vf:9,v:4.5,a:70,tol:.015,
  fix:.6,                 // of its swing, after which where it lands is kept (EST: a step's landing is chosen by mid-swing)
  late:.12},              // s: a foot this late comes down where it is
 beside:.45,              // how far to the side its head is carried when it is chest to chest with him (of the head's hang)
 shift:.025,              // m its hips go toward the foot that bears it (Winter 2009: about 2 cm each way)
 bite:{lunge:.3,hold:.35,wait:.6,back:.35,   // s: head to the part; jaws closed on it; waiting for a bite that does not come; back
  other:.25,again:.15,                        // m nearer its mouth another part must be to be taken before the one its hands hold; s before it looks again
  lag:.08},                                   // s its body follows its head's way behind (measured 2026-12-15: the head on the part 70 ms after the goal)
 /* rad/s: no part of its trunk turns faster than a trunk can. EST: a fast bend of the trunk is about 300 degrees a second;
    a head's fastest turn about 780 (the median of a study of the fastest voluntary head turns). */
 turn:{hips:5,spine:7,neck:13,elbow:10},   // elbow: its elbow swung round the line from shoulder to hand (EST)
 kneel:{down:1.55,up:1.44,knee1:.55,knee2:.45,r1:.25,r2:.35,r3:.4,side:.37,split:.22,sit:-.2,half:-.1},
 /* its bite at a man on the ground: the parts its face may come down on (grapple.ts's BITES_DOWN names; which one is the
    nearest its mouth can get to, not grapple.ts's shares) */
 down:['neck','face','upper','forearm','hand','trunk'],
 /* Each kind's carriage (ragdoll.ts zombiePose) and gait. lean: rad forward from the hips; hang: its head further forward
    of that; sway: rad to the side of the bearing foot; duty: the share of a stride a foot is on the ground (EST from
    Perry's 0.6 walking and 0.35 to 0.4 running: the slow ones keep a foot down longer); lift: m a foot clears the ground;
    width: m each foot stands out from the middle; crouch: m its hips ride below straight legs (EST: a walker's stride
    of 0.68 m/s x 62 % x 1.43 s carries its hips 0.60 m over a planted foot, which legs of 0.86 m allow with the hips
    7 cm down); tempo: its time for a
    movement against a walker's; swing: m its hanging hands swing; out: m its arms are carried out to the side; drag: one
    leg dragged by its own dice; reachy: the share that walk with their arms already out. */
 kinds:{
  walker:{lean:.30,hang:.35,sway:.05,duty:.62,lift:.09,width:.12,crouch:.07,tempo:1,swing:.14,out:0,drag:true,reachy:.55},
  runner:{lean:.42,hang:.2,sway:.05,duty:.38,lift:.24,width:.11,crouch:.06,tempo:.65,swing:.3,out:0,drag:false,reachy:0},
  brute:{lean:.24,hang:.3,sway:.05,duty:.66,lift:.09,width:.14,crouch:.06,tempo:1.25,swing:.12,out:0,drag:true,reachy:0},
  crawler:{lean:.30,hang:.35,sway:.05,duty:.62,lift:.09,width:.12,crouch:.07,tempo:1.1,swing:.14,out:0,drag:true,reachy:0},
  screamer:{lean:.30,hang:.35,sway:.05,duty:.62,lift:.09,width:.12,crouch:.07,tempo:1,swing:.14,out:0,drag:true,reachy:.55},
  bloater:{lean:.10,hang:.3,sway:.09,duty:.66,lift:.09,width:.17,crouch:.07,tempo:1.3,swing:.08,out:.34,drag:true,reachy:0}
 },
 /* A brute is a big man made bigger and a bloater a little: the drawn figure's sizes, kept until its body record carries
    them (physique.ts infectedBody), when these become 1. */
 big:{brute:1.2,bloater:1.06},
 stats:{plans:0,fresh:0,steps:0,reaches:0,kneels:0,rises:0,lunges:0,bites:0,early:0}
};
for(const L of [S.meleeSwitches||(S.meleeSwitches=[]),S.livingSwitches||(S.livingSwitches=[])])if(!L.includes('zFight'))L.push('zFight');

/* ---- small arithmetic ------------------------------------------------------------------------------------------------ */
const add=(a     ,b     )=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const sub=(a     ,b     )=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mad=(a     ,b     ,k     )=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const dot=(a     ,b     )=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const len=(a     )=>sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2]);
const far=(a     ,b     )=>sqrt((a[0]-b[0])*(a[0]-b[0])+(a[1]-b[1])*(a[1]-b[1])+(a[2]-b[2])*(a[2]-b[2]));
const unit=(a     )=>{const l=len(a);return l>1e-9?[a[0]/l,a[1]/l,a[2]/l]:[0,0,1];};
const cross=(a     ,b     )=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const UP=[0,0,1];
/* the time law of a movement from rest to rest: the least jerk (Flash and Hogan 1985), 0 to 1 */
const mj5=(x     )=>x<=0?0:x>=1?1:x*x*x*(10+x*(-15+6*x));
/* two bones a and c at the angle whose cosine is cs: end to end */
const least=(a     ,c     ,cs     )=>sqrt(Math.max(0,a*a+c*c-2*a*c*cs));
const wrap=(a     )=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a;};
/* Two bones a and b from S0 to W (which the caller has put within their reach): the joint between them, on the side the
   pole points. Each bone keeps its length exactly. */
function ik(S0     ,W     ,a     ,b     ,pole     ){
 const d=sub(W,S0),l=len(d)||1e-9,u=[d[0]/l,d[1]/l,d[2]/l];
 const x=(a*a-b*b+l*l)/(2*l),h=sqrt(Math.max(0,a*a-x*x));
 let p=mad(pole,u,-dot(pole,u));
 if(len(p)<1e-6){p=cross(u,UP);if(len(p)<1e-6)p=[1,0,0];}
 p=unit(p);
 return[S0[0]+u[0]*x+p[0]*h,S0[1]+u[1]*x+p[1]*h,S0[2]+u[2]*x+p[2]*h];
}
/* W brought to between lo and hi of S0 */
function within(S0     ,W     ,lo     ,hi     ){
 const d=sub(W,S0),l=len(d);if(l>=lo&&l<=hi)return W;
 if(l<1e-9)return[S0[0],S0[1],S0[2]-lo];
 return mad(S0,d,(l<lo?lo:hi)/l);
}
/* direction b kept within the angle (cosine cs, sine sn) of direction a */
function cone(a     ,b     ,cs     ,sn     ){
 const c=dot(a,b);if(c>=cs)return b;
 const p=mad(b,a,-c),l=len(p);
 if(l<1e-9)return a;
 return[a[0]*cs+p[0]/l*sn,a[1]*cs+p[1]/l*sn,a[2]*cs+p[2]/l*sn];
}

/* ---- a point that goes after its goal as a body can ----------------------------------------------------------------- */
/* Its speed is changed by no more than am in a second, and it closes on the goal no faster than vc. Where the goal
   itself moves as a movement (no faster than vf) the point on it stays on it exactly: what it is off by is reckoned
   against where the goal was. Where the goal is set somewhere else in one step, that step is not a movement and the point
   crosses to it, slowing so as to stop on it (v2 = 2 a e, in the step's own arithmetic). */
function chase(c     ,gx     ,gy     ,gz     ,dt     ,vf     ,vc     ,am     ){
 if(!c.has){c.has=true;c.x=c.gx=gx;c.y=c.gy=gy;c.z=c.gz=gz;c.vx=c.vy=c.vz=0;return c;}
 let fx=(gx-c.gx)/dt,fy=(gy-c.gy)/dt,fz=(gz-c.gz)/dt;
 if(fx*fx+fy*fy+fz*fz>vf*vf)fx=fy=fz=0;
 c.gx=gx;c.gy=gy;c.gz=gz;
 const ex=gx-fx*dt-c.x,ey=gy-fy*dt-c.y,ez=gz-fz*dt-c.z,e=sqrt(ex*ex+ey*ey+ez*ez);
 let wx=fx,wy=fy,wz=fz;
 if(e>1e-9){
  const q=am*dt*.5;let v=sqrt(2*am*e+q*q)-q;if(v>vc)v=vc;if(v*dt>e)v=e/dt;
  wx+=ex/e*v;wy+=ey/e*v;wz+=ez/e*v;
 }
 let ax=wx-c.vx,ay=wy-c.vy,az=wz-c.vz;const a=sqrt(ax*ax+ay*ay+az*az),m=am*dt;
 if(a>m){const k=m/a;ax*=k;ay*=k;az*=k;}
 c.vx+=ax;c.vy+=ay;c.vz+=az;
 c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;
 return c;
}
/* the same for one number (a height, an angle of the trunk) */
function chase1(c     ,g     ,dt     ,vc     ,am     ){
 if(!c.has){c.has=true;c.x=c.g=g;c.v=0;return c.x;}
 let f=(g-c.g)/dt;if(abs(f)>vc)f=0;
 c.g=g;
 const e=g-f*dt-c.x,ae=abs(e);let w=f;
 if(ae>1e-9){const q=am*dt*.5;let v=sqrt(2*am*ae+q*q)-q;if(v>vc)v=vc;if(v*dt>ae)v=ae/dt;w+=e<0?-v:v;}
 let a=w-c.v;const m=am*dt;if(a>m)a=m;else if(a<-m)a=-m;
 c.v+=a;c.x+=c.v*dt;
 return c.x;
}
const pt=()=>({has:false,x:0,y:0,z:0,vx:0,vy:0,vz:0,gx:0,gy:0,gz:0});
const num=()=>({has:false,x:0,v:0,g:0});

/* ---- the man: his joints in the world, and the thickness of his parts ------------------------------------------- */
const PEL=0,CHE=1,NEC=2,HEA=3,LSH=4,LEL=5,LWR=6,RSH=7,REL=8,RWR=9,LHI=10,LKN=11,LAN=12,RHI=13,RKN=14,RAN=15;
/* his parts as flesh.ts has them (CinderFlesh.CAP, CinderFlesh.parts): the two joints of each, and the standard man's radii */
const CAPS=[[0,1],[1,2],[4,7],[10,13],[2,3],[3,3],[4,5],[5,6],[7,8],[8,9],[10,11],[11,12],[13,14],[14,15]];
const C_ABD=0,C_THO=1,C_NCK=4,C_HEAD=5,C_LUP=6,C_LFO=7,C_RUP=8,C_RFO=9,C_LTH=10,C_LSK=11,C_RTH=12,C_RSK=13;
const CR0=new Float64Array([.135,.135,.15,.15,.07,.07,.085,.085,.055,.055,.105,.105,.052,.046,.044,.036,.052,.046,.044,.036,.085,.062,.058,.045,.085,.062,.058,.045]);
/* a standing man and a lying one by his stature alone (shares of it, physique.ts's), for a man with no body to read:
   x forward, y to his left, z up, of a man 1 m tall */
const STAND=[0,0,.53, 0,0,.703, 0,0,.847, .006,0,.934, 0,.104,.818, -.006,.12,.632, .023,.12,.432, 0,-.104,.818, -.006,-.12,.632, .023,-.12,.432,
 0,.052,.53, .017,.052,.285, 0,.052,.04, 0,-.052,.53, .017,-.052,.285, 0,-.052,.04];
const LIE=[-.17,0,.08, .13,0,.09, .29,0,.08, .36,0,.07, .25,.104,.07, .15,.15,.04, 0,.15,.03, .25,-.104,.07, .15,-.15,.04, 0,-.15,.03,
 -.17,.052,.06, -.41,.06,.05, -.65,.06,.04, -.17,-.052,.06, -.41,-.06,.05, -.65,-.06,.04];
const groundAt=(sim     ,x     ,y     )=>sim.heightAt?sim.heightAt(x,y):0;
const living=(u     )=>!!(u&&u.alive&&!u.dead&&!u.editorRemoved);
/* a man off his feet, as grapple.ts reads it */
const manDown=(u     )=>{const b=u&&u.mbal;return!!(u&&(b&&(b.mode==='falling'||b.mode==='down')||(u._ph!=null?u._ph<.34:u.posture==='prone')));};
const MP=new WeakMap();
/* His sixteen joints in the world at this step: his solid body where he has one (sim.fleshOf), else the pose his own plan
   gives (u.cqc.J, his frame), else a standing or a lying man of his stature at his place. Reckoned once a step for
   however many have hold of him. */
function manPose(sim     ,man     ,t     ){
 let m=MP.get(man);
 if(!m){m={sim:null,t:-1,W:new Float64Array(48),cr:CR0,he:.44,fb:null,src:'',g:0,low:false};MP.set(man,m);}
 if(m.sim===sim&&m.t===t)return m;
 m.sim=sim;m.t=t;
 const W=m.W,g=m.g=groundAt(sim,man.x,man.y),fb=sim.fleshOf?sim.fleshOf(man):null;
 if(fb&&fb.mode&&fb.p){
  /* where his body will be at the end of this step, which is when the two bodies meet: held, it goes with his plan's own
     move this step (T0 to T1, flesh.ts plan()); free, on at its speed. A bat swung at 7 m/s is 12 cm a step: a plan made
     on where he was put its hands where his arm had been. */
  const p=fb.p,h=sim._bodyDt||sim.stepSeconds||1/60;   // this step, as the battle takes it (body-clock.ts)
  if(fb.mode===1&&fb.hasT&&fb.T0&&fb.T1){const T0=fb.T0,T1=fb.T1;for(let j=0;j<48;j++)W[j]=p[j]+(T1[j]-T0[j]);}
  else if(fb.mode===2&&fb.v){const v=fb.v;for(let j=0;j<48;j++)W[j]=p[j]+v[j]*h;}
  else for(let j=0;j<48;j++)W[j]=p[j];
  m.cr=fb.cr;m.he=fb.he;m.fb=fb;m.src='flesh';
 }
 else{
  const D=DM(),a=man.angle||0,cs=D.cos(a),sn=D.sin(a),c=man.cqc;
  let J=c&&c.J&&c.J.length>=48&&(c.t==null||abs(t-c.t)<.25)?c.J:null,k=1;
  if(J)m.src='cqc';
  else{const b=sim.bodyOf?sim.bodyOf(man):null;k=b&&b.stature||1.75;J=manDown(man)?LIE:STAND;m.src=J===LIE?'lie':'stand';}
  for(let i=0;i<16;i++){const lx=J[i*3]*k,ly=J[i*3+1]*k;W[i*3]=man.x+lx*cs+ly*sn;W[i*3+1]=man.y+lx*sn-ly*cs;W[i*3+2]=g+J[i*3+2]*k;}
  m.cr=CR0;m.he=.44;m.fb=null;
 }
 m.low=W[CHE*3+2]-g<.45&&W[PEL*3+2]-g<.45;
 /* a ball round all of him (his joints, and his thickest part), so that a rod of its own far from him is passed over
    before the fourteen parts are asked (most of a step's tests are of an arm that is nowhere near him) */
 let cx=0,cy=0,cz=0;for(let i=0;i<16;i++){cx+=W[i*3];cy+=W[i*3+1];cz+=W[i*3+2];}
 cx/=16;cy/=16;cz/=16;let rr=0;
 for(let i=0;i<16;i++){const dx=W[i*3]-cx,dy=W[i*3+1]-cy,dz=W[i*3+2]-cz,d=dx*dx+dy*dy+dz*dz;if(d>rr)rr=d;}
 m.bx=cx;m.by=cy;m.bz=cz;m.br=sqrt(rr)+.16+(m.he||.44)*.26;   // his thickest part (the shoulders, .15) and a hand past his wrist
 return m;
}
const J3=(m     ,i     )=>[m.W[i*3],m.W[i*3+1],m.W[i*3+2]];
/* the point s of the way along part c of him, and the part's radius there (CinderFlesh.partAt where he has a body) */
const PA     ={x:0,y:0,z:0,r:0};
function capAt(m     ,c     ,s     ){
 /* as CinderFlesh.partAt has it, on his body as it will be at the end of this step */
 const W=m.W,j=CAPS[c][0]*3,k=CAPS[c][1]*3;
 PA.x=W[j]+(W[k]-W[j])*s;PA.y=W[j+1]+(W[k+1]-W[j+1])*s;PA.z=W[j+2]+(W[k+2]-W[j+2])*s;
 PA.r=m.cr[c*2]+(m.cr[c*2+1]-m.cr[c*2])*clamp(s,0,1);
 return PA;
}
/* A ball (its centre X, its radius r) put outside every part of him but one: the plan does not pass through him. */
function clear(m     ,X     ,r     ,skip     ){
 const W=m.W,cr=m.cr,gp=ZF.gap;
 for(let c=0;c<14;c++){
  if(c===skip)continue;
  const j=CAPS[c][0]*3,k=CAPS[c][1]*3,ax=W[j],ay=W[j+1],az=W[j+2];
  let bx=W[k],by=W[k+1],bz=W[k+2];
  if(c===C_LFO||c===C_RFO){bx+=(bx-ax)*m.he;by+=(by-ay)*m.he;bz+=(bz-az)*m.he;}     // his forearm runs on into his hand
  const dx=bx-ax,dy=by-ay,dz=bz-az,dd=dx*dx+dy*dy+dz*dz;
  let s=dd>1e-12?((X[0]-ax)*dx+(X[1]-ay)*dy+(X[2]-az)*dz)/dd:0;s=s<0?0:s>1?1:s;
  const qx=ax+dx*s,qy=ay+dy*s,qz=az+dz*s,ex=X[0]-qx,ey=X[1]-qy,ez=X[2]-qz,e=sqrt(ex*ex+ey*ey+ez*ez);
  const rr=cr[c*2]+(cr[c*2+1]-cr[c*2])*s+r+gp;
  if(e>=rr)continue;
  if(e>1e-6){const f=rr/e;X[0]=qx+ex*f;X[1]=qy+ey*f;X[2]=qz+ez*f;}else X[2]=qz+rr;
 }
 return X;
}
/* The nearest points of two segments, p1 to q1 and p2 to q2 (Ericson 2005, 5.1.9, as flesh.ts has it): s and t along
   each, the distance d, and x y z from the second's point to the first's. */
const SS     ={s:0,t:0,d:0,x:0,y:0,z:0};
function segSeg(a     ,b     ,P     ,j     ,k     ,e     ){
 const p2x=P[j],p2y=P[j+1],p2z=P[j+2];
 let q2x=P[k],q2y=P[k+1],q2z=P[k+2];
 if(e>0){q2x+=(q2x-p2x)*e;q2y+=(q2y-p2y)*e;q2z+=(q2z-p2z)*e;}
 const d1x=b[0]-a[0],d1y=b[1]-a[1],d1z=b[2]-a[2],d2x=q2x-p2x,d2y=q2y-p2y,d2z=q2z-p2z,rx=a[0]-p2x,ry=a[1]-p2y,rz=a[2]-p2z;
 const A=d1x*d1x+d1y*d1y+d1z*d1z,E=d2x*d2x+d2y*d2y+d2z*d2z,f=d2x*rx+d2y*ry+d2z*rz;
 let s=0,t=0;
 if(A<=1e-12&&E<=1e-12){s=0;t=0;}
 else if(A<=1e-12){s=0;t=clamp(f/E,0,1);}
 else{
  const c=d1x*rx+d1y*ry+d1z*rz;
  if(E<=1e-12){t=0;s=clamp(-c/A,0,1);}
  else{
   const bb=d1x*d2x+d1y*d2y+d1z*d2z,den=A*E-bb*bb;
   s=den>1e-12?clamp((bb*f-c*E)/den,0,1):0;t=(bb*s+f)/E;
   if(t<0){t=0;s=clamp(-c/A,0,1);}else if(t>1){t=1;s=clamp((bb-c)/A,0,1);}
  }
 }
 SS.s=s;SS.t=t;SS.x=a[0]+d1x*s-(p2x+d2x*t);SS.y=a[1]+d1y*s-(p2y+d2y*t);SS.z=a[2]+d1z*s-(p2z+d2z*t);
 SS.d=sqrt(SS.x*SS.x+SS.y*SS.y+SS.z*SS.z);
 return SS;
}
/* How deep a rod of its own (a to b, radius ra at a and rb at b) lies in him, over every part of him but skip: the
   deepest (m, as flesh.ts reckons a touch: the two radii and its gap), how far along the rod (s), which part (c) and the
   way out of him (n). */
const DEEP     ={d:0,s:0,c:-1,n:[0,0,1]};
function inHim(m     ,a     ,b     ,ra     ,rb     ,skip     ){
 const W=m.W,cr=m.cr;let best=0,bs=0,bc=-1,nx=0,ny=0,nz=1;
 /* the rod's own ball against his: apart, nothing of the rod is in him */
 if(m.br>0){const hx=(a[0]+b[0])*.5-m.bx,hy=(a[1]+b[1])*.5-m.by,hz=(a[2]+b[2])*.5-m.bz,
  rr=.5*sqrt((b[0]-a[0])*(b[0]-a[0])+(b[1]-a[1])*(b[1]-a[1])+(b[2]-a[2])*(b[2]-a[2]))+(ra>rb?ra:rb)+m.br+ZF.gap;
  if(hx*hx+hy*hy+hz*hz>rr*rr){DEEP.d=0;DEEP.s=0;DEEP.c=-1;DEEP.n[0]=0;DEEP.n[1]=0;DEEP.n[2]=1;ZF.stats.ballSkips=(ZF.stats.ballSkips||0)+1;return DEEP;}}
 for(let c=0;c<14;c++){
  if(c===skip)continue;
  const q=segSeg(a,b,W,CAPS[c][0]*3,CAPS[c][1]*3,c===C_LFO||c===C_RFO?m.he:0);
  const dp=ra+(rb-ra)*q.s+cr[c*2]+(cr[c*2+1]-cr[c*2])*q.t+ZF.gap-q.d;
  if(dp>best){best=dp;bs=q.s;bc=c;if(q.d>1e-9){nx=q.x/q.d;ny=q.y/q.d;nz=q.z/q.d;}else{nx=0;ny=0;nz=1;}}
 }
 DEEP.d=best;DEEP.s=bs;DEEP.c=bc;DEEP.n[0]=nx;DEEP.n[1]=ny;DEEP.n[2]=nz;
 return DEEP;
}
/* Where the ground under its hips may be: out of every part of him low enough to be in the way of its hips and legs (a
   column from z0 to z1 of radius R about x, y), put out sideways by as much as it is in. */
const XY=[0,0],LOW=[C_ABD,3,C_LTH,C_LSK,C_RTH,C_RSK];
/* what of a man lying a knee is not put down on: his trunk, hips, arms and legs (his head is above the ground's height) */
const LIES=[C_ABD,1,2,3,6,C_LFO,8,C_RFO,C_LTH,C_LSK,C_RTH,C_RSK];
function clearXY(m     ,x     ,y     ,z0     ,z1     ,R     ,caps      ){
 const W=m.W,cr=m.cr,a=[0,0,0],b=[0,0,0];
 for(let it=0;it<2;it++)for(const c of caps||LOW){
  a[0]=b[0]=x;a[1]=b[1]=y;a[2]=z0;b[2]=z1;
  const q=segSeg(a,b,W,CAPS[c][0]*3,CAPS[c][1]*3,c===C_LFO||c===C_RFO?m.he:0);
  const rr=R+cr[c*2]+(cr[c*2+1]-cr[c*2])*q.t+ZF.gap;
  if(q.d>=rr)continue;
  let hx=q.x,hy=q.y,hl=sqrt(hx*hx+hy*hy);
  if(hl<1e-6){hx=x-m.W[PEL*3];hy=y-m.W[PEL*3+1];hl=sqrt(hx*hx+hy*hy);if(hl<1e-6){hx=1;hy=0;hl=1;}}
  const need=sqrt(Math.max(0,rr*rr-q.z*q.z));
  if(hl<need){x+=hx/hl*(need-hl);y+=hy/hl*(need-hl);}
 }
 XY[0]=x;XY[1]=y;
 return XY;
}

/* ---- what is kept of one of them between steps -------------------------------------------------------------------- */
const ST=new WeakMap(),LOOK=new WeakMap();
const limb=()=>({on:true,x:0,y:0,z:0,fx:0,fy:0,fz:0,t0:0,T:.4,at:-1,lift:0,lx:0,ly:0,has:false,c:pt()});
function stateOf(z     ){
 let st=ST.get(z);
 if(!st){
  st={sim:null,t:-1,px:0,py:0,B:null,kind:'',mode:'',drag:-1,reachy:false,own:0,side:1,n:0,
   rt:pt(),fa:0,fw:0,ft:[limb(),limb()],pm:[limb(),limb()],kd:[[0,0,0],[0,0,0]],ad:[[0,0,0],[0,0,0]],
   lp:[0,0],lat:num(),pz:num(),lean:num(),tw:num(),th:num(),hd:[pt(),pt()],he:pt(),hs:pt(),as:new Map(),hg:[null,null]         ,hc:[-1,-1],hv:[0,0],hn:[null,null]         ,ep:[null,null]         ,d1:null       ,d2:null       ,d3:null       ,
   on:[false,false],rf:{n:-1,t0:0,T:.3,need:0,from:[[0,0,0],[0,0,0]]},
   kn:{on:false,ph:'',t0:0,T:1,rear:1,lead:0,F:[1,0,0],kx:[[0,0,0],[0,0,0]],ax:[[0,0,0],[0,0,0]],P0:[0,0,0],a0:[0,0,0],up:[0,0,0],th0:0,Pe:[0,0,0],Rs:null       },
   bt:{ph:'idle',t0:0,T:.3,part:null       ,rule:null       ,cap:0,s:0,phi:0,up:0,next:0,from:[0,0,0],n:0,seen:-1,hold:0,since:0,at:0,gap:1,reached:false,man:null       ,mx:0,my:0,mz:0},
   J:new Float32Array(48),W:new Float64Array(48),
   rec:{hands:[]         ,phase:'walk',s:0,feet:{l:{on:true,x:0,y:0,z:0},r:{on:true,x:0,y:0,z:0}},knees:{l:{on:false,x:0,y:0,z:0},r:{on:false,x:0,y:0,z:0}},
    man:null       ,lag:0,bite:null       ,W:null       }};
  st.rec.W=st.W;
  ST.set(z,st);
 }
 return st;
}
/* The lengths the plan is made with: the body record it kept (physique.ts), by its kind's size. The joints are where
   body.ts puts a man's: hips .27 of the hips' breadth out, shoulders .4 of the shoulders', the chest .6 of the way up
   the trunk, the neck 5 cm above the shoulders, the head's middle 11.5 cm under its top, the hand's joint at the middle
   of the hand. */
function buildOf(sim     ,z     ,st     ){
 const b=sim.bodyOf?sim.bodyOf(z):null,kind=z.zombie||'walker';
 if(st.B&&st.B.rec===b&&st.B.kind===kind)return st.B;
 const g=b&&b.seg||{},H0=b&&b.stature||1.75,k=ZF.big[kind]||1,H=H0*k;
 const hipH=(g.hipH||.53*H0)*k,shH=(g.shoulderH||.818*H0)*k,tr=shH-hipH;
 const B     ={rec:b,kind,k,H,hipH,shH,L1:.6*tr,hs:.4*tr,L2:.4*tr+.05*k,L3:H-.115*k-shH-.05*k,
  sw:(g.shoulderW||.259*H0)*.4*k,hw:(g.hipW||.191*H0)*.27*k,
  ua:(g.upperArm||.186*H0)*k,fa:((g.forearm||.146*H0)+(g.hand||.108*H0)*.5)*k,
  th:(g.thigh||.245*H0)*k,sk:(g.shank||.246*H0)*k,ankle:.07*k,kneeZ:.08*k,
  rHand:.036*k,rHead:.105*k,rTho:.15*k,ext:.6*(g.hand||.108*H0)*k};
 B.leg=(B.th+B.sk)*.995;B.legLo=least(B.th,B.sk,.766);
 B.armHi=(B.ua+B.fa)*.995;B.armLo=least(B.ua,B.fa,.8192)+.004;
 B.skh=sqrt(Math.max(0,B.sk*B.sk-(B.kneeZ-B.ankle)*(B.kneeZ-B.ankle)));   // a shin lying on the ground: knee to ankle along it
 st.B=B;
 return B;
}
P.zFightBuild=function(z     ){const B=buildOf(this,z,stateOf(z));return{big:B.k,stature:B.H,hipH:B.hipH,shoulderH:B.shH,chest:B.L1,neck:B.L2,head:B.L3,
 shoulder:B.sw,shoulderUp:B.hs,hip:B.hw,upperArm:B.ua,forearm:B.fa,thigh:B.th,shank:B.sk,ankle:B.ankle};};

/* It starts afresh: its hips over its place, its feet under them, nothing in motion. */
function settle(sim     ,z     ,st     ,t     ){
 const D=DM(),B=buildOf(sim,z,st),kind=z.zombie||'walker',K=ZF.kinds[kind]||ZF.kinds.walker;
 st.sim=sim;st.kind=kind;st.px=z.x;st.py=z.y;st.n=0;
 const id=typeof z.id==='number'?z.id|0:0,r=(n     )=>S.livingDice?S.livingDice(0x5a1f17,id,n):.5;
 st.reachy=r(0)<K.reachy;st.drag=K.drag?(r(1)<.5?0:1):-1;st.own=(r(2)-.5)*.08;st.side=r(3)<.5?1:-1;
 const rt=st.rt;rt.has=true;rt.x=rt.gx=z.x;rt.y=rt.gy=z.y;rt.z=rt.gz=0;rt.vx=rt.vy=rt.vz=0;
 st.fa=z.angle||0;st.fw=0;
 const sa=D.sin(st.fa),ca=D.cos(st.fa),w=K.width*B.k;
 for(let i=0;i<2;i++){
  const f=st.ft[i],sg=i?-1:1;
  f.on=true;f.x=z.x+sa*sg*w;f.y=z.y-ca*sg*w;f.z=groundAt(sim,f.x,f.y)+B.ankle;f.at=t-1;
  st.pm[i].on=false;st.pm[i].at=-1;st.hd[i].has=false;st.on[i]=false;
 }
 st.lat.has=st.pz.has=st.lean.has=st.tw.has=st.th.has=st.he.has=false;st.lp[0]=st.lp[1]=0;
 {const q=st.hs;q.has=true;q.x=q.y=q.z=q.gx=q.gy=q.gz=q.vx=q.vy=q.vz=0;}
 st.as.clear();st.hg[0]=st.hg[1]=null;st.hn[0]=st.hn[1]=null;st.ep[0]=st.ep[1]=null;st.d1=st.d2=st.d3=null;st.bt.next=0;
 st.kn.on=false;st.kn.ph='';st.kn.Rs=null;st.bt.ph='idle';st.bt.seen=-1;st.bt.man=null;st.rf.n=-1;st.mode='';
 ZF.stats.fresh++;
 /* Its hands, head and feet go on from where it was drawn a moment ago (flesh-men.ts zDrawnPose: its body if it has one,
    else the pose the page draws it in), its hands and head at the speed a hand or a head can, its feet by its own steps
    from where they stood, rather than starting where this plan first wants them: that put its hands on the man in the
    picture its body began, 24 to 78 cm from where they had been drawn, and its feet side by side under its hips where
    the drawing had them a stride apart (an ankle 29 cm). A foot drawn in the air is set down where it was over. */
 if(sim.zDrawnPose&&sim.zDrawnPose(z,SEED)){
  for(let i=0;i<2;i++){const c=st.hd[i],j=(i?RWR:LWR)*3;c.has=true;c.x=c.gx=SEED[j];c.y=c.gy=SEED[j+1];c.z=c.gz=SEED[j+2];c.vx=c.vy=c.vz=0;}
  const q=st.he,j=HEA*3;q.has=true;q.x=q.gx=SEED[j];q.y=q.gy=SEED[j+1];q.z=q.gz=SEED[j+2];q.vx=q.vy=q.vz=0;
  for(let i=0;i<2;i++){const f=st.ft[i],k=(i?RAN:LAN)*3;f.x=SEED[k];f.y=SEED[k+1];f.z=groundAt(sim,f.x,f.y)+B.ankle;}
 }
}
const SEED=new Float64Array(48);

/* ---- who it goes for ------------------------------------------------------------------------------------------------ */
const NEARBY       =[];
/* the nearest living man within ZF.near of it; looked for afresh every ZF.scan seconds, kept between */
function manFor(sim     ,z     ,t     ){
 let k=LOOK.get(z);if(!k){k={sim:null,t:-9,man:null};LOOK.set(z,k);}
 const R=ZF.near;
 if(k.sim===sim&&t>=k.t&&t-k.t<ZF.scan){
  const m=k.man;if(!m)return null;
  const dx=m.x-z.x,dy=m.y-z.y;return living(m)&&dx*dx+dy*dy<=(R+.4)*(R+.4)?m:null;
 }
 k.sim=sim;k.t=t;k.man=null;
 const U=sim.units,L=sim.menNear?sim.menNear(z.x,z.y,R,NEARBY):null,n=L?L.length:U.length;
 let best=R*R,man=null;
 for(let i=0;i<n;i++){
  const u=U[L?L[i]:i];
  if(!u||u===z||u.zombie||u.vehicle||u.fixture||!living(u))continue;
  const dx=u.x-z.x,dy=u.y-z.y,d=dx*dx+dy*dy;
  if(d<best){best=d;man=u;}
 }
 k.man=man;
 return man;
}
const entOf=(sim     ,id     )=>id==null?null:typeof id==='object'?id:sim.entity?sim.entity(id):sim.units[id];
P.zFightWants=function(z     ){
 if(!ZF.on||!z||!z.zombie||!living(z))return false;
 const t=this.time;
 if(this.gripsOn&&this.gripsOn(z).length)return true;
 const f=z._grR;if(f&&f.until>t)return true;
 const st=ST.get(z);
 if(st&&st.sim===this&&(st.kn.on||st.bt.ph!=='idle'))return true;
 return!!manFor(this,z,t);
};

/* ---- where a hand takes hold --------------------------------------------------------------------------------------- */
/* The part of him a grip names and how far along it, for the first hand on it (n 0) and the second (n 1); tan: the hand
   lies round a limb (its forearm passing beside it), not flat against a trunk. */
function holdSpec(g     ,n     ,m     ,to     ){
 const p=g.part||'chest',L=p[0]==='l';
 if(g.weapon!=null||p==='weapon'){
  /* his weapon is in his hands and the plan has no weapon to read: beyond the hand of his that is nearer it */
  const l=far(J3(m,LWR),to)<far(J3(m,RWR),to);return{cap:l?C_LFO:C_RFO,s:n?1.25:1.45,tan:true};
 }
 if(p==='lAn'||p==='rAn')return{cap:L?C_LSK:C_RSK,s:n?.5:.8,tan:true};
 if(p==='lKn'||p==='rKn')return n?{cap:L?C_LTH:C_RTH,s:.8,tan:true}:{cap:L?C_LSK:C_RSK,s:.12,tan:true};
 if(p==='lEl'||p==='rEl')return n?{cap:L?C_LFO:C_RFO,s:.28,tan:true}:{cap:L?C_LUP:C_RUP,s:.78,tan:true};
 if(p==='lWr'||p==='rWr')return{cap:L?C_LFO:C_RFO,s:n?.5:.82,tan:true};
 return{cap:C_THO,s:.82,tan:false};                  // his collar: the top of his chest, a hand either side of his neck
}
/* Where the joint of a hand (the middle of the hand) sits to hold that point: half a hand's thickness off his surface, on
   the side its shoulder is; round a limb it lies beside the limb, so that its forearm passes it and does not run into
   it. az: rad round the part from the line to its shoulder. Returns the place and d, its distance from the point of the
   part's middle line (what the pin that holds it there keeps). */
/* eight ways round a limb (cosine, sine), written out so that no engine's sine is asked */
const RING=[[1,0],[.7071067811865476,.7071067811865476],[0,1],[-.7071067811865476,.7071067811865476],[-1,0],
 [-.7071067811865476,-.7071067811865476],[0,-1],[.7071067811865476,-.7071067811865476]];
function holdAt(X     ,m     ,sp     ,Sh     ,hi     ,az     ,was      ){
 const B=X.B,D=DM(),a=capAt(m,sp.cap,sp.s),A=[a.x,a.y,a.z],r=a.r;
 /* the middle of its hand on his surface: his part's radius, its hand's and the gap flesh.ts keeps between two parts */
 const rad=r+B.rHand+ZF.gap+.002;
 const j=CAPS[sp.cap][0],k=CAPS[sp.cap][1];
 const ax=j===k?UP:unit(sub(J3(m,k),J3(m,j)));
 const to=sub(Sh,A);
 let h0=mad(to,ax,-dot(to,ax));if(len(h0)<1e-6)h0=[-X.F[0],-X.F[1],0];h0=unit(h0);
 const side=cross(ax,h0);
 if(sp.tan){
  /* round a limb: on the half of it that faces its shoulder (a hand closes on a sleeve from its own side; the far side
     was had only by an arm wrapped round him), of five ways round that half the one most open (nothing else of him
     there: a hand put between his arm and his chest is pushed out of both), most nearly facing its shoulder, and the side
     it took when it took hold (before that, its own side or the top) */
  const sg=hi?-1:1;let bW     =null,bn     =null,bc=1e9;
  for(const q of [0,1,7,2,6]){
   const c=RING[q][0],s=RING[q][1],n=[h0[0]*c+side[0]*s,h0[1]*c+side[1]*s,h0[2]*c+side[2]*s];
   const W0=mad(A,n,rad),W=[W0[0],W0[1],W0[2]];clear(m,W,B.rHand,sp.cap);
   let cost=far(W,W0)*2+(1-c)*.15;
   cost+=was?(1-dot(n,was))*.05:-(sg*dot(n,X.L)+.6*n[2])*.02;
   if(cost<bc){bc=cost;bW=W;bn=n;}
  }
  return{W:bW,d:far(bW,A),cap:sp.cap,s:sp.s,n:bn,A};
 }
 const ca=D.cos(az),sa=D.sin(az);
 /* (ax x h0) is to its left when he stands and it faces him (the map's handedness) */
 const n=unit([h0[0]*ca+side[0]*sa,h0[1]*ca+side[1]*sa,h0[2]*ca+side[2]*sa]);
 const W=mad(A,n,rad);
 clear(m,W,B.rHand,sp.cap);
 return{W,d:far(W,A),cap:sp.cap,s:sp.s,n,A};
}
/* How deep an arm laid from S0 by the elbow E to the middle of its hand W lies in him (m, its upper arm's and its
   forearm's deepest, added). */
function armIn(X     ,m     ,S0     ,E     ,W     ){
 const R=X.R;
 return inHim(m,S0,E,R[0],R[1],-1).d+inHim(m,E,W,R[2],R[4],-1).d;
}
/* Which way its elbow points (pole, at right angles to the line from shoulder to hand): the way its kind's arm goes, or
   when that lays the arm in him, the nearest way round the line from shoulder to hand that does not (or least does). */
const TURNS=[.4,-.4,.8,-.8,1.2,-1.2];
function poleOut(X     ,m     ,S0     ,W     ,pole     ){
 const B=X.B;
 if(!m)return pole;
 const p0=armIn(X,m,S0,ik(S0,W,B.ua,B.fa,pole),W);
 if(p0<=1e-4)return pole;
 const D=DM(),au=unit(sub(W,S0)),pc=cross(au,pole);
 let bp=pole,bc=p0*10;
 for(const a of TURNS){
  const c=D.cos(a),s=D.sin(a),pr=[pole[0]*c+pc[0]*s,pole[1]*c+pc[1]*s,pole[2]*c+pc[2]*s];
  const q=armIn(X,m,S0,ik(S0,W,B.ua,B.fa,pr),W)*10+abs(a)*.03;
  if(q<bc){bc=q;bp=pr;}
 }
 return bp;
}
/* A hand whose rod lies in him (flesh.ts runs a hand on past its joint by he of the forearm, straight) is put out of
   him by as much, twice over, within its arm's reach; W is moved in place. */
function handOut(X     ,m     ,S0     ,W     ,pole     ){
 const B=X.B,R=X.R;
 for(let it=0;it<2;it++){
  const E=ik(S0,W,B.ua,B.fa,pole),u=unit(sub(W,E)),Hn=mad(W,u,B.fa*X.he);
  const q=inHim(m,W,Hn,R[4],R[3],-1);
  if(q.d<=1e-4)break;
  const P=within(S0,mad(W,q.n,q.d),B.armLo,B.armHi);W[0]=P[0];W[1]=P[1];W[2]=P[2];
 }
 return W;
}
/* Where its hands would take hold if the reach came off now: grapple.ts's own rule (meets) without its dice. */
function meetGuess(X     ,man     ,low     ){
 const D=DM(),a=man.angle||0,fx=D.cos(a),fy=D.sin(a),z=X.z;
 const dx=z.x-man.x,dy=z.y-man.y,d=sqrt(dx*dx+dy*dy)||1e-6,c=(dx*fx+dy*fy)/d,sd=(dx*fy-dy*fx)/d,left=sd>=0;
 if(low)return{part:left?'lAn':'rAn',what:'leg',hands:2};
 if(c>.5)return abs(sd)<.3?{part:'chest',what:'collar',hands:2}:{part:left?'lEl':'rEl',what:'sleeve',hands:2};
 if(c>-.4)return{part:left?'lEl':'rEl',what:'sleeve',hands:2};
 return{part:'chest',what:'collar',hands:2,behind:true};
}

/* ---- the bite: what its mouth can get to, and where its head must be for its mouth to be on it -------------------- */
/* The places on him its teeth could close on: the part of his solid body, how far along it, the wound's name (the
   battle's bite parts), and how much from above it comes at it (his neck is bitten in the angle of his jaw and shoulder). */
const BITES       =[[C_NCK,.45,'neck',.8],[C_HEAD,0,'face',0],[C_LUP,.5,'upper',0],[C_RUP,.5,'upper',0],
 [C_LFO,.3,'forearm',0],[C_LFO,.7,'forearm',0],[C_RFO,.3,'forearm',0],[C_RFO,.7,'forearm',0],[C_LFO,1.2,'hand',0],[C_RFO,1.2,'hand',0],
 [C_THO,.85,'trunk',.4],[C_THO,.3,'trunk',0],[C_ABD,.5,'trunk',0],[C_LTH,.5,'leg',0],[C_RTH,.5,'leg',0],[C_LSK,.5,'leg',0],[C_RSK,.5,'leg',0]];
const PHI=[0,.87,-.87];
/* The middle of its head when its mouth is on that place: against the part on the side its own neck is (phi: rad round
   the part from there; up: how much from above), and outside every other part of him. */
function biteAt(X     ,sp     ){
 const m=X.m,B=X.B,D=DM(),a=capAt(m,sp.cap,sp.s),A=[a.x,a.y,a.z],r=a.r;
 const j=CAPS[sp.cap][0],k=CAPS[sp.cap][1],ax=j===k?UP:unit(sub(J3(m,k),J3(m,j)));
 let e1=sub(X.N,A);e1=mad(e1,ax,-dot(e1,ax));
 if(len(e1)<1e-6)e1=[-X.F[0],-X.F[1],.2];
 e1=unit(e1);
 const e2=cross(ax,e1),cp=D.cos(sp.phi||0),sn=D.sin(sp.phi||0),u=sp.up||0;
 const n=unit([e1[0]*cp+e2[0]*sn,e1[1]*cp+e2[1]*sn,e1[2]*cp+e2[2]*sn+u]);
 const C=mad(A,n,r+B.rHead*ZF.mouth);
 clear(m,C,B.rHead,sp.cap);clear(m,C,B.rHead,sp.cap);
 return{C,A,r};
}
/* Which of those it goes for: the nearest to its mouth that his own body leaves open and its trunk can bend to, the part
   the battle's rule names (want) before another unless the other is ZF.bite.other nearer. only: no part but that one (a
   name), or none but those (a list). */
function biteChoose(X     ,want     ,only     ){
 const m=X.m,B=X.B,st=X.st,hd=[st.he.x,st.he.y,st.he.z],reach=B.L1+B.L2+B.L3+ZF.hinge.fwd*B.k;
 let best     =null,bc=1e9;
 for(const c of BITES){
  if(only&&(typeof only==='string'?c[2]!==only:!only.includes(c[2])))continue;
  for(let q=0;q<3;q++){
   const sp={cap:c[0],s:c[1],phi:PHI[q],up:c[3]},at=biteAt(X,sp),gp=far(at.C,at.A)-at.r-B.rHead;
   if(gp>ZF.jaw||far(at.C,X.Pv)>reach||at.C[2]-m.g<B.rHead)continue;
   const cost=far(at.C,hd)+(c[2]===want?0:ZF.bite.other)+gp;
   if(cost<bc){bc=cost;best={part:c[2],cap:c[0],s:c[1],phi:PHI[q],up:c[3]};}
  }
 }
 return best;
}
/* What it goes for with its teeth now, as grapple.ts's lunge chooses where that one reads his body (the frame, the held
   arm, the leg), or null when its mouth has nothing in reach and it only pulls. Where grapple.ts throws its own dice (a
   man on the ground; the neck or the face in close) the part is not a throw here: it is the nearest of those its mouth
   can get to (only), and P.zFightBite says which, for the battle to read (decided 2026-12-15). */
function bitePart(X     ){
 const sim=X.sim,man=X.man,z=X.z,g=X.mine.length?(X.mine.find((q     )=>q.held===man.id)||null):null;
 if(X.m.low||manDown(man))return{part:null,only:ZF.down,g};
 const act=man._grAct;
 if(act&&act.kind==='frame'&&act.on===z.id&&act.at<=X.t)return{part:'forearm',g};
 if(g&&(g.what==='sleeve'||g.what==='wrist')&&g.weapon==null){const a=sim.gripArm?sim.gripArm(man,g):null;return a&&!a.part?null:{part:a&&a.part||'forearm',g};}
 if(g&&g.what==='leg')return{part:'leg',g};
 const GR=S.meleeModel&&S.meleeModel.grapple,mouth=GR&&GR.mouth||.5;
 if(!g||g.d<=mouth)return{part:null,only:g&&g.behind?['neck','upper']:['neck','face'],g};
 return null;
}

/* ---- the plan --------------------------------------------------------------------------------------------------------- */
const X     ={};
P.zFightPlan=function(z     ,t     ,J     ){
 const sim=this,st=stateOf(z);
 if(st.sim===sim&&st.t===t){if(J)J.set(st.J);return st.rec;}
 const D=DM(),h=sim._bodyDt||sim.stepSeconds||1/60;
 let dt=t-st.t;
 const jump=(z.x-st.px)*(z.x-st.px)+(z.y-st.py)*(z.y-st.py);
 if(st.sim!==sim||!(dt>0)||dt>.5||jump>9||st.kind!==(z.zombie||'walker')){settle(sim,z,st,t);dt=h;}
 st.t=t;st.px=z.x;st.py=z.y;st.n++;
 const B=buildOf(sim,z,st),kind=st.kind,K=ZF.kinds[kind]||ZF.kinds.walker,ZB=S.zbodyModel||{};
 const GR=S.meleeModel&&S.meleeModel.grapple||{};
 X.sim=sim;X.z=z;X.st=st;X.t=t;X.dt=dt;X.B=B;X.K=K;
 /* its own arms' thickness and the run of its hands past their joints, as its solid body has them (flesh.ts) */
 {const fz=sim.fleshOf?sim.fleshOf(z):null,zc=fz&&fz.cr?fz.cr:null,k=B.k;
  X.he=fz&&fz.he>0?fz.he:B.ext/B.fa;
  const f0=zc?zc[C_LFO*2]:.044*k,f1=zc?zc[C_LFO*2+1]:.036*k;
  X.R=[zc?zc[C_LUP*2]:.052*k,zc?zc[C_LUP*2+1]:.046*k,f0,f1,f0+(f1-f0)/(1+X.he)];
  X.RL=[zc?zc[C_LTH*2]:.085*k,zc?zc[C_LTH*2+1]:.062*k,zc?zc[C_LSK*2]:.058*k,zc?zc[C_LSK*2+1]:.045*k];}
 ZF.stats.plans++;

 /* what the battle says of it */
 const zb=z.zb,bal=z.bal,bm=bal?bal.mode:'up';
 const lameL=!!(zb&&zb.legs&&(zb.legs.l.broken||zb.legs.l.cap<.35)),lameR=!!(zb&&zb.legs&&(zb.legs.r.broken||zb.legs.r.cap<.35));
 const noLegs=!!(zb&&(zb.cord||zb.pelvis||zb.collapsed))||lameL&&lameR;
 const armOk=[!(zb&&zb.arms&&(zb.arms.l.broken||zb.arms.l.cap<=.15||zb.cord==='cervical')),!(zb&&zb.arms&&(zb.arms.r.broken||zb.arms.r.cap<=.15||zb.cord==='cervical'))];
 const low=kind==='crawler'||!!z.zcrawl||z.posture==='prone'||bm==='crawl'||bm==='down'||bm==='falling'||bm==='rising'||noLegs;
 const all=sim.gripsOn?sim.gripsOn(z):[],mine       =[];
 for(const g of all)if(g.holder===z.id)mine.push(g);
 X.mine=mine;
 let man=mine.length?entOf(sim,mine[0].held):null;
 if(!living(man))man=manFor(sim,z,t);
 const m=man?manPose(sim,man,t):null;
 X.man=man;X.m=m;
 const rt=st.rt,fl=z._grR,flying=!!(fl&&fl.until>t)&&!mine.length&&!!man;
 const cad=(ZB.cadence&&ZB.cadence[kind])||4.4,top=(ZB.speed&&ZB.speed[kind])||.7;
 const kn=st.kn;

 /* ---- the ground under its hips goes after its place ---- */
 let gx=z.x,gy=z.y,faceGoal=z.angle||0,dm=1e9,mx=0,my=0;
 if(man){mx=m.W[PEL*3];my=m.W[PEL*3+1];dm=sqrt((mx-rt.x)*(mx-rt.x)+(my-rt.y)*(my-rt.y));}
 if(flying){
  /* the reach is a lurch: its hips are already on their way when the battle moves its place at the end of it */
  const rf=st.rf,kb=sim.bodyK?sim.bodyK(z):1;
  if(rf.n!==fl.n){
   rf.n=fl.n;rf.T=(GR.reachT&&(GR.reachT[kind]||GR.reachT.def)||.32)*(armOk[0]&&armOk[1]?1:1.15)*(low?1.3:1);rf.t0=fl.until-rf.T;
   if(rf.t0>t)rf.t0=t;if(rf.t0<t-rf.T)rf.t0=t-dt;
   for(let i=0;i<2;i++){const c=st.hd[i];rf.from[i][0]=c.x;rf.from[i][1]=c.y;rf.from[i][2]=c.z;}
   ZF.stats.reaches++;
  }
  const dx=man.x-z.x,dy=man.y-z.y,d=sqrt(dx*dx+dy*dy)||1e-6;
  const reachM=(low?(GR.groundReach||.85):(GR.armReach||.95))*kb,lurch=low?0:(GR.lurch!=null?GR.lurch:.5)*kb;
  rf.need=clamp(d-reachM,0,lurch);
  const s=mj5((t-rf.t0)/Math.max(1e-6,fl.until-rf.t0));
  gx+=dx/d*rf.need*s;gy+=dy/d*rf.need*s;
 }
 const engaged=!!man&&(mine.length>0||flying||dm<ZF.faceFrom);
 if(engaged&&dm>.05)faceGoal=D.atan2(my-rt.y,mx-rt.x);

 /* ---- down to a man on the ground, and up again ---- */
 const tempo=K.tempo,KN=ZF.kneel;
 if(!low&&!kn.on&&man&&m.low&&dm<ZF.kneelFrom+.4&&(mine.length>0||dm<ZF.kneelFrom)&&!lameL&&!lameR&&(bm==='up'||!bal)){
  /* beside his trunk on the side it is, facing across him; it will stand off a shin's length and go down toward him */
  const a=J3(m,PEL),b=J3(m,NEC);let hx=b[0]-a[0],hy=b[1]-a[1],hl=sqrt(hx*hx+hy*hy)||1e-6;
  /* sitting up, his trunk stands over his hips and its line along the ground is a few centimetres long, pointing
     anywhere: the line he lies along is then his legs', from his feet to his hips (decided 2026-12-15) */
  if(hl<.25*B.k){const fx=a[0]-(m.W[LAN*3]+m.W[RAN*3])*.5,fy=a[1]-(m.W[LAN*3+1]+m.W[RAN*3+1])*.5,fl=sqrt(fx*fx+fy*fy);
   if(fl>.2){hx=fx;hy=fy;hl=Math.max(hl,.25*B.k);const k=hl/fl;hx*=k;hy*=k;}}
  {const q=sqrt(hx*hx+hy*hy)||1e-6;hx/=q;hy/=q;}
  const al=clamp((rt.x-a[0])*hx+(rt.y-a[1])*hy,-.2*B.k,hl+.1*B.k),qx=a[0]+hx*al,qy=a[1]+hy*al;
  let nx=rt.x-qx,ny=rt.y-qy,nl=sqrt(nx*nx+ny*ny);
  if(nl<.05){nx=-hy;ny=hx;nl=1;}nx/=nl;ny/=nl;
  let kx=qx+nx*KN.side*B.k,ky=qy+ny*KN.side*B.k;
  /* (decided 2026-12-17) beside him as he lies, not on him: the spot goes out from his line until both its knees, a
     hip's breadth either side of it, are clear of his trunk, arms and legs by a knee's own breadth (KN.side from his
     line alone put a knee on his upper arm in 215 of 1079 kneeling steps, and his body was pressed into the ground
     under it, so that he could not get up) */
  if(m.W&&m.cr){const g0=groundAt(sim,kx,ky);
   for(let it=0;it<3;it++){let need=0;
    for(const sg of [-1,1]){const x=kx-ny*sg*B.hw,y=ky+nx*sg*B.hw,q=clearXY(m,x,y,g0,g0+B.kneeZ*2,B.kneeZ,LIES);
     const e=(q[0]-x)*nx+(q[1]-y)*ny;if(e>need)need=e;}
    if(need<.005)break;
    need=Math.min(need,.3*B.k);kx+=nx*need;ky+=ny*need;}}
  const ox=kx-z.x,oy=ky-z.y,ol=sqrt(ox*ox+oy*oy),lim=ZF.leadMax+.3;
  if(ol>lim){kx=z.x+ox/ol*lim;ky=z.y+oy/ol*lim;}
  kn.on=true;kn.ph='stepin';kn.t0=t;kn.T=1.4*tempo;kn.F=[-nx,-ny,0];
  kn.Rs=[kx+nx*(B.skh-KN.split*B.k*.5),ky+ny*(B.skh-KN.split*B.k*.5)];
  ZF.stats.kneels++;
 }
 let stance     =null;
 if(kn.on&&kn.ph==='stepin'){
  gx=kn.Rs[0];gy=kn.Rs[1];faceGoal=D.atan2(kn.F[1],kn.F[0]);
  /* a short split stance: the leg it drags behind (or its right), which goes down first */
  /* stepped into: where each foot is meant to stand goes from under its hip to the split over a step's time (it was
     set in one step, and the feet and knees went after a place that had jumped 11 cm) */
  const rear=st.drag>=0?st.drag:1,sk=KN.split*B.k*.5*mj5((t-kn.t0)/(ZF.quick*2*tempo));
  stance=rear?[sk,-sk]:[-sk,sk];
 }

 /* the way it faces: turned no faster than a body turns */
 if(!kn.on||kn.ph==='stepin'){
  const e=wrap(faceGoal-st.fa),ae=abs(e),R=ZF.root,q=R.turnA*dt*.5;
  let v=sqrt(2*R.turnA*ae+q*q)-q;if(v>R.turn)v=R.turn;if(v*dt>ae)v=ae/dt;
  let a=(e<0?-v:v)-st.fw;const mm=R.turnA*dt;if(a>mm)a=mm;else if(a<-mm)a=-mm;
  st.fw+=a;st.fa=wrap(st.fa+st.fw*dt);
 }
 let F=[D.cos(st.fa),D.sin(st.fa),0],L=[F[1],-F[0],0];
 if(kn.on&&kn.ph!=='stepin'){F=kn.F;L=[F[1],-F[0],0];}
 X.F=F;X.L=L;

 const hands=st.rec.hands;hands.length=0;
 let phase='walk',ps=0,Pv     ,hipL     ,hipR     ,knL     ,knR     ,anL     ,anR     ;
 const gnd=(x     ,y     )=>groundAt(sim,x,y);
 let p1=0,p2=0,p3=0,sig=0,crawl=false;
 const knees=st.rec.knees;knees.l.on=knees.r.on=false;

 if(low){
  /* ---- on the ground: it drags itself by its hands, its legs behind it (not its fall or its lying: its crawl) ---- */
  crawl=true;st.mode='crawl';kn.on=false;
  chase(rt,gx,gy,0,dt,Math.max(1.2,top*1.5+.6),ZF.root.v*.6,ZF.root.a);
  const gr=gnd(rt.x,rt.y),hz=.15*B.k;
  Pv=[rt.x,rt.y,gr+hz];
  hipL=mad(Pv,L,B.hw);hipR=mad(Pv,L,-B.hw);
  const dh=sqrt(Math.max(0,B.th*B.th-(hz-B.kneeZ)*(hz-B.kneeZ)));
  for(let i=0;i<2;i++){
   /* a knee and a foot are dragged: each stays where it lies until its bone pulls it on */
   const hp=i?hipR:hipL,kd=st.kd[i],ad=st.ad[i];
   if(st.n<=1||far(kd,hp)>2){kd[0]=hp[0]-F[0]*dh;kd[1]=hp[1]-F[1]*dh;ad[0]=kd[0]-F[0]*B.skh;ad[1]=kd[1]-F[1]*B.skh;}
   let ex=kd[0]-hp[0],ey=kd[1]-hp[1],e=sqrt(ex*ex+ey*ey)||1e-6;
   kd[0]=hp[0]+ex/e*dh;kd[1]=hp[1]+ey/e*dh;kd[2]=gnd(kd[0],kd[1])+B.kneeZ;
   ex=ad[0]-kd[0];ey=ad[1]-kd[1];e=sqrt(ex*ex+ey*ey)||1e-6;
   const ga=gnd(ad[0],ad[1])+B.ankle-B.kneeZ*0,dzk=ga-kd[2],sh=sqrt(Math.max(1e-6,B.sk*B.sk-dzk*dzk));
   ad[0]=kd[0]+ex/e*sh;ad[1]=kd[1]+ey/e*sh;ad[2]=ga;
   /* its hip sits where its thigh's length has it above that knee */
   const dzh=hp[2]-kd[2],hh=sqrt(Math.max(0,B.th*B.th-dzh*dzh));
   ex=kd[0]-hp[0];ey=kd[1]-hp[1];e=sqrt(ex*ex+ey*ey)||1e-6;kd[0]=hp[0]+ex/e*hh;kd[1]=hp[1]+ey/e*hh;
   if(i){knR=[kd[0],kd[1],kd[2]];anR=within(knR,[ad[0],ad[1],ad[2]],B.sk,B.sk);}else{knL=[kd[0],kd[1],kd[2]];anL=within(knL,[ad[0],ad[1],ad[2]],B.sk,B.sk);}
  }
  p1=1.37;p2=1.2;p3=.75;
  phase=bm==='down'||bm==='falling'||bm==='rising'?'down':'crawl';
 }else if(kn.on&&kn.ph!=='stepin'){
  /* ---- on its knees ---- */
  st.mode='kneel';
  const r=kn.rear,l=kn.lead,sr=r?-1:1,KX=kn.kx,AX=kn.ax,tau=(t-kn.t0)/kn.T,pole=[F[0],F[1],-.35];
  const hipOver=(th     )=>{const s=D.sin(th),c=D.cos(th);return[KX[r][0]+F[0]*B.th*s,KX[r][1]+F[1]*B.th*s,KX[r][2]+B.th*c];};
  const gone=sqrt((z.x-(KX[0][0]+KX[1][0])*.5)*(z.x-(KX[0][0]+KX[1][0])*.5)+(z.y-(KX[0][1]+KX[1][1])*.5)*(z.y-(KX[0][1]+KX[1][1])*.5));
  let hr     ,hl     ,ar     ,al     ,kr     ,kl     ;
  /* (decided 2026-12-17) a knee he has come under (an arm drawn in beneath it, his body rolled against it) is pushed off
     him along the ground no faster than a knee shuffles (ZF.kneelSlide), and the other knee, both feet and its hips go
     with it: held where it was put down, it pressed his arm into the ground and he could not get up (its knee was on his
     forearm or upper arm at one kneeling step in five) */
  if(kn.ph==='kneel'&&m&&m.W&&m.cr){
   let mx_=0,my_=0,ml=0;
   for(const i of [0,1]){const c=KX[i],q=clearXY(m,c[0],c[1],c[2]-B.kneeZ,c[2]+B.kneeZ,B.kneeZ,LIES),ex=q[0]-c[0],ey=q[1]-c[1],el=ex*ex+ey*ey;
    if(el>ml){ml=el;mx_=ex;my_=ey;}}
   ml=sqrt(ml);
   if(ml>.01){const k_=Math.min(ml,ZF.kneelSlide*dt)/ml;mx_*=k_;my_*=k_;
    for(const i of [0,1]){KX[i][0]+=mx_;KX[i][1]+=my_;AX[i][0]+=mx_;AX[i][1]+=my_;}}
  }
  if(kn.ph==='knee1'){
   const s=mj5(tau);Pv=mad(kn.P0,sub(kn.Pe,kn.P0),s);
   hr=mad(Pv,L,sr*B.hw);hl=mad(Pv,L,-sr*B.hw);
   ar=[st.ft[r].x,st.ft[r].y,st.ft[r].z];al=[st.ft[l].x,st.ft[l].y,st.ft[l].z];
   kr=ik(hr,within(hr,ar,B.legLo*.6,B.th+B.sk-1e-4),B.th,B.sk,pole);kl=ik(hl,within(hl,al,B.legLo*.6,B.th+B.sk-1e-4),B.th,B.sk,pole);
   phase='knee1';ps=clamp(tau,0,1);
   if(tau>=1){kn.ph='knee2';kn.t0=t;kn.T=KN.down*KN.knee2*tempo;kn.a0=al;kn.th0=KN.half;st.th.has=false;}
  }else{
   let th=st.th.has?st.th.x:kn.th0;
   if(kn.ph==='knee2'){
    th=kn.th0+(KN.sit-kn.th0)*mj5(tau);st.th.has=true;st.th.x=st.th.g=th;st.th.v=0;
    phase='knee2';ps=clamp(tau,0,1);
   }else if(kn.ph==='kneel'){
    /* it sits back or leans over him as its head needs: its hips about half a metre from what it bites */
    let want=KN.sit;
    if(st.bt.ph!=='idle'&&st.bt.ph!=='back'){const hx=(st.bt.mx-(KX[0][0]+KX[1][0])*.5)*F[0]+(st.bt.my-(KX[0][1]+KX[1][1])*.5)*F[1];want=clamp((hx-.5*B.k)/B.th,-.45,.4);}
    /* (decided 2026-12-17) its hips lean over him no further than his body lets them: the hips, a pelvis's depth about
       their middle, stay out of him (leaning to bite, they went into his thigh at one kneeling step in four, up to
       14 cm, and pressed him into the ground) */
    if(m&&m.W&&m.cr&&want>KN.sit){
     const hipIn=(th_     )=>{const h=hipOver(th_),c=mad(h,L,-sr*B.hw);return nearOn(m.W,m.cr,m.he||0,c[0],c[1],c[2],HQ).gap<B.hw;};
     if(hipIn(want)){let lo=KN.sit,hi=want;for(let i=0;i<5;i++){const md=(lo+hi)*.5;if(hipIn(md))hi=md;else lo=md;}want=lo;}
    }
    th=chase1(st.th,want,dt,ZF.trunk.v*.6,ZF.trunk.a*.5);
    phase='kneel';
    /* up again: he is on his feet, or gone, or the battle has taken it somewhere else */
    if(!man||!m.low&&!mine.length||gone>ZF.riseFrom+ZF.leadMax||(!mine.length&&dm>ZF.kneelFrom+.5)){
     kn.ph='rise';kn.t0=t;kn.T=KN.up*tempo;kn.th0=th;kn.a0=[AX[l][0],AX[l][1],AX[l][2]];
     kn.up=[KX[l][0]+F[0]*.14*B.k,KX[l][1]+F[1]*.14*B.k,0];kn.up[2]=gnd(kn.up[0],kn.up[1])+B.ankle;
     ZF.stats.rises++;
    }
   }
   if(kn.ph==='rise'){
    const u=(t-kn.t0)/kn.T,a1=KN.r1,a2=KN.r1+KN.r2;
    phase='rise';ps=clamp(u,0,1);
    if(u<a2){th=kn.th0+(0-kn.th0)*mj5(u/a1);st.th.x=st.th.g=th;}
    else if(!kn.Rs){
     /* standing over the foot it has put down: as high as both feet let it be */
     const hp=hipOver(0),P0=mad(hp,L,-sr*B.hw),ex=kn.up[0]*.65+AX[r][0]*.35-L[0]*(l?-1:1)*K.width*B.k*.3,ey=kn.up[1]*.65+AX[r][1]*.35-L[1]*(l?-1:1)*K.width*B.k*.3;
     let ez=gnd(ex,ey)+B.hipH-K.crouch*B.k;
     for(const q of [kn.up,AX[r]]){const sgn=q===kn.up?-sr:sr,hx=ex+L[0]*sgn*B.hw-q[0],hy=ey+L[1]*sgn*B.hw-q[1],hh=hx*hx+hy*hy;ez=Math.min(ez,q[2]+sqrt(Math.max(.04,B.leg*B.leg-hh)));}
     kn.P0=P0;kn.Pe=[ex,ey,ez];kn.Rs=[ex,ey];
    }
   }
   if(kn.ph==='rise'&&kn.Rs&&(t-kn.t0)/kn.T>=KN.r1+KN.r2){
    const u=(t-kn.t0)/kn.T,s=mj5((u-KN.r1-KN.r2)/KN.r3);
    Pv=mad(kn.P0,sub(kn.Pe,kn.P0),s);
    hr=mad(Pv,L,sr*B.hw);hl=mad(Pv,L,-sr*B.hw);
    ar=AX[r];al=kn.up;
    kr=ik(hr,within(hr,ar,B.legLo*.6,B.th+B.sk-1e-4),B.th,B.sk,pole);kl=ik(hl,within(hl,al,B.legLo*.6,B.th+B.sk-1e-4),B.th,B.sk,pole);
    if(u>=1){
     /* on its feet: they are where it put them, and it walks from here */
     kn.on=false;kn.ph='';kn.Rs=null;st.mode='up';
     for(const i of [r,l]){const f=st.ft[i],q=i===r?AX[r]:kn.up;f.on=true;f.x=q[0];f.y=q[1];f.z=q[2];f.at=t;}
     st.pz.has=true;st.pz.x=st.pz.g=Pv[2]-gnd(Pv[0],Pv[1]);st.pz.v=0;st.lat.has=false;
     st.fa=D.atan2(F[1],F[0]);st.fw=0;
    }
   }else{
    const hp=hipOver(th);hr=hp;Pv=mad(hp,L,-sr*B.hw);hl=mad(Pv,L,-sr*B.hw);
    kr=KX[r];ar=AX[r];
    if(kn.ph==='knee2'||kn.ph==='rise'&&(t-kn.t0)/kn.T>=KN.r1){
     /* the other foot is drawn back as its knee goes down; or brought forward and put down, to get up */
     const down_=kn.ph==='knee2',u=down_?tau:((t-kn.t0)/kn.T-KN.r1)/KN.r2,s=mj5(u),from=kn.a0,to=down_?AX[l]:kn.up;
     al=[from[0]+(to[0]-from[0])*s,from[1]+(to[1]-from[1])*s,from[2]+(to[2]-from[2])*s+(down_?.04:.09)*B.k*D.sin(PI*clamp(u,0,1))];
     al=within(hl,al,B.legLo*.6,B.th+B.sk-1e-4);
     kl=ik(hl,al,B.th,B.sk,pole);
     /* its knee is never under the ground: the foot is carried higher instead */
     const under=KX[l][2]-kl[2];
     if(under>0&&u<1){al=within(hl,[al[0],al[1],al[2]+under*2.2],B.legLo*.6,B.th+B.sk-1e-4);kl=ik(hl,al,B.th,B.sk,pole);}
     if(down_&&tau>=1){kn.ph='kneel';kn.t0=t;}
    }else{kl=KX[l];al=AX[l];}
   }
   knees[r?'r':'l'].on=kn.on&&!(kn.ph==='rise'&&(t-kn.t0)/kn.T>=KN.r1+KN.r2);knees[l?'r':'l'].on=kn.ph==='kneel'||kn.ph==='rise'&&(t-kn.t0)/kn.T<KN.r1;
   for(const i of [0,1]){const q=knees[i?'r':'l'],c=KX[i];q.x=c[0];q.y=c[1];q.z=c[2];}
  }
  if(r){hipR=hr;hipL=hl;knR=kr;knL=kl;anR=ar;anL=al;}else{hipL=hr;hipR=hl;knL=kr;knR=kl;anL=ar;anR=al;}
  /* the ground under its hips is where its knees have it */
  rt.x=rt.gx=Pv[0];rt.y=rt.gy=Pv[1];rt.vx=rt.vy=0;
  for(const i of [0,1]){const f=st.ft[i],q=i?anR:anL;if(kn.on){f.on=kn.ph==='knee1'||(i===r&&false);f.x=q[0];f.y=q[1];f.z=q[2];}}
  p1=.42;p2=.58;p3=.8;
 }else{
  /* ---- on its feet ---- */
  if(st.mode!=='up'){st.mode='up';}
  /* its hips and legs are not meant to be in his: the ground under them is put out of his legs and his hips (the battle
     keeps the two places at least 0.42 m apart, but a man's leading leg is often 0.4 m ahead of his place) */
  if(m&&!m.low){gx+=st.lp[0];gy+=st.lp[1];const g0=gnd(gx,gy),q=clearXY(m,gx,gy,g0+.15*B.k,g0+B.hipH,B.hw+.085*B.k);gx=q[0];gy=q[1];}
  chase(rt,gx,gy,0,dt,Math.max(1.2,top*1.5+.6),Math.max(ZF.root.v,top*1.2),ZF.root.a);
  const vx=rt.vx,vy=rt.vy,v=sqrt(vx*vx+vy*vy),moving=v>ZF.still;
  const Tst=2*PI/cad,hC=B.hipH-K.crouch*B.k;
  const hmax=sqrt(Math.max(.01,B.leg*B.leg-(hC-B.ankle)*(hC-B.ankle)))*.9;
  let lam=v*K.duty*Tst*.5;if(lam>hmax)lam=hmax;
  const ux=moving?vx/v:F[0],uy=moving?vy/v:F[1];
  const Tsw=clamp(moving?Tst-2*lam/v:Tst*(1-K.duty)*.7,.16,Tst*(1-K.duty)*1.3);
  const Rd=sqrt(Math.max(.01,B.leg*B.leg-(hC-ZF.dip*B.k-B.ankle)*(hC-ZF.dip*B.k-B.ankle)));     // as far as a planted leg reaches before its hips sink
  const lame=[lameL,lameR],ft=st.ft,hx=[0,0],hy=[0,0],er=[0,0];
  for(let i=0;i<2;i++){
   const sg=i?-1:1,drag=lame[i]||st.drag===i&&!lame[1-i],w=(K.width+(drag?.04:0))*B.k,so=stance?stance[i]:0;
   hx[i]=rt.x+L[0]*sg*w+F[0]*so-(drag&&moving?ux*.06*B.k:0);hy[i]=rt.y+L[1]*sg*w+F[1]*so-(drag&&moving?uy*.06*B.k:0);
   er[i]=sqrt((hx[i]-ft[i].x)*(hx[i]-ft[i].x)+(hy[i]-ft[i].y)*(hy[i]-ft[i].y));
  }
  for(let i=0;i<2;i++){
   const f=ft[i],o=ft[1-i],sg=i?-1:1,drag=lame[i]||st.drag===i&&!lame[1-i],li=drag?lam*.55:lam;
   if(f.on){
    /* it comes off the ground when its hip has passed half a contact beyond it; standing, when it is no longer under its hip */
    const ex=hx[i]-f.x,ey=hy[i]-f.y;let go=false;
    if(moving){go=ex*ux+ey*uy>=li&&(K.duty<.5||o.on&&t-o.at>=.03);if(!go&&o.on&&er[i]>li+ZF.off&&t-o.at>=.03)go=true;}
    else go=o.on&&t-o.at>=ZF.rest&&t-f.at>=ZF.rest&&er[i]>ZF.off&&er[i]>=er[1-i];
    /* and whatever else, when its leg cannot reach it any longer */
    const qx=rt.x+L[0]*sg*B.hw-f.x,qy=rt.y+L[1]*sg*B.hw-f.y;if(qx*qx+qy*qy>B.leg*B.leg*.92)go=true;
    if(go){
     f.on=false;f.has=false;f.fx=f.x;f.fy=f.y;f.fz=f.z;f.t0=t;f.T=Tsw*(drag?1.15:1);f.lift=K.lift*B.k*(drag?.12:1);ZF.stats.steps++;
     {const c=f.c;c.has=true;c.x=c.gx=f.x;c.y=c.gy=f.y;c.z=c.gz=f.z;c.vx=c.vy=c.vz=0;}
     /* a quicker step when its hips are leaving the other foot behind: down again before that leg runs out */
     if(moving&&o.on){const eo=(rt.x-L[0]*sg*B.hw-o.x)*ux+(rt.y-L[1]*sg*B.hw-o.y)*uy,left=(Rd-eo)/v;if(left<f.T)f.T=Math.max(ZF.quick*K.tempo,left);}
    }
   }
   if(!f.on){
    const FT=ZF.foot;
    /* hurried when its hips are leaving the other foot behind (while there is still time to change the step) */
    if(moving&&o.on&&t-f.t0<f.T*FT.fix){const eo=(rt.x-L[0]*sg*B.hw-o.x)*ux+(rt.y-L[1]*sg*B.hw-o.y)*uy,left=Math.max(ZF.quick*K.tempo*.5,(Rd-eo)/v),el=t-f.t0;if(el+left<f.T)f.T=Math.max(el+left,ZF.quick*K.tempo);}
    /* it lands half a contact ahead of where its hip will then be: chosen afresh through the first part of the swing and
       kept after, so a foot coming down is not sent somewhere else at the last moment (which kept one in the air for
       seconds while it chased a place that moved, and the other planted a metre behind it) */
    const tau=(t-f.t0)/f.T,rem=Math.max(0,f.T-(t-f.t0));
    if(tau<FT.fix||!f.has){
     const G=[hx[i]+vx*rem+(moving?ux*li:0),hy[i]+vy*rem+(moving?uy*li:0),0];
     if(m){G[2]=m.g+B.ankle;clear(m,G,.05*B.k,-1);}
     f.lx=G[0];f.ly=G[1];f.has=true;
    }
    const gz=gnd(f.lx,f.ly)+B.ankle,s=mj5(tau),c=f.c;
    /* the foot itself goes after its swing as a foot can; and a foot in the air goes with its leg, never further from
       under its hip than the leg reaches (the hips lurching on ahead of a slow, dragged swing drew the leg out straight
       a metre behind) */
    let sx=f.fx+(f.lx-f.fx)*s,sy=f.fy+(f.ly-f.fy)*s;
    {const qx=sx-(rt.x+L[0]*sg*B.hw),qy=sy-(rt.y+L[1]*sg*B.hw),q=sqrt(qx*qx+qy*qy),rm=hmax/.9*.97;if(q>rm){sx-=qx*(1-rm/q);sy-=qy*(1-rm/q);}}
    chase(c,sx,sy,f.fz+(gz-f.fz)*s+(tau<1?f.lift*D.sin(PI*tau):0),dt,FT.vf,FT.v,FT.a);
    f.x=c.x;f.y=c.y;f.z=c.z;
    const e2=(c.x-f.lx)*(c.x-f.lx)+(c.y-f.ly)*(c.y-f.ly)+(c.z-gz)*(c.z-gz);
    /* down when it is there; and a foot that is late comes down where it is once it is at the ground */
    if(tau>=1&&(e2<FT.tol*FT.tol||t-f.t0>f.T+FT.late&&c.z-gnd(c.x,c.y)-B.ankle<FT.tol)){f.on=true;f.at=t;f.has=false;f.z=gnd(f.x,f.y)+B.ankle;}
   }
  }
  /* its hips: toward the foot that bears it, and as low as the planted feet make them */
  const gr=gnd(rt.x,rt.y),sh=ZF.shift*B.k,HP=ZF.hip;
  const lat=chase1(st.lat,ft[0].on&&!ft[1].on?sh:ft[1].on&&!ft[0].on?-sh:0,dt,HP.v,HP.a);
  /* its hips go back and down when it bends to something near and low (hs: what its trunk asked of them last step) */
  const z0=st.pz.has?st.pz.x:hC,hs=st.hs;
  let pz=chase1(st.pz,hC,dt,HP.v,HP.a)-hs.z;
  const px=rt.x+L[0]*lat+hs.x,py=rt.y+L[1]*lat+hs.y;
  for(let i=0;i<2;i++){
   const f=ft[i];if(!f.on)continue;
   const sg=i?-1:1,qx=px+L[0]*sg*B.hw-f.x,qy=py+L[1]*sg*B.hw-f.y,lim=f.z-gr+sqrt(Math.max(.04,B.leg*B.leg-qx*qx-qy*qy));
   if(pz>lim)pz=lim;
  }
  if(pz+hs.z<st.pz.x){st.pz.x=pz+hs.z;st.pz.v=clamp((st.pz.x-z0)/dt,-HP.v,0);}
  Pv=[px,py,gr+pz];
  hipL=mad(Pv,L,B.hw);hipR=mad(Pv,L,-B.hw);
  anL=within(hipL,[ft[0].x,ft[0].y,ft[0].z],B.legLo,B.th+B.sk-1e-4);anR=within(hipR,[ft[1].x,ft[1].y,ft[1].z],B.legLo,B.th+B.sk-1e-4);
  knL=ik(hipL,anL,B.th,B.sk,[F[0]+L[0]*.12,F[1]+L[1]*.12,0]);knR=ik(hipR,anR,B.th,B.sk,[F[0]-L[0]*.12,F[1]-L[1]*.12,0]);
  /* a leg of it in a leg of his (his leading knee comes forward into it, or its own knee goes forward into his shin):
     its hips are asked to stand off by as much, from the next step, and come back as it clears (ZF.legOut) */
  {const lp=st.lp,RL=X.RL,LO=ZF.legOut;let dd=0,nx=0,ny=0;
   if(m&&!m.low)for(const q of [[hipL,knL,RL[0],RL[1]],[knL,anL,RL[2],RL[3]],[hipR,knR,RL[0],RL[1]],[knR,anR,RL[2],RL[3]]]){
    const e=inHim(m,q[0],q[1],q[2],q[3],-1);if(e.d>dd){const h=sqrt(e.n[0]*e.n[0]+e.n[1]*e.n[1]);if(h>.2){dd=e.d;nx=e.n[0]/h;ny=e.n[1]/h;}}}
   if(dd>0){lp[0]+=nx*dd*LO.gain;lp[1]+=ny*dd*LO.gain;}
   else{const k=Math.max(0,1-LO.back*dt);lp[0]*=k;lp[1]*=k;}
   const l=sqrt(lp[0]*lp[0]+lp[1]*lp[1]),mx=LO.max*B.k;if(l>mx){lp[0]*=mx/l;lp[1]*=mx/l;}}
  sig=K.sway*clamp(lat/sh,-1,1);
  /* it leans in when it reaches or holds; chest to chest there is no room to, and it stands up against him */
  let lg=K.lean+st.own+(engaged&&dm<1.6?ZF.leanIn:0);
  if(man&&engaged&&!m.low){
   const cx=m.W[CHE*3]-px,cy=m.W[CHE*3+1]-py,room=sqrt(cx*cx+cy*cy)-m.cr[C_THO*2]-B.rTho-.03;
   lg=Math.min(lg,Math.max(-.1,room/(B.L1*.8+B.L2*1.25)));
  }
  const lean=chase1(st.lean,lg,dt,ZF.trunk.v,ZF.trunk.a);
  p1=lean*.8;p2=lean*1.25;p3=lean+K.hang;
  if(kn.on){
   /* the step in is done when it stands where it meant to, both feet down; then the rear knee goes to the ground ahead
      of where that foot stands, a shin's length along the way it faces, and its hips go over it */
   phase='stepin';ps=clamp((t-kn.t0)/kn.T,0,1);
   const ex=rt.x-kn.Rs[0],ey=rt.y-kn.Rs[1],ok=ft[0].on&&ft[1].on&&abs(wrap(faceGoal-st.fa))<.2&&ex*ex+ey*ey<.0036&&v<.1&&er[0]<ZF.off&&er[1]<ZF.off;
   if(!m||!m.low){kn.on=false;kn.ph='';kn.Rs=null;}
   else if(ok||t-kn.t0>kn.T&&ft[0].on&&ft[1].on){
    const b0=(ft[0].x-rt.x)*F[0]+(ft[0].y-rt.y)*F[1],b1=(ft[1].x-rt.x)*F[0]+(ft[1].y-rt.y)*F[1];
    const r=abs(b0-b1)<.04?(st.drag>=0?st.drag:1):b0<b1?0:1,l=1-r,sr=r?-1:1;
    kn.rear=r;kn.lead=l;kn.F=[F[0],F[1],0];
    const KX=kn.kx,AX=kn.ax,fr=ft[r];
    KX[r][0]=fr.x+F[0]*B.skh;KX[r][1]=fr.y+F[1]*B.skh;KX[r][2]=fr.z-B.ankle+B.kneeZ;
    KX[l][0]=KX[r][0]-L[0]*sr*2*B.hw;KX[l][1]=KX[r][1]-L[1]*sr*2*B.hw;KX[l][2]=gnd(KX[l][0],KX[l][1])+B.kneeZ;
    AX[r][0]=fr.x;AX[r][1]=fr.y;AX[r][2]=fr.z;
    AX[l][0]=KX[l][0]-F[0]*B.skh;AX[l][1]=KX[l][1]-F[1]*B.skh;AX[l][2]=KX[l][2]-B.kneeZ+B.ankle;
    const s=D.sin(KN.half),c=D.cos(KN.half),hp=[KX[r][0]+F[0]*B.th*s,KX[r][1]+F[1]*B.th*s,KX[r][2]+B.th*c];
    kn.P0=[Pv[0],Pv[1],Pv[2]];kn.Pe=mad(hp,L,-sr*B.hw);
    kn.ph='knee1';kn.t0=t;kn.T=KN.down*KN.knee1*tempo;kn.Rs=null;kn.th0=KN.half;
   }
  }
 }

 /* ---- trunk and head: the carriage, and the chain laid to where the head is ---- */
 let az=0;
 if(man&&engaged){const tx=m.W[HEA*3]-Pv[0],ty=m.W[HEA*3+1]-Pv[1];az=clamp(D.atan2(tx*L[0]+ty*L[1],tx*F[0]+ty*F[1]),-1.1,1.1);}
 const s1=D.sin(p1),c1=D.cos(p1),s2=D.sin(p2),c2=D.cos(p2),s3=D.sin(p3),c3=D.cos(p3),ca=D.cos(az),sa=D.sin(az);
 const t1c=unit([F[0]*s1+L[0]*sig,F[1]*s1+L[1]*sig,c1]),t2c=unit([F[0]*s2+L[0]*sig*1.3,F[1]*s2+L[1]*sig*1.3,c2]);
 /* chest to chest its head goes to one side of his, as a head does in a clinch (which side is its own) */
 const bs=man&&engaged&&!crawl&&st.mode==='up'?ZF.beside*st.side*clamp((.8-dm)/.3,0,1):0;
 const Fy=[F[0]*ca+L[0]*sa,F[1]*ca+L[1]*sa,0],t3c=unit([Fy[0]*s3+L[0]*bs,Fy[1]*s3+L[1]*bs,c3]);
 let C=mad(Pv,t1c,B.L1),N=mad(C,t2c,B.L2);
 const H0=mad(N,t3c,B.L3);
 X.N=N;X.Pv=Pv;

 /* the bite: a movement of the head to the part, to arrive when its act falls due */
 const bt=st.bt;let HG=H0,bsp     =null,bat     =null;
 if(bt.ph!=='idle'&&(!man||bt.man!==man)){bt.ph='idle';}
 if(man&&(!sim.zCanBite||sim.zCanBite(z))&&phase!=='down'&&phase!=='stepin'&&phase!=='knee1'&&phase!=='knee2'&&phase!=='rise'){
  const due=z.meleeAt>0?z.meleeAt:t,TL=ZF.bite.lunge*tempo;
  if(bt.ph==='idle'&&(mine.length>0||dm<=(GR.mouth||.5)+.45)&&!flying&&t>=due-TL-ZF.bite.lag&&t<due+.6){
   const c=t>=bt.next?bitePart(X):null,sp=c?biteChoose(X,c.part,c.only||null):null;
   if(sp&&c){bt.ph='lunge';bt.t0=t;bt.T=TL;bt.rule=c.part;bt.part=sp.part;bt.cap=sp.cap;bt.s=sp.s;bt.phi=sp.phi;bt.up=sp.up;
    bt.at=Math.max(due,t+TL);bt.from=[st.he.x,st.he.y,st.he.z];bt.man=man;bt.hold=0;bt.n++;ZF.stats.lunges++;}
   else if(c)bt.next=t+ZF.bite.again;
  }
  if(bt.ph!=='idle'){
   /* what the battle then did: its bite on him is written on him (infection.ts lastBite), with the part it took */
   const lb=man.lastBite;
   if(lb&&lb.by===z.id&&lb.t>=bt.t0-1e-9&&lb.t!==bt.seen){
    bt.seen=lb.t;ZF.stats.bites++;
    if(bt.ph==='lunge')ZF.stats.early++;
    /* the part the battle took, where its mouth can get to that one; else it stays on its own */
    if(lb.part&&lb.part!==bt.part){const sp=biteChoose(X,lb.part,lb.part);if(sp){bt.part=sp.part;bt.cap=sp.cap;bt.s=sp.s;bt.phi=sp.phi;bt.up=sp.up;}}
    bt.hold=Math.max(t,bt.t0+bt.T)+ZF.bite.hold*tempo;
   }
   /* through the lunge, the part of the held arm its mouth comes to is where his arm is now (grapple.ts reads it so); once
      on it, it stays on it: a mouth that chased his arm from forearm to hand and back would never close on either */
   if(bt.ph==='lunge'&&bt.rule){const c=bitePart(X);if(c&&c.part&&c.part!==bt.part){const sp=biteChoose(X,c.part,c.part);if(sp){bt.rule=c.part;bt.part=sp.part;bt.cap=sp.cap;bt.s=sp.s;bt.phi=sp.phi;bt.up=sp.up;}}}
   bsp={cap:bt.cap,s:bt.s,phi:bt.phi,up:bt.up};bat=biteAt(X,bsp);
   bt.mx=bat.C[0];bt.my=bat.C[1];bt.mz=bat.C[2];
   const u=(t-bt.t0)/bt.T;
   if(bt.ph==='lunge'){HG=mad(bt.from,sub(bat.C,bt.from),mj5(u));if(u>=1){bt.ph='on';bt.since=t;}}
   else if(bt.ph==='on'){HG=bat.C;if(bt.hold?t>=bt.hold:t-bt.since>ZF.bite.wait*tempo){bt.ph='back';bt.t0=t;bt.T=ZF.bite.back*tempo;bt.from=[st.he.x,st.he.y,st.he.z];}}
   else{HG=mad(bt.from,sub(H0,bt.from),mj5(u));if(u>=1)bt.ph='idle';}
  }
 }else if(bt.ph!=='idle')bt.ph='idle';

 const HE=ZF.head;
 chase(st.he,HG[0],HG[1],HG[2],dt,HE.v*1.5,HE.v,HE.a);
 let Hd=[st.he.x,st.he.y,st.he.z];
 const Hw=[HG[0],HG[1],HG[2]];
 for(let it=0;it<2;it++){
  N=mad(Hd,unit(sub(N,Hd)),B.L3);C=mad(N,unit(sub(C,N)),B.L2);
  C=mad(Pv,unit(sub(C,Pv)),B.L1);N=mad(C,unit(sub(N,C)),B.L2);
 }
 /* what a spine and a neck can do, and the trunk's length kept */
 const TW=ZF.turn,slew=(was     ,now     ,w     )=>{
  if(!was)return now;
  const lim=w*dt,cl=D.cos(lim);
  return dot(was,now)>=cl?now:cone(was,now,cl,D.sin(lim));
 };
 const lay=()=>{
  let t1=unit(sub(C,Pv));
  if(t1[2]<-.42){const hz=sqrt(t1[0]*t1[0]+t1[1]*t1[1])||1e-6,k=.9075/hz;t1=[t1[0]*k,t1[1]*k,-.42];}
  const bk=t1[0]*F[0]+t1[1]*F[1];if(bk<-.342&&!crawl){t1=unit([t1[0]-F[0]*(bk+.342),t1[1]-F[1]*(bk+.342),t1[2]]);}
  t1=slew(st.d1,t1,TW.hips);C=mad(Pv,t1,B.L1);
  const t2=slew(st.d2,cone(t1,unit(sub(N,C)),.6428,.766),TW.spine);N=mad(C,t2,B.L2);
  const t3=slew(st.d3,cone(t2,unit(sub(Hd,N)),.6428,.766),TW.neck);Hd=mad(N,t3,B.L3);
  return t2;
 };
 let t2=lay();

 /* ---- shoulders, and where its hands mean to be ---- */
 let tw=0;
 const SH=[[0,0,0],[0,0,0]];
 const girdle=()=>{
  /* across its chest: its left, square to its trunk; and the way its chest faces, square to both */
  const l0=unit(mad(L,t2,-dot(L,t2))),fc=cross(t2,l0),cw=D.cos(tw),sw=D.sin(tw),lt=[l0[0]*cw-fc[0]*sw,l0[1]*cw-fc[1]*sw,l0[2]*cw-fc[2]*sw];
  const base=mad(C,t2,B.hs);SH[0]=mad(base,lt,B.sw);SH[1]=mad(base,lt,-B.sw);return lt;
 };
 let lt=girdle();
 const HV=ZF.hand,hv=HV.v/tempo,ha=HV.a/(tempo*tempo);
 const goal       =[null,null],hold       =[null,null],used=[false,false];
 if(st.as.size>mine.length)for(const k of [...st.as.keys()])if(!mine.includes(k))st.as.delete(k);
 if(man&&mine.length){
  /* each grip takes the hands it has, in the order the grips were made; the first hand is the one on the side the part
     was when the grip was made, and keeps it */
  for(const g of mine){
   if(g.held!==man.id)continue;
   const two=(g.hands||1)>1;
   let side=st.as.get(g);
   if(side==null){const sp0=holdSpec(g,0,m,Pv),a0=capAt(m,sp0.cap,sp0.s);side=(a0.x-Pv[0])*L[0]+(a0.y-Pv[1])*L[1]>=0?0:1;st.as.set(g,side);}
   let n=0;
   for(const hi of [side,1-side]){
    if(n>=(two?2:1)||used[hi]||!armOk[hi])continue;
    used[hi]=true;
    const sp=holdSpec(g,n,m,Pv),same=st.hg[hi]===g&&st.hc[hi]===sp.cap&&st.hv[hi]===sp.s;
    const hh     =holdAt(X,m,sp,SH[hi],hi,sp.tan?0:two?(hi?-ZF.collar:ZF.collar):0,same?st.hn[hi]:null);
    hh.grip=g;hold[hi]=hh;goal[hi]=hh.W;st.hn[hi]=hh.n;n++;
   }
  }
 }
 const reachOut=!crawl&&man&&!mine.length&&(flying||dm<ZF.reachFrom||st.reachy&&dm<ZF.near);
 let aim     =null;
 if(man&&!mine.length&&(flying||reachOut)){const gg=meetGuess(X,man,crawl);aim=[holdAt(X,m,holdSpec(gg,0,m,Pv),SH[0],0,gg.what==='collar'?ZF.collar:0),holdAt(X,m,holdSpec(gg,gg.what==='collar'?0:1,m,Pv),SH[1],1,gg.what==='collar'?-ZF.collar:0)];
  if(gg.what!=='collar'){const sd=(aim[0].W[0]-Pv[0])*L[0]+(aim[0].W[1]-Pv[1])*L[1];if(sd<0){const sw=aim[0];aim[0]=holdAt(X,m,holdSpec(gg,1,m,Pv),SH[0],0,0);aim[1]=holdAt(X,m,holdSpec(gg,0,m,Pv),SH[1],1,0);void sw;}}}
 const kneeling=st.mode==='kneel'&&(kn.ph==='kneel'||kn.ph==='knee2');
 for(let i=0;i<2;i++){
  if(goal[i])continue;
  const sg=i?-1:1,S0=SH[i];
  if(!armOk[i]){goal[i]=[S0[0]-F[0]*.04,S0[1]-F[1]*.04,S0[2]-B.armHi*.98];continue;}     // an arm that will not work hangs
  if(crawl){
   /* a hand on the ground stays where it is while the body is drawn up to it, then reaches on */
   const f=st.pm[i],o=st.pm[1-i],vx=rt.vx,vy=rt.vy,v=sqrt(vx*vx+vy*vy),ux=v>ZF.still?vx/v:F[0],uy=v>ZF.still?vy/v:F[1];
   const hx=S0[0]+F[0]*.3*B.k+L[0]*sg*.05,hy=S0[1]+F[1]*.3*B.k+L[1]*sg*.05,gz=gnd(hx,hy)+B.rHand;
   if(f.at<0){f.on=true;f.at=t-1;f.x=hx;f.y=hy;f.z=gz;}
   if(f.on){const ex=hx-f.x,ey=hy-f.y,e=sqrt(ex*ex+ey*ey);if((ex*ux+ey*uy>.2*B.k||e>.3*B.k)&&o.on&&t-o.at>.1||e>.55*B.k){f.on=false;f.fx=f.x;f.fy=f.y;f.fz=f.z;f.t0=t;f.T=.45*tempo;}}
   if(!f.on){const u=(t-f.t0)/f.T,s=mj5(u),G=[hx+ux*.2*B.k+vx*Math.max(0,f.T-(t-f.t0)),hy+uy*.2*B.k+vy*Math.max(0,f.T-(t-f.t0))];
    if(u>=1){f.on=true;f.at=t;f.x=G[0];f.y=G[1];f.z=gnd(G[0],G[1])+B.rHand;}else{f.x=f.fx+(G[0]-f.fx)*s;f.y=f.fy+(G[1]-f.fy)*s;f.z=f.fz+.06*B.k*D.sin(PI*u);}}
   goal[i]=[f.x,f.y,f.z];continue;
  }
  if(flying&&aim){
   /* through the reach each hand travels to where it will take hold, and is there when the grip is made */
   const rf=st.rf,s=mj5((t-rf.t0)/Math.max(1e-6,fl.until-rf.t0)),fr=rf.from[i];
   goal[i]=[fr[0]+(aim[i].W[0]-fr[0])*s,fr[1]+(aim[i].W[1]-fr[1])*s,fr[2]+(aim[i].W[2]-fr[2])*s];continue;
  }
  if(kneeling&&man&&m.low){
   /* on its knees with no grip: its hands down on him, the one nearer his head on his chest, the other on his belly */
   const hd=(m.W[NEC*3]-Pv[0])*L[0]+(m.W[NEC*3+1]-Pv[1])*L[1],top_=(hd>=0)===(i===0);
   const hh     =holdAt(X,m,top_?{cap:C_THO,s:.5,tan:false}:{cap:C_ABD,s:.45,tan:false},S0,i,0);
   hh.grip=null;hh.press=true;hold[i]=hh;goal[i]=hh.W;continue;
  }
  if(reachOut&&aim){
   /* its arms come up as it closes: from hanging to pointing at where they will take hold, and out as they rise */
   const e=Math.max(st.reachy?.6:0,clamp((ZF.reachFrom-dm)/(ZF.reachFrom-1),0,1)),dn=unit([F[0]*.12+lt[0]*sg*.1,F[1]*.12+lt[1]*sg*.1,-1]),dh=unit(sub(aim[i].W,S0));
   const dr=unit([dn[0]*(1-e)+dh[0]*e,dn[1]*(1-e)+dh[1]*e,dn[2]*(1-e)+dh[2]*e]),ln=Math.min(B.armHi*(.62+.3*e),Math.max(B.armLo,far(aim[i].W,S0)-.04));
   goal[i]=mad(S0,dr,ln);continue;
  }
  /* else they hang, and swing against its legs as its kind's do */
  const o=st.ft[1-i],q=st.mode==='up'?clamp(((o.x-rt.x)*F[0]+(o.y-rt.y)*F[1])/(.3*B.k),-1,1):0,sw=K.swing*B.k*q,run=kind==='runner';
  const out=(.03+K.out)*B.k,dn=run?.34*B.k:sqrt(Math.max(.01,B.armHi*B.armHi*.9-sw*sw-out*out));
  goal[i]=[S0[0]+F[0]*(sw+(run?.14*B.k:.02))+lt[0]*sg*out,S0[1]+F[1]*(sw+(run?.14*B.k:.02))+lt[1]*sg*out,S0[2]-dn];
 }
 const WR       =[null,null];
 for(let i=0;i<2;i++){
  const c=st.hd[i],G=goal[i],hh=hold[i];
  if(!hh||hh.grip!==st.hg[i]||hh.cap!==st.hc[i]||hh.s!==st.hv[i]){st.on[i]=false;st.hg[i]=hh?hh.grip:null;st.hc[i]=hh?hh.cap:-1;st.hv[i]=hh?hh.s:0;}
  /* a hand that has hold goes with its hold as the man moves (whatever his limb does, up to HV.vf); one that has not goes
     after it as a hand can */
  if(hold[i]&&st.on[i])chase(c,G[0],G[1],G[2],dt,HV.vf,hv,ha);
  else chase(c,G[0],G[1],G[2],dt,hv*1.2,hv,ha);
  WR[i]=[c.x,c.y,c.z];
 }
 /* its shoulders give way: toward a hand its arm cannot reach, back from one nearer than a folded arm, and its chest and
    neck out of the man's body. Then the trunk's lengths again, and what its joints can do. */
 let twG=0;
 if(man&&(mine.length||flying||reachOut)){const tx=(WR[0][0]+WR[1][0])*.5-C[0],ty=(WR[0][1]+WR[1][1])*.5-C[1];twG=clamp(.5*D.atan2(tx*L[0]+ty*L[1],tx*F[0]+ty*F[1]),-.6,.6);}
 tw=chase1(st.tw,twG,dt,ZF.trunk.v,ZF.trunk.a);
 lt=girdle();
 for(let it=0;it<2;it++){
  let dx=0,dy=0,dz=0;
  for(let i=0;i<2;i++){
   if(!hold[i]&&!(flying&&aim))continue;
   const d=sub(WR[i],SH[i]),l=len(d)||1e-9,k=l>B.armHi?(1-B.armHi/l)*.5:l<B.armLo?(1-B.armLo/l)*.5:0;
   dx+=d[0]*k;dy+=d[1]*k;dz+=d[2]*k;
  }
  const N0=[N[0]+dx,N[1]+dy,N[2]+dz],C0=[C[0]+dx*.4,C[1]+dy*.4,C[2]+dz*.4];
  if(m){clear(m,N0,B.rTho*.8,-1);clear(m,C0,B.rTho,-1);
   /* and its chest as the rod it is, from the chest joint to the neck: two points kept out of him still let the rod
      between them lie in his arm or his shoulder (a median 48 mm in him, decided 2026-12-15) */
   for(let k=0;k<2;k++){const q=inHim(m,C0,N0,B.rTho,B.rTho*.8,-1);if(q.d<=1e-4)break;
    const w0=1-q.s,w1=q.s,nn=w0*w0+w1*w1,e=q.d/(nn>1e-9?nn:1);
    C0[0]+=q.n[0]*e*w0;C0[1]+=q.n[1]*e*w0;C0[2]+=q.n[2]*e*w0;N0[0]+=q.n[0]*e*w1;N0[1]+=q.n[1]*e*w1;N0[2]+=q.n[2]*e*w1;}}
  N=N0;C=C0;t2=lay();
  if(m){const hh=[Hd[0],Hd[1],Hd[2]];clear(m,hh,B.rHead,bsp?bsp.cap:-1);if(far(hh,Hd)>1e-9){const t3=slew(st.d3,cone(t2,unit(sub(hh,N)),.6428,.766),TW.neck);Hd=mad(N,t3,B.L3);}}
  lt=girdle();
 }
 st.d1=unit(sub(C,Pv));st.d2=unit(sub(N,C));st.d3=unit(sub(Hd,N));
 if(ZF.dbg)ZF.dbg({t,HG,Hd:[Hd[0],Hd[1],Hd[2]],H0,he:[st.he.x,st.he.y,st.he.z],N:[N[0],N[1],N[2]],C:[C[0],C[1],C[2]],Pv,hs:[st.hs.x,st.hs.y,st.hs.z],A:bat&&bat.A,F});
 st.he.x=Hd[0];st.he.y=Hd[1];st.he.z=Hd[2];
 /* What its head still lacks is asked of its hips for the next step: back and down to bend to a thing near and low,
    forward to lean to one further off; and home again when the bite is over. */
 if(st.mode==='up'){
  const hs=st.hs,k=B.k,HN=ZF.hinge;
  let ax=0,ay=0,az=0;
  if(bt.ph==='lunge'||bt.ph==='on'){
   const rx=hs.x+Hw[0]-Hd[0],ry=hs.y+Hw[1]-Hd[1];
   const af=clamp(rx*F[0]+ry*F[1],-HN.back*k,HN.fwd*k),al=clamp(rx*L[0]+ry*L[1],-HN.side*k,HN.side*k);
   ax=F[0]*af+L[0]*al;ay=F[1]*af+L[1]*al;az=clamp(hs.z-(Hw[2]-Hd[2]),0,HN.down*k);
  }
  chase(hs,ax,ay,az,dt,0,ZF.hip.v,ZF.hip.a);
 }
 /* its arms: two bones, the elbow down and out (out and up when it crawls) */
 const EL       =[null,null];
 for(let i=0;i<2;i++){
  const sg=i?-1:1,S0=SH[i],c=st.hd[i];
  const W=within(S0,WR[i],B.armLo,B.armHi);
  /* which way its elbow points: down and out (out and up when it crawls), or round from there as far as keeps the arm
     out of him; turned there from where it pointed no faster than an arm turns, and left where it was when the arm lies
     along that line and there is no telling */
  const want=crawl?[lt[0]*sg+F[0]*-.2,lt[1]*sg+F[1]*-.2,.7]:[lt[0]*sg*.6-F[0]*.3,lt[1]*sg*.6-F[1]*.3,-1];
  const au=unit(sub(W,S0)),wp=mad(want,au,-dot(want,au)),wl=len(wp)/len(want);
  let pole=wl>1e-6?unit(wp):null,turned=false;
  if(pole&&m){const po=poleOut(X,m,S0,W,pole);turned=po!==pole;pole=po;}
  const was=st.ep[i];
  if(was){const q=mad(was,au,-dot(was,au));if(len(q)>1e-6){const qu=unit(q);pole=pole?slew(qu,pole,TW.elbow*(turned?1:clamp(wl/.35,.05,1))):qu;}}
  if(!pole)pole=unit(cross(au,UP));
  st.ep[i]=pole;
  /* its hand is put out of him as its rod needs (and goes on from there: a hand that meets his body slides on it) */
  if(m)handOut(X,m,S0,W,pole);
  WR[i]=W;c.x=W[0];c.y=W[1];c.z=W[2];
  EL[i]=ik(S0,W,B.ua,B.fa,pole);
  if(hold[i]){
   /* it has hold when its hand is on the part: the rod of its hand (its joint and on past it) touches the part */
   const hh=hold[i],was=st.on[i],u=unit(sub(W,EL[i])),Hn=mad(W,u,B.fa*X.he),c0=CAPS[hh.cap][0]*3,c1=CAPS[hh.cap][1]*3;
   const q=segSeg(W,Hn,m.W,c0,c1,hh.cap===C_LFO||hh.cap===C_RFO?m.he:0);
   const gp=q.d-(m.cr[hh.cap*2]+(m.cr[hh.cap*2+1]-m.cr[hh.cap*2])*q.t)-(X.R[4]+(X.R[3]-X.R[4])*q.s)-ZF.gap;
   st.on[i]=gp<(was?ZF.slip:ZF.tol);
   if(st.on[i])hands.push({hand:i?'r':'l',man,cap:hh.cap,s:hh.s,grip:hh.grip,j:i?RWR:LWR,d:far(W,hh.A),x:W[0],y:W[1],z:W[2],press:!!hh.press});
  }else st.on[i]=false;
 }
 /* its teeth: on the part while its jaws are closed on it */
 const rec=st.rec;
 if(bt.ph!=='idle'&&bat){
  const gap=far(Hd,bat.A)-bat.r-B.rHead;
  bt.gap=gap;bt.reached=(bt.ph==='on'||bt.ph==='lunge')&&gap<=ZF.jaw;
  const nx=unit(sub(bat.A,Hd)),b=rec.bite||(rec.bite={});
  b.man=man;b.part=bt.part;b.rule=bt.rule;b.cap=bt.cap;b.s=bt.s;b.at=bt.at;b.ph=bt.ph;b.reached=bt.reached;b.gap=gap;b.t=t;b.n=bt.n;
  b.hx=bat.C[0];b.hy=bat.C[1];b.hz=bat.C[2];
  b.x=Hd[0]+nx[0]*B.rHead;b.y=Hd[1]+nx[1]*B.rHead;b.z=Hd[2]+nx[2]*B.rHead;
  const tg=mine.find((q     )=>q.by==='teeth'&&q.held===man.id)||null;
  if(bt.reached&&(tg||bt.ph==='on'&&bt.hold>0))hands.push({hand:'teeth',man,cap:bt.cap,s:bt.s,grip:tg,j:HEA,d:far(Hd,bat.A),x:Hd[0],y:Hd[1],z:Hd[2],press:false});
 }else rec.bite=null;

 /* ---- written out: the world, then its own frame ---- */
 const W=st.W,put=(i     ,p     )=>{W[i*3]=p[0];W[i*3+1]=p[1];W[i*3+2]=p[2];};
 put(PEL,Pv);put(CHE,C);put(NEC,N);put(HEA,Hd);put(LSH,SH[0]);put(LEL,EL[0]);put(LWR,WR[0]);put(RSH,SH[1]);put(REL,EL[1]);put(RWR,WR[1]);
 put(LHI,hipL);put(LKN,knL);put(LAN,anL);put(RHI,hipR);put(RKN,knR);put(RAN,anR);
 const a0=z.angle||0,cs=D.cos(a0),sn=D.sin(a0),g0=gnd(z.x,z.y),O=st.J;
 for(let i=0;i<16;i++){const dx=W[i*3]-z.x,dy=W[i*3+1]-z.y;O[i*3]=dx*cs+dy*sn;O[i*3+1]=dx*sn-dy*cs;O[i*3+2]=W[i*3+2]-g0;}
 if(J)J.set(O);
 if(phase==='walk'||phase==='kneel'||phase==='crawl'){
  if(bt.ph!=='idle'){phase=phase==='walk'?'bite':phase;ps=bt.ph==='lunge'?clamp((t-bt.t0)/bt.T,0,1):1;}
  else if(phase==='walk'&&mine.length)phase='hold';
  else if(phase==='walk'&&flying){phase='reach';ps=clamp((t-st.rf.t0)/Math.max(1e-6,fl.until-st.rf.t0),0,1);}
 }
 rec.phase=phase;rec.s=ps;rec.man=man;rec.lag=sqrt((rt.x-z.x)*(rt.x-z.x)+(rt.y-z.y)*(rt.y-z.y));
 const fl_=rec.feet.l,fr_=rec.feet.r;
 fl_.on=st.mode==='up'&&st.ft[0].on||st.mode==='kneel'&&(kn.ph==='knee1'||kn.ph==='rise'&&kn.lead===0&&(t-kn.t0)/kn.T>=KN.r1+KN.r2);fl_.x=anL[0];fl_.y=anL[1];fl_.z=anL[2];
 fr_.on=st.mode==='up'&&st.ft[1].on||st.mode==='kneel'&&(kn.ph==='knee1'||kn.ph==='rise'&&kn.lead===1&&(t-kn.t0)/kn.T>=KN.r1+KN.r2);fr_.x=anR[0];fr_.y=anR[1];fr_.z=anR[2];
 return rec;
};
P.zFightBite=function(z     ){const st=ST.get(z);return st&&st.sim===this?st.rec.bite:null;};

/* ---- what its jaws close on (decided 2026-12-15) ----------------------------------------------------------------------
   A bite is its jaws closing on what its mouth is on: the part of the man nearest its mouth as the jaws close, if that is
   within the jaw's reach (ZF.jaw), and nothing if it is not. No table and no dice. Its mouth is on its solid head (its
   body where it has one, else this plan's head), on the side the plan turned toward what it went for; his parts are his
   solid body's as they are this moment (else his plan's pose, or a man of his stature). What he has put in the way, a
   forearm across his face or a hand on its throat, is nearest because his body is there, and it is what is bitten.
   P.zFightJaws(z) -> {part, cap, s, gap (m, its mouth to his surface), x, y, z (that point of him), mx, my, mz (the
   mouth)} | null when no bite of its is under way. part is null when nothing of him is within the jaw's reach. */
const JW     ={part:null,cap:-1,s:0,gap:0,x:0,y:0,z:0,mx:0,my:0,mz:0,nx:0,ny:0,nz:1};
const NAMES=(c     ,s     ,he     )=>c===C_NCK?'neck':c===C_HEAD?'face':c===C_LUP||c===C_RUP?'upper':
 c===C_LFO||c===C_RFO?(s>1/(1+he)?'hand':'forearm'):c>=C_LTH?'leg':c===2&&(s<.2||s>.8)?'upper':'trunk';
/* The part of a solid body (flesh.ts's sixteen joints P_ and its parts' radii cr; a forearm runs on into the hand by he)
   nearest a point (mx, my, mz), into o: cap and s, that part and how far along it; gap, m from its surface to the point
   (less than nothing inside it); x y z, the point of its surface; nx ny nz, the surface's outward way there. */
function nearOn(P_     ,cr     ,he     ,mx     ,my     ,mz     ,o     ){
 let best=1e9,bc=-1,bs=0,bx=0,by=0,bz=0,nx=0,ny=0,nz=1;
 for(let c=0;c<14;c++){
  const j=CAPS[c][0]*3,k=CAPS[c][1]*3,ax=P_[j],ay=P_[j+1],az=P_[j+2];
  let ex=P_[k],ey=P_[k+1],ez=P_[k+2];
  if(c===C_LFO||c===C_RFO){ex+=(ex-ax)*he;ey+=(ey-ay)*he;ez+=(ez-az)*he;}      // his forearm runs on into his hand
  const dx=ex-ax,dy=ey-ay,dz=ez-az,dd=dx*dx+dy*dy+dz*dz;
  let s=dd>1e-12?((mx-ax)*dx+(my-ay)*dy+(mz-az)*dz)/dd:0;s=s<0?0:s>1?1:s;
  const qx=ax+dx*s,qy=ay+dy*s,qz=az+dz*s,r=cr[c*2]+(cr[c*2+1]-cr[c*2])*s;
  const d=sqrt((mx-qx)*(mx-qx)+(my-qy)*(my-qy)+(mz-qz)*(mz-qz)),e=d-r;
  if(e<best){best=e;bc=c;bs=s;const f=d>1e-9?r/d:0;bx=qx+(mx-qx)*f;by=qy+(my-qy)*f;bz=qz+(mz-qz)*f;
   if(d>1e-9){nx=(mx-qx)/d;ny=(my-qy)/d;nz=(mz-qz)/d;}else{nx=0;ny=0;nz=1;}}
 }
 o.cap=bc;o.s=bs;o.gap=best;o.x=bx;o.y=by;o.z=bz;o.nx=nx;o.ny=ny;o.nz=nz;
 return o;
}
/* the same for any caller (grapple.ts: where a man lying is nearest the mouth of one over him, what his fist or heel
   met), with the battle's name of the part for a bite (GR.bite's: 'neck', 'face', 'upper', 'forearm', 'hand', 'trunk',
   'leg'). One object, written afresh at each call. */
const NO     ={cap:-1,s:0,gap:0,x:0,y:0,z:0,nx:0,ny:0,nz:1,name:null};
const HQ     ={cap:-1,s:0,gap:0,x:0,y:0,z:0,nx:0,ny:0,nz:1};
/* on its knees by a man (going down to them, kneeling, or getting up from them), not stepping in to kneel */
P.zFightKneels=function(z     ){const st=ST.get(z),kn=st&&st.kn;return!!(kn&&kn.on&&kn.ph!=='stepin');};
S.zNearPart=function(P_     ,cr     ,he     ,x     ,y     ,z     ){
 nearOn(P_,cr,he||0,x,y,z,NO);NO.name=NO.cap>=0?NAMES(NO.cap,NO.s,he||0):null;
 return NO;
};
P.zFightJaws=function(z     ){
 const st=ST.get(z);if(!st||st.sim!==this)return null;
 const b=st.rec.bite,man=b&&b.man;if(!b||!living(man))return null;
 const B=st.B||buildOf(this,z,st),W0=st.W;
 /* the way its mouth faces: from the middle of the plan's head to the plan's mouth */
 let ux=b.x-W0[HEA*3],uy=b.y-W0[HEA*3+1],uz=b.z-W0[HEA*3+2];const ul=sqrt(ux*ux+uy*uy+uz*uz)||1e-9;ux/=ul;uy/=ul;uz/=ul;
 const fz=this.fleshOf?this.fleshOf(z):null,own=!!(fz&&fz.mode&&fz.p);
 const hx=own?fz.p[HEA*3]:W0[HEA*3],hy=own?fz.p[HEA*3+1]:W0[HEA*3+1],hz=own?fz.p[HEA*3+2]:W0[HEA*3+2];
 const rH=own&&fz.cr?fz.cr[C_HEAD*2]:B.rHead;
 const mx=hx+ux*rH,my=hy+uy*rH,mz=hz+uz*rH;
 /* his parts: his solid body now (not where it will be: the jaws close on what is there), else the plan's reading of him */
 const fm=this.fleshOf?this.fleshOf(man):null;
 let P_     ,cr     ,he     ;
 if(fm&&fm.mode&&fm.p){P_=fm.p;cr=fm.cr;he=fm.he;}else{const m=manPose(this,man,this.time);P_=m.W;cr=m.cr;he=m.he;}
 nearOn(P_,cr,he,mx,my,mz,JW);
 JW.mx=mx;JW.my=my;JW.mz=mz;
 JW.part=JW.cap>=0&&JW.gap<=ZF.jaw?NAMES(JW.cap,JW.s,he):null;
 return JW;
};

/* ---- who may want one ---------------------------------------------------------------------------------------------- */
/* The infected within ZF.near of a living man, and any that hold: sim._zFighters, the set flesh-men.ts asks zFightWants
   of. Made afresh every ZF.scan seconds, from the men outward (a battle has far fewer men near the infected than
   infected); a battle with none of the infected pays for one count. */
const SCAN=new WeakMap();
let SU     =null,SO     =null,NN=0;
const addNear=(z     )=>{if(z&&z.alive&&z.zombie){const dx=z.x-SU.x,dy=z.y-SU.y;if(dx*dx+dy*dy<=ZF.near*ZF.near){NN++;if(!SO.has(z))SO.add(z);}}};
if(S.onStepEnd)S.onStepEnd('zFight',function(          dt     ){
 if(!(dt>0))return;
 const set=this._zFighters,t=this.time,at=SCAN.get(this),gd=this._zGround;
 if(!ZF.on){if(set&&set.size)set.clear();if(gd&&gd.size)gd.clear();return;}
 if(at!=null&&t>=at&&t-at<ZF.scan)return;
 SCAN.set(this,t);
 if(set&&set.size)set.clear();
 if(gd&&gd.size)gd.clear();
 if(!this.forInfectedNear||!this.infectedCount||!this.infectedCount())return;
 SO=set||(this._zFighters=new Set());
 const U=this.units;
 for(let i=0;i<U.length;i++){
  const u=U[i];
  if(!u||u.zombie||u.vehicle||u.fixture||!living(u))continue;
  SU=u;NN=0;this.forInfectedNear(u.x,u.y,ZF.near,addNear);
  /* (decided 2026-12-17) a man off his feet (his body free: falling, down or getting up) with one of them near:
     grapple.ts chooses what he does on the ground (groundChoose), from this set (this._zGround, his ids) */
  if(NN&&this.fleshRec){const r=this.fleshRec(u);if(r&&r.b&&r.b.mode===2)(this._zGround||(this._zGround=new Set())).add(u.id);}
 }
 const G=this._gr&&this._gr.grips;
 if(G&&G.size)for(const g of G.values()){const h=entOf(this,g.holder);if(h&&h.zombie&&living(h))SO.add(h);}
 SU=SO=null;
});
})(typeof globalThis!=='undefined'?globalThis:this);
