/* GENERATED from src/mounts.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Secondary armament 1.0 — coaxial and pintle-mounted machine guns.

   A vehicle had exactly one gun. That is wrong for every armoured vehicle built since about
   1918 and it showed in the worst possible way: the tank's 120 mm is a four-second loading
   cycle firing a bursting shell worth 2.6 blast scale, so a tank confronted by five riflemen
   at thirty metres either wasted main-gun ammunition on them one round at a time or, because
   the gunner prefers armour, ignored them entirely while they walked an anti-tank team around
   its flank. The answer that real crews use is a machine gun on the same mount.

   A mount is a SHOOTER, not a vehicle and not a soldier: a small object carrying a weapon, a
   magazine, a cooldown and a target, positioned wherever on the host its gun actually sits. It
   goes through the same `shoot` as everything else, so it gets the same ballistics, the same
   suppression, the same wound model and the same audio for free. Nothing in this file models
   damage; a mount is destroyed when the thing carrying it is.

   Two kinds, and the difference between them is the whole point:

     COAXIAL  — bolted beside the main gun, inside the turret, laid by the same gunner. It
                cannot be shot at, it traverses with the turret, and it cannot engage anything
                the turret is not pointing at.
     PINTLE   — on a ring or a cupola, in the open, worked by a man standing up out of a hatch.
                It traverses independently and far faster, so it covers the angles the turret
                cannot. The man working it is ABOVE the armour, and this file tells the damage
                model where he is standing. */
(function(){
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const setup=P.setup,step=P.step,options=P.weaponOptions;

const MOUNT={
 /* A coaxial gun is laid by the turret, so it is on target when the turret is and useless when
    it is not. A pintle gun is a man with his hands on the grips: he comes round in about a
    second and a half. */
 coaxTolerance:.055,          // radians the turret may be off before the coax will not fire
 pintleTraverse:2.6,          // rad/s — a standing gunner swings a ring mount quickly
 pintleTolerance:.09,
 /* What a mount will shoot at. Both of these are for soft targets: a 7.62 mm coax does nothing
    to a carrier's flank and firing it at one only gives away the vehicle's position. */
 softOnly:true,
 maxRange:1100,
 /* A gunner standing in a hatch is the most exposed man on the battlefield. He is hit through
    ordinary ballistics — the damage model is told his station is above the armour — and when
    he goes down the gun stops until somebody else gets up there. */
 replaceGunner:22,
 /* Suppression drops a man off a ring mount long before it kills him. */
 duckAt:.55,
 duckFor:4.5,
 /* Seconds between one hatch gunner's looks round the field, the rate every man looks (sim.js gives a man a
    think every .35 to .5 s). He re-read the whole field every step — thirty times a second — and in a battle of
    three hundred men with armour out that was a sixth of all the work, for a man who sees what he sees at the
    same rates either way: what a look adds is the time since the last one (weapons.js `perceive`). */
 look:[.35,.5]
};
S.mountModel=MOUNT;

/* ---- construction ---------------------------------------------------------------------------

   A mount is built from the host's class. `mounts:[{kind,gun,station,...}]` on a vehicle class
   is the whole specification; nothing else in the codebase needs to know mounts exist. */
/* What this vehicle's mounts are, which is normally its class's list. It is a method rather
   than a direct read of the class so that a single vehicle can differ from its class — a ring
   mount with a different gun on it — without the class table, which every vehicle in the game
   shares, being mutated. See vehicle-loadout.js. */
P.vehicleMountSpec=function(v     ){return this.vehicleClass(v).mounts;};

P.ensureMounts=function(v     ){
 if(!v||!v.vehicle||v.editorRemoved)return v?.mounts||[];
 const spec=this.vehicleMountSpec(v);
 if(!spec||!spec.length){v.mounts=[];return v.mounts;}
 if(v.mounts&&v.mounts.length===spec.length)return v.mounts;
 v.mounts=spec.map((m     ,i     )=>{
  const mount={
   id:v.id+':mount:'+i,
   mount:true,host:v.id,kind:m.kind||'coax',
   station:m.station||(m.kind==='pintle'?'Commander':'Gunner'),
   label:m.label||(m.kind==='pintle'?'Pintle gun':'Coaxial gun'),
   mountGun:m.gun,
   /* Where the gun is, relative to the hull, so a pintle on the roof is drawn and fired from
      the roof rather than from the centre of the vehicle. */
   offset:{x:m.x||0,y:m.y||0},muzzleZ:m.z??(m.kind==='pintle'?2.5:2.1),
   /* (Aboard 7.37.13) a gun on a fixed post comes round only as far as its gunner's arms reach: its arc, rad from the
      hull's nose (right +), or none for a ring or a skate mount that he turns with */
   arc:m.arc||null,seat:!!m.seat,
   exposed:m.kind==='pintle',
   // Everything below is shooter state, shaped exactly like a unit's.
   x:v.x,y:v.y,z:0,team:v.team,alive:true,vehicle:false,mountShooter:true,
   /* A mount is not damageable — it dies with the thing carrying it — but it is a SHOOTER, and
      the core firing solution reads a shooter's condition into its spread: `(100-u.hp)*.00025`.
      Without an `hp` that term was `100-undefined`, the spread came out NaN, the firing angle
      came out NaN and the round was launched with a velocity of NaN, which the integrator then
      discarded. Eleven per cent of every coaxial and pintle burst in the game disappeared at
      the muzzle, and because the gun still made its noise and still spent the round there was
      nothing to see. A mount is undamaged for as long as it exists, so it is 100. */
   hp:100,maxHp:100,
   weapon:'MG',path:[],seen:[],spotted:{},posture:'stand',
   suppression:0,fatigue:0,morale:1,rounds:0,cooldown:1+i*.4,
   angle:v.angle||0,bearing:v.turretAngle??v.angle??0,
   roe:'free',intent:'',kills:0,shotAt:-99,downUntil:0
  };
  this.ensureWeapon?.(mount);
  return mount;
 });
 return v.mounts;
};

/* The gun a mount carries. Without this the weapon layer would hand it a carbine. */
P.weaponOptions=function(u     ){
 if(u&&u.mountShooter&&u.mountGun)return[u.mountGun];
 return options.call(this,u);
};

/* ---- who is working it ----------------------------------------------------------------------

   A coax is laid by the gunner who is already laying the main gun, so it works whenever he
   does. A pintle needs a man out of a hatch, and if that man is hit somebody else has to climb
   up — which takes about twenty seconds and leaves the gun silent while it happens. */
P.mountCrewed=function(v     ,mount     ){
 if(!mount)return false;
 if(this.time<(mount.downUntil||0))return false;
 const crew=this.stationCrew?.(v,mount.station);
 if(crew&&this.crewAble&&!this.crewAble(crew)){
  /* The man on the gun is down. Somebody else gets up there, and the clock starts the moment
     we notice rather than the moment he was hit. */
  if(!mount.replacingFrom){mount.replacingFrom=this.time;mount.intent=mount.label+': gunner hit';}
  if(this.time-mount.replacingFrom<MOUNT.replaceGunner)return false;
  const spare=(v.crew||[]).find((c     )=>this.crewAble(c));
  if(!spare)return false;
 }
 mount.replacingFrom=null;
 return true;
};

/* ---- laying it -------------------------------------------------------------------------------

   A coaxial gun points where the turret points. A pintle gun points where the gunner points it,
   and that is the reason it exists: it covers the ninety degrees the turret has not reached
   yet, which is exactly where an anti-tank team tries to be. */
/* How far a coax's line, the turret's, lies off a target: the bearing from the turret's pivot to it against the turret's
   bearing (rad). It was read as `v.turretOff`, the turret's error against what the MAIN gun wants, which says nothing about
   the coax's own target: with the turret settled that came to nought, so the coax fired at a man beside or behind the
   tank, the round leaving the mantlet sideways or backwards (gunlay.ts sends it straight at the target from the muzzle). */
const coaxOff=function(v     ,t     ){
 const b=CinderDMath.atan2(t.y-v.y,t.x-v.x),a=v.turretAngle??v.angle??0;
 return Math.abs(CinderDMath.atan2(CinderDMath.sin(b-a),CinderDMath.cos(b-a)));
};
S.coaxOff=coaxOff;
P.layMount=function(v     ,mount     ,target     ,dt     ){
 if(mount.kind==='coax'){
  mount.bearing=v.turretAngle??v.angle??0;
  mount.off=target?coaxOff(v,target):Infinity;
  /* (Open sky 7.364) it lies in the main gun's cradle: at a man up in the air or on something, the turret's bearing is
     not enough, the gun must be able to rise to him (gunlay.ts gunBearsOn). Asked for a man up there only; one on the
     ground is fired at as before. */
  if(target&&target.perchZ>0&&this.gunBearsOn&&!this.gunBearsOn(v,target))return false;
  return mount.off<=MOUNT.coaxTolerance;
 }
 const want=target?CinderDMath.atan2(target.y-mount.y,target.x-mount.x):mount.bearing;
 /* (Aboard 7.37.13) on a fixed post he brings it round within his arc and no further (the gun cannot swing through the
    cab behind him); an arc short of a half turn, so the short way between two bearings in it stays in it */
 let to=want;
 if(mount.arc){const h=v.angle||0,rel=CinderDMath.atan2(CinderDMath.sin(want-h),CinderDMath.cos(want-h));to=h+clamp(rel,mount.arc[0],mount.arc[1]);
  const now=CinderDMath.atan2(CinderDMath.sin(mount.bearing-h),CinderDMath.cos(mount.bearing-h));mount.bearing=h+clamp(now,mount.arc[0],mount.arc[1]);}
 const delta=CinderDMath.atan2(CinderDMath.sin(to-mount.bearing),CinderDMath.cos(to-mount.bearing));
 const rate=MOUNT.pintleTraverse*dt;
 if(Math.abs(delta)<=rate)mount.bearing=to; else mount.bearing+=Math.sign(delta)*rate;
 mount.off=Math.abs(CinderDMath.atan2(CinderDMath.sin(want-mount.bearing),CinderDMath.cos(want-mount.bearing)));
 /* (Muzzles 7.30) A wheeled carrier's gunner's ring is its turret (gunlay.ts): where he points the gun, the ring and the
    barrel drawn on it point, and the round leaves the end of that barrel. */
 const GL=S.gunLayModel;
 if(GL&&GL.on&&GL.ring&&GL.ring(this.vehicleClass(v),mount)){v.turretAngle=mount.bearing;v.turretOff=mount.off;}
 return mount.off<=MOUNT.pintleTolerance;
};

/* What a mount shoots at. Soft targets only, nearest first, and never something the main gun is
   already killing — a coax firing at the tank the 120 mm is about to hit is wasted ammunition
   and a wasted burst of noise. */
P.mountTarget=function(v     ,mount     ){
 const seen=mount.seen||[];
 if(!seen.length)return null;
 let best=null,score=-Infinity;
 for(const id of seen){
  const t=this.entity(id);
  if(!t||!t.alive)continue;
  if(MOUNT.softOnly&&t.vehicle)continue;                  // a machine gun does nothing to armour
  /* A coax bears only where the turret is laid, so it looks for nothing else; and the soft target the turret is laid on
     is the very one it is for (the gunner kills men with the coax, not the 120 mm), so it is not passed over. */
  if(mount.kind==='coax'){if(coaxOff(v,t)>MOUNT.coaxTolerance)continue;}
  else if(v.gunTarget!=null&&id===v.gunTarget&&!t.vehicle)continue;
  const d=dist(mount,t);
  if(d>MOUNT.maxRange)continue;
  /* (Aboard 7.37.13) a post gun's gunner looks for what is inside his arc */
  if(mount.arc){const h=v.angle||0,b=CinderDMath.atan2(t.y-mount.y,t.x-mount.x),rel=CinderDMath.atan2(CinderDMath.sin(b-h),CinderDMath.cos(b-h));
   if(rel<mount.arc[0]||rel>mount.arc[1])continue;}
  /* Prefer what the main gun cannot help with: something close, and something the turret is
     pointed away from. That is the division of labour a two-weapon vehicle exists for. */
  const bearing=CinderDMath.atan2(t.y-v.y,t.x-v.x);
  const offTurret=Math.abs(CinderDMath.atan2(CinderDMath.sin(bearing-(v.turretAngle??v.angle??0)),
   CinderDMath.cos(bearing-(v.turretAngle??v.angle??0))));
  const s=-d+(mount.kind==='pintle'?offTurret*40:0)+(t.posture==='prone'?-30:0);
  if(s>score){score=s;best=t;}
 }
 return best;
};

/* ---- the step ---------------------------------------------------------------------------------

   Mounts run after the host has moved and traversed, so a coax is laid on the bearing the
   turret actually reached this frame rather than the one it had last frame. */
P.stepMounts=function(dt     ){
 /* A gunner is a man: what he does draws on dice of his own (sim.js). */
 const was=this._dice;
 for(const v of this.vehicles||[]){
  if(v.editorRemoved)continue;
  const mounts=this.ensureMounts(v);
  if(!mounts.length)continue;
  const dead=v.hp<=0||!v.alive;
  for(const mount of mounts){
   if(this.diceOf)this._dice=this.diceOf(mount);
   const c=CinderDMath.cos(v.angle||0),s=CinderDMath.sin(v.angle||0);
   mount.x=v.x+mount.offset.x*c-mount.offset.y*s;
   mount.y=v.y+mount.offset.x*s+mount.offset.y*c;
   mount.z=v.z||0;
   mount.team=v.team;
   mount.angle=v.angle||0;
   if(dead){mount.alive=false;mount.intent=mount.label+': vehicle out of action';continue;}
   mount.alive=true;
   mount.cooldown=Math.max(0,(mount.cooldown||0)-dt);

   if(!this.mountCrewed(v,mount)){
    mount.intent=mount.intent||mount.label+': unmanned';
    mount.seen=[];
    continue;
   }
   /* A man standing in a hatch with rounds going past him gets down. He is not hit, he is
      sensible, and the gun is silent while he is. */
   if(mount.exposed&&mount.suppression>MOUNT.duckAt){
    mount.downUntil=this.time+MOUNT.duckFor;
    mount.intent=mount.label+': gunner down in the hatch';
    continue;
   }
   /* A coax sees what the vehicle sees, because it is the same crew looking through the same
      sight. A pintle gunner has his head out and sees a little more.

      The host's own perception is refreshed here when nothing else has done it recently. Only
      one mode drives vehicle perception on its own, so without this a coaxial gun worked in
      generated operations and was blind everywhere else — which is the kind of defect that
      looks like a balance problem rather than a missing call. */
   if(this.time-(v.lastPerception??-99)>1)this.perceive?.(v);
   if(mount.exposed&&this.time>=(mount.lookAt??0)){
    this.perceive?.(mount);
    mount.lookAt=this.time+MOUNT.look[0]+this.random()*(MOUNT.look[1]-MOUNT.look[0]);
   }
   else mount.seen=(v.seen||[]).slice();

   const target=this.mountTarget(v,mount);
   if(!target){
    mount.intent=mount.label+(mount.exposed?': watching his arc':': laid on the turret');
    continue;
   }
   const laid=this.layMount(v,mount,target,dt);
   if(!laid){
    mount.intent=mount.label+(mount.kind==='coax'?': turret still coming round':': traversing');
    continue;
   }
   if(mount.cooldown>0)continue;
   const before=this.stats.shots,fired=this.projectiles.length;
   this.shoot(mount,target);
   /* The round leaves a muzzle that is inside the vehicle's own collision box, so it has to
      ignore the vehicle it is bolted to. It did not: every round from a ring or coaxial gun
      struck its own hull first — a machine-gun round through a Mule's four millimetres and into
      its own passengers, a grenade detonating on the vehicle that fired it. */
   for(let i=fired;i<this.projectiles.length;i++){
    const p=this.projectiles[i];
    if(p.owner===mount.id&&p.ignored)p.ignored.add(v.id);
   }
   if(this.stats.shots>before){
    mount.shotAt=this.time;
    mount.intent=mount.label+': engaging';
    v.mountFiredAt=this.time;
   }
  }
 }
 this._dice=was;
};

/* ---- firing from inside your own vehicle ---------------------------------------------------

   A coaxial gun sits at the mantlet, which is well inside the hull's own collision box, and two
   separate obstruction checks in this codebase cast a ray from the shooter to the target with
   nothing ignored. Both of them hit the tank the gun is bolted to and reported the muzzle
   obstructed, so the coax aimed perfectly and never fired a round.

   The rule is general and it is correct for everything, not just mounts: a ray that STARTS
   INSIDE a solid is not blocked by that solid. You cannot be behind cover you are inside. */
const ray=P.ray;
P.ray=function(a     ,b     ,ignore=null,solid=false){
 const hit=ray.call(this,a,b,ignore,solid);   // (Glass) what flies (solid) meets a pane; a line of sight does not (battlefield.ts ray)
 if(!hit||hit.o===ignore)return hit;
 const o=hit.o;
 /* (As it stands 7.97) inside the hull as it stands, turned with its heading (battlefield.js S.inHullXY) */
 if(o&&o.vehicle&&(S.inHullXY?S.inHullXY(o,a.x,a.y):Math.abs(a.x-o.x)<=o.w/2&&Math.abs(a.y-o.y)<=o.d/2))
  return ray.call(this,a,b,o,solid);
 return hit;
};

/* Suppression and fire want to find a mount's shooter by id the way they find anybody else. */
const entity=P.entity;
P.entity=function(id     ){
 const found=entity.call(this,id);
 if(found)return found;
 if(typeof id==='string'&&id.includes(':mount:'))
  for(const v of this.vehicles||[])
   for(const m of v.mounts||[])if(m.id===id)return m;
 return found;
};

/* ---- a readout --------------------------------------------------------------------------------

   The armour panel shows every system a vehicle has; it should show the guns too, because "the
   coax is out" is a thing a crew says and a thing a player should be able to see. */
P.mountStatus=function(v     ){
 return (this.ensureMounts(v)||[]).map((m     )=>({
  id:m.id,label:m.label,kind:m.kind,station:m.station,exposed:m.exposed,
  gun:this.ensureWeapon?.(m)?.name||m.mountGun,
  rounds:m.rounds,reserve:m.reserveRounds,
  manned:this.mountCrewed(v,m),
  firing:this.time-m.shotAt<2,
  intent:m.intent
 }));
};

P.setup=function(){
 setup.call(this);
 for(const v of this.vehicles||[])this.ensureMounts(v);
};

P.step=function(dt     ){
 if(this.result)return;
 step.call(this,dt);
 this.stepMounts(dt);
};
})();
