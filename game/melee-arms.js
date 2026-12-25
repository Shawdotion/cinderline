/* GENERATED from src/melee-arms.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Striking objects as physics (melee.md §4.3, §4.13, §15.3 C1; MELEE-M1A-REVISED.md items 3-4). Owner: C. Under
   S.meleeModel.

   No object has a "damage". Each is what it is: a mass, a length, where that mass sits along it (so where it balances and
   how hard it is to turn about the hands), where it strikes, what edge or point or face it strikes with, and what it is
   made of. From those and the man's own body (S.bodyOf: arm length, mass, grip strength) come the time to contact, the
   speed at the striking point and the mass behind it (P.meleeDerive here; P.bodyIntent in body.js when the Motor's subset
   is in); what that does to a body is melee-contact.js's (wounds by mechanism). So a fire axe is slow to arrive and
   murderous when it does, a golf club is cruel to a head and poor against a body, and a cheap stainless wall-hanger,
   swung like a sword, snaps at its welded tang where a real katana would cut on.

   M1a's objects are what an American town has (the revision's list), each figure cited, "as sold" (a maker's own
   catalogue figure, as recalled) or EST with why; the mass distribution is given as parts (a shaft, a head, a blade),
   and the point of balance, the moment of inertia about the hands and the centre of percussion are worked out from them
   at load, except where a measurement is cited (the baseball bats). M2 "Steel" (arming sword, longsword, claymore,
   gladius, messer, spear; buckler, round, heater and riot shields) fills the same table: its fields are here already
   (stiff, forte, guard, shield, grips), filled for the katana, null where they do not apply, never a made-up number.

   THE CONTRACT:
   S.meleeObjects[key] = {key, name, kind ('knife'|'blade'|'axe'|'club'|'pry'|'hammer'|'long gun'|'polearm'|'shield'|
     'hand'), src (the citation, or 'EST: why'), phys: {...S.meleeObjectFields}}
   S.meleeObjectFields         the phys fields, their units and meaning (C's test checks every row against it)
   S.holsters[key] = {level (1 open-top .. 3 duty: hood and lock), name, devices [{kind, release, hold (N), know}], src}
   P.meleeDerive(u, key, kind, opts) -> {T (s, movement to contact), v (m/s at the striking point), me (kg effective),
                               reach (m), E (J, ½·me·v²), chamber (rad)} | null; kind 'swing'|'cut'|'butt'|'thrust'|
                               'stamp'|'punch'; opts {lunge, arc (rad of clear chamber), hands}; cached per man, object,
                               kind, lunge, arc and fatigue band (prototype bug 6); from S.bodyOf(u), never a standard man.
   P.meleeObjOf(u) -> key | null    what is in his hands to strike with now (null: his fists)
   S.meleeArmsKey[ARMS key]         melee.js's ARMS entries (kept for the switch-off path) to objects
   P.cqcSkillOf(u) -> 0..1          his close-combat skill until M1c's record exists (u.cqcSkill wins: the duel yard)
   P.meleeFear(u) -> 0..1           what spoils fine control (body.js's rule: arousal past 115 bpm, suppression) */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S}=root.CinderSim,P=S.prototype;
const clamp=(x     ,a     ,b     )=>x<a?a:x>b?b:x;
const MM=S.meleeModel||(S.meleeModel={on:true});
const on=()=>MM.on===true;
/* House 6.7.4: what is in his hands is what he strikes with (P.meleeObjOf below; S.meleeHandsModel). */
const HM=S.meleeHandsModel||(S.meleeHandsModel={on:true});HM.stats??={gun:0};
for(const L of [S.meleeSwitches||(S.meleeSwitches=[]),S.livingSwitches||(S.livingSwitches=[])])if(!L.includes('meleeHandsModel'))L.push('meleeHandsModel');
/* The gun in his hands, if he has one up: 'long' (his long gun) or 'pistol' (the slot he has drawn). Not when his hands
   hold something else he took out (Kit 6.7.3: a knife or the spade, u.kit.hand) or his long gun is slung or hanging
   (Hands 6.7.2: u._handsHeld): then what is in them is what he strikes with. */
const gunInHands=(u     )=>u.noFirearm||u.kit&&u.kit.hand?null:u.activeSlot==='secondary'?(u._handsHeld&&u._handsHeld.pistol==='holster'?null:'pistol'):u.weaponId&&(!u._handsHeld||u._handsHeld.long==='hand')?'long':null;

if(!S.meleeObjectFields)S.meleeObjectFields={};
Object.assign(S.meleeObjectFields,{
 m:'kg, the whole object',
 L:'m, overall length',
 pob:'m, point of balance from the grip (the leading hand\'s centre); negative behind the hands',
 Ig:'kg·m², moment of inertia about the grip (pendulum-measured where cited; else from the parts)',
 Icm:'kg·m², about its centre of mass (Ig = Icm + m·pob²)',
 cop:'m from the grip, centre of percussion about the grip (where a blow stings the hands least) | null',
 hit:'m from the grip, where it strikes (the head, or the cutting sweet spot)',
 grip:'m from the butt, the leading hand\'s centre: what pob, Ig, cop, hit and headAt are measured from',
 shaft:'kg along the handle',head:'kg at the head',headAt:'m, the head from the grip',
 hands:'1 or 2, as it is held to strike',
 grips:'[{at (m from the butt), len (m)}]: where hands go (a longsword\'s two, a rifle\'s wrist and handguard, half-swording)',
 edge:'{sharp 0..1, angle (deg, included), len (m), curve (m of sagitta), bevel (V|convex|chisel|serrated), back 0..1} | null',
 point:'{sharp 0..1, angle (deg), blade (m that can enter), width (m), thick (m)} | null',
 blunt:'{area (cm²), face (flat|round|spike|pick|claw|edge)} | null',
 material:'{kind, hard (HRC) | null, tang (full|hidden|rat-tail|socket|eye|welded|one-piece), yield (N·m bending moment at the weakest section), brittle 0..1}',
 stiff:'N/m, the blade\'s flex at the point (the bind, M2) | null',
 forte:'m from the grip where the strong part of the blade ends (the bind, M2) | null',
 guard:'{cross (m, half-width), hilt (none|tsuba|cross|basket|D-guard)} | null (M2: parries, binds)',
 shield:'{w, h (m), round (bool), face (wood|steel|polycarbonate|aluminium), boss (bool), strap (centre-grip|enarmes|riot)} | null (M2)',
 sling:'bool, a long gun on a sling: it cannot be pulled away, only turned',
 holster:'S.holsters key it is carried in, or null',
 /* (Cold steel 7.392) the blade as it is made, for the drawing: its outline and finish (the battle's own numbers, edge.len
    and point.blade, say how long it is, edge.curve how it curves and point.width the width a stab opens) */
 shape:'{len (m, only where the record has no blade length: a blunt trainer), w0, w1 (m, its width at the hilt and where the point begins), section (flat|sabre|ridge|diamond|lens), edges (0|1|2), drop (share of the width the point lies in from the back), clip (share of the blade over which a single edge\'s back runs in to the point), belly (share of the blade over which the edge rises to it; both edges where there are two), bow (1: edge.curve is the whole blade\'s curve, a katana\'s sori; 0: a knife\'s belly), fuller ([from, to] shares of the blade) | null, finish (polish|satin|hamon|coat|wood), grip (leather|wood|polymer|cord), src} | null'
});
const OBJ=S.meleeObjects||(S.meleeObjects={});
const HOL=S.holsters||(S.holsters={});

/* ---- the objects ----------------------------------------------------------------------------------------------------
   Each is laid out along its length from its back end (the butt, the pommel, the knob; for a butt stroke the muzzle, since
   the buttplate is what strikes): grip = where the leading hand's centre is; parts = [kg, centroid, length] (a part's own
   length gives its own inertia as a rod, m·len²/12; 0 for a lump); hitAt = where it strikes. What is derived: pob, Ig,
   Icm, cop, hit, shaft, head, headAt. A field given in `phys` wins over a derived one (the bats' measured Ig). */
const STEEL=7850;   // kg/m³
const DEF=[
 {key:'kitchenknife',name:'Kitchen knife (20 cm chef\'s knife)',kind:'knife',hands:1,L:.33,grip:.065,hitAt:.26,
  parts:[[.09,.065,.13],[.11,.21,.20]],
  edge:{sharp:.85,angle:34,len:.19,curve:.01,bevel:'V',back:0},
  point:{sharp:.85,angle:25,blade:.20,width:.045,thick:.0022},
  blunt:null,material:{kind:'stainless (X50CrMoV15)',hard:56,tang:'full',yield:60,brittle:.3},
  shape:{w0:.045,w1:.04,section:'flat',edges:1,drop:.12,clip:.2,belly:.45,bow:0,fuller:null,finish:'satin',grip:'polymer',src:'EST: a Western chef\'s knife, 4.5 cm deep at the heel, ground flat from its back to its edge, the back falling a little to the point; a black riveted handle'},
  src:'As sold: a 20 cm (8 in) chef\'s knife, 170-250 g; edge 15-20° a side (EST, the Western grind); yield EST (a 2.2 mm full tang)'},
 {key:'combatknife',name:'Fixed-blade combat knife (USMC fighting knife)',kind:'knife',hands:1,L:.302,grip:.06,hitAt:.23,
  parts:[[.13,.06,.12],[.18,.2,.178]],guard:{cross:.035,hilt:'cross'},
  edge:{sharp:.75,angle:40,len:.15,curve:.008,bevel:'V',back:.3},
  point:{sharp:.8,angle:30,blade:.178,width:.032,thick:.0042},
  blunt:{area:3,face:'round'},material:{kind:'1095 carbon steel',hard:57,tang:'hidden',yield:140,brittle:.15},
  shape:{w0:.032,w1:.032,section:'flat',edges:1,drop:.38,clip:.3,belly:.3,bow:0,fuller:[.06,.6],finish:'coat',grip:'leather',src:'As sold (KA-BAR 1217): 1 1/4 in (3.2 cm) wide, a clip point whose back is ground false over its last third, a fuller along the back, the blade black-coated and its edge ground bright; a grip of stacked leather washers'},
  src:'As sold (KA-BAR USMC 1217): blade 7 in (17.8 cm), overall 11 7/8 in (30.2 cm), 0.7 lb (0.31 kg), 1095 at HRC 56-58; the pommel is the blunt face; yield EST (a peened stick tang)'},
 {key:'folder',name:'Folding knife (lockback, 9.5 cm)',kind:'knife',hands:1,L:.222,grip:.055,hitAt:.17,
  parts:[[.13,.055,.12],[.074,.16,.095]],
  edge:{sharp:.8,angle:36,len:.09,curve:.006,bevel:'V',back:0},
  point:{sharp:.8,angle:30,blade:.095,width:.025,thick:.003},
  blunt:null,material:{kind:'420HC stainless',hard:58,tang:'eye',yield:35,brittle:.35},
  shape:{w0:.025,w1:.025,section:'sabre',edges:1,drop:.36,clip:.35,belly:.35,bow:0,fuller:null,finish:'satin',grip:'wood',src:'As sold (Buck 110): a clip point, hollow-ground (drawn as its flat and its grind), brass bolsters and wood scales'},
  src:'As sold (Buck 110 Folding Hunter): blade 3 3/4 in (9.5 cm), 7.2 oz (0.2 kg) with brass bolsters; yield EST (the pivot and the lock are the weak point)'},
 {key:'machete',name:'Machete (46 cm)',kind:'blade',hands:1,L:.61,grip:.07,hitAt:.45,
  parts:[[.15,.07,.15],[.43,.36,.46]],
  edge:{sharp:.55,angle:38,len:.44,curve:.006,bevel:'V',back:0},
  point:{sharp:.35,angle:60,blade:.2,width:.05,thick:.003},
  blunt:null,material:{kind:'1075 carbon steel',hard:50,tang:'full',yield:180,brittle:.05},
  shape:{w0:.045,w1:.055,section:'flat',edges:1,drop:.2,clip:.12,belly:.15,bow:0,fuller:null,finish:'coat',grip:'polymer',src:'EST: an 18 in Latin machete, widening a little toward its point, painted black with its edge ground bright; a riveted polymer handle'},
  src:'melee.md §4.13 (0.5-0.7 kg); as sold: an 18 in (46 cm) blade, 1.25-1.3 lb; edge EST (field-sharpened, thick and tough)'},
 {key:'hatchet',name:'Hatchet (35 cm, one-piece steel)',kind:'axe',hands:1,L:.356,grip:.08,hitAt:.33,
  parts:[[.25,.15,.3],[.52,.33,0]],
  edge:{sharp:.55,angle:32,len:.083,curve:.01,bevel:'convex',back:0},
  point:null,blunt:{area:9,face:'flat'},material:{kind:'forged carbon steel',hard:52,tang:'one-piece',yield:400,brittle:.05},
  src:'As sold (Estwing Sportsman\'s, 14 in): about 1.7 lb (0.77 kg), one-piece forged; the head\'s share and the poll\'s face EST'},
 {key:'fellingaxe',name:'Felling axe (3.5 lb head, 36 in hickory)',kind:'axe',hands:2,L:.91,grip:.12,hitAt:.86,
  parts:[[.63,.45,.91],[1.59,.86,0]],grips:[{at:.05,len:.1},{at:.12,len:.1}],
  edge:{sharp:.6,angle:28,len:.108,curve:.015,bevel:'convex',back:0},
  point:null,blunt:{area:14,face:'flat'},material:{kind:'forged carbon steel on hickory',hard:52,tang:'eye',yield:500,brittle:.05},
  src:'As sold: a 3.5 lb (1.59 kg) Michigan head on a 36 in (0.91 m) hickory handle (handle 0.63 kg EST, from hickory at 800 kg/m³); both hands at the knob as it lands'},
 {key:'fireaxe',name:'Fire axe (6 lb pick head)',kind:'axe',hands:2,L:.91,grip:.12,hitAt:.85,
  parts:[[.9,.45,.91],[2.72,.85,0]],grips:[{at:.05,len:.1},{at:.12,len:.1}],
  edge:{sharp:.4,angle:36,len:.114,curve:.012,bevel:'convex',back:0},
  point:{sharp:.25,angle:45,blade:.11,width:.02,thick:.02},
  blunt:{area:1.5,face:'pick'},material:{kind:'forged carbon steel on fibreglass',hard:48,tang:'eye',yield:600,brittle:.05},
  src:'melee.md §4.13 (pick head, about 2.7 kg, 0.9 m); as sold: a 6 lb (2.72 kg) pick head on a 36 in fibreglass handle (0.9 kg EST); the pick is the back'},
 {key:'halligan',name:'Halligan bar (30 in)',kind:'pry',hands:2,L:.76,grip:.12,hitAt:.72,
  parts:[[3.1,.38,.76],[1.4,.72,0]],grips:[{at:.06,len:.1},{at:.3,len:.1}],
  edge:null,point:{sharp:.2,angle:50,blade:.1,width:.02,thick:.02},
  blunt:{area:1.2,face:'pick'},material:{kind:'forged 4140 steel, one piece',hard:45,tang:'one-piece',yield:2000,brittle:.02},
  src:'As sold: 30 in (76 cm), 9-12 lb (4.5 kg taken); the adze and pick at one end (1.4 kg EST), the fork at the other'},
 {key:'batwood',name:'Baseball bat (wood, 33 in)',kind:'club',hands:2,L:.84,grip:.15,hitAt:.68,
  parts:[[.88,.57,.84]],grips:[{at:.06,len:.09},{at:.15,len:.09}],phys:{Ig:.2,Icm:.045},
  edge:null,point:null,blunt:{area:15,face:'round'},material:{kind:'ash or maple',hard:null,tang:'one-piece',yield:350,brittle:.4},
  src:'MLB-pattern 33 in (0.84 m), 31 oz (0.88 kg); balance 0.57 m from the knob and about 0.2 kg·m² about the hands (Crisco et al. 2002; Cross & Bower 2006, as recalled); sweet spot 16 cm from the end; contact patch on a head EST 15 cm²'},
 {key:'batalu',name:'Baseball bat (aluminium, 33 in)',kind:'club',hands:2,L:.84,grip:.15,hitAt:.68,
  parts:[[.85,.51,.84]],grips:[{at:.06,len:.09},{at:.15,len:.09}],phys:{Ig:.15,Icm:.04},
  edge:null,point:null,blunt:{area:15,face:'round'},material:{kind:'aluminium 7050',hard:null,tang:'one-piece',yield:500,brittle:.05},
  src:'BBCOR drop-3, 33 in, 30 oz (0.85 kg); balance nearer the hands than wood, so swung faster (Greenwald, Penna & Crisco 2001, as recalled); Ig EST from that'},
 {key:'crowbar',name:'Wrecking bar (36 in, 3/4 in hex)',kind:'pry',hands:2,L:.914,grip:.1,hitAt:.88,
  parts:[[2.03,.457,.914],[.17,.9,0]],grips:[{at:.05,len:.1},{at:.3,len:.1}],
  edge:null,point:null,blunt:{area:3,face:'claw'},material:{kind:'hexagonal carbon steel',hard:40,tang:'one-piece',yield:900,brittle:.02},
  src:'Computed: 3/4 in (19 mm) hex bar, 0.914 m, at 7,850 kg/m³ = 2.03 kg, the hook 0.17 kg EST'},
 {key:'hammer',name:'Claw hammer (16 oz, one-piece steel)',kind:'hammer',hands:1,L:.33,grip:.08,hitAt:.31,
  parts:[[.2,.13,.26],[.45,.31,0]],
  edge:null,point:null,blunt:{area:6.4,face:'flat'},material:{kind:'forged steel',hard:45,tang:'one-piece',yield:500,brittle:.03},
  src:'As sold (Estwing E16C): 16 oz (0.45 kg) head, 13 in (0.33 m); face 1 1/8 in (28.6 mm): 6.4 cm²; shank 0.2 kg EST'},
 {key:'sledge',name:'Sledgehammer (8 lb, 36 in)',kind:'hammer',hands:2,L:.91,grip:.12,hitAt:.86,
  parts:[[.8,.45,.91],[3.63,.86,0]],grips:[{at:.05,len:.1},{at:.12,len:.1}],
  edge:null,point:null,blunt:{area:25.7,face:'flat'},material:{kind:'forged steel on hickory',hard:40,tang:'eye',yield:600,brittle:.03},
  src:'As sold: 8 lb (3.63 kg) head, 36 in hickory (0.8 kg EST); face 2 1/4 in (57 mm): 25.7 cm²'},
 {key:'baton',name:'Expandable baton (21 in, steel)',kind:'club',hands:1,L:.53,grip:.08,hitAt:.47,
  parts:[[.24,.1,.2],[.16,.3,.2],[.08,.49,.1]],
  edge:null,point:null,blunt:{area:4,face:'round'},material:{kind:'4140 steel tubes',hard:40,tang:'one-piece',yield:120,brittle:.05},
  src:'melee.md §4.13 (0.5 kg, 0.53-0.66 m); as sold (ASP Friction Loc 21 in): about 0.48 kg, the heavy tube in the hand; a small impactor (tip and last section, EST 4 cm²)'},
 {key:'riflebutt',name:'Rifle butt (M4 carbine, butt stroke)',kind:'long gun',hands:2,L:.838,grip:.51,hitAt:.838,
  parts:[[3.37,.44,.75]],grips:[{at:.24,len:.2},{at:.51,len:.1}],sling:true,
  edge:null,point:null,blunt:{area:20,face:'flat'},material:{kind:'aluminium receiver, polymer stock',hard:null,tang:'one-piece',yield:400,brittle:.2},
  src:'TM 9-1005-319-10: M4 2.88 kg empty, 0.49 kg a loaded 30-round magazine, 0.838 m stock out; laid out from the muzzle, since the buttplate strikes; the hands at the pistol grip and the handguard'},
 {key:'bayonet',name:'Bayonet on the rifle (M4 and M9)',kind:'long gun',hands:2,L:1.02,grip:.6,hitAt:1.02,
  parts:[[3.37,.4,.75],[.45,.93,.18]],grips:[{at:.33,len:.1},{at:.6,len:.2}],sling:true,
  edge:{sharp:.45,angle:40,len:.15,curve:0,bevel:'V',back:.2},
  point:{sharp:.7,angle:30,blade:.18,width:.032,thick:.006},
  blunt:{area:20,face:'flat'},material:{kind:'steel blade on the rifle',hard:53,tang:'socket',yield:250,brittle:.1},
  shape:{w0:.033,w1:.033,section:'flat',edges:1,drop:.35,clip:.3,belly:.3,bow:0,fuller:null,finish:'coat',grip:'polymer',src:'As issued (M9): a clip point 3.3 cm wide, a saw on its back (not drawn), the blade phosphated black'},
  src:'The M4 as above with the M9 bayonet (7.1 in, 0.18 m blade; 0.45 kg EST bare); the leading hand on the handguard'},
 {key:'katana',name:'Katana (a real one)',kind:'blade',hands:2,L:1.0,grip:.2,hitAt:.78,
  parts:[[.32,.13,.26],[.83,.48,.7]],grips:[{at:.03,len:.1},{at:.2,len:.1}],
  edge:{sharp:.95,angle:24,len:.7,curve:.018,bevel:'convex',back:0},
  point:{sharp:.8,angle:30,blade:.7,width:.031,thick:.007},
  blunt:null,material:{kind:'differentially hardened carbon steel (edge HRC 60, spine about 40)',hard:60,tang:'full',yield:450,brittle:.15},
  stiff:2500,forte:.25,guard:{cross:.04,hilt:'tsuba'},
  shape:{w0:.031,w1:.022,section:'ridge',edges:1,drop:.42,clip:.05,belly:.06,bow:1,fuller:null,finish:'hamon',grip:'cord',src:'EST from nihonto as commonly measured: motohaba 3.1 cm and sakihaba 2.2 cm, shinogi-zukuri (a ridge a third of the way from the back to the edge), a kissaki about 3.5 cm long, its sori the edge curve; the tsuka wrapped in cord'},
  src:'EST from nihonto as commonly measured: nagasa 70 cm, tsuka 25 cm, 1.0-1.3 kg mounted, balance 10-15 cm before the tsuba; the edge a convex 20-25°; yield EST (the nakago at the habaki, about 3 by 0.6 cm of soft steel, 400 MPa)'},
 {key:'katanadeco',name:'Katana (stainless wall-hanger)',kind:'blade',hands:2,L:1.0,grip:.2,hitAt:.78,
  parts:[[.3,.13,.26],[.6,.5,.7]],grips:[{at:.03,len:.1},{at:.2,len:.1}],
  edge:{sharp:.25,angle:48,len:.7,curve:.015,bevel:'V',back:0},
  point:{sharp:.4,angle:45,blade:.7,width:.03,thick:.005},
  blunt:null,material:{kind:'stainless 420J2, unhardened',hard:45,tang:'rat-tail',yield:35,brittle:.8},
  stiff:1200,forte:.2,guard:{cross:.04,hilt:'tsuba'},
  shape:{w0:.03,w1:.024,section:'ridge',edges:1,drop:.42,clip:.06,belly:.06,bow:1,fuller:null,finish:'polish',grip:'cord',src:'EST: the real one in outline, mirror-polished stainless, its etched line for a hamon not drawn'},
  src:'EST: decorative pieces as sold (0.9 kg, unsharpened, 420J2); the tang a threaded rod welded to the blade: 8 mm rod, Z = πd³/32 = 5.0e-8 m³ at 300 MPa is 15 N·m, about twice that with the handle sharing it'},
 {key:'spade',name:'Spade (D-handle)',kind:'polearm',hands:2,L:1.0,grip:.45,hitAt:.97,
  parts:[[.95,.4,.8],[1.15,.9,.25]],grips:[{at:.02,len:.1},{at:.45,len:.12}],
  edge:{sharp:.15,angle:60,len:.2,curve:.02,bevel:'chisel',back:0},
  point:null,blunt:{area:300,face:'flat'},material:{kind:'pressed steel on ash',hard:35,tang:'socket',yield:300,brittle:.05},
  src:'Siegenthaler et al. 2018 measured a spade\'s blow (166.7 J, men\'s mean); a D-handle garden spade 1.0 m, 2.1 kg EST; the flat of the blade is the blunt face'},
 {key:'shovel',name:'Shovel (round point, long handle)',kind:'polearm',hands:2,L:1.47,grip:.75,hitAt:1.38,
  parts:[[1.15,.6,1.2],[1.12,1.33,.3]],grips:[{at:.15,len:.1},{at:.75,len:.12}],
  edge:{sharp:.15,angle:55,len:.22,curve:.03,bevel:'chisel',back:0},
  point:{sharp:.2,angle:70,blade:.12,width:.2,thick:.0025},blunt:{area:350,face:'flat'},
  material:{kind:'pressed steel on ash',hard:35,tang:'socket',yield:280,brittle:.05},
  src:'As sold (a round-point digging shovel): 58 in (1.47 m), about 5 lb (2.3 kg), the pressed blade about 1.1 kg EST; held as it is swung, the hands a hand\'s breadth and a forearm apart up the handle'},
 {key:'etool',name:'Entrenching tool (folding)',kind:'polearm',hands:2,L:.61,grip:.25,hitAt:.58,
  parts:[[.45,.25,.45],[.55,.55,.15]],grips:[{at:.03,len:.1},{at:.25,len:.1}],
  edge:{sharp:.35,angle:45,len:.16,curve:0,bevel:'chisel',back:.2},
  point:null,blunt:{area:120,face:'flat'},material:{kind:'steel',hard:40,tang:'socket',yield:250,brittle:.05},
  src:'As issued (a US folding entrenching tool): 24 in (0.61 m) open, about 1 kg; a sharpened edge EST (soldiers grind one)'},
 {key:'golfclub',name:'Golf club (7-iron)',kind:'club',hands:2,L:.94,grip:.12,hitAt:.92,
  parts:[[.16,.45,.9],[.27,.92,0]],grips:[{at:.04,len:.08},{at:.12,len:.08}],
  edge:null,point:null,blunt:{area:3,face:'edge'},material:{kind:'steel shaft, cast head',hard:null,tang:'socket',yield:60,brittle:.1},
  src:'Siegenthaler et al. 2018 measured a golf club\'s blow (93.5 J); a 7-iron: 37 in, head about 270 g; the toe or the leading edge into a head EST 3 cm²'},
 {key:'pistol',name:'Pistol as a club',kind:'hammer',hands:1,L:.186,grip:.05,hitAt:.15,
  parts:[[.905,.07,.186]],holster:'duty3',
  edge:null,point:null,blunt:{area:6,face:'edge'},material:{kind:'polymer frame, steel slide',hard:null,tang:'one-piece',yield:200,brittle:.2},
  src:'As sold (Glock 17): 905 g with a full magazine, 186 mm; the slide\'s edge EST 6 cm²'},
 {key:'fist',name:'Fist',kind:'hand',hands:1,L:0,grip:0,hitAt:0,parts:[],phys:{m:0,Ig:0,Icm:0,pob:0},
  edge:null,point:null,blunt:{area:30,face:'round'},material:null,
  src:'The hand is part of the arm (its mass is in body.js\'s arm); knuckles on a body EST 20-40 cm²'}
];
function build(d     ){
 let m=0,mx=0;for(const [k,at] of d.parts){m+=k;mx+=k*at;}
 const com=m>0?mx/m:0;
 let Icm=0;for(const [k,at,len] of d.parts)Icm+=k*len*len/12+k*(at-com)*(at-com);
 const pob=com-d.grip;
 const over=d.phys||{};
 const M=over.m!=null?over.m:m,Ic=over.Icm!=null?over.Icm:Icm,po=over.pob!=null?over.pob:pob;
 const Ig=over.Ig!=null?over.Ig:Ic+M*po*po;
 /* the head: the last part when there is more than one (a blade, an axe head, a hammer's), else none */
 const hd=d.parts.length>1?d.parts[d.parts.length-1]:null;
 const phys={m:+M.toFixed(4),L:d.L,pob:+po.toFixed(4),Ig:+Ig.toFixed(5),Icm:+Ic.toFixed(5),
  cop:po>.005?+(Ig/(M*po)).toFixed(4):null,hit:+(d.hitAt-d.grip).toFixed(4),grip:d.grip,
  shaft:hd?+(M-hd[0]).toFixed(4):+M.toFixed(4),head:hd?hd[0]:0,headAt:hd?+(hd[1]-d.grip).toFixed(4):0,
  hands:d.hands,grips:d.grips||[{at:d.grip,len:.1}],edge:d.edge||null,point:d.point||null,blunt:d.blunt||null,
  material:d.material||null,stiff:d.stiff!=null?d.stiff:null,forte:d.forte!=null?d.forte:null,guard:d.guard||null,
  shield:null,sling:!!d.sling,holster:d.holster||null,shape:d.shape||null};
 return{key:d.key,name:d.name,kind:d.kind,src:d.src,phys};
}
for(const d of DEF)if(!OBJ[d.key])OBJ[d.key]=build(d);
/* the same layout for the objects other files add (melee-steel.js: Steel 6.6's swords, polearms and shields) */
S.meleeObjectBuild=build;

/* melee.js's ARMS (the 6.1 exchange, kept for the switch-off path) to the objects. A rifle is its butt unless a bayonet is
   fixed (u.bayonetFixed: a section leader's "fix bayonets", the duel yard): soldiers today do not carry them fixed. */
S.meleeArmsKey={bayonet:'riflebutt',butt:'riflebutt',knife:'combatknife',spade:'etool',hands:null,pistolwhip:'pistol',baton:'baton'};

/* ---- holsters by retention level (Safariland's levels, as recalled: Level I an open-top or a thumb break, Level II one
   device more (the SLS hood or the ALS lock), Level III both; what each device holds against a straight pull while it is
   engaged is EST, from what gives first: a strap's snap opens, a hood's strap or a lock's catch holds until the belt and
   the man move). A device is released by its own movement (`release`), which a snatcher must know (`know`): an officer
   knows his own and his colleagues', a soldier the army's; the infected know nothing and only tug. ---------------------- */
Object.assign(HOL,{
 open:{level:1,name:'Open-top (friction)',devices:[{kind:'friction',release:'draw',hold:25,know:'anyone'}],
  src:'Safariland\'s Level I, as recalled; friction EST (the tension screw)'},
 thumbbreak:{level:1,name:'Thumb break (Level I)',devices:[{kind:'friction',release:'draw',hold:25,know:'anyone'},{kind:'strap',release:'thumb the snap',hold:120,know:'anyone',time:.25}],
  src:'Level I with a strap (as recalled); the snap opens under a pull of about 120 N (EST)'},
 duty2:{level:2,name:'Duty holster, Level II (hood)',devices:[{kind:'friction',release:'draw',hold:25,know:'anyone'},{kind:'hood',release:'rotate the hood forward',hold:900,know:'police',time:.45}],
  src:'Safariland 6280-type SLS (as recalled); hood strength EST (the man and his belt move first)'},
 duty3:{level:3,name:'Duty holster, Level III (hood and lock)',devices:[{kind:'friction',release:'draw',hold:25,know:'anyone'},{kind:'hood',release:'rotate the hood forward',hold:900,know:'police',time:.45},{kind:'lock',release:'press the lock with the thumb',hold:800,know:'police',time:.35}],
  src:'Safariland 6360-type ALS and SLS (as recalled); the lock catches the ejection port; strengths EST'},
 army2:{level:2,name:'Army drop-leg holster, Level II',devices:[{kind:'friction',release:'draw',hold:25,know:'anyone'},{kind:'lock',release:'press the lock with the thumb',hold:800,know:'army',time:.35}],
  src:'Safariland 6004-type (as recalled); EST'}
});

/* ---- the man: his skill and his fear ------------------------------------------------------------------------------- */
/* Until M1c's record (p.cqc) exists, his close-combat skill is what his schooling gives him (EST): an officer's defensive
   tactics at the academy and in service; a soldier's combatives (the basic level) and his training; a townsman's little,
   more if he is fit. u.cqcSkill (the duel yard, a test) wins. Skill buys timing, economy, aim and the edge's alignment,
   never strength his body does not have (body.js). */
const CQ=MM.skill||(MM.skill={police:.45,soldier:.3,trained:.25,civilian:.08,fit:.12,src:'EST until M1c (melee.md §4.16)'});
P.cqcSkillOf=function(u     ){
 if(!u)return 0;
 if(u.cqcSkill!=null)return clamp(+u.cqcSkill,0,1);
 if(u.zombie)return 0;
 if(u.police)return CQ.police;
 if(u.civ||u.civilian){const f=u.civ&&u.civ.fit!=null?u.civ.fit:.5;return clamp(CQ.civilian+CQ.fit*f,0,1);}
 const p=u.person;const tr=p&&p.training!=null?p.training:.5;
 return clamp(CQ.soldier+CQ.trained*(tr-.5)*2,0,.9);
};
P.meleeFear=function(u     ){
 if(!u||u.zombie)return 0;
 const bpm=this.arousalBpm?this.arousalBpm(u):0;
 return clamp(Math.max(u.suppression||0,(bpm-115)/60),0,1);
};

/* What is in his hands to strike with now. A weapon of opportunity he picked up (u.meleeObj: melee-mind.js's pickup) or
   the duel yard's; else melee.js's own idea of what he is holding, as an object. null: his fists. */
P.meleeObjOf=function(u     ){
 if(!u||u.zombie)return null;
 /* what is gone from his hands: broken (a wall-hanger's tang), dropped (a hand whose tendons are cut, an axe left in a
    body), or taken (grapple.js: a long gun pulled from him) */
 const gone=(k     )=>!!(u._mfBroken&&u._mfBroken[k]||u._mfLost&&u._mfLost.key===k||u._grDisarmed&&u._grDisarmed.key===k);
 if(u.meleeObj&&OBJ[u.meleeObj])return gone(u.meleeObj)?null:u.meleeObj;
 const arm=this.meleeWeapon?this.meleeWeapon(u):null,A=S.meleeArms||{};
 let k=null;for(const n in A)if(A[n]===arm){k=n;break;}
 /* (House 6.7.4, S.meleeHandsModel) melee.js's ARMS are 6.1's reading by class: an engineer fights with his spade. That
    is the tool on his belt, not what is in his hands. With his long gun up, the long gun is what he strikes with (its
    butt, or the bayonet on it), and with his pistol drawn, the pistol; the spade comes out only once the gun is gone from
    his hands. Off, the class's tool: the House's man (an engineer, carbine in hand, on every seed) went quiet "with the
    entrenching tool" and swung it between rounds from the carbine, the two in the same two hands. */
 if(k==='spade'&&HM.on){
  const g=gunInHands(u),gk=g==='pistol'?'pistolwhip':g?'bayonet':null;
  if(gk&&!gone(gk==='pistolwhip'?'pistol':u.bayonetFixed?'bayonet':'riflebutt')){k=gk;HM.stats.gun++;}
 }
 const key=k==='bayonet'&&u.bayonetFixed?'bayonet':k!=null&&S.meleeArmsKey[k]!==undefined?S.meleeArmsKey[k]:null;
 return key&&!gone(key)?key:null;
};

/* ---- P.meleeDerive: §4.3's physics for this man and this object ----------------------------------------------------
   The same rules and numbers as body.js's planner (S.bodyMotor when it is loaded; the same figures otherwise): a swing is a
   rotation about the shoulder chain with the torque falling with speed on Hill's line, τ(ω) = τ0·(1 − ω/ω0), against the
   arms' own inertia and the object's about the pivot, while the wrists must also turn the object and give at most τ_W
   (the limit that makes a heavy, far-weighted object slow and gives an optimum mass); a thrust drives the hand along its
   line on its own force-velocity line, moving the object, the arm and in a lunge a share of the body. τ0 232 N·m and ω0
   20.5 rad/s were fitted to five measured blows (Sprenger 2016; Siegenthaler 2018; results.txt E1). Plain arithmetic in
   1 ms steps, cached.
   How much of the arm a thrust or a punch brings with it is learned (6.4.1): a trained puncher locks wrist, elbow and
   shoulder at contact and turns his trunk behind it; an untrained one meets the target with a loose arm. The share of the
   arm's mass coupled goes from .4 to .85 of it with his skill (EST, about the effective masses measured: Olympic boxers
   about 3 kg for an 80 kg man, Walilko 2005; novices well under). Before, every man coupled .75 (a boxer's), so a big
   man who had never fought punched at 5-6 kN. */
const MOTOR_DEF={swing:{tau0:232,w0:20.5,rg:.45,Ib2:.55,Ib1:.30,kappa:.35,one:.6,tauW2:50,tauW1:25,theta:{swing:2.4,cut:1.3,butt:1.6},cutIb:.5},
 thrust:{F0:460,v0:10.25,armMass:.05,armShare:.75,couple:[.4,.85],two:1.6,twoF:1.7,lunge:.35,lungeShare:.12,guard:.42},
 stamp:{F0:1100,v0:6,legShare:.16,D:.45},econ:{base:1.15,skill:.35,fear:.25},std:{arm:.77,mass:80}};
const motor=()=>S.bodyMotor&&S.bodyMotor.swing?S.bodyMotor:MOTOR_DEF;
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
P.meleeDerive=function(u     ,key     ,kind     ,opts     ){
 if(!u||u.zombie)return null;
 opts=opts||{};
 const o=key&&OBJ[key]?OBJ[key].phys:OBJ.fist.phys;
 kind=kind||(key==null?'punch':o.point&&!o.edge?'thrust':'swing');
 const lunge=!!opts.lunge,arc=opts.arc!=null?Math.round(+opts.arc*10)/10:null;
 const fat=clamp(u.fatigue||0,0,1),band=Math.round(fat*10);
 const L=u.injury&&u.injury.limbs,hurt=L?Math.round(((L.lArm||0)+(L.rArm||0))*5):0;
 /* (Blows 7.80) a frame's body is a man's until its series is known (physique.js bodyOf): keyed by it, so it is not kept */
 const ck=(key||'fist')+'|'+kind+'|'+(lunge?1:0)+'|'+band+'|'+hurt+'|'+arc+'|'+(opts.hands||0)+(u.mech?'|'+u.form+':'+u.series:'');
 const C=u._mdc||(u._mdc=new Map());
 if(C.has(ck))return C.get(ck);
 const BM=motor(),b=this.bodyOf?this.bodyOf(u):S.bodyOf(u),seg=b.seg,std=BM.std||MOTOR_DEF.std;
 const armK=seg.arm/std.arm,massK=b.mass/std.mass;
 const skill=this.cqcSkillOf(u),fear=this.meleeFear(u);
 const hands=opts.hands||(kind==='punch'||kind==='cut'||kind==='stamp'?1:o.hands||1);
 const armHurt=L?(hands===2?((L.lArm||0)+(L.rArm||0))/2:(L.rArm||0)):0;
 const str=b.strength.index*(1-.3*fat)*clamp(1-armHurt,0,1);
 const t=this.talentOf?this.talentOf(u):null,spd=t&&t.attr&&t.attr.speed!=null?t.attr.speed:.5;
 /* (Blows 7.80) a built body's limbs move at its actuators' speed against a man's (physique.js S.bodyBuilt limbs.k), not at a
    man's worked from his talent: an S7's 2.1, its punch's top speed 22 m/s where a man's is 10.25; its force and its arm's
    mass come with its body as a man's do, and its joints are held at contact (the thrust's coupling below). body.js's
    planner, which throws the blow, reads the same. */
 const lk=b.limbs&&b.limbs.k>0?b.limbs.k:0;
 const tech=(.8+.25*skill)/.925,quick=lk||.9+.2*spd;
 const sw=BM.swing,th=BM.thrust,ec=BM.econ||MOTOR_DEF.econ;
 let r;
 if(kind==='swing'||kind==='cut'||kind==='butt'){
  const one=hands===1,rg=sw.rg*armK,Ib=(one?sw.Ib1:sw.Ib2)*massK*armK*armK*(kind==='cut'?sw.cutIb:1);
  const Iw=o.Ig+o.m*(rg*rg+2*rg*o.pob),I=Ib+Iw;
  const tauW=(one?sw.tauW1:sw.tauW2)*(.8+.4*b.strength.index)*(1-.3*fat);
  const aW=o.m>0?tauW/Math.max(1e-6,o.Ig+o.m*o.pob*rg):1e9;
  const tau=sw.tau0*str*(one?sw.one:1);
  let Th=(sw.theta[kind]||2.4)*(ec.base-ec.skill*skill+ec.fear*fear);
  if(arc!=null)Th=Math.min(Th,arc);
  if(Th<.3){C.set(ck,null);return null;}
  const run=swingRun(tau,sw.w0*tech*quick,I,aW,Th),R=rg+o.hit;
  const v=run.w*R,me=(Iw+sw.kappa*Ib)/(R*R);
  r={T:run.T,v,me,reach:seg.arm*.92+o.hit,E:.5*me*v*v,chamber:Th};
 }else if(kind==='stamp'){
  const st=BM.stamp||MOTOR_DEF.stamp,mm=st.legShare*b.mass;
  const run=lineRun(st.F0*(b.strength.index||1)*(1-.3*fat),st.v0*quick,mm,st.D);
  r={T:run.T,v:run.v,me:mm,reach:.55*b.stature*.5+.3,E:.5*mm*run.v*run.v,chamber:0};
 }else{
  const two=hands===2,D=th.guard+(lunge?th.lunge*(seg.hipH?seg.hipH/.9:1):0);
  const cp=th.couple||MOTOR_DEF.thrust.couple,share=lk?cp[1]:cp[0]+(cp[1]-cp[0])*clamp(skill,0,1);   // (Blows 7.80) held, as body.js
  const mm=o.m+th.armMass*b.mass*share*(two?th.two:1)+(lunge?th.lungeShare*b.mass:0);
  const run=lineRun(th.F0*str*(two?th.twoF:1),th.v0*tech*quick,mm,D);
  r={T:run.T,v:run.v,me:mm,reach:seg.arm+o.hit+(lunge?th.lunge:0),E:.5*mm*run.v*run.v,chamber:0};
 }
 C.set(ck,r);
 return r;
};

Object.assign(MM,{owner:MM.owner||'C, M, P',objects:OBJ,holsters:HOL});
void on;
})(typeof globalThis!=='undefined'?globalThis:this);
