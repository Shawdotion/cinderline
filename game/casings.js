/* GENERATED from src/casings.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Cartridge cases.

   Every round fired in this simulation leaves a case, and until now every one of them vanished
   at the muzzle. They are worth having for one reason that is not decoration: brass on the
   ground is a record of where somebody fought. A machine gun position that has been in action
   for four minutes has three hundred cases around it in a heap on one side, and you can see
   from across the street which side of the wall the gunner was lying on and roughly how long he
   was there. Nothing else in the presentation says that.

   The physics is deliberately small. A case leaves the ejection port at two to four metres a
   second, at right angles to the bore and a little upwards, tumbling; it travels a metre or two,
   hits the ground, bounces once badly because it is an irregular brass tube, and stops. That is
   the whole model, and it is enough, because the interesting part is not the flight — it is the
   heap that builds up.

   Rifles and machine guns eject. A coaxial gun does not, because its cases go into a bag inside
   the turret, which is the point of a coaxial gun. A pintle gunner standing in a hatch showers
   them down the side of the vehicle.

   Everything here runs on its own random stream. Where a case bounces cannot be allowed to move
   the battle by one draw. */
(function(){
'use strict';
const {Simulation:S,clamp}=CinderSim,P=S.prototype;
const shoot=P.shoot,setup=P.setup,step=P.step;

const CASE={
 max:900,                    // resting cases kept; the oldest go first
 live:220,                   // in the air at once
 eject:[2.2,4.2],            // m/s out of the port
 rise:[.6,2.1],              // m/s upward: it comes out slightly up as well as sideways
 angle:[1.25,1.85],          // radians right of the bore — about 70 to 105 degrees
 bounce:.32,                 // how much of the vertical it keeps off hard ground
 friction:.55,
 /* Case length in metres, which is all the renderer needs to size it. */
 size:{'5.56':.045,'7.62':.051,'12.7':.099,'9':.019,'40':.053,'default':.048},
 /* A fired case is hot and bright; brass dulls in a couple of minutes. */
 shine:90
};
S.casingModel=CASE;

P.casingRandom=function(){
 this._caseSeed??=((this.operationSeed||this.seed||1)^0x2c1b3c6d)>>>0;
 this._caseSeed=(Math.imul(this._caseSeed,1664525)+1013904223)>>>0;
 return this._caseSeed/4294967296;
};
const pick=(sim     ,[a,b]     )=>a+sim.casingRandom()*(b-a);
/* (One gun 7.375) The guns that do not throw their case out to the right: a PKM's port is in the left of its receiver, an
   RPD's in the bottom of it (their belts stay whole, so no link goes with the case). */
const WAY     ={pkm:'left',rpd:'down'};

function calibre(w     ){
 if(!w||!w.caliber)return 'default';
 const m=String(w.caliber).match(/^([\d.]+)/);
 if(!m)return 'default';
 const mm=Number(m[1]);
 return mm>=40?'40':mm>=12?'12.7':mm>=7?'7.62':mm>=9?'9':mm>=5?'5.56':'default';
}
/* (the kick 7.37.4) A case's own length, from its gun's calibre as the weapons table writes it, bore by case in mm
   ('7.62x51 mm', '30×173 mm'): the second number. A 30 mm chain gun's case is 17.3 cm, where the bucket above made it the
   12.7's 9.9. None given: the bucket. */
function caseLength(w     ){
 const m=w&&w.caliber?String(w.caliber).match(/[x×]\s*([\d.]+)/):null;
 const mm=m?Number(m[1]):NaN;
 return mm>5&&mm<700?mm/1000:null;
}
/* (the kick 7.37.4) Where a case leaves its gun and which way it goes, from where the battle keeps the gun (gunlay.ts):
     A ROOF OR DOOR GUN   out of its receiver's port, just behind where its barrel meets it (the muzzle less its reach),
                          thrown to its right, square to its bore and a little forward or back, as before.
     A VEHICLE'S OWN      a turret's automatic gun (the Falconet): out of a port in the turret's right cheek beside the gun,
     AUTOMATIC GUN        thrown to the right and a little forward (EST: the chain gun's feed throws its empties clear of
                          the hull, so they fall beside it rather than on its deck).
   Before, every vehicle's case started a quarter of a metre from the hull's middle, at the class's muzzle height. Null where
   the gun is not known: the old way. */
function portOf(sim     ,u     ){
 if(u.mountShooter||u.mount){
  const v=sim.mountHost?sim.mountHost(u):null;
  if(!v||!sim.mountMuzzle)return null;
  const O=sim.mountMuzzle(v,u),r=(O.r||.65)+.12;
  return{x:O.x-O.ax*r,y:O.y-O.ay*r,z:O.z-O.az*r,fx:O.ax,fy:O.ay,out:0};
 }
 if(u.vehicle&&sim.gunMount){
  const G=sim.gunMount(u),hl=Math.hypot(G.ax,G.ay)||1,fx=G.ax/hl,fy=G.ay/hl,rx=-fy,ry=fx;
  const side=(sim.vehicleClass?(sim.vehicleClass(u).turretD||1.7):1.7)*.5;
  return{x:G.x+rx*side+fx*.15,y:G.y+ry*side+fy*.15,z:G.z-.05,fx,fy,out:.35};
 }
 return null;
}
/* What a falling case lands on: the ground, or a hull's roof or a turret's top where it is over one (each vehicle's box
   and its turret's, square on its heading; their slopes are not read). */
function floorAt(sim     ,x     ,y     ){
 let z=sim.heightAt?.(x,y)||0,deck=false;
 for(const v of sim.vehicles||[]){
  if(v.editorRemoved||v.departed||!v.w)continue;
  const dx=x-v.x,dy=y-v.y;if(dx*dx+dy*dy>v.w*v.w)continue;
  const a=v.angle||0,c=CinderDMath.cos(a),s=CinderDMath.sin(a),lx=dx*c+dy*s,ly=-dx*s+dy*c;
  if(Math.abs(lx)>v.w/2||Math.abs(ly)>v.d/2)continue;
  const g=sim.heightAt?.(v.x,v.y)||0,cls=sim.vehicleClass?sim.vehicleClass(v):{};
  let top=g+(v.h||2)-.5;
  if(cls.turretW&&cls.turretH&&!cls.wheeled){
   const ta=(v.turretAngle??a)-a,tc=CinderDMath.cos(ta),ts=CinderDMath.sin(ta),tx=lx*tc+ly*ts,ty=-lx*ts+ly*tc;
   if(Math.abs(tx)<cls.turretW/2&&Math.abs(ty)<cls.turretD/2)top=g+(cls.turretZ??(v.h-.45))+cls.turretH;
  }
  if(top>z){z=top;deck=true;}
 }
 return{z,deck};
}

/* ---- ejection --------------------------------------------------------------------------------- */

P.ejectCase=function(u     ,spec     ){
 if(!this.casings)this.casings=[];
 /* A coaxial gun's cases stay in the turret. */
 if(u.mountShooter&&u.kind==='coax')return null;
 /* A gun loaded one round at a time with a combustible case — a tank's 120 mm — leaves a stub
    in the breech and nothing on the ground, so it does not appear here. Autocannon do. */
 if(u.vehicle&&spec&&spec.magazine<=1)return null;
 const live=this.casings.filter((c     )=>!c.rest).length;
 if(live>=CASE.live)return null;

 /* A bearing that is not a number produces a case that is not anywhere. Guarded rather than
    assumed: a shooter's angle comes from several layers and only one of them is this file's
    business. */
 const bore=[u.bearing,u.turretAngle,u.angle].find(a=>Number.isFinite(a))??0;
 const way=WAY[u.weaponId];
 const side=bore+pick(this,CASE.angle)*(u.ejectLeft||way==='left'?-1:1);
 const speed=pick(this,CASE.eject);
 const z=(this.heightAt?.(u.x,u.y)||0)+
  (u.mountShooter?(u.muzzleZ||2.4):u.vehicle?(u.muzzleZ||2):u.posture==='prone'?.3:u.posture==='crouch'?.85:1.15);
 const c={
  x:u.x+CinderDMath.cos(side)*.25,y:u.y+CinderDMath.sin(side)*.25,z,
  vx:CinderDMath.cos(side)*speed,vy:CinderDMath.sin(side)*speed,vz:pick(this,CASE.rise),
  spin:(this.casingRandom()-.5)*14,
  angle:this.casingRandom()*Math.PI*2,
  size:spec&&spec.caseLen||caseLength(spec)||CASE.size[calibre(spec)]||CASE.size.default,   // a pistol's own case (pistols.js)
  born:this.time,rest:false,bounced:0,
  by:u.id   // whose gun it left (the drawing starts it at that gun's port)
 };
 /* (the kick 7.37.4) a gun on a vehicle: out of its own port (portOf), the same angle and speed drawn above */
 const P0=(u.vehicle||u.mountShooter||u.mount)?portOf(this,u):null;
 if(P0){
  /* the angle drawn off the bore to its right (or left): its bore (fx, fy) turned by it, as `side` is turned above */
  const ang=side-bore,ca=CinderDMath.cos(ang),sa=CinderDMath.sin(ang),ex=P0.fx*ca-P0.fy*sa,ey=P0.fy*ca+P0.fx*sa;
  c.x=P0.x+ex*P0.out;c.y=P0.y+ey*P0.out;c.z=P0.z;c.vx=ex*speed;c.vy=ey*speed;
 }
 /* (Their fire) A gun fed from a belt pushes its empty case out of the bottom of its receiver, and the link that held the
    round out of its right side: the case drops, a little out (a quarter of the speed it would be thrown with), and the
    link goes out to the right at what the case would have had, and a little up (EST, as the belt-fed guns these echo do).
    A link is steel, half a 7.62 mm case's length and scaled with the round by the cube root of its charge (a .50's
    4.1 cm). They lie together beside the gun: a gunner's position is marked by brass and links. A coax's go into its
    bag with the cases (above). */
 if(way==='down'&&!P0&&!(spec&&spec.belt)){c.vx*=.25;c.vy*=.25;c.vz=-pick(this,[.2,.9]);}
 if(spec&&spec.belt&&!P0?.out){
  const lx=c.vx,ly=c.vy;
  c.vx*=.25;c.vy*=.25;c.vz=-pick(this,[.2,.9]);
  if(live+1<CASE.live)this.casings.push({...c,vx:lx,vy:ly,vz:pick(this,[.4,1.4]),spin:(this.casingRandom()-.5)*20,angle:this.casingRandom()*Math.PI*2,
   size:.024*CinderDMath.exp(CinderDMath.ln((spec.charge||.00295)/.00295)/3),link:true});
 }
 this.casings.push(c);
 return c;
};

/* One case per round that actually left the barrel. `shots` is the simulation's own counter,
   so a burst of six produces six cases and a misfire produces none, without this file needing
   to know anything about rates of fire. */
P.shoot=function(u     ,target     ){
 const before=this.stats?this.stats.shots:0;
 const out=shoot.call(this,u,target);
 if(!this.stats||this.stats.shots===before)return out;
 if(!u||u.zombie)return out;
 const fired=this.stats.shots-before;
 const spec=this.weaponSpec?this.weaponSpec(u):null;
 /* A shotgun and a launcher do not throw brass about: one is hand-cycled and the other has no
    case at all. */
 if(spec&&(spec.pellets||spec.kind==='rocket'||u.weapon==='AT'))return out;
 /* ...and a revolver keeps its empties in the cylinder until it is opened (pistols.js). */
 if(spec&&spec.revolver)return out;
 for(let i=0;i<Math.min(fired,8);i++)this.ejectCase(u,spec);
 return out;
};

/* ---- flight ------------------------------------------------------------------------------------ */

P.stepCasings=function(dt     ){
 if(!this.casings||!this.casings.length||dt<=0)return;
 let gone=false;
 for(const c of this.casings){
  if(c.rest)continue;
  c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;
  c.vz-=9.81*dt;
  c.angle+=c.spin*dt;
  /* (the kick 7.37.4) the ground, or the steel of a hull or turret it is over: off a vehicle's gun a case may come down on
     its roof, and rings off it */
  const F=floorAt(this,c.x,c.y),ground=F.z;
  if(c.z>ground)continue;
  c.z=ground;
  /* One bad bounce and then it lies still. Brass does not roll far: it is a tube with a rim on
     one end and it goes over sideways. */
  if(c.bounced<1&&Math.abs(c.vz)>.7){
   c.bounced++;
   c.vz=Math.abs(c.vz)*CASE.bounce;
   c.vx*=CASE.friction;c.vy*=CASE.friction;
   c.spin*=.6;
   continue;
  }
  /* (one that comes to rest on a vehicle would ride on it, which is not kept: it goes, as if it had slid off out of
     sight) */
  if(F.deck){c.gone=true;gone=true;continue;}
  c.rest=true;c.vx=c.vy=c.vz=0;c.restAt=this.time;
 }
 if(gone)this.casings=this.casings.filter((c     )=>!c.gone);
 /* The heap is capped. The oldest resting cases go first, which is the right eviction: what
    matters is that the position somebody is firing from NOW is marked. */
 if(this.casings.length>CASE.max){
  const drop=this.casings.length-CASE.max;
  let removed=0;
  this.casings=this.casings.filter((c     )=>{
   if(removed<drop&&c.rest){removed++;return false;}
   return true;
  });
 }
};

P.setup=function(){setup.call(this);this.casings=[];};
P.step=function(dt     ){
 if(this.result)return;
 step.call(this,dt);
 this.stepCasings(dt);
};
})();

/* ------------------------------------------------------------------ drawing
   Called from the decal pass, so brass lies under the men rather than over them. Uses the
   page's project()/ctx, exactly as casualty-fx.js does. */
function drawCasings(){
 if(typeof sim==='undefined'||!sim.casings||!sim.casings.length)return;
 const k=scale();
 if(k<2.2)return;                                     // a case is 5 cm; below this it is noise
 const M=CinderSim.Simulation.casingModel;
 for(let i=0;i<sim.casings.length;i++){
  const c=sim.casings[i];
  const p=project(c.x,c.y,c.z-(sim.heightAt?.(c.x,c.y)||0));
  if(p.x<-20||p.y<-20||p.x>W+20||p.y>H+20)continue;
  const age=sim.time-(c.restAt??c.born);
  /* Fresh brass catches the light; after a minute or two it is a dull speck. */
  const bright=Math.max(0,1-age/M.shine);
  ctx.globalAlpha=c.rest?.55+bright*.35:.9;
  ctx.fillStyle=bright>.5?'#d9b566':'#9c8551';
  const len=Math.max(1,c.size*k*(c.rest?1:1.25));
  ctx.save();
  ctx.translate(p.x,p.y);
  ctx.rotate(c.rest?c.angle:c.angle*1.7);
  ctx.fillRect(-len/2,-Math.max(.7,len*.28)/2,len,Math.max(.7,len*.28));
  ctx.restore();
 }
 ctx.globalAlpha=1;
}
