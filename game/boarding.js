/* GENERATED from src/boarding.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Boarding 2.9 — in and out of a vehicle the way men actually get in and out of one: through a door,
   one at a time.

   Getting out of a vehicle used to be an instant. A section debussing from a Mule was four men
   standing in a row beside it on the frame the order was given; a burning carrier's crew were
   three riflemen lying round it the moment it was knocked out; a lorry's section appeared three
   metres off its side, and the special-operations team got off the recovery truck all at once and
   vanished into it all at once at the end. Nothing about that is what a man does, and it hid what
   a vehicle is for and what it costs: the seconds at a door with your back to the enemy.

   Now every vehicle has doors, in its own frame, and a door passes one man at a time:

     THE MULE        Two rear doors, one each side. Out: open it, down, clear of it — a second and
                     a half. In: kit, the step up, a seat, the door shut — two and a half.
     THE JACKAL      No doors: over the side. Quicker both ways.
     A CARRIER       The rear ramp, two abreast.
     A LORRY         The tailgate: jump down, two at a time; climbed into, slowly.
     A HELICOPTER    The doors on both sides, out onto the skids and down.
     A CREW          Each man through his own hatch — up, out, down the side of the hull, three
                     seconds and more, longer hurt. A man still inside a vehicle that is burning is
                     still inside it.

   A man getting out appears at his door, crouched, steps clear of it so the next man can come out,
   and only then is his own again; a man under fire as he comes out goes to ground instead. A vehicle
   with men still getting out of it does not drive off. The men waiting to get in queue at the door
   instead of all climbing through it together. It is all one mechanism, and the Mule, the lorry,
   the recovery vehicle and aircraft, the casualty helicopter and a crew abandoning a tank all use it.

   Times are plausible figures for fit men in fighting order, not measurements. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const baseSetup=P.setup,baseStep=P.step,baseThink=P.thinkUnit,baseBail=P.bailOutCrew,
 baseVehicleOrders=P.vehicleOrders;

const BOARD     ={
 /* Doors in the vehicle's own frame: `x` forward along its heading and `y` to its right (doorAt: (-sin a, cos a) in a
    ground of x east and y south; Which side 7.238: this said its left), each as a
    fraction of the half-length and half-width, so a door sits on the hull whatever size the hull is.
    `in` and `out` are seconds for one man through one door. */
 kinds:{
  utility:{label:'the rear doors',doors:[{x:-.2,y:1},{x:-.2,y:-1}],in:[2,3],out:[1.2,1.8]},
  guntruck:{label:'over the side',doors:[{x:-.45,y:1},{x:-.45,y:-1}],in:[1.3,1.9],out:[.8,1.2]},
  carrier:{label:'the rear ramp',doors:[{x:-1,y:.35},{x:-1,y:-.35}],in:[1.4,2],out:[.9,1.3]},
  recce:{label:'the rear door',doors:[{x:-1,y:0}],in:[1.6,2.2],out:[1,1.4]},
  tank:{label:'the hatches',doors:[{x:.1,y:1},{x:.1,y:-1}],in:[3,4.2],out:[2.4,3.6]},
  truck:{label:'the tailgate',doors:[{x:-1,y:.28},{x:-1,y:-.28}],in:[2.6,3.6],out:[1.3,2]},
  aircraft:{label:'the doors',doors:[{x:.05,y:1},{x:.05,y:-1}],in:[1.1,1.7],out:[.8,1.2],w:5.8,d:2.1},
  /* A raiding craft with its bow on the bottom (Hunters 4.2): over the bow, or over the tubes at the side
     near it, into water to the waist — and back in the same way, hauled in by the men already aboard. */
  boat:{label:'over the bow and the sides',doors:[{x:1,y:0},{x:.45,y:1},{x:.45,y:-1}],in:[1.8,2.8],out:[1,1.6],w:8.4,d:2.9}
 },
 /* A crew bailing out goes through its own hatch: where each station's hatch lets him down the hull. (Which side 7.238)
    the loader's on his hatch's side, the left (hatchAt): he had gone down the right, across the turret from it */
 hatches:{Commander:{x:0,y:1},Gunner:{x:0,y:-1},Loader:{x:-.35,y:-1},Driver:{x:.75,y:-1}},   // (Real sides 7.239) the driver's too, by his hatch on the left
 hatchOut:[2.2,3.8],
 /* Lifting a man who cannot help himself through a door: a stretcher, a fireman's lift into a
    tailgate, two men and a helicopter door. */
 casualty:[4,6.5],
 /* Slower hurt, tired or carrying. */
 hurt:1.6,tired:1.25,
 /* How far from his door a man steps before the next can come out, and how long he is given to. */
 clear:2.6,clearFor:3.2,
 /* A man going in waits this far to the side of a door that is in use, rather than in it. */
 stackOff:1.3
};
S.boardingModel=BOARD;

P.setup=function(){baseSetup.call(this);this.boarding={hosts:new Set()};};
P.boardingState=function(){return this.boarding||(this.boarding={hosts:new Set()});};

/* ---- doors ---------------------------------------------------------------------------------------- */

P.boardingKind=function(v     ){
 if(!v)return'carrier';
 if(v.boat)return'boat';
 if(v.aircraftHost||v.lz)return'aircraft';
 if(v.transport)return'truck';
 const k=this.vehicleClass?this.vehicleClass(v).key:'carrier';
 return BOARD.kinds[k]?k:'carrier';
};
/* A door in world terms: where it is on the hull, which way it faces, and the nearest spot outside it a
   man can stand on. The movement code keeps infantry out of a box that does not turn with the vehicle
   (operations.js), so the standing spot is walked out along the door's facing until it is clear of
   that box and of anything else; failing that, anywhere clear beside the hull. */
P.doorAt=function(v     ,d     ,i     ){
 const kind=BOARD.kinds[this.boardingKind(v)];
 const a=v.angle||0,f={x:CinderDMath.cos(a),y:CinderDMath.sin(a)},l={x:-CinderDMath.sin(a),y:CinderDMath.cos(a)};
 const w=v.w||kind.w||4.6,dd=v.d||kind.d||2.2;
 const hx=v.x+f.x*d.x*w/2+l.x*d.y*dd/2,hy=v.y+f.y*d.x*w/2+l.y*d.y*dd/2;
 const side=Math.abs(d.y)>=Math.abs(d.x)?Math.sign(d.y):0;
 const n=side?{x:l.x*side,y:l.y*side}:{x:f.x*Math.sign(d.x||-1),y:f.y*Math.sign(d.x||-1)};
 const W=this.map.w,H=this.map.h;
 let p=null;
 for(let k=0;k<10&&!p;k++){
  const r=.55+k*.35,q={x:clamp(hx+n.x*r,1.5,W-1.5),y:clamp(hy+n.y*r,1.5,H-1.5)};
  if(!this.blocked(q.x,q.y,.3))p=q;
 }
 if(!p)for(let k=0;k<16&&!p;k++){
  const b=a+k*Math.PI/8,r=Math.max(w,dd)/2+.9,q={x:clamp(v.x+CinderDMath.cos(b)*r,1.5,W-1.5),y:clamp(v.y+CinderDMath.sin(b)*r,1.5,H-1.5)};
  if(!this.blocked(q.x,q.y,.3))p=q;
 }
 p=p||{x:clamp(hx+n.x*.8,1.5,W-1.5),y:clamp(hy+n.y*.8,1.5,H-1.5)};
 return{i,x:p.x,y:p.y,hx,hy,nx:n.x,ny:n.y,side};
};
P.boardingDoors=function(v     ){
 const kind=BOARD.kinds[this.boardingKind(v)];
 return kind.doors.map((d     ,i     )=>this.doorAt(v,d,i));
};
/* Seconds for this man through a door of this vehicle, one way. */
P.boardingTime=function(v     ,dir     ,u     ,extra     ){
 const kind=BOARD.kinds[this.boardingKind(v)];
 const band=extra==='casualty'?BOARD.casualty:extra==='hatch'?BOARD.hatchOut:kind[dir]||[1.5,2.5];
 let t=band[0]+this.random()*(band[1]-band[0]);
 if(u){
  if((u.wounds||[]).length||u.hp<60)t*=BOARD.hurt;
  if((u.fatigue||0)>.6)t*=BOARD.tired;
 }
 return t;
};

/* ---- getting out --------------------------------------------------------------------------------

   `queueEgress(host, entries, opt)`. Each entry is one man: `out()` puts him on the ground (restores
   the rider, dismounts the crewman, lets the operator off) and returns him; `door` is the door he
   wants if it matters (a crew hatch, the side his seat is on). The host stays where it is until the
   queue is empty. */
P.queueEgress=function(host     ,entries     ,opt     ){
 opt=opt||{};
 if(!entries.length)return 0;
 const B=this.boardingState();
 const e=host.egress||(host.egress={queue:[],doors:{},reason:opt.reason||'Debussing',since:this.time,out:0});
 if(opt.reason)e.reason=opt.reason;
 for(const x of entries)e.queue.push(x);
 B.hosts.add(host);
 host.path=[];
 return entries.length;
};
P.egressing=function(host     ){return !!(host&&host.egress&&host.egress.queue.length);};
P.stepEgress=function(){
 const B=this.boardingState();
 for(const host of [...B.hosts]){
  const e=host.egress;
  if(!e||!e.queue.length){if(host.egress)host.egress=null;if(!host.ingress)B.hosts.delete(host);continue;}
  /* A vehicle that is gone in a way nobody gets out of: whoever is still inside stays inside. The
     crew model has already decided what happened to them. */
  if(host.destroyed&&!host.bailedOut){e.queue=[];continue;}
  /* Nobody steps out of a helicopter that is not on the ground; they wait, or they go where it goes. */
  if(host.holdDoors)continue;
  host.path=[];
  let doors=null;
  for(let k=0;k<e.queue.length;k++){
   const x=e.queue[k];
   /* (Mount up 7.150) out by his own body through the door his seat or his station has (doorway.ts), one man in a door
      till he is down off its sill; a casualty is lifted out the old way */
   if(this.wayOutDoor&&!x.casualty&&(x.seat!=null&&x.unitId!=null||x.crew&&x.crew.station&&!x.crew.passenger)){
    const st=x.crew&&!x.crew.passenger?x.crew.station:null,seat=st?-1:x.seat,di=this.wayOutDoor(host,seat,st);
    if(di===false)continue;
    if(di!=null){
     e.queue.splice(k--,1);
     const u=x.out?x.out():null;e.out++;
     if(u&&u.alive&&!u.incapacitated&&!this.wayStart(u,host,'out',di,seat,st)){doors=doors||this.boardingDoors(host);this.stepOut(host,{out:()=>u,intent:x.intent,after:x.after},doors[0],e);e.out--;}
     else if(u&&x.after)x.after(u,null);
     continue;
    }
   }
   /* A crewman's hatch is his own; everybody else takes whichever door is free first, on his own
      side if it is free as soon. */
   const key=x.hatch?'h:'+x.hatch:null;
   if(key){
    if(this.time<(e.doors[key]||0))continue;
    e.queue.splice(k--,1);
    /* (the chassis, wave 3) on a hull with a body he climbs out of his hatch and down its side in his hatch time, and
       is the crew's man until he is off it (climbOut, below) */
    if(x.crew&&chassisOn(host)){e.doors[key]=this.time+this.climbOut(host,x,e);continue;}
    const d=this.doorAt(host,BOARD.hatches[x.hatch]||{x:0,y:1},key);
    e.doors[key]=this.time+this.stepOut(host,x,d,e);
    continue;
   }
   doors=doors||this.boardingDoors(host);
   let best=null;
   for(const d of doors){
    const free=e.doors[d.i]||0;
    if(this.time<free)continue;
    if(!best||(x.side&&d.side===x.side&&best.side!==x.side))best=d;
   }
   if(!best)continue;
   e.queue.splice(k--,1);
   e.doors[best.i]=this.time+this.stepOut(host,x,best,e);
  }
 }
};
/* One man out of one door. Returns how long the door is in use. */
P.stepOut=function(host     ,x     ,door     ,e     ){
 const u=x.out?x.out():null;
 const t=x.seconds??this.boardingTime(host,'out',u,x.hatch?'hatch':x.casualty?'casualty':null);
 e.out++;
 if(!u)return t*.5;
 u.x=door.x;u.y=door.y;CinderSim.menMoved();
 if(u.alive&&!u.incapacitated){
  u.posture=u.suppression>.5?'prone':'crouch';
  /* Clear of the door: out along its facing and a little to one side, alternately, so a section
     comes out into a fan rather than a queue. */
  const spread=(e.out%2?1:-1)*(.6+(e.out%3)*.45);
  const c={x:clamp(door.x+door.nx*BOARD.clear-door.ny*spread,2,this.map.w-2),
           y:clamp(door.y+door.ny*BOARD.clear+door.nx*spread,2,this.map.h-2)};
  const clear=this.blocked(c.x,c.y,.3)?{x:door.x+door.nx*.9,y:door.y+door.ny*.9}:c;
  u.boardClear={x:clear.x,y:clear.y,until:this.time+BOARD.clearFor,intent:x.intent||e.reason||'Debussing'};
  u.path=[];
  u.reactionUntil=Math.min(u.reactionUntil||0,this.time+.2);
  u.intent=x.intent||e.reason||'Debussing';
 }
 if(x.after)x.after(u,door);
 return t;
};

/* ---- getting in ------------------------------------------------------------------------------------

   The door a man is walking to, and when he can start through it. A door is claimed for the time it
   takes him; the next man waits beside it. */
P.boardingDoorFor=function(v     ,u     ){
 const doors=this.boardingDoors(v);
 const g=v.ingress||(v.ingress={doors:{},bound:{}});
 g.bound=g.bound||{};
 this.boardingState().hosts.add(v);
 /* A man keeps the door he chose, unless another has come free much sooner. Each door is scored by how
    far it is, how long until it is free, and how many men are already on their way to it: two men
    at a Mule's back go one to each door, not both to the nearer. */
 const kind=BOARD.kinds[this.boardingKind(v)],each=(kind.in[0]+kind.in[1])/2;
 const heading=(i     )=>{let n=0;for(const id of (g.bound[i]||[]))if(id!==u.id){const w=this.unitById(id);if(w&&w.alive&&w.mountTarget===v.id||w&&w.boardingUntil!=null)n++;}return n;};
 let best=null,score=Infinity;
 for(const d of doors){
  const s=dist(u,d)+(Math.max(0,(g.doors[d.i]||0)-this.time)+heading(d.i)*each)*1.4-(u.boardDoor===d.i?2.5:0);
  if(s<score){score=s;best=d;}
 }
 if(best){
  for(const k in g.bound)g.bound[k]=(g.bound[k]||[]).filter((id     )=>id!==u.id);
  (g.bound[best.i]??=[]).push(u.id);u.boardDoor=best.i;
 }
 return best;
};
/* At the door. Returns the time he will be through it, claiming it; while somebody else is in it he
   is told to wait beside it. */
P.claimDoor=function(v     ,u     ,door     ,extra     ){
 const g=v.ingress||(v.ingress={doors:{}});
 const free=g.doors[door.i]||0;
 if(this.time<free-.05)return null;
 const t=this.boardingTime(v,'in',u,extra);
 g.doors[door.i]=this.time+t;
 return this.time+t;
};
/* Where a man waits for a door that is in use: beside it, along the hull, not in it. */
P.stackBeside=function(v     ,door     ,u     ){
 const side=((u&&u.id)||0)%2?1:-1;
 const p={x:door.x-door.ny*BOARD.stackOff*side,y:door.y+door.nx*BOARD.stackOff*side};
 return this.blocked(p.x,p.y,.3)?{x:door.x+door.nx*1.2,y:door.y+door.ny*1.2}:p;
};

/* ---- the man stepping clear ------------------------------------------------------------------------ */

P.thinkUnit=function(u     ){
 const c=u&&u.alive&&u.boardClear;
 if(c){
  /* Under fire he does not stroll clear of the door: he goes to ground, and the ordinary reflex has
     him from here (safety first, then the order). */
  if(this.time>c.until||dist(u,c)<.5||u.suppression>.55||u.incapacitated||u.dead){u.boardClear=null;}
  else{
   if(!u.path.length||dist(u.path[u.path.length-1],c)>1)u.path=this.pathTo(u,c);
   if(!u.path.length)u.path=[{x:c.x,y:c.y}];
   u.posture='crouch';u.intent=c.intent;
   return;
  }
 }
 return baseThink.call(this,u);
};

/* ---- a crew bailing out ---------------------------------------------------------------------------

   armor.js decides who gets out and who is left (an unconscious man is dragged out, or is not); this
   decides how. Each through his own hatch, in the seconds it takes; the passengers through the
   doors. The crew are still in the vehicle until they are out of it — and a vehicle that is burning is
   still burning round them. */
if(baseBail)P.bailOutCrew=function(v     ,reason     ){
 this.ensureVehicle?.(v);
 if(!v.crew||v.bailedOut)return;
 v.bailedOut=true;
 const A=S.armorModel||{},CH=(A.chance||{}),drag=CH.dragUnconscious??.55;
 const able=v.crew.filter((c     )=>this.crewAble(c));
 const entries=[];
 for(const c of v.crew){
  if(c.dismounted||c.condition==='Dead')continue;
  if(c.condition==='Unconscious'&&!(able.length&&this.random()<drag))continue;
  const hatch=!c.passenger&&BOARD.hatches[c.station]?c.station:null;
  entries.push({hatch,crew:c,side:c.side||0,casualty:c.condition==='Unconscious',
   intent:'Out of the vehicle: '+(reason||'abandoning it'),
   out:()=>{
    if(c.dismounted||c.condition==='Dead')return null;
    return this.dismountCrew(v,c,reason);
   }});
 }
 this.queueEgress(v,entries,{reason:'Bailing out: '+(reason||'abandoning the vehicle')});
 if(entries.length)this.log('ARMOR / CREW',entries.length+(entries.length===1?' man is':' men are')+' getting out of the '+
  ((this.vehicleClass?.(v)||{}).name||'vehicle')+': '+(reason||'abandoning it')+'.');
};

/* ---- passengers getting out ------------------------------------------------------------------------

   Every seat is one man through one door. A seat the vehicle arrived with — men who were never on
   this field on foot — is made a soldier first, still in his seat, and comes out like everybody else. */
/* (Word of command 7.380) `only`, a soldier's id: that one man out by the same queue and door, the rest left in their seats
   (the man in the player's hands getting out by himself, embark.ts getOutByHand). */
P.dismountOccupants=function(v     ,reason     ,only      ){
 this.ensureOccupants?.(v);
 const out=[],entries=[];
 const queued=new Set(((v.egress&&v.egress.queue)||[]).map((x     )=>x.unitId));
 for(const o of (v.occupants||[])){
  if(o.dismounted||o.condition==='Dead')continue;
  if(only!=null&&o.unitId!==only)continue;
  let u=o.unitId!=null?this.unitById(o.unitId):null;
  if(!u||u.mounted!==v.id){
   if(o.unitId!=null&&u&&u.mounted!==v.id)continue;
   u=this.seatSoldier(v,o);
   if(!u)continue;
  }
  if(queued.has(u.id))continue;
  out.push(u);
  entries.push({unitId:u.id,side:o.side||0,seat:o.seat,casualty:o.condition==='Unconscious',
   intent:reason||'Debussing',
   out:()=>{
    if(o.dismounted)return null;
    const i=(v.occupants||[]).filter((x     )=>x.dismounted).length;
    const got=this.restoreRider?this.restoreRider(v,o,i,reason):null;
    v.crew=(v.crew||[]).filter((c     )=>!c.passenger||!c.dismounted);
    return got;
   }});
 }
 /* (7.322.1) A man of theirs halfway in through a door when the order comes finishes the step he is on and comes back
    out behind them (doorway.ts finishIn reads outAgain). Before, he sat down in the seat his section had just been
    ordered out of and stayed there: test-conduct-19's bench, a man in seat 1 two seconds after the last got out. */
 const theirs=new Set(only!=null?[]:out.map((u     )=>u.squad));
 if(only==null&&v.riding&&v.riding.squad)theirs.add(v.riding.squad);
 if(only==null&&v.lift&&v.lift.squad)theirs.add(v.lift.squad);
 for(const w of this.units)
  if(w.alive&&w.board&&w.board.vid===v.id&&w.board.dir==='in'&&theirs.has(w.squad))w.board.outAgain=reason||'Debussing';
 if(!entries.length)return out;
 this.queueEgress(v,entries,{reason:reason||'Debussing'});
 this.log('DISMOUNT',entries.length+' men getting out of the '+((this.vehicleClass?.(v)||{}).name||'vehicle')+
  ' by '+BOARD.kinds[this.boardingKind(v)].label+(reason?': '+reason:'.'));
 if(only==null&&v.lift&&v.lift.phase!=='pickup'&&v.lift.phase!=='loading')v.lift=null;
 return out;
};
/* A seat the vehicle came with, made the soldier who is sitting in it: the same person the seat
   holds, a rifleman of the vehicle's own party, in his seat until he gets out. */
P.seatSoldier=function(v     ,o     ){
 if(!this.newInfantry)return null;
 const key=v.squad||(v.team?'RED':'BLUE')+' MOUNT '+v.id;
 if(this.squads&&!this.squads.some((s     )=>s.key===key))
  this.squads.push({key,team:v.team,type:'ASSAULT',initial:(v.occupants||[]).length,
   index:this.squads.filter((s     )=>s.team===v.team).length,aggression:.8,flankSign:1});
 const u=this.newInfantry(v.team,o.role||'RIFLE',key,{x:v.x,y:v.y});
 if(!u)return null;
 u.person=o.personRef||o;
 u.alive=false;u.editorRemoved=true;u.mounted=v.id;u.embarkedUnit=true;u.seat=o.seat;
 u.path=[];u.goal=null;u.intent='Aboard the '+((this.vehicleClass?.(v)||{}).name||'vehicle');
 o.unitId=u.id;o.personRef=o.personRef||o;
 return u;
};

/* ---- a lorry's tailgate ------------------------------------------------------------------------------

   A section off a lorry comes over the tailgate, two at a time, and walks off from behind it — not out
   of the side of the cargo bed three metres into the air (reinforcements.js places them; the convoy
   already lets one out at a time). A vehicle carried on a low-loader still comes off the side. */
const baseUnload=P.unloadPosition;
if(baseUnload)P.unloadPosition=function(truck     ,vehicle=false){
 if(vehicle||!truck||!truck.transport)return baseUnload.call(this,truck,vehicle);
 const doors=this.boardingDoors(truck);
 const first=(truck.roles?truck.roles.length:0)%doors.length;
 for(let k=0;k<doors.length;k++){
  const d=doors[(first+k)%doors.length];
  if(!this.units.some((u     )=>u.alive&&dist(u,d)<.85))return{x:d.x,y:d.y};
 }
 return baseUnload.call(this,truck,vehicle);
};

/* ---- the vehicle's side of it ----------------------------------------------------------------------- */

/* A vehicle with men getting out of it, or into it, stays where it is: its own orders wait. */
P.vehicleOrders=function(v     ){
 if(v&&(this.egressing(v)||(v.ingress&&Object.values     (v.ingress.doors).some(t=>t>this.time))||this.wayBusy&&this.wayBusy(v)))
  {v.path=[];v.intent='Stopped: men '+(this.egressing(v)?'getting out':'getting in');return;}
 return baseVehicleOrders?baseVehicleOrders.call(this,v):undefined;
};

/* ---- the crew on a hull that moves (the chassis, wave 3) ---------------------------------------------

   With the chassis on (S.chassisModel.on) a hull is a body: it pitches into a ditch, rolls on a bank, lands hard off a
   crest, and can go over. What that does to the men out of it is felt where each of them is (sim.chassisFelt: the
   specific force at that point of the hull in its own axes, what a man's legs and inner ear feel, and the hull's
   attitude), and it is the battle's own crew who feel it:

     STANDING IN A HATCH  a commander with his head and shoulders out of his cupola (armor.js: not buttoned up), a gunner
                          in a ring or a loader at his roof gun (mounts.js: a pintle, worked standing up out of a hatch),
                          his chest at the rim and his feet on the floor under it. He holds on through what he can hold,
                          and past it he goes down inside: the commander's hatch is shut over him for a while (the
                          buttonedUntil the battle's observation already reads), a gunner is down in the hatch off his gun
                          (the mount's downUntil, as when rounds go past him).
     HEAD OUT             a tracked vehicle's driver driving with his head out of his hatch (not buttoned up: the driver's
                          view is taken from there). Sat at his controls he does not go down for a jolt.
     SITTING IN THE OPEN  the crew and passengers of an open vehicle (no roof: armor.top 0).
     CLIMBING OUT         a crewman bailing out, on the hull for his hatch time (climbOut, below).

   A man out of the hull when it goes over is out of it. Laid over nearly flat, his floor no longer under him, he falls
   out of his hatch or his seat, from where he was at the speed it had, and lands as a falling man does; or the ground
   meets him where he is before that, and that is a blow to the part of him it met, at the speed the hull brought it; and a
   hull that comes to rest in the place he is lying, is lying on him. Each through the battle's own wound model
   (injuries.js: bones broken by the energy, the head). Inside the hull the crew are thrown about too: not modelled here.

   Nothing of this runs with the chassis off. */
const G=9.81;
const HOLD={
 /* A jolt along the hull's up past what a man standing on his legs takes: 2.5 g, the peak vertical acceleration at a
    driver's seat the NATO Reference Mobility Model takes as the most a crew will accept over an obstacle (NRMM II; Ahlvin
    and Haley 1992). A man standing in a hatch has no seat to take it in, and his chest is at a steel rim. */
 jolt:2.5,
 /* A lean past what his boots hold on the floor: the specific force more than 35 degrees from the floor's down, atan of
    a friction of 0.7 (rubber soles on painted steel, 0.6 to 0.8: EST), for a quarter of a second (EST: a slip that lasts
    that long is a fall, not a sway). Short of it the ring at his chest takes the load across him and he stands. A hull
    standing on a 60 % slope (31 degrees, the gradient fighting vehicles are built to climb) he holds; braking at 0.7 g,
    or a hull past 35 degrees on a bank, he does not. */
 lean:35*Math.PI/180,leanFor:.25,
 /* Going in: a startled man's reaction to what he feels (0.2 to 0.3 s, simple reaction times: EST 0.25), then his own
    drop, his head from 0.62 m over the rim to under it, his knees giving and gravity doing it: sqrt(2 x 0.67 / 9.81). */
 react:.25,drop:.37,sunk:.67,
 /* He stays down for a while after what put him in, and puts his head out again when it has not come again (EST). */
 stay:6,
 /* A standing man's head and chest over his feet (a man of 1.78 m: EST), and his feet under the rim of the hatch he
    stands in, his chest at it (as gl-world.js draws him); a sitting man's over the floor his feet are on. */
 head:1.7,chest:1.35,rimOut:1.05,seatHead:.97,seatChest:.62,
 /* (Head out 7.277) A driver driving with his head out of his hatch sits on his seat raised for it, as the drivers of an
    M113 or a Bradley raise theirs: his head 0.35 m over the rim and his feet on the floor 0.95 m under it is a man sat on
    a seat 0.57 m over his floor (a sitting man's head is seatHead - 0.24 = 0.73 m over his hips), and his feet go
    forward to his pedals (EST 0.3 m before his seat: the bay before him is short, the glacis comes down over it). He had
    been drawn standing under his head, his boots 35 to 50 cm under the floor and out through the hull's belly. */
 headOut:.35,headFloor:.95,pedals:.3,
 /* How thick a man is lying on the ground (his chest, front to back, with his kit: EST 0.3 m). A hull whose solid comes
    down to half of that over him is lying on him. Watched for this long after he is off it. */
 thick:.3,watch:4,
 /* Laid over past 75 degrees, his floor is nearly a wall and his seat or his hatch's rim is over him: he falls out of
    it (EST; the hull's up a quarter of the way from level, cos 75 degrees). */
 over:CinderDMath.cos(75*Math.PI/180)
};
BOARD.hold=HOLD;
/* Each station's hatch: on the turret as fractions of its length and width (they turn with it), or on the hull's deck as
   fractions of the hull's. The commander's cupola is where the drawing has always put it; the others on the side their
   doors are (BOARD.hatches), so a man goes down the side he came out on. */
BOARD.hatchAt={Commander:{turret:1,x:-.18,y:.18},Gunner:{turret:1,x:.12,y:-.22},Loader:{turret:1,x:-.12,y:-.25},Driver:{turret:0,x:.36,y:-.2}};
/* (Real sides 7.239) A station's hatch on a class that has its own (cls.hatchAt: the Basilisk's driver on the middle line, as
   an M1's), else the table's. The driver's is on the left of the hull's front, as an M113's, a Warrior's, a Bradley's, a
   CVR(T)'s, a Sherman's and an AAV7's are: it had been on the right, every carrier's and tank's alike. */
BOARD.hatchOf=function(cls     ,st     ){return(cls&&cls.hatchAt&&cls.hatchAt[st])||BOARD.hatchAt[st];};
/* (Head out 7.277) A HATCH'S LID, OPEN. A hatch's opening is square, 0.5 m (a cupola's 0.46), its lid 4 cm over it each way
   and 4 cm thick. In a turret's roof, and in a deck with no turret over it, the lid stands on a hinge at its back edge,
   turned up past upright (gl-world.ts glHatches). In the deck of a hull whose turret's gun sweeps over it (a driver's),
   a lid on a back hinge stands up into the turret's sweep, and the 30 mm went through it: the M113's turreted variants
   had their driver's hatch made to pivot toward the hull's centre-line instead of opening to the rear, so as not to catch
   on the turret. So does this one: lifted on its pivot post by `lift` and swung flat over the deck beside the hatch on
   the centre-line's side (a hatch on the centre-line, the Basilisk's, to its right, as an M1's swings). Into o, in the
   hull's own axes from its datum: swing (true for a pivoting lid), x, y its middle, z its underside, half its half side,
   th its thickness (only a pivoting lid is placed: one on a hinge is the drawing's alone). Null where the station has no
   hatch. */
BOARD.hatchSize=.5;BOARD.cupolaSize=.46;BOARD.lidLift=.05;
BOARD.lidOf=function(cls     ,st     ,w     ,d     ,h     ,o      ){
 const A=BOARD.hatchOf(cls,st);if(!A)return null;
 o=o||{};const L=(st==='Commander'?BOARD.cupolaSize:BOARD.hatchSize)+.04;
 o.swing=!A.turret&&!cls.wheeled&&(cls.guns||[]).length>0;o.half=L/2;o.th=.04;
 if(o.swing){const y0=A.y*d,side=Math.abs(y0)>.15?(y0<0?1:-1):1;o.x=A.x*w;o.y=y0+side*L;o.z=h-.5+BOARD.lidLift;o.side=side;}
 else{o.x=o.y=o.z=0;o.side=0;}
 return o;
};
function chassisOn(v     ){const CM=S.chassisModel;return !!(CM&&CM.on&&v&&v._ch);}
function turretOf(cls     ,h     ){return{tz:cls.turretZ??(h-.45),tw:cls.turretW??2.1,td:cls.turretD??1.7,th:cls.turretH??.52};}
function ringOf(cls     ){return !!cls.wheeled&&(cls.mounts||[]).some((m     )=>m.kind==='pintle'&&m.station==='Gunner');}
function pintleAt(v     ,st     ){for(const m of v.mounts||[])if(m.kind==='pintle'&&m.station===st)return m;return null;}
function hullStats(sim     ){return sim.hullCrewStats||(sim.hullCrewStats={drops:0,thrown:0,struck:0,crushed:0,climbs:0});}
/* (Real sides 7.239) Which side of a vehicle its driver sits, +1 its right and -1 its left: its class's own (`drive`), else
   its left, as the vehicles of a country whose traffic keeps to the right are built (traffic.ts: the carriageways keep to
   the right). A British type says it is driven from the right (the Jackal, the 3-tonner). The one rule for his seat, his
   door, his wheel and the place he gets in at (doors.ts, lorry.ts, places.ts, aboard.ts, gl-world.ts, traffic.ts). Every
   driver in the battle had sat on the right, an HMMWV's and an M35's too, in traffic that keeps to the right. */
BOARD.driveSide=function(cls     ){return cls&&cls.drive===1?1:-1;};
/* (Aboard 7.37.13) A wheeled vehicle's two front seats, in the hull's axes: where its class puts them (crewAt: the Jackal's
   where its seats are drawn), else 1.15 m back from its front and either side of its middle, the driver on his class's
   side (driveSide) and the commander on the other. */
BOARD.seatAt=function(cls     ,st     ,w     ,d     ){
 const A=cls&&cls.crewAt&&cls.crewAt[st];if(A)return A;
 return[w*.5-1.15,(st==='Commander'?-1:1)*BOARD.driveSide(cls)*d*.22];
};

/* Where a station's way out is, in the hull's own axes from its datum (x forward, y right, z up: chassisPoint's): its
   hatch on the turret or the deck, a wheeled gunner's ring, a seat. Into o: x, y; z the top he climbs out onto (a
   hatch's rim, a ring's, the floor of a seat), f where his feet are inside, side the side he goes down (+1 right). */
P.hatchPoint=function(v     ,station     ,o     ){
 o=o||{};
 const cls=this.vehicleClass?this.vehicleClass(v):{},h=v.h||cls.h||2.05,w=v.w||cls.w||4.6,d=v.d||cls.d||2.6,T=turretOf(cls,h);
 const rel=(v.turretAngle??v.angle??0)-(v.angle||0),rc=CinderDMath.cos(rel),rs=CinderDMath.sin(rel);
 if(cls.wheeled){
  /* the ring behind the gun (gl-world.js draws him there), or a front seat: the driver's on his class's side (driveSide), as drawn */
  /* (Aboard 7.37.13) the ring's gunner stands on the floor, his gun's bore at his chest (gunlay.ts GL.ringFloor,
     ringBore); his feet were 1.12 m under the old box gun's bore, below the floor */
  if(station==='Gunner'&&ringOf(cls)){const GLM=S.gunLayModel;o.x=-.32*rc;o.y=-.32*rs;o.z=T.tz+T.th;o.f=GLM&&GLM.ringFloor!=null?GLM.ringFloor:T.tz+T.th*.45-1.12;o.side=-1;o.kind='ring';}
  else{const s=station==='Commander'?-1:1,st=BOARD.seatAt(cls,station,w,d);o.x=st[0];o.y=st[1];o.z=.8;o.f=.8;o.side=s;o.kind='seat';}
  return o;
 }
 const H=BOARD.hatchOf(cls,station)||BOARD.hatchAt.Commander;
 if(H.turret&&(cls.guns||[]).length){
  const lx=H.x*T.tw,ly=H.y*T.td;
  o.x=lx*rc-ly*rs;o.y=lx*rs+ly*rc;o.z=T.tz+T.th+(station==='Commander'?.14:.04);o.kind='turret';
 }else{o.x=H.x*w;o.y=H.y*d;o.z=h-.5;o.kind='deck';}
 o.f=o.z-HOLD.rimOut;
 o.side=Math.abs(o.y)>.15?(o.y<0?-1:1):(H.y<0?-1:1);
 return o;
};

/* Who of a vehicle's crew is out of its armour at `at` (the battle's time if not given), and where, into L: entries
   {c, how ('stand', 'head', 'sit', 'climb'), kind, x, y (in the hull's axes), f (his feet), hz (his head), cz (his
   chest), down (how far into his drop, 0 to 1), mount, phase (climbing)}. Read only: the drawing asks it too. */
const HP={},CP={},BSEAT={};
P.crewOutside=function(v     ,L     ,at     ){
 L=L||[];L.length=0;
 const crew=v&&v.crew;if(!crew||!crew.length)return L;
 const now=at??this.time,cls=this.vehicleClass?this.vehicleClass(v):{},w=v.w||cls.w||4.6,d=v.d||cls.d||2.6;
 const buttoned=now<(v.buttonedUntil??-1),open=!!(cls.armor&&cls.armor.top===0);
 const turreted=!cls.wheeled&&(cls.guns||[]).length>0&&(cls.stations||[]).includes('Commander');
 const floor=cls.wheeled?.8:.6;
 for(const c of crew){
  if(c.dismounted)continue;
  /* (Aboard 7.37.13) a man knocked out or killed where he was is still there, limp (aboard.ts: no tone, the ride takes
     him): in an open seat he stays in it, and one standing up in his hatch or ring goes down into it as his legs give
     (his drop, started by aboard.ts), and is out of sight once he is down. Before, he was gone from his place the moment
     he was hit. */
  const limp=c.condition==='Dead'||c.condition==='Unconscious';
  if(c.climb){
   if(limp)continue;
   const K=this.climbAt(v,c,now,CP);
   L.push({c,how:'climb',kind:'climb',x:K.x,y:K.y,f:K.f,hz:K.f+HOLD.head,cz:K.f+HOLD.chest,down:0,mount:null,phase:K.phase,k:K.k});
   continue;
  }
  /* (Tailgate 7.58) a man working in a lorry's bed (unload.ts): stood, stooped under its tilt, where he is in it, facing
     his work; the bed's floor his floor */
  if(c.bed){
   const LM=CinderSim.Simulation.lorryModel,sh=LM&&LM.sheetOf?LM.sheetOf(this,v):null,D=sh&&sh.B&&sh.B.body,f=D?D.floor+.08:1.28;
   L.push({c,how:'stand',kind:'bed',x:c.bed.x,y:c.bed.y,f,hz:f+1.25,cz:f+.95,down:0,mount:null,limp,face:c.bed.face});
   continue;
  }
  if(c.passenger){
   /* (On the benches) a passenger on a lorry's troop seat, under its tilt: where the battle seats him (aboard.ts
      benchSeat), sat as a man in an open seat is, so the ride and a lorry going over take him as they take them (men in
      the back of a lorry that rolls are thrown from it), and the drawing shows him through the tilt's open back. His
      head and chest stand over his seat as a seated man's do over the low seat (seatHead, seatChest at hips 0.24 m). */
   const bs=this.benchSeat?this.benchSeat(v,c,BSEAT):null;
   if(bs){
    /* (Alive aboard) bowed under a low roof, his head and chest come down by his stoop about his hips */
    const up=bs.seat-.24,st=bs.stoop||0,dh=(HOLD.seatHead-.24)*(1-Math.cos(st)),dc=(HOLD.seatChest-.24)*(1-Math.cos(st));
    L.push({c,how:'sit',kind:'bench',x:bs.x,y:bs.y,f:bs.f,hz:bs.f+HOLD.seatHead+up-dh,cz:bs.f+HOLD.seatChest+up-dc,down:0,mount:null,limp,face:bs.face,seat:bs.seat,stoop:st});
    continue;
   }
   if(!open)continue;
   const side=c.side||((c.seat||0)%2?1:-1),row=c.row||0;
   L.push({c,how:'sit',kind:'seat',x:-w*.18-row*.75,y:side*d*.2,f:floor,hz:floor+HOLD.seatHead,cz:floor+HOLD.seatChest,down:0,mount:null,limp});
   continue;
  }
  const st=c.station,m=pintleAt(v,st),drop=c.drop&&now<c.drop.done?c.drop:null,up=m?now>=(m.downUntil||0):true;
  if(limp&&!drop&&!(open&&(st==='Driver'||st==='Commander')))continue;
  let kind=null;
  if(st==='Commander'&&turreted&&(drop||!buttoned&&up))kind='cupola';
  else if(st==='Gunner'&&ringOf(cls)&&m&&(drop||up))kind='ring';
  else if(st==='Loader'&&!cls.wheeled&&m&&(drop||up))kind='roof';
  /* (Head out 7.277) not while he is closed down under the gun (c.closedUntil: the gun is working over his hatch, gunlay.ts),
     and on his way down into it (his drop) */
  /* (and not up under his turret's rack, gunlay.ts THE TRAVERSE INTERLOCK) */
  else if(st==='Driver'&&!cls.wheeled&&!open&&!buttoned&&(drop||!(now<(c.closedUntil??-1))&&!(this.turretBarred&&this.turretBarred(v,(v.turretAngle??v.angle??0)-(v.angle||0)))))kind='head';
  else if(open&&(st==='Driver'||st==='Commander'))kind='seat';
  if(!kind)continue;
  if(kind==='seat'){
   const sa=BOARD.seatAt(cls,st,w,d);
   L.push({c,how:'sit',kind,x:sa[0],y:sa[1],f:floor,hz:floor+HOLD.seatHead,cz:floor+HOLD.seatChest,down:0,mount:m,limp});
   continue;
  }
  const H=this.hatchPoint(v,st,HP);
  /* (Head out 7.277) sat on his raised seat: seat is his hips over his floor */
  /* (Head out 7.277) sat on his raised seat: seat is his hips over his floor; going down, his seat drops to the low seat
     (0.24 m) over his drop, his head with it */
  if(kind==='head'){const f=H.z-HOLD.headFloor,s0=H.z+HOLD.headOut-f-(HOLD.seatHead-.24),k=drop?clamp((now-drop.at)/HOLD.drop,0,1):0,seat=s0-(s0-.24)*k;
   L.push({c,how:'head',kind,x:H.x,y:H.y,f,hz:f+seat+HOLD.seatHead-.24,cz:f+seat+HOLD.seatChest-.24,down:k,mount:null,limp,seat});continue;}
  const k=drop?clamp((now-drop.at)/HOLD.drop,0,1):0,f=H.f-HOLD.sunk*k;
  L.push({c,how:'stand',kind,x:H.x,y:H.y,f,hz:f+HOLD.head,cz:f+HOLD.chest,down:k,mount:m,limp});
 }
 return L;
};

/* Each step: what each man out of a hull with a body feels, and what that does to him. */
const OUT       =[],FELT={},FH={};
P.stepHullCrew=function(dt     ){
 for(const v of this.vehicles||[]){
  if(!v._ch||!v.crew||v.editorRemoved)continue;
  for(const c of v.crew)if(c.drop&&this.time>=c.drop.done)c.drop=null;
  if(v.destroyed||v._ch.asleep)continue;
  this.feelHull(v,dt);
 }
 if(this._underHull&&this._underHull.length)this.stepUnderHull();
};
P.feelHull=function(v     ,dt     ){
 const L       =this.crewOutside(v,OUT);
 if(!L.length)return;
 const what=((this.vehicleClass?.(v)||{}).name||'vehicle');
 for(let i=0;i<L.length;i++){
  const m=L[i],c=m.c;
  if(c.dismounted||m.how==='climb'&&m.phase===2)continue;
  /* (Aboard 7.37.13) a limp man (knocked out, killed) shown where he was goes with the hull: the battle's way off a
     hull for a crewman (armor.js dismountCrew) makes a living rifleman of whoever it is given */
  if(m.limp)continue;
  /* at his chest: what he feels */
  const f=this.chassisFelt(v,m.x,m.y,m.cz,FELT);
  if(!f)return;
  /* the hull laid over past what he can stay in his place on: he falls out of it */
  if(f.up<HOLD.over){this.offHull(v,m,f,null,'thrown out as the '+what+' went over');continue;}
  /* the ground meets him before that: his head, or his chest */
  const fh=this.chassisFelt(v,m.x,m.y,m.hz,FH);
  if(this.groundUnder(fh)>=0){this.offHull(v,m,fh,'brain','struck by the ground as the '+what+' went over');continue;}
  if(this.groundUnder(f)>=0){this.offHull(v,m,f,'chest','struck by the ground as the '+what+' went over');continue;}
  if(m.how!=='stand'||c.drop)continue;
  /* what he can hold */
  const jolt=f.fz>HOLD.jolt*G;
  c._lean=f.lean>HOLD.lean?(c._lean||0)+dt:0;
  if(jolt||c._lean>=HOLD.leanFor)
   this.dropInside(v,m,jolt?'a jolt of '+(f.fz/G).toFixed(1)+' g':'the floor leaning '+Math.round(f.lean*180/Math.PI)+' degrees under him');
 }
};
/* How far a felt point is into the ground (m; below 0, clear of it). Its closing speed into the ground's face, from the
   ground's slope there, is left in p.vn. */
P.groundUnder=function(p     ){
 const h=this.heightAt?this.heightAt(p.x,p.y):0,depth=h-p.z+.05;
 if(depth>=0){
  const e=.25,gx=this.heightAt?(this.heightAt(p.x+e,p.y)-this.heightAt(p.x-e,p.y))/(2*e):0,gy=this.heightAt?(this.heightAt(p.x,p.y+e)-this.heightAt(p.x,p.y-e))/(2*e):0;
  p.vn=Math.max(0,(gx*p.vx+gy*p.vy-p.vz)/Math.sqrt(1+gx*gx+gy*gy));
 }
 return depth;
};
/* He goes down inside. The battle's own states for a man not up in his hatch say so from the moment he goes: the
   commander's hatch shut over him, a gunner off his gun; c.drop is his drop, for the drawing and for the ground. */
/* (Head out 7.277) "DRIVER, CLOSE DOWN." The gun is wanted lower over his hatch than his head lets it go (gunlay.ts THE
   DECK CLEARANCE): the commander orders him in. He drops onto his low seat as a man going in does (his reaction, then his
   drop), his lid shuts over him, and he drives on his periscopes; he stays down while the gun works over him and for
   HOLD.stay after (each lay that wants his arc renews it), then puts his head out again. A man the player drives as is
   not ordered: the gun stays up over his head. Returns the driver, or null. */
P.closeDownDriver=function(v     ,why     ){
 if(v&&v.handDriven)return null;
 const now=this.time;
 for(const c of v&&v.crew||[]){
  if(c.station!=='Driver'||c.passenger||c.dismounted||c.climb)continue;
  if(!(now<(c.closedUntil??-1))&&!c.drop){c.drop={from:now,at:now+HOLD.react,done:now+HOLD.react+HOLD.drop,why};const R=hullStats(this);R.closed=(R.closed||0)+1;}
  c.closedUntil=Math.max(c.closedUntil??-1,now+HOLD.react+HOLD.drop+HOLD.stay);
  return c;
 }
 return null;
};
P.dropInside=function(v     ,m     ,why     ){
 const c=m.c,now=this.time;
 c.drop={from:now,at:now+HOLD.react,done:now+HOLD.react+HOLD.drop,why};
 c._lean=0;
 if(m.kind==='cupola')v.buttonedUntil=Math.max(v.buttonedUntil??-1,now+HOLD.stay);
 if(m.mount){m.mount.downUntil=Math.max(m.mount.downUntil||0,now+HOLD.stay);m.mount.intent=m.mount.label+': gunner down inside, holding on';}
 hullStats(this).drops++;
};
/* Off the hull: thrown out of it (region null: a body in the air from where he was, at the speed the hull had there,
   to land as a body does) or struck by the ground where he was (region: the part of him it met). Through the battle's
   own way off a vehicle for a crewman (dismountCrew) or a passenger (restoreRider), and its own wound model. */
P.offHull=function(v     ,m     ,f     ,region     ,why     ){
 const c=m.c,R=hullStats(this),vn=f.vn||0;
 c.climb=null;c.drop=null;
 const u=this.takeOff(v,c,why);
 if(!u)return null;
 u.x=clamp(f.x,1.5,this.map.w-1.5);u.y=clamp(f.y,1.5,this.map.h-1.5);CinderSim.menMoved?.();
 u.posture='prone';u.path=[];u.boardClear=null;u.intent='Off the vehicle: '+why;
 /* (what put him here, for whoever asks: the drawing's marks, the probes) */
 u.offHull={id:v.id,at:this.time,why,region:region||null};
 if(region){R.struck++;this.hullBlow(u,region,vn);}
 else{
  /* Falling, from where he was at the speed the hull had there, under gravity alone, till the ground. Not blast-throw's
     flight: that one stops a body at the first thing in its way and sets it down where it is, and the first thing in
     the way of a man falling off a hull is the hull's own box. He lands the way he left it: head first if its up
     pointed down (more than half a turn from it), on his side if it lay over (EST: the man's long axis is the hull's up
     as he comes out of it). */
  R.thrown++;
  const B=this.boardingState(),up=v._ch.R[8];
  u.z=f.z;u.downUntil=Math.max(u.downUntil||0,this.time+1.5);u.reactionUntil=Math.max(u.reactionUntil||0,this.time+1.5);
  u.hullFall=true;
  (B.falls||(B.falls=[])).push({u,vx:f.vx,vy:f.vy,vz:f.vz,region:up<-.5?'brain':'chest',v});
 }
 (this._underHull||(this._underHull=[])).push({u,v,until:this.time+HOLD.watch});
 return u;
};
/* Men falling off a hull, a step at a time; landed, the blow by the speed he met the ground at. */
P.stepHullFalls=function(dt     ){
 const B=this.boardingState(),list=B.falls;
 if(!list||!list.length)return;
 for(let i=0;i<list.length;i++){
  const r=list[i],u=r.u;
  if(!u){list.splice(i--,1);continue;}
  r.vz-=G*dt;
  u.x=clamp(u.x+r.vx*dt,1.5,this.map.w-1.5);u.y=clamp(u.y+r.vy*dt,1.5,this.map.h-1.5);u.z+=r.vz*dt;
  CinderSim.menMoved?.();
  const gz=this.heightAt?this.heightAt(u.x,u.y):0;
  if(u.z>gz)continue;
  u.z=gz;u.hullFall=null;list.splice(i--,1);
  this.hullBlow(u,r.region,-r.vz);
 }
};
/* The battle's own way out of a vehicle: a crewman dismounted (armor.js), a passenger's soldier put on the ground
   (embark.js restoreRider, a seat the vehicle came with made a soldier first: seatSoldier). */
P.takeOff=function(v     ,c     ,why     ){
 if(!c.passenger)return this.dismountCrew?this.dismountCrew(v,c,why):null;
 let u=c.unitId!=null?this.unitById(c.unitId):null;
 if(u&&u.mounted!==v.id)return null;
 if(!u){u=this.seatSoldier(v,c);if(!u)return null;}
 const i=(v.occupants||[]).filter((x     )=>x.dismounted).length;
 const got=this.restoreRider?this.restoreRider(v,c,i,why):null;
 v.crew=(v.crew||[]).filter((x     )=>!x.passenger||!x.dismounted);
 return got;
};
/* A blow from the ground: blast-throw.js's arithmetic for a body put into the ground (nothing below 0.55 of its
   injurious speed; the severity from how far past it; the energy that of 36 kg at that speed), the part named by where
   it landed rather than drawn. */
P.hullBlow=function(u     ,region     ,speed     ){
 const B=S.blastThrowModel,inj=(B&&B.injurious)||4.5,from=inj*.55;
 if(!(speed>from)||!u||u.dead||!this.addWound)return;
 const over=(speed-from)/inj;
 this.addWound(u,region,clamp(over*(region==='brain'?1.5:1.1),.1,2),'blunt',speed*speed*18,null);
 u.stunUntil=Math.max(u.stunUntil||0,this.time+2+speed);
};
/* A man put off a hull, while the hull comes to rest: if its solid (the hull's box from its belly to its roof, the
   turret's on it) comes down over the middle of him as he lies, it is lying on him. A quarter of its weight through
   his thickness (EST), into his chest. */
P.stepUnderHull=function(){
 const list=this._underHull;
 for(let i=0;i<list.length;i++){
  const r=list[i],u=r.u,v=r.v,b=v._ch;
  if(this.time>r.until||!b||!u||u.dead){list.splice(i--,1);continue;}
  if(u.hullFall||u.thrown)continue;
  const d0=this.chassisPoint(v,0,0,0);if(!d0){list.splice(i--,1);continue;}
  const R=b.R,cls=b.cls||{},T=turretOf(cls,b.H);
  const dx=u.x-d0.x,dy=u.y-d0.y,dz=(this.heightAt?this.heightAt(u.x,u.y):0)+HOLD.thick*.5-d0.z;
  const bx=R[0]*dx+R[3]*dy+R[6]*dz,by=R[1]*dx+R[4]*dy+R[7]*dz,bz=R[2]*dx+R[5]*dy+R[8]*dz;
  const run=S.chassisModel&&S.chassisModel.api&&S.chassisModel.api.runOf?S.chassisModel.api.runOf(cls):null,clear=(run&&run.clear)||.4;
  /* (an open vehicle is not solid inside its sides: a man who fell into its tub as it lay over is not under it; left
     out, it is not worked as walls here) */
  if(cls.armor&&cls.armor.top===0)continue;
  let under=Math.abs(bx)<b.L/2&&Math.abs(by)<b.B/2&&bz>clear&&bz<b.roof;
  if(!under&&!cls.wheeled&&(cls.guns||[]).length){
   const rel=(v.turretAngle??v.angle??0)-(v.angle||0),rc=CinderDMath.cos(rel),rs=CinderDMath.sin(rel);
   const tx=bx*rc+by*rs,ty=-bx*rs+by*rc;
   under=Math.abs(tx)<T.tw/2&&Math.abs(ty)<T.td/2&&bz>T.tz&&bz<T.tz+T.th;
  }
  if(!under)continue;
  list.splice(i--,1);
  hullStats(this).crushed++;
  if(u.offHull)u.offHull.crushed=this.time;
  if(this.addWound)this.addWound(u,'chest',2,'blunt',.25*b.m*G*HOLD.thick,null);
  u.intent='Under the '+((this.vehicleClass?.(v)||{}).name||'vehicle');
  this.log?.('ARMOR / CREW',(this.ensurePerson?.(u)?.name||'A soldier')+' is under the '+((this.vehicleClass?.(v)||{}).name||'vehicle')+' where it came to rest.');
 }
};

/* ---- climbing out (the chassis, wave 3) ------------------------------------------------------------------

   A crewman bailing out of a hull with a body is on it for his hatch time: up out of his hatch onto the roof (the first
   three tenths of it), across and down onto the deck to its edge on his side (to six tenths), and down the side to the
   ground (the rest), where he is put on his feet as before (stepOut: crouched, clear of the hull). Until then he is
   the crew's man (armor.js): what happens in the compartment behind him (a fire, a cook-off) still happens to him, and
   what the hull does he feels with the rest of the men out of it. Killed or knocked senseless on the way, he goes no
   further. Wheeled crews go out by their doors in the same time. */
P.climbOut=function(v     ,x     ,e     ){
 const c=x.crew,now=this.time;
 const t=x.seconds??this.boardingTime(v,'out',{wounds:c.injury>0?[c]:[],hp:100,fatigue:0},'hatch');
 x.seconds=t;
 const cls=this.vehicleClass?this.vehicleClass(v):{},h=v.h||cls.h||2.05,w=v.w||cls.w||4.6,d=v.d||cls.d||2.6;
 const H=this.hatchPoint(v,c.station,{}),side=H.side;
 const ex=clamp(H.x,-w/2+.3,w/2-.3),ey=side*(d/2-.12),ez=H.kind==='seat'?.45:H.kind==='ring'?h:h-.5;
 const door=this.doorAt(v,{x:clamp(ex/(w/2),-1,1),y:side},'h:'+x.hatch);
 c.climb={t0:now,t1:now+t,station:c.station,side,sx:H.x,sy:H.y,sz:H.kind==='seat'?H.f:H.z,sf:H.f,ex,ey,ez,dx:door.x,dy:door.y};
 const B=this.boardingState();
 (B.climbs||(B.climbs=[])).push({v,x,e,c,door,k:c.climb});
 hullStats(this).climbs++;
 return t;
};
/* Where a man climbing out is at `at`, into o: phase 0 up out of his hatch, 1 across to the edge, 2 down the side;
   k how far into it; x, y, f his feet in the hull's axes (in phase 2, the edge he lowers himself from: he ends at the
   ground at c.climb.dx, dy). */
P.climbAt=function(v     ,c     ,at     ,o     ){
 const K=c.climb;o=o||{};
 const s=clamp((at-K.t0)/Math.max(.01,K.t1-K.t0),0,1);
 o.s=s;
 if(s<.3){const k=s/.3;o.phase=0;o.k=k;o.x=K.sx;o.y=K.sy;o.f=K.sf+(K.sz-K.sf)*k;}
 else if(s<.6){const k=(s-.3)/.3;o.phase=1;o.k=k;o.x=K.sx+(K.ex-K.sx)*k;o.y=K.sy+(K.ey-K.sy)*k;o.f=K.sz+(K.ez-K.sz)*k;}
 else{o.phase=2;o.k=(s-.6)/.4;o.x=K.ex;o.y=K.ey;o.f=K.ez;}
 return o;
};
P.stepClimbs=function(){
 const B=this.boardingState(),list=B.climbs;
 if(!list||!list.length)return;
 for(let i=0;i<list.length;i++){
  const r=list[i],c=r.c;
  if(c.climb!==r.k||c.dismounted){list.splice(i--,1);continue;}
  if(c.condition==='Dead'||c.condition==='Unconscious'){c.climb=null;list.splice(i--,1);continue;}
  if(this.time<c.climb.t1)continue;
  c.climb=null;list.splice(i--,1);
  this.stepOut(r.v,r.x,r.door,r.e);
 }
};

P.step=function(dt     ){
 baseStep.call(this,dt);
 if(this.result&&!this.aftermath)return;
 this.stepEgress();
 const CM=S.chassisModel;
 if(CM&&CM.on){this.stepClimbs();this.stepHullFalls(dt);this.stepHullCrew(dt);}
};

/* What the interface reads: who is at which door of what. */
P.boardingReport=function(){
 const out=[];
 for(const host of this.boardingState().hosts){
  const e=host.egress;
  if(e&&e.queue.length)out.push({id:host.id||'aircraft',queue:e.queue.length,reason:e.reason});
 }
 return out;
};
})();
