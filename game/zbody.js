/* GENERATED from src/zbody.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living 1, area A — the infected's bodies (LIVING-PLAN §8.3 A; precinct.md §2.1, §2.2, §8).

   WHAT WAS WRONG. zombies.js says it plainly: "structural damage only, no shock, no bleeding". Yet four roads still ran
   from the infected into the human wound model: blast overpressure (explosions.js addWound 'blast'), men's blows
   (melee.js addWound), fire (fire.js addBurn) and being thrown (blast-throw.js blastImpact). Every infected carried
   human vitals, wounds.js judged them every step, and in four measured sieges 174 of 890 that went down did so alive,
   writhing as "severe trauma" — put down by pain and shock that, by the fiction, they do not have. And nothing in
   the simulation knew where a round struck the body, or that a body has a balance: a hit either did nothing visible,
   checked it for 0.3 s on a roll, or killed it.

   WHAT THIS FILE IS. One injury path for the infected, by parts, and a balance.

   THE BODY BY PARTS. Where on the body a round struck (its height on a standing figure and its offset from the centre
   line) names the part: the cranium, the eyes, the face and jaw, the neck and its spine, the trunk and its spine, the
   pelvis, a femur, a knee, a tibia, a humerus, a forearm, a hand. Each long bone is struck by a share of the hits on its
   part (its cross-section: a femur 2.5-3 cm across in a thigh of 15, about a fifth), and a bone struck with the energy
   to break it (a rifle round always, a pistol round that meets it, a buckshot pellet the small bones) is broken. A
   broken leg bears no weight; a broken arm grips nothing; a broken jaw closes on nothing; the cord cut in the neck
   leaves nothing moving below it, and cut in the back takes the legs. Soft tissue is a capacity, lost by the energy
   left in it (a thigh's reserve about 1.2 kJ); a leg with less than a third of it buckles. The trunk is a reserve of
   tissue in joules (a walker about 12 kJ): spent, the body cannot carry itself and collapses, alive, and moves only
   feebly; spent twice over, it is torn apart. The brain is the 5.3 rule, kept: a round that reaches it with 150 J kills
   at once. So a trunk hit that misses the spine does little, which is the fiction, and why the head matters.

   NO SHOCK, NO BLEEDING. Blast overpressure tears tissue (and close to a big charge, limbs); a blade cuts the part it
   reaches (and through the orbit or the temple with force, the brain); a blunt blow is a force that breaks a forearm
   or a knee above about 2 kN; fire cooks tissue over minutes, the legs giving out last; a body thrown into a wall is a
   blow. None of it is a wound in wounds.js: the infected leave the human chain entirely while this switch is on.

   BALANCE (Hof, Gazendam & Sinke 2005; Pratt et al. 2006). A disturbance at the centre of mass — a round's momentum,
   a buckshot charge, the blast wind, a blow, a TASER's lockout — moves the extrapolated centre of mass (XcoM) by
   Δv/ω₀, ω₀ = √(g/l) ≈ 3.2 s⁻¹. Inside the margin it is a sway (drawn, nothing else). Within a step's reach of a leg
   that can bear (0.7 m × that leg's capacity) it is a stagger: one step of about 0.3 s, a second if the first was not
   enough, carried along the push, the advance and any attack lost while it lasts. Beyond reach, or with no leg to step
   on, it falls toward the XcoM in about 0.85 s. A leg that fails under load (a bone breaking while the body walks on
   it) takes it down along its travel within a stride. Down, it rises if it has two legs and an arm (about 3 s, more
   the worse it is hurt; nothing in it hurries or braces), rises slowly on one leg and two arms, crawls on its arms
   otherwise, and lies where it fell with the cord cut in its neck. Rounds' momentum is tiny (a rifle round in the
   chest moves the XcoM 6 mm: a jolt, and on it comes); impulses arriving in one step add, so the nine pellets of a
   close buckshot charge, kept almost whole in the body, move it 4 cm, which is a stagger step for a walker caught
   between steps. Nothing is rolled for any of it.

   RUNNERS TIRE (Jones & Vanhatalo 2017, critical power). A runner sprints until its D′ (about 200 m above its
   critical speed) is spent, then holds its critical speed (2.8 m/s) and gets D′ back while it goes slower. Walkers
   move below their critical speed and never tire. The two speed tables (modes.js, zombies.js) are one here.

   P.bodyImpulse(u, 'com', J, at) is the signature 61-body §11 reserves for the Motor; defined here if absent, it
   handles the infected's centre of mass and hands anything else on. The TASER (P.taserCycle) and the melee system
   later push bodies through it. `u.zb` (parts) and `u.bal` ({mode, ...}) are the state the drawing reads.

   S.zbodyModel.on is the switch (S.livingSwitches). Off, nothing here touches a battle. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;

const ZB     ={
 on:true,
 g:9.81,
 comHeight:.55,                // share of stature at the centre of mass (Winter's segment tables, EST)
 stature:1.75,                 // metres, a standing figure (wounds.js's boxes reach 1.8 with the hair)
 mass:{walker:75,runner:70,brute:110,crawler:70,screamer:68,bloater:95},          // kg, EST
 /* Trunk tissue in joules: spent, the trunk cannot carry the body (precinct.md §2.1, EST). */
 trunk:{walker:12000,runner:9000,brute:30000,crawler:10000,screamer:10000,bloater:15000},
 /* Soft tissue reserves of the limbs, joules (EST). */
 tissue:{thigh:1200,shin:600,arm:500},
 buckle:.35,                   // a leg with less capacity than this gives way under load
 /* The share of a round's energy left in the body by region: bodies.js's table, the one ballistics.js keeps. */
 deposit:{brain:.72,chest:.6,abdomen:.55,arms:.24,legs:.3},
 skull:150,                    // J to reach the brain through bone (zombies.js HEAD.skull, The infected 5.3)
 boneShare:.55,                // share of a round's energy a struck long bone takes (EST: the densest thing in its way)
 /* Bones: the share of hits on the part that strike it (cross-section, EST) and the energy at the bone that breaks it
    (EST, precinct.md §2.1: shape-setting, not tuning). */
 bones:{
  jaw:{struck:.4,frac:60},cspine:{struck:.7,frac:80},spine:{struck:1,frac:80},pelvis:{struck:.35,frac:150},
  femur:{struck:.2,frac:150},knee:{struck:.6,frac:100},tibia:{struck:.35,frac:100},
  humerus:{struck:.2,frac:80},forearm:{struck:.3,frac:50},hand:{struck:.5,frac:50}
 },
 cordCut:.5,                   // a vertebra of the back struck and broken cuts the cord this often (EST)
 /* Shares of a region's hits by part, when where on the body is not known (a fragment, a body lying down). */
 shares:{
  brain:[['brain',.62],['face',.18],['jaw',.12],['eye',.08]],
  chest:[['trunk',.86],['spine',.1],['cspine',.04]],
  abdomen:[['trunk',.55],['pelvis',.25],['spine',.08],['femur',.12]],
  arms:[['humerus',.4],['forearm',.4],['hand',.2]],
  legs:[['femur',.35],['knee',.2],['tibia',.45]]
 },
 /* Balance (Hof 2005; EST margins). */
 margin:{fwd:.10,back:.05,side:.12},       // standing square
 walkTol:[.03,.08],                        // walking: how far the next foot placement takes up a shift, by gait phase
 cadence:{walker:4.4,runner:9.5,brute:3.8,crawler:3.2,screamer:4.8,bloater:3.6},   // rad/s of the gait (gl-world.js ZRATE)
 stepReach:.7,                             // metres one corrective step reaches, times the leg's capacity
 stepFor:.3,                               // seconds a stagger step takes (0.25-0.35, EST)
 fallFor:.85,                              // seconds to the ground (0.7-1.0, EST)
 riseFor:3,                                // seconds to get up on two legs: 1.5-2.5 s × 1.5 for their clumsiness (EST)
 riseOneLeg:6,                             // ...on one leg and two arms (4-8 s, EST)
 lieFor:.4,                                // seconds lying before it does anything about it
 sphereKept:.8,                            // share of a buckshot pellet's or a slug's momentum the body keeps (EST)
 /* Movement. One table where there were two (modes.js × zombies.js): what the two together gave. */
 speed:{walker:.68,runner:2.97,brute:.403,crawler:.5,screamer:1.05,bloater:.55},
 drag:.3,                                  // pace on one leg, dragging the other (EST)
 crawl:{two:.5,one:.25,feeble:.5},         // of a man's prone pace: two arms, one arm; a collapsed trunk halves it
 /* Runners (critical power): sprint, critical speed, D′. */
 runner:{cs:2.8,dprime:200,tau:60,back:.3},   // tau: seconds to get D′ back, walking (EST); spent until a third is back
 /* Blows (melee.js severity to force, EST) and fire. */
 blow:{kN:3,limb:2,skullBrain:false},
 burnCap:.25,                              // limb capacity a unit of burn severity cooks away (EST: minutes in a fire)
 burnTrunk:900,                            // J of trunk tissue a unit of burn severity costs
 blast:{perSeverity:900,tear:1.2},         // overpressure severity to trunk joules; above `tear` a limb goes (EST)
 concussion:[.5,2],                        // seconds a blow to the head that misses the brain stops it (EST)
 stats:{hits:0,parts:{},broken:{},staggers:0,falls:0,rises:0,crawls:0,collapses:0,torn:0,impulses:0,leaks:0}
};
S.zbodyModel=ZB;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('zbodyModel'))L.push('zbodyModel');}
const TYPES=()=>S.zombieTypes||{};
const typeOf=(u     )=>TYPES()[u.zombie]||TYPES().walker||{hp:95,speed:.85};
const omega=Math.sqrt(ZB.g/(ZB.comHeight*ZB.stature));
ZB.omega=omega;

const base={hit:P.applyProjectileHit,wound:P.addWound,burn:P.addBurn,damage:P.damage,move:P.movementFactor,
 think:P.thinkUnit,health:P.zombieHealth,headShot:P.headShotBetter,sight:P.sight,impulse:P.bodyImpulse};

/* ---- the body's own dice -------------------------------------------------------------------------------------------
   A hash of the battle's seed, its id and its own counter (living.js livingDice): which bone a round met is the
   body's business, and must not move the battle's stream or any man's. */
P.zRand=function(u     ){
 const zb=this.zBody(u);
 return S.livingDice((this.diceSeed>>>0)^0x2b0d1e55,typeof u.id==='number'?u.id:0,zb.n++);
};

/* ---- the body ------------------------------------------------------------------------------------------------------ */
P.zBody=function(u     ){
 let zb=u.zb;
 if(zb)return zb;
 const kind=u.zombie||'walker';
 /* Bodies (physique.js): the body it kept — a big one is a big one. Its mass is its person's, a brute or a bloater that
    much more than an ordinary one (the kinds' masses over a walker's); its tissue, in the trunk and the limbs, goes with
    the mass; and it sways over its feet at the pendulum rate of its own height. With the switch off, the kind's figures. */
 let mass=ZB.mass[kind]||75,reserve=ZB.trunk[kind]||ZB.trunk.walker,tk=1,om=omega;
 const BSM=S.bodySizeModel;
 if(BSM&&BSM.on&&this.bodyOf){const b=this.bodyOf(u);if(!b.std){const m0=mass;mass=b.mass*m0/ZB.mass.walker;tk=mass/m0;reserve*=tk;om=Math.sqrt(ZB.g/(ZB.comHeight*b.stature));}}
 zb=u.zb={n:0,kind,mass,tk,omega:om,
  trunk:reserve,reserve,
  legs:{l:{cap:1,broken:false},r:{cap:1,broken:false}},
  arms:{l:{cap:1,broken:false,hand:true,palsy:false},r:{cap:1,broken:false,hand:true,palsy:false}},
  jaw:false,eyes:{l:true,r:true},cord:null,pelvis:false,collapsed:false,burn:0,
  dprime:kind==='runner'?ZB.runner.dprime:null,lockUntil:0,pending:null,lastPart:null,
  skull:null,                                      // the head as structures (S.skullModel, below): made at its first hit
  cuts:null};                                      // (Cold steel 7.392) where blades went in (melee-contact.ts zStrike)
 if(!u.bal)u.bal={mode:'up',until:0,steps:0,fallDir:null,t0:0,solid:false,exAt:-1};
 if(kind==='runner')(this._zRunners||(this._zRunners=[])).push(u);
 return zb;
};
const bearing=(leg     )=>!leg.broken&&leg.cap>=ZB.buckle;
const armWorks=(arm     )=>!arm.broken&&arm.cap>.15&&!arm.palsy;   // palsy: its strip of the motor cortex lost (S.skullModel)
P.zLegsBearing=function(u     ){const zb=this.zBody(u);if(zb.cord||zb.pelvis||zb.collapsed||this.time<zb.lockUntil)return 0;return(bearing(zb.legs.l)?1:0)+(bearing(zb.legs.r)?1:0);};
P.zArmsWorking=function(u     ){const zb=this.zBody(u);if(zb.cord==='cervical'||this.time<zb.lockUntil)return 0;return(armWorks(zb.arms.l)?1:0)+(armWorks(zb.arms.r)?1:0);};
/* What its legs give it: 1 sound, the lesser leg's capacity when both bear, a drag on one, nothing on none. */
P.legCap=function(u     ){
 if(!u||!u.zombie||!ZB.on||!u.zb)return 1;
 const zb=u.zb,n=this.zLegsBearing(u);
 if(n===2)return Math.min(zb.legs.l.cap,zb.legs.r.cap);
 if(n===1)return ZB.drag*(bearing(zb.legs.l)?zb.legs.l.cap:zb.legs.r.cap);
 return 0;
};
P.zCanBite=function(u     ){return!(ZB.on&&u&&u.zb&&(u.zb.jaw||u.zb.cord==='cervical'));};
P.zCanGrip=function(u     ){if(!ZB.on||!u||!u.zb)return true;const a=u.zb.arms;return u.zb.cord!=='cervical'&&(a.l.hand&&armWorks(a.l)||a.r.hand&&armWorks(a.r));};
/* How much it sees with: 1 both eyes, .5 one, 0 blind (it hunts by ear). infected-mind.js reads it; the sight wrapper
   below makes a blind one see nothing until it does. (The head as structures, S.skullModel) what the eyes take in is
   seen at the back of the brain, each half of the field on the far side (Holmes 1918, from missile wounds of the
   visual cortex): with one visual pole lost it sees half, with both nothing, whatever its eyes. */
P.zSees=function(u     ){
 if(!ZB.on||!u||!u.zb)return 1;const e=u.zb.eyes,H=u.zb.skull;let s=((e.l?1:0)+(e.r?1:0))/2;
 if(H&&CS()){const c=((H.occ.l>.5?1:0)+(H.occ.r>.5?1:0))/2;if(c<s)s=c;}
 return s;
};
/* How much it hears with (S.skullModel): 1 both inner ears, .5 one, 0 none. Nothing reads it yet: the infected's
   hearing (infected-mind.ts) has no place for an ear of its own. */
P.zHears=function(u     ){const H=u&&u.zb&&u.zb.skull;if(!H||!CS())return 1;return((H.ears.l?1:0)+(H.ears.r?1:0))/2;};
P.zDown=function(u     ){const b=u&&u.bal;return!!(ZB.on&&b&&b.mode!=='up'&&b.mode!=='crawl');};

/* The renderer's and the mover's projections: zhp for whatever reads zombies.js's hit points, hp kept at or above the
   mover's wounded-man threshold (sim.js slows anybody under 40: a man's, not theirs). */
function project(sim     ,u     ){
 const zb=u.zb,t=typeOf(u),f=clamp(zb.trunk/zb.reserve,0,1);
 u.zhp=Math.max(.01,(t.hp||95)*f);u.zhpMax=t.hp||95;
 u.hp=Math.round(40+60*f);
}

/* ---- where a round struck --------------------------------------------------------------------------------------------
   The region is the game's own (wounds.js hitRegion: the height on the box and, for the arms, the offset); within it
   the part is where the round crossed, on a standing figure scaled by stature. Lying down, or a fragment counted
   rather than flown, has no such geometry: the part is drawn from the region's shares, on the body's own dice. */
const pickShare=(sim     ,u     ,list     )=>{let r=sim.zRand(u);for(const [k,w] of list){if(r<w)return k;r-=w;}return list[list.length-1][0];};
/* Living 1b (F), the flown round's part (S.flownHitModel). The test for "no geometry" was that the round came with its
   region already named, which is how a fragment counted rather than flown comes (explosions.js). But ballistics.js
   names the region of every round it flies (the box it met) before the hit is applied, so every round that struck one of
   them was given its part from the shares: of 1,796 hits in five battles, not one by where it struck (scratchpad
   lfwork/tools/spreadcal.cjs). Aimed at the brain or at the chin, a round in the head box was a brain hit 62 % of the time, and a man
   aiming above the brows (fire-modes.js ZF.brain) gained nothing by it. A counted fragment says so (`counted`); every
   other round with a point of impact names its part by where that point is: through the forehead the brain, through
   the chin the jaw or the neck behind it. At the range (a standing walker, scratchpad fwork/range.cjs), a good shot's
   rounds that met the head box put it down 87-100 % of the time at 20-30 m and a middling shot's about 70 %, where
   the shares gave 62 % to anybody's, wherever in the box they struck. Off, as before. */
const FLOWN={on:true};
S.flownHitModel=FLOWN;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('flownHitModel'))L.push('flownHitModel');}
/* The head on a standing figure (wounds.js's brain box, 1.512-1.80 m on a 1.8 m figure), and where on it each part
   begins, as a share of its height from the chin; and the strips of the midface and the mouth with the skull's base and
   the neck behind them (half-widths, m). */
const HEADS={base:1.512,span:.288,brain:.58,eye:.45,face:.25,mid:.04,mouth:.03};
ZB.head=HEADS;
P.hitPart=function(u     ,p     ){
 const region=p.hitRegion||(this.hitRegion?this.hitRegion(u,p):'chest');
 /* (Right-handed) his left, (sin a, -cos a) in this world (x east, y south): (-sin a, cos a) is his right, and a round that
    met his right arm, as it is drawn, had been given to his left */
 const a=u.angle||0,lx=CinderDMath.sin(a),ly=-CinderDMath.cos(a);
 const sl=p&&p.x!=null?(p.x-u.x)*lx+(p.y-u.y)*ly:0;
 const side=sl>=0?'l':'r';
 /* A caller that knows the part says so (a test of the brain rule; the melee system later). */
 if(p&&p.hitPart&&(ZB.bones[p.hitPart]||['brain','eye','face','neck','trunk'].includes(p.hitPart)))return{region,part:p.hitPart,side,sl,geo:false};
 const geo=FLOWN.on?p&&!p.counted&&p.z!=null&&u.posture!=='prone':p&&!p.hitRegion&&p.z!=null&&u.posture!=='prone';
 if(!geo){const part=pickShare(this,u,ZB.shares[region]||ZB.shares.chest);return{region,part,side,sl,geo:false};}
 /* The height is measured from where the region was: a region named by the box the round met (ballistics.js) stands
    on the ground under the body; one judged here by wounds.js hitRegion is a height from nought, and so is its part. */
 const g=FLOWN.on&&p.hitRegion&&this.heightAt?this.heightAt(u.x,u.y)||0:0;
 const h=(u.posture==='crouch'?1.25:1.8)*(this.bodyK?this.bodyK(u):1),z=clamp((p.z-g)/h,0,1)*1.8,E=Math.max(0,p.energy||0),c=Math.abs(sl);
 let part;
 if(region==='brain'){
  const hh=clamp((z-HEADS.base)/HEADS.span,0,1);
  if(hh>=HEADS.brain)part='brain';                                        // the cranium, forehead up
  else if(hh>=HEADS.eye)part=E>=ZB.skull?'brain':'eye';                   // the orbits: a round with the energy goes on into the brain
  else if(hh>=HEADS.face)part=c<HEADS.mid&&E>=ZB.skull?'brain':'face';    // the midface: in the middle, the skull's base behind it
  else part=c<HEADS.mouth&&E>=ZB.skull?'cspine':'jaw';                     // the mouth and the chin: the top of the neck behind the mouth
 }else if(region==='chest'){
  if(z>=1.45)part=c<.025?'cspine':'neck';
  else part=c<.025?'spine':'trunk';
 }else if(region==='abdomen'){
  if(z>=.85)part=c<.025?'spine':z<.99&&this.zRand(u)<.35?'pelvis':'trunk';
  else part='femur';
 }else if(region==='arms'){
  part=z>=1.25?'humerus':z>=1.07?'forearm':'hand';
 }else{
  part=z>=.55?'femur':z>=.45?'knee':'tibia';
 }
 return{region,part,side,sl,geo:true};
};
/* What a round in the head does to one of them, for a shooter's sum (fire-modes.js zFirePlan, S.shotExpectModel): the
   band over the ground under its head inside which a round of energy E stops it, the band's width, and the share of the
   rounds in it that stop it, as this body has it now. Upright, with the flown part: from the orbits (which a round with
   the energy goes on through) to the crown, across the box; the strips of the midface and the mouth are luck he does
   not reckon on. Lying down, or with the part from the shares: the whole box, at the brain's share. Without this
   file's body (the 5.3 rule): the whole box, every round in it. Null when nothing in the head stops it.
   (The head as structures, S.skullModel) the band is where this round, from in front of a sound head, ends one (skull.ts
   zone, by the round: w the weapon, its mass, calibre and pellets), over the ground under a head of the battle's size,
   and aim the band's middle; a lying head as the battle lies it (wounds.ts's box, the head the right way up).
   The men weigh what they are given as a box their rounds fall evenly over (fire-modes.ts shareBand, zombies.ts
   shareIn). The rounds that end one fill only a share of the band's box, and lie about its middle (the hindbrain's
   outline, or the bursting middle of the head): so they are given the box of the stops' own area about the middle, the
   band's shape kept, every round in it an end. From close, laid on the middle, every round ends one, as the tracks
   do; from far, the same share of a wide spread as the band at its share gave. The band at its share capped the head
   shot at the share from any range (0.76 for a rifle round, from a yard; decided 2026-12-17). band: the band itself. */
P.headStopZone=function(posture     ,E     ,w      ){
 const K=CS();
 if(K){
  const Z=skullZone(K,E,w);if(!Z)return null;
  const o=posture==='prone'?.315:(ZB.stature-K.G.href/2)*(posture==='crouch'?.7:1),mid=o+(Z.lo+Z.hi)/2,k=Math.sqrt(Z.share),h=(Z.hi-Z.lo)*k;
  return{lo:mid-h/2,hi:mid+h/2,w:Z.w*k,share:1,aim:mid,across:Z.mid,band:{lo:o+Z.lo,hi:o+Z.hi,w:Z.w,share:Z.share}};
 }
 const H=S.headModel||{w:.23,h:.29,skull:150},skull=ZB.on?ZB.skull:H.skull;
 if(!(E>=skull))return null;
 const share=ZB.on?(ZB.shares.brain.find((s     )=>s[0]==='brain')||[0,0])[1]:1;
 if(posture==='prone')return{lo:.18,hi:.45,w:.25,share};          // wounds.js: lying, the head box 0.18-0.45 m up
 const f=posture==='crouch'?.7:1,lo=1.51*f,hi=(1.51+H.h)*f;        // wounds.js: the brain box, crouching at .7
 if(!ZB.on||!FLOWN.on)return{lo,hi,w:H.w,share};
 const h=posture==='crouch'?1.25:1.8;                              // hitPart's figure, as it scales a crouching one
 return{lo:Math.max(lo,(HEADS.base+HEADS.eye*HEADS.span)*h/1.8),hi,w:H.w,share:1};
};

/* ---- the injury ------------------------------------------------------------------------------------------------------
   E: the round's energy (or its equivalent); kind: 'round', 'fragment', 'blade', 'blunt', 'blast', 'burn'; from: the
   unit that did it (for credit). The bone is struck by its share and breaks by the energy at it. */
P.zInjure=function(u     ,hp     ,E     ,kind     ,from     ){
 if(u.dead)return;
 const zb=this.zBody(u),part=hp.part,region=hp.region,side=hp.side;
 /* Rounds were never credited to the shooter by the infected's rule; what went through the wound model (a blade, a
    blow, the blast) was, by wounds.js. Kept so. */
 const credit=kind==='round'||kind==='fragment'?null:from;
 ZB.stats.hits++;ZB.stats.parts[part]=(ZB.stats.parts[part]||0)+1;
 zb.lastPart={part,side,time:this.time,kind};
 const Ed=E*(ZB.deposit[region]??.5);
 const bone=ZB.bones[part];
 const struck=bone&&!hp.noBone&&(hp.forceBone||this.zRand(u)<bone.struck);
 const breaks=struck&&E*ZB.boneShare>=bone.frac;
 const broke=(k     )=>{ZB.stats.broken[k]=(ZB.stats.broken[k]||0)+1;};
 const legOf=(s     )=>zb.legs[s],armOf=(s     )=>zb.arms[s];
 let fallNow=false,legFailed=false;
 const HK=hp.head?CS():null;
 if(HK){
  /* (S.skullModel) the head as structures: what the track, the blow or the blade took of it (above), and what that does.
     A death by the head is declared here and nowhere else (a round: 'head destroyed'; a blow or a blade: its own word). */
  const H=this.zHead(u),hd=hp.head;
  if(hd.kind==='track')HK.take(H,hd.res,this.time);
  const r=headTakes(zb,H,HK);
  if(r.ends){
   this.stats.zombieHeadKills=(this.stats.zombieHeadKills||0)+1;SK.stats.ends[r.why]=(SK.stats.ends[r.why]||0)+1;
   this.zKill(u,hd.why||'head destroyed','dropped',credit);return;
  }
  if(r.cord){zb.cord='cervical';broke('cspine');fallNow=true;SK.stats.cords++;}
 }else switch(part){
  case'brain':
   if(E>=ZB.skull){this.stats.zombieHeadKills=(this.stats.zombieHeadKills||0)+1;this.zKill(u,'head destroyed','dropped',credit);return;}
   if(!CS())u.stunUntil=Math.max(u.stunUntil||0,this.time+ZB.concussion[0]+(ZB.concussion[1]-ZB.concussion[0])*clamp(E/ZB.skull,0,1));   // (S.skullModel: no stun)
   break;
  case'eye':zb.eyes[side]=false;break;
  case'jaw':if(breaks){zb.jaw=true;broke('jaw');}break;
  case'face':case'neck':break;
  case'cspine':
   if(breaks){zb.cord='cervical';broke('cspine');fallNow=true;}
   break;
  case'spine':
   if(breaks){broke('spine');if(this.zRand(u)<ZB.cordCut&&zb.cord!=='cervical'){zb.cord='thoracic';fallNow=true;}}
   zb.trunk-=Ed;
   break;
  case'pelvis':
   if(breaks){zb.pelvis=true;broke('pelvis');fallNow=true;}
   zb.trunk-=Ed;
   break;
  case'trunk':zb.trunk-=Ed;break;
  case'femur':case'knee':case'tibia':{
   const leg=legOf(side),was=bearing(leg);
   if(breaks){leg.broken=true;broke(part);}
   leg.cap=Math.max(0,leg.cap-Ed/((part==='femur'?ZB.tissue.thigh:ZB.tissue.shin)*zb.tk));
   if(was&&!bearing(leg))legFailed=true;
   break;}
  case'humerus':case'forearm':case'hand':{
   const arm=armOf(side);
   if(breaks){arm.broken=true;broke(part);if(part==='hand')arm.hand=false;}
   arm.cap=Math.max(0,arm.cap-Ed/(ZB.tissue.arm*zb.tk));
   break;}
 }
 if(u.dead)return;
 if(zb.trunk<=-zb.reserve){ZB.stats.torn++;this.zKill(u,'torn apart','slumped',credit);return;}
 if(zb.trunk<=0&&!zb.collapsed){zb.collapsed=true;ZB.stats.collapses++;fallNow=true;}
 project(this,u);
 const b=u.bal;
 if(fallNow&&b.mode!=='down'&&b.mode!=='falling')this.zFall(u,null,'collapse');
 else if(legFailed&&(b.mode==='up'||b.mode==='stagger')){
  /* It goes down the next time its weight goes on that leg: within a stride of walking, or as soon as it shifts. */
  const ph=this.time*(ZB.cadence[zb.kind]||4.4)+(u.id|0)*1.3;
  const frac=((ph/(2*Math.PI))%1+1)%1;
  b.legFailAt=this.time+.12+.45*frac;b.legFailSide=side;
  this.zActive(u);
 }
};

/* The end of it, as the infected's own rule always had it: dead, by what did it. */
P.zKill=function(u     ,reason     ,mode     ,from     ){
 if(u.dead)return;
 if(u.zb)u.zb.deathMode=mode||null;
 u.zhp=0;u.hp=1;
 const o=from!=null?this.entity?.(from):null;
 if(o&&!o.zombie)o.kills=(o.kills||0)+1;
 this.incapacitate(u,true,reason);
};

/* ---- THE HEAD, AS STRUCTURES (S.skullModel; skull.ts, decided 2026-12-15) ----------------------------------------------
   Until this a round of 150 J or more in the upper 55 % of the head box ended any of them at once, the rest of the head
   did nothing, a blow to the head of one on its feet stunned it and never ended it, and a blade ended it by a severity.
   What keeps one of them going is its hindbrain and the cord below it; the rest of what is in its skull it can lose. So
   each carries its head as skull.ts's solids (zb.skull: what is left of each structure, the plates' cracks, the pits
   blows have driven in, the openings), placed where the battle has its head: a body with a solid body by that body's
   own head, neck and shoulders (flesh-men.ts), otherwise over its feet by its posture at the middle of the battle's own
   head box (wounds.ts bodyVolumes), its crown at its stature, facing the way it faces, the size of that box
   (physique.ts box.head).
     a round    a track along its own line from where it met the head box (the point the flight gives and its
                velocity): what the cavity round the track takes, and whether the box bursts. A round that met a lying
                head comes along its line too. A fragment counted rather than flown (explosions.ts) comes along its line
                from the burst, across the head at a place drawn on the body's own dice (the flight did not say where on
                the patch). A line that passes the head by inside its box does nothing.
     a blow     energy at a site against the plate there, adding up (skull.ts blow), from melee-contact.ts zStrike.
     a blade    a depth along a path (skull.ts stab), the neck's cord with it, from melee-contact.ts zStrike.
   What each loss does: the hindbrain destroyed or the box burst, it is ended (zInjure below: zKill, 'head destroyed' for
   a round; melee-contact.ts's own words for a blow or a blade); the cord cut, down for good and alive, as before; an eye
   or a visual pole, blind on that side (zSees); the jaw broken or both its closing muscles lost, no bite (zCanBite); an
   arm's strip of the motor cortex, the arm on the far side (armWorks); the cerebellum, the margin it keeps over its
   feet and the step it catches itself with, both as what is left of it (the balance law, unchanged, below), and its
   running; the inner ears (zHears). Nothing here stuns: they are not knocked senseless. A blow that turns the head
   still moves the body by its momentum (melee-contact.ts, the balance). The men's sums read the same solids
   (headStopZone). Off (S.skullModel.on=false), or with skull.js not loaded, the old head to the bit. */
const SK     ={on:true,
 cblRun:.5,                   // with less of its cerebellum than this it cannot run (EST: running asks the timing walking spares)
 counted:{r:.146},            // m (times its head's size): the disc across a counted fragment's line it is drawn on, of the
                              // head box's face (wounds.ts: 0.23 by 0.29 m, the area of a disc of this radius)
 stats:{tracks:0,passed:0,contact:0,laid:0,toBody:0,lineless:0,ends:{},cords:0,eyes:0,jaws:0,palsies:0,blows:0,stabs:0,zones:0}};
S.skullModel=SK;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('skullModel'))L.push('skullModel');}
function CS(){return SK.on&&ZB.on?((globalThis       ).CinderSkull||null):null;}
P.zSkullOn=function(){return!!CS();};                // for the men's sums (fire-modes.ts, zombies.ts, beliefs.ts)
/* Its head: made at its first hit, the size of its head box against skull.ts's reference head. */
P.zHead=function(u     ){
 const K=CS();if(!K||!u)return null;
 const zb=this.zBody(u);if(zb.skull)return zb.skull;
 const B=this.bodyBox?this.bodyBox(u):null;
 return zb.skull=K.state(B&&B.head>0?B.head:1);
};
/* Where its head is: {o the middle of it, f the way the face looks, l its left, u its crown}, in the world; where the
   battle meets it, which is not one place for a round and a blow (via 'blow': melee-contact.ts's boxes).
     a round   off its feet (u._solid 2) its solid body is where the flight meets it (wounds.ts bodyVolumes, flesh-men.ts
               fleshVolumes), so its head is that body's head; lying, wounds.ts's lying head box (.62 m on along its
               facing, .18-.45 m up); else the head box over its feet, the crown at its stature, whatever stoop its drawn
               body has.
     a blow    lying (prone, or its balance down or falling: melee-contact.ts lyingOf), the blows' lying head box (.62 m on,
               up to .24 m); else the head box over its feet, moved where its drawn body has its head (body.ts bodyShift,
               as melee-contact.ts boxesOf moves it), turned as that body's head is turned.
   A lying head lies the way its solid body's does when that body is down on the ground; else with its crown along its
   facing (as both boxes lie it), face down when it fell forward and up when it fell back (zbody.ts's own fall line). */
const FR     ={o:[0,0,0],f:[1,0,0],l:[0,1,0],u:[0,0,1]};
/* AT ARM'S LENGTH. The round leaves the muzzle of the weapon in his hands (muzzles.ts), and with one of them inside the
   weapon's length the muzzle is inside its head box: the flight meets the box where the round starts, and is laid from
   there on a point a few centimetres off, steeply up or down (stops.md: 30 rounds of 1549 J at 0.9 m did nothing). A
   muzzle is not inside a head: the bore is pressed to it, and laid on what he aims at, so the round goes along the
   line from his eye through the point it was laid on (fall-of-shot.ts keeps how far off that was, p.fos.d; the flown
   line passes it there, his hold and the lay's own error in it). Without that point (a round not aimed), along his
   bore as muzzles.ts holds it. The bore alone sent every round of a magazine through one hole, 5 cm off the middle of
   the face, wherever he aimed (measured 2026-12-17: 30 rounds at 0.9 m through the same cheek). Null when the round did
   not leave a muzzle inside the box; else {wx, wy, wz} its line, and, laid on a point, {x, y, z} that point. */
const LAID     ={x:0,y:0,z:0,wx:0,wy:0,wz:0,laid:false},EYE     ={x:0,y:0,z:0};
function laidAt(sim     ,p     ){
 const sh=p.kind!=='fragment'&&p.owner!=null&&sim.entity?sim.entity(p.owner):null,mz=sh&&sh._muzzle;
 if(!mz||mz.ax==null||!(mz.ax||mz.ay||mz.az))return null;
 const dx=p.x-mz.x,dy=p.y-mz.y,dz=p.z-mz.z;if(dx*dx+dy*dy+dz*dz>=1e-4)return null;
 LAID.wx=mz.ax;LAID.wy=mz.ay;LAID.wz=mz.az;LAID.laid=false;
 const f=p.fos,vh=Math.hypot(p.vx||0,p.vy||0);
 if(f&&f.d>0&&vh>0&&sim.eyeAt){
  const ax=p.x+p.vx/vh*f.d,ay=p.y+p.vy/vh*f.d,az=p.z+(p.vz||0)/vh*f.d,ey=sim.eyeAt(sh,EYE);
  const lx=ax-ey.x,ly=ay-ey.y,lz=az-ey.z,l=Math.hypot(lx,ly,lz);
  if(l>.2){LAID.wx=lx/l;LAID.wy=ly/l;LAID.wz=lz/l;LAID.x=ax;LAID.y=ay;LAID.z=az;LAID.laid=true;}
 }
 return LAID;
}
/* Which of its boxes (wounds.ts bodyVolumes, the boxes a round meets, turned or not) holds a point; null when none. */
function regionAt(sim     ,u     ,x     ,y     ,z     ){
 const V=sim.bodyVolumes?sim.bodyVolumes(u):null;if(!V)return null;
 for(const b of V){
  if(b.parts||z<b.z||z>b.z+b.h)continue;
  const dx=x-b.x,dy=y-b.y,c=b.yc!=null?b.yc:1,s=b.ys!=null?b.ys:0;
  if(Math.abs(dx*c+dy*s)<=b.w/2&&Math.abs(-dx*s+dy*c)<=b.d/2)return b.region;
 }
 return null;
}
P.zHeadFrame=function(u     ,out      ,via      ){
 const F=out||{o:[0,0,0],f:[1,0,0],l:[0,1,0],u:[0,0,1]},K=CS();
 const a=u.angle||0,c=CinderDMath.cos(a),s=CinderDMath.sin(a),g=this.heightAt?this.heightAt(u.x,u.y)||0:0;
 const b=K&&this.fleshOf?this.fleshOf(u):null,p=b&&b.p&&b.p.length>=24?b.p:null;
 /* its solid body's head, neck and shoulders (flesh.ts: head 3, neck 2, left shoulder 4, right 7), wherever it is */
 const J=p?K.frameFromJoints([p[9],p[10],p[11]],[p[6],p[7],p[8]],[p[12],p[13],p[14]],[p[21],p[22],p[23]]):null;
 const blow=via==='blow';
 if(!blow&&J&&u._solid===2){F.o=J.o;F.f=J.f;F.l=J.l;F.u=J.u;return F;}
 const B=this.bodyBox?this.bodyBox(u):null,bz=B&&B.z>0?B.z:1,bh=B&&B.head>0?B.head:1,href=K?K.G.href:.2275;
 const bal=u.bal,lying=u.posture==='prone'||blow&&!!bal&&(bal.mode==='down'||bal.mode==='falling');
 if(lying){
  const fw=.62*bz;F.o=[u.x+c*fw,u.y+s*fw,g+(blow?.12:.315)*bh];
  if(J&&J.o[2]-g<.5){F.f=J.f;F.l=J.l;F.u=J.u;}
  else{const d=bal&&bal.fallDir,down=!d||d.x*c+d.y*s>=0;F.u=[c,s,0];F.f=down?[0,0,-1]:[0,0,1];F.l=down?[s,-c,0]:[-s,c,0];}
  return F;
 }
 F.o=[u.x,u.y,g+(ZB.stature-href/2)*(u.posture==='crouch'?.7:1)*bz];        // crouching, wounds.ts's .7
 F.f=[c,s,0];F.l=[s,-c,0];F.u=[0,0,1];                                        // its left (sin a, -cos a): hitPart's
 if(blow){
  const sh=this.bodyShift?this.bodyShift(u,SHB):null,h=sh&&sh.head;           // crouching, in plan only (as boxesOf)
  if(h){F.o=[F.o[0]+c*h[0]+s*h[1],F.o[1]+s*h[0]-c*h[1],F.o[2]+(u.posture==='crouch'?0:h[2])];}
  if(J){F.f=J.f;F.l=J.l;F.u=J.u;}
 }
 return F;
};
const SHB     ={head:[0,0,0],chest:[0,0,0],abdomen:[0,0,0]};
/* The round as skull.ts takes it: its energy, its mass, a bullet, a ball (a pellet: arsenal.ts marks it) or a fragment,
   and a bullet's calibre from the weapon that fired it when that weapon's round is this one (weapons.ts names it:
   '5.56×45 mm'), else skull.ts's from its mass. */
const calOf=(w     )=>{const m=w&&typeof w.caliber==='string'?/^(\d+(?:\.\d+)?)\s*[×x]/.exec(w.caliber):null;return m?+m[1]/1000:0;};
function roundOf(sim     ,p     ,E     ){
 const kind=p.kind==='fragment'?'fragment':p.sphere?'ball':'bullet';let cal=0;
 if(kind==='bullet'&&p.owner!=null&&sim.weaponSpec){
  const o=sim.entity?sim.entity(p.owner):null,w=o&&!o.zombie?sim.weaponSpec(o):null;
  if(w&&w.mass>0&&Math.abs(w.mass-(p.mass||0))<1e-5)cal=calOf(w);
 }
 return{E,m:p.mass>0?p.mass:.004,cal,kind};
}
/* The track a round makes through its head: {res (skull.ts track's), contact, dir (its line in the world)}, or null when
   its line passes the head by inside the box. Reads the head; skull.ts take writes it (zInjure). */
P.zHeadRound=function(u     ,p     ,E      ){
 const K=CS();if(!K||!u||!p)return null;
 const H=this.zHead(u),F=this.zHeadFrame(u,FR),s=H.s,e=E!=null?E:Math.max(0,p.energy||0);
 let wx=p.vx||0,wy=p.vy||0,wz=p.vz||0,contact=false,ox=p.x,oy=p.y,oz=p.z;
 /* A round handed in with no line of its own (inseat.ts gives a seat's round its energy and region alone): it came from
    its shooter's eye, or, with none, from in front of it, and met the box somewhere on its face, as a counted fragment
    does (below). Nothing of it had been traced, and a round in the head box did nothing at all. */
 const lineless=ox==null||oz==null||!(wx||wy||wz);
 if(lineless){
  const sh=p.owner!=null&&p.owner>=0&&this.entity?this.entity(p.owner):null,ey=sh&&sh!==u&&this.eyeAt?this.eyeAt(sh,EYE):null;
  if(ey){wx=F.o[0]-ey.x;wy=F.o[1]-ey.y;wz=F.o[2]-ey.z;}
  if(!(wx||wy||wz)){wx=-F.f[0];wy=-F.f[1];wz=-F.f[2];}
  SK.stats.lineless++;
 }
 else{
  const L=laidAt(this,p);
  if(L){contact=true;wx=L.wx;wy=L.wy;wz=L.wz;if(L.laid){ox=L.x;oy=L.y;oz=L.z;SK.stats.laid++;}}
 }
 const d=K.dirToHead(F,wx,wy,wz),R=roundOf(this,p,e),opt={now:this.time};
 let res     =null;
 if(!p.counted&&!lineless)res=K.track(H,K.toHead(F,ox,oy,oz),d,R,opt);
 else{
  /* along its line from the burst, through one place on a disc of the head box's own face (explosions.ts gave it the
     box's patch, not the skull's), so that, as a flown round that met the box, it may pass the head by */
  const l=Math.hypot(d[0],d[1],d[2])||1,n=[d[0]/l,d[1]/l,d[2]/l];
  let ax=-n[1],ay=n[0],az=0;const al=Math.hypot(ax,ay);if(al<1e-6){ax=1;ay=0;}else{ax/=al;ay/=al;}
  const bx=n[1]*az-n[2]*ay,by=n[2]*ax-n[0]*az,bz=n[0]*ay-n[1]*ax;
  const r=Math.sqrt(this.zRand(u))*SK.counted.r*s,t=this.zRand(u)*2*Math.PI,ca=r*CinderDMath.cos(t),cb=r*CinderDMath.sin(t);
  res=K.track(H,[ax*ca+bx*cb,ay*ca+by*cb,az*ca+bz*cb],d,R,opt);
 }
 if(!res||!res.touched)return null;
 return{res,contact,dir:[wx,wy,wz]};
};
/* The part of its head a thing coming along a line meets (melee-contact.ts names the part a blow lands on by it):
   {part ('brain' the brain case, 'eye', 'face', 'jaw', 'neck', 'cspine'), side, key (the plate)}; null when off. */
P.zHeadPart=function(u     ,at     ,dir     ){
 const K=CS();if(!K||!u||!at||!dir)return null;
 const H=this.zHead(u),F=this.zHeadFrame(u,FR,'blow');
 return K.partAt(H,K.toHead(F,at[0],at[1],at[2]),K.dirToHead(F,dir[0],dir[1],dir[2]));
};
/* A blow or a blade at its head (melee-contact.ts zStrike hands it meleeWound's result: its mechanism; En, the energy
   along the surface's normal; area, the face of the thing in cm2; depth, how far a blade went in by its bones; where it
   met, res.at, and its line, res.dir; what struck, res.obj). True when the head took it; false when off (the old rule). */
const REGION_OF     ={brain:'brain',eye:'brain',face:'brain',jaw:'brain',neck:'chest',cspine:'chest'};
P.zHeadStrike=function(u     ,part     ,res     ,by     ){
 const K=CS();if(!K||!u||u.dead||!res||!res.at||!res.dir)return false;
 if(res.mech==='blunt'&&(part==='neck'||part==='cspine'))return false;    // the neck's column breaks by force (zInjure), as before
 const H=this.zHead(u),F=this.zHeadFrame(u,FR,'blow');
 const p=K.toHead(F,res.at[0],res.at[1],res.at[2]),d=K.dirToHead(F,res.dir[0],res.dir[1],res.dir[2]);
 let out     ,kind;
 if(res.mech==='blunt'){
  out=K.blow(H,p,d,Math.max(0,res.En||0),(res.area>0?res.area:20)*1e-4);kind='blow';SK.stats.blows++;
 }else{
  const O=S.meleeObjects,o=res.obj!=null&&O&&O[res.obj]?O[res.obj].phys:null,point=res.mech==='stab',depth=Math.max(0,res.depth||0);
  /* what goes in: a point its own half-width (8 mm when not known, EST); an edge the half-chord it cuts at that depth in
     a head of about 9 cm radius, no longer than half its own edge (EST) */
  const half=point?(o&&o.point&&o.point.width>0?o.point.width/2:.008):Math.min(o&&o.edge&&o.edge.len>0?o.edge.len/2:.05,Math.sqrt(2*.09*depth)+.004);
  /* an edge lies along the blade, out from the shoulder that swings it (1.43 m up: a man of 1.75 m's, EST); skull.ts
     lays it square to the path */
  const sw=!point&&by!=null?(typeof by==='object'?by:this.entity?this.entity(by):null):null;
  const edge=sw&&sw.x!=null?K.dirToHead(F,F.o[0]-sw.x,F.o[1]-sw.y,F.o[2]-((this.heightAt?this.heightAt(sw.x,sw.y)||0:0)+1.43)):null;
  out=K.stab(H,p,d,depth,half,{point,edge});kind='stab';SK.stats.stabs++;
 }
 const why=res.mech==='blunt'?'skull crushed':res.mech==='cut'?'cleaved into the brain':'blade into the brain';
 this.zInjure(u,{region:REGION_OF[part]||'brain',part:out.part||part,side:out.side==='r'?'r':'l',head:{kind,res:out,why}},0,res.mech==='blunt'?'blunt':'blade',by);
 return true;
};
/* What the head's losses do to the body (zInjure calls it): {ends, why, cord}. */
function headTakes(zb     ,H     ,K     ){
 if(H.end)return{ends:true,why:H.end,cord:false};
 const cord=H.cord<=K.K.cordCut&&zb.cord!=='cervical';
 if(!H.eyes.l&&zb.eyes.l){zb.eyes.l=false;SK.stats.eyes++;}
 if(!H.eyes.r&&zb.eyes.r){zb.eyes.r=false;SK.stats.eyes++;}
 if((H.jaw.bone||!H.jaw.l&&!H.jaw.r)&&!zb.jaw){zb.jaw=true;SK.stats.jaws++;}
 /* each arm from the strip on the far side (Penfield and Boldrey 1937) */
 if(H.motor.l<=.5&&!zb.arms.r.palsy){zb.arms.r.palsy=true;SK.stats.palsies++;}
 if(H.motor.r<=.5&&!zb.arms.l.palsy){zb.arms.l.palsy=true;SK.stats.palsies++;}
 return{ends:false,why:null,cord};
}
/* What the men reckon a round in the head does (fire-modes.ts zFirePlan, zombies.ts headShotBetter, through
   headStopZone): skull.ts zone, the round over the front of a sound head, kept by the round. */
const ZONES=new Map();
function skullZone(K     ,E     ,w     ){
 const kind=w&&w.pellets>1?'ball':'bullet',m=w&&w.mass>0?w.mass:.004,cal=kind==='bullet'?calOf(w):0;
 const key=kind+'|'+Math.round(m*1e5)+'|'+Math.round(cal*1e5)+'|'+Math.round(E||0);
 let Z=ZONES.get(key);
 if(Z===undefined){const z=K.zone({E:E||0,m,cal,kind});Z=z.stops?z:null;ZONES.set(key,Z);SK.stats.zones++;}
 return Z;
}

/* ---- balance ----------------------------------------------------------------------------------------------------------
   Impulses in one step add (the nine pellets of one charge arrive in one step); the balance is judged once, at the end
   of the step, against the margin it had then. J {x, y} in N·s. */
P.zActive=function(u     ){(this._zActive||(this._zActive=new Set())).add(u);};
P.bodyImpulse=function(u     ,channel     ,J     ,at     ){
 if(!(ZB.on&&u&&u.zombie&&channel==='com')){if(base.impulse)return base.impulse.call(this,u,channel,J,at);return;}
 if(u.dead||!u.alive||!J)return;
 const zb=this.zBody(u);
 const pend=zb.pending||(zb.pending={x:0,y:0,n:0});
 pend.x+=J.x||0;pend.y+=J.y||0;pend.n++;
 ZB.stats.impulses++;
 this.zActive(u);
};
/* A TASER cycle (precinct.md §2.2): both probes landed, both legs and both arms at nothing for one 5 s cycle — it goes
   down where it stands and gets up when the cycle ends. For a man the same lockout puts him down for the cycle. */
P.taserCycle=function(u     ,probes     ){
 if(!u||u.dead||!u.alive)return false;
 if(!(probes>=2))return false;
 const until=this.time+5;
 if(ZB.on&&u.zombie){
  const zb=this.zBody(u);zb.lockUntil=Math.max(zb.lockUntil,until);
  if(u.bal.mode!=='down'&&u.bal.mode!=='falling')this.zFall(u,null,'taser');
  return true;
 }
 u.posture='prone';u.path=[];u.downUntil=Math.max(u.downUntil||0,until);u.intent='Down: locked up by the TASER';
 return true;
};

const MODE_GATES=new Set(['stagger','falling','down','rising']);
function gate(sim     ,u     ,until     ){u.staggerUntil=Math.max(u.staggerUntil||0,until);u.path=[];}
/* The margin it had, in the direction pushed: standing square, or the next foot placement's give while walking. */
function marginToward(sim     ,u     ,dx     ,dy     ){
 const zb=u.zb,walking=(u.groundSpeed||0)>.3;
 const a=u.angle||0,fx=CinderDMath.cos(a),fy=CinderDMath.sin(a);
 const df=dx*fx+dy*fy,ds=Math.abs(-dx*fy+dy*fx);
 if(walking){
  const ph=sim.time*(ZB.cadence[zb.kind]||4.4)+(u.id|0)*1.3,k=.5+.5*CinderDMath.cos(2*ph);
  const tol=ZB.walkTol[0]+(ZB.walkTol[1]-ZB.walkTol[0])*k;
  return{excess:Math.hypot(df,ds)-tol};
 }
 const m=ZB.margin;
 return{excess:Math.max(df-m.fwd,-df-m.back,ds-m.side)};
}
P.zResolveImpulse=function(u     ){
 const zb=u.zb,pend=zb.pending;zb.pending=null;
 if(!pend||u.dead||!u.alive)return;
 /* (Flesh and bone) what pushed it reaches its solid body, where it has one: held, the push shows and its muscles take
    it back; falling or lying, it moves the body (flesh-men.ts fleshPushed) */
 if(this.fleshPushed)this.fleshPushed(u,{x:pend.x,y:pend.y,why:'push'},null);
 const b=u.bal;
 if(b.mode==='down'||b.mode==='falling'||u.posture==='prone'&&b.mode!=='rising')return;   // nothing to knock over
 const dvx=pend.x/zb.mass,dvy=pend.y/zb.mass;
 const sx=dvx/zb.omega,sy=dvy/zb.omega,shift=Math.hypot(sx,sy);
 if(shift<1e-6)return;
 const {excess}=marginToward(this,u,sx,sy);
 b.ex=sx;b.ey=sy;b.exAt=this.time;               // where the push put the XcoM (the drawing's sway), and when
 if(excess<=0){b.sway={x:sx,y:sy,at:this.time};return;}
 if(b.mode==='rising'){this.zFall(u,{x:sx/shift,y:sy/shift},'pushed');return;}
 const legs=this.zLegsBearing(u);
 const reach=ZB.stepReach*Math.max(bearing(zb.legs.l)?zb.legs.l.cap:0,bearing(zb.legs.r)?zb.legs.r.cap:0);
 const left=b.mode==='stagger'?Math.max(0,b.reachLeft||0):(legs?reach*2:0);
 const need=excess+(b.mode==='stagger'?b.needLeft||0:0);
 if(!legs||need>left){this.zFall(u,{x:sx/shift,y:sy/shift},'pushed');return;}
 /* A stagger: as many steps as it needs, one or two, each carrying it along the push. */
 const steps=need>reach?2:1;
 b.mode='stagger';b.steps=steps;b.step=0;b.t0=this.time;b.stepFor=ZB.stepFor;
 b.dir={x:sx/shift,y:sy/shift};b.dist=Math.min(need+.05,reach*steps);b.moved=0;
 b.until=this.time+steps*ZB.stepFor;b.reachLeft=reach*steps-need;b.needLeft=0;
 gate(this,u,b.until);
 this.zDropGrapple(u);
 ZB.stats.staggers++;
};
/* Down: toward `dir` (a push), or along its travel, or toward the side that gave. */
P.zFall=function(u     ,dir     ,why     ){
 const b=u.bal||(u.bal={mode:'up'}),zb=this.zBody(u);
 const speed=u.groundSpeed||0,a=u.angle||0;
 let d=dir;
 if(!d){
  if(speed>.3&&u._was){const mx=u.x-u._was.x,my=u.y-u._was.y,l=Math.hypot(mx,my);d=l>1e-6?{x:mx/l,y:my/l}:{x:CinderDMath.cos(a),y:CinderDMath.sin(a)};}
  else if(b.legFailSide){const s=b.legFailSide==='l'?1:-1;d={x:-CinderDMath.sin(a)*s,y:CinderDMath.cos(a)*s};}
  else d={x:CinderDMath.cos(a),y:CinderDMath.sin(a)};
 }
 /* (Flesh and bone) where its body can take the fall (flesh-men.ts fleshZFall) it goes over as a body goes: its place is
    its hips and its height its head's, so nothing slides it, and it is lying when its body has landed (which writes
    'down'), not in the step it began to go. Without a body it lies at once and slides by the old clock. It is asked
    before its balance says 'falling': one that had no body until now has it made from its plan as it stood, where the
    plan lays down any whose balance says falling (z-fight.ts), and sixty walkers whose legs gave were lying in the
    first step. */
 const solid=!!(this.fleshZFall&&this.fleshZFall(u,d,why));
 b.mode='falling';b.why=why;b.t0=this.time;b.until=this.time+ZB.fallFor;b.fallDir=d;
 b.travel=speed*(speed>2.2?.75:.45)*ZB.fallFor;b.moved=0;b.legFailAt=null;
 b.solid=solid;
 if(b.solid)b.travel=0;else u.posture='prone';
 gate(this,u,b.until+ZB.lieFor);
 this.zDropGrapple(u);
 ZB.stats.falls++;
 this.zActive(u);
};
/* Whatever it had hold of, it lets go of when it goes over. */
P.zDropGrapple=function(u     ){
 const m=u.melee;if(!m||m.grappling==null)return;
 const v=this.entity?.(m.grappling);if(v&&v.melee&&v.melee.grappledBy===u.id)v.melee.grappledBy=null;
 m.grappling=null;
};
/* What it does on the ground, once it has stopped. */
P.zOnGround=function(u     ){
 const b=u.bal,zb=u.zb;
 if(this.time<zb.lockUntil){b.mode='down';b.until=zb.lockUntil;gate(this,u,b.until);return;}
 const legs=this.zLegsBearing(u),arms=this.zArmsWorking(u);
 if(zb.cord==='cervical'){b.mode='down';b.until=Infinity;gate(this,u,1e9);return;}
 if(legs===2||legs===1&&arms===2){
  const hurt=1-Math.min(zb.trunk/zb.reserve,(zb.legs.l.cap+zb.legs.r.cap)/2,1);
  b.mode='rising';b.t0=this.time;b.riseFor=(legs===2?ZB.riseFor:ZB.riseOneLeg)*(1+clamp(hurt,0,1));
  b.until=this.time+b.riseFor;u.posture='prone';gate(this,u,b.until);
  return;
 }
 if(arms>0){
  b.mode='crawl';b.until=0;u.zcrawl=true;u.posture='prone';u.staggerUntil=0;
  ZB.stats.crawls++;
  return;
 }
 b.mode='down';b.until=Infinity;gate(this,u,1e9);
};
/* Every step, for the bodies that have something happening to them (and the runners' D′). */
P.zStepBodies=function(dt     ){
 const A=this._zActive;
 if(A&&A.size)for(const u of A){
  if(u.dead||!u.alive||!u.zb){A.delete(u);continue;}
  const zb=u.zb,b=u.bal;
  if(zb.pending)this.zResolveImpulse(u);
  if(b.legFailAt!=null&&this.time>=b.legFailAt&&(b.mode==='up'||b.mode==='stagger')){
   b.legFailAt=null;
   if(this.zLegsBearing(u)<2)this.zFall(u,null,'leg');
  }
  /* a stagger's or a fall's step lands where it may (P.zStandBlocked, grapple.js: with Hands 6.4's contact engine on, the
     store's walk raster too, since men's blows stagger rows far more often than shots did; off, this test as it was) */
  if(b.mode==='stagger'){
   const t=clamp((this.time-b.t0)/(b.steps*b.stepFor),0,1);
   const want=b.dist*t,mv=want-b.moved;b.moved=want;
   if(mv>0){const nx=u.x+b.dir.x*mv,ny=u.y+b.dir.y*mv;if(!(this.zStandBlocked?this.zStandBlocked(u,nx,ny):this.blocked(nx,ny,.23))){u.x=nx;u.y=ny;}else b.dist=b.moved;}
   if(this.time>=b.until){b.mode='up';b.until=0;u.staggerUntil=0;}
  }else if(b.mode==='falling'&&b.solid){
   /* its body is falling (flesh-men.ts writes 'down' when it has landed); if the body was let go of meanwhile (it was
      thrown, or taken off the field), it lies at once as it did */
   if(this.fleshFree&&this.fleshFree(u))gate(this,u,this.time+ZB.lieFor);
   else{b.solid=false;b.mode='down';b.until=this.time+ZB.lieFor;b.landed=this.time;u.posture='prone';}
  }else if(b.mode==='falling'){
   const t=clamp((this.time-b.t0)/ZB.fallFor,0,1),eased=1-(1-t)*(1-t);
   const want=b.travel*eased,mv=want-b.moved;b.moved=want;
   if(mv>0){const nx=u.x+b.fallDir.x*mv,ny=u.y+b.fallDir.y*mv;if(!(this.zStandBlocked?this.zStandBlocked(u,nx,ny):this.blocked(nx,ny,.23))){u.x=nx;u.y=ny;}else b.travel=b.moved;}
   if(t>=1){b.mode='down';b.until=this.time+ZB.lieFor;b.landed=this.time;}
  }else if(b.mode==='down'){
   if(u.thrown)b.until=Math.max(b.until,this.time+ZB.lieFor);   // still in the air
   else if(this.time>=b.until&&b.until!==Infinity)this.zOnGround(u);
  }else if(b.mode==='rising'){
   /* (Flesh and bone) its body gets up by its own strength (flesh-moves.ts): it is up when its body is held on its feet
      again, not at the end of a clock; one whose body cannot get up is put down again by flesh-men.ts */
   if(b.solid&&this.fleshFree&&this.fleshFree(u))gate(this,u,this.time+.2);
   else if(b.solid||this.time>=b.until){
    if(this.zLegsBearing(u)>=1){b.mode='up';b.until=0;b.solid=false;u.zcrawl=false;u.posture='stand';u.staggerUntil=0;ZB.stats.rises++;}
    else this.zOnGround(u);
   }
  }
  /* Stage 2: a row of the store (z-store.js) on the ground has no legs in the body core, and the standing meet it only
     as the fallen do (they step over and round it). */
  if(u.isRow)u.Z.setDown(u,b.mode==='falling'||b.mode==='down'||b.mode==='rising');
  const still=b.mode==='up'&&b.legFailAt==null&&!zb.pending||b.mode==='crawl'||b.mode==='down'&&b.until===Infinity;
  if(still)A.delete(u);
 }
 /* Runners: D′ spent above the critical speed, got back below it. */
 const R=this._zRunners;
 if(R&&R.length){
  const cs=ZB.runner.cs,D=ZB.runner.dprime,k=dt/ZB.runner.tau;
  let w=0;
  for(let i=0;i<R.length;i++){
   const u=R[i];if(u.dead||!u.zb)continue;R[w++]=u;
   const v=u.groundSpeed||0,zb=u.zb;
   if(v>cs)zb.dprime=Math.max(0,zb.dprime-(v-cs)*dt);
   else if(v<cs-.3)zb.dprime=Math.min(D,zb.dprime+(D-zb.dprime)*k);   // back only below the critical speed
   if(zb.dprime<=0)zb.spent=true;else if(zb.dprime>=D*ZB.runner.back)zb.spent=false;
  }
  R.length=w;
 }
};
if(S.onStepEnd)S.onStepEnd('zbody',function(           dt     ){if(ZB.on&&dt>0)this.zStepBodies(dt);});

/* ---- the four roads in, closed ----------------------------------------------------------------------------------------

   A round. The chain it runs through keeps its bookkeeping (bodies.js's momentum, the counts, the fall of shot), and
   zombies.js's old rule is handed the round with no energy, so it does nothing to the body; then the body takes it. The
   old rule's 30 % check is undone (it was a roll; what a hit does to the balance is worked out below). A round the chain
   stopped before it reached the body (a sampled fragment, a round stopped on somebody's armour) is not taken. */
let reached     =null;
P.zombieHealth=function(u     ){if(reached&&u===reached.u)reached.hit=true;return base.health.call(this,u);};
P.applyProjectileHit=function(u     ,p     ){
 if(!ZB.on||!u||!u.zombie||u.dead||!p)return base.hit.call(this,u,p);
 /* (S.skullModel) at arm's length, a round from a muzzle inside its head box laid on its body (laidAt, above) is a
    round in its body, met where it was laid and going on along that line, not one in the head the muzzle is in */
 if(p.hitRegion==='brain'&&CS()){
  const L=laidAt(this,p),r=L&&L.laid?regionAt(this,u,L.x,L.y,L.z):null;
  if(r&&r!=='brain'){const v=Math.hypot(p.vx||0,p.vy||0,p.vz||0);p.hitRegion=r;p.x=L.x;p.y=L.y;p.z=L.z;p.vx=L.wx*v;p.vy=L.wy*v;p.vz=L.wz*v;SK.stats.toBody++;}
 }
 const E=Math.max(0,p.energy||0),stag=u.staggerUntil,was={zhp:u.zhp,hp:u.hp,zcrawl:u.zcrawl,zlegs:u.zlegs,posture:u.posture};
 const outer     =reached;reached={u,hit:false};
 p.energy=0;
 let took;
 try{base.hit.call(this,u,p);}finally{p.energy=E;took=reached.hit;reached=outer;}
 if(!took||u.dead)return;
 u.staggerUntil=stag;u.zcrawl=was.zcrawl;u.zlegs=was.zlegs;u.posture=was.posture;
 this.zBody(u);
 const hp=this.hitPart(u,p);
 /* (S.skullModel) a round in the head box: its track through the head's solids (above); a line that passes the head by
    inside its box does nothing */
 const inHead=hp.region==='brain'&&!!CS(),HT=inHead?this.zHeadRound(u,p,E):null;
 if(inHead){
  if(!HT){
   SK.stats.passed++;u.lastHit={region:hp.region,part:'none',energy:Math.round(E),severity:0,time:this.time};
   /* nobody saw it go in: the record of a round in its head that beliefs.ts K1 made of it, inside this call, is no
      evidence of anything */
   const K1=u._khit,k1=K1&&K1.length?K1[K1.length-1]:null;
   if(k1&&k1.t===this.time&&k1.kind==='face')K1.pop();
   return;
  }
  SK.stats.tracks++;if(HT.contact)SK.stats.contact++;
  hp.part=HT.res.part||'brain';hp.side=HT.res.side==='r'?'r':'l';hp.head={kind:'track',res:HT.res};
 }
 u.lastHit={region:hp.region,part:hp.part,energy:Math.round(E),severity:+(E/1200).toFixed(2),time:this.time};
 if(u.lastImpulse&&u.lastImpulse.time===this.time)u.lastImpulse.energy=HT?HT.res.dep:E*(ZB.deposit[hp.region]??.5);
 /* The push: the round's momentum, the share it gave up in the body (bodies.js), or most of it for a ball or a slug. */
 const speed=Math.hypot(p.vx||0,p.vy||0,p.vz||0);
 if(HT&&p.mass>0){
  /* (S.skullModel) what the head kept of it: all of it when the round stopped there, else the momentum of the energy it
     gave up (1 - sqrt(1 - f)), along the round's own line (at arm's length, his bore), at the speed its energy gives */
  const f=clamp(HT.res.dep/Math.max(E,1e-9),0,.99),kept=HT.res.stopped?1:1-Math.sqrt(1-f),J=p.mass*Math.sqrt(2*E/p.mass)*kept;
  const D=HT.dir,dl=Math.hypot(D[0],D[1],D[2])||1;
  this.bodyImpulse(u,'com',{x:D[0]/dl*J,y:D[1]/dl*J},hp.part);
 }else if(speed>0&&p.mass>0){
  const f=ZB.deposit[hp.region]??.5,kept=p.sphere?ZB.sphereKept:1-Math.sqrt(1-clamp(f,0,.99)),J=p.mass*speed*kept;
  this.bodyImpulse(u,'com',{x:(p.vx||0)/speed*J,y:(p.vy||0)/speed*J},hp.part);
 }
 this.zInjure(u,hp,E,p.kind==='fragment'?'fragment':'round',p.owner);
};

/* Everything else that was a wound: a blade, a blow, the blast wave, being thrown into the ground. */
P.addWound=function(u     ,region     ,severity     ,cause     ,energy     ,owner     ){
 if(!ZB.on||!u||!u.zombie||u.dead)return base.wound.call(this,u,region,severity,cause,energy,owner);
 ZB.stats.leaks++;
 this.zBody(u);
 const sev=Math.max(0,severity||0),o=owner!=null?this.entity?.(owner):null;
 u.lastHit={region:region||'chest',energy:Math.round(energy||0),severity:sev,time:this.time,cause};
 if(cause==='blast'){
  /* The wave through a body with nothing in it that matters to it but tissue: torn, by how hard it was hit; close to
     a big charge, a limb goes. */
  const zb=u.zb;
  zb.trunk-=sev*ZB.blast.perSeverity;
  if(sev>=ZB.blast.tear){const s=this.zRand(u)<.5?'l':'r';if(this.zRand(u)<.5){zb.legs[s].broken=true;zb.legs[s].cap=0;}else{zb.arms[s].broken=true;zb.arms[s].cap=0;zb.arms[s].hand=false;}}
  this.zInjure(u,{region:'chest',part:'trunk',side:'l'},0,'blast',owner);
  if(!u.dead&&zb.legs.l.cap<ZB.buckle&&zb.legs.r.cap<ZB.buckle&&u.bal.mode==='up')this.zFall(u,null,'blast');
  return;
 }
 const hp     ={region:region||'chest',part:null,side:this.zRand(u)<.5?'l':'r'};
 /* (S.skullModel) a blow or a blade to the head from what knows neither the line nor the depth (the old exchange,
    melee.ts, when melee-contact.ts is off; a body put into the ground head first, blast-throw.ts): the head takes it
    as structures, along the line from whoever did it to the middle of its head, or onto the crown when nobody did
    (blast-throw.ts names a head-first landing). The figures it lacks, EST: a blow of severity 1 the 40 J that breaks the
    frontal bone (melee.ts: severity 1 'a serious wound'); a landing's energy at the head's own 4.5 kg of the 36 kg it was
    reckoned on (blast-throw.ts: 18 v2); a blade of severity 1 six centimetres in, at a point's 8 mm. */
 if(hp.region==='brain'&&(cause==='blade'||cause==='blunt')&&CS()){
  const F=this.zHeadFrame(u,FR,'blow');let d;
  if(o){const dx=F.o[0]-o.x,dy=F.o[1]-o.y,l=Math.hypot(dx,dy)||1;d=[dx/l,dy/l,0];}else d=[-F.u[0],-F.u[1],-F.u[2]];
  const at=[F.o[0]-d[0]*.3,F.o[1]-d[1]*.3,F.o[2]-d[2]*.3];
  const res     =cause==='blade'?{mech:'stab',depth:sev*.06,at,dir:d}:{mech:'blunt',En:energy>0&&!o?energy*4.5/36:sev*40,area:20,at,dir:d};
  const part=this.zHeadPart(u,at,d),pt=part?part.part:'brain';
  if(this.zHeadStrike(u,pt,res,owner)){
   if(cause==='blunt'&&!u.dead&&o){const dl=Math.hypot(u.x-o.x,u.y-o.y)||1,J=sev*30;this.bodyImpulse(u,'com',{x:(u.x-o.x)/dl*J,y:(u.y-o.y)/dl*J},pt);}
   return;
  }
  /* a blunt blow whose line meets the neck (zHeadStrike leaves it): the neck's column, by force, as melee-contact.ts
     takes one; never the brain's share below, which would end it or stun it outside the head */
  hp.region='chest';hp.part=pt;hp.side=part&&part.side==='r'?'r':'l';
 }
 if(!hp.part)hp.part=pickShare(this,u,ZB.shares[hp.region]||ZB.shares.chest);
 if(cause==='blade'){
  /* A blade into the head with force is through the orbit or the temple; otherwise it cuts what it reaches. */
  if(hp.region==='brain'&&sev>=.9){this.zKill(u,'blade to the brain','dropped',owner);return;}
  if(hp.region==='brain')hp.part='face';
  hp.noBone=true;                                  // it cuts; it does not break bone
  this.zInjure(u,hp,sev*900,'blade',owner);
 }else{
  /* A blow is a force; a forearm or a knee goes above about 2 kN, a skull that breaks without the brain under it
     going does nothing that matters. Its momentum is a push at the centre of mass (tens of N·s for a butt stroke). */
  const kN=sev*ZB.blow.kN;
  if(['humerus','forearm','hand','knee','tibia','femur','jaw'].includes(hp.part       )&&kN>=ZB.blow.limb)hp.forceBone=true;
  this.zInjure(u,hp,hp.forceBone?(ZB.bones[hp.part]?ZB.bones[hp.part].frac/ZB.boneShare+1:0):sev*300,'blunt',owner);
  if(hp.region==='brain'&&!u.dead)u.stunUntil=Math.max(u.stunUntil||0,this.time+ZB.concussion[0]+ZB.concussion[1]*clamp(sev,0,1));
  if(!u.dead&&o){const d=Math.hypot(u.x-o.x,u.y-o.y)||1,J=sev*30;this.bodyImpulse(u,'com',{x:(u.x-o.x)/d*J,y:(u.y-o.y)/d*J},hp.part);}
 }
};
/* Fire: tissue cooked over time. No shock; it walks while its legs hold, and then it does not. */
P.addBurn=function(u     ,region     ,severity     ,owner     ){
 if(!ZB.on||!u||!u.zombie||u.dead)return base.burn?base.burn.call(this,u,region,severity,owner):undefined;
 if(!(severity>0))return;
 const zb=this.zBody(u),k=severity*ZB.burnCap,before=this.zLegsBearing(u);
 zb.burn+=severity;
 for(const s of ['l','r']){zb.legs[s].cap=Math.max(0,zb.legs[s].cap-k*(region==='chest'?1:.6));zb.arms[s].cap=Math.max(0,zb.arms[s].cap-k);}
 if(zb.burn>1.5){zb.eyes.l=false;zb.eyes.r=false;}
 zb.trunk-=severity*ZB.burnTrunk;
 u.lastDamageSource={owner,kind:'burns'};
 if(zb.trunk<=-zb.reserve){this.zKill(u,'burnt','slumped',owner);return;}
 if(zb.trunk<=0&&!zb.collapsed){zb.collapsed=true;ZB.stats.collapses++;}
 project(this,u);
 if(u.bal.mode==='up'&&this.zLegsBearing(u)<Math.min(2,before)&&this.zLegsBearing(u)<2)this.zFall(u,null,'burnt');
};
/* The blast wind (blast-throw.js hands it here): a push at the centre of mass, its velocity times the body's mass,
   away from the burst. Above the tumbling speed it is off its feet and through the air (blast-throw.js throwBody),
   and down where it lands. The wave through the head stops it for a moment (not with the head as structures,
   S.skullModel: nothing knocks them senseless); nothing else of a man's reaction applies. */
P.zBlastBody=function(u     ,p     ,e     ){
 const zb=this.zBody(u),T=S.blastThrowModel||{ear:35,tumble:2.4};
 if(e.overpressure>T.ear*2.2&&!CS())u.stunUntil=Math.max(u.stunUntil||0,this.time+ZB.concussion[0]+(ZB.concussion[1]-ZB.concussion[0])*clamp(e.overpressure/((T.lung||210)*2),0,1));
 const v=e.velocity;if(!(v>.02))return;
 const bx=u.x-p.x,by=u.y-p.y,l=Math.hypot(bx,by)||1;
 if(v>=T.tumble){
  this.zFall(u,{x:bx/l,y:by/l},'blast');u.bal.travel=0;
  this.throwBody(u,p,e,false);
  return;
 }
 this.bodyImpulse(u,'com',{x:bx/l*v*zb.mass,y:by/l*v*zb.mass},'trunk');
};
/* The old flat blast (zombies.js damage): the same tearing. */
P.damage=function(u     ,n     ,owner     ){
 if(!ZB.on||!u||!u.zombie||u.dead)return base.damage.call(this,u,n,owner);
 return this.addWound(u,'chest',Math.max(0,n||0)/85,'blast',0,owner);
};

/* ---- moving: one speed table, the legs, the runner's D′ --------------------------------------------------------------- */
const ZCRAWL=.55;
P.movementFactor=function(u     ){
 const f=base.move.call(this,u);
 if(!ZB.on||!u||!u.zombie)return f;
 const t=typeOf(u);
 /* zombies.js's own factors, out: its type speed, its hit-point slip (a 0-100 projection read against a type's hit
    points) and its belly crawl. modes.js's under this switch is not applied (modes.js). */
 const theirs=(t.speed||1)*(u.hp<(t.hp||95)*.35?.8:1)*(u.zcrawl?ZCRAWL:1);
 const g=theirs>0?f/theirs:0;
 const b=u.bal;
 if(b&&MODE_GATES.has(b.mode))return 0;
 const zb=u.zb;
 if(t.prone)return g*(ZB.speed.crawler);
 if(b&&b.mode==='crawl'){
  const arms=this.zArmsWorking(u);
  return g*(arms>=2?ZB.crawl.two:arms===1?ZB.crawl.one:0)*(zb&&zb.collapsed?ZB.crawl.feeble:1);
 }
 let k=ZB.speed[u.zombie]??t.speed??1;
 if(zb){
  k*=this.legCap(u);
  if(zb.spent)k=Math.min(k,ZB.runner.cs/1.7);
  if(zb.skull&&zb.skull.cbl<SK.cblRun&&CS())k=Math.min(k,ZB.speed.walker);   // (S.skullModel) its cerebellum gone: no running
 }
 return g*k;
};
/* (S.skullModel) The cerebellum: the balance law (zResolveImpulse, above) reads the margins it keeps over its feet and the
   reach of the step it catches itself with at the moment it judges a push; for one with less of its cerebellum both are
   what is left of it (EST: in proportion; with none, any push it cannot stand square to takes it down). The law is not
   changed: it is asked with this body's own figures. */
const baseResolveSK=P.zResolveImpulse;
P.zResolveImpulse=function(u     ){
 const H=u&&u.zb&&u.zb.skull,k=H&&H.cbl<1&&CS()?Math.max(0,H.cbl):1;
 if(k>=1)return baseResolveSK.call(this,u);
 const m=ZB.margin,w=ZB.walkTol,r=ZB.stepReach;
 ZB.margin={fwd:m.fwd*k,back:m.back*k,side:m.side*k};ZB.walkTol=[w[0]*k,w[1]*k];ZB.stepReach=r*k;
 try{return baseResolveSK.call(this,u);}finally{ZB.margin=m;ZB.walkTol=w;ZB.stepReach=r;}
};

/* Lying, staggering, getting up: it does nothing else (both the siege's think and the town's read staggerUntil, which
   is set too; this holds when anything else calls the think). */
P.thinkUnit=function(u     ){
 if(ZB.on&&u&&u.zombie&&u.alive&&(u.bal&&MODE_GATES.has(u.bal.mode)||u.zb&&u.stunUntil>this.time)){u.path=[];return;}
 return base.think.call(this,u);
};

/* Blind: it sees nothing, and hunts by what it hears (with both visual poles lost, whatever its eyes: S.skullModel). */
P.sight=function(a     ){
 if(ZB.on&&a&&a.zombie&&a.zb&&(!a.zb.eyes.l&&!a.zb.eyes.r||a.zb.skull&&CS()&&this.zSees(a)<=0))return false;
 return base.sight.apply(this,arguments);
};

/* What a body hit does to one of them now, for whoever has to judge it: on the arithmetic of the parts about one body
   hit in ten stops one (the spine, the pelvis, a leg that breaks), and the trunk takes its reserve to collapse. Men weigh
   the head against the body with what they believe (zombies.js headShotBetter, on the 5.3 hit points u.zhp still
   projects); the lessons engine (beliefs.js, police-know.js) moves that belief toward this as they learn. */
ZB.bodyHitsToStop=10;
P.zBodyHitsToStop=function(target     ,energy     ){
 if(!target||!target.zombie)return null;
 const zb=target.zb||this.zBody(target);
 return Math.max(1,Math.min(ZB.bodyHitsToStop,Math.ceil(Math.max(0,zb.trunk)/(Math.max(1,energy)*.6))));
};

/* The 6.2 review — KNOCKED DOWN IN HAND TO HAND IS A FALL OF THE BODY (S.zKnockdownModel). melee.js puts a man knocked down
   to 'prone' with its own flag and its own getting up; on one of the infected that left the body standing (its balance
   'up', drawn standing) while the hit model and the time decision (fire-modes.js, which waited on it as one that was down)
   had it lying. One state, the body's: a blow that knocks one of them down is its fall, toward the push, and it lies and
   gets up (or crawls) by its own legs and arms like any other fall. Off, melee.js's flag as before. The time decision's
   "down" keeps reading the posture as well as the balance: the TASER's lock-out (above) is a body on the ground with its
   balance 'up', and the rounds meet it lying. S.zKnockdownModel.on is the switch (S.livingSwitches). */
const KD={on:true,stats:{falls:0}};
S.zKnockdownModel=KD;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('zKnockdownModel'))L.push('zKnockdownModel');}
const baseMeleeKD=P.meleeAttack;
if(baseMeleeKD)P.meleeAttack=function(a     ,d     ){
 const was=d&&d.posture;
 const r=baseMeleeKD.call(this,a,d);
 if(!KD.on||!ZB.on||!r||r.outcome!=='knocked down'||!d||!d.zombie||d.dead||!d.alive||!d.melee)return r;
 d.melee.down=false;d.posture=was;
 const b=d.bal||(d.bal={mode:'up'});
 if(b.mode==='up'||b.mode==='stagger'||b.mode==='rising'){
  const dx=d.x-a.x,dy=d.y-a.y,l=Math.hypot(dx,dy);
  this.zBody(d);this.zFall(d,l>1e-6?{x:dx/l,y:dy/l}:null,'knocked down');KD.stats.falls++;
 }
 return r;
};
/* The 6.2 review (S.infectedDrillsModel, ai-section.js): one of them put down is not a man killed in action under the name
   the enemy roll gave its body. The wound model's line is left out, and the put-down is said as the person it was when
   the town knows who that was (the register's, or one of ours who turned); otherwise not at all. */
const baseIncapPD=P.incapacitate;
P.incapacitate=function(u     ,dead     ,reason     ){
 if(!(u&&u.zombie&&!u.dead&&this.infectedDrillsAside&&this.infectedDrillsAside()))return baseIncapPD.call(this,u,dead,reason);
 const own=Object.prototype.hasOwnProperty.call(this,'log'),was=this.log;
 this.log=function(kind     ){if(typeof kind==='string'&&/^(KIA|WIA) \//.test(kind))return;return was.apply(this,arguments);};
 let r;try{r=baseIncapPD.call(this,u,dead,reason);}finally{if(own)this.log=was;else delete this.log;}
 if(u.dead&&this.log){
  let who=null;
  if(u.pid!=null&&this.town&&S.townName&&this.town.reg&&this.town.reg.persons&&!Array.isArray(this.town.reg.persons))try{who=S.townName(this.town,u.pid);}catch(e){who=null;}
  if(!who&&u.turnedFrom!=null){const m=this.unitById(u.turnedFrom);who=m&&!m.zombie?this.ensurePerson?.(m)?.name||null:null;}
  if(who){this.log('OUTBREAK',who+', one of them now, was put down.');if(S.infectedDrillsModel)S.infectedDrillsModel.stats.putDown++;}
 }
 return r;
};
/* For the readouts and the tests. */
P.zState=function(u     ){
 if(!u||!u.zombie)return null;
 if(u.dead)return'dead';
 const b=u.bal;if(!b)return'up';
 return b.mode;
};
})();
