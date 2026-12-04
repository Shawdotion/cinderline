/* GENERATED from src/aftermath.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* What happens after the battle is decided, which is most of what an engagement actually is.

   Until now an operation ended the instant a condition was met: the clock stopped, a panel
   appeared, and forty men froze mid-stride. Nothing that follows a battle happened, and
   everything that follows a battle is the part that has consequences — who got away, who was
   still lying in the open when the shooting stopped, and whether the ground was worth what it
   cost to take.

   So the result is now something the operation MOVES TOWARDS rather than something that
   interrupts it, through four phases:

     BREAKING     The beaten side breaks contact. Not a rout by default: sections thin out, the
                  ones in contact are covered by the ones that are not, and everybody who can
                  be carried is carried. Men who are in contact run. Men who are not, walk,
                  because running two hundred metres in webbing to a place nobody is shooting
                  at is how you arrive unable to fight.
     SECURING     The winners do not stand where they stopped. They push out past the objective
                  far enough that nobody can see onto it, clear what they have taken, and put a
                  guard on each approach. Until that is done nothing else can happen, because
                  nothing lands on a position that is still being shot at.
     CONSOLIDATING Transport comes forward. Casualties first — the ambulance and, once the
                  ground is genuinely secure, the helicopter, which will not come in while
                  anything is firing. Then the stores, then the men, and the position starts
                  turning into somewhere you could stay.
     COMPLETE     Now the result is declared, and the operation reports what it cost rather
                  than what the score was.

   The phases are driven off real state — who is alive, who can see whom, whether anybody has
   fired recently — rather than off a timer, so a clearance that finds a live enemy stops being
   a clearance and goes back to being a battle. */
(function(root){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
/* One rotor (the rotor road, piece 2): the casualty helicopter is an aircraft of parts (rotors.ts), flown in and down by its
   pilot (rotor-pilot.ts), hit by the battle's own rounds; the casualties carried to its own doors and lifted in, one at a
   time at each, and carried off in it. (One fleet 7.194) Always: the helicopter of 7.107 that S.oneRotorModel off gave
   back (a point that slid in, sank to the ground and slid out) is gone. */
const baseSetup=P.setup,baseStep=P.step,baseResolve=P.resolveObjectives,basePlan=P.planSquads;

const AFTER={
 breakContact:26,       // metres: inside this he is in contact and runs
 secureRadius:34,       // how far past the objective the winners push
 quietFor:22,           // seconds with nobody firing before the ground counts as secure
 heliQuietFor:45,       // ...and longer before anything lands on it
 clearanceSeconds:30,   // minimum time spent clearing, however quiet it is
 evacPerTruck:6,        // casualties an ambulance takes
 consolidateFor:95,    // seconds of building before the operation is called complete
 /* A phase that cannot finish does not hold the operation for ever. Four minutes each was
    twelve minutes of aftermath on an operation decided in ninety seconds, and men bleed for
    all of it: more of the winning side died between the decision and the end than died in the
    battle. Two minutes is still long enough for a withdrawal to happen. */
 maxPhase:120,
 /* (One rotor) the longest the casualty aircraft stays down on a quiet site while men are still getting casualties ready
    for it and bringing them to it (s, EST: a medevac crew on a secure site waits for the patients being prepared) */
 casevacWait:600,
 edge:3                 // metres from the map edge at which a withdrawing man is off the field
};
S.aftermathModel=AFTER;

P.setup=function(){
 baseSetup.call(this);
 this.aftermath=null;
 this.decided=null;
 this.withdrawn=[0,0];
 this.evacuated=0;
};

/* Nothing follows a fight with the dead, or a fight between two men. The horde does not
   consolidate and nobody sends an ambulance into a siege; a duel has nobody left to do any of it.
   These used to run the whole aftermath anyway — up to two minutes of the survivor's body lying
   in the house while the phases timed out one by one — before the result was shown. */
P.aftermathApplies=function(){
 if(this.mode==='survival'||this.mode==='sandbox')return false;
 /* (The arena 7.189) a round in the hall ends when it is decided: nobody is carried out or flown out in it, the hall's
    own people see to the hurt once it is over */
 if(this.scenario==='duel'||this.scenario==='house'||this.scenario==='arena')return false;
 return true;
};

/* ---- catching the result ------------------------------------------------------------------ */

/* The objective resolver still decides who won. What changes is that winning no longer ends the
   operation: the decision is captured, the result is put back in its box, and the aftermath
   takes over from there. */
P.resolveObjectives=function(dt     ){
 baseResolve.call(this,dt);
 this.beginAftermath();
};

/* Catching the decision, wherever it was made.

   It used to live inside the objective resolver, which missed every result declared anywhere
   else — and one is: a force that breaks off sets the result from the reorganisation model,
   after the resolver has already run for that step. That operation then ended flat, with no
   withdrawal, no casualty evacuation and nobody consolidating anything, which is precisely the
   case the aftermath exists for. It is a separate function now and both paths call it. */
P.beginAftermath=function(){
 /* The win condition stays true for every step after it first becomes true, so the resolver
    keeps re-declaring the result. While the aftermath is running that has to keep being put
    back: capturing it once and letting the second frame through froze the operation one step
    into the withdrawal. */
 if(this.aftermath){
  if(!this.aftermath.done){this.result=null;this.endReason=null;}
  return;
 }
 if(!this.result)return;
 if(S.settings&&S.settings.aftermath===false)return;      // an explicit opt-out ends it flat
 if(!this.aftermathApplies())return;
 const winner=this.result==='VICTORY'?0:this.result==='DEFEAT'?1:-1;
 this.decided={result:this.result,reason:this.endReason,winner,at:this.time};
 this.aftermath={
  phase:winner<0?'CONSOLIDATING':'BREAKING',
  winner,loser:winner<0?-1:1-winner,
  since:this.time,quietSince:null,lastShotAt:this.time,
  transports:[],lifted:0,builtAt:0,helicopter:null
 };
 this.result=null;
 this.endReason=null;
 this.planAt=0;
 /* The guns stop. Nobody shells ground his own infantry is about to walk onto, and a battery
    firing for a force that has broken contact is firing for nobody — it was the single largest
    cause of death in the aftermath, killing more of the WINNING side than the battle had. */
 if(this.support)for(const side of this.support){side.available={};side.missions=[];}
 if(this.aircraft)this.aircraft.length=0;
 const who=winner<0?'Neither side':winner?'Red':'Blue';
 this.log('ENGAGEMENT DECIDED',this.decided.reason+'. '+who+' holds the ground; '+
  (winner<0?'both sides are breaking contact.':'the other is breaking contact.'));
 this.commandEvent?.(winner<0?0:winner,'ORDER','ENDEX, CONSOLIDATE ON THE OBJECTIVE, OUT');
 if(this.aftermath.loser>=0)
  this.commandEvent?.(this.aftermath.loser,'ORDER','BREAK CONTACT, WITHDRAW BY SECTIONS, OUT');
};

/* ---- breaking contact ---------------------------------------------------------------------- */

/* Where a beaten force goes: its own side of the field, and then off it. */
P.withdrawalPoint=function(u     ){
 const base=this.bases?this.bases[u.team]:(u.team?this.map.w-4:4);
 const toEdge=base<this.map.w/2?-1:1;
 return{x:clamp(base+toEdge*8,AFTER.edge,this.map.w-AFTER.edge),
        y:clamp(u.y,AFTER.edge,this.map.h-AFTER.edge)};
};
P.runBreakContact=function(dt     ){
 const a=this.aftermath;
 const team=a.loser;
 if(team<0)return true;
 let remaining=0;
 for(const u of this.units){
  if(u.team!==team||u.zombie||u.editorRemoved)continue;
  if(!u.alive&&!u.incapacitated)continue;
  if(u.escortDuty||u.guardDuty!=null){remaining++;continue;}

  /* A casualty goes with them if anybody is free to take him, and the medical chain already
     knows how. He does NOT hold up the withdrawal: a beaten force does not recover all of its
     wounded, and counting every man on the ground as a reason the phase has not finished meant
     it never finished — casualties accumulate faster than the survivors can carry them, which
     is exactly why they get left. Whoever is left lying there becomes the winner's problem,
     which is both what happens and what the consolidation phase below does about it. */
  if(u.incapacitated)continue;
  if(u.lastStand){remaining++;continue;}
  remaining++;
  if(u.dragging!=null||u.carryingFor!=null)continue;   // already carrying somebody out

  const to=this.withdrawalPoint(u);
  /* Off the field, measured against the edge rather than against a point. A man who has walked
     to within a few metres of his own boundary has left the battle whether or not he reached
     the exact coordinate somebody nominated, and requiring the coordinate meant nobody ever
     counted as having got away. */
  const toEdge=Math.min(u.x,this.map.w-u.x,u.y,this.map.h-u.y);
  if(dist(u,to)<7||toEdge<AFTER.edge+3){
   u.alive=false;u.withdrawnOff=true;u.editorRemoved=true;u.path=[];
   this.withdrawn[team]=(this.withdrawn[team]||0)+1;
   continue;
  }
  /* Taken off the tactical planner. A withdrawal is an order, not a preference, and leaving
     these men under the ordinary planner meant it retasked them back towards the enemy every
     few seconds and the withdrawal never finished. */
  u.manual=true;
  u.withdrawing=true;
  /* In contact he runs, out of contact he walks. A force that sprints the whole way arrives
     unable to fight, and a force that strolls out of a beaten zone does not arrive. */
  const inContact=u.seen.length>0||u.suppression>.35||
   this.units.some((v     )=>v.alive&&v.team!==team&&!v.zombie&&dist(v,u)<AFTER.breakContact);
  u.paceOrder=inContact?'run':'walk';
  u.posture=inContact?'crouch':'stand';
  u.intent=inContact?'Breaking contact under fire':'Withdrawing';
  if(!u.path.length&&this.time>(u.withdrawAt||0)){
   u.withdrawAt=this.time+3;
   u.commitUntil=0;
   u.order='move';
   u.goal={...to};
   u.path=this.pathTo(u,to);
   if(!u.path.length){
    /* No route — the ground between him and safety is blocked. He goes anyway, at walking
       pace and in a straight line, rather than standing in the open until the clock runs out. */
    const dx=to.x-u.x,dy=to.y-u.y,l=Math.hypot(dx,dy)||1;
    u.x=clamp(u.x+dx/l*.5,2,this.map.w-2);
    u.y=clamp(u.y+dy/l*.5,2,this.map.h-2);
   }
  }
 }
 remaining+=this.breakContactVehicles(team);
 if(!remaining){
  const left=this.units.filter((u     )=>u.team===team&&u.incapacitated&&!u.dead&&!u.editorRemoved).length;
  if(left)this.log('WITHDRAWAL COMPLETE',(this.withdrawn[team]||0)+' got off the field. '+left+
   (left===1?' casualty was':' casualties were')+' left behind.');
  else this.log('WITHDRAWAL COMPLETE',(this.withdrawn[team]||0)+' got off the field.');
  return true;
 }
 return this.time-a.since>AFTER.maxPhase;
};

/* The beaten side's vehicles go too. Only its infantry used to be told: a carrier was left on its
   overwatch job with its gun working, and in the first campaign attack of one seed it killed or
   wounded thirty-four of the winning company in the two minutes after the battle was decided, while
   they lay on the objective they had taken waiting for the ambulance. A vehicle that can move drives
   back to its own edge and off; one that cannot stays where it is, and its crew obey the same fire
   discipline as everybody else. Returns how many are still on their way out. */
P.breakContactVehicles=function(team     ){
 let going=0;
 for(const v of this.vehicles||[]){
  /* (The evacuation 7.87: nor a civilian's car in the traffic: the army does not drive it off with its own, and a jammed
     motorway's cars were sent back to the start line when the company on it broke off) */
  if(v.team!==team||v.civilian||v.editorRemoved||v.departed||v.hp<=0||v.knockedOut||v.destroyed||v.derelict)continue;
  if(this.vehicleMobility&&this.vehicleMobility(v)<=0)continue;
  const to=this.withdrawalPoint(v);
  const toEdge=Math.min(v.x,this.map.w-v.x,v.y,this.map.h-v.y);
  if(dist(v,to)<9||toEdge<AFTER.edge+5){
   v.departed=true;v.editorRemoved=true;v.withdrawnOff=true;v.path=[];
   this.log('WITHDRAWAL',(this.vehicleClass?.(v)?.name||'A vehicle')+' has pulled back off the field.');
   continue;
  }
  going++;
  v.withdrawing=true;v.playerOrderedUntil=this.time+1e6;
  if(!(v.path&&v.path.length)&&this.time>(v.withdrawRouteAt||0)){
   v.withdrawRouteAt=this.time+4;
   v.path=this.routeNear?this.routeNear(v,to):this.pathTo(v,to,true);
   v.intent='Breaking contact: back to the start line';
  }
 }
 return going;
};
/* Whether a gun may be laid on a target while the aftermath runs: the same discipline the infantry
   keep (aftermathFireDiscipline), for the guns on vehicles, which it did not reach. */
P.aftermathMayEngage=function(shooter     ,target     ){
 const a=this.aftermath;
 if(!a||a.done||!shooter||!target)return true;
 const d=dist(shooter,target);
 if(shooter.team===a.winner)return d<120&&!(target.withdrawing&&d>40);
 return d<60;
};
const baseVehicleTarget=P.vehicleTarget,baseMountTarget=P.mountTarget;
if(baseVehicleTarget)P.vehicleTarget=function(v     ){
 const t=baseVehicleTarget.call(this,v);
 return t&&this.aftermathMayEngage(v,t)?t:null;
};
if(baseMountTarget)P.mountTarget=function(v     ,mount     ){
 const t=baseMountTarget.call(this,v,mount);
 return t&&this.aftermathMayEngage(v,t)?t:null;
};

/* ---- securing ------------------------------------------------------------------------------- */

/* The objective: whatever the mode was fought over. */
P.objectivePoint=function(){
 if(this.uplink)return{x:this.uplink.x,y:this.uplink.y};
 if(this.keep)return{x:this.keep.x,y:this.keep.y};
 if(this.sectors&&this.sectors.length){
  const held=this.sectors.filter((p     )=>p.owner===this.aftermath?.winner);
  const list=held.length?held:this.sectors;
  return{x:list.reduce((s     ,p     )=>s+p.x,0)/list.length,y:list.reduce((s     ,p     )=>s+p.y,0)/list.length};
 }
 return{x:this.map.w/2,y:this.map.h/2};
};
P.runSecure=function(dt     ){
 const a=this.aftermath;
 const team=a.winner;
 if(team<0)return true;
 const centre=this.objectivePoint();
 const live=this.units.filter((u     )=>u.alive&&u.team===team&&!u.zombie&&!u.incapacitated);
 if(!live.length)return true;

 /* The perimeter. Sections are pushed out past the objective to where they can see the
    approaches, not stacked on top of it. */
 let index=0;
 for(const squad of this.squads){
  if(squad.team!==team)continue;
  const members=live.filter((u     )=>u.squad===squad.key);
  if(!members.length)continue;
  const bearing=index*(Math.PI*2/Math.max(1,this.squads.filter((q     )=>q.team===team).length));
  index++;
  members.forEach((u     ,j     )=>{
   if(u.dragging!=null||u.treating!=null)return;
   // An escort or a cage guard is already detailed off. He is not part of the perimeter.
   if(u.escortDuty||u.guardDuty!=null)return;
   /* (Lie of the land 7.61) The man under the player's hand is the player's (possess.js: the simulation stops deciding
      for him), so the perimeter is not pushed out through him. On the lie's ground the beaten side broke at 243 s in
      test-fillandlay-7436's battle, and the aftermath walked the player's man off the wall he was filling bags for. */
   if(u.possessed)return;
   const spread=(j-members.length/2)*3.2;
   const post={
    x:clamp(centre.x+CinderDMath.cos(bearing)*AFTER.secureRadius-CinderDMath.sin(bearing)*spread,4,this.map.w-4),
    y:clamp(centre.y+CinderDMath.sin(bearing)*AFTER.secureRadius+CinderDMath.cos(bearing)*spread,4,this.map.h-4)
   };
   if(dist(u,post)<3.5){
    u.path=[];
    u.posture=u.stanceOrder==='auto'?'crouch':u.stanceOrder;
    u.intent='On the perimeter, watching the approach';
    return;
   }
   if(!u.path.length&&this.time>(u.secureAt||0)){
    u.secureAt=this.time+4;
    u.commitUntil=0;
    u.paceOrder='walk';
    u.path=this.pathTo(u,post);
    u.intent='Pushing out to secure the position';
   }
  });
 }
 // Secure means nobody has fired for a while and nobody can see anything.
 const contact=this.units.some((u     )=>u.alive&&u.team!==team&&!u.zombie&&!u.editorRemoved&&
  this.units.some((v     )=>v.alive&&v.team===team&&v.seen&&v.seen.includes(u.id)));
 if(contact)a.quietSince=null;
 else if(a.quietSince==null)a.quietSince=this.time;
 const quiet=a.quietSince!=null?this.time-a.quietSince:0;
 a.secureFor=quiet;
 if(this.time-a.since<AFTER.clearanceSeconds)return false;
 if(quiet>=AFTER.quietFor){
  this.log('POSITION SECURE','The objective is clear. Nothing seen for '+
   Math.round(quiet)+' seconds. Bring the transport forward.');
  this.commandEvent?.(team,'SITREP','POSITION SECURE, SEND THE AMBULANCE, OUT');
  return true;
 }
 return this.time-a.since>AFTER.maxPhase;
};

/* ---- consolidation ---------------------------------------------------------------------------

   Transport forward. This reuses the convoy machinery the reinforcement model already has, so
   an ambulance is a truck with a route and a job rather than a new kind of thing. */
P.callAftermathTransport=function(kind     ){
 const a=this.aftermath,team=a.winner<0?0:a.winner;
 if(!this.transports)this.transports=[];
 const location=this.deliveryLocation?this.deliveryLocation(team):null;
 const objective=this.objectivePoint();
 const entry=location?location.entry:{x:this.bases?this.bases[team]:4,y:this.map.h/2};
 const truck={
  id:'aftermath-'+kind+'-'+(this.transportSerial=(this.transportSerial||0)+1),
  team,x:entry.x,y:entry.y,z:0,w:5.5,d:2.5,h:2.6,material:'steel',
  hp:260,maxHp:260,transport:true,angle:0,navRadius:1.35,
  roles:kind==='troops'?['RIFLE','RIFLE','RIFLE','MG','MEDIC']:[],
  cargoVehicle:null,cargoKey:kind==='stores'?'materials':null,
  key:kind==='troops'?'rifles':'materials',
  aftermathRole:kind,
  state:'ARRIVING',
  path:location?location.route:[],
  entry,drop:location?location.drop:{x:objective.x,y:objective.y},
  unloadAt:this.time+3,departed:false,
  squad:(team?'RED':'BLUE')+' RELIEF '+this.transportSerial
 };
 // An ambulance goes to the casualties, not to the standard drop point.
 if(kind==='ambulance'){
  const post=this.nearestAidPost?this.nearestAidPost({x:objective.x,y:objective.y,team}):null;
  truck.drop=post?{x:post.x,y:post.y+4}:{x:objective.x,y:objective.y+5};
  truck.path=this.pathTo?this.pathTo(truck,truck.drop,true):[];
 }
 this.transports.push(truck);
 a.transports.push(truck.id);
 this.log('TRANSPORT',(kind==='ambulance'?'An ambulance is'
  :kind==='stores'?'Stores are':'A relief section is')+' coming forward.');
 return truck;
};

/* The helicopter. It does not come in while anything is shooting, it lands, it takes the men
   who are too badly hurt to go by road, and it leaves. It is a separate thing from the trucks
   because the whole point of it is that it is fast and it is conditional. */
P.launchCasevacHelicopter=function(){
 const a=this.aftermath;
 const objective=this.objectivePoint();
 const team=a.winner<0?0:a.winner;
 /* The landing site goes to the casualties, not to the map's idea of the objective. A
    helicopter that lands ten metres from a point nobody is lying near loads nobody, which is
    what it was doing. */
 const casualties=this.units.filter((u     )=>!u.dead&&u.incapacitated&&u.team===team&&!u.lifted);
 const at=casualties.length
  ?{x:casualties.reduce((t     ,u     )=>t+u.x,0)/casualties.length,
    y:casualties.reduce((t     ,u     )=>t+u.y,0)/casualties.length}
  :objective;
 /* ...onto ground it can actually put down on: its side's transport, to a spot clear for its rotor near them (the battle's aircraft are rotors.ts's: without it, none
    comes) */
 const R=this.rotorSend?this.rotorSend(team,at,{within:60,task:'casevac',callsign:'CASEVAC'}):null;
 if(!R)return null;
 a.helicopter={rotor:R.id,lz:R.lz,state:'INBOUND',at:this.time,loaded:0};
 this.log('CASEVAC','Helicopter inbound for the priority casualties. Keep the landing site clear.');
 this.commandEvent?.(a.winner<0?0:a.winner,'FIRE MISSION','CASEVAC INBOUND, MARK THE LANDING SITE, OUT');
 return a.helicopter;
};
P.updateCasevac=function(dt     ){
 const a=this.aftermath,h=a.helicopter;
 if(!h)return;
 this.updateCasevacRotor(h);
};

/* (One rotor) the casualty helicopter as an aircraft of parts: on its way in it is flown (rotors.ts, rotor-pilot.ts); on the
   ground the same rules as before (the worst first, stretcher parties to the nearer door, one at a time at each door for
   the seconds a stretcher takes, six litters at most, gone when loaded, after 75 s, or when nobody is bringing anyone),
   at the doors the aircraft has; and the men lifted in are aboard it, carried off when it leaves the map. Shot down, it is
   the battle's crash (rotorGround), and whoever was aboard is on the field again in the wreck. */
P.updateCasevacRotor=function(h     ){
 const a=this.aftermath,R=this.rotorById(h.rotor),team=a.winner<0?0:a.winner;
 const ours=(u     )=>u.team===team||u.custody===team;
 if(!R||R.state==='GONE'){
  /* off the map with them: evacuated */
  if(R)for(const id of R.men){const u=this.unitById(id);if(u&&!u.lifted){u.lifted=true;u.editorRemoved=true;u.alive=false;}}
  a.helicopter=null;return;
 }
 if(R.state==='DOWN'||R.state==='FALLING'){
  if(!h.lost){h.lost=true;this.log('CASEVAC','The casualty helicopter is down'+(R.men.length?' with '+R.men.length+' aboard':'')+'.');}
  if(R.state==='DOWN')a.helicopter=null;
  return;
 }
 if(R.state==='LANDED'||R.state==='BOARDING'){
  if(h.state!=='ON THE GROUND'){h.state='ON THE GROUND';h.at=this.time;h.since=this.time;R.state='BOARDING';this.log('CASEVAC','Down. Loading.');}
  /* its own doors, where a man steps down from it (rotors.ts TYPES doors) */
  const doors=R.type.doors.map((D     ,i     )=>{const p=this.rotorToWorld(R,[D.out[0],D.out[1],0]);return{i,x:p.x,y:p.y};});
  const nearDoor=(u     )=>doors.reduce((d     ,door     )=>Math.min(d,dist(u,door)),Infinity);
  const waiting=this.units.filter((u     )=>!u.dead&&u.incapacitated&&ours(u)&&!u.lifted&&!u.aboardHost&&u.draggedBy==null&&!u.loadingInto).sort((x     ,y     )=>dist(x,R)-dist(y,R));
  /* a man of ours for each of the three nearest, kept to him: he goes to the man first and takes hold of him within reach,
     as the battle's medics do (medical.js: a drag begins only within reach); a drag begun from where the nearest free man
     stood had put the casualty beside him 80 m off, to be dragged all the way back */
  /* (within reach: a man lying full length is taken by his shoulders or his feet, so from a little further than the medics'
     1.6 m from his middle; a bearer whose way ended 1.8 m off him had stood there for the rest of the wait: EST) */
  const B=h.bearers||(h.bearers={}),MED=this.constructor.medicalModel,reach=Math.max(2.2,MED&&MED.evac&&MED.evac.reach||1.6);
  const free=(u     )=>!!u&&u.alive&&u.team===team&&!u.incapacitated&&u.dragging==null&&u.carryingFor==null&&u.treating==null;
  for(const casualty of waiting.slice(0,3)){
   if(nearDoor(casualty)<3.5)continue;
   const door=doors.slice().sort((p     ,q     )=>dist(p,casualty)-dist(q,casualty))[0];
   let bearer=B[casualty.id]!=null?this.unitById(B[casualty.id]):null;
   if(!free(bearer)){
    const taken=new Set(Object.values(B));
    bearer=this.units.filter((u     )=>free(u)&&!taken.has(u.id)).sort((x     ,y     )=>dist(x,casualty)-dist(y,casualty))[0]||null;
    if(bearer)B[casualty.id]=bearer.id;else delete B[casualty.id];
   }
   if(!bearer)continue;
   if(dist(bearer,casualty)<=reach){
    bearer.aidPostOverride={x:door.x,y:door.y};
    if(this.beginDrag&&this.beginDrag(bearer,casualty))delete B[casualty.id];
   }else if(this.time>=(bearer.casevacSent||0)){
    bearer.casevacSent=this.time+2;
    const who=this.ensurePerson?.(casualty)?.name||'a casualty';
    if(this.assignTactical)this.assignTactical(bearer,{x:casualty.x,y:casualty.y},'To '+who+', for the aircraft');
    else{bearer.goal={x:casualty.x,y:casualty.y};bearer.path=this.pathTo?this.pathTo(bearer,bearer.goal):[];}
    bearer.paceOrder='run';bearer.commitUntil=this.time+2;
   }
  }
  /* one already being dragged (to the aid post, as the battle's own medics do) is brought to the nearer door instead: the
     aircraft is down for the men who will not survive the road */
  for(const c of this.units){
   if(c.dead||!c.incapacitated||!ours(c)||c.draggedBy==null||c.aboardHost||dist(c,R)>150)continue;
   const b=this.unitById(c.draggedBy),door=doors.slice().sort((p     ,q     )=>dist(p,c)-dist(q,c))[0];
   if(b&&(!b.aidPostOverride||dist(b.aidPostOverride,door)>2))b.aidPostOverride={x:door.x,y:door.y};
  }
  h.doorFree=h.doorFree||{};
  h.lifting=(h.lifting||[]).filter((x     )=>{
   if(this.time<x.until)return true;
   const casualty=x.u;casualty.loadingInto=null;
   if(!casualty.dead&&R.seats.some((q     )=>q==null)&&this.rotorBoard(R,casualty)){
    h.loaded++;this.evacuated++;
    this.log('CASEVAC',(this.ensurePerson?.(casualty)?.name||'A casualty')+' is aboard.');
   }
   return false;
  });
  for(const door of doors){
   if(this.time<(h.doorFree[door.i]||0)||h.loaded+h.lifting.length>=6)continue;
   const casualty=this.units.filter((u     )=>!u.dead&&u.incapacitated&&ours(u)&&!u.lifted&&!u.aboardHost&&!u.loadingInto&&u.draggedBy==null&&dist(u,door)<3.5)
    .sort((x     ,y     )=>(y.vitals?.bleed||0)-(x.vitals?.bleed||0)||(x.vitals?.blood||1)-(y.vitals?.blood||1))[0];
   if(!casualty)continue;
   const t=this.boardingTime?this.boardingTime(R,'in',null,'casualty'):4.5;
   casualty.loadingInto=R;casualty.x=door.x;casualty.y=door.y;
   h.lifting.push({u:casualty,until:this.time+t});h.doorFree[door.i]=this.time+t;h.at=this.time;
  }
  if(!h.lifting.length&&this.time-h.at>2.5){
   h.at=this.time;
   /* (and while anybody of ours is still working on a casualty near it: the stretcher parties come when the treatment is done) */
   const working=this.units.some((u     )=>u.alive&&u.team===team&&(u.dragging!=null||u.treating!=null&&dist(u,R)<120));
   /* (and while a casualty of ours still lies near it with hands to bring him: men free to, or a bearer on his way to him) */
   const left=this.units.some((u     )=>!u.dead&&u.incapacitated&&ours(u)&&!u.lifted&&!u.aboardHost&&dist(u,R)<150);
   const hands=Object.keys(B).length>0||this.units.some((u     )=>free(u)&&dist(u,R)<150);
   if(h.loaded>=6||this.time-h.since>AFTER.casevacWait||!working&&(!left||!hands)){
    h.state='OUTBOUND';
    const home={x:R.x<this.map.w/2?-300:this.map.w+300,y:R.y};
    this.rotorLift(R,[{x:R.x+(home.x>R.x?150:-150),y:R.y},home],'out',{task:'out'});
    this.log('CASEVAC','Lifting with '+h.loaded+(h.loaded===1?' casualty.':' casualties.'));
   }
  }
 }
};
P.runConsolidate=function(dt     ){
 const a=this.aftermath;
 const team=a.winner<0?0:a.winner;
 const elapsed=this.time-a.since;

 // The ambulance goes first, the moment the ground is held.
 if(!a.calledAmbulance){a.calledAmbulance=true;this.callAftermathTransport('ambulance');}
 // Stores, then people, spaced out so a column is a column and not a car park.
 if(elapsed>32&&!a.calledStores){a.calledStores=true;this.callAftermathTransport('stores');}
 if(elapsed>70&&!a.calledTroops){a.calledTroops=true;this.callAftermathTransport('troops');}

 /* The helicopter waits for genuine quiet, which is a higher bar than "secure": a truck will
    drive up to a position that has been shot at in the last minute and an aircraft will not. */
 const contact=this.units.some((u     )=>u.alive&&u.team!==team&&!u.zombie&&!u.editorRemoved);
 if(contact)a.quietSince=this.time;
 const quiet=this.time-(a.quietSince??this.time);
 const worth=this.units.some((u     )=>!u.dead&&u.incapacitated&&(u.team===team||u.custody===team)&&!u.lifted);
 if(!a.calledHelicopter&&quiet>AFTER.heliQuietFor&&worth){
  a.calledHelicopter=true;
  this.launchCasevacHelicopter();
 }
 this.updateCasevac(dt);

 /* The engineers start turning it into a position. Sandbags across the approaches, and an aid
    post if there is not one, which is the first thing anybody builds. */
 if(elapsed>18&&this.time>(a.builtAt||0)){
  a.builtAt=this.time+22;
  const centre=this.objectivePoint();
  const has=this.objects.some((o     )=>o.hp>0&&o.fixture==='aid'&&o.team===team&&dist(o,centre)<40);
  if(!has){
   const p={x:clamp(centre.x+6,4,this.map.w-4),y:clamp(centre.y+6,4,this.map.h-4)};
   if(!this.blocked(p.x,p.y,2.4)){
    const o=this.object(p.x,p.y,3.4,3.4,2.2,'brick',900);
    o.fixture='aid';o.team=team;
    this.rebuildSpatial();
    this.log('CONSOLIDATION','An aid post is up on the objective.');
   }
  }else{
   const a2=this.random()*Math.PI*2,r=AFTER.secureRadius*.7;
   const p={x:clamp(centre.x+CinderDMath.cos(a2)*r,4,this.map.w-4),y:clamp(centre.y+CinderDMath.sin(a2)*r,4,this.map.h-4)};
   if(!this.blocked(p.x,p.y,1.4)){
    const o=this.object(p.x,p.y,3.2,1.1,1.2,'sand',360);
    o.fixture='emplacement';o.team=team;
    this.rebuildSpatial();
   }
  }
 }

 /* Enemy wounded left on the ground are collected. This is not generosity, it is what an army
    does with the casualties it finds on ground it has taken, and the simulation already has the
    machinery: they are treated by whoever reaches them and lifted with everybody else. */
 if(elapsed>25&&this.time>(a.collectAt||0)){
  a.collectAt=this.time+9;
  const centre=this.objectivePoint();
  for(const u of this.units){
   if(u.dead||!u.incapacitated||u.team===team||u.zombie||u.editorRemoved||u.collected)continue;
   if(dist(u,centre)>AFTER.secureRadius+24)continue;
   /* Taken into our care, NOT put into our order of battle. Changing his team made the
      medical chain treat him, which was the intent, and also silently added him to every
      count of our own strength and our own losses — an operation ended reporting that the
      winning side had lost twice as many men as it had ever had, because twenty of the
      enemy's casualties had become ours the moment we picked them up. */
   u.collected=true;
   if(this.takePrisoner)this.takePrisoner(u,team,'collected');
   else{u.prisoner=true;u.custody=team;}
   this.log('CASUALTIES COLLECTED',(this.ensurePerson?.(u)?.name||'A wounded man')+
    ' has been found on the objective and taken in.');
  }
 }

 const done=elapsed>AFTER.consolidateFor&&!a.helicopter&&
  !this.units.some((u     )=>!u.dead&&u.incapacitated&&(u.team===team||u.custody===team)&&!u.lifted&&u.draggedBy==null);
 /* (One rotor) not while the casualty aircraft is down and loading: it stays while men are still bringing casualties to it */
 const loading=!!(a.helicopter&&a.helicopter.rotor!=null&&a.helicopter.state==='ON THE GROUND');
 return done||elapsed>AFTER.maxPhase&&(!loading||elapsed>AFTER.maxPhase+AFTER.casevacWait);
};

/* ---- fire discipline ----------------------------------------------------------------------------

   The engagement is over. What that means in practice is not that nobody may fire — a man
   walking towards you with a rifle is still a man walking towards you with a rifle — but that
   nobody goes looking for a target any more. The winner covers his front and shoots what comes
   at him; the loser shoots only what is close enough to stop him getting away.

   The specific thing this fixes is rockets. An anti-tank man will put a warhead into a section
   of infantry at forty metres, and the burst does not know whose side anybody is on: during the
   aftermath of one battle the winning side took twenty-four rocket bursts' worth of casualties
   from its own launchers engaging men who were already leaving. A launcher is for vehicles. */
P.aftermathFireDiscipline=function(){
 const a=this.aftermath;
 if(!a)return;
 for(const u of this.units){
  if(!u.alive||u.zombie||u.editorRemoved)continue;
  /* A detachment's men are on their own task and their own fire rules (extraction.js, hunters.js): the
     company clearing the ground round them is not an order to them. */
  if(u.isOperator)continue;
  const winner=u.team===a.winner;
  const reach=winner?45:30;
  let engage=false;
  for(const v of this.units){
   if(!v.alive||v.team===u.team||v.zombie||v.editorRemoved)continue;
   if(dist(u,v)>reach)continue;
   // Somebody walking away is not a target; somebody still fighting is.
   if(winner&&v.withdrawing&&dist(u,v)>22)continue;
   engage=true;break;
  }
  // A launcher stays on its back unless there is something armoured to use it on.
  if(u.weapon==='AT'||u.role==='AT'){
   const armour=(this.vehicles||[]).some((v     )=>v.alive&&v.team!==u.team&&!v.knockedOut&&dist(u,v)<220);
   engage=engage&&armour;
  }
  u.roe=engage?'free':'hold';
  u.aftermathHold=!engage;
 }
};
/* The soldier arbiter sets each man's fire order from his slot every time he thinks (ai-soldier.js),
   and that used to undo the discipline above within half a second: the winners went on shooting the
   beaten side's men as they lay pinned, trying to withdraw — in one campaign attack, fourteen more of
   them after the decision than before it. What the aftermath has told a man stands. */
const baseFirePlan=P.firePlan;
if(baseFirePlan)P.firePlan=function(u     ,s     ,far     ){
 baseFirePlan.call(this,u,s,far);
 if(this.aftermath&&!this.aftermath.done&&u.aftermathHold){u.roe='hold';u.fireAt=null;}
};

/* ---- the phase machine ------------------------------------------------------------------------ */

P.stepAftermath=function(dt     ){
 const a=this.aftermath;
 if(!a)return;
 this.aftermathFireDiscipline();
 let finished=false;
 if(a.phase==='BREAKING')finished=this.runBreakContact(dt);
 else if(a.phase==='SECURING')finished=this.runSecure(dt);
 else if(a.phase==='CONSOLIDATING')finished=this.runConsolidate(dt);
 if(!finished)return;
 if(a.phase==='BREAKING'){a.phase=a.winner<0?'CONSOLIDATING':'SECURING';a.since=this.time;a.quietSince=null;return;}
 if(a.phase==='SECURING'){a.phase='CONSOLIDATING';a.since=this.time;return;}
 // Complete. Now the operation is over, and it reports what it cost.
 const d=this.decided;
 a.done=true;
 this.result=d.result;
 const survivors=[0,1].map(t=>this.units.filter((u     )=>u.alive&&u.team===t&&!u.zombie).length);
 this.endReason=d.reason+'. '+
  (this.evacuated?this.evacuated+' lifted out by air. ':'')+
  ((this.withdrawn[a.loser]||0)?(this.withdrawn[a.loser])+' got off the field. ':'')+
  survivors[0]+' blue and '+survivors[1]+' red still standing.';
 this.log('OPERATION COMPLETE',this.endReason);
};

P.step=function(dt     ){
 baseStep.call(this,dt);
 // A result declared during the step, rather than by the resolver, is caught here.
 this.beginAftermath();
 if(this.result)return;
 if(this.aftermath)this.stepAftermath(dt);
};

/* While the aftermath is running the ordinary planner must not send anybody back into the
   attack, so its output is overwritten with what each side is actually doing. */
(S.missionHooks??=[]).push(function(           team     ){
 const a=this.aftermath;if(!a)return null;
 if(team===a.loser)return{type:'WITHDRAW',reason:'Breaking contact: the engagement is over'};
 return{type:'SECURE',reason:a.phase==='SECURING'?'Clearing and securing the objective':'Holding the objective while the transport comes up',
  objectives:(this.sectors||[]).map((s     )=>({id:s.id,x:s.x,y:s.y,r:7,weight:s.weight||1,owner:s.owner,name:s.name}))};
});
P.planSquads=function(forced     ){
 basePlan.call(this,forced);
 const a=this.aftermath;
 if(this.stepCompany)return;
 if(!a||!this.plans)return;
 for(const squad of this.squads||[]){
  const p=this.plans[squad.key];
  if(!p)continue;
  if(squad.team===a.loser){p.state='WITHDRAW';p.reason='Breaking contact: the engagement is over';}
  else{p.state='SECURE';p.reason=a.phase==='SECURING'?'Clearing and securing the objective'
   :'Holding the objective while the transport comes up';}
 }
};

/* For the interface. */
P.aftermathStatus=function(){
 const a=this.aftermath;
 if(!a)return null;
 return{
  phase:a.phase,winner:a.winner,reason:this.decided?.reason,
  elapsed:Math.round(this.time-a.since),
  secureFor:Math.round(a.secureFor||0),
  helicopter:a.helicopter?a.helicopter.state:null,
  lifted:this.evacuated,
  withdrawn:this.withdrawn.slice()
 };
};
})(typeof globalThis!=='undefined'?globalThis:this);
