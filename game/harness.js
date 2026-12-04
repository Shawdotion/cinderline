/* GENERATED from src/harness.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Harness: armour by period and by part (Steel 6.6), and armour as pieces a man wears, struck, spoiled and fitted
   (Harness 6.8; melee.md §3.9 and §7 "M3 Harness"; MEDIEVAL.md §4). Under S.harnessModel with S.meleeModel: off, nothing
   here is read and a man in harness is struck as a man in his shirt.

   WHAT HE WEARS (6.6) is layers over each part of him: a padded jack or gambeson, mail over it, plates over that (a coat of
   plates on the trunk, then the full harness of c. 1450 with every limb in steel), and a helmet. It is worn over the
   wound mechanism that exists (melee-contact.js): an edge must spend its energy through each layer before it reaches
   the skin, a point must part each, and a blunt blow is a force that a plate spreads over the part it covers while the
   padding under it gives in series with the body (C.coverBlunt). The energies are Williams's as quoted secondarily
   (The Knight and the Blast Furnace, 2003: about 120 J to pierce mail and padding; about 100 J for 1.9 mm of wrought
   iron, hardened steel half as much again; hand weapons deliver 60-130 J): marked EST until the book is read. A cut does
   not go through plate at all.

   THE GAPS are where they are on a body: a full harness leaves the armpit (closed by a mail voider over the arming
   doublet), the groin under the fauld (mail), the inside of the elbow (a mail gusset) and the slits of the visor, and a
   point that goes in there meets only what is there. Whether a blow is in a gap is read from where it met him (mcMeet's
   point on his body boxes), never from a die: a thrust laid on the armpit by a steady hand goes in; the same thrust from
   a shaking one meets the breastplate.

   THE WEIGHT AND THE BREATH: the harness is a load his legs carry (locomotion.js loadOf: his start and pace), and it
   tires him faster than its weight alone: Askew, Formenti & Minetti 2012 (Proc R Soc B 279:640) measured walking in
   armour at 2.1-2.3 times the cost unloaded and running 1.9 times, mostly from the swinging armoured limbs and the
   breathing the breastplate restricts (heart.js reads P.bodyEffortK). A visor down narrows what his eyes take in to
   what is in front of him, and darkens it (melee-contact.js mcSeeing).

   PIECES (Harness 6.8, S.harnessPiecesModel). A harness stops being a preset: it is the pieces a man has on, each a real
   object (S.harnessPieces): what of his body it covers (a band of a box's height on its front, sides or back), its steel
   or mail or cloth, its thickness, its straps. Its mass is its own geometry: area from the measure it was made to
   (physique.js's stature, girth and segments) times thickness times 7.85 g/cm³ for plate, rings for mail (riveted flat
   rings of 8 mm, Jaquet et al. 2016's replica), layers of linen for cloth; so a big man's harness is heavier, and the
   full harness of c. 1450 comes out at the Met's 20-25 kg with its helm at 2-4 kg (checked, not set). What it costs him
   to move in it is where that mass rides: a kilogram on the feet costs some five times one on the trunk (Soule &
   Goldman 1969, 4.7-6.4, as recalled), graded up the limb by the square of the distance from the hip (a moment arm
   swung each stride; the arms half as much again, EST), through Pandolf's load term, and a breastplate closed by a
   backplate restricts his breathing (Askew: the measured cost 2.1-2.3 against 1.9 predicted from the loading alone,
   the difference put on the cuirass: EST 1.15). Only what physique.js's Pandolf does not already count is added.
   The presets stay (none, jack, mail, transitional, plate: every caller keeps working) as lists of pieces, and the
   pieces make four more: a munition harness (iron of q 0.6, made for nobody), a brigandine and sallet, a breastplate and
   helm, a fitted Gothic harness (hardened, the knight's).
   THE POINT AND THE ANGLE: through plate a point must part the steel along the line it takes, the thickness over the
   cosine of its angle to the surface (melee-contact.js meleeWound: obliquity counted there once), at Williams's 55 J for
   1 mm of mild steel struck square, rising as the thickness to the 1.6 (Atkins & Blyth via Williams), times the steel's
   quality (q: munition iron 0.5, hardened 1.5; secondhand); a sword's point is wider and blunter than the bodkin those
   figures are for, and pays for it (EST). Past the angle its sharpness lets it bite at, it skids, and runs on along the
   plate: where it runs to (the armpit's voider beside the breastplate, the groin under the fauld) is where it goes in.
   DAMAGE THAT STAYS (S.harnessDamageModel): a blunt blow above what a plate takes elastically leaves a dent, and the
   padding there is spent (a helm dented past its lining strikes the skull); a point through plate leaves a hole, a ring
   broken leaves a hole in mail; an edge on a strap's place parts it (an edge cannot bite plate: it is turned along the
   steel as a skidding point is, and one that runs onto a strap at the plate's edge cuts it), and the piece hangs (it
   covers his front only) or
   falls to the ground (sim.harnessGround, and kit.js's ground items); a heavy blow round a visored helm turns it on his
   head if it is more than what holds it (a sallet on its chin strap turns sooner than a bascinet laced to its aventail,
   a great bascinet stapled to the breast hardly at all) and he sees next to nothing until he sets it right.
   FIT (S.harnessFitModel): made to his measure, or to another man's (a looted harness, a munition one made for the
   period's average man): the misfit from his stature and girth against the measure; it costs effort (it rubs and rides),
   widens the joints' gaps, puts the slit off his eyes and lets the helm turn sooner.
   THE VISOR: u.harness.visorUp (the visor's own decision is harness-body.js's): up, the face is open and his eyes are
   his own; down, the slit. With the pieces model off this is 6.6 to the bit, but for visorUp and askew, which only that
   decision writes.

   THE CONTRACT
   S.harnessModel = {on, presets, stats}; S.harnessPresets[key] = {label, era, kg, effort, visor, parts {part: cover},
                    gaps [{name, part, cover, lat, dz}]} (the four of 6.6; with pieces, also cls, pieces, q, made)
   S.harnessPieces[id] = {label, layer ('plate'|'coat'|'mail'|'cloth'), on (where its mass rides), pair, zones, straps,
                    gaps (the gaps it closes), helm, visor, fix, t (mm), layers, area (G) -> m², hangsFrom}
   P.harnessWear(u, keyOrSpec)      puts it on him (u.harness, u.harnessKg); null takes it off. spec {preset, pieces
                                    [ids | piece records], q, measure {H, M} | 'own' | 'nobody', fit (0..1), state, lost,
                                    butted (its mail of butted rings)}
   u.harness (pieces on) = {key (the class: jack|mail|transitional|plate), preset, label, visor (a visored helm on him),
                    visorUp, askew (s it was knocked round, or 0), fit (1 his own measure), kg, effort, breath, pieces
                    [{id, def, side, label, layer, q, kg, t, worn ('on'|'hanging'|'loose'), straps [{name, J, cut,
                    fastened}], dents [], holes [], rings []}], lost [ids], measure, q, ver}; off, 6.6's {key,label,
                    visor,effort}
   S.harnessCoverOf(u, part, gap)   what covers that part (or that gap) as anyone looking at him can see: a cover key
   S.harnessGapsOf(u)               the gaps he leaves, for a man who knows to look for them ([{name, part, cover, lat, dz,
                                    half, plan {f, s} on a man lying}])
   S.harnessStackOf(u, part, gap)   the layers he believes there, for the imagined blow (melee-steel.js)
   P.coverAt(u, cp, m, part)        (wrapped) what a blow that met him at m meets; with pieces it leaves m.harn (the stack
                                    there: key, piece, plate {t, q, E1}, stab, cut, blunt, strap, Ek, square) and m.harnPart
   P.harnessPieceAt(u, part, m)     {piece, state} at that meeting (null if none), standing or lying
   P.harnessStruck(v, m, res, key, by)   the damage a blow did (melee-contact.js calls it after the wound)
   P.harnessVisor(u, up), P.harnessSetRight(u)   visorUp; askew back to 0
   P.harnessFasten(u, id, strap, fastened), P.harnessRemove(u, id) -> piece, P.harnessAdd(u, piece)   (arming.js's)
   P.harnessDrop(u, piece, why) -> ground item;  P.harnessToGround(piece, x, y, angle, from, why, extra) -> item (a piece taken
                                    off, laid down);  S.harnessGroundOf(sim) -> [item]  {kind 'harness', piece, x, y, z,
                                    angle, taken}: the same record is in kit.js's ground items (put back if kit.js's cap
                                    lets it go); whoever takes it up sets taken
   u.harness.breath                 the cuirass's restriction (1, 1.03-1.15), counted once: in the cost of moving
                                    (P.bodyEffortK, Askew's measured cost); the visor's on his breath's return is harness-
                                    body.js's (P.bodyRecoverK), which does not read this
   P.harnessAdd/Remove/Fasten re-derive, and Add/Remove re-key (none left: u.harness null); P.harnessMake(u, spec) the pieces
                                    laid out, straps undone; P.harnessTakeUp(item); S.harnessMassOf(id, measure);
                                    S.harnessLyingAt(sim, u, gap|part) -> {f, s, box, region} on a man lying
   a part of a piece is held while a strap holding it is fastened (arming.js's rule): unheld, it covers his front only
   S.harnessLieFace(u) 'up'|'down';  S.harnessLyingPart(sim, v, m, part);  S.harnessSkid(point) -> rad
   S.harnessDress(u) -> the drawing's summary;  S.harnessRecordOf(u) -> the record a household keeps
   cover keys (melee-contact.js C.coverCut / coverStab / coverBlunt, infection.js IN.skin, grapple.js): gambeson, mail,
                    mailgambeson, coatofplates, harness (plate over the arming doublet), helm (a helmet over its
                    lining); a brigandine is coatofplates, butted mail is mail, a damaged plate is still harness: what
                    differs is carried on the meeting (m.harn), never a new key */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S}=root.CinderSim,P=S.prototype;
const clamp=(x     ,a     ,b     )=>x<a?a:x>b?b:x;
const DM=()=>root.CinderDMath;
const MM=S.meleeModel||(S.meleeModel={on:true});
const HM=S.harnessModel||(S.harnessModel={on:true});
for(const L of [S.meleeSwitches||(S.meleeSwitches=[]),S.livingSwitches||(S.livingSwitches=[])])if(!L.includes('harnessModel'))L.push('harnessModel');
const on=()=>MM.on===true&&HM.on===true;
/* Harness 6.8's switches: off, the 6.6 harness exactly (S.harnessPieceSwitches; the comp fix's own is melee-mind.js's) */
const PM=S.harnessPiecesModel||(S.harnessPiecesModel={on:true}),DG=S.harnessDamageModel||(S.harnessDamageModel={on:true}),
 FM=S.harnessFitModel||(S.harnessFitModel={on:true});
if(!S.meleeCompFixModel)S.meleeCompFixModel={on:true};
S.harnessPieceSwitches=['harnessPiecesModel','harnessDamageModel','harnessFitModel','meleeCompFixModel'];
for(const L of [S.meleeSwitches,S.livingSwitches])for(const n of S.harnessPieceSwitches)if(!L.includes(n))L.push(n);
const pieces=()=>on()&&PM.on===true;
const damageOn=()=>pieces()&&DG.on===true;
const fitOn=()=>pieces()&&FM.on===true;
/* (6.8, the integration) this file honours u.harness.visorUp and askew itself, in its cover, its gaps and mcSeeing, with the
   pieces model on or off: harness-body.js needs no stand-ins for them */
HM.visorUpOwn=true;

/* ---- what each layer takes (EST; Williams as above) ------------------------------------------------------------- */
const C=MM.contact||(MM.contact={});
Object.assign(C.coverCut||(C.coverCut={}),{gambeson:35,mail:150,mailgambeson:260,coatofplates:1e9,harness:1e9,helm:1e9});
Object.assign(C.coverStab||(C.coverStab={}),{gambeson:22,mail:55,mailgambeson:120,coatofplates:170,harness:240,helm:240});
/* blunt: k the padding's stiffness in series (N/m: 20-30 layers of linen give a few centimetres under a blow, EST), area
   the plate's spread (cm²), tau a helmet lining's drawing out of the contact (s; bare, 7 ms) */
C.coverBlunt=Object.assign(C.coverBlunt||{},{gambeson:{k:.12e6},mailgambeson:{k:.12e6},coatofplates:{k:.12e6,area:60},
 harness:{k:.18e6,area:80},helm:{k:.25e6,area:60,tau:.011,absorb:.7}});

/* ---- the harnesses ------------------------------------------------------------------------------------------------
   parts are the wound model's (melee-contact.js ANAT): brain (the cranium), eye, face, jaw, neck, trunk (chest and belly),
   humerus, forearm, hand, femur (the hips and thighs), knee, tibia. A part not named is his clothes. lat (m, to his left)
   and dz (m, up) place a gap off the middle of its part for a 1.8 m man, as the aim lays it (melee-steel.js). */
const PRESETS     =S.harnessPresets={
 none:{label:'No armour',era:null,kg:0,effort:1,visor:false,parts:{},gaps:[]},
 jack:{label:'Padded jack and kettle hat (a militiaman, c. 1400)',era:1400,kg:6.5,effort:1.15,visor:false,
  parts:{brain:'helm',trunk:'gambeson',humerus:'gambeson',forearm:'gambeson',femur:'gambeson'},gaps:[]},
 mail:{label:'Mail hauberk over a gambeson, coif and helm (c. 1300)',era:1300,kg:16,effort:1.35,visor:false,
  parts:{brain:'helm',neck:'mailgambeson',trunk:'mailgambeson',humerus:'mailgambeson',forearm:'mailgambeson',hand:'mail',femur:'mailgambeson',knee:'mail',tibia:'mail'},
  gaps:[]},
 transitional:{label:'Coat of plates, mail and a visored bascinet (c. 1370)',era:1370,kg:22,effort:1.5,visor:true,
  parts:{brain:'helm',eye:'helm',face:'helm',jaw:'helm',neck:'mailgambeson',trunk:'coatofplates',humerus:'mailgambeson',forearm:'harness',hand:'harness',femur:'harness',knee:'harness',tibia:'harness'},
  gaps:[{name:'visor',part:'eye',cover:'bare',lat:0,dz:0},{name:'armpit',part:'trunk',cover:'mailgambeson',lat:.15,dz:.19},
   {name:'elbow',part:'forearm',cover:'mailgambeson',lat:.265,dz:.1}]},
 plate:{label:'Full harness (c. 1450)',era:1450,kg:25,effort:1.6,visor:true,
  parts:{brain:'helm',eye:'helm',face:'helm',jaw:'harness',neck:'harness',trunk:'harness',humerus:'harness',forearm:'harness',hand:'harness',femur:'harness',knee:'harness',tibia:'harness'},
  gaps:[{name:'visor',part:'eye',cover:'bare',lat:0,dz:0},{name:'armpit',part:'trunk',cover:'mailgambeson',lat:.15,dz:.19},
   {name:'groin',part:'femur',cover:'mailgambeson',lat:0,dz:.03},{name:'elbow',part:'forearm',cover:'mail',lat:.265,dz:.1}]}
};
HM.presets=PRESETS;
HM.stats=HM.stats||{gaps:{},stopped:{},through:{},wear:0};

/* ---- 6.6's wearing, cover and gaps (the pieces model off) ---------------------------------------------------------- */
function wear66(u     ,key     ){
 /* a preset 6.8 added is worn as the 6.6 harness of its class */
 const K=key&&PRESETS[key]&&!PRESETS[key].parts&&PRESETS[key].cls?PRESETS[key].cls:key,H=K&&PRESETS[K];
 if(!H||K==='none'){if(u.harness)u.harness=null;if(u.harnessKg)u.harnessKg=null;return null;}
 u.harness={key:K,label:H.label,visor:H.visor,effort:H.effort};u.harnessKg=H.kg;HM.stats.wear++;
 return u.harness;
}
P.harnessWear=function(u     ,key     ){
 if(!u)return null;
 /* whatever he wears of the period, he wears nothing of today's: no plate carrier, no modern helmet */
 if(on()){u.armour=null;u.helmet=null;u.headgear='none';}
 /* (6.8) a man's harness taken off is set to null, never deleted: a deleted field turns him into a table (test-tempo-51) */
 if(!pieces())return wear66(u,typeof key==='object'&&key?key.preset||key.key:key);
 return wearPieces(this,u,key);
};
S.harnessCoverOf=function(u     ,part     ,gap     ){
 if(on()&&u&&u.harness&&u.harness.pieces&&pieces())return coverOfP(u,part,gap);
 const H=on()&&u&&u.harness&&PRESETS[u.harness.key];if(!H)return'sleeve';
 if(gap){const g=H.gaps.find((x     )=>x.name===gap);if(g)return g.cover;}
 /* (6.8) the visor raised (harness-body.js decides it): the face is open */
 if(u.harness.visorUp&&(part==='eye'||part==='face'))return'bare';
 return H.parts[part]||'sleeve';
};
S.harnessGapsOf=function(u     ,sim     ){
 if(on()&&u&&u.harness&&u.harness.pieces&&pieces()){if(sim)CUR=sim;return gapsOfP(u);}
 const H=on()&&u&&u.harness&&PRESETS[u.harness.key];if(!H)return[];
 return H.gaps.filter((g     )=>g.name!=='visor'||u.harness.visor&&!u.harness.visorUp);
};

/* ---- which gap a blow met, from where it met him ------------------------------------------------------------------ */
function gapAt(H     ,u     ,m     ,part     ){
 if(!m||!m.box||m.down)return null;
 const b=m.box,f=clamp((m.zr-b.z0)/Math.max(1e-6,b.z1-b.z0),0,1),hs=b.hs||.1,lat=Math.abs((m.lat||0)-(b.s||0));
 for(const g of H.gaps){
  const front=(m.f||0)-(b.f||0)>=.5*(b.hf||.1),notBack=(m.f||0)-(b.f||0)>=-.3*(b.hf||.1);
  if(g.name==='visor'&&u.harness.visor&&!u.harness.visorUp&&part==='eye'&&Math.abs(f-.515)<.03&&front&&Math.abs((m.lat||0)-(b.s||0))<.35*hs)return g;   // the slit, a finger's breadth, across his face
  if(g.name==='armpit'&&part==='trunk'&&m.region==='chest'&&f>=.78&&Math.abs(m.lat||0)>=.7*hs&&notBack)return g;
  if(g.name==='groin'&&m.region==='abdomen'&&part==='femur'&&f<.5&&Math.abs(m.lat||0)<.4*hs)return g;
  if(g.name==='elbow'&&m.region==='arms'&&(part==='forearm'||part==='humerus')&&Math.abs(f-.69)<.07&&(m.f||0)>(b.f||0))return g;
 }
 void lat;
 return null;
}
const baseCover=P.coverAt;
P.coverAt=function(u     ,cp     ,m     ,part     ){
 if(!on()||!u||!u.harness||u.zombie)return baseCover?baseCover.apply(this,arguments):'sleeve';
 if(u.harness.pieces&&pieces())return coverAtP(this,u,cp,m,part);
 const H=PRESETS[u.harness.key];if(!H)return baseCover.apply(this,arguments);
 /* a bite or a grip asks by the coarse part (infection.js: hand, forearm, upper, neck, trunk, leg, face) and no point */
 const fine=part||(({upper:'humerus',leg:'tibia'}       )[cp]||cp);
 /* a gap lets a point in, not an edge or a hammer: the slit and the voider stop those as the steel round them does */
 const g=m&&m.tech==='thrust'?gapAt(H,u,m,fine):null;
 if(g){HM.stats.gaps[g.name]=(HM.stats.gaps[g.name]||0)+1;return g.cover;}
 if(u.harness.visorUp&&(fine==='eye'||fine==='face'))return'bare';
 const c=H.parts[fine];
 if(c)return c;
 return baseCover?baseCover.call(this,u,cp):'sleeve';
};

/* ==== Harness 6.8: the pieces ======================================================================================

   THE MEASURE a harness is made to: a stature H and a mass M (physique.js's record for a man's own), from which the
   girth (mass per metre of stature against the standard man's, square-rooted: physique.js's own `girth`) and the
   segments (his own where his record has them; Drillis & Contini's shares of stature where it has not). The standard
   man of physique.js (1.75 m, 80 kg) has a chest of 1.0 m round (EST, ANSUR-like), and every girth goes with g. */
const NOBODY={H:1.716,M:66.5};              // the period's man (household.js eng1400: Towton, 171.6 cm, BMI 22.6): a munition harness's measure
function geomOf(ms     ){
 const H=ms&&ms.H||1.75,M=ms&&ms.M||80,k=H/1.75,g=Math.sqrt((M/H)/(80/1.75)),sg=ms&&ms.seg||null,hd=1+(k-1)*.3;
 const L=(n     ,s     )=>sg&&sg[n]>0?sg[n]:s*H;
 const headC=.57*hd,r=headC/(2*Math.PI)+.02;
 return{H,M,k,g,hd,chestC:1.0*g,hipC:.98*g,uaC:.33*g,faC:.27*g,thC:.56*g,skC:.38*g,
  ua:L('upperArm',.186),fa:L('forearm',.146),hand:L('hand',.108),th:L('thigh',.245),sk:L('shank',.246),foot:L('foot',.152),
  headC,helmR:r,helmA:4*Math.PI*r*r};
}
function measureOfBody(b     ){return b&&!b.std?{H:b.stature,M:b.mass,seg:b.seg?{upperArm:b.seg.upperArm,forearm:b.seg.forearm,hand:b.seg.hand,thigh:b.seg.thigh,shank:b.seg.shank,foot:b.seg.foot}:null}:{H:1.75,M:80};}

/* ---- the pieces (EST unless cited) ---------------------------------------------------------------------------------
   zones: [region, from, to, faces, |across| at least] on his body boxes (melee-contact.js LAY: the regions brain (his head),
   chest, abdomen, arms, legs; from and to the share of the box's height from its foot, so the same on a short man, a tall
   one, a crouching one and one lying, where the share runs along him from the feet; faces f front, s sides, b back;
   across his left or right of the box's middle, as a share of its half-breadth). A zone tagged 'visor' is the visor.
   Parts by box: brain >= .58 of the head, eye .45, face .25, jaw below; neck the top .11 of the chest; the abdomen's lower
   .66 the hips (femur); arms humerus >= .69, forearm .38, hand below; legs femur >= .86, knee .7, tibia below.
   t mm mean plate (Williams: breastplates 1.5-3 mm, the limbs thinner, about 2 mm at most in the 15th century; tc at the
   middle of the breast); mail riveted flat rings of 8 mm inside, wire 1.6 mm (Jaquet et al. 2016's replica: 8 mm riveted
   flat rings); cloth in layers of linen, 150 g/m² (a quilted jack 20-30 of them; an arming doublet a few, EST).
   straps: where the leather holds it on, behind and inside where the armourer put them out of the way of blows, and the
   energy an edge must have there to part one (EST: a strap a thumb wide, 15-20 J; points and laces less).
   on: where its mass rides, for what it costs to move (the limbs swung each stride). gaps: the gaps it closes from
   behind (a voider the armpit, a gusset the elbow's crook, a mail skirt the groin). hangsFrom: riveted or buckled to
   another piece, it goes where that piece goes. */
const Z=(r     ,a     ,b     ,f     ,x      ,tag      )=>({r,a,b,f,x:x||0,tag:tag||null});
const PIECES     =S.harnessPieces={
 /* the head (helmA: the shell's sphere over his lining, 2 cm out from a head of physique.js's size) */
 bascinet:{label:'bascinet and visor',layer:'plate',on:'head',helm:true,visor:true,fix:'aventail',t:1.9,lining:.25,standoff:.02,area:(G     )=>.78*G.helmA,
  zones:[Z('brain',.55,1,'fsb'),Z('brain',.08,.55,'sb'),Z('brain',.18,.62,'f',0,'visor')],straps:[{name:'chin strap',z:Z('brain',0,.2,'fs'),J:20}]},
 sallet:{label:'sallet and visor',layer:'plate',on:'head',helm:true,visor:true,fix:'strap',t:1.8,lining:.25,standoff:.02,area:(G     )=>.78*G.helmA,
  zones:[Z('brain',.55,1,'fsb'),Z('brain',.2,.55,'s'),Z('brain',0,.55,'b'),Z('brain',.3,.62,'f',0,'visor')],straps:[{name:'chin strap',z:Z('brain',0,.2,'fs'),J:20}]},
 opensallet:{label:'sallet',layer:'plate',on:'head',helm:true,visor:false,fix:'strap',t:1.6,lining:.2,standoff:.02,area:(G     )=>.62*G.helmA,
  zones:[Z('brain',.58,1,'fsb'),Z('brain',.2,.58,'s'),Z('brain',0,.58,'b')],straps:[{name:'chin strap',z:Z('brain',0,.2,'fs'),J:20}]},
 kettle:{label:'kettle hat',layer:'plate',on:'head',helm:true,visor:false,fix:'strap',t:1.6,lining:.2,standoff:.02,area:(G     )=>.74*G.helmA,
  zones:[Z('brain',.62,1,'fsb')],straps:[{name:'chin strap',z:Z('brain',0,.2,'fs'),J:20}]},
 greatbascinet:{label:'great bascinet',layer:'plate',on:'head',helm:true,visor:true,fix:'staples',t:2.1,lining:.3,standoff:.02,area:(G     )=>1.05*G.helmA,
  zones:[Z('brain',.55,1,'fsb'),Z('brain',0,.55,'sb'),Z('brain',.1,.62,'f',0,'visor'),Z('chest',.86,1,'fsb')],
  /* buckled to the backplate and pinned to the breast (the Hastings text, as recalled: Morgan MS M.775; check Dillon 1900) */
  straps:[{name:'buckles behind',z:Z('chest',.86,.95,'b'),J:30}]},
 bevor:{label:'bevor',layer:'plate',on:'head',t:2.0,area:(G     )=>.035*G.k*G.g,zones:[Z('brain',0,.42,'fs'),Z('chest',.89,1,'fs')],
  straps:[{name:'neck strap',z:Z('brain',0,.15,'b'),J:15}]},
 coif:{label:'mail coif',layer:'mail',on:'head',area:(G     )=>.14*G.k*G.hd,zones:[Z('brain',.7,1,'fsb'),Z('brain',0,.7,'sb'),Z('chest',.86,1,'fsb')]},
 aventail:{label:'aventail',layer:'mail',on:'head',area:(G     )=>.11*G.k*G.g,zones:[Z('brain',0,.55,'sb'),Z('chest',.84,1,'fsb')],hangsFrom:'bascinet'},
 /* the trunk: the breast with its plackart, wrapping to his sides; the back the rest; the fauld's lames round his hips */
 breast:{label:'breastplate',layer:'plate',on:'trunk',t:1.8,tc:2.3,te:1.4,breath:1.15,area:(G     )=>.55*G.chestC*.25*G.H*1.12,
  zones:[Z('chest',0,.88,'f'),Z('chest',0,.88,'s'),Z('abdomen',.66,1,'f'),Z('abdomen',.66,1,'s')],
  straps:[{name:'side strap',z:Z('chest',.3,.62,'s'),J:20},{name:'shoulder straps',z:Z('chest',.86,1,'fsb',.45),J:20}]},
 back:{label:'backplate',layer:'plate',on:'trunk',t:1.4,area:(G     )=>.45*G.chestC*.25*G.H*1.08,
  zones:[Z('chest',0,.88,'b'),Z('chest',0,.88,'s'),Z('abdomen',.66,1,'b')],
  straps:[{name:'side strap',z:Z('chest',.3,.62,'s'),J:20},{name:'shoulder straps',z:Z('chest',.86,1,'fsb',.45),J:20}]},
 fauld:{label:'fauld',layer:'plate',on:'trunk',t:1.2,area:(G     )=>.62*G.hipC*.07*G.H*1.15,zones:[Z('abdomen',.35,.75,'fs')],hangsFrom:'breast'},
 tasset:{label:'tasset',layer:'plate',on:'hips',pair:true,t:1.1,area:(G     )=>.09*G.H*.095*G.H*1.1,zones:[Z('abdomen',0,.42,'f',.08)],hangsFrom:'fauld',
  straps:[{name:'tasset strap',z:Z('abdomen',.36,.46,'f',.08),J:15}]},
 coatofplates:{label:'coat of plates',layer:'coat',on:'trunk',t:1.2,breath:1.07,cover:.4,area:(G     )=>.9*G.chestC*.25*G.H,
  zones:[Z('chest',0,.86,'fsb'),Z('abdomen',.5,1,'fsb')],straps:[{name:'buckles behind',z:Z('chest',.3,.6,'b'),J:20}]},
 brigandine:{label:'brigandine',layer:'coat',on:'trunk',t:.9,overlap:1.25,breath:1.07,cover:.6,area:(G     )=>.95*G.chestC*.27*G.H,
  zones:[Z('chest',0,.86,'fsb'),Z('abdomen',.45,1,'fsb')],straps:[{name:'front buckles',z:Z('chest',.2,.7,'f'),J:15}]},
 /* mail */
 haubergeon:{label:'mail haubergeon',layer:'mail',on:'trunk',breath:1.03,area:(G     )=>(G.chestC*.35*G.H+G.hipC*.1*G.H+2*G.uaC*.6*G.ua)*1.15,
  zones:[Z('chest',0,.92,'fsb'),Z('abdomen',.3,1,'fsb'),Z('arms',.69,1,'fsb')],gaps:['armpit','groin']},
 hauberk:{label:'mail hauberk',layer:'mail',on:'trunk',breath:1.03,area:(G     )=>(G.chestC*.35*G.H+G.hipC*.25*G.H+2*(G.uaC*G.ua+G.faC*G.fa)*.9)*1.2,
  zones:[Z('chest',0,.92,'fsb'),Z('abdomen',0,1,'fsb'),Z('arms',.38,1,'fsb'),Z('legs',.75,1,'fsb')],gaps:['armpit','groin','elbow']},
 mufflers:{label:'mail mitten',layer:'mail',on:'hand',pair:true,area:(G     )=>.04*G.k*G.k,zones:[Z('arms',0,.38,'fsb')]},
 /* (chausses laced up behind the leg: its front and sides, EST) */
 chausses:{label:'mail chausse',layer:'mail',on:'shin',pair:true,area:(G     )=>(G.thC*G.th+G.skC*G.sk+.03*G.k)*.75,zones:[Z('legs',0,1,'fs'),Z('abdomen',0,.3,'fs',.08)]},
 mailskirt:{label:'mail skirt',layer:'mail',on:'hips',area:(G     )=>G.hipC*.12*G.H*1.3,zones:[Z('abdomen',0,.75,'fsb'),Z('legs',.8,1,'fsb')],gaps:['groin']},
 voider:{label:'mail voider',layer:'mail',on:'trunk',pair:true,area:(G     )=>.03*G.k*G.k,zones:[],gaps:['armpit']},
 gusset:{label:'mail gusset',layer:'mail',on:'elbow',pair:true,area:(G     )=>.012*G.k*G.k,zones:[],gaps:['elbow']},
 /* cloth */
 doublet:{label:'arming doublet',layer:'cloth',on:'trunk',layers:5,gsm:250,area:(G     )=>(G.chestC*.3*G.H+2*(G.uaC*G.ua+G.faC*G.fa))*1.1,
  zones:[Z('chest',0,.9,'fsb'),Z('abdomen',.4,1,'fsb'),Z('arms',.38,1,'fsb')],gaps:['armpit','elbow','groin']},
 gambeson:{label:'gambeson',layer:'cloth',on:'trunk',layers:20,gsm:150,breath:1.03,area:(G     )=>(G.chestC*.4*G.H+2*(G.uaC*G.ua+G.faC*G.fa)+G.hipC*.1*G.H)*1.15,
  zones:[Z('chest',0,.92,'fsb'),Z('abdomen',0,1,'fsb'),Z('arms',.5,1,'fsb'),Z('legs',.78,1,'fsb')],gaps:['armpit','elbow','groin']},
 jack:{label:'padded jack',layer:'cloth',on:'trunk',layers:25,gsm:150,breath:1.03,area:(G     )=>(G.chestC*.38*G.H+2*(G.uaC*G.ua+G.faC*G.fa)+G.hipC*.1*G.H)*1.15,
  zones:[Z('chest',0,.92,'fsb'),Z('abdomen',0,1,'fsb'),Z('arms',.5,1,'fsb'),Z('legs',.85,1,'fsb')],gaps:['armpit','elbow','groin']},
 /* the arms (pair: left and right) */
 spaulder:{label:'spaulder',layer:'plate',on:'trunk',pair:true,t:1.2,area:(G     )=>.065*G.k*G.g,zones:[Z('arms',.84,1,'fsb')]},
 /* (held by an arming point at his shoulder, under it, and a strap round his arm at its lower edge) */
 pauldron:{label:'pauldron',layer:'plate',on:'trunk',pair:true,t:1.3,area:(G     )=>.10*G.k*G.g,zones:[Z('arms',.8,1,'fsb'),Z('chest',.8,1,'fsb',.72)],
  straps:[{name:'arm strap',z:Z('arms',.77,.83,'fsb'),J:15},{name:'arming point',z:Z('arms',2,2,''),J:10}]},
 rerebrace:{label:'rerebrace',layer:'plate',on:'ua',pair:true,t:.9,area:(G     )=>G.uaC*.55*G.ua*1.12,zones:[Z('arms',.69,.86,'fsb')],
  straps:[{name:'rerebrace strap',z:Z('arms',.72,.8,'f'),J:12}]},
 couter:{label:'couter',layer:'plate',on:'elbow',pair:true,t:1.3,area:(G     )=>.024*G.k*G.g,zones:[Z('arms',.58,.72,'bs')],
  straps:[{name:'couter points',z:Z('arms',.6,.7,'f'),J:8}]},
 vambrace:{label:'vambrace',layer:'plate',on:'fa',pair:true,t:1.0,area:(G     )=>G.faC*.85*G.fa*1.12,zones:[Z('arms',.36,.62,'fsb')],
  straps:[{name:'vambrace buckle',z:Z('arms',.45,.55,'f'),J:12}]},
 gauntlet:{label:'gauntlet',layer:'plate',on:'hand',pair:true,t:.9,glove:.1,area:(G     )=>.045*G.k*G.k,zones:[Z('arms',0,.38,'fsb')]},
 /* the legs (pair) */
 cuisse:{label:'cuisse',layer:'plate',on:'thigh',pair:true,t:1.0,area:(G     )=>.68*G.thC*.8*G.th*1.12,zones:[Z('legs',.84,1,'fs'),Z('abdomen',0,.3,'f',.08)],
  straps:[{name:'upper cuisse strap',z:Z('abdomen',.02,.25,'bs',.08),J:18},{name:'lower cuisse strap',z:Z('legs',.86,.97,'bs'),J:18}]},
 poleyn:{label:'poleyn',layer:'plate',on:'knee',pair:true,t:1.3,area:(G     )=>.03*G.k*G.g,zones:[Z('legs',.68,.86,'fs')],hangsFrom:'cuisse',
  straps:[{name:'poleyn strap',z:Z('legs',.62,.7,'b'),J:12}]},
 greave:{label:'greave',layer:'plate',on:'shin',pair:true,t:.85,area:(G     )=>G.skC*.85*G.sk*1.1,zones:[Z('legs',.1,.7,'fsb')],
  straps:[{name:'upper greave strap',z:Z('legs',.4,.55,'s'),J:12},{name:'lower greave strap',z:Z('legs',.15,.28,'s'),J:12}]},
 sabaton:{label:'sabaton',layer:'plate',on:'foot',pair:true,t:.9,area:(G     )=>.046*(G.foot/.266)*(G.foot/.266),zones:[Z('legs',0,.1,'fsb')],
  straps:[{name:'sabaton laces',z:Z('legs',0,.06,'f'),J:8}]}
};
for(const id in PIECES)PIECES[id].id=id;
const RHO=7850,RING={id:.008,w:.0016},LINEN=1.1,LINENCUT=1.75;   // kg/m³ steel and iron; m mail rings; J a layer of linen to a point, an edge (gambeson 22 and 35 J over 20 layers)
/* What it weighs, from the measure: plate area × thickness × density (and 6 % for its leathers, rivets and buckles, EST);
   mail by its rings (European four-in-one: about one ring per square of its inside diameter, EST; a ring's wire round
   its middle); cloth by its layers */
function massOf(d     ,G     ){
 const A=d.area(G);
 if(d.layer==='plate')return A*d.t/1000*RHO*1.06+(d.lining||0)+(d.glove||0);
 if(d.layer==='coat')return A*(d.overlap||1)*d.t/1000*RHO+A*(d.cover||.4);
 if(d.layer==='mail'){const n=1/(RING.id*RING.id),ring=Math.PI*(RING.id+RING.w)*Math.PI*RING.w*RING.w/4*RHO;return A*n*ring;}
 return A*(d.layers||5)*(d.gsm||150)/1000+.15;
}

/* the presets as pieces (6.6's four keep their parts and gaps for the model off; the four 6.8 adds are worn, with the model
   off, as the 6.6 harness of their class) */
const PIE     ={
 jack:['kettle','jack'],
 mail:['kettle','coif','hauberk','gambeson','mufflers','chausses'],
 transitional:['bascinet','aventail','coatofplates','haubergeon','gambeson','couter','vambrace','gauntlet','cuisse','poleyn','greave','sabaton'],
 plate:['sallet','bevor','breast','back','fauld','tasset','pauldron','rerebrace','couter','vambrace','gauntlet','cuisse','poleyn','greave','sabaton','mailskirt','voider','gusset','doublet'],
 munition:['sallet','bevor','breast','back','fauld','tasset','spaulder','vambrace','gauntlet','cuisse','poleyn','greave','doublet'],
 brigandine:['opensallet','brigandine','doublet','aventail'],
 breastonly:['opensallet','breast','doublet'],
 gothic:['sallet','bevor','breast','back','fauld','tasset','pauldron','rerebrace','couter','vambrace','gauntlet','cuisse','poleyn','greave','sabaton','mailskirt','voider','gusset','doublet']
};
Object.assign(PRESETS.jack,{cls:'jack',q:1,made:'own'});Object.assign(PRESETS.mail,{cls:'mail',q:1,made:'own'});
Object.assign(PRESETS.transitional,{cls:'transitional',q:1,made:'own'});Object.assign(PRESETS.plate,{cls:'plate',q:1.1,made:'own'});
PRESETS.munition={label:'Munition harness (c. 1470: iron, made for nobody)',era:1470,cls:'plate',q:.6,made:'nobody',visor:true};
PRESETS.brigandine={label:'Brigandine and sallet (an archer\'s or a militia captain\'s, c. 1460)',era:1460,cls:'transitional',q:.9,made:'own',visor:false};
PRESETS.breastonly={label:'Breastplate and helm only (c. 1460)',era:1460,cls:'transitional',q:1,made:'own',visor:false};
PRESETS.gothic={label:'Gothic harness (c. 1480, hardened, made to his measure)',era:1480,cls:'plate',q:1.5,made:'own',visor:true};
for(const k in PIE){PRESETS[k].pieces=PIE[k];
 if(PRESETS[k].kg==null){const G=geomOf({H:1.75,M:80});let s=0;for(const id of PIE[k])s+=massOf(PIECES[id],G)*(PIECES[id].pair?2:1);PRESETS[k].kg=Math.round(s*10)/10;}
 if(PRESETS[k].effort==null)PRESETS[k].effort=PRESETS[PRESETS[k].cls].effort;}
S.harnessPresetKeys=['none','jack','mail','transitional','plate','munition','brigandine','breastonly','gothic'];

/* ---- a harness put on ------------------------------------------------------------------------------------------- */
function strapsOf(d     ){return(d.straps||[]).map((s     )=>({name:s.name,J:s.J,cut:false,fastened:true}));}
function instOf(d     ,side     ,G     ,q     ){
 /* (ms: the measure it was made to, which goes with it when it is taken off one man and put on another: arming.js) */
 return{id:d.pair?d.id+'.'+side:d.id,def:d.id,side:d.pair?side:null,label:(d.pair?(side==='L'?'left ':'right '):'')+d.label,layer:d.layer,
  q:d.layer==='plate'||d.layer==='coat'?q:1,kg:massOf(d,G),t:d.t||0,worn:'on',straps:strapsOf(d),dents:[],holes:[],rings:[],r:d.helm?G.helmR:0,ms:{H:G.H,M:G.M}};
}
/* misfit (0 his own measure): how far he is from the man it was made for, in stature and in girth, and which way (EST).
   A harness too big is taken in with its straps and points and rides on him: 12 % of stature or 25 % of girth too big is
   one that does not fit at all. One too small binds: its lames are short at the joints (6 % of stature does not fit at
   all), and a plate that goes round him lets out only as far as its straps reach (FIT.letOut, 6 % of girth: a few
   fingers of strap on a man's chest); past that it does not close, and hangs on him by what still holds it (SHUT). The
   two together as a distance, not a sum. Mail and cloth forgive most of it, plate little. */
const SENS     ={plate:1,coat:.6,mail:.3,cloth:.15};
const FIT={big:{H:.12,g:.25},small:{H:.06,g:.12},letOut:.06};
function misfitOf(Gw     ,Gm     ){
 const rH=Gw.H/Gm.H-1,rg=Gw.g/Gm.g-1,sH=rH>0?rH/FIT.small.H:-rH/FIT.big.H,sg=rg>0?rg/FIT.small.g:-rg/FIT.big.g;
 return clamp(Math.sqrt(sH*sH+sg*sg),0,1.5);
}
/* the straps that close a plate round him (the cuirass's at his sides, a coat's, every buckle of a limb's): on a man too
   stout for it they do not meet */
const SHUT     ={breast:[0],back:[0],coatofplates:[0],brigandine:[0],vambrace:'all',rerebrace:'all',cuisse:'all',greave:'all'};
const shutAt=(def     ,i     )=>{const s=SHUT[def];return s==='all'||!!s&&s.includes(i);};
/* a strap that holds: whole, fastened, and not one that cannot close on him */
const holds=(p     ,i     )=>{const s=p.straps[i];return!!s&&!s.cut&&s.fastened!==false&&!(p.short&&shutAt(p.def,i));};
function wearPieces(sim     ,u     ,spec     ){
 const key=typeof spec==='string'||spec==null?spec:spec.preset||null;
 if(spec==null||spec==='none'||key==='none'&&!(spec&&spec.pieces)){if(u.harness)u.harness=null;if(u.harnessKg)u.harnessKg=null;return null;}
 const Pre=key&&PRESETS[key]||null,sp=typeof spec==='object'?spec:{};
 if(!Pre&&!sp.pieces){if(u.harness)u.harness=null;if(u.harnessKg)u.harnessKg=null;return null;}
 const b=sim.bodyOf?sim.bodyOf(u):S.bodyOf(u),Gw=geomOf(measureOfBody(b));
 const made=sp.measure==='nobody'||!sp.measure&&Pre&&Pre.made==='nobody'?'nobody':sp.measure&&typeof sp.measure==='object'?'other':'own';
 const ms=made==='nobody'?NOBODY:made==='other'?sp.measure:measureOfBody(b),Gm=geomOf(ms);
 const q=sp.q!=null?sp.q:Pre&&Pre.q!=null?Pre.q:1;
 const list       =[];
 for(const x of sp.pieces||Pre.pieces){
  if(x&&typeof x==='object'){list.push(Object.assign({},x,{straps:(x.straps||[]).map((s     )=>Object.assign({},s)),dents:(x.dents||[]).slice(),holes:(x.holes||[]).slice(),rings:(x.rings||[]).slice()}));continue;}
  const d=PIECES[x];if(!d)continue;
  if(d.pair){list.push(instOf(d,'L',Gm,q),instOf(d,'R',Gm,q));}else list.push(instOf(d,null,Gm,q));
 }
 /* mail of butted rings (cheap, or made in haste: its rings spring open where riveted ones hold; the stack's energies) */
 if(sp.butted)for(const p of list)if(p.layer==='mail')p.butted=true;
 /* what a household's record carries over: dents, holes, rings, cut straps, pieces lost */
 const ST=sp.state||null;
 if(ST)for(const p of list){const r=ST[p.id];if(!r)continue;
  if(r.dents)p.dents=r.dents.map((x     )=>Object.assign({},x));if(r.holes)p.holes=r.holes.map((x     )=>Object.assign({},x));if(r.rings)p.rings=r.rings.map((x     )=>Object.assign({},x));
  if(r.cut)for(const i of r.cut)if(p.straps[i])p.straps[i].cut=true;}
 const lost=sp.lost?sp.lost.slice():[];
 /* the class every reader of u.harness.key knows (hold.js hears plate and mail by it, the drawing's colours): the preset's,
    else what the pieces make (plate on the trunk and the limbs, some plate, mail, cloth) */
 const has     =(f     )=>list.some(p=>PIECES[p.def]&&f(PIECES[p.def]));
 const cls=Pre&&Pre.cls?Pre.cls:has((d     )=>d.layer==='plate'&&d.on==='trunk'&&!d.helm)&&has((d     )=>d.layer==='plate'&&(d.on==='shin'||d.on==='thigh'))?'plate':
  has((d     )=>d.layer==='plate'||d.layer==='coat')?'transitional':has((d     )=>d.layer==='mail')?'mail':'jack';
 const H     ={key:cls,preset:key||'pieces',label:Pre&&Pre.pieces?Pre.label:'Pieces of harness',visor:false,visorUp:false,askew:0,askewA:0,fit:1,kg:0,effort:1,breath:1,
  pieces:list.filter(p=>!lost.includes(p.id)),lost,measure:{H:Gm.H,M:Gm.M},made,q,ver:1,misfit:0,Leff:0,slit:0,_c:null};
 /* the fit: his measure against the harness's, piece by piece as each forgives it */
 const raw=fitOn()?misfitOf(Gw,Gm):0;
 H.misfitRaw=raw;
 if(sp.fit!=null&&fitOn())H.misfitRaw=clamp(1-sp.fit,0,1.5);
 /* a helm too big for his head settles onto his brow: the slit sits low on his face by about three times its spare
    radius as the lining gives (EST); too small, it perches high */
 H.slit=H.slit0=fitOn()?clamp((Gm.headC-Gw.headC)/(2*Math.PI)*3,-.02,.02):0;
 u.harness=H;derive(sim,u);HM.stats.wear++;
 return H;
};
/* what follows from what he has on and how it is fastened: worn, kg, the effort's load, the breath, the visor, the cache */
function wornOf(p     ){
 const S0=p.straps;if(!S0||!S0.length)return p.fastened===false?'loose':'on';
 let hold=0,cut=0;for(let i=0;i<S0.length;i++){if(S0[i].cut)cut++;else if(holds(p,i))hold++;}
 if(hold===S0.length)return'on';
 /* a helm sits on his head with its strap cut: loose on him, turned by less, not on the ground */
 if(hold===0)return cut&&!(PIECES[p.def]&&PIECES[p.def].helm)?'fallen':'loose';
 return'hanging';
}
/* the weight of a kilogram by where it rides, in kilograms on the trunk: legs 1 + 4.5 (x/L)², x its distance from the hip
   over the leg's length (the foot 5.5: Soule & Goldman 1969's 4.7-6.4, as recalled); arms 1 + (x/L)² (EST: an arm swings
   a smaller arc than a leg in a stride) */
const RIDE     ={head:1,trunk:1,hips:1+4.5*.15*.15,thigh:1+4.5*.3*.3,knee:1+4.5*.5*.5,shin:1+4.5*.72*.72,foot:5.5,ua:1+.3*.3,elbow:1+.5*.5,fa:1+.72*.72,hand:2};
function derive(sim     ,u     ){
 const H=u.harness;if(!H||!H.pieces)return;
 let kg=0,Le=0,br=1,mis=0,mk=0,visor=false,hasBreast=false,hasBack=false;
 /* a plate made for a slighter man (to the harness's measure, or its own off another man) that does not close on him */
 const Gw     =fitOn()?geomOf(measureOfBody(sim&&sim.bodyOf?sim.bodyOf(u):S.bodyOf(u))):null;
 for(const p of H.pieces){const ms=p.ms||H.measure;p.short=!!(Gw&&SHUT[p.def]&&ms&&Gw.g/geomOf(ms).g-1>FIT.letOut);}
 for(const p of H.pieces){
  const d=PIECES[p.def];if(!d)continue;
  /* a piece hung from another goes where that one goes */
  let w=wornOf(p);
  if(d.hangsFrom){const par=H.pieces.find((x     )=>x.def===d.hangsFrom&&(!x.side||!p.side||x.side===p.side))||H.pieces.find((x     )=>x.def===d.hangsFrom);
   if(par){const pw=wornOf(par);if(pw!=='on'&&w==='on')w=pw==='fallen'?'fallen':pw==='loose'&&!(p.straps&&p.straps.length)?'loose':'hanging';}}
  p.worn=w;
  kg+=p.kg;Le+=p.kg*(RIDE[d.on]||1);
  mis+=p.kg*(SENS[d.layer]||.2);mk+=p.kg;
  if(d.helm&&d.visor&&w!=='fallen')visor=true;
  if(p.def==='breast'&&w==='on')hasBreast=true;if(p.def==='back'&&w==='on')hasBack=true;
  if(d.breath&&w==='on'&&p.def!=='breast'&&p.def!=='back')br=Math.max(br,d.breath);
 }
 /* the cuirass closed, breast and back (Askew's restricted breathing: EST 1.15); a breastplate laced open behind less */
 if(hasBreast)br=Math.max(br,hasBack?PIECES.breast.breath:1.08);
 H.kg=Math.round(kg*100)/100;H.Leff=Le;H.breath=br;H.visor=visor;if(!visor){H.visorUp=false;}
 H.misfit=fitOn()&&mk>0?clamp(H.misfitRaw*mis/mk,0,1):0;H.fit=1-H.misfit;
 /* (6.8, arming.js) pieces made to another man's measure than the harness's (taken off a dead man and put on piece by piece):
    each misfits him as its own measure does, and a helm off another man's head puts its slit where that head's would be */
 if(H.slit0!=null)H.slit=H.slit0;
 if(fitOn()&&H.measure&&H.pieces.some((p     )=>p.ms&&(p.ms.H!==H.measure.H||p.ms.M!==H.measure.M))){
  let m2=0;
  for(const p of H.pieces){const d=PIECES[p.def];if(!d)continue;const other=p.ms&&(p.ms.H!==H.measure.H||p.ms.M!==H.measure.M);
   m2+=p.kg*(SENS[d.layer]||.2)*(other?misfitOf(Gw,geomOf(p.ms)):H.misfitRaw);
   if(other&&d.helm&&p.worn!=='fallen')H.slit=clamp((geomOf(p.ms).headC-Gw.headC)/(2*Math.PI)*3,-.02,.02);}
  H.misfit=mk>0?clamp(m2/mk,0,1):0;H.fit=1-H.misfit;
 }
 H.ver=(H.ver||0)+1;H._c=null;
 u.harnessKg=H.kg;
 H.effort=sim?effortAt(sim,u,1.25):1;
}

/* ---- where a blow met him, as his boxes have it ------------------------------------------------------------------- */
/* the share of the box's height (standing) or its length (lying, from his feet), across it, and which face */
function spotOf(sim     ,u     ,m     ){
 const b=m.box;if(!b)return null;
 if(m.down){
  const frac=clamp((m.f-(b.f-b.hf))/Math.max(1e-6,2*b.hf),0,1),relS=clamp((m.lat-b.s)/Math.max(1e-6,b.hs),-1.5,1.5);
  const face=S.harnessLieFace(u),fc=Math.abs(relS)>.75?'s':face==='up'?'f':'b';
  return{region:b.region,frac,relS,relF:fc==='f'?1:fc==='b'?-1:0,face:fc,down:true,side:sideOf(b,relS),len:2*b.hf};
 }
 const frac=clamp((m.zr-b.z0)/Math.max(1e-6,b.z1-b.z0),0,1),relS=clamp((m.lat-b.s)/Math.max(1e-6,b.hs),-1.5,1.5),relF=clamp((m.f-b.f)/Math.max(1e-6,b.hf),-1.5,1.5);
 return{region:b.region,frac,relS,relF,face:relF>.35?'f':relF<-.35?'b':'s',down:false,side:sideOf(b,relS),len:b.z1-b.z0};
}
/* his left or his right: an arm's or a leg's box by which side of him it is on; the trunk's by which half of it */
function sideOf(b     ,relS     ){return b.region==='arms'||b.region==='legs'?(b.s>=0?'L':'R'):(b.s+relS*b.hs>=0?'L':'R');}
/* the representative place of a part (a bite, a grip, a man looking: the front, his weaker side) */
const REP     ={brain:['brain',.79],eye:['brain',.515],face:['brain',.35],jaw:['brain',.12],neck:['chest',.94],trunk:['chest',.5],cspine:['chest',.94],
 spine:['chest',.5],pelvis:['abdomen',.8],humerus:['arms',.78],forearm:['arms',.5],hand:['arms',.2],femur:['legs',.93],knee:['legs',.78],tibia:['legs',.4]};
const COARSE     ={upper:'humerus',leg:'tibia'};
function repSpot(part     ,side     ){const r=REP[part]||REP.trunk;return{region:r[0],frac:r[1],relS:side==='L'?.2:-.2,relF:1,face:'f',down:false,side:side||'L'};}
function inZone(z     ,sp     ){
 if(z.r!==sp.region||sp.frac<z.a-1e-9||sp.frac>z.b+1e-9||z.f.indexOf(sp.face)<0)return false;
 return!(z.x>0&&Math.abs(sp.relS)<z.x);
}
const sided=(p     ,sp     )=>!p.side||p.side===sp.side;
/* (6.8, arming.js's rule, the integration) A part of a piece is held while any strap that holds that part is fastened and
   whole; a strap holds the part of the piece on the box it sits on (the cuisse's lower strap its thigh, its upper the
   hip), and a part on a box no strap of it sits on is held by any of them. A part nothing holds is still there to be seen
   (what anyone looking at him sees is steel), and it turns a blow met square on his front, but not one from the side or
   behind, nor a mouth that finds its edge: it hangs. So a piece half buckled is covered where it is buckled. */
function strapRegions(d     ){
 if(d._sr!==undefined)return d._sr;
 const R=new Set(d.zones.map((z     )=>z.r));
 return d._sr=(d.straps||[]).map((s     )=>R.has(s.z.r)?s.z.r:null);
}
function heldAt(p     ,d     ,sp     ){
 /* (a piece with no straps of its own is held while what it hangs from is: a fauld riveted to a breastplate that nothing holds) */
 const S0=p.straps;if(!S0||!S0.length)return p.fastened!==false&&p.worn!=='loose';
 const sr=strapRegions(d);let named=false;
 for(let i=0;i<S0.length;i++)if(sr[i]===sp.region){named=true;if(holds(p,i))return true;}
 if(named)return false;
 for(let i=0;i<S0.length;i++)if(holds(p,i))return true;
 return false;
}
/* a piece covers a place if it is on him and that part of it held; hanging (a strap cut) or not yet fastened there, it covers
   his front only */
function covers(H     ,p     ,sp     ,opt      ){
 const d=PIECES[p.def];if(!d||!sided(p,sp))return false;
 const w=p.worn;if(w==='fallen')return false;
 if(w!=='on'&&sp.face!=='f'&&!d.helm&&!heldAt(p,d,sp))return false;
 for(const z of d.zones){if(z.tag==='visor'&&H.visorUp)continue;if(inZone(z,sp))return true;}
 return false;
}
/* the damage at a place on a piece, within its reach (m): holes and rings by their radius, dents by their spread */
function dist(a     ,sp     ){const df=(a.frac-sp.frac)*(REGH[sp.region]||.5),ds=(a.relS-sp.relS)*(REGW[sp.region]||.15);return Math.sqrt(df*df+ds*ds)+(a.face===sp.face?0:.08);}
const REGH     ={brain:.29,chest:.55,abdomen:.32,arms:.58,legs:.64},REGW     ={brain:.115,chest:.18,abdomen:.16,arms:.07,legs:.075};
function holeAt(L     ,sp     ){for(const h of L)if(dist(h,sp)<=h.r+.005)return h;return null;}
function dentAt(L     ,sp     ){let best=null;for(const x of L){const d=dist(x,sp);if(d<=.04&&(!best||x.d>best.d))best=x;}return best;}
/* The layers at a place, outermost first: a rigid one (plate, or the plates of a coat), mail, cloth; and a strap there */
/* a piece's own place, whatever state it is in (for what damage has opened) */
const zoneOf=(H     ,d     ,sp     )=>d.zones.some((z     )=>!(z.tag==='visor'&&H.visorUp)&&inZone(z,sp));
function layersAt(H     ,sp     ,forPoint     ){
 let rigid=null,mail=null,cloth=0,strap=null,mailHole=false,opened=false;
 for(const p of H.pieces){
  const d=PIECES[p.def];if(!d)continue;
  if(!strap&&d.straps&&p.worn!=='fallen'&&sided(p,sp))for(let i=0;i<d.straps.length;i++){const s=p.straps[i];if(s&&!s.cut&&inZone(d.straps[i].z,sp)){strap={inst:p,i,J:s.J};break;}}
  if(!covers(H,p,sp)){if(p.worn!=='on'&&sided(p,sp)&&zoneOf(H,d,sp))opened=true;continue;}
  if(d.layer==='plate'||d.layer==='coat'){
   /* a point meets what is under a hole it fits through */
   if(forPoint&&p.holes.length&&holeAt(p.holes,sp)){opened=true;continue;}
   if(!rigid||(d.helm&&!PIECES[rigid.def].helm))rigid=p;
  }else if(d.layer==='mail'){if(p.rings.length&&holeAt(p.rings,sp)){mailHole=opened=true;continue;}if(!mail)mail=p;}
  else cloth+=d.layers||5;
 }
 /* (and a piece gone from him that was there: what is open now is damage's doing) */
 if(!opened&&H.lost.length)for(const id of H.lost){const d=PIECES[id.replace(/\.[LR]$/,'')],sd=/\.[LR]$/.test(id)?id.slice(-1):null;if(d&&(!sd||sd===sp.side)&&zoneOf(H,d,sp)){opened=true;break;}}
 return{rigid,mail,cloth,strap,mailHole,opened};
}
/* the cover key and the energies of what is there (the 6.6 vocabulary; what differs rides on the stack) */
function stackOf(H     ,L     ,sp     ){
 const st     ={key:null,piece:null,plate:null,stab:0,cut:0,blunt:null,strap:L.strap,mail:L.mail,spot:sp,opened:!!L.opened};
 /* a strap lies on the outside of its own plate (and across the seam of breast and back), but under another piece's: a
    pauldron over the shoulder straps keeps an edge off them */
 if(L.strap&&L.rigid&&L.rigid!==L.strap.inst&&!(CUIRASS[L.rigid.def]&&CUIRASS[L.strap.inst.def]))st.strap=null;
 const mailJ=L.mail?(L.mail.butted?19:55):0,mailC=L.mail?(L.mail.butted?60:150):0;
 const back=L.mail?Math.min(1,L.cloth/20):0;
 /* what is under the steel: the rings and the padding, the rings backed by padding (Williams: mail and padding 120 J,
    mail alone 55, a gambeson 22; the rest EST) */
 st.stab=mailJ+L.cloth*LINEN+(L.mail?43*back*(L.mail.butted?.5:1):0);
 st.cut=mailC+L.cloth*LINENCUT+(L.mail?75*back*(L.mail.butted?.5:1):0);
 if(L.rigid){
  const p=L.rigid,d=PIECES[p.def];st.piece=p;
  st.key=d.helm||sp.region==='brain'?'helm':d.layer==='coat'?'coatofplates':'harness';
  /* the breast thickest at its middle, thinner to its edges; a brigandine's small plates overlap at their seams */
  const t=d.tc&&Math.abs(sp.relS)<.4&&sp.face==='f'?d.tc:d.te&&sp.face!=='f'?d.te:d.t;
  st.plate={t,q:p.q,E1:55};
  st.cut=1e9;
  const CB=C.coverBlunt[st.key];st.blunt=CB?Object.assign({},CB):null;
  /* a dent there: the padding under it already spent (its stand-off less the dent), stiffer in series; a helm dented to its
     lining strikes the skull: the plate no longer spreads it, nor the lining draw it out */
  const dn=p.dents.length?dentAt(p.dents,sp):null;
  if(dn&&st.blunt){const s0=d.standoff||(L.cloth>=15?.025:.01),left=Math.max(.002,s0-dn.d);
   st.blunt.k=st.blunt.k*s0/left;
   if(dn.d>=s0){st.blunt.area=null;st.blunt.tau=null;st.blunt.absorb=(st.blunt.absorb||0)*.3;st.dentSkull=true;}}
  if(st.key==='helm')st.stab+=10*LINEN;      // a helm's lining (EST: ten layers)
 }else if(L.mail){st.key=L.cloth?'mailgambeson':'mail';st.piece=L.mail;st.blunt=L.cloth?Object.assign({},C.coverBlunt.mailgambeson):null;}
 else if(L.cloth){st.key='gambeson';st.blunt=Object.assign({},C.coverBlunt.gambeson);}
 /* a strap where the edge lands takes its energy first */
 if(L.strap&&!L.rigid)st.cut+=L.strap.J;
 return st;
}

/* ---- the gaps (Harness 6.8): where they open, by his pose and his fit ----------------------------------------------
   The same windows 6.6 read off a standing man's boxes (the slit across the face at .515 of the head, a finger's breadth;
   the armpit at the top of the chest's sides; the groin under the fauld; the elbow's crook), now on a man lying too (the
   same shares along him: face up the slit and the armpit and the groin are above, face down the armpit behind and the
   seat), each there only while the pieces that make it are on him, and the joints' sized by how his arm is held (the
   armpit opens as the arm rises: closed by the arm at his side, a hand's breadth with it raised to strike, EST; the
   elbow's crook as the arm straightens) and by the fit (a harness made for another man gapes at the joints, EST). */
function elevOf(u     ,side     ){
 const c=u.cqc,J=c&&c.J;if(!J||J.length<30)return null;
 const s=side==='L'?4:7,e=s+1,w=s+2;
 const ax=J[e*3]-J[s*3],ay=J[e*3+1]-J[s*3+1],az=J[e*3+2]-J[s*3+2],al=Math.sqrt(ax*ax+ay*ay+az*az)||1;
 const bx=J[w*3]-J[e*3],by=J[w*3+1]-J[e*3+1],bz=J[w*3+2]-J[e*3+2],bl=Math.sqrt(bx*bx+by*by+bz*bz)||1;
 return{elev:DM().acos(clamp(-az/al,-1,1)),bend:DM().acos(clamp(-(ax*bx+ay*by+az*bz)/(al*bl),-1,1))};
}
function gapSizes(u     ,side     ){
 const H=u.harness,mis=H.misfit||0,j=elevOf(u,side);
 const arm=j?(.012+.04*clamp((j.elev-.3)/1.4,0,1))/.03:1;
 const elb=j?.6+.8*clamp((j.bend-1.6)/1.4,0,1):1;
 return{armpit:clamp(arm,.3,2)*(1+1.2*mis),elbow:clamp(elb,.4,1.6)*(1+1.2*mis),groin:1+.5*mis};
}
function hasDef(H     ,pred     ){for(const p of H.pieces)if(p.worn!=='fallen'&&pred(PIECES[p.def]||{},p))return true;return false;}
function gapWindows(H     ,u     ,sp     ){
 const out=[];
 const helm=H.pieces.find((p     )=>PIECES[p.def]&&PIECES[p.def].helm&&PIECES[p.def].visor&&p.worn!=='fallen');
 if(sp.region==='brain'&&helm&&!H.visorUp&&(sp.down?sp.face==='f':sp.relF>=.5)){
  const c=.515-H.slit/REGH.brain;
  if(Math.abs(sp.frac-c)<.03&&Math.abs(sp.relS)<.35)out.push({name:'visor',part:Math.abs(H.slit)>.006?(H.slit>0?'face':'brain'):'eye'});
 }
 const k=gapSizes(u,sp.side);
 /* (the review of 6.8) the joints open in one direction only, as the gap a man aims at (N_GAP x its size, gapsOfP): the
    armpit downward from the top of his side as the arm rises (no lower than a third of his chest: the breast's own cut),
    never across the front of the breast, which is plate however the arm is held; the elbow's crook along the arm */
 if(sp.region==='chest'&&hasDef(H,(d     )=>d.id==='breast'||d.id==='back'||d.layer==='coat')){
  const hh=Math.min(.35,2*N_GAP.armpit*k.armpit/Math.max(.1,sp.len||REGH.chest));
  if(sp.frac>=1-hh&&Math.abs(sp.relS)>=.7&&(sp.down||sp.relF>=-.3))out.push({name:'armpit',part:'trunk'});
 }
 if(sp.region==='abdomen'&&hasDef(H,(d     )=>d.id==='fauld')&&sp.frac<.5&&Math.abs(sp.relS)<.4*k.groin){
  out.push({name:sp.down&&sp.face==='b'?'seat':'groin',part:'femur'});
 }
 if(sp.region==='arms'&&hasDef(H,(d     ,p     )=>(d.id==='couter'||d.id==='vambrace')&&(!p.side||p.side===sp.side))&&
  Math.abs(sp.frac-.69)<Math.min(.12,N_GAP.elbow*k.elbow/Math.max(.1,sp.len||REGH.arms))&&(sp.down?sp.face==='f':sp.relF>0&&Math.abs(sp.relS)<.5))
  out.push({name:'elbow',part:sp.frac>=.69?'humerus':'forearm'});
 return out;
}
/* the stack in a gap: what closes it from behind (a voider, a gusset, a mail skirt, the doublet), or nothing (the slit) */
function gapStack(H     ,name     ,sp     ){
 if(name==='visor')return{key:'bare',piece:null,plate:null,stab:0,cut:0,blunt:null,strap:null,mail:null,spot:sp,gap:name};
 const gn=name==='seat'?'groin':name;
 let mail=null,cloth=0;
 for(const p of H.pieces){const d=PIECES[p.def];if(!d||!d.gaps||p.worn==='fallen'||!d.gaps.includes(gn))continue;if(p.side&&p.side!==sp.side)continue;
  if(d.layer==='mail'){if(p.rings.length&&holeAt(p.rings,sp))continue;if(!mail)mail=p;}else cloth+=d.layers||5;}
 const st     =stackOf(H,{rigid:null,mail,cloth,strap:null},sp);st.gap=name;
 if(!st.key)st.key='sleeve';
 return st;
}

/* ---- the cover, with pieces ---------------------------------------------------------------------------------------- */
const RANK     ={bare:0,sleeve:1,gambeson:2,mail:3,mailgambeson:4,coatofplates:5,harness:6,helm:6};
const CUIRASS     ={breast:1,back:1};
function spotStack(H     ,sp     ,forPoint     ){return stackOf(H,layersAt(H,sp,forPoint),sp);}
/* (what is believed of a part changes only when what he wears does: kept until the harness's version moves) */
function coverOfP(u     ,part     ,gap     ){
 if(gap)return coverOfP0(u,part,gap);             // (a gap's own depends on how he lies)
 const H=u.harness,C0=H._c||(H._c={}),ck='c|'+part+'|'+(gap||'')+(H.visorUp?'|up':'');
 if(C0[ck]!==undefined)return C0[ck];
 return C0[ck]=coverOfP0(u,part,gap);
}
function coverOfP0(u     ,part     ,gap     ){
 const H=u.harness;
 const fine=COARSE[part]||part;
 if(gap){
  if(gap==='visor'&&(!H.visor||H.visorUp))return'bare';
  const g=gapsOfP(u).find(x=>x.name===gap);if(g)return g.cover;
 }
 /* what anyone looking can see: his front, the weaker of his two sides */
 let best=null;
 /* (nothing of his harness there: his face is bare, the rest his clothes, as 6.6 says) */
 const none=fine==='eye'||fine==='face'||fine==='jaw'?'bare':'sleeve';
 for(const side of ['L','R']){const st=spotStack(H,repSpot(fine,side),false);const k=st.key||none;if(best==null||RANK[k]<RANK[best])best=k;}
 return best;
}
S.harnessStackOf=function(u     ,part     ,gap     ){
 if(!pieces()||!u||!u.harness||!u.harness.pieces)return null;
 const H=u.harness,C0=H._c||(H._c={}),ck='s|'+part+'|'+(gap||'')+(H.visorUp?'|up':'');
 if(C0[ck]!==undefined)return C0[ck];
 return C0[ck]=stackOf0(u,part,gap);
};
function stackOf0(u     ,part     ,gap     ){
 const H=u.harness,fine=COARSE[part]||part;
 if(gap&&gap.slice(0,5)==='open:'){const g     =gapsOfP(u).find(x=>x.name===gap);return g?g.stack:null;}
 if(gap){const sp=repSpot(fine,'L');return gapStack(H,gap,sp);}
 let best=null;
 for(const side of ['L','R']){const st=spotStack(H,repSpot(fine,side),true);if(!best||RANK[st.key||'sleeve']<RANK[best.key||'sleeve'])best=st;}
 return best;
};
/* the gaps a man who knows where to look sees on him: the joints his pieces leave, the slit with his visor down, and the
   places a hanging piece has opened (a fallen one he sees as plainly: the part's cover is then what was under it) */
const GAP_AIM     ={visor:['eye',0,0],armpit:['trunk',.15,.19],groin:['femur',0,.03],elbow:['forearm',.265,.1],seat:['femur',0,.03]};
const N_GAP     ={armpit:.03,groin:.04,elbow:.03,visor:.008};
function gapsOfP(u     ){
 const H=u.harness,out=[],down=lying(u);
 const has=(n     )=>n==='visor'?H.visor&&!H.visorUp:n==='armpit'?hasDef(H,(d     )=>d.id==='breast'||d.id==='back'||d.layer==='coat'):n==='groin'||n==='seat'?hasDef(H,(d     )=>d.id==='fauld'):hasDef(H,(d     )=>d.id==='couter'||d.id==='vambrace');
 const names=down?(S.harnessLieFace(u)==='up'?['visor','armpit','groin']:['armpit','seat']):['visor','armpit','groin','elbow'];
 const k=gapSizes(u,'L');
 for(const n of names){if(!has(n))continue;const A=GAP_AIM[n],st=gapStack(H,n,repSpot(A[0],'L'));
  /* (the joints' as big as their windows in gapWindows: the armpit's band down his side, the elbow's crook, each a circle of
     the same area as he aims at it) */
  const half=n==='armpit'?Math.sqrt(Math.min(.35*REGH.chest,2*N_GAP.armpit*k.armpit)*.3*REGW.chest/Math.PI):
   n==='elbow'?Math.sqrt(Math.min(.24*REGH.arms,2*N_GAP.elbow*k.elbow)*REGW.arms/Math.PI):(N_GAP[n==='seat'?'groin':n]||.03)*(n==='groin'||n==='seat'?k.groin:1);
  const g     ={name:n,part:A[0],cover:st.key||'sleeve',lat:A[1],dz:A[2],half};
  if(down)g.plan=planOf(u,n);
  out.push(g);}
 /* a piece hanging: the side and back of what it covered stand open */
 for(const p of H.pieces){if(p.worn!=='hanging'&&p.worn!=='loose')continue;const d=PIECES[p.def];if(!d||d.helm)continue;
  const z=d.zones[0];if(!z)continue;const part=partOfZone(z,p.side);
  const sp={region:z.r,frac:(z.a+z.b)/2,relS:p.side==='R'?-.2:.2,relF:0,face:'s',down:false,side:p.side||'L'};
  const st=spotStack(H,sp,true);
  out.push({name:'open:'+p.id,part,cover:st.key||'sleeve',lat:(p.side==='R'?-1:1)*(z.r==='arms'?.29:z.r==='legs'?.15:.17),dz:0,half:.06,piece:p.id,stack:st});}
 return out;
}
function partOfZone(z     ,side     ){void side;const f=(z.a+z.b)/2;
 return z.r==='brain'?(f>=.58?'brain':f>=.45?'eye':f>=.25?'face':'jaw'):z.r==='chest'?(f>=.89?'neck':'trunk'):z.r==='abdomen'?(f>=.66?'trunk':'femur'):
  z.r==='arms'?(f>=.69?'humerus':f>=.38?'forearm':'hand'):(f>=.86?'femur':f>=.7?'knee':'tibia');}
const WIN     ={visor:['brain',.515,0],armpit:['chest',.86,.82],groin:['abdomen',.3,0],seat:['abdomen',.3,0],elbow:['arms',.69,.6]};
/* a gap's place on a man lying, in his own frame (f along him toward his head, s to his left: H2's aim lays the point there) */
function planOf(u     ,name     ){
 const sim     =CUR;if(!sim||!sim.mcBoxesOf)return null;
 const W=WIN[name],B=sim.mcBoxesOf(u,true).filter((b     )=>b.region===W[0]);
 const b=name==='elbow'?B[0]:B[0];if(!b)return null;
 return{f:b.f-b.hf+W[1]*2*b.hf,s:b.s+W[2]*b.hs};
}
/* (6.8, the integration) where a gap or a part of a man lying is, in his own frame, and the box it is on: wrestle.js lays its
   dagger's point there and the press meets him as any blow does (the parts at their places as REP has them, on his
   middle; a limb's on his left) */
S.harnessLyingAt=function(sim     ,u     ,name     ){
 if(!sim||!sim.mcBoxesOf||!u)return null;
 const W0=WIN[name],R0=REP[name];if(!W0&&!R0)return null;
 const r=W0?W0[0]:R0[0],fr=W0?W0[1]:R0[1],sr=W0?W0[2]:0;
 const B=sim.mcBoxesOf(u,true).filter((b     )=>b.region===r),b=B.length>1?B.find((x     )=>x.s>0)||B[0]:B[0];if(!b)return null;
 return{f:b.f-b.hf+fr*2*b.hf,s:b.s+sr*b.hs,box:b,region:r};
};
let CUR     =null;
const baseSetupH=P.setup;
P.setup=function(){CUR=this;return baseSetupH.apply(this,arguments);};
function lying(u     ){if(u.posture==='prone')return true;const b=u.bal||u.mbal;return!!(b&&(b.mode==='down'||b.mode==='falling'));}
/* which way up he lies: over on his back if he went down away from where he faced (thrown, knocked back), on his face if
   toward it; a man who lay down himself, on his face. harness-body.js (rolling him) may say: u.harness.face */
S.harnessLieFace=function(u     ){
 if(u&&u.harness&&(u.harness.face==='up'||u.harness.face==='down'))return u.harness.face;
 const b=u&&u.mbal;
 if(b&&b.dir&&(b.mode==='down'||b.mode==='falling'||b.mode==='rising')){const D=DM(),a=u.angle||0;return b.dir.x*D.cos(a)+b.dir.y*D.sin(a)>0?'down':'up';}
 return u&&u.posture==='prone'&&!(b&&b.mode&&b.mode!=='steady')?'down':'up';
};
/* a man lying in harness is struck in his parts as a man standing (the slit on his face as he lies on his back): 6.6
   knew only his head, trunk, arm and thigh lying */
S.harnessLyingPart=function(sim     ,v     ,m     ,part     ){
 if(!pieces()||!v||!v.harness||!v.harness.pieces||!m||!m.down||!m.box)return part;
 const sp=spotOf(sim,v,m);if(!sp)return part;const f=sp.frac;
 if(sp.region==='brain')return sp.face==='f'?(f>=.58?'brain':f>=.45?'eye':f>=.25?'face':'jaw'):'brain';
 return partOfZone({r:sp.region,a:f,b:f},sp.side);
};
/* the angle past which a point skids off steel instead of biting (rad from square): a sharp, slender point bites at a
   steeper angle than a broad or blunt one (EST: a rondel's needle about 69°, a sword's point 65°, a spike 46°) */
S.harnessSkid=function(pt     ){
 if(!pt)return .45;
 return clamp(.45+.8*(pt.sharp||0)*Math.sqrt(20/Math.max(10,pt.angle||30)),.45,1.25);
};
/* A point that skids runs on along the plate (the share of its path along the surface, a hand's breadth: EST 12 cm), and
   where it runs to is where it goes: a gap it crosses lets it in, with what is left of it after the plate took the
   push square to it and its friction (EST: .7 of the energy along the plate) */
const SLIDE={len:.12,n:6,keep:.7};
function slideOf(sim     ,u     ,m     ,sp     ){
 return slidePath(sim,u,m,sp,1,(s     )=>{
  const g=gapWindows(u.harness,u,s)[0];if(!g)return null;
  const D=DM(),th=m.th||0,st     =gapStack(u.harness,g.name,s);st.Ek=SLIDE.keep*D.sin(Math.min(th,1.45))*D.sin(Math.min(th,1.45));st.square=true;st.slid=g.name;st.gapPart=g.part;return st;});
}
/* An edge on plate cannot bite it: it is turned along the steel as a point is (the further the more it comes in
   obliquely: EST, the whole hand's breadth past 30° off square), and an edge that runs onto a strap at the plate's edge
   parts it if what it carries along the plate is more than the leather takes (EST .7 of it, as the point's) */
function edgeSlide(sim     ,u     ,m     ,sp     ){
 const D=DM(),th=Math.min(m.th||0,1.45),k=Math.min(1,D.sin(th)/.5);if(k<.05)return null;
 return slidePath(sim,u,m,sp,k,(s     )=>{const L=layersAt(u.harness,s,false);
  if(!L.strap)return null;if(L.rigid&&L.rigid!==L.strap.inst&&!(CUIRASS[L.rigid.def]&&CUIRASS[L.strap.inst.def]))return null;
  return{strap:L.strap,Ek:SLIDE.keep*D.sin(th)*D.sin(th),spot:s};});
}
/* along the surface from where it met him, in the direction its path keeps once the surface has taken the square push */
function slidePath(sim     ,u     ,m     ,sp     ,lenK     ,visit     ){
 const b=m.box,D=DM(),a=u.angle||0,ca=D.cos(a),sa=D.sin(a);
 let tf,ts,tz,th=m.th||0;
 if(m.down){
  const ef=(m.f-b.f)/b.hf,es=(m.lat-b.s)/b.hs,c=Math.sqrt(clamp(1-ef*ef-es*es,.05,1));
  tf=c*ef;ts=c*es;tz=0;
 }else{
  const d=m.dir||[0,0,0],df=d[0]*ca+d[1]*sa,ds=d[0]*sa-d[1]*ca,dz=d[2];
  const zc=(b.z0+b.z1)/2,hz=(b.z1-b.z0)/2;
  let nx=(m.f-b.f)/(b.hf*b.hf),ny=(m.lat-b.s)/(b.hs*b.hs),nz=(m.zr-zc)/(hz*hz);const nl=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;nx/=nl;ny/=nl;nz/=nl;
  const dn=df*nx+ds*ny+dz*nz;tf=df-dn*nx;ts=ds-dn*ny;tz=dz-dn*nz;
 }
 const tl=Math.sqrt(tf*tf+ts*ts+tz*tz);if(tl<1e-6)return null;void th;
 const L=SLIDE.len*lenK/tl,hgt=m.down?2*b.hf:b.z1-b.z0;
 const dFr=(m.down?tf:tz)*L/hgt,dS=ts*L/b.hs,dF=m.down?0:tf*L/b.hf;
 for(let k=1;k<=SLIDE.n;k++){
  const s={region:sp.region,frac:sp.frac+dFr*k/SLIDE.n,relS:sp.relS+dS*k/SLIDE.n,relF:sp.relF+dF*k/SLIDE.n,face:sp.face,down:sp.down,side:sp.side,len:sp.len};
  if(s.frac<0||s.frac>1||Math.abs(s.relS)>1.05)break;                 // off the edge of him: it goes by
  if(!s.down)s.face=s.relF>.35?'f':s.relF<-.35?'b':'s';
  s.side=sideOf(b,s.relS);
  const r=visit(s);if(r)return r;
 }
 return null;
}
function coverAtP(sim     ,u     ,cp     ,m     ,part     ){
 CUR=sim;
 const H=u.harness,fine=part||COARSE[cp]||cp;
 if(!m||!m.box){
  /* a bite or a grip, by the coarse part: what covers its front, the weaker side */
  const k=coverOfP(u,fine,null);return k&&k!=='sleeve'?k:baseCover?baseCover.call(sim,u,cp):'sleeve';
 }
 const sp=spotOf(sim,u,m);
 const thrust=m.tech==='thrust';
 /* a gap lets a point in, not an edge or a hammer */
 if(thrust){
  const g=gapWindows(H,u,sp)[0];
  if(g){const st=gapStack(H,g.name,sp);HM.stats.gaps[g.name]=(HM.stats.gaps[g.name]||0)+1;m.harn=st;if(g.part&&g.part!==fine)m.harnPart=g.part;return st.key;}
 }
 const st     =spotStack(H,sp,thrust);
 /* nothing of his harness there: his clothes, as the wound model has them (a strap there still takes an edge first) */
 if(!st.key){const bk=baseCover?baseCover.call(sim,u,cp):'sleeve';
  if(!st.strap&&!st.opened){m.harn=null;return bk;}
  st.cut+=C.coverCut[bk]||0;st.stab+=C.coverStab[bk]||0;st.blunt=C.coverBlunt[bk]||null;m.harn=st;return bk;}
 m.harn=st;
 /* a point that meets plate past its skid slides on: into a gap, or off him */
 if(thrust&&st.plate&&m.key){const OB=S.meleeObjects&&S.meleeObjects[m.key],pt=OB&&OB.phys.point;
  if(pt&&(m.th||0)>S.harnessSkid(pt)){HM.stats.p.skids++;const sl=slideOf(sim,u,m,sp);
   if(sl){HM.stats.p.slid[sl.slid]=(HM.stats.p.slid[sl.slid]||0)+1;HM.stats.gaps[sl.slid]=(HM.stats.gaps[sl.slid]||0)+1;m.harn=sl;if(sl.gapPart&&sl.gapPart!==fine)m.harnPart=sl.gapPart;return sl.key;}}}
 /* an edge turned along the plate, onto a strap */
 if(!thrust&&st.plate&&m.key&&!st.strap){const OB=S.meleeObjects&&S.meleeObjects[m.key];
  if(OB&&OB.phys.edge&&(m.tech==='swing'||m.tech==='cut'))st.edgeSlide=edgeSlide(sim,u,m,sp);}
 if(st.key)return st.key;
 return baseCover?baseCover.call(sim,u,cp):'sleeve';
}
HM.stats.p=HM.stats.p||{dents:0,dentSkull:0,holes:0,rings:0,straps:0,strapSlid:0,hanging:0,fallen:0,askew:0,skids:0,slid:{},through:0};

/* ---- the piece at a meeting (H2's dagger) -------------------------------------------------------------------------- */
P.harnessPieceAt=function(u     ,part     ,m     ){
 if(!pieces()||!u||!u.harness||!u.harness.pieces)return null;
 const H=u.harness;let sp;
 if(m&&m.box)sp=spotOf(this,u,m);else sp=repSpot(COARSE[part]||part,'L');
 if(!sp)return null;
 let best=null,rank=-1;
 for(const p of H.pieces){if(!covers(H,p,sp))continue;const d=PIECES[p.def],r=d.layer==='plate'||d.layer==='coat'?3:d.layer==='mail'?2:1;if(r>rank){rank=r;best=p;}}
 return best?{piece:best,state:{worn:best.worn,straps:best.straps,dents:best.dents,holes:best.holes,rings:best.rings}}:null;
};

/* ---- damage that stays (S.harnessDamageModel) ----------------------------------------------------------------------- */
/* A dent: what a plate takes and gives back (EST 15 J × t² × q for t in mm: 1 mm of munition iron 7.5 J, 2 mm hardened
   90 J), and past it the depth by the work to bend steel that thick (EST 4,000 J/m × q × t^1.6). Where the askew holding
   is (N·m·s of angular impulse a helm's fixing takes before it turns on his head: EST) */
const DMG=HM.damage=Object.assign(HM.damage||{},{el:15,dent:4000,dentMax:.04,keep:12,holdBy:{staples:6,aventail:1.6,strap:1.2},askewSee:.06,
 muF:.3});   // steel sliding on steel (EST .2-.4)
function bump(sim     ,u     ){derive(sim,u);}
/* which way a blow turned his helm: the turn of its push about his head's upright axis (+1 to his left, -1 to his right) */
function turnOf(v     ,m     ){
 const b=m.box,d=m.dir;if(!b||!d||m.down)return 1;
 const D=DM(),a=v.angle||0,ca=D.cos(a),sa=D.sin(a),df=d[0]*ca+d[1]*sa,ds=d[0]*sa-d[1]*ca;   // (Right-handed) ds to his left
 const tz=((m.f||0)-(b.f||0))*ds-((m.lat||0)-(b.s||0))*df;
 return tz<0?-1:1;
}
function ev(sim     ,by     ,v     ,out     ,p     ,why     ){
 if(sim.meleeEvent)sim.meleeEvent({kind:'harness',t:sim.time,a:by?by.id:null,b:v.id,out,obj:null,why:why||(p?p.label:null),src:p?p.label:null,x:v.x,y:v.y});
}
P.harnessStruck=function(v     ,m     ,res     ,key     ,by     ){
 if(!damageOn()||!v||!v.harness||!v.harness.pieces||!m||!m.harn||this._msImag||!res)return;
 const H=v.harness,st=m.harn,sp=st.spot,S0=HM.stats.p;if(!sp)return;
 let changed=false;
 /* an edge on a strap's place parts it; or turned along the plate onto one, with what it carries along the steel */
 const ES=st.edgeSlide,SZ=st.strap||ES&&ES.strap,EJ=st.strap?(res.En||0):ES?(res.E||0)*ES.Ek:0;
 if(SZ&&res.mech==='cut'&&EJ>=SZ.J){
  const p=SZ.inst,s=p.straps[SZ.i];
  if(s&&!s.cut){s.cut=true;S0.straps++;if(ES&&!st.strap)S0.strapSlid=(S0.strapSlid||0)+1;changed=true;const was=p.worn;derive(this,v);
   if(p.worn==='fallen'){this.harnessDrop(v,p,'its straps cut');}
   else if(p.worn!==was){S0.hanging++;ev(this,by,v,'strap',p,null);}}
 }
 /* (for the log and the gallery: a point that skidded off the plate into a gap) */
 if(st.slid&&res.mech==='stab')ev(this,by,v,'slid',null,st.slid);
 const p=st.piece,d=p&&PIECES[p.def];
 if(p&&d&&st.plate){
  if(res.mech==='blunt'){
   const t=st.plate.t,q=st.plate.q,Eel=DMG.el*t*t*q,En=res.En||0;
   if(En>Eel){const dd=Math.min(DMG.dentMax,(En-Eel)/(DMG.dent*q*DM().pow(t,1.6)));
    let dn=dentAt(p.dents,sp);
    if(dn)dn.d=Math.min(DMG.dentMax,dn.d+dd);else{dn={frac:sp.frac,relS:sp.relS,face:sp.face,d:dd};p.dents.push(dn);if(p.dents.length>DMG.keep)p.dents.sort((a     ,b     )=>b.d-a.d).length=DMG.keep;}
    S0.dents++;changed=true;const s0=d.standoff||.01;
    if(d.helm&&dn&&dn.d>=s0&&!dn.skull){dn.skull=true;S0.dentSkull++;ev(this,by,v,'dent',p,'dented to his skull');}}
  }else if(res.mech==='stab'&&!res.coverStopped&&!st.gap){
   const OB=key&&S.meleeObjects&&S.meleeObjects[key],w=OB&&OB.phys.point?OB.phys.point.width||.02:.02;
   p.holes.push({frac:sp.frac,relS:sp.relS,face:sp.face,r:w/2});if(p.holes.length>DMG.keep)p.holes.shift();S0.holes++;S0.through++;changed=true;ev(this,by,v,'hole',p,null);
  }
  /* the helm knocked round on his head: the blow's push along the shell's surface about his head's axis, against what
     holds it (its fixing, less if it does not fit him or its chin strap is cut). On a rounded shell the push square to
     it goes through his head's middle and turns nothing; only the friction of the steel along the steel turns it, and that
     is at most μf times the push square to it (with the blow's restitution, melee-contact.js C.rest), nor more than the
     blow's own momentum along the shell (μ·v·sin θ). So a blow square on hardly turns it, a graze not at all, and the one
     that turns it hardest comes in a little off square (tan θ = μf (1 + e)). Which way it turns is the side the push went
     (the drawing's). (Only with harness-body.js's visor model, which is what sets it right again: without it a helm turned
     would blind him for the rest of the fight.) */
  if(d.helm&&d.visor&&!H.askew&&res.mu>0&&(res.mech==='blunt'||res.mech==='cut')&&S.visorModel&&S.visorModel.on===true){
   const D=DM(),th=Math.min(m.th||0,1.45),mv=res.mu*(res.v||0),e=C.rest!=null?C.rest:.2;
   const Jt=Math.min(mv*D.sin(th),DMG.muF*(1+e)*mv*D.cos(th)),L=Jt*(p.r||.11);
   const chin=p.straps.length&&p.straps.some((s     )=>s.cut),hold=(DMG.holdBy[d.fix]||1.2)*(1-.6*(H.misfit||0))*(chin?.5:1);
   if(L>hold){H.askew=Math.max(this.time,1e-3);H.askewA=turnOf(v,m);S0.askew++;changed=true;ev(this,by,v,'askew',p,null);}
  }
 }
 /* rings broken where a point or an edge went through mail */
 const ml=st.mail;
 if(ml&&!res.coverStopped&&(res.mech==='stab'||res.mech==='cut')&&!(st.plate&&res.mech!=='stab')){
  const OB=key&&S.meleeObjects&&S.meleeObjects[key],w=res.mech==='stab'&&OB&&OB.phys.point?OB.phys.point.width||.02:.03;
  ml.rings.push({frac:sp.frac,relS:sp.relS,face:sp.face,r:w/2+RING.id});if(ml.rings.length>DMG.keep)ml.rings.shift();S0.rings++;changed=true;
 }
 if(changed)bump(this,v);
};
/* A piece off him onto the ground: one record, the harness's and kit.js's ground items alike (arming.js takes it up) */
P.harnessDrop=function(u     ,p     ,why     ){
 const H=u&&u.harness;if(!H||!H.pieces)return null;
 const i=H.pieces.indexOf(p);if(i<0)return null;
 H.pieces.splice(i,1);H.lost.push(p.id);
 const D=DM(),a=(u.angle||0)+(p.side==='R'?-1:1)*Math.PI/2,r=.35;
 const it=this.harnessToGround(p,u.x+D.cos(a)*r,u.y+D.sin(a)*r,a,u.id,why);
 HM.stats.p.fallen++;
 /* what was riveted or buckled to it comes away with it */
 for(const q of H.pieces.slice()){const d=PIECES[q.def];if(d&&d.hangsFrom===p.def&&(!q.side||!p.side||q.side===p.side))this.harnessDrop(u,q,'with the '+p.label);}
 derive(this,u);
 ev(this,null,u,'fallen',p,why);
 return it;
};
/* a piece laid on the ground (fallen, or taken off a man by arming.js: the one record either way); taken up again, the
   taker marks it taken and wears it with P.harnessAdd */
P.harnessToGround=function(p     ,x     ,y     ,angle     ,from     ,why     ,extra     ){
 /* (keep: kit.js lets the oldest thing go when the ground is full, but not a piece of harness; extra: arming.js's own
    fields, a claim on it by the man going for it) */
 const it     ={kind:'harness',piece:p,x,y,z:this.heightAt?this.heightAt(x,y)||0:0,angle:angle||0,t:this.time,from:from!=null?from:null,why:why||null,taken:false,keep:true};
 if(extra)Object.assign(it,extra);
 (this.harnessGround||(this.harnessGround=[])).push(it);
 const L=this.groundItems||(this.groundItems=[]);it.id=this._giN=(this._giN||0)+1;L.push(it);
 return it;
};
/* taken up off the ground (arming.js): out of both lists, and marked so nothing puts it back */
P.harnessTakeUp=function(it     ){
 if(!it||it.taken)return false;it.taken=true;
 for(const L of [this.groundItems,this.harnessGround]){const i=L?L.indexOf(it):-1;if(i>=0)L.splice(i,1);}
 return true;
};
S.harnessGroundOf=(sim     )=>sim&&sim.harnessGround||[];
/* kit.js keeps no more than so many things on the ground and lets the first go: a piece of harness it let go is put back */
const baseStepG=P.step;
P.step=function(dt     ){
 const r=baseStepG.apply(this,arguments);
 const G=this.harnessGround;
 if(G&&G.length&&this.groundItems){for(const it of G)if(!it.taken&&this.groundItems.indexOf(it)<0)this.groundItems.push(it);}
 return r;
};
/* for arming.js: a strap fastened or let go, a piece taken off whole, a piece put on (as it is: its dents and holes with it) */
P.harnessFasten=function(u     ,id     ,strap     ,fastened     ){
 const H=u&&u.harness;if(!H||!H.pieces)return null;const p=H.pieces.find((x     )=>x.id===id);if(!p)return null;
 if(!p.straps.length)p.fastened=fastened!==false;
 else for(let i=0;i<p.straps.length;i++)if(strap==='all'||strap===i||strap===p.straps[i].name)p.straps[i].fastened=fastened!==false;
 derive(this,u);return p.worn;
};
P.harnessRemove=function(u     ,id     ){
 const H=u&&u.harness;if(!H||!H.pieces)return null;const i=H.pieces.findIndex((x     )=>x.id===id);if(i<0)return null;
 const p=H.pieces.splice(i,1)[0];derive(this,u);rekey(u);return p;
};
P.harnessAdd=function(u     ,p     ,as     ){
 if(!pieces()||!u||!p||!PIECES[p.def])return null;
 /* (the first piece on a man in none: whatever he wears of the period, he wears nothing of today's, as harnessWear has it;
    as, the record it is his own harness's when he is armed again in it: S.harnessIdOf, so a household keeps its marks) */
 if(!u.harness||!u.harness.pieces){u.armour=null;u.helmet=null;u.headgear='none';wearPieces(this,u,as?Object.assign({},as,{pieces:[]}):{pieces:[],measure:'own'});}
 if(!u.harness.pieces.includes(p))u.harness.pieces.push(p);
 /* a piece of that place put on again (his own taken up, or a dead mate's) is no longer lost: the household's record would
    otherwise leave it off him next time, and the armourer bill for it */
 const li=u.harness.lost.indexOf(p.id);if(li>=0)u.harness.lost.splice(li,1);
 derive(this,u);rekey(u);return u.harness;
};
/* which harness a man's is (its preset, to whose measure, its steel, what of it is lost), to make it again on him */
S.harnessIdOf=function(u     ){
 const H=u&&u.harness;if(!H||!H.pieces)return null;
 return{preset:H.preset&&PRESETS[H.preset]?H.preset:null,measure:H.made==='nobody'?'nobody':H.made==='other'?{H:H.measure.H,M:H.measure.M}:'own',q:H.q,lost:(H.lost||[]).slice()};
};
/* what he has on re-derived (arming.js, after setting several straps at once) */
P.harnessRefresh=function(u     ){if(u&&u.harness&&u.harness.pieces){derive(this,u);rekey(u);}return u?u.harness:null;};
/* (6.8, arming.js) what would cover a part, as anyone looking sees it, were these pieces on him too and tied (his weaker
   side, or the side named): what a man reckons a piece he might put on is worth. Nothing on him is changed. */
S.harnessCoverWith=function(u     ,part     ,add     ,side     ){
 if(!pieces()||!u)return null;
 const H0=u.harness&&u.harness.pieces?u.harness:null,extra=(add||[]).filter((p     )=>p&&PIECES[p.def]).map((p     )=>Object.assign({},p,{worn:'on'}));
 const H=Object.assign({},H0||{visorUp:false,slit:0,misfit:0},{pieces:(H0?H0.pieces:[]).concat(extra),lost:H0?H0.lost:[],_c:null});
 const fine=COARSE[part]||part,none=fine==='eye'||fine==='face'||fine==='jaw'?'bare':'sleeve';
 let best=null;
 for(const sd of side?[side]:['L','R']){const k=spotStack(H,repSpot(fine,sd),false).key||none;if(best==null||RANK[k]<RANK[best])best=k;}
 return best;
};
/* (6.8, harness-body.js) what would cover a part, as anyone looking sees it, were his visor up (or down): what raising it
   lays open. With a bevor at his chin a bite at his face meets steel either way; with a bascinet's visor up, his face is
   bare. Nothing on him is changed. */
S.harnessCoverAsIf=function(u     ,part     ,up     ){
 const H0=u&&u.harness;if(!on()||!H0)return'sleeve';
 const fine=COARSE[part]||part,none=fine==='eye'||fine==='face'||fine==='jaw'?'bare':'sleeve';
 if(!H0.pieces||!pieces()){const H=PRESETS[H0.key];if(!H)return'sleeve';return up&&H0.visor&&(fine==='eye'||fine==='face')?'bare':H.parts[fine]||'sleeve';}
 const C0=H0._c||(H0._c={}),ck='a|'+fine+'|'+(up?1:0);if(C0[ck]!==undefined)return C0[ck];
 const H=Object.assign({},H0,{visorUp:!!up,_c:null});let best=null;
 for(const sd of ['L','R']){const k=spotStack(H,repSpot(fine,sd),false).key||none;if(best==null||RANK[k]<RANK[best])best=k;}
 return C0[ck]=best;
};
/* (6.8, arming.js) What a harness's pieces make him to anyone who hears or sees him (u.harness.key: hold.js hears plate and
   mail by it, the drawing's colours), once arming has changed what is on him: plate on his trunk and his legs, plate or a
   coat of plates anywhere but his head, mail, cloth. A man with nothing left on is in none. */
function classOf(list     ){
 const has=(f     )=>list.some((p     )=>p.worn!=='fallen'&&PIECES[p.def]&&f(PIECES[p.def]));
 return has((d     )=>d.layer==='plate'&&d.on==='trunk'&&!d.helm)&&has((d     )=>d.layer==='plate'&&(d.on==='shin'||d.on==='thigh'))?'plate':
  has((d     )=>!d.helm&&(d.layer==='plate'||d.layer==='coat'))?'transitional':has((d     )=>d.layer==='mail')?'mail':'jack';
}
function rekey(u     ){
 const H=u.harness;if(!H||!H.pieces)return;
 if(!H.pieces.length){u.harness=null;u.harnessKg=null;return;}
 const k=classOf(H.pieces);if(H.key!==k){H.key=k;H.ver=(H.ver||0)+1;H._c=null;}
}
/* (6.8, arming.js) the pieces of a harness made and laid out but not on him: as harnessWear would make them (his measure, or
   the spec's: 'nobody', {H, M}), with every strap undone; the mass of one piece to a measure */
P.harnessMake=function(u     ,spec     ){
 if(!pieces()||!u)return null;
 const sp=typeof spec==='string'?{preset:spec}:spec||{},Pre=sp.preset&&PRESETS[sp.preset]||null;
 const b=this.bodyOf?this.bodyOf(u):S.bodyOf(u);
 const ms=sp.measure==='nobody'||!sp.measure&&Pre&&Pre.made==='nobody'?NOBODY:sp.measure&&typeof sp.measure==='object'?sp.measure:measureOfBody(b),Gm=geomOf(ms);
 const q=sp.q!=null?sp.q:Pre&&Pre.q!=null?Pre.q:1,out=[];
 for(const x of sp.pieces||Pre&&Pre.pieces||[]){const d=PIECES[x];if(!d)continue;
  for(const side of d.pair?['L','R']:[null])out.push(instOf(d,side,Gm,q));}
 for(const p of out)for(const s of p.straps)s.fastened=false;
 return out;
};
S.harnessMassOf=(id     ,ms     )=>{const d=PIECES[id];return d?massOf(d,geomOf(ms==='nobody'?NOBODY:ms&&typeof ms==='object'?ms:{H:1.75,M:80})):0;};
/* the visor raised or lowered (harness-body.js's act commits it), the helm set right */
P.harnessVisor=function(u     ,up     ){
 const H=u&&u.harness;if(!H||!H.visor)return false;
 const v=!!up;if(H.visorUp!==v){H.visorUp=v;H.ver=(H.ver||0)+1;H._c=null;}
 return H.visorUp;
};
P.harnessSetRight=function(u     ){const H=u&&u.harness;if(!H)return false;if(H.askew){H.askew=0;H.askewA=0;H.ver=(H.ver||0)+1;}return true;};

/* ---- the weight and the breath, the eyes ------------------------------------------------------------------------- */
/* Pandolf, Givoni & Goldman (1977) per kilogram of him at V m/s on the level: 1.5 + 2(1 + r)r² + (1 + r)1.5V², r = load
   over his mass; running is reckoned as its walk at 1.9 m/s (Askew: running in armour 1.9 times, a little under the walk) */
const walkK=(W     ,L     ,V     )=>{const r=L/W,v=Math.min(V,1.9);return 1.5+2*(1+r)*r*r+(1+r)*1.5*v*v;};
const VFIGHT=1.25;   // m/s: a fight's footwork and blows reckoned as a walk's work (EST; Askew's walking is the anchor)
function effortAt(sim     ,u     ,Vforce      ){
 const H=u.harness,BS=S.bodySizeModel,b=BS&&BS.on&&sim.bodyOf?sim.bodyOf(u):null,std=!b||b.std,W=std?80:b.mass;
 const L=sim.locoLoad?sim.locoLoad(u):24,h=u.harnessKg||0,L0=Math.max(0,L-h);
 const V=u._vx!==undefined?Math.sqrt((u._vx||0)*(u._vx||0)+(u._vy||0)*(u._vy||0)):(u.groundSpeed||0);
 const Ve=Vforce!=null?Vforce:sim.inMelee&&sim.inMelee(u)?Math.max(V,VFIGHT):V;
 /* what moving in it costs him against the standard man unloaded, with its mass where it rides, the breath and the fit;
    over what physique.js's Pandolf already gives for its plain weight (his body against the standard man's under the same
    load: 1 for the standard man), so the product is the cost and nothing is counted twice */
 const target=walkK(W,L0+H.Leff,Ve)/walkK(80,L0,Ve)*H.breath*(1+.35*(H.misfit||0));
 const kP=!std&&S.bodyEffortRatio?S.bodyEffortRatio(W,L,V):1;
 return target/kP;
}
const baseEffort=P.bodyEffortK;
P.bodyEffortK=function(u     ){
 const k=baseEffort?baseEffort.apply(this,arguments):1;
 if(on()&&u&&u.harness&&u.harness.pieces&&pieces())return k*effortAt(this,u);
 return on()&&u&&u.harness&&u.harness.effort?k*u.harness.effort:k;
};
/* What moving in harness costs him, as the product over the standard man unloaded at a walk (the measure's number) */
S.harnessEffortOf=function(sim     ,u     ,V     ){if(!u||!u.harness||!u.harness.pieces)return null;const BS=S.bodySizeModel,b=BS&&BS.on?sim.bodyOf(u):null,W=b&&!b.std?b.mass:80,L=sim.locoLoad(u),kP=b&&!b.std?S.bodyEffortRatio(W,L,V):1;return effortAt(sim,u,V)*kP;};
const baseSee=P.mcSeeing;
if(baseSee)P.mcSeeing=function(u     ,v     ){
 const s=baseSee.apply(this,arguments);
 if(!on()||!u||!u.harness||!u.harness.visor||!v||s<=0)return s;
 const H=u.harness;
 /* knocked round on his head: through the side of his helm, light and next to nothing (EST); with the visor up, his face's
    opening turned off his eyes */
 if(H.askew)return s*(H.visorUp?.5:DMG.askewSee);
 if(H.visorUp)return s;
 /* through the slits: what is within about 35 degrees of where he looks, darker (EST); a slit off his eyes darker again */
 const D=root.CinderDMath,a=u.head!=null?u.head:u.angle||0,dx=v.x-u.x,dy=v.y-u.y,d=Math.sqrt(dx*dx+dy*dy)||1e-6;
 const c=(dx*D.cos(a)+dy*D.sin(a))/d;
 const off=H.pieces&&H.slit?clamp(1-Math.abs(H.slit)/.012,.3,1):1;
 return(c>=.82?s*.8:c>=.7?s*.8*(c-.7)/.12:0)*off;
};

/* ---- the narrator, the drawing, the household's record ------------------------------------------------------------ */
const baseNarr=S.meleeNarrate;
if(baseNarr)S.meleeNarrate=function(ev     ,sim     ){
 if(ev&&ev.kind==='harness'){
  const nm=(id     )=>{const u=id==null?null:sim&&(sim.entity?sim.entity(id):sim.units[id]),p=u&&(sim.ensurePerson?sim.ensurePerson(u):u.person);return p&&p.name?p.name.split(' ').slice(-1)[0]:'He';};
  const B=nm(ev.b),A=ev.a!=null?nm(ev.a):null,w=ev.why||'piece';
  if(ev.out==='strap')return(A?A+'\'s edge parts a strap: ':'')+B+'\'s '+w+' hangs loose.';
  if(ev.out==='fallen')return B+'\'s '+(ev.src||'piece')+' falls to the ground ('+w+').';
  if(ev.out==='hole')return(A?A+'\'s point goes through ':'A point goes through ')+B+'\'s '+w+'.';
  if(ev.out==='askew')return(A?A+'\'s blow knocks ':'A blow knocks ')+B+'\'s helm round on his head: he cannot see.';
  if(ev.out==='dent')return B+'\'s helm is '+w+'.';
  if(ev.out==='slid')return(A?A+'\'s point skids off ':'A point skids off ')+B+'\'s plate and into the '+(w==='visor'?'slit of his visor':w)+'.';
  return null;
 }
 return baseNarr.apply(this,arguments);
};
/* what the drawing needs (gl-world.js dressOf, melee-figure.js): each piece on him and how, his helm, visor, askew */
S.harnessDress=function(u     ){
 const H=u&&u.harness;if(!H||!H.pieces||!pieces())return null;
 const C0=H._c||(H._c={});if(C0.dress&&C0.dress.ver===H.ver)return C0.dress;
 const worn     ={},helm=H.pieces.find((p     )=>PIECES[p.def]&&PIECES[p.def].helm);
 let trunk=null;
 for(const p of H.pieces){worn[p.id]=p.worn;const d=PIECES[p.def];
  if(d.layer==='plate'&&(p.def==='breast'))trunk='plate';else if(d.layer==='coat'&&trunk!=='plate')trunk='coat';
  else if(d.layer==='mail'&&d.on==='trunk'&&p.def!=='voider'&&!trunk)trunk='mail';}
 if(!trunk)trunk=H.pieces.some((p     )=>p.def==='jack'||p.def==='gambeson')?'cloth':'doublet';
 C0.dress={ver:H.ver,on:worn,helm:helm?helm.def:null,helmWorn:helm?helm.worn:null,visorUp:!!H.visorUp,askew:H.askew?H.askewA||1:0,trunk,cls:H.key};
 return C0.dress;
};
/* how well a harness made to one measure fits a man of another (1 his own), as wearPieces reckons it, for a preset's pieces */
S.harnessFitOf=function(wearer     ,measure     ,preset     ){
 if(!FM.on||!measure||measure==='own')return 1;
 const Gw=geomOf(wearer),Gm=geomOf(measure==='nobody'?NOBODY:measure),raw=misfitOf(Gw,Gm),Pr=PRESETS[preset];
 let mis=0,mk=0;for(const id of Pr&&Pr.pieces||[]){const d=PIECES[id],kg=massOf(d,Gm)*(d.pair?2:1);mis+=kg*(SENS[d.layer]||.2);mk+=kg;}
 return mk>0?1-clamp(raw*mis/mk,0,1):1-clamp(raw,0,1);
};
/* the record a household keeps of a harness between fights (household.js): what it is and to whose measure, and what
   has been done to it */
S.harnessRecordOf=function(u     ){
 const H=u&&u.harness;if(!H||!H.pieces)return null;
 const state     ={};
 for(const p of H.pieces){const cut       =[];p.straps.forEach((s     ,i     )=>{if(s.cut)cut.push(i);});
  if(p.dents.length||p.holes.length||p.rings.length||cut.length)state[p.id]={dents:p.dents.map((x     )=>({frac:+x.frac.toFixed(3),relS:+x.relS.toFixed(3),face:x.face,d:+x.d.toFixed(4)})),
   holes:p.holes.map((x     )=>({frac:+x.frac.toFixed(3),relS:+x.relS.toFixed(3),face:x.face,r:+x.r.toFixed(4)})),rings:p.rings.map((x     )=>({frac:+x.frac.toFixed(3),relS:+x.relS.toFixed(3),face:x.face,r:+x.r.toFixed(4)})),cut};}
 /* (worn: the pieces he had on, so the household reads off the fight only what was on him: a piece left off keeps its marks) */
 return{preset:H.preset,q:H.q,measure:H.made==='nobody'?'nobody':{H:+H.measure.H.toFixed(3),M:+H.measure.M.toFixed(1)},state,lost:H.lost.slice(),worn:H.pieces.map((p     )=>p.id)};
};
})(typeof globalThis!=='undefined'?globalThis:this);

/* ---- spent in harness (Steel 6.6) ---------------------------------------------------------------------------------
   Plate keeps teeth and edges out; it does not keep a man going. Fighting on at the end of his breath, in the heat a
   harness holds in and the breathing a breastplate restricts (Askew 2012), a man sinks and cannot get up again: the
   French at Agincourt, by the accounts, more of them done by exhaustion and the press than by wounds. EST: fully spent
   (fatigue .97 and more) for 40 s while still in a fight, he goes down spent; a man who steps back and breathes is not. */
(function(root){
'use strict';
const {Simulation:S}=root.CinderSim,P=S.prototype;
const HM=S.harnessModel,MM=S.meleeModel;
const SP=HM.spent=Object.assign(HM.spent||{},{at:.97,secs:40,stats:{down:0}});
const base=P.step;
P.step=function(dt     ){
 const r=base.apply(this,arguments);
 if(MM.on===true&&HM.on===true&&this._mc){
  for(const u of this.units){
   if(!u.harness||!u.alive||u.incapacitated||u.zombie)continue;
   const fighting=this.inMelee?this.inMelee(u):false;
   if((u.fatigue||0)>=SP.at&&fighting){u._spentFor=(u._spentFor||0)+dt;
    if(u._spentFor>=SP.secs){SP.stats.down++;u._spentFor=0;if(this.incapacitate)this.incapacitate(u,false,'spent: he cannot go on in his harness');
     if(this.log)this.log('HARNESS',((this.ensurePerson?this.ensurePerson(u).name:'A man'))+' is spent and goes down in his harness.');}}
   else if(u._spentFor)u._spentFor=Math.max(0,u._spentFor-dt*2);
  }
 }
 return r;
};
})(typeof globalThis!=='undefined'?globalThis:this);
