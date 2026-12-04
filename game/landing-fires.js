/* GENERATED from src/landing-fires.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Shores 5.9 — the fire that covers a landing, and the things that go in ahead of the men or over their heads.

   A landing's doctrine (seaborne.js) says what it has; this is what each does, timed from the moment the first boats
   are expected to touch down — which is what every fire plan of every landing was timed from:

     THE BOMBERS        heavy bombs on the defences in the last minutes before the boats arrive. At Omaha the
                        bomb-aimers, under cloud and afraid of hitting the boats, held their release for seconds
                        and the bombs fell a mile inland. Here they are aimed at the defended belt and fall wide,
                        mostly long — over the defence, among the villages — which is where most of them fell.
     THE ROCKET SHIPS   a ripple of a thousand rockets from a converted tank lighter a few hundred metres out, in the
                        last half minute before the ramps go down: a beaten zone across the dunes, none of it aimed
                        at anything, some of it short into the surf. What it does is keep heads down at the one
                        moment it matters.
     THE AIRCRAFT       strafing along the top of the beach as the first wave touches (the Pacific's carrier
                        aircraft did it on every landing from Saipan on): a line of strikes the length of a run,
                        and every man near it flat.
     THE GUN CRAFT      support craft close inshore — a gun boat with 40 millimetre guns, a lighter with a field gun
                        on it — firing over open sights at whatever they see firing, from before the touchdown to
                        long after; quicker on and lighter than the destroyers further out (landing.js).
     PRECISION          a guided bomb or rocket onto every position that has been found, before the touchdown, and
                        onto every position seen firing afterwards, as the strikes come round — not on anything
                        inside the danger distance of our own men.
     LOITERING MUNITIONS  a swarm over the shore, each waiting for something to fire and diving on it: the
                        sensor-to-shooter loop the next landing is built on.
     HELICOPTERS        a section to a helicopter, in from the sea low and fast, onto the ground behind the beach,
                        out of the doors and away. Shot at all the way in, and a machine gun is what brings one down.
     UNCREWED BOATS     decoys running in fast and weaving, to draw the fire and show where it comes from; breachers
                        that stop at the water's edge and fire a line charge up the beach — a hundred metres of
                        explosive hose that clears a lane through the mines, the wire and the obstacles.
     THE GAP TEAMS      engineers who land with the first waves and blow lanes through the obstacles on the foreshore
                        before the rising tide covers them: a charge on each obstacle in their lane, everybody back,
                        and all of it at once. The later waves' craft come in through the lanes they leave; where the
                        teams were killed, the craft come in over obstacles under the water.

   Figures are from the operation orders and after-action accounts, scaled to the game's beach and compressed with its
   time; plausible, not measured. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const BEACH=S.beachModel;if(!BEACH||!S.landingDoctrines)return;

const FIRES     ={
 /* The bombers see their target or they do not. Under cloud, afraid of hitting the boats coming in, the bomb-aimers at
    Omaha held their release for seconds and the bombs fell a mile and more inland; at Utah, lower and under a clearer
    sky, they fell on the beach defences. Clear, the error is tens of metres and long; overcast, everything is long. */
 bombers:{window:[-48,-30],scale:3.4,aimBand:[12,90],error:55,long:35,tof:[1.5,3],overcast:.55,overcastLong:[160,420]},
 /* A rocket ship's ripple drenches a zone a hundred metres deep from a few hundred metres out, and a third of it falls
    short — onto the beach, into the surf. */
 rockets:{window:[-34,-10],scale:1.05,band:[-4,95],across:14,short:.32,tof:[1.2,2.2]},
 strafe:{window:[-24,12],length:60,hits:14,gap:.08,scale:.16,band:[1,12]},
 gunCraft:{from:-25,every:[5,9],burst:[2,3],scale:.34,cep:4,danger:26,fresh:30,band:[0,70]},
 precision:{pre:[-46,-12],scale:2.4,cep:3,danger:40,again:[25,45],per:6,fresh:25},
 loiter:{per:10,react:[5,14],scale:.45,cep:1.2,danger:12},
 /* the lifts' spots (lz) and how fast the wave's timing reckons one comes in from the sea (speed, m/s; seaborne.ts). (One
    fleet 7.194) What flies them, hits them and brings them down is the battle's (rotors.ts): the point of 7.107 that slid
    in at 42 m/s and was brought down by a die thrown for each man in range is gone, with its hit points and its rates. */
 heli:{speed:42,lz:{near:[45,120],clear:7,keepFrom:45}},
 usv:{weave:[3,6],lineCharge:{length:[85,105],width:8,fuse:[5,8],blastEvery:9,scale:.85}},
 /* Counter-battery, by the landing's era: the chance that a mission the defence fires gives its tubes away (the flash
    seen from the ships and the spotting aircraft in 1944; sound-ranged in the Cold War; tracked back on radar to where it
    came from now, or seen by a drone), how long after it fires the fleet's or the strike's answer arrives, how long it
    keeps them quiet (dug in, dead, or moving to another position), and the chance it has destroyed part of them for
    good — half of what they had left. */
 counter:{'1944':{find:.25,delay:[70,150],quiet:[150,360],kill:.3},cold:{find:.3,delay:[60,120],quiet:[150,360],kill:.35},
  present:{find:.65,delay:[25,50],quiet:[240,480],kill:.5},now:{find:.5,delay:[30,80],quiet:[200,420],kill:.45},
  next:{find:.7,delay:[15,35],quiet:[240,480],kill:.55}},
 gap:{lane:8,rig:[10,16],wait:150,clear:24,fuse:8,scale:.6,drown:.8}
};
S.landingFiresModel=FIRES;

const fireLog=(sim     ,text     )=>{const Lg=sim.landing;(Lg.fireLog??=[]).unshift({t:Math.round(sim.time),text});Lg.fireLog.length=Math.min(Lg.fireLog.length,8);sim.log('FIRE PLAN',text);};
const shell=(sim     ,x     ,y     ,at     ,scale     ,kind     ,team      )=>{(sim.incoming??=[]).push({x:clamp(x,1,sim.map.w-1),y:clamp(y,1,sim.map.h-1),at,team:team??0,kind:kind||'gun',scale,mission:null,whistleAt:at-1.2,whistled:false,landing:true});};
const gauss=(r     )=>Math.sqrt(-2*CinderDMath.ln(Math.max(1e-9,r())))*CinderDMath.cos(2*Math.PI*r());

/* ---- the plan ------------------------------------------------------------------------------------------------ */

/* Everything timed off the touchdown — H-hour, by the table (seaborne.js), which the battle opens fifty seconds before:
   the windows above are seconds from it — written into a list of things to do, done as their times come. */
P.planFires=function(){
 const Lg=this.landing,D=this.landingDoctrine();if(!D)return;
 const T=Lg.touchdown,F=D.fires,n=this.beachSectors||1,SH=this.beachSectorH||BEACH.h,r=()=>this.random();
 const cover=(y     )=>this.beachCover(y);
 Lg.firePlan=[];
 const at=(w     ,f     )=>Math.max(2,T+w[0]+(w[1]-w[0])*f);
 if(F.bombers){
  const B=FIRES.bombers,cloud=r()<B.overcast;
  const long=cloud?B.overcastLong[0]+r()*(B.overcastLong[1]-B.overcastLong[0]):B.long;
  Lg.bomberCloud=cloud;
  for(let k=0;k<n;k++)for(let i=0;i<F.bombers;i++){
   const y=k*SH+r()*SH,x=cover(y)+B.aimBand[0]+r()*(B.aimBand[1]-B.aimBand[0])+long+gauss(r)*B.error;
   if(x>this.map.w+30)continue;
   Lg.firePlan.push({t:at(B.window,r()),kind:'bomb',x,y:y+gauss(r)*B.error*.6});
  }
  Lg.firePlan.push({t:at(B.window,0),kind:'say',text:cloud?'The bombers are over, above the cloud: their bombs are falling far inland.':'The bombers are over the beach.'});
 }
 if(F.rockets){
  const R=FIRES.rockets;
  for(let k=0;k<n;k++)for(let i=0;i<F.rockets;i++){
   const y=k*SH+r()*SH,short=r()<R.short;
   const x=short?this.shoreLine(y)-10+r()*25:cover(y)+R.band[0]+r()*(R.band[1]-R.band[0])+gauss(r)*R.across*.4;
   Lg.firePlan.push({t:at(R.window,r()),kind:'rocket',x,y});
  }
  Lg.firePlan.push({t:at(R.window,0),kind:'say',text:'The rocket ships fire: a ripple of rockets across the dunes.'});
 }
 if(F.strafe){
  const A=FIRES.strafe;
  for(let k=0;k<n;k++)for(let i=0;i<F.strafe;i++){
   const y0=k*SH+r()*(SH-A.length),x0=cover(y0)+A.band[0]+r()*(A.band[1]-A.band[0]),t=at(A.window,(i+r()*.5)/F.strafe);
   for(let j=0;j<A.hits;j++){const y=y0+j*A.length/A.hits;Lg.firePlan.push({t:t+j*A.gap,kind:'strafe',x:cover(y)+(x0-cover(y0))+gauss(r)*1.5,y});}
  }
  Lg.firePlan.push({t:at(A.window,0),kind:'say',text:'Aircraft strafing the top of the beach ahead of the first wave.'});
 }
 if(F.precision){
  const Q=FIRES.precision,known=this.picture?this.picture(0).filter((p     )=>p.x>cover(p.y)-4):[];
  const seen=new Set();let k=0;
  for(const p of known){
   const key=Math.round(p.x/8)+','+Math.round(p.y/8);if(seen.has(key))continue;seen.add(key);
   if(k++>=Math.round(Q.per*F.precision*n))break;
   Lg.firePlan.push({t:at(Q.pre,r()),kind:'precision',x:p.x,y:p.y});
  }
  if(k)Lg.firePlan.push({t:at(Q.pre,0),kind:'say',text:'Precision strikes on the '+k+' positions the reconnaissance found.'});
  Lg.precisionLeft=Math.round(F.precision*4*n);Lg.precisionAt=T+20;
 }
 if(F.gunCraft)Lg.gunCraft=Array.from({length:F.gunCraft*n},(_,i)=>({k:i%n,next:T+FIRES.gunCraft.from+r()*6,y:(i%n+.5)*SH+(r()-.5)*SH*.5}));
 if(F.loiter)Lg.loiter={left:Math.round(FIRES.loiter.per*F.loiter*n),strikes:[],from:T-20};
 Lg.firePlan.sort((a     ,b     )=>a.t-b.t);
};
/* Doing it. */
P.stepFirePlan=function(){
 const Lg=this.landing;if(!Lg.firePlan)return;
 while(Lg.firePlan.length&&Lg.firePlan[0].t<=this.time){
  const f=Lg.firePlan.shift();
  if(f.kind==='say'){fireLog(this,f.text);continue;}
  if(f.kind==='bomb')shell(this,f.x,f.y,this.time+FIRES.bombers.tof[0]+this.random()*1.5,FIRES.bombers.scale,'air');
  else if(f.kind==='rocket')shell(this,f.x,f.y,this.time+FIRES.rockets.tof[0]+this.random(),FIRES.rockets.scale,'gun');
  else if(f.kind==='strafe')shell(this,f.x,f.y,this.time+.05,FIRES.strafe.scale,'mortar');
  else if(f.kind==='precision'){const a=this.random()*Math.PI*2,e=Math.abs(gauss(()=>this.random()))*FIRES.precision.cep;shell(this,f.x+CinderDMath.cos(a)*e,f.y+CinderDMath.sin(a)*e,this.time+1.2,FIRES.precision.scale,'air');}
 }
 if(this.time<(Lg.fireLook||0))return;
 Lg.fireLook=this.time+1;
 const ours=this.units.filter((u     )=>u.team===0&&u.alive&&!u.mounted);
 const safe=(p     ,r     )=>!ours.some((u     )=>Math.hypot(u.x-p.x,u.y-p.y)<r);
 /* What is firing now: the company's picture, fresh, in the defended ground. */
 const firing=(fresh     )=>(this.picture?this.picture(0):[]).filter((p     )=>this.time-p.time<fresh&&p.x>this.beachCover(p.y)-4&&!p.vehicle);
 /* The gun craft. */
 for(const g of Lg.gunCraft||[]){
  if(this.time<g.next)continue;
  const G=FIRES.gunCraft;
  g.next=this.time+G.every[0]+this.random()*(G.every[1]-G.every[0]);
  const t=firing(G.fresh).filter((p     )=>p.x<this.beachCover(p.y)+G.band[1]&&safe(p,G.danger)).sort((a     ,b     )=>Math.abs(a.y-g.y)-Math.abs(b.y-g.y))[0];
  if(!t)continue;
  if(!g.said){g.said=true;fireLog(this,'A gun craft close inshore is firing on '+(this.gridOf?'grid '+this.gridOf(t):'the dunes')+'.');}
  const n=G.burst[0]+Math.floor(this.random()*(G.burst[1]-G.burst[0]+1));
  for(let i=0;i<n;i++){const a=this.random()*Math.PI*2,e=Math.abs(gauss(()=>this.random()))*G.cep;shell(this,t.x+CinderDMath.cos(a)*e,t.y+CinderDMath.sin(a)*e,this.time+.9+i*.5,G.scale,'mortar');}
  g.y=t.y;
 }
 /* Precision on call: a position seen firing, as the strikes come round. */
 if(Lg.precisionLeft>0&&this.time>=Lg.precisionAt){
  const Q=FIRES.precision;
  const t=firing(Q.fresh).filter((p     )=>safe(p,Q.danger))[0];
  if(t){
   Lg.precisionLeft--;Lg.precisionAt=this.time+Q.again[0]+this.random()*(Q.again[1]-Q.again[0]);
   const a=this.random()*Math.PI*2,e=Math.abs(gauss(()=>this.random()))*Q.cep;
   shell(this,t.x+CinderDMath.cos(a)*e,t.y+CinderDMath.sin(a)*e,this.time+6+this.random()*6,Q.scale,'air');
   fireLog(this,'A precision strike called onto a position seen firing.');
  }
 }
 /* The loitering munitions: each that finds something firing, dives on it. */
 const LM=Lg.loiter;
 if(LM&&LM.left>0&&this.time>=LM.from){
  const M=FIRES.loiter;
  for(const t of firing(4)){
   if(LM.left<=0)break;
   const key=Math.round(t.x/5)+','+Math.round(t.y/5);
   if(LM.strikes.some((s     )=>s.key===key&&this.time-s.t<20)||!safe(t,M.danger))continue;
   LM.left--;LM.strikes.push({key,t:this.time});
   const a=this.random()*Math.PI*2,e=Math.abs(gauss(()=>this.random()))*M.cep;
   shell(this,t.x+CinderDMath.cos(a)*e,t.y+CinderDMath.sin(a)*e,this.time+M.react[0]+this.random()*(M.react[1]-M.react[0]),M.scale,'mortar');
   if(!LM.said){LM.said=true;fireLog(this,'The loitering munitions are diving on whatever fires.');}
  }
 }
};

/* ---- counter-battery ---------------------------------------------------------------------------------------- */

/* The defence's mortars and guns are off the map, laid on the beach (registered-fire.js), and they are what kills most men
   at the foot of the wall. A landing with a fleet's guns or strikes of its own did not leave them alone: every mission they
   fire may give them away, and what has given itself away is answered — quiet for some minutes, or part of it gone for
   good. A landing with neither (the boats of the drone war have their strikes; the first beach's own way has only its
   bombardment) has nothing to answer with. */
const baseCall=P.callForFire;
if(baseCall)P.callForFire=function(team     ,kind     ){
 const r=baseCall.apply(this,arguments);
 const Lg=this.landing,D=Lg&&this.landingDoctrine&&this.landingDoctrine();
 if(r==null&&team===1&&D&&(D.fires.destroyers||D.fires.precision)){
  const C=FIRES.counter[D.era]||FIRES.counter['1944'];
  if(this.random()<C.find)(Lg.counter??=[]).push({kind,at:this.time+C.delay[0]+this.random()*(C.delay[1]-C.delay[0])});
 }
 return r;
};
P.stepCounterBattery=function(){
 const Lg=this.landing,D=this.landingDoctrine&&this.landingDoctrine(),s=this.support&&this.support[1];
 if(!Lg||!Lg.counter||!Lg.counter.length||!D||!s)return;
 const C=FIRES.counter[D.era]||FIRES.counter['1944'];
 const due=Lg.counter.filter((c     )=>this.time>=c.at);if(!due.length)return;
 Lg.counter=Lg.counter.filter((c     )=>this.time<c.at);
 for(const c of due){
  if(!(s.available[c.kind]>0))continue;
  const quiet=C.quiet[0]+this.random()*(C.quiet[1]-C.quiet[0]);
  s.readyAt[c.kind]=Math.max(s.readyAt[c.kind]||0,this.time+quiet);
  const killed=this.random()<C.kill;
  if(killed)s.available[c.kind]=Math.floor(s.available[c.kind]/2);
  const what=c.kind==='gun'?'their guns':'their mortars';
  fireLog(this,(D.era==='1944'||D.era==='cold'?'The fleet has found ':'Counter-battery has found ')+what+' by their firing: '+
   (killed?'some of them are gone for good, the rest quiet for some minutes.':'quiet for some minutes.'));
 }
};

/* ---- helicopters -------------------------------------------------------------------------------------------- */

/* One rotor (the rotor road, piece 2): each lift is an aircraft of parts (rotors.ts). (One fleet 7.194) Always: the
   helicopter of 7.107 that S.oneRotorModel off gave back (a point that slid and sank, hit by a die) is gone. A landing
   of the present day sends tilt-rotors (rotors.ts v22, as its doctrine says, seaborne.ts horizon); the others its side's
   transport. */
P.landingLiftKind=function(){
 const D=this.landingDoctrine&&this.landingDoctrine();
 return D&&(D.era==='present'||D.era==='now'||D.era==='next')?'v22':undefined;
};

/* Where to put a lift down: open, dry, level ground behind the beach, near the way off it the lift is going to take
   from behind, and away from every position anybody has reported. */
P.heliLz=function(k     ){
 const F=this.beachFeatures,L=FIRES.heli.lz,SH=this.beachSectorH||BEACH.h;
 const known=this.picture?this.picture(0):[];
 const main=(F.exits[k]||[]).find((e     )=>e.main)||(F.exits[k]||[])[0]||{y:(k+.5)*SH};
 let best=null;
 for(let dx=L.near[0];dx<=L.near[1];dx+=8)for(let dy=-50;dy<=50;dy+=8){
  const y=clamp(main.y+dy,10,this.map.h-10),x=this.beachCover(y)+dx;
  if(x>this.map.w-12)continue;
  if(this.blocked(Math.round(x),Math.round(y),L.clear))continue;
  if(this.seaDepth(x,y)>0||this.waterDepth&&this.waterDepth(x,y)>0)continue;
  if((this.trees||[]).some((t     )=>!t.felled&&Math.hypot(t.x-x,t.y-y)<L.clear+2))continue;
  const h0=this.heightAt(x,y),slope=Math.max(Math.abs(this.heightAt(x+4,y)-h0),Math.abs(this.heightAt(x,y+4)-h0))/4;
  if(slope>.25)continue;
  const near=known.reduce((m     ,p     )=>Math.min(m,Math.hypot(p.x-x,p.y-y)),1e9);
  const s=Math.min(near,90)*1.2-Math.abs(dy)*.4-Math.abs(dx-75)*.2-(near<L.keepFrom?200:0);
  if(!best||s>best.s)best={x,y,s};
 }
 return best;
};
P.stepHelis=function(dt     ){
 const Lg=this.landing;if(!Lg.heliLifts||!Lg.heliLifts.length&&!(Lg.helis&&Lg.helis.length))return;
 /* (the battle's aircraft are rotors.ts's: without it, nothing flies) */
 if(!this.rotorSend)return;
 Lg.helis??=[];
 for(const lift of Lg.heliLifts){
  if(lift.flown||!Lg.waves[lift.wave]||!Lg.waves[lift.wave].launched)continue;
  lift.flown=true;
  const lz=this.heliLz(lift.sector)||{x:this.beachCover((lift.sector+.5)*(this.beachSectorH||BEACH.h))+70,y:(lift.sector+.5)*(this.beachSectorH||BEACH.h)};
  const off=(Lg.helis.filter((h     )=>h.wave===lift.wave&&h.sector===lift.sector).length);
  const at={x:lz.x+(off%2?-9:9)*(off?1:0),y:lz.y+Math.floor((off+1)/2)*12*(off%2?1:-1)};
  /* (One rotor) an aircraft of parts, from the sea, its men moved from the lift into its seats; flown in and down by its
     pilot, its men out through its doors, hit by the battle's own rounds (rotors.ts, rotor-pilot.ts). (One fleet 7.194)
     The present day's a tilt-rotor, the rest their side's transport. */
  const R=this.rotorSend(0,this.standable(at),{kind:this.landingLiftKind(),from:{x:(lift.x0??-300)-off*30-900-(this.heliFarther?this.heliFarther():0),y:at.y},within:30,task:'insert',unload:true,callsign:'LIFT '+(Lg.helis.length+1)});
  if(!R)continue;
  for(const id of lift.men){const u=this.unitById(id);if(u&&!u.dead){u.aboardHost=null;this.rotorBoard(R,u);u.intent='Waiting to go in';}}
  Lg.helis.push({id:'heli-'+(Lg.helis.length+1),rotor:R.id,team:0,state:'INBOUND',lz:R.lz,men:lift.men.slice(),squad:lift.q.key,wave:lift.wave,sector:lift.sector,heli:true,out:0});
  if(!Lg.heliSaid){Lg.heliSaid=true;fireLog(this,(R.kind==='v22'?'Tilt-rotors':'Helicopters')+' inbound for the ground behind the beach.');}
 }
 for(const h of Lg.helis){
  if(h.state==='GONE'||h.state==='DOWN')continue;
  this.heliRotorStep(h);
 }
};
/* (One rotor) A lift that is an aircraft of parts: its state as the aircraft has it; each man out of its doors counted
   landed and told to go down and cover; empty, home to the sea; lost, lost. Who fires at it, and what that does, is the
   battle's own (rotors.ts rotorGroundFire, rotorStrike). */
P.heliRotorStep=function(h     ){
 const Lg=this.landing,R=this.rotorById(h.rotor);
 if(!R||R.state==='GONE'){h.state='GONE';return;}
 if(R.state==='DOWN'||R.state==='FALLING'){
  if(h.state!=='DOWN'&&R.state==='DOWN'){h.state='DOWN';fireLog(this,'A helicopter has been shot down'+(R.men.length?' with '+R.men.length+' men still aboard':'')+'.');}
  return;
 }
 /* the men it has let out since the last step */
 const out=h.men.filter((id     )=>{const u=this.unitById(id);return u&&!u.aboardHost&&!u.dead&&u.heliborne&&u.landedAt!=null;}).length;
 for(let k=h.out;k<out;k++)Lg.landed++;
 if(out>h.out)for(const id of h.men){const u=this.unitById(id);if(u&&!u.aboardHost&&u.landedAt!=null&&this.time-u.landedAt<.2){u.intent='Out of the helicopter: down and covering';}}
 h.out=Math.max(h.out,out);
 if(R.state==='LANDED'||R.state==='UNLOADING'){
  h.state='LANDED';
  if(!R.men.length&&R.state==='LANDED'){this.rotorLift(R,[{x:R.x-200,y:R.y},{x:-900,y:R.y}],'out',{task:'out'});h.state='DEPARTING';}
  return;
 }
 if(h.state==='INBOUND'&&(R.state==='LIFTING'||R.then==='out'))h.state='DEPARTING';
};
/* ---- uncrewed boats and line charges ------------------------------------------------------------------------------ */

/* A decoy weaves on its run in, and when it grounds it sits there being shot at; a breacher stops at the water's edge
   and fires its line charge up the beach, and goes. */
P.stepUsvs=function(dt     ){
 const Lg=this.landing;
 for(const c of Lg.usvs||[]){
  if(c.state==='RUN_IN'){c.weave??=this.random()*6;c.y=clamp(c.y+CinderDMath.sin(this.time*.9+c.weave)*dt*2.2,8,this.map.h-8);c.stopX=null;}
  if(c.role==='breach'&&c.state==='UNLOADING'&&!c.fired){
   c.fired=true;
   this.fireLineCharge({x:c.x+c.w/2,y:c.y},{x:this.beachCover(c.y)+30,y:c.y},'a breaching boat');
   c.state='BACKING';c.ramp=false;
  }
  if(c.role==='decoy'&&c.state==='UNLOADING'){c.state='DECOY';c.ramp=false;}
  if(c.state==='DECOY'&&c.hp<=0)this.sinkCraft(c);
 }
};
/* A line charge: a rocket drags a hose of explosive up the beach from where it is fired; a few seconds later it goes,
   all of it at once. In the strip it lies along, mines go off, wire is cut and obstacles are thrown down, and anybody
   on it is in the blast. Our side has a lane up the beach where it lay, marked. */
P.fireLineCharge=function(from     ,toward     ,by     ){
 const L=FIRES.usv.lineCharge,len=L.length[0]+this.random()*(L.length[1]-L.length[0]);
 const dx=toward.x-from.x,dy=toward.y-from.y,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l;
 const end={x:from.x+ux*len,y:from.y+uy*len};
 (this.landing.lineCharges??=[]).push({from,end,at:this.time+L.fuse[0]+this.random()*(L.fuse[1]-L.fuse[0]),by,width:L.width,done:false});
 fireLog(this,'A line charge fired up the beach by '+(by||'a vehicle')+'.');
};
const baseStepLanding2=P.stepLanding;
P.stepLanding=function(dt     ){
 baseStepLanding2.call(this,dt);
 const Lg=this.landing;
 for(const lc of Lg.lineCharges||[]){
  if(lc.done||this.time<lc.at)continue;
  lc.done=true;
  const L=FIRES.usv.lineCharge,G=S.mineGeometry;
  const lane={x1:lc.from.x,y1:lc.from.y,x2:lc.end.x,y2:lc.end.y,w:lc.width};
  const inStrip=(p     )=>G?G.inLane(lane,p):Math.hypot(p.x-lc.from.x,p.y-lc.from.y)<lc.width;
  for(const m of this.mines||[])if(!m.gone&&inStrip(m)){m.gone=true;m.cleared=true;}
  this.indexMines?.();
  for(const b of this.belts||[]){
   /* The wire where the strip crosses it is gone: a gap the strip's width, along the belt. */
   const bx=b.x2-b.x1,by=b.y2-b.y1,BL=Math.hypot(bx,by)||1;
   for(let t=0;t<=BL;t+=1){const p={x:b.x1+bx*t/BL,y:b.y1+by*t/BL};if(inStrip(p)){b.gaps.push([t-1.5,t+1.5]);}}
  }
  for(const o of this.objects)if(o.hp>0&&o.foreshore!=null&&inStrip(o))o.hp=0;
  const len=Math.hypot(lc.end.x-lc.from.x,lc.end.y-lc.from.y);
  for(let d=0;d<=len;d+=L.blastEvery){const t=d/len;this.blast({x:lc.from.x+(lc.end.x-lc.from.x)*t,y:lc.from.y+(lc.end.y-lc.from.y)*t,z:(this.heightAt?.(lc.from.x,lc.from.y)||0)+.3,blastScale:L.scale,owner:null,team:0});}
  (this.lanes??=[]).push({x1:lc.from.x,y1:lc.from.y,x2:lc.end.x,y2:lc.end.y,w:lc.width,team:0,by:lc.by,time:this.time,breached:true,marked:true});
  this.rebuildSpatial?.();
 }
};

/* ---- the gap teams ---------------------------------------------------------------------------------------------- */

/* A team's work: the obstacles in its lane, seaward first (the tide takes those first), a charge on each; then
   everybody back to the top of the beach and all of it at once. Pinned, a man goes to ground like anybody else
   (landing.js, the sand); the work waits for him. */
P.stepGapTeams=function(){
 const Lg=this.landing,F=this.beachFeatures;
 if(!F||!F.foreshore||!F.foreshore.length)return;
 if(this.time<(Lg.gapLook||0))return;Lg.gapLook=this.time+.5;
 const G=FIRES.gap;
 for(const q of this.squads){
  if(!q.gapTeam||q.team!==0)continue;
  const men=this.units.filter((u     )=>u.squad===q.key&&u.alive&&!u.mounted&&!u.incapacitated&&u.landedAt!=null);
  if(!men.length)continue;
  const W=q.gapWork??(q.gapWork={y:men.reduce((s     ,u     )=>s+u.y,0)/men.length,started:this.time,state:'RIG',rigged:new Set(),fireAt:null});
  if(W.state==='DONE')continue;
  const lane=F.foreshore.filter((o     )=>o.hp>0&&Math.abs(o.y-W.y)<G.lane);
  const workable=(o     )=>this.shore.level-((this.heightAt?this.heightAt(o.x,o.y):0))<G.drown;
  if(W.state==='RIG'){
   const left=lane.filter((o     )=>!W.rigged.has(o)&&workable(o)).sort((a     ,b     )=>a.x-b.x);
   if(!left.length||this.time-W.started>G.wait){
    if(!W.rigged.size){W.state='DONE';continue;}
    W.state='CLEAR';W.fireAt=this.time+G.fuse;
    const lead=men[0];this.shout?.(this.sectionAI?.[q.key]||{key:q.key,team:0},lead,'FIRE IN THE HOLE!','flash');
    fireLog(this,(this.squadCallsign?this.squadCallsign(q.key):q.key)+': charges on '+W.rigged.size+' obstacles — fire in the hole.');
   }else{
    const taken=new Set();
    for(const u of men){
     if(u.suppression>.7)continue;
     if(u.rigging&&W.rigged.has(u.rigging.o)){u.rigging=null;}
     if(u.rigging){
      const o=u.rigging.o;
      if(dist(u,o)>1.6){if(!u.path.length)u.path=this.pathTo(u,{x:o.x-1.2,y:o.y});u.intent='Gap team: to the next obstacle';continue;}
      u.path=[];u.posture='crouch';u.roe='hold';u.intent='Gap team: a charge on the '+(o.fixture||'obstacle');
      u.rigging.until??=this.time+G.rig[0]+this.random()*(G.rig[1]-G.rig[0]);
      if(this.time>=u.rigging.until){W.rigged.add(o);u.rigging=null;}
      taken.add(o);continue;
     }
     const o=left.find((o     )=>!taken.has(o)&&!men.some((v     )=>v.rigging&&v.rigging.o===o));
     if(!o)continue;
     taken.add(o);u.rigging={o};u.path=this.pathTo(u,{x:o.x-1.2,y:o.y});u.intent='Gap team: to the next obstacle';
    }
   }
  }
  if(W.state==='CLEAR'){
   for(const u of men){u.rigging=null;const to=S.beachWallFoot?S.beachWallFoot(this,u.y):{x:this.beachCover(u.y)-1.6,y:u.y};if(!u.path.length&&dist(u,to)>2)u.path=this.pathTo(u,to);u.intent='Gap team: back from the charges';}
   if(this.time>=W.fireAt){
    W.state='DONE';
    let n=0;
    for(const o of W.rigged){if(o.hp<=0)continue;o.hp=0;n++;this.blast({x:o.x,y:o.y,z:(this.heightAt?.(o.x,o.y)||0)+.4,blastScale:G.scale,owner:null,team:0});if(o.mined)this.blast({x:o.x,y:o.y,z:(this.heightAt?.(o.x,o.y)||0)+.6,blastScale:1,owner:null,team:0});}
    const xs=[...W.rigged].map(o=>o.x),x1=Math.min(...xs)-6,x2=Math.max(...xs)+3;
    (this.lanes??=[]).push({x1,y1:W.y,x2,y2:W.y,w:G.lane*2,team:0,by:'a gap team',time:this.time,obstacles:true,marked:true});
    this.rebuildSpatial?.();
    fireLog(this,'A lane '+Math.round(G.lane*2)+' metres wide blown through the obstacles at '+(this.gridOf?'grid '+this.gridOf({x:(x1+x2)/2,y:W.y}):Math.round(W.y))+': '+n+' obstacles down.');
   }
  }
 }
};
/* While a man of a gap team has work, the work is what he does; pinned, the sand's drill has him. */
const baseThink=P.thinkUnit;
P.thinkUnit=function(u     ){
 if(u&&u.alive&&this.landing&&u.team===0&&u.suppression<=.7&&!u.incapacitated){
  const q=this.squadOf?this.squadOf(u):this.squads.find((s     )=>s.key===u.squad);
  const W=q&&q.gapWork;
  if(W&&W.state!=='DONE'&&(u.rigging||W.state==='CLEAR')){this.perceive?.(u);return;}
 }
 return baseThink.call(this,u);
};
/* Later craft come in through the lanes the gap teams blew: a craft whose lane has a gap team's lane within reach is
   steered into it (the beachmaster's flags at the water's edge). */
const baseStop=P.craftStop;
P.craftStop=function(c     ){
 if(c.spec&&c.state==='RUN_IN'&&!c.steered&&c.spec.beaches!=='over'){
  const lanes=(this.lanes||[]).filter((l     )=>l.team===0&&(l.obstacles||l.breached));
  const near=lanes.filter((l     )=>Math.abs(l.y1-c.y)<22).sort((a     ,b     )=>Math.abs(a.y1-c.y)-Math.abs(b.y1-c.y))[0];
  if(near&&c.x<-40){c.steered=true;c.y=clamp(near.y1+(this.random()-.5)*4,8,this.map.h-8);c.steerY=null;c.gapAt=null;c.stopX=null;}
 }
 return baseStop.call(this,c);
};
})();
