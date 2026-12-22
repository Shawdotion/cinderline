/* GENERATED from src/trucks.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Soft-skin transport: the truck as a vehicle rather than a delivery animation.

   Until now a transport was a 260-point steel box. Rifle fire took it two tenths of a point
   at a time, so a truck could sit in the open for a whole operation being shot at and arrive
   intact — and nobody shot at it anyway, because perception only ever looked at infantry and
   armour. That is exactly the damage-sponge failure the armour model was written to remove,
   one file later.

   A truck is not armour and is not a sponge. Its body is about a millimetre and a half of
   sheet steel: a rifle round goes straight through both sides and what matters is only what
   it passed through on the way. So there are components — engine, radiator, fuel, tyres,
   steering, the driver, and whatever is in the back — and a hit resolves against the one it
   physically struck. `hp` survives purely as a readout, recomputed from the components, in
   the same way armor.js kept hull points as a number to print.

   What follows from that, rather than being scripted:
   - A radiator hit does nothing for a minute and then strands the truck.
   - Tyres cost speed, not life. A truck on four flat tyres still runs, slowly.
   - A fuel hit may not ignite. When it does, the fire is what kills the vehicle, and it kills
     it on a timer long enough for the men in the back to get out — which is why they debus
     the moment it is hit rather than riding it in.
   - Nothing "explodes on death". A brew-up is the fuel going up, and it is dangerous to
     anyone standing next to it and to nobody 20 m away.

   The wreck stays on the field and keeps blocking fire and sight, like every other wreck. */
(function(){
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const entity=P.entity,perceive=P.perceive,deliver=P.deliver,record=P.recordSurfaceImpact,
      resistance=P.materialResistance,convoys=P.updateConvoys,step=P.step;

/* Two bodies. Dimensions are the ones reinforcements.js already uses, so nothing about
   delivery routing changes; everything else is new. */
const CLASSES     ={
 truck:{key:'truck',name:'Field transport',w:5.5,d:2.5,h:2.6,
  cabFrom:.16,cabTo:.46,       // fraction of length, measured forward from the centre
  axles:[.34,-.18,-.34],speed:4.2,fuel:150,burn:[14,26]},
 lowloader:{key:'lowloader',name:'Low-loader',w:8,d:2.5,h:2.6,
  cabFrom:.24,cabTo:.47,
  axles:[.38,-.02,-.2,-.36],speed:3.2,fuel:260,burn:[18,34]}
};
S.truckClasses=CLASSES;
P.truckClass=function(t     ){return CLASSES[t&&t.truckClass]||(t&&t.w>7?CLASSES.lowloader:CLASSES.truck);};

/* Sheet steel, not plate. These are in the same budget units wounds.js uses — thickness in
   metres times a per-metre figure for the material — so they sit on the same scale as a brick
   wall (about 22 000) and a plank (about 225). A truck body is 1.5 mm of steel: 750, which a
   rifle round pays and keeps going. An engine block is the only thing on the vehicle that
   stops anything. */
const SHEET=750,GLASS=400,ENGINE=25000,WHEEL=2500;

P.ensureTruck=function(t     ){
 if(!t||t.systems)return t;
 const c=this.truckClass(t);
 t.truckClass=c.key;
 t.alive=t.hp>0;
 t.maxHp=t.maxHp||260;
 t.systems={engine:1,radiator:1,steering:1,fuel:1,cargo:1};
 t.tyres=c.axles.flatMap(()=>[1,1]);
 t.fuelLoad=c.fuel;
 t.fire=0;t.fireUntil=0;t.holes=0;
 t.driver={hit:0,able:true};
 t.impactHistory=t.impactHistory||[];
 return t;
};

/* (Speed 7.3, S.speedUpkeep) A man's id below S.Z_BASE is his place on the roll, and the lookups under this one
   (mounts.js, operations.js) hand back this.units[id] for it before anything else: fifteen hundred times a step in a
   battalion's fight, three calls deep. A place with nobody in it goes on down as before. */
const SU=S.speedUpkeep||(S.speedUpkeep={on:true});
P.entity=function(id     ){
 if(SU.on&&typeof id==='number'&&id<16777216){const u=this.units[id];if(u)return u;}
 return entity.call(this,id)||(this.transports||[]).find((t     )=>t.id===id);};

/* A truck in the open is a target, and until now nothing could see one. Certainty builds the
   same way it does for anything else; a 5.5 m vehicle is simply easier to see than a man. */
P.perceive=function(u     ){
 perceive.call(this,u);
 if(!u||u.vehicle||!this.transports||!this.transports.length||u.zombie)return;
 const elapsed=clamp(this.time-(u.truckLook??this.time-.4),0,1);u.truckLook=this.time;
 u.spotted??={};
 for(const t of this.transports){
  if(t.team===u.team||t.departed)continue;
  if(t.hp<=0){delete u.spotted[t.id];continue;}       // a wreck is scenery, not a contact
  const range=520*this.visibility*1.6*(this.lightFactor&&(this.hasLocalLight?this.hasLocalLight():this.flares&&this.flares.length)?this.lightFactor(t):1),clear=dist(u,t)<range&&this.sight(u,t);
  let certainty=u.spotted[t.id]||0;
  certainty=clamp(certainty+(clear?elapsed*(this.observationFactor?.(u)||1)/(.3+dist(u,t)/220):-elapsed*.8),0,1);
  /* (Drift 7.40.3) written down with what it was, for experience.js's scanning drift (weapons.js perceive says why) */
  if(this._grewFor===u&&this._grewLog)this._grewLog.push(t.id,u.spotted[t.id]||0);
  u.spotted[t.id]=certainty;
  if(clear&&certainty>=.9&&!u.seen.includes(t.id))u.seen.push(t.id);
 }
};

/* Where on the body a round arrived, in the truck's own frame: forward and side as fractions
   of length and width, height in metres above the ground under the vehicle. */
P.truckLocal=function(t     ,p     ){
 const c=this.truckClass(t),a=t.angle||0,dx=p.x-t.x,dy=p.y-t.y;
 return{
  forward:(dx*CinderDMath.cos(a)+dy*CinderDMath.sin(a))/Math.max(.1,c.w),        // -.5 .. .5
  side:(-dx*CinderDMath.sin(a)+dy*CinderDMath.cos(a))/Math.max(.1,c.d),
  height:p.z-(this.heightAt?.(t.x,t.y)||0)
 };
};
P.truckRegion=function(t     ,p     ){
 const c=this.truckClass(t),L=this.truckLocal(t,p);
 if(L.height<.62)return c.axles.some((ax     )=>Math.abs(L.forward-ax)<.09)?'tyre':'running';
 if(L.forward>c.cabTo)return L.height>1.5?'radiator':'engine';
 if(L.forward>c.cabFrom)return L.height>1.75?'glass':'cab';
 if(Math.abs(L.side)>.34&&L.forward<-.02&&L.forward>-.3&&L.height<1.35)return'fuel';
 return'cargo';
};
/* Which wheel: the nearest axle, and the side the round came in on. */
P.truckTyre=function(t     ,p     ){
 const c=this.truckClass(t),L=this.truckLocal(t,p);
 let axle=0,best=Infinity;
 c.axles.forEach((ax     ,i     )=>{const d=Math.abs(L.forward-ax);if(d<best){best=d;axle=i;}});
 return clamp(axle*2+(L.side>0?1:0),0,t.tyres.length-1);
};

/* One hit. Called from the generic surface path, before the shared hp decrement, which is why
   `hp` is recomputed from the components afterwards rather than being trusted. */
P.truckImpact=function(t     ,p     ,hit     ){
 this.ensureTruck(t);
 if(t.hp<=0)return null;
 const region=this.truckRegion(t,p,hit),energy=Math.max(0,p.energy||0);
 const c=this.truckClass(t);
 const heavy=energy>9000,frag=p.kind==='fragment';
 t.holes++;
 const outcome     ={region,energy:Math.round(energy),time:this.time,effects:[],at:this.vehicleLocal?this.vehicleLocal(t,p.x,p.y,p.z):null};
 const hurt=(system     ,amount     )=>{t.systems[system]=clamp(t.systems[system]-amount,0,1);};

 if(region==='tyre'||region==='running'){
  if(region==='tyre'){
   const idx=this.truckTyre(t,p);
   if(t.tyres[idx]>.2){t.tyres[idx]=0;outcome.effects.push('tyre deflated');}
  }else hurt('steering',energy>3000?.4:.08);
 }else if(region==='engine'){
  // The block stops most of what hits it; what gets past it wrecks accessories.
  const through=energy>4000;
  hurt('engine',through?.55:.12);
  outcome.effects.push(through?'powerpack perforated':'engine casing struck');
 }else if(region==='radiator'){
  hurt('radiator',energy>1200?.6:.25);
  outcome.effects.push('cooling system holed');
 }else if(region==='glass'||region==='cab'){
  // Two men sit here and there is nothing in front of them but a windscreen.
  const chance=(region==='glass'?.45:.3)+(heavy?.4:0);
  if(this.random()<chance&&t.driver.able){
   t.driver.able=false;t.driver.hit=this.time;
   hurt('steering',.3);
   outcome.effects.push('driver hit');
   /* (the chassis 7.26, wave 3 fix round) on its wheels nothing halts it in place: nobody is at the wheel, and it does
      what a vehicle nobody drives does (crew.js releaseControls, the battle's crews' record, drawn now from its speed) */
   const body=this.chassisBody?this.chassisBody(t):null;
   if(body&&this.releaseControls)this.releaseControls(t,'dead');
   this.log('CONVOY','Driver hit — '+(t.squad||t.id)+(body?': nobody at the wheel':' halted in place'));
   this.commandNet&&this.commandEvent(t.team,'CONVOY',body?'Transport driver hit; nobody at the wheel':'Transport driver hit; vehicle stopped');
  }else outcome.effects.push('cab perforated');
 }else if(region==='fuel'){
  const spill=energy>600;
  if(spill){
   t.fuelLoad=Math.max(0,t.fuelLoad-(heavy?t.fuelLoad:22+energy/400));
   hurt('fuel',heavy?1:.35);
   outcome.effects.push('fuel tank holed');
   /* Petrol does not light every time it is holed; a tracer or a fragment through a vapour
      space usually does. This is a modelling choice, not a measured ignition probability. */
   const ignition=(frag?.34:.12)+(heavy?.5:0)+(p.tracer?.25:0);
   if(this.random()<ignition&&!t.fire){
    t.fire=.15;
    t.fireUntil=this.time+c.burn[0]+this.random()*(c.burn[1]-c.burn[0]);
    outcome.effects.push('fuel ignited');
    this.log('CONVOY','Transport '+(t.squad||t.id)+' alight');
   }
  }
 }else{
  hurt('cargo',heavy?.6:.05);
  if(t.roles&&t.roles.length&&this.random()<(heavy?.9:.22)){
   outcome.effects.push('round into the cargo bay');
  }
 }
 if(heavy){                                     // a cannon shell or warhead ends it outright
  hurt('engine',.7);hurt('fuel',.6);
  if(!t.fire&&this.random()<.7){t.fire=.4;t.fireUntil=this.time+c.burn[0]*.6;}
 }
 (t.impactHistory??=[]).push(outcome);
 if(t.impactHistory.length>40)t.impactHistory.shift();
 // Troops ride in an unarmoured box; the moment it is shot at, they get out of it.
 if(t.roles&&t.roles.length&&t.state!=='UNLOADING'&&(heavy||t.fire||region==='cargo'||t.holes>3)){
  t.state='UNLOADING';t.path=[];t.unloadAt=Math.min(t.unloadAt,this.time+.4);t.underFire=this.time;
 }
 this.truckIntegrity(t);
 return outcome;
};

/* hp is a readout, recomputed from the components, and it only ever falls: a blast that took
   points off through the shared object path must not be undone by the next recomputation. */
P.truckIntegrity=function(t     ){
 const s=t.systems,max=t.maxHp||260;
 const structural=clamp(1-t.holes*.012,0,1);
 const value=clamp(Math.min(structural,s.engine*.4+s.radiator*.15+s.fuel*.25+s.cargo*.2),0,1);
 t.hp=t.burnedOut?0:Math.min(t.hp===undefined?max:t.hp,Math.round(max*value));
 if(t.hp<=0)t.alive=false;
 return value;
};

P.materialResistance=function(o     ,p     ,hit     ){
 if(o&&o.transport){
  this.ensureTruck(o);
  const region=this.truckRegion(o,p,hit);
  return region==='engine'?ENGINE:region==='tyre'?WHEEL:region==='glass'?GLASS:SHEET;
 }
 /* without wounds.js, the first battle's own scale (sim.js MAT, from materials.js) */
 return resistance?resistance.call(this,o,p,hit):CinderMaterials.of(o).oldResist;
};

P.recordSurfaceImpact=function(o     ,p     ,hit     ){
 if(record)record.call(this,o,p,hit);
 if(o&&o.transport)this.truckImpact(o,p,hit);
};

/* Speed is what the running gear is still capable of, not a constant. */
P.truckSpeed=function(t     ){
 this.ensureTruck(t);
 const c=this.truckClass(t);
 if(!t.driver.able||t.systems.engine<=.05||t.fire>.5)return 0;
 const flats=t.tyres.filter((v     )=>v<=.2).length/t.tyres.length;
 return c.speed*clamp(t.systems.engine,.25,1)*(1-flats*.55)*(t.systems.steering<.4?.6:1);
};

P.brewUp=function(t     ){
 if(t.burnedOut)return;
 t.burnedOut=true;t.fire=0;t.alive=false;t.path=[];
 t.state='DESTROYED';t.roles=[];t.cargoVehicle=null;t.cargoKey=null;
 /* The fuel going up, not a scripted explosion: the blast is the fuel remaining, and men
    standing beside it are in trouble while men 20 m away are not. The truck is inside its
    own blast radius and takes damage from it through the shared object path, so hp is
    zeroed after the blast rather than before it. */
 const fuel=clamp(t.fuelLoad/200,.15,1.2);
 this.blast({x:t.x,y:t.y,z:(this.heightAt?.(t.x,t.y)||0)+.9,blastScale:.8+fuel,
  owner:t.lastAttacker??null,team:t.team===0?1:0});
 t.hp=0;
 this.log('CONVOY LOST','Transport '+(t.squad||t.id)+' burned out');
};

P.updateTrucks=function(dt     ){
 for(const t of this.transports||[]){
  this.ensureTruck(t);
  /* (the chassis 7.26, wave 3 fix round) a lorry knocked out or burned out is no longer a lorry nobody is driving: what
     its record said of it is no longer so (its engine is dead, chassis.ts) */
  if(t.derelict&&!(t.hp>0)){t.derelict=null;if(/nobody driving/.test(t.intent||''))t.intent='';}
  if(t.burnedOut)continue;
  if(t.fire>0){
   t.fire=clamp(t.fire+dt*.06,0,1);
   // The fire eats the vehicle from wherever it started.
   t.systems.engine=clamp(t.systems.engine-dt*.03*t.fire,0,1);
   t.systems.cargo=clamp(t.systems.cargo-dt*.05*t.fire,0,1);
   this.truckIntegrity(t);
   if(this.tick%12===0)this.effects.push({x:t.x+(this.random()-.5)*t.w*.5,y:t.y+(this.random()-.5)*t.d*.5,
    z:(this.heightAt?.(t.x,t.y)||0)+1+this.random(),type:'blast',life:.5,max:.5,scale:.16});
   // Anyone still beside a burning truck is being cooked; they leave.
   for(const u of this.units)if(u.alive&&dist(u,t)<4.5&&!u.manual&&this.time>(u.fireAvoidAt||0)){
    u.fireAvoidAt=this.time+4;u.commitUntil=0;
    const away={x:clamp(t.x+(u.x-t.x)*3,3,this.map.w-3),y:clamp(t.y+(u.y-t.y)*3,3,this.map.h-3)};
    this.assignTactical(u,away,'Clearing a burning vehicle');
   }
   if(this.time>=t.fireUntil||t.systems.cargo<=0){this.brewUp(t);continue;}
  }
  if(t.hp<=0&&!t.burnedOut){
   t.alive=false;t.hp=0;                       // blast and shared object damage can overshoot
   /* A landing craft's end is the landing's own, SUNK (landing.ts sinkCraft). Marked DESTROYED here too, she was not
      SUNK any more when the landing next looked, and was sunk again: at every step another hole in her and another line
      in the log, until a battle that had lost one craft took three seconds over each second of it. */
   if(!t.landingCraft&&t.state!=='DESTROYED'){t.state='DESTROYED';t.path=[];t.roles=[];t.cargoVehicle=null;t.cargoKey=null;
    this.log('CONVOY LOST','Transport '+(t.squad||t.id)+' knocked out');}
   continue;
  }
  // Somebody in the back climbs forward and takes the wheel. An empty truck stays stopped.
  if(!t.driver.able&&t.roles&&t.roles.length&&this.time-t.driver.hit>6){
   t.driver.able=true;t.driver.hit=0;
   this.log('CONVOY','Relief driver takes the wheel of '+(t.squad||t.id));
  }
 }
};

/* (the chassis 7.26, wave 3) The driver hit, on a body: nobody at the wheel until somebody takes it, and the lorry does
   what any vehicle nobody drives does, by the battle's one record of it (crew.js releaseControls / nobodyDriving: the
   runaway, coasting or stood, the wheel let go, the handbrake and the gear as he left them, a crash read from the body).
   (fix round) The thinner rule this file kept for lorries alone is gone. */

/* The convoy mover reads one hardcoded 4.2 m/s. Scale the distance it actually covered by
   what this truck can still do, the same correction vehicles.js applies to armour. */
P.updateConvoys=function(dt     ){
 const before=(this.transports||[]).map((t     )=>({t,x:t.x,y:t.y}));
 for(const s of before)this.ensureTruck(s.t);
 convoys.call(this,dt);
 for(const s of before){
  if(s.t.departed||s.t.hp<=0)continue;
  /* (the chassis 7.26) a lorry on its wheels is not stepped here: its driver keeps to what the truck can do
     (reinforcements.js convoyOnChassis), and whatever moved it in this step placed it, which is not stretched */
  if(this.chassisBody&&this.chassisBody(s.t))continue;
  const k=this.truckSpeed(s.t)/4.2;
  if(k!==1){s.t.x=s.x+(s.t.x-s.x)*k;s.t.y=s.y+(s.t.y-s.y)*k;}
 }
};

P.deliver=function(team     ,key     ){
 const before=(this.transports||[]).length;
 deliver.call(this,team,key);
 const made=(this.transports||[]).slice(before);
 for(const t of made){t.truckClass=t.w>7?'lowloader':'truck';this.ensureTruck(t);}
};

P.step=function(dt     ){if(this.result)return;step.call(this,dt);this.updateTrucks(dt);};
})();
