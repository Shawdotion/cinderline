/* GENERATED from src/hands.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Hands 6.7.2 — hands: changing weapons, magazines and slings as things a man's body does.

   Until now a change of weapon was a lockout: 0.65 s for every man, the new gun's numbers swapped in at the first
   instant, and nothing the figure could show; a magazine's rounds went in the moment he reached for it. Here each is an
   act: named steps, each a movement of a hand between named sites on his body, timed by what a body can do (body.js:
   the minimum-jerk reach limits, premotor time, and the endpoint error that grows with speed and fear and shrinks with
   skill). Where the error at the end of a reach is wider than the target allows (a holster's mouth, a magazine well)
   he makes corrective sub-movements, each halving it, and looks at his hands while he does: the frightened novice
   fumbles at the well with his head down, the expert does it by feel. No dice anywhere.

   What changes in the battle:
   - The weapon in his hands is the old one until the step where the new one is in his grip (the commit); every reader
     of u.weapon, activeSlot and switchUntil goes on working, and switchUntil is the act's end.
   - A magazine's rounds are in the gun at the end of the seat, not at the start.
   - Which weapon he wants is one sum, seconds to his next useful shot with each, the act's own time included
     (handsWorth), so going back and forth costs two acts and does not happen for nothing: the launcher thrash ends.
   - A pair carry slings both carriers' rifles first, and they are unslung once the man is down again.

   This file is loaded after seat-seal.js and before step-frame.js, so it is the outermost wrapper of switchWeapon,
   reloadWeapon, beginDrag and policeArmUp, and its step runs inside the step frame. The renderers only read
   (S.handsPoseAt, S.handsHeld, S.carryOf), so the page and a headless run are the same battle.

   Off (S.handlingModel.on false): every wrapper passes straight through and no field is written: the game is 6.7.1.

   Kit 6.7.3 adds the other things a man's hands do with what he carries (kit.js decides them and keeps the items; the
   steps are here, in the same form): a grenade out of its pouch and the pin pulled, a knife or a spade drawn and put
   back, a bayonet fixed, a launcher off his back, a first-aid kit or tourniquet out, a casualty's magazines taken one by
   one, magazines handed across, a weapon or magazines picked up off the ground. Each step also says what is in the
   moving hand (`item`) and how far he is bent or knelt (`stoop`). With S.kitModel off none of them is ever started.

   Fixes 6.7.6 (S.handsFixSwitches), each its own switch:
   - reloadBackModel: going back to a long gun that is empty is going back to it loaded, one act (the pistol away, the
     rifle off its sling, the empty out, a full one in, up to the shoulder), and the sum that sends him back counts it.
   - fumbleModel: the magazine he fumbles is the one his own reach puts beside the well (the error at the end of the
     reach from the pouch it is in, against the well's tolerance, and a grip that fear loosens); malfunctions.js's die
     is no longer rolled on top of it.
   - actLegsModel: each step of an act says what his legs can do: walk on, go slowly, or stand (u.hands.legV, which
     locomotion.js caps his speed with).
   - bayonetModel and launcherKeepModel are kit.js's, kitReachModel kit-draw.js's (drawing only). */
(function(){
'use strict';
const {Simulation:S,clamp}=CinderSim,P=S.prototype;
const W=S.weaponProfiles,BM=S.bodyMotor;
if(!BM)return;

const HM     =S.handlingModel={on:true,
 grasp:.15,     // s, the hand closing once there (EST; Jeannerod: 0.1-0.2 s after the transport)
 correct:.15,   // s per corrective sub-movement (EST; visual corrections from about 0.135 s, Carlton 1981)
 let:.10,       // s, hands off a gun the sling takes (EST)
 chunk:.5,      // share of a device's release a drilled hand folds into the stroke (EST)
 /* m, how far off the hand may arrive and still go in (EST): a holster's grip and mouth, a rifle's and a pistol's
    well, a pouch, the dagger's hilt, a sling's swivel */
 tol:{holsterGrip:.04,holsterMouth:.03,well:.016,pistolWell:.012,pouch:.03,sheath:.02,sling:.05,charge:.02},
 oneHand:1.8,   // a man with one arm out of use does it one-handed (EST, the drill's one-handed draw and reload)
 prone:1.5,     // lying on the holster and the pouches (EST)
 lull:4,        // s with nothing seen before he goes back to his primary
 every:.5,      // s between choices of weapon while something is seen
 pistolReach:25,// m, the furthest a man counts on his pistol to hit (EST)
 walk:1.4,      // m/s, a rifleman's walk, the pace the infected's speeds are relative to (zombies.js; EST)
 /* (Alive aboard) a weapon check's own holds (s, EST): the press check's look into the chamber, the handle let go and the
    forward assist, the push and tug on the magazine */
 check:{press:.45,close:.3,tug:.35},
 eyesDown:.35,  // what is left of his sight off to the side while he looks at his hands (senses.js)
 /* The sites, [joint, forward, left, up] m from that joint on the standard man standing (ragdoll.js livingPoseTrunk's
    joints, joint0 below). One table feeds the battle's distances and all three drawings. (Dressed 7.175) The holsters
    where the dressed figure hangs them: on the outside of his trouser leg (kit.ts S.limbsOf, the standard man's thigh
    0.185 m across at the hip, about 0.174 a fifth of the way down), half a holster (2.75 cm) out from it, 11.5 cm out from
    the hip joint, where they had been 6 cm out, inside a thigh drawn 18.5 cm through. */
 sites:{grip:['shR',.25,.09,-.19],hang:['chest',.16,-.04,-.38],holsterLeg:['hipR',.03,-.115,-.18],holsterBelt:['hipR',-.02,-.115,0],
  compress:['chest',.2,-.06,-.1],eye:['chest',.62,-.03,.03],pouchChest:['chest',.2,.05,-.22],pouchBelt:['pelvis',.12,.14,0],
  /* (Even keel 7.397) side: a hand at rest, where a free arm hangs (ragdoll.ts FREE_ARM: the recorded men standing, the
     hand 0.123 of the arm's reach forward of the shoulder, 0.104 out, 0.973 under; on the standard man, reach 0.657 m,
     16 cm out from the hip joint and 16 cm under it). It was 5 cm over the joint, on his hip: every man with a hand at
     rest was drawn with it on his hip, his elbow bent a right angle, and a hand let go of went there to rest */
  over:['head',.05,0,.2],back:['chest',-.2,0,-.1],guard:['shR',.32,.1,-.15],side:['hipR',.07,-.16,-.16],
  well:['chest',.36,.02,-.16],pistolWell:['chest',.28,-.02,-.12],dagger:['hipR',.04,-.07,.02],
  /* (By hand 7.37.9) a radio's handset held to his head by his left hand: the earpiece at his ear, the mouthpiece at his
     mouth (the handset itself rides on his chest: kit.js's 'handset') */
  ear:['head',.04,.09,-.04],
  /* (By hand 7.37.9) the left hand's own side: the plans name 'side' for either hand at rest, and the right hip is
     not where a left hand rests */
  sideL:['pelvis',.07,.26,-.2],   // (Even keel 7.397) as side, the left hand's (it was at the left hip, ['pelvis',.05,.18,.01])
  /* (Alive aboard) the charging handle of a rifle held in at his chest for a press check: the back of the receiver,
     under his chin (EST, an M4's at the rear of its upper receiver) */
  charge:['chest',.22,.02,-.04]},
 joint0:{chest:[0,0,1.42],shR:[-.01,-.19,1.39],hipR:[0,-.1,.91],pelvis:[0,0,.95],head:[.02,0,1.64]},
 /* A magazine change in the system's own phases, as fractions of the gun's own figure (its drill time × his hands);
    the edges are those first person already drew (pov-control.js magReload). Belt, tube and revolver wait. */
 reloadPhases:{
  button:[['drop',.12],['pouch',.24],['index',.10],['seat',.16],['base',.08],['ready',.30]],
  heel:[['reach',.10],['out',.22],['pouch',.20],['index',.08],['seat',.16],['base',.06],['rack',.12],['ready',.06]]},
 practise:{switch:.6,sling:.4,unsling:.4,regrip:.2,take:.4,grenade:.3,knife:.3,spade:.3,bayonet:.4,stow:.2,tube:.4,aid:.3,strip:.3,pass:.2,pickup:.4,mags:.2},
 /* Kit 6.7.3, the rest of a man's things (all EST): a pouch's flap or a snap opened, the pin pulled once the finger is
    in the ring, a folding spade's blade swung out and its collar locked, a bayonet pressed home on the lug, a launcher's
    flip-up sights raised, an IFAK's tab pulled, a press-check (the bolt eased back and the chamber looked at), each
    unfamiliar control found on a weapon he does not know (the magazine release, the safety), and bending to the ground,
    kneeling, and getting up again. */
 kit:{flap:.2,pull:.15,snap:.2,unclip:.4,unfold:.9,lock:.25,sights:.4,tab:.35,check:.8,find:.6,bend:.45,kneel:.8,rise:.6},
 tolKit:{ring:.02,etool:.04,muzzle:.008,collar:.03,latch:.015,ground:.05,control:.012},
 stats:{acts:{},aborts:0,corrections:0,eyesDownS:0,dropped:0,stowed:0}};
S.handlingPoseModel={on:true};     // the drawing only: never read by the step
const PM=S.portModel={on:true,fresh:1.5};   // (Kick and port 7.125) the port carry down behind cover (S.carryOf): the drawing only; fresh: s a decision to stay down is believed (ai-soldier.js decides it every think, 0.43-0.5 s)
S.handlingDaggerModel={on:true};   // the Hold's rondel dagger drawn as an act (melee-steel.js), on its own so the yard stays attributable
S.handlingSwitches=['handlingModel','handlingPoseModel','handlingDaggerModel'];
{const L=S.livingSwitches||(S.livingSwitches=[]);for(const n of S.handlingSwitches)if(!L.includes(n))L.push(n);}
const on=()=>HM.on===true;
const kitOn=()=>!!(S.kitModel&&S.kitModel.on===true);

/* ---- Fixes 6.7.6: the switches (S.handsFixSwitches) ---------------------------------------------------------------- */
const RB=S.reloadBackModel={on:true};
/* A magazine knocked out of his hand at the well (EST throughout). The reach ends `e` off the well's centre (body.js's
   endpoint error, as the corrections read it, from the pouch the magazine is in, over his own arm's length), widened by
   how this change is made: on the move his gait rocks the rifle against the reaching hand (walk: half as much error
   again at a rifleman's walk, in proportion to his speed, a run at most twice that); with one arm out of use the rifle is
   clamped against his body while the one hand does the work of two (one). Past the well's tolerance its lip lands on
   the receiver beside the well, and the knock is how far past, in tolerances (e/tol − 1). It stays in his fingers while
   his pinch holds against that: a calm hand keeps a magazine knocked twice the well's tolerance past its edge (g0: the
   brief's "several times the well's tolerance"), a practised one half as much more (gs × skill), fear takes up to half
   of it (gf: body.js's fear, Grossman's band where fine control goes), and tiredness what it takes from his strength
   (tired: body.js's own, 0.3 of it at the most). The error the model gives at the well, by the pouch and his arm's
   length (arm 0.91-1.15 of the standard man's): a frightened novice standing 1.5-1.95 tolerances (held, unless he is
   spent as well), at a walk 2.2-2.9 (dropped), a frightened man of 0.3 at a walk 1.8-2.3 (some dropped), a frightened
   trained man at a walk 1.5-1.95 (held) and running 2.0-2.6 (some dropped), an elite man under 1.45 however he goes
   (held); calm, nobody. Set at one tolerance the grip sat inside a standing novice's own band, so whether he dropped one
   turned on a hundredth of skill and on which pouch he reached into, and how he was going did not count. */
const FM=S.fumbleModel={on:true,g0:2,gs:.5,gf:.5,walk:.5,run:2,one:1.5,tired:.3,mind:60};   // mind: s a man who has just fumbled stops to reload (EST)
const AL=S.actLegsModel={on:true,slow:.6};   // m/s: walking on while his hands do fine work (EST: about half a walk)
S.kitReachModel=S.kitReachModel||{on:true};  // kit-draw.js: the drawing only, never read by the step
const FX     =S.handsFixStats={reloadBack:0,reloadBackT:0,changes:0,fumbles:0,drops:0,dropBand:{},changeBand:{}};
/* when a kit act is done he goes back to what he was doing: the act's own words ('Fixing his bayonet') no longer stay over
   him after it (the review's trench frame: fixed at 240 s, still 'fixing' at 249 s) */
const AI=S.actIntentModel={on:true};
S.handsFixSwitches=['reloadBackModel','fumbleModel','bayonetModel','launcherKeepModel','actLegsModel','kitReachModel','actIntentModel'];
{const L=S.livingSwitches||(S.livingSwitches=[]);for(const n of S.handsFixSwitches)if(!L.includes(n))L.push(n);}
const rbOn=()=>RB.on===true;

/* ---- the sites, in metres on the standard man ---------------------------------------------------------------------- */
const SITE     ={};
for(const k in HM.sites){const s=HM.sites[k],j=HM.joint0[s[0]];SITE[k]=[j[0]+s[1],j[1]+s[2],j[2]+s[3]];}
S.handsSites=SITE;
const dist3=(a     ,b     )=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
/* body.js's own: the time of a minimum-jerk move of D within a top speed and acceleration */
const Tlim=(D     ,vmax     ,amax     )=>D<1e-9?0:Math.max(1.875*D/vmax,Math.sqrt(5.774*D/amax));

/* ---- By hand 7.37.9: the way a hand goes, timed by the battle and drawn by every view -------------------------------

   A reach was a straight line from one site to the next, timed by its length and drawn along that line with a small arc
   on it: the hand went through his belly to the first-aid kit at the back of his belt and through his head on the way
   from over it to his back, and it stopped dead at every site an act passed through. Here the way is worked out once,
   from the sites, and the battle times it and the drawings draw it:
   - ROUND THE BODY. The trunk (hips to shoulders: an upright ellipse with the kit on it) and the head are in the way. A
     straight line that cuts deep into either goes round instead, through a point outside it, and takes the time of the
     longer way.
   - THROUGH, NOT STOPPING. A move is a minimum-jerk stroke, s = 10k³ − 15k⁴ + 6k⁵ of the way in k of its time, with no
     speed and no acceleration at either end. Two strokes one after the other may overlap, the second begun before the
     first is done, and then the hand does not stop between them (overlapping submovements: Flash & Henis 1991). A way
     round the body is always taken so. A drilled man's chained moves (the pistol up to his chest and out to the eye,
     the rifle over his head and round to his front) are taken so as well, as far as his skill goes and as the way's
     turn allows: none at a reversal, the most straight on. A novice stops at each.
   - THE MISS. The hand arrives off its mark by the error the battle gives it (body.js's endpoint error), and each
     correction the battle counts is drawn as a small stroke that halves what is left.
   Each view puts the sites on its own figure; the way, the strokes and their times are the battle's (trackOf, below). */
const HP=S.handPathModel={
 /* the trunk the hands go round, on the standard man: the ellipse's centre (m forward of the spine's line), its half
    depth and half breadth with the rig on it, and its height from the hips to the shoulders (EST: a chest 0.24 m deep
    and a waist 0.33 m across, Pheasant; a rig and pouches on it) */
 trunk:{x:-.02,ax:.13,ay:.17,z0:.82,z1:1.47},
 head:{c:[.02,0,1.64],r:.11},
 cut:.8,       // a line that goes deeper than this into the trunk (1 is its skin) goes round
 out:1.4,      // ...through a point this far out, in the ellipse's own measure (the kit, and room for a hand)
 headOut:1.7,  // ...or this many of the head's radius from its centre
 round:.45,    // the share of the shorter stroke a way round overlaps (EST: nothing there to stop for)
 flow:.5,      // the most of the shorter of two chained strokes a man of full skill overlaps, straight on (EST)
 stats:{rounds:0,flows:0,flowS:0,misses:0}};
const PATHS=new Map();
function trunkR(x     ,y     ,z     ){const T=HP.trunk;if(z<T.z0||z>T.z1)return 9;return Math.hypot((x-T.x)/T.ax,y/T.ay);}
/* The way from A to B on the standard man (m, forward, left, up), as the points it passes, [A, ..., B]. side: +1 if it
   goes round by his left, -1 by his right, when the line goes through the middle of him. */
function wayOf(A     ,B     ,side     ,depth     )     {
 const T=HP.trunk,Hd=HP.head;
 let rmin=9,tb=0;
 for(let i=1;i<10;i++){const t=i/10,r=trunkR(A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,A[2]+(B[2]-A[2])*t);if(r<rmin){rmin=r;tb=t;}}
 let V=null;
 if(rmin<HP.cut){
  /* the deepest point of the line, pushed out across the trunk until it is clear */
  const z=A[2]+(B[2]-A[2])*tb;
  let ex=(A[0]+(B[0]-A[0])*tb-T.x)/T.ax,ey=(A[1]+(B[1]-A[1])*tb)/T.ay,l=Math.hypot(ex,ey);
  if(l<.2){const hx=(B[0]-A[0])/T.ax,hy=(B[1]-A[1])/T.ay,hl=Math.hypot(hx,hy)||1;ex=-hy/hl;ey=hx/hl;if(ey*side<0){ex=-ex;ey=-ey;}l=1;}
  V=[T.x+ex/l*HP.out*T.ax,ey/l*HP.out*T.ay,z];
 }else{
  /* the head: the nearest point of the line to its middle, pushed out from it */
  const c=Hd.c,dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],L2=dx*dx+dy*dy+dz*dz;
  const t=L2>1e-9?clamp(((c[0]-A[0])*dx+(c[1]-A[1])*dy+(c[2]-A[2])*dz)/L2,.1,.9):.5;
  let px=A[0]+dx*t-c[0],py=A[1]+dy*t-c[1],pz=A[2]+dz*t-c[2],d=Math.hypot(px,py,pz);
  if(d<Hd.r){if(d<.02){px=-1;py=0;pz=.3;d=Math.hypot(px,py,pz);}const k=Hd.r*HP.headOut/d;V=[c[0]+px*k,c[1]+py*k,c[2]+pz*k];}
 }
 if(!V)return[A,B];
 if((depth|0)>=2)return[A,V,B];
 const a     =wayOf(A,V,side,(depth|0)+1),b     =wayOf(V,B,side,(depth|0)+1);
 return a.concat(b.slice(1));
}
/* The way between two named sites: its points (m), the same as names a view can put on its figure (a point of the way
   round is [joint, forward, left, up] from the chest, as a site is), and its length. Worked out once a pair. A site out
   in the world (the ground, a man beside him) is reached straight: the drawings put the hand there themselves. */
/* (Quick word) 'at:x,y,z' is a place pointed at: the hand goes out on the line to it, at the arm's length (kit-draw.ts) */
const isWorldN=(n     )=>typeof n==='string'&&(n==='ground'||n.startsWith('body:')||n.startsWith('door:')||n.startsWith('at:'));
/* (Using it 7.233) T: his own table (outfit.ts S.outfitSites): a site his outfit places is where it is on him, and the ways
   to and from it are his own, kept on his table; the rest are the standard man's, kept here */
function wayNamed(a     ,b     ,T      ){
 const mine=!!(T&&(T.sites[a]||T.sites[b])),C=mine?T.paths:PATHS;
 const key=a+'>'+b;let w=C.get(key);if(w)return w;
 const A=mine&&T.sites[a]||SITE[a],B=mine&&T.sites[b]||SITE[b];
 if(!A||!B||isWorldN(a)||isWorldN(b)){w={pts:A&&B?[A,B]:[],names:[a,b],len:A&&B?dist3(A,B):0};C.set(key,w);return w;}
 const my=(A[1]+B[1])/2,pts=wayOf(A,B,my>.02?1:-1,0),c=HM.joint0.chest,names=[a];
 for(let j=1;j<pts.length-1;j++)names.push(['chest',pts[j][0]-c[0],pts[j][1]-c[1],pts[j][2]-c[2]]);
 names.push(b);
 let len=0;for(let j=0;j<pts.length-1;j++)len+=dist3(pts[j],pts[j+1]);
 if(pts.length>2)HP.stats.rounds++;
 w={pts,names,len};C.set(key,w);return w;
}
S.handsWay=wayNamed;
/* The strokes of a way (k his arms' length over the standard man's): each stroke's time, and the whole, overlapped where
   it goes round. */
function wayT(w     ,k     ,vmax     ,amax     ){
 const n=w.pts.length-1;
 if(n<=1)return Tlim(w.len*k,vmax,amax);
 let tot=0,prev=0;
 for(let j=0;j<n;j++){const t=Tlim(dist3(w.pts[j],w.pts[j+1])*k,vmax,amax);tot+=t;if(j)tot-=HP.round*Math.min(prev,t);prev=t;}
 return tot;
}

/* ---- By hand 7.37.9: weight and strength ---------------------------------------------------------------------------

   A reach's top acceleration was one figure for every man and every load (BM.reach, 45 m/s²: a brisk reach with nothing
   in the hand). It is still the most a man asks of his arm in handling; but the arm is a body. His shoulder turns it,
   and what it turns is the arm and whatever the hand holds, while the same shoulder holds both up against gravity:

     a = r·(n·η·τ0·S·(1 − f·tired) − g·h·(n·m_arm·r_arm + m·r)) / (n·I_arm + m·r²)

   n the arms that share the load (one or two), τ0 and I_arm the shoulder's peak torque and its arm's inertia (body.js's
   shoulder channel: 232 N·m and 0.55 kg·m² for the middling man; the inertia with his own mass and arm's length), S his
   strength (physique.js's index), η the share of his peak a quick handling move uses, f·tired what tiredness takes, the
   arm's mass a share of his, r the hand's distance from the shoulder in a reach in front of him, h the share of a level
   arm's gravity torque a reach holds on average, and m what the hand carries. The arm is quicker than the brisk reach
   with a magazine or a pistol in it, so nothing changes there; a rifle hardly; a launcher or a machine gun comes round
   slowly, and slower still for a weak man or a spent one. */
const HW=S.handWeightModel={
 eta:.5,          // share of his shoulder's peak torque a quick handling move uses (EST)
 tired:.3,        // the most tiredness takes from it (the fumble model's figure, FM.tired)
 armShare:.049,   // the arm's share of his mass: upper arm, forearm and hand (Dempster, as tabulated by Winter 2009)
 armR:.33,        // m, the whole arm's centre of mass from the shoulder (EST: about 0.43 of a 0.77 m arm)
 r:.55,           // m, the hand from the shoulder in a reach in front of him (EST: about 0.7 of his arm)
 hold:.7,         // share of a level arm's gravity torque a reach holds on average (EST)
 stats:{loaded:0,slowS:0}};
/* What the guns weigh as carried (kg, loaded: makers' figures as recalled; EST where a family's), one table the battle's
   hands and first person's models both read. A pistol's is its catalogue's (pistols.js). */
const GUN_KG     ={m4a1:3.4,carbineSuppressed:3.9,m4sd:3.9,blk300:3.3,gl40:4.8,m110:6.9,dmr762:6.4,sniper338:6.8,amr127:13.5,
 m107:13.2,svd:4.5,g3:4.4,ak74:3.6,ak103:3.8,akm:3.6,rpd:7.4,m249:7.5,m240b:12.3,m60:10.5,pkm:7.5,mg42:11.6,bar:8.8,mp5:2.9,
 thompson:4.8,shotgun:3.8,r870:3.6,hunting308:3.5,garand:4.3,kar98:4.1,m14:4.5,ar15p:2.5,m6saw:6.6,m9:.95,glock17:.71,
 /* a launcher with its round in it (EST: an 84 mm recoilless 6.6-10 kg and its round about 3; an RPG-7 6.3 and 2.6) */
 launcher:8.5,rpg7:8.9,bazooka:6.8,schreck:11,
 m2hb:38,mk19:35};
const KIND_KG={pistol:.95,smg:3,rifle:3.6,mg:10,tube:8.5};
S.gunKg=function(id     ,weapon     ){
 const P=S.pistolCatalogue&&S.pistolCatalogue[id];if(P&&P.kg)return P.kg;
 if(id!=null&&GUN_KG[id]!=null)return GUN_KG[id];
 const w=W[id];
 return isPistol(weapon,id)?KIND_KG.pistol:isTube(weapon,id)?KIND_KG.tube:w&&w.cyclic&&w.magazine>=100?KIND_KG.mg:KIND_KG.rifle;
};
S.gunMasses=GUN_KG;
/* the kit a hand carries (kg; EST but the grenade, M67 0.4) */
const ITEM_KG     ={mag:.5,grenade:.4,smoke:.5,knife:.3,bayonet:.4,spade:1.1,ifak:.45,tourniquet:.1,dagger:.3,sword:1.2,handset:.3};
/* The most a reach carrying kg in n hands can speed up (m/s²): the brisk reach's limit, or what his shoulders give the
   arm and its load, whichever is less. */
                                   function reachA(m     ,kg     ,n     ){
 const ch=S.bodyChannels&&S.bodyChannels.get('shoulder'),tau0=ch?ch.tauMax:232,I0=ch?ch.inertia:.55;
 const N=n>=2?2:1,k=m.k||1,M=m.mass||BM.std.mass,g=9.81,r=HW.r*k;
 const tau=N*HW.eta*tau0*(m.str||1)*(1-HW.tired*(m.fat||0));
 const hold=HW.hold*g*(N*HW.armShare*M*HW.armR*k+kg*r);
 const I=N*I0*(M/BM.std.mass)*k*k+kg*r*r;
 return clamp(r*(tau-hold)/I,.5,BM.reach.amax);
}
S.handReachA=reachA;
/* What a step's stroke carries, and in how many hands: the gun carried from place to place (not let fall onto its sling,
   nor laid down), the pistol coming out or going back in his right hand, or the step's item. */
function loadOfStep(m     ,s     ){
 const g=s.gun,moving=(p     )=>Array.isArray(p)&&p[0]!==p[1];
 const both=(s.R==='gun'&&s.L==='gun')||(moving(s.R)&&moving(s.L)&&s.R[1]===s.L[1]);
 if(moving(g)&&s.ph!=='let'&&s.ph!=='discard'&&g[1]!=='ground'){
  if(g[0]==='hand'||g[1]==='hand')return{kg:m.pistolKg,n:1};
  const it=s.item&&s.item.weaponId!=null?S.gunKg(s.item.weaponId,s.item.kind):null;
  return{kg:it!=null?it:m.longKg,n:both?2:1};
 }
 if(Array.isArray(g)&&g[0]==='hand'&&g[1]==='hand'&&moving(s.R))return{kg:m.pistolKg,n:1};
 const it=s.item;
 if(it&&(moving(s.R)||moving(s.L))){
  /* (Heave) a thing carries its own mass, and a thing taken in both hands is carried by both */
  const kg=it.kg!=null?it.kg:ITEM_KG[it.kind]!=null?ITEM_KG[it.kind]:it.weaponId!=null?S.gunKg(it.weaponId,it.kind):.5;
  return{kg,n:both||it.two?2:1};
 }
 return null;
}

/* ---- the man ------------------------------------------------------------------------------------------------------- */
/* His skill (handling; for a fighter's dagger, his fighting), his fear (body.js fearOf: Grossman's bands from 115 bpm,
   or the rounds coming in), and his hands apart from those two: handlingFactor already holds his skill (experience.js)
   and his heart (heart.js), and the step reads both again through the premotor time and the endpoint error, so for the
   body's own acts only what is left is taken: his quick or fumbling hands and his talent. */
function manOf(sim     ,u     ,fight      ){
 const skill=clamp(fight?(sim.cqcSkillOf?sim.cqcSkillOf(u):.5):(sim.skill?sim.skill(u,'handling'):.5),0,1);
 const bpm=sim.arousalBpm?sim.arousalBpm(u):0,fear=clamp(Math.max(u.suppression||0,(bpm-115)/60),0,1);
 const p=sim.ensurePerson?sim.ensurePerson(u):null;
 let kit=1;
 if(p&&p.skills&&sim.quirk){
  kit*=(1-sim.quirk(u,'quick-hands')*.14)*(1+sim.quirk(u,'fumbles')*.2*clamp((p.stress||0)*1.4,0,1));
  if(u.path&&u.path.length)kit*=1+sim.quirk(u,'slow-mount')*.3;
 }
 const tl=sim.talentOf&&!u.vehicle?sim.talentOf(u):null;if(tl&&tl.attr&&tl.attr.hands!=null)kit*=1.12-tl.attr.hands*.24;
 const b=sim.bodyOf?sim.bodyOf(u):null,k=b&&b.seg&&b.seg.arm?b.seg.arm/BM.std.arm:1;
 const L=u.injury&&u.injury.limbs,one=!!(L&&(L.lArm>=.9||L.rArm>=.9));
 /* (Fixes 6.7.6 review, fumbleModel: how fast he is going over the ground, and how tired) */
 const v=Math.hypot(u._vx||0,u._vy||0)||u._speed||0,fat=clamp(u.fatigue||0,0,1);
 /* (By hand 7.37.9) his strength and mass (physique.js), and what his guns weigh: the loads his arms move */
 const str=b&&b.strength&&b.strength.index||1,mass=b&&b.mass||BM.std.mass;
 const lg=u.activeSlot==='secondary'&&u.primaryWeapon?u.primaryWeapon:u,sa=u.activeSlot==='secondary'?u:u.sidearm;
 /* (On the rail 7.37.19) and what is fitted to it over its reference (attach.ts fitExtraKg) */
 const longKg=S.gunKg(lg.weaponId,lg.weapon)+(sim.fitExtraKg&&lg===u?sim.fitExtraKg(u):0),pistolKg=sa?S.gunKg(sa.weaponId,'PISTOL'):KIND_KG.pistol;
 /* (Using it 7.233) where each thing is on him: his own outfit's places (outfit.ts S.outfitSites), or null, the standard man's */
 const sites=S.outfitSites?S.outfitSites(u,sim):null,dump=!!(S.dumpOf&&S.dumpOf(u,sim));
 return{skill,fear,kit,k,one,prone:u.posture==='prone',v,fat,str,mass,longKg,pistolKg,sites,dump};
}
/* A reach from site a to site b: its time, and how many corrections the target's tolerance asks for. The endpoint error
   is body.js's (err.base − err.skill·skill)·(1 + err.fear·fear)·mean speed; each correction halves it. `ef` widens it
   by the reach's own conditions (the fumble model's, below; 1 or none, as before). */
                                  function motor(m     ,a     ,b     ,tol      ,ef      ,amax      ){
 /* (By hand 7.37.9: along the way, round his body where a straight line would go through it; as quick as his shoulder
    lets an empty hand be, or amax for a hand that carries something) */
 const w=wayNamed(a,b,m.sites),D=w.len*m.k,T=wayT(w,m.k,BM.reach.vmax,amax!=null?amax:reachA(m,0,1));
 let n=0,e0=0;
 if(tol&&T>0){let e=e0=(BM.err.base-BM.err.skill*m.skill)*(1+BM.err.fear*m.fear)*(D/T);if(ef)e=e0=e0*ef;while(e>tol/2&&n<8){e/=2;n++;}}
 return{T,n,e:e0};
}
/* (A mate's hands 7.251) A reach from his site a to a point P that is not on him (another man's pouch or pack, brought into
   his own hands' frame: mate-hands.ts placeIn), timed and missed as motor's are. Straight: a way to anything off his body
   is (wayNamed's world names). P is [forward, left, up] on the standard man standing; his arm's k gives him his size. a
   may be such a point too (from one place on the other man to another). */
                                    function motorTo(m     ,a     ,P     ,tol      ,amax      ){
 const A=Array.isArray(a)?a:m.sites&&m.sites.sites[a]||SITE[a];if(!A||!P)return{T:0,n:0,e:0,D:0};
 const D=dist3(A,P)*m.k,T=Tlim(D,BM.reach.vmax,amax!=null?amax:reachA(m,0,1));
 let n=0,e0=0;
 if(tol&&T>0){let e=e0=(BM.err.base-BM.err.skill*m.skill)*(1+BM.err.fear*m.fear)*(D/T);while(e>tol/2&&n<8){e/=2;n++;}}
 return{T,n,e:e0,D};
}
const rtOf=(m     )=>BM.rt.base-BM.rt.skill*m.skill+BM.rt.fear*m.fear;
/* The holster his pistol rides in (grapple.js's rule, without its melee switch): an officer's duty Level III, a person of
   the town's open-top, a soldier's Level II drop-leg. Its devices are released by his own thumb, a drilled hand folding
   part of each into the stroke. */
const holsterKeyOf=(u     )=>u.holster||(u.sidearm&&u.sidearm.holster)||(u.police?'duty3':u.civ||u.civilian?'open':'army2');
function devT(key     ,m     ){
 const H=S.holsters&&S.holsters[key];let T=0;
 if(H)for(const d of H.devices)if(d.time)T+=d.time*(1-HM.chunk*m.skill);
 return T;
}
const holsterSite=(key     )=>/army|leg|drop/.test(key)?'holsterLeg':'holsterBelt';
const isPistol=(weapon     ,id     )=>weapon==='PISTOL'||!!(W[id]&&W[id].pistol);
const isTube=(weapon     ,id     )=>weapon==='AT'||!!(W[id]&&W[id].magazine===1&&W[id].reload>=4);
const kindOf=(v     )=>!v?null:v.zombie?'zombie':v.vehicle?'vehicle':'man';

/* ---- the plans ----------------------------------------------------------------------------------------------------- */
/* A step: its phase, its length, where each hand goes (R and L, from a site to a site, or 'gun' for a hand on the
   weapon), where the gun he has in the battle's numbers is (gun: [from, to] place), whether he looks at his hands, and
   what is where when it ends (held). Places: hold (in his hands as he carries it), hang (on its sling in front), back,
   over (lifted over his head on the sling), holster, hand (in the right hand). */
function step(ph     ,T     ,R     ,L     ,gun     ,extra      ){const s={ph,T,R,L,gun,look:false,n:0,held:null,commit:false};if(extra)Object.assign(s,extra);return s;}
function finish(m     ,steps     ,rt     ){
 const f=(m.one?HM.oneHand:1)*(m.prone?HM.prone:1);
 /* (By hand 7.37.9) each step's stroke (mv: the part of it a hand or the gun is moving; the rest is the hand closing,
    a catch let off, the corrections) is scaled with it, and the premotor time is before the stroke, not in it */
 for(const s of steps){
  if(s.mv==null)s.mv=Math.min(s.T,strokeOf(m,s));
  /* (By hand 7.37.9) what the stroke carries slows it by what his shoulders can give it (reachA) */
  const ld=s.body?null:loadOfStep(m,s);
  let d=0;
  if(ld&&ld.kg>0){
   const a=reachA(m,ld.kg,ld.n),a0=reachA(m,0,1);
   if(a<a0-1e-9)d=Math.max(0,strokeOf(m,s,a)-strokeOf(m,s,a0));
  }
  /* (Alone 7.254) a lift from low down is his whole body's: no faster than the load-velocity line lets it (s.lineK, handle.ts),
     nor than his shoulders let his arms' stroke; whichever is the slower */
  if(s.lineK>1)d=Math.max(d,s.T*(s.lineK-1));
  if(d>0){if(s.own)d*=m.kit*f;s.T+=d;s.mv+=d;if(ld)s.kg=ld.kg;s.slow=d;}
  if(!s.body&&!s.own){s.T=s.T*m.kit*f;s.mv*=m.kit*f;s.sc=m.kit*f;if(s.slow)s.slow*=m.kit*f;}else if(s.sc==null)s.sc=1;
 }
 if(steps.length&&rt){steps[0].T+=rt;steps[0].pre=(steps[0].pre||0)+rt;}
 flowOn(m,steps);
 /* (Using it 7.233) the places it was timed to go with it, so that the drawing goes the same ways (trackOf) */
 steps.sites=m.sites||null;
 return steps;
}
/* The gun's places as the sites its hands are at, for the time of a stroke that carries it */
const PLACE_SITE     ={hold:'grip',hang:'hang',back:'back',over:'over',holster:'holsterLeg',hand:'compress',ground:'low'};
const siteOfN=(n     )=>isWorldN(n)?(n==='ground'?'low':/:hand[LR]$/.test(n)||n.startsWith('door:')||n.startsWith('at:')?'reachOut':'low'):n==='handR'||n==='handL'?'compress':n;
/* the left hand at rest is at his left side */
const handN=(n     ,X     )=>X==='L'&&n==='side'?'sideL':n;
/* The longest stroke in a step: either hand's way, or the gun carried from one place to another. Nothing moving: 0. */
function strokeOf(m     ,s     ,amax      ){
 if(s.body)return s.T;
 let T=0;
 for(const X of ['R','L']){const p=s[X];if(Array.isArray(p)&&p[0]!==p[1])T=Math.max(T,motor(m,siteOfN(handN(p[0],X)),siteOfN(handN(p[1],X)),0,0,amax).T);}
 const g=s.gun;
 if(Array.isArray(g)&&g[0]!==g[1]){const a=PLACE_SITE[g[0]],b=PLACE_SITE[g[1]];if(a&&b&&a!==b)T=Math.max(T,motor(m,a,b,0,0,amax).T);}
 return T;
}
/* Which way a step's stroke goes (a unit vector on the standard man, or on him: T his table), for the turn between two
   chained strokes */
function dirOfStep(s     ,T      ){
 let a=null,b=null;const at=(n     )=>T&&T.sites[n]||SITE[n];
 if(Array.isArray(s.R)&&s.R[0]!==s.R[1]){a=at(siteOfN(s.R[0]));b=at(siteOfN(s.R[1]));}
 else if(Array.isArray(s.gun)&&s.gun[0]!==s.gun[1]){a=SITE[PLACE_SITE[s.gun[0]]];b=SITE[PLACE_SITE[s.gun[1]]];}
 else if(Array.isArray(s.L)&&s.L[0]!==s.L[1]){a=at(siteOfN(s.L[0]));b=at(siteOfN(s.L[1]));}
 if(!a||!b)return null;
 const d=dist3(a,b);return d>1e-6?[(b[0]-a[0])/d,(b[1]-a[1])/d,(b[2]-a[2])/d]:null;
}
/* A drilled man's chained strokes (steps marked flow: nothing to grip or let go where one ends and the next begins): the
   next begins before this one is done, by his skill, by how straight on the way goes there ((1 + cos θ)/2: all of it
   straight on, none at a reversal), and at most HP.flow of the shorter. The act is that much shorter; the drawing runs
   this stroke on into the next step (ov). */
function flowOn(m     ,steps     ){
 for(let i=0;i<steps.length-1;i++){
  const s=steps[i],n=steps[i+1];
  if(!s.flow||!(s.mv>0)||!(n.mv>0))continue;
  const a=dirOfStep(s,m.sites),b=dirOfStep(n,m.sites);if(!a||!b)continue;
  const c=a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const ov=HP.flow*clamp(m.skill,0,1)*(1+c)/2*Math.min(s.mv,n.mv);
  if(ov>1e-4){s.T-=ov;s.ov=ov;}
 }
}
P.handsPlan=function(u     ,act     ,arg     ){
 const m=manOf(this,u,act==='take');
 if(act==='switch'){
  const to=arg,next=to==='primary'?u.primaryWeapon:u.sidearm;if(!next)return null;
  const fromP=isPistol(u.weapon,u.weaponId),toP=isPistol(next.weapon,next.weaponId);
  if(fromP===toP)return null;                                     // pistol to pistol, long to long: as before
  const key=holsterKeyOf(u),hs=holsterSite(key),dev=devT(key,m);
  if(!fromP){
   /* The long gun to the pistol: let it go onto its sling (a launcher goes round to his back), the hand to the holster,
      the devices off and the grip taken, out, and up to the eye. */
   const tube=isTube(u.weapon,u.weaponId),reach=motor(m,'grip',hs,HM.tol.holsterGrip);
   const pw=W[next.weaponId],extra=pw&&pw.pistol&&pw.pistol.drawExtra||0;
   return finish(m,[
    step('let',HM.let+(tube?Tlim(dist3(SITE.grip,SITE.back)*m.k,BM.reach.vmax,BM.reach.amax):0),['grip','grip'],['grip','side'],['hold',tube?'back':'hang'],{held:{long:tube?'back':'hang'}}),
    step('reach',reach.T,['grip',hs],['side','side'],[tube?'back':'hang',tube?'back':'hang']),
    step('clear',dev+HM.grasp+reach.n*HM.correct,[hs,hs],['side','side'],[tube?'back':'hang',tube?'back':'hang'],{look:reach.n>0,n:reach.n,e:reach.e,commit:true,held:{pistol:'hand'}}),
    step('draw',motor(m,hs,'compress').T,[hs,'compress'],['side','compress'],['hand','hand'],{flow:true}),
    step('present',motor(m,'compress','eye').T+extra,['compress','eye'],['compress','eye'],['hand','hand'])],rtOf(m));
  }
  /* The pistol to the long gun: back from the eye to the holster's mouth, in (the devices re-engaged, cheaper), both
     hands to the gun where it hangs, and up into the shoulder. */
  const at=u._handsHeld&&u._handsHeld.long==='back'||isTube(next.weapon,next.weaponId)?'back':'hang';
  const ret=motor(m,'eye',hs,HM.tol.holsterMouth);
  const st=[
   step('retract',ret.T,['eye',hs],['eye','side'],['hand','hand']),
   step('holster',dev*.5+ret.n*HM.correct,[hs,hs],['side','side'],['holster','holster'],{look:ret.n>0,n:ret.n,e:ret.e,held:{pistol:'holster'}}),
   step('reach',motor(m,hs,at).T+HM.grasp,[hs,at],['side',at],['holster','holster'],{commit:true,held:{long:'hand'}})];
  /* Fixes 6.7.6: an empty long gun is taken back loaded (loadSteps), its mount the change's own last phase */
  const ld=rbOn()&&to==='primary'?loadSteps(this,u,next,m,at):null;
  if(ld)for(const s of ld)st.push(s);
  else st.push(step('mount',motor(m,at,'grip').T,'gun','gun',[at,'hold']));
  return finish(m,st,rtOf(m));
 }
 /* (7.320) LET IT HANG: his hands off it and the rifle down onto its sling in front of him, for a bank's scramble on
    both hands (steep.ts handsDown); taken up again by a regrip. The sling's own first step. */
 if(act==='let'){
  return finish(m,[step('let',HM.let,['grip','grip'],['grip','side'],['hold','hang'],{held:{long:'hang'}})],rtOf(m));
 }
 if(act==='sling'){
  const lift=motor(m,'hang','over',HM.tol.sling);
  return finish(m,[
   step('let',HM.let,['grip','grip'],['grip','side'],['hold','hang'],{held:{long:'hang'}}),
   step('lift',lift.T+HM.grasp+lift.n*HM.correct,'gun','gun',['hang','over'],{n:lift.n,e:lift.e}),
   step('swing',motor(m,'over','back').T,'gun','gun',['over','back'],{held:{long:'back'}})],rtOf(m));
 }
 if(act==='unsling'){
  const r=motor(m,'side','back',HM.tol.sling);
  return finish(m,[
   step('reach',r.T+HM.grasp+r.n*HM.correct,['side','back'],['side','back'],['back','back'],{n:r.n,e:r.e}),
   step('lift',motor(m,'back','over').T,'gun','gun',['back','over'],{flow:true}),
   step('swing',motor(m,'over','hang').T,'gun','gun',['over','hang'],{held:{long:'hang'},flow:true}),
   step('grip',motor(m,'hang','grip').T+HM.grasp,'gun','gun',['hang','hold'],{held:{long:'hand'}})],rtOf(m));
 }
 /* (Alive aboard) A WEAPON CHECK, the drill a soldier runs on his own rifle while he waits (riding to the fight, before
    getting out): the rifle in to his chest; the press check (the charging handle back a little, his eyes on the chamber
    for the brass, a novice's hand finding the handle with corrections as at the well); the handle let go home and the
    forward assist pushed; his left hand to the magazine, a push and a tug to know it is seated, his eyes on it; and the
    rifle back down. Timed by his body as every act (motor, his skill, his fear); the rounds are not touched. */
 if(act==='check'){
  const g=['hold','hold'],a=motor(m,'grip','compress'),h=motor(m,'guard','charge',HM.tol.charge),w=motor(m,'charge','well',HM.tol.well);
  return finish(m,[
   step('in',a.T,['grip','compress'],['guard','compress'],g),
   step('press',h.T+HM.grasp+HM.check.press+h.n*HM.correct,['compress','compress'],['compress','charge'],g,{look:true,n:h.n,e:h.e,nh:'L'}),
   step('close',HM.check.close,['compress','compress'],['charge','charge'],g,{look:true}),
   step('mag',w.T+HM.grasp+HM.check.tug+w.n*HM.correct,['compress','compress'],['charge','well'],g,{look:true,n:w.n,e:w.e,nh:'L'}),
   step('out',a.T,['compress','grip'],['well','guard'],g)],rtOf(m));
 }
 if(act==='regrip'){
  return finish(m,[
   step('reach',motor(m,'side','hang').T+HM.grasp,['side','hang'],['side','hang'],['hang','hang']),
   step('mount',motor(m,'hang','grip').T,'gun','gun',['hang','hold'],{held:{long:'hand'}})],rtOf(m));
 }
 if(act==='take'){
  /* The Hold's dagger: the right hand off the weapon to the hilt at his hip, the hilt found (a frightened man fumbles
     for it, looking), drawn and turned point down into his guard (melee-steel.js). */
  const r=motor(m,'guard','dagger',HM.tol.sheath);
  return finish(m,[
   step('reach',r.T,['guard','dagger'],null,null),
   step('clear',HM.grasp+r.n*HM.correct,['dagger','dagger'],null,null,{look:r.n>0,n:r.n,e:r.e,commit:true}),
   step('draw',motor(m,'dagger','guard').T,['dagger','guard'],null,null)],rtOf(m));
 }
 /* By hand 7.37.9: a call on the radio (the radio by hand, below). The support hand off the gun to the handset clipped
    high on his chest, off its clip, up to his head, the pressel pressed; his words and a moment's listening (the act
    is lengthened as calls are added to it); then down, clipped, and back to the gun. The firing hand keeps the gun. */
 if(act==='radio'){
  const sec=u.activeSlot==='secondary',H=held(u),gun=sec?'hand':H.long==='hand'?'hold':H.long;
  const r0=sec?'compress':H.long==='hand'?'grip':'side',l0=sec||H.long!=='hand'?'side':'grip';
  const a=motor(m,handN(l0,'L'),'handset',RM.tol),b=motor(m,'handset','ear'),g=[gun,gun],item={kind:'handset',n:1};
  const talk=Math.max(.01,arg&&arg.talk||.01),listen=Math.max(0,arg&&arg.listen||0);
  return finish(m,[
   step('reach',a.T,[r0,r0],[l0,'handset'],g),
   step('unclip',RM.clip+HM.grasp+a.n*HM.correct,[r0,r0],['handset','handset'],g,{look:a.n>0,n:a.n,e:a.e,nh:'L'}),
   step('lift',b.T,[r0,r0],['handset','ear'],g,{item}),
   step('key',RM.key,[r0,r0],['ear','ear'],g,{item,key:true,own:true}),
   step('talk',talk,[r0,r0],['ear','ear'],g,{item,own:true}),
   step('listen',listen,[r0,r0],['ear','ear'],g,{item,own:true}),
   step('lower',b.T,[r0,r0],['ear','handset'],g,{item}),
   step('clip',RM.clip+HM.grasp,[r0,r0],['handset','handset'],g),
   step('back',a.T,[r0,r0],['handset',l0],g)],rtOf(m));
 }
 /* By hand 7.37.9: a door opened by hand (breach.js openByHand): his support hand off the gun to the handle held out
    before him, the handle found and turned (a small mark: the latch's tolerance), the shove, and back to the gun while
    the leaf swings on */
 if(act==='door'){
  const id=arg&&arg.leaf;if(id==null)return null;
  const sec=u.activeSlot==='secondary',H=held(u),gun=sec?'hand':H.long==='hand'?'hold':H.long;
  const r0=sec?'compress':H.long==='hand'?'grip':'side',l0=sec||H.long!=='hand'?'side':'grip',hn='door:'+id,pn='door:'+id+':push';
  const a=motor(m,handN(l0,'L'),'reachOut',HM.tolKit.latch),g=[gun,gun],DM=S.doorSwingModel;
  return finish(m,[
   step('reach',a.T,[r0,r0],[l0,hn],g),
   step('turn',HM.grasp+(DM?DM.latch:.25)+a.n*HM.correct,[r0,r0],[hn,hn],g,{look:a.n>0,n:a.n,e:a.e,nh:'L'}),
   step('push',.35,[r0,r0],[hn,pn],g),
   step('back',a.T,[r0,r0],[pn,l0],g)],rtOf(m));
 }
 if(KIT_ACTS[act]&&S.kitModel&&S.kitModel.on===true){const st=kitPlan(this,u,m,act,arg);return st&&st.length?finish(m,st,rtOf(m)):null;}
 return null;
};

/* ---- Kit 6.7.3: the other acts ------------------------------------------------------------------------------------- */
const KIT_ACTS     ={grenade:1,knife:1,spade:1,bayonet:1,stow:1,tube:1,aid:1,strip:1,pass:1,pickup:1,mags:1};
/* (Heave) acts other files add to the same machinery (things.ts's hands: lift, put, throw): each a plan of steps made
   with the helpers here, its words over him while he does it; its steps' fx go to sim.kitStepEnd and its end to
   sim.kitDone, as kit.js's own. */
HM.plans={};
/* (A mate's hands 7.251) opts.still: an act whose every step holds his legs (legsOf), as a pass does: one man's hands in the
   other man's pack, the other standing for it */
const STILL_ACTS     ={};
HM.registerAct=function(name     ,plan     ,words     ,opts      ){KIT_ACTS[name]=1;HM.plans[name]=plan;if(words)KIT_INTENT[name]=words;if(opts&&opts.still)STILL_ACTS[name]=1;};
HM.api={kstep:(...a       )=>kstep(...a),motor:(...a       )=>motor(...a),motor2:(...a       )=>motor2(...a),bodyT:(...a       )=>bodyT(...a),lead:(...a       )=>lead(...a),
 mount:(...a       )=>mount(...a),held:(u     )=>held(u),reachA:(...a       )=>reachA(...a),sites:()=>SITE,T:()=>HM.tolKit,K:()=>HM.kit,manOf:(sim     ,u     )=>manOf(sim,u),
 motorTo:(...a       )=>motorTo(...a),rt:(m     )=>rtOf(m)};
S.handsKitActs=KIT_ACTS;
/* Where a reach to the ground, or into a man lying beside him, or to a hand held out, is timed to (kit.js's sites `low`
   and `reachOut`, knelt or standing close); the step itself names 'ground' or 'body:<id>:<site>' for the drawing. */
const at=(n     )=>!n?'grip':n==='ground'?'low':n.startsWith('body:')?(/:hand[LR]$/.test(n)?'reachOut':'low'):n.startsWith('at:')?'reachOut':n==='handR'||n==='handL'?'compress':SITE[n]?n:'grip';
const motor2     =(m     ,a     ,b     ,tol      )=>motor(m,at(a),at(b),tol);
                                  function kstep(ph     ,T     ,R     ,L     ,gun     ,extra      ){const s     =step(ph,T,R,L,gun,extra);if(s.item===undefined)s.item=null;if(s.stoop==null)s.stoop=0;if(s.stoop0==null)s.stoop0=s.stoop;return s;}
/* Bending or kneeling, and getting up: the whole body, not an arm (EST times), slower on a hurt leg. */
                                  function bodyT(u     ,m     ,k     ){const L=u.injury&&u.injury.limbs,leg=L?Math.max(L.lLeg||0,L.rLeg||0):0;return HM.kit[k]*(1+leg);}
/* Where his hands are when the act starts, and the first step if the long gun has to be let go onto its sling (a
   launcher goes to his back): returns [right hand's site, left hand's site, where the gun is]. */
                                 function lead(u     ,m     ,steps     ,keepGun      ){
 const H=held(u),sec=u.activeSlot==='secondary',tube=!sec&&isTube(u.weapon,u.weaponId);
 const K=u.kit;
 if(K&&K.hand)return['guard','side',sec?'holster':H.long];
 if(sec)return['eye','side','holster'];
 if(H.long!=='hand'||keepGun)return[H.long==='hand'?'grip':'side',H.long==='hand'?'grip':'side',H.long==='hand'?'hold':H.long];
 const to=tube?'back':'hang';
 steps.push(kstep('let',HM.let+(tube?Tlim(dist3(SITE.grip,SITE.back)*m.k,BM.reach.vmax,BM.reach.amax):0),['grip','grip'],['grip','side'],['hold',to],{held:{long:to}}));
 return['grip','side',to];
}
/* Taking the long gun up again at the end: off its sling into the shoulder. */
                                  function mount(m     ,steps     ,from     ,gun     ){
 if(gun!=='hang')return;
 steps.push(kstep('mount',motor2(m,from,'hang').T+HM.grasp+motor(m,'hang','grip').T,[from,'grip'],['side','grip'],['hang','hold'],{held:{long:'hand'}}));
}
const KIT_POUCHES=6;
const pouchOf=(k     )=>'magPouch'+Math.max(0,Math.min(KIT_POUCHES-1,k|0));
function kitPlan(sim     ,u     ,m     ,act     ,arg     ){
 /* (Heave) an act another file has registered (HM.registerAct): planned by it, with this file's own helpers */
 if(HM.plans[act])return HM.plans[act](sim,u,m,arg||{},HM.api);
 const K=HM.kit,T=HM.tolKit,steps       =[];arg=arg||{};
 if(act==='grenade'){
  /* The pouch on the vest, the support hand's finger into the ring and the pin out, the arm back: grenades.js throws it
     at the end (its throwUntil starts there). */
  const smoke=arg.kind==='SMOKE',site=smoke?'grenadeR':'grenadeL',item={kind:smoke?'smoke':'grenade',n:1,gk:arg.kind||null};
  const [r,,gun]       =lead(u,m,steps);const g=[gun,gun];
  const a=motor2(m,r,site,HM.tol.pouch);
  steps.push(kstep('reach',a.T,[r,site],['side','side'],g));
  steps.push(kstep('out',HM.grasp+K.flap+a.n*HM.correct,[site,site],['side','side'],g,{look:a.n>0,n:a.n,e:a.e,item,fx:'out'}));
  const p=motor2(m,site,'compress'),ring=motor2(m,'side','compress',T.ring);
  steps.push(kstep('pin',Math.max(p.T,ring.T)+HM.grasp+ring.n*HM.correct+K.pull,[site,'compress'],['side','compress'],g,{look:ring.n>0,n:ring.n,e:ring.e,nh:'L',item,fx:'pin'}));
  steps.push(kstep('cock',motor2(m,'compress','over').T,['compress','over'],['compress','guard'],g,{item,fx:'throw'}));
  return steps;
 }
 if(act==='knife'){
  const [r,,gun]       =lead(u,m,steps);const g=[gun,gun],a=motor2(m,r,'sheath',HM.tol.sheath),item={kind:'knife',n:1};
  steps.push(kstep('reach',a.T,[r,'sheath'],['side','side'],g));
  steps.push(kstep('clear',HM.grasp+K.snap+a.n*HM.correct,['sheath','sheath'],['side','side'],g,{look:a.n>0,n:a.n,e:a.e,fx:'out'}));
  steps.push(kstep('draw',motor2(m,'sheath','guard').T,['sheath','guard'],['side','guard'],g,{item,fx:'inHand'}));
  return steps;
 }
 if(act==='spade'){
  /* Behind his hip on the pack, found by feel (he cannot look), unclipped, out, and the folded blade swung out and
     its collar locked with both hands. */
  const [r,,gun]       =lead(u,m,steps);const g=[gun,gun],a=motor2(m,r,'etool',T.etool),item={kind:'spade',n:1};
  const c=motor2(m,'side','guard',T.collar);
  steps.push(kstep('reach',a.T,[r,'etool'],['side','side'],g));
  steps.push(kstep('free',HM.grasp+K.unclip+a.n*HM.correct,['etool','etool'],['side','side'],g,{n:a.n,e:a.e,fx:'out'}));
  steps.push(kstep('out',motor2(m,'etool','guard').T,['etool','guard'],['side','side'],g,{item}));
  steps.push(kstep('open',K.unfold+c.T+c.n*HM.correct,['guard','guard'],['side','guard'],g,{look:c.n>0,n:c.n,e:c.e,nh:'L',item,fx:'inHand'}));
  return steps;
 }
 if(act==='bayonet'){
  /* Fixed: the blade out of its sheath, onto the muzzle (the ring over the barrel and the lug in its slot, a finer
     target than a magazine well) and pressed home; then the rifle back into his hands. */
  const [r,,gun]       =lead(u,m,steps);const a=motor2(m,r,'sheath',HM.tol.sheath),b=motor2(m,'sheath','muzzle',T.muzzle),item={kind:'bayonet',n:1};
  steps.push(kstep('reach',a.T,[r,'sheath'],['side','muzzle'],[gun,gun]));
  steps.push(kstep('clear',HM.grasp+K.snap+a.n*HM.correct,['sheath','sheath'],['muzzle','muzzle'],[gun,gun],{look:a.n>0,n:a.n,e:a.e,fx:'out'}));
  steps.push(kstep('to',b.T,['sheath','muzzle'],['muzzle','muzzle'],[gun,gun],{item}));
  steps.push(kstep('seat',K.lock+b.n*HM.correct,['muzzle','muzzle'],['muzzle','muzzle'],[gun,gun],{look:true,n:b.n,e:b.e,item,fx:'fixed'}));
  mount(m,steps,'muzzle',gun);
  return steps;
 }
 if(act==='stow'){
  const what=arg.what||arg;
  if(what==='tube'){
   /* the launcher off his shoulder, over his head and round onto his back on its sling */
   const lift=motor(m,'eye','over',HM.tol.sling);
   steps.push(kstep('lift',lift.T+HM.grasp+lift.n*HM.correct,['eye','over'],['eye','over'],['hold','over'],{n:lift.n,e:lift.e}));
   steps.push(kstep('swing',motor2(m,'over','tubeBack').T,['over','tubeBack'],['over','side'],['over','back'],{held:{long:'back'},fx:'tubeAway'}));
   return steps;
  }
  if(what==='bayonet'){
   const H=held(u),gun=H.long==='hand'?'hold':H.long,a=motor2(m,'grip','muzzle',T.muzzle),b=motor2(m,'muzzle','sheath',HM.tol.sheath),item={kind:'bayonet',n:1};
   steps.push(kstep('reach',a.T,['grip','muzzle'],['grip','muzzle'],[gun,gun]));
   steps.push(kstep('free',K.lock+HM.grasp+a.n*HM.correct,['muzzle','muzzle'],['muzzle','muzzle'],[gun,gun],{look:true,n:a.n,e:a.e,item,fx:'unfixed'}));
   steps.push(kstep('back',b.T,['muzzle','sheath'],['muzzle','grip'],[gun,gun],{item}));
   steps.push(kstep('in',K.snap+b.n*HM.correct,['sheath','sheath'],['grip','grip'],[gun,gun],{look:b.n>0,n:b.n,e:b.e,fx:'stowed'}));
   steps.push(kstep('mount',motor2(m,'sheath','grip').T,['sheath','grip'],['grip','grip'],[gun,'hold']));
   return steps;
  }
  /* a knife back in its sheath, a spade folded and clipped back on the pack; then the rifle off its sling */
  const spade=what==='spade',site=spade?'etool':'sheath',tol=spade?T.etool:HM.tol.sheath,item={kind:spade?'spade':'knife',n:1};
  const H=held(u),gun=H.long==='hand'?'hold':H.long;
  if(spade){const c=motor2(m,'side','guard',T.collar);steps.push(kstep('fold',K.unfold+c.n*HM.correct,['guard','guard'],['side','guard'],[gun,gun],{look:c.n>0,n:c.n,e:c.e,nh:'L',item}));}
  const a=motor2(m,'guard',site,tol);
  steps.push(kstep('back',a.T,['guard',site],['side','side'],[gun,gun],{item}));
  steps.push(kstep('in',(spade?K.unclip:K.snap)+a.n*HM.correct,[site,site],['side','side'],[gun,gun],{look:!spade&&a.n>0,n:a.n,e:a.e,fx:'stowed'}));
  mount(m,steps,site,gun);
  return steps;
 }
 if(act==='tube'){
  /* the launcher off his back (found by feel), over his head, onto the shoulder, and the sights flipped up */
  const r=motor(m,'side','tubeBack',HM.tol.sling),s=motor(m,'side','eye',T.latch);
  steps.push(kstep('reach',r.T+HM.grasp+r.n*HM.correct,['side','tubeBack'],['side','tubeBack'],['back','back'],{n:r.n,e:r.e}));
  steps.push(kstep('lift',motor2(m,'tubeBack','over').T,['tubeBack','over'],['tubeBack','over'],['back','over'],{flow:true}));
  steps.push(kstep('shoulder',motor(m,'over','eye').T,['over','eye'],['over','eye'],['over','hold'],{held:{long:'hand'}}));
  steps.push(kstep('sights',K.sights+s.n*HM.correct,['eye','eye'],['eye','eye'],['hold','hold'],{look:true,n:s.n,e:s.e,fx:'tubeUp'}));
  return steps;
 }
 if(act==='aid'){
  /* His first-aid kit off the back of his belt (by feel), or the tourniquet off his shoulder strap, its tab pulled, and
     to the limb: his own, or a mate's, knelt beside him. medical.js's care starts at the end. */
  const tq=!!arg.tq,site=tq?'tq':'ifak',item={kind:tq?'tourniquet':'ifak',n:1};
  const [r,,gun]       =lead(u,m,steps);const g=[gun,gun];
  const mate=!arg.self&&arg.patient!=null,to=mate?'body:'+arg.patient+':compress':'low';
  if(mate)steps.push(kstep('kneel',bodyT(u,m,'kneel'),[r,r],['side','side'],g,{body:true,stoop0:0,stoop:1}));
  const sp=mate?1:0,a=motor2(m,r,site,HM.tol.pouch);
  steps.push(kstep('reach',a.T,[r,site],['side','side'],g,{stoop0:sp,stoop:sp}));
  steps.push(kstep('out',HM.grasp+K.tab+a.n*HM.correct,[site,site],['side',site],g,{look:!tq&&a.n>0,n:a.n,e:a.e,item,stoop0:sp,stoop:sp,fx:'out'}));
  steps.push(kstep('place',motor2(m,site,to).T,[site,to],[site,to],g,{look:true,item,stoop0:sp,stoop:sp,fx:'aid'}));
  return steps;
 }
 if(act==='strip'){
  /* Knelt at the body, each magazine out of the dead man's pouch and into one of his own, one by one. */
  const body=arg.body,mags=arg.mags||[];if(!body||!mags.length)return null;
  const [r0,,gun]       =lead(u,m,steps);
  steps.push(kstep('kneel',bodyT(u,m,'kneel'),[r0,r0],['side','side'],[gun,gun],{body:true,stoop0:0,stoop:1}));
  let r=r0;const own=arg.own|0;
  for(let i=0;i<mags.length;i++){
   const src='body:'+body.id+':'+pouchOf(mags[i].k),dst=pouchOf(own+i),item={kind:'mag',n:mags[i].rounds,weaponId:arg.weaponId||null};
   const a=motor2(m,r,src,HM.tol.pouch),b=motor2(m,src,dst,HM.tol.pouch);
   steps.push(kstep('reach',a.T,[r,src],['side','side'],[gun,gun],{stoop0:1,stoop:1}));
   steps.push(kstep('out',HM.grasp+K.flap+a.n*HM.correct,[src,src],['side',src],[gun,gun],{look:true,n:a.n,e:a.e,item,stoop0:1,stoop:1}));
   steps.push(kstep('stow',b.T+b.n*HM.correct,[src,dst],['side','side'],[gun,gun],{look:b.n>0,n:b.n,e:b.e,item,stoop0:1,stoop:1,fx:'strip',i}));
   r=dst;
  }
  steps.push(kstep('rise',bodyT(u,m,'rise'),[r,r],['side','side'],[gun,gun],{body:true,stoop0:1,stoop:0}));
  mount(m,steps,r,gun);
  return steps;
 }
 if(act==='pass'){
  /* Hand to hand between two men standing close: the giver's support hand from his pouch to the taker's hand, the
     taker's support hand to his own pouch; both keep the firing hand on the gun. The giver's plan is made first; the
     taker's waits on it (arg.ends: when each magazine reaches the meeting point). */
  const H=held(u),gun=H.long==='hand'?'hold':H.long;
  if(arg.give){
   const to=arg.to;let l='grip';
   for(let i=0;i<arg.n;i++){
    const src=pouchOf((arg.own|0)-1-i),meet='body:'+to.id+':handL',item={kind:'mag',n:arg.rounds||0};
    const a=motor2(m,l,src,HM.tol.pouch),b=motor2(m,src,meet);
    steps.push(kstep('reach',a.T,['grip','grip'],[l,src],[gun,gun]));
    steps.push(kstep('out',HM.grasp+K.flap+a.n*HM.correct,['grip','grip'],[src,src],[gun,gun],{look:a.n>0,n:a.n,e:a.e,nh:'L',item}));
    steps.push(kstep('give',b.T,['grip','grip'],[src,meet],[gun,gun],{item,fx:'pass',i}));
    l=meet;
   }
   steps.push(kstep('back',motor2(m,l,'grip').T,['grip','grip'],[l,'grip'],[gun,gun]));
   return steps;
  }
  const from=arg.from,ends=arg.ends||[],sc=m.kit*(m.one?HM.oneHand:1)*(m.prone?HM.prone:1);let l='grip',c=rtOf(m);
  for(let i=0;i<ends.length;i++){
   const meet='body:'+from.id+':handR',dst=pouchOf((arg.own|0)+i),item={kind:'mag',n:arg.rounds||0};
   const a=motor2(m,l,meet),b=motor2(m,meet,dst,HM.tol.pouch),take=a.T+HM.grasp;
   const wait=Math.max(0,ends[i]-c-take*sc);
   if(wait>0){steps.push(kstep('wait',wait,['grip','grip'],[l,l],[gun,gun],{body:true}));c+=wait;}
   steps.push(kstep('take',take,['grip','grip'],[l,meet],[gun,gun],{item}));c+=take*sc;
   steps.push(kstep('stow',b.T+b.n*HM.correct,['grip','grip'],[meet,dst],[gun,gun],{look:b.n>0,n:b.n,e:b.e,nh:'L',item}));c+=(b.T+b.n*HM.correct)*sc;
   l=dst;
  }
  steps.push(kstep('back',motor2(m,l,'grip').T,['grip','grip'],[l,'grip'],[gun,gun]));
  return steps;
 }
 if(act==='pickup'){
  /* A weapon off the ground: his own broken or empty one let go first, a stoop (a knee if he is being shot at), the
     grip found, lifted into his hands, and checked: a press-check, and on a weapon he does not know the controls found
     first (the magazine release, the safety), looking. */
  const it=arg.item;if(!it)return null;
  const H=held(u),k=arg.know==null?1:clamp(arg.know,0,1),low=arg.kneel?1:.5;
  let r='grip',gun=H.long==='hand'?'hold':H.long;
  if(u.activeSlot==='secondary'){
   /* on his pistol: it goes back in the holster first */
   const key=holsterKeyOf(u),hs=holsterSite(key),ret=motor(m,'eye',hs,HM.tol.holsterMouth);
   steps.push(kstep('retract',ret.T,['eye',hs],['eye','side'],['hand','hand'],{item:{kind:'pistol',weaponId:u.weaponId||null,n:u.rounds||0}}));
   steps.push(kstep('holster',devT(key,m)*.5+ret.n*HM.correct,[hs,hs],['side','side'],['holster','holster'],{look:ret.n>0,n:ret.n,e:ret.e,held:{pistol:'holster'}}));
   r=hs;
  }
  if(arg.discard){
   steps.push(kstep('discard',HM.let+motor2(m,r,'ground').T,[r,'ground'],['grip','ground'],[gun,'ground'],{stoop0:0,stoop:.5,held:{long:'none'},fx:'discard'}));
   r='ground';gun='ground';
  }else if(H.long==='hand'&&u.activeSlot!=='secondary'){
   steps.push(kstep('let',HM.let,['grip','grip'],['grip','side'],['hold','hang'],{held:{long:'hang'}}));r='side';
  }
  const s0=arg.discard?.5:0;
  steps.push(kstep('stoop',bodyT(u,m,low>=1?'kneel':'bend'),[r,r],['side','side'],[gun,gun],{body:true,stoop0:s0,stoop:low}));
  const g=motor2(m,r==='ground'?'side':r,'ground',T.ground),item={kind:it.kind,weaponId:it.weaponId,n:it.n};
  steps.push(kstep('reach',g.T,[r,'ground'],['side','ground'],[gun,gun],{look:true,stoop0:low,stoop:low}));
  steps.push(kstep('grip',HM.grasp+g.n*HM.correct,['ground','ground'],['ground','ground'],[gun,gun],{look:true,n:g.n,e:g.e,item,stoop0:low,stoop:low}));
  steps.push(kstep('lift',motor2(m,'ground','grip').T,['ground','grip'],['ground','grip'],['ground','hold'],{item,stoop0:low,stoop:0,held:{long:'hand'},fx:'take'}));
  /* the controls he does not know: each found, the hand's error against a small catch growing with his ignorance */
  const c=motor(m,'grip','well',T.control*(.25+.75*k));
  steps.push(kstep('check',K.check+(1-k)*2*K.find+c.n*HM.correct,['grip','well'],['grip','grip'],['hold','hold'],{look:true,n:c.n,e:c.e}));
  return steps;
 }
 if(act==='mags'){
  /* Magazines off the ground (out of a weapon he leaves lying, or from a box), each into one of his pouches. */
  const n=arg.n|0;if(n<=0)return null;
  const crate=!!arg.crate,low=crate?.5:1,k=arg.know==null?1:clamp(arg.know,0,1);
  const [r0,,gun]       =lead(u,m,steps);let r=r0;
  steps.push(kstep('stoop',bodyT(u,m,low>=1?'kneel':'bend'),[r,r],['side','side'],[gun,gun],{body:true,stoop0:0,stoop:low}));
  for(let i=0;i<n;i++){
   const dst=pouchOf((arg.own|0)+i),item={kind:'mag',n:arg.rounds||0,weaponId:arg.weaponId||null};
   const a=motor2(m,r,'ground',HM.tol.pouch),b=motor2(m,'ground',dst,HM.tol.pouch);
   const rel=arg.fromGun&&i===0?(1-k)*K.find:0;
   steps.push(kstep('reach',a.T,[r,'ground'],['side','side'],[gun,gun],{stoop0:low,stoop:low}));
   steps.push(kstep('out',HM.grasp+rel+a.n*HM.correct,['ground','ground'],['side','ground'],[gun,gun],{look:true,n:a.n,e:a.e,item,stoop0:low,stoop:low}));
   steps.push(kstep('stow',b.T+b.n*HM.correct,['ground',dst],['side','side'],[gun,gun],{look:b.n>0,n:b.n,e:b.e,item,stoop0:low,stoop:low,fx:'mag',i}));
   r=dst;
  }
  steps.push(kstep('rise',bodyT(u,m,'rise'),[r,r],['side','side'],[gun,gun],{body:true,stoop0:low,stoop:0,fx:crate?'crate':null}));
  mount(m,steps,r,gun);
  return steps;
 }
 return null;
}
/* Seconds the plan takes, and nothing written. */
P.handsPlanT=function(u     ,act     ,arg     ){const s=this.handsPlan(u,act,arg);if(!s)return 0;let T=0;for(const x of s)T+=x.T;return T;};

/* ---- starting, advancing, ending ----------------------------------------------------------------------------------- */
/* Fixes 6.7.6 (S.actLegsModel): what his legs can do during a step (locomotion.js caps his speed at u.hands.legV): stand,
   knelt or bent to the ground or a body, giving first aid, or in a pass (both men, until it is done): 0; go slowly while
   his hands do fine work at the muzzle or at a grenade's ring: AL.slow; walk on (a magazine, a draw, a sling): null. */
function legsOf(h     ,s     ){
 if(!s)return null;
 /* (fumbleModel: the second reach after a magazine knocked out of his fingers is made looking, and standing; a man who
    fumbled one in the last minute stops to change the next) */
 if(FM.on===true&&(s.again||h.still))return 0;
 /* (The throw 7.205) and throwing: the stride and the turn of the hips are the throw's own (throwing.ts) */
 if(s.stoop>0||s.stoop0>0||h.act==='pass'||h.act==='strip'||h.act==='aid'||h.act==='throw'||STILL_ACTS[h.act])return 0;
 if(h.act==='bayonet'&&s.ph!=='mount'||h.act==='grenade'&&s.ph==='pin'||h.act==='stow'&&h.arg&&h.arg.what==='bayonet'&&s.ph!=='mount')return AL.slow;
 return null;
}
function busy(sim     ){return sim._handsBusy||(sim._handsBusy=[]);}
function begin(sim     ,u     ,act     ,steps     ,extra     ){
 const t=sim.time;let c=t;
 for(const s of steps){s.t0=c;c+=s.T;s.t1=c;}
 const h     ={act,steps,i:0,T0:t,T1:c,commit:steps.findIndex((s     )=>s.commit)};
 if(extra)Object.assign(h,extra);
 /* Fixes 6.7.6: a switch that loads (reloadBackModel) carries its change's system, figure, and where the change starts */
 if(act==='switch'&&rbOn()){const k=steps.findIndex((s     )=>s.rl);if(k>=0){h.rl=true;h.rlFrom=k;h.sys=steps[k].sys||null;h.Tb=steps[k].Tb;h.rounds=0;}}
 if(AL.on===true)h.legV=legsOf(h,steps[0]);
 u.hands=h;{const B=busy(sim);if(!B.includes(u))B.push(u);}
 HM.stats.acts[act]=(HM.stats.acts[act]||0)+1;
 /* (By hand 7.37.9) the chained strokes of the acts done (not of those only weighed, handsPlanT) */
 for(const s of steps){if(s.ov){HP.stats.flows++;HP.stats.flowS+=s.ov;}if(s.slow){HW.stats.loaded++;HW.stats.slowS+=s.slow;}}
 if(steps[0].look){u._eyesDown=steps[0].t1;HM.stats.eyesDownS+=steps[0].T;}
 return h;
}
/* Every act but a magazine (which keeps its own reloadUntil) holds the gates switchUntil already holds: no shot, no other
   choice of weapon; and his cooldown runs to the end of it, so nothing reloads under it (sim.js:204). */
P.handsStart=function(u     ,act     ,arg     ){
 /* (By hand 7.37.9) the handset comes down for anything else his hands must do; what he had still to say he says again
    once they are free */
 if(on()&&u&&u.hands&&u.hands.act==='radio'&&act!=='radio')radioYield(this,u,u.hands);
 /* (Alive aboard) a soldier aboard a vehicle (held off the field in his seat: crewmen.ts) acts while his seat has him
    able (S.aboardAble) */
 if(!on()||!u||!(u.alive||ableAboard(this,u))||u.hands)return 0;
 const steps=this.handsPlan(u,act,arg);if(!steps||!steps.length)return 0;
 const h     =begin(this,u,act,steps,{to:act==='switch'?arg:null,vid:act==='take'&&arg?arg.id:null});
 if(KIT_ACTS[act])h.arg=arg||null;
 /* (Fixes 6.7.6 review, actLegsModel: the first step's legs again now that the act's argument is on it; begin() read
    them before, and a bayonet coming off walked on through its first step) */
 if(AL.on===true&&KIT_ACTS[act])h.legV=legsOf(h,steps[0]);
 /* the arms are the act's: a live blow or guard of his body (body.js) is ended first, so the two never fight over them */
 const bp=u._bp;if(bp&&bp.plan&&bp.until>this.time&&bp.plan.kind!=='recover'&&this.bodyIntent)this.bodyIntent(u,'recover',{at:this.time});
 if(AI.on===true&&KIT_ACTS[act])h.was=u.intent||'';
 if(act!=='take'){
  u.switchUntil=h.T1;u.cooldown=Math.max(u.cooldown||0,h.T1-this.time);u.aimTarget=null;u.burstRemaining=0;
  u.intent=act==='switch'?(arg==='secondary'?'Drawing his pistol':'Back to his '+(u.primaryWeapon&&isTube(u.primaryWeapon.weapon,u.primaryWeapon.weaponId)?'launcher':'rifle')):
   act==='sling'?'Slinging his rifle to lift':act==='let'?'Letting his rifle hang to climb':act==='unsling'?'Taking his rifle off his back':KIT_INTENT[act]||'Taking up his rifle';
 }
 if(AI.on===true&&KIT_ACTS[act])h.said=u.intent;
 return h.T1-this.time;
};
const KIT_INTENT     ={check:'Checking his rifle',door:'Opening the door',radio:'On the radio',grenade:'Getting a grenade out',knife:'Drawing his knife',spade:'Taking his spade off his pack',bayonet:'Fixing his bayonet',
 stow:'Putting it away',tube:'Bringing the launcher up off his back',aid:'Getting his first-aid kit out',strip:"Taking a casualty's magazines",
 pass:'Passing magazines',pickup:'Picking up a weapon',mags:'Picking up magazines'};
function held(u     ){return u._handsHeld||(u._handsHeld={long:u.activeSlot==='secondary'?'back':'hand',pistol:u.activeSlot==='secondary'?'hand':'holster'});}
function endStep(sim     ,u     ,h     ,s     ){
 if(s.held)Object.assign(held(u),s.held);
 HM.stats.corrections+=s.n||0;
 if(s.commit){
  if(h.act==='switch')commitSwitch(sim,u,h);
  else if(h.act==='take'&&sim.msDaggerCommit)sim.msDaggerCommit(u,h.vid!=null?sim.unitById(h.vid):null,h.T1);
 }
 if(s.fx==='fumble'){fumbled(sim,u,h);return;}
 if(s.fx&&sim.kitStepEnd)sim.kitStepEnd(u,h,s);
 if(h.act==='reload'&&!h.retention&&!h.keep&&(s.ph==='drop'||s.ph==='out')&&sim.kitDropMag)sim.kitDropMag(u,h);
 /* (Using it 7.233) the empty kept: in his hand once it is out of the well, in his dump pouch once he lets go of it */
 if(h.act==='reload'&&h.keep){if(s.ph==='strip'||s.ph==='out')h.emptyIn=true;else if(s.ph==='dump'){h.emptyIn=false;if(sim.kitDumpMag)sim.kitDumpMag(u,h);}}
 if(h.act==='reload'&&s.ph==='seat'){u.rounds=h.rounds;h.seated=true;}
 /* Fixes 6.7.6: the change inside a switch back (reloadBackModel): the empty falls, the rounds go in at the seat */
 if(h.rl&&s.rl){
  if(s.ph==='drop'&&h.rlTaken&&sim.kitDropMag)sim.kitDropMag(u,h);
  if((s.ph==='seat'||s.ph==='load')&&h.rlTaken){u.rounds=h.rounds;h.seated=true;}
 }
 if(h.act==='reload'&&s.ph==='stow')HM.stats.stowed++;
}
const baseSwitch=P.switchWeapon;
function commitSwitch(sim     ,u     ,h     ){
 const t=sim.time,next=h.to==='primary'?u.primaryWeapon:u.sidearm;
 const nc=next?Math.max(0,(next.cooldown||0)-(t-(next.stowedAt??t)),(next.reloadUntil||0)-t):0;
 const ok=baseSwitch.call(sim,u,h.to);
 if(!ok)return;
 /* The whole old chain has run (the pouches swapped, police and pistols): its 0.65 s and its safety sweep are steps
    here already, so the lockout is the act's own end. */
 u.switchUntil=h.T1;u.cooldown=Math.max(nc,h.T1-t);u.aimTarget=null;u.burstRemaining=0;
 if(h.rl)loadAtCommit(sim,u,h,nc);
}
/* Fixes 6.7.6 (S.reloadBackModel): the rifle in his hand, the magazine out of its pouch by the whole chain a change on its
   own runs (the fullest first, the pool, practice, the sound, the die where the fumble model is off), and the steps of
   the change re-timed to that chain's figure (his hands that moment) as a change on its own is. Nothing came out after
   all, or the gun is not empty: the rest is the plain mount. */
function retime(h     ,from     ){let c=from>0?h.steps[from-1].t1:h.T0;for(let j=from;j<h.steps.length;j++){const s=h.steps[j];s.t0=c;c+=s.T;s.t1=c;}h.T1=c;}
function loadAtCommit(sim     ,u     ,h     ,nc     ){
 const t=sim.time;
 let got=0,Tb=0;
 if(!((u.rounds||0)>0)){baseReload.call(sim,u);got=u.rounds||0;Tb=Math.max(0,(u.reloadUntil||0)-t);u.rounds=0;}
 if(got>0){
  h.rounds=got;h.rlTaken=true;FX.reloadBack++;
  if(Tb>0)for(let j=h.i+1;j<h.steps.length;j++){const x=h.steps[j];if(x.rl&&x.k!=null){x.T=x.k*Tb+x.add;if(x.k>0)x.mv=x.k*Tb;}}
  h.Tb=Tb;
  const p=h.steps.findIndex((x     ,j     )=>j>h.i&&x.rl&&x.ph==='pouch');h.outAt=p>=0?p:h.i;
 }else{
  const m=manOf(sim,u),at=h.steps[h.commit].R[1],f=(m.one?HM.oneHand:1)*(m.prone?HM.prone:1);
  h.steps.length=h.i+1;h.rl=false;
  h.steps.push(step('mount',motor(m,at,'grip').T*m.kit*f,'gun','gun',[at,'hold']));
 }
 retime(h,h.i+1);
 u.reloadUntil=h.rl?h.T1:Math.min(u.reloadUntil||0,t);u.switchUntil=h.T1;u.cooldown=Math.max(nc,h.T1-t);
 FX.reloadBackT+=h.T1-h.T0;
}
/* Fixes 6.7.6 (S.fumbleModel): the magazine knocked out of his fingers at the well lies at his feet with its rounds
   (kit.js), and the next comes out of the pouch by the chain again, as the die's own path took it; the act keeps its
   times. None left: the change ends here and the gun is empty. */
function fumbled(sim     ,u     ,h     ){
 const t=sim.time,lost=h.rounds|0;
 (sim._fumbleAt||(sim._fumbleAt=new Map())).set(u.id,t);
 FX.drops++;{const b=bandOf(sim,u);FX.dropBand[b]=(FX.dropBand[b]||0)+1;}
 if(sim.kitDropFumbled)sim.kitDropFumbled(u,lost);
 sim.recordPersonal?.(u,'Dropped a magazine with '+lost+' rounds in it.');
 const ru=u.reloadUntil,cd=u.cooldown,it=u.intent;
 h.rounds=0;u.rounds=0;baseReload.call(sim,u);
 const got=u.rounds||0;u.rounds=0;u.reloadUntil=ru;u.cooldown=cd;
 if(got>0){h.rounds=got;h.outAt=h.i+1;u.intent='Fumbled the magazine: reaching for another';return;}
 h.steps.length=h.i+1;h.T1=t;u.reloadUntil=t;u.cooldown=Math.min(u.cooldown||0,.2);if(h.act==='switch')u.switchUntil=t;
 u.intent=it&&/ammunition/i.test(u.intent)?u.intent:'Fumbled his last magazine';
}
function done(sim     ,u     ,h     ){
 u.hands=null;u._handsAt=sim.time;
 /* The sights are found again from nothing after a change of weapon (weapons.js charges a full aim): what the other
    gun was pointed at is not where this one points. */
 if(h.act==='switch'){u.aimTarget=null;u.aimPoint=null;}
 const k=HM.practise[h.act];if(k&&sim.practise)sim.practise(u,'handling',k);
 if(KIT_ACTS[h.act]&&sim.kitDone)sim.kitDone(u,h);
 if(AI.on===true&&KIT_ACTS[h.act]&&h.said!=null&&u.intent===h.said)u.intent=h.was||'';
 awayIf(sim,u);
}
function awayIf(sim     ,u     ){
 const H=u._handsHeld;
 if(H&&u.activeSlot!=='secondary'&&H.long!=='hand'){const A=sim._handsAway||(sim._handsAway=[]);if(!A.includes(u))A.push(u);}
}
/* Cut short: by a fall, a man on him, death. What has moved stays where the last finished step left it; a magazine out
   of the pouch and not yet seated is lost; one still in the pouch goes back. */
function abort(sim     ,u     ,h     ){
 const t=sim.time;
 /* (By hand 7.37.9) a call cut short: what was not yet said is not heard, and what it carried does not arrive */
 if(h.act==='radio'&&!h.yielded)radioCut(sim,u,h);
 if((h.act==='reload'||h.rlTaken)&&!h.seated){
  const out=h.outAt!=null?h.outAt:h.steps.findIndex((s     )=>s.ph==='pouch');
  if(h.i>out){HM.stats.dropped++;sim.recordPersonal?.(u,'Lost a magazine with '+h.rounds+' rounds in it.');}
  else if(u.magazines){u.magazines.push({rounds:h.rounds,size:sim.magazineSize?sim.magazineSize(u):h.rounds});}
  sim.syncReserve?.(u);
  u.reloadUntil=t;
 }
 if(KIT_ACTS[h.act]&&sim.kitAbort)sim.kitAbort(u,h);
 /* (Using it 7.233) an empty in his hand on its way to his dump pouch falls */
 if(h.act==='reload'&&h.keep&&h.emptyIn&&sim.kitDropMag){h.emptyIn=false;sim.kitDropMag(u,h);}
 HM.stats.aborts++;
 u.hands=null;u.switchUntil=Math.max(u.switchUntil||0,t+.2);u.cooldown=Math.min(u.cooldown||0,.2);
 /* (By hand 7.37.9) a call ended early frees his gun now, not when the call would have ended: put down for something
    else his hands must do, at once; cut short, as any act is */
 if(h.act==='radio')u.switchUntil=h.yielded?t:t+.2;
 if(h.act==='take'){const f=sim.meleeFight?sim.meleeFight(u):null;if(f)f.busyUntil=Math.min(f.busyUntil||0,t+.2);}
 /* a draw given up before the commit: his pistol was never out of his hand's reach, and he has it (a simplification) */
 if(h.act==='switch'&&h.i<=h.commit&&u.activeSlot==='secondary'&&u._handsHeld)u._handsHeld.pistol='hand';
 awayIf(sim,u);
}
/* (At the consoles 7.106) or in his seat aboard an aircraft on station (aew-crew.ts: u.aboardAew) */
const ableAboard=(sim     ,u     )=>!!(u&&!u.alive&&(u.mounted!=null||u.aboardAew!=null)&&S.aboardAble&&S.aboardAble(sim,u));
function stopped(sim     ,u     ,h     ){
 if(!(u.alive||ableAboard(sim,u))||u.incapacitated)return true;
 if((u.downUntil||0)>sim.time)return true;
 return h.act!=='take'&&!!(u.melee&&u.melee.grappledBy!=null);
}
function advance(sim     ,B     ){
 const t=sim.time;let w=0;
 for(let r=0;r<B.length;r++){
  const u=B[r],h=u.hands;
  if(!h)continue;
  if(stopped(sim,u,h)){abort(sim,u,h);continue;}
  const S1=h.steps;
  while(h.i<S1.length&&t>=S1[h.i].t1){
   endStep(sim,u,h,S1[h.i]);h.i++;
   if(u.hands!==h)break;
   if(h.i<S1.length&&S1[h.i].look){u._eyesDown=S1[h.i].t1;HM.stats.eyesDownS+=S1[h.i].T;}
   if(AL.on===true)h.legV=legsOf(h,S1[h.i]);
  }
  if(u.hands!==h)continue;
  if(h.i>=S1.length){done(sim,u,h);continue;}
  B[w++]=u;
 }
 B.length=w;
}
/* A man whose long gun is not in his hands while it is the weapon he has out (an act cut short, a carry ended) takes it
   up again as soon as his hands are free. */
function away(sim     ,A     ){
 let w=0;
 for(let r=0;r<A.length;r++){
  const u=A[r],H=u._handsHeld;
  if(!u.alive||!H||H.long==='hand'||u.activeSlot==='secondary')continue;
  /* (Over the snow 7.281) a man on skis has his poles in his hands and his rifle on his back: he takes it up when he
     has something to shoot (handsGate), not because his hands are free */
  if(H.long==='back'&&S.snowGait&&S.snowGait(u)==='ski')continue;
  /* (Footing 7.282) nor does a man scrambling with his hands on the ground, or with his ice axe in his hand (steep.ts): it
     comes up when he has his feet, or when the axe is away.
     (7.319) He stays on this list until then (steep.ts S.steepModel.takeUp). Dropped from it, as 7.282 had him, his rifle
     stayed on his back once his feet held him or he lay down, until he next tried to shoot: on a woodland battle men lying
     at their fire positions on a ditch's bank, the enemy reported in front of them, never took it up. */
  if(H.long==='back'&&S.footHands&&(S.footHands(u)||u.climbKit&&u.climbKit.axeOut)){if(S.steepModel&&S.steepModel.takeUp===true)A[w++]=u;continue;}
  /* (7.320) nor a rifle let hang for a bank's scramble on both hands (steep.ts S.steepModel.grip): up by a regrip when
     his feet hold him */
  if(H.long==='hang'&&S.footHands&&S.footHands(u)&&S.steepModel&&S.steepModel.grip&&S.steepModel.grip.on===true){A[w++]=u;continue;}
  const K=u.kit;
  if(kitOn()){
   if(K&&(K.hand||K.longDown!=null||K.tubeStowed||H.long==='none'))continue;
   /* still treating: most men have no u.kit (the aid act makes none), and took the rifle up mid-care */
   if(u.treating!=null){A[w++]=u;continue;}
  }
  /* not while a man is on him or he is down: he would start and be stopped again every step */
  if(u.hands||u.dragging!=null||u.carryingFor!=null||u.incapacitated||(u.downUntil||0)>sim.time||u.melee&&u.melee.grappledBy!=null){A[w++]=u;continue;}
  sim.handsStart(u,H.long==='back'?'unsling':'regrip');
  if(!u.hands)A[w++]=u;
 }
 A.length=w;
}
/* Every remaining step now (tests). */
P.handsFinish=function(u     ){
 const h=u&&u.hands;if(!h)return;
 while(h.i<h.steps.length&&u.hands===h){endStep(this,u,h,h.steps[h.i]);h.i++;}
 if(u.hands===h)done(this,u,h);
 const B=this._handsBusy;if(B){const i=B.indexOf(u);if(i>=0)B.splice(i,1);}
};
/* (At the consoles 7.106) The acts moved on to now, as a battle's step moves them (tests and tools that step parts of a
   battle by hand). */
P.handsAdvance=function(){const B=this._handsBusy;if(on()&&B&&B.length)advance(this,B);};
/* (At the consoles 7.106) What his hands are at put down now, as any act cut short is (a man settling his headset who
   must take his trackball) */
P.handsAbort=function(u     ){const h=u&&u.hands;if(h)abort(this,u,h);};

const baseStep=P.step;
P.step=function(dt     ){
 if(on()&&!this.result){
  const B=this._handsBusy;if(B&&B.length)advance(this,B);
  const A=this._handsAway;if(A&&A.length)away(this,A);
  const RW=this._radioWait;if(RW&&RW.length)radioWaiting(this,RW);
 }
 return baseStep.call(this,dt);
};

/* ---- changing weapons ---------------------------------------------------------------------------------------------- */
/* The act, not the lockout. Called again toward the slot the act is already going to (withdraw.js and fire-modes.js
   ask every think), it does nothing and says yes; toward the slot he is leaving, before the commit, he stops and takes
   up again what he had; after the commit he finishes the draw first. Out of a magazine change, the change is given up.
   `why` 'notWorth' (the launcher against the infected) bars that weapon against that kind until something else comes. */
P.switchWeapon=function(u     ,slot     ,why     ){
 if(!on()||!u||u.vehicle||u.zombie||u.noFirearm||this.time===0||this._handsInstant)return baseSwitch.call(this,u,slot);
 if(why==='notWorth'&&slot==='secondary')u._handsBar={slot:'primary',kind:'zombie'};
 if(u.hands&&u.hands.act==='radio')radioYield(this,u,u.hands);   // (By hand 7.37.9: the handset down for his other gun)
 const h=u.hands;
 if(h&&h.act==='switch'){
  if(h.to===slot)return true;
  if(h.i<=h.commit&&slot===u.activeSlot){abort(this,u,h);return true;}
  return false;
 }
 if(h&&h.act!=='reload')return false;
 if(u.kit&&u.kit.hand&&kitOn())return false;
 this.initCombatOptions(u);
 if(u.activeSlot===slot||!['primary','secondary'].includes(slot))return baseSwitch.call(this,u,slot);
 const next=slot==='primary'?u.primaryWeapon:u.sidearm;if(!next)return false;
 if(!this.handsPlan(u,'switch',slot))return baseSwitch.call(this,u,slot);
 if(h)abort(this,u,h);
 return this.handsStart(u,'switch',slot)>0||baseSwitch.call(this,u,slot);
};
/* The officer at his car's trunk changes guns as data (the trunk gun waits for its own edition). */
const baseArmUp=P.policeArmUp;
if(baseArmUp)P.policeArmUp=function(u     ,gun     ){
 if(!on())return baseArmUp.call(this,u,gun);
 if(u&&u.hands)return false;
 this._handsInstant=true;try{return baseArmUp.call(this,u,gun);}finally{this._handsInstant=false;}
};

/* ---- a magazine ---------------------------------------------------------------------------------------------------- */
/* Which system the gun has, for a change in phases: a pistol's release (button, or at the heel), a rifle's button. A belt,
   a tube, a launcher and a revolver keep today's single span. */
function systemOf(u     ){return systemOfW(u.weapon,u.weaponId);}
function systemOfW(weapon     ,id     ){
 const w=W[id];
 if(!w||w.revolver||!(w.magazine>1)||w.magazine>=50||weapon==='MG'||weapon==='AT'||weapon==='SHOTGUN'||weapon==='BREACHER'||id==='shotgun'||id==='r870')return null;
 const rel=w.pistol&&w.pistol.release;
 return rel&&rel!=='button'?'heel':'button';
}
/* Does a change of this man's gun go in phases here (malfunctions.js asks, so that its die is not rolled on what the
   reach at the well already decides)? The same conditions as reloadWeapon below. */
S.handsPhased=function(sim     ,u     ){return on()&&!!u&&!u.vehicle&&!u.zombie&&!u.noFirearm&&sim.time!==0&&!!systemOf(u);};

/* ---- Fixes 6.7.6: the reach to the well, from the pouch the magazine is in ----------------------------------------- */
/* The pouch his hand goes to: the one that empties as it comes out (kit.js shows u.magazines[k] in pouch k, so the
   last full one), with the kit's pouches on him; else 6.7.2's one chest pouch. (kit.js puts its sites in the table
   whether its model is on or not, so the kit's own switch is asked, not the site.) */
function pouchFor(n     ){
 if(!(FM.on===true&&kitOn()&&SITE.magPouch0))return 'pouchChest';
 return 'magPouch'+Math.max(0,Math.min(5,(n|0)-1));
}
/* (Using it 7.233) the magazines in his pouches (one in his pack, kit-use.ts's m.inPack, is not) */
function pouched(L     ){let n=0;if(L)for(let i=0;i<L.length;i++)if(L[i]&&!L[i].inPack)n++;return n;}

/* ---- Using it 7.233: THE EMPTY, KEPT OR LET FALL ------------------------------------------------------------------------

   At a button release the empty falls free as his thumb presses it, while his support hand is already on its way to the
   pouch (the drill's 'drop'); it lies at his feet (kit.ts kitDropMag, a falling body: things.ts). Kept, his support hand
   goes to the well first and takes the empty out as it comes free (strip: the reach and the grip), puts it in his dump
   pouch on his belt and lets go (dump: the reach, the fingers opened over its mouth, a correction if he misses the mouth),
   and goes on from there to the full one. At a heel catch his hand takes the empty out anyway (the drill's 'out'); kept, it
   goes to the dump pouch before the pouch. What keeping costs, over the drill's time, is those strokes, timed by his own
   places (outfit.ts), his skill and his fear as every reach is: about 0.6 s on the standard man.

   Whether he keeps it is his state, nothing else: he keeps it when he believes he has the time. Nothing of the enemy in his
   sight, and the quiet so far (since he last saw one, was shot at, or had a round go by him: u._lastSeenAt, u.shotAtAt,
   u.nearMissAt) at least as long as the keeping takes: a quiet he expects to last as long again as it has (the launcher's
   own rule, kit.ts LK.repay). Not while he is too frightened for fine work (body.js's fear at half or more: Grossman's band
   from 145 beats a minute, the fumble model's own), not if he has never learnt the drill (his handling under DP.drill: the
   release drops it and he lets it go), not with his dump pouch full. Under fire the same man lets it fall. No die. */
const DP     =S.dumpDrillModel={on:true,drill:.15,fear:.5,mouth:.06,
 stats:{kept:0,fell:0,why:{seen:0,quiet:0,fear:0,drill:0,full:0,none:0}}};
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('dumpDrillModel'))L.push('dumpDrillModel');}
function keepEmpty(sim     ,u     ,m     ,sys     ,well     ,pouch     ){
 if(DP.on!==true||!m.dump){DP.stats.why.none++;return null;}
 const W0=DP.stats.why;
 if((u.dumped?u.dumped.length:0)>=(S.outfitModel&&S.outfitModel.dumpCap||5)){W0.full++;return null;}
 if(m.skill<DP.drill){W0.drill++;return null;}
 if(m.fear>=DP.fear){W0.fear++;return null;}
 if(u.seen&&u.seen.length){W0.seen++;return null;}
 const f=(m.one?HM.oneHand:1)*(m.prone?HM.prone:1),sc=m.kit*f,d=motor(m,well,'dump',DP.mouth);
 const from=sys==='heel'?well:'guard';
 const strip=sys==='heel'?0:motor(m,'guard',well).T+HM.grasp;
 const extra=(strip+d.T+HM.let+d.n*HM.correct+motor(m,'dump',pouch).T-motor(m,from,pouch).T)*sc;
 const t=sim.time,quiet=t-Math.max(u._lastSeenAt??-1e9,u.shotAtAt??-1e9,u.nearMissAt??-1e9);
 if(quiet<extra){W0.quiet++;return null;}
 return{extra,quiet,d};
}
S.handsKeepEmpty=(sim     ,u     )=>{const m=manOf(sim,u),sys=systemOf(u);return sys?keepEmpty(sim,u,m,sys,isPistol(u.weapon,u.weaponId)?'pistolWell':'well',pouchFor(pouched(u.magazines))):null;};
const bandOf=(sim     ,u     )=>{const k=sim.skill?sim.skill(u,'handling'):.5;return k<.4?'untrained':k<.7?'trained':'elite';};
/* The magazine knocked out of his fingers: the reach's error past the well's edge, against his pinch (FM, above). */
function lets(m     ,a     ,tol     ){
 if(!(FM.on===true)||!(a.e>tol))return false;
 return a.e/tol-1>(FM.g0+FM.gs*m.skill)*(1-FM.gf*m.fear)*(1-FM.tired*(m.fat||0));
}
/* How much wider this change's reach ends than a man standing still with both hands (FM, above). */
function reachCond(m     ){return FM.on===true?(1+FM.walk*Math.min((m.v||0)/HM.walk,FM.run))*(m.one?FM.one:1):1;}
/* A change's phases in the system's own order, each `k` of the change's figure Tb and `add` his own (his corrections at
   the well, the part-used magazine stowed). A dropped magazine: the first index ends in the knock (fx 'fumble': it is on
   the ground and another is out of the pouch), and he goes again, looking, the watched reach one correction nearer. */
function phases(m     ,sys     ,Tb     ,well     ,pouch     ,r0     ,keep      ){
 const f=(m.one?HM.oneHand:1)*(m.prone?HM.prone:1),idx=motor(m,pouch,well,HM.tol[well],reachCond(m)),drop=lets(m,idx,HM.tol[well]),out     =[];
 const ph=(name     ,k     ,add     ,x      )=>{const s     =step(name,k*Tb+add,null,null,null,x);s.k=k;s.add=add;if(s.mv==null)s.mv=k*Tb;s.sc=m.kit*f;s.pouch=pouch;out.push(s);return s;};
 /* (Using it 7.233) HIS OWN POUCH. The gun's figure Tb is the drill's, its magazine in a pouch at the middle of his chest
    (6.7.2's one pouch, pouchChest, on the standard man's carrier). On him the magazine comes out of the pouch it is in, where
    his outfit has it, and his hand's way from the fore-end (guard) to it and from it to the well is timed as every reach is:
    a pouch farther round him costs its own time over the drill's, a nearer one saves a little (at most half the phase).
    An empty kept (keepEmpty) sends the hand to the pouch from his dump pouch, not from the fore-end. */
 let dP=0,dI=0;
 if(m.sites&&m.sites.sites[pouch]&&SITE.pouchChest&&SITE.guard){
  dP=(motor(m,keep?'dump':'guard',pouch).T-motor(m,'guard','pouchChest').T)*m.kit*f;
  dI=(motor(m,pouch,well).T-motor(m,'pouchChest',well).T)*m.kit*f;
 }
 const kP=HM.reloadPhases[sys].find((x     )=>x[0]==='pouch')[1],aP=Math.max(-.5*kP*Tb,dP);
 /* (Using it 7.233) the empty kept: out of the well into his hand, and into his dump pouch */
 const sc=m.kit*f,dumpStep=()=>{const d=keep.d;ph('dump',0,(d.T+HM.let+d.n*HM.correct)*sc,{n:d.n,e:d.e,mv:d.T*sc,look:d.n>0,nh:'L'});};
 for(const [p,k] of HM.reloadPhases[sys]){
  const aI=p==='index'?Math.max(-.5*k*Tb,dI):0;
  if(p==='drop'&&keep){const r=motor(m,'guard',well);ph('strip',k,(r.T+HM.grasp)*sc,{mv:k*Tb+r.T*sc});dumpStep();}
  else if(p==='out'&&keep){ph(p,k,0);dumpStep();}
  else if(p==='index'&&drop){
   ph('index',k,aI,{fx:'fumble',look:false,mv:k*Tb+aI});
   ph('pouch',kP,aP,{look:true,again:true,mv:kP*Tb+aP});
   const n2=Math.max(0,idx.n-1);ph('index',k,aI+n2*HM.correct*m.kit*f,{look:true,n:n2,e:idx.e/2,again:true,mv:k*Tb+aI});
  }else if(p==='index'&&idx.n)ph(p,k,aI+idx.n*HM.correct*m.kit*f,{look:true,n:idx.n,e:idx.e,mv:k*Tb+aI});
  else if(p==='index')ph(p,k,aI,{mv:k*Tb+aI});
  else if(p==='pouch')ph(p,k,aP,{mv:k*Tb+aP});
  else ph(p,k,0);
  if(p==='seat'&&r0>0){const st=motor(m,well,'pouchBelt',HM.tol.pouch);ph('stow',0,(st.T+HM.grasp+st.n*HM.correct)*m.kit*f,{n:st.n,e:st.e,mv:st.T*m.kit*f});}
 }
 out.n=idx.n;out.drop=drop;out.sites=m.sites||null;out.dP=dP;out.dI=dI;out.keep=keep||null;
 return out;
}
/* Fixes 6.7.6 (S.reloadBackModel): taking back a long gun that is empty, with a magazine for it, the magazine goes in as
   part of taking it up. With a rifle's release, the change's own phases after the hand has the rifle (the empty out, a
   full one from the pouch, indexed, seated, the base tapped, and 'ready', which is the mount into the shoulder); with a
   belt or a launcher, the mount and then its load as one span (6.7.2 keeps theirs whole too). Timed as a change on its
   own is, the gun's figure times his hands (the chain runs at the commit and the steps are re-timed to its figure); each
   step is marked rl and own (his hands are in it already). None if it has rounds in it or he has nothing to put in it. */
function loadSteps(sim     ,u     ,g     ,m     ,from     ){
 if(!g||(g.rounds||0)>0)return null;
 const w=W[g.weaponId];if(!w||!(w.reload>0))return null;
 const mags=g.magazines;if(!(mags?mags.some((x     )=>x.rounds>0&&!x.inPack):(g.reserveRounds||0)>0))return null;
 const Tb=w.reload*(sim.handlingFactor?sim.handlingFactor(u):1),sys=systemOfW(g.weapon,g.weaponId);
 let out     ;
 if(!sys){
  const f=(m.one?HM.oneHand:1)*(m.prone?HM.prone:1),mt=motor(m,from,'grip').T*m.kit*f;
  out=[step('mount',mt,'gun','gun',[from,'hold'],{own:true}),step('load',Tb,['grip','grip'],['grip','grip'],['hold','hold'],{own:true,rl:true})];
  out[0].k=0;out[0].add=mt;out[1].k=1;out[1].add=0;
 }else{
  out=phases(m,sys,Tb,isPistol(g.weapon,g.weaponId)?'pistolWell':'well',pouchFor(mags?mags.length:1),0);
  for(const s of out){s.own=true;s.rl=true;}
 }
 for(const s of out)if(s.rl){s.sys=sys;s.Tb=Tb;}
 return out;
}
const baseReload=P.reloadWeapon;
P.reloadWeapon=function(u     ){
 if(!on()||!u||u.vehicle||u.zombie||u.noFirearm||this.time===0)return baseReload.call(this,u);
 /* Never a second magazine while his hands are at the first, or on anything else; and none while a man has hold of
    him or he is down (it was started and stopped again every think, with the pouch's magazine each time). */
 if(u.hands&&u.hands.act==='radio')radioYield(this,u,u.hands);   // (By hand 7.37.9: the handset down for a magazine)
 if(u.hands||(u.downUntil||0)>this.time||u.melee&&u.melee.grappledBy!=null)return;
 /* nor into a rifle lying on the ground (kit.js): the magazine went into nothing, and was gone when he picked it up */
 if(kitOn()&&u.kit&&u.kit.longDown!=null&&u.activeSlot!=='secondary')return;
 const t=this.time,r0=u.rounds||0,out=baseReload.call(this,u);
 if(!(u.reloadUntil>t)||!(u.rounds>0))return out;
 const sys=systemOf(u);if(!sys)return out;
 /* The whole old chain has run: the magazine chosen, the pool, practice, the fumble, the sound. Its length (the gun's
    figure × his hands) is split into the system's phases, and only this man's corrections at the well are added; the
    rounds are in the gun at the end of the seat. With rounds left it is a retention change: the part-used magazine is
    stowed after the seat. */
 const Tb=u.reloadUntil-t,m=manOf(this,u),pis=isPistol(u.weapon,u.weaponId),well=pis?'pistolWell':'well';
 /* He has dropped one in the last minute: he does not try it on the move again; he stops and changes it standing. What
    the fumble taught him is kept on the sim, not on the man (as kit.js keeps what a man knows). */
 const fa=FM.on===true&&AL.on===true&&this._fumbleAt?this._fumbleAt.get(u.id):null,still=fa!=null&&t-fa<FM.mind;
 if(still)m.v=0;
 let steps     ;
 if(FM.on===true){
  /* Fixes 6.7.6: the reach from the pouch the magazine was in, and a magazine knocked out of his fingers (phases) */
  /* (Using it 7.233) the pouch it came out of counted among the magazines in his pouches only; the empty kept or let fall */
  const pch=pouchFor(pouched(u.magazines)+1),keep=r0>0?null:keepEmpty(this,u,m,sys,well,pch);
  if(r0===0){if(keep)DP.stats.kept++;else DP.stats.fell++;}
  steps=phases(m,sys,Tb,well,pch,r0,keep);
  const b=bandOf(this,u);FX.changes++;FX.changeBand[b]=(FX.changeBand[b]||0)+1;if(steps.n>0||steps.drop)FX.fumbles++;
 }else{
 const idx=motor(m,'pouchChest',well,HM.tol[well]),f=(m.one?HM.oneHand:1)*(m.prone?HM.prone:1);
 steps=[];
 for(const [ph,k] of HM.reloadPhases[sys]){
  const s=step(ph,k*Tb,null,null,null);
  if(ph==='index'&&idx.n){s.T+=idx.n*HM.correct*m.kit*f;s.look=true;s.n=idx.n;}
  steps.push(s);
  if(ph==='seat'&&r0>0){const st=motor(m,well,'pouchBelt',HM.tol.pouch);steps.push(step('stow',(st.T+HM.grasp+st.n*HM.correct)*m.kit*f,null,null,null,{n:st.n,e:st.e}));}
 }
 }
 const h     =begin(this,u,'reload',steps,{rounds:u.rounds,sys,retention:r0>0,r0,keep:!!steps.keep,emptyIn:false});
 if(FM.on===true)h.outAt=steps.findIndex((s     )=>s.ph==='pouch');
 if(still){h.still=true;h.legV=legsOf(h,steps[0]);}
 u.rounds=0;
 u.reloadUntil=h.T1;u.cooldown=Math.max(u.cooldown||0,h.T1-t);
 return out;
};

/* ---- which weapon: seconds to his next useful shot ----------------------------------------------------------------- */
function inHand(u     ){const H=u._handsHeld;return !H||(u.activeSlot==='secondary'?H.pistol==='hand':H.long==='hand');}
P.handsWorth=function(u     ,slot     ,tgt     ){
 const t=this.time,active=slot===u.activeSlot,gun=active?u:(slot==='primary'?u.primaryWeapon:u.sidearm);
 if(!gun||!gun.weapon)return Infinity;
 const w=W[gun.weaponId];if(!w)return Infinity;
 let wait=0;
 if(tgt){
  /* Out of this gun's reach, it is useful when the threat has walked into it: the infected come on at their kind's pace
     (zombies.js, relative to a rifleman's walk), and a man or a vehicle is taken as staying where he is. This keeps the
     sum continuous at the edge of a pistol's reach, where a hard cut sent a man back and forth with every step a
     walker took. */
  const d=Math.hypot(tgt.x-u.x,tgt.y-u.y),pis=isPistol(gun.weapon,gun.weaponId),reach=pis?HM.pistolReach:w.range;
  if(d>reach){const ty=tgt.zombie&&S.zombieTypes&&S.zombieTypes[tgt.zombie],c=tgt.zombie?(ty&&ty.speed||.85)*HM.walk:0;if(!(c>0))return Infinity;wait=(d-reach)/c;}
  if(tgt.vehicle&&gun.weapon!=='AT'&&!w.explosive)return Infinity;
  const bar=u._handsBar;if(bar&&bar.slot===slot&&bar.kind===kindOf(tgt))return Infinity;
 }
 if(slot==='primary'&&u.primaryBroken)return Infinity;
 if(slot==='primary'&&u.kit&&u.kit.longDown!=null&&kitOn())return Infinity;
 const hf=this.handlingFactor?this.handlingFactor(u):1;
 let T,loaded=false;
 if(active)T=inHand(u)?0:this.handsPlanT(u,u._handsHeld.long==='back'?'unsling':'regrip');
 else if(rbOn()){
  /* Fixes 6.7.6: going back to an empty long gun is the switch with its magazine in it (loadSteps): one act, counted once */
  const st=this.handsPlan(u,'switch',slot);T=0;if(st)for(const x of st){T+=x.T;if(x.rl)loaded=true;}
 }else T=this.handsPlanT(u,'switch',slot);
 if(active)T+=Math.max(0,(u.reloadUntil||0)-t,u.stoppage&&!u.stoppage.broken?(u.stoppage.until||0)-t:0);
 else T+=Math.max(0,(gun.reloadUntil||0)-t);
 /* mid-change his gun reads empty: the rounds coming are the act's */
 const rounds=active&&u.hands&&(u.hands.act==='reload'||u.hands.rlTaken)?u.hands.rounds:gun.rounds;
 if(!(rounds>0)){
  const mags=gun.magazines;
  /* (Using it 7.233) a magazine he can reach: one in his pack is not, until his hands have it out */
  if(!(mags?mags.some((x     )=>x.rounds>0&&!x.inPack):(gun.reserveRounds||0)>0))return Infinity;
  if(!loaded)T+=w.reload*hf;
 }
 return Math.max(T+w.aim*hf,wait);
};
/* combat-options.js chooseWeapon, past its gates. Idle (nothing seen, his primary in his hands): nothing at all. A lull:
   back to the primary unless that is barred against what he last saw. Otherwise, every HM.every s, the nearest thing he
   sees and the one sum for each weapon; he changes only when the other is sooner, and the act is in the sum. */
P.handsChoose=function(u     ){
 const t=this.time,seen=u.seen;
 if(!seen||!seen.length){
  if(u.activeSlot!=='secondary'||t-(u._lastSeenAt??-1e9)<HM.lull||t<(u._hcAt||0))return;
  u._hcAt=t+HM.every;
  const bar=u._handsBar;if(bar&&bar.slot==='primary'&&bar.kind===u._lastKind)return;
  if(u.primaryWeapon&&this.handsWorth(u,'primary',null)<Infinity)this.switchWeapon(u,'primary');
  return;
 }
 u._lastSeenAt=t;
 if(t<(u._hcAt||0))return;
 u._hcAt=t+HM.every;
 let best=null,bd=Infinity;
 for(let i=0;i<seen.length;i++){const v=this.entity(seen[i]);if(!v||!v.alive)continue;const d=(v.x-u.x)*(v.x-u.x)+(v.y-u.y)*(v.y-u.y);if(d<bd){bd=d;best=v;}}
 if(!best)return;
 u._lastKind=kindOf(best);
 const cur=u.activeSlot||'primary',other=cur==='primary'?'secondary':'primary';
 if(!(other==='primary'?u.primaryWeapon:u.sidearm))return;
 if(this.handsWorth(u,other,best)<this.handsWorth(u,cur,best))this.switchWeapon(u,other);
};
/* combat-options.js shoot, past the switch lockout: his hands busy, or the weapon he has out not in them (hanging on its
   sling, on his back), is no shot: he takes it up. (Raise 7.124: a weapon still on its way up from his carry is refused later, in weapons.js
   shoot, after his aim clock has started, so that the two run together.) */
P.handsGate=function(u     ){return handsBusy.call(this,u);};
function handsBusy(           u     ){
 if(u.hands)return true;
 if(u.kit&&kitOn()&&this.kitGate)return this.kitGate(u);
 const H=u._handsHeld;if(!H||inHand(u))return false;
 if(u.activeSlot==='secondary')return false;
 if(!((u.downUntil||0)>this.time||u.melee&&u.melee.grappledBy!=null))this.handsStart(u,H.long==='back'?'unsling':'regrip');
 return true;
};

/* ---- the pair carry ------------------------------------------------------------------------------------------------ */
/* Two men lifting a third need both hands: each slings his rifle first, and the lift waits for the slower. (A fireman's
   carry, the support and the drag keep it in one hand, as the figure draws them.) Set down, it comes off his back
   again (away, above). Carriers cannot fire (medical.js), so the sling costs them no shot. */
const baseDrag=P.beginDrag;
if(baseDrag)P.beginDrag=function(u     ,patient     ){
 if(on()&&u&&u.hands&&u.hands.act==='radio')radioYield(this,u,u.hands);   // (By hand 7.37.9: the handset down for a casualty)
 const ok=baseDrag.call(this,u,patient);
 if(!ok||!on()||!u||u.dragging==null||u.carryMethod!=='pair')return ok;
 const partner=u.carryPartner!=null?this.unitById(u.carryPartner):null;
 let T=0,smoke=0;
 for(const m of [u,partner]){
  if(!m||!m.alive||m.activeSlot==='secondary'||isPistol(m.weapon,m.weaponId)||isTube(m.weapon,m.weaponId)||m.noFirearm)continue;
  if(m._handsHeld&&m._handsHeld.long!=='hand')continue;
  /* a grenade in his hands is thrown, not cut short (out with its pin pulled, it fell live at the carriers' feet): the
     lift waits for the later of it and the other's sling, and he slings after it (kit.js kitDone) */
  if(m.hands&&m.hands.act==='grenade'&&kitOn()){smoke=Math.max(smoke,m.hands.T1-this.time);continue;}
  if(m.hands)abort(this,m,m.hands);
  T=Math.max(T,this.handsStart(m,'sling'));
 }
 if(Math.max(T,smoke)>0)u.liftUntil=Math.max(u.liftUntil||0,this.time)+Math.max(T,smoke);
 return ok;
};

/* ---- By hand 7.37.9: the radio, by hand -----------------------------------------------------------------------------

   A leader or a scout carries a set on his back and its handset clipped to his chest (kit.js), and every call he made
   went out the moment it was made, whatever his hands were doing, and what it said arrived 1.1 s later however long it
   took to say. Now a call by radio is something his hands do (the act 'radio', above): his words start when the handset
   is at his head and keyed, and what they carry arrives when they have been said (comms.js's own air time, 0.38 s a word);
   a call made while his hands are at something else (a magazine, a casualty) waits until they are free; one cut short by
   a hit is not heard, and what it carried does not arrive. While the handset is up the gun is in one hand: no aimed shot
   (the act's gate). His own words over a voice link (a shout, a few metres) need no hands. The player's own man is left
   to the player. A man who has just said exactly this, with nothing changed, does not key his set to say it again. */
const RM     =S.radioHandsModel={on:true,
 key:.25,     // s keyed before the first word, or it is lost (EST: a set's turn-on and a trained voice's habit)
 clip:.2,     // s to take the handset off its clip, or to clip it back (EST)
 listen:2.5,  // s he keeps it at his head after an order, for the acknowledgement (EST)
 brief:.4,    // ...after anything else (EST)
 tol:.04,     // m, the handset's clip is found within this (EST)
 same:60,     // s within which he does not say the same thing again (EST)
 repeat:30,   // s within which he does not report the same contact in the same square again, whatever its range (EST)
 hold:1.5,    // s he will hold the handset to his ear waiting for a gap on a busy net before he lowers it (EST)
 /* (7.37.15) s a call may wait for its words to start before it is not sent at all: the net's own patience (comms.js
    transmit: routine traffic that would wait more than 4 s is not sent, priority more than 9); flash always goes */
 patience:{routine:4,priority:9,flash:Infinity},
 stats:{calls:0,acts:0,pending:0,waitS:0,cut:0,quiet:0,delivered:0,handsS:0,dropped:0}};
S.byHandSwitches=['radioHandsModel'];
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('radioHandsModel'))L.push('radioHandsModel');}
const onAir=(k     )=>k==='radio'||k==='relay';
/* His call is his hands' to make: a man on foot with a set and a link that is the set's, not his voice; not the player's. */
function radioHands(sim     ,u     ,kind     ){
 return RM.on===true&&on()&&!!u&&u.alive===true&&!u.incapacitated&&!u.station&&!u.vehicle&&!u.zombie&&u.radio===true&&!u.mounted&&
  !u.possessed&&!u.embarkedUnit&&onAir(kind);
}
/* (From life 7.336) ...nor in a fight: a blow of his own within the last second, a grip on him or by him (inMelee), or a
   fight still open that either man means (mcInFight), or one coming that will want his hands (mcHandsWanted). Two
   duellists squaring up at arm's length made call after call, a new one each time the last ended, for ten seconds,
   and neither ever went in. */
function canRadio(sim     ,u     ){return !u.hands&&!((u.downUntil||0)>sim.time)&&!(u.melee&&u.melee.grappledBy!=null)&&!(sim.inMelee&&sim.inMelee(u))&&
 !(sim.mcInFight&&sim.mcInFight(u))&&!(sim.mcHandsWanted&&sim.mcHandsWanted(u));}
/* A call added to an act whose handset is up or on its way up: after the pressel, after what he is already saying, and
   when the net lets it go (the record's own time); then a moment's listening. Returns when its words start. */
/* (7.37.15) A call that cannot start within the net's patience for its precedence is not sent, as the net drops it
   (comms.js); what it carries goes as any call the net drops does. The handset's queue had none: a platoon leader's
   order waited behind every report he had queued, up to 37 s, and his sections sat without a task. */
function patienceOf(rec     ){const p=RM.patience[rec.priority];return p!=null?p:RM.patience.priority;}
function dropRec(sim     ,rec     ){
 rec.time=Infinity;rec.dropped=true;RM.stats.dropped++;
 const m=rec._msg;if(m)m.at=Math.max(sim.time,m._at0!=null?m._at0:sim.time);
}
function appendCall(sim     ,u     ,h     ,rec     ){
 const St=h.steps,ki=St.findIndex((s     )=>s.key);if(ki<0)return Infinity;
 const k=St[ki],talk=St[ki+1],lis=St[ki+2],t=sim.time,inListen=h.i>=ki+2;
 const at=Math.max(inListen?t+RM.key:k.t1,rec.time,h.talkEnd||0);
 if(at-(rec._made!=null?rec._made:t)>patienceOf(rec)){dropRec(sim,rec);return Infinity;}
 h.talkEnd=at+rec.seconds;
 const after=rec.type==='ORDER'?RM.listen:RM.brief;
 if(inListen){lis.T=Math.max(lis.T,h.talkEnd+after-lis.t0);retime(h,ki+2);}
 else{talk.T=Math.max(talk.T,h.talkEnd-talk.t0);lis.T=Math.max(lis.T,after);retime(h,ki+1);}
 u.switchUntil=Math.max(u.switchUntil||0,h.T1);u.cooldown=Math.max(u.cooldown||0,h.T1-t);
 (h.recs||(h.recs=[])).push(rec);
 return at;
}
/* When the words of rec start: now that his handset is coming up, or later (Infinity: he will make the call when his
   hands are free, radioWaiting). */
function radioKeyFor(sim     ,u     ,rec     ){
 let h=u.hands;
 /* a net busy for longer than he would hold the handset up for: he keeps fighting and lifts it in time for his gap */
 const up=RM.key+RM.clip+HM.grasp+.6,t=sim.time;
 const ready=h&&h.act==='radio'?Math.max(h.talkEnd||0,t):t+up;
 if(rec.time>ready+RM.hold){rec._startAt=rec.time-up;rec.time=Infinity;if(rec._msg)rec._msg.at=Infinity;}
 else{
  if(!h&&canRadio(sim,u)){sim.handsStart(u,'radio',{});h=u.hands;if(h&&h.act==='radio')RM.stats.acts++;}
  if(h&&h.act==='radio'){const ki=h.steps.findIndex((s     )=>s.key);if(ki>=0&&h.i<=ki+2)return appendCall(sim,u,h,rec);}
 }
 (u._radioPend||(u._radioPend=[])).push(rec);RM.stats.pending++;rec._wait=sim.time;
 const W=sim._radioWait||(sim._radioWait=[]);if(!W.includes(u))W.push(u);
 return Infinity;
}
/* The calls a man is waiting to make, made as soon as his hands are free; a man who can no longer make them never does. */
function radioWaiting(sim     ,W     ){
 let w=0;
 for(let r=0;r<W.length;r++){
  const u=W[r],P=u._radioPend;
  if(!P||!P.length)continue;
  if(!u.alive||u.incapacitated){for(const rec of P)cutRec(sim,rec);P.length=0;continue;}
  /* not before the gap he is waiting for comes near */
  let due=Infinity;for(const rec of P)due=Math.min(due,rec._startAt!=null?rec._startAt:-Infinity);
  if(sim.time<due||!canRadio(sim,u)){W[w++]=u;continue;}
  sim.handsStart(u,'radio',{});const h=u.hands;
  if(!h||h.act!=='radio'){W[w++]=u;continue;}
  RM.stats.acts++;
  for(const rec of P){
   RM.stats.waitS+=sim.time-(rec._wait||sim.time);
   /* one he has waited too long to make is not made (7.37.15) */
   if(sim.time-(rec._made!=null?rec._made:sim.time)>patienceOf(rec)){dropRec(sim,rec);continue;}
   /* the net is busy unless what holds it is this call's own old slot (7.37.15) */
   const busy=sim.netBusy&&sim.netBusy[rec.net],own=busy&&rec._res!=null&&Math.abs(busy.until-rec._res)<1e-6;
   rec.time=Math.max(sim.time,busy&&!own&&busy.until>sim.time?busy.until+.3:0);
   const at=appendCall(sim,u,h,rec);rec.time=at;
   if(!isFinite(at))continue;
   if(sim.netBusy){sim.netBusy[rec.net]={until:at+rec.seconds,rank:S.commsPrecedence?S.commsPrecedence[rec.priority]||0:0};rec._res=at+rec.seconds;}
   if(rec._msg){rec._msg.at=at+rec.seconds;}
  }
  P.length=0;
 }
 W.length=w;
}
/* A record whose words are never said: not heard, and its message never arrives. */
function cutRec(sim     ,rec     ){
 rec.time=Infinity;rec.cut=true;RM.stats.cut++;
 const m=rec._msg;if(m){const q=sim.commandNet&&sim.commandNet.messages,i=q?q.indexOf(m):-1;if(i>=0)q.splice(i,1);}
}
/* The handset put down for something more pressing: what he had not finished saying is not heard, and he says it again
   when his hands are free (radioWaiting); what it carries waits with it. */
function radioYield(sim     ,u     ,h     ){
 const t=sim.time;h.yielded=true;
 for(const rec of h.recs||[]){
  if(rec.cut||!(rec.time+rec.seconds>t))continue;
  /* (7.37.15) its slot on the net is given up: it will need a new one */
  const nb=sim.netBusy&&sim.netBusy[rec.net];if(nb&&rec._res!=null&&Math.abs(nb.until-rec._res)<1e-6)nb.until=t;
  rec.time=Infinity;rec._wait=t;if(rec._msg)rec._msg.at=Infinity;
  (u._radioPend||(u._radioPend=[])).push(rec);RM.stats.yields=(RM.stats.yields||0)+1;
 }
 if(u._radioPend&&u._radioPend.length){const W=sim._radioWait||(sim._radioWait=[]);if(!W.includes(u))W.push(u);}
 abort(sim,u,h);u.cooldown=Math.min(u.cooldown||0,0);
}
/* (The quick plan, fire-pace.ts) the handset put down for an enemy close by, as for a casualty or a magazine: true if
   it was in his hand. */
P.radioDown=function(u     ){
 if(!on()||!u||!u.hands||u.hands.act!=='radio')return false;
 radioYield(this,u,u.hands);return true;
};
function radioCut(sim     ,u     ,h     ){
 const t=sim.time;
 for(const rec of h.recs||[]){
  if(rec.cut||rec.stop||!(rec.time+rec.seconds>t))continue;
  /* (Cut off 7.347) the one he is in the middle of stops where his words had got to, his key's hold after (comms.ts
     radioCutLine); its words all said, it ends as it would. Made unsaid whole, the net heard all of it to its end. */
  if(rec.time<=t&&sim.radioCutLine&&sim.radioCutLine(rec,u)!=='off')continue;
  cutRec(sim,rec);
 }
 const P=u._radioPend;if(P){for(const rec of P)if(!rec.cut)cutRec(sim,rec);P.length=0;}
}
/* (7.37.15) What a man shouts, or calls in a building, is his voice, not his set: the net carries a shout too
   (ai-section.js shout, cqb-calls.js, withdraw.js), and to a mate past a shout's 18 m, or to nobody named, it was taken
   for a radio call, so a leader put his rifle down for the handset to shout an order in a firefight, and a cue said
   again ("TEAM, MOVING!") was silenced as a repeat. Neither the hands nor voice procedure touch them. */
const VOICE_TYPES     ={SHOUT:1,CALL:1};
const baseTransmit=P.transmit;
if(baseTransmit)P.transmit=function(spec     ){
 const from=spec&&spec.from;
 if(spec&&VOICE_TYPES[spec.type])return baseTransmit.apply(this,arguments);
 /* nothing new to say: he does not say it (the same words from the same man inside a minute); and a contact he has
    reported in this square inside half a minute he does not report again for its range alone (voice procedure) */
 if(RM.on===true&&from&&from.radio===true&&!from.station&&spec.text){
  const S0=from._radioSaid;
  if(S0&&S0.text===spec.text&&this.time-S0.t<RM.same){RM.stats.quiet++;return null;}
  if(spec.type==='CONTACT'){const key=spec.text.replace(/RANGE [A-Z ]+ METRES\.\s*/,'');const C0=from._radioContact||(from._radioContact={});
   if(C0[key]!=null&&this.time-C0[key]<RM.repeat){RM.stats.quiet++;return null;}}
 }
 const rec=baseTransmit.apply(this,arguments);
 if(!rec||!from||!radioHands(this,from,rec.kind))return rec;
 from._radioSaid={text:rec.text,t:this.time};
 if(rec.type==='CONTACT'){const C0=from._radioContact||(from._radioContact={});C0[rec.text.replace(/RANGE [A-Z ]+ METRES\.\s*/,'')]=this.time;}
 this._txLast=rec;RM.stats.calls++;rec._made=this.time;
 const busy=this.netBusy&&this.netBusy[rec.net],end0=rec.time+rec.seconds;
 if(busy&&Math.abs(busy.until-end0)<1e-6)rec._res=busy.until;   // the slot the net gave it (7.37.15)
 const at=radioKeyFor(this,from,rec);
 if(at!==rec.time){
  if(busy&&Math.abs(busy.until-end0)<1e-6&&isFinite(at)){busy.until=at+rec.seconds;rec._res=busy.until;}
  rec.time=at;
 }
 return rec;
};
const baseSendMsg=P.sendCommandMessage;
if(baseSendMsg)P.sendCommandMessage=function(from     ,to     ,type     ,payload     ){
 this._txLast=null;
 const m=baseSendMsg.apply(this,arguments),rec=this._txLast;this._txLast=null;
 if(!m||typeof m!=='object'||!rec||!from||rec.from!==from.id||!onAir(m.link))return m;
 /* what was said arrives when it has been said */
 rec._msg=m;m._at0=m.at;
 /* (7.37.15) dropped already (appendCall): it goes as the net would have sent it */
 m.at=rec.dropped?m._at0:isFinite(rec.time)?rec.time+rec.seconds:Infinity;RM.stats.delivered++;
 return m;
};

/* ---- By hand 7.37.9: the strokes of an act, for the drawings (read only) --------------------------------------------- */
/* Where the support hand goes in each phase of a magazine change, by name, each view putting the names on its own
   figure and gun: the fore-end, the well (a magazine's mouth at it, not yet in), the magazine home (its base where the
   hand holds it), the empty drawn down out of it, the pouch the magazine comes from, the pouch on his belt (a part-used
   one kept), the charging handle. Each phase goes from where the hand is; a phase that names where it already is holds
   it there (the pouch's flap and the grip, the tap on the base). As drilled: at a button release the empty falls free
   while the hand is already going for the pouch; at a heel catch the hand takes the empty out first. (Third person sent
   the hand to the well while the empty dropped, and first person to his belt: one drill now, for both.) */
HM.reloadHand={start:'rl:fore',to:{drop:'rl:pouch',reach:'rl:seated',out:'rl:down',pouch:'rl:pouch',index:'rl:well',
 seat:'rl:seated',stow:'rl:belt',base:'rl:seated',rack:'rl:rack',ready:'rl:fore',
 /* (Using it 7.233) the empty kept: taken down out of the well, into his dump pouch */
 strip:'rl:down',dump:'rl:dump'}};
/* A hand's tremor (the drawing only; m, in his frame): physiological tremor, 8-12 Hz and a few tenths of a millimetre at
   rest, enhanced by adrenaline and by fatigue (Elble & Koller 1990; EST amplitudes): a frightened, spent man's hands
   shake by a few millimetres, the magazine rattling at the well. His own frequency, from his id. */
S.handsTremor=function(sim     ,u     ,t     ,out     ){
 out=out||[0,0,0];
 const bpm=sim&&sim.arousalBpm?sim.arousalBpm(u):0,fear=clamp(Math.max(u.suppression||0,(bpm-100)/70),0,1),fat=clamp(u.fatigue||0,0,1);
 const A=.0003*(1+6*fear+3*fat),f=9+((Math.imul((u.id|0)+3,2654435761)>>>0)%300)/100,w=2*Math.PI*f,ph=((u.id|0)*.618)%1*6.283;
 out[0]=A*Math.sin(w*t+ph);out[1]=A*.8*Math.sin(w*1.13*t+ph*1.7);out[2]=A*.6*Math.sin(w*.91*t+ph*2.3);
 return out;
};
/* Which way a miss falls: the battle gives its size (body.js's endpoint error); its direction here is a stand-in for the
   way a real hand's error falls, the same for the same man, act and step (forward, left, up on the standard man). */
function missDir(u     ,h     ,i     ){
 let x=(Math.imul((u.id|0)+1,2654435761)^Math.imul(Math.round(h.T0*1000)|0,2246822519)^Math.imul(i+7,3266489917))>>>0;
 const r1=(x>>>8)/16777216;x=Math.imul(x^(x>>>15),2246822519)>>>0;const r2=(x>>>8)/16777216;
 const a=r1*2*Math.PI,z=(r2-.5)*.8,c=Math.sqrt(1-z*z);
 return[c*Math.cos(a),c*Math.sin(a),z];
}
/* A site moved by f·d (m: forward, left, up), as a name a view can put on its figure: a site's [joint, forward, left, up]
   moved, or a view's own point ('rl:well') with the offset to add to it. */
function offsetName(n     ,d     ,f     ){
 const s=Array.isArray(n)?n:HM.sites[n];
 if(s)return[s[0],s[1]+d[0]*f,s[2]+d[1]*f,s[3]+d[2]*f];
 return[n,d[0]*f,d[1]*f,d[2]*f];
}
/* The step that holds the corrections for the stroke of step i that ends at b, if they are hand X's: the step's own (its
   stroke, then the corrections), or the next step's, when that one holds this hand still at the same mark. */
const nhOf=(s     )=>s.nh||(Array.isArray(s.R)?'R':'L');
function missOf(St     ,i     ,X     ,b     ){
 const s=St[i];
 if(s.n>0&&s.e>0&&nhOf(s)===X)return s;
 const n=St[i+1];
 if(n&&n.n>0&&n.e>0&&nhOf(n)===X&&Array.isArray(n[X])&&n[X][0]===b&&n[X][1]===b)return n;
 return null;
}
/* One stroke of a hand from a to b: the way round his body where there is one (its strokes in proportion to their own
   times, overlapped where they go round, fitted to the battle's T), then the miss and its corrections. */
function pushWay(run     ,u     ,h     ,i     ,a     ,b     ,ts     ,T     ,ms     ,St     ){
 /* (Using it 7.233) the way the battle timed: round his own places (the act's table, finish) */
 const w=wayNamed(a,b,St&&St.sites),N=w.names.length-1,Ts=[];let tot=0;
 if(N>1)for(let j=0;j<N;j++){const t=Tlim(dist3(w.pts[j],w.pts[j+1]),BM.reach.vmax,BM.reach.amax);Ts.push(t);tot+=t;if(j)tot-=HP.round*Math.min(Ts[j-1],t);}
 const f=N>1&&tot>0?T/tot:1,dir=ms&&!isWorldN(b)?missDir(u,h,i):null,miss=dir?offsetName(b,dir,ms.e):null;
 let t=ts;
 for(let j=0;j<N;j++){
  const Tj=N>1?Ts[j]*f:T;
  run.strokes.push({a:w.names[j],b:j===N-1&&miss?miss:w.names[j+1],ts:t,T:Tj});
  t+=j<N-1?Tj-HP.round*Math.min(Ts[j],Ts[j+1])*f:Tj;
 }
 if(!miss)return;
 HP.stats.misses++;
 const sc=ms.sc||1;let from=miss,tc=ms===St[i]?t:Math.max(t,ms.t0);
 for(let c=1;c<=ms.n;c++){
  const to=c===ms.n?b:offsetName(b,dir,ms.e*Math.pow(.5,c));
  run.strokes.push({a:from,b:to,ts:tc,T:HM.correct*sc});
  tc+=HM.correct*sc;from=to;
 }
}
/* The strokes of an act: for each hand (R, L) and the gun (G), its runs (the steps in a row in which it has a way:
   {t0, t1, start, strokes}), each stroke {a, b, ts, T}. Made once its times are known, again if they change. */
function trackOf(u     ,h     ){
 const St=h.steps,sig=h.T1+':'+St.length+':'+(St.length?St[St.length-1].t1:0);
 if(h.mo&&h.mo.sig===sig)return h.mo;
 const mo     ={sig,R:[],L:[],G:[]},cur     ={R:null,L:null,G:null},RH=HM.reloadHand;
 let rl=null;
 for(let i=0;i<St.length;i++){
  const s=St[i],ts=s.t0+(s.pre||0),mv=s.mv!=null?s.mv:s.T;
  /* a magazine change's phases: the support hand, by the phases' own names */
  if(s.R==null&&s.L==null&&RH.to[s.ph]&&(h.act==='reload'||s.rl)){
   if(!rl){rl={t0:s.t0,t1:s.t1,start:RH.start,strokes:[],at:RH.start};mo.L.push(rl);cur.L=null;}
   rl.t1=s.t1;
   const to=RH.to[s.ph];
   if(to!==rl.at&&mv>0)pushWay(rl,u,h,i,rl.at,to,ts,mv,s.n>0&&s.e>0?s:null,St);
   rl.at=to;
   continue;
  }
  rl=null;
  for(const X of ['R','L']){
   const p=s[X];
   if(!Array.isArray(p)){cur[X]=null;continue;}
   let run=cur[X];
   const a=handN(p[0],X),b=handN(p[1],X);
   if(!run||run.at!==a){run={t0:s.t0,t1:s.t1,start:a,strokes:[],at:a};mo[X].push(run);cur[X]=run;}
   run.t1=s.t1;
   if(a!==b&&mv>0)pushWay(run,u,h,i,a,b,ts,mv,missOf(St,i,X,p[1]),St);
   run.at=b;
  }
  const g=s.gun;
  if(Array.isArray(g)){
   let run     =cur.G;
   if(!run||run.at!==g[0]){run={t0:s.t0,t1:s.t1,start:g[0],strokes:[],at:g[0]};mo.G.push(run);cur.G=run;}
   run.t1=s.t1;
   if(g[0]!==g[1]&&mv>0)run.strokes.push({a:g[0],b:g[1],ts,T:mv});
   run.at=g[1];
  }else cur.G=null;
 }
 /* what ends the act holds to its end */
 const last=St.length?St[St.length-1].t1:h.T1;
 for(const X of ['R','L','G'])for(const r of mo[X])if(r.t1>=last-1e-9)r.t1=Math.max(r.t1,h.T1);
 h.mo=mo;return mo;
}
/* Where hand (or gun) X is at time t, by the act's strokes, each view putting the names on its own figure (resolve(name)
   -> [x, y, z] in its frame, or null; it may hand back the same array each time). Null when X has no way now. */
S.handsTrackAt=function(mo     ,X     ,t     ,resolve     ,out     ){
 const runs=mo&&mo[X];if(!runs||!runs.length)return null;
 let run=null;for(let j=0;j<runs.length;j++){const r=runs[j];if(t>=r.t0-1e-9&&t<=r.t1+1e-9)run=r;}
 if(!run)return null;
 const P=resolve(run.start);if(!P)return null;
 out=out||[0,0,0];out[0]=P[0];out[1]=P[1];out[2]=P[2];
 for(const st of run.strokes){
  if(t<=st.ts)continue;
  const k=st.T>1e-9?Math.min(1,(t-st.ts)/st.T):1,s=k*k*k*(10-15*k+6*k*k);
  const A=resolve(st.a);if(!A)continue;
  const a0=A[0],a1=A[1],a2=A[2],B=resolve(st.b);if(!B)continue;
  out[0]+=(B[0]-a0)*s;out[1]+=(B[1]-a1)*s;out[2]+=(B[2]-a2)*s;
 }
 return out;
};
S.handsTrackOf=trackOf;

/* ---- for the drawings (read only) ---------------------------------------------------------------------------------- */
/* Where each item is now: the long gun in his hands, hanging on its sling in front, or on his back; the pistol in his
   hand or the holster. */
S.handsHeld=function(u     ){
 const H=u&&u._handsHeld;
 if(H)return H;
 return u&&u.activeSlot==='secondary'?HELD_SEC:HELD_PRI;
};
const HELD_PRI={long:'hand',pistol:'holster'},HELD_SEC={long:'back',pistol:'hand'};
/* The act at the moment drawn, or null: a fresh object per man (the melee figure and kitOnHim read it later in the
   frame). s is the minimum-jerk path's share of the step; down is how far the gun in view is out of the eye's frame
   (first person), coming down before the commit and up after it; p is a magazine change's progress on the system's
   own edges, as first person draws them. */
S.handsPoseAt=function(sim     ,u     ,t     ){
 const h=u&&u.hands;
 if(!h||!S.handlingPoseModel.on)return null;
 const St=h.steps;let i=Math.min(h.i,St.length-1);
 while(i<St.length-1&&t>=St[i].t1)i++;
 const s0=St[i],k=clamp((t-s0.t0)/Math.max(1e-6,s0.T),0,1);
 /* (By hand 7.37.9) s is the stroke's own share: after his premotor time, over the stroke (the step's moving part,
    which a chained stroke runs on past its step), not over the whole step with its grip and corrections */
 const mv=s0.mv!=null?s0.mv:s0.T,km=mv>1e-6?clamp((t-s0.t0-(s0.pre||0))/mv,0,1):1,s=km*km*km*(10-15*km+6*km*km);
 let down=0,p=0;
 /* (Fixes 6.7.6: the change inside a switch back is drawn as the change it is) */
 const rl=!!(h.rl&&s0.rl&&h.sys);
 if(h.act==='reload'||rl){
  /* the stow is drawn as the end of the seat held, its own hand path in the third person */
  let a=0;p=1;
  for(const [ph,f] of HM.reloadPhases[h.sys]){if(ph===s0.ph){p=a+f*k;break;}a+=f;if(s0.ph==='stow'&&ph==='seat'){p=a;break;}}
 }else if(h.commit>=0&&h.act==='switch'){
  const tc=St[h.commit].t1;
  down=t<tc?clamp((t-h.T0)/Math.max(.05,tc-h.T0),0,1):clamp(1-(t-tc)/Math.max(.05,h.T1-tc),0,1);
  down=Math.sin(down*Math.PI/2);
 }else if(h.act!=='take')down=Math.sin(clamp((t-h.T0)/Math.max(.05,h.T1-h.T0),0,1)*Math.PI);
 const look=!!s0.look;
 /* when the long gun was let go onto its sling (its pendulum), and which holster his hand goes to */
 let letAt=null,hs=null;
 for(const x of St){if(x.ph==='let')letAt=x.t1;if(!hs&&Array.isArray(x.R))for(const n of x.R)if(n.startsWith('holster'))hs=n;}
 const out     ={letAt,hs,act:rl?'reload':h.act,ph:s0.ph,i,k,s,R:s0.R,L:s0.L,gun:s0.gun,look,down,p,
  left:Math.max(0,h.T1-t),T0:h.T0,T1:h.T1,t0:s0.t0,t1:s0.t1,sys:h.sys||null,retention:!!h.retention,
  mo:trackOf(u,h),t,pouch:s0.pouch||null,
  /* (Using it 7.233) his own places, as the figures name a site: the drawn arm puts his hand on them (ragdoll.ts handsHold) */
  sites:St.sites?St.sites.named:null,
  drop:h.act==='reload'&&!h.retention?Math.max(0,t-St[0].t0):rl?Math.max(0,t-St[h.rlFrom].t0):null,
  held:S.handsHeld(u)};
 /* Kit 6.7.3 (the drawing only): what is in the moving hand, and how far he is bent or knelt, on the step's own
    minimum-jerk share. */
 if(S.kitPoseModel&&S.kitPoseModel.on===true){
  out.item=s0.item!==undefined?s0.item:itemOf(u,h,s0);
  out.stoop=s0.stoop0!=null?s0.stoop0+((s0.stoop||0)-s0.stoop0)*s:0;
 }
 return out;
};
/* The item in the hand for 6.7.2's own acts, from their phases: the pistol out of the holster until it is back, the
   magazine from the pouch to the well (and the part-used one to the belt), the Hold's dagger once clear. */
function itemOf(u     ,h     ,s0     ){
 const ph=s0.ph;
 if(h.act==='switch'&&!(h.rl&&s0.rl&&h.sys)){
  if(ph==='draw'||ph==='present'||ph==='retract'||ph==='holster'){const g=h.to==='secondary'?u:u.sidearm;return{kind:'pistol',weaponId:g&&g.weaponId||null,n:g&&g.rounds||0};}
  return null;
 }
 if(h.act==='reload'||h.rl&&s0.rl&&h.sys){
  if(ph==='pouch'||ph==='index'||ph==='seat'||ph==='base')return{kind:'mag',weaponId:u.weaponId||null,n:h.rounds||0};
  if(ph==='stow')return{kind:'mag',weaponId:u.weaponId||null,n:h.r0||0};
  /* (Using it 7.233) the empty on its way to his dump pouch */
  if(h.keep&&(ph==='strip'||ph==='dump'||ph==='out'))return{kind:'mag',weaponId:u.weaponId||null,n:0};
  return null;
 }
 if(h.act==='take'&&(ph==='draw'))return{kind:'dagger',weaponId:null,n:1};
 return null;
}
/* How he carries it, from the battle only (first match): an act; the gun hanging or on his back; on the sights (a
   target, a shot within 1.4 s, or an infected he is covering, Reckoning's coverZ); the high ready (his section
   believes itself compromised, Reckoning's rkUp, or a man clearing a building with it up); the low ready (reloading,
   cqc's muzzle discipline, something seen, or under fire); otherwise the patrol carry. */
S.carryOf=function(sim     ,u     ,t     ){
 if(!u||u.vehicle||u.zombie)return null;
 if(u.hands&&S.handlingPoseModel.on)return 'act';
 const H=u._handsHeld;
 if(H&&u.activeSlot!=='secondary'&&H.long!=='hand')return H.long;
 /* a magazine, belt or tube going in is never drawn on the sights, act or no act */
 if(sim&&sim.time<(u.reloadUntil||0))return 'low';
 /* (Raise 7.124) a man under the player's hand holds his weapon as the player does: on the sights when the player aims,
    at the ready otherwise (the carry never read it, and his gun was drawn low until his first round had gone) */
 if(u.possessed&&u.ctrl&&S.raiseModel&&S.raiseModel.on)return u.ctrl.ads?'aim':'high';
 /* (The base 7.92) running flat out for his life with nothing to shoot at: the rifle trailed in one hand. Out of his tent with the
    danger on him (camp.ts u.campRush, the first minute of it) or running for a seat once the base is given up (evacuate.ts) */
 if(u.pace==='sprint'&&(u.campRush&&sim&&sim.time-u.campRush.t<60||u.mountTarget!=null&&sim&&sim.evac&&sim.evac.phase==='going')&&(t-(u.shotAt??-99))>=1.4&&u.aimTarget==null)return 'trail';
 /* (On sight 7.395) a man covering a wounded enemy holds his weapon as safe as he feels: on his sights, at the high
    ready or at the low ready (covered.ts P.coverHim) */
 if(u.coverHold&&u.coverOn!=null&&sim&&sim.time-(u.coverAt??-99)<.8)return u.coverHold;
 if((t-(u.shotAt??-99))<1.4||u.aimTarget!=null)return 'aim';
 /* (Kick and port 7.125, S.portModel: the drawing reads it, nothing in a step) down behind his cover with nothing to shoot
    (ai-soldier.js peekPosture's coverDown): the gun held in close and upright, clear of the cover over him and of the
    man beside him (ragdoll.js handsHold 'port'), as men are filmed waiting out the fire behind a wall or in a trench.
    coverDown is written every think while he holds his place and never cleared when he leaves it, so it counts only
    while the decision is fresh (PM.fresh s, three thinks: ai-soldier.js coverDownAt) and only while he is still. */
 if(u.coverDown&&PM.on===true&&t-(u.coverDownAt??-99)<PM.fresh&&!(u.path&&u.path.length))return 'port';
 /* a mate in his line (cqc.js) brings the muzzle down before anything but a shot */
 if(u._carryLow)return 'low';
 if(u.coverZ!=null)return 'aim';
 if(u.rkUp===true||u.weaponUp)return 'high';
 if(u.seen&&u.seen.length||(u.suppression||0)>.2)return 'low';
 return 'patrol';
};
})();
