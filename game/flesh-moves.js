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
 /* ---- getting up ---- */
 upBase:.4,upP:[8,5],com:.95,push:.83,   // the battle's law for getting up (locomotion.ts LOCO.post): a unit of body height
                   //   takes upBase + M g com / P s, below the kneel `push` s more; P = (8 + 5 fitness) W per kg of him
 fit:.6,           // the standard man's fitness (locomotion.ts capsFor, without a heart to ask)
 upGain:12,        // 1/s: the effort's own spring: a part is brought to the speed wanted in about 1/(2 x 12) s. EST
 near:.25,         // s: a block of his trunk slows as it nears its place, going there at (how far) / near. EST
 turnW:3,          // rad/s: the most his trunk turns over: from his back to his front in about a second. EST
 hipsLag:.8,       // his hips turn over a little behind his shoulders: the shoulders lead a roll. EST
 bear:.02,         // m: a hand, a knee or a foot this near the ground bears on it (the solver's touch is of one step only)
 hookT:[.75,.35,-.55],hookS:[-.75,.1,-.65],   // his thigh and shin as he rolls, in his hips' frame (forward, right
                   //   towards the way he rolls, up): knees up and bent, the far one across. EST
 turnF:.5,         // of his weight, what his trunk turns over with while his shoulder or hip it turns on is on the ground. EST
 footSlip:.05,     // m: his forward foot pushed further than this from its place is put back to it. EST
 overFeet:.08,     // m: his centre of mass this far behind his forward foot, his weight is over his feet and knee and
                   //   his hands can leave the ground. EST
 hipsOver:.35,     // his hips facing further down than this (of straight down): they are over onto his front. EST
 reachF:.3,        // of an arm's bearing force, what it moves with while it only reaches and swings. EST
 over:.1,          // his chest facing no more up than this (of straight up): he is past his side, his far hand goes down. EST
 shift:.8,         // m/s: the most his trunk moves along the ground while he gets up. EST
 kneeF:.6,         // of a leg's push, what a knee on the ground pushes with (his hip's muscles, not his knee's). EST
 weight:.25,       // of his own weight: another body pressing on him harder than this, he cannot get up until it is off. EST
 held:1,           // of his own weight: held harder than this, he cannot get up against it. EST
 legMin:.15,       // a leg with less than this left cannot bear him: with neither, he cannot get up. EST
 doneMax:.12,doneArm:.3,doneMean:.08,doneV:.5,   // m, m, m and m/s: his trunk, head and legs within doneMax of the
                   //   pose he ends in, his arms within doneArm, on average within doneMean, his centre slower than
                   //   doneV: he is up, and the solver's take() is a small step. EST
 stageMax:2.5,     // s: a stage that has not ended in this long is begun again from wherever he is. EST
 stall:.7,stallBy:.02,   // s and (its measure: rad, m) a stage that has got no further than this in this long is begun
                   //   again from wherever he is, the same way or (rolling) the other. EST
 rearUp:.75,       // his hips this much of the way up to where the pose has them, and his weight over his forward foot:
                   //   the other foot comes through. EST
 footAhead:.12,    // m: a foot this far ahead of its hip (the way he faces) and its knee off the ground: it is forward. EST
 fours:.75,        // his chest three-quarters of an arm's length up and his hips three-quarters of a thigh: on hands and knees
 handFwd:.06,handNear2:.12,  // m: his hands go a little ahead of his shoulders, and are there within this. EST
 kneeBack:.12,     // m: a knee further than this behind his hip's place: his hips are not lifted until it is under. EST
 stepFwd:.46,stepOut:.06,stepUp:.12,   // m: the forward foot comes through to the ground under his chest, a little out,
                   //   lifted this much to clear it. EST
 kneelH:.92,       // on his hands and knees his hips are this much of a thigh over the knee (the thigh a little off upright)
 infRate:.6,       // the infected's limbs and trunk move at this share of a man's speed: no practised order to it. EST
 stats:{falls:0,lies:0,rises:0,retries:0,calls:0}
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
/* the direction from joint a to joint c, in the frame M, into D at i */
function dirOf(p     ,a     ,c     ,M     ,i     ,D     ){
 let x=p[c*3]-p[a*3],y=p[c*3+1]-p[a*3+1],z=p[c*3+2]-p[a*3+2];const n=sqrt(x*x+y*y+z*z);
 if(n<1e-9)return;x/=n;y/=n;z/=n;
 const o=i*3;D[o]=x*M[0]+y*M[1]+z*M[2];D[o+1]=x*M[3]+y*M[4]+z*M[5];D[o+2]=x*M[6]+y*M[7]+z*M[8];
}
/* A pose's two frames (into Mp, Mc), its eleven directions (into D), and where its hips and shoulders sit in their
   blocks (into H, S): his own body as he is (sense, below), or the pose he is getting up to. */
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
/* As he is: his two frames, the eleven directions, and where his hips and shoulders sit in their blocks. */
function sense(b     ){senseOf(b.p,MP,MC,A,HL,SL);}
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
function quiet(b     ){b.ga=0;b.gk.fill(0);if(b.bears){b.bear.fill(0);b.bears=false;}}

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
 return b.sup[wr]===1||(b.touch[wr]&3)!==0||p[o+2]-b.gz[wr]-b.rj[wr]<K.bear||p[o+2]+(p[o+2]-p[el+2])*b.he<b.gz[FL.NP+k]+.04;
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

/* ---- getting up --------------------------------------------------------------------------------------------------- */
/* How a person gets up from the ground. VanSant 1988 filmed 32 young adults rising from their backs ten times each: they
   used many combinations, and the commonest (a quarter of them) sat up straight and squatted; the rest turned part or
   all of the way towards their front, pushed with one or both hands and came up through a half-kneel. Schwickert et al.
   2016 split the rise of 24 adults into the same few things done in order (lying, starting, getting into position,
   taking the weight on the hands, lifting, steadying) and timed it at their own pace: a median of 3.7 s for the
   younger, 5.7 s for the older. A soldier with kit on his back does not sit up over it: he turns to his front. So here a
   man gets up as most people and every loaded soldier do:
     turn   from his back or his side he rolls towards his front: the far arm reaches across, his knees come up and go
            over with his hips, his head leads;
     push   his hands under his shoulders, he presses his chest up and draws his knees under his hips: his hands and
            knees;
     step   one foot (the one his plan has forward) comes through to the ground under his chest: a half-kneel;
     up     off that foot and the other knee he rises into the pose his plan has for him.
   Each ends when his body has done it, not on a clock. A stage that has not ended in K.stageMax is begun again from
   wherever he is, so a man knocked back, or left some other way by what he was doing, gets up from there.
   What lifts and turns him is an effort against the ground (the solver's b.goal, b.gk, b.ga) on the two blocks of his
   trunk (his pelvis with his hips, his chest with his shoulders), and only while something of his that can push is on
   the ground: a hand, a foot, a knee. How hard (b.ga) is what those can push with, over the mass they move; how fast his
   trunk comes up is the battle's own law for getting up (locomotion.ts, below). His limbs are put where each stage
   wants them by his muscles (the shape), from his own bones. */
const RES     ={done:false,stage:'',k:0,cannot:null,dx:0,dy:0,turn:[1,0],about:[0,0]};
const MPS=new Float64Array(9),MCS=new Float64Array(9),AS=new Float64Array(D3),HS=new Float64Array(6),SS=new Float64Array(6);
const QC=new Float64Array(4),QT=new Float64Array(4),FH=new Float64Array(9),FC=new Float64Array(9),W3=new Float64Array(3);
/* a joint that bears on the ground (or a box): touching it in the last step, or within K.bear of it */
const onG=(b     ,i     )=>b.sup[i]===1||(b.touch[i]&3)!==0||b.p[i*3+2]-b.gz[i]-b.rj[i]<K.bear;
/* touching it now, which is what the effort's push back goes into: one still a little above it would be thrown down */
const touching=(b     ,i     )=>b.sup[i]===1||(b.touch[i]&3)!==0;
/* a joint he pushes on, and with what (N): the solver pushes the effort back into it by that share (flesh.ts react) */
function bearOn(b     ,i     ,F     ){if(F>0&&b.bear&&touching(b,i)){b.bear[i]+=F;b.bears=true;}}
/* a frame's rows (forward, right, up: world vectors) as the quaternion (w, x, y, z) that turns its axes into the world */
function quatOf(M     ,q     ){
 const m00=M[0],m10=M[1],m20=M[2],m01=M[3],m11=M[4],m21=M[5],m02=M[6],m12=M[7],m22=M[8],tr=m00+m11+m22;
 if(tr>0){const s=sqrt(tr+1)*2;q[0]=.25*s;q[1]=(m21-m12)/s;q[2]=(m02-m20)/s;q[3]=(m10-m01)/s;}
 else if(m00>m11&&m00>m22){const s=sqrt(1+m00-m11-m22)*2;q[0]=(m21-m12)/s;q[1]=.25*s;q[2]=(m01+m10)/s;q[3]=(m02+m20)/s;}
 else if(m11>m22){const s=sqrt(1+m11-m00-m22)*2;q[0]=(m02-m20)/s;q[1]=(m01+m10)/s;q[2]=.25*s;q[3]=(m12+m21)/s;}
 else{const s=sqrt(1+m22-m00-m11)*2;q[0]=(m10-m01)/s;q[1]=(m02+m20)/s;q[2]=(m12+m21)/s;q[3]=.25*s;}
}
/* A frame (into F: rows forward, right, up) with its up along (ux, uy, uz) and its forward as near (fx, fy, fz) as that
   allows: right = up x forward, as frameOf has them. */
function frameTo(F     ,ux     ,uy     ,uz     ,fx     ,fy     ,fz     ){
 let n=sqrt(ux*ux+uy*uy+uz*uz)||1;ux/=n;uy/=n;uz/=n;
 const d=fx*ux+fy*uy+fz*uz;fx-=d*ux;fy-=d*uy;fz-=d*uz;n=sqrt(fx*fx+fy*fy+fz*fz);
 if(n<1e-6){fx=-uz;fy=0;fz=ux;n=sqrt(fx*fx+fz*fz)||1;}
 fx/=n;fy/=n;fz/=n;
 F[0]=fx;F[1]=fy;F[2]=fz;F[3]=uy*fz-uz*fy;F[4]=uz*fx-ux*fz;F[5]=ux*fy-uy*fx;F[6]=ux;F[7]=uy;F[8]=uz;
}
/* The effort on one joint as a speed it is worked towards: the solver's goal for it is where that speed would take it in
   2/k, so that what it then does (k^2 (goal - p) - 2 k v + g) is 2 k (want - v) + g: the joint is brought to the speed
   wanted, and held up against its weight, as hard as b.ga lets it. */
function want(b     ,i     ,vx     ,vy     ,vz     ,k     ){
 const o=i*3,p=b.p,f=2/k;
 b.goal[o]=p[o]+vx*f;b.goal[o+1]=p[o+1]+vy*f;b.goal[o+2]=p[o+2]+vz*f;b.gk[i]=k;
}
/* One block of his trunk (base and two joints: his pelvis and hips, or his chest and shoulders) worked towards a place
   (tx, ty, tz) and a turn (the frame T), from where it is (the frame M). It goes at a speed that falls as it nears
   (K.near seconds from it), no faster than vUp upwards and vSide any other way, and turns no faster than wMax.
   pivot: a joint of the block it turns over (the shoulder and the hip he rolls onto), which is left to the ground; the
   block's place is then not worked at, only its turn. Otherwise it turns about its base. */
function block(b     ,base     ,j1     ,j2     ,M     ,T     ,tx     ,ty     ,tz     ,vUp     ,vSide     ,wMax     ,pivot      ){
 const p=b.p,k=K.upGain,pv=pivot!=null&&pivot>=0?pivot:base,o=pv*3;
 quatOf(M,QC);quatOf(T,QT);
 /* the turn from where it is to where it is wanted: r = qT conj(qC), the shorter way round */
 const aw=QT[0],ax=QT[1],ay=QT[2],az=QT[3],cw=QC[0],cx=-QC[1],cy=-QC[2],cz=-QC[3];
 let rw=aw*cw-ax*cx-ay*cy-az*cz,rx=aw*cx+ax*cw+ay*cz-az*cy,ry=aw*cy-ax*cz+ay*cw+az*cx,rz=aw*cz+ax*cy-ay*cx+az*cw;
 if(rw<0){rw=-rw;rx=-rx;ry=-ry;rz=-rz;}
 /* its speed of turning: about the turn's own axis, 2 sin(angle/2) / K.near (the angle over K.near when it is small) */
 const vn=sqrt(rx*rx+ry*ry+rz*rz);let wx=0,wy=0,wz=0;
 if(vn>1e-6){let w=2*vn/K.near;if(w>wMax)w=wMax;wx=rx/vn*w;wy=ry/vn*w;wz=rz/vn*w;}
 /* turned over a joint on the ground, the block turns about that joint and goes nowhere else: it rolls (taking the
    pivot's own speed for the block's was a lift that fed itself, his hips rising 0.3 m off the ground as he rolled) */
 let vx=0,vy=0,vz=0;
 if(pv===base&&tx!=null){
  const bo=base*3;vx=(tx-p[bo])/K.near;vy=(ty-p[bo+1])/K.near;vz=(tz-p[bo+2])/K.near;
  const h=sqrt(vx*vx+vy*vy);if(h>vSide){vx*=vSide/h;vy*=vSide/h;}
  if(vz>vUp)vz=vUp;else if(vz<-vSide)vz=-vSide;
 }
 for(const j of [base,j1,j2]){
  if(j===pv&&pv!==base)continue;
  const q=j*3,rx2=p[q]-p[o],ry2=p[q+1]-p[o+1],rz2=p[q+2]-p[o+2];
  want(b,j,vx+wy*rz2-wz*ry2,vy+wz*rx2-wx*rz2,vz+wx*ry2-wy*rx2,k);
 }
}
/* A joint worked straight towards its place in the pose he ends in (T: sixteen joints in the world), at a speed that
   falls as it nears, no faster than vUp upwards and vSide any other way. */
function toward(b     ,i     ,T     ,vUp     ,vSide     ){
 const o=i*3,p=b.p;
 let vx=(T[o]-p[o])/K.near,vy=(T[o+1]-p[o+1])/K.near,vz=(T[o+2]-p[o+2])/K.near;
 const n=sqrt(vx*vx+vy*vy+vz*vz),c=vz>0?vUp:vSide;
 if(n>c){vx*=c/n;vy*=c/n;vz*=c/n;}
 want(b,i,vx,vy,vz,K.upGain);
}
/* An arm (k: 0 left, 1 right) aimed from its shoulder at a place in the world, its elbow towards the world direction
   (px, py, pz); or a leg from its hip, its knee that way. Into G, in the frames he has now. */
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
/* a direction given in the world, into G at i in the frame M */
function aimW(i     ,M     ,x     ,y     ,z     ){aim(i,x*M[0]+y*M[1]+z*M[2],x*M[3]+y*M[4]+z*M[5],x*M[6]+y*M[7]+z*M[8]);}
/* A knee on the ground: the thigh from his hip to the place it is on (kx, ky), the shin lying back from it (bx, by). */
function kneelAt(b     ,k     ,kx     ,ky     ,bx     ,by     ){
 const p=b.p,h=(k?RHI:LHI)*3,T=k?RT:LT,kz=b.gz[k?RKN:LKN]+b.rj[k?RKN:LKN];
 aimW(T,MP,kx-p[h],ky-p[h+1],kz-p[h+2]);aimW(T+1,MP,bx,by,-.12);
}

/* How much more than his weight presses on him from other bodies (N), downward, from what the solver pushed this
   last step (b.push: kg m over the step, which over (dt h) is a force); and where: true if on his legs. */
function weightOn(b     ){
 let on=false;for(let i=0;i<NJ;i++)if(b.touch[i]&4){on=true;break;}
 if(!on)return 0;
 const dt=b.dt>0?b.dt:1/60,F=-b.push[2]/(dt*FL.K.h);
 return F>0?F:0;
}
/* What stops him getting up now: 'out' (no sense in him), 'legs' (neither leg can bear him), 'weight' (another body
   on him, pressing harder than K.weight of his own weight), 'held' (o.held, N: what the hands that hold him pull with,
   more than his arms and legs can pull against: K.held of his weight), or null. */
function canRise(b     ,st     ,o     ){
 if(!b||b.mode!==2)return null;
 if(o&&o.conscious===false)return'out';
 const cap=o&&o.cap||ONE,own=o&&o.mass>0?o.mass:b.mass,bw=own*FL.K.g*(o&&o.strength>0?o.strength:1);
 if(cap.lLeg<K.legMin&&cap.rLeg<K.legMin)return'legs';
 const F=weightOn(b);
 if(F>K.weight*bw)return'weight';
 if(o&&o.held>K.held*bw)return'held';
 return null;
}
/* which way he faces along the ground as his body now lies (unit x, y): the way his head is from his hips when he is
   lying, the way his chest faces when he is upright. For the caller to turn his place to (CinderDMath atan2). */
const HEAD=[1,0];
function heading(b     ){
 const p=b.p;sense(b);
 let x=p[NEC*3]-p[PEL*3],y=p[NEC*3+1]-p[PEL*3+1],n=sqrt(x*x+y*y);
 const up=MP[8];
 if(up>.6||n<.05){x=MC[0];y=MC[1];n=sqrt(x*x+y*y);}
 if(n>1e-6){HEAD[0]=x/n;HEAD[1]=y/n;}
 return HEAD;
}

/* Once every step of the battle while he gets up. o adds to fall()'s: stand (the pose he ends in, sixteen joints in the
   world: his plan's, built with his own bones), mass, load (kg), strength, pace (how many times his quickest he takes
   over it: 1 hurried, more in his own time, locomotion.ts S.paceOver), and optionally liftW (W: his legs' power, the
   battle's own, locomotion.ts caps) and held (N). The pose is his to end in, but where and which way is where he is: it
   is turned about its forward foot to the way he faces and moved along the ground so that that foot is where his is
   (res.turn, a cosine and a sine, about res.about; then res.dx, res.dy), for the caller to turn and move his place with
   it when he is done, so that his plan, made again where he now is, is the pose he is in. */
function rise(b     ,st     ,o     ){
 const R=RES;R.done=false;R.stage='';R.k=0;R.cannot=null;R.dx=0;R.dy=0;R.turn[0]=1;R.turn[1]=0;R.about[0]=0;R.about[1]=0;
 if(!b||b.mode!==2){R.done=true;R.stage='held';R.k=1;return R;}
 K.stats.calls++;
 const why=canRise(b,st,o);
 if(why){quiet(b);R.cannot=why;R.stage=st&&st.rs||'lying';return R;}
 const dt=o.dt>0?o.dt:1/60,cap=o.cap||ONE,inf=o.kind==='infected',S=o.stand;
 /* a man getting up is never still long enough for the solver to let him sleep (a slow moment, pressing up off his
    hands, would otherwise freeze him where he is) */
 FL.wake(b);
 if(!begin(b,st,o))sense(b);
 if(st.mode!=='rise'){st.mode='rise';st.r0=o.t;st.rs=null;st.rt=o.t;st.tries=0;st.lead=-1;st.side=0;st.flip=0;st.done=null;K.stats.rises++;}
 quiet(b);
 const p=b.p,gz=b.gz,L=b.L,m=b.m,gr=FL.K.g;
 /* his strength, and the battle's law for how fast his legs lift him (locomotion.ts LOCO.post): a unit of body height
    takes upBase + M g com / P seconds, and below the kneel `push` more, P = (8 + 5 fitness) x his weight in kg (W) */
 const own=o.mass>0?o.mass:b.mass,load=o.load>0?o.load:0,str=(o.strength>0?o.strength:1)*(inf?K.infHold:1),bw=own*gr*str;
 const legs=Math.max(.08,(cap.lLeg+cap.rLeg)*.5);
 const P=o.liftW>0?o.liftW:(K.upP[0]+K.upP[1]*K.fit)*own*str*legs,lift=(own+load)*gr*K.com/P;
 /* in his own time every speed of it is his pace times slower, and every acceleration the square of that (the same
    movement drawn out); the infected's at K.infRate of a man's */
 const pace=o.pace>1?o.pace:1,slow=(inf?K.infRate:1)/pace;
 const vLow=K.com/(K.upBase+K.push+lift)*slow,vHigh=K.com/(K.upBase+lift)*slow,vSide=K.shift*slow,wMax=K.turnW*slow;
 rates();
 for(let i=0;i<ND;i++){ACC[i]*=slow*slow;VEL[i]*=slow;}
 TRUNK=K.trunkTone*(inf?K.infHold:1);
 hold(K.neckF*bw,K.armF*bw,K.legF*bw,cap);
 const arm=(L[5]+L[6]+L[7]+L[8])*.5,thigh=(L[11]+L[13])*.5,fz=MC[2],sz=MP[8];
 const hc=p[CHE*3+2]-gz[CHE],hp=p[PEL*3+2]-gz[PEL];
 /* the forward foot: the one his plan has forward (or the better leg) */
 if(st.lead<0){
  let lead=0;
  if(S){senseOf(S,MPS,MCS,AS,HS,SS);const fx=MPS[0],fy=MPS[1];lead=(S[LAN*3]-S[RAN*3])*fx+(S[LAN*3+1]-S[RAN*3+1])*fy>=0?0:1;}
  const cl=lead?cap.rLeg:cap.lLeg,co=lead?cap.lLeg:cap.rLeg;if(cl<.5&&co>cl)lead=1-lead;
  st.lead=lead;
 }
 const lead=st.lead,LA=lead?RAN:LAN,LH=lead?RHI:LHI,LK=lead?RKN:LKN,OK=lead?LKN:RKN,OA=lead?LAN:RAN;
 /* the way he faces along the ground as he now lies: from his hips to his neck, or the way his chest faces when his
    trunk is upright. Each stage keeps the way it began with, so that what he does is not turned by his own movement. */
 let ex=p[NEC*3]-p[PEL*3],ey=p[NEC*3+1]-p[PEL*3+1];
 {let n=sqrt(ex*ex+ey*ey);if(n<.08||sz>.6){ex=MC[0];ey=MC[1];n=sqrt(ex*ex+ey*ey);}if(n>1e-6){ex/=n;ey/=n;}else{ex=1;ey=0;}}
 const hipsDown=MP[2]<-K.hipsOver;          // his hips face the ground
 /* the stage: ended by what he has done, begun again from wherever he is when it takes too long or he has stopped
    getting anywhere with it (K.stall) */
 let rs=st.rs;
 const fa=(p[LA*3]-p[LH*3])*ex+(p[LA*3+1]-p[LH*3+1])*ey;
 const footFwd=onG(b,LA)&&fa>K.footAhead&&p[LK*3+2]-gz[LK]>b.rj[LK]+.06;
 const fours=fz<-.5&&hipsDown&&hc>K.fours*arm&&hp>K.fours*thigh;
 const stuck=!!rs&&o.t-st.pt>K.stall/slow,over=!!rs&&(o.t-st.rt>K.stageMax/slow||stuck);
 if(!rs||over){
  const was=rs;
  rs=footFwd&&hp>.3&&(hipsDown||MP[8]>.5)||MP[8]>.6&&hp>.4?'up':fours?'step':fz<-.45&&hipsDown?'push':'turn';
  if(over){st.tries++;K.stats.retries++;if(rs==='turn'&&was==='turn')st.flip^=1;}
 }else if(rs==='turn'&&fz<-.55&&hipsDown)rs='push';
 else if(rs==='push'&&fours&&(onG(b,LKN)||onG(b,RKN)))rs='step';
 else if(rs==='step'&&footFwd)rs='up';
 else if((rs==='push'||rs==='step')&&fz>-.1&&hc<.3)rs='turn';
 if(rs!==st.rs||over){
  st.rs=rs;st.rt=o.t;st.hx=ex;st.hy=ey;st.fx=p[LA*3];st.fy=p[LA*3+1];   // and where his forward foot is
  st.pg=-1e9;st.pt=o.t;st.off=null;st.offMean=null;st.rear=0;
  if(rs==='turn')st.side=0;
 }
 ex=st.hx;ey=st.hy;
 const nx=-ey,ny=ex;                       // his right when he is on his front
 R.stage=rs;
 /* how far on he is with what this stage is for, one number that grows as he does it: rolled over, up off the ground,
    his forward foot through, near the pose he ends in */
 {const q=rs==='turn'?-fz-MP[2]*.5:rs==='push'?hc+hp:rs==='step'?fa:-(st.offMean!=null?st.offMean:9);
  if(q>st.pg+K.stallBy){st.pg=q;st.pt=o.t;}}
 /* which way he rolls: the side he already leans to; flat, the side of his weaker arm, so the stronger one is the arm
    that reaches over and pushes; and the other way if that way would not go */
 if(rs==='turn'&&!st.side){
  const r=MC[5];let sd=r<-.15?1:r>.15?-1:cap.rArm<cap.lArm?1:-1;
  if(st.flip)sd=-sd;
  st.side=sd;
  /* the way along the ground he rolls towards: his right (or left) as he lies when he starts */
  let wx=MC[3]*sd,wy=MC[4]*sd;const n=sqrt(wx*wx+wy*wy)||1;st.wx=wx/n;st.wy=wy/n;
 }
 /* what of his pushes on the ground now, and with what (N), told to the solver too, which pushes the effort back into
    each by its share (flesh.ts react). Rolling, he turns on the shoulder and the hip he rolls onto: his hands and feet
    swing and are not pushed off. On his hands and knees, his hands and knees; from the step, his feet as well. */
 let F=0;
 if(rs==='turn'){
  const ns=st.side>0?1:0;
  for(const i of [ns?RSH:LSH,ns?RHI:LHI])if(onG(b,i)){F+=K.turnF*bw;bearOn(b,i,K.turnF*bw);}
 }else{
  for(let k=0;k<2;k++){
   const ca=k?cap.rArm:cap.lArm,cl=k?cap.rLeg:cap.lLeg,wr=k?RWR:LWR,el=k?REL:LEL,an=k?RAN:LAN,kn=k?RKN:LKN;
   if(handDown(b,k)||onG(b,el)){const f=K.armF*bw*ca;F+=f;bearOn(b,touching(b,wr)||!touching(b,el)?wr:el,f);}
   if(rs!=='push'&&onG(b,an)){const f=K.legF*bw*cl;F+=f;bearOn(b,an,f);}
   if(onG(b,kn)){const f=K.kneeF*K.legF*bw*cl;F+=f;bearOn(b,kn,f);}
  }
  /* his hips turning over onto his front: on the hip he lies on */
  if(rs==='push'&&!hipsDown)for(const i of [LHI,RHI])if(onG(b,i)){F+=K.turnF*bw;bearOn(b,i,K.turnF*bw);break;}
 }
 if(rs==='turn'){
  R.k=.1;
  const s=st.side,wx=st.wx,wy=st.wy;
  /* his arms only reach and swing while he turns: held with the bearing force of a press-up they would push him up
     onto them (sitting up on one hand) rather than let him go over */
  hold(K.neckF*bw,K.armF*bw*K.reachF,K.legF*bw,cap);
  /* the frame he turns to: on his front, his head where it is; while more on his back than his front, three-quarters
     over (so that he goes over the side he chose) */
  if(fz>-.2)frameTo(FC,ex,ey,0,wx,wy,-1);else frameTo(FC,ex,ey,0,0,0,-1);
  for(let j=0;j<9;j++)FH[j]=FC[j];
  /* he goes over his near shoulder and his near hip, which stay on the ground */
  const ns=s>0?1:0,fs=1-ns,sh=(ns?RSH:LSH)*3,ch=CHE*3;
  block(b,CHE,LSH,RSH,MC,FC,null,null,null,vHigh,vSide,wMax,ns?RSH:LSH);
  block(b,PEL,LHI,RHI,MP,FH,null,null,null,vHigh,vSide,wMax*K.hipsLag,ns?RHI:LHI);
  /* the near arm (the side he rolls to) goes up past his head along the ground, out of the way of the roll: kept by
     his side or bent under him it would prop him up on it or be rolled onto. The far one swings across his chest and
     over (its weight goes with the roll), and only once he is past his side comes down to the ground under its
     shoulder, where it will push: a hand put down in front of him while he is still on his side would push him back. */
  const na=K.armReach*arm*.85,fsh=(fs?RSH:LSH)*3;
  armAt(b,ns,p[sh]+ex*na+wx*.1,p[sh+1]+ey*na+wy*.1,gz[ns?RWR:LWR]+b.rj[LWR],0,0,1);
  if(fz>K.over)armAt(b,fs,p[ch]+ex*.15+wx*.35,p[ch+1]+ey*.15+wy*.35,p[ch+2]+.25,-ex,-ey,0);
  else armAt(b,fs,p[fsh]+ex*K.handFwd+wx*.08,p[fsh+1]+ey*K.handFwd+wy*.08,gz[fs?RWR:LWR]+b.rj[LWR],-ex,-ey,.6);
  /* his knees drawn up and bent, held so in his hips' own frame so that they go over with his hips; the far knee falls
     across the way he goes. (Reaching for a place on the ground instead, his legs would straighten as his hips lift
     and push them up into a bridge.) */
  for(let k=0;k<2;k++){
   const far=k!==ns?1:0,T=k?RT:LT;
   aim(T,K.hookT[0],s*(far?K.hookT[1]:0),K.hookT[2]);aim(T+1,K.hookS[0],s*(far?K.hookS[1]:0),K.hookS[2]);
  }
  /* his head lifts off the ground with the roll (bent to the side it would be pushed into the ground and hold him); his
     trunk straight, a little twisted the way he goes (curled forward, it sat him up instead of turning him over) */
  aim(HD,.3,0,.95);
  aim(TU,0,0,1);aim(TR,-s*.3,.95,0);
 }else if(rs==='push'){
  R.k=.35;
  /* his hands under his shoulders, a little ahead and out; then he presses up and draws his knees under his hips */
  let ready=0;
  for(let k=0;k<2;k++){
   const sh=(k?RSH:LSH)*3,sg=k?1:-1,wr=(k?RWR:LWR)*3;
   const hx=p[sh]+ex*K.handFwd+nx*sg*.04,hy=p[sh+1]+ey*K.handFwd+ny*sg*.04,hz=gz[k?RWR:LWR]+b.rj[LWR];
   const off=sqrt((p[wr]-hx)*(p[wr]-hx)+(p[wr+1]-hy)*(p[wr+1]-hy));
   if(handDown(b,k)&&off<K.handNear2)ready+=(k?cap.rArm:cap.lArm)>.3?1:0;
   armAt(b,k,hx,hy,hz,-ex,-ey,.6);
  }
  /* the place of his chest on hands and knees: over his hands at an arm's length; his hips behind it over his knees */
  const cz=gz[CHE]+b.rj[LWR]+K.armReach*arm-.02,hz=gz[PEL]+b.rj[LKN]+thigh*K.kneelH,shB=(SL[2]+SL[5])*.5+K.handFwd;
  const hsx=(p[LWR*3]+p[RWR*3])*.5-ex*shB,hsy=(p[LWR*3+1]+p[RWR*3+1])*.5-ey*shB;
  const dzs=cz-hz,run=sqrt(Math.max(.01,L[0]*L[0]-dzs*dzs));
  const pxT=hsx-ex*run,pyT=hsy-ey*run;
  /* the knees: under the hips' place; until both are within reach of it, the hips are not lifted */
  let kneesIn=true;
  for(let k=0;k<2;k++){
   const h=(k?RHI:LHI)*3,kn=(k?RKN:LKN)*3,hx=pxT+(p[h]-p[PEL*3]),hy=pyT+(p[h+1]-p[PEL*3+1]);
   if((p[kn]-hx)*ex+(p[kn+1]-hy)*ey<-K.kneeBack)kneesIn=false;
   kneelAt(b,k,hx,hy,-ex,-ey);
  }
  frameTo(FC,ex,ey,dzs/run*.6,0,0,-1);frameTo(FH,ex,ey,dzs/run,0,0,-1);
  if(ready>=1)block(b,CHE,LSH,RSH,MC,FC,hsx,hsy,cz,vLow,vSide,wMax);
  /* his hips: lifted over his knees once those are under them; until then only turned to face the ground with his
     chest, about the hip he lies on */
  if(ready>=1&&kneesIn)block(b,PEL,LHI,RHI,MP,FH,pxT,pyT,hz,vLow,vSide,wMax);
  else if(MP[2]>-.8)block(b,PEL,LHI,RHI,MP,FH,null,null,null,vLow,vSide,wMax,MP[5]<0?RHI:LHI);
  aim(HD,-.25,0,.97);aim(TU,0,0,1);aim(TR,0,1,0);   // his head up off the ground, looking ahead
 }else if(rs==='step'){
  R.k=.6;
  /* hands and the other knee stay; his forward foot comes through to the ground under his chest */
  for(let k=0;k<2;k++){const wr=(k?RWR:LWR)*3;armAt(b,k,p[wr],p[wr+1],gz[k?RWR:LWR]+b.rj[LWR],-ex,-ey,.6);}
  const ok=OK*3,lh=LH*3,sg=lead?1:-1;
  kneelAt(b,lead?0:1,p[ok],p[ok+1],-ex,-ey);
  const tx=p[lh]+ex*K.stepFwd+nx*sg*K.stepOut,ty=p[lh+1]+ey*K.stepFwd+ny*sg*K.stepOut;
  const behind=(p[LA*3]-p[LH*3])*ex+(p[LA*3+1]-p[LH*3+1])*ey<.1;
  legAt(b,lead,tx,ty,gz[LA]+b.rj[LAN]+(behind?K.stepUp:0),ex,ey,1.2);
  /* his trunk held where it is on his hands and knees, his hips a little higher to let the foot through */
  const cz=gz[CHE]+b.rj[LWR]+K.armReach*arm-.02,hz=gz[PEL]+b.rj[LKN]+thigh*K.kneelH;
  const dzs=cz-hz,run=sqrt(Math.max(.01,L[0]*L[0]-dzs*dzs));
  frameTo(FC,ex,ey,dzs/run*.6,0,0,-1);frameTo(FH,ex,ey,dzs/run,0,0,-1);
  block(b,CHE,LSH,RSH,MC,FC,p[CHE*3],p[CHE*3+1],cz,vLow,vSide,wMax);
  block(b,PEL,LHI,RHI,MP,FH,p[PEL*3],p[PEL*3+1],hz,vLow,vSide,wMax);
  aim(HD,-.25,0,.97);aim(TU,0,0,1);aim(TR,0,1,0);   // his head up off the ground, looking ahead
 }else{
  R.k=.8;
  if(!S){R.done=true;R.k=1;}
  else{
   /* up into the pose he ends in, turned about its forward foot to the way he faces and moved along the ground to put
      that foot where his is (a man who has rolled over gets up facing the way his rolling left him, not the way he
      faced when he fell) */
   senseOf(S,MPS,MCS,AS,HS,SS);
   {let fx=MPS[0],fy=MPS[1];const fn=sqrt(fx*fx+fy*fy);let c=1,sn=0;
    if(fn>1e-6){fx/=fn;fy/=fn;c=fx*ex+fy*ey;sn=fx*ey-fy*ex;}
    const ax=S[LA*3],ay=S[LA*3+1],dx=st.fx-ax,dy=st.fy-ay;
    for(let i=0;i<NJ;i++){const x=S[i*3]-ax,y=S[i*3+1]-ay;S[i*3]=ax+c*x-sn*y+dx;S[i*3+1]=ay+sn*x+c*y+dy;}
    R.dx=dx;R.dy=dy;R.turn[0]=c;R.turn[1]=sn;R.about[0]=ax;R.about[1]=ay;}
   senseOf(S,MPS,MCS,AS,HS,SS);
   for(let j=0;j<D3;j++)G[j]=AS[j];
   /* where his weight is over his forward foot (ahead of it, positive) */
   const cv0=FL.centre(b,CEN),back=(cv0.x-st.fx)*ex+(cv0.y-st.fy)*ey,Ph=S[PEL*3+2]-gz[PEL];
   /* his trunk: his hips and his chest, each a block, to their places and their turn in the pose */
   block(b,PEL,LHI,RHI,MP,MPS,S[PEL*3],S[PEL*3+1],S[PEL*3+2],vHigh,vSide,wMax);
   block(b,CHE,LSH,RSH,MC,MCS,S[CHE*3],S[CHE*3+1],S[CHE*3+2],vHigh,vSide,wMax);
   /* his forward foot stays where it is planted: the leg from his hip to it, its knee forward and the pose's way */
   const sa=LA*3,sk=LK*3,sh=LH*3;
   legAt(b,lead,st.fx,st.fy,gz[LA]+b.rj[LAN],ex+S[sk]-(S[sh]+S[sa])*.5,ey+S[sk+1]-(S[sh+1]+S[sa+1])*.5,S[sk+2]-(S[sh+2]+S[sa+2])*.5);
   /* the other leg: kneeling where it knelt while his hips are low; once he is most of the way up with his weight
      over his forward foot, it comes through to where the pose has its foot, lifted clear, and stands there */
   const ok=OK*3,oa=OA*3,oh=(lead?LHI:RHI)*3,ot=lead?LT:RT,ol=lead?0:1;
   if(!st.rear&&hp>Ph*K.rearUp&&back>-K.overFeet)st.rear=o.t;
   if(st.rear){
    const gx=S[oa],gy=S[oa+1],d=sqrt((p[oa]-gx)*(p[oa]-gx)+(p[oa+1]-gy)*(p[oa+1]-gy));
    const ox=S[ok]-(S[oh]+S[oa])*.5,oy=S[ok+1]-(S[oh+1]+S[oa+1])*.5,oz=S[ok+2]-(S[oh+2]+S[oa+2])*.5;
    legAt(b,ol,gx,gy,gz[OA]+b.rj[OA]+(d>K.footSlip?K.stepUp*Math.min(1,d/.3):0),ex+ox,ey+oy,oz);
   }else if(onG(b,OK))kneelAt(b,ol,p[ok],p[ok+1],-ex,-ey);
   else if(!onG(b,OA)){aimW(ot,MP,S[ok]-p[oh],S[ok+1]-p[oh+1],S[ok+2]-p[oh+2]);aimW(ot+1,MP,S[oa]-S[ok],S[oa+1]-S[ok+1],S[oa+2]-S[ok+2]);}
   /* His hands stay down and push him back and up until his weight is back over his feet (his centre of mass behind
      his forward foot): let go sooner and he pitches forward onto his face. A hand kept down past the length of its
      arm would hold him down, so it lets go then too. Then they take the pose's own hold, against his chest. */
   for(let k=0;k<2;k++){
    const wr=(k?RWR:LWR)*3,sh2=(k?RSH:LSH)*3;
    const d=sqrt((p[wr]-p[sh2])*(p[wr]-p[sh2])+(p[wr+1]-p[sh2+1])*(p[wr+1]-p[sh2+1])+(p[wr+2]-p[sh2+2])*(p[wr+2]-p[sh2+2]));
    if(back>-K.overFeet&&handDown(b,k)&&d<K.armReach*arm*.95)armAt(b,k,p[wr],p[wr+1],p[wr+2],-ex,-ey,.6);
   }
   /* how near he is to it: what bears and carries him (his trunk, head and legs) within doneMax, his arms (light, and
      put in place by the held body's own springs in a few hundredths of a second) within doneArm */
   let mx=0,ma=0,sum=0;
   for(let i=0;i<NJ;i++){
    const o3=i*3,d=sqrt((p[o3]-S[o3])*(p[o3]-S[o3])+(p[o3+1]-S[o3+1])*(p[o3+1]-S[o3+1])+(p[o3+2]-S[o3+2])*(p[o3+2]-S[o3+2]));
    if(i===LEL||i===LWR||i===REL||i===RWR){if(d>ma)ma=d;}else if(d>mx)mx=d;
    sum+=d;
   }
   const mean=sum/NJ;st.off=mx>ma?mx:ma;st.offMean=mean;
   R.k=.8+.2*Math.max(0,Math.min(1,1-(mx-K.doneMax)/.5));
   const cv=FL.centre(b,CEN),sp=sqrt(cv.vx*cv.vx+cv.vy*cv.vy+cv.vz*cv.vz);
   if(mx<=K.doneMax&&ma<=K.doneArm&&mean<=K.doneMean&&sp<K.doneV){R.done=true;R.k=1;st.done=o.t;}
  }
 }
 /* What the effort works on carries more than itself: his head, his arms, the inner masses of his trunk hang from the
    parts it moves, and the solver's effort holds up only each part's own weight. So the weight of what hangs from
    them (off the ground, not worked on) is shared out over the parts worked on as a lift of its own; without it a
    man rising off his knee would be held bent over by the weight of his own head and arms, and one pressing up off
    his hands would rise at a fraction of his pace. As hard as all that, at most, as what bears him on the ground lets
    him: b.ga. Rolling over he lies on the ground, and what hangs off his trunk lies there too. */
 let md=0;CAR.fill(0);
 for(let i=0;i<FL.NP;i++){
  if(i<NJ&&b.gk[i]>0){md+=m[i];continue;}
  if(b.p[i*3+2]-b.gz[i]-b.rj[i]<K.bear*2||b.sup[i]===1)continue;     // on the ground: it bears itself
  let c=HANG[i];while(c>=0&&!(b.gk[c]>0))c=HANG[c];                  // the nearest worked part it hangs from
  if(c>=0)CAR[c]+=m[i];
 }
 if(rs!=='turn')for(let i=0;i<NJ;i++)if(b.gk[i]>0&&CAR[i]>0)b.goal[i*3+2]+=gr*CAR[i]/m[i]/(K.upGain*K.upGain);
 b.ga=md>0?F/md:0;
 if(b.ga<gr*.5)b.ga=0;
 drive(b,st,dt);
 if(R.done)quiet(b);
 return R;
}
const CEN     ={},TRUNKJ=[PEL,CHE,NEC,LSH,RSH,LHI,RHI];
/* what each part hangs from, towards his pelvis (-1: not carried); the last two are the inner masses of his belly and
   chest. His legs are not carried: a leg off the ground is one he is putting down, and holding its weight up as well
   would lift his hips and the knee he means to kneel on off the ground. */
const HANG=[-1,PEL,CHE,NEC,CHE,LSH,LEL,CHE,RSH,REL,PEL,-1,-1,PEL,-1,-1,PEL,CHE],CAR=new Float64Array(NJ);

root.CinderFleshMoves={version:1,K,fall,lie,rise,canRise,heading,weightOn};
if(typeof module!=='undefined'&&module.exports)module.exports=root.CinderFleshMoves;
})(typeof globalThis!=='undefined'?globalThis:this);
