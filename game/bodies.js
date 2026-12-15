/* GENERATED from src/bodies.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Bodies 1.0 — what happens to a man between being hit and lying still.

   Until now there was nothing between those two states. `incapacitate` set `alive=false` and
   the renderer drew a short grey line on the ground, in the same frame, wherever he happened to
   be standing. A man at a dead run stopped dead and became a line. That is the single least
   convincing thing left in the presentation and it is also, quietly, wrong about the physics.

   THE ARITHMETIC, BECAUSE IT IS THE WHOLE POINT.

   A bullet does not knock a man over. It cannot: the momentum is not there. Momentum is
   conserved, so whatever the round does to him it could also do to the man who fired it, and
   rifles do not throw their firers backwards.

     5.56 mm ball     4.0 g at 900 m/s  =   3.6 kg·m/s
     7.62 mm ball     9.5 g at 830 m/s  =   7.9 kg·m/s
     12.7 mm ball    42.0 g at 890 m/s  =  37.4 kg·m/s
     a man running    84 kg at 3.0 m/s  = 252.0 kg·m/s

   And not even all of that arrives. A round that goes through takes most of its momentum out
   the far side; what the body keeps is the part the round gave up inside it. Against an 84 kg
   man in fighting order, a .50 through the head — the most violent single small-arms event in
   this simulation — transfers about 18 kg·m/s and changes his velocity by about a fifth of a
   metre per second. Over the eight-tenths of a second he takes to reach the ground that is
   seventeen centimetres of extra travel. His own run, if he was running, is worth two metres.

   So the round does not throw him. What it does is decide, instantly, WHICH MUSCLES STOP
   WORKING, and it is gravity and his own momentum that do the rest. That is the model here,
   and it is why the same round produces four completely different falls:

     DROPPED    The central nervous system is cut: brain, or the cord. Every muscle lets go at
                once. There is no bracing, no step, no reaching out. He goes down exactly the
                way anything goes down when nothing holds it up — straight to the ground,
                folding at whatever was already bent, and he keeps whatever he was carrying.
                This is the only fall a person cannot imitate and the only one that looks
                genuinely wrong to watch.
     CRUMPLED   The legs go — a femur, a pelvis, a knee — and the top half of him is entirely
                awake. He falls toward the broken side and he puts his hands out, because
                everybody does, and he ends up on his front or his side rather than flat.
     FOLDED     Chest or abdomen. He is still conscious for a few seconds and he knows exactly
                what has happened. He does not fall so much as go down: knees first, a hand on
                the ground, curled toward the wound.
     PITCHED    He was running. His own momentum is seventy times the round's and it takes him
                two more strides' worth of ground, face first, with none of it under control.

   A man who is already prone or kneeling has almost nowhere to fall to, which is a real reason
   to be prone and shows up here as a body that is barely displaced.

   Everything below is presentation-grade physics: a direction, a duration and a distance, in
   metres and seconds, computed from things the simulation already knows. None of it claims to
   be a wound-ballistics prediction and none of it changes how badly anybody is hurt. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const baseIncap=P.incapacitate,baseHit=P.applyProjectileHit,baseWound=P.addWound,baseStep=P.step;

const BODY     ={
 mass:84,                    // kg: a man and what he is carrying
 /* The fraction of a round's ENERGY deposited in each region, which is the table the wound
    model already uses. Momentum is not energy: if a round leaves with fraction (1-f) of its
    energy it leaves with sqrt(1-f) of its speed, so the share of momentum it gave up is
    1 - sqrt(1-f). That conversion is the only reason this table is repeated here. */
 deposit:{brain:.72,chest:.6,abdomen:.55,arms:.24,legs:.3},
 /* How long the fall takes, in seconds, from the hit to the body being still. A collapse from
    standing is most of a second; from a knee it is much less. These are the times a falling
    body of that height takes, rounded to something the eye reads. */
 duration:{dropped:[.62,.85],crumpled:[.75,1.15],folded:[1.1,1.9],pitched:[.85,1.3],slumped:[.4,.7]},
 /* How far his own movement carries him, as a multiple of the speed he was making. A dropped
    man keeps almost none of it — he goes down under himself. A pitched man keeps most of it. */
 carry:{dropped:.22,crumpled:.45,folded:.3,pitched:.75,slumped:.1},
 /* Landing. Which way up he finishes, given how he went down. Weights, not certainties. */
 settle:{
  dropped :{face:.3,back:.26,side:.44},
  crumpled:{face:.46,back:.1,side:.44},
  folded  :{face:.3,back:.14,side:.56},
  pitched :{face:.72,back:.04,side:.24},
  slumped :{face:.34,back:.22,side:.44}
 },
 /* Energy deposited in the head above which the injury is externally obvious rather than a
    small dark mark. A 12.7 mm round at .72 of 16.6 kJ is 12 kJ and is; 7.62 at .72 of 3.3 kJ
    is 2.4 kJ and is not. This is a threshold on presentation, not on lethality: everything
    above and below it is equally dead. */
 disruption:6000,
 /* A hit that does not put a man down still moves him. This is the whole-body velocity change
    from the arithmetic above, applied for as long as he is recovering his balance, and it is
    centimetres. It is here because the ALTERNATIVE — no reaction at all — reads as the round
    having missed. */
 flinch:[.28,.55],           // seconds of recovering the stance
 /* Blood in the air. A small, brief spray at the moment of a substantial hit and again when
    the body reaches the ground. Both are cosmetic and both are deliberately slight: see
    UPDATE-BLOOD-RESTRAINT.md, which this does not reverse. */
 spray:{severity:.3,count:[2,6],speed:[1.2,3.4],life:[.22,.5]},
 landing:{severity:.45,chance:.35}
};
S.bodyModel=BODY;

/* Presentation and pose randomness, on its own stream. A body's final orientation is not worth
   a draw from the combat sequence — deciding a man lands on his face must not change where the
   next round goes — but it does have to be the same on every replay of the same seed. */
P.bodyRandom=function(){
 this._bodySeed??=((this.operationSeed||this.seed||1)^0x1b873593)>>>0;
 this._bodySeed=(Math.imul(this._bodySeed,1664525)+1013904223)>>>0;
 return this._bodySeed/4294967296;
};
/* ...and the marks on the ground have a stream of their own again, the blood's (it was casualty-fx.js's; that file
   keeps it for the tests that load it alone). How a man lands is not only drawing: which way up he settles decides
   whether a man who is out keeps his airway (injuries.js), so a number taken from the pose stream for a mark that only
   the page makes — the spatter where a body settles, a drop that lands, the spray of a man landing in his own blood,
   none of which exist without casualty-fx.js — moved every later man's landing in the page and not in the tests, and
   a man could choke in one and not the other (Engine 6.0). Those three take from here.
   casualty-fx.js holds the same stream again for the tests that load it without this file: the two are changed
   together or not at all (test-engine-60-parity.cjs draws from both and fails on the first number that differs). */
P.bloodRandom=function(){this._bloodSeed??=(this.operationSeed||this.seed||1)^0x5bd1e995;this._bloodSeed=(Math.imul(this._bloodSeed,1664525)+1013904223)>>>0;return this._bloodSeed/4294967296;};
/* ...and the infected's falls have a stream of their own again (Living 1, zbody.js): a body that was always popped to
   the ground without a draw now falls, and how it lies must not move a single man's landing, which decides his airway
   (injuries.js). zBodyRandom is that stream; poseRandom picks the stream by who is falling. */
P.zBodyRandom=function(){
 this._zBodySeed??=((this.operationSeed||this.seed||1)^0x6c8e9cf5)>>>0;
 this._zBodySeed=(Math.imul(this._zBodySeed,1664525)+1013904223)>>>0;
 return this._zBodySeed/4294967296;
};
P.poseRandom=function(u     ){return u&&u.zombie?this.zBodyRandom():this.bodyRandom();};
const pick=(sim     ,[a,b]     )=>a+sim.bodyRandom()*(b-a);
function weighted(sim     ,table     ,rnd     ){
 let total=0;for(const k in table)total+=table[k];
 let r=(rnd?rnd():sim.bodyRandom())*total;
 for(const k in table){r-=table[k];if(r<=0)return k;}
 return Object.keys(table)[0];
}

/* ---- what the round actually delivered ------------------------------------------------------

   Recorded at the moment of the hit, while the projectile still exists, because by the time
   anybody is deciding how he falls the round is two hundred metres away or gone. */
P.applyProjectileHit=function(u     ,p     ){
 const region=this.hitRegion(u,p);
 const speed=Math.hypot(p.vx||0,p.vy||0,p.vz||0);
 if(speed>0&&p.mass>0){
  const share=1-Math.sqrt(1-clamp(BODY.deposit[region]||.4,0,.99));
  const impulse=p.mass*speed*share;            // kg·m/s actually given up inside him
  u.lastImpulse={
   x:(p.vx||0)/speed,y:(p.vy||0)/speed,z:(p.vz||0)/speed,
   impulse,
   dv:impulse/BODY.mass,                       // metres per second, and it is a small number
   energy:(p.energy||0)*(BODY.deposit[region]||.4),
   region,time:this.time
  };
 }
 return baseHit.call(this,u,p);
};

/* A wound with no projectile behind it — a fragment, a blast, a bayonet — still has a severity
   and a region, and both of those decide how he goes down. */
P.addWound=function(u     ,region     ,severity     ,cause     ,energy     ,owner     ){
 const before=u.alive;
 baseWound.call(this,u,region,severity,cause,energy,owner);
 if(u.zombie||!u.vitals)return;
 if(!u.lastImpulse||this.time-u.lastImpulse.time>.05)
  u.lastImpulse={x:CinderDMath.cos(u.angle||0),y:CinderDMath.sin(u.angle||0),z:0,
   impulse:0,dv:0,energy:energy||0,region,time:this.time};
 /* Still on his feet. He is knocked off his stance rather than off the ground: a lean, a step
    he did not intend, and a second or so of not being able to shoot — which the wound model
    already owns as `reactionUntil`. This only adds where he actually ends up. */
 if(before&&u.alive&&severity>.05)this.flinch(u,region,severity);
 if(severity>=BODY.spray.severity)this.bloodSpray(u,region,severity);
};

/* ---- knocked about while still standing ---------------------------------------------------- */
P.flinch=function(u     ,region     ,severity     ){
 const imp=u.lastImpulse;
 const dv=imp?imp.dv:0;
 /* The middle of the band, not a draw from the pose stream: how long he is off balance decides
    how far he stumbles, and where he stumbles to is world state — the same leak the fall's
    duration had, and closed the same way. */
 const seconds=(BODY.flinch[0]+BODY.flinch[1])/2*(1+severity*.6);
 u.flinchUntil=this.time+seconds;
 /* The displacement is the velocity change times the time he spends off balance, and it is
    honestly tiny — a few centimetres for a rifle round. What is NOT tiny is the stumble: a man
    hit in the leg takes a step he did not choose, and that step is his own weight moving, not
    the bullet's. */
 const stumble=region==='legs'?.35+severity*.5:region==='arms'?.05:.12+severity*.25;
 const push=dv*seconds+stumble;
 const dir=imp&&(imp.x||imp.y)?imp:{x:CinderDMath.cos(u.angle||0),y:CinderDMath.sin(u.angle||0)};
 const nx=u.x+dir.x*push,ny=u.y+dir.y*push;
 /* (From life 7.336) a wound that comes with its blow (woundWith: a fist, a blade, a bite, a thing that struck him, the ground
    he was thrown onto) has given its push where it happened, to his balance (men-balance.ts: a sway, a stagger or a
    fall, along the blow). It is not given again here, where there is no blow to go by and he was moved 12 to 14 cm at
    once along his own facing: for a man facing the one who struck him, toward the fist. */
 const pushed=!!(this._woundCtx&&S.menBalanceModel&&S.menBalanceModel.on&&this.manImpulse);
 if(!pushed&&!this.blocked(nx,ny,.23)){u.x=nx;u.y=ny;}
 u.flinchLean={x:dir.x,y:dir.y,amount:clamp(severity*.8+dv,0,1)};
};

/* ---- going down ------------------------------------------------------------------------------ */

P.incapacitate=function(u     ,dead     ,reason     ){
 const standing=u.alive&&!u.incapacitated;
 baseIncap.call(this,u,dead,reason);
 /* The infected were given no fall: popped to the ground in one frame (hits notes §3). With their bodies on
    (zbody.js) they fall as anything falls, on their own stream. */
 if(u.zombie&&!(S.zbodyModel&&S.zbodyModel.on))return;
 /* A man under a canopy is not falling to the ground in the sense this file means: he is
    already descending, at 5.5 m/s, and paratroopers.js owns what happens to him. He gets his
    collapse when he arrives. */
 if(standing&&!u.inAir)this.startCollapse(u,dead,reason);
};

/* The fall itself: one record, decided once, integrated by `stepBodies`. */
P.startCollapse=function(u     ,dead     ,reason     ){
 const imp=u.lastImpulse&&this.time-u.lastImpulse.time<1.5?u.lastImpulse:null;
 const region=imp?imp.region:(u.lastHit?.region||'chest');
 const posture=u.wasPosture||u.posture||'stand';
 /* How fast he was travelling when it happened. MEASURED, from where he was a frame ago, not
    inferred from his orders: the wound model empties a man's route before it decides whether
    he is still standing, so by the time anybody asks, every casualty in the game looks like a
    man who was standing still. That is why the first version of this file produced no forward
    travel at all. */
 const speed=u.groundSpeed||0;

 /* Which fall. The central nervous system first, because it overrides everything else: a man
    whose brain has been hit does not stagger, does not put his hands out and does not choose
    anything. Then the legs, then everything else, and a man who was already low has nowhere
    much to go. */
 let mode;
 const zm=u.zombie&&u.zb?u.zb.deathMode:null;
 /* One of the infected does not curl round a wound or put a hand out: it drops (the brain, the cord), crumples (the
    legs, the pelvis), pitches (it was running), or slumps (torn apart, or already low). */
 if(u.zombie)mode=zm||(posture==='prone'?'slumped':region==='legs'?'crumpled':speed>2.2?'pitched':'dropped');
 else if(region==='brain'&&dead)mode='dropped';
 else if(/blood/i.test(reason||'')||u.incapacitated&&!dead&&region!=='legs'&&speed<.4)mode='folded';
 else if(posture==='prone')mode='slumped';
 else if(region==='legs')mode='crumpled';
 else if(speed>2.2)mode='pitched';
 else if(posture==='crouch')mode='slumped';
 else mode=dead?'dropped':'folded';

 /* WHICH WAY HE TRAVELS while going down, which is a momentum question and is therefore his
    own movement, with the round's tiny contribution behind it. */
 const push=imp&&(imp.x||imp.y)?CinderDMath.atan2(imp.y,imp.x):(u.angle||0);
 /* HOW LONG THE FALL TAKES IS PHYSICS, NOT POSE, and it was being drawn from the presentation
    stream along with everything else about the way he lands.

    That is a leak straight through the wall this stream exists to build. The duration decides
    how far he travels going down AND where he is at every instant while he does it; where he
    ends up decides who can reach him; who can reach him decides which of his section goes to
    him instead of firing. So one extra draw from the pose stream — a stream whose entire
    purpose is that deciding a man lands on his face must not change where the next round
    goes — moved rounds downrange. A body is not only a picture: where it is, is world state,
    and a casualty is a man somebody has to get to.

    So the fall takes the middle of its band. Everything about the POSE is still drawn and
    still varies — which way he lies, which side he is on, where each limb finishes, how far
    he is curled — and none of it touches his position. */
 const band=BODY.duration[mode];
 const duration=(band[0]+band[1])/2;
 const own=speed*BODY.carry[mode]*duration;
 const fromRound=(imp?imp.dv:0)*duration;
 const travel=own+fromRound;

 /* WHICH WAY HE ENDS UP LYING, which is a different question and was being answered with the
    same number — the direction the round was going. That is wrong for the reason this whole
    file exists: the round's momentum is a seventieth of the man's and cannot decide which way
    he falls. It also LOOKED wrong, because everybody shot from the same firing line lay
    pointing the same way, like a row of compass needles.

    What actually decides it is where his weight was at that instant: which foot he had
    forward, whether he was leaning into a wall, which way he was turning. The simulation does
    not track any of that, and it is not predictable from what it does track — so it is drawn,
    widely, with only a slight bias in the direction the round was going. A man who was
    RUNNING is the exception: he goes down along his run, because that part is momentum and
    momentum is the thing the arithmetic says dominates. */
 const rnd=()=>this.poseRandom(u);
 const lie=speed>1.2
  ? (u.angle||0)+(rnd()-.5)*.9
  : push+(rnd()-.5)*4.7;

 const body={
  mode,dead:!!dead,region,
  born:this.time,duration,
  dir:speed>.2?{x:CinderDMath.cos(u.angle||0),y:CinderDMath.sin(u.angle||0)}
     :{x:CinderDMath.cos(push),y:CinderDMath.sin(push)},
  lie,
  travel,
  fromRound,
  /* The posture he was in when it happened, which is where the fall STARTS FROM. Without it
     the renderer began every collapse at standing height, so a man hit while lying down rose
     to his feet and then fell over — and since nearly half of all casualties in this
     simulation are hit while prone, that was most of what "no death animation" meant. */
  startPosture:posture,
  /* Which way up he finishes and which way the body points. */
  settle:weighted(this,BODY.settle[mode],rnd),
  facing:u.angle||0,
  twist:(rnd()-.5)*1.1,
  side:rnd()<.5?-1:1,
  /* No two bodies lie the same way. One limb at a time, because a man on the ground is not
     symmetrical and the symmetric version read as a dart rather than as a person: the legs
     are not together, the arms are not matched, and the head is over to one side. */
  limbs:{
   armFwd:[rnd(),rnd()],
   armOut:[rnd(),rnd()],
   legTrail:[rnd(),rnd()],
   legOut:[rnd(),rnd()],
   knee:[rnd(),rnd()],
   head:(rnd()-.5)*.9,
   curl:rnd()
  },
  /* A dropped man is limp; everybody else has put something out to stop himself. The infected brace nothing. */
  braced:!u.zombie&&mode!=='dropped'&&mode!=='slumped',
  /* Visible disruption, and only where the energy genuinely warrants it. */
  disrupted:!!(imp&&imp.energy>=BODY.disruption&&(region==='brain'||region==='chest')),
  from:{x:u.x,y:u.y},
  fall:0,settled:false
 };
 u.body=body;
 u.posture='prone';
 if(u.isRow)(this._zFalling||(this._zFalling=new Set())).add(u);
 if(body.disrupted)this.bloodSpray(u,region,1.1,body.dir);
 return body;
};

/* Integrating a fall is one line of arithmetic and a bounds check. The body decelerates as it
   goes down, because the ground is taking his weight progressively rather than all at once. */
P.stepBodies=function(dt     ){
 if(dt<=0)return;
 this.stepDroplets(dt);
 for(const u of this.units)this.stepFall(u);
 /* Stage 2: the infected that are rows of the store (z-store.js) fall the same way, from their handles. */
 const ZF=this._zFalling;
 if(ZF&&ZF.size)for(const u of ZF){this.stepFall(u);if(!u.body||u.body.settled)ZF.delete(u);}
};
P.stepFall=function(u     ){
  const b=u.body;
  if(!b||b.settled||u.carried)return;
  /* (Flesh and bone) a man whose solid body is free is where it is (flesh-men.ts): nothing slides him along the
     ground, and he has landed when his body has. */
  if(u._solid===2){
   const r=this.fleshRec?this.fleshRec(u):null;
   if(r&&r.mode==='falling'){b.fall=Math.min(.95,(this.time-b.born)/b.duration);return;}
   b.travel=b.moved||0;if(this.time-b.born<b.duration)b.born=this.time-b.duration;
  }
  const t=clamp((this.time-b.born)/b.duration,0,1);
  /* Ease out: most of the travel happens in the first half of the fall, while he still has the
     speed he was carrying. */
  const eased=1-(1-t)*(1-t);
  const want=b.travel*eased;
  const moved=want-(b.moved||0);
  b.moved=want;
  b.fall=t;
  if(moved>0){
   const nx=u.x+b.dir.x*moved,ny=u.y+b.dir.y*moved;
   if(!this.blocked(nx,ny,.23)){u.x=nx;u.y=ny;}
   else b.travel=b.moved;                    // he has hit something and stops against it
  }
  if(t>=1){
   b.settled=true;
   b.fall=1;
   /* Landing. A small mark where he came to rest, and only sometimes — a man in winter
      clothing who has landed on his back leaves nothing at all to look at. */
   if(this.poseRandom(u)<BODY.landing.chance&&(u.wounds||[]).some((w     )=>w.groundFraction>0))
    this.bloodSpray(u,b.region,BODY.landing.severity,null,true);
   /* Where the energy genuinely warranted it there is something on the ground under the head
      as well as on him. One mark, at the head end, twice the size of an ordinary one and no
      more than that: the restraint is the same restraint as everywhere else, and the reason is
      that the moment this is overdone it stops reading as an injury. */
   if(b.disrupted&&this.addDecal){
    const lead=b.mode==='dropped'?.75:.55;
    this.addDecal(u.x+b.dir.x*lead,u.y+b.dir.y*lead,.055+(u.zombie?this.zBodyRandom():this.bloodRandom())*.035,'spatter');
   }
  }
};

/* Droplets are ballistic and they are stopped by the ground, which is the only thing they
   interact with. Integrated here rather than in the renderer so that a paused battle does not
   leave them hanging in the air and a headless test can still assert they land. */
P.stepDroplets=function(dt     ){
 for(const e of this.effects||[]){
  if(e.type!=='blood'||e.landed)continue;
  e.x+=e.vx*dt;e.y+=e.vy*dt;e.z+=e.vz*dt;
  e.vz-=9.81*dt;
  const ground=(this.heightAt?.(e.x,e.y)||0);
  if(e.z<=ground){
   e.z=ground;e.landed=true;e.life=Math.min(e.life,.06);
   /* A drop that lands leaves a mark about the size of a coin, and only some of them do. */
   if(this.addDecal&&this.bloodRandom()<.5)
    this.addDecal(e.x,e.y,clamp(e.r*1.6,.01,.05),'spatter');
  }
 }
};

/* ---- blood in the air -------------------------------------------------------------------------

   Droplets, not a fountain. They are an effect with a life of a quarter of a second and they
   leave a mark about the size of a coin. The restraint here is the same restraint as everywhere
   else in this program's presentation of blood, and the reason is the same: the moment it is
   overdone it stops reading as an injury and starts reading as a special effect. */
P.bloodSpray=function(u     ,region     ,severity     ,dir     ,landing     ){
 if(u.zombie||!this.effects)return;
 const n=Math.round(BODY.spray.count[0]+
  (BODY.spray.count[1]-BODY.spray.count[0])*clamp(severity,0,1.2));
 const height=landing?.08:u.posture==='prone'?.3:region==='brain'?1.6:region==='legs'?.5:1.1;
 const base=(this.heightAt?.(u.x,u.y)||0);
 /* A landing spray is made only when casualty-fx.js has said the wound bleeds onto the ground, so it takes the
    blood's stream; a hit's takes the pose stream, in the same order as it always has. */
 const rnd=landing?()=>this.bloodRandom():()=>this.bodyRandom(),span=([a,b]     )=>a+rnd()*(b-a);
 for(let i=0;i<n;i++){
  const a=dir?CinderDMath.atan2(dir.y,dir.x)+(rnd()-.5)*1.1:rnd()*Math.PI*2;
  const speed=span(BODY.spray.speed)*(landing?.45:1);
  this.effects.push({
   x:u.x,y:u.y,z:base+height,type:'blood',
   vx:CinderDMath.cos(a)*speed,vy:CinderDMath.sin(a)*speed,
   vz:landing?.6+rnd()*.9:(rnd()-.2)*2.2,
   life:span(BODY.spray.life),max:BODY.spray.life[1],
   r:.012+rnd()*.02
  });
 }
};

/* ---- readout --------------------------------------------------------------------------------- */

/* What the card and the debrief say about how a man went down. It is one sentence and it is the
   only place in the program that says what the physics decided. */
const SAYS     ={
 dropped:'Went down limp, all at once',
 crumpled:'Went down on the leg, hands out',
 folded:'Went down slowly, curled over it',
 pitched:'Was running and went down hard',
 slumped:'Was already low and went flat'
};
P.collapseNote=function(u     ){
 const b=u&&u.body;
 if(!b)return null;
 const metres=b.travel;
 return SAYS[b.mode]+(metres>.35?', carried '+metres.toFixed(1)+' m by his own momentum':'')+'.';
};

P.step=function(dt     ){
 if(this.result)return;
 /* The posture a man was in when he was hit, and the speed he was making, are both gone by
    the time anybody looks: `incapacitate` sets the posture to prone and the wound model clears
    the route. Both are kept here, one frame behind, which at 1/30 s is close enough for a
    decision taken at the instant of the hit. */
 for(const u of this.units){
  if(!u.alive||u.incapacitated)continue;
  u.wasPosture=u.posture;
  u._was={x:u.x,y:u.y};
 }
 baseStep.call(this,dt);
 if(dt>0)for(const u of this.units){
  if(!u._was)continue;
  u.groundSpeed=Math.hypot(u.x-u._was.x,u.y-u._was.y)/dt;
 }
 this.stepBodies(dt);
};
})();
