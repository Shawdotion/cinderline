/* GENERATED from src/ragdoll.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Ragdoll 1.0 — a man's skeleton, alive and falling.

   bodies.js decides WHY a man goes down the way he does: which muscles stopped working, how fast
   he was going, which way up he finishes. Until now that decision was drawn by interpolating a
   stick figure between two hand-authored attitudes, so every collapse was the same curve with
   different end points. Here it is integrated instead. The skeleton is seventeen joints — the
   man and his weapon — with bone lengths from an adult male; the fall is gravity, his own
   momentum and the ground; and the ways of going down are settings of the muscles, which is
   what bodies.js says they are:

     dropped    every muscle lets go at once. No support, no bracing — the body folds at
                whatever was already bent and goes straight down under itself, and the hands
                keep what they were holding.
     crumpled   the legs have gone. They are limp from the first instant; the trunk keeps a
                little tone for a moment and the arms go out toward the ground.
     folded     conscious. The legs lower him under control, knees first, then the trunk curls
                over the wound and the support goes.
     pitched    he was running. Limp, carrying his own speed, and the feet catch on the ground
                while the rest of him keeps going: face first, which is what the arithmetic says.
     slumped    already low; he settles.

   What the round contributes is the velocity change bodies.js computed from its momentum —
   centimetres per second, applied at the joint it struck — and nothing more.

   PRESENTATION ONLY. Nothing here writes to the simulation. The body's position in the world is
   the simulation's (`u.x`, `u.y`, moved by bodies.js along its travel): the trunk is held to it
   by a soft horizontal spring, so a medic dragging a casualty drags the ragdoll and the legs
   trail. The randomness is the ragdoll's own, seeded from the man and the operation, and the
   starting pose is rebuilt from what bodies.js recorded at the instant of the hit rather than
   from whatever frame the renderer happened to see him in, so a replay falls the same way. */
(function(root){
'use strict';

const J={pelvis:0,chest:1,head:2,lSh:3,lEl:4,lHa:5,rSh:6,rEl:7,rHa:8,lHi:9,lKn:10,lFo:11,rHi:12,rKn:13,rFo:14,butt:15,muzzle:16};
const JOINTS=17;
/* A man lying down has his head this far ahead of where he is: the battle's number (operations.js S.proneHead, where his
   eye is looked from), so the head drawn is the head that sees. */
const PRONE_HEAD=()=>{const S=root.CinderSim&&root.CinderSim.Simulation;return S&&S.proneHead?S.proneHead.ahead:.58;};
/* Collision radius and mass per joint. The trunk carries most of the mass. (Dressed) These are the old figure's; the hips',
   knees' and elbows' are made the dressed standard man's below (dressed()). */
const RADIUS=[.12,.13,.11,.07,.05,.045,.07,.05,.045,.08,.06,.06,.08,.06,.06,.03,.03];
const MASS=[14,16,5,3,2,1.2,3,2,1.2,4,5,2,4,5,2,1.8,1.8];

/* Bones, drawn and constrained: [a, b, drawn width in metres, part]. */
const BONES=[
 [J.pelvis,J.chest,.3,'torso'],[J.chest,J.head,.08,'neck'],
 [J.chest,J.lSh,.16,'torso'],[J.chest,J.rSh,.16,'torso'],
 [J.lSh,J.lEl,.1,'arm'],[J.lEl,J.lHa,.085,'arm'],
 [J.rSh,J.rEl,.1,'arm'],[J.rEl,J.rHa,.085,'arm'],
 [J.pelvis,J.lHi,.18,'torso'],[J.pelvis,J.rHi,.18,'torso'],
 [J.lHi,J.lKn,.13,'leg'],[J.lKn,J.lFo,.11,'shin'],
 [J.rHi,J.rKn,.13,'leg'],[J.rKn,J.rFo,.11,'shin']
];
/* (Dressed) A man is drawn in his clothes, each limb tapered from its own width at one joint to its own at the next (kit.ts
   S.limbsOf: the standard man in issue dress 0.185 m across the thigh at the hip and 0.158 at the knee, the shin 0.158 to
   0.132 at the boot, the upper arm 0.135 to 0.114, the forearm 0.112 to 0.082, the neck 0.122), and a man down is drawn so
   too (gl-world.ts boneLimb). So he lies on what is drawn: his hips, knees and elbows meet the ground and the walls at half
   the width drawn there (where two limbs meet, the wider; at the hip the thigh's top or the bar across the hips), where the
   old figure's 0.08, 0.06 and 0.05 left his drawn hips 1.3 cm in the ground, his knees 1.9 and his elbows 0.7. The bone
   table's limbs are those limbs' mean widths (thigh 0.17, shin 0.145, upper arm 0.125, forearm 0.097, neck 0.122; the old
   figure's 0.13, 0.11, 0.10, 0.085, 0.08), so what still reads them (the stumps of a limb taken off: gl-world.ts
   drawSkeleton) is as wide as the limb drawn. The standard man's, not each man's: worked out at load, and again when
   S.dressedModel is switched (each body takes its own copy as it falls); the old figure's numbers while it is off, or
   without the kit. dressed() returns the standard man's limbs (STD_LIMBS, read at once), or null for the old figure. */
const RADIUS0=RADIUS.slice(),BONE_W0=BONES.map(b=>b[2]);
const STD_LIMBS     ={thigh:[0,0],shin:[0,0],upper:[0,0],fore:[0,0],foreBare:[0,0],neck:0,hips:0};
let DRESS_ON     =null,DRESS_L     =null;   // the switch as it stood when they were last worked out, and what they were
function dressed(){
 const S=root.CinderSim&&root.CinderSim.Simulation,DM=S&&S.dressedModel,B=S&&S.bodySizeModel;
 const on=!!(DM&&DM.on&&S.limbsOf&&B&&B.standard);if(on===DRESS_ON)return DRESS_L;DRESS_ON=on;
 const L=on?S.limbsOf(B.standard,'issue',STD_LIMBS):null;
 DRESS_L=L&&L.thigh[0]>0&&L.thigh[1]>0&&L.shin[0]>0&&L.shin[1]>0&&L.upper[0]>0&&L.upper[1]>0&&L.fore[0]>0&&L.fore[1]>0&&L.neck>0?L:null;
 for(let j=0;j<JOINTS;j++)RADIUS[j]=RADIUS0[j];
 BONES.forEach((b,i)=>{b[2]=BONE_W0[i];});
 if(!DRESS_L)return null;
 RADIUS[J.lHi]=RADIUS[J.rHi]=Math.max(L.thigh[0],L.hips||0)/2;
 RADIUS[J.lKn]=RADIUS[J.rKn]=Math.max(L.thigh[1],L.shin[0])/2;
 RADIUS[J.lEl]=RADIUS[J.rEl]=Math.max(L.upper[1],L.fore[0])/2;
 const mid=(w     )=>(w[0]+w[1])/2;
 for(const b of BONES)b[2]=b[3]==='neck'?L.neck:b[3]==='leg'?mid(L.thigh):b[3]==='shin'?mid(L.shin):
  b[3]==='arm'?mid(b[0]===J.lSh||b[0]===J.rSh?L.upper:L.fore):b[2];
 return DRESS_L;
}
dressed();
/* Cross-braces that keep the trunk a trunk and the head on it. Not drawn. */
const BRACES=[[J.lSh,J.rSh],[J.lHi,J.rHi],[J.lSh,J.lHi],[J.rSh,J.rHi],[J.lSh,J.rHi],[J.rSh,J.lHi],
 [J.head,J.lSh],[J.head,J.rSh],[J.chest,J.lHi],[J.chest,J.rHi],[J.pelvis,J.lSh],[J.pelvis,J.rSh]];
/* Joint limits as minimum distances: a knee cannot fold the foot into the hip, an elbow cannot
   fold the hand into the shoulder, the head cannot go into the chest. */
const LIMITS=[[J.lHi,J.lFo,.3],[J.rHi,J.rFo,.3],[J.lSh,J.lHa,.2],[J.rSh,J.rHa,.2],
 [J.head,J.pelvis,.55],[J.lKn,J.chest,.3],[J.rKn,J.chest,.3]];

/* ---- the living figure ---------------------------------------------------------------------

   One function poses the man from what the simulation says he is doing: posture, facing, pace,
   whether he is moving and whether he is on his weapon. Written into `out` as 17 xyz triples in
   world metres with absolute height. The same skeleton is what the ragdoll starts from, so the
   instant of death is continuous — the man who was running is the man who falls. */
/* ---- the weapon in his hands -------------------------------------------------------------------

   Every weapon used to be one stick of one length per role, held one way. The rifle at the low
   ready pointed at the sky, with the butt at the hip; a pistol was held like a twenty-eight
   centimetre rifle against the shoulder; and the hands were wherever the pose happened to put
   them rather than on the weapon. Now a man holds the gun he actually has (`weaponId`), at its
   own length, the way that kind of gun is held:

     rifle    shouldered and aimed, the cheek down on the stock; at the low ready otherwise, the
              stock in the shoulder and the muzzle down at the ground a few metres ahead; across
              the chest at the port when he sprints.
     smg      the same, shorter and closer in.
     mg       shouldered to fire; carried at the hip otherwise, on its sling, the gun across him.
     tube     on the right shoulder to fire, pointing forward, the back end out behind him, his
              right hand on the grip, his left on the front grip and his cheek against the side of
              the tube at the sight; carried on the same shoulder, tilted up, his right hand on
              the grip and the left arm free.
     pistol   both arms out at his own arm's length and the hands together to fire, the head
              down to the sights; at the compressed ready otherwise — and his long weapon is on
              its sling across his back (the renderer draws that).

   The firing hand is put on the grip and the other on the fore-end, and the arms are solved to
   reach them — two bones of HIS length (holdWeapon below), elbows down — so an elbow is where an
   arm holding that weapon would put it. Where the fore-end of a long gun is further out than his
   arm, the hand goes as far along it as he can reach, which is what a man with a machine gun does.
   On the sights the head comes down until the eye is on the sight line: `sight` is the sight's
   height over the bore (and `side` how far to the left of it, for a launcher's), `eye` how far
   from the back end the eye is (EST, from each weapon's layout: over the pistol grip on a rifle,
   a hand's breadth behind a launcher's sight); `sh` is where a launcher rests on the shoulder,
   `over` how far its line is over the joint of that shoulder when he is on his feet (.1; the 84 mm is twice as
   thick). */
const GUNS     ={
 m4a1:{cls:'rifle',len:.84,grip:.21,fore:.5,sight:.065},
 ak74:{cls:'rifle',len:.94,grip:.25,fore:.547,sight:.05},
 ak103:{cls:'rifle',len:.94,grip:.25,fore:.549,sight:.05},
 /* (One gun 7.375) the AKM is an AK in his hands, at its own length: it was held as an M4 (the rifle of its role: its
    grip 4 cm nearer the butt, its sights higher) and drawn as an AK-103 shrunk to fit */
 akm:{cls:'rifle',len:.88,grip:.25,fore:.531,sight:.05},
 m110:{cls:'rifle',len:1.03,grip:.26,fore:.58,bipod:true,sight:.075},
 svd:{cls:'rifle',len:1.22,grip:.26,fore:.602,sight:.075},
 sniper338:{cls:'rifle',len:1.25,grip:.28,fore:.611,bipod:true,sight:.08},
 shotgun:{cls:'rifle',len:1.01,grip:.25,fore:.617,sight:.035},
 /* (Openings) What the grenadier carries is a carbine with a 40 mm tube under its barrel, in the battle (his other weapon is
    that carbine) and in the view down it; from across the street it had been drawn as a break-open launcher with a wooden
    stock. It is the carbine now, everywhere, held as one, his other hand round the tube. */
 gl40:{cls:'rifle',len:.84,grip:.21,fore:.5,sight:.065},
 torus1:{cls:'rifle',len:.78,grip:.264,fore:.638,sight:.068},   // (Sparks) the plasma carbine
 mp5:{cls:'smg',len:.68,grip:.25,fore:.538,sight:.05},   // (Openings) its stock run out, and his other hand on its guard, not on the front of its magazine well
 /* (Gunners 7.131) a belt-fed gun's support hand, its own (gunnerHand below), each [along the gun from the butt, over the
    bore (under it for the box), to its left] in metres: `box` under the ammunition box, the glove against its flat
    bottom as gl-world.js MODELS draws it (a segment hanging at one place along the gun, 4 cm of palm under it); `top` on the feed cover behind where the belt goes in (cinder-vids H5b 0:30, W2 0:04);
    `stock` on top of the butt, 15 cm from the butt plate as measured in cinder-vids T1; `handle` its carrying handle
    [along, over the bore], where it is carried at his side (handsHold's trail) */
 /* (Openings) the M249 with its stock run out: its overall length was right and its grip 6 cm too near the butt */
 m249:{cls:'mg',len:1.04,grip:.32,fore:.582,bipod:true,sight:.06,hold:{box:[.46,.175,.05],top:[.38,.075,.02],stock:[.14,.055,.01]}},
 m240b:{cls:'mg',len:1.24,grip:.28,fore:.62,bipod:true,sight:.065,hold:{box:[.46,.155,.07],top:[.38,.075,.02],stock:[.15,.055,.01],handle:[.68,.075]}},
 /* the PKM's box hangs under the right of its receiver, clear of a left forearm on the fore-end, which keeps it */
 pkm:{cls:'mg',len:1.17,grip:.28,fore:.6,bipod:true,sight:.06,hold:{box:null,top:null,stock:[.15,.02,.01]}},
 /* (Openings) The two that are not rifles of the squad's: a townsman's or a policeman's pump gun, a deer rifle. They were held as
    the carbine of the rifle's role, 14 and 22 cm shorter than they are. */
 r870:{cls:'rifle',len:.98,grip:.24,fore:.668,sight:.03},
 hunting308:{cls:'rifle',len:1.06,grip:.28,fore:.6,sight:.06},
 /* The launchers' sights are on the left of the tube (the 84 mm's on its bracket; the RPG-7's), so the right eye is beside the
    tube, not over it.
    (Openings) Where a man holds them, off photographs of the tubes themselves: the 84 mm (an M3, 1,065 mm) with its trigger
    grip 73 cm from its back end and the grip in front of that at 93, borne on his shoulder just ahead of its middle; the RPG-7
    (950 mm) with its trigger grip at 78 cm and its other grip BEHIND that at 65, against his chest. They had been held 23 and
    32 cm further back than the grips are, with a third of the tube ahead of his hands and nothing in them. */
 launcher:{cls:'tube',len:1.065,grip:.73,fore:.941,sh:.45,eye:.6,sight:.055,side:.08,over:.115},
 rpg7:{cls:'tube',len:.95,grip:.785,fore:.658,sh:.45,eye:.57,sight:.035,side:.065},
 m9:{cls:'pistol',len:.22,grip:0,fore:0},
 /* Factions 4.3: the Legion's battle rifle and marksman rifle, and the militia's belt-fed RPD. */
 g3:{cls:'rifle',len:1.02,grip:.26,fore:.621,sight:.055},
 dmr762:{cls:'rifle',len:1.06,grip:.27,fore:.565,bipod:true,sight:.075},
 /* (Openings) with a shape of its own: it was drawn as the M249. Its drum hangs where a forearm on the wooden fore-end passes
    behind it, and that is where its gunner's hand goes, as the PKM's does. */
 rpd:{cls:'mg',len:1.04,grip:.25,fore:.56,bipod:true,sight:.055,hold:{box:null,top:null,stock:[.15,.02,.01]}},
 amr127:{cls:'rifle',len:1.45,grip:.3,fore:.716,bipod:true,sight:.08},
 m107:{cls:'rifle',len:1.45,grip:.3,fore:.7,bipod:true,sight:.08},   // (Openings) the same gun, as the Army bought it: it had its figures only in the page
 /* Living 2 (pistols.js): the handguns' drawn shapes, at their own lengths; each gun of the catalogue is held at its
    own length (pistolGun below), and its shape stretched to it. */
 pistolFull:{cls:'pistol',len:.21,grip:0,fore:0},pistolCompact:{cls:'pistol',len:.18,grip:0,fore:0},
 pocket:{cls:'pistol',len:.13,grip:0,fore:0},pistolOld:{cls:'pistol',len:.2,grip:0,fore:0},
 p1911:{cls:'pistol',len:.216,grip:0,fore:0},luger:{cls:'pistol',len:.222,grip:0,fore:0},
 revolverBlue:{cls:'pistol',len:.235,grip:0,fore:0},revolverSteel:{cls:'pistol',len:.243,grip:0,fore:0},
 topbreak:{cls:'pistol',len:.27,grip:0,fore:0}
};
const ROLE_GUN     ={RIFLE:'m4a1',MG:'m249',AT:'launcher',MARKSMAN:'m110',SNIPER:'sniper338',SCOUT:'m4a1',
 MEDIC:'m4a1',ENGINEER:'m4a1',GRENADIER:'gl40',BREACHER:'shotgun',SUPPLY:'m4a1',PISTOL:'m9',SMG:'mp5'};
/* A pistol of the catalogue (pistols.js) is held at its own length. */
const PISTOL_GUN=new Map();
function pistolGun(id     ){
 const S=root.CinderSim&&root.CinderSim.Simulation,w=S&&S.weaponProfiles&&S.weaponProfiles[id];
 if(!w||!w.pistol||!w.length)return null;
 let g=PISTOL_GUN.get(id);if(!g)PISTOL_GUN.set(id,g={cls:'pistol',len:w.length,grip:0,fore:0});
 return g;
}
function gunOf(weapon     ,id     ){return GUNS[id]||(id&&pistolGun(id))||GUNS[ROLE_GUN[weapon]]||GUNS.m4a1;}
/* Kept for anything that still asks by role. */
const WEAPON_LEN=Object.fromEntries(Object.entries(ROLE_GUN).map(([r,id]     )=>[r,GUNS[id].len]));
/* ---- the weapons ------------------------------------------------------------------------------

   Every gun used to be the same stick in two thicknesses. A gun is now drawn as the gun it is,
   from its parts, along the line the pose gave it — butt to muzzle — so the model goes wherever
   the hands put it, onto the ground with a body, and across a man's back when his pistol is out.
   The shapes are the ones that tell you what a man is carrying from across the street: the
   curved magazine and wooden furniture of a Kalashnikov, the box and bipod of a machine gun, the
   telescope on a marksman's rifle, the pump under a shotgun, the fat tube of a launcher and the
   warhead on the front of an RPG, the stubby barrel of a grenade launcher, a pistol that is a
   pistol. Parts are in metres along the weapon from the butt (`a`,`b`), and below the bore
   (`dn`, negative is above it); a `drop` hangs from the bore — magazines, grips, legs.

   (Drawn 7.135) Moved here from gl-world.js, where it was presentation only and nothing read it back: the hands and the
   clearance held a stick of the gun's length (GUNS) while the page drew these parts, and an arm the stick cleared went
   into the receiver the page drew. Now one model of each gun: the page draws these parts, the hands take its grip
   (gripHand) and the clearance clears them (gunCaps). This is a battle script, so the M-6 Saw's barrels are laid round
   by the kit's cos and sin (CinderDMath, the same bits here; test-living-2-exact), not Math's. */
const DMK=root.CinderDMath||Math;
const W_=(a     ,b     ,w     ,c     ,dn=0,sd=0)=>({a,b,w,c,dn,sd});
const D_=(at     ,len     ,w     ,c     ,lean=0,sd=0)=>({drop:true,at,len,w,c,lean,sd});
const MODELS     ={
 m4a1:[W_(0,.2,.05,'black',.02),W_(.19,.47,.058,'black'),D_(.25,.09,.03,'black',-.35),D_(.37,.15,.036,'black',.12),
  W_(.47,.7,.05,'black'),W_(.7,.84,.019,'metal'),W_(.29,.42,.034,'black',-.046)],
 ak74:[W_(0,.25,.05,'wood',.025),W_(.24,.53,.055,'metal'),D_(.3,.09,.03,'wood',-.4),D_(.43,.17,.034,'bakelite',.5),
  W_(.53,.69,.05,'wood'),W_(.53,.72,.017,'metal',-.035),W_(.69,.94,.019,'metal')],
 ak103:[W_(0,.24,.05,'black',.025),W_(.23,.51,.056,'metal'),D_(.302,.09,.03,'black',-.4),D_(.41,.17,.036,'black',.5),
  W_(.51,.66,.05,'black'),W_(.51,.69,.017,'metal',-.035),W_(.66,.94,.021,'metal')],
 torus1:[W_(.02,.26,.04,'metal'),W_(.25,.44,.042,'black'),W_(.44,.52,.046,'metal'),W_(.52,.58,.05,'metal'),W_(.59,.72,.046,'wood'),W_(.72,.78,.036,'metal'),D_(.324,.1,.03,'black',-.3),D_(.43,.15,.026,'metal',0)],
 mp5:[W_(0,.25,.022,'metal',.01),W_(.24,.6,.056,'black'),D_(.293,.09,.03,'black',-.35),D_(.43,.15,.03,'black',.35),
  W_(.6,.68,.03,'black')],
 shotgun:[W_(0,.27,.055,'black',.02),W_(.26,.45,.058,'black'),D_(.28,.09,.03,'black',-.35),
  W_(.45,1.01,.022,'metal'),W_(.45,.9,.022,'metal',.035),W_(.52,.67,.045,'black',.035)],
 gl40:[W_(0,.2,.05,'black',.02),W_(.19,.47,.058,'black'),D_(.25,.09,.03,'black',-.35),D_(.37,.15,.036,'black',.12),
  W_(.47,.7,.05,'black'),W_(.7,.84,.019,'metal'),W_(.29,.42,.034,'black',-.046),W_(.44,.75,.048,'black',.056)],
 /* (Openings) the Legion's battle rifle, which had no shape of its own and was drawn as the carbine of the rifle's role: a
    straight green stock, a long pressed receiver, a slim magazine well forward, a slotted guard under the cocking tube, and its
    sights at both ends */
 g3:[W_(0,.3,.045,'olive',.02),W_(.29,.62,.05,'metal'),D_(.351,.1,.032,'olive',-.35),D_(.49,.14,.03,'metal',.08),
  W_(.62,.87,.05,'olive'),W_(.6,.9,.022,'metal',-.03),W_(.87,1.02,.018,'metal'),D_(.88,-.05,.012,'metal'),D_(.32,-.05,.018,'metal')],
 m249:[W_(0,.28,.055,'black',.02),W_(.27,.61,.074,'black'),D_(.33,.1,.032,'black',-.3),D_(.46,.12,.085,'olive',0,.05),
  W_(.42,.61,.03,'black',-.035),W_(.61,1.04,.024,'metal'),W_(.68,.86,.05,'black'),
  /* (One gun 7.375) Its feed cover, on the receiver (it was a bar hung 2 cm over it, joined to nothing: a sight in the
     air). And what stands on the gun, as on the gun drawn close (pov-weapons.ts): the rear sight on the back of the
     cover, the carrying handle on its two posts over the barrel, the front sight. The same for the other belt-fed
     guns, and each rifle's telescope stands on its rings. */
  D_(.43,-.062,.016,'black'),D_(.66,-.06,.012,'black'),D_(.74,-.06,.012,'black'),W_(.65,.75,.018,'black',-.055),D_(.8,-.045,.012,'black')],
 rpd:[W_(0,.22,.045,'wood',.035),W_(.21,.5,.055,'metal'),D_(.256,.09,.03,'wood',-.35),D_(.42,.15,.08,'olive'),
  W_(.5,.65,.05,'wood',.01),W_(.64,1.04,.022,'metal'),W_(.64,.82,.02,'metal',.024),D_(1.0,-.045,.012,'metal'),D_(.46,-.05,.014,'metal')],
 m240b:[W_(0,.25,.055,'black',.02),W_(.24,.62,.08,'black'),D_(.3,.1,.032,'black',-.3),D_(.46,.1,.075,'olive',0,.07),
  W_(.62,1.24,.028,'metal'),W_(.66,.84,.05,'black'),
  /* (Gunners 7.131) its carrying handle over the barrel ahead of the receiver (cinder-vids H5b 0:30), which a gunner carries
     it by at his side (ragdoll.js GUNS m240b hold.handle): two posts up from the barrel and the bar across them */
  D_(.63,-.075,.016,'black'),D_(.73,-.075,.016,'black'),W_(.62,.74,.022,'black',-.075),
  D_(.3,-.062,.016,'black'),D_(1.12,-.045,.012,'black')],
 pkm:[W_(0,.27,.035,'wood',.03),W_(.26,.62,.07,'metal'),D_(.32,.1,.03,'wood',-.3),D_(.48,.11,.08,'olive',0,-.06),
  W_(.62,1.17,.024,'metal'),W_(.62,.72,.04,'metal',.01),
  D_(.43,-.055,.014,'black'),D_(1.09,-.04,.012,'black'),D_(.64,-.054,.012,'black'),D_(.71,-.054,.012,'black'),W_(.63,.72,.018,'wood',-.048)],
 m110:[W_(0,.26,.05,'tan',.02),W_(.25,.5,.056,'tan'),D_(.337,.09,.03,'black',-.35),D_(.44,.1,.036,'black',.1),
  W_(.5,.78,.05,'tan'),W_(.78,1.03,.02,'metal'),W_(.28,.54,.046,'black',-.07),W_(.27,.31,.03,'glass',-.07),
  D_(.34,-.06,.014,'black'),D_(.47,-.06,.014,'black')],
 svd:[W_(0,.26,.045,'wood',.03),W_(.25,.56,.052,'metal'),D_(.268,.09,.03,'wood',-.35),D_(.45,.12,.034,'metal',.2),
  W_(.56,.82,.048,'wood'),W_(.82,1.22,.018,'metal'),W_(.33,.53,.04,'black',-.07,.03),
  D_(.38,-.06,.014,'black',0,.03),D_(.48,-.06,.014,'black',0,.03)],
 sniper338:[W_(0,.3,.06,'olive',.02),W_(.29,.56,.06,'olive'),D_(.34,.09,.03,'black',-.35),D_(.45,.08,.036,'black'),
  W_(.56,1.25,.028,'metal'),W_(.3,.62,.052,'black',-.08),W_(.29,.33,.036,'glass',-.08),
  D_(.37,-.066,.016,'black'),D_(.53,-.066,.016,'black')],
 /* Working parts 7.7.1: the turn-bolts that had a carbine drawn for them, so that the bolt can be seen worked. The Kar
    98k: its wooden stock to the upper band, a straight wrist, the receiver and the barrel standing out in front (1.11 m,
    as quoted). A townsman's .308 deer rifle: a sporter's stock and grip, a scope on the receiver (EST, a 22-inch
    barrel). Each is held at the length the pose's table gives a rifle, and drawn to it (MODEL_LEN). */
 kar98:[W_(0,.3,.05,'wood',.03),W_(.28,.37,.036,'wood',.018),W_(.34,.52,.03,'metal',-.004),W_(.36,.95,.04,'wood',.014),
  W_(.5,1.11,.017,'metal',-.006),W_(.9,.93,.046,'metal',.012),D_(.42,.025,.03,'metal')],
 hunting308:[W_(0,.3,.05,'wood',.025),D_(.3,.07,.03,'wood',-.4),W_(.3,.5,.035,'metal',-.004),W_(.48,.72,.042,'wood',.012),
  W_(.5,1.06,.017,'metal',-.006),W_(.31,.6,.034,'black',-.055),W_(.56,.62,.048,'black',-.055),D_(.4,.035,.03,'metal'),
  D_(.36,-.05,.012,'black'),D_(.47,-.05,.012,'black')],
 /* The launchers' sights on the left of the tube (ragdoll.js GUNS: where the gunner's eye is).
    (Openings) each with its grips where they are, hanging far enough to be held, and its back end open: the 84 mm's cone, the
    RPG-7's bell and the wooden guard round its middle that his cheek lies against. */
 launcher:[W_(.2,1.065,.096,'olive'),W_(0,.21,.126,'olive'),W_(.44,.63,.11,'olive'),D_(.746,.16,.032,'black',-.2),D_(.935,.12,.03,'black'),
  W_(.68,.78,.03,'black',-.045,.08),D_(.75,.02,.03,'black',0,.045)],
 rpg7:[W_(0,.07,.1,'tube'),W_(.06,.95,.046,'tube'),D_(.792,.145,.03,'wood',-.12),D_(.655,.12,.028,'wood'),W_(.36,.62,.066,'wood'),
  W_(.62,.68,.056,'tube'),W_(.95,1.08,.1,'warhead'),W_(1.08,1.28,.05,'warhead'),D_(.645,-.07,.012,'black'),D_(.92,-.055,.01,'black')],
 m9:[W_(0,.22,.034,'black',-.01),W_(.02,.19,.03,'black',.02),D_(.03,.1,.032,'black',-.28)],
 /* Living 2 (pistols.js): the handguns by shape, each laid out at the length ragdoll.js gives the shape and stretched
    to its own gun's: a slide and frame over a grip, a pocket gun's small one, a 1911's thin slide, a Luger's barrel
    and toggle over its raked grip, a revolver's barrel, cylinder and frame. */
 pistolFull:[W_(0,.21,.033,'black',-.01),W_(.02,.18,.029,'black',.02),D_(.03,.1,.031,'black',-.28)],
 pistolCompact:[W_(0,.18,.031,'black',-.01),W_(.02,.155,.028,'black',.02),D_(.03,.085,.03,'black',-.25)],
 pocket:[W_(0,.13,.022,'black',-.008),W_(.015,.11,.02,'black',.014),D_(.02,.06,.022,'black',-.22)],
 pistolOld:[W_(0,.2,.03,'metal',-.01),W_(.02,.17,.027,'metal',.02),D_(.025,.1,.03,'bakelite',-.3)],
 p1911:[W_(0,.216,.029,'metal',-.01),W_(.02,.2,.025,'metal',.019),D_(.03,.1,.03,'bakelite',-.22)],
 luger:[W_(.09,.222,.015,'black',-.008),W_(0,.11,.03,'black',-.004),W_(0,.05,.02,'black',-.025),D_(.012,.105,.03,'wood',-.55)],
 revolverBlue:[W_(.105,.235,.017,'metal',-.012),W_(.055,.105,.042,'metal'),W_(0,.11,.024,'metal',.012),D_(.015,.09,.03,'wood',-.38)],
 revolverSteel:[W_(.105,.243,.021,'steel',-.012),W_(.055,.105,.044,'steel'),W_(0,.11,.026,'steel',.012),D_(.015,.095,.032,'black',-.38)],
 topbreak:[W_(.11,.27,.018,'black',-.01),W_(.06,.11,.043,'black'),W_(0,.075,.028,'black',.012),D_(.01,.1,.032,'bakelite',-.4)],
 /* The Foundry 7.0.20 (machines-arms.js; design sheet 1). The P-9 Lance: a short stock, the receiver, the cell under it,
    five accelerator coils down the bore and the muzzle ring past them; drawWeapon lights the coils and the muzzle violet.
    The M-6 Saw: the motor at the back, a receiver, six barrels in a cluster held by two clamp rings, the chute from the
    drum running down and back under it; the barrels turn while it fires. The Spike: a long 12.7 mm barrel with a brake,
    a box under the receiver and a telescope, and no bipod: it is fired standing, off the frame's arm. */
 p9lance:[W_(0,.2,.05,'housing',.015),W_(.19,.5,.075,'alloy'),D_(.27,.06,.032,'housing',-.3),D_(.32,.1,.075,'cell',0),
  W_(.24,.42,.03,'coil',-.065),W_(.5,1.0,.026,'housing'),
  W_(.52,.56,.068,'coil'),W_(.6,.64,.068,'coil'),W_(.68,.72,.068,'coil'),W_(.76,.8,.068,'coil'),W_(.84,.88,.068,'coil'),
  W_(.98,1.05,.04,'steel'),D_(.27,-.062,.012,'housing'),D_(.39,-.062,.012,'housing')],
 m6saw:[W_(0,.2,.1,'housing',.01),W_(.04,.16,.03,'coil',-.065),W_(.19,.36,.11,'alloy'),W_(.36,.42,.07,'steel'),
  ...[0,1,2,3,4,5].map(i=>Object.assign(W_(.42,.85,.017,'metal',-.032*DMK.cos(i*Math.PI/3),.032*DMK.sin(i*Math.PI/3)),{spin:i*Math.PI/3})),
  W_(.55,.58,.085,'housing'),W_(.82,.85,.085,'housing'),D_(.26,.32,.05,'housing',-.75)],
 spike127:[W_(0,.28,.055,'housing',.015),W_(.27,.6,.066,'alloy'),D_(.32,.09,.032,'housing',-.3),D_(.42,.16,.052,'housing',.1),
  W_(.33,.6,.05,'black',-.078),W_(.58,.61,.042,'glass',-.078),W_(.6,1.36,.029,'metal'),W_(.85,1.0,.045,'housing'),
  W_(1.36,1.45,.058,'black'),D_(.4,-.066,.016,'housing'),D_(.54,-.066,.016,'housing')],
 /* The M107 (machines-men.js), the men's 12.7 mm rifle: a deep receiver most of its length, the barrel recoiling inside
    it and standing out past its front, the pistol grip, the ten-round box, a long telescope on the rail, the bipod at
    the receiver's front (BIPOD below), and on the muzzle the big brake with its two ports, the bore showing between. */
 m107:[W_(0,.06,.07,'black',.02),W_(.05,.3,.05,'black',.025),W_(.29,.96,.072,'black'),D_(.37,.1,.034,'black',-.3),
  D_(.5,.13,.062,'black',.06),W_(.42,.8,.05,'black',-.095),W_(.4,.44,.058,'glass',-.095),W_(.78,.81,.052,'glass',-.095),
  W_(.96,1.34,.03,'metal'),W_(1.34,1.375,.072,'black'),W_(1.375,1.405,.034,'metal'),W_(1.405,1.45,.072,'black'),
  D_(.5,-.082,.016,'black'),D_(.7,-.082,.016,'black')]
};
const ROLE_MODEL     ={RIFLE:'m4a1',MG:'m249',AT:'launcher',MARKSMAN:'m110',SNIPER:'sniper338',SCOUT:'m4a1',
 MEDIC:'m4a1',ENGINEER:'m4a1',GRENADIER:'gl40',BREACHER:'shotgun',SUPPLY:'m4a1',PISTOL:'m9',SMG:'mp5'};
/* Guns with no model of their own, drawn as the gun they are: a townsman's pump as the shotgun, an AKM as the AK-103, the
   patrol rifle as the M4 (drawing only: each is held at the length the pose's table gives it, and its model is scaled to
   that length). MODEL_LEN: the length a model below is laid out at, where the pose's table has none. */
const MODEL_ALIAS     ={r870:'shotgun',akm:'ak103',ar15p:'m4a1',glock17:'pistolFull',amr127:'m107'};   // (the duty Glock as the Glock 17 of the catalogue is drawn, a striker gun: it had the M9's shape, and so a Beretta's hammer)
const MODEL_LEN     ={kar98:1.11,hunting308:1.06,m107:1.45};

/* (Drawn 7.135) Which model a gun is drawn as (gl-world.js modelOf, moved here): its own, the gun it is drawn as
   (MODEL_ALIAS), a pistol of the catalogue's shape (pistols.js `draw`), or its role's; `own` when the parts that move
   are its own gun's, not a stand-in's. Written into `out` (a fresh object if none). */
function modelOf(role     ,id     ,out      ){
 const o=out||{key:'m4a1',own:false},S=root.CinderSim&&root.CinderSim.Simulation,W=S&&S.weaponProfiles;
 const sh=!MODELS[id]&&id&&W&&W[id]?W[id].draw:null,alias=MODELS[id]?null:MODEL_ALIAS[id];
 o.key=MODELS[id]?id:alias||(sh&&MODELS[sh]?sh:ROLE_MODEL[role]||'m4a1');
 o.own=!!(MODELS[id]||alias||sh&&MODELS[sh]);
 return o;
}
/* (Drawn 7.135) The firing hand on the grip as it is drawn. Every hold put the hand on the bore line at GUNS.grip, 3 cm
   under it, while the model's pistol grip hangs from 1.5 cm to 10 or 11 cm under the bore, raked back: the hand was in the
   receiver and the forearm behind it ran up into the stock (1,435 of the 26,163 poses of the as-drawn sweep, Gunners
   7.131). gripOf finds a model's grip once: of its hanging parts the one nearest the pose's grip (within 15 cm), thin
   (4 cm at most) and long enough to hold (5 cm at least), so not a magazine, a trigger guard or the Saw's chute; a rifle
   with no pistol grip (the Kar 98k's straight wrist) has none and keeps the old place. gripHand puts the middle of the
   hand halfway down it (GRIP_F, EST: a palm about as long as the grip) and to its right (GRIP_SIDE): a right fist round a
   grip 3 cm thick has its palm and the back of the hand on the grip's right and only the fingertips round its left, so
   the middle of a fist 8.8 cm across (the drawn glove) is 2.5 cm right of the grip's (EST), and the forearm leaves it
   down the gun's right side rather than through the receiver. In the gun's own frame (gunFrame) at the model's scale to
   the gun held (k = the pose's length over the model's). */
const ZERO3=[0,0,0],GRIP_F=.5,GRIP_SIDE=.025,GRIP_OF=new Map(),GRIP_M={key:'',own:false};
function gripOf(role     ,id     ){
 const key=modelOf(role,id,GRIP_M).key;let r=GRIP_OF.get(key);
 if(r!==undefined)return r;
 const g=gunOf(role,id),L=GUNS[key]&&GUNS[key].len||MODEL_LEN[key]||g.len,parts=MODELS[key]||[];
 r=null;let best=.15;
 for(const q of parts)if(q.drop&&q.len>=.05&&q.w<=.04){const e=Math.abs(q.at*g.len/L-g.grip);if(e<best){best=e;r={at:q.at,len:q.len,lean:q.lean||0,sd:q.sd||0,L};}}
 GRIP_OF.set(key,r);return r;
}
/* side: 1 the fist's bulk on the grip's right, as a man holds a gun pointed away from him; -1 on its left, his own side of
   a gun laid across his knees pointing to his left, his hand round the grip from behind it */
function gripHand(G     ,g     ,b     ,d     ,out      ,side=1){
 const k=g.len/G.L,t=(G.at+G.lean*G.len*GRIP_F)*k,dn=.015+G.len*GRIP_F,sd=G.sd-GRIP_SIDE*side,F=gunFrame(d[0],d[1],d[2],0,true),o=out||[0,0,0];
 o[0]=b[0]+d[0]*t-F[3]*dn-F[0]*sd;o[1]=b[1]+d[1]*t-F[4]*dn-F[1]*sd;o[2]=b[2]+d[2]*t-F[5]*dn-F[2]*sd;
 return o;
}

const UPPER=.3,FORE=.3;
const norm=(v     )=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l];};
/* Two bones from the shoulder `S` to the hand `H` (local frame), the elbow bent towards `pole`: the
   middle joint and the end, the end brought in along the line if it is out of reach. Bones `a` and `b`
   long — an arm's unless a leg's are given. */
function solve2(S     ,H     ,pole     ,a=UPPER,b=FORE){
 let dx=H[0]-S[0],dy=H[1]-S[1],dz=H[2]-S[2],d=Math.hypot(dx,dy,dz);
 const most=a+b-.004;
 if(d>most){const k=most/d;dx*=k;dy*=k;dz*=k;d=most;H=[S[0]+dx,S[1]+dy,S[2]+dz];}
 d=Math.max(d,1e-4);
 const ux=dx/d,uy=dy/d,uz=dz/d;
 const x=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-x*x));
 let px=pole[0],py=pole[1],pz=pole[2];
 const dot=px*ux+py*uy+pz*uz;px-=ux*dot;py-=uy*dot;pz-=uz*dot;
 const pl=Math.hypot(px,py,pz)||1;px/=pl;py/=pl;pz/=pl;
 return[[S[0]+ux*x+px*h,S[1]+uy*x+py*h,S[2]+uz*x+pz*h],H];
}
function reach(P     ,el     ,ha     ,S     ,H     ,pole     ,a      ,b      ){
 const [E,T]=solve2(S,H,pole,a,b);
 P(el,E[0],E[1],E[2]);
 P(ha,T[0],T[1],T[2]);
}
/* The furthest point along the weapon, from `t` back towards `from`, that a hand on the
   shoulder `S` can reach (an arm `most` long, shoulder to grip). */
/* (Openings: exactly, where the gun's line meets a ball of his arm's length about his shoulder. It was looked for in steps of 25 mm,
   which left his hand up to that much short, and moved it by a step at a time as he breathed.) a, b: the line at 0 and at 1 m. */
function along(a     ,b     ,S     ,t     ,from     ,most        ){
 const R=most-.01,x=a[0]-S[0],y=a[1]-S[1],z=a[2]-S[2],u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],k=x*u+y*v+z*w,q=k*k-(x*x+y*y+z*z)+R*R;
 return q<0?from:Math.max(from,Math.min(t,Math.sqrt(q)-k));
}
/* (Openings) HIS SHOULDER GOES WITH A HAND THAT REACHES. It is the end of his collar bone, 17 cm out from the breastbone, and turns
   about it: 20 to 25 degrees forward brings the shoulder 7 cm on (EST). So a long gun's fore-end is held with the left
   shoulder well forward; it had stayed square, and the hand of a man with a pump gun closed on the air behind its fore-end.
   No more than the reach needs: a carbine's guard is within his arm's length and he stands as he did. S, his shoulder, is moved
   towards H, where the hand is going; true if it was. */
const GIRDLE=.07;
function shoulderTo(S     ,H0        ,H1        ,H2        ,most        ){
 const x=H0-S[0],y=H1-S[1],z=H2-S[2],d=Math.hypot(x,y,z),far=d-(most-.01);
 if(!(far>0))return false;
 const k=Math.min(GIRDLE,far)/d;S[0]+=x*k;S[1]+=y*k;S[2]+=z*k;return true;
}
/* ---- his own arms, and the weapon at its own length on him (Living 2: bodies) ---------------------------------

   The holds were worked out in the figure's frame — the standard man's, with two 0.3 m bones for every arm — and the
   figure was then stretched to the man: the weapon was put back to its own length afterwards with his hands left where
   the stretched one had them, and an arm was as long as the stretch made it (a long-legged man's squashed with his
   trunk). The launcher's carry put the right hand four centimetres from the shoulder joint, so the elbow was thrown out
   sideways a forearm's length: the arm "straight out" and the tube level by his head that was seen on the 199 cm man,
   and on every man with a launcher. Now the holds are his. His shoulders are where the figure puts them, in metres
   (`M.to`); the weapon is its own length from where it sits on him; each hand is on its grip and each arm is solved
   with his own upper arm and elbow-to-grip (S.bodyOf's segment lengths, physique.js: Drillis & Contini 1966; the grip
   0.4 of the hand's length from the wrist, EST against Pheasant's elbow-grip length, 351 mm for a 1.74 m man); and
   all of it is written back into the figure (`M.from`), so that drawn, his arms are his arms' length. Without a body,
   the standard man's arms, scaled with his build. */
const ARM={upper:.186*1.75,fore:(.146+.4*.108)*1.75};
const SAME={to:(p     )=>p,from:(p     )=>p,a:ARM.upper,b:ARM.fore};
const add=(a     ,d     ,t     )=>[a[0]+d[0]*t,a[1]+d[1]*t,a[2]+d[2]*t];
/* (Even keel 7.397) A FREE ARM, as a man's hangs: an arm with nothing in its hand (a gun slung or on his back, put down,
   a launcher on his shoulder held by the other hand, a hand at rest in the middle of an act). The hand and the elbow are
   shares of the arm's reach from its shoulder, in his frame (forward, his left, up; the right arm's left is its out).
   At rest, the recorded men standing (walk.bin, the standing takes): the hand 0.123 of the reach forward of the shoulder,
   0.104 out and 0.973 under it, the elbow 0.018 back, 0.1 out and 0.43 under; 0.986 of his reach, the elbow bent 19
   degrees, behind the line from shoulder to hand as an elbow is. In step gives the recorded man's own arms each picture
   (moves.ts rawFig, the same shares), so the arm swings as his did: up to 52 degrees at the elbow walking, more running.
   The way the elbow goes is the recorded elbow's, and 0.03 of the reach back besides (back): where the recorded arm is
   all but straight its elbow is all but on the line and its side could turn from one picture to the next (as the knee:
   moves.ts K.knee).
   It was a hand under the shoulder at 0.93 of his reach with the elbow's way forward ([0.3, 0.15, -1]): the elbow bent
   43 degrees the wrong way, and every man with his rifle slung walked with an arm that looked broken. */
const FREE_ARM={hand:[.123,.104,-.973],elbow:[-.018,.1,-.43],back:.03,swing:3};
/* the free arm's hand (H, in his metres) and the way its elbow goes (Po), for arm k (0 his left, 1 his right) from
   shoulder sh with reach most: as the recorded arms have it (arms: In step's s.rec, the arms' shares at 12-17 and 21-26),
   else hanging at rest and swung with his stride (swing, as holdWeapon has it: forward with the other leg) */
function freeHand(k        ,sh     ,most        ,swing        ,arms     ,H     ,Po     ){
 const F=FREE_ARM,s=k?-1:1;
 if(arms){
  const h=k?24:15,e=k?21:12;
  H[0]=sh[0]+arms[h]*most;H[1]=sh[1]+arms[h+1]*most;H[2]=sh[2]+arms[h+2]*most;
  Po[0]=arms[e]-F.back;Po[1]=arms[e+1];Po[2]=arms[e+2];
 }else{
  H[0]=sh[0]+F.hand[0]*most+(k?swing:-swing)*F.swing;H[1]=sh[1]+s*F.hand[1]*most;H[2]=sh[2]+F.hand[2]*most;
  Po[0]=F.elbow[0]-F.back;Po[1]=s*F.elbow[1];Po[2]=F.elbow[2];
 }
}
const FA_H=[0,0,0],FA_P=[0,0,0];
/* (Raise 7.124) THE HEAD ON ITS NECK. Aiming, the hold put the head wherever the eye had to be for the sights, and nothing
   asked whether a neck could put it there: a man standing on a rifle's sights had his neck bent 65 degrees forward and 31
   to the side and squashed to four-fifths of its length (on a pistol's, to a little over half), his head hanging in front
   of his chest. Now the head goes only where a neck takes it: its own length (the pose's, top of the trunk to the head)
   from the top of the trunk, bent forward (the chin down) at most NECK.flex past where the pose carries it, back at most
   NECK.ext, to either side at most NECK.side, measured against the trunk (pelvis to chest), not the vertical. The weapon
   comes to the eye instead, as a man brings a rifle to his face: a rifle's or a machine gun's bore lies near the top of
   its butt, NECK.comb over the middle of the plate in the pocket of his shoulder, where the hold had put the bore itself;
   then the weapon is brought up to the eye of a head on a cheek weld (bent NECK.weld forward and NECK.tilt onto the stock;
   a pistol's head only nods, NECK.nod, and holds no stock), across the weapon's own line (never along it), as far as
   NECK.move lets the hold carry it (a long gun a few centimetres in the shoulder, a pistol as far as the arms carry it);
   and only what is still left the neck bends for, within its range. EST throughout: a cheek weld bends the neck about 20
   degrees, well inside its range (about 45-50 forward, 60 back, 45 to a side, as recalled); the comb from a rifle's
   straight-line stock. Prone is as it was (the prone head is its own). */
const NECK={flex:35*Math.PI/180,ext:40*Math.PI/180,side:25*Math.PI/180,comb:.05,
 weld:18*Math.PI/180,tilt:12*Math.PI/180,nod:12*Math.PI/180,move:{long:[.03,.03,.04],pistol:[.25,.1,.1],tube:[.04,.01,.04]}};
/* (Openings) how far his head's middle is to the left of a launcher's sight: his eye's three and a half centimetres, and one
   more, for the cup on his ear has to go in between his head and the tube. His head does not lean onto a tube as onto a stock
   (NECK.tilt): the sight is on the far side of it from his shoulder. Leaning, he looked over the top of it, his ear was
   in the handle, and the tube was drawn down to him through his shoulder (NECK.move: a centimetre, now) */
const TUBE_EYE=.045;
/* C, H0, Pv: the top of the trunk, the head where the pose carries it and the pelvis, in his metres; head: the head the hold
   wants (given back where his neck puts it); b, rH, lH: the butt and the hands the hold has (moved with the weapon; a hand
   may be null), d the bore. Nothing allocated: both holds (holdWeapon, holdWeaponFast) call it on their own arrays. */
function neckHold(C     ,H0     ,Pv     ,head     ,g     ,aim     ,hc     ,b     ,d     ,rH     ,lH     ){
 const cls=g.cls,long=cls!=='pistol'&&cls!=='tube';
 /* the hold put the head to the sights: the eye a hand's breadth in front of the head's middle, a little right of it and
    below it, as each hold has it */
 const meets=aim&&(cls==='pistol'||cls==='tube'||hc!=='high');
 const e0=.1,e1=cls==='tube'?-((g.side||0)+TUBE_EYE):-.035,e2=cls==='pistol'?-.01:-.02;
 if(meets&&long){b[2]+=NECK.comb;head[2]+=NECK.comb;if(rH)rH[2]+=NECK.comb;if(lH)lH[2]+=NECK.comb;}
 /* the trunk's frame: u up it, f his facing square to it (the hold's x), l his left */
 let ux=C[0]-Pv[0],uy=C[1]-Pv[1],uz=C[2]-Pv[2];const ul=Math.hypot(ux,uy,uz)||1;ux/=ul;uy/=ul;uz/=ul;
 let f0=1-ux*ux,f1=-ux*uy,f2=-ux*uz;const fl=Math.hypot(f0,f1,f2)||1;f0/=fl;f1/=fl;f2/=fl;
 const l0=uy*f2-uz*f1,l1=uz*f0-ux*f2,l2=ux*f1-uy*f0;
 const nx=H0[0]-C[0],ny=H0[1]-C[1],nz=H0[2]-C[2],L=Math.hypot(nx,ny,nz);
 const na=nx*ux+ny*uy+nz*uz,nb=nx*f0+ny*f1+nz*f2,p0=Math.atan2(nb,na),s0=Math.atan2(nx*l0+ny*l1+nz*l2,Math.hypot(na,nb));
 /* the head at a bend p (forward) and q (to his left), and its eye, into NK */
 const at=(p     ,q     )=>{
  const cq=Math.cos(q),aa=cq*Math.cos(p),cc=cq*Math.sin(p),sq=Math.sin(q);
  const n0=ux*aa+f0*cc+l0*sq,n1=uy*aa+f1*cc+l1*sq,n2=uz*aa+f2*cc+l2*sq;
  let h0=1-n0*n0,h1=-n0*n1,h2=-n0*n2;const hl=Math.hypot(h0,h1,h2)||1;h0/=hl;h1/=hl;h2/=hl;
  const k0=n1*h2-n2*h1,k1=n2*h0-n0*h2,k2=n0*h1-n1*h0;
  NK[0]=C[0]+L*n0;NK[1]=C[1]+L*n1;NK[2]=C[2]+L*n2;
  NK[3]=NK[0]+e0*h0+e1*k0+e2*n0;NK[4]=NK[1]+e0*h1+e1*k1+e2*n1;NK[5]=NK[2]+e0*h2+e1*k2+e2*n2;
 };
 const clampP=(p     )=>p<p0-NECK.ext?p0-NECK.ext:p>p0+NECK.flex?p0+NECK.flex:p,clampQ=(q     )=>q<s0-NECK.side?s0-NECK.side:q>s0+NECK.side?s0+NECK.side:q;
 if(!meets){
  /* a head the hold put somewhere else (an act in his hands, looking at them): only where his neck takes it */
  const vx=head[0]-C[0],vy=head[1]-C[1],vz=head[2]-C[2],va=vx*ux+vy*uy+vz*uz,vb=vx*f0+vy*f1+vz*f2;
  at(clampP(Math.atan2(vb,va)),clampQ(Math.atan2(vx*l0+vy*l1+vz*l2,Math.hypot(va,vb))));
  head[0]=NK[0];head[1]=NK[1];head[2]=NK[2];return;
 }
 /* 1. the weapon to the eye of a head on a cheek weld (a pistol's: a nod), across its own line, as far as the hold carries it */
 const pistol=cls==='pistol',pw=p0+(pistol?NECK.nod:NECK.weld),qw=s0-(long?NECK.tilt:0);
 at(pw,qw);
 const ex=NK[3],ey=NK[4],ez=NK[5];
 let mx=ex-head[0]-e0,my=ey-head[1]-e1,mz=ez-head[2]-e2;
 const al=mx*d[0]+my*d[1]+mz*d[2];mx-=d[0]*al;my-=d[1]*al;mz-=d[2]*al;
 const tx=mx,ty=my,tz=mz;
 const lim=pistol?NECK.move.pistol:cls==='tube'?NECK.move.tube:NECK.move.long;
 mz=mz>lim[0]?lim[0]:mz<-lim[1]?-lim[1]:mz;my=my>lim[2]?lim[2]:my<-lim[2]?-lim[2]:my;mx=mx>lim[2]?lim[2]:mx<-lim[2]?-lim[2]:mx;
 b[0]+=mx;b[1]+=my;b[2]+=mz;
 if(rH){rH[0]+=mx;rH[1]+=my;rH[2]+=mz;}
 if(lH){lH[0]+=mx;lH[1]+=my;lH[2]+=mz;}
 /* 2. the neck for the rest: what the weapon could not take up, across its line, the welded eye moves by; the head under
    that eye (its middle the eye's offset back from it), as near as a neck bends. Nothing left: the weld as it is. */
 const rx=tx-mx,ry=ty-my,rz=tz-mz;
 if(pistol||rx*rx+ry*ry+rz*rz<1e-8){at(pw,qw);head[0]=NK[0];head[1]=NK[1];head[2]=NK[2];return;}
 const hx0=NK[0],hy0=NK[1],hz0=NK[2];
 const vx=hx0-rx-C[0],vy=hy0-ry-C[1],vz=hz0-rz-C[2],va=vx*ux+vy*uy+vz*uz,vb=vx*f0+vy*f1+vz*f2;
 at(clampP(Math.atan2(vb,va)),clampQ(Math.atan2(vx*l0+vy*l1+vz*l2,Math.hypot(va,vb))));
 head[0]=NK[0];head[1]=NK[1];head[2]=NK[2];
}
const NK=[0,0,0,0,0,0];
/* The weapon and both arms, for a man who is not carrying anybody. `k` holds the shoulders
   (local frame), what he is doing, and his metres (`M`). */
function holdWeapon(P     ,g     ,k     ){
 const M=k.M||SAME,A=M.a,Bn=M.b,most=A+Bn,loc=M.to;
 const put=(j     ,m     )=>{const l=M.from(m);P(j,l[0],l[1],l[2]);};
 const prone=k.posture==='prone',kick=k.kick;
 const sprint=k.pace==='sprint'&&k.moving&&!prone;
 const aim=k.aiming&&!sprint;
 const swing=k.moving&&!aim?k.sw*.035:0;
 const shR=loc(k.shR),shL=loc(k.shL);
 /* The butt in the pocket of his shoulder, a little inside the joint; on the sights, up with the shoulder (EST). */
 const pocket=loc([k.shR[0]+.03-kick,k.shR[1]+.05,k.shR[2]+(prone?.03:aim?.025:0)]);
 let b,d,rHand=null,lHand=undefined,drop=.03,head=null;
 /* The elbows hang: down and a little out, the right one a little more on the sights (EST). */
 let poleR=aim?[0,-.5,-1]:[-.15,-.35,-1],poleL=[0,.35,-1];
 if(g.cls==='pistol'){
  let G;
  if(aim){
   /* Out at his own arm's length, the elbows just short of locked (0.94 of shoulder to grip, EST), the gun on the
      line of his body a little right of its middle, and up to his eye: the head comes down and forward until the
      eye is behind the sights (2.5 cm over the bore, EST), the middle of the head a little left of the right eye. */
   const h=prone?.07:.1,y=(shR[1]+shL[1])/2-.03,lat=shR[1]-y,f=Math.sqrt(Math.max(.04,(.94*most)**2-lat*lat-h*h));
   G=[shR[0]+f-kick*.6,y,shR[2]+h];
   d=norm([1,0,kick*5]);
   if(!prone)head=[shR[0]+.07,y+.035,G[2]+.035];
  }else{
   G=sprint?loc([k.front+.06,-.22,k.pz+.1]):prone?loc([k.shR[0]+.36,-.06,k.shR[2]+.03]):loc([k.shR[0]+.27,-.07,k.shR[2]-.2]);
   d=sprint?norm([.45,0,-.9]):prone?norm([1,0,.02]):norm([.8,.05,-.6]);
  }
  b=G;rHand=[G[0],G[1],G[2]-.035];
  lHand=sprint?null:[G[0]-.015,G[1]+.04,G[2]-.05];
  /* Out in front the elbows are down and a little out; held in, or down at his side running, they are back (EST). */
  if(aim){poleR=[0,-.4,-1];poleL=[0,.4,-1];}else if(sprint){poleR=[-1,-.25,-.2];}else{poleR=[-.4,-.25,-1];poleL=[-.4,.25,-1];}
 }else if(g.cls==='tube'){
  /* On the right shoulder: the tube's underside on top of it (its middle about 10 cm over the joint, EST), a little
     inside it, and the back end `sh` behind him. Aimed, it points where he looks, the right hand on the grip and the
     left on the front grip, and his cheek is against the side of the tube at the sight. Carried, it lies on the same
     shoulder tilted up (EST 25°, 35° running), the right hand on the grip and the left arm free. Lying, it is on the
     shoulder he is propped on. */
  d=norm([1,0,aim||prone?-.015:sprint||k.moving&&k.pace==='run'?.7:.47]);
  const sh=g.sh??.3;
  b=add([shR[0]-kick,shR[1]+.03,shR[2]+(!prone&&g.over||.1)],d,-sh);drop=.06;
  poleR=[-.1,-.3,-1];poleL=[0,.3,-1];
  if(!(aim||prone))lHand=null;
  else if(!prone){const eye=add(b,d,g.eye??.45);head=[eye[0]-.1,eye[1]+(g.side||0)+TUBE_EYE,eye[2]+(g.sight||.05)+.02];}
 }else if(g.cls==='mg'){
  if(aim||prone){b=pocket;d=norm([1,.06,prone?.01:-.01]);}
  else if(sprint){b=loc([k.front+.12,-.22,k.pz+.12]);d=norm([.3,.7,.64]);}
  else{b=loc([k.front-.03+swing,-.17,k.pz+.24]);d=norm([.97,.2,-.08]);drop=.05;poleR=[-.3,-.3,-1];}
 }else{
  if(aim){b=pocket;d=norm([1,.07,prone?.015:-.01]);}
  else if(prone){b=pocket;d=norm([1,.1,-.04]);}
  else if(sprint){b=loc([k.front+.13,-.21,k.pz+.12]);d=norm([.3,.72,.63]);}
  else{b=loc([k.shR[0]+.05+swing-kick,k.shR[1]+.06,k.shR[2]-.05]);d=norm([.8,.14,k.moving&&k.pace==='run'?-.72:-.56]);}
 }
 /* Hands 6.7.2 (hands.js): an act in his hands, drawn from the battle's own phases, and the carry the battle says. */
 let hd     =null,gs     =1,rFree     =false;
 if(!prone&&(k.hands||k.hc&&k.hc!=='patrol'&&k.hc!=='aim'))({b,d,rHand,lHand,drop,head,hd,gs,rFree}=handsHold(g,k,{b,d,rHand,lHand,drop,head,aim,sprint,shR,shL,pocket,loc,most}));
 gs=gs||1;
 /* (In the shoulder 7.243) his stock in his shoulder: the butt where the hold put it, in the pocket (on the sights, at
    the high ready, at the low ready, lying behind it), before his cheek brings it up to his eye. On his feet the gun's yaw
    is then his upper body's, a turret (livingPose, turnUpper), and only its pitch is the gun's own, about its butt */
 const inShoulder=inPocket(b,pocket),turret=inShoulder&&!prone;
 /* Shouldered and on the sights: the head down and across onto the stock until the eye is on the sight line, over
    the pistol grip (EST), the middle of the head a hand's breadth behind the eye
    (the eyes are at the front of a head about 20 cm long, EST) and a little left of it. */
 const weld=aim&&!prone&&g.cls!=='pistol'&&g.cls!=='tube'&&k.hc!=='high';
 if(weld){const eye=add(b,d,g.grip-.03);head=[eye[0]-.1,eye[1]+.035,eye[2]+(g.sight||.065)+.02];}
 SHOULDERED.turret=turret;SHOULDERED.weld=turret&&weld&&!!head;
 /* (Raise 7.124) ...and the head on his neck, the weapon brought to the eye (neckHold) */
 if(head&&k.head&&k.neck&&!prone){const N=k.neck;b=[b[0],b[1],b[2]];neckHold(loc(N.chest),loc(N.head),loc(N.pelvis),head,g,aim,k.hc,b,d,Array.isArray(rHand)?rHand:null,Array.isArray(lHand)?lHand:null);}
 /* The shot: the muzzle climbs about the shoulder — about the wrists, with a pistol — and comes back
    down (gl-world.js springs it). On his sights he cannot hold it perfectly still: it wanders, more
    when he is blown or being shot at. Walking, the weapon goes up and down with his steps. */
 if(k.rise){const c=Math.cos(k.rise),s=Math.sin(k.rise);d=[d[0]*c-d[2]*s,d[1],d[0]*s+d[2]*c];}
 if(k.sway&&aim){
  const t=k.t||0,e=k.seed||0,yw=k.sway*Math.sin(t*1.13+e),pt=k.sway*.75*Math.sin(t*1.71+e*1.37);
  const c=Math.cos(yw),s=Math.sin(yw);d=norm([d[0]*c-d[1]*s,d[0]*s+d[1]*c,d[2]+pt]);
 }
 /* (Weight and flinch 7.126) the gun's own weight in his hands as he moves (gl-world.js gunWeight): turned about his right
    hand on the grip, so the hand stays where it is and the muzzle and the butt swing round it (Gunners 7.131: about
    where it is borne, swingAt; In the shoulder 7.243: a stock in his shoulder pitches about its butt, and its yaw is his
    upper body's) */
 const b0=b,d0=d;   // (Openings) the gun as it lay before its weight swung it: what his left shoulder goes by (shoulderTo)
 if(k.gunY||k.gunP){
  /* (Drawn 7.135) about his fist on the drawn grip itself, 7 cm off the bore (H): turned about the bore above it, the gun
     went out of his hand by 7 sin(theta), 3 cm at the swing's end. The line turns; then the butt goes where the grip on
     the turned line is back in his fist (b = H - grip(d)), which holds as well for a gun held steep, whose side is his
     own right (gunFrame) and does not turn with it. Anything else turns about its point on the bore (st), as before */
  const st=swingAt(g,k.hc,inShoulder),H=!rHand&&!rFree&&k.gripPart&&st===g.grip?gripHand(k.gripPart,g,b,d,undefined,gs):null;
  const gx=b[0]+d[0]*st,gy=b[1]+d[1]*st,gz=b[2]+d[2]*st,gY=turret?0:k.gunY;
  /* (Right-handed) gunY is a turn in the world (gunWeight: the gun's yaw less his trunk's, growing east to south, to his
     right); in his own frame (forward, left, up) a turn that way is the negative one */
  if(gY){const c=Math.cos(gY),s=-Math.sin(gY);d=[d[0]*c-d[1]*s,d[0]*s+d[1]*c,d[2]];}
  if(k.gunP){const c=Math.cos(k.gunP),s=Math.sin(k.gunP);d=[d[0]*c-d[2]*s,d[1],d[0]*s+d[2]*c];}
  if(H){const o=gripHand(k.gripPart,g,ZERO3,d,undefined,gs);b=[H[0]-o[0],H[1]-o[1],H[2]-o[2]];}
  else b=[gx-d[0]*st,gy-d[1]*st,gz-d[2]*st];
  /* (In the shoulder 7.243) on his sights his cheek is on that stock, and his head dips with it, as far as his neck takes
     it (neckHold, a head put somewhere: only where his neck reaches); its yaw is the turret's */
  if(turret&&weld&&head&&k.gunP){
   dipRound(head,b,k.gunP);
   if(k.head&&k.neck){const N=k.neck;neckHold(loc(N.chest),loc(N.head),loc(N.pelvis),head,g,false,k.hc,b,d,null,null);}
  }
 }
 if(k.bob&&!aim)b=[b[0],b[1],b[2]+k.bob];
 const at=(t     )=>[b[0]+d[0]*t,b[1]+d[1]*t,b[2]+d[2]*t-drop];
 put(J.butt,b);put(J.muzzle,add(b,d,g.len));
 const arm=(el     ,ha     ,S     ,H     ,pole     )=>{const [E,T]=solve2(S,H,pole,A,Bn);put(el,E);put(ha,T);};
 if(hd&&hd.wellL)lHand=hd.wellL(at);
 /* Working parts 7.7.1 (gl-world.js workOf): an action being worked, with nothing else in his hands. His right hand
    goes from the grip to a turn-bolt's handle and with it, lifted on the bolt's axis and drawn back; his left goes back
    and home with a pump's fore-end. */
 const W=k.work;let worked=0;
 if(W&&!k.hands&&g.cls!=='pistol'&&g.cls!=='tube'){
  if(W.hand>0&&!rHand&&!rFree){const p=workHand(W,at(W.at-W.back),d),q=at(g.grip),w=W.hand;rHand=[q[0]+(p[0]-q[0])*w,q[1]+(p[1]-q[1])*w,q[2]+(p[2]-q[2])*w];}
  if(W.fore>0)worked=W.fore;
 }
 /* (Even keel 7.397) a free right arm (handsHold: nothing in that hand) hangs as the left */
 if(rFree){freeHand(1,shR,most,swing,k.arms,FA_H,FA_P);arm(J.rEl,J.rHa,shR,FA_H,FA_P);}
 else arm(J.rEl,J.rHa,shR,rHand||k.gripPart&&gripHand(k.gripPart,g,b,d,undefined,gs)||at(g.grip),poleR);   // (Drawn 7.135) on the grip as drawn
 // A free left arm: hanging, swinging with the stride (Even keel 7.397: freeHand)
 if(lHand===null){freeHand(0,shL,most,swing,k.arms,FA_H,FA_P);arm(J.lEl,J.lHa,shL,FA_H,FA_P);}
 else{
  /* (Gunners 7.131) a gunner's own hold, the elbow out to his side and back (EST) */
  const site=gunnerSite(prone,aim,k.hc),gh=lHand?null:!sprint&&k.hc!=='port'&&!worked&&gunnerHand(g,b,d,site);
  /* (Openings) his shoulder with it, by the gun as it lay before it swung: his two shoulders keep their line, and the stock its
     place between them, while its weight takes it round (In the shoulder 7.243) */
  const to=lHand||gh&&gunnerHand(g,b0,d0,site)||[b0[0]+d0[0]*g.fore,b0[1]+d0[1]*g.fore,b0[2]+d0[2]*g.fore-drop];
  if(shoulderTo(shL,to[0],to[1],to[2],most))put(J.lSh,shL);
  /* (Openings: a second grip behind the first, the RPG-7's; a pump's fore-end worked from where his hand is on it) */
  arm(J.lEl,J.lHa,shL,lHand||gh||at(along(at(0),at(1),shL,g.fore,Math.min(g.fore,g.grip+.12),most)-worked),gh?GH_POLE:poleL);
 }
 if(head&&k.head)put(J.head,HEADW<1&&k.neck?lerp(loc(k.neck.head),head,HEADW):head);
}
/* Where his right hand holds a turn-bolt's handle (Working parts 7.7.1): `p` the bolt's point on the gun's line, the knob
   five centimetres out from it on the bolt's axis at W.lift radians up from the right (the gun's right and up, `d` its
   bore). Shared by both poses, so that they agree. */
function workHand(W     ,p     ,d     ,out      ){
 const rl=Math.hypot(d[1],d[0])||1,R0=d[1]/rl,R1=-d[0]/rl;
 const U0=R1*d[2],U1=-R0*d[2],U2=R0*d[1]-R1*d[0];
 const c=Math.cos(W.lift)*.05,s=Math.sin(W.lift)*.05,o=out||[0,0,0];
 o[0]=p[0]+R0*c+U0*s;o[1]=p[1]+R1*c+U1*s;o[2]=p[2]+U2*s;return o;
}
/* (Gunners 7.131) A belt-fed gun's support hand where a gunner puts it, when nothing else has it. The box hangs where the
   hand on the fore-end used to be, so the forearm went through it. Up at his shoulder (on the sights, the high ready, the
   low ready), under the ammunition box, the palm bearing the gun from below near where its weight is (a 12 kg M240B is
   held by that hand, the grip and the sling); at his hip, where the sling bears it, over the top of the feed cover
   keeping the belt and the muzzle down (cinder-vids H5b, W2); lying behind the bipod, which bears it, over the top of the
   butt pulling it into his shoulder (T1). g.hold's points are in the gun's own frame (gunFrame): along the bore from the
   butt, up, and to its left. Shared by both poses, so that they agree; null where the gun has no hold of its own. */
/* (Gunners 7.131) where a gun's weight turns it (gunWeight's swing, the startle's dip), along it from the butt: about his
   hand on the grip, as 7.126 had every gun; a launcher about where it lies on his shoulder, which bears it (its grip
   hand 18 cm ahead of the shoulder: turned about the hand, its back end swung across his neck and pack and its middle
   lifted off the shoulder it lies on); a gun carried by its handle about the handle.
   (In the shoulder 7.243) A long gun with its stock in his shoulder (inShoulder: on the sights, at the high ready, at the
   low ready) is borne by his shoulder. Turned about his hand, its butt went round the other way from the muzzle by the
   grip's distance times the turn: a rifle's aim off toward his gun's side swung its butt in across his chest (an SVD's
   29 cm grip, 0.12 rad: 3.5 cm), and pitched up, down into the top of his front plate (0.06 rad: 1.7 cm), where the
   clearance turned the gun up to 13.7 degrees off its line (18.6 as the gun is drawn) to take the stock out. Turned
   about its butt instead, the fore end of the stock went in across his chest the other way, onto the plate it lies
   against at the high ready (11.9 degrees as drawn). So its pitch turns it about its butt, as the shot's climb, the
   wander on his sights and the clearance turn it; and its yaw is his upper body's (turnUpper): his shoulders, arms and
   gun go round together on his spine, a turret, and the stock keeps its place in his shoulder and on his carrier */
const swingAt=(g     ,hc     ,inShoulder          )=>g.cls==='tube'?g.sh??.3:inShoulder?0:hc==='trail'&&g.hold&&g.hold.handle?g.hold.handle[0]:g.grip;
/* (In the shoulder 7.243) the butt where the hold put it, in the pocket of his shoulder (both holds set it from the pocket
   itself, number for number) */
const inPocket=(b     ,pocket     )=>b[0]===pocket[0]&&b[1]===pocket[1]&&b[2]===pocket[2];
/* (In the shoulder 7.243) what the hold leaves for livingPose: whether the gun's yaw is his upper body's (turret), and his
   head with it, his cheek on the stock (weld) */
const SHOULDERED={turret:false,weld:false};
const TURRET=[J.lSh,J.rSh,J.lEl,J.rEl,J.lHa,J.rHa,J.butt,J.muzzle];
/* (In the shoulder 7.243) the turret: his shoulders, arms, hands and gun, and his head when his cheek is on the stock,
   turned by a about his spine (the line from his pelvis through his chest), a turn the world's way (gunY: east to south,
   to his right). His hips and legs stay; his trunk, drawn and cleared from his shoulders' line, turns with it */
function turnUpper(out     ,a        ,head         ){
 const ci=J.chest*3,pi=J.pelvis*3,cx=out[ci],cy=out[ci+1],cz=out[ci+2];
 let kx=cx-out[pi],ky=cy-out[pi+1],kz=cz-out[pi+2];const kl=Math.hypot(kx,ky,kz)||1;kx/=kl;ky/=kl;kz/=kl;
 const c=Math.cos(a),s=Math.sin(a);
 for(const j of TURRET)turnAbout(out,j,cx,cy,cz,kx,ky,kz,c,s);
 if(head)turnAbout(out,J.head,cx,cy,cz,kx,ky,kz,c,s);
}
/* (In the shoulder 7.243) a point dipped with the gun's pitch gP about its butt (about his left, as the bore turns: forward
   x and up z in his own frame, his left unchanged), in place; both holds call it, so that they agree to the bit */
function dipRound(p     ,b     ,gP        ){
 const x=p[0]-b[0],z=p[2]-b[2],c=Math.cos(gP),s=Math.sin(gP);
 p[0]=b[0]+(x*c-z*s);p[2]=b[2]+(x*s+z*c);return p;
}
/* (On the plate 7.256) HIS STOCK ON HIS CARRIER. The pocket puts the butt by his shoulder joint alone, and at the high
   ready the stock as it is drawn ran down into the top corner of his front plate: an AK-74's 0.4 cm in on the step, 0.7
   when the gun's weight dipped the muzzle. The clearance turns a shouldered gun about its butt, and with the stock in the
   plate only 10 cm ahead of the butt it turned the rifle 7 degrees off his aim to take 1.2 cm out (clearPose: in by more
   than CLEAR.margin, out to that margin clear). A stock does not go into a plate. It rests on it, and the gun and the
   shoulder under it ride up. So with his gun in his shoulder on his feet, on his sights or at the high ready, his
   shoulders, arms and gun (his head with them, his cheek on the stock) go together the least way out, by as far as the
   drawn stock is in his trunk and carrier, and the stock rests on the plate. His own trunk and carrier as the clearance
   has them (s.limbs, else the standard man's: bodyObstacles), the gun as it is drawn (capsOf) from the stock's heel on,
   as the clearance reads it. Nothing is turned: he aims along the line his hold gave. */
const REST     ={on:true,caps:null,modelL:1,facing:0},REST_M={key:'m4a1',own:false};   // on: false, as before (the stock where the pocket put it)
/* the parts of a gun that can reach his chest with its butt in his shoulder: those that begin within CLEAR.cheek of the
   butt (the stock, the receiver), once a model; the rest of it is out ahead of him (the test reads every part) */
const STOCK_OF=new Map();
function stockCaps(key     ){
 let s=STOCK_OF.get(key);if(s)return s;
 const c=capsOf(key),n=[];for(let i=0;i+4<c.length;i+=5)if(c[i]<CLEAR.cheek)for(let k=0;k<5;k++)n.push(c[i+k]);
 s=new Float64Array(n);STOCK_OF.set(key,s);return s;
}
function restOnCarrier(out     ,s     ,head         ){
 const M=modelOf(s.weapon,s.weaponId,REST_M),c=stockCaps(M.key);if(!c.length)return;
 REST.caps=c;REST.modelL=GUNS[M.key]&&GUNS[M.key].len||MODEL_LEN[M.key]||.84;REST.facing=s.facing||0;
 bodyObstacles(out,false,s.limbs||dressed(),true);
 const d=gunDeep(out,REST,CLEAR.stock,CLEAR.gun,'v');if(!(d>0))return;
 const x=PUSH[0]*d,y=PUSH[1]*d,z=PUSH[2]*d;
 for(const j of TURRET){const i=j*3;out[i]+=x;out[i+1]+=y;out[i+2]+=z;}
 if(head){const i=J.head*3;out[i]+=x;out[i+1]+=y;out[i+2]+=z;}
}
const GH_POLE=[-.3,.8,-1];
const gunnerSite=(prone     ,aim     ,hc     )=>prone?'stock':aim||hc==='low'?'box':'top';
function gunnerHand(g     ,b     ,d     ,site     ,out      ){
 const H=g.hold,P=H&&H[site];
 if(!P)return null;
 const G=gunFrame(d[0],d[1],d[2],0,true),up=site==='box'?-P[1]:P[1],o=out||[0,0,0];
 o[0]=b[0]+d[0]*P[0]+G[3]*up-G[0]*P[2];o[1]=b[1]+d[1]*P[0]+G[4]*up-G[1]*P[2];o[2]=b[2]+d[2]*P[0]+G[5]*up-G[2]*P[2];
 return o;
}
/* ---- Hands 6.7.2: the hands between the sites of his body (hands.js) ------------------------------------------------

   The battle says which step of which act he is in, how far through it (s, the minimum-jerk share), where each hand goes
   (from one named site to another) and where the gun he holds in the battle's numbers is (in the hold, hanging on its
   sling in front, over his head on the way round, on his back, in the holster, in his hand). Here each site is found on
   his own figure (the sites are [joint, forward, left, up] from a joint), each hand is put on its path with a small arc
   up and out, and the gun is put where it is, moving with the hand that has it. Prone keeps today's hold. With no act,
   the carry: the low ready (butt in the shoulder, muzzle at the ground ahead), the high ready (shouldered, muzzle a
   little down, no cheek on the stock), hanging, on his back, or today's patrol. */
const SITES=()=>{const S=typeof CinderSim!=='undefined'&&CinderSim.Simulation;return S&&S.handlingModel?S.handlingModel.sites:null;};
const lerp=(a     ,b     ,s     )=>[a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*s,a[2]+(b[2]-a[2])*s];
let LOOKW=-1,HEADW=1;   // (Small things in the hand) how far his eyes are down on his hands (livingPose s.look; -1: as the step of his act says, at once), and how much of the head's place that is
let FALL=1;   // (Small things in the hand) how far of its way onto its sling the rifle of the man being posed has fallen (hands.ts gunFall), set by livingPose
function handsHold(g     ,k     ,o     ){
 const H=k.hands,ST=SITES();let {b,d,rHand,lHand,drop,head}=o;const r     ={b,d,rHand,lHand,drop,head,hd:null};
 const shR=k.shR,shL=k.shL,cx=(shR[0]+shL[0])/2+.01,cy=(shR[1]+shL[1])/2,cz=(shR[2]+shL[2])/2+.03,pz=k.pz;
 const J0     ={chest:[cx,cy,cz],shR,hipR:[cx-.05,cy-.1,pz-.04],pelvis:[cx-.05,cy,pz],head:[cx+.02,cy,cz+.22]};
 /* Kit 6.7.3 (kit-draw.js, S.kitPoseModel): the kit's sites too (a pouch, the vest's grenades, the knife), and stand-ins
    for the ground and another man's body (gl-world.js puts those hands there on the drawn body afterwards) and for the
    other hand */
 const KD=typeof CinderKitDraw!=='undefined'&&CinderKitDraw.on()?CinderKitDraw:null;
 /* (By hand 7.37.9: a point of a way round his body comes as [joint, forward, left, up], as a site is) */
 /* (Using it 7.233) a thing on him where his own outfit has it (hands.ts S.handsPoseAt's sites: the places the battle timed
    the reach to), else the standard man's table */
 const OWN=H&&H.sites||null;
 const site=(n     )=>{let s=Array.isArray(n)?n:OWN&&OWN[n]||ST&&ST[n];
  if(!s&&KD){s=KD.siteOf(n);if(!s){if(n==='ground')return o.loc([.42,0,.08]);if(typeof n==='string'&&n.startsWith('body:'))return o.loc([.55,0,.2]);if(n==='handR'||n==='handL')s=ST&&ST.compress;}}
  if(!s)return o.loc([cx,cy,cz]);const j=J0[s[0]]||J0.chest;return o.loc([j[0]+s[1],j[1]+s[2],j[2]+s[3]]);};
 const hangD=norm([.25,.35,-.9]);
 const place=(p     ,tt     ,gg     =g)=>{
  if(p==='hold')return[o.b,o.d];
  if(p==='hang'){const q=[add(site('hang'),hangD,-gg.grip),hangD];
   /* let go, it falls from where he held it and swings about where it hangs (0.35 m of sling: ω = √(g/0.35) = 5.3 rad/s), dying away in about a second. (Small things in the hand) By the one law he sees it
      fall by himself (hands.ts letFall), and on after the act that let it go: his hand's stroke had taken it there, and from there it swung out half a radian in one picture as the next step began */
   return FALL===1||gg!==g?q:[lerp(o.b,q[0],FALL),norm(lerp(o.d,q[1],FALL))];}
  if(p==='back'){const bb=o.loc([cx-.17,cy+.14,cz+.05]),mm=o.loc([cx-.2,cy-.12,cz+.05-g.len*.9]);return[bb,norm([mm[0]-bb[0],mm[1]-bb[1],mm[2]-bb[2]])];}
  if(p==='over'){const dd=norm([-.1,-1,-.25]);return[add(site('over'),dd,-g.grip),dd];}
  if(p==='holster'){const hs=site(H&&H.hs||'holsterLeg'),dd=norm([.15,-.05,-1]);return[[hs[0],hs[1],hs[2]+.07],dd];}
  return[o.b,o.d];
 };
 if(!H){
  /* the carry, no act */
  const c=k.hc;
  /* (Even keel 7.397) slung or on his back, nothing is in his hands, and both arms hang free (holdWeapon, freeHand). His
     right hand was put on the site 'side', on his hip, and he walked with it there, the elbow bent a right angle */
  if(c==='hang'||c==='back'){[r.b,r.d]=place(c,k.t||0);r.rHand=null;r.rFree=true;r.lHand=null;return r;}
  /* Kit 6.7.3: his gun on the ground (put down, the pick-up cut short): empty hands at his sides (gl-world.js draws no gun) */
  if(c==='none'){r.rHand=null;r.rFree=true;r.lHand=null;if(g.cls==='pistol')[r.b,r.d]=place('holster',0);return r;}   // (Small things in the hand: a pistol put away is in its holster, and comes out of there)
  /* (The base 7.92) the trail: a man running for his life with nothing to shoot at, the rifle in his right hand at the grip,
     hanging at his side, muzzle forward and down, swung with his stride; the other arm free to pump (EST, as men run for the
     vehicles in film of bases under attack; hands.js carryOf says when) */
  /* (Gunners 7.131) a belt-fed gun with a carrying handle is carried by it: hanging level from his right hand at his side, a
     hand's breadth out from his leg so that its box clears his thigh, swinging a little with his stride (12 kg swings less
     than a rifle); carried by the grip, its butt and box went into his right thigh and shin (EST: the handle near the
     gun's balance, the muzzle a few degrees up as the heavier back end settles) */
  if(c==='trail'&&g.hold&&g.hold.handle){
   const Hh=g.hold.handle,sw=(k.sw||0)*.07,G=o.loc([(k.front||0)+.02+sw,-.3,(k.pz!=null?k.pz:.95)-.1]),dd=norm([1,.02,.06]);
   r.b=[G[0]-dd[0]*Hh[0],G[1]-dd[1]*Hh[0],G[2]-dd[2]*Hh[0]-Hh[1]-.02];r.d=dd;r.rHand=G;r.lHand=null;r.drop=0;return r;}
  if(c==='trail'&&g.cls!=='pistol'&&g.cls!=='tube'){
   const sw=(k.sw||0)*.14,G=o.loc([(k.front||0)+.04+sw,-.23,(k.pz!=null?k.pz:.95)-.1]),dd=norm([.9,.04,-.42]);
   /* (Drawn 7.135) his fist round the gun's body where its grip meets it, not on the drawn grip: his arm hangs straight
      down to it, so under the receiver the forearm would come down through the receiver, and no turn of his elbow about
      the line from shoulder to hand (which runs through the gun) takes it out */
   r.b=add(G,dd,-g.grip);r.d=dd;r.rHand=G;r.lHand=null;r.drop=0;return r;}
  /* (Kick and port 7.125) port: down behind his cover with nothing to shoot (hands.js carryOf), the gun held in close and clear
     of the cover over him and of the man beside him, as filmed (cinder-vids W1, E2, E5; EST throughout): a rifle upright in
     front of his chest, the muzzle up, the right hand on the grip at his belt and the left on the handguard by his chin; a
     machine gun across his knees, the muzzle out to his left; a launcher upright at his right side, the warhead up, in his
     right hand at its grip and the other hand free. */
  if(c==='port'&&!o.aim&&g.cls!=='pistol'){
   const sh=k.shR;let G,dd;
   if(g.cls==='mg'){G=o.loc([sh[0]+.2,sh[1]+.07,(k.pz!=null?k.pz:.62)+.1]);dd=norm([.5,.86,.06]);}
   else if(g.cls==='tube'){G=o.loc([sh[0]+.13,sh[1]+.02,sh[2]-.4]);dd=norm([.1,.04,1]);r.lHand=null;}
   else{G=o.loc([sh[0]+.17,sh[1]+.12,sh[2]-.34]);dd=norm([.18,.1,1]);}
   /* (Drawn 7.135) the gun where it was, and his hand out on its drawn grip, found from the gun once it has moved (gripHand,
      as on the sights; gs the side of the grip his fist is on): the gun placed from the grip came 6 cm nearer his chest,
      and the support hand on it, by his chin, into his face when he throws his arm up */
   r.b=add(G,dd,-g.grip);r.d=dd;if(k.gripPart){r.rHand=null;r.gs=g.cls==='mg'?-1:1;}else r.rHand=G;r.drop=0;return r;
  }
  if(o.sprint||g.cls==='pistol'||g.cls==='tube')return r;
  if(c==='low'&&!o.aim){r.b=o.pocket;r.d=norm([.7,.05,-.7]);}
  else if(c==='high'&&o.aim){r.d=norm([1,.07,-.15]);}
  return r;
 }
 /* By hand 7.37.9: each hand, and the gun, where the act's strokes have it (hands.js trackOf: round his body, through
    the points a drilled hand does not stop at, off its mark and corrected), the sites put on this figure; the straight
    line with its small arc only where the battle gave no strokes */
 const SIM=typeof CinderSim!=='undefined'&&CinderSim.Simulation,TAt=H.mo&&SIM&&SIM.handsTrackAt||null;
 const s=H.s,arc=TAt?0:.04*Math.sin(Math.PI*H.k);
 /* (Small things in the hand) a hand let go to his side hangs there as a free arm hangs (freeHand), and one that comes from there comes from that: it was sent to a place on
    his hip, and hopped from it to his side, 47 cm in one picture, at every change from rifle to pistol */
 const hangs=(X     )=>{const q=[0,0,0];freeHand(X==='L'?0:1,X==='L'?o.shL:o.shR,o.most,0,null,q,FA_P);return q;};
 /* HIS GUN'S OWN PLACES: a hand that comes to his gun or leaves it does so where the gun is drawn, his right at its grip, his left on its fore-end, as it hangs or as he holds it
    (and of the long gun he is changing to, while he has not got it yet: H.next). Both hands went to one place before his chest, and hopped from it onto the gun as the next step
    began: the left 29 cm every time a rifle was taken back up */
 const onGun=(X     ,gg     ,gp     ,bb     ,dd     ,dr        )=>{
  if(X==='R')return gp?gripHand(gp,gg,bb,dd):[bb[0]+dd[0]*gg.grip,bb[1]+dd[1]*gg.grip,bb[2]+dd[2]*gg.grip-dr];
  const gh=gunnerHand(gg,bb,dd,gunnerSite(false,o.aim,k.hc));if(gh)return gh;   // (a machine gun's: where its gunner has that hand)
  const a=[bb[0],bb[1],bb[2]-dr];return add(a,dd,along(a,add(a,dd,1),o.shL,gg.fore,Math.min(gg.fore,gg.grip+.12),o.most));};
 const own1=H.act==='let'||H.act==='regrip'||H.act==='sling'||H.act==='switch',nx=H.next?gunOf(H.next.weapon,H.next.weaponId):null,lgN=!!nx&&nx.cls!=='pistol';
 const at=(n     ,X     )=>{
  if(n==='side'&&o.most)return hangs(X);
  /* 'eye', of a pistol: his own hold is where one out of its holster comes to (o: low before his chest, for his raise, raise.ts, takes it up from there), and where one on its
     way back sets out from: it went out to his eye, was at his chest in the next picture with his hands left behind, and came up a second time */
  if(n==='eye'&&o.rHand&&H.gun&&(H.gun[0]==='hand'||H.gun[1]==='hand'))return X==='L'&&o.lHand||o.rHand;
  if(own1&&o.most&&(n==='grip'||n==='hang')){
   const hg=n==='hang',gg=hg&&lgN?nx:g;
   if(gg.cls!=='pistol'&&gg.cls!=='tube'){const q=place(hg?'hang':'hold',k.t||0,gg);return onGun(X,gg,hg&&lgN?gripOf(H.next.weapon,H.next.weaponId):k.gripPart,q[0],q[1],hg?0:drop);}
  }
  return site(n);};
 const path=(sp     ,side     ,X     )=>{if(!sp||sp==='gun')return null;
  /* (Small things in the hand) a stroke longer than its step runs on into the next, and one from the ground or from another man was drawn there by the drawing's own places
     (kit-draw.ts reachWorld), done as its step was done. Here, by a stand-in for the ground, the rest of it put both hands 15 cm off as he came up from a crate: it is over */
  const far=(n     )=>typeof n==='string'&&(n==='ground'||/^(body|at|door):/.test(n)),mine=far(sp[0])||far(sp[1]),to=(n     )=>at(!mine&&far(n)?sp[0]:n,X);
  if(TAt){const q=TAt(H.mo,X,H.t,to,null);if(q)return q;}
  const p=lerp(to(sp[0]),to(sp[1]),s);return[p[0],p[1]+side*arc,p[2]+arc];};
 /* at his side; or still on its way there, from the step before (its stroke is longer than that step) */
 const rest=(sp     ,side     ,X     )=>{const q=o.most?path(sp,side,X):null,f=q&&hangs(X);return q&&Math.hypot(q[0]-f[0],q[1]-f[1],q[2]-f[2])>.004?q:null;};
 /* a hand that takes hold as this step begins comes from where the step before left it, over its first two fifths */
 const join=(X     ,was     ,dr        )=>{if(!Array.isArray(was)||!(H.k<.4)||!o.most)return null;const x=H.k/.4;return lerp(at(was[1],X),onGun(X,g,k.gripPart,r.b,r.d,dr),x*x*x*(10-15*x+6*x*x));};
 const gunAt=(tt     )=>{
  if(!TAt)return null;
  const b=TAt(H.mo,'G',H.t,(n     )=>place(n,tt)[0],null),dd=b&&TAt(H.mo,'G',H.t,(n     )=>place(n,tt)[1],null);
  return b&&dd?[b,norm(dd)]:null;};
 const G=H.gun;
 if(H.act==='reload'){
  /* The gun stays in his hands, canted toward the support hand and tipped up for the hands to work it; the support hand
     goes well, pouch, well by the phases. A pistol is held in close, at the chest. */
  const p=H.p,sw=Math.sin(Math.PI*Math.min(1,p*1.08));
  if(g.cls==='pistol'){const C=site('compress');r.b=[C[0]+.06,C[1],C[2]+.04];r.d=norm([.8,.05,-.3+.4*sw]);r.rHand=[r.b[0],r.b[1],r.b[2]-.035];}
  else{r.d=norm([o.d[0],o.d[1]+.1*sw,o.d[2]+.25*sw]);r.b=o.b;}
  const ph=H.ph,P2=site('pouchChest'),PB=site('pouchBelt'),pis=g.cls==='pistol';
  r.hd={wellL:(at     )=>{
   const well=pis?[r.b[0]-.01,r.b[1],r.b[2]-.1]:at(g.grip+.09);if(!pis)well[2]-=.07;
   const fore=pis?[r.b[0]-.015,r.b[1]+.04,r.b[2]-.05]:at(g.fore),down=[well[0],well[1],well[2]-.1];
   /* By hand 7.37.9: the support hand on the change's own strokes (hands.js HM.reloadHand), the names put on this
      figure's gun and pouches: the miss at the well and its corrections drawn, the pouch the magazine was in */
   if(TAt){
    const pp=H.pouch&&ST&&ST[H.pouch]?site(H.pouch):P2,seated=[well[0],well[1],well[2]+.02],rack=[well[0]-.15,well[1]-.04,well[2]+.14];
    const RL     ={'rl:fore':fore,'rl:well':well,'rl:down':down,'rl:pouch':pp,'rl:seated':seated,'rl:belt':PB,'rl:rack':rack,
     'rl:dump':site('dump')};   // (Using it 7.233) his dump pouch, the empty kept
    const q=TAt(H.mo,'L',H.t,(n     )=>{if(Array.isArray(n)){const b=RL[n[0]];return b?[b[0]+n[1],b[1]+n[2],b[2]+n[3]]:null;}return RL[n]||null;},null);
    if(q)return q;
   }
   const from=({drop:fore,reach:fore,out:well,pouch:H.sys==='heel'?down:well,index:P2,seat:well,stow:well,base:H.retention?PB:well,rack:well,ready:H.sys==='heel'?[well[0]-.15,well[1]-.04,well[2]+.14]:well}       )[ph]||fore;
   const to=({drop:well,reach:well,out:down,pouch:P2,index:well,seat:[well[0],well[1],well[2]+.02],stow:PB,base:well,rack:[well[0]-.15,well[1]-.04,well[2]+.14],ready:fore}       )[ph]||fore;
   const q=lerp(from,to,s);return[q[0],q[1]+arc,q[2]+arc];}};
  r.lHand=undefined;
 }else{
  /* the gun he holds in the battle's numbers, where the step has it */
  if(G){
   const tt=k.t||0;
   if(G[0]==='hand'||G[1]==='hand'){
    /* a pistol in the moving right hand: muzzle down out of the holster, up onto the line of his aim over the present */
    const R=path(H.R,-1,'R')||site('compress');r.rHand=R;r.b=[R[0],R[1],R[2]+.035];
    const lo=norm([.3,0,-1]),mid=norm([.8,.05,-.6]),hi=[1,0,0];
    const up=o.rHand?o.d:hi;r.d=H.ph==='draw'?norm(lerp(lo,mid,s)):H.ph==='present'?norm(lerp(mid,up,s)):H.ph==='retract'?norm(lerp(up,lo,s)):mid;
   }else{
    const gq=G[0]==='hold'&&G[1]==='hang'?place('hang',tt):gunAt(tt);
    if(gq){r.b=gq[0];r.d=gq[1];}
    else{const A=place(G[0],tt),B=place(G[1],tt);r.b=lerp(A[0],B[0],s);r.d=norm(lerp(A[1],B[1],s));}
    if(H.R==='gun'){r.rHand=null;r.lHand=undefined;}
   }
  }
  /* (Even keel 7.397) a right hand at rest (from his side to his side) hangs free, as the left one does */
  if(H.R&&H.R!=='gun'&&!(G&&(G[0]==='hand'||G[1]==='hand'))){
   if(H.R[0]==='side'&&H.R[1]==='side'){r.rHand=rest(H.R,-1,'R');r.rFree=!r.rHand;}else r.rHand=path(H.R,-1,'R');
  }
  if(H.L&&H.L!=='gun')r.lHand=H.L[1]==='side'&&H.L[0]==='side'?rest(H.L,1,'L'):path(H.L,1,'L');
  else if(!H.L)r.lHand=null;
  const dr=G&&(G[0]==='hang'||G[0]==='back'||G[0]==='over')?0:r.drop;
  if(H.R==='gun')r.rHand=join('R',H.Rp,dr);
  if(H.L==='gun')r.lHand=join('L',H.Lp,dr)||undefined;
 }
 /* eyes down onto his hands while he corrects */
 const lw=LOOKW<0?H.look?1:0:LOOKW;HEADW=1;
 if(lw>.001){const c=o.loc([cx,cy,cz]);r.head=[c[0]+.17,c[1]-.02,c[2]+.15];HEADW=lw;}
 else r.head=null;
 r.drop=G&&(G[0]==='hang'||G[0]==='back'||G[0]==='over')?0:r.drop;
 return r;
}

/* A man's legs, trunk and head point three ways (senses.js): the legs where he is walking, the trunk
   where his weapon is, the head where he is looking. The pose is built on the trunk and then the hips
   and legs are turned under it, and the head on the neck. `s.legs` and `s.headYaw` are absolute
   headings; either may be left out. */
const wrapA=(a     )=>{a=(a+Math.PI)%(Math.PI*2);if(a<0)a+=Math.PI*2;return a-Math.PI;};
function turnJoints(out     ,list     ,cx     ,cy     ,d     ){
 const c=Math.cos(d),s=Math.sin(d);
 for(const j of list){const x=out[j*3]-cx,y=out[j*3+1]-cy;out[j*3]=cx+x*c-y*s;out[j*3+1]=cy+x*s+y*c;}
}
/* ---- a man's own walk (Field Kit 3.1) ------------------------------------------------------------

   The stride was a sine wave in time: every man at a pace stepped at the same rate, his feet slid over
   the ground at every speed but one, and a section walked like one man in a row of mirrors. When the
   renderer passes `gait` — how far through his stride he is, worked out from the ground he has actually
   covered — the feet are PLANTED: a foot on the ground stays where it was put while the body goes over
   it, then comes up and swings through to the next place. The knee is where a leg of a man's length
   puts it. The hips go over the foot that is carrying him, rise over it and drop between steps — sink
   into it, running — and turn with the stride while the shoulders turn a little against them.

   `build` is the man: a little taller or shorter, broader or narrower, a longer or shorter step, upright
   or bent into it, one foot a little ahead of the other when he stands. `life` is what a man standing
   still still does — he breathes and shifts his weight — and, on his sights, the muzzle he cannot hold
   perfectly still. `rise` and `shove` are the shot: the muzzle climbing and the shoulder driven back.
   All optional: a pose asked for without them is the pose it always was. */
const GAIT     ={
 walk:  {A:.42,duty:.62,lift:.13,bob:.028,sway:.028,yaw:.12},
 slow:  {A:.27,duty:.68,lift:.08,bob:.016,sway:.03, yaw:.08},
 run:   {A:.47,duty:.4, lift:.27,bob:.04, sway:.016,yaw:.16},
 sprint:{A:.55,duty:.33,lift:.34,bob:.048,sway:.012,yaw:.2},
 crouch:{A:.3, duty:.66,lift:.11,bob:.016,sway:.02, yaw:.1},
 /* Clearing a building (cqc.js): a short, smooth step with the knees bent and the weapon steady — the head and the
    muzzle hardly rise and fall — and the quicker one through a door. */
 cqb:   {A:.33,duty:.66,lift:.08,bob:.01, sway:.012,yaw:.05},
 entry: {A:.44,duty:.5, lift:.15,bob:.018,sway:.01, yaw:.06},
 /* (Over the snow 7.281) ON SKIS a loaded soldier's stride on a track: the ski slid forward, not lifted (a couple of
    centimetres at its heel), a longer reach of the leg, the hips low and steady, little turn in them; ON SNOWSHOES each
    shoe lifted clear of the snow and swung round the other, a high step, the hips rocking from side to side. EST */
 ski:   {A:.5, duty:.62,lift:.018,bob:.012,sway:.02, yaw:.05},
 shoe:  {A:.4, duty:.64,lift:.21,bob:.03, sway:.045,yaw:.1},
 /* SIDE-STEPPING on skis, the skis across the slope: the leading ski lifted a few centimetres and set down a sixth of a
    metre out, the other brought up beside it, a step at a time on his edges; the two never cross (its reach is inside
    his stance: FEET_WIDE.side). EST */
 side:  {A:.11,duty:.66,lift:.06,bob:.015,sway:.03, yaw:.02}
};
/* (Over the snow 7.281) how far apart his feet go: snowshoes wider than his boots (each frame 23 cm across, and he does not
   tread on the other), skis a little narrower, parallel in their tracks (EST) */
const FEET_WIDE     ={shoe:1.3,ski:.85,side:1.15};
const LEG={thigh:.46,shin:.45};
/* (In step 7.372) where a man standing puts his feet: a little forward of his hips, a little wider (FEET_WIDE for what is
   on them); the stand branches below and standFigure read these */
const STAND_FEET={front:.02,wide:.13};
/* (Square hips 7.398) Stepping across: his hips stay with his chest (draw-tween.ts LEGS.twist) and his stride goes the way
   he goes in his legs' frame (s.stepDir, gl-world.ts poseLiving), shortened and widened so that his feet never pass side
   by side. The recorded men never crossed their feet, at any angle off their hips (walk.bin: side steps, turns, steps
   across); in their side steps the feet went from 0.11 m apart (gap: the narrowest, one frame in fifty) to 1.15 m, 0.53
   m at the middle (side: half that), on a step of 0.34 m to their straight walk's 0.68. Half his stance goes from his
   own, w, to `side` as the sideways share of his step does, |d1| (the sine of its angle off his legs); each foot's reach
   along the way he goes, A, is then no more than keeps the feet `gap` apart when one is back and the other forward:
   2w - 2A|d1| >= gap. That gives the recorded side step itself (a reach of 0.21 m, half the walk's), and straight on it
   is his own stride and stance to the bit. CROUCH_WIDE: half the crouched walk's stance. */
const ACROSS={gap:.11,side:.265},CROUCH_WIDE=.15;
/* the share of his reach A (figure metres) left stepping across, with half his stance w, the step's sideways share sa */
function acrossShare(A        ,w        ,sa        ){
 if(!(sa>0))return 1;
 const room=(w+(ACROSS.side-w)*sa-ACROSS.gap/2)/sa;
 return A>room?room/A:1;
}
const gaitOf=(pace     ,crouch     ,feet      )=>crouch?GAIT.crouch:feet&&GAIT[feet]?GAIT[feet]:GAIT[pace]||GAIT.walk;
/* One full stride — two steps — in metres of ground, for the renderer to turn ground covered into how far
   through it he is. `scale` is how far into his full stride he has got (a man setting off takes short
   steps), never so small that a few centimetres spin his legs round. */
function strideLength(pace     ,crouch     ,build     ,scale     ,feet      ,across         ){
 const G=gaitOf(pace,crouch,feet);
 const L=2*G.A*(build&&build.stride||1)*(build&&build.h||1)*Math.max(.3,Math.min(1,scale??1))/G.duty;
 /* (Square hips 7.398) stepping across (`across`, the sideways share of his step), shortened as the pose shortens it
    (acrossShare, with the reach the pose has), so that the foot on the ground stays where it was put */
 if(across==null||!(across>0)||feet)return L;
 const A=G.A*(build&&build.stride||1)*Math.max(0,Math.min(1,scale??1));
 return L*acrossShare(A,crouch?CROUCH_WIDE:STAND_FEET.wide*(build&&build.stance||1),across);
}
/* A foot `p` of the way through its stride: [forward of the hip, height]. On the ground for the first
   `duty` of it, going back under him exactly as fast as he goes forward; then up and through. */
function footAt(p     ,G     ,A     ){
 if(p<G.duty)return[A-2*A*p/G.duty,0];
 const t=(p-G.duty)/(1-G.duty),e=t*t*(3-2*t);
 return[-A+2*A*e,Math.sin(Math.PI*t)*G.lift];
}
/* The hips over the stride: [how much lower than standing, how far to his left, how far turned]. */
function hipsAt(p     ,G     ,ss     ,runs     ){
 const two=Math.PI*2,mid=G.duty/2,over=Math.cos(two*2*(p-mid));
 return[G.bob*ss*((runs?2:1)-(runs?-over:over)),G.sway*ss*Math.cos(two*(p-mid)),G.yaw*ss*Math.cos(two*p)];
}

const LOWER=[0,9,10,11,12,13,14];
/* ---- Kit 6.7.3: bent down for something low (a magazine on the ground, a dead man's pouches) --------------------------

   k: 0 standing, 0.5 stooped, 1 down on his right knee. Stooping to the ground he bends at the waist to about 83° (EST:
   what lets a 0.65 m arm reach the ground 0.36 m ahead of his feet), his hips going back over his heels and his knees
   giving as the hips drop 28 cm; going on down to the knee, the right knee goes to the ground behind and the left foot
   stays planted ahead, the hips at a kneeling man's height (the crouch's own kneel above), still bent over what he is
   reaching for (a dead man's pouches are at the ground). Everything above the hips turns with the trunk, the gun and the
   hands with it; the legs are solved again to the hips with his own thigh and shin. Crouched, only the trunk bends. */
const UP_J=[J.chest,J.head,J.lSh,J.rSh,J.lEl,J.rEl,J.lHa,J.rHa,J.butt,J.muzzle];
/* (Small things in the hand) his arms that are at nothing: [shoulder, elbow, hand, how far (0 to 1), [the elbow and the hand from the shoulder]]. All the while his act has the hand at his side, and less as
   the hand leaves it or comes to it; with no act, those of a man whose gun hangs, is on his back or is not in his hands */
function atNothing(s     ,lc     )       {
 const H=s.hands,sh=H&&H.s!=null?H.s:1,l       =[];if(!H&&s.hc!=='hang'&&s.hc!=='back'&&s.hc!=='none')return l;
 for(const X of ['L','R']){
  const q=H?H[X]:null,w=!H?1:!Array.isArray(q)?0:(q[0]==='side'?1-sh:0)+(q[1]==='side'?sh:0);if(!(w>0))continue;
  const L=X==='L',S0=L?J.lSh:J.rSh,El=L?J.lEl:J.rEl,Ha=L?J.lHa:J.rHa,a=lc(S0);
  l.push([S0,El,Ha,w,[lc(El),lc(Ha)].map(v=>v.map((n        ,i        )=>n-a[i]))]);
 }
 return l;
}
const KNEEL={l:[[.34,.14,.42],[.3,.16,.05]],r:[[-.02,-.15,.07],[-.46,-.16,.06]]};
/* (Small things in the hand) B: bent instead by the battle's own numbers for a man's own hands (grips.ts bent; kit-draw.ts bendOf): so far ahead and to his right about his
   hips, which have gone so far back and down, both feet where they stand. He goes down on his heels, and not to the knee. */
/* (Small things in the hand) AS FAR AS HIS HANDS NEED. His trunk went over to 83 degrees for whatever he did down there, and a man on his knee over a crate lay along the ground behind it, his face in the
   grass. How far it folds at the bottom of the act (F.k its deepest stoop): the least, from 34 degrees, at which each hand is within its arm of the places it goes to (F.pts, kit-draw.ts foldOf) */
const FOLD={least:.6,most:1.45,arm:.96};
function foldFor(F     ,s     ,lc     ,Fx        ,Fy        )        {
 const P0=lc(J.pelvis),k=F.k,b=k>.5?Math.min(1,(k-.5)/.5):0,b1=b*b*(3-2*b),a=Math.min(1,2*k),drop=KNEE.a*a+KNEE.b*b1,back=.12*a*(1-b1)+.08*b1;
 const arm=(S0        ,El        ,Ha        )=>{const p=lc(S0),q=lc(El),r=lc(Ha);return{v:[p[0]-P0[0],p[1]-P0[1],p[2]-P0[2]],l:(Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])+Math.hypot(r[0]-q[0],r[1]-q[1],r[2]-q[2]))*FOLD.arm};};
 const A     ={L:arm(J.lSh,J.lEl,J.lHa),R:arm(J.rSh,J.rEl,J.rHa)},T=F.pts.map((q     )=>{const dx=q[1]-s.x,dy=q[2]-s.y;return[A[q[0]],dx*Fx+dy*Fy,dx*Fy-dy*Fx,q[3]-(s.g||0)];});
 for(let th=FOLD.least;th<FOLD.most;th+=.05){
  const c=Math.cos(th),n=Math.sin(th);
  if(T.every(([X,x,y,z]     )=>Math.hypot(P0[0]-back+X.v[0]*c+X.v[2]*n-x,P0[1]+X.v[1]-y,P0[2]-drop-X.v[0]*n+X.v[2]*c-z)<=X.l))return th;
 }
 return FOLD.most;
}
/* how far his hips go down (m): bent, and more with a knee on the ground, where they are as high as his thigh is long (KNEEL's knee; they had stopped 8 cm over it, on a thigh drawn out) */
const KNEE={a:.28,b:.15};
function stoopPose(out     ,s     ,k     ,B      ){
 k=Math.max(0,Math.min(1,k));if(!(k>0||B))return out;
 const f=s.facing||0,Fx=Math.cos(f),Fy=Math.sin(f),x=s.x||0,y=s.y||0,g=s.g||0,crouch=s.posture==='crouch';
 /* (Right-handed) his frame as livingPoseTrunk lays it: his left (Fy, -Fx), in a world whose y runs south */
 const lc=(j     )=>{const dx=out[j*3]-x,dy=out[j*3+1]-y;return[dx*Fx+dy*Fy,dx*Fy-dy*Fx,out[j*3+2]-g];};
 const wr=(j     ,v     )=>{out[j*3]=x+Fx*v[0]+Fy*v[1];out[j*3+1]=y+Fy*v[0]-Fx*v[1];out[j*3+2]=g+v[2];};
 if(s.foldAt&&!B&&!crouch)s.foldNow=foldFor(s.foldAt,s,lc,Fx,Fy);   // (for the next picture: gl-world.ts eases it in, m.fold)
 /* his trunk folds over the first half of the way down, and his knee goes to the ground over the second. (Small things in the hand) The one eased into the other: his head had stopped, or set off, in one
    picture where they met */
 const q0=(k-.3)/.2,q1=1-q0,q2=Math.max(0,(k-.5)/.5),a=k<=.3?2*k:k>=.5?1:.6*q1*q1*(1+2*q0)+.4*q0*q1*q1+q0*q0*(3-2*q0),b=B?0:q2*q2*(3-2*q2);
 const th=B?Math.hypot(B.a,B.b):a*(s.fold||FOLD.most)*(crouch?.7:1),drop=crouch?0:B?-B.z:KNEE.a*a+KNEE.b*b,back=crouch?0:B?-B.x:.12*a*(1-b)+.08*b,aside=B&&!crouch?-B.y:0;
 const P0=lc(J.pelvis),piv=[P0[0]-back,P0[1]+aside,P0[2]-drop],c=Math.cos(th),sn=Math.sin(th),e=B&&th>1e-6?[B.a/th,-B.b/th]:[1,0];   // (e: the way he leans, ahead and to his left)
 const hung=s.hands?s.hands.gun==='hang':s.hc==='hang',b0=hung?lc(J.butt):null,m0=hung?lc(J.muzzle):null;
 const tw=B&&B.w||0,up=tw?Math.max(.2,lc(J.lSh)[2]-P0[2]):1;   // (his shoulders turned on his hips for a reach, the right one ahead; his head as it was)
 /* (Small things in the hand) AN ARM AT NOTHING HANGS from his shoulder, straight down, however far he bends. It had lain along his trunk as it does on a man upright, and one on his knee over a
    crate had both hands out behind him in the air. How far it is at nothing, 0 to 1: all the while his act has the hand at his side, and less as the hand leaves it or comes to it */
 const hangs=atNothing(s,lc);
 for(const j of UP_J){
  const v=lc(j);if(tw&&j!==J.head){const t=tw*Math.max(0,Math.min(1,(v[2]-P0[2])/up)),ct=Math.cos(t),st=Math.sin(t),ax=v[0]-P0[0],ay=v[1]-P0[1];v[0]=P0[0]+ax*ct-ay*st;v[1]=P0[1]+ay*ct+ax*st;}
  const dx=v[0]-P0[0],dy=v[1]-P0[1],dz=v[2]-P0[2],df=dx*e[0]+dy*e[1],ds=dy*e[0]-dx*e[1],x1=df*c+dz*sn;
  wr(j,[piv[0]+x1*e[0]-ds*e[1],piv[1]+x1*e[1]+ds*e[0],piv[2]-df*sn+dz*c]);
 }
 for(const [S0,El,Ha,w,V] of hangs){
  const S1=lc(S0),c1=Math.cos(th*(1-w)),s1=Math.sin(th*(1-w)),at=V.map((v          )=>{const df=v[0]*e[0]+v[1]*e[1],ds=v[1]*e[0]-v[0]*e[1],x1=df*c1+v[2]*s1;return[S1[0]+x1*e[0]-ds*e[1],S1[1]+x1*e[1]+ds*e[0],S1[2]-df*s1+v[2]*c1];});
  /* no room under it: his knuckles on the ground, the elbow back */
  if(at[1][2]<.05){at[1][2]=.05;const up=Math.hypot(V[0][0],V[0][1],V[0][2]),fo=Math.hypot(V[1][0]-V[0][0],V[1][1]-V[0][1],V[1][2]-V[0][2]);[at[0],at[1]]=solve2(S1,at[1],[-1,S0===J.lSh?.5:-.5,0],up,fo);}
  wr(El,at[0]);wr(Ha,at[1]);
 }
 /* (Small things in the hand) a rifle on its sling hangs as it hung, however far he bends (it had turned with his trunk, its muzzle back between his legs), and lies
    over, its muzzle on the ground, when there is no more room under it */
 if(hung){
  const b1=lc(J.butt),m1=lc(J.muzzle),len=Math.hypot(m0 [0]-b0 [0],m0 [1]-b0 [1],m0 [2]-b0 [2])||1,q=.26,G=[0,1,2].map(i=>b1[i]+(m1[i]-b1[i])*q),d=[0,1,2].map(i=>(m0 [i]-b0 [i])/len),low=Math.max(0,(G[2]-.03)/((1-q)*len));
  if(-d[2]>low){const w=Math.sqrt(Math.max(0,1-low*low))/(Math.hypot(d[0],d[1])||1e-6);d[0]*=w;d[1]*=w;d[2]=-low;}
  wr(J.butt,G.map((v,i)=>v-d[i]*q*len));wr(J.muzzle,G.map((v,i)=>v+d[i]*(1-q)*len));
 }
 wr(J.pelvis,piv);
 if(crouch)return out;
 for(const [hi,kn,fo,K] of [[J.lHi,J.lKn,J.lFo,KNEEL.l],[J.rHi,J.rKn,J.rFo,KNEEL.r]]       ){
  const H=lc(hi),Kn=lc(kn),Fo=lc(fo);
  const th1=Math.hypot(Kn[0]-H[0],Kn[1]-H[1],Kn[2]-H[2]),sh=Math.hypot(Fo[0]-Kn[0],Fo[1]-Kn[1],Fo[2]-Kn[2]);
  const H2=[H[0]-back,H[1]+aside,H[2]-drop];wr(hi,H2);
  /* the knee forward over the planted foot (and out from between his arms, down on his heels) */
  const [E]=solve2(H2,Fo,B?[1,(hi===J.lHi?1:-1)*Math.min(.45,.8*drop),0]:[1,0,0],th1,sh);
  const kk=[E[0]+(K[0][0]-E[0])*b,E[1]+(K[0][1]-E[1])*b,E[2]+(K[0][2]-E[2])*b],ff=[Fo[0]+(K[1][0]-Fo[0])*b,Fo[1]+(K[1][1]-Fo[1])*b,Fo[2]+(K[1][2]-Fo[2])*b];
  wr(kn,kk);wr(fo,ff);
 }
 return out;
}
/* (Marching order 7.386) A man under what rides on his back and his chest, leaned at his hips by the battle's lean
   (loads.ts S.packLeanOf: phi radians forward, less than nought back): everything over his hips turns about his pelvis in
   the plane of his facing, and his legs stand as they stood. */
function leanPose(out     ,s     ,phi        ){
 if(!(phi>1e-3||phi<-1e-3))return out;
 const f=s.facing||0,Fx=Math.cos(f),Fy=Math.sin(f),x=s.x||0,y=s.y||0,g=s.g||0;
 /* (Right-handed) his frame as livingPoseTrunk lays it: forward, his left (Fy, -Fx), up */
 const lc=(j     )=>{const dx=out[j*3]-x,dy=out[j*3+1]-y;return[dx*Fx+dy*Fy,dx*Fy-dy*Fx,out[j*3+2]-g];};
 const wr=(j     ,v     )=>{out[j*3]=x+Fx*v[0]+Fy*v[1];out[j*3+1]=y+Fy*v[0]-Fx*v[1];out[j*3+2]=g+v[2];};
 const P0=lc(J.pelvis),c=Math.cos(phi),sn=Math.sin(phi),hangs=atNothing(s,lc);
 for(const j of UP_J){const v=lc(j),df=v[0]-P0[0],dz=v[2]-P0[2];wr(j,[P0[0]+df*c+dz*sn,v[1],P0[2]-df*sn+dz*c]);}
 /* (Small things in the hand) an arm at nothing hangs straight down from him however he leans (it had gone back with his trunk, 13 cm at the hand under a full pack) */
 for(const [S0,El,Ha,w,V] of hangs){
  const S1=lc(S0),c1=Math.cos(phi*(1-w)),s1=Math.sin(phi*(1-w));
  V.forEach((v          ,i        )=>wr(i?Ha:El,[S1[0]+v[0]*c1+v[2]*s1,S1[1]+v[1],S1[2]-v[0]*s1+v[2]*c1]));
 }
 return out;
}
/* (Braced 7.254) A man under a load, leaned away from it over his feet (the battle's lean, handle.ts leanStep: B.back
   radians back, B.side to his left) and his knees let down by B.sink metres. The whole of him over his feet turns about
   the point between them (a lean from the ankles), the hips with it and let down by the sink, and each knee is put back
   between its hip and its planted foot, forward over the foot. His feet stay where they are. */
function bracePose(out     ,s     ,B     ){
 const back=B.back||0,side=B.side||0,sink=B.sink||0;
 if(Math.abs(back)<1e-3&&Math.abs(side)<1e-3&&sink<1e-3)return out;
 const f=s.facing||0,Fx=Math.cos(f),Fy=Math.sin(f),x=s.x||0,y=s.y||0,g=s.g||0;
 /* (Right-handed) his frame as livingPoseTrunk lays it: forward, his left (Fy, -Fx), up */
 const lc=(j     )=>{const dx=out[j*3]-x,dy=out[j*3+1]-y;return[dx*Fx+dy*Fy,dx*Fy-dy*Fx,out[j*3+2]-g];};
 const wr=(j     ,v     )=>{out[j*3]=x+Fx*v[0]+Fy*v[1];out[j*3+1]=y+Fy*v[0]-Fx*v[1];out[j*3+2]=g+v[2];};
 const A=lc(J.lFo),Bf=lc(J.rFo),pf=(A[0]+Bf[0])/2,pl=(A[1]+Bf[1])/2,pz=Math.min(A[2],Bf[2]);
 const cb=Math.cos(back),sb=Math.sin(back),cs=Math.cos(side),ss=Math.sin(side);
 const turn=(v     )=>{
  /* back about his left axis (the top goes back), then aside about his forward axis (the top goes to his left) */
  let df=v[0]-pf,dl=v[1]-pl,dz=v[2]-pz;
  const f1=df*cb-dz*sb,z1=df*sb+dz*cb;df=f1;dz=z1;
  const l2=dl*cs+dz*ss,z2=-dl*ss+dz*cs;dl=l2;dz=z2;
  return[pf+df,pl+dl,pz+dz-sink];
 };
 const legs=[[J.lHi,J.lKn,J.lFo],[J.rHi,J.rKn,J.rFo]].map(([hi,kn,fo])=>{const H=lc(hi),K=lc(kn),F=lc(fo);
  return{hi,kn,H,F,th:Math.hypot(K[0]-H[0],K[1]-H[1],K[2]-H[2]),sh:Math.hypot(F[0]-K[0],F[1]-K[1],F[2]-K[2])};});
 for(const j of UP_J)wr(j,turn(lc(j)));
 wr(J.pelvis,turn(lc(J.pelvis)));
 for(const L of legs){const H2=turn(L.H);wr(L.hi,H2);const [E]=solve2(H2,L.F,[1,0,0],L.th,L.sh);wr(L.kn,E);}
 return out;
}
/* (Footing 7.282) SCRAMBLING, his hands on the slope (steep.ts S.footHands; C from gl-world.ts scrambleOf): the whole of him
   above his hips turned forward about them by C.lean radians (back, a sitting man's, where it is less than nought) and to
   his left by C.side (toward the slope's uphill side, going across it), his hips let down by C.sink and back by C.back, each knee put back between its hip and its planted foot, forward over it; then
   each hand to its point (C.hands, the world's: left x y z, right x y z; NaN where that hand is not put anywhere), the arm
   solved to its own length, the elbow out to his side and back. A hand put on the slope (C.slide, by hand) and out of his
   reach comes back toward him along the slope (C.plane: its rise a metre along his forward and his left) until he reaches
   it, so it stays on the ground; any other out of reach goes as far as the arm does along the line. His feet
   stay where they are. */
const SCR_ARM=[[J.lSh,J.lEl,J.lHa,0,1],[J.rSh,J.rEl,J.rHa,3,-1]];
function scramblePose(out     ,s     ,C     ){
 const f=s.facing||0,Fx=Math.cos(f),Fy=Math.sin(f),x=s.x||0,y=s.y||0,g=s.g||0;
 /* (Right-handed) his frame as livingPoseTrunk lays it: forward, his left (Fy, -Fx), up */
 const lc=(j     )=>{const dx=out[j*3]-x,dy=out[j*3+1]-y;return[dx*Fx+dy*Fy,dx*Fy-dy*Fx,out[j*3+2]-g];};
 const wr=(j     ,v     )=>{out[j*3]=x+Fx*v[0]+Fy*v[1];out[j*3+1]=y+Fy*v[0]-Fx*v[1];out[j*3+2]=g+v[2];};
 const th=C.lean||0,sd=C.side||0,sink=C.sink||0,back=C.back||0;
 if(Math.abs(th)>1e-3||Math.abs(sd)>1e-3||sink>1e-3||back>1e-3){
  const legs=[[J.lHi,J.lKn,J.lFo],[J.rHi,J.rKn,J.rFo]].map(([hi,kn,fo])=>{const H=lc(hi),K=lc(kn),F=lc(fo);
   return{hi,kn,H,F,th:Math.hypot(K[0]-H[0],K[1]-H[1],K[2]-H[2]),sh:Math.hypot(F[0]-K[0],F[1]-K[1],F[2]-K[2])};});
  const P0=lc(J.pelvis),piv=[P0[0]-back,P0[1],P0[2]-sink],c=Math.cos(th),sn=Math.sin(th),cs=Math.cos(sd),ss=Math.sin(sd);
  for(const j of UP_J){const v=lc(j),df=v[0]-P0[0],dl=v[1]-P0[1],dz=v[2]-P0[2],f1=df*c+dz*sn,z1=-df*sn+dz*c;
   wr(j,[piv[0]+f1,piv[1]+dl*cs+z1*ss,piv[2]-dl*ss+z1*cs]);}
  wr(J.pelvis,piv);
  for(const L of legs){const H2=[L.H[0]-back,L.H[1],L.H[2]-sink];wr(L.hi,H2);const [E]=solve2(H2,L.F,[1,0,0],L.th,L.sh);wr(L.kn,E);}
 }
 const T=C.hands,PL=C.plane,SL=C.slide;
 if(T)for(const [sh,el,ha,i,sd] of SCR_ARM       ){
  if(!(T[i]===T[i]))continue;
  const Sv=lc(sh),Ev=lc(el),Hv=lc(ha),dx=T[i]-x,dy=T[i+1]-y;
  const a=Math.hypot(Ev[0]-Sv[0],Ev[1]-Sv[1],Ev[2]-Sv[2])||UPPER,b=Math.hypot(Hv[0]-Ev[0],Hv[1]-Ev[1],Hv[2]-Ev[2])||FORE;
  const Tl=[dx*Fx+dy*Fy,dx*Fy-dy*Fx,T[i+2]-g],most=a+b-.01;
  if(PL&&SL&&SL[i/3])for(let k=0;k<16&&Math.hypot(Tl[0]-Sv[0],Tl[1]-Sv[1],Tl[2]-Sv[2])>most;k++){Tl[0]-=.04;Tl[2]-=.04*PL[0];}
  const [E,Hh]=solve2(Sv,Tl,[-.5,sd*.7,.3],a,b);
  wr(el,E);wr(ha,Hh);
 }
 return out;
}
/* (In step 7.372) A man standing, bare (no breath, no weight shifting, no shot), in the figure's frame (forward, his left,
   up; the standard man): his trunk and where his feet are put, as the stand branch of livingPoseTrunk makes them for a
   man not striding. moves.ts begins a man walking from it and brings him to rest on it. */
function standFigure(B     ,out     ){
 const lean=.02+(B&&B.lean||0),cz=.95+.47*Math.cos(lean),cf=.47*Math.sin(lean),w=STAND_FEET.wide*(B&&B.stance||1),stag=B&&B.feet||0;
 const put=(j        ,a        ,b        ,c        )=>{out[j*3]=a;out[j*3+1]=b;out[j*3+2]=c;};
 put(J.pelvis,0,0,.95);put(J.chest,cf,0,cz);put(J.head,cf+.22*Math.sin(lean)+.02,0,cz+.22*Math.cos(lean));
 put(J.lSh,cf-.01,.19,cz-.03);put(J.rSh,cf-.01,-.19,cz-.03);put(J.lHi,0,.1,.91);put(J.rHi,0,-.1,.91);
 put(J.lFo,stag+STAND_FEET.front,w,.05);put(J.rFo,-stag+STAND_FEET.front,-w,.05);
 return out;
}
function livingPose(out     ,s     ){
 /* Speed 7.3 (draw): the same pose, made without the garbage (livingPoseTrunkFast, below), where it can be */
 SHOULDERED.turret=false;SHOULDERED.weld=false;FALL=s.fall!=null?s.fall:1;LOOKW=s.look!=null?s.look:-1;HEADW=1;
 if(!(SPD.on&&livingPoseTrunkFast(out,s)))livingPoseTrunk(out,s);
 /* (In the shoulder 7.243) a gun in his shoulder: its weight's yaw against his trunk (gunY) is his upper body's, a turret */
 if(SHOULDERED.turret&&s.gunY)turnUpper(out,s.gunY,SHOULDERED.weld);
 /* (Marching order 7.386) leaned at his hips under what rides on his back and chest (loads.ts u.packLean); not on his
    sights, where his arms hold the rifle on his aim (a raise between the two is drawn between them, so the lean goes as
    the rifle comes up) */
 if(s.packLean&&!s.aiming&&s.posture!=='prone'&&!s.carry)leanPose(out,s,s.packLean);
 /* Kit 6.7.3: bent down to the ground or over a body for the act in his hands (s.stoop, gl-world.js from hands.js) */
 if(s.bend&&!(s.stoop>0)&&s.posture!=='prone'&&!s.carry)stoopPose(out,s,0,s.bend);
 else if(s.stoop>0&&s.posture!=='prone'&&!s.carry)stoopPose(out,s,s.stoop);
 /* (Braced 7.254) under a load: leaned over his feet as the battle leans him, his knees let down by how hard it is */
 if(s.brace&&s.posture!=='prone'&&!s.carry)bracePose(out,s,s.brace);
 /* (Footing 7.282) scrambling: leaned into the slope and his hands on it, or his axe's head in his right hand */
 if(s.scramble&&s.posture!=='prone'&&!s.carry)scramblePose(out,s,s.scramble);
 /* A bigger man does not carry a bigger rifle: the weapon is put back to its own length along its line. */
 if(s.build&&s.build.h&&s.build.h!==1){
  const L=gunOf(s.weapon,s.weaponId).len,b=J.butt*3,m=J.muzzle*3;
  const dx=out[m]-out[b],dy=out[m+1]-out[b+1],dz=out[m+2]-out[b+2],l=Math.hypot(dx,dy,dz);
  if(l>1e-6){const k=L/l;out[m]=out[b]+dx*k;out[m+1]=out[b+1]+dy*k;out[m+2]=out[b+2]+dz*k;}
 }
 /* (On the plate 7.256) on his sights or at the high ready, the stock rests on his carrier, not in it (s.rest false: a man
    the drawing does not clear, too small on the screen to see it) */
 if(REST.on&&s.rest!==false&&SHOULDERED.turret&&s.aiming)restOnCarrier(out,s,SHOULDERED.weld);
 if(s.posture==='prone'||s.carry)return out;
 const f=s.facing||0;
 if(s.legs!=null){const d=wrapA(s.legs-f);if(Math.abs(d)>.02)turnJoints(out,LOWER,s.x,s.y,d);}
 if(s.headYaw!=null){
  const d=Math.max(-1.4,Math.min(1.4,wrapA(s.headYaw-f)));
  if(Math.abs(d)>.02)turnJoints(out,SPD.on?HEAD_J:[J.head],out[J.chest*3],out[J.chest*3+1],d);
 }
 return out;
}
/* `s`: {x,y,g,facing,posture,moving,pace,phase,aiming,recoil,weapon,weaponId}. Local frame:
   F forward, L to his left, +z up.
   (Right-handed) HIS LEFT IN THE WORLD. The battle's ground is x east, y south, z up, and that frame is left-handed (east
   turned toward south is a turn to the right, seen from above). Facing f, forward (cos f, sin f), his right is
   (-sin f, cos f) and his left (sin f, -cos f). The figure's own frame (forward, left, up) is the ordinary right-handed
   one, and every hold, site and table is written in it; what puts it into the world is the one place the two meet. That
   map sent his left to (-sin f, cos f), which is his right: every man was drawn, and fired, as his own mirror image, a
   left-hander with his rifle on his left shoulder and his kit on the wrong sides. A sum done in the world afterwards
   (a cross product of his axes) turns over with it: here his front is his right turned up (right x up), not up x left. */
function livingPoseTrunk(out     ,s     ){
 const f=s.facing||0,Fx=Math.cos(f),Fy=Math.sin(f),Lx=Fy,Ly=-Fx;
 const x=s.x,y=s.y,g=s.g||0;
 /* His build scales the whole figure about the ground under him: taller or shorter, and broader or
    narrower across. */
 const B=s.build,hs=B&&B.h||1,ws=B&&B.w||1;
 /* Bodies (physique.js): legs long or short for his height. Below the hip (0.93 m on the standard figure) heights go
    with his legs, above it the trunk takes up the rest, so the top of him is still his stature. Lying, as he is. */
 const ls=B&&B.leg&&s.posture!=='prone'?B.leg:1,HIP=.93,ts=(1.75-HIP*ls)/(1.75-HIP);
 const zz=ls===1?(z     )=>z:(z     )=>z<=HIP?z*ls:HIP*ls+(z-HIP)*ts;
 const P     =B?(i     ,fw     ,lf     ,z     )=>{out[i*3]=x+(Fx*fw+Lx*lf*ws)*hs;out[i*3+1]=y+(Fy*fw+Ly*lf*ws)*hs;out[i*3+2]=g+zz(z)*hs;}
  :(i     ,fw     ,lf     ,z     )=>{out[i*3]=x+Fx*fw+Lx*lf;out[i*3+1]=y+Fy*fw+Ly*lf;out[i*3+2]=g+z;};
 /* His metres (holdWeapon): the figure's frame as P stretches it, and back; and his arms (B.arm, from S.bodyOf in
    gl-world.js), else the standard man's scaled with him. */
 const izz=ls===1?(v     )=>v:(v     )=>v<=HIP*ls?v/ls:HIP+(v-HIP*ls)/ts;
 const M=B?{to:(p     )=>[p[0]*hs,p[1]*ws*hs,zz(p[2])*hs],from:(m     )=>[m[0]/hs,m[1]/(ws*hs),izz(m[2]/hs)],
  a:B.arm?B.arm[0]:ARM.upper*hs,b:B.arm?B.arm[1]:ARM.fore*hs}:SAME;
 const posture=s.posture||'stand';
 const moving=!!s.moving;
 const pace=s.pace||'walk';
 /* How far into his stride he is, 0..1: a man stopping takes a step or two to come to rest, and one
    setting off takes a step or two to reach his pace (gl-world.js eases it). */
 const ss=moving?Math.max(0,Math.min(1,s.strideScale??1)):0;
 const stride=(!moving?0:pace==='sprint'?.62:pace==='run'?.5:pace==='slow'?.22:.34)*ss;
 const ph=s.phase||0,sw=Math.sin(ph),cw=Math.cos(ph);
 const aiming=!!s.aiming&&pace!=='sprint';
 const kick=s.recoil||0;
 const gun=gunOf(s.weapon,s.weaponId);
 const len=gun.len;
 /* The optional parts (above): where he is in his stride, his breathing and weight, the shot. */
 const GP=s.gait?((s.gait.p%1)+1)%1:null,LF=s.life||null,shove=s.shove||0,rise=s.rise||0;
 const still=1-ss,breath=LF?Math.sin(LF.t*(LF.rate||1.6)+(LF.seed||0))*.007*still:0;
 const shift=LF?Math.sin(LF.t*.21+(LF.seed||0)*1.7)*.022*still:0;
 const hold={rise,sway:LF&&aiming?LF.sway||0:0,t:LF?LF.t:0,seed:LF?LF.seed||0:0,M,hands:s.hands||null,hc:(aiming||s.hcDown==null?s.hc:s.hcDown)||null,work:s.work||null,gunY:s.gunY||0,gunP:s.gunP||0,gripPart:gripOf(s.weapon,s.weaponId)};
 if(posture==='prone'){
  /* Lying along his facing, on his elbows behind the weapon. Crawling alternates the knees. */
  const cr=moving?Math.sin(GP!=null?GP*Math.PI*2:ph*.6)*.14*ss:0;
  const back=shove*.4;
  P(J.pelvis,-.12,0,.17);P(J.chest,.34-back,0,.24+breath*.5);P(J.head,PRONE_HEAD()-back,0,.33);
  P(J.lSh,.3-back,.19,.22);P(J.rSh,.3-back,-.19,.22);
  P(J.lHi,-.14,.1,.16);P(J.rHi,-.14,-.1,.16);
  P(J.lKn,-.56+cr,.17,.1);P(J.rKn,-.56-cr,-.17,.1);
  P(J.lFo,-.98+cr*.5,.22,.07);P(J.rFo,-.98-cr*.5,-.22,.07);
  holdWeapon(P,gun,{shR:[.3-back,-.19,.22],shL:[.3-back,.19,.22],pz:.17,front:.1,posture,moving,pace,aiming,kick,sw:sw*ss,...hold});
  return out;
 }
 if(posture==='crouch'){
  /* Low and forward. Stationary, one knee is on the ground; moving, a crouched walk. */
  const step=stride*.7;
  if(s.carry==='drag'){
   /* Bent double, walking backwards, both hands on the drag handle at the back of the
      casualty's collar. The legs are a crouched walk; the trunk is further over than any
      fighting crouch. */
   const moving2=moving;
   P(J.pelvis,-.12,0,.66);P(J.chest,.2,0,.98);P(J.head,.36,0,1.12);
   P(J.lSh,.18,.19,.97);P(J.rSh,.18,-.19,.97);P(J.lHi,-.12,.1,.64);P(J.rHi,-.12,-.1,.64);
   P(J.lKn,.18+(moving2?sw*step:0),.15,.4);P(J.lFo,-.02+(moving2?sw*step:0),.16,.05+(moving2?Math.max(0,cw)*.07:0));
   P(J.rKn,.18-(moving2?sw*step:0),-.15,.4);P(J.rFo,-.02-(moving2?sw*step:0),-.16,.05+(moving2?Math.max(0,-cw)*.07:0));
   P(J.lEl,.36,.24,.66);P(J.rEl,.36,-.24,.66);P(J.lHa,.58,.1,.42);P(J.rHa,.58,-.1,.42);
   sling(P,.98,len);
   return out;
  }
  if(s.carry==='treat'){
   /* Kneeling over him, both hands on the wound. */
   P(J.pelvis,-.14,0,.5);P(J.chest,.12,0,.9);P(J.head,.26,0,1.06);
   P(J.lSh,.1,.19,.88);P(J.rSh,.1,-.19,.88);P(J.lHi,-.14,.1,.48);P(J.rHi,-.14,-.1,.48);
   P(J.lKn,.2,.17,.07);P(J.lFo,-.3,.19,.05);P(J.rKn,.2,-.17,.07);P(J.rFo,-.3,-.19,.05);
   const w=Math.sin((s.phase||0)*.5)*.03;
   P(J.lEl,.34,.24,.5);P(J.rEl,.34,-.24,.5);P(J.lHa,.55,.06+w,.24);P(J.rHa,.55,-.06-w,.26);
   sling(P,.9,len);
   return out;
  }
  if(GP!=null){
   /* A crouched walk on planted feet, the knees where legs of his length put them; kneeling when still,
      and the one becoming the other as he stops. */
   const G=GAIT.crouch,A=G.A*(B&&B.stride||1)*ss;
   const [drop,lat0,yaw]=hipsAt(GP,G,ss,false),lat=lat0+shift*.6;
   const pz=.62-drop,back=shove*.7;
   P(J.pelvis,-.08-back*.2,lat,pz);
   const nkC=[.14-back,lat*.5,1.05-drop+breath],nkH=[.24-back*1.3,lat*.4,1.24-drop+breath*.5];
   P(J.chest,...nkC);P(J.head,...nkH);
   const shL=[.12-back-yaw*.07,.19+lat*.5,1.03-drop+breath],shR=[.12-back+yaw*.07,-.19+lat*.5,1.03-drop+breath];
   P(J.lSh,...shL);P(J.rSh,...shR);
   const hips=[[-.08+yaw*.1,.1+lat,pz-.02],[-.08-yaw*.1,-.1+lat,pz-.02]];
   P(J.lHi,...hips[0]);P(J.rHi,...hips[1]);
   const kneel=[[[.34,.14,.42],[.3,.16,.05]],[[-.02,-.15,.07],[-.46,-.16,.06]]];
   const w=ss,Lp=(a     ,b     )=>[a[0]+(b[0]-a[0])*w,a[1]+(b[1]-a[1])*w,a[2]+(b[2]-a[2])*w];
   /* (Square hips 7.398) the way he goes off his legs, as standing (ACROSS); sideways in the figure over its width, so
      that the foot down stays put once he is drawn his own width */
   const sd=s.stepDir&&!s.feet?s.stepDir:null,sa=sd?Math.abs(sd[1]):0,kA=sa>0?acrossShare(A,CROUCH_WIDE,sa):1;
   const wA=sa>0?CROUCH_WIDE+(ACROSS.side-CROUCH_WIDE)*sa:CROUCH_WIDE,dl=sd?sd[1]/ws:0;
   for(let k=0;k<2;k++){
    const side=k?-1:1,[fx,fz]=footAt((GP+k*.5)%1,G,A*kA);
    const [knee,foot]=solve2(hips[k],[.12+(sd?fx*sd[0]:fx),side*wA+(sd?fx*dl:0),.05+fz],[1,side*.2,.15],LEG.thigh,LEG.shin);
    const K=Lp(kneel[k][0],knee),F=Lp(kneel[k][1],foot);
    P(k?J.rKn:J.lKn,K[0],K[1],K[2]);P(k?J.rFo:J.lFo,F[0],F[1],F[2]);
   }
   holdWeapon(P,gun,{shR,shL,pz,front:.02,posture,moving,pace,aiming,kick,sw:Math.sin(GP*Math.PI*2)*ss,head:true,
    neck:{chest:nkC,head:nkH,pelvis:[-.08-back*.2,lat,pz]},...hold});
   return out;
  }
  P(J.pelvis,-.08,0,.62);
  P(J.chest,.14,0,1.05);P(J.head,.24,0,1.24);
  P(J.lSh,.12,.19,1.03);P(J.rSh,.12,-.19,1.03);
  P(J.lHi,-.08,.1,.6);P(J.rHi,-.08,-.1,.6);
  /* Stationary, one knee is down; walking, a crouched walk; in between, the one becoming the other. */
  const w=ss,L=(a     ,b     )=>a+(b-a)*w;
  P(J.lKn,L(.34,.3+sw*step),L(.14,.14),L(.42,.42));P(J.lFo,L(.3,.12+sw*step),L(.16,.15),L(.05,.05+Math.max(0,cw)*.08));
  P(J.rKn,L(-.02,.3-sw*step),L(-.15,-.14),L(.07,.42));P(J.rFo,L(-.46,.12-sw*step),L(-.16,-.15),L(.06,.05+Math.max(0,-cw)*.08));
  holdWeapon(P,gun,{shR:[.12,-.19,1.03],shL:[.12,.19,1.03],pz:.62,front:.02,posture,moving,pace,aiming,kick,sw:sw*ss,head:true,
   neck:{chest:[.14,0,1.05],head:[.24,0,1.24],pelvis:[-.08,0,.62]},...hold});
  return out;
 }
 /* Standing, walking, running. The trunk leans into the pace. */
 const lean=.02+((!moving?.02:pace==='sprint'?.3:pace==='run'?.2:.07)-.02)*ss+(B&&B.lean||0);
 if(GP!=null){
  const G=gaitOf(pace,false,s.feet),A=G.A*(B&&B.stride||1)*ss,runs=!s.feet&&(pace==='run'||pace==='sprint');
  /* (In step 7.372) on his feet and going, the recorded man's legs and trunk (moves.ts drive, s.rec, in the figure's frame
     and bare): his breath, his weight shifting and the shot put on them as on the gait's below, his knees bent to his
     own legs the way the recorded knees bend, his arms and weapon held as always, swung in step with the recorded
     stride. livingPoseTrunkFast has the same numbers. */
  if(s.rec&&!s.carry&&!s.feet){
   const R=s.rec,sh=shove,lt=shift,br=breath;
   const pel=[R[0]-sh*.2,R[1]+lt,R[2]];P(J.pelvis,pel[0],pel[1],pel[2]);
   const cf=R[3]-sh,cl=R[4]+lt*.55,cz=R[5]+br;P(J.chest,cf,cl,cz);
   const nkR=[R[6]-sh*1.4,R[7]+lt*.4,R[8]+br*1.5];P(J.head,nkR[0],nkR[1],nkR[2]);
   const shLr=[R[9]-sh,R[10]+lt*.55,R[11]+br],shRr=[R[18]-sh,R[19]+lt*.55,R[20]+br];
   P(J.lSh,shLr[0],shLr[1],shLr[2]);P(J.rSh,shRr[0],shRr[1],shRr[2]);
   const hipR=[[R[27]-sh*.2,R[28]+lt,R[29]],[R[36]-sh*.2,R[37]+lt,R[38]]];
   P(J.lHi,hipR[0][0],hipR[0][1],hipR[0][2]);P(J.rHi,hipR[1][0],hipR[1][1],hipR[1][2]);
   for(let k=0;k<2;k++){
    const h=k?36:27,n=k?39:30,o=k?42:33;
    reach(P,k?J.rKn:J.lKn,k?J.rFo:J.lFo,hipR[k],[R[o],R[o+1],R[o+2]],[R[n]-R[h],R[n+1]-R[h+1],R[n+2]-R[h+2]],LEG.thigh,LEG.shin);
   }
   holdWeapon(P,gun,{shR:shRr,shL:shLr,pz:pel[2],front:cf*.5,posture,moving,pace,aiming,kick,sw:R[45],head:true,
    bob:R[46],arms:R,neck:{chest:[cf,cl,cz],head:nkR,pelvis:pel},...hold});
   return out;
  }
  const [drop,lat0,yaw]=hipsAt(GP,G,ss,runs),lat=lat0+shift;
  const pz=.95-drop;
  P(J.pelvis,-shove*.2,lat,pz);
  const cz=pz+.47*Math.cos(lean)+breath,cf=.47*Math.sin(lean)-shove;
  P(J.chest,cf,lat*.55,cz);
  /* The head is carried steadier than the body under it, and snaps back a little with a heavy shot. */
  const nkH=[cf+.22*Math.sin(lean)+.02-shove*.4,lat*.4,cz+.22*Math.cos(lean)+breath*.5+drop*.3];
  P(J.head,...nkH);
  const rs=yaw*.07,shL=[cf-.01-rs,.19+lat*.55,cz-.03],shR=[cf-.01+rs,-.19+lat*.55,cz-.03];
  P(J.lSh,...shL);P(J.rSh,...shR);
  const hips=[[yaw*.1-shove*.2,.1+lat,pz-.04],[-yaw*.1-shove*.2,-.1+lat,pz-.04]];
  P(J.lHi,...hips[0]);P(J.rHi,...hips[1]);
  /* Planted and swinging; standing, where he has put them, one a little ahead of the other. A man
     walking with his arm over somebody barely puts his bad leg forward. */
  const limp=s.carry==='supported',wide=STAND_FEET.wide*(B&&B.stance||1)*(s.feet&&FEET_WIDE[s.feet]||1),stag=(B&&B.feet||0)*still;
  /* (Over the snow 7.281) side-stepping, the stride goes the way he steps (s.stepDir: forward and to his left in his legs'
     frame, a unit or nought): offset by half a stride, the leading foot lands out as the other leaves, and the other lands
     closed up to it as the leading one leaves, so the stance opens and closes and the feet never pass */
  /* (Square hips 7.398) on his boots too, the stride goes the way he goes in his legs' frame, shortened and widened so
     that his feet never pass (ACROSS); sideways over the figure's width, so the foot down stays put. On skis across the
     slope the step is the side-step's own, as it was. */
  const sd=s.stepDir&&(s.feet==='side'||!s.feet)?s.stepDir:null,sa=sd&&!s.feet?Math.abs(sd[1]):0;
  const kA=sa>0?acrossShare(A,wide,sa):1,wA=sa>0?wide+(ACROSS.side-wide)*sa:wide,dl=sd?(s.feet?sd[1]:sd[1]/ws):0;
  for(let k=0;k<2;k++){
   const side=k?-1:1,bad=limp&&k===0;
   const [fx,fz]=footAt((GP+k*.5)%1,G,A*(bad?.35:1)*kA);
   const ff=sd?fx*sd[0]:fx,fl=sd?fx*dl:0;
   reach(P,k?J.rKn:J.lKn,k?J.rFo:J.lFo,hips[k],[ff+side*stag+STAND_FEET.front*still,side*wA+fl,.05+fz*(bad?.15:1)*ss],[1,side*.15,0],LEG.thigh,LEG.shin);
  }
  if(s.carry){carryArms(P,s.carry,pz,cz,len);return out;}
  holdWeapon(P,gun,{shR,shL,pz,front:cf*.5,posture,moving,pace,aiming,kick,sw:Math.sin(GP*Math.PI*2)*ss,head:true,
   bob:ss*.012*Math.cos(Math.PI*4*GP),neck:{chest:[cf,lat*.55,cz],head:nkH,pelvis:[-shove*.2,lat,pz]},...hold});
  return out;
 }
 const bob=moving?Math.abs(sw)*.035*ss:0;
 const pz=.95-bob;
 P(J.pelvis,0,0,pz);
 const cz=pz+.47*Math.cos(lean),cf=.47*Math.sin(lean);
 P(J.chest,cf,0,cz);
 P(J.head,cf+.22*Math.sin(lean)+.02,0,cz+.22*Math.cos(lean));
 P(J.lSh,cf-.01,.19,cz-.03);P(J.rSh,cf-.01,-.19,cz-.03);
 P(J.lHi,0,.1,pz-.04);P(J.rHi,0,-.1,pz-.04);
 /* Legs: the forward foot swings through, the back foot pushes off; the swinging knee lifts. */
 /* A man walking on one leg with an arm over somebody: the bad leg barely leaves the ground and
    barely goes forward, and the good one does all the work. */
 const limp=s.carry==='supported';
 for(let k=0;k<2;k++){
  const side=k?-1:1,kn=k?J.rKn:J.lKn,ft=k?J.rFo:J.lFo,s2=k?-sw:sw,c2=k?-cw:cw;
  const bad=limp&&k===0;
  const foot=s2*stride*(bad?.35:1),lift=moving?Math.max(0,c2)*(pace==='sprint'?.26:pace==='run'?.2:.1)*(bad?.15:1)*ss:0;
  P(kn,foot*.55+(lift>0?lift*.9:.02),side*.12,.5+lift*.55);
  P(ft,foot,side*.13,.05+lift*.45);
 }
 if(s.carry){carryArms(P,s.carry,pz,cz,len);return out;}
 holdWeapon(P,gun,{shR:[cf-.01,-.19,cz-.03],shL:[cf-.01,.19,cz-.03],pz,front:cf*.5,posture,moving,pace,aiming,kick,sw:sw*ss,head:true,
  neck:{chest:[cf,0,cz],head:[cf+.22*Math.sin(lean)+.02,0,cz+.22*Math.cos(lean)],pelvis:[0,0,pz]},...hold});
 return out;
}

/* ---- Speed 7.3 (draw): the same living pose without the garbage --------------------------------------------------------

   livingPoseTrunk and holdWeapon make every man's pose out of closures, little arrays and spread objects: about four
   kilobytes of garbage a man a frame, a quarter of all the page makes drawing a battle, and the drawing pays for it in
   allocation and collection. Below are the same two for the paths a man on his feet takes every frame (a stride given,
   nobody in his arms): the same sums, in the same order, on the same numbers, kept in a few arrays made once instead of
   new ones, so every joint comes out the same to the bit. An act in his hands that moves the gun (handsHold's own paths)
   is handed the arrays it always had; a carry, or a pose asked for without a stride, goes the old way whole. With
   S.speedDraw.on false none of this is called.

   Two things keep it from making garbage of another kind. A number passed to a function the compiler has not folded into
   its caller is boxed on the way (a new heap number each), so the helpers here take arrays, not numbers, and the joints
   are not written as they are worked out: each is kept, in the figure's frame or in his metres as the old P or put had
   it, and all seventeen are put on the figure in one pass at the end (the old code wrote each joint where it was worked
   out and read none back before the end, so the last value written is the one kept either way). And numbers that live
   between calls are kept in a Float64Array, not in variables of this closure, where every store would box one. */
const SPD=(()=>{const S=root.CinderSim&&root.CinderSim.Simulation;return S?(S.speedDraw||(S.speedDraw={on:true})):{on:false};})();
/* the numbers the old closures held: the figure's frame for this man (P, M), holdWeapon's `k`, footAt's and hipsAt's
   answers */
const Q=new Float64Array(33);
const qX_=0,qY_=1,qG_=2,qFx_=3,qFy_=4,qLx_=5,qLy_=6,qHs_=7,qWs_=8,qLs_=9,qTs_=10,qA_=11,qBn_=12,
 kKick_=13,kSw_=14,kFront_=15,kPz_=16,kBob_=17,kShR0_=18,kShR1_=19,kShR2_=20,kShL0_=21,kShL1_=22,kShL2_=23,
 kRise_=24,kSway_=25,kT_=26,kSeed_=27,qFootF_=28,qFootZ_=29,qDrop_=30,qLat_=31,qYaw_=32;
let qB=false;
const qHIP=.93;
/* each joint as it was last given: FPJ in the figure's frame (the old P's arguments), MPJ in his metres (put's) */
const FPJ       =[],MPJ       =[];for(let j=0;j<JOINTS;j++){FPJ.push([0,0,0]);MPJ.push([0,0,0]);}
/* which joints holdWeapon puts, in metres (the head too, when it puts it) */
const METRES_J=new Uint8Array(JOINTS);METRES_J[J.butt]=METRES_J[J.muzzle]=METRES_J[J.rEl]=METRES_J[J.rHa]=METRES_J[J.lEl]=METRES_J[J.lHa]=1;
let qHeadM=false,qShM=false;   // (Openings) and his left shoulder, when it goes with his hand (shoulderTo)
function set3(o     ,a     ,b     ,c     ){o[0]=a;o[1]=b;o[2]=c;return o;}
/* all seventeen onto the figure: put's M.from first where it was put, then P, as the old code did joint by joint */
function qFigure(out     ){
 const x=Q[qX_],y=Q[qY_],g=Q[qG_],Fx=Q[qFx_],Fy=Q[qFy_],Lx=Q[qLx_],Ly=Q[qLy_],hs=Q[qHs_],ws=Q[qWs_],ls=Q[qLs_],ts=Q[qTs_],HIP=qHIP;
 for(let j=0;j<JOINTS;j++){
  const metres=METRES_J[j]===1||j===J.head&&qHeadM||j===J.lSh&&qShM;
  let fw,lf,z;
  if(metres){
   const m       =MPJ[j];
   if(qB){fw=m[0]/hs;lf=m[1]/(ws*hs);const v=m[2]/hs;z=ls===1?v:v<=HIP*ls?v/ls:HIP+(v-HIP*ls)/ts;}
   else{fw=m[0];lf=m[1];z=m[2];}
  }else{const f       =FPJ[j];fw=f[0];lf=f[1];z=f[2];}
  const o=j*3;
  if(qB){out[o]=x+(Fx*fw+Lx*lf*ws)*hs;out[o+1]=y+(Fy*fw+Ly*lf*ws)*hs;out[o+2]=g+(ls===1?z:z<=HIP?z*ls:HIP*ls+(z-HIP)*ts)*hs;}
  else{out[o]=x+Fx*fw+Lx*lf;out[o+1]=y+Fy*fw+Ly*lf;out[o+2]=g+z;}
 }
}
/* his metres (M.to), in place: `o` holds the figure's numbers and is given back in metres */
function qToIn(o     ){if(qB){const hs=Q[qHs_],ls=Q[qLs_],z=o[2];o[0]=o[0]*hs;o[1]=o[1]*Q[qWs_]*hs;o[2]=(ls===1?z:z<=qHIP?z*ls:qHIP*ls+(z-qHIP)*Q[qTs_])*hs;}return o;}
/* norm, in place */
function normIn(o     ){const l=Math.hypot(o[0],o[1],o[2])||1;o[0]=o[0]/l;o[1]=o[1]/l;o[2]=o[2]/l;return o;}
/* solve2 from qS (shoulder or hip), qH (hand or foot) and qPo (pole), its bones an arm's (his own) or a leg's; the two
   answers into qE and qT */
const qS=[0,0,0],qH=[0,0,0],qPo=[0,0,0],qE=[0,0,0],qT=[0,0,0];
function qSolve2(arm     ){
 const a=arm?Q[qA_]:LEG.thigh,b=arm?Q[qBn_]:LEG.shin;
 const S0=qS[0],S1=qS[1],S2=qS[2];let H0=qH[0],H1=qH[1],H2=qH[2];
 let dx=H0-S0,dy=H1-S1,dz=H2-S2,d=Math.hypot(dx,dy,dz);
 const most=a+b-.004;
 if(d>most){const k=most/d;dx*=k;dy*=k;dz*=k;d=most;H0=S0+dx;H1=S1+dy;H2=S2+dz;}
 d=Math.max(d,1e-4);
 const ux=dx/d,uy=dy/d,uz=dz/d;
 const x=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-x*x));
 let px=qPo[0],py=qPo[1],pz=qPo[2];
 const dot=px*ux+py*uy+pz*uz;px-=ux*dot;py-=uy*dot;pz-=uz*dot;
 const pl=Math.hypot(px,py,pz)||1;px/=pl;py/=pl;pz/=pl;
 qE[0]=S0+ux*x+px*h;qE[1]=S1+uy*x+py*h;qE[2]=S2+uz*x+pz*h;
 qT[0]=H0;qT[1]=H1;qT[2]=H2;
}
/* footAt and hipsAt, their answers into Q */
function qFootAt(p     ,G     ,A     ){
 if(p<G.duty){Q[qFootF_]=A-2*A*p/G.duty;Q[qFootZ_]=0;return;}
 const t=(p-G.duty)/(1-G.duty),e=t*t*(3-2*t);
 Q[qFootF_]=-A+2*A*e;Q[qFootZ_]=Math.sin(Math.PI*t)*G.lift;
}
function qHipsAt(p     ,G     ,ss     ,runs     ){
 const two=Math.PI*2,mid=G.duty/2,over=Math.cos(two*2*(p-mid));
 Q[qDrop_]=G.bob*ss*((runs?2:1)-(runs?-over:over));Q[qLat_]=G.sway*ss*Math.cos(two*(p-mid));Q[qYaw_]=G.yaw*ss*Math.cos(two*p);
}
const HEAD_J=[J.head];
const qKNEEL=[[[.34,.14,.42],[.3,.16,.05]],[[-.02,-.15,.07],[-.46,-.16,.06]]];
/* ...and holdWeapon's `k` that is not a number */
let kPost='stand',kMoving=false,kPace='walk',kAiming=false,kHead=false,kHands     =null,kHc     =null,kWork     =null,kGunY=0,kGunP=0;
let kArms     =null;   // (Even keel 7.397) the recorded arms (s.rec) where In step has him, for a free arm (freeHand)
let kGrip     =null,kGs     =1;   // (Drawn 7.135) the model's grip (gripOf), and the side of it his fist is on
const kGH=[0,0,0],kGO=[0,0,0];
function livingPoseTrunkFast(out     ,s     ){
 if(s.carry||!s.gait)return false;
 kArms=null;
 const f=s.facing||0,Fx=Math.cos(f),Fy=Math.sin(f);
 const B=s.build,hs=B&&B.h||1,ws=B&&B.w||1;
 const ls=B&&B.leg&&s.posture!=='prone'?B.leg:1,HIP=.93,ts=(1.75-HIP*ls)/(1.75-HIP);
 /* (Right-handed) his left, (Fy, -Fx), as livingPoseTrunk */
 Q[qX_]=s.x;Q[qY_]=s.y;Q[qG_]=s.g||0;Q[qFx_]=Fx;Q[qFy_]=Fy;Q[qLx_]=Fy;Q[qLy_]=-Fx;Q[qHs_]=hs;Q[qWs_]=ws;Q[qLs_]=ls;Q[qTs_]=ts;qB=!!B;
 Q[qA_]=B?(B.arm?B.arm[0]:ARM.upper*hs):SAME.a;Q[qBn_]=B?(B.arm?B.arm[1]:ARM.fore*hs):SAME.b;
 qHeadM=qShM=false;
 const posture=s.posture||'stand';
 const moving=!!s.moving;
 const pace=s.pace||'walk';
 const ss=moving?Math.max(0,Math.min(1,s.strideScale??1)):0;
 const ph=s.phase||0,sw=Math.sin(ph);
 const aiming=!!s.aiming&&pace!=='sprint';
 const kick=s.recoil||0;
 const gun=gunOf(s.weapon,s.weaponId);kGrip=gripOf(s.weapon,s.weaponId);kGs=1;   // (Drawn 7.135) its grip as drawn
 const GP=((s.gait.p%1)+1)%1,LF=s.life||null,shove=s.shove||0,rise=s.rise||0;
 const still=1-ss,breath=LF?Math.sin(LF.t*(LF.rate||1.6)+(LF.seed||0))*.007*still:0;
 const shift=LF?Math.sin(LF.t*.21+(LF.seed||0)*1.7)*.022*still:0;
 Q[kRise_]=rise;Q[kSway_]=LF&&aiming?LF.sway||0:0;Q[kT_]=LF?LF.t:0;Q[kSeed_]=LF?LF.seed||0:0;kHands=s.hands||null;kHc=(aiming||s.hcDown==null?s.hc:s.hcDown)||null;kWork=s.work||null;kGunY=s.gunY||0;kGunP=s.gunP||0;
 kPost=posture;kMoving=moving;kPace=pace;kAiming=aiming;Q[kKick_]=kick;
 const F       =FPJ;
 if(posture==='prone'){
  const cr=moving?Math.sin(GP*Math.PI*2)*.14*ss:0;
  const back=shove*.4;
  set3(F[J.pelvis],-.12,0,.17);set3(F[J.chest],.34-back,0,.24+breath*.5);set3(F[J.head],PRONE_HEAD()-back,0,.33);
  set3(F[J.lSh],.3-back,.19,.22);set3(F[J.rSh],.3-back,-.19,.22);
  set3(F[J.lHi],-.14,.1,.16);set3(F[J.rHi],-.14,-.1,.16);
  set3(F[J.lKn],-.56+cr,.17,.1);set3(F[J.rKn],-.56-cr,-.17,.1);
  set3(F[J.lFo],-.98+cr*.5,.22,.07);set3(F[J.rFo],-.98-cr*.5,-.22,.07);
  Q[kShR0_]=.3-back;Q[kShR1_]=-.19;Q[kShR2_]=.22;Q[kShL0_]=.3-back;Q[kShL1_]=.19;Q[kShL2_]=.22;Q[kPz_]=.17;Q[kFront_]=.1;Q[kSw_]=sw*ss;kHead=false;Q[kBob_]=0;
  holdWeaponFast(gun);qFigure(out);
  return true;
 }
 if(posture==='crouch'){
  const G=GAIT.crouch,A=G.A*(B&&B.stride||1)*ss;
  qHipsAt(GP,G,ss,false);
  const drop=Q[qDrop_],lat=Q[qLat_]+shift*.6,yaw=Q[qYaw_];
  const pz=.62-drop,back=shove*.7;
  set3(F[J.pelvis],-.08-back*.2,lat,pz);
  set3(F[J.chest],.14-back,lat*.5,1.05-drop+breath);set3(F[J.head],.24-back*1.3,lat*.4,1.24-drop+breath*.5);
  const l0=.12-back-yaw*.07,l1=.19+lat*.5,l2=1.03-drop+breath,r0=.12-back+yaw*.07,r1=-.19+lat*.5,r2=1.03-drop+breath;
  set3(F[J.lSh],l0,l1,l2);set3(F[J.rSh],r0,r1,r2);
  const hl=set3(F[J.lHi],-.08+yaw*.1,.1+lat,pz-.02),hr=set3(F[J.rHi],-.08-yaw*.1,-.1+lat,pz-.02);
  const w=ss;
  /* (Square hips 7.398) stepping across, as livingPoseTrunk */
  const sd=s.stepDir&&!s.feet?s.stepDir:null,sa=sd?Math.abs(sd[1]):0,kA=sa>0?acrossShare(A,CROUCH_WIDE,sa):1;
  const wA=sa>0?CROUCH_WIDE+(ACROSS.side-CROUCH_WIDE)*sa:CROUCH_WIDE,dl=sd?sd[1]/ws:0;
  for(let k=0;k<2;k++){
   const side=k?-1:1,hp=k?hr:hl;
   qFootAt((GP+k*.5)%1,G,A*kA);
   const fx=Q[qFootF_],fz=Q[qFootZ_];
   set3(qS,hp[0],hp[1],hp[2]);set3(qH,.12+(sd?fx*sd[0]:fx),side*wA+(sd?fx*dl:0),.05+fz);set3(qPo,1,side*.2,.15);qSolve2(false);
   const kn=qKNEEL[k][0],fo=qKNEEL[k][1];
   set3(F[k?J.rKn:J.lKn],kn[0]+(qE[0]-kn[0])*w,kn[1]+(qE[1]-kn[1])*w,kn[2]+(qE[2]-kn[2])*w);
   set3(F[k?J.rFo:J.lFo],fo[0]+(qT[0]-fo[0])*w,fo[1]+(qT[1]-fo[1])*w,fo[2]+(qT[2]-fo[2])*w);
  }
  Q[kShR0_]=r0;Q[kShR1_]=r1;Q[kShR2_]=r2;Q[kShL0_]=l0;Q[kShL1_]=l1;Q[kShL2_]=l2;Q[kPz_]=pz;Q[kFront_]=.02;Q[kSw_]=Math.sin(GP*Math.PI*2)*ss;kHead=true;Q[kBob_]=0;
  holdWeaponFast(gun);qFigure(out);
  return true;
 }
 if(s.rec&&!s.feet){
  /* (In step 7.372) the recorded man's legs and trunk, as livingPoseTrunk (s.carry has gone the old way) */
  const R=s.rec,sh=shove,lt=shift,br=breath;
  set3(F[J.pelvis],R[0]-sh*.2,R[1]+lt,R[2]);
  const cf=R[3]-sh,cz=R[5]+br;
  set3(F[J.chest],cf,R[4]+lt*.55,cz);
  set3(F[J.head],R[6]-sh*1.4,R[7]+lt*.4,R[8]+br*1.5);
  const l0=R[9]-sh,l1=R[10]+lt*.55,l2=R[11]+br,r0=R[18]-sh,r1=R[19]+lt*.55,r2=R[20]+br;
  set3(F[J.lSh],l0,l1,l2);set3(F[J.rSh],r0,r1,r2);
  const hl=set3(F[J.lHi],R[27]-sh*.2,R[28]+lt,R[29]),hr=set3(F[J.rHi],R[36]-sh*.2,R[37]+lt,R[38]);
  for(let k=0;k<2;k++){
   const hp=k?hr:hl,h=k?36:27,n=k?39:30,o=k?42:33;
   set3(qS,hp[0],hp[1],hp[2]);set3(qH,R[o],R[o+1],R[o+2]);set3(qPo,R[n]-R[h],R[n+1]-R[h+1],R[n+2]-R[h+2]);qSolve2(false);
   set3(F[k?J.rKn:J.lKn],qE[0],qE[1],qE[2]);set3(F[k?J.rFo:J.lFo],qT[0],qT[1],qT[2]);
  }
  Q[kShR0_]=r0;Q[kShR1_]=r1;Q[kShR2_]=r2;Q[kShL0_]=l0;Q[kShL1_]=l1;Q[kShL2_]=l2;Q[kPz_]=R[2];Q[kFront_]=cf*.5;Q[kSw_]=R[45];kHead=true;
  Q[kBob_]=R[46];kArms=R;
  holdWeaponFast(gun);qFigure(out);
  return true;
 }
 const lean=.02+((!moving?.02:pace==='sprint'?.3:pace==='run'?.2:.07)-.02)*ss+(B&&B.lean||0);
 const G=gaitOf(pace,false,s.feet),A=G.A*(B&&B.stride||1)*ss,runs=!s.feet&&(pace==='run'||pace==='sprint');
 qHipsAt(GP,G,ss,runs);
 const drop=Q[qDrop_],lat=Q[qLat_]+shift,yaw=Q[qYaw_];
 const pz=.95-drop;
 set3(F[J.pelvis],-shove*.2,lat,pz);
 const cz=pz+.47*Math.cos(lean)+breath,cf=.47*Math.sin(lean)-shove;
 set3(F[J.chest],cf,lat*.55,cz);
 set3(F[J.head],cf+.22*Math.sin(lean)+.02-shove*.4,lat*.4,cz+.22*Math.cos(lean)+breath*.5+drop*.3);
 const rs=yaw*.07,l0=cf-.01-rs,l1=.19+lat*.55,l2=cz-.03,r0=cf-.01+rs,r1=-.19+lat*.55,r2=cz-.03;
 set3(F[J.lSh],l0,l1,l2);set3(F[J.rSh],r0,r1,r2);
 const hl=set3(F[J.lHi],yaw*.1-shove*.2,.1+lat,pz-.04),hr=set3(F[J.rHi],-yaw*.1-shove*.2,-.1+lat,pz-.04);
 /* (nobody on his arm here: s.carry is not set, so no leg is the bad one and the factors for one are 1) */
 const wide=STAND_FEET.wide*(B&&B.stance||1)*(s.feet&&FEET_WIDE[s.feet]||1),stag=(B&&B.feet||0)*still;
 /* (Over the snow 7.281: side-stepping; Square hips 7.398: stepping across on his boots; as livingPoseTrunk) */
 const sd=s.stepDir&&(s.feet==='side'||!s.feet)?s.stepDir:null,sa=sd&&!s.feet?Math.abs(sd[1]):0;
 const kA=sa>0?acrossShare(A,wide,sa):1,wA=sa>0?wide+(ACROSS.side-wide)*sa:wide,dl=sd?(s.feet?sd[1]:sd[1]/ws):0;
 for(let k=0;k<2;k++){
  const side=k?-1:1,hp=k?hr:hl;
  qFootAt((GP+k*.5)%1,G,A*1*kA);
  const fx=Q[qFootF_],fz=Q[qFootZ_];
  set3(qS,hp[0],hp[1],hp[2]);set3(qH,(sd?fx*sd[0]:fx)+side*stag+STAND_FEET.front*still,side*wA+(sd?fx*dl:0),.05+fz*1*ss);set3(qPo,1,side*.15,0);qSolve2(false);
  set3(F[k?J.rKn:J.lKn],qE[0],qE[1],qE[2]);set3(F[k?J.rFo:J.lFo],qT[0],qT[1],qT[2]);
 }
 Q[kShR0_]=r0;Q[kShR1_]=r1;Q[kShR2_]=r2;Q[kShL0_]=l0;Q[kShL1_]=l1;Q[kShL2_]=l2;Q[kPz_]=pz;Q[kFront_]=cf*.5;Q[kSw_]=Math.sin(GP*Math.PI*2)*ss;kHead=true;
 Q[kBob_]=ss*.012*Math.cos(Math.PI*4*GP);
 holdWeaponFast(gun);qFigure(out);
 return true;
}
/* holdWeapon's arrays, kept: the butt, the bore, the hands, the head, the elbows' poles, the shoulders in metres, the
   pocket, and a point on the weapon (within) */
const hB=[0,0,0],hD=[0,0,0],hR=[0,0,0],hLh=[0,0,0],hHead=[0,0,0],hPR=[0,0,0],hPL=[0,0,0],hShR=[0,0,0],hShL=[0,0,0],hPk=[0,0,0],hW=[0,0,0];
/* (7.7.1) the bolt's point on the gun, and where the hand on its handle is (workHand) */
const hWk=[0,0,0],hWo=[0,0,0],hB0=[0,0,0],hD0=[0,0,0];
/* (Raise 7.124) the trunk's top, the pose's head and the pelvis in metres, for neckHold */
const hNC=[0,0,0],hNH=[0,0,0],hNP=[0,0,0];
function holdWeaponFast(g     ){
 const most=Q[qA_]+Q[qBn_];
 const prone=kPost==='prone',kick=Q[kKick_];
 const sprint=kPace==='sprint'&&kMoving&&!prone;
 const aim=kAiming&&!sprint;
 const swing=kMoving&&!aim?Q[kSw_]*.035:0;
 const shR=qToIn(set3(hShR,Q[kShR0_],Q[kShR1_],Q[kShR2_])),shL=qToIn(set3(hShL,Q[kShL0_],Q[kShL1_],Q[kShL2_]));
 const pocket=qToIn(set3(hPk,Q[kShR0_]+.03-kick,Q[kShR1_]+.05,Q[kShR2_]+(prone?.03:aim?.025:0)));
 /* rHand: an array or null (hasR); lHand: undefined, null or an array (lMode 0, 1, 2); head: null or an array */
 let hasR=false,lMode=0,drop=.03,hasHead=false,rFree=false;
 if(aim)set3(hPR,0,-.5,-1);else set3(hPR,-.15,-.35,-1);
 set3(hPL,0,.35,-1);
 if(g.cls==='pistol'){
  if(aim){
   const h=prone?.07:.1,y=(shR[1]+shL[1])/2-.03,lat=shR[1]-y,f=Math.sqrt(Math.max(.04,(.94*most)**2-lat*lat-h*h));
   set3(hB,shR[0]+f-kick*.6,y,shR[2]+h);
   normIn(set3(hD,1,0,kick*5));
   if(!prone){set3(hHead,shR[0]+.07,y+.035,hB[2]+.035);hasHead=true;}
  }else{
   if(sprint)qToIn(set3(hB,Q[kFront_]+.06,-.22,Q[kPz_]+.1));else if(prone)qToIn(set3(hB,Q[kShR0_]+.36,-.06,Q[kShR2_]+.03));else qToIn(set3(hB,Q[kShR0_]+.27,-.07,Q[kShR2_]-.2));
   if(sprint)normIn(set3(hD,.45,0,-.9));else if(prone)normIn(set3(hD,1,0,.02));else normIn(set3(hD,.8,.05,-.6));
  }
  set3(hR,hB[0],hB[1],hB[2]-.035);hasR=true;
  if(sprint)lMode=1;else{set3(hLh,hB[0]-.015,hB[1]+.04,hB[2]-.05);lMode=2;}
  if(aim){set3(hPR,0,-.4,-1);set3(hPL,0,.4,-1);}else if(sprint){set3(hPR,-1,-.25,-.2);}else{set3(hPR,-.4,-.25,-1);set3(hPL,-.4,.25,-1);}
 }else if(g.cls==='tube'){
  normIn(set3(hD,1,0,aim||prone?-.015:sprint||kMoving&&kPace==='run'?.7:.47));
  const sh=g.sh??.3,t=-sh,a0=shR[0]-kick,a1=shR[1]+.03,a2=shR[2]+(!prone&&g.over||.1);
  set3(hB,a0+hD[0]*t,a1+hD[1]*t,a2+hD[2]*t);drop=.06;
  set3(hPR,-.1,-.3,-1);set3(hPL,0,.3,-1);
  if(!(aim||prone))lMode=1;
  else if(!prone){const te=g.eye??.45,e0=hB[0]+hD[0]*te,e1=hB[1]+hD[1]*te,e2=hB[2]+hD[2]*te;set3(hHead,e0-.1,e1+(g.side||0)+TUBE_EYE,e2+(g.sight||.05)+.02);hasHead=true;}
 }else if(g.cls==='mg'){
  if(aim||prone){set3(hB,pocket[0],pocket[1],pocket[2]);normIn(set3(hD,1,.06,prone?.01:-.01));}
  else if(sprint){qToIn(set3(hB,Q[kFront_]+.12,-.22,Q[kPz_]+.12));normIn(set3(hD,.3,.7,.64));}
  else{qToIn(set3(hB,Q[kFront_]-.03+swing,-.17,Q[kPz_]+.24));normIn(set3(hD,.97,.2,-.08));drop=.05;set3(hPR,-.3,-.3,-1);}
 }else{
  if(aim){set3(hB,pocket[0],pocket[1],pocket[2]);normIn(set3(hD,1,.07,prone?.015:-.01));}
  else if(prone){set3(hB,pocket[0],pocket[1],pocket[2]);normIn(set3(hD,1,.1,-.04));}
  else if(sprint){qToIn(set3(hB,Q[kFront_]+.13,-.21,Q[kPz_]+.12));normIn(set3(hD,.3,.72,.63));}
  else{qToIn(set3(hB,Q[kShR0_]+.05+swing-kick,Q[kShR1_]+.06,Q[kShR2_]-.05));normIn(set3(hD,.8,.14,kMoving&&kPace==='run'?-.72:-.56));}
 }
 /* Hands 6.7.2: with no act and a plain carry (low, high) handsHold can change only the butt and the bore, and does it
    here; the rest (an act, a gun hanging, on his back, put down) is handsHold itself, with the arrays it always had */
 let hd     =null;
 if(!prone&&(kHands||kHc&&kHc!=='patrol'&&kHc!=='aim')){
  if(!kHands&&kHc!=='hang'&&kHc!=='back'&&kHc!=='none'&&kHc!=='trail'&&kHc!=='port'){
   if(!(sprint||g.cls==='pistol'||g.cls==='tube')){
    if(kHc==='low'&&!aim){set3(hB,pocket[0],pocket[1],pocket[2]);normIn(set3(hD,.7,.05,-.7));}
    else if(kHc==='high'&&aim)normIn(set3(hD,1,.07,-.15));
   }
  }else{
   const kk     ={hands:kHands,shR:[Q[kShR0_],Q[kShR1_],Q[kShR2_]],shL:[Q[kShL0_],Q[kShL1_],Q[kShL2_]],pz:Q[kPz_],hc:kHc,t:Q[kT_],sw:Q[kSw_],front:Q[kFront_],gripPart:kGrip};
   const loc=(p     )=>qB?qToIn([p[0],p[1],p[2]]):p;
   const r=handsHold(g,kk,{b:[hB[0],hB[1],hB[2]],d:[hD[0],hD[1],hD[2]],rHand:hasR?[hR[0],hR[1],hR[2]]:null,
    lHand:lMode===0?undefined:lMode===1?null:[hLh[0],hLh[1],hLh[2]],drop,head:hasHead?[hHead[0],hHead[1],hHead[2]]:null,
    aim,sprint,shR:[shR[0],shR[1],shR[2]],shL:[shL[0],shL[1],shL[2]],pocket:[pocket[0],pocket[1],pocket[2]],loc,most});
   set3(hB,r.b[0],r.b[1],r.b[2]);set3(hD,r.d[0],r.d[1],r.d[2]);kGs=r.gs||1;
   if(r.rHand){set3(hR,r.rHand[0],r.rHand[1],r.rHand[2]);hasR=true;}else hasR=false;
   rFree=!!r.rFree;
   if(r.lHand===undefined)lMode=0;else if(r.lHand===null)lMode=1;else if(r.lHand){set3(hLh,r.lHand[0],r.lHand[1],r.lHand[2]);lMode=2;}else lMode=0;
   drop=r.drop;
   if(r.head){set3(hHead,r.head[0],r.head[1],r.head[2]);hasHead=true;}else hasHead=false;
   hd=r.hd;
  }
 }
 const inShoulder=inPocket(hB,pocket),turret=inShoulder&&!prone;   // (In the shoulder 7.243) as holdWeapon
 const weld=aim&&!prone&&g.cls!=='pistol'&&g.cls!=='tube'&&kHc!=='high';
 if(weld){const te=g.grip-.03,e0=hB[0]+hD[0]*te,e1=hB[1]+hD[1]*te,e2=hB[2]+hD[2]*te;set3(hHead,e0-.1,e1+.035,e2+(g.sight||.065)+.02);hasHead=true;}
 SHOULDERED.turret=turret;SHOULDERED.weld=turret&&weld&&hasHead;
 if(hasHead&&kHead&&!prone){const F       =FPJ;neckHold(qToIn(set3(hNC,F[J.chest][0],F[J.chest][1],F[J.chest][2])),qToIn(set3(hNH,F[J.head][0],F[J.head][1],F[J.head][2])),
  qToIn(set3(hNP,F[J.pelvis][0],F[J.pelvis][1],F[J.pelvis][2])),hHead,g,aim,kHc,hB,hD,hasR?hR:null,lMode===2?hLh:null);}
 const rise=Q[kRise_],sway=Q[kSway_];
 if(rise){const c=Math.cos(rise),s=Math.sin(rise),d0=hD[0]*c-hD[2]*s,d1=hD[1],d2=hD[0]*s+hD[2]*c;set3(hD,d0,d1,d2);}
 if(sway&&aim){
  const t=Q[kT_]||0,e=Q[kSeed_]||0,yw=sway*Math.sin(t*1.13+e),pt=sway*.75*Math.sin(t*1.71+e*1.37);
  const c=Math.cos(yw),s=Math.sin(yw);normIn(set3(hD,hD[0]*c-hD[1]*s,hD[0]*s+hD[1]*c,hD[2]+pt));
 }
 /* (Weight and flinch 7.126) the gun's weight in his hands, as holdWeapon turns it: about his right hand on the grip (a
    stock in his shoulder pitched about its butt, its yaw his upper body's: In the shoulder 7.243) */
 set3(hB0,hB[0],hB[1],hB[2]);set3(hD0,hD[0],hD[1],hD[2]);   // (Openings) as it lay before it swings, as holdWeapon
 if(kGunY||kGunP){
  /* (Drawn 7.135) about his fist on the drawn grip, as holdWeapon */
  const gt=swingAt(g,kHc,inShoulder),onFist=!hasR&&!rFree&&kGrip&&gt===g.grip,gY=turret?0:kGunY;
  if(onFist)gripHand(kGrip,g,hB,hD,kGH,kGs);
  const gx=hB[0]+hD[0]*gt,gy=hB[1]+hD[1]*gt,gz=hB[2]+hD[2]*gt;
  if(gY){const c=Math.cos(gY),s=-Math.sin(gY);set3(hD,hD[0]*c-hD[1]*s,hD[0]*s+hD[1]*c,hD[2]);}   // (Right-handed) as holdWeapon
  if(kGunP){const c=Math.cos(kGunP),s=Math.sin(kGunP);set3(hD,hD[0]*c-hD[2]*s,hD[1],hD[0]*s+hD[2]*c);}
  if(onFist){gripHand(kGrip,g,ZERO3,hD,kGO,kGs);set3(hB,kGH[0]-kGO[0],kGH[1]-kGO[1],kGH[2]-kGO[2]);}
  else set3(hB,gx-hD[0]*gt,gy-hD[1]*gt,gz-hD[2]*gt);
  /* (In the shoulder 7.243) his cheek on the stock: his head dips with it, as holdWeapon */
  if(turret&&weld&&hasHead&&kGunP){
   dipRound(hHead,hB,kGunP);
   if(kHead){const F       =FPJ;neckHold(qToIn(set3(hNC,F[J.chest][0],F[J.chest][1],F[J.chest][2])),qToIn(set3(hNH,F[J.head][0],F[J.head][1],F[J.head][2])),
    qToIn(set3(hNP,F[J.pelvis][0],F[J.pelvis][1],F[J.pelvis][2])),hHead,g,false,kHc,hB,hD,null,null);}
  }
 }
 const bob=Q[kBob_];
 if(bob&&!aim)hB[2]=hB[2]+bob;
 const M       =MPJ;
 set3(M[J.butt],hB[0],hB[1],hB[2]);set3(M[J.muzzle],hB[0]+hD[0]*g.len,hB[1]+hD[1]*g.len,hB[2]+hD[2]*g.len);
 if(hd&&hd.wellL){
  const L=hd.wellL((t     )=>[hB[0]+hD[0]*t,hB[1]+hD[1]*t,hB[2]+hD[2]*t-drop]);
  if(L===undefined)lMode=0;else if(L===null)lMode=1;else if(L){set3(hLh,L[0],L[1],L[2]);lMode=2;}else lMode=0;
 }
 /* Working parts 7.7.1: an action being worked, as holdWeapon has it */
 let worked=0;
 if(kWork&&!kHands&&g.cls!=='pistol'&&g.cls!=='tube'){
  if(kWork.hand>0&&!hasR&&!rFree){
   const t=kWork.at-kWork.back,p=workHand(kWork,set3(hWk,hB[0]+hD[0]*t,hB[1]+hD[1]*t,hB[2]+hD[2]*t-drop),hD,hWo),gt=g.grip,w=kWork.hand;
   const q0=hB[0]+hD[0]*gt,q1=hB[1]+hD[1]*gt,q2=hB[2]+hD[2]*gt-drop;
   set3(hR,q0+(p[0]-q0)*w,q1+(p[1]-q1)*w,q2+(p[2]-q2)*w);hasR=true;
  }
  if(kWork.fore>0)worked=kWork.fore;
 }
 /* the right arm, to his hand or to the grip */
 set3(qS,shR[0],shR[1],shR[2]);
 if(rFree)freeHand(1,shR,most,swing,kArms,qH,qPo);   // (Even keel 7.397) free, as holdWeapon
 else{
  if(hasR)set3(qH,hR[0],hR[1],hR[2]);else if(kGrip)gripHand(kGrip,g,hB,hD,qH,kGs);else{const t=g.grip;set3(qH,hB[0]+hD[0]*t,hB[1]+hD[1]*t,hB[2]+hD[2]*t-drop);}
  set3(qPo,hPR[0],hPR[1],hPR[2]);
 }
 qSolve2(true);
 set3(M[J.rEl],qE[0],qE[1],qE[2]);set3(M[J.rHa],qT[0],qT[1],qT[2]);
 /* the left: hanging, on his hand's place, or as far along the weapon as he reaches (within) */
 let gh=false;
 if(lMode===1)freeHand(0,shL,most,swing,kArms,qH,qPo);
 else{
  /* (Openings) his shoulder with it, by the gun as it lay before it swung (holdWeapon) */
  const site=gunnerSite(prone,aim,kHc);
  if(lMode===2)set3(qH,hLh[0],hLh[1],hLh[2]);
  else if(!sprint&&kHc!=='port'&&!worked&&gunnerHand(g,hB0,hD0,site,qH))gh=true;   // (Gunners 7.131) a gunner's own hold
  else set3(qH,hB0[0]+hD0[0]*g.fore,hB0[1]+hD0[1]*g.fore,hB0[2]+hD0[2]*g.fore-drop);
  if(shoulderTo(shL,qH[0],qH[1],qH[2],most)){set3(M[J.lSh],shL[0],shL[1],shL[2]);qShM=true;}
  if(gh)gunnerHand(g,hB,hD,site,qH);
  else if(lMode!==2){
   const t=along(set3(hWk,hB[0],hB[1],hB[2]-drop),set3(hWo,hB[0]+hD[0],hB[1]+hD[1],hB[2]+hD[2]-drop),shL,g.fore,Math.min(g.fore,g.grip+.12),most)-worked;
   set3(qH,hB[0]+hD[0]*t,hB[1]+hD[1]*t,hB[2]+hD[2]*t-drop);
  }
  if(gh)set3(qPo,GH_POLE[0],GH_POLE[1],GH_POLE[2]);else set3(qPo,hPL[0],hPL[1],hPL[2]);
 }
 set3(qS,shL[0],shL[1],shL[2]);
 qSolve2(true);
 set3(M[J.lEl],qE[0],qE[1],qE[2]);set3(M[J.lHa],qT[0],qT[1],qT[2]);
 if(hasHead&&kHead){const F       =FPJ,h=HEADW<1?lerp(qToIn(set3(hNH,F[J.head][0],F[J.head][1],F[J.head][2])),hHead,HEADW):hHead;set3(M[J.head],h[0],h[1],h[2]);qHeadM=true;}
}
/* ---- the dead that walk --------------------------------------------------------------------------

   Not a soldier with his rifle taken away. The same seventeen joints (so the instant one goes down the
   ragdoll takes over from exactly where he was), posed the way the infected move, and differently for
   each kind the horde brings:

     walker    the shamble: bent forward from the hips, head hanging and lolling, one leg dragged — the
               foot scuffs through its stride instead of lifting — and a sway from side to side. The arms
               reach for whatever it is after, or hang and swing, which is a matter of the individual.
     runner    leaning hard into it, long strides, arms thrown forward and back.
     brute     big, broad and slow, arms hanging low and heavy.
     bloater   swollen, a waddle from foot to foot, arms held out from the body.
     screamer  a walker until it screams: then the head goes back and the arms go out.
     crawler   on its belly, pulling itself along with its arms, the legs trailing.

   Reaching for a man, the arms come up and forward and claw; hit hard enough to check it, it rocks back.
   `s`: {x,y,g,facing,type,phase,moving,strideScale,attack,stagger,scream,seed,time,headYaw}. Every
   number in [0,1] is eased by the renderer; the variety is from `seed`, the same every frame. */
/* Its gait's cadence by kind (radians of phase a second): the page's drawing (gl-world.ts glZombie) and the battle's own
   picture of it (flesh-men.ts zombieAt, where a body or a fight begins from what was drawn) read this one table. */
const ZRATE     ={walker:4.4,runner:9.5,brute:3.8,crawler:3.2,screamer:4.8,bloater:3.6};
function zombiePose(out     ,s     ){
 const f=s.facing||0,Fx=Math.cos(f),Fy=Math.sin(f),Lx=Fy,Ly=-Fx;   // (Right-handed) his left, as livingPoseTrunk
 const x=s.x,y=s.y,g=s.g||0;
 /* Bodies (physique.js): the body it kept, taller or shorter, broader or narrower, as a man's figure is. */
 const B=s.build,hs=B&&B.h||1,ws=B&&B.w||1;
 const P=B?(i     ,fw     ,lf     ,z     )=>{out[i*3]=x+(Fx*fw+Lx*lf*ws)*hs;out[i*3+1]=y+(Fy*fw+Ly*lf*ws)*hs;out[i*3+2]=g+z*hs;}
  :(i     ,fw     ,lf     ,z     )=>{out[i*3]=x+Fx*fw+Lx*lf;out[i*3+1]=y+Fy*fw+Ly*lf;out[i*3+2]=g+z;};
 const type=s.type||'walker',r=rng((s.seed>>>0)||1);
 const va=r(),vb=r(),vc=r(),vd=r();
 const ph=s.phase||0,sw=Math.sin(ph),cw=Math.cos(ph);
 const ss=s.moving?Math.max(0,Math.min(1,s.strideScale??1)):0;
 const attack=Math.max(0,Math.min(1,s.attack||0)),stagger=Math.max(0,Math.min(1,s.stagger||0));
 const scream=type==='screamer'?Math.max(0,Math.min(1,s.scream||0)):0;
 const t=s.time||0;
 if(type==='crawler'){
  /* On its belly, the arms reaching and pulling in turn, the legs dragged behind. */
  const pull=ss?Math.sin(ph*.7):Math.sin(t*1.3+va*6)*.2;
  P(J.pelvis,-.14,0,.15);P(J.chest,.3,Math.sin(ph*.35)*.05*ss,.22);P(J.head,.56,(vb-.5)*.1,.32+attack*.12);
  P(J.lSh,.28,.19,.21);P(J.rSh,.28,-.19,.21);P(J.lHi,-.16,.1,.14);P(J.rHi,-.16,-.1,.14);
  P(J.lKn,-.58,.2,.08);P(J.rKn,-.57,-.17,.08);P(J.lFo,-1.0,.25,.06);P(J.rFo,-.99,-.2,.06);
  reach(P,J.lEl,J.lHa,[.28,.19,.21],[.62+pull*.2+attack*.1,.24,.05+attack*.2],[0,1,.3]);
  reach(P,J.rEl,J.rHa,[.28,-.19,.21],[.62-pull*.2+attack*.1,-.24,.05+attack*.2],[0,-1,.3]);
  P(J.butt,.6,-.24,.05);P(J.muzzle,.6,-.24,.02);
  return out;
 }
 const big=type==='brute'?1.2:type==='bloater'?1.06:1;
 const drag=vb<.5?0:1;                                   // which leg it drags
 const reachy=type==='walker'||type==='screamer'?va<.55:type==='bloater'?.0:type==='runner'?.0:.0;
 /* The trunk: bent forward from the hips, rocking from foot to foot. */
 let lean=(type==='runner'?.42:type==='brute'?.24:type==='bloater'?.1:.3)+(vc-.5)*.08;
 lean+=attack*.15-stagger*.35*(s.staggerSign??1)-scream*.3;
 const sway=(type==='bloater'?.09:.05)*(ss?Math.sin(ph):Math.sin(t*.9+vd*6)*.4)+(vd-.5)*.04;
 const pz=(.92-(ss?Math.abs(sw)*.03:0))*big;
 P(J.pelvis,0,sway*.4,pz);
 const cz=pz+.46*big*Math.cos(lean),cf=.46*big*Math.sin(lean);
 P(J.chest,cf,sway,cz);
 /* The head hangs forward and lolls; a screamer throws it back. */
 const loll=(va-.5)*.14+Math.sin(t*.7+vc*9)*.03;
 const hb=.21*big;
 P(J.head,cf+hb*Math.sin(lean+.35-scream*.9)+.02,sway+loll,cz+hb*Math.cos(lean+.35-scream*.9)-.02);
 const shw=(type==='brute'?.25:type==='bloater'?.22:.18)*big;
 const shL=[cf-.01,shw+sway,cz-.05*big],shR=[cf-.01,-shw+sway,cz-.05*big];
 P(J.lSh,shL[0],shL[1],shL[2]);P(J.rSh,shR[0],shR[1],shR[2]);
 P(J.lHi,0,.1*big,pz-.04);P(J.rHi,0,-.1*big,pz-.04);
 /* The legs. A shamble is short strides with one foot scuffing along the ground; a runner's are long. */
 const stride=(type==='runner'?.56:type==='brute'?.3:type==='bloater'?.24:.26)*ss*big;
 for(let k=0;k<2;k++){
  const side=k?-1:1,kn=k?J.rKn:J.lKn,ft=k?J.rFo:J.lFo,s2=k?-sw:sw,c2=k?-cw:cw;
  const lm=s.limp,limpLeg=lm&&(k?lm.rLeg:lm.lLeg);
  const dragged=limpLeg||!lm&&type!=='runner'&&k===drag;
  const wide=type==='bloater'?.17:.12;
  const foot=s2*stride*(dragged?.55:1);
  const lift=ss?Math.max(0,c2)*(type==='runner'?.24:.09)*(dragged?.12:1)*ss:0;
  P(kn,foot*.55+(lift>0?lift*.9:.02)+.03,side*wide,.49*big+lift*.55);
  P(ft,foot-(dragged?.06:0),side*(wide+(dragged?.04:.01)),.05+lift*.45);
 }
 /* The arms. */
 const claw=Math.sin(t*9+va*7);
 const armSwing=ss?sw:Math.sin(t*1.1+vd*5)*.25;
 const hand=(sh     ,side     )=>{
  if(s.limp&&(side>0?s.limp.lArm:s.limp.rArm))return[sh[0]+.03,sh[1]+side*.04,sh[2]-.6*big];   // broken: it hangs
  const up=attack>0||reachy||scream>0||type==='bloater';
  if(scream>0)return[sh[0]+.1,sh[1]+side*.45,sh[2]+.25];
  if(attack>0||reachy){
   const out=.48+attack*.12+(attack?claw*side*.08:Math.sin(t*1.7+side)*.03);
   return[sh[0]+out,sh[1]-side*(.06-attack*.02),sh[2]-.04+attack*.08+(attack?claw*.05:0)];
  }
  if(type==='runner')return[sh[0]+armSwing*side*.36,sh[1]+side*.06,sh[2]-.34+Math.max(0,armSwing*side)*.2];
  if(type==='bloater')return[sh[0]+.12,sh[1]+side*.34,sh[2]-.36];
  void up;
  return[sh[0]+armSwing*side*.14+.04,sh[1]+side*.04,sh[2]-.54*big];
 };
 reach(P,J.lEl,J.lHa,shL,hand(shL,1),[-.2,.8,-.4]);
 reach(P,J.rEl,J.rHa,shR,hand(shR,-1),[-.2,-.8,-.4]);
 /* No weapon: the two weapon joints ride in the right hand, where nothing is drawn. */
 const hx=out[J.rHa*3],hy=out[J.rHa*3+1],hz=out[J.rHa*3+2];
 out[J.butt*3]=hx;out[J.butt*3+1]=hy;out[J.butt*3+2]=hz;
 out[J.muzzle*3]=hx;out[J.muzzle*3+1]=hy;out[J.muzzle*3+2]=hz-.2;
 /* The head turns towards what it is after, as far as a neck goes. */
 if(s.headYaw!=null){
  const d=Math.max(-1.2,Math.min(1.2,wrapA(s.headYaw-f)));
  if(Math.abs(d)>.02)turnJoints(out,[J.head],out[J.chest*3],out[J.chest*3+1],d);
 }
 return out;
}

/* The rifle on its sling, across the back, for a man whose hands are full. */
function sling(P     ,cz     ,len     ){
 P(J.butt,-.16,.14,cz+.05);P(J.muzzle,-.2,-.12,cz+.05-len*.9);
}
/* The arms of a man whose hands are on somebody else. Legs and trunk are the ordinary walk;
   only the arms and the weapon change. Where the hands are is what the casualty is held by —
   the renderer pins the casualty's body to these points, so the two can never disagree. */
function carryArms(P     ,kind     ,pz     ,cz     ,len     ){
 if(kind==='fireman'){
  /* Casualty across the shoulders: the right arm round his legs in front of the shoulder, the
     left hand keeping the rifle, muzzle down. */
  P(J.rEl,.14,-.34,cz-.12);P(J.rHa,.3,-.18,cz+.02);
  P(J.lEl,.14,.3,pz+.3);P(J.lHa,.3,.14,pz+.14);
  P(J.butt,.18,.14,pz+.2);P(J.muzzle,.42,.12,pz+.2-len*.8);
 }else if(kind==='pairFront'){
  /* Front of a two-man carry: between the casualty's legs with a knee under each arm, hands
     behind at the hip. */
  P(J.lEl,-.08,.3,pz+.12);P(J.rEl,-.08,-.3,pz+.12);
  P(J.lHa,-.24,.22,pz-.08);P(J.rHa,-.24,-.22,pz-.08);
  sling(P,cz,len);
 }else if(kind==='pairRear'){
  /* Rear: arms under the casualty's armpits from behind, hands clasped across his chest. */
  P(J.lEl,.2,.3,cz-.3);P(J.rEl,.2,-.3,cz-.3);
  P(J.lHa,.42,.2,pz+.12);P(J.rHa,.42,-.2,pz+.12);
  sling(P,cz,len);
 }else if(kind==='support'){
  /* An arm round the waist of the man on his left, the rifle in the other hand. */
  P(J.lEl,.02,.36,pz+.22);P(J.lHa,.02,.72,pz+.06);
  P(J.rEl,.04,-.28,pz+.24);P(J.rHa,.22,-.16,pz+.08);
  P(J.butt,.08,-.16,pz+.06);P(J.muzzle,.08+len*.97,.03,pz+.33);
 }else if(kind==='supported'){
  /* The man being walked out: his right arm over the shoulders of the man on his right, the
     left hanging, the rifle slung. */
  P(J.rEl,.02,-.4,cz+.02);P(J.rHa,.02,-.78,cz+.02);
  P(J.lEl,.02,.26,pz+.3);P(J.lHa,.06,.24,pz+.02);
  sling(P,cz,len);
 }else{
  // Anything else on his feet: the low ready.
  P(J.rHa,.22,-.16,pz+.08);P(J.lHa,.46,.03,pz+.2);
  P(J.rEl,.02,-.28,pz+.24);P(J.lEl,.3,.22,pz+.3);
  P(J.butt,.08,-.16,pz+.06);P(J.muzzle,.08+len*.97,.03,pz+.33);
 }
}

/* ---- presentation randomness ------------------------------------------------------------------ */
function rng(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
/* (Over the top 7.394) A man's build as he is drawn: his name's own stature, girth, lean, stride, stance and the rest,
   with his body record's stature, girth and limbs over them where the battle has one for him (bb: muzzles.ts poseBuild,
   null for a standard man or with the body model off). The page draws him with it (gl-world.ts buildOf) and the battle
   holds his body to a crossing posed with it (flesh-men.ts crossInto), so the pose his body is held to is the pose he is
   drawn in: before, the battle posed a standard man as the standard and the page as his name has him, up to 5% taller
   or shorter. */
function manBuild(u     ,bb     ){
 const name=u.person&&u.person.name?u.person.name:'#'+u.id;
 let h=2166136261;for(let i=0;i<name.length;i++){h^=name.charCodeAt(i);h=Math.imul(h,16777619);}
 const r=rng((h^0x5bd1e995)>>>0);
 const b     ={h:.95+r()*.1,w:.92+r()*.16,lean:-.015+r()*.055,stride:.93+r()*.14,stance:.85+r()*.35,feet:(r()-.5)*.18,
  rate:1.35+r()*.5,seed:r()*100,steady:.7+r()*.6,quick:.8+r()*.45,tone:.92+r()*.16,tone2:.92+r()*.16,
  pads:r()<.7,gloves:r()<.8,rolled:r()<.1};
 if(bb){b.h=bb.h;b.w=bb.w;b.leg=bb.leg;b.arm=bb.arm;b.stride=1;}
 return b;
}

/* ---- over, through and under (traverse.js) -------------------------------------------------------------------------

   A man crossing something the battle has him crossing (a sill, a wall, a car, a hedge, a gap) is posed for it, from
   where he is in the crossing (`p`, 0..1) and what he is crossing: its top, its depth and the room above it. Vaulting:
   up to it, hands on the top, the hips over it and the legs tucked through, down the far side into a crouch. Through a
   window: hands on the sill, a knee up, folded through under the head, sat on the sill with the legs out, down. Over a
   high wall: hands up on the top, pulled up with the feet on the face, a knee over, crouched on the top, lowered and
   dropped. Crawling under, pushing through a hedge and stepping over are his ordinary crawl and walk. The rifle is on
   its sling across his back (his hands are on the obstacle). Everything is in the crossing's own frame: `a` along the
   line he crosses on (0 the middle of the obstacle, -D/2 its near face), `l` to his left, `z` above the ground.
   `s`: {x, y, g, dir, cx, cy, kind, p, top, open, depth, build, weapon, weaponId, phase}. Presentation only. */
const TKEYS     ={
 vault:[
  [0,(H     ,an     ,af     ,h     )=>({pe:[an-.55,0,.95*h],ch:[an-.5,0,1.42*h],hd:[an-.45,0,1.64*h],lh:[an-.3,.22,1.0*h],rh:[an-.3,-.22,1.0*h],lf:[an-.55,.13,.05],rf:[an-.55,-.13,.05]})],
  [.3,(H     ,an     ,af     ,h     )=>({pe:[an-.4,0,.78*h],ch:[an-.12,0,Math.max(1.15*h,H+.25)],hd:[an+.02,0,Math.max(1.33*h,H+.45)],lh:[an+.06,.22,H],rh:[an+.06,-.22,H],lf:[an-.45,.13,.05],rf:[an-.42,-.13,.05]})],
  [.52,(H     ,an     ,af     ,h     )=>({pe:[0,.05,H+.28],ch:[.28,0,H+.62],hd:[.45,0,H+.8],lh:[-.02,.24,H],rh:[.32,-.26,H+.25],lf:[-.12,.18,H+.18],rf:[-.08,-.1,H+.22]})],
  [.62,(H     ,an     ,af     ,h     )=>({pe:[af*.5,0,H+.18],ch:[af*.5+.25,0,H+.55],hd:[af*.5+.4,0,H+.72],lh:[af-.05,.24,H],rh:[af+.2,-.26,H+.1],lf:[af+.14,.14,H-.05],rf:[af+.18,-.12,H-.02]})],
  [.75,(H     ,an     ,af     ,h     )=>({pe:[af+.35,0,.72*h],ch:[af+.55,0,1.12*h],hd:[af+.66,0,1.32*h],lh:[af+.62,.22,.8*h],rh:[af+.62,-.22,.8*h],lf:[af+.35,.13,.05],rf:[af+.42,-.13,.05]})],
  [1,(H     ,an     ,af     ,h     )=>({pe:[af+.55,0,.95*h],ch:[af+.6,0,1.42*h],hd:[af+.65,0,1.64*h],lh:[af+.8,.22,1.0*h],rh:[af+.8,-.22,1.0*h],lf:[af+.55,.13,.05],rf:[af+.55,-.13,.05]})]],
 window:[
  [0,(H     ,an     ,af     ,h     ,top     )=>({pe:[an-.5,0,.95*h],ch:[an-.45,0,1.42*h],hd:[an-.4,0,1.64*h],lh:[an-.05,.25,H+.15],rh:[an-.05,-.25,H+.15],lf:[an-.5,.13,.05],rf:[an-.5,-.13,.05]})],
  [.22,(H     ,an     ,af     ,h     ,top     )=>({pe:[an-.3,0,.95*h+.08],ch:[an-.08,0,Math.min(top-.35,1.35*h)],hd:[an+.04,0,Math.min(top-.15,1.55*h)],lh:[an+.05,.27,H],rh:[an+.05,-.27,H],lf:[an-.35,.13,.05],rf:[an+.02,-.11,H+.02]})],
  [.45,(H     ,an     ,af     ,h     ,top     )=>({pe:[0,0,H+.3],ch:[.25,0,Math.min(top-.25,H+.75)],hd:[.42,0,Math.min(top-.1,H+.92)],lh:[af+.08,.27,H],rh:[af+.08,-.27,H],lf:[-.42,.13,H+.04],rf:[-.38,-.12,H+.04]})],
  [.56,(H     ,an     ,af     ,h     ,top     )=>({pe:[.02,0,H+.2],ch:[.12,0,Math.min(top-.25,H+.68)],hd:[.24,0,Math.min(top-.08,H+.86)],lh:[af*.5,.27,H],rh:[af*.5,-.27,H],lf:[.05,.14,H+.14],rf:[.08,-.13,H+.12]})],
  /* (6.3.3 merge) Sat on a deep sill (a brick wall's half metre) he shuffles out towards its far edge before his legs go
     down, so his thighs come over the edge, not through the wall's face (seen on the town fight's 0.5 m sills). */
  [.68,(H     ,an     ,af     ,h     ,top     ,s=Math.max(0,af-.17))=>({pe:[.04+s,0,H+.12],ch:[s,0,Math.min(top-.25,H+.6)],hd:[.06+s,0,Math.min(top-.08,H+.8)],lh:[0,.27,H],rh:[0,-.27,H],lf:[af+.45,.13,Math.max(.05,H-.42)],rf:[af+.45,-.13,Math.max(.05,H-.42)]})],
  [.84,(H     ,an     ,af     ,h     )=>({pe:[af+.38,0,.7*h],ch:[af+.58,0,1.1*h],hd:[af+.68,0,1.3*h],lh:[af+.6,.22,.75*h],rh:[af+.6,-.22,.75*h],lf:[af+.38,.13,.05],rf:[af+.46,-.13,.05]})],
  [1,(H     ,an     ,af     ,h     )=>({pe:[af+.55,0,.95*h],ch:[af+.6,0,1.42*h],hd:[af+.65,0,1.64*h],lh:[af+.8,.22,1.0*h],rh:[af+.8,-.22,1.0*h],lf:[af+.55,.13,.05],rf:[af+.55,-.13,.05]})]],
 mantle:[
  [0,(H     ,an     ,af     ,h     )=>({pe:[an-.4,0,.95*h],ch:[an-.36,0,1.42*h],hd:[an-.3,0,1.64*h],lh:[an-.05,.25,Math.min(H+.02,2.25*h)],rh:[an-.05,-.25,Math.min(H+.02,2.25*h)],lf:[an-.4,.13,.05],rf:[an-.4,-.13,.05]})],
  [.25,(H     ,an     ,af     ,h     )=>({pe:[an-.26,0,Math.max(.95*h,H-1)],ch:[an-.18,0,Math.max(1.42*h,H-.45)],hd:[an-.1,0,Math.max(1.64*h,H-.2)],lh:[an+.08,.25,H],rh:[an+.08,-.25,H],lf:[an-.14,.13,Math.max(.05,H-1.75)],rf:[an-.14,-.13,Math.max(.05,H-1.55)]})],
  [.45,(H     ,an     ,af     ,h     )=>({pe:[an-.15,0,H-.35],ch:[an+.2,0,H+.25],hd:[an+.38,0,H+.42],lh:[an+.12,.25,H],rh:[an+.12,-.25,H],lf:[an-.2,.13,Math.max(.05,H-1.2)],rf:[an-.04,-.12,H+.04]})],
  [.62,(H     ,an     ,af     ,h     )=>({pe:[0,0,H+.45],ch:[.15,0,H+.86],hd:[.26,0,H+1.02],lh:[.26,.25,H],rh:[.26,-.25,H],lf:[-.05,.13,H+.03],rf:[-.02,-.13,H+.03]})],
  [.7,(H     ,an     ,af     ,h     )=>({pe:[af*.3,0,H+.22],ch:[af*.3-.05,0,H+.6],hd:[af*.3+.05,0,H+.78],lh:[af-.05,.25,H],rh:[af-.05,-.25,H],lf:[af+.12,.13,H-.08],rf:[af+.14,-.13,H-.12]})],
  [.8,(H     ,an     ,af     ,h     )=>({pe:[af+.28,0,Math.max(.72*h,H-.65)],ch:[af+.22,0,Math.max(1.12*h,H-.12)],hd:[af+.32,0,Math.max(1.32*h,H+.08)],lh:[af-.06,.25,H],rh:[af-.06,-.25,H],lf:[af+.3,.13,Math.max(.05,H-1.45)],rf:[af+.3,-.13,Math.max(.05,H-1.45)]})],
  [.9,(H     ,an     ,af     ,h     )=>({pe:[af+.38,0,.7*h],ch:[af+.58,0,1.1*h],hd:[af+.68,0,1.3*h],lh:[af+.6,.22,.75*h],rh:[af+.6,-.22,.75*h],lf:[af+.38,.13,.05],rf:[af+.46,-.13,.05]})],
  [1,(H     ,an     ,af     ,h     )=>({pe:[af+.55,0,.95*h],ch:[af+.6,0,1.42*h],hd:[af+.65,0,1.64*h],lh:[af+.8,.22,1.0*h],rh:[af+.8,-.22,1.0*h],lf:[af+.55,.13,.05],rf:[af+.55,-.13,.05]})]]
};
const TPOSE_KEYS=['pe','ch','hd','lh','rh','lf','rf'];
/* (Over the top 7.393) Over it as a recorded man goes over it (vault.ts): the crossing's fitted pose, his knees bent
   for his own legs the way the recorded man's bend, his arms his own lengths; his weapon in his hands as the game
   carries it on his trunk (striding, jumping or stepping over something low), or on its sling across his back with his
   hands the recorded man's until they go on the top (a vault, a window). s as traversePose's, with s.vault the
   crossing's record (traverse.ts tv.vault) and pl its fit. */
const VPOSE=new Float32Array(45),VAUX     ={wl:0,wr:0,plant:null},VCARRY=new Float32Array(JOINTS*3),VCA     ={},VTA=new Float64Array(9),VTB=new Float64Array(9);
/* his trunk's axes from a pose: across his shoulders (to his right), up from his pelvis to his chest, forward */
function trunkAxes(P     ,o     ){
 let ux=P[J.chest*3]-P[J.pelvis*3],uy=P[J.chest*3+1]-P[J.pelvis*3+1],uz=P[J.chest*3+2]-P[J.pelvis*3+2];let l=Math.hypot(ux,uy,uz)||1;ux/=l;uy/=l;uz/=l;
 let ax=P[J.rSh*3]-P[J.lSh*3],ay=P[J.rSh*3+1]-P[J.lSh*3+1],az=P[J.rSh*3+2]-P[J.lSh*3+2];const t=ax*ux+ay*uy+az*uz;ax-=ux*t;ay-=uy*t;az-=uz*t;l=Math.hypot(ax,ay,az)||1;ax/=l;ay/=l;az/=l;
 o[0]=ax;o[1]=ay;o[2]=az;o[3]=ux;o[4]=uy;o[5]=uz;o[6]=ay*uz-az*uy;o[7]=az*ux-ax*uz;o[8]=ax*uy-ay*ux;
}
function vaultPose(out     ,s     ,pl     ){
 const V=(root       ).CinderVault,B=s.build,h=B&&B.h||1;
 V.sample(pl,Math.max(0,Math.min(1,s.p||0))*pl.T,VPOSE,VAUX);
 const P=VPOSE,g=(j        )=>[P[j*3],P[j*3+1],P[j*3+2]];
 const pe=g(J.pelvis),ch=g(J.chest),hd=g(J.head),shL=g(J.lSh),shR=g(J.rSh),hiL=g(J.lHi),hiR=g(J.rHi);
 const mid=(a     ,b     ,c     )=>[c[0]-(a[0]+b[0])/2,c[1]-(a[1]+b[1])/2,c[2]-(a[2]+b[2])/2];
 const lk=B&&B.leg||1,th=LEG.thigh*h*lk,sk=LEG.shin*h*lk;
 const [kL,fL]=solve2(hiL,g(J.lFo),mid(hiL,g(J.lFo),g(J.lKn)),th,sk),[kR,fR]=solve2(hiR,g(J.rFo),mid(hiR,g(J.rFo),g(J.rKn)),th,sk);
 /* between the fit's frames as on them, no knee in what he crosses (vault.ts keepKnee, which since 7.394 moves it
    smoothly as it goes over: what it leaves in the corner his solid body keeps out, flesh-men.ts crossing) */
 if(V.kneeOut){V.kneeOut(pl,hiL,kL,fL,!VAUX.onL,th,sk);V.kneeOut(pl,hiR,kR,fR,!VAUX.onR,th,sk);}
 const ua=B&&B.arm?B.arm[0]:ARM.upper*h,fa=B&&B.arm?B.arm[1]:ARM.fore*h;
 let eL,hL,eR,hR,bu,mu;
 if(pl.carry){
  /* the game's carry, standing, laid on his trunk as it is now: hands, elbows and weapon go with his chest */
  VCA.x=0;VCA.y=0;VCA.g=0;VCA.facing=0;VCA.posture='stand';VCA.moving=false;VCA.pace='walk';VCA.phase=s.phase||0;VCA.strideScale=1;VCA.weapon=s.weapon;VCA.weaponId=s.weaponId;VCA.build=B;
  livingPose(VCARRY,VCA);trunkAxes(VCARRY,VTA);trunkAxes(P,VTB);
  const A=VTA,Bx=VTB,c0=[VCARRY[J.chest*3],VCARRY[J.chest*3+1],VCARRY[J.chest*3+2]];
  const to=(j        )=>{const v0=VCARRY[j*3]-c0[0],v1=VCARRY[j*3+1]-c0[1],v2=VCARRY[j*3+2]-c0[2],p=v0*A[0]+v1*A[1]+v2*A[2],q=v0*A[3]+v1*A[4]+v2*A[5],r=v0*A[6]+v1*A[7]+v2*A[8];
   return[ch[0]+Bx[0]*p+Bx[3]*q+Bx[6]*r,ch[1]+Bx[1]*p+Bx[4]*q+Bx[7]*r,ch[2]+Bx[2]*p+Bx[5]*q+Bx[8]*r];};
  bu=to(J.butt);mu=to(J.muzzle);
  [eL,hL]=solve2(shL,to(J.lHa),mid(shL,to(J.lHa),to(J.lEl)),ua,fa);[eR,hR]=solve2(shR,to(J.rHa),mid(shR,to(J.rHa),to(J.rEl)),ua,fa);
 }else{
  /* the recorded man's hands, and on the top while they are (vault.ts HIS HANDS) */
  let hl=g(J.lHa),hr=g(J.rHa);const pt=VAUX.plant,mix=(a     ,b     ,w        )=>[a[0]+(b[0]-a[0])*w,a[1]+(b[1]-a[1])*w,a[2]+(b[2]-a[2])*w];
  if(pt){if(VAUX.wl>0)hl=mix(hl,[pt.a,-pt.y,pt.z],VAUX.wl);if(VAUX.wr>0)hr=mix(hr,[pt.a,pt.y,pt.z],VAUX.wr);}
  [eL,hL]=solve2(shL,hl,mid(shL,hl,g(J.lEl)),ua,fa);[eR,hR]=solve2(shR,hr,mid(shR,hr,g(J.rEl)),ua,fa);
  /* the weapon slung across his back, hanging from behind the shoulders (as the hand-made poses have it) */
  const len=gunOf(s.weapon,s.weaponId).len,back=[ch[0]-pe[0],ch[2]-pe[2]],bl=Math.hypot(back[0],back[1])||1,bx=-back[1]/bl,bz=back[0]/bl;
  bu=[ch[0]+bx*.16,-.14,ch[2]+.05+bz*.16];
  mu=[ch[0]+bx*.2-(back[0]/bl)*len*.9,.12,ch[2]+.05+bz*.2-(back[1]/bl)*len*.9];
 }
 /* his frame to the world: x along his line from the obstacle's middle, y to his right (traversePose's L is his left) */
 const F=[Math.cos(s.dir),Math.sin(s.dir)],Rt=[-F[1],F[0]],cx=s.cx,cy=s.cy,gz=s.g||0;
 const put=(j     ,v     )=>{out[j*3]=cx+F[0]*v[0]+Rt[0]*v[1];out[j*3+1]=cy+F[1]*v[0]+Rt[1]*v[1];out[j*3+2]=gz+v[2];};
 put(J.pelvis,pe);put(J.chest,ch);put(J.head,hd);put(J.lSh,shL);put(J.rSh,shR);
 put(J.lEl,eL);put(J.lHa,hL);put(J.rEl,eR);put(J.rHa,hR);
 put(J.lHi,hiL);put(J.rHi,hiR);put(J.lKn,kL);put(J.lFo,fL);put(J.rKn,kR);put(J.rFo,fR);
 put(J.butt,bu);put(J.muzzle,mu);
 return out;
}
function traversePose(out     ,s     ){
 const kind=s.kind;
 /* (Over the top 7.393) a crossing fitted from a recorded one */
 const pl=s.vault&&(root       ).CinderVault?(root       ).CinderVault.planFor(s.vault):null;
 if(pl)return vaultPose(out,s,pl);
 if(!TKEYS[kind]){
  /* Under it on his belly, through a hedge bent low, over a log in his stride: his own crawl and walk. */
  return livingPose(out,{x:s.x,y:s.y,g:s.g,facing:s.dir,posture:kind==='under'?'prone':kind==='push'?'crouch':'stand',
   moving:true,pace:'slow',phase:s.phase||0,strideScale:1,weapon:s.weapon,weaponId:s.weaponId,build:s.build});
 }
 const B=s.build,h=B&&B.h||1,ws=B&&B.w||1;
 const H=s.top,Dp=Math.max(.15,s.depth||.3),an=-Dp/2,af=Dp/2,top=s.open>0&&s.open<6?H+s.open:H+3;
 const K=TKEYS[kind],p=Math.max(0,Math.min(1,s.p||0));
 let i=0;while(i<K.length-2&&p>K[i+1][0])i++;
 const t0=(p-K[i][0])/Math.max(1e-6,K[i+1][0]-K[i][0]),t=Math.max(0,Math.min(1,t0)),e=t*t*(3-2*t);
 const A=K[i][1](H,an,af,h,top),Bk=K[i+1][1](H,an,af,h,top),M     ={};
 for(const k of TPOSE_KEYS){const a=A[k],b=Bk[k];M[k]=[a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e,a[2]+(b[2]-a[2])*e];}
 /* The rest from those: shoulders and hips across him, elbows and knees solved for limbs of his length. */
 const ch=M.ch,pe=M.pe,shL=[ch[0]-.01,.19*ws,ch[2]-.03],shR=[ch[0]-.01,-.19*ws,ch[2]-.03];
 const hiL=[pe[0],.1*ws,pe[2]-.04],hiR=[pe[0],-.1*ws,pe[2]-.04];
 /* (6.3.3 merge) His arms are his own, as holdWeapon has them (B.arm, from S.bodyOf), so they are not a different
    length on the wall from what they were a step before it; else the standard man's, scaled with him. */
 const ua=B&&B.arm?B.arm[0]:ARM.upper*h,fa=B&&B.arm?B.arm[1]:ARM.fore*h,th=LEG.thigh*h*(B&&B.leg||1),sh=LEG.shin*h*(B&&B.leg||1);
 const [eL,hL]=solve2(shL,M.lh,[-.3,1,-1],ua,fa),[eR,hR]=solve2(shR,M.rh,[-.3,-1,-1],ua,fa);
 const [kL,fL]=solve2(hiL,M.lf,[1,.15,.2],th,sh),[kR,fR]=solve2(hiR,M.rf,[1,-.15,.2],th,sh);
 const F=[Math.cos(s.dir),Math.sin(s.dir)],L=[F[1],-F[0]],cx=s.cx,cy=s.cy,g=s.g||0;   // (Right-handed) his left
 const put=(j     ,v     )=>{out[j*3]=cx+F[0]*v[0]+L[0]*v[1];out[j*3+1]=cy+F[1]*v[0]+L[1]*v[1];out[j*3+2]=g+v[2];};
 put(J.pelvis,pe);put(J.chest,ch);put(J.head,M.hd);put(J.lSh,shL);put(J.rSh,shR);
 put(J.lEl,eL);put(J.lHa,hL);put(J.rEl,eR);put(J.rHa,hR);
 put(J.lHi,hiL);put(J.rHi,hiR);put(J.lKn,kL);put(J.lFo,fL);put(J.rKn,kR);put(J.rFo,fR);
 /* The weapon slung across his back, hanging from behind the shoulders. */
 const len=gunOf(s.weapon,s.weaponId).len,back=[ch[0]-pe[0],ch[2]-pe[2]],bl=Math.hypot(back[0],back[1])||1,bx=-back[1]/bl,bz=back[0]/bl;
 put(J.butt,[ch[0]+bx*.16,.14,ch[2]+.05+bz*.16]);
 put(J.muzzle,[ch[0]+bx*.2-(back[0]/bl)*len*.9,-.12,ch[2]+.05+bz*.2-(back[1]/bl)*len*.9]);
 return out;
}

/* ---- the ragdoll ------------------------------------------------------------------------------

   Position-based dynamics: positions and previous positions, gravity, then bones, braces and
   limits solved as distance constraints a few times per substep. Unconditionally stable, and at
   seventeen joints a body is a few hundred multiplications a substep. */
const G=9.81,SUB=1/120,ITER=6;
/* Joints whose contact with the ground means the body itself is down, not just standing on it. */
const TRUNK=[1,1,1,1,0,0,1,0,0,1,0,0,1,0,0,0,0];

/* Soft tissue. A body is not a chain of frictionless hinges: muscle, fat and kit between two
   bones take the relative motion out of them within a fraction of a second, which is why a real
   body folds and settles instead of flailing and bouncing. Applied as a damping of the RELATIVE
   velocity of the two ends of every bone, so it costs nothing of the fall itself — gravity and
   his own momentum still move the whole man — and only the limbs' whipping about is taken out.
   Per 1/120 s substep. A man who is still conscious is holding himself: much stiffer. */
const TISSUE={dead:.035,unconscious:.05,conscious:.1};

/* (Already fought 7.407) The ground under each of his joints is kept: its height where it was read and its two slopes there, a small
   tilted plane, used until the joint is a centimetre from where that was, or GROUND.often substeps have gone (the ground is dug
   and shelled). It was read six times for every joint in every substep, some twenty thousand times a second for a man lying there,
   each through every hand that has a say in how high the ground is (a crater, a ditch, a floor, water), while nothing of him had moved
   a millimetre. The height alone will not do: as a joint creeps down a slope it goes in steps then, each a small knock, and
   he is longer in coming to rest. A joint that has moved more than a centimetre since it was read is falling: its height only, good for a
   millimetre. So is one by an edge (steeper than two in one), where a plane would be wrong. Kept for each: x, y, height, slopes,
   how far off it holds (squared). The last two slots are for places he reaches for that are none of his joints. */
const GROUND={near2:1e-4,step2:1e-6,often:30,slots:44,wound:42,prop:43};
/* (Lying on it) his trunk on the ground as it is drawn (Ragdoll.lieTrunk); off, the two balls of Side on 7.176 */
const LIE={on:true};
class Ragdoll{                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
 /* `pose`: 17 joints, world metres. `opts`: mode, duration, facing, fall{x,y} (unit vector the
    trunk goes over toward), carry{x,y} (m/s of his own movement), hit{x,y,z,dv,joint} (the
    round), seed, heightAt(x,y), boxes[] (world boxes nearby), anchor{x,y}, keepWeapon,
    alive (0 dead, .5 unconscious, 1 conscious — a casualty, not a corpse), woundJoint. */
 constructor(pose     ,opts     ){
  this.n=JOINTS;
  this.p=Float32Array.from(pose);
  this.q=Float32Array.from(pose);
  dressed();   // (Dressed) his joints and bones as wide as he is drawn, as the switch stands now
  this.r=RADIUS.slice();this.m=MASS.slice();
  /* (Side on) he lies on his own trunk (opts.trunk, kit.ts S.trunkOf): his chest joint as far off what is under him as his
     chest's front or back is from his trunk's line (his carrier's plates, 0.165 m on the standard man, where it was 0.13), his
     pelvis his seat's round bottom, or with a carrier on half way to its back plate, whose foot is between his hips and his
     chest (neither the plate's edge nor his seat then more than 2 cm off true, lying flat) */
  const TR=opts.trunk,TMr=root.CinderSim&&root.CinderSim.Simulation&&root.CinderSim.Simulation.trunkModel;
  if(TR&&TR.mid&&!(TMr&&!TMr.on)){const V=TR.vest;this.r[J.chest]=V?Math.max(V.front,V.back):Math.max(TR.front,TR.back);this.r[J.pelvis]=V?(TR.seat+V.back)/2:TR.seat;}
  /* (Lying on it) and his trunk itself, so the ground holds it as it is drawn, however he lies (lieTrunk) */
  this.trunk=TR&&TR.mid&&!(TMr&&!TMr.on)?TR:null;this.trunkTouch=[0,0];
  this.mode=opts.mode||'dropped';
  this.duration=opts.duration||.8;
  this.t=0;this.done=false;this.still=0;
  this.heightAt=opts.heightAt||(()=>0);this.gr=new Float64Array(GROUND.slots*6).fill(NaN);this.grAt=0;
  this.boxes=opts.boxes||[];
  this.anchor=opts.anchor?{x:opts.anchor.x,y:opts.anchor.y}:null;
  this.rand=rng(opts.seed||1);
  this.facing=opts.facing||0;
  this.settle=opts.settle||null;this.side=opts.side||1;
  this.bones=BONES.map(b=>({a:b[0],b:b[1],w:b[2],part:b[3],cut:false}));
  this.headGone=false;this.severed=0;this.detached=new Set();
  const d=(a     ,b     )=>this.dist(a,b);
  /* Constraint: [a, b, rest, stiffness, kind]; kind 0 bone, 1 brace, 2 minimum, −1 removed. */
  this.cons=[];
  for(const b of this.bones)this.cons.push([b.a,b.b,d(b.a,b.b),1,0]);
  for(const [a,b] of BRACES)this.cons.push([a,b,d(a,b),.9,1]);
  for(const [a,b,min] of LIMITS)this.cons.push([a,b,min,1,2]);
  this.cons.push([J.butt,J.muzzle,d(J.butt,J.muzzle),1,0]);
  /* The weapon is held until the hands let it go. A dropped man keeps his grip. */
  this.grip=[[J.rHa,J.butt,d(J.rHa,J.butt)],[J.lHa,J.muzzle,d(J.lHa,J.muzzle)]];
  this.gripUntil=opts.keepWeapon||this.mode==='dropped'?1e9:.08+this.rand()*.3;
  this.support0=this.mode==='folded'?.82:this.mode==='crumpled'?.4:this.mode==='slumped'?.15:0;
  /* A wounded man who is still awake is not a corpse falling. He catches himself: the hands go
     out whatever else is true, the trunk keeps enough tone that it is lowered rather than
     dropped, and the feet are not nailed to the ground while the rest of him goes over. */
  this.alive=opts.alive||0;
  this.woundJoint=opts.woundJoint??J.chest;
  this.brace=this.mode==='crumpled'||this.mode==='folded'||this.mode==='pitched'||this.alive>=1&&this.mode!=='dropped';
  this.footGrip=this.mode==='pitched'?(this.alive>=1?.6:.72):.5;
  this.tissue=this.alive>=1?TISSUE.conscious:this.alive>0?TISSUE.unconscious:TISSUE.dead;
  this.vigour=1;
  /* Catching steps (Hunters 4.2). A man who is awake when it goes does what everybody does when the ground
     comes up at him: he puts a foot out to catch himself, and sometimes another — a stagger that does not
     stop the fall, only lengthens it, and is the most recognisable thing about a man hit on the move. A
     runner who pitches gets one or two; a man whose legs have gone gets one, on the good leg, if he gets
     any; a man folding round a wound steps only if he was moving; a man who drops does not step at all. */
  const carrying=Math.hypot((opts.carry||{}).x||0,(opts.carry||{}).y||0);
  this.catchSteps=this.alive<1||this.mode==='dropped'||this.mode==='slumped'?0:
   this.mode==='pitched'?1+(this.rand()<.6?1:0):this.mode==='crumpled'?(this.rand()<.7?1:0):carrying>.5?1:0;
  /* One of the infected (Living 1): nothing in it puts a hand out or a foot down to stop the ground coming up; the
     balance reflexes that keep it walking do not catch a fall (hits notes §6: the distinctive, unsettling thing). */
  if(opts.noBrace){this.brace=false;this.catchSteps=0;}
  this.badFoot=this.woundJoint===J.lKn?J.lFo:this.woundJoint===J.rKn?J.rFo:null;
  this.swing=null;
  /* Points the body is held at by somebody else's hands — dragged by the collar, over a
     shoulder, between two men. [{j, x, y, z, k}] in world metres; `k` is 0..1 per iteration. */
  this.pins=null;
  // Initial velocities: his own movement, a topple toward the fall, and the round.
  const fall=opts.fall||{x:Math.cos(this.facing),y:Math.sin(this.facing)};
  this.fall=fall;
  const carry=opts.carry||{x:0,y:0};
  /* How hard the trunk starts to go over. A man DROPPED where he stood (the brain, the spine) does not
     topple: every muscle lets go and he folds down under himself, so the push is small and the fold is
     gravity's. Started at up to three quarters of a metre a second at the head, he went over stiff as a
     plank, and it was the most theatrical death in the game (Factions 4.3). */
  const topple=(this.mode==='pitched'?.25:this.mode==='slumped'?.12:this.mode==='folded'?.2:
   this.mode==='dropped'?.1+this.rand()*.18:.25+this.rand()*.25)*(this.alive>=1?.6:1);
  const P=this.p,Q=this.q;
  for(let i=0;i<JOINTS;i++){
   const h=Math.max(0,P[i*3+2]-this.heightAt(P[i*3],P[i*3+1]));
   // Higher joints carry more of the topple: the trunk rotates about the feet.
   const tv=topple*Math.min(1,h/1.4);
   Q[i*3]=P[i*3]-(carry.x+fall.x*tv)*SUB;
   Q[i*3+1]=P[i*3+1]-(carry.y+fall.y*tv)*SUB;
  }
  if(opts.hit&&opts.hit.dv>0){
   const o=(opts.hit.joint??J.chest)*3,v=opts.hit.dv;
   Q[o]-=opts.hit.x*v*SUB;Q[o+1]-=opts.hit.y*v*SUB;Q[o+2]-=(opts.hit.z||0)*v*SUB;
  }
  /* The casualty's own movement once he is down: how fast he writhes, and a phase so no two men
     on the ground move together. Drawn last so the fall itself draws what it always drew. */
  this.wf=.7+this.rand()*.7;this.phase=this.rand()*6.283;
  /* (Off his feet 7.78) A man in the battle's flight (blast-throw.js: a burst, a vehicle, a man who bowled him, the lab's
     hand): awake, his arms going out to meet the ground, but nothing in him holds him up against gravity in the air, so
     his body falls as the battle's flight falls. launch() gives it the flight's speed and turn; hold() keeps his trunk on
     the battle's place with a critically damped spring fed the battle's own speed (no lag, no ring: an undamped pull on
     a moving point is the wobble). */
  this.flung=this.mode==='flung';
  this.anchorV=null;
 }

 /* (Off his feet 7.78) every joint given the flight's velocity (vx, vy, vz) and its turn: spin rad/s about the level line
    across his flight, his top going over toward where he flies. */
 launch(vx     ,vy     ,vz     ,spin     ){
  const P=this.p,Q=this.q,n=this.n,vh=Math.hypot(vx,vy);
  let cx=0,cy=0,cz=0,m=0;
  for(let i=0;i<n;i++){const w=this.m[i];cx+=P[i*3]*w;cy+=P[i*3+1]*w;cz+=P[i*3+2]*w;m+=w;}
  cx/=m;cy/=m;cz/=m;
  const ax=vh>1e-6?-vy/vh:0,ay=vh>1e-6?vx/vh:0,wx=ax*(spin||0),wy=ay*(spin||0);
  for(let i=0;i<n;i++){
   const o=i*3,rx=P[o]-cx,ry=P[o+1]-cy,rz=P[o+2]-cz;
   /* omega x r with omega = (wx, wy, 0) */
   const ux=vx+wy*rz,uy=vy-wx*rz,uz=vz+(wx*ry-wy*rx);
   Q[o]=P[o]-ux*SUB;Q[o+1]=P[o+1]-uy*SUB;Q[o+2]=P[o+2]-uz*SUB;
  }
  this.done=false;this.still=0;
 }

 dist(a     ,b     ){const P=this.p;return Math.hypot(P[a*3]-P[b*3],P[a*3+1]-P[b*3+1],P[a*3+2]-P[b*3+2]);}

 /* Muscle tone left, 0..1. */
 support(){
  if(this.flung)return 0;                // (Off his feet 7.78) nobody holds himself up in the air
  let s=0;
  if(this.support0){
   // A folded man is held up almost to the end and lets go; a crumpled one loses it fast.
   if(this.mode==='folded'){const f=this.t/this.duration;s=f<.75?this.support0*(1-f*.25):Math.max(0,this.support0*.81*(1-(f-.75)/.25));}
   else s=this.support0*Math.max(0,1-this.t/(this.duration*.5));
  }
  /* A casualty who is awake lowers himself the last of the way instead of letting go of it, and
     one who is not still has some tone for the first instant. That floor is most of the
     difference between a wounded man going down and a body dropping. */
  if(this.alive>0&&!this.pins){
   const floor=this.alive>=1?.3:.12;
   const fade=Math.max(0,Math.min(1,1-(this.t-this.duration)/(this.duration*1.2)));
   s=Math.max(s,floor*fade);
  }
  return s;
 }

 /* how high the ground is at (x, y), under his joint i (GROUND) */
 under(i     ,x     ,y     ){
  const G=this.gr,o=i*6,dx=x-G[o],dy=y-G[o+1],d=dx*dx+dy*dy;
  if(d<=G[o+5])return G[o+2]+G[o+3]*dx+G[o+4]*dy;
  const h=this.heightAt,z=h(x,y);let sx=0,sy=0,far=GROUND.step2;
  if(d<GROUND.near2){sx=(h(x+.01,y)-z)*100;sy=(h(x,y+.01)-z)*100;if(Math.abs(sx)<2&&Math.abs(sy)<2)far=GROUND.near2;else sx=sy=0;}
  G[o]=x;G[o+1]=y;G[o+2]=z;G[o+3]=sx;G[o+4]=sy;G[o+5]=far;
  return z;
 }
 /* Advance by `dt` seconds of simulation time, in fixed substeps. */
 step(dt     ){
  if(this.done)return;
  const steps=Math.min(900,Math.round(dt/SUB));
  for(let s=0;s<steps&&!this.done;s++)this.substep();
 }
 substep(){
  this.t+=SUB;if(++this.grAt>=GROUND.often){this.grAt=0;this.gr.fill(NaN);}
  const n=this.n,P=this.p,Q=this.q,sup=this.support();
  let moved=0;
  for(let i=0;i<n;i++){
   const o=i*3;
   const vx=(P[o]-Q[o])*.996,vy=(P[o+1]-Q[o+1])*.996,vz=(P[o+2]-Q[o+2])*.996;
   let az=-G;
   if(sup>0&&(i===J.pelvis||i===J.chest||i===J.head||i===J.lSh||i===J.rSh)&&!this.detached.has(i))az+=G*sup*1.15;
   Q[o]=P[o];Q[o+1]=P[o+1];Q[o+2]=P[o+2];
   P[o]+=vx;P[o+1]+=vy;P[o+2]+=vz+az*SUB*SUB;
   const m=vx*vx+vy*vy+vz*vz;if(m>moved)moved=m;
  }
  this.muscles();
  this.soften();
  this.contacts=0;
  for(let it=0;it<ITER;it++){this.solve();this.pin();this.collide();}
  if(this.pins)for(const q of this.pins){const o=q.j*3;if(q.j>=this.n||this.detached.has(q.j))continue;
   // A held point moves with the hands holding it, not on past them.
   Q[o]=P[o]-(P[o]-Q[o])*.5;Q[o+1]=P[o+1]-(P[o+1]-Q[o+1])*.5;Q[o+2]=P[o+2]-(P[o+2]-Q[o+2])*.5;}
  /* A body is not a rigid lever. Once the trunk is on the ground the soft tissue takes the
     energy out of it; without this the braces flick the head back up off the ground. */
  const touching=this.contacts/ITER;
  if(touching>=2){
   /* The ground takes it out of whatever is ON the ground: sliding is scrubbed and nothing that
      is touching bounces back up. What is not touching still falls at the speed things fall.
      This used to damp every joint's vertical speed to a crawl the moment two trunk joints
      touched, so a man folded over his knees took four seconds to sink the last half metre. */
   const lying=this.t>this.duration*1.6&&!this.pins;
   /* ...and the ground's hold comes on over the same stretch, not in one substep. */
   const lie=this.pins?0:Math.max(0,Math.min(1,(this.t-this.duration*1.1)/(this.duration*.5)));
   const slide=(touching>=6?.8:.9)*(1-lie)+.6*lie;
   for(let i=0;i<n;i++){
    const o=i*3,gz=this.under(i,P[o],P[o+1])+this.r[i];
    if(P[o+2]<gz+.015||(this.trunk&&LIE.on&&(i===J.pelvis?this.trunkTouch[0]:i===J.chest?this.trunkTouch[1]:0))){
     Q[o]=P[o]-(P[o]-Q[o])*slide;Q[o+1]=P[o+1]-(P[o+1]-Q[o+1])*slide;
     if(P[o+2]>Q[o+2])Q[o+2]=P[o+2]-(P[o+2]-Q[o+2])*.4;
    }else if(lying){Q[o]=P[o]-(P[o]-Q[o])*.97;Q[o+1]=P[o+1]-(P[o+1]-Q[o+1])*.97;}
   }
   /* Static friction, for a body nobody is moving. Once he is down and only creeping — a trunk
      settling off its edge, a limb sliding off a hip — the kit, the dirt and the slack of a
      limp body stop it where it is. A blast wave or a drag is far faster than this and is not
      touched by it. A casualty who is awake is moving himself and is left alone. */
   if(lying&&this.alive<1&&moved<.25*.25*SUB*SUB)
    for(let i=0;i<n;i++){const o=i*3;Q[o]=P[o]-(P[o]-Q[o])*.8;Q[o+1]=P[o+1]-(P[o+1]-Q[o+1])*.8;Q[o+2]=P[o+2]-(P[o+2]-Q[o+2])*.8;}
  }
  this.hold();
  if(moved<5e-7&&this.t>this.duration)this.still++;else this.still=0;
  /* A body that is held, or a casualty who is still moving himself, is never finished. */
  const active=this.pins||this.alive>=1&&this.vigour>0;
  if(!active&&(this.still>70||this.t>8))this.done=true;
 }

 /* The soft tissue between the bones: relative velocity along every bone is shared out between
    its two ends in proportion to their mass, so momentum is kept and only the whipping goes. */
 soften(){
  /* Only while he is going down, or held. On the ground it fights the ground's friction every
     substep, and the pair of them walk the body across the floor like a vibrating toy; once he
     is lying there the contact damping below does the same job without that. */
  if(!(this.t<this.duration*1.3||this.pins))return;
  const c=this.tissue;if(!c)return;
  const P=this.p,Q=this.q,M=this.m,cs=this.cons;
  for(let k=0;k<cs.length;k++){
   const cc=cs[k];if(cc[4]!==0)continue;
   const a=cc[0]*3,b=cc[1]*3,ma=M[cc[0]],mb=M[cc[1]],sa=mb/(ma+mb)*c,sb=ma/(ma+mb)*c;
   for(let i=0;i<3;i++){
    const rel=(P[b+i]-Q[b+i])-(P[a+i]-Q[a+i]);
    Q[a+i]-=rel*sa;Q[b+i]+=rel*sb;
   }
  }
 }

 /* Hands on the body. Each held joint is drawn to where the hands are; everything else follows
    through the bones and hangs under gravity, which is what makes a carried man look carried. */
 pin(){
  const pins=this.pins;if(!pins)return;
  const P=this.p;
  for(const q of pins){
   if(q.j>=this.n||this.detached.has(q.j))continue;
   const o=q.j*3,k=q.k;
   P[o]+=(q.x-P[o])*k;P[o+1]+=(q.y-P[o+1])*k;P[o+2]+=(q.z-P[o+2])*k;
  }
 }
 /* Set, move or release the points somebody is holding him by. */
 setPins(pins     ){
  this.pins=pins&&pins.length?pins:null;
  if(this.pins){this.done=false;this.still=0;if(this.t<this.duration)this.t=this.duration;}
 }
 /* What the simulation says about him now: awake, out, or dead. A man who dies on the ground
    stops moving and lets go; one who comes round starts again. */
 setState(alive     ,vigour     ){
  const was=this.alive;
  this.alive=alive;this.vigour=vigour??1;
  this.tissue=alive>=1?TISSUE.conscious:alive>0?TISSUE.unconscious:TISSUE.dead;
  if(alive!==was){this.done=false;this.still=0;}
 }

 /* The live muscles: the grip, bracing arms, and for a folded man the legs that let him down. */
 /* Muscles act RELATIVE TO THE BODY. A hand driven toward a point on the ground drags the
    whole trunk down after it through the arm — an actuator with infinite strength — and the
    first version of this did exactly that: a braced man hit the ground faster than a dropped
    stone. A hand driven toward a point ahead of its own shoulder only reaches. */
 muscles(){
  const P=this.p,t=this.t,d=this.duration;
  if(t<this.gripUntil)for(const [h,w,r] of this.grip)if(!this.detached.has(h))this.pull(h,w,r,.5);
  if(this.brace&&t<d*1.2){
   // Arms out ahead of him and down: the hands that try to stop it.
   const k=.035*(1-t/(d*1.2));
   for(const [h,sh] of [[J.lHa,J.lSh],[J.rHa,J.rSh]]){
    if(this.detached.has(h)||this.detached.has(sh))continue;
    const o=sh*3;
    this.toward(h,P[o]+this.fall.x*.4,P[o+1]+this.fall.y*.4,P[o+2]-.36,k);
   }
  }
  if(this.mode==='folded'&&t<d){
   // The legs fold under him — hip and foot drawn together, the hinge sends the knee forward —
   // while the trunk is still being held up. That is going to his knees.
   const want=.86-.5*Math.min(1,t/(d*.7));
   for(const [hip,foot,knee] of [[J.lHi,J.lFo,J.lKn],[J.rHi,J.rFo,J.rKn]]){
    if(this.detached.has(knee))continue;
    if(this.dist(hip,foot)>want)this.pull(hip,foot,want,.05);
   }
  }
  if(this.pins)return;
  if((this.catchSteps>0||this.swing)&&t<d*.6)this.stumble();
  this.settleDrive();
  if(this.mode==='folded'&&t>d*.55&&t<d*2){
   if(!this.detached.has(J.lKn))this.pull(J.lKn,J.chest,.34,.02);
   if(!this.detached.has(J.rKn))this.pull(J.rKn,J.chest,.36,.02);
  }
  /* A wounded man moving on the ground moves slowly: a hand to the wound, a knee drawn up, the head lifted and
     let down. Uncapped, the drive flicked a hand half a metre in a few frames — five to eight metres a
     second, a twitch rather than a man holding himself (Factions 4.3). About a metre a second at most. */
  if(this.alive>=1&&this.vigour>0&&t>d*.85&&!this.torn){this.cap=.008;this.casualtyDrive();this.cap=0;}
 }

 /* A foot put out to catch the fall: when his weight has gone out past the foot he is standing on, the
    other one is swung out under it — lifted, forward along the fall, and put down — while the trunk goes
    on falling. A pull on one joint like every other muscle here; the bones and the ground do the rest. */
 stumble(){
  const P=this.p,t=this.t;
  const cx=(P[J.pelvis*3]+P[J.chest*3])/2,cy=(P[J.pelvis*3+1]+P[J.chest*3+1])/2;
  if(!this.swing){
   if(this.catchSteps<=0)return;
   const feet=[J.lFo,J.rFo].filter(f=>!this.detached.has(f));
   if(feet.length<2)return;
   const along=(f     )=>(cx-P[f*3])*this.fall.x+(cy-P[f*3+1])*this.fall.y;
   /* He stands on the foot nearer under him; the other swings — but never the broken leg. */
   const stance=along(feet[0])<along(feet[1])?feet[0]:feet[1],swingF=stance===feet[0]?feet[1]:feet[0];
   if(swingF===this.badFoot)return;
   if(along(stance)<.26)return;
   const reach=.24+this.rand()*.12;
   this.swing={f:swingF,fx:P[swingF*3],fy:P[swingF*3+1],tx:cx+this.fall.x*reach,ty:cy+this.fall.y*reach,t0:t,dur:.17+this.rand()*.08};
   this.catchSteps--;
  }
  const w=this.swing,s=Math.min(1,(t-w.t0)/w.dur);
  const x=w.fx+(w.tx-w.fx)*s,y=w.fy+(w.ty-w.fy)*s;
  this.toward(w.f,x,y,this.heightAt(x,y)+this.r[w.f]+Math.sin(Math.PI*s)*.11,.3);
  if(s>=1)this.swing=null;
 }
 /* A wounded man on the ground who is awake is not lying still. He has a hand on the wound, he
    draws his knees up, he lifts his head to look at it and lets it back down, he props himself
    on an elbow. None of that is scripted as an animation: each is a gentle pull on one joint,
    relative to where his own body is lying, and the bones and the ground do the rest — so it
    reads the same whichever way up he landed and whatever he landed against. The pulls breathe
    in and out slowly, and how hard is his `vigour`: a man going into shock moves less. */
 casualtyDrive(){
  const P=this.p,t=this.t,has=(j     )=>!this.detached.has(j);
  const k=.014*this.vigour;
  const X=(j     )=>P[j*3],Y=(j     )=>P[j*3+1],Z=(j     )=>P[j*3+2];
  // The trunk's own frame: up the spine, across the shoulders, and out of his front.
  let ux=X(J.chest)-X(J.pelvis),uy=Y(J.chest)-Y(J.pelvis),uz=Z(J.chest)-Z(J.pelvis);
  const ul=Math.hypot(ux,uy,uz)||1;ux/=ul;uy/=ul;uz/=ul;
  const ax=X(J.rSh)-X(J.lSh),ay=Y(J.rSh)-Y(J.lSh),az=Z(J.rSh)-Z(J.lSh);
  /* (Right-handed) his front is across x up in this world (x east, y south): up x across was his back */
  let fx=ay*uz-az*uy,fy=az*ux-ax*uz,fz=ax*uy-ay*ux;
  const fl=Math.hypot(fx,fy,fz)||1;fx/=fl;fy/=fl;fz/=fl;
  const onBack=fz>.45,onFace=fz<-.45;
  const w=Math.sin(t*this.wf+this.phase),w2=Math.sin(t*this.wf*.61+this.phase*1.7);
  const g=(x     ,y     ,i     )=>this.under(i,x,y);
  /* The hand on the wound: whichever hand is nearer it, pressed on the front of the body over
     it. A leg wound is held at the thigh. */
  const wj=this.woundJoint;
  let tx,ty,tz;
  if(wj===J.lKn||wj===J.rKn){const hip=wj===J.lKn?J.lHi:J.rHi;tx=(X(hip)+X(wj))/2;ty=(Y(hip)+Y(wj))/2;tz=(Z(hip)+Z(wj))/2;}
  else{tx=X(wj);ty=Y(wj);tz=Z(wj);}
  tx+=fx*.1;ty+=fy*.1;tz+=fz*.1;
  const dl=Math.hypot(X(J.lHa)-tx,Y(J.lHa)-ty),dr=Math.hypot(X(J.rHa)-tx,Y(J.rHa)-ty);
  const hand=dl<dr?J.lHa:J.rHa,other=hand===J.lHa?J.rHa:J.lHa,otherSh=other===J.lHa?J.lSh:J.rSh;
  if(has(hand))this.toward(hand,tx,ty,Math.max(tz,g(tx,ty,GROUND.wound)+.06),k*2.2);
  /* The other hand: on his side it props him, flat on the ground in front of his chest; on his
     face it is under the shoulder, pushing; on his back it lies at his side or reaches across. */
  if(has(other)){
   if(onFace){const sx=X(otherSh)+ux*.1,sy=Y(otherSh)+uy*.1;this.toward(other,sx,sy,g(sx,sy,GROUND.prop)+.05,k*.8);}
   else if(!onBack){const cx=X(J.chest)+fx*.34,cy=Y(J.chest)+fy*.34;this.toward(other,cx,cy,g(cx,cy,GROUND.prop)+.05,k*.8);}
   else if(w2>.35)this.toward(other,tx,ty,Math.max(tz,g(tx,ty,GROUND.wound)+.06),k);
  }
  /* The knees come up: curled toward the chest on his side or front, one knee raised with the
     foot flat when he is on his back — the one on the wounded side left where it is. */
  for(const [kn,side] of [[J.lKn,-1],[J.rKn,1]]){
   if(!has(kn))continue;
   const wounded=wj===kn;
   if(onBack){
    if(wounded||side===(this.side||1))continue;
    const lift=.34+.08*w;
    this.toward(kn,X(kn)+ux*.02,Y(kn)+uy*.02,g(X(kn),Y(kn),kn)+lift,k*.9);
   }else{
    const want=(wounded?.72:.52)+.1*w*side;
    if(this.dist(kn,J.chest)>want)this.pull(kn,J.chest,want,k*.9);
   }
  }
  /* The head: lifted to look at the wound, then let back down. */
  if(has(J.head)){
   const hx=X(J.head),hy=Y(J.head),lift=onBack?.07+.1*Math.max(0,w2):onFace?.1+.04*w2:.04+.03*w2;
   this.toward(J.head,hx+(onBack?ux*.02:0),hy+(onBack?uy*.02:0),g(hx,hy,J.head)+this.r[J.head]+lift,k);
  }
 }
 /* Which way up he finishes was decided by bodies.js — face, back or side — from how his
    weight was carried, which the simulation does not track. A limp trunk is a thin slab with
    almost no inertia about the spine and rolls on whatever it lands on, so without this a
    runner who pitched forward ends on his back as often as not. Late in the fall the trunk is
    turned about its own spine toward that attitude, no faster than a body rolls, and only while
    it is still moving: it reads as part of the roll, not as a correction. */
 settleDrive(){
  /* Over by the time he is lying. Carried on to three times the fall, it came on in bursts
     that held a trunk up on its edge and let go of it seconds later, and it tipped over. */
  if(!this.settle||this.t<this.duration*.45||this.t>this.duration*1.6||this.torn)return;
  const P=this.p;
  /* Only while the trunk is still moving. The comment above always said so and the code never
     checked: a body at rest was held turned against gravity until the window closed, and then
     rolled back over on its own several seconds after it had landed. */
  {const Q=this.q,v=Math.hypot(P[0]-Q[0],P[1]-Q[1],P[2]-Q[2],P[3]-Q[3],P[4]-Q[4],P[5]-Q[5])/SUB;
   if(this.t>this.duration&&v<.12)return;}
  const sx=P[3]-P[0],sy=P[4]-P[1],sz=P[5]-P[2],sl=Math.hypot(sx,sy,sz)||1;
  const ux=sx/sl,uy=sy/sl,uz=sz/sl;
  const ax=P[J.rSh*3]-P[J.lSh*3],ay=P[J.rSh*3+1]-P[J.lSh*3+1],az=P[J.rSh*3+2]-P[J.lSh*3+2];
  let fx=ay*uz-az*uy,fy=az*ux-ax*uz,fz=ax*uy-ay*ux;   // (Right-handed) across x up, as casualtyDrive
  const fl=Math.hypot(fx,fy,fz);if(fl<1e-4)return;fx/=fl;fy/=fl;fz/=fl;
  // Desired front: down for face, up for back, level and to one side for side.
  let dx=0,dy=0,dz=this.settle==='face'?-1:this.settle==='back'?1:0;
  if(this.settle==='side'){dx=-uy*this.side;dy=ux*this.side;}
  const dd=dx*ux+dy*uy+dz*uz;dx-=ux*dd;dy-=uy*dd;dz-=uz*dd;
  const dl=Math.hypot(dx,dy,dz);if(dl<.2)return;dx/=dl;dy/=dl;dz/=dl;
  const cos=Math.max(-1,Math.min(1,fx*dx+fy*dy+fz*dz));
  const angle=Math.acos(cos);if(angle<.05)return;
  const sign=Math.sign(ux*(fy*dz-fz*dy)+uy*(fz*dx-fx*dz)+uz*(fx*dy-fy*dx))||1;
  /* Faded out over the last of the window rather than let go of: a trunk still being turned when the window
     closed snapped back the other way at eight metres a second, a twitch half a second after he was
     down (Factions 4.3). */
  const fade=Math.max(0,Math.min(1,(this.duration*1.6-this.t)/(this.duration*.5)));
  if(fade<=0)return;
  const step=Math.min(angle,.012)*sign*fade;
  const c=Math.cos(step),s=Math.sin(step);
  const cx=(P[0]+P[3])/2,cy=(P[1]+P[4])/2,cz=(P[2]+P[5])/2;
  const turned=[J.lSh,J.rSh,J.lHi,J.rHi,J.head];
  const Q=this.q;
  let sink=0;
  /* Half the turn is applied to where each joint was as well as where it is, so the drive gives
     the body half the spin it used to. Applied to the position alone it was a torque, added again
     every substep until the angle was reached, and the trunk arrived rolling fast and kept going;
     applied wholly to both, it gave no spin at all and the bones and the ground undid it. */
  for(const i of turned){
   if(this.detached.has(i))continue;
   const o=i*3,vx=P[o]-cx,vy=P[o+1]-cy,vz=P[o+2]-cz;
   const kd=ux*vx+uy*vy+uz*vz;
   const kx=uy*vz-uz*vy,ky=uz*vx-ux*vz,kz=ux*vy-uy*vx;
   const nx=cx+vx*c+kx*s+ux*kd*(1-c),ny=cy+vy*c+ky*s+uy*kd*(1-c),nz=cz+vz*c+kz*s+uz*kd*(1-c);
   Q[o]+=(nx-P[o])*.5;Q[o+1]+=(ny-P[o+1])*.5;Q[o+2]+=(nz-P[o+2])*.5;
   P[o]=nx;P[o+1]=ny;P[o+2]=nz;
   sink=Math.max(sink,this.under(i,P[o],P[o+1])+this.r[i]-P[o+2]);
  }
  /* A body on the ground rolls over its lowest edge, not about its own middle: turned about the
     spine alone, the shoulder going down goes into the ground and the ground undoes the turn.
     So the trunk is lifted by exactly as much as the turn would bury it — and so is where it
     was, because a lift given as a position alone is an upward velocity, and at a few
     centimetres a substep that is several metres a second. */
  if(sink>0)for(const i of [J.pelvis,J.chest,...turned])if(!this.detached.has(i)){P[i*3+2]+=sink;Q[i*3+2]+=sink;}
 }
 /* `cap`, when set, is the most a muscle may move a joint in one substep: a man's own movements on the ground
    are slow ones (Factions 4.3). */
 toward(i     ,x     ,y     ,z     ,k     ){
  const o=i*3,P=this.p;let dx=(x-P[o])*k,dy=(y-P[o+1])*k,dz=(z-P[o+2])*k;
  if(this.cap){
   const l=Math.hypot(dx,dy,dz);if(l>this.cap){const c=this.cap/l;dx*=c;dy*=c;dz*=c;}
   /* ...and moved as a movement, not thrown: most of it is applied to where the joint was as well, so a
      pull held for a second is a hand travelling at the capped pace rather than one accelerating into a
      flick. */
   const Q=this.q;Q[o]+=dx*.9;Q[o+1]+=dy*.9;Q[o+2]+=dz*.9;
  }
  P[o]+=dx;P[o+1]+=dy;P[o+2]+=dz;
 }
 pull(a     ,b     ,rest     ,k     ){
  const P=this.p,ao=a*3,bo=b*3;
  const dx=P[bo]-P[ao],dy=P[bo+1]-P[ao+1],dz=P[bo+2]-P[ao+2],l=Math.hypot(dx,dy,dz)||1e-6;
  let diff=(l-rest)/l*k*.5;
  if(this.cap&&Math.abs(diff)*l>this.cap)diff=Math.sign(diff)*this.cap/l;
  P[ao]+=dx*diff;P[ao+1]+=dy*diff;P[ao+2]+=dz*diff;P[bo]-=dx*diff;P[bo+1]-=dy*diff;P[bo+2]-=dz*diff;
  if(this.cap){const Q=this.q,m=diff*.9;Q[ao]+=dx*m;Q[ao+1]+=dy*m;Q[ao+2]+=dz*m;Q[bo]-=dx*m;Q[bo+1]-=dy*m;Q[bo+2]-=dz*m;}
 }

 solve(){
  const P=this.p,M=this.m,cs=this.cons;
  for(let c=0;c<cs.length;c++){
   const cc=cs[c],kind=cc[4];
   if(kind<0)continue;
   const a=cc[0],b=cc[1],ao=a*3,bo=b*3;
   const dx=P[bo]-P[ao],dy=P[bo+1]-P[ao+1],dz=P[bo+2]-P[ao+2];
   const l=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6;
   if(kind===2&&l>=cc[2])continue;
   const wa=1/M[a],wb=1/M[b];
   const diff=(l-cc[2])/(l*(wa+wb))*cc[3];
   P[ao]+=dx*diff*wa;P[ao+1]+=dy*diff*wa;P[ao+2]+=dz*diff*wa;
   P[bo]-=dx*diff*wb;P[bo+1]-=dy*diff*wb;P[bo+2]-=dz*diff*wb;
  }
  this.hinge();
 }

 /* Knees bend one way. The knee is kept on the front side of the line from hip to foot,
    measured in the trunk's own frame — a distance constraint alone is happy to bend a leg
    backwards, and nothing reads as wrong faster. */
 hinge(){
  /* Only while he is falling or being carried. Lying on the ground, the trunk's "front" is not
     the way his knees face — a leg can lie any way round under a body — and the hinge argued
     with the ground every substep until the pair of them slid the corpse across the floor. */
  if(this.t>this.duration*1.6&&!this.pins)return;
  const P=this.p;
  const ax=P[J.rSh*3]-P[J.lSh*3],ay=P[J.rSh*3+1]-P[J.lSh*3+1],az=P[J.rSh*3+2]-P[J.lSh*3+2];
  const ux=P[J.chest*3]-P[J.pelvis*3],uy=P[J.chest*3+1]-P[J.pelvis*3+1],uz=P[J.chest*3+2]-P[J.pelvis*3+2];
  // Forward is across (left shoulder to right shoulder) × up: (Right-handed) in this world, x east and y south.
  let fx=ay*uz-az*uy,fy=az*ux-ax*uz,fz=ax*uy-ay*ux;
  const fl=Math.hypot(fx,fy,fz);if(fl<1e-5)return;
  fx/=fl;fy/=fl;fz/=fl;
  for(let k=0;k<2;k++){
   const hi=k?J.rHi:J.lHi,kn=k?J.rKn:J.lKn,fo=k?J.rFo:J.lFo;
   if(this.detached.has(kn))continue;
   const mx=(P[hi*3]+P[fo*3])/2,my=(P[hi*3+1]+P[fo*3+1])/2,mz=(P[hi*3+2]+P[fo*3+2])/2;
   const off=(P[kn*3]-mx)*fx+(P[kn*3+1]-my)*fy+(P[kn*3+2]-mz)*fz;
   /* The correction is kinematic: the knee is moved and so is where it was, so fixing a knee
      that has got to the wrong side does not also throw it. Uncapped and one-sided, this was
      the thing that launched one body in ten a metre or more into the air after it had landed:
      a knee found a quarter of a metre the wrong side was put right in one iteration at the
      speed of a rifle round. */
   /* Faded out over the end of the fall rather than switched off (Factions 4.3): released all at once, a knee
      it had been holding swung through at several metres a second half a second after he was down. */
   const fade=this.pins?1:Math.max(0,Math.min(1,(this.duration*1.6-this.t)/(this.duration*.5)));
   if(off<.015&&fade>0){const push=Math.min(.015-off,.02)*.8*fade,o=kn*3,Q=this.q;
    P[o]+=fx*push;P[o+1]+=fy*push;P[o+2]+=fz*push;Q[o]+=fx*push;Q[o+1]+=fy*push;Q[o+2]+=fz*push;}
  }
 }

 /* (Lying on it) HIS TRUNK ON THE GROUND AS IT IS DRAWN. His trunk is drawn as round parts along it from his pelvis to his
    chest (gl-world.ts trunk3: his middle column and his sides, tapered; with his carrier on, its plates and its cummerbund
    where they reach: kit.ts S.trunkOf), each a section across his trunk with its centre at (forward, left) of his trunk's
    line and its radius. A part's lowest point is its centre's height less its radius as the section lies (the radius times
    how level his trunk is; at the trunk's two ends, the round end, the whole radius). A ball at each of the two joints held
    him for one way of lying only: on his back the plates' foot, between his hips and his chest, went up to 2 cm into the
    floor, and on his side his hips and his cummerbund. So his trunk is looked at where its parts begin and end (between
    those its depth only tapers) and at its middle, against the ground along it (as it is under his pelvis and his chest),
    and where a part is below the ground the trunk's line is lifted there by the least it takes, shared between the two
    joints as the place lies between them (a straight trunk: the least lift of its two ends that lifts that place so far).
    The joint so lifted stops going down and is held as the ground holds any joint. */
 lieTrunk(){
  const P=this.p,Q=this.q,T=this.trunk,pi=J.pelvis*3,ci=J.chest*3,ls=J.lSh*3,rs=J.rSh*3,V=T.vest;
  this.trunkTouch[0]=this.trunkTouch[1]=0;
  /* where to look: his trunk's ends and middle, and where each of his carrier's parts begins and ends */
  const at=T._lieAt||(T._lieAt=[...new Set([0,.5,1].concat(V&&V.parts?V.parts.flatMap((q     )=>[q[4],q[5]]):[]).map((f        )=>Math.max(0,Math.min(1,f))))].sort((a,b)=>a-b));
  /* high off the ground (more than any part is deep), nothing of his trunk can be in it */
  if(P[pi+2]-this.under(J.pelvis,P[pi],P[pi+1])>.25&&P[ci+2]-this.under(J.chest,P[ci],P[ci+1])>.25)return;
  for(let it=0;it<3;it++){
   let ux=P[ci]-P[pi],uy=P[ci+1]-P[pi+1],uz=P[ci+2]-P[pi+2];const ul=Math.hypot(ux,uy,uz);if(ul<1e-4)return;ux/=ul;uy/=ul;uz/=ul;
   /* (Right-handed) in this world (x east, y south, a left-handed frame) his front is across x up (across: his left
      shoulder to his right) and his left is front x up: lz, how high his left side is, puts a part on his left (q[1])
      where it is drawn */
   const ax=P[rs]-P[ls],ay=P[rs+1]-P[ls+1],az=P[rs+2]-P[ls+2];
   let fx=ay*uz-az*uy,fy=az*ux-ax*uz,fz=ax*uy-ay*ux;const fl=Math.hypot(fx,fy,fz);if(fl<1e-6)return;fx/=fl;fy/=fl;fz/=fl;
   const lz=fx*uy-fy*ux,tilt=Math.sqrt(Math.max(0,1-uz*uz));
   let worst=-Infinity,wf=0,near0=Infinity,near1=Infinity;
   const g0=this.under(J.pelvis,P[pi],P[pi+1]),g1=this.under(J.chest,P[ci],P[ci+1]);
   for(const f of at){
    const w=f===0||f===1?1:tilt,cz=P[pi+2]+uz*ul*f,g=g0+(g1-g0)*f;
    /* how far the lowest of his parts here is below his trunk's line */
    let dep=(T.mid[0]+(T.mid[1]-T.mid[0])*f)/2*w;
    const sd=(T.side[0]+(T.side[1]-T.side[0])*f)/2*w,sl=Math.abs(lz*T.spread);dep=Math.max(dep,sd+sl);
    if(V&&V.parts)for(const q of V.parts){if(f<q[4]||f>q[5])continue;const rad=q[2]+(q[3]-q[2])*(q[5]>q[4]?(f-q[4])/(q[5]-q[4]):0);dep=Math.max(dep,rad*w-fz*q[0]-lz*q[1]);}
    const gap=cz-dep-g;
    if(f<=.5)near0=Math.min(near0,gap);if(f>=.5)near1=Math.min(near1,gap);
    if(-gap>worst){worst=-gap;wf=f;}
   }
   if(near0<.004)this.trunkTouch[0]=1;if(near1<.004)this.trunkTouch[1]=1;
   if(worst<=0)break;
   const D=(1-wf)*(1-wf)+wf*wf,dp=worst*(1-wf)/D,dc=worst*wf/D;
   for(const [o,d] of [[pi,dp],[ci,dc]]       ){if(d<=0)continue;P[o+2]+=d;if(Q[o+2]<P[o+2])Q[o+2]=P[o+2];
    Q[o]=P[o]-(P[o]-Q[o])*.58;Q[o+1]=P[o+1]-(P[o+1]-Q[o+1])*.58;}
  }
  this.contacts+=this.trunkTouch[0]+this.trunkTouch[1];
 }
 collide(){
  const P=this.p,Q=this.q,n=this.n,boxes=this.boxes,R=this.r,LT=!!(this.trunk&&LIE.on);
  for(let i=0;i<n;i++){
   const o=i*3,r=R[i];
   // Walls and rubble: out through the shallowest face.
   for(let b=0;b<boxes.length;b++){
    const B=boxes[b],dx=P[o]-B.x,dy=P[o+1]-B.y;
    /* (Walls at any angle 7.67) a turned wall: in its own frame, out along its own face */
    if(B.yaw){const c=B.yc,s=B.ys,lx=dx*c+dy*s,ly=-dx*s+dy*c,qx=B.w/2+r-Math.abs(lx),qy=B.d/2+r-Math.abs(ly);
     if(qx<=0||qy<=0)continue;const tp=B.z+B.h;if(P[o+2]-r>tp||P[o+2]+r<B.z)continue;const qz=tp+r-P[o+2];
     if(qz<qx&&qz<qy&&qz<.3){P[o+2]=tp+r;Q[o]=P[o]-(P[o]-Q[o])*.55;Q[o+1]=P[o+1]-(P[o+1]-Q[o+1])*.55;continue;}
     const ax=qx<qy,k=ax?qx:qy,nx=ax?(lx>0?c:-c):(ly>0?-s:s),ny=ax?(lx>0?s:-s):(ly>0?c:-c);
     P[o]+=nx*k;P[o+1]+=ny*k;const vn=(P[o]-Q[o])*nx+(P[o+1]-Q[o+1])*ny;Q[o]+=vn*nx;Q[o+1]+=vn*ny;continue;}
    const px=B.w/2+r-Math.abs(dx),py=B.d/2+r-Math.abs(dy);
    if(px<=0||py<=0)continue;
    const top=B.z+B.h;
    if(P[o+2]-r>top||P[o+2]+r<B.z)continue;
    const pz=top+r-P[o+2];
    if(pz<px&&pz<py&&pz<.3){P[o+2]=top+r;Q[o]=P[o]-(P[o]-Q[o])*.55;Q[o+1]=P[o+1]-(P[o+1]-Q[o+1])*.55;}
    else if(px<py){P[o]+=dx>0?px:-px;Q[o]=P[o];}
    else{P[o+1]+=dy>0?py:-py;Q[o+1]=P[o+1];}
   }
   if(LT&&(i===J.pelvis||i===J.chest))continue;
   const gz=this.under(i,P[o],P[o+1])+r;
   if(P[o+2]<gz+.004&&TRUNK[i])this.contacts++;
   if(P[o+2]<gz){
    P[o+2]=gz;
    if(Q[o+2]<gz)Q[o+2]=gz;
    // Ground contact: vertical stops, horizontal is mostly scrubbed off.
    const grip=(i===J.lFo||i===J.rFo)?this.footGrip:.42;
    Q[o]=P[o]-(P[o]-Q[o])*(1-grip);
    Q[o+1]=P[o+1]-(P[o+1]-Q[o+1])*(1-grip);
   }
  }
  if(LT)this.lieTrunk();
 }

 /* The simulation owns where the body is. A soft pull on the trunk, firmer once he is down,
    keeps the ragdoll over the point the simulation moved him to without dictating the pose. */
 hold(){
  if(!this.anchor||this.pins)return;
  if(this.flung){
   /* (Off his feet 7.78) critically damped, level only (the flight's fall is the body's own gravity): the trunk's middle
      pulled to the battle's place at omega 10 rad/s with its speed matched to the battle's, a = w^2 e + 2 w (v_b - v) */
   const P=this.p,Q=this.q,T=[J.pelvis,J.chest,J.lSh,J.rSh,J.lHi,J.rHi];
   let mx=0,my=0,vx=0,vy=0,k=0;
   for(const i of T){if(this.detached.has(i))continue;mx+=P[i*3];my+=P[i*3+1];vx+=(P[i*3]-Q[i*3])/SUB;vy+=(P[i*3+1]-Q[i*3+1])/SUB;k++;}
   if(!k)return;
   mx/=k;my/=k;vx/=k;vy/=k;
   const w=10,av=this.anchorV||{x:0,y:0};
   const ax=w*w*(this.anchor.x-mx)+2*w*(av.x-vx),ay=w*w*(this.anchor.y-my)+2*w*(av.y-vy);
   const dx=ax*SUB*SUB,dy=ay*SUB*SUB;
   for(const i of T){if(this.detached.has(i))continue;P[i*3]+=dx;P[i*3+1]+=dy;}
   return;
  }
  const P=this.p,k=this.t<this.duration?.004:.02;
  const ex=(this.anchor.x-(P[0]+P[3])/2)*k,ey=(this.anchor.y-(P[1]+P[4])/2)*k;
  if(Math.abs(ex)+Math.abs(ey)<1e-7)return;
  for(const i of [J.pelvis,J.chest,J.lSh,J.rSh,J.lHi,J.rHi]){if(this.detached.has(i))continue;P[i*3]+=ex;P[i*3+1]+=ey;}
 }

 /* The simulation moved him — dragged by a rescuer, or thrown again. The trunk goes with it by
    the shoulders; the legs follow through the bones. */
 moveAnchor(x     ,y     ){
  if(!this.anchor){this.anchor={x,y};return;}
  const dx=x-this.anchor.x,dy=y-this.anchor.y;
  this.anchor.x=x;this.anchor.y=y;
  if(Math.abs(dx)+Math.abs(dy)<.004)return;
  const P=this.p,Q=this.q;
  /* A drag moves him a few centimetres a frame and the limbs trail. A jump — laid in a row at the aid post,
     lifted to a door, a frame skipped — is the simulation PUTTING him somewhere: the whole body goes, and
     goes without speed. Moving the trunk and only seventy per cent of where it was made every such jump a
     throw, and a body put half a metre was flung across the ground at forty metres a second (Factions 4.3). */
  if(Math.hypot(dx,dy)>.25){
   for(let i=0;i<this.n;i++){P[i*3]+=dx;P[i*3+1]+=dy;Q[i*3]+=dx;Q[i*3+1]+=dy;}
  }else for(const i of [J.chest,J.head,J.lSh,J.rSh,J.pelvis]){
   if(this.detached.has(i))continue;
   P[i*3]+=dx;P[i*3+1]+=dy;Q[i*3]+=dx*.7;Q[i*3+1]+=dy*.7;
  }
  if(this.done){this.done=false;this.still=0;}
  if(this.t<this.duration)this.t=this.duration;
 }

 /* An impulse on every joint within reach: a blast wave rolling a body. Metres per second,
    falling off with distance, presentation only. */
 kick(cx     ,cy     ,cz     ,speed     ,reach     ){
  const P=this.p,Q=this.q;let any=false;
  for(let i=0;i<this.n;i++){
   const o=i*3,dx=P[o]-cx,dy=P[o+1]-cy,dz=P[o+2]-cz,d=Math.hypot(dx,dy,dz)||.01;
   if(d>reach)continue;
   const v=speed*(1-d/reach);
   Q[o]-=dx/d*v*SUB;Q[o+1]-=dy/d*v*SUB;Q[o+2]-=(Math.max(.25,dz/d+.6))*v*SUB;
   any=true;
  }
  if(any){this.done=false;this.still=0;}
  return any;
 }

 /* Joints on the far side of bone (a→b), away from the trunk. */
 limbBelow(b     ){
  const out=new Set([b]);
  for(let grew=true;grew;){
   grew=false;
   for(const bone of this.bones){
    if(bone.part==='torso'||bone.part==='neck')continue;
    if(out.has(bone.a)&&!out.has(bone.b)){out.add(bone.b);grew=true;}
   }
  }
  return out;
 }

 /* Severing at joint `a` of bone (a→b). `a` stays with the trunk as the stump; a twin of it is
    made for the part that leaves, and every constraint that tied the far side to the rest is
    removed. `impulse` is metres per second given to the part that leaves. Returns the joints
    that left. */
 sever(a     ,b     ,impulse     ){
  const bone=this.bones.find((x     )=>x.a===a&&x.b===b&&!x.cut);
  if(!bone)return null;
  const far=bone.part==='neck'?new Set([b]):this.limbBelow(b);
  const twin=this.addJoint(a);
  far.add(twin);
  for(const c of this.cons){
   if(c[4]<0)continue;
   const inA=far.has(c[0]),inB=far.has(c[1]);
   if(inA===inB)continue;
   // The bone itself is re-pointed at the twin; everything else across the cut goes.
   if((c[0]===a&&c[1]===b)||(c[0]===b&&c[1]===a)){if(c[0]===a)c[0]=twin;else c[1]=twin;}
   else c[4]=-1;
  }
  bone.a=twin;bone.cut=true;bone.stump=a;
  // The twin's bone must be as long as the original: its position starts at `a`, so it is.
  for(const j of far){
   this.detached.add(j);
   const o=j*3,s=.6+this.rand()*.8;
   this.q[o]-=impulse.x*s*SUB;this.q[o+1]-=impulse.y*s*SUB;this.q[o+2]-=impulse.z*s*SUB;
  }
  // The weapon goes if the hand holding it does.
  if(far.has(J.rHa)||far.has(J.lHa))this.gripUntil=0;
  // A head taken off by a .50 or a burst is not a head any more; what is left is the stump.
  if(bone.part==='neck'){this.headGone=true;bone.hidden=true;}
  this.severed++;this.done=false;this.still=0;
  return far;
 }
 addJoint(from     ){
  const n=this.n,p=new Float32Array((n+1)*3),q=new Float32Array((n+1)*3);
  p.set(this.p);q.set(this.q);
  p[n*3]=this.p[from*3];p[n*3+1]=this.p[from*3+1];p[n*3+2]=this.p[from*3+2];
  q[n*3]=this.q[from*3];q[n*3+1]=this.q[from*3+1];q[n*3+2]=this.q[from*3+2];
  this.p=p;this.q=q;this.n=n+1;
  this.r.push(this.r[from]);this.m.push(this.m[from]*.5);
  return n;
 }

 /* Torn apart at the waist: the upper and lower trunk become separate pieces. */
 split(impulse     ){
  if(this.torn)return;
  this.torn=true;
  const upper=new Set([J.chest,J.head,J.lSh,J.rSh,J.lEl,J.lHa,J.rEl,J.rHa]);
  for(const c of this.cons){
   if(c[4]<0)continue;
   const a=upper.has(c[0]),b=upper.has(c[1]);
   if(a!==b&&c[0]<JOINTS&&c[1]<JOINTS)c[4]=-1;
  }
  const spine=this.bones.find((x     )=>x.a===J.pelvis&&x.b===J.chest);
  if(spine){spine.cut=true;spine.hidden=true;}
  this.splitMarks=[J.pelvis,J.chest];
  for(const j of upper){
   const o=j*3;
   this.q[o]-=impulse.x*SUB;this.q[o+1]-=impulse.y*SUB;this.q[o+2]-=impulse.z*SUB*1.2;
   this.detached.add(j);
  }
  this.gripUntil=0;this.done=false;this.still=0;
 }
}

/* ---- hit and still standing: the active body (Hunters 4.2) --------------------------------------------

   The ragdoll above starts when a man is going down. A man who is hit and stays up was drawn exactly as he
   had been the frame before, because the animated figure has nothing in it that a round can move. That is
   the gap NaturalMotion's Endorphin closed in 2002 and every "active ragdoll" since: the figure IS a
   ragdoll the whole time, held in its animated pose by muscles — each joint pulled towards where the
   animation has it — so that anything that happens to the body happens to the pose, and the muscles bring
   it back.

   Here it runs only while it is needed: from the instant a man who is still standing is hit (or ducks from
   a round cracking past his head) until he is back in his pose, a second or so later. What it does is what
   bodies.js says a round does: almost nothing by momentum, everything by what it does to the muscles —

     THE JOLT     every muscle loses its hold for an instant (the shock), the more so the worse the wound,
                  and comes back over a few tenths of a second: he sags and is caught.
     THE FLINCH   the protective reflex: the trunk curls toward a wound in the chest or the belly and the
                  head comes down; a leg that is hit buckles at the knee and drops his hip; an arm that is
                  hit goes limp, the weapon's muzzle drops and he twists away from it. A crack past his head
                  ducks it and hunches the shoulders.
     THE HAND     to a wound in the trunk, for a moment, the hand that is not on the grip.
     THE STAGGER  his feet stay where they were planted. The simulation moves him (bodies.js flinch: the
                  step he did not intend), and when his body has gone out past his feet a foot is lifted
                  and put down under him again — one, and another if it takes two. The stagger is not
                  animated: it is a balance being caught.

   Then the pose takes him back. Presentation only, like everything in this file: `p` is what is drawn, and
   nothing reads it back. */
const REACT={
 /* Muscle hold per solver iteration, by joint: the trunk firmest, the hands on the weapon firm. */
 hold:[.32,.32,.24,.28,.26,.3,.28,.26,.3,.3,.26,1,.3,.26,1,.34,.34],
 scale:.1,                  // ...times this: a muscle is a spring, not a rod
 qShare:.6,                 // share of each pull that is not turned into speed: the damping of the muscle
 shockTau:.2,               // seconds for the hold to come back
 dur:[.75,1.25],            // seconds of physics, by severity
 blend:.3,                  // seconds back into the animated pose
 stepAt:.15,                // metres a planted foot may be left behind before it is picked up
 stepFor:[.18,.24],         // seconds a step takes
 handFor:.6                 // seconds the hand is on the wound
};
/* how hard each joint is held at the step being worked out (Reaction.hold) */
const HELD=new Float64Array(JOINTS);
class Reaction{                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                
 /* `pose`: the animated pose now. `o`: {region, severity, dir{x,y,z}, dv, facing, heightAt, seed, duck}. */
 constructor(pose     ,o     ){
  this.p=Float32Array.from(pose);this.q=Float32Array.from(pose);this.T=Float32Array.from(pose);
  this.out=new Float32Array(pose.length);
  this.n=JOINTS;this.t=0;this.done=false;
  this.heightAt=o.heightAt||(()=>0);
  this.gr=new Float64Array(JOINTS*6).fill(NaN);this.grAt=0;   // (Already fought 7.407) the ground under each joint, kept as the fallen keep it (Ragdoll.under)
  this.rand=rng(o.seed||1);
  this.region=o.region||'chest';this.duck=!!o.duck;
  const sev=Math.max(0,Math.min(1.5,o.severity||0));
  this.shock=this.duck?.5:Math.min(.85,.35+sev*.45);
  this.dur=this.duck?.45:REACT.dur[0]+(REACT.dur[1]-REACT.dur[0])*Math.min(1,sev);
  /* One of the infected (Living 1, zbody.js): no pain and no fear, so no sag of the muscles, no flinch, no duck, no
     hand to the wound. What a round does is local: its momentum into the joint it struck, with that joint's mass (a
     head snaps at a few tenths of a metre a second, a forearm is flung, the trunk barely moves; hits notes §5.1). A
     stagger is the same body with the feet planted and the simulation moving it. Broken limbs hang. */
  this.infected=!!o.infected;
  this.limp=o.limp||null;
  if(this.infected){this.shock=0;this.duck=false;this.dur=o.dur||.75;}
  this.facing=o.facing||0;
  dressed();   // (Dressed) the ground under his joints (RADIUS, below) as wide as he is drawn, as the switch stands now
  const d=(a     ,b     )=>Math.hypot(pose[a*3]-pose[b*3],pose[a*3+1]-pose[b*3+1],pose[a*3+2]-pose[b*3+2]);
  this.cons=[];
  for(const b of BONES)this.cons.push([b[0],b[1],d(b[0],b[1])]);
  for(const [a,b] of BRACES)this.cons.push([a,b,d(a,b)]);
  this.cons.push([J.butt,J.muzzle,d(J.butt,J.muzzle)]);
  /* The feet are planted where they were. */
  this.plant={[J.lFo]:[pose[J.lFo*3],pose[J.lFo*3+1],pose[J.lFo*3+2]],[J.rFo]:[pose[J.rFo*3],pose[J.rFo*3+1],pose[J.rFo*3+2]]};
  this.swing=null;
  /* Which side: the wound's own (o.side, 'l' or 'r': the side of him the round met, wounds.ts sideOn; Which side 7.238);
     with none given, the side the round came from. */
  const fx=Math.cos(this.facing),fy=Math.sin(this.facing),lx=fy,ly=-fx;   // (Right-handed) his left
  const dir=o.dir||{x:fx,y:fy,z:0};
  const fromLeft=-(dir.x*lx+dir.y*ly)>0;
  this.side=this.region==='legs'||this.region==='arms'?(o.side==='l'||o.side==='r'?o.side:fromLeft?'l':'r'):null;
  /* The reflex: velocities of the flinch, in metres per second, from his own muscles — and the round's own
     few centimetres a second, which is all it brings. */
  const Q=this.q,kick=(j     ,vx     ,vy     ,vz     )=>{const i=j*3;Q[i]-=vx*SUB;Q[i+1]-=vy*SUB;Q[i+2]-=vz*SUB;};
  const dv=o.dv||0;
  if(this.infected){
   const j=o.joint??J.chest,v=Math.min(2.5,(o.impulse||0)/MASS[j]);
   if(v>0)kick(j,dir.x*v,dir.y*v,(dir.z||0)*v);
   if(dv>0)for(const k of [J.chest,J.head,J.lSh,J.rSh,J.pelvis])kick(k,dir.x*dv,dir.y*dv,0);
  }else for(const j of [J.chest,J.head,J.lSh,J.rSh])kick(j,dir.x*dv,dir.y*dv,(dir.z||0)*dv);
  if(this.infected){}
  else if(this.duck){
   kick(J.head,fx*.35,fy*.35,-1.7);kick(J.lSh,0,0,.3);kick(J.rSh,0,0,.3);kick(J.chest,fx*.3,fy*.3,-.8);kick(J.pelvis,0,0,-.35);
  }else if(this.region==='chest'||this.region==='abdomen'){
   const k=.7+.5*Math.min(1,sev);
   kick(J.chest,fx*k*.8,fy*k*.8,-k*.5);kick(J.head,fx*k,fy*k,-k*.8);kick(J.lSh,fx*k*.6,fy*k*.6,-k*.3);kick(J.rSh,fx*k*.6,fy*k*.6,-k*.3);
   kick(J.pelvis,-fx*.2,-fy*.2,-.25);
  }else if(this.region==='legs'){
   const kn=this.side==='l'?J.lKn:J.rKn;
   kick(kn,fx*.6,fy*.6,-.9);kick(J.pelvis,0,0,-.8);kick(J.chest,0,0,-.5);
  }else if(this.region==='arms'){
   const ha=this.side==='l'?J.lHa:J.rHa,el=this.side==='l'?J.lEl:J.rEl;
   kick(ha,dir.x*1.4,dir.y*1.4,-.8);kick(el,dir.x*.8,dir.y*.8,-.4);kick(J.muzzle,0,0,-1.1);
   /* (Which side 7.238) and he twists away from it: his trunk turns about the up through it toward his other side, the
      shoulder on the hurt side coming forward and the other going back, as the startle turns his head from the side a
      noise came from (startle.ts). The kicks had been along the line between his shoulders, which the brace between them
      (BRACES) takes straight back up: no turn was drawn. */
   const tw=this.side==='l'?1:-1;kick(J.lSh,fx*.3*tw,fy*.3*tw,0);kick(J.rSh,-fx*.3*tw,-fy*.3*tw,0);
  }
  this.hand=!this.infected&&!this.duck&&(this.region==='chest'||this.region==='abdomen')&&this.rand()<.65?J.lHa:null;
  /* The reflex as a shape the muscles pull him into and out of again, over its first few tenths of a
     second: ducked — head down and in, shoulders up round it, knees giving — or curled over a wound in
     the trunk. [joint, forward, down] in metres. */
  this.fx=fx;this.fy=fy;
  this.reflex=this.infected?null:this.duck?[[J.head,.05,.11],[J.chest,.03,.07],[J.lSh,.02,.06],[J.rSh,.02,.06],[J.pelvis,0,.05],[J.lHa,0,.06],[J.rHa,0,.06],[J.butt,0,.06],[J.muzzle,0,.08]]:
   this.region==='chest'||this.region==='abdomen'?[[J.head,.1,.12],[J.chest,.07,.07],[J.lSh,.05,.06],[J.rSh,.05,.06],[J.pelvis,-.02,.05]]:null;
  this.reflexFor=this.duck?.38:.5;
 }
 /* The animated pose this frame: where the muscles are pulling him back to. */
 target(pose     ){this.T.set(pose);}
 /* How hard joint j is held now. */
 hold(j     ){
  if(this.infected)return REACT.hold[j]*REACT.scale*(this.limp&&this.limp.includes(j)?.05:1);
  let k=REACT.hold[j]*REACT.scale*(1-this.shock*Math.exp(-this.t/REACT.shockTau));
  const t=this.t;
  if(this.region==='legs'&&!this.duck&&t<.55){const kn=this.side==='l'?J.lKn:J.rKn;if(j===kn)k*=.15;if(j===J.pelvis)k*=.5;}
  if(this.region==='arms'&&!this.duck&&t<.7){const s=this.side==='l'?[J.lEl,J.lHa]:[J.rEl,J.rHa];if(s.includes(j))k*=.08;if(j===J.muzzle||j===J.butt)k*=.3;}
  if((this.region==='chest'||this.region==='abdomen')&&!this.duck&&t<.5&&(j===J.chest||j===J.head))k*=.55;
  return k;
 }
 under(i     ,x     ,y     ){return Ragdoll.prototype.under.call(this,i,x,y);}
 step(dt     ){
  if(this.done)return;
  const steps=Math.min(240,Math.round(dt/SUB));
  for(let s=0;s<steps&&!this.done;s++)this.substep();
 }
 substep(){
  this.t+=SUB;if(++this.grAt>=GROUND.often){this.grAt=0;this.gr.fill(NaN);}
  const P=this.p,Q=this.q,T=this.T,n=this.n;
  for(let i=0;i<n;i++)HELD[i]=this.hold(i);
  for(let i=0;i<n;i++){
   const o=i*3,vx=(P[o]-Q[o])*.985,vy=(P[o+1]-Q[o+1])*.985,vz=(P[o+2]-Q[o+2])*.985;
   Q[o]=P[o];Q[o+1]=P[o+1];Q[o+2]=P[o+2];
   P[o]+=vx;P[o+1]+=vy;P[o+2]+=vz-G*SUB*SUB;
  }
  const H=this.hand&&this.t<REACT.handFor;
  const R=this.reflex&&this.t<this.reflexFor?this.reflex:null,rf=R?Math.sin(Math.PI*this.t/this.reflexFor):0;
  for(let it=0;it<4;it++){
   /* The muscles: every joint toward the pose, at its hold. The feet are where they are planted. */
   for(let i=0;i<n;i++){
    if(i===J.lFo||i===J.rFo)continue;
    if(H&&i===this.hand)continue;
    const o=i*3,k=HELD[i],qs=REACT.qShare;
    let tx=T[o],ty=T[o+1],tz=T[o+2];
    if(R)for(const r of R)if(r[0]===i){tx+=this.fx*r[1]*rf;ty+=this.fy*r[1]*rf;tz-=r[2]*rf;}
    const dx=(tx-P[o])*k,dy=(ty-P[o+1])*k,dz=(tz-P[o+2])*k;
    P[o]+=dx;P[o+1]+=dy;P[o+2]+=dz;Q[o]+=dx*qs;Q[o+1]+=dy*qs;Q[o+2]+=dz*qs;
   }
   if(H){
    /* The hand on the wound: the front of the trunk over it. */
    const w=this.region==='abdomen'?J.pelvis:J.chest,o=this.hand*3;
    const fx=Math.cos(this.facing),fy=Math.sin(this.facing);
    const tx=P[w*3]+fx*.12,ty=P[w*3+1]+fy*.12,tz=P[w*3+2]+(w===J.pelvis?.12:-.05);
    P[o]+=(tx-P[o])*.3;P[o+1]+=(ty-P[o+1])*.3;P[o+2]+=(tz-P[o+2])*.3;
   }
   this.feet();
   for(const [a,b,rest] of this.cons){
    const ao=a*3,bo=b*3,dx=P[bo]-P[ao],dy=P[bo+1]-P[ao+1],dz=P[bo+2]-P[ao+2],l=Math.hypot(dx,dy,dz)||1e-6;
    const wa=1/MASS[a],wb=1/MASS[b],diff=(l-rest)/(l*(wa+wb));
    P[ao]+=dx*diff*wa;P[ao+1]+=dy*diff*wa;P[ao+2]+=dz*diff*wa;
    P[bo]-=dx*diff*wb;P[bo+1]-=dy*diff*wb;P[bo+2]-=dz*diff*wb;
   }
   for(let i=0;i<n;i++){const o=i*3,gz=this.under(i,P[o],P[o+1])+RADIUS[i]*.5;if(P[o+2]<gz){P[o+2]=gz;if(Q[o+2]<gz)Q[o+2]=gz;}}
  }
  if(this.t>this.dur+REACT.blend)this.done=true;
 }
 /* The feet stay planted; one left too far behind where the pose has it is picked up and put down there. */
 feet(){
  const P=this.p,T=this.T;
  if(this.swing){
   const w=this.swing,s=Math.min(1,(this.t-w.t0)/w.dur),f=w.f,o=f*3;
   const x=w.from[0]+(T[o]-w.from[0])*s,y=w.from[1]+(T[o+1]-w.from[1])*s;
   const z=Math.max(T[o+2],this.heightAt(x,y)+RADIUS[f])+Math.sin(Math.PI*s)*.1;
   P[o]=x;P[o+1]=y;P[o+2]=z;
   if(s>=1){this.plant[f]=[T[o],T[o+1],T[o+2]];this.swing=null;}
  }
  for(const f of [J.lFo,J.rFo]){
   if(this.swing&&this.swing.f===f)continue;
   const o=f*3,pl=this.plant[f];P[o]=pl[0];P[o+1]=pl[1];P[o+2]=pl[2];
  }
  if(this.swing)return;
  /* Which foot is furthest from where it should be — and a leg that has just been hit is not the one he
     steps with if the other will do. */
  let worst=null,wd=REACT.stepAt;
  for(const f of [J.lFo,J.rFo]){
   const o=f*3,d=Math.hypot(T[o]-this.plant[f][0],T[o+1]-this.plant[f][1]);
   const bad=this.region==='legs'&&!this.duck&&this.t<.5&&(this.side==='l'?f===J.lFo:f===J.rFo);
   if(d*(bad?.6:1)>wd){wd=d;worst=f;}
  }
  if(worst!=null){const pl=this.plant[worst];this.swing={f:worst,from:[pl[0],pl[1],pl[2]],t0:this.t,dur:REACT.stepFor[0]+this.rand()*(REACT.stepFor[1]-REACT.stepFor[0])};}
 }
 /* What is drawn: the body, and over the last of it the pose taking him back. */
 pose(){
  const w=Math.max(0,Math.min(1,(this.t-this.dur)/REACT.blend)),e=w*w*(3-2*w);
  const P=this.p,T=this.T,O=this.out;
  for(let i=0;i<O.length;i++)O[i]=P[i]+(T[i]-P[i])*e;
  return O;
 }
 /* Where his head is drawn against where the pose has it: for the eye of a man being watched. */
 headOffset(){
  const O=this.pose(),T=this.T,o=J.head*3;
  return[O[o]-T[o],O[o+1]-T[o+1],O[o+2]-T[o+2]];
 }
}

/* Weight and flinch 7.126: the gun's own weight in his hands as he moves. Film of men walking, running and turning with
   their weapons (cinder-vids H3, H5c, E7) shows the muzzle dipping at every footfall and lagging a quick turn, a heavy
   gun more than a light one. The gun is a body held in his hands on springs (his hold: stiff on his cheek, loose in one
   hand at a sprint, a machine gun's sling and both arms stiffer), the hands going where his body takes them:
     yaw:    the gun's direction follows his trunk's on the spring, damped against it, so a quick turn leaves it behind
             and it swings past as he stops
     pitch:  his hips rise and fall twice a stride (hipsAt: bob, at the stride's own rate), and the gun's
             centre of mass, ahead of his right hand by d, is pushed the other way by that acceleration a_z:
                 I th'' = -k th - c th' - M d a_z,   I = M (d^2 + L^2/12) about his hand, k his hold
   so the muzzle dips as his heel strikes and comes up as he rises, at a stride's rate, more for a heavy gun and a loose
   hold. EST throughout: the holds' stiffness (N m/rad) and their damping; d the centre of mass at 0.45 of the length. */
const gwWrap=(a     )=>{a=(a+Math.PI)%(Math.PI*2);if(a<0)a+=Math.PI*2;return a-Math.PI;};
const GUN_HOLD     ={on:true,k:{aim:150,high:110,port:90,low:70,patrol:60,act:45,trail:22,sprint:25},z:.55,mg:1.8,limY:.45,limP:.3};
/* m: his drawn motion (the springs' state is kept on it; m.stride how far into his stride he is); o: {u, carry, trunk0,
   trunk1, gp0, gp1, dt, mass(u), strength(u)}, the trunk's facing and the gait's phase at the last drawing and this one */
function gunWeight(m     ,o     ){
 const u=o.u,carry=o.carry,trunk0=o.trunk0,trunk1=o.trunk1,gp0=o.gp0,gp1=o.gp1,dt=o.dt;
 const prone=u.posture==='prone',g=gunOf(u.weapon,u.weaponId);
 if(!GUN_HOLD.on||prone||!g||g.cls==='pistol'||g.cls==='tube'||carry==='hang'||carry==='back'||carry==='none'){
  m.gy=trunk1;m.gyv=0;m.gpo=0;m.gpov=0;m.gunY=0;m.gunP=0;return;
 }
 /* (From life 7.336) no time since he was last drawn (the same step drawn again, a battle stopped): the gun where it was.
    This used to put it back on his trunk's line, so stopping the battle straightened every weapon, and a second
    picture of one step undid the swing of the first. */
 if(!(dt>0)){if(m.gy==null){m.gy=trunk1;m.gyv=0;m.gpo=0;m.gpov=0;m.gunY=0;m.gunP=0;}return;}
 const M=o.mass(u)||3.6;
 const d=Math.max(.05,.45*g.len-g.grip),I=M*(d*d+g.len*g.len/12);
 const str=Math.min(1.6,Math.max(.5,o.strength(u)||1));
 const sprint=u.pace==='sprint'&&!!(u.path&&u.path.length);
 const k=(GUN_HOLD.k[sprint&&carry!=='aim'?'sprint':carry]||GUN_HOLD.k.patrol)*str*(g.cls==='mg'?GUN_HOLD.mg:1);
 const w=Math.sqrt(k/I),z=GUN_HOLD.z;
 if(m.gy==null){m.gy=trunk1;m.gyv=0;m.gpo=0;m.gpov=0;}
 /* his hips' vertical acceleration, two steps a stride: the drawn gait's own (hipsAt), at the rate the drawn stride runs */
 const G=u.posture==='crouch'?GAIT.crouch:(GAIT[u.pace]||GAIT.walk),runs=u.pace==='run'||u.pace==='sprint';
 const ss=Math.max(0,Math.min(1,m.stride||0)),step=((gp1-gp0)%1+1)%1,f=step/dt,w4=4*Math.PI*f,amp=G.bob*ss*w4*w4*(runs?1:-1);
 const turn=gwWrap(trunk1-trunk0),tr=turn/dt,md=M*d/I;
 for(let t=0;t<dt;t+=1/240){
  const h=Math.min(1/240,dt-t),s=(t+h)/dt;
  const th=trunk0+turn*s,e=gwWrap(m.gy-th);
  m.gyv+=(-w*w*e-2*z*w*(m.gyv-tr))*h;m.gy+=m.gyv*h;
  const p=gp0+step*s,az=amp*Math.cos(4*Math.PI*(p-G.duty/2));
  m.gpov+=(-w*w*m.gpo-2*z*w*m.gpov-md*az)*h;m.gpo+=m.gpov*h;
 }
 const ey=gwWrap(m.gy-trunk1);
 if(Math.abs(ey)>GUN_HOLD.limY){m.gy=trunk1+Math.sign(ey)*GUN_HOLD.limY;m.gyv=tr;}
 if(Math.abs(m.gpo)>GUN_HOLD.limP){m.gpo=Math.sign(m.gpo)*GUN_HOLD.limP;m.gpov=0;}
 m.gunY=gwWrap(m.gy-trunk1);m.gunP=m.gpo;
}

/* (Clearance 7.127) A weapon's own frame, as it is drawn (gl-world.js drawWeapon) and as clearPose reads it: its axis a
   (unit, butt to muzzle), its right-hand side s and its top u = s x a, into GF (s 0-2, u 3-5). Its right side was the
   horizontal square to its axis, which for a weapon held near upright (a rifle at the port) is any way at all: a few
   degrees of lean one way or the other turned it round, and its magazine with it, into his chest. Steep, the side is his
   own right (from his facing); near level, the axis's own as before (to 44 degrees from level, as it was drawn); between,
   the one turned into the other, and never the two against each other.
   (Right-handed) Which way is right depends on the frame the numbers are in. In his own frame (forward, left, up, as the
   holds work, `own`) it is (sin f, -cos f) and the top s x a; in the world (x east, y south, z up, as the clearance and
   the drawing work) it is (-sin f, cos f) and the top a x s. One formula served both, so in the world every gun was
   drawn as its own mirror image (an AK's handle and an M4's ejection port on their left) and laid that way for the
   clearance. sg: +1 his frame, -1 the world's. */
const GF=new Float64Array(6);
function gunFrame(ax     ,ay     ,az     ,facing     ,own          ){
 const sg=own?1:-1,h=Math.hypot(ax,ay),fx=sg*Math.sin(facing||0),fy=-sg*Math.cos(facing||0);
 let sx=fx,sy=fy;
 if(h>=.2){
  const tx=sg*ay/h,ty=-sg*ax/h;
  let w=Math.max(0,Math.min(1,(h-.35)/.35));
  if(w<1&&tx*fx+ty*fy<0)w=0;
  sx=tx*w+fx*(1-w);sy=ty*w+fy*(1-w);
 }
 /* square to the axis, and unit */
 let sz=0;const d=sx*ax+sy*ay;sx-=ax*d;sy-=ay*d;sz-=az*d;
 let l=Math.hypot(sx,sy,sz);
 if(l<1e-6){sx=fx;sy=fy;sz=0;const d2=sx*ax+sy*ay;sx-=ax*d2;sy-=ay*d2;sz=-az*d2;l=Math.hypot(sx,sy,sz)||1;}
 sx/=l;sy/=l;sz/=l;
 GF[0]=sx;GF[1]=sy;GF[2]=sz;GF[3]=sg*(sy*az-sz*ay);GF[4]=sg*(sz*ax-sx*az);GF[5]=sg*(sx*ay-sy*ax);
 return GF;
}

/* ---- Clearance 7.127: nothing drawn through anything ---------------------------------------------------------------

   The drawn body is round segments (gl-world.js drawSkeleton and drawKit), and since 7.127 each is drawn at the depth of
   the round thing it is (gl-core.js SEG_FS_DEPTH), so what is inside one is hidden in it. Poses made joint by joint put
   the rifle into the chest, the support arm through the vest, a forearm through the head: over every weapon, stance,
   carry, stride, raise, swing of the gun's weight and startle, nine poses in ten had something a centimetre or more
   inside something else. Laid over the finished pose (gl-world.js poseLiving), clearPose takes it out again, the least
   it can:
     - the gun, and the hands on it, out of the trunk, the head, the hips, the thighs, the shins and the pack: on the
       sights or at the high ready turned about its butt, so the stock stays in his shoulder; otherwise moved bodily,
       each time the deepest overlap's own way out
     - each arm, its hand where it is, turned about the line from shoulder to hand (which keeps both bones' lengths) the
       least that takes the upper arm and the forearm out of the trunk, the head and the gun; the shoulder's end of the
       upper arm, where it joins the trunk, and the hand's end of the forearm, round the grip, are its own
   The trunk is the shape the drawing gives it (TRUNK_SHAPE): three round segments side by side, about 0.34 m across and
   0.22 m deep, the vest over it 0.32 by 0.25 and cut away under the arms. (Side on) Now his own: kit.ts S.trunkOf, his
   trunk by his body, his carrier's plates and cummerbund over it, read from his limbs (o.limbs.trunk); TRUNK_SHAPE is the
   standard man's in issue and his carrier, 0.33 m through it. EST throughout: the gun 5 cm thick, its magazine 17 cm hanging at 0.42 of
   its length, a hand on the gun within 7 cm of its line. (Drawn 7.135) Given the gun's model (o.caps, capsOf), the gun is
   its drawn parts each at its own width (gunCaps, gunDeep), the stick only where no model is given; a hand on the gun is
   also one within 7 cm of its box or magazine, or a firing hand within 12 cm of the line on a model with its own grip
   (o.grip), and those two hold their part rather than slide along the line. */
/* (Side on) the standard man's trunk and carrier (kit.ts S.trunkOf, the shape it returns: mid and side columns tapered
   from his pelvis to his chest, the carrier's parts [forward, left, radius at its foot and at its top, from, to]); the old
   figure's until kit.ts is there, and whenever S.trunkModel is off. Worked out again when the switch is changed. */
const TRUNK_SHAPE     ={mid:[.22,.22],side:[.17,.17],spread:.065,front:.11,back:.11,seat:.11,
 vest:{front:.139,back:.111,from:.3,to:.93,sideTo:.75,parts:[[.014,0,.125,.125,.3,.93],[.004,.06,.1,.1,.3,.75],[.004,-.06,.1,.1,.3,.75]]},vestKeep:null};
let TRUNK_ON     =null;
function trunkStd(){
 const S=root.CinderSim&&root.CinderSim.Simulation,TM=S&&S.trunkModel,B=S&&S.bodySizeModel;
 const on=!!(TM&&TM.on&&S.trunkOf&&B&&B.standard);if(on===TRUNK_ON)return TRUNK_SHAPE;TRUNK_ON=on;
 if(S&&S.trunkOf&&B&&B.standard)S.trunkOf(B.standard,'issue',true,TRUNK_SHAPE);
 return TRUNK_SHAPE;
}
trunkStd();
const CLEAR={on:true,cheap:true,gun:.025,mag:.02,magLen:.17,magAt:.42,stock:.1,cheek:.35,tube:.24,tubeOut:.08,upper:.05,fore:.0425,head:.125,
 hips:.085,thigh:.065,shin:.055,pack:.14,margin:.005,iter:5,hold:.07,gripHold:.12,turn:.35,soft:.015,tubeR:.04,sh:.28,
 slide:[.05,.1,.15,.2,.25,-.05,-.1],relax:.06,relaxGrip:.01,
 steps:[0,.26,-.26,.52,-.52,.79,-.79,1.05,-1.05,1.31,-1.31,1.57,-1.57,1.83,-1.83,2.09,-2.09,2.36,-2.36,2.62,-2.62]};
/* (Known already 7.357) CLEAR.cheap: the tests that cannot change the answer passed over, and what is known not worked out
   again (deepest, partsPen, armPen, elbowClear, clearPose tryAt); false works everything out as before, to the same pose */
/* closest points of segments p-q and r-s (Ericson 5.1.9), into CP (a on the first, b on the second); the distance.
   (Dressed) CPT: how far along r-s its point is (0 at r, 1 at s), for a tapered capsule's radius there. */
const CP=new Float64Array(6);let CPT=0;
function closestSS(px     ,py     ,pz     ,qx     ,qy     ,qz     ,rx     ,ry     ,rz     ,sx     ,sy     ,sz     ){
 const d1x=qx-px,d1y=qy-py,d1z=qz-pz,d2x=sx-rx,d2y=sy-ry,d2z=sz-rz,wx=px-rx,wy=py-ry,wz=pz-rz;
 const a=d1x*d1x+d1y*d1y+d1z*d1z,e=d2x*d2x+d2y*d2y+d2z*d2z,f=d2x*wx+d2y*wy+d2z*wz;
 let s=0,t=0;
 if(a<=1e-12&&e<=1e-12){s=0;t=0;}
 else if(a<=1e-12){s=0;t=Math.min(1,Math.max(0,f/e));}
 else{
  const c=d1x*wx+d1y*wy+d1z*wz;
  if(e<=1e-12){t=0;s=Math.min(1,Math.max(0,-c/a));}
  else{
   const b=d1x*d2x+d1y*d2y+d1z*d2z,den=a*e-b*b;
   s=den>1e-12?Math.min(1,Math.max(0,(b*f-c*e)/den)):0;
   t=(b*s+f)/e;
   if(t<0){t=0;s=Math.min(1,Math.max(0,-c/a));}else if(t>1){t=1;s=Math.min(1,Math.max(0,(b-c)/a));}
  }
 }
 CP[0]=px+d1x*s;CP[1]=py+d1y*s;CP[2]=pz+d1z*s;CP[3]=rx+d2x*t;CP[4]=ry+d2y*t;CP[5]=rz+d2z*t;CPT=t;
 return Math.hypot(CP[0]-CP[3],CP[1]-CP[4],CP[2]-CP[5]);
}
/* the body's capsules, as drawn: 8 numbers each (two ends, the radius at each: (Dressed) a limb tapers as it is drawn,
   gl-world.js drawSkeleton, kit.js S.limbsOf) */
const OB=new Float64Array(18*8),OBK       =[];   // OBK: what each is ('v' trunk, 'h' head, 'l' leg, 'p' pack)
let OBN=0;
/* (Known already 7.357) and each as a ball round it, for deepest: its middle, half its length, its widest
   radius (OBX); and its kind as a bit (OBB, KBIT) */
const OBX=new Float64Array(18*5),OBB=new Uint8Array(18),KBIT     ={v:1,h:2,l:4,p:8};
function ob(k     ,x0     ,y0     ,z0     ,x1     ,y1     ,z1     ,r     ,r1      ){const i=OBN*8;OB[i]=x0;OB[i+1]=y0;OB[i+2]=z0;OB[i+3]=x1;OB[i+4]=y1;OB[i+5]=z1;OB[i+6]=r;OB[i+7]=r1==null?r:r1;OBK[OBN]=k;
 const c=OBN*5;OBX[c]=(x0+x1)/2;OBX[c+1]=(y0+y1)/2;OBX[c+2]=(z0+z1)/2;OBX[c+3]=Math.hypot(x1-x0,y1-y0,z1-z0)/2;OBX[c+4]=Math.max(OB[i+6],OB[i+7]);OBB[OBN]=KBIT[k]||0;
 OBN++;}
/* an obstacle's radius where the last closestSS put its point on it */
const obR=(o     )=>OB[o+6]+(OB[o+7]-OB[o+6])*CPT;
const TF=new Float64Array(10);   // the trunk's frame: up (0-2), left (3-5), forward (6-8), its length (9)
function trunkFrame(out     ){
 const pi=J.pelvis*3,ci=J.chest*3;
 let ux=out[ci]-out[pi],uy=out[ci+1]-out[pi+1],uz=out[ci+2]-out[pi+2];const tl=Math.hypot(ux,uy,uz)||1;ux/=tl;uy/=tl;uz/=tl;
 let lx=out[J.lSh*3]-out[J.rSh*3],ly=out[J.lSh*3+1]-out[J.rSh*3+1],lz=out[J.lSh*3+2]-out[J.rSh*3+2];
 const dp=lx*ux+ly*uy+lz*uz;lx-=ux*dp;ly-=uy*dp;lz-=uz*dp;const ll=Math.hypot(lx,ly,lz)||1;lx/=ll;ly/=ll;lz/=ll;
 /* (Right-handed) his front: up x left in this world (x east, y south); left x up is his back */
 TF[0]=ux;TF[1]=uy;TF[2]=uz;TF[3]=lx;TF[4]=ly;TF[5]=lz;TF[6]=uy*lz-uz*ly;TF[7]=uz*lx-ux*lz;TF[8]=ux*ly-uy*lx;TF[9]=tl;
}
function bodyObstacles(out     ,pack     ,lim      ,trunkOnly          ){
 OBN=0;trunkFrame(out);
 /* (Side on) his own trunk and carrier (lim.trunk: kit.ts S.trunkOf), else the standard man's in his; switched off
    (S.trunkModel), the old figure's for every man, its carrier on him whatever he wears, as before */
 const S0=root.CinderSim&&root.CinderSim.Simulation,TMo=S0&&S0.trunkModel,off=!!(TMo&&!TMo.on);
 const TR=off?TMo.old:lim&&lim.trunk||trunkStd(),V=TR.vest,pi=J.pelvis*3,px=out[pi],py=out[pi+1],pz=out[pi+2],tl=TF[9];
 const at=(F     ,L     ,U     ,k     )=>{const x=px+TF[6]*F+TF[3]*L+TF[0]*U,y=py+TF[7]*F+TF[4]*L+TF[1]*U,z=pz+TF[8]*F+TF[5]*L+TF[2]*U;return k===0?x:k===1?y:z;};
 if(V)for(const q of V.parts)ob('v',at(q[0],q[1],tl*q[4],0),at(q[0],q[1],tl*q[4],1),at(q[0],q[1],tl*q[4],2),at(q[0],q[1],tl*q[5],0),at(q[0],q[1],tl*q[5],1),at(q[0],q[1],tl*q[5],2),q[2],q[3]);
 /* the trunk itself, his three columns, below the carrier down to his hips, or to his chest with none on: each its radius at
    its foot and where it is cut off */
 const top=V?V.from:1,mt=TR.mid[0]+(TR.mid[1]-TR.mid[0])*top,st=TR.side[0]+(TR.side[1]-TR.side[0])*top;
 ob('v',px,py,pz,at(0,0,tl*top,0),at(0,0,tl*top,1),at(0,0,tl*top,2),TR.mid[0]/2,mt/2);
 if(!off)for(const L of [TR.spread,-TR.spread])ob('v',at(0,L,0,0),at(0,L,0,1),at(0,L,0,2),at(0,L,tl*top,0),at(0,L,tl*top,1),at(0,L,tl*top,2),TR.side[0]/2,st/2);
 /* (On the plate 7.256) his trunk and carrier alone, for his stock to rest on (restOnCarrier) */
 if(trunkOnly)return;
 const hi=J.head*3;ob('h',out[hi],out[hi+1],out[hi+2],out[hi],out[hi+1],out[hi+2],CLEAR.head);
 const seg=(k     ,a     ,b     ,r     ,r1      )=>ob(k,out[a*3],out[a*3+1],out[a*3+2],out[b*3],out[b*3+1],out[b*3+2],r,r1);
 /* (Dressed) his legs as thick as they are drawn (lim: kit.js S.limbsOf, m across), the thigh and the shin each tapered;
    without them the standard figure's radii, as before */
 if(lim){
  seg('l',J.lHi,J.rHi,lim.hips/2);
  seg('l',J.lHi,J.lKn,lim.thigh[0]/2,lim.thigh[1]/2);seg('l',J.rHi,J.rKn,lim.thigh[0]/2,lim.thigh[1]/2);
  seg('l',J.lKn,J.lFo,lim.shin[0]/2,lim.shin[1]/2);seg('l',J.rKn,J.rFo,lim.shin[0]/2,lim.shin[1]/2);
 }else{
  seg('l',J.lHi,J.rHi,CLEAR.hips);seg('l',J.lHi,J.lKn,CLEAR.thigh);seg('l',J.rHi,J.rKn,CLEAR.thigh);
  seg('l',J.lKn,J.lFo,CLEAR.shin);seg('l',J.rKn,J.rFo,CLEAR.shin);
 }
 /* his pack against his back (kit.ts KM.pack.off behind it), as drawKit draws it */
 const PKM=S0&&S0.kitModel&&S0.kitModel.pack,pb=off?-.155:-((V?V.back:TR.back)+(PKM&&PKM.off!=null?PKM.off:.045));
 if(pack)ob('p',at(pb,0,tl*.45,0),at(pb,0,tl*.45,1),at(pb,0,tl*.45,2),at(pb,0,tl*1.02,0),at(pb,0,tl*1.02,1),at(pb,0,tl*1.02,2),CLEAR.pack);
}
/* the deepest overlap of capsule a-b (radius r) with the body's (those of the kinds in `kinds`): its depth, and in PUSH
   the way out (unit) and the point on a-b where it is (3-5) */
const PUSH=new Float64Array(6);
/* (Known already 7.357) Most of a picture's script was this test, run against every capsule of the body
   for every turn of an elbow tried. A capsule that cannot be the deepest is passed over: no two points of two segments
   are nearer than their middles' distance less both half-lengths (the triangle inequality), so a capsule whose
   overlap at that nearest could not pass the deepest found so far is not tested. What is returned, and PUSH, are what
   testing every capsule gave, to the bit (the 0.1 micrometre spare is many times the arithmetic's rounding). */
const KMASK     ={};
function kindsMask(kinds        ){let m=KMASK[kinds];if(m===undefined){m=0;for(const c of kinds)m|=KBIT[c]||0;KMASK[kinds]=m;}return m;}
function deepest(ax     ,ay     ,az     ,bx     ,by     ,bz     ,r     ,kinds     ){
 let worst=-1;
 const km=kindsMask(kinds),mx=(ax+bx)/2,my=(ay+by)/2,mz=(az+bz)/2,h=r+Math.hypot(bx-ax,by-ay,bz-az)/2,ch=CLEAR.cheap;
 for(let i=0;i<OBN;i++){
  if(!(OBB[i]&km))continue;
  const c=i*5,dx=OBX[c]-mx,dy=OBX[c+1]-my,dz=OBX[c+2]-mz;
  if(ch&&h+OBX[c+3]+OBX[c+4]-Math.sqrt(dx*dx+dy*dy+dz*dz)<worst-1e-7)continue;
  const o=i*8,d=closestSS(ax,ay,az,bx,by,bz,OB[o],OB[o+1],OB[o+2],OB[o+3],OB[o+4],OB[o+5]),pen=r+obR(o)-d;
  if(pen>worst){
   worst=pen;
   let nx=CP[0]-CP[3],ny=CP[1]-CP[4],nz=CP[2]-CP[5];const nl=Math.hypot(nx,ny,nz);
   if(nl>1e-6){nx/=nl;ny/=nl;nz/=nl;}else if(OBK[i]==='v'){nx=TF[6];ny=TF[7];nz=TF[8];}else{nx=0;ny=0;nz=1;}
   PUSH[0]=nx;PUSH[1]=ny;PUSH[2]=nz;PUSH[3]=CP[0];PUSH[4]=CP[1];PUSH[5]=CP[2];
  }
 }
 return worst;
}
/* turn point j about the line through (cx, cy, cz) along unit (kx, ky, kz) by angle a (Rodrigues) */
function turnAbout(out     ,j     ,cx     ,cy     ,cz     ,kx     ,ky     ,kz     ,c     ,s     ){
 const i=j*3,vx=out[i]-cx,vy=out[i+1]-cy,vz=out[i+2]-cz,d=kx*vx+ky*vy+kz*vz;
 out[i]=cx+vx*c+(ky*vz-kz*vy)*s+kx*d*(1-c);out[i+1]=cy+vy*c+(kz*vx-kx*vz)*s+ky*d*(1-c);out[i+2]=cz+vz*c+(kx*vy-ky*vx)*s+kz*d*(1-c);
}
const GUNK='vlp',HEADK='h',ARMK='vh';
const POLE=new Float64Array(3);
const ARMLEN=new Float64Array(4);   // the upper arm and forearm, left then right, as the pose made them
const ON=new Uint8Array(2);   // the left hand on the gun, the right
const MAG=new Float64Array(8);   // the magazine's two ends, whether there is one, its radius
/* the weapon's hanging part (its magazine, its box, a pistol's grip: o.mag [at, len, lean, width, side] in metres of a
   model o.modelL long, as gl-world.js MODELS draws it; a rifle's when none is given), where the pose has the gun now */
const MAG_RIFLE=[.42,.17,.2,.036,0];
function magAt(out     ,o     ){
 const B=J.butt*3,M=J.muzzle*3,bx=out[B],by=out[B+1],bz=out[B+2];
 let ax=out[M]-bx,ay=out[M+1]-by,az=out[M+2]-bz;const L=Math.hypot(ax,ay,az)||1;ax/=L;ay/=L;az/=L;
 const m=o.mag||MAG_RIFLE,k=o.mag&&o.modelL?L/o.modelL:1,G=gunFrame(ax,ay,az,o.facing);
 const t0=m[0]*k,t1=(m[0]+m[2]*m[1])*k,d0=.015,d1=.015+m[1],sd=m[4]||0;
 MAG[0]=bx+ax*t0-G[3]*d0-G[0]*sd;MAG[1]=by+ay*t0-G[4]*d0-G[1]*sd;MAG[2]=bz+az*t0-G[5]*d0-G[2]*sd;
 MAG[3]=bx+ax*t1-G[3]*d1-G[0]*sd;MAG[4]=by+ay*t1-G[4]*d1-G[1]*sd;MAG[5]=bz+az*t1-G[5]*d1-G[2]*sd;MAG[7]=m[3]/2;
 return true;
}
/* (Drawn 7.135) The gun as its model draws it (MODELS), for the clearance: each long part (W_) a round segment of its own
   width, at its own place under the bore (dn) and to its left (sd), along the gun as it is held (k: the pose's length over
   the model's; drawWeapon's frame and scale), past the muzzle joint where the model goes past it (an RPG's warhead, 23 cm);
   a part that turns (a rotary gun's barrels) is left to the gun's line. The stick it replaces was 5 cm thick from 10 cm
   ahead of the butt to the muzzle joint, on the bore: the M240B's receiver is drawn 8 cm thick and a stock 2 to 3 cm under
   the bore, and an arm the stick cleared lay in the receiver or the stock as drawn (4,104 of the 26,163 poses of the
   as-drawn sweep at Gunners 7.131). capsOf: a model's parts once (along from, along to, radius, under, left: 5 numbers a
   part); gunCaps: where the pose has them now, from `from` metres along, into GC (two ends and a radius: 7 a part). */
const CAPS_OF=new Map();
function capsOf(key     ){
 let c=CAPS_OF.get(key);if(c)return c;
 const P=(MODELS[key]||[]).filter((q     )=>!q.drop&&q.spin==null);
 c=new Float64Array(P.length*5);
 P.forEach((q     ,i     )=>{c[i*5]=q.a;c[i*5+1]=q.b;c[i*5+2]=q.w/2;c[i*5+3]=q.dn||0;c[i*5+4]=q.sd||0;});
 CAPS_OF.set(key,c);return c;
}
/* GB: one round segment holding every part laid out (the bore from the first part's start to the last one's end, its
   radius the farthest any part's skin is from the bore), so that a body's capsule clear of it is clear of every part and
   the parts need not be asked: what a part overlaps by can never be more than what this does */
const GC=new Float64Array(16*7),GB=new Float64Array(7);let GCN=0;
/* (Known already 7.357) and each part as a ball round it, for partsPen: its middle and half its length */
const GCX=new Float64Array(16*4);
function gunCaps(out     ,o     ,from     ){
 const B=J.butt*3,M=J.muzzle*3,bx=out[B],by=out[B+1],bz=out[B+2],c=o.caps;
 let ax=out[M]-bx,ay=out[M+1]-by,az=out[M+2]-bz;const L=Math.hypot(ax,ay,az)||1;ax/=L;ay/=L;az/=L;
 const F=gunFrame(ax,ay,az,o.facing),sx=F[0],sy=F[1],sz=F[2],ux=F[3],uy=F[4],uz=F[5],k=L/(o.modelL||L);
 GCN=0;let lo=1e9,hi=-1e9,R=0;
 for(let i=0;i+4<c.length&&GCN<16;i+=5){
  const t0=Math.max(c[i]*k,from),t1=c[i+1]*k;if(t1<=t0)continue;
  const dn=c[i+3],sd=c[i+4],ox=-ux*dn-sx*sd,oy=-uy*dn-sy*sd,oz=-uz*dn-sz*sd,j=GCN*7;
  GC[j]=bx+ax*t0+ox;GC[j+1]=by+ay*t0+oy;GC[j+2]=bz+az*t0+oz;GC[j+3]=bx+ax*t1+ox;GC[j+4]=by+ay*t1+oy;GC[j+5]=bz+az*t1+oz;GC[j+6]=c[i+2];
  const q=GCN*4;GCX[q]=(GC[j]+GC[j+3])/2;GCX[q+1]=(GC[j+1]+GC[j+4])/2;GCX[q+2]=(GC[j+2]+GC[j+5])/2;GCX[q+3]=Math.hypot(GC[j+3]-GC[j],GC[j+4]-GC[j+1],GC[j+5]-GC[j+2])/2;
  if(t0<lo)lo=t0;if(t1>hi)hi=t1;R=Math.max(R,c[i+2]+Math.hypot(dn,sd));
  GCN++;
 }
 if(GCN){GB[0]=bx+ax*lo;GB[1]=by+ay*lo;GB[2]=bz+az*lo;GB[3]=bx+ax*hi;GB[4]=by+ay*hi;GB[5]=bz+az*hi;GB[6]=R;}
 return GCN;
}
/* the deepest overlap of the gun from `from` metres along with the body's capsules of `kinds`: each drawn part when the
   model is given (o.caps), else the stick of radius r; PUSH as deepest leaves it (the way out, and the point on the
   part), for the deepest. A body's capsule the whole gun's bound (GB) overlaps by no more than the deepest found so far,
   or not at all, is passed over: nothing is decided below the margin, so what it answers is the same, sooner. */
function gunDeep(out     ,o     ,from     ,r     ,kinds     ){
 const B=J.butt*3,M=J.muzzle*3;
 if(!o.caps){
  const bx=out[B],by=out[B+1],bz=out[B+2];let ax=out[M]-bx,ay=out[M+1]-by,az=out[M+2]-bz;const L=Math.hypot(ax,ay,az)||1;ax/=L;ay/=L;az/=L;
  return deepest(bx+ax*from,by+ay*from,bz+az*from,out[M],out[M+1],out[M+2],r,kinds);
 }
 const n=gunCaps(out,o,from);let worst=-1;
 if(!n)return worst;
 for(let i=0;i<OBN;i++){
  if(kinds.indexOf(OBK[i])<0)continue;
  const ob=i*8,ro=Math.max(OB[ob+6],OB[ob+7]);
  if(GB[6]+ro-closestSS(GB[0],GB[1],GB[2],GB[3],GB[4],GB[5],OB[ob],OB[ob+1],OB[ob+2],OB[ob+3],OB[ob+4],OB[ob+5])<=Math.max(worst,0))continue;
  for(let p=0;p<n;p++){
   const j=p*7,d=closestSS(GC[j],GC[j+1],GC[j+2],GC[j+3],GC[j+4],GC[j+5],OB[ob],OB[ob+1],OB[ob+2],OB[ob+3],OB[ob+4],OB[ob+5]),pen=GC[j+6]+obR(ob)-d;
   if(pen>worst){
    worst=pen;
    let nx=CP[0]-CP[3],ny=CP[1]-CP[4],nz=CP[2]-CP[5];const nl=Math.hypot(nx,ny,nz);
    if(nl>1e-6){nx/=nl;ny/=nl;nz/=nl;}else if(OBK[i]==='v'){nx=TF[6];ny=TF[7];nz=TF[8];}else{nx=0;ny=0;nz=1;}
    PUSH[0]=nx;PUSH[1]=ny;PUSH[2]=nz;PUSH[3]=CP[0];PUSH[4]=CP[1];PUSH[5]=CP[2];
   }
  }
 }
 return worst;
}
/* (Dressed) the limbs the clearance under way keeps things out of (bodyObstacles, armPen): his own as drawn (o.limbs,
   gl-world.ts limbsFor), or given none (the tests, a caller with no man to it) the dressed standard man's, as a figure with
   no man to it is drawn (dressed(): kit.ts S.limbsOf, kept, and worked out again only when S.dressedModel is switched);
   with the switch off or without the kit, none, and the old figure's radii (CLEAR). Set here, not in the caller's o. */
let CL_LIM     =null;
/* (From life 7.336) how many pictures' worth of the way back toward his own pose this asking makes (clearPose) */
let CL_REL=1;
/* (Openings) his head moved, and the ball it is here with it */
function headOver(out     ,x        ,y        ,z        ){
 const h=J.head*3;out[h]+=x;out[h+1]+=y;out[h+2]+=z;
 for(let i=0;i<OBN;i++)if(OBK[i]==='h'){const j=i*8,c=i*5;for(const k of [0,3]){OB[j+k]+=x;OB[j+k+1]+=y;OB[j+k+2]+=z;}OBX[c]+=x;OBX[c+1]+=y;OBX[c+2]+=z;}
}
/* o: {L (the gun's length), aiming (on the sights or the high ready: the stock in his shoulder), tube (a launcher on the
   shoulder), held (the gun in his hands), pack, facing, limbs (his, kit.ts S.limbsOf)}. Returns the deepest overlap left
   (m), for the tests. */
function clearPose(out     ,o     ){
 if(!CLEAR.on)return 0;
 CL_LIM=o.limbs||dressed();
 bodyObstacles(out,o.pack,CL_LIM);
 let left=0;ON[0]=0;ON[1]=0;
 const B=J.butt*3,M=J.muzzle*3;
 /* each arm's bones as the pose made them, before a hand moves with the gun */
 for(let k=0;k<2;k++){const s=(k?J.rSh:J.lSh)*3,e=(k?J.rEl:J.lEl)*3,h=(k?J.rHa:J.lHa)*3;
  ARMLEN[k*2]=Math.hypot(out[e]-out[s],out[e+1]-out[s+1],out[e+2]-out[s+2]);ARMLEN[k*2+1]=Math.hypot(out[h]-out[e],out[h+1]-out[e+1],out[h+2]-out[e+2]);}
 if(o.held){
  /* which hands are on it: within a hand's breadth of its line; (Drawn 7.135) or of its box or magazine as drawn, as a
     gunner's hand under his box is (Gunners 7.131, 17 cm off the line), which went on clearing as if it held nothing. A
     hand on the line may shift along it (1); one on the model's own pistol grip (o.grip) or under the box holds that
     part and stays on it (2) */
  const hasMag=!o.tube&&o.caps&&magAt(out,o);
  let laid=0;   // how far an aimed launcher has been laid out on his shoulder (m)
  for(let k=0;k<2;k++){
   const h=(k?J.rHa:J.lHa)*3,hx=out[h],hy=out[h+1],hz=out[h+2];
   const dl=closestSS(out[B],out[B+1],out[B+2],out[M],out[M+1],out[M+2],hx,hy,hz,hx,hy,hz);
   const grip=k===1&&!!o.grip&&dl<CLEAR.gripHold,line=dl<CLEAR.hold;   // the drawn grips hang to 10.5 cm under the bore
   const box=!line&&!grip&&hasMag&&closestSS(MAG[0],MAG[1],MAG[2],MAG[3],MAG[4],MAG[5],hx,hy,hz,hx,hy,hz)<CLEAR.hold;
   ON[k]=grip||box?2:line?1:0;
  }
  const onL=ON[0]>0,onR=ON[1]>0;
  for(let it=0;it<CLEAR.iter;it++){
   const bx=out[B],by=out[B+1],bz=out[B+2];
   let ax=out[M]-bx,ay=out[M+1]-by,az=out[M+2]-bz;const L=Math.hypot(ax,ay,az)||1;ax/=L;ay/=L;az/=L;
   /* the gun ahead of the stock's heel (a launcher's ahead of where it sits on the shoulder): (Drawn 7.135) each part as
      it is drawn when the model is given (gunDeep), the stick otherwise */
   /* (Openings) his cheek is against an aimed one as far as CLEAR.tube ahead of where it lies on his shoulder: that was a
      share of its length, and right for the one place the tubes lay */
   const cheek=(o.sh||CLEAR.sh)+CLEAR.tube,t0=o.tube&&o.aiming?cheek:CLEAR.stock;
   const gr=o.tube?CLEAR.tubeR:CLEAR.gun;
   let worst=gunDeep(out,o,t0,gr,GUNK),px=PUSH[0],py=PUSH[1],pz=PUSH[2],cx=PUSH[3],cy=PUSH[4],cz=PUSH[5];
   /* a launcher on his shoulder: the part behind the shoulder clears his pack as well */
   let pack=false;
   if(o.tube){const w0=gunDeep(out,o,0,gr,'p');if(w0>worst){pack=true;worst=w0;px=PUSH[0];py=PUSH[1];pz=PUSH[2];cx=PUSH[3];cy=PUSH[4];cz=PUSH[5];}}
   /* the head: on the sights his cheek is on the stock; against a launcher it is wherever his head has come to along it, and
      its sight at his eye: as far as the front of his face */
   const hj=J.head*3,face=(out[hj]-bx)*ax+(out[hj+1]-by)*ay+(out[hj+2]-bz)*az+CLEAR.head;
   const th=o.aiming?(o.tube?Math.max(cheek,face):Math.min(CLEAR.cheek,.9*L)):CLEAR.stock;
   let w=gunDeep(out,o,th,gr,HEADK);
   if(w>worst){pack=false;worst=w;px=PUSH[0];py=PUSH[1];pz=PUSH[2];cx=PUSH[3];cy=PUSH[4];cz=PUSH[5];}
   /* its magazine, hanging below it (drawWeapon's frame: the gun's top square to it and to the horizontal across it) */
   if(!o.tube&&magAt(out,o)){
    w=deepest(MAG[0],MAG[1],MAG[2],MAG[3],MAG[4],MAG[5],MAG[7],GUNK+HEADK);
    if(w>worst){worst=w;px=PUSH[0];py=PUSH[1];pz=PUSH[2];cx=PUSH[3];cy=PUSH[4];cz=PUSH[5];}
   }
   if(worst<=CLEAR.margin){left=Math.max(left,0);break;}
   /* (From life 7.336) what is over the margin, and a third as much again so that it is under it in one turn, up to a
      margin clear: pushed a margin clear from the moment it was a hair over, the weapon went a centimetre at once,
      and turned about its butt that was 10 cm at the muzzle for a graze near the stock (a kneeling man at the high
      ready, his muzzle 10 cm to his right for a tenth of a second and back) */
   let d=Math.min(worst+CLEAR.margin,(worst-CLEAR.margin)*1.3);
   /* (Openings) an aimed launcher with his pack or his face in its way: he lays it further out on his shoulder, level and
      square to its own line (a push of d the way px,py,pz is d/s sideways, s the share of that way that is sideways: up, it
      left his shoulder, and down, it went into it), and his head goes over with it from his pack. Turned about his shoulder,
      as it was, it pointed up to 26 degrees off what he was aiming at. What is left past CLEAR.tubeOut (from beside his neck
      to the end of his shoulder), or is over or under it, turns it */
   const aq=Math.hypot(ax,ay)||1,s=(py*ax-px*ay)/aq;
   if(o.tube&&o.aiming&&laid<CLEAR.tubeOut&&Math.abs(s)>.3){
    const e=s<0?-1:1;px=-ay/aq*e;py=ax/aq*e;pz=0;d=Math.min(d/Math.abs(s),CLEAR.tubeOut-laid);laid+=d;
    if(pack)headOver(out,px*d,py*d,0);
   }else if(o.aiming){
    /* turned about the butt in his shoulder (a launcher about where it sits on it): the point that overlaps goes the
       way out by d */
    const pv=o.tube?(o.sh||CLEAR.sh):0,qx=bx+ax*pv,qy=by+ay*pv,qz=bz+az*pv;
    const rx=cx-qx,ry=cy-qy,rz=cz-qz,r=Math.max(.05,Math.hypot(rx,ry,rz));
    let kx=ry*pz-rz*py,ky=rz*px-rx*pz,kz=rx*py-ry*px;const kl=Math.hypot(kx,ky,kz);
    if(kl>1e-9){
     kx/=kl;ky/=kl;kz/=kl;const ang=Math.min(CLEAR.turn,d/r),c=Math.cos(ang),s=Math.sin(ang);
     turnAbout(out,J.muzzle,qx,qy,qz,kx,ky,kz,c,s);if(pv)turnAbout(out,J.butt,qx,qy,qz,kx,ky,kz,c,s);
     if(onL)turnAbout(out,J.lHa,qx,qy,qz,kx,ky,kz,c,s);
     if(onR)turnAbout(out,J.rHa,qx,qy,qz,kx,ky,kz,c,s);
     continue;
    }
   }
   /* moved bodily (or, shouldered, pushed straight along its own line where turning cannot help) */
   for(const j of [J.butt,J.muzzle]){const i=j*3;out[i]+=px*d;out[i+1]+=py*d;out[i+2]+=pz*d;}
   if(onL){const i=J.lHa*3;out[i]+=px*d;out[i+1]+=py*d;out[i+2]+=pz*d;}
   if(onR){const i=J.rHa*3;out[i]+=px*d;out[i+1]+=py*d;out[i+2]+=pz*d;}
   if(it===CLEAR.iter-1)left=Math.max(left,worst);
  }
  /* the magazine where the gun has come to, for the arms */
  MAG[6]=!o.tube&&magAt(out,o)?1:0;
 }else MAG[6]=0;
 /* the arms: each to its hand again from its shoulder (the hand may have moved with the gun), then its elbow turned
    about the shoulder-to-hand line the least that clears; and a hand on the gun whose arm cannot clear it that way
    shifts its grip along the gun, as a gunner's hand goes ahead of his gun's box, the nearest place it clears. What it
    did last frame it keeps while that still clears, coming back toward his own pose slowly (CLEAR.relax, relaxGrip a
    frame), so nothing jumps. (Drawn 7.135) The gun's parts as drawn, from the stock's heel on (as the sweep measures
    them), for every arm and every try; a hand holding its grip or its box (ON 2) stays where it holds */
 const mem=o.mem||null;
 /* (From life 7.336) BY THE MOMENT. What an arm did "last frame" was a picture's, and the pose of one step of the
    battle is worked out for every picture drawn of it (pose-carry.ts): the turn kept from the first picture was where
    the second began, the way back toward his own pose went by as many pictures as the screen draws, and an elbow that
    had to go round the other way did so on the second picture of a step and not the first, so one step was drawn as
    two poses, 40 cm apart at the elbow (a standing man getting down with his rifle at the port). Given the moment
    (o.now), the same moment asked again starts from what was kept before it and so gives the same pose, and the way
    back goes by the time since the last moment (CLEAR.relax and relaxGrip are a sixtieth of a second's). */
 CL_REL=1;
 if(mem&&o.now!=null){
  if(!mem.a0){mem.a0=[0,0];mem.s0=[0,0];mem.t=-1;mem.rel=1;}
  if(mem.t===o.now){mem.ang[0]=mem.a0[0];mem.ang[1]=mem.a0[1];mem.slide[0]=mem.s0[0];mem.slide[1]=mem.s0[1];CL_REL=mem.rel;}
  else{
   mem.a0[0]=mem.ang[0];mem.a0[1]=mem.ang[1];mem.s0[0]=mem.slide[0];mem.s0[1]=mem.slide[1];
   CL_REL=mem.rel=mem.t>=0&&o.now>mem.t?(o.now-mem.t)*60:1;
   mem.t=o.now;
  }
 }
 if(o.held&&o.caps)gunCaps(out,o,CLEAR.stock);
 for(const [sh,el,ha,on,side] of [[J.lSh,J.lEl,J.lHa,ON[0],0],[J.rSh,J.rEl,J.rHa,ON[1],1]]){
  const si=sh*3,ei=el*3,hi=ha*3;
  const a=ARMLEN[side*2],b=ARMLEN[side*2+1];
  const prevA=mem?mem.ang[side]:0,prevD=mem&&o.held&&on===1?mem.slide[side]:0;
  const H0x=out[hi],H0y=out[hi+1],H0z=out[hi+2];
  POLE[0]=out[ei]-out[si];POLE[1]=out[ei+1]-out[si+1];POLE[2]=out[ei+2]-out[si+2];   // the elbow's side as the pose made it, for every try
  let gx=0,gy=0,gz=0,L=1,t0=0;
  if(o.held&&on===1){const bx=out[B],by=out[B+1],bz=out[B+2];gx=out[M]-bx;gy=out[M+1]-by;gz=out[M+2]-bz;L=Math.hypot(gx,gy,gz)||1;gx/=L;gy/=L;gz/=L;t0=(H0x-bx)*gx+(H0y-by)*gy+(H0z-bz)*gz;}
  /* the hand d along the gun from where the pose put it (if it is on the gun and d keeps it on it and in reach), the arm
     solved to it, the elbow cleared; its overlap */
  /* (Known already 7.357) what each place tried gave is kept for this arm: a place asked again (the grip
     it had, after the way back did not clear; the place chosen, at the end) is put back as it was (the elbow, the hand
     and the elbow's turn), not worked out again. The same place gives the same arm to the bit, so nothing changes */
  let tried=0;
  const tryAt=(d     )=>{
   if(CLEAR.cheap)for(let i=0;i<tried;i++)if(Object.is(TRY_D[i],d)){
    if(TRY_F[i])return 1e9;
    const s=i*7;out[ei]=TRY_S[s];out[ei+1]=TRY_S[s+1];out[ei+2]=TRY_S[s+2];out[hi]=TRY_S[s+3];out[hi+1]=TRY_S[s+4];out[hi+2]=TRY_S[s+5];ELB[0]=TRY_S[s+6];
    return TRY_P[i];
   }
   const k=tried<TRY_D.length?tried++:-1;if(k>=0){TRY_D[k]=d;TRY_F[k]=1;}
   if(d&&(t0+d<CLEAR.stock||t0+d>L-.06))return 1e9;
   RX_T[0]=H0x+gx*d;RX_T[1]=H0y+gy*d;RX_T[2]=H0z+gz*d;
   if(Math.hypot(RX_T[0]-out[si],RX_T[1]-out[si+1],RX_T[2]-out[si+2])>a+b-.004&&d)return 1e9;
   armTo(out,sh,el,ha,RX_T,POLE,a,b);
   const p=elbowClear(out,sh,el,ha,o,prevA);
   if(k>=0){const s=k*7;TRY_F[k]=0;TRY_P[k]=p;TRY_S[s]=out[ei];TRY_S[s+1]=out[ei+1];TRY_S[s+2]=out[ei+2];TRY_S[s+3]=out[hi];TRY_S[s+4]=out[hi+1];TRY_S[s+5]=out[hi+2];TRY_S[s+6]=ELB[0];}
   return p;
  };
  let d=prevD,pen=tryAt(prevD);
  if(prevD&&pen<=CLEAR.margin){
   /* last frame's grip still clears: back toward where the pose had it, a little this frame, if that clears too */
   const back=prevD-Math.sign(prevD)*Math.min(Math.abs(prevD),CLEAR.relaxGrip*CL_REL),q=tryAt(back);
   if(q<=CLEAR.margin){d=back;pen=q;}else pen=tryAt(prevD);
  }
  else if(prevD){d=0;pen=tryAt(0);}
  if(pen>CLEAR.margin&&o.held&&on===1){
   let bestD=d,bestPen=pen,lo=0;
   for(const dd of CLEAR.slide){
    const p=tryAt(dd);
    if(p<bestPen-1e-4){bestPen=p;bestD=dd;}
    if(p<=CLEAR.margin){
     /* to the centimetre: between the last place on this side that overlapped and this */
     let a0=Math.sign(lo)===Math.sign(dd)?lo:0,a1=dd;
     for(let n=0;n<3;n++){const mid=(a0+a1)/2;if(tryAt(mid)<=CLEAR.margin)a1=mid;else a0=mid;}
     bestD=a1;break;
    }
    lo=dd;
   }
   d=bestD;pen=tryAt(bestD);
  }
  if(mem){mem.ang[side]=ELB[0];mem.slide[side]=d;}
  left=Math.max(left,pen>CLEAR.margin?pen:0);
 }
 return left;
}
/* an arm's elbow turned about its shoulder-to-hand line (which keeps both bones' lengths and the hand where it is) the
   least that takes it out of the trunk, the head, the gun and its magazine. Drawn every frame, so it must not jump: it
   goes the way it went last time while that way clears (prev, the turn of the last frame), and the turn is found to the
   degree by halving between the last step that overlapped and the first that cleared. Left at that turn; returns the
   overlap left, the turn in ELB[0]. */
const ELB=new Float64Array(1);
/* (Known already 7.357) the places an arm's hand was tried at (clearPose tryAt): each place, whether it was out
   of reach (nothing moved), its overlap, and the arm it left (the elbow, the hand, the elbow's turn) */
const TRY_D=new Float64Array(24),TRY_F=new Uint8Array(24),TRY_P=new Float64Array(24),TRY_S=new Float64Array(24*7);
function armPen(out     ,si     ,ei     ,hi     ,o     ,B     ,M     ,m         ,lim         ){
 const Sx=out[si],Sy=out[si+1],Sz=out[si+2],ex=out[ei],ey=out[ei+1],ez=out[ei+2];
 /* the upper arm's outer six tenths, the forearm short of the hand by 9 cm (or by half) */
 const ux0=Sx+(ex-Sx)*.4,uy0=Sy+(ey-Sy)*.4,uz0=Sz+(ez-Sz)*.4;
 const fl=Math.hypot(out[hi]-ex,out[hi+1]-ey,out[hi+2]-ez)||1,ft=Math.min(.09/fl,.45);
 const fx1=out[hi]+(ex-out[hi])*ft,fy1=out[hi+1]+(ey-out[hi+1])*ft,fz1=out[hi+2]+(ez-out[hi+2])*ft;
 /* (Dressed) his sleeves as thick as they are drawn (o.limbs, kit.js S.limbsOf, m across): the upper arm's outer six
    tenths as it is at seven tenths of the way to the elbow, the forearm as its middle; else the standard figure's. His,
    or the dressed standard man's when none were given (CL_LIM, set by clearPose) */
 const Lm=CL_LIM,RU=Lm?(Lm.upper[0]+(Lm.upper[1]-Lm.upper[0])*.7)*.5:CLEAR.upper,RF=Lm?(Lm.fore[0]+Lm.fore[1])*.25:CLEAR.fore;
 /* against the trunk and the head an arm may lie as an arm lies on a vest, its cloth giving (CLEAR.soft); against the
    gun and its magazine, nothing */
 /* (Known already 7.357) Asked (m given) only whether the arm overlaps by more than m and by no less than
    lim, as a turn tried in elbowClear's search is: what the whole overlaps by is at least what each part of it does, so
    once the parts tested settle both, the rest is not tested, and what is answered (no more than the whole) says the
    same. Asked for the overlap itself (no m), all of it is tested, as before. The upper arm first: in a search that
    fails it is what lies against his vest (measured on a skirmish's men, 2026-12-13), and the larger of two overlaps is
    the same whichever is found first. */
 const du=deepest(ux0,uy0,uz0,ex,ey,ez,RU,ARMK);
 if(m!==undefined&&du-CLEAR.soft>m&&du-CLEAR.soft>=lim )return du-CLEAR.soft;
 let pen=Math.max(du,deepest(ex,ey,ez,fx1,fy1,fz1,RF,ARMK))-CLEAR.soft;
 if(m!==undefined&&pen>m&&pen>=lim )return pen;
 if(o.held){
  if(o.caps&&GCN){
   /* (Drawn 7.135) each part of the gun as drawn (gunCaps, laid out by clearPose before the arms), a bone the gun's bound
      (GB) leaves clear passed over, as gunDeep does */
   const fl0=Math.max(pen,0);
   if(GB[6]+RU-closestSS(ux0,uy0,uz0,ex,ey,ez,GB[0],GB[1],GB[2],GB[3],GB[4],GB[5])>fl0)pen=partsPen(ux0,uy0,uz0,ex,ey,ez,RU,pen);
   if(m!==undefined&&pen>m&&pen>=lim )return pen;
   if(GB[6]+RF-closestSS(ex,ey,ez,fx1,fy1,fz1,GB[0],GB[1],GB[2],GB[3],GB[4],GB[5])>Math.max(pen,0))pen=partsPen(ex,ey,ez,fx1,fy1,fz1,RF,pen);
  }else if(!o.caps){
   const g0x=out[B]+(out[M]-out[B])*.12,g0y=out[B+1]+(out[M+1]-out[B+1])*.12,g0z=out[B+2]+(out[M+2]-out[B+2])*.12,gr=o.tube?CLEAR.tubeR:CLEAR.gun;
   pen=Math.max(pen,gr+RU-closestSS(ux0,uy0,uz0,ex,ey,ez,g0x,g0y,g0z,out[M],out[M+1],out[M+2]),
    gr+RF-closestSS(ex,ey,ez,fx1,fy1,fz1,g0x,g0y,g0z,out[M],out[M+1],out[M+2]));
  }
  if(MAG[6])pen=Math.max(pen,MAG[7]+RU-closestSS(ux0,uy0,uz0,ex,ey,ez,MAG[0],MAG[1],MAG[2],MAG[3],MAG[4],MAG[5]),
   MAG[7]+RF-closestSS(ex,ey,ez,fx1,fy1,fz1,MAG[0],MAG[1],MAG[2],MAG[3],MAG[4],MAG[5]));
 }
 return pen;
}
/* (Known already 7.357) the deepest bone a-b (radius r) goes into the gun's parts as drawn (gunCaps), or
   `pen` if no part goes deeper: a part that cannot is not tested (the bound of deepest: no two points of two segments
   are nearer than their middles less both half-lengths), so the answer is what testing every part gave */
function partsPen(ax     ,ay     ,az     ,bx     ,by     ,bz     ,r     ,pen     ){
 const mx=(ax+bx)/2,my=(ay+by)/2,mz=(az+bz)/2,h=r+Math.hypot(bx-ax,by-ay,bz-az)/2,ch=CLEAR.cheap;
 for(let i=0;i<GCN;i++){
  const j=i*7,c=i*4,dx=GCX[c]-mx,dy=GCX[c+1]-my,dz=GCX[c+2]-mz;
  if(ch&&h+GC[j+6]+GCX[c+3]-Math.sqrt(dx*dx+dy*dy+dz*dz)<pen-1e-7)continue;
  pen=Math.max(pen,GC[j+6]+r-closestSS(ax,ay,az,bx,by,bz,GC[j],GC[j+1],GC[j+2],GC[j+3],GC[j+4],GC[j+5]));
 }
 return pen;
}
function elbowClear(out     ,sh     ,el     ,ha     ,o     ,prev     ){
 const si=sh*3,ei=el*3,hi=ha*3,B=J.butt*3,M=J.muzzle*3;
 const Sx=out[si],Sy=out[si+1],Sz=out[si+2];
 let kx=out[hi]-Sx,ky=out[hi+1]-Sy,kz=out[hi+2]-Sz;const kl=Math.hypot(kx,ky,kz);ELB[0]=0;if(kl<1e-6)return 0;kx/=kl;ky/=kl;kz/=kl;
 const E0x=out[ei],E0y=out[ei+1],E0z=out[ei+2];
 /* the elbow put at a turn (put), and how far the arm overlaps there (at). (Known already 7.357) A turn
    already tried is only put back where it ends: its overlap is known, and the same turn gives the same arm */
 const put=(ang     )=>{out[ei]=E0x;out[ei+1]=E0y;out[ei+2]=E0z;if(ang)turnAbout(out,el,Sx,Sy,Sz,kx,ky,kz,Math.cos(ang),Math.sin(ang));};
 const ch=CLEAR.cheap,at=(ang     ,lim         )=>{put(ang);return lim===undefined||!ch?armPen(out,si,ei,hi,o,B,M):armPen(out,si,ei,hi,o,B,M,m,lim);};
 const m=CLEAR.margin;
 /* where it was last frame, if that still clears: from there back toward his own pose, no faster than CLEAR.relax a
    frame, as far as it still clears (it goes out at once to clear, and comes back slowly, so it never jumps) */
 let p0=at(prev);
 if(p0<=m){
  let ang=prev;
  if(prev){const back=prev-Math.sign(prev)*Math.min(Math.abs(prev),CLEAR.relax*CL_REL),q=at(back,-Infinity);if(q<=m){ang=back;p0=q;}}
  if(ch)put(ang);else at(ang);ELB[0]=ang;return p0;
 }
 /* out from where it was, its own way first, then the other way from his own pose, 15 degrees a step to 150, and to the
    degree by halving between the last step that overlapped and the first that cleared */
 let best=prev,bestPen=p0;
 const step=.2618,first=prev<0?-1:1;
 for(const [sg,from] of [[first,prev],[-first,0]]){
  let lo=from,found=false;
  for(let k=1;k<=10;k++){
   const ang=from+sg*k*step;if(Math.abs(ang)>2.7)break;
   const p=at(ang,bestPen-1e-4);   // only whether it clears, or is better by a tenth of a millimetre (armPen)
   if(p<bestPen-1e-4){bestPen=p;best=ang;}
   if(p<=m){let a0=lo,a1=ang,p1=p;for(let n=0;n<4;n++){const mid=(a0+a1)/2,q=at(mid,-Infinity);if(q<=m){a1=mid;p1=q;}else a0=mid;}best=a1;bestPen=ch?p1:at(a1);found=true;break;}
   lo=ang;
  }
  if(found)break;
 }
 if(ch)put(best);else at(best);ELB[0]=best;
 return bestPen;
}

/* ---- Clearance 7.127: his feet on the ground under them -------------------------------------------------------------

   A man is posed on a level plane through the ground under his middle (g): on a slope his uphill boot went into the
   ground and his downhill one stood on air, as much as the slope rises over the half metre between them (a 20 degree
   bank: 9 cm each way). Film of men on banks, rubble and trench steps (cinder-vids F) shows each foot set down on its own
   ground, the knees taking the difference and the body sinking a little onto a downhill leg that is not long enough.
   plantFeet keeps each foot its height over the ground under it (the gait's own lift stays its own), a knee he kneels
   on the same, sinks everything above his feet just enough for each leg to reach (never more than 0.25 m), and bends
   each knee again to its foot with the bones their own lengths. w: how far he is on his feet (1 standing or kneeling,
   0 lying, where the drape over the ground is the lying body's: gl-world.js drapeOnGround). groundAt(x, y): the height
   of the ground.
   (From life 7.336) A knee was "knelt on" the moment it came within `kneel` of the level plane, and his whole body
   dropped at once by whatever the ground under the knee differed: 4.4 cm in one picture for a man kneeling down on a
   one-in-ten slope. A knee is on its ground as much as it is down: not at all at `kneel`, wholly at `rest`, the
   height of a knee that lies on the ground (0.07 in the kneeling pose, a tall man's a little more), and between the
   two the leg is part reaching its foot and part resting on its knee.
   And only a foot that bears on the ground can pull him down to it. A leg swung out straight behind a man getting down
   on a slope was asked to reach the ground under a foot still in the air, could not, and took his whole body down 2 cm
   in one picture. A foot bears wholly at the height a planted foot's point stands (`flat`) and not at all `lift` above
   that; one in the air goes as low as its leg reaches.
   And a knee bends one way. "Bowed the way it was" took the side from where the knee lay off the line from hip to
   foot, and a leg within a few millimetres of straight has its knee a centimetre or two off that line: move the
   foot's ground a hand's breadth (any slope) and the line passes the other side of the knee, which then bent backwards
   for a picture, 9 cm from where it had been. A knee less than `bow` off the line is bowed, by as much as it is short
   of that, the way knees bend: square to the line of his hips and to the leg, forward of a standing one.
   His body comes down for the ground's sake. A leg posed straighter than it is let reach (the half centimetre kept
   back for the knee) asks that half centimetre of his body and no more: asked along the leg, at the shallow angle of a
   leg lying nearly on the ground, 5 mm of reach was 3 to 5 cm of his hips, and a man going flat sank that far and came
   back up as he arrived.
   And a leg does not snap straight (from-life.ts bend has the arithmetic: a knee stands off its leg's line by the
   square root of what the leg has left, so the last centimetre of reach is 6 cm of knee). The nearer straight the leg
   is as posed, the less of a drop under its foot its knee takes up and the more his body, or that foot's heel, does:

        the leg's reach = most - 5 mm - room e^(-drop / room)        room: what the posed leg has left, past the 5 mm

   which is its posed length for no drop (on level ground nothing moves) and all but the half centimetre for a deep
   one. Taken up to the last and then stopped, a rising man's back knee came in 4.5 cm in one picture and stood still
   in the next (155 m/s2).
   And before his body comes down to a foot behind him, that foot's heel comes up. A foot is a lever from the ankle to
   its ball (`ball` along it, `sole` below): heel up by an angle, the ball stays on the ground and the ankle goes up
   and forward on a circle about it, which is the reach a trailing leg has and a flat foot has not. Allowed as far as
   the leg leans forward over the foot (`lean`, the sine of it: none under his hips, where a man stands flat and bends
   his other knee; all of it from 20 degrees), up to `heel` (rad); what is still short after that is his body's.
   Rising from a knee on a one-in-ten slope his back leg ran out of reach to a foot whose ground was 7 cm lower, and
   his hips, on their way up, were pulled 4 cm back down in four pictures. heelUp is each heel's angle as last worked
   out, for his boots' drawing. */
const FEET={on:true,most:.5,sink:.25,kneel:.14,rest:.085,flat:.07,lift:.05,bow:.08,ball:.13,sole:.046,heel:.87,lean:[.14,.34]};
const FT_T=[0,0,0],FT_A=[0,0],FT_B=[0,0],FT_Z=[0,0],FT_K=[0,0],FT_ON=[0,0],FT_X=[0,0],FT_Y=[0,0],FT_HZ=[0,0],FT_UP=[0,0],
      FT_LEG=[[J.lHi,J.lKn,J.lFo],[J.rHi,J.rKn,J.rFo]];
/* How far his hip (hz high) is over where a leg R long reaches the ankle of a foot whose heel is up by th about its
   ball. dx, dy: the flat foot from the hip; z0 the flat ankle's height; fx, fy the way the foot points. */
function heelShort(dx        ,dy        ,hz        ,z0        ,R        ,fx        ,fy        ,th        ){
 const r=Math.hypot(FEET.ball,FEET.sole),p0=Math.atan2(FEET.sole,FEET.ball),f=r*(Math.cos(p0)-Math.cos(p0+th));
 const ax=dx+fx*f,ay=dy+fy*f;
 return hz-(z0+r*(Math.sin(p0+th)-Math.sin(p0)))-Math.sqrt(Math.max(0,R*R-ax*ax-ay*ay));
}
function plantFeet(out     ,g     ,groundAt     ,w     ,yaw      ,yaws      ){
 FT_UP[0]=FT_UP[1]=0;
 if(!FEET.on||!(w>0))return 0;
 /* the way his feet point: his legs' facing where the drawing gives it, else square to the line of his hips; (Planted
    7.399) each its own where a foot is held (yaws, holdFeet's) */
 let fx=0,fy=0;
 if(yaw!=null&&yaw===yaw){fx=Math.cos(yaw);fy=Math.sin(yaw);}
 else{const lx=out[J.rHi*3]-out[J.lHi*3],ly=out[J.rHi*3+1]-out[J.lHi*3+1],ll=Math.hypot(lx,ly)||1;fx=ly/ll;fy=-lx/ll;}
 let sink=0;
 for(let k=0;k<2;k++){
  const [hi,kn,fo]=FT_LEG[k],fi=fo*3,ki=kn*3,hp=hi*3,ux=yaws?Math.cos(yaws[k]):fx,uy=yaws?Math.sin(yaws[k]):fy;
  /* the bones as they are, before anything moves */
  FT_A[k]=Math.hypot(out[ki]-out[hp],out[ki+1]-out[hp+1],out[ki+2]-out[hp+2]);FT_B[k]=Math.hypot(out[fi]-out[ki],out[fi+1]-out[ki+1],out[fi+2]-out[ki+2]);
  const d=groundAt(out[fi],out[fi+1])-g;FT_Z[k]=out[fi+2]+Math.max(-FEET.most,Math.min(FEET.most,d))*w;
  /* a knee he kneels on stays on its own ground, as much as it is down (0 to 1) */
  const up=out[ki+2]-g,t=up>=FEET.kneel?0:up<=FEET.rest?1:(FEET.kneel-up)/(FEET.kneel-FEET.rest),on=FT_ON[k]=t*t*(3-2*t);
  /* the sink this leg needs to reach: its foot, and for a kneeling leg its knee */
  let need=0;FT_X[k]=out[fi];FT_Y[k]=out[fi+1];FT_HZ[k]=FT_Z[k];
  if(on<1){
   const dx=out[fi]-out[hp],dy=out[fi+1]-out[hp+1],hz=out[hp+2];let R=FT_A[k]+FT_B[k]-.005;
   const air=out[fi+2]-g-FEET.flat,bears=air<=0?1:air>=FEET.lift?0:1-air/FEET.lift;
   if(bears>0){
    /* its reach, softly: all the posed leg has left only for a deep drop under the foot */
    {const h2=dx*dx+dy*dy,vp=hz-out[fi+2],vr=hz-FT_Z[k],dp=Math.sqrt(h2+vp*vp),drop=Math.sqrt(h2+vr*vr)-dp,room=R-dp;
     if(drop>0&&room>1e-4)R-=room*Math.exp(-drop/room);}
    /* what the leg is over its reach as posed, past the half centimetre, is not the ground's doing */
    const reach=Math.sqrt(Math.max(0,R*R-dx*dx-dy*dy)),posed=Math.max(0,hz-out[fi+2]-reach-.005);
    let over=hz-FT_Z[k]-reach-posed;
    if(over>0){
     /* a foot behind him: its heel up first, as far as the leg reaches or the heel goes */
     const lean=-(dx*ux+dy*uy)/(Math.hypot(dx,dy,hz-FT_Z[k])||1),L0=FEET.lean[0],L1=FEET.lean[1];
     const tl=lean<=L0?0:lean>=L1?1:(lean-L0)/(L1-L0),cap=FEET.heel*tl*tl*(3-2*tl)*(1-on)*bears;
     if(cap>1e-4){
      let th=cap,v=heelShort(dx,dy,hz,FT_Z[k],R,ux,uy,cap)-posed;
      if(v<=0){let lo=0,hi=cap;for(let it=0;it<10;it++){th=(lo+hi)*.5;if(heelShort(dx,dy,hz,FT_Z[k],R,ux,uy,th)-posed>0)lo=th;else hi=th;}th=hi;v=0;}
      const r=Math.hypot(FEET.ball,FEET.sole),p0=Math.atan2(FEET.sole,FEET.ball),f=r*(Math.cos(p0)-Math.cos(p0+th));
      FT_UP[k]=th;FT_X[k]=out[fi]+ux*f;FT_Y[k]=out[fi+1]+uy*f;FT_HZ[k]=FT_Z[k]+r*(Math.sin(p0+th)-Math.sin(p0));
      over=v;
     }
     need=over*(1-on)*bears;
    }
   }
  }
  if(on>0){
   const dk=groundAt(out[ki],out[ki+1])-g;FT_K[k]=out[ki+2]+Math.max(-FEET.most,Math.min(FEET.most,dk))*w*on;
   /* the thigh to its knee's own ground: the same, with its 3 mm */
   const R=FT_A[k]-.003*on,kx=out[ki]-out[hp],ky=out[ki+1]-out[hp+1],reach=Math.sqrt(Math.max(0,R*R-kx*kx-ky*ky));
   const over=out[hp+2]-FT_K[k]-reach-Math.max(0,out[hp+2]-out[ki+2]-reach-.003*on);
   if(over>0)need+=over*on;
  }
  if(need>sink)sink=need;
 }
 sink=Math.min(FEET.sink,sink);
 /* everything above his feet down by the sink */
 if(sink>0)for(let j=0;j<JOINTS;j++){if(j===J.lFo||j===J.rFo)continue;out[j*3+2]-=sink;}
 for(let k=0;k<2;k++){
  const [hi,kn,fo]=FT_LEG[k],fi=fo*3,ki=kn*3,hp=hi*3,a=FT_A[k],b=FT_B[k],on=FT_ON[k];
  let kx=0,ky=0,kz=0,fx=0,fy=0,fz=0;
  if(on>0){
   /* kneeling on it: the thigh to the knee's own ground, the shin from there to the foot on its own, both their length */
   let x=out[ki]-out[hp],y=out[ki+1]-out[hp+1],z=FT_K[k]-out[hp+2],l=Math.hypot(x,y,z)||1;
   kx=out[hp]+x/l*a;ky=out[hp+1]+y/l*a;kz=out[hp+2]+z/l*a;
   x=out[fi]-kx;y=out[fi+1]-ky;z=FT_Z[k]-kz;l=Math.hypot(x,y,z)||1;
   fx=kx+x/l*b;fy=ky+y/l*b;fz=kz+z/l*b;
   if(on>=1){out[ki]=kx;out[ki+1]=ky;out[ki+2]=kz;out[fi]=fx;out[fi+1]=fy;out[fi+2]=fz;continue;}
  }
  /* the knee bent again to the foot, bowed the way it was */
  FT_T[0]=FT_X[k];FT_T[1]=FT_Y[k];FT_T[2]=FT_HZ[k];
  RX_P[0]=out[ki]-out[hp];RX_P[1]=out[ki+1]-out[hp+1];RX_P[2]=out[ki+2]-out[hp+2];
  {
   /* how far the knee is off the leg's line as posed, and the way knees bend about the line to where the foot goes */
   let nx=out[fi]-out[hp],ny=out[fi+1]-out[hp+1],nz=out[fi+2]-out[hp+2];const nl=Math.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl;
   const t=RX_P[0]*nx+RX_P[1]*ny+RX_P[2]*nz,own=Math.hypot(RX_P[0]-nx*t,RX_P[1]-ny*t,RX_P[2]-nz*t);
   if(own<FEET.bow){
    const ux=FT_T[0]-out[hp],uy=FT_T[1]-out[hp+1],uz=FT_T[2]-out[hp+2],li=J.lHi*3,ri=J.rHi*3;
    const lx=out[ri]-out[li],ly=out[ri+1]-out[li+1],lz=out[ri+2]-out[li+2];
    const cx=uy*lz-uz*ly,cy=uz*lx-ux*lz,cz=ux*ly-uy*lx,cl=Math.hypot(cx,cy,cz);
    if(cl>1e-6){const q=(FEET.bow-own)/cl;RX_P[0]+=cx*q;RX_P[1]+=cy*q;RX_P[2]+=cz*q;}
   }
  }
  armTo(out,hi,kn,fo,FT_T,RX_P,a,b);
  /* part down: part of each */
  if(on>0){out[ki]+=(kx-out[ki])*on;out[ki+1]+=(ky-out[ki+1])*on;out[ki+2]+=(kz-out[ki+2])*on;
   out[fi]+=(fx-out[fi])*on;out[fi+1]+=(fy-out[fi+1])*on;out[fi+2]+=(fz-out[fi+2])*on;}
 }
 return sink;
}
/* (Planted 7.400) A foot down is held where it came down, and the way it points. The gait works its feet out in his
   legs' frame, and his legs turn about his middle: a foot on the ground went round with them along an arc, at the
   turn's rate times the foot's distance from his middle (0.2 m/s at 45 degrees a second a quarter of a metre out), and
   his boots were drawn along his legs, so that held at the ankle alone its toe still swept round it. In the battle a
   foot the gait had down slid in 96 pictures in 100 while his legs turned.
   Now a foot that comes down keeps the ball of the foot where it came down and its own heading. His hip turns his leg
   over it, about 35 degrees either way (HOLD.turn, the hip's rotation in a man standing on it); past that the foot
   turns on its ball, the heading his legs' less the hip's turn, and the ankle goes round the ball (FEET.ball). As it
   lifts, how far its ankle and heading are from where the gait has them is carried through the flight and eased away by
   the landing, q = 1 - e(u) on the gait's own ease, as In step carries the recording's (moves.ts poseNow), so that
   nothing kicks at the lift or the landing. It is moved only as it must be. Across his middle no further than his hip
   lets the leg cross under him (HOLD.across, of his height): let across as the turn takes it, a foot went as much as
   47 cm over, which no hip lets a man stand on; past that it is moved out with the turn, since his body would go round
   the foot, and his body is where the battle has him (crouched men turning fast with one foot well ahead pay for it,
   UPDATE-PLANTED-7400). Two boots never meet: the one moving (in the air, else the later down) goes round the other by
   the gap two feet keep (ACROSS), where they come nearest; held at the ankle alone a boot turned in had trodden on the
   other in 1 picture in 100. A foot out of his reach brings his body down to it, as a man pivoting with his feet apart
   comes down a little (HOLD.dip of his height at most, no faster than HOLD.sag); what is still out of reach comes in
   under him. Standing still, he steps until his feet are back under him (HOLD.settle, of his height, heel or toe out of
   place), a stepping foot lifted by its share of a full stride and never less than HOLD.lift of the gait's lift, so a
   short step is a step and not a glide along the ground. His knee is bent again to it the way it
   was bent, turned with the foot (the hip turns the whole leg), the leg its own length (armTo). A stride that jumps (a
   phase gone back, or on by more than a third; a man placed) starts the foot again where the gait has it; a man drawn
   otherwise the picture before (from the recording, or between standing and crouched) starts from his feet as they
   were drawn. `H` is the man's own record (gl-world.ts motionOf m.hold): H.yaw each boot's heading for the drawing and
   plantFeet. Turning, his stride steps so that a foot is down for no more of the turn than HOLD.turn, as fast as a leg
   swings through: HOLD.swing, about the least a leg takes even at a sprint, where fast and slow runners hardly differ
   (gl-world.ts motionOf). (Steps across 7.401) A foot in the air is put right no faster than HOLD.steer (m/s) and comes
   down where it is drawn when the gait lands it: a runner handed to the gait with a foot a few centimetres off the
   ground and the gait's landing 32 to 39 cm away, at the end of its swing, had it put there in three pictures, 15 to
   22 cm a picture along the ground. 1.5 m/s is a quick put-right: a foot set 20 cm aside over a 0.3 s swing goes at
   0.7 on the way and 1 at its quickest. Put right in time, as every foot was before, it lands where the gait has it
   (HOLD.steer 0: put right however fast, as before). HOLD.on false is the drawing as it was. */
const HOLD={on:true,turn:.61,swing:.35,settle:.08,across:.13,jump:.6,heel:.05,toe:.16,dip:.05,sag:.3,lift:.2,steer:1.5};
const HF_T=[0,0,0],HF_P=[0,0,0],HF_X=[0,0],HF_Y=[0,0],HF_Z=[0,0],HF_TH=[0,0],HF_A=[0,0],HF_B=[0,0];
const hfWrap=(a        )=>a-Math.round(a/(2*Math.PI))*2*Math.PI;
/* how near the line from (ax,ay) to (bx,by) comes to the point (px,py); HF_Q the nearest point on it */
const HF_Q=[0,0],HF_N=[0,0];
function hfPt(px        ,py        ,ax        ,ay        ,bx        ,by        ){
 const vx=bx-ax,vy=by-ay,l2=vx*vx+vy*vy,t=l2>1e-12?Math.max(0,Math.min(1,((px-ax)*vx+(py-ay)*vy)/l2)):0;
 HF_Q[0]=ax+vx*t;HF_Q[1]=ay+vy*t;
 return Math.hypot(px-HF_Q[0],py-HF_Q[1]);
}
/* how near two boots come, each its line from heel to toe (HOLD.heel behind the ankle, HOLD.toe ahead); HF_N the way
   from the second to the first where they are nearest (none where they cross) */
function hfBoots(x0        ,y0        ,t0        ,x1        ,y1        ,t1        ){
 const c0=Math.cos(t0),s0=Math.sin(t0),c1=Math.cos(t1),s1=Math.sin(t1),hl=HOLD.heel,to=HOLD.toe;
 const ax=x0-c0*hl,ay=y0-s0*hl,bx=x0+c0*to,by=y0+s0*to,cx=x1-c1*hl,cy=y1-s1*hl,dx=x1+c1*to,dy=y1+s1*to;
 HF_N[0]=HF_N[1]=0;
 /* crossed: they meet */
 const d1=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax),d2=(bx-ax)*(dy-ay)-(by-ay)*(dx-ax),d3=(dx-cx)*(ay-cy)-(dy-cy)*(ax-cx),d4=(dx-cx)*(by-cy)-(dy-cy)*(bx-cx);
 if(d1*d2<0&&d3*d4<0)return 0;
 let best=Infinity,nx=0,ny=0,d;
 /* the first boot's heel and toe against the second, then the second's against the first */
 d=hfPt(ax,ay,cx,cy,dx,dy);if(d<best){best=d;nx=ax-HF_Q[0];ny=ay-HF_Q[1];}
 d=hfPt(bx,by,cx,cy,dx,dy);if(d<best){best=d;nx=bx-HF_Q[0];ny=by-HF_Q[1];}
 d=hfPt(cx,cy,ax,ay,bx,by);if(d<best){best=d;nx=HF_Q[0]-cx;ny=HF_Q[1]-cy;}
 d=hfPt(dx,dy,ax,ay,bx,by);if(d<best){best=d;nx=HF_Q[0]-dx;ny=HF_Q[1]-dy;}
 if(best>1e-9){HF_N[0]=nx/best;HF_N[1]=ny/best;}
 return best;
}
/* a foot within his reach along the ground, the bones as posed (most: the leg's length less a little); a held foot's hold
   with it */
function hfReach(out     ,k        ,h        ,most        ,ft     ){
 const x=HF_X[k],y=HF_Y[k],vx=x-out[h],vy=y-out[h+1],vz=HF_Z[k]-out[h+2],v2=vx*vx+vy*vy;
 if(v2+vz*vz<=most*most)return;
 const r=Math.sqrt(Math.max(0,most*most-vz*vz)/(v2||1e-9)),nx=out[h]+vx*r,ny=out[h+1]+vy*r;
 if(ft.dn){ft.wx+=nx-x;ft.wy+=ny-y;}
 HF_X[k]=nx;HF_Y[k]=ny;
}
function holdFeet(out     ,s     ,H     ,crouch         ,now        ){
 const GP=s.gait?s.gait.p:null;
 if(!HOLD.on||GP==null||!(GP>=0)||s.rec||s.feet||s.carry||s.stoop>0||s.bend||s.scramble||s.posture==='prone'){H.on=false;H.dip=0;return false;}
 const G=crouch?GAIT.crouch:gaitOf(s.pace,false,null),duty=G.duty,B=s.build,hs=B&&B.h||1,ball=FEET.ball;
 const yaw=s.legs!=null?s.legs:s.facing||0,Fx=Math.cos(yaw),Fy=Math.sin(yaw),Lx=Fy,Ly=-Fx;
 const cx=s.x||0,cy=s.y||0,from=!H.on&&now-H.at>=0&&now-H.at<.1;
 /* the time since he was last drawn, for how far a foot in the air may be put right (HOLD.steer) */
 const sdt=now-H.at>0&&now-H.at<.1?now-H.at:1/60;
 const ss=s.moving?Math.max(0,Math.min(1,s.strideScale??1)):0,full=2*G.A*(B&&B.stride||1)*hs;
 let pl=0,pr=0,air=0;
 for(let k=0;k<2;k++){
  const ft=H.f[k],p=(GP+k*.5)%1,fo=k?J.rFo:J.lFo,kn=k?J.rKn:J.lKn,hi=k?J.rHi:J.lHi,j=fo*3,n=kn*3,h=hi*3;
  const fx=out[j],fy=out[j+1],fz=out[j+2],down=p<duty,t=down?0:(p-duty)/(1-duty);
  if(k)pr=p;else pl=p;
  let dp=p-ft.p;dp-=Math.round(dp);ft.p=p;ft.dn=down?1:0;
  const far=ft.lk?Math.hypot(ft.wx-Math.cos(ft.th)*ball-fx,ft.wy-Math.sin(ft.th)*ball-fy)>HOLD.jump*hs:false;
  if(!H.on||dp<-.02||dp>.34||far){
   /* starting: from his foot as it was drawn the picture before, else where the gait has it; along his legs */
   const ox=from?(k?H.rx:H.lx):fx,oy=from?(k?H.ry:H.ly):fy;
   if(down){ft.lk=1;ft.th=yaw;ft.wx=ox+Fx*ball;ft.wy=oy+Fy*ball;}
   /* (Steps across 7.401) a foot the recording had him standing on, that the gait has coming down (the later half of
      its swing; the gait keeps the recorded stride's phase, but the recorded runner's foot is down longer than the
      gait's duty): it stays where it stands until the gait has it down (ft.early). Eased from there to where the gait
      would land it, over the little left of its swing, it went 30 to 50 cm along the ground in three pictures (the
      drill's runner handed to the gait, 15 to 22 cm a picture). A foot early in its swing is lifted from where it
      stood, as before: it has the swing to go. H.rd, from gl-world.ts as the recording last drew him */
   else if(from&&H.rd&&H.rd[k]&&t>.5){ft.lk=1;ft.early=1;ft.th=yaw;ft.wx=ox+Fx*ball;ft.wy=oy+Fy*ball;}
   else{ft.lk=0;ft.ex=ox-fx;ft.ey=oy-fy;ft.et=0;ft.t0=t;ft.cx=ft.ex;ft.cy=ft.ey;}
  }
  else if(down&&!ft.lk){ft.lk=1;ft.th=yaw;ft.wx=fx+ft.cx+Fx*ball;ft.wy=fy+ft.cy+Fy*ball;ft.cx=ft.cy=0;}
  else if(!down&&ft.lk&&!ft.early){
   /* lifting: where its ankle and heading are against the gait's, to be eased away through the flight */
   ft.lk=0;ft.ex=ft.wx-Math.cos(ft.th)*ball-fx;ft.ey=ft.wy-Math.sin(ft.th)*ball-fy;ft.et=hfWrap(ft.th-yaw);ft.t0=t;ft.cx=ft.ex;ft.cy=ft.ey;
  }
  if(down)ft.early=0;
  let x,y,th,z=fz;
  if(down||ft.early){
   /* the hip turns the leg over the foot so far; past that the foot turns on its ball */
   const d=hfWrap(ft.th-yaw);if(d>HOLD.turn)ft.th=yaw+HOLD.turn;else if(d<-HOLD.turn)ft.th=yaw-HOLD.turn;
   th=ft.th;x=ft.wx-Math.cos(th)*ball;y=ft.wy-Math.sin(th)*ball;
   /* in under him no further than his hip lets the leg go, across his middle */
   const side=k?-1:1,over=-side*((x-cx)*Lx+(y-cy)*Ly)-HOLD.across*hs;
   if(over>0){x+=Lx*over*side;y+=Ly*over*side;ft.wx+=Lx*over*side;ft.wy+=Ly*over*side;}
  }else{
   const u=ft.t0<.999?Math.max(0,Math.min(1,(t-ft.t0)/(1-ft.t0))):1,q=1-u*u*(3-2*u);
   /* the offset drawn (ft.cx, cy) goes after the eased one no faster than HOLD.steer */
   const ax=ft.ex*q-ft.cx,ay=ft.ey*q-ft.cy,al=Math.hypot(ax,ay),am=HOLD.steer>0?HOLD.steer*sdt:1e9;
   if(al>am){ft.cx+=ax*am/al;ft.cy+=ay*am/al;}else{ft.cx+=ax;ft.cy+=ay;}
   x=fx+ft.cx;y=fy+ft.cy;th=yaw+ft.et*q;
   /* a step of its own lifted as a step is, by its share of a full stride and no less than a fifth of the gait's lift (HOLD.lift;
      2.6 cm walking: a foot clears the ground in a walk by 1.5 to 2 cm at the least): standing, the gait lifts a foot no
      more than he strides (ss), and it went over the ground */
   const el=Math.hypot(ft.ex,ft.ey);
   if(el>1e-4&&ss<1)z+=Math.sin(Math.PI*u)*G.lift*(1-ss)*Math.max(HOLD.lift,Math.min(1,el/full));
   air=1;
  }
  HF_X[k]=x;HF_Y[k]=y;HF_Z[k]=z;HF_TH[k]=th;
  HF_A[k]=Math.hypot(out[n]-out[h],out[n+1]-out[h+1],out[n+2]-out[h+2]);HF_B[k]=Math.hypot(fx-out[n],fy-out[n+1],fz-out[n+2]);
 }
 /* his body down to a foot farther from its hip than the leg reaches, as a man comes down a little pivoting with his feet
    apart: the sink plantFeet gives a leg short of the ground, everything above his feet lowered (HOLD.dip at most). Only
    what the hold asks over what the posed leg lacks already, and over both feet, the one in the air too: its step starts
    where it was held, so his hips come up again as the foot comes in, not all at once as it lifts. */
 let dip=0;
 for(let k=0;k<2;k++){
  const h=(k?J.rHi:J.lHi)*3,j=(k?J.rFo:J.lFo)*3,R=HF_A[k]+HF_B[k]-.006,hx=out[h],hy=out[h+1],hz=out[h+2];
  const held=hz-HF_Z[k]-Math.sqrt(Math.max(0,R*R-(HF_X[k]-hx)**2-(HF_Y[k]-hy)**2));
  const posed=hz-out[j+2]-Math.sqrt(Math.max(0,R*R-(out[j]-hx)**2-(out[j+1]-hy)**2));
  const need=held-Math.max(0,posed);if(need>dip)dip=need;
 }
 /* and no faster than a body goes down or up on its legs (HOLD.sag, m/s: his hips' own rise and fall in a walk is about a
    quarter of a metre a second at its quickest); what it cannot reach yet comes in under him */
 {const v=H.on?HOLD.sag*Math.max(0,Math.min(.1,now-H.at)):0;dip=Math.max(H.dip-v,Math.min(H.dip+v,Math.min(HOLD.dip*hs,dip)));}
 H.dip=dip;
 if(dip>0)for(let j=0;j<JOINTS;j++){if(j===J.lFo||j===J.rFo)continue;out[j*3+2]-=dip;}
 /* within his reach along the ground; then two boots never meet: the one that is moving (the foot in the air, else the one
    down the later) goes round the other, away from it where they come nearest (to the side it is on of it where they
    cross), by the gap two feet keep (ACROSS) */
 for(let k=0;k<2;k++)hfReach(out,k,(k?J.rHi:J.lHi)*3,HF_A[k]+HF_B[k]-.006,H.f[k]);
 {const f0=H.f[0],f1=H.f[1],m=f0.dn!==f1.dn?(f0.dn?1:0):pl<pr?0:1,o=1-m,clear=ACROSS.gap;
  let moved=false;
  for(let it=0;it<4;it++){
   const d=hfBoots(HF_X[m],HF_Y[m],HF_TH[m],HF_X[o],HF_Y[o],HF_TH[o]);
   if(d>=clear-1e-6)break;
   let nx=HF_N[0],ny=HF_N[1];
   if(d<=1e-9){const w0=(HF_X[m]-HF_X[o])*Lx+(HF_Y[m]-HF_Y[o])*Ly,w=Math.abs(w0)>1e-4?Math.sign(w0):m?-1:1;nx=Lx*w;ny=Ly*w;}
   const g=clear-d+1e-4;HF_X[m]+=nx*g;HF_Y[m]+=ny*g;moved=true;
   if(H.f[m].dn){H.f[m].wx+=nx*g;H.f[m].wy+=ny*g;}
  }
  if(moved)hfReach(out,m,(m?J.rHi:J.lHi)*3,HF_A[m]+HF_B[m]-.006,H.f[m]);}
 /* how far out of place the feet down are against the gait's (heel or toe, the farther), and whether one is stepping: a
    man standing still steps until they are in place (gl-world.ts motionOf, HOLD.settle) */
 let off=0;
 for(let k=0;k<2;k++){
  if(!H.f[k].dn)continue;
  const j=(k?J.rFo:J.lFo)*3,dx=HF_X[k]-out[j],dy=HF_Y[k]-out[j+1],c=Math.cos(HF_TH[k])-Fx,sn=Math.sin(HF_TH[k])-Fy;
  off=Math.max(off,Math.hypot(dx-c*HOLD.heel,dy-sn*HOLD.heel),Math.hypot(dx+c*HOLD.toe,dy+sn*HOLD.toe));
 }
 H.off=off;H.air=air;
 for(let k=0;k<2;k++){
  const fo=k?J.rFo:J.lFo,kn=k?J.rKn:J.lKn,hi=k?J.rHi:J.lHi,j=fo*3,n=kn*3,h=hi*3,fx=out[j],fy=out[j+1],fz=out[j+2],a=HF_A[k],b=HF_B[k],th=HF_TH[k];
  const x=HF_X[k],y=HF_Y[k],z=HF_Z[k];
  H.yaw[k]=th;
  const turned=hfWrap(th-yaw);
  if(x===fx&&y===fy&&z===fz&&turned===0&&dip===0)continue;
  /* the knee the way the posed one bends, turned with the foot: its offset square to the posed leg's line, or forward where
     the leg is straight */
  {let lx=fx-out[h],ly=fy-out[h+1],lz=fz-out[h+2];const ll=Math.hypot(lx,ly,lz)||1;lx/=ll;ly/=ll;lz/=ll;
   const ax=out[n]-out[h],ay=out[n+1]-out[h+1],az=out[n+2]-out[h+2],al=ax*lx+ay*ly+az*lz;
   HF_P[0]=ax-lx*al;HF_P[1]=ay-ly*al;HF_P[2]=az-lz*al;
   if(Math.hypot(HF_P[0],HF_P[1],HF_P[2])<.002){HF_P[0]=Fx;HF_P[1]=Fy;HF_P[2]=0;}
   if(turned!==0){const c=Math.cos(turned),sn=Math.sin(turned),px=HF_P[0];HF_P[0]=px*c-HF_P[1]*sn;HF_P[1]=px*sn+HF_P[1]*c;}}
  HF_T[0]=x;HF_T[1]=y;HF_T[2]=z;
  armTo(out,hi,kn,fo,HF_T,HF_P,a,b);
 }
 H.on=true;return true;
}

/* ---- Weight and flinch 7.126: the reflex (startle.ts) -------------------------------------------------------------------

   A burst or a round's crack startles a man (the battle's u.startle: when, how long, how strong, from where, whether
   the burst threw dirt at him); his head is already turned from it by the battle (u.head, drawn as his head). Here the
   rest of his body answers, as men are filmed answering (cinder-vids R1, R3, R4, E2): the head ducks and the shoulders
   come up round it, the muzzle drops; a burst close enough to throw dirt brings his left forearm up across his face, the
   gun left in his right hand; and a man that burst has put flat covers the back of his helmet with that hand for a
   moment before it goes back to the gun. Up in a sixth of the startle, held to half, let go (startle.ts env). Laid over
   the finished pose (gl-world.js poseLiving), so it is the same over any stance, carry or act. EST throughout: the duck
   7 cm, the hunch 2 cm, the muzzle 0.25 rad (0.45 in one hand), the forearm 13 cm before the eyes. */
function reflexEnv(st     ,now     ){const x=(now-st.t0)/st.T;return x<0||x>=1?0:x<.15?x/.15:x<.5?1:1-(x-.5)/.5;}
/* (Steps across 7.401) A HAND-OVER between the recording and the gait. A man goes from one to the other as his way swings
   across his chest past what the recorded steps reach (draw-tween.ts farStep), and the two draw his trunk, arms and knees
   each their own way: a walker's hips 3 cm apart (6 going back to the recording, which set him off from the game's
   standing), a runner's 7 to 12, his knees 10 to 33 cm. In the picture he went from one to the other, all of that was a
   jump. His body is let go from where it was drawn, eased in and out (a smoothstep, whose quickest is 1.5 times the jump
   over the time) over as long as keeps it no quicker than a man changes his carriage at his quickest (moves.ts K.ease,
   0.35 m/s), within HANDOVER.least and .most. His feet go over where they stand (the hold; moves.ts drive's start), but
   a running foot in the air is drawn up to 48 cm high behind him by the recording and at 6 to 19 by the gait: a foot is
   let go too, on the ground's frame (a foot down stays where it stood: let go about his place, it went on with him a
   picture's way), no slower than a leg swings (HOLD.swing). His
   knees are bent again between his eased hips and his eased feet, their bones as long as they are drawn, on the side
   the eased knee is (kneeTo). X is the man's record of it (gl-world.ts m.xf): his pose as drawn the picture before, in
   his trunk's frame (forward, his left, up) about his place, his feet where they were (X.F) and how high at the change (X.Z). HANDOVER.on false is
   the drawing as it was. */
const HANDOVER={on:true,ease:.35,least:.2,most:1};
function handOverPose(out     ,X     ,rec         ,x        ,y        ,g        ,trunk        ,now        ){
 if(!HANDOVER.on){X.at=-1;X.T=0;X.rec=rec;return;}
 const c=Math.cos(trunk),s=Math.sin(trunk),D=X.D,P=X.P;
 if(rec!==X.rec&&X.at>=0&&now-X.at<=.1){
  let big=0;
  for(let j=0;j<JOINTS;j++){
   const i=j*3;
   if(j===J.lFo||j===J.rFo){const f=j===J.lFo?0:3;D[i]=X.F[f]-out[i];D[i+1]=X.F[f+1]-out[i+1];D[i+2]=X.F[f+2]-out[i+2];X.Z[f/3]=X.F[f+2];continue;}
   const dx=out[i]-x,dy=out[i+1]-y;
   D[i]=P[i]-(dx*c+dy*s);D[i+1]=P[i+1]-(dx*s-dy*c);D[i+2]=P[i+2]-(out[i+2]-g);
   if(j!==J.lKn&&j!==J.rKn){const d=Math.hypot(D[i],D[i+1],D[i+2]);if(d>big)big=d;}
  }
  X.t0=now;X.T=Math.max(HANDOVER.least,Math.min(HANDOVER.most,1.5*big/HANDOVER.ease));
 }
 X.rec=rec;
 if(now<X.t0)X.T=0;   // (Already fought 7.407) the battle's clock gone back: the ease grows without end behind its start
 const u=X.T>0?(now-X.t0)/X.T:1;
 if(u<1){
  const w=1-u*u*(3-2*u),uf=Math.min(1,(now-X.t0)/Math.min(X.T,HOLD.swing)),wf=1-uf*uf*(3-2*uf);
  const la=rxLen(out,J.lHi,J.lKn),lb=rxLen(out,J.lKn,J.lFo),ra=rxLen(out,J.rHi,J.rKn),rb=rxLen(out,J.rKn,J.rFo);
  for(let j=0;j<JOINTS;j++){
   const i=j*3;
   /* a foot let down no lower than the lower of where it was drawn at the change and where it is drawn now: a foot
      let go from 4 cm towards a swing that comes down to land would go under the ground (5 cm, the drill's runner) */
   if(j===J.lFo||j===J.rFo){const z=out[i+2];out[i]+=D[i]*wf;out[i+1]+=D[i+1]*wf;out[i+2]=Math.max(z+D[i+2]*wf,Math.min(z,X.Z[j===J.lFo?0:1]));continue;}
   const fw=D[i]*w,lf=D[i+1]*w;
   out[i]+=fw*c+lf*s;out[i+1]+=fw*s-lf*c;out[i+2]+=D[i+2]*w;
  }
  kneeTo(out,J.lHi,J.lKn,J.lFo,la,lb);kneeTo(out,J.rHi,J.rKn,J.rFo,ra,rb);
 }else X.T=0;
 for(let j=0;j<JOINTS;j++){const i=j*3,dx=out[i]-x,dy=out[i+1]-y;P[i]=dx*c+dy*s;P[i+1]=dx*s-dy*c;P[i+2]=out[i+2]-g;}
 for(let k=0;k<2;k++){const i=(k?J.rFo:J.lFo)*3;X.F[k*3]=out[i];X.F[k*3+1]=out[i+1];X.F[k*3+2]=out[i+2];}
 X.at=now;
}
/* a knee between its hip and its foot, its bones a and b long, on the side of the line from hip to foot that it is on now;
   the foot left where it is (out of reach, the knee goes on that line at the reach) */
function kneeTo(out     ,hi        ,kn        ,fo        ,a        ,b        ){
 const H=hi*3,K=kn*3,F=fo*3,hx=out[H],hy=out[H+1],hz=out[H+2];
 const dx=out[F]-hx,dy=out[F+1]-hy,dz=out[F+2]-hz,d=Math.hypot(dx,dy,dz);
 if(!(d>1e-6))return;
 const ux=dx/d,uy=dy/d,uz=dz/d,r=Math.min(d,a+b-.004),q=(a*a-b*b+r*r)/(2*r),h=Math.sqrt(Math.max(0,a*a-q*q));
 let px=out[K]-hx,py=out[K+1]-hy,pz=out[K+2]-hz;const pd=px*ux+py*uy+pz*uz;px-=ux*pd;py-=uy*pd;pz-=uz*pd;
 const pl=Math.hypot(px,py,pz);if(!(pl>1e-6))return;
 out[K]=hx+ux*q+px/pl*h;out[K+1]=hy+uy*q+py/pl*h;out[K+2]=hz+uz*q+pz/pl*h;
}
/* an arm to a point with its two bones `a` and `b` long (as they were before the shoulder moved), the elbow towards
   `pole` (the side of the line from shoulder to hand it bends out on) */
function armTo(out     ,sh     ,el     ,ha     ,T     ,pole     ,a     ,b     ){
 const S0=sh*3,sx=out[S0],sy=out[S0+1],sz=out[S0+2];
 let dx=T[0]-sx,dy=T[1]-sy,dz=T[2]-sz,d=Math.hypot(dx,dy,dz)||1e-6;const most=a+b-.004;
 if(d>most){const k=most/d;dx*=k;dy*=k;dz*=k;d=most;}
 const ux=dx/d,uy=dy/d,uz=dz/d,x=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-x*x));
 const pd=pole[0]*ux+pole[1]*uy+pole[2]*uz;let px=pole[0]-ux*pd,py=pole[1]-uy*pd,pz=pole[2]-uz*pd;const pl=Math.hypot(px,py,pz)||1;px/=pl;py/=pl;pz/=pl;
 out[el*3]=sx+ux*x+px*h;out[el*3+1]=sy+uy*x+py*h;out[el*3+2]=sz+uz*x+pz*h;
 out[ha*3]=sx+dx;out[ha*3+1]=sy+dy;out[ha*3+2]=sz+dz;
}
const RX_P=[0,0,0],RX_T=[0,0,0];
function rxLen(out     ,i     ,j     ){return Math.hypot(out[j*3]-out[i*3],out[j*3+1]-out[i*3+1],out[j*3+2]-out[i*3+2]);}
/* the elbow's side of the line from shoulder to hand, as he holds it now: the pole that keeps his elbow where it bends */
function rxPole(out     ,sh     ,el     ){RX_P[0]=out[el*3]-out[sh*3];RX_P[1]=out[el*3+1]-out[sh*3+1];RX_P[2]=out[el*3+2]-out[sh*3+2];return RX_P;}
/* the gun (butt and muzzle, and the left hand on it) turned about his right hand, muzzle down by `a`: its own pitch,
   about the horizontal through the hand square to the bore */
const RIDE_J=[J.butt,J.muzzle,J.lHa,J.rHa];
/* (Gunners 7.131) how far before the middle of his head the hand over his eyes is: 13 cm put the forearm across his face
   2 to 3 cm into the helmet as it is drawn (12.5 cm round the head's middle, the forearm 4 cm thick); at 16 it lies
   across the front of the helmet's brim, the hand still 7 cm from his eyes */
const RX_FACE=.16;
function dipGun(out     ,a     ){
 const R=J.rHa*3,cx=out[R],cy=out[R+1],cz=out[R+2],bx=out[J.muzzle*3]-out[J.butt*3],by=out[J.muzzle*3+1]-out[J.butt*3+1];
 const l=Math.hypot(bx,by)||1,ax=-by/l,ay=bx/l,c=Math.cos(a),s=Math.sin(a);
 for(const j of [J.butt,J.muzzle,J.lHa]){
  const i=j*3,vx=out[i]-cx,vy=out[i+1]-cy,vz=out[i+2]-cz,dot=vx*ax+vy*ay;
  /* Rodrigues: v c + (k x v) s + k (k.v)(1 - c), k = (ax, ay, 0): the bore's forward end goes down */
  const kx=ay*vz,ky=-ax*vz,kz=ax*vy-ay*vx;
  out[i]=cx+vx*c+kx*s+ax*dot*(1-c);out[i+1]=cy+vy*c+ky*s+ay*dot*(1-c);out[i+2]=cz+vz*c+kz*s;
 }
}
/* st: the battle's startle ({t0, T, s, kind, shield, arm}: it begins at t0, when the noise has reached him); now: the
   time drawn; trunk: his facing; flat: how far down he is, 0 on his feet (or on a knee) to 1 lying, so a man the burst
   puts down goes from the one answer to the other as he goes down; rest: a launcher's place on his shoulder along it (Gunners
   7.131: it rides with the shoulder) */
function reflexPose(out     ,st     ,now     ,trunk     ,flat     ,rest      ){
 const t=now-st.t0;
 if(!(t>=0))return;
 const e=reflexEnv(st,now),up=Math.min(1,t/.18),A=st.arm;
 /* the arm: up in 0.18 s, held while the dirt comes down (the battle's st.arm, which blinds him as long), then down */
 const arm=st.shield&&A?Math.min(up*up*(3-2*up),t<A[0]?1:Math.max(0,1-(t-A[0])/A[1])):0;
 /* flat after a close burst: his hand over the back of his helmet for 1.3 s, back on the gun by 1.8 */
 const cov=st.shield&&st.kind==='blast'&&flat>0?flat*(t<1.3?Math.min(1,t/.2):Math.max(0,1-(t-1.3)/.5)):0;
 if(!(e>0)&&!(arm>0)&&!(cov>0))return;
 /* his forward and his left, the left read off his own shoulders (the map's y runs south, so a turn's sign is no guide) */
 const F0=Math.cos(trunk),F1=Math.sin(trunk);
 let L0=out[J.lSh*3]-out[J.rSh*3],L1=out[J.lSh*3+1]-out[J.rSh*3+1];const ll=Math.hypot(L0,L1)||1;L0/=ll;L1/=ll;
 const la=rxLen(out,J.lSh,J.lEl),lb=rxLen(out,J.lEl,J.lHa),ra=rxLen(out,J.rSh,J.rEl),rb=rxLen(out,J.rEl,J.rHa);
 const w=e*st.s,H=J.head*3,lh=J.lHa*3,upr=1-flat,wd=w*upr,ka=arm*upr;
 if(wd>0||ka>0){
  /* the duck and the hunch: the head down between shoulders that come up round it, the chest folding a little */
  const C=J.chest*3;
  out[H]+=F0*.035*wd;out[H+1]+=F1*.035*wd;out[H+2]-=.07*wd;
  /* (Gunners 7.131) with a launcher on his shoulder and his cheek by it, the duck goes down and away from it, to his left
     (EST 6 cm): straight down, his head went into the tube */
  if(rest){out[H]+=L0*.06*wd;out[H+1]+=L1*.06*wd;}
  out[C]+=F0*.015*wd;out[C+1]+=F1*.015*wd;out[C+2]-=.025*wd;
  for(const j of [J.lSh,J.rSh]){const i=j*3;out[i]+=F0*.02*wd;out[i+1]+=F1*.02*wd;out[i+2]+=.02*wd;}
  /* the muzzle down about his right hand (further while that hand holds it alone), and the arms to their hands from the
     risen shoulders, the bones their own length and the elbows bent the way they were */
  const lp=rxPole(out,J.lSh,J.lEl),lp0=lp[0],lp1=lp[1],lp2=lp[2];
  /* (Gunners 7.131) a launcher lies on his shoulder, which bears it: it rides up and forward with the shoulder, his hands
     with it, rather than dipping about the hand (its back end, behind the shoulder, came up into his pack) */
  if(rest){for(const j of RIDE_J){const i=j*3;out[i]+=F0*.02*wd;out[i+1]+=F1*.02*wd;out[i+2]+=.02*wd;}}
  else dipGun(out,.25*wd+.2*ka);
  RX_T[0]=out[J.rHa*3];RX_T[1]=out[J.rHa*3+1];RX_T[2]=out[J.rHa*3+2];
  armTo(out,J.rSh,J.rEl,J.rHa,RX_T,rxPole(out,J.rSh,J.rEl),ra,rb);
  RX_T[0]=out[lh];RX_T[1]=out[lh+1];RX_T[2]=out[lh+2];
  /* a close burst's dirt: his left forearm comes up across his face, the hand before his right eye, the elbow out to his
     left and a little down; the gun is in his right hand alone */
  if(ka>0){
   const tx=out[H]+F0*RX_FACE-L0*.04,ty=out[H+1]+F1*RX_FACE-L1*.04,tz=out[H+2]+.01;
   RX_T[0]+=(tx-RX_T[0])*ka;RX_T[1]+=(ty-RX_T[1])*ka;RX_T[2]+=(tz-RX_T[2])*ka;
   armTo(out,J.lSh,J.lEl,J.lHa,RX_T,[lp0+(L0*.9+F0*.3-lp0)*ka,lp1+(L1*.9+F1*.3-lp1)*ka,lp2+(-.3-lp2)*ka],la,lb);
  }else armTo(out,J.lSh,J.lEl,J.lHa,RX_T,[lp0,lp1,lp2],la,lb);
 }
 /* lying, he puts his face down into the ground (cinder-vids R4) */
 if(w>0&&flat>0)out[H+2]-=.04*w*flat;
 if(cov>0){
  /* flat after a close burst: his left hand over the back of his helmet a moment, then back to the gun */
  const lp=rxPole(out,J.lSh,J.lEl),p0=lp[0],p1=lp[1],p2=lp[2],tx=out[H]-F0*.04,ty=out[H+1]-F1*.04,tz=out[H+2]+.1;
  RX_T[0]=out[lh]+(tx-out[lh])*cov;RX_T[1]=out[lh+1]+(ty-out[lh+1])*cov;RX_T[2]=out[lh+2]+(tz-out[lh+2])*cov;
  armTo(out,J.lSh,J.lEl,J.lHa,RX_T,[p0+(L0-p0)*cov,p1+(L1-p1)*cov,p2+(.4-p2)*cov],la,lb);
 }
}

/* ---- Rush 7.132: a hand to the ground -----------------------------------------------------------------------------

   Going down below the kneel a man puts his left hand to the ground ahead of him and lowers his chest onto it, his rifle
   in his right; getting up he pushes off it until a knee is under him (cinder-vids H3, frames 1388-1398: the knee down,
   then the hands, then the chest; T5c, 250-276: both hands planted and the arms straight before a knee comes under).
   The battle says when (raise.ts raiseBusy 2: his body below the kneel and on its way up or down); w is how far the hand
   has gone there, the drawing's own spring on it. The hand a little ahead of his left shoulder and out from it, on the
   ground; the arm solved to it with its bones' own lengths (straight, the hand short of the ground, where the shoulder
   is still too high for it), the elbow out to his left and back. Laid over the finished pose (gl-world.js poseLiving),
   after the clearance, so nothing moves the hand off the ground. EST: 0.14 m ahead, 0.06 m out, the palm 4 cm up.
   (From life 7.336) `at`, where the drawing keeps it: the place on the ground his hand came down, which is where it stays
   while he lowers himself onto it (handSpot is the place this call put it). And his elbow goes from where his hold has
   it to out and back as the hand goes (over the first `pole` of w): with the elbow out and back from the first, it
   stood 7 cm from where the hold had it at the moment the hand set off, and jumped there in one picture. */
const HAND_DOWN={ahead:.14,out:.06,lift:.04,pole:.35};
const HD_T=[0,0,0],HD_P=[0,0,0],HD_AT=[0,0];
function handDown(out     ,w        ,trunk        ,g        ,at      ){
 if(!(w>0))return;
 const F0=Math.cos(trunk),F1=Math.sin(trunk),S=J.lSh*3,h=J.lHa*3;
 /* his left, read off his own shoulders (the map's y runs south, so a turn's sign is no guide) */
 let L0=out[S]-out[J.rSh*3],L1=out[S+1]-out[J.rSh*3+1];const ll=Math.hypot(L0,L1)||1;L0/=ll;L1/=ll;
 const a=rxLen(out,J.lSh,J.lEl),b=rxLen(out,J.lEl,J.lHa);
 const tx=at?at[0]:out[S]+F0*HAND_DOWN.ahead+L0*HAND_DOWN.out,ty=at?at[1]:out[S+1]+F1*HAND_DOWN.ahead+L1*HAND_DOWN.out,tz=g+HAND_DOWN.lift;
 HD_AT[0]=tx;HD_AT[1]=ty;
 HD_T[0]=out[h]+(tx-out[h])*w;HD_T[1]=out[h+1]+(ty-out[h+1])*w;HD_T[2]=out[h+2]+(tz-out[h+2])*w;
 {const E=J.lEl*3,k0=Math.min(1,w/HAND_DOWN.pole),k=k0*k0*(3-2*k0);
  const e0=out[E]-out[S],e1=out[E+1]-out[S+1],e2=out[E+2]-out[S+2],el=Math.hypot(e0,e1,e2)||1;
  HD_P[0]=e0/el*(1-k)+(L0-F0*.3)*k;HD_P[1]=e1/el*(1-k)+(L1-F1*.3)*k;HD_P[2]=e2/el*(1-k)+.2*k;}
 armTo(out,J.lSh,J.lEl,J.lHa,HD_T,HD_P,a,b);
}

root.CinderRagdoll={LIE,Ragdoll,Reaction,REACT,livingPose,zombiePose,ZRATE,J,JOINTS,BONES,RADIUS,rng,WEAPON_LEN,GUNS,gunOf,SUB,GAIT,strideLength,stoopPose,scramblePose,NECK};
root.CinderRagdoll.traversePose=traversePose;   // traverse.js: over, through and under
root.CinderRagdoll.manBuild=manBuild;   // (Over the top 7.394) a man's build as he is drawn
(traversePose       ).fitted=(s     )=>!!(s&&s.vault&&(root       ).CinderVault&&(root       ).CinderVault.planFor(s.vault));   // (Over the top 7.393) drawn from a fit
root.CinderRagdoll.neckModel=NECK;   // (Raise 7.124) the head on its neck
root.CinderRagdoll.reflexPose=reflexPose;root.CinderRagdoll.reflexEnv=reflexEnv;   // Weight and flinch 7.126: the startle
root.CinderRagdoll.gunWeight=gunWeight;root.CinderRagdoll.GUN_HOLD=GUN_HOLD;   // Weight and flinch 7.126: the gun's weight
root.CinderRagdoll.MODELS=MODELS;root.CinderRagdoll.ROLE_MODEL=ROLE_MODEL;root.CinderRagdoll.MODEL_ALIAS=MODEL_ALIAS;root.CinderRagdoll.MODEL_LEN=MODEL_LEN;root.CinderRagdoll.modelOf=modelOf;root.CinderRagdoll.gripOf=gripOf;root.CinderRagdoll.gripHand=gripHand;root.CinderRagdoll.capsOf=capsOf;   // Drawn 7.135
root.CinderRagdoll.clearPose=clearPose;root.CinderRagdoll.TRUNK_SHAPE=TRUNK_SHAPE;root.CinderRagdoll.trunkStd=trunkStd;root.CinderRagdoll.CLEAR=CLEAR;root.CinderRagdoll.gunFrame=gunFrame;   // Clearance 7.127
root.CinderRagdoll.plantFeet=plantFeet;root.CinderRagdoll.FEET=FEET;root.CinderRagdoll.heelUp=FT_UP;   // Clearance 7.127: feet on the ground under them
root.CinderRagdoll.holdFeet=holdFeet;root.CinderRagdoll.HOLD=HOLD;   // (Planted 7.400) the gait's feet held where they came down
root.CinderRagdoll.handOverPose=handOverPose;root.CinderRagdoll.HANDOVER=HANDOVER;   // (Steps across 7.401) from the recording to the gait and back
root.CinderRagdoll.handDown=handDown;root.CinderRagdoll.HAND_DOWN=HAND_DOWN;root.CinderRagdoll.handSpot=HD_AT;   // Rush 7.132: a hand to the ground
root.CinderRagdoll.REST=REST;   // (On the plate 7.256) his stock rests on his carrier (REST.on)
root.CinderRagdoll.freeArm=FREE_ARM;   // (Even keel 7.397) a free arm at rest, for In step to set off from (moves.ts)
root.CinderRagdoll.LEG=LEG;root.CinderRagdoll.ARM=ARM;root.CinderRagdoll.standFigure=standFigure;root.CinderRagdoll.STAND_FEET=STAND_FEET;   // (The rig 7.349) the bones' lengths, for the skin's rest pose
})(typeof globalThis!=='undefined'?globalThis:this);
