/* GENERATED from src/melee-mind.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The first rungs of close combat in the minds (melee.md §4.15, §4.17, §15.3 M2; MELEE-M1A-REVISED.md item 6). Owner: M.
   Under S.meleeModel: off, every wrapper here hands straight to the function it wraps and nothing is read or written.

   Close combat adds rungs to the minds that exist; it replaces none of them. Each rung is registered in S.meleeRungs and
   asked in that order, at the man's own think: a soldier's or an officer's (ai-soldier.js handToHand, wrapped: police
   reach it through police-ai.js's thinkUnit after their job), a person of the town's (outbreak.js thinkCivilian, wrapped,
   after his own fear and flight have been worked out), and at the trigger (P.shoot, wrapped, outermost).

   GOING QUIET: THE KNIFE OR THE SHOT (§4.17). No rule says "use the knife". A man with something in his hands he could
   kill one with (the butt, a bayonet, a baton, a knife, an axe, a tool) weighs, whenever one or a few of them are
   coming at him, the shot against going quiet, in one currency: the bites he expects, to himself and the men with him.
     What a shot would bring, as he believes it:  A_fire = rho x pi r_fire^2 x p.  rho is the density of them he believes
       is about: what he has seen and the crowds behind them (z-percept.js), held for minutes after he saw them, on a
       prior for who he is (a soldier sent into a lost town expects them; an officer on an ordinary night does not).
       r_fire is how far he believes his shot carries: his NOISE lesson at work (beliefs.js: theta, a soldier's prior
       0.9, an officer's and a townsman's 0.2; evidence 'noiseArrival', men who watched the street fill after their
       shots), r = theta x r_level + (1 - theta) x r_naive, with r_level the level function's own reach for his weapon in
       this light (sound-level.js soundReach: at night a carbine about 1.5 km over a town) and r_naive 50 m ("it's
       heard down the street"). p is the share he believes come (0.5, EST).
     What going quiet would bring: the same sum with the reach of the blow, the fall and the struggle (melee-sound.js's
       levels: metres, not kilometres), plus a scream's reach times his estimate of being bitten.
     The risk of contact: p_bite, his estimate of being bitten in a fight with this one (its kind, a runner above all;
       his grappling; his sleeves; the reach of what he holds; his fear), and p_fail, his estimate of not putting it down
       before it holds him (the object, its kind, his skill with it, his fear, and what he believes stops them: a man who
       does not know only the head does thinks it easier). EST shapes until M1c's table exists.
     Time: zFirePlan's own sum (fire-modes.js): he can go quiet only if he meets this one, with the reach he has, before
       the next arrives (the gap between their arrivals, as his nerve lets him feel it, against the time to put one down
       by hand), and only if it comes slowly enough for one blow to be timed against it. A walker alone or spaced, yes;
       a runner, or three abreast, no.
     H_fire = B(A_fire) + H_miss;  H_quiet = p_bite + B(A_quiet) + p_bite x B(A_scream) + p_fail x H_fire (if it goes
     wrong he shoots after all). B(A) is the bites A arrivals bring the n men with him: A x h_arr while it is small
     (h_arr, what an arrival costs, growing as arrivals outrun what the men can put down: withdraw.js's arithmetic, EST),
     and never more than one bite a man: n (1 - e^-(A h_arr / n)). A quiet team lying up weighs an arrival double: its
     whole plan is not to be heard. He takes the smaller. While he is going quiet he weighs it again every half second, and fires the moment
     the sum turns (a second one coming, a runner, held). A section leader weighs it for the section at its think and
     passes the word, "knives": his men take his reading of the noise and the numbers, and their own time and object.
   What should emerge, none of it scripted: an untaught officer shoots the first one, and once he has watched the street
   fill after his shots takes a lone walker with his baton; a soldier goes quiet from the start where a horde is believed
   near, and shoots a runner or a pair.

   GOING TO A FRIEND WHO IS HELD (§4.11, §4.17). One of them has hold of a man of his: a soldier or an officer goes to it
   by hand when he cannot shoot, when the word is "knives", or when his friend is inside where his round could go (his
   own spread as he would fire it, P.expectedSpread, against his friend's breadth: friendInSpread; outside it the rifle
   is the answer, fire-modes.js S.zVictimModel; at the trigger the same test checks his fire); a person of the town by the
   help need: how close they are (his household, kin, a friend, a neighbour, a stranger) against his fear (EST weights).
   At it, he strikes the one holding him with what he has; with nothing worth striking with, he hauls it off by the
   collar (grapple.js P.gripHaul: a force on its body and a load on its hand until it slips); only the old exchange's
   own holds are broken by strength against strength on his own dice, as melee.js breaks a grapple.

   A WEAPON OF OPPORTUNITY (§4.13). A person with nothing in his hands, one of them about and not yet on him, and not
   running for his life: the nearest thing he knows of to fight with. What lies on the ground (grapple.js's one list,
   P.meleeDropped: what fell from a hand, was left in a body or was pulled away; taken with P.meleePickUp), else what the
   house holds: the ledger's tools (town-live.js)
   in the building he is in, a knife from the kitchen drawer, a tool from the garage shelf (which tool on his own dice,
   EST shares of what a garage holds); it leaves the ledger when he takes it. A few seconds at the drawer.

   THE UNTRAINED ANSWER (§4.17, the townspeople). A person of the town who has never fought does not stand and trade
   blows with one of them: he gets away (thinkCivilian's own flight), and strikes only cornered or held, or with
   something in his hands. Then he flails: see the manner.

   THE MANNER: THE CALM EXPERT AND THE PANICKED MAN (§4.15; REVISED item 1). From his state, never a mode: his calm is his
   fear (what spoils fine control: the body's arousal past 115 bpm, as body.js and melee-arms.js read it) against his
   skill with what he holds and his composure, continuous. Fear degrades fine control first. In the 6.1 exchange that
   scales his technique and quickens his attempts (and an attempt that comes to nothing takes the time a blow takes); in
   the contact engine (melee-contact.js) it is the engine's own timing and error, and the aim this file gives it: the
   head as far as he believes only the head stops them and his hands are steady enough, else the body.

   WEAPON RETENTION is grapple.js's (C: the grip, the holster's level, the weapon between two bodies); what a man knows to
   do with a hand on his weapon is asked here ('retain'): the untrained man pulls back, the trained one turns the muzzle
   or strikes, an officer clamps the holster; fear takes it back first.

   THE CONTRACT:
   P.goQuiet(u, threats?, target?) -> {quiet, why ('quiet'|'shot'|'runner'|'next'|'crowd'), Hfire, Hquiet, Afire, Aquiet,
                                       theta, rho, pBite, pFail, killT, obj, first, reach} | null   (null: nothing to decide)
   S.meleeQuietSum({rho, rFire, rQuiet, rScream, pBite, pFail, Hmiss, nMen, team}) -> {Afire, Aquiet, Ascream, Hfire, Hquiet}
   P.meleePicture(u) -> {n, now, at, R}       how many of them he believes are about (held, fading over minutes)
   P.meleeHeldKey(u) -> S.meleeObjects key     what is in his hands to strike with ('fist' for none)
   P.meleeQuietObj(u) -> {key, arm, fail, kill, comp, name} | null   what he holds that he could kill one with
   S.meleeObjEst(key), S.meleeMechOf(key) -> 'stab'|'chop'|'blunt'   his reckoning of an object; how it strikes
   P.meleeSkillOf(u, comp) -> 0..1            comp 'strikes'|'grappling'|'edged'|'stick'|'bayonet'|'reading': p.cqc's
                                              where P's record (M1c) has it, else the doctrine prior for who he is (§4.16)
   P.meleeManner(u) -> {calm, fine, tempo, skill, fear}
   the ground is grapple.js's: P.meleeDropped() -> [{key, x, y, owner, t}], P.meleeDrop(item), P.meleePickUp(u, item)
                   (one list: integrator's join at 6.4; this file kept its own until then)
   u.meleeIntent = {kind ('quiet'|'help'|'pickup'), on (entity id), since, until, ...}: the pending choice, read by the
                   contact engine (C) and the poses (P)
   S.meleeRungs.register(name, fn), get(name), names(), list()
                   the think's rungs (fn.think true: 'quiet', 'help', 'pickup'): fn(u, {sim, role, now}) -> true when it
                   took him, run in registration order; the contact engine's hooks, called with the battle as this:
                   'strike' (u, {target, key, pair}) -> false to hold the blow; 'aim' (u, {target, key, tech}) -> a part
                   or null; 'retain' (u, {held, by, muzzleOn}) -> {act ('pull'|'turn'|'strike'|'clamp'|'fire'), why}. */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S,dist,clamp}=root.CinderSim,P=S.prototype,D=root.CinderDMath;
const ML=S.meleeModel||(S.meleeModel={on:true});
const on=()=>ML.on===true;
/* House 6.7.4: in the quiet attempt he lets it come only while it is coming (quietRung; S.meleeLetComeModel). */
const LC=S.meleeLetComeModel||(S.meleeLetComeModel={on:true});LC.stats??={walked:0};
for(const L of [S.meleeSwitches||(S.meleeSwitches=[]),S.livingSwitches||(S.livingSwitches=[])])if(!L.includes('meleeLetComeModel'))L.push('meleeLetComeModel');

/* ---- the rungs' registry (hands-0's contract) ---------------------------------------------------------------------- */
if(!S.meleeRungs){
 const reg       =[];
 S.meleeRungs={
  register(name     ,fn     ){const k     =reg.findIndex(r=>r.name===name);const r={name,fn};if(k>=0)reg[k]=r;else reg.push(r);return r;},
  get(name     ){const r     =reg.find(x=>x.name===name);return r?r.fn:null;},
  names(){return reg.map(r=>r.name);},
  list(){return reg;}
 };
}
if(!S.meleeRungs.list){const names=S.meleeRungs.names;S.meleeRungs.list=()=>names().map((n     )=>({name:n,fn:S.meleeRungs.get(n)}));}

/* ---- the table (EST unless cited; S.meleeModel.mind, melee.md §13) ------------------------------------------------- */
const MIND=ML.mind=Object.assign(ML.mind||{},{
 every:.5,                 // s: how often a man weighs it again
 R:60,                     // m: what he reckons with (fire-modes.js ZF.R)
 feel:10,                  // m: one this close he knows of without seeing it (zFirePlan's own)
 few:true,                 // (Those that count 7.38.1) false: every row of the 120 m box is walked, as before; the same list
 /* His picture of how many are about: the ground he can count them over in this light (EST, his sight), how long a
    sighting is believed (half of it gone in `keep` seconds, EST), looked at once a second. */
 picture:{day:150,dusk:100,night:60,keep:150,every:1},
 /* What he expects before he has seen anything (a density a square metre, and how much ground that belief is worth):
    a soldier sent into a town lost for a week expects one in five thousand square metres (a block); an officer or a
    townsman on an ordinary night next to none (EST). */
 prior:{soldier:{rho:2e-4,A:125000},police:{rho:2e-6,A:125000},civilian:{rho:2e-6,A:125000}},
 naive:{fire:50,quiet:10,scream:50},   // m: what an untaught man believes carries (melee.md §4.17, EST)
 come:.5,                  // the share he believes come (melee.md §4.17, EST)
 rMax:2000,                // m: no man pictures further
 h0:.03,                   // bites an arrival costs the men it comes to (EST: about one in ten arrivals is not met in time,
                           //   and about a third of those bite)
 overrun:8,                // arrivals a man, past which the element is being overrun and each costs more (EST)
 quietTeam:2,              // a team whose plan is not to be heard weighs an arrival this many times (EST)
 /* His estimate of being bitten in a fight by hand with one (EST; melee.md §4.11's E5 shapes until M1c's table). */
 bite:{walker:.10,runner:.40,brute:.30,crawler:.05,screamer:.12},
 failK:{walker:1,runner:1.6,brute:1.8,crawler:.6,screamer:1},
 sleeves:{soldier:.7,police:.8,civilian:1},     // what his sleeves and gloves leave of a bite (EST)
 vMeet:[1.6,1.4],          // m/s: the closing speed one blow can still be timed against: 1.6 + 1.4 x skill (EST)
 /* m/s: how fast each comes at a man when it does (withdraw.js's measured paces: a walker 0.9-1.1, a screamer 1.5, a
    runner 3-5); a man knows what he is looking at, so one standing still is judged by what it can do. */
 charge:{walker:1.1,runner:4,brute:.9,crawler:.5,screamer:1.5,bloater:.7},
 useless:.8,               // an object whose failure he reckons at this or worse he does not go quiet with
 /* What a man reckons each object does against one of them (EST: his expectation, not the physics, which is
    melee-arms.js's and melee-contact.js's): fail, the chance of not putting it down before it holds him for a trained
    man; kill, seconds from his measure to its brain stopped; comp, the skill it is used with; arm, melee.js's entry the
    6.1 exchange fights it with where the contact engine does not take the pair; name, what the narrator calls it.
    Keyed as S.meleeObjects is (melee-arms.js). He reckons a wall-hanger a katana: he does not know what it is made of. */
 objs:{
  riflebutt:{arm:'butt',fail:.3,kill:3,comp:'bayonet',name:'rifle butt'},
  bayonet:{arm:'bayonet',fail:.35,kill:3,comp:'bayonet',name:'bayonet'},
  etool:{arm:'spade',fail:.25,kill:2.5,comp:'stick',name:'entrenching tool'},
  baton:{arm:'baton',fail:.55,kill:5,comp:'stick',name:'baton'},
  combatknife:{arm:'knife',fail:.45,kill:4,comp:'edged',name:'fighting knife'},
  kitchenknife:{arm:'knife',fail:.5,kill:4.5,comp:'edged',name:'kitchen knife'},
  folder:{arm:'knife',fail:.6,kill:5,comp:'edged',name:'folding knife'},
  machete:{arm:'spade',fail:.3,kill:3,comp:'stick',name:'machete'},
  hatchet:{arm:'spade',fail:.25,kill:2.5,comp:'stick',name:'hatchet'},
  fellingaxe:{arm:'spade',fail:.15,kill:2,comp:'stick',name:'axe'},
  fireaxe:{arm:'spade',fail:.15,kill:2,comp:'stick',name:'fire axe'},
  halligan:{arm:'butt',fail:.2,kill:2.5,comp:'stick',name:'Halligan bar'},
  batwood:{arm:'butt',fail:.3,kill:3,comp:'stick',name:'baseball bat'},
  batalu:{arm:'butt',fail:.3,kill:3,comp:'stick',name:'aluminium bat'},
  crowbar:{arm:'butt',fail:.3,kill:3,comp:'stick',name:'crowbar'},
  hammer:{arm:'baton',fail:.4,kill:4,comp:'stick',name:'claw hammer'},
  sledge:{arm:'butt',fail:.2,kill:3,comp:'stick',name:'sledgehammer'},
  spade:{arm:'spade',fail:.3,kill:3,comp:'stick',name:'spade'},
  golfclub:{arm:'baton',fail:.5,kill:4.5,comp:'stick',name:'golf club'},
  katana:{arm:'spade',fail:.2,kill:2,comp:'edged',name:'katana'},
  katanadeco:{arm:'spade',fail:.2,kill:2,comp:'edged',name:'katana'},
  pistol:{arm:'pistolwhip',fail:.85,kill:10,comp:'strikes',name:'pistol'},
  fist:{arm:'hands',fail:.97,kill:30,comp:'strikes',name:'hands'}
 },
 /* An S.meleeObjects key the table above does not name is reckoned by its kind (melee-arms.js's kinds); melee.js's
    ARMS entries name an object as melee-arms.js's S.meleeArmsKey does (a rifle is its butt unless a bayonet is fixed). */
 byKind:{knife:'combatknife',blade:'machete',axe:'fellingaxe',club:'batwood',pry:'crowbar',hammer:'hammer','long gun':'riflebutt',polearm:'spade',hand:'fist'},
 byArm:{bayonet:'riflebutt',butt:'riflebutt',knife:'combatknife',spade:'etool',hands:'fist',pistolwhip:'pistol',baton:'baton'},
 /* Close-combat skill before P's record exists (melee.md §4.16's doctrine priors; EST where the table is silent): a
    soldier's scaled by his training, an officer's (defensive tactics and the baton), a townsman's (most of them never,
    a few in a hundred with a sport). */
 skill:{
  soldier:{strikes:.25,grappling:.38,edged:.15,stick:.2,bayonet:.2,reading:.3},
  police:{strikes:.25,grappling:.35,edged:.1,stick:.35,bayonet:.05,reading:.3},
  civilian:{strikes:.08,grappling:.08,edged:.06,stick:.08,bayonet:0,reading:.1},
  sport:{share:.04,level:.55}
 },
 /* The section's word (EST): weighed every `every` seconds at its think, kept `for` seconds. */
 knives:{every:4,for:90},
 /* Going to a friend held (EST): how far he will go (whether a round of his would pass too near his friend is his own
    spread: friendInSpread), how long he keeps at it, a haul once a second (the old exchange's holds); a townsman's tie
    (his household 1, kin .8, a friend .6, a neighbour .4, a stranger .2) against his fear, past `need`. */
 help:{R:18,for:15,haulEvery:1,tie:{household:1,kin:.8,friend:.6,neighbour:.4,stranger:.2},need:.3},
 /* A weapon of opportunity (EST): one of them seen within `near` m and none within `onHim`; the ground searched within
    `ground` m; `take` s at a drawer or a shelf, `stoop` s from the ground; given up after `most` s. What a garage shelf
    gives, by share (EST: an American garage). */
 pickup:{near:40,onHim:4,ground:8,take:4,stoop:1,most:30,
  shelf:[['hammer',.3],['crowbar',.15],['hatchet',.15],['spade',.15],['batwood',.1],['batalu',.05],['golfclub',.1]]},
 /* The manner (EST): his calm = 1 - fear x (1.25 - .75 skill - .35 (composure - .5)), fear being what spoils fine
    control (body.js's and melee-arms.js's rule: arousal past 115 bpm, Grossman's band, or suppression); fine control
    .45 + .55 calm; his attempts quicker by up to .6 of their rate. The aim (the contact engine asks): the head if what
    he believes of them (the head lesson) times his fine control reaches `head`, else the body, the bigger thing. */
 manner:{fear:1.25,skill:.75,composure:.35,fine:.45,tempo:.6,head:.45},
 /* Weapon retention (EST until M1b's drills; MELEE-M1A-REVISED.md "Added 2026-10-18"): what he knows to do when a
    hand is on his weapon. An officer's retention training (melee.md §4.16: .4), a soldier's grappling; below `know`
    he pulls back (tug-of-war), with it he steps in and turns the muzzle, or clamps a holster and blades his body; a
    man with a round to fire and the muzzle on it may fire past `fire` of steadiness. Fear takes it back first. */
 retain:{know:.3,fire:.55,police:.4},
 ground:200,               // things lying about, kept (EST)
 salt:0x6d1e2b,
 stats:{weighed:0,quiet:0,shot:0,runner:0,next:0,crowd:0,turned:0,knives:0,help:0,hauls:0,hauled:0,pickups:0,taken:0,
  untrained:0,short:0,waited:0,checkHeld:0}
});
const OBJ=MIND.objs;
/* How a thing strikes, for its sound and the log: a point stabs, an edge with weight behind it chops, the rest is
   blunt (a bat, a bar, a butt, a fist). */
function mechOfKey(key     ){
 const e=OBJ[key];if(!e&&!key)return'blunt';
 if(key==='bayonet'||e&&e.arm==='knife')return'stab';
 if(/axe|hatchet|machete|spade|etool|katana|halligan/.test(key||''))return'chop';
 const o=S.meleeObjects&&S.meleeObjects[key];
 if(o&&o.kind==='knife')return'stab';
 if(o&&(o.kind==='axe'||o.kind==='blade'))return'chop';
 return'blunt';
}
S.meleeMechOf=mechOfKey;

/* ---- who he is, and what he holds ------------------------------------------------------------------------------------ */
const roleOf=(u     )=>u.police||u.duelPolice?'police':u.civilian||u.civ||u.duelCivilian?'civilian':'soldier';
function dice(sim     ,u     ){u._mmN=(u._mmN|0)+1;return S.livingDice((sim.diceSeed|0)^MIND.salt,typeof u.id==='number'?u.id:0,u._mmN);}
const CF=S.meleeCompFixModel||(S.meleeCompFixModel={on:true});   // (Harness 6.8; harness.js lists it in S.harnessPieceSwitches)
function estOf(key     ){
 if(!key)return null;
 if(OBJ[key])return Object.assign({key},OBJ[key]);
 const o=S.meleeObjects&&S.meleeObjects[key],k=o&&MIND.byKind[o.kind];
 const e=k&&OBJ[k]?Object.assign({},OBJ[k],{key,name:o.name?String(o.name).replace(/\s*\(.*$/,'').toLowerCase():OBJ[k].name}):null;
 /* Harness 6.8 (S.meleeCompFixModel): a weapon of Steel's is reckoned with the skill it is practised under, not its kind's
    stand-in's (a longsword read as a machete was a 'stick' to the man who had spent ten years at the sword): swords and
    daggers the sword and dagger, spears and the fork the spear, the staff weapons, axes, maces and hammers the staff
    (melee-steel.js's ways say as much), a shield blows; as household.js counts his practice */
 if(e&&CF.on===true&&S.meleeSteelKeys){const W=S.meleeWayOf&&S.meleeWayOf[key],b=W&&W.base?W.base:key;
  if(S.meleeSteelKeys.includes(b)){const kd=S.meleeObjects[b]&&S.meleeObjects[b].kind;
   e.comp=b==='spear'||b==='pitchfork'?'bayonet':kd==='blade'||kd==='knife'?'edged':kd==='shield'?'strikes':'stick';}}
 return e;
}
S.meleeObjEst=estOf;
/* The object a melee.js ARMS entry is, as melee-arms.js names it (its S.meleeArmsKey where it is loaded). */
function keyOfArm(sim     ,u     ,armKey     ){
 if(armKey==null)return null;
 if(armKey==='bayonet'&&u.bayonetFixed)return'bayonet';
 const K=S.meleeArmsKey;
 if(K&&K[armKey]!==undefined)return K[armKey]||'fist';
 return MIND.byArm[armKey]||null;
}
function armKeyOf(sim     ,u     ){
 const arm=sim.meleeWeapon?sim.meleeWeapon(u):null,A=S.meleeArms||{};
 for(const n in A)if(A[n]===arm)return n;
 return null;
}
/* What is in his hands to strike with now: what he picked up (or the yard gave him), else the contact engine's reading
   (melee-arms.js P.meleeObjOf), else melee.js's own idea of what he holds. */
function heldKey(sim     ,u     ){
 if(u.meleeObj)return u.meleeObj;
 if(sim.meleeObjOf&&ML.contact){const k=sim.meleeObjOf(u);return k||'fist';}
 return keyOfArm(sim,u,armKeyOf(sim,u));
}
P.meleeHeldKey=function(u     ){return u&&!u.zombie?heldKey(this,u):null;};
/* What he holds that he could kill one with, as he reckons it; null if nothing worth it. A townsman's or an officer's
   long gun is a club only while he has it in his hands to fire (an empty one he may not think of so). */
P.meleeQuietObj=function(u     ){
 if(!u||u.zombie)return null;
 const e=estOf(heldKey(this,u));
 return e&&e.fail<MIND.useless?e:null;
};
/* His skill for a component: P's record where it exists (M1c), else the doctrine prior for who he is. */
P.meleeSkillOf=function(u     ,comp     ){
 const p=u&&u.person;
 if(p&&p.cqc&&p.cqc[comp]!=null)return clamp(+p.cqc[comp],0,1);
 const role=roleOf(u),T=MIND.skill;
 if(role==='civilian'){
  const sport=S.livingDice(0x5b0a7,typeof u.id==='number'?u.id:0,u.pid!=null?u.pid:7)<T.sport.share;
  return sport?T.sport.level:T.civilian[comp]??.05;
 }
 const base=T[role][comp]??.1;
 if(role==='police')return base;
 const tr=clamp(p&&p.training!=null?p.training:.5,0,1);
 return clamp(base*(.7+.6*tr),0,1);
};
/* His fear as he weighs things (the fire-calm model's, fall-of-shot.js; a person of the town's own). */
function fearOf(sim     ,u     ){
 if(u.civ&&u.civilian)return clamp(u.civ.fear||0,0,1);
 return clamp(sim.fearNow?sim.fearNow(u):u.suppression||0,0,1);
}
/* What spoils his fine control: the body's arousal past 115 bpm (heart.js; body.js's and melee-arms.js's rule), or
   suppression; a person of the town's panic as well. */
function handsFear(sim     ,u     ){
 let f;
 if(sim.meleeFear)f=sim.meleeFear(u);
 else{const bpm=sim.arousalBpm?sim.arousalBpm(u):0;f=clamp(Math.max(u.suppression||0,(bpm-115)/60),0,1);}
 if(u.civ&&u.civilian)f=Math.max(f,clamp(u.civ.fear||0,0,1));
 return f;
}
function composureOf(u     ){
 const p=u.person,t=p&&p.traits;
 if(t&&t.composure!=null)return clamp(t.composure,0,1);
 if(u.civ&&u.civ.nerve!=null)return clamp(u.civ.nerve,0,1);
 return .5;
}
function steadyOf(sim     ,u     ){return clamp((composureOf(u)+(sim.skill&&u.person?sim.skill(u,'discipline'):.5))/2,0,1);}

/* ---- the manner ------------------------------------------------------------------------------------------------------ */
P.meleeManner=function(u     ){
 const est=estOf(heldKey(this,u))||OBJ.fist;
 const sk=this.meleeSkillOf(u,est.comp||'strikes'),fear=handsFear(this,u),comp=composureOf(u),M=MIND.manner;
 const calm=clamp(1-fear*(M.fear-M.skill*sk-M.composure*(comp-.5)),0,1);
 return{calm,fine:M.fine+(1-M.fine)*calm,tempo:1+M.tempo*(1-calm),skill:sk,fear};
};

/* ---- his picture of how many are about ------------------------------------------------------------------------------- */
const lightOf=(sim     )=>sim.timeOfDay||(S.settings&&S.settings.timeOfDay)||'day';
P.meleePicture=function(u     ){
 const now=this.time,M=MIND.picture;let m=u._mpic;
 if(m&&now-m.at<M.every&&now>=m.at)return m;
 const R=M[lightOf(this)]||M.day;
 let n=0;
 for(const id of u.seen||[]){const v=this.entity?this.entity(id):null;if(v&&v.zombie&&v.alive&&!v.dead)n++;}
 if(this.crowdsOf)for(const p of this.crowdsOf(u))n+=p.rest>0?p.rest:0;
 const kept=m?m.n*D.pow(.5,Math.max(0,now-m.at)/M.keep):0;
 return u._mpic={n:Math.max(n,kept),now:n,at:now,R};
};
function rhoOf(sim     ,u     ){
 const m=sim.meleePicture(u),pr=MIND.prior[roleOf(u)];
 return(m.n+pr.rho*pr.A)/(Math.PI*m.R*m.R+pr.A);
}

/* ---- what is coming at him (zFirePlan's own reading: seen, or close; closing on him, or already close) -------------- */
function coming(u     ,v     ,d     ){return d<6||closing(v,u);}
/* (House 6.7.4) The moving half of `coming`: on its feet and on its way toward him. */
function closing(v     ,u     ){
 const sp=v._speed||0;if(sp<.3)return false;
 const d=dist(u,v),a=v._travel!=null?v._travel:v.angle||0,bx=u.x-v.x,by=u.y-v.y;
 return(D.cos(a)*bx+D.sin(a)*by)/(d||1)>.6;
}
function threatsOf(sim     ,u     ,reach     ){
 const R=MIND.R,seen=new Set(u.seen||[]),out       =[];
 const look=(v     )=>{
  if(!v||!v.alive||!v.zombie||v.dead||v.editorRemoved)return;
  const dx=v.x-u.x,dy=v.y-u.y;if(Math.abs(dx)>R||Math.abs(dy)>R)return;
  const d=dist(u,v);if(d>R)return;
  if(!seen.has(v.id)&&d>MIND.feel)return;
  if(!coming(u,v,d))return;
  /* its pace as he reads it: what he sees it do, or what one of its kind does when it comes (a man knows what he is
     looking at, and one still finding its feet is not slower for it) */
  const vs=Math.max(.3,v._speed||0,MIND.charge[v.zombie]||0);
  out.push({v,d,vs,t:Math.max(0,d-reach)/vs,kind:v.zombie});
 };
 /* Only one he has seen, or one within MIND.feel, can pass `look`: with the store open those are visited, each once and
    by the same test, instead of every row of the 120 m box; the list is sorted by time and id below, so it is the one the
    walk made (Those that count 7.38.1, as fire-modes.js zFirePlan). Without the store the walk is as it was. */
 const Z=sim.Z;
 if(Z&&MIND.few!==false){
  const done=new Set(),once=(v     )=>{if(v&&v.isRow===true&&!done.has(v)){done.add(v);look(v);}};
  if(u.seen)for(const id of u.seen)if(typeof id==='number'&&id>=16777216)once(sim.unitById(id));
  sim.forInfectedNear(u.x,u.y,MIND.feel,once);
 }
 else if(sim.forInfectedNear)sim.forInfectedNear(u.x,u.y,R,look);else for(const v of sim.units)look(v);
 if(sim.crowdComing)sim.crowdComing(u,R,(d     ,vs     )=>{out.push({v:null,d,vs,t:Math.max(0,d-reach)/vs,kind:'walker'});});
 out.sort((a,b)=>a.t-b.t||(a.v?a.v.id:4294967296)-(b.v?b.v.id:4294967296));
 return out;
}
P.meleeThreats=function(u     ,reach     ){return threatsOf(this,u,reach==null?1:reach);};
const armReach=(arm     )=>{const A=S.meleeArms&&S.meleeArms[arm];return A?A.reach:.8;};
function friendsNear(sim     ,u     ){
 let n=0;
 for(const v of sim.units){if(n>=5)break;if(v===u||!v.alive||v.team!==u.team||v.zombie||v.civilian||v.vehicle||v.incapacitated||v.editorRemoved)continue;
  if(Math.abs(v.x-u.x)<12&&Math.abs(v.y-u.y)<12&&dist(v,u)<12&&sim.canShoot&&sim.canShoot(v))n++;}
 return n;
}
function sectionOf(sim     ,u     ){return u.squad!=null&&sim.sectionAI?sim.sectionAI[u.squad]||null:null;}
function knivesWord(sim     ,u     ){
 const sec=sectionOf(sim,u),W=sec&&sec.meleeKnives;
 return W&&sim.time<W.until&&W.by!==u.id?W:null;
}
/* (Reckoning 6.7.2: a team whose leader believes it found, or a detachment fighting them, is no longer a team whose plan
   is not to be heard: the noise is made, and doubling it buys nothing. reckon.js keeps the belief.) */
function quietTeam(sim     ,u     ){const sec=sectionOf(sim,u),RK=S.reckonModel;
 return!!(sec&&sec.wdLie)||!!(sim.outbreak&&sim.outbreak.stealth)&&!(RK&&RK.on===true&&(sec&&sec.rk&&sec.rk.comp||u.isOperator&&sim.rkTaskComp&&sim.rkTaskComp(u)));}
const noisePrior={soldier:.9,police:.2,civilian:.2};
const headPrior={soldier:.9,police:.2,civilian:.14};

/* ---- the sum ------------------------------------------------------------------------------------------------------------ */
/* The pure arithmetic of §4.17, for the test and the curious: in = {rho, rFire, rQuiet, rScream, pBite, pFail, Hmiss,
   nMen, team}. */
S.meleeQuietSum=function(i     ){
 const area=(r     )=>Math.PI*r*r,c=MIND.come,n=Math.max(1,i.nMen||1);
 /* (Reckoning 6.7.2: `awake`, the share of what a shot would bring that is already coming, adds nothing; `Htime`, the bites
    going quietly costs the people the men came for in the seconds it takes, is a cost of the quiet. Both 0 when absent.) */
 const Afire=i.rho*area(i.rFire)*c*(1-(i.awake||0)),Aquiet=i.rho*area(i.rQuiet)*c,Ascream=i.rho*area(i.rScream)*c;
 /* The bites A arrivals bring the n men: each costs h_arr (more as they outrun what the men can put down), and no man
    is bitten more than once that matters: n (1 - e^-x), which is A h_arr while it is small. */
 const bites=(A     )=>{const x=A*MIND.h0*(i.team||1)*(1+A/(MIND.overrun*n))/n;return n*(1-D.exp(-x));};
 const Hfire=bites(Afire)+i.Hmiss;
 const Hquiet=i.pBite+bites(Aquiet)+i.pBite*bites(Ascream)+i.pFail*Hfire+(i.Htime||0);
 return{Afire,Aquiet,Ascream,Hfire,Hquiet};
};
/* The reach of what he holds: the contact engine's own derivation from his body and the object where it is loaded
   (melee-arms.js), else melee.js's entry. */
function reachOf(sim     ,u     ,obj     ){
 if(ML.contact&&sim.meleeDerive){
  const tech=obj.key==='riflebutt'?'butt':obj.arm==='knife'||obj.key==='bayonet'?'thrust':obj.key==='fist'?'punch':'swing';
  const d=sim.meleeDerive(u,obj.key==='fist'?null:obj.key,tech);
  if(d&&d.reach>0)return d.reach;
 }
 return armReach(obj.arm);
}
P.goQuiet=function(u     ,threats     ,target     ){
 if(!on()||!u||u.zombie||!u.alive||u.dead||u.vehicle)return null;
 const obj=this.meleeQuietObj(u);if(!obj)return null;
 const reach=reachOf(this,u,obj),T=threats||threatsOf(this,u,reach);
 let first=T[0]||null;
 /* One not coming at him (standing over something, wandering): he walks to it, at a walk. */
 if(!first&&target&&target.zombie&&target.alive&&!target.dead){const d=dist(u,target);first={v:target,d,vs:Math.max(.3,target._speed||0),t:Math.max(0,d-reach)/1.2,kind:target.zombie};}
 if(!first)return null;
 MIND.stats.weighed++;
 const role=roleOf(u),fear=fearOf(this,u),steady=steadyOf(this,u),sk=this.meleeSkillOf(u,obj.comp);
 /* the time: his own sum's feel of it (fire-modes.js zFirePlan: k), the time to put one down by hand, and how fast a
    thing can come at him for one blow still to be timed against it */
 const k=clamp(.55+.45*steady-.35*fear,.25,1);
 const killT=obj.kill*(1-.4*sk)*(1+.6*fear);
 const vMeet=MIND.vMeet[0]+MIND.vMeet[1]*sk;
 const second=T.find((th     )=>th!==first&&th.v!==first.v)||null;
 let why=null;
 if(!first.v)why='crowd';
 else if(Math.max(first.vs,MIND.charge[first.kind]||0)>vMeet)why='runner';
 else if(second&&(second.t-first.t)*k<killT)why='next';
 /* his beliefs: the noise, the head, the numbers (the section's word takes its leader's reading) */
 const W=knivesWord(this,u);
 let theta=this.lessonPeek?this.lessonPeek(u,'noise'):noisePrior[role];
 if(!(theta>=0))theta=noisePrior[role];
 let rho=rhoOf(this,u);
 if(W){theta=Math.max(theta,W.theta);rho=Math.max(rho,W.rho);}
 let thHead=this.lessonPeek?this.lessonPeek(u,'head'):headPrior[role];
 if(!(thHead>=0))thHead=headPrior[role];
 /* the risk of contact with this one */
 const grap=this.meleeSkillOf(u,'grappling');
 const reachK=reach>=1.2?.8:reach<.9?1.25:1;
 const pBite=clamp((MIND.bite[first.kind]??.1)*(1-.5*grap)*MIND.sleeves[role]*reachK*(1+.5*fear),.005,.95);
 const pFail=clamp(obj.fail*(MIND.failK[first.kind]??1)*(1-.5*sk)*(1+.5*fear)*(.6+.4*thHead),.02,.98);
 /* the reaches, as he believes them: the level function's, weighed by his noise lesson against the naive */
 const indoor=!!(this.indoors&&this.indoors(u)),shell=indoor?10:0;
 const carry=(L1     )=>this.soundReach?this.soundReach(L1-shell):0;
 const Ls=this.soundSourceLevel?this.soundSourceLevel('rifle',u):null,L1f=Ls&&Ls.L1>0?Ls.L1:144;
 const SL=S.meleeSoundModel&&S.meleeSoundModel.levels||{};
 const mech=mechOfKey(obj.key);
 const blow=mech==='stab'?SL.stab||52:mech==='chop'?SL.chop||80:SL.club||82;
 const L1q=Math.max(blow,indoor?SL.fallHard||83:(this.town||this.outbreak?SL.fallHard||83:SL.fallSoft||73),SL.struggle||70);
 const N=MIND.naive,mix=(lv     ,nv     )=>Math.min(MIND.rMax,theta*lv+(1-theta)*nv);
 const rFire=mix(carry(L1f),N.fire),rQuiet=mix(carry(L1q),N.quiet),rScream=mix(carry(SL.scream||105),N.scream);
 /* if he shoots: the chance it is down before it is on him (his rounds in the time he has, each at the chance he
    believes from here: zFirePlan), and if not, a fight by hand after all */
 let Pdown=.8,shotT=null;
 if(first.v&&this.zFirePlan&&S.zFireModel&&S.zFireModel.on){
  const pl=this.zFirePlan(u,first.v),tau=pl.tau||.6;
  const n=1+Math.floor(Math.max(0,pl.have!=null?pl.have:first.t)*(pl.k||k)/tau);
  const p=clamp(Math.max(pl.ph||0,(1-thHead)*.5),.02,.98);
  Pdown=1-D.pow(1-p,Math.min(n,40));
  shotT=tau/Math.max(.05,p);
 }
 /* Reckoning 6.7.2: what his leader believes of the section (reckon.js), as the two terms of the sum; none without it. */
 const RQ=this.reckonQuietTerms?this.reckonQuietTerms(u,{rho,rFire,first,killT,shotT}):null;
 const sum=S.meleeQuietSum({rho,rFire,rQuiet,rScream,pBite,pFail,Hmiss:(1-Pdown)*pBite,nMen:1+friendsNear(this,u),
  team:quietTeam(this,u)?MIND.quietTeam:1,awake:RQ?RQ.awake:0,Htime:RQ?RQ.Htime:0});
 const quiet=!why&&sum.Hquiet<sum.Hfire;
 why=why||(quiet?'quiet':'shot');
 MIND.stats[why]=(MIND.stats[why]||0)+1;
 return{quiet,why,Hfire:sum.Hfire,Hquiet:sum.Hquiet,Afire:sum.Afire,Aquiet:sum.Aquiet,theta,rho,pBite,pFail,killT,obj,first,
  rFire,rQuiet,reach,word:!!W};
};

/* ---- the intent: begun, kept, ended ------------------------------------------------------------------------------------ */
function logEv(sim     ,ev     ){if(sim.meleeEvent)sim.meleeEvent(ev);}
function endIntent(sim     ,u     ,why     ){
 const I=u.meleeIntent;if(!I)return;
 if(I.kind==='quiet'&&why==='shoot'){MIND.stats.turned++;logEv(sim,{kind:'rung',a:u.id,b:I.on,why:'shoot'});}
 u.meleeIntent=null;
}
/* He goes quiet with what he holds, as he holds it: nothing in his hands changes (the exchange, or the contact engine,
   fights with it). */
function startQuiet(sim     ,u     ,v     ,g     ){
 const now=sim.time;
 u.meleeIntent={kind:'quiet',on:v.id,since:now,until:now+clamp(g.first.t+2*g.killT+6,8,45),rev:now+MIND.every,
  key:g.obj.key,reach:g.reach,Hfire:g.Hfire,Hquiet:g.Hquiet};
 logEv(sim,{kind:'rung',a:u.id,b:v.id,why:'quiet',obj:g.obj.key});
}
/* Held: the old exchange's hold, or a grip of grapple.js's on him (P.gripsOn is [] while nothing holds him). */
const held=(sim     ,u     )=>{
 if(u.melee&&u.melee.grappledBy!=null)return true;
 const G=sim.gripsOn?sim.gripsOn(u):null;
 if(G)for(let i=0;i<G.length;i++)if(G[i].held===u.id)return true;
 return false;
};
/* The quiet attempt under way: weighed again, and followed through on his feet. True while it has him. */
function quietRung(u     ,ctx     ){
 const sim=ctx.sim,I=u.meleeIntent;if(!I||I.kind!=='quiet')return false;
 const v=sim.entity?sim.entity(I.on):null,now=sim.time;
 if(!v||!v.alive||v.dead){endIntent(sim,u,'done');return false;}
 if(held(sim,u)||now>I.until){endIntent(sim,u,'shoot');return false;}
 if(now>=I.rev){
  I.rev=now+MIND.every;
  const g=sim.goQuiet(u,null,v);
  if(!g||!g.quiet){endIntent(sim,u,'shoot');return false;}
 }
 const d=dist(u,v),reach=I.reach||1,nm=(estOf(I.key)||OBJ.fist).name;
 u.angle=D.atan2(v.y-u.y,v.x-u.x);u.posture='stand';
 /* (House 6.7.4, S.meleeLetComeModel) Letting it come is for one that comes. `coming` counts anything within 6 m as
    coming, which is right for a threat (that close it can be on him in a few seconds) but not for the wait: in the House
    a walker stood still outside the south door, not seeing him, and he stood in the hall 5.9 m off "letting it come"
    for 230 s, the intent taken up again on it every 17 s; over 24 seeds he stood so on one beyond his reach and not
    closing 15 s a run, up to 99 s. One that is not on its way to him he walks up on, as the rung already does for one
    beyond 6 m. */
 const waits=LC.on?d<=reach+.3||closing(v,u):coming(u,v,d);
 if(LC.on&&!waits&&d<6&&!I.walkedUp){I.walkedUp=true;LC.stats.walked++;}
 if(d>reach+.3&&!waits){
  if(now>=(I.pathAt||0)||!u.path||!u.path.length){
   I.pathAt=now+.7;const k=Math.max(0,d-reach*.8)/(d||1);
   const p={x:u.x+(v.x-u.x)*k,y:u.y+(v.y-u.y)*k};
   u.path=sim.pathTo?sim.pathTo(u,p):[p];u.goal=p;
  }
  u.slotPace='walk';u.intent='Going quiet: walking up on it with the '+nm;
 }else{
  u.path=[];u.goal=null;u.intent='Going quiet: letting it come onto the '+nm;
 }
 /* The contact engine strikes for a man who means to (melee-contact.js): in his reach, he means it. */
 if(d<reach+1.2&&sim.meleeEngage&&ML.contact)sim.meleeEngage(u,v,'quiet');
 return true;
}

/* ---- going to a friend who is held ------------------------------------------------------------------------------------ */
function heldList(sim     ){
 if(sim._mmHeldT===sim.time&&sim._mmHeld)return sim._mmHeld;
 const out=[];
 for(const w of sim.units){
  if(!w.alive||w.zombie||w.dead)continue;
  /* the old exchange's hold, or a grip of grapple.js's on him (its holder one of them) */
  let hid=w.melee&&w.melee.grappledBy!=null?w.melee.grappledBy:null;
  if(hid==null&&sim.gripsOn){const G=sim.gripsOn(w);for(let i=0;i<G.length;i++)if(G[i].held===w.id){hid=G[i].holder;break;}}
  if(hid==null)continue;
  const h=sim.entity?sim.entity(hid):null;
  if(h&&h.zombie&&h.alive&&!h.dead)out.push({w,h});
 }
 sim._mmHeldT=sim.time;sim._mmHeld=out;return out;
}
/* How close a person of the town is to another (both of the town): his household, kin, a friend, a neighbour. */
function tieOf(sim     ,u     ,w     ){
 const T=MIND.help.tie,town=sim.town,R=town&&town.reg;
 if(!R||!R.persons||Array.isArray(R.persons)||!sim.personOf)return T.stranger;
 const a=sim.personOf(u),b=sim.personOf(w);if(a==null||b==null)return T.stranger;
 const Pn=R.persons;
 if(Pn.hh[a]>=0&&Pn.hh[a]===Pn.hh[b])return T.household;
 const hh=S.townHousehold?S.townHousehold(town,a):null;
 if(hh&&Pn.hh[b]>=0&&hh.kin&&hh.kin.includes(Pn.hh[b]))return T.kin;
 const fr=S.townFriends?S.townFriends(town,a):[];for(let i=0;i<fr.length;i++)if(fr[i]===b)return T.friend;
 if(hh&&Pn.hh[b]>=0&&hh.nb&&hh.nb.includes(Pn.hh[b]))return T.neighbour;
 return T.stranger;
}
/* His friend inside where his round could go (the 6.4 review: a fixed half metre inside 4 m, and nothing past it, so men
   fired from a few metres to twelve half a metre from a held friend's head). Where his next round could land is his
   own spread as he would fire it now (P.expectedSpread: his weapon, his marksmanship, his fear and his hands, ±s rad
   each way), opening from his muzzle past the mark; his friend is in it when the edge of his body as a round meets it
   (wounds.js's boxes: his arms at his sides, 0.335 m each way, by his size) is inside it across the line, and the line
   at him is not over his head by more than it. */
const LOFH={muzzle:{stand:1.5,crouch:1.05,prone:.35},aim:{stand:1.25,crouch:.9,prone:.3},top:{stand:1.8,crouch:1.25,prone:.45}};
function friendInSpread(sim     ,u     ,w     ,h     ){
 const dx=h.x-u.x,dy=h.y-u.y,L=Math.sqrt(dx*dx+dy*dy)||1,ux=dx/L,uy=dy/L;
 const wx=w.x-u.x,wy=w.y-u.y,along=wx*ux+wy*uy,off=Math.abs(wx*uy-wy*ux);
 if(along<=.4)return false;
 const s=sim.expectedSpread?sim.expectedSpread(u,h):.02,e=s*along;
 const B=sim.bodyBox?sim.bodyBox(w):null,half=.335*(B&&B.w||1);
 if(off-half>e)return false;
 const g=sim.heightAt?(x     ,y     )=>sim.heightAt(x,y)||0:()=>0,L0=S.lineOfFireModel||LOFH;
 const z0=g(u.x,u.y)+((L0.muzzle||LOFH.muzzle)[u.posture]||1.5);
 const z1=h.aimZ!=null?h.aimZ:g(h.x,h.y)+((L0.aim||LOFH.aim)[h.posture]||1.2);
 const post=w.posture==='prone'||w.mbal&&(w.mbal.mode==='down'||w.mbal.mode==='falling')?'prone':w.posture==='crouch'?'crouch':'stand';
 const lineZ=z0+(z1-z0)*along/L,top=g(w.x,w.y)+((L0.top||LOFH.top)[post]||1.8);
 return!(lineZ-e>top);
}
/* Who one of them holds: of grapple.js's grips, and the old exchange's hold. */
function heldBy(sim     ,h     ){
 const out       =[];
 if(sim.gripsOn)for(const g of sim.gripsOn(h))if(g.holder===h.id){const w=sim.entity?sim.entity(g.held):null;if(w&&!w.zombie&&w.alive&&!out.includes(w))out.push(w);}
 if(h.melee&&h.melee.grappling!=null){const w=sim.entity?sim.entity(h.melee.grappling):null;if(w&&!w.zombie&&w.alive&&!out.includes(w))out.push(w);}
 return out;
}
function holdersOn(sim     ,w     ){
 let n=0;
 const c=(v     )=>{if(v.alive&&v.melee&&v.melee.grappling===w.id)n++;};
 for(const v of sim.units)if(v.zombie)c(v);
 if(sim.Z&&sim.Z.open&&sim.forInfectedNear)sim.forInfectedNear(w.x,w.y,2.5,c);
 return Math.max(1,n);
}
/* A haul: his strength and the held man's against the holders', as melee.js breaks a grapple (the second pair of hands
   on the held man is several times the trouble, n^1.8), with his own body's strength, on his own dice. */
function haul(sim     ,u     ,w     ,h     ){
 if(sim.initMelee){sim.initMelee(u);sim.initMelee(w);sim.initMelee(h);}
 const b=S.bodyOf?S.bodyOf(u,sim):null,str=clamp(b&&b.strength?b.strength.index:1,.4,2);
 const mine=(sim.meleeSkill(u)*(.4+u.melee.stamina*.6)+.5*sim.meleeSkill(w)*(.4+w.melee.stamina*.6))*str;
 const theirs=sim.meleeSkill(h)*(.4+h.melee.stamina*.6)*D.pow(holdersOn(sim,w),1.8);
 u.melee.stamina=clamp(u.melee.stamina-.1,0,1);
 MIND.stats.hauls++;
 if(mine*(.55+dice(sim,u)*.9)<theirs){logEv(sim,{kind:'grip',a:u.id,b:h.id,tech:'haul',mech:'pull',out:'held',why:'help'});return false;}
 w.melee.grappledBy=null;if(h.melee)h.melee.grappling=null;w.melee.nextAt=sim.time+.4;
 MIND.stats.hauled++;
 logEv(sim,{kind:'release',a:u.id,b:h.id,tech:'haul',out:'freed',why:'help'});
 return true;
}
function helpRung(u     ,ctx     ){
 const sim=ctx.sim,I=u.meleeIntent,now=sim.time;
 if(I&&I.kind!=='help')return false;
 if(held(sim,u)){if(I)endIntent(sim,u,null);return false;}
 const H=MIND.help;let best=null,bd=H.R;
 for(const r of heldList(sim)){
  if(r.w===u||r.w.team!==u.team)continue;
  const d=dist(u,r.h);if(d<bd){bd=d;best=r;}
 }
 if(!best||I&&now>I.until){if(I)endIntent(sim,u,null);return false;}
 let go;
 if(ctx.role==='civilian'){
  const c=u.civ;if(c&&now<(c.panicUntil||0)&&!I)return false;
  go=tieOf(sim,u,best.w)*(1-fearOf(sim,u))>=H.need;
 }else go=!(sim.canShoot&&sim.canShoot(u))||!!knivesWord(sim,u)||friendInSpread(sim,u,best.w,best.h);
 if(!go){if(I)endIntent(sim,u,null);return false;}
 if(!I||I.on!==best.h.id){
  u.meleeIntent={kind:'help',on:best.h.id,w:best.w.id,since:now,until:now+H.for,haulAt:0};
  MIND.stats.help++;
  logEv(sim,{kind:'rung',a:u.id,b:best.w.id,why:'help'});
 }
 const J=u.meleeIntent,h=best.h,est=estOf(heldKey(sim,u))||OBJ.fist,reach=reachOf(sim,u,est);
 const nameW=(u.person&&best.w.person&&best.w.person.name)||'him';
 u.angle=D.atan2(h.y-u.y,h.x-u.x);u.posture='stand';
 if(bd>reach+.3){
  if(now>=(J.pathAt||0)||!u.path||!u.path.length){J.pathAt=now+.6;u.path=sim.pathTo?sim.pathTo(u,{x:h.x,y:h.y}):[{x:h.x,y:h.y}];u.goal={x:h.x,y:h.y};}
  u.slotPace='sprint';u.intent='Going to '+nameW+': one of them has hold of him';
  return true;
 }
 u.path=[];u.goal=null;
 /* At it: with something worth striking with, he strikes the one holding him (the exchange strikes the nearest in his
    reach; the contact engine is told he means this one); with nothing, he hauls it off. Where a grip of grapple.js's
    holds the man, by the collar of the one holding him: his haul is a force on its body and, through its own grip, a
    load on its hand, which slips when the haul and its own pull are more than it holds (gripRowsStep); nobody is freed
    by a roll (the 6.4 review: P.grip sets the old flag too, so the test of it never saw a grip, and the haul was a roll
    that cleared the flags and left the grip holding). The old exchange's strength against strength only where no grip
    holds him (the old exchange's own holds). */
 const gripHold=!!(sim.gripsOn&&sim.gripsOn(best.w).some((g     )=>g.holder===h.id&&g.held===best.w.id));
 if(est.fail>=.6){
  u.intent='Hauling it off '+nameW;
  if(gripHold){
   const g=sim.gripHaul?sim.gripHaul(u,h):null;
   if(g&&J.hauling!==g.id){J.hauling=g.id;MIND.stats.hauls++;}
  }
  else if(now>=J.haulAt){J.haulAt=now+H.haulEvery;if(haul(sim,u,best.w,h))endIntent(sim,u,null);}
 }else{
  u.intent='Striking the one holding '+nameW;
  if(sim.meleeEngage&&ML.contact)sim.meleeEngage(u,h,'help');
 }
 return true;
}

/* ---- a weapon of opportunity ------------------------------------------------------------------------------------------ */
/* The ground is grapple.js's one list (P.meleeDropped / P.meleeDrop / P.meleePickUp): a knife fallen from a cut hand, a
   rifle pulled away and let fall, what a man drops as he goes down all lie in the same place. An axe left in one of them
   (it.in) went with it and is not on the ground. */
const groundOf=(sim     )=>sim.meleeDropped?sim.meleeDropped():[];
function nearestInfected(sim     ,u     ,R     ){
 let best=null,bd=R;
 const look=(v     )=>{if(!v||!v.alive||!v.zombie||v.dead)return;const d=dist(u,v);if(d<bd){bd=d;best=v;}};
 if(sim.forInfectedNear)sim.forInfectedNear(u.x,u.y,R,look);else for(const v of sim.units)look(v);
 return best?{v:best,d:bd}:null;
}
/* Where he could get something: the ground near him, else the drawers and shelves of the building he is in. */
function sourceFor(sim     ,u     ){
 const P0=MIND.pickup;let best=null,bd=P0.ground;
 for(const it of groundOf(sim)){if(it.in!=null)continue;const d=dist(u,it);if(d<bd&&estOf(it.key)&&estOf(it.key).fail<MIND.useless){bd=d;best=it;}}
 if(best)return{kind:'ground',it:best,at:{x:best.x,y:best.y},key:best.key};
 const town=sim.town;if(!town||!S.ledgerContainers||!sim.roomAt)return null;
 const q=sim.roomAt(u),b=q&&q.b;if(!b||b.planId==null)return null;
 const C=S.ledgerContainers(town,b.planId);if(!C)return null;
 let pick=null,pd=Infinity;
 for(const c of C){
  if(c.locked||!(c.amounts&&c.amounts.tools>0))continue;
  const rm=(b.rooms||[]).find((r     )=>r.planRoom===c.room)||null;
  const at=rm?{x:(rm.x0+rm.x1)/2,y:(rm.y0+rm.y1)/2}:{x:u.x,y:u.y};
  const d=dist(u,at)+(c.kind==='drawer'?0:4);      // the kitchen drawer first: a knife is the nearest thing to hand
  if(d<pd){pd=d;pick={kind:'ledger',c,b,at};}
 }
 return pick;
}
function shelfObj(sim     ,u     ){
 let r=dice(sim,u);
 for(const [k,w] of MIND.pickup.shelf){if(r<w)return k;r-=w;}
 return'hammer';
}
function pickupRung(u     ,ctx     ){
 const sim=ctx.sim,I=u.meleeIntent,now=sim.time,P0=MIND.pickup;
 if(I&&I.kind!=='pickup')return false;
 if(u.meleeObj||held(sim,u)||(sim.canShoot&&sim.canShoot(u))||sim.meleeQuietObj(u)){if(I)endIntent(sim,u,null);return false;}
 if(ctx.role==='civilian'&&u.civ&&now<(u.civ.panicUntil||0)){if(I)endIntent(sim,u,null);return false;}
 const th     =nearestInfected(sim,u,P0.near);
 if(!th||th.d<P0.onHim||I&&now>I.until){if(I)endIntent(sim,u,null);return false;}
 if(!I){
  const src=sourceFor(sim,u);if(!src)return false;
  u.meleeIntent={kind:'pickup',on:th.v.id,src,since:now,until:now+P0.most,doneAt:null};
  MIND.stats.pickups++;
  logEv(sim,{kind:'rung',a:u.id,b:null,why:'pickup',obj:src.key||null});
 }
 const J=u.meleeIntent,src=J.src;
 if(dist(u,src.at)>1.2){
  if(now>=(J.pathAt||0)||!u.path||!u.path.length){J.pathAt=now+.8;u.path=sim.pathTo?sim.pathTo(u,src.at):[src.at];u.goal=src.at;}
  u.intent=src.kind==='ground'?'Going for the '+estOf(src.key).name+' on the ground':'Going for something to fight with';
  return true;
 }
 u.path=[];u.goal=null;
 if(J.doneAt==null)J.doneAt=now+(src.kind==='ground'?P0.stoop:P0.take);
 if(now<J.doneAt){u.intent=src.kind==='ground'?'Picking it up':src.c.kind==='drawer'?'At the kitchen drawer':'At the '+(src.c.label||'shelf');return true;}
 let key=null,own=false;
 if(src.kind==='ground'){
  /* his own weapon, pulled from him, comes back to his hands as his (grapple.js clears the loss); anything else is his
     weapon of opportunity */
  own=!!(u._grDisarmed&&u._grDisarmed.key===src.it.key);
  if(sim.meleePickUp&&sim.meleePickUp(u,src.it))key=src.it.key;
 }
 else if(S.ledgerTake(sim.town,src.b.planId,src.c.id,'tools',1)>0)key=src.c.kind==='drawer'?'kitchenknife':shelfObj(sim,u);
 endIntent(sim,u,null);
 if(!key)return false;
 if(!own){u.meleeObj=key;u.meleeArm=OBJ[key]?OBJ[key].arm:estOf(key).arm;}
 MIND.stats.taken++;
 logEv(sim,{kind:'weapon',a:u.id,b:null,tech:'pickup',obj:key,out:'taken'});
 return true;
}

/* ---- the rungs, in order ------------------------------------------------------------------------------------------------ */
/* The think's rungs (marked .think) are asked in registration order at the man's own think. The contact engine's hooks
   live in the same registry and are asked by it, at the blow: 'strike' (u, {target, key, pair}) -> false to hold it;
   'aim' (u, {target, key, tech}) -> a part, or null for the engine's own aim; and the retention answer, 'retain' (u,
   {held, by, muzzleOn}) -> {act ('pull'|'turn'|'strike'|'clamp'|'fire'), why}, for grapple.js when a hand is on his
   weapon. Each is called with the battle as `this`. */
quietRung.think=helpRung.think=pickupRung.think=true;
S.meleeRungs.register('quiet',quietRung);
S.meleeRungs.register('help',helpRung);
S.meleeRungs.register('pickup',pickupRung);
function runRungs(sim     ,u     ,role     ){
 const ctx={sim,role,now:sim.time};
 for(const r of S.meleeRungs.list()){if(r.fn&&r.fn.think&&r.fn(u,ctx))return true;}
 return false;
}
/* The untrained answer (the townspeople): a person of the town with nothing in his hands, who has never fought, does not
   trade blows with one of them while he can get away from it; cornered or held he does, in his manner. */
function untrainedHolds(sim     ,u     ,v     ){
 return!!((u.civilian||u.civ)&&v&&v.zombie&&!u.meleeObj&&!held(sim,u)&&!(sim.canShoot&&sim.canShoot(u))&&
  sim.meleeSkillOf(u,'strikes')<.3&&!cornered(sim,u,v));
}
/* (The trial) What his hands can still do. The review of Blows found a man fighting on with the hand he had broken on a
   frame's plate, every punch his right, and nothing in the mind reading the break. An arm with a broken bone in it
   (injuries.js's record of his bones: the wrist the fist takes back, melee-contact.js meleeFistBack; a forearm broken in a
   parry) does not punch, nor a frame's arm that is lost or has failed (machines.js). With one arm whole he punches with it
   (the 'side' rung, which mcStrike asks); with neither he holds his punches; a man down is stamped where he lies by a man
   on his feet (his foot: no hand, and Blows puts nothing of a stamp back into a fist); and a frame whose plate broke his
   hand he does not punch again bare-handed while it stands. */
const ARM_BONE     ={wrist:1,forearm:1,humerus:1,elbow:1,hand:1};
function armsOut(u     ){
 const o={L:false,R:false};
 if(!u)return o;
 if(u.mech&&u.mb&&u.mb.limbs){const L=u.mb.limbs;o.L=!!(L.la&&(L.la.lost||L.la.fn));o.R=!!(L.ra&&(L.ra.lost||L.ra.fn));return o;}
 for(const b of (u.injury&&u.injury.bones)||[])if(ARM_BONE[b.bone]||ARM_BONE[b.site]){if(b.side==='L')o.L=true;else if(b.side==='R')o.R=true;}
 return o;
}
S.meleeArmsOut=armsOut;
const lying=(v     )=>!!v&&(v.incapacitated||v.posture==='prone'||!!(v.mbal&&(v.mbal.mode==='down'||v.mbal.mode==='falling'))||!!(v.bal&&(v.bal.mode==='down'||v.bal.mode==='falling')));
/* the frames whose plate broke a hand of his (a WeakMap: nothing hung on a man) */
const BROKE_ON=new WeakMap();
const baseFistBack=P.meleeFistBack;
if(baseFistBack)P.meleeFistBack=function(u     ,res     ,v     ){
 const n0=u&&!u.mech?((u.injury&&u.injury.bones)||[]).length:0;
 const r=baseFistBack.apply(this,arguments);
 if(u&&!u.mech&&v&&v.mech&&((u.injury&&u.injury.bones)||[]).length>n0){let s=BROKE_ON.get(u);if(!s){s=new Set();BROKE_ON.set(u,s);}s.add(v.id);}
 return r;
};
function strikeHook(           u     ,c     ){
 const v=c&&c.target;if(!on()||!u||!v)return undefined;
 if(untrainedHolds(this,u,v)){MIND.stats.untrained++;return false;}
 /* (The trial) his hands, bare */
 if(c.key==null&&!u.zombie&&!lying(v)){
  const o=armsOut(u);
  if(o.L&&o.R){MIND.stats.noHands=(MIND.stats.noHands||0)+1;return false;}
  if(v.mech){const s=BROKE_ON.get(u);if(s&&s.has(v.id)){MIND.stats.plateShy=(MIND.stats.plateShy||0)+1;return false;}}
 }
 return undefined;
}
/* (The trial) bare-handed at a man down: the stamp, from his feet */
const prevTechHands=S.meleeRungs.get?S.meleeRungs.get('tech'):null;
function handsTech(           u     ,c     ){
 if(on()&&u&&!u.zombie&&c&&c.key==null&&c.target&&lying(c.target)&&!lying(u)&&(u._ph==null||u._ph>.7)){MIND.stats.stamps=(MIND.stats.stamps||0)+1;return'stamp';}
 return prevTechHands?prevTechHands.call(this,u,c):null;
}
/* (The trial) the hand a punch is thrown with: the left when the right is out and the left is whole */
function handsSide(u     ,c     ){
 if(!on()||!u||c&&c.tech&&c.tech!=='punch')return null;
 const o=armsOut(u);
 return o.R&&!o.L?'L':null;
}
/* What he aims at: one of them stops only for its brain (FICTION), and he goes for the head as far as he believes it
   and his hands are steady enough to put a blow there; a man who has not learnt it, or is past fine control, hits the
   body, the bigger thing. */
function aimHook(           u     ,c     ){
 const v=c&&c.target;if(!on()||!u||!v||!v.zombie)return null;
 const role=roleOf(u);let th=this.lessonPeek?this.lessonPeek(u,'head'):headPrior[role];
 if(!(th>=0))th=headPrior[role];
 return th*this.meleeManner(u).fine>=MIND.manner.head?null:'trunk';
}
/* A hand on his weapon: what he knows to do, as fear lets him (MELEE-M1A-REVISED.md, "Added 2026-10-18"). */
function retainHook(           u     ,c     ){
 if(!on()||!u||u.zombie)return null;
 const R=MIND.retain,hw=c&&c.held||null,M=this.meleeManner(u);
 const know=Math.max(u.police?R.police:0,this.meleeSkillOf(u,'grappling'))*M.fine;
 if(know<R.know)return{act:'pull',why:'untrained'};
 if(hw&&hw.holster)return{act:'clamp',why:'retention'};
 if(c&&c.muzzleOn&&this.canShoot&&this.canShoot(u)&&M.calm>=R.fire)return{act:'fire',why:'the muzzle is on it'};
 return{act:know>=.5?'strike':'turn',why:'trained'};
}
S.meleeRungs.register('strike',strikeHook);
S.meleeRungs.register('aim',aimHook);
S.meleeRungs.register('retain',retainHook);
S.meleeRungs.register('tech',handsTech);
S.meleeRungs.register('side',handsSide);
P.meleeMind=function(u     ,role     ){return on()&&u&&!u.zombie&&u.alive?runRungs(this,u,role||roleOf(u)):false;};
const infected=(sim     )=>!!(sim.infectedFoe?sim.infectedFoe():sim.outbreak||sim.mode==='survival');
const free=(sim     ,u     )=>!u.manual&&!u.possessed&&!(sim.time<(u.playerOrderedUntil||0))&&!u.mounted&&!u.carried&&u.dragging==null&&u.treating==null&&!u.lifted;
/* Cornered: no free ground a few metres away from it (the fan ai-soldier.js handToHand gives ground along). */
function cornered(sim     ,u     ,v     ){
 if(u._mmCornT!=null&&sim.time-u._mmCornT<.5&&u._mmCornV===v.id)return u._mmCorn;
 const away=D.atan2(u.y-v.y,u.x-v.x);let open=false;
 for(const off of [0,.55,-.55,1.1,-1.1]){
  const p={x:u.x+D.cos(away+off)*2.5,y:u.y+D.sin(away+off)*2.5};
  if(p.x<1||p.y<1||p.x>sim.map.w-1||p.y>sim.map.h-1||sim.blocked&&sim.blocked(Math.round(p.x),Math.round(p.y),.35))continue;
  open=true;break;
 }
 u._mmCornT=sim.time;u._mmCornV=v.id;u._mmCorn=!open;
 return!open;
}

/* ---- the hooks ------------------------------------------------------------------------------------------------------------ */
/* A soldier's think, and an officer's after his job (police-ai.js thinkUnit -> ai-soldier.js aiThink). */
const baseHands=P.handToHand;
P.handToHand=function(u     ){
 if(!on()||!u||u.zombie||!infected(this)||!free(this,u))return baseHands.apply(this,arguments);
 this.meleePicture(u);
 if(runRungs(this,u,roleOf(u)))return true;
 return baseHands.apply(this,arguments);
};
/* A person of the town: his fear and his flight first (outbreak.js), then the rungs over what it chose. */
const baseCiv=P.thinkCivilian;
if(baseCiv)P.thinkCivilian=function(u     ){
 const r=baseCiv.apply(this,arguments);
 if(!on()||!u||!u.alive||u.lifted||!u.civ||!free(this,u))return r;
 this.meleePicture(u);
 runRungs(this,u,'civilian');
 return r;
};
/* At the trigger, at one of them: the shot or going quiet. Outermost of the shoot wrappers. */
const baseShoot=P.shoot;
P.shoot=function(u     ,target     ){
 if(!on()||!u||!target||!target.zombie||u.zombie||u.vehicle||u.mountShooter||!free(this,u)||u.burstRemaining>0)return baseShoot.apply(this,arguments);
 /* one that has hold of one of ours is not a lone walker to take quietly: the shot's own plan decides (zFirePlan: a
    sound shot, or go to them), and the help rung once he is there (the integrator's join at 6.4). But not with his
    friend inside where his round could go (friendInSpread; the 6.4 review: line-of-fire.js leaves a man at the mark to
    "his judgement", and his judgement was distance alone): he checks fire and goes to him, by hand where he is near
    enough (the help rung), else to them (fire-modes.js zCloseOn). */
 const mine=heldBy(this,target).filter(w=>w.team===u.team);
 if(mine.length){
  const w=mine.find(x=>friendInSpread(this,u,x,target));
  if(!w)return baseShoot.apply(this,arguments);
  MIND.stats.checkHeld++;
  u.cooldown=Math.max(u.cooldown||0,.25);
  const nm=(this.ensurePerson&&this.ensurePerson(w)||{}).name||'one of ours';
  if(!helpRung(u,{sim:this,role:roleOf(u),now:this.time})&&!(this.zCloseOn&&this.zCloseOn(u,w,target)))
   u.intent='Check fire: '+nm+' is in its hands, inside where his round could go';
  return;
 }
 const I=u.meleeIntent,now=this.time;
 if(I&&I.kind==='quiet'){
  if(quietRung(u,{sim:this,role:roleOf(u),now})){u.cooldown=Math.max(u.cooldown||0,.25);MIND.stats.waited++;return;}
 }else if(!I&&!held(this,u)&&now>=(u._mqAt||0)){
  u._mqAt=now+MIND.every;
  const g=this.goQuiet(u,null,target);
  if(g&&g.quiet&&g.first.v){startQuiet(this,u,g.first.v,g);u.cooldown=Math.max(u.cooldown||0,.25);return;}
 }
 return baseShoot.apply(this,arguments);
};
/* The section's word: "knives". */
const baseDrill=P.drillSection;
if(baseDrill)P.drillSection=function(sec     ){
 const r=baseDrill.apply(this,arguments);
 if(!on()||!sec||!infected(this)||this.time<(sec._mkAt||0))return r;
 sec._mkAt=this.time+MIND.knives.every;
 const node=this.commandNet&&this.commandNet.squads&&this.commandNet.squads[sec.key];
 const L=node&&this.unitById?this.unitById(node.leader):null;
 if(!L||!L.alive||L.incapacitated||L.zombie)return r;
 const g=this.goQuiet(L);
 const W=sec.meleeKnives;
 if(g&&g.quiet){
  if(!W||this.time>W.until-MIND.knives.for/2){
   sec.meleeKnives={by:L.id,at:this.time,until:this.time+MIND.knives.for,theta:g.theta,rho:g.rho};
   if(!W){MIND.stats.knives++;logEv(this,{kind:'rung',a:L.id,b:null,why:'knives'});}
  }
 }else if(W&&g&&(g.why==='shot'||g.why==='next'||g.why==='crowd'))sec.meleeKnives=null;
 return r;
};

/* ---- the exchange (melee.js) in his manner ---------------------------------------------------------------------------- */
/* Where the 6.1 exchange still fights (men against men until M1b; every fight while the contact engine is not loaded):
   his technique is spoilt by fear first (fine control), and his attempts come quicker the more frightened he is. */
const baseSkill=P.meleeSkill;
P.meleeSkill=function(u     ){
 const s=baseSkill.apply(this,arguments);
 if(!on()||!u||u.zombie)return s;
 return s*this.meleeManner(u).fine;
};
const baseAttack=P.meleeAttack;
P.meleeAttack=function(attacker     ,defender     ){
 if(!on()||!attacker||!defender||attacker.zombie||!attacker.alive||defender.dead)return baseAttack.apply(this,arguments);
 if(untrainedHolds(this,attacker,defender)){MIND.stats.untrained++;return null;}
 const r=baseAttack.apply(this,arguments);
 /* An attempt takes the time a blow takes whether it lands or comes to nothing (the 6.1 roll let a parried man try
    again on the next step, sixty times a second); a frightened man's come quicker. The contact engine keeps its own
    clock (r null). */
 if(r&&attacker.melee){
  const a=attacker.melee,arm=this.meleeWeapon(attacker),M=this.meleeManner(attacker);
  if(a.nextAt<=this.time&&(r.outcome==='parried'||r.outcome==='countered'))a.nextAt=this.time+1/(arm.speed*M.tempo);
  else if(a.nextAt>this.time)a.nextAt=this.time+(a.nextAt-this.time)/M.tempo;
 }
 return r;
};
/* A man who goes down drops what he picked up where he fell; his intent goes with him. */
const baseIncap=P.incapacitate;
P.incapacitate=function(u     ,dead     ,reason     ){
 const was=on()&&u&&!u.zombie&&!u.incapacitated&&u.alive;
 const r=baseIncap.apply(this,arguments);
 if(was&&(!u.alive||u.incapacitated)){
  if(u.meleeIntent)endIntent(this,u,null);
  /* only what is still in his hand: a blade already fallen from a cut hand, left in a body or snapped is not dropped twice */
  if(u.meleeObj&&u.meleeObj!=='fist'&&(!this.meleeObjOf||(S.meleeBaseKey?S.meleeBaseKey(this.meleeObjOf(u)):this.meleeObjOf(u))===u.meleeObj)){
   if(this.meleeDrop)this.meleeDrop({key:u.meleeObj,x:u.x,y:u.y,owner:u.id,t:this.time});
   if(this.meleeEvent)this.meleeEvent({kind:'weapon',a:u.id,b:null,obj:u.meleeObj,out:'dropped'});
   u.meleeObj=null;
  }
 }
 return r;
};
})(typeof globalThis!=='undefined'?globalThis:this);
