/* GENERATED from src/reinforcements.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Physical reinforcement convoys and engineer-built economy facilities. */
(function(){
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype,setup=P.setup,deliver=P.deliver,step=P.step,solids=P.solids,candidates=P.collisionCandidates,blocked=P.blockedByVehicle,population=P.population,resolve=P.resolveObjectives;
P.setup=function(){setup.call(this);this.transports=[];this.facilityProjects=[];this.transportSerial=0;};
const purchase=P.purchase,think=P.thinkUnit;
P.purchase=function(team     ,key     ){if(this.mode==='survival'&&(S.modeCatalog[key]?.roles||['armor','tank'].includes(key)))return'No reinforcements can reach the survivors. Order supplies or build defenses.';if(S.modeCatalog[key]?.building&&(this.facilityProjects||[]).some((s     )=>s.team===team&&s.key===key))return'Engineers are already constructing this facility.';return purchase.call(this,team,key);};
P.thinkUnit=function(u     ){
 if(u.facilityWork&&!u.manual&&u.alive&&this.time>=u.reactionUntil){this.perceive(u);if(!u.seen.length&&u.suppression<.3&&!(u.vitals?.bleed>.01)){u.posture='crouch';return;}}
 if(u.arrivalPaceUntil>this.time&&u.path.length&&u.alive){this.perceive(u);if(!u.seen.length&&u.suppression<.3){u.posture='stand';return;}}
 think.call(this,u);
};
P.population=function(team     ){return population.call(this,team)+(this.transports||[]).filter((t     )=>t.team===team&&t.hp>0).reduce((n     ,t     )=>n+(t.roles?.length||0)+(t.cargoVehicle?8:0),0);};
/* (Boats away: a landing craft's hull is struck as her craft is, by the landing's rules for it, where her hull is: her
   hull is not a second thing to be struck) */
P.solids=function(){return solids.call(this).filter((o     )=>!o.craftOf).concat((this.transports||[]).filter((t     )=>!t.departed));};
/* Appended in place rather than `concat(filter(...))`: the base returns a fresh array, and two
   more allocations on every ray of every sight check was a tenth of the simulation. Same
   candidates, same order. */
P.collisionCandidates=function(a     ,b     ){const out=candidates.call(this,a,b),ts=this.transports;if(ts)for(let i=0;i<ts.length;i++)if(!ts[i].departed)out.push(ts[i]);return out;};
P.blockedByVehicle=function(x     ,y     ,r     ,vehicle     ){return blocked.call(this,x,y,r,vehicle)||(!vehicle&&(this.transports||[]).some((t     )=>!t.departed&&Math.abs(x-t.x)<t.w/2+r&&Math.abs(y-t.y)<t.d/2+r));};
P.blockedByVehicle.boxes=function(r     ,vehicle     ,out     ){
 if(!blocked.boxes||!blocked.boxes.call(this,r,vehicle,out))return false;
 if(!vehicle)for(const t of this.transports||[])if(!t.departed)out.push(t.x,t.y,t.w/2+r,t.d/2+r);
 return true;
};
P.deliveryLocation=function(team     ){
 const sign=this.bases[team]<this.map.w/2?1:-1,x=sign>0?3:this.map.w-3;
 for(let i=0;i<Math.floor(this.map.h/8);i++){
  const y=clamp(this.map.h*.5+(i%2?1:-1)*Math.ceil(i/2)*7,5,this.map.h-5),drop={x:x+sign*9,y};
  if(!this.blocked(x,y,1.4,true)&&!this.blocked(drop.x,drop.y,1.4,true)&&!this.units.some((u     )=>u.alive&&dist(u,{x,y})<4)&&!this.transports.some((t     )=>dist(t,drop)<10)){
   const route=this.pathTo({x,y,navRadius:1.35},drop,true);if(route.length)return{entry:{x,y},drop,route,sign};
  }
 }return null;
};
P.deliver=function(team     ,key     ){
 const c=S.modeCatalog[key];if(!c)return;
 if(c.building){
  let p=null;for(let x=5;x<this.map.w-5&&!p;x+=6){const xx=this.bases[team]<this.map.w/2?x:this.map.w-x;if(Math.abs(xx-this.bases[team])>24)continue;for(let y=5;y<this.map.h-5;y+=6){if(!this.solids().some((o     )=>Math.abs(o.x-xx)<o.w/2+3&&Math.abs(o.y-y)<o.d/2+3)&&!this.facilityProjects.some((o     )=>Math.abs(o.x-xx)<6&&Math.abs(o.y-y)<6)&&!this.units.some((u     )=>u.alive&&dist(u,{x:xx,y})<4)&&!this.blocked(xx,y+3,.3)){p={x:xx,y};break;}}}
  if(!p){this.modeState.credits[team]+=c.cost;this.log('CONSTRUCTION','No clear facility site; purchase refunded');return;}
  this.facilityProjects.push({...p,key,team,progress:0,builder:null,state:'AWAITING ENGINEER'});this.commandNet&&this.commandEvent(team,'CONSTRUCTION',c.name+' procurement complete; waiting for an engineer');return;
 }
 if(!c.roles&&!['armor','tank','ammo','materials'].includes(key))return deliver.call(this,team,key);
 const location=this.deliveryLocation(team,key);
 const truck     ={id:'transport-'+this.transportSerial++,team,x:location?.entry.x??this.bases[team],y:location?.entry.y??5,z:0,w:key==='tank'?8:5.5,d:2.5,h:2.6,material:'steel',hp:260,maxHp:260,transport:true,angle:location?.angle??(location?.sign===-1?Math.PI:0),navRadius:1.35,roles:c.roles?[...c.roles]:[],cargoVehicle:key==='armor'?'carrier':key==='tank'?'tank':null,cargoKey:!c.roles&&!['armor','tank'].includes(key)?key:null,key,state:location?'ARRIVING':'WAITING ROUTE',path:location?.route||[],entry:location?.entry,drop:location?.drop,unloadAt:this.time+2,departed:false,
  /* (Tailgate 7.58) its order as things on its bed (unload.ts), and the unloading by hand at the drop */
  load:S.unloadModel&&S.unloadModel.on&&S.unloadModel.loadOf?S.unloadModel.loadOf(key):null,unload:null,tailDown:false};
 truck.squad=(team?'RED':'BLUE')+' MOTOR '+this.transportSerial;
 if(location?.backIn)truck.backIn=true;
 this.transports.push(truck);this.log('CONVOY',c.name+' inbound by '+(truck.cargoVehicle?'low-loader':'truck'));
};
P.unloadPosition=function(truck     ,vehicle=false){
 const distance=vehicle?6:3.3;
 for(const offset of [[0,distance],[0,-distance],[-distance,0],[distance,0],[2,distance],[-2,-distance]]){
  const p={x:truck.x+offset[0],y:truck.y+offset[1]};if(!this.blocked(p.x,p.y,vehicle?1.6:.3,vehicle)&&!this.units.some((u     )=>u.alive&&dist(u,p)<.85)&&!this.vehicles.some((v     )=>v.hp>0&&dist(v,p)<5))return p;
 }return null;
};
/* ---- (the chassis 7.26) setting a hull down where a hull fits --------------------------------------------------------

   On its wheels a hull set down is a body seated there, and a body seated in something is in it: the ground module
   pushes the two apart as hard as they are in each other (chassis-ground.ts). The old placements tested a point: a
   low-loader's tank was set down 6 m off along the map's own axes whatever way the lorry stood (inside its own lorry,
   which it rolled onto its side), or over sandbags (shoved into the lorry at 47 m/s, which went 5.7 m up and rolled 119
   degrees), and a lorry came in at an entry where another stood bogged (review-movers flip10*.cjs, thaw seed 4). So with
   the chassis on, a hull is set down only where all of it fits: its footprint, in its own axes, with half a metre round
   it, clear of the walls and the map's edge (blocked, at points across it; a lorry coming in at the edge has its tail
   beyond it, `edge`), of the things standing (sim.objects: axis-aligned boxes, as the ground module meets them), of the
   other hulls (sim.hulls(): vehicles, lorries, aircraft on the ground) and of men on their feet; and on ground it can
   stand on, the ground under it no more than a third of a metre from level (EST: about a wheel's travel; a lorry set
   down at its entry over the lip of a hollow 0.8 m deep at the map's edge rolled into it and over). */
const FIT={margin:.5,gap:1.5,lorryW:8,lorryD:2.5,level:.35};
S.convoyFitModel=FIT;
const onBodies=(sim     )=>!!(S.drivesOnChassis&&S.drivesOnChassis(sim));
P.hullRoomAt=function(x     ,y     ,a     ,w     ,d     ,edge     ){
 const m=FIT.margin,hw=w/2+m,hd=d/2+m,c=CinderDMath.cos(a),s=CinderDMath.sin(a),W=this.map.w,H=this.map.h;
 let lo=Infinity,hi=-Infinity;
 for(let i=-4;i<=4;i++)for(let j=-1;j<=1;j++){
  const fx=i*w/8,fy=j*d/2,px=x+c*fx-s*fy,py=y+s*fx+c*fy;
  if(this.heightAt){const z=this.heightAt(px,py);if(z<lo)lo=z;if(z>hi)hi=z;}
  if(edge&&(px<2||py<2||px>W-2||py>H-2))continue;
  if(this.blocked(px,py,.5,true))return false;
 }
 if(hi-lo>FIT.level)return false;
 const ex=Math.abs(c)*hw+Math.abs(s)*hd,ey=Math.abs(s)*hw+Math.abs(c)*hd;
 for(const o of this.objects||[]){
  if(!(o.hp>0)||!(o.h>.05)||Math.abs(o.x-x)>o.w/2+ex||Math.abs(o.y-y)>o.d/2+ey)continue;
  if(S.obbOverlap(x,y,a,hw,hd,o.x,o.y,0,o.w/2,o.d/2))return false;
 }
 for(const o of this.hulls()){
  const ow=(o.w||4)/2,od=(o.d||2)/2;
  if(Math.abs(o.x-x)>ow+od+hw+hd||Math.abs(o.y-y)>ow+od+hw+hd)continue;
  if(S.obbOverlap(x,y,a,hw,hd,o.x,o.y,o.angle||0,ow,od))return false;
 }
 for(const u of this.units){
  if(!u.alive||u.mounted||Math.abs(u.x-x)>ex||Math.abs(u.y-y)>ey)continue;
  const dx=u.x-x,dy=u.y-y;if(Math.abs(dx*c+dy*s)<hw&&Math.abs(-dx*s+dy*c)<hd)return false;
 }
 return true;
};
/* A vehicle off a low-loader: down its ramps behind it, in the lorry's own axes, standing as the lorry stands (it backs
   off, so it faces the lorry's tail), straight back or swung a little to a side as it reverses, where the whole of it
   fits. A tank transporter is loaded over the ramps at the back of its trailer, the tank driven up forward, and unloaded
   the same way, the tank reversing down them; it cannot come off over a side or over the tractor. (Before the soak fix
   a place beside the lorry or ahead of it was taken too, as if it had been lifted there.) Men get down as before (a
   point beside the lorry). */
const unloadOld=P.unloadPosition;
P.unloadPosition=function(truck     ,vehicle=false){
 if(!vehicle||!onBodies(this))return unloadOld.call(this,truck,vehicle);
 const C=(S.vehicleClasses||{})[truck.cargoVehicle]||{w:7,d:3.6},a=truck.angle||0,c=CinderDMath.cos(a),s=CinderDMath.sin(a);
 const al=(truck.w||8)/2+C.w/2+FIT.gap,la=(truck.d||2.5)/2+C.d/2+FIT.gap;
 for(const [f,l] of [[-al,0],[-al,la*.6],[-al,-la*.6]]){
  const p={x:truck.x+c*f-s*l,y:truck.y+s*f+c*l};
  if(this.hullRoomAt(p.x,p.y,a,C.w,C.d,false))return p;
 }
 return null;
};
/* Where a lorry comes in and stops: as before, and with the chassis on, the whole lorry clear at its entry and at its drop,
   and not at an entry another lorry still on the field came in by (it goes out the way it came).

   (soak fix) A low-loader BACKS IN. Its tank comes off over the ramps at its tail, and it leaves the way it came, so it
   comes onto the field tail first from the road beyond the edge and backs the nine metres to its drop in a straight
   line, facing out: its ramps then point into the field, where the tank has room to come down them, and it drives
   straight out forward when the tank is off, never past its own tank. It came in nose first before, so its ramps faced
   the map's edge: the tank's place behind it was off the map, and where the places beside it were blocked (a street of
   houses, a lane through trees, a tank set down there before) it stood 'unloading' with the tank aboard for good (the
   soak's S11: 4 of 10 tank low-loaders in a forced woodland economy, 3 of 10 in an urban one). So a drop for a vehicle
   cargo is taken only where the run it backs along is clear (its footprint at the entry, half way and at the drop) and
   the ramp's place, the vehicle's own footprint a ramp's gap behind its tail, is clear and on even ground: nine metres
   in as for any lorry, or, where the ground further in is taken (a house twenty metres in from the edge of a town), as
   little as four, the lorry just inside the edge. Its route is the one straight leg, which it backs along at a walk
   (backInOnChassis). */
const locOld=P.deliveryLocation;
const rampCargo=(key     )=>key==='tank'?'tank':key==='armor'?'carrier':null;
const BACK_DEPTHS=[9,6.5,4];
P.deliveryLocation=function(team     ,key     ){
 if(!onBodies(this))return locOld.call(this,team);
 const sign=this.bases[team]<this.map.w/2?1:-1,x=sign>0?3:this.map.w-3,a=sign>0?0:Math.PI;
 const ck=rampCargo(key),C=ck?(S.vehicleClasses||{})[ck]:null;
 for(let i=0;i<Math.floor(this.map.h/8);i++){
  const y=clamp(this.map.h*.5+(i%2?1:-1)*Math.ceil(i/2)*7,5,this.map.h-5);
  if(this.blocked(x,y,1.4,true)||this.units.some((u     )=>u.alive&&dist(u,{x,y})<4))continue;
  if(this.transports.some((t     )=>!t.departed&&t.entry&&Math.abs(t.entry.x-x)<1&&Math.abs(t.entry.y-y)<1))continue;
  if(C){
   if(!this.hullRoomAt(x,y,a,FIT.lorryW,FIT.lorryD,true))continue;
   const lw=key==='tank'?8:5.5,al=lw/2+C.w/2+FIT.gap,la=(FIT.lorryD/2+C.d/2+FIT.gap)*.6;
   for(const deep of BACK_DEPTHS){
    const drop={x:x+sign*deep,y};
    if(this.blocked(drop.x,drop.y,1.4,true)||this.transports.some((t     )=>dist(t,drop)<10))continue;
    if(!this.hullRoomAt(drop.x,drop.y,a,FIT.lorryW,FIT.lorryD,false)||deep>FIT.lorryW&&!this.hullRoomAt((x+drop.x)/2,y,a,FIT.lorryW,FIT.lorryD,false))continue;
    /* (the ramp's place as unloadPosition takes it: straight back, or swung a little to either side as it reverses) */
    if(![0,la,-la].some(l=>this.hullRoomAt(drop.x+sign*al,y+l,a,C.w,C.d,false)))continue;
    return{entry:{x,y},drop,route:[{x:drop.x,y:drop.y}],sign,angle:sign>0?Math.PI:0,backIn:true};
   }
   continue;
  }
  const drop={x:x+sign*9,y};
  if(this.blocked(drop.x,drop.y,1.4,true)||this.transports.some((t     )=>dist(t,drop)<10))continue;
  if(!this.hullRoomAt(x,y,a,FIT.lorryW,FIT.lorryD,true)||!this.hullRoomAt(drop.x,drop.y,a,FIT.lorryW,FIT.lorryD,false))continue;
  const route=this.pathTo({x,y,navRadius:1.35},drop,true);if(route.length)return{entry:{x,y},drop,route,sign};
 }return null;
};
/* (soak fix) At its drop with no room for the tank to come down its ramps (somebody, or another hull, has come onto the
   ramp's place since the drop was chosen): the crew wait for it to clear, `wait` seconds (EST: the time to see that it
   will not, and to say so), and then say so and take the tank back off the field, out the way they came; it comes in
   again by another way, `round` seconds later (EST: the drive along the rear to another way in), through the same
   queue as a convoy waiting for a way in. Before, the lorry tried again every second for the rest of the battle. */
const RAMP={wait:20,round:30};
S.convoyRampModel=RAMP;
function noRampRoom(sim     ,t     ){
 t.noRampSince??=sim.time;
 if(sim.time-t.noRampSince<RAMP.wait)return;
 t.noRampSince=null;goBackLoaded(sim,t,'no room behind its ramps to set the WHAT down');
}
function goBackLoaded(sim     ,t     ,why     ){
 t.goneBack=true;t.state='DEPARTING';t.reversing=false;
 t.entry=t.entry||{x:sim.bases[t.team],y:clamp(t.y,4,sim.map.h-4)};t.path=sim.pathTo(t,t.entry,true);
 const C=(S.vehicleClasses||{})[t.cargoVehicle],what=C&&C.name||t.cargoVehicle;
 sim.log('CONVOY','Low-loader '+t.id+': '+why.replace('WHAT',what)+'; taking it back to come in by another way');
 sim.commandNet&&sim.commandEvent&&sim.commandEvent(t.team,'CONVOY','The '+what+' could not be set down at its drop; it is coming in again by another way');
}
function comeAgain(sim     ,t     ){
 if(!t.key)return;
 (sim.convoyQueue||(sim.convoyQueue=[])).push({team:t.team,key:t.key,at:sim.time,retry:sim.time+RAMP.round});
}
/* ---- (the chassis 7.26) a lorry, a car or a recovery vehicle driven along its route by its driver ------------------

   With the chassis on (chassis.ts, S.chassisModel.on) a vehicle on the ground is a body on its wheels, and the movers
   that stepped a lorry, a patrol car or a recovery vehicle along its route a fixed distance a step (here, police-cars.js,
   extraction.js, mode-escort.js) only decide where it goes and how fast it may: its driver (driver.ts) works the pedals
   and the wheel, and the body goes where they take it. The decisions on the way are vehicle-drive.js's, for its reasons:
     THE ROUTE      waypoints reached or passed as there; steered along a clear line (pure pursuit), slowed for the bends
                    and brought to a stop at the route's end (driver.ts driverRoute).
     TURNING ROUND  the way a short distance behind (14 m): he backs to it. Further behind, he turns round: forward on full
                    lock where his turning circle has room, and backing on the opposite lock first where it has not (the
                    way inside the circle): a three-point turn.
     OTHER HULLS    looked for along the route as far as he needs to stop (vehicle-drive.js hullAhead: a moving one where
                    it will be) and stopped short of. A lorry of his own side ahead is kept two seconds off (EST: the
                    interval drivers are taught; a column that sets its own passes it as `follow`, m), so a column keeps
                    its spacing by each driver's speed, and nothing places it.
     STUCK          pushing and not moving for a few seconds: said, and the mover plans again, as it did when a wall stopped
                    the old step.
   What happened comes back: 'driving', 'turning', 'stopping' (the route done, still rolling), 'arrived' (done, and at a
   stand), 'held' (stopped short of a hull, `hit`; or told to stop), or 'stuck'. The path is used up as it is passed.
   S.chassisModel.on false: chassisBody is null, nothing here is called, and every mover runs its old step. */
const DMr=CinderDMath,wrapA=(a     )=>DMr.atan2(DMr.sin(a),DMr.cos(a));
/* ((wave 3) the forces of what joins a body to something else are the chassis's own now: a joint between two bodies,
   chassis.ts chassisJoin (the recovery cable, field-repair.js), and a force on one body in each of its substeps,
   CH.force (the towbar's load, towbar.ts). The registry that wrapped CH.contacts at run time is gone.) */
S.manPace=(c     )=>manPace(c);
const CONVOY_DRIVE     ={follow:2,stuck:3,crawl:2.5,turnFor:8,around:5,repath:4,edge:8,behind:2.27};
S.convoyDriveModel=CONVOY_DRIVE;
P.chassisBody=function(v     ){return S.drivesOnChassis&&S.drivesOnChassis(this)&&S.drivableBody?S.drivableBody(this,v):null;};
function routeLen(v     ,path     ,cap     ){let len=0,px=v.x,py=v.y;for(const p of path){len+=Math.hypot(p.x-px,p.y-py);px=p.x;py=p.y;if(len>cap)break;}return len;}
function routeAt(v     ,path     ,far     ){let run=0,ax=v.x,ay=v.y;for(const q of path){const l=Math.hypot(q.x-ax,q.y-ay);if(run+l>=far){const f=(far-run)/(l||1);return{x:ax+(q.x-ax)*f,y:ay+(q.y-ay)*f};}run+=l;ax=q.x;ay=q.y;}return{x:ax,y:ay};}
P.chassisDrive=function(v     ,path     ,o     ,dt     ){
 const b=this.chassisBody(v),D=globalThis.CinderDriver,DR=S.driveModel||{reverseWithin:14,lookahead:2.6};
 if(!b||!D)return null;
 o=o||{};
 /* ((fix round) `o.load`: the id of something on a cable behind him (the recovery tow, field-repair.js): he never backs,
    rocks or turns round with it on (a rope does not push: backing, he runs into it), and his looks along the way ahead
    leave it out, which lies behind his tail and is his to draw, not a hull in his way) */
 /* ((articulated) and a trailer on his fifth wheel is such a load: he never backs, rocks or turns round with it on
    (a jackknife is what a reversing artic does unsteered: chassis.ts hitchTrailer), and it is no hull in his way) */
 const load=o.load!=null?o.load:v.trailer&&v.trailer.hitchedTo===v?v.trailer.id:null,hl=()=>load==null?this.hulls():this.hulls().filter((h     )=>h.id!==load);
 if(load!=null){v._cvRock=null;v._cvBack=null;}
 const d=this.driverSees(v,dt),u=d.u,out={state:'driving',u,hit:null};
 v.speedNow=Math.abs(u);v.speedSigned=u;
 /* ((fix round) on another's cable (field-repair.js: the side's recovery pulling him out of a bog or a ditch): in neutral,
    his feet off the pedals and the handbrake off, the wheel let be, and the cable draws him, as for a battle vehicle) */
 if(v.towedBy!=null){towedControls(v);out.state='towed';return out;}
 denseRoute(v,path);
 /* waypoints reached or passed (vehicle-drive.js), and the last one once drawn level with it at a crawl */
 while(path.length){
  const p=path[0],dd=Math.hypot(p.x-v.x,p.y-v.y);
  if(dd<.7){path.shift();continue;}
  if(path.length>1&&dd<2.2){const q=path[1];if((v.x-p.x)*(q.x-p.x)+(v.y-p.y)*(q.y-p.y)>0){path.shift();continue;}}
  /* off his route (a turn round on full lock leaves him a turning circle's width beside it): he rejoins it where it is
     nearest, not where he left it */
  if(path.length>1&&dd>3&&Math.hypot(path[1].x-v.x,path[1].y-v.y)<dd){path.shift();continue;}
  if(path.length===1&&dd<1.8&&Math.abs(u)<.6){const a=v.angle||0,f=(p.x-v.x)*DMr.cos(a)+(p.y-v.y)*DMr.sin(a);if((v.reversing?-f:f)<.25){path.shift();continue;}}
  break;
 }
 /* bogged and given up for now: it waits (for a tow, or for the while to pass before it tries again) */
 if(v.mired){if(this.time<v.mired.until){this.driverPedals(v,{speed:0,stop:true},dt);out.state='bogged';return out;}v.mired=null;}
 /* rocking it out: straight back along its own ruts a few seconds, then on again */
 const Rk=v._cvRock;
 if(Rk&&this.time<Rk.until&&!o.stop){this.driverPedals(v,{speed:-1.2,kappa:0},dt);v.reversing=true;out.state='rocking';return out;}
 if(Rk&&this.time>=Rk.until&&Math.hypot(v.x-Rk.x,v.y-Rk.y)>8)v._cvRock=null;
 /* backing off what held him: straight back a length (or until something is behind him), and then on by another line */
 const Bk=v._cvBack;
 if(Bk){
  /* (Bk.dir -1: backing; +1: he was backing into it, and pulls forward off it) */
  const c=DMr.cos(v.angle||0)*Bk.dir,s=DMr.sin(v.angle||0)*Bk.dir,tail=(v.w||4)/2+1;
  if(this.time<Bk.until&&Math.hypot(v.x-Bk.x,v.y-Bk.y)<Bk.len&&!o.stop&&!this.blocked(v.x+c*tail,v.y+s*tail,(v.navRadius||1.6)*.9,true)&&!(S.hullAhead&&S.hullAhead(this,v,[{x:v.x+c*4,y:v.y+s*4}],Bk.dir<0,3,this.hulls(),u))){
   this.driverPedals(v,{speed:1.4*Bk.dir,kappa:0},dt);v.reversing=Bk.dir<0;out.state='backing';v._cvPush=0;return out;
  }
  v._cvBack=null;v.reversing=false;
 }
 if(o.stop||!path.length){
  /* (wave 3) stopping where he is, still rolling, with a hull ahead of him (the way he is rolling) inside the room he
     needs at the rate he is slowing: he brakes as hard as he has (urgent). His ordinary stop is what he dares of the grip
     (on the escort's packed snow, 0.67 m/s^2), and an automatic's creep in gear takes much of that: a lorry halted at 1.6
     m/s rolled on at 0.6-0.8 m/s for 8 s and into the wreck ahead (movers-3/esc-dv.cjs, escort 14; requests/core.md).
     After the first moments of a stop he goes by what he feels (the driver's felt deceleration), before them by what he
     planned. */
  let urgent=!!o.urgent;
  v._cvStopT=Math.abs(u)>.3?(v._cvStopT||0)+dt:0;
  if(!urgent&&Math.abs(u)>.3&&S.hullAhead){
   const sg=u<0?-1:1,ab=this.driverBrakeA?this.driverBrakeA(v):3,got=v._cvStopT>.6?Math.min(ab,Math.max(.15,-sg*(d.aF||0))):ab;
   const lag=Math.abs(u)*(d.react+.5*(D.carOf(b).tb||.15)),far=Math.min(30,u*u/(2*got)+lag+2.5),a=v.angle||0;
   const hit=S.hullAhead(this,v,[{x:v.x+DMr.cos(a)*sg*(far+1),y:v.y+DMr.sin(a)*sg*(far+1)}],sg<0,far,hl(),u);
   if(hit&&u*u/(2*Math.max(.3,hit.at-1-lag))>.9*got)urgent=true;
  }
  /* ((fix round) with nowhere left to go (his route done: at his drop to unload, halted behind the column's head), he
     parks: the foot brake to a stand and then the handbrake (driver.ts driverPark, after 1.5 s stood). Before, he stood
     on the foot brake in drive for as long as he stood, and a lorry whose driver was hit there crept off on its
     converter, 89 m in 70 s, still 'unloading' (review-movers-3 F5). A stop with a way still ahead is a foot on the
     brake, ready to go.) */
  this.driverPedals(v,{speed:0,stop:true,urgent,park:!path.length},dt);
  v._cvPush=0;v._cvTurn=null;
  out.state=path.length?'held':Math.abs(u)<.3?'arrived':'stopping';
  if(!path.length)v.reversing=false;
  return out;
 }
 v._cvStopT=0;
 const car=D.carOf(b),plan=v.navRadius||1.6,heading=v.angle||0,top=Math.max(0,o.top||0);
 let remaining=routeLen(v,path,DR.reverseWithin*2);
 /* a long route that begins where he stood, now behind him as he turns round: he does not go back for the spot he
    started from (it held a lorry turning circles round its own first waypoint) */
 if(!o.reverse&&!b.tracks&&remaining>=DR.reverseWithin){
  const Rm=1/car.kmax,c=DMr.cos(heading),s=DMr.sin(heading);
  while(path.length>1){const p=path[0],dx=p.x-v.x,dy=p.y-v.y;if(dx*c+dy*s<0&&Math.hypot(dx,dy)<Rm)path.shift();else break;}
  remaining=routeLen(v,path,DR.reverseWithin*2);
 }
 /* the way he is going: the furthest waypoint within the old look-ahead whose chord is clear (vehicle-drive.js) */
 let aim=path[0];
 for(let i=1;i<path.length&&i<5;i++){const p=path[i];if(Math.hypot(p.x-v.x,p.y-v.y)>DR.lookahead)break;if(!this.chordClear(v,p,plan))break;aim=p;}
 const bearing=DMr.atan2(aim.y-v.y,aim.x-v.x),off=wrapA(bearing-heading);
 let reverse=!!o.reverse;
 if(!reverse&&load==null&&remaining<DR.reverseWithin&&(Math.abs(off)>2.25||v.reversing&&Math.abs(wrapA(bearing+Math.PI-heading))<.9))reverse=true;
 v.reversing=reverse;
 const hulls=hl();
 /* turning round: the way well off his nose and too far back to reverse to */
 if(!reverse&&!b.tracks&&load==null){
  const Rm=1/car.kmax,q=routeAt(v,path,Rm),c=DMr.cos(heading),s=DMr.sin(heading);
  const lx=(q.x-v.x)*c+(q.y-v.y)*s-car.xr,ly=-(q.x-v.x)*s+(q.y-v.y)*c,side=ly>=0?1:-1;
  const inside=Math.hypot(lx,ly-side*Rm)/Rm;
  /* ((wave 3) how far off his nose the way is, for turning round: read at that point a turning radius along it, not at
     the nearest point of it; a few metres beside a route and along it, the nearest point is abeam, and he took that for
     the way behind him and turned round again) */
  const offT=wrapA(DMr.atan2(q.y-v.y,q.x-v.x)-heading);
  /* the last few metres of his route, its end beside him inside his turning circle: he is there, near enough for a
     vehicle (a length of one away at most, as vehicle-drive.js), rather than going round and round for it on full lock
     (a lorry circled the last point of its drop for three minutes) */
  const endP=path[path.length-1],endD=Math.hypot(endP.x-v.x,endP.y-v.y);
  if(inside<.85&&remaining<Rm&&endD<Math.max(4,(v.w||4)*.8)&&Math.abs(u)<1.5&&!o.exact){
   path.length=0;v._cvTurn=null;this.driverPedals(v,{speed:0,stop:true},dt);out.state=Math.abs(u)<.3?'arrived':'stopping';return out;
  }
  let T=v._cvTurn;
  if(T&&(this.time>T.until||(T.inside?inside>1.05&&Math.abs(offT)<1.6:T.half?Math.abs(wrapA(T.goal-heading))<.25:Math.abs(offT)<1.1))){if(this.time>T.until)v._cvTurnNo=this.time+5;T=v._cvTurn=null;}
  /* (wave 3) the way behind him (more than 130 degrees off his nose): he turns in the road, backing on the lock that
     swings his nose toward it until he has come half way round, then forward on the other: two arcs of his full-lock
     circle, turning the same way, that end two radii back along the line he stood on and facing along it, which is where
     the way is (the legs are judged by his heading against the way's own direction there, `goal`: half way round, and
     within 0.25 rad of it), so that he does not come out of the turn a few metres beside it and on full lock; the two
     arcs are half his circle's round, pi R, at a crawl (1.2 m/s, EST), and he is given that besides the turn's own
     while. Forward on full lock first, as before, he came round a whole circle's width beside his route (a recovery
     vehicle 10 m off its way out, and 21 s from setting off before it was back on it: movers-3/extw.cjs). */
  /* (the open road: o.lane, a car in its lane) never turned round in the road, nor backed and filled */
  if(o.lane)T=v._cvTurn=null;
  else if(!T&&Math.abs(offT)>1.6){
   const behind=Math.abs(offT)>CONVOY_DRIVE.behind;
   if(!behind)T=v._cvTurn={until:this.time+CONVOY_DRIVE.turnFor,side,back:inside<.85};
   else{const q2=routeAt(v,path,Rm+2),far=Math.hypot(q2.x-q.x,q2.y-q.y)>.5,goal=far?DMr.atan2(q2.y-q.y,q2.x-q.x):DMr.atan2(q.y-v.y,q.x-v.x),turn=wrapA(goal-heading);
    T=v._cvTurn={until:this.time+CONVOY_DRIVE.turnFor+Math.PI*Rm/1.2,side:turn>=0?1:-1,back:true,goal,half:Math.abs(turn)/2};}
  }
  /* the way on, a turning circle along, inside his full-lock circle: it cannot be made going forward, so he backs on the
     opposite lock first (a three-point turn, as vehicle-drive.js) */
  else if(!T&&!o.lane&&inside<.85&&Math.abs(offT)<1.5&&Math.abs(u)<1.5&&!(v._cvTurnNo>this.time))T=v._cvTurn={until:this.time+CONVOY_DRIVE.turnFor,side,back:true,inside:true};
  if(T){
   if(T.back&&(T.half?Math.abs(wrapA(T.goal-heading))<T.half:inside>1.05))T.back=false;
   const tail=(v.w||4)/2+1,wallBehind=this.blocked(v.x-c*tail,v.y-s*tail,plan*.9,true);
   const hullBehind=S.hullAhead?S.hullAhead(this,v,[{x:v.x-c*4,y:v.y-s*4}],true,3,hulls,u):null;
   out.state='turning';
   if(T.back&&!wallBehind&&!hullBehind){this.driverPedals(v,{speed:-1.4,kappa:-T.side*car.kmax},dt);v.reversing=true;}
   else{T.back=false;this.driverPedals(v,{speed:Math.min(top,CONVOY_DRIVE.crawl),kappa:T.side*car.kmax},dt);}
   return pushed(this,v,b,out,dt,1);
  }
 }else v._cvTurn=null;
 /* (the ground along the way, its hollows, humps and walls, is read in driverRoute for every driver: driver.ts
    groundAhead, which took this file's old roughCap for its figures) */
 /* (wave 3) taking a run at a wall he backed off from (pushed(), below): as fast as the run wants, past his convoy pace if
    need be, while the wall is in front of him (a lorry kept to the 4 m/s of its column could never carry a ditch that
    wants 5) */
 const Rn=v._run,dw=v._dv&&v._dv.wall,topR=Rn&&this.time<Rn.until&&dw&&this.time-dw.at<2?Math.max(top,dw.v*(1+.25*Rn.n)):top;
 const R=this.driverRoute(v,path,{top:topR,reverse,plan,clear:(a     ,p     )=>this.chordClear(a,p,plan),lane:!!o.lane},dt);
 const go     ={speed:R.speed,kappa:R.kappa,acc:R.acc};
 /* as vehicle-drive.js: slower with the way off the nose */
 const err=wrapA((reverse?Math.PI:0)+DMr.atan2(R.aim.y-v.y,R.aim.x-v.x)-heading);
 const slow=Math.max(.3,Math.min(1,DMr.cos(Math.abs(err))*1.15));
 if(slow<1)go.speed*=slow;
 /* another hull along the way, as far as he needs to stop; one of his own side's lorries ahead kept its interval off */
 const keepOwn=o.follow!=null?o.follow:CONVOY_DRIVE.follow*Math.abs(u);
 /* ((wave 3) as far as he needs to stop, while he reacts and while his brakes come on, half their time to bite, R.tb
    (driver.ts: air brakes on the heavy lorries half a second), as vehicle-drive.js; no longer capped at 20 m, which a
    lorry at 9 m/s needs most of to stop and its follower more: review-movers saw the column concertina) */
 const ab=R.ab,lag=Math.abs(u)*(d.react+.5*(R.tb||.15)),far=Math.min(90,u*u/(2*ab)+lag+2.5+keepOwn);
 /* (the open road: o.own, a car in traffic) his following is the traffic's own law, which reads every hull on his
    carriageway lane by lane; this check, which sweeps his route for any hull its poses might touch, read the cars in the
    lanes beside him and held him to half his speed in light traffic */
 const hit=!o.own&&S.hullAhead?S.hullAhead(this,v,path,reverse,far,hulls,u):null;
 if(hit){
  const keep=hit.o.transport&&hit.o.team===v.team?keepOwn:0;
  /* (the open road: o.lead, a car in traffic) one moving ahead of him along his way has its own stopping room: he need not
     be able to stop short of where it is now, only of where it would stop braking as hard as he can (a driver at 120 km/h
     50 m behind another at 120 was held to 58 as if it stood) */
  const lo=o.lead?hit.o._ch:null,vl=lo?(lo.vx*DMr.cos(v.angle||0)+lo.vy*DMr.sin(v.angle||0))*(reverse?-1:1):0;
  const room=Math.max(0,hit.at-1.5-keep-lag+(vl>0?vl*vl/(2*ab):0)),cap=Math.sqrt(2*ab*room);
  if(cap<Math.abs(go.speed)){go.speed=(reverse?-1:1)*cap;go.acc=-Math.min(ab*2,u*u/(2*Math.max(.5,room)));if(cap<Math.abs(u)*.7)go.urgent=true;}
  if(cap<.35&&Math.abs(u)<.5){
   this.driverPedals(v,{speed:0,stop:true},dt);out.state='held';out.hit=hit.o;v._cvPush=0;
   /* held a while by one standing still: he edges a length straight along his own axis, if that is clear, and goes on
      from there. The route's first metre off his axis turns the hull he imagines on it into the other (a lorry backing
      out to its entry, a tank 0.8 m clear of its side, was held two minutes by a route whose first point lay 25 degrees
      off its axis: the pose a metre on swung its corner into the tank) */
   const ob=hit.o._ch,still=!ob||ob.vx*ob.vx+ob.vy*ob.vy<.04;
   v._cvHeldT=still?(v._cvHeldT||0)+dt:0;
   if(!o.lane&&v._cvHeldT>CONVOY_DRIVE.edge){v._cvHeldT=0;v._cvBack={until:this.time+4,x:v.x,y:v.y,len:Math.max(2,(v.w||4)*.5),dir:reverse?-1:1};}
   return out;
  }
 }
 v._cvHeldT=0;
 this.driverPedals(v,go,dt);
 return pushed(this,v,b,out,dt,Math.abs(go.speed),load);
};
/* Pushing and not getting anywhere. On soft ground (sunk in, or the soil's own resistance a tenth of the weight or more:
   vehicle-drive.js's test) he is bogged and does what a driver does: backs out along his own ruts and tries again, three
   times, then waits for a tow (v.mired, which field-repair.js answers), and tries again after a while. Held by something
   else (a hump or a lip his wheels cannot climb, a wheel hanging off a road's edge, the hollow's far side) he backs off a
   length, remembers where it held him (`_cvBad`, kept a few minutes) so that the mover's next way goes round it
   (sim.chassisWayRound), and the mover is told ('stuck'), to plan again; held there three times over, he calls it stuck
   fast and waits (v.mired), as for a bog. Before, a lorry with one wheel off a road's edge was told 'stuck' nineteen
   times in a minute, given the same line ten times, and never moved (review-movers states.cjs). */
const BAD={keep:180,ahead:0,size:2,times:3,near:8};
CONVOY_DRIVE.bad=BAD;
function pushed(sim     ,v     ,b     ,out     ,dt     ,want     ,load      ){
 /* (wanting to go, and not braking: his foot may be off it, eased for the wheels spinning) */
 const C=v.ctl;
 if(C&&want>.5&&!(C.brake>.1)&&Math.abs(out.u)<.25)v._cvPush=(v._cvPush||0)+dt;else if(Math.abs(out.u)>.6)v._cvPush=0;
 if(!(v._cvPush>CONVOY_DRIVE.stuck))return out;
 v._cvPush=0;v._cvTurn=null;out.state='stuck';
 /* (with a load on his cable he does not back off or rock it out: he says he is stuck, and the tow decides) */
 if(load!=null)return out;
 let sink=0,soil=0,n=0,spin=0;
 for(const W of b.wheels){if(!W.on||!W.g)continue;sink+=W.g.sink||0;soil+=W.g.rr||0;n++;spin=Math.max(spin,Math.abs(W.w*W.r-out.u));}
 sink=n?sink/n:0;soil=n?soil/n:0;
 /* ((the hill round) stalled on a grade he is climbing, with no wall or lip read ahead of him (driver.ts v._dv.wall, the
    ditch's case below): it is the grade that holds him, and rocking it out or backing off a length is going back down
    the hill, with no ruts to rock out of and nothing to go round. He holds it on the brakes where it is and waits
    (field-repair.js answers v.mired with a tow, as for a bog), then tries again. Before, a full bowser on the pass's
    packed snow was rocked and backed down it again and again, gave back 25 m and slid off the road's edge
    (design-work/haul/stuckprobe.cjs). It cannot climb there: held at any one throttle it makes 11.5 m at best and stands
    at 9.4 per cent, its wheels at slip 16-20 above 0.6 of the pedal (the grade and the snow's rolling ask about 0.18 of
    the driven axles' grip, 0.24 at its best, two open differentials and no chains). Held by something hard on the flat,
    he still backs off and goes round.) */
 /* (the grade is the ground's under him: the rise under his rear half and under his front half and a metre past his nose,
    the lesser of the two, the way he is going. His own pitch rises as well when his front wheels are up against a lip,
    which no holding on the brakes climbs: Lie of the land 7.61, a patrol car turning at a junction's corner put its front
    wheels to a 0.46 m face, pitched 3 degrees, was told it was the grade, and held there and tried again to the end) */
 const sgn=v.reversing?-1:1,ha=v.angle||0,hl=(v.w||4.5)/2,cx=DMr.cos(ha)*sgn,cy=DMr.sin(ha)*sgn;
 const climb=sim.heightAt?Math.min((sim.heightAt(v.x,v.y)-sim.heightAt(v.x-cx*hl,v.y-cy*hl))/hl,(sim.heightAt(v.x+cx*(hl+1),v.y+cy*(hl+1))-sim.heightAt(v.x,v.y))/(hl+1)):sgn*DMr.sin(v.pitch||0);
 const wallNow=v._dv&&v._dv.wall&&sim.time-v._dv.wall.at<1;
 if(climb>.03&&!wallNow){
  const where=sim.groundKindAt?sim.groundKindAt(v.x,v.y):'ground';
  v.mired={since:sim.time,until:sim.time+20,ground:where};out.state='bogged';
  v.intent='Wheels spinning on the '+where+' up the grade: holding it, then trying again';
  sim.log&&sim.log('VEHICLE',(v.transport?'A lorry':'A vehicle')+' cannot climb the '+where+' and is holding on the grade.');
  return out;
 }
 /* (and the drive spinning, unless the soil itself holds it: a lorry sunk in snow that is not spinning is held by
    something else, which the mover goes round) */
 if((sink>.04||soil>.08)&&(spin>.8||soil>.08)){
  const Rk=v._cvRock||(v._cvRock={n:0,x:v.x,y:v.y,until:0});
  Rk.n++;
  const where=sim.groundKindAt?sim.groundKindAt(v.x,v.y):'soft ground';
  if(Rk.n>3){
   v.mired={since:sim.time,until:sim.time+30,ground:where};Rk.n=0;Rk.until=0;out.state='bogged';
   v.intent='Bogged in the '+where+': waiting for a tow';
   sim.log&&sim.log('VEHICLE',(v.transport?'A lorry':'A vehicle')+' is bogged in the '+where+'.');
  }else{Rk.until=sim.time+3;out.state='rocking';v.intent='Bogged in the '+where+': rocking it out';}
  return out;
 }
 const sg=v.reversing?-1:1,a=v.angle||0,ca=DMr.cos(a),sa=DMr.sin(a),reach=(v.w||4)/2+BAD.ahead;
 /* (wave 3) held at a wall he could not carry across (driver.ts read one under his nose this last second, v._dv.wall:
    the far side of a ditch deeper than his clearance, a bank): he backs off straight for a run at it, far enough to come
    back at the speed it wants and a quarter again each time (driver.ts reads v._run for that), three times; then he waits
    for a tow, as a bogged one does (field-repair.js answers v.mired). vehicle-drive.js's rule for the battle's vehicles
    (core-3's K6), for the lorries; not going round it, which was this file's answer before: a ditch across a field runs
    on, and a way round it is a way across it somewhere else. */
 const dw=v._dv&&v._dv.wall;
 if(dw&&sim.time-dw.at<1&&dw.s0<(v.w||4)/2+4){
  const Rn=v._run&&sim.time-v._run.at<90?v._run:(v._run={n:0,at:sim.time,until:0});
  if(Rn.n<3){
   Rn.n++;Rn.at=sim.time;Rn.until=sim.time+40;
   /* (the run: to the speed it wants at a quarter of a g, EST, and two metres, as vehicle-drive.js) */
   const want=dw.v*(1+.25*Rn.n),runL=clamp(want*want/(2*.25*9.81)+2,4,16);
   v._cvBack={until:sim.time+runL/1.2+3,x:v.x,y:v.y,len:runL,dir:-sg};
   v.intent='Backing off for a run at the ditch';out.state='backing';
   return out;
  }
  Rn.n=0;
  v.mired={since:sim.time,until:sim.time+30,ground:'ditch'};out.state='bogged';
  v.intent='Stuck in the ditch: waiting for a tow';
  sim.log&&sim.log('VEHICLE',(v.transport?'A lorry':'A vehicle')+' is stuck in a ditch.');
  return out;
 }
 /* held by something hard: the place it held him, at his bumper the way he was going (where his wheels met it; a
    circle of his breadth and the planner's clearance round it, which his own middle is just outside) */
 const spot={x:v.x+ca*reach*sg,y:v.y+sa*reach*sg,w:BAD.size,d:Math.max(BAD.size,(v.d||2.5)),until:sim.time+BAD.keep};
 const bad=v._cvBad||(v._cvBad=[]);
 for(let i=bad.length-1;i>=0;i--)if(bad[i].until<sim.time)bad.splice(i,1);
 bad.push(spot);if(bad.length>8)bad.shift();
 const St=v._cvStk&&Math.hypot(v.x-v._cvStk.x,v.y-v._cvStk.y)<BAD.near?v._cvStk:(v._cvStk={n:0,x:v.x,y:v.y});
 St.n++;
 if(St.n>BAD.times){
  St.n=0;
  v.mired={since:sim.time,until:sim.time+30,ground:'stuck'};out.state='bogged';
  v.intent='Stuck fast: waiting for a tow';
  sim.log&&sim.log('VEHICLE',(v.transport?'A lorry':'A vehicle')+' is stuck fast.');
  return out;
 }
 v._cvBack={until:sim.time+4,x:v.x,y:v.y,len:Math.max(3,(v.w||4)*.8),dir:-sg};
 return out;
}
/* A way to `to` round the hulls in his way (vehicle-drive.js pathAroundHulls) and round the places that have held him. */
P.chassisWayRound=function(v     ,to     ){
 const now=this.time,bad=(v._cvBad||[]).filter((p     )=>p.until>=now);
 this._navAvoid=this.hulls().filter((o     )=>o!==v&&Math.hypot(o.x-v.x,o.y-v.y)<90).concat(bad);
 try{return this.pathTo(v,to,true);}finally{this._navAvoid=null;}
};
/* A route given by its corners only (mode-trades.js and mode-river.js send their lorries along points hundreds of
   metres apart) is read by its driver as the battle's routes are, a point every metre or two: his pursuit and his reading
   of the bends work on the route's points (driver.ts), and to three points 160 m and 620 m apart a right-angled corner
   is no bend at all (the QRF lorry came to its first corner at 6.9 m/s and ran on across the fields). Done once for a
   route, in place; the battle's own routes (a point a metre) are left as they are. */
const STEP_DENSE=2;
function denseRoute(v     ,path     ){
 if(path._dense||!path.length)return;
 path._dense=true;
 let px=v.x,py=v.y,need=false;
 for(const p of path){if(Math.hypot(p.x-px,p.y-py)>STEP_DENSE*1.5){need=true;break;}px=p.x;py=p.y;}
 if(!need)return;
 const out=[];px=v.x;py=v.y;
 for(const p of path){
  const l=Math.hypot(p.x-px,p.y-py),k=Math.ceil(l/STEP_DENSE);
  for(let i=1;i<k;i++)out.push({x:px+(p.x-px)*i/k,y:py+(p.y-py)*i/k});
  out.push(p);px=p.x;py=p.y;
 }
 path.length=0;for(const p of out)path.push(p);
}
/* Parked: the foot brake to a stand, the handbrake, and once it has stood a moment the engine off and nobody at the
   controls (no v.ctl: chassis.ts holds it on its handbrake, and the body can sleep). */
function towedControls(v     ){const C=v.ctl||(v.ctl={});C.throttle=0;C.brake=0;C.steer=0;C.dir=0;C.handbrake=false;C.wake=true;}
P.chassisPark=function(v     ,dt     ){
 const b=this.chassisBody(v);
 if(b&&v.towedBy!=null){towedControls(v);return;}
 if(!b||!v.ctl)return;
 if(Math.hypot(b.vx,b.vy)<.1){v._parkT=(v._parkT||0)+dt;if(v._parkT>2){v.ctl=null;v._parkT=0;return;}}else v._parkT=0;
 this.driverPark(v,dt);
};
/* Somebody on his feet in the way: the clear distance (m, from the bumper) to the nearest man ahead of it as it points
   (behind, backing), across its breadth and 0.4 m (the old rule's box), as far as it needs to stop at 3 m/s^2 after
   0.8 s (EST) and a few metres; Infinity when there is nobody. Within a metre and a half he stops for him (the old rule:
   the man is where it would be next); further off he comes on no faster than he could stop short of him, so a lorry
   follows men walking up a track at their pace. */
P.inFrontOf=function(t     ){
 const a=t.angle||0,ca=DMr.cos(a),sa=DMr.sin(a),u=t.speedSigned||0,sg=t.reversing?-1:1,w=t.w||5,dd=t.d||2.4;
 const look=u*u/6+Math.abs(u)*.8+4,R=w/2+look+dd;
 let near=Infinity;
 for(const m of this.units){
  if(!m.alive||m.mounted||Math.abs(m.x-t.x)>R||Math.abs(m.y-t.y)>R)continue;
  const dx=m.x-t.x,dy=m.y-t.y,al=(dx*ca+dy*sa)*sg-w/2;
  if(al>-.4&&al<look+.4&&Math.abs(-dx*sa+dy*ca)<dd/2+.4&&al<near)near=al;
 }
 return near;
};
const MAN_CLEAR=1.5;
/* the pace he may come on at with a man that far ahead of his bumper (m/s; Infinity, nobody) */
function manPace(clear     ){return clear===Infinity?Infinity:Math.sqrt(2*3*Math.max(0,clear-MAN_CLEAR));}
/* A lorry of the convoys on its wheels: the old rule's decisions (somebody in the road ahead of it: stop, ask its own
   men to clear the lane, go round after a while; a wall: plan again), carried out by its driver. Its pace is the old
   step's, 4.2 m/s or its own, with what trucks.js says the truck can still do (that file scaled the old step by it).
   Returns false when its route is done and it stands, for the delivery's own rules below. */
/* (soak fix) A low-loader backing in to its drop (deliveryLocation): along the straight leg from where it came on, at a
   walk (`speed`, EST: a heavy vehicle is backed at a walk, a man at its tail to guide it), steered by pure pursuit from
   its rear axle (the axle that leads when backing; the same law as driver.ts, kappa = 2 l_y / l^2, which holds going
   backwards as forwards) for a point on the leg `look` metres behind that axle (EST: a driver backing a long vehicle
   steers for well back along his line, in his mirrors), and brought to a stand on its mark at `decel` (EST). The
   driver's own route steering backs at a crawl's look-ahead, 2-3 m, with the stray in his line: at the first try it put
   the wheel on full lock with the lorry square on the leg, and the lorry stood at its drop 17 degrees askew, its ramps
   swung into a house (lltrace.cjs econu 5). Somebody behind it, or another hull on the leg: it slows to stop short and
   stops (the man look and the hull look backing, as for any lorry), and its own side's men there are asked to clear
   it; no nearer for RAMP.wait seconds, it gives up and goes back with its load. Returns null once on its mark (the
   ordinary rules park it), else whether it is still under way. */
const BACKIN={speed:1.2,look:6,decel:.5};
S.convoyBackInModel=BACKIN;
function backInOnChassis(sim     ,t     ,dt     ){
 const b=sim.chassisBody(t),D=globalThis.CinderDriver,e=t.entry,p=t.drop;
 const lx0=p.x-e.x,ly0=p.y-e.y,len=Math.hypot(lx0,ly0)||1,ux=lx0/len,uy=ly0/len;
 const along=(t.x-e.x)*ux+(t.y-e.y)*uy,left=len-along;
 if(left<.25){t.path.length=0;t.reversing=false;t._biBest=null;return null;}
 if(t._biBest==null||along>t._biBest+.5){t._biBest=along;t._biAt=sim.time;}
 if(sim.time-t._biAt>RAMP.wait){t._biBest=null;goBackLoaded(sim,t,'could not back in to its drop to set the WHAT down');return true;}
 const d=sim.driverSees(t,dt),u=d.u,car=D.carOf(b);t.speedNow=Math.abs(u);t.speedSigned=u;t.reversing=true;
 /* the wheel: for a point on the leg, `look` behind the rear axle */
 const ca=DMr.cos(d.aP),sa=DMr.sin(d.aP),rx=d.xP+ca*(car.xr||0),ry=d.yP+sa*(car.xr||0);
 const ar=(rx-e.x)*ux+(ry-e.y)*uy+BACKIN.look,ax=e.x+ux*ar,ay=e.y+uy*ar;
 const lx=(ax-rx)*ca+(ay-ry)*sa,ly=-(ax-rx)*sa+(ay-ry)*ca;
 const kappa=clamp(2*ly/Math.max(1,lx*lx+ly*ly),-car.kmax,car.kmax);
 /* the pace: a walk, down to a stand on the mark; short of a man or a hull behind it */
 let sp=Math.min(BACKIN.speed,Math.sqrt(2*BACKIN.decel*Math.max(0,left-.1)));
 const clear=sim.inFrontOf(t);
 if(clear<MAN_CLEAR){
  sp=0;
  if(sim.time>(t.yieldAt||0)){t.yieldAt=sim.time+3;for(const m of sim.units)if(m.alive&&m.team===t.team&&!m.manual&&!m.path.length&&dist(m,t)<12&&!m.buildSite&&!m.facilityWork&&m.treating==null&&m.dragging==null){const goal={x:m.x,y:clamp(t.y+(m.y>=t.y?5:-5),3,sim.map.h-3)};m.commitUntil=0;sim.assignTactical(m,goal,'Clearing the way for the low-loader');}}
 }else sp=Math.min(sp,manPace(clear));
 const ab=sim.driverBrakeA?sim.driverBrakeA(t):1.5,hit=S.hullAhead?S.hullAhead(sim,t,[{x:p.x+ux,y:p.y+uy}],true,Math.max(1,left+.5),sim.hulls(),u):null;
 if(hit)sp=Math.min(sp,Math.sqrt(2*ab*Math.max(0,hit.at-1.5)));
 if(sp<.15){sim.driverPedals(t,{speed:0,stop:true},dt);return true;}
 sim.driverPedals(t,{speed:-sp,kappa},dt);
 return true;
}
function convoyOnChassis(sim     ,t     ,dt     ){
 /* (wave 3) its driver hit: nobody at the wheel, it does as it was left until somebody takes it (crew.js nobodyDriving,
    the battle's record of a vehicle nobody drives). (fix round) Stood at the end of its route, its men still get out of
    the back: the delivery's rules below go on; rolling, or on its way, nothing here drives it. */
 if(sim.nobodyDriving&&sim.nobodyDriving(t,dt))return t.path.length>0||Math.abs(t.speedSigned||0)>.3;
 const k=sim.truckSpeed?sim.truckSpeed(t)/4.2:1,top=(t.speed||4.2)*k;
 if(t.backIn&&t.state==='ARRIVING'&&t.path.length&&t.entry&&t.drop){const r=backInOnChassis(sim,t,dt);if(r!==null)return r;}
 if(!t.path.length){const r=sim.chassisDrive(t,t.path,{},dt);return r.state!=='arrived';}
 const u=t.speedSigned||0,clear=sim.inFrontOf(t),occupied=clear<MAN_CLEAR;
 if(occupied){t.blockedSince??=sim.time;
  if(sim.time-t.blockedSince>CONVOY_DRIVE.around&&sim.time>(t.aroundAt||0)){t.aroundAt=sim.time+4;const goal=t.state==='DEPARTING'?t.entry:t.drop;
   sim._navAvoid=sim.units.filter((m     )=>m.alive&&dist(m,t)<30).map((m     )=>({x:m.x,y:m.y,w:1.3,d:1.3}));
   try{const around=goal?sim.pathTo(t,goal,true):[];if(around.length){t.path=around;t.blockedSince=null;}}finally{sim._navAvoid=null;}}
  if(sim.time>(t.yieldAt||0)){t.yieldAt=sim.time+3;for(const m of sim.units)if(m.alive&&m.team===t.team&&!m.manual&&!m.path.length&&dist(m,t)<7&&!m.buildSite&&!m.facilityWork&&m.treating==null&&m.dragging==null){const goal={x:m.x,y:clamp(t.y+(m.y>=t.y?4:-4),3,sim.map.h-3)};m.commitUntil=0;sim.assignTactical(m,goal,'Clearing the convoy lane');}}
 }else t.blockedSince=null;
 const r=sim.chassisDrive(t,t.path,{top:Math.min(top,manPace(clear)),stop:occupied,urgent:occupied&&Math.abs(u)>1},dt);
 /* held by a hull a while, or pushing against something: a way round, as the old rule planned again */
 if(r.state==='held'&&!occupied){t.heldSince??=sim.time;}else t.heldSince=null;
 if((r.state==='stuck'||t.heldSince!=null&&sim.time-t.heldSince>CONVOY_DRIVE.around)&&sim.time>(t.repathAt||0)){
  t.repathAt=sim.time+CONVOY_DRIVE.repath;const goal=t.state==='DEPARTING'?t.entry:t.drop;
  if(goal){const way=sim.chassisWayRound(t,goal);if(way.length)t.path=way;}
  t.heldSince=null;
 }
 return true;
}
P.updateConvoys=function(dt     ){
 for(const t of this.transports){
  /* The special-operations recovery vehicle is driven by extraction.js, the whole way in and out.
     Moved here as well, it was driven twice on the way in and then parked "unloading" for good. */
  if(t.extraction)continue;
  /* (a landing craft's end is the landing's own: trucks.ts says what came of marking it here) */
  if(t.hp<=0){if(!t.landingCraft&&t.state!=='DESTROYED'){t.state='DESTROYED';t.path=[];t.roles=[];t.cargoVehicle=null;t.cargoKey=null;this.log('CONVOY LOST','Transport '+t.id+' and its undelivered cargo lost');}continue;}
  if(t.state==='WAITING ROUTE'&&this.time>=(t.retryAt||0)){t.retryAt=this.time+5;const l=this.deliveryLocation(t.team,t.key);if(l){Object.assign(t,{x:l.entry.x,y:l.entry.y,entry:l.entry,drop:l.drop,path:l.route,state:'ARRIVING'});if(l.angle!=null)t.angle=l.angle;}continue;}
  /* (the chassis 7.26) on its wheels, driven by its driver: the old rule's decisions, carried out through the pedals */
  if(this.chassisBody(t)){
   /* (gone at its entry near enough, as its driver judges, or once off the field: it is not driven on beyond it) */
   if(t.state==='DEPARTING'&&t.entry&&(dist(t,t.entry)<Math.max(2,(t.w||5)*.8)||t.x<0||t.y<0||t.x>this.map.w||t.y>this.map.h)){t.departed=true;if(t.goneBack&&t.cargoVehicle)comeAgain(this,t);continue;}
   if(convoyOnChassis(this,t,dt))continue;
  }
  else if(t.path.length){const next=t.path[0],d=dist(t,next);if(d<.2){t.path.shift();continue;}t.angle=CinderDMath.atan2(next.y-t.y,next.x-t.x);const travel=Math.min(d,dt*(t.speed||4.2)),nx=t.x+(next.x-t.x)/d*travel,ny=t.y+(next.y-t.y)/d*travel;
   /* In the way means in front of the lorry as it is pointing. The box it was tested with did not
      turn with it, so a lorry driving on a diagonal was "blocked" by a man three metres off its
      side, and one already beside the lorry stopped every step it took, including the ones away
      from him: a guard at the cage held the prisoners' lorry there for good. */
   const ca=CinderDMath.cos(t.angle||0),sa=CinderDMath.sin(t.angle||0);
   const inBox=(u     ,x     ,y     )=>{const dx=u.x-x,dy=u.y-y;return Math.abs(dx*ca+dy*sa)<t.w/2+.4&&Math.abs(-dx*sa+dy*ca)<t.d/2+.4;};
   const occupied=this.units.some((u     )=>u.alive&&inBox(u,nx,ny)&&(!inBox(u,t.x,t.y)||Math.hypot(u.x-nx,u.y-ny)<Math.hypot(u.x-t.x,u.y-t.y)));
   /* Only men of its own side who are free to move are asked to clear the lane, so a prisoner, his
      guard, a man at work or a casualty on the route held a lorry where it stood for the rest of the
      battle. After a few seconds the driver goes round them, as drivers do. */
   if(occupied){t.blockedSince??=this.time;
    if(this.time-t.blockedSince>5&&this.time>(t.aroundAt||0)){t.aroundAt=this.time+4;const goal=t.state==='DEPARTING'?t.entry:t.drop;
     this._navAvoid=this.units.filter((u     )=>u.alive&&dist(u,t)<30).map((u     )=>({x:u.x,y:u.y,w:1.3,d:1.3}));
     try{const around=goal?this.pathTo(t,goal,true):[];if(around.length){t.path=around;t.blockedSince=null;}}finally{this._navAvoid=null;}}}
   else t.blockedSince=null;
   if(!occupied&&!this.blocked(nx,ny,1.2,true)){t.x=nx;t.y=ny;}else if(!occupied&&this.time>(t.repathAt||0)){t.repathAt=this.time+4;const goal=t.state==='DEPARTING'?t.entry:t.drop;t.path=goal?this.pathTo(t,goal,true):[];}
   else if(occupied&&this.time>(t.yieldAt||0)){t.yieldAt=this.time+3;for(const u of this.units)if(u.alive&&u.team===t.team&&!u.manual&&!u.path.length&&dist(u,t)<7&&!u.buildSite&&!u.facilityWork&&u.treating==null&&u.dragging==null){const goal={x:u.x,y:clamp(t.y+(u.y>=t.y?4:-4),3,this.map.h-3)};u.commitUntil=0;this.assignTactical(u,goal,'Clearing the convoy lane');}}
   continue;
  }
  if(t.state==='DEPARTING'){if(dist(t,t.entry)<2)t.departed=true;else{t.path=this.pathTo(t,t.entry,true);}continue;}
  /* ((the chassis 7.26) a lorry on its wheels is there near enough, a length of one off, as its driver judges: chassisDrive) */
  if(t.drop&&dist(t,t.drop)>(this.chassisBody(t)?Math.max(2,(t.w||5)*.8):2)){if(this.time>(t.repathAt||0)){t.repathAt=this.time+4;t.path=this.chassisBody(t)?this.chassisWayRound(t,t.drop):this.pathTo(t,t.drop,true);}continue;}
  t.state='UNLOADING';if(this.time<t.unloadAt)continue;
  const pos=this.unloadPosition(t,!!t.cargoVehicle);if(!pos){t.unloadAt=this.time+1;if(t.cargoVehicle&&this.chassisBody(t))noRampRoom(this,t);continue;}
  if(t.noRampSince!=null)t.noRampSince=null;
  if(t.roles.length){
   if(!this.squads.some((s     )=>s.key===t.squad))this.squads.push({key:t.squad,team:t.team,type:t.key==='support'?'SUPPORT':t.key==='engineers'?'PIONEER':'ASSAULT',initial:t.roles.length,index:this.squads.filter((s     )=>s.team===t.team).length,aggression:1,flankSign:this.transportSerial%2?1:-1});
   const u=this.newInfantry(t.team,t.roles.shift(),t.squad,pos);u.paceOrder='run';u.intent='Dismounted: moving to assembly point';u.commitUntil=this.time+6;
   const goal={x:clamp(pos.x+(this.bases[t.team]<this.map.w/2?9:-9),4,this.map.w-4),y:clamp(pos.y+(u.id%3-1)*2,4,this.map.h-4)};u.goal=goal;u.path=this.pathTo(u,goal);u.arrivalPaceUntil=this.time+12;t.unloadAt=this.time+.8;this.planAt=0;
  }else if(t.cargoVehicle){const cv=this.makeVehicle(t.team,t.cargoVehicle,{...pos,angle:t.angle},t.id+'-cargo');
   /* ((soak fix) on bodies it has backed off over the ramps, facing the lorry's tail, with its gun as it was carried:
      traversed over its back deck in the travel lock (a tank on a transporter travels with its gun to the rear), so
      pointing away from the lorry. Set down with its gun over its nose, the barrel lay across the lorry's tail, and the
      ground module's barrel met the lorry as it appeared: 29.7 g on the lorry, every unloading (soak.cjs, econ 1)) */
   if(cv&&cv.turretAngle!=null&&this.chassisBody(t))cv.turretAngle=wrapA((t.angle||0)+Math.PI);
   t.cargoVehicle=null;t.unloadAt=this.time+3;}
  /* (Tailgate 7.58) stores on its bed as things are taken off by hand (unload.ts byHand: true while any is aboard; it
     clears the key when the last is at the dump); a load that is only its weight is the stores at once, as before */
  else if(t.cargoKey){if(S.unloadModel&&S.unloadModel.byHand&&S.unloadModel.byHand(this,t)){t.unloadAt=this.time+1;continue;}if(t.cargoKey)deliver.call(this,t.team,t.cargoKey);t.cargoKey=null;t.unloadAt=this.time+1;}
  /* Away the way it came; and a lorry sent before any way in was found (aftermath.js, prisoners.js) has no record of
     one, so it goes off towards its own side's edge (Infected 5.3: one such lorry stopped a survival battle dead). */
  else if(!this.units.some((u     )=>u.alive&&u.squad===t.squad&&dist(u,t)<5)){t.state='DEPARTING';t.entry=t.entry||{x:this.bases[t.team],y:clamp(t.y,4,this.map.h-4)};t.path=this.pathTo(t,t.entry,true);}
 }
 this.transports=this.transports.filter((t     )=>!t.departed);
 for(const u of this.units)if(u.arrivalPaceUntil&&this.time>=u.arrivalPaceUntil){u.paceOrder='auto';delete u.arrivalPaceUntil;}
};
/* (the chassis 7.26) A convoy with no way in yet waits off the field, and comes on when there is one. The old rule put it
   on the map at its base's edge, y 5, to wait (WAITING ROUTE): harmless while a lorry was a point, but on the chassis
   each is a body, and those waiting were set down on one another there and thrown over (six in one forced-delivery
   battle, review of this round). Its men and cargo are still counted as on their way. */
const deliverOld=P.deliver,convoysOld=P.updateConvoys,populationOld=P.population;
P.deliver=function(team     ,key     ){
 const c=S.modeCatalog[key];
 if(c&&!c.building&&(c.roles||['armor','tank','ammo','materials'].includes(key))&&onBodies(this)&&!this.deliveryLocation(team,key)){
  (this.convoyQueue||(this.convoyQueue=[])).push({team,key,at:this.time,retry:this.time+5});
  this.log('CONVOY',c.name+' inbound: waiting off the field for a way in');return;
 }
 return deliverOld.call(this,team,key);
};
P.updateConvoys=function(dt     ){
 const Q=this.convoyQueue;
 if(Q&&Q.length&&onBodies(this))for(let i=0;i<Q.length;i++){
  const q=Q[i];if(this.time<q.retry)continue;
  q.retry=this.time+5;
  if(this.deliveryLocation(q.team,q.key)){Q.splice(i,1);i--;deliverOld.call(this,q.team,q.key);}
 }
 return convoysOld.call(this,dt);
};
P.population=function(team     ){
 const n=populationOld.call(this,team),Q=this.convoyQueue;
 if(!Q||!Q.length)return n;
 let m=0;for(const q of Q)if(q.team===team){const c=S.modeCatalog[q.key];m+=(c&&c.roles?c.roles.length:0)+(q.key==='armor'||q.key==='tank'?8:0);}
 return n+m;
};
P.updateFacilityProjects=function(dt     ){
 for(const site of this.facilityProjects){
  let u=this.unitById(site.builder);if(!u?.alive||u.role!=='ENGINEER'&&u.weapon!=='ENGINEER'||u.manual){
   if(u?.facilityWork===site)u.facilityWork=null;
   u=this.units.filter((u     )=>u.alive&&u.team===site.team&&(u.role==='ENGINEER'||u.weapon==='ENGINEER')&&!u.buildSite&&!u.facilityWork&&!u.manual&&u.suppression<.3).sort((a     ,b     )=>dist(a,site)-dist(b,site))[0];
   if(!u){site.state='AWAITING ENGINEER';continue;}site.builder=u.id;u.facilityWork=site;
  }
  const work={x:site.x,y:site.y+3};if(u.suppression>.35||(u.seen||[]).some((id     )=>{const e=this.entity(id);return e&&dist(e,u)<60;})){site.state='UNDER FIRE';continue;}
  if(dist(u,work)>1.8){site.state='APPROACH';if(this.time>(site.routeAt||0)){site.routeAt=this.time+4;u.commitUntil=0;this.assignTactical(u,work,'Reaching facility construction site');}continue;}
  u.path=[];u.intent='Constructing '+S.modeCatalog[site.key].name;site.state='BUILDING';site.progress+=dt/S.modeCatalog[site.key].time;
  if(site.progress>=1){const o=this.object(site.x,site.y,4,4,2.4,'brick',600);o.fixture=site.key;o.team=site.team;site.done=true;u.facilityWork=null;this.rebuildSpatial();this.log('ENGINEERING',S.modeCatalog[site.key].name+' is operational');}
 }this.facilityProjects=this.facilityProjects.filter((s     )=>!s.done);
};
P.resolveObjectives=function(dt     ){resolve.call(this,dt);if(this.endReason==='Force eliminated'&&this.result){const blue=this.units.some((u     )=>u.alive&&!u.team)||this.transports?.some((t     )=>!t.team&&t.hp>0&&t.roles.length),red=this.units.some((u     )=>u.alive&&u.team===1)||this.transports?.some((t     )=>t.team===1&&t.hp>0&&t.roles.length);if(blue&&red){this.result=null;this.endReason=null;}}};
P.step=function(dt     ){if(this.result)return;step.call(this,dt);this.updateConvoys(dt);this.updateFacilityProjects(dt);};
})();
