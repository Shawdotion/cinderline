/* GENERATED from src/melee-figure.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The drawn figure (MELEE-M1A-REVISED.md item 2, "Added 2026-10-17: looks"; melee.md §4.19). Owner: P. Browser only in
   the game (after portraits.js, gl-world.js, z-draw.js); pure arithmetic but for draw(), so test-melee-pose.cjs loads it in
   node to check the body and the no-writes rule. Under S.meleePoseModel (drawing only: the step never reads it).

   A man in close combat is drawn as his own body. Sixteen joints (S.cqcJoints, body.js), the bones between them and the
   hands, feet and head on the ends: about fifteen segments built here in code, no assets. Every length is his: the
   upper arm, forearm, hand, thigh, shank and foot are S.bodyOf(u)'s segments, the trunk is his shoulder height less his
   hip height, the shoulders and hips his breadths, the head his own; the thickness of every limb goes with his girth
   (mass per metre of stature, physique.js) and the trunk's with his fat as well. Never a standard man: a man with no
   record of his own (a vehicle, a point) is the only one drawn as the standard man, as everywhere else.
   (Dressed) His limbs are as thick as the map draws them, clothed and tapered from joint to joint (kit.ts S.limbsOf through
   gl-world.ts GL.api limbsOf: his flesh by his body, the cloth by his dress), so a man is as thick in close combat as before
   and after it; the girth's own radii here are left to his trunk, hands, feet and boots, and to a map with no limbsOf.

   His LOOKS are the card's: CinderPortraits.forUnit(u, u.person) (portraits.js), the one record the card portrait is drawn
   from: skin tone, hair and its colour, beard, age (greying), what is on his head and his uniform's colours. What he
   wears that the battle simulates is drawn from the battle: a helmet if u.armour has one (body-armour.js, else u.headgear
   as today's figure), a plate carrier or soft vest if u.armour has them. The infected keep the face and skin of the
   person they were, gone grey (FICTION: the infected's pallor).

   THE POSE is the simulation's. With u.cqc (body.js's export, written by B while he is in contact), every joint is
   J0 + alpha·(J − J0): last step's and this step's joints, by 6.0's alpha, so a strike drawn reaches its target at the
   simulated contact. No key poses, no clips. With no u.cqc he stands on his own segments (the hand-off back to today's
   figure is melee-pose.js's).

   THE ACTIVE RAGDOLL. Each joint is drawn as the pose plus an offset, and the offset is a body: lumped segment masses
   (Winter 2009, Table 4.1, after Dempster), the bones as distance constraints, the ground, gravity, and muscles that pull
   the offset back to nothing with a stiffness that is his tone. Undisturbed, the offset is nothing and the drawing is
   the pose exactly. A blow (u.cqc.hit: an impulse in N·s at a joint) changes the struck part's velocity by J over the
   mass of that part and the parts joined to it, and takes some of his tone for a moment: the head snaps, the trunk is
   driven back, the knees give, and the muscles bring him back. A knockout (sim.conscious false) takes all his tone and
   he goes down as a body does with nothing holding it up; a fall the balance model calls (men-balance.js; u.cqc phase
   'fall') leaves a little, and he goes the way it sends him. He gets up through his own kneeling and standing poses
   while his tone comes back, on the simulation's clock while it has him rising (u.cqc phase 'getup': locomotion's
   posture body lifting him at the power of his legs), else on the figure's own.

   WHAT HE CARRIES. His long gun on its sling across his back and his pistol in its holster (on the belt for an officer,
   a drop-leg for a soldier), with the holster's retention devices when the simulation names the holster (S.holsters,
   melee-arms.js). A weapon grabbed (weapon retention, grapple.js's held record) is drawn as an object between two
   bodies: on the line the simulation gives it, every hand on it where it holds (retain(), below).

   WOUNDS are drawn on the part struck: the wound records' part (seam 1: mech, part, depth) or their region and side; a
   cut across the segment, a stab a dark hole, a blunt blow a bruise, a bite two; the blood down from it with time and
   its bleeding. With no technique being run, his free hand goes to the worst fresh wound (clutching), a leg wound takes
   his weight onto the other leg (the limp), and an object the simulation says he dropped (u.cqc.drop {key, at}, an
   addition to body.js's export for C and B: a cut forearm's flexors, a disarm) falls and lies where it fell (drawn).

   Drawing only. Nothing here writes to the simulation: the figure's state lives in the figure (the drawing's own memory),
   and the only things read are u.cqc, u.wounds, u.injury, u.armour, u.headgear, u.person, his weapon slots, the body
   record, the portraits record and grapple.js's held record. No Math.random: nothing here needs a die.

   THE CONTRACT (as at hands-0, with an optional placement):
   CinderMeleeFigure.build(u, sim) -> figure     {segs: [{name, from, to, len (m), r (m)}], look (the portraits record),
                                                 body (S.bodyOf's record), lod}; melee-pose.js caches it per man
   CinderMeleeFigure.pose(figure, u, alpha[, at]) -> Float32Array    joints in world metres (3 per S.cqcJoints name);
                                                 at = {x, y, g, f (facing), t (drawn time), ground(x,y), ko, fall,
                                                 infected}; without it, u.x, u.y, u.angle and ground 0
   CinderMeleeFigure.draw(gl, figure, joints, frame)   frame = {api (gl-world.js's GL.api), u, t}
   CinderMeleeFigure.settled(figure)            true when the ragdoll is at rest and nothing of his is being drawn
                                                 that today's figure would not draw
   CinderMeleeFigure.retain(held, grips, who) -> line | null    a grabbed weapon placed and the hands on it pinned
   CinderMeleeFigure.drawHeld(api, line)        draws it */
(function(root){
'use strict';
if(root.CinderMeleeFigure&&root.CinderMeleeFigure.version)return;
const SIM=root.CinderSim&&root.CinderSim.Simulation;
const JN=(SIM&&SIM.cqcJoints)||['pelvis','chest','neck','head','lSh','lEl','lWr','rSh','rEl','rWr','lHip','lKn','lAn','rHip','rKn','rAn'];
const NJ=JN.length,J     ={};JN.forEach((n     ,i     )=>{J[n]=i;});

/* The constants, each cited or EST, in the switch's table (living.js made it; P extends it, never replaces it). */
const M=SIM?(SIM.meleePoseModel||(SIM.meleePoseModel={on:true})):{on:true};
Object.assign(M,{
 near:24,           // fighters drawn whole (MELEE-M1A-REVISED.md item 2, "the ~24 nearest"); the rest are today's figures
 omega:22,          // rad/s, how fast full tone returns a displaced segment. EST: postural corrections of about 60-120 ms
 zeta:.8,           // damping of that return. EST: a little short of critical, so a snapped head comes back without ringing
 sub:1/120,         // s, the ragdoll's own step (drawing only)
 toneBack:.45,      // s, tone regained after a blow's dip. EST
 stagJ:40,          // N·s, an impulse that takes most of a man's tone for a moment. EST: a hard punch is of the order of
                    //   10-25 N·s (about 3 kN for 5-10 ms, Walilko, Viano & Bir 2005, Olympic boxers), a full-body tackle more
 dvMax:8,           // m/s, the most a blow's impulse is drawn as changing a part's speed. EST
 fallTone:.12,      // the tone left in a man the balance model has falling (kept for the get-up's start). EST
 topple:1.2,        // rad/s about his feet as he goes: a man whose legs go is an inverted pendulum given a push. EST
 limpDamp:1.5,      // 1/s, what slows a limp body besides the ground (clothes, joints). EST
 grip:14,           // 1/s, what the ground takes of the sideways speed of a part lying on it. EST
 mu:.5,             // friction of a limb lying on his own body, cloth on cloth (fabric on fabric is 0.3 to 0.7). EST
 downMin:.8,        // s on the ground before he starts to get up. EST
 getUp:2.2,         // s for the standard man to rise from lying. EST: healthy young adults rise from the floor in about
                    //   two seconds, older and less fit people in three to six (Alexander et al. 1997); here / sqrt(fitness)
 settleD:.002,settleV:.02,   // m, m/s: the ragdoll at rest
 /* (From life 7.336) the head on its neck. neck: how far it bends from the line of his trunk, any way (degrees; a neck
    bends 45 to 60 forward and back and 40 to 45 to a side: EST 50). yawLim: how far it turns (degrees; 70 to 80
    each way). yawMax: the most one blow turns it at (rad/s; the boxers' blows of Walilko et al. 2005 reached
    about 30). */
 land:{v:.7,up:.03},  // m/s a limp part must meet the ground at to be heard (a drop of 2.5 cm; EST); m clear of it before it can be again
 neck:50,yawLim:70,yawMax:40,
 /* how his neck's own damping stands to critical. A head on its neck rings: measured against sudden loads its
    damping is 0.1 to 0.3 of critical with the neck slack and more with it braced (Simoneau, Denninger and Hain
    2008); EST 0.4 for a man in a fight, where the body's 0.8 brought a struck head back in a tenth of a second
    having gone 2 cm. */
 neckZeta:.4,
 woundFresh:120,    // s a wound is drawn as fresh, wet blood (then darker). EST
 clutch:30,         // s after a wound that his free hand goes to it. EST
 dropShow:120,      // s a dropped object stays drawn where it fell (until One World's items hold it). EST
 grey:45            // years: hair greying from here, all grey thirty years on. EST
});

/* Lumped masses at the joints, fractions of his mass: each segment's mass half at each end (Winter 2009, Table 4.1:
   hand .006, forearm .016, upper arm .028, foot .0145, leg .0465, thigh .100, head and neck .081, thorax .216, abdomen
   .139, pelvis .142). */
const MF=new Float32Array(NJ);
{const m     ={pelvis:.281,chest:.216,neck:.011,head:.070,lSh:.014,lEl:.022,lWr:.014,rSh:.014,rEl:.022,rWr:.014,
  lHip:.050,lKn:.073,lAn:.0375,rHip:.050,rKn:.073,rAn:.0375};
 for(let i=0;i<NJ;i++)MF[i]=m[JN[i]]||.02;}
/* How far a joint's centre sits off the ground when he lies on it (m, the standard man's; EST from girths). (Dressed) The
   knees, hips and elbows his clothed limbs' (kit.ts S.limbsOf, the standard man in issue: 0.079, 0.093 and 0.057 m), where
   the bare flesh's 0.055, 0.08 and 0.045 let a man lying on them sink his trouser legs and sleeves into the ground; once
   he is drawn, his own (dressedOf, fig.rad). */
const RAD=new Float32Array(NJ);
{const r     ={pelvis:.10,chest:.11,neck:.06,head:.10,lSh:.06,rSh:.06,lEl:.057,rEl:.057,lWr:.035,rWr:.035,lHip:.093,rHip:.093,lKn:.08,rKn:.08,lAn:.045,rAn:.045};
 for(let i=0;i<NJ;i++)RAD[i]=r[JN[i]]||.05;}
const pairs=(list     )=>list.map(([a,b]     )=>[J[a],J[b]]).filter(([a,b]     )=>a!=null&&b!=null);
/* The bones (constraints), with braces that keep the trunk and pelvis rigid. */
const BONES=pairs([['pelvis','chest'],['chest','neck'],['neck','head'],['chest','lSh'],['chest','rSh'],['lSh','rSh'],
 ['lSh','lEl'],['lEl','lWr'],['rSh','rEl'],['rEl','rWr'],['pelvis','lHip'],['pelvis','rHip'],['lHip','rHip'],
 ['lHip','lKn'],['lKn','lAn'],['rHip','rKn'],['rKn','rAn'],['lSh','pelvis'],['rSh','pelvis'],['lHip','chest'],
 ['rHip','chest'],['neck','lSh'],['neck','rSh']]);
/* (From life 7.336) the head was braced rigid to the chest here (['head','chest']), so a blow to the head moved the whole
   trunk or nothing: a 2 to 3 kN fist on the jaw put the drawn head 2 cm off its place. It is on its neck now: the neck's
   bone keeps its length, his muscles hold the head to its place (the springs below, as every part), and the brace is
   only the limit of how far a neck bends (M.neck), which a limp man's head lolls to. */
const NBR=JN.map(()=>[]);for(const [a,b] of BONES.slice(0,17)){NBR[a].push(b);NBR[b].push(a);}

/* ---- the body record and the looks -------------------------------------------------------------------------------- */
const STDSEG     ={eye:.936,shoulderH:.818,hipH:.530,kneeH:.285,upperArm:.186,forearm:.146,hand:.108,thigh:.245,shank:.246,
 foot:.152,shoulderW:.259,hipW:.191,head:.130};     // physique.js's standard proportions, for a record without segments
function bodyRec(u     ,sim     ){
 let b=null;
 /* A man's record is the one the battle made and keeps on him (physique.js P.bodyOf, u.physique). The drawing never asks
    for one to be made: asking writes u.physique and may write u.person (ensurePerson), and drawing writes nothing. One of
    the infected as a row keeps its record in physique.js's own memory, not on the battle, so that one may be asked. */
 if(u&&u.physique&&u.physique.seg)b=u.physique;
 else if(u&&u.isRow&&sim&&typeof sim.bodyOf==='function')b=sim.bodyOf(u);
 if(b&&b.seg)return b;
 const H=1.75,seg     ={};for(const k in STDSEG)seg[k]=STDSEG[k]*H;
 seg.trunk=seg.shoulderH-seg.hipH;seg.arm=seg.upperArm+seg.forearm+seg.hand;
 return{stature:H,mass:80,fat:.18,age:28,girth:1,k:1,seg,std:true};
}
function lookOf(u     ,sim     ){
 const CP=root.CinderPortraits;if(!CP||!CP.forUnit||!u)return null;
 let unit=u,person=u.person;
 /* One of the infected keeps the face of the person it was (infection.js turnedFrom). */
 if((u.zombie||u.isRow)&&u.turnedFrom!=null&&sim&&sim.units){const w=sim.units[u.turnedFrom];if(w&&w!==u){unit=w;person=w.person;}}
 /* The card's own cache, read and never written (portrait-ui.js keeps it on the person). */
 if(person&&person.portrait&&person.portraitRole===(unit&&unit.weapon))return person.portrait;
 try{return CP.forUnit(unit,person);}catch(e){return null;}
}
function build(u     ,sim     ){
 const b=bodyRec(u,sim),s=b.seg,H=b.stature||1.75,G=b.girth||1;
 /* the trunk is thicker with fat than the limbs are (EST: the standard man's 18 % sets the scale) */
 const T=G*Math.max(.85,Math.min(1.45,1+1.2*((b.fat==null?.18:b.fat)-.18)));
 const R=(name     ,from     ,to     ,len     ,r     )=>({name,from,to,len,r});
 const trunk=s.trunk!=null?s.trunk:s.shoulderH-s.hipH;
 /* (From life 7.336) how thick his trunk is: the battle's table (body.ts S.trunkThick), which his arms are kept out of */
 const TK=SIM&&SIM.trunkThick&&s?SIM.trunkThick(b):null;
 /* (Dressed) the limbs' radii here are drawn only where the api has no limbsOf (dressedOf, below); a piece of harness over
    a limb still takes its proportions from them, and the trunk, hands, feet and boots are always these */
 const segs=[
  R('abdomen','pelvis','chest',trunk*.58,TK?TK.abdomen:.135*T),R('thorax','chest','neck',trunk*.42+.028*H,TK?TK.thorax:.15*T),
  R('neck','neck','head',H-s.head*.5-s.shoulderH-.028*H,.055*G),
  R('lShoulder','chest','lSh',s.shoulderW*.4,.07*G),R('rShoulder','chest','rSh',s.shoulderW*.4,.07*G),
  R('lUpperArm','lSh','lEl',s.upperArm,.048*G),R('lForearm','lEl','lWr',s.forearm,.041*G),R('lHand','lWr',null,s.hand,.03*G),
  R('rUpperArm','rSh','rEl',s.upperArm,.048*G),R('rForearm','rEl','rWr',s.forearm,.041*G),R('rHand','rWr',null,s.hand,.03*G),
  R('lHipJoint','pelvis','lHip',s.hipW*.27,.085*T),R('rHipJoint','pelvis','rHip',s.hipW*.27,.085*T),
  R('lThigh','lHip','lKn',s.thigh,.07*G),R('lShank','lKn','lAn',s.shank,.052*G),R('lFoot','lAn',null,s.foot,.045*G),
  R('rThigh','rHip','rKn',s.thigh,.07*G),R('rShank','rKn','rAn',s.shank,.052*G),R('rFoot','rAn',null,s.foot,.045*G),
  R('head','head',null,s.head,s.head*.5*(b.box&&b.box.head?Math.min(1.1,b.box.head):1))];
 const look=lookOf(u,sim);
 /* his army: his own, else his side's as the battle already has it (factions.js keeps it; asking could make it) */
 const faction=u&&(u.faction||(sim&&sim.factionKeys&&u.team!=null?sim.factionKeys[u.team?1:0]:null))||null;
 return{segs,look,body:b,s,H,G,T,lod:'full',infected:!!(u&&(u.zombie||u.isRow)),id:u&&u.id,faction,
  st:null,paint:null,L:new Float32Array(NJ*3),O:new Float32Array(NJ*3),Tw:new Float32Array(NJ*3),stand:null};
}
/* (Dressed) HIS LIMBS AS THE MAP DRAWS THEM, m across: thigh (hip, knee), shin (knee, the boot's top 0.78 of the way down),
   upper and fore arm (shoulder, elbow; elbow, wrist: fore in his sleeve, foreBare the arm bare), neck, and hips (one bar
   across his hip joints). A man's are the map's own record of them (gl-world.ts GL.api limbsOf: kit.ts S.limbsOf through
   his dress, kept on his dress), so he is as thick in close combat as on the map before and after it. One of the infected
   is in rags (kit.ts's kind, as the map's figure dresses them) on the body it kept, by its kind's bulk as the map draws it
   (gl-world.ts zombieToneOf: a brute 1.35, a bloater 1.18). Copied onto the figure (the api's record may be shared, and is
   made again with his dress), with the ground-contact radii of the joints those limbs meet: theirs at the knees, hips and
   elbows, at least theirs where his trunk, hands or head meet them too. Read by the drawing, the holster's place and the
   ragdoll's ground. Null where the api has no limbsOf (an older map, the tests' stand-in): his own radii, as before. */
const LIMBK=['thigh','shin','upper','fore','foreBare'];
function bulkOf(fig     ,u     ){
 if(fig.bk&&fig.bkK===u.zombie)return fig.bk;
 const Z=root.CinderGL&&root.CinderGL.zkit,t=Z&&typeof Z.toneOf==='function'?Z.toneOf(u.id,u.zombie):null;
 fig.bkK=u.zombie;return fig.bk=t&&t.bulk>0?t.bulk:1;
}
function dressedOf(fig     ,u     ,K     ,D      ){
 const A=K||root.CinderGL&&root.CinderGL.api,w=fig.dw||(fig.dw={thigh:[0,0],shin:[0,0],upper:[0,0],fore:[0,0],foreBare:[0,0],neck:0,hips:0});
 let L=null,k=1;
 if(u&&A&&typeof A.limbsOf==='function'&&typeof A.taperF==='function'){
  if(!fig.infected)L=A.limbsOf(u,D||undefined);
  else if(SIM&&SIM.limbsOf){L=SIM.limbsOf(fig.body,'rags',w);k=bulkOf(fig,u);}
 }
 if(!L||!L.thigh||!(L.thigh[0]>0)){fig.dressed=fig.rad=null;return null;}
 for(const n of LIMBK){w[n][0]=L[n][0]*k;w[n][1]=L[n][1]*k;}
 w.neck=L.neck*k;w.hips=L.hips*k;
 const G=fig.G||1,R=fig.rad||(fig.rad=new Float32Array(NJ));
 for(let i=0;i<NJ;i++)R[i]=RAD[i]*G;
 R[J.lKn]=R[J.rKn]=Math.max(w.thigh[1],w.shin[0])/2;R[J.lHip]=R[J.rHip]=Math.max(w.thigh[0],w.hips)/2;
 R[J.lEl]=R[J.rEl]=Math.max(w.upper[1],w.fore[0])/2;
 R[J.lSh]=R[J.rSh]=Math.max(R[J.lSh],w.upper[0]/2);R[J.lWr]=R[J.rWr]=Math.max(R[J.lWr],w.fore[1]/2);R[J.neck]=Math.max(R[J.neck],w.neck/2);
 return fig.dressed=w;
}

/* ---- the standing body on his own segments, in his frame (x forward, y to his left, z up; origin on the ground
        under his pelvis) ---------------------------------------------------------------------------------------------- */
function set(L     ,j     ,x     ,y     ,z     ){const o=j*3;L[o]=x;L[o+1]=y;L[o+2]=z;}
function norm3(x     ,y     ,z     ){const l=Math.hypot(x,y,z)||1;return[x/l,y/l,z/l];}
/* Two bones from a root to a target, the middle joint toward a pole: law of cosines. Writes the middle and the end. */
function solve2(L     ,a     ,m     ,e     ,tx     ,ty     ,tz     ,la     ,lb     ,px     ,py     ,pz     ){
 const ao=a*3,ax=L[ao],ay=L[ao+1],az=L[ao+2];
 let dx=tx-ax,dy=ty-ay,dz=tz-az,d=Math.hypot(dx,dy,dz)||1e-6;
 const most=(la+lb)*.999,least=Math.abs(la-lb)*1.001+1e-4;
 const dd=Math.max(least,Math.min(most,d));
 dx/=d;dy/=d;dz/=d;
 const ex=ax+dx*dd,ey=ay+dy*dd,ez=az+dz*dd;
 const c=(la*la+dd*dd-lb*lb)/(2*la*dd),along=la*c,h=Math.sqrt(Math.max(0,la*la-along*along));
 let qx=px-dx*(px*dx+py*dy+pz*dz),qy=py-dy*(px*dx+py*dy+pz*dz),qz=pz-dz*(px*dx+py*dy+pz*dz);
 const ql=Math.hypot(qx,qy,qz)||1;qx/=ql;qy/=ql;qz/=ql;
 set(L,m,ax+dx*along+qx*h,ay+dy*along+qy*h,az+dz*along+qz*h);
 set(L,e,ex,ey,ez);
}
function standPose(fig     ,L     ,o     ){
 const s=fig.s,H=fig.H;
 const ank=Math.max(.02,s.kneeH-s.shank),leg=s.thigh+s.shank,hy=s.hipW*.27,sy=s.shoulderW*.4;
 const trunk=s.trunk!=null?s.trunk:s.shoulderH-s.hipH;
 const limp=o&&o.limp,kneel=o&&o.kneel||0;
 /* the hips drop and go over the good leg when one is hurt (EST: 1.5 cm and 2.5 cm) */
 const shift=limp==='L'?-.025:limp==='R'?.025:0;
 let pz=ank+leg*.995-(limp?.015:0);
 if(kneel>0)pz=pz*(1-kneel)+(ank+s.shank*.95+s.thigh*.35)*kneel;      // on one knee, hips over the knee
 set(L,J.pelvis,-.01*kneel,shift,pz);
 set(L,J.lHip,0,shift+hy,pz);set(L,J.rHip,0,shift-hy,pz);
 const age=fig.body.age||28,stoop=age>55?Math.min(.05,.02*(age-55)/10):0;   // EST: an old man's stoop
 const lean=.02+stoop+.12*kneel;
 set(L,J.chest,lean*.58*trunk/.5,shift,pz+trunk*.58);
 set(L,J.lSh,lean*trunk/.5,shift+sy,pz+trunk);set(L,J.rSh,lean*trunk/.5,shift-sy,pz+trunk);
 const nz=pz+trunk+.028*H;
 set(L,J.neck,lean*trunk/.5+.01+stoop*.5,shift,nz);
 set(L,J.head,lean*trunk/.5+.02+stoop,shift,pz+trunk+(H-s.head*.5-s.shoulderH));
 /* the legs: ankles under the hips, a slightly soft knee (pole forward); a hurt leg forward and bent, carrying less;
    kneeling, the right knee on the ground and the left foot planted */
 const lAx=limp==='L'?.08:0,rAx=limp==='R'?.08:0;
 if(kneel>0){
  solve2(L,J.lHip,J.lKn,J.lAn,.30*kneel,hy*1.05,ank,s.thigh,s.shank,1,0,0);
  solve2(L,J.rHip,J.rKn,J.rAn,-.25*kneel,-hy*1.05,ank,s.thigh,s.shank,1,0,-.4);
 }else{
  solve2(L,J.lHip,J.lKn,J.lAn,lAx,shift+hy*1.05,ank,s.thigh,s.shank,1,0,0);
  solve2(L,J.rHip,J.rKn,J.rAn,rAx,shift-hy*1.05,ank,s.thigh,s.shank,1,0,0);
 }
 /* the arms hang a little forward of the trunk, the forearms a little more */
 for(const [sh,el,wr,side] of [[J.lSh,J.lEl,J.lWr,1],[J.rSh,J.rEl,J.rWr,-1]]){
  const o3=sh*3,[ux,uy,uz]=norm3(.10,.10*side,-1),[fx,fy,fz]=norm3(.42,.02*side,-1);
  const ex=L[o3]+ux*s.upperArm,ey=L[o3+1]+uy*s.upperArm,ez=L[o3+2]+uz*s.upperArm;
  set(L,el,ex,ey,ez);set(L,wr,ex+fx*s.forearm,ey+fy*s.forearm,ez+fz*s.forearm);
 }
 return L;
}

/* ---- where a wound is, on his joints (world or his frame alike) --------------------------------------------------- */
const NEXT     ={pelvis:'chest',chest:'neck',neck:'head',head:'head',lSh:'lEl',lEl:'lWr',lWr:'lWr',rSh:'rEl',rEl:'rWr',rWr:'rWr',
 lHip:'lKn',lKn:'lAn',lAn:'lAn',rHip:'rKn',rKn:'rAn',rAn:'rAn'};
const PARTS     ={hand:'Wr',wrist:'Wr',forearm:'El',arm:'Sh',upperArm:'Sh',elbow:'El',shoulder:'Sh',thigh:'Hip',leg:'Hip',
 knee:'Kn',shin:'Kn',shank:'Kn',calf:'Kn',ankle:'An',foot:'An'};
function siteOf(w     ){
 const side=w.side==='R'?'r':w.side==='L'?'l':null;
 let j=w.part!=null&&J[w.part]!=null?w.part:w.joint!=null&&J[w.joint]!=null?w.joint:null;
 if(!j&&w.part&&PARTS[w.part])j=(side||'l')+PARTS[w.part];
 if(!j){
  const r=w.region;
  j=r==='brain'?'head':r==='chest'?'chest':r==='abdomen'?'pelvis':r==='arms'?(side||'l')+'Sh':r==='legs'?(side||'l')+'Hip':'chest';
 }
 const k=j==='head'?0:j==='chest'?.35:j==='pelvis'?.5:j.endsWith('Wr')||j.endsWith('An')?0:.5;
 return{a:J[j],b:J[NEXT[j]],k};
}
const MECH=(w     )=>w.mech||w.kind||(/bite|bitten/i.test(w.cause||'')?'bite':/blade|knife|cut|stab/i.test(w.cause||'')?'cut':
 /blunt|club|butt|fist|punch|kick|fall/i.test(w.cause||'')?'blunt':'hole');

/* ---- the pose: the simulation's joints, by alpha, in the world; then the ragdoll ---------------------------------- */
function ensureState(fig     ){
 if(!fig.st)fig.st={t:null,tone:1,mode:'up',quiet:true,hitAt:undefined,D:new Float32Array(NJ*3),V:new Float32Array(NJ*3),
  X:new Float32Array(NJ*3),P:new Float32Array(NJ*3),down0:0,up0:0,upT:0,objKey:null,objW:null,drop:null,driven:false,clutch:null,yaw:0,yawV:0,marks:null,kept:-1e9};   // yaw: his head turned by a blow (rad, about its own upright), and how fast; kept: when what was drawn of him was last drawn again (melee-pose.ts)
 return fig.st;
}
function freshWound(u     ,t     ){
 const W=u.wounds;if(!W||!W.length)return null;
 let best=null,score=0;
 for(let i=W.length-1;i>=0&&i>=W.length-8;i--){
  const w=W[i];if(!(w.time!=null)||t-w.time>M.clutch||t<w.time-1||w.region==='brain'||w.treated)continue;
  const sc=(w.severity||0)+(w.bleed||0)*50;if(sc>score){score=sc;best=w;}
 }
 return best;
}
function legHurt(u     ){
 const I=u.injury;
 if(I&&I.bones)for(const b of I.bones)if(b&&(b.site==='thigh'||b.site==='shin'||b.site==='femur'||b.site==='tibia'||b.site==='lower leg'||b.site==='upper leg'))return b.side==='R'?'R':'L';
 const W=u.wounds;if(W)for(let i=W.length-1;i>=0&&i>=W.length-8;i--){const w=W[i];if(w.region==='legs'&&(w.severity||0)>.25)return w.side==='R'?'R':'L';}
 return null;
}
/* How far through getting up he is, 0..1: the simulation's own rise when it has one (men-balance.js 'rising', locomotion's
   posture body: u.cqc phase 'getup', s), else the figure's clock. */
function riseOf(st     ,c     ,t     ){
 if(c&&c.phase==='getup'&&c.s!=null)return Math.max(0,Math.min(1,+c.s));
 return st.riseSim?1:(t-st.up0)/(st.upT||1);
}
function pose(fig     ,u     ,alpha     ,at     ){
 /* (Flesh and bone) the battle's own body: its joints as they are, and nothing below */
 const sc=solidOf(u);
 if(sc)return poseSolid(fig,u,alpha,at,sc);
 const st=ensureState(fig),L=fig.L,T=fig.Tw,O=fig.O;
 /* ...and a body that was solid a picture ago and is not now is posed afresh: nothing of the solid body is carried into
    this figure's own springs (a body left lying goes on from where it lay: T and X were kept on its joints) */
 if(st.solid){st.solid=false;st.src=null;st.gun=false;}
 const x=at&&at.x!=null?at.x:u.x||0,y=at&&at.y!=null?at.y:u.y||0,g=at&&at.g!=null?at.g:0;
 const f=at&&at.f!=null?at.f:(u.angle||0),t=at&&at.t!=null?at.t:0;
 const c=u.cqc;
 /* body.js draws a fall as the posed body turned stiff about the line of his ankles. A body going down is not stiff: the
    fall is the ragdoll's (melee.md §4.19.5), started by the simulation's mode and direction, and the get-up follows the
    simulation's own rise through the kneel. So B's joints are followed while he fights, not while he falls or rises. */
 const simFall=!!(c&&(c.phase==='fall'||c.phase==='getup'));
 const hasJ=!!(c&&c.J&&c.J.length>=NJ*3)&&!simFall;
 st.driven=hasJ;st.held=null;
 /* Limp (falling, lying), the body is where gravity and the ground took it: the pose under it is held still, so nothing
    the simulation's pose does afterwards drags a limp body about. */
 /* (a figure made again, his body record remade, keeps his motion but has no last picture of its own: posed anew) */
 const same=st.tw===T;st.tw=T;
 const src=(st.mode==='falling'||st.mode==='down')&&st.t!=null&&same?'limp':hasJ?'sim':'stand';
 const cs=Math.cos(f),sn=Math.sin(f);
 /* Motion 6.4.9: the body posed at the very moment drawn (body.js S.bodyPoseAt: the plan's own curves), not on a straight
    line between the last two steps' poses; the straight line where the body cannot say */
 st.ex=null;
 if(src==='sim'&&M.exact!==false&&at&&at.sim&&SIM&&SIM.bodyPoseAt){
  /* where he is drawn, for his feet: they are places on the ground (fighter.ts), turned into his frame as drawn */
  const wh=st.wh||(st.wh={x:0,y:0,f:0});wh.x=x;wh.y=y;wh.f=f;
  st.ex=SIM.bodyPoseAt(at.sim,u,t,L,wh);
 }
 if(src==='sim'&&!st.ex){
  const a=alpha==null?1:Math.max(0,Math.min(1,alpha)),A=c.J0&&c.J0.length===c.J.length?c.J0:c.J,B=c.J;
  for(let i=0;i<NJ*3;i++)L[i]=A[i]+(B[i]-A[i])*a;
 }else if(src==='stand'){
  const kneel=st.mode==='getup'?Math.max(0,1-Math.abs(riseOf(st,c,t)-.35)/.35):0;
  standPose(fig,L,{limp:legHurt(u),kneel});
  /* clutching: the free hand to the worst fresh wound, unless both hands hold something */
  st.clutch=null;
  const w=st.mode==='up'?freshWound(u,t):null;
  if(w){
   const site=siteOf(w),ao=site.a*3,bo=site.b*3,k=site.k;
   let px=L[ao]+(L[bo]-L[ao])*k,py=L[ao+1]+(L[bo+1]-L[ao+1])*k,pz=L[ao+2]+(L[bo+2]-L[ao+2])*k;
   const armSide=JN[site.a]&&JN[site.a][0];
   const objHand=st.objKey?'r':null;
   const hand=JN[site.a].length>2&&(armSide==='l'||armSide==='r')&&/Sh|El|Wr/.test(JN[site.a])?(armSide==='l'?'r':'l'):(objHand==='r'?'l':'r');
   if(hand!==objHand){
    px+=.06;                                          // on the front of the part, not inside it
    const sh=hand==='l'?J.lSh:J.rSh,el=hand==='l'?J.lEl:J.rEl,wr=hand==='l'?J.lWr:J.rWr,sd=hand==='l'?1:-1;
    const so=sh*3,reach=Math.hypot(px-L[so],py-L[so+1],pz-L[so+2]);
    if(reach<fig.s.upperArm+fig.s.forearm+fig.s.hand*.5){solve2(L,sh,el,wr,px,py,pz,fig.s.upperArm,fig.s.forearm,.2,.6*sd,-1);st.clutch={hand,w};}
   }
  }
 }
 /* Hands 6.7.2 (hands.js): the Hold's dagger drawn as an act. His right hand goes off the weapon to the hilt at his hip,
    finds it (his head down while he fumbles), and brings it point down into his guard, on the battle's own steps. */
 const HP=src!=='limp'&&at&&at.sim&&SIM&&SIM.handlingPoseModel&&SIM.handlingPoseModel.on&&SIM.handsPoseAt?SIM.handsPoseAt(at.sim,u,t):null;
 st.take=null;
 if(HP&&HP.act==='take'&&HP.R&&SIM.handsSites){
  /* (By hand 7.37.9: the battle's strokes, round his body and off the hilt and corrected, on this figure's own joints;
     a point of a way round comes as [joint, forward, left, up], as a site does) */
  const site=(n     )=>{const sd=Array.isArray(n)?n:SIM.handlingModel.sites[n];if(!sd)return null;
   const jn=({chest:J.chest,shR:J.rSh,hipR:J.rHip,pelvis:J.pelvis,head:J.head}       )[sd[0]],o=(jn??J.chest)*3;
   return[L[o]+sd[1],L[o+1]+sd[2],L[o+2]+sd[3]];};
  const q=HP.mo&&SIM.handsTrackAt?SIM.handsTrackAt(HP.mo,'R',HP.t,site,null):null;
  const a     =site(HP.R[0]),b     =site(HP.R[1]),s=HP.s,arc=q?0:.04*Math.sin(Math.PI*HP.k);
  if(q)solve2(L,J.rSh,J.rEl,J.rWr,q[0],q[1],q[2],fig.s.upperArm,fig.s.forearm,.2,-.6,-1);
  else solve2(L,J.rSh,J.rEl,J.rWr,a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*s-arc,a[2]+(b[2]-a[2])*s+arc,fig.s.upperArm,fig.s.forearm,.2,-.6,-1);
  if(HP.look){const ho=J.head*3;L[ho]+=.05;L[ho+2]-=.05;}
  st.take=HP.ph;
 }
 /* into the world: his drawn place and facing */
 if(src!=='limp')for(let i=0;i<NJ;i++){const o=i*3,lx=L[o],ly=L[o+1];T[o]=x+lx*cs+ly*sn;T[o+1]=y+lx*sn-ly*cs;T[o+2]=g+L[o+2];}   // (Right-handed) his left, (sin, -cos) here
 /* The pose's source changed (the fight's joints, his own standing, the limp body): the drawn body goes on from where it
    was, and the muscles (or gravity) take it from there. Never a jump in one picture. */
 if(same&&st.src&&src!==st.src&&src!=='limp'&&st.t!=null&&t-st.t<.25){const D=st.D;for(let i=0;i<NJ*3;i++)D[i]=O[i]-T[i];st.quiet=false;}
 st.src=src;
 /* The object in his hands. body.js gives its grip and tip at the step's end while the hands are drawn between steps (by
    alpha), so the object is drawn from the drawn hand, along its direction between the last two exports: at a fast blow
    the hand moves a quarter of a metre in a step, and an object drawn at the step's end would leave the hand behind. */
 let ob=c&&c.obj&&c.obj.grip&&c.obj.tip?c.obj:null;
 /* posed at the drawn moment, what he holds is where it is at that moment too */
 const ex=st.ex;
 if(ex)ob=ex.key!=null&&ex.grip&&ex.tip?{key:ex.key,grip:ex.grip,tip:ex.tip,side:ex.side}:null;
 if(ob&&ex){st.ob0=st.ob1=[ob.tip[0]-ob.grip[0],ob.tip[1]-ob.grip[1],ob.tip[2]-ob.grip[2]];st.obT=c.t;}
 if(ob){
  if(!ex&&st.obT!==c.t){
   const d1=[ob.tip[0]-ob.grip[0],ob.tip[1]-ob.grip[1],ob.tip[2]-ob.grip[2]];
   st.ob0=st.ob1&&st.objKey===ob.key&&c.t-st.obT<.1?st.ob1:d1;st.ob1=d1;st.obT=c.t;
  }
  /* the hand on its grip is the hand of the side he strikes from (body.js puts that wrist on the grip) */
  st.objHand=(ob.side||c.side)==='L'?J.lWr:J.rWr;
  /* reaching for the dagger, the weapon he had stays in his left hand */
  if(st.take&&st.take!=='draw'&&st.objHand===J.rWr)st.objHand=J.lWr;
  if(st.objKey!==ob.key){st.drop=null;st.obE=null;}
  st.objKey=ob.key;edgeOn(st,c);
 }else if(st.objKey&&st.objW){
  /* Out of his hand. Dropped only when the simulation says so (u.cqc.drop {key, at}: a cut forearm's flexors, a
     disarm, a grip broken): then it falls from where it was and lies where it lands. Otherwise it was put away, or
     he is today's figure again, which draws what he carries. */
  const dr=c&&c.drop;
  if(dr&&dr.at!==st.dropAt){st.dropAt=dr.at;st.drop={key:dr.key||st.objKey,W:keptWet(st.objW),v:0,t0:t};}
  /* a man going down out of the fight lets go of what he held (Motion 6.4.9: it vanished with the hand that held it) */
  else if(!u.alive&&!st.drop)st.drop={key:st.objKey,W:keptWet(st.objW),v:0,t0:t};
  st.objKey=null;st.objW=null;
 }
 ragdoll(fig,st,u,T,O,t,cs,sn,at||{});
 if(ob){
  const W=st.objW||(st.objW=new Float32Array(9)),a=alpha==null?1:Math.max(0,Math.min(1,alpha)),d0=st.ob0,d1=st.ob1;
  const lx=d0[0]+(d1[0]-d0[0])*a,ly=d0[1]+(d1[1]-d0[1])*a,lz=d0[2]+(d1[2]-d0[2])*a;
  const k=Math.hypot(d1[0],d1[1],d1[2])/(Math.hypot(lx,ly,lz)||1e-9),h=st.objHand*3;
  W[0]=O[h];W[1]=O[h+1];W[2]=O[h+2];
  W[3]=W[0]+(lx*cs+ly*sn)*k;W[4]=W[1]+(lx*sn-ly*cs)*k;W[5]=W[2]+lz*k;
  edgeW(W,st.obE,cs,sn);(W       ).wet=wetOf(u,ob.key,t);
 }
 if(st.drop)dropStep(st,t,at&&at.ground?at.ground:null,g);
 return O;
}
/* A dropped object falls to the ground under each end and lies there (drawn until M.dropShow). */
function dropStep(st     ,t     ,gr     ,g     ){
 const d=st.drop,dt=Math.max(0,Math.min(.1,t-(d.tl==null?d.t0:d.tl)));d.tl=t;
 d.v+=9.81*dt;
 for(let e=0;e<2;e++){const o=e*3,gz=(gr?gr(d.W[o],d.W[o+1]):g)+.02;d.W[o+2]=Math.max(gz,d.W[o+2]-d.v*dt);}
 if(t-d.t0>M.dropShow)st.drop=null;
}
/* Which way he goes: the balance model's fall (men-balance.js u.mbal, zbody.js u.bal for the infected), else the way the
   last blow drove him, else backwards (EST: a man whose knees go sits back and over). Every part is given the speed of a
   body turning about its feet at M.topple; gravity does the rest. */
function topple(st     ,u     ,T     ,t     ,cs     ,sn     ){
 const b=u&&(u.zombie||u.isRow?u.bal:u.mbal),d=b&&(b.fallDir||b.dir);
 let dx,dy;
 if(d&&(d.x||d.y)){dx=d.x;dy=d.y;}
 else if(st.lastHit&&t-st.lastHit.t<1.5){dx=st.lastHit.x;dy=st.lastHit.y;}
 else{dx=-cs;dy=-sn;}
 const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
 const z0=Math.min(T[J.lAn*3+2],T[J.rAn*3+2]);
 for(let i=0;i<NJ;i++){const k=M.topple*Math.max(0,T[i*3+2]-z0);st.V[i*3]+=dx*k;st.V[i*3+1]+=dy*k;}
}
/* (From life 7.336) for a limp man's own limbs kept out of his body: each limb's far bone (its two joints) and which limb it
   is, and the rods they are kept out of (two joints and whose limb, 0 for his trunk and head) */
const LIMB=[[J.lEl,J.lWr,1],[J.rEl,J.rWr,2],[J.lKn,J.lAn,3],[J.rKn,J.rAn,4]];
const ROD=[[J.pelvis,J.chest,0],[J.chest,J.neck,0],[J.head,J.head,0],[J.lHip,J.lKn,3],[J.lKn,J.lAn,3],[J.rHip,J.rKn,4],[J.rKn,J.rAn,4]];
/* Where two bones come nearest (Ericson, Real-Time Collision Detection, 5.1.9): how far along the first (NS) and along
   the second (NT), each 0 to 1. X: the joints' places; p to q the first bone, r to s the second (offsets into X). */
let NS=0,NT=0;
function nearSS(X     ,p        ,q        ,r        ,s        ){
 const d1x=X[q]-X[p],d1y=X[q+1]-X[p+1],d1z=X[q+2]-X[p+2],d2x=X[s]-X[r],d2y=X[s+1]-X[r+1],d2z=X[s+2]-X[r+2];
 const wx=X[p]-X[r],wy=X[p+1]-X[r+1],wz=X[p+2]-X[r+2];
 const a=d1x*d1x+d1y*d1y+d1z*d1z,e=d2x*d2x+d2y*d2y+d2z*d2z,f=d2x*wx+d2y*wy+d2z*wz,c=d1x*wx+d1y*wy+d1z*wz;
 if(a<=1e-12){NS=0;NT=e<=1e-12?0:Math.min(1,Math.max(0,f/e));return;}
 if(e<=1e-12){NT=0;NS=Math.min(1,Math.max(0,-c/a));return;}
 const b=d1x*d2x+d1y*d2y+d1z*d2z,den=a*e-b*b;
 NS=den>1e-12?Math.min(1,Math.max(0,(b*f-c*e)/den)):0;
 NT=(b*NS+f)/e;
 if(NT<0){NT=0;NS=Math.min(1,Math.max(0,-c/a));}else if(NT>1){NT=1;NS=Math.min(1,Math.max(0,(b-c)/a));}
}
/* the radii of his trunk's rods and his head's ball, as he is drawn (build's own segments) */
function trunkOf(fig     ){
 const o={ab:.135,th:.15,head:.1};
 for(const s of fig.segs){if(s.name==='abdomen')o.ab=s.r;else if(s.name==='thorax')o.th=s.r;else if(s.name==='head')o.head=s.r;}
 return o;
}
/* (From life 7.336) the parts of limp men that have just met the ground, for whoever sounds them (melee-audio.ts). n counts
   them; id whose; j which joint; x, y, z where; v how fast it came down (m/s); m the mass that came down with it (kg); t
   when, as drawn. The last 48 are kept. Nothing here goes to the battle. */
const LANDS       =[];let LSEQ=0;
function landed(u     ,j     ,x     ,y     ,z     ,v     ,m     ,t     ){
 LANDS.push({n:++LSEQ,id:u?u.id:null,j,x,y,z,v,m,t});
 if(LANDS.length>48)LANDS.splice(0,LANDS.length-48);
}
function ragdoll(fig     ,st     ,u     ,T     ,O     ,t     ,cs     ,sn     ,at     ){
 const D=st.D,V=st.V,X=st.X,Pp=st.P,b=fig.body,mass=b.mass||80;
 /* (Dressed) each joint held off the ground by his limbs as drawn (dressedOf), else by the table and his girth */
 const RG=fig.rad,G1=fig.G||1;
 const dt=st.t==null?0:Math.max(0,Math.min(.1,t-st.t));st.t=t;
 const c=u.cqc,hit=c&&c.hit;
 /* a new blow: its impulse into the struck part and the parts joined to it */
 if(hit&&hit.at!==st.hitAt){
  if(st.hitAt!==undefined||t-(hit.at||0)<.5){
   /* body.js keeps the impulse as it was given (P.bodyImpulse's J, the same the balance model takes): in the world */
   const j=J[hit.joint]!=null?J[hit.joint]:J.chest,I=hit.J||[0,0,0];
   const Jx=+(I[0]!=null?I[0]:I.x)||0,Jy=+(I[1]!=null?I[1]:I.y)||0,Jz=+(I[2]!=null?I[2]:I.z)||0,Jm=Math.hypot(Jx,Jy,Jz);
   let m=MF[j];for(const n of NBR[j])m+=MF[n];m*=mass;
   const k=Math.min(1,M.dvMax/(Jm/m||1))/m;
   for(const n of [j,...NBR[j]]){const o=n*3;V[o]+=Jx*k;V[o+1]+=Jy*k;V[o+2]+=Jz*k;}
   /* (From life 7.336) a blow that meets his head off its middle turns it: the blow's moment about the head's own upright
      over the head's inertia about it (a ball of its mass and radius, 0.4 m r²: 0.03 kg m² for the standard man;
      10 N s at 6 cm is 20 rad/s) */
   if(j===J.head&&hit.p){
    const ho=j*3,hr=fig.segs[fig.segs.length-1].r||.1,Iz=.4*MF[j]*mass*hr*hr;
    const rx=hit.p[0]-(T[ho]+D[ho]),ry=hit.p[1]-(T[ho+1]+D[ho+1]),rl=Math.hypot(rx,ry),rk=rl>hr?hr/rl:1;
    st.yawV+=Math.max(-M.yawMax,Math.min(M.yawMax,(rx*Jy-ry*Jx)*rk/Iz));
   }
   st.tone=Math.min(st.tone,1-.7*Math.min(1,Jm/M.stagJ));
   st.quiet=false;
   const Jh=Math.hypot(Jx,Jy);if(Jh>0)st.lastHit={x:Jx/Jh,y:Jy/Jh,t};
  }
  st.hitAt=hit.at;
 }
 /* what his muscles are doing: a knockout; the balance model's fall (men-balance.js, its mode in u.mbal and u.cqc); the
    simulation's rise when it has one */
 const ko=!!at.ko,falls=!!at.fall||!!(c&&c.phase==='fall'),rising=!!(c&&c.phase==='getup');
 if((ko||falls)&&(st.mode==='up'||st.mode==='getup')){st.mode='falling';st.quiet=false;topple(st,u,T,t,cs,sn);}
 let goal=1;
 if(st.mode==='falling'||st.mode==='down')goal=ko?0:falls?M.fallTone:0;
 if(st.mode==='falling'){
  const pz=T[J.pelvis*3+2]+D[J.pelvis*3+2],gz=at.ground?at.ground(T[J.pelvis*3]+D[J.pelvis*3],T[J.pelvis*3+1]+D[J.pelvis*3+1]):(at.g||0);
  let sp=0;for(let i=0;i<NJ*3;i++)sp=Math.max(sp,Math.abs(V[i]));
  if(pz-gz<.35*fig.H&&sp<.4){st.mode='down';st.down0=t;}
 }
 if((st.mode==='down'||st.mode==='falling'&&rising)&&!ko&&!falls&&(rising||t-st.down0>=M.downMin)){
  st.mode='getup';st.up0=t;st.riseSim=false;
  const fit=b.fitness&&b.fitness.index>0?b.fitness.index:1,age=b.age||28;
  st.upT=M.getUp/Math.sqrt(fit)*(age>40?1+(age-40)*.02:1);
 }
 if(st.mode==='getup'){
  /* on the simulation's clock while it has him rising; when it says he is up (its rise over), he is */
  if(rising)st.riseSim=true;
  const p=riseOf(st,c,t);
  goal=Math.min(1,.08+.92*p);
  if(p>=1){st.mode='up';st.riseSim=false;}
 }
 if(st.quiet&&st.mode==='up'&&!(dt>0&&st.tone<1)){O.set(T);return;}
 /* (From life 7.336) the least his head may be from his chest: the neck bent to its limit, or as the pose itself bends it */
 const nko=J.neck*3,nho=J.head*3,nco=J.chest*3;
 const nA=Math.hypot(T[nko]-T[nco],T[nko+1]-T[nco+1],T[nko+2]-T[nco+2]),nB=Math.hypot(T[nho]-T[nko],T[nho+1]-T[nko+1],T[nho+2]-T[nko+2]);
 const neckLim=Math.min(Math.hypot(T[nho]-T[nco],T[nho+1]-T[nco+1],T[nho+2]-T[nco+2]),Math.sqrt(nA*nA+nB*nB+2*nA*nB*Math.cos(M.neck*Math.PI/180)));
 const n=dt>0?Math.min(16,Math.ceil(dt/M.sub)):0,h=n?dt/n:0;
 const rate=st.mode==='up'||st.mode==='getup'?1/M.toneBack:(ko?1/.06:1/.15);
 /* Going down and lying, nothing holds him up or holds his shape: the muscles that set a standing man back on his pose
    are off, gravity is all of it, and the bones, the ground and its grip make the fall. */
 const limp=st.mode==='falling'||st.mode==='down';
 if(!limp&&st.gc)st.gc.fill(0);
 for(let s=0;s<n;s++){
  st.tone+=(goal-st.tone)*Math.min(1,rate*h);
  const w=limp?0:M.omega*st.tone,w2=w*w,c2=limp?M.limpDamp:2*M.zeta*w,gz=limp?-9.81:-9.81*(1-st.tone);
  /* (From life 7.336) his head's turn: his neck brings it back as his tone allows, and it turns no further than a neck does */
  if(st.yaw||st.yawV){
   st.yawV+=(-w2*st.yaw-(limp?M.limpDamp:2*M.neckZeta*w)*st.yawV)*h;st.yaw+=st.yawV*h;
   const yl=M.yawLim*Math.PI/180;
   if(st.yaw>yl){st.yaw=yl;if(st.yawV>0)st.yawV=0;}else if(st.yaw<-yl){st.yaw=-yl;if(st.yawV<0)st.yawV=0;}
  }
  const c2h=limp?M.limpDamp:2*M.neckZeta*w;      // (From life 7.336) his head on its neck, damped as a neck is
  for(let i=0;i<NJ*3;i++){const a=-w2*D[i]-(i>=nho&&i<nho+3?c2h:c2)*V[i]+(i%3===2?gz:0);V[i]+=a*h;Pp[i]=D[i]+V[i]*h;X[i]=T[i]+Pp[i];}
  /* the bones keep their lengths (the pose's own), heavier parts moving less */
  for(let it=0;it<4;it++){
   for(const [a,bb] of BONES){
    const ao=a*3,bo=bb*3;
    const rx=T[bo]-T[ao],ry=T[bo+1]-T[ao+1],rz=T[bo+2]-T[ao+2],rest=Math.hypot(rx,ry,rz);
    let dx=X[bo]-X[ao],dy=X[bo+1]-X[ao+1],dz=X[bo+2]-X[ao+2];const d=Math.hypot(dx,dy,dz)||1e-9;
    const wa=1/MF[a],wb=1/MF[bb],q=(d-rest)/d/(wa+wb);
    X[ao]+=dx*q*wa;X[ao+1]+=dy*q*wa;X[ao+2]+=dz*q*wa;X[bo]-=dx*q*wb;X[bo+1]-=dy*q*wb;X[bo+2]-=dz*q*wb;
   }
   /* (From life 7.336) limp, his limbs stay out of his own body: each forearm and shin is kept out of the rods of his
      abdomen and chest, the ball of his head and the thighs and shins that are not its own limb's, where the two come
      nearest (a limp man's forearm lay 16 cm inside his chest as he went down, and his knees 9 cm inside each other).
      Nearest along the whole of both: tried at the limb's two ends and its middle only, one shin came to lie across
      under the other thigh, crossing it between the places tried, 7 cm inside. The bones take their lengths again
      on the next pass. */
   if(limp&&M.selfKeep!==false){
    const kr=fig.kr||(fig.kr=trunkOf(fig));
    for(let q=0;q<4;q++){
     const lm=LIMB[q],e=lm[0],wj=lm[1],eo=e*3,wo=wj*3,re=RG?RG[e]:RAD[e]*G1,rw=RG?RG[wj]:RAD[wj]*G1;
     for(let r=0;r<7;r++){
      const rd=ROD[r];if(rd[2]===lm[2])continue;                              // not its own limb
      const a=rd[0]*3,b2=rd[1]*3,ra=RG?RG[rd[0]]:RAD[rd[0]]*G1,rb=RG?RG[rd[1]]:RAD[rd[1]]*G1;
      nearSS(X,eo,wo,a,b2);
      const cW=NS,cE=1-cW,u2=NT;                                              // how far along the limb its point is, and along the rod
      const px=X[eo]*cE+X[wo]*cW,py=X[eo+1]*cE+X[wo+1]*cW,pz=X[eo+2]*cE+X[wo+2]*cW,pr=re+(rw-re)*cW;
      const sx=X[b2]-X[a],sy=X[b2+1]-X[a+1],sz=X[b2+2]-X[a+2],rr=(r===0?kr.ab:r===1?kr.th:r===2?kr.head:(ra+rb)*.5)+pr;
      let ox=px-(X[a]+sx*u2),oy=py-(X[a+1]+sy*u2),oz=pz-(X[a+2]+sz*u2);const od=Math.hypot(ox,oy,oz);
      if(od>=rr)continue;
      if(od<1e-6){ox=0;oy=0;oz=1;}else{ox/=od;oy/=od;oz/=od;}
      const dp=rr-od;
      /* Both give way, the heavier the less, as the bones do: the limb out (sP of the depth), and the part of him it
         lies against back (sR). (With the limb alone moved and the other part never giving, a leg falling over onto
         his own arm shoved the arm along the ground, and his shoulder stood 25 cm up off it for half a second.)
         And a part lying on the ground cannot give way downward: what lies on it is lifted by the whole of the depth's
         upward part, so a hand under his own thigh bears the thigh. (Shared by weight there too, the hand was pushed
         into the ground, the ground put it back, and it lay 8 cm inside the thigh.) */
      const wE=cE/MF[e],wW=cW/MF[wj],wA=(1-u2)/MF[rd[0]],wB=u2/MF[rd[1]],sP=cE*wE+cW*wW,sR=(1-u2)*wA+u2*wB;
      let kP=dp*sP/(sP+sR),kR=dp-kP,vP=kP,vR=kR;
      if(oz<0){if(pz<=(at.ground?at.ground(px,py):(at.g||0))+pr+.005){vP=0;vR=dp;}}
      else if(oz>0){
       const qx=X[a]+sx*u2,qy=X[a+1]+sy*u2;
       if(X[a+2]+sz*u2<=(at.ground?at.ground(qx,qy):(at.g||0))+ra+(rb-ra)*u2+.005){vP=dp;vR=0;}
      }
      kP/=sP;vP/=sP;kR/=sR;vR/=sR;
      X[eo]+=ox*kP*wE;X[eo+1]+=oy*kP*wE;X[eo+2]+=oz*vP*wE;X[wo]+=ox*kP*wW;X[wo+1]+=oy*kP*wW;X[wo+2]+=oz*vP*wW;
      X[a]-=ox*kR*wA;X[a+1]-=oy*kR*wA;X[a+2]-=oz*vR*wA;X[b2]-=ox*kR*wB;X[b2+1]-=oy*kR*wB;X[b2+2]-=oz*vR*wB;
      /* What lies on him is held by friction, cloth on cloth (M.mu). Kept out and nothing more, a hand that came to
         rest on his own thigh slid along it for two seconds, as on ice (0.7 m, slowed by nothing but limpDamp). And
         slowed at a rate, as the ground slows what lies on it, it never stopped on a slope: it crept down him at
         3 cm/s for as long as he lay. Coulomb's law, in places: what the limb has slid along the part in this step
         is undone if it is no more than mu times the depth the two were pressed together by, and shortened by that
         much if it is more. So a forearm lies still on a chest sloping less than atan(mu), 27 degrees, and slides
         off a steeper one. Shared between the two by weight, as the push is. */
      {
       const tx0=cE*(X[eo]-T[eo]-D[eo])+cW*(X[wo]-T[wo]-D[wo])-(1-u2)*(X[a]-T[a]-D[a])-u2*(X[b2]-T[b2]-D[b2]);
       const ty0=cE*(X[eo+1]-T[eo+1]-D[eo+1])+cW*(X[wo+1]-T[wo+1]-D[wo+1])-(1-u2)*(X[a+1]-T[a+1]-D[a+1])-u2*(X[b2+1]-T[b2+1]-D[b2+1]);
       const tz0=cE*(X[eo+2]-T[eo+2]-D[eo+2])+cW*(X[wo+2]-T[wo+2]-D[wo+2])-(1-u2)*(X[a+2]-T[a+2]-D[a+2])-u2*(X[b2+2]-T[b2+2]-D[b2+2]);
       const tn=tx0*ox+ty0*oy+tz0*oz,tx=tx0-tn*ox,ty=ty0-tn*oy,tz=tz0-tn*oz,tl=Math.sqrt(tx*tx+ty*ty+tz*tz);
       if(tl>1e-9){
        const k=(tl<=M.mu*dp?1:M.mu*dp/tl)/(cE*wE+cW*wW+(1-u2)*wA+u2*wB);
        X[eo]-=tx*k*wE;X[eo+1]-=ty*k*wE;X[eo+2]-=tz*k*wE;X[wo]-=tx*k*wW;X[wo+1]-=ty*k*wW;X[wo+2]-=tz*k*wW;
        X[a]+=tx*k*wA;X[a+1]+=ty*k*wA;X[a+2]+=tz*k*wA;X[b2]+=tx*k*wB;X[b2+1]+=ty*k*wB;X[b2+2]+=tz*k*wB;
       }
      }
     }
    }
   }
   /* (From life 7.336) the limit of his neck: his head no nearer his chest than the neck bent as far as it goes */
   {let dx=X[nho]-X[nco],dy=X[nho+1]-X[nco+1],dz=X[nho+2]-X[nco+2];const d=Math.hypot(dx,dy,dz)||1e-9;
    if(d<neckLim){const wa=1/MF[J.chest],wb=1/MF[J.head],q=(d-neckLim)/d/(wa+wb);
     X[nco]+=dx*q*wa;X[nco+1]+=dy*q*wa;X[nco+2]+=dz*q*wa;X[nho]-=dx*q*wb;X[nho+1]-=dy*q*wb;X[nho+2]-=dz*q*wb;}}
   /* the ground under every part, and its grip on what lies on it */
   for(let i=0;i<NJ;i++){
    /* on his feet the pose says where his feet are (a slope under a toe never lifts a standing man's ankle off it) */
    const o=i*3,g0=(at.ground?at.ground(X[o],X[o+1]):(at.g||0))+(RG?RG[i]:RAD[i]*G1),gz=limp?g0:Math.min(g0,T[o+2]);
    if(X[o+2]<gz){
     /* (From life 7.336) a limp part's first meeting with the ground is kept, to be heard: how fast it came down, how heavy */
     if(limp&&it===3){const gc=st.gc||(st.gc=new Uint8Array(NJ));if(!gc[i]){gc[i]=1;if(-V[o+2]>M.land.v)landed(u,i,X[o],X[o+1],gz,-V[o+2],MF[i]*mass,t);}}
     X[o+2]=gz;if(it===3){const fr=Math.max(0,1-M.grip*h);V[o]*=fr;V[o+1]*=fr;}
    }else if(limp&&it===3&&st.gc&&st.gc[i]&&X[o+2]>gz+M.land.up)st.gc[i]=0;
   }
  }
  for(let i=0;i<NJ*3;i++){const nd=X[i]-T[i];V[i]+=(nd-Pp[i])/h;D[i]=nd;}
 }
 let big=0,fast=0;for(let i=0;i<NJ*3;i++){big=Math.max(big,Math.abs(D[i]));fast=Math.max(fast,Math.abs(V[i]));}
 if(st.mode==='up'&&st.tone>.995&&big<M.settleD&&fast<M.settleV&&Math.abs(st.yaw)<.01&&Math.abs(st.yawV)<.05){D.fill(0);V.fill(0);st.yaw=0;st.yawV=0;st.tone=1;st.quiet=true;}
 for(let i=0;i<NJ*3;i++)O[i]=T[i]+D[i];
}
/* ---- THE BATTLE'S OWN BODY (Flesh and bone, decided 2026-12-15) ----------------------------------------------------
   A man or one of the infected with a solid body in the battle (flesh-men.ts: u.cqc.solid, with W and W0, his sixteen
   joints in the world at this step's end and at the step's before) is drawn from those joints and from nothing else.
   Where the picture stands between two steps (alpha) each joint is that far along the line between them, as every moving
   thing in the picture is. Nothing here poses him: no fall of the figure's own, no tone, no spring, no reach of a hand to
   a grip, no keeping of a part out of another, no offset carried from one source of pose to the next. What the battle's
   body does is what is seen, and what looks wrong in it is the battle's to mend, where everything else can use the mend.

   And he keeps his look. He is the soldier he was a picture ago (gl-world.ts drawSkeleton, through GL.api: his skin where
   the picture is large enough for one, his dress, carrier, pack, boots, helmet and head, what hangs on him and his kit),
   drawn from the map's seventeen joints made of the battle's sixteen (seventeen, below); one of the infected is drawn as
   the map draws the infected, from the same joints. The round figure below (draw) is kept for every body that is not
   solid, and for a map with no skeleton to offer. */
const SOLID     =M.solid=Object.assign(M.solid||{},{on:true,
 skin:true,         // false: a solid body in the fighter's round segments, as before this (a check, a film's before)
 trunk:true,        // his trunk bent at his chest in his skin (bendTrunks); 'bare': only where he wears no plate carrier; false: one line from his hips to his neck
 hand:.4,           // of his hand's length, from his wrist to where his hand holds: the map's hand joint (ragdoll.ts ARM.fore less his forearm)
 sole:.046,         // m from the map's foot joint down to his sole (rig.ts SOLE)
 reach:[.12,.62]    // m between his hands for both to be on his long gun (EST: from the grip to the far end of an M4's handguard)
});
const P17=new Float32Array(51),HUP=[0,0,1],HFW=[1,0,0],BPT=[0,0,0];
const BEND          =[];let RIGSEQ=0;
function solidOf(u     ){
 if(SOLID.on===false)return null;
 const c=u&&u.cqc;
 return c&&c.solid===true&&c.W&&c.W.length>=NJ*3?c:null;
}
/* v turned by the least turn that lays the unit line a on the unit line b: with q = a x b and c = a . b,
   v + q x v + q x (q x v) / (1 + c). Laid right back on itself there is no least turn: v reversed. */
function leastTurn(ax        ,ay        ,az        ,bx        ,by        ,bz        ,vx        ,vy        ,vz        ){
 const c1=1+ax*bx+ay*by+az*bz;
 if(c1<1e-6)return[-vx,-vy,-vz];
 const qx=ay*bz-az*by,qy=az*bx-ax*bz,qz=ax*by-ay*bx;
 const wx=qy*vz-qz*vy,wy=qz*vx-qx*vz,wz=qx*vy-qy*vx;
 return[vx+wx+(qy*wz-qz*wy)/c1,vy+wy+(qz*wx-qx*wz)/c1,vz+wz+(qx*wy-qy*wx)/c1];
}
/* His joints for this picture, and the figure's memory kept true for whoever reads it (settled, the sound of a fall) and
   for the round figure should his body stop being solid: at rest on the battle's joints, nothing carried, nothing moving
   of its own. */
function poseSolid(fig     ,u     ,alpha     ,at     ,c     ){
 const st=ensureState(fig),O=fig.O,X=st.X,W=c.W,W0=c.W0&&c.W0.length>=NJ*3?c.W0:W;
 const a=alpha==null?1:Math.max(0,Math.min(1,alpha)),t=at&&at.t!=null?at.t:0,f=at&&at.f!=null?at.f:(u.angle||0);
 const was=st.solid===true&&st.t!=null,dt=was?t-st.t:0;
 for(let i=0;i<NJ*3;i++)O[i]=W0[i]+(W[i]-W0[i])*a;
 /* a part of a body off its feet that has just met the ground, to be heard (melee-audio.ts reads lands): how fast it came
    down between the last picture and this one, how heavy. The battle's body lands it; this only listens. */
 if(c.free&&!c.rest&&was&&dt>0&&dt<.25&&at&&at.ground){
  const gc=st.gc||(st.gc=new Uint8Array(NJ)),RG=fig.rad,G1=fig.G||1,mass=fig.body&&fig.body.mass||80;
  for(let i=0;i<NJ;i++){
   const o=i*3,h=O[o+2]-at.ground(O[o],O[o+1])-(RG?RG[i]:RAD[i]*G1);
   if(h<.02){if(!gc[i]){gc[i]=1;const v=(X[o+2]-O[o+2])/dt;if(v>M.land.v)landed(u,i,O[o],O[o+1],O[o+2],v,MF[i]*mass,t);}}
   else if(gc[i]&&h>.02+M.land.up)gc[i]=0;
  }
 }else if(!c.free&&st.gc)st.gc.fill(0);
 st.mode=c.free?(c.phase==='getup'?'getup':c.rest?'down':'falling'):'up';
 st.quiet=!c.free;st.tone=c.free?0:1;st.driven=true;st.held=null;st.clutch=null;st.take=null;st.ex=null;
 st.src='solid';st.solid=true;st.t=t;st.tw=fig.Tw;st.yaw=0;st.yawV=0;if(c.hit)st.hitAt=c.hit.at;
 st.D.fill(0);st.V.fill(0);st.P.fill(0);X.set(O);fig.Tw.set(O);
 /* WHAT HE HOLDS. On his feet the battle carries it with his forearm (c.obj, in his frame at the step's end): drawn from
    his drawn wrist along its line, the line between the last two steps' by alpha as his joints are. Off his feet the
    battle does not yet say where it is, so it stays as it lay against his forearm when he left them, turned with the
    forearm by the least turn; the battle's word that he dropped it (c.drop) lets it fall. */
 const ob=c.obj&&c.obj.grip&&c.obj.tip?c.obj:null;
 if(ob){
  const left=(ob.side||c.side)==='L',wr=(left?J.lWr:J.rWr)*3,el=(left?J.lEl:J.rEl)*3;
  const d1=[ob.tip[0]-ob.grip[0],ob.tip[1]-ob.grip[1],ob.tip[2]-ob.grip[2]],len=Math.hypot(d1[0],d1[1],d1[2])||1e-9;
  if(st.objKey!==ob.key){st.drop=null;st.obF=null;st.ob1=null;st.obE=null;}
  if(st.obT!==c.t){st.ob0=st.ob1&&c.t-st.obT<.1?st.ob1:d1;st.ob1=d1;st.obT=c.t;}
  st.objKey=ob.key;st.objHand=left?J.lWr:J.rWr;edgeOn(st,c);
  let ax=O[wr]-O[el],ay=O[wr+1]-O[el+1],az=O[wr+2]-O[el+2];const al=Math.hypot(ax,ay,az)||1e-9;ax/=al;ay/=al;az/=al;
  let dx,dy,dz;
  const Wo=st.objW||(st.objW=new Float32Array(9));
  if(!c.free||!st.obF){
   const d0=st.ob0||d1,lx=d0[0]+(d1[0]-d0[0])*a,ly=d0[1]+(d1[1]-d0[1])*a,lz=d0[2]+(d1[2]-d0[2])*a,k=1/(Math.hypot(lx,ly,lz)||1e-9);
   const cs=Math.cos(f),sn=Math.sin(f);
   dx=(lx*cs+ly*sn)*k;dy=(lx*sn-ly*cs)*k;dz=lz*k;   // his frame into the world: his left is (sin, -cos) here
   Wo[0]=O[wr];Wo[1]=O[wr+1];Wo[2]=O[wr+2];Wo[3]=Wo[0]+dx*len;Wo[4]=Wo[1]+dy*len;Wo[5]=Wo[2]+dz*len;edgeW(Wo,st.obE,cs,sn);
   /* (Cold steel 7.392) its edge's way too, to be turned with his forearm when he leaves his feet */
   if(!c.free){const F=st.obF||(st.obF=new Float32Array(9));F[0]=dx;F[1]=dy;F[2]=dz;F[3]=ax;F[4]=ay;F[5]=az;F[6]=Wo[6];F[7]=Wo[7];F[8]=Wo[8];}
  }else{const F=st.obF;[dx,dy,dz]=leastTurn(F[3],F[4],F[5],ax,ay,az,F[0],F[1],F[2]);
   Wo[0]=O[wr];Wo[1]=O[wr+1];Wo[2]=O[wr+2];Wo[3]=Wo[0]+dx*len;Wo[4]=Wo[1]+dy*len;Wo[5]=Wo[2]+dz*len;
   if(F.length>=9&&(F[6]||F[7]||F[8])){const e=leastTurn(F[3],F[4],F[5],ax,ay,az,F[6],F[7],F[8]);Wo[6]=e[0];Wo[7]=e[1];Wo[8]=e[2];}else Wo[6]=Wo[7]=Wo[8]=0;}
  (Wo       ).wet=wetOf(u,ob.key,t);
 }else if(st.objKey&&st.objW){
  /* out of his hand, as the round figure has it: dropped when the battle says so, or when he goes down out of the fight */
  const dr=c.drop;
  if(dr&&dr.at!==st.dropAt){st.dropAt=dr.at;st.drop={key:dr.key||st.objKey,W:keptWet(st.objW),v:0,t0:t};}
  else if(!u.alive&&!st.drop)st.drop={key:st.objKey,W:keptWet(st.objW),v:0,t0:t};
  st.objKey=null;st.objW=null;st.obF=null;
 }
 if(st.drop)dropStep(st,t,at&&at.ground?at.ground:null,at&&at.g!=null?at.g:0);
 return O;
}
/* THE MAP'S SEVENTEEN JOINTS FROM THE BATTLE'S SIXTEEN. Eleven are the same points: his pelvis, shoulders, elbows, hips,
   knees and his head. The map's chest joint is the foot of his neck: the battle's neck (its chest, the middle of his
   ribs, is what his trunk bends at: bendTrunks). The map's hand joint is where his hand holds, SOLID.hand of his hand's
   length beyond his wrist along his forearm, so the forearm drawn passes through his wrist and his hand follows it. The
   map's foot joint is SOLID.sole over his sole: on the line of his shin beyond his ankle by as much as his ankle stands
   over that standing, so his sole is on the ground when the battle stands him on it, and the boot is laid on his shin
   and the ground by the map's own law of the ankle. The gun's two joints are at his right wrist, where nothing reads
   them, until gunLine puts a gun there. */
function seventeen(fig     ,O     ,Jm     ){
 const p=P17,s=fig.s||{};
 const cp=(k        ,j        )=>{p[k*3]=O[j*3];p[k*3+1]=O[j*3+1];p[k*3+2]=O[j*3+2];};
 const on=(k        ,a        ,b        ,d        )=>{const ao=a*3,bo=b*3,x=O[bo]-O[ao],y=O[bo+1]-O[ao+1],z=O[bo+2]-O[ao+2],q=d/(Math.hypot(x,y,z)||1e-9);
  p[k*3]=O[bo]+x*q;p[k*3+1]=O[bo+1]+y*q;p[k*3+2]=O[bo+2]+z*q;};
 const hd=(s.hand>0?s.hand:.189)*SOLID.hand,fd=Math.max(0,Math.max(.02,(s.kneeH>0?s.kneeH:.499)-(s.shank>0?s.shank:.431))-SOLID.sole);
 cp(Jm.pelvis,J.pelvis);cp(Jm.chest,J.neck);cp(Jm.head,J.head);
 cp(Jm.lSh,J.lSh);cp(Jm.lEl,J.lEl);on(Jm.lHa,J.lEl,J.lWr,hd);cp(Jm.rSh,J.rSh);cp(Jm.rEl,J.rEl);on(Jm.rHa,J.rEl,J.rWr,hd);
 cp(Jm.lHi,J.lHip);cp(Jm.lKn,J.lKn);on(Jm.lFo,J.lKn,J.lAn,fd);cp(Jm.rHi,J.rHip);cp(Jm.rKn,J.rKn);on(Jm.rFo,J.rKn,J.rAn,fd);
 cp(Jm.butt,J.rWr);cp(Jm.muzzle,J.rWr);
 return p;
}
/* HIS LONG GUN IN HIS HANDS, as the map draws it (drawSkeleton's weapon, between the gun's two joints): the fight's own
   line of it where it is what he fights with (the butt, the bayonet: body.ts obj, grip to tip, the butt behind the grip as
   drawObject lays it); else, for a man not dead whose hands the battle says are on it (hands.ts), on his feet from his
   right hand toward his left while both are within reach of it, and along his right forearm when they are not. Off his
   feet (falling, lying, getting up) the battle does not yet say where it goes, so it stays as it lay against his right
   forearm when he left them, turned with that forearm by the least turn, as what he holds in the fight is (poseSolid):
   the map's casualty body had it fall in his hands too (glBody, st.weapon), and a man only knocked down keeps his on its
   sling (kit.ts). A dead man's is the battle's to put down beside him (kit.ts dropLong), where the map's kit draws it.
   Writes the two joints into p and gives the weapon to name, or null. */
function gunLine(fig     ,u     ,O     ,st     ,p     ,Jm     ,sim     ,hAt      ){
 const RDm=root.CinderRagdoll;
 if(!RDm||!RDm.gunOf||!u||u.noFirearm||u.civilian)return null;
 /* a weapon another has hold of is drawn between the two of them, on the battle's own line of it (retain, drawHeld) */
 if(sim&&typeof sim.heldWeaponOf==='function'){let h=null;try{h=sim.heldWeaponOf(u);}catch(e){h=null;}if(h)return null;}
 const sec=u.activeSlot==='secondary',w=sec?u.primaryWeapon:u;
 if(!w||!w.weapon)return null;
 const g=RDm.gunOf(w.weapon,w.weaponId);if(!g||g.cls==='pistol'||g.cls==='tube')return null;
 let bx,by,bz,dx,dy,dz;
 if(st.objKey&&st.objW){
  const S2=SIM&&SIM.meleeObjects,rec=S2&&S2[st.objKey]||null;
  if(isPistol(st.objKey,rec)||kindOf(st.objKey,rec)!=='long gun')return null;
  const Wo=st.objW,ph=rec&&rec.phys||{};
  dx=Wo[3]-Wo[0];dy=Wo[4]-Wo[1];dz=Wo[5]-Wo[2];const fwd=Math.hypot(dx,dy,dz)||1e-6;dx/=fwd;dy/=fwd;dz/=fwd;
  const behind=Math.max(.02,Math.min(.7,(ph.L>0?ph.L:fwd+.1)-fwd));
  bx=Wo[0]-dx*behind;by=Wo[1]-dy*behind;bz=Wo[2]-dz*behind;
 }else{
  const HS=sec||u.dead?null:SIM&&SIM.handsHeld?SIM.handsHeld(u):null;
  if(sec||u.dead||HS&&HS.long!=='hand'){st.gunF=null;return null;}
  const r=Jm.rHa*3,l=Jm.lHa*3,e=J.rEl*3,wr=J.rWr*3;
  let ax=O[wr]-O[e],ay=O[wr+1]-O[e+1],az=O[wr+2]-O[e+2];const al=Math.hypot(ax,ay,az)||1e-9;ax/=al;ay/=al;az/=al;
  const F=st.gunF;
  if(st.mode!=='up'&&F)[dx,dy,dz]=leastTurn(F[3],F[4],F[5],ax,ay,az,F[0],F[1],F[2]);
  else{
   dx=p[l]-p[r];dy=p[l+1]-p[r+1];dz=p[l+2]-p[r+2];let dl=Math.hypot(dx,dy,dz);
   if(!(dl>=SOLID.reach[0]&&dl<=SOLID.reach[1])){dx=ax;dy=ay;dz=az;dl=1;}
   dx/=dl;dy/=dl;dz/=dl;
   /* the gun's line against his right forearm, kept for when he is off his feet */
   const G=F||(st.gunF=new Float32Array(6));G[0]=dx;G[1]=dy;G[2]=dz;G[3]=ax;G[4]=ay;G[5]=az;
  }
  const gr=g.grip||.22;
  /* off his feet nothing in the battle holds it up, and a gun kept square to a forearm that lies on the ground went 60 cm
     into it (a man pulled down, measured 2026-12-15): where either end would go below the ground it lies on it instead,
     turned about his hand by its pitch alone, the least that keeps both ends a gun's half depth (3 cm) out of it. With
     his hand at height zg, and the ground (and that depth) at gm under the muzzle (L - gr ahead) and gb under the butt (gr
     behind), both stay out while the line's rise per metre dz lies in  (gm - zg) / (L - gr) <= dz <= (zg - gb) / gr;
     where no rise does (his hand in a hollow) the muzzle's end is kept out. Its heading over the ground is its own with
     some of his forearm's added, nothing at the ground and half once the line points a quarter (of a unit rise) into it:
     a line pointed nearly straight down has almost no heading of its own, and swung through half a turn between two
     pictures on that alone. The ends are found again once, as a steeper line reaches less far. */
  if(st.mode!=='up'&&typeof hAt==='function'){
   const ah=Math.max(.05,(g.len||.9)-gr),bh=Math.max(.05,gr),zg=p[r+2],a=u.angle||0;
   const ends=(hx        ,hy        ,k0        )=>[(hAt(p[r]+hx*k0*ah,p[r+1]+hy*k0*ah)+.03-zg)/ah,(zg-hAt(p[r]-hx*k0*bh,p[r+1]-hy*k0*bh)-.03)/bh];
   const tz=Math.hypot(dx,dy);
   let [lo,hi]=ends(tz>1e-6?dx/tz:Math.cos(a),tz>1e-6?dy/tz:Math.sin(a),tz);
   if(lo>hi||dz<lo||dz>hi){
    const w=Math.min(.5,Math.max(lo-dz,dz-hi,0)*2),qx=dx+ax*w,qy=dy+ay*w,qh=Math.hypot(qx,qy);
    const hx=qh>1e-6?qx/qh:Math.cos(a),hy=qh>1e-6?qy/qh:Math.sin(a);
    let nz=dz;
    for(let it=0;it<2;it++){[lo,hi]=ends(hx,hy,Math.sqrt(Math.max(0,1-nz*nz)));nz=Math.max(-1,Math.min(1,lo>hi||dz<lo?lo:dz>hi?hi:dz));}
    const k=Math.sqrt(Math.max(0,1-nz*nz));dx=hx*k;dy=hy*k;dz=nz;
   }
  }
  bx=p[r]-dx*gr;by=p[r+1]-dy*gr;bz=p[r+2]-dz*gr;
 }
 const b=Jm.butt*3,m=Jm.muzzle*3,L=g.len||.9;
 p[b]=bx;p[b+1]=by;p[b+2]=bz;p[m]=bx+dx*L;p[m+1]=by+dy*L;p[m+2]=bz+dz*L;
 /* and where an end of that line still lies in the ground (his hand in a hollow, or on a slope the ends were not found
    again for), that end rests on it: its gun's half depth over it, no lower. Only off his feet, and only for the line
    drawing chose (the fight's own line of it is the battle's). */
 if(st.mode!=='up'&&typeof hAt==='function'&&!(st.objKey&&st.objW)){
  const gb=hAt(p[b],p[b+1])+.03,gm=hAt(p[m],p[m+1])+.03;
  if(p[b+2]<gb)p[b+2]=gb;
  if(p[m+2]<gm)p[m+2]=gm;
 }
 return w;
}
/* THE TRUNK'S BEND. The map's skin has one line from his pelvis to the foot of his neck (rig-core.ts trunk): the pelvis's
   bone and the chest's lie along it, and differ only by the turn of his shoulders against his hips. The battle's body
   bends at its chest joint as well, so for a solid man the two bones are laid again after the rig has made them, each on
   its own line: the pelvis's from his pelvis to that joint, the chest's from that joint to his neck. A bone's matrix
   (rig-core.ts palette) is  A = [X sx, Y sy, Z sl] (rest axes as rows),  t = origin - picture's origin - A (rest origin),
   with X = Y x Z, Y his hips' or his shoulders' line made square to Z, and sl the stretch along the bone. The skin's
   point k of the way up its rest trunk (k = his own pelvis-to-chest over pelvis-to-neck) is carried to the chest joint by
   both bones, so the surface is whole across it:  sl(pelvis) = |C - P| / (k l0),  sl(chest) = |N - C| / ((1 - k) l0).
   The limbs keep the frames the rig made from the unbent line (their twist differs by the bend's few degrees about
   their own lines). BEND: this picture's solid men in their skins, [row, Cx, Cy, Cz, k] each. */
function boneAgain(V     ,row        ,b        ,Yx        ,Yy        ,Yz        ,Zx        ,Zy        ,Zz        ,ox        ,oy        ,oz        ,sl        ,ci     ){
 /* Y made square to Z, and a unit; nothing done where it has no length (a hip line along the trunk: the rig's own frame stays) */
 const d=Yx*Zx+Yy*Zy+Yz*Zz;Yx-=d*Zx;Yy-=d*Zy;Yz-=d*Zz;const yl=Math.hypot(Yx,Yy,Yz);if(!(yl>1e-6))return false;Yx/=yl;Yy/=yl;Yz/=yl;
 const R=V.rest,P=V.pal,f=b*12,p=row*19*12+f,s=row*38+b*2,sx=V.sz[s],sy=V.sz[s+1];
 const Xx=(Yy*Zz-Yz*Zy)*sx,Xy=(Yz*Zx-Yx*Zz)*sx,Xz=(Yx*Zy-Yy*Zx)*sx;
 Yx*=sy;Yy*=sy;Yz*=sy;Zx*=sl;Zy*=sl;Zz*=sl;
 const a00=Xx*R[f]+Yx*R[f+3]+Zx*R[f+6],a01=Xx*R[f+1]+Yx*R[f+4]+Zx*R[f+7],a02=Xx*R[f+2]+Yx*R[f+5]+Zx*R[f+8];
 const a10=Xy*R[f]+Yy*R[f+3]+Zy*R[f+6],a11=Xy*R[f+1]+Yy*R[f+4]+Zy*R[f+7],a12=Xy*R[f+2]+Yy*R[f+5]+Zy*R[f+8];
 const a20=Xz*R[f]+Yz*R[f+3]+Zz*R[f+6],a21=Xz*R[f+1]+Yz*R[f+4]+Zz*R[f+7],a22=Xz*R[f+2]+Yz*R[f+5]+Zz*R[f+8];
 const qx=R[f+9],qy=R[f+10],qz=R[f+11];
 P[p]=a00;P[p+1]=a01;P[p+2]=a02;P[p+3]=(ox-V.ctrl[ci.ox])-(a00*qx+a01*qy+a02*qz);
 P[p+4]=a10;P[p+5]=a11;P[p+6]=a12;P[p+7]=(oy-V.ctrl[ci.oy])-(a10*qx+a11*qy+a12*qz);
 P[p+8]=a20;P[p+9]=a21;P[p+10]=a22;P[p+11]=(oz-V.ctrl[ci.oz])-(a20*qx+a21*qy+a22*qz);
 return true;
}
function bendTrunks(V     ){
 const Z=root.CinderRigSchema,ci=Z&&Z.ci;
 if(!V||!ci||!V.pal||!V.rest||!V.rlen||!V.jt||!V.sz||!V.ctrl)return 0;
 const l0=V.rlen[0],jt=V.jt;let n=0;
 if(!(l0>0))return 0;
 for(let i=0;i+4<BEND.length;i+=5){
  const row=BEND[i],cx=BEND[i+1],cy=BEND[i+2],cz=BEND[i+3],k=BEND[i+4],o=row*51;
  if(!(k>.05&&k<.95)||!(o+51<=jt.length))continue;
  const px=jt[o],py=jt[o+1],pz=jt[o+2],nx=jt[o+3],ny=jt[o+4],nz=jt[o+5];
  let ax=cx-px,ay=cy-py,az=cz-pz,bx=nx-cx,by=ny-cy,bz=nz-cz;const la=Math.hypot(ax,ay,az),lb=Math.hypot(bx,by,bz);
  if(!(la>1e-4&&lb>1e-4))continue;
  ax/=la;ay/=la;az/=la;bx/=lb;by/=lb;bz/=lb;
  /* (jt: the left hip is the map's joint 9, the right 12; the left shoulder 3, the right 6) */
  boneAgain(V,row,0,jt[o+36]-jt[o+27],jt[o+37]-jt[o+28],jt[o+38]-jt[o+29],ax,ay,az,px,py,pz,la/(k*l0),ci);
  boneAgain(V,row,1,jt[o+18]-jt[o+9],jt[o+19]-jt[o+10],jt[o+20]-jt[o+11],bx,by,bz,nx,ny,nz,lb/((1-k)*l0),ci);
  n++;
 }
 return n;
}
/* The rig's begin and run, with the bend between them: the rows are counted from begin, the trunks laid again after run
   has made every matrix and before the picture's rig is sent (gl-rig.ts flush). Put on once, where there is a rig. */
function rigBend(){
 const R=root.CinderRig;
 if(!R||R.solidBend||typeof R.run!=='function'||typeof R.begin!=='function')return;
 const run=R.run,begin=R.begin;
 R.begin=function(         ){BEND.length=0;RIGSEQ++;return begin.apply(this,arguments       );};
 /* (the rows stand until the next begin: a second run of the same rows lays the same trunks again) */
 R.run=function(         ){const V=run.apply(this,arguments       );if(BEND.length){try{bendTrunks(V);}catch(e){}}return V;};
 R.solidBend=true;
}
rigBend();
/* A SOLID BODY DRAWN. -1 where the map has no skeleton to offer (an older map, a test's stand-in): the round figure
   draws him from the same joints. */
function drawSolid(fig     ,O     ,frame     ){
 const K=frame.api,u=frame.u,st=fig.st,Jm=K&&K.J;
 if(SOLID.skin===false||!u||!st||!Jm||typeof K.skeleton!=='function'||Jm.lHa==null||Jm.lFo==null)return -1;
 const inf=!!fig.infected,ZK=root.CinderGL&&root.CinderGL.zkit;
 const tone=inf&&ZK&&typeof ZK.toneOf==='function'?ZK.toneOf(u.id,u.zombie):null;
 const dead=!!u.dead,D=!inf&&typeof K.dressOf==='function'?K.dressOf(u,dead):null;
 if(inf?!tone:!D)return -1;
 const p=seventeen(fig,O,Jm),X=(i        )=>O[i*3],Y=(i        )=>O[i*3+1],Zz=(i        )=>O[i*3+2];
 /* his axes: across his shoulders to his left, up his trunk, and his front (up x left) */
 const ax=X(J.lSh)-X(J.rSh),ay=Y(J.lSh)-Y(J.rSh),az=Zz(J.lSh)-Zz(J.rSh);
 const ux=X(J.neck)-X(J.pelvis),uy=Y(J.neck)-Y(J.pelvis),uz=Zz(J.neck)-Zz(J.pelvis),ul=Math.hypot(ux,uy,uz)||1e-9;
 const [fx,fy,fz]=norm3(uy*az-uz*ay,uz*ax-ux*az,ux*ay-uy*ax);
 const flat=Math.min(1,Math.hypot(ux,uy)/ul);          // how far over his trunk lies: 0 upright, 1 along the ground
 const facing=Math.hypot(fx,fy)>.3?Math.atan2(fy,fx):frame.f!=null?frame.f:(u.angle||0);
 /* the shadow under his trunk: a standing man's under him, a lying man's along him (the map's two, one into the other) */
 if(K.groundDecal){
  const mx=(X(J.pelvis)+X(J.neck))/2,my=(Y(J.pelvis)+Y(J.neck))/2;
  K.groundDecal(mx,my,.34+.21*flat,.3,flat>.3?Math.atan2(uy,ux):facing,K.SHADOW!=null?K.SHADOW:paint(fig,K).shadow,1,(u.id)|0,1-.1*flat,0,0,K.hAt?K.hAt(mx,my):Zz(J.lAn)-.04);
 }
 if(inf)K.skeleton(p,1,dead,{zombie:tone,facing,unit:u});
 else{
  /* his head on his neck: its up along his neck, its front his chest's made square to that */
  let hx=X(J.head)-X(J.neck),hy=Y(J.head)-Y(J.neck),hz=Zz(J.head)-Zz(J.neck);const hl=Math.hypot(hx,hy,hz);
  if(hl>1e-6){hx/=hl;hy/=hl;hz/=hl;}else{hx=ux/ul;hy=uy/ul;hz=uz/ul;}
  const hd=fx*hx+fy*hy+fz*hz;let gx=fx-hd*hx,gy=fy-hd*hy,gz=fz-hd*hz;const gl=Math.hypot(gx,gy,gz);
  if(gl>1e-6){gx/=gl;gy/=gl;gz/=gl;}else{gx=Math.cos(facing);gy=Math.sin(facing);gz=0;}
  HUP[0]=hx;HUP[1]=hy;HUP[2]=hz;HFW[0]=gx;HFW[1]=gy;HFW[2]=gz;
  /* his boots: the way his hips face while he is on his feet (up x his hips' line); off them, his trunk's own front */
  const lx=X(J.lHip)-X(J.rHip),ly=Y(J.lHip)-Y(J.rHip);
  const legYaw=st.mode==='up'&&Math.hypot(lx,ly)>.02?Math.atan2(lx,-ly):undefined;
  const w=gunLine(fig,u,O,st,p,Jm,frame.sim||null,K.hAt);
  const R=root.CinderRig,n0=R?R.count:0,q0=RIGSEQ;
  K.skeleton(p,u.team,dead,{unit:u,weapon:w?w.weapon:null,weaponId:w?w.weaponId:u.weaponId,facing,headYaw:Math.hypot(gx,gy)>.05?Math.atan2(gy,gx):facing,
   headEl:Math.asin(Math.max(-1,Math.min(1,gz))),headFwd:HFW,headUp:HUP,legYaw,dress:D,pack:SIM&&SIM.packAway&&SIM.packAway(u)?'off':undefined,
   bend:(BPT[0]=X(J.chest),BPT[1]=Y(J.chest),BPT[2]=Zz(J.chest),BPT)});
  /* in his skin this picture (a row of the rig's was added): his trunk bends at his chest */
  /* (under a plate carrier too, unless SOLID.trunk is 'bare'. The map lays his carrier, belt and pack on the one line from
     his pelvis to his neck (drawKit), so on a trunk bent hard they stand off his skin on one side and it shows through
     them on the other; left on that line with them, a man lying curled had his trunk a hand's breadth off the ground or
     in it and his limbs through it. The joint is given to the map as opts.bend, for its kit to follow one day.) */
  const TL=SOLID.trunk==='bare'&&typeof K.limbsOf==='function'?K.limbsOf(u,D):null,plate=!!(TL&&TL.trunk&&TL.trunk.vest);
  if(SOLID.trunk&&!plate&&R&&R.solidBend&&(RIGSEQ!==q0||R.count>n0)&&R.count>0){
   const s0=fig.segs[0],s1=fig.segs[1],k=s0&&s1&&s0.len+s1.len>0?s0.len/(s0.len+s1.len):.53;
   BEND.push(R.count-1,X(J.chest),Y(J.chest),Zz(J.chest),k);
  }
  /* what hangs on him and his kit, as the map hangs them (GL.api kit); on a map without that, his kit on these joints */
  if(typeof K.kit==='function')K.kit(u,p,st.mode==='up');
  else{const KD=root.CinderKitDraw&&root.CinderKitDraw.on()?root.CinderKitDraw:null;if(KD)kitItems(K,O,u,KD);}
  st.gun=!!w;
  /* and what the field draws round a man besides (GL.api): his long shadow along the sun while he is alive, as high as he
     stands (on his feet by his posture, as glLiving has it; off them his head's height over the ground, no lower than a
     man lying's), and none for a man out or dead, as the field's body has none */
  if(u.alive&&typeof K.sunShadow==='function'){
   const sx=X(J.pelvis),sy=Y(J.pelvis),g0=K.hAt?K.hAt(sx,sy):Zz(J.lAn)-.04;
   K.sunShadow(u,sx,sy,st.mode==='up'?(u.posture==='prone'?.4:u.posture==='crouch'?1.1:1.7):Math.max(.4,Math.min(1.7,Zz(J.head)-g0)));
  }
 }
 /* the marks an arc or a burn left on his suit, where the field draws them: on a man, and on one of the infected dead */
 if((!inf||dead)&&typeof K.suitMarks==='function')K.suitMarks(u,p);
 /* the joints he was drawn from, kept for whoever draws him when the battle no longer keeps his body (melee-pose.ts
    handOver) */
 (fig.p17||(fig.p17=new Float32Array(51))).set(p);
 const P=paint(fig,K);let n=1;
 /* what he holds (his long gun is the map's, drawn with him above), what he dropped, and the fight's marks on him */
 if(st.objKey&&st.objW&&!(st.gun&&!inf)){drawObject(K,P,st.objW,st.objKey,false);n+=2;}
 if(st.drop){drawObject(K,P,st.drop.W,st.drop.key,true);n+=2;}
 const LM=dressedOf(fig,u,K,D);
 const rOn=LM?(sg     ,k     )=>{const m=sg.name.slice(1),w2=m==='Thigh'?LM.thigh:m==='UpperArm'?LM.upper:m==='Forearm'?(D&&D.rolled?LM.foreBare:LM.fore):null;
  return m==='Shank'?(k<.78?(LM.shin[0]+(LM.shin[1]-LM.shin[0])*k/.78)/2:sg.r*.95):w2?(w2[0]+(w2[1]-w2[0])*k)/2:sg.name==='neck'&&LM.neck>0?LM.neck/2:sg.r;}:null;
 n+=drawWounds(K,P,fig,O,u,frame.t,fx,fy,fz,rOn);
 const FG=root.CinderMeleeFigure;
 if(FG&&typeof FG.onSolid==='function')FG.onSolid(u,fig,O,inf?'infected':'man',p);
 return n;
}
function settled(fig     ){
 const st=fig&&fig.st;if(!st)return true;
 return st.quiet&&st.mode==='up'&&!st.clutch;      // a dropped object is drawn by itself (drawDrop)
}

/* ---- the looks, in the renderer's packed colours (made once a figure) --------------------------------------------- */
function paint(fig     ,K     ){
 if(fig.paint)return fig.paint;
 const CP=root.CinderPortraits,mix=CP&&CP.mixHex?CP.mixHex:(a     ,b     ,t     )=>a;
 const L=fig.look,b=fig.body,age=b.age||(L&&L.age)||28;
 let skin=L?L.skin.base:'#c99d7c',hair=L?L.hair.color:'#2b2018',jacket=L&&L.uniform?L.uniform.base:'#5b6650',
  trousers=L&&L.uniform?L.uniform.shade||jacket:'#4c5644',helmet=L&&L.uniform&&L.uniform.helmet||'#4b5340';
 if(age>M.grey)hair=mix(hair,'#b9b5ae',Math.min(1,(age-M.grey)/30));
 if(fig.infected){skin=mix(skin,'#8b9a83',.45);jacket=mix(jacket,'#3a3a34',.35);trousers=mix(trousers,'#2f2f2a',.35);}
 const c=K.col,FD=!fig.infected&&SIM&&SIM.factions&&fig.faction&&SIM.factions[fig.faction],fd=FD&&FD.dress||{};
 fig.paint={skin:c(skin),skinD:c(mix(skin,'#000000',.18)),hair:c(hair),stubble:c(mix(skin,hair,.45)),
  jacket:c(jacket),trousers:c(trousers),boot:c(fd.boot||'#2a2622'),helmet:c(helmet),vest:c(fd.vest||mix(jacket,'#2b2d27',.45)),
  rim:c(fd.rim||mix(helmet,'#ffffff',.2)),
  cap:c(mix(jacket,'#000000',.2)),wound:c('#5e0f0c'),blood:c('#7d1d16'),old:c('#3b1512'),bruise:c('#4d3446'),
  shadow:c('#00000030'),steel:c('#b9c0c6'),dark:c('#24221f'),wood:c('#8a6a44'),alu:c('#a9b0b4'),black:c('#1d1d1d'),
  olive:c('#4f553f')};
 return fig.paint;
}

/* ---- the object in his hands, at its real length and shape (melee-arms.js's phys; a plain shape where none) ------- */
function kindOf(key     ,rec     ){
 if(rec&&rec.kind)return rec.kind;
 const k=String(key||'').toLowerCase();
 return /knife|bayonet|machete|katana|sword|blade|gladius|messer/.test(k)?'blade':/axe|hatchet|halligan/.test(k)?'axe':
  /sledge|hammer/.test(k)?'hammer':/crowbar|pry/.test(k)?'pry':/rifle|butt|gun|carbine/.test(k)?'long gun':
  /spear|shovel|pole/.test(k)?'polearm':/bat|baton|club|golf/.test(k)?'club':'club';
}
function drawObject(K     ,P     ,W     ,key     ,dropped     ){
 const S2=SIM&&SIM.meleeObjects,rec=S2&&S2[key]||null,ph=rec&&rec.phys||{};
 const gx=W[0],gy=W[1],gz=W[2],tx=W[3],ty=W[4],tz=W[5];
 let ax=tx-gx,ay=ty-gy,az=tz-gz;const fwd=Math.hypot(ax,ay,az)||1e-6;ax/=fwd;ay/=fwd;az/=fwd;
 const kind=kindOf(key,rec);
 /* (Cold steel 7.392) a blade whose make is recorded is laid by its grip: his hand at the leading grip's place (phys.grip),
    its point its own length from his hand, past the striking point the battle follows. Every object was laid with its far
    end at the striking point, which drew a sword's pommel a hand behind his fist and his hand on its blade (21 cm on an
    arming sword, 7 cm on a fighting knife). */
 const made=!!(ph.shape&&K.tri&&ph.grip>=0&&(kind==='knife'||kind==='blade'||kind==='polearm'));
 const Lall=ph.L>0?ph.L:fwd+.1,behind=made?ph.grip:Math.max(.02,Math.min(.7,Lall-fwd));
 const bx=gx-ax*behind,by=gy-ay*behind,bz=gz-az*behind;
 const at=(k     )=>[bx+ax*k,by+ay*k,bz+az*k];
 /* a direction across the object, in the plane of it and the vertical: where an edge or a head points */
 let px=-az*ax,py=-az*ay,pz=1-az*az;const pl=Math.hypot(px,py,pz);if(pl<1e-3){px=1;py=0;pz=0;}else{px/=pl;py/=pl;pz/=pl;}
 if(dropped){const s=Math.sign(pz)||1;px*=s;py*=s;pz*=s;}
 const R=K.SEG_ROUND|K.SEG_SHADED,seg=(a     ,b     ,w     ,c     )=>K.seg(a[0],a[1],a[2],b[0],b[1],b[2],w,1,c,R);
 const Lt=made?ph.L:behind+fwd;
 if(isPistol(key,rec)){drawPistol(K,P,at(behind),[ax,ay,az],[px,py,pz],ph.L>0?ph.L:.2);return;}
 if(made){
  const b=bladeOf(ph),a=[ax,ay,az],e=edgeDir(W,a,[px,py,pz],dropped),root=ph.L-b.bl;
  /* a spear's head on its haft, in its socket; else the hilt */
  if(kind==='polearm'){seg(at(0),at(root),.032,P.wood);seg(at(root-.09),at(root+.012),.027,P.steel);}
  else drawHilt(K,P,b,ph,at,a,e);
  drawBlade(K,P,b,at(root),a,e,W.wet||null);
  return;
 }
 if(kind==='knife'||kind==='blade'){
  const bl=ph.edge&&ph.edge.len?ph.edge.len:ph.point&&ph.point.blade?ph.point.blade:Lt*(Lt>.5?.72:.55);
  /* a sword's blade is broad at the cross and narrows to the point (Steel 6.6: drawn as two lengths, the forte wider) */
  const hw=ph.point&&ph.point.width?ph.point.width:Lt>.5?.032:.022,start=Math.max(.04,Lt-bl),sword=Lt>.8&&!!(ph.guard&&ph.guard.cross);
  seg(at(0),at(start),.03,P.dark);
  if(sword){const mid=start+(Lt-start)*.55;seg(at(start),at(mid),Math.max(hw*1.6,.045),P.steel);seg(at(mid),at(Lt),Math.max(hw*1.1,.03),P.steel);}
  else seg(at(start),at(Lt),hw,P.steel);
  if(sword&&ph.blunt&&ph.blunt.area>=3)seg(at(0),at(.001),.055,P.steel);
  if(ph.guard&&ph.guard.cross)K.seg(...at(start).map((v,i)=>v+[px,py,pz][i]*ph.guard.cross),...at(start).map((v,i)=>v-[px,py,pz][i]*ph.guard.cross),.015,1,P.dark,R);
 }else if(kind==='axe'||kind==='hammer'){
  const hAt=ph.headAt>0?Math.min(Lt,behind+ph.headAt):Lt-.04,hd=at(hAt),big=(ph.head||1)>2.5;
  seg(at(0),at(Lt),kind==='hammer'&&big?.034:.03,P.wood);
  const fw=kind==='axe'?(big?.17:.11):big?.16:.09,bw=kind==='axe'?.04:fw*.6;
  K.seg(hd[0]-px*bw,hd[1]-py*bw,hd[2]-pz*bw,hd[0]+px*fw,hd[1]+py*fw,hd[2]+pz*fw,kind==='hammer'&&big?.07:.04,1,kind==='axe'?P.steel:P.dark,R);
  /* a staff weapon's head (Steel 6.6: the poleaxe, the halberd, the bill): a broad blade, a hammer or a beak behind, a spike on top */
  if(kind==='axe'&&Lt>1.4){K.seg(hd[0]+px*.02,hd[1]+py*.02,hd[2]+pz*.02,hd[0]+px*.16,hd[1]+py*.16,hd[2]+pz*.16,.12,1,P.steel,R);
   K.seg(hd[0]-px*.03,hd[1]-py*.03,hd[2]-pz*.03,hd[0]-px*.1,hd[1]-py*.1,hd[2]-pz*.1,.05,1,P.steel,R);
   seg(at(hAt),at(Math.min(Lt+.18,hAt+.2)),.025,P.steel);seg(at(hAt-.35),at(hAt),.036,P.steel);}
 }else if(kind==='pry'){
  seg(at(0),at(Lt),.024,P.dark);
  const e=at(Lt);K.seg(e[0],e[1],e[2],e[0]-ax*.05+px*.06,e[1]-ay*.05+py*.06,e[2]-az*.05+pz*.06,.022,1,P.dark,R);
 }else if(kind==='long gun'){
  /* (Cold steel 7.392) a fixed bayonet is part of the object's length: the rifle is drawn to its muzzle and the blade
     beyond it to the object's end (it was drawn 17 cm past that end, on a rifle drawn a bayonet's length too long), edge
     down as an M9 is fixed, its handle along the barrel under the muzzle */
  if(ph.shape&&K.tri&&/bayonet/.test(String(key))){
   const b=bladeOf(ph),mz=Lt-b.bl;
   drawLong(K,P,at(0),[ax,ay,az],mz,'rifle');
   const h0=at(mz-.12),h1=at(mz);K.seg(h0[0]-px*.03,h0[1]-py*.03,h0[2]-pz*.03,h1[0]-px*.03,h1[1]-py*.03,h1[2]-pz*.03,.024,1,P.black,R);
   drawBlade(K,P,b,at(mz),[ax,ay,az],[-px,-py,-pz],W.wet||null);
  }else{
   drawLong(K,P,at(0),[ax,ay,az],Lt,'rifle');
   if(/bayonet/.test(String(key)))seg(at(Lt),at(Lt+.17),.02,P.steel);
  }
 }else if(kind==='polearm'){
  seg(at(0),at(Lt*.82),.035,P.wood);seg(at(Lt*.82),at(Lt),/shovel/.test(String(key))?.2:.04,P.steel);
 }else{
  const alu=/alumin/.test(String(key))||ph.material&&/alumin/.test(ph.material.kind||'');
  seg(at(0),at(Lt*.45),.036,alu?P.alu:P.wood);seg(at(Lt*.45),at(Lt),.06,alu?P.alu:P.wood);
 }
}
/* ---- (Cold steel 7.392) THE BLADE AS IT IS MADE -----------------------------------------------------------------------
   A knife or a sword was drawn as a steel tube. It is drawn as its record says it is made: the battle's own numbers say
   how long it is (edge.len, point.blade), how it curves (edge.curve) and how thick its spine is (point.thick); its shape
   (melee-arms.ts phys.shape) gives the rest of it, which the battle has no need of.
   Its outline runs along it from the hilt (x = 0) to the point (x = bl), across it y toward the back (an edge's side is
   negative): its width tapers from w0 at the hilt to w1 where the point begins; a single edge's back runs straight in to
   the point over clip of the blade (a clip point), the edge rises to it in a belly over belly of the blade; two edges both
   rise so. A belly is the arc of a circle that leaves the edge's line along it: rising H over a run Lb, its radius is
   R = (Lb² + H²) / 2H, its height at d past where it starts R - sqrt(R² - d²), and it meets the point at 2·atan(H/Lb) to
   the line. A curved blade (bow: a katana's sori, a messer's) bows toward its edge along the chord from its hilt to its
   point by 4·sori·u·(1 - u), u = x / bl, so the hilt and the point stay on the battle's line of it. Its section is the
   grind it has (flat, sabre, a ridge, a diamond, a lens) at the spine's thickness, thinning toward the point (EST 40%:
   distal taper) and with the width in the point; faceted, so each grind takes the light its own way; the edge ground
   bright on a narrow bevel at its own angle (edge.angle), a fuller a groove. Steel is drawn as steel (gl-core.ts MESH_FS
   pattern 14: it mirrors what is round it, and scatters little), a black coat as a gun's finish (13). */
const BL={bev:.0025,taper:.4,steps:6,bowSteps:8,runOut:.02,sweep:.015,
 /* the finishes (gl-core.ts pattern 14): steel's share of the light given back square on, x255 (iron and steel about
    0.55, EST), and its polish, x4 (a mirror 600, a satin finish 60, the frosted steel of a hamon 32); the colours tint
    what it gives back (#b9c0c6 gives back all, a brighter one more, a fuller's shadowed groove less) */
 f0:140,gl:{polish:150,satin:15,edge:60,frost:8,ji:40},
 col:{edge:'#dde1e4',hamon:'#e6e8e8',fuller:'#9aa1a6',shinogi:'#a2a9ae',coat:'#2b2e31',wood:'#8a6a44',
  grip:{leather:'#4a3020',wood:'#6b4a2e',polymer:'#1f2122',cord:'#1b2029'},guard:'#9aa1a6',iron:'#2e2c2a',brass:'#a88a55',blood:'#5a0d0a'}};
const PK=new Map();
const pk=(K     ,h        )=>{let c=PK.get(h);if(c==null){c=K.col(h);PK.set(h,c);}return c;};
const BLW=new WeakMap();
/* the blade's numbers from its record (kept by the record: they never change) */
function bladeOf(ph     ){
 let b=BLW.get(ph);if(b)return b;
 const sh=ph.shape,ed=ph.edge||{},pt=ph.point||{};
 const rl=Math.max(ed.len||0,pt.blade||0),bl=rl>=.05?rl:sh.len>0?sh.len:.5*ph.L;
 const two=sh.edges!==1,w0=sh.w0,w1=sh.w1,drop=two?.5:Math.max(0,Math.min(1,sh.drop));
 const yt=w1*(.5-drop),He=yt+w1/2,Hb=w1/2-yt;
 const Lb=Math.max(1.2*He,Math.min(.7*bl,Math.max((sh.belly||.2)*bl,1.5*He)));
 const Lc=two?Lb:Math.max(.003,Math.min(.7*bl,(sh.clip||.1)*bl));
 const xe=bl-Lb,xc=bl-Lc,xw=Math.min(xe,xc);
 const bev=Math.min(BL.bev,.25*w1);
 b={bl,two,w0,w1,yt,He,Hb,Lb,Lc,xe,xc,xw,Re:(Lb*Lb+He*He)/(2*Math.max(He,1e-6)),Rb:(Lc*Lc+Hb*Hb)/(2*Math.max(Hb,1e-6)),
  sag:sh.bow?ed.curve||0:0,th:pt.thick>0?pt.thick:.004,bev,tb:bev*Math.tan((ed.angle>0?ed.angle:30)*Math.PI/360),sh,xs:null,FK:null,M:0};
 /* the stations along it: the hilt, where the point begins, the fuller's ends and their run-outs, along a bow, and
    through the point (closer toward it, where the arcs turn fastest) */
 const xs=[0,xw,xe,xc,bl];
 if(sh.fuller){const f0=sh.fuller[0]*bl,f1=sh.fuller[1]*bl;xs.push(f0,Math.min(f1,f0+BL.runOut),Math.max(f0,f1-BL.runOut),f1);}
 if(b.sag>0)for(let i=1;i<BL.bowSteps;i++)xs.push(bl*i/BL.bowSteps);
 for(let i=1;i<BL.steps;i++)xs.push(xw+(bl-xw)*(1-(1-i/BL.steps)**1.6));
 b.xs=[...new Set(xs.filter(x=>x>=0&&x<=bl).map(x=>+x.toFixed(5)))].sort((p,q)=>p-q);
 const R=ringAt(b,-w0/2,w0/2,b.th,0,RY,RZ);b.M=R.n;b.FK=R.k.slice();
 BLW.set(ph,b);return b;
}
const half=(b     ,x        )=>(b.w0+(b.w1-b.w0)*Math.min(1,Math.max(0,x/Math.max(b.xw,1e-6))))/2;
/* its edge across it at x, and its back (a second edge's line where it has two) */
function edgeY(b     ,x        ){
 if(x<=b.xe)return-half(b,x);
 const d=Math.min(x-b.xe,b.Lb);return-b.w1/2+b.Re-Math.sqrt(Math.max(0,b.Re*b.Re-d*d));
}
function backY(b     ,x        ){
 if(x<=b.xc)return half(b,x);
 const d=Math.min(x-b.xc,b.Lc);
 if(b.two)return b.w1/2-(b.Rb-Math.sqrt(Math.max(0,b.Rb*b.Rb-d*d)));
 return b.w1/2+(b.yt-b.w1/2)*d/b.Lc;
}
/* how deep its fuller is cut at x (0 to 1, run out at its ends) */
function fullerAt(b     ,x        ){
 const f=b.sh.fuller;if(!f)return 0;
 const f0=f[0]*b.bl,f1=f[1]*b.bl,r=BL.runOut;
 return x<=f0||x>=f1?0:Math.min(1,(x-f0)/r,(f1-x)/r);
}
const RY          =[],RZ          =[],RK          =[],PL          =[];
/* Its section at a station, a ring of corners round it (into ry, rz; how many, and each face's kind: 0 a flat, 1 the
   ground edge, 2 the spine, 3 the fuller, 4 a hamon's hardened edge, 5 a katana's shinogi-ji). ye the edge, yb the back
   (or the second edge), t the spine's thickness here, f the fuller's depth here. The side toward +z is laid out from
   the edge to the back (each corner with the kind of the face that ends at it) and mirrored. */
function ringAt(b     ,ye        ,yb        ,t        ,f        ,ry          ,rz          ){
 const sh=b.sh,s=sh.section,W=Math.max(yb-ye,1e-7),h=t/2,bev=Math.min(b.bev,.3*W),tb=Math.min(b.tb,h*.8),edge=sh.edges>0?1:0;
 PL.length=0;const P=(y        ,z        ,k        )=>{PL.push(y,z,k);};
 const ful=!!sh.fuller,fw=.13*W,dep=.28*t*f;
 if(s==='lens'){for(const q of [.12,.3,.5,.7,.88])P(ye+q*W,h*Math.sqrt(Math.max(0,1-(2*q-1)**2)),0);P(yb,0,0);}
 else if(s==='diamond'||b.two&&s!=='flat'){
  const ym=(ye+yb)/2,zd=(y        )=>tb+(h-tb)*Math.max(0,1-Math.abs(y-ym)/Math.max(W/2-bev,1e-7));
  P(ye+bev,tb,edge);
  if(ful){P(ym-fw,zd(ym-fw),0);P(ym,h-dep,3);P(ym+fw,zd(ym+fw),3);}else P(ym,h,0);
  P(yb-bev,tb,0);P(yb,0,edge);
 }else if(b.two){P(ye+bev,tb,1);P(ye+.3*W,h,0);P(yb-.3*W,h,0);P(yb-bev,tb,0);P(yb,0,1);}
 else if(s==='ridge'){
  const yr=yb-.32*W,zr=(y        )=>tb+(h-tb)*(y-ye-bev)/Math.max(yr-ye-bev,1e-7),yh=ye+.35*(yr-ye);
  P(ye+bev,tb,1);P(yh,zr(yh),4);P(yr,h,0);P(yb-.08*W,.68*h,5);P(yb,0,2);
 }else{
  /* flat or sabre: the grind from the edge's bevel to the spine, or to the sabre's grind line and flat above it */
  const sab=s==='sabre',yg=sab?ye+.5*W:yb,zg=sab?.94*h:h,zf=(y        )=>y>=yg?h:tb+(zg-tb)*(y-ye-bev)/Math.max(yg-ye-bev,1e-7);
  P(ye+bev,tb,1);
  if(sab)P(yg,zg,0);
  if(ful){const yf=yb-.3*W;P(yf-fw,zf(yf-fw),0);P(yf,zf(yf)-dep,3);P(yf+fw,zf(yf+fw),3);}
  P(yb,h,0);
 }
 const m=PL.length/3,roof=PL[(m-1)*3+1]===0;
 ry.length=0;rz.length=0;RK.length=0;
 ry.push(ye);rz.push(0);
 for(let j=0;j<m;j++){ry.push(PL[j*3]);rz.push(PL[j*3+1]);RK.push(PL[j*3+2]);}
 if(!roof){ry.push(PL[(m-1)*3]);rz.push(-PL[(m-1)*3+1]);RK.push(2);}
 for(let j=m-2;j>=0;j--){ry.push(PL[j*3]);rz.push(-PL[j*3+1]);RK.push(PL[(j+1)*3+2]);}
 RK.push(PL[2]);
 return{n:ry.length,k:RK};
}
/* what each face is drawn in: [colour, material] by the blade's finish and the face's kind; where it went into a body,
   the blood on it (wet: glossy, not metal) */
function finishOf(K     ,P     ,b     ,k        ){
 const fin=b.sh.finish,C=BL.col,G=BL.gl,st=(c     ,g        )=>[c,K.mat(8,BL.f0,g,14)];
 if(fin==='wood')return[pk(K,C.wood),K.mat(8,0,0,12)];
 if(k===1)return st(pk(K,C.edge),fin==='polish'?G.polish:G.edge);
 if(fin==='coat')return[pk(K,C.coat),K.mat(8,0,0,13)];
 if(k===3)return st(pk(K,C.fuller),G.satin);
 if(k===4)return st(pk(K,C.hamon),G.frost);
 if(k===5)return st(pk(K,C.shinogi),G.polish);
 return st(P.steel,fin==='polish'?G.polish:fin==='hamon'?G.ji:G.satin);
}
/* The blade from its root R0 (where it leaves the hilt) along a, its edge toward e (square to a). wet: the band of it that
   went into a body, measured from its point (from, len: a point's from 0, an edge's about where it struck), and how fresh
   the blood on it is (0..1), or null. */
const BP          =[];
function drawBlade(K     ,P     ,b     ,R0     ,a     ,e     ,wet     ){
 const nx=a[1]*e[2]-a[2]*e[1],ny=a[2]*e[0]-a[0]*e[2],nz=a[0]*e[1]-a[1]*e[0];
 let xs=b.xs;
 const w0=wet?Math.max(0,wet.from||0):0,w1=wet?Math.min(b.bl,wet.len):0;
 for(const d of wet&&w1-w0>.002?[w0,w1]:[])if(d>.002&&d<b.bl){const xw=b.bl-d;if(!xs.includes(xw))xs=xs.concat([xw]).sort((p        ,q        )=>p-q);}
 const ns=xs.length,M=b.M;BP.length=ns*M*3;
 for(let i=0;i<ns;i++){
  const x=xs[i],u=x/b.bl,yc=-b.sag*4*u*(1-u),ye=edgeY(b,x),yb=backY(b,x);
  const t=b.th*(1-BL.taper*u)*Math.min(1,(yb-ye)/Math.max(b.w1,1e-6));
  ringAt(b,ye,yb,t,fullerAt(b,x),RY,RZ);
  for(let k=0;k<M;k++){const y=RY[k]+yc,z=RZ[k],o=(i*M+k)*3;
   BP[o]=R0[0]+a[0]*x-e[0]*y+nx*z;BP[o+1]=R0[1]+a[1]*x-e[1]*y+ny*z;BP[o+2]=R0[2]+a[2]*x-e[2]*y+nz*z;}
 }
 const pt=(i        ,k        )=>{const o=(i*M+k)*3;return[BP[o],BP[o+1],BP[o+2]];};
 const FK=b.FK,cache       =[];
 const blood=wet&&wet.k>0?K.shade(pk(K,BL.col.blood),.75+.25*wet.k):0,bm=wet?K.mat(8,0,0,10):0;
 let n=0;
 for(let i=0;i<ns-1;i++){
  const red=!!(wet&&wet.k>0&&w1-w0>.002&&xs[i]>=b.bl-w1-1e-6&&xs[i+1]<=b.bl-w0+1e-6);
  for(let k=0;k<M;k++){
   const k2=(k+1)%M,f=cache[FK[k]]||(cache[FK[k]]=finishOf(K,P,b,FK[k]));
   K.quad(pt(i,k),pt(i,k2),pt(i+1,k2),pt(i+1,k),red?blood:f[0],red?bm:f[1]);n+=2;
  }
 }
 return n;
}
/* The hilt as the record has it (guard.hilt; its grip's material in the shape): a pommel, the grip, and a cross, a tsuba
   (with its habaki, the collar that seats the blade), a rondel's discs, or a knife's bolster. at(s) is the point s from its
   butt; root where the blade begins. */
function drawHilt(K     ,P     ,b     ,ph     ,at     ,a     ,e     ){
 const R=K.SEG_ROUND|K.SEG_SHADED,C=BL.col,root=ph.L-b.bl,g=ph.guard||{},hilt=g.hilt||'none',long=ph.L>.6;
 const seg=(p     ,q     ,w        ,c     )=>K.seg(p[0],p[1],p[2],q[0],q[1],q[2],w,1,c,R);
 const gc=pk(K,(C.grip       )[b.sh.grip]||C.grip.leather),steel=P.steel,n=[a[1]*e[2]-a[2]*e[1],a[2]*e[0]-a[0]*e[2],a[0]*e[1]-a[1]*e[0]];
 /* a disc square to the blade at s: radius r across the edge's way, rr across the flat, th thick */
 const disc=(s        ,r        ,rr        ,th        ,c     )=>{
  const m=14,p0=at(s-th/2),p1=at(s+th/2),ring=(o     ,i        )=>{const q=2*Math.PI*i/m,cq=Math.cos(q)*r,sq=Math.sin(q)*rr;
   return[o[0]+e[0]*cq+n[0]*sq,o[1]+e[1]*cq+n[1]*sq,o[2]+e[2]*cq+n[2]*sq];};
  for(let i=0;i<m;i++){const a0=ring(p0,i),a1=ring(p0,i+1),b0=ring(p1,i),b1=ring(p1,i+1);
   K.tri(p0,a0,a1,c,0);K.tri(p1,b1,b0,c,0);K.quad(a0,b0,b1,a1,c,0);}
 };
 let s0=0;
 if(hilt==='tsuba'){seg(at(0),at(.03),.034,pk(K,C.iron));s0=.03;}
 else if(hilt==='rondel'){disc(.012,.027,.027,.016,pk(K,C.wood));s0=.02;}
 else if(long){seg(at(.012),at(.026),.046,steel);s0=.03;}
 else if(g.cross){seg(at(0),at(.012),.026,steel);s0=.012;}
 const gEnd=root-(hilt==='tsuba'?.005:hilt==='cross'?(long?.012:.008):hilt==='rondel'?.008:.0);
 seg(at(s0),at(gEnd),hilt==='tsuba'?.031:long?.03:.027,gc);
 if(hilt==='tsuba'){disc(root-.0025,.039,.036,.005,pk(K,C.iron));seg(at(root),at(root+.03),.032,pk(K,C.brass));}
 else if(hilt==='rondel')disc(root-.004,.03,.03,.008,pk(K,C.wood));
 else if(hilt==='cross'&&g.cross>0){const c=at(root-(long?.006:.004)),w=g.cross;
  K.seg(c[0]-e[0]*w,c[1]-e[1]*w,c[2]-e[2]*w,c[0]+e[0]*w,c[1]+e[1]*w,c[2]+e[2]*w,long?.013:.009,1,pk(K,C.guard),R);}
 else seg(at(root-.012),at(root),.022,steel);
}
/* The edge's way: as the pose has it (W[6..8]); lying dropped, its flat on the ground; else down, across the blade */
function edgeDir(W     ,a     ,p     ,dropped     ){
 if(dropped){const ex=-a[1],ey=a[0],el=Math.hypot(ex,ey);return el>1e-4?[ex/el,ey/el,0]:[1,0,0];}
 if(W.length>=9&&(W[6]||W[7]||W[8]))return[W[6],W[7],W[8]];
 return[-p[0],-p[1],-p[2]];
}
/* (Cold steel 7.392) Which way his blade's edge faces, in his frame (st.obE, as st.ob0 and st.ob1 are). It leads a cut: while
   he swings or cuts it faces the way the blade sweeps (its tip's path between the last two steps, square to the blade);
   otherwise it stays as his hand holds it, kept square to the blade as the blade turns. A blade not yet swung has its
   edge down (a knife held to thrust, a sword hanging). */
function edgeOn(st     ,c     ){
 const d1=st.ob1,d0=st.ob0;if(!d1)return;
 const l1=Math.hypot(d1[0],d1[1],d1[2])||1e-9,ux=d1[0]/l1,uy=d1[1]/l1,uz=d1[2]/l1;
 let ex=0,ey=0,ez=-1;if(st.obE){ex=st.obE[0];ey=st.obE[1];ez=st.obE[2];}
 if(c&&(c.tech==='swing'||c.tech==='cut')&&(c.phase==='strike'||c.phase==='contact')&&d0&&d0!==d1){
  const mx=d1[0]-d0[0],my=d1[1]-d0[1],mz=d1[2]-d0[2],m=mx*ux+my*uy+mz*uz,sx=mx-ux*m,sy=my-uy*m,sz=mz-uz*m,sl=Math.hypot(sx,sy,sz);
  if(sl>BL.sweep){ex=sx/sl;ey=sy/sl;ez=sz/sl;}
 }
 const k=ex*ux+ey*uy+ez*uz;ex-=ux*k;ey-=uy*k;ez-=uz*k;let el=Math.hypot(ex,ey,ez);
 if(el<1e-3){ex=-uy;ey=ux;ez=0;el=Math.hypot(ex,ey)||1;if(el<1e-3){ex=1;ey=0;el=1;}}
 const E=st.obE||(st.obE=[0,0,0]);E[0]=ex/el;E[1]=ey/el;E[2]=ez/el;
}
/* the edge's way from his frame into the world (cs, sn his facing's), square to the blade as drawn */
function edgeW(W     ,E     ,cs        ,sn        ){
 if(W.length<9)return;
 if(!E){W[6]=W[7]=W[8]=0;return;}
 let ex=E[0]*cs+E[1]*sn,ey=E[0]*sn-E[1]*cs,ez=E[2];
 const ax=W[3]-W[0],ay=W[4]-W[1],az=W[5]-W[2],al2=ax*ax+ay*ay+az*az||1e-12,k=(ex*ax+ey*ay+ez*az)/al2;
 ex-=ax*k;ey-=ay*k;ez-=az*k;const el=Math.hypot(ex,ey,ez);
 if(el<1e-6){W[6]=W[7]=W[8]=0;return;}
 W[6]=ex/el;W[7]=ey/el;W[8]=ez/el;
}
const isPistol=(key     ,rec     )=>/pistol|handgun|revolver/i.test(String(key||''))||!!(rec&&/pistol|revolver/i.test(rec.name||''));
/* A pistol: the slide forward of the hand along the bore, the grip down from it (g the hand's place, a the bore, p up). */
function drawPistol(K     ,P     ,g     ,a     ,p     ,L     ){
 const R=K.SEG_ROUND|K.SEG_SHADED,up=.035;
 const bx=g[0]+p[0]*up,by=g[1]+p[1]*up,bz=g[2]+p[2]*up;
 K.seg(bx-a[0]*.03,by-a[1]*.03,bz-a[2]*.03,bx+a[0]*(L-.03),by+a[1]*(L-.03),bz+a[2]*(L-.03),.03,1,P.black,R);
 K.seg(bx,by,bz,g[0]-p[0]*.06-a[0]*.015,g[1]-p[1]*.06-a[1]*.015,g[2]-p[2]*.06-a[2]*.015,.028,1,P.dark,R);
}
/* A long gun along its line, butt to muzzle: the stock, the receiver, the barrel; a launcher a tube (ragdoll.js's gun
   table gives its length and class). */
function drawLong(K     ,P     ,b     ,d     ,L     ,cls     ){
 const R=K.SEG_ROUND|K.SEG_SHADED,at=(k     )=>[b[0]+d[0]*k,b[1]+d[1]*k,b[2]+d[2]*k],seg=(q     ,r     ,w     ,c     )=>K.seg(q[0],q[1],q[2],r[0],r[1],r[2],w,1,c,R);
 if(cls==='tube'){seg(at(0),at(L),.09,P.olive);return 1;}
 const mg=cls==='mg';
 /* the stock, the receiver, the handguard, the barrel; the magazine under the receiver, square to the bore and down
    the way the gun is turned (EST proportions of an M4's: a magazine about 0.18 m, the handguard to two thirds along) */
 seg(at(0),at(L*.28),mg?.065:.055,P.dark);seg(at(L*.28),at(L*.45),mg?.065:.058,P.black);
 seg(at(L*.45),at(L*.7),mg?.055:.045,P.black);seg(at(L*.7),at(L),mg?.03:.02,P.black);
 const vz=1-d[2]*d[2],dn=vz>1e-4?norm3(d[2]*d[0],d[2]*d[1],-vz):[0,0,-1],m=at(L*.38),ml=mg?.1:.17;
 K.seg(m[0],m[1],m[2],m[0]+dn[0]*ml+d[0]*.03,m[1]+dn[1]*ml+d[1]*.03,m[2]+dn[2]*ml+d[2]*.03,mg?.09:.035,1,P.dark,R);
 return 5;
}

/* ---- what he carries that is not in his hands: drawn where it is carried, as today's figure draws it (gl-world.js
        kitOnHim) -------------------------------------------------------------------------------------------------------- */
/* His long gun and his pistol, from the battle's slots (combat-options.js: the active weapon, u.primaryWeapon while the
   pistol is out, u.sidearm while it is not) and ragdoll.js's gun table. What is in his hands is u.cqc.obj; everything
   else he carries is on its sling or in its holster. A person of the town carries nothing drawn: a concealed pistol is
   concealed (civ-arms.js), and nothing is guessed onto him. */
function kitOf(u     ){
 /* a man the battle says has no firearm (the duel yard's fighters: the yard's arm set leaves the rifle's name on him,
    emptied) carries none: the integrator's join at 6.4 */
 if(!u||u.zombie||u.isRow||u.civilian||u.noFirearm||u.routine&&u.routine.unarmed)return null;
 const R=root.CinderRagdoll;if(!R||!R.gunOf)return null;
 const sec=u.activeSlot==='secondary',cur={weapon:u.weapon,weaponId:u.weaponId};
 const a=sec?u.primaryWeapon:cur,p=sec?cur:u.sidearm;
 const gun=(w     )=>w&&w.weapon?R.gunOf(w.weapon,w.weaponId):null,ga=gun(a);
 let long     =null,pis=null;
 if(ga&&ga.cls==='pistol')pis={w:a,g:ga};else{if(ga)long={w:a,g:ga};const gp=gun(p);if(gp&&gp.cls==='pistol')pis={w:p,g:gp};}
 /* Hands 6.7.2 (hands.js): where the battle says the long gun is (hanging in front on its sling once he has let it go);
    put down for another (Kit 6.7.3, kit.js), it is on the ground and not on him */
 const HS=SIM&&SIM.handlingPoseModel&&SIM.handlingPoseModel.on&&SIM.handsHeld?SIM.handsHeld(u):null;
 if(long&&HS&&HS.long==='none')long=null;
 if(!long&&!pis)return null;
 if(long)long.at=HS?HS.long:null;
 return{long,pis,police:!!u.police};
}
/* The holster: on the belt at his right hip (a police duty belt), or a drop-leg on his right thigh (the army's, and
   today's figure's). Its retention devices are drawn from the holster the simulation has him carry (S.holsters[key],
   melee-arms.js: Level II a hood over the back of the pistol, Level III the hood and a lock), never guessed: with no key,
   a plain holster. The pistol's grip stands out of its mouth, canted back. (Dressed) On his clothed thigh and hip, not in
   them: out from the bone by his trouser leg's radius there (w, dressedOf) and half the holster's own thickness (HOLW);
   with no dressed widths, as before. */
const HOLW=.055;
function holsterSite(O     ,kit     ,key     ,F     ,w      ){
 const H=key&&SIM&&SIM.holsters&&SIM.holsters[key]||null,lvl=H&&H.level||0;
 const leg=key?/army|leg|drop/i.test(key+' '+(H&&H.name||'')):!(kit&&kit.police);
 const o=(i     )=>[O[i*3],O[i*3+1],O[i*3+2]];
 const rh=o(J.rHip),lh=o(J.lHip),pe=o(J.pelvis),ch=o(J.chest),kn=o(J.rKn);
 const sd=norm3(rh[0]-lh[0],rh[1]-lh[1],rh[2]-lh[2]),up=norm3(ch[0]-pe[0],ch[1]-pe[1],ch[2]-pe[2]);
 let mouth,axis;
 if(leg){const k=.22,out=w?(w.thigh[0]+(w.thigh[1]-w.thigh[0])*k+HOLW)/2:.075;
  mouth=[rh[0]+(kn[0]-rh[0])*k+sd[0]*out,rh[1]+(kn[1]-rh[1])*k+sd[1]*out,rh[2]+(kn[2]-rh[2])*k+sd[2]*out];
  axis=norm3(kn[0]-rh[0],kn[1]-rh[1],kn[2]-rh[2]);}
 else{const out=w?(Math.max(w.thigh[0],w.hips)+HOLW)/2:.07;
  mouth=[rh[0]+sd[0]*out+up[0]*.06,rh[1]+sd[1]*out+up[1]*.06,rh[2]+sd[2]*out+up[2]*.06];axis=[-up[0],-up[1],-up[2]];}
 const top=[mouth[0]-axis[0]*.1-F[0]*.025,mouth[1]-axis[1]*.1-F[1]*.025,mouth[2]-axis[2]*.1-F[2]*.025];
 return{mouth,axis,top,sd,lvl,leg};
}
/* his front and his up, from the drawn joints */
function frameOf(O     ){
 const o=(i     )=>i*3;
 const ax=O[o(J.lSh)]-O[o(J.rSh)],ay=O[o(J.lSh)+1]-O[o(J.rSh)+1],az=O[o(J.lSh)+2]-O[o(J.rSh)+2];
 const ux=O[o(J.neck)]-O[o(J.pelvis)],uy=O[o(J.neck)+1]-O[o(J.pelvis)+1],uz=O[o(J.neck)+2]-O[o(J.pelvis)+2];
 return{F:norm3(ay*uz-az*uy,az*ux-ax*uz,ax*uy-ay*ux),V:norm3(ux,uy,uz),Lf:norm3(ax,ay,az)};
}
/* (Dressed) his pouches, knife, aid kit and the rest flagged as the map's figure flags the same items (gl-world.js KIT_PUT: a
   man's cloth, 8), so they are lit by the same sun as the jacket they hang on; no gun is drawn through it here (gun: null) */
let KIT_J     =null;const KIT_COL     ={},KIT_PUT={K:null,KD:null,seg(           a     ,b     ,w     ,c     ){const K     =this.K;K.seg(a[0],a[1],a[2],b[0],b[1],b[2],w,1,KIT_COL[c]||(KIT_COL[c]=K.col(this.KD .PAL[c]||'#333')),K.SEG_ROUND|K.SEG_SHADED|(K.SEG_CLOTH|0));},gun:null};
function kitItems(K     ,O     ,u     ,KD     ){
 if(!u||u.zombie||u.isRow)return 0;
 KIT_PUT.K=K;KIT_PUT.KD=KD;
 return KD.drawMan(u,O,KIT_J||(KIT_J=KD.jointsMF(J)),KIT_PUT,{from:'melee'});
}
function drawKit(K     ,P     ,fig     ,O     ,u     ,st     ){
 /* Kit 6.7.3 (kit-draw.js, S.kitPoseModel): the rest of what he carries, on this figure's own joints: a soldier's pouches,
    grenades, knife and aid kit; the Hold's man's scabbard at his left hip and his dagger's sheath at his right */
 const KD=root.CinderKitDraw&&root.CinderKitDraw.on()?root.CinderKitDraw:null,n0=KD&&!fig.infected?kitItems(K,O,u,KD):0;
 const kit     =kitOf(u);if(!kit)return n0;
 const R=K.SEG_ROUND|K.SEG_SHADED,S2=SIM&&SIM.meleeObjects,inRec=st.objKey&&S2?S2[st.objKey]:null;
 const inHand=st.objKey?(isPistol(st.objKey,inRec)?'pistol':kindOf(st.objKey,inRec)):null,H=st.held;
 const {F,V,Lf}=frameOf(O);let n=n0;
 /* the long gun on its sling across his back, as today's figure slings it, unless it is in his hands or grabbed */
 if(kit.long&&kit.long.at==='hang'&&inHand!=='long gun'&&!(H&&!H.pistol)){
  /* on its two-point sling in front, muzzle down and to his left, the grip at his belly */
  const g=kit.long.g,c=[O[J.chest*3],O[J.chest*3+1],O[J.chest*3+2]];
  const d=norm3(F[0]*.25+Lf[0]*.35-V[0]*.9,F[1]*.25+Lf[1]*.35-V[1]*.9,F[2]*.25+Lf[2]*.35-V[2]*.9),gr=g.grip||.22;
  const h=[c[0]+F[0]*.16-Lf[0]*.04-V[0]*.38,c[1]+F[1]*.16-Lf[1]*.04-V[1]*.38,c[2]+F[2]*.16-Lf[2]*.04-V[2]*.38];
  n+=drawLong(K,P,[h[0]-d[0]*gr,h[1]-d[1]*gr,h[2]-d[2]*gr],d,g.len,g.cls);
 }else if(kit.long&&inHand!=='long gun'&&!(H&&!H.pistol)){
  const g=kit.long.g,c=[O[J.chest*3],O[J.chest*3+1],O[J.chest*3+2]];
  const b=[c[0]-F[0]*.17+Lf[0]*.15+V[0]*.08,c[1]-F[1]*.17+Lf[1]*.15+V[1]*.08,c[2]-F[2]*.17+Lf[2]*.15+V[2]*.08];
  const m=[c[0]-F[0]*.2-Lf[0]*.14-V[0]*(g.len*.82-.08),c[1]-F[1]*.2-Lf[1]*.14-V[1]*(g.len*.82-.08),c[2]-F[2]*.2-Lf[2]*.14-V[2]*(g.len*.82-.08)];
  const d=norm3(m[0]-b[0],m[1]-b[1],m[2]-b[2]);
  n+=drawLong(K,P,b,d,g.len,g.cls);
 }
 /* the holster, with the pistol in it unless it is out (in his hand, or pulled from it) */
 if(kit.pis&&u.posture!=='prone'){
  const key=H&&H.holster||u.holster||kit.pis.w&&kit.pis.w.holster||(SIM&&SIM.holsterOf?SIM.holsterOf(u):null)||null,hs=holsterSite(O,kit,key,F,fig.dressed);
  const inIt=inHand!=='pistol'&&!(H&&H.pistol&&!H.holstered),hl=Math.max(.13,Math.min(.26,(kit.pis.g.len||.2)*.95));
  const e=[hs.mouth[0]+hs.axis[0]*hl,hs.mouth[1]+hs.axis[1]*hl,hs.mouth[2]+hs.axis[2]*hl];
  K.seg(hs.mouth[0],hs.mouth[1],hs.mouth[2],e[0],e[1],e[2],HOLW,1,P.black,R);n++;
  if(hs.leg){const q=[hs.mouth[0]+hs.axis[0]*hl*.6,hs.mouth[1]+hs.axis[1]*hl*.6,hs.mouth[2]+hs.axis[2]*hl*.6];
   K.seg(q[0]-hs.sd[0]*.08,q[1]-hs.sd[1]*.08,q[2]-hs.sd[2]*.08,q[0]+hs.sd[0]*.01,q[1]+hs.sd[1]*.01,q[2]+hs.sd[2]*.01,.02,1,P.black,R);n++;}
  if(inIt){
   K.seg(hs.mouth[0],hs.mouth[1],hs.mouth[2],hs.top[0],hs.top[1],hs.top[2],.03,1,P.dark,R);n++;
   /* Level II and III: the hood over the back of the pistol; Level III: the lock at the mouth (drawn closed: the
      simulation opens them, and a drawn pistol is out) */
   if(hs.lvl>=2){K.seg(hs.top[0]-F[0]*.03,hs.top[1]-F[1]*.03,hs.top[2]-F[2]*.03,hs.top[0]+F[0]*.03,hs.top[1]+F[1]*.03,hs.top[2]+F[2]*.03,.024,1,P.black,R);n++;}
   if(hs.lvl>=3){K.disc(hs.mouth[0]+F[0]*.03,hs.mouth[1]+F[1]*.03,hs.mouth[2]+F[2]*.03,.012,1,P.steel,1,K.DISC_SHADED);n++;}
  }
 }
 return n;
}

/* ---- weapon retention: the grabbed weapon as an object between two bodies (MELEE-M1A-REVISED.md, "Added 2026-10-18";
        grapple.js's held record and grips, C's) ----------------------------------------------------------------------
   The simulation says where the weapon points (held.muzzle) and where each hand is on it (held.at[grip id], metres from
   the butt); the drawing puts the weapon on that line from the hand that has it (the one it now belongs to, else its
   owner's own hand on it, else the sling at his chest, else the first hand on it) and every other hand on it where the
   simulation says it holds, by each arm's own reach: an untrained man hauling back at the muzzle, an officer's hand
   clamped over his own holster, the infected's fist round a barrel. A slung weapon shows its sling running to his
   shoulder, which is why it can only be turned. A snatch at a holstered pistol is a hand on the grip in the holster.
   who(id) -> {u, f (his figure), O (his drawn joints)} for a man drawn whole this picture, else null: a hand not drawn
   whole is not pinned, and a weapon whose owner is not drawn whole is today's figure's to draw. Writes only the
   figures' joints for this picture and the owner's figure's memory (st.held); never the simulation. */
function pinHand(h     ,w     ,p     ){
 const s=h.f.s,sh=w===J.rWr?J.rSh:J.lSh,el=w===J.rWr?J.rEl:J.lEl;
 solve2(h.O,sh,el,w,p[0],p[1],p[2],s.upperArm,s.forearm,0,0,-1);
}
function retain(held     ,grips     ,who     ){
 if(!held)return null;
 const own=who(held.owner);if(!own)return null;
 const ost=ensureState(own.f),kit     =kitOf(own.u)||{};
 const key=String(held.weapon||''),rec=SIM&&SIM.meleeObjects&&SIM.meleeObjects[key]||null;
 const pistol=held.holster!=null||isPistol(key,rec);
 const longKey=!pistol&&(rec&&rec.kind==='long gun'||/rifle|butt|bayonet|carbine|shotgun|gun/i.test(key));
 const g=pistol?kit.pis&&kit.pis.g:longKey?kit.long&&kit.long.g:null;
 const L=g&&g.len||(rec&&rec.phys&&rec.phys.L>0?rec.phys.L:pistol?.2:longKey?.9:.5);
 const {F,V}=frameOf(own.O);
 const mine=(grips||[]).filter((q     )=>q&&q.weapon!=null&&q.weapon===held.id);
 const atOf=(q     )=>{const a=held.at&&held.at[q.id];return a!=null?Math.max(0,Math.min(L,+a)):pistol?.04:L*.3;};
 const out     ={key,pistol,longKey,holstered:held.holster!=null,holster:held.holster||null,L,cls:g?g.cls:longKey?'rifle':null,
  B:[0,0,0],d:[0,0,0],sling:null,owner:own,hands:0};
 if(out.holstered){
  /* (Dressed) the holster where his figure draws it: on his clothed thigh (his widths from his last picture, else asked now) */
  const hs=holsterSite(own.O,kit,held.holster,F,own.f.dressed||dressedOf(own.f,own.u,null));
  out.B=hs.top;out.d=[-hs.axis[0],-hs.axis[1],-hs.axis[2]];
  for(const q of mine){const h=who(q.holder);if(h){pinHand(h,J.rWr,hs.top);out.hands++;}}
  ost.held=out;return out;
 }
 let d=held.muzzle?norm3(+held.muzzle.x||0,+held.muzzle.y||0,+held.muzzle.z||0):F;
 if(!held.muzzle||!(held.muzzle.x||held.muzzle.y||held.muzzle.z))d=F;
 const wr=(h     ,j     )=>[h.O[j*3],h.O[j*3+1],h.O[j*3+2]];
 const cust=held.custody!=null&&held.custody!==held.owner?mine.find((q     )=>q.holder===held.custody&&who(q.holder)):null;
 const ownG=mine.find((q     )=>q.holder===held.owner)||null,first=mine.find((q     )=>who(q.holder))||null;
 let A,a;
 /* His own hands on it: where body.js puts his hand while it plans one (a grab, a frame, a pull), else held in to the
    front of his body below the chest, where anyone hangs on to a thing being pulled from him and where retention is
    taught to hold it (EST: 0.28 m in front of the chest, 0.1 m below it, a hand's breadth to his strong side) */
 const planned=(u     )=>!!(u.cqc&&u.cqc.tech&&u.cqc.phase!=='hold');
 if(cust){A=wr(who(cust.holder),J.rWr);a=atOf(cust);}
 else if(ownG&&planned(own.u)){A=wr(own,J.rWr);a=atOf(ownG);}
 else if(ownG){const c=wr(own,J.chest),{Lf}=frameOf(own.O);
  A=[c[0]+F[0]*.28-V[0]*.1-Lf[0]*.08,c[1]+F[1]*.28-V[1]*.1-Lf[1]*.08,c[2]+F[2]*.28-V[2]*.1-Lf[2]*.08];a=atOf(ownG);}
 else if(held.sling){const c=wr(own,J.chest);A=[c[0]+F[0]*.2-V[0]*.12,c[1]+F[1]*.2-V[1]*.12,c[2]+F[2]*.2-V[2]*.12];a=.1;}
 else if(first){A=wr(who(first.holder),J.rWr);a=atOf(first);}
 else{A=wr(own,J.rWr);a=L*.3;}
 const B=[A[0]-d[0]*a,A[1]-d[1]*a,A[2]-d[2]*a],on=(k     )=>[B[0]+d[0]*k,B[1]+d[1]*k,B[2]+d[2]*k];
 out.B=B;out.d=d;
 /* each hand where it holds; a man holding with both has his other hand a forearm's breadth along it, toward the middle
    (EST 0.2 m: a rifle's wrist and handguard, two fists on a barrel) */
 for(const q of mine){
  const h=who(q.holder);if(!h)continue;
  const s=atOf(q);pinHand(h,J.rWr,on(s));out.hands++;
  if(q.hands===2||q.by==='hands'){pinHand(h,J.lWr,on(Math.max(0,Math.min(L,s+(s<L/2?.22:-.2)))));out.hands++;}
 }
 /* the sling from its two swivels over his shoulder (EST: the rear at the butt, the front two thirds along) */
 if(held.sling){const sh=wr(own,J.lSh);out.sling=[on(Math.min(.1,L*.1)),on(Math.min(L*.62,L-.1)),sh];}
 ost.held=out;return out;
}
/* An object in his hands, drawn from his hand (grip) to its striking point (tip), both in the world, as the figure draws it:
   for the man's own eyes (M1b, gl-world.js drawPovMelee), where his figure is not drawn. */
function drawObjectAt(K     ,key     ,grip     ,tip     ,edge      ){
 if(!K||!key)return 0;
 const c=K.col,P={steel:c('#b9c0c6'),dark:c('#24221f'),wood:c('#8a6a44'),alu:c('#a9b0b4'),black:c('#1d1d1d'),olive:c('#4f553f'),shadow:c('#00000030')};
 /* (Cold steel 7.392) and which way its edge faces, where the caller knows (world, square to it) */
 const W=new Float32Array([grip[0],grip[1],grip[2],tip[0],tip[1],tip[2],edge?edge[0]:0,edge?edge[1]:0,edge?edge[2]:0]);
 drawObject(K,P,W,key,false);
 return 2;
}
function drawHeld(K     ,rec     ){
 if(!rec||rec.holstered||!K)return 0;
 const fig=rec.owner.f,P=paint(fig,K),R=K.SEG_ROUND|K.SEG_SHADED,b=rec.B,d=rec.d;
 let n=0;
 if(rec.pistol){
  const vz=1-d[2]*d[2],p=vz>1e-4?norm3(-d[2]*d[0],-d[2]*d[1],vz):[1,0,0];
  drawPistol(K,P,[b[0]+d[0]*.04,b[1]+d[1]*.04,b[2]+d[2]*.04],d,p,rec.L);n+=2;
 }else if(rec.longKey){n+=drawLong(K,P,b,d,rec.L,rec.cls);}
 else{
  /* (Cold steel 7.392) from its butt b: the first point its grip's place, where a blade whose make is recorded is laid
     from (drawObject); the old objects are laid from whatever is short of their length */
  const ro=SIM&&SIM.meleeObjects&&SIM.meleeObjects[rec.key],gp=ro&&ro.phys&&ro.phys.grip>=0&&ro.phys.grip<rec.L?ro.phys.grip:.1;
  const W=new Float32Array([b[0]+d[0]*gp,b[1]+d[1]*gp,b[2]+d[2]*gp,b[0]+d[0]*rec.L,b[1]+d[1]*rec.L,b[2]+d[2]*rec.L]);drawObject(K,P,W,rec.key,false);n+=2;}
 if(rec.sling){const [r,f,s]=rec.sling;
  K.seg(r[0],r[1],r[2],s[0],s[1],s[2],.012,1,P.dark,R);K.seg(f[0],f[1],f[2],s[0],s[1],s[2],.012,1,P.dark,R);n+=2;}
 return n;
}

/* ---- drawing ------------------------------------------------------------------------------------------------------ */
function draw(gl     ,fig     ,O     ,frame     ){
 const K=frame&&frame.api;if(!K||!O)return 0;
 /* (Flesh and bone) the battle's own body, as the soldier he is (drawSolid); the round figure where the map cannot */
 if(fig.st&&fig.st.solid){const ns=drawSolid(fig,O,frame);if(ns>=0)return ns;}
 const P=paint(fig,K),u=frame.u,st=fig.st||ensureState(fig),G=fig.G||1,T=fig.T||G;
 /* (Dressed) his cloth and skin (RC) and the balls of his head (DS) flagged as the map's figure flags them, so that in the
    battle's own light the map's sun lights them (GL.api SEG_CLOTH 8, DISC_CLOTH 1: gl-core.js bodyShade) and a man taken
    into close combat keeps the side the sun is on, where the screen-fixed rim had turned his light to the screen's right.
    R stays for what is not him (his weapons, what he holds, a shield), as the map's weapons keep their own shading. A kit
    without the bits (a test's stand-in) gives nought: the old rim. */
 const R=K.SEG_ROUND|K.SEG_SHADED,RC=R|(K.SEG_CLOTH|0),DS=K.DISC_SHADED|(K.DISC_CLOTH|0);
 const X=(i     )=>O[i*3],Y=(i     )=>O[i*3+1],Z=(i     )=>O[i*3+2];
 /* His dress as the map draws him (gl-world.js dressOf, when GL.api offers it: the same colours and his army's pattern,
    which rides in the flags), else his army's colours (factions.js, the card's own). */
 const D=!fig.infected&&u&&typeof K.dressOf==='function'?K.dressOf(u,false):null;
 const JK=D&&D.jacket!=null?D.jacket:P.jacket,TR=D&&D.trousers!=null?D.trousers:P.trousers,BO=D&&D.boot!=null?D.boot:P.boot;
 const HE=D&&D.helmet!=null?D.helmet:P.helmet,VE=D&&D.vest!=null?D.vest:P.vest;
 const FJ=RC|((D&&D.camoJ||0)<<4),FT=RC|((D&&D.camoT||0)<<4),FH=DS|((D&&D.camoH||0)<<4);
 const S=(a     ,b     ,w     ,c     ,fl      )=>K.seg(X(a),Y(a),Z(a),X(b),Y(b),Z(b),w,1,c,fl||RC);
 const sz=fig.segs,W=(n     )=>{for(const s of sz)if(s.name===n)return s.r*2;return .1;};
 /* (Dressed) his limbs as the map draws them (dressedOf), each from its width at one joint to its width at the next, tapered
    as the map's figure tapers them (api.taperF: the far end's width rides in the flags); with none, his own radii as before */
 const LM=dressedOf(fig,u,K,D),TP=(fl     ,a     ,b     )=>LM?K.taperF(fl,a,b):fl;
 const ST=(a     ,b     ,wA     ,wB     ,c     ,fl      )=>K.seg(X(a),Y(a),Z(a),X(b),Y(b),Z(b),wA,1,c,TP(fl||RC,wA,wB));
 const t0=LM?LM.thigh[0]:W('lThigh'),t1=LM?LM.thigh[1]:t0,s0=LM?LM.shin[0]:W('lShank'),s1=LM?LM.shin[1]:s0;
 /* his front: across his shoulders and up his trunk */
 const ax=X(J.lSh)-X(J.rSh),ay=Y(J.lSh)-Y(J.rSh),az=Z(J.lSh)-Z(J.rSh);
 const ux=X(J.neck)-X(J.pelvis),uy=Y(J.neck)-Y(J.pelvis),uz=Z(J.neck)-Z(J.pelvis);
 let [fx,fy,fz]=norm3(uy*az-uz*ay,uz*ax-ux*az,ux*ay-uy*ax);const [vx,vy,vz]=norm3(ux,uy,uz);   // (Right-handed) up x left
 let n=0;
 /* shadow under him */
 if(K.groundDecal){const gx=X(J.pelvis),gy=Y(J.pelvis),gr=K.hAt?K.hAt(gx,gy):Z(J.lAn)-.04;K.groundDecal(gx,gy,.36,.3,Math.atan2(fy,fx),P.shadow,1,(u&&u.id)|0,1,0,0,gr);}
 /* legs: trousers to the top of the boot, the boot, the foot along his front */
 for(const [hp,kn,an] of [[J.lHip,J.lKn,J.lAn],[J.rHip,J.rKn,J.rAn]]){
  ST(hp,kn,t0,t1,TR,FT);
  const k2=.78,mx=X(kn)+(X(an)-X(kn))*k2,my=Y(kn)+(Y(an)-Y(kn))*k2,mz=Z(kn)+(Z(an)-Z(kn))*k2;
  K.seg(X(kn),Y(kn),Z(kn),mx,my,mz,s0,1,TR,TP(FT,s0,s1));K.seg(mx,my,mz,X(an),Y(an),Z(an),W('lShank')*.95,1,BO,RC);
  /* the foot: along his front, square to the shank */
  const sx=X(an)-X(kn),sy=Y(an)-Y(kn),szz=Z(an)-Z(kn),sl=Math.hypot(sx,sy,szz)||1,dot=(fx*sx+fy*sy+fz*szz)/sl;
  /* (From life 7.336) a foot points where its knee points (a shin does not twist): the way the knee stands off the line from
     hip to ankle, laid flat; a straight leg's goes with his hips. It was drawn along his chest's front, so both feet
     swung on the ground as his shoulders turned into a blow, and two men's leading feet lay across each other. */
  let gx=fx,gy=fy,gz=fz,gd=dot;
  if(SIM&&SIM.fighter&&SIM.fighter.on&&!fig.infected){
   const ax=X(an)-X(hp),ay=Y(an)-Y(hp),az=Z(an)-Z(hp),t=((X(kn)-X(hp))*ax+(Y(kn)-Y(hp))*ay+(Z(kn)-Z(hp))*az)/(ax*ax+ay*ay+az*az||1);
   const kx=X(kn)-X(hp)-ax*t,ky=Y(kn)-Y(hp)-ay*t,kl=Math.hypot(kx,ky),w=Math.max(0,Math.min(1,(kl-.02)/.04));
   const hx2=X(J.lHip)-X(J.rHip),hy2=Y(J.lHip)-Y(J.rHip),hl=Math.hypot(hx2,hy2)||1;
   let px2=hy2/hl,py2=-hx2/hl;if(px2*fx+py2*fy<0){px2=-px2;py2=-py2;}
   [gx,gy,gz]=norm3(px2*(1-w)+(kl>1e-6?kx/kl:0)*w,py2*(1-w)+(kl>1e-6?ky/kl:0)*w,0);
   gd=(gx*sx+gy*sy+gz*szz)/sl;
  }
  const [qx,qy,qz]=norm3(gx-gd*sx/sl,gy-gd*sy/sl,gz-gd*szz/sl),fl=fig.s.foot*.72;
  K.seg(X(an)-qx*fl*.2,Y(an)-qy*fl*.2,Z(an)-qz*fl*.2,X(an)+qx*fl,Y(an)+qy*fl,Z(an)+qz*fl,W('lFoot'),1,BO,RC);
  n+=4;
 }
 /* (Dressed) his seat one bar across his hip joints, as wide as the map's figure draws it; without, two from his pelvis */
 if(LM)S(J.lHip,J.rHip,LM.hips,TR,FT);else{S(J.pelvis,J.lHip,W('lHipJoint'),TR,FT);S(J.pelvis,J.rHip,W('rHipJoint'),TR,FT);}
 /* the film's hakama (duel-yard.js dress, Hands 6.4.4): split trousers so wide they hang like a skirt, pleated, from the
    waist to above the ankle, flaring as the legs part and swinging with them (each panel follows its own leg); as cloth
    that hangs and swings (Motion 6.4.9) where the renderer can draw cloth */
 if(D&&D.hakama&&K.tri&&CL.on){n+=hakama(K,fig,st,O,frame.t,TR,fx,fy);}
 else if(D&&D.hakama){
  const pz=Z(J.pelvis),mid=[(X(J.lAn)+X(J.rAn))/2,(Y(J.lAn)+Y(J.rAn))/2,(Z(J.lAn)+Z(J.rAn))/2];
  for(const [hp,kn,an] of [[J.lHip,J.lKn,J.lAn],[J.rHip,J.rKn,J.rAn]]){
   const lo=[X(an)+(X(an)-mid[0])*.25,Y(an)+(Y(an)-mid[1])*.25,Z(an)+.13];
   K.seg(X(hp),Y(hp),Z(hp)+.06,X(kn),Y(kn),Z(kn),W('lThigh')*1.9,1,TR,FT);
   K.seg(X(kn),Y(kn),Z(kn),lo[0],lo[1],lo[2],W('lThigh')*2.3,1,TR,FT);n+=2;
  }
  K.seg(X(J.pelvis),Y(J.pelvis),pz+.08,mid[0],mid[1],mid[2]+.2,W('abdomen')*1.15,1,TR,FT);n++;
 }
 /* trunk and shoulders */
 S(J.pelvis,J.chest,W('abdomen'),JK,FJ);S(J.chest,J.neck,W('thorax'),JK,FJ);
 S(J.chest,J.lSh,W('lShoulder'),JK,FJ);S(J.chest,J.rSh,W('rShoulder'),JK,FJ);n+=6;
 /* what the battle has him wearing (body-armour.js): a plate carrier, or a soft vest, over the chest. (Carriers 7.179) The
    carrier the map draws (kit.ts S.carrierWorn: body-armour.ts S.carrierOf), its plates in it or not: as far off his chest as
    what is in it; where there is none, the record's layers as before */
 const A=u&&u.armour,SSm=root.CinderSim&&root.CinderSim.Simulation,CWm=SSm&&SSm.carrierWorn?SSm.carrierWorn(u):undefined;
 const CDm=CWm===true?(SSm.carrierStd?SSm.carrierStd():null):CWm;
 if(CWm!==undefined?!!CDm:A&&(A.plate||A.soft)){
  const vest=CDm?CDm.kind==='softvest':!A.plate,plated=CDm?!!CDm.plates:!!A.plate;
  const k1=vest?.25:.15,k2=.92,o=CDm?Math.max(.005,(CDm.front||0)-.01):plated?.025:.012;
  K.seg(X(J.pelvis)+(X(J.neck)-X(J.pelvis))*k1+fx*o,Y(J.pelvis)+(Y(J.neck)-Y(J.pelvis))*k1+fy*o,Z(J.pelvis)+(Z(J.neck)-Z(J.pelvis))*k1+fz*o,
   X(J.pelvis)+(X(J.neck)-X(J.pelvis))*k2+fx*o,Y(J.pelvis)+(Y(J.neck)-Y(J.pelvis))*k2+fy*o,Z(J.pelvis)+(Z(J.neck)-Z(J.pelvis))*k2+fz*o,
   W('thorax')*(plated?1.12:1.05),1,VE,RC);n++;   // (Dressed) as the map's carrier (gl-world.js drawKit), lit as he is
 }
 /* his long gun on its sling and his pistol in its holster, when they are not in his hands */
 n+=drawKit(K,P,fig,O,u,st);
 /* arms: sleeves, then bare forearms if his sleeves are rolled, hands: the palm and the knuckles, the fingers closed (a
    hand is about 0.6 of its length so) */
 const HN=D&&D.harness||null;
 /* (Dressed) his sleeves rolled where the map has them rolled (his dress), so a forearm is as thick and as bare in close
    combat as out of it; the card's only where there is no dress to say (the card rolls a third of men's, the map a tenth
    of ours: either had him change at the elbow as he came into the fight) */
 const rolled=!HN&&(D?!!D.rolled:!!(fig.look&&fig.look.uniform&&fig.look.uniform.sleeves))||fig.infected;
 /* Steel 6.6: the arms of a man in harness are steel, mail or his jack (dressOf's colours) */
 let ARM=HN?(HN.key==='jack'?JK:HN.key==='mail'||HN.key==='transitional'?HN.mail:HN.steel):JK,ARM2=HN&&HN.key==='transitional'?HN.steel:ARM;
 /* Harness 6.8: his sleeves are what he has on his arms (mail, his doublet or jack); the plates are drawn over them below */
 const HP=HN&&HN.pieces||null;
 if(HP){const W0=HP.on,has=(id     )=>W0[id]&&W0[id]!=='fallen';ARM=has('hauberk')||has('haubergeon')?HN.mail:has('jack')||has('gambeson')?HN.linen||JK:HN.cloth||JK;ARM2=has('hauberk')?HN.mail:ARM;}
 /* (Dressed) his arms as the map's figure draws them, tapered shoulder to elbow and elbow to wrist (the sleeve, or the arm
    bare); the hakama's jacket's sleeves the wider over them */
 const hk=D&&D.hakama?1.35:1,hk2=rolled?1:D&&D.hakama?1.5:1,FA=LM?(rolled?LM.foreBare:LM.fore):null;
 const u0=(LM?LM.upper[0]:W('lUpperArm'))*hk,u1=LM?LM.upper[1]*hk:u0,f0=(FA?FA[0]:W('lForearm'))*hk2,f1=FA?FA[1]*hk2:f0;
 for(const [sh,el,wr] of [[J.lSh,J.lEl,J.lWr],[J.rSh,J.rEl,J.rWr]]){
  ST(sh,el,u0,u1,ARM,FJ);if(rolled)ST(el,wr,f0,f1,P.skin);else ST(el,wr,f0,f1,ARM2,FJ);
  if(D&&D.hakama&&K.tri&&CL.on)n+=sleeve(K,fig,st,O,frame.t,JK,sh,el,wr);
  const [hx,hy,hz]=norm3(X(wr)-X(el),Y(wr)-Y(el),Z(wr)-Z(el)),hl=fig.s.hand*(st.objKey&&st.objHand===wr?.45:.6);
  K.seg(X(wr),Y(wr),Z(wr),X(wr)+hx*hl,Y(wr)+hy*hl,Z(wr)+hz*hl,W('lHand')*1.25,1,D&&D.glove!=null?D.glove:P.skin,RC);n+=3;
 }
 /* (Dressed) a piece of harness over a limb stands as far proud of it as it did (f times the limb's old width, over the old
    width), the limb now as drawn: grown by as much as the limb's mean width has grown, so a plate is not buried in a
    clothed arm or leg ('plate' dress already counts the plate into the limb: a cuisse 0.16 m inside a thigh 0.205-0.165) */
 const DW     =LM?{lThigh:(t0+t1)/2,lShank:(s0+s1)/2,lUpperArm:(u0+u1)/2,lForearm:(f0+f1)/2,neck:LM.neck}:null;
 const WL=(nm     ,f     )=>W(nm)*f+(DW&&DW[nm]!=null?DW[nm]-W(nm):0);
 /* Steel 6.6: his harness over his body (harness.js; dressOf's colours): a full harness's breastplate and fauld, pauldrons,
    couters, poleyns and gauntlets; a coat of plates over the surcoat; a hauberk's skirt under the surcoat; a jack's skirts */
 if(HN){
  const P3=(j     )=>[X(j),Y(j),Z(j)],lp=(a     ,b     ,t     )=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
  /* (Dressed) what he wears over his limbs and trunk, lit as they are (the map's figure draws him in harness in its colours,
     and lights them so) */
  const sg=(a     ,b     ,w     ,c     )=>{K.seg(a[0],a[1],a[2],b[0],b[1],b[2],w,1,c,RC);n++;},fw=(p     ,o     )=>[p[0]+fx*o,p[1]+fy*o,p[2]+fz*o];
  const pel=P3(J.pelvis),ch=P3(J.chest),nk=P3(J.neck),kn=lp(P3(J.lKn),P3(J.rKn),.5),stl=HN.steel;
  if(HP){
   /* Harness 6.8: each piece he has on, where it sits on his joints; a piece hanging by a strap is drawn swung down and out
      from where it should be (its lower end most: EST, drawing only); a fallen one is not on him (gl-world.js draws it
      on the ground) */
   const W0=HP.on,st=(id     )=>W0[id]&&W0[id]!=='fallen'?W0[id]:null,[lx,ly,lz]=norm3(ax,ay,az);
   const put=(id     ,a     ,b     ,w     ,c     ,out      )=>{const s=st(id);if(!s)return;
    if(s==='hanging'||s==='loose'){const o=out||[fx,fy,fz];a=[a[0]+o[0]*.04,a[1]+o[1]*.04,a[2]-.03];b=[b[0]+o[0]*.09,b[1]+o[1]*.09,b[2]-.1];}
    sg(a,b,w,c);};
   const sides=[['L',J.lSh,J.lEl,J.lWr,J.lHip,J.lKn,J.lAn,[lx,ly,lz]],['R',J.rSh,J.rEl,J.rWr,J.rHip,J.rKn,J.rAn,[-lx,-ly,-lz]]];
   const coat=HN.sur,ml=HN.mail;
   put('hauberk',lp(pel,ch,.2),lp(pel,kn,.55),W('abdomen')*1.36,ml);put('haubergeon',lp(pel,ch,.2),lp(pel,kn,.25),W('abdomen')*1.34,ml);
   put('mailskirt',lp(pel,ch,.1),lp(pel,kn,.3),W('abdomen')*1.34,ml);
   put('jack',lp(pel,ch,.25),lp(pel,kn,.32),W('abdomen')*1.34,HN.linen||JK);put('gambeson',lp(pel,ch,.25),lp(pel,kn,.4),W('abdomen')*1.3,HN.linen||JK);
   put('coatofplates',lp(pel,nk,.15),lp(pel,nk,.85),W('thorax')*1.12,coat);put('brigandine',lp(pel,nk,.12),lp(pel,nk,.86),W('thorax')*1.12,coat);
   if(st('hauberk')&&!st('coatofplates')&&!st('breast'))sg(lp(pel,ch,.4),lp(pel,kn,.42),W('abdomen')*1.44,coat);
   put('breast',fw(lp(pel,nk,.2),.028),fw(lp(pel,nk,.86),.032),W('thorax')*1.13,stl);
   put('back',fw(lp(pel,nk,.24),-.03),fw(lp(pel,nk,.84),-.03),W('thorax')*1.1,stl,[-fx,-fy,-fz]);
   put('fauld',lp(pel,ch,.18),[pel[0]-vx*.13,pel[1]-vy*.13,pel[2]-vz*.13],W('abdomen')*1.32,stl);
   put('bevor',fw(nk,.03),fw([nk[0]+vx*.08,nk[1]+vy*.08,nk[2]+vz*.08],.05),WL('neck',1.7),stl);
   put('aventail',nk,[nk[0]+vx*.07,nk[1]+vy*.07,nk[2]+vz*.07],WL('neck',1.8),ml);put('coif',nk,[nk[0]+vx*.08,nk[1]+vy*.08,nk[2]+vz*.08],WL('neck',1.7),ml);
   for(const [sd,sh,el,wr,hp,kj,an,out] of sides){
    const S3=P3(sh),E3=P3(el),W3=P3(wr),H3=P3(hp),K3=P3(kj),A3=P3(an);
    put('pauldron.'+sd,[S3[0]+vx*.035,S3[1]+vy*.035,S3[2]+vz*.035],lp(S3,E3,.32),WL('lUpperArm',1.8),stl,out);
    put('spaulder.'+sd,[S3[0]+vx*.03,S3[1]+vy*.03,S3[2]+vz*.03],lp(S3,E3,.25),WL('lUpperArm',1.5),stl,out);
    put('rerebrace.'+sd,lp(S3,E3,.35),lp(S3,E3,.92),WL('lUpperArm',1.22),stl,out);
    put('couter.'+sd,E3,[E3[0]+.002,E3[1],E3[2]],WL('lUpperArm',1.5),stl,out);
    put('vambrace.'+sd,lp(E3,W3,.12),lp(E3,W3,.9),WL('lForearm',1.3),stl,out);
    put('gauntlet.'+sd,lp(E3,W3,.72),W3,WL('lForearm',1.5),stl,out);
    put('tasset.'+sd,fw(lp(H3,K3,.02),.06),fw(lp(H3,K3,.3),.07),WL('lThigh',1.1),stl,out);
    put('cuisse.'+sd,fw(lp(H3,K3,.1),.012),fw(lp(H3,K3,.88),.012),WL('lThigh',1.14),stl,out);
    put('poleyn.'+sd,fw(K3,.025),[K3[0]+.002,K3[1],K3[2]],WL('lThigh',1.22),stl,out);
    put('greave.'+sd,lp(K3,A3,.1),lp(K3,A3,.9),WL('lShank',1.2),stl,out);
   }
  }else if(HN.key==='plate'||HN.key==='transitional'){
   sg(fw(lp(pel,nk,.2),.028),fw(lp(pel,nk,.86),.032),W('thorax')*1.13,HN.key==='plate'?stl:HN.sur);
   sg(lp(pel,ch,.18),[pel[0]-vx*.13,pel[1]-vy*.13,pel[2]-vz*.13],W('abdomen')*1.32,stl);
   for(const [a,b] of [[J.lSh,J.lEl],[J.rSh,J.rEl]]){const p=P3(a);sg([p[0]+vx*.035,p[1]+vy*.035,p[2]+vz*.035],lp(p,P3(b),.32),WL('lUpperArm',1.8),stl);}
   for(const j of [J.lEl,J.rEl]){const p=P3(j);sg(p,[p[0]+.002,p[1],p[2]],WL('lUpperArm',1.5),stl);}
   for(const j of [J.lKn,J.rKn]){const p=P3(j);sg(fw(p,.025),[p[0]+.002,p[1],p[2]],WL('lThigh',1.22),stl);}
   for(const [e,w] of [[J.lEl,J.lWr],[J.rEl,J.rWr]]){const a=P3(e),b=P3(w);sg(lp(a,b,.7),b,WL('lForearm',1.5),stl);}
  }else if(HN.key==='mail'){
   sg(lp(pel,ch,.2),lp(pel,kn,.55),W('abdomen')*1.36,HN.mail);
   sg(lp(pel,ch,.4),lp(pel,kn,.42),W('abdomen')*1.44,HN.sur);
  }else if(HN.key==='jack'){
   sg(lp(pel,ch,.25),lp(pel,kn,.32),W('abdomen')*1.34,JK);
  }
 }
 /* Steel 6.6: a shield on his left arm (u.meleeShield): on the forearm by its straps (a heater), at the fist (a buckler, a
    round shield's centre grip), its face out to his left front; a fan of triangles where the renderer draws them */
 if(D&&D.shield&&SIM&&SIM.meleeObjects&&SIM.meleeObjects[D.shield.key]&&K.tri){
  const sp=SIM.meleeObjects[D.shield.key].phys.shield,el=[X(J.lEl),Y(J.lEl),Z(J.lEl)],wr=[X(J.lWr),Y(J.lWr),Z(J.lWr)];
  const lp=(a     ,b     ,t     )=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
  const [lx,ly,lz]=norm3(ax,ay,az),[nx,ny,nz]=norm3(fx*.85+lx*.4,fy*.85+ly*.4,fz*.85+lz*.4);
  /* (Dressed) its back on his forearm as drawn, not through it: 5 cm out, or his forearm's radius at the strap and 3 mm (a
     plated forearm is 0.052 m in radius at the enarmes) */
  const ks=sp.strap==='enarmes'?.5:.9,c0=lp(el,wr,ks),so=Math.max(.05,(f0+(f1-f0)*ks)/2+.003),c=[c0[0]+nx*so,c0[1]+ny*so,c0[2]+nz*so];
  let [qx,qy,qz]=[vx-nx*(vx*nx+vy*ny+vz*nz),vy-ny*(vx*nx+vy*ny+vz*nz),vz-nz*(vx*nx+vy*ny+vz*nz)];[qx,qy,qz]=norm3(qx,qy,qz);
  const rx=ny*qz-nz*qy,ry=nz*qx-nx*qz,rz=nx*qy-ny*qx;
  const at=(a     ,b     )=>[c[0]+rx*a+qx*b,c[1]+ry*a+qy*b,c[2]+rz*a+qz*b];
  const pts=[],m=18;
  if(sp.round)for(let i=0;i<m;i++){const t=2*Math.PI*i/m;pts.push(at(Math.cos(t)*sp.w/2,Math.sin(t)*sp.h/2));}
  else{const w=sp.w/2,h=sp.h;for(let i=0;i<=6;i++)pts.push(at(-w+2*w*i/6,h*.42));
   for(let i=1;i<=6;i++){const t=i/6;pts.push(at(w*(1-t*t)*Math.cos(t*.6),h*.42-h*t));}
   for(let i=5;i>=1;i--){const t=i/6;pts.push(at(-w*(1-t*t)*Math.cos(t*.6),h*.42-h*t));}}
  const N1=[nx,ny,nz],N2=[-nx,-ny,-nz],face=D.shield.face;
  for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];K.tri(c,a,b,face,0,N1,N1,N1,null);K.tri(c,b,a,face,0,N2,N2,N2,null);n+=2;}
  for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];K.seg(a[0],a[1],a[2],b[0],b[1],b[2],.022,1,D.shield.rim,R);n++;}
  if(sp.boss)K.seg(c[0]+nx*.02,c[1]+ny*.02,c[2]+nz*.02,c[0]+nx*.045,c[1]+ny*.045,c[2]+nz*.045,sp.w<.4?.11:.13,1,D.shield.boss,R),n++;
 }
 /* neck and head, his hair, beard and what is on his head */
 const hr=sz[sz.length-1].r,hx=X(J.head),hy=Y(J.head),hz=Z(J.head);
 /* (From life 7.336) his head as he carries it now: tipped as far as its neck is bent off the pose (a blow, a limp neck),
    and turned about its own upright as a blow turned it (the ragdoll's yaw); his trunk's axes when neither */
 let hux=vx,huy=vy,huz=vz,hfx=fx,hfy=fy,hfz=fz;
 {const hs=fig.st,Tw=fig.Tw;
  if(hs&&Tw&&!hs.quiet){
   const no=J.neck*3,ho=J.head*3;
   const [ox,oy,oz]=norm3(O[ho]-O[no],O[ho+1]-O[no+1],O[ho+2]-O[no+2]),[tx,ty,tz]=norm3(Tw[ho]-Tw[no],Tw[ho+1]-Tw[no+1],Tw[ho+2]-Tw[no+2]);
   [hux,huy,huz]=norm3(vx+ox-tx,vy+oy-ty,vz+oz-tz);
   const dt_=fx*hux+fy*huy+fz*huz;let [gx,gy,gz]=norm3(fx-hux*dt_,fy-huy*dt_,fz-huz*dt_);
   const yw=hs.yaw||0;
   if(yw){const c=Math.cos(yw),sn=Math.sin(yw),sx=huy*gz-huz*gy,sy=huz*gx-hux*gz,sz_=hux*gy-huy*gx;gx=gx*c+sx*sn;gy=gy*c+sy*sn;gz=gz*c+sz_*sn;}
   hfx=gx;hfy=gy;hfz=gz;
  }}
 /* (Dressed) his neck as the map's figure draws it; the solid head's own short neck (head-style-toynose.ts: 2.4 times neckR
    across) just inside it, so the neck seen is his, 0.122 m for the standard man, in close combat as out of it */
 const NK=LM?LM.neck:W('neck');
 K.seg(X(J.neck),Y(J.neck),Z(J.neck),hx-hux*hr*.6,hy-huy*hr*.6,hz-huz*hr*.6,NK,1,P.skin,RC);
 const L=fig.look,hairStyle=L&&L.hair?L.hair.style:'crop',beard=L&&L.beard?L.beard.style:'none';
 /* a helmet if the battle gives him one (body-armour.js u.armour.helmet; else his headgear, as the map's figure) */
 const helm=!!(A&&A.helmet)||u&&u.headgear==='helmet'||!!HN&&(!HP||!!HP.helm);   // (6.8: a man whose helm is on the ground is bare-headed)
 const medHelm=HN?HN.gear:null;
 const gear=helm?'helmet':u&&u.headgear&&u.headgear!=='none'?u.headgear:fig.infected?'bare':L&&!u.armour&&!u.headgear?(L.headgear==='helmet'?'bare':L.headgear):'bare';
 /* near enough to be seen, a solid head (head-mesh.js): his skull, his hair or beard, what he wears, the face circle */
 const HM=root.CinderHeadMesh,G0=root.CinderGL;
 const short0=hairStyle==='buzz'||hairStyle==='high-fade'||hairStyle==='crop';
 const solid=HM&&HM.on&&HM.styles&&HM.styles[HM.style]&&K.tri&&G0&&HM.px(G0,[hx,hy,hz],hr)>=HM.minPx?HM.draw(K,{
  c:[hx,hy,hz],up:[hux,huy,huz],fwd:[hfx,hfy,hfz],r:hr,skin:P.skin,hair:short0?P.stubble:P.hair,bald:hairStyle==='bald',
   beard:!!(beard&&beard!=='none'&&beard!=='stubble'),gear:medHelm||(gear==='scarf'?'beanie':gear),visor:HP?HP.helm==='sallet'||HP.helm==='bascinet'||HP.helm==='greatbascinet':medHelm==='sallet'||medHelm==='bascinet',
   /* Harness 6.8: the visor raised and the helm knocked round (harness.js), for head-style-toynose.js to draw */
   visorUp:!!(u&&u.harness&&u.harness.visorUp),askew:u&&u.harness&&u.harness.askew?HP&&HP.askew||1:0,
   /* (the review of 6.8: an open sallet is drawn open-faced, and the band at his chin only while a bevor is on him) */
   open:!!(HP&&HP.helm==='opensallet'),bevor:HP?!!(HP.on.bevor&&HP.on.bevor!=='fallen'):null,gearCol:helm?HE:P.cap,gearCol2:helm?(medHelm==='bascinet'||medHelm==='coif'?HN.mail:medHelm==='sallet'?HN.steel:P.rim):P.cap,neckFrom:[X(J.neck),Y(J.neck),Z(J.neck)],neckR:LM?NK*.4:NK/2,duel:!!(D&&D.hakama),
   face:{at:[hx+hfx*hr*.9,hy+hfy*hr*.9,hz+hfz*hr*.9-huz*hr*.2],r:hr*.62,col:P.skin}}):-1;
 if(solid>=0)n+=solid;
 else{
 /* his face: the front of his head, under the helmet's brim when he has one */
 const fo=helm?hr*.72:hr*.3,fr=helm?hr*.62:hr*.86;
 K.disc(hx+hfx*fo-hux*hr*(helm?.28:0),hy+hfy*fo-huy*hr*(helm?.28:0),hz+hfz*fo-huz*hr*(helm?.28:0),fr,1.3,P.skin,1,DS);
 if(!helm)K.disc(hx,hy,hz,hr,2,P.skin,.95,DS);
 n+=2;
 if(beard&&beard!=='none'){
  const c=beard==='stubble'?P.stubble:P.hair,r=beard==='moustache'?hr*.3:beard==='goatee'?hr*.34:hr*.55,bo=fo+fr*.45;
  K.disc(hx+hfx*bo-hux*hr*.55,hy+hfy*bo-huy*hr*.55,hz+hfz*bo-huz*hr*.55,r,1,c,.8,DS);n++;
 }
 if(gear==='helmet'){
  K.disc(hx+hux*hr*.1,hy+huy*hr*.1,hz+huz*hr*.1,hr*1.04,2,HE,.95,FH);
  K.disc(hx+hux*hr*.5,hy+huy*hr*.5,hz+huz*hr*.5,hr*.74,1,P.rim,.5,0);n+=2;
 }
 else if(gear==='cap'||gear==='beanie'||gear==='boonie'||gear==='scarf'){
  const r=gear==='boonie'?hr*1.3:hr*1.02;
  K.disc(hx+hux*hr*.55,hy+huy*hr*.55,hz+huz*hr*.55,r,1,P.cap,gear==='boonie'?.4:.62,DS);n++;
  if(gear==='cap'){K.disc(hx+hux*hr*.45+hfx*hr*.85,hy+huy*hr*.45+hfy*hr*.85,hz+huz*hr*.45+hfz*hr*.85,hr*.5,1,P.cap,.3,DS);n++;}
 }else if(hairStyle!=='bald'){
  const short=hairStyle==='buzz'||hairStyle==='high-fade'||hairStyle==='crop';
  K.disc(hx+hux*hr*.3-hfx*hr*.22,hy+huy*hr*.3-hfy*hr*.22,hz+huz*hr*.3-hfz*hr*.22,hr*(short?.88:.98),1,short?P.stubble:P.hair,.85,DS);n++;
 }
 }
 /* the object in his hands, at its length; the one he dropped, where it lies */
 if(st.objKey&&st.objW){drawObject(K,P,st.objW,st.objKey,false);n+=2;}
 if(st.drop){drawObject(K,P,st.drop.W,st.drop.key,true);n+=2;}
 /* (Dressed) a wound on a limb on the limb's drawn surface: its radius there, as drawn (the trouser leg to the boot's top) */
 const rOn=LM?(sg     ,k     )=>{const m=sg.name.slice(1);
  return m==='Thigh'?(t0+(t1-t0)*k)/2:m==='Shank'?(k<.78?(s0+(s1-s0)*k/.78)/2:sg.r*.95):m==='UpperArm'?(u0+(u1-u0)*k)/2:
   m==='Forearm'?(f0+(f1-f0)*k)/2:sg.name==='neck'?NK/2:sg.r;}:null;
 n+=drawWounds(K,P,fig,O,u,frame.t,fx,fy,fz,rOn);
 return n;
}
/* ---- cloth (Motion 6.4.9): the hakama's legs and the jacket's sleeves hang and swing -------------------------------
   Each hakama leg is a ring of panels from the waist to a hem a hand above the ankle; each hem point is pulled toward
   where the cloth hangs at rest under the leg as the leg now is, by the cloth's own stiffness and a little short of
   critical damping, so a leg that moves fast leaves its hem behind for a moment, and the hem swings past and settles.
   A sleeve's hanging edge does the same under the arm. The cloth never stretches past its length and never goes into
   the ground. EST: a hakama's leg swings at about 1.6 Hz, a sleeve at 2.2 Hz. Drawing only, on the drawn clock (slow
   motion slows the cloth with everything else); its memory is the figure's. */
const CL=M.cloth=Object.assign(M.cloth||{},{on:true,hem:10,hz:1.6,zeta:.32,sleeveHz:2.2,sleeveZeta:.28,top:.15,hemR:.2,slack:1.05,sub:1/120,
 drop:[.17,.21]});
function clothOf(st     ){return st.cl||(st.cl={t:null,legs:[{P:new Float32Array(CL.hem*3),V:new Float32Array(CL.hem*3)},{P:new Float32Array(CL.hem*3),V:new Float32Array(CL.hem*3)}],
 arms:{},snap:true});}
/* one hanging point toward its rest R, held within len of its anchor A; h the step, w the stiffness (rad/s), z the damping */
function hang(P     ,V     ,o     ,R     ,A     ,len     ,w     ,z     ,h     ,gz     ){
 const px=P[o],py=P[o+1],pz=P[o+2];
 V[o]+=(w*w*(R[0]-px)-2*z*w*V[o])*h;V[o+1]+=(w*w*(R[1]-py)-2*z*w*V[o+1])*h;V[o+2]+=(w*w*(R[2]-pz)-2*z*w*V[o+2])*h;
 let x=px+V[o]*h,y=py+V[o+1]*h,zz=pz+V[o+2]*h;
 const dx=x-A[0],dy=y-A[1],dz=zz-A[2],d=Math.hypot(dx,dy,dz);
 if(d>len){const k=len/d;x=A[0]+dx*k;y=A[1]+dy*k;zz=A[2]+dz*k;}
 if(zz<gz)zz=gz;
 V[o]=(x-px)/h;V[o+1]=(y-py)/h;V[o+2]=(zz-pz)/h;P[o]=x;P[o+1]=y;P[o+2]=zz;
}
function clothDt(st     ,t     ){
 const c=clothOf(st);let dt=c.t==null?0:t-c.t;
 if(c.t!=null&&(dt<0||dt>.25))c.snap=true;
 c.t=t;return Math.max(0,Math.min(.05,dt));
}
function hakama(K     ,fig     ,st     ,O     ,t     ,TR     ,fx     ,fy     ){
 const c=clothOf(st),N=CL.hem,G=fig.G||1,dt=clothDt(st,t),snap=c.snap;
 const X=(i     )=>O[i*3],Y=(i     )=>O[i*3+1],Z=(i     )=>O[i*3+2];
 let hl=Math.hypot(fx,fy)||1;const Fx=fx/hl,Fy=fy/hl,Lx=Fy,Ly=-Fx;   // (Right-handed) his left
 const ground=K.hAt?K.hAt(X(J.pelvis),Y(J.pelvis)):Math.min(Z(J.lAn),Z(J.rAn))-.07;
 const tops=[],hems=[];let drawn=0;
 for(let k=0;k<2;k++){
  const s=k?-1:1,hp=k?J.rHip:J.lHip,kn=k?J.rKn:J.lKn,an=k?J.rAn:J.lAn,leg=c.legs[k];
  /* the two legs' tops overlap at the middle: the hakama is one garment down to the fork, split only below it */
  const ct=[X(hp)-Lx*s*.035,Y(hp)-Ly*s*.035,Z(hp)+.06],rt=CL.top*G;
  const ch=[X(an)+(X(kn)-X(an))*.12+Lx*s*.05,Y(an)+(Y(kn)-Y(an))*.12+Ly*s*.05,Math.max(Z(an)+.1,ground+.06)],rh=CL.hemR*G;
  const top=[],hem=[];
  const w=6.283185307179586*CL.hz,n=dt>0?Math.ceil(dt/CL.sub):0,h=n?dt/n:0;
  for(let i=0;i<N;i++){
   const a=6.283185307179586*i/N,ca=Math.cos(a),sa=Math.sin(a);
   const T0=[ct[0]+rt*(ca*Fx+sa*Lx*s),ct[1]+rt*(ca*Fy+sa*Ly*s),ct[2]];
   const R=[ch[0]+rh*(ca*Fx+sa*Lx*s),ch[1]+rh*(ca*Fy+sa*Ly*s),ch[2]];
   const len=Math.hypot(R[0]-T0[0],R[1]-T0[1],R[2]-T0[2])*CL.slack,o=i*3;
   if(snap){leg.P[o]=R[0];leg.P[o+1]=R[1];leg.P[o+2]=R[2];leg.V[o]=leg.V[o+1]=leg.V[o+2]=0;}
   else for(let q=0;q<n;q++)hang(leg.P,leg.V,o,R,T0,len,w,CL.zeta,h,ground+.015);
   top.push(T0);hem.push([leg.P[o],leg.P[o+1],leg.P[o+2]]);
  }
  for(let i=0;i<N;i++){const j=(i+1)%N;K.quad(top[i],top[j],hem[j],hem[i],TR,K.MAT_CLOTH);drawn+=2;}
  tops.push(top);hems.push(hem);
 }
 c.snap=false;
 return drawn;
}
function sleeve(K     ,fig     ,st     ,O     ,t     ,JK     ,sh     ,el     ,wr     ){
 const c=clothOf(st),key=sh,A=c.arms[key]||(c.arms[key]={P:new Float32Array(6),V:new Float32Array(6),t:null,snap:true});
 let dt=A.t==null?0:t-A.t;if(A.t!=null&&(dt<0||dt>.25))A.snap=true;A.t=t;dt=Math.max(0,Math.min(.05,dt));
 const p=(i     )=>[O[i*3],O[i*3+1],O[i*3+2]],a0=p(sh),a1=p(el),w0=p(wr),a2=[a1[0]+(w0[0]-a1[0])*.55,a1[1]+(w0[1]-a1[1])*.55,a1[2]+(w0[2]-a1[2])*.55];
 const G=fig.G||1,R1=[a1[0],a1[1],a1[2]-CL.drop[0]*G],R2=[a2[0],a2[1],a2[2]-CL.drop[1]*G];
 const w=6.283185307179586*CL.sleeveHz,n=dt>0?Math.ceil(dt/CL.sub):0,h=n?dt/n:0;
 for(const [o,R,An,L] of [[0,R1,a1,CL.drop[0]*G*1.1],[3,R2,a2,CL.drop[1]*G*1.1]]       ){
  if(A.snap){A.P[o]=R[0];A.P[o+1]=R[1];A.P[o+2]=R[2];A.V[o]=A.V[o+1]=A.V[o+2]=0;}
  else for(let q=0;q<n;q++)hang(A.P,A.V,o,R,An,L,w,CL.sleeveZeta,h,-1e9);
 }
 A.snap=false;
 const h1=[A.P[0],A.P[1],A.P[2]],h2=[A.P[3],A.P[4],A.P[5]];
 K.tri(a0,a1,h1,JK,K.MAT_CLOTH);K.quad(a1,a2,h2,h1,JK,K.MAT_CLOTH);
 return 3;
}
/* (Cold steel 7.392) WHERE THE STEEL WENT IN. The battle keeps where a blade met him, the surface there and the line it left
   on his skin (melee-contact.ts entryOf); here that is laid on the part of him it met, as he is drawn now. Met standing, it is
   found on his body as it stands (standPose: the battle's boxes are his body at rest, and the point is in them at rest); met
   lying, on him as he lay where it met him, the first time he is drawn after. Either way it is kept by its part: how far
   along it (k), which way round it and the line, both in the part's own axes (along it, his front square to it, and the
   third square to both), so that it goes where the part goes. */
const WM={lift:.003,                               // m the mark stands off his skin as drawn (its core half as much again)
 stab:{gape:[.003,.12,.012],len:[.008,.07],back:.45},  // a point's slit: gape m (least, per m in, most); length m (least, most);
                                                   // a single edge's back end, as wide as this share of its middle (squared)
 cut:{gape:[.004,.25,.02],len:.02,start:.3},       // an edge's: its gape; its least length; widest this share of its half-length
                                                   // back from its middle, toward where it began (it tails off the way it went)
 N:6,                                              // stations along a mark
 dry:240};                                         // s: blood on steel from wet to dried (EST)
/* which of his parts a wound in each region of the battle's may be on (by the figure's names, either side) */
const WREG     ={brain:['head','neck'],chest:['thorax','lShoulder','rShoulder','abdomen'],abdomen:['abdomen','lHipJoint','rHipJoint'],
 arms:['UpperArm','Forearm','Hand'],legs:['Thigh','Shank','Foot']};
const AXOF     ={lWr:'lEl',rWr:'rEl',lAn:'lKn',rAn:'rKn',head:'neck'};
const dot3=(a     ,b     )=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross3=(a     ,b     )=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit3=(a     )=>{const l=Math.hypot(a[0],a[1],a[2]);return l>1e-9?[a[0]/l,a[1]/l,a[2]/l]:null;};
/* his body as it stands, in the world as if he faced along x (his left -y there, as the world has it) */
function standW(fig     ){
 if(fig.stand)return fig.stand;
 const L=new Float32Array(NJ*3);standPose(fig,L,null);
 for(let j=0;j<NJ;j++)L[j*3+1]=-L[j*3+1];
 return fig.stand=L;
}
/* his up (pelvis to neck) and front (up x left) in A, as the drawing finds them */
function upFront(A     ){
 const p=J.pelvis*3,nk=J.neck*3,l=J.lSh*3,r=J.rSh*3;
 const U=unit3([A[nk]-A[p],A[nk+1]-A[p+1],A[nk+2]-A[p+2]])||[0,0,1];
 const F=unit3(cross3(U,[A[l]-A[r],A[l+1]-A[r+1],A[l+2]-A[r+2]]))||[1,0,0];
 return{U,F};
}
/* a part's ends in A: from its joint to the next; a hand along its forearm; the head and a foot a ball at their joint. s its
   way, n its length, ball for a ball */
function partIn(A     ,g     ){
 const a=J[g.from]*3,A0=[A[a],A[a+1],A[a+2]];
 if(g.to){const b=J[g.to]*3,d=[A[b]-A0[0],A[b+1]-A0[1],A[b+2]-A0[2]],n=Math.hypot(d[0],d[1],d[2]);
  return{a:A0,s:n>1e-6?[d[0]/n,d[1]/n,d[2]/n]:[0,0,1],n,ball:n<1e-6};}
 const pj=AXOF[g.from],q=pj!=null?J[pj]*3:-1,s=q>=0?unit3([A0[0]-A[q],A0[1]-A[q+1],A0[2]-A[q+2]])||[0,0,1]:[0,0,1];
 const ball=g.from==='head'||/An$/.test(g.from);
 return{a:A0,s,n:ball?0:g.len,ball};
}
/* the part's own axes: s along it, R his front square to it (with a share of his up, so that it is never lost), Q = s x R */
function partAxes(s     ,F     ,U     ){
 const fs=dot3(F,s),us=dot3(U,s);
 const R=unit3([F[0]-s[0]*fs+.3*(U[0]-s[0]*us),F[1]-s[1]*fs+.3*(U[1]-s[1]*us),F[2]-s[2]*fs+.3*(U[2]-s[2]*us)])||
  unit3(cross3(s,Math.abs(s[2])<.9?[0,0,1]:[1,0,0]))||[1,0,0];
 return{R,Q:cross3(s,R)};
}
/* where on his parts the battle's point e lies: the part (by the region the battle named), how far along it, and the way
   round it and the line, in its own axes */
function markOn(fig     ,O     ,e     ,F     ,U     ){
 let A     ,P     ,N     ,L     ,Fa=F,Ua=U;
 if(!e.down||!e.w){A=standW(fig);P=[e.p[0],-e.p[1],e.p[2]];N=[e.n[0],-e.n[1],e.n[2]];L=[e.line[0],-e.line[1],e.line[2]];
  const uf=upFront(A);Fa=uf.F;Ua=uf.U;}
 else{A=O;P=e.w;const ca=Math.cos(e.a||0),sa=Math.sin(e.a||0),rt=(v     )=>[v[0]*ca+v[1]*sa,v[0]*sa-v[1]*ca,v[2]];N=rt(e.n);L=rt(e.line);}
 const want=WREG[e.r];let best     =null;
 for(let i=0;i<fig.segs.length;i++){
  const g=fig.segs[i];if(want&&!want.some((w        )=>g.name===w||g.name.slice(1)===w))continue;
  const S=partIn(A,g),d0=[P[0]-S.a[0],P[1]-S.a[1],P[2]-S.a[2]],k=S.ball?0:Math.max(0,Math.min(1,dot3(d0,S.s)/Math.max(S.n,1e-6)));
  const d=[d0[0]-S.s[0]*k*S.n,d0[1]-S.s[1]*k*S.n,d0[2]-S.s[2]*k*S.n],dl=Math.hypot(d[0],d[1],d[2]),gap=Math.abs(dl-g.r);
  if(!best||gap<best.gap)best={i,k,d,dl,gap,S};
 }
 if(!best)return null;
 const S=best.S,D=best.dl>1e-4?[best.d[0]/best.dl,best.d[1]/best.dl,best.d[2]/best.dl]:N,X=partAxes(S.s,Fa,Ua);
 return{i:best.i,k:best.k,d:[dot3(D,S.s),dot3(D,X.R),dot3(D,X.Q)],l:[dot3(L,S.s),dot3(L,X.R),dot3(L,X.Q)]};
}
/* how wide a blade is the depth it went in from its point (its shape as drawn: bladeOf) */
function bladeWide(key     ,d        ){
 const rec=SIM&&SIM.meleeObjects&&SIM.meleeObjects[key],ph=rec&&rec.phys;
 if(!ph||!ph.shape)return .02;
 const b=bladeOf(ph),x=Math.max(0,b.bl-Math.max(0,d));
 return Math.max(.004,backY(b,x)-edgeY(b,x));
}
/* a mark the battle placed (w.entry: a point's slit or an edge's cut), laid on the part it met; -1 when it finds no part */
function steelMark(K     ,P     ,fig     ,O     ,w     ,t     ,fx        ,fy        ,fz        ,rOn     ){
 if(typeof K.quad!=='function')return -1;
 const e=w.entry,st=fig.st,M2=st?(st.marks||(st.marks=new WeakMap())):null,U=upFront(O).U,F=[fx,fy,fz];
 let at=M2?M2.get(w):null;
 if(!at){at=markOn(fig,O,e,F,U);if(!at)return -1;if(M2)M2.set(w,at);}
 const g=fig.segs[at.i],S=partIn(O,g),X=partAxes(S.s,F,U),r=rOn?rOn(g,at.k):g.r;
 const C=[S.a[0]+S.s[0]*at.k*S.n,S.a[1]+S.s[1]*at.k*S.n,S.a[2]+S.s[2]*at.k*S.n];
 const on=(c     )=>[S.s[0]*c[0]+X.R[0]*c[1]+X.Q[0]*c[2],S.s[1]*c[0]+X.R[1]*c[1]+X.Q[1]*c[2],S.s[2]*c[0]+X.R[2]*c[1]+X.Q[2]*c[2]];
 const D=unit3(on(at.d));if(!D)return -1;
 let Lw=on(at.l);const ld=dot3(Lw,D);Lw=unit3([Lw[0]-D[0]*ld,Lw[1]-D[1]*ld,Lw[2]-D[2]*ld])||X.Q;
 const V=cross3(D,Lw);
 /* laid round the part: each corner back onto his skin (a ball's, or the part's at its own place along it) */
 const place=(p     ,lift        )=>{
  let c=C;if(!S.ball){const k=Math.max(0,Math.min(S.n,dot3([p[0]-S.a[0],p[1]-S.a[1],p[2]-S.a[2]],S.s)));c=[S.a[0]+S.s[0]*k,S.a[1]+S.s[1]*k,S.a[2]+S.s[2]*k];}
  const o=unit3([p[0]-c[0],p[1]-c[1],p[2]-c[2]])||D;return[c[0]+o[0]*(r+lift),c[1]+o[1]*(r+lift),c[2]+o[2]*(r+lift)];};
 const Xs=[C[0]+D[0]*r,C[1]+D[1]*r,C[2]+D[2]*r];
 const depth=Math.max(0,+w.depth||0),mech=MECH(w),stab=mech==='stab';
 const W2=stab?WM.stab:WM.cut,gape=Math.max(W2.gape[0],Math.min(W2.gape[2],W2.gape[0]+W2.gape[1]*depth));
 let h        ,shape                     ;
 if(stab){
  /* a point's hole is as long as the blade is wide where it stopped; a single edge leaves one end sharp (toward the edge)
     and one squared (its back) */
  const rec=SIM&&SIM.meleeObjects&&SIM.meleeObjects[e.k],two=!!(rec&&rec.phys&&rec.phys.shape&&rec.phys.shape.edges!==1);
  h=Math.max(WM.stab.len[0],Math.min(WM.stab.len[1],bladeWide(e.k,depth)))/2;
  shape=(u        )=>u>=0||two?1-u*u:1-(1-WM.stab.back)*u*u;
 }else{
  /* an edge into a round part to the depth d is a chord of it: 2 sqrt(2 r d - d^2), the whole of its width at d >= r */
  const d=Math.min(depth,r);h=Math.max(WM.cut.len,2*Math.sqrt(Math.max(0,2*r*d-d*d)))/2;
  const u0=-WM.cut.start;shape=(u        )=>{const q=u<u0?(u-u0)/(1+u0):(u-u0)/(1-u0);return 1-q*q;};
 }
 const age=w.time!=null&&t!=null?Math.max(0,t-w.time):0,fresh=age<M.woundFresh;
 const mat=K.mat?K.mat(8,0,0,fresh?10:12):0,col=fresh?P.wound:P.old,core=K.shade?K.shade(P.wound,.42):P.old;
 let n=0;
 for(const [wd,lift,c] of [[gape,WM.lift,col],[gape*.4,WM.lift*1.5,core]]       ){
  let pt     =null,pb     =null;
  for(let i=0;i<=WM.N;i++){
   const u=-1+2*i/WM.N,x=u*h,y=wd/2*Math.max(0,shape(u));
   const T=place([Xs[0]+Lw[0]*x+V[0]*y,Xs[1]+Lw[1]*x+V[1]*y,Xs[2]+Lw[2]*x+V[2]*y],lift);
   const B=place([Xs[0]+Lw[0]*x-V[0]*y,Xs[1]+Lw[1]*x-V[1]*y,Xs[2]+Lw[2]*x-V[2]*y],lift);
   if(pt){K.quad(pt,pb,B,T,c,mat,D);n+=2;}
   pt=T;pb=B;
  }
 }
 /* the blood running down from it, with its bleeding and the time since (EST: drawn, not measured) */
 const sev=Math.max(.15,Math.min(1,w.severity!=null?w.severity:.5)),run=Math.min(.28,.02+age*(w.bleed!=null?w.bleed:.002)*6);
 if(run>.025&&!w.treated){K.seg(Xs[0],Xs[1],Xs[2],Xs[0],Xs[1],Xs[2]-run,.018+.02*sev,1,fresh?P.blood:P.old,K.SEG_ROUND);n++;}
 return n;
}
/* (Cold steel 7.392) the blood the battle left on what he holds (melee-contact.ts u._bladeWet): the band of it, from its point,
   that went into a body, and how fresh it is (1 wet, toward dried over WM.dry) */
function wetOf(u     ,key     ,t     ){
 const B=u&&u._bladeWet;if(!B||!(B.len>0)||key==null)return null;
 const bk=SIM&&SIM.meleeBaseKey;
 if(B.key!==key&&!(bk&&bk(B.key)===bk(key)))return null;
 return{from:B.from||0,len:B.len,k:Math.max(.12,Math.min(1,1-((+t||0)-B.t)/WM.dry))};
}
/* what fell from his hand keeps the blood on it */
function keptWet(W     ){const c     =Float32Array.from(W);c.wet=W&&W.wet||null;return c;}
function drawWounds(K     ,P     ,fig     ,O     ,u     ,t     ,fx     ,fy     ,fz     ,rOn      ){
 const list=[];
 if(u&&u.wounds)for(let i=u.wounds.length-1;i>=0&&list.length<10;i--)list.push(u.wounds[i]);
 /* (Cold steel 7.392) the infected keep no wound records: where a blade went into one is kept with its body (zbody.ts) */
 const zc=u&&u.zb&&u.zb.cuts;if(zc)for(let i=zc.length-1;i>=0&&list.length<14;i--)list.push(zc[i]);
 const c=u&&u.cqc;if(c&&c.wounds)for(const w of c.wounds)if(list.length<14)list.push({joint:w.joint,kind:w.kind,time:w.at});
 let n=0;const DS=K.DISC_SHADED,R=K.SEG_ROUND|K.SEG_SHADED;
 for(const w of list){
  /* a point or an edge the battle placed: where it went in, along the line it left */
  if(w.entry&&(w.entry.mech==='stab'||w.entry.mech==='cut')){const sm=steelMark(K,P,fig,O,w,t,fx,fy,fz,rOn);if(sm>=0){n+=sm;continue;}}
  const s=siteOf(w),ao=s.a*3,bo=s.b*3,k=s.k;
  let x=O[ao]+(O[bo]-O[ao])*k,y=O[ao+1]+(O[bo+1]-O[ao+1])*k,z=O[ao+2]+(O[bo+2]-O[ao+2])*k;
  const seg=fig.segs.find((q     )=>q.from===JN[s.a])||fig.segs[0],r=rOn?rOn(seg,k):seg.r;
  /* on the surface of the part, on his front */
  x+=fx*r*.9;y+=fy*r*.9;z+=fz*r*.9;
  const age=w.time!=null&&t!=null?Math.max(0,t-w.time):0,fresh=age<M.woundFresh,col=fresh?P.wound:P.old,mech=MECH(w);
  const sev=Math.max(.15,Math.min(1,w.severity!=null?w.severity:.5));
  if(mech==='blunt'){K.disc(x,y,z,.02+.03*sev,1,P.bruise,.7,DS);n++;continue;}
  if(mech==='cut'){
   /* across the part: square to its axis and to his front */
   const [axx,axy,axz]=norm3(O[bo]-O[ao]||1e-6,O[bo+1]-O[ao+1],O[bo+2]-O[ao+2]);
   const [cx,cy,cz]=norm3(axy*fz-axz*fy,axz*fx-axx*fz,axx*fy-axy*fx),h=.03+.06*Math.min(1,(w.depth||.01)/.03+sev*.3);
   K.seg(x-cx*h,y-cy*h,z-cz*h,x+cx*h,y+cy*h,z+cz*h,.012,1,col,R);n++;
  }else if(mech==='bite'){
   K.disc(x,y,z,.016,1,col,.8,DS);K.disc(x+fx*.005,y+fy*.005,z-.03,.016,1,col,.8,DS);n+=2;
  }else{K.disc(x,y,z,.012+.012*sev,1,col,.85,DS);n++;}
  /* the blood running down from it, with its bleeding and the time since (EST: drawn, not measured) */
  const run=Math.min(.28,.02+age*(w.bleed||.002)*6);
  if(run>.025&&!(w.treated)){K.seg(x,y,z,x,y,z-run,.018+.02*sev,1,fresh?P.blood:P.old,K.SEG_ROUND);n++;}
 }
 return n;
}

/* An object he dropped, drawn where it lies when he himself is no longer drawn here (he is today's figure again). */
function drawDrop(gl     ,fig     ,frame     ){
 const st=fig&&fig.st,K=frame&&frame.api;if(!st||!st.drop||!K)return 0;
 if(frame.t!=null)dropStep(st,frame.t,K.hAt||null,0);
 if(!st.drop)return 0;
 drawObject(K,paint(fig,K),st.drop.W,st.drop.key,true);return 2;
}

/* (Flesh and bone) solidOf(u): his solid record, or null. seventeen, bendTrunks, bend (this picture's rows to bend), rigBend:
   for a measure. onSolid(u, fig, O, 'man' | 'infected', p17): a listener for a solid body as drawn (a measure, a film's
   marks), unset. */
root.CinderMeleeFigure={version:1,lands:LANDS,build,pose,draw,drawDrop,settled,standPose,siteOf,bodyRec,lookOf,solve2,retain,drawHeld,kitOf,drawObjectAt,
 holsterSite,JN,J,BONES,MF,M,solidOf,seventeen,bendTrunks,bend:BEND,rigBend,onSolid:null,bladeWide,marks:WM};
})(typeof globalThis!=='undefined'?globalThis:this);
