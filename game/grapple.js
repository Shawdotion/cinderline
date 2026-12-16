/* GENERATED from src/grapple.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The grab, hold, pull and bite, and weapon retention (melee.md §4.10-§4.11, §15.3 C2; MELEE-M1A-REVISED.md, "Added
   2026-10-18"). Owner: C. Under S.meleeModel; wraps P.zReach (z-store.js).

   With the model on, the infected's reach for a man (P.zReach, the one function their act calls) is not a roll of the
   old exchange: it is a hand travelling to him over its own time, which he may see and answer (melee-contact.js: cover,
   block, step back, step aside, or hit it first), and which closes where its hands meet him — a sleeve, the collar, the
   muzzle of the rifle he holds in front of him, an ankle if it is on the ground. From then a grip is a force:
   - EACH HOLDER PULLS ALONG ITS OWN LINE, from where it holds him toward where it is (250-350 N, precinct.md §2.3;
     infection.js IN.pull), no more than its hand holds on what it has (its grip strength, S.bodyOf of the person it was,
     times the friction of cloth, skin or a barrel: EST). Two on one side add; two on opposite sides partly cancel. One
     that is off its feet still grips, and hangs its weight on him (§4.11: .3-.5 of it), which tips him about his feet.
     The sum is men-balance.js's (P.manForce): a sway, a drag, or a fall when his feet cannot give way to it.
   - THE MOUTH. Its arms and its feet close the distance (the pull and its drive, EST 200 N); his frame of straight arms
     (EST 380 N, by his strength) and his leaning away hold it off. A frame placed on the jaw and throat holds the head off
     his forearms (.3 + .6·skill of its lunges, less as fear spoils fine control: §4.11); placed on the chest, the head turns
     onto a forearm. With no frame the mouth reaches what is nearest it: a held arm where its pull and his pull back have
     put it (GR.arm: the hand or the forearm when it is at its mouth, nothing of it when he holds it off), the neck and
     face once it is in close; on the ground, anything. It bites at its act's own
     cadence (its kind's rate), with a jaw that works (zbody.js); the part goes to infection.js (seam 2, u.bitePart), which
     decides skin against cover.
   - WHAT HE DOES, by his own estimate of what each choice costs him (the same structure as §4.6; skill sharpens the
     estimate, the untrained man's repertoire is smaller): pull back and brace (the tug-of-war), frame, strip a hand at the
     thumb (his two hands' peel against its thumb's share of its grip), shove it off (body.js's shove impulse into
     zbody.js's balance; its grip lets go if the shove's force is more than its hand holds), strike its head with what he
     holds (melee-contact.js's race: the knife through the orbit), shrug off a held jacket. The minds may choose instead
     (S.meleeRungs 'held').
   - FRIENDS. A friend at his side hauls him (a grip of his own, pulling the other way: §4.11), or strikes the holder
     through the near-scan; hauling the holder by the collar loads its grip until it slips. Who goes to help is the minds'
     (melee-mind.js); a friend already within arm's reach hauls by reflex unless a mind has said otherwise.
   - WEAPON RETENTION. A long gun grabbed by the muzzle or the handguard is an object between two bodies: grip force against
     grip force along it, and the pull's sideways part twisting it about his hands against his wrists (two hands, EST 50
     N·m: body.js) with the leverage of the barrel in front of them. A sling ties it to him: it cannot be pulled away,
     only turned, and the pull goes into his body. Unslung, a pull beyond his hands' hold takes it. The untrained man pulls
     back; the trained one steps in (the lever shortens), turns the muzzle onto it and shoves to break the grip; a man may
     fire while it is held, but only where the muzzle points. A holster is snatched device by device (S.holsters: Level I
     to Level III), each released by its own movement by one who knows it, only tugged by one who does not; an officer's
     hand clamped on it stops the release. A weapon pulled free belongs to whoever holds it; a dropped one lies where it fell
     (P.meleeDropped). The infected grab a muzzle as they grab anything, and cannot use it.

   The rows are placed here between core calls (their HOLDING flag pins them in the body phase): a holder kept at its grip's
   distance along its line, dragged with him, torn off past 1.35 m. The old flags stay the public face every reader knows
   (u.melee.grappledBy: the first holder; h.melee.grappling), so z-store.js's HELD and HOLDING, the police, the withdrawal and
   the panels see a man held as they always did. A man's own dice only; the battle's stream is never drawn.

   THE CONTRACT:
   grip = {id, holder, held (entity ids), part (on the held body: an S.cqcJoints name, or 'weapon'), what ('sleeve'|'collar'|
           'jacket'|'leg'|'wrist'|'weapon'|'haul'), by ('hand'|'hands'|'teeth'), hands (1|2), F (N, now), Fmax (N, its hand's
           hold), line {x,y} (unit, held -> holder), since (t), weapon (a held-weapon id) | null, d (m between centres)}
   held  = {id, weapon (the weapon's key), owner (entity id: whose it was), grips [grip ids], at {[grip id]: m from the butt},
           sling (bool), holster (S.holsters key while still holstered) | null, muzzle {x,y,z} (unit, where it points now),
           torque (N·m about the owner's hands), since (t), custody (entity id holding it when it comes free) | null}
   P.grip(holder, held, part, hands, what) -> grip | null
   P.gripsOn(u) -> [grip]        grips on him and by him ([] while the model is off)
   P.stripGrip(u, grip)          P.releaseGrips(u, why)          P.gripsBetween(a, b) -> n        P.gripHandsFree(u) -> 0..2
   P.gripHaul(helper, u) -> grip  a friend hauling him (or, u one of the infected, hauling it off by the collar)
   P.weaponGrab(by, owner, part) -> held | null     part: 'muzzle'|'handguard'|'holster'|'baton'|'knife hand'
   P.heldWeaponOf(u) -> held | null                 P.meleeDropped() -> [{key, x, y, owner, t}]      P.meleePickUp(u, item)
   P.stepBodyBlocked(u, x, y) -> bool               a standing body where his step would land (for men-balance.js) */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S}=root.CinderSim,P=S.prototype;
const DM=()=>root.CinderDMath;
const clamp=(x     ,a     ,b     )=>x<a?a:x>b?b:x;
const MM=S.meleeModel||(S.meleeModel={on:true});
const on=()=>MM.on===true;
const G=9.81;
/* (Flesh and bone) the bodies' switch (flesh-men.ts, loaded after this file, so read when asked): with it on, what holds
   a man comes after him on its own legs and a reach's stumble takes the reach's time. Off with
   S.fleshModel.grip = false. */
const BODIED=()=>{const F=S.fleshModel;return !!(F&&F.on&&F.grip!==false);};

/* ---- the numbers (EST unless cited; melee.md §4.10-§4.11, §13) ---------------------------------------------------- */
const GR=MM.grapple=Object.assign(MM.grapple||{},{
 reachT:{walker:.32,runner:.22,brute:.38,crawler:.42,screamer:.3,bloater:.42,def:.32},   // s: its hands to him (a lurch with the arms up)
 telegraph:.15,               // s of that lurch readable before its hands move (arms up, the body leaning in)
 armReach:.95,                // m between centres a standing one's grab closes at (its arm by stature, .7, and a lean, .25)
 lurch:.5,                    // m the stumbling step of its reach carries it in (EST: about a short stride, 0.6-0.7 m)
 groundReach:.85,             // m, one lying reaches a foot
 hold:{cloth:.7,skin:.45,weapon:.8,leather:.55,steel:.3},   // steel: polished plate, its edges and lames the only purchase (EST, Steel 6.6)   // share of a hand's grip force that holds against a pull on what it has
 handShare:.5,                // one hand's share of the grip a body record gives (the dominant hand's, physique.js)
 pull:300,oneArm:.6,          // N a holder pulls (precinct.md §2.3; infection.js IN.pull, 250-350); one arm working: this share
 lying:.5,                    // one lying pulls this share of it
 drive:200,                   // N its feet drive it in on him (melee.md §4.11)
 hang:{share:.4,lever:.25},   // one off its feet hangs this share of its weight on the grip (§4.11: .3-.5); the grip's lever about his feet (m)
 frameF:380,                  // N straight arms hold (§4.11), by his strength
 held:{base:.3,skill:.6,fear:.4},   // a frame on the jaw holds the head off .3 + .6·skill of its lunges, less fear (§4.11)
 oneHand:.6,                  // a frame of one arm (the other holds a weapon): this share of the force and of the head held off
 gap:{close:.6,open:.4,k:.0015,min:.42,arm:.72},   // m/s closing and opening at most, m/s per N of the difference, body contact, arm's length
 lean:.35,                    // pulling back, his lean holds this share of μ·M·g on the holder's line
 mouth:.5,                    // m between centres at which the mouth is on his neck or face (M9: .12 m past body contact)
 strip:{T:.35,skill:.35,fear:.3,thumb:.25,peel:.5},  // s: T + skill·(1 − skill) + fear·fear; its thumb's share of its grip; his peel share
 slip:[1.5,3],                // s to shrug off a held jacket, the expert at the short end
 tear:1.35,                   // m: a grip farther than this is torn off
 haul:{share:.55,reach:1.25}, // a friend hauls with this share of μ·M·g (his fighting stance's hold); he must be this close
 bite:{hand:.2,forearm:.25,upper:.25,trunk:.3,leg:.25,neck:.55,face:.45,J:3},   // severity by part; J of a bite (325-382 N over millimetres: Waltimo & Könönen 1995)
 think:.25,                   // s: a held man reconsiders this often
 horizon:1.5,                 // s his estimate of what a choice costs looks ahead
 heldCost:.3,                 // what being held by one costs him over that horizon, in bites' worth (he cannot get away, more come, it may pull him over)
 dwell:.6,margin:.1,          // s a frame or a lean is kept before he reconsiders; how much better another choice must look
 jaw:[.3,.4],                 // his estimate that his fist breaks its jaw: base + skill·k (a jaw goes at about 1.8 kN: melee-contact.js)
 sd:{base:.25,skill:.2},      // the spread of his estimates: .25 untrained, .05 expert (§4.6)
 headRoom:.3,                  // m: a long thing's head lands on one held closer than where its head begins and this (EST: his hands' way out from his chest)
 stop:{knife:[.25,.5],blade:[.4,.35],axe:[.45,.3],hammer:[.3,.3],club:[.08,.12],pry:[.25,.3],'long gun':[.15,.2],polearm:[.3,.3],hand:[0,0]},  // his estimate that a blow to its head ends it: base + skill·k, by kind
 rifle:{tauW:50,cone:.3,guard:.6,turn:2.5,step:.15,shotCone:.1},  // N·m his wrists; rad either side of his facing where its hands meet the muzzle, the handguard; rad/s per excess; m stepped in; rad a shot may be off the target
 snatch:{tug:.5,clamp:.3,know:{police:'police',army:'army'}},     // s a tug costs one who does not know the release; s for his hand to clamp it
 /* THE HELD ARM (the 6.4 review): a sleeve or a wrist in its hands is a point between his shoulder and its mouth. Its
    arms draw it in with its pull (no more than its hand holds); his elbow and shoulder draw it back: his elbow's flexors
    about the point held (EST 65 N·m for the standard man, men's isometric elbow flexion 60-75 N·m, over the lever from
    his elbow to it: half his forearm to a sleeve, all of it to a wrist, so a wrist is the harder to keep), no more than
    his shoulder and back give a one-armed row (EST 450 N), by his strength, tiredness, a hurt arm, and fear spoiling
    the pull (EST .2, as the strip's peel), at full only while pulling, a reflex share of it otherwise.
    The point moves by the difference (k m/s per N, at most v m/s: EST), from half out when its hands closed on it (e0).
    His reach sets where it can be: folded in, his forearm across his chest (pMin, EST), out to his straight arm (his
    segments, S.bodyOf); the bodies' distance (the gap above) less that is how far before its centre its hands hold it,
    never nearer than its chest (hMin: as the bodies close, his arm folds). Its mouth is fwd before its centre and darts
    a little further (bite, EST: its head on its neck). His forearm and hand lie along the line toward it as far as his
    elbow is straight (bent, they lie across his chest); it bites the part of them its mouth reaches, and nothing of the
    arm when the arm is out of its reach. While his arm gives, the pull reaching his body is what his arm holds. */
 arm:{elbow:65,row:450,k:.004,v:1.5,fwd:.12,bite:.1,pMin:.2,hMin:.2,e0:.5,fear:.2,
  share:{pull:1,none:.6,strike:.5,strip:.4,retain:.5,slip:.3,shove:0,frame:0}},
 /* (decided 2026-12-15, with the bodies) A HAND DRAGGED OPEN. Its pin (flesh-men.ts) holds what its grip can and no
    more: pulled harder, it is at its limit (g.pinOver, the share of the step) and is dragged along what it held, off its
    hold by g.pinGap. A fist closed on cloth holds a fold of it, a few centimetres; dragged further than that the cloth
    comes out of the fingers, and a hand that has not caught it again within a reaction has lost it. slide: m off its hold
    before it is out of the fingers, by what it holds (EST: a fistful of cloth .04, a wrist's skin .025, leather .03,
    polished plate .015); T: s it stays off before the hold is gone (EST: a reaction, .1 s); over: the share of the step
    at its limit that counts as being dragged (a hand off its hold that the pull is not dragging is only moving). */
 open:{slide:{cloth:.04,skin:.025,leather:.03,steel:.015,weapon:.05},T:.1,over:.5},
 /* (decided 2026-12-15) holders of one man stand where their bodies fit: no nearer each other than two bodies side by side
    (EST .5 m between centres: a man's shoulders are .4 to .46 m across), each moved round him on its own legs; and each
    turns to face the man it holds, as fast as a body turns (z-fight.ts ZF.root.turn, 4 rad/s) */
 crowd:{apart:.5,turn:4},
 /* (decided 2026-12-15) A MAN OFF HIS FEET (groundChoose). EST unless cited. near: m from his hips one counts as on him;
    reach: m a kick reaches from his hips, an arm from his chest; times (s) each act is held before he looks again;
    kick and buck: his estimate that it throws one off him (base + skill·k); guard: his feet on its hips hold it off
    (base + skill·k of its lunges); scramble: what crawling off is worth while held (held) and free (free); rise: s with
    nothing on him before he goes for his feet. */
 ground:{near:1.3,reach:{leg:1.0,arm:.75},T:{cover:.6,frame:.6,guard:.6,kick:.45,strike:.45,buck:.6,seize:.5,scramble:.7},
  kick:[.25,.45],buck:[.2,.4],guard:[.45,.35],scramble:{held:.15,free:.6},fist:.5},
 stats:{reaches:0,grips:0,missed:0,blocked:0,stepped:0,aside:0,covered:0,lunges:0,bites:0,framed:0,strips:0,stripFails:0,shoves:0,
  shovesHeld:0,slips:0,released:0,torn:0,slipped:0,hauls:0,weapons:0,turned:0,taken:0,dropped:0,snatches:0,snatchFails:0,shotsHeld:0,
  armOut:0,choices:{},jawsDue:0,jawsIdle:0,jawsEmpty:0,jawsLate:0,opened:0,spread:0,ground:{},groundLanded:0}
});
const IN=()=>S.infectionModel||{pull:{each:300}};

/* ---- the registry ------------------------------------------------------------------------------------------------- */
function GS(sim     ){return sim._gr||(sim._gr={grips:new Map(),of:new Map(),seq:0,held:new Map(),hseq:0,dropped:[],men:new Set(),rows:new Set()});}
const ent=(sim     ,id     )=>id==null?null:typeof id==='object'?id:sim.entity?sim.entity(id):sim.units[id];
const alive=(u     )=>!!(u&&u.alive&&!u.dead&&!u.editorRemoved);
function link(s     ,id     ,gid     ){let l=s.of.get(id);if(!l)s.of.set(id,l=[]);if(!l.includes(gid))l.push(gid);}
function unlink(s     ,id     ,gid     ){const l=s.of.get(id);if(!l)return;const i=l.indexOf(gid);if(i>=0)l.splice(i,1);if(!l.length)s.of.delete(id);}
function gripsOf(s     ,id     ){const l=s.of.get(id),out=[];if(l)for(const k of l){const g=s.grips.get(k);if(g)out.push(g);}return out;}
const onHim=(s     ,id     )=>gripsOf(s,id).filter(g=>g.held===id);
const byHim=(s     ,id     )=>gripsOf(s,id).filter(g=>g.holder===id);
const hostile=(sim     ,g     )=>{const A=ent(sim,g.holder);return!!(A&&A.zombie)||g.what!=='haul';};
function zDown(sim     ,h     ){const b=h&&h.bal;return!!(h&&(h.posture==='prone'||h.zcrawl||b&&(b.mode==='falling'||b.mode==='down'||b.mode==='crawl'||b.mode==='rising')));}
function manDown(u     ){const b=u&&u.mbal;return!!(u&&(b&&(b.mode==='falling'||b.mode==='down')||(u._ph!=null?u._ph<.34:u.posture==='prone')));}
function bodyOf(sim     ,u     ){return sim.bodyOf?sim.bodyOf(u):S.bodyOf(u);}
function massOf(sim     ,u     ){const c=u._lcap;return c&&c.mass>0?c.mass:sim.locoMass&&!u.zombie?sim.locoMass(u):bodyOf(sim,u).mass;}
function armsOf(sim     ,h     ){return h.zombie&&sim.zArmsWorking?sim.zArmsWorking(h):2;}
/* Where one may be put: a man's test (the ground's solids), and for a row of the store also the store's own walk raster
   (0.5 m cells, a body's 0.25 m clear of any wall), which the core keeps every row out of; a man's test is looser at a
   wall's edge, and a row put there stood in the wall (test-living-2-z.cjs; the integrator's join at 6.4). */
function standBlocked(sim     ,h     ,x     ,y     ){
 if(sim.blocked&&sim.blocked(x,y,.2))return true;
 const Z=h&&h.isRow?sim.Z:null,c=Z&&Z.c,ZS=root.CinderZSchema;
 if(!c||!c.blk||!ZS)return false;
 const ci=ZS.ci,rgw=Math.floor(c.ctrl[ci.rgw])||0,rgh=Math.floor(c.ctrl[ci.rgh])||0,rc=c.ctrl[ci.rcell]||.5;
 const cx=Math.floor(x/rc),cy=Math.floor(y/rc);
 return!(cx>=0&&cy>=0&&cx<rgw&&cy<rgh)||c.blk[cy*rgw+cx]!==0;
}

P.grRand=function(u     ){u._grN=(u._grN|0)+1;return S.livingDice((this.diceSeed>>>0)^0x2c9a6f13,typeof u.id==='number'?u.id:0,u._grN);};
P.grGauss=function(u     ){const D=DM(),a=Math.max(1e-12,this.grRand(u)),b=this.grRand(u);return Math.sqrt(-2*D.ln(a))*D.cos(6.283185307179586*b);};

/* What a hand holds against a pull on what it has: its grip strength (the body record of the person it was or is) times
   the friction of the thing held; one hand or two. */
function surface(sim     ,u     ,g     ){
 if(g.what==='weapon')return'weapon';
 /* a man in harness (harness.js, Steel 6.6): a hand on his plate finds steel */
 if(u.harness&&S.harnessCoverOf){const hp=g.what==='wrist'?'hand':g.what==='leg'?'tibia':g.what==='sleeve'?'forearm':'trunk',hc=S.harnessCoverOf(u,hp,null);
  if(S.harnessModel&&S.harnessModel.on){if(hc==='harness')return'steel';if(hc==='coatofplates')return'leather';}}
 if(g.what==='wrist'||g.what==='leg'&&!(u.cover&&u.cover.leg))return'skin';
 const part=g.what==='sleeve'?'forearm':g.what==='collar'||g.what==='jacket'||g.what==='haul'?'trunk':null;
 const c=part&&u.cover&&u.cover[part];
 return c==='leather'?'leather':c==='bare'?'skin':'cloth';
}
function holdOf(sim     ,A     ,B     ,g     ){
 const b=bodyOf(sim,A),hands=Math.min(g.hands||1,armsOf(sim,A));
 return b.strength.grip*G*GR.handShare*Math.max(0,hands)*(GR.hold[surface(sim,B,g)]||GR.hold.cloth)*(1-.3*clamp(A.fatigue||0,0,1));
}
function pullOf(sim     ,A     ,B     ,g     ){
 if(g.what==='haul'){const M=massOf(sim,A),mu=A._lcap&&A._lcap.mu?A._lcap.mu:.8;return GR.haul.share*mu*M*G;}
 const arms=armsOf(sim,A);if(arms<=0)return 0;
 const si=Math.sqrt(clamp(bodyOf(sim,A).strength.index,.5,1.5));
 return(IN().pull&&IN().pull.each||GR.pull)*(arms>=2?1:GR.oneArm)*clamp(si,.75,1.2)*(zDown(sim,A)?GR.lying:1);
}

/* ---- the grip ------------------------------------------------------------------------------------------------------- */
const WHAT     ={lEl:'sleeve',rEl:'sleeve',lWr:'wrist',rWr:'wrist',chest:'collar',neck:'collar',lAn:'leg',rAn:'leg',lKn:'leg',rKn:'leg',weapon:'weapon'};
P.grip=function(holder     ,held     ,part     ,hands     ,what     ){
 if(!on())return null;
 const A=ent(this,holder),B=ent(this,held);
 if(!alive(A)||!alive(B)||A===B)return null;
 const s=GS(this),t=this.time;
 part=part||'chest';
 for(const g of byHim(s,A.id))if(g.held===B.id&&g.part===part)return g;
 const dx=A.x-B.x,dy=A.y-B.y,d=Math.sqrt(dx*dx+dy*dy)||1e-6;
 const g={id:++s.seq,holder:A.id,held:B.id,part,what:what||WHAT[part]||'collar',by:(hands||2)>1?'hands':'hand',hands:hands||2,
  F:0,Fmax:0,line:{x:dx/d,y:dy/d},since:t,weapon:null,d:clamp(d,GR.gap.min,GR.tear),
  pinAt:-1,pinF:0,pinGap:0,pinOver:0,pinFor:0};       // (Flesh and bone) what the hold took on his solid body (flesh-men.ts)
 g.Fmax=holdOf(this,A,B,g);
 s.grips.set(g.id,g);link(s,A.id,g.id);link(s,B.id,g.id);
 if(!B.zombie)s.men.add(B.id);
 if(this.initMelee){this.initMelee(A);this.initMelee(B);}
 if(hostile(this,g)){
  if(A.melee)A.melee.grappling=B.id;
  if(B.melee&&B.melee.grappledBy==null)B.melee.grappledBy=A.id;
  if(this.meleeEngage)this.meleeEngage(A,B,'grip');
  GR.stats.grips++;
 }else GR.stats.hauls++;
 if(this.meleeEvent&&g.what!=='weapon')this.meleeEvent({kind:'grip',t,a:A.id,b:B.id,tech:g.what==='haul'?'haul':'grab',part,mech:'grip',out:'held',x:B.x,y:B.y,why:g.what});
 return g;
};
function release(sim     ,g     ,why     ){
 const s=sim._gr;if(!s||!s.grips.has(g.id))return;
 s.grips.delete(g.id);unlink(s,g.holder,g.id);unlink(s,g.held,g.id);
 g.closed=sim.time;g.why=why||null;
 const A=ent(sim,g.holder),B=ent(sim,g.held);
 if(A&&A.melee&&A.melee.grappling===g.held&&!byHim(s,g.holder).some(x=>x.held===g.held))A.melee.grappling=null;
 if(B)syncHeld(sim,B);
 if(g.weapon!=null){const W=s.held.get(g.weapon);if(W){W.grips=W.grips.filter((k     )=>k!==g.id);delete W.at[g.id];if(!W.grips.length&&W.custody==null)s.held.delete(W.id);}}
 GR.stats.released++;
 if(sim.meleeEvent)sim.meleeEvent({kind:'release',t:sim.time,a:g.holder,b:g.held,part:g.part,mech:'grip',out:why==='stripped'?'stripped':'freed',why:why||null,x:B?B.x:null,y:B?B.y:null});
}
/* The old flags, the public face: his first hostile holder, or nobody. */
function syncHeld(sim     ,B     ){
 const s=sim._gr;if(!B||!B.melee||!s)return;
 const on_=onHim(s,B.id).filter(g=>hostile(sim,g));
 if(on_.length){B.melee.grappledBy=on_[0].holder;const A=ent(sim,on_[0].holder);if(A&&A.melee)A.melee.grappling=B.id;}
 else if(B.melee.grappledBy!=null){const A=ent(sim,B.melee.grappledBy);if(!A||!A.melee||A.melee.grappling!==B.id||A.zombie)B.melee.grappledBy=null;}
}
P.gripsOn=function(u     ){
 if(!on()||!this._gr||!u)return[];
 return gripsOf(this._gr,typeof u==='object'?u.id:u);
};
P.gripsBetween=function(a     ,b     ){
 if(!this._gr)return 0;let n=0;
 for(const g of gripsOf(this._gr,a))if(g.holder===b||g.held===b)n++;
 return n;
};
P.stripGrip=function(u     ,g     ){if(g&&this._gr&&this._gr.grips.has(g.id)){release(this,g,'stripped');GR.stats.strips++;}};
P.releaseGrips=function(u     ,why     ){
 const s=this._gr;if(!s||!u)return;
 for(const g of gripsOf(s,typeof u==='object'?u.id:u))release(this,g,why||'released');
};
/* His hands free to strike: two, less an arm held at the wrist or the elbow, less the hands he has on somebody (a friend
   hauling one of them off by the collar has both on it), less what his own act has them doing. */
function handsFree(sim     ,u     ,act     ){
 let n=2;
 const s=sim._gr;
 if(s)for(const g of onHim(s,u.id))if(hostile(sim,g)&&(g.part==='lWr'||g.part==='rWr'||g.part==='lEl'||g.part==='rEl'))n--;
 if(s&&!u.zombie)for(const g of byHim(s,u.id))n-=g.hands||1;
 if(act&&(act.kind==='strip'||act.kind==='slip'||act.kind==='shove'||act.kind==='retain'))n=0;
 else if(act&&act.kind==='frame')n-=act.hands||2;
 return clamp(n,0,2);
}
P.gripHandsFree=function(u     ){return u?handsFree(this,u,u._grAct):0;};
/* Whether he wears a jacket over his shirt: what his cover says, else the season (infection.js's own rule). */
function jacketed(u     ){
 /* a harness is not a coat he can shrug off (Steel 6.6) */
 if(u.harness&&S.harnessModel&&S.harnessModel.on)return false;
 const c=u.cover&&u.cover.trunk;
 if(c)return c==='jacket'||c==='leather';
 return!!(S.settings&&(S.settings.environment==='winter'||S.settings.biome==='winter'));
}

/* ---- the reach (P.zReach, wrapped) --------------------------------------------------------------------------------- */
const baseReach=P.zReach;
P.zReach=function(h     ,man     ,ev     ){
 if(!on()||!h||!man||!h.zombie||man.zombie||man.fixture||!alive(man)||!alive(h))return baseReach?baseReach.apply(this,arguments):undefined;
 return this.zGrab(h,man);
};
function reachOf(h     ){return h._grR||(h._grR={n:0,until:0});}
P.zGrab=function(h     ,man     ){
 const s=GS(this),t=this.time;
 if(this.initMelee){this.initMelee(h);this.initMelee(man);}
 const mine=byHim(s,h.id);
 if(mine.length){
  /* it has hold of somebody: it pulls and bites at what it has; it does not let go to reach for another */
  const g=mine.find(x=>x.held===man.id)||mine[0];
  return this.zLunge(h,ent(this,g.held),g);
 }
 const f=reachOf(h);
 if(f.until>t)return null;
 const dx=man.x-h.x,dy=man.y-h.y,d=Math.sqrt(dx*dx+dy*dy);
 if(this.zCanGrip&&!this.zCanGrip(h)){
  /* no hand that closes: only its mouth, at whatever he has in front of it */
  return d<=GR.mouth+.15?this.zLunge(h,man,null):null;
 }
 const arms=armsOf(this,h),down=zDown(this,h);
 const T=(GR.reachT[h.zombie]||GR.reachT.def)*(arms<2?1.15:1)*(down?1.3:1);
 const p=this.meleeEngage?this.meleeEngage(h,man,'zReach'):null;
 f.n++;f.until=t+T;
 /* (Flesh and bone) its stumble in is made over the reach's own time (gripStep), not in the step its hands land */
 if(BODIED()){const k=this.bodyK?this.bodyK(h):1;f.on=man.id;f.left=down?0:GR.lurch*k;f.rate=T>1e-6?GR.lurch*k/T:0;(s.reach||(s.reach=new Set())).add(h.id);}
 else f.left=null;
 GR.stats.reaches++;
 if(this.mcPush)this.mcPush(t+T,'reach',p?p.id:0,{by:h.id,on:man.id,n:f.n,t0:t});
 if(this.mcAnswerReach)this.mcAnswerReach(man,h,t,t+T,f.n,GR.telegraph);
 return{outcome:'reaching',T};
};
/* Where its hands meet him: an ankle if it is on the ground; the muzzle or the handguard of a long gun he holds out in
   front of him toward it; a forearm he has put up; else by where it comes from: in front, near his middle line the
   collar, else the nearer arm's sleeve; from the side that arm; from behind the collar. */
function meets(sim     ,h     ,man     ,cover     ){
 const D=DM(),a=man.angle||0,fx=D.cos(a),fy=D.sin(a);
 const dx=h.x-man.x,dy=h.y-man.y,d=Math.sqrt(dx*dx+dy*dy)||1e-6;
 const c=(dx*fx+dy*fy)/d,sd=(dx*fy-dy*fx)/d;     // the cosine off his facing, and the side (+ his left: (Right-handed) (sin, -cos))
 const left=sd>=0;
 if(zDown(sim,h))return{part:left?'lAn':'rAn',what:'leg'};
 const gun=longGun(sim,man);
 if(gun&&c>0){
  const off=Math.abs(sd)<1e-9?0:Math.abs(D.atan2(Math.abs(sd),c));
  if(off<GR.rifle.cone)return{weapon:'muzzle',key:gun};
  if(off<GR.rifle.guard)return{weapon:'handguard',key:gun};
 }
 if(cover)return{part:left?'lEl':'rEl',what:'sleeve'};
 if(c>.5){
  /* in front: its hands go to what is nearest them; near his middle that is the collar, then the arm on that side
     (its own aim, off by its own error: EST .1 m) */
  const off=Math.abs(sd)+.1*sim.grGauss(h);
  return Math.abs(off)<.3?{part:'chest',what:'collar'}:{part:left?'lEl':'rEl',what:'sleeve'};
 }
 if(c>-.4)return{part:left?'lEl':'rEl',what:'sleeve'};
 return{part:'chest',what:'collar',behind:true};
}
/* A long gun in his hands (melee.js's own idea of what he holds), as an object key. */
function longGun(sim     ,u     ){
 const k=sim.meleeObjOf?sim.meleeObjOf(u):null;
 return k==='riflebutt'||k==='bayonet'?k:null;
}
const HANDLERS=S.meleeEventKinds||(S.meleeEventKinds={});
HANDLERS.reach=function(e     ){
 const b=e.b,h=ent(this,b.by),man=ent(this,b.on);
 if(!alive(h)||!alive(man))return;
 const f=reachOf(h);if(f.n!==b.n)return;
 f.until=0;
 if(this.zCanGrip&&!this.zCanGrip(h))return;
 const dx=man.x-h.x,dy=man.y-h.y,d=Math.sqrt(dx*dx+dy*dy);
 const down=zDown(this,h),k=this.bodyK?this.bodyK(h):1;
 const reachM=(down?GR.groundReach:GR.armReach)*k;
 const A=man._mf&&man._mf.answer&&man._mf.answer.to===h.id&&man._mf.answer.n===b.n?man._mf.answer:null;
 const live=A&&A.at<=e.t+1e-9;
 const ev     ={kind:'grip',t:e.t,a:h.id,b:man.id,tech:'grab',mech:'grip',out:null,x:man.x,y:man.y,why:A?A.kind:null};
 let out=null,hands=Math.min(2,armsOf(this,h));
 /* the reach is a lurch: its arms come up as it stumbles a step in (EST GR.lurch), so one at the act's 1.5 m gets there
    unless he has moved off; on the ground it only stretches */
 /* (Flesh and bone) what is left of the stumble it has been making since the reach began, and a step's worth more */
 const s0=this._gr;if(s0&&s0.reach)s0.reach.delete(h.id);
 const lurch=down?0:f.left!=null&&BODIED()?Math.max(0,f.left)+(f.rate||0)*(this.stepSeconds||1/60):GR.lurch*k;
 f.left=null;
 if(d>reachM+lurch){out='miss';GR.stats.missed++;if(A&&(A.kind==='back'||A.kind==='aside'))GR.stats[A.kind==='back'?'stepped':'aside']++;}
 else if(d>reachM){
  const need=d-reachM,nx=h.x+dx/d*need,ny=h.y+dy/d*need;
  if(standBlocked(this,h,nx,ny)){out='miss';GR.stats.missed++;}
  else{h.x=nx;h.y=ny;if(!h.isRow&&this.menMoved)this.menMoved(h);}
 }
 if(!out&&live&&A.kind==='block'){
  /* his hands meet its arms on the way: two hands turn both aside, one hand one of them */
  hands-=A.hands||1;
  if(hands<=0){out='blocked';GR.stats.blocked++;}
 }
 if(out){ev.out=out;if(this.meleeEvent)this.meleeEvent(ev);return;}
 const m=meets(this,h,man,live&&A.kind==='cover');
 if(live&&A.kind==='cover')GR.stats.covered++;
 if(m.weapon){this.weaponGrab(h,man,m.weapon);return;}
 const g=this.grip(h,man,m.part,hands,m.what);
 if(g&&m.behind)g.behind=true;
};

/* ---- the held arm (GR.arm) --------------------------------------------------------------------------------------------- */
const ARMG=(g     )=>!!g&&(g.what==='sleeve'||g.what==='wrist')&&g.weapon==null;
const sideOf=(g     )=>g.part&&g.part[0]==='l'?'L':'R';
/* his reach for the point held: folded in (pMin) to his straight arm (pMax), and how far his forearm and hand lie beyond
   it toward the holder when straight (to the wrist offW, to the fingertips offT) */
function armGeo(sim     ,u     ,g     ){
 const seg=bodyOf(sim,u).seg,ua=seg.upperArm||.33,fa=seg.forearm||.27,hd=seg.hand||.19,wrist=g.what==='wrist';
 const pMin=GR.arm.pMin+(wrist?.05:0);
 return{pMin,pMax:Math.max(pMin+.05,ua+(wrist?fa:fa*.5)),offW:wrist?0:fa*.5,offT:(wrist?0:fa*.5)+hd};
}
function armOf(u     ,side     ){const a=u._grArm||(u._grArm={});return a[side]||(a[side]={e:GR.arm.e0,Fm:0,Fs:0});}
/* his pull back on that arm now: his elbow about the farthest point held, his shoulder's row at most, as his act lets him
   (the act once in place; a reflex before) */
function armPull(sim     ,u     ,side     ,act     ,t     ,wrist     ){
 const A=GR.arm,b=bodyOf(sim,u),L=u.injury&&u.injury.limbs,hurt=L?(side==='L'?L.lArm:L.rArm)||0:0;
 const k=act&&act.at<=t?act.kind:'none',sh=A.share[k]!=null?A.share[k]:A.share.none;
 const fear=sim.meleeFear?sim.meleeFear(u):0,fa=b.seg.forearm||.27;
 return Math.min(A.elbow/(wrist?fa:fa*.5),A.row)*b.strength.index*(1-.3*clamp(u.fatigue||0,0,1))*clamp(1-hurt,0,1)*(1-A.fear*fear)*sh;
}
/* Where the held point is and what of his arm its mouth reaches: {e (0 folded, 1 straight), ad (m, its mouth to the point
   along the line), part ('hand'|'forearm') | null}. */
function armNow(sim     ,u     ,g     ){
 const A=GR.arm,G0=armGeo(sim,u,g),st=armOf(u,sideOf(g)),h=ent(sim,g.holder),k=h&&sim.bodyK?sim.bodyK(h):1;
 const e=clamp(st.e,0,1),ad=g.d-(G0.pMin+e*(G0.pMax-G0.pMin))-A.fwd*k,proj=G0.offT*e;
 let part=null;
 if(ad-proj<=A.bite*k){const q=clamp(ad,0,proj);part=g.what==='wrist'||q>G0.offW*e?'hand':'forearm';}
 return{e,ad,part};
}
P.gripArm=function(u     ,g     ){return u&&g&&ARMG(g)?armNow(this,u,g):null;};
/* A step of his held arms: its arms against his, then each holder's hands kept between its chest and his reach. */
function armStep(sim     ,u     ,act     ,t     ,dt     ){
 const A=GR.arm,s=sim._gr,all=onHim(s,u.id);
 for(const side of ['L','R']){
  const gs=all.filter(g=>ARMG(g)&&sideOf(g)===side&&(ent(sim,g.holder)||{}).zombie);
  if(!gs.length){if(u._grArm&&u._grArm[side])delete u._grArm[side];continue;}
  const a=armOf(u,side);
  let Fs=0;for(const g of gs)Fs+=g.F||0;
  const Fm=armPull(sim,u,side,act,t,gs.some(g=>g.what==='wrist'));a.Fm=Fm;a.Fs=Fs;
  const G0=armGeo(sim,u,gs[0]),span=Math.max(.05,G0.pMax-G0.pMin);
  a.e=clamp(a.e+clamp((Fs-Fm)*A.k,-A.v,A.v)*dt/span,0,1);
  for(const g of gs){
   const h=ent(sim,g.holder),G1=armGeo(sim,u,g),sp=Math.max(.05,G1.pMax-G1.pMin),hMin=A.hMin*(sim.bodyK?sim.bodyK(h):1);
   if(g.d-(G1.pMin+a.e*sp)<hMin)a.e=clamp((g.d-hMin-G1.pMin)/sp,0,1);
  }
 }
}

/* ---- the lunge and the bite (its act's cadence, while it holds him) -------------------------------------------------- */
/* (decided 2026-12-15) With its fighting body (z-fight.ts) and the bodies on, a bite is its jaws closing on what its mouth
   is on when its mouth gets there: its act at its cadence sends its head in (the plan's lunge, timed to the act), and the
   jaws close in the step the plan says its mouth is on the part (ph 'on', reached); what they close on is the part of him
   nearest its mouth then, within the jaw's reach, or nothing (z-fight.ts zFightJaws). No table and no dice: his frame,
   his forearm across his face, his hand on its throat count because his body is where its mouth is. The old rule below
   stays for one with no fighting body (far from any fight, the bodies off). */
const JAWS=(sim     ,h     )=>{if(!BODIED()||!S.zFight||!S.zFight.on||!sim.zFightJaws||!sim.fleshOf)return false;const b=sim.fleshOf(h);return!!(b&&b.mode===1);};
function bite(sim     ,h     ,man     ,part     ,gap     ){
 const t=sim.time;
 const region=S.bitePartRegion&&S.bitePartRegion[part]||'arms';
 man.bitePart=part;
 /* no bone breaks under teeth (6.4.1): a jaw closes at 325-382 N, a tenth of what breaks a forearm. Without the contact's
    word the injury model read a bite as a round's energy (severity × 900 J) and broke an arm one bite in four. */
 try{if(sim.woundWith)sim.woundWith(man,{bone:false,mech:'bite',part,energy:GR.bite.J},region,GR.bite[part]||.25,'bite',GR.bite.J,h.id);
  else sim.addWound(man,region,GR.bite[part]||.25,'bite',GR.bite.J,h.id);}
 finally{man.bitePart=null;}
 GR.stats.bites++;
 const lb=man.lastBite;
 if(sim.meleeEvent){const ev     ={kind:'bite',t,a:h.id,b:man.id,tech:'bite',part,mech:'bite',
  out:lb&&lb.t===t?(lb.broke?'bit':'skin held'):'bit',x:man.x,y:man.y,why:lb&&lb.cover||null};
  if(gap!=null)ev.gap=+gap.toFixed(3);                 // m from its mouth to his surface as the jaws closed
  sim.meleeEvent(ev);}
 return{outcome:'bit',part};
}
/* the act falls due: the jaws close now if its mouth is on him, later in its lunge if its head is on its way (gripStep
   looks each step), or it only pulls */
P.zBiteDue=function(h     ,man     ,g     ){
 const s=GS(this),t=this.time,dt=this.stepSeconds||1/60,rec=this.zFightBite?this.zFightBite(h):null;
 const fresh=!!rec&&rec.man===man&&rec.t!=null&&rec.t>=t-1.5*dt;
 if(fresh&&rec.ph==='on'&&rec.reached)return this.zJaws(h,man);
 if(fresh&&(rec.ph==='lunge'||rec.ph==='on')){(s.bites||(s.bites=new Map())).set(h.id,{man:man.id,t,n:rec.n});GR.stats.jawsDue++;return{outcome:'lunging'};}
 GR.stats.jawsIdle++;
 return{outcome:'pulling'};
};
P.zJaws=function(h     ,man     ){
 const t=this.time;
 if(this.zCanBite&&!this.zCanBite(h))return{outcome:'no jaw'};
 const q=this.zFightJaws(h);
 if(q&&q.part)return bite(this,h,man,q.part,q.gap);
 GR.stats.jawsEmpty++;
 /* its jaws closed on nothing: held off by his frame, the battle has always said so */
 const fr=man._grAct&&man._grAct.kind==='frame'&&man._grAct.on===h.id&&man._grAct.at<=t;
 if(fr){GR.stats.framed++;if(this.meleeEvent)this.meleeEvent({kind:'grip',t,a:man.id,b:h.id,tech:'frame',mech:'grip',out:'held',x:man.x,y:man.y,why:'head held off'});return{outcome:'framed'};}
 return{outcome:'missed'};
};
const BITES_DOWN     =[['neck',.3],['face',.15],['upper',.2],['forearm',.15],['hand',.1],['trunk',.1]];
P.zLunge=function(h     ,man     ,g     ){
 if(!alive(h)||!alive(man))return null;
 GR.stats.lunges++;
 if(this.zCanBite&&!this.zCanBite(h))return{outcome:'no jaw'};
 if(JAWS(this,h))return this.zBiteDue(h,man,g);
 const t=this.time,fr=man._grAct&&man._grAct.kind==='frame'&&man._grAct.on===h.id&&man._grAct.at<=t?man._grAct:null;
 const d=g?g.d:Math.sqrt((h.x-man.x)*(h.x-man.x)+(h.y-man.y)*(h.y-man.y));
 let part=null,arm=null;
 if(manDown(man)){
  /* on the ground, anything: what its face comes down on (its own dice) */
  let r=this.grRand(h);part='trunk';for(const [k,w] of BITES_DOWN){if(r<w){part=k;break;}r-=w;}
 }else if(fr){
  /* the frame: on the jaw and throat it holds the head off; where it lands on the chest the head turns onto a forearm.
     Where it lands is his skill, spoilt by fear (his own dice, each lunge) */
  const skill=this.cqcSkillOf?this.cqcSkillOf(man):.1,fear=this.meleeFear?this.meleeFear(man):0;
  const pHold=clamp(GR.held.base+GR.held.skill*skill,0,.95)*(1-GR.held.fear*fear)*(fr.hands===1?GR.oneHand:1);
  if(this.grRand(man)<pHold){GR.stats.framed++;
   if(this.meleeEvent)this.meleeEvent({kind:'grip',t,a:man.id,b:h.id,tech:'frame',mech:'grip',out:'held',x:man.x,y:man.y,why:'head held off'});
   return{outcome:'framed'};}
  part='forearm';
 }else if(ARMG(g)&&(arm=armNow(this,man,g)).part){
  /* the held arm, where its pull and his have put it: the part of it its mouth reaches (GR.arm; the 6.4 review: it was
     bitten at every lunge, the part from Marr's shares, whatever he did with it) */
  part=arm.part;
 }else if(g&&g.what==='leg'){part='leg';}
 else if(d<=GR.mouth||!g){
  /* in close: the neck and the face (M9's 0.12 m); from behind the neck and the back of the arm */
  part=g&&g.behind?(this.grRand(h)<.7?'neck':'upper'):this.grRand(h)<.55?'neck':'face';
 }
 if(!part){if(arm)GR.stats.armOut++;return{outcome:'pulling'};}
 return bite(this,h,man,part,null);
};

/* ---- the step: forces, distances, his choice, his friends ------------------------------------------------------------ */
const comH=(sim     ,u     )=>.56*bodyOf(sim,u).stature;
P.gripStep=function(dt     ){
 const s=this._gr;if(!s)return;
 const t=this.time;
 /* (Flesh and bone) A reach is a stumble in, a step taken while the arms come up: made here over the reach's own time
    at the speed that covers GR.lurch in it (a walker: 0.5 m in 0.32 s). It was one move of up to half a metre written
    in the step the hands landed, and bodies jumped 40 to 71 cm as a grab landed. */
 if(s.reach&&s.reach.size)for(const id of [...s.reach]){
  const h=ent(this,id),f=h&&h._grR,man=f&&f.on!=null?ent(this,f.on):null;
  if(!alive(h)||!alive(man)||!(f.until>t)){s.reach.delete(id);continue;}
  if(!(f.left>0))continue;
  const dx=man.x-h.x,dy=man.y-h.y,d=Math.sqrt(dx*dx+dy*dy),need=d-GR.armReach*(this.bodyK?this.bodyK(h):1);
  if(!(need>0)||!(d>1e-6))continue;
  const step=Math.min(need,f.left,f.rate*dt),nx=h.x+dx/d*step,ny=h.y+dy/d*step;
  if(!standBlocked(this,h,nx,ny)){h.x=nx;h.y=ny;f.left-=step;if(!h.isRow&&this.menMoved)this.menMoved(h);}
 }
 if(s.rows.size)this.gripRowsStep(dt);
 /* (decided 2026-12-15) a bite on its way: its act fell due while its head was going in; the jaws close in the step its
    plan has its mouth on him, and if its lunge ends short of him they close on nothing */
 if(s.bites&&s.bites.size)for(const [id,p] of [...s.bites]){
  const h=ent(this,id),man=ent(this,p.man),rec=alive(h)&&alive(man)&&this.zFightBite?this.zFightBite(h):null;
  if(!rec||rec.man!==man||!(rec.t>=t-1.5*dt)||t-p.t>.8){s.bites.delete(id);GR.stats.jawsLate++;continue;}
  if(rec.ph==='on'&&rec.reached){s.bites.delete(id);this.zJaws(h,man);continue;}
  if(rec.ph!=='lunge'&&rec.ph!=='on'){s.bites.delete(id);GR.stats.jawsLate++;}
 }
 const faced=this._grFaced||(this._grFaced=new Set());faced.clear();
 for(const id of [...s.men]){
  const u=ent(this,id);
  let gs=onHim(s,id);
  if(!alive(u)||u.incapacitated){for(const g of gs)release(this,g,'down');for(const g of byHim(s,id))release(this,g,'down');s.men.delete(id);continue;}
  const host=gs.filter(g=>hostile(this,g));
  if(!host.length){for(const g of gs)release(this,g,'free');s.men.delete(id);syncHeld(this,u);if(u._grAct)u._grAct=null;if(u._grArm)u._grArm=null;continue;}
  let Fx=0,Fy=0;
  const l=comH(this,u),M=massOf(this,u),mu=u._lcap&&u._lcap.mu?u._lcap.mu:.8;
  const act=u._grAct;
  for(const g of gs){
   const A=ent(this,g.holder);
   if(!alive(A)||A.incapacitated){release(this,g,'holder down');continue;}
   if(A.zombie&&this.zCanGrip&&!this.zCanGrip(A)){release(this,g,'its hand gone');continue;}
   if(!A.zombie&&g.what==='haul'&&(A.melee&&A.melee.grappledBy!=null||manDown(A))){release(this,g,'helper taken');continue;}
   let dx=A.x-u.x,dy=A.y-u.y,d=Math.sqrt(dx*dx+dy*dy);
   if(d>GR.tear){release(this,g,'torn');GR.stats.torn++;continue;}
   if(d>1e-6)g.line={x:dx/d,y:dy/d};
   g.Fmax=holdOf(this,A,u,g);
   /* (decided 2026-12-15) A hand dragged open (GR.open): with the bodies, its hand is pinned on his body and holds what its
      grip can (flesh-men.ts); pulled harder it is dragged along what it held (g.pinGap). Dragged further than what its
      fingers hold, or not on him at all (its plan's hand off the part, no pin), for longer than a reaction, it has lost
      its hold. g.pinFor: s it has been so. */
   if(BODIED()&&A.zombie&&g.weapon==null&&this.fleshOf){
    const fz=this.fleshOf(A),fm=this.fleshOf(u);
    if(fz&&fz.mode===1&&fm&&fm.mode&&g.pinAt>=g.since){
     const pinned=g.pinAt===t,sl=GR.open.slide[surface(this,u,g)]||GR.open.slide.cloth;
     const off=!pinned||g.pinGap>sl&&g.pinOver>=GR.open.over;
     g.pinFor=off?(g.pinFor||0)+dt:0;
     if(g.pinFor>=GR.open.T){release(this,g,pinned?'dragged open':'lost hold');GR.stats.opened++;continue;}
    }
   }
   let F=Math.min(pullOf(this,A,u,g),g.Fmax),hang=0;
   if(A.zombie&&zDown(this,A)){
    /* off its feet it still grips, and hangs its weight on him; a hand that cannot hold that much slips off */
    hang=GR.hang.share*massOf(this,A)*G;
    if(hang>g.Fmax*1.5){release(this,g,'slipped off');GR.stats.slipped++;continue;}
   }
   g.F=F;
   if(g.weapon!=null)continue;                  // a grip on his weapon pulls through the weapon (retainStep)
   /* a held arm that is giving passes on to his body what it holds, not what it is pulled with (GR.arm) */
   const ar=ARMG(g)&&A.zombie&&u._grArm?u._grArm[sideOf(g)]:null,T=ar&&ar.e<1&&ar.Fs>ar.Fm?F*ar.Fm/ar.Fs:F;
   const Ft=T+hang*GR.hang.lever/l;
   Fx+=g.line.x*Ft;Fy+=g.line.y*Ft;
   /* the distance between them: its pull and its drive against his frame and his leaning away */
   if(A.zombie&&!zDown(this,A)){
    const fr=act&&act.kind==='frame'&&act.on===A.id&&act.at<=t;
    const str=bodyOf(this,u).strength.index*(1-.3*clamp(u.fatigue||0,0,1));
    const res=(fr?GR.frameF*str*(act.hands===1?GR.oneHand:1):0)+(act&&act.kind==='pull'?GR.lean*mu*M*G:0);
    const vc=clamp((T+GR.drive-res)*GR.gap.k,-GR.gap.open,GR.gap.close);
    const k=this.bodyK?this.bodyK(A):1;
    g.d=clamp(g.d-vc*dt,GR.gap.min,GR.gap.arm*k);
   }else if(A.zombie)g.d=clamp(d,GR.gap.min,GR.tear);
   else g.d=d;
   /* it comes to that distance along its line (dragged with him, or closing), if the ground lets it.
      (Flesh and bone) On its own legs: no faster than it stumbles in to a reach (GR.lurch over its reach's time: a
      walker 1.6 m/s, a runner 2.3). It was put there, whatever the distance: a man shoved or running took what held
      him along at any speed, and a held pair skated over the ground at 0.5 to 2.3 m/s. One that cannot keep up is
      left behind, and past the tear's length its hands come off. */
   if(A.zombie&&Math.abs(d-g.d)>.01){
    let go=g.d-d;
    if(BODIED()){const most=GR.lurch*(this.bodyK?this.bodyK(A):1)/(GR.reachT[A.zombie]||GR.reachT.def)*dt;if(go>most)go=most;else if(go<-most)go=-most;}
    const nx=A.x+g.line.x*go,ny=A.y+g.line.y*go;
    if(!standBlocked(this,A,nx,ny)){A.x=nx;A.y=ny;if(!A.isRow&&this.menMoved)this.menMoved(A);}
    else if(d>GR.tear*.9){release(this,g,'torn');GR.stats.torn++;}
   }
   /* (decided 2026-12-15) it faces the man it holds, turned no faster than a body turns (GR.crowd.turn). Its fighting body
      faced him already (14 degrees off at the median); its place's angle went the way it was dragged (37, 69 at the p90),
      and whatever reads that (its eyes, its figure with no body) had it looking past him. */
   if(A.zombie&&BODIED()&&!faced.has(A.id)&&!zDown(this,A)){
    faced.add(A.id);
    const D=DM(),want=D.atan2(u.y-A.y,u.x-A.x),a0=A.angle||0;let e=want-a0;
    while(e>Math.PI)e-=2*Math.PI;while(e<-Math.PI)e+=2*Math.PI;
    const mt=GR.crowd.turn*dt;if(Math.abs(e)>1e-4)A.angle=a0+clamp(e,-mt,mt);
   }
  }
  /* (decided 2026-12-15) holders of one man stand where their bodies fit: two nearer than two bodies side by side
     (GR.crowd.apart) each step round him away from the other, on its own legs (no faster than it stumbles in) */
  if(BODIED()&&host.length>1){
   const hs       =[];for(const g of host){const A=ent(this,g.holder);if(A&&A.zombie&&!hs.includes(A)&&!zDown(this,A))hs.push(A);}
   for(let a=0;a<hs.length;a++)for(let c=a+1;c<hs.length;c++){
    const P1=hs[a],P2=hs[c],dx=P2.x-P1.x,dy=P2.y-P1.y,dd=Math.sqrt(dx*dx+dy*dy);
    if(dd>=GR.crowd.apart)continue;
    GR.stats.spread++;
    for(const [Q,sg] of [[P1,-1],[P2,1]]       ){
     /* round him: square to its line to him, on the side away from the other */
     const lx=Q.x-u.x,ly=Q.y-u.y,ll=Math.sqrt(lx*lx+ly*ly)||1e-6;let tx=-ly/ll,ty=lx/ll;
     const ox=dd>1e-6?dx/dd*sg:tx*sg,oy=dd>1e-6?dy/dd*sg:ty*sg;if(tx*ox+ty*oy<0){tx=-tx;ty=-ty;}
     const most=GR.lurch*(this.bodyK?this.bodyK(Q):1)/(GR.reachT[Q.zombie]||GR.reachT.def)*dt,go=Math.min(most,(GR.crowd.apart-dd)*.5);
     const nx=Q.x+tx*go,ny=Q.y+ty*go;
     if(!standBlocked(this,Q,nx,ny)){Q.x=nx;Q.y=ny;if(!Q.isRow&&this.menMoved)this.menMoved(Q);}
    }
   }
  }
  armStep(this,u,act,t,dt);
  if((Fx||Fy)&&this.manForce)this.manForce(u,{x:Fx,y:Fy},'pull');
  u._grF={x:Fx,y:Fy,n:host.length,t};
  syncHeld(this,u);
  /* his own choice, on his own cadence */
  if(!(t<(u._grNext||0))&&!u.incapacitated){u._grNext=t+GR.think;this.gripChoose(u);}
  /* a friend at his side (a reflex, unless a mind has said who helps) */
  if(!(S.meleeRungs&&S.meleeRungs.get&&S.meleeRungs.get('help')))this.gripHelpers(u);
 }
 if(s.held.size)this.retainStep(dt);
};

/* ---- what the held man does: the least expected harm, by his own estimate (§4.6's structure) --------------------------
   Over the next GR.horizon s: each holder whose mouth can reach him bites at its cadence (its kind's rate) unless he holds
   it off. What a choice changes, as he estimates it (skill narrows the spread of his estimates, his own dice):
   - pull: he leans away (closing slows), his hands stay on his own arm;
   - frame X: X's head held off his share of its lunges (his estimate of his frame), his hands busy;
   - strip g: after the time it takes, that hand gone (if his peel beats its thumb, which he estimates), meanwhile nothing
     framed;
   - shove X: X off him if his shove's force is more than its hand holds (estimated), once its hands are stripped or it is
     alone;
   - strike X: the chance his blow ends it (by what he holds and his skill), at the time it lands;
   - slip: a held jacket shrugged off, the holder left holding it.
   The untrained man pulls, frames badly and strikes with what he holds; strip, shove and slip are the trained man's. */
const KIND=(k     )=>k&&S.meleeObjects&&S.meleeObjects[k]?S.meleeObjects[k].kind:'hand';
P.gripChoose=function(u     ){
 const s=this._gr,t=this.time,act=u._grAct;
 if(act&&act.until>t&&act.kind!=='frame'&&act.kind!=='pull')return;      // strip, shove, strike, slip: under way
 if(act&&(act.kind==='frame'||act.kind==='pull')&&t-act.t0<GR.dwell)return;   // a frame or a lean, given a moment
 const R=S.meleeRungs&&S.meleeRungs.get?S.meleeRungs.get('held'):null;
 const gs=onHim(s,u.id).filter(g=>hostile(this,g));
 if(!gs.length)return;
 if(R){const c=R.call(this,u,{grips:gs,act});if(c&&c.kind){this.gripAct(u,c.kind,c.on!=null?c.on:null,c.grip||null);return;}}
 if(manDown(u)){this.gripAct(u,'pull',null,null);return;}
 const skill=this.cqcSkillOf?this.cqcSkillOf(u):.1,fear=this.meleeFear?this.meleeFear(u):0,trained=skill>=.25;
 const sd=GR.sd.base-GR.sd.skill*skill,noise=()=>sd*this.grGauss(u);
 /* his long gun held: the drill he knows (an officer's, a soldier's retention) before anything else */
 if(gs.some(g=>g.weapon!=null)){const g=gs.find(x=>x.weapon!=null);
  if(retainDrill(this,u,this._gr.held.get(g.weapon),ent(this,g.holder))){if(!(act&&act.kind==='retain'))this.gripAct(u,'retain',g.holder,g.id);return;}}
 const Hz=GR.horizon,key=this.meleeObjOf?this.meleeObjOf(u):null,free=handsFree(this,u,null);
 const T=S.zombieTypes||{};
 /* each holder's threat: its bites over the horizon if nothing changes (its cadence; near his neck, or his arm held to
    its mouth, counts whole; one still at arm's length on his collar half); and being held at all costs him (he cannot
    get away, more can come, it may pull him over: EST GR.heldCost a holder over the horizon), which only getting free
    takes away */
 const threat=new Map(),hc=GR.heldCost;let B0=0;
 for(const g of gs){const A=ent(this,g.holder);if(!A||!A.zombie||(this.zCanBite&&!this.zCanBite(A)))continue;
  const rate=(T[A.zombie]&&T[A.zombie].rate)||1.15,near=g.d<=GR.mouth+.05||g.what==='sleeve'||g.what==='wrist'||g.what==='leg';
  const h=Hz/rate*(near?1:.5);threat.set(A.id,(threat.get(A.id)||0)+h);B0+=h;}
 const th=(id     )=>threat.get(id)||0,H0=B0+hc*gs.length;
 const front=gs.map(g=>ent(this,g.holder)).filter(A=>A&&A.zombie).sort((a,b)=>th(b.id)-th(a.id))[0];
 const pFrame=clamp(GR.held.base+GR.held.skill*skill,0,.95)*(1-GR.held.fear*fear);
 const opts=[];
 opts.push({kind:'pull',H:H0-B0*.15});
 if(front&&free>=1){const one=free<2||!!key;opts.push({kind:'frame',on:front.id,H:H0-th(front.id)*clamp(pFrame*(one?GR.oneHand:1)+noise(),0,1)});}
 if(key&&front&&free>=1){
  /* held this close, the head of a long thing goes past it and only its haft lands (6.4.1): he knows it, and rates the blow
     as a club's; pushing it off to make room is the better hope */
  const zk=S.meleeStrikeZone&&KIND(key)!=='knife'&&S.meleeObjects[key].phys.L>=.5?S.meleeStrikeZone(key):null,gf=gs.find(x=>x.holder===front.id),close=!!zk&&!!gf&&gf.d<zk[0]+GR.headRoom;
  const k=close?GR.stop.club:GR.stop[KIND(key)]||GR.stop.hand,pK=clamp(k[0]+k[1]*skill+noise(),0,1);
  const der=this.meleeDerive?this.meleeDerive(u,key,KIND(key)==='knife'?'thrust':'swing'):null,tf=clamp(1-(der?der.T+.2:.6)/Hz,0,1);
  const its=gs.filter(g=>g.holder===front.id).length;
  opts.push({kind:'strike',on:front.id,H:H0-(th(front.id)+hc*its)*pK*tf+.1});
 }else if(front&&free>=1&&th(front.id)>0){
  /* his fist at its jaw: it does not end it, but a broken jaw closes on nothing (zbody.js); his estimate that it breaks */
  const pJ=clamp(GR.jaw[0]+GR.jaw[1]*skill+noise(),0,1),der=this.meleeDerive?this.meleeDerive(u,null,'punch'):null;
  opts.push({kind:'strike',on:front.id,H:H0-th(front.id)*pJ*clamp(1-(der?der.T+.2:.4)/Hz,0,1)+.05});
 }
 /* a push with both hands: anyone does it, at the one holding him when it is the only one */
 if(free>=2&&front&&gs.every(g=>g.holder===front.id)){
  const Fm=Math.max(...gs.map(g=>g.Fmax||0)),J=this.gripShoveJ?this.gripShoveJ(u):0;
  const pO=clamp((J/.2>Fm?.8:.2)+noise(),0,1);
  opts.push({kind:'shove',on:front.id,H:H0-(th(front.id)*.8+hc*gs.length)*pO});
 }
 if(trained&&free>=2){
  const g=gs.find(x=>x.weapon==null&&x.what!=='leg')||null;
  if(g){const A=ent(this,g.holder),me=bodyOf(this,u).strength.grip*G*GR.strip.peel,it=A?bodyOf(this,A).strength.grip*G*GR.strip.thumb:1e9;
   const pS=clamp((me>it?.85:.25)+noise(),0,1),Ts=GR.strip.T+GR.strip.skill*(1-skill)+GR.strip.fear*fear;
   opts.push({kind:'strip',grip:g.id,on:g.holder,H:H0+.15-(th(g.holder)+hc)*pS*clamp(1-Ts/Hz,0,1)/(g.hands||1)});}
  const jk=jacketed(u)?gs.filter(x=>x.what==='collar'||x.what==='jacket'||x.what==='sleeve'):[];
  if(jk.length)opts.push({kind:'slip',grip:jk[0].id,on:jk[0].holder,H:H0+.2-(th(jk[0].holder)*.6+hc*jk.length)*clamp(.7+noise(),0,1)});
 }
 let best=opts[0];for(const o of opts)if(o.H<best.H)best=o;
 /* he stays with what he is doing unless something is clearly better (a frame or a lean is not undone every quarter
    second by a fresh doubt) */
 const cur=act&&opts.find(o=>o.kind===act.kind&&(o.on||null)===(act.on||null));
 if(cur&&(best===cur||best.H>cur.H-GR.margin))return;
 this.gripAct(u,best.kind,best.on||null,best.grip||null);
};
/* A two-hand shove's impulse for him now (body.js's shove when it is in: his arms on their line, no more than his feet hold). */
P.gripShoveJ=function(u     ){
 const b=bodyOf(this,u),M=massOf(this,u),mu=u._lcap&&u._lcap.mu?u._lcap.mu:.8;
 return .3*b.mass*1.6+Math.min(460*b.strength.index*1.7*.8,mu*M*G)*.2;
};
P.gripAct=function(u     ,kind     ,on_     ,gid     ){
 const t=this.time,skill=this.cqcSkillOf?this.cqcSkillOf(u):.1,fear=this.meleeFear?this.meleeFear(u):0;
 const n=(u._grActN=(u._grActN|0)+1);
 const st=GR.stats.choices;st[kind]=(st[kind]||0)+1;
 const A=on_!=null?ent(this,on_):null;
 const a     ={kind,on:on_,grip:gid,n,t0:t,at:t,until:t,hands:2};
 /* setting his feet takes him a moment: the postural answer to a pull and a step to brace (EST .15 s + .1 untrained + fear) */
 const brace=(st     ,at     )=>{if(this.manStance&&this.mcPush)this.mcPush(at,'stance',0,{by:u.id,n,stance:st});};
 if(kind==='pull'){a.at=t+.15+.1*(1-skill)+.05*fear;brace('braced',a.at);a.until=Infinity;}
 else if(kind==='frame'){
  /* both arms straight on it; a rifle held across is a bar for both; a knife or a baton in one hand leaves one arm */
  const key=this.meleeObjOf?this.meleeObjOf(u):null,ph=key&&S.meleeObjects[key]?S.meleeObjects[key].phys:null;
  a.hands=ph&&ph.hands===1?1:Math.max(1,handsFree(this,u,null));
  const pl=this.bodyIntent&&A?this.bodyIntent(u,'frame',{other:A.id,target:{x:A.x,y:A.y,z:1.45},skill}):null;
  a.at=pl?pl.tContact:t+.2+.1*(1-skill);a.until=Infinity;
  brace(skill>=.25?'fighting':'braced',a.at);
 }else if(kind==='strip'){
  a.until=t+GR.strip.T+GR.strip.skill*(1-skill)+GR.strip.fear*fear;
  if(this.mcPush)this.mcPush(a.until,'strip',0,{by:u.id,n,grip:gid});
 }else if(kind==='shove'&&A){
  const pl=this.bodyIntent?this.bodyIntent(u,'shove',{other:A.id,target:{x:A.x,y:A.y,z:1.3},skill}):null;
  a.until=pl?pl.tContact:t+.25;a.J=pl&&pl.J?pl.J:this.gripShoveJ(u);
  if(this.mcPush)this.mcPush(a.until,'shove',0,{by:u.id,n,on:A.id});
 }else if(kind==='slip'){
  a.until=t+GR.slip[0]+(GR.slip[1]-GR.slip[0])*clamp(1-skill+.3*fear,0,1);
  if(this.mcPush)this.mcPush(a.until,'slip',0,{by:u.id,n,grip:gid});
 }else if(kind==='strike'&&A){
  const p=this.meleeEngage?this.meleeEngage(u,A,'grip'):null;
  if(p){p.want[u.id]=true;p.last=t;}
  a.until=t+.6;
 }else if(kind==='retain'){a.until=Infinity;}
 u._grAct=a;
 if(this.meleeEvent)this.meleeEvent({kind:'tech',t,a:u.id,b:on_,tech:kind,mech:'grip',out:null,x:u.x,y:u.y,why:'held'});
 return a;
};
HANDLERS.stance=function(e     ){
 const u=ent(this,e.b.by);if(!alive(u)||!u._grAct||u._grAct.n!==e.b.n)return;
 if(this.manStance)this.manStance(u,e.b.stance);
};
HANDLERS.strip=function(e     ){
 const u=ent(this,e.b.by);if(!alive(u))return;
 const a=u._grAct;if(!a||a.n!==e.b.n)return;
 u._grAct=null;
 const s=this._gr,g=s&&s.grips.get(e.b.grip);if(!g)return;
 const A=ent(this,g.holder);
 const fear=this.meleeFear?this.meleeFear(u):0;
 /* his two hands peeling against its thumb (the weak point of a grip: its share of the hand's force) */
 const me=bodyOf(this,u).strength.grip*G*GR.strip.peel*(1-.3*clamp(u.fatigue||0,0,1))*(1-.2*fear);
 const it=A?bodyOf(this,A).strength.grip*G*GR.strip.thumb:0;
 if(me>it||!alive(A)){
  g.hands=(g.hands||1)-1;
  if(g.hands<=0){release(this,g,'stripped');GR.stats.strips++;}
  else g.Fmax=A?holdOf(this,A,u,g):0;
 }else{GR.stats.stripFails++;if(this.meleeEvent)this.meleeEvent({kind:'grip',t:e.t,a:u.id,b:g.holder,tech:'strip',mech:'grip',out:'held',x:u.x,y:u.y});}
 u._grNext=0;
};
HANDLERS.shove=function(e     ){
 const u=ent(this,e.b.by),A=ent(this,e.b.on);if(!alive(u))return;
 const a=u._grAct;if(!a||a.n!==e.b.n)return;
 u._grAct=null;u._grNext=0;
 if(!alive(A))return;
 GR.stats.shoves++;
 const dx=A.x-u.x,dy=A.y-u.y,d=Math.sqrt(dx*dx+dy*dy)||1,J=a.J||this.gripShoveJ(u);
 if(this.bodyImpulse)this.bodyImpulse(A,'com',{x:dx/d*J,y:dy/d*J,why:'shove'},e.t);
 /* its grip against the shove's force over the push (body.js's .2 s): let go, or hold on and come back with him */
 const s=this._gr;
 for(const g of s?byHim(s,A.id):[]){
  if(g.held!==u.id)continue;
  if(J/.2>g.Fmax)release(this,g,'shoved off');
  else{GR.stats.shovesHeld++;if(this.manImpulse)this.manImpulse(u,{x:dx/d*J*.3,y:dy/d*J*.3},e.t,'pull');}
 }
};
HANDLERS.slip=function(e     ){
 const u=ent(this,e.b.by);if(!alive(u))return;
 const a=u._grAct;if(!a||a.n!==e.b.n)return;
 u._grAct=null;u._grNext=0;
 const s=this._gr;if(!s)return;
 /* out of the jacket: whoever held it holds an empty jacket; his arms are in his shirt sleeves now */
 for(const g of onHim(s,u.id))if(g.what==='collar'||g.what==='jacket'||g.what==='sleeve')release(this,g,'jacket slipped');
 u.cover=Object.assign({},u.cover||{},{forearm:'sleeve',upper:'sleeve'});
 if(!u.armour)u.cover.trunk='sleeve';
 s.dropped.push({key:'jacket',x:u.x,y:u.y,owner:u.id,t:e.t});
 GR.stats.slips++;
};

/* ---- friends: a hand on his collar, pulling him back ---------------------------------------------------------------- */
P.gripHaul=function(helper     ,u     ){
 const H=ent(this,helper),U=ent(this,u);if(!alive(H)||!alive(U))return null;
 const g=this.grip(H,U,'chest',2,'haul');
 if(g&&U.zombie){
  /* one of them hauled off by the collar: the man holds it (HELD on its row, so the crowd does not shove them apart) */
  g.what='collar';GS(this).rows.add(U.id);
  if(H.melee)H.melee.grappling=U.id;if(U.melee&&U.melee.grappledBy==null)U.melee.grappledBy=H.id;
 }
 return g;
};
/* A holder hauled by the collar: the haul is a force on its body (zbody.js's balance, as an impulse over the step), and
   through its own grip it is a load on its hand, which slips when the haul and its own pull are more than it holds. Once
   it holds nobody the man lets it go. */
P.gripRowsStep=function(dt     ){
 const s=this._gr;
 for(const id of [...s.rows]){
  const Z=ent(this,id),gs=s.of.has(id)?onHim(s,id):[];
  if(!alive(Z)||!gs.length){for(const g of gs)release(this,g,'down');s.rows.delete(id);continue;}
  const its=byHim(s,id);
  for(const g of gs){
   const A=ent(this,g.holder);
   if(!alive(A)||A.zombie||!its.length){release(this,g,its.length?'helper down':'it let go');continue;}
   const dx=A.x-Z.x,dy=A.y-Z.y,d=Math.sqrt(dx*dx+dy*dy)||1e-6;
   if(d>GR.tear){release(this,g,'torn');continue;}
   g.line={x:dx/d,y:dy/d};g.Fmax=holdOf(this,A,Z,g);
   const F=Math.min(pullOf(this,A,Z,{what:'haul'}),g.Fmax);g.F=F;
   if(this.bodyImpulse)this.bodyImpulse(Z,'com',{x:g.line.x*F*dt,y:g.line.y*F*dt,why:'haul'},this.time);
   for(const h of its){
    /* the haul's share along its own grip's line (held man to it: hauled further from him, its hand takes it) */
    const load=h.F+F*Math.max(0,g.line.x*h.line.x+g.line.y*h.line.y);
    if(load>h.Fmax){release(this,h,'hauled off');GR.stats.slipped++;}
   }
  }
 }
};
let NEAR       =[];
P.gripHelpers=function(u     ){
 const s=this._gr;if(!this.menNear||!s)return;
 if(onHim(s,u.id).some(g=>g.what==='haul'))return;
 NEAR=this.menNear(u.x,u.y,GR.haul.reach,NEAR);
 for(let i=0;i<NEAR.length;i++){
  const v=this.units[NEAR[i]];
  if(!v||v===u||!alive(v)||v.zombie||v.team!==u.team||v.incapacitated||v.vehicle)continue;
  if(v.melee&&(v.melee.grappledBy!=null)||manDown(v)||v._grAct||byHim(s,v.id).length)continue;
  if(this.meleeObjOf&&this.meleeObjOf(v)&&!longGun(this,v))continue;      // one with a blade or a club strikes the holder instead (the near-scan)
  const dx=v.x-u.x,dy=v.y-u.y;if(dx*dx+dy*dy>GR.haul.reach*GR.haul.reach)continue;
  this.gripHaul(v,u);
  return;
 }
};

/* ---- the old exchange's grip rolls and drops give way to the forces --------------------------------------------------- */
const baseBreak=P.breakGrapple;
P.breakGrapple=function(u     ){
 if(on()&&u&&this._gr&&onHim(this._gr,u.id).some(g=>hostile(this,g)))return false;
 return baseBreak.apply(this,arguments);
};
const baseDrop=P.zDropGrapple;
if(baseDrop)P.zDropGrapple=function(u     ){
 /* falling, it keeps hold if its hand holds its weight (gripStep's hang); the force decides, not the fall */
 if(on()&&u&&this._gr&&byHim(this._gr,u.id).length)return;
 return baseDrop.apply(this,arguments);
};

/* ---- weapon retention -------------------------------------------------------------------------------------------------- */
/* A long gun measured from its butt (TM 9-1005-319-10: the M4 0.838 m, stock out): his hands at the pistol grip and the
   handguard (EST .3 and .55 m), the muzzle at its end (the bayonet's point 0.18 m past it), the handguard's middle .6 m. */
const LONG     ={riflebutt:{at:[.3,.55],muzzle:.838,guard:.6},bayonet:{at:[.3,.55],muzzle:1.02,guard:.6}};
const midHands=(k     )=>LONG[k]?(LONG[k].at[0]+LONG[k].at[1])/2:.08;
const wrapA=(a     )=>{const T=6.283185307179586;while(a>3.141592653589793)a-=T;while(a<-3.141592653589793)a+=T;return a;};
/* Whether he works the drill (steps in, turns the muzzle, shoves; clamps the holster) or only pulls back is the mind's:
   melee-mind.js's 'retain' answer (M: what he knows, an officer's drill counted, as fear leaves it), anything but 'pull'
   being the drill. Integrator's join at 6.4; with no mind loaded, the skill line alone, as before. */
function retainDrill(sim     ,B     ,W     ,A     ){
 const R=S.meleeRungs&&S.meleeRungs.get?S.meleeRungs.get('retain'):null;
 if(R){
  let muzzleOn=false;
  if(W&&W.muzzle&&!W.holster&&A){const dx=A.x-B.x,dy=A.y-B.y,d=Math.sqrt(dx*dx+dy*dy);muzzleOn=d>1e-6&&(W.muzzle.x*dx+W.muzzle.y*dy)/d>=DM().cos(GR.rifle.shotCone);}
  const c=R.call(sim,B,{held:W||null,by:A||null,muzzleOn});
  if(c&&c.act)return c.act!=='pull';
 }
 const skill=sim.cqcSkillOf?sim.cqcSkillOf(B):.1;
 return W&&W.holster?!!(B.police||skill>=.3):skill>=.25;
}
/* The holster a man's pistol rides in, if he carries one (S.holsters key; request C-p1, so the drawn hood and lock are
   the simulated ones): an officer's duty Level III, a person of the town's open-top, a soldier's Level II. Whether he
   carries a pistol at all is his kit's (the figure draws one only where it does). */
const holsterKeyOf=(u     )=>!u||u.zombie?null:u.holster||(u.sidearm&&u.sidearm.holster)||(u.police?'duty3':u.civ||u.civilian?'open':'army2');
S.holsterOf=(u     )=>on()&&u&&!u.zombie?holsterKeyOf(u):null;
P.weaponGrab=function(by     ,owner     ,part     ){
 if(!on())return null;
 const A=ent(this,by),B=ent(this,owner);
 if(!alive(A)||!alive(B)||A===B)return null;
 if(part==='holster')return this.holsterSnatch(A,B);
 if(part==='knife hand'){const g=this.grip(A,B,'rWr',1,'wrist');return g?{id:null,weapon:this.meleeObjOf?this.meleeObjOf(B):null,owner:B.id,grips:[g.id],wrist:true}:null;}
 const s=GS(this),t=this.time;
 const key=part==='baton'?'baton':longGun(this,B)||'riflebutt';
 const L=LONG[key]||{at:[.05,.1],muzzle:(S.meleeObjects[key]?S.meleeObjects[key].phys.L:.5),guard:.3};
 let W=[...s.held.values()].find(w=>w.owner===B.id&&w.weapon===key&&w.custody==null);
 const g=this.grip(A,B,'weapon',Math.min(2,armsOf(this,A)),'weapon');if(!g)return null;
 if(!W){
  /* the muzzle points along his facing, off it by what the struggle does (off, rad) */
  const D=DM(),a=B.angle||0;
  W={id:++s.hseq,weapon:key,owner:B.id,grips:[],at:{},sling:!B.civ&&!B.civilian&&key!=='baton',holster:null,
   muzzle:{x:D.cos(a),y:D.sin(a),z:0},off:0,torque:0,since:t,custody:null,lever:L.muzzle-(L.at[0]+L.at[1])/2,stepIn:0};
  s.held.set(W.id,W);
 }
 W.grips.push(g.id);W.at[g.id]=part==='handguard'?L.guard:L.muzzle;g.weapon=W.id;
 GR.stats.weapons++;
 if(this.meleeEvent)this.meleeEvent({kind:'grip',t,a:A.id,b:B.id,tech:'grab',obj:key,part:'weapon',mech:'grip',out:'held',x:B.x,y:B.y,why:part});
 /* what the man whose weapon it is does: by what he knows (an officer's and a soldier's retention), else he pulls back */
 if(this.gripAct&&!(S.meleeRungs&&S.meleeRungs.get&&S.meleeRungs.get('held'))&&retainDrill(this,B,W,A))this.gripAct(B,'retain',A.id,g.id);
 return W;
};
P.heldWeaponOf=function(u     ){
 const s=this._gr;if(!s||!u||!on())return null;
 for(const W of s.held.values())if(W.owner===u.id||W.custody===u.id)return W;
 for(const W of s.held.values())for(const k of W.grips){const g=s.grips.get(k);if(g&&g.holder===u.id)return W;}
 return null;
};
P.meleeDropped=function(){return this._gr?this._gr.dropped:[];};
P.meleeDrop=function(item     ){if(on()&&item){GS(this).dropped.push(item);GR.stats.dropped++;}return item;};
P.meleePickUp=function(u     ,item     ){
 const s=this._gr;if(!s||!u||!item)return false;
 const i=s.dropped.indexOf(item);if(i<0)return false;
 s.dropped.splice(i,1);
 if(u._grDisarmed&&u._grDisarmed.key===item.key){u._grDisarmed=null;return true;}
 if(u._mfLost&&u._mfLost.key===item.key)u._mfLost=null;
 if(item.key!=='jacket'&&S.meleeObjects[item.key])u.meleeObj=item.key;
 return true;
};
/* The struggle over a held long gun, each step: along it, grip against grip (and a sling ties it to him); across it, the
   pull's sideways part twisting it about his hands against his wrists, with the barrel's lever. */
P.retainStep=function(dt     ){
 const s=this._gr,t=this.time,D=DM();
 for(const W of [...s.held.values()]){
  if(W.snatcher!=null&&W.custody==null)continue;              // a holster snatch: its own events
  const B=ent(this,W.owner);
  if(W.custody!=null){
   /* one of them holds it and cannot use it: it lets it fall (its hands go back to reaching); a man keeps it */
   const C=ent(this,W.custody);
   if(!C||!alive(C)||C.zombie){s.dropped.push({key:W.weapon,x:C?C.x:B?B.x:0,y:C?C.y:B?B.y:0,owner:W.owner,t});GR.stats.dropped++;s.held.delete(W.id);
    if(this.meleeEvent)this.meleeEvent({kind:'weapon',t,a:W.custody,b:W.owner,obj:W.weapon,out:'dropped',x:C?C.x:null,y:C?C.y:null});}
   continue;
  }
  if(!alive(B)){for(const k of [...W.grips]){const g=s.grips.get(k);if(g)release(this,g,'down');}s.held.delete(W.id);continue;}
  if(!W.grips.length){s.held.delete(W.id);continue;}
  const Bb=bodyOf(this,B),fat=clamp(B.fatigue||0,0,1);
  const his=Bb.strength.grip*G*GR.handShare*2*GR.hold.weapon*(1-.3*fat);       // his two hands on it
  const a=(B.angle||0)+W.off,ax=D.cos(a),ay=D.sin(a);
  let axial=0,tq=0,Fx=0,Fy=0;
  for(const k of W.grips){
   const g=s.grips.get(k);if(!g)continue;
   const F=g.F||0,lx=g.line.x,ly=g.line.y;
   /* along it (toward the muzzle), and across it (to his left): the lever is from between his hands to its hands */
   axial+=F*(lx*ax+ly*ay);
   tq+=F*(-lx*ay+ly*ax)*Math.max(.05,(W.at[k]||W.lever)-midHands(W.weapon)-W.stepIn);
   Fx+=lx*F;Fy+=ly*F;
  }
  W.torque=tq;
  /* along: unslung and pulled harder than his hands hold, it is gone; else the pull is on him */
  if(!W.sling&&axial>his){
   const g0=s.grips.get(W.grips[0]),taker=g0?g0.holder:null;
   W.custody=taker;
   for(const k of [...W.grips]){const g=s.grips.get(k);if(g)release(this,g,'weapon taken');}
   B._grDisarmed={key:W.weapon,t,by:taker,slot:'primary'};
   if(B._grAct&&B._grAct.kind==='retain')B._grAct=null;
   GR.stats.taken++;
   if(this.meleeEvent)this.meleeEvent({kind:'weapon',t,a:taker,b:B.id,obj:W.weapon,out:'taken',x:B.x,y:B.y});
   continue;
  }
  if((Fx||Fy)&&this.manForce)this.manForce(B,{x:Fx,y:Fy},'pull');
  /* across: the twist against his wrists; past them, the muzzle goes where it is pulled */
  const act=B._grAct&&B._grAct.kind==='retain'?B._grAct:null,skill=this.cqcSkillOf?this.cqcSkillOf(B):.1;
  const tauW=GR.rifle.tauW*(.8+.4*Bb.strength.index)*(1-.3*fat);
  if(Math.abs(tq)>tauW){
   W.off=wrapA(W.off+clamp(GR.rifle.turn*(Math.abs(tq)-tauW)/tauW*dt,0,.6)*(tq>0?1:-1));GR.stats.turned++;
  }else if(act){
   /* the trained man steps in (the lever shortens) and brings the muzzle onto it with what his wrists have to spare */
   W.stepIn=Math.min(GR.rifle.step,W.stepIn+dt*.5);
   const A=ent(this,act.on);
   if(A){const da=wrapA(D.atan2(A.y-B.y,A.x-B.x)-a),spare=(tauW-Math.abs(tq))/tauW;W.off=wrapA(W.off+clamp(da,-2*spare*dt,2*spare*dt));}
   /* then a shove to break its grip, once he has stepped in */
   if(W.stepIn>=GR.rifle.step-1e-9&&!act.shoved&&A&&alive(A)){
    act.shoved=true;
    const pl=this.bodyIntent?this.bodyIntent(B,'shove',{other:A.id,target:{x:A.x,y:A.y,z:1.3},skill}):null;
    act.J=pl&&pl.J?pl.J:this.gripShoveJ(B);
    if(this.mcPush)this.mcPush(pl?pl.tContact:t+.25,'shove',0,{by:B.id,n:act.n,on:A.id});
   }
  }
  const a2=(B.angle||0)+W.off;W.muzzle.x=D.cos(a2);W.muzzle.y=D.sin(a2);
 }
};
/* A man may fire his weapon while it is held, but only where the muzzle points; a weapon taken from him he cannot fire. */
const baseShoot=P.shoot;
P.shoot=function(u     ,target     ){
 if(on()&&u&&!u.zombie&&this._gr){
  const X=u._grDisarmed,pistol=u.activeSlot==='secondary'||u.weapon==='PISTOL';
  if(X&&(X.key==='pistol')===pistol)return;
  if(this._gr.held.size&&!pistol){
   const W=this.heldWeaponOf(u);
   if(W&&W.owner===u.id&&W.custody==null&&W.snatcher==null&&target&&target.x!=null){
    const D=DM(),da=wrapA(D.atan2(target.y-u.y,target.x-u.x)-((u.angle||0)+W.off));
    if(Math.abs(da)>GR.rifle.shotCone){GR.stats.shotsHeld++;return;}
   }
  }
 }
 return baseShoot.apply(this,arguments);
};
/* A holster snatched: each device in turn, released by its own movement by one who knows it (its time), only tugged by
   one who does not (a strap snaps under its pull; a hood or a lock holds, and each tug costs time); his hand clamped on it
   (an officer's drill, once he has seen the hand) stops any release. Events, in time. */
P.holsterSnatch=function(A     ,B     ){
 const s=GS(this),t=this.time;
 const key=holsterKeyOf(B),H=S.holsters[key];
 if(!H)return null;
 const W     ={id:++s.hseq,weapon:'pistol',owner:B.id,grips:[],at:{},sling:false,holster:key,dev:0,muzzle:{x:0,y:0,z:-1},ang:0,torque:0,since:t,custody:null,snatcher:A.id};
 s.held.set(W.id,W);
 GR.stats.snatches++;
 /* his clamp: the hand on the holster, by his reaction, if he knows to (officers, soldiers; the mind's 'retain' answer
    'clamp', as fear leaves it) and sees it */
 const skill=this.cqcSkillOf?this.cqcSkillOf(B):.1;
 if(retainDrill(this,B,W,A)){W.clampAt=t+GR.snatch.clamp+.1*(1-skill);}
 if(this.mcPush)this.mcPush(t+this.snatchStepT(A,H.devices[0]),'snatch',0,{w:W.id});
 return W;
};
P.snatchStepT=function(A     ,dev     ){
 const know=A.police?'police':A.zombie?null:A.civ||A.civilian?'anyone':'army';
 const k=dev.know==='anyone'||know==='police'||know===dev.know&&dev.know!=null;
 return k?(dev.time||.15)*1.2:GR.snatch.tug;
};
HANDLERS.snatch=function(e     ){
 const s=this._gr,W=s&&s.held.get(e.b.w);if(!W||W.custody!=null)return;
 const A=ent(this,W.snatcher),B=ent(this,W.owner),H=S.holsters[W.holster];
 if(!alive(A)||!alive(B)||!H){s.held.delete(W.id);return;}
 const dx=A.x-B.x,dy=A.y-B.y;if(dx*dx+dy*dy>1.1*1.1){s.held.delete(W.id);return;}
 const dev=H.devices[W.dev];
 const know=A.police?'police':A.zombie?null:A.civ||A.civilian?'anyone':'army';
 const knows=dev.know==='anyone'||know==='police'||know===dev.know;
 const clamped=W.clampAt!=null&&e.t>=W.clampAt;
 const tug=bodyOf(this,A).strength.grip*G*GR.handShare*GR.hold.weapon;
 let ok=false;
 if(dev.kind==='friction')ok=tug>dev.hold&&!clamped;
 else if(knows)ok=!clamped;
 else ok=tug>dev.hold;
 W.tries=(W.tries|0)+1;
 if(ok){W.dev++;
  if(W.dev>=H.devices.length){
   W.custody=A.id;W.holster=null;B._grDisarmed={key:'pistol',t:e.t,by:A.id};
   if(this.meleeEvent)this.meleeEvent({kind:'weapon',t:e.t,a:A.id,b:B.id,obj:'pistol',out:'taken',x:B.x,y:B.y,why:W.holster||H.name});
   if(A.zombie){s.dropped.push({key:'pistol',x:A.x,y:A.y,owner:B.id,t:e.t});s.held.delete(W.id);}
   return;}
 }
 if(W.tries>8){GR.stats.snatchFails++;s.held.delete(W.id);
  if(this.meleeEvent)this.meleeEvent({kind:'weapon',t:e.t,a:A.id,b:B.id,obj:'pistol',out:'held',x:B.x,y:B.y,why:H.name});return;}
 if(this.mcPush)this.mcPush(e.t+this.snatchStepT(A,H.devices[W.dev]),'snatch',0,{w:W.id});
};

/* ---- for zbody.js: where a staggering or falling row's step may land (the integrator's hunk at 6.4) ----------------------
   Off, exactly zbody's own test; on, also the walk raster, which the core keeps every row out of (test-living-2-z.cjs). */
P.zStandBlocked=function(u     ,x     ,y     ){
 if(this.blocked(x,y,.23))return true;
 return on()?standBlocked(this,u,x,y):false;
};

/* ---- for men-balance.js (a request to B, b-1): a standing body where his step would land blocks it, as a wall does ----
   One of them, or a man not of his side. A man of his own side there catches him instead (men-balance passes the push on
   to a comrade as momentum): the integrator's reading at 6.4, so a line held at a door is not felled by its own rear rank. */
P.stepBodyBlocked=function(u     ,x     ,y     ){
 if(!on())return false;
 let hit=false;
 if(this.forInfectedNear&&this.Z&&this.Z.open)this.forInfectedNear(x,y,.6,(v     )=>{if(hit||!alive(v)||zDown(this,v))return;const dx=v.x-x,dy=v.y-y;if(dx*dx+dy*dy<.3*.3)hit=true;});
 if(!hit&&this.menNear){NEAR=this.menNear(x,y,.4,NEAR);for(let i=0;i<NEAR.length&&!hit;i++){const v=this.units[NEAR[i]];
  if(!v||v===u||!alive(v)||v.vehicle||(v.zombie?zDown(this,v):manDown(v))||!v.zombie&&!u.zombie&&v.team===u.team)continue;const dx=v.x-x,dy=v.y-y;if(dx*dx+dy*dy<.3*.3)hit=true;}}
 return hit;
};

})(typeof globalThis!=='undefined'?globalThis:this);
