/* GENERATED from src/ballistics.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Continuous collision events, energy loss, and physical fragment trajectories. */
(function(){const {Simulation:S,segmentBox,dist,clamp}=CinderSim,P=S.prototype,blast=P.blast;
/* (As it stands 7.97) a hull boxed along its heading (battlefield.js S.boxYaw), met as it stands (hull-plan.ts) */
const TB=S.turnedHullModel||(S.turnedHullModel={on:true});
const HPL=S.hullPlanModel||(S.hullPlanModel={on:true});
/* Metal 7.0.12: what a round on a vehicle sounds like. Its sheet if it has 5 mm or less a side (a truck's or a car's body:
   gunaudio.js 'metal', a boom and a rattle), its plate if more ('armor', the low long ring of a round that did not get
   through). Sound only; with S.metalSoundModel off every vehicle is plate, as before. */
const MSM=S.metalSoundModel||(S.metalSoundModel={on:true,sheet:.005});
{const LS=S.livingSwitches||(S.livingSwitches=[]);if(!LS.includes('metalSoundModel'))LS.push('metalSoundModel');}
P.vehicleSkin=function(o     ){if(MSM.on!==true||!this.vehicleClass)return'armor';const A=this.vehicleClass(o).armor||{};return(A.side??1)<=MSM.sheet?'metal':'armor';};
const SUPPRESS={crack:6,crackStrength:.13,quiet:1.5};S.suppressionModel=SUPPRESS;
/* Stage 2 (Z1b's trace of our own rounds on our own men; UPDATE-LIVING-2-Z.md): A SHOULDER-FIRED WARHEAD ARMS AWAY FROM
   THE MUZZLE. A rocket burst on whatever it struck first, at any distance: in the relay and the nests (First Night, six
   battles of up to ten minutes) 7 of the 13 rockets our men fired burst 0.5-8.5 m from the man who fired them, on an
   infected nearer than his mark, a wall or the ground in front of him, and their fragments were a third of the hits of
   ours on our own men (the firer himself among them). The fuze of an infantry anti-armour rocket does not arm until it
   is clear of its firer, so that exactly this cannot happen: the M136 AT4's and the M72's warheads arm about 10 m from
   the muzzle (FM 3-23.25, Shoulder-Launched Munitions, 2006, as recalled). Inside that it is a dud: it strikes as the
   heavy, slow thing it is (the round's own energy, as a bullet's is dealt) and stops. Rockets of the men's AT weapon
   only, by their firer (a vehicle's shells and a drone's bombs keep their own fuzes). S.rocketArmModel.on is the switch
   (S.living2Switches): off, every rocket bursts where it strikes, as before. */
const ARM={on:true,dist:10,stats:{duds:0,dudHits:0}};S.rocketArmModel=ARM;
/* (Windage) Rounds fly through the battle's wind (air.ts wind: the gusting field near the ground, the profile above it),
   asked where each round is at the start of each step: a rifle round crosses 30 m of a step at 900 m/s, over which the
   field changes little. A battle with no wind, or a round with no drag, is as it was. Switched off, still air. */
const WIND=S.roundWindModel||(S.roundWindModel={on:true}),ZERO={x:0,y:0,z:0};
function windOn(sim     ,p     ){const A=globalThis.CinderAir;if(!A||!A.wind||!sim.wind||!(sim.wind.x||sim.wind.y))return ZERO;return A.wind(sim,p.x,p.y,p.z,sim.time,p._w&&p._w!==ZERO?p._w:{x:0,y:0,z:0});}

/* Seed 7.1 (materials.js): WHICH FACES TURN A ROUND. With the materials model on, a face turns a round that comes into
   it too slowly to open a crater: steel, stone, concrete and brick by their strength, sand by its inertia, wood barely,
   and a sheet that tears (canvas, a stud wall's board, a hedge) never. Harder faces turn steeper rounds and slow rounds
   skip more: a pistol round leaves a brick wall at an angle a rifle round bites into. It is asked before the round is
   priced for going through, since a round skipping off a wall does not bore along it. Off, the old rule: steel and
   concrete only, below a glancing 0.2 of the speed, and only when nothing went through. A round skips once at most. */
const MM=CinderMaterials.model;
function turnsRound(o     ,p     ,vn     ,speed     ){return MM.on&&p.bounces<1&&CinderMaterials.deflects(CinderMaterials.face(o),vn,speed);}
function ricochetsByName(o     ,p     ,component     ){return !MM.on&&component<.2&&p.bounces<1&&['steel','concrete'].includes(o.material);}
/* A measuring tool's count of what each strike came to (model.tally; null in play). */
function tally(o     ,outcome     ,vn     ,speed     ){if(MM.tally)MM.tally(o,outcome,vn,speed);}
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('rocketArmModel'))L.push('rocketArmModel');}
/* (listed in S.living2Switches by z-store.js, which loads after living.js makes that list) */
/* Has this rocket armed? Where it left the muzzle is noted the first time it is stepped (below), its firer when it strikes. */
function armed(sim     ,p     ){
 if(p._armAt===undefined){const o=ARM.on===true&&typeof p.owner==='number'?sim.unitById(p.owner):null;p._armAt=o&&!o.vehicle&&!o.mountShooter&&o.weapon==='AT'&&p._ax!==undefined?ARM.dist:0;}
 if(!p._armAt)return true;
 const dx=p.x-p._ax,dy=p.y-p._ay;
 if(dx*dx+dy*dy>=p._armAt*p._armAt)return true;
 ARM.stats.duds++;return false;
}
/* The men have moved since the step began: the men index (men-index.js) is made again before the first round asks it. */
P.updateProjectiles=function(dt     ){if(this.menIndexStale)this.menIndexStale();const incoming=this.projectiles;this.projectiles=[];for(const p of incoming){p.life-=dt;if(p.life<=0||p.energy<2)continue;if(!ORIGIN.has(p))ORIGIN.set(p,{x:p.x,y:p.y,z:p.z,t:this.time});p.px=p.x;p.py=p.y;p.pz=p.z;if(p.kind==='rocket'&&p._ax===undefined&&ARM.on===true){p._ax=p.x;p._ay=p.y;}p.bodyIgnored??=new Set();let remaining=dt,alive=true;if(p.drag&&WIND.on)p._w=windOn(this,p);
 for(let event=0;event<16&&remaining>1e-6&&alive;event++){const a={x:p.x,y:p.y,z:p.z},b={x:p.x+p.vx*remaining,y:p.y+p.vy*remaining,z:p.z+p.vz*remaining-4.905*remaining*remaining};let nearest=null;
 if(this.groundHit){const hit=this.groundHit(a,b);if(hit)nearest={...hit,ground:true};}
 if(!this.groundHit&&b.z<=0){const time=(p.vz+Math.sqrt(p.vz*p.vz+19.62*Math.max(0,p.z)))/9.81;if(time<=remaining)nearest={t:clamp(time/remaining,0,1),ground:true};}
 /* (As it stands 7.97) a hull on the chassis is met as it stands: its runs or wheels, its tub and hull, its turret, gun
    and sights (hull-plan.ts hullHit), not its box; a line through the box that meets none of them passes on */
 for(const o of this.collisionCandidates(a,b)){if(p.ignored.has(o.id))continue;const hit=o.vehicle===true&&HPL.on&&o._ch&&this.hullHit?this.hullHit(a,b,o):segmentBox(a,b,this.worldBox?this.worldBox(o):o);if(hit&&(!nearest||hit.t<nearest.t))nearest={...hit,o};}
 /* Not a man who is no longer on the field — walked off it, lifted out, or never fielded — whose body was still standing where he left it for rounds to strike. */
 /* Asked of the men near the segment only (men-index.js, 6.1 frame): every man whose body could reach it, in the
    order of the roll, with the same test, so the nearest hit is the same hit, ties included. */
 const near       =this.menAlong?this.menAlong(a.x,a.y,b.x,b.y,BODY_REACH(),BODY_NEAR):null;
 if(near){const us=this.units;for(let q=0;q<near.length;q++){const u=us[near[q]];if(u.dead||u.editorRemoved||u.id===p.owner||p.bodyIgnored.has(u.id))continue;for(const box of this.bodyVolumes(u)){const hit=segmentBox(a,b,box);if(hit&&(!nearest||hit.t<nearest.t))nearest={...hit,u,region:box.region};}}}
 else for(const u of this.units){if(u.dead||u.editorRemoved||u.id===p.owner||p.bodyIgnored.has(u.id))continue;for(const box of this.bodyVolumes(u)){const hit=segmentBox(a,b,box);if(hit&&(!nearest||hit.t<nearest.t))nearest={...hit,u,region:box.region};}}
 /* The rows of the infected beside the men (Stage 2's store, z-access.js): the same test after the men, so a tie is the
    man's. With no store there are none and the battle is the same. */
 if(this.Z){const rows=this.infectedAlong(a.x,a.y,b.x,b.y,BODY_REACH(),this._zAlong||(this._zAlong=[]));for(let q=0;q<rows.length;q++){const u=rows[q];if(u.dead||u.editorRemoved||u.id===p.owner||p.bodyIgnored.has(u.id))continue;for(const box of this.bodyVolumes(u)){const hit=segmentBox(a,b,box);if(hit&&(!nearest||hit.t<nearest.t))nearest={...hit,u,region:box.region};}}}
 const fraction=nearest?.t??1,used=remaining*fraction,end={x:a.x+(b.x-a.x)*fraction,y:a.y+(b.y-a.y)*fraction,z:a.z+(b.z-a.z)*fraction};
 // Stress is applied only along the actual unobstructed flight segment.
 /* What the round looks like passing, for the page's ears only (never read by the battle): segmentRing below. */
 if(RING.on)ringPush(this,p,a,end,remaining,used);
 this.crackPass(p,a,end,used);
 p.x=end.x;p.y=end.y;p.z=end.z;p.vz-=9.81*used;
 /* Aerodynamic drag. Quadratic retardation applied along the velocity vector: dv/dt = -k v^2,
    so scaling every component by (1 - k v dt) reduces speed by exactly k v^2 dt. Without this
    a round left the muzzle and arrived at 800 m still doing muzzle velocity, which makes time
    of flight, drop and terminal energy all wrong precisely where long-range fire lives.
    Energy then follows the live speed rather than being frozen at the moment of firing, so a
    round that has flown a long way arrives measurably softer.
    (Windage) Through the air, not over the ground: the drag acts on the round's velocity relative to the battle's wind
    where it is (air.ts wind, asked once a step: WIND below), by the one rule every round is dragged by (flight.ts
    dragThrough). A crosswind therefore carries it sideways while it slows: the drift is the wind times the time the
    drag has cost it, W (t - d/v0). Its energy is still its speed over the ground's.
    (One air, 7.38) A round's k is worked out at the standard sea level's density (rho0 Cd A / 2m), and the air it flies
    through is the battle's (air.ts airOf: the standard day at the battle's datum, or a placed battle's own sky): k is
    scaled by that air's density where the round is, so it flies flatter in a high, hot battle and drops more on a
    cold day at sea level. With S.oneAirModel off, sea level on a standard day, as before. */
 if(p.drag){const v=Math.hypot(p.vx,p.vy,p.vz);
  if(v>1){
   const FL=WIND.on&&globalThis.CinderFlight,w=FL?(p._w||ZERO):ZERO,AIR=globalThis.CinderAir,k=AIR&&AIR.sigmaOf?p.drag*AIR.sigmaOf(this,p.z):p.drag;
   if(FL&&(w.x||w.y||w.z))FL.dragThrough(p,w,k,used);
   else{const f=Math.max(0,1-k*v*used);p.vx*=f;p.vy*=f;p.vz*=f;}
   const v2=Math.hypot(p.vx,p.vy,p.vz);
   if(p.mass)p.energy=Math.min(p.energy,.5*p.mass*v2*v2);}}
 remaining-=used;if(p.z<=(this.heightAt?.(p.x,p.y)||0)||nearest?.ground){p.z=this.heightAt?.(p.x,p.y)||0;if(p.kind==='rocket'&&armed(this,p))this.blast(p);alive=false;break;}
 // A warhead that functions on a hull is an armour problem first and a blast second.
 if(!nearest)break;if(p.kind==='rocket'){if(!armed(this,p)){if(nearest.u){ARM.stats.dudHits++;p.hitRegion=nearest.region;this.applyProjectileHit(nearest.u,p);this.stats.hits++;}alive=false;break;}if(nearest.o&&nearest.o.vehicle&&this.vehicleImpact)this.vehicleImpact(nearest.o,p,nearest);this.blast(p);alive=false;break;}
 if(nearest.u){p.hitRegion=nearest.region;const u=nearest.u,region=this.hitRegion(u,p);this.applyProjectileHit(u,p);this.stats.hits++;p.bodyIgnored.add(u.id);const old=p.energy;p.energy*=1-(({brain:.72,chest:.6,abdomen:.55,arms:.24,legs:.3}       )[region]);const factor=Math.sqrt(p.energy/old);p.vx*=factor;p.vy*=factor;p.vz*=factor;}
 /* (As it stands 7.97) off a hull's plate as it stands: the part of its velocity along the plate's outward normal turned
    back (v - 2 (v . n) n), as off any turned face below, not the part along the map's axis */
 /* Armour is resolved by face, obliquity and what sits behind the plate rather than by a
    shared hull-point budget, so vehicles leave the generic material path here. A round that
    perforates is spent inside the compartment; nothing exits the far side. */
 else if(nearest.o.vehicle&&this.vehicleImpact){const o=nearest.o,audible=p.kind!=='fragment';
 this.effects.push({x:p.x,y:p.y,z:p.z,type:'impact',life:.12,max:.12});if(audible)p.material=this.vehicleSkin?this.vehicleSkin(o):'armor';
 if(this.vehicleImpact(o,p,nearest).outcome==='ricochet'&&p.bounces<1){if(nearest.nx!==undefined&&nearest.axis!=='z'&&TB.on){const q=2*(p.vx*nearest.nx+p.vy*nearest.ny);p.vx-=q*nearest.nx;p.vy-=q*nearest.ny;}else p['v'+nearest.axis]*=-1;p.energy*=.25;p.vx*=.5;p.vy*=.5;p.vz*=.5;p.bounces++;p.ignored.add(o.id);this.stats.ricochets++;if(audible)this.sound('ricochet',p);}
 else{if(audible)this.sound('impact',p);alive=false;}
 }
 /* A thing. What it costs the round to go through is its resistance over how squarely the round meets it (the share of
    its speed along the face's normal, never below 0.15); unless the face turns it first (turnsRound, below). */
 else{
  /* (Boxes that turn 7.65) a turned face: the share along its own normal */
  const o=nearest.o,speed=Math.hypot(p.vx,p.vy,p.vz),vn=Math.abs(nearest.nx!==undefined?p.vx*nearest.nx+p.vy*nearest.ny:p['v'+nearest.axis]),component=vn/(speed||1);
  const cost=this.materialResistance(o,p,nearest)/Math.max(.15,component);
  if(this.recordSurfaceImpact)this.recordSurfaceImpact(o,p,nearest);
  o.hp-=Math.min(2,p.energy*.00045);if(o.hp<=0&&this.structureFell)this.structureFell(o);/* (Clear air 7.174) */
  this.effects.push({x:p.x,y:p.y,z:p.z,type:'impact',life:.12,max:.12});
  const audible=p.kind!=='fragment';
  if(audible)p.material=o.material;
  const turned=turnsRound(o,p,vn,speed);
  if(!turned&&p.energy>cost&&!o.vehicle){
   // Through it, slowed by what it gave up, never to strike the same thing twice.
   const old=p.energy;p.energy-=cost;const factor=Math.sqrt(p.energy/old);p.vx*=factor;p.vy*=factor;p.vz*=factor;
   p.ignored.add(o.id);this.stats.penetrations++;if(audible)this.sound('impact',p);tally(o,'through',vn,speed);
  }
  else if(turned||ricochetsByName(o,p,component)){
   // Off it: the normal part turned back, the round slowed and much of its energy left in the face.
   if(nearest.nx!==undefined){const q=2*(p.vx*nearest.nx+p.vy*nearest.ny);p.vx-=q*nearest.nx;p.vy-=q*nearest.ny;}else p['v'+nearest.axis]*=-1;
   p.energy*=.25;p.vx*=.5;p.vy*=.5;p.vz*=.5;p.bounces++;p.ignored.add(o.id);
   this.stats.ricochets++;if(audible)this.sound('ricochet',p);tally(o,'turned',vn,speed);
  }
  else{if(audible)this.sound('impact',p);alive=false;tally(o,'stopped',vn,speed);}
 }
 if(p.energy<5)alive=false;if(alive){const speed=Math.hypot(p.vx,p.vy,p.vz)||1;p.x+=p.vx/speed*.005;p.y+=p.vy/speed*.005;p.z+=p.vz/speed*.005;remaining=Math.max(0,remaining-.000001);}
 }
 /* (Hot metal 7.37.8) a round laid up at an aircraft (rotors.ts marks it p.air) flies on past the map's edge, where the
    aircraft it was fired at often is: the battle's ground ends there, the air does not (the ground beyond is the datum,
    heightAt's own answer there). Out to 3 km, which no small-arms round outlives; a guided missile (heat.ts) to the end of
    its own life, which its burst ends wherever it is. */
 if(alive&&(p.x>0&&p.y>0&&p.x<this.map.w&&p.y<this.map.h||p.air&&(p.missile!=null||Math.max(-p.x,p.x-this.map.w,-p.y,p.y-this.map.h)<3000)))this.projectiles.push(p);
 }};
/* The crack (a seam, 6.1 frame): what a round passing along the flight segment a→end does to the men it passes —
   their suppression, and the crack each hears. `used` is the time the segment took. Cut from the loop above word
   for word, and asked of the men near the segment only when the men index is loaded: every man within the crack's
   reach of it, in the order of the roll, with the same test, so every effect and every die comes in the same order. */
/* Square 7.69 (S.crackOnceModel): one passage, one crack. The effect was added for every flight segment within reach of
   a man, so the same round passing the same man counted once at 30 steps a second, a little more at 60 (0.112 against
   0.124 for an M4 round a metre off), and more each time the loop cut its flight at something it struck (a wall, a man
   beside him). Now each round keeps the most it has put on each man it has passed (in a WeakMap, so its own shape is
   unchanged), and a segment adds only what its closest approach puts on above that: the sum is k (1 - d/R)^1.5 at the
   closest the round ever came, however its flight is cut, and he hears its crack once. Off, as 7.68. */
const CRACK1=S.crackOnceModel||(S.crackOnceModel={on:true});
const CRACKED=new WeakMap();
/* (Crack and thump 7.134) Where and when each round left the muzzle, kept beside it as CRACKED is (its own shape
   unchanged): its first update finds it there. ears.ts reads it for where the report starts and the round's mean speed. */
const ORIGIN=new WeakMap();
S.roundOrigin=(p     )=>ORIGIN.get(p)||null;
function crackOn(sim     ,p     ,u     ,d     ,R     ,k     ,fast     ){
 const e=k*Math.pow(1-d/R,1.5);
 if(CRACK1.on!==true){u.suppression=clamp(u.suppression+e,0,1);if(fast&&sim.crackHeard&&p.owner!=null)sim.crackHeard(u,sim.unitById(p.owner),p);if(fast&&sim.startleCrack)sim.startleCrack(u,p,d);return;}
 let m=CRACKED.get(p);if(!m){m=new Map();CRACKED.set(p,m);}
 const had=m.get(u.id);
 if(had!==undefined&&e<=had)return;
 m.set(u.id,e);
 u.suppression=clamp(u.suppression+e-(had||0),0,1);
 if(had===undefined&&fast&&sim.crackHeard&&p.owner!=null)sim.crackHeard(u,sim.unitById(p.owner),p);
 /* (Weight and flinch 7.126) the crack startles him (startle.ts), at the closest it has come so far */
 if(fast&&sim.startleCrack)sim.startleCrack(u,p,d);
}
/* (Open sky 7.364) A man hears the crack of a round that passes him where he is: up on a gallery, in a tree, in the air
   under a canopy (u.perchZ: his feet over the ground under him). It had been asked at the ground under him. */
P.crackPass=function(p     ,a     ,end     ,used     ){
 const near       =this.menAlong?this.menAlong(a.x,a.y,end.x,end.y,crackReach(p),CRACK_NEAR):null;
 const dx=end.x-a.x,dy=end.y-a.y,l=dx*dx+dy*dy;
 if(near){const us=this.units;for(let q=0;q<near.length;q++){const u=us[near[q]];if(!u.alive||u.team===p.team)continue;const t=clamp(((u.x-a.x)*dx+(u.y-a.y)*dy)/(l||1),0,1),z=a.z+(end.z-a.z)*t,d=Math.hypot(u.x-a.x-dx*t,u.y-a.y-dy*t);const g=(this.heightAt?.(u.x,u.y)||0)+(u.perchZ>0?u.perchZ:0);if(z>=g+3.5||z<=g-.5)continue;/* The crack. A supersonic round passing within a few metres of a man makes a sharp, very loud snap that he cannot mistake for anything else, and it is that — not the round that actually touched him — that puts him on the ground. A subsonic round or a fragment is heard only very close. */const fast=p.kind==='bullet'&&Math.hypot(p.vx,p.vy,p.vz)>360,R=p.kind==='rocket'?4:fast?SUPPRESS.crack:SUPPRESS.quiet,k=p.kind==='rocket'?.45:fast?SUPPRESS.crackStrength:.14;if(d<R)crackOn(this,p,u,d,R,k,fast);}return;}
 for(const u of this.units){if(!u.alive||u.team===p.team)continue;const t=clamp(((u.x-a.x)*dx+(u.y-a.y)*dy)/(l||1),0,1),z=a.z+(end.z-a.z)*t,d=Math.hypot(u.x-a.x-dx*t,u.y-a.y-dy*t);const g=(this.heightAt?.(u.x,u.y)||0)+(u.perchZ>0?u.perchZ:0);if(z>=g+3.5||z<=g-.5)continue;/* The crack. A supersonic round passing within a few metres of a man makes a sharp, very loud snap that he cannot mistake for anything else, and it is that — not the round that actually touched him — that puts him on the ground. A subsonic round or a fragment is heard only very close. */const fast=p.kind==='bullet'&&Math.hypot(p.vx,p.vy,p.vz)>360,R=p.kind==='rocket'?4:fast?SUPPRESS.crack:SUPPRESS.quiet,k=p.kind==='rocket'?.45:fast?SUPPRESS.crackStrength:.14;if(d<R)crackOn(this,p,u,d,R,k,fast);}
};
/* The furthest a round's crack reaches, by the same rule as the test inside the loop. */
function crackReach(p     ){return p.kind==='rocket'?4:p.kind==='bullet'&&Math.hypot(p.vx,p.vy,p.vz)>360?SUPPRESS.crack:SUPPRESS.quiet;}
const CRACK_NEAR       =[],BODY_NEAR       =[];
/* The furthest any part of a man's body is from where he stands (wounds.js boxes, a lean, a hand held out round a
   corner; men-index.js asserts it in its shadow test). */
const BODY_REACH=()=>S.menIndexModel?S.menIndexModel.bodyReach:3;
/* ---- the segment ring (6.1 frame): presentation only -----------------------------------------------------------
   Every flight segment a round makes, written as it is made, for the page to hear the crack from (Show 6.1, 61-sound
   P1). The battle never reads it — test-frame-61.cjs greps for readers — and the page reads what is newer than the
   last segment it took (`seq`). A ring of `cap` segments: start, end, start time and end time on the battle clock,
   speed at the start, the firer's number (-1 if not a number: a vehicle's), the kind of round (0 bullet, 1 fragment,
   2 rocket, 3 other), and, as they are, who fired it (`who`, a man's number or a vehicle's id) and the round loaded
   (`round`, the nature, or null). */
const RING={on:true,cap:4096};S.segmentRingModel=RING;
function ringOf(sim     ){
 let r=sim.segmentRing;
 if(!r||r.cap!==RING.cap){const c=RING.cap;r=sim.segmentRing={cap:c,seq:0,ax:new Float64Array(c),ay:new Float64Array(c),az:new Float64Array(c),
  bx:new Float64Array(c),by:new Float64Array(c),bz:new Float64Array(c),t0:new Float64Array(c),t1:new Float64Array(c),speed:new Float32Array(c),
  owner:new Int32Array(c),kind:new Uint8Array(c),who:new Array(c).fill(null),round:new Array(c).fill(null)};}
 return r;
}
function ringPush(sim     ,p     ,a     ,end     ,remaining     ,used     ){
 const r=ringOf(sim),i=r.seq%r.cap;r.seq++;
 r.ax[i]=a.x;r.ay[i]=a.y;r.az[i]=a.z;r.bx[i]=end.x;r.by[i]=end.y;r.bz[i]=end.z;
 r.t0[i]=sim.time-remaining;r.t1[i]=sim.time-remaining+used;r.speed[i]=Math.hypot(p.vx,p.vy,p.vz);
 r.owner[i]=typeof p.owner==='number'?p.owner:-1;r.kind[i]=p.kind==='bullet'?0:p.kind==='fragment'?1:p.kind==='rocket'?2:3;
 r.who[i]=p.owner??null;r.round[i]=p.round||null;
}
/* Casing fragmentation, with the air taken into account.

   The old spawn launched every fragment at 180-300 m/s with no drag and a flat 0.3 s of life,
   so a fragment arrived at the end of its life carrying exactly the energy it left with and
   the casualty radius of a burst was set by a life counter rather than by physics. Both halves
   of that are wrong. A fragment from a bursting shell leaves the casing at 1200-2000 m/s, and
   a tumbling two-gram chunk of steel has the ballistic coefficient of a pebble: it is down to
   half that speed inside twenty metres and is not worth much beyond forty.

   `drag` is the quadratic retardation coefficient k in dv/dt = -k*v^2, which for a body of
   mass m, frontal area A and drag coefficient Cd in air of density rho is k = rho*Cd*A / 2m;
   2 g and a square centimetre of tumbling steel gives k around 0.037 per metre. The integrator
   above already applies it and already rescales energy from the live speed, so the fall-off
   comes out of the same arithmetic every other projectile uses.

   The SAMPLE SIZE is deliberately unchanged. A 120 mm shell throws some thousands of
   fragments and this throws twenty-eight of them; sampling more would raise the hit rate
   without making any one fragment more truthful, at the cost of a swept collision test per
   fragment per step on the hottest path in the simulation. Each sampled fragment carries a
   real fragment's mass and speed, so where it is dangerous is decided by air. */
const FRAG={speed:[1150,1950],mass:[.0012,.0075],drag:[.026,.052],life:.9};
S.fragmentModel=FRAG;
/* (Glass) A burst's wave breaks the panes it reaches harder than they hold. A pane is a plate of glass held at its edges;
   it fails in bending when the pressure on it passes  p_b = sigma t^2 / (beta a^2)  (Timoshenko: the largest stress in a
   plate under an even load is beta p a^2 / t^2, a its shorter side, beta from 0.29 square to 0.75 long), sigma the glass's
   strength in tension (materials.ts): 6 mm, 1.1 by 1.3 m, about 3 kPa. The pressure on it is the burst's peak side-on
   overpressure where it stands (blast-throw.ts, Kinney and Graham, the wave every man feels), up to twice that on a pane
   square to it (a wave reflected off a face, at low pressure): Ps (1 + cos). */
const GLASS={beta:[[1,.287],[1.2,.376],[1.4,.453],[1.6,.517],[1.8,.569],[2,.61],[3,.713],[5,.748]],reach:40,stats:{broken:0}};
S.glassModel=GLASS;
function plateBeta(r        ){const T=GLASS.beta;if(r<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(r<=T[i][0]){const [a,b]=T[i-1],[c,d]=T[i];return b+(d-b)*(r-a)/(c-a);}return T[T.length-1][1];}
P.paneBreaks=function(o     ){
 const t=Math.min(o.w,o.d),a=Math.min(o.h,Math.max(o.w,o.d)),b=Math.max(o.h,Math.max(o.w,o.d));
 const m=CinderMaterials.row(o.material)||CinderMaterials.row('glass'),sig=(m&&(m.tensileMPa||m.strengthMPa)||40)*1e6;
 return sig*t*t/(plateBeta(b/a)*a*a)/1000;   // kPa
};
function breakPanes(sim     ,p     ){
 const TH=S.blastThrowModel;if(!TH||!TH.overpressure||!TH.charge||!sim.collisionCandidates)return;
 const k=clamp(p.blastScale||1,.15,6),W=TH.charge.coefficient*Math.pow(Math.max(.1,k),TH.charge.exponent),cw=Math.cbrt(W),R=GLASS.reach*cw;
 const z0=p.z!=null?p.z:(sim.heightAt?sim.heightAt(p.x,p.y):0)+.3,seen=new Set();
 for(const [a,b] of [[{x:p.x-R,y:p.y-R},{x:p.x+R,y:p.y+R}],[{x:p.x-R,y:p.y+R},{x:p.x+R,y:p.y-R}]])for(const o of sim.collisionCandidates(a,b)){
  if(!o||!o.pane||!(o.hp>0)||seen.has(o))continue;seen.add(o);
  const B=sim.worldBox?sim.worldBox(o):o,cx=B.x,cy=B.y,cz=(B.z||0)+B.h/2,dx=cx-p.x,dy=cy-p.y,dz=cz-z0,r=Math.max(.4,Math.hypot(dx,dy,dz));
  if(r>R)continue;
  const nx=o.w<o.d?1:0,ny=o.w<o.d?0:1,cos=Math.abs(nx*dx+ny*dy)/r;
  const P=TH.overpressure(r/cw)*(1+cos);
  if(P>=sim.paneBreaks(o)){o.hp=0;GLASS.stats.broken++;if(sim.structureFell)sim.structureFell(o);}
 }
}
P.blast=function(p     ){blast.call(this,p);breakPanes(this,p);const k=clamp(p.blastScale||1,.15,6),count=p.fragments!=null?p.fragments:Math.max(6,Math.round(28*Math.sqrt(k)));const z=Math.max(.12,p.z||.3);const pick=(r     )=>r[0]+this.random()*(r[1]-r[0]);
 for(let i=0;i<count;i++){
  /* A shell on the ground throws its casing into a low band around itself rather than into a
     sphere: what goes straight up misses everybody and what goes down goes into the earth. */
  const a=this.random()*Math.PI*2,elevation=(this.random()-.3)*.55;
  const speed=pick(FRAG.speed),mass=pick(FRAG.mass)*CinderDMath.cbrt(k),horizontal=CinderDMath.cos(elevation)*speed;
  this.projectiles.push({x:p.x+CinderDMath.cos(a)*.08,y:p.y+CinderDMath.sin(a)*.08,z,px:p.x,py:p.y,pz:z,
   vx:CinderDMath.cos(a)*horizontal,vy:CinderDMath.sin(a)*horizontal,vz:CinderDMath.sin(elevation)*speed,
   energy:.5*mass*speed*speed,mass,drag:pick(FRAG.drag),owner:p.owner,team:p.team,
   kind:'fragment',life:FRAG.life,ignored:new Set(),bodyIgnored:new Set(),bounces:0});}};
})();
