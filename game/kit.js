/* GENERATED from src/kit.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Kit 6.7.3 — where everything a man carries is, what lies on the ground, and the decisions that send his hands to them.

   6.7.2 made a change of weapon and a magazine acts of the body (hands.js). Everything else a man carries still moved
   by bookkeeping: magazines crossed from one man's pouches to another's in the instant they stood close, a casualty's
   pouches emptied into a living man's in one step, a grenade left the hand the moment it was decided on, an engineer
   fought with a spade nobody had taken off his pack, a man whose rifle broke had no way to another. Here:

   - Where everything is (S.kitOf): one list per man, read from the fields the battle already keeps (his magazines, his
     grenades, his sidearm, his role) and from u.kit for the few things it never tracked (a knife, a spade, the first-aid
     kit, tourniquets, a gun he took up or let fall). Every item has a site on his body from hands.js's one table, which
     this file extends with the pouches, the sheath, the spade on the pack, the launcher across the back.
   - Things on the ground (S.groundItemsOf): a dead man's long gun lands beside him (his pouches stay on him), the empty
     magazine of an emergency change falls, a rifle let go in a fight lies where it fell, a broken one is put down when
     a man takes up another. They stay until somebody picks them up.
   - The acts (hands.js's steps): the grenade out and its pin pulled before grenades.js throws it; a casualty's magazines
     taken knelt, one by one; magazines handed across between two men standing close; a weapon picked up, and checked,
     faster when he knows it; the first-aid kit out before medical.js's care starts; a knife or spade drawn when he means
     to fight by hand and put back when he wants his rifle; the AT gunner's launcher on his back on the move and off it
     when he wants it.
   - The decisions are the battle's own, given time: ammunition.js's tree (the man beside him, a casualty, the bearer,
     the walk), now with a weapon lying near before the walk; a man with no usable gun goes for the nearest one he can
     see, weighing the walk against what he sees, and draws his knife if something is on him first.

   Off (S.kitModel.on false): every wrapper passes straight through and nothing is written: the battle is 6.7.2's.
   S.kitPoseModel is the drawing's only (S.handsPoseAt's item and stoop).

   Fixes 6.7.6 (S.handsFixSwitches, hands.js lists them), two of them here:
   - bayonetModel: a soldier who carries a bayonet, on a rifle with a lug, fixes it when he expects to fight by hand
     soon: on his leader's "FIX BAYONETS!" before an assault, a bombing party's rush or a room (a trained leader calls
     it in the last cover, an untrained one once it has started, a novice never); the infected closing faster than he
     can shoot them down, as far ahead as his training lets him read it; or nearly out of rounds with an enemy close.
     Fixed, it stays fixed, and it costs him: its mass at the muzzle puts the rifle's weight forward, so his arms hold a
     longer moment (his aimed spread, by posture) and swing a heavier rifle onto each new mark (his aim's time).
   - launcherKeepModel: the AT gunner keeps his launcher out while he believes armour is about (seen, heard or reported
     to his section), takes it off his back only for a shot he would fire, and slings it only when he expects to carry
     it there long enough to repay the two acts it costs. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const HM=S.handlingModel,W=S.weaponProfiles;
if(!HM||!P.handsStart)return;
/* (By hand 7.37.9) hands at something: a call on the radio is not, for these acts; the handset comes down when one
   starts (hands.js radioYield), and what he had still to say he says after */
const busy=(u     )=>!!(u&&u.hands&&u.hands.act!=='radio');
const KM     =S.kitModel={on:true,
 pouches:6,       // magazine pouches on a rifleman's chest rig (EST: a six-pouch rig; more magazines ride in the pack)
 tq:2,            // tourniquets a soldier carries: one on his vest, one in his kit (EST)
 look:30,         // m, the furthest a man goes for a weapon lying on the ground with nothing in sight (EST)
 lookSeen:12,     // ...with an enemy in sight (EST)
 lookFire:3,      // ...under fire (EST)
 every:2,         // s between one man's looks for a weapon
 worth:4,         // m of walking a magazine's worth of rounds is worth to a man who has none (EST)
 pass:1.5,        // m, close enough to hand magazines across; further, the taker walks over first
 lull:3,          // s since his last blow before a knife or spade goes back for his rifle (EST)
 tubeLull:30,     // s with nothing seen, on the move, before an AT gunner carries his launcher on his back
 near:8,          // m, an enemy this close to a man with no usable gun has him draw his knife
 maxItems:600,    // things on the ground kept; the oldest empty magazines go first
 stats:{T:{},pickups:0,pickWhy:{},pickBand:{},rearmed:0,strips:0,stripMags:0,passes:0,passMags:0,crates:0,
  dropped:{fall:0,mag:0,melee:0,discard:0,pass:0},thrown:0,throwFailed:0,live:0,inHand:{knife:0,spade:0},tubes:0,aids:0}};
S.kitPoseModel=S.kitPoseModel||{on:true};
/* Fixes 6.7.6: the bayonet (EST throughout unless said). */
const BY     =S.bayonetModel={on:true,
 /* the rifles a bayonet goes on (a lug under the muzzle, as issued), with their loaded mass (kg) and length butt to muzzle
    (m), as recalled; the centre of the rifle's mass about .45 of its length forward of the butt */
 gun:{m4a1:[3.4,.84],ak74:[3.6,.94],ak103:[3.9,.94],akm:[3.9,.88],g3:[5,1.02],m14:[5.1,1.12],garand:[4.8,1.1],kar98:[4.2,1.11],svd:[4.6,1.22]},
 com:.45,
 kg:.45,beyond:.09,   // the bayonet (melee-arms.js's M9 figure, 0.45 kg), its centre half its 0.18 m blade past the muzzle
 /* the share of a man's aimed spread that is his arms holding the rifle up, which the longer moment adds to (prone, the
    ground holds it) */
 hold:{stand:.5,crouch:.3,prone:.05},
 near:40,             // m: the infected closing that he weighs ("a few tens of metres")
 killShots:2,         // rounds he expects one of them to take him (a head shot, often a second)
 foresight:[4,16],    // s ahead he reads that race: 4 + 16 × his training
 drill:.15,           // training below which a man does not know the drill (no fix on a call, no sense of its time)
 lead:.35,            // a leader's training from which he calls it in the last cover; below, once it has started
 callLag:[.3,2.5],    // s from the call to his hands moving: .3 + 2.5 × (1 − training)
 low:2,lowNear:25,    // fewer than two kills' worth of rounds left, an enemy within 25 m
 recall:120,          // s before a leader calls it again (for men who came up since)
 every:1};            // s between a man's looks
/* Fixes 6.7.6: the launcher on his back or in his hands, on what he believes (EST). */
const LK=S.launcherKeepModel={on:true,
 armour:[60,120],     // s he believes armour is about after the last sight, sound or report of it: 60 + 120 × training
 report:45,           // s a report of armour in his section's picture is fresh (ai-picture.js's own window)
 repay:8,             // the stowed time he expects (as long again as he has gone without needing it) over the two acts' time
 every:2};            // s between his looks at his section's picture
{const L=S.handsFixSwitches||(S.handsFixSwitches=[]);for(const n of ['bayonetModel','launcherKeepModel'])if(!L.includes(n))L.push(n);}
S.kitSwitches=['kitModel','kitPoseModel'];
{const L=S.livingSwitches||(S.livingSwitches=[]);for(const n of S.kitSwitches)if(!L.includes(n))L.push(n);}
const on=()=>KM.on===true&&HM.on===true;
P.kitOn=function(){return on();};
/* The Horde 7.0.5 (from play): A GRENADE WITH ITS PIN OUT IS NEVER JUST GONE. When the release found no throw — the man
   killed or put down at the moment his arm came over, or three turns and still no arc to where he meant it — the act
   ended with the grenade out of his hands and nowhere: armed, and never going off. Seen in play: a man killed as he
   threw, and his grenade never went off. Now a man who is dead or down lets it fall live at his feet, as any other act
   cut short does (kitAbort); one who is up and cannot throw it puts the pin back and it goes back in its pouch.
   S.liveDropModel.on is the switch (in S.livingSwitches): off, as before. */
const LD=S.liveDropModel||(S.liveDropModel={on:true,stats:{dropped:0,pinBack:0}});
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('liveDropModel'))L.push('liveDropModel');}

/* ---- the sites: [joint, forward, left, up] m on the standard man standing, as hands.js's table ----------------------- */
const NEW     ={
 /* (By hand 7.37.9) numbered from his right: the battle takes the last-numbered magazine first (u.magazines[k] in pouch
    k), so the first ones come from his support hand's side, as a right-handed rifleman's rig is filled and emptied, and
    his left hand does not reach across his chest for the first of them */
 magPouch0:['chest',.2,-.13,-.24],magPouch1:['chest',.21,-.08,-.24],magPouch2:['chest',.21,-.03,-.24],
 magPouch3:['chest',.21,.02,-.24],magPouch4:['chest',.21,.07,-.24],magPouch5:['chest',.2,.12,-.24],
 grenadeL:['chest',.12,.2,-.2],grenadeR:['chest',.12,-.2,-.2],
 sheath:['chest',.16,.12,-.02],      // left chest, handle down
 etool:['hipR',-.18,0,.05],          // on the pack, behind the right hip
 ifak:['pelvis',-.1,.15,0],          // belt, left rear
 tq:['chest',.14,.12,.12],           // the left shoulder strap
 radio:['chest',-.22,0,-.05],handset:['chest',.1,.15,.14],
 canteen:['pelvis',-.1,-.15,0],      // belt, right rear
 tubeBack:['chest',-.2,0,0],
 scabbard:['pelvis',.02,.16,-.05],daggerHip:['hipR',.04,-.07,.02],
 pack:['chest',-.24,0,-.22],         // things carried in or on the pack (charges)
 muzzle:['chest',.55,.05,-.35],      // a rifle's muzzle held out low for a bayonet
 low:['chest',.45,0,-.6],            // a reach to the ground, or into a man lying beside him, knelt
 reachOut:['chest',.5,0,-.12],       // a hand held out to a man beside him
 /* (Using it 7.233) the dump pouch on the belt at his support-side hip; the flares' pouch at the front of his belt on his
    firing side (the standard man's: outfit.ts puts them on each man's own belt) */
 dump:['pelvis',-.01,.19,.03],flareBelt:['pelvis',.12,-.145,.03]};
for(const k in NEW){HM.sites[k]=NEW[k];const s=NEW[k],j=HM.joint0[s[0]];S.handsSites[k]=[j[0]+s[1],j[1]+s[2],j[2]+s[3]];}

/* ---- who carries what ---------------------------------------------------------------------------------------------- */
const isPistolW=(weapon     ,id     )=>weapon==='PISTOL'||!!(W[id]&&W[id].pistol);
const isTubeW=(weapon     ,id     )=>weapon==='AT'||!!(W[id]&&W[id].magazine===1&&W[id].reload>=4);
const ROLES     ={RIFLE:1,MG:1,MARKSMAN:1,AT:1,SCOUT:1,MEDIC:1,ENGINEER:1,SUPPLY:1,GRENADIER:1,BREACHER:1,SNIPER:1,ANTIMAT:1};
const roleOf=(u     )=>u.activeSlot==='secondary'&&u.primaryWeapon?u.primaryWeapon.weapon:u.weapon;
/* (No clipping 7.155) HIS PACK, the battle's: whether a man wears one, how thick it is and how far it stands out behind
   his back, which a seat with a back has to make room for (aboard.ts) and the drawing draws (gl-world.ts drawKit). A
   rifleman's assault pack 0.25 m through, a gunner's or an engineer's 0.28, a medic's or a supplier's 0.32 (EST), its
   middle KM.pack.back behind the line of his trunk, whose own back is KM.pack.trunk behind it (ragdoll.js TRUNK_SHAPE):
   it stands out w/2 + back - trunk behind him, 0.17 m for a rifleman's. None on a prisoner, a VIP, a scout, a civilian,
   or a vehicle's crew (crewmen.ts: they ride and fight their vehicle without rucksacks). */
/* (Side on) its middle `off` behind his back, whatever is on it (his carrier's back plate, or his coat), so a round pack
   lies against him as a loaded one sits; `back` its middle behind his trunk's line for the standard man in his carrier
   (S.trunkOf: 0.21 m, where it had been 0.155 behind a carrier's back 0.111 behind the line), and `trunk` that back. A man's
   own (drawKit, the clearance) is his own back + off. It stands out w/2 + off behind his back as before: 0.17 m. */
KM.pack={off:.045,len:.5,trunk:.111,back:.156};   // trunk and back: the standard man's, set with his carrier below
S.packOf=function(u     ){
 if(!u||u.pw||u.vip||u.civilian||u.civ||u.police||u.crewDress||u.kitRole==='crew')return null;
 /* (Hall colours) a training hall's issue leaves the field pack in the changing room (arena.ts u.teamKit pack false) */
 if(u.teamKit&&u.teamKit.pack===false)return null;
 const r=u.weapon;if(r==='SCOUT')return null;
 const w=r==='MEDIC'||r==='SUPPLY'?.32:r==='MG'||r==='ENGINEER'?.28:.25;
 return{w,back:KM.pack.back,out:w/2+KM.pack.off,len:KM.pack.len};
};
/* (Room aboard) HIS PACK ON HIS BACK, or off it. A man sat in a seat with a back takes his pack off and rides with it on his
   lap, or on the floor before his boots in a carrier's bay (aboard.ts: the seat's stow; doorway.ts: the way's 'pack' beat,
   or embark.ts for a man put straight into his seat), and puts it on again as he gets out. u.packOff = {where: 'lap' |
   'feet', vid} while it is off; it holds only while he is aboard that vehicle or in his way into or out of it,
   so a man who leaves by any door has it on his back. Null while it is off; his pack (S.packOf) while it is on. */
/* (Using it 7.233) his pack put down on the ground (kit-use.ts: before an assault, or to get into it), there until he takes
   it up; or lost there (a blast, a fire took it), and gone */
S.packAway=function(u     ){const o=u&&u.packOff;return !!(o&&(o.where==='ground'||o.where==='lost'));};
S.packOn=function(u     ){
 const o=u&&u.packOff;
 if(S.packAway(u))return null;
 if(o&&(u.mounted===o.vid||u.board&&u.board.vid===o.vid))return null;
 if(o)u.packOff=null;
 return S.packOf(u);
};
/* (Dressed) WHAT HE WEARS OVER HIS LIMBS, and so how thick each limb of him is as drawn and as the clearance keeps
   things out of it (gl-world.ts drawSkeleton, ragdoll.ts clearPose): his flesh (physique.ts BS.limbs, by his sex, times
   his girth, the square root of his mass per metre of height over the standard man's) and the cloth over it. A man had
   been drawn 0.13 m through the thigh and 0.11 through the shin, from hip to knee and knee to boot alike, under a helmet
   0.25 m across and a carrier 0.32: thinner than the bare flesh of ANSUR's men at the top of the thigh (0.19), and a
   stick under his kit.
   The cloth (m added across, EST, from issue sizing: a combat trouser's thigh about 9 cm round over the man's, its leg
   hanging straight from the thigh past the knee, so 12 cm round there, bloused into the boot's top; a combat coat's
   sleeve about 9 cm round over the arm, its cuff 26 cm round at a 17.5 cm wrist):
     issue     combat trousers and coat, as every army's men wear them
     crew      a vehicle crewman's coverall: as issue, the leg not bloused but hanging over the boot
     cold      issue with his warm layer on under the coat (Marching order 7.386, loads.ts)
     civil     a townsman's, a prisoner's or a guest's own clothes: closer fitting (jeans, a jacket)
     plate     the Hold's harness over its arming clothes (arming.ts): cuisses and greaves, vambraces (EST)
     rags      what the infected still wear
   Each pair is [near joint, far joint] as BS.limbs's; the shank's far end is the trouser's at the boot's top (0.78 of the
   way to the ankle, where drawSkeleton puts it), so its flesh there is the shank's at that point. S.dressedModel.on false
   gives the old widths, every man the same. */
S.dressedModel={on:true,lit:true,   // lit: piece two, a man's cloth lit by the battle's sun in its own light (gl-core.js bodyShade)
 old:{thigh:[.13,.13],shin:[.11,.11],upper:[.1,.1],fore:[.085,.085],foreBare:[.085,.085],neck:.08,hips:.17}};
/* (Side on) trunk: m added across and through his trunk by what he has on over it (EST: a combat shirt or coat under
   the carrier, pressed thin by it; a townsman's jacket; the Hold's arming doublet under its harness; rags) */
KM.clothes={
 issue:{thigh:[.03,.038],shank:[.04,.051],upperArm:[.029,.029],forearm:[.024,.028],hips:.02,trunk:.015},
 crew:{thigh:[.03,.038],shank:[.04,.058],upperArm:[.029,.029],forearm:[.024,.028],hips:.02,trunk:.015},
 /* (Marching order 7.386) issue with a warm layer under the coat (loads.ts): a fleece some 6 mm thick, so 1.2 cm more across
    an arm and the trunk, the cuff a little fuller; the legs as issue (EST) */
 cold:{thigh:[.03,.038],shank:[.04,.051],upperArm:[.041,.041],forearm:[.034,.036],hips:.024,trunk:.027},
 civil:{thigh:[.015,.02],shank:[.025,.035],upperArm:[.018,.018],forearm:[.014,.018],hips:.01,trunk:.012},
 plate:{thigh:[.05,.045],shank:[.045,.05],upperArm:[.045,.04],forearm:[.035,.03],hips:.04,trunk:.03},
 rags:{thigh:[.006,.006],shank:[.006,.006],upperArm:[.004,.004],forearm:[.004,.004],hips:.004,trunk:.004}};
/* (Side on) HIS PLATE CARRIER, over his chest: a plate before it and one behind, each in its bag 0.25 m across and 0.36
   high (an ESAPI medium is 24.1 by 31.8 cm), standing 3.5 cm off him front and back (EST: a ceramic plate about 2.3 cm at
   its middle, a soft panel behind it and the carrier's two skins of cloth), and a cummerbund round his sides 1.5 cm thick
   (EST). Heights as shares of his trunk from his pelvis to the top of his chest (0.47 m on the standard man), each part's
   round ends past them by its radius: the plates from 0.45 to 0.83, their foot two fingers over his navel (1.07 m) and their
   top at the top of his breastbone (1.43), its corners lower (1.40 where his stock sits, a plate's shooter's cut); the
   cummerbund from 0.3 to his armpits (0.75). Each plate is drawn as two round segments side by side (r: their radius), so
   its face is near flat across its middle and falls away round its edges as a curved plate's does (a plate's own curve is
   about 2.7 cm deep across its width: here 2.8 cm at 10 cm out). The old carrier was three round segments 0.32 m across
   and 0.25 deep, 0.96 to 1.51 m, which put its front 13.9 cm before his trunk's line where plates over a chest 0.26 deep
   put it 16.5. */
KM.carrier={front:.035,back:.035,w:.25,r:.09,cumber:.015,from:.3,plateFrom:.45,to:.83,sideTo:.75};
/* (Side on) THE OLD FIGURE'S TRUNK, every man the same (S.trunkModel.on false): three round segments, the middle 0.22
   through and its sides 0.17 at 0.065 either side; the carrier three more, 0.25 and 0.2, 1.4 and 0.4 cm forward */
S.trunkModel={on:true,old:{mid:[.22,.22],side:[.17,.17],spread:.065,front:.11,back:.11,
 vest:{front:.139,back:.111,from:.3,to:.93,sideTo:.75,parts:[[.014,0,.125,.125,.3,.93],[.004,.06,.1,.1,.3,.75],[.004,-.06,.1,.1,.3,.75]]}}};
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('trunkModel'))L.push('trunkModel');}
const TRUNK_SPREAD=.065;   // m: the side columns either side of his middle (his breadth is in their width)
const trunkNew=()=>({mid:[0,0],side:[0,0],spread:0,front:0,back:0,seat:0,vest:null,vestKeep:null});
const TRUNK0     =trunkNew();
/* HIS TRUNK AS DRAWN, and as the clearance, his seat and his pack find it (gl-world.ts trunk3 and drawKit, ragdoll.ts
   bodyObstacles, aboard.ts): b his body record (sim.bodyOf(u)), kind what he wears (KM.clothes), carrier whether he has
   one on (his dress's vest). In m, in his trunk's frame (forward, left, and up his trunk from his pelvis as shares of its
   length):
     mid      the middle column's width at his pelvis and at his chest, as deep as he is there (the seat, the chest)
     side     the side columns' widths, at `spread` either side: twice the spread and the side make his breadth (the waist,
              the chest; never deeper than the middle)
     front, back   his chest's front and back over his trunk's line, bare; seat his round bottom under his hips
     vest     null, or his carrier: parts, each [forward, left, radius at its foot, radius at its top, from, to], and its
              front and back over his trunk's line
   Into out (one shared object if none is given: read it at once). */
S.trunkOf=function(b     ,kind     ,carrier     ,out      ){
 const o=out||TRUNK0,TM=S.trunkModel;
 if(!TM.on){
  const O=TM.old;o.mid[0]=O.mid[0];o.mid[1]=O.mid[1];o.side[0]=O.side[0];o.side[1]=O.side[1];o.spread=O.spread;
  o.front=O.front;o.back=O.back;o.seat=O.mid[0]/2;o.vest=carrier?O.vest:null;return o;
 }
 const B=S.bodySizeModel,T=B&&B.trunk&&B.trunk[b&&b.sex==='F'?'F':'M'];if(!T)return o;
 const d=b&&b.box&&b.box.d>0?b.box.d:1,w=b&&b.box&&b.box.w>0?b.box.w:1,C=(KM.clothes[kind]||KM.clothes.issue).trunk||0;
 o.mid[0]=T.seat[1]*d+C;o.mid[1]=T.chest[1]*d+C;
 o.spread=TRUNK_SPREAD*w;
 o.side[0]=Math.min(o.mid[0],T.waist[0]*w+C-2*o.spread);o.side[1]=Math.min(o.mid[1],T.chest[0]*w+C-2*o.spread);
 o.front=o.back=o.mid[1]/2;o.seat=o.mid[0]/2;
 if(!carrier){o.vest=null;return o;}
 /* the plates over his chest's own front and back; the cummerbund round his own sides. (Carriers 7.179) As his carrier is
    (body-armour.ts S.carrierOf): its panels as wide as the pocket for his plates, its faces as far off him as what is in
    them (3.5 cm with plates and soft inserts, 1.3 with the inserts alone, half a centimetre empty), the cummerbund as
    thick as its soft armour and a side plate make it; a soft vest down to his belt, as broad as his chest. `true` is the
    standard man's issue, his plates in: Side on's carrier to the millimetre. */
 const CD=carrier===true?(S.carrierStd?S.carrierStd():null):carrier.kind?carrier:null;
 const K=KM.carrier,vest=!!CD&&CD.kind==='softvest';
 const W=vest?o.side[1]+2*o.spread:CD&&CD.w>0?CD.w:K.w,fr=CD?CD.front:K.front,bf=CD?CD.back:K.back,cb=CD?CD.cumber:K.cumber;
 const D2=o.mid[1]/2,l=Math.max(0,W/2-K.r),f=D2+fr-K.r,bk=-(D2+bf-K.r);
 const sideAt=(u     )=>o.side[0]+(o.side[1]-o.side[0])*u,c0=sideAt(K.from)/2+cb,c1=sideAt(K.sideTo)/2+cb;
 const V=o.vestKeep||(o.vestKeep={front:0,back:0,from:K.from,to:K.to,sideTo:K.sideTo,carrier:null,parts:[[0,0,0,0,0,0],[0,0,0,0,0,0],[0,0,0,0,0,0],[0,0,0,0,0,0],[0,0,0,0,0,0],[0,0,0,0,0,0]]});
 const put=(i     ,F     ,L     ,r0     ,r1     ,u0     ,u1     )=>{const q=V.parts[i];q[0]=F;q[1]=L;q[2]=r0;q[3]=r1;q[4]=u0;q[5]=u1;};
 const pf=vest?K.from:K.plateFrom!=null?K.plateFrom:K.from;
 if(vest){
  /* a soft vest is round on him as he is (carrier-mesh.ts vest): his middle column as deep as he is with the vest over it,
     front and back (the four plate places), and his side columns with it, not two plates' parts across his breadth */
  const mid=(u     )=>(o.mid[0]+(o.mid[1]-o.mid[0])*u)/2+fr;
  for(let i=0;i<4;i++)put(i,0,0,mid(pf),mid(K.to),pf,K.to);
 }else{put(0,f,l,K.r,K.r,pf,K.to);put(1,f,-l,K.r,K.r,pf,K.to);put(2,bk,l,K.r,K.r,pf,K.to);put(3,bk,-l,K.r,K.r,pf,K.to);}
 put(4,0,o.spread,c0,c1,K.from,K.sideTo);put(5,0,-o.spread,c0,c1,K.from,K.sideTo);
 V.front=D2+fr;V.back=D2+bf;V.from=K.from;V.to=K.to;V.sideTo=K.sideTo;V.carrier=CD;
 o.vest=V;return o;
};
/* (Side on) where a thing worn on his carrier sits: on its face, `half` its own depth out from it (less 4 mm, pressed on).
   s a site [joint, forward, left, up] on the standard man standing (hands.ts's table, from the chest joint, 0.47 m over his
   pelvis); V his carrier (S.trunkOf). At its own height: straight out from the carrier's face where the carrier is behind it,
   otherwise (a grenade on his side, out past the carrier's breadth) out along the line from his middle through it. The
   sites had been put by hand round the old, thinner carrier, its pouches 4 to 9 cm before its face. */
function onCarrier(s     ,half     ,V     ,flat      ){
 const tl=.47,u=(tl+s[3])/tl,F=s[1],Lt=s[2],out=half-.004;
 const radius=(q     )=>{const top=q[5],r=u>top?Math.sqrt(Math.max(0,q[3]*q[3]-((u-top)*tl)**2)):u<q[4]?0:q[2]+(q[3]-q[2])*(u-q[4])/Math.max(1e-6,top-q[4]);return r;};
 let face=-1;
 /* flat: on a panel across the front plate, which rests on the plate's foremost (its first two parts) */
 if(flat){for(let i=0;i<2&&i<V.parts.length;i++){const q=V.parts[i],r=radius(q);if(r>0)face=Math.max(face,q[0]+r);}if(face>0)return[s[0],+(face+out).toFixed(4),Lt,s[3]];}
 for(const q of V.parts){const r=radius(q),x=Lt-q[1];if(r>Math.abs(x))face=Math.max(face,q[0]+Math.sqrt(r*r-x*x));}
 if(face>0)return[s[0],+(face+out).toFixed(4),Lt,s[3]];
 const m=Math.hypot(F,Lt)||1,dx=F/m,dy=Lt/m;let t=0;
 for(const q of V.parts){const r=radius(q);if(!(r>0))continue;const dc=dx*q[0]+dy*q[1],c2=q[0]*q[0]+q[1]*q[1],h=r*r-(c2-dc*dc);if(h>=0)t=Math.max(t,dc+Math.sqrt(h));}
 return t>0?[s[0],+((t+out)*dx).toFixed(4),+((t+out)*dy).toFixed(4),s[3]]:s;
}
KM.onCarrier=onCarrier;
/* (Side on 7.176) WHO HAS A PLATE CARRIER ON, as the battle dresses him (the drawing's dress reads this, gl-world.ts dressOf):
   every man but a prisoner, a vehicle's crewman in his crew's kit (crewmen.ts), a militiaman whose army issues him no armour,
   a man of the Hold in his harness, the film's swordsmen, a townsman of the yard, a man stripped to be armed, and the
   Foundry's frames. And HIS BACK: how far behind his trunk's line his back is (his carrier's back plate, or his own), by his
   body (sim.bodyOf), for a seat with a back (aboard.ts), which was laid out round the old figure's 0.111 (KM.backFit). */
/* (Carriers 7.179) and then, of the rest, a man the battle has in a carrier (body-armour.ts S.carrierOf: his army's issue as
   his record holds it). It had been every man of the rest but a militiaman with no armour, whatever his record said. */
/* A townsman is none of these (the town's people are made as men of a side, outbreak.ts, and issued its kit before they are
   called civilians: drawn in their clothes, GL.routineDress). armour: asked for what stops a round or weighs on him
   (body-armour.ts, locomotion.ts), not for the drawing, so a man in the middle of an act (stripping a body, a mate's helper,
   walking to a piece, arming.ts u.arming) keeps the carrier his record has on him; the drawing leaves it to the act. */
S.carrierOn=function(u     ,sim      ,armour      ){
 if(!u||u.pw||u.crewDress||u.mech||u.zombie||u.harness||u.duelDress||u.duelCivilian||u.civilian||!armour&&u.arming&&!u.harness)return false;
 if(S.carrierModel&&S.carrierModel.on&&S.carrierOf)return !!S.carrierOf(u,sim);
 return !(u.armour==null&&u.faction==='militia');
};
/* his carrier as S.trunkOf takes it: what it is, `true` (the standard issue, with the carrier model off), or null; armour as
   S.carrierOn's */
S.carrierWorn=function(u     ,sim      ,b      ,armour      ){
 if(!S.carrierOn(u,sim,armour))return null;
 return S.carrierModel&&S.carrierModel.on&&S.carrierOf&&S.carrierOf(u,sim,b)||true;
};
KM.backFit=.111;
const BACK_T     =trunkNew();
S.backOf=function(u     ,b     ){
 const T=S.trunkOf(b||(S.bodySizeModel&&S.bodySizeModel.standard),'issue',S.carrierWorn(u,null,b),BACK_T);
 return T.vest?T.vest.back:T.back;
};
/* the sites on his carrier and half the depth of what is there (the kit drawing's own sizes, kit-draw.ts: a magazine's pouch
   6.2 cm through, a grenade 6.2, the knife's handle 3.4, a hand pressed on his chest 8.6), moved onto the standard man's
   carrier where its face is; the old ones kept (KM.sitesOld). The battle's reaches to them are from these (hands.ts). The
   magazines' six pouches hang on a placard, a flat panel across the front plate (half: negative), so the row stays a row
   out to its ends where they pass the plate's curved edges; the rest on the carrier's own face. */
KM.carrierSites={magPouch0:-.031,magPouch1:-.031,magPouch2:-.031,magPouch3:-.031,magPouch4:-.031,magPouch5:-.031,grenadeL:.031,grenadeR:.031,
 sheath:.017,pouchChest:.031,compress:.043};
KM.sitesOld={};
{const B=S.bodySizeModel,T=B&&B.standard&&S.trunkModel.on?S.trunkOf(B.standard,'issue',true,trunkNew()):null;
 if(T&&T.vest)for(const k in KM.carrierSites){const s=HM.sites[k];if(!s)continue;KM.sitesOld[k]=s;
  const h=KM.carrierSites[k],n=onCarrier(s,Math.abs(h),T.vest,h<0),j=HM.joint0[n[0]];HM.sites[k]=n;S.handsSites[k]=[j[0]+n[1],j[1]+n[2],j[2]+n[3]];}
 KM.carrierFront=T&&T.vest?T.vest.front:.139;
 /* the pack against the standard man's carrier (KM.pack, S.packOf) */
 KM.pack.trunk=T&&T.vest?T.vest.back:.111;KM.pack.back=KM.pack.trunk+KM.pack.off;
 /* and what rides on the pack or his back with it (the folded spade, the charges, the radio, a launcher across his back), as
    far back again as the pack has gone from the old figure's (0.155 m behind his trunk's line): the spade had gone into it */
 const dB=KM.pack.back-.155;KM.packSites={etool:1,pack:1,radio:1,tubeBack:1};
 if(T&&T.vest)for(const k in KM.packSites){const s=HM.sites[k];if(!s)continue;KM.sitesOld[k]=s;
  const n=[s[0],+(s[1]-dB).toFixed(4),s[2],s[3]],j=HM.joint0[n[0]];HM.sites[k]=n;S.handsSites[k]=[j[0]+n[1],j[1]+n[2],j[2]+n[3]];}}
const LIMBS     ={thigh:[0,0],shin:[0,0],upper:[0,0],fore:[0,0],foreBare:[0,0],neck:0,hips:0};
/* His limbs as drawn, m across: thigh (hip, knee), shin (knee, boot top), upper (shoulder, elbow), fore (elbow, wrist; his
   sleeve), foreBare (the same with the sleeve rolled up), neck, hips (the bar across his hip joints). b: his body record
   (sim.bodyOf(u)); kind: KM.clothes's. Written into out (one shared object if none is given: read it at once). */
/* (Over the top 7.394) Whether he wears knee pads, as he is drawn and as his solid body has them: his army's dress has them
   (factions.ts dress: pad, and the share of its men who wear them, pads, each by his own draw from his build, b.seed), or
   without a dress of its own, most of ours (his build's own draw, b.pads) and none of theirs. b: ragdoll.ts manBuild. */
S.wearsPads=function(sim     ,u     ,b     ){
 if(!u||u.vip||!b)return false;
 const key=u.faction||(sim&&sim.factionKey?sim.factionKey(u.team):null),f=key&&S.factions?S.factions[key]:null,fd=f&&f.dress;
 if(fd)return !!fd.pad&&((b.seed*3.17)%1+1)%1<(fd.pads??0);
 return u.team===0&&!!b.pads;
};
S.limbsOf=function(b     ,kind     ,out      ){
 const o=out||LIMBS,DM=S.dressedModel;
 if(!DM.on){const O=DM.old;for(const k of ['thigh','shin','upper','fore','foreBare']){o[k][0]=O[k][0];o[k][1]=O[k][1];}o.neck=O.neck;o.hips=O.hips;return o;}
 const B=S.bodySizeModel,T=B&&B.limbs&&B.limbs[b&&b.sex==='F'?'F':'M'];if(!T)return o;
 const g=b&&b.girth>0?b.girth:1,C=KM.clothes[kind]||KM.clothes.issue;
 const top=T.shank[0]+(T.shank[1]-T.shank[0])*.78;
 o.thigh[0]=T.thigh[0]*g+C.thigh[0];o.thigh[1]=T.thigh[1]*g+C.thigh[1];
 o.shin[0]=T.shank[0]*g+C.shank[0];o.shin[1]=top*g+C.shank[1];
 o.upper[0]=T.upperArm[0]*g+C.upperArm[0];o.upper[1]=T.upperArm[1]*g+C.upperArm[1];
 o.fore[0]=T.forearm[0]*g+C.forearm[0];o.fore[1]=T.forearm[1]*g+C.forearm[1];
 o.foreBare[0]=T.forearm[0]*g;o.foreBare[1]=T.forearm[1]*g;
 o.neck=T.neck*g;o.hips=T.hips*g+C.hips;
 return o;
};
function soldier(u     ){return !!u&&!u.zombie&&!u.vehicle&&!u.civilian&&!u.civ&&!u.police&&!u.noFirearm&&u.squad!=='HORDE'&&!!ROLES[roleOf(u)];}
const DEF     ={};
function kitDefault(u     ){
 const sol=soldier(u),role=roleOf(u),key=(sol?'s':u.police?'p':'c')+(role==='ENGINEER'?'e':'');
 return DEF[key]||(DEF[key]=Object.freeze({hand:null,blade:sol?1:0,spade:sol&&role==='ENGINEER'?1:0,ifak:sol||u.police?1:0,tq:sol?KM.tq:u.police?1:0,
  longDown:null,pistolDown:null,tubeStowed:false,gun:null,mags:null}));
}
/* u.kit is made only when the kit model has something to keep that the battle did not track */
P.kitInit=function(u     ){
 if(u.kit)return u.kit;
 const d=kitDefault(u);
 /* (bayOwn, Fixes 6.7.6 review: whose bayonet is on the rifle in his hands, his own (true) or one that was on a rifle
    he picked up (false); null, not known, as before) */
 return u.kit={hand:null,blade:d.blade,spade:d.spade,ifak:d.ifak,tq:d.tq,longDown:null,pistolDown:null,tubeStowed:false,gun:null,mags:null,
  lookAt:0,dropSeen:-1,blowAt:-99,bayOwn:null};
};
const holsterKeyOf=(u     )=>u.holster||(u.sidearm&&u.sidearm.holster)||(u.police?'duty3':u.civ||u.civilian?'open':'army2');
const holsterSite=(key     )=>/army|leg|drop/.test(key)?'holsterLeg':'holsterBelt';
const lethalOf=(L     )=>(L.FRAG||0)+(L.HE||0)+(L.FLASH||0)+(L.MOLOTOV||0)+(L.THERMITE||0)+(L.WP||0);
const LOADS=()=>S.ammunitionLoads||{};

/* ---- where everything is: a pure read ------------------------------------------------------------------------------- */
S.kitOf=function(u     ){
 const out       =[];
 if(!u||u.vehicle||u.zombie||u.squad==='HORDE')return out;
 const K=u.kit||kitDefault(u),H=S.handsHeld(u),h=u.hands,sec=u.activeSlot==='secondary';
 const pri=sec?u.primaryWeapon:u,side=sec?u:u.sidearm;
 /* the long gun (or a handgun that is his only gun: a person of the town's) */
 if(pri&&pri.weaponId&&!u.noFirearm&&K.longDown==null&&!(H.long==='none')){
  const id=pri.weaponId,w=W[id];
  if(isPistolW(pri.weapon,id)&&!sec){
   const hol=u.cvArms&&u.cvArms.state==='holstered';
   out.push({kind:'pistol',site:hol?'holsterBelt':'handR',n:pri.rounds||0,size:w&&w.magazine||0,slot:0,id:'pistol',weaponId:id,state:hol?'stowed':'hand'});
  }else{
   const tube=isTubeW(pri.weapon,id),L=H.long;
   const site=L==='hand'?'handR':L==='back'?(tube?'tubeBack':'back'):'hang';
   out.push({kind:tube?'tube':'long',site,n:pri.rounds||0,size:w&&w.magazine||0,slot:0,id:'long',weaponId:id,state:L==='hand'?'hand':L==='back'?'slung':'hang'});
   if(u.bayonetFixed&&!tube)out.push({kind:'bayonet',site,n:1,size:0,slot:0,id:'bayonet',weaponId:id,state:'fixed'});
  }
 }
 /* the sidearm */
 if(side&&side.weaponId&&K.pistolDown==null&&(sec||isPistolW(side.weapon,side.weaponId))){
  const hs=holsterSite(holsterKeyOf(u)),inH=sec&&H.pistol==='hand',w=W[side.weaponId];
  out.push({kind:'pistol',site:inH?'handR':hs,n:side.rounds||0,size:w&&w.magazine||0,slot:0,id:'sidearm',weaponId:side.weaponId,state:inH?'hand':'stowed'});
  const pm=sec?u.magazines:side.magazines;
  if(pm)for(let i=0;i<Math.min(2,pm.length);i++)out.push({kind:'mag',site:'pouchBelt',n:pm[i].rounds,size:pm[i].size,slot:i,id:'pmag'+i,weaponId:side.weaponId,state:'stowed'});
 }
 /* the long gun's magazines in the chest rig, one item a pouch; an empty pouch is drawn open */
 if(pri&&pri.weaponId&&!isTubeW(pri.weapon,pri.weaponId)&&!isPistolW(pri.weapon,pri.weaponId)){
  const mags=(sec?pri.magazines:u.magazines)||[],load=LOADS()[roleOf(u)]||LOADS().RIFLE,np=Math.min(KM.pouches,load?load.carried:KM.pouches);
  const size=(W[pri.weaponId]&&W[pri.weaponId].magazine)||0;
  /* (Using it 7.233) the magazines in his pouches, in their order; one in his pack (m.inPack) is in his pack */
  let j=0;
  for(let k=0;k<np;k++){
   while(j<mags.length&&(!mags[j]||mags[j].inPack))j++;
   const m=j<mags.length?mags[j++]:null;
   out.push(m?{kind:'mag',site:'magPouch'+k,n:m.rounds,size:m.size||size,slot:k,id:'mag'+k,weaponId:pri.weaponId,state:'stowed'}
    :{kind:'mag',site:'magPouch'+k,n:0,size,slot:k,id:'mag'+k,weaponId:pri.weaponId,state:'empty'});
  }
 }
 /* grenades: up to two lethal on the left of the vest, smoke on the right, the rest of the lethal ones beside it; one out
    of the pouch in an act is in his hand (the act's item), not here */
 const G=u.grenadeLoad;
 if(G){
  let leth=lethalOf(G),smoke=G.SMOKE||0;
  if(h&&h.act==='grenade'&&h.kitOut&&!h.thrown){if(h.arg&&h.arg.kind==='SMOKE')smoke--;else leth--;}
  if(leth>0)out.push({kind:'grenade',site:'grenadeL',n:Math.min(2,leth),size:2,slot:0,id:'grenadeL',weaponId:null,state:'stowed'});
  if(smoke>0)out.push({kind:'smoke',site:'grenadeR',n:Math.min(2,smoke),size:2,slot:0,id:'smoke',weaponId:null,state:'stowed'});
  if(leth>2)out.push({kind:'grenade',site:'grenadeR',n:Math.min(2,leth-2),size:2,slot:1,id:'grenadeR',weaponId:null,state:'stowed'});
 }
 /* the blade, the spade */
 /* (Fixes 6.7.6 review: a bayonet being taken off is out of its place from its 'unfixed' step, as one going on is) */
 const drawing=(a     )=>h&&h.kitOut&&(h.act===a||a==='bayonet'&&h.act==='stow'&&BY.on===true&&!!h.arg&&h.arg.what==='bayonet');
 if(K.blade){
  /* the sheath is empty while his own bayonet is on his rifle; one that came on a rifle he picked up leaves his own in it */
  if(u.bayonetFixed&&!(BY.on===true&&K.bayOwn===false))out.push({kind:'knife',site:'sheath',n:0,size:1,slot:0,id:'sheath',weaponId:null,state:'empty'});
  else if(K.hand==='knife')out.push({kind:'knife',site:'handR',n:1,size:1,slot:0,id:'knife',weaponId:null,state:'hand'},{kind:'knife',site:'sheath',n:0,size:1,slot:0,id:'sheath',weaponId:null,state:'empty'});
  else out.push({kind:'knife',site:'sheath',n:drawing('knife')||drawing('bayonet')?0:1,size:1,slot:0,id:'sheath',weaponId:null,state:drawing('knife')||drawing('bayonet')?'empty':'stowed'});
 }
 if(K.spade){
  if(K.hand==='spade')out.push({kind:'spade',site:'handR',n:1,size:1,slot:0,id:'spade',weaponId:null,state:'hand'});
  else if(!drawing('spade'))out.push({kind:'spade',site:'etool',n:1,size:1,slot:0,id:'spade',weaponId:null,state:'stowed'});
 }
 if(K.ifak)out.push({kind:'ifak',site:'ifak',n:drawing('aid')&&!(h.arg&&h.arg.tq)?0:K.ifak,size:1,slot:0,id:'ifak',weaponId:null,state:'stowed'});
 if(roleOf(u)==='MEDIC'&&!u.civilian)out.push({kind:'ifak',site:'pack',n:u.medical||0,size:6,slot:1,id:'aidbag',weaponId:null,state:'stowed'});
 const tq=K.tq-(drawing('aid')&&h.arg&&h.arg.tq?1:0);
 if(tq>0)out.push({kind:'tourniquet',site:'tq',n:tq,size:KM.tq,slot:0,id:'tq',weaponId:null,state:'stowed'});
 if(soldier(u)){
  /* (By hand 7.37.9) the handset is not on its clip while it is in his hand (hands.js's radio act) */
  const hsOut=!!(h&&h.act==='radio'&&h.steps[h.i]&&/^(lift|key|talk|listen|lower)$/.test(h.steps[h.i].ph));
  /* (Press to talk 7.415) a man with a headset has its switch in the handset's place, and it never leaves it: his hand goes to it */
  const TK=S.talkKitOf?S.talkKitOf(u,null):null,ptt=!!TK&&(TK.headset||TK.strap);
  if(u.radio===true){out.push({kind:'radio',site:'radio',n:1,size:1,slot:0,id:'radio',weaponId:null,state:'stowed'});if(ptt||!hsOut)out.push({kind:'radio',site:'handset',n:1,size:1,slot:1,id:ptt?'ptt':'handset',weaponId:null,state:'stowed'});}
  out.push({kind:'canteen',site:'canteen',n:1,size:1,slot:0,id:'canteen',weaponId:null,state:'stowed'});
  /* (Using it 7.233) his dump pouch: rolled shut on its snap with nothing in it, open with the empties he has kept */
  if(S.dumpOf&&S.dumpOf(u,null)){const nd=u.dumped?u.dumped.length:0;
   out.push({kind:'dump',site:'dump',n:nd,size:S.outfitModel.dumpCap,slot:0,id:'dump',weaponId:null,state:nd?'stowed':'empty'});}
  if(u.charges>0)out.push({kind:'charge',site:'pack',n:u.charges,size:u.charges,slot:0,id:'charge',weaponId:null,state:'stowed'});
  const F=u.flareKit;let nf=0;if(F)for(const k in F)nf+=+F[k]||0;
  /* (Using it 7.233) in their own pouch at the front of his belt on his firing side: his dump pouch has the place beside his
     pistol's magazines */
  if(nf>0)out.push({kind:'flare',site:'flareBelt',n:nf,size:nf,slot:0,id:'flare',weaponId:null,state:'stowed'});
 }
 /* the Hold's men: the weapon in hand (a sword's scabbard empty at his hip), the dagger at his right hip or in his hand,
    the shield on his arm */
 const OBJ=S.meleeObjects;
 if(OBJ&&(u.meleeObj||u.meleeSidearm||u.meleeShield)){
  const dg=u.meleeSidearm,drawn=dg&&u.meleeObj===dg,longK=drawn?u._msLong:u.meleeObj,o=longK&&OBJ[longK];
  if(o&&o.kind==='blade'){
   out.push({kind:'sword',site:drawn?'handL':'handR',n:1,size:1,slot:0,id:'sword',weaponId:longK,state:'hand'});
   out.push({kind:'sword',site:'scabbard',n:0,size:1,slot:1,id:'scabbard',weaponId:longK,state:'empty'});
  }
  if(dg&&OBJ[dg])out.push({kind:'dagger',site:drawn?'handR':'daggerHip',n:1,size:1,slot:0,id:'dagger',weaponId:dg,state:drawn?'hand':'stowed'});
  if(u.meleeShield&&OBJ[u.meleeShield])out.push({kind:'shield',site:'handL',n:1,size:1,slot:0,id:'shield',weaponId:u.meleeShield,state:'hand'});
 }
 return out;
};

/* ---- things on the ground ------------------------------------------------------------------------------------------- */
const NONE=Object.freeze([]);
S.groundItemsOf=function(sim     ){return sim&&sim.groundItems||NONE;};
function addItem(sim     ,o     ){
 const L=sim.groundItems||(sim.groundItems=[]);
 o.id=sim._giN=(sim._giN||0)+1;o.t=sim.time;
 o.z=sim.heightAt?sim.heightAt(o.x,o.y)||0:0;
 L.push(o);
 /* Harness 6.8 (arming.js): a piece of harness lying is kept (`keep`): the oldest thing that is not goes first */
 if(L.length>KM.maxItems){const i=L.findIndex((x     )=>x.kind==='mag'&&!(x.n>0));L.splice(i>=0?i:Math.max(0,L.findIndex((x     )=>!x.keep)),1);}
 return o;
}
/* (Quarters 7.424) one laid on the floor by whoever sets a round out (floor-arms.ts) */
P.kitLay=function(o     ){return addItem(this,o);};
function takeItem(sim     ,it     ){const L=sim.groundItems,i=L?L.indexOf(it):-1;if(i<0)return false;L.splice(i,1);return true;}
/* beside him, to his right, turned a little from the way he faced (no dice: where a slung rifle lands as he goes down) */
function beside(u     ,r     ,turn     ){const a=(u.angle||0)-Math.PI/2;return{x:u.x+CinderDMath.cos(a)*r,y:u.y+CinderDMath.sin(a)*r,angle:(u.angle||0)+turn};}
function longOf(u     ){
 const sec=u.activeSlot==='secondary',pri=sec?u.primaryWeapon:u;
 if(!pri||!pri.weaponId||u.noFirearm||isPistolW(pri.weapon,pri.weaponId))return null;
 return pri;
}
/* His long gun leaves his hands for the ground: kind, rounds in it, and he is without it until it is taken up. */
function dropLong(sim     ,u     ,why     ){
 const K=sim.kitInit(u),pri=longOf(u);
 if(!pri||K.longDown!=null)return null;
 const p=beside(u,.55,.5);
 const it=addItem(sim,{kind:isTubeW(pri.weapon,pri.weaponId)?'tube':'long',weaponId:pri.weaponId,x:p.x,y:p.y,angle:p.angle,
  n:pri.rounds||0,size:(W[pri.weaponId]&&W[pri.weaponId].magazine)||0,from:u.id,state:u.primaryBroken?'broken':'lying',why});
 /* (Gunsmoke 7.405) its barrel is as hot on the ground as it was in his hands, and cools there */
 const hot=sim.barrelKept?sim.barrelKept(u,pri.weaponId):null;if(hot)it.hot=hot;
 K.longDown=it.id;
 KM.stats.dropped[why]=(KM.stats.dropped[why]||0)+1;
 /* Fixes 6.7.6 review (bayonetModel): a bayonet fixed goes with the rifle it is on. Kept on the man, it went onto
    whatever he picked up next, and the rifle on the ground had none for whoever took it. His own blade is on that
    rifle now, not in his sheath, until he has it back. */
 if(BY.on===true&&u.bayonetFixed&&it.kind==='long'){
  it.bayonet=true;it.bayOf=K.bayOwn===false?null:u.id;
  if(K.bayOwn!==false)K.blade=0;
  u.bayonetFixed=false;K.bayOwn=null;
 }
 return it;
}
/* A dead man's long gun lands beside him, unless it was on his back; a pistol in his hand falls with him. His pouches
   stay on him (S.kitOf of his body). A man only knocked down keeps his on its sling. */
const baseIncap=P.incapacitate;
P.incapacitate=function(u     ,dead     ,reason     ){
 const was=!!(u&&u.dead);
 const r=baseIncap.apply(this,arguments);
 if(on()&&u&&!was&&u.dead&&!u.zombie&&!u.vehicle&&u.squad!=='HORDE'&&!u.editorRemoved){
  const H=S.handsHeld(u);
  /* ((Open sky 7.364) a jumper's is in its case on his harness until he has had it out on the ground (paratroopers.ts,
     J.armed): killed in the air or in his harness, it stays on him) */
  if(H.long!=='back'&&H.long!=='none'&&!(u.jump&&!u.jump.armed))dropLong(this,u,'fall');
  if(u.activeSlot==='secondary'&&H.pistol==='hand'&&u.weaponId){
   const K=this.kitInit(u);
   const it=addItem(this,{kind:'pistol',weaponId:u.weaponId,x:u.x,y:u.y,angle:(u.angle||0)+1,n:u.rounds||0,size:(W[u.weaponId]&&W[u.weaponId].magazine)||0,from:u.id,state:'lying',why:'fall'});
   K.pistolDown=it.id;
  }
 }
 return r;
};
/* hands.js: the empty magazine of an emergency change falls at his feet */
P.kitDropMag=function(u     ,h     ){
 if(!on()||!u||u.vehicle)return;
 const p=beside(u,.25,1.2);
 addItem(this,{kind:'mag',weaponId:u.weaponId||null,x:p.x,y:p.y,angle:p.angle,n:0,size:(W[u.weaponId]&&W[u.weaponId].magazine)||0,from:u.id,state:'empty',why:'mag'});
 KM.stats.dropped.mag++;
};
/* (Using it 7.233) hands.ts: the empty of a change kept, in his dump pouch (the change's 'dump' step) */
P.kitDumpMag=function(u     ,h     ){
 if(!on()||!u||u.vehicle)return;
 (u.dumped||(u.dumped=[])).push({rounds:0,size:(W[u.weaponId]&&W[u.weaponId].magazine)||0,w:u.weaponId||null});
 KM.stats.dumped=(KM.stats.dumped||0)+1;
};
/* hands.js (Fixes 6.7.6, S.fumbleModel): a full magazine knocked out of his fingers at the well, at his feet; a man left
   with no other picks it up (kitSeekGun's loose magazine of his own round) */
P.kitDropFumbled=function(u     ,n     ){
 if(!on()||!u||u.vehicle||!(n>0))return;
 const p=beside(u,.3,.9);
 addItem(this,{kind:'mag',weaponId:u.weaponId||null,x:p.x,y:p.y,angle:p.angle,n,size:(W[u.weaponId]&&W[u.weaponId].magazine)||0,from:u.id,state:'lying',why:'fumble'});
 KM.stats.dropped.fumble=(KM.stats.dropped.fumble||0)+1;
};
/* (The trial) His pistol leaves his hand for his hands' other acts (handle.ts gunToHand: held as a thing, then thrown): a
   pistol that is his only gun, or his sidearm in his hand. It goes on the ground's list now, as when it falls with him
   (things.ts gives it its body, which it follows), and he is without it until it is taken up. -> the item, or null */
P.kitLetGoGun=function(u     ,why     ){
 if(!on()||!u||u.vehicle||u.zombie)return null;
 const K=this.kitInit(u),sec=u.activeSlot==='secondary',H=S.handsHeld(u),pri=sec?u.primaryWeapon:u;
 const item=(id     ,n     ,slot     )=>{const it=addItem(this,{kind:'pistol',weaponId:id,x:u.x,y:u.y,angle:u.angle||0,n:n||0,size:(W[id]&&W[id].magazine)||0,from:u.id,state:'lying',why:why||'thrown'});K[slot]=it.id;return it;};
 let it=null;
 if(!sec&&pri&&pri.weaponId&&isPistolW(pri.weapon,pri.weaponId)&&K.longDown==null)it=item(pri.weaponId,pri.rounds,'longDown');
 else if(sec&&H.pistol==='hand'&&u.weaponId&&K.pistolDown==null)it=item(u.weaponId,u.rounds,'pistolDown');
 if(it)KM.stats.dropped[it.why]=(KM.stats.dropped[it.why]||0)+1;
 return it;
};

/* (In both hands 7.206) His long gun out of his hands for his hands' other acts (handle.ts weaponThrow: held as a thing,
   then thrown): onto the ground's list as a rifle let fall is, and he is without it until it is taken up. -> the item */
P.kitLetGoLong=function(u     ,why     ){if(!on()||!u||u.vehicle||u.zombie||u.activeSlot==='secondary')return null;return dropLong(this,u,why||'thrown');};
/* (Each hand) A gun his own hands hold (grips.ts: one he took out of his kit with V, or one he took off the ground with
   his hands) back into his kit at once: it is in his hands already, so no stoop and no reach, only what taking up a
   gun is (takeUp: its rounds, its magazines, his own put by if they do not fit). His long gun out of his kit, a long gun
   or a pistol that is his only gun; his sidearm out, his own pistol back in its place. -> true, or false (not a gun, not
   one his kit has room for: he has his own already) */
P.kitTakeNow=function(u     ,it     ){
 if(!on()||!u||!it||u.vehicle||u.zombie||!this.groundItems||!this.groundItems.includes(it))return false;
 const K=this.kitInit(u);
 if(it.kind==='pistol'&&K.pistolDown===it.id){
  const side=u.activeSlot==='secondary'?u:u.sidearm;
  if(!side||!takeItem(this,it))return false;
  K.pistolDown=null;side.rounds=it.n|0;
  const H=u._handsHeld;if(H&&u.activeSlot==='secondary')H.pistol='hand';
  this.log&&this.log('KIT',nameOf(this,u)+' has his pistol back in his hand.');
  return true;
 }
 if((it.kind!=='long'&&it.kind!=='tube'&&it.kind!=='pistol')||K.longDown==null)return false;
 const h     ={arg:{item:it,why:'his hands'},T1:this.time||0};
 takeUp(this,u,h);
 if(h.failed)return false;
 const H=u._handsHeld;if(H&&u.activeSlot!=='secondary')H.long='hand';
 return true;
};

/* ---- the step: a rifle let go in a fight lies where it fell --------------------------------------------------------- */
/* melee-contact.js marks what leaves a man's hands (u._mfDrop: snapped, or the tendons cut); his rifle (its butt or
   its bayonet) is a gun on the ground now. Other objects keep melee.js's own drop list, which the minds pick up. */
const baseStep=P.step;
P.step=function(dt     ){
 if(on()&&!this.result&&this.tick%15===7){
  for(const u of this.units){
   const d=u._mfDrop;if(!d||u.zombie||u.vehicle)continue;
   const K=u.kit;if(K&&d.at<=K.dropSeen)continue;
   const k=this.kitInit(u);k.dropSeen=d.at;
   if((d.key==='riflebutt'||d.key==='bayonet')&&u.activeSlot!=='secondary'&&u.alive)dropLong(this,u,'melee');
  }
 }
 return baseStep.call(this,dt);
};

/* ---- a weapon he picked up is his weapon (weapons.js asks this list on every spec) ------------------------------------ */
const baseOpt=P.weaponOptions;
P.weaponOptions=function(u     ){
 const K=u&&u.kit;
 if(K&&K.gun&&KM.on===true&&u.activeSlot!=='secondary')return[K.gun];
 return baseOpt.call(this,u);
};
/* How well he knows a weapon: the one he had, or one his own side carries, fully; another army's by his handling, as a
   trained man has handled the other side's rifle and an untrained one has not (EST). */
function knowOf(sim     ,u     ,id     ){
 if(id===u.weaponId||u.kit&&u.kit.own===id||u.primaryWeapon&&u.primaryWeapon.weaponId===id)return 1;
 for(const v of sim.units)if(v.team===u.team&&!v.civilian&&!v.zombie&&!v.vehicle&&(v.weaponId===id||v.primaryWeapon&&v.primaryWeapon.weaponId===id))return 1;
 const k=sim.skill?sim.skill(u,'handling'):.5;
 return clamp(.25+.55*k,0,.85);
}
P.kitKnows=function(u     ,id     ){return knowOf(this,u,id);};
const fits=(a     ,b     )=>!!(a&&b&&a.magazine===b.magazine&&a.caliber===b.caliber);
/* Kit 6.7.3: a man takes only magazines of his own round (a pistol's seventeen is not a rifle's thirty). */
P.kitFits=function(a     ,b     ){
 if(!a||!b)return false;
 const wa=W[(a.activeSlot==='secondary'&&a.primaryWeapon?a.primaryWeapon:a).weaponId],wb=W[(b.activeSlot==='secondary'&&b.primaryWeapon?b.primaryWeapon:b).weaponId];
 return !wa||!wb||!wa.caliber||!wb.caliber||wa.caliber===wb.caliber;
};
/* Rounds he could fire now: in the gun, in his pouches, his pistol's. */
function usable(sim     ,u     ){
 if(u.noFirearm)return false;
 const K=u.kit,sec=u.activeSlot==='secondary',pri=sec?u.primaryWeapon:u;
 const longOk=pri&&!u.primaryBroken&&!(K&&K.longDown!=null)&&((pri.rounds||0)>0||((sec?pri.magazines:u.magazines)||[]).some((m     )=>m.rounds>0));
 const sd=sec?u:u.sidearm;
 const pisOk=!!sd&&!(K&&K.pistolDown!=null)&&((sd.rounds||0)>0||(sd.reserveRounds||0)>0||(sd.magazines||[]).some((m     )=>m.rounds>0));
 return !!(longOk||pisOk);
}
const bandOf=(sim     ,u     )=>{const k=sim.skill?sim.skill(u,'handling'):.5;return k<.4?'untrained':k<.7?'trained':'elite';};
const nameOf=(sim     ,u     )=>sim.ensurePerson&&sim.ensurePerson(u)&&sim.ensurePerson(u).name||u.squad||'A man';

/* ---- the acts' times, by his skill band (the measures read these) --------------------------------------------------- */
const baseHS=P.handsStart;
P.handsStart=function(u     ,act     ,arg     ){
 const T=baseHS.call(this,u,act,arg);
 if(T>0&&on()){
  const b=bandOf(this,u),A=KM.stats.T[act]||(KM.stats.T[act]={});const r=A[b]||(A[b]=[0,0]);r[0]++;r[1]+=T;
 }
 return T;
};

/* ---- the acts' step ends, ends and aborts (hands.js calls these) ---------------------------------------------------- */
const baseThrow=P.throwGrenade;
P.kitStepEnd=function(u     ,h     ,s     ){
 const a=h.arg||{};
 switch(s.fx){
  case 'out':h.kitOut=true;break;
  case 'pin':h.armed=true;break;
  case 'throw':{
   /* grenades.js's throw, from where he is now: the arc, the aim, the call and the count are all its own */
   const ok=baseThrow.call(this,u,a.at,a.kind);
   if(ok){h.thrown=true;KM.stats.thrown++;}
   /* not facing it yet (senses.js turns a man to throw): he turns, the grenade armed in his hand, and throws then */
   else if((h.tries||0)<3&&u.alive&&!u.incapacitated){
    h.tries=(h.tries||0)+1;u._turnTo=CinderDMath.atan2(a.at.y-u.y,a.at.x-u.x);u._turnUntil=this.time+.5;
    const st=Object.assign({},s,{ph:'turn',T:.3,t0:this.time,t1:this.time+.3,look:false,n:0});
    h.steps.push(st);h.T1=st.t1;u.switchUntil=Math.max(u.switchUntil||0,h.T1);u.cooldown=Math.max(u.cooldown||0,h.T1-this.time);
    KM.stats.turns=(KM.stats.turns||0)+1;
   }
   else{KM.stats.throwFailed++;
    if(LD.on===true&&h.armed&&(!u.alive||u.incapacitated)){this.kitAbort(u,h);LD.stats.dropped++;}
    else if(LD.on===true&&h.armed){LD.stats.pinBack++;this.log&&this.log('KIT',nameOf(this,u)+' cannot get the throw away: the pin goes back in.');}
    h.kitOut=false;}
   break;
  }
  case 'inHand':{const K=this.kitInit(u);K.hand=h.act;K.blowAt=this.time;KM.stats.inHand[h.act]=(KM.stats.inHand[h.act]||0)+1;break;}
  case 'fixed':u.bayonetFixed=true;if(BY.on===true)this.kitInit(u).bayOwn=true;break;
  case 'unfixed':u.bayonetFixed=false;h.kitOut=true;break;
  case 'stowed':{if(a.what!=='bayonet'){const K=this.kitInit(u);K.hand=null;}h.kitOut=false;break;}
  case 'tubeAway':this.kitInit(u).tubeStowed=true;break;
  case 'tubeUp':{if(u.kit)u.kit.tubeStowed=false;KM.stats.tubes++;break;}
  case 'aid':{
   /* a tourniquet used is gone from the vest: his own, or the casualty's if he has none */
   KM.stats.aids++;
   if(a.tq){const K=this.kitInit(u);if(K.tq>0)K.tq--;else{const p=a.patient!=null?this.unitById(a.patient):null;if(p){const Kp=this.kitInit(p);if(Kp.tq>0)Kp.tq--;}}}
   break;
  }
  case 'strip':{
   /* still at the body (as 'pass' asks the taker still there): one walked off mid-strip took magazines from 5 m */
   const body=a.body,n=body&&!body.alive&&dist(u,body)<KM.pass*2?this.stripCasualty(u,body,1,'act'):0;
   if(n){h.moved=(h.moved||0)+n;KM.stats.stripMags+=n;}
   break;
  }
  case 'pass':{
   /* handed across: the taker still there to take it, or it falls between them */
   const t=a.to;
   if(t&&t.alive&&!t.incapacitated&&dist(u,t)<KM.pass*2){const n=this.crossLevel(u,t,1,'act');if(n){h.moved=(h.moved||0)+n;KM.stats.passMags+=n;}}
   else{
    const pool=(u.spareMagazines&&u.spareMagazines.length?u.spareMagazines:u.magazines)||[],m=pool.find((x     )=>x.rounds>0);
    if(m){pool.splice(pool.indexOf(m),1);this.syncReserve&&this.syncReserve(u);const p=beside(u,.4,.3);
     addItem(this,{kind:'mag',weaponId:u.weaponId||null,x:p.x,y:p.y,angle:p.angle,n:m.rounds,size:m.size,from:u.id,state:'lying',why:'pass'});KM.stats.dropped.pass++;}
   }
   break;
  }
  case 'discard':{const it=dropLong(this,u,'discard');if(it)h.discarded=it.id;break;}
  case 'take':takeUp(this,u,h);break;
  case 'mag':{
   /* a magazine out of a weapon left lying, or one lying loose */
   const it=a.item&&this.groundItems&&this.groundItems.includes(a.item)&&dist(u,a.item)<KM.pass*2?a.item:null;
   const pouch=u.activeSlot==='secondary'&&u.primaryWeapon?(u.primaryWeapon.magazines||(u.primaryWeapon.magazines=[])):u.magazines;
   if(it&&it.n>0&&pouch){if(!(this.armsPocket&&this.armsPocket(u,it)))pouch.push({rounds:it.n,size:it.size||this.magazineSize(u)});it.n=0;if(it.kind==='mag')takeItem(this,it);this.syncReserve&&this.syncReserve(u);h.moved=(h.moved||0)+1;}
   break;
  }
  case 'crate':{
   const pt=a.point;
   if(pt&&this.resupplyAt(u,pt,null,'act')){
    const L=LOADS()[u.weapon]||LOADS().RIFLE;
    /* (Square 7.69: with the stock on, the fill took off the box exactly what it gave) */
    if(pt.rounds!==undefined&&!(S.stockModel&&S.stockModel.on===true))pt.rounds=Math.max(0,pt.rounds-(L.carried*this.magazineSize(u)));
    KM.stats.crates++;u.intent='Replenishing at the resupply point';
   }
   break;
  }
 }
};
/* The weapon off the ground is now his: its rounds, its magazines (his own if they fit, else put by), its list. */
function takeUp(sim     ,u     ,h     ){
 const a=h.arg||{},it=a.item;
 /* (Quarters) somebody has had it from under his hand: that step's end wrote a gun into it all the same (hands.ts
    endStep), and he was drawn, and struck, with one he had not got */
 if(!it||!takeItem(sim,it)){h.failed=true;const H=u._handsHeld;if(H&&u.kit&&u.kit.longDown!=null&&u.activeSlot!=='secondary')H.long='none';return;}
 if(sim.armsTaking)sim.armsTaking(u,it);   // (Quarters 7.424) a pistol in his hand goes to its holster first (floor-arms.ts)
 const K=sim.kitInit(u),w=W[it.weaponId],sec=u.activeSlot==='secondary';
 if(K.own==null)K.own=sec&&u.primaryWeapon?u.primaryWeapon.weaponId:u.weaponId;
 const before=!usable(sim,u)||u.primaryBroken||K.longDown!=null;
 const prev=W[sec&&u.primaryWeapon?u.primaryWeapon.weaponId:u.weaponId];
 if(sec&&u.primaryWeapon){
  /* he was on his pistol (his rifle broken): the new one becomes his primary and he is on it */
  const pw=u.primaryWeapon;
  if(!fits(prev,w)){K.mags={cal:prev&&prev.caliber,size:prev&&prev.magazine,list:(pw.magazines||[]).slice()};pw.magazines=[];}
  pw.weaponId=it.weaponId;pw.rounds=it.n|0;pw.reloadUntil=0;pw.cooldown=0;pw.stowedAt=sim.time;
  u.primaryBroken=false;if(u.stoppage&&(u.stoppage.slot||'primary')==='primary')u.stoppage=null;
  K.gun=it.weaponId;K.longDown=null;
  sim._handsInstant=true;try{sim.switchWeapon(u,'primary');}finally{sim._handsInstant=false;}
  const H=u._handsHeld;if(H){H.pistol='holster';H.long='hand';}
 }else{
  if(!fits(prev,w)){K.mags={cal:prev&&prev.caliber,size:prev&&prev.magazine,list:(u.magazines||[]).slice()};u.magazines=[];}
  K.gun=it.weaponId;K.longDown=null;
  u.weaponId=it.weaponId;u.rounds=it.n|0;
  u.primaryBroken=false;if(u.stoppage&&(u.stoppage.slot||'primary')==='primary')u.stoppage=null;
 }
 /* Fixes 6.7.6 review (bayonetModel): the bayonet is the rifle's. One on the rifle off the ground is on it in his hands;
    his own, if it was, is his again (his blade back). None on it, none fixed, whatever was on the rifle he had. */
 if(BY.on===true){
  u.bayonetFixed=!!(it.bayonet&&BY.gun[it.weaponId]);
  K.bayOwn=u.bayonetFixed?it.bayOf===u.id:null;
  if(u.bayonetFixed&&it.bayOf===u.id)K.blade=1;
 }
 /* what he put by that fits this one comes back into his pouches */
 const M=K.mags;if(M&&w&&M.cal===w.caliber&&M.size===w.magazine&&u.magazines){for(const m of M.list)u.magazines.push(m);K.mags=null;}
 u.reloadUntil=0;u.burstRemaining=0;u.aimTarget=null;u.aimReady=0;u.barrelHeat=0;u.fouling=0;
 if(sim.barrelTaken)sim.barrelTaken(u,it.weaponId,it.hot);
 u.switchUntil=Math.max(u.switchUntil||0,h.T1);u.cooldown=Math.max(u.cooldown||0,h.T1-sim.time);
 if(sim.armsTaken)sim.armsTaken(u,it);
 sim.syncReserve&&sim.syncReserve(u);u.ammoReported=null;
 KM.stats.pickups++;const why=a.why||'other';KM.stats.pickWhy[why]=(KM.stats.pickWhy[why]||0)+1;
 const b=bandOf(sim,u);KM.stats.pickBand[b]=(KM.stats.pickBand[b]||0)+1;
 if(before)KM.stats.rearmed++;
 h.took=true;
 sim.log&&sim.log('KIT',nameOf(sim,u)+' picks up '+(it.from===u.id?'his own ':'a ')+(w?w.name:'weapon')+(it.n>0?' ('+it.n+' rounds in it)':' (empty)')+'.');
}
P.kitDone=function(u     ,h     ){
 const a=h.arg||{};
 if(h.act==='strip'&&h.moved){KM.stats.strips++;this.log&&this.log('AMMUNITION',nameOf(this,u)+' takes '+h.moved+' magazines from a casualty');}
 if(h.act==='pass'&&a.give&&h.moved){this.log&&this.log('AMMUNITION',nameOf(this,u)+' passes '+h.moved+' magazines to '+nameOf(this,a.to));}
 /* a grenade a pair carrier had in his hands when the lift began (hands.js leaves it to be thrown): his rifle goes on
    its sling now, as hands.js has every pair carrier's first, and the lift waits for it */
 if(h.act==='grenade'){
  const lead=u.dragging!=null?u:u.carryingFor!=null?this.unitById(u.carryingFor):null;
  if(lead&&lead.carryMethod==='pair'&&u.activeSlot!=='secondary'&&!u.noFirearm&&!isPistolW(u.weapon,u.weaponId)&&
   !isTubeW(u.weapon,u.weaponId)&&(!u._handsHeld||u._handsHeld.long==='hand')){
   const T=this.handsStart(u,'sling');if(T>0)lead.liftUntil=Math.max(lead.liftUntil||0,this.time)+T;
  }
 }
};
/* Cut short. A grenade out with its pin pulled falls live at his feet; out with the pin in, it falls as it is. A knife
   or spade out of its place is in his hand. A rifle put down and not yet another taken up leaves him without one. */
P.kitAbort=function(u     ,h     ){
 const a=h.arg||{},t=this.time;
 if(h.act==='grenade'&&h.kitOut&&!h.thrown){
  const kind=a.kind||'FRAG',L=u.grenadeLoad;
  if(L&&L[kind]>0){L[kind]--;u.grenades=(L.FRAG||0)+(L.HE||0);u.smokeCharges=L.SMOKE||0;}
  if(h.armed){
   const K=S.grenadeKinds&&S.grenadeKinds[kind];
   const fuse=K&&!K.impact&&K.fuse?t+K.fuse[0]:null;   // the spoon flies as his hand opens: the fuse's shortest (EST)
   (this.grenades||(this.grenades=[])).push({kind,x:u.x,y:u.y,z:(this.heightAt?this.heightAt(u.x,u.y)||0:0)+.3,vx:0,vy:0,vz:0,fuseAt:fuse,
    owner:u.id,team:u.team,bounces:0,rest:false,warned:false,born:t,spin:0});
   KM.stats.live++;
   this.log&&this.log('KIT',nameOf(this,u)+' is hit with a live grenade in his hand. It falls at his feet.');
  }else{const p=beside(u,.3,.7);addItem(this,{kind:kind==='SMOKE'?'smoke':'grenade',weaponId:null,x:p.x,y:p.y,angle:p.angle,n:1,size:1,from:u.id,state:'lying',why:'abort'});}
 }
 if((h.act==='knife'||h.act==='spade')&&h.kitOut){const K=this.kitInit(u);K.hand=h.act;}
 /* Fixes 6.7.6 review (bayonetModel): a bayonet out of its sheath and not on the muzzle (going on, or coming off) is a
    knife in his hand, as a knife drawn is; it went back into the sheath by itself */
 if(BY.on===true&&(h.act==='bayonet'||h.act==='stow'&&a.what==='bayonet')&&h.kitOut&&!u.bayonetFixed){const K=this.kitInit(u);if(K.blade)K.hand='knife';}
 if(h.act==='pickup'&&h.discarded!=null&&!h.took){const K=this.kitInit(u);K.longDown=h.discarded;const H=u._handsHeld;if(H)H.long='none';}
};

/* ---- the grenade: out of its pouch and armed before grenades.js throws it ------------------------------------------- */
/* Still in his hands: throwGrenade answers yes at the act's start, a second and a half before grenades.js throws it.
   Whoever times from the throw (cqc.js's entry on the bang, mode-trench.js's rush) times from its release, this act's
   end; timed from the yes, the stack went in and the bombers went round with the grenade still in his hand. */
P.grenadeInHand=function(u     ){return on()&&!!(u&&u.hands&&u.hands.act==='grenade');};
P.throwGrenade=function(u     ,at     ,kind     ){
 if(!on()||!u||!u.alive||u.vehicle||u.zombie||u.mounted||this.time===0||!at)return baseThrow.apply(this,arguments);
 if(busy(u))return u.hands.act==='grenade';
 this.initGrenades(u);
 kind=kind||this.bestLethal(u,at);
 if(!kind||!(this.grenadeCount(u,kind)>0))return false;
 const K=S.grenadeKinds[kind];if(!K||dist(u,at)>(this.throwReach?this.throwReach(u,kind):K.range)*1.05)return false;
 /* no arc from where he is (prone, a ceiling): grenades.js says no at once, as before, or posts it round a frame */
 if(!this.grenadeArc(u,at,kind))return baseThrow.apply(this,arguments);
 /* a man turns to throw (senses.js): not facing it, he turns now and it is decided again when he does, as before */
 if(u.facing!=null){const b=CinderDMath.atan2(at.y-u.y,at.x-u.x);let o=b-u.facing;while(o>Math.PI)o-=2*Math.PI;while(o<-Math.PI)o+=2*Math.PI;
  if(Math.abs(o)>1.2)return baseThrow.apply(this,arguments);}
 /* the chain's own refusals (devices.js's economy, hunters.js's snatch) are asked now, as when it left at once: asked
    only at the act's end, a drill already told "thrown" never tried its next kind. grenades.js's throw waits. */
 this._kitAsk=true;let yes;try{yes=baseThrow.call(this,u,at,kind);}finally{this._kitAsk=false;}
 if(!yes)return false;
 if(this.handsStart(u,'grenade',{kind,at:{x:at.x,y:at.y}})>0){
  /* he turns to where it is going while his hands get it ready */
  u._turnTo=CinderDMath.atan2(at.y-u.y,at.x-u.x);u._turnUntil=u.hands.T1;
  u.grenadeAt=u.hands.T1+S.grenadeHandling.cooldown;
  this.claimGrenadeTarget(at);
  return true;
 }
 return baseThrow.apply(this,arguments);
};

/* ---- the first-aid kit out before the care ---------------------------------------------------------------------------- */
const baseCare=P.casualtyCare;
P.casualtyCare=function(u     ){
 const before=u&&u.treating;
 const r=baseCare.apply(this,arguments);
 if(r&&on()&&u&&u.treating!=null&&before==null&&!busy(u)&&u.alive&&(soldier(u)||u.police)){
  const self=u.treating===u.id,tq=/ourniquet/.test(u.treatTier||''),intent=u.intent;
  const arg     ={self,tq,patient:self?null:u.treating};
  /* (Fixes 6.7.6, the drawing only: kit-draw.js bends him to the height of the man he is treating) */
  if(!self&&S.kitReachModel&&S.kitReachModel.on===true)arg.patientU=this.unitById(u.treating)||null;
  /* (A mate's hands 7.251) a medic's wound packing comes out of his bag, reached where it is on him (mate-hands.ts); his
     own aid kit for the rest */
  const Tb=!self&&u.treatTier==='medic'&&this.bagCareStart?this.bagCareStart(u,arg):0;
  const T=Tb>0?Tb:this.handsStart(u,'aid',arg);
  if(T>0){u.treatUntil+=T;u.intent=intent;}
 }
 return r;
};

/* ---- the magazines: taken from a body, handed across, filled at the boxes (ammunition.js decides) -------------------- */
P.kitStripStart=function(u     ,body     ){
 if(!on()||busy(u)||!body||!body.magazines)return 0;
 const mags       =[];body.magazines.forEach((m     ,k     )=>{if(m.rounds>0)mags.push({k,rounds:m.rounds});});
 if(!mags.length)return 0;
 const T     =this.handsStart(u,'strip',{body,mags,own:(u.magazines||[]).length,weaponId:body.weaponId||null});
 if(T>0)u.path=[];   // knelt at it, as for a hand-across or a magazine off the ground
 return T;
};
P.kitPassStart=function(giver     ,taker     ,n     ){
 if(!on()||!giver||!taker||giver.hands||taker.hands||!(n>0))return 0;
 const pool=(giver.spareMagazines&&giver.spareMagazines.length?giver.spareMagazines:giver.magazines)||[];
 const r=(pool.find((m     )=>m.rounds>0)||{}).rounds||0;
 const garg={give:true,to:taker,n,own:(giver.magazines||[]).length,rounds:r};
 const gs=this.handsPlan(giver,'pass',garg);if(!gs)return 0;
 let c=0;const ends=[];for(const s of gs){c+=s.T;if(s.fx==='pass')ends.push(c);}
 const T=this.handsStart(giver,'pass',garg);if(!(T>0))return 0;
 /* both stand for it */
 giver.path=[];taker.path=[];
 this.handsStart(taker,'pass',{give:false,from:giver,n,own:(taker.magazines||[]).length,rounds:r,ends});
 giver.intent='Passing magazines to '+nameOf(this,taker);
 taker.intent='Taking magazines from '+nameOf(this,giver);
 KM.stats.passes++;
 return T;
};
/* The taker's side: close enough, the giver hands them over; further, he goes to him first. */
P.kitTakeFrom=function(u     ,giver     ,limit     ,why     ){
 const n=this.crossCount(giver,u,limit);if(!n)return false;
 if(dist(u,giver)>KM.pass){
  u.commitUntil=0;
  this.assignTactical(u,{x:giver.x,y:giver.y},why==='bearer'?'Going to the ammunition bearer':'Going to the man beside him for magazines');
  return !!(u.path&&u.path.length);
 }
 return this.kitPassStart(giver,u,n)>0;
};
/* The bearer's side (supplyRun). */
P.kitGiveTo=function(u     ,needy     ,limit     ){
 const n=this.crossCount(u,needy,limit);if(!n)return false;
 if(dist(u,needy)>KM.pass){u.commitUntil=0;this.assignTactical(u,{x:needy.x,y:needy.y},'Carrying ammunition forward to '+nameOf(this,needy));return true;}
 if(this.kitPassStart(u,needy,n)>0){u.intent='Issuing ammunition forward';return true;}
 return false;
};
/* At the boxes: as many magazines as he is short and the part-used ones swapped for full, each by hand; the fill
   (resupplyAt) is at the end. */
P.kitCrateStart=function(u     ,point     ){
 if(!on()||busy(u)||!u.magazines)return 0;
 const size=this.magazineSize(u),L=LOADS()[u.weapon]||LOADS().RIFLE;
 const n=Math.max(0,L.carried-u.magazines.length)+u.magazines.filter((m     )=>m.rounds<size).length;
 if(n<=0)return 0;
 return this.handsStart(u,'mags',{n:Math.min(n,L.carried),crate:true,point,own:u.magazines.length,rounds:size});
};

/* ---- a weapon lying: who goes for it ---------------------------------------------------------------------------------- */
/* He sees it if nothing stands between his eye and it, within how far he would go for it. */
function seesIt(sim     ,u     ,it     ){
 if(it.from===u.id)return true;    // his own, where he let it go
 if(!sim.ray)return true;
 return !sim.ray(sim.eyeAt(u,{x:0,y:0,z:0}),{x:it.x,y:it.y,z:(it.z||0)+.15});   // from his eye (operations.js eyeAt)
}
/* How far a man will go for a weapon: the less he sees of the enemy and the less he is shot at, the further (EST). */
function reachFor(u     ){
 if((u.suppression||0)>.5)return KM.lookFire;
 return u.seen&&u.seen.length?KM.lookSeen:KM.look;
}
/* The best weapon lying within his reach that would give him rounds to fire: rounds in it, and his own magazines or
   the dead owner's beside it if they fit; nearer is better, and every magazine's worth is worth KM.worth metres. */
P.kitSeekGun=function(u     ,why     ){
 if(!on()||busy(u)||!soldier(u))return false;
 if(this.scatter)return false;   // (Quarters 7.424) where arms are scattered he goes by what he has seen lying (seek-arms.ts)
 const L=this.groundItems;if(!L||!L.length)return false;
 const role=roleOf(u),R=reachFor(u),sec=u.activeSlot==='secondary';
 if(sec&&!u.primaryBroken&&!(u.kit&&u.kit.longDown!=null)&&!priDry(u))return false;   // on his pistol by choice: not now
 const mine=W[(sec&&u.primaryWeapon?u.primaryWeapon:u).weaponId];
 const ownRounds=((sec&&u.primaryWeapon?u.primaryWeapon.magazines:u.magazines)||[]).reduce((n     ,m     )=>n+m.rounds,0);
 let best=null,bs=Infinity;
 for(const it of L){
  /* a loose magazine of his own round (one let fall between two men) */
  if(it.kind==='mag'){
   if(!(it.n>0)||!mine||!W[it.weaponId]||W[it.weaponId].caliber!==mine.caliber||(it.size||0)!==mine.magazine)continue;
   const d=Math.hypot(it.x-u.x,it.y-u.y);if(d>R)continue;
   const s=d-it.n/(mine.magazine||30)*KM.worth;if(s>=bs||!seesIt(this,u,it))continue;
   bs=s;best=it;continue;
  }
  if(it.kind!=='long'&&it.kind!=='tube')continue;
  if((it.kind==='tube')!==(role==='AT'))continue;
  if(it.state==='broken')continue;
  const w=W[it.weaponId];if(!w||w.natures||it.kind==='long'&&w.magazine>40)continue;
  if(it.claim!=null&&it.claim!==u.id&&this.time<(it.claimUntil||0))continue;
  const d=Math.hypot(it.x-u.x,it.y-u.y);if(d>R)continue;
  let rounds=it.n|0;
  if(fits(mine,w))rounds+=ownRounds;
  const owner=it.from!=null&&it.from!==u.id?this.unitById(it.from):null;
  if(owner&&!owner.alive&&owner.magazines&&Math.hypot(owner.x-it.x,owner.y-it.y)<3&&fits(W[owner.weaponId],w))for(const m of owner.magazines)rounds+=m.rounds;
  if(rounds<=0)continue;
  const s=d-Math.min(rounds,4*(w.magazine||30))/(w.magazine||30)*KM.worth;
  if(s>=bs||!seesIt(this,u,it))continue;
  bs=s;best=it;
 }
 if(!best)return false;
 const d=Math.hypot(best.x-u.x,best.y-u.y);
 if(d<=1.2){
  const H=S.handsHeld(u),hasLong=!!longOf(u)&&!(u.kit&&u.kit.longDown!=null)&&H.long!=='none';
  if(best.kind==='mag'){
   const pouch=(sec&&u.primaryWeapon?u.primaryWeapon.magazines:u.magazines)||[];
   const T=this.handsStart(u,'mags',{n:1,item:best,own:pouch.length,rounds:best.n,weaponId:best.weaponId});
   if(T>0){u.path=[];u.intent='Picking up a magazine';return true;}
   return false;
  }
  /* a gun that takes his own magazines: its magazine out and into his pouch, and his own gun kept */
  if(hasLong&&!u.primaryBroken&&fits(mine,W[best.weaponId])&&best.n>0){
   const T=this.handsStart(u,'mags',{n:1,item:best,fromGun:true,know:knowOf(this,u,best.weaponId),own:((sec&&u.primaryWeapon?u.primaryWeapon.magazines:u.magazines)||[]).length,rounds:best.n,weaponId:best.weaponId});
   if(T>0){u.path=[];u.intent='Taking the magazine out of a rifle on the ground';return true;}
   return false;
  }
  const T=this.handsStart(u,'pickup',{item:best,discard:hasLong,know:knowOf(this,u,best.weaponId),kneel:!!(u.seen&&u.seen.length)||(u.suppression||0)>.3,why});
  if(T>0){u.path=[];u.intent=best.from===u.id?'Picking his rifle up':'Picking up a weapon off the ground';return true;}
  return false;
 }
 best.claim=u.id;best.claimUntil=this.time+12;
 u.commitUntil=0;
 this.assignTactical(u,{x:best.x,y:best.y},best.from===u.id?'Going back for his rifle':'Going for a weapon on the ground');
 if(u.path&&u.path.length){u.errand={until:this.time+8,at:{x:best.x,y:best.y},why:u.intent};return true;}
 return false;
};

/* ---- the knife and the spade ------------------------------------------------------------------------------------------ */
/* What he takes out to fight by hand, once he has no gun that will fire: an engineer his spade (off his pack, in time),
   anyone else his knife. While his gun works he strikes with what is in his hands: the spade drawn for every blow and
   put back in every lull had an engineer at the relay taking it out and in a dozen times. Nothing while his hands hold
   either already. */
P.kitImplementWanted=function(u     ){
 if(!soldier(u))return null;
 const K=this.kitInit(u);if(K.hand)return null;
 if(roleOf(u)==='ENGINEER'&&K.spade&&!usable(this,u))return 'spade';
 if(K.blade&&!u.bayonetFixed&&!usable(this,u))return 'knife';
 return null;
};
P.kitCloseFight=function(u     ){
 const m=u.melee,K=u.kit;
 if(m&&m.grappledBy!=null)return true;
 if(m&&this.time-(m.lastHit||-99)<KM.lull)return true;
 return !!(K&&this.time-(K.blowAt||-99)<KM.lull);
};
const baseAttack=P.meleeAttack;
P.meleeAttack=function(a     ,d     ){
 if(!on()||!a||a.zombie||!a.alive||a.vehicle||u0(a))return baseAttack.apply(this,arguments);
 if(d&&!d.zombie&&soldier(d))this.kitInit(d);
 const h=a.hands;
 if(h&&(h.act==='spade'||h.act==='knife'))return null;
 const want=!h?this.kitImplementWanted(a):null;
 if(want&&this.handsStart(a,want)>0){if(a.melee)a.melee.nextAt=Math.max(a.melee.nextAt||0,a.hands.T1);return null;}
 if(a.kit&&a.kit.hand)a.kit.blowAt=this.time;
 return baseAttack.apply(this,arguments);
};
const u0=(u     )=>!soldier(u);

/* ---- Fixes 6.7.6: the bayonet (S.bayonetModel) ------------------------------------------------------------------------ */
const byOn=()=>BY.on===true&&on();
const FXS=()=>S.handsFixStats||(S.handsFixStats={});
const trainingOf=(sim     ,u     )=>{const p=sim.ensurePerson?sim.ensurePerson(u):null;return p&&p.training!=null?clamp(+p.training,0,1):.5;};
/* What each man has been told and when he last looked, kept by the battle, not on the man (nothing new on a man). */
function byOf(sim     ,u     ){const M=sim._bay||(sim._bay=new Map());let r=M.get(u.id);if(!r){r={look:0,call:null,why:null,callFor:null};M.set(u.id,r);}return r;}
/* The rifle's balance with the bayonet on, over without it (by gun, once): M the moment his arms hold it up by, I the
   square root of its moment of inertia about his shoulder (the time a swing of the same effort takes grows by it). The
   rifle is taken as a rod of its length about its centre of mass, the bayonet as a point past the muzzle. Melee-arms.js
   has the same mass forward for the thrust: the blade that reaches is the weight he holds out. */
const BAL     ={};
function balance(id     ){
 if(BAL[id]!==undefined)return BAL[id];
 const g=BY.gun[id];if(!g)return BAL[id]=null;
 const m=g[0],L=g[1],c=L*BY.com,b=L+BY.beyond,k=BY.kg,M0=m*c,I0=m*(c*c+L*L/12);
 return BAL[id]={M:(M0+k*b)/M0,I:Math.sqrt((I0+k*b*b)/I0)};
}
S.bayonetBalance=balance;
/* He can: a soldier, his blade in its sheath, his rifle (one with a lug) in his hands, his hands free and nobody on him.
   Not a broken man (he thinks of nothing but getting away: breaking.js), nor one taken, nor one with a casualty by the
   collar or over his shoulder (his hands are the casualty's: medical.js, and hands.js leaves his rifle be for it). */
function canFix(sim     ,u     ){
 if(!soldier(u)||u.bayonetFixed||busy(u)||u.activeSlot==='secondary'||u.mounted||!BY.gun[u.weaponId])return false;
 if(u.broken||u.snatched||u.dragging!=null||u.carryingFor!=null)return false;
 const K=u.kit||kitDefault(u);if(!K.blade||K.hand||K.longDown!=null)return false;
 if(S.handsHeld(u).long!=='hand')return false;
 return !((u.downUntil||0)>sim.time||u.melee&&u.melee.grappledBy!=null);
}
/* The race with the infected he sees coming: each reaches him in its distance over its kind's pace; he kills them in turn,
   an aim and BY.killShots rounds each at his gun's own aim and pause and his hands, a magazine changed when it runs dry.
   The first to reach him before its turn, within as far ahead as he reads the fight (H), is the one he meets by hand:
   the seconds until it does, or Infinity. */
function leakAt(sim     ,u     ,H     ){
 const L=[];
 for(const id of u.seen||[]){
  const v=sim.entity(id);if(!v||!v.alive||!v.zombie||v.incapacitated)continue;
  const d=Math.hypot(v.x-u.x,v.y-u.y);if(d>BY.near)continue;
  const ty=S.zombieTypes&&S.zombieTypes[v.zombie],c=(ty&&ty.speed||.85)*HM.walk;
  if(c>0)L.push(Math.max(0,d-1)/c);
 }
 if(!L.length)return Infinity;
 L.sort((a,b)=>a-b);
 const w=W[u.weaponId];if(!w)return L[0];
 const hf=sim.handlingFactor?sim.handlingFactor(u):1,per=w.aim*hf+BY.killShots*(w.pause||.5);
 let c=Math.max(0,(u.reloadUntil||0)-sim.time),r=u.rounds||0,mi=0;
 const mags=(u.magazines||[]).filter((m     )=>m.rounds>0).length;
 for(const a of L){
  if(a>H)break;
  if(r<BY.killShots){if(mi<mags){c+=w.reload*hf;r=w.magazine||30;mi++;}else return a;}
  c+=per;r-=BY.killShots;
  if(c>a)return a;
 }
 return Infinity;
}
/* Why he would fix it now, or null. On the call, once he has taken it in (a man who never learned the drill does not
   answer it). The race: a man who knows the drill starts only with the time to finish before the first reaches him; one
   who does not starts when he sees it coming, which his short reading of the fight makes late. Nearly out of rounds
   with an enemy close. A call is for the moment it was made for: once his section is past it (no assault, rush or entry
   in hand: callDue and callLate below), or the leader's own recall has run out, it is spent, and a man who could not fix
   then (on his pistol, a casualty on his back, his rifle without a lug) does not fix on it minutes later in a lull. */
function bayonetWhy(sim     ,u     ,b     ){
 const t=sim.time,tr=trainingOf(sim,u),knows=tr>=BY.drill;
 if(b.call!=null){
  const sec=b.callFor&&sim.sectionAI?sim.sectionAI[u.squad]:null;
  if(!knows||t-b.call>BY.recall||b.callFor&&!(sec&&(callDue(sec)||callLate(sec)))){b.call=null;b.callFor=null;}
  else if(t>=b.call+BY.callLag[0]+BY.callLag[1]*(1-tr))return'call';
 }
 const a=leakAt(sim,u,BY.foresight[0]+BY.foresight[1]*tr);
 if(a<Infinity&&(!knows||a>=sim.handsPlanT(u,'bayonet')))return'infected';
 if(u.seen&&u.seen.length){
  let left=u.rounds||0;for(const m of u.magazines||[])left+=m.rounds||0;
  if(left<BY.low*BY.killShots&&nearestSeen(sim,u)<BY.lowNear)return'rounds';
 }
 return null;
}
/* A section's moment for it, from its task's phase: the last cover before an assault (ai-section.js and the trench's
   jumping-off trench, 'assemble'), a bombing party closing on its traverse, a stack at a door. Once started: the assault
   going in, the rush round the traverse, the entry. */
function callDue(sec     ){
 if(sec.phase==='assemble')return'assault';
 if(sec.clear&&sec.clear.phase==='approach')return'bombing';
 const Q=sec.cqc;if(Q&&!Q.done&&Q.target&&(Q.phase==='stack'||Q.phase==='prep'))return'room';
 return null;
}
function callLate(sec     ){
 if(sec.phase==='assault'||sec.phase==='cross')return'assault';
 if(sec.clear&&sec.clear.phase==='rush')return'bombing';
 const Q=sec.cqc;if(Q&&!Q.done&&Q.phase==='entry')return'room';
 return null;
}
/* The leader calls it as drill says, if he knows it: a trained one in the last cover, a lesser one once it has started,
   a novice never. It is heard only if it was said: the section's shout (ai-section.js) refuses one a mate's call has
   just used the moment for, or a net too busy to carry, and then nothing went out; he says it at his next look, and his
   recall starts from the call he made. Heard by the men the shout reaches (its own reach, the section's men on their feet
   and not mounted), less a man whose ears are ringing (devices.js's rule) and a broken man, who hears nothing he could
   use. Each keeps the moment it was for (bayonetWhy lets it lapse with it). */
function leaderCall(sim     ,u     ){
 const sec=sim.sectionAI&&sim.sectionAI[u.squad];if(!sec||!sim.sectionLeader||sim.sectionLeader(u.squad)!==u)return;
 const tr=trainingOf(sim,u);if(tr<BY.drill)return;
 const why=tr>=BY.lead?callDue(sec)||callLate(sec):callLate(sec);if(!why)return;
 const C=sim._bayCall||(sim._bayCall=new Map()),last=C.get(sec.key);
 if(last!=null&&sim.time-last<BY.recall)return;
 const said=sim.shout?sim.shout(sec,u,'FIX BAYONETS!','priority'):null;
 if(!said){const F=FXS();F.bayRefused=(F.bayRefused||0)+1;return;}
 C.set(sec.key,sim.time);
 if(sim.log)sim.log('KIT',(sim.squadCallsign?sim.squadCallsign(sec.key):sec.key)+': "Fix bayonets!" ('+why+')');
 const R=((S.netModel&&S.netModel.voice)||18)*2,t=sim.time;
 const mark=(v     )=>{const b=byOf(sim,v);if(b.call==null||t-b.call>=BY.recall){b.call=t;b.callFor=why;}};
 mark(u);
 for(const v of sim.sectionMembers(sec.key)){
  if(v===u||v.team!==u.team||Math.hypot(v.x-u.x,v.y-u.y)>R)continue;
  if(v.deafUntil&&t<v.deafUntil||v.broken)continue;
  mark(v);
 }
 const F=FXS();F.bayCalls=(F.bayCalls||0)+1;(F.bayCallWhy||(F.bayCallWhy={}))[why]=((F.bayCallWhy||{})[why]||0)+1;
}
/* a call heard: leaderCall's, for one man (tests, a player's own call) */
P.kitBayonetHeard=function(u     ,t     ){if(!byOn()||!u)return;const b=byOf(this,u);if(b.call==null)b.call=t!=null?t:this.time;b.look=0;};
P.kitBayonetLook=function(u     ){
 if(!byOn()||!soldier(u))return false;
 const t=this.time,b=byOf(this,u);
 if(t<b.look)return false;
 b.look=t+BY.every;
 leaderCall(this,u);
 if(!canFix(this,u))return false;
 const why=bayonetWhy(this,u,b);if(!why)return false;
 if(!(this.handsStart(u,'bayonet',{why})>0))return false;
 b.why=why;b.call=null;b.callFor=null;
 const F=FXS();(F.bayStart||(F.bayStart={}))[why]=((F.bayStart||{})[why]||0)+1;
 return true;
};
/* The cost: the longer moment in his arms (his aimed spread, by how much of it his arms are, by posture), and the heavier
   swing onto each new mark (the aim weapons.js starts, longer by I). His knife is on his rifle: in the close fight the
   rifle is a bayonet (melee-arms.js, u.bayonetFixed). */
const baseSpecK=P.weaponSpec;
P.weaponSpec=function(u     ,need     ){
 const w=baseSpecK.apply(this,arguments);
 if(!w||!u||!u.bayonetFixed||u.activeSlot==='secondary'||!byOn()||!S.specNeeds(need,'spread'))return w;
 const f=balance(u.weaponId);
 if(f)w.spread*=1+(BY.hold[u.posture==='prone'?'prone':u.posture==='crouch'?'crouch':'stand'])*(f.M-1);
 return w;
};
const baseShootK=P.shoot;
P.shoot=function(u     ,target     ){
 /* (Fixes 6.7.6, launcherKeepModel: what the shot is at, for the gate's take-up off his back) */
 if(LK.on===true&&u&&u.weapon==='AT')this._kitShotAt=target||null;
 if(!(u&&u.bayonetFixed&&u.activeSlot!=='secondary'&&byOn())){
  if(LK.on===true&&u&&u.weapon==='AT'){const n0=this.stats.shots,r=baseShootK.apply(this,arguments);if(this.stats.shots>n0&&on())lkOf(this,u).need=this.time;return r;}
  return baseShootK.apply(this,arguments);
 }
 const a0=u.aimReady,t=this.time,r=baseShootK.apply(this,arguments);
 if(u.aimReady!==a0&&u.aimReady>t){const f=balance(u.weaponId);if(f)u.aimReady=t+(u.aimReady-t)*f.I;}
 return r;
};

/* ---- Fixes 6.7.6: the launcher on his back (S.launcherKeepModel) ------------------------------------------------------- */
/* What the gunner believes, kept by the battle: when he last had a sign of armour (seen, heard, reported to his section),
   when he last needed the launcher (a shot fired or taken it up for one), when he put it on his back. */
function lkOf(sim     ,u     ){const M=sim._lk||(sim._lk=new Map());let r=M.get(u.id);if(!r){r={armour:-1e9,need:-1e9,stowAt:-1e9,look:0};M.set(u.id,r);}return r;}
function lkLook(sim     ,u     ){
 const r=lkOf(sim,u),t=sim.time;
 for(const id of u.seen||[]){const v=sim.entity(id);if(v&&v.vehicle&&v.alive!==false&&v.team!==u.team){r.armour=t;break;}}
 const m=u.memory;if(m&&m.vehicle&&m.time>r.armour)r.armour=m.time;
 if(t>=r.look){
  r.look=t+LK.every;
  const node=sim.commandNet&&sim.commandNet.squads&&sim.commandNet.squads[u.squad];
  if(node&&node.reports)for(const q of node.reports)if(q&&q.vehicle&&t-q.time<LK.report&&q.time>r.armour)r.armour=q.time;
 }
 return r;
}
/* It goes on his back only when he believes no armour is about and expects to carry it there long enough to repay the
   two acts (on and off again) LK.repay times over: for as long as his walk has left to go, and no longer than he has
   already gone without needing it (his best guess at the time to the next need). Slung with three metres of his route
   left, it came off again the moment he stopped. */
function routeLeft(u     ){
 const p=u.path;if(!p||!p.length)return 0;
 let d=Math.hypot(p[0].x-u.x,p[0].y-u.y);for(let i=1;i<p.length;i++)d+=Math.hypot(p[i].x-p[i-1].x,p[i].y-p[i-1].y);
 return d;
}
function tubeMayGo(sim     ,u     ){
 const r=lkLook(sim,u),t=sim.time,tr=trainingOf(sim,u);
 if(t-r.armour<LK.armour[0]+LK.armour[1]*tr)return false;
 const T2=sim.handsPlanT(u,'stow',{what:'tube'})+sim.handsPlanT(u,'tube');
 return Math.min(t-r.need,routeLeft(u)/HM.walk)>=LK.repay*T2;
}
/* It comes off his back for a shot he would fire (weapons.js's own rule: not on the move at more than 25 m, nor past its
   range; armour always), not for every shot the battle offers him: an area to suppress on the move had it up and down
   each second. */
function tubeShotWanted(sim     ,u     ){
 const tg=sim._kitShotAt;if(!tg)return false;
 if(tg.vehicle)return true;
 const d=Math.hypot(tg.x-u.x,tg.y-u.y),w=W[u.weaponId];
 if(u.path&&u.path.length&&d>25&&!u.rakeFiring)return false;
 return !(w&&d>w.range);
}

/* ---- the gate before a shot (hands.js handsGate, a man with kit) ------------------------------------------------------ */
/* Nothing in his hands to shoot (his rifle on the ground or put down); a knife or spade out, put back first unless he is
   still in the fight; a launcher on his back, taken off it; otherwise 6.7.2's: a gun hanging or on his back taken up. */
P.kitGate=function(u     ){
 const K=u.kit,H=u._handsHeld,sec=u.activeSlot==='secondary';
 const held=(u.downUntil||0)>this.time||u.melee&&u.melee.grappledBy!=null;
 if(!sec&&(K.longDown!=null||H&&H.long==='none'))return true;
 if(K.hand){if(!held&&!this.kitCloseFight(u))this.handsStart(u,'stow',{what:K.hand});return true;}
 if(!H)return false;
 if(sec?H.pistol==='hand':H.long==='hand')return false;
 if(sec){if(H.pistol!=='holster')return false;if(!held)this.handsStart(u,'draw');return true;}   // (Small things in the hand) in its holster: drawn
 /* Fixes 6.7.6 (launcherKeepModel): off his back only for a shot he would fire */
 if(!held&&H.long==='back'&&LK.on===true&&isTubeW(u.weapon,u.weaponId)){if(!tubeShotWanted(this,u))return true;lkOf(this,u).need=this.time;}
 if(!held)this.handsStart(u,H.long==='back'?(isTubeW(u.weapon,u.weaponId)?'tube':'unsling'):'regrip');
 return true;
};

/* ---- each man's think: a weapon to find, a knife to draw, a spade or knife to put back, a launcher to carry ---------- */
const baseThink=P.thinkUnit;
P.thinkUnit=function(u     ){
 baseThink.call(this,u);
 if(!on()||!u||!u.alive||u.zombie||u.vehicle||u.incapacitated||u.manual||busy(u))return;
 let K=u.kit;const sec=u.activeSlot==='secondary',t=this.time;
 /* an engineer's spade is on his pack from the start, not in his hands */
 if(!K&&u.weapon==='ENGINEER'&&soldier(u))K=this.kitInit(u);
 /* a knife or spade out with nobody to use it on: back where it goes */
 if(K&&K.hand){if(!this.kitCloseFight(u)&&!(u.seen&&u.seen.length&&nearestSeen(this,u)<KM.near))this.handsStart(u,'stow',{what:K.hand});return;}
 /* an AT gunner on the move with nothing in sight for a while carries his launcher on his back (Fixes 6.7.6,
    launcherKeepModel: unless he believes armour is about, or has needed it too lately to expect to carry it there long
    enough; and with a new sign of armour it comes off his back before anything is in his sights) */
 if(!sec&&u.weapon==='AT'&&LK.on===true){
  const r=lkLook(this,u);
  if(K&&K.tubeStowed&&r.armour>r.stowAt&&S.handsHeld(u).long==='back'&&!((u.downUntil||0)>t)){r.need=t;if(this.handsStart(u,'tube')>0)return;}
 }
 if(!sec&&u.weapon==='AT'&&!(K&&K.tubeStowed)&&u.path&&u.path.length&&!(u.seen&&u.seen.length)&&(u.suppression||0)<.1&&
  t-(u._lastSeenAt??-1e9)>KM.tubeLull&&S.handsHeld(u).long==='hand'&&(u.rounds>0||(u.magazines||[]).length)&&(LK.on!==true||tubeMayGo(this,u))){
  this.kitInit(u);if(this.handsStart(u,'stow',{what:'tube'})>0&&LK.on===true)lkOf(this,u).stowAt=t;return;
 }
 /* Fixes 6.7.6 (bayonetModel): his leader's call, and his own reading of whether he will fight by hand */
 if(this.kitBayonetLook(u))return;
 /* without a gun that will fire: the nearest he can see lying, or his knife if something is close */
 const broken=u.primaryBroken,down=K&&K.longDown!=null;
 if(!(broken||down||!usable(this,u)||sec&&priDry(u))||!soldier(u))return;
 const k=this.kitInit(u);
 if(t<k.lookAt)return;
 k.lookAt=t+KM.every;
 if(this.kitSeekGun(u,down?'dropped':broken?'broken':'dry'))return;
 if(!usable(this,u)&&u.seen&&u.seen.length&&nearestSeen(this,u)<KM.near){const w=this.kitImplementWanted(u);if(w)this.handsStart(u,w);}
};
/* his long gun empty, with no magazine for it in his pouches */
function priDry(u     ){
 const sec=u.activeSlot==='secondary',pri=sec?u.primaryWeapon:u;
 return !!pri&&!((pri.rounds||0)>0||((sec?pri.magazines:u.magazines)||[]).some((m     )=>m.rounds>0));
}
function nearestSeen(sim     ,u     ){
 let bd=Infinity;
 for(const id of u.seen){const v=sim.entity(id);if(!v||!v.alive)continue;const d=Math.hypot(v.x-u.x,v.y-u.y);if(d<bd)bd=d;}
 return bd;
}
})();
