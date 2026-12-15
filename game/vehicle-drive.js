/* GENERATED from src/vehicle-drive.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Driving 2.4 — a vehicle is driven, and two of them cannot occupy the same ground.

   The integrators that moved vehicles were a man's walk scaled up. Every frame the hull snapped
   to face the next one-metre waypoint and moved two metres a second towards it; a second layer
   then stretched that step by the class's road speed and a third by its mobility, after the only
   collision test had already been made on the short step. So:

     - a vehicle turned on the spot in one frame, any angle, and turned back the next: a Mule
       overshooting a waypoint at 4.4 m/s spun through half a circle every few frames;
     - it stopped for a whole frame at every waypoint it reached;
     - the stretched step was never tested, so a fast vehicle could put its hull into a wall;
     - nothing tested one vehicle against another. `blocked` is asked with the vehicle flag,
       which leaves vehicles out, so every vehicle in the game drove straight through every other
       one, and three of them ordered to the same corner parked in the same place.

   Now a vehicle is driven:

     - It has a heading that turns at a rate. A tracked vehicle can pivot on the spot and does
       when the next piece of route is well off its nose; a wheeled one has to be rolling to turn,
       and turns faster the faster it rolls.
     - It accelerates and brakes, and slows into a turn and on arrival.
     - It follows the route by looking a little way along it (pure pursuit), cutting a corner only
       where the chord between two waypoints is clear for its whole width.
     - It backs up when the ground it wants is a short way behind it, rather than turning round —
       and it backs away from a threat with its front towards it when it is told to open the range,
       which is where its armour is.
     - Road speed and damage are applied here, once, to the step that is tested.

   And a hull is solid to other hulls. Each is an oriented box; a step that would put one into
   another is not taken. A vehicle that finds another in its way waits a moment if the other is
   moving — it may be crossing — and then plans round it, with every other hull in the way. One
   that finds its destination occupied stops short of it and says so. Wrecks are hulls. A convoy
   lorry or a recovery vehicle is a hull.

   Everything here is the vehicle's own knowledge: where it is, the route it was given, and the
   hulls its driver can see in front of him. It does not decide where to go; ai-vehicles.js and
   the player do. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;

const DRIVE={
 accel:{tracked:1.3,wheeled:2.3},     // m/s², from rest
 brake:3.6,
 turn:{tracked:.8,wheeled:.72},       // rad/s at full rate
 pivot:1.05,                          // off the nose by more than this, a tracked vehicle turns on the spot
 lookahead:2.6,                       // metres along the route the driver steers for
 reverseWithin:14,                    // ground behind him and this close: back up rather than turn round
 reverseSpeed:.42,                    // of road speed
 margin:.3,                           // clearance a driver keeps between his hull and another
 yield:[1.6,3.2],                     // seconds a driver waits for a moving vehicle before going round
 repathEvery:2.4,
 stuckRepath:1.4,                     // seconds pushing against a wall before asking for a new route
 arrivedShort:12                      // destination occupied and this close: stop short of it
};
S.driveModel=DRIVE;

const wrap=(a     )=>CinderDMath.atan2(CinderDMath.sin(a),CinderDMath.cos(a));
/* Cheap, repeatable per-vehicle number for staggering waits, so two drivers who meet do not
   both give way at the same instant forever. */
const jitter=(v     )=>{let h=2166136261;for(const c of String(v.id))h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0)/4294967296;};

/* ---- hulls ----------------------------------------------------------------------------------- */

/* Everything that is a hull on the ground: vehicles, live or knocked out, and lorries that have
   not driven off the map. An aircraft in a battle is not on the ground; one standing or rolling
   on her wheels at an airfield is (the cable 7.24), and the field says which: a box for each,
   with nothing of a vehicle about it but where it is and how big (airbase.ts airbaseHulls). */
P.hulls=function(){
 const out=[];
 for(const o of this.vehicles||[])if(!o.editorRemoved&&!o.departed)out.push(o);
 /* (Boats away: a landing craft with a hull of her own is that hull, among the vehicles) */
 for(const t of this.transports||[])if(!t.departed&&!t.air&&!t.hull)out.push(t);
 if(this.airbase&&this.airbaseHulls)this.airbaseHulls(out);
 return out;
};
/* Oriented boxes overlap: separating axes, four of them in two dimensions. */
function obbOverlap(ax     ,ay     ,aa     ,ahw     ,ahd     ,bx     ,by     ,ba     ,bhw     ,bhd     ){
 const ca=CinderDMath.cos(aa),sa=CinderDMath.sin(aa),cb=CinderDMath.cos(ba),sb=CinderDMath.sin(ba);
 const dx=bx-ax,dy=by-ay;
 const axes=[[ca,sa],[-sa,ca],[cb,sb],[-sb,cb]];
 for(const [nx,ny] of axes){
  const ra=ahw*Math.abs(nx*ca+ny*sa)+ahd*Math.abs(-nx*sa+ny*ca);
  const rb=bhw*Math.abs(nx*cb+ny*sb)+bhd*Math.abs(-nx*sb+ny*cb);
  if(Math.abs(dx*nx+dy*ny)>ra+rb)return false;
 }
 return true;
}
S.obbOverlap=obbOverlap;
/* How far two boxes are into each other: the smallest overlap over the separating axes, or 0
   when they are apart. */
function obbDepth(ax     ,ay     ,aa     ,ahw     ,ahd     ,bx     ,by     ,ba     ,bhw     ,bhd     ){
 const ca=CinderDMath.cos(aa),sa=CinderDMath.sin(aa),cb=CinderDMath.cos(ba),sb=CinderDMath.sin(ba);
 const dx=bx-ax,dy=by-ay;
 let depth=Infinity;
 for(const [nx,ny] of [[ca,sa],[-sa,ca],[cb,sb],[-sb,cb]]){
  const ra=ahw*Math.abs(nx*ca+ny*sa)+ahd*Math.abs(-nx*sa+ny*ca);
  const rb=bhw*Math.abs(nx*cb+ny*sb)+bhd*Math.abs(-nx*sb+ny*cb);
  const o=ra+rb-Math.abs(dx*nx+dy*ny);
  if(o<=0)return 0;
  if(o<depth)depth=o;
 }
 return depth;
}
/* The hull that a pose of `v` would be inside. A vehicle already in contact with another may
   make any move that does not take it further in — backing away, or turning on the spot where
   the turn does not swing it into the other — which is how two hulls come apart. Without that,
   two vehicles that had stopped nose to nose could neither turn nor move, and waited for ever. */
P.hullInTheWay=function(v     ,x     ,y     ,angle     ,list     ){
 const m=DRIVE.margin,hw=(v.w||4)/2+m,hd=(v.d||2)/2+m;
 for(const o of list||this.hulls()){
  if(o===v)continue;
  const ow=(o.w||4)/2,od=(o.d||2)/2;
  if(Math.abs(x-o.x)>ow+od+hw+hd||Math.abs(y-o.y)>ow+od+hw+hd)continue;
  const next=obbDepth(x,y,angle,hw,hd,o.x,o.y,o.angle||0,ow,od);
  if(next<=0)continue;
  const now=obbDepth(v.x,v.y,v.angle||0,hw,hd,o.x,o.y,o.angle||0,ow,od);
  if(now>0&&next<=now+1e-4)continue;
  return o;
 }
 return null;
};
/* A route planned round the other hulls. `blockedByVehicle` reads `_navAvoid` for vehicle
   routes only while this runs, so the ordinary routes and the cached grids are not touched. */
/* (the chassis 7.26, soak fix) On bodies, round each hull on the hull look's own clearance (hullClear, below), and round
   the places that have held this driver (trackPush, the falls he cannot take: v._bad). */
P.pathAroundHulls=function(v     ,to     ){
 const near=this.hulls().filter((o     )=>o!==v&&Math.hypot(o.x-v.x,o.y-v.y)<90);
 if(onChassis(this)&&v._ch){
  const now=this.time,bad=(v._bad||[]).filter((p     )=>p.until>=now);
  this._navAvoid=hullClear(v,near,v.navRadius||1.6).concat(bad);
 }else this._navAvoid=near;
 try{return this.pathTo(v,to,true);}finally{this._navAvoid=null;}
};
/* The ground a hull keeps another off, as the route planner reads it (operations.js blockedByVehicle: a circle round
   each, of max(w, d) / 2 and 0.85 of the planner's own clearance). The hull look (hullInTheWay) stops a driver whose
   box, with DRIVE.margin round it, would be in the other's box; a circle of the other's longer half round its middle
   passes beside the middle of a long hull further off than that and past its corners nearer, and the way round it was
   refused by the hull look and planned again (soak S7: a Basilisk off its low-loader 30 s between 'Going round the
   lorry' and 'no way through: holding' beside a parked one; movers-3's recovery tower 137 s round its casualty). So the
   other is laid down as the planner's circles along its own long axis, end to end, each of the clearance the hull look
   wants across it: the other's half breadth, this one's half breadth, the margin, and STALL.slack for the route's
   one-metre grid; the circles no further apart than half that, so the edge between them dips under 4 per cent of it.
   The old circle round its middle is kept as well (beside the middle of a long hull it gives more room than the hull
   look asks: a route on the grid turns in 45 degree steps, and a pose turned towards one swings its corners out; a
   tighter way past the middle was found worse for a Mule going round a lorry's end, soakfix/s7scene.cjs END=1), so the
   circles only add room, at the ends and the corners. A circle he stands in already is left out (he is there; the hull
   look lets him move out of it, and the search would find no cell of its own to start from). */
function hullClear(v     ,list     ,r     ){
 const out=[],c=.85*r;
 for(const o of list){
  out.push(o);
  const ow=o.w||4,od=o.d||2,long=ow>=od,L=long?ow:od,B=long?od:ow,a=(o.angle||0)+(long?0:Math.PI/2);
  const rho=B/2+(v.d||2)/2+DRIVE.margin+STALL.slack,n=Math.max(2,Math.ceil(L/(rho/2))+1),s=Math.max(.1,2*(rho-c));
  const ca=CinderDMath.cos(a),sa=CinderDMath.sin(a);
  for(let i=0;i<n;i++){
   const t=-L/2+L*i/(n-1),x=o.x+ca*t,y=o.y+sa*t;
   if(Math.hypot(v.x-x,v.y-y)<s/2+c)continue;
   out.push({x,y,w:s,d:s});
  }
 }
 return out;
}
S.hullClear=hullClear;
/* A route to a point, or as near it as a vehicle can get. The router moves a goal that is inside
   something to the nearest open cell — and the nearest open cell to a point in a building is as
   often as not its courtyard, which no vehicle can reach, so a player who clicked a house got
   "no route" and a vehicle that did not move at all. A driver told to go to a house stops outside
   it: ground round the point, nearest first, until one of them has a route. */
P.routeNear=function(v     ,at     ){
 let route=this.pathTo(v,at,true);
 if(route.length)return route;
 const r=v.navRadius||1.6,cands=[];
 for(let ring=3;ring<=15;ring+=3)for(let k=0;k<16;k++){
  const a=k/16*Math.PI*2,p={x:Math.round(at.x+CinderDMath.cos(a)*ring),y:Math.round(at.y+CinderDMath.sin(a)*ring)};
  if(p.x<3||p.y<3||p.x>this.map.w-3||p.y>this.map.h-3||this.blocked(p.x,p.y,r,true))continue;
  cands.push({p,score:ring+Math.hypot(p.x-v.x,p.y-v.y)*.08});
 }
 cands.sort((a,b)=>a.score-b.score);
 for(const c of cands.slice(0,6)){route=this.pathTo(v,c.p,true);if(route.length)return route;}
 return[];
};
/* Is a spot occupied by a hull other than `v`'s own, with room for `v`? */
P.hullAt=function(v     ,p     ){
 const r=Math.max(v.w||4,v.d||2)/2;
 for(const o of this.hulls()){
  if(o===v)continue;
  if(Math.hypot(p.x-o.x,p.y-o.y)<r+Math.max(o.w||4,o.d||2)/2+DRIVE.margin)return o;
 }
 return null;
};

/* ---- the route ahead ----------------------------------------------------------------------- */

P.chordClear=function(a     ,b     ,r     ){
 const d=Math.hypot(b.x-a.x,b.y-a.y),n=Math.ceil(d/.6);
 for(let i=1;i<=n;i++){
  const t=i/n;
  if(this.blocked(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,r,true))return false;
 }
 return true;
};
function routeLength(v     ,path     ,cap     ){
 let len=0,px=v.x,py=v.y;
 for(const p of path){len+=Math.hypot(p.x-px,p.y-py);px=p.x;py=p.y;if(len>cap)break;}
 return len;
}

/* ---- driving ------------------------------------------------------------------------------- */

P.driveVehicle=function(v     ,dt     ){
 if(!v||dt<=0)return;
 v._driven=true;
 if(!this._hullsSeparated){this._hullsSeparated=true;this.separateHulls();}
 /* (the chassis 7.26) A vehicle that is a body is driven through its pedals and its wheel (driver.ts): every decision
    below is made as before, and carried out as a driver carries it out. */
 if(onChassis(this)){const b=drivable(this,v);if(b)return driveBody(this,v,dt,b);}
 const cls=this.vehicleClass?this.vehicleClass(v):{speed:2};
 const tracked=!cls.wheeled;
 /* Routes are planned with the full clearance radius on a one-metre grid; the hull is driven
    with a little less, so a vehicle that has drifted a few centimetres off the grid line is not
    stopped dead against the clearance of a wall corner it is nowhere near touching. */
 const plan=v.navRadius||1.6,r=plan*.94;
 v.speedNow=v.speedNow||0;
 const path=v.path||(v.path=[]);
 /* Waypoints reached, or passed: a vehicle that has gone by one does not turn round for it. */
 while(path.length){
  const p=path[0],d=Math.hypot(p.x-v.x,p.y-v.y);
  if(d<.7){path.shift();continue;}
  if(path.length>1&&d<2.2){
   const q=path[1],sx=q.x-p.x,sy=q.y-p.y;
   if(((v.x-p.x)*sx+(v.y-p.y)*sy)>0){path.shift();continue;}
  }
  break;
 }
 if(!path.length&&v.resumeTo&&this.time-(v.resumeSet||0)<15){
  /* Backed off to let somebody by: now on to where it was going, round whatever is there. */
  const to=v.resumeTo;v.resumeTo=null;
  v.path=this.pathAroundHulls(v,to);
  return;
 }
 if(!path.length){
  v.speedNow=Math.max(0,v.speedNow-DRIVE.brake*dt);
  v.reversing=false;v.blockedBy=null;v.waitSince=null;v.pushing=0;
  /* At rest, a tracked vehicle turns its front to where the enemy is (Combined Arms 3.0): the front
     plate is where the armour is, and a tank that stopped side-on because its route came in from the
     flank was offering sixty millimetres of side where it had six hundred of front. Pivoting on the
     spot is slow and deliberate, and a hull that would swing into another does not. */
  if(v.faceTo!=null&&tracked&&v.speedNow<.05){
   const mobile=(this.vehicleMobility?this.vehicleMobility(v):1)>0&&(!this.vehicleDriven||this.vehicleDriven(v));
   const err=wrap(v.faceTo-(v.angle||0));
   if(mobile&&Math.abs(err)>.2){
    const turn=clamp(err,-DRIVE.turn.tracked*.6*dt,DRIVE.turn.tracked*.6*dt),a=(v.angle||0)+turn;
    if(!this.hullInTheWay(v,v.x,v.y,a))v.angle=a;
   }
  }
  return;
 }
 const mobility=this.vehicleMobility?this.vehicleMobility(v):1;
 if(mobility<=0){v.speedNow=0;return;}
 /* The point steered for: the furthest waypoint within the lookahead whose chord is clear. */
 let aim=path[0];
 for(let i=1;i<path.length&&i<5;i++){
  const p=path[i];
  if(Math.hypot(p.x-v.x,p.y-v.y)>DRIVE.lookahead)break;
  if(!this.chordClear(v,p,plan))break;
  aim=p;
 }
 const bearing=CinderDMath.atan2(aim.y-v.y,aim.x-v.x);
 const remaining=routeLength(v,path,DRIVE.reverseWithin*2);
 let heading=v.angle||0;
 /* Backing up. Told to (opening the range with the front on a threat), or because the ground it
    wants is a short way behind it. */
 let reverse=false;
 if(v.reverseUntil>this.time)reverse=true;
 else if(Math.abs(wrap(bearing-heading))>2.25&&remaining<DRIVE.reverseWithin)reverse=true;
 else if(v.reversing&&Math.abs(wrap(bearing+Math.PI-heading))<.9&&remaining<DRIVE.reverseWithin)reverse=true;
 v.reversing=reverse;
 const want=reverse?bearing+Math.PI:bearing;
 const err=wrap(want-heading);
 const full=(cls.speed||2)*mobility*(reverse?DRIVE.reverseSpeed:1),top=v.speedCap>0&&v.speedCap<full?v.speedCap:full;   // (the towbar 7.24) drawing something, it keeps to the pace its load allows
 let rate=tracked?DRIVE.turn.tracked:DRIVE.turn.wheeled;
 if(!tracked)rate*=clamp(.35+v.speedNow/3,.35,1);
 const turn=clamp(err,-rate*dt,rate*dt);
 const newHeading=heading+turn;
 /* A wheeled vehicle whose next waypoint is inside its turning circle drives round it for ever: it
    cannot turn tightly enough to reach it, so pure pursuit orbits it. A gun truck spent the first half
    minute of a battle going round and round in the open like that, being shot at. A driver who has gone
    most of the way round without getting any nearer backs up and tries again — a three-point turn. */
 if(!tracked){
  const d0=Math.hypot(path[0].x-v.x,path[0].y-v.y);
  const o=v._orbit||(v._orbit={turned:0,d:d0});
  if(d0<o.d-.8||d0>o.d+3){o.turned=0;o.d=d0;}
  o.turned+=Math.abs(turn);
  if(o.turned>4.5&&!(v.reverseUntil>this.time)){v.reverseUntil=this.time+1.6;o.turned=0;o.d=d0;}
 }
 const left=Math.abs(err-turn);
 let target=top;
 if(tracked&&left>DRIVE.pivot)target=0;                       // on the spot
 else target*=clamp(CinderDMath.cos(left)*1.15,tracked?.15:.3,1);      // into the turn
 // Arriving: brake to a stop at the end of the route rather than past it.
 target=Math.min(target,Math.sqrt(2*DRIVE.brake*.55*remaining)+.25);
 const acc=tracked?DRIVE.accel.tracked:DRIVE.accel.wheeled;
 const speed=target>v.speedNow?Math.min(target,v.speedNow+acc*dt):Math.max(target,v.speedNow-DRIVE.brake*dt);
 const dir=reverse?newHeading+Math.PI:newHeading;
 const step=speed*dt;
 const nx=v.x+CinderDMath.cos(dir)*step,ny=v.y+CinderDMath.sin(dir)*step;
 /* Turning is a move too: a hull swung on the spot sweeps ground another hull may be on. */
 const hull=this.hullInTheWay(v,nx,ny,newHeading);
 const wall=!hull&&step>0&&this.blocked(nx,ny,r,true)&&!this.blocked(v.x,v.y,r,true);
 if(!hull&&!wall){
  v.angle=newHeading;v.x=nx;v.y=ny;v.speedNow=speed;
  if(step>.002){v.pushing=0;v.blockedBy=null;v.waitSince=null;}
  return;
 }
 if(wall){
  /* Back onto the route: the next waypoint is ground the planner found clear for this hull, and
     a hull that has drifted a hand's breadth off the line into the clearance of a wall corner is
     put back on it. Then sliding along the wall, the part of the step that is clear. A slide
     that makes almost no progress is still pushing against it. */
  const p=path[0],pd=Math.hypot(p.x-v.x,p.y-v.y)||1;
  const tries=[[v.x+(p.x-v.x)/pd*step,v.y+(p.y-v.y)/pd*step],[v.x+CinderDMath.cos(dir)*step,v.y],[v.x,v.y+CinderDMath.sin(dir)*step]];
  for(const [tx,ty] of tries){
   if(this.blocked(tx,ty,r,true)||this.hullInTheWay(v,tx,ty,newHeading))continue;
   const moved=Math.hypot(tx-v.x,ty-v.y);
   v.angle=newHeading;v.x=tx;v.y=ty;v.speedNow=speed*.6;
   if(moved<step*.3)v.pushing=(v.pushing||0)+dt;
   if(v.pushing>DRIVE.stuckRepath*2)break;
   return;
  }
  v.speedNow=0;v.angle=this.hullInTheWay(v,v.x,v.y,newHeading)?heading:newHeading;
  v.pushing=(v.pushing||0)+dt;
  if(v.pushing>DRIVE.stuckRepath&&this.time>=(v.repathAt||0)){
   v.repathAt=this.time+DRIVE.repathEvery;v.pushing=0;
   const goal=path[path.length-1];
   const route=this.pathAroundHulls(v,goal);
   if(route.length)v.path=route;
   else{v.path=[];v.intent='Blocked: no way through for a vehicle';}
  }
  return;
 }
 this.yieldTo(v,hull,path);
};

/* ---- on the chassis: the same decisions, carried out through the pedals and the wheel (the chassis 7.26) ----------

   With the chassis on, a vehicle is a body with mass, on tyres or tracks, and nothing here moves it: the driver
   (driver.ts) works its pedals and its wheel and the body goes where they take it. What a driver decides is decided as
   it was above, from where the body is:

     THE ROUTE      Waypoints reached or passed as before (and the last one when he has drawn level with it at a crawl:
                    a body stops a little past or beside its mark, never on it to the centimetre). Steered for along a
                    clear line, at the class's pace, its damage and a towbar's cap, slowed for bends and to the end.
     BACKING        As before: told to (the front kept on a threat), or the ground wanted a short way behind. A
                    gearbox takes reverse only at a crawl, so the driver stops first.
     TURNING        A tracked vehicle with the way well off its nose stops and pivots in neutral; at rest it turns its
                    front to the enemy (Combined Arms 3.0) the same way. A wheeled one whose next waypoint is inside its
                    turning circle cannot reach it going forward: it backs on the opposite lock until it can (a
                    three-point turn), as soon as the driver sees it, or once it has gone most of the way round
                    without getting nearer (the orbit, as before).
     OTHER HULLS    A pose that would put the hull into another is not a move that is refused any more: it is the place
                    along the route where the driver must have stopped. He looks along his route as far as he needs to
                    stop (his speed's braking distance and what passes while he reacts), slows so that he could stop
                    short of it, and once stopped by it makes the decisions he made before (wait for a hull that is
                    moving, ask one of his own to pull over, go round, back off, or call it arrived). The two hulls are
                    solid to each other in the chassis's ground module (chassis-ground.ts) if he misjudges it.
     STUCK          Pushing and not moving: on soft ground with the wheels or tracks spinning he is bogged, and does
                    what a driver does, eases his foot (driver.ts), backs out along his own ruts and tries again, three
                    times; then waits for a tow, and tries again after a while. Against something hard he backs off a
                    length and plans round it (as before, every 2.4 s at most). */
function onChassis(sim     ){const CH=S.chassisModel,D=globalThis.CinderDriver;return !!(CH&&CH.on&&D&&D.model&&D.model.on&&sim.chassisOf);}
const TURNING='Turning: backing to make the turn';
S.drivesOnChassis=onChassis;
/* The body a driver can drive: one with an engine and its wheels or tracks. A class the chassis has no running gear for
   yet (chassis.ts RUN: the landing's tracked amphibians) is a hull that slides; it is moved as before, and seated. */
function drivable(sim     ,v     ){const b=sim.chassisOf(v);return b&&b.eng&&(b.tracks||b.wheels&&b.wheels.length)?b:null;}
S.drivableBody=drivable;
/* The first place along the route (m from the hull, up to `far`) where the hull would be in another, or null. The pose at
   each metre is the route's heading there (backwards when backing). A hull that is moving is looked for where it will be
   when he gets there (its speed carried on), as a driver watches a vehicle coming to the same crossing: and of two that
   will meet there, the one further from it gives way (the nearer goes on, and will look out for the other in its turn);
   two as near as each other, by the same repeatable number that staggers their waits. `ghost` says the meeting is to
   come, not here now. */
const GH       =[];
S.hullAhead=(sim     ,v     ,path     ,reverse     ,far     ,list     ,u     )=>hullAhead(sim,v,path,reverse,far,list,u);
function hullAhead(sim     ,v     ,path     ,reverse     ,far     ,all     ,u     ){
 if(!all.length||all.length===1&&all[0]===v)return null;
 /* only the hulls near enough to be met in that distance are tried at each pose (a battalion's park is not) */
 const R=far+(v.w||4)+8,list=[];
 for(const o of all)if(o!==v&&Math.abs(o.x-v.x)<R+(o.w||4)&&Math.abs(o.y-v.y)<R+(o.w||4))list.push(o);
 /* the hulls that are moving, near enough to matter, and where each is going */
 let ng=0;
 for(const o of all){
  if(o===v||o.hp<=0&&!o.aircraft)continue;
  const b=o._ch;let vx=0,vy=0;
  if(b){vx=b.vx;vy=b.vy;}else if((o.speedNow||0)>.3){const s=(o.speedSigned!=null?o.speedSigned:o.reversing?-o.speedNow:o.speedNow);vx=CinderDMath.cos(o.angle||0)*s;vy=CinderDMath.sin(o.angle||0)*s;}
  if(vx*vx+vy*vy<.25||Math.abs(o.x-v.x)>far+40||Math.abs(o.y-v.y)>far+40)continue;
  const g     =GH[ng]||(GH[ng]={x:0,y:0,angle:0,w:4,d:2,of:null,vx:0,vy:0});
  g.of=o;g.vx=vx;g.vy=vy;g.angle=o.angle||0;g.w=o.w||4;g.d=o.d||2;g.x0=o.x;g.y0=o.y;ng++;
 }
 const ghosts       =GH.slice(0,ng);
 /* The hull's heading at each pose: the route's there, but no further round from its own heading now than it can turn
    in that distance (full lock on wheels; on tracks, 0.6 rad a metre, the steering unit's turn at a crawl). Before, the
    pose a metre on took the heading of the route's first leg whatever the hull's own: a lorry whose route began 25
    degrees off its axis imagined its corner swung into a tank standing 0.8 m clear of its side, and was held two
    minutes (movers' report). */
 /* (a hull steered by a controlled differential, the 1944 classes, turns on its radius as a wheeled one does, not on the
    spot) */
 const h0=v.angle||0,Db=globalThis.CinderDriver,bd=v._ch,kT=bd&&Db?(Db.carOf(bd).pivots?.6:Db.carOf(bd).kmax):.2;
 let px=v.x,py=v.y,run=0,i=0,ax=v.x,ay=v.y;
 /* (a meeting is looked for a little further: the two boxes touch before their middles meet) */
 const sp=Math.max(1.2,Math.abs(u||0)),tests=Math.min(96,Math.ceil(far+(ng?(v.w||4)/2+3:0)));
 for(let k=1;k<=tests;k++){
  let want=k,moved=false;
  while(i<path.length){
   const q=path[i],l=Math.hypot(q.x-ax,q.y-ay);
   if(run+l>=want){const f=(want-run)/(l||1);px=ax+(q.x-ax)*f;py=ay+(q.y-ay)*f;moved=true;
    let h=CinderDMath.atan2(q.y-ay,q.x-ax)+(reverse?Math.PI:0);
    const dh=wrap(h-h0),lim=kT*want;
    if(Math.abs(dh)>lim)h=h0+(dh>0?lim:-lim);
    const o=k<=far+1?sim.hullInTheWay(v,px,py,h,list):null;
    if(o)return{o,at:want};
    if(ng){
     /* where each will be when he gets here: there with him, the one further from it gives way */
     const t=want/sp;
     for(const g of ghosts){g.x=g.x0+g.vx*t;g.y=g.y0+g.vy*t;}
     const G=sim.hullInTheWay(v,px,py,h,ghosts);
     if(G){
      const o2=G.of,dO=Math.hypot(G.x-G.x0,G.y-G.y0);
      if(dO+1<want||Math.abs(dO-want)<=1&&jitter(v)<jitter(o2))return{o:o2,at:want,ghost:true};
     }
    }
    break;}
   run+=l;ax=q.x;ay=q.y;i++;
  }
  if(!moved)break;
 }
 return null;
}
/* In a ditch: the ground a length and a metre either side of him along his heading, or a width and a metre either side
   across it, all higher than where he stands by more than his belly's clearance (a trough he sits in, one way or the
   other; a slope has one side lower). */
function inDitch(sim     ,v     ,car     ){
 if(!sim.heightAt)return false;
 const a=v.angle||0,c=CinderDMath.cos(a),s=CinderDMath.sin(a),h0=sim.heightAt(v.x,v.y),L=(v.w||4.9)/2+1,B=(v.d||2.2)/2+1;
 const at=(f     ,r     )=>sim.heightAt(v.x+c*f-s*r,v.y+s*f+c*r)-h0;
 return Math.min(at(L,0),at(-L,0))>car.clear||Math.min(at(0,B),at(0,-B))>car.clear;
}
/* The point a distance along the route from the hull (its end, if it is shorter). */
function routePoint(v     ,path     ,far     ){
 let run=0,ax=v.x,ay=v.y;
 for(const q of path){
  const l=Math.hypot(q.x-ax,q.y-ay);
  if(run+l>=far){const f=(far-run)/(l||1);return{x:ax+(q.x-ax)*f,y:ay+(q.y-ay)*f};}
  run+=l;ax=q.x;ay=q.y;
 }
 return{x:ax,y:ay};
}
/* The three-point turn, a leg at a time (a turn in a tight place may take more than three). Back on the opposite lock
   until the room behind is used, forward on full lock until the room in front is used or a leg's worth is driven, back
   again, until the route can be made going forward. Each leg is driven to its end before the next is chosen: before, a
   leg ended as soon as a wide disc a metre past the tail touched a wall, the turn was given up and remade the next step,
   and a Mule carrying a casualty to the aid post went back and forth half a metre at a time for twenty seconds. */
const TPT={gap:.35,fwd:3,back:6,legs:8};
function end3pt(v     ,T     ){v._3pt=null;v.reverseUntil=0;if(v.intent===TURNING)v.intent=T.was;}
/* The room along the arc a leg drives (m, up to `far`): the hull stepped a fifth of a metre at a time, its rear axle on
   the circle the lock gives and its nose turning towards `side`, until a corner or the middle of its leading end would be
   in something the battle counts as blocked (with a driver's margin), or the hull in another. A point that is already in
   the margin where it stands is not counted (it is where he is; he cannot do better than that). */
const LR       =[];
function legRoom(sim     ,v     ,car     ,dirn     ,side     ,hulls     ,far     ){
 const L2=(v.w||4)/2,B2=(v.d||2)/2,xr=car.xr,k=side*car.kmax,ds=.2,m=.3;
 let a=v.angle||0,rx=v.x+CinderDMath.cos(a)*xr,ry=v.y+CinderDMath.sin(a)*xr;
 const pts=[[dirn*L2,-B2],[dirn*L2,B2],[dirn*L2,0],[-dirn*L2,-B2],[-dirn*L2,B2]];
 const pose=(x     ,y     ,h     )=>{const c=CinderDMath.cos(h),s=CinderDMath.sin(h);for(let i=0;i<pts.length;i++){const p=pts[i];LR[2*i]=x+c*p[0]-s*p[1];LR[2*i+1]=y+s*p[0]+c*p[1];}};
 pose(v.x,v.y,a);
 const skip=[];
 for(let i=0;i<pts.length;i++)skip.push(sim.blocked(LR[2*i],LR[2*i+1],m,true));
 for(let s=ds;s<=far+1e-9;s+=ds){
  rx+=dirn*ds*CinderDMath.cos(a);ry+=dirn*ds*CinderDMath.sin(a);a+=k*ds;
  const x=rx-CinderDMath.cos(a)*xr,y=ry-CinderDMath.sin(a)*xr;
  pose(x,y,a);
  for(let i=0;i<pts.length;i++)if(!skip[i]&&sim.blocked(LR[2*i],LR[2*i+1],m,true))return s-ds;
  if(sim.hullInTheWay(v,x,y,a,hulls))return s-ds;
 }
 return far;
}
function threePoint(sim     ,v     ,dt     ,u     ,car     ,hulls     ,top     ,path     ,b     ){
 const T=v._3pt,ab=sim.driverBrakeA(v);
 const far=Math.min(3,TPT.gap+.4+u*u/(2*ab)+.6);
 let room=legRoom(sim,v,car,T.leg,T.side,hulls,far);
 const gone=Math.hypot(v.x-T.x,v.y-T.y);
 /* the leg is over: its room used, or forward a leg's worth driven (it only swings the nose: the back leg is what turns
    the circle off the route), or back further than any turn needs */
 if(room-TPT.gap<.08||gone>(T.leg>0?TPT.fwd:TPT.back)){
  if(Math.abs(u)>.15){v.reversing=T.leg<0;sim.driverPedals(v,{speed:0,stop:true},dt);return true;}
  const next=-T.leg,nroom=legRoom(sim,v,car,next,T.side,hulls,1.5);
  T.legs++;
  /* no room either way, or turning and turning: given up for a while, and the route's own ways (pushing, backing off,
     a new route round) take it from there */
  if(nroom-TPT.gap<.4||T.legs>TPT.legs){end3pt(v,T);v._3ptNo=sim.time+5;return false;}
  T.leg=next;T.x=v.x;T.y=v.y;room=nroom;
 }
 const sp=Math.max(.25,Math.min(1.6,top*DRIVE.reverseSpeed+.4,Math.sqrt(2*ab*Math.max(0,room-TPT.gap))));
 v.reversing=T.leg<0;v.intent=TURNING;
 sim.driverPedals(v,{speed:T.leg*sp,kappa:T.leg*T.side*car.kmax},dt);
 trackPush(sim,v,u,dt,path,b);
 return true;
}
function driveBody(sim     ,v     ,dt     ,b     ){
 const cls=sim.vehicleClass?sim.vehicleClass(v):{speed:2};
 /* (a tracked hull with a controlled differential, the 1944 classes, cannot turn on the spot: it is driven as a wheeled
    one is for its turns, three-point turns and all, on the radius its lever gives: driver.ts carOf) */
 const tracked=!!b.tracks&&globalThis.CinderDriver.carOf(b).pivots,plan=v.navRadius||1.6;
 const d=sim.driverSees(v,dt),u=d.u;
 v.speedNow=Math.abs(u);v.speedSigned=u;
 /* nobody in the seat: what the vehicle does then is crew.js's (its derelict record), not a driver's */
 if(v.derelict)return;
 /* bogged and given up for now: it waits (for a tow, or for the while to pass before it tries again) */
 if(v.mired){
  if(sim.time<v.mired.until){sim.driverPedals(v,{speed:0,stop:true},dt);return;}
  v.mired=null;
 }
 /* getting himself out of where he stalled (trackPush): before anything he was told meanwhile */
 if(v._esc){
  if(sim.vehicleMobility&&sim.vehicleMobility(v)<=0)v._esc=null;
  else if(escapeFrom(sim,v,dt,b,d,sim.hulls()))return;
 }
 const path=v.path||(v.path=[]);
 /* Waypoints reached, or passed: as before. */
 while(path.length){
  const p=path[0],dd=Math.hypot(p.x-v.x,p.y-v.y);
  if(dd<.7){path.shift();continue;}
  if(path.length>1&&dd<2.2){
   const q=path[1],sx=q.x-p.x,sy=q.y-p.y;
   if(((v.x-p.x)*sx+(v.y-p.y)*sy)>0){path.shift();continue;}
  }
  /* the last one: drawn level with it at a crawl (it is not ahead of the way he is going) */
  if(path.length===1&&dd<1.8&&Math.abs(u)<.6){
   const a=v.angle||0,f=(p.x-v.x)*CinderDMath.cos(a)+(p.y-v.y)*CinderDMath.sin(a);
   if((v.reversing?-f:f)<.25){path.shift();continue;}
  }
  break;
 }
 if(!path.length&&v.resumeTo&&sim.time-(v.resumeSet||0)<15){
  const to=v.resumeTo;v.resumeTo=null;
  v.path=sim.pathAroundHulls(v,to);
  sim.driverPedals(v,{speed:0,stop:true},dt);
  return;
 }
 const hulls=sim.hulls();
 /* (soak fix) short of a position another hull is on (yieldTo): he holds where he is, as arrived, his order kept, until
    the other is off it or the order is for somewhere else */
 if(v._short){
  const Sh=v._short,o=Sh.o,g=path[path.length-1];
  if(!g||Math.hypot(g.x-Sh.x,g.y-Sh.y)>3||o.departed||o.editorRemoved||hulls.indexOf(o)<0||Math.hypot(Sh.x-o.x,Sh.y-o.y)>=shortR(v,o))v._short=null;
  else if(sim.time>Sh.until){v._short=null;path.length=0;v.intent='Short of the position: the '+Sh.name+' is on it';}
 }
 if(!path.length||v._short){
  v.reversing=false;v.blockedBy=null;v.waitSince=null;v.pushing=0;v._3pt=null;
  /* At rest, a tracked vehicle turns its front to where the enemy is (as before): on the spot, slow and deliberate, and
     not if the swing would put it into another hull. */
  /* (once turning, a little drift is no reason to stop and start again: as the route's pivot below) */
  /* (and once round within a tenth of a radian with the hull no longer coming round, it is done: before, a pivot that
     stalled a few degrees short went on at the steering pump's throttle, 0.55, for as long as the order stood, and kept
     its hull from ever sleeping; chassis-3/ctlseq.cjs battle240/1) */
  if(v.faceTo!=null&&tracked&&Math.abs(u)<(v._facing?.8:.2)){
   const mobile=(sim.vehicleMobility?sim.vehicleMobility(v):1)>0&&(!sim.vehicleDriven||sim.vehicleDriven(v));
   const err=wrap(v.faceTo-(v.angle||0));
   v._faceStill=v._facing&&Math.abs(err)<.1&&Math.abs(d.rF)<.02?(v._faceStill||0)+dt:0;
   if(v._faceStill>1){v._facing=false;v._faceStill=0;v._faceDone=v.faceTo;}
   if(mobile&&(Math.abs(err)>.2&&v._faceDone!==v.faceTo||Math.abs(err)>.35||v._facing&&Math.abs(err)>.05)){
    if(!sim.hullInTheWay(v,v.x,v.y,(v.angle||0)+(err>0?.1:-.1),hulls)){v._facing=true;pivot(sim,v,err,DRIVE.turn.tracked*.6,dt,d,hulls,v.faceTo);return;}
   }
  }
  v._facing=false;
  sim.driverPark(v,dt);
  return;
 }
 v._facing=false;
 /* (Keyed 7.116) stood still and given a route: the driver moves off when his commander has told him to (crew-intercom.ts) */
 if(sim.crewDriveHold&&sim.crewDriveHold(v)){sim.driverPedals(v,{speed:0,stop:true},dt);return;}
 const mobility=sim.vehicleMobility?sim.vehicleMobility(v):1;
 if(mobility<=0){
  /* it cannot go: the driver stands on the brakes; nobody able in his seat, nobody is at the controls */
  if(sim.vehicleDriven&&!sim.vehicleDriven(v))v.ctl=null;else sim.driverPark(v,dt);
  return;
 }
 /* The point the decisions are made about: as before, the furthest waypoint within the look-ahead whose chord is clear. */
 let aim=path[0];
 for(let i=1;i<path.length&&i<5;i++){
  const p=path[i];
  if(Math.hypot(p.x-v.x,p.y-v.y)>DRIVE.lookahead)break;
  if(!sim.chordClear(v,p,plan))break;
  aim=p;
 }
 const bearing=CinderDMath.atan2(aim.y-v.y,aim.x-v.x);
 const remaining=routeLength(v,path,DRIVE.reverseWithin*2);
 const heading=v.angle||0;
 let reverse=false;
 /* (squaring up to a ditch, driver.ts, he has left his route's line on purpose: its points beside him are not behind him) */
 const crossing=!!(v._dv&&v._dv.cross);
 if(v.reverseUntil>sim.time)reverse=true;
 else if(crossing){}
 else if(Math.abs(wrap(bearing-heading))>2.25&&remaining<DRIVE.reverseWithin)reverse=true;
 else if(v.reversing&&Math.abs(wrap(bearing+Math.PI-heading))<.9&&remaining<DRIVE.reverseWithin)reverse=true;
 /* (The evacuation 7.87) a driver getting away drives as fast as his road lets him (v.flatOut, m/s: what his own speeds for
    its bends, its ground and his nerve allow, driver.ts), not at a vehicle's pace in a fight (its class's speed: a trail
    bike's 6 m/s, in the band where a motorcycle is least steady) */
 const pace=v.flatOut>0&&!reverse?Math.max(cls.speed||2,v.flatOut):(cls.speed||2);
 const full=pace*mobility*(reverse?DRIVE.reverseSpeed:1),top=v.speedCap>0&&v.speedCap<full?v.speedCap:full;
 const car=globalThis.CinderDriver.carOf(b);
 /* (Verges 7.147.8) lying along a ditch with his way up its high side: across it and out the far side (ditchOut) */
 if(!tracked&&!reverse&&!crossing&&ditchOut(sim,v,b,path,plan)&&escapeFrom(sim,v,dt,b,d,hulls))return;
 /* A wheeled vehicle whose next waypoint is inside its turning circle: the three-point turn. Seen at once (the bend
    needed to reach it is tighter than full lock and it is near), or found by going round without getting nearer. */
 /* (not while he is squaring up to a ditch) */
 if(!tracked&&!reverse&&!crossing){
  const tp=v._3pt;
  /* the route a turning circle on: inside the full-lock circle on its side, it cannot be reached going forward */
  /* (or its next point itself, if that is ahead of him and further: a point well off his nose further than his circle he
     reaches on an arc, and a point on the straight line to it is no waypoint; before, rejoining a route 50 degrees off
     his nose after a ditch, the line's point a circle on lay inside it and he made a three-point turn he did not need,
     review-core-3 F8. Behind him, as before) */
  const Rm=1/car.kmax,p0=path[0],c=CinderDMath.cos(heading),s=CinderDMath.sin(heading);
  const q=Math.hypot(p0.x-v.x,p0.y-v.y)>Rm&&(p0.x-v.x)*c+(p0.y-v.y)*s>0?p0:routePoint(v,path,Rm);
  const lx0=(q.x-v.x)*c+(q.y-v.y)*s-car.xr,ly0=-(q.x-v.x)*s+(q.y-v.y)*c,side=ly0>=0?1:-1;
  const inside=Math.hypot(lx0,ly0-side*Rm)/Rm;
  if(tp){
   /* done: the route can be made going forward from here (or it has gone on too long) */
   if(sim.time>tp.until||inside>1.05)end3pt(v,tp);
  }else if(!(v._3ptNo>sim.time)){
   const d0=Math.hypot(path[0].x-v.x,path[0].y-v.y);
   const o=v._orbit||(v._orbit={turned:0,d:d0,a:heading,n:path.length});
   /* (going round without getting nearer: a waypoint passed is getting nearer) */
   if(d0<o.d-.8||d0>o.d+3||o.n!==path.length){o.turned=0;o.d=d0;o.n=path.length;}
   o.turned+=Math.abs(wrap(heading-o.a));o.a=heading;
   /* the last few metres of a route, its end beside him inside the circle: he has arrived, near enough for a vehicle
      (it is the length of one away at most), rather than shunting back and forth for it */
   const left=routeLength(v,path,Rm+1),endD=Math.hypot(path[path.length-1].x-v.x,path[path.length-1].y-v.y);
   if(inside<.85&&left<Rm&&endD<Math.max(4,(v.w||4)*.8)&&Math.abs(u)<1.5){path.length=0;sim.driverPedals(v,{speed:0,stop:true},dt);return;}
   /* (not in a ditch: turned along one he had met at an angle, a Mule went to and fro along its floor on legs of a turn
      for half a minute, review-core-3/close.cjs; held there he is stuck, below) */
   if((inside<.85&&Math.abs(u)<1.5||o.turned>4.5)&&inDitch(sim,v,car)){v._3ptNo=sim.time+3;o.turned=0;o.d=d0;}
   else if(inside<.85&&Math.abs(u)<1.5||o.turned>4.5){
    /* the first leg back, if there is room behind for one; else forward */
    const leg=legRoom(sim,v,car,-1,side,hulls,1.5)>.75?-1:1;
    if(leg>0&&legRoom(sim,v,car,1,side,hulls,1.5)<=.75)v._3ptNo=sim.time+5;
    else v._3pt={until:sim.time+40,side,was:v.intent,leg,legs:0,x:v.x,y:v.y};
    o.turned=0;o.d=d0;
   }
  }
  if(v._3pt&&threePoint(sim,v,dt,u,car,hulls,top,path,b))return;
 }else v._3pt=null;
 v.reversing=reverse;
 /* The route: steered along, at the pace the bends and the end allow. The way off the nose is read at the point he
    steers for (a body runs a little wide of a waypoint a point mass would have hit; the next piece of route is where he
    is going). */
 const R=sim.driverRoute(v,path,{top,reverse,plan,square:true,cliff:true,clear:(a     ,p     )=>sim.chordClear(a,p,plan)},dt);
 /* (soak fix) A fall ahead he cannot take (driver.ts: deeper than his clearance, steeper than his approach angle, and
    not to be climbed back): he has come to a stand short of its lip, and asks for the way again, round the place
    (pathAroundHulls reads it as one that held him); there three times, or no way round, he says so and waits for
    another order. Before (soak S3), given the road's line over a blown bridge's gap, he drove to its lip and put his
    nose over it. */
 if(R.cliff&&Math.abs(u)<.4&&R.cliff.s<(v.w||4)/2+2.5&&!(v._cliffAt>sim.time)){
  v._cliffAt=sim.time+2;
  const bad=v._bad||(v._bad=[]),sz=(v.d||2.5)+2;
  bad.push({x:R.cliff.x,y:R.cliff.y,w:sz,d:sz,until:sim.time+STALL.keep});if(bad.length>8)bad.shift();
  const Lp=v._lip&&Math.hypot(R.cliff.x-v._lip.x,R.cliff.y-v._lip.y)<STALL.near?v._lip:(v._lip={n:0,x:R.cliff.x,y:R.cliff.y});
  Lp.n++;
  const goal=path[path.length-1],r=goal&&Lp.n<STALL.holds?sim.pathAroundHulls(v,goal):[];
  if(r.length){v.path=r;v.intent='The ground falls away ahead: going round';}
  else{v.path=[];v.intent='No way on: the ground falls away ahead';}
  sim.driverPedals(v,{speed:0,stop:true},dt);
  return;
 }
 const want=(reverse?Math.PI:0)+CinderDMath.atan2(R.aim.y-v.y,R.aim.x-v.x);
 const err=wrap(want-heading);
 /* A tracked vehicle with the way well off its nose turns on the spot, once it has stopped. */
 if(tracked&&(Math.abs(err)>DRIVE.pivot||v._pivoting&&Math.abs(err)>.45)){
  v._pivoting=true;
  /* stopped first; once it is turning, a hand's breadth a second of drift is no reason to stop and start again (before,
     on a grade it went in bursts, stopping at a quarter of a metre a second and rolling on down as it turned again: on a
     grade the turn is made in gear, which holds it, driver.ts) */
  /* (soak fix) A hull beside him that his turn would swing into: he pulls forward or backs, along his own line, to
     where the whole turn is clear of it (turnRoom), and turns there (pivot's shuffle). Before (soak S7, econ/1), a
     Basilisk off its low-loader 4.7 m from a parked lorry could not turn on the spot for it; it gave way to a hull that
     would never move, was given a way round that began with the same turn, and stood 30 s and more; in a cleared field
     (soakfix/s7scene.cjs) a tank or a carrier beside a lorry or another tank, sent off to one side, stood all 90 s. */
  if(Math.abs(u)>(v._pivOn?.8:.25)){v._pivOn=false;sim.driverPedals(v,{speed:0,stop:true},dt);return;}
  const o=sim.hullInTheWay(v,v.x,v.y,heading+(err>0?.1:-.1),hulls);
  if(o){
   v._pivOn=false;
   const k=turnRoom(sim,v,err,hulls);
   if(!k){sim.yieldTo(v,o,path);v.speedNow=Math.abs(u);sim.driverPedals(v,{speed:0,stop:true},dt);return;}
   /* (driven as an escape, escapeFrom: straight along his line by the pursuit, his hull look on, and his way planned
      again from there) */
   const g=k>0?1:-1,c=CinderDMath.cos(heading),s=CinderDMath.sin(heading);
   v._esc={x0:v.x,y0:v.y,ux:g*c,uy:g*s,len:Math.abs(k),to:{x:v.x+c*k,y:v.y+s*k},dir:g,top:1.2,until:sim.time+4+Math.abs(k),goal:path[path.length-1]||null};
   v.reverseUntil=0;v.intent=k>0?'Pulling forward to make room to turn':'Backing to make room to turn';
   sim.driverPedals(v,{speed:0,stop:true},dt);
   return;
  }
  v._pivOn=true;
  pivot(sim,v,err,DRIVE.turn.tracked,dt,d,hulls,path);
  trackPush(sim,v,u,dt,path,b,true);
  return;
 }
 v._pivoting=false;v._pivOn=false;
 /* as before, slower with the way off the nose */
 const go     ={speed:R.speed,kappa:R.kappa,acc:R.acc};
 /* (a controlled differential turns on its radius whatever its speed, and its turn is the speed over that radius: a
    Saker turned round at a third of its pace took 70 s for it) */
 const slow=clamp(CinderDMath.cos(Math.abs(err))*1.15,tracked?.15:car.diff?.6:.3,1);
 if(slow<1)go.speed*=slow;
 /* Another hull along the way, as far as he would need to stop: slow to stop short of it; stopped by it, decide. */
 /* (as far as that takes him: before, it stopped at 16 m, short of a stop from above 9 m/s; a patrol car at 20 m/s ran
    into a parked Basilisk at 6 m/s) */
 /* (and while his brakes come on: half their time to bite, driver.ts carOf) */
 const ab=R.ab,lag=Math.abs(u)*(d.react+.5*(R.tb||.15)),far=Math.min(90,u*u/(2*ab)+lag+2.5);
 /* (squaring up to a ditch, the line he is driving, not the route's: driver.ts R.line) */
 const hit=hullAhead(sim,v,R.line||path,reverse,far,hulls,u);
 if(hit){
  /* stopped short of it by a metre and a half, after what passes while he reacts and his brakes come on */
  const room=Math.max(0,hit.at-1.5-lag),cap=Math.sqrt(2*ab*room);
  if(cap<Math.abs(go.speed)){go.speed=(reverse?-1:1)*cap;go.acc=-Math.min(ab*2,u*u/(2*Math.max(.5,room)));if(cap<Math.abs(u)*.7)go.urgent=true;}
  if(cap<.35&&Math.abs(u)<.5){
   /* (soak fix) Refused at his first metres by a hull standing beside or behind him (a delivered tank at its
      low-loader's ramp, two parked side by side) with his hull in its margin (DRIVE.margin) where he stands, so every
      way past it begins by going further in. He pulls clear along his own line first, away from it (clearRoom), and plans again
      from there. Before (soak S7, econ/1 and econu/5), he gave way to a hull that would never move, was given a way
      round that began the same way, and stood 30 s and more 'Going round the lorry'. */
   const ho=hit.o,inMargin=obbDepth(v.x,v.y,heading,(v.w||4)/2+DRIVE.margin,(v.d||2)/2+DRIVE.margin,ho.x,ho.y,ho.angle||0,(ho.w||4)/2,(ho.d||2)/2)>0;
   if(inMargin&&hit.at<=2&&!hit.ghost&&!(ho.speedNow>.25)&&!(ho.path&&ho.path.length)&&!(v._clearOf&&v._clearOf.id===ho.id&&sim.time<v._clearOf.until)){
    const k=clearRoom(sim,v,hit.o,hulls);
    if(k){
     const g=k>0?1:-1,c=CinderDMath.cos(heading),s=CinderDMath.sin(heading);
     v._clearOf={id:hit.o.id,until:sim.time+STALL.clearOf};
     v._esc={x0:v.x,y0:v.y,ux:g*c,uy:g*s,len:Math.abs(k),to:{x:v.x+c*k,y:v.y+s*k},dir:g,top:1.2,until:sim.time+4+Math.abs(k),goal:path[path.length-1]||null};
     v.reverseUntil=0;v._3pt=null;
     const nm=hit.o.aircraft?'aircraft':hit.o.transport?'lorry':(sim.vehicleClass?.(hit.o)?.name||'vehicle');
     v.intent=(k>0?'Pulling clear of the ':'Backing clear of the ')+nm;
     sim.driverPedals(v,{speed:0,stop:true},dt);
     return;
    }
   }
   sim.yieldTo(v,hit.o,path);
   v.speedNow=Math.abs(u);
   sim.driverPedals(v,{speed:0,stop:true},dt);
   return;
  }
 }else if(Math.abs(u)>.3){v.blockedBy=null;v.waitSince=null;}
 /* (the tracks 7.28) his own men in his way (hullmen.ts S.menAhead): slowed to stop two metres short of them; stood for
    them a while (S.hullMenModel.wait), he edges on at a walk and they are pushed aside, as drivers do. The wait is for
    the men in his way, whoever of them is nearest, and is over only when his way has been clear a while: kept by the
    man, it began again each time another of a section strung along his route was nearest, and a Kestrel stood 61 s of
    four minutes waiting (sk360/2), never once edging on */
 const HM=S.hullMenModel;
 if(HM&&HM.on&&S.menAhead){
  const m=S.menAhead(sim,v,R.line||path,reverse,far);
  if(m){
   const room=Math.max(0,m.at-2-lag),cap=Math.sqrt(2*ab*room);
   if(cap<.35&&!v._menWait)v._menWait={t:sim.time,seen:sim.time};
   if(v._menWait)v._menWait.seen=sim.time;
   const waited=v._menWait?sim.time-v._menWait.t:0,edge=waited>HM.wait?HM.creep:0,lim=Math.max(cap,edge);
   if(lim<Math.abs(go.speed)){go.speed=(reverse?-1:1)*lim;go.acc=-Math.min(ab*2,u*u/(2*Math.max(.5,room)));}
   if(cap<.35)v.intent=edge?'Edging on through our own men':'Waiting for our men to clear the way';
  }else if(v._menWait&&sim.time-v._menWait.seen>HM.clear)v._menWait=null;
 }
 sim.driverPedals(v,go,dt);
 trackPush(sim,v,u,dt,path,b);
};
/* On the spot, in neutral. A pivot that does not turn (a track hanging over a hole, the belly on a hump, the ends dug in)
   is felt (the hull does not come round under him): he shuffles a couple of metres on, or back if that is not clear,
   and tries again, as a driver does, the other way the next time. */
/* A turn on the spot once begun is carried on to its heading unless the new goal truly differs. Measured over five
   battles (core-3/turns.cjs, 120 s each): every new order that reversed a turn under way (a new route, or the route done
   and the front turned to the enemy) asked for a heading 124 to 180 degrees from the old, so each truly differs and is
   taken at once, as a driver takes his commander's word. Holding them for 5 s (the AI's flip-flops came back in 4.0 to
   4.8 s, those that stood stood 11.6 s or more) took the reversals inside a turn from 20 to 2 but swept 28 % more in all,
   each held turn finished and then turned back: the to and fro is the orders' (request to the main session:
   ai-vehicles.js's rocket dodge draws a new side every 2 s). What does not truly differ is a reversal asked within the
   same order: the pursuit's aim swinging behind him as he turns (sk360/2: 180 degrees, twice, on the same route). That
   is held TURN.hold seconds (asking the same heading to within TURN.same) while he goes on round to the heading he was
   turning to, and waits there. */
const TURN={hold:1,same:45*Math.PI/180,gap:.3};
S.turnModel=TURN;
function turnHeld(sim     ,v     ,err     ,order     ){
 const now=sim.time,a=v.angle||0,tgt=a+err;
 let T=v._turn;
 if(!T||now-T.last>TURN.gap||T.order!==order){T=v._turn={sgn:err>0?1:-1,tgt,last:now,pend:null,order};return err;}
 T.last=now;
 /* the same way round, nearly there, or the same heading after all: taken */
 if((err>0?1:-1)===T.sgn||Math.abs(err)<.3||Math.abs(wrap(tgt-T.tgt))<=TURN.same){T.tgt=tgt;T.pend=null;T.sgn=err>0?1:-1;return err;}
 /* the other way: once it has stood; until then on round to the old heading, and waiting there */
 if(!T.pend||Math.abs(wrap(tgt-T.pend.tgt))>TURN.same)T.pend={tgt,since:now};
 if(now-T.pend.since>=TURN.hold){T.sgn=err>0?1:-1;T.tgt=tgt;T.pend=null;return err;}
 return wrap(T.tgt-a);
}
/* Where along his own line (m, + ahead) a hull beside him leaves him room for the whole turn err: every 2 m out to 10 m
   (past a Basilisk's length beside it: his corners sweep a circle of his half diagonal, 4.2 m on a Basilisk), the way the
   turn's goal lies first; the line there clear of walls and hulls, and his hull there turned through the whole of err (a
   fifth of a radian at a time) in nothing. 0: nowhere near. */
const ROOM=[2,4,6,8,10];
function turnRoom(sim     ,v     ,err     ,hulls     ){
 const a=v.angle||0,c=CinderDMath.cos(a),s=CinderDMath.sin(a),plan=(v.navRadius||1.6)*.9,pref=CinderDMath.cos(err)>=0?1:-1;
 for(let q=0;q<2*ROOM.length;q++){
  const k=ROOM[q>>1]*(q&1?-pref:pref);
  const x=v.x+c*k,y=v.y+s*k,g=k>0?1:-1;
  if(x<4||y<4||x>sim.map.w-4||y>sim.map.h-4||sim.blocked(x,y,plan,true)||!sim.chordClear(v,{x,y},plan))continue;
  let ok=true;
  for(let j=1;j<=Math.abs(k)&&ok;j++)if(sim.hullInTheWay(v,v.x+c*j*g,v.y+s*j*g,a,hulls))ok=false;
  const n=Math.ceil(Math.abs(err)/.2);
  for(let i=1;i<=n&&ok;i++)if(sim.hullInTheWay(v,x,y,a+err*i/n,hulls))ok=false;
  if(ok)return k;
 }
 return 0;
}
/* How far along his own line (m, + ahead) he pulls clear of a standing hull o: away from it (back if it is ahead of his
   middle, else ahead), half his length and two metres (EST: his end out of its margin and a turn's worth past), the line
   clear of walls and every pose on it no further into any hull. 0: it is not clear. */
function clearRoom(sim     ,v     ,o     ,hulls     ){
 const a=v.angle||0,c=CinderDMath.cos(a),s=CinderDMath.sin(a),plan=(v.navRadius||1.6)*.9;
 const g=(o.x-v.x)*c+(o.y-v.y)*s>0?-1:1,L=(v.w||4)/2+2,x=v.x+c*g*L,y=v.y+s*g*L;
 if(x<4||y<4||x>sim.map.w-4||y>sim.map.h-4||sim.blocked(x,y,plan,true)||!sim.chordClear(v,{x,y},plan))return 0;
 for(let j=1;j<=Math.ceil(L);j++){const f=Math.min(L,j);if(sim.hullInTheWay(v,v.x+c*g*f,v.y+s*g*f,a,hulls))return 0;}
 return g*L;
}
function pivot(sim     ,v     ,err     ,yawMax     ,dt     ,d     ,hulls     ,order     ){
 err=turnHeld(sim,v,err,order);
 const Sh=v._shuf;
  if(Sh&&sim.time<Sh.until&&Math.hypot(v.x-Sh.x,v.y-Sh.y)<2.5){sim.driverPedals(v,{speed:Sh.dir*1.2,kappa:0},dt);return;}
 if(Sh)v._shuf=null;
 if(Math.abs(d.rF)<.03&&Math.abs(err)>.1&&Math.abs(d.u)<.3)v._pstall=(v._pstall||0)+dt;else v._pstall=0;
 if(v._pstall>2.5){
  v._pstall=0;
  const a=v.angle||0,c=CinderDMath.cos(a),s=CinderDMath.sin(a),reach=(v.w||4)/2+2.5;
  const clearTo=(k     )=>!sim.blocked(v.x+c*k*reach,v.y+s*k*reach,(v.navRadius||1.6)*.9,true)&&!sim.hullInTheWay(v,v.x+c*k*2.5,v.y+s*k*2.5,a,hulls);
  const pref=(v._shufN=(v._shufN||0)+1)%2?1:-1,dir=clearTo(pref)?pref:clearTo(-pref)?-pref:0;
  if(dir){v._shuf={until:sim.time+6,dir,x:v.x,y:v.y};sim.driverPedals(v,{speed:dir*1.2,kappa:0},dt);return;}
 }
 sim.driverPivot(v,err,yawMax,dt);
}
/* Pushing and not getting anywhere. On soft ground with the drive spinning: bogged, rocked out; against something
   hard: backed off and routed round.
   (soak fix) On firm ground the stall is called only once his foot has been on the floor for STALL.floorFor s and the
   hull has not come out (driver.ts pedals: breaking away, he puts it down whatever the drive's slip), and held there
   he gets himself out the other way (the escape, below), as a driver does, and his next way goes round the place that
   held him; only held at one place STALL.holds times does he call for a tow, and only if one can be sent (field-repair
   towFor): otherwise the crew try again in a while. Before (soak S6), a Basilisk in a hollow was called stuck at 3 s
   with its foot eased to 0.46-0.66 by its tracks' slip, waited for a tow that nobody sent, and stood 69 s to the end
   of the battle with the brake on; held at the moment, full throttle took it out ahead 33.5 m, another backed out 60 m,
   and big480/3's Mule (on its belly along a ditch) drove out ahead 47.7 m (soak/climbout.cjs). */
const STALL={
 floor:.9,        // the throttle that is his foot on the floor
 floorFor:2,      // s at it, the hull not moving, before he calls it a stall (EST: a converter at stall gives its most at once)
 most:8,          // s pushing at all, if his foot never got there (a limit, not the rule)
 esc:3,           // the escape: his length and this (m) the other way, straight, past the place that held him (EST)
 escSecs:12,      // ...given up after this long (s)
 holds:3,         // held this often at one place (within `near` m) before he asks for a tow
 near:8,
 retry:10,        // s before the crew try again themselves when no recovery vehicle can come (EST)
 keep:180,size:2, // a place that held him: kept s, and its size (m) for his next way round it (reinforcements.js BAD)
 slack:.25,       // m: the planner's way round a hull, the hull look's clearance and this (the route's grid)
 shortFor:20,     // s he holds short of a position another hull is on before he calls the order done (EST)
 clearOf:8        // s before he pulls clear of the same standing hull again (EST)
};
S.stallModel=STALL;
/* Stuck where he is, for now: a tow, if one can be sent (field-repair.js towFor: a tracked vehicle of his side, heavy
   enough, out of the fight); else the crew say so and try again themselves when their while is up. */
function stuckFor(sim     ,v     ,ground     ,goal     ,text     ){
 const tow=sim.towFor?sim.towFor(v):null,wait=tow?30:STALL.retry;
 v.mired={since:sim.time,until:sim.time+wait,ground,tow:!!tow};
 v.path=[];v.resumeTo=goal||null;v.resumeSet=sim.time+wait;v.repathAt=sim.time+wait;v._esc=null;
 v.intent=text+(tow?': waiting for a tow':': no recovery vehicle free, the crew will try again');
 return tow;
}
/* The place that held him, at his end the way he was pushing (where his wheels or tracks met it), remembered a few
   minutes so that his own next way goes round it (pathAroundHulls). */
function holdAt(sim     ,v     ,sg     ){
 const a=v.angle||0,reach=(v.w||4)/2,x=v.x+CinderDMath.cos(a)*reach*sg,y=v.y+CinderDMath.sin(a)*reach*sg;
 const bad=v._bad||(v._bad=[]);
 for(let i=bad.length-1;i>=0;i--)if(bad[i].until<sim.time)bad.splice(i,1);
 bad.push({x,y,w:STALL.size,d:Math.max(STALL.size,v.d||2.5),until:sim.time+STALL.keep});if(bad.length>8)bad.shift();
 const H=v._hold&&Math.hypot(v.x-v._hold.x,v.y-v._hold.y)<STALL.near?v._hold:(v._hold={n:0,x:v.x,y:v.y});
 H.n++;
 return H;
}
/* Getting himself out: the other way from where he stalled, straight, floored if need be (driver.ts breaks away the
   same way in reverse), a length and STALL.esc metres; then on, round the place that held him. Driven before the
   route he was given (v.path stays the battle's), so an order given meanwhile waits until he is out. */
/* (Verges 7.147.8) the hull up on the top he made for: the ground under both its ends no lower than z (a tail on the
   road with its nose still in the ditch is not out) */
function onTop(sim     ,v     ,z     ){
 const a=v.angle||0,f=(v.w||4.9)*.4,cx=CinderDMath.cos(a)*f,cy=CinderDMath.sin(a)*f;
 return sim.heightAt(v.x+cx,v.y+cy)>z&&sim.heightAt(v.x-cx,v.y-cy)>z;
}
function escapeFrom(sim     ,v     ,dt     ,b     ,d     ,hulls     ){
 const E=v._esc,gone=(v.x-E.x0)*E.ux+(v.y-E.y0)*E.uy;
 /* (Verges 7.147.8) out of a ditch: done at the point, or once the hull stands level on the top he made for (not by
    the distance along the line to it: backing straight along the ditch was counted as the way out, and he gave up in
    it; nor level alone: half way round, its nose still in the ditch, a Mule stood level for a moment) */
 const out=E.ditch?Math.abs(v.roll||0)<DOUT.level&&onTop(sim,v,E.zTop-DOUT.onTop):gone>=E.len-.5;
 /* (and leaning the other way now, slid onto the far face: he thinks again, from where he is: ditchOut, or his way
    across the bottom. On a 6 m road's wider ditch a Mule backed from its bottom slid onto the field side's face, rolled
    25 degrees the other way, and held its lock for the rest of the while) */
 const flip=E.ditch&&(v.roll||0)*E.lean<0&&Math.abs(v.roll||0)>DOUT.roll;
 if(flip&&v._dout)v._dout.next=0;
 if(out||flip||sim.time>E.until){
  v._esc=null;v.reversing=false;
  if(E.goal){const r=sim.pathAroundHulls(v,E.goal);if(r.length)v.path=r;}
  return false;
 }
 const u=d.u,plan=v.navRadius||1.6,to=[E.to];
 v.reversing=E.dir<0;
 const R=sim.driverRoute(v,to,{top:E.top,reverse:E.dir<0,plan,run:E.run||0,clear:(a     ,p     )=>sim.chordClear(a,p,plan)},dt);
 /* (Verges 7.147.8) out of a ditch he works the pedal and the wheel himself, as the player's hands do (driver.ts
    driverHands: the pedal held, reverse at most 0.45 of its travel, the wheel over as far as the grip uses at the speed),
    the wheel held over (E.lock, + to the left) until he is out. Not steered for the point: backing past it the bend it
    asked for slackened, and he eased off a turn that had him 28 degrees round and nearly level. Not a speed he holds:
    the spin he felt eased his foot, then put him in low range floored, every wheel spinning at five to eight times the
    ground's speed (backed by hand at half throttle the same Mule was on the road in 15 s) */
 if(E.lock&&sim.driverHands){
  const was=v.hand;v.hand={throttle:E.dir*E.pedal,steer:E.lock};
  try{sim.driverHands(v,dt);}finally{v.hand=was;}
  trackPush(sim,v,u,dt,to,b,false,E.goal);
  return true;
 }
 const go={speed:R.speed,kappa:R.kappa,acc:R.acc,run:!!E.run};
 const ab=R.ab,far=Math.min(30,u*u/(2*ab)+Math.abs(u)*d.react+2.5),hit=hullAhead(sim,v,to,E.dir<0,far,hulls,u);
 if(hit&&hit.at<1.5+Math.abs(u)*d.react){v._esc=null;v.reversing=false;sim.driverPedals(v,{speed:0,stop:true},dt);return true;}
 sim.driverPedals(v,go,dt);
 trackPush(sim,v,u,dt,to,b,false,E.goal);
 return true;
}
/* (Verges 7.147.8) OUT OF A DITCH HE LIES ALONG. A wheeled vehicle that has slid into a ditch along its length lies
   with one side's wheels up on the bank and the other's in the bottom, rolled across it; asked back up that bank at a
   slant, its uphill wheels go light and the slope turns its nose down again whatever his lock (a Mule in a lane's ditch,
   rolled 22 degrees, turned 15 degrees up on full lock and was turned back each time, its three-point turns going to
   and fro for the minute; floored on full lock it ran along the ditch at 15 m/s, its nose held straight by the bank:
   review/verges ctlprobe). A driver who knows ditches does not fight the high side: he turns down across the bottom
   and drives out over the far lip at a run, as square as his lock lets him, where the slope helps the turn (the same
   Mule so was out over the field side in 5 s), and comes back to his way across the ditch square (driver.ts squares up
   to a ditch he crosses). That way out: when he leans across a trough (`roll`, the ground beyond his low side rising
   `rise` or more within `look` m) and his way lies up the high side (`side` rad or more off his nose), not crossing it
   already, a point past the far lip a hull's half-length and a metre, `along` m on (or back, if there is no room
   ahead), driven as an escape (escapeFrom) at the pace of a run at a ditch (`top`, EST: driver.ts, a Mule wants 4 to
   5 m/s over 0.6 to 1 m). Tried `tries` times at one place (within `near` m, for `keep` s); then as before (the
   three-point turn, pushing, a tow). */
const DOUT={on:true,roll:.2,level:.08,onTop:.15,alongTol:.15,rise:.3,look:4,side:.35,along:7,top:4.5,pedalBack:1,pedalOn:.8,lockBack:1,lockOn:.5,tries:2,near:8,keep:90,secs:25,stats:{n:0}};
S.ditchOutModel=DOUT;
function ditchOut(sim     ,v     ,b     ,path     ,plan     ){
 if(!DOUT.on||!sim.heightAt||!path.length||Math.abs(v.roll||0)<DOUT.roll)return false;
 const a=v.angle||0,c=CinderDMath.cos(a),s=CinderDMath.sin(a),B=(v.d||2.2)/2,L2=(v.w||4.9)/2;
 /* (left of his nose is +r) */
 const at=(f     ,r     )=>sim.heightAt(v.x+c*f-s*r,v.y+s*f+c*r);
 const low=at(0,B)<at(0,-B)?1:-1;
 /* the trough under his low side: the lowest ground out that way, and how far the ground rises again past it */
 let zMin=Infinity,rMin=0,zMax=-Infinity,rLip=0;
 for(let r=0;r<=B+DOUT.look+1e-9;r+=.25){const z=at(0,low*r);if(z<zMin){zMin=z;rMin=r;zMax=-Infinity;}else if(z>zMax){zMax=z;rLip=r;}}
 if(!(zMax-zMin>=DOUT.rise)||rLip<=rMin)return false;
 /* and it runs along him: its bottom as low at his nose and at his tail (within `along` of it), not a ditch he is
    crossing at a slant (before, a Mule crossing a lane's ditch at 35 degrees, leaning in it, was backed out of it) */
 if(at(L2,low*rMin)>zMin+DOUT.alongTol||at(-L2,low*rMin)>zMin+DOUT.alongTol)return false;
 /* his way: the first of its points more than a length off, up the high side by `side` or more */
 let q=path[path.length-1];
 for(const p of path)if(Math.hypot(p.x-v.x,p.y-v.y)>L2*2){q=p;break;}
 const lf=(q.x-v.x)*c+(q.y-v.y)*s,lr=-(q.x-v.x)*s+(q.y-v.y)*c;
 if(!(lr*-low>0&&Math.abs(CinderDMath.atan2(lr,Math.abs(lf)))>=DOUT.side))return false;
 /* not again and again at one place */
 const K=v._dout&&sim.time-v._dout.at<DOUT.keep&&Math.hypot(v.x-v._dout.x,v.y-v._dout.y)<DOUT.near?v._dout:null;
 if(K&&(K.n>=DOUT.tries||sim.time<K.next))return false;
 /* first, backed out up the high side (the tail where his way is, a hull's half-length and a metre past his high
    wheels); else ahead over the far lip. Each clear of what the battle counts as blocked and of other hulls */
 const goal=path[path.length-1];
 /* (the top he is making for: the ground at his high wheels, or the far lip) */
 const zHigh=at(0,-low*(B+.5));
 for(const [dir,side,lat,zTop] of [[-1,-low,B+L2+1,zHigh],[1,low,rLip+L2+1,zMax]]){
  const f=dir*Math.max(DOUT.along,lat*1.2),P={x:v.x+c*f-s*side*lat,y:v.y+s*f+c*side*lat};
  if(P.x<4||P.y<4||P.x>sim.map.w-4||P.y>sim.map.h-4)continue;
  if(sim.blocked(P.x,P.y,plan,true)||sim.hullAt(v,P)||!sim.chordClear(v,P,plan))continue;
  const len=Math.hypot(P.x-v.x,P.y-v.y);
  v._esc={x0:v.x,y0:v.y,ux:(P.x-v.x)/len,uy:(P.y-v.y)/len,len,to:P,dir,top:DOUT.top,ditch:true,zTop,lean:v.roll||0,pedal:dir<0?DOUT.pedalBack:DOUT.pedalOn,lock:side*(dir<0?DOUT.lockBack:DOUT.lockOn),until:sim.time+DOUT.secs,goal:goal?{x:goal.x,y:goal.y}:null};
  const N=K||(v._dout={n:0,x:v.x,y:v.y,at:sim.time,next:0});N.n++;N.at=sim.time;N.next=sim.time+DOUT.secs+2;
  v._3pt=null;v.reverseUntil=0;v.pushing=0;v._floorT=0;
  v.intent=dir<0?'In the ditch: backing out of it':'In the ditch: across it and out the far side';
  DOUT.stats.n++;
  return true;
 }
 return false;
}
function trackPush(sim     ,v     ,u     ,dt     ,path     ,b     ,pivot      ,goalIs      ){
 const C=v.ctl;
 if(!C)return;
 /* Pushing: his foot on the throttle, or eased back for the spin he feels (driver.ts pedals, d.spinning: on soft ground
    he eases it as far as the pedal's bite and a twentieth of the rest, 0.22 of its travel, and keeps it there wanting to
    go), and off the brake. Before, only a throttle over 0.3 counted, and an eased foot never got there: the airfield's
    tug, bogged in the damp loam beside a taxiway with two wheels half a metre down, stood with its route the rest of the
    day, its wheels turning at 0.2-0.3 m/s and the hull at 0.01-0.03, never rocked out, never called bogged, its route
    never given back for the field to send it again (cable 7.24's long check; tools/audit/cable-probe.cjs) */
 const D=v._dv,trying=((C.throttle||0)>.3||!!(D&&D.spinning))&&!(C.brake>.1);
 if(trying&&Math.abs(u)<.25&&!pivot){v.pushing=(v.pushing||0)+dt;if(C.throttle>=STALL.floor)v._floorT=(v._floorT||0)+dt;}
 else if(Math.abs(u)>.6){v.pushing=0;v._floorT=0;if(v._mire&&Math.hypot(v.x-v._mire.x,v.y-v._mire.y)>6)v._mire=null;}
 /* (not before his breakaway push has had its time: driver.ts pedals gives more after half a second held, up to iHeld at
    2 m/s^2 a second. Before, he gave up at 1.4 s with it at 1.8 of its 5, and a 3-tonner at a kerb his wheels mount at
    a crawl backed off from it again and again, review-core-3/hcarry.cjs) */
 const DM=globalThis.CinderDriver.model,stuckT=Math.max(DRIVE.stuckRepath,.5+DM.iHeld/2);
 if(!(v.pushing>stuckT)||sim.time<(v.repathAt||0))return;
 const goal=goalIs||path[path.length-1]||v.resumeTo;
 /* soft ground under it, and the drive spinning */
 let sink=0,soil=0,spin=0,n=0;
 for(const W of b.wheels){if(!W.on||!W.g)continue;sink+=W.g.sink||0;soil+=W.g.rr||0;n++;}
 sink=n?sink/n:0;soil=n?soil/n:0;
 if(b.tracks)for(const Tk of b.tracks)spin=Math.max(spin,Math.abs(Tk.w*Tk.r-u));
 else for(const W of b.wheels)if(W.on)spin=Math.max(spin,Math.abs(W.w*W.r-u));
 const where=sim.groundKindAt?sim.groundKindAt(v.x,v.y):'soft ground';
 const a=(v.angle||0)+(v.reversing?Math.PI:0);
 const back={x:clamp(v.x-CinderDMath.cos(a)*5,4,sim.map.w-4),y:clamp(v.y-CinderDMath.sin(a)*5,4,sim.map.h-4)};
 /* (soft: sunk in, or the soil's own resistance a tenth of the weight or more; the driver's foot keeps the spin down, so
    a bogged vehicle need not be spinning) */
 const bog=(sink>.04||soil>.08)&&(spin>.8||soil>.08);
 /* (firm: his foot on the floor long enough first, the breakaway's whole push; a limit if it never got there) */
 if(!bog&&!((v._floorT||0)>=STALL.floorFor||v.pushing>STALL.most))return;
 v.pushing=0;v._floorT=0;
 if(bog){
  const M=v._mire||(v._mire={n:0,x:v.x,y:v.y,since:sim.time});
  M.n++;
  if(M.n>3){
   /* three times and no further: it waits for a tow if one can come (and tries again in a while: the ground may have
      given) */
   M.n=0;
   stuckFor(sim,v,where,goal,'Bogged in the '+where);
   /* (said once a place, M: it goes on trying, every half minute or so, and once an eased foot counted as trying the
      base's bogged lorries, bowsers and crash tender said it 246 times in an afternoon) */
   if(!M.said){M.said=true;sim.log&&sim.log('VEHICLE',(sim.vehicleClass?sim.vehicleClass(v).name:'A vehicle')+' is bogged in the '+where+'.');}
   return;
  }
  /* back out along its own ruts (the other way from where it stalled: forward if it stalled backing), then on again.
     (soak fix) Driven as an escape, before the route (escapeFrom). Before, the point was the other way but the gear was
     always reverse: a Mule stalled backing out of a ditch was told to reverse towards a point ahead of it, and turned
     its tail to it on full lock, three times, and called for a tow (big480/3) */
  const sgb=v.reversing?-1:1;
  if(!sim.blocked(back.x,back.y,v.navRadius||1.6,true)&&!sim.hullAt(v,back)){
   v._esc={x0:v.x,y0:v.y,ux:-CinderDMath.cos(a),uy:-CinderDMath.sin(a),len:5,to:back,dir:-sgb,top:1.2,until:sim.time+6,goal:goal||null};
   v.reverseUntil=0;v._3pt=null;v.resumeTo=null;v.repathAt=sim.time+3.5;
  }else{v.path=[back];v.resumeTo=goal||null;v.resumeSet=sim.time;v.reverseUntil=sgb>0?sim.time+3:0;v.repathAt=sim.time+3.5;}
  v.intent='Bogged in the '+where+': rocking it out';
  return;
 }
 v.repathAt=sim.time+DRIVE.repathEvery;
 /* Held at a wall he could not carry across (driver.ts read one under his nose this last second: the far side of a ditch
    deeper than his clearance, a bank): he backs off straight for a run at it, far enough to come back at the speed it
    wants and a quarter again each time (driver.ts reads v._run), three times; then as below. */
 const dw=v._dv&&v._dv.wall;
 if(dw&&sim.time-dw.at<1&&dw.s0<(v.w||4)/2+4){
  const Rn=v._run&&sim.time-v._run.at<90?v._run:(v._run={n:0,at:sim.time,until:0});
  if(Rn.n<3){
   Rn.n++;Rn.at=sim.time;Rn.until=sim.time+40;
   /* (the run: to the speed it wants at a quarter of a g, EST, and two metres; no faster than the vehicle can go, and
      driver.ts lets the run pass the pace it was given, up to that) */
   const want=Math.min(dw.v*(1+.25*Rn.n),.9*globalThis.CinderDriver.carOf(b).vMax),runL=clamp(want*want/(2*.25*9.81)+2,4,16);
   const bk={x:clamp(v.x-CinderDMath.cos(a)*runL,4,sim.map.w-4),y:clamp(v.y-CinderDMath.sin(a)*runL,4,sim.map.h-4)};
   if(!sim.blocked(bk.x,bk.y,v.navRadius||1.6,true)&&!sim.hullAt(v,bk)){
    v.path=[bk];v.resumeTo=goal||null;v.resumeSet=sim.time;v.reverseUntil=sim.time+runL/1.2+3;v.repathAt=sim.time+runL/1.2+4;
    v.intent=dw.hollow?'Backing off for a run at the ditch':'Backing off for a run at the bank';
    return;
   }
  }else if(dw.hollow){
   /* three runs and still held there: it calls for a tow, as a bogged one does (field-repair.js answers v.mired), if one
      can come, and tries again in a while (held at a bank or a step, not in anything, he goes round as below) */
   Rn.n=0;
   stuckFor(sim,v,'ditch',goal,'Stuck in the ditch');
   sim.log&&sim.log('VEHICLE',(sim.vehicleClass?sim.vehicleClass(v).name:'A vehicle')+' is stuck in a ditch.');
   return;
  }
 }
 /* Held by something hard, or in a ditch he lies along or a hollow he cannot climb out of ahead (no wall in his reading,
    which runs up its side at a slant): he gets himself out the other way, straight, his length and STALL.esc metres
    (escapeFrom), and goes on round the place that held him. Before, in a ditch he waited for a tow at once (soak S6).
    Held at one place STALL.holds times, the other way too: a tow if one can come, else he tries again in a while. */
 const sg=v.reversing?-1:1,H=holdAt(sim,v,sg),inD=inDitch(sim,v,globalThis.CinderDriver.carOf(b));
 if(H.n>=STALL.holds){
  H.n=0;
  stuckFor(sim,v,inD?'ditch':'stuck',goal,inD?'Stuck in the ditch':'Stuck fast');
  /* (said once a place, H, as a bogged one is) */
  if(!H.said){H.said=true;sim.log&&sim.log('VEHICLE',(sim.vehicleClass?sim.vehicleClass(v).name:'A vehicle')+(inD?' is stuck in a ditch.':' is stuck fast.'));}
  return;
 }
 const plan=v.navRadius||1.6,cls=sim.vehicleClass?sim.vehicleClass(v):{speed:2},ux=-CinderDMath.cos(a),uy=-CinderDMath.sin(a);
 for(const L of [(v.w||4)+STALL.esc,((v.w||4)+STALL.esc)/2]){
  const p={x:clamp(v.x+ux*L,4,sim.map.w-4),y:clamp(v.y+uy*L,4,sim.map.h-4)};
  if(sim.blocked(p.x,p.y,plan,true)||sim.hullAt(v,p)||!sim.chordClear(v,p,plan))continue;
  v._esc={x0:v.x,y0:v.y,ux,uy,len:Math.hypot(p.x-v.x,p.y-v.y),to:p,dir:-sg,top:Math.max(1,(cls.speed||2)*DRIVE.reverseSpeed),until:sim.time+STALL.escSecs,goal:goal||null};
  v.reverseUntil=0;v._3pt=null;v.resumeTo=null;
  v.intent=inD?(sg>0?'Stuck in the ditch: backing out the way he came':'Stuck in the ditch: driving out ahead'):(sg>0?'Backing off: something in the way':'Pulling forward: something behind');
  return;
 }
 const route=goal?sim.pathAroundHulls(v,goal):[];
 if(route.length)v.path=route;
 else{v.path=[];v.intent='Blocked: no way through for a vehicle';}
}

/* How near another hull must be to where he was going for it to be on it: their longer halves and a metre. */
const shortR=(v     ,o     )=>Math.max(o.w||4,o.d||2)/2+Math.max(v.w||4,v.d||2)/2+1;
/* Another hull in the way. */
P.yieldTo=function(v     ,o     ,path     ){
 v.speedNow=0;
 if(v.blockedBy!==o.id){v.blockedBy=o.id;v.waitSince=this.time;}
 const waited=this.time-v.waitSince;
 /* A way round that does not get it past, twice over: the two of them are in each other's way
    and planning round each other at the same moment. One backs off a length — whichever has
    waited longest — and that unblocks both. */
 if(waited>DRIVE.yield[1]*2.6+jitter(v)*2&&!(v.reverseUntil>this.time)){
  /* Away from the way it was going: forward if it was backing into him. */
  const a=(v.angle||0)+(v.reversing?Math.PI:0),back={x:clamp(v.x-CinderDMath.cos(a)*6,4,this.map.w-4),y:clamp(v.y-CinderDMath.sin(a)*6,4,this.map.h-4)};
  if(!this.blocked(back.x,back.y,v.navRadius||1.6,true)&&!this.hullAt(v,back)){
   const goal=path[path.length-1];
   v.path=[back];v.resumeTo=goal||null;v.resumeSet=this.time;v.reverseUntil=this.time+3;v.waitSince=this.time;v.repathAt=this.time+3;
   v.intent='Backing off to let the other vehicle by';
   return;
  }
 }
 const goal=path[path.length-1];
 const name=o.aircraft?'aircraft':o.transport?'lorry':o.hp<=0||o.knockedOut||o.destroyed?'wreck':(this.vehicleClass?.(o)?.name||'vehicle');
 /* Where he was going is where the other one is: as close as he is going to get. */
 if(goal&&Math.hypot(goal.x-o.x,goal.y-o.y)<shortR(v,o)&&
    Math.hypot(goal.x-v.x,goal.y-v.y)<DRIVE.arrivedShort){
  /* (the chassis 7.26, soak fix) On bodies he keeps the order and holds where he is (driveBody, v._short) until the
     other is off it, or for STALL.shortFor s, as a crew short of a position wait to be told where else, and then says
     so (the order done, as before). Emptied at once, the route was the battle's to give again, and it did, every think
     (ai-vehicles.js vehicleGo), and he drove up to it and stopped short again (soak S8: landing-bn/3, a Saker sixteen
     times in 20 s) */
  if(onChassis(this)&&v._ch){v._short={o,x:goal.x,y:goal.y,until:this.time+STALL.shortFor,name};v.blockedBy=null;v.waitSince=null;v.intent='Short of the position: the '+name+' is on it';return;}
  v.path=[];v.blockedBy=null;v.waitSince=null;
  v.intent='Short of the position: the '+name+' is on it';
  return;
 }
 /* One of ours parked in the way pulls over, which is what a driver does when another of his own
    is trying to get by. Leaving it to the one behind to find a way round a long hull in a tight
    place is what boxed tanks in beside parked Mules. */
 if(waited>.6&&this.askToMakeWay(v,o))return;
 const moving=(o.speedNow||0)>.25||(o.path&&o.path.length&&!(o.hp<=0));
 const patience=DRIVE.yield[0]+(DRIVE.yield[1]-DRIVE.yield[0])*jitter(v);
 if(moving&&waited<patience){
  if(waited>.8)v.intent='Waiting for the '+name+' to pass';
  return;
 }
 if(this.time<(v.repathAt||0))return;
 v.repathAt=this.time+DRIVE.repathEvery*(1+jitter(v)*.5);
 const route=goal?this.pathAroundHulls(v,goal):[];
 if(route.length){v.path=route;v.intent='Going round the '+name;return;}
 /* No way round, and not close enough to call it arrived. Back off a length and try again:
    whichever of two vehicles nose to nose does this first unblocks both. */
 const a=(v.angle||0)+(v.reversing?Math.PI:0),back={x:clamp(v.x-CinderDMath.cos(a)*6,4,this.map.w-4),y:clamp(v.y-CinderDMath.sin(a)*6,4,this.map.h-4)};
 if(!this.blocked(back.x,back.y,v.navRadius||1.6,true)&&!this.hullAt(v,back)){
  v.path=[{x:back.x,y:back.y}];v.resumeTo=goal||null;v.resumeSet=this.time;v.reverseUntil=this.time+2.5;
  v.intent='Backing off: the '+name+' is in the way';
 }else{v.path=[];v.intent='Boxed in by the '+name;}
};

P.askToMakeWay=function(v     ,o     ){
 if(o.team!==v.team||!o.vehicle||o.hp<=0||o.knockedOut||o.destroyed||o.derelict)return false;
 if(this.time<(o.makingWayUntil||0))return !!(o.path&&o.path.length);
 if(o.path&&o.path.length)return false;                 // going somewhere already
 /* Twice. If pulling over twice has not let him by, it is not going to. */
 if(v.askedWay&&v.askedWay.id===o.id&&v.askedWay.n>=2&&this.time-v.askedWay.at<40)return false;
 v.askedWay=v.askedWay&&v.askedWay.id===o.id&&this.time-v.askedWay.at<40?{id:o.id,n:v.askedWay.n+1,at:this.time}:{id:o.id,n:1,at:this.time};
 if(this.vehicleMobility&&this.vehicleMobility(o)<=0)return false;
 const a=v.angle||0,px=-CinderDMath.sin(a),py=CinderDMath.cos(a),fx=CinderDMath.cos(a),fy=CinderDMath.sin(a);
 const side=((o.x-v.x)*px+(o.y-v.y)*py)>=0?1:-1;
 const ahead=(v.path||[]).slice(0,30);
 for(const s of [side,-side])for(const len of [8,13]){
  const p={x:clamp(o.x+px*s*len+fx*3,5,this.map.w-5),y:clamp(o.y+py*s*len+fy*3,5,this.map.h-5)};
  if(this.blocked(Math.round(p.x),Math.round(p.y),o.navRadius||1.6,true)||this.hullAt(o,p))continue;
  if(ahead.some((q     )=>Math.hypot(q.x-p.x,q.y-p.y)<Math.max(v.w||4,v.d||2)))continue;   // not onto his route
  const route=this.pathAroundHulls(o,p);
  if(!route.length)continue;
  o.path=route;o.makingWayUntil=this.time+10;o.nextPlan=Math.max(o.nextPlan||0,this.time+14);
  o.intent='Pulling over to let the '+(this.vehicleClass?.(v)?.name||'vehicle')+' by';
  v.intent='Waiting for the '+(this.vehicleClass?.(o)?.name||'vehicle')+' to pull over';
  return true;
 }
 return false;
};

/* Vehicles generated on top of each other are put on ground of their own before anybody drives:
   the generator places a hull clear of buildings (crew.js), not clear of the next hull. */
P.separateHulls=function(){
 const hs=(this.vehicles||[]).filter((v     )=>!v.editorRemoved&&v.hp>0);
 for(let i=1;i<hs.length;i++){
  const v=hs[i];
  const clash=()=>hs.slice(0,i).some((o     )=>obbOverlap(v.x,v.y,v.angle||0,(v.w||4)/2+DRIVE.margin,(v.d||2)/2+DRIVE.margin,o.x,o.y,o.angle||0,(o.w||4)/2,(o.d||2)/2));
  if(!clash())continue;
  const x0=v.x,y0=v.y;let placed=false;
  for(let ring=4;ring<=24&&!placed;ring+=2)for(let k=0;k<12&&!placed;k++){
   const a=k/12*Math.PI*2;
   v.x=clamp(x0+CinderDMath.cos(a)*ring,6,this.map.w-6);v.y=clamp(y0+CinderDMath.sin(a)*ring,6,this.map.h-6);
   if(!this.blocked(v.x,v.y,v.navRadius||1.6,true)&&!clash())placed=true;
  }
  if(!placed){v.x=x0;v.y=y0;}
  else v.path=[];
 }
};
})();
