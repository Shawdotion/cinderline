/* GENERATED from src/ordnance.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* How fast the things in the air are actually going, and where they are while they are in it.

   Three separate things in this simulation were pretending, and each of them was pretending in
   a way that changed the fight rather than only the picture.

   1. A SHELL DID NOT EXIST. Supporting fire was a timer: a mission scheduled a detonation at
      `time + tof`, played a whistle 2.4 seconds before it, and then a burst appeared out of
      nothing. Nobody could see a round coming, the warning was the same 2.4 seconds for a
      mortar bomb falling at 165 m/s and for a gun shell arriving at 330 m/s, and the two
      natures of fire — the one you can hear and get down for, and the one that arrives with
      its own noise — were indistinguishable. They are now one object with a descent: a
      terminal velocity, a descent angle and a bearing, drawn from the moment it is low enough
      to see, and audible from the moment the sound it makes can reach the ground ahead of it.

   2. A ROCKET LEFT THE TUBE AT ITS FINAL SPEED. An RPG leaves at about 115 m/s on the booster
      and the sustainer takes it to roughly 290 m/s over the next ten metres and half second.
      The difference is the whole character of the weapon: it is slow and dodgeable at the
      muzzle and fast at a hundred metres, the time of flight to 200 m is about a second rather
      than the 1.8 s a constant 115 m/s gives, and the drop is concentrated at the start of the
      flight where the launcher compensates for it, not spread evenly down the trajectory.

   3. AN AIRCRAFT DROPPED ITS STORES ON TOP OF ITSELF. The pass had no altitude and no dive,
      and released bursts vertically beneath the airframe at a fixed 210 m from the aim point,
      so a delivery that in reality is aimed several hundred metres short and arrives on an arc
      was a line of detonations under a dot moving across the map. The aircraft now flies at a
      height, in a shallow dive, and its stores fall — which is also why the release happens
      where it does.

   The casing fragmentation that used to live here now lives in ballistics.js, beside the
   integrator that applies its drag.

   The velocities below are published bands for the class of item, not measurements of a
   specific store, and the drag coefficients are derived from ordinary aerodynamics with
   plausible masses and areas rather than fitted to firing tables. What is claimed is the
   SHAPE: a fragment's energy falls off over tens of metres, a mortar bomb gives you a couple
   of seconds of warning and a gun shell gives you almost none, and a rocket accelerates. */
(function(root){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const baseSchedule=P.scheduleShell,baseUpdateProjectiles=P.updateProjectiles,
      baseShoot=P.shoot,baseSetup=P.setup,baseAircraft=P.updateAircraft,baseLaunchAir=P.launchAircraft;

const SOUND_SPEED=343;

const ORD     ={
 /* --- rocket motors ---------------------------------------------------------------------
    Booster to the muzzle, then a sustainer. `burn` is how long the sustainer runs and `to` is
    the velocity it reaches. Guided weapons are not modelled; these fly where they were
    pointed. */
 motors:{
  launcher:{to:260,burn:.55,delay:.05,fin:.03},
  rpg7:{to:294,burn:.5,delay:.06,fin:.03}
 },
 /* --- what a falling shell is doing on the way down ---------------------------------------
    `speed` is terminal velocity at the target, `angle` the descent angle from horizontal.
    A mortar bomb comes down steeply and subsonically — you hear it, and there is time to get
    behind something. A gun shell fired at a shallower quadrant arrives faster than sound,
    which is why the warning is so much shorter: the noise of its flight is still behind it. */
 descent:{
  mortar:{speed:165,angle:78},
  gun:{speed:330,angle:42},
  air:{speed:250,angle:35}
 },
 /* How far up a round is still worth drawing. Above this it is a dot in an empty sky; below
    it, it is the last third of a second of a mortar bomb's flight, which is the part that
    matters to anybody underneath. */
 visibleFrom:70,
 /* Aircraft delivery. A ground-attack pass is flown at low level in a shallow dive and the
    stores are released short of the target, not dropped on top of it. */
 air:{altitude:135,dive:16,release:1.15}
};
S.ordnanceModel=ORD;
/* (7.264) the marker and the streak drawn along a round's own path (support-ui.js, ordnance-fx.js); off, straight up, as before */
const MARK=S.descentMarkModel||(S.descentMarkModel={on:true});if(MARK.on===undefined)MARK.on=true;

/* ---- rocket motors --------------------------------------------------------------------- */

P.shoot=function(u     ,target     ){
 const before=this.projectiles.length;
 baseShoot.call(this,u,target);
 if(this.projectiles.length<=before)return;
 this.lightMotor(u,this.projectiles[this.projectiles.length-1]);
};
/* (Sparks) Its motor, set to light a moment after it leaves the tube. The player's hands fire past the wrap above (possess.ts
   playerFire goes straight to the round), so his rockets had no motor: an RPG-7's left at 115 m/s, only slowed, and fell
   where everybody else's went on to 294. They are given it here too, and his sight is laid for it (rocketHold, below). */
P.lightMotor=function(u     ,p     ){
 const motor=p&&p.kind==='rocket'?ORD.motors[u.weaponId]:null;
 if(motor)p.motor={to:motor.to,burn:motor.burn,startAt:this.time+motor.delay,spent:0,fin:motor.fin,lead:motor.delay};
};

/* (7.33) THE SIGHT IS GRADUATED FOR THE ROCKET'S OWN FLIGHT. The lay (sim.ts laySolution) held over for a round that
   leaves at the launcher's speed and only slows: for the RPG-7, 115 m/s, a flight of 1.84 s to 200 m and a holdover of
   9 m/s up. The grenade's sustainer takes it to 294 m/s within half a second, the flight is 0.9 s, and every grenade
   laid like that went over a man at 200 m by ten metres. A launcher's sight (the PGO-7's range scale, the Carl Gustaf's)
   is marked for the real flight, so the holdover is found here the way the fire computers find theirs: the round flown
   forward by the battle's own rule (CinderFlight.flight: the motor, gravity, the drag) and the climb that brings it back
   to its line at the range he judges, by the secant. It is handed to the lay as the flight time that climb stands for,
   h = g T / 2 (c.tof), so the lay's own range error still works on it. Switched off, as it was. */
const SIGHT=S.rocketSightModel||(S.rocketSightModel={on:true,stats:{laid:0}});
function rocketHold(motor     ,speed     ,drag     ,d     ){
 const FL=globalThis.CinderFlight;if(!FL||!FL.flight)return 0;
 const m={to:motor.to,burn:motor.burn,startAt:motor.delay,spent:0,fin:motor.fin,lead:motor.delay};
 const at=(h     )=>{let px=0;const end=FL.flight(null,[0,0,0],[speed,0,h],drag,m,1/30,8,(o     )=>{if(o.x>=d){o.stopK=(d-px)/((o.x-px)||1);return true;}px=o.x;return false;},true);return end.x>=d-1e-6?end.z:-1e3;};
 let h0=0,z0=at(0),h1=.5*9.81*d/speed,z1=at(h1);
 for(let i=0;i<6&&Math.abs(z1)>.005;i++){const h2=h1-z1*(h1-h0)/((z1-z0)||1e-9);h0=h1;z0=z1;h1=h2;z1=at(h1);}
 return h1;
}
/* the climb (m/s) that brings a launcher's rocket back to its line d metres out; 0 for a weapon with no motor (possess.ts) */
S.rocketHold=(id     ,speed     ,drag     ,d     )=>ORD.motors[id]&&SIGHT.on===true?rocketHold(ORD.motors[id],speed,drag,d):0;
const baseLay=P.laySolution;
P.laySolution=function(u     ,target     ,c     ){
 const motor=c&&c.isRocket&&SIGHT.on===true&&u&&ORD.motors[u.weaponId];
 if(motor&&!(c.tof>0)&&c.d>1&&c.speed>1){const h=rocketHold(motor,c.speed,c.spec&&c.spec.drag||0,c.d);if(h>0){c.tof=2*h/9.81;SIGHT.stats.laid++;}}
 return baseLay.call(this,u,target,c);
};

P.updateProjectiles=function(dt     ){
 // The sustainer runs before the integrator moves anything, so the acceleration is applied
 // over the same step the round travels.
 for(const p of this.projectiles){
  const m=p.motor;
  if(!m||m.spent>=m.burn||this.time<m.startAt)continue;
  /* (7.33) by the one rule every rocket's motor runs by (flight.ts thrustThrough): pushed along its body, which its
     fins swing into the air flowing past it, so in a crosswind it turns into the wind and drifts upwind while it burns */
  const FL=globalThis.CinderFlight;
  if(FL&&FL.thrustThrough){
   const A=globalThis.CinderAir,W=S.roundWindModel,w=W&&W.on&&A&&A.wind&&this.wind&&(this.wind.x||this.wind.y)?A.wind(this,p.x,p.y,p.z,this.time):null;
   const before=m.spent;FL.thrustThrough(p,w,m,dt);if(m.spent===before)continue;
   const v=Math.hypot(p.vx,p.vy,p.vz);if(v<1)continue;
   if(p.mass)p.energy=.5*p.mass*v*v;
  }else{
  const burn=Math.min(dt,m.burn-m.spent);
  m.spent+=burn;
  const speed=Math.hypot(p.vx,p.vy,p.vz);
  if(speed<1)continue;
  const wanted=Math.min(m.to,speed+(m.to-speed)*(burn/Math.max(.05,m.burn-m.spent+burn)));
  const f=wanted/speed;
  p.vx*=f;p.vy*=f;p.vz*=f;
  if(p.mass)p.energy=.5*p.mass*wanted*wanted;}
  // A burning motor leaves something behind it, which is how anybody spots a launch.
  if(this.effects&&this.tick%2===0)
   this.effects.push({x:p.x,y:p.y,z:p.z,type:'motor',life:.5,max:.5});
 }
 if(baseUpdateProjectiles)baseUpdateProjectiles.call(this,dt);
};

/* ---- shells with a descent -------------------------------------------------------------- */

P.setup=function(){
 baseSetup.call(this);
 this.descending=[];
};

/* A scheduled round becomes an object with a trajectory. `at` is still when it lands — the
   mission logic upstream depends on that and there is no reason to change it — but the round
   now knows how fast it is coming down, from what bearing, and therefore where it is at any
   moment before it arrives. */
P.scheduleShell=function(mission     ,point     ,scale     ){
 const tof=baseSchedule.call(this,mission,point,scale);
 const shell=this.incoming[this.incoming.length-1];
 if(!shell)return tof;
 const d=ORD.descent[shell.kind]||ORD.descent.mortar;
 /* Bearing: a round comes in from the direction of the battery that fired it, which is the
    only part of a gun's position an infantryman ever learns. (7.264) The bearing is the way
    BACK along its path, from where it lands towards the battery, as shells.js gives it and as
    shellPosition reads it: battery-to-target here put the round on the far side of its target,
    flying home. */
 const battery=this.support?.[shell.team]?.battery;
 const bearing=battery?CinderDMath.atan2(battery.y-shell.y,battery.x-shell.x):this.random()*Math.PI*2;
 shell.descent={speed:d.speed,angle:d.angle*Math.PI/180,bearing};
 /* When it becomes audible on the ground underneath it. A subsonic bomb's noise runs ahead of
    it and arrives with a margin; a supersonic shell's does not, and the warning collapses to
    the fraction of a second between the shock arriving and the round. This is the difference
    between the two kinds of shelling and it should not be a constant. */
 const heard=900;                                        // slant range at which flight noise carries
 const flight=heard/d.speed;                             // time the round takes to cover it
 /* (its noise's speed the battle's own air's, at the middle of the last 900 m of its fall over where it lands: The air
    aloft 7.38; the constant with S.oneAirModel off) */
 const cS=root.CinderAir&&root.CinderAir.soundAt?root.CinderAir.soundAt(this,(this.heightAt?this.heightAt(shell.x,shell.y)||0:0)+450*CinderDMath.sin(shell.descent.angle)):null;
 const sound=heard/(cS||SOUND_SPEED);                    // time its noise takes to cover it
 shell.whistleAt=shell.at-Math.max(.25,flight-sound);
 shell.whistled=false;
 return tof;
};

/* Where a round in the air is now. Derived from the impact point and the descent rather than
   integrated, because a shell fired from four kilometres away spends most of its flight off
   the map and there is nothing to collide with up there. Returns null while it is too high to
   be worth drawing, unless `all` (7.264: the marker and the ear want where it is at any height).
   (7.264) On its arc: the round's state where it lands (its speed, its descent angle, its bearing)
   run back in time under gravity, z = v sin(a) t - g t^2 / 2 over where it lands, t the time it
   has left. The straight line it was drawn on is the arc's tangent at the ground: the same within
   a metre over the last third of a second, which is all that was drawn, and 120 m too high five
   seconds out, which the ear hears (rush.js). The drag the shell met on the way is not run back
   (EST). With it, its velocity. */
P.shellPosition=function(shell     ,time     ,all      ){
 if(!shell.descent)return null;
 const remaining=shell.at-(time===undefined||time===null?this.time:time);
 if(remaining<=0)return null;
 const f=this.shellArc(shell),o     ={};
 f(shell.at-remaining,o);
 if(o.h>ORD.visibleFrom&&!all)return null;
 return{x:o.x,y:o.y,z:o.z,vx:o.vx,vy:o.vy,vz:o.vz,speed:shell.descent.speed,kind:shell.kind,scale:shell.scale};
};
/* (7.264) The arc itself, its constants worked once, for whoever asks for it many times over (rush.js hears it moment
   by moment, sixteen thousand times a second of flight): at(time, out) puts where the round is at that battle time
   (x, y, z, its height over where it lands h, its velocity), and says whether it is still in the air. shellPosition is
   this, asked once. */
P.shellArc=function(shell     ){
 const D=shell.descent;if(!D)return null;
 const sa=CinderDMath.sin(D.angle),ca=CinderDMath.cos(D.angle),cb=CinderDMath.cos(D.bearing),sb=CinderDMath.sin(D.bearing);
 const g=this.heightAt?.(shell.x,shell.y)||0,v=D.speed,X=shell.x,Y=shell.y,T=shell.at,vh=ca*v,vx=-cb*vh,vy=-sb*vh;
 return function(time        ,out     ){
  const t=T-time,left=t>0?t:0,back=vh*left,h=Math.max(0,sa*v*left-4.905*left*left);
  out.x=X+cb*back;out.y=Y+sb*back;out.z=g+h;out.h=h;out.vx=vx;out.vy=vy;out.vz=-sa*v+9.81*left;
  return t>0;
 };
};

/* (7.264) A round put in the air with no descent (the landing's guns and ships, its fire plan:
   landing.js, landing-fires.js push their rounds straight into the list) comes down as its kind
   does, from the side that fired it: from its gun where the round knows it (`from`), else its
   side's battery, else straight back towards its side's own edge. Given in the step, so a battle
   fought headless has the same rounds as one watched. No dice: where a side's guns are is not
   chance. */
function giveDescent(sim     ,shell     ){
 const d=ORD.descent[shell.kind]||ORD.descent.gun;
 const battery=shell.from||sim.support?.[shell.team]?.battery;
 let bx,by;
 if(battery){bx=battery.x;by=battery.y;}
 else{const base=sim.bases&&sim.bases[shell.team];bx=base!=null&&base>sim.map.w/2?sim.map.w+4000:-4000;by=shell.y;}
 shell.descent={speed:d.speed,angle:d.angle*Math.PI/180,bearing:CinderDMath.atan2(by-shell.y,bx-shell.x),given:true};
}
ORD.giveDescent=giveDescent;
const baseUpdateFS=P.updateFireSupport;
if(baseUpdateFS)P.updateFireSupport=function(dt     ){
 for(const shell of this.incoming||[])if(!shell.descent)giveDescent(this,shell);
 return baseUpdateFS.call(this,dt);
};

/* Every round currently low enough to see, for the renderer, with its velocity (7.264: a streak
   is drawn along where it is going, not straight up). Read-only. */
P.shellsInFlight=function(){
 const out=[];
 for(const shell of this.incoming||[]){
  const at=this.shellPosition(shell);
  if(at)out.push(at);
 }
 for(const store of this.descending||[])out.push({x:store.x,y:store.y,z:store.z,vx:store.vx,vy:store.vy,vz:store.vz,
  speed:Math.hypot(store.vx,store.vy,store.vz),kind:'bomb',scale:store.scale});
 return out;
};

/* ---- aircraft delivery ------------------------------------------------------------------- */

/* A pass is flown, not teleported over. The aircraft now has an altitude and a dive angle, and
   its stores are released far enough short that they arrive on the target — which is why a
   gun run looks like the aircraft is shooting at the ground in front of the target and then
   pulling away over it, rather than dropping bursts vertically beneath itself. */
P.launchAircraft=function(mission     ){
 baseLaunchAir.call(this,mission);
 const plane=this.aircraft[this.aircraft.length-1];
 if(!plane)return;
 plane.z=(this.heightAt?.(plane.target.x,plane.target.y)||0)+ORD.air.altitude;
 plane.dive=ORD.air.dive*Math.PI/180;
 /* Release range: solve the ballistic fall from the release altitude with the aircraft's own
    velocity vector, which is what decides how short the pilot has to come in.

    z(t) = z0 + vz·t − ½g·t², so the root that matters is t = [vz + √(vz² + 2g·z0)] / g. With a
    DOWNWARD vz that is the shorter of the two roots, and getting the sign wrong turns a two
    and a half second fall into an eleven second one — which put the release two kilometres
    short and the stores off the map. */
 const vz=-CinderDMath.sin(plane.dive)*plane.speed,vh=CinderDMath.cos(plane.dive)*plane.speed;
 const fall=(vz+Math.sqrt(vz*vz+19.62*plane.z))/9.81;
 plane.releaseAt=vh*fall*ORD.air.release;
};

P.updateAircraft=function(dt     ){
 /* The base pass releases when the aircraft is inside 210 m and bursts a round every 0.32 s
    directly at the aim point. Both are replaced: the release range is the ballistic one, and a
    released store is a projectile that falls. Stores already in the air are stepped whether or
    not the aircraft that dropped them is still on the map. */
 const live=[];
 for(const plane of this.aircraft||[]){
  const mission=this.missionById(plane.mission);
  if(plane.releaseAt===undefined)plane.releaseAt=210;
  /* The dive starts on the run in, not two kilometres out. */
  const range=dist(plane,plane.target);
  const ground=this.heightAt?.(plane.target.x,plane.target.y)||0;
  if(range<plane.releaseAt*2.5&&!plane.released&&!plane.aborted)
   plane.z=Math.max(ground+45,(plane.z||ORD.air.altitude)-CinderDMath.sin(plane.dive||0)*plane.speed*dt);
  const vz=-CinderDMath.sin(plane.dive||0)*plane.speed,vh=CinderDMath.cos(plane.dive||0)*plane.speed;
  const fall=(vz+Math.sqrt(vz*vz+19.62*Math.max(1,plane.z-ground)))/9.81;
  plane.releaseAt=vh*fall+vh*.12*(S.supportAssets.air.effect-1)/2;
  plane.x+=CinderDMath.cos(plane.angle)*plane.speed*dt;
  plane.y+=CinderDMath.sin(plane.angle)*plane.speed*dt;
  const d=range;
  if(this.tick%10===0)this.sound('support-aircraft',{id:plane.id,x:plane.x,y:plane.y,z:plane.z,volume:1,
   angle:plane.angle,speed:plane.speed});
  const asset=S.supportAssets.air;
  if(!plane.released&&!plane.aborted&&d<plane.releaseAt){
   const observer=mission&&this.unitById(mission.observer),link=observer?.alive&&observer.radio&&(observer.radioBattery??1)>=.1;
   const danger=mission&&!mission.dangerClose&&this.dangerClose(plane.team,plane.target,'air');
   if(!mission||!link||danger){plane.aborted=true;if(mission){mission.state='ABORTED';mission.abortReason=danger?'Friendlies in the target area':'Observer radio lost';this.airCall(mission,'ABORT. '+(danger?'FRIENDLIES IN THE TARGET AREA.':'UNABLE TO CONTACT OBSERVER.'),'flash');}}
   else{plane.released=true;mission.state='ATTACK';this.airCall(mission,'IN HOT.');
    this.sound('support-gunrun',{x:plane.x,y:plane.y,z:plane.z,volume:1,angle:plane.angle});}
  }
  if(plane.released&&plane.rounds<asset.effect&&this.time>=plane.nextAt){
   plane.nextAt=this.time+.12;
   const spread=asset.effectSpread;
   this.descending.push({
    x:plane.x,y:plane.y,z:plane.z,
    vx:CinderDMath.cos(plane.angle)*CinderDMath.cos(plane.dive||0)*plane.speed+(this.random()-.5)*spread,
    vy:CinderDMath.sin(plane.angle)*CinderDMath.cos(plane.dive||0)*plane.speed+(this.random()-.5)*spread,
    vz:-CinderDMath.sin(plane.dive||0)*plane.speed,
    scale:asset.blast,team:plane.team,mission:mission?mission.id:null
   });
   plane.rounds++;
   if(mission)mission.rounds=plane.rounds;
   if(plane.rounds===asset.effect&&mission){mission.state='EGRESS';this.airCall(mission,'WEAPONS AWAY. OFF TARGET.');}
  }
  // Away, climbing, and off the map.
  if((plane.released||plane.aborted)&&d>420)plane.z+=CinderDMath.sin(plane.dive||0)*plane.speed*dt*.6;
  if(plane.x<-900||plane.x>this.map.w+900||plane.y<-900||plane.y>this.map.h+900){if(mission){mission.state='COMPLETE';this.airCall(mission,'RETURNING TO BASE.');}continue;}
  live.push(plane);
 }
 if(this.aircraft)this.aircraft=live;

 // Stores in the air. Ordinary ballistics; they burst on the ground.
 const stillFalling=[];
 for(const store of this.descending||[]){
  store.vz-=9.81*dt;
  store.x+=store.vx*dt;store.y+=store.vy*dt;store.z+=store.vz*dt;
  const ground=this.heightAt?.(store.x,store.y)||0;
  if(store.z<=ground){
   if(store.x>=0&&store.x<=this.map.w&&store.y>=0&&store.y<=this.map.h){
    const at={x:store.x,y:store.y,z:ground+.4,blastScale:store.scale,owner:null,team:store.team,supportKind:'air',fall:{vx:store.vx,vy:store.vy,vz:store.vz}};
    /* (Bursts) its fuze, set for what its mission was flown against (fuzes.js) */
    this.blast(CinderSim.Simulation.fuzeBurst?CinderSim.Simulation.fuzeBurst(this,store,at,'bomb'):at);
   }
   continue;
  }
  /* A store released outside the map is still coming towards it — that is the whole point of
     releasing short — so the bound has to be the aircraft's approach, not the map edge. */
  if(store.x<-500||store.x>this.map.w+500||store.y<-500||store.y>this.map.h+500)continue;
  stillFalling.push(store);
 }
 this.descending=stillFalling;
};

if(typeof module!=='undefined'&&module.exports)module.exports=ORD;
})(typeof globalThis!=='undefined'?globalThis:this);
