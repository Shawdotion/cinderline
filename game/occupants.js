/* GENERATED from src/occupants.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Occupants 1.0 — what is inside a vehicle that is not a crew station.

   Everything armoured in this game is a set of stations behind a plate, and that model is
   correct for a tank: the four men in it are doing four jobs, each in a specific place, each
   behind a specific thickness of steel. It is the wrong model for a wheeled utility vehicle,
   and the difference is the entire reason such a vehicle is interesting.

   A Mule carries a driver, a commander, a gunner standing in the ring, and four men sitting in
   the back with their rifles between their knees. Those four are not crew. They are passengers
   — infantry who happen to be in a box at the moment — and the box is 4 mm of sheet steel and
   glass. It stops nothing. A 5.56 ball round beats every face of it at any range in this
   simulation, which means:

     - The perforation roll is not the interesting question. It will perforate. The interesting
       question is WHO WAS SITTING WHERE.
     - A round that beats the plate by a factor of thirty does not stop at the first thing it
       touches. It goes through the near-side seat, across the compartment, and into the man on
       the far side. One round, two casualties. This file is mostly about that.
     - There is no spall, because there is no armour to spall off. What hurts people is the
       round itself and the glass.

   Everything here reuses the crew condition model in `armor.js`, so an occupant is wounded,
   knocked unconscious or killed by exactly the machinery that does it to a tank's loader, and
   turns up in the same casualty statistics and the same campaign report. */
(function(){
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const ensureVehicle=P.ensureVehicle,hitTable=P.hitTable,perforation=P.vehiclePerforation;
const A=S.armorModel;

/* The armour model looks a hit location up in its own table, so the seats have to be in it. It
   is the same object that S.armorModel.locations exposes, which is how a vehicle type armor.js
   has never heard of gets hit locations without armor.js being changed. */
const SEATS=12;
for(let i=0;i<SEATS;i++)
 A.locations['seat:'+i]={label:'Seat '+(i+1),plate:'side',passenger:true,seat:i};

const OCC={
 /* How far a round that has beaten the plate carries across the compartment.

    The measure is how much penetrative capacity the round had LEFT OVER after the plate, as a
    fraction of what it started with — not the overmatch ratio, which was the first thing tried
    here and was wrong. The armour model gives 7.62 ball about 8.8 mm of RHA and a utility
    vehicle's side about 4 mm, so a flank hit is a ratio of only 1.6 even though physically the
    plate has taken almost nothing out of the round. The spare fraction says the useful thing:
    7.62 through sheet steel has about a third of its capacity left and goes on into the man
    opposite; 7.62 through a carrier's 24 mm has none and stops in the first thing it meets. */
 carrySpare:.28,              // spare fraction below which the round stops where it lands
 carryScale:.6,               // how much of the severity it still has on the far side
 /* Glass. A utility vehicle is a third windows by area and they are not armoured glass. */
 glassShare:.3,
 glassSeverity:[.05,.28],
 /* An occupant is a passenger: no station, no job, and he is hit as the person he is. Severity
    bands are the crew model's, because being shot in a seat is not different from being shot in
    a turret. */
 severity:{ball:[.35,1.15],heavy:[.9,1.9],fragment:[.1,.6],blast:[.15,.75]},
 /* Getting out. Men in a vehicle that is hit get out of it, and how fast depends on whether
    anybody is still driving. */
 dismount:{ordered:1.1,underFire:.7,perMan:.45},
 bailAt:.5                    // damage fraction at which passengers get out without being told
};
S.occupantModel=OCC;

/* ---- who is aboard ---------------------------------------------------------------------------

   Seats come from the class. Each one holds a person, and where possible that person is drawn
   the same way every other person in this simulation is, so he has a name, a face and a record
   rather than being "passenger 3". */
P.ensureOccupants=function(v     ){
 if(!v||!v.vehicle)return[];
 const seats=this.vehicleClass(v).seats||0;
 if(!seats){v.occupants=[];return v.occupants;}
 /* (The evacuation 7.87) a car's, a van's or a motorcycle's seats are room, not men: empty until somebody gets in (a driver
    in traffic drives alone, and a car parked with its keys in waits for whoever comes) */
 if(this.vehicleClass(v).seatsEmpty&&v._occupantOwner!==v.id){v._occupantOwner=v.id;v.occupants=[];v.seatsEmptied=true;return v.occupants;}
 /* An empty seat list is a decision, not an absence. Without `seatsEmptied` the test below
    read "no occupants yet" and filled the vehicle up again on the very next call, so clearing
    the seats lasted until something asked about them — which is one frame. */
 if(v.occupants&&(v.occupants.length||v.seatsEmptied)&&v._occupantOwner===v.id)return v.occupants;
 /* No ensureVehicle call here. The wrapper below calls this one FROM ensureVehicle, so asking
    for the vehicle state from inside would recurse until the stack ran out. */
 v._occupantOwner=v.id;
 v.occupants=[];
 for(let i=0;i<seats;i++){
  /* Seats are laid out near side and far side so the geometry of a hit means something: a round
     that comes in from the left goes through the left-hand seats first. `side` is -1 for the
     left of the vehicle and +1 for the right, in vehicle-local coordinates. */
  const person=this.makePerson?this.makePerson(v.id+':seat:'+i):{name:'Passenger '+(i+1)};
  v.occupants.push({
   ...person,
   id:v.id+':seat:'+i,
   station:'Seat '+(i+1),
   passenger:true,
   seat:i,
   side:i%2?1:-1,
   row:Math.floor(i/2),
   condition:'Able',injury:0,stress:0,cause:null,dismounted:false
  });
 }
 /* Passengers live in the same list as the crew, so every piece of machinery that already deals
    with a man in a vehicle — injuring him, counting him as a casualty, getting him out when it
    burns — deals with a passenger without knowing there is such a thing. */
 v.crew=[...(v.crew||[]).filter((c     )=>!c.passenger),...v.occupants];
 return v.occupants;
};

/* ---- where a round goes ------------------------------------------------------------------------

   The hit table for a vehicle with seats has the seats in it. Armour-model tables are keyed
   `face:band`, and for a thin-skinned vehicle the hull band is mostly people. */
P.hitTable=function(v     ,key     ){
 const seats=v&&v.occupants&&v.occupants.length?v.occupants.filter((o     )=>!o.dismounted):null;
 if(!seats||!seats.length||!/:hull$|:turret$/.test(key))return hitTable.call(this,v,key);
 const base=hitTable.call(this,v,key).filter((e     )=>e[0]!=='ammunition');
 /* Weight the near-side seats up: a round from the left meets the left-hand seats first, and
    it is the geometry rather than a roll that decides which. `lateralSign` is set by the
    impact resolver and tells us which side the round came from. */
 const near=v.lastFaceSign||0;
 const table=base.map((e     )=>[e[0],e[1]*.55]);
 for(const o of seats){
  const facing=near===0?1:(o.side===near?2.3:.8);
  table.push(['seat:'+o.seat,3.2*facing/(1+o.row*.35)]);
 }
 return table;
};

/* ---- what it does when it gets there ------------------------------------------------------------

   A perforation into a seat hurts whoever is in it, and if the round beat the skin by a wide
   enough margin it keeps going and hurts the man behind or beside him too. */
P.vehiclePerforation=function(v     ,p     ,record     ,kind     ,ratio     ){
 if(!record.location||!String(record.location).startsWith('seat:'))
  return perforation.call(this,v,p,record,kind,ratio);

 const seat=Number(String(record.location).slice(5));
 const occupant=(v.occupants||[]).find((o     )=>o.seat===seat&&!o.dismounted);
 record.label=occupant?occupant.station+' — '+occupant.name:'Empty seat';
 record.behind=Number(clamp(ratio/12,.1,1).toFixed(3));
 v.structure=clamp(v.structure-.02,0,1);

 if(!occupant){
  record.effects.push('through an empty seat and out the far side');
  return;
 }

 /* How badly. A 12.7 mm round through a man in a seat is a different event from a 5.56, and the
    model distinguishes them by what the round is rather than by a flat compartment severity. */
 const heavy=(p.mass||0)>=.02;
 const band=kind==='fragment'?OCC.severity.fragment:heavy?OCC.severity.heavy:OCC.severity.ball;
 const severity=band[0]+this.random()*(band[1]-band[0]);
 const index=v.crew.indexOf(occupant);
 if(index>=0)this.injureCrew(v,index,severity,
  heavy?'heavy machine gun round through the body of the vehicle'
       :'round through the body of the vehicle',record);

 /* Glass. It is a third of the surface and it is not armoured. */
 if(this.random()<OCC.glassShare){
  const others=(v.occupants||[]).filter((o     )=>o!==occupant&&!o.dismounted);
  const cut=others[Math.floor(this.random()*others.length)];
  if(cut){
   const at=v.crew.indexOf(cut);
   if(at>=0)this.injureCrew(v,at,
    OCC.glassSeverity[0]+this.random()*(OCC.glassSeverity[1]-OCC.glassSeverity[0]),
    'glass',record);
  }
 }

 /* And on through. This is the thing that makes a thin-skinned vehicle a bad place to be: the
    round did not stop, it went through him and into the man on the far side. */
 const spare=record.penetration>0?clamp(1-record.effective/record.penetration,0,1):0;
 record.spare=Number(spare.toFixed(2));
 if(spare>=OCC.carrySpare&&this.random()<spare){
  const beyond=(v.occupants||[])
   .filter((o     )=>o!==occupant&&!o.dismounted&&(o.side!==occupant.side||o.row>occupant.row));
  const next=beyond[Math.floor(this.random()*beyond.length)];
  if(next){
   const at=v.crew.indexOf(next);
   if(at>=0)this.injureCrew(v,at,severity*OCC.carryScale,
    'same round, through '+occupant.name.split(' ')[0]+' and on',record);
   record.effects.push('carried through into '+next.station);
  }else{
   record.effects.push('out through the far side');
  }
 }
};

/* ---- no spall ---------------------------------------------------------------------------------

   The header says a thin-skinned vehicle has no armour to spall off, and that has to be true in
   the code as well as in the comment. The armour model sprays the compartment off the back face
   of a plate that held, which is a real effect at 24 mm and a fiction at 4 mm: sheet steel that
   stops a round has absorbed the whole round, and sheet steel that does not stop it has not
   sprayed anything. What hurts people in here is the round and the glass. */
const nonPerforation=P.vehicleNonPerforation;
P.vehicleNonPerforation=function(v     ,p     ,record     ,kind     ,ratio     ){
 if(!(v.occupants&&v.occupants.length))return nonPerforation.call(this,v,p,record,kind,ratio);
 record.effects.push('stopped by the body of the vehicle');
 v.structure=clamp(v.structure-.01,0,1);
 /* A heavy round or a warhead that failed to get through still rings everybody inside. */
 if(kind==='rocket'||(p.energy||0)>9000)
  for(let i=0;i<(v.crew||[]).length;i++)
   if(this.random()<.25)this.injureCrew(v,i,.08+this.random()*.18,'concussion',record);
};

/* The impact resolver knows which side the round came from; the hit table needs it, and it is
   computed one call earlier. Stash it rather than recomputing the geometry. */
const impact=P.vehicleImpact;
P.vehicleImpact=function(v     ,p     ,hit     ){
 if(v&&v.occupants&&v.occupants.length){
  const geometry=this.vehicleFace(v,p,hit);
  v.lastFaceSign=geometry.lateral>0?1:geometry.lateral<0?-1:0;
 }
 return impact.call(this,v,p,hit);
};

/* ---- getting out --------------------------------------------------------------------------------

   Men in a vehicle that is being hit get out of it, and the sooner the better: a stationary
   utility vehicle with seven men in it is one burst away from seven casualties. They come out
   as ordinary infantry and everything downstream treats them as such. */
P.dismountOccupants=function(v     ,reason     ){
 this.ensureOccupants(v);
 const out       =[];
 const able=(v.occupants||[]).filter((o     )=>!o.dismounted&&o.condition!=='Dead');
 if(!able.length)return out;
 const a=(v.angle||0)+Math.PI/2;
 able.forEach((o     ,i     )=>{
  o.dismounted=true;
  const side=o.side||(i%2?1:-1);
  const p={
   x:clamp(v.x+CinderDMath.cos(a)*side*(v.d/2+1.1)+CinderDMath.cos(v.angle||0)*(i*.7-1),2,this.map.w-2),
   y:clamp(v.y+CinderDMath.sin(a)*side*(v.d/2+1.1)+CinderDMath.sin(v.angle||0)*(i*.7-1),2,this.map.h-2)
  };
  /* newInfantry(team, role, squad, point) — the signature every other caller uses. */
  const u=this.newInfantry?.(v.team,o.role||'RIFLE',v.squad||('MOUNT-'+v.id),p);
  if(!u)return;
  u.x=p.x;u.y=p.y;
  /* He carries his condition out with him. A man who was hit in the back of a vehicle is a
     wounded man standing in a field, not a fresh rifleman. */
  if(o.condition==='Wounded'&&this.hurt)this.hurt(u,.35,'wounded in the vehicle');
  if(o.condition==='Unconscious'){u.incapacitated=true;u.intent='Dragged clear of the vehicle';}
  u.person=o;
  u.intent=reason||'Debussing';
  u.suppression=clamp((v.suppression||0)*.6,0,1);
  out.push(u);
 });
 v.crew=(v.crew||[]).filter((c     )=>!c.passenger||!c.dismounted);
 if(out.length)this.log('DISMOUNT',out.length+' men out of '+
  (this.vehicleClass(v).name||'the vehicle')+(reason?': '+reason:'.'));
 return out;
};

/* Empty seats, for a vehicle that is parked at a start line rather than carrying anybody.

   `ensureOccupants` fills every seat the class has, which is right for a vehicle that has just
   driven up with a section in it and wrong for one waiting to be loaded — and it meant the
   player could never put his own men in a Mule, because the Mule was always already full of
   four people he had not asked for. Called before anybody has been hurt, so there is nothing to
   account for: the men were never there. */
P.clearSeats=function(v     ){
 if(!v||!v.vehicle)return;
 this.ensureOccupants(v);
 v.occupants=[];
 v.seatsEmptied=true;
 v.crew=(v.crew||[]).filter((c     )=>!c.passenger);
 return v;
};

/* ---- readout ---------------------------------------------------------------------------------- */
P.occupantStatus=function(v     ){
 return (this.ensureOccupants(v)||[]).map((o     )=>({
  id:o.id,name:o.name,station:o.station,seat:o.seat,
  side:o.side<0?'left':'right',row:o.row,
  condition:o.condition,cause:o.cause,dismounted:!!o.dismounted
 }));
};

P.ensureVehicle=function(v     ){
 const out=ensureVehicle.call(this,v);
 if(v&&v.vehicle&&!v._seating&&(this.vehicleClass(v).seats||0)){
  v._seating=true;
  try{this.ensureOccupants(v);}finally{v._seating=false;}
 }
 return out;
};
})();
