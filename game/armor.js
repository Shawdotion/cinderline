/* GENERATED from src/armor.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Vehicle damage 1.0 — armour faces, subsystems, crew casualties and explicit chances.

   Hull points were a damage sponge. Two rockets removed a carrier wherever they struck it,
   the three named crew from 0.9 were decoration, and a track was no more meaningful than any
   other part of a 500-point bar. This file replaces that with the chain a hit actually
   follows: which plate, at what obliquity, does the round beat it, and what is standing
   behind that plate when it does.

   `v.hp` survives because the rest of the codebase keys "is this vehicle still fighting" off
   it, but it is now DERIVED from condition rather than subtracted from. Nothing else needs to
   know that the number it reads is a readout.

   Every threshold in here is a scenario parameter, published in `S.armorModel` so the
   interface can show the same numbers the simulation used. They are not a protection
   database and not a lethality study. */
(function(){
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const setup=P.setup,step=P.step,shoot=P.shoot,blast=P.blast,spec=P.weaponSpec;
// Individual people are an optional layer; the vehicle model must stand up without them.
const handling=P.handlingFactor||(()=>1),observation=P.observationFactor||(()=>1);

/* Plate thickness in metres of rolled-homogeneous-armour equivalent, for the one carrier
   class this scenario fields. No spaced, slat, composite or reactive armour is modelled, and
   the collision hull is axis-aligned, so the face a round meets is chosen from its direction
   relative to the vehicle's heading rather than from an oriented box. */
const PLATE={front:.048,side:.024,rear:.017,top:.011,turret:.030,running:.018,exposed:.008};

/* Shaped-charge penetration does not scale with impact velocity: the jet forms at whatever
   standoff the fuse gives it. Kinetic penetration does, and is derived from live energy. */
const HEAT=.30;

const CHANCE     ={
 penetrationFloor:.55,      // below this penetration/thickness ratio no perforation is rolled
 penetrationSlope:8,        // logistic steepness; ratio 1.0 is a coin flip by construction
 heatDud:.04,               // fuse or standoff failure on a shaped-charge warhead
 ricochetCos:.42,           // obliquity cosine under which a kinetic round may deflect
 ricochet:.85,
 trackBreak:{rocket:.75,kinetic:.3,fragment:.15,blast:.5},
 spallPerCrew:{rocket:.5,kinetic:.28,fragment:.18},
 ammunitionDetonation:.42,  // rolled only on a perforating hit into stowed ammunition
 ammunitionFire:.5,
 fuelFire:{rocket:.35,kinetic:.12,fragment:.08},
 engineFire:.2,
 /* Fragments are deliberately absent: a burst throws 28 of them and they mostly strike the
    hull, so rolling a concussion per fragment rang the crew's bell 28 times for one rocket.
    Overpressure on the crew is resolved once per burst, in `vehicleNearBurst`. */
 concussion:{rocket:.3,kinetic:.05},
 externalDamage:.45,        // exposed component wrecked by a hit that never got inside
 spallWithoutPerforation:.35,
 stunRecovery:.09,          // per second, for a crewman knocked out by concussion
 cookOff:.05,               // per second of ammunition fire
 bailOutFire:.25,           // fire intensity at which surviving crew abandon the vehicle
 dragUnconscious:.55,       // chance a bailing crewman gets an unconscious crewmate out
 crewSwap:18,               // seconds for a surviving crewman to take over a vacant station
 crewOutGrace:25            // seconds with nobody able before the vehicle is written off
};

/* Crew injury thresholds. Severity accumulates the way infantry wound severity does, but a
   crewman is one entry rather than a set of body volumes: a station is small enough that a
   jet or a spall shower through it is not usefully divided into limbs. */
const CREW={wounded:.2,unconscious:.55,dead:1};

/* What sits behind a given face at a given height, as relative weights. A hit is placed by
   where it physically struck, so the round decides what it breaks. */
const HITS     ={
 'front:running':[['track',6],['suspension',3],['hull',2]],
 'side:running':[['track',7],['suspension',3],['hull',2]],
 'rear:running':[['track',5],['suspension',3],['engine',3]],
 'front:hull':[['driver',3],['transmission',3],['hull',4],['ammunition',1.5]],
 'side:hull':[['ammunition',2.5],['fuel',2],['driver',1.5],['hull',3]],
 'rear:hull':[['engine',5],['fuel',3],['hull',2]],
 'front:turret':[['gun',2.5],['optics',1.5],['gunner',2],['commander',2],['loader',1.2],['turretDrive',1],['ammunition',1.5],['hull',1]],
 'side:turret':[['gunner',2],['commander',2],['loader',1.8],['turretDrive',1.5],['ammunition',2],['optics',.8],['hull',1.5]],
 'rear:turret':[['ammunition',2.5],['commander',2],['loader',1.5],['turretDrive',1.5],['hull',2]],
 'top:top':[['engine',2],['commander',2],['gunner',1.5],['loader',1.2],['optics',1.5],['ammunition',2],['hull',2]]
};

/* `plate` overrides the face thickness where a component has its own protection: a mantlet is
   thicker than the plate around it, sights and running gear are barely protected at all.
   `external` components sit outside the armour and can be wrecked without a perforation. */
const LOC     ={
 track:{label:'Track run',plate:'running',external:true},
 suspension:{label:'Suspension and roadwheels',plate:'running',external:true,system:'suspension'},
 hull:{label:'Empty hull volume'},
 driver:{label:"Driver's station",crew:'Driver'},
 transmission:{label:'Final drive',system:'transmission'},
 engine:{label:'Powerpack',system:'engine'},
 fuel:{label:'Fuel cell',system:'fuel'},
 ammunition:{label:'Ammunition stowage',system:'ammunition'},
 gun:{label:'Armament and mantlet',plate:'turret',system:'mainGun',external:true},
 optics:{label:'Sights and vision blocks',plate:'exposed',system:'optics',external:true},
 turretDrive:{label:'Turret drive',plate:'turret',system:'turretDrive'},
 gunner:{label:"Gunner's station",plate:'turret',crew:'Gunner'},
 loader:{label:"Loader's station",plate:'turret',crew:'Loader'},
 commander:{label:"Commander's station",plate:'turret',crew:'Commander'}
};

const SYSTEMS=['tracksLeft','tracksRight','suspension','engine','transmission','mainGun','turretDrive','optics','ammunition','fuel'];
const SYSTEM_LABEL     ={tracksLeft:'Left track',tracksRight:'Right track',suspension:'Suspension',engine:'Powerpack',
 transmission:'Final drive',mainGun:'Armament',turretDrive:'Turret drive',optics:'Sights',
 ammunition:'Ammunition stowage',fuel:'Fuel'};
const STATIONS=['Commander','Gunner','Driver'];

S.armorModel={plate:PLATE,chance:CHANCE,crew:CREW,hits:HITS,locations:LOC,systems:SYSTEMS,
 systemLabel:SYSTEM_LABEL,stations:STATIONS,heat:HEAT};

function pick(sim     ,table     ){let total=0;for(const e of table)total+=e[1];let roll=sim.random()*total;
 for(const e of table){roll-=e[1];if(roll<=0)return e[0];}return table[table.length-1][0];}

/* ---- state ------------------------------------------------------------------------------ */

P.ensureVehicle=function(v     ){
 if(!v||!v.vehicle)return v;
 /* Production copies a template vehicle with the spread operator, which would otherwise hand
    the new carrier the same crew and the same damage state as the one it was copied from. */
 if(!v.systems||v._armorOwner!==v.id){
  if(v._armorOwner!==undefined&&v._armorOwner!==v.id)v.crew=null;
  v._armorOwner=v.id;
  v.systems={};for(const s of SYSTEMS)v.systems[s]=1;
  // Plate comes from the vehicle's class; PLATE is the fallback for a vehicle without one.
  v.armor={...(this.vehicleClass?this.vehicleClass(v).armor:PLATE)};
  v.structure=1;
  v.fire=0;
  v.buttonedUntil=-1;
  v.knockedOut=false;
  v.destroyed=false;
  v.bailedOut=false;
  v.hits=[];
  v.lastHit=null;
  v.crewSwapAt=0;
  v.crewOutSince=null;
  v.wreckId=undefined;
  v.status='OPERATIONAL';
 }
 this.ensurePerson?.(v);
 // Without the individual-people layer the stations still exist; they are just anonymous.
 if(!v.crew)v.crew=(v.stations||STATIONS).map((role     )=>({id:v.id+':crew:'+role,name:role,role}));
 for(const c of v.crew){c.injury??=0;c.condition??='Able';c.stunUntil??=0;c.dismounted??=false;c.cause??=null;c.station??=c.role;}
 return v;
};
/* A station is manned by whoever is sitting in it, which is not always the crewman who
   trained for it. `station` moves between people; `role` is the crewman's own trade. */
P.stationCrew=function(v     ,station     ){
 if(!v.crew)return null;
 return v.crew.find((c     )=>c.station===station&&this.crewAble(c))||v.crew.find((c     )=>c.station===station)||null;
};
P.crewAble=function(c     ){return !!c&&!c.dismounted&&c.condition!=='Dead'&&c.condition!=='Unconscious';};
P.crewIndex=function(v     ,station     ){return v.crew?v.crew.findIndex((c     )=>c.station===station):-1;};
/* Stations vary by class, so a hit table shared between classes must not send a round into a
   loader's seat on a vehicle that has no loader. */
P.hitTable=function(v     ,key     ){
 const table=(HITS[key]||HITS['side:hull']).filter((e     )=>{const L=LOC[e[0]];return !L.crew||this.crewIndex(v,L.crew)>=0;});
 return table.length?table:[['hull',1]];
};

/* ---- capability -------------------------------------------------------------------------- */

/* Mobility is the worst of what moves the vehicle: a thrown track stops it outright, a dead
   powerpack stops it outright, and an empty driver's seat stops it until somebody climbs
   across. Fractional values scale the distance the integrator actually moved it. */
P.vehicleMobility=function(v     ){
 if(!v||!v.vehicle)return 1;
 this.ensureVehicle(v);
 if(v.knockedOut||v.destroyed)return 0;
 const s=v.systems;
 if(s.tracksLeft<=0||s.tracksRight<=0||s.engine<=0||s.transmission<=0)return 0;
 const driver=this.stationCrew(v,'Driver');
 if(!this.crewAble(driver))return 0;
 return clamp(Math.min(s.tracksLeft,s.tracksRight)*.5+.5,0,1)*s.engine*s.transmission*
  clamp(.6+s.suspension*.4,0,1)*(driver.condition==='Wounded'?.7:1);
};
/* Firepower needs a gun, a way to lay it, ammunition and somebody on the sight. The commander
   can lay the gun himself when the gunner is down; slower, not impossible. */
P.vehicleFirepower=function(v     ){
 if(!v||!v.vehicle)return 1;
 this.ensureVehicle(v);
 if(v.knockedOut||v.destroyed)return 0;
 const s=v.systems;
 if(s.mainGun<=0)return 0;
 const gunner=this.stationCrew(v,'Gunner'),manned=this.crewAble(gunner),
       layer=manned?gunner:(v.crew||[]).find((c     )=>this.crewAble(c));
 if(!layer)return 0;
 return s.mainGun*clamp(.35+s.turretDrive*.65,0,1)*(manned?1:.5)*(layer.condition==='Wounded'?.75:1);
};
P.vehicleObservation=function(v     ){
 this.ensureVehicle(v);
 if(v.knockedOut||v.destroyed)return 0;
 const commander=this.stationCrew(v,'Commander'),buttoned=this.time<v.buttonedUntil;
 return clamp((.3+v.systems.optics*.7)*(this.crewAble(commander)?1:.55)*(buttoned?.6:1),.05,1);
};
P.vehicleCrewScore=function(v     ){
 this.ensureVehicle(v);
 if(!v.crew||!v.crew.length)return 1;
 let sum=0;
 for(const c of v.crew)sum+=c.dismounted||c.condition==='Dead'?0:c.condition==='Unconscious'?.15:c.condition==='Wounded'?.6:1;
 return sum/v.crew.length;
};
/* Everything the vehicle could still put down the barrel: the round in the breech plus what
   is stowed. A gun loaded one round at a time sits at zero between shots, so asking only
   about `rounds` would report a full tank as out of ammunition. */
P.vehicleAmmo=function(v     ){
 return (v.rounds||0)+(v.ammo?Object.values(v.ammo).reduce((s     ,n     )=>s+n,0):(v.reserveRounds||0));
};
P.vehicleCanFire=function(v     ){return this.vehicleFirepower(v)>0&&this.vehicleAmmo(v)>0&&!v.destroyed&&!v.knockedOut;};
P.vehicleIntegrity=function(v     ){
 this.ensureVehicle(v);
 if(v.destroyed||v.knockedOut)return 0;
 /* (the airbase 7.23) a vehicle stood empty on a park (v.parked: places.js) is as sound as its structure: nobody is
    in it to be counted out of it */
 if(v.parked&&!v.crew.some((c     )=>this.crewAble(c)))return clamp(v.structure,0,1);
 return clamp(v.structure*.4+this.vehicleMobility(v)*.18+this.vehicleFirepower(v)*.18+
  this.vehicleObservation(v)*.09+this.vehicleCrewScore(v)*.15,0,1);
};
/* Immobile for a reason nobody can undo, as opposed to immobile because everyone inside is
   momentarily senseless. Only the mechanical version is permanent. */
P.vehicleTrackKill=function(v     ){
 const s=v.systems;
 return s.tracksLeft<=0||s.tracksRight<=0||s.engine<=0||s.transmission<=0;
};
P.vehicleStatus=function(v     ){
 this.ensureVehicle(v);
 if(v.destroyed)return 'DESTROYED';
 if(v.knockedOut)return 'KNOCKED OUT';
 if(v.parked&&!v.crew.some((c     )=>this.crewAble(c)))return v.fire>0?'BURNING':'OPERATIONAL';
 if(!v.crew.some((c     )=>this.crewAble(c)))return 'CREW INCAPACITATED';
 if(v.fire>0)return 'BURNING';
 const immobile=this.vehicleMobility(v)<=0,silent=this.vehicleFirepower(v)<=0;
 if(immobile&&silent)return 'KNOCKED OUT';
 if(immobile)return 'MOBILITY KILL';
 if(silent)return 'FIREPOWER KILL';
 return this.vehicleIntegrity(v)<.8?'DEGRADED':'OPERATIONAL';
};

/* ---- impact resolution --------------------------------------------------------------------- */

P.vehiclePenetration=function(p     ){
 /* A round fired from a gun with a published figure uses it. A kinetic nature loses
    penetration down range with the velocity it has left — a long rod arrives softer than it
    left the muzzle — while a shaped charge or a bursting shell does not, because what it does
    to armour is chemical and happens at the target. */
 if(p.penetration>0){
  if(p.round==='he'||p.round==='heat'||p.kind==='rocket')return p.penetration;
  const mass=p.mass||0,live=Math.max(0,p.energy||0);
  if(!mass||!p.muzzle)return p.penetration;
  return p.penetration*Math.pow(clamp(Math.sqrt(2*live/mass)/p.muzzle,0,1),1.43);
 }
 if(p.kind==='rocket')return HEAT;
 const m=p.mass||0,e=Math.max(0,p.energy||0);
 // Blast fragments carry no mass field; they are irregular and shed energy immediately.
 if(!m)return clamp(.0035*Math.sqrt(e/150),0,.006);
 const speed=Math.sqrt(2*e/m);
 /* Fitted through the two calibres this build fields — roughly 6 mm of RHA for 5.56 and
    10 mm for 7.62 at muzzle velocity. A curve through two points, not a penetration table. */
 return .136*Math.pow(speed/800,1.43)*Math.pow(m,.59);
};
/* Which plate, and how squarely.

   Geometry picks the plate: the swept box test already reports the slab the round entered
   through, so the outward normal of that plate is simply the opposite of the round's travel
   along that axis. Obliquity is then the angle between the round's path and that normal, and
   it is free to be severe — a round can clip a side plate while travelling almost along it.

   The vehicle's heading only decides WHICH plate that entry face is. Deriving the face from
   the dominant velocity axis instead, as an earlier version did, capped obliquity at 45
   degrees by construction, so no round could ever glance and the ricochet branch was dead.

   The collision hull is axis-aligned, so on a vehicle sitting at an angle to the world grid
   the mapping from entry face to plate is approximate. The belly is not modelled separately
   from the roof.

   (As it stands 7.97) No longer: a hull on the chassis is boxed along its heading (battlefield.js S.boxYaw), and the
   face the round came in by is the hull's own, its outward normal in the world handed back as (nx, ny) by the turned
   slab test (sim.ts segmentTurned). Its obliquity is the angle between the round's path and that normal, cos = |v . n|
   / |v|, and which plate it is follows from the normal on the hull's forward and right-hand axes: on a turned box one
   of them is exactly 1. Before, on a hull turned 2.3 rad, the face met was the map's: a round square to the hull's side
   came in by a face 42 degrees off it. A face of the hull's solids (hull-plan.ts) is met the same way, a turret's by
   its own axes. */
const TF=S.turnedHullModel||(S.turnedHullModel={on:true});
const HPM=S.hullPlanModel||(S.hullPlanModel={on:true});
P.vehicleFace=function(v     ,p     ,hit     ){
 const speed=Math.hypot(p.vx||0,p.vy||0,p.vz||0)||1;
 if(hit&&hit.nx!==undefined&&hit.axis!=='z'&&TF.on){
  const nx=hit.nx,ny=hit.ny,cos=clamp(Math.abs((p.vx||0)*nx+(p.vy||0)*ny)/speed,0,1);
  const a=v.angle||0,c=CinderDMath.cos(a),s=CinderDMath.sin(a),lateral=-nx*s+ny*c;
  /* a turret's plate by the turret's own axes: its front is where its gun points */
  const t=hit.solid&&hit.solid.turret?(v.turretAngle??a):a,tc=t===a?c:CinderDMath.cos(t),ts=t===a?s:CinderDMath.sin(t);
  const fw=nx*tc+ny*ts,lt=-nx*ts+ny*tc;
  const face=Math.abs(fw)>=Math.abs(lt)?(fw>0?'front':'rear'):'side';
  return{face,cos,lateral};
 }
 const axis=hit&&hit.axis?hit.axis:(Math.abs(p.vx||0)>=Math.abs(p.vy||0)?'x':'y');
 const travel=p['v'+axis]||0,cos=clamp(Math.abs(travel)/speed,0,1);
 if(axis==='z')return{face:'top',cos,lateral:0};
 const normalX=axis==='x'?(travel>0?-1:1):0,normalY=axis==='y'?(travel>0?-1:1):0;
 const a=v.angle||0,c=CinderDMath.cos(a),s=CinderDMath.sin(a);
 const forward=normalX*c+normalY*s,lateral=-normalX*s+normalY*c;
 const face=Math.abs(forward)>=Math.abs(lateral)?(forward>0?'front':'rear'):'side';
 return{face,cos,lateral};
};
/* (The logbook 7.95) WHERE IT STRUCK, AND WHICH SIDE. A hull on the chassis (chassis.ts: v._ch) has v.z the world's height
   of its datum, the bottom of its box, not a height over the ground; the band asked the ground's height off it again, so
   a hull standing 2 m up took a round at its turret as one in its running gear, and on the motorway's 16 m embankment
   every round that struck any vehicle broke its tracks or its wheels and none its hull, its crew or its gun. And the side:
   `lateralSign` is the struck plate's normal on the hull's right-hand axis, (-sin a, cos a) in the battle's axes (y
   south), +1 the right as the seats (occupants.js), the mines (mines.js) and the chassis's tracks have it; breakTrack had
   +1 the left, so a round into the right side broke the left track. The box the round meets is battlefield.js's
   worldBox, which had the same height twice. Off: all three as before. */
const HP=S.hitPlaceModel||(S.hitPlaceModel={on:true});
P.vehicleBand=function(v     ,p     ,face     ){
 if(face==='top')return 'top';
 const local=(p.z||0)-(v.z||0)-(HP.on&&v._ch?0:(this.heightAt?.(v.x,v.y)||0));
 return local<.72?'running':local<1.58?'hull':'turret';
};
/* The point (x, y, z) in the hull's own frame: f forward of its middle, r to its right, z over its datum (m, to the cm).
   Kept on each hit's record for whoever reads it (the logbook card); nothing in the battle reads it. */
P.vehicleLocal=function(v     ,x     ,y     ,z     ){
 const a=v.angle||0,c=CinderDMath.cos(a),s=CinderDMath.sin(a),dx=x-v.x,dy=y-v.y;
 const base=(v.z||0)+(v._ch?0:(this.heightAt?.(v.x,v.y)||0));
 return{f:Math.round((dx*c+dy*s)*100)/100,r:Math.round((-dx*s+dy*c)*100)/100,z:Math.round(((z||0)-base)*100)/100};
};
P.vehiclePerforationChance=function(ratio     ){
 if(!(ratio>CHANCE.penetrationFloor))return 0;
 return clamp(1/(1+CinderDMath.exp(-(ratio-1)*CHANCE.penetrationSlope)),0,1);
};

/* One round against one vehicle, start to finish. The record it returns tells the projectile
   integrator whether the round stopped, deflected or went inside, and carries every number
   the resolution used so the interface can show its working. */
P.vehicleImpact=function(v     ,p     ,hit     ){
 this.ensureVehicle(v);
 const kind=p.kind==='rocket'?'rocket':p.kind==='fragment'?'fragment':'kinetic';
 /* (As it stands 7.97) where it struck and what lies there (hull-plan.ts hullStrike): the face and the plate it met, and
    the part on the round's line, not drawn from HITS by the dice. A strike the plan cannot place, or the switch off: as
    before. */
 const st=HPM.on&&v._ch&&this.hullStrike?this.hullStrike(v,p,hit):null;
 const geometry=this.vehicleFace(v,p,st!==null?st.hit:hit),face=st!==null&&st.top?'top':geometry.face,band=st!==null?st.band:this.vehicleBand(v,p,face);
 const location=st!==null?st.location:pick(this,this.hitTable(v,face+':'+band)),info=LOC[location];
 const armor=v.armor||PLATE;
 const plate=(st!==null?armor[st.plate==='face'?face:st.plate]:info.plate?armor[info.plate]:armor[face])*(v.armorScale||1);
 const effective=plate/Math.max(.25,geometry.cos);
 const penetration=this.vehiclePenetration(p);
 const ratio=penetration/effective;
 const record     ={time:this.time,kind,face,band,location,label:info.label,cos:geometry.cos,
  lateralSign:geometry.lateral>0?1:-1,plate,effective,penetration,ratio,
  chance:this.vehiclePerforationChance(ratio),owner:p.owner,energy:Math.round(p.energy||0),
  outcome:'stopped',effects:[],at:this.vehicleLocal(v,p.x,p.y,p.z)};

 if(st!==null){record.side=st.side;record.struck=st.hit.solid.key;record.path=st.path;record.reach=st.reach;}
 // Any strike on the hull closes the hatches whether or not it achieved anything else.
 v.buttonedUntil=Math.max(v.buttonedUntil,this.time+20);
 v.suppression=clamp((v.suppression||0)+(kind==='rocket'?.7:.12),0,1);
 p._armorHit=v.id;

 if(!v.knockedOut&&!v.destroyed){
  if(kind==='rocket'&&this.random()<CHANCE.heatDud){
   record.outcome='dud';record.effects.push('warhead failed to function');
  }else if(kind!=='rocket'&&geometry.cos<CHANCE.ricochetCos&&ratio<1.6&&
           this.random()<(1-geometry.cos/CHANCE.ricochetCos)*CHANCE.ricochet){
   record.outcome='ricochet';record.effects.push('deflected off the plate');
   this.vehicleExternalDamage(v,record,kind,ratio*.5);
  }else if(this.random()<record.chance){
   record.outcome='perforated';
   this.vehiclePerforation(v,p,record,kind,ratio);
  }else{
   this.vehicleNonPerforation(v,p,record,kind,ratio);
  }
 }
 v.lastHit=record;v.hits.push(record);if(v.hits.length>40)v.hits.shift();
 if(record.outcome==='perforated')this.stats.penetrations++;
 this.updateVehicleState(v,0);
 return record;
};

/* Inside the armour. What is available behind the plate is what separates a shaped charge
   from a rifle bullet that barely got through: the jet arrives with enough left to wreck what
   it lands on, the bullet mostly does not. */
P.vehiclePerforation=function(v     ,p     ,record     ,kind     ,ratio     ){
 /* What is available behind the plate. Two things separate a tank round from a rifle bullet
    that barely squeaked through: how far the round overmatched the plate, and how much energy
    it still had when it did. The old form capped every kinetic perforation at the same 0.55,
    which made a 7 MJ long rod no worse inside a compartment than an overmatching 7.62. */
 const overmatch=clamp((ratio-1)/1.5,0,1);
 const carried=clamp(CinderDMath.log10(1+Math.max(0,p.energy||0)/2000)/2.2,0,1);
 const behind=kind==='rocket'?1:kind==='fragment'?clamp((ratio-1)*.4,.05,.3)
  :clamp(overmatch*.45+carried*.5,.06,1);
 record.behind=Number(behind.toFixed(3));
 v.structure=clamp(v.structure-behind*.3,0,1);
 const info=LOC[record.location];

 if(record.location==='track')this.breakTrack(v,record,kind,behind);
 else if(info.system)this.damageVehicleSystem(v,info.system,behind*(kind==='rocket'?1:.6),record);

 if(info.crew){const at=this.crewIndex(v,info.crew);
  if(at>=0)this.injureCrew(v,at,behind*(.7+this.random()*.8),'hit through '+info.label,record);}

 // Spall. A perforation sprays the compartment, and whoever is in it is exposed to it.
 // A heavy perforation sprays the compartment the way a jet does; a marginal one does not.
 const showers=kind==='rocket'||behind>.6?3:1;
 for(let i=0;i<showers;i++){
  const index=Math.floor(this.random()*(v.crew?.length||1));
  if(this.random()<CHANCE.spallPerCrew[kind]*behind)
   this.injureCrew(v,index,behind*(.15+this.random()*.5),'spall',record);
 }

 if(record.location==='ammunition'){
  v.rounds=Math.max(0,Math.floor((v.rounds||0)*(1-behind)));
  if(this.random()<CHANCE.ammunitionDetonation*behind){
   record.effects.push('ammunition detonated');
   this.destroyVehicle(v,'ammunition detonation',p.owner);
   return;
  }
  if(this.random()<CHANCE.ammunitionFire)this.startVehicleFire(v,'burning ammunition',record);
 }
 if(record.location==='fuel'&&this.random()<CHANCE.fuelFire[kind])this.startVehicleFire(v,'ruptured fuel cell',record);
 if(record.location==='engine'&&this.random()<CHANCE.engineFire*behind)this.startVehicleFire(v,'engine compartment fire',record);
};

/* A plate that held still transmits the hit. Exposed components can be wrecked from outside,
   the back face can spall without being perforated, and a large warhead rings the crew. */
P.vehicleNonPerforation=function(v     ,p     ,record     ,kind     ,ratio     ){
 this.vehicleExternalDamage(v,record,kind,ratio);
 if(ratio>.6&&this.random()<CHANCE.spallWithoutPerforation*ratio)
  this.injureCrew(v,Math.floor(this.random()*(v.crew?.length||1)),(.1+this.random()*.3)*ratio,'back-face spall',record);
 if(CHANCE.concussion[kind]&&this.random()<CHANCE.concussion[kind]*clamp(ratio,0,1.2))
  this.stunCrew(v,Math.floor(this.random()*(v.crew?.length||1)),'concussion',record);
};
P.vehicleExternalDamage=function(v     ,record     ,kind     ,ratio     ){
 const info=LOC[record.location];
 if(!info.external||ratio<=.15)return;
 if(this.random()>=CHANCE.externalDamage*clamp(ratio,0,1.5))return;
 if(record.location==='track')this.breakTrack(v,record,kind,clamp(ratio*.6,0,1));
 else if(info.system)this.damageVehicleSystem(v,info.system,clamp(ratio*.5,0,1),record);
};
/* Tracks are per side. A break stops the vehicle; anything less slows it. `lateralSign` is
   the outward normal of the plate that was struck, resolved onto the hull's right-hand axis
   (the logbook 7.95: S.hitPlaceModel above), so it names the running gear on the side the round
   actually came from. */
P.breakTrack=function(v     ,record     ,kind     ,severity     ){
 /* (As it stands 7.97) the run or the wheel that was struck, on its own side (hull-plan.ts), wherever the round came from */
 const right=record.side?record.side>0:(record.lateralSign||1)>0;
 const side=(HP.on?right:!right)?'tracksRight':'tracksLeft';
 const broken=this.random()<(CHANCE.trackBreak[kind]??CHANCE.trackBreak.kinetic);
 this.damageVehicleSystem(v,side,broken?1:severity*.6,record);
};
P.damageVehicleSystem=function(v     ,system     ,severity     ,record     ){
 this.ensureVehicle(v);
 if(!(system in v.systems)||!(severity>0))return;
 const before=v.systems[system];
 v.systems[system]=clamp(before-severity,0,1);
 if(v.systems[system]<before&&record)
  record.effects.push(SYSTEM_LABEL[system]+(v.systems[system]<=0?' destroyed':' damaged'));
 if(before>0&&v.systems[system]<=0)
  this.log('ARMOR / SYSTEM',(v.team?'Red':'Friendly')+' carrier: '+SYSTEM_LABEL[system].toLowerCase()+' out of action.');
};

/* ---- crew --------------------------------------------------------------------------------- */

P.injureCrew=function(v     ,index     ,severity     ,cause     ,record     ){
 this.ensureVehicle(v);
 const c=v.crew?.[index];
 if(!c||c.condition==='Dead'||c.dismounted||!(severity>0))return;
 const was=c.condition;
 c.injury=clamp(c.injury+severity,0,2);
 c.cause=cause;
 c.condition=c.injury>=CREW.dead?'Dead':c.injury>=CREW.unconscious?'Unconscious':c.injury>=CREW.wounded?'Wounded':'Able';
 if(c.condition==='Unconscious'&&was!=='Unconscious')c.stunUntil=this.time+8+this.random()*22;
 c.stress=clamp((c.stress||0)+severity*.5,0,1);
 for(const other of v.crew)if(other!==c&&other.condition!=='Dead')other.stress=clamp((other.stress||0)+severity*.35,0,1);
 if(c.condition===was||c.condition==='Able')return;
 if(record)record.effects.push(c.station+' '+c.name+' '+c.condition.toLowerCase());
 this.log('ARMOR / CREW',c.name+' ('+c.station+') '+
  (c.condition==='Dead'?'killed':c.condition==='Unconscious'?'unconscious':'wounded')+': '+cause+'.');
 if(this.casualtyStats){
  if(c.condition==='Dead')this.casualtyStats.killed++;
  else if(was==='Able')this.casualtyStats.wounded++;
 }
 v.crewSwapAt=this.time+CHANCE.crewSwap;
};
P.stunCrew=function(v     ,index     ,cause     ,record     ){
 this.ensureVehicle(v);
 const c=v.crew?.[index];
 if(!c||c.condition==='Dead'||c.condition==='Unconscious'||c.dismounted)return;
 c.condition='Unconscious';c.cause=cause;c.stunUntil=this.time+4+this.random()*10;
 if(record)record.effects.push(c.station+' '+c.name+' knocked out by '+cause);
 this.log('ARMOR / CREW',c.name+' ('+c.station+') knocked unconscious by '+cause+'.');
 v.crewSwapAt=this.time+CHANCE.crewSwap;
};
/* A vacant station gets filled by whoever is left, after the time it takes to climb across a
   compartment under fire.

   The whole crew is laid out again from scratch rather than patched station by station: the
   patching version could move a man out of a manned seat to fill an empty one, creating the
   next vacancy, and shuffle the same three people around on every casualty. Here anyone still
   able keeps the seat they are in, vacancies are filled in the order that matters most under
   fire — a vehicle needs to move, then to shoot, then to command — and a spare is taken from
   the least critical station first, so the gunner is the last man asked to stop shooting.

   With fewer able crew than stations the low-priority ones simply stay empty. Nothing needs to
   special-case that: firepower already falls back to whoever is left laying the gun at half
   effect, and observation already halves without a commander at the hatch. */
P.reassignCrew=function(v     ){
 if(!v.crew)return;
 const able=v.crew.filter((c     )=>this.crewAble(c));
 if(!able.length)return;
 const priority=['Driver','Gunner','Commander'],taken=new Set(),changes=[];
 for(const station of priority){
  const sitting=able.find((c     )=>c.station===station&&!taken.has(c));
  const chosen=sitting||able.filter((c     )=>!taken.has(c))
   .sort((a     ,b     )=>priority.indexOf(b.station)-priority.indexOf(a.station))[0];
  if(!chosen)break;
  taken.add(chosen);
  if(chosen.station!==station){changes.push([chosen,station]);chosen.station=station;}
 }
 for(const [c,station] of changes)
  this.log('ARMOR / CREW',c.name+' takes over as '+station.toLowerCase()+'.');
};

/* ---- fire, knockout and destruction --------------------------------------------------------- */

P.startVehicleFire=function(v     ,reason     ,record     ){
 this.ensureVehicle(v);
 if(v.fire>0)return;
 v.fire=.12;v.fireReason=reason;
 if(record)record.effects.push(reason);
 this.log('ARMOR / FIRE',(v.team?'Red':'Friendly')+' carrier burning: '+reason+'.');
};
P.knockOutVehicle=function(v     ,reason     ,owner     ){
 this.ensureVehicle(v);
 if(v.knockedOut||v.destroyed)return;
 v.knockedOut=true;v.alive=false;v.path=[];v.seen=[];v.hp=0;v.knockReason=reason;
 this.bailOutCrew(v,reason);
 this.wreckVehicle(v);
 const shooter=this.entity?.(owner);
 if(shooter&&shooter.kills!==undefined)shooter.kills++;
 this.log('ARMOR / KNOCKED OUT',(v.team?'Red':'Friendly')+' carrier out of action: '+reason+'.');
};
P.destroyVehicle=function(v     ,reason     ,owner     ){
 this.ensureVehicle(v);
 if(v.destroyed)return;
 v.destroyed=true;v.knockedOut=true;v.alive=false;v.path=[];v.seen=[];v.hp=0;v.fire=1;v.knockReason=reason;
 // A catastrophic kill is not survivable inside the compartment.
 if(v.crew)for(const c of v.crew)if(!c.dismounted&&c.condition!=='Dead'){
  c.condition='Dead';c.injury=2;c.cause=reason;
  if(this.casualtyStats)this.casualtyStats.killed++;
 }
 this.effects.push({x:v.x,y:v.y,z:(this.heightAt?.(v.x,v.y)||0)+1.2,type:'blast',life:1.6,max:1.6});
 this.sound?.('blast',{x:v.x,y:v.y});
 this.wreckVehicle(v);
 const shooter=this.entity?.(owner);
 if(shooter&&shooter.kills!==undefined)shooter.kills++;
 this.log('ARMOR / CATASTROPHIC KILL',(v.team?'Red':'Friendly')+' carrier destroyed: '+reason+'. Crew lost.');
};
/* The hull does not stop existing. It stays where it stopped, as a steel obstacle, which is
   what makes losing a vehicle in the open different from losing it behind a building. */
P.wreckVehicle=function(v     ){
 if(v.wreckId!==undefined||!this.object)return;
 const o=this.object(v.x,v.y,v.w,v.d,1.5,'steel',4000);
 o.wreck=true;o.vehicleId=v.id;
 v.wreckId=o.id;
 this.rebuildSpatial?.();
};
P.bailOutCrew=function(v     ,reason     ){
 this.ensureVehicle(v);
 if(!v.crew||v.bailedOut)return;
 v.bailedOut=true;
 const able=v.crew.filter((c     )=>this.crewAble(c));
 for(const c of v.crew){
  if(c.dismounted||c.condition==='Dead')continue;
  if(c.condition==='Unconscious'&&!(able.length&&this.random()<CHANCE.dragUnconscious))continue;
  this.dismountCrew(v,c,reason);
 }
};
P.dismountCrew=function(v     ,c     ,reason     ){
 c.dismounted=true;
 if(!this.newInfantry)return null;
 const w=this.map?.w||50,h=this.map?.h||40;
 let p={x:clamp(v.x+CinderDMath.cos(this.random()*Math.PI*2)*3.2,3,w-3),y:clamp(v.y+CinderDMath.sin(this.random()*Math.PI*2)*3.2,3,h-3)};
 for(let tries=0;this.blocked(p.x,p.y,.3)&&tries<8;tries++)
  p={x:clamp(v.x+(this.random()-.5)*7,3,w-3),y:clamp(v.y+(this.random()-.5)*7,3,h-3)};
 const key=(v.team?'RED':'BLUE')+' CREW '+v.id;
 if(this.squads&&!this.squads.some((s     )=>s.key===key))
  this.squads.push({key,team:v.team,type:'ASSAULT',initial:3,
   index:this.squads.filter((s     )=>s.team===v.team).length,aggression:.6,flankSign:1});
 const u=this.newInfantry(v.team,'RIFLE',key,p);
 u.person=c;u.role='RIFLE';u.posture='prone';u.suppression=1;
 u.intent='Dismounted crew: clear of the vehicle';
 if(c.injury>0&&this.addWound)this.addWound(u,c.injury>.5?'chest':'arms',Math.min(.9,c.injury),'vehicle crew casualty');
 this.log('ARMOR / CREW',c.name+' dismounted: '+reason+'.');
 return u;
};

/* ---- per-step state ------------------------------------------------------------------------ */

P.updateVehicleState=function(v     ,dt     ){
 if(v.editorRemoved){v.hp=0;return;}
 this.ensureVehicle(v);
 if(v.destroyed){v.hp=0;v.status='DESTROYED';return;}

 if(dt>0&&v.fire>0){
  v.fire=clamp(v.fire+dt*.035,0,1);
  v.structure=clamp(v.structure-dt*.02*v.fire,0,1);
  if(v.crew)for(let i=0;i<v.crew.length;i++)
   if(!v.crew[i].dismounted&&v.crew[i].condition!=='Dead')
    this.injureCrew(v,i,dt*.035*v.fire,'fire in the compartment',null);
  if(v.rounds>0&&this.random()<CHANCE.cookOff*v.fire*dt){this.destroyVehicle(v,'ammunition cook-off');return;}
  if(v.fire>CHANCE.bailOutFire&&!v.bailedOut)this.knockOutVehicle(v,'fire forced the crew out');
 }

 if(dt>0&&v.crew)for(let i=0;i<v.crew.length;i++){
  const c=v.crew[i];
  if(c.dismounted)continue;
  if(c.condition==='Unconscious'&&this.time>=c.stunUntil&&this.random()<CHANCE.stunRecovery*dt){
   c.condition=c.injury>=CREW.dead?'Dead':c.injury>=CREW.wounded?'Wounded':'Able';
   if(c.condition!=='Dead'){
    this.log('ARMOR / CREW',c.name+' has come round and is back on station.');
    // Somebody may have taken their seat while they were out; lay the crew out again.
    v.crewSwapAt=Math.max(this.time,1e-6);
   }
  }
  // Untreated penetrating wounds get worse; nobody is dressing them inside a moving vehicle.
  else if(c.condition==='Wounded')this.injureCrew(v,i,dt*.002,c.cause||'untreated wound',null);
  c.stress=clamp((c.stress||0)-dt*.01,0,1);
 }

 if(dt>0&&v.crewSwapAt&&this.time>=v.crewSwapAt){v.crewSwapAt=0;this.reassignCrew(v);}

 if(!v.knockedOut){
  /* A crew that is briefly senseless is not a destroyed vehicle. While nobody is able the
     carrier does nothing — mobility and firepower both need a conscious crewman — but it is
     only written off once that state has lasted long enough that nobody is coming round. */
  /* (the airbase 7.23: an empty vehicle on a park is empty on purpose, not a crew that will not come round) */
  /* (The ride 7.86: nor is a civilian's car or a bike its rider has come off a fighting vehicle whose crew cannot fight it;
     a fallen bike was written off as a knocked-out carrier and wrecked, its hull at 0) */
  /* (The evacuation 7.87: nor a lorry or a car the company is getting away in, whose driver is down: another may take it) */
 const manned=!!v.parked||!!v.civilian||!!v.riderOff||!!v.evac||v.crew.some((c     )=>this.crewAble(c));
  if(manned)v.crewOutSince=null;
  else if(v.crewOutSince===null||v.crewOutSince===undefined)v.crewOutSince=this.time;
  if(!manned&&this.time-v.crewOutSince>=CHANCE.crewOutGrace)this.knockOutVehicle(v,'crew unable to fight the vehicle');
  else if(v.structure<=0)this.knockOutVehicle(v,'hull wrecked by repeated perforation');
  else if(this.vehicleTrackKill(v)&&v.systems.mainGun<=0)
   this.knockOutVehicle(v,'immobilised with no working armament');
 }
 v.status=this.vehicleStatus(v);
 v.hp=v.knockedOut||v.destroyed?0:Math.max(1,Math.round((v.maxHp||500)*this.vehicleIntegrity(v)));
};

/* A vehicle that cannot move stops asking for routes; one that cannot shoot stops sitting in
   the open waiting for the second rocket. */
P.vehicleOrders=function(v     ){
 this.ensureVehicle(v);
 if(v.knockedOut||v.destroyed){v.path=[];return;}
 if(this.vehicleMobility(v)<=0){
  v.path=[];
  v.intent=this.vehicleCanFire(v)?'Immobilised: fighting from where it stopped':'Immobilised and unable to return fire';
  return;
 }
 if((this.vehicleFirepower(v)<=0||v.fire>0)&&this.time>=(v.withdrawAt||0)){
  v.withdrawAt=this.time+10;
  const home=this.bases?{x:this.bases[v.team],y:(this.map?.h||40)*.59}:null;
  if(home&&dist(v,home)>8){v.path=this.pathTo(v,home,true);v.nextPlan=this.time+10;}
  v.intent=v.fire>0?'Burning: breaking contact':'No working armament: withdrawing';
 }
};

/* ---- hooks -------------------------------------------------------------------------------- */

P.setup=function(){setup.call(this);for(const v of this.vehicles||[])this.ensureVehicle(v);};

/* The generic blast still owns infantry, cover and fragments. Its flat hull-point subtraction
   against vehicles is undone here and replaced with what a burst beside a vehicle can
   actually reach: running gear, sights, and the crew's ears. */
P.blast=function(p     ){
 const vs=(this.vehicles||[]).filter((v     )=>v.hp>0);
 const saved=vs.map((v     )=>({v,hp:v.hp,alive:v.alive}));
 blast.call(this,p);
 for(const s of saved){s.v.hp=s.hp;s.v.alive=s.alive;}
 for(const v of vs){
  if(v.destroyed||p._armorHit===v.id)continue;
  const d=dist(v,p);
  if(d<=8)this.vehicleNearBurst(v,p,d);
 }
};
P.vehicleNearBurst=function(v     ,p     ,d     ){
 this.ensureVehicle(v);
 const strength=clamp(1-d/8,0,1)*(p.kind==='rocket'?1:.5);
 if(strength<=0)return;
 v.buttonedUntil=Math.max(v.buttonedUntil,this.time+15);
 v.suppression=clamp((v.suppression||0)+strength*.5,0,1);
 v.structure=clamp(v.structure-strength*.04,0,1);
 // The running gear on the side the burst happened is the side that gets wrecked.
 const a=v.angle||0,toward=-(p.x-v.x)*CinderDMath.sin(a)+(p.y-v.y)*CinderDMath.cos(a);
 const record={time:this.time,kind:'blast',face:'near burst',band:'external',location:'hull',
  label:'Overpressure and fragments',outcome:'near burst',lateralSign:toward>0?1:-1,effects:[],at:this.vehicleLocal(v,p.x,p.y,p.z)};
 if(this.random()<strength*.5)this.breakTrack(v,record,'blast',strength*.5);
 if(this.random()<strength*.35)this.damageVehicleSystem(v,'optics',strength*.6,record);
 if(this.random()<strength*.25)this.damageVehicleSystem(v,'suspension',strength*.4,record);
 if(this.random()<CHANCE.concussion.rocket*strength)
  this.stunCrew(v,Math.floor(this.random()*(v.crew?.length||1)),'blast overpressure',record);
 if(record.effects.length){v.lastHit=record;v.hits.push(record);if(v.hits.length>40)v.hits.shift();}
 this.updateVehicleState(v,0);
};

/* Movement is integrated by whichever step owns the vehicle; mobility scales the distance it
   actually covered, so a damaged track slows the vehicle and a thrown one stops it dead
   without either of those step functions needing to know this file exists. */
P.step=function(dt     ){
 if(this.result)return;
 const vs=(this.vehicles||[]).filter((v     )=>!v.editorRemoved),before=[];
 for(const v of vs){
  this.ensureVehicle(v);
  if(!v.destroyed)this.vehicleOrders(v);
  before.push({v,x:v.x,y:v.y});
 }
 step.call(this,dt);
 for(const s of before){
  // Driven by vehicle-drive.js, which has already applied mobility to the step it tested.
  if(s.v._driven)continue;
  /* (the chassis 7.26) a body: its engine, transmission and tracks are the chassis's to answer (b.pow, a track off), and
     what moved it here placed it */
  if(s.v._ch&&S.chassisModel&&S.chassisModel.on)continue;
  const m=this.vehicleMobility(s.v);
  if(m>=1)continue;
  s.v.x=s.x+(s.v.x-s.x)*m;
  s.v.y=s.y+(s.v.y-s.y)*m;
 }
 for(const v of vs)this.updateVehicleState(v,dt);
 if(S.chassisModel&&S.chassisModel.on&&this.tick%15===0)followWrecks(this);
};
/* (the chassis 7.26, wave 3) A wreck on its body is still a body: another hull pushes it, a blast throws it, it rolls
   down a slope, the hand lifts it. The steel left where it was knocked out (wreckVehicle, above), which men take cover
   behind and sight is stopped by, goes with it: looked at twice a second, and moved to the hull and seated again once
   it is half a metre off (the battle's grid is laid again when one has moved). Before, the steel stayed behind on
   the ground the hull had left (chassis-3's C1 note). The chassis meets the hull itself, not this box
   (chassis-ground.ts). */
function followWrecks(sim     ){
 let ids=null;
 for(const v of sim.vehicles||[])if(v.wreckId!==undefined&&v._ch&&!v.editorRemoved)(ids||(ids=new Map())).set(v.wreckId,v);
 if(!ids)return;
 let moved=false;
 for(const o of sim.objects||[]){
  if(!o.wreck)continue;
  const v=ids.get(o.id);
  if(!v||Math.hypot(o.x-v.x,o.y-v.y)<=.5)continue;
  o.x=v.x;o.y=v.y;moved=true;
  if(sim.seatObject&&o._sc!==undefined)sim.seatObject(o);
 }
 if(moved)sim.rebuildSpatial?.();
}

P.shoot=function(u     ,target     ){
 if(u&&u.vehicle){
  this.ensureVehicle(u);
  if(!this.vehicleCanFire(u)){
   u.intent=u.systems.mainGun<=0?'Armament out of action':
    this.vehicleAmmo(u)<=0?'Ammunition expended':'No crewman able to lay the gun';
   u.cooldown=Math.max(u.cooldown,1);
   return;
  }
 }
 return shoot.call(this,u,target);
};
P.handlingFactor=function(u     ){
 const base=handling.call(this,u);
 if(!u||!u.vehicle)return base;
 this.ensureVehicle(u);
 const gunner=this.stationCrew(u,'Gunner'),doubling=!this.crewAble(gunner);
 return base*clamp(1+(1-u.systems.turretDrive)*.8+(doubling?.45:0)+(gunner&&gunner.condition==='Wounded'?.3:0),1,3);
};
P.observationFactor=function(u     ){
 const base=observation.call(this,u);
 if(!u||!u.vehicle)return base;
 return base*clamp(this.vehicleObservation(u),.05,1);
};
P.weaponSpec=function(u     ,need     ){
 const w=spec.call(this,u,need);
 if(!u||!u.vehicle)return w;
 this.ensureVehicle(u);
 // A damaged mount does not change the round's energy, only where it goes. (Written into this call's own spec: weapons.js.)
 if(S.specNeeds(need,'spread'))w.spread=w.spread*clamp(1+(1-u.systems.mainGun)*1.5+(1-u.systems.optics)*.8,1,4);
 return w;
};

/* Reporting surface for the interface and the tests. */
P.vehicleReport=function(v     ){
 this.ensureVehicle(v);
 return{
  id:v.id,team:v.team,status:this.vehicleStatus(v),
  integrity:this.vehicleIntegrity(v),structure:v.structure,
  mobility:this.vehicleMobility(v),firepower:this.vehicleFirepower(v),
  observation:this.vehicleObservation(v),
  fire:v.fire,buttoned:this.time<v.buttonedUntil,rounds:v.rounds,
  className:this.vehicleClass?this.vehicleClass(v).name:'Armor',
  role:this.vehicleClass?this.vehicleClass(v).role:'',
  gun:this.ensureWeapon?(this.ensureWeapon(v)?.name||null):null,
  nature:v.nature||null,ammo:v.ammo?{...v.ammo}:null,totalAmmo:this.vehicleAmmo(v),
  traverse:this.vehicleTraverse?this.vehicleTraverse(v):null,
  turretOff:v.turretOff||0,slewing:(v.turretSlew||0)>.05,
  systems:{...v.systems},armor:{...(v.armor||PLATE)},
  crew:(v.crew||[]).map((c     )=>({name:c.name,role:c.role,station:c.station||c.role,condition:c.condition,
   injury:Number((c.injury||0).toFixed(2)),stress:Number((c.stress||0).toFixed(2)),
   dismounted:!!c.dismounted,cause:c.cause})),
  lastHit:v.lastHit
 };
};
})();
