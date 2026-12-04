/* GENERATED from src/drone-view.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Drones 5.0 — the drone's picture, as its crew sees it.

   Looking through a man of a drone crew (I, then B for the view) shows what the drone his crew is flying sees, from
   where it is, the way the crew sees it (gl-world.js puts the eye there; drone-flight.js says where the camera is
   pointed and how good the link is):

     A RECONNAISSANCE QUAD'S SCREEN   the gimbal camera's picture with its symbology: a crosshair, the slant range and
                                      the grid of the ground under it, the zoom, the height, the battery and the link;
                                      boxes on what the side's drones have found; by night, on a quad that has one,
                                      the thermal picture — white-hot, men as bright shapes against the cold ground.
     A BOMBER'S SCREEN                the same, looking straight down at the end, with where its grenade would land if
                                      let go now: its height, its drift and the wind.
     AN FPV'S GOGGLES                 analogue video through a wide lens fixed to a frame that banks and pitches, with
                                      the flight controller's white figures over it — the pack's voltage, the link
                                      quality, the clock, the height, the speed — and the picture breaking up as the
                                      link goes: low behind the houses, near a jammer, at the bottom of the dive.

   With nothing up the screen says what the crew is doing instead. Presentation only: nothing here is read by the
   simulation. */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderGL||!window.CinderGL.pov)return;
const GL=window.CinderGL,POV=GL.pov;
const S=()=>window.CinderSim&&CinderSim.Simulation;
const KIND     ={isr:'RECON QUAD',drop:'BOMBER',fpv:'FPV',wing:'FIXED-WING'};
const STATE     ={TRANSIT:'TRANSIT',STATION:'ON STATION',HUNT:'SEARCHING',APPROACH:'APPROACH',HOVER:'HOVER — RELEASE',STRIKE:'STRIKE',
 TERMINAL:'DIVE',RTB:'RETURNING',LOST:'LINK LOST',RELOAD:'RELOADING'};
const ground=(x     ,y     )=>sim.heightAt?sim.heightAt(Math.max(0,Math.min(sim.map.w,x)),Math.max(0,Math.min(sim.map.h,y))):0;
const bearing=(a     )=>Math.round(((a*180/Math.PI+90)%360+360)%360);
const pad=(n     )=>String(n).padStart(2,'0');
const clock=(s     )=>{s=Math.max(0,Math.floor(s));return pad(Math.floor(s/60))+':'+pad(s%60);};

/* ---- the look of the picture itself: a filter on the world, cleared when we are not looking through one ---- */
let filtered='';
function filter(f     ){if(filtered===f)return;filtered=f;GL.canvas.style.filter=f;}
setInterval(()=>{if(!(POV.on&&POV.mode==='drone'&&POV.droneId))filter('');},200);
function dark(){return sim.isDark?sim.isDark():sim.timeOfDay==='night';}

/* ---- pieces ---------------------------------------------------------------------------------------------- */
function shadowText(ctx     ,text     ,x     ,y     ,colour     ){ctx.fillStyle='rgba(0,0,0,.85)';ctx.fillText(text,x+1,y+1);ctx.fillStyle=colour;ctx.fillText(text,x,y);}
function box(ctx     ,p     ,s     ,colour     ,label     ){
 ctx.strokeStyle=colour;ctx.lineWidth=1.4;ctx.strokeRect(p.x-s,p.y-s,s*2,s*2);
 if(label){ctx.font='10px monospace';ctx.textAlign='left';shadowText(ctx,label,p.x+s+3,p.y-s+8,colour);}
}
/* Where the camera's axis meets the ground: the crosshair's ground. */
function aimPoint(){
 const e=POV.eye,F=POV.F;if(!F||F[2]>=-.01)return null;
 let t=(ground(e.x,e.y)-e.z)/F[2];
 for(let i=0;i<4;i++){const x=e.x+F[0]*t,y=e.y+F[1]*t;t=(ground(x,y)-e.z)/F[2];}
 if(!(t>0)||t>3000)return null;
 return{x:e.x+F[0]*t,y:e.y+F[1]*t,r:t};
}
/* Warm things by night, on a thermal camera: men, the infected cooler, an engine running. */
function thermal(ctx     ,W     ,H     ){
 const e=POV.eye;
 for(const u of sim.units){
  if(u.editorRemoved||u.lifted||u.dead&&!u.incapacitated)continue;
  if(Math.abs(u.x-e.x)>420||Math.abs(u.y-e.y)>420)continue;
  const g=ground(u.x,u.y),z=g+(u.posture==='prone'||!u.alive?.25:u.posture==='crouch'?.75:1);
  const p=POV.project(u.x,u.y,z);if(!p||p.x<-30||p.y<-30||p.x>W+30||p.y>H+30)continue;
  const r=Math.max(2,Math.min(40,1.1*POV.focalPx/(Math.min(devicePixelRatio||1,2)*p.d)));
  const hot=u.zombie?.42:u.alive?.95:.7;
  const gr=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
  gr.addColorStop(0,'rgba(255,255,255,'+hot+')');gr.addColorStop(.55,'rgba(235,235,235,'+(hot*.55).toFixed(2)+')');gr.addColorStop(1,'rgba(200,200,200,0)');
  ctx.fillStyle=gr;ctx.fillRect(p.x-r,p.y-r,r*2,r*2);
 }
 /* The infected that are rows of the store (Stage 2, z-draw.js): cooler, as an infected unit is; the dead cold. */
 if(sim.Z&&window.CinderZDraw)CinderZDraw.eachRow(sim,(q     )=>{
  if(q.dead||Math.abs(q.x-e.x)>420||Math.abs(q.y-e.y)>420)return;
  const g=ground(q.x,q.y),z=g+(q.low?.25:1);
  const p=POV.project(q.x,q.y,z);if(!p||p.x<-30||p.y<-30||p.x>W+30||p.y>H+30)return;
  const r=Math.max(2,Math.min(40,1.1*POV.focalPx/(Math.min(devicePixelRatio||1,2)*p.d))),hot=.42;
  const gr=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
  gr.addColorStop(0,'rgba(255,255,255,'+hot+')');gr.addColorStop(.55,'rgba(235,235,235,'+(hot*.55).toFixed(2)+')');gr.addColorStop(1,'rgba(200,200,200,0)');
  ctx.fillStyle=gr;ctx.fillRect(p.x-r,p.y-r,r*2,r*2);
 });
 for(const v of sim.vehicles||[]){
  if(v.editorRemoved||v.departed||!(v.hp>0))continue;
  const p=POV.project(v.x,v.y,ground(v.x,v.y)+1.2);if(!p||p.x<-60||p.y<-60||p.x>W+60||p.y>H+60)continue;
  const r=Math.max(4,Math.min(90,2.6*POV.focalPx/(Math.min(devicePixelRatio||1,2)*p.d)));
  const gr=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
  gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(220,220,220,0)');
  ctx.fillStyle=gr;ctx.fillRect(p.x-r,p.y-r,r*2,r*2);
 }
}
/* An analogue picture coming apart: lines of snow, torn bands, and when it is all but gone, nothing but snow. */
function interference(ctx     ,W     ,H     ,q     ){
 const bad=Math.max(0,1-q);if(bad<.04)return;
 const k=bad*bad;
 ctx.globalAlpha=Math.min(.9,.15+k*.8);
 for(let i=0,n=Math.round(6+k*120);i<n;i++){
  const y=Math.random()*H,h=1+Math.random()*(k*6),w=W*(.2+Math.random()*.8),x=Math.random()*(W-w);
  const c=Math.round(140+Math.random()*115);ctx.fillStyle='rgb('+c+','+c+','+c+')';ctx.fillRect(x,y,w,h);
 }
 if(k>.35){
  const bands=Math.round(k*4);
  for(let i=0;i<bands;i++){const y=Math.random()*H,h=8+Math.random()*40*k;ctx.fillStyle='rgba(20,20,20,'+(k*.7).toFixed(2)+')';ctx.fillRect(0,y,W,h);}
 }
 if(k>.7){ctx.globalAlpha=(k-.7)/.3*.85;ctx.fillStyle='#808080';ctx.fillRect(0,0,W,H);
  for(let i=0;i<900;i++){const c=Math.random()*255|0;ctx.fillStyle='rgb('+c+','+c+','+c+')';ctx.fillRect(Math.random()*W,Math.random()*H,2,2);}}
 ctx.globalAlpha=1;
}
function scanlines(ctx     ,W     ,H     ){ctx.fillStyle='rgba(0,0,0,.09)';for(let y=0;y<H;y+=3)ctx.fillRect(0,y,W,1);}

/* ---- the screens ----------------------------------------------------------------------------------------- */
function crewWords(c     ){
 if(!c)return'';
 if(c.state==='OUT')return'The crew is out of it.';
 if(c.state==='MOVING')return'The crew is moving to another site: nothing flies until the antenna is up again.';
 if(!c.mastUp)return'The antenna is down.';
 if(c.stock&&c.stock.airframes<=0)return'No airframes left.';
 if(c.stock&&c.stock.batteries<=0)return'No charged batteries: waiting on the generator.';
 if(c.kind==='drop'&&c.stock&&c.stock.munitions<=0)return'Nothing left to drop.';
 if(c.prep)return'Getting the next one ready: '+Math.max(0,Math.ceil(c.prep.until-sim.time))+' s.';
 if(c.ready)return'Ready: waiting for something worth sending it after.';
 return'On the ground.';
}
function nothingUp(ctx     ,W     ,H     ,c     ){
 ctx.fillStyle='rgba(6,8,9,.86)';ctx.fillRect(0,0,W,H);
 ctx.textAlign='center';ctx.font='bold 14px monospace';shadowText(ctx,'NO PICTURE',W/2,H/2-8,'#d8dde0');
 ctx.font='11px monospace';shadowText(ctx,crewWords(c),W/2,H/2+12,'#aab4b8');
 const call=c&&sim.crewCall?sim.crewCall(c):'';
 if(call){ctx.font='10px monospace';shadowText(ctx,call+' · '+(KIND[c.kind]||''),W/2,H/2+30,'#7f8c91');}
}
function battery(c     ,d     ){
 const CREW=S().droneCrewModel;const end=CREW&&CREW.endurance?CREW.endurance[d.kind]:600;
 return Math.max(0,1-(sim.time-(c&&c.flightFrom!=null?c.flightFrom:d.born))/end);
}
function gimbalScreen(ctx     ,W     ,H     ,t     ,d     ,c     ){
 const ir=dark()&&d.thermal;
 filter(ir?'grayscale(1) contrast(1.75) brightness(1.4)':d.kind==='drop'?'saturate(.9)':'');
 if(ir)thermal(ctx,W,H);
 const team=d.team,D=sim.drones;
 /* What the side's drones have found: boxed where it is now in the picture, labelled by what it is. */
 if(D&&D.seen&&D.seen[team]){
  for(const [,s] of D.seen[team]){
   if(sim.time-s.time>12)continue;
   const p=POV.project(s.x,s.y,ground(s.x,s.y)+(s.vehicle?1.3:.8));if(!p||p.x<0||p.y<0||p.x>W||p.y>H)continue;
   const sz=Math.max(6,Math.min(26,(s.vehicle?3:1.2)*POV.focalPx/(Math.min(devicePixelRatio||1,2)*p.d)));
   box(ctx,p,sz,'#f4d35e',(s.vehicle?'VEH':s.weapon==='MG'?'MG':s.weapon==='AT'?'AT':'PERS')+' '+Math.round(sim.time-s.time)+'s');
  }
 }
 /* The bomber: where it would land if let go now — its fall, its way, the wind. */
 if(d.kind==='drop'){
  const g=ground(d.x,d.y),fall=Math.sqrt(2*Math.max(1,d.z-g)/9.81),w=sim.wind||{x:0,y:0};
  const ix=d.x+(d.vx||0)*fall+(w.x||0)*fall*.18,iy=d.y+(d.vy||0)*fall+(w.y||0)*fall*.18;
  const p=POV.project(ix,iy,ground(ix,iy));
  if(p&&p.x>0&&p.y>0&&p.x<W&&p.y<H){
   const r=Math.max(6,Math.min(60,1.6*POV.focalPx/(Math.min(devicePixelRatio||1,2)*p.d)));
   ctx.strokeStyle=d.state==='HOVER'?'#ff6b4a':'#9fe3a0';ctx.lineWidth=1.6;
   ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.stroke();
   ctx.beginPath();ctx.moveTo(p.x-r-6,p.y);ctx.lineTo(p.x-r+3,p.y);ctx.moveTo(p.x+r-3,p.y);ctx.lineTo(p.x+r+6,p.y);ctx.stroke();
   ctx.font='10px monospace';ctx.textAlign='left';shadowText(ctx,'IMPACT '+fall.toFixed(1)+'s',p.x+r+8,p.y+3,ctx.strokeStyle);
  }
 }
 /* The crosshair, and what is under it. */
 const x=W/2,y=H/2;
 ctx.strokeStyle='rgba(235,240,240,.9)';ctx.lineWidth=1.2;
 ctx.beginPath();ctx.moveTo(x-40,y);ctx.lineTo(x-8,y);ctx.moveTo(x+8,y);ctx.lineTo(x+40,y);ctx.moveTo(x,y-40);ctx.lineTo(x,y-8);ctx.moveTo(x,y+8);ctx.lineTo(x,y+40);ctx.stroke();
 const A=aimPoint();
 const agl=d.z-ground(d.x,d.y),bat=battery(c,d),link=d.link??1;
 ctx.font='11px monospace';ctx.textAlign='left';
 const L=[(sim.crewCall&&c?sim.crewCall(c)+' · ':'')+KIND[d.kind],(ir?'IR  WHITE HOT':'EO  DAY')+'   ×'+(POV.zoom||1).toFixed(1),STATE[d.state]||d.state];
 L.forEach((s,i)=>shadowText(ctx,s,14,58+i*15,i===2?'#f4d35e':'#e8eef0'));
 ctx.textAlign='right';
 const bars='▮'.repeat(Math.max(0,Math.round(link*5)))+'▯'.repeat(5-Math.max(0,Math.round(link*5)));
 [ 'BAT '+Math.round(bat*100)+'%  '+clock(bat*(S().droneCrewModel?S().droneCrewModel.endurance[d.kind]:600)),'LINK '+bars,'● REC  '+clock(sim.time-(c&&c.flightFrom!=null?c.flightFrom:d.born))]
  .forEach((s,i)=>shadowText(ctx,s,W-14,58+i*15,i===0&&bat<.2?'#ff8a6a':i===1&&link<.5?'#ff8a6a':'#e8eef0'));
 ctx.textAlign='center';
 const grid=A&&sim.gridOf?sim.gridOf(A):null;
 shadowText(ctx,(grid?'TGT '+grid+'   ':'')+(A?'SLANT '+Math.round(A.r)+' m   ':'')+'ALT '+Math.round(agl)+' m   HDG '+String(bearing(d.heading||0)).padStart(3,'0')+'   GS '+Math.round((d.speed||0)*3.6)+' km/h'+(d.kind==='drop'?'   BOMBS '+(d.bombs||0):''),W/2,H-34,'#e8eef0');
 if(link<.85)interference(ctx,W,H,.5+link*.5);
}
function fpvScreen(ctx     ,W     ,H     ,t     ,d     ,c     ){
 const ir=dark()&&d.thermal;
 filter(ir?'grayscale(1) contrast(1.6) brightness(1.3) blur(.4px)':'saturate(.72) contrast(1.22) brightness(1.04) blur(.35px)');
 if(ir)thermal(ctx,W,H);
 scanlines(ctx,W,H);
 interference(ctx,W,H,d.state==='LOST'?0:(d.link??1));
 const agl=d.z-ground(d.x,d.y),bat=battery(c,d),volts=21+4.2*Math.max(0,Math.min(1,bat))-(d.speed||0)*.012;
 ctx.font='bold 14px monospace';
 const W2=W/2,H2=H/2,white='#f4f6f6';
 ctx.textAlign='left';
 shadowText(ctx,volts.toFixed(1)+'V',24,62,volts<21.8?'#ff7a5a':white);
 shadowText(ctx,'LQ '+Math.round((d.link??1)*100),24,82,(d.link??1)<.5?'#ff7a5a':white);
 shadowText(ctx,'ALT '+Math.round(agl)+'M',24,H-48,white);
 ctx.textAlign='right';
 shadowText(ctx,'ARM '+clock(sim.time-(c&&c.flightFrom!=null?c.flightFrom:d.born)),W-24,62,white);
 shadowText(ctx,Math.round((d.speed||0)*3.6)+'KM/H',W-24,H-48,white);
 ctx.textAlign='center';
 shadowText(ctx,String(bearing(d.heading||0)).padStart(3,'0'),W2,62,white);
 ctx.font='bold 16px monospace';shadowText(ctx,'+',W2,H2+5,white);
 ctx.font='bold 13px monospace';
 if(d.state==='TERMINAL')shadowText(ctx,'>> DIVE <<',W2,H2+46,'#ffd166');
 else if(d.state==='LOST')shadowText(ctx,'FAILSAFE',W2,H2+46,'#ff7a5a');
 else shadowText(ctx,STATE[d.state]||d.state,W2,H2+46,'#d9e1e3');
 if(d.fiber){ctx.font='11px monospace';shadowText(ctx,'FIBRE',W2,82,'#bfe3c4');}
}

window.CinderDroneView={
 hud(ctx     ,W     ,H     ,t     ,d     ){
  const c=sim.crewOf?sim.crewOf(t):null;
  if(!d){filter('');nothingUp(ctx,W,H,c);return;}
  if(d.kind==='fpv')fpvScreen(ctx,W,H,t,d,c);else gimbalScreen(ctx,W,H,t,d,c);
 }
};
})();
