/* GENERATED from src/paratroopers.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Putting men onto ground nobody is holding, by dropping them out of an aeroplane.

   Everything else in this simulation arrives by walking or by lorry, which means it arrives
   from a direction the other side is expecting. An airborne insertion is the one way a force
   can appear somewhere it has no business being — behind the position, on the flank, on the
   objective itself — and the reason it is not simply better than walking is everything that
   happens between the aircraft and the ground.

   The whole of it is the vulnerability:

     THE RUN-IN    The aircraft flies a straight line at low level over ground that may have
                   people on it. It cannot manoeuvre while the stick is going out.
     THE STICK     Men leave one at a time, about half a second apart, so a stick of ten is
                   strung out over three or four hundred metres of ground. They do not land
                   together and they were never going to.
     THE DESCENT   Twenty-odd seconds under canopy from a hundred and thirty metres, coming
                   down at five and a half metres a second, drifting with whatever the wind is
                   doing. A man under a canopy cannot take cover, cannot shoot, and cannot stop
                   descending. He is the most helpless thing on this battlefield and everybody
                   can see him.
     THE LANDING   He hits the ground at the descent rate plus whatever the wind has added.
                   Most men land, roll and stand up. Some land badly — an ankle, a knee, a
                   back — and a man who lands on a building or in wire lands much worse.
     THE RALLY     He is on the ground in a harness with his weapon stowed. Getting out of it,
                   getting the weapon into his hands and finding anybody else takes the better
                   part of a minute, and for that minute the stick is a scattering of
                   individuals rather than a section.

   A man under canopy is hit by ordinary bullets from the ordinary ballistics model — his
   hit boxes are simply where he is, which is up — so being shot on the way down is the same
   event as being shot anywhere else. That is the correct answer and it is a grim one.

   Descent rates, stick intervals and landing injury rates are plausible figures for a static-
   line drop rather than measurements, and the landing-injury model is a gameplay one. */
(function(root){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const baseSetup=P.setup,baseStep=P.step,baseBodyVolumes=P.bodyVolumes,baseThink=P.thinkUnit,
      baseShoot=P.shoot,baseMovement=P.movementFactor;

const AIR={
 altitude:130,                 // metres above the drop zone
 descent:5.5,                  // metres per second under canopy
 openAfter:2.2,                // seconds of free fall before the canopy takes
 freefall:22,                  // metres per second before it does
 /* A drop is flown at the slowest speed the airframe will hold, and the men go out as fast as
    the door allows, because every tenth of a second between them is another eighteen metres of
    ground the stick is spread over. Ten men at this interval and this speed occupy about a
    hundred and sixty metres — which on the small maps this simulation fights on is most of the
    width of the battlefield, and is why a drop scatters a section. */
 stickInterval:.4,             // seconds between men leaving the door
 runInSpeed:45,                // the aircraft is slow and straight while the stick is going out
 runInFrom:620,                // how far out it starts its run
 /* Scatter. Along the run-in it is simply where each man left the door; across it, it is the
    wind and the fact that nobody steers a round canopy very well. */
 acrossScatter:14,
 /* How many men one aircraft puts out in one pass. Six is ninety metres of stick, which on a
    map this size is a drop zone rather than the whole battlefield; a larger element goes in as
    a second pass half a minute behind the first, which is what a formation with two aircraft
    actually does. */
 perPass:6,
 passInterval:26,
 /* Landing. `injury` is the chance a man is hurt at all; most of those are an ankle and he
    fights on with it. Landing on something is much worse than landing on grass. */
 injury:.09,
 badLanding:.28,               // of injuries, the ones that put him out of the fight
 onObstacle:2.6,               // multiplier when he comes down on a building or in wire
 /* The rally. Out of the harness, weapon out, and moving to whoever else is nearby. */
 rally:[22,48],
 rallyRadius:40,
 /* The aircraft. It is a real object with a real height and it can be engaged. */
 airframe:{w:16,d:3.4,h:3.6}
};
S.airborneModel=AIR;

/* ---- asking for a drop ------------------------------------------------------------------------ */

P.setup=function(){
 baseSetup.call(this);
 this.airborne={aircraft:[],dropped:0,requested:0,available:0,sticks:[]};
 const settings=S.settings||{};
 const spec=settings.airborne;
 if(spec&&spec.count>0)this.airborne.available=spec.count;
 /* A generated operation can hold a section back as well. The count came only from a campaign,
    which meant the whole capability was unreachable in the modes a player opens first: the
    button hid itself and there was no way to make it appear. The campaign's own setting wins
    when there is one, because there the men are specific men off the roster.
    The number comes in with the settings: launchOperation reads the setup form's AIRBORNE ELEMENT into
    airborneHeld. It used to be read off the page here, at setup, which a battle run anywhere but the page
    cannot do, and which gave the depot's exercises and the drills a held section whatever their own settings
    said (they ask for airborneHeld:0) whenever the form had one chosen (Engine 6.0). */
 else if(!spec){
  const held=Number(settings.airborneHeld||0);
  if(held>0)this.airborne.available=held;
 }
};

/* Whether a drop can be asked for at all, and why not if it cannot. The campaign gates this on
   owning an airstrip; a sandbox gates it on the setting. */
P.canDrop=function(team     ){
 if(team!==0)return'Only the company may call for a drop.';
 if(!this.airborne||this.airborne.available<=0)return'No airborne element is available.';
 if(this.aftermath)return'The operation is over.';
 return null;
};

/* One drop: an aircraft, a run-in along an axis, and a stick of men who leave one at a time.
   `at` is the drop zone — the point the leading man is aimed at, not where everybody lands. */
P.requestDrop=function(team     ,at     ,count     ){
 const refusal=this.canDrop(team);
 if(refusal)return refusal;
 const state=this.airborne;
 const men=Math.min(count||state.available,state.available);
 if(men<=0)return'Nobody left to drop.';
 /* More than one aircraft-load goes in as successive passes. Putting twenty men out of one
    door in one run spreads them over three hundred metres of ground, which is not a drop zone,
    it is a line of men walking towards each other. */
 if(men>AIR.perPass){
  let sent=0,delay=0,first=null;
  while(sent<men){
   const lot=Math.min(AIR.perPass,men-sent);
   const result=this.launchStick(team,at,lot,delay);
   if(typeof result==='string')return sent?null:result;
   first=first||result;
   sent+=lot;delay+=AIR.passInterval;
  }
  return null;
 }
 /* The contract everywhere in this simulation: null when it happened, a sentence when it did
    not. `launchStick` hands back the aircraft because the multi-pass path needs it. */
 const result=this.launchStick(team,at,men,0);
 return typeof result==='string'?result:null;
};

P.launchStick=function(team     ,at     ,men     ,delay     ){
 const state=this.airborne;

 /* The run-in. It comes in from our own side of the field, because an aircraft that crosses the
    whole position to reach the drop zone is an aircraft that gets shot at for the whole width
    of it. */
 const base=this.bases?this.bases[team]:4;
 const axis=CinderDMath.atan2(at.y-(this.map.h/2),at.x-base);
 const aircraft={
  id:'para-'+(++state.requested),
  team,
  x:at.x-CinderDMath.cos(axis)*AIR.runInFrom,
  y:at.y-CinderDMath.sin(axis)*AIR.runInFrom,
  z:AIR.altitude,
  angle:axis,speed:AIR.runInSpeed,
  dz:{x:at.x,y:at.y},
  remaining:men,nextAt:0,state:'RUN-IN',
  stickLength:Math.max(0,(men-1))*AIR.stickInterval*AIR.runInSpeed,
  stick:[]
 };
 /* A later pass starts further out, so it arrives behind the one in front of it. */
 if(delay){
  aircraft.x-=CinderDMath.cos(axis)*AIR.runInSpeed*delay;
  aircraft.y-=CinderDMath.sin(axis)*AIR.runInSpeed*delay;
 }
 state.aircraft.push(aircraft);
 state.available-=men;
 if(delay)return aircraft;
 this.log('AIRBORNE','A stick of '+men+' is running in on grid '+
  (this.gridOf?this.gridOf(at):Math.round(at.x)+','+Math.round(at.y))+'.');
 this.commandEvent?.(team,'ORDER','AIRBORNE INSERTION RUNNING IN. MARK THE DROP ZONE, OUT');
 this.sound?.('support-aircraft',{x:aircraft.x,y:aircraft.y,volume:1,angle:axis,speed:aircraft.speed});
 return aircraft;
};

/* ---- the men in the air ------------------------------------------------------------------------- */

/* A man who has just left the door. He is an ordinary soldier of the company — the campaign's
   own man if this is a campaign — put into the air rather than onto the start line. */
P.jumpOne=function(aircraft     ,index     ){
 const team=aircraft.team;
 /* Take a man who is being held back for the drop if there is one, and otherwise make a new
    one. The campaign hands its airborne section over this way. */
 let u=this.units.find((v     )=>v.airborneReserve&&v.team===team&&!v.jump&&!v.dead);
 if(!u){
  u=this.newInfantry(team,index%5===0?'MG':index%4===0?'MEDIC':'RIFLE',
   (team?'RED':'BLUE')+' AIRBORNE',{x:aircraft.x,y:aircraft.y});
 }
 u.airborneReserve=false;
 u.editorRemoved=false;
 u.alive=true;u.dead=false;
 u.x=aircraft.x;u.y=aircraft.y;u.z=aircraft.z;CinderSim.menMoved();
 /* Across the run-in he goes where the wind takes him; along it, where he left the door. */
 const across=aircraft.angle+Math.PI/2;
 const spread=(this.random()-.5)*2*AIR.acrossScatter;
 u.x+=CinderDMath.cos(across)*spread;
 u.y+=CinderDMath.sin(across)*spread;
 u.inAir=true;
 u.jump={
  state:'FREEFALL',
  vz:-AIR.freefall,
  opensAt:this.time+AIR.openAfter,
  from:aircraft.id,
  left:this.time
 };
 u.path=[];u.goal=null;u.posture='stand';u.roe='hold';u.manual=true;
 u.intent='Under canopy';
 return u;
};

P.updateAirborne=function(dt     ){
 const state=this.airborne;
 if(!state)return;
 const wind=this.wind||{x:0,y:0};

 /* The aircraft. Straight and level while the stick is going out, and away afterwards. */
 const live=[];
 for(const aircraft of state.aircraft){
  aircraft.x+=CinderDMath.cos(aircraft.angle)*aircraft.speed*dt;
  aircraft.y+=CinderDMath.sin(aircraft.angle)*aircraft.speed*dt;
  const range=dist(aircraft,aircraft.dz);
  /* Green light half a stick-length short, so the stick straddles the drop zone rather than
     starting at it and running off the far edge of the map. */
  if(aircraft.state==='RUN-IN'&&range<aircraft.stickLength/2+aircraft.speed*.2){
   aircraft.state='DROPPING';
   this.log('AIRBORNE','Green light. The stick is going out.');
  }
  if(aircraft.state==='DROPPING'&&aircraft.remaining>0&&this.time>=aircraft.nextAt){
   aircraft.nextAt=this.time+AIR.stickInterval;
   const u=this.jumpOne(aircraft,aircraft.stick.length);
   aircraft.stick.push(u.id);
   aircraft.remaining--;
   state.dropped++;
   if(!aircraft.remaining)aircraft.state='AWAY';
  }
  if(this.tick%12===0)this.sound?.('support-aircraft',
   {x:aircraft.x,y:aircraft.y,volume:.9,angle:aircraft.angle,speed:aircraft.speed});
  /* An aircraft is dropped from the list when it has finished and left, not when it is far
     from the map — a second pass starts more than a kilometre out on purpose, and culling on
     distance alone deleted it before it ever arrived. */
  const done=aircraft.remaining<=0;
  const off=done&&(aircraft.x<-900||aircraft.x>this.map.w+900||
                   aircraft.y<-900||aircraft.y>this.map.h+900);
  const lost=range>6000;
  if(!off&&!lost)live.push(aircraft);
 }
 state.aircraft=live;

 /* The men. Free fall, then canopy, then the ground. */
 for(const u of this.units){
  const jump=u.jump;
  if(!jump||u.dead)continue;
  if(jump.state==='DOWN')continue;
  const ground=this.heightAt?.(u.x,u.y)||0;

  if(jump.state==='FREEFALL'){
   jump.vz=-AIR.freefall;
   if(this.time>=jump.opensAt){
    jump.state='CANOPY';
    jump.vz=-AIR.descent;
    u.intent='Canopy open, coming down';
   }
  }
  /* Under canopy he drifts with the wind and has no say in it. A round canopy is steerable
     enough to face into the wind and no more.
     (One air, 7.38) He comes down at the speed at which the canopy's drag holds his weight,
     v = sqrt(2 m g / (rho Cd A)): the descent figure is that at sea level on a standard day,
     and in the battle's own air (air.ts airOf) it goes as the root of sea level's density
     over the air's where he is: 3 % faster over a field 700 m up, 5 % slower on a morning
     at -15 C by the sea. With S.oneAirModel off, the figure as it stands. */
  if(jump.state==='CANOPY'){
   const A=globalThis.CinderAir;
   jump.vz=-AIR.descent/(A&&A.sigmaOf?Math.sqrt(A.sigmaOf(this,u.z||0)):1);
   u.x=clamp(u.x+wind.x*dt*.9,1,this.map.w-1);
   u.y=clamp(u.y+wind.y*dt*.9,1,this.map.h-1);
   u.angle=CinderDMath.atan2(-wind.y||1,-wind.x||0);
  }
  u.z=(u.z||0)+jump.vz*dt;

  if(u.z<=ground){
   u.z=ground;
   this.landOne(u,jump,Math.abs(jump.vz));
  }
 }
};

/* Hitting the ground. Most men get up. */
P.landOne=function(u     ,jump     ,speed     ){
 jump.state='DOWN';
 jump.landedAt=this.time;
 u.inAir=false;
 u.z=this.heightAt?.(u.x,u.y)||0;

 /* What he landed on. A building, a wall or wire is a much worse landing than a field, and
    there is nothing he could have done about it. */
 const onto=this.blocked(u.x,u.y,.4);
 const hazard=onto?AIR.onObstacle:1;
 const chance=AIR.injury*hazard*(speed/AIR.descent);
 const person=this.ensurePerson?.(u);
 if(this.random()<chance){
  const bad=this.random()<AIR.badLanding;
  /* An ankle or a knee, which is the classic parachute injury, and it is a leg wound — which
     the existing model already knows how to make expensive. */
  if(this.addWound)
   this.addWound(u,this.random()<.7?'legs':'chest',bad?1.1:.32,'blunt',speed*speed*22,null);
  u.intent=bad?'Landed badly and cannot stand':'Landed badly';
  this.log('AIRBORNE',(person?.name||'A man')+' came down '+(onto?'on a roof':'awkwardly')+
   ' and is hurt.');
 }

 /* Out of the harness, weapon out, rally. He is not a soldier again until this is done. */
 const rally=AIR.rally[0]+this.random()*(AIR.rally[1]-AIR.rally[0]);
 u.rallyUntil=this.time+rally*(onto?1.5:1);
 u.posture='prone';
 u.roe='hold';
 u.intent=u.intent&&u.intent.startsWith('Landed')?u.intent:'Down: out of the harness';
 if(!u.dead&&!u.incapacitated)u.suppression=clamp((u.suppression||0)+.2,0,1);
};

/* ---- once he is down ----------------------------------------------------------------------------- */

/* The rally. He gets his weapon out, stands up, and goes to whoever else of his is nearest —
   which is what turns a scattering of individuals back into something that can fight. */
P.updateRally=function(dt     ){
 for(const u of this.units){
  if(!u.rallyUntil||u.dead||u.inAir)continue;
  if(this.time<u.rallyUntil){
   u.path=[];u.roe='hold';
   u.intent=u.incapacitated?u.intent:'Out of the harness and rallying';
   continue;
  }
  // Done. He is an ordinary soldier again.
  u.rallyUntil=0;
  u.manual=false;
  u.roe='free';
  u.posture='crouch';
  u.jump=null;
  const friends=this.units.filter((v     )=>v!==u&&v.alive&&v.team===u.team&&!v.pw&&!v.inAir&&
   !v.rallyUntil&&dist(v,u)<AIR.rallyRadius);
  if(friends.length&&this.assignTactical){
   const to=friends.reduce((a     ,v     )=>!a||dist(u,v)<dist(u,a)?v:a,null);
   this.assignTactical(u,{x:to.x,y:to.y},'Rallying on the nearest of ours');
  }else u.intent='Rallied: no contact with anybody else';
 }
};

/* ---- how the rest of the simulation sees him -------------------------------------------------- */

/* His hit boxes are where he is, which is a hundred metres up. That makes a man under canopy a
   target for ordinary rifle fire through the ordinary ballistics, rather than a special case
   with its own chance-to-hit — which is both simpler and the correct answer. */
P.bodyVolumes=function(u     ){
 const boxes=baseBodyVolumes.call(this,u);
 if(!u.inAir||!u.z)return boxes;
 return boxes.map((box     )=>({...box,z:(box.z||0)+u.z}));
};

/* He cannot move, shoot, take cover or think while he is in the air or in the harness. */
P.movementFactor=function(u     ){
 if(u&&(u.inAir||(u.rallyUntil&&this.time<u.rallyUntil)))return 0;
 return baseMovement?baseMovement.call(this,u):1;
};
P.shoot=function(u     ,target     ){
 if(u&&!u.vehicle&&(u.inAir||(u.rallyUntil&&this.time<u.rallyUntil)))return;
 return baseShoot.call(this,u,target);
};
P.thinkUnit=function(u     ){
 if(u&&!u.dead&&(u.inAir||(u.rallyUntil&&this.time<u.rallyUntil))){
  this.perceive?.(u);
  u.path=[];
  return;
 }
 return baseThink.call(this,u);
};

P.step=function(dt     ){
 baseStep.call(this,dt);
 if(this.result)return;
 this.updateAirborne(dt);
 this.updateRally(dt);
};

/* What the interface wants to know. */
P.airborneStatus=function(){
 const state=this.airborne;
 if(!state)return null;
 const inAir=this.units.filter((u     )=>u.inAir&&!u.dead).length;
 const rallying=this.units.filter((u     )=>u.rallyUntil&&this.time<u.rallyUntil&&!u.dead).length;
 return{
  available:state.available,
  dropped:state.dropped,
  inAir,rallying,
  aircraft:state.aircraft.map((a     )=>({x:a.x,y:a.y,z:a.z,angle:a.angle,state:a.state,
   remaining:a.remaining}))
 };
};

if(typeof module!=='undefined'&&module.exports)module.exports=AIR;
})(typeof globalThis!=='undefined'?globalThis:this);
