/* GENERATED from src/arming.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Arming 6.8 (HARNESS-68.md, builder H3): a harness put on, taken off, and taken off the dead, as acts of the body; and
   today's kit (a helmet, a plate carrier, a vest) the same way. Under S.armingModel (the acts, the reckoning and the
   choices) and S.armingDrawModel (the acts' drawing fields only), both in S.armingSwitches. Off, nothing here is called
   and the game is 6.7.5's.

   Until now a harness was on a man from the first instant of a fight, every point tied, whoever he was and whoever armed
   him. Arming a man in harness is long work that the period wrote down as an order of acts, and the order has reasons.

   THE ORDER is the one the Hastings manuscript gives for a man to fight on foot (Morgan Library MS M.775, c. 1450; as
   recalled from Dillon's 1900 transcription, not re-read in this pass): the arming doublet, its points and its mail
   gussets sewn in at the bend and under the arm; the sabatons tied to the shoe with small points; the greaves; the
   cuisses; the breech of mail; the tonlets; breast and back; the vambraces and rerebraces; the gauntlets; and the
   bascinet pinned upon two staples before the breast with a double buckle behind. The legs come first because a man
   whose breastplate and fauld are on cannot easily bend to his feet; the gauntlets late because no point can be tied in
   them; the helm last because once it is on he sees nothing of his own body.

   EACH PIECE IS AN ACT (hands.js's form and rules): fetched from where it lies (a stoop, the hand to it, the lift slowed by
   its mass), put in place and held, and each strap or point done. A strap is a reach to its place (body.js's limits;
   behind his own back at half his speed) and then its fine stages (the end through the buckle, drawn to its tension, the
   tongue into its hole, the end into its keeper; an arming point's aiglet through each eyelet of the piece and of the
   doublet, and the bow tied), each with corrective sub-movements while his hand's error is wider than the hole allows,
   each halving it, as a magazine finds its well. He does them by looking where he can see them and by feel (wider) where
   he cannot: behind him, under his chin, anything below his chin once a helm is on, anything at all in a gauntlet. A man
   who has never had the piece on spends time finding how each strap goes.

   ALONE OR WITH A HELPER. Some places he cannot reach at all (a buckle between his shoulder blades; a point at the top of
   his own arm, which needs both hands at it), some only slowly (under his arm, behind his knee). Alone, what he cannot do
   is left undone and the piece hangs (its state: P.harnessFasten). A helper (a squire, a mate) sees and reaches all of
   it and places the pieces while the man holds still; the two work at once where they can: each strap goes to whichever
   of them would finish it first, and the man holds a piece against himself until its first strap is done.

   WHAT HE KNOWS (p.cqc.harness, the record of fighting in harness, which a man who has armed for years has; for today's
   kit his handling) shortens his finding, narrows his hand's error and gives him the order. One who does not know it puts
   his clothes on first and then the biggest pieces first: his helm goes on early and he arms the rest blind, the fauld
   goes on before the breech of mail (which then cannot go under it), he reaches for his feet in a breastplate, and points
   he has never heard of (a pauldron's, a couter's) he does not tie. All of it is a sum, no dice: one plan reckoned or
   played.

   RECKONED OR PLAYED. The Household's trials reckon it (the time it took and which points were left undone) into the
   bout's start, so an unseen trial costs no steps; a trial that asks for it (T.arming 'watch') is armed in the lists as
   acts, the squires walking out when both men are armed. The Hold plays it piece by piece (below).

   TAKING IT OFF THE DEAD is the same fastenings undone on a body lying down, knelt at it (taken as lying on his back:
   the battle does not say which way a body lies): what is under him needs him rolled, his mass and his harness's
   against the stripper's strength, and a dead man's limb is drawn out of its piece slowly. A piece taken is a thing on
   the ground (harness.js's ground record, in kit.js's ground items and kept against its prune) that another man may put
   on; it carries the measure of the man it was made for, and fits whoever wears it as harness.js's fit says.

   THE HOLD, ROUSED (S.holdSettings({roused: true})): the band in their padding, their harness at their feet, when the
   first of the dead come over. In any Hold a man with nothing close weighs each piece he could put on now (his own
   lying there, one lying loose, one on a dead mate) by the bites it would turn aside (where the dead bite, infection.js's
   split; what each cover lets through, IN.skin) for each second it would take him, against the time before the nearest
   of them reaches him. The trained reckon the next wave from the waves they have seen and look up from their straps
   sooner; the untrained count on the field staying clear and reckon an act quicker than it is.

   TODAY'S KIT: a helmet (its chin strap's side-release buckle, by feel), a plate carrier over the head and its
   cummerbund's hook-and-loop at each side, a soft vest; each onto the battle's own record (body-armour.js u.armour) and
   off a body knelt beside it. Nothing in a battle calls them in 6.8.

   THE PIECES ARE HARNESS.JS'S (the integration of 6.8): S.harnessPieces's table, its piece records on u.harness.pieces
   ({id, def, side, kg, ms (the measure it was made to), straps [{name, J, cut, fastened}], worn}), and its own calls:
   P.harnessFasten(u, id, k, on) for each of its straps, P.harnessAdd(u, piece, as) and P.harnessRemove(u, id) to put a
   piece on and take it off (each re-derives his load, effort, fit, visor and class), P.harnessMake(u, spec) for a set laid
   out, P.harnessToGround and P.harnessTakeUp for a piece lying. What is here is how each piece goes on (S.armingPieces:
   its sites, kinds of fastening, what must go on before it, what is riveted or sewn to it) and the acts. Each of harness.
   js's straps is one step of the act; a piece's ties that hold nothing a blow could part (a doublet's lacing, a belt) are
   steps too, timed, not kept. A piece's cover follows its straps (harness.js: a part of it is held while a strap holding
   it is fastened, else it hangs). With harness.js's pieces model off a man's harness is 6.6's preset, which has no pieces
   to put on: the period's acts then do nothing; today's kit still does.

   THE CONTRACT
   S.armingModel {on, ..., stats}; S.armingDrawModel {on}; S.armingSwitches
   S.armingPieces[def] (how harness.js's piece goes on; today's kit by its own ids); S.armingSets[preset] -> [piece ids, in
   the period's order]
   S.armingPlan(sim, u, spec, helper, opts) -> {T, pieces:[{id, ids, T, done, undone}], undone:[{id, k, kind, why}],
                                              skipped:[{id, ids, why}], order, units}   nothing written
   S.armingStripPlan(sim, man, body, ids) -> {T, pieces:[{id, ids, T}]}
   P.armingReckon(u, spec, helper) -> plan               reckoned and put on him at once
   P.armingStart(u, spec, helper, opts) -> plan | null   played as acts, piece by piece (u.arming while it lasts)
   P.armingStrip(u, body, ids, opts) -> plan | null      taken off a body (or off himself: body = u), each onto the ground
   P.armingProgress(u) -> {kind, piece, label, i, n, eta, undone, helping} | null
   spec: a preset key ('plate', 'helmetM', ...), {set}, {ids}, {pieces: [records]} or {items: [ground items]}; helper: a man,
   or {lore, name} (reckoned only). opts: {weapon: lays his weapon by first and takes it up after, why, as (the harness's
   record to make on him with his first piece: harness.js S.harnessIdOf), onEnd(sim, record)}
   An act is a piece and what is riveted, laced or sewn to it (its back, fauld and tassets with a breastplate; a couter
   and rerebrace with a vambrace; a poleyn with a cuisse; the voiders and gussets with the doublet; an aventail with its
   bascinet): one fetch, one placing, all their straps. */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S,clamp}=root.CinderSim,P=S.prototype;
const HM=S.handlingModel,BM=S.bodyMotor;
if(!HM||!BM||!P.handsStart||!P.handsPlan)return;
const MM=S.meleeModel||(S.meleeModel={on:true}),HR=S.harnessModel,HP=S.harnessPieces||{};

const AM=S.armingModel={on:true,
 every:1,          // s between one man's looks for a piece to put on, in the Hold
 near:8,           // m: one of them this close and he fights, he does not arm
 reach:6,          // m he will go for a piece lying or on a body (EST)
 margin:3,         // s in hand he wants over what he reckons the act takes (EST)
 worth:.0015,      // bites turned aside a second below which a piece is not worth its time (EST)
 optimism:.5,      // share of an act's time a man who has never armed does not count (EST)
 firstGap:40,      // s the trained count on between waves when they have seen only one (hold.js: 40-70 s)
 alarm:[.6,2.5],   // m beyond his reach at which he looks up from his straps: never fought, a master (EST)
 fine:.02,         // m, a hand's error bringing a strap's end to a hole close by: the unskilled, calm (EST)
 feel:1.6,         // ...by feel, not looking (EST)
 glove:1.8,        // ...in a gauntlet (EST)
 oneHand:1.8,      // a strap done with one hand (hands.js's one-handed figure)
 behindV:.5,       // his top speed reaching behind his own back (EST)
 find:.8,          // s to find how a strap goes on a piece he has never had on (EST)
 green:1,          // a piece put on by a man who has never done it takes this much longer again (EST)
 assist:.7,        // a garment put on with a helper holding it (EST)
 cuirass:2,        // bending to his feet with a breastplate or fauld on (EST)
 liftKg:5,         // kg that halves a hand's speed lifting a piece (EST)
 orderLore:.35,    // lore at which a man knows the period's order (EST)
 round:{fs:.7,fb:1.4},          // s for a helper to step round him: to his side, from his front to behind him (EST)
 roll:[2,.025],    // s to roll a body over: 2 + .025 s a kg, a man of standard strength (EST)
 lift:1.5,         // s to lift a dead man's head or leg to reach under it (EST)
 deadLimb:1.5,     // a dead man's limb drawn out of its piece (EST)
 offK:.6,          // a piece slipped off takes this share of putting it on (EST)
 weapon:{ground:.6,take:1.2},   // s to lay his weapon by and take it up again (EST)
 claim:30,         // s a man's claim on a piece he is going for lasts
 pile:.6,          // m: the pieces of one act lying within this of each other are taken up together (EST)
 /* each fastening's fine stages: [s, tolerance m] (EST: stiff leather, a strap judged to its tension, eyelets a few mm
    across); a lace's stages are each eyelet's; the bow's time falls with his lore (s: base, lore's share) */
 fast:{buckle:{st:[[.6,.012],[1,0],[.3,.006],[.4,.01]],end:.2},
  point:{st:[[.8,.005],[.8,.005],[.8,.005],[.8,.005]],knot:[2.5,1.2]},
  lace:{st:[[.6,.005]],knot:[2.5,1.2]},
  pin:{st:[[.4,.006]],end:.3},
  srb:{st:[[.3,.008]],end:.4},             // a side-release buckle (a helmet's chin strap)
  velcro:{st:[[.25,.03]],end:.4}},         // hook-and-loop (a carrier's cummerbund)
 undo:{buckle:{st:[[.3,.015]],end:.8},point:{st:[[.25,.01]],end:.6},lace:{st:[[.25,0]],end:.4},pin:{st:[[.3,.008]],end:.3},
  srb:{st:[[.25,.012]],end:.2},velcro:{st:[[.2,0]],end:.5}},
 stats:{plans:0,reckoned:0,acts:0,pieces:0,fastened:0,undone:0,skipped:0,strips:0,taken:0,lulls:0,caught:0,alarms:0}};
const AD=S.armingDrawModel={on:true};
S.armingSwitches=['armingModel','armingDrawModel'];
{const L=S.livingSwitches||(S.livingSwitches=[]);for(const n of S.armingSwitches)if(!L.includes(n))L.push(n);}
/* the fields a man arming takes on, declared (Tempo 5.1's soldier shape) */
if(S.soldierShape)S.soldierShape.fields.push('arming','_amAt','armingDone');
const on=()=>AM.on===true;
const acts=()=>on()&&HM.on===true;
/* the period's harness is harness.js's pieces: with its pieces model off a man's harness is 6.6's preset, with none to put on */
const period=()=>MM.on===true&&!!HR&&HR.on===true&&!!S.harnessPiecesModel&&S.harnessPiecesModel.on===true&&!!P.harnessAdd;

/* ---- the sites on him: [joint, forward, left, up] m on the standard man standing, hands.js's table (EST) ------------ */
const SITES     ={amFootL:['pelvis',.12,.1,-.9],amFootR:['hipR',.12,0,-.86],amShinL:['pelvis',.06,.14,-.6],amShinR:['hipR',.06,-.04,-.56],
 amKneeL:['pelvis',-.06,.1,-.48],amKneeR:['hipR',-.06,0,-.44],amThighL:['pelvis',-.08,.14,-.26],amThighR:['hipR',-.08,-.04,-.22],
 amHipL:['pelvis',.1,.1,-.04],amHipR:['hipR',.1,0,0],amWaist:['pelvis',.14,0,.08],amWaistL:['pelvis',0,.17,.08],amWaistR:['pelvis',0,-.17,.08],
 amChest:['chest',.15,0,-.1],amCollL:['chest',.14,.1,.05],amCollR:['chest',.14,-.1,.05],amSideL:['chest',0,.17,-.14],amSideR:['chest',0,-.17,-.14],
 amShL:['chest',-.01,.19,.04],amShR:['shR',0,0,.07],amArmL:['chest',.03,.12,-.21],amArmR:['shR',.04,.07,-.18],
 amForeL:['chest',.3,.2,-.32],amForeR:['chest',.3,-.2,-.32],amWristL:['chest',.4,.17,-.32],amWristR:['chest',.4,-.17,-.32],
 amBack:['chest',-.16,0,-.02],amBackL:['pelvis',-.14,0,.14],amChin:['head',.08,0,-.13],amNape:['head',-.09,0,-.1]};
for(const k in SITES){HM.sites[k]=SITES[k];const s=SITES[k],j=HM.joint0[s[0]];S.handsSites[k]=[j[0]+s[1],j[1]+s[2],j[2]+s[3]];}
const POS=S.handsSites;
/* which side of him a site is on (f front, s side, b behind), what he can see of himself (and with a helm on), what is
   on one arm (done by the other hand alone), and what he reaches alone only slowly or not at all */
const FACE     ={amFootL:'f',amFootR:'f',amShinL:'s',amShinR:'s',amKneeL:'b',amKneeR:'b',amThighL:'b',amThighR:'b',amHipL:'f',amHipR:'f',
 amWaist:'f',amWaistL:'s',amWaistR:'s',amChest:'f',amCollL:'f',amCollR:'f',amSideL:'s',amSideR:'s',amShL:'s',amShR:'s',amArmL:'s',amArmR:'s',
 amForeL:'f',amForeR:'f',amWristL:'f',amWristR:'f',amBack:'b',amBackL:'b',amChin:'f',amNape:'b'};
const SEEN=new Set(['amFootL','amFootR','amShinL','amShinR','amHipL','amHipR','amWaist','amChest','amCollL','amCollR','amArmL','amArmR','amForeL','amForeR','amWristL','amWristR']);
const SEEN_HELM=new Set(['amForeL','amForeR','amWristL','amWristR']);
const ARMSIDE     ={amShL:'L',amArmL:'L',amForeL:'L',amWristL:'L',amShR:'R',amArmR:'R',amForeR:'R',amWristR:'R'};
const REACH     ={amBack:'no',amNape:'slow',amBackL:'slow',amKneeL:'slow',amKneeR:'slow',amThighL:'slow',amThighR:'slow',amSideL:'slow',amSideR:'slow'};
const low=(n     )=>!!POS[n]&&POS[n][2]<.6;
/* the sites on his trunk: a body lying on them is rolled to reach them (a head or a limb is lifted) */
const TRUNK=new Set(['amBack','amBackL','amChest','amCollL','amCollR','amWaist','amWaistL','amWaistR','amSideL','amSideR']);
const dist3=(a     ,b     )=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const Tlim=(D     ,vmax     ,amax     )=>D<1e-9?0:Math.max(1.875*D/vmax,Math.sqrt(5.774*D/amax));

/* ---- how each of harness.js's pieces goes on (EST unless said) -----------------------------------------------------
   slip s to get it on and settle it; hold, he (or his helper) holds it against him while its first strap is done; settle
   s to try the joint once it is on; garment, he puts it on himself (over his head or his arms); glove; before, the pieces
   it must go on before (it goes under them; '*' anything at all); with, the piece it is riveted, laced or sewn to (one act
   with that one); straps, harness.js's own straps in its order, each [kind, site ('*' his left or right), lore he needs to
   know it is there, eyelets, alone ('no'|'slow'|'yes'; else by the site)]; ties, fastenings that hold nothing a blow could
   part, timed but not kept (a doublet's lacing up the front, a belt). Sites follow where harness.js puts the strap on him:
   the cuisse's upper strap behind the top of the thigh, its lower above the knee; the breast's side strap at his left
   flank and its shoulder strap at his left collarbone, the back's at his right. */
const ARM     ={
 doublet:{slip:9,garment:true,before:'*',ties:[['lace','amChest',0,8]]},
 gambeson:{slip:8,garment:true,before:'*',ties:[['lace','amChest',0,6]]},
 jack:{slip:8,garment:true,before:'*',ties:[['lace','amChest',0,8]]},
 voider:{with:'doublet',slip:.5},gusset:{with:'doublet',slip:.5},
 sabaton:{slip:2.5,straps:[['point','amFoot*',.2]],before:['greave']},
 greave:{slip:2,hold:true,straps:[['buckle','amShin*'],['buckle','amShin*']]},
 chausses:{slip:6,ties:[['point','amHip*',.2]]},
 cuisse:{slip:2,hold:true,settle:1.5,straps:[['buckle','amThigh*'],['buckle','amKnee*']]},
 poleyn:{with:'cuisse',slip:.3,straps:[['buckle','amKnee*']]},
 mailskirt:{slip:4,before:['fauld','breast','coatofplates','brigandine'],ties:[['buckle','amWaistR'],['point','amWaist',.3]]},
 haubergeon:{slip:14,garment:true,before:['coatofplates','brigandine','breast','bascinet','sallet','opensallet','kettle']},
 hauberk:{slip:16,garment:true,before:['kettle','sallet','opensallet','bascinet'],ties:[['buckle','amWaist']]},
 breast:{slip:3,hold:true,settle:1,straps:[['buckle','amSideL'],['buckle','amCollL']]},
 back:{with:'breast',slip:1,straps:[['buckle','amSideR'],['buckle','amCollR']]},
 fauld:{with:'breast',slip:.5},
 tasset:{with:'breast',slip:.3,straps:[['buckle','amHip*']]},
 coatofplates:{slip:5,settle:1,straps:[['buckle','amBack']]},
 brigandine:{slip:5,settle:1,straps:[['buckle','amChest']]},
 vambrace:{slip:3,hold:true,settle:1.5,straps:[['buckle','amFore*']],before:['gauntlet','mufflers','pauldron','spaulder']},
 couter:{with:'vambrace',slip:.4,straps:[['point','amFore*',.2,0,'slow']]},
 rerebrace:{with:'vambrace',slip:.4,straps:[['buckle','amArm*']]},
 spaulder:{slip:1.5,settle:1},
 pauldron:{slip:1.5,settle:1,straps:[['buckle','amArm*'],['point','amSh*',.3]]},
 gauntlet:{slip:2.5,settle:1,glove:true},
 mufflers:{slip:1.5,glove:true},
 coif:{slip:2,garment:true,before:['kettle','bascinet','sallet','opensallet','greatbascinet']},
 bevor:{slip:1.5,straps:[['buckle','amNape']],before:['sallet','opensallet']},
 aventail:{with:'bascinet',slip:.5},
 bascinet:{slip:2.5,straps:[['buckle','amChin']]},
 sallet:{slip:2,straps:[['buckle','amChin']]},
 opensallet:{slip:2,straps:[['buckle','amChin']]},
 kettle:{slip:1,straps:[['buckle','amChin']]},
 greatbascinet:{slip:3,straps:[['buckle','amNape']]}
};
/* today's (EST: an issue helmet 1.4 kg; a carrier with front and back plates 9; a soft vest 3): pieces of this file's own */
const MOD     ={};
const defMod=(id     ,o     )=>{MOD[id]=Object.assign({id,def:null,side:null,hold:false,garment:false,helm:false,visor:false,glove:false,settle:0,before:[],with:null,members:[id]},o);
 MOD[id].straps=MOD[id].straps.map(([kind,at,know,n,alone]     ,k     )=>({kind,at,know:know||0,n:n||0,alone:alone||null,part:null,pid:id,k}));};
defMod('helmetM',{label:'helmet',kg:1.4,slip:1,modern:'helmet',straps:[['srb','amChin',0,0,'yes']]});
defMod('carrierM',{label:'plate carrier',kg:9,slip:4,modern:'carrier',straps:[['velcro','amSideL',0,0,'yes'],['velcro','amSideR',0,0,'yes']]});
defMod('vestM',{label:'soft vest',kg:3,slip:4,modern:'vest',straps:[['velcro','amSideL',0,0,'yes'],['velcro','amSideR',0,0,'yes']]});
S.armingPieces=Object.assign({},ARM,MOD);
/* the period's order over every piece, whatever set it came from */
const ORDER=['doublet','gambeson','jack','voider','gusset','sabaton','greave','chausses','cuisse','poleyn','mailskirt','haubergeon','hauberk',
 'tasset','fauld','breast','back','coatofplates','brigandine','rerebrace','couter','vambrace','spaulder','pauldron','gauntlet','mufflers',
 'coif','bevor','aventail','bascinet','greatbascinet','sallet','opensallet','kettle','vestM','carrierM','helmetM'];
const SIDE=/\.([LR])$/;
const defOfId=(id     )=>MOD[id]?id:String(id).replace(SIDE,''),sideOfId=(id     )=>{const m=SIDE.exec(id);return m?m[1]:null;};
/* each of harness.js's presets as piece ids, in the period's order */
const rankOf=(id     )=>{const i=ORDER.indexOf(defOfId(id));return i<0?ORDER.length:i;};
const SETS     =S.armingSets={};
if(S.harnessPresets)for(const k in S.harnessPresets){const L=S.harnessPresets[k].pieces;if(!L||!L.length)continue;const ids=[];
 for(const d of L){const h=HP[d];if(!h)continue;if(h.pair)ids.push(d+'.L',d+'.R');else ids.push(d);}
 SETS[k]=ids.map((id,i)=>[id,i]).sort((a,b)=>rankOf(a[0])-rankOf(b[0])||a[1]-b[1]).map(x=>x[0]);}

/* ---- a piece as it goes on: its arming def, from harness.js's record (or its id and his measure, for a plan) --------- */
const siteOf=(at     ,side     )=>at.replace('*',side||'L');
const mkStrap=(a     ,side     ,pid     ,k     ,cut     )=>({kind:a[0],at:siteOf(a[1],side),know:a[2]||0,n:a[3]||0,alone:a[4]||null,part:null,pid,k,cut:!!cut});
function pdef(id     ,p     ,ms      ){
 if(MOD[id])return MOD[id];
 const dn=p&&p.def?p.def:defOfId(id),h=HP[dn],a=ARM[dn];if(!h||!a)return null;
 const side=p?p.side:sideOfId(id),pid=p?p.id:id,st=[],hs=h.straps||[];
 for(let k=0;k<hs.length;k++)st.push(mkStrap(a.straps&&a.straps[k]||['buckle','amChest'],side,pid,k,p&&p.straps&&p.straps[k]&&p.straps[k].cut));
 for(const t of a.ties||[])st.push(mkStrap(t,side,pid,-1,false));
 const label=p&&p.label?p.label:(h.pair?(side==='R'?'right ':'left '):'')+h.label;
 return{id:pid,def:dn,side:h.pair?side:null,label,kg:p&&p.kg!=null?p.kg:S.harnessMassOf?S.harnessMassOf(dn,ms):1,slip:a.slip||1,hold:!!a.hold,settle:a.settle||0,
  garment:!!a.garment,glove:!!a.glove,helm:!!h.helm,visor:!!h.visor,before:a.before||[],with:a.with||null,modern:null,straps:st,members:[pid]};
}
/* the acts: each piece with those riveted, laced or sewn to it that are in the same list (one fetch, one placing) */
function headIdOf(d     ){if(!d||!d.with)return null;const h=HP[d.with];return h&&h.pair?d.with+'.'+(d.side||'L'):d.with;}
function unitsOf(list     )     {
 const byId=new Map(list.map((x     )=>[x.id,x])),out     =[],head=new Map();
 for(const x of list){const d=pdef(x.id,x.p,x.ms);const h=headIdOf(d);if(h&&byId.has(h))head.set(x.id,h);}
 for(const x of list)if(!head.has(x.id))out.push({id:x.id,members:[x]});
 for(const x of list){const h=head.get(x.id);if(!h)continue;const U=out.find((u     )=>u.id===h);if(U)U.members.push(x);else out.push({id:x.id,members:[x]});}
 for(const U of out){U.d=unitDef(U);U.ids=U.members.map((m     )=>m.id);}
 return out.filter((U     )=>U.d);
}
function unitDef(U     ){
 const ds=U.members.map((x     )=>pdef(x.id,x.p,x.ms)).filter(Boolean),h=ds[0];if(!h)return null;
 if(ds.length===1)return h;
 const seen     ={},names=[];for(const d of ds.slice(1)){const n=HP[d.def]?HP[d.def].label:d.label;if(seen[n])continue;seen[n]=1;names.push(ds.filter((x     )=>x.def===d.def).length>1?n+'s':n);}
 return Object.assign({},h,{label:h.label+' with its '+names.join(', '),kg:ds.reduce((a     ,d     )=>a+d.kg,0),slip:h.slip+ds.slice(1).reduce((a     ,d     )=>a+d.slip,0),
  straps:[].concat(...ds.map((d     )=>d.straps)),members:ds.map((d     )=>d.id)});
}
const labelOf=(id     )=>{const d=pdef(id,null,null);return d&&d.label||id;};
const aloneOf=(st     )=>st.alone||(REACH[st.at]==='no'?'no':(st.kind==='point'||st.kind==='lace')&&ARMSIDE[st.at]?'no':REACH[st.at]||'yes');
/* a piece is worth taking up if anything can still hold it on: not one whose every strap is cut (but a helm, which sits on
   his head with its chin strap cut, loose: harness.js) */
const usable=(p     )=>!!p&&(MOD[p.id]||!(p.straps&&p.straps.length&&p.straps.every((s     )=>s.cut))||!!(HP[p.def]&&HP[p.def].helm));

/* ---- the pieces on a man, and today's kit as pieces ------------------------------------------------------------------ */
function measureOf(sim     ,u     ){const b=sim&&sim.bodyOf?sim.bodyOf(u):null;return b&&!b.std?{H:b.stature,M:b.mass}:{H:1.75,M:80};}
function newModern(id     ,from     ){return{id,straps:MOD[id].straps.map(()=>({fastened:false,cut:false})),worn:false,from:from==null?null:from};}
function onIdsOf(u     ){
 const s=new Set(),H=u&&u.harness;
 if(H&&H.pieces)for(const p of H.pieces)if(p.worn!=='fallen')s.add(p.id);
 const A=u&&u.armour;if(A){if(A.helmet)s.add('helmetM');if(A.plate)s.add('carrierM');else if(A.soft)s.add('vestM');}
 return s;
}
function stateOf(onIds     ){
 const st     ={gl:{L:false,R:false},helm:false,cuirass:false};
 for(const id of onIds){const dn=defOfId(id),h=HP[dn],a=ARM[dn];if(!h)continue;
  if(a&&a.glove)st.gl[sideOfId(id)||'L']=true;if(h.helm)st.helm=true;if(dn==='breast'||dn==='fauld')st.cuirass=true;}
 return st;
}
function canGoOn(d     ,onIds     ){
 if(!d||d.members.some((id     )=>onIds.has(id)))return false;
 if(d.before==='*'){for(const id of onIds)if(!MOD[id])return false;return true;}
 for(const b of d.before||[])for(const id of onIds){if(defOfId(id)!==b)continue;const s=sideOfId(id);if(!s||!d.side||s===d.side)return false;}
 return true;
}
/* d goes over w (w must go on before it): a garment is under everything; a piece under what its own list says */
function over(d     ,w     ){
 if(!d||!w||d===w)return false;
 if(w.before==='*')return!d.modern;
 if(!(w.before||[]).includes(d.def))return false;
 return!d.side||!w.side||d.side===w.side;
}

/* ---- the man at the work ------------------------------------------------------------------------------------------- */
/* His lore, his fear (hands.js's: Grossman's bands from 115 bpm, or the rounds coming in), his arm against the standard
   man's, an arm out of use. A helper reckoned and not on the ground is {lore, name}. */
function handsOf(sim     ,u     ,modern     ){
 if(!u||u.id==null&&u.lore!=null)return{u:null,lore:clamp(u&&u.lore||0,0,1),fear:0,k:1,one:false,name:u&&u.name||null};
 const p=sim.ensurePerson?sim.ensurePerson(u):u.person;
 const lore=clamp(modern?(sim.skill?sim.skill(u,'handling'):.5):(p&&p.cqc&&p.cqc.harness!=null?+p.cqc.harness:0),0,1);
 const bpm=sim.arousalBpm?sim.arousalBpm(u):0,fear=clamp(Math.max(u.suppression||0,(bpm-115)/60),0,1);
 const b=sim.bodyOf?sim.bodyOf(u):null,k=b&&b.seg&&b.seg.arm?b.seg.arm/BM.std.arm:1;
 const L=u.injury&&u.injury.limbs,one=!!(L&&(L.lArm>=.9||L.rArm>=.9));
 return{u,lore,fear,k,one,name:p&&p.name||null};
}
/* the corrections a fine stage asks for: his hand's error (body.js's, his skill and fear) halved until inside the hole */
function fineN(m     ,tol     ,feel     ,glove     ){
 if(!(tol>0))return 0;
 let e=AM.fine*(1-(BM.err.skill/BM.err.base)*m.lore)*(1+BM.err.fear*m.fear)*(feel?AM.feel:1)*(glove?AM.glove:1),n=0;
 while(e>tol/2&&n<8){e/=2;n++;}
 return n;
}
function workT(m     ,st     ,look     ,glove     ,undo     ){
 const K=((undo?AM.undo:AM.fast)       )[st.kind]||AM.fast.buckle,reps=st.kind==='lace'?Math.max(1,st.n||6):1;
 let T=0,n=0;
 for(let r=0;r<reps;r++)for(const [b,tol] of K.st){const c=fineN(m,tol,!look,glove);T+=b+c*HM.correct;n+=c;}
 if(K.knot&&!undo)T+=Math.max(.6,K.knot[0]-K.knot[1]*m.lore);
 T+=(K.end||0)+(1-m.lore)*AM.find*(undo?.5:1);
 if(m.one)T*=HM.oneHand;
 return{T,n};
}
function reachT(m     ,a     ,b     ,slow     ,kg     ){
 const A=POS[a]||POS.amChest,B=POS[b]||POS.amChest,D=dist3(A,B)*m.k,vk=(slow?AM.behindV:1)/(kg?1+kg/AM.liftKg:1);
 return Tlim(D,BM.reach.vmax*vk,BM.reach.amax*vk);
}
const roundT=(a     ,b     )=>a===b?0:(a==='b')!==(b==='b')&&(a==='f'||b==='f')?AM.round.fb:AM.round.fs;
function step(ph     ,T     ,extra      ){
 const s=Object.assign({ph,T:Math.max(0,T),R:null,L:null,gun:null,look:false,n:0,held:null,commit:false,item:null,stoop0:0,stoop:0,fx:null,am:null,legs:'stop'},extra||{});
 if(!AD.on)s.item=null;
 return s;
}
/* drawing only: where each hand goes, and how far he is bent (S.handsPoseAt reads them) */
function hands(s     ,R     ,L     ,stoop0     ,stoop     ){if(AD.on){s.R=R;s.L=L;s.stoop0=stoop0||0;s.stoop=stoop==null?stoop0||0:stoop;}return s;}
const held=(d     )=>({kind:'harness',id:d.id,n:1});

/* ---- the order he arms in -------------------------------------------------------------------------------------------- */
function orderOf(units     ,lore     ,alone     ){
 if(lore>=AM.orderLore){
  const L=units.map((U     ,i     )=>[U,i]).sort((a     ,b     )=>rankOf(a[0].id)-rankOf(b[0].id)||a[1]-b[1]).map((x     )=>x[0]);
  if(!alone)return L;
  /* a man who knows, alone, puts his gauntlets on last: he must buckle his helm with his own fingers */
  return L.filter((U     )=>!U.d.glove).concat(L.filter((U     )=>U.d.glove));
 }
 /* one who does not: his clothes first, then the biggest pieces first */
 const g=units.filter((U     )=>U.d.garment),r=units.filter((U     )=>!U.d.garment);
 return g.concat(r.map((U     ,i     )=>[U,i]).sort((a     ,b     )=>(b[0].d.kg-a[0].d.kg)||a[1]-b[1]).map((x     )=>x[0]));
}

/* ---- one act put on: the wearer's steps and his helper's, each strap to whichever of them would finish it first ------ */
/* c: {W, H (or null), st (the state of his body as the plan goes), wid (his id, for the helper's hands in the drawing)} */
function armPiece(c     ,d     ){
 const W=c.W,H=c.H,st=c.st,straps=d.straps,w       =[],h       =[];let tw=0,th=0;
 const push=(who     ,s     )=>{if(who===W){w.push(s);tw+=s.T;}else{h.push(s);th+=s.T;}return s;};
 const waitTo=(who     ,t     )=>{const c0=who===W?tw:th;if(t>c0+1e-9)push(who,step('wait',t-c0,{body:true}));};
 const wb=(s     )=>'body:'+c.wid+':'+s;
 const lowP=straps.some((s     )=>low(s.at)),site0=straps.length?straps[0].at:'amChest';
 const bendW=st.cuirass?AM.cuirass:1,green=(m     )=>1+AM.green*(1-m.lore);
 let wAt='compress',hAt='compress',hFace='s',wBent=false;
 /* fetched and put in place: by the helper while he holds still; a garment he puts on himself, his helper holding it */
 if(H&&!d.garment){
  push(H,hands(step('stoop',HM.kit.bend,{body:true}),null,null,0,.6));
  push(H,hands(step('take',reachT(H,'low','compress',false,d.kg)+HM.grasp,{item:held(d)}),['low','compress'],['low','compress'],.6,0));
  if(lowP)push(H,hands(step('kneel',HM.kit.kneel,{body:true}),null,null,0,1));
  push(H,hands(step('place',reachT(H,'compress',site0,false,d.kg)+d.slip*green(H),{look:true,item:held(d),fx:'am',am:{fx:'place'}}),
   ['compress',wb(site0)],['compress',wb(site0)],lowP?1:0,lowP?1:0));
  hAt=site0;hFace=FACE[site0]||'f';
  waitTo(W,th);
 }else{
  push(W,hands(step('stoop',HM.kit.bend*bendW,{body:true}),null,null,0,.6));
  push(W,hands(step('take',reachT(W,'low','compress',false,d.kg)+HM.grasp,{item:held(d)}),['low','compress'],['low','compress'],.6,lowP?.6:0));
  if(!lowP)push(W,hands(step('rise',HM.kit.rise,{body:true}),null,null,.6,0));
  const slip=d.slip*green(W)*(d.garment&&H?AM.assist:1);
  push(W,hands(step('place',reachT(W,'compress',site0,false,d.kg)+slip,{look:SEEN.has(site0)&&!st.helm,item:held(d),fx:'am',am:{fx:'place'}}),
   ['compress',site0],['compress',site0],lowP?.6:0,lowP?.6:0));
  wAt=site0;wBent=lowP;
  if(H)waitTo(H,tw);
 }
 /* the straps */
 const done=[],undone=[];let first=true;
 for(let k=0;k<straps.length;k++){
  const s=straps[k],cands=[];
  /* a strap an edge has parted holds nothing: there is nothing to buckle (the armourer's work) */
  if(s.cut){undone.push({k,why:'its strap is cut'});continue;}
  if(H&&H.lore>=s.know){
   const rT=roundT(hFace,FACE[s.at]||'f'),r=reachT(H,hAt,s.at,false,0),wk=workT(H,s,true,false,false);
   cands.push({who:H,t0:th,T:rT+r+wk.T,n:wk.n,rT,r,look:true});
  }
  const al=aloneOf(s),both=s.kind==='point'||s.kind==='lace';
  const other=ARMSIDE[s.at]?(ARMSIDE[s.at]==='L'?'R':'L'):null,gloved=both||!other?(st.gl.L||st.gl.R):st.gl[other];
  const holding=d.hold&&first&&!!H;          // he holds the piece against himself while his helper does its first strap
  if(al!=='no'&&W.lore>=s.know&&!(both&&gloved)&&!holding){
   const look=(st.helm?SEEN_HELM:SEEN).has(s.at)&&!(st.cuirass&&low(s.at)),slow=al==='slow'||FACE[s.at]==='b'||st.cuirass&&low(s.at);
   const r=reachT(W,wAt,s.at,slow,0),wk=workT(W,s,look,gloved,false),one=!!other||d.hold&&first;
   /* his own feet and shins: he bends to them, slowly in a breastplate */
   const bend=low(s.at)&&!wBent?HM.kit.bend*bendW:0;
   cands.push({who:W,t0:tw,T:bend+r+wk.T*(one?AM.oneHand:1),n:wk.n,rT:0,r,look,bend});
  }
  if(!cands.length){undone.push({k,why:al==='no'?'out of his reach alone':W.lore<s.know?'he does not know it is there':'his gauntlets on'});continue;}
  let best=cands[0];for(const x of cands)if(x.t0+x.T<best.t0+best.T)best=x;
  const who=best.who,isH=who===H,stoop=low(s.at)?(isH?1:.6):0;
  waitTo(who,best.t0);
  const from=isH?wb(hAt):wAt,to=isH?wb(s.at):s.at,oneH=!isH&&!!other;
  if(best.rT>0)push(who,hands(step('round',best.rT,{body:true}),null,null,stoop,stoop));
  if(best.bend){push(who,hands(step('stoop',best.bend,{body:true}),null,null,0,stoop));wBent=true;}
  push(who,hands(step('reach',best.r),[from,to],oneH?null:[from,to],stoop,stoop));
  push(who,hands(step(s.kind,best.T-best.r-best.rT-(best.bend||0),{look:best.look,n:best.n,fx:'am',am:{fx:'fasten',k}}),[to,to],oneH?null:[to,to],stoop,stoop));
  if(isH){hAt=s.at;hFace=FACE[s.at]||'f';}else wAt=s.at;
  if(holding||d.hold&&first&&isH)waitTo(W,th);
  first=false;done.push(k);
 }
 if(wBent)push(W,hands(step('rise',HM.kit.rise*bendW,{body:true}),null,null,.6,0));
 /* a jointed piece tried once it is on: the knee bent, the elbow, the fingers (EST) */
 if(d.settle){waitTo(W,Math.max(tw,th));push(W,step('try',d.settle,{look:false}));}
 if(lowP&&H&&!d.garment)push(H,hands(step('rise',HM.kit.rise,{body:true}),null,null,1,0));
 const T=Math.max(tw,th);waitTo(W,T);if(H)waitTo(H,T);
 /* what the piece does to the rest of the work */
 if(d.glove)st.gl[d.side||'L']=true;if(d.helm&&!d.modern)st.helm=true;if(d.def==='breast'||d.def==='fauld')st.cuirass=true;
 return{T,w,h,done,undone};
}

/* ---- one act taken off a body lying down (or off himself, standing) ---------------------------------------------- */
/* c: {M (the man taking it off), bid, lying, up ('f' while the body lies on its back), rollT, onMe, st}; ps: the pieces */
function offPiece(c     ,d     ,ps     ){
 const M=c.M,s0       =[],straps=d.straps;let t=0;
 const push=(s     )=>{s0.push(s);t+=s.T;return s;};
 const bb=(x     )=>c.onMe?x:'body:'+c.bid+':'+x,sp=c.lying?1:0;
 let at='compress';
 /* what is fastened now: harness.js's straps by their state, today's kit's by its own, a tie as long as the piece is on */
 const fast=(s     )=>{const p=ps.find((q     )=>q.id===s.pid);if(!p)return false;if(s.k<0)return true;const x=p.straps&&p.straps[s.k];return!!(x&&x.fastened!==false&&!x.cut);};
 const todo=[];for(let k=0;k<straps.length;k++)if(fast(straps[k]))todo.push(k);
 /* lying, what is under him waits: his head or a leg is lifted to it, his trunk is rolled; what is uppermost first */
 const under=(k     )=>{if(!c.lying)return false;const f=FACE[straps[k].at]||'f';return f==='b'?c.up==='f':f==='f'?c.up==='b':false;};
 const trunk=(at     )=>TRUNK.has(at);
 todo.sort((a,b)=>(under(a)?1:0)-(under(b)?1:0)||a-b);
 const left=[];
 for(const k of todo){
  const s=straps[k];
  if(under(k)){
   if(trunk(s.at)){push(hands(step('roll',c.rollT,{body:true,fx:'am',am:{fx:'roll'}}),[bb('amChest'),bb('amSideL')],[bb('amChest'),bb('amSideR')],sp,sp));c.up=c.up==='f'?'b':'f';}
   else push(hands(step('lift',AM.lift,{body:true}),[bb(s.at),bb(s.at)],null,sp,sp));
  }
  const al=c.onMe?aloneOf(s):'yes';
  if(al==='no'){left.push(k);continue;}
  const look=c.onMe?(c.st.helm?SEEN_HELM:SEEN).has(s.at):true,slow=c.onMe&&(al==='slow'||FACE[s.at]==='b');
  const gloved=c.onMe&&(c.st.gl.L||c.st.gl.R);
  const r=reachT(M,at,s.at,slow,0),wk=workT(M,s,look,gloved,true);
  push(hands(step('reach',r),[bb(at),bb(s.at)],[bb(at),bb(s.at)],sp,sp));
  push(hands(step('undo',wk.T,{look,n:wk.n,fx:'am',am:{fx:'undo',k}}),[bb(s.at),bb(s.at)],[bb(s.at),bb(s.at)],sp,sp));
  at=s.at;
 }
 /* a strap he cannot reach on himself holds the piece on him: he leaves it, half undone */
 if(left.length)return{T:t,s:s0,left,stuck:true};
 const limb=c.lying&&d.side?AM.deadLimb:1;
 push(hands(step('off',d.slip*AM.offK*limb*(1+AM.green*(1-M.lore)*.5),{look:true,item:held(d),fx:'am',am:{fx:'off'}}),[bb(at),'compress'],[bb(at),'compress'],sp,sp));
 push(hands(step('lay',reachT(M,'compress','low',false,d.kg)+HM.let,{item:held(d),fx:'am',am:{fx:'lay'}}),['compress','low'],['compress','low'],sp,sp));
 return{T:t,s:s0,left};
}

/* ---- the plans, as sums -------------------------------------------------------------------------------------------- */
/* what a spec names, as [{id, p (the piece, if there is one), item, ms}] */
function listOf(sim     ,u     ,spec     ){
 if(!spec)return[];
 if(spec.items)return spec.items.filter((it     )=>it&&it.piece&&pdef(it.piece.id,it.piece)).map((it     )=>({id:it.piece.id,p:it.piece,item:it}));
 if(spec.pieces)return spec.pieces.filter((p     )=>p&&pdef(p.id,p)).map((p     )=>({id:p.id,p}));
 const ms=measureOf(sim,u),mine=u&&u.harness&&u.harness.pieces||[];
 const ids=typeof spec==='string'?(SETS[spec]||[spec]):spec.set?(SETS[spec.set]||[]):spec.ids||[];
 return ids.filter((id     )=>MOD[id]||HP[defOfId(id)]&&ARM[defOfId(id)]).map((id     )=>({id,p:mine.find((p     )=>p.id===id)||null,ms}));
}
/* The whole plan for putting the pieces on him: the order, each act's time and its straps done or left, what could not
   go on. Nothing is written. opts.bare: as if none of them were on him yet. */
S.armingPlan=function(sim     ,u     ,spec     ,helper     ,opts     ){
 opts=opts||{};AM.stats.plans++;
 const list=listOf(sim,u,spec),modern=list.length>0&&list.every((x     )=>!!MOD[x.id]);
 const W=handsOf(sim,u,modern),H=helper?handsOf(sim,helper,modern):null;
 const lead=H&&H.lore>W.lore?H.lore:W.lore;
 const onIds=onIdsOf(u);if(opts.bare)for(const x of list)onIds.delete(x.id);
 const units=unitsOf(list),order=orderOf(units,lead,!H),st=stateOf(onIds),out=[],skipped=[],undone=[];let T=0;
 const c={W,H,st,wid:u&&u.id!=null?u.id:0};
 for(const U of order){
  const d=U.d;
  if(!canGoOn(d,onIds)){skipped.push({id:U.id,ids:U.ids,why:U.ids.some((id     )=>onIds.has(id))?'already on':'it goes under what is on him now'});continue;}
  const r=armPiece(c,d);for(const id of U.ids)onIds.add(id);T+=r.T;
  out.push({id:U.id,ids:U.ids,T:r.T,done:r.done,undone:r.undone,w:r.w,h:r.h,d});
  for(const x of r.undone){const s=d.straps[x.k];undone.push({id:s.pid,k:s.k,kind:s.kind,why:x.why,act:U.id});}
 }
 return{T,pieces:out,undone,skipped,order:order.map((U     )=>U.id),units:order.map((U     )=>({id:U.id,ids:U.ids})),lore:W.lore,helper:H?{lore:H.lore,name:H.name}:null};
};
/* what is on a body as pieces: his harness's, and today's kit as pieces with every strap fastened */
function piecesOn(sim     ,B     ){
 const out=[];
 if(B&&B.harness&&B.harness.pieces&&period())for(const p of B.harness.pieces)if(p.worn!=='fallen')out.push(p);
 const A=B&&B.armour;
 /* (Carriers 7.179) a plate carrier is the carrier he has on, its plates in it or not; a soft vest only what is one
    (body-armour.ts u.armour.carrier; a record without it, by what is in it) */
 const car=A?A.carrier:null,plateC=!!A&&(car==='plate'||car==null&&!!A.plate),vestC=!!A&&(car==='softvest'||car==null&&!A.plate&&!!A.soft);
 if(A)for(const [id,on] of [['helmetM',A.helmet],['carrierM',plateC],['vestM',vestC]])if(on){const p=newModern(id,B.id);for(const s of p.straps)s.fastened=true;p.worn=true;out.push(p);}
 return out;
}
/* Taking pieces off a body: each act with whatever is over it, in the reverse of the order they went on. */
S.armingStripPlan=function(sim     ,M     ,B     ,ids     ,opts     ){
 opts=opts||{};
 const self=B===M,L=piecesOn(sim,B),byId=new Map(L.map(p=>[p.id,p])),dOf=new Map(L.map(p=>[p.id,pdef(p.id,p)]));
 const want=new Set(ids&&ids.length?ids.filter((id     )=>byId.has(id)):L.map(p=>p.id));
 /* what is over a piece he wants comes off first; what is riveted or sewn to it comes with it */
 let grew=true;
 while(grew){grew=false;
  for(const p of L){if(want.has(p.id))continue;const d=dOf.get(p.id);if(!d)continue;
   for(const w of want){const dw=dOf.get(w);if(over(d,dw)||headIdOf(d)===w){want.add(p.id);grew=true;break;}}}}
 const units=unitsOf(L.filter(p=>want.has(p.id)).map(p=>({id:p.id,p})));
 const order     =units.map((U     ,i     )=>[U,i]).sort((a     ,b     )=>rankOf(b[0].id)-rankOf(a[0].id)||b[1]-a[1]).map((x     )=>x[0]);
 const Mh=handsOf(sim,M,order.length>0&&order.every((U     )=>!!MOD[U.id])),lying=!self;
 const mass=(sim.bodyOf?sim.bodyOf(B).mass:80)+(B.harnessKg||0),str=sim.bodyOf?(sim.bodyOf(M).strength||{}).index||1:1;
 const c={M:Mh,bid:B.id,lying,up:opts.up||'f',rollT:(AM.roll[0]+AM.roll[1]*mass)/Math.max(.4,str),onMe:self,st:stateOf(onIdsOf(B))};
 const out=[];let T=0;
 for(const U of order){const r=offPiece(c,U.d,U.members.map((x     )=>x.p));
  const t=r.T+(lying?HM.kit.kneel+HM.kit.rise:0);T+=t;out.push({id:U.id,ids:U.ids,T:t,s:r.s,left:r.left,d:U.d});}
 return{T,pieces:out,lying,up:c.up};
};

/* ---- putting a piece on him, and taking one off -------------------------------------------------------------------- */
/* harness.js's piece onto him (every strap of it undone, as it came off; a cut one stays cut), or today's kit onto the
   battle's own record; as: the harness's record to make with his first piece (a man re-armed in his own) */
function wear(sim     ,u     ,p     ,as     ){
 if(MOD[p.id])return modernOn(sim,u,p);
 if(!period())return;
 for(const s of p.straps||[])s.fastened=false;
 sim.harnessAdd(u,p,as||null);
}
function takeOff(sim     ,u     ,id     ){return MOD[id]?modernOff(sim,u,id):sim.harnessRemove(u,id);}

/* ---- reckoned: the plan put on him at once (the Household's trials, unwatched) ------------------------------------- */
/* As if he started with none of it on: the pieces the plan put on are on him, with the straps it did and the rest left
   undone; a piece it could not put on is not on him. */
P.armingReckon=function(u     ,spec     ,helper     ){
 if(!on()||!u)return null;
 const list=listOf(this,u,spec),modern=[];
 for(const x of list)if(MOD[x.id]){const p=modernOff(this,u,x.id);if(p)modern.push(p);}
 const plan=S.armingPlan(this,u,spec,helper,{bare:true});
 if(period()){
  const mine=()=>u.harness&&u.harness.pieces||[];
  let made=null;
  for(const r of plan.pieces)for(const id of r.ids){if(MOD[id])continue;
   let p=mine().find((x     )=>x.id===id);
   if(!p){if(!made)made=this.harnessMake(u,{pieces:[...new Set(list.map((x     )=>defOfId(x.id)))]})||[];p=made.find((x     )=>x.id===id)||null;if(p)this.harnessAdd(u,p,null);}
   if(p)for(const s of p.straps)s.fastened=false;}
  for(const r of plan.pieces)for(const k of r.done){const s=r.d.straps[k];if(s.k>=0&&!MOD[s.pid])this.harnessFasten(u,s.pid,s.k,true);}
  for(const x of plan.skipped)for(const id of x.ids)if(!MOD[id])this.harnessRemove(u,id);
  if(this.harnessRefresh)this.harnessRefresh(u);
  /* a piece nothing he could tie holds on him (a pauldron whose arm strap is cut, its point out of his reach alone) is not
     on him: he leaves it off, as a piece that would not go on (it weighs nothing on him and covers nothing) */
  for(const p of mine().slice())if(p.worn==='fallen'){this.harnessRemove(u,p.id);plan.skipped.push({id:p.id,ids:[p.id],why:'nothing holds it on him'});}
 }
 for(const r of plan.pieces)for(const id of r.ids)if(MOD[id]){const p=modern.find(x=>x.id===id)||newModern(id,u.id);modernOn(this,u,p);}
 AM.stats.reckoned++;
 u.armingDone={T:plan.T,undone:plan.undone.length,skipped:plan.skipped.length,helper:plan.helper};
 return plan;
};

/* ---- today's kit: on and off as the battle's own armour record (body-armour.js u.armour) --------------------------- */
function modernOn(sim     ,u     ,p     ){
 const d=MOD[p.id],A=u.armour||(u.armour={});
 if(d.modern==='helmet'){A.helmet=p.rec||{limit:900,cover:.55};u.headgear='helmet';}
 /* (Carriers 7.179) the carrier goes back on with what was in it (body-armour.ts u.armour.carrier): a carrier taken off with
    no plates in it goes on with none */
 else if(d.modern==='carrier'){const r=p.rec||{};A.plate='carrier' in r?r.plate:r.plate||{limit:4200,front:.68,belly:.3,side:.45};if(r.soft)A.soft=r.soft;A.carrier='plate';}
 else if(d.modern==='vest'){A.soft=p.rec&&p.rec.soft||{limit:520,cover:.8};if(!A.carrier)A.carrier='softvest';}
 p.worn=true;
}
function modernOff(sim     ,u     ,id     ){
 const A=u.armour;if(!A)return null;
 const d=MOD[id],p     =newModern(id,u.id);
 if(d.modern==='helmet'){if(!A.helmet)return null;p.rec=A.helmet;A.helmet=null;if(u.headgear==='helmet')u.headgear='bare';}
 else if(d.modern==='carrier'){if(!A.plate&&A.carrier!=='plate')return null;p.rec={plate:A.plate||null,soft:A.soft||null,carrier:'plate'};A.plate=null;A.soft=null;A.carrier=false;}
 else if(d.modern==='vest'){if(!A.soft||A.carrier==='plate')return null;p.rec={soft:A.soft};A.soft=null;if(A.carrier==='softvest')A.carrier=false;}
 if(!A.plate&&!A.soft&&!A.helmet&&!A.carrier)u.armour=null;
 return p;
}

/* ---- things on the ground: a piece of harness is harness.js's ground record (kit.js's list, kept against its prune);
   today's kit an item of kit.js's list marked the same ------------------------------------------------------------- */
function lay(sim     ,u     ,p     ,at      ,from      ){
 const L=sim.groundItems||(sim.groundItems=[]),k=L.length,a=(u.angle||0)+Math.PI*.75+(k%5)*.35,r=.45+.1*(k%3);
 const x=at?at.x+Math.cos(k*2.4)*.25:u.x+Math.cos(a)*r,y=at?at.y+Math.sin(k*2.4)*.25:u.y+Math.sin(a)*r,ang=(u.angle||0)+((k%7)-3)*.4;
 /* (whose it is: the man it came off first) */
 if(p.from==null)p.from=from!=null?from:u.id;
 const ext={weaponId:null,n:1,size:1,state:'lying',claim:null,claimUntil:0};
 if(!MOD[p.id]&&sim.harnessToGround)return sim.harnessToGround(p,x,y,ang,p.from,'arming',ext);
 const it     =Object.assign({kind:'harness',piece:p,x,y,angle:ang,from:p.from,why:'arming',keep:true,taken:false},ext);
 it.id=sim._giN=(sim._giN||0)+1;it.t=sim.time;it.z=sim.heightAt?sim.heightAt(x,y)||0:0;
 L.push(it);return it;
}
function lift(sim     ,it     ){
 if(!it||it.taken)return false;
 if(it.piece&&!MOD[it.piece.id]&&sim.harnessTakeUp)return sim.harnessTakeUp(it);
 const L=sim.groundItems,i=L?L.indexOf(it):-1;if(i<0)return false;L.splice(i,1);it.taken=true;return true;
}
const lying=(sim     ,it     )=>!!it&&!it.taken&&!!(sim.groundItems&&sim.groundItems.includes(it));

/* ---- the acts ------------------------------------------------------------------------------------------------------ */
/* hands.js's plans for these two acts are the plan's own steps (made here: hands.js knows nothing of a harness) */
const basePlan=P.handsPlan;
P.handsPlan=function(u     ,act     ,arg     ){
 if((act==='arm'||act==='unarm')&&arg&&arg.am)return acts()?arg.steps.map((s     )=>Object.assign({},s)):null;
 return basePlan.apply(this,arguments);
};
const baseKSE=P.kitStepEnd;
P.kitStepEnd=function(u     ,h     ,s     ){
 if(s&&s.am&&h&&h.armRec){if(!h.cancel)effect(this,u,h,s);return;}
 return baseKSE?baseKSE.apply(this,arguments):undefined;
};
const list=(sim     )=>sim._arming||(sim._arming=[]);
const nameOf=(sim     ,u     )=>u&&(sim.ensurePerson?sim.ensurePerson(u).name:u.person&&u.person.name)||'A man';
const unit=(sim     ,id     )=>id==null?null:sim.unitById?sim.unitById(id):sim.units[id];
/* what each step's end does to the pieces: placed (all of the act's pieces on him at once), a strap fastened (harness.js's,
   by its own index; a tie keeps nothing), undone, the body rolled, the pieces off him, laid on the ground */
function effect(sim     ,u     ,h     ,s     ){
 const R=h.armRec,cur=R.cur,a=s.am;if(!cur)return;
 const W=unit(sim,R.w);
 if(R.kind==='arm'){
  /* (only what he took up is put on him: a piece another man took up first is that man's, and the act is over) */
  if(a.fx==='place'&&!cur.placed){cur.placed=true;cur.pieces=cur.items.filter((it     )=>lift(sim,it)).map((it     )=>it.piece);
   if(!cur.pieces.length){cur.gone=true;for(const x of [W,unit(sim,R.h)])if(x&&x.hands&&x.hands.armRec===R)cut(sim,x);return;}
   if(W)for(const p of cur.pieces)wear(sim,W,p,R.as);AM.stats.pieces++;}
  else if(a.fx==='fasten'&&cur.placed&&W){const st=cur.d.straps[a.k];if(st&&st.k>=0&&!MOD[st.pid])sim.harnessFasten(W,st.pid,st.k,true);cur.done++;AM.stats.fastened++;}
  return;
 }
 const B=unit(sim,R.from);if(!B)return;
 if(a.fx==='undo'){const st=cur.d&&cur.d.straps[a.k];if(st&&st.k>=0&&!MOD[st.pid])sim.harnessFasten(B,st.pid,st.k,false);AM.stats.undone++;}
 else if(a.fx==='roll')R.up=R.up==='f'?'b':'f';
 else if(a.fx==='off'&&!cur.pieces)cur.pieces=cur.ids.map((id     )=>takeOff(sim,B,id)).filter(Boolean);
 /* (laid down, still his: he has claimed it, and puts it on when he has the rest off: P.handToHand's onEnd) */
 else if(a.fx==='lay'&&cur.pieces){for(const p of cur.pieces){const it=lay(sim,u,p,null,B.id);if(it&&B!==u){it.claim=u.id;it.claimUntil=sim.time+AM.claim;}R.laid.push(it);}cur.pieces=null;AM.stats.taken++;}
}
/* an act stopped from outside (one of them on him): what is left of it ends now and does nothing */
function cut(sim     ,u     ){
 const h=u&&u.hands;if(!h||!h.armRec)return;
 h.cancel=true;const t=sim.time;
 for(let i=h.i;i<h.steps.length;i++){h.steps[i].t0=Math.min(h.steps[i].t0,t);h.steps[i].t1=t;}
 h.T1=t;u.switchUntil=Math.min(u.switchUntil||0,t);
}
function busyFight(sim     ,u     ,until     ){const f=sim.meleeFight?sim.meleeFight(u):null;if(f)f.busyUntil=Math.max(f.busyUntil||0,until);}
function freeFight(sim     ,u     ,after     ){const f=sim.meleeFight?sim.meleeFight(u):null;if(f)f.busyUntil=Math.min(f.busyUntil||0,sim.time+after);}
/* the next act of a record: the wearer's act and his helper's begun at the same instant */
function startNext(sim     ,R     ){
 const W=unit(sim,R.w),H0=unit(sim,R.h),H=H0&&H0.alive&&!H0.incapacitated?H0:null;
 if(!W||!W.alive||W.incapacitated){R.state='stopped';return;}
 if(W.hands||H&&H.hands)return;
 while(R.i<R.queue.length){
  const q=R.queue[R.i],last=R.i===R.queue.length-1;
  if(R.kind==='arm'){
   /* what of the act is still lying where it was (a man may have taken a piece of it meanwhile) */
   const its=q.items.filter((it     )=>lying(sim,it)),onIds=onIdsOf(W);
   const U     =its.length?unitsOf(its.map((it     )=>({id:it.piece.id,p:it.piece,item:it})))[0]:null,d=U?U.d:null;
   if(!d||!canGoOn(d,onIds)){R.skipped.push({id:q.id,ids:q.ids,why:!d?'it was gone':q.ids.some((id     )=>onIds.has(id))?'already on':'it goes under what is on him now'});AM.stats.skipped++;R.i++;continue;}
   const mod=!!MOD[d.id],c={W:handsOf(sim,W,mod),H:H?handsOf(sim,H,mod):null,st:stateOf(onIds),wid:W.id};
   const r=armPiece(c,d);
   if(R.weapon&&R.weapon.ground&&R.i===R.first)r.w.unshift(step('ground',AM.weapon.ground,{body:true}));
   if(R.weapon&&R.weapon.take&&last)r.w.push(step('take up',AM.weapon.take,{body:true}));
   if(!(sim.handsStart(W,'arm',{am:true,steps:r.w})>0)){R.state='stopped';return;}
   R.cur={id:q.id,d,pieces:its.map((it     )=>it.piece),items:its,placed:false,done:0,r,hW:W.hands,hH:null};
   W.hands.armRec=R;W.intent='Arming: his '+d.label;W.path=[];busyFight(sim,W,W.hands.T1);
   if(c.H&&r.h.length&&sim.handsStart(H,'arm',{am:true,steps:r.h})>0){
    H.hands.armRec=R;R.cur.hH=H.hands;H.intent='Arming '+nameOf(sim,W)+': his '+d.label;H.path=[];busyFight(sim,H,H.hands.T1);}
   AM.stats.acts++;
   return;
  }
  const B=unit(sim,R.from);if(!B||B!==W&&gone(B)){R.state='stopped';return;}
  const pl=S.armingStripPlan(sim,W,B,q.ids,{up:R.up}),pp=pl.pieces.find((x     )=>x.id===q.id)||pl.pieces.find((x     )=>x.ids.some((id     )=>q.ids.includes(id)));
  if(!pp){R.i++;continue;}
  const s=pp.s.slice();
  if(pl.lying){s.unshift(hands(step('kneel',HM.kit.kneel,{body:true}),null,null,0,1));s.push(hands(step('rise',HM.kit.rise,{body:true}),null,null,1,0));}
  if(R.weapon&&R.weapon.ground&&R.i===R.first)s.unshift(step('ground',AM.weapon.ground,{body:true}));
  if(!(sim.handsStart(W,'unarm',{am:true,steps:s})>0)){R.state='stopped';return;}
  R.cur={id:pp.id,ids:pp.ids,d:pp.d,pieces:null,hW:W.hands,hH:null};
  W.hands.armRec=R;W.intent=B===W?'Taking off his '+pp.d.label:'Taking the '+pp.d.label+' off '+nameOf(sim,B);W.path=[];busyFight(sim,W,W.hands.T1);
  AM.stats.acts++;
  return;
 }
 R.state='done';
}
/* an act ended, or stopped: what was not done stays as it is */
function settle(sim     ,R     ){
 const cur=R.cur,W=unit(sim,R.w),ok=cur.hW.i>=cur.hW.steps.length&&!cur.hW.cancel;
 R.cur=null;
 if(R.kind==='arm'){
  /* what he went to put on was taken up by another man first: that act is gone, and he goes on to the next */
  if(cur.gone){const q=R.queue[R.i];R.skipped.push({id:cur.id,ids:q?q.ids:[cur.id],why:'another man took it up first'});AM.stats.skipped++;R.i++;
   const H=unit(sim,R.h);if(H&&H.hands&&H.hands===cur.hH)cut(sim,H);return;}
  if(ok){
   for(const x of cur.r.undone){const s=cur.d.straps[x.k];R.left.push({id:s.pid,k:s.k,kind:s.kind,why:x.why});}
   /* a strap his helper was to do and did not (he was stopped) is left undone too */
   if(cur.done<cur.r.done.length)for(const k of cur.r.done){const s=cur.d.straps[k];if(s.k<0||MOD[s.pid])continue;const p=cur.pieces.find((x     )=>x.id===s.pid);
    if(p&&p.straps[s.k]&&!p.straps[s.k].fastened)R.left.push({id:s.pid,k:s.k,kind:s.kind,why:'his helper was stopped'});}
   /* a piece of it that nothing he tied holds on him (a strap of it cut, the rest out of his reach) slides off him again */
   if(W&&W.harness&&W.harness.pieces)for(const p of cur.pieces||[])if(!MOD[p.id]&&p.worn==='fallen'&&W.harness&&W.harness.pieces.includes(p)){
    const q=sim.harnessRemove(W,p.id);if(q)lay(sim,W,q);R.skipped.push({id:p.id,ids:[p.id],why:'nothing holds it on him'});}
   R.i++;return;
  }
  /* stopped: an act in place and held by no strap yet falls; one not yet in place lies where it was, or at his feet */
  AM.stats.caught++;R.state='stopped';
  if(W&&cur.placed&&!cur.done){for(const p of cur.pieces){if(MOD[p.id])continue;const q=sim.harnessRemove(W,p.id);if(q)lay(sim,W,q);}}
  else if(W&&!cur.placed)for(const it of cur.items)if(!lying(sim,it)&&!it.taken)lay(sim,W,it.piece);   // (not one another man has on)
  const H=unit(sim,R.h);if(H&&H.hands&&H.hands===cur.hH)cut(sim,H);
  if(W)freeFight(sim,W,R.weapon&&R.weapon.ground?AM.weapon.take:0);
  return;
 }
 if(ok){AM.stats.strips++;R.i++;return;}
 AM.stats.caught++;R.state='stopped';
 if(cur.pieces&&W){for(const p of cur.pieces)R.laid.push(lay(sim,W,p));cur.pieces=null;}
 if(W)freeFight(sim,W,R.weapon&&R.weapon.ground?AM.weapon.take:0);
}
/* every step: each record's acts ended or stopped, and its next act begun when the hands are free */
function drive(sim     ){
 const L=list(sim);let w=0;
 for(let r=0;r<L.length;r++){
  const R=L[r],W=unit(sim,R.w);
  if((!W||!W.alive)&&R.state==='go')R.state='stopped';
  if(R.cur){
   const h=R.cur.hW,hh=R.cur.hH,Hu=unit(sim,R.h);
   const wEnded=!W||W.hands!==h,hEnded=!hh||!Hu||Hu.hands!==hh;
   if(wEnded&&(hEnded||!(h.i>=h.steps.length)||h.cancel))settle(sim,R);
  }
  if(!R.cur&&R.state==='go')startNext(sim,R);
  /* knelt at a body or held still to be armed, his legs are the act's (F1's act-legs field 'stop' is on every step; until
     the trees meet, his path is held here) */
  if(R.cur){if(W&&W.path&&W.path.length)W.path.length=0;const Hu=R.cur.hH&&unit(sim,R.h);if(Hu&&Hu.path&&Hu.path.length)Hu.path.length=0;}
  if(R.cur||R.state==='go'){L[w++]=R;continue;}
  /* over */
  if(W&&W.arming===R)W.arming=null;
  const Hu=unit(sim,R.h);if(Hu&&Hu.arming===R)Hu.arming=null;
  if(R.onEnd)R.onEnd(sim,R);
 }
 L.length=w;
}
function begin(sim     ,R     ){
 const W=unit(sim,R.w);if(!W||W.arming)return null;
 W.arming=R;
 const H=unit(sim,R.h);if(H&&!H.arming)H.arming=R;
 list(sim).push(R);startNext(sim,R);
 return R;
}
/* his own set laid out at his feet (whatever of it is on him now stays on): harness.js's pieces made to his measure */
function layOut(sim     ,u     ,spec     ){
 const L=listOf(sim,u,spec),have=onIdsOf(u),out=[];
 const per=L.filter((x     )=>!MOD[x.id]&&!have.has(x.id)),mods=L.filter((x     )=>MOD[x.id]&&!have.has(x.id));
 if(per.length&&period()){const made=sim.harnessMake(u,{pieces:[...new Set(per.map((x     )=>defOfId(x.id)))]})||[];
  for(const x of per){const p=made.find((q     )=>q.id===x.id);if(p)out.push(lay(sim,u,p,null,u.id));}}
 for(const x of mods)out.push(lay(sim,u,newModern(x.id,u.id),null,u.id));
 return out;
}
/* Played as acts: the pieces put on act by act (things lying, or his own set laid out at his feet first), his helper
   with him if he has one. */
P.armingStart=function(u     ,spec     ,helper     ,opts     ){
 if(!acts()||!u||!u.alive||u.incapacitated||u.arming)return null;
 opts=opts||{};
 /* (not a piece another man has claimed and is going for, or laid down himself to put on: choose()'s claims) */
 const t=this.time,free=(it     )=>it.claim==null||it.claim===u.id||t>=(it.claimUntil||0);
 let items=spec&&spec.items?spec.items.filter((it     )=>lying(this,it)&&free(it)&&usable(it.piece)&&(MOD[it.piece.id]||period())):null;
 if(!items)items=layOut(this,u,spec);
 if(!items.length)return null;
 const plan=S.armingPlan(this,u,{items},helper);
 const queue=[];
 for(const U of plan.units){const its=U.ids.map((id     )=>items.find((x     )=>x.piece.id===id)).filter(Boolean);if(!its.length)continue;
  for(const it of its){it.claim=u.id;it.claimUntil=this.time+AM.claim+plan.T;}queue.push({id:U.id,ids:U.ids,items:its});}
 if(!queue.length)return null;
 const R={kind:'arm',w:u.id,h:helper&&helper.id!=null?helper.id:null,queue,i:0,first:0,left:[],skipped:[],laid:[],t0:this.time,eta:this.time+plan.T,
  state:'go',weapon:opts.weapon||null,why:opts.why||null,cur:null,onEnd:opts.onEnd||null,up:'f',as:opts.as||null};
 return begin(this,R)?plan:null;
};
/* a body that is no longer there: a mate who turned or got up again walks about as one of the dead (infection.js: the man
   is taken off the field and one of them raised where he stood), and what he wore went with him */
const gone=(b     )=>!!(b&&(b.editorRemoved||b.risen||b.turned));
P.armingStrip=function(u     ,body     ,ids     ,opts     ){
 if(!acts()||!u||!body||u.arming||body!==u&&gone(body))return null;
 opts=opts||{};
 const plan=S.armingStripPlan(this,u,body,ids);
 if(!plan.pieces.length)return null;
 const R={kind:'strip',w:u.id,h:null,from:body.id,queue:plan.pieces.map((p     )=>({id:p.id,ids:p.ids})),i:0,first:0,left:[],skipped:[],laid:[],t0:this.time,eta:this.time+plan.T,
  state:'go',weapon:opts.weapon||null,why:opts.why||null,cur:null,onEnd:opts.onEnd||null,up:'f'};
 return begin(this,R)?plan:null;
};
P.armingProgress=function(u     ){
 const R=u&&u.arming;if(!R||!R.queue)return null;
 const cur=R.cur,id=cur?cur.id:null;
 return{kind:R.kind,piece:id,label:cur&&cur.d?cur.d.label:id?labelOf(id):null,i:R.i,n:R.queue.length,eta:Math.max(0,R.eta-this.time),undone:R.left.length,helping:R.w!==u.id};
};
const baseStep=P.step;
P.step=function(dt     ){
 if(on()&&!this.result){
  if(!this._amInit&&this.duelYard)init(this);
  if(this._arming&&this._arming.length)drive(this);
  if(this._amHold)holdRelease(this);
  if(this._amYard&&this.units.length!==this._amYard.n)lateMen(this);
 }
 return baseStep.apply(this,arguments);
};

/* ---- the Household: armed before its trials ---------------------------------------------------------------------- */
/* Who arms whom (EST): a man of the household by the best of those not fighting (a squire for choice); his opponent by a
   man of his own from the fourth rung up (a farm lad, a watchman or a brawler arms himself); a side of several in pairs,
   each by the man beside him. T.arming 'watch' arms the lists in view, 'none' not at all. household.js calls
   S.householdBeforeFight before every fight it sets up: a trial is armed here; a sparring week is as it was. */
const baseBefore=S.householdBeforeFight;
if(baseBefore)S.householdBeforeFight=function(H     ,ctx     ){
 const st=baseBefore.apply(this,arguments);
 const T=ctx&&ctx.trial;
 if(!on()||!ctx||ctx.kind!=='trial'||!st||!st.duelYard||!T||T.arming==='none')return st;
 const ids=new Set(T.men||[]),others=H.men.filter((m     )=>!ids.has(m.id)&&m.state!=='dead'&&m.state!=='hurt');
 const best=others.slice().sort((a     ,b     )=>(b.cqc.harness||0)-(a.cqc.harness||0)||(a.id<b.id?-1:1))[0]||null;
 const rung=clamp(T.rung|0||3,1,10),multi=T.kind==='melee'||T.kind==='gap';
 const mine=best?{lore:+(best.cqc.harness||0),name:best.name}:null,foe=rung>=4?{lore:clamp(.25+.06*rung,0,.9),name:null}:null;
 const AR=st.duelYard.arming={mode:T.arming==='watch'&&!multi?'watch':'reckon',a:mine,b:foe,pairs:multi};
 if(AR.mode==='watch'){
  /* the squires come into the lists to arm them, and go out again */
  const sq=(h     )=>({side:'army',body:'average',skill:{strikes:.2,grappling:.2,edged:.2,stick:.2,bayonet:.1,reading:.3,harness:h.lore},nerve:'steady',weapon:'fist',harness:'jack',armingHelper:true});
  if(mine)st.duelYard.a=[].concat(st.duelYard.a,[sq(mine)]       );
  if(foe)st.duelYard.b=[].concat(st.duelYard.b,[sq(foe)]       );
  st.duelYardCap=Math.max(st.duelYardCap||8,st.duelYard.a.length,st.duelYard.b.length);
 }
 return st;
};
/* the yard's men, each beside the fighter the settings made him from */
function sidesOf(sim     ){
 const Y=sim.duelYard,FA=[].concat(Y.a||[]),FB=[].concat(Y.b||[]),A=sim.units.filter((u     )=>u.team===0),B=sim.units.filter((u     )=>u.team===1);
 return[A.map((u     ,k     )=>({u,f:FA[Math.min(k,FA.length-1)]||{}})),B.map((u     ,k     )=>({u,f:FB[Math.min(k,FB.length-1)]||{}}))];
}
/* a man's harness laid out at his feet, every strap undone: what he keeps on (his padding, if keep says) stays */
function strip(sim     ,u     ,at     ,keep     ){
 const items       =[],H=u.harness;if(!H||!H.pieces)return items;
 for(const p of H.pieces.slice()){if(keep&&keep(p))continue;const q=sim.harnessRemove(u,p.id);if(q){for(const s of q.straps)s.fastened=false;items.push(lay(sim,u,q,at,u.id));}}
 return items;
}
function init(sim     ){
 sim._amInit=true;
 if(!period())return;
 if(sim.hold&&sim.hold.spec&&sim.hold.spec.roused)return rouse(sim);
 const AR=sim.duelYard.arming;
 if(!AR||!sim.household)return;
 sim._amYard={AR,n:sim.units.length};
 const [A,B]=sidesOf(sim);
 if(AR.mode==='watch'&&acts()){
  /* each man stripped to his shirt, his harness laid at his feet, his squire beside him; the bout waits */
  const Hd     =sim._amHold={t0:sim.time,limit:sim.operationLimit,men:[],helpers:[]};
  sim.operationLimit=Infinity;     // the yard's clock starts when the marshal lets them go
  for(const [L,t] of [[A,0],[B,1]]){
   const helpers=L.filter((x     )=>x.f.armingHelper).map((x     )=>x.u),men=L.filter((x     )=>!x.f.armingHelper&&x.u.harness&&x.u.harness.pieces).map((x     )=>x.u);
   const who=AR[t?'b':'a'];
   for(const hp of helpers){Hd.helpers.push(hp);hp.noFirearm=true;const p=sim.ensurePerson?sim.ensurePerson(hp):hp.person;if(p&&who&&who.name)p.name=who.name;}
   men.forEach((u     ,k     )=>{
    const hp=helpers[k]||null,as=S.harnessIdOf?S.harnessIdOf(u):null;
    const items=strip(sim,u,null,null);
    if(hp){hp.x=u.x+(t?-.7:.7);hp.y=u.y+.4;hp.angle=Math.atan2(u.y-hp.y,u.x-hp.x);hp.path=[];}
    Hd.men.push(u);
    sim.armingStart(u,{items},hp,{why:'the lists',as});
    sim.log('THE ARMING',nameOf(sim,u)+(hp?' is armed by '+nameOf(sim,hp)+' at his end of the lists.':' arms himself at his end of the lists.'));
   });
  }
  return;
 }
 for(const [L,side] of [[A,'a'],[B,'b']])reckonSide(sim,L.filter((x     )=>x.u.harness&&x.u.harness.pieces&&!x.f.armingHelper).map((x     )=>x.u),AR,side);
}
function reckonSide(sim     ,men     ,AR     ,side     ){
 men.forEach((u     ,k     )=>{
  if(u.armingDone)return;
  let h=AR[side];
  if(AR.pairs&&men.length>1){const m=men[k^1]||men[k-1];if(m){const x=handsOf(sim,m,false);h={lore:x.lore,name:x.name};}}
  const plan=sim.armingReckon(u,{ids:u.harness.pieces.map((p     )=>p.id)},h);if(!plan)return;
  const left=plan.undone.length+plan.skipped.length;
  sim.log('THE ARMING',nameOf(sim,u)+(h?' is armed by '+(h.name||'his man'):' arms himself')+' in '+mmss(plan.T)+'.'+(left?' Left undone: '+leftText(plan)+'.':' Every point tied.'));
 });
}
/* the gauntlet's next man comes in armed as his arming left him */
function lateMen(sim     ){
 const Y=sim._amYard;Y.n=sim.units.length;
 const late=sim.units.filter((u     )=>u.team===1&&u.harness&&u.harness.pieces&&!u.armingDone&&u.kept);
 if(late.length)reckonSide(sim,late,Y.AR,'b');
}
const mmss=(T     )=>{const m=Math.floor(T/60),s=Math.round(T-60*m);return(m?m+' min ':'')+s+' s';};
function leftText(plan     ){
 const L=[];
 for(const x of plan.undone)L.push('a '+(x.kind==='point'?'point':x.kind)+' of his '+labelOf(x.id)+' ('+x.why+')');
 for(const x of plan.skipped)L.push('his '+labelOf(x.id)+' ('+x.why+')');
 return L.slice(0,4).join('; ')+(L.length>4?'; and '+(L.length-4)+' more':'');
}
/* while they arm, nobody fights; when the last is armed the squires walk out and the marshal lets them go */
const baseThink=P.thinkUnit;
P.thinkUnit=function(u     ){
 if(this._amHold&&on()&&u&&!u.zombie){if(!u.hands){u.path=[];u.intent=u.arming?'Waiting on his squire':'Waiting for the marshal';}return;}
 return baseThink.apply(this,arguments);
};
function holdRelease(sim     ){
 const Hd=sim._amHold;
 if(Hd.men.some((u     )=>u.arming&&u.alive))return;
 for(const h of Hd.helpers)if(h.hands)return;
 for(const h of Hd.helpers){h.alive=false;h.withdrawnOff=true;h.editorRemoved=true;h.path=[];}
 sim.operationLimit=(Hd.limit||240)+(sim.time-Hd.t0);
 sim._amHold=null;
 if(sim.rebuildSpatial)sim.rebuildSpatial();
 sim.log('THE ARMING','Armed after '+mmss(sim.time-Hd.t0)+'. The squires go out of the lists. Laissez aller!');
}

/* ---- the Hold: the band arms itself when nothing is close --------------------------------------------------------- */
const baseHoldSettings=S.holdSettings;
if(baseHoldSettings)S.holdSettings=function(spec     ){const st=baseHoldSettings.apply(this,arguments);if(on()&&spec&&spec.roused&&st&&st.hold)st.hold.roused=true;return st;};
/* roused: everything but what he slept in (his padding, and the mail sewn to it) laid at his feet, a pace behind him */
function rouse(sim     ){
 const slept=(p     )=>{const h=HP[p.def],a=ARM[p.def];return!!h&&(h.layer==='cloth'||!!(a&&a.with&&HP[a.with]&&HP[a.with].layer==='cloth'));};
 for(const u of sim.units){
  if(u.team!==0||!u.harness||!u.harness.pieces||u.zombie)continue;
  strip(sim,u,{x:u.x-Math.cos(u.angle||0)*.6,y:u.y-Math.sin(u.angle||0)*.6},slept);
 }
 sim.log('THE HOLD','Roused in the night: they are in their padding, their harness at their feet.');
}
/* where the dead bite (infection.js IN.arm and IN.head; the regions' shares EST) and what each cover lets through */
const EXPO     =[['hand',.45*.5],['forearm',.45*.3],['upper',.45*.2],['face',.25*.5],['neck',.25*.5],['trunk',.15],['leg',.15]];
const FINE     ={upper:'humerus',leg:'tibia'},SIDED     ={hand:1,forearm:1,upper:1,leg:1};
function skinOf(c     ){const IN=S.infectionModel,v=IN&&IN.skin&&IN.skin[c];return v==null?.9:v;}
/* the bites the pieces would turn aside, in all: his cover now against his cover with them on (harness.js's, as anyone
   looking sees it: S.harnessCoverWith); a piece on one arm or leg turns aside the bites on that side */
function gainOf(sim     ,u     ,ps     ){
 if(!S.harnessCoverWith)return 0;
 let g=0;
 for(const [cp,w] of EXPO){const part=FINE[cp]||cp;
  for(const side of SIDED[cp]?['L','R']:[null]){
   const now=S.harnessCoverWith(u,part,null,side),withIt=S.harnessCoverWith(u,part,ps,side);
   g+=w*(side?.5:1)*Math.max(0,skinOf(now)-skinOf(withIt));}}
 return g;
}
/* how long before the nearest of them is on him: the ones up and near, at their kind's pace; with none in the field, the
   next wave as he reckons it (the trained, from the waves they have seen; the untrained do not reckon it) */
function contactIn(sim     ,u     ,reachM     ,read     ){
 let best=Infinity;
 for(const v of sim.units){if(v.team===u.team||!v.alive||v.incapacitated)continue;
  const d=Math.hypot(v.x-u.x,v.y-u.y);if(d>40)continue;
  const ty=v.zombie&&S.zombieTypes&&S.zombieTypes[v.zombie],c=(v.zombie?ty&&ty.speed||.85:1)*HM.walk;
  best=Math.min(best,Math.max(0,d-reachM)/Math.max(.2,c));}
 if(best<Infinity)return best;
 const H=sim.hold;if(!H||read<.4)return Infinity;
 const W=H.waveAt||[0],last=W[W.length-1];let gap=AM.firstGap;
 for(let i=1;i<W.length;i++)gap=Math.min(gap,W[i]-W[i-1]);
 const g=H.G&&H.G.gates?H.G.gates.reduce((m     ,q     )=>Math.min(m,Math.hypot(q.x-u.x,q.y-u.y)),Infinity):10;
 return Math.max(0,last+gap-sim.time)+g/HM.walk;
}
const baseH2H=P.handToHand;
if(baseH2H)P.handToHand=function(u     ){
 if(!acts()||!period()||!this.hold||!u||u.zombie||u.team!==0||!u.alive||u.incapacitated)return baseH2H.apply(this,arguments);
 const R=u.arming,t=this.time;
 if(!R&&t<(u._amAt||0))return baseH2H.apply(this,arguments);
 let nd=Infinity;for(const v of this.units){if(v.team===u.team||!v.alive||v.incapacitated)continue;const d=Math.hypot(v.x-u.x,v.y-u.y);if(d<nd)nd=d;}
 const skill=this.cqcSkillOf?this.cqcSkillOf(u):.5,reachM=.9;
 if(R){
  /* arming: he looks up from his straps when one of them is this close (the trained sooner) */
  if(nd<=reachM+AM.alarm[0]+(AM.alarm[1]-AM.alarm[0])*skill){
   AM.stats.alarms++;
   if(u.hands&&u.hands.armRec===R)cut(this,u);
   if(R.queue)R.state='stopped';u.arming=null;
   return baseH2H.apply(this,arguments);
  }
  if(R.kind==='walk'){
   const d=Math.hypot(R.to.x-u.x,R.to.y-u.y);
   if(t>R.until||R.items&&R.items.some((it     )=>!lying(this,it))){u.arming=null;return baseH2H.apply(this,arguments);}
   if(d>.8){u.path=[{x:R.to.x,y:R.to.y}];u.goal={x:R.to.x,y:R.to.y};u.slotPace='walk';u.intent=R.why;u.posture='stand';return true;}
   u.arming=null;u.path=[];R.go(this,u);return true;
  }
  u.path=[];return true;
 }
 u._amAt=t+AM.every;
 if(nd<AM.near)return baseH2H.apply(this,arguments);
 const p=this.ensurePerson?this.ensurePerson(u):u.person,lore=clamp(p&&p.cqc&&p.cqc.harness||0,0,1),read=clamp(p&&p.cqc&&p.cqc.reading||0,0,1);
 const Tc=contactIn(this,u,reachM,read),pick=choose(this,u,lore,Tc);
 if(!pick)return baseH2H.apply(this,arguments);
 AM.stats.lulls++;
 const w={weapon:u.meleeObj?{ground:true,take:true}:null};
 for(const it of pick.items||[]){it.claim=u.id;it.claimUntil=t+AM.claim;}
 for(const q of pick.pieces||[]){q.claim=u.id;q.claimUntil=t+AM.claim;}
 u.arming={kind:'walk',to:{x:pick.x,y:pick.y},until:t+pick.dist/HM.walk+5,items:pick.items||null,why:pick.why,go:(sim     ,m     )=>{
  if(pick.body){
   sim.armingStrip(m,pick.body,pick.ids,{weapon:w.weapon?{ground:true,take:false}:null,why:pick.why,onEnd:(s2     ,R3     )=>{
    const its=R3.laid.filter((x     )=>x&&x.piece&&pick.ids.includes(x.piece.id));
    if(its.length&&R3.state==='done'&&m.alive&&!m.incapacitated)s2.armingStart(m,{items:its},null,{weapon:w.weapon?{ground:false,take:true}:null,why:'Putting on a dead man\'s '+pick.d.label});
    else if(w.weapon)freeFight(s2,m,AM.weapon.take);}});
  }else sim.armingStart(m,{items:pick.items},null,{weapon:w.weapon,why:pick.why});
 }};
 this.log('THE HOLD',nameOf(this,u)+' goes for '+(pick.body?'the '+pick.d.label+' on '+nameOf(this,pick.body):'his '+pick.d.label)+
  ' ('+Math.round(pick.Tb)+' s as he reckons it'+(Tc<Infinity?'; the nearest of them '+Math.round(Tc)+' s off':'')+').');
 u.path=[{x:pick.x,y:pick.y}];u.goal={x:pick.x,y:pick.y};u.slotPace='walk';u.intent=pick.why;u.posture='stand';
 return true;
};
/* the best act a second within his reach that he reckons he can have on before they come: his own lying (a piece and what
   is riveted to it, lying together), one lying loose, one on a dead mate (not a living mate's pile) */
function choose(sim     ,u     ,lore     ,Tc     ){
 const onIds=onIdsOf(u),t=sim.time,cands=[];
 const free=(x     )=>x.claim==null||x.claim===u.id||t>=(x.claimUntil||0);
 const G=(sim.groundItems||[]).filter((it     )=>it.kind==='harness'&&it.piece&&!it.taken&&free(it)&&usable(it.piece)&&pdef(it.piece.id,it.piece));
 for(const it of G){
  const owner=it.from!=null&&it.from!==u.id?unit(sim,it.from):null;if(owner&&owner.alive&&!owner.incapacitated)continue;
  const d0=pdef(it.piece.id,it.piece),hid=headIdOf(d0);
  /* a piece riveted to another lying with it goes on with that one */
  if(hid&&G.some((x     )=>x.piece.id===hid&&x.from===it.from&&Math.hypot(x.x-it.x,x.y-it.y)<=AM.pile))continue;
  const its=[it].concat(G.filter((x     )=>x!==it&&x.from===it.from&&Math.hypot(x.x-it.x,x.y-it.y)<=AM.pile&&headIdOf(pdef(x.piece.id,x.piece))===it.piece.id));
  const U     =unitsOf(its.map(x=>({id:x.piece.id,p:x.piece,item:x})))[0];if(!U||!canGoOn(U.d,onIds))continue;
  const dd=Math.hypot(it.x-u.x,it.y-u.y);if(dd>AM.reach)continue;
  cands.push({id:U.id,d:U.d,items:its,pieces:its.map(x=>x.piece),x:it.x,y:it.y,dist:dd,why:it.from===u.id?'Arming between the waves':'Going for a piece lying loose'});
 }
 for(const b of sim.units){
  if(b===u||b.team!==u.team||b.alive||b.zombie||gone(b)||!b.harness||!b.harness.pieces)continue;
  const dd=Math.hypot(b.x-u.x,b.y-u.y);if(dd>AM.reach)continue;
  for(const U of unitsOf(b.harness.pieces.filter((p     )=>p.worn!=='fallen'&&usable(p)).map((p     )=>({id:p.id,p})))){
   if(!canGoOn(U.d,onIds)||U.members.some((x     )=>!free(x.p)))continue;
   cands.push({id:U.id,ids:U.ids,d:U.d,body:b,pieces:U.members.map((x     )=>x.p),x:b.x,y:b.y,dist:dd,why:'Going to a dead man for his '+U.d.label});}
 }
 let best=null;
 for(const c of cands){
  const g=gainOf(sim,u,c.pieces);if(!(g>0))continue;
  let T=c.dist/HM.walk+S.armingPlan(sim,u,{pieces:c.pieces},null).T+(u.meleeObj?AM.weapon.ground+AM.weapon.take:0);
  if(c.body){const sp=S.armingStripPlan(sim,u,c.body,c.ids);if(sp.pieces.length!==1)continue;T+=sp.T;}   // only what comes off by itself
  const Tb=T*(1-AM.optimism*(1-lore));
  if(Tb+AM.margin>Tc||g/Tb<AM.worth)continue;
  if(!best||g/Tb>best.v)best=Object.assign(c,{v:g/Tb,Tb,T,g});
 }
 return best;
}
})(typeof globalThis!=='undefined'?globalThis:this);
