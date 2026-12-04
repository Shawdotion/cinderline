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
  arms:{l:{cap:1,broken:false,hand:true},r:{cap:1,broken:false,hand:true}},
  jaw:false,eyes:{l:true,r:true},cord:null,pelvis:false,collapsed:false,burn:0,
  dprime:kind==='runner'?ZB.runner.dprime:null,lockUntil:0,pending:null,lastPart:null};
 if(!u.bal)u.bal={mode:'up',until:0,steps:0,fallDir:null,t0:0};
 if(kind==='runner')(this._zRunners||(this._zRunners=[])).push(u);
 return zb;
};
const bearing=(leg     )=>!leg.broken&&leg.cap>=ZB.buckle;
const armWorks=(arm     )=>!arm.broken&&arm.cap>.15;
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
   below makes a blind one see nothing until it does. */
P.zSees=function(u     ){if(!ZB.on||!u||!u.zb)return 1;const e=u.zb.eyes;return((e.l?1:0)+(e.r?1:0))/2;};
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
   file's body (the 5.3 rule): the whole box, every round in it. Null when nothing in the head stops it. */
P.headStopZone=function(posture     ,E     ){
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
 switch(part){
  case'brain':
   if(E>=ZB.skull){this.stats.zombieHeadKills=(this.stats.zombieHeadKills||0)+1;this.zKill(u,'head destroyed','dropped',credit);return;}
   u.stunUntil=Math.max(u.stunUntil||0,this.time+ZB.concussion[0]+(ZB.concussion[1]-ZB.concussion[0])*clamp(E/ZB.skull,0,1));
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
 const b=u.bal;
 if(b.mode==='down'||b.mode==='falling'||u.posture==='prone'&&b.mode!=='rising')return;   // nothing to knock over
 const dvx=pend.x/zb.mass,dvy=pend.y/zb.mass;
 const sx=dvx/zb.omega,sy=dvy/zb.omega,shift=Math.hypot(sx,sy);
 if(shift<1e-6)return;
 const {excess}=marginToward(this,u,sx,sy);
 b.ex=sx;b.ey=sy;                                  // where the push put the XcoM (the drawing's sway)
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
 b.mode='falling';b.why=why;b.t0=this.time;b.until=this.time+ZB.fallFor;b.fallDir=d;
 b.travel=speed*(speed>2.2?.75:.45)*ZB.fallFor;b.moved=0;b.legFailAt=null;
 u.posture='prone';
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
  }else if(b.mode==='falling'){
   const t=clamp((this.time-b.t0)/ZB.fallFor,0,1),eased=1-(1-t)*(1-t);
   const want=b.travel*eased,mv=want-b.moved;b.moved=want;
   if(mv>0){const nx=u.x+b.fallDir.x*mv,ny=u.y+b.fallDir.y*mv;if(!(this.zStandBlocked?this.zStandBlocked(u,nx,ny):this.blocked(nx,ny,.23))){u.x=nx;u.y=ny;}else b.travel=b.moved;}
   if(t>=1){b.mode='down';b.until=this.time+ZB.lieFor;b.landed=this.time;}
  }else if(b.mode==='down'){
   if(u.thrown)b.until=Math.max(b.until,this.time+ZB.lieFor);   // still in the air
   else if(this.time>=b.until&&b.until!==Infinity)this.zOnGround(u);
  }else if(b.mode==='rising'){
   if(this.time>=b.until){
    if(this.zLegsBearing(u)>=1){b.mode='up';b.until=0;u.zcrawl=false;u.posture='stand';u.staggerUntil=0;ZB.stats.rises++;}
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
 const E=Math.max(0,p.energy||0),stag=u.staggerUntil,was={zhp:u.zhp,hp:u.hp,zcrawl:u.zcrawl,zlegs:u.zlegs,posture:u.posture};
 const outer     =reached;reached={u,hit:false};
 p.energy=0;
 let took;
 try{base.hit.call(this,u,p);}finally{p.energy=E;took=reached.hit;reached=outer;}
 if(!took||u.dead)return;
 u.staggerUntil=stag;u.zcrawl=was.zcrawl;u.zlegs=was.zlegs;u.posture=was.posture;
 this.zBody(u);
 const hp=this.hitPart(u,p);
 u.lastHit={region:hp.region,part:hp.part,energy:Math.round(E),severity:+(E/1200).toFixed(2),time:this.time};
 if(u.lastImpulse&&u.lastImpulse.time===this.time)u.lastImpulse.energy=E*(ZB.deposit[hp.region]??.5);
 /* The push: the round's momentum, the share it gave up in the body (bodies.js), or most of it for a ball or a slug. */
 const speed=Math.hypot(p.vx||0,p.vy||0,p.vz||0);
 if(speed>0&&p.mass>0){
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
 hp.part=pickShare(this,u,ZB.shares[hp.region]||ZB.shares.chest);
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
   and down where it lands. The wave through the head stops it for a moment; nothing else of a man's reaction applies. */
P.zBlastBody=function(u     ,p     ,e     ){
 const zb=this.zBody(u),T=S.blastThrowModel||{ear:35,tumble:2.4};
 if(e.overpressure>T.ear*2.2)u.stunUntil=Math.max(u.stunUntil||0,this.time+ZB.concussion[0]+(ZB.concussion[1]-ZB.concussion[0])*clamp(e.overpressure/((T.lung||210)*2),0,1));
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
 }
 return g*k;
};

/* Lying, staggering, getting up: it does nothing else (both the siege's think and the town's read staggerUntil, which
   is set too; this holds when anything else calls the think). */
P.thinkUnit=function(u     ){
 if(ZB.on&&u&&u.zombie&&u.alive&&(u.bal&&MODE_GATES.has(u.bal.mode)||u.zb&&u.stunUntil>this.time)){u.path=[];return;}
 return base.think.call(this,u);
};

/* Blind: it sees nothing, and hunts by what it hears. */
P.sight=function(a     ){
 if(ZB.on&&a&&a.zombie&&a.zb&&!a.zb.eyes.l&&!a.zb.eyes.r)return false;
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
