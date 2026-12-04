/* GENERATED from src/crew.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Crew conduct 1.0 — what a vehicle does when the men in it stop working.

   The damage model already decided who was hit and the capability model already decided what
   the vehicle could no longer do. Between those two there was nothing at all, and the gap was
   visible: a driver took a round through the hatch at four metres a second and his vehicle
   STOPPED, that instant, as though the ignition had been switched off from outside. Fifteen
   tonnes moving at walking pace does not stop because the man steering it has died.

   What actually happens is one of a small number of things, and which one it is depends on
   what the driver was doing with his hands and feet at the moment he was hit:

     COASTING   He comes off the throttle as he goes down, which is the common case, and the
                vehicle rolls on. A tracked vehicle stops quickly — final drives and track
                friction take it in a couple of seconds. A wheeled vehicle on a road does not:
                it runs on for ten or twenty metres.
     RUNAWAY    He does not come off it. The engine stays where it was set and the vehicle
                keeps going at whatever speed it was doing until it hits something, which it
                will, because nobody is steering.
     STALLED    A tracked vehicle whose driver's feet come off the pedals stalls. It stops
                almost at once and then it will not move again until somebody gets into the
                seat and restarts it.

   In all three of them NOBODY IS STEERING, and that is the part that matters. Steering is a
   continuous act; the moment it stops, the vehicle goes wherever its last input and the camber
   of the ground send it, which is a slow drift to one side. A vehicle with nobody driving it
   does not travel in a straight line and it does not avoid anything. It runs into a wall.

   And then the thing everybody forgets: the seat is not empty, it is OCCUPIED, by a dead man,
   in a space designed for exactly one person with a hatch above him. The crew swap in armor.js
   assumed a vacant station could simply be taken. Somebody has to get him out first, and that
   is half a minute of work in an armoured box under fire. It cannot begin while the vehicle is
   still rolling, either, because the man doing it would be climbing across a moving compartment.

   Everything else in this file is the same idea applied to the other three jobs. A vehicle is
   four men doing four different things, and each of them stopping produces a different vehicle
   rather than a generically worse one. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const step=P.step,status=P.vehicleStatus,orders=P.vehicleOrders,injure=P.injureCrew,
      stun=P.stunCrew,report=P.vehicleReport,update=P.updateVehicleState;

const CONDUCT={
 /* What the throttle does when the man holding it stops holding it. A driver who is killed
    outright more often slumps off the controls than onto them; a driver who is merely knocked
    senseless is as likely to jam a pedal as release it. */
 runaway:{dead:.22,unconscious:.34},
 stall:{tracked:.5,wheeled:.12},    // the clutch comes up and a diesel under load dies
 /* Deceleration once nobody is on the throttle, in m/s². Tracks are enormously lossy — a
    tracked vehicle out of gear on level ground stops in a couple of its own lengths — and
    wheels are not. */
 dragTracked:1.5,
 dragWheeled:.42,
 /* Steering drift, rad/s, once nobody is holding the tiller bars or the wheel. Small: this is
    camber and residual input, not a swerve. Over ten seconds it is still forty degrees. */
 veer:[.015,.075],
 /* Getting a man out of a seat so somebody else can use it. A driver's station is the worst
    of them: he is lying in a compartment of his own with a hatch over his head. */
 clear:{dead:[16,38],unconscious:[9,22]},
 rollingSwap:1.2,                   // seconds after the vehicle stops before anybody tries
 /* Running into something. A vehicle at 4 m/s into a brick wall is not a dramatic event — it
    is a shunt that wrecks the front of the vehicle and throws everybody forward onto whatever
    is in front of them, which in an unbelted compartment full of ammunition is an injury. */
 crashStructure:.055,               // structure lost per m/s of impact speed
 crashInjury:[.04,.26],             // severity band per man, scaled by speed
 crashSpeed:1.2,                    // below this it is a nudge and nothing happens
 /* Abandoning. Half the crew down and the rest get out, and they are right to: a vehicle that
    cannot be fought is a steel box with a range card drawn on it by somebody else. */
 abandonLosses:.5,
 abandonStress:.68,
 abandonDelay:[4,11]
};
S.crewConduct=CONDUCT;

/* A presentation-independent stream. Which way a driverless vehicle drifts is a physical fact
   about the battle and belongs in the combat sequence, but the odds above are a modelling
   choice and rolling them must not depend on how many of them there were: one stream, seeded
   from the vehicle, so the same vehicle in the same operation always fails the same way. */
P.crewRandom=function(v     ){
 v._crewSeed=v._crewSeed===undefined
  ? (Math.imul((this.operationSeed||this.seed||1)^0x7f4a7c15,2654435761)^
     [...String(v.id)].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619),2166136261))>>>0
  : (Math.imul(v._crewSeed,1664525)+1013904223)>>>0;
 /* (the chassis 7.26, wave 3 fix round) A lorry's stream is new, and its first draw is mixed (murmur3's finaliser): the
    first draw above is the id's hash itself, which names that differ only at their end barely move (convoy-1, -2, -3
    drew 0.337, 0.356, 0.345; transport-0..3 0.84-0.86), so not one of them could ever have drawn the 22 % runaway. The
    battle's vehicles keep theirs as it was: their draws are in every battle with the chassis off as well. */
 if(v.transport&&!v._crewMixed){
  v._crewMixed=true;let h=v._crewSeed;
  h^=h>>>16;h=Math.imul(h,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);h^=h>>>16;
  v._crewSeed=h>>>0;
 }
 return v._crewSeed/4294967296;
};
const band=(sim     ,v     ,[a,b]     )=>a+sim.crewRandom(v)*(b-a);

/* ---- who is driving ----------------------------------------------------------------------- */

/* Whether this vehicle is being fought by the simulation rather than by the player. The enemy
   always is; the player's are when he is observing or has handed the company over. */
P.vehicleUnderAI=function(v     ){
 if(!v)return false;
 if(v.team===1||this.autoplay)return true;
 return this.reinsOf?this.reinsOf(v.squad||'ARMOUR',v.team)==='auto':false;
};

P.vehicleDriver=function(v     ){return this.stationCrew(v,'Driver');};
P.vehicleDriven=function(v     ){return this.crewAble(this.vehicleDriver(v));};

/* The speed the vehicle was actually making, in metres per second, taken from where it was a
   moment ago rather than from what it was ordered to do — a vehicle stuck against a wall was
   ordered to move and was not moving, and a runaway from a standstill is not a runaway. */
P.vehicleSpeed=function(v     ){
 if(!v._track)return 0;
 return v._track.dt>0?Math.hypot(v.x-v._track.x,v.y-v._track.y)/v._track.dt:0;
};

/* ---- the moment the driver stops driving ---------------------------------------------------

   Called from the two places a crewman's condition can change for the worse. What it produces
   is a `derelict` record: the vehicle's own physics for as long as there is nobody in the seat,
   with the mode drawn once and kept, so a vehicle that is running away does not reconsider. */
/* (the chassis 7.26, wave 3 fix round) The same record for a lorry whose driver is hit (trucks.js t.driver), on its
   body: one model of a vehicle nobody is driving, the battle's, not a second one for lorries. Its speed is its body's
   (the lorries are not in this file's step, which keeps `_track` for the battle's vehicles), it is wheeled, and the
   draws are from its own stream (crewRandom, seeded by its id). And on a body whose gearbox is an automatic, nothing is
   drawn for a stall: its converter stalls nothing (chassis.ts THE CONVERTER: the engine idles against a held output),
   so the stall the feet coming off a clutch can cause is not there to roll for; only a hand-worked clutch (the 1944
   classes, box 'manual') can stall it. */
const bodyOf=(sim     ,v     )=>sim.chassisBody?sim.chassisBody(v):null;
const lorry=(v     )=>!!(v&&v.transport);
const nameOf=(sim     ,v     )=>lorry(v)?'Transport '+(v.squad||v.id):(sim.vehicleClass(v).name||'A vehicle');
P.releaseControls=function(v     ,cause     ){
 if(v.derelict||v.knockedOut||v.destroyed)return null;
 const b=bodyOf(this,v);
 const speed=lorry(v)?Math.abs(v.chd?v.chd.kmh/3.6:v.speedNow||0):this.vehicleSpeed(v);
 const wheeled=lorry(v)||!!this.vehicleClass(v).wheeled;
 const roll=this.crewRandom(v);
 const runawayChance=CONDUCT.runaway[cause==='unconscious'?'unconscious':'dead'];
 const converter=!!(b&&b.eng&&b.eng.P&&b.eng.P.box!=='manual');
 let mode;
 if(speed<.15)mode='stopped';
 else if(roll<runawayChance)mode='runaway';
 else if(!converter&&this.crewRandom(v)<CONDUCT.stall[wheeled?'wheeled':'tracked'])mode='stalled';
 else mode='coasting';

 v.derelict={
  mode,
  /* A stalled vehicle keeps almost nothing; a runaway keeps all of it. */
  speed:mode==='stalled'?speed*.35:speed,
  heading:v.angle||0,
  /* Which way it drifts, and how hard. Signed once, here, and never re-rolled. */
  veer:band(this,v,CONDUCT.veer)*(this.crewRandom(v)<.5?-1:1),
  since:this.time,
  wheeled
 };
 /* (a lorry keeps its route: its mover drives nothing while nobody is at the wheel, and the man who takes it goes on) */
 if(!lorry(v))v.path=[];
 if(mode!=='stopped')this.log(lorry(v)?'CONVOY':'ARMOR / DRIVER',
  nameOf(this,v)+' with nobody driving it: '+
  (mode==='runaway'?'engine still set and running on, nobody steering.'
   :mode==='stalled'?'stalled where it stood.'
   :b?'rolling on, nobody steering.':'coasting to a stop.'));
 return v.derelict;
};

/* A man is back in the seat. Whatever the vehicle was doing on its own, it stops doing. */
P.retakeControls=function(v     ){
 if(!v.derelict)return;
 const was=v.derelict.mode;
 v.derelict=null;
 v.angle=v.angle||0;
 if(was==='stalled')v.restartUntil=this.time+2.5+this.crewRandom(v)*4;
 /* (a lorry's mover says who took its wheel: trucks.js, mode-escort.js, extraction.js) */
 if(!lorry(v))this.log('ARMOR / DRIVER',(this.vehicleClass(v).name||'A vehicle')+
  (was==='stalled'?' restarted and back under control.':' back under control.'));
};

/* ---- free rolling ---------------------------------------------------------------------------

   Integrated here rather than in the ordinary movement path, because the ordinary movement path
   is "follow the route at the class's road speed" and this is the opposite of that: there is no
   route, there is no speed setting, and the only inputs are drag, drift and whatever the front
   of the vehicle meets. */
P.stepDerelict=function(v     ,dt     ){
 const d=v.derelict;
 if(!d||dt<=0)return;
 /* (the chassis 7.26) on its wheels or tracks: nobody at the controls, and the controls are where they were left */
 if(this.chassisBody&&this.chassisBody(v)){derelictOnChassis(this,v,d,dt);return;}
 if(d.mode!=='runaway'){
  const drag=d.wheeled?CONDUCT.dragWheeled:CONDUCT.dragTracked;
  d.speed=Math.max(0,d.speed-drag*dt*(d.mode==='stalled'?2.4:1));
 }
 if(d.speed<=.02)return;
 d.heading+=d.veer*dt;
 v.angle=d.heading;
 const nx=v.x+CinderDMath.cos(d.heading)*d.speed*dt;
 const ny=v.y+CinderDMath.sin(d.heading)*d.speed*dt;
 /* What it runs into. `blocked` is asked with the vehicle flag, which skips other vehicles,
    and the vehicles are then asked for separately — because `blockedByVehicle` tests the whole
    list including this one, and a vehicle is always exactly where it is. The first version of
    this did not exclude it and every driverless vehicle in the game crashed into itself on the
    first frame. */
 const radius=Math.max(v.w,v.d)*.4;
 const into=this.blocked(nx,ny,radius,true)||this.vehicleAhead(v,nx,ny,radius);
 if(into){this.vehicleCrash(v,d.speed);return;}
 v.x=nx;v.y=ny;
 v.intent=d.mode==='runaway'?'Running on with nobody driving'
  :d.mode==='stalled'?'Stalled and rolling to a stop':'Coasting with nobody driving';
};

/* (the chassis 7.26) A vehicle with nobody driving it, on its body. Its controls stay as they were left, and the body does
   the rest (the ground's drag, the slope, what it runs into: chassis-ground.ts): RUNAWAY, the throttle where his foot
   left it (no less than a quarter: 'engine still set and running on', EST), the brakes off; COASTING, his foot off both,
   still in gear (an automatic creeps at idle, and does: a vehicle in drive with its driver slumped crawls on until it
   meets something); STALLED, the engine dead, so nothing drives the wheels (neutral). The wheel let go creeps off the
   centre the way the record drew it (veer, rad/s: a share of the lock or the tiller three times it, EST). Running into
   something is read from the body: more speed lost in a step than brakes can take (1.5 m/s in a thirtieth of a second,
   4.6 g) is a crash, with the crash's consequences as before.
   (wave 3 fix round) What his hands and feet were not working stays as it was: the handbrake (a dead man's hand does
   not let it off: a lorry parked at its drop rolled 89 m when its driver was hit, review-movers-3 parkhit.cjs) and the
   gear lever (he does not put it into drive: a hull stood in neutral stays in neutral; stalled, the engine is dead and
   nothing drives). A vehicle parked with nobody at its controls (no v.ctl: the engine off and the handbrake on, as
   chassis.ts holds it) is left so. The battle's lorries (trucks.js) have this same record: nobodyDriving, below. */
function derelictOnChassis(sim     ,v     ,d     ,dt     ){
 const u=v.chd?Math.abs(v.chd.kmh)/3.6:0;
 if(d.u0!=null&&d.u0-u>1.5)sim.vehicleCrash(v,d.u0);
 d.u0=u;d.speed=u;d.heading=v.angle||0;
 const C=v.ctl;
 if(C){
  if(d.thr==null)d.thr=d.mode==='runaway'?Math.max(.25,C.throttle||0):0;
  C.throttle=d.thr;C.brake=0;C.handbrake=!!C.handbrake;C.dir=d.mode==='stalled'?0:C.dir==null?1:C.dir;
  C.steer=clamp(letGo(sim,v,d.veer,u),-.3,.3);C.wake=d.mode==='runaway';
 }
 if(u>.05)v.intent=d.mode==='runaway'?'Running on with nobody driving':d.mode==='stalled'?'Stalled and rolling to a stop':'Coasting with nobody driving';
}
/* (fix round) The wheel let go: where it lies, as a share of the lock, is what turns the hull at the record's drift, veer
   rad/s, at the speed it is making (no slower than 1 m/s): the bend k = veer / u, on wheels a lock of atan(L k) of the
   lock's most (driver.ts's own mapping of a bend to the wheel); on hydrostatic tracks the steering unit's turn for that
   yaw at this speed (driver.ts's gain, min(0.6, 3.5 / u)); a controlled differential's lever, k on its least radius. So
   the drift is the record's, 0.9 to 4.3 degrees a second, at any speed. Before, the share was three times veer whatever
   the speed, and a runaway lorry at 9 m/s turned at 0.33 rad/s, a circle of 30 m (fix/crash.cjs). */
function letGo(sim     ,v     ,veer     ,u     ){
 const D=globalThis.CinderDriver,b=bodyOf(sim,v),car=D&&b&&D.carOf?D.carOf(b):null;
 if(!car)return 3*veer;
 const s=Math.max(1,u);
 if(car.tracked&&!car.diff)return veer/Math.min(.6,3.5/s);
 if(car.diff)return veer/s/car.kmax;
 return CinderDMath.atan(car.L*veer/s)/car.lock;
}
/* The lorries' drivers (trucks.js t.driver: hit, and no longer able) leave their lorries as the battle's crews leave their
   vehicles: the same derelict record (releaseControls, drawn from the lorry's own stream), its controls as nobody left
   them and the crash read from its body (derelictOnChassis). Before, trucks.js kept a thinner rule of its own for it
   (always coasting, the handbrake let off, the wheel brought back to the middle by caster: review-movers-3 F3). The
   movers (reinforcements.js, mode-escort.js, extraction.js) call this where they would drive the lorry: true while
   nobody drives it, and they drive nothing. Who takes the wheel again is each mover's own rule (a man from the back,
   the co-driver, one of the team); this sees him there and gives the controls back (retakeControls), and he drives on
   along the route the lorry kept. Without a body (the chassis off) it does nothing and the old stop stands. */
P.nobodyDriving=function(t     ,dt     ){
 if(!t||!t.driver)return false;
 if(t.driver.able){if(t.derelict)this.retakeControls(t);return false;}
 if(!(t.hp>0)||!bodyOf(this,t))return false;
 const d=t.derelict||this.releaseControls(t,'dead');
 if(!d)return false;
 derelictOnChassis(this,t,d,dt);
 const u=t.chd?t.chd.kmh/3.6:0;t.speedSigned=u;t.speedNow=Math.abs(u);
 return true;
};
/* Another vehicle in the way. Itself excluded, and wrecks included: a hull that has stopped
   being a vehicle is still a hull, and rolling into one stops you. */
P.vehicleAhead=function(v     ,x     ,y     ,r     ){
 for(const o of this.vehicles||[]){
  if(o===v||o.editorRemoved)continue;
  if(Math.abs(x-o.x)<o.w/2+r&&Math.abs(y-o.y)<o.d/2+r)return o;
 }
 return null;
};

/* Hitting something. The vehicle stops, the front of it is damaged, whatever it hit takes the
   same energy back, and everybody inside goes forward into the thing in front of them. */
P.vehicleCrash=function(v     ,speed     ){
 const d=v.derelict;
 if(d)d.speed=0;
 if(speed<CONDUCT.crashSpeed){v.intent='Stopped against an obstacle';return;}
 /* (the chassis 7.26, wave 3 fix round: a lorry has no armour and no `structure`; trucks.js keeps it as its parts, and the
    front of it, which takes a shunt, is its radiator and its steering, by the same share per m/s, EST. Its hp is read
    from them. The men in its back are not soldiers of the battle until they get out (reinforcements.js), so nobody in
    it is thrown: open) */
 if(lorry(v)&&v.systems){
  const k=speed*CONDUCT.crashStructure;
  v.systems.radiator=clamp(v.systems.radiator-k,0,1);v.systems.steering=clamp(v.systems.steering-k,0,1);
  this.truckIntegrity&&this.truckIntegrity(v);
 }
 else v.structure=clamp(v.structure-speed*CONDUCT.crashStructure,0,1);
 /* What it hit. A wall takes the impact as damage; another vehicle takes it as structure. */
 const ahead={x:v.x+CinderDMath.cos(v.angle||0)*(v.w*.5+.8),y:v.y+CinderDMath.sin(v.angle||0)*(v.d*.5+.8)};
 /* (a lorry's weight is its body's: vehicleClass knows only the battle's vehicles) */
 const mass=lorry(v)&&v._ch?v._ch.m/1000:this.vehicleClass(v).mass||10;
 /* (on a body, a wall or a thing it ran into has already given by what it is, pushed and broken by the hull's own
    contact, chassis-ground.ts; taking its hp again here would be a second answer to the one blow. Another hull is not
    damaged by that contact, so it still takes it here) */
 const body=!!bodyOf(this,v);
 for(const o of this.solids()){
  if(o===v||dist(o,ahead)>Math.max(o.w,o.d)*.7+1.4)continue;
  if(o.vehicle)o.structure=clamp((o.structure??1)-speed*CONDUCT.crashStructure*.6,0,1);
  else if(!body||o.transport){o.hp-=speed*mass*1.6;if(o.hp<=0)this.structureFell?.(o);}/* (Clear air 7.174) */
  break;
 }
 const share=clamp(speed/6,0,1.4);
 for(let i=0;i<(v.crew||[]).length;i++){
  const c=v.crew[i];
  if(!c||c.dismounted||c.condition==='Dead')continue;
  if(this.crewRandom(v)>clamp(.25+share*.55,0,.95))continue;
  const hurt=CONDUCT.crashInjury[0]+this.crewRandom(v)*(CONDUCT.crashInjury[1]-CONDUCT.crashInjury[0]);
  this.injureCrew(v,i,hurt*share,'thrown forward when the vehicle ran into something',null);
 }
 v.intent='Ran into an obstacle with nobody driving';
 this.log(lorry(v)?'CONVOY':'ARMOR / COLLISION',nameOf(this,v)+
  ' ran into an obstacle at '+speed.toFixed(1)+' m/s with nobody driving.');
 this.rebuildSpatial?.();
};

/* ---- the seat is occupied --------------------------------------------------------------------

   armor.js sets `crewSwapAt` to a flat eighteen seconds whenever anybody is hit. That is about
   right for sliding across into a seat somebody has just vacated ALIVE — a man who has been
   pulled out for treatment, say — and it is nothing like the time it takes when the man is
   still in it. This adds the second job to the first, and refuses to let it start while the
   vehicle is moving under nobody's control. */
/* A man who is in a seat and cannot work it blocks that seat until somebody has got him out of
   it. `seatFreeAt` is when that will have happened, and it is set ONCE, at the moment he is
   hit, rather than recomputed each time somebody looks at the seat — a timer that is re-rolled
   whenever it is consulted is a timer that never expires, which was the first version of this
   and left a tank whose driver had been killed permanently forty seconds away from a new one. */

P.injureCrew=function(v     ,index     ,severity     ,cause     ,record     ){
 const before=v.crew?.[index]?.condition;
 const wasDriving=this.crewAble(this.vehicleDriver(v));
 injure.call(this,v,index,severity,cause,record);
 const c=v.crew?.[index];
 if(!c||c.condition===before)return;
 this.crewConsequence(v,c,wasDriving);
};
P.stunCrew=function(v     ,index     ,cause     ,record     ){
 const before=v.crew?.[index]?.condition;
 const wasDriving=this.crewAble(this.vehicleDriver(v));
 stun.call(this,v,index,cause,record);
 const c=v.crew?.[index];
 if(!c||c.condition===before)return;
 this.crewConsequence(v,c,wasDriving);
};

/* One place that decides what a crewman's condition changing means for the vehicle, so the two
   entry points above cannot drift apart. */
P.crewConsequence=function(v     ,c     ,wasDriving     ){
 if(!this.crewAble(c)){
  if(c.station==='Driver'&&wasDriving&&!this.vehicleDriven(v))
   this.releaseControls(v,c.condition==='Dead'?'dead':'unconscious');
  /* The seat now has a man in it, and getting him out of it is a job in its own right on top
     of whatever armor.js has already put on the clock. */
  c.seatFreeAt=this.time+band(this,v,CONDUCT.clear[c.condition==='Dead'?'dead':'unconscious']);
  v.crewSwapAt=Math.max(v.crewSwapAt||0,c.seatFreeAt);
 }
 /* A man coming round in the driver's seat takes his vehicle back. */
 else if(c.station==='Driver'&&v.derelict)this.retakeControls(v);
};

/* The whole crew laid out again. Three changes to armor.js's version, and the rest of its rules
   are reproduced rather than delegated to because the changes are inside the loop:

     - A seat with a dead or senseless man still in it cannot be taken. It is filled when he has
       been got out of it, and the time that takes is on `crewSwapAt`.
     - The loader is on the end of the priority list. armor.js stopped at three stations, so a
       tank that lost its loader while carrying a fourth able man left the seat empty for the
       rest of the battle and loaded at two rounds a minute with a spare crewman sitting there.
     - A vehicle that is still rolling with nobody driving is not a compartment anybody is
       climbing across. */
const PRIORITY=['Driver','Gunner','Commander','Loader'];
P.reassignCrew=function(v     ){
 if(!v.crew)return;
 if(v.derelict&&v.derelict.speed>.25){v.crewSwapAt=this.time+CONDUCT.rollingSwap;return;}
 /* Seats that still have somebody in them. A body that has been got out is recorded as such,
    once, so the men in the compartment are not made to do the same job twice. */
 const blocked=new Map();
 for(const c of v.crew){
  if(c.dismounted||!(c.condition==='Dead'||c.condition==='Unconscious'))continue;
  if(this.time<(c.seatFreeAt??-Infinity))blocked.set(c.station,c.seatFreeAt);
  else if(c.seatFreeAt!==undefined&&!c.seatCleared){
   c.seatCleared=true;
   this.log('ARMOR / CREW',c.name+' is out of the '+String(c.station).toLowerCase()+"'s seat.");
  }
 }
 const able=v.crew.filter((c     )=>this.crewAble(c));
 if(!able.length)return;
 const fitted=v.stations&&v.stations.length?v.stations:['Commander','Gunner','Driver'];
 const stations=PRIORITY.filter(s=>fitted.includes(s));
 const taken=new Set(),changes=[];
 for(const station of stations){
  if(blocked.has(station))continue;
  const sitting=able.find((c     )=>c.station===station&&!taken.has(c));
  /* A spare is taken from the least critical station first, so the gunner is the last man
     asked to stop shooting. */
  const chosen=sitting||able.filter((c     )=>!taken.has(c))
   .sort((a     ,b     )=>PRIORITY.indexOf(b.station)-PRIORITY.indexOf(a.station))[0];
  if(!chosen)break;
  taken.add(chosen);
  if(chosen.station!==station){changes.push([chosen,station]);chosen.station=station;}
 }
 for(const [c,station] of changes)
  this.log('ARMOR / CREW',c.name+' takes over as '+station.toLowerCase()+'.');
 /* Come back when the body is out of the seat that mattered most. */
 const waiting=stations.find(s=>blocked.has(s));
 if(waiting)v.crewSwapAt=Math.max(blocked.get(waiting),this.time+.5);
 /* And a vehicle that has just been given a driver again stops doing whatever it was doing on
    its own. */
 if(v.derelict&&this.vehicleDriven(v))this.retakeControls(v);
};

/* ---- what the vehicle does about it ----------------------------------------------------------

   The capability model already says what it CAN do. This says what it chooses to do, which is
   a different question and the one the player watches. */
P.vehicleOrders=function(v     ){
 this.ensureVehicle(v);
 if(v.knockedOut||v.destroyed){v.path=[];return;}
 /* Nobody driving: there is nothing to order. Whatever the plan was, it is not happening. */
 if(v.derelict){v.path=[];return;}
 if(v.restartUntil&&this.time<v.restartUntil){
  v.path=[];v.intent='Restarting the engine';return;
 }
 const commander=this.stationCrew(v,'Commander');
 /* No commander. The driver has a vision block and the gunner has a sight, and neither of them
    can see enough of the world to manoeuvre a vehicle through it. A crew that has lost its
    commander stops going forward and fights from where it is; if it cannot fight either, it
    reverses the way it came, which is the one direction it knows is clear.

    Only where nobody outside the vehicle is commanding it. A player who has just told this
    vehicle to go somewhere IS its commander — he can see the whole field, which is rather more
    than the man in the cupola could — and having his order quietly reversed eight seconds later
    by a rule about vision blocks is not a simulation of anything. */
 if(!this.crewAble(commander)&&this.vehicleMobility(v)>0&&this.vehicleUnderAI(v)){
  if(this.vehicleCanFire(v)&&(v.seen||[]).length){
   v.path=[];v.intent='No commander: fighting from where it stopped';
   return;
  }
  if(this.time>=(v.blindWithdrawAt||0)){
   v.blindWithdrawAt=this.time+12;
   const home=this.bases?{x:this.bases[v.team],y:clamp(v.y,6,(this.map?.h||40)-6)}:null;
   if(home&&dist(v,home)>10){v.path=this.pathTo(v,home,true);v.nextPlan=this.time+12;}
   v.intent='No commander: pulling back out of contact';
  }
  return;
 }
 return orders.call(this,v);
};

/* ---- getting out -------------------------------------------------------------------------- */

/* Half the crew down and the rest leave. This is not morale in the abstract: it is four men in
   a box who have watched two of the four be hit through it, and who can each see that the box
   is the reason. A vehicle abandoned this way is not destroyed — it is a vehicle sitting in a
   field with its hatches open, and it is still in everybody's way. */
P.considerAbandon=function(v     ,dt     ){
 if(v.knockedOut||v.destroyed||v.bailedOut||!v.crew||!v.crew.length)return;
 /* Everybody still in the vehicle, and how many of them are no longer any use. A dead man is
    not dismounted — he is still in his seat — so the two counts come out of the same list and
    adding them together, which the first version did, made a crew of three with two down look
    like a crew of five with two down, and no crew ever got out. */
 const aboard=v.crew.filter((c     )=>!c.dismounted);
 const down=aboard.filter((c     )=>c.condition==='Dead'||c.condition==='Unconscious').length;
 const total=aboard.length;
 if(!total||down/total<CONDUCT.abandonLosses){v.abandonAt=null;return;}
 const able=v.crew.filter((c     )=>this.crewAble(c));
 if(!able.length)return;
 const stress=able.reduce((s     ,c     )=>s+(c.stress||0),0)/able.length;
 /* A crew that can still fight and is not frightened stays. A crew that can do neither goes. */
 const useful=this.vehicleCanFire(v)||this.vehicleMobility(v)>0;
 if(useful&&stress<CONDUCT.abandonStress){v.abandonAt=null;return;}
 if(!v.abandonAt)v.abandonAt=this.time+band(this,v,CONDUCT.abandonDelay);
 else if(this.time>=v.abandonAt)
  this.knockOutVehicle(v,down>=total?'crew unable to fight the vehicle':'surviving crew abandoned the vehicle');
 void dt;
};

/* ---- readout ---------------------------------------------------------------------------------

   One sentence saying what is wrong with the crew, for the interface and for the log. A vehicle
   that is "DEGRADED" tells the player nothing; a vehicle whose loader is dead and is therefore
   firing at two rounds a minute tells him what to do about it. */
P.vehicleCrewNote=function(v     ){
 this.ensureVehicle(v);
 if(!v.crew||!v.crew.length)return null;
 const notes=[];
 if(v.derelict&&v.derelict.speed>.25)
  notes.push(v.derelict.mode==='runaway'
   ?'Running on at '+v.derelict.speed.toFixed(1)+' m/s with nobody steering'
   :'Rolling to a stop with nobody driving');
 else if(!this.vehicleDriven(v))notes.push('No driver: it does not move');
 else if(this.vehicleDriver(v).condition==='Wounded')notes.push('Driver wounded: slow and rough');
 const gunner=this.stationCrew(v,'Gunner');
 if(!this.crewAble(gunner))notes.push('No gunner: whoever is left is laying the gun, at half rate');
 const loader=this.stationCrew(v,'Loader');
 if((v.stations||[]).includes('Loader')&&!this.crewAble(loader))
  notes.push('No loader: the commander is loading, at about two rounds a minute');
 const commander=this.stationCrew(v,'Commander');
 if(!this.crewAble(commander))notes.push('No commander: it fights where it stands and sees half as far');
 const stuck=(v.crew||[]).find((c     )=>!c.dismounted&&this.time<(c.seatFreeAt??-Infinity)&&
  (c.condition==='Dead'||c.condition==='Unconscious'));
 if(stuck)notes.push('Getting '+stuck.name+' out of the '+String(stuck.station).toLowerCase()+
   "'s seat: "+Math.ceil(stuck.seatFreeAt-this.time)+' s');
 return notes.length?notes.join('. ')+'.':null;
};

P.vehicleStatus=function(v     ){
 this.ensureVehicle(v);
 if(!v.destroyed&&!v.knockedOut&&v.derelict&&v.derelict.speed>.25)
  return v.derelict.mode==='runaway'?'RUNAWAY':'ROLLING · NO DRIVER';
 return status.call(this,v);
};
P.vehicleReport=function(v     ){
 return{...report.call(this,v),crewNote:this.vehicleCrewNote(v),
  derelict:v.derelict?{mode:v.derelict.mode,speed:Number(v.derelict.speed.toFixed(2))}:null};
};

/* ---- hooks ---------------------------------------------------------------------------------- */

P.updateVehicleState=function(v     ,dt     ){
 update.call(this,v,dt);
 if(dt>0)this.considerAbandon(v,dt);
 /* A vehicle with a driver again does not keep rolling on its own. Checked here as well as at
    the moment of reassignment, because a man can also come round in his own seat. */
 if(v.derelict&&this.vehicleDriven(v)&&v.derelict.speed<=.02)this.retakeControls(v);
};

/* A vehicle that starts inside a building cannot be driven out of it, and the route planner
   cannot even begin — so it sits where it spawned for the whole operation looking like a
   vehicle the player is not allowed to use.

   Checked on the first step rather than at setup, and deliberately: `operations.js` places
   vehicles part-way through a setup chain that a dozen later files add to, and several of them
   put solid objects on the map afterwards. A clearance test run during placement is answered
   against a map that is not finished yet. By the first step it is. */
P.seatVehicles=function(){
 if(!this.vehicleSlot)return 0;
 let moved=0;
 for(const v of this.vehicles||[]){
  if(v.editorRemoved||v.knockedOut||v.destroyed)continue;
  const r=v.navRadius||1.6;
  if(!this.blocked(v.x,v.y,r,true))continue;
  const slot=this.vehicleSlot({x:v.x,y:v.y,angle:v.angle},r);
  if(this.blocked(slot.x,slot.y,r,true))continue;
  this.log('ARMOR / PARKED',(this.vehicleClass(v).name||'A vehicle')+
   ' was boxed in where it was left and has been moved '+
   Math.round(dist(v,slot))+' m to ground it can be driven off.');
  v.x=slot.x;v.y=slot.y;v.path=[];
  moved++;
 }
 if(moved)this.rebuildSpatial?.();
 return moved;
};

P.step=function(dt     ){
 if(this.result)return;
 if(!this._vehiclesSeated){this._vehiclesSeated=true;this.seatVehicles();}
 const vs=(this.vehicles||[]).filter((v     )=>!v.editorRemoved);
 /* Where each vehicle was, so `vehicleSpeed` can answer with what it was actually making
    rather than with what it was told to make. */
 for(const v of vs)v._track={x:v.x,y:v.y,dt};
 step.call(this,dt);
 for(const v of vs){
  if(v.destroyed)continue;
  if(v.derelict)this.stepDerelict(v,dt);
 }
};
})();
