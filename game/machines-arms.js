/* GENERATED from src/machines-arms.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Foundry 7.0.20 — its arms: the three guns the works makes for its frames, and what they do.

   WHAT WAS MISSING. The frames came into the field carrying men's rifles: the faction's kit named guns the game did not
   have, and factions.js fell back to the role's own. This file makes the works' three guns, and the four things they ask
   for that no gun in the game had asked for: a rate of fire above the battle's step rate, a projectile that is not a
   bullet, hands that are not a man's, and a gun on a turret.

   THE GUNS (S.weaponProfiles; design sheet 1 is the contract):
     P-9 "Lance"  a field plasma rifle. 9 kJ a bolt at 2,400 m/s, half of it gone every 150 m; 40 bolts a cell and six
                  cells carried; aimed singles, about two a second.
     M-6 "Saw"    a six-barrel rotary 7.62×51 at 3,000 rounds a minute off a 2,000-round drum, in one-second bursts of
                  fifty. No man holds one standing; 175 kg of frame takes its few hundred newtons and walks it.
     "Spike"      a 12.7×99 rifle, semi-automatic off a 10-round box, fired standing off the arm: 16.6 kJ, through
                  another frame's chest and the side of a light vehicle.
   The old S3 frames carry the arms they inherited from the treaty (design sheet 2): men's battle rifles, a belt-fed gun,
   a marksman's rifle. Each series keeps less of what was only there because men expected it.

   FIFTY ROUNDS A SECOND IN A BATTLE THAT STEPS THIRTY TIMES A SECOND. A gun's next round is due when its cooldown runs
   out, and the step fires one round each time it finds it out, then sets the cooldown to the gun's interval. Any gun
   faster than the step was quietly held to thirty rounds a second, and the time it was owed was thrown away. The rotary
   keeps its own clock: a round late by some part of a step is fired late, the next is due an interval after it, not
   after the step, and if that too fell inside the step it goes in the same step: one round, then two, then two, fifty
   in thirty steps (measured over whole bursts at 30 Hz: 49.5 a second; 30.0 without the clock). Rounds due in the
   same step leave together and fly that step as a pair, seventeen metres closer than they truly are; the count, the
   spread and the clock are right.

   THE BOLT. Every projectile a plasma gun launches is tagged `plasma` and stays a 'bullet' to the integrator, which
   carries it and slows it by its drag (the bolt's "mass" is only what makes ½mv² its energy). What differs is what it
   meets: a plate is met at a share of its rating (it burns through, it does not push: body-armour.js for men, machines.js
   for frames); flesh keeps nearly all of it (there is nothing solid to carry on out of a man, so it does not come out),
   and what it leaves is part wound and part burn, the wound seared at its edges so it bleeds half as much; it never
   ricochets; a vehicle's plate is melted, by energy, not pushed through by speed; timber and canvas may catch.

   ITS HANDS. A frame carries no sidearm: there is nothing a pistol does for it that its gun does not. With one arm left a
   frame keeps its gun in the other hand, and an actuator holds a rifle steadier than a man's one arm can (spread ×1.25,
   where injuries.js gives a man ×2.6), except the rotary, which needs both (×2.5). And it holds a gun like a rest in any
   posture: what makes a man's standing group wider than his prone one is his body's sway, and a frame does not sway.

   THE HOUND'S TURRET. A hound has no hands; its gun is on a stabilised turret (the rotary for a gunner, the lance for the
   rest, and the rotary for all of them in a year before the Lance). The turret traverses at its own rate, all round, whatever the hull is doing, and the stabiliser takes out the
   gait: a hound fires on the move, and walking does not open its group.

   Plasma rifles do not exist. The bolt is a fiction made to behave as the sheet says; where a figure could be reasoned
   from physics (what 9 kJ of heat melts, what rain takes off a bolt) it was, and is marked so; the rest is EST. A frame's
   dice are its own (living.js); nothing here draws on the battle's stream, and every wrapper hands on untouched anything
   that is not a frame, a frame's gun or a bolt, so every other battle is the battle it was. */
(function(root){
'use strict';
const Sim=root.CinderSim;if(!Sim)return;
const {Simulation:S,clamp}=Sim,P=S.prototype,W=S.weaponProfiles;
if(!W)return;
const DM=root.CinderDMath;

/* ---- the three guns ------------------------------------------------------------------------------------------------ */
/* `sound` is the nearest report gunaudio.js already makes; each gun's own is the page's (rounds.js, by weaponId). */
Object.assign(W,{
 /* Nine kilojoules at 2,400 m/s is a "mass" of 3.125 g. Half the energy gone in 150 m is a quadratic drag of
    ln 2 / 300 = 0.00231 a metre on the smooth curve (the energy falls as e^-2kx). The bolt sheds it by radiating and by
    working against the air, not by slowing as a lead slug does, but the integrator only needs the rate. That
    integrator (ballistics.js) takes the drag a step at a time from the speed at the start of the step, which for a
    rifle round is the curve to a fraction of a per cent and for a bolt covering 80 m a step is 6% short by 150 m
    (measured: 4,225 J where the curve has 4,500). 0.00213 is the figure that makes the stepped flight lose half by
    150 m, as the sheet says: 7,190 J at 50 m, 4,500 at 150, 2,290 at 300, measured in the battle's own flight. */
 p9lance:{name:'P-9 "Lance" field plasma rifle',caliber:'P-9 plasma cell',mass:.003125,drag:.00213,speed:2400,range:400,
  cyclic:null,magazine:40,reserve:240,reload:2.4,spread:.5,aim:.5,burst:1,pause:.5,move:1,sound:'m110_762',
  plasma:true,foundry:true,
  /* (Full) its shot is a FULL discharge down its own laser's channel (stroke.ts SK.arms.lance: 9 kJ from a 20 uF bank, a
     40 J laser that lays 400 m, a follow current): the bolt below is the old one, kept for stroke.ts's switch (off) */
  stroke:'lance',
  note:'Nine kilojoules a bolt that burns through plate, and loses half its power every 150 m.'},
 /* 50 rounds of 9.5 g at 850 m/s is about 400 N of steady push: the frame leans into it. Gas-free and driven, so a dud
    is thrown out by the drive and the next round fires (malfunctions.js below). No reserve: the drum is the load. */
 m6saw:{name:'M-6 "Saw" rotary gun',caliber:'7.62×51 mm',mass:.0095,drag:.00096,speed:850,range:800,
  cyclic:3000,magazine:2000,reserve:0,reload:9,spread:1.6,aim:.9,burst:50,pause:1.2,move:.9,sound:'m240b_762',
  rotary:true,barrels:6,foundry:true,
  note:'Six barrels, 3,000 rounds a minute, one-second bursts of fifty off a 2,000-round drum.'},
 /* The M2's cartridge (weapons.js m2hb), from a shorter barrel: 889 m/s gives the sheet's 16.6 kJ. Its penetration is
    the M2's figure, so a light vehicle's side goes the same way under it. */
 spike127:{name:'"Spike" 12.7 mm rifle',caliber:'12.7×99 mm',mass:.042,drag:.00058,speed:889,range:1500,
  cyclic:null,magazine:10,reserve:60,reload:3.2,spread:.3,aim:1.4,burst:1,pause:1,move:.95,sound:'m2hb_127',
  penetration:.022,foundry:true,
  note:'Semi-automatic 12.7 mm, fired standing off the arm: through a frame\'s chest, and a light vehicle.'}
});
/* A rotary's six barrels share the heat a round puts into a barrel, and its drive clears a dud; a bolt has no cartridge to
   feed or extract and no powder to foul it. Mean rounds between stoppages (malfunctions.js; EST). */
if(S.mishapModel&&S.mishapModel.mrbs)Object.assign(S.mishapModel.mrbs,{p9lance:20000,m6saw:30000,spike127:3000});
const LANCE_E=.5*W.p9lance.mass*W.p9lance.speed*W.p9lance.speed;   // a bolt at the muzzle, J

/* ---- the model ----------------------------------------------------------------------------------------------------- */
const ARMS     ={
 on:true,
 inherit:true,                    // frames carry men's arms: by the year (machines.js), else the S3s the treaty's (sheet 2)
 /* What an S3 frame of each role carries without a year (and any frame against another Foundry): men's arms, the
    full-power 7.62 pattern a 190 kg frame carries easily. */
 inherited:{RIFLE:'g3',SCOUT:'g3',MEDIC:'g3',ENGINEER:'g3',SUPPLY:'g3',MG:'m240b',BREACHER:'shotgun',MARKSMAN:'m110',
  SNIPER:'m110',AT:'launcher',GRENADIER:'gl40'},
 hound:{MG:'m6saw',other:'p9lance'},
 rest:.55,                        // a frame's hold in any posture: laySolution's prone factor (sim.js)
 posture:{prone:.55,crouch:.75,stand:1},   // laySolution's own factors, which the rest replaces
 oneArm:{gun:1.25,rotary:2.5,man:2.6},     // spread with one working arm; `man` is injuries.js's, which this replaces
 rotary:{on:true,maxPerStep:4},   // off: the rotary is held to the step's rate, as every gun was (the before)
 turret:{slew:2.1,on:.05}         // rad/s the hound's turret traverses (about 120°/s, EST); rad off at which it fires
};
S.foundryArmsModel=ARMS;
const PL={
 on:true,
 vsPlate:.45,                     // a plate's rating against a bolt (sheet 1; machines.js MB.plasma is the frames' own)
 keep:.9,                         // share of a bolt's energy a man's body keeps (a bullet keeps .24-.72: wounds.js)
 heat:.25,                        // ...of which this share is a burn rather than the wound
 burnMax:1,                       // burn severity at most from one bolt (fire.js's scale: a full fire is .3 a second)
 cauterise:.5,                    // the wound's bleeding, seared at its edges
 /* What a bolt melts of a vehicle's plate: steel takes about 7.9 kJ a cubic centimetre to heat to melting and melt
    (0.5 J/g·K over 1,500 K, 270 J/g latent, 7.85 g/cm³), so on a spot a square centimetre across 9 kJ goes about 11 mm
    deep. J per metre of depth. A bullet's penetration falls with its speed; a bolt's with the energy it has left. */
 melt:7.9e5,
 ignite:{k:.1}                    // ignition strength of a full-energy bolt on timber or canvas (fire.js's scale, EST)
 /* Rain and smoke: a bolt vaporises the water in its path, and the sum is 0.5 g of rain a cubic metre through a sheath
    of about 7 cm², 2.6 kJ a gram: 1 J a metre, 150 J over 150 m, under 2% of a bolt; a downpour about four times that,
    smoke less. Too small to carry the cost of a sum on every bolt every step, so left out. */
};
S.plasmaModel=PL;
/* The share of a round's energy wounds.js deposits in each region (and ballistics.js takes off it on the way out). */
const HUMAN_SHARE     ={brain:.72,chest:.6,abdomen:.55,arms:.24,legs:.3};

/* ---- counts, for fbattle and the after-action ------------------------------------------------------------------------ */
P.armsStats=function(){
 const St=this.mechStats?this.mechStats():(this._armsStats??={});
 return St.arms??={bolts:0,boltHits:{man:0,plate:0,frame:0,wall:0,vehicle:0},burns:0,cauterised:0,ignited:0,
  rotaryRounds:0,rotaryBursts:0,rotaryMaxStep:0,oneArmShots:0,turretOnMove:0,turretWaits:0,stripped:0};
};
/* A bolt struck something: `what` is 'man', 'plate', 'frame', 'wall' or 'vehicle', `o` what it struck. An empty event for
   the page (machines-fx.js: the flash, the scorch). Nothing here. */
P.plasmaStruck=function(p     ,what     ,o     ){};

/* ---- who is a frame ---------------------------------------------------------------------------------------------------- */
/* Before issueKit has marked him (the sidearm is handed out first), a frame is a man of the works' side. */
function frameSide(sim     ,u     ){
 if(!u||u.vehicle||u.zombie||u.civilian||u.team==null)return false;
 if(u.mech)return true;
 const K=sim.factionKeys;
 if(!K||(K[0]!=='machines'&&K[1]!=='machines')||!sim.kitFactionOf)return false;
 return sim.kitFactionOf(u).key==='machines';
}
const hound=(u     )=>!!(u&&u.mech&&u.form==='hound');
function wrap(a     ){while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;}

/* ---- which gun --------------------------------------------------------------------------------------------------------- */
/* A hound has the one gun its turret was built round. An S3 has the treaty's arms first, unless it has picked something
   up (kit.js), which is then its gun. Lists are kept with what they were made from: this is asked a few hundred times a
   step (factions.js). */
const HOUND_MG=[ARMS.hound.MG],HOUND_GUN=[ARMS.hound.other],INH=new WeakMap();
/* A hound's turret was built round the rotary for a gunner and the Lance for the rest; in a year before the Lance
   (machines-era.js, plasma not yet fielded: year one, where a hound is only there because somebody set one by hand)
   every turret carries the rotary, the gun the works had. */
function houndGuns(sim     ,u     ){
 if(u.weapon==='MG')return HOUND_MG;
 let E=null;
 if(typeof S.foundryEra==='function'){try{E=S.foundryEra(sim);}catch(err){E=null;}}
 return E&&E.plasma===false?HOUND_MG:HOUND_GUN;
}
const baseOptions=P.weaponOptions;
P.weaponOptions=function(u     ){
 if(!u||!u.mech||ARMS.on!==true||u.vehicle||u.mountShooter)return baseOptions.call(this,u);
 if(u.form==='hound')return houndGuns(this,u);
 const list=baseOptions.call(this,u);
 if(!ARMS.inherit||(u.kit&&u.kit.gun))return list;
 /* Which frames carry men's arms, and whose: the battle's year where there is one (machines.js mechMenGun: its share
    of frames with the works' own guns, the rest with the other side's pattern for their work); else the S3s, the
    treaty's. */
 const want=this.mechMenGun?this.mechMenGun(u):u.series===3?ARMS.inherited[u.weapon]:null;
 if(!want||!W[want]||list[0]===want)return list;
 let m=INH.get(list);if(!m)INH.set(list,m=new Map());
 let out=m.get(want);if(!out)m.set(want,out=[want].concat(list.filter((x     )=>x!==want)));
 return out;
};
/* A hound cannot pick a gun up off the ground, or take the magazines off a body: it has nothing to do it with. */
const baseSeek=P.kitSeekGun;
if(baseSeek)P.kitSeekGun=function(u     ,why     ){if(hound(u))return false;return baseSeek.call(this,u,why);};
const baseStrip=P.kitStripStart;
if(baseStrip)P.kitStripStart=function(u     ,body     ){if(hound(u))return 0;return baseStrip.call(this,u,body);};

/* ---- no sidearm, and the load by the gun ------------------------------------------------------------------------------- */
const baseSidearm=P.sidearmIssue;
if(baseSidearm)P.sidearmIssue=function(u     ){
 if(ARMS.on===true&&frameSide(this,u))return false;
 return baseSidearm.call(this,u);
};
/* The works' guns go out with what the sheet says is carried for them (a role's basic load is for men's magazines): six
   cells, six boxes, and for the rotary the drum and nothing else. Men's arms on an S3 keep the role's load. */
function frameLoad(sim     ,u     ){
 const w=W[u.weaponId];
 if(!w||!w.foundry||!u.magazines)return;
 const size=w.magazine,n=Math.round((w.reserve||0)/size);
 u.magazines=Array.from({length:n},()=>({rounds:size,size}));
 u.rounds=size;
 if(sim.syncReserve)sim.syncReserve(u);
}
const baseAmmo=P.initAmmunition;
if(baseAmmo)P.initAmmunition=function(u     ){
 const fresh=!!(u&&!u.magazines);
 baseAmmo.call(this,u);
 if(fresh&&u.mech&&ARMS.on===true)frameLoad(this,u);
};
/* After all the issuing: kit (factions.js, machines.js) marks the frames after the sidearm and the pouches were handed
   out, so each is put right here, once. */
function frameKit(sim     ,u     ){
 if(!u||!u.mech||u.vehicle)return;
 /* (The trial) a frame its place has armed with no gun at all (the duel yard's bare hands: u.noFirearm) keeps none: given
    its rifle back here, the yard's frame backed off from the man to use it and never boxed */
 if(u.noFirearm)return;
 if(u.sidearm){u.sidearm=false;sim.armsStats().stripped++;}
 /* Its first gun, now that the list knows what it is (ensureWeapon keeps any gun still on the list). A new gun is loaded
    by its own issue (initAmmunition above). */
 const opts=sim.weaponOptions(u);
 const swapped=!!(opts&&opts.length&&u.weaponId!==opts[0]&&sim.equipWeapon&&sim.equipWeapon(u,opts[0]));
 if(!swapped)frameLoad(sim,u);
 if(u.form==='hound'&&u.turretAngle==null)u.turretAngle=u.angle||0;
}
/* Its setup runs inside the seal (machines-setup.js): a layer over the setup, not a wrapper after it. */
S.machineSetupLayer((baseSetup     )=>function(           ...args       ){
 const r=baseSetup.apply(this,args);
 if(this._hasMechs&&ARMS.on===true)for(const u of this.units)if(u.mech)frameKit(this,u);
 return r;
});
const baseSpawn=P.newInfantry;
if(baseSpawn)P.newInfantry=function(...args       ){
 const u=baseSpawn.apply(this,args);
 if(u&&u.mech&&ARMS.on===true)frameKit(this,u);
 return u;
};

/* ---- how it holds the gun ------------------------------------------------------------------------------------------------ */
const baseSpec=P.weaponSpec;
P.weaponSpec=function(u     ,need     ){
 const w=baseSpec.call(this,u,need);
 if(!u||!u.mech||ARMS.on!==true||!w||w.unarmed||u.vehicle||!S.specNeeds(need,'spread'))return w;
 let k=1;
 /* A rest in any posture: laySolution multiplies the posture's factor in after this, so this is the rest over it. */
 if(ARMS.rest)k*=ARMS.rest/(ARMS.posture[u.posture]||1);
 /* One arm: the gun stays in the other hand. injuries.js has already put a man's one-armed rifle into this spec. */
 const I=u.injury;
 if(I&&I.limbs&&u.form!=='hound'&&u.weapon!=='PISTOL'&&u.activeSlot!=='secondary'){
  const L=I.limbs,bad=(L.lArm>=.9?1:0)+(L.rArm>=.9?1:0);
  if(bad===1)k*=(w.rotary?ARMS.oneArm.rotary:ARMS.oneArm.gun)/ARMS.oneArm.man;
 }
 if(k!==1)w.spread=(w.spread||1)*k;   // this call's own spec (weapons.js)
 return w;
};
/* The turret's stabiliser takes the gait out of the gun: walking does not open a hound's group. */
const baseMoving=P.movingSpread;
if(baseMoving)P.movingSpread=function(u     ){if(hound(u)&&ARMS.on===true)return 0;return baseMoving.call(this,u);};
/* The turret turns, not the hull: whether the gun is on is the turret's business (below), not the trunk's (senses.js). */
const baseGate=P.shotGate;
if(baseGate)P.shotGate=function(u     ,target     ){if(hound(u)&&ARMS.on===true)return true;return baseGate.call(this,u,target);};

/* ---- firing -------------------------------------------------------------------------------------------------------------- */
/* The step's length, for the rotary's clock and the turret's traverse (the page and fbattle both step at 30 Hz). */
if(S.onStepStart)S.onStepStart('foundryArms',function(           dt     ){if(this._hasMechs)this._armsDt=dt;});
/* The turret traverses to the bearing at its rate for the time since it was last asked, at most a step: the gun is on
   once it is within a small arc of it. */
function turretOn(sim     ,u     ,target     ){
 const b=DM.atan2(target.y-u.y,target.x-u.x),step=sim._armsDt||1/30,now=sim.time;
 if(u.turretAngle==null)u.turretAngle=u.angle||0;
 const el=clamp(now-(u._turretAt??now),0,step);u._turretAt=now;
 const off=wrap(b-u.turretAngle),can=ARMS.turret.slew*el;
 if(Math.abs(off)<=can){u.turretAngle=b;return true;}
 u.turretAngle=wrap(u.turretAngle+(off>0?can:-can));
 return Math.abs(off)-can<=ARMS.turret.on;
}
/* The rotary on its own clock (the header). `due` is the cooldown the step found, at or under nought: how long ago the
   next round fell due. A burst that went on last step is running; anything else is a new pull, and its clock starts now. */
function rotaryShoot(sim     ,u     ,target     ){
 const A=sim.armsStats(),w=W[u.weaponId],gap=60/w.cyclic,step=sim._armsDt||1/30;
 const running=u.burstRemaining>0&&sim.time-(u._sawAt??-1)<=step*1.5;
 let due=running?Math.max(-step,Math.min(0,u.cooldown||0)):0;
 let n=0;const n0=sim.stats.shots;
 baseShoot.call(sim,u,target);
 if(sim.stats.shots===n0)return;
 n++;if(!running)A.rotaryBursts++;
 while(ARMS.rotary.on&&u.burstRemaining>0&&n<ARMS.rotary.maxPerStep){
  u.cooldown=due+gap;                          // the next round is due a gap after this one, not after the step
  if(u.cooldown>0||u.rounds<=0||!u.alive)break;
  due=u.cooldown;
  const before=sim.stats.shots;
  baseShoot.call(sim,u,target);
  if(sim.stats.shots===before)break;
  n++;
 }
 u._sawAt=sim.time;
 A.rotaryRounds+=n;if(n>A.rotaryMaxStep)A.rotaryMaxStep=n;
 /* Six barrels share the heat malfunctions.js put into one barrel for each round. (barrels.ts shares it itself.) */
 const M=S.mishapModel;
 if(M&&M.barrel&&u.barrelHeat>0&&!(S.barrelModel&&S.barrelModel.on))u.barrelHeat=Math.max(0,u.barrelHeat-n*M.barrel.perRound*(1-1/(w.barrels||1)));
}
const baseShoot=P.shoot;
P.shoot=function(u     ,target     ){
 if(!this._hasMechs||ARMS.on!==true||!u||!target||u.vehicle)return baseShoot.call(this,u,target);
 const w=W[u.weaponId];
 if(!u.mech&&!(w&&w.plasma))return baseShoot.call(this,u,target);
 const A=this.armsStats(),n0=this.projectiles.length,s0=this.stats.shots;
 const H=hound(u);
 let hull=0,rake=false;
 if(H){
  if(!turretOn(this,u,target)){A.turretWaits++;u.intent='Turret traversing onto its target';return;}
  /* The rule that holds a walking man's fire (weapons.js) is about a body that sways as it walks; the turret's gun does
     not. A rake is the one case that rule already lets through, so the turret fires as a rake does. */
  hull=u.angle;rake=u.rakeFiring;u.rakeFiring=true;
 }
 try{
  if(w&&w.rotary&&u.mech)rotaryShoot(this,u,target);
  else baseShoot.call(this,u,target);
 }finally{
  /* The gun was laid along the turret (sim.js lays a man's body round with his shot, even one held back for a friend in
     the line); the hull keeps its heading. */
  if(H){u.rakeFiring=rake;u.angle=hull;}
 }
 const fired=this.stats.shots-s0;
 if(!fired)return;
 if(H){
  u.turretAngle=DM.atan2(target.y-u.y,target.x-u.x);
  if(u.path&&u.path.length)A.turretOnMove+=fired;
 }
 if(u.mech&&!H&&this.mechArms&&this.mechArms(u)===1)A.oneArmShots+=fired;
 if(w&&w.plasma){
  /* Every bolt this pull put in the air: no ricochet (it splashes on what it does not go through), and its own tag. */
  for(let i=n0;i<this.projectiles.length;i++){const p=this.projectiles[i];if(p.owner!==u.id||p.plasma)continue;p.plasma=true;p.bounces=1;A.bolts++;}
 }
};
/* A bolt leaves no case: the cell is the load, and nothing is extracted or thrown out of the gun (rounds.js: nothing
   rings on the ground). casings.js throws one for every round fired that is not a shotgun's, a launcher's or a
   revolver's; for a plasma gun, none. Only a plasma gun's spec is turned away, so every other gun's brass, and the
   casings' own dice, are as they were. */
const baseEject=P.ejectCase;
if(baseEject)P.ejectCase=function(u     ,spec     ){
 if(spec&&spec.plasma&&PL.on===true)return null;
 return baseEject.call(this,u,spec);
};

/* ---- a bolt on a man ------------------------------------------------------------------------------------------------------- */
/* Through his plate or with none (body-armour.js meets it at PL.vsPlate), the wound model takes it as it takes a round;
   addWound below makes the wound what a bolt leaves. Then it stops in him. A frame is machines.js's. */
const baseHit=P.applyProjectileHit;
P.applyProjectileHit=function(u     ,p     ){
 if(!p||!p.plasma||PL.on!==true||!u)return baseHit.call(this,u,p);
 if(u.dead||u.vehicle||p.stoppedBy||p.training||u.drillTarget)return baseHit.call(this,u,p);
 const A=this.armsStats();
 if(u.mech){A.boltHits.frame++;this.plasmaStruck(p,'frame',u);return baseHit.call(this,u,p);}
 const was=this._plasmaHit;
 this._plasmaHit={u,done:false};
 try{baseHit.call(this,u,p);}finally{this._plasmaHit=was;}
 if(p.stoppedBy){A.boltHits.plate++;this.plasmaStruck(p,'plate',u);return;}
 A.boltHits.man++;this.plasmaStruck(p,'man',u);
 /* Nothing comes out the far side: ballistics.js takes the rest off and drops it. */
 p.energy=1e-6;p.vx*=1e-4;p.vy*=1e-4;p.vz*=1e-4;p.life=0;
};
/* The wound a bolt leaves. wounds.js made it from the round's share for the region and passed the energy it saw: a bolt
   leaves PL.keep of that energy, PL.heat of it as a burn (fire.js addBurn) and the rest as the wound, and the wound's
   bleeding is seared to half. Only the one wound the bolt made, on the man it struck. */
const baseWound=P.addWound;
P.addWound=function(u     ,region     ,severity     ,cause     ,energy     ,owner     ){
 const X=this._plasmaHit;
 if(!X||X.u!==u||X.done||cause!=='projectile')return baseWound.call(this,u,region,severity,cause,energy,owner);
 X.done=true;
 const J=Math.max(0,energy||0)*PL.keep,share=HUMAN_SHARE[region];
 const sev=share?clamp(J*(1-PL.heat)/900,0,2):severity;
 const n=u.wounds?u.wounds.length:0;
 baseWound.call(this,u,region,sev,cause,energy,owner);
 const A=this.armsStats(),w=u.wounds&&u.wounds.length>n?u.wounds[u.wounds.length-1]:null;
 if(w&&w.bleed>0){
  w.bleed*=PL.cauterise;w.cauterised=true;A.cauterised++;
  if(this.refreshBleeding)this.refreshBleeding(u);
  else if(u.vitals)u.vitals.bleed=Math.max(0,u.vitals.bleed-w.bleed);
 }
 const burn=Math.min(PL.burnMax,J*PL.heat/900);
 if(burn>0&&!u.dead&&this.addBurn){this.addBurn(u,share?region:'chest',burn,owner);A.burns++;}
};

/* ---- a bolt on anything else ------------------------------------------------------------------------------------------------ */
/* A vehicle's plate is melted (PL.melt), by the energy the bolt has left. */
const basePen=P.vehiclePenetration;
if(basePen)P.vehiclePenetration=function(p     ){
 if(!p||!p.plasma||PL.on!==true)return basePen.call(this,p);
 return Math.max(0,p.energy||0)/PL.melt;
};
const baseImpact=P.vehicleImpact;
if(baseImpact)P.vehicleImpact=function(v     ,p     ,hit     ){
 const r=baseImpact.call(this,v,p,hit);
 if(p&&p.plasma&&PL.on===true){this.armsStats().boltHits.vehicle++;this.plasmaStruck(p,'vehicle',v);}
 return r;
};
/* A wall is not a plate: nothing in it is made to break up a projectile, and what stops a bolt in it is the mass it has
   to burn and blow its way through, so it meets the material's full resistance (ballistics.js). Timber and canvas may
   catch where it strikes: fire.js's own roll, on its own scale, thrown with dice of the bolt's own so the battle's stream
   is not touched (the fire, once alight, is fire.js's). */
const baseSurface=P.recordSurfaceImpact;
if(baseSurface)P.recordSurfaceImpact=function(o     ,p     ,h     ){
 baseSurface.call(this,o,p,h);
 if(!p||!p.plasma||PL.on!==true)return;
 this.armsStats().boltHits.wall++;
 this.plasmaStruck(p,'wall',o);
 const m=o&&o.material;
 if(!this.ignite||!(m==='wood'||m==='frame'||m==='veneer'||m==='canvas')||o.burning||o.hp<=0)return;
 const s=PL.ignite.k*clamp((p.energy||0)/LANCE_E,0,1);
 if(!(s>0))return;
 const n=this._plasmaDraws=(this._plasmaDraws||0)+1,seed=S.livingDice((this.diceSeed>>>0)^0x706c736d,typeof p.owner==='number'?p.owner:0,n);
 const was=this._dice;this._dice={s:(seed*4294967296)>>>0};
 try{if(this.ignite(p.x,p.y,s,'a plasma bolt',o))this.armsStats().ignited++;}finally{this._dice=was;}
};
})(typeof globalThis!=='undefined'?globalThis:this);
