/* GENERATED from src/drive.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Headquarters 4.9 — a vehicle in the player's hands.

   Every vehicle in the game was driven by its driver: a route, pure pursuit along it, a heading that turns at a
   rate, acceleration and braking, other hulls solid (vehicle-drive.js). The player could tell it where to go and
   watch it get there. Now he can sit in the seat.

     THE PEDALS    W is the throttle and S the brake, and held at a stand S is reverse; SPACE is the handbrake.
                   A lorry gathers speed like a lorry and stops like one: the same acceleration and braking the
                   simulation's own drivers have.
     THE WHEEL     A and D. A wheeled vehicle steers only while it rolls, and the faster it rolls the tighter it
                   turns, up to what its wheels allow; a tracked one turns on the spot.
     THE ROAD      On a made road a wheeled vehicle goes at road speed; off it, at what the ground lets its
                   wheels do (the class's own off-road share). Tracks care less.
     WHAT IT HITS  Walls, buildings and other hulls are solid, as they are for every driver: the vehicle stops
                   against them. A man in the way steps out of it, as he does for anybody's vehicle.
     THE CREW      A vehicle with nobody able in the driver's seat does not move however hard the pedal is
                   pressed, and one the damage model has immobilised does not either.

   Input is input, like an order: nothing here draws on the battle's random stream. The keys are drive-control.js;
   this is the vehicle. Figures: road speeds of the order of forty kilometres an hour for a lorry or a utility
   vehicle and thirty for a tracked carrier; not a handling model of any real vehicle. */
(function(){
'use strict';
const SIM=typeof CinderSim!=='undefined'?CinderSim:null;if(!SIM)return;
const {Simulation:S,clamp}=SIM,P=S.prototype;
const baseDrive=P.driveVehicle;
if(!baseDrive)return;

const HAND={
 /* Road speed against the class's tactical speed (the pace its driver keeps in a fight). */
 road:{wheeled:2.8,tracked:2.1},
 /* Off a road, of road speed, where the class does not say. */
 offRoad:{wheeled:.6,tracked:.85},
 /* The tightest a wheeled vehicle turns, as a turning radius in metres, and the speed at which it reaches its
    full rate of turn. */
 radius:{lorry:9,wheeled:6.5},
 fullTurnAt:3,
 handbrake:7,          // m/s² with the handbrake on
 bump:.25              // of its speed it keeps, backwards, when it runs into something
};
S.handDriveModel=HAND;

/* On a made road: within half its width of the line of one. */
P.onRoad=function(x     ,y     ){
 /* A grown town's window has hundreds of streets (town-raise.js): they are asked through a bucket index of their
    segments, each by the same test as below, so the answer is the same. */
 if(this.roads&&this.roads.length>24&&this.roadSegmentIndex){
  const X=this.roadSegmentIndex(),f=(s     )=>{const dx=s.bx-s.ax,dy=s.by-s.ay,l2=dx*dx+dy*dy||1;
   const t=clamp(((x-s.ax)*dx+(y-s.ay)*dy)/l2,0,1),px=s.ax+dx*t-x,py=s.ay+dy*t-y;return px*px+py*py<=s.half*s.half;};
  return X.I?X.I.any(X.segs,x-.5,y-.5,x+.5,y+.5,f):X.segs.some(f);
 }
 for(const r of this.roads||[]){
  const pts=r.points;if(!pts||pts.length<2)continue;
  for(let i=0;i+1<pts.length;i++){
   const [ax,ay]=pts[i],[bx,by]=pts[i+1],dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy||1;
   const t=clamp(((x-ax)*dx+(y-ay)*dy)/l2,0,1),px=ax+dx*t-x,py=ay+dy*t-y;
   if(px*px+py*py<=((r.width||6)/2)**2)return true;
  }
 }
 return false;
};

P.takeWheel=function(v     ){
 if(!v||!v.vehicle||v.hp<=0||v.destroyed||v.knockedOut||v.editorRemoved||v.departed)return false;
 v.handDriven=true;v.hand={throttle:0,steer:0,brake:0,handbrake:0};
 v.path=[];v.resumeTo=null;v.reverseUntil=0;v.speedNow=v.speedNow||0;
 v.intent='Driven by the player';
 return true;
};
P.leaveWheel=function(v     ){
 if(!v)return;
 v.handDriven=false;v.hand=null;v.path=[];
 v.intent='Stopped where it was left';
};
P.driveVehicle=function(v     ,dt     ){
 if(v&&v.handDriven&&v.hand)return this.handDrive(v,dt);
 return baseDrive.call(this,v,dt);
};
/* What a driver's speed is allowed to be, here, in this vehicle. */
P.handTopSpeed=function(v     ){
 const cls=this.vehicleClass?this.vehicleClass(v):{speed:2};
 const tracked=!cls.wheeled;
 const road=(cls.speed||2)*(tracked?HAND.road.tracked:HAND.road.wheeled);
 const mob=this.vehicleMobility?this.vehicleMobility(v):1;
 const off=cls.offRoad??(tracked?HAND.offRoad.tracked:HAND.offRoad.wheeled);
 return road*mob*(this.onRoad(v.x,v.y)?1:(tracked?Math.max(off,HAND.offRoad.tracked):off));
};
P.handDrive=function(v     ,dt     ){
 if(dt<=0)return;
 /* (the chassis 7.26) A vehicle that is a body: the keys are its pedals and its wheel (driver.ts driverHands). */
 if(S.drivesOnChassis&&S.drivesOnChassis(this)&&S.drivableBody(this,v))return handBody(this,v,dt);
 const D=S.driveModel,H=v.hand,cls=this.vehicleClass?this.vehicleClass(v):{speed:2};
 const tracked=!cls.wheeled;
 v._driven=true;
 const able=(this.vehicleMobility?this.vehicleMobility(v):1)>0&&(!this.vehicleDriven||this.vehicleDriven(v));
 let s=v.speedNow||0;              // signed: forward positive
 if(v.handReverse)s=-Math.abs(s);
 const top=able?this.handTopSpeed(v):0;
 const acc=tracked?D.accel.tracked:D.accel.wheeled;
 /* The pedals. S brakes a vehicle going forward, and backs one at a stand. */
 const thr=clamp(H.throttle||0,-1,1);
 let want=0;
 if(thr>0)want=top*thr;
 else if(thr<0)want=s>.3?0:-top*D.reverseSpeed*-thr;
 if(!able)want=0;
 const braking=(thr<0&&s>.3)||(thr>0&&s<-.3)||H.handbrake;
 const dec=H.handbrake?HAND.handbrake:D.brake;
 if(braking)s=s>0?Math.max(0,s-dec*dt):Math.min(0,s+dec*dt);
 else if(want>s)s=Math.min(want,s+acc*dt*(s<0?D.brake/acc:1));
 else if(want<s)s=Math.max(want,s-(want===0?D.brake*.35:acc)*dt);
 /* The wheel. */
 const st=clamp(H.steer||0,-1,1);
 let turn=0;
 if(tracked){
  const rate=D.turn.tracked*(Math.abs(s)>top*.6?.6:1);
  turn=st*rate*dt*(s<-.05?-1:1);
 }else{
  const R=cls.lorry?HAND.radius.lorry:HAND.radius.wheeled;
  turn=st*Math.min(Math.abs(s)/R,D.turn.wheeled*clamp(Math.abs(s)/HAND.fullTurnAt,0,1)*1.6)*dt*Math.sign(s||0);
 }
 const heading=(v.angle||0)+turn;
 const nx=v.x+CinderDMath.cos(heading)*s*dt,ny=v.y+CinderDMath.sin(heading)*s*dt;
 const r=(v.navRadius||1.6)*.9;
 const hull=this.hullInTheWay?this.hullInTheWay(v,nx,ny,heading):null;
 const wall=!hull&&this.blocked(nx,ny,r,true)&&!this.blocked(v.x,v.y,r,true);
 const edge=nx<3||ny<3||nx>this.map.w-3||ny>this.map.h-3;
 if(hull||wall||edge){
  /* It stops against it, with a jolt back. */
  if(Math.abs(s)>2.5&&this.time-(v._bumpedAt??-9)>1.5){v._bumpedAt=this.time;this.log&&this.log('DRIVING',(cls.name||'The vehicle')+' ran into '+(hull?(hull&&hull.aircraft?'an aircraft':'another vehicle'):edge?'the edge of the ground':'a wall')+' at '+Math.round(Math.abs(s)*3.6)+' km/h.');}
  s=-s*HAND.bump;
  if(!this.hullInTheWay||!this.hullInTheWay(v,v.x,v.y,heading))v.angle=heading;
 }else{v.angle=heading;v.x=nx;v.y=ny;}
 v.speedNow=Math.abs(s);v.handReverse=s<0;v.reversing=s<0;
 v.speedSigned=s;
 v.path=[];
 if(v.turretAngle!==undefined&&!(cls.guns||[]).length)v.turretAngle=v.angle;
};
/* (the chassis 7.26) The player's hands on a body: the keys to its pedals and its wheel (driver.ts driverHands: the throttle
   and the brake pressed in as a foot presses them, the wheel turned at a hand's rate and to no more lock than the grip
   can use at speed, reverse once it is stopped). Walls and other hulls are solid in the chassis's ground module; what is
   left here is the ground's edge, which is the battle's and not a wall, so the driver is stopped short of it, and the
   log's line when the vehicle has run into something (the speed it lost in a step). */
function handBody(sim     ,v     ,dt     ){
 const cls=sim.vehicleClass?sim.vehicleClass(v):{speed:2};
 v._driven=true;
 const H=v.hand;
 H.able=(sim.vehicleMobility?sim.vehicleMobility(v):1)>0&&(!sim.vehicleDriven||sim.vehicleDriven(v));
 const d=sim.driverHands(v,dt);
 if(!d)return;
 const u=d.u,C=v.ctl,a=v.angle||0,ca=CinderDMath.cos(a),sa=CinderDMath.sin(a);
 /* the ground's edge: nothing lies past it, and the vehicle is stopped short of it */
 const px=v.x+ca*u*1.5,py=v.y+sa*u*1.5,m=4;
 if(C&&(px<m||py<m||px>sim.map.w-m||py>sim.map.h-m)){C.throttle=0;C.brake=Math.max(C.brake||0,.7);
  if(Math.abs(u)>2.5&&sim.time-(v._bumpedAt??-9)>1.5){v._bumpedAt=sim.time;sim.log&&sim.log('DRIVING',(cls.name||'The vehicle')+' was brought up at the edge of the ground.');}}
 /* run into something: the speed it lost in a step, more than its brakes could take */
 const was=v._handU;
 if(was!=null&&Math.abs(was)-Math.abs(u)>2&&Math.abs(was)>2.5&&sim.time-(v._bumpedAt??-9)>1.5){
  v._bumpedAt=sim.time;
  const sg=was>0?1:-1,hx=v.x+ca*sg*((v.w||4)/2+.6),hy=v.y+sa*sg*((v.w||4)/2+.6);
  const hull=sim.hullInTheWay?sim.hullInTheWay(v,v.x+ca*sg*.8,v.y+sa*sg*.8,a):null;
  const what=hull?(hull.aircraft?'an aircraft':'another vehicle'):sim.blocked(hx,hy,.5,true)?'a wall':'something';
  sim.log&&sim.log('DRIVING',(cls.name||'The vehicle')+' ran into '+what+' at '+Math.round(Math.abs(was)*3.6)+' km/h.');
 }
 v._handU=u;
 v.speedNow=Math.abs(u);v.handReverse=u<0;v.reversing=u<-.05;v.speedSigned=u;
 v.path=[];
 if(v.turretAngle!==undefined&&!(cls.guns||[]).length)v.turretAngle=v.angle;
}
})();
