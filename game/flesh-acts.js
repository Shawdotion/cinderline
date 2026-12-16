/* GENERATED from src/flesh-acts.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Flesh and bone: WHAT A MAN ON THE GROUND DOES. A man off his feet in a fight is not only lying: with something on him
   or over him he fights from where he is. He covers his face and throat; he keeps it off with his feet and shins (a
   guard) or with his arms against it (a frame); he takes hold of a wrist; he strikes short from where he lies; he kicks;
   he heaves his hips to throw off what sits on him (a buck); he rolls; he drags himself away on his back or his elbows.
   Whoever decides for him (grapple.ts, wrestle.ts, through flesh-men.ts P.fleshAct) says which, at what and how hard;
   this file is how his body does it. Like flesh.ts and flesh-moves.ts it has no battle in it, runs the same in the page,
   in a worker and under node, and uses only + - * / and square roots.

   NOTHING IS PLACED. Each act is said in the two terms the body already has for what a man does (flesh-moves.ts):
     a SHAPE he means to be in, laid along his own bones and held with the tone his strength allows, each part of it
       moving towards what he wants no faster than that limb can be swung, so that what is in the way (the ground,
       the other body, his own weight) is pushed with what the limb has and no more;
     an EFFORT against what bears him (b.goal, b.gk, b.ga), only while a hand, an elbow, a foot, a knee or his back is
       on the ground, and only as hard as those can push.
   So a hand that frames presses with what his arm has and gives way when more comes on it; a guard turns on his back as
   fast as his shoulders and heels turn him; a buck lifts what lies on him with his legs' and hips' push against its
   weight, through the solver's own contact; a blow meets what it meets at the speed his arm got it to, and what it
   carries is the arm's own momentum. His strength and the speed of each limb are the body's own figures (flesh-moves.ts
   K: an arm holds 0.7 of his weight at the hand, a leg 1.2; a hand is swung from thigh to shoulder in 0.28 s), scaled
   by his strength (o.strength), by what a hurt limb has left (o.cap) and by how much of it he puts in (act.power). What
   he knows to do (skill) is the caller's: it chooses the act. Every act is made from the pose he is in, so one act
   follows another, and getting up (flesh-moves.ts rise) follows any of them, without a jump.

   What each act is, in order of the limbs:
     cover     chin down onto his chest, forearms across his face and throat (face down: hands over the back of his
               head and neck), knees drawn up to his belly. What the untrained do.
     guard     on his back, his knees up and his feet and shins towards it (at its hips if it stands, folded between
               if it is over him), hands up by his face; he turns on his back to keep his feet to it as it goes round
               him, putting a foot down to turn on when it has got far round. Off his back, he rolls onto it first.
     frame     a hand (or both) against the point he is given, the arm braced: the heel of the hand on it, or, when it
               is too close for the arm, the forearm across it.
     seize     a hand reaches for the point (a wrist) at a reach's speed and stays on it; the battle makes the grip.
     strike    the fist is drawn back by his chin and driven at the point with the arm alone: no legs or hips under it.
               It meets what it meets, comes back and goes again while the act holds.
     kick      the knee is drawn up to his chest and the heel driven at the point along the line from his hip.
     buck      heels set by his seat, then his hips driven up and over to the side of dir (a bridge), and down again.
               Face down: knees under him and up off his hands and knees.
     roll      over onto his side and on, towards dir: the far arm and knee go across, the near arm up past his head,
               his head leads, he turns over the shoulder and hip on that side; he goes on rolling while the act holds.
     scramble  away along dir without getting up: turned so his head leads, on his back he sets his heels and hands and
               drives his seat off them; face down he pulls himself along on his elbows and knees, a side at a time.

   Sources (PubMed): Walilko, Viano and Bir 2005, Br J Sports Med 39:710 (doi 10.1136/bjsm.2004.014126: Olympic boxers'
   straight punch, 9.14 m/s at the hand and an effective mass of 2.9 kg, with the legs and trunk behind it); Hallett,
   Shahani and Young 1975, J Neurol Neurosurg Psychiatry 38:1154 (a fast movement's three bursts: the muscle that would
   brake the limb is silent while it is driven); Richter, VanSant and Newton 1989, Phys Ther 69:63
   (doi 10.1093/ptj/69.1.63: adults rolling from their backs: the head and an arm reaching across lead, a leg lifts
   over); Ma et al. 2017, Sensors 17:692 (doi 10.3390/s17040692: adults crawling on hands and knees at 1 to 2.5 km/h);
   Vagner et al. 2023, Sports 11:141 (doi 10.3390/sports11080141: front kicks, forceful rather than fast). EST marks a
   reasoned guess. */
(function(root     ){
'use strict';
if(root.CinderFleshActs&&root.CinderFleshActs.version)return;
if(typeof require==='function'&&typeof module==='object'){
 if(!root.CinderFlesh){try{require('./flesh.js');}catch(e){}}
 if(!root.CinderFleshMoves){try{require('./flesh-moves.js');}catch(e){}}
}
const FL=root.CinderFlesh,MV=root.CinderFleshMoves;if(!FL||!MV||!MV.K)return;
const MK=MV.K,sqrt=Math.sqrt,abs=Math.abs,sq=(x     )=>x*x;
const NJ=16,JJ=FL.joints,CC=FL.parts,CAPS=FL.CAP;
const PEL=JJ.PEL,CHE=JJ.CHE,NEC=JJ.NEC,HEA=JJ.HEA,LSH=JJ.LSH,LEL=JJ.LEL,LWR=JJ.LWR,RSH=JJ.RSH,REL=JJ.REL,RWR=JJ.RWR,
 LHI=JJ.LHI,LKN=JJ.LKN,LAN=JJ.LAN,RHI=JJ.RHI,RKN=JJ.RKN,RAN=JJ.RAN,BEL=JJ.BEL;
/* the eleven directions flesh-moves.ts commands: his chest's up and right (in his hips' frame), his head, each upper
   arm and forearm (in his chest's frame), each thigh and shin (in his hips' frame) */
const ND=11,D3=33,TU=0,TR=1,HD=2,LU=3,LF=4,RU=5,RF=6,LT=7,LS=8,RT=9,RS=10;

const K     ={
 /* turning where he lies */
 pivotW:2.5,       // rad/s: how fast a man turns on his back to keep his feet to one who goes round him. EST: a quarter
                   //   turn in about 0.6 s, his shoulders and heels walking him round (a fighter re-squaring his guard)
 pivotIn:.25,      // rad: within this of the way he wants to lie, he does not turn. EST
 post:.6,          // rad: further round than this, a guard puts the foot on that side down to turn on. EST
 /* a blow and a kick are thrown, not reached: the limb is driven as fast as its muscles take it, and nothing in him
    brakes it until it is spent (Hallett et al. 1975). The swing of the arm alone, without legs or hips: EST from a
    straight punch's 9.1 m/s with the whole body behind it (Walilko et al. 2005), of which the legs and trunk give about
    a third; the fist comes to some 5 to 6 m/s, at up to 18 rad/s of forearm and upper arm */
 strikeAcc:350,strikeVel:18,   // rad/s2, rad/s
 kickAcc:160,kickVel:13,       // rad/s2, rad/s. EST: a thigh and shin driven straight from the chest, a heel at 5 to 7 m/s
 through:.10,      // m: a blow is aimed this far past the point it goes for
 chamber:.06,      // m: drawn back to within this of its place, the blow goes again
 spent:.96,        // of the limb's length: out this far and nothing met, the blow is spent and comes back
 stall:.4,         // m/s: a blow under way that has slowed below this towards its point has been stopped
 fistBy:[.14,.11,.30],   // m, his chest's frame (forward, out, up his spine): a fist drawn back by his chin
 kneeIn:.24,       // m: a kick drawn back: his heel this far from his hip, his knee to his chest
 /* the buck */
 bridge:.24,       // m: how high a bridge lifts his hips off his heels and shoulders. EST: a shin's length less the
                   //   pelvis's own height off the ground, a little short of a full bridge
 heaveV:1.6,       // m/s: the most his hips rise at, whatever his legs' power. EST
 heelIn:.40,       // m: his heels are set this far from his hips towards his feet, for a bridge or a scramble. EST
 heelOut:.13,      // m: and this far either side of his middle. EST
 set:.08,          // m: a heel within this of its place, and on the ground, is set
 /* moving along the ground */
 scootV:.7,        // m/s: his seat driven off his heels and hands. EST: a stroke of about 0.3 m (heels by the seat to
                   //   legs out) in under half a second; with the heels' return, some 0.35 m/s on average
 crawlV:.55,       // m/s: pulled along on an elbow and knee. EST: slower than crawling on hands and knees, which adults
                   //   do at 0.28 to 0.69 m/s (Ma et al. 2017), a stroke of about 0.25 m
 reachOut:.80,     // of a leg's length: a foot further than this from its hip, his heels are set again
 elbowFwd:.26,     // m: on his front, an elbow is put down this far ahead of its shoulder. EST
 /* what he reaches with */
 hand:.035,        // m, half a hand's thickness on what it holds or presses (flesh-men.ts FM.hand)
 touch:.012,       // m: a hand, a forearm or a heel this near the other's part is on it (the solver keeps 3 mm between)
 near:.12,         // m: a heel or a hand within this of where it is going is there
 stats:{calls:0,acts:0,blows:0,landed:0,pivots:0}
};

/* ---- the body's own muscles: copied from flesh-moves.ts (frameOf, dirOf, senseOf, sense, build, slew, within, toneOf,
   drive, aim, twoBone, rates, hold, armAt, legAt, aimW, quatOf, frameTo, want, block, onG, handDown), which keeps them
   to itself. They are the same arithmetic; drive() here also takes, for each direction, how much his muscles resist
   their own speed (DMP: 1 as there, 0 for a limb that is thrown). One body, one way of moving it: when flesh-moves.ts
   hands these out, this file should take them from there. ------------------------------------------------------------ */
const MP=new Float64Array(9),MC=new Float64Array(9);
const A=new Float64Array(D3),G=new Float64Array(D3),E=new Float64Array(D3);
const SH=new Float64Array(48),TN=new Float64Array(NJ);
const ACC=new Float64Array(ND),VEL=new Float64Array(ND),FOR=new Float64Array(ND),SK=new Float64Array(ND),DMP=new Float64Array(ND);
const HL=new Float64Array(6),SL=new Float64Array(6);
const ONE={lArm:1,rArm:1,lLeg:1,rLeg:1};
let TRUNK=.2;
function frameOf(p     ,lo     ,hi     ,l     ,r     ,M     ){
 let ux=p[hi*3]-p[lo*3],uy=p[hi*3+1]-p[lo*3+1],uz=p[hi*3+2]-p[lo*3+2];
 let n=sqrt(ux*ux+uy*uy+uz*uz);if(n<1e-6)return false;ux/=n;uy/=n;uz/=n;
 let rx=p[r*3]-p[l*3],ry=p[r*3+1]-p[l*3+1],rz=p[r*3+2]-p[l*3+2];
 const d=rx*ux+ry*uy+rz*uz;rx-=d*ux;ry-=d*uy;rz-=d*uz;
 n=sqrt(rx*rx+ry*ry+rz*rz);if(n<1e-6)return false;rx/=n;ry/=n;rz/=n;
 M[0]=ry*uz-rz*uy;M[1]=rz*ux-rx*uz;M[2]=rx*uy-ry*ux;M[3]=rx;M[4]=ry;M[5]=rz;M[6]=ux;M[7]=uy;M[8]=uz;
 return true;
}
function dirOf(p     ,a     ,c     ,M     ,i     ,D     ){
 let x=p[c*3]-p[a*3],y=p[c*3+1]-p[a*3+1],z=p[c*3+2]-p[a*3+2];const n=sqrt(x*x+y*y+z*z);
 if(n<1e-9)return;x/=n;y/=n;z/=n;
 const o=i*3;D[o]=x*M[0]+y*M[1]+z*M[2];D[o+1]=x*M[3]+y*M[4]+z*M[5];D[o+2]=x*M[6]+y*M[7]+z*M[8];
}
function senseOf(p     ,Mp     ,Mc     ,D     ,H     ,S     ){
 frameOf(p,PEL,CHE,LHI,RHI,Mp);frameOf(p,CHE,NEC,LSH,RSH,Mc);
 D[0]=Mc[6]*Mp[0]+Mc[7]*Mp[1]+Mc[8]*Mp[2];D[1]=Mc[6]*Mp[3]+Mc[7]*Mp[4]+Mc[8]*Mp[5];D[2]=Mc[6]*Mp[6]+Mc[7]*Mp[7]+Mc[8]*Mp[8];
 D[3]=Mc[3]*Mp[0]+Mc[4]*Mp[1]+Mc[5]*Mp[2];D[4]=Mc[3]*Mp[3]+Mc[4]*Mp[4]+Mc[5]*Mp[5];D[5]=Mc[3]*Mp[6]+Mc[4]*Mp[7]+Mc[5]*Mp[8];
 dirOf(p,NEC,HEA,Mc,HD,D);dirOf(p,LSH,LEL,Mc,LU,D);dirOf(p,LEL,LWR,Mc,LF,D);dirOf(p,RSH,REL,Mc,RU,D);dirOf(p,REL,RWR,Mc,RF,D);
 dirOf(p,LHI,LKN,Mp,LT,D);dirOf(p,LKN,LAN,Mp,LS,D);dirOf(p,RHI,RKN,Mp,RT,D);dirOf(p,RKN,RAN,Mp,RS,D);
 for(let k=0;k<2;k++){
  const h=(k?RHI:LHI)*3,s=(k?RSH:LSH)*3,o=k*3;
  let x=p[h]-p[PEL*3],y=p[h+1]-p[PEL*3+1],z=p[h+2]-p[PEL*3+2];
  H[o]=x*Mp[0]+y*Mp[1]+z*Mp[2];H[o+1]=x*Mp[3]+y*Mp[4]+z*Mp[5];H[o+2]=x*Mp[6]+y*Mp[7]+z*Mp[8];
  x=p[s]-p[CHE*3];y=p[s+1]-p[CHE*3+1];z=p[s+2]-p[CHE*3+2];
  S[o]=x*Mc[0]+y*Mc[1]+z*Mc[2];S[o+1]=x*Mc[3]+y*Mc[4]+z*Mc[5];S[o+2]=x*Mc[6]+y*Mc[7]+z*Mc[8];
 }
}
function sense(b     ){senseOf(b.p,MP,MC,A,HL,SL);}
function build(b     ,e     ){
 const L=b.L,s=SH,a=L[0];
 s[0]=s[1]=s[2]=0;s[CHE*3]=0;s[CHE*3+1]=0;s[CHE*3+2]=a;
 s[LHI*3]=HL[0];s[LHI*3+1]=HL[1];s[LHI*3+2]=HL[2];s[RHI*3]=HL[3];s[RHI*3+1]=HL[4];s[RHI*3+2]=HL[5];
 const ux=e[0],uy=e[1],uz=e[2];let rx=e[3],ry=e[4],rz=e[5];
 const d=rx*ux+ry*uy+rz*uz;rx-=d*ux;ry-=d*uy;rz-=d*uz;const n=sqrt(rx*rx+ry*ry+rz*rz)||1;rx/=n;ry/=n;rz/=n;
 const fx=ry*uz-rz*uy,fy=rz*ux-rx*uz,fz=rx*uy-ry*ux;
 const put=(j     ,from     ,l     ,x     ,y     ,z     )=>{const o=j*3,q=from*3;
  s[o]=s[q]+l*(x*fx+y*rx+z*ux);s[o+1]=s[q+1]+l*(x*fy+y*ry+z*uy);s[o+2]=s[q+2]+l*(x*fz+y*rz+z*uz);};
 put(NEC,CHE,L[1],0,0,1);put(LSH,CHE,1,SL[0],SL[1],SL[2]);put(RSH,CHE,1,SL[3],SL[4],SL[5]);
 put(HEA,NEC,L[2],e[HD*3],e[HD*3+1],e[HD*3+2]);
 put(LEL,LSH,L[5],e[LU*3],e[LU*3+1],e[LU*3+2]);put(LWR,LEL,L[6],e[LF*3],e[LF*3+1],e[LF*3+2]);
 put(REL,RSH,L[7],e[RU*3],e[RU*3+1],e[RU*3+2]);put(RWR,REL,L[8],e[RF*3],e[RF*3+1],e[RF*3+2]);
 const leg=(j     ,from     ,l     ,i     )=>{const o=j*3,q=from*3;s[o]=s[q]+l*e[i*3];s[o+1]=s[q+1]+l*e[i*3+1];s[o+2]=s[q+2]+l*e[i*3+2];};
 leg(LKN,LHI,L[11],LT);leg(LAN,LKN,L[12],LS);leg(RKN,RHI,L[13],RT);leg(RAN,RKN,L[14],RS);
}
function slew(c     ,w     ,g     ,i     ,acc     ,vmax     ,dt     ){
 const o=i*3;let dx=c[o],dy=c[o+1],dz=c[o+2];
 let ex=g[o]-dx,ey=g[o+1]-dy,ez=g[o+2]-dz;const ch=sqrt(ex*ex+ey*ey+ez*ez);
 const dp=ex*dx+ey*dy+ez*dz;ex-=dp*dx;ey-=dp*dy;ez-=dp*dz;
 let en=sqrt(ex*ex+ey*ey+ez*ez);
 if(en<1e-7&&ch>1){ex=dy-dz;ey=dz-dx;ez=dx-dy;const q=ex*dx+ey*dy+ez*dz;ex-=q*dx;ey-=q*dy;ez-=q*dz;en=sqrt(ex*ex+ey*ey+ez*ez);}
 const th=ch*(1+ch*ch*(1/24+ch*ch*(3/640)));
 let sx=0,sy=0,sz=0;
 if(en>1e-9&&th>1e-6){let s=sqrt(2*acc*th);if(s>vmax)s=vmax;if(s*dt>th)s=th/dt;const k=s/en;sx=ex*k;sy=ey*k;sz=ez*k;}
 let ax=sx-w[o],ay=sy-w[o+1],az=sz-w[o+2];const an=sqrt(ax*ax+ay*ay+az*az),am=acc*dt;
 if(an>am){const k=am/an;ax*=k;ay*=k;az*=k;}
 let wx=w[o]+ax,wy=w[o+1]+ay,wz=w[o+2]+az;
 dx+=wx*dt;dy+=wy*dt;dz+=wz*dt;const n=1/sqrt(dx*dx+dy*dy+dz*dz);dx*=n;dy*=n;dz*=n;
 const q=wx*dx+wy*dy+wz*dz;wx-=q*dx;wy-=q*dy;wz-=q*dz;
 c[o]=dx;c[o+1]=dy;c[o+2]=dz;w[o]=wx;w[o+1]=wy;w[o+2]=wz;
}
function within(v     ,a     ,i     ,cap     ){
 const o=i*3,ex=v[o]-a[o],ey=v[o+1]-a[o+1],ez=v[o+2]-a[o+2],ch=sqrt(ex*ex+ey*ey+ez*ez);
 if(ch<=cap)return false;
 const k=cap/ch,x=a[o]+ex*k,y=a[o+1]+ey*k,z=a[o+2]+ez*k,n=1/sqrt(x*x+y*y+z*z);
 v[o]=x*n;v[o+1]=y*n;v[o+2]=z*n;return true;
}
function toneOf(F     ,m     ,l     ){
 if(!(F>0))return 0;
 const t=F/(m*(FL.K.shape/FL.K.h)*l*MK.give);
 return t>MK.toneMax?MK.toneMax:t;
}
function drive(b     ,st     ,dt     ){
 const c=st.c,w=st.w,pa=st.a,m=b.m,L=b.L,w2=FL.K.shape/FL.K.h;
 SK[TU]=SK[TR]=TRUNK;
 SK[HD]=toneOf(FOR[HD],m[HEA],L[2]);
 SK[LU]=toneOf(FOR[LU],m[LEL]+m[LWR],L[5]);SK[LF]=toneOf(FOR[LF],m[LWR],L[6]);
 SK[RU]=toneOf(FOR[RU],m[REL]+m[RWR],L[7]);SK[RF]=toneOf(FOR[RF],m[RWR],L[8]);
 SK[LT]=toneOf(FOR[LT],m[LKN]+m[LAN],L[11]);SK[LS]=toneOf(FOR[LS],m[LAN],L[12]);
 SK[RT]=toneOf(FOR[RT],m[RKN]+m[RAN],L[13]);SK[RS]=toneOf(FOR[RS],m[RAN],L[14]);
 for(let i=0;i<ND;i++){
  const o=i*3,cap=i<2?MK.trunkGive:MK.give;
  if(!(SK[i]>0)){c[o]=A[o];c[o+1]=A[o+1];c[o+2]=A[o+2];w[o]=w[o+1]=w[o+2]=0;E[o]=A[o];E[o+1]=A[o+1];E[o+2]=A[o+2];continue;}
  slew(c,w,G,i,ACC[i],VEL[i],dt);
  if(within(c,A,i,cap)){w[o]*=.7;w[o+1]*=.7;w[o+2]*=.7;}
  const om=sqrt(w2*SK[i]),k=om*dt,f=k<.5?1:k<1.5?1.5-k:0,tau=f*2*MK.damp/om/dt*DMP[i];
  let x=c[o]-tau*(A[o]-pa[o]),y=c[o+1]-tau*(A[o+1]-pa[o+1]),z=c[o+2]-tau*(A[o+2]-pa[o+2]);
  const n=1/sqrt(x*x+y*y+z*z);E[o]=x*n;E[o+1]=y*n;E[o+2]=z*n;
  within(E,A,i,cap);
 }
 for(let j=0;j<D3;j++)pa[j]=A[j];
 build(b,E);
 const t=TRUNK;
 TN[PEL]=TN[CHE]=TN[NEC]=TN[LSH]=TN[RSH]=TN[LHI]=TN[RHI]=t;
 TN[HEA]=SK[HD];TN[LEL]=SK[LU];TN[LWR]=SK[LF];TN[REL]=SK[RU];TN[RWR]=SK[RF];TN[LKN]=SK[LT];TN[LAN]=SK[LS];TN[RKN]=SK[RT];TN[RAN]=SK[RS];
 FL.shape(b,SH,TN);
}
function aim(i     ,x     ,y     ,z     ){const n=sqrt(x*x+y*y+z*z)||1,o=i*3;G[o]=x/n;G[o+1]=y/n;G[o+2]=z/n;}
function twoBone(i     ,j     ,ax     ,ay     ,az     ,d     ,l1     ,l2     ,px     ,py     ,pz     ){
 const far=(l1+l2)*.999,near=abs(l1-l2)+.02;if(d>far)d=far;else if(d<near)d=near;
 let c1=(l1*l1+d*d-l2*l2)/(2*l1*d);if(c1>1)c1=1;else if(c1<-1)c1=-1;const s1=sqrt(1-c1*c1);
 const q=px*ax+py*ay+pz*az;px-=q*ax;py-=q*ay;pz-=q*az;let n=sqrt(px*px+py*py+pz*pz);
 if(n<1e-6){px=az;py=0;pz=-ax;n=sqrt(px*px+pz*pz);if(n<1e-6){px=0;py=1;pz=0;n=1;}}
 px/=n;py/=n;pz/=n;
 const ux=c1*ax+s1*px,uy=c1*ay+s1*py,uz=c1*az+s1*pz;
 G[i*3]=ux;G[i*3+1]=uy;G[i*3+2]=uz;
 aim(j,d*ax-l1*ux,d*ay-l1*uy,d*az-l1*uz);
}
/* every part swung at its own rate (one of the infected at its share of a man's) */
function rates(slow     ){
 ACC[TU]=ACC[TR]=MK.trunkAcc;VEL[TU]=VEL[TR]=MK.trunkVel;ACC[HD]=MK.headAcc;VEL[HD]=MK.headVel;
 for(let i=LU;i<=RF;i++){ACC[i]=MK.armAcc;VEL[i]=MK.armVel;}
 for(let i=LT;i<=RS;i++){ACC[i]=MK.legAcc;VEL[i]=MK.legVel;}
 if(slow!==1)for(let i=0;i<ND;i++){ACC[i]*=slow;VEL[i]*=slow;}
 DMP.fill(1);
}
function hold(neck     ,arm     ,leg     ,cap     ){
 FOR[HD]=neck;FOR[LU]=FOR[LF]=arm*cap.lArm;FOR[RU]=FOR[RF]=arm*cap.rArm;FOR[LT]=FOR[LS]=leg*cap.lLeg;FOR[RT]=FOR[RS]=leg*cap.rLeg;
}
function armAt(b     ,k     ,x     ,y     ,z     ,px     ,py     ,pz     ,reach      ){
 const p=b.p,s=(k?RSH:LSH)*3,L=b.L,l1=L[k?7:5],l2=L[k?8:6];
 let ax=x-p[s],ay=y-p[s+1],az=z-p[s+2];const d=sqrt(ax*ax+ay*ay+az*az)||1e-6;ax/=d;ay/=d;az/=d;
 const M=MC,U=k?RU:LU;
 twoBone(U,U+1,ax*M[0]+ay*M[1]+az*M[2],ax*M[3]+ay*M[4]+az*M[5],ax*M[6]+ay*M[7]+az*M[8],reach>0&&reach<d?reach:d,l1,l2,
  px*M[0]+py*M[1]+pz*M[2],px*M[3]+py*M[4]+pz*M[5],px*M[6]+py*M[7]+pz*M[8]);
 return d;
}
function legAt(b     ,k     ,x     ,y     ,z     ,px     ,py     ,pz     ){
 const p=b.p,h=(k?RHI:LHI)*3,L=b.L,l1=L[k?13:11],l2=L[k?14:12];
 let ax=x-p[h],ay=y-p[h+1],az=z-p[h+2];const d=sqrt(ax*ax+ay*ay+az*az)||1e-6;ax/=d;ay/=d;az/=d;
 const M=MP,T=k?RT:LT;
 twoBone(T,T+1,ax*M[0]+ay*M[1]+az*M[2],ax*M[3]+ay*M[4]+az*M[5],ax*M[6]+ay*M[7]+az*M[8],d,l1,l2,
  px*M[0]+py*M[1]+pz*M[2],px*M[3]+py*M[4]+pz*M[5],px*M[6]+py*M[7]+pz*M[8]);
 return d;
}
function aimW(i     ,M     ,x     ,y     ,z     ){aim(i,x*M[0]+y*M[1]+z*M[2],x*M[3]+y*M[4]+z*M[5],x*M[6]+y*M[7]+z*M[8]);}
function quatOf(M     ,q     ){
 const m00=M[0],m10=M[1],m20=M[2],m01=M[3],m11=M[4],m21=M[5],m02=M[6],m12=M[7],m22=M[8],tr=m00+m11+m22;
 if(tr>0){const s=sqrt(tr+1)*2;q[0]=.25*s;q[1]=(m21-m12)/s;q[2]=(m02-m20)/s;q[3]=(m10-m01)/s;}
 else if(m00>m11&&m00>m22){const s=sqrt(1+m00-m11-m22)*2;q[0]=(m21-m12)/s;q[1]=.25*s;q[2]=(m01+m10)/s;q[3]=(m02+m20)/s;}
 else if(m11>m22){const s=sqrt(1+m11-m00-m22)*2;q[0]=(m02-m20)/s;q[1]=(m01+m10)/s;q[2]=.25*s;q[3]=(m12+m21)/s;}
 else{const s=sqrt(1+m22-m00-m11)*2;q[0]=(m10-m01)/s;q[1]=(m02+m20)/s;q[2]=(m12+m21)/s;q[3]=.25*s;}
}
function frameTo(F     ,ux     ,uy     ,uz     ,fx     ,fy     ,fz     ){
 let n=sqrt(ux*ux+uy*uy+uz*uz)||1;ux/=n;uy/=n;uz/=n;
 const d=fx*ux+fy*uy+fz*uz;fx-=d*ux;fy-=d*uy;fz-=d*uz;n=sqrt(fx*fx+fy*fy+fz*fz);
 if(n<1e-6){fx=-uz;fy=0;fz=ux;n=sqrt(fx*fx+fz*fz)||1;}
 fx/=n;fy/=n;fz/=n;
 F[0]=fx;F[1]=fy;F[2]=fz;F[3]=uy*fz-uz*fy;F[4]=uz*fx-ux*fz;F[5]=ux*fy-uy*fx;F[6]=ux;F[7]=uy;F[8]=uz;
}
function want(b     ,i     ,vx     ,vy     ,vz     ,k     ){
 const o=i*3,p=b.p,f=2/k;
 b.goal[o]=p[o]+vx*f;b.goal[o+1]=p[o+1]+vy*f;b.goal[o+2]=p[o+2]+vz*f;b.gk[i]=k;
}
const QC=new Float64Array(4),QT=new Float64Array(4);
function block(b     ,base     ,j1     ,j2     ,M     ,T     ,tx     ,ty     ,tz     ,vUp     ,vSide     ,wMax     ,pivot      ){
 const p=b.p,k=MK.upGain,pv=pivot!=null&&pivot>=0?pivot:base,o=pv*3;
 quatOf(M,QC);quatOf(T,QT);
 const aw=QT[0],ax=QT[1],ay=QT[2],az=QT[3],cw=QC[0],cx=-QC[1],cy=-QC[2],cz=-QC[3];
 let rw=aw*cw-ax*cx-ay*cy-az*cz,rx=aw*cx+ax*cw+ay*cz-az*cy,ry=aw*cy-ax*cz+ay*cw+az*cx,rz=aw*cz+ax*cy-ay*cx+az*cw;
 if(rw<0){rw=-rw;rx=-rx;ry=-ry;rz=-rz;}
 const vn=sqrt(rx*rx+ry*ry+rz*rz);let wx=0,wy=0,wz=0;
 if(vn>1e-6){let w=2*vn/MK.near;if(w>wMax)w=wMax;wx=rx/vn*w;wy=ry/vn*w;wz=rz/vn*w;}
 let vx=0,vy=0,vz=0;
 if(pv===base&&tx!=null){
  const bo=base*3;vx=(tx-p[bo])/MK.near;vy=(ty-p[bo+1])/MK.near;vz=(tz-p[bo+2])/MK.near;
  const h=sqrt(vx*vx+vy*vy);if(h>vSide){vx*=vSide/h;vy*=vSide/h;}
  if(vz>vUp)vz=vUp;else if(vz<-vSide)vz=-vSide;
 }else{vx=b.v[o];vy=b.v[o+1];vz=b.v[o+2];}
 for(const j of [base,j1,j2]){
  if(j===pv&&pv!==base)continue;
  const q=j*3,rx2=p[q]-p[o],ry2=p[q+1]-p[o+1],rz2=p[q+2]-p[o+2];
  want(b,j,vx+wy*rz2-wz*ry2,vy+wz*rx2-wx*rz2,vz+wx*ry2-wy*rx2,k);
 }
}
const onG=(b     ,i     )=>b.sup[i]===1||(b.touch[i]&3)!==0||b.p[i*3+2]-b.gz[i]-b.rj[i]<MK.bear;
function handDown(b     ,k     ){
 const wr=k?RWR:LWR,el=(k?REL:LEL)*3,o=wr*3,p=b.p;
 return b.sup[wr]===1||(b.touch[wr]&3)!==0||p[o+2]-b.gz[wr]-b.rj[wr]<MK.bear||p[o+2]+(p[o+2]-p[el+2])*b.he<b.gz[FL.NP+k]+.04;
}
/* ---- end of what is copied ------------------------------------------------------------------------------------------- */

/* An effort along the ground: a joint worked towards the speed (vx, vy, vz) as want() works it, but with its weight left
   on what it lies on (the solver's effort holds a joint's weight up; its goal set lower by g / k^2 takes that back), so
   it slides against the ground's friction rather than floating over it. */
function slide(b     ,i     ,vx     ,vy     ,vz     ){
 const k=MK.upGain;want(b,i,vx,vy,vz,k);b.goal[i*3+2]-=FL.K.g/(k*k);
}
/* cos and sin of a small angle (under a radian), by their series: no engine's sine is asked */
const CS=new Float64Array(2);
function cosSin(x     ){const x2=x*x;CS[0]=1-x2*.5*(1-x2/12*(1-x2/30));CS[1]=x*(1-x2/6*(1-x2/20*(1-x2/42)));return CS;}
/* a point given in his chest's frame (x forward, y to his right, z up his spine; from his chest joint) into the world */
function inWorld(b     ,x     ,y     ,z     ,o     ){
 const p=b.p,c=CHE*3;
 o[0]=p[c]+x*MC[0]+y*MC[3]+z*MC[6];o[1]=p[c+1]+x*MC[1]+y*MC[4]+z*MC[7];o[2]=p[c+2]+x*MC[2]+y*MC[5]+z*MC[8];return o;
}
/* An arm (k: 0 left, 1 right) to a place in his chest's frame (from his chest joint), its elbow towards (px, py, pz) in
   the same frame: as armAt(), without the world between. */
function armIn(b     ,k     ,x     ,y     ,z     ,px     ,py     ,pz     ){
 const L=b.L,l1=L[k?7:5],l2=L[k?8:6],o=k*3;
 let ax=x-SL[o],ay=y-SL[o+1],az=z-SL[o+2];const d=sqrt(ax*ax+ay*ay+az*az)||1e-6;ax/=d;ay/=d;az/=d;
 twoBone(k?RU:LU,k?RF:LF,ax,ay,az,d,l1,l2,px,py,pz);
}
/* a world direction into his chest's frame (into o) */
function toChest(x     ,y     ,z     ,o     ){o[0]=x*MC[0]+y*MC[1]+z*MC[2];o[1]=x*MC[3]+y*MC[4]+z*MC[5];o[2]=x*MC[6]+y*MC[7]+z*MC[8];return o;}
const V3=new Float64Array(3),P3=new Float64Array(3),Q3=new Float64Array(3),FC=new Float64Array(9),FH=new Float64Array(9);
/* which way he lies along the ground: from his hips to his neck (made unit, into o); sitting up, the way his chest faces */
function headingOf(b     ,o     ){
 const p=b.p;let x=p[NEC*3]-p[PEL*3],y=p[NEC*3+1]-p[PEL*3+1],n=sqrt(x*x+y*y);
 if(n<.08||MP[8]>.6){x=MC[0];y=MC[1];n=sqrt(x*x+y*y);}
 if(n>1e-6){o[0]=x/n;o[1]=y/n;}else{o[0]=1;o[1]=0;}
 return o;
}
const EH=new Float64Array(2);
/* what of his can push on the ground now (N): a hand or an elbow on it his arm's hold, a foot his leg's, a knee its share
   (as flesh-moves.ts rise() reckons it) */
function bearing(b     ,bw     ,cap     ){
 let F=0;
 for(let k=0;k<2;k++){
  const ca=k?cap.rArm:cap.lArm,cl=k?cap.rLeg:cap.lLeg;
  if(handDown(b,k)||onG(b,k?REL:LEL))F+=MK.armF*bw*ca;
  if(onG(b,k?RAN:LAN))F+=MK.legF*bw*cl;
  if(onG(b,k?RKN:LKN))F+=MK.kneeF*MK.legF*bw*cl;
 }
 return F;
}
const backDown=(b     )=>onG(b,LSH)||onG(b,RSH)||onG(b,LHI)||onG(b,RHI)||onG(b,CHE)||onG(b,PEL);
const TRUNKJ=[PEL,CHE,NEC,LSH,RSH,LHI,RHI];
/* What he pushes off takes the push back (flesh.ts react, decided 2026-12-15: the effort's force goes the other way into
   what bears it, so a heel he drives off is pressed into the ground and holds by its friction). Of the joints listed,
   each on the ground is given a share as large as what it can push with; one that is off the ground has none. */
function bearOn(b     ,bw     ,cap     ,list     ){
 if(!b.bear)return;
 let any=false;
 for(const j of list){
  let f=0;
  if(j===LWR||j===RWR){if(handDown(b,j===RWR?1:0))f=MK.armF*bw*(j===RWR?cap.rArm:cap.lArm);}
  else if(onG(b,j)){
   f=j===LAN?MK.legF*bw*cap.lLeg:j===RAN?MK.legF*bw*cap.rLeg:j===LKN?MK.kneeF*MK.legF*bw*cap.lLeg:j===RKN?MK.kneeF*MK.legF*bw*cap.rLeg:
    j===LEL?MK.armF*bw*cap.lArm:j===REL?MK.armF*bw*cap.rArm:MK.turnF*bw;
  }
  if(f>0){b.bear[j]=f;any=true;}
 }
 if(any)b.bears=true;
}

/* ---- the parts he does it with ---------------------------------------------------------------------------------------- */
/* His head: off the ground (flesh-moves.ts lying: K.lieHead), turned to watch the point he is at. */
function watch(x     ,y     ,z     ,p0     ){
 toChest(x-p0[0],y-p0[1],z-p0[2],V3);const n=sqrt(V3[0]*V3[0]+V3[1]*V3[1]+V3[2]*V3[2])||1;
 const gx=-MC[2],gy=-MC[5];
 aim(HD,-gx*MK.lieHead+.45*V3[0]/n,-gy*MK.lieHead+.45*V3[1]/n,1+.2*V3[2]/n);
}
/* hands up by his face, elbows in: a man on his back keeping his head */
function handsUp(b     ,k     ){const s=k?1:-1;armIn(b,k,.20,s*.12,.36,.2,s*.7,-.7);}
/* knees bent and up, feet on the ground: lying ready to push off them */
function hooks(k     ){const s=k?1:-1,T=k?RT:LT;aim(T,.62,s*.12,-.78);aim(T+1,-.55,s*.04,-.84);}
/* the hand's middle: past the wrist along the forearm, half the solid hand beyond it (flesh.ts b.he) */
function handAt(b     ,k     ,o     ){
 const p=b.p,w=(k?RWR:LWR)*3,e=(k?REL:LEL)*3,h=b.he*.5;
 o[0]=p[w]+(p[w]-p[e])*h;o[1]=p[w+1]+(p[w+1]-p[e+1])*h;o[2]=p[w+2]+(p[w+2]-p[e+2])*h;return o;
}
/* the strongest of two limbs for the point, or the one asked for: 0 left, 1 right */
function pick(b     ,hand     ,i0     ,i1     ,T     ,c0     ,c1     ){
 if(hand==='l'||hand==='both')return 0;if(hand==='r')return 1;
 const p=b.p,d0=sqrt(sq(p[i0*3]-T[0])+sq(p[i0*3+1]-T[1])+sq(p[i0*3+2]-T[2])),d1=sqrt(sq(p[i1*3]-T[0])+sq(p[i1*3+1]-T[1])+sq(p[i1*3+2]-T[2]));
 return d1-.3*c1<d0-.3*c0?1:0;
}

/* ---- turning where he lies ----------------------------------------------------------------------------------------- */
/* He turns on the ground about the middle of his trunk, towards lying along (hx, hy): each joint of his trunk worked
   towards where the turn puts it, at the speed that gets it there in flesh-moves' K.near, the turn taken no further than
   w x K.near at once, so that he turns at w and slows as he comes round. His weight stays on the ground (slide()).
   Returns how far round he still has to go: the cosine of it. */
function pivot(b     ,ex     ,ey     ,hx     ,hy     ,w     ){
 const p=b.p,lim=w*MK.near;
 let c=ex*hx+ey*hy,s=ex*hy-ey*hx;const c0=c;
 const cl=cosSin(lim);
 if(c<cl[0]){c=cl[0];s=s<0?-cl[1]:cl[1];}
 const ox=(p[PEL*3]+p[CHE*3])*.5,oy=(p[PEL*3+1]+p[CHE*3+1])*.5;
 for(const j of TRUNKJ){
  const o=j*3,rx=p[o]-ox,ry=p[o+1]-oy,tx=ox+c*rx-s*ry,ty=oy+s*rx+c*ry;
  slide(b,j,(tx-p[o])/MK.near,(ty-p[o+1])/MK.near,0);
 }
 K.stats.pivots++;
 return c0;
}

/* ---- the acts ---------------------------------------------------------------------------------------------------------- */
/* Each sets what his muscles aim at (G), with what (FOR, TRUNK), and any effort against the ground; returns the force
   (N) what bears him can push with for that effort. a: the act as the battle gives it (flesh-men.ts actInto). */
function cover(b     ,st     ,a     ,bw     ,cap     ,pw     ){
 const face=MC[2];
 aim(HD,.57,0,.82);                 // his chin onto his chest: his head 35 degrees forward of the line of his trunk
 aim(TU,.26,0,.97);aim(TR,0,1,0);   // his back rounded a little
 if(face>-.35){
  /* forearms across his face and his throat, each hand by the far side of his head, the left high across his eyes,
     the right lower across his jaw and neck; his elbows down in front of his chest */
  armIn(b,0,.24,.07,.42,.5,-.4,-.75);
  armIn(b,1,.22,-.06,.31,.5,.4,-.75);
 }else{
  /* face down: his hands over the back of his head and neck, his elbows in by his face */
  armIn(b,0,-.05,.05,.40,.8,-.4,-.3);
  armIn(b,1,-.05,-.05,.40,.8,.4,-.3);
 }
 /* knees drawn up to his belly */
 for(let k=0;k<2;k++){const s=k?1:-1,T=k?RT:LT;aim(T,.96,s*.10,.24);aim(T+1,-.28,s*.04,-.96);}
 hold(MK.neckF*bw,MK.armF*bw*pw,MK.legF*bw*.5,cap);
 TRUNK=MK.trunkTone;
 st.ph='cover';
 return 0;
}

function guard(b     ,st     ,a     ,bw     ,cap     ,pw     ,slow     ){
 const p=b.p,T=a.target,face=MC[2];
 if(face<.35){
  /* not on his back: he rolls onto it, towards the side it is on */
  st.ph='over';
  const rx=MC[3],ry=MC[4];let side=(T[0]-p[PEL*3])*rx+(T[1]-p[PEL*3+1])*ry;
  /* face down he rolls away from it: his back comes round to face it */
  if(face<-.2)side=-side;
  return rollOn(b,st,side>=0?1:-1,bw,cap,pw,slow,true);
 }
 const e=headingOf(b,EH),ex=e[0],ey=e[1],px=(p[PEL*3]+p[CHE*3])*.5,py=(p[PEL*3+1]+p[CHE*3+1])*.5;
 let dx=T[0]-px,dy=T[1]-py;const dn=sqrt(dx*dx+dy*dy);
 let F=0,c=1;
 if(dn>.05){
  dx/=dn;dy/=dn;
  /* his feet towards it: he wants to lie with his head away from it */
  c=ex*-dx+ey*-dy;
  const turn=c<cosSin(K.pivotIn)[0];
  if(turn){c=pivot(b,ex,ey,-dx,-dy,K.pivotW*slow);F=backDown(b)?MK.turnF*bw:0;st.ph='turn';}else st.ph='guard';
 }
 /* a turn far round: the foot on the side he turns towards comes down to turn on (his heel and his shoulders walk him
    round); squared up, both feet are up to it */
 const far=c<cosSin(K.post)[0],rx=MC[3],ry=MC[4],sideOf=(dx*rx+dy*ry)>=0?1:0;
 for(let k=0;k<2;k++){
  const h=(k?RHI:LHI)*3,s=k?1:-1,L=b.L,reach=(L[k?13:11]+L[k?14:12]);
  if(far&&k===sideOf){
   /* the posting foot: on the ground beside his knee, out to its side */
   const gx=p[h]-ex*.45+rx*s*.22,gy=p[h+1]-ey*.45+ry*s*.22;
   legAt(b,k,gx,gy,b.gz[k?RAN:LAN]+b.rj[LAN],MP[0]+MP[6],MP[1]+MP[7],MP[2]+MP[8]);
   continue;
  }
  /* the foot to its surface along the line from his hip, a little out to its own side, no further than his leg reaches */
  let fx=T[0]+rx*s*.10-p[h],fy=T[1]+ry*s*.10-p[h+1],fz=T[2]-p[h+2];const fn=sqrt(fx*fx+fy*fy+fz*fz)||1;
  let d=fn-(a.r>0?a.r:.1)-b.cr[CC.C_LSK*2+1];if(d>reach*.9)d=reach*.9;if(d<.25)d=.25;
  fx/=fn;fy/=fn;fz/=fn;
  /* his knees up off him and a little out */
  legAt(b,k,p[h]+fx*d,p[h+1]+fy*d,p[h+2]+fz*d,MP[0]+rx*s*.3,MP[1]+ry*s*.3,MP[2]+.2);
 }
 handsUp(b,0);handsUp(b,1);
 watch(T[0],T[1],T[2],b.p.subarray(NEC*3,NEC*3+3));
 aim(TU,.15,0,1);aim(TR,0,1,0);
 hold(MK.neckF*bw,MK.armF*bw*.6,MK.legF*bw*pw,cap);
 TRUNK=MK.trunkTone;
 if(far){F+=bearing(b,bw,cap);bearOn(b,bw,cap,ENDS4);}
 return F;
}

/* the arm's push at the hand now (N): what its tone gives for how far the limb is held off where he wants it (drive()
   keeps that within K.give, where it is the whole of FOR) */
function armPush(k     ){
 const U=k?RU:LU,o=U*3,q=o+3;
 const cu=sqrt(sq(E[o]-A[o])+sq(E[o+1]-A[o+1])+sq(E[o+2]-A[o+2])),cf=sqrt(sq(E[q]-A[q])+sq(E[q+1]-A[q+1])+sq(E[q+2]-A[q+2]));
 const f=(cu>cf?cu:cf)/MK.give;return FOR[U]*(f>1?1:f);
}
function legPush(k     ){
 const T=k?RT:LT,o=T*3,q=o+3;
 const cu=sqrt(sq(E[o]-A[o])+sq(E[o+1]-A[o+1])+sq(E[o+2]-A[o+2])),cf=sqrt(sq(E[q]-A[q])+sq(E[q+1]-A[q+1])+sq(E[q+2]-A[q+2]));
 const f=(cu>cf?cu:cf)/MK.give;return FOR[T]*(f>1?1:f);
}

function frame(b     ,st     ,a     ,bw     ,cap     ,pw     ){
 const p=b.p,T=a.target,L=b.L;
 /* the arm is chosen once, when the act begins: it does not change hands as the point moves across him */
 if(st.k==null)st.k=pick(b,a.hand,LSH,RSH,T,cap.lArm,cap.rArm);
 const k0=st.k,both=a.hand==='both';
 st.ph='frame';
 for(let k=0;k<2;k++){
  if(!both&&k!==k0){handsUp(b,k);continue;}
  const s=k?1:-1,sh=(k?RSH:LSH)*3,l1=L[k?7:5],l2=L[k?8:6];
  /* two hands on one point: side by side across it */
  const ox=both?MC[3]*s*.07:0,oy=both?MC[4]*s*.07:0,oz=both?MC[5]*s*.07:0;
  let nx=T[0]+ox-p[sh],ny=T[1]+oy-p[sh+1],nz=T[2]+oz-p[sh+2];const d=sqrt(nx*nx+ny*ny+nz*nz)||1;nx/=d;ny/=d;nz/=d;
  if(d<l1*.95){
   /* too close for the arm: the forearm across it, the elbow out on his own side and the hand past it on the other.
      Aimed into it by half its thickness: what is in the way is pressed with what the arm has */
   inWorld(b,0,-s,0,V3);let cx=V3[0]-p[CHE*3],cy=V3[1]-p[CHE*3+1],cz=V3[2]-p[CHE*3+2];
   const q=cx*nx+cy*ny+cz*nz;cx-=q*nx;cy-=q*ny;cz-=q*nz;const cn=sqrt(cx*cx+cy*cy+cz*cz)||1;cx/=cn;cy/=cn;cz/=cn;
   const dr=a.r*.5;
   armAt(b,k,T[0]+ox+cx*l2*.5-nx*dr,T[1]+oy+cy*l2*.5-ny*dr,T[2]+oz+cz*l2*.5-nz*dr,-cx-MC[0]*.5,-cy-MC[1]*.5,-cz-MC[2]*.5);
   st.fore=true;
  }else{
   /* the heel of the hand on it, the arm straight behind it: aimed at its middle, so that the hand stops on its
      surface and the arm presses with what it has */
   const hm=b.he*l2*.5;
   armAt(b,k,T[0]+ox-nx*hm,T[1]+oy-ny*hm,T[2]+oz-nz*hm,MC[3]*s-MC[0]*.6,MC[4]*s-MC[1]*.6,MC[5]*s-MC[2]*.6);
   st.fore=false;
  }
 }
 watch(T[0],T[1],T[2],b.p.subarray(NEC*3,NEC*3+3));
 aim(TU,.2,0,1);aim(TR,0,1,0);
 hooks(0);hooks(1);
 hold(MK.neckF*bw,MK.armF*bw*pw,MK.legF*bw*.5,cap);
 TRUNK=MK.trunkTone;
 return 0;
}

function seize(b     ,st     ,a     ,bw     ,cap     ,pw     ){
 const p=b.p,T=a.target,L=b.L;
 if(st.k==null)st.k=pick(b,a.hand,LSH,RSH,T,cap.lArm,cap.rArm);
 const k=st.k;
 st.ph='reach';
 const sh=(k?RSH:LSH)*3,l2=L[k?8:6];
 let nx=T[0]-p[sh],ny=T[1]-p[sh+1],nz=T[2]-p[sh+2];const d=sqrt(nx*nx+ny*ny+nz*nz)||1;nx/=d;ny/=d;nz/=d;
 /* the hand's middle on its middle line: the hand closes round it */
 const hm=b.he*l2*.5,s=k?1:-1;
 armAt(b,k,T[0]-nx*hm,T[1]-ny*hm,T[2]-nz*hm,MC[3]*s-MC[0]*.5,MC[4]*s-MC[1]*.5,MC[5]*s-MC[2]*.5);
 handsUp(b,1-k);
 watch(T[0],T[1],T[2],b.p.subarray(NEC*3,NEC*3+3));
 aim(TU,.2,0,1);aim(TR,0,1,0);hooks(0);hooks(1);
 hold(MK.neckF*bw,MK.armF*bw*pw,MK.legF*bw*.5,cap);
 TRUNK=MK.trunkTone;
 return 0;
}

/* how fast the end of a limb is going towards the point, against how fast the point itself is going (m/s), and the
   mass behind it: the momentum of the limb's joints and of what they hang from along that line, over the end's speed */
const VO=new Float64Array(3);
function partVel(o     ,c     ,s     ,out     ){
 out[0]=out[1]=out[2]=0;if(!o||!(c>=0))return out;
 const j0=CAPS[c][0],j1=CAPS[c][1],dt=o.dt>0?o.dt:1/60;
 for(let i=0;i<3;i++){
  const v0=o.mode===2?o.v[j0*3+i]:(o.hasT?(o.T1[j0*3+i]-o.T0[j0*3+i])/dt:0)+o.V[j0*3+i];
  const v1=o.mode===2?o.v[j1*3+i]:(o.hasT?(o.T1[j1*3+i]-o.T0[j1*3+i])/dt:0)+o.V[j1*3+i];
  out[i]=v0+(v1-v0)*(s>1?1:s);
 }
 return out;
}
function behind(b     ,chain     ,ex     ,ey     ,ez     ,ux     ,uy     ,uz     ){
 const v=b.v,m=b.m,ve=ex*ux+ey*uy+ez*uz;if(!(ve>.05))return 0;
 let P=0;for(const i of chain){const w=v[i*3]*ux+v[i*3+1]*uy+v[i*3+2]*uz;if(w>0)P+=m[i]*w;}
 return P/ve;
}
const ARMC=[[LWR,LEL,LSH],[RWR,REL,RSH]],LEGC=[[LAN,LKN,LHI,PEL,BEL],[RAN,RKN,RHI,PEL,BEL]];

function strike(b     ,st     ,a     ,bw     ,cap     ,pw     ,o     ,R     ){
 const p=b.p,T=a.target,L=b.L;
 if(st.k==null)st.k=pick(b,a.hand,LSH,RSH,T,cap.lArm,cap.rArm);
 const k=st.k,s=k?1:-1,sh=(k?RSH:LSH)*3,wr=(k?RWR:LWR)*3,el=(k?REL:LEL)*3,l1=L[k?7:5],l2=L[k?8:6],U=k?RU:LU;
 handAt(b,k,P3);
 let nx=T[0]-p[sh],ny=T[1]-p[sh+1],nz=T[2]-p[sh+2];const d=sqrt(nx*nx+ny*ny+nz*nz)||1;nx/=d;ny/=d;nz/=d;
 if(!st.ph||st.ph==='cover')st.ph='back';
 if(st.ph==='drive'){
  /* what it met in the last step: the fist on the other's part */
  if(R.near<=K.touch&&a.other){R.landed={t:o.t,joint:k?'rWr':'lWr',v:st.vr||0,m:st.mb||0};K.stats.landed++;st.ph='back';}
  else{
   const ext=sqrt(sq(P3[0]-p[sh])+sq(P3[1]-p[sh+1])+sq(P3[2]-p[sh+2]))/(l1+l2*(1+b.he*.5));
   if(ext>=K.spent||o.t-st.pt>.12&&(st.vr||0)<K.stall)st.ph='back';
  }
  if(st.ph==='back')st.pt=o.t;
 }else if(st.ph==='back'){
  inWorld(b,K.fistBy[0],s*K.fistBy[1],K.fistBy[2],V3);
  const dd=sqrt(sq(p[wr]-V3[0])+sq(p[wr+1]-V3[1])+sq(p[wr+2]-V3[2]));
  if(dd<K.chamber){st.ph='drive';st.pt=o.t;K.stats.blows++;}
 }
 if(st.ph==='drive'){
  /* thrown: driven at the point and a little past it, as fast as the arm goes, nothing braking it */
  const hm=b.he*l2*.5,th=K.through;
  armAt(b,k,T[0]+nx*(th-hm),T[1]+ny*(th-hm),T[2]+nz*(th-hm),MC[3]*s-MC[0],MC[4]*s-MC[1],MC[5]*s-MC[2]);
  ACC[U]=ACC[U+1]=K.strikeAcc*pw;VEL[U]=VEL[U+1]=K.strikeVel*sqrt(pw);DMP[U]=DMP[U+1]=0;
 }else{
  /* drawn back: the fist by his chin, the elbow down by his ribs */
  armIn(b,k,K.fistBy[0],s*K.fistBy[1],K.fistBy[2],-.3,s*.5,-.8);
 }
 /* the fist's speed towards the point against the point's own, and the mass behind it, for when it meets */
 {
  const v=b.v,h=b.he*.5,fx=v[wr]+(v[wr]-v[el])*h,fy=v[wr+1]+(v[wr+1]-v[el+1])*h,fz=v[wr+2]+(v[wr+2]-v[el+2])*h;
  let ux=T[0]-P3[0],uy=T[1]-P3[1],uz=T[2]-P3[2];const un=sqrt(ux*ux+uy*uy+uz*uz)||1;ux/=un;uy/=un;uz/=un;
  partVel(a.other,a.cap,a.s,VO);
  st.vr=(fx-VO[0])*ux+(fy-VO[1])*uy+(fz-VO[2])*uz;
  st.mb=behind(b,ARMC[k],fx,fy,fz,ux,uy,uz);
 }
 handsUp(b,1-k);
 watch(T[0],T[1],T[2],b.p.subarray(NEC*3,NEC*3+3));
 aim(TU,.2,0,1);aim(TR,0,1,0);hooks(0);hooks(1);
 hold(MK.neckF*bw,MK.armF*bw*pw,MK.legF*bw*.5,cap);
 TRUNK=MK.trunkTone;
 return 0;
}

function kick(b     ,st     ,a     ,bw     ,cap     ,pw     ,o     ,R     ){
 const p=b.p,T=a.target,L=b.L;
 if(st.k==null)st.k=pick(b,a.hand,LHI,RHI,T,cap.lLeg,cap.rLeg);
 const k=st.k,s=k?1:-1,h=(k?RHI:LHI)*3,an=(k?RAN:LAN)*3,l1=L[k?13:11],l2=L[k?14:12],Tg=k?RT:LT;
 let nx=T[0]-p[h],ny=T[1]-p[h+1],nz=T[2]-p[h+2];const d=sqrt(nx*nx+ny*ny+nz*nz)||1;nx/=d;ny/=d;nz/=d;
 /* his knee goes up towards his chest and out to its side */
 const kx=MP[0]+MP[6]*.6+MP[3]*s*.25,ky=MP[1]+MP[7]*.6+MP[4]*s*.25,kz=MP[2]+MP[8]*.6+MP[5]*s*.25;
 if(!st.ph||st.ph==='cover')st.ph='back';
 if(st.ph==='drive'){
  if(R.near<=K.touch&&a.other){R.landed={t:o.t,joint:k?'rAn':'lAn',v:st.vr||0,m:st.mb||0};K.stats.landed++;st.ph='back';}
  else{
   const ext=sqrt(sq(p[an]-p[h])+sq(p[an+1]-p[h+1])+sq(p[an+2]-p[h+2]))/(l1+l2);
   if(ext>=K.spent||o.t-st.pt>.15&&(st.vr||0)<K.stall)st.ph='back';
  }
  if(st.ph==='back')st.pt=o.t;
 }else if(st.ph==='back'){
  const cx=p[h]+nx*K.kneeIn,cy=p[h+1]+ny*K.kneeIn,cz=p[h+2]+nz*K.kneeIn;
  const dd=sqrt(sq(p[an]-cx)+sq(p[an+1]-cy)+sq(p[an+2]-cz));
  if(dd<K.chamber*1.5){st.ph='drive';st.pt=o.t;K.stats.blows++;}
 }
 if(st.ph==='drive'){
  /* the heel driven along the line from his hip, past the point */
  const th=K.through;
  legAt(b,k,T[0]+nx*th,T[1]+ny*th,T[2]+nz*th,kx,ky,kz);
  ACC[Tg]=ACC[Tg+1]=K.kickAcc*pw;VEL[Tg]=VEL[Tg+1]=K.kickVel*sqrt(pw);DMP[Tg]=DMP[Tg+1]=0;
 }else{
  /* drawn up: the heel near his hip on that line, his knee to his chest */
  legAt(b,k,p[h]+nx*K.kneeIn,p[h+1]+ny*K.kneeIn,p[h+2]+nz*K.kneeIn,kx,ky,kz);
 }
 {
  const v=b.v;partVel(a.other,a.cap,a.s,VO);
  let ux=T[0]-p[an],uy=T[1]-p[an+1],uz=T[2]-p[an+2];const un=sqrt(ux*ux+uy*uy+uz*uz)||1;ux/=un;uy/=un;uz/=un;
  st.vr=(v[an]-VO[0])*ux+(v[an+1]-VO[1])*uy+(v[an+2]-VO[2])*uz;
  st.mb=behind(b,LEGC[k],v[an],v[an+1],v[an+2],ux,uy,uz);
 }
 hooks(1-k);
 handsUp(b,0);handsUp(b,1);
 watch(T[0],T[1],T[2],b.p.subarray(NEC*3,NEC*3+3));
 aim(TU,.25,0,1);aim(TR,0,1,0);
 hold(MK.neckF*bw,MK.armF*bw*.6,MK.legF*bw*pw,cap);
 TRUNK=MK.trunkTone;
 return 0;
}

/* how much more than his own weight bears down on him from other bodies now (N): flesh-moves.ts weightOn */
const pressed=(b     )=>MV.weightOn?MV.weightOn(b):0;
/* what a bridge drives off (heels, shoulders, head), and what a man on his hands and knees does */
const BRIDGE=[LAN,RAN,LSH,RSH,NEC,HEA],FOURS=[LKN,RKN,LWR,RWR,LAN,RAN],ENDS4=[LAN,RAN,LWR,RWR];

function buck(b     ,st     ,a     ,bw     ,cap     ,pw     ,o     ){
 const p=b.p,face=MC[2],gr=FL.K.g;
 const e=headingOf(b,EH),ex=e[0],ey=e[1];
 let rx=MC[3],ry=MC[4];{const n=sqrt(rx*rx+ry*ry)||1;rx/=n;ry/=n;}
 const side=a.dir[0]*rx+a.dir[1]*ry>=0?1:-1;     // the side of him he throws it over: his right (1) or left
 if(!st.ph||st.ph==='cover')st.ph='set';
 let F=0;
 if(face>=-.2){
  /* on his back: his heels set by his seat, knees up */
  let set=0;
  for(let k=0;k<2;k++){
   const s=k?1:-1,h=(k?RHI:LHI)*3,an=(k?RAN:LAN)*3;
   const gx=p[PEL*3]-ex*K.heelIn+rx*s*K.heelOut,gy=p[PEL*3+1]-ey*K.heelIn+ry*s*K.heelOut;
   if(st.ph==='set'){
    const off=sqrt(sq(p[an]-gx)+sq(p[an+1]-gy));
    legAt(b,k,gx,gy,b.gz[k?RAN:LAN]+b.rj[LAN]+(off>K.set*1.5?.06:0),MP[0]+MP[3]*s*.15,MP[1]+MP[4]*s*.15,MP[2]+MP[5]*s*.15);
    if(off<K.set&&onG(b,k?RAN:LAN))set++;
    st.f=null;
   }else{
    /* set: kept where they are on the ground while his hips go up off them */
    if(!st.f)st.f=[p[LAN*3],p[LAN*3+1],p[RAN*3],p[RAN*3+1]];
    legAt(b,k,st.f[k*2],st.f[k*2+1],b.gz[k?RAN:LAN]+b.rj[LAN],MP[0]+MP[3]*s*.15,MP[1]+MP[4]*s*.15,MP[2]+MP[5]*s*.15);
   }
  }
  if(st.ph==='set'&&set===2){st.ph='heave';st.pt=o.t;st.z0=p[PEL*3+2];}
  if(st.ph==='heave'){
   /* his hips driven up and over to the side, off his heels and shoulders: as fast as his legs' power lifts them and
      what is on him (the battle's law: locomotion.ts, as flesh-moves.ts rise() takes it), no faster than heaveV */
   const own=o.mass>0?o.mass:b.mass,legs=Math.max(.08,(cap.lLeg+cap.rLeg)*.5);
   const P=(o.liftW>0?o.liftW:(MK.upP[0]+MK.upP[1]*MK.fit)*own*(o.strength>0?o.strength:1)*legs)*pw;
   const lifted=b.m[PEL]+b.m[BEL]+b.m[LHI]+b.m[RHI]+b.m[LKN]*.5+b.m[RKN]*.5+pressed(b)/gr;
   let vUp=P/(lifted*gr);if(vUp>K.heaveV)vUp=K.heaveV;
   const up=p[PEL*3+2]-st.z0,left=K.bridge-up;
   if(left<=0||o.t-st.pt>.15&&b.v[PEL*3+2]<.05){st.ph='drop';st.pt=o.t;}
   else{
    const vz=Math.min(vUp,left/MK.near+.2),vs=vz*.45;
    /* the hips rise and go over: the side towards which he throws it goes up less than the other */
    for(const j of [PEL,LHI,RHI]){
     const q=j*3,lat=(p[q]-p[PEL*3])*rx+(p[q+1]-p[PEL*3+1])*ry;
     want(b,j,rx*side*vs,ry*side*vs,vz-lat*side*2.5,MK.upGain);
    }
    b.goal[PEL*3+2]+=gr*b.m[BEL]/b.m[PEL]/(MK.upGain*MK.upGain);
    F=(onG(b,LAN)?MK.legF*bw*cap.lLeg:0)+(onG(b,RAN)?MK.legF*bw*cap.rLeg:0);
    F*=pw;
    /* what he drives off: his heels, and his shoulders and head on the ground */
    bearOn(b,bw,cap,BRIDGE);
   }
  }else if(st.ph==='drop'){
   if(p[PEL*3+2]-st.z0<.04&&b.v[PEL*3+2]>-.1)st.ph='set';
  }
  /* his arms: the hand on the side he throws to traps by his chest, the other pushes up at what is on him */
  for(let k=0;k<2;k++){const s=k?1:-1;if((k?1:-1)===side)armIn(b,k,.18,s*.22,.10,-.5,s*.6,-.6);else armIn(b,k,.42,s*.05,.18,-.4,s*.8,-.4);}
  aim(TU,0,0,1);aim(TR,0,1,0);aim(HD,.45,side*.25,.86);
  hold(MK.neckF*bw,MK.armF*bw*pw,MK.legF*bw*pw,cap);
  TRUNK=MK.trunkTone;
 }else{
  /* face down: knees drawn in under him and hands under his shoulders, then up off them: his back heaved into what
     lies on it */
  for(let k=0;k<2;k++){
   const s=k?1:-1,sh=(k?RSH:LSH)*3;
   armAt(b,k,p[sh]+ex*.05+rx*s*.06,p[sh+1]+ey*.05+ry*s*.06,b.gz[k?RWR:LWR]+b.rj[LWR],-ex,-ey,.6);
   aim(k?RT:LT,.85,s*.12,-.5);aim(k?RS:LS,-.7,0,-.7);
  }
  const kneesIn=onG(b,LKN)&&onG(b,RKN),handsIn=handDown(b,0)&&handDown(b,1);
  if(st.ph==='set'&&kneesIn&&handsIn){st.ph='heave';st.pt=o.t;st.z0=p[PEL*3+2];}
  if(st.ph==='heave'){
   const up=p[PEL*3+2]-st.z0;
   if(up>=K.bridge||o.t-st.pt>.15&&b.v[PEL*3+2]<.05){st.ph='drop';st.pt=o.t;}
   else{
    for(const j of [PEL,LHI,RHI,CHE,LSH,RSH])want(b,j,a.dir[0]*.3,a.dir[1]*.3,K.heaveV*pw,MK.upGain);
    F=bearing(b,bw,cap)*pw;
    bearOn(b,bw,cap,FOURS);
   }
  }else if(st.ph==='drop'){if(p[PEL*3+2]-st.z0<.04)st.ph='set';}
  aim(TU,.1,0,1);aim(TR,0,1,0);aim(HD,.3,0,.95);
  hold(MK.neckF*bw,MK.armF*bw*pw,MK.legF*bw*pw,cap);
  TRUNK=MK.trunkTone;
 }
 return F;
}

/* Over towards a side of him (s: 1 his right, -1 his left), as flesh-moves.ts rise() turns him, but on round: the chest
   and the hips turned over the shoulder and the hip on that side (the lower of the two towards it), the far arm and knee
   across, the near arm up past his head, his head leading. back: stop once he is on his back. */
function rollOn(b     ,st     ,s     ,bw     ,cap     ,pw     ,slow     ,back      ){
 const p=b.p,e=headingOf(b,EH),ex=e[0],ey=e[1];
 /* the way along the ground he rolls towards: his right (or left) as he lies now, along the ground */
 let wx=MC[3]*s,wy=MC[4]*s;{const n=sqrt(wx*wx+wy*wy);if(n>.2){wx/=n;wy/=n;}else{wx=-ey*s;wy=ex*s;}}
 if(st.wx==null||back){st.wx=wx;st.wy=wy;}
 wx=st.wx;wy=st.wy;
 /* the turn: his chest's forward taken a quarter turn on about his spine, towards that way */
 const ax=-wy,ay=wx;   // the axis that takes up towards (wx, wy): up x (wx, wy) in the map's components
 let fx=ay*MC[2]-0*MC[1],fy=0*MC[0]-ax*MC[2],fz=ax*MC[1]-ay*MC[0];
 if(back){fx=0;fy=0;fz=1;}
 frameTo(FC,MC[6],MC[7],MC[8],fx,fy,fz);
 let hx=ay*MP[2],hy=-ax*MP[2],hz=ax*MP[1]-ay*MP[0];
 if(back){hx=0;hy=0;hz=1;}
 frameTo(FH,MP[6],MP[7],MP[8],hx,hy,hz);
 /* the shoulder and the hip he turns over: of each two, the one further his way, unless it is well off the ground */
 const lowSide=(i     ,j     )=>{const di=p[i*3]*wx+p[i*3+1]*wy-2*(p[i*3+2]-b.gz[i]),dj=p[j*3]*wx+p[j*3+1]*wy-2*(p[j*3+2]-b.gz[j]);return di>=dj?i:j;};
 const ps=lowSide(LSH,RSH),ph=lowSide(LHI,RHI),near=ps===RSH?1:0,far=1-near;
 const wMax=MK.turnW*slow;
 block(b,CHE,LSH,RSH,MC,FC,null,null,null,1,MK.shift*slow,wMax,ps);
 block(b,PEL,LHI,RHI,MP,FH,null,null,null,1,MK.shift*slow,wMax*MK.hipsLag,ph);
 /* the near arm up past his head along the ground, out of the roll's way; the far one across his chest and over */
 const sh=(near?RSH:LSH)*3,fsh=(far?RSH:LSH)*3,arm=(b.L[5]+b.L[6]+b.L[7]+b.L[8])*.5,na=MK.armReach*arm*.85;
 armAt(b,near,p[sh]+ex*na+wx*.1,p[sh+1]+ey*na+wy*.1,b.gz[near?RWR:LWR]+b.rj[LWR],0,0,1);
 if(MC[2]>-.1)armAt(b,far,p[CHE*3]+ex*.15+wx*.35,p[CHE*3+1]+ey*.15+wy*.35,p[CHE*3+2]+.22,-ex,-ey,0);
 else armAt(b,far,p[fsh]+ex*.06+wx*.08,p[fsh+1]+ey*.06+wy*.08,b.gz[far?RWR:LWR]+b.rj[LWR],-ex,-ey,.6);
 /* the far knee drawn up and across, the near leg bent under the roll */
 const nl=ph===RHI?1:0;
 for(let k=0;k<2;k++){
  const T=k?RT:LT,sg=k?1:-1;
  if(k!==nl){aim(T,.8,-sg*.35,-.45);aim(T+1,-.4,-sg*.1,-.9);}
  else{aim(T,.45,sg*.05,-.9);aim(T+1,-.45,0,-.9);}
 }
 aim(HD,.35,0,.94);aim(TU,.15,0,1);aim(TR,0,1,0);
 hold(MK.neckF*bw,MK.armF*bw*MK.reachF,MK.legF*bw,cap);
 TRUNK=MK.trunkTone;
 let F=bearing(b,bw,cap)*.5;
 if(onG(b,ps)||onG(b,ph))F+=MK.turnF*bw;
 bearOn(b,bw,cap,[ps,ph,LWR,RWR,LAN,RAN,LKN,RKN,near?LEL:REL]);
 return F*pw;
}
function roll(b     ,st     ,a     ,bw     ,cap     ,pw     ,slow     ){
 let rx=MC[3],ry=MC[4];const n=sqrt(rx*rx+ry*ry);
 let s=st.side||0;
 if(!s){const q=n>.2?(a.dir[0]*rx+a.dir[1]*ry)/n:0;s=q>.2?1:q<-.2?-1:cap.rArm<cap.lArm?1:-1;st.side=s;}
 st.ph='roll';
 /* rolling on, the way he rolls stays the way along the ground he set out towards */
 return rollOn(b,st,st.side,bw,cap,pw,slow);
}

function scramble(b     ,st     ,a     ,bw     ,cap     ,pw     ,o     ,slow     ){
 const p=b.p,face=MC[2],e=headingOf(b,EH),ex=e[0],ey=e[1];
 let dx=a.dir[0],dy=a.dir[1];{const n=sqrt(dx*dx+dy*dy)||1;dx/=n;dy/=n;}
 let rx=MC[3],ry=MC[4];{const n=sqrt(rx*rx+ry*ry)||1;rx/=n;ry/=n;}
 let F=0;
 /* first he lies with his head the way he goes */
 const c=ex*dx+ey*dy;
 if(c<cosSin(K.post)[0]){
  pivot(b,ex,ey,dx,dy,K.pivotW*slow);F=(backDown(b)?MK.turnF*bw:0)+bearing(b,bw,cap);bearOn(b,bw,cap,ENDS4);
  if(face>=0){hooks(0);hooks(1);handsUp(b,0);handsUp(b,1);}
  else for(let k=0;k<2;k++){const s=k?1:-1,sh=(k?RSH:LSH)*3;armAt(b,k,p[sh]+ex*.12+rx*s*.1,p[sh+1]+ey*.12+ry*s*.1,b.gz[k?RWR:LWR]+b.rj[LWR],-ex,-ey,.6);}
  st.ph='turn';
  aim(HD,.3,0,.95);aim(TU,.1,0,1);aim(TR,0,1,0);
  hold(MK.neckF*bw,MK.armF*bw,MK.legF*bw,cap);TRUNK=MK.trunkTone;
  return F*pw;
 }
 const vMax=(face>=0?K.scootV:K.crawlV)*slow*sqrt(pw);
 if(face>=0){
  /* on his back: heels by his seat and hands by his hips, then his seat driven off them along the way he goes */
  if(st.ph!=='push'&&st.ph!=='set')st.ph='set';
  let set=0;
  for(let k=0;k<2;k++){
   const s=k?1:-1,h=(k?RHI:LHI)*3,an=(k?RAN:LAN)*3,L=b.L,reach=L[k?13:11]+L[k?14:12];
   if(st.ph==='set'){
    const gx=p[PEL*3]-ex*K.heelIn+rx*s*K.heelOut,gy=p[PEL*3+1]-ey*K.heelIn+ry*s*K.heelOut;
    const off=sqrt(sq(p[an]-gx)+sq(p[an+1]-gy));
    legAt(b,k,gx,gy,b.gz[k?RAN:LAN]+b.rj[LAN]+(off>K.set*1.5?.07:0),MP[0]+MP[3]*s*.15,MP[1]+MP[4]*s*.15,MP[2]+MP[5]*s*.15);
    if(off<K.set&&onG(b,k?RAN:LAN))set++;
   }else{
    legAt(b,k,st.f[k*2],st.f[k*2+1],b.gz[k?RAN:LAN]+b.rj[LAN],MP[0]+MP[3]*s*.15,MP[1]+MP[4]*s*.15,MP[2]+MP[5]*s*.15);
    const out=sqrt(sq(p[an]-p[h])+sq(p[an+1]-p[h+1])+sq(p[an+2]-p[h+2]));
    if(out>K.reachOut*reach)st.ph='set';
   }
   /* hands down beside his hips, a little behind them, pushing too */
   const sh=(k?RSH:LSH)*3;
   armAt(b,k,p[PEL*3]+rx*s*.26-ex*.02,p[PEL*3+1]+ry*s*.26-ey*.02,b.gz[k?RWR:LWR]+b.rj[LWR],-rx*s*.3+MC[0],-ry*s*.3+MC[1],MC[2]);
  }
  if(st.ph==='set'&&set===2){st.ph='push';st.f=[p[LAN*3],p[LAN*3+1],p[RAN*3],p[RAN*3+1]];st.pt=o.t;}
  if(st.ph==='push'){
   /* his trunk worked along the way at vMax, off what bears it, its weight on his heels and hands */
   for(const j of TRUNKJ)want(b,j,dx*vMax,dy*vMax,0,MK.upGain);
   F=bearing(b,bw,cap);
   /* his weight on his heels and hands, which take the push back */
   bearOn(b,bw,cap,ENDS4);
  }
  aim(HD,.4,0,.92);aim(TU,.3,0,.95);aim(TR,0,1,0);
 }else{
  /* face down: an elbow put down ahead of its shoulder and the knee on that side drawn up, then pulled along off
     them; then the other side */
  if(st.ph!=='reach'&&st.ph!=='pull'){st.ph='reach';st.side=1;}
  const k=st.side>0?1:0,s=k?1:-1,sh=(k?RSH:LSH)*3,el=(k?REL:LEL)*3;
  const gx=p[sh]+dx*K.elbowFwd+rx*s*.08,gy=p[sh+1]+dy*K.elbowFwd+ry*s*.08;
  if(st.ph==='reach'){
   /* the forearm laid flat on the ground ahead, the elbow on it */
   armAt(b,k,gx+dx*.22,gy+dy*.22,b.gz[k?RWR:LWR]+b.rj[LWR],0,0,-1);
   const off=sqrt(sq(p[el]-gx)+sq(p[el+1]-gy));
   if(off<K.near&&onG(b,k?REL:LEL)){st.ph='pull';st.f=[p[el],p[el+1]];st.pt=o.t;}
  }else{
   armAt(b,k,st.f[0]+dx*.22,st.f[1]+dy*.22,b.gz[k?RWR:LWR]+b.rj[LWR],0,0,-1);
   /* pulled up to it: his shoulder over the elbow, then the other side */
   if((p[sh]-st.f[0])*dx+(p[sh+1]-st.f[1])*dy>-.04||o.t-st.pt>.8){st.ph='reach';st.side=-st.side;}
   for(const j of TRUNKJ)slide(b,j,dx*vMax,dy*vMax,0);
   F=bearing(b,bw,cap);
   bearOn(b,bw,cap,[k?REL:LEL,k?RWR:LWR,k?RKN:LKN]);
  }
  /* the other forearm flat by his head; the knee on the reaching side drawn up, the other leg straight */
  const ok=1-k,os=ok?1:-1,osh=(ok?RSH:LSH)*3;
  armAt(b,ok,p[osh]+dx*.18+rx*os*.12,p[osh+1]+dy*.18+ry*os*.12,b.gz[ok?RWR:LWR]+b.rj[LWR],0,0,-1);
  aim(k?RT:LT,.55,s*.55,-.63);aim(k?RS:LS,-.2,s*.3,-.93);
  aim(ok?RT:LT,0,os*.08,-1);aim(ok?RS:LS,0,0,-1);
  aim(HD,.15,0,.99);aim(TU,0,0,1);aim(TR,0,1,0);
 }
 hold(MK.neckF*bw,MK.armF*bw*pw,MK.legF*bw*pw,cap);
 TRUNK=MK.trunkTone;
 return F*pw;
}

/* ---- the record and the call ------------------------------------------------------------------------------------------- */
const NONE     ={kind:'',hand:null,power:1,dir:[1,0],target:[0,0,0],r:0,other:null,cap:-1,s:0,t0:0};
/* st (the caller's record for this act, {} when it begins): c, w, a as flesh-moves.ts keeps them (what he commands, how
   fast each is turning, where his limbs were a step ago), kind, ph (what the act is doing now) and pt (since when), k (the
   limb it uses), and what each act keeps; res, the answer, one object per act, made again each call */
function begin(b     ,st     ,o     ){
 if(st.c&&!st.limp)return false;
 sense(b);
 st.c=Float64Array.from(A);st.w=new Float64Array(D3);st.a=Float64Array.from(A);
 st.limp=false;st.ph='';st.pt=o.t;st.kind='';
 return true;
}
/* how near the parts he does it with are to the other's part (m, surface to surface): a hand's solid end (from its wrist
   on past it) or a heel (the end of his shin) against the part named, or against the point if there is no body */
const SEG=new Float64Array(6);
function nearOf(b     ,a     ,foot     ,k     ){
 const p=b.p;
 let ax,ay,az,bx,by,bz,ra;
 if(foot){const i=(k?RAN:LAN)*3;ax=bx=p[i];ay=by=p[i+1];az=bz=p[i+2];ra=b.cr[(k?CC.C_RSK:CC.C_LSK)*2+1];}
 else{
  const w=(k?RWR:LWR)*3,e=(k?REL:LEL)*3,h=b.he;
  ax=p[w];ay=p[w+1];az=p[w+2];bx=p[w]+(p[w]-p[e])*h;by=p[w+1]+(p[w+1]-p[e+1])*h;bz=p[w+2]+(p[w+2]-p[e+2])*h;
  ra=b.cr[(k?CC.C_RFO:CC.C_LFO)*2+1];
 }
 const o=a.other,c=a.cap;
 if(o&&c>=0){
  const j0=CAPS[c][0]*3,j1=CAPS[c][1]*3,q=o.p,fo=c===CC.C_LFO||c===CC.C_RFO;
  const ex=fo?q[j1]+(q[j1]-q[j0])*o.he:q[j1],ey=fo?q[j1+1]+(q[j1+1]-q[j0+1])*o.he:q[j1+1],ez=fo?q[j1+2]+(q[j1+2]-q[j0+2])*o.he:q[j1+2];
  const n=FL.segNear(ax,ay,az,bx,by,bz,q[j0],q[j0+1],q[j0+2],ex,ey,ez);
  const rb=o.cr[c*2]+(o.cr[c*2+1]-o.cr[c*2])*n.t;
  return n.d-ra-rb;
 }
 const T=a.target,n=FL.segNear(ax,ay,az,bx,by,bz,T[0],T[1],T[2],T[0],T[1],T[2]);
 return n.d-ra-(a.r>0?a.r:0);
}
/* and his forearm's whole length, for a frame laid across with it */
function foreNear(b     ,a     ,k     ){
 const o=a.other,c=a.cap;if(!o||!(c>=0))return 9;
 const p=b.p,w=(k?RWR:LWR)*3,e=(k?REL:LEL)*3,q=o.p,j0=CAPS[c][0]*3,j1=CAPS[c][1]*3;
 const n=FL.segNear(p[e],p[e+1],p[e+2],p[w],p[w+1],p[w+2],q[j0],q[j0+1],q[j0+2],q[j1],q[j1+1],q[j1+2]);
 const rb=o.cr[c*2]+(o.cr[c*2+1]-o.cr[c*2])*n.t,ra=b.cr[(k?CC.C_RFO:CC.C_LFO)*2]+(b.cr[(k?CC.C_RFO:CC.C_LFO)*2+1]-b.cr[(k?CC.C_RFO:CC.C_LFO)*2])*n.s;
 return n.d-ra-rb;
}
function resOf(st     ){
 const R=st.res||(st.res={gap:[9,9],touching:false,F:0,landed:null,stage:'',lies:'',near:9});
 R.touching=false;R.F=0;R.landed=null;return R;
}

/* Once every step of the battle while he does it (flesh-men.ts calls it in place of flesh-moves.ts lie()). o: lie()'s
   options (t, dt, conscious, kind, cap, facing, mass, load, strength, world) and o.act = {kind, hand ('l'|'r'|'both'|null;
   for a kick, the leg), power (0..1), dir: [x, y] (a unit along the ground), target: [x, y, z] (the point of the other
   he goes for, on its part's middle line), r (m, that part's radius there), other (the other's body or null), cap (its
   part, flesh.ts parts, or -1), s (how far along it), t0}. st: {} when the act begins, then kept. Returns, for the act,
   {gap: [l, r] (m from each hand, or each foot for a kick or a guard, to the other's part), touching (the hand, forearm or
   heel it works with is on it), F (N: what it presses on it with now; a buck, what bears down on him as he heaves),
   landed: {t, joint ('lWr'|'rWr'|'lAn'|'rAn'), v (m/s towards the part, against the part's own), m (kg behind it)} | null
   (a blow or a kick that met it in the last step), stage (what the act is doing), lies ('back'|'side'|'front')}: one object
   for the act, made again each call. */
function act(b     ,st     ,o     ){
 const R=resOf(st);
 if(!b||b.mode!==2)return R;
 K.stats.calls++;
 if(o.conscious===false){if(!st.limp){b.sk.fill(0);b.gk.fill(0);b.ga=0;st.limp=true;}R.stage='limp';return R;}
 const a=o.act||NONE,dt=o.dt>0?o.dt:1/60,cap=o.cap||ONE,inf=o.kind==='infected',slow=inf?MK.infRate:1;
 if(!begin(b,st,o))sense(b);
 if(st.kind!==a.kind){st.kind=a.kind;st.ph='';st.pt=o.t;st.k=null;st.side=0;st.wx=null;st.f=null;K.stats.acts++;}
 b.gk.fill(0);b.ga=0;
 const own=o.mass>0?o.mass:b.mass,bw=own*FL.K.g*(o.strength>0?o.strength:1)*(inf?MK.infHold:1);
 const pw=a.power>=0&&a.power<=1?a.power:1;
 rates(slow);
 /* where his hand or heel was against the other's part after the last step: what a blow met, what a frame rests on */
 const foot=a.kind==='kick'||a.kind==='guard';
 R.gap[0]=nearOf(b,a,foot,0);R.gap[1]=nearOf(b,a,foot,1);
 if(a.kind==='frame'&&a.other){R.gap[0]=Math.min(R.gap[0],foreNear(b,a,0));R.gap[1]=Math.min(R.gap[1],foreNear(b,a,1));}
 const kk=st.k!=null?st.k:0;R.near=R.gap[kk];
 let F=0;
 switch(a.kind){
  case 'cover':F=cover(b,st,a,bw,cap,pw);break;
  case 'guard':F=guard(b,st,a,bw,cap,pw,slow);break;
  case 'frame':F=frame(b,st,a,bw,cap,pw);break;
  case 'seize':F=seize(b,st,a,bw,cap,pw);break;
  case 'strike':F=strike(b,st,a,bw,cap,pw,o,R);break;
  case 'kick':F=kick(b,st,a,bw,cap,pw,o,R);break;
  case 'buck':F=buck(b,st,a,bw,cap,pw,o);break;
  case 'roll':F=roll(b,st,a,bw,cap,pw,slow);break;
  case 'scramble':F=scramble(b,st,a,bw,cap,pw,o,slow);break;
  default:F=cover(b,st,a,bw,cap,pw);
 }
 /* the effort, as hard as what bears him lets it: what can push over the mass it works on */
 let md=0;for(let i=0;i<NJ;i++)if(b.gk[i]>0)md+=b.m[i];
 b.ga=md>0&&F>0?F/md:0;
 drive(b,st,dt);
 /* what it answers */
 const used=st.k!=null?st.k:0;
 R.stage=st.ph||'';R.lies=MC[2]>.5?'back':MC[2]<-.5?'front':'side';
 if(a.kind==='buck'){R.F=st.ph==='heave'?pressed(b):0;R.touching=R.F>0;}
 else if(foot){
  for(let k=0;k<2;k++)if(R.gap[k]<=K.touch&&(a.kind==='guard'||k===used)){R.touching=true;if(a.other)R.F+=legPush(k);}
 }else{
  for(let k=0;k<2;k++){
   const working=a.kind==='frame'?(a.hand==='both'||k===used):a.kind==='cover'||k===used;
   if(working&&R.gap[k]<=K.touch){R.touching=true;if(a.other)R.F+=armPush(k);}
  }
 }
 return R;
}

root.CinderFleshActs={version:1,K,act};
if(typeof module!=='undefined'&&module.exports)module.exports=root.CinderFleshActs;
})(typeof globalThis!=='undefined'?globalThis:this);
