/* GENERATED from src/drone-flight.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Drones 5.0 — flown, not slid; a camera that looks somewhere; a picture that has to get home.

   Until now a drone went where it was going at its speed in a straight line, turned on the spot, and saw everything
   round it within its reach, whichever way it faced and whatever was in the way. Three things here:

     THE FLYING. A multirotor goes by tilting: nose down to go, nose up to stop, banked into a turn, and tilted into
     its own drag to hold a speed. Each kind has the acceleration, the turn and the tilt of the real thing — a
     commercial quad's five metres a second per second and twenty-odd degrees at cruise, a bomber's slow way with a
     load slung under it, a racing FPV's two g and more and forty-odd degrees forward at thirty metres a second. It
     slows to arrive rather than stopping dead, and it overshoots what it cannot turn for. An FPV diving on a man who
     moves leads him; one that comes in too fast to make the turn goes into the ground where it was going, not into
     him, and into a wall or a roof that was in the way.

     THE CAMERA. A reconnaissance quad's camera hangs on a gimbal that holds it level under the airframe, laid on the
     ground its pilot is looking at — and he pans it, round and round the place he was sent to watch. A bomber looks
     ahead for something and then straight down at it. An FPV's camera is fixed to the frame, tilted up thirty
     degrees, so that at speed, nose down, it looks ahead. What a drone finds is what is in its picture: inside its
     lens's field, and not behind a roof from where it is — not everything round it in every direction.

     THE LINK. The picture comes home by radio to the crew's antenna, in a straight line. A drone low behind the
     houses has roofs between it and the mast, and an analogue FPV's video breaks up there — at the bottom of its
     dive, where it is needed most — and a pilot flying through snow on his goggles misses by more. A jammer near it
     is worse again. A fibre-optic one has a picture all the way in. The link, 0 to 1, is what the drone's-eye view
     shows as interference (drone-view.js).

   Figures: a commercial quad cruises at 13 m/s and accelerates at about 5 m/s², its camera some 70° across; a heavy
   bomber hexacopter, 11 m/s and 3–4 m/s²; a seven-inch FPV with a warhead 30 m/s, 20 m/s² and more, a lens of about
   120° tilted up 30°; a small fixed-wing banks to turn at about 6 m/s². Plausible values chosen to order these things
   correctly against one another, not measurements. Nothing here draws anything. */
(function(){
'use strict';
const {Simulation:S,clamp}=CinderSim,P=S.prototype;
const DR=S.droneModel;if(!DR)return;

const FLY     ={
 /* acc: m/s² it can change its way by; yaw: rad/s it turns its nose; tilt: the most it leans; cruise: the lean that
    holds it at its kind's speed against its drag; climb: m/s up or down. cam: its field (rad, across the cone),
    whether a gimbal holds it, how fast the pilot pans it, and for a fixed camera how far it is tilted up. */
 isr: {acc:5,  yaw:1.6,tilt:.6, cruise:.42,climb:5, cam:{fov:1.2, gimbal:true,slew:1.2,scan:{r:28,period:26}}},
 drop:{acc:3.5,yaw:1.1,tilt:.45,cruise:.35,climb:4, cam:{fov:1.35,gimbal:true,slew:1,ahead:55}},
 fpv: {acc:22, yaw:4.5,tilt:1.1,cruise:.78,climb:14,cam:{fov:2.1, uptilt:.52}},
 wing:{acc:6,  yaw:.45,tilt:.6, cruise:.1, climb:3, cam:{fov:.95,gimbal:true,slew:.6}}
};
/* The link: what a roof between it and the mast leaves of the picture, and a jammer near it; how often it is worked
   out; how fast what the pilot sees follows it; how much wider a strike goes with no picture at all. */
const LINK={blocked:.3,jammed:.45,every:.25,smooth:.35,miss:2.2};
/* Roofs: how high one can be, over the ground the man is standing on, for the search for one in the way. */
const OCC={top:9};
S.droneFlightModel={FLY,LINK,OCC};

const G=9.81;
const ground=(sim     ,x     ,y     )=>sim.heightAt?sim.heightAt(clamp(x,0,sim.map.w),clamp(y,0,sim.map.h)):0;
function wrap(a     ){while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;}

/* Its nose round to where it is going, and how it is leaning: into the acceleration, and into its own drag. */
function attitude(d     ,F     ,ax     ,ay     ,dt     ,cruise     ){
 const sp=Math.hypot(d.vx,d.vy);
 if(sp>.6)d.heading=(d.heading||0)+clamp(wrap(CinderDMath.atan2(d.vy,d.vx)-(d.heading||0)),-F.yaw*dt,F.yaw*dt);
 const c=CinderDMath.cos(d.heading||0),s=CinderDMath.sin(d.heading||0);
 const k=G*CinderDMath.tan(F.cruise)/Math.max(1,cruise*cruise);
 const vf=d.vx*c+d.vy*s,vs=-d.vx*s+d.vy*c;
 const tf=ax*c+ay*s+k*vf*Math.abs(vf),ts=-ax*s+ay*c+k*vs*Math.abs(vs);
 /* A multirotor's attitude loop is quick, not instant. Nose down is negative; the right-hand side down positive. */
 const a=Math.min(1,dt*8);
 d.pitch=clamp((d.pitch||0)+(-CinderDMath.atan2(tf,G)-(d.pitch||0))*a,-F.tilt,F.tilt);
 d.roll=clamp((d.roll||0)+(CinderDMath.atan2(ts,G)-(d.roll||0))*a,-F.tilt,F.tilt);
}

/* drones.js's steer(), flown: towards `to` at up to `speed`, slowing to arrive; returns how far it still has to go. */
S.droneFly=function(d     ,to     ,speed     ,dt     ,alt     ){
 const F=FLY[d.kind]||FLY.isr,K=DR.kinds[d.kind]||{};
 if(d.vx==null){d.vx=CinderDMath.cos(d.heading||0)*(d.speed||0);d.vy=CinderDMath.sin(d.heading||0)*(d.speed||0);}
 const dx=to.x-d.x,dy=to.y-d.y,h=Math.hypot(dx,dy),step=Math.max(dt,1e-3);
 const want=Math.min(speed,Math.sqrt(2*F.acc*.7*h));
 const tx=h>.05?dx/h*want:0,ty=h>.05?dy/h*want:0;
 let ax=(tx-d.vx)/step,ay=(ty-d.vy)/step;
 const am=Math.hypot(ax,ay);if(am>F.acc){ax*=F.acc/am;ay*=F.acc/am;}
 d.vx+=ax*dt;d.vy+=ay*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;
 attitude(d,F,ax,ay,dt,K.speed||speed);
 if(alt!=null){d.vz=clamp((alt-d.z)*.9,-F.climb,F.climb);d.z+=d.vz*dt;}
 d.speed=Math.hypot(d.vx,d.vy);
 return Math.hypot(to.x-d.x,to.y-d.y);
};

/* The dive (drones.js STRIKE and TERMINAL): at the point where he will be, flown with what it can pull. Returns true
   when it has reached him; goes off itself where it is when it meets the ground, a wall or a roof first. */
S.droneDive=function(sim     ,d     ,t     ,aimZ     ,speed     ,dt     ){
 const F=FLY[d.kind]||FLY.fpv;
 if(d.vx==null){d.vx=CinderDMath.cos(d.heading||0)*(d.speed||0);d.vy=CinderDMath.sin(d.heading||0)*(d.speed||0);}
 d.vz??=0;
 /* His way, from where he was a moment ago: the pilot leads him by it. */
 const tr=d.lead&&d.lead.id===(t.unit?t.unit.id:t.veh?t.veh.id:null)?d.lead:(d.lead={id:t.unit?t.unit.id:t.veh?t.veh.id:null,x:t.x,y:t.y,vx:0,vy:0,at:sim.time});
 const el=sim.time-tr.at;
 if(el>=.2){tr.vx+=((t.x-tr.x)/el-tr.vx)*.5;tr.vy+=((t.y-tr.y)/el-tr.vy)*.5;tr.x=t.x;tr.y=t.y;tr.at=sim.time;}
 const L0=Math.hypot(t.x-d.x,t.y-d.y,aimZ-d.z);
 const tgo=Math.min(4,L0/Math.max(5,speed));
 const px=t.x+tr.vx*tgo,py=t.y+tr.vy*tgo;
 /* Over the roofs: on the way in it keeps above them, and a dive whose straight line to him goes through a house
    is flown over it first — up, and down onto him steeply from above, the way a pilot clears the street. */
 const gt=ground(sim,t.x,t.y),over=gt+OCC.top+2;
 let az0=aimZ;
 if(d.state!=='TERMINAL')az0=Math.max(aimZ,over);
 else if(sim.time>=(d.clearAt||0)){d.clearAt=sim.time+.2;d.blocked=lineBlocked(sim,d.x,d.y,d.z,t.x,t.y,aimZ);}
 if(d.state==='TERMINAL'&&d.blocked)az0=Math.max(aimZ,over+2);
 const dx=px-d.x,dy=py-d.y,dz=az0-d.z,L=Math.hypot(dx,dy,dz)||1,step=Math.max(dt,1e-3);
 let wx=dx/L*speed,wy=dy/L*speed,wz=dz/L*speed;
 /* Off the ground by the houses it went up from, it climbs out over the roofs first, and only then goes. */
 const gh=ground(sim,d.x,d.y);
 if(d.state!=='TERMINAL'&&d.z<gh+OCC.top+1){const k=Math.hypot(wx,wy)||1,f=.25*speed/k;wx*=f;wy*=f;wz=F.climb;}
 let ax=(wx-d.vx)/step,ay=(wy-d.vy)/step,az=(wz-d.vz)/step;
 const am=Math.hypot(ax,ay,az),lim=F.acc*1.15;if(am>lim){ax*=lim/am;ay*=lim/am;az*=lim/am;}
 d.vx+=ax*dt;d.vy+=ay*dt;d.vz+=az*dt;
 d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;
 attitude(d,F,ax,ay,dt,DR.kinds[d.kind].speed);
 /* Down the dive, an FPV's nose is pointed where it is going. */
 const sp=Math.hypot(d.vx,d.vy);
 if(d.kind==='fpv')d.pitch=clamp(Math.min(d.pitch,CinderDMath.atan2(d.vz,Math.max(.1,sp))),-F.tilt-.4,F.tilt);
 d.speed=Math.hypot(sp,d.vz);
 if(Math.hypot(t.x-d.x,t.y-d.y,aimZ-d.z)<1.6)return true;
 const g=ground(sim,d.x,d.y),off=Math.hypot(t.x-d.x,t.y-d.y);
 const b=sim.buildingAt?sim.buildingAt(d.x,d.y):null;
 const into=d.z<=g+.25||b&&d.z<=g+(b.top||3.6);
 if(!into)return false;
 /* In through his window or his door is a hit; anything else is a miss, where it went in. */
 if(off<(b?3:2))return true;
 sim.drones.stats[d.team].missed=(sim.drones.stats[d.team].missed||0)+1;
 sim.droneDetonate(d,{x:d.x,y:d.y,z:Math.max(g+.2,d.z)},null);
 return false;
};

/* ---- the camera ------------------------------------------------------------------------------------------- */
/* Where its pilot has it pointed, and where that is on the ground. A gimbal is panned at the rate he can work it. */
S.droneCamera=function(sim     ,d     ,dt     ){
 const F=FLY[d.kind];if(!F)return;
 const C=F.cam,c=d.cam||(d.cam={yaw:d.heading||0,pitch:-.6,roll:0,fov:C.fov,look:null});
 c.fov=C.fov;
 if(!C.gimbal){
  c.yaw=d.heading||0;c.pitch=clamp((d.pitch||0)+C.uptilt,-1.5,1.2);c.roll=d.roll||0;c.look=null;
  return;
 }
 let p;
 if(d.kind==='isr'){
  /* Round the place it was sent to watch, slowly, a figure that covers it; on the way there, ahead. */
  const w=d.watch||d.home,near=Math.hypot(w.x-d.x,w.y-d.y)<140;
  if(near&&(d.state==='STATION'||d.state==='TRANSIT')){
   const a=(sim.time+(d.seed%97))*2*Math.PI/C.scan.period;
   p={x:w.x+CinderDMath.cos(a)*C.scan.r,y:w.y+CinderDMath.sin(a*.7)*C.scan.r};
  }else p={x:d.x+CinderDMath.cos(d.heading||0)*90,y:d.y+CinderDMath.sin(d.heading||0)*90};
 }else if(d.kind==='drop'){
  const t=(d.state==='APPROACH'||d.state==='HOVER')&&d.target&&sim.droneTrack?sim.droneTrack(d):null;
  p=t?{x:t.x,y:t.y}:{x:d.x+CinderDMath.cos(d.heading||0)*C.ahead,y:d.y+CinderDMath.sin(d.heading||0)*C.ahead};
 }else p={x:sim.map.w/2,y:sim.map.h/2};
 const gz=ground(sim,p.x,p.y),h=Math.hypot(p.x-d.x,p.y-d.y);
 const wy=h>.5?CinderDMath.atan2(p.y-d.y,p.x-d.x):c.yaw,wp=-CinderDMath.atan2(d.z-gz,Math.max(.5,h));
 const s=C.slew*dt;
 c.yaw+=clamp(wrap(wy-c.yaw),-s,s);c.pitch+=clamp(wp-c.pitch,-s,s);c.roll=0;c.look=p;
};
/* Is he in its picture: inside the lens's field, and with no roof between them. */
S.droneSees=function(sim     ,d     ,v     ){
 const c=d.cam;if(!c)return true;
 const g=ground(sim,v.x,v.y),tz=g+(v.posture==='prone'?.3:v.posture==='crouch'?.9:1.3);
 const dx=v.x-d.x,dy=v.y-d.y,dz=tz-d.z,L=Math.hypot(dx,dy,dz)||1,cp=CinderDMath.cos(c.pitch);
 if((dx*cp*CinderDMath.cos(c.yaw)+dy*cp*CinderDMath.sin(c.yaw)+dz*CinderDMath.sin(c.pitch))/L<CinderDMath.cos(c.fov/2))return false;
 return!S.droneHidden(sim,d.x,d.y,d.z,v.x,v.y,tz,g);
};
/* A roof between a point on the ground (bx, by, at height bz over sea level, on ground g) and one in the air. Only
   the stretch next to him matters: further along, the line is over the highest roof there is. A building he is
   inside is droneCover's business, and a courtyard is open to the sky. */
S.droneHidden=function(sim     ,ax     ,ay     ,az     ,bx     ,by     ,bz     ,g     ){
 const bs=sim.buildings;if(!bs||!bs.length)return false;
 const hx=ax-bx,hy=ay-by,H=Math.hypot(hx,hy);if(H<.3)return false;
 const rise=(az-bz)/H;if(rise<=0)return false;
 const smax=Math.min(H,Math.max(0,(g+OCC.top-bz)/rise));if(smax<.2)return false;
 const ux=hx/H,uy=hy/H,ex=bx+ux*smax,ey=by+uy*smax;
 const x0=Math.min(bx,ex),x1=Math.max(bx,ex),y0=Math.min(by,ey),y1=Math.max(by,ey);
 for(const b of bs){
  if(b.roofless||b.ruined)continue;
  const hw=b.w/2,hd=b.d/2;
  if(b.x+hw<x0||b.x-hw>x1||b.y+hd<y0||b.y-hd>y1)continue;
  if(Math.abs(bx-b.x)<hw&&Math.abs(by-b.y)<hd)continue;
  let t0=0,t1=smax;
  if(Math.abs(ux)<1e-9){if(bx<b.x-hw||bx>b.x+hw)continue;}
  else{let a=(b.x-hw-bx)/ux,c=(b.x+hw-bx)/ux;if(a>c){const k=a;a=c;c=k;}t0=Math.max(t0,a);t1=Math.min(t1,c);}
  if(Math.abs(uy)<1e-9){if(by<b.y-hd||by>b.y+hd)continue;}
  else{let a=(b.y-hd-by)/uy,c=(b.y+hd-by)/uy;if(a>c){const k=a;a=c;c=k;}t0=Math.max(t0,a);t1=Math.min(t1,c);}
  if(t0>t1)continue;
  if(bz+rise*t0<ground(sim,b.x,b.y)+(b.top||3.6))return true;
 }
 return false;
};

/* ---- the link ---------------------------------------------------------------------------------------------- */
/* Between two points in the air: a roof or a wall in the way of the straight line. A mast stands above the roof
   of the building it is put up from, so that building is not in its way (`from` true). */
function lineBlocked(sim     ,ax     ,ay     ,az     ,bx     ,by     ,bz     ,from      ){
 const bs=sim.buildings;if(!bs||!bs.length)return false;
 const hx=bx-ax,hy=by-ay,H=Math.hypot(hx,hy);if(H<.5)return false;
 const ux=hx/H,uy=hy/H,rise=(bz-az)/H;
 const x0=Math.min(ax,bx),x1=Math.max(ax,bx),y0=Math.min(ay,by),y1=Math.max(ay,by);
 for(const b of bs){
  if(b.roofless||b.ruined)continue;
  const hw=b.w/2,hd=b.d/2;
  if(b.x+hw<x0||b.x-hw>x1||b.y+hd<y0||b.y-hd>y1)continue;
  if(from&&Math.abs(ax-b.x)<hw&&Math.abs(ay-b.y)<hd)continue;
  let t0=0,t1=H;
  if(Math.abs(ux)<1e-9){if(ax<b.x-hw||ax>b.x+hw)continue;}
  else{let a=(b.x-hw-ax)/ux,c=(b.x+hw-ax)/ux;if(a>c){const k=a;a=c;c=k;}t0=Math.max(t0,a);t1=Math.min(t1,c);}
  if(Math.abs(uy)<1e-9){if(ay<b.y-hd||ay>b.y+hd)continue;}
  else{let a=(b.y-hd-ay)/uy,c=(b.y+hd-ay)/uy;if(a>c){const k=a;a=c;c=k;}t0=Math.max(t0,a);t1=Math.min(t1,c);}
  if(t0>t1)continue;
  const top=ground(sim,b.x,b.y)+(b.top||3.6);
  if(Math.min(az+rise*t0,az+rise*t1)<top)return true;
 }
 return false;
}
S.droneLinkStep=function(sim     ,d     ){
 if(sim.time<(d.linkAt||0))return;
 d.linkAt=sim.time+LINK.every;
 let q=1;
 if(!d.fiber){
  const c=d.crew&&sim.droneCrews?sim.droneCrews.find((x     )=>x.id===d.crew):null;
  if(c&&c.antenna){
   const mast=(S.droneCrewModel&&S.droneCrewModel.mast&&S.droneCrewModel.mast.h)||4;
   const under=sim.buildingAt?sim.buildingAt(c.antenna.x,c.antenna.y):null;
   const top=ground(sim,c.antenna.x,c.antenna.y)+Math.max(mast,under?(under.top||3.6)+1.5:0);
   if(lineBlocked(sim,c.antenna.x,c.antenna.y,top,d.x,d.y,d.z,true))q*=LINK.blocked;
  }
  if(sim.droneJammed&&sim.droneJammed(d))q*=LINK.jammed;
 }
 d.link=d.link==null?q:d.link+(q-d.link)*LINK.smooth;
};
/* How much wider a strike goes on what is left of the picture. */
S.droneMissScale=(d     )=>d&&d.kind==='fpv'?1+(1-(d.link??1))*LINK.miss:1;

const baseStep=P.stepDrone;
P.stepDrone=function(d     ,dt     ){
 baseStep.call(this,d,dt);
 if(d.state==='GONE'||d.state==='DOWN'||d.state==='RELOAD')return;
 S.droneCamera(this,d,dt);
 S.droneLinkStep(this,d);
};
})();
