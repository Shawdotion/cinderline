/* GENERATED from src/free-cam.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Free camera 7.0.2: an eye that belongs to nobody.

   \ (or FREE CAM among the view tools) in any view: the map, a man's eyes or over his shoulder, a vehicle's sights, the
   film's camera on a duel, the Hold or the Old Coast, a replay. The camera comes away from where it was, looking the same
   way (from the map: back and above the middle of it, looking the way the screen looked, taking in about as much), and is
   the player's to fly:

     W A S D, the arrows   along the line of sight, and to either side
     E / Q                 straight up / straight down
     SHIFT                 four times as fast
     drag                  look about
     the wheel             the lens: 14 mm wide to 200 mm long, as on a 35 mm camera
     I                     into the eyes of the man of yours nearest the middle of the picture
     L                     the film's light on any battle, or off (FILM LIGHT among the view tools does the same)
     H                     the strip of help off, for a clean picture
     \ or ESC              back to where it came from

   Its speed is its height: at a man's eye a walk, ten metres up a run, fifty up a fast car, as a pilot judges his speed by
   how fast the ground goes by. So one set of keys does for creeping along a hedge and for crossing a two-kilometre valley,
   with nothing to set. It moves on the wall's clock, not the fight's, so it flies round a fight that is paused (SPACE) or
   slowed (a replay's slow motion); and it has a little weight, taking about a sixth of a second to come up to speed or to
   stop, as a camera on a crane does, so a flight filmed is smooth. It goes through walls and roofs, never under the ground.

   The film's light is the duel's (Duel 6.5): a place's sun low and coloured, the men's shadows cast from it, haze with
   height, the sky and the grade. A camera's light, not the map's: it is drawn through an eye, so FILM LIGHT on the map
   brings the free camera up to show it, and it stays on, battle after battle, until it is put off.

   Presentation only, as every eye is: nothing here is read by the battle, and a click on the field while it flies gives no
   order. gl-world.js looks through it (povFreeCamera) and keeps any eye asked for meanwhile as the one to go back to. */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderGL||!window.CinderGL.pov)return;
const GL=window.CinderGL,POV=GL.pov,F=POV.free;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
const ground=(x     ,y     )=>POV.ground?POV.ground(x,y):0;
const surface=()=>typeof canvas!=='undefined'?canvas:document.querySelector('#battlefield');
/* the lens as a 35 mm camera's: the picture is 24 mm high, so a focal length f takes in 2·atan(12/f) top to bottom */
const MM=(f     )=>2*Math.atan(12/f),LENS={wide:MM(14),long:MM(200)},mmOf=(fov     )=>12/Math.tan(fov/2);

/* ---- the strip along the bottom, and the button -------------------------------------------------------------------- */
const css=document.createElement('style');
css.textContent='body.freecam-on .right-stack,body.freecam-on footer,body.freecam-on #uiDock,body.freecam-on #uiStatus,'+
 'body.freecam-on #orderHint,body.freecam-on .drill-hud,body.freecam-on #drillHud{display:none!important}'+
 '#freeCamStrip{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:60;pointer-events:none;display:none;'+
 'font:11px/1.55 var(--ui-mono,monospace);color:#e6ecee;background:rgba(18,26,30,.66);padding:6px 12px;border-radius:3px;'+
 'text-align:center;width:max-content;max-width:calc(100vw - 32px)}'+
 '#freeCamStrip b{color:#f2c46b;letter-spacing:.12em}#freeCamStrip i{font-style:normal;color:#9fb0b6}'+
 '.view-tools #freeCam.on{color:#f2c46b}';
document.head.append(css);
const strip=document.createElement('div');strip.id='freeCamStrip';
let help=true,note     =null,shown=0;
function say(t     ){note={t,until:performance.now()+3200};show(true);}
function show(force     ){
 /* (In hot 7.12) held by another file (cockpit.js, the camera in a pilot's seat): its strip is its own */
 if(F.held){if(strip.isConnected)strip.style.display='none';return;}
 const now=performance.now();if(!force&&now-shown<200)return;shown=now;
 const msg     =note&&now<note.until?note.t:'';
 if(!strip.isConnected)document.body.append(strip);
 if(!msg&&!(F.on&&help)){strip.style.display='none';return;}
 const up=Math.max(0,F.z-ground(F.x,F.y)),stopped=typeof paused!=='undefined'&&paused;
 strip.style.display='block';
 strip.innerHTML=(msg?msg+(F.on&&help?'<br>':''):'')+(F.on&&help?'<b>FREE CAMERA</b> &nbsp;'+(up<10?up.toFixed(1):Math.round(up))+' m up · '+
  (F.speed||0).toFixed(1)+' m/s · '+Math.round(mmOf(F.fovY))+' mm'+(filmOn()?(oneOn()?' · real light':' · film light'):'')+(stopped?' · <i>the fight is paused</i>':'')+
  '<br><i>W A S D fly · E Q up, down · SHIFT fast · drag look · wheel lens · I his eyes, or a seat · L real light · H hide this · \\ or ESC back</i>':'');
}
function mark(){
 const b=document.getElementById('freeCam');if(b)b.classList.toggle('on',F.on);
 const l=document.getElementById('filmLight');if(l)l.classList.toggle('on',filmOn());
}
function button(){
 const vt=document.querySelector('.view-tools');if(!vt||document.getElementById('freeCam'))return;
 const b=document.createElement('button');b.id='freeCam';b.textContent='FREE CAM';
 b.title='Free camera: fly anywhere, in any view, paused or not (\\)';
 b.onclick=()=>{b.blur();if(F.on)exit();else enter();};
 const l=document.createElement('button');l.id='filmLight';l.textContent='REAL LIGHT';
 l.title='The light of the sun and the sky as the air makes them, with cast shadows and the eye\'s own exposure, by day and through dusk (L in the free camera). Off: the battle\'s own flat light, lighter on the graphics card.';
 l.onclick=()=>{l.blur();film();};
 vt.append(b,l);mark();
}
/* ---- the film's light ---------------------------------------------------------------------------------------------- */
const SIMC=()=>window.CinderSim&&CinderSim.Simulation;
/* (One light) The switch is now the one light's: on unless the player has put it off (kept in this browser: gl-world.js
   eyeLight), where the model is there to give it; without the model it is the film's light as it was. */
const oneOn=()=>{const S=SIMC(),M=S&&S.oneLightModel;return !!(M&&M.on!==false&&window.CinderSkylight&&window.CinderGL&&CinderGL.eyeLight);};
function filmOn(){
 const S=SIMC();if(!window.sim)return false;
 if(sim.scenario==='duel')return true;
 if(oneOn())return CinderGL.eyeLight()==='real'&&!(S.settings&&S.settings.plainLight);
 return !!(S&&S.settings&&S.settings.filmLight);
}
function film(){
 const S=SIMC();if(!S)return;
 if(oneOn()&&!(window.sim&&sim.scenario==='duel')){
  S.settings=S.settings||{};
  const was=filmOn();
  if(was){CinderGL.eyeLight('plain');S.settings.filmLight=false;S.settings.plainLight=true;}
  else{CinderGL.eyeLight('real');S.settings.plainLight=false;if(!POV.on)enter();}
  say(was?'The battle\'s own light: flat, and lighter on the graphics card.':window.sim&&sim.timeOfDay==='night'?'Real light, by day and through dusk; the night is still the battle\'s own.':'Real light: the sun and the sky as the air makes them.');
  mark();return;
 }
 if(window.sim&&sim.scenario==='duel'){say('A duel is always in the film\'s light.');return;}
 S.settings=S.settings||{};S.settings.filmLight=!S.settings.filmLight;
 /* drawn through an eye only: on the map the free camera comes up to show it */
 if(S.settings.filmLight&&!POV.on)enter();
 say(S.settings.filmLight?'The film\'s light: the sun low, the men\'s shadows cast, haze, the sky and the grade.':'The battle\'s own light.');
 mark();
}
addEventListener('DOMContentLoaded',button);
if(document.readyState!=='loading')setTimeout(button,0);

/* ---- coming away, and going back ----------------------------------------------------------------------------------- */
/* the battle under the camera: a replay is the same ground from the same seed, so it keeps flying; a new battle is not */
const battleKey=()=>window.sim&&sim.map?sim.map.w+'x'+sim.map.h+':'+(sim.operationSeed??sim.seed):'';
let wasActive=true;
function enter(){
 if(F.on||!window.sim||!sim.map)return;
 /* (7.292) a view still compiling its shaders counts as on: it comes on by itself, with the camera where it was put */
 wasActive=GL.on3D?!!GL.on3D():!!GL.active;
 if(!GL.active){if(GL.available)GL.setActive(true);else{say('The free camera needs the 3D view, and this browser cannot draw it.');return;}}
 if(GL.preparing)say('The 3D view\'s shaders are still compiling; the camera is up when they are done.');
 if(POV.on){
  /* from an eye: where it is, looking where it looks, through the same lens */
  F.x=POV.eye.x;F.y=POV.eye.y;F.z=POV.eye.z;F.yaw=POV.yaw;F.pitch=clamp(POV.pitch,-1.55,1.55);F.fovY=clamp(POV.fovY,LENS.long,LENS.wide);
 }else{
  /* from the map: back from the ground in the middle of the screen along the way the screen looks, high enough that a
     24 mm lens takes in about the width the map showed (a screen's width is W/k/√2 metres on the map's diagonal view) */
  const c=unproject(W/2,H*.49),u=unproject(W/2,H*.49-100);
  F.yaw=Math.atan2(u.y-c.y,u.x-c.x);F.pitch=-.62;F.fovY=MM(24);
  const hf=2*Math.atan(Math.tan(F.fovY/2)*W/Math.max(1,H)),span=clamp(W/Math.max(.05,scale())/Math.SQRT2,8,1400),L=span/2/Math.tan(hf/2);
  F.x=c.x-Math.cos(F.yaw)*L*Math.cos(F.pitch);F.y=c.y-Math.sin(F.yaw)*L*Math.cos(F.pitch);F.z=ground(c.x,c.y)+L*Math.sin(-F.pitch);
 }
 F.back=POV.target?{target:POV.target,mode:POV.mode}:null;
 /* a man or a vehicle in the player's hands is let go: the camera is nobody's, and he goes back to his own mind */
 if(POV.control&&window.CinderPOVControl)CinderPOVControl.letGo(true);
 GL.setPOV(null);                          // before F.on: while it is on, setPOV only records the eye to go back to
 F.vx=F.vy=F.vz=0;F.speed=0;F.t=performance.now();F.key=battleKey();F.on=true;
 document.body.classList.add('freecam-on');
 mark();show(true);
}
/* the man (or vehicle) as he is in the battle now: a replay builds the fight again, its men new objects with the old ids */
function now(t     ){const L=t.vehicle?(sim.vehicles||[]):sim.units;return L.includes(t)?t:L.find((x     )=>x&&x.id===t.id)||null;}
function exit(fresh      ){
 if(!F.on)return;
 const b=F.back;F.back=null;F.on=false;POV.on=false;keys.clear();drag=null;
 document.body.classList.remove('freecam-on');
 /* a new battle: only an eye that battle asked for itself (a duel's film camera), never a man of the old one's id */
 const L=b&&b.target?(b.target.vehicle?(sim.vehicles||[]):sim.units):null;
 const t=b&&b.target?(fresh?(L.includes(b.target)?b.target:null):now(b.target)):null;
 if(t){GL.setPOV(t,b.mode);document.body.classList.add('pov-on');}
 else{document.body.classList.remove('pov-on');if(!wasActive&&(GL.active||GL.preparing))GL.setActive(false);}
 mark();show(true);
}
/* I: into the eyes of the man of yours nearest the middle of the picture (pov.js's own rule of who may be looked through) */
function intoEyes(){
 const e=POV.eye,v=POV.F;let best=null,bs=Infinity;
 for(const u of window.CinderPOV?CinderPOV.candidates():[]){
  const dx=u.x-e.x,dy=u.y-e.y,dz=ground(u.x,u.y)+1.2-e.z,d=Math.hypot(dx,dy,dz);
  if(d<.3||d>600)continue;
  const off=Math.acos(clamp((dx*v[0]+dy*v[1]+dz*v[2])/d,-1,1));
  if(off>F.fovY*.5)continue;               // in the picture, no further off the middle than half its height
  const s=off+d/3000;                      // the angle first; at much the same angle the nearer man
  if(s<bs){bs=s;best=u;}
 }
 /* (From every seat) or a seat of a helicopter near the eye, at its own place in it, by the same rule: its crew's and its
    riders' (river-cabin.js; a rider's own place in the air, where his x and y alone put him on the ground) */
 const S=GL.cabin&&GL.cabin.seatNear?GL.cabin.seatNear(e,v,F.fovY):null;
 if(S&&S.score<bs){F.back=null;exit();GL.cabin.goSeat(S.h,S.seat);return;}
 if(!best){say('Nobody of yours near the middle of the picture.');return;}
 F.back=null;exit();
 if(window.CinderPOV)CinderPOV.enter(best);
}
setInterval(()=>{if(F.on&&battleKey()!==F.key)exit(true);mark();},250);

/* ---- flying -------------------------------------------------------------------------------------------------------- */
const keys=new Set(),has=(a     ,b     )=>keys.has(a)||keys.has(b);
F.step=function(t     ){
 const dt=clamp((t-(F.t||t))/1000,0,.1);F.t=t;
 const up=Math.max(0,F.z-ground(F.x,F.y)),fast=has('ShiftLeft','ShiftRight');
 const v=Math.max(1.5,up*.8)*(fast?4:1);
 const f=(has('KeyW','ArrowUp')?1:0)-(has('KeyS','ArrowDown')?1:0),r=(has('KeyD','ArrowRight')?1:0)-(has('KeyA','ArrowLeft')?1:0);
 const z=(keys.has('KeyE')?1:0)-(keys.has('KeyQ')?1:0);
 /* along the line of sight (povMatrix's forward), to the screen's right (−sin ψ, cos ψ), and straight up */
 const cy=Math.cos(F.yaw),sy=Math.sin(F.yaw),cp=Math.cos(F.pitch),sp=Math.sin(F.pitch);
 let wx=cy*cp*f-sy*r,wy=sy*cp*f+cy*r,wz=sp*f+z;const l=Math.hypot(wx,wy,wz);if(l>1){wx/=l;wy/=l;wz/=l;}
 const a=1-Math.exp(-dt*6);
 F.vx+=(wx*v-F.vx)*a;F.vy+=(wy*v-F.vy)*a;F.vz+=(wz*v-F.vz)*a;
 /* (Big guns) kept over the map, but at sea anywhere: the open sea and its bottom go on past the map's edge (atsea.ts),
    and the ships fight kilometres off it */
 const edge=sim.atSea?60000:200;
 F.x=clamp(F.x+F.vx*dt,-edge,sim.map.w+edge);F.y=clamp(F.y+F.vy*dt,-edge,sim.map.h+edge);
 /* (Green light 7.354) no higher than 900 m over the ground, or than what the battle has in the air above that: a
    free-fall stick leaves its aircraft at 3,700 m, and the eye may go up with it (F.top, set by canopy-fx.ts) */
 const g=ground(F.x,F.y);F.z=clamp(F.z+F.vz*dt,g+.25,g+Math.max(900,F.top||0));if(F.z<=g+.25&&F.vz<0)F.vz=0;
 F.speed=Math.hypot(F.vx,F.vy,F.vz);
 show(false);
};

/* ---- keys and the mouse, while it flies ----------------------------------------------------------------------------- */
/* Loaded before pov.js so these are heard first: while the camera flies its keys are its own, and a man's eyes (pov.js),
   his hands (pov-control.js) and the map's keys (game.js) do not hear them. SPACE still pauses. */
const MOVE=new Set(['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight']);
/* the physical key, or, from an input source that sets no code (panels.js), the key the character it made is on */
const NAMED     ={Escape:'Escape',Shift:'ShiftLeft',ArrowUp:'ArrowUp',ArrowDown:'ArrowDown',ArrowLeft:'ArrowLeft',ArrowRight:'ArrowRight'};
const codeOf=(e     )=>e.code||(e.key==='\\'?'Backslash':e.key&&e.key.length===1&&/[a-z]/i.test(e.key)?'Key'+e.key.toUpperCase():NAMED[e.key]||'');
addEventListener('keydown',(e     )=>{
 if(e.target&&e.target.matches&&e.target.matches('input,select,textarea'))return;
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 /* (In hot 7.12) while another file holds the camera (F.held: cockpit.js), the keys are that file's */
 if(F.held)return;
 const c=codeOf(e),eat=()=>{e.preventDefault();e.stopImmediatePropagation();};
 /* \ on a US board; on a UK one the key by the left SHIFT */
 if(c==='Backslash'||c==='IntlBackslash'){eat();if(!e.repeat){if(F.on)exit();else enter();}return;}
 if(!F.on)return;
 if(c==='Escape'){eat();exit();return;}
 if(c==='KeyI'){eat();if(!e.repeat)intoEyes();return;}
 if(c==='KeyL'){eat();if(!e.repeat)film();return;}
 if(c==='KeyH'){eat();if(!e.repeat){help=!help;show(true);}return;}
 if(MOVE.has(c)){eat();keys.add(c);}
},true);
addEventListener('keyup',e=>keys.delete(codeOf(e)),true);
addEventListener('blur',()=>keys.clear());
/* on the window, ahead of the field's own handlers: a drag looks, and no click while it flies is an order */
let drag     =null;
addEventListener('pointerdown',(e     )=>{
 if(!F.on||F.held||e.target!==surface())return;
 e.preventDefault();e.stopImmediatePropagation();
 drag={x:e.clientX,y:e.clientY};try{e.target .setPointerCapture(e.pointerId);}catch(_){}
},true);
addEventListener('pointermove',e=>{
 if(!F.on||!drag||F.held)return;
 e.stopImmediatePropagation();
 const k=F.fovY/Math.max(240,H);
 F.yaw+=(e.clientX-drag.x)*k;F.pitch=clamp(F.pitch-(e.clientY-drag.y)*k,-1.55,1.55);
 drag={x:e.clientX,y:e.clientY};
},true);
addEventListener('pointerup',e=>{if(!F.on||!drag)return;e.stopImmediatePropagation();drag=null;},true);
addEventListener('wheel',e=>{
 if(!F.on||F.held||e.target!==surface())return;
 e.preventDefault();e.stopImmediatePropagation();
 F.fovY=clamp(F.fovY*Math.exp(e.deltaY*.0012),LENS.long,LENS.wide);show(true);
},{capture:true,passive:false});

window.CinderFreeCam={enter,exit,intoEyes,active:()=>F.on,state:F};
})();
