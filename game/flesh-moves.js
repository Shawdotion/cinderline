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
 bear:.02,         // m: a hand, a knee or a foot this near the ground bears on it (the solver's touch is of one step only)
 turnF:.5,         // of his weight, what the shoulder and the hip he rolls over on push with while they are down. EST
 kneeF:.6,         // of a leg's push, what a knee on the ground pushes with (his hip's muscles, not his knee's). EST
 weight:.25,       // of his own weight: another body pressing on him harder than this, he cannot get up until it is off. EST
 held:1,           // of his own weight: held harder than this, he cannot get up against it. EST
 legMin:.15,       // a leg with less than this left cannot bear him: with neither, he cannot get up. EST
 rollT:1,          // s: from his back to his front, hurried: onto his side and on over. EST (a fit adult log-rolls on a
                   //   mat in about half a second to a second)
 plant:.1,         // m/s: a hand, knee or foot the movement moves slower than this along the ground is planted. EST
 grip:.6,          // of g: the most his trunk is sped up or slowed along the ground (his hands' and knees' grip). EST
 ground:2,         // of his weight, what the ground under his lying trunk gives him to push against: what his trunk presses
                   //   into it with, a little more than his two arms (decided 2026-12-17: taken as his weight alone, a man
                   //   on his back with his hands and feet off the ground could move his parts at 1.5 g, half a g over
                   //   holding them up, fell behind bringing his arms down to roll, and lay so for seconds). EST
 phase:{place:.15,push:.45,over:.6,sit:.35,foot:.4,half:.25,up:.15},   // the shares of the law's time from lying to his knee (the battle's
                   //   crouch, the pose he ends in) taken by his hands going under his shoulders, pressing up onto his
                   //   hands and knees (from his side the two are one: he turns over onto them), and his forward foot
                   //   coming through as he comes up onto it; coming up from a knee he is already on (begun again
                   //   there) takes the last. EST (Schwickert et al. 2016 timed taking the weight on the hands and lifting
                   //   as the longest parts of a rise)
 riseTone:.4,      // how hard his muscles hold the shape the movement has (the solver's tone, 0 to 1). EST
 act:.06,          // s: the time a muscle's hold takes to come on or let go: it is never thrown on or off in a step (Zajac
                   //   1989, Crit Rev Biomed Eng 17:359: activation and deactivation take some tens of milliseconds)
 lag:[.06,.2],     // m: his trunk no further than the first behind the movement and its clock runs as it should; as far
                   //   as the second, it waits for him. EST
 stuck:1,          // s: the clock held back this long, he begins again from where he is. EST
 tries:3,          // he begins again this many times, then lies a moment and the battle asks again. EST
 doneMax:.12,doneArm:.3,doneV:.5,   // m, m and m/s: his trunk, head and legs within doneMax of the pose he ends in, his
                   //   arms within doneArm, his hips slower than doneV: he is up, and the solver's take() is a small
                   //   step. EST
 doneOver:.5,      // s: this long after the movement has run out, twice doneMax is near enough. EST
 handFwd:.06,      // m: his hands go down a little ahead of his shoulders. EST
 sitUp:.55,        // the sine of his trunk's slope (33 degrees) above which, his hips on the ground, he is sitting, not
                   //   lying: fallen back onto his seat, propped on his hands. EST
 sitOut:.3,        // m: sitting, how far out to the side he goes his shoulders lean over his hands before he presses up. EST
 stepFwd:.46,stepOut:.08,stepUp:.12,   // m: without a pose to end in, his forward foot comes through to the ground under
                   //   his chest, a little out to clear his trunk; lifted this much to clear the ground. EST
 infRate:.6,       // the infected's limbs and trunk move at this share of a man's speed: no practised order to it. EST
 swing:.88,        // the cosine of the turn (about 28 degrees) past which a limb that has fallen behind the movement is
                   //   swung round its joint rather than drawn straight to its place. EST (swing())
 swingW:16,        // rad/s: how fast an arm left behind is swung round, at most (about 900 degrees a second, 15 a step
                   //   at 60 Hz: a quick arm. EST between two measures, 2026-12-17: at 8 his arms came over too slowly
                   //   to roll him from his back and he never got up; at 28 degrees a step a hand flew 23 cm a step)
 swingLegW:30,     // rad/s: how fast a leg left behind is thrown round (28 degrees a step at 60 Hz, as it always was:
                   //   thrown slower, his far knee fell behind the roll and he did not get up from his back, 2026-12-17)
 clear:.02,        // m: a hand or an elbow the movement takes past his own trunk goes round it this far off its skin. EST
 bone:4,           // the most times its muscles' push a straight limb bears on its bones (lever()). EST: 15 degrees short of straight
 keep:.2,          // m: a hand he lies on and pushes himself up on stays where it is if it is this near where it would go
                   //   under his shoulder: his arm reaches it slanting. EST
 still:.1,         // m/s: his hips slower than this, he has come as near the end of a phase as he will. EST
 kneelH:.2,        // m: the pose he ends in kneels if its kneeling knee is this near the ground. EST
 near:.04,         // m: a hand, a knee or a foot this near resting on the ground is down enough to go on from. EST: its thickness
 replace:.06,lift:.05,   // m: a hand, a knee or a foot on the ground further than this from where the movement has it,
                   //   its own part of the phase over, is picked up and put there, lifted this much clear (replace()). EST
 stats:{falls:0,lies:0,rises:0,retries:0,calls:0,swings:0,replaced:0}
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
   man gets up as most people and every loaded soldier do, as one movement he plans and his body carries out (decided
   2026-12-15: the stages before it each ended when his body had done what it was for, and he was left on his back with
   his knees up, or hunched over his knee, about as often as he got up):
     roll1  from his back onto his side, towards the side he already leans to (or so that his stronger arm is the one that
            reaches over): his head and far arm lead, his far knee comes up and across, his shoulders go before his hips;
     over   from his side on over onto his hands and knees in one: his far hand across to the ground, the hand he lay
            on left where it is if it is near its place (he pushes himself up on it), his knees under his hips;
     place  lying on his front: his hands go under his shoulders and his head comes up;
     push   he presses up and draws his knees under his hips, the second following the first: on his hands and knees;
     foot   his forward foot comes through to the ground as his trunk comes up off his hands, and he comes up onto it into
            the pose his plan has for him, set on that foot where it lands (upTarget) where that pose kneels; where it
            does not, the foot comes through to a half-kneel, and
     up     off that foot and the other knee into the pose. A kneeling knee still up as the foot phase begins goes
            down first.
   Each phase begins from where his body is, measured, and goes to a place made from his own bones (his limbs laid out by
   their own lengths, a reach of two bones from the shoulder and the hip; the two blocks of his trunk as the solver holds
   them) and from where his hands, knees and feet really are: a hand that came down 5 cm from where it was sent is where
   he presses from. Within a phase each part of him moves in its own part of it, in order, each along the smoothest way
   from rest to rest, the one with the least change of acceleration (Flash and Hogan 1985, J Neurosci 5:1688: s = 10u^3 -
   15u^4 + 6u^5), lifted clear of the ground where it leaves it.
   His body carries it out: his muscles hold the shape the movement has now (the solver's shape and tone), and an effort
   from what bears him (the hands, knees and feet he has down, and rolling, the shoulder and hip he turns on) moves the
   rest of him along it, no harder than those can push (b.ga), the push going back into them (flesh.ts react), so that a
   planted hand or knee holds by its friction. The movement's clock is the battle's law for getting up at his mass, load,
   power and pace, and it waits while his body is behind (weight on him, a push, a hand on him): he does not get anywhere
   because a clock says so. Held back long enough, he begins again from wherever he is.
   What sets the clock (decided 2026-12-17): each phase takes its share of the law's time (durOf) or, if longer, the
   least a part of him needs (leastT): the middle of his mass under gravity and his grip, each limb by the angle it
   swings about its own shoulder or hip at the speeds a quick reach is measured at (DeGoede et al. 2001), timed as a
   move half speeding up and half slowing down. The clock runs by the step his body is stepped by (o.dt), at full speed
   while his trunk is within K.lag[0] of the movement and stopping by K.lag[1]; a limb is waited for only once its own
   part is over and the movement has it on the ground, judged where his own shape has it (onHim), and in a phase that
   hands on to another his trunk is judged by its shape wherever on the ground he is and whichever way he faces (flat()).
   A phase hands on when what he presses with next is down (within K.near, or out of reach of where his trunk holds it:
   hangs()) and he is near its end, or as near as he comes (his hips all but still). A hand, knee or foot left out of
   place on the ground is picked up and put down again (replace), one at a time, from where it lies on him. A hand
   bears by its end, which the solver stands 11 cm beyond the wrist (handOn, planG), a straight limb bears on its bones
   (lever), and the end of the last phase is judged against the pose as his own bones lay it, the held body letting go
   of what is left smoothly (flesh.ts take()). His muscles' hold comes from what it was lying to what the movement asks
   over K.act. Should a stage keep failing (K.tries beginnings again), he lies a moment and the battle asks again
   (cannot 'stuck'); a healthy man's every stage ends, because the clock cannot run ahead of him, a limb that cannot get
   to its place is put there by hand or found out of reach, and a phase that cannot end exactly ends where he settles. */
const RES     ={done:false,stage:'',k:0,cannot:null,dx:0,dy:0,turn:[1,0],about:[0,0]};
const CP=FL.parts,C_ABD=CP.C_ABD,C_THO=CP.C_THO,C_SHO=CP.C_SHO,C_HIP=CP.C_HIP;
/* a joint that bears on the ground (or a box): touching it in the last step, or within K.bear of it */
/* a wrist is on the ground when its hand is (handDown: the hand runs on past it, and with the forearm steep the hand
   stands on the ground with the wrist a few cm over it) */
const onG=(b     ,i     )=>i===LWR||i===RWR?handDown(b,i===RWR?1:0):b.sup[i]===1||(b.touch[i]&3)!==0||b.p[i*3+2]-b.gz[i]-b.rj[i]<K.bear;
/* all but on it: within K.near of resting there (a hand by its end) */
const nearG=(b     ,i     )=>{if(onG(b,i))return true;const p=b.p,o=i*3;
 if(i===LWR||i===RWR){const k=i===RWR?1:0,e=(k?REL:LEL)*3;return p[o+2]+(p[o+2]-p[e+2])*b.he-b.gz[FL.NP+k]-.03<K.near;}
 return p[o+2]-b.gz[i]-b.rj[i]<K.near;};
/* a limb whose place the movement has for it is out of its reach from where his trunk holds its shoulder or hip (further
   than the limb is long, less K.near) is as near it as his trunk lets it go: it waits for his trunk, which is judged for
   itself (decided 2026-12-17: a hand 6 cm over the ground at the end of its arm from a shoulder 4 cm high, and a knee 7
   cm up under a hip as high, were waited for, and the phase began again) */
const hangs=(b     ,q     ,j     )=>{const p=b.p,r=(q===0?LSH:q===1?RSH:q===2?LHI:RHI)*3,o=j*3,L=b.L,arm=q<2,s=q&1;
 const l=j===LMID[q]?L[arm?(s?7:5):(s?13:11)]:arm?L[s?7:5]+L[s?8:6]:L[s?13:11]+L[s?14:12];
 const dx=QR[o]-p[r],dy=QR[o+1]-p[r+1],dz=QR[o+2]-p[r+2];return sqrt(dx*dx+dy*dy+dz*dz)>l-K.near;};
/* touching it now, which is what the effort's push back goes into: one still a little above it would be thrown down */
const touching=(b     ,i     )=>b.sup[i]===1||(b.touch[i]&3)!==0||(i===LWR||i===RWR)&&handDown(b,i===RWR?1:0);
/* A key of the movement: his pelvis's place and its two axes (up, his left), his shoulders' two axes, the way his head
   lies from his neck, and for each arm its wrist and where its elbow goes, for each leg its ankle and where its knee goes
   (all in the world). Between two keys each part goes its own way in its own time; a pose is made from a key by his own
   bones (pose(), below). */
const KN=42,KP=0,KU=3,KL=6,KUC=9,KLC=12,KH=15,KW=[18,24],KE=[21,27],KA=[30,36],KK=[33,39];
/* the parts that move each in their own time: his pelvis (and the hips and chest it carries), his shoulders, his head,
   each arm, each leg */
const PT_PEL=0,PT_SHO=1,PT_HEAD=2,PT_ARM=[3,4],PT_LEG=[5,6];
const v3=(a     ,i     ,x     ,y     ,z     )=>{a[i]=x;a[i+1]=y;a[i+2]=z;};
function unit(a     ,i     ){const x=a[i],y=a[i+1],z=a[i+2],n=sqrt(x*x+y*y+z*z);if(n>1e-9){a[i]=x/n;a[i+1]=y/n;a[i+2]=z/n;}else{a[i]=1;a[i+1]=0;a[i+2]=0;}}
/* a[i] with what of it lies along the unit u[j] taken out, made unit (or the guess g, squared the same way) */
function square(a     ,i     ,u     ,j     ,gx     ,gy     ,gz     ){
 let x=a[i],y=a[i+1],z=a[i+2];const d=x*u[j]+y*u[j+1]+z*u[j+2];x-=d*u[j];y-=d*u[j+1];z-=d*u[j+2];
 let n=sqrt(x*x+y*y+z*z);
 if(n<1e-6){x=gx;y=gy;z=gz;const e=x*u[j]+y*u[j+1]+z*u[j+2];x-=e*u[j];y-=e*u[j+1];z-=e*u[j+2];n=sqrt(x*x+y*y+z*z)||1;}
 a[i]=x/n;a[i+1]=y/n;a[i+2]=z/n;
}
const TMP=new Float64Array(KN),LY=new Float64Array(12);
/* the key a pose is in (sixteen joints, the world) */
function keyOf(p     ,k     ){
 v3(k,KP,p[PEL*3],p[PEL*3+1],p[PEL*3+2]);
 v3(k,KU,p[CHE*3]-p[PEL*3],p[CHE*3+1]-p[PEL*3+1],p[CHE*3+2]-p[PEL*3+2]);unit(k,KU);
 v3(k,KL,p[LHI*3]-p[RHI*3],p[LHI*3+1]-p[RHI*3+1],p[LHI*3+2]-p[RHI*3+2]);square(k,KL,k,KU,0,0,1);
 v3(k,KUC,p[NEC*3]-p[CHE*3],p[NEC*3+1]-p[CHE*3+1],p[NEC*3+2]-p[CHE*3+2]);unit(k,KUC);
 v3(k,KLC,p[LSH*3]-p[RSH*3],p[LSH*3+1]-p[RSH*3+1],p[LSH*3+2]-p[RSH*3+2]);square(k,KLC,k,KUC,k[KL],k[KL+1],k[KL+2]);
 v3(k,KH,p[HEA*3]-p[NEC*3],p[HEA*3+1]-p[NEC*3+1],p[HEA*3+2]-p[NEC*3+2]);unit(k,KH);
 for(let s=0;s<2;s++){
  const w=(s?RWR:LWR)*3,e=(s?REL:LEL)*3,a=(s?RAN:LAN)*3,n=(s?RKN:LKN)*3;
  v3(k,KW[s],p[w],p[w+1],p[w+2]);v3(k,KE[s],p[e],p[e+1],p[e+2]);v3(k,KA[s],p[a],p[a+1],p[a+2]);v3(k,KK[s],p[n],p[n+1],p[n+2]);
 }
 return k;
}
/* His trunk's own layout, measured from his body (its two blocks are rigid in the solver: flesh.ts BONE kind 1): each
   hip from his pelvis and each shoulder from his chest, along that block's up, his left and his front, the two sides
   taken as one mirrored (a pose made from them is his, not a lopsided copy of how he lies); and the lengths pelvis to
   chest, chest to neck and neck to head. */
function layOf(b     ,st     ){
 const p=b.p,Y=st.lay||(st.lay=new Float64Array(9)),F=keyOf(p,TMP);
 const along=(o     ,j     ,u     ,l     ,k     )=>{
  /* front = up x left (the world's handedness: flesh.ts frameOf) */
  const fx=F[u+1]*F[l+2]-F[u+2]*F[l+1],fy=F[u+2]*F[l]-F[u]*F[l+2],fz=F[u]*F[l+1]-F[u+1]*F[l];
  const dx=p[j*3]-p[o*3],dy=p[j*3+1]-p[o*3+1],dz=p[j*3+2]-p[o*3+2];
  LY[k]=dx*F[u]+dy*F[u+1]+dz*F[u+2];LY[k+1]=dx*F[l]+dy*F[l+1]+dz*F[l+2];LY[k+2]=dx*fx+dy*fy+dz*fz;
 };
 along(PEL,LHI,KU,KL,0);along(PEL,RHI,KU,KL,3);along(CHE,LSH,KUC,KLC,6);along(CHE,RSH,KUC,KLC,9);
 Y[0]=(LY[0]+LY[3])*.5;Y[1]=(LY[1]-LY[4])*.5;Y[2]=(LY[2]+LY[5])*.5;
 Y[3]=(LY[6]+LY[9])*.5;Y[4]=(LY[7]-LY[10])*.5;Y[5]=(LY[8]+LY[11])*.5;
 Y[6]=b.L[0];Y[7]=b.L[1];Y[8]=b.L[2];
 return Y;
}
/* A reach of two bones (l1, l2) from the joint a, already placed in Q, towards the place t[ti], its middle joint m bent
   towards h[hi], its end e: at t if the bones reach it, else as far towards it as they go (only square roots). */
function reach(Q     ,a     ,m     ,e     ,t     ,ti     ,h     ,hi     ,l1     ,l2     ){
 const ax=Q[a*3],ay=Q[a*3+1],az=Q[a*3+2];
 let dx=t[ti]-ax,dy=t[ti+1]-ay,dz=t[ti+2]-az,d=sqrt(dx*dx+dy*dy+dz*dz);
 if(d<1e-6){dx=0;dy=0;dz=-1;d=1e-6;}else{dx/=d;dy/=d;dz/=d;}
 const lo=abs(l1-l2)+1e-3,hi2=(l1+l2)*.999;if(d<lo)d=lo;else if(d>hi2)d=hi2;
 const x=(l1*l1-l2*l2+d*d)/(2*d),y=sqrt(Math.max(0,l1*l1-x*x));
 let nx=h[hi]-ax,ny=h[hi+1]-ay,nz=h[hi+2]-az;const q=nx*dx+ny*dy+nz*dz;nx-=q*dx;ny-=q*dy;nz-=q*dz;
 let n=sqrt(nx*nx+ny*ny+nz*nz);
 if(n<1e-6){nx=-dz*dx;ny=-dz*dy;nz=1-dz*dz;n=sqrt(nx*nx+ny*ny+nz*nz);if(n<1e-6){nx=1;ny=0;nz=0;n=1;}}
 nx/=n;ny/=n;nz/=n;
 Q[m*3]=ax+dx*x+nx*y;Q[m*3+1]=ay+dy*x+ny*y;Q[m*3+2]=az+dz*x+nz*y;
 Q[e*3]=ax+dx*d;Q[e*3+1]=ay+dy*d;Q[e*3+2]=az+dz*d;
}
/* His hand. Its solid runs on past his wrist along his forearm (flesh.ts K.hand), so a hand put down rests on its end
   and his wrist is as high over the ground as the slope of his forearm lifts it: the movement puts the end on the
   ground, and the wrist where that puts it (decided 2026-12-17: with the wrist itself put on the ground, a hand that bore
   him stood on its end with the wrist 10 cm up and the arm over it straight, so all of him above it was 10 cm higher
   than the movement had him, and the movement waited for him). With the elbow where it is, the end z + (z - e) he is
   on the ground at z = (g + e he) / (1 + he); the arm is reached again to there, twice, as the elbow moves with it. */
const HT=new Float64Array(3);
function handOn(b     ,Q     ,k     ,s     ,l1     ,l2     ){
 const w=(s?RWR:LWR)*3,e=(s?REL:LEL)*3,g=b.gz[FL.NP+s]+.03,he=b.he;
 for(let it=0;it<2;it++){
  if(Q[w+2]+(Q[w+2]-Q[e+2])*he>=g-1e-4)return;
  HT[0]=Q[w];HT[1]=Q[w+1];HT[2]=(g+Q[e+2]*he)/(1+he);
  reach(Q,s?RSH:LSH,s?REL:LEL,s?RWR:LWR,HT,0,k,KE[s],l1,l2);
 }
}
/* where the movement Q has a joint: on the ground (a hand by its end, within 3 cm) */
const planG=(b     ,Q     ,j     )=>j===LWR||j===RWR?Q[j*3+2]+(Q[j*3+2]-Q[(j===LWR?LEL:REL)*3+2])*b.he-b.gz[FL.NP+(j===RWR?1:0)]<.06:
 Q[j*3+2]-b.gz[j]-b.rj[j]<.03;
/* The pose of a key, by his own bones, into Q (sixteen joints, the world); with clamp, none under the ground. */
function pose(b     ,st     ,k     ,Q     ,clamp      ){
 const L=b.L;
 trunkOf(st,k,Q);
 reach(Q,LSH,LEL,LWR,k,KW[0],k,KE[0],L[5],L[6]);reach(Q,RSH,REL,RWR,k,KW[1],k,KE[1],L[7],L[8]);
 if(clamp!==false){handOn(b,Q,k,0,L[5],L[6]);handOn(b,Q,k,1,L[7],L[8]);}
 for(let s=0;s<2;s++){
  const hi=s?RHI:LHI,kn=s?RKN:LKN,an=s?RAN:LAN,l1=L[s?13:11],l2=L[s?14:12];
  if(st.kn&&st.kn[s])kneelLeg(b,Q,hi,kn,an,k,KK[s],KA[s],l1,l2);else reach(Q,hi,kn,an,k,KA[s],k,KK[s],l1,l2);
 }
 if(clamp!==false)for(let i=0;i<NJ;i++){const lo=b.gz[i]+b.rj[i];if(Q[i*3+2]<lo)Q[i*3+2]=lo;}
 return Q;
}
/* his trunk and head of a key into Q (its axes made unit and square first) */
function trunkOf(st     ,k     ,Q     ){
 const Y=st.lay;
 unit(k,KU);square(k,KL,k,KU,0,0,1);unit(k,KUC);square(k,KLC,k,KUC,k[KL],k[KL+1],k[KL+2]);unit(k,KH);
 const ux=k[KU],uy=k[KU+1],uz=k[KU+2],lx=k[KL],ly=k[KL+1],lz=k[KL+2];
 const fx=uy*lz-uz*ly,fy=uz*lx-ux*lz,fz=ux*ly-uy*lx,px=k[KP],py=k[KP+1],pz=k[KP+2];
 v3(Q,PEL*3,px,py,pz);
 v3(Q,CHE*3,px+ux*Y[6],py+uy*Y[6],pz+uz*Y[6]);
 for(let s=0;s<2;s++){const g=s?-1:1,j=(s?RHI:LHI)*3;
  v3(Q,j,px+ux*Y[0]+lx*Y[1]*g+fx*Y[2],py+uy*Y[0]+ly*Y[1]*g+fy*Y[2],pz+uz*Y[0]+lz*Y[1]*g+fz*Y[2]);}
 const cx=Q[CHE*3],cy=Q[CHE*3+1],cz=Q[CHE*3+2],vx=k[KUC],vy=k[KUC+1],vz=k[KUC+2],mx=k[KLC],my=k[KLC+1],mz=k[KLC+2];
 const gx=vy*mz-vz*my,gy=vz*mx-vx*mz,gz=vx*my-vy*mx;
 v3(Q,NEC*3,cx+vx*Y[7],cy+vy*Y[7],cz+vz*Y[7]);
 for(let s=0;s<2;s++){const g=s?-1:1,j=(s?RSH:LSH)*3;
  v3(Q,j,cx+vx*Y[3]+mx*Y[4]*g+gx*Y[5],cy+vy*Y[3]+my*Y[4]*g+gy*Y[5],cz+vz*Y[3]+mz*Y[4]*g+gz*Y[5]);}
 v3(Q,HEA*3,Q[NEC*3]+k[KH]*Y[8],Q[NEC*3+1]+k[KH+1]*Y[8],Q[NEC*3+2]+k[KH+2]*Y[8]);
}
/* Each arm's wrist and elbow, and each leg's ankle and knee, as they lie from its shoulder or hip in that block's own
   frame (up, left, front), into RL at off: a limb that moves goes from where it was to where it goes in these, with
   his trunk, as a limb swings, and not along the straight line between in the world, which runs through him when he
   turns over (the arm that reaches across him, the leg that comes up over the other). */
function relOf(k     ,Q     ,RL     ,off     ){
 for(let q=0;q<4;q++){
  const arm=q<2,s=q&1,r=(arm?(s?RSH:LSH):(s?RHI:LHI))*3,ui=arm?KUC:KU,li=arm?KLC:KL;
  const ux=k[ui],uy=k[ui+1],uz=k[ui+2],lx=k[li],ly=k[li+1],lz=k[li+2],fx=uy*lz-uz*ly,fy=uz*lx-ux*lz,fz=ux*ly-uy*lx;
  const e=arm?KW[s]:KA[s],h=arm?KE[s]:KK[s];
  for(let t=0;t<2;t++){const i=t?h:e,dx=k[i]-Q[r],dy=k[i+1]-Q[r+1],dz=k[i+2]-Q[r+2],o=off+q*6+t*3;
   RL[o]=dx*ux+dy*uy+dz*uz;RL[o+1]=dx*lx+dy*ly+dz*lz;RL[o+2]=dx*fx+dy*fy+dz*fz;}
 }
}
/* A kneeling leg, knee first: the knee down at the height its place in the key has (the ground, or lifted off it), as
   near that place as the thigh from his hip lets it be (straight down under the hip if the hip is more than a thigh
   over it), and the shin from the knee towards the ankle's place. So a knee on the ground is drawn in under him as his
   hips rise, and a leg is never pulled out straight off the ground behind him. */
function kneelLeg(b     ,Q     ,hi     ,kn     ,an     ,k     ,ki     ,ai     ,l1     ,l2     ){
 /* the knee no higher than his hip (a knee he kneels on is under it; with the thigh flat it is level), so the thigh
    goes from flat to hanging without a jump (decided 2026-12-15: a knee put straight under the hip as soon as its place
    rose above it went 0.4 m in a step) */
 const lo=b.gz[kn]+b.rj[kn],hx=Q[hi*3],hy=Q[hi*3+1],hz=Q[hi*3+2],kz=Math.max(lo,Math.min(k[ki+2],hz)),dz=kz-hz,R2=l1*l1-dz*dz;
 if(R2<=0){Q[kn*3]=hx;Q[kn*3+1]=hy;Q[kn*3+2]=hz-l1;}
 else{
  let dx=k[ki]-hx,dy=k[ki+1]-hy,n=sqrt(dx*dx+dy*dy);
  if(n<1e-3){dx=hx-k[ai];dy=hy-k[ai+1];n=sqrt(dx*dx+dy*dy);dx=-dx;dy=-dy;}
  if(n<1e-6){dx=1;dy=0;n=1;}
  const R=sqrt(R2);Q[kn*3]=hx+dx/n*R;Q[kn*3+1]=hy+dy/n*R;Q[kn*3+2]=kz;
 }
 /* the shin the way the key has it, from its knee to its ankle: both move smoothly with the movement, where the knee
    put here and the ankle's place can pass each other and turn the shin round in a step (decided 2026-12-15: in the
    battle the ankle's place jumped 0.42 m in a 30th of a second, and the effort that asked for it threw him) */
 let sx=k[ai]-k[ki],sy=k[ai+1]-k[ki+1],sz=k[ai+2]-k[ki+2],m=sqrt(sx*sx+sy*sy+sz*sz);
 if(m<.05){sx=k[ai]-Q[kn*3];sy=k[ai+1]-Q[kn*3+1];sz=k[ai+2]-Q[kn*3+2];m=sqrt(sx*sx+sy*sy+sz*sz);}
 if(m<1e-6){sx=0;sy=0;sz=-1;m=1;}
 Q[an*3]=Q[kn*3]+sx/m*l2;Q[an*3+1]=Q[kn*3+1]+sy/m*l2;Q[an*3+2]=Q[kn*3+2]+sz/m*l2;
}
/* The trunk of a key turned about the line through (cx, cy, cz) along the unit a, by the turn whose cosine is c and
   sine s (Rodrigues: v c + (a x v) s + a (a.v)(1 - c)). */
function turnKey(k     ,ax     ,ay     ,az     ,cx     ,cy     ,cz     ,c     ,s     ){
 const one=(i     ,pt     )=>{
  let x=k[i],y=k[i+1],z=k[i+2];if(pt){x-=cx;y-=cy;z-=cz;}
  const d=(ax*x+ay*y+az*z)*(1-c),wx=ay*z-az*y,wy=az*x-ax*z,wz=ax*y-ay*x;
  let X=x*c+wx*s+ax*d,Y=y*c+wy*s+ay*d,Z=z*c+wz*s+az*d;if(pt){X+=cx;Y+=cy;Z+=cz;}
  k[i]=X;k[i+1]=Y;k[i+2]=Z;
 };
 one(KP,true);one(KU,false);one(KL,false);one(KUC,false);one(KLC,false);one(KH,false);
}
/* his trunk in the key set down onto the ground: raised or lowered until the lowest of it (its parts' own thickness:
   belly, chest, shoulders and hips) just touches */
function setDown(b     ,st     ,B     ){
 const Q=pose(b,st,B,QR,false),gz=b.gz,cr=b.cr;let need=-9;
 const at=(j     ,r     )=>{const d=gz[j]+r-Q[j*3+2];if(d>need)need=d;};
 at(PEL,cr[C_ABD*2]);at(CHE,Math.max(cr[C_ABD*2+1],cr[C_THO*2]));at(NEC,cr[C_THO*2+1]);
 at(LSH,cr[C_SHO*2]);at(RSH,cr[C_SHO*2+1]);at(LHI,cr[C_HIP*2]);at(RHI,cr[C_HIP*2+1]);
 B[KP+2]+=need;
}
/* the smoothest way from rest to rest (Flash and Hogan 1985) */
const mj=(u     )=>u<=0?0:u>=1?1:u*u*u*(10+u*(-15+6*u));
/* A direction of the key, s of the way from A's to B's (k is made unit again by pose()). No more than a right angle
   apart, straight across. Further apart, by way of the direction halfway between them (their sum made unit; all but
   opposite, the way up made square to A's): a straight line between two directions more than a right angle apart
   passes near nothing, and what is made unit of it there turns half round in a step. Each half is a right angle at
   most, so it turns evenly. (Decided 2026-12-17: one of the infected that began to come up onto its foot with its head
   hanging back had the movement's head swing 42 cm in a 30th of a second, and the muscles that hold the movement's
   shape threw it two metres.) */
function turnDir(A     ,B     ,i     ,s     ,k     ){
 const ax=A[i],ay=A[i+1],az=A[i+2],bx=B[i],by=B[i+1],bz=B[i+2];
 if(ax*bx+ay*by+az*bz>=0){k[i]=ax+(bx-ax)*s;k[i+1]=ay+(by-ay)*s;k[i+2]=az+(bz-az)*s;return;}
 const la=sqrt(ax*ax+ay*ay+az*az)||1,lb=sqrt(bx*bx+by*by+bz*bz)||1;
 let mx=ax/la+bx/lb,my=ay/la+by/lb,mz=az/la+bz/lb,m=sqrt(mx*mx+my*my+mz*mz);
 if(m<.2){const ux=az*az>.8*la*la?1:0,uz=1-ux,t=(ux*ax+uz*az)/(la*la);mx=ux-t*ax;my=-t*ay;mz=uz-t*az;m=sqrt(mx*mx+my*my+mz*mz)||1;}
 mx/=m;my/=m;mz/=m;
 if(s<.5){const t=2*s;k[i]=ax/la+(mx-ax/la)*t;k[i+1]=ay/la+(my-ay/la)*t;k[i+2]=az/la+(mz-az/la)*t;}
 else{const t=2*s-1;k[i]=mx+(bx/lb-mx)*t;k[i+1]=my+(by/lb-my)*t;k[i+2]=mz+(bz/lb-mz)*t;}
}
/* The key at u (0 to 1 of the phase) into k: each part between where it was (A) and where it goes (B) in its own
   window of the phase (W: a start and an end for each of the seven parts), lifted clear of the ground by up to
   lift[part] (m) while it moves. Directions turn by turnDir. */
const TQ=new Float64Array(N3);
function between(st     ,A     ,B     ,W     ,lift     ,u     ,k     ,ahead      ){
 const at=(pt     )=>{const a=W[pt*2],z=W[pt*2+1];return z>a?Math.max(0,Math.min(1,(u-a)/(z-a))):0;};
 const go=(i     ,n     ,s     )=>{for(let j=i;j<i+n;j++)k[j]=A[j]+(B[j]-A[j])*s;};
 const sp=mj(at(PT_PEL)),ss=mj(at(PT_SHO));
 go(KP,3,sp);turnDir(A,B,KU,sp,k);turnDir(A,B,KL,sp,k);turnDir(A,B,KUC,ss,k);turnDir(A,B,KLC,ss,k);turnDir(A,B,KH,mj(at(PT_HEAD)),k);
 /* off the line by via at the middle of the hips' window, by a bump that starts and ends at rest, 64 (s(1-s))^3, as
    the line itself does (mj). (Decided 2026-12-17: by 4 s(1-s), whose slope is 4 where it starts, the plan set his hips
    going at 0.7 m/s from rest as he came up off his knee, and stopped them so at the end) */
 if(st.via){const w=at(PT_PEL),q=w*(1-w),c=64*q*q*q;k[KP]+=st.via[0]*c;k[KP+1]+=st.via[1]*c;}
 trunkOf(st,k,TQ);
 const RL=st.rel,use=st.use,BU=st.bul;
 for(let q=0;q<4;q++){
  const arm=q<2,s=q&1,pt=arm?PT_ARM[s]:PT_LEG[s],e=arm?KW[s]:KA[s],h=arm?KE[s]:KK[s],w=at(pt),m=mj(w);
  if(use&&use[q]){
   const r=(arm?(s?RSH:LSH):(s?RHI:LHI))*3,ui=arm?KUC:KU,li=arm?KLC:KL;
   const ux=k[ui],uy=k[ui+1],uz=k[ui+2],lx=k[li],ly=k[li+1],lz=k[li+2],fx=uy*lz-uz*ly,fy=uz*lx-ux*lz,fz=ux*ly-uy*lx;
   /* round his trunk, not through it (bulge()): the way bows out by BU at its middle */
   const bw=BU?4*m*(1-m):0;
   for(let t=0;t<2;t++){
    const o=q*6+t*3,i=t?h:e,a=RL[o]+(RL[24+o]-RL[o])*m,c=RL[o+1]+(RL[25+o]-RL[o+1])*m+(bw?BU[o+1]*bw:0),d=RL[o+2]+(RL[26+o]-RL[o+2])*m+(bw?BU[o+2]*bw:0);
    k[i]=TQ[r]+ux*a+lx*c+fx*d;k[i+1]=TQ[r+1]+uy*a+ly*c+fy*d;k[i+2]=TQ[r+2]+uz*a+lz*c+fz*d;
   }
  }else{go(e,3,m);go(h,3,m);}
  const lf=lift[pt]*4*w*(1-w);k[e+2]+=lf;k[h+2]+=lf;
  /* a hand, a knee or a foot being put where it should be (replace()): from where it was picked up to its place now,
     lifted clear, by its own clock (ahead: seconds on from it) */
  const rT=st.rpT;
  if(rT&&rT[q]>0){
   const v=(st.rpt[q]+(ahead||0))/rT[q],x=v>1?1:v<0?0:v,mm=mj(x),up=K.lift*4*x*(1-x),E=st.rpe,o=q*6,pv=st.rpk&&st.rpk[q];
   for(let c=0;c<3;c++){k[e+c]=E[o+c]+(k[e+c]-E[o+c])*mm;if(!pv)k[h+c]=E[o+3+c]+(k[h+c]-E[o+3+c])*mm;}
   k[e+2]+=up;if(!pv)k[h+2]+=up;
  }
 }
 return k;
}
/* The phases: for each of the seven parts (pelvis, shoulders, head, two arms, two legs) its window of the phase and
   how far it is lifted clear. Rolling, the arms and the legs are given as (far, near) to the side he rolls onto; the
   rest as (lead, rear) for the legs, the forward one and the kneeling one. EST, from the order a roll and a rise are
   done in (VanSant 1988: the head and the reaching arm lead a roll; Schwickert 2016: the hands take the weight before
   the hips lift). */
/* 'over' is from his side onto his hands and knees in one: his upper hand goes down in front of his chest first and
   takes his weight, his shoulders turn and come up off the ground before his hips, and only then does the arm he lay on
   come out from under him (decided 2026-12-17: turned flat onto his front first, he rolled onto that arm and lay on it:
   the elbow held 14 to 17 cm under its place, the upper shoulder 15 cm high, and the phase stalled twice). Physical
   therapists teach the same order from side-lying: the upper hand down, push, the knees drawn under. And a hand, knee
   or foot that bears him moves while the others bear him, one at a time as far as it can be, as a man on all fours
   moves: on his hands and knees each knee comes forward in turn, and from there his forward foot comes through to the
   ground while his hands and his other knee still bear him, before his trunk comes up off his hands (decided
   2026-12-17: with both knees off the ground at once, or his hands lifted before his foot was down, a man carrying 50
   kg had his own weight on one knee and sank). A part whose window is empty does not move in that phase: its place
   there is where the phase began (between()). */
const PH     ={
 roll1:{W:[.25,1, .1,.85, 0,.45, 0,.7, 0,.5, 0,.65, .2,1],lift:[0,0,0,.15,.05,.12,0]},
 over:{W:[.15,1, .1,.75, 0,.6, 0,.42, .3,.85, .3,.85, .45,1],lift:[0,0,0,.08,.06,.05,0]},
 /* from sitting: his knees drawn up and his trunk turned and leant over to the side he goes, the near hand down first
    and the far one reaching across after it as his shoulders come round, his seat still down (EST). The arms are given
    as (far, near), as rolling */
 sit:{W:[0,.7, 0,.6, 0,.5, .15,.7, 0,.45, 0,.5, 0,.5],lift:[0,0,0,.05,.05,0,0]},
 place:{W:[0,0, 0,0, 0,.6, 0,.8, .2,1, 0,0, 0,0],lift:[0,0,0,.08,.08,0,0]},
 /* pressing up, his second knee begins as his first is a third of its way (decided 2026-12-17: one strictly after the
    other, the press took 1.1 s at the speed a leg can be swung, twice the law's share) */
 push:{W:[.3,1, 0,.6, 0,.7, 0,.5, 0,.5, .2,.75, .4,.95],lift:[0,0,0,0,0,.05,.05]},
 foot:{W:[.2,1, .3,1, .3,.9, .45,1, .45,1, 0,.65, .6,1],lift:[0,0,0,.04,.04,K.stepUp,.04]},
 /* the forward foot through to a half-kneel, where the pose he ends in does not kneel: up off it is a phase of its own */
 half:{W:[.2,1, .3,1, .3,.9, .5,1, .5,1, 0,.8, 0,0],lift:[0,0,0,.04,.04,K.stepUp,0]},
 up:{W:[0,1, 0,.85, 0,.7, 0,.9, 0,.9, 0,1, .5,1],lift:[0,0,0,.03,.03,0,.06]}
};
const KNOW=new Float64Array(KN),KNEXT=new Float64Array(KN),QR=new Float64Array(N3),QN=new Float64Array(N3),SP=new Float64Array(N3);
const rolling=(ph     )=>ph==='roll1'||ph==='over';
/* the phase's windows and lifts with its limbs on their sides, and what may bear him in it */
function windows(st     ){
 const d=PH[st.ph==='foot'&&!st.kneel?'half':st.ph],W=st.W||(st.W=new Float64Array(14)),Lf=st.lf||(st.lf=new Float64Array(7)),BRS=st.brs||(st.brs=[]);for(let i=0;i<14;i++)W[i]=d.W[i];for(let i=0;i<7;i++)Lf[i]=d.lift[i];
 const roll=rolling(st.ph),near=st.sd>0?1:0,far=1-near;
 /* the table has (far, near) or (lead, rear) in the places of (left, right) */
 const swapArms=(roll||st.ph==='sit')&&near===0,swapLegs=roll?near===0:st.lead===1;
 if(swapArms){let t=W[6];W[6]=W[8];W[8]=t;t=W[7];W[7]=W[9];W[9]=t;t=Lf[3];Lf[3]=Lf[4];Lf[4]=t;}
 if(swapLegs){let t=W[10];W[10]=W[12];W[12]=t;t=W[11];W[11]=W[13];W[13]=t;t=Lf[5];Lf[5]=Lf[6];Lf[6]=t;}
 BRS.length=0;
 const nSH=near?RSH:LSH,nHI=near?RHI:LHI;
 if(st.ph==='roll1')BRS.push(nSH,nHI,near?RKN:LKN,near?RAN:LAN,far?RAN:LAN,LWR,RWR);
 else if(st.ph==='over')BRS.push(nSH,nHI,LKN,RKN,LAN,RAN,LWR,RWR);
 else if(st.ph==='place')BRS.push(PEL,CHE,LSH,RSH,LHI,RHI,LKN,RKN,LAN,RAN);
 else if(st.ph==='sit')BRS.push(PEL,LHI,RHI,LWR,RWR,LAN,RAN);
 else BRS.push(LWR,RWR,LKN,RKN,LAN,RAN);
}
/* how he lies now: 'sit' (his hips down, his trunk up), 'back', 'side', 'front' (low), 'fours' (his hips up off his
   knees) or 'kneel' (a foot forward and down, its knee up) */
function lyingOf(b     ,st     ){
 const p=b.p,k=keyOf(p,TMP),gz=b.gz;
 const fz=k[KU]*k[KL+1]-k[KU+1]*k[KL];      // his front's height: (up x left).z
 /* sitting: his hips on the ground and his trunk well up off it, his front not to the ground (fallen back onto his seat,
    propped on his hands). Taken for lying on his back, he was rolled as from there, about the line of a trunk that was
    upright: he drew himself into a ball and never got up (decided 2026-12-17) */
 if(k[KU+2]>K.sitUp&&p[PEL*3+2]-gz[PEL]<.3&&fz>-.4)return'sit';
 if(fz>.4)return'back';
 if(fz>-.4)return'side';
 const hp=p[PEL*3+2]-gz[PEL];
 for(let s=0;s<2;s++){
  const a=s?RAN:LAN,h=s?RHI:LHI,n=s?RKN:LKN,ahead=(p[a*3]-p[h*3])*st.ex+(p[a*3+1]-p[h*3+1])*st.ey;
  if(onG(b,a)&&ahead>.12&&hp>.3&&p[n*3+2]-gz[n]>.25)return'kneel';
 }
 return hp>.3?'fours':'front';
}
/* the phase his body is in now, and with it which way he will roll */
function phaseFor(b     ,st     ,o     ){
 const how=lyingOf(b,st),lz=TMP[KL+2],cap=o&&o.cap||ONE;
 if(how==='sit'){
  /* sitting, he turns to one side onto his hands and knees: the way his trunk already leans, or towards his stronger
     arm, which goes down first; and the other way from last time, if that did not go. He will face that side. */
  let lx=TMP[KL],ly=TMP[KL+1];const n=sqrt(lx*lx+ly*ly)||1;lx/=n;ly/=n;     // his left, along the ground
  const lean=TMP[KU]*lx+TMP[KU+1]*ly;                                     // his trunk over to his left (+) or right (-)
  let sd=lean>.1?-1:lean<-.1?1:(cap.rArm>=cap.lArm?1:-1);                  // 1: to his right
  if(st.flip)sd=-sd;
  st.sd=sd;st.ex=-lx*sd;st.ey=-ly*sd;
  return'sit';
 }
 if(how==='back'){
  /* rolling to his right his left comes up; so roll the way he already leans, or so that his stronger arm reaches
     over; and the other way from last time, if that did not go */
  let sd=lz>.15?1:lz<-.15?-1:(cap.lArm>=cap.rArm?1:-1);
  if(st.flip)sd=-sd;
  st.sd=sd;return'roll1';
 }
 /* on his side, or face down but turned more than 30 degrees onto one side (his hips' left more than half up or down):
    he turns over onto his hands and knees ('over'); his hands cannot both reach the ground from there, and a trunk so
    turned is not one he presses straight up (decided 2026-12-15: tackled men lay at about 45 degrees and pressed on one
    hand) */
 if(how==='side'||how==='front'&&abs(lz)>.5){st.sd=lz>0?1:-1;return'over';}
 if(how==='front'){
  /* his hands already under his shoulders: he presses up from there */
  const P=pose(b,st,keyOf(b.p,KNOW),SP);let under=0;
  for(let s=0;s<2;s++){const w=(s?RWR:LWR)*3,sh=(s?RSH:LSH)*3,dx=b.p[w]-P[sh],dy=b.p[w+1]-P[sh+1];
   if(onG(b,s?RWR:LWR)&&dx*dx+dy*dy<.04)under++;}
  return under===2?'push':'place';
 }
 return how==='fours'?'foot':'up';
}
/* Begin a phase from where his body is: A his body as it is, B made here from his own bones and where his hands, knees
   and feet are. */
function phaseBegin(b     ,st     ,o     ,ph     ){
 const p=b.p,gz=b.gz,L=b.L,Y=st.lay,A=st.A||(st.A=new Float64Array(KN)),B=st.B||(st.B=new Float64Array(KN));
 st.ph=ph;st.tau=0;st.held=0;st.over=0;if(st.rpT)st.rpT.fill(0);
 /* whether the pose he ends in kneels (its kneeling knee within K.kneelH of the ground): then he comes up onto his forward
    foot straight into it; if not, through a half-kneel, and up off it */
 {const S=o&&o.stand,rk=st.lead?LKN:RKN;st.kneel=!!S&&S[rk*3+2]-b.gz[rk]<K.kneelH;}
 /* the legs he kneels on are laid out knee first (kneelLeg) */
 const kn=st.kn||(st.kn=[0,0]);kn[0]=kn[1]=0;
 if(ph==='push'||ph==='over')kn[0]=kn[1]=1;else if(ph==='foot'||ph==='up')kn[1-st.lead]=1;
 keyOf(p,A);for(let i=0;i<KN;i++)B[i]=A[i];
 const ex=st.ex,ey=st.ey,lwx=ey,lwy=-ex;     // the way he will face, along the ground, and his left when he does
 const arm=[L[5]+L[6],L[7]+L[8]],thigh=[L[11],L[13]],shin=[L[12],L[14]];
 if(rolling(ph)){
  /* rolling towards n (his right as he lies on his back for sd 1, his left for -1): his trunk is turned over the side
     he lies on, about the ground under his near shoulder and hip, until his front faces n (roll1) or the ground
     (over), and set down */
  const nx=lwx*st.sd,ny=lwy*st.sd,near=st.sd>0?1:0,far=1-near,two=ph==='over';
  const ax=-ny,ay=nx,ns=(near?RSH:LSH)*3,nh=(near?RHI:LHI)*3;
  const cx=(p[ns]+p[nh])*.5,cy=(p[ns+1]+p[nh+1])*.5,cz=(gz[near?RSH:LSH]+gz[near?RHI:LHI])*.5;
  let fx=A[KU+1]*A[KL+2]-A[KU+2]*A[KL+1],fy=A[KU+2]*A[KL]-A[KU]*A[KL+2],fz=A[KU]*A[KL+1]-A[KU+1]*A[KL];
  const fa=fx*ax+fy*ay;fx-=fa*ax;fy-=fa*ay;const fn=sqrt(fx*fx+fy*fy+fz*fz)||1;fx/=fn;fy/=fn;fz/=fn;
  const tx=two?0:nx,ty=two?0:ny,tz=two?-1:0;
  const c=fx*tx+fy*ty+fz*tz,s=((fy*tz-fz*ty)*ax+(fz*tx-fx*tz)*ay);
  turnKey(B,ax,ay,0,cx,cy,cz,c,s);
  /* his head kept up off the ground, the way he faces: along his trunk and lifted */
  v3(B,KH,B[KU]*.8+(two?0:nx*.2),B[KU+1]*.8+(two?0:ny*.2),B[KU+2]*.8+(two?.5:.3));
  setDown(b,st,B);
  const Q=pose(b,st,B,QR);
  if(!two){
   /* the near arm up past his head along the ground, out of the way of the roll; the far one across his chest to the
      ground in front of him, where it will push */
   const nsh=(near?RSH:LSH)*3,fsh=(far?RSH:LSH)*3,nw=near?RWR:LWR,fw=far?RWR:LWR;
   v3(B,KW[near],Q[nsh]+ex*arm[near]*.75+nx*.05,Q[nsh+1]+ey*arm[near]*.75+ny*.05,gz[nw]+b.rj[nw]);
   v3(B,KE[near],Q[nsh]+ex*.3,Q[nsh+1]+ey*.3,Q[nsh+2]+.05);
   v3(B,KW[far],Q[CHE*3]+nx*.35+ex*.12,Q[CHE*3+1]+ny*.35+ey*.12,gz[fw]+b.rj[fw]);
   v3(B,KE[far],Q[fsh]+nx*.12,Q[fsh+1]+ny*.12,Q[fsh+2]+.25);
   /* the near leg along the ground; the far one comes over it, its knee down on the ground in front of him (as a man
      lies who is put on his side), its foot back over the near leg's calf and clear of it: there is no ground for it
      there (decided 2026-12-17: sent to the ground just in front of the near leg it came down on that leg's knee, lay
      5 cm up, and the roll waited for it to be down) */
   const nhi=(near?RHI:LHI)*3,fhi=(far?RHI:LHI)*3,na=near?RAN:LAN,fk=far?RKN:LKN,nl=(thigh[near]+shin[near])*.95;
   v3(B,KA[near],Q[nhi]-ex*nl+nx*.04,Q[nhi+1]-ey*nl+ny*.04,gz[na]+b.rj[na]);
   v3(B,KK[near],Q[nhi]-ex*thigh[near]+nx*.12,Q[nhi+1]-ey*thigh[near]+ny*.12,Q[nhi+2]);
   const kz=gz[fk]+b.rj[fk],dk=Q[fhi+2]-kz,kr=sqrt(Math.max(.01,thigh[far]*thigh[far]*.9-dk*dk));
   v3(B,KK[far],Q[fhi]-ex*.1+nx*kr,Q[fhi+1]-ey*.1+ny*kr,kz);
   v3(B,KA[far],B[KK[far]]-ex*shin[far]*.85-nx*.12,B[KK[far]+1]-ey*shin[far]*.85-ny*.12,kz+.12);
  }else{
   /* where his hands would go were he lying on his front, and from there his hands and knees. The hand on the side he
      lies on stays where it is if it is down and near its place: he pushes himself up on it, and a hand bearing his
      weight is not moved until it bears none (decided 2026-12-17: sent under his shoulder while he pressed on it, it
      stayed, his trunk turned as much as 30 degrees round it, and he waited for it) */
   handsUnder(b,B,Q,ex,ey);
   const nw=(near?RWR:LWR)*3,kw=KW[near];
   if(handDown(b,near)){const dx=p[nw]-B[kw],dy=p[nw+1]-B[kw+1];if(dx*dx+dy*dy<K.keep*K.keep){B[kw]=p[nw];B[kw+1]=p[nw+1];}}
   fours(b,st,B);
  }
 }else if(ph==='sit'){
  /* from sitting: his knees drawn up, his trunk leant over to the side he goes and his shoulders turned square to it,
     both hands down under them there, his seat still on the ground; from there he presses up onto his hands and knees
     ('push'). A man sat on the ground turns, puts both hands down to one side and comes up onto his knees (VanSant
     1988; the side-sit of the physical therapists). His shoulders K.sitOut out over the ground beside him, his hands
     under them, as high as his trunk then holds them over his seat (decided 2026-12-17: leant only as far as an arm's
     length over his hands, his shoulders stood nearly over his hips and the far hand's place lay on his own near thigh) */
  const th=[L[11],L[13]],sh=[L[12],L[14]],tl=Y[6]+Y[3]-Y[0];
  const d=Math.min(K.sitOut,tl*.9),rise=sqrt(Math.max(.01,tl*tl-d*d));
  v3(B,KU,ex*d,ey*d,rise);unit(B,KU);
  /* his pelvis keeps its own left (tipped onto the near hip by the lean); his chest turns its whole way */
  const l0x=-st.sd*ex,l0y=-st.sd*ey;
  v3(B,KL,l0x,l0y,0);square(B,KL,B,KU,l0x,l0y,0);
  for(let i=0;i<3;i++)B[KUC+i]=B[KU+i];
  v3(B,KLC,lwx,lwy,0);square(B,KLC,B,KUC,lwx,lwy,0);
  v3(B,KH,B[KUC]*.8+ex*.25,B[KUC+1]*.8+ey*.25,B[KUC+2]*.8+.2);unit(B,KH);
  setDown(b,st,B);
  const Q=pose(b,st,B,QR);
  for(let s=0;s<2;s++){
   const shj=(s?RSH:LSH)*3,g=s?-1:1,w=s?RWR:LWR;
   v3(B,KW[s],Q[shj]+ex*.05,Q[shj+1]+ey*.05,gz[w]+b.rj[w]);
   v3(B,KE[s],(Q[shj]+B[KW[s]])*.5+lwx*g*.1,(Q[shj+1]+B[KW[s]+1])*.5+lwy*g*.1,(Q[shj+2]+B[KW[s]+2])*.5);
  }
  /* his legs folded down to the side away from his hands (a side-sit): his thighs along the ground forward and away, his
     shins back from his knees, so that his hands have the ground beside him clear (decided 2026-12-17: with his knees
     drawn up in front of him, the far hand's place, under its shoulder turned square to the way he goes, was where his
     near knee stood, and he waited for it for three seconds) */
  let fx=B[KU+1]*B[KL+2]-B[KU+2]*B[KL+1],fy=B[KU+2]*B[KL]-B[KU]*B[KL+2];const fn=sqrt(fx*fx+fy*fy)||1;fx/=fn;fy/=fn;
  let tx=fx-ex,ty=fy-ey;const tn=sqrt(tx*tx+ty*ty)||1;tx/=tn;ty/=tn;
  let sx=-fx*.6-ex*.8,sy=-fy*.6-ey*.8;const sn=sqrt(sx*sx+sy*sy)||1;sx/=sn;sy/=sn;
  for(let s=0;s<2;s++){
   const h=(s?RHI:LHI)*3,kj=s?RKN:LKN,an=s?RAN:LAN,kz=gz[kj]+b.rj[kj],dz=Q[h+2]-kz,r=sqrt(Math.max(.01,th[s]*th[s]-dz*dz));
   v3(B,KK[s],Q[h]+tx*r,Q[h+1]+ty*r,kz);
   v3(B,KA[s],B[KK[s]]+sx*sh[s]*.95,B[KK[s]+1]+sy*sh[s]*.95,gz[an]+b.rj[an]);
  }
 }else if(ph==='place'){
  /* his hands under his shoulders and his head up off the ground, as he lies */
  v3(B,KH,ex,ey,.5);unit(B,KH);
  handsUnder(b,B,pose(b,st,A,SP),ex,ey);
 }else if(ph==='push'){
  /* his hands stay where they are, on the ground; from there, his hands and knees */
  for(let s=0;s<2;s++){const w=s?RWR:LWR;B[KW[s]+2]=gz[w]+b.rj[w];}
  fours(b,st,B);
 }else if(ph==='foot'&&!st.kneel){
  /* his trunk comes up off his hands over his knees (his hips a little back and over the kneeling one), his hands to
     his forward knee and his other thigh, and his forward foot comes through, a little out to clear his trunk, to the
     ground where the pose he ends in has it from his kneeling knee (or, without one, under his chest) */
  const ld=st.lead,rr=1-ld,P=pose(b,st,A,SP),og=ld?-1:1;     // og: the forward leg's side, as his left (1) or right (-1)
  const hmx=(P[LHI*3]+P[RHI*3])*.5,hmy=(P[LHI*3+1]+P[RHI*3+1])*.5,rk=(rr?RKN:LKN)*3;
  const zH=gz[PEL]+b.rj[LKN]+(thigh[0]+thigh[1])*.5*.97;
  v3(B,KU,ex*.57,ey*.57,.82);unit(B,KU);v3(B,KL,lwx,lwy,0);
  hipsAt(B,Y,hmx-ex*.04+(p[rk]-hmx)*.25,hmy-ey*.04+(p[rk+1]-hmy)*.25,zH);
  v3(B,KUC,ex*.4,ey*.4,.92);unit(B,KUC);v3(B,KLC,lwx,lwy,0);
  v3(B,KH,ex*.3,ey*.3,1);unit(B,KH);
  const f=footFrom(b,st,o,P,ex,ey,og);
  const la=ld?RAN:LAN;
  v3(B,KA[ld],f[0],f[1],gz[la]+b.rj[la]);
  v3(B,KK[ld],f[0]+ex*.1+lwx*og*.04,f[1]+ey*.1+lwy*og*.04,gz[la]+b.rj[la]+shin[ld]);
  const Q=pose(b,st,B,QR);
  /* his hands: the forward one to the top of that knee, the other to the front of his other thigh */
  v3(B,KW[ld],B[KK[ld]]-ex*.04,B[KK[ld]+1]-ey*.04,B[KK[ld]+2]+.08);
  const rh=(rr?RHI:LHI)*3;
  v3(B,KW[rr],Q[rh]+ex*.22-lwx*og*.04,Q[rh+1]+ey*.22-lwy*og*.04,Q[rh+2]-.12);
  for(let s=0;s<2;s++){const sh=(s?RSH:LSH)*3,g=s?-1:1;v3(B,KE[s],Q[sh]+lwx*g*.15,Q[sh+1]+lwy*g*.15,Q[sh+2]-.2);}
 }else if(ph==='foot'){
  /* his forward foot comes through to the ground where the pose he ends in has it from his kneeling knee (footFrom), a
     little out to clear his trunk, and he comes up onto it as it goes down: his trunk off his hands and upright, his
     hands off the ground once the foot is nearly down, into the pose he ends in, set on that foot (upTarget). In one,
     as a man gets up: he does not stop on his knee with his hands on it first (decided 2026-12-17: in two, a hurried
     man with 50 kg on him took 0.9 s from his hands and knees to the pose he ends in, where the battle's law gives him
     0.5) */
  const ld=st.lead,P=pose(b,st,A,SP),og=ld?-1:1;     // og: the forward leg's side, as his left (1) or right (-1)
  const f=footFrom(b,st,o,P,ex,ey,og);st.fa[0]=f[0];st.fa[1]=f[1];
  upTarget(b,st,o,B);
 }else if(ph==='up'){
  const la=(st.lead?RAN:LAN)*3;st.fa[0]=p[la];st.fa[1]=p[la+1];
  upTarget(b,st,o,B);
 }
 windows(st);
 /* coming up onto his forward foot with the knee he is to kneel on still up (his trunk high on that side as he came over
    onto his hands and knees), that knee goes down first, and the forward foot comes through once it bears: his hands
    leave the ground after (decided 2026-12-17: the foot brought through over a knee 7 cm up, a man with 50 kg on him at
    his own pace had nothing under him but his hands, fell forward over them, and began again) */
 if(ph==='foot'&&!nearG(b,st.lead?LKN:RKN)){
  const W=st.W,r=10+2*(1-st.lead),l=10+2*st.lead;
  W[r]=0;W[r+1]=.35;W[l]=.3;W[l+1]=.9;for(let i=6;i<10;i+=2){W[i]=.65;W[i+1]=1;}
 }
 /* which limbs swing with his trunk (their way from where they are to where they go is the shorter in its frame: the
    arm he reaches across himself with as he turns over) and which go by the world (shorter there: a hand he keeps on
    the ground, a knee he kneels on, which his trunk turning over them must not carry round) */
 const RL=st.rel||(st.rel=new Float64Array(48)),use=st.use||(st.use=[0,0,0,0]);
 trunkOf(st,A,SP);relOf(A,SP,RL,0);trunkOf(st,B,QR);relOf(B,QR,RL,24);
 for(let q=0;q<4;q++){
  const e=q<2?KW[q&1]:KA[q&1],dx=B[e]-A[e],dy=B[e+1]-A[e+1],dz=B[e+2]-A[e+2],o=q*6;
  const rx=RL[24+o]-RL[o],ry=RL[25+o]-RL[o+1],rz=RL[26+o]-RL[o+2],dw=dx*dx+dy*dy+dz*dz;
  use[q]=dw>.0025&&dw>rx*rx+ry*ry+rz*rz&&!(q>=2&&kn[q&1])?1:0;
 }
 bulge(b,st);
 st.T=Math.max(durOf(b,st,o,ph),leastT(b,st));
}
/* A hand or an elbow carried round with his trunk (use[]) goes from where it is to where it goes along a straight line in
   his trunk's frame. Where that line passes through his trunk (an arm laid across his chest, or brought from his side to
   the ground in front of him), its way is bowed out round it: where it passes nearest the middle of his chest and belly,
   K.clear off their skin (their thickness and its own), in the frame's left and front, on the side the line already
   passes (round his front if it passes through his middle). Into st.bul, as the most it is off the line at the middle
   (between() bows it by 4 m (1 - m) of that). Decided 2026-12-17: drawn straight, the arm he reached across himself with
   was held 15 to 25 degrees short by his own chest, and the clock waited for it. */
function bulge(b     ,st     ){
 const BU=st.bul||(st.bul=new Float64Array(24)),RL=st.rel,Y=st.lay,cr=b.cr,use=st.use;BU.fill(0);
 const R0=Math.max(cr[C_THO*2],cr[C_THO*2+1],cr[C_ABD*2],cr[C_ABD*2+1])+K.clear,lo=-Y[3]-Y[6],hi=-Y[3]+Y[7];
 for(let q=0;q<2;q++){
  if(!use[q])continue;
  /* his chest's middle from this shoulder, in its frame (up, left, front) */
  const cl=-(q?-1:1)*Y[4],cf=-Y[5];
  for(let t=0;t<2;t++){
   const o=q*6+t*3,R=R0+b.rj[t?(q?REL:LEL):(q?RWR:LWR)];
   const a0=RL[o],l0=RL[o+1]-cl,f0=RL[o+2]-cf,dl=RL[25+o]-RL[o+1],df=RL[26+o]-RL[o+2],dd=dl*dl+df*df;
   /* the nearest the line comes to the middle, seen down his spine; kept off the ends, which are where they are */
   let s=dd>1e-9?-(l0*dl+f0*df)/dd:.5;if(s<.15)s=.15;else if(s>.85)s=.85;
   const up=a0+(RL[24+o]-a0)*s;if(up<lo||up>hi)continue;
   const pl=l0+dl*s,pf=f0+df*s,r=sqrt(pl*pl+pf*pf);if(r>=R)continue;
   let nl=0,nf=1;if(r>1e-3){nl=pl/r;nf=pf/r;}
   const need=(R-r)/(4*s*(1-s));BU[o+1]=nl*need;BU[o+2]=nf*need;
  }
 }
}
/* The least time a phase can take, whatever the law and his hurry: the middle of his mass is not asked to stop rising
   faster than gravity stops it (he can only push, never pull himself down), nor to speed up or slow along the ground
   faster than his grip lets him (K.grip of g). The smoothest move over d in a window of T peaks at 5.77 d / T^2 (Flash and
   Hogan 1985: (d / T^2)(60u - 180u^2 + 120u^3) at u = 0.21 and 0.79), so the window needs T of at least
   sqrt(5.77 d / a). */
const QA=new Float64Array(N3),QB=new Float64Array(N3);
function leastT(b     ,st     ){
 const W=st.W,g=FL.K.g;pose(b,st,st.A,QA);pose(b,st,st.B,QB);let t=0;
 const LW=st.ltw||(st.ltw=new Float64Array(7));LW.fill(0);     // each part's least time (s), for a look at what sets it
 /* what gravity and his grip act on is the middle of his mass (his joints' masses, his belly's and chest's inner masses
    with his pelvis and chest); his trunk turning about it is his muscles' doing (decided 2026-12-17: counted joint by
    joint, his chest coming up off his hands over his hips was taken for a slide along the ground, and the half-kneel
    took four times the law's time) */
 {const w=W[PT_PEL*2+1]-W[PT_PEL*2];
  if(w>0){
   const m=b.m;let ax=0,ay=0,az=0,bx=0,by=0,bz=0,M=0;
   for(let i=0;i<NJ;i++){const mi=m[i]+(i===PEL?m[16]:i===CHE?m[17]:0),o=i*3;
    ax+=QA[o]*mi;ay+=QA[o+1]*mi;az+=QA[o+2]*mi;bx+=QB[o]*mi;by+=QB[o+1]*mi;bz+=QB[o+2]*mi;M+=mi;}
   const dx=(bx-ax)/M,dy=(by-ay)/M,dz=(bz-az)/M,dh=sqrt(dx*dx+dy*dy);
   const a=Math.max(dz>0?dz/g:0,dh/(K.grip*g)),tw=sqrt(5.77*a)/w;LW[0]=tw;if(tw>t)t=tw;
  }}
 /* hips that go by a point off the line (overFoot): along the ground no faster than his grip allows on the path the plan
    lays (between(): D along the line by mj, whose second derivative is 60s - 180s^2 + 120s^3, and V off it by
    64 (s(1-s))^3, whose second derivative is 384 s(1-s)(1 - 5s + 5s^2)), the most of their sum found at 33 points of the
    window. (Decided 2026-12-17: timed as if his hips stopped at the point, half their window each way, a man coming up
    off his knee onto his front foot was given 1.4 s where the path asks 1.0) */
 const V=st.via,w=W[PT_PEL*2+1]-W[PT_PEL*2];
 if(V&&(V[0]||V[1])&&w>0){
  const Dx=QB[PEL*3]-QA[PEL*3],Dy=QB[PEL*3+1]-QA[PEL*3+1];let am=0;
  for(let j=0;j<=32;j++){const s=j/32,e=s*(60+s*(-180+120*s)),q=s*(1-s),c=384*q*(1+s*(-5+5*s)),ax=Dx*e+V[0]*c,ay=Dy*e+V[1]*c,a2=ax*ax+ay*ay;if(a2>am)am=a2;}
  const tw=sqrt(sqrt(am)/(K.grip*g))/w;
  if(tw>t)t=tw;
 }
 /* and no limb, nor his head, swung faster than it can be (K.armAcc and armVel, legAcc and legVel, headAcc and headVel;
    the infected's at K.infRate): the way its end and its middle go from the joint it hangs from, as an angle about that
    joint (the way over the length from there; where his trunk carries the joint is his trunk's doing, not the limb's), in no less time than the reach K's figures come from takes over the same angle: those
    are what a move half speeding up and half slowing down asks (4 times the angle over its time squared, twice it over
    its time: DeGoede et al. 2001's hand, 1.1 rad in 0.279 s), so a move of the same speed takes 2 sqrt(angle / acc), or
    2 angle / vel (decided 2026-12-17: a phase timed by the law alone sent his hands 18 cm a step under his shoulders and
    a far arm 24 cm a step over him; the body followed. Timed by the smoothest move's own peaks, 5.77 and 1.875, every
    limb was a fifth slower than the reach measured, and a hurried man took twice the law's time to his knee) */
 const RL=st.rel,use=st.use,L=b.L,rate=st.inf?K.infRate:1;
 const swung=(pt     ,th     ,acc     ,vel     )=>{
  const w=W[pt*2+1]-W[pt*2];if(!(w>0)||!(th>0))return;
  const tw=Math.max(2*sqrt(th/(acc*rate)),2*th/(vel*rate))/w;if(tw>LW[pt])LW[pt]=tw;if(tw>t)t=tw;
 };
 for(let q=0;q<4;q++){
  const arm=q<2,s=q&1,l1=L[arm?(s?7:5):(s?13:11)],l2=L[arm?(s?8:6):(s?14:12)];
  let th=0;
  for(let jt=0;jt<2;jt++){
   const o=q*6+jt*3;let d=0;
   if(use&&use[q]){const dx=RL[24+o]-RL[o],dy=RL[25+o]-RL[o+1],dz=RL[26+o]-RL[o+2];d=sqrt(dx*dx+dy*dy+dz*dz);}
   else{const j=(jt?(arm?(s?REL:LEL):(s?RKN:LKN)):(arm?(s?RWR:LWR):(s?RAN:LAN)))*3,r=(arm?(s?RSH:LSH):(s?RHI:LHI))*3;
    const dx=QB[j]-QB[r]-QA[j]+QA[r],dy=QB[j+1]-QB[r+1]-QA[j+1]+QA[r+1],dz=QB[j+2]-QB[r+2]-QA[j+2]+QA[r+2];d=sqrt(dx*dx+dy*dy+dz*dz);}
   const a=d/(jt?l1:l1+l2);if(a>th)th=a;
  }
  swung(arm?PT_ARM[s]:PT_LEG[s],th,arm?K.armAcc:K.legAcc,arm?K.armVel:K.legVel);
 }
 {const A=st.A,B=st.B,dx=B[KH]-A[KH],dy=B[KH+1]-A[KH+1],dz=B[KH+2]-A[KH+2];swung(PT_HEAD,sqrt(dx*dx+dy*dy+dz*dz),K.headAcc,K.headVel);}
 return t;
}
/* To take his rear foot off the ground his weight must be over the front one: the middle of his mass passes over its
   ankle at the middle of his hips' window (before the rear foot goes), and not along the straight line between. Where
   that middle would be on the straight line is found from the pose there, and his hips are put off the line by what
   it lacks. The time the phase takes is then at least what the leg to there asks (leastT). Ending on his knee (the pose
   he ends in kneels: its rear knee within 0.2 m of the ground), his rear foot stays down and his hips go straight up. */
function overFoot(b     ,st     ,o     ){
 const V=st.via||(st.via=new Float64Array(2)),W=st.W,m=b.m,a=(st.lead?RAN:LAN)*3;V[0]=V[1]=0;
 const S=o&&o.stand,rk=st.lead?LKN:RKN;if(S&&S[rk*3+2]-b.gz[rk]<.2)return;
 between(st,st.A,st.B,W,st.lf,W[PT_PEL*2]+(W[PT_PEL*2+1]-W[PT_PEL*2])*.5,KNOW);pose(b,st,KNOW,QR);
 let mx=0,my=0,M=0;
 for(let i=0;i<NJ;i++){const w=m[i]+(i===PEL?m[16]:i===CHE?m[17]:0);mx+=QR[i*3]*w;my+=QR[i*3+1]*w;M+=w;}
 V[0]=b.p[a]-mx/M;V[1]=b.p[a+1]-my/M;
 st.T=Math.max(st.T,leastT(b,st));
}
/* the pelvis of a key put so that the middle of his hips is at (x, y, z), its axes as they are in the key */
function hipsAt(B     ,Y     ,x     ,y     ,z     ){
 const ux=B[KU],uy=B[KU+1],uz=B[KU+2],lx=B[KL],ly=B[KL+1],lz=B[KL+2];
 const fx=uy*lz-uz*ly,fy=uz*lx-ux*lz,fz=ux*ly-uy*lx;
 v3(B,KP,x-ux*Y[0]-fx*Y[2],y-uy*Y[0]-fy*Y[2],z-uz*Y[0]-fz*Y[2]);
}
/* His hands to the ground under his shoulders, a little ahead and out, his elbows up and back: where he presses from. */
function handsUnder(b     ,B     ,Q     ,ex     ,ey     ){
 const lwx=ey,lwy=-ex;
 for(let s=0;s<2;s++){
  const sh=(s?RSH:LSH)*3,g=s?-1:1,w=s?RWR:LWR;
  v3(B,KW[s],Q[sh]+ex*K.handFwd+lwx*g*.05,Q[sh+1]+ey*K.handFwd+lwy*g*.05,b.gz[w]+b.rj[w]);
  v3(B,KE[s],Q[sh]-ex*.12+lwx*g*.12,Q[sh+1]-ey*.12+lwy*g*.12,Q[sh+2]+.2);
 }
}
/* On his hands and knees, from where his hands are in B (on the ground): his shoulders over them at nearly an arm's
   length (and his hand's own solid under his wrist: handOn), his hips over his knees a thigh over the ground, his knees
   under his hips, his shins flat behind them, his elbows a little out and back. */
function fours(b     ,st     ,B     ){
 const gz=b.gz,L=b.L,Y=st.lay,ex=st.ex,ey=st.ey,lwx=ey,lwy=-ex;
 const arm=(L[5]+L[6]+L[7]+L[8])*.5,thigh=(L[11]+L[13])*.5,shin=[L[12],L[14]];
 const hx=(B[KW[0]]+B[KW[1]])*.5,hy=(B[KW[0]+1]+B[KW[1]+1])*.5;
 const zS=gz[LWR]+.03+b.he*(L[6]+L[8])*.5+arm*.95,zH=gz[PEL]+b.rj[LKN]+thigh*.95;
 const dt=Y[6]+Y[3]-Y[0],dz=zS-zH,run=sqrt(Math.max(.01,dt*dt-dz*dz));
 const sx=hx-ex*.03,sy=hy-ey*.03;
 v3(B,KU,ex*run,ey*run,dz);unit(B,KU);v3(B,KL,lwx,lwy,0);
 hipsAt(B,Y,sx-ex*run,sy-ey*run,zH);
 for(let i=0;i<3;i++){B[KUC+i]=B[KU+i];B[KLC+i]=B[KL+i];}
 v3(B,KH,B[KU],B[KU+1],B[KU+2]-.15);unit(B,KH);
 const Q=pose(b,st,B,QR);
 for(let s=0;s<2;s++){
  const sh=(s?RSH:LSH)*3,g=s?-1:1,h=(s?RHI:LHI)*3,kn=s?RKN:LKN,an=s?RAN:LAN;
  v3(B,KE[s],Q[sh]-ex*.05+lwx*g*.12,Q[sh+1]-ey*.05+lwy*g*.12,Q[sh+2]-.1);
  v3(B,KK[s],Q[h]-ex*.05,Q[h+1]-ey*.05,gz[kn]+b.rj[kn]);
  v3(B,KA[s],Q[h]-ex*(shin[s]+.05),Q[h+1]-ey*(shin[s]+.05),gz[an]+b.rj[an]);
 }
}
/* Where his forward foot goes down: from his kneeling knee, where the pose he ends in has its forward foot from its
   kneeling knee, turned to the way he faces; without such a pose (or one not kneeling), under his chest, a little out. */
const FOOT=[0,0];
function footFrom(b     ,st     ,o     ,P     ,ex     ,ey     ,og     ){
 const S=o&&o.stand,ld=st.lead,rr=1-ld,lwx=ey,lwy=-ex,rk=(rr?RKN:LKN)*3;
 if(S&&S[rk+2]-b.gz[rr?RKN:LKN]<.2){
  const k=keyOf(S,TMP);let fx=k[KU+1]*k[KL+2]-k[KU+2]*k[KL+1],fy=k[KU+2]*k[KL]-k[KU]*k[KL+2];
  const n=sqrt(fx*fx+fy*fy);
  if(n>.2){
   fx/=n;fy/=n;
   const la=(ld?RAN:LAN)*3,dx=S[la]-S[rk],dy=S[la+1]-S[rk+1];
   const fwd=dx*fx+dy*fy,side=dx*fy-dy*fx;     // ahead along its facing, and along its left ((fy, -fx))
   FOOT[0]=b.p[rk]+ex*fwd+lwx*side;FOOT[1]=b.p[rk+1]+ey*fwd+lwy*side;
   return FOOT;
  }
 }
 const h=(ld?RHI:LHI)*3;
 FOOT[0]=P[h]+ex*K.stepFwd+lwx*og*K.stepOut;FOOT[1]=P[h+1]+ey*K.stepFwd+lwy*og*K.stepOut;
 return FOOT;
}
/* The end of the movement: the pose his plan has for him (o.stand), turned about its forward ankle and set with that
   ankle on his planted foot, so that its kneeling knee lies the way his does from that foot (or, not kneeling, so that
   it faces the way he does); into o.stand in place, its key into B, and the turn and the shift into RES. Without a pose
   from his plan, a half-kneel of his own, upright. */
function upTarget(b     ,st     ,o     ,B     ){
 const S=o&&o.stand,ld=st.lead,rr=1-ld,ex=st.ex,ey=st.ey,fa=st.fa,p=b.p;
 if(S){
  const a=(ld?RAN:LAN)*3,rk=(rr?RKN:LKN)*3,ax=S[a],ay=S[a+1];
  let sx=S[rk]-ax,sy=S[rk+1]-ay,hx=p[rk]-fa[0],hy=p[rk+1]-fa[1];
  let ns=sqrt(sx*sx+sy*sy),nh=sqrt(hx*hx+hy*hy);
  if(!(S[rk+2]-b.gz[rr?RKN:LKN]<.2&&ns>.1&&nh>.1)){
   /* not kneeling: its front to the way he faces */
   const k=keyOf(S,TMP);sx=k[KU+1]*k[KL+2]-k[KU+2]*k[KL+1];sy=k[KU+2]*k[KL]-k[KU]*k[KL+2];hx=ex;hy=ey;
   ns=sqrt(sx*sx+sy*sy);nh=1;
  }
  let c=1,s=0;if(ns>1e-6){sx/=ns;sy/=ns;hx/=nh;hy/=nh;c=sx*hx+sy*hy;s=sx*hy-sy*hx;}
  const dx=fa[0]-ax,dy=fa[1]-ay;
  for(let i=0;i<NJ;i++){const x=S[i*3]-ax,y=S[i*3+1]-ay;S[i*3]=ax+c*x-s*y+dx;S[i*3+1]=ay+s*x+c*y+dy;}
  RES.about[0]=ax;RES.about[1]=ay;RES.turn[0]=c;RES.turn[1]=s;RES.dx=dx;RES.dy=dy;
  keyOf(S,B);
  return;
 }
 /* a half-kneel of his own: his kneeling knee where it is, his hips over it, his trunk upright, his hands at his sides */
 const L=b.L,lwx=ey,lwy=-ex,rk=(rr?RKN:LKN)*3,zH=b.gz[PEL]+b.rj[LKN]+L[11]*.97,Y=st.lay;
 v3(B,KU,0,0,1);v3(B,KL,lwx,lwy,0);v3(B,KUC,0,0,1);v3(B,KLC,lwx,lwy,0);v3(B,KH,ex*.1,ey*.1,1);unit(B,KH);
 hipsAt(B,Y,(p[rk]+fa[0])*.5,(p[rk+1]+fa[1])*.5,zH);
 const Q=pose(b,st,B,QR);
 for(let s=0;s<2;s++){const sh=(s?RSH:LSH)*3,g=s?-1:1;
  v3(B,KW[s],Q[sh]+ex*.1+lwx*g*.05,Q[sh+1]+ey*.1+lwy*g*.05,Q[sh+2]-(L[5]+L[6])*.9);
  v3(B,KE[s],Q[sh]-ex*.05+lwx*g*.05,Q[sh+1]-ey*.05+lwy*g*.05,Q[sh+2]-L[5]);}
 const la=ld?RAN:LAN,ka=rr?RAN:LAN;
 v3(B,KA[ld],fa[0],fa[1],b.gz[la]+b.rj[la]);v3(B,KK[ld],fa[0]+ex*.1,fa[1]+ey*.1,b.gz[la]+b.rj[la]+L[12]);
 v3(B,KK[rr],p[rk],p[rk+1],b.gz[rr?RKN:LKN]+b.rj[LKN]);
 v3(B,KA[rr],p[rk]-ex*L[14]*.98,p[rk+1]-ey*L[14]*.98,b.gz[ka]+b.rj[ka]);
}
/* How long a phase takes. The battle's law for getting up (locomotion.ts LOCO.post): a unit of his height takes
   upBase + (M + load) g com / P seconds, and below the kneel K.push more; lying to his knee is 0.43 of a unit (the prone
   height 0.12 to the kneel's 0.55), shared among his phases by K.phase. The pose he ends in is the battle's crouch
   (flesh-men.ts FM.crouch, 0.55), so that is all of it (decided 2026-12-17: his hips' rise into that pose counted again
   at the law's rate on top took half a second more than the law gives). A roll from his back to his front is K.rollT.
   All of it his pace times longer in his own time, and the infected's at K.infRate. */
function durOf(b     ,st     ,o     ,ph     ){
 const own=o&&o.mass>0?o.mass:b.mass,load=o&&o.load>0?o.load:0,cap=o&&o.cap||ONE;
 const legs=Math.max(.08,(cap.lLeg+cap.rLeg)*.5),str=o&&o.strength>0?o.strength:1;
 const P=o&&o.liftW>0?o.liftW:(K.upP[0]+K.upP[1]*K.fit)*own*str*legs;
 const per=K.upBase+(own+load)*FL.K.g*K.com/P,low=(per+K.push)*.43;
 const slow=(o&&o.pace>1?o.pace:1)/(o&&o.kind==='infected'?K.infRate:1);
 let t=ph==='roll1'?K.rollT*.5:K.phase[ph==='foot'&&!st.kneel?'half':ph]*low;
 return Math.max(.05,t)*slow;
}
const NEXT     ={roll1:'over',over:'foot',sit:'push',place:'push',push:'foot',foot:null,up:null};
/* how far through getting up each phase begins, and how much of it it is (for res.k) */
const ORD     ={roll1:0,over:1,sit:1,place:1,push:2,foot:3,up:4},SPAN     ={over:2,foot:2};
/* Once every step of the battle while he gets up. o adds to fall()'s: stand (the pose he ends in, sixteen joints in the
   world: his plan's, built with his own bones), mass, load (kg), strength, pace (how many times his quickest he takes
   over it: 1 hurried, more in his own time, locomotion.ts S.paceOver), and optionally liftW (W: his legs' power, the
   battle's own, locomotion.ts caps) and held (N). The pose is his to end in, but where and which way are his: it is
   turned about its forward foot (res.turn, a cosine and a sine, about res.about) and moved along the ground (res.dx,
   res.dy) so that that foot is where his is, for the caller to turn and move his place by when he is done, so that his
   plan, made again where he now is, is the pose he is in. */
function rise(b     ,st     ,o     ){
 const R=RES;R.done=false;R.stage='';R.k=0;R.cannot=null;R.dx=0;R.dy=0;R.turn[0]=1;R.turn[1]=0;R.about[0]=0;R.about[1]=0;
 if(!b||b.mode!==2){R.done=true;R.stage='held';R.k=1;return R;}
 K.stats.calls++;
 const why=canRise(b,st,o);
 if(why){quiet(b);R.cannot=why;R.stage=st&&st.ph||'lying';return R;}
 const dt=o.dt>0?o.dt:1/60,cap=o.cap||ONE,p=b.p;
 /* a man getting up is never still long enough for the solver to let him sleep */
 FL.wake(b);
 if(st.mode!=='rise'){
  st.mode='rise';st.tries=0;st.flip=0;st.done=null;st.ph=null;st.fa=st.fa||[0,0];K.stats.rises++;
  layOf(b,st);
  /* his muscles' hold as it is now, lying: it comes to what the movement asks over K.act (carry()) */
  const tn=st.tn||(st.tn=new Float64Array(NJ));for(let i=0;i<NJ;i++)tn[i]=b.sk[i];
  /* the way he will face: his head from his hips along the ground, as he lies; his forward leg the one his plan has
     forward, or the better of his two if that one cannot take him */
  const h=heading(b);st.ex=h[0];st.ey=h[1];
  let lead=cap.rLeg>cap.lLeg?1:0;const S=o.stand;
  if(S){const k=keyOf(S,TMP),fx=k[KU+1]*k[KL+2]-k[KU+2]*k[KL+1],fy=k[KU+2]*k[KL]-k[KU]*k[KL+2];
   lead=(S[LAN*3]-S[RAN*3])*fx+(S[LAN*3+1]-S[RAN*3+1])*fy>=0?0:1;}
  const cl=lead?cap.rLeg:cap.lLeg,co=lead?cap.lLeg:cap.rLeg;if(cl<.5&&co>cl)lead=1-lead;
  st.lead=lead;
 }
 st.inf=o.kind==='infected';
 if(!st.ph)phaseBegin(b,st,o,phaseFor(b,st,o));
 if(st.ph==='up'||st.ph==='foot'&&st.kneel){
  /* coming up onto his forward foot, the pose he ends in is set on that foot where it is once it is down, not where
     it was sent (decided 2026-12-17: set where it was sent, a foot put down 15 cm short left his hips and his other
     leg 12 to 15 cm from that pose, and he waited half a second to be taken) */
  if(st.ph==='foot'){const la=st.lead?RAN:LAN,w0=st.W[PT_LEG[st.lead]*2],w1=st.W[PT_LEG[st.lead]*2+1];
   if(st.T>0&&st.tau/st.T>=w0+(w1-w0)*.8&&onG(b,la)){st.fa[0]=p[la*3];st.fa[1]=p[la*3+1];}}
  upTarget(b,st,o,st.B);trunkOf(st,st.B,QR);relOf(st.B,QR,st.rel,24);bulge(b,st);
  if(st.tau===0)overFoot(b,st,o);
 }else if(st.via)st.via[0]=st.via[1]=0;
 /* the clock: on by the step, as far as his body keeps up with the movement */
 between(st,st.A,st.B,st.W,st.lf,st.T>0?st.tau/st.T:1,KNOW);pose(b,st,KNOW,QR);
 /* how far behind: his trunk; and a hand, a knee or a foot only once its own part of the phase is over and the phase
    has it on the ground, at half (it is what he is about to bear on, and it swings wider and is placed by what it
    meets), judged where his own shape has it (onHim). One still swinging is not waited for (decided 2026-12-17: waited
    for all the while, at half, a limb his own trunk or the ground held back stopped the clock, and he began again from
    where he was) */
 const uu=st.T>0?st.tau/st.T:1,W=st.W;
 frames(b);
 /* in a phase that hands on to another, his trunk is judged by his shape, wherever on the ground he is and whichever way
    he faces there: fitted with what the movement has planted by a turn about the upright and a shift along the ground
    to the movement's (flat()), as the next phase begins from where he is. The last is judged in the world: it ends in
    the pose the battle gives him (decided 2026-12-17: judged in the world, a man on his hands and knees in the
    movement's shape but turned 30 degrees from its way waited three seconds on them) */
 const fit=!!NEXT[st.ph]||st.ph==='foot'&&!st.kneel;if(fit)flat(b);
 let lag=0;for(let i=0;i<NJ;i++){const w=LAGW[i];if(!w)continue;
  if(w<1&&(uu<W[PART_OF[i]*2+1]||!planG(b,QR,i)||st.rpT&&st.rpT[Q_OF[i]]>0))continue;
  const o3=i*3;let d;
  if(w<1){const r=onHim(b,i);d=r*r*w;}
  else if(fit){const x=p[o3]-FIT[2],y=p[o3+1]-FIT[3],dx=FIT[0]*x-FIT[1]*y+FIT[4]-QR[o3],dy=FIT[1]*x+FIT[0]*y+FIT[5]-QR[o3+1],dz=p[o3+2]-QR[o3+2];d=(dx*dx+dy*dy+dz*dz)*w;}
  else{const dx=p[o3]-QR[o3],dy=p[o3+1]-QR[o3+1],dz=p[o3+2]-QR[o3+2];d=(dx*dx+dy*dy+dz*dz)*w;}
  if(d>lag)lag=d;}
 lag=sqrt(lag);st.lag=lag;REF0.set(QR);
 replace(b,st,o,dt,uu);
 const gate=lag<=K.lag[0]?1:lag>=K.lag[1]?0:(K.lag[1]-lag)/(K.lag[1]-K.lag[0]);
 st.tau=Math.min(st.T,st.tau+dt*gate);st.gate=gate;
 /* a hand or a foot the phase puts on the ground is on it before he goes on: what he presses with next has to be
    down, and near is not down (decided 2026-12-15: hands counted at half their distance passed as placed 18 cm up,
    and a man half on his side pressed on nothing). For a leg he kneels on, its knee: that is what bears, and the foot
    behind it may lie on his other calf (decided 2026-12-17: a foot 3 cm up on it held him a second on all fours). And
    down is within K.near of resting on it: no more than its own thickness (decided 2026-12-17: on all fours a little
    rolled to one side, that side's hand, knee and foot 3 cm up held him a second before he began again) */
 let down=true;
 if(st.tau>=st.T)for(let q=0;q<4;q++){const j=q>1&&st.kn&&st.kn[q&1]?LMID[q]:LEND[q];if(planG(b,QR,j)&&!nearG(b,j)&&!hangs(b,q,j)){down=false;break;}}
 /* there: near where the phase ends; or, in one that hands on, as near as he comes: the clock run out, his body within
    the distance at which it would still run, and his hips all but still (decided 2026-12-17: on his hands and knees
    with 50 kg on him, his near arm bent under the load and that shoulder 7 cm low, he waited three seconds for it to
    straighten, as a man does not: he goes on from there, and the next phase begins from where he is) */
 const pv=b.v,hs=sqrt(pv[0]*pv[0]+pv[1]*pv[1]+pv[2]*pv[2]);
 const there=down&&(lag<K.lag[0]*1.5||fit&&st.tau>=st.T&&lag<K.lag[1]&&hs<K.still);
 /* held: the clock all but stopped, or run out with his body still too far from where the phase ends */
 /* and in the last, still too far from the pose he ends in well after the movement ran out: that too is held */
 if(gate<.25||st.tau>=st.T&&(!there||!fit&&st.over>2*K.doneOver*(o.pace>1?o.pace:1)))st.held+=dt;else st.held=Math.max(0,st.held-dt);
 const slow=(o.pace>1?o.pace:1)/(o.kind==='infected'?K.infRate:1);
 if(st.tau>=st.T&&there){
  const nx=st.ph==='foot'&&!st.kneel?'up':NEXT[st.ph];
  if(nx)phaseBegin(b,st,o,nx);
  else{
   /* up: near enough the pose he ends in that the solver's take() is one small step of his own. The foot behind the
      knee he kneels on is counted with his arms: it lies where his shin puts it, bears little, and the held body brings
      it the rest of the way (decided 2026-12-17: counted with his trunk, a rear foot 15 cm round from the pose's held
      him half a second more) */
   /* judged against that pose as his own bones lay it (the movement's end, QR now): the battle's pose may give his legs
      other lengths than his own (decided 2026-12-17: its kneeling thigh was 51 cm to his 39, so from its hips his knee
      could not come within 11 cm of its knee, and he waited for it), and what is left between the two the held body
      lets go of smoothly (flesh.ts take()) */
   const S=o.stand?QR:null,rf=st.kn&&st.kn[1-st.lead]?(st.lead?LAN:RAN):-1;let mx=0,ma=0;
   if(S)for(let i=0;i<NJ;i++){const o3=i*3,dx=p[o3]-S[o3],dy=p[o3+1]-S[o3+1],dz=p[o3+2]-S[o3+2],d=sqrt(dx*dx+dy*dy+dz*dz);
    if(i===LEL||i===LWR||i===REL||i===RWR||i===rf){if(d>ma)ma=d;}else if(d>mx)mx=d;}
   const v=b.v,sp=sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2]);
   if(mx<=K.doneMax&&ma<=K.doneArm&&sp<K.doneV||st.over>K.doneOver*slow&&mx<=K.doneMax*2){
    R.done=true;R.k=1;R.stage='up';st.done=o.t;quiet(b);return R;}
   st.over+=dt;
  }
 }
 /* held back too long: begun again from wherever he is (rolling, the other way); too many times, and he lies a
    moment and the battle asks again */
 if(st.held>K.stuck/(o.kind==='infected'?K.infRate:1)){
  st.tries++;K.stats.retries++;
  if(rolling(st.ph))st.flip^=1;
  if(st.tries>K.tries){quiet(b);R.cannot='stuck';R.stage=st.ph;st.mode=null;st.ph=null;return R;}
  phaseBegin(b,st,o,phaseFor(b,st,o));
 }
 R.stage=st.ph;R.k=(ORD[st.ph]+(st.T>0?st.tau/st.T:1)*(SPAN[st.ph]||1))/5;
 carry(b,st,o,dt);
 return R;
}
/* A HAND, A KNEE OR A FOOT LEFT OUT OF PLACE IS PICKED UP AND PUT DOWN AGAIN. One the movement has on the ground, its own
   part of the phase over, that lies on the ground further than K.replace from where the movement has it cannot get
   there by being pushed: the weight on it holds it by its friction. So he lifts it and puts it there, one at a time,
   the rest of him bearing him meanwhile: from where it is to its place, lifted K.lift clear, in the time its limb takes
   to swing so far (as leastT reckons it), in his own time if he takes it. For the leg he kneels on, its knee (decided
   2026-12-17: counted as planted where it lay, the hand he had lain on stayed 30 cm from under his shoulder, propped him
   crooked, and the phase waited a second and began again). */
const LEND=[LWR,RWR,LAN,RAN],LMID=[LEL,REL,LKN,RKN];
/* Where the movement has a hand, a knee or a foot ON HIM: as it lies from its shoulder or hip in the movement's chest's or
   hips' frame, put on his own shoulder or hip in his own frame. His muscles hold the shape of him, so that is where they
   take it; with his trunk a little behind or turned from the movement's, the place in the world is somewhere they do not
   (decided 2026-12-17: judged in the world, a hand held where his shape had it was taken for out of place, picked up and
   put down again five times over, and the phase waited for it). frames() takes both frames for the step; onHim() is the
   distance (m) of joint j from there. */
const FRB=new Float64Array(18),FRP=new Float64Array(18),TK2=new Float64Array(KN);
function frames(b     ){
 const F=keyOf(b.p,TK2);unit(F,KU);square(F,KL,F,KU,0,0,1);unit(F,KUC);square(F,KLC,F,KUC,F[KL],F[KL+1],F[KL+2]);
 const put=(D     ,k     ,o     ,ui     ,li     )=>{const ux=k[ui],uy=k[ui+1],uz=k[ui+2],lx=k[li],ly=k[li+1],lz=k[li+2];
  D[o]=ux;D[o+1]=uy;D[o+2]=uz;D[o+3]=lx;D[o+4]=ly;D[o+5]=lz;D[o+6]=uy*lz-uz*ly;D[o+7]=uz*lx-ux*lz;D[o+8]=ux*ly-uy*lx;};
 put(FRB,F,0,KU,KL);put(FRB,F,9,KUC,KLC);put(FRP,KNOW,0,KU,KL);put(FRP,KNOW,9,KUC,KLC);
}
/* the turn about the upright (cos, sin) and the shift along the ground that best lay his trunk, and the hands, knees and
   feet the movement has planted and that are down, on the movement's: FIT = [cos, sin, his middle x, y, the movement's
   middle x, y]. A point of his at (x, y) is then at (cos (x - mx) - sin (y - my) + qx, sin (x - mx) + cos (y - my) + qy)
   in the movement's frame (the least-squares turn between two sets of points on a plane) */
const FIT=new Float64Array(6);
function flat(b     ){
 const p=b.p;let n=0,ax=0,ay=0,qx=0,qy=0;
 const use=(i     )=>LAGW[i]===1||LAGW[i]>0&&planG(b,QR,i)&&onG(b,i);
 for(let i=0;i<NJ;i++)if(use(i)){ax+=p[i*3];ay+=p[i*3+1];qx+=QR[i*3];qy+=QR[i*3+1];n++;}
 ax/=n;ay/=n;qx/=n;qy/=n;let C=0,S=0;
 for(let i=0;i<NJ;i++)if(use(i)){const x=p[i*3]-ax,y=p[i*3+1]-ay,u=QR[i*3]-qx,v=QR[i*3+1]-qy;C+=x*u+y*v;S+=x*v-y*u;}
 const r=sqrt(C*C+S*S);
 FIT[0]=r>1e-9?C/r:1;FIT[1]=r>1e-9?S/r:0;FIT[2]=ax;FIT[3]=ay;FIT[4]=qx;FIT[5]=qy;
}
const ROOT=new Int8Array(NJ).fill(-1);ROOT[LWR]=ROOT[LEL]=LSH;ROOT[RWR]=ROOT[REL]=RSH;ROOT[LKN]=ROOT[LAN]=LHI;ROOT[RKN]=ROOT[RAN]=RHI;
function onHim(b     ,j     ){
 const r=ROOT[j]*3,o=j*3,p=b.p,f=j===LWR||j===RWR||j===LEL||j===REL?9:0;
 const dx=QR[o]-QR[r],dy=QR[o+1]-QR[r+1],dz=QR[o+2]-QR[r+2];
 const a=dx*FRP[f]+dy*FRP[f+1]+dz*FRP[f+2],c=dx*FRP[f+3]+dy*FRP[f+4]+dz*FRP[f+5],e=dx*FRP[f+6]+dy*FRP[f+7]+dz*FRP[f+8];
 const x=p[r]+a*FRB[f]+c*FRB[f+3]+e*FRB[f+6]-p[o],y=p[r+1]+a*FRB[f+1]+c*FRB[f+4]+e*FRB[f+7]-p[o+1],z=p[r+2]+a*FRB[f+2]+c*FRB[f+5]+e*FRB[f+8]-p[o+2];
 return sqrt(x*x+y*y+z*z);
}
/* A LIMB THAT BEARS STRAIGHT BEARS ON ITS BONES. What a hand, a foot or a knee can push with (K.armF, legF, kneeF) is
   what its muscles can do at a working bend; the straighter the limb under the load, the less of the load its muscles
   answer for (a lever: the torque at the joint is the load times how far it acts off the line of the bones), so it bears
   that many times more: an arm or a leg by how far its end is short of its full length (the sine of half its bend), a
   knee he kneels on by how far it is from under its hip; at most K.bone times (decided 2026-12-17: counted at the
   muscles' working push alone, a man with 50 kg of kit on him on his hands and knees could not hold his own weight, and
   sank whenever a knee or a hand moved) */
function lever(b     ,j     ){
 const p=b.p,L=b.L;let r=1,q=1;
 const at=(a     ,c     ,l     )=>{const dx=p[c*3]-p[a*3],dy=p[c*3+1]-p[a*3+1],dz=p[c*3+2]-p[a*3+2],s=sqrt(dx*dx+dy*dy+dz*dz)/l;return s>=1?0:sqrt(1-s*s);};
 if(j===LWR)q=at(LSH,LWR,L[5]+L[6]);else if(j===RWR)q=at(RSH,RWR,L[7]+L[8]);
 else if(j===LAN)q=at(LHI,LAN,L[11]+L[12]);else if(j===RAN)q=at(RHI,RAN,L[13]+L[14]);
 else if(j===LKN||j===RKN){const h=(j===LKN?LHI:RHI)*3,k=j*3,dx=p[k]-p[h],dy=p[k+1]-p[h+1];q=sqrt(dx*dx+dy*dy)/L[j===LKN?11:13];if(p[h+2]<p[k+2])q=1;}
 else return 1;
 r=1/Math.max(1/K.bone,q);
 return r;
}
function replace(b     ,st     ,o     ,dt     ,uu     ){
 const rT=st.rpT||(st.rpT=new Float64Array(4)),rt=st.rpt||(st.rpt=new Float64Array(4)),E=st.rpe||(st.rpe=new Float64Array(24));
 let busy=false;
 for(let q=0;q<4;q++)if(rT[q]>0){rt[q]+=dt;if(rt[q]>=rT[q])rT[q]=0;else busy=true;}
 if(busy)return;
 const p=b.p,W=st.W,kn=st.kn,L=b.L;
 for(let q=0;q<4;q++){
  const arm=q<2,s=q&1,pt=arm?PT_ARM[s]:PT_LEG[s];
  if(uu<W[pt*2+1])continue;
  let j=!arm&&kn&&kn[s]?LMID[q]:LEND[q],pv=0;
  if(!planG(b,QR,j))continue;
  let d=onG(b,j)?onHim(b,j):0;
  /* a leg he kneels on with its knee in place (or just over the ground): its foot alone, turned about the knee */
  if(d<=K.replace&&j===LMID[q]){const a=LEND[q];if(planG(b,QR,a)&&onG(b,a)){const da=onHim(b,a);if(da>K.replace){j=a;d=da;pv=1;}}}
  if(d<=K.replace)continue;
  const th=d/(pv?L[s?14:12]:arm?L[s?7:5]+L[s?8:6]:L[s?13:11]+L[s?14:12]),rate=st.inf?K.infRate:1;
  const PV=st.rpk||(st.rpk=new Uint8Array(4));PV[q]=pv;
  const acc=(arm?K.armAcc:K.legAcc)*rate,vel=(arm?K.armVel:K.legVel)*rate;
  rT[q]=Math.max(.15,2*sqrt(th/acc),2*th/vel)*(o.pace>1?o.pace:1);rt[q]=0;
  /* from where it is on him: as it lies from its shoulder or hip in his chest's or hips' frame, put in the movement's
     frame there. His muscles hold the shape of him, so a place for it that his trunk being behind or turned away from
     the movement's puts somewhere else on him is a place they fling it to (decided 2026-12-17: taken from where it lay
     in the world, a hand let go from the ground was 21 cm from its place in his shape, and flew 32 cm in a 30th of a
     second) */
  const oo=q*6,r=(arm?(s?RSH:LSH):(s?RHI:LHI))*3,F=keyOf(p,TMP),ui=arm?KUC:KU,li=arm?KLC:KL;
  unit(F,KU);square(F,KL,F,KU,0,0,1);unit(F,KUC);square(F,KLC,F,KUC,F[KL],F[KL+1],F[KL+2]);
  const ux=F[ui],uy=F[ui+1],uz=F[ui+2],lx=F[li],ly=F[li+1],lz=F[li+2],fx=uy*lz-uz*ly,fy=uz*lx-ux*lz,fz=ux*ly-uy*lx;
  const Ux=KNOW[ui],Uy=KNOW[ui+1],Uz=KNOW[ui+2],Lx=KNOW[li],Ly=KNOW[li+1],Lz=KNOW[li+2],Fx=Uy*Lz-Uz*Ly,Fy=Uz*Lx-Ux*Lz,Fz=Ux*Ly-Uy*Lx;
  for(let t=0;t<2;t++){
   const j=(t?LMID[q]:LEND[q])*3,dx=p[j]-p[r],dy=p[j+1]-p[r+1],dz=p[j+2]-p[r+2];
   const a=dx*ux+dy*uy+dz*uz,c=dx*lx+dy*ly+dz*lz,d=dx*fx+dy*fy+dz*fz,o=oo+t*3;
   E[o]=QR[r]+a*Ux+c*Lx+d*Fx;E[o+1]=QR[r+1]+a*Uy+c*Ly+d*Fy;E[o+2]=QR[r+2]+a*Uz+c*Lz+d*Fz;
  }
  K.stats.replaced++;
  return;
 }
}
/* His body carried along the movement this step: his muscles hold its shape now; an effort from what bears him moves
   the rest of him towards where it has him now and at the speed it is going (2/k ahead: the solver's k^2 (goal - p) -
   2 k v + g is then k^2 (place - p) + 2 k (speed - v) + g), as hard as what bears him lets him. The inner masses of his
   belly and chest hang from his pelvis and chest, so those carry their weight too. */
const ISB=new Uint8Array(NJ),LAGW=new Float64Array(NJ),SHR=new Float64Array(N3),ENDS=[LWR,RWR,LAN,RAN],TNR=new Float64Array(18);
const TRUNK_G=[PEL,CHE,JJ.BEL,JJ.STN,LSH,RSH,LHI,RHI];     // the points of his trunk that lie on the ground
for(const i of [PEL,CHE,LSH,RSH,LHI,RHI])LAGW[i]=1;
for(const i of [LWR,RWR,LKN,RKN,LAN,RAN])LAGW[i]=.25;     // half the distance: a quarter of its square
const Q_OF=new Int8Array(NJ).fill(-1);Q_OF[LWR]=Q_OF[LEL]=0;Q_OF[RWR]=Q_OF[REL]=1;Q_OF[LKN]=Q_OF[LAN]=2;Q_OF[RKN]=Q_OF[RAN]=3;
const PART_OF=new Uint8Array(NJ);PART_OF[LWR]=PT_ARM[0];PART_OF[RWR]=PT_ARM[1];PART_OF[LKN]=PART_OF[LAN]=PT_LEG[0];PART_OF[RKN]=PART_OF[RAN]=PT_LEG[1];
function carry(b     ,st     ,o     ,dt     ){
 const m=b.m,gr=FL.K.g,cap=o.cap||ONE,inf=o.kind==='infected';
 const own=o.mass>0?o.mass:b.mass,bw=own*gr*(o.strength>0?o.strength:1)*(inf?K.infHold:1);
 /* where the movement has him now, and a step on by its own clock (which waits with him: were it to run on, the
    speed it asks for would carry him on past where his support lets him go) */
 const u=st.T>0?st.tau/st.T:1,un=st.T>0?Math.min(1,(st.tau+dt*st.gate)/st.T):1;
 between(st,st.A,st.B,st.W,st.lf,u,KNOW);pose(b,st,KNOW,QR);
 between(st,st.A,st.B,st.W,st.lf,un,KNEXT,dt);pose(b,st,KNEXT,QN);
 /* a hand or a foot the movement has down and he has not: let down (its muscles' shape lets go of it, and its weight
    and its effort put it there). Held by the shape it stays where the rest of him is, and his kit lies him higher than
    the movement has him (decided 2026-12-15: a laden man's hands hung 5 cm over the ground and he slept so). Its elbow or
    knee with it, so that the limb hangs from his shoulder or hip and reaches the ground as far as it is long (decided
    2026-12-17: with the elbow held, a hand on a side of him that stood a little high hung 6 cm up for a second, and the
    phase, which waits for it, began again). Not one he is putting down elsewhere: that one he carries. For a leg he
    kneels on, its knee, as the phase's end waits for (decided 2026-12-17: judged by its foot, a knee 7 cm up over a
    foot that lay down was held there by its muscles and the phase began again) */
 for(let i=0;i<NJ;i++)TNR[i]=K.riseTone;
 for(let q=0;q<4;q++){const j=q>1&&st.kn&&st.kn[q&1]?LMID[q]:LEND[q];if(planG(b,QR,j)&&!onG(b,j)&&!(st.rpT&&st.rpT[q]>0)){TNR[LEND[q]]=0;TNR[LMID[q]]=0;}}
 /* a muscle's hold comes on and lets go over K.act, never in a step (decided 2026-12-17: let go and taken up again from
    one step to the next, a hand was let fall and snatched back 12 to 24 cm in a step) */
 {const tn=st.tn,dk=K.riseTone*dt/K.act;
  if(tn)for(let i=0;i<NJ;i++){const d=TNR[i]-tn[i];tn[i]+=d>dk?dk:d<-dk?-dk:d;TNR[i]=tn[i];}}
 /* what bears him: of what this phase may push with, what is on the ground now (or within K.bear of it: the solver's
    touch is of one step only), each with what it can push (N). Of those, the ones on the ground that the movement keeps
    where they are are planted: they are not moved by the effort, and the push goes back into the ones touching (one it
    lifts off, or slides along the ground, still bears his weight while it is down, but is moved). One a little over the
    ground is not planted: it is let down, and its effort puts it where the movement has it (decided 2026-12-17: counted
    as planted it had no effort, its muscles let go of it, it hung 2 to 4 cm up and 11 cm from its place, and the phase,
    which waits for it to be down, waited a second for the retry) */
 ISB.fill(0);let F=0;const still=K.plant*dt;
 for(const j of st.brs){
  const o3=j*3,qj=Q_OF[j];
  if(qj>=0&&st.rpT&&st.rpT[qj]>0&&!(st.rpk&&st.rpk[qj]&&j===LMID[qj]))continue;   // being put down elsewhere: lifted, it bears nothing (a knee its foot turns about still does)
  if(b.p[o3+2]-b.gz[j]-b.rj[j]>2*K.bear&&!onG(b,j))continue;
  const s=j===RWR||j===RAN||j===RKN?1:0;
  const f=(j===LWR||j===RWR?K.armF*bw*(s?cap.rArm:cap.lArm):j===LAN||j===RAN?K.legF*bw*(s?cap.rLeg:cap.lLeg):
   j===LKN||j===RKN?K.kneeF*K.legF*bw*(s?cap.rLeg:cap.lLeg):K.turnF*bw)*lever(b,j);
  if(f<.05*bw)continue;
  F+=f;
  const mx=QN[o3]-QR[o3],my=QN[o3+1]-QR[o3+1];
  if(!onG(b,j)||!planG(b,QN,j)||mx*mx+my*my>still*still)continue;
  ISB[j]=1;if(touching(b,j)){b.bear[j]+=f;b.bears=true;}
 }
 /* a limb left behind is swung round about its joint, not drawn through him (swing), as far as its speed goes in dt */
 SWDT=dt;
 for(let q=0;q<4;q++)swing(b,q);
 /* his muscles: the shape the movement has now, given as every caller gives it, in his hips' own frame (forward, right,
    up his spine), so that the solver's search for the turn between the shape and him goes on from the one it found
    the step before (given in the world, it began a quarter or half a turn away, found a wrong one, and threw him) */
 {const ux=KNOW[KU],uy=KNOW[KU+1],uz=KNOW[KU+2],lx=KNOW[KL],ly=KNOW[KL+1],lz=KNOW[KL+2];
  const fx=uy*lz-uz*ly,fy=uz*lx-ux*lz,fz=ux*ly-uy*lx,px=QR[PEL*3],py=QR[PEL*3+1],pz=QR[PEL*3+2];
  for(let i=0;i<NJ;i++){const o=i*3,dx=QR[o]-px,dy=QR[o+1]-py,dz=QR[o+2]-pz;
   SHR[o]=dx*fx+dy*fy+dz*fz;SHR[o+1]=-(dx*lx+dy*ly+dz*lz);SHR[o+2]=dx*ux+dy*uy+dz*uz;}}
 FL.shape(b,SHR,TNR);
 FL.wake(b);       // a body he moves is not one at rest, however still it is for a moment
 /* lying, the ground under his trunk holds what lies on it, and gives him that to push against. Any part of his trunk
    on it counts: face down or on his side it is his belly, his breast, a shoulder or a hip that lies on the ground, and
    his pelvis and chest joints are then 3 to 4 cm over their own radius (the capsules are thicker: flesh.ts BEL and STN)
    (decided 2026-12-17: counted by those two joints alone, the ground was missed as soon as he turned, what pushed him
    fell under his weight and a roll took two seconds) */
 if(st.ph==='roll1'||st.ph==='over'||st.ph==='sit'||st.ph==='place'||st.ph==='push')for(const j of TRUNK_G)if(onG(b,j)){F+=K.ground*bw;break;}
 const k=K.upGain,f2=2/k,inv=1/dt;let md=0;
 for(let i=0;i<NJ;i++){
  if(ISB[i]){b.gk[i]=0;continue;}
  const o3=i*3;
  b.goal[o3]=QR[o3]+(QN[o3]-QR[o3])*inv*f2;b.goal[o3+1]=QR[o3+1]+(QN[o3+1]-QR[o3+1])*inv*f2;b.goal[o3+2]=QR[o3+2]+(QN[o3+2]-QR[o3+2])*inv*f2;
  b.gk[i]=k;md+=m[i];
 }
 if(b.gk[PEL]>0){b.goal[PEL*3+2]+=gr*m[16]/m[PEL]/(k*k);md+=m[16];}
 if(b.gk[CHE]>0){b.goal[CHE*3+2]+=gr*m[17]/m[CHE]/(k*k);md+=m[17];}
 b.ga=md>0&&F>0?F/md:0;
 if(b.ga<gr*.5)b.ga=0;
}
/* A LIMB IS SWUNG ROUND ITS JOINT. His muscles and the effort draw each joint in a straight line to where the movement
   has it, which is right while he keeps up. A limb that has fallen well behind is another matter: an arm left pointing
   up behind him as he turned onto his front had its place on the ground in front of him, and the straight line there
   ran through his own chest, so it was pressed into him and stayed (decided 2026-12-17: the far elbow 30 to 39 cm from
   its place for three seconds, and the roll waited for it). A joint turns a limb about itself: the elbow goes round the
   shoulder at the upper arm's length, the hand round the elbow. So each bone of a limb more than a turn of K.swing from
   the way the movement has it is sent the way it points now turned towards that by K.swing (about the line square to
   both: the shortest way round, which for a limb behind him going to in front of him is out past his side), and it is
   sent there with no speed of its own asked for: its muscles' spring takes it, and the next step sends it on. When the
   two are all but opposite, there is no shortest way: it goes round his front (an arm out at his side sent across him
   goes over his chest, as a man reaches across himself, and a leg forward, as a knee is drawn up), or, pointing to his
   front already, out past his side (decided 2026-12-17: out past his side alone, an arm already out was sent straight
   through him). A hand, a knee or a foot that bears him is not swung. */
const LIMB=[[LSH,LEL,LWR,5,6,CHE],[RSH,REL,RWR,7,8,CHE],[LHI,LKN,LAN,11,12,PEL],[RHI,RKN,RAN,13,14,PEL]];
const SW=[0,0,0];
let CS=K.swing,SWS=sqrt(1-K.swing*K.swing),SWC=K.swing,SWDT=1/60;   // the cosine past which a limb is swung; the lead's sine and cosine; the step
function swingTo(ax     ,ay     ,az     ,gx     ,gy     ,gz     ,ox     ,oy     ,oz     ,qx     ,qy     ,qz     ){
 const c=ax*gx+ay*gy+az*gz;
 if(c>=CS){SW[0]=gx;SW[1]=gy;SW[2]=gz;return false;}
 let wx=gx-c*ax,wy=gy-c*ay,wz=gz-c*az,n=sqrt(wx*wx+wy*wy+wz*wz);
 if(n<.2){let d=qx*ax+qy*ay+qz*az;wx=qx-d*ax;wy=qy-d*ay;wz=qz-d*az;n=sqrt(wx*wx+wy*wy+wz*wz);
  if(n<.2){d=ox*ax+oy*ay+oz*az;wx=ox-d*ax;wy=oy-d*ay;wz=oz-d*az;n=sqrt(wx*wx+wy*wy+wz*wz);}}
 if(n<1e-6){SW[0]=gx;SW[1]=gy;SW[2]=gz;return false;}
 wx/=n;wy/=n;wz/=n;
 SW[0]=ax*SWC+wx*SWS;SW[1]=ay*SWC+wy*SWS;SW[2]=az*SWC+wz*SWS;
 return true;
}
function swing(b     ,q     ){
 const Lq=LIMB[q],r=Lq[0]*3,m=Lq[1]*3,e=Lq[2]*3,c=Lq[5]*3,l1=b.L[Lq[3]],l2=b.L[Lq[4]],p=b.p;
 if(ISB[Lq[1]]||ISB[Lq[2]])return;
 const nrm=(x     ,y     ,z     ,o     )=>{const n=sqrt(x*x+y*y+z*z)||1;o[0]=x/n;o[1]=y/n;o[2]=z/n;return o;};
 const O=nrm(QR[r]-QR[c],QR[r+1]-QR[c+1],QR[r+2]-QR[c+2],V1),A=nrm(p[m]-p[r],p[m+1]-p[r+1],p[m+2]-p[r+2],V2),
  G=nrm(QR[m]-QR[r],QR[m+1]-QR[r+1],QR[m+2]-QR[r+2],V3),H=nrm(p[e]-p[m],p[e+1]-p[m+1],p[e+2]-p[m+2],V4),
  F=nrm(QR[e]-QR[m],QR[e+1]-QR[m+1],QR[e+2]-QR[m+2],V5);
 /* his front where the movement has him: his chest's for an arm, his hips' for a leg (up x left) */
 const ui=q<2?KUC:KU,li=q<2?KLC:KL,k=KNOW,arm=q<2;CS=K.swing;
 const qx=k[ui+1]*k[li+2]-k[ui+2]*k[li+1],qy=k[ui+2]*k[li]-k[ui]*k[li+2],qz=k[ui]*k[li+1]-k[ui+1]*k[li];
 /* An arm is taken as it lies on him: the way it points now is read in his chest's frame and set in the movement's, for
    that is the frame his muscles hold it in (the shape is fitted to him as he lies). Read in the world, an arm on a man
    who lagged his roll was turned back by all he lagged, every step, and spun round (decided 2026-12-17: his trunk 30
    degrees behind the roll, a forearm went 30 to 40 degrees a step away from its place and its hand flew 20 to 45 cm a
    step). A leg is read in the world, as it always was: sent on from the way it points in the world, the same lag turns
    it on across him, and its weight brings his hips round after it, which is what rolls him; a leg weighs enough to take
    his hips with it, where an arm only spins (tested 2026-12-17: read in his hips' frame, or with the way it was sent
    turned into the movement's, his far knee stood up over hips that never turned and he never got up from his back) */
 if(arm&&frameOf(p,CHE,NEC,LSH,RSH,FA)){
  reframe(A,qx,qy,qz,-k[li],-k[li+1],-k[li+2],k[ui],k[ui+1],k[ui+2]);
  reframe(H,qx,qy,qz,-k[li],-k[li+1],-k[li+2],k[ui],k[ui+1],k[ui+2]);
 }
 /* the lead this step: the angle its speed turns in dt (its sine by the series to the cube, near enough under half a
    radian), and never more than the turn past which a limb is swung */
 {const l=Math.min((arm?K.swingW:K.swingLegW)*SWDT,.5),s0=sqrt(1-K.swing*K.swing);SWS=Math.min(s0,l-l*l*l/6);SWC=sqrt(1-SWS*SWS);}
 const t1=swingTo(A[0],A[1],A[2],G[0],G[1],G[2],O[0],O[1],O[2],qx,qy,qz),ux=SW[0],uy=SW[1],uz=SW[2];
 /* an upper arm swung, the forearm goes for the place the movement has its hand from where the elbow now is: the way
    it had from the movement's own elbow is no way at all from this one. A hand moved past its shoulder turns the line
    the movement bends its elbow off, and the elbow it gives can go round a quarter turn in a step (decided 2026-12-17:
    sitting up, a forearm sent the way it had from such an elbow, but from another, threw the hand 26 cm in a step) */
 if(t1&&arm)nrm(QR[e]-QR[r]-ux*l1,QR[e+1]-QR[r+1]-uy*l1,QR[e+2]-QR[r+2]-uz*l1,F);
 const t2=swingTo(H[0],H[1],H[2],F[0],F[1],F[2],O[0],O[1],O[2],qx,qy,qz);
 if(!t1&&!t2)return;
 QR[m]=QR[r]+ux*l1;QR[m+1]=QR[r+1]+uy*l1;QR[m+2]=QR[r+2]+uz*l1;
 QR[e]=QR[m]+SW[0]*l2;QR[e+1]=QR[m+1]+SW[1]*l2;QR[e+2]=QR[m+2]+SW[2]*l2;
 for(let i=0;i<3;i++){QN[m+i]=QR[m+i];QN[e+i]=QR[e+i];}
 K.stats.swings++;
}
const V1=[0,0,0],V2=[0,0,0],V3=[0,0,0],V4=[0,0,0],V5=[0,0,0],FA=new Float64Array(9);
/* a direction d as it lies in the frame FA (forward, right, up) set in the frame (f, r, u) instead */
function reframe(d     ,fx     ,fy     ,fz     ,rx     ,ry     ,rz     ,ux     ,uy     ,uz     ){
 const a=d[0]*FA[0]+d[1]*FA[1]+d[2]*FA[2],c=d[0]*FA[3]+d[1]*FA[4]+d[2]*FA[5],e=d[0]*FA[6]+d[1]*FA[7]+d[2]*FA[8];
 d[0]=a*fx+c*rx+e*ux;d[1]=a*fy+c*ry+e*uy;d[2]=a*fz+c*rz+e*uz;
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

/* ref: where the movement has the last man to get up this step (sixteen joints, the world), for drawing over him, his
   limbs swung round where they had fallen behind (swing()); ref0: the same before they were */
const REF0=new Float64Array(N3);
root.CinderFleshMoves={version:1,K,fall,lie,rise,canRise,heading,weightOn,ref:QR,ref0:REF0};
if(typeof module!=='undefined'&&module.exports)module.exports=root.CinderFleshMoves;
})(typeof globalThis!=='undefined'?globalThis:this);
