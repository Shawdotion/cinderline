/* GENERATED from src/embark.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Embark 1.0 — getting into a vehicle and out of it as the same men.

   The Humvees could be driven. What could not be done with them was the thing they exist for,
   and five separate defects stood in the way, each of which on its own was enough:

   ONE. THE MEN WHO GOT OUT WERE NOT THE MEN WHO GOT IN. Embussing turned a soldier into a seat
   record and parked the soldier himself, not alive and not dead, for the rest of the battle.
   Debussing then made brand-new infantry out of the seat records — new ids, a made-up section
   called MOUNT-blue-mule, a fresh basic load — and the seat record carried the man's identity
   with its id overwritten by the seat's. So the section card lost them, the command net lost
   them, whatever they did afterwards was credited to nobody, and the campaign roster was told at
   the end that the four men who got in were standing fit exactly where they had boarded.

   TWO. RIDING WAS A CASUALTY. Everything that counts a force counts men who are alive, and a man
   in a seat was not. A company with a section aboard a Mule was that section short for the
   break-off rule; a side whose last men were in a vehicle had lost the battle; a section whose
   leader got in held a succession for him; a section half aboard looked depleted enough for
   reorganisation to merge it into another.

   THREE. THE AI SENT THE TRUCK FORWARD EMPTY. It told the section to walk to the vehicle and, in
   the same instant, told the vehicle to drive to the objective. The section walked to where the
   vehicle had been; the vehicle arrived alone. "RED 3 mounting Mule for 80 m" in the log was an
   empty utility vehicle driving at the enemy.

   FOUR. AN ORDER TO EMBUS DID NOT SURVIVE CONTACT. The route to the vehicle was issued once. The
   first thing that touched a man's route afterwards — returning fire, going to ground — ended
   it, and nothing ever sent him on again. "3 could not fit and are walking" was also untrue:
   those three were given no order at all.

   FIVE. NOBODY WAS HURT IN A VEHICLE. A passenger wounded in his seat was to be carried out
   wounded by a call to `this.hurt`, which does not exist.

   What replaces it is how mounted infantry actually works. THE VEHICLE COMES TO THE SECTION: a
   vehicle more than a short walk away drives to a pickup point beside the men, who wait for it
   rather than crossing open ground to reach it. It waits while they get in, and getting in takes
   the seconds it takes. The order to embus persists — a man pinned on the way goes to ground and
   carries on when he can. Men who do not fit are sent to the next vehicle with seats, or told
   plainly that they stay on foot. And the men who get out are the men who got in, carrying out
   exactly what happened to them in their seats. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const baseStep=P.step,baseDismount=P.dismountOccupants,baseVehicleOrders=P.vehicleOrders,
 baseThink=P.thinkUnit,baseGroupOrder=P.groupOrder,baseResolve=P.resolveObjectives;

const EMBARK={
 walkTo:14,                   // a vehicle this close is walked to; further, it comes to the men
 pickupRadii:[0,3,5,7,10,13], // metres around the section's centre tried for a pickup point
 door:1.2,                    // metres from the side of the hull at which a man is at the door
 embus:[2,3.6],               // seconds at the door: kit, a door, a seat, a weapon between knees
 debus:[1.4,2.6],             // seconds before a man who has just got out can do anything useful
 repath:1.2,                  // seconds between re-routing a man who has lost his way to the door
 wait:40,                     // seconds a vehicle waits at a pickup for men who are not coming
 overflow:80,                 // metres within which a second vehicle takes the men who did not fit
 /* The AI. Worth riding at all, how far a vehicle will come for a section, and how far short of
    the objective everybody gets out. */
 rideAt:70,
 /* (Wheels and tracks 7.344) How far a vehicle will come is no longer a reach (it was 140 m) but a sum: a lift is worth
    asking for when the drive to the men, their getting in and the ride beat the walk (liftWorth, below). The men's
    pace there is a loaded section's walk; getting in is four men through two doors at embus seconds each. */
 walkPace:1.3,                // m/s, a section on foot with its kit, moving tactically
 load:15,                     // seconds from the vehicle stopping beside them to moving off with them
 dropShort:34,
 quiet:60,
 contactRange:120           // a hostile seen this close puts the men out
};
S.embarkModel=EMBARK;

/* ---- who is where ---------------------------------------------------------------------------- */

/* A man in a seat is not on the ground and not a casualty. Everything that counts a force asks
   this rather than `alive`. */
P.embarked=function(u     ){return !!(u&&u.mounted&&u.embarkedUnit&&!u.dead);};
P.standing=function(u     ){return !!(u&&((u.alive&&!u.editorRemoved)||this.embarked(u)));};
P.embarkedCount=function(team     ){
 let n=0;for(const u of this.units)if(u.team===team&&!u.zombie&&this.embarked(u))n++;return n;
};
function freeSeats(sim     ,v     ){
 sim.ensureOccupants?.(v);
 const seats=sim.vehicleClass(v).seats||0;
 const aboard=(v.occupants||[]).filter((o     )=>!o.dismounted).length;
 const coming=sim.units.filter((u     )=>u.alive&&u.mountTarget===v.id).length;
 return Math.max(0,seats-aboard-coming);
}
P.freeSeats=function(v     ){return freeSeats(this,v);};
function movable(sim     ,v     ){
 return v&&v.hp>0&&!v.editorRemoved&&!v.knockedOut&&!v.destroyed&&!v.derelict&&
  (sim.vehicleMobility?sim.vehicleMobility(v)>0:true);
}
function centre(men     ){
 return{x:men.reduce((s     ,u     )=>s+u.x,0)/men.length,y:men.reduce((s     ,u     )=>s+u.y,0)/men.length};
}
/* How far a man is from the side of the vehicle, not its middle — measured to the same box the
   movement code keeps infantry out of (operations.js: w by d on the map axes, whatever way the
   vehicle faces), because that box is where he physically stops. Measured to the centre, a man
   at the tailgate of a five-metre vehicle was "too far" and walked round it; measured to a hull
   rotated differently from the collision box, a door could be inside the box and unreachable. */
function hullGap(u     ,v     ){
 return Math.hypot(Math.max(0,Math.abs(u.x-v.x)-(v.w||4.6)/2),Math.max(0,Math.abs(u.y-v.y)-(v.d||2.2)/2));
}
/* The door he goes to. With boarding.js loaded that is one of the vehicle's actual doors — the Mule's
   rear doors, a lorry's tailgate — the one he will be through soonest, counting the men already
   using it; without it, the nearest side of the box. */
function doorFor(sim     ,u     ,v     ){
 if(sim.boardingDoorFor)return sim.boardingDoorFor(v,u);
 const hw=(v.w||4.6)/2+.7,hd=(v.d||2.2)/2+.7;
 const doors=[{x:v.x,y:v.y+hd},{x:v.x,y:v.y-hd},{x:v.x+hw,y:v.y},{x:v.x-hw,y:v.y}]
  .filter(p=>!sim.blocked(Math.round(p.x),Math.round(p.y),.29))
  .sort((a,b)=>dist(a,u)-dist(b,u));
 return doors[0]||{x:v.x,y:v.y};
}

/* Somewhere the vehicle can stop beside the men: clear for its hull, and on a route it can
   drive. Tried outward from the section's centre, nearest the vehicle first at each radius. */
P.pickupPoint=function(v     ,c     ){
 const r=v.navRadius||1.6;
 const tried=[];
 for(const rad of EMBARK.pickupRadii){
  const n=rad?12:1;
  const ring=[];
  for(let i=0;i<n;i++){
   const a=i/n*Math.PI*2;
   const p={x:clamp(Math.round(c.x+CinderDMath.cos(a)*rad),3,this.map.w-3),y:clamp(Math.round(c.y+CinderDMath.sin(a)*rad),3,this.map.h-3)};
   if(!this.blocked(p.x,p.y,r,true))ring.push(p);
  }
  ring.sort((a,b)=>dist(a,v)-dist(b,v));
  for(const p of ring){
   if(tried.length>=5)return null;
   tried.push(p);
   if(dist(v,p)<2)return p;
   const path=this.pathTo(v,p,true);
   if(path.length)return{...p,path};
  }
 }
 return null;
};

/* ---- getting in --------------------------------------------------------------------------------

   One call for the player and the AI alike. Returns what a section commander would say. */
P.mountUp=function(ids     ,vehicleId     ,opts     ={}){
 const v=(this.vehicles||[]).find((x     )=>x.id===vehicleId&&x.hp>0&&!x.editorRemoved);
 if(!v)return{error:'No vehicle there.'};
 const cls=this.vehicleClass(v);
 if(!(cls.seats>0))return{error:cls.name+' has no seats.'};
 this.ensureOccupants?.(v);
 const men=ids.map((id     )=>this.entity(id)).filter((u     )=>u&&u.alive&&!u.vehicle&&!u.incapacitated&&
  u.team===v.team);
 if(!men.length)return{error:'Nobody free to put in it.'};
 /* A new order replaces an old one: anybody already on his way to a vehicle is released from it
    first, so he is not counted against the seats twice. */
 for(const u of men)if(u.mountTarget){u.mountTarget=null;u.embusUntil=null;}
 let free=freeSeats(this,v);
 if(free<=0)return{error:cls.name+' is full.'};
 /* Nearest first: the men closest to the vehicle take its seats, and anybody left over is the
    part of the section furthest from it. */
 men.sort((a     ,b     )=>dist(a,v)-dist(b,v));
 /* (Room aboard) as many of them as its seats have room for, each his breadth on a bench (aboard.ts seatsFor): three
    soldiers in plates do not fit a car's back seat, and the third goes to the next vehicle or walks */
 if(this.seatsFor)free=this.seatsFor(v,men,free);
 if(free<=0)return{error:'No room in the '+cls.name+' for them.'};
 const riders=men.slice(0,free),left=men.slice(free);
 const c=centre(riders);
 /* The vehicle comes to them unless they are practically beside it or it cannot move. */
 let fetching=false,note=null;
 if(dist(v,c)>EMBARK.walkTo&&movable(this,v)&&!(v.occupants||[]).some((o     )=>!o.dismounted&&o.passenger)){
  const at=this.pickupPoint(v,c);
  if(at){
   v.lift={phase:'pickup',at:{x:at.x,y:at.y},riders:riders.map((u     )=>u.id),by:opts.by||'player',
    squad:riders[0].squad,since:this.time,until:this.time+EMBARK.wait+dist(v,at)/2,goal:opts.goal||null};
   v.path=at.path||[];
   v.intent='Coming forward to pick up '+riders[0].squad;
   fetching=true;
  }else if(opts.by==='ai'){
   /* (Wheels and tracks 7.344) A lift the AI asked for is the vehicle coming to them, which is what made it worth asking
      for (liftWorth); with no way to them it is not a lift. Sent to walk to it instead, RED 3 walked 200 m to a Mule
      to ride 88 (seed 23). The player's order to embus still sends the men to it. */
   for(const u of riders){u.mountTarget=null;u.embusUntil=null;}
   v.lift=null;
   return{error:'The '+cls.name+' cannot reach them.'};
  }else note='The vehicle cannot reach them; they are walking to it.';
 }
 if(!fetching)v.lift={phase:'loading',at:{x:v.x,y:v.y},riders:riders.map((u     )=>u.id),by:opts.by||'player',
  squad:riders[0].squad,since:this.time,until:this.time+EMBARK.wait+dist(v,c)/1.2,goal:opts.goal||null};
 /* `riding` is the vehicle's public statement of the job: which section, to where. */
 if(opts.goal)v.riding={squad:riders[0].squad,goal:{...opts.goal}};
 for(const u of riders){
  u.manual=opts.by==='ai'?u.manual:true;
  u.mountTarget=v.id;
  u.embusUntil=null;u.embarkRouteAt=0;u.embarkBest=null;u.embarkTried=false;
  u.commitUntil=0;
  u.path=[];u.goal=null;
  u.intent=fetching?'Waiting for the '+cls.name:'Moving to embus';
 }
 /* The ones who did not fit go to the next vehicle with seats, if there is one near. */
 let overflow=null;
 if(left.length&&!opts.noOverflow){
  const next=(this.vehicles||[]).filter((x     )=>x!==v&&x.team===v.team&&x.hp>0&&!x.editorRemoved&&!x.lift&&
   (this.vehicleClass(x).seats||0)>0&&freeSeats(this,x)>0&&dist(x,centre(left))<EMBARK.overflow&&(opts.by!=='ai'||this.liftFree(x)))
   .sort((a     ,b     )=>dist(a,centre(left))-dist(b,centre(left)))[0];
  if(next){
   const r=this.mountUp(left.map((u     )=>u.id),next.id,{...opts,noOverflow:true});
   if(!r.error)overflow={name:this.vehicleClass(next).name,men:r.men};
  }
 }
 const walking=left.length-(overflow?overflow.men:0);
 const parts=[];
 if(fetching)parts.push(cls.name+' is coming to them');
 if(note)parts.push(note);
 if(overflow)parts.push(overflow.men+' to the '+overflow.name);
 if(walking>0)parts.push(walking+' stay on foot: no seat free');
 return{said:'Get in.',men:riders.length+(overflow?overflow.men:0),
  note:parts.length?parts.join('; ')+'.':null};
};

/* The seat a man takes, and the record the vehicle's damage model keeps for it. His own person
   is not copied into the seat and changed there: the seat holds a reference to who he is, so the
   man who gets out is the same man, with the same record. */
function takeSeat(sim     ,v     ,u     ,want      ){
 sim.ensureOccupants?.(v);
 const seats=sim.vehicleClass(v).seats||0;
 const aboard=(v.occupants||[]).filter((o     )=>!o.dismounted);
 if(aboard.length>=seats)return false;
 const used=new Set(aboard.map((o     )=>o.seat));
 /* (Mount up 7.150) the seat he came for, by its door (doorway.ts), else the first free */
 let seat=0;if(want!=null&&want>=0&&want<seats&&!used.has(want))seat=want;else while(used.has(seat))seat++;
 /* (Room aboard) a seat with room for him beside the men already on its bench (aboard.ts seatFits), the one he came for if
    it has; none, and he does not get in */
 if(sim.seatFits&&!sim.seatFits(v,seat,u)){let s=-1;for(let k=0;k<seats;k++)if(!used.has(k)&&sim.seatFits(v,k,u)){s=k;break;}if(s<0)return false;seat=s;}
 /* (Room aboard) put straight into a seat that has him take his pack off (not by a way, whose 'pack' beat does it), it is off */
 if(!u.packOff&&CinderSim.Simulation.packOf&&CinderSim.Simulation.packOf(u)&&sim.aboardSite){
  const st=sim.aboardSite(v,{passenger:true,seat,side:seat%2?1:-1,row:Math.floor(seat/2),unitId:u.id},null,{}).stow;
  if(st)u.packOff={where:st,vid:v.id};
 }
 const person=u.person||{};
 /* A copy of who he is, for everything that reads a vehicle's crew list as people (the portrait,
    the crew panel); the soldier keeps his own record, untouched, and gets it back at the door. */
 const occupant={
  ...person,name:person.name||u.squad,
  id:v.id+':seat:'+seat,station:'Seat '+(seat+1),passenger:true,
  seat,side:seat%2?1:-1,row:Math.floor(seat/2),
  condition:'Able',injury:0,stress:clamp(u.suppression||0,0,1),cause:null,dismounted:false,
  role:u.weapon,unitId:u.id,personRef:person,
  /* (Mount up 7.150) his weight with his kit, on his seat (doorway.ts: the hull carries it) */
  _kg:sim.locoMass?sim.locoMass(u):104,_site:null
 };
 const slot=(v.occupants||[]).findIndex((o     )=>o.seat===seat);
 if(slot>=0)v.occupants[slot]=occupant;else (v.occupants??=[]).push(occupant);
 v.crew=[...(v.crew||[]).filter((c     )=>!(c.passenger&&c.seat===seat)),occupant];
 u.alive=false;u.editorRemoved=true;u.mounted=v.id;u.embarkedUnit=true;u.seat=seat;
 u.mountTarget=null;u.embusUntil=null;u.path=[];u.goal=null;
 u.intent='Aboard the '+sim.vehicleClass(v).name;
 u.x=v.x;u.y=v.y;CinderSim.menMoved();
 return true;
}

/* For whatever puts men straight into a vehicle's seats (Shores 5.9: a section loaded into its amphibian at sea). */
P.takeSeat=function(v     ,u     ,want      ){return takeSeat(this,v,u,want);};

/* A man told to embus. Runs in place of his ordinary thinking while the order stands: he goes
   to the vehicle when it is there to go to, goes to ground when he is pinned and carries on when
   he is not, and gets in at the door in the time it takes. */
P.embarkThink=function(u     ){
 const v=(this.vehicles||[]).find((x     )=>x.id===u.mountTarget);
 if(!v||v.hp<=0||v.editorRemoved){u.mountTarget=null;u.intent='The vehicle is gone: on foot';return false;}
 const lift=v.lift;
 if(this.perceive)this.perceive(u);
 if(u.suppression>.65){u.path=[];u.posture='prone';u.intent='Pinned on the way to the vehicle';return true;}
 /* Waiting for the vehicle to arrive. He stays where he is, low, rather than meeting it
    halfway across open ground. */
 if(lift&&lift.phase==='pickup'&&hullGap(u,v)>EMBARK.walkTo){
  u.path=[];u.posture=u.suppression>.3?'prone':'crouch';u.intent='Waiting for the '+this.vehicleClass(v).name;return true;
 }
 /* (Mount up 7.150) a vehicle with the battle's own doors: his seat and its door chosen, he goes to stand at it and gets
    in by his own body (doorway.ts); null leaves him to the door point and its seconds below */
 if(this.wayApproach&&u.embusUntil==null){const r=this.wayApproach(u,v);if(r!=null)return r;}
 /* At the door — or as close to it as the ground, the other men and the vehicle parked beside
    it let him get: a man a couple of metres from a door who has stopped getting any closer
    reaches it. */
 const door=this.boardingDoorFor&&!u.embusUntil?doorFor(this,u,v):null;
 const gap=door?dist(u,door):hullGap(u,v);
 if(u.embarkBest==null||gap<u.embarkBest-.15){u.embarkBest=gap;u.embarkBestAt=this.time;}
 const stalled=gap<=EMBARK.door+1.2&&this.time-(u.embarkBestAt||this.time)>2;
 if(u.embusUntil!=null||gap<=EMBARK.door||stalled||(!u.path.length&&gap<=EMBARK.door+1.2&&u.embarkTried)){
  u.path=[];
  u.posture='crouch';
  if(u.embusUntil==null){
   /* A door passes one man at a time (boarding.js). Somebody already in it: he waits beside it. */
   if(door&&this.claimDoor){
    const until=this.claimDoor(v,u,door);
    if(until==null){
     const wait=this.stackBeside(v,door,u);
     if(dist(u,wait)>.8)u.path=[{x:wait.x,y:wait.y}];
     u.intent='Waiting his turn to get in';
     return true;
    }
    u.embusUntil=until;u.embarkDoor=door.i;
   }else{
    const [a,b]=EMBARK.embus;
    u.embusUntil=this.time+a+this.random()*(b-a);
   }
   u.intent='Embussing';
  }
  return true;
 }
 u.embusUntil=null;
 if(!u.path.length||this.time>=(u.embarkRouteAt||0)){
  u.embarkRouteAt=this.time+EMBARK.repath;
  const door=doorFor(this,u,v);
  if(!u.path.length||dist(u.path[u.path.length-1],door)>2)u.path=this.pathTo(u,door);
  u.embarkTried=true;
 }
 u.posture=u.suppression>.35?'crouch':'stand';
 u.pace=u.suppression>.35?'walk':'run';
 u.intent='Moving to embus';
 return true;
};
P.thinkUnit=function(u     ){
 if(u&&u.alive&&u.mountTarget&&this.embarkThink(u))return;
 return baseThink.call(this,u);
};
/* The command-layer version of a man at the door, which command.js calls every step. */
P.stepMounting=function(){
 for(const u of this.units){
  if(!u.alive||!u.mountTarget||u.embusUntil==null)continue;
  const v=(this.vehicles||[]).find((x     )=>x.id===u.mountTarget);
  if(!v||v.hp<=0){u.mountTarget=null;u.embusUntil=null;continue;}
  if(hullGap(u,v)>EMBARK.door+2){u.embusUntil=null;continue;}
  if(this.time<u.embusUntil)continue;
  if(!takeSeat(this,v,u)){u.mountTarget=null;u.embusUntil=null;u.intent='No seat left: staying on foot';continue;}
  this.log('EMBUS',(u.person?.name||'A rifleman')+' aboard the '+this.vehicleClass(v).name+'.');
 }
};

/* ---- getting out -----------------------------------------------------------------------------

   The men who get out are the men who got in, carrying out what happened to them in their seats.
   A seat that was never a soldier on this field — the men a vehicle arrived with — still comes
   out as new infantry, which is what it always was. */
const REGIONS=['chest','abdomen','arms','legs','arms','legs'];
/* One man out of one seat: the soldier who got in, standing beside the vehicle, with what
   happened to him in the seat. Returns him, or null if he did not come out alive. */
P.restoreRider=function(v     ,o     ,i     ,reason     ){
 const u=this.unitById(o.unitId);
 o.dismounted=true;
 if(!u||u.mounted!==v.id)return null;
 if(o.condition==='Dead'){this.killAboard(u,v,o);return null;}
 const a=(v.angle||0)+Math.PI/2,side=o.side||(i%2?1:-1);
 let p={
  x:clamp(v.x+CinderDMath.cos(a)*side*((v.d||2.2)/2+1.1)+CinderDMath.cos(v.angle||0)*(i*.7-1),2,this.map.w-2),
  y:clamp(v.y+CinderDMath.sin(a)*side*((v.d||2.2)/2+1.1)+CinderDMath.sin(v.angle||0)*(i*.7-1),2,this.map.h-2)
 };
 // The other side if this one is against a wall.
 if(this.blocked(p.x,p.y,.23))p={x:clamp(2*v.x-p.x,2,this.map.w-2),y:clamp(2*v.y-p.y,2,this.map.h-2)};
 u.x=p.x;u.y=p.y;CinderSim.menMoved();
 /* A placement (Move 6.1): he is put on the ground beside the hull with no way of his own; his body takes him down
    into a crouch from wherever he sat (the posture below is a wish in a step). Read by nobody with the switch off. */
 if(this.markPlaced)this.markPlaced(u);u._vx=0;u._vy=0;u._lx=u.x;u._ly=u.y;
 u.alive=true;u.editorRemoved=false;u.mounted=null;u.embarkedUnit=false;u.seat=null;
 u.path=[];u.goal=null;u.posture='crouch';u.seen=[];
 u.suppression=clamp(Math.max(u.suppression||0,(o.stress||0)*.8,(v.suppression||0)*.6),0,1);
 const [lo,hi]=EMBARK.debus;
 u.reactionUntil=this.time+lo+this.random()*(hi-lo);
 u.intent=reason||'Debussing';
 /* What happened in the seat. The damage model kept it as it keeps any man in a vehicle; out
    here it becomes a wound like any other. */
 if(o.injury>0&&(o.condition==='Wounded'||o.condition==='Unconscious')&&this.addWound){
  const region=REGIONS[Math.floor(this.random()*REGIONS.length)];
  this.addWound(u,region,clamp(o.injury*.7,.1,1.2),o.cause||'hit in the vehicle',0,null);
 }
 if(o.condition==='Unconscious'&&u.alive&&this.incapacitate){
  this.incapacitate(u,false,'Pulled out of the vehicle unconscious');
  u.intent='Dragged clear of the vehicle';
 }
 return u;
};
/* A crew bailing out of a vehicle walks its whole crew list, which includes the seats. A seat
   that is one of our soldiers is that soldier, not a new rifleman in a section called CREW. */
const baseDismountCrew=P.dismountCrew;
P.dismountCrew=function(v     ,c     ,reason     ){
 if(c&&c.passenger&&c.unitId!=null){
  if(c.dismounted)return null;
  const u=this.restoreRider(v,c,c.seat||0,reason);
  v.crew=(v.crew||[]).filter((x     )=>x!==c);
  return u;
 }
 return baseDismountCrew?baseDismountCrew.call(this,v,c,reason):null;
};
P.dismountOccupants=function(v     ,reason     ){
 this.ensureOccupants?.(v);
 const out=[];
 const mine=(v.occupants||[]).filter((o     )=>!o.dismounted&&o.unitId!=null);
 let i=0;
 for(const o of mine){const u=this.restoreRider(v,o,i,reason);if(u){out.push(u);i++;}}
 v.crew=(v.crew||[]).filter((c     )=>!c.passenger||!c.dismounted);
 // Anybody else aboard is what the vehicle arrived with, and comes out the old way.
 const others=baseDismount.call(this,v,reason);
 const all=out.concat(others||[]);
 if(out.length&&!(others||[]).length)
  this.log('DISMOUNT',out.length+' men out of the '+(this.vehicleClass(v).name||'vehicle')+(reason?': '+reason:'.'));
 if(v.lift&&v.lift.phase!=='pickup'&&v.lift.phase!=='loading')v.lift=null;
 return all;
};

/* A man killed in his seat. The damage model has already counted and reported him; this only
   makes the soldier agree with his seat, so that the section, the debrief and the roster do. */
P.killAboard=function(u     ,v     ,o     ){
 if(u.dead)return;
 u.dead=true;u.incapacitated=false;u.alive=false;u.editorRemoved=true;u.embarkedUnit=false;
 u.intent='Killed in the '+(this.vehicleClass(v).name||'vehicle')+': '+(o&&o.cause||'hit in his seat');
 (u.wounds??=[]).push({region:'chest',severity:2,cause:o&&o.cause||'hit in the vehicle',time:this.time,bleed:0,aboard:true});
 if(u.vitals){u.vitals.blood=0;u.vitals.bleed=0;}
};

/* (Word of command 7.380) GETTING IN AND OUT BY HIMSELF. The man in the player's hands thinks for nobody's orders
   (possess.ts), so the order to embus never moves him: he walks to the vehicle himself and asks at its door. He is
   given what a man told to embus is given at it, by the same code: his seat and door (doorway.ts), his way in through it
   beat by beat with his own body, or where a vehicle has no ways, the door and its seconds (boarding.ts claimDoor, then
   stepMounting's takeSeat). Out, he goes by the vehicle's own queue and door, alone (dismountOccupants' `only`). */
const HAND={near:2.2,face:1.25};
/* The vehicle of his side, or one with nobody aboard, beside him and before him, with a seat he would fit: what E gets
   him into. */
P.boardableNear=function(u     ){
 if(!u||!u.alive||u.incapacitated||u.mounted)return null;
 let best=null,bd=Infinity;
 for(const v of this.vehicles||[]){
  if(v.hp<=0||v.editorRemoved||v.destroyed)continue;
  const cls=this.vehicleClass(v);if(!(cls.seats>0))continue;
  const g=hullGap(u,v);if(g>HAND.near||g>=bd)continue;
  const crewed=(v.crew||[]).some((c     )=>!c.dismounted&&c.condition!=='Dead');
  if(v.team!==u.team&&crewed)continue;
  const f=u.ctrl&&u.ctrl.yaw!=null?u.ctrl.yaw:(u.facing||0),a=Math.atan2(v.y-u.y,v.x-u.x);
  if(g>.6&&Math.abs(Math.atan2(Math.sin(a-f),Math.cos(a-f)))>HAND.face)continue;
  best=v;bd=g;
 }
 return best;
};
P.boardByHand=function(u     ,v     ){
 if(!u||!u.alive||u.incapacitated||u.mounted)return{error:'He cannot get in now.'};
 if(!v||v.hp<=0||v.editorRemoved)return{error:'There is nothing to get into.'};
 const cls=this.vehicleClass(v);
 if(!(cls.seats>0))return{error:'The '+cls.name+' has no seats.'};
 this.ensureOccupants?.(v);
 if(freeSeats(this,v)<=0)return{error:'The '+cls.name+' is full.'};
 if(this.seatsFor&&this.seatsFor(v,[u],1)<=0)return{error:'No room for him in the '+cls.name+'.'};
 if(hullGap(u,v)>HAND.near+1)return{error:'Go up to the '+cls.name+' first.'};
 u.mountTarget=v.id;u.embusUntil=null;u.embarkTried=true;
 const r=this.wayInByHand?this.wayInByHand(u,v):null;
 if(r&&r.way)return{said:'Getting into the '+cls.name+'.',seat:r.seat,way:true};
 if(r&&(r.far||r.busy)){
  u.mountTarget=null;
  if(r.busy)return{error:'Somebody is in that door: wait for him.',at:r.at};
  const side=((r.at.x-v.x)*Math.cos(v.angle||0)+(r.at.y-v.y)*Math.sin(v.angle||0))<0?'back':'front';
  return{error:'His door is at the '+side+' '+(((r.at.x-v.x)*-Math.sin(v.angle||0)+(r.at.y-v.y)*Math.cos(v.angle||0))>0?'left':'right')+': '+Math.round(r.far)+' m.',at:r.at};
 }
 /* no ways in this one: the door and the seconds it takes, as embarkThink at a door */
 const door=this.boardingDoorFor?this.boardingDoorFor(v,u):null;
 const gap=door?dist(u,door):hullGap(u,v);
 if(gap>EMBARK.door+1.4){u.mountTarget=null;return{error:'Go round to its door: '+Math.round(gap)+' m.',at:door};}
 let until=null;
 if(door&&this.claimDoor){until=this.claimDoor(v,u,door);if(until==null){u.mountTarget=null;return{error:'Somebody is in that door: wait for him.',at:door};}}
 else{const [a,b]=EMBARK.embus;until=this.time+a+this.random()*(b-a);}
 u.embusUntil=until;u.embarkDoor=door?door.i:null;u.path=[];u.posture='crouch';u.intent='Embussing';
 return{said:'Getting into the '+cls.name+'.',until};
};
P.getOutByHand=function(u     ){
 const v=u&&u.mounted?(this.vehicles||[]).find((x     )=>x.id===u.mounted):null;
 if(!v)return{error:'He is not in anything.'};
 if((v.egress&&v.egress.queue||[]).some((x     )=>x.unitId===u.id))return{said:'Getting out.'};
 const out=this.dismountOccupants(v,'Getting out',u.id);
 return out&&out.length?{said:'Getting out of the '+this.vehicleClass(v).name+'.'}:{error:'He cannot get out here.'};
};
P.debus=function(vehicleId     ,reason     ){
 const v=(this.vehicles||[]).find((x     )=>x.id===vehicleId);
 if(!v)return{error:'No such vehicle.'};
 const out=this.dismountOccupants(v,reason||'Debussing');
 return out.length?{said:'Out, both sides.',men:out.length}:{error:'Nobody aboard to get out.'};
};

/* ---- the vehicle's side of it ----------------------------------------------------------------- */

P.stepLifts=function(){
 for(const v of this.vehicles||[]){
  const L=v.lift;
  if(!L)continue;
  if(v.hp<=0||v.editorRemoved||v.knockedOut||v.destroyed){this.endLift(v,'The vehicle is out of action.');continue;}
  const riders=L.riders.map((id     )=>this.unitById(id)).filter(Boolean);
  const coming=riders.filter((u     )=>u.alive&&u.mountTarget===v.id);
  const aboard=riders.filter((u     )=>this.embarked(u)&&u.mounted===v.id);
  /* Nobody is going to use it: stand down. */
  if(L.phase!=='riding'&&!coming.length){
   if(aboard.length&&L.goal&&L.by==='ai')this.startRide(v);
   else this.endLift(v,aboard.length?null:'Nobody came.');
   continue;
  }
  // The classic vehicle planner in operations.js must not take the wheel during a lift.
  v.nextPlan=this.time+5;
  if(L.phase==='pickup'){
   if(dist(v,L.at)<2.5||!v.path.length){L.phase='loading';v.path=[];v.intent='Waiting for '+L.squad+' to get in';}
  }else if(L.phase==='loading'){
   v.path=[];
   if(this.time>L.until){
    /* It has waited long enough. Whoever has not made it stays on foot. */
    for(const u of coming){u.mountTarget=null;u.embusUntil=null;u.intent='Missed the vehicle: on foot';}
    if(aboard.length&&L.goal&&L.by==='ai')this.startRide(v);
    else this.endLift(v,null);
   }
  }else if(L.phase==='riding'){
   const contact=this.liftContact(v);
   const arrived=dist(v,L.goal)<3||!v.path.length;
   if(contact||arrived){
    this.debus(v.id,contact?'Contact: everybody out':'Debussing short of the objective');
    v.lift=null;v.riding=null;v.path=[];
   }
  }
 }
};
/* Contact, for a vehicle carrying men: it is being shot at, or it can see somebody hostile close
   enough to matter. Seeing a man two hundred metres away across open ground is not a reason to
   put a section out in the middle of a field. */
P.liftContact=function(v     ){
 if((v.suppression||0)>.3)return true;
 /* (Wheels and tracks 7.344) ...or it has just been hit, or it can no longer move: a Mule struck by a tank's round 900 m
    off stood where it stopped with its four passengers in it for forty seconds, nothing in sight within 120 m to put
    them out (seed 23). Hit, a thin-skinned vehicle is the worst place on the field to sit. */
 if(v.lastHit&&this.time-v.lastHit.time<6)return true;
 if(this.vehicleMobility&&this.vehicleMobility(v)<=0)return true;
 for(const id of v.seen||[]){const e=this.entity(id);if(e&&e.team!==v.team&&(e.alive||e.hp>0)&&dist(e,v)<EMBARK.contactRange)return true;}
 return false;
};
P.startRide=function(v     ){
 const L=v.lift;
 L.phase='riding';
 v.path=this.pathTo(v,L.goal,true);
 if(!v.path.length){this.debus(v.id,'No route forward: out here');v.lift=null;return;}
 v.intent='Carrying '+L.squad+' forward';
 this.log('TRANSPORT',L.squad+' aboard the '+this.vehicleClass(v).name+', moving '+Math.round(dist(v,L.goal))+' m.');
};
P.endLift=function(v     ,why     ){
 const L=v.lift;if(!L)return;
 for(const id of L.riders){const u=this.unitById(id);if(u&&u.alive&&u.mountTarget===v.id){u.mountTarget=null;u.embusUntil=null;u.intent=why||'On foot';}}
 v.lift=null;
 if(!(v.occupants||[]).some((o     )=>!o.dismounted&&o.passenger))v.riding=null;
 if(L.phase!=='riding')v.path=[];
};

/* While a vehicle is fetching, loading or carrying, its own orders do not move it — except for
   the second and a half in which a rocket is in the air, which beats everything. */
P.vehicleOrders=function(v     ){
 if(v&&v.lift&&!(this.incomingRocket&&this.incomingRocket(v)))return;
 return baseVehicleOrders.call(this,v);
};

/* A player order to a vehicle that is on a lift is the player taking the wheel. */
P.groupOrder=function(ids     ,kind     ,at     ,opts     ){
 for(const id of ids||[]){
  const v=typeof id==='string'?(this.vehicles||[]).find((x     )=>x.id===id):null;
  if(v&&v.lift)this.endLift(v,'The vehicle was ordered elsewhere.');
 }
 return baseGroupOrder.call(this,ids,kind,at,opts);
};

/* ---- the AI --------------------------------------------------------------------------------------

   A section with a long way to go, no contact near it and a vehicle with seats within reach asks
   for the vehicle, which comes to it; it gets in; the vehicle drives it to a point short of the
   objective and it gets out there, or sooner if anything is seen on the way. */

/* (Wheels and tracks 7.344) WHO MAY BE LENT. A vehicle with seats is a lift only when lending it costs the side nothing it
   is using. A Mule's seats are what it is for, so it goes whenever a section wants it, unless it is in a fight this
   moment (firing, hit or pinned in the last twenty seconds): between lifts it fights with its ring gun (ai-vehicles.js),
   and a crew does not leave a gun mid-burst to fetch men. Anything else with seats (the Jackal's two) goes only while it
   waits with nothing to do. The same question is asked for the men a Mule's four seats leave (mountUp's overflow) and
   for a casualty run (field-medicine.js casevacVehicle), so a gun truck on overwatch is never pulled off its gun to
   carry three men. */
P.liftFree=function(v     ){
 if(!v||v.civilian||v.evac||!this.vehicleUnderAI(v))return false;
 if((this.vehicleClass(v).seats||0)<=0)return false;
 if(v.vehicleClass!=='utility'){const job=v.task&&v.task.type;return !job||job==='RESERVE'||job==='STANDBY';}
 const t=this.time;
 if((v.suppression||0)>.25||t-(v.shotAt??-99)<20||t-(v.mountFiredAt??-99)<20)return false;
 return !(v.lastHit&&t-v.lastHit.time<20);
};
/* (Wheels and tracks 7.344) WORTH THE WAIT. The vehicle comes to the men, takes them in and drives them there:
      t_ride = (d_v + far) / v_drive + t_load,   t_walk = far / v_walk,   asked for when t_ride < t_walk.
   v_drive is the class's tactical speed (the pace its driver keeps in a fight: drive.js) on the ground it is on, a Mule's
   4.4 m/s cut to 2.4 off a road by its offRoad; v_walk a loaded section's 1.3 m/s. It replaces a fixed 140 m reach, which
   on a kilometre field left every vehicle but the nearest out of it. Seed 23's CHARLIE, 327 m from its goal with a Mule
   218 m behind it: 252 s on foot, 240 s by the Mule. */
P.liftPace=function(v     ){
 const cls=this.vehicleClass(v);
 const off=cls.offRoad??(cls.wheeled?.6:.85);
 return Math.max(.5,(cls.speed||2)*(this.onRoad&&this.onRoad(v.x,v.y)?1:off));
};
P.liftWorth=function(v     ,c     ,far        ){
 return (dist(c,v)+far)/this.liftPace(v)+EMBARK.load<far/EMBARK.walkPace;
};
/* (Wheels and tracks 7.344) WHERE THEY GET OUT: short of the objective, on ground the vehicle can drive to, and neither
   there nor on the way in the sight of a gun the side knows can kill it (ai-vehicles.js killersKnown, exposedTo). Tried
   from the old 34 m short back towards the men; when none will do, they walk. The one point 34 m short was taken as it
   came: off a bridge's end it had no route, and a section that had waited half a minute to get in was put out where it
   had got in ("No route forward: out here", two of seed 23's first three lifts). Returns the point and the route to it. */
/* the sections not to be asked about again yet, by battle (kept off the squads, whose shape is the battle's) */
const NO_LIFT=new WeakMap();
const noLift=(sim     )=>{let m=NO_LIFT.get(sim);if(!m)NO_LIFT.set(sim,m=new Map());return m;};
P.liftDrop=function(v     ,c     ,g     ){
 const dx=g.x-c.x,dy=g.y-c.y,l=Math.hypot(dx,dy)||1,r=v.navRadius||1.6;
 const killers=this.killersKnown?this.killersKnown(v):[];
 for(const back of [EMBARK.dropShort,EMBARK.dropShort+20,EMBARK.dropShort+45,EMBARK.dropShort+80]){
  if(back>EMBARK.dropShort&&l-back<EMBARK.rideAt)break;
  const p={x:clamp(Math.round(g.x-dx/l*back),4,this.map.w-4),y:clamp(Math.round(g.y-dy/l*back),4,this.map.h-4)};
  if(this.blocked(p.x,p.y,r,true))continue;
  if(killers.length&&this.exposedTo(v,p,killers))continue;
  const route=this.pathTo(v,p,true);
  if(!route.length)continue;
  if(killers.length&&this.routeExposed&&this.routeExposed(v,route,killers))continue;
  return{...p,route};
 }
 return null;
};
P.stepTransportAI=function(){
 if(this.aiAuthoredScene&&this.aiAuthoredScene())return;
 if(this.time<(this._rideAt||0))return;
 this._rideAt=this.time+3;
 for(const v of this.vehicles||[]){
  /* A vehicle carrying a section gets it out on contact, or when it is close to where it was
     taking them — however it got there. */
  if(v.riding&&(v.occupants||[]).some((o     )=>!o.dismounted&&o.passenger)&&this.vehicleUnderAI(v)){
   const contact=this.liftContact(v);
   if(contact||dist(v,v.riding.goal)<(S.aiConduct?.debusAt??26)){
    this.debus(v.id,contact?'Contact: everybody out':'Debussing short of the objective');
    /* (7.322.1) The lift is ended with its riders stood down (endLift), not dropped: a man still walking over to get in
       kept his mountTarget, and climbed into the vehicle his section had just been put out of and sat there (on
       contact, too). test-conduct-19's bench found it: one man aboard when the order came, and another in seat 1 two
       seconds after he got out. */
    this.endLift(v,contact?'Contact: on foot':'The section is out: on foot');
    v.riding=null;v.lift=null;v.path=[];
    continue;
   }
  }
  /* (The evacuation 7.87) nor a civilian's car, nor a vehicle the company is getting away in: neither is the AI's to lend */
  if(v.lift||v.civilian||v.evac||!movable(this,v)||(this.vehicleClass(v).seats||0)<=0)continue;
  if(!this.vehicleUnderAI(v))continue;
  if(!this.liftFree(v))continue;
  this.ensureOccupants?.(v);
  if((v.occupants||[]).some((o     )=>!o.dismounted&&o.passenger))continue;
  let best=null;
  for(const squad of this.squads||[]){
   if(squad.team!==v.team)continue;
   const men=this.units.filter((u     )=>u.alive&&u.squad===squad.key&&!u.zombie&&!u.vehicle&&!u.mountTarget&&
    !u.incapacitated&&u.treating==null&&u.dragging==null&&this.aiControls(u));
   if(men.length<2)continue;
   const plan=this.plans?.[squad.key];
   if(!plan||!plan.goal||plan.state==='WITHDRAW')continue;
   /* A ride is for a section going somewhere: moving, or going to an attack or a fire position. */
   const task=this.sectionAI?.[squad.key]?.task;
   if(task&&!['MOVE','ATTACK','SUPPORT','RESERVE'].includes(task.type))continue;
   const c=centre(men);
   const far=dist(c,plan.goal);
   if(far<EMBARK.rideAt||!this.liftWorth(v,c,far))continue;
   /* Not with anything in contact: getting into a vehicle under observation is worse than
      walking. */
   if(men.some((u     )=>(u.seen||[]).length||u.suppression>.25))continue;
   /* ...and not with anything REPORTED near: the old test here counted the real enemy, whom
      nobody on this side had necessarily seen. */
   if(this.picture&&this.picture(v.team).some((r     )=>this.time-r.time<30&&dist(r,c)<EMBARK.quiet))continue;
   if(this.time<(noLift(this).get(squad.key)||0))continue;
   const score=far-dist(c,v)*.5;
   if(!best||score>best.score)best={squad,men,plan,c,score};
  }
  if(!best)continue;
  /* Out short of the objective, on a point the vehicle can reach (liftDrop), and only if the ride is still worth it to
     there; a section with no such point is not asked about again for twenty seconds. */
  const g=best.plan.goal,at=this.liftDrop(v,best.c,g);
  if(!at||!this.liftWorth(v,best.c,dist(best.c,at))){noLift(this).set(best.squad.key,this.time+20);continue;}
  const drop={x:at.x,y:at.y};
  /* (Wheels and tracks 7.344) ...the whole section: the men a Mule's four seats leave go to the next vehicle free to
     carry them (mountUp's overflow, by liftFree), and the two drive to the one drop. With the overflow shut, four rode
     ahead and three walked after them. */
  const r=this.mountUp(best.men.map((u     )=>u.id),v.id,{by:'ai',goal:drop});
  if(r&&!r.error){
   v.intent=v.lift&&v.lift.phase==='pickup'?'Coming forward for '+best.squad.key:'Loading '+best.squad.key;
   this.log('TRANSPORT',best.squad.key+' calling the '+this.vehicleClass(v).name+' forward for a '+
    Math.round(dist(best.c,g))+' m move.');
  }else noLift(this).set(best.squad.key,this.time+20);
 }
};

/* ---- stepping ------------------------------------------------------------------------------------ */
P.step=function(dt     ){
 if(this.result)return;
 baseStep.call(this,dt);
 this.stepLifts();
 /* The men aboard go where the vehicle goes, and share what happens to it. */
 for(const u of this.units){
  if(!u.mounted||!u.embarkedUnit)continue;
  const v=(this.vehicles||[]).find((x     )=>x.id===u.mounted);
  /* A man in a landing craft (landing.js) is aboard something that is not a vehicle, and still in his
     chain of command. */
  if(!v){if(!u.aboardHost)u.embarkedUnit=false;continue;}
  u.x=v.x;u.y=v.y;
  const o=(v.occupants||[]).find((x     )=>x.unitId===u.id&&!x.dismounted);
  if(o&&o.condition==='Dead')this.killAboard(u,v,o);
 }
};

/* ---- counting a force ---------------------------------------------------------------------------

   A side whose last men are in a vehicle has not been eliminated. */
P.resolveObjectives=function(dt     ){
 const was=this.result;
 baseResolve.call(this,dt);
 if(!was&&this.result&&this.endReason==='Force eliminated'){
  const counts=[0,1].map(t=>this.units.filter((u     )=>u.team===t&&!u.zombie&&this.standing(u)).length);
  if(counts[0]&&counts[1]){this.result=null;this.endReason=null;}
 }
};

/* (Wheels and tracks 7.344) THE AI'S LIFTS, ON THE STEP FRAME. stepTransportAI was called from the end of an old step
   wrapper, and Revamp 2.2 took that wrapper away with the file it lived in: its neighbour there, stepCommanderStance,
   found a new caller (ai-company.js), and this did not. From then on no section called a vehicle forward. Two benches
   drove it by hand and passed, while in every battle the Mules stood by for a lift that never came (five battles of ten
   minutes: no man carried). It runs here, as a system that says what it reads and writes, on its own three-second beat. */
const ENG=(globalThis       ).CinderEngine;
if(ENG)ENG.system({
 name:'transport.lifts',
 reads:['units','squads','vehicles','vehicles.task','picture'],writes:['vehicles.lift','units.orders'],
 phase:'end',
 when:(sim     )=>!!(sim.vehicles&&sim.vehicles.length),
 run(sim     ){sim.stepTransportAI();}
});
})();
