/* GENERATED from src/flesh-moves.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Flesh and bone: WHAT A LIVING BODY DOES. Going down as a person goes down, lying, and getting up as a person gets up.

   The solid body (flesh.ts) falls as a body falls: with no tone at all it is a dead weight, which is right for a man
   knocked senseless and wrong for one who is awake. A man who is awake does things on the way down, in an order and at
   times that have been measured, and he gets up by a sequence of things he does with named limbs. This file says what
   those things are. It has no battle in it: it reads and writes one body of flesh.ts and a plain record the caller keeps
   for that body, so it runs the same in the page, in a worker and under node, and like flesh.ts it uses only + - * /
   and square roots.

   IT ADDS NO FORCE TO A FALL. A fall is gravity and what pushed him. What is added is what his muscles do, and that is
   said in the solver's own two terms:
     a SHAPE he means to be in and how hard each joint is held to it (CinderFlesh.shape): this pulls no joint without
       pushing the rest of him the other way, so it cannot move his centre or turn him as a whole;
     an EFFORT towards a place in the world (b.goal, b.gk, b.ga): only while getting up, and only from something that
       bears him. A hand or a knee that is not on the ground cannot push.

   THE SHAPE IS HIS OWN. It is never a table of coordinates. It is eleven directions, each of one part against the part
   it hangs from (his chest against his hips, his head against his chest, each upper arm and forearm against his chest,
   each thigh and shin against his hips), laid out along his own bones as they were measured when he was let go.
   What he means to do is a goal for each direction. The direction he commands then moves towards its goal as a limb
   moves: it gathers speed no faster than his muscles can swing that limb, and slows in time to stop there (the two
   halves of a reach: DeGoede et al. 2001 timed a hand from thigh to shoulder height at 0.28 s). It is not eased from
   one pose to another: a limb in the way of the ground, another body or its own weight does not get there.

   A MUSCLE IS FINITE. Each part is held with a tone worked from the force that limb can bear (K: an arm about 0.7 of
   his weight at the hand, a leg 1.2), so that it holds with that force when it is K.give off where he wants it; and what
   he commands is never kept further than that from where the limb really is. So a limb loaded past its strength gives
   way, and goes on resisting with all it has while it gives: the arms that meet the ground bend and take his speed off
   (DeGoede and Ashton-Miller 2002, 2003) and do not throw him back up; a hurt limb (capacity under 1) gives sooner; one
   with none hangs.

   Timings and where they are from (PubMed): Hsiao and Robinovitch 1998, J Biomech 31:1 (doi 10.1016/s0021-9290(97)00114-0:
   backward falls, wrist and pelvis reach the ground 38 ms apart on average; the trunk turns in sideways falls);
   Robinovitch et al. 2005, J Gerontol A 60:1553 (doi 10.1093/gerona/60.12.1553: hands in place 0.53 s after a cue falling
   forward, 0.66 s sideways; wrist down at 0.68 s, pelvis at 0.72 s); DeGoede et al. 2001, J Gerontol A 56:M584
   (doi 10.1093/gerona/56.9.m584); DeGoede and Ashton-Miller 2002, J Biomech 35:843 (doi 10.1016/s0021-9290(02)00011-8)
   and 2003, J Biomech 36:413 (doi 10.1016/s0021-9290(02)00396-2); Tan et al. 2006, J Biomech 39:1804
   (doi 10.1016/j.jbiomech.2005.05.016); van den Kroonenberg et al. 1996, J Biomech 29:807 (doi 10.1016/0021-9290(95)00134-4);
   Feldman and Robinovitch 2007, J Biomech 40:2612 (doi 10.1016/j.jbiomech.2007.01.019); McIlroy and Maki 1995, Neurosci
   Lett 184:177 (doi 10.1016/0304-3940(94)11200-3); VanSant 1988, Phys Ther 68:185 (doi 10.1093/ptj/68.2.185); Schwickert
   et al. 2016, Aging Clin Exp Res 28:277 (doi 10.1007/s40520-015-0397-1). EST marks a reasoned guess. */
(function(root     ){
'use strict';
if(root.CinderFleshMoves&&root.CinderFleshMoves.version)return;
if(!root.CinderFlesh&&typeof require==='function'&&typeof module==='object'){try{require('./flesh.js');}catch(e){}}
const FL=root.CinderFlesh;if(!FL)return;
const sqrt=Math.sqrt,abs=Math.abs;
const NJ=16,N3=48,JJ=FL.joints;
const PEL=JJ.PEL,CHE=JJ.CHE,NEC=JJ.NEC,HEA=JJ.HEA,LSH=JJ.LSH,LEL=JJ.LEL,LWR=JJ.LWR,RSH=JJ.RSH,REL=JJ.REL,RWR=JJ.RWR,
 LHI=JJ.LHI,LKN=JJ.LKN,LAN=JJ.LAN,RHI=JJ.RHI,RKN=JJ.RKN,RAN=JJ.RAN;
/* the eleven directions: his chest's up and its right (in his hips' frame), his head, each upper arm and forearm (in
   his chest's frame), each thigh and shin (in his hips' frame) */
const ND=11,D3=33,TU=0,TR=1,HD=2,LU=3,LF=4,RU=5,RF=6,LT=7,LS=8,RT=9,RS=10;

const K     ={
 /* ---- the fall ---- */
 react:.12,        // s from losing his feet to the first thing his muscles do about it. McIlroy and Maki 1995: the
                   //   shoulders answer as early as the ankles' own automatic responses (about a tenth of a second); EST
 feelFor:.3,       // s: which way he is going is where his chest is off his feet now plus where this much of its speed
 feelDir:.08,      //   will put it, and (m) the caller's own word for it, which decides when he has hardly moved. EST
 upright:.5,       // the cosine of the lean of his hips past which "the way I face" no longer means anything to him
 /* how fast a part can be swung: the angle gathers speed at this rate (rad/s2) up to this speed (rad/s) */
 armAcc:55,armVel:7,    // DeGoede et al. 2001: a hand from thigh to shoulder height in 0.279 s. That is about 0.6 m, half of it
                        //   speeding up and half slowing: 4 x 0.6 / 0.279^2 = 31 m/s2 and 4.3 m/s at the hand, on an arm 0.57 m long
 legAcc:40,legVel:9,    // EST: a leg has about five times an arm's inertia about its joint and three times its muscle
 trunkAcc:25,trunkVel:4,// EST: a trunk curls in about a third of a second
 headAcc:60,headVel:8,  // EST: a head is light on a strong neck
 /* how hard he can hold: the force at the far end of the limb, as a share of his weight */
 armF:.7,          // one arm at its hand. DeGoede and Ashton-Miller 2002: the hand takes 0.65 to 1.7 of body weight at its
                   //   peak in a forward fall; a one-armed press-up is about 0.7. The lower end, which he can keep up
 legF:1.2,         // one leg at its foot. EST: a trained man squats about 1.5 of his weight on his back: 2.4 through two legs
 neckF:.28,        // his neck, at his head: about 220 N for an 80 kg man. EST (measured neck strength 150 to 250 N)
 fallLegF:.2,      // one leg while he is going down: he lets them fold and brakes with them. Worked from the hips' speed at
                   //   the ground: 2.75 m/s sideways (van den Kroonenberg et al. 1996) against 4.0 for hips dropped 0.83 m,
                   //   so about half the drop's energy is taken on the way: 0.37 of his weight over two legs
 posture:.5,       // of those, what a standing man who has not yet reacted is holding with. EST
 trunkTone:.2,     // how hard his trunk's own shape is held (the solver's tone, 0 to 1). EST: the trunk is the base his
 trunkGive:.06,    //   limbs work from, so it is the stiffest thing in him; and (rad) how far it is forced before it gives
 give:.15,         // rad: a limb is holding with all it has when it is this far from where he wants it, and what he
                   //   commands is kept no further than this from where it is. EST: about 9 degrees
 toneMax:.6,       // the most tone the working gives any part (the solver's 1 is a statue)
 damp:.5,          // the share of critical damping his muscles add to a part's own swing (a muscle resists being
                   //   stretched fast). EST
 armReach:.975,    // how far his hand is from his shoulder when he puts it out, of the arm's length: an elbow bent about
                   //   25 degrees. DeGoede and Ashton-Miller 2002: each degree of bend takes 0.9 % off the hand's peak force
 handAhead:.15,    // m: near the ground a hand goes for the ground under its own shoulder and this much the way he is going. EST
 handNear:.1,handLook:.12,handV:1.5,   // m, s and m/s: from a hand's breadth off the ground, or this long before his wrist
                   //   would meet it, the place his hand is sent comes down no faster than handV: his elbow starts to give before
                   //   the ground is met. Tan et al. 2006: the wrist meets the ground at 1.3 m/s falling forward and 2.0 to 2.3
                   //   backward, well under the 3.2 to 3.6 it reaches on the way down
 armBack:.8,       // the most of an arm's reach that can be behind him (the solver stops the upper arm 55 degrees back)
 /* an infected body does none of it (see fall()) */
 infHold:.6,       // of a standing man's hold, what one of the infected keeps in the shape it had. EST
 /* ---- lying ---- */
 lieF:.35,         // of his strength, what a man lying awake holds himself with. EST
 lieHead:.45,      // how far his head is held off the line of his trunk, away from the ground (the tangent: 24 degrees). EST
 lieLow:.3,        // m: with his chest higher than this over the ground (to 0.45), or his trunk more than a third of the way
 lieUp:.35,        //   upright (the sine of its slope, to 0.6), he is not lying but propped (sitting, on his hands and
                   //   knees), and he stays as he is. EST
 lieAcc:8,lieVel:1.5,   // rad/s2 and rad/s: how fast a man who is down moves a part into place. EST: about a second to settle
 landV:.6,landFor:.1,   // m/s and s: something of his trunk or a knee on the ground and his hips and chest this slow for
                        //   this long: his fall is over and he holds himself as a man who is down does
 stats:{falls:0,lies:0,rises:0,calls:0}
};

/* ---- scratch (one body at a time) ------------------------------------------------------------------------------------ */
const MP=new Float64Array(9),MC=new Float64Array(9);       // his hips' frame and his chest's: forward, right, up (world)
const A=new Float64Array(D3),G=new Float64Array(D3),E=new Float64Array(D3);   // as he is, as he means, as his muscles pull
const SH=new Float64Array(N3),TN=new Float64Array(NJ);
const ACC=new Float64Array(ND),VEL=new Float64Array(ND),FOR=new Float64Array(ND),SK=new Float64Array(ND);
const HL=new Float64Array(6),SL=new Float64Array(6);       // his hips in his pelvis's frame, his shoulders in his chest's
const ONE={lArm:1,rArm:1,lLeg:1,rLeg:1};
let TRUNK=.2;

/* a part's own axes from four of its joints, as flesh.ts makes them (frame()): rows forward, right, up */
function frameOf(p     ,lo     ,hi     ,l     ,r     ,M     ){
 let ux=p[hi*3]-p[lo*3],uy=p[hi*3+1]-p[lo*3+1],uz=p[hi*3+2]-p[lo*3+2];
 let n=sqrt(ux*ux+uy*uy+uz*uz);if(n<1e-6)return false;ux/=n;uy/=n;uz/=n;
 let rx=p[r*3]-p[l*3],ry=p[r*3+1]-p[l*3+1],rz=p[r*3+2]-p[l*3+2];
 const d=rx*ux+ry*uy+rz*uz;rx-=d*ux;ry-=d*uy;rz-=d*uz;
 n=sqrt(rx*rx+ry*ry+rz*rz);if(n<1e-6)return false;rx/=n;ry/=n;rz/=n;
 M[0]=ry*uz-rz*uy;M[1]=rz*ux-rx*uz;M[2]=rx*uy-ry*ux;M[3]=rx;M[4]=ry;M[5]=rz;M[6]=ux;M[7]=uy;M[8]=uz;
 return true;
}
/* the direction from joint a to joint c, in the frame M, into A at i */
function dirOf(p     ,a     ,c     ,M     ,i     ){
 let x=p[c*3]-p[a*3],y=p[c*3+1]-p[a*3+1],z=p[c*3+2]-p[a*3+2];const n=sqrt(x*x+y*y+z*z);
 if(n<1e-9)return;x/=n;y/=n;z/=n;
 const o=i*3;A[o]=x*M[0]+y*M[1]+z*M[2];A[o+1]=x*M[3]+y*M[4]+z*M[5];A[o+2]=x*M[6]+y*M[7]+z*M[8];
}
/* As he is: his two frames, the eleven directions, and where his hips and shoulders sit in their blocks. */
function sense(b     ){
 const p=b.p;
 frameOf(p,PEL,CHE,LHI,RHI,MP);frameOf(p,CHE,NEC,LSH,RSH,MC);
 A[0]=MC[6]*MP[0]+MC[7]*MP[1]+MC[8]*MP[2];A[1]=MC[6]*MP[3]+MC[7]*MP[4]+MC[8]*MP[5];A[2]=MC[6]*MP[6]+MC[7]*MP[7]+MC[8]*MP[8];
 A[3]=MC[3]*MP[0]+MC[4]*MP[1]+MC[5]*MP[2];A[4]=MC[3]*MP[3]+MC[4]*MP[4]+MC[5]*MP[5];A[5]=MC[3]*MP[6]+MC[4]*MP[7]+MC[5]*MP[8];
 dirOf(p,NEC,HEA,MC,HD);dirOf(p,LSH,LEL,MC,LU);dirOf(p,LEL,LWR,MC,LF);dirOf(p,RSH,REL,MC,RU);dirOf(p,REL,RWR,MC,RF);
 dirOf(p,LHI,LKN,MP,LT);dirOf(p,LKN,LAN,MP,LS);dirOf(p,RHI,RKN,MP,RT);dirOf(p,RKN,RAN,MP,RS);
 for(let k=0;k<2;k++){
  const h=(k?RHI:LHI)*3,s=(k?RSH:LSH)*3,o=k*3;
  let x=p[h]-p[PEL*3],y=p[h+1]-p[PEL*3+1],z=p[h+2]-p[PEL*3+2];
  HL[o]=x*MP[0]+y*MP[1]+z*MP[2];HL[o+1]=x*MP[3]+y*MP[4]+z*MP[5];HL[o+2]=x*MP[6]+y*MP[7]+z*MP[8];
  x=p[s]-p[CHE*3];y=p[s+1]-p[CHE*3+1];z=p[s+2]-p[CHE*3+2];
  SL[o]=x*MC[0]+y*MC[1]+z*MC[2];SL[o+1]=x*MC[3]+y*MC[4]+z*MC[5];SL[o+2]=x*MC[6]+y*MC[7]+z*MC[8];
 }
}
/* The shape those eleven directions make along his own bones: sixteen joints in his hips' frame (x forward, y to his
   right, z up his spine), which is the frame flesh.ts wants a shape in. */
function build(b     ,e     ){
 const L=b.L,s=SH,a=L[0];
 s[0]=s[1]=s[2]=0;s[CHE*3]=0;s[CHE*3+1]=0;s[CHE*3+2]=a;
 s[LHI*3]=HL[0];s[LHI*3+1]=HL[1];s[LHI*3+2]=HL[2];s[RHI*3]=HL[3];s[RHI*3+1]=HL[4];s[RHI*3+2]=HL[5];
 /* his chest's axes in his hips' frame: up as commanded, right squared to it, forward = right x up */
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

/* ---- a direction moved as a limb is moved ------------------------------------------------------------------------------ */
/* The commanded direction c (at i) turns towards its goal g: its speed of turning changes by no more than acc x dt, is
   never more than vmax, and is never more than it can lose again before the goal (v^2 = 2 acc x the angle left). The
   angle is taken from the chord between the two directions: 2 asin(c/2) = c + c^3/24 + 3c^5/640. */
function slew(c     ,w     ,g     ,i     ,acc     ,vmax     ,dt     ){
 const o=i*3;let dx=c[o],dy=c[o+1],dz=c[o+2];
 let ex=g[o]-dx,ey=g[o+1]-dy,ez=g[o+2]-dz;const ch=sqrt(ex*ex+ey*ey+ez*ez);
 const dp=ex*dx+ey*dy+ez*dz;ex-=dp*dx;ey-=dp*dy;ez-=dp*dz;
 let en=sqrt(ex*ex+ey*ey+ez*ez);
 if(en<1e-7&&ch>1){ex=dy-dz;ey=dz-dx;ez=dx-dy;const q=ex*dx+ey*dy+ez*dz;ex-=q*dx;ey-=q*dy;ez-=q*dz;en=sqrt(ex*ex+ey*ey+ez*ez);}   // straight behind: any way round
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
/* v (at i) kept within the chord cap of where the limb is (a at i): true if it had to be brought in */
function within(v     ,a     ,i     ,cap     ){
 const o=i*3,ex=v[o]-a[o],ey=v[o+1]-a[o+1],ez=v[o+2]-a[o+2],ch=sqrt(ex*ex+ey*ey+ez*ez);
 if(ch<=cap)return false;
 const k=cap/ch,x=a[o]+ex*k,y=a[o+1]+ey*k,z=a[o+2]+ez*k,n=1/sqrt(x*x+y*y+z*z);
 v[o]=x*n;v[o+1]=y*n;v[o+2]=z*n;return true;
}
/* the tone that makes a limb hold with force F (N) when it is K.give off: the solver pulls a part of mass m with
   m x (shape / h) x tone for each metre it is from its place, and K.give of angle at the end of a bone l long is l x give */
function toneOf(F     ,m     ,l     ){
 if(!(F>0))return 0;
 const t=F/(m*(FL.K.shape/FL.K.h)*l*K.give);
 return t>K.toneMax?K.toneMax:t;
}
/* What his muscles do this step: each commanded direction moved towards its goal, given way where the limb is forced,
   the shape built and handed to the solver with the tones his strength allows. Reads G, ACC, VEL, FOR, TRUNK. */
function drive(b     ,st     ,dt     ){
 const c=st.c,w=st.w,pa=st.a,m=b.m,L=b.L,w2=FL.K.shape/FL.K.h;
 SK[TU]=SK[TR]=TRUNK;
 SK[HD]=toneOf(FOR[HD],m[HEA],L[2]);
 SK[LU]=toneOf(FOR[LU],m[LEL]+m[LWR],L[5]);SK[LF]=toneOf(FOR[LF],m[LWR],L[6]);
 SK[RU]=toneOf(FOR[RU],m[REL]+m[RWR],L[7]);SK[RF]=toneOf(FOR[RF],m[RWR],L[8]);
 SK[LT]=toneOf(FOR[LT],m[LKN]+m[LAN],L[11]);SK[LS]=toneOf(FOR[LS],m[LAN],L[12]);
 SK[RT]=toneOf(FOR[RT],m[RKN]+m[RAN],L[13]);SK[RS]=toneOf(FOR[RS],m[RAN],L[14]);
 for(let i=0;i<ND;i++){
  const o=i*3,cap=i<2?K.trunkGive:K.give;
  if(!(SK[i]>0)){
   /* a part with nothing in it: what he commands is where it hangs, so nothing jumps when it has something again */
   c[o]=A[o];c[o+1]=A[o+1];c[o+2]=A[o+2];w[o]=w[o+1]=w[o+2]=0;E[o]=A[o];E[o+1]=A[o+1];E[o+2]=A[o+2];continue;
  }
  slew(c,w,G,i,ACC[i],VEL[i],dt);
  if(within(c,A,i,cap)){w[o]*=.7;w[o+1]*=.7;w[o+2]*=.7;}
  /* his muscles resist being moved fast: the pull is taken back by the part's own speed of turning. Only for parts
     whose swing is slow enough for a step of the battle to follow (their own frequency x dt under about 1) */
  const om=sqrt(w2*SK[i]),k=om*dt,f=k<.5?1:k<1.5?1.5-k:0,tau=f*2*K.damp/om/dt;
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
/* goals: a direction (not yet unit) into G at i */
function aim(i     ,x     ,y     ,z     ){const n=sqrt(x*x+y*y+z*z)||1,o=i*3;G[o]=x/n;G[o+1]=y/n;G[o+2]=z/n;}
/* Two bones to a hand or a foot. From the joint the limb hangs from, the unit aim (ax, ay, az) to a point d away; the
   middle joint (elbow, knee) lies off that line towards the pole (px, py, pz). The two bones' directions go into G at
   i and j. The law of cosines: cos(at the top) = (l1^2 + d^2 - l2^2) / (2 l1 d). */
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
/* every part swung at its own rate */
function rates(){
 ACC[TU]=ACC[TR]=K.trunkAcc;VEL[TU]=VEL[TR]=K.trunkVel;ACC[HD]=K.headAcc;VEL[HD]=K.headVel;
 for(let i=LU;i<=RF;i++){ACC[i]=K.armAcc;VEL[i]=K.armVel;}
 for(let i=LT;i<=RS;i++){ACC[i]=K.legAcc;VEL[i]=K.legVel;}
}
/* how hard each limb holds: the forces (N) for his neck, an arm and a leg, less what a hurt limb has lost */
function hold(neck     ,arm     ,leg     ,cap     ){
 FOR[HD]=neck;FOR[LU]=FOR[LF]=arm*cap.lArm;FOR[RU]=FOR[RF]=arm*cap.rArm;FOR[LT]=FOR[LS]=leg*cap.lLeg;FOR[RT]=FOR[RS]=leg*cap.rLeg;
}

/* ---- the record the caller keeps --------------------------------------------------------------------------------------- */
/* st: {c, w: what he commands and how fast each is turning; a: where his limbs were a step ago; c0: the shape he had
   when this began; mode: 'fall' | 'lie' | 'rise'; t0: when the fall began; limp: he has no tone}. Made at the first
   call from the pose he is in, so nothing he does starts with a jump. */
function begin(b     ,st     ,o     ){
 if(st.c&&!st.limp)return false;
 sense(b);
 st.c=Float64Array.from(A);st.w=new Float64Array(D3);st.a=Float64Array.from(A);st.c0=Float64Array.from(A);
 st.limp=false;st.mode=null;st.t0=o.t;
 return true;
}
/* Senseless or dead: no tone and no effort. The solver's own fall. */
function limp(b     ,st     ){
 if(st.limp)return;
 b.sk.fill(0);b.gk.fill(0);b.ga=0;st.limp=true;st.mode=null;
}
function quiet(b     ){b.ga=0;b.gk.fill(0);}

/* ---- going down --------------------------------------------------------------------------------------------------- */
/* Which way he is going, as he feels it: where his chest is off his feet and where its speed is taking it, in his own
   heading (x: forward, y: to his right). Kept from the last moment his hips were upright enough to have a heading. */
function feel(b     ,st     ,o     ){
 const p=b.p,v=b.v,d=o.dir||o.facing;
 if(st.tx!==undefined&&MP[8]<K.upright)return;
 const fx=(p[LAN*3]+p[RAN*3])*.5,fy=(p[LAN*3+1]+p[RAN*3+1])*.5;
 let tx=p[CHE*3]-fx+(v[CHE*3]-(v[LAN*3]+v[RAN*3])*.5)*K.feelFor+d[0]*K.feelDir;
 let ty=p[CHE*3+1]-fy+(v[CHE*3+1]-(v[LAN*3+1]+v[RAN*3+1])*.5)*K.feelFor+d[1]*K.feelDir;
 let n=sqrt(tx*tx+ty*ty);if(n<1e-5){tx=d[0];ty=d[1];n=sqrt(tx*tx+ty*ty)||1;}
 tx/=n;ty/=n;
 let hx=MP[0],hy=MP[1];n=sqrt(hx*hx+hy*hy);
 if(n<.2){hx=o.facing[0];hy=o.facing[1];n=sqrt(hx*hx+hy*hy)||1;}
 hx/=n;hy/=n;
 st.wx=tx;st.wy=ty;st.tx=tx*hx+ty*hy;st.ty=-tx*hy+ty*hx;
}
/* the three things a leg, an arm, a trunk and a head do, for a fall backward, forward and to the side they are on:
   directions in the frame of the part they hang from (x forward, y to his right, z up), for his RIGHT side */
const SIT=[.990,.12,.087, -.174,0,-.985];       // backward: he sits back. Hip bent 95 degrees, knee 105
const KNL=[.42,.10,-.90, -.906,0,-.423];        // forward: a knee comes down first. Hip 25, knee 90
const SID=[.86,.14,-.49, -.5,0,-.866];          // sideways: his knees fold. Hip 60, knee 90
/* Once every step of the battle while he goes down. */
function fall(b     ,st     ,o     ){
 if(!b||b.mode!==2)return;
 K.stats.calls++;
 if(o.conscious===false){limp(b,st);return;}
 const dt=o.dt>0?o.dt:1/60,inf=o.kind==='infected',cap=o.cap||ONE;
 if(begin(b,st,o))K.stats.falls++;else sense(b);
 if(st.mode!=='fall'){st.mode='fall';st.t0=o.t;st.c0.set(A);st.tx=undefined;st.landed=null;st.cl=null;st.slow=0;}
 quiet(b);
 const own=o.mass>0?o.mass:b.mass,bw=own*FL.K.g*(o.strength>0?o.strength:1),age=o.t-st.t0,L=b.L;
 rates();TRUNK=K.trunkTone;
 feel(b,st,o);
 if(st.landed==null){
  const v=b.v,sp=b.sup,P=PEL*3,C=CHE*3,lv=K.landV*K.landV;
  const borne=sp[PEL]||sp[LHI]||sp[RHI]||sp[CHE]||sp[LSH]||sp[RSH]||sp[LKN]||sp[RKN];
  if(borne&&v[P]*v[P]+v[P+1]*v[P+1]+v[P+2]*v[P+2]<lv&&v[C]*v[C]+v[C+1]*v[C+1]+v[C+2]*v[C+2]<lv){
   st.slow=(st.slow||0)+dt;if(st.slow>=K.landFor){st.landed=o.t;st.cl=Float64Array.from(st.c);}
  }else st.slow=0;
 }
 if(st.landed!=null){
  rest(b,st,bw*(inf?K.infHold:1),cap);
 }else if(inf){
  /* One of the infected does not protect itself. Guarding a head, putting hands out and sitting back are things a body
     does to save itself, and what the sickness has left of it does not: it keeps the shape it had (reaching for what
     it wants), held with what is left of a standing body's tone, and goes over as it stands. EST */
  for(let j=0;j<D3;j++)G[j]=st.c0[j];
  hold(K.neckF*bw*K.infHold,K.armF*bw*K.infHold,K.legF*bw*K.infHold,cap);TRUNK=K.trunkTone*K.infHold;
 }else if(age<K.react){
  /* he has not yet answered it: he is still the shape he was, held as a standing man holds himself */
  for(let j=0;j<D3;j++)G[j]=st.c0[j];
  hold(K.neckF*bw*K.posture,K.armF*bw*K.posture,K.legF*bw*K.posture,cap);
 }else{
  const tx=st.tx,ty=st.ty,wb=tx<0?tx*tx:0,wf=tx>0?tx*tx:0,ws=ty*ty,sy=ty<0?-1:1;
  /* his trunk bends away from the ground that is coming: curled forward going back (35 degrees), arched a little
     going forward (15), bent to the far side going sideways (20), and turned a third of the way to face a fall to the
     side (Hsiao and Robinovitch 1998) */
  aim(TU,wb*.574-wf*.259,-sy*ws*.342,wb*.819+wf*.966+ws*.940);
  aim(TR,-sy*ws*.5,1,0);
  /* his head goes the same way: chin on his chest going back (40), lifted going forward (30), tilted up going sideways */
  aim(HD,wb*.643-wf*.5,-sy*ws*.5,wb*.766+wf*.866+ws*.866);
  /* his legs fold: he sits back, or comes down on a knee, or lets his knees go */
  for(let k=0;k<2;k++){
   const s=k?1:-1,T=k?RT:LT;
   aim(T,wb*SIT[0]+wf*KNL[0]+ws*SID[0],s*(wb*SIT[1]+wf*KNL[1]+ws*SID[1]),wb*SIT[2]+wf*KNL[2]+ws*SID[2]);
   aim(T+1,wb*SIT[3]+wf*KNL[3]+ws*SID[3],0,wb*SIT[5]+wf*KNL[5]+ws*SID[5]);
  }
  /* his hands go out the way he is going, before he gets there: behind and a little out going back (as far behind as a
     shoulder goes), in front of his chest going forward, the near arm out to the side and the far one across his
     front going sideways. Near the ground each hand goes for the ground itself. */
  for(let k=0;k<2;k++){
   const s=k?1:-1,U=k?RU:LU,near=s*sy>0?1:0,sh=(k?RSH:LSH)*3,l1=L[k?7:5],l2=L[k?8:6];
   let ax=-wb*.80+wf*.94+ws*(near?.10:.62),ay=s*(wb*.25+wf*.10)+ws*(near?s*.92:-s*.62),az=-wb*.54-wf*.34-ws*(near?.37:.48);
   let n=sqrt(ax*ax+ay*ay+az*az)||1;ax/=n;ay/=n;az/=n;
   const hs=b.p[sh+2]-b.gz[k?RSH:LSH],reach=l1+l2,wg=hs>1.3*reach?0:hs<.7*reach?1:(1.3*reach-hs)/(.6*reach);
   let D=K.armReach*reach;
   if(wg>0&&b.eased){
    /* the ground under his shoulder, and a little the way he is going: from his shoulder, in his chest's frame. In
       the last moments the place his wrist is sent is no more than K.handV x dt lower than it is */
    const wr=k?RWR:LWR,hw=b.p[wr*3+2]-b.gz[wr],vd=-b.v[wr*3+2],soft=hw>b.rj[wr]+.015&&hw<K.handNear+(vd>0?vd*K.handLook:0);
    const gx=st.wx*K.handAhead,gy=st.wy*K.handAhead,gz=soft?hw-K.handV*dt-hs:-hs;
    let cx=gx*MC[0]+gy*MC[1]+gz*MC[2],cy=gx*MC[3]+gy*MC[4]+gz*MC[5],cz=gx*MC[6]+gy*MC[7]+gz*MC[8];
    n=sqrt(cx*cx+cy*cy+cz*cz)||1;cx/=n;cy/=n;cz/=n;
    if(soft&&n<D)D=n;
    ax+=(cx-ax)*wg;ay+=(cy-ay)*wg;az+=(cz-az)*wg;n=sqrt(ax*ax+ay*ay+az*az)||1;ax/=n;ay/=n;az/=n;
   }
   if(ax<-K.armBack){const r=sqrt((1-K.armBack*K.armBack)/(ay*ay+az*az+1e-9));ax=-K.armBack;ay*=r;az*=r;}
   twoBone(U,U+1,ax,ay,az,D,l1,l2,-.4,s,-.3);
  }
  hold(K.neckF*bw,K.armF*bw,K.fallLegF*bw,cap);
  /* a shin whose knee is already on the ground is let lie */
  if(b.sup[LKN])FOR[LS]*=.1;if(b.sup[RKN])FOR[RS]*=.1;
 }
 drive(b,st,dt);
}

/* ---- lying ---------------------------------------------------------------------------------------------------------- */
/* Once every step of the battle while he lies. Awake, he does not lie as he fell: he keeps his head off the ground,
   draws his arms in (over his chest on his back, his forearms under him on his front, which is where getting up starts
   from) and lets his legs lie a little bent. All of it gently: K.lieF of his strength. */
function lie(b     ,st     ,o     ){
 if(!b||b.mode!==2)return;
 K.stats.calls++;
 if(o.conscious===false){limp(b,st);return;}
 const dt=o.dt>0?o.dt:1/60,cap=o.cap||ONE;
 if(!begin(b,st,o))sense(b);
 if(st.mode!=='lie'){st.mode='lie';st.t1=o.t;K.stats.lies++;if(!st.cl)st.cl=Float64Array.from(st.c);}
 quiet(b);
 const own=o.mass>0?o.mass:b.mass,bw=own*FL.K.g*(o.strength>0?o.strength:1);
 rates();
 rest(b,st,bw*(o.kind==='infected'?K.infHold:1),cap);
 drive(b,st,dt);
}
/* a hand on the ground: its wrist borne, or the end of the hand (which runs on past the wrist) down */
function handDown(b     ,k     ){
 const wr=k?RWR:LWR,el=(k?REL:LEL)*3,o=wr*3,p=b.p;
 return b.sup[wr]===1||(b.touch[wr]&3)!==0||p[o+2]+(p[o+2]-p[el+2])*b.he<b.gz[FL.NP+k]+.04;
}
/* How a man who is down holds himself (the goals and the forces; drive() does it). Sets G, FOR, TRUNK.
   Lying, he does not stay as he fell: his head is held off the ground, his arms come in (over his chest on his back,
   his forearms under him on his front, which is where getting up starts from) and his legs lie a little bent, all of
   it gently (K.lieF of his strength). Propped (sitting where he sat down, or on his hands and knees), he stays in the shape he
   landed in (st.cl), and what bears him holds with all it has. */
function rest(b     ,st     ,bw     ,cap     ){
 const c=st.cl||st.c,hc=b.p[CHE*3+2]-b.gz[CHE],up=MC[8];
 let prop=hc<=K.lieLow?0:hc>=K.lieLow+.15?1:(hc-K.lieLow)/.15;
 {const q=up<=K.lieUp?0:up>=K.lieUp+.25?1:(up-K.lieUp)/.25;if(q>prop)prop=q;}
 for(let i=0;i<ND;i++){if(i!==HD){ACC[i]=K.lieAcc;VEL[i]=K.lieVel;}}
 /* where the ground is, in his chest's frame: ahead of him (he is on his front), behind him, to a side, or down his
    trunk (he is upright) */
 const gx=-MC[2],gy=-MC[5],gu=MC[8],pr=gx>0?gx*gx:0,su=gx<0?gx*gx:0,sd=gy*gy;
 const lying=(1-gu*gu)*(1-prop),keep=1-lying,q=lying/(pr+su+sd+1e-9);
 const mix=(i     ,x     ,y     ,z     )=>{const o=i*3,n=sqrt(x*x+y*y+z*z)||1;aim(i,x/n*lying+c[o]*keep,y/n*lying+c[o+1]*keep,z/n*lying+c[o+2]*keep);};
 mix(TU,0,0,1);mix(TR,0,1,0);
 aim(HD,-gx*K.lieHead,-gy*K.lieHead,1);
 for(let k=0;k<2;k++){
  const s=k?1:-1,U=k?RU:LU,T=k?RT:LT;
  mix(U,su*.25+pr*.15+sd*.3,s*(su*.35+pr*.80+sd*.3),-(su*.9+pr*.58+sd*.9));
  mix(U+1,su*.75+pr*.35+sd*.8,-s*(su*.45+pr*.30+sd*.3),su*.5+pr*.89+sd*.5);
  mix(T,su*.34+pr*.05+sd*.64,s*(su*.12+pr*.10+sd*.05),-(su*.93+pr*.99+sd*.77));
  mix(T+1,-(su*.17+pr*.09+sd*.34),0,-(su*.98+pr*1+sd*.94));
 }
 const soft=K.lieF+(1-K.lieF)*prop;
 TRUNK=K.trunkTone*soft;
 hold(K.neckF*bw,K.armF*bw*soft,K.legF*bw*soft,cap);       // his neck never slackens: his head is kept off the ground
 for(let k=0;k<2;k++){
  /* an arm that bears him holds with all it has; a shin whose knee is on the ground is let lie */
  if(handDown(b,k)||b.sup[k?REL:LEL]){const f=K.armF*bw*(k?cap.rArm:cap.lArm);FOR[k?RU:LU]=FOR[k?RF:LF]=f;}
  if(b.sup[k?RKN:LKN])FOR[k?RS:LS]*=.1;
 }
}

function canRise(b     ,st     ,o     ){return null;}
function rise(b     ,st     ,o     ){return{done:false,stage:'none',k:0,cannot:null       };}

root.CinderFleshMoves={version:1,K,fall,lie,rise,canRise};
if(typeof module!=='undefined'&&module.exports)module.exports=root.CinderFleshMoves;
})(typeof globalThis!=='undefined'?globalThis:this);
