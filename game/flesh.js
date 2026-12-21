/* GENERATED from src/flesh.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Flesh and bone: THE SOLID BODY. One physical body for a man or one of the infected, held in the battle.

   Until this, a fighter's body was a pose: sixteen joints placed by his plans (body.ts), with nothing in it that took up
   room. A pose cannot fall, cannot lie against a kerb, cannot be held by a hand, and two of them pass through each other.
   The fall, the lying and the holding were each drawn by something of the picture's own (two separate rag dolls, and the
   infected's arms eased out by a number), so what was drawn was not what the battle had.

   Here the same sixteen joints are sixteen masses joined by his bones, with the thickness of his limbs and trunk round
   them. The battle keeps one for each fighter in a close fight and steps them together (flesh-men.ts), and the picture
   draws what the battle has. This file is the arithmetic alone: no battle, no drawing, no dice. It runs the same in the
   page, in a worker and under node, and uses only + - * / and square roots, which every engine rounds the same way.

   TWO STATES OF A BODY.
   HELD: on his feet (or his knees), his balance his own. The plan says where each joint is, and the body is that
     pose exactly while nothing touches it. What is kept is each joint's offset from the plan, D, which a muscle brings
     back as a damped spring:
            D'' = -w^2 D - 2 z w D' - g (1 - tone)      w = omega * tone  (rad/s), z the damping, g gravity
     A blow gives a joint a speed (J / m), a hand that holds it or another body in its way moves it, and his tone
     brings it back. With no offset the arithmetic adds nothing: plan + 0.
   FREE: nothing holds him up. Each joint is a mass under gravity,
            v += g h,   p += v h          h: the body's own small step (1/480 s)
     and then everything the body must obey is put right in turn (position-based dynamics, Mueller et al. 2007): his
     bones keep their lengths, his joints stay inside what a joint can do, no part is inside another part, another body,
     the ground or a wall, and a hand that holds stays on what it holds. The speed is what the joint then turned out to
     have moved: v = (p - p0) / h. His muscles, where he has tone, hold his SHAPE and not his place: the shape he means
     to be in is laid over his joints as they are by the best turn and shift (shape matching, Mueller et al. 2005) and
     each joint is drawn towards its place in it. That pulls no joint without pushing the others the other way, so a man
     in the air falls as he should whatever shape he makes.

   WHAT A JOINT CAN DO (free bodies). Every limit is a least or a greatest distance between two points of him, because
   a pull or a push along the line between two points can change neither his momentum nor his spin. (A first version
   moved a limb's far end one way and its near end the other, which is a turning force with nothing turned back: a
   limp man dropped from standing gained 545 J from his own hips and went head over heels.) Sixteen joints all lie in
   the flat of his body and cannot say which way is his front, so a free body has two more points inside his trunk: his
   BELLY, ahead of his pelvis, rigid with his pelvis and lower back; and his BREASTBONE, ahead of his chest, rigid with
   his shoulders. With them:
     a thigh goes 20 degrees behind him and 130 up in front:    knee to belly, between two distances
     and 50 out to the side, 25 across:                         knee to the other hip, between two distances
     a trunk bends 50 forward, 20 back:                         neck to belly
     and 30 to a side, twists 40:                               each shoulder to each hip
     an upper arm goes 55 behind him:                           elbow to breastbone, no further than
     an elbow closes to 35 degrees, a knee to 40:               shoulder to wrist, hip to ankle, no nearer than
     a head leans 50:                                           head to chest, no nearer than
   One limit is not a distance: a knee bends one way. It lies ahead of the line from hip to ankle, ahead being
   (that line) x (his hips' own line): the number  V = a . (r x k)  must not be negative, a from hip to ankle, r from
   his left hip to his right, k from hip to knee. Its slopes are cross products (dV/dk = a x r, dV/da = r x k,
   dV/dr = k x a), so it is put right the standard way, each joint along its own slope by its share of the masses,
   which also changes neither momentum nor spin.
   The two points also give his trunk its depth: a man face down lies on his belly and chest, and turning over has the
   weight it should.

   CONTACT. Each part is a rounded rod (a capsule): a line between two joints and a radius, the widths the battle
   already has for him (body.ts S.trunkThick, kit.ts S.limbsOf). Two rods touch when their lines are nearer than their
   radii; they are moved apart along the line between the nearest points, each by its share of the masses, and what
   slides along the touch is held by friction up to mu times the push. The ground is a height under each joint; a wall,
   a kerb or a car is a box.

   Sources: Mueller, Heidelberger, Hennix and Ratcliff 2007 (position based dynamics; the damping that keeps momentum);
   Mueller, Heidelberger, Teschner and Gross 2005 (shape matching); Mueller, Bender, Chentanez and Macklin 2016 (the
   turn found by iteration); Macklin et al. 2019 (small steps: one pass in each of many small steps is better than many
   passes in one); Ericson 2005, 5.1.9 (nearest points of two segments); Winter 2009, table 4.1 (segment masses). Ranges
   of joints: the usual clinical figures, rounded. */
(function(root     ){
'use strict';
if(root.CinderFlesh&&root.CinderFlesh.version)return;
const sqrt=Math.sqrt,abs=Math.abs;
/* sixteen joints the plans and the picture know, and two points more inside a free body's trunk */
const NJ=16,N3=48,NP=18,P3=54;
const PEL=0,CHE=1,NEC=2,HEA=3,LSH=4,LEL=5,LWR=6,RSH=7,REL=8,RWR=9,LHI=10,LKN=11,LAN=12,RHI=13,RKN=14,RAN=15,BEL=16,STN=17;
const JN=['pelvis','chest','neck','head','lSh','lEl','lWr','rSh','rEl','rWr','lHip','lKn','lAn','rHip','rKn','rAn','belly','breastbone'];

const K     ={
 h:1/480,          // s, the body's own step: a sixtieth-of-a-second step of the battle is eight of them
 iters:1,          // times round everything it must obey, in each of them
 /* The ground under a point is the battle's (heightAt: the land, its road beds and banks), asked for again only when the
    point has moved this far along the ground since it was last asked, and for every point every groundEvery steps of
    the battle all the same (the ground can be dug). Asked at each of a body's own steps, it was a quarter of what a
    falling body cost (2026-12-15: sixty of the infected falling at once). On a 1 in 5 slope 5 mm is 1 mm of height. */
 groundTol:.005,   // m
 groundEvery:15,   // steps of the battle
 g:9.81,           // m/s2
 omega:22,         // rad/s, how fast full tone returns a displaced joint (the figure's own figure, melee-figure.ts M.omega)
 zeta:.8,neckZeta:.4,  // its damping; a head on its neck rings more (Simoneau, Denninger and Hain 2008)
 shape:60,         // 1/s, how fast full tone brings a part to its place in the shape he means (free). EST: a limb is
                   //   put somewhere in a tenth to a fifth of a second
 turns:3,          // steps of the search for the best turn, each small step (it starts from the last one found)
 air:.25,          // 1/s, what the air and his clothes take of a part's speed. EST
 slackDamp:4,      // 1/s, what a limp joint's own tissue takes of the motion across it. EST: a slack arm swings twice and hangs
 toneDamp:14,      // 1/s more with full tone: a tensed body does not wobble. EST
 mu:.7,            // friction on the ground: cloth and boots on soil or a road (0.5 to 0.8). EST
 muBody:.5,        // a part lying on another: cloth on cloth (0.3 to 0.7). EST
 gap:.003,         // m kept between two parts
 part:.4,          // m/s: two parts handed over already in each other come apart no faster than this (eased apart, not thrown). EST
 borne:.04,        // what is left of a part's readiness to give way downward when it already lies on the ground (see touch)
 limV:1.5,         // m/s: a joint outside what it can do is brought back no faster than this (a joint's stop is soft tissue). EST
 recoil:.2,        // m/s: how fast a joint handed over beyond its range is drawn back into it. EST
 dvMax:8,          // m/s, the most one blow changes a joint's speed by (the figure's own cap)
 stillV:.04,stillFor:.5,   // m/s and s: a free body that has moved no faster for this long is at rest
 wake:.02,         // m into a body at rest that wakes it
 land:.7,          // m/s a part must meet the ground at to be told (a drop of 2.5 cm), as the figure had it
 hand:.6,          // the share of his hand's length that is solid beyond his wrist (body.ts KO.hand)
 belly:[.11,.10],  // m: his belly ahead of and above his pelvis; breast: his breastbone ahead of and above his chest. EST from
 breast:[.12,.12], //   the trunk's own radii (0.135 and 0.15): each lies about 3 cm under his skin
 inner:.3,         // the share of his pelvis's and his chest's lumps that each carries
 /* what joints can do, as the cosine and sine of each angle (written out, so that no engine's sine is asked) */
 elbowMin:.8192,   // cos 35: his forearm closes to 35 degrees of his upper arm and no nearer (the angle between the two bones)
 kneeMin:.7660,    // cos 40: his shin to 40 degrees of his thigh
 neckCos:.6428,    // cos 50: the most his head leans from the line of his trunk
 hipBack:[.9397,.3420],hipUp:[-.6428,.7660],     // 20 behind him; 130 up in front (cos 130, sin 130)
 hipOut:[.6428,.7660],hipIn:[.9063,.4226],       // 50 out to the side, 25 across
 armBack:[.5736,.8192],                          // 55 behind him
 bendFwd:[.6428,.7660],bendBack:[.9397,.3420],bendSide:[.8660,.5],twist:[.7660,.6428],   // his trunk: 50, 20, 30, 40
 stats:{steps:0,bodies:0,contacts:0,woke:0,nan:0,solids:0}
};

/* Lumped masses at the joints, shares of his mass: each segment's mass half at each end (Winter 2009, table 4.1), as
   the figure has them (melee-figure.ts MF). The two inner points take theirs from his pelvis and his chest. */
const MF=new Float64Array([.281,.216,.011,.070,.014,.022,.014,.014,.022,.014,.050,.073,.0375,.050,.073,.0375,0,0]);

/* His bones. kind 0: a bone, its own length always. 1: a brace that keeps a block of him rigid (his pelvis with his
   lower back and belly; his shoulder girdle with his breastbone). 2: a brace with a range (his trunk's bend and twist
   between those two blocks). 3: a limit of a joint, a range. */
const BONE=[
 [PEL,CHE,0],[CHE,NEC,0],[NEC,HEA,0],[CHE,LSH,0],[CHE,RSH,0],[LSH,LEL,0],[LEL,LWR,0],[RSH,REL,0],[REL,RWR,0],
 [PEL,LHI,0],[PEL,RHI,0],[LHI,LKN,0],[LKN,LAN,0],[RHI,RKN,0],[RKN,RAN,0],
 [LSH,RSH,1],[LHI,RHI,1],[NEC,LSH,1],[NEC,RSH,1],[LHI,CHE,1],[RHI,CHE,1],
 [BEL,PEL,1],[BEL,LHI,1],[BEL,RHI,1],[BEL,CHE,1],[STN,CHE,1],[STN,NEC,1],[STN,LSH,1],[STN,RSH,1],
 [LSH,LHI,2],[RSH,RHI,2],[LSH,RHI,2],[RSH,LHI,2],[NEC,BEL,2],
 [LKN,BEL,3],[RKN,BEL,3],[LKN,RHI,3],[RKN,LHI,3],[LEL,STN,3],[REL,STN,3],[LSH,LWR,3],[RSH,RWR,3],[LHI,LAN,3],[RHI,RAN,3],[CHE,HEA,3]];
const NB=BONE.length,B_HELD=21,B_SOFT=29,B_LIM=34;
const B_LUP=5,B_LFO=6,B_RUP=7,B_RFO=8,B_LTH=11,B_LSK=12,B_RTH=13,B_RSK=14,B_SPINE=0,B_THOR=1,B_NECK=2;

/* His parts, as rounded rods between two joints. The forearm's rod runs on past his wrist into his hand. */
const CAP=[[PEL,CHE],[CHE,NEC],[LSH,RSH],[LHI,RHI],[NEC,HEA],[HEA,HEA],[LSH,LEL],[LEL,LWR],[RSH,REL],[REL,RWR],
 [LHI,LKN],[LKN,LAN],[RHI,RKN],[RKN,RAN]];
const CN=['abdomen','thorax','shoulders','hips','neck','head','lUpper','lFore','rUpper','rFore','lThigh','lShin','rThigh','rShin'];
const NC=CAP.length,C_ABD=0,C_THO=1,C_SHO=2,C_HIP=3,C_NCK=4,C_HEAD=5,C_LUP=6,C_LFO=7,C_RUP=8,C_RFO=9,C_LTH=10,C_LSK=11,C_RTH=12,C_RSK=13;
/* Which of his own parts can lie in which (never two that share a joint). */
const SELF=[
 [C_LFO,C_ABD],[C_LFO,C_THO],[C_LFO,C_HEAD],[C_LFO,C_HIP],[C_LFO,C_LTH],[C_LFO,C_RTH],[C_LFO,C_LSK],[C_LFO,C_RSK],[C_LFO,C_RFO],[C_LFO,C_RUP],[C_LFO,C_NCK],
 [C_RFO,C_ABD],[C_RFO,C_THO],[C_RFO,C_HEAD],[C_RFO,C_HIP],[C_RFO,C_LTH],[C_RFO,C_RTH],[C_RFO,C_LSK],[C_RFO,C_RSK],[C_RFO,C_LUP],[C_RFO,C_NCK],
 [C_LUP,C_ABD],[C_RUP,C_ABD],[C_LUP,C_HIP],[C_RUP,C_HIP],
 [C_LTH,C_RTH],[C_LSK,C_RSK],[C_LSK,C_RTH],[C_RSK,C_LTH],
 [C_LSK,C_ABD],[C_RSK,C_ABD],[C_LSK,C_THO],[C_RSK,C_THO],[C_LSK,C_HEAD],[C_RSK,C_HEAD],[C_LTH,C_THO],[C_RTH,C_THO],[C_LTH,C_HEAD],[C_RTH,C_HEAD]];

function make(id     ){
 const b     ={id,mode:0,asleep:false,still:0,noSleep:false,mass:80,hand:.19,he:.4,mu:K.mu,dt:1/60,fast:0,
  m:new Float64Array(NP),w:new Float64Array(NP),
  p:new Float64Array(P3),v:new Float64Array(P3),x0:new Float64Array(P3),
  T0:new Float64Array(N3),T1:new Float64Array(N3),Tt:new Float64Array(N3),D:new Float64Array(N3),Dp:new Float64Array(N3),V:new Float64Array(N3),
  hasT:false,tone:new Float64Array(NJ),
  L:new Float64Array(NB),lo:new Float64Array(NB),hi:new Float64Array(NB),mlo:new Float64Array(NB),mhi:new Float64Array(NB),
  rj:new Float64Array(NP),cr:new Float64Array(NC*2),
  shape:new Float64Array(P3),sk:new Float64Array(NP),q:new Float64Array([1,0,0,0]),
  goal:new Float64Array(N3),gk:new Float64Array(NJ),ga:0,bear:new Float64Array(NJ),bears:false,
  gz:new Float64Array(NP+2),gq:new Float64Array((NP+2)*2).fill(NaN),gn:0,ps:new Float64Array(NC*4),pst:-1,touch:new Uint8Array(NP),sup:new Uint8Array(NP),lands:[]         ,near:null       ,solids:null       ,pad:0,
  own:new Float64Array(SELF.length),under:new Float64Array(NP),eased:false,
  cx:0,cy:0,cz:0,rad:0,push:new Float64Array(3),moved:0,low:0};
 b.tone.fill(1);
 size(b,null);
 return b;
}
/* His mass and the thickness of his parts. spec: {mass, hand (m), rj: 16 radii the joints lie on the ground by, caps:
   {abdomen, thorax, shoulders, hips, neck, head, upper:[at shoulder, at elbow], fore:[..], thigh:[..], shin:[..]} (radii, m)}.
   Without one, the standard man's. */
function size(b     ,spec     ){
 const s=spec||{},mass=s.mass>0?s.mass:80;
 b.mass=mass;b.hand=s.hand>0?s.hand:.19;
 for(let i=0;i<NJ;i++)b.m[i]=MF[i]*mass;
 b.m[BEL]=b.m[PEL]*K.inner;b.m[PEL]-=b.m[BEL];b.m[STN]=b.m[CHE]*K.inner;b.m[CHE]-=b.m[STN];
 for(let i=0;i<NP;i++)b.w[i]=1/b.m[i];
 const RJ=[.10,.11,.06,.10,.06,.057,.035,.06,.057,.035,.093,.08,.045,.093,.08,.045];
 for(let i=0;i<NJ;i++)b.rj[i]=s.rj&&s.rj[i]>0?s.rj[i]:RJ[i];
 const c=s.caps||{},two=(k     ,a     ,z     )=>c[k]&&c[k][0]>0?[c[k][0],c[k][1]>0?c[k][1]:c[k][0]]:[a,z];
 const one=(k     ,a     )=>c[k]>0?c[k]:a;
 const set=(i     ,a     ,z     )=>{b.cr[i*2]=a;b.cr[i*2+1]=z;};
 set(C_ABD,one('abdomen',.135),one('abdomen',.135));set(C_THO,one('thorax',.15),one('thorax',.15));
 set(C_SHO,one('shoulders',.07),one('shoulders',.07));set(C_HIP,one('hips',.085),one('hips',.085));
 set(C_NCK,one('neck',.055),one('neck',.055));set(C_HEAD,one('head',.105),one('head',.105));
 const u=two('upper',.052,.046),f=two('fore',.044,.036),t=two('thigh',.085,.062),k=two('shin',.058,.045);
 set(C_LUP,u[0],u[1]);set(C_RUP,u[0],u[1]);set(C_LFO,f[0],f[1]);set(C_RFO,f[0],f[1]);
 set(C_LTH,t[0],t[1]);set(C_RTH,t[0],t[1]);set(C_LSK,k[0],k[1]);set(C_RSK,k[0],k[1]);
 /* his belly and breastbone lie this far under his skin: what they rest on the ground by */
 b.rj[BEL]=Math.max(.02,b.cr[C_ABD*2]-K.belly[0]);b.rj[STN]=Math.max(.02,b.cr[C_THO*2]-K.breast[0]);
 return b;
}

/* ---- his frames, and the two inner points ----------------------------------------------------------------------------- */
/* his pelvis's own axes or his chest's: up (from joint lo to joint hi), his right (from l to r, squared to up), and
   forward. Forward is right x up in these components: the map's y runs the other way from a right-handed one. */
const FR={ux:0,uy:0,uz:1,rx:0,ry:1,rz:0,fx:1,fy:0,fz:0,ok:false};
function frame(p     ,lo     ,hi     ,l     ,r     ){
 let ux=p[hi*3]-p[lo*3],uy=p[hi*3+1]-p[lo*3+1],uz=p[hi*3+2]-p[lo*3+2];
 let n=sqrt(ux*ux+uy*uy+uz*uz);if(n<1e-6){FR.ok=false;return FR;}ux/=n;uy/=n;uz/=n;
 let rx=p[r*3]-p[l*3],ry=p[r*3+1]-p[l*3+1],rz=p[r*3+2]-p[l*3+2];
 const d=rx*ux+ry*uy+rz*uz;rx-=d*ux;ry-=d*uy;rz-=d*uz;
 n=sqrt(rx*rx+ry*ry+rz*rz);if(n<1e-6){FR.ok=false;return FR;}rx/=n;ry/=n;rz/=n;
 FR.ux=ux;FR.uy=uy;FR.uz=uz;FR.rx=rx;FR.ry=ry;FR.rz=rz;
 FR.fx=ry*uz-rz*uy;FR.fy=rz*ux-rx*uz;FR.fz=rx*uy-ry*ux;FR.ok=true;
 return FR;
}
/* his belly and his breastbone, from the sixteen joints of a pose (any 18-point array: his body, or a shape) */
function inner(p     ){
 let f=frame(p,PEL,CHE,LHI,RHI),a=K.belly[0],u=K.belly[1],o=PEL*3,t=BEL*3;
 if(f.ok){p[t]=p[o]+f.fx*a+f.ux*u;p[t+1]=p[o+1]+f.fy*a+f.uy*u;p[t+2]=p[o+2]+f.fz*a+f.uz*u;}
 else{p[t]=p[o];p[t+1]=p[o+1];p[t+2]=p[o+2];}
 f=frame(p,CHE,NEC,LSH,RSH);a=K.breast[0];u=K.breast[1];o=CHE*3;t=STN*3;
 if(f.ok){p[t]=p[o]+f.fx*a+f.ux*u;p[t+1]=p[o+1]+f.fy*a+f.uy*u;p[t+2]=p[o+2]+f.fz*a+f.uz*u;}
 else{p[t]=p[o];p[t+1]=p[o+1];p[t+2]=p[o+2];}
}

/* ---- the plan's pose given to a held body ------------------------------------------------------------------------- */
/* T: sixteen joints in the world (x, y, z up), where his plan has them at the end of this step. */
function plan(b     ,T     ){
 const T0=b.T0,T1=b.T1;
 if(!b.hasT){for(let j=0;j<N3;j++)T0[j]=T1[j]=T[j];b.hasT=true;return;}
 let far=0;
 for(let j=0;j<N3;j++){T0[j]=T1[j];T1[j]=T[j];const d=T1[j]-T0[j];if(d>far)far=d;else if(-d>far)far=-d;}
 /* moved to another place altogether (a new battle, a man set down somewhere): not a movement, so no speed from it */
 if(far>3)for(let j=0;j<N3;j++)T0[j]=T1[j];
}
/* A held body as the plan has it, nothing displaced. */
function hold(b     ,T     ){
 b.mode=1;b.asleep=false;b.still=0;b.hasT=false;plan(b,T);
 for(let j=0;j<N3;j++){b.p[j]=b.x0[j]=T[j];b.D[j]=b.V[j]=b.v[j]=0;}
 const fo=dist(T,LEL,LWR);b.he=K.hand*b.hand/(fo>1e-6?fo:.26);
 return b;
}
/* Free to held again: what he is off the plan by becomes the offset his tone brings back. */
function take(b     ,T     ){
 if(b.mode===1){plan(b,T);return b;}
 b.mode=1;b.asleep=false;b.still=0;b.hasT=false;plan(b,T);
 for(let j=0;j<N3;j++){b.D[j]=b.p[j]-T[j];b.V[j]=b.v[j];}
 return b;
}
/* Held to free: he keeps every joint where it is and the speed it has. His bones are measured as they are now, and what
   his joints can do is reckoned from them. q: the turn from the frame his shapes are given in to the world as he stands
   (w, x, y, z), a first guess for the fit. */
const PREV=new Float64Array(P3);
function release(b     ,q      ){
 if(b.mode===2)return b;
 const dt=b.dt>0?b.dt:1/60,p=b.p,v=b.v;
 if(b.mode===1&&b.hasT)for(let j=0;j<N3;j++)v[j]=(b.T1[j]-b.T0[j])/dt+b.V[j];
 b.mode=2;b.asleep=false;b.still=0;
 /* his belly and breastbone: where they are now, and where they were a step ago by the speeds of his joints, which
    gives them the speed of the trunk they are part of */
 inner(p);
 for(let j=0;j<N3;j++)PREV[j]=p[j]-v[j]*dt;
 inner(PREV);
 for(let j=N3;j<P3;j++){v[j]=(p[j]-PREV[j])/dt;b.x0[j]=p[j];}
 measure(b);
 if(q){b.q[0]=q[0];b.q[1]=q[1];b.q[2]=q[2];b.q[3]=q[3];}
 /* The pose he is handed may have an arm a little way into his thigh, or a knee nearer the ground than a knee's
    thickness (a plan is not made of solid parts). Put right at once that would be a blow: 2 cm in a 480th of a second is
    10 m/s. So what is already in is noted here and let out at K.part: his parts are thinner to each other, and to the
    ground, by what they began inside, less each step. */
 for(let k=0;k<SELF.length;k++)b.own[k]=Math.max(0,deep(b,SELF[k][0],b,SELF[k][1]));
 b.eased=false;       // the ground under him is asked at his first step (step(), below)
 return b;
}
/* The shape he means to be in (free): sixteen joints in the frame his shapes are given in (x forward, y to his RIGHT, z
   up: his own frame with y turned over, which is the world's handedness), and how hard each joint is held to it, 0 to 1
   (one number for all, or sixteen). */
function shape(b     ,s16     ,tone      ){
 const s=b.shape;for(let j=0;j<N3;j++)s[j]=s16[j];inner(s);
 if(tone!=null){
  if(typeof tone==='number')for(let i=0;i<NJ;i++)b.sk[i]=tone;else for(let i=0;i<NJ;i++)b.sk[i]=tone[i];
 }
 b.sk[BEL]=b.sk[PEL];b.sk[STN]=b.sk[CHE];
 return b;
}
const dist=(p     ,a     ,c     )=>{const dx=p[c*3]-p[a*3],dy=p[c*3+1]-p[a*3+1],dz=p[c*3+2]-p[a*3+2];return sqrt(dx*dx+dy*dy+dz*dz);};
const least=(a     ,c     ,cs     )=>sqrt(Math.max(0,a*a+c*c-2*a*c*cs));    // two bones a and c at the angle whose cosine is cs: end to end
const far3=(a     ,c     )=>sqrt((a[0]-c[0])*(a[0]-c[0])+(a[1]-c[1])*(a[1]-c[1])+(a[2]-c[2])*(a[2]-c[2]));
/* His bones' lengths from the pose he is in, and what his joints can do from those lengths: his trunk laid out
   straight (x forward, y to one side, z up), each limb turned to each limit, and the distance it comes to. */
const ONE=[1,0];
function measure(b     ){
 const p=b.p,L=b.L,lo=b.lo,hi=b.hi;
 for(let k=0;k<NB;k++){L[k]=dist(p,BONE[k][0],BONE[k][1]);lo[k]=hi[k]=L[k];}
 const fo=L[B_LFO]>1e-6?L[B_LFO]:.26;b.he=K.hand*b.hand/fo;
 /* the pelvis block: pelvis at the origin, chest straight above it, hips either side (below it or level), belly ahead */
 const a=L[B_SPINE],hw=L[16]*.5,ph=L[9],zh=-sqrt(Math.max(0,ph*ph-hw*hw));
 const HP=[[0,hw,zh],[0,-hw,zh]],BL=[K.belly[0],0,K.belly[1]];
 /* the shoulder block about his chest: shoulders either side and above, neck above, breastbone ahead */
 const sw=L[15]*.5,cl=L[3],zs=sqrt(Math.max(1e-6,cl*cl-sw*sw)),tn=L[B_THOR];
 const SH=[[0,sw,zs],[0,-sw,zs]],ST=[K.breast[0],0,K.breast[1]];
 /* his trunk's bend and twist: the girdle turned about his chest (twist about his spine, to a side, forward or back) */
 const turn=(v     ,F     ,fs     ,S     ,ss     ,T     ,ts     )=>{
  let x=v[0],y=v[1],z=v[2];
  const x1=x*T[0]-y*T[1]*ts,y1=x*T[1]*ts+y*T[0];x=x1;y=y1;
  const y2=y*S[0]-z*S[1]*ss,z2=y*S[1]*ss+z*S[0];y=y2;z=z2;
  const x3=x*F[0]+z*F[1]*fs,z3=-x*F[1]*fs+z*F[0];
  return[x3,y2,z3+a];
 };
 const SP=[[0,0],[1,1],[0,1],[1,0]];
 for(let k=B_SOFT;k<B_LIM;k++){lo[k]=1e9;hi[k]=0;}
 for(let f=-1;f<=1;f++)for(let s=-1;s<=1;s++)for(let t=-1;t<=1;t++){
  const F=f>0?K.bendFwd:f<0?K.bendBack:ONE,S=s?K.bendSide:ONE,T=t?K.twist:ONE;
  for(let k=0;k<4;k++){const d=far3(turn(SH[SP[k][0]],F,f,S,s,T,t),HP[SP[k][1]]);if(d<lo[B_SOFT+k])lo[B_SOFT+k]=d;if(d>hi[B_SOFT+k])hi[B_SOFT+k]=d;}
  const d=far3(turn([0,0,tn],F,f,S,s,T,t),BL);if(d<lo[B_SOFT+4])lo[B_SOFT+4]=d;if(d>hi[B_SOFT+4])hi[B_SOFT+4]=d;
 }
 /* a thigh from its hip: 20 behind him to 130 up in front (its knee to his belly), 50 out to 25 across (to the other hip) */
 for(let k=0;k<2;k++){
  const th=L[k?B_RTH:B_LTH],H=HP[k],O=HP[1-k],sd=k?-1:1;
  const at=(cf     ,sf     ,co     ,so     )=>[H[0]+th*sf*co,H[1]+th*so*sd,H[2]-th*cf*co];
  const back=at(K.hipBack[0],-K.hipBack[1],1,0),up=at(K.hipUp[0],K.hipUp[1],1,0);
  const out=at(1,0,K.hipOut[0],K.hipOut[1]),inn=at(1,0,K.hipIn[0],-K.hipIn[1]);
  lo[B_LIM+k]=far3(up,BL);hi[B_LIM+k]=Math.max(far3(back,BL),far3(out,BL));
  lo[B_LIM+2+k]=far3(inn,O);hi[B_LIM+2+k]=Math.max(far3(out,O),far3(back,O),far3(up,O));
  /* an upper arm from its shoulder: 55 behind him, or out to the side and 30 back of it (its elbow to his breastbone) */
  const ua=L[k?B_RUP:B_LUP],S=SH[k];
  const behind=[S[0]-ua*K.armBack[1],S[1],S[2]-ua*K.armBack[0]],side=[S[0]-ua*.5,S[1]+ua*.866*sd,S[2]];
  lo[B_LIM+4+k]=0;hi[B_LIM+4+k]=Math.max(far3(behind,ST),far3(side,ST));
  /* an elbow and a knee close so far and no further */
  lo[B_LIM+6+k]=least(ua,L[k?B_RFO:B_LFO],K.elbowMin);hi[B_LIM+6+k]=1e9;
  lo[B_LIM+8+k]=least(th,L[k?B_RSK:B_LSK],K.kneeMin);hi[B_LIM+8+k]=1e9;
 }
 /* his head: the angle at his neck no less than 180 - 50 */
 lo[B_LIM+10]=least(L[B_THOR],L[B_NECK],-K.neckCos);hi[B_LIM+10]=1e9;
 /* the pose he is in may already be outside what that reckons (a recorded movement, a deep bend, a high kick): it is
    allowed, and the range closes behind him as he comes back inside it (step(), below) */
 for(let k=B_SOFT;k<NB;k++){b.mlo[k]=lo[k];b.mhi[k]=hi[k];if(L[k]<lo[k])lo[k]=L[k];if(L[k]>hi[k])hi[k]=L[k];}
}

/* A blow: an impulse J (N s) at joint i. It changes the speed of that part by J over its own mass and half of each part
   joined to it, as the figure had it. */
const NBR       =[];for(let i=0;i<NP;i++)NBR.push([]);
for(let k=0;k<15;k++){NBR[BONE[k][0]].push(BONE[k][1]);NBR[BONE[k][1]].push(BONE[k][0]);}
function impulse(b     ,i     ,jx     ,jy     ,jz     ){
 if(!b.mode||!(i>=0&&i<NJ))return;
 let m=b.m[i];for(const n of NBR[i])m+=.5*b.m[n];
 let dx=jx/m,dy=jy/m,dz=jz/m;const s=sqrt(dx*dx+dy*dy+dz*dz);
 if(s>K.dvMax){const f=K.dvMax/s;dx*=f;dy*=f;dz*=f;}
 const o=i*3,V=b.mode===1?b.V:b.v;
 V[o]+=dx;V[o+1]+=dy;V[o+2]+=dz;
 wake(b);
}
function wake(b     ){if(b.asleep){b.asleep=false;K.stats.woke++;}b.still=0;}

/* ---- one small step: where each joint would go ------------------------------------------------------------------ */
function predictHeld(b     ,h     ,tau     ){
 const p=b.p,x0=b.x0,T0=b.T0,T1=b.T1,Tt=b.Tt,D=b.D,Dp=b.Dp,V=b.V,tone=b.tone,g=K.g;
 for(let i=0;i<NJ;i++){
  const o=i*3,tn=tone[i],w=K.omega*tn,k=w*w,c=2*(i===HEA||i===NEC?K.neckZeta:K.zeta)*w;
  for(let a=0;a<3;a++){
   const j=o+a;
   Tt[j]=T0[j]+(T1[j]-T0[j])*tau;x0[j]=p[j];Dp[j]=D[j];
   if(D[j]!==0||V[j]!==0||tn<1){
    let acc=-k*D[j]-c*V[j];if(a===2)acc-=g*(1-tn);
    V[j]+=h*acc;D[j]+=h*V[j];
   }
   p[j]=Tt[j]+D[j];
  }
 }
}
function predictFree(b     ,h     ){
 const p=b.p,v=b.v,x0=b.x0,gk=b.gk,goal=b.goal,air=1-K.air*h,gh=K.g*h,ga=b.ga,bears=b.bears&&ga>0,m=b.m;
 let fx=0,fy=0,fz=0;
 for(let i=0;i<NP;i++){
  const o=i*3;
  v[o]*=air;v[o+1]*=air;v[o+2]=v[o+2]*air-gh;
  const k=i<NJ?gk[i]:0;
  if(k>0&&ga>0){
   /* an effort against what bears him: towards a place in the world, as hard as his support lets him */
   let ax=k*k*(goal[o]-p[o])-2*k*v[o],ay=k*k*(goal[o+1]-p[o+1])-2*k*v[o+1],az=k*k*(goal[o+2]-p[o+2])-2*k*v[o+2]+K.g;
   const a=sqrt(ax*ax+ay*ay+az*az);if(a>ga){const f=ga/a;ax*=f;ay*=f;az*=f;}
   v[o]+=ax*h;v[o+1]+=ay*h;v[o+2]+=az*h;
   if(bears){fx+=m[i]*ax;fy+=m[i]*ay;fz+=m[i]*az;}
  }
  x0[o]=p[o];x0[o+1]=p[o+1];x0[o+2]=p[o+2];
  p[o]+=v[o]*h;p[o+1]+=v[o+1]*h;p[o+2]+=v[o+2]*h;
 }
 if(bears)react(b,h,fx,fy,fz);
}
/* (Getting up, decided 2026-12-15) What lifts him is pushed off what bears him. The effort above is his legs and arms
   pushing, so the same force goes the other way into the hands, knees and feet he pushes with (b.bear: each one's share,
   set afresh every step by whoever makes the effort, and cleared at the end of the step): pressed into the ground, a
   foot he stands on holds by its friction and stays where it is planted, and a knee he pushes off is not lifted away by
   the hips it lifts. Without it the effort was a force from nowhere: what bore him carried none of it, a planted foot
   had no friction to speak of and slid back from under him, and a kneeling knee came up off the ground with his hips.
   Nothing else is moved by it: a body that has no shares set steps as it did.
   What bears him only pushes on the ground, so only a push down goes into it; and along the ground the ground itself
   takes the push as long as his press into it lets friction hold (Coulomb: b.mu times the press), and only what is
   beyond that goes into them, as a slip (decided 2026-12-15: put into them whole, the push along the ground was more
   than each small step's own friction could hold, so the knees and feet he bore on slid and he rose off them, 8 to 10
   cm over where he meant to be, his hands off the ground). */
function react(b     ,h     ,fx     ,fy     ,fz     ){
 const bear=b.bear,m=b.m,v=b.v,p=b.p;let s=0;
 for(let j=0;j<NJ;j++)if(bear[j]>0)s+=bear[j];
 if(!(s>0))return;
 if(!(fz>0))fz=0;
 const fh=sqrt(fx*fx+fy*fy),hold=b.mu*fz,slip=fh>hold?(fh-hold)/fh:0;
 fx*=slip;fy*=slip;
 for(let j=0;j<NJ;j++){
  const w=bear[j];if(!(w>0))continue;
  const k=w/s/m[j]*h,o=j*3,dx=-fx*k,dy=-fy*k,dz=-fz*k;
  v[o]+=dx;v[o+1]+=dy;v[o+2]+=dz;p[o]+=dx*h;p[o+1]+=dy*h;p[o+2]+=dz*h;
 }
}

/* ---- his muscles, free: the shape he means laid over him, and each toned joint drawn to its place in it ---------- */
const GO=new Float64Array(P3);
function muscles(b     ,h     ){
 const p=b.p,s=b.shape,m=b.m,sk=b.sk,q=b.q;
 let W=0,cx=0,cy=0,cz=0,sx=0,sy=0,sz=0;
 for(let i=0;i<NP;i++){const w=m[i]*sk[i];if(w<=0)continue;const o=i*3;W+=w;cx+=w*p[o];cy+=w*p[o+1];cz+=w*p[o+2];sx+=w*s[o];sy+=w*s[o+1];sz+=w*s[o+2];}
 if(W<1e-9)return;
 cx/=W;cy/=W;cz/=W;sx/=W;sy/=W;sz/=W;
 /* A = sum w (p - c)(s - c')^T: its columns are where the shape's three axes have gone */
 let a00=0,a01=0,a02=0,a10=0,a11=0,a12=0,a20=0,a21=0,a22=0;
 for(let i=0;i<NP;i++){const w=m[i]*sk[i];if(w<=0)continue;const o=i*3,px=p[o]-cx,py=p[o+1]-cy,pz=p[o+2]-cz,qx=(s[o]-sx)*w,qy=(s[o+1]-sy)*w,qz=(s[o+2]-sz)*w;
  a00+=px*qx;a01+=px*qy;a02+=px*qz;a10+=py*qx;a11+=py*qy;a12+=py*qz;a20+=pz*qx;a21+=pz*qy;a22+=pz*qz;}
 /* the turn nearest to A (Mueller et al. 2016): from the last turn found, a few steps each of which turns it a little
    further the way A leans. The small turn is made without a sine (the Cayley form: 1 and half the vector, made unit). */
 let qw=q[0],qx=q[1],qy=q[2],qz=q[3],r00=1,r01=0,r02=0,r10=0,r11=1,r12=0,r20=0,r21=0,r22=1;
 for(let it=0;it<=K.turns;it++){
  r00=1-2*(qy*qy+qz*qz);r01=2*(qx*qy-qw*qz);r02=2*(qx*qz+qw*qy);
  r10=2*(qx*qy+qw*qz);r11=1-2*(qx*qx+qz*qz);r12=2*(qy*qz-qw*qx);
  r20=2*(qx*qz-qw*qy);r21=2*(qy*qz+qw*qx);r22=1-2*(qx*qx+qy*qy);
  if(it===K.turns)break;
  let ox=(r10*a20-r20*a10)+(r11*a21-r21*a11)+(r12*a22-r22*a12);
  let oy=(r20*a00-r00*a20)+(r21*a01-r01*a21)+(r22*a02-r02*a22);
  let oz=(r00*a10-r10*a00)+(r01*a11-r11*a01)+(r02*a12-r12*a02);
  const den=abs(r00*a00+r10*a10+r20*a20+r01*a01+r11*a11+r21*a21+r02*a02+r12*a12+r22*a22)+1e-9;
  ox/=den;oy/=den;oz/=den;
  if(ox*ox+oy*oy+oz*oz<1e-18)continue;
  const hx=ox*.5,hy=oy*.5,hz=oz*.5,n=1/sqrt(1+hx*hx+hy*hy+hz*hz),dw=n,dx=hx*n,dy=hy*n,dz=hz*n;
  const nw=dw*qw-dx*qx-dy*qy-dz*qz,nx=dw*qx+dx*qw+dy*qz-dz*qy,ny=dw*qy-dx*qz+dy*qw+dz*qx,nz=dw*qz+dx*qy-dy*qx+dz*qw;
  const l=1/sqrt(nw*nw+nx*nx+ny*ny+nz*nz);qw=nw*l;qx=nx*l;qy=ny*l;qz=nz*l;
 }
 q[0]=qw;q[1]=qx;q[2]=qy;q[3]=qz;
 /* each toned joint towards its place; then what that would have added to his whole body's motion taken off again,
    shared among the joints that moved, so his muscles move no mass that another does not answer for */
 let mx=0,my=0,mz=0,ma=0;
 for(let i=0;i<NP;i++){
  const o=i*3,k=K.shape*sk[i]*h,al=k>0?k/(1+k):0;
  if(al<=0){GO[o]=GO[o+1]=GO[o+2]=0;continue;}
  const ux=s[o]-sx,uy=s[o+1]-sy,uz=s[o+2]-sz;
  const dx=(cx+r00*ux+r01*uy+r02*uz-p[o])*al,dy=(cy+r10*ux+r11*uy+r12*uz-p[o+1])*al,dz=(cz+r20*ux+r21*uy+r22*uz-p[o+2])*al;
  GO[o]=dx;GO[o+1]=dy;GO[o+2]=dz;mx+=m[i]*dx;my+=m[i]*dy;mz+=m[i]*dz;ma+=m[i]*al;
 }
 if(ma<1e-12)return;
 mx/=ma;my/=ma;mz/=ma;
 for(let i=0;i<NP;i++){
  const o=i*3,k=K.shape*sk[i]*h,al=k>0?k/(1+k):0;if(al<=0)continue;
  p[o]+=GO[o]-al*mx;p[o+1]+=GO[o+1]-al*my;p[o+2]+=GO[o+2]-al*mz;
 }
}

/* ---- what the body must obey --------------------------------------------------------------------------------------- */
/* two joints kept between lo and hi apart; cap: put right by no more than this (a limit, which is soft) */
function keep(p     ,w     ,a     ,c     ,lo     ,hi     ,cap      ){
 const A=a*3,C=c*3,dx=p[C]-p[A],dy=p[C+1]-p[A+1],dz=p[C+2]-p[A+2],d=sqrt(dx*dx+dy*dy+dz*dz);
 if(d>=lo&&d<=hi)return;
 const ws=w[a]+w[c];if(ws<=0||d<1e-9)return;
 let e=d-(d<lo?lo:hi);if(cap!=null){if(e>cap)e=cap;else if(e<-cap)e=-cap;}
 const f=e/(d*ws),fa=f*w[a],fc=f*w[c];
 p[A]+=dx*fa;p[A+1]+=dy*fa;p[A+2]+=dz*fa;p[C]-=dx*fc;p[C+1]-=dy*fc;p[C+2]-=dz*fc;
}
function bonesHeld(b     ){
 /* the plan's own lengths at this moment, so that a body nothing has displaced is moved by nothing */
 const p=b.p,w=b.w,T=b.Tt;
 for(let k=0;k<B_HELD;k++){const l=dist(T,BONE[k][0],BONE[k][1]);keep(p,w,BONE[k][0],BONE[k][1],l,l);}
}
/* a knee ahead of the line from hip to ankle: V = a . (r x k) not negative (the header says why and how) */
function kneeSide(p     ,w     ,hip     ,kn     ,an     ,cap     ){
 const H=hip*3,Kn=kn*3,A=an*3,Lh=LHI*3,Rh=RHI*3;
 const ax=p[A]-p[H],ay=p[A+1]-p[H+1],az=p[A+2]-p[H+2],kx=p[Kn]-p[H],ky=p[Kn+1]-p[H+1],kz=p[Kn+2]-p[H+2];
 const rx=p[Rh]-p[Lh],ry=p[Rh+1]-p[Lh+1],rz=p[Rh+2]-p[Lh+2];
 /* (a x r) is ahead of the leg's line here: his forward for a leg that hangs, up for one held out in front */
 const nx=ay*rz-az*ry,ny=az*rx-ax*rz,nz=ax*ry-ay*rx;
 const V=kx*nx+ky*ny+kz*nz;if(V>=0)return;
 /* slopes: for the knee a x r; for the ankle r x k... in these components the signs follow (a x r) . k */
 const gax=ry*kz-rz*ky,gay=rz*kx-rx*kz,gaz=rx*ky-ry*kx;      // dV/da = r x k
 const grx=ky*az-kz*ay,gry=kz*ax-kx*az,grz=kx*ay-ky*ax;      // dV/dr = k x a
 /* the hip joint is one end of a and of k; and it is his left or his right hip, an end of r too */
 let ghx=-nx-gax,ghy=-ny-gay,ghz=-nz-gaz,gox=0,goy=0,goz=0;const other=hip===LHI?RHI:LHI;
 if(hip===LHI){ghx-=grx;ghy-=gry;ghz-=grz;gox=grx;goy=gry;goz=grz;}else{ghx+=grx;ghy+=gry;ghz+=grz;gox=-grx;goy=-gry;goz=-grz;}
 const ws=w[kn]*(nx*nx+ny*ny+nz*nz)+w[an]*(gax*gax+gay*gay+gaz*gaz)+w[hip]*(ghx*ghx+ghy*ghy+ghz*ghz)+w[other]*(gox*gox+goy*goy+goz*goz);
 if(ws<1e-12)return;
 let l=-V/ws;
 const big=l*w[kn]*sqrt(nx*nx+ny*ny+nz*nz);if(big>cap)l*=cap/big;
 let m=l*w[kn];p[Kn]+=m*nx;p[Kn+1]+=m*ny;p[Kn+2]+=m*nz;
 m=l*w[an];p[A]+=m*gax;p[A+1]+=m*gay;p[A+2]+=m*gaz;
 m=l*w[hip];p[H]+=m*ghx;p[H+1]+=m*ghy;p[H+2]+=m*ghz;
 const O=other*3;m=l*w[other];p[O]+=m*gox;p[O+1]+=m*goy;p[O+2]+=m*goz;
}
function bonesFree(b     ,h     ){
 const p=b.p,w=b.w,lo=b.lo,hi=b.hi,cap=K.limV*h;
 for(let k=0;k<B_SOFT;k++)keep(p,w,BONE[k][0],BONE[k][1],lo[k],hi[k]);
 for(let k=B_SOFT;k<NB;k++)keep(p,w,BONE[k][0],BONE[k][1],lo[k],hi[k],cap);
 kneeSide(p,w,LHI,LKN,LAN,cap);kneeSide(p,w,RHI,RKN,RAN,cap);
}

/* ---- contact --------------------------------------------------------------------------------------------------- */
/* the nearest points of two pieces of line (Ericson 2005, 5.1.9): s along the first, t along the second, and the way
   from the second's point to the first's */
const SN={s:0,t:0,x:0,y:0,z:0,d:0};
function segNear(ax     ,ay     ,az     ,bx     ,by     ,bz     ,cx     ,cy     ,cz     ,dx     ,dy     ,dz     ){
 const d1x=bx-ax,d1y=by-ay,d1z=bz-az,d2x=dx-cx,d2y=dy-cy,d2z=dz-cz,rx=ax-cx,ry=ay-cy,rz=az-cz;
 const a=d1x*d1x+d1y*d1y+d1z*d1z,e=d2x*d2x+d2y*d2y+d2z*d2z,f=d2x*rx+d2y*ry+d2z*rz;
 let s=0,t=0;
 if(a<=1e-12&&e<=1e-12){s=0;}
 else if(a<=1e-12){t=f/e;t=t<0?0:t>1?1:t;}
 else{
  const c=d1x*rx+d1y*ry+d1z*rz;
  if(e<=1e-12){s=-c/a;s=s<0?0:s>1?1:s;}
  else{
   const bb=d1x*d2x+d1y*d2y+d1z*d2z,den=a*e-bb*bb;
   s=den>1e-12?(bb*f-c*e)/den:0;s=s<0?0:s>1?1:s;
   t=(bb*s+f)/e;
   if(t<0){t=0;s=-c/a;s=s<0?0:s>1?1:s;}else if(t>1){t=1;s=(bb-c)/a;s=s<0?0:s>1?1:s;}
  }
 }
 SN.s=s;SN.t=t;SN.x=rx+d1x*s-d2x*t;SN.y=ry+d1y*s-d2y*t;SN.z=rz+d1z*s-d2z*t;
 SN.d=sqrt(SN.x*SN.x+SN.y*SN.y+SN.z*SN.z);
 return SN;
}
/* the two ends of part c of body b, and how far along its two joints its far end is (past 1 for a forearm: the hand) */
const ENDS=new Float64Array(7);
function ends(b     ,c     ){
 const p=b.p,A=CAP[c][0]*3,B=CAP[c][1]*3;
 ENDS[0]=p[A];ENDS[1]=p[A+1];ENDS[2]=p[A+2];
 if(c===C_LFO||c===C_RFO){const e=b.he;ENDS[3]=p[B]+(p[B]-p[A])*e;ENDS[4]=p[B+1]+(p[B+1]-p[A+1])*e;ENDS[5]=p[B+2]+(p[B+2]-p[A+2])*e;ENDS[6]=1+e;}
 else{ENDS[3]=p[B];ENDS[4]=p[B+1];ENDS[5]=p[B+2];ENDS[6]=1;}
 return ENDS;
}
const EA=new Float64Array(7);
/* how far part ca of a is in part cb of b (m; negative when clear) */
function deep(a     ,ca     ,b     ,cb     ){
 const e=ends(a,ca);for(let i=0;i<7;i++)EA[i]=e[i];
 const f=ends(b,cb),n=segNear(EA[0],EA[1],EA[2],EA[3],EA[4],EA[5],f[0],f[1],f[2],f[3],f[4],f[5]);
 return a.cr[ca*2]+(a.cr[ca*2+1]-a.cr[ca*2])*n.s+b.cr[cb*2]+(b.cr[cb*2+1]-b.cr[cb*2])*n.t+K.gap-n.d;
}
/* part ca of body a against part cb of body b (a and b may be one body); al: how much of being in each other is let
   be for now (what they were handed already in). Returns how deep they were. */
function touch(a     ,ca     ,b     ,cb     ,mu     ,al     ){
 const e=ends(a,ca);for(let i=0;i<7;i++)EA[i]=e[i];
 const f=ends(b,cb);
 const n=segNear(EA[0],EA[1],EA[2],EA[3],EA[4],EA[5],f[0],f[1],f[2],f[3],f[4],f[5]);
 const ra=a.cr[ca*2]+(a.cr[ca*2+1]-a.cr[ca*2])*n.s,rb=b.cr[cb*2]+(b.cr[cb*2+1]-b.cr[cb*2])*n.t;
 const depth=ra+rb+K.gap-al-n.d;if(depth<=0)return 0;
 let nx,ny,nz;
 if(n.d>1e-7){nx=n.x/n.d;ny=n.y/n.d;nz=n.z/n.d;}
 else{nx=0;ny=0;nz=1;}                       // one line through the other: apart upwards
 /* the touch is s of the way along a's rod (past 1 where the rod runs on beyond its second joint, the hand) */
 const s=n.s*EA[6],t=n.t*f[6];
 const a0=CAP[ca][0],a1=CAP[ca][1],b0=CAP[cb][0],b1=CAP[cb][1];
 const wa0=a.asleep?0:a.w[a0],wa1=a.asleep?0:a.w[a1],wb0=b.asleep?0:b.w[b0],wb1=b.asleep?0:b.w[b1];
 /* A part that lies on the ground cannot be pushed down into it, so what presses on it from above must itself give
    way. Left to the masses alone, a trunk that lands on its own forearm moves 6 % of what is needed each time round
    and the forearm the rest, into the ground and out again: the trunk sank 7 cm into the arm.
    That holds for the part of the push that is up and down, and for that part only. Sideways the two still push each
    other equally: with the whole push made one-sided, a limp man lying on his own arm was pushed along by it, the arm
    going with him, and slid himself across a field at 6 m/s with nothing touching him. */
 let va0=wa0,va1=wa1,vb0=wb0,vb1=wb1;
 if(nz<-.3){if(a.sup[a0])va0*=K.borne;if(a.sup[a1])va1*=K.borne;}
 else if(nz>.3){if(b.sup[b0])vb0*=K.borne;if(b.sup[b1])vb1*=K.borne;}
 const ka0=a0===a1?1:1-s,ka1=a0===a1?0:s,kb0=b0===b1?1:1-t,kb1=b0===b1?0:t;
 const ws=wa0*ka0*ka0+wa1*ka1*ka1+wb0*kb0*kb0+wb1*kb1*kb1,wv=va0*ka0*ka0+va1*ka1*ka1+vb0*kb0*kb0+vb1*kb1*kb1;
 if(ws<=0)return depth;
 /* a body at rest is woken by one that comes into it */
 if(a!==b){if(a.asleep&&depth>K.wake)wake(a);if(b.asleep&&depth>K.wake)wake(b);}
 const pa=a.p,pb=b.p,xa=a.x0,xb=b.x0,l=depth/ws,lv=wv>0?depth/wv:0;
 const A0=a0*3,A1=a1*3,B0=b0*3,B1=b1*3;
 let m=l*wa0*ka0;pa[A0]+=nx*m;pa[A0+1]+=ny*m;pa[A0+2]+=nz*lv*va0*ka0;
 m=l*wa1*ka1;pa[A1]+=nx*m;pa[A1+1]+=ny*m;pa[A1+2]+=nz*lv*va1*ka1;
 m=l*wb0*kb0;pb[B0]-=nx*m;pb[B0+1]-=ny*m;pb[B0+2]-=nz*lv*vb0*kb0;
 m=l*wb1*kb1;pb[B1]-=nx*m;pb[B1+1]-=ny*m;pb[B1+2]-=nz*lv*vb1*kb1;
 /* friction: what the two touching points have slid past each other in this small step, held up to mu times the push */
 let rx=ka0*(pa[A0]-xa[A0])+ka1*(pa[A1]-xa[A1])-kb0*(pb[B0]-xb[B0])-kb1*(pb[B1]-xb[B1]);
 let ry=ka0*(pa[A0+1]-xa[A0+1])+ka1*(pa[A1+1]-xa[A1+1])-kb0*(pb[B0+1]-xb[B0+1])-kb1*(pb[B1+1]-xb[B1+1]);
 let rz=ka0*(pa[A0+2]-xa[A0+2])+ka1*(pa[A1+2]-xa[A1+2])-kb0*(pb[B0+2]-xb[B0+2])-kb1*(pb[B1+2]-xb[B1+2]);
 const rn=rx*nx+ry*ny+rz*nz;rx-=rn*nx;ry-=rn*ny;rz-=rn*nz;
 const rt=sqrt(rx*rx+ry*ry+rz*rz);
 if(rt>1e-9){
  const k=Math.min(1,mu*depth/rt)/ws;
  m=k*wa0*ka0;pa[A0]-=rx*m;pa[A0+1]-=ry*m;pa[A0+2]-=rz*m;
  m=k*wa1*ka1;pa[A1]-=rx*m;pa[A1+1]-=ry*m;pa[A1+2]-=rz*m;
  m=k*wb0*kb0;pb[B0]+=rx*m;pb[B0+1]+=ry*m;pb[B0+2]+=rz*m;
  m=k*wb1*kb1;pb[B1]+=rx*m;pb[B1+1]+=ry*m;pb[B1+2]+=rz*m;
 }
 if(a!==b){
  a.touch[a0]|=4;a.touch[a1]|=4;b.touch[b0]|=4;b.touch[b1]|=4;
  /* what was pushed into each, for the battle's own reckoning of a man's balance (kg m, summed over the step: over h
     squared it is a force) */
  a.push[0]+=nx*l;a.push[1]+=ny*l;a.push[2]+=nz*l;b.push[0]-=nx*l;b.push[1]-=ny*l;b.push[2]-=nz*l;
 }
 K.stats.contacts++;
 return depth;
}
/* the ball round a body, for telling which bodies are near enough to touch */
function ball(b     ){
 const p=b.p;let cx=0,cy=0,cz=0;
 for(let i=0;i<NJ;i++){cx+=p[i*3];cy+=p[i*3+1];cz+=p[i*3+2];}
 cx/=NJ;cy/=NJ;cz/=NJ;let r=0;
 for(let i=0;i<NJ;i++){const dx=p[i*3]-cx,dy=p[i*3+1]-cy,dz=p[i*3+2]-cz,d=dx*dx+dy*dy+dz*dz;if(d>r)r=d;}
 b.cx=cx;b.cy=cy;b.cz=cz;b.rad=sqrt(r)+.35;
 let low=1e9;for(let i=0;i<NJ;i++)if(p[i*3+2]<low)low=p[i*3+2];b.low=low;
}
const PA       =[],PB       =[],PE       =[];let PASS=0;
/* two bodies first found near each other already in each other: by how much they are let be (m), less each step */
const EASE=new Map();let STAMP=0;
/* Each part's own ball (its middle, and half its length and its thickness), made once in a pass of the solver for every
   body that has a neighbour: the test below asked for every part of the other body again for each part of this one,
   fourteen times over, with a square root each time. A part moves well under the margin within one pass, so the balls
   made at its start pass every pair of parts the old test passed. */
function parts(b     ){
 const p=b.p,ps=b.ps,cr=b.cr;
 for(let c=0;c<NC;c++){
  const P0=CAP[c][0]*3,P1=CAP[c][1]*3,ex=p[P1]-p[P0],ey=p[P1+1]-p[P0+1],ez=p[P1+2]-p[P0+2],o=c*4;
  ps[o]=(p[P0]+p[P1])*.5;ps[o+1]=(p[P0+1]+p[P1+1])*.5;ps[o+2]=(p[P0+2]+p[P1+2])*.5;
  ps[o+3]=sqrt(ex*ex+ey*ey+ez*ez)*(c===C_LFO||c===C_RFO?.5+b.he:.5)+Math.max(cr[c*2],cr[c*2+1]);
 }
}
function between(a     ,b     ,al     ){
 /* each part's own ball first: most pairs of parts are nowhere near */
 const qa=a.ps,qb=b.ps;
 for(let ca=0;ca<NC;ca++){
  const o=ca*4,ax=qa[o],ay=qa[o+1],az=qa[o+2],ar=qa[o+3];
  const dx0=ax-b.cx,dy0=ay-b.cy,dz0=az-b.cz,rr=ar+b.rad;
  if(dx0*dx0+dy0*dy0+dz0*dz0>rr*rr)continue;
  for(let cb=0;cb<NC;cb++){
   const q=cb*4,dx=ax-qb[q],dy=ay-qb[q+1],dz=az-qb[q+2],r2=ar+qb[q+3]+.03;
   if(dx*dx+dy*dy+dz*dz>r2*r2)continue;
   touch(a,ca,b,cb,K.muBody,al);
  }
 }
}
/* His own parts against each other. Two parts whose balls (parts(), made just before) are further apart than the gap
   cannot be touching, and touch() would find so and change nothing: it is not asked, which was two parts in five of what
   a falling body cost (closest points of two rods, thirty-nine pairs, at every one of its own steps). The margin is for
   what the pass itself moves them, well under a centimetre. */
function self(b     ){
 const own=b.own,q=b.ps,g=K.gap+.02;
 for(let k=0;k<SELF.length;k++){
  const ca=SELF[k][0],cb=SELF[k][1],i=ca*4,j=cb*4,dx=q[i]-q[j],dy=q[i+1]-q[j+1],dz=q[i+2]-q[j+2],r=q[i+3]+q[j+3]+g;
  if(dx*dx+dy*dy+dz*dz>r*r)continue;
  touch(b,ca,b,cb,K.muBody,own[k]);
 }
}

/* the ground under each joint (and under each hand, which runs on past its wrist), and friction on it */
function floor(b     ,world     ,first     ,h     ,all     ){
 const p=b.p,x0=b.x0,gz=b.gz,gq=b.gq,rj=b.rj,held=b.mode===1,Tt=b.Tt,mu=b.mu,n=held?NJ:NP,tol=K.groundTol*K.groundTol;
 for(let i=0;i<n;i++){
  const o=i*3;
  if(first){const ex=p[o]-gq[i*2],ey=p[o+1]-gq[i*2+1];if(all||!(ex*ex+ey*ey<=tol)){gz[i]=world.ground(p[o],p[o+1]);gq[i*2]=p[o];gq[i*2+1]=p[o+1];}}
  let lim=gz[i]+rj[i];
  /* held, his plan knows his own height above the ground: he is never lifted above where it has him */
  if(held){if(Tt[o+2]<lim)lim=Tt[o+2];}else lim-=b.under[i];
  const dn=lim-p[o+2];if(dn<=0){if(first)b.sup[i]=0;continue;}
  b.sup[i]=1;
  if(first&&!held&&i<NJ){const vz=(p[o+2]-x0[o+2])/h;if(vz<-K.land&&x0[o+2]>lim+.002)b.lands.push({i,v:-vz,x:p[o],y:p[o+1]});}
  p[o+2]=lim;b.touch[i]|=1;
  const dx=p[o]-x0[o],dy=p[o+1]-x0[o+1],d=sqrt(dx*dx+dy*dy);
  if(d>1e-9){const f=Math.min(1,mu*dn/d);p[o]-=dx*f;p[o+1]-=dy*f;}
 }
 if(held)return;
 for(let k=0;k<2;k++){
  const el=(k?REL:LEL)*3,wr=(k?RWR:LWR)*3,e=b.he,w=b.w,we=w[k?REL:LEL],ww=w[k?RWR:LWR];
  const tx=p[wr]+(p[wr]-p[el])*e,ty=p[wr+1]+(p[wr+1]-p[el+1])*e,tz=p[wr+2]+(p[wr+2]-p[el+2])*e;
  if(first){const q=(NP+k)*2,ex=tx-gq[q],ey=ty-gq[q+1];if(all||!(ex*ex+ey*ey<=tol)){gz[NP+k]=world.ground(tx,ty);gq[q]=tx;gq[q+1]=ty;}}
  const dn=gz[NP+k]+.03-tz;if(dn<=0)continue;
  const ws=ww*(1+e)*(1+e)+we*e*e;if(ws<=0)continue;
  const l=dn/ws;p[wr+2]+=l*ww*(1+e);p[el+2]-=l*we*e;
 }
}
/* a box of the world (a wall, a kerb, a car): {x, y: its centre, hw, hd: half its width and depth, c, s: the cosine
   and sine of its turn, z0, z1: its foot and its top}. A joint that was above it stays on top of it; one that came
   at its side is kept out by the side it is least into. */
function boxes(b     ){
 const list=b.near;if(!list||!list.length)return;
 const p=b.p,x0=b.x0,rj=b.rj,mu=b.mu;
 for(let i=0;i<NP;i++){
  const o=i*3,r=rj[i];
  for(let k=0;k<list.length;k++){
   const B=list[k],dx=p[o]-B.x,dy=p[o+1]-B.y,lx=dx*B.c+dy*B.s,ly=-dx*B.s+dy*B.c;
   const ox=B.hw+r-abs(lx),oy=B.hd+r-abs(ly);if(ox<=0||oy<=0)continue;
   const z=p[o+2];if(z>=B.z1+r||z<=B.z0-r)continue;
   const oz=B.z1+r-z;
   if(x0[o+2]>=B.z1+r-.01||(oz<=ox&&oz<=oy)){
    p[o+2]=B.z1+r;b.touch[i]|=2;b.sup[i]=1;
    const ex=p[o]-x0[o],ey=p[o+1]-x0[o+1],d=sqrt(ex*ex+ey*ey);
    if(d>1e-9){const f=Math.min(1,mu*oz/d);p[o]-=ex*f;p[o+1]-=ey*f;}
   }else if(ox<oy){const m=lx<0?-ox:ox;p[o]+=m*B.c;p[o+1]+=m*B.s;b.touch[i]|=2;}
   else{const m=ly<0?-oy:oy;p[o]-=m*B.s;p[o+1]+=m*B.c;b.touch[i]|=2;}
  }
 }
}

/* ---- a held body among solid things (Over the top 7.394) ---------------------------------------------------------
   A held body is its plan wherever nothing touches it, and a plan is made without his thickness: the recorded man going
   out through a window had the line of his shin 7.6 cm into the wall under the sill at the deepest (9.3 at most, 264
   crossings), and his shin is 5 cm thick round that line. So a held body may be given the solid things round it
   (b.solids, its owner's to fill: flesh-men.ts for a man going over something), and each of his parts is kept out of each
   of them as it is kept out of another man's: moved out through the face it came in by, each of its two joints by its
   share of the masses, and brought back to the plan by his tone once it is clear (the offset D, above).
   A solid is convex: m planes, n . p <= d for every one (a wall's box is six; a car's glasshouse is its two screens, its
   roof, its two sides and its floor at the waist). How far a point is out of it is the greatest of n . p - d: exact over
   a face, a little less than the true distance over an edge or a corner, so a part is kept up to 0.4 of its radius
   further from an edge than it need be, and never nearer. Along a part's line, from one end A (s = 0) to the other B
   (s = 1), each plane's figure is a straight line in s, a_i + b_i s, and the part's radius is r0 + (r1 - r0) s, so the
   part is deepest in the solid where
        g(s) = max_i (a_i + b_i s) - r(s)
   is least. g is convex and made of straight pieces, so its least is at an end or where two planes' lines cross: it is
   found exactly by trying those (a box: its two ends and fifteen crossings), not searched for.
   A solid: {P: n x, n y, n z, d for each plane, m: how many, x, y, z, R: a ball round it, for passing it over}. */
const SA=new Float64Array(16),SB=new Float64Array(16);
function gAt(m        ,s        ){let g=-Infinity;for(let i=0;i<m;i++){const v=SA[i]+SB[i]*s;if(v>g)g=v;}return g;}
function solids(b     ){
 const list=b.solids;if(!list||!list.length)return;
 const p=b.p,x0=b.x0,w=b.w,cr=b.cr,gap=K.gap;
 for(let c=0;c<NC;c++){
  const j0=CAP[c][0],j1=CAP[c][1],J0=j0*3,J1=j1*3,r0=cr[c*2],dr=cr[c*2+1]-r0,rm=(dr>0?r0+dr:r0)+gap;
  for(let k=0;k<list.length;k++){
   /* the part as it is now (an earlier solid may have moved it) */
   const e=ends(b,c),ax=e[0],ay=e[1],az=e[2],ux=e[3]-ax,uy=e[4]-ay,uz=e[5]-az,far=e[6];
   const S=list[k],dx=ax+ux*.5-S.x,dy=ay+uy*.5-S.y,dz=az+uz*.5-S.z,rr=.5*sqrt(ux*ux+uy*uy+uz*uz)+rm+S.R;
   if(dx*dx+dy*dy+dz*dz>=rr*rr)continue;
   const P=S.P,m=S.m;
   for(let i=0;i<m;i++){const o=i*4;SA[i]=P[o]*ax+P[o+1]*ay+P[o+2]*az-P[o+3];SB[i]=P[o]*ux+P[o+1]*uy+P[o+2]*uz;}
   let bs=0,best=gAt(m,0)-r0,g=gAt(m,1)-r0-dr;
   if(g<best){best=g;bs=1;}
   for(let i=0;i<m;i++)for(let j=i+1;j<m;j++){
    const den=SB[i]-SB[j];if(den>-1e-12&&den<1e-12)continue;
    const s=(SA[j]-SA[i])/den;if(!(s>0&&s<1))continue;
    g=gAt(m,s)-r0-dr*s;if(g<best){best=g;bs=s;}
   }
   if(best>=gap)continue;
   let px=ax+ux*bs,py=ay+uy*bs,pz=az+uz*bs;
   /* Its middle line still out of the solid (the part's own thickness in it): pushed straight away from the solid's
      nearest point to it, which over an edge or a corner is neither face's way but between them, turning as the part
      slides over (a shin over a sill's edge is lifted and drawn back together, and goes on over the top). Taking one
      face, a part that met the front face first was held on it below the top while the plan went on over: his fist
      hung on the front of a sill 23 cm under its top, his knee 60 cm behind the pose, until it let go all at once.
      The point of the part is the one nearest the solid, found by going between the two (the solid's nearest point to
      the part's, the part's nearest point to that) from the deepest by the faces, which by an edge is not the nearest:
      pushed there, the part was left clear at the edge and 1.5 cm into the face beside it. */
   let nx=0,ny=0,nz=0,depth=0,out=solidOut(S,px,py,pz)>1e-6;
   if(out){
    const uu=ux*ux+uy*uy+uz*uz;
    for(let it=0;it<4&&uu>1e-12;it++){
     nearest(S,px,py,pz);
     let t=((CQ[0]-ax)*ux+(CQ[1]-ay)*uy+(CQ[2]-az)*uz)/uu;t=t<0?0:t>1?1:t;
     if(t-bs<1e-4&&t-bs>-1e-4)break;
     const tx=ax+ux*t,ty=ay+uy*t,tz=az+uz*t;
     if(!(solidOut(S,tx,ty,tz)>1e-6))break;
     bs=t;px=tx;py=ty;pz=tz;
    }
   }
   /* that point of the part, s of the way along its two joints (past 1 for a forearm: his hand), now and a small step ago */
   const sj=bs*far,k0=j0===j1?1:1-sj,k1=j0===j1?0:sj,r=r0+dr*bs;
   const qx=x0[J0]*k0+x0[J1]*k1,qy=x0[J0+1]*k0+x0[J1+1]*k1,qz=x0[J0+2]*k0+x0[J1+2]*k1;
   if(out){
    nearest(S,px,py,pz);
    nx=px-CQ[0];ny=py-CQ[1];nz=pz-CQ[2];const dd=sqrt(nx*nx+ny*ny+nz*nz);
    if(!(dd>1e-7))continue;
    nx/=dd;ny/=dd;nz/=dd;depth=r+gap-dd;
   }else{
    /* its middle line in it: out by the face it came in by, where it was out a small step ago; else the face it is
       least far into */
    let kf=0,uf=-Infinity;
    for(let i=0;i<m;i++){const o=i*4,v=P[o]*qx+P[o+1]*qy+P[o+2]*qz-P[o+3];if(v>uf){uf=v;kf=i;}}
    if(!(uf-r>-.002)){uf=-Infinity;for(let i=0;i<m;i++){const o=i*4,v=P[o]*px+P[o+1]*py+P[o+2]*pz-P[o+3];if(v>uf){uf=v;kf=i;}}}
    const o=kf*4;nx=P[o];ny=P[o+1];nz=P[o+2];depth=r+gap-(nx*px+ny*py+nz*pz-P[o+3]);
   }
   if(!(depth>0))continue;
   const wa=w[j0],wb=w[j1],ws=wa*k0*k0+wb*k1*k1;if(!(ws>0))continue;
   const l=depth/ws;
   p[J0]+=nx*l*wa*k0;p[J0+1]+=ny*l*wa*k0;p[J0+2]+=nz*l*wa*k0;
   if(j1!==j0){p[J1]+=nx*l*wb*k1;p[J1+1]+=ny*l*wb*k1;p[J1+2]+=nz*l*wb*k1;}
   b.touch[j0]|=8;b.touch[j1]|=8;K.stats.solids++;
  }
 }
 /* (Over the top 7.394) The pads on his knees, where he wears them (b.pad: how far a pad stands proud of his leg, set by
    flesh-men.ts from kit.ts S.wearsPads): a ball at each knee as round as his leg is there and the pad more, kept out of
    the solids as a part is. A pad covers the front of the knee only; the ball keeps the back of it as far off too, a gap
    nobody sees, where the edge of a pad in a wall is seen (1.9 cm of it, in the sill of a window he climbed out of). */
 if(b.pad>0)for(const j of KNEES){
  const J=j*3,r=Math.max(cr[(j===LKN?C_LTH:C_RTH)*2+1],cr[(j===LKN?C_LSK:C_RSK)*2])+b.pad;
  for(let k=0;k<list.length;k++){
   const S=list[k],px=p[J],py=p[J+1],pz=p[J+2],dx=px-S.x,dy=py-S.y,dz=pz-S.z,rr=r+gap+S.R;
   if(dx*dx+dy*dy+dz*dz>=rr*rr)continue;
   const u=solidOut(S,px,py,pz);if(u>=r+gap)continue;
   let nx=0,ny=0,nz=0,depth=0;
   if(u>1e-6){
    nearest(S,px,py,pz);nx=px-CQ[0];ny=py-CQ[1];nz=pz-CQ[2];const dd=sqrt(nx*nx+ny*ny+nz*nz);
    if(!(dd>1e-7))continue;
    nx/=dd;ny/=dd;nz/=dd;depth=r+gap-dd;
   }else{
    /* the knee itself in it: out by the face it was out of a small step ago, else the face it is least far into */
    const P=S.P,m=S.m,qx=x0[J],qy=x0[J+1],qz=x0[J+2];let kf=0,uf=-Infinity;
    for(let i=0;i<m;i++){const o=i*4,v=P[o]*qx+P[o+1]*qy+P[o+2]*qz-P[o+3];if(v>uf){uf=v;kf=i;}}
    if(!(uf-r>-.002)){uf=-Infinity;for(let i=0;i<m;i++){const o=i*4,v=P[o]*px+P[o+1]*py+P[o+2]*pz-P[o+3];if(v>uf){uf=v;kf=i;}}}
    const o=kf*4;nx=P[o];ny=P[o+1];nz=P[o+2];depth=r+gap-(nx*px+ny*py+nz*pz-P[o+3]);
   }
   if(!(depth>0))continue;
   p[J]+=nx*depth;p[J+1]+=ny*depth;p[J+2]+=nz*depth;b.touch[j]|=8;K.stats.solids++;
  }
 }
}
const KNEES=[LKN,RKN];
/* The solid's nearest point to (x, y, z), a point out of it, into CQ: projected onto each of its faces in turn, with
   what each took back given back on the next round (Dykstra's way), which ends on the nearest point itself and not
   merely on some point of the solid. A box's faces meet square and one round is exact; a car's glasshouse leans, and
   takes a few. */
const CQ=new Float64Array(3),CI=new Float64Array(24);
function nearest(S     ,x        ,y        ,z        ){
 const P=S.P,m=S.m;CI.fill(0,0,m*3);
 for(let it=0;it<12;it++){
  let moved=0;
  for(let i=0;i<m;i++){
   const o=i*4,c=i*3,yx=x+CI[c],yy=y+CI[c+1],yz=z+CI[c+2],v=P[o]*yx+P[o+1]*yy+P[o+2]*yz-P[o+3];
   let qx=yx,qy=yy,qz=yz;if(v>0){qx-=v*P[o];qy-=v*P[o+1];qz-=v*P[o+2];}
   CI[c]=yx-qx;CI[c+1]=yy-qy;CI[c+2]=yz-qz;
   const ex=qx-x,ey=qy-y,ez=qz-z;moved+=ex*ex+ey*ey+ez*ez;x=qx;y=qy;z=qz;
  }
  if(moved<1e-12)break;
 }
 CQ[0]=x;CQ[1]=y;CQ[2]=z;
}
/* A solid from a box of the world ({x, y, hw, hd, c, s, z0, z1}, as boxes() reads one), into S (made if null): its six
   planes and its ball. */
function boxSolid(S     ,B     ){
 const o=S||{P:null,m:0,x:0,y:0,z:0,R:0};
 const P=o.P&&o.P.length>=24?o.P:(o.P=new Float64Array(32)),c=B.c,s=B.s,X=c*B.x+s*B.y,Y=-s*B.x+c*B.y;
 const put=(i        ,nx        ,ny        ,nz        ,d        )=>{P[i*4]=nx;P[i*4+1]=ny;P[i*4+2]=nz;P[i*4+3]=d;};
 put(0,c,s,0,X+B.hw);put(1,-c,-s,0,B.hw-X);put(2,-s,c,0,Y+B.hd);put(3,s,-c,0,B.hd-Y);put(4,0,0,1,B.z1);put(5,0,0,-1,-B.z0);
 o.m=6;o.x=B.x;o.y=B.y;o.z=(B.z0+B.z1)*.5;o.R=sqrt(B.hw*B.hw+B.hd*B.hd+.25*(B.z1-B.z0)*(B.z1-B.z0));
 return o;
}
/* How far point (x, y, z) is out of solid S (m; negative inside), by the planes as solids() reads them. */
function solidOut(S     ,x        ,y        ,z        ){
 const P=S.P;let g=-Infinity;
 for(let i=0;i<S.m;i++){const o=i*4,v=P[o]*x+P[o+1]*y+P[o+2]*z-P[o+3];if(v>g)g=v;}
 return g;
}

/* ---- a hand that holds ------------------------------------------------------------------------------------------- */
/* pin: {a, i: body a's joint; b, j, k, s: a point s of the way from joint j to joint k of body b (b null: x, y, z, a place
   in the world); d: how far from that point the joint is kept (the two surfaces touching); within: true, it may be nearer
   than d but no further; stiff: the share of what is wrong put right each time round (1 without it); off: true, passed over.
   Written each step: gap (m, how far it still is from where it should be) and f (N, the force it took). */
function pinGap(P     ){
 const a=P.a,pa=a.p,I=P.i*3,b=P.b;let qx,qy,qz;
 if(b){const J=P.j*3,Kk=(P.k==null?P.j:P.k)*3,s=P.k==null||P.k===P.j?0:P.s||0,pb=b.p;
  qx=pb[J]+(pb[Kk]-pb[J])*s;qy=pb[J+1]+(pb[Kk+1]-pb[J+1])*s;qz=pb[J+2]+(pb[Kk+2]-pb[J+2])*s;}
 else{qx=P.x;qy=P.y;qz=P.z;}
 const dx=pa[I]-qx,dy=pa[I+1]-qy,dz=pa[I+2]-qz;
 return sqrt(dx*dx+dy*dy+dz*dz)-(P.d||0);
}
function pin(P     ,h     ){
 const a=P.a,pa=a.p,I=P.i*3,wa=a.asleep?0:a.w[P.i];
 let qx,qy,qz,wj=0,wk=0,kj=1,kk=0,J=0,Kk=0;const b=P.b;
 if(b){
  J=P.j*3;Kk=(P.k==null?P.j:P.k)*3;const s=P.k==null||P.k===P.j?0:P.s||0,pb=b.p;
  kj=1-s;kk=s;qx=pb[J]*kj+pb[Kk]*kk;qy=pb[J+1]*kj+pb[Kk+1]*kk;qz=pb[J+2]*kj+pb[Kk+2]*kk;
  wj=b.asleep?0:b.w[P.j];wk=kk>0?(b.asleep?0:b.w[P.k]):0;
 }else{qx=P.x;qy=P.y;qz=P.z;}
 let dx=pa[I]-qx,dy=pa[I+1]-qy,dz=pa[I+2]-qz;const d=sqrt(dx*dx+dy*dy+dz*dz),want=P.d||0;
 const C=d-want;if(abs(C)<1e-7||(P.within&&C<0))return;
 const ws=wa+wj*kj*kj+wk*kk*kk;if(ws<=0)return;
 if(d<1e-7){dx=0;dy=0;dz=1;}else{dx/=d;dy/=d;dz/=d;}
 let l=C/ws*(P.stiff>0?P.stiff:1);
 /* a hold has a strength (max, N: what the hand's grip can take): pulled harder than that it gives, and the gap that
    is left is the hand being dragged along what it held. Without it a hand on a sleeve was a bolt: a falling man hung
    from two walkers' hands at 4,800 N and was lifted by his own arm drawing in. A force F moves two free points apart
    by F h2 (1/ma + 1/mb) in one small step, so the most this may put right is max h2 over the summed mass (l is that
    in kg m). over: how many small steps of this battle step it was at its limit. */
 if(P.max>0){const lm=P.max*h*h;if(l>lm){l=lm;P.over=(P.over||0)+1;}else if(l<-lm){l=-lm;P.over=(P.over||0)+1;}}
 pa[I]-=dx*l*wa;pa[I+1]-=dy*l*wa;pa[I+2]-=dz*l*wa;
 if(b){const pb=b.p;let m=l*wj*kj;pb[J]+=dx*m;pb[J+1]+=dy*m;pb[J+2]+=dz*m;
  if(kk>0){m=l*wk*kk;pb[Kk]+=dx*m;pb[Kk+1]+=dy*m;pb[Kk+2]+=dz*m;}
  if(a.asleep&&abs(C)>K.wake)wake(a);if(b.asleep&&abs(C)>K.wake)wake(b);}
 P.acc=(P.acc||0)+abs(l)/(h*h);
}

/* ---- the end of a small step -------------------------------------------------------------------------------------- */
function finishHeld(b     ,h     ){
 const p=b.p,Tt=b.Tt,D=b.D,Dp=b.Dp,V=b.V;let far=0;
 for(let j=0;j<N3;j++){
  const d=p[j]-Tt[j];
  if(d===0&&Dp[j]===0){D[j]=0;V[j]=0;continue;}         // nothing moved it: it is the plan, to the bit
  const v=(d-Dp[j])/h;
  /* an offset that has all but gone is gone, so a body left alone comes back to the plan exactly */
  if(d<1e-7&&d>-1e-7&&v<1e-4&&v>-1e-4){D[j]=0;V[j]=0;continue;}
  D[j]=d;V[j]=v;const a=d<0?-d:d;if(a>far)far=a;
 }
 b.moved=far;
}
function finishFree(b     ,h     ){
 const p=b.p,v=b.v,x0=b.x0,m=b.m;
 for(let j=0;j<P3;j++)v[j]=(p[j]-x0[j])/h;
 /* what moves inside him is damped; what he does as one body (his fall, his turning over) is left alone. The one-body
    part: his centre's velocity and the spin w that has his angular momentum, L = I w (Mueller et al. 2007, 3.5). */
 let M=0,cx=0,cy=0,cz=0,vx=0,vy=0,vz=0,tone=0;
 for(let i=0;i<NP;i++){const o=i*3,mi=m[i];M+=mi;cx+=mi*p[o];cy+=mi*p[o+1];cz+=mi*p[o+2];vx+=mi*v[o];vy+=mi*v[o+1];vz+=mi*v[o+2];tone+=mi*b.sk[i];}
 cx/=M;cy/=M;cz/=M;vx/=M;vy/=M;vz/=M;tone/=M;
 let lx=0,ly=0,lz=0,ixx=0,iyy=0,izz=0,ixy=0,ixz=0,iyz=0;
 for(let i=0;i<NP;i++){const o=i*3,mi=m[i],rx=p[o]-cx,ry=p[o+1]-cy,rz=p[o+2]-cz,ux=v[o]-vx,uy=v[o+1]-vy,uz=v[o+2]-vz;
  lx+=mi*(ry*uz-rz*uy);ly+=mi*(rz*ux-rx*uz);lz+=mi*(rx*uy-ry*ux);
  ixx+=mi*(ry*ry+rz*rz);iyy+=mi*(rx*rx+rz*rz);izz+=mi*(rx*rx+ry*ry);ixy-=mi*rx*ry;ixz-=mi*rx*rz;iyz-=mi*ry*rz;}
 /* w = I^-1 L, I symmetric */
 const c00=iyy*izz-iyz*iyz,c01=ixz*iyz-ixy*izz,c02=ixy*iyz-ixz*iyy,det=ixx*c00+ixy*c01+ixz*c02;
 let wx=0,wy=0,wz=0;
 if(abs(det)>1e-12){const c11=ixx*izz-ixz*ixz,c12=ixy*ixz-ixx*iyz,c22=ixx*iyy-ixy*ixy;
  wx=(c00*lx+c01*ly+c02*lz)/det;wy=(c01*lx+c11*ly+c12*lz)/det;wz=(c02*lx+c12*ly+c22*lz)/det;}
 const kd=Math.min(1,(K.slackDamp+K.toneDamp*Math.min(1,tone))*h);
 let fast=0;
 for(let i=0;i<NP;i++){const o=i*3,rx=p[o]-cx,ry=p[o+1]-cy,rz=p[o+2]-cz;
  v[o]+=kd*(vx+wy*rz-wz*ry-v[o]);v[o+1]+=kd*(vy+wz*rx-wx*rz-v[o+1]);v[o+2]+=kd*(vz+wx*ry-wy*rx-v[o+2]);
  const s=v[o]*v[o]+v[o+1]*v[o+1]+v[o+2]*v[o+2];if(s>fast)fast=s;}
 if(fast>b.fast)b.fast=fast;
}

/* ---- the step ------------------------------------------------------------------------------------------------------ */
const FLAT={ground:()=>0,boxes:null       };
/* list: the bodies (mode 1 held, 2 free; 0 is passed over), in an order that is the same every time. pins: the hands
   that hold. world: {ground(x, y) -> z, boxes(x, y, r) -> the boxes within r, or none}. dt: the battle's step, s. */
function step(list       ,pins            ,world     ,dt        ){
 const W=world||FLAT,n=Math.max(1,Math.round(dt/K.h)),h=dt/n,st=K.stats;
 st.steps++;
 PA.length=PB.length=PE.length=0;STAMP++;
 const live       =[],less=K.part*dt;
 for(const b of list){
  if(!b.mode)continue;
  b.dt=dt;b.lands.length=0;b.push[0]=b.push[1]=b.push[2]=0;b.touch.fill(0);b.fast=0;b.gn=(b.gn+1)%K.groundEvery;
  ball(b);
  if(b.mode===2&&W.boxes&&!b.asleep)b.near=W.boxes(b.cx,b.cy,b.rad);else if(b.mode!==2)b.near=null;
  if(b.mode===2){
   if(!b.eased){b.eased=true;for(let i=0;i<NP;i++)b.under[i]=Math.max(0,W.ground(b.p[i*3],b.p[i*3+1])+b.rj[i]-b.p[i*3+2]);}
   else if(!b.asleep){
    for(let i=0;i<NP;i++)if(b.under[i]>0)b.under[i]=Math.max(0,b.under[i]-less);
    for(let k=0;k<SELF.length;k++)if(b.own[k]>0)b.own[k]=Math.max(0,b.own[k]-less);
   }
  }else b.sup.fill(0);
  live.push(b);
 }
 st.bodies+=live.length;
 for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++){
  const a=live[i],b=live[j];if(a.asleep&&b.asleep)continue;
  const dx=a.cx-b.cx,dy=a.cy-b.cy,dz=a.cz-b.cz,r=a.rad+b.rad;
  if(dx*dx+dy*dy+dz*dz>=r*r)continue;
  const key=a.id+'|'+b.id;let e=EASE.get(key);
  if(!e){e={al:Math.max(0,inside(a,b)+K.gap),at:STAMP};EASE.set(key,e);}
  else{e.al=Math.max(0,e.al-less);e.at=STAMP;}
  PA.push(a);PB.push(b);PE.push(e.al);
 }
 if(EASE.size)for(const [k,e] of EASE)if(e.at!==STAMP)EASE.delete(k);
 if(pins)for(const P of pins){P.acc=0;P.over=0;}
 for(let s=1;s<=n;s++){
  const tau=s/n;
  for(const b of live){if(b.asleep)continue;if(b.mode===1)predictHeld(b,h,tau);else{predictFree(b,h);muscles(b,h);}}
  for(let it=0;it<K.iters;it++){
   for(const b of live){if(b.asleep)continue;if(b.mode===1)bonesHeld(b);else bonesFree(b,h);}
   if(PA.length){PASS++;for(let k=0;k<PA.length;k++){const a=PA[k],c=PB[k];if(a.pst!==PASS){parts(a);a.pst=PASS;}if(c.pst!==PASS){parts(c);c.pst=PASS;}}}
   for(let k=0;k<PA.length;k++)between(PA[k],PB[k],PE[k]);
   for(const b of live)if(!b.asleep&&b.mode===2){parts(b);b.pst=-1;self(b);boxes(b);}
   /* (Over the top 7.394) a held body among the solid things its owner gave it */
   for(const b of live)if(!b.asleep&&b.mode===1&&b.solids)solids(b);
   /* a hand that holds is put on its hold after everything that might move it, and the ground has the last word */
   if(pins)for(const P of pins)if(!P.off&&P.a.mode&&(!P.b||P.b.mode))pin(P,h);
   for(const b of live)if(!b.asleep)floor(b,W,it===0,h,s===1&&b.gn===0);
  }
  for(const b of live){if(b.asleep)continue;if(b.mode===1)finishHeld(b,h);else finishFree(b,h);}
 }
 if(pins)for(const P of pins){P.f=(P.acc||0)/n;P.over=(P.over||0)/n;if(!P.off&&P.a.mode&&(!P.b||P.b.mode))P.gap=pinGap(P);}
 /* what bore an effort is said again each step, or not at all (react, above) */
 for(const b of live)if(b.bears){b.bears=false;b.bear.fill(0);}
 for(const b of live){
  if(b.mode!==2||b.asleep)continue;
  let bad=false;for(let j=0;j<P3;j++)if(!(b.p[j]===b.p[j])||!(b.v[j]===b.v[j])){bad=true;break;}
  if(bad){st.nan++;for(let j=0;j<P3;j++){b.p[j]=b.x0[j]===b.x0[j]?b.x0[j]:0;b.v[j]=0;}b.asleep=true;continue;}
  /* a range that the pose he was handed lay outside closes behind him as he comes back inside it, and draws him
     back a little of its own (K.recoil: stretched tissue) */
  for(let k=B_SOFT;k<NB;k++){
   const lo=b.lo[k],hi=b.hi[k],ml=b.mlo[k],mh=b.mhi[k];if(lo>=ml&&hi<=mh)continue;
   const d=dist(b.p,BONE[k][0],BONE[k][1]);
   if(lo<ml)b.lo[k]=Math.min(ml,Math.max(lo+K.recoil*dt,d));
   if(hi>mh)b.hi[k]=Math.max(mh,Math.min(hi-K.recoil*dt,d));
  }
  if(b.noSleep){b.still=0;continue;}
  if(b.fast<K.stillV*K.stillV){b.still+=dt;if(b.still>=K.stillFor){b.asleep=true;b.v.fill(0);}}else b.still=0;
 }
}

/* ---- small things the battle and the tests ask ------------------------------------------------------------------- */
/* his centre of mass, and its velocity */
function centre(b     ,out      ){
 const p=b.p,m=b.m,free=b.mode===2,n=free?NP:NJ,v=free?b.v:null;let M=0,x=0,y=0,z=0,vx=0,vy=0,vz=0;
 for(let i=0;i<n;i++){const o=i*3,mi=i===PEL&&!free?m[PEL]+m[BEL]:i===CHE&&!free?m[CHE]+m[STN]:m[i];M+=mi;x+=mi*p[o];y+=mi*p[o+1];z+=mi*p[o+2];if(v){vx+=mi*v[o];vy+=mi*v[o+1];vz+=mi*v[o+2];}}
 const o=out||{};o.x=x/M;o.y=y/M;o.z=z/M;o.vx=vx/M;o.vy=vy/M;o.vz=vz/M;return o;
}
/* how far a part of one body is inside a part of another (m; the deepest, 0 when clear), and which parts */
function inside(a     ,b     ,out      ){
 let worst=0,wa=-1,wb=-1;
 for(let ca=0;ca<NC;ca++)for(let cb=0;cb<NC;cb++){const d=deep(a,ca,b,cb)-K.gap;if(d>worst){worst=d;wa=ca;wb=cb;}}
 if(out){out.depth=worst;out.a=wa<0?null:CN[wa];out.b=wb<0?null:CN[wb];}
 return worst;
}
/* and of a body in itself */
function insideSelf(b     ,out      ){
 let worst=0,wk=-1;
 for(let k=0;k<SELF.length;k++){const d=deep(b,SELF[k][0],b,SELF[k][1])-K.gap;if(d>worst){worst=d;wk=k;}}
 if(out){out.depth=worst;out.a=wk<0?null:CN[SELF[wk][0]];out.b=wk<0?null:CN[SELF[wk][1]];}
 return worst;
}
/* the point of a body's surface a hand would hold: s of the way along part c, and that part's radius there */
function partAt(b     ,c     ,s     ,out      ){
 const p=b.p,A=CAP[c][0]*3,B=CAP[c][1]*3,o=out||{};
 o.x=p[A]+(p[B]-p[A])*s;o.y=p[A+1]+(p[B+1]-p[A+1])*s;o.z=p[A+2]+(p[B+2]-p[A+2])*s;o.r=b.cr[c*2]+(b.cr[c*2+1]-b.cr[c*2])*s;
 o.j=CAP[c][0];o.k=CAP[c][1];
 return o;
}
/* how far a knee lies ahead of the line from its hip to its ankle (m; negative is a knee bent backwards) */
function kneeAhead(b     ,left     ){
 const p=b.p,hip=left?LHI:RHI,kn=left?LKN:RKN,an=left?LAN:RAN,H=hip*3,Kn=kn*3,A=an*3;
 let ax=p[A]-p[H],ay=p[A+1]-p[H+1],az=p[A+2]-p[H+2];const la=sqrt(ax*ax+ay*ay+az*az)||1;ax/=la;ay/=la;az/=la;
 const rx=p[RHI*3]-p[LHI*3],ry=p[RHI*3+1]-p[LHI*3+1],rz=p[RHI*3+2]-p[LHI*3+2];
 let nx=ay*rz-az*ry,ny=az*rx-ax*rz,nz=ax*ry-ay*rx;const ln=sqrt(nx*nx+ny*ny+nz*nz)||1;nx/=ln;ny/=ln;nz/=ln;
 return (p[Kn]-p[H])*nx+(p[Kn+1]-p[H+1])*ny+(p[Kn+2]-p[H+2])*nz;
}

root.CinderFlesh={version:1,K,JN,NJ,NP,BONE,CAP,CN,SELF,MF,make,size,plan,hold,take,release,shape,measure,inner,impulse,wake,step,centre,inside,insideSelf,
 partAt,kneeAhead,segNear,frame,boxSolid,solidOut,nearest,CQ,
 parts:{C_ABD,C_THO,C_SHO,C_HIP,C_NCK,C_HEAD,C_LUP,C_LFO,C_RUP,C_RFO,C_LTH,C_LSK,C_RTH,C_RSK},
 joints:{PEL,CHE,NEC,HEA,LSH,LEL,LWR,RSH,REL,RWR,LHI,LKN,LAN,RHI,RKN,RAN,BEL,STN}};
if(typeof module!=='undefined'&&module.exports)module.exports=root.CinderFlesh;
})(typeof globalThis!=='undefined'?globalThis:this);
