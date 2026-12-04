/* GENERATED from src/jtac-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Pristan 7.10 — the controllers drawn: infrared strobes and marks seen through goggles, the landing zone's lights.

   Near-infrared light is nothing to the naked eye, so nothing here is drawn on the map's own view or through a man's bare
   eyes. Through goggles (nvg.js's tube, which puts its own phosphor colour over the picture), from an aircraft's crew seat
   by night (river-cabin.js's cockpit and door-gun cameras: the crews fly on goggles), or through a camera the panel names
   as an aircraft's (CinderJtacFX.camera), each light that is on shows as the tube shows a point source: a hard bright core
   with a bloom round it that stays a few pixels across however far off it is.

     A STROBE     flashes about fifty times a minute (each its own beat, from its id, so a row of them does not blink as
                  one); a shrouded one shows only to an eye more than 30 degrees above it, as the battle has it
                  (jtac.js shroud).
     A CHEMLIGHT  burns steady and dimmer: an inverted Y of them is the landing zone's pattern as the pilot sees it.
     A PANEL      a faint patch, lit by what light reaches it.

   Each is drawn only inside its reach in the weather (jtac.js kinds and weather) and is hidden by whatever stands in front
   of it by the depth of the picture. Drawing reads the battle and writes nothing. */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderGL||!window.CinderGL.pov)return;
const GL=window.CinderGL,POV=GL.pov;
const API=()=>GL.active&&GL.api?GL.api:null;
const RGBA=(r     ,g     ,b     ,a     )=>window.CinderGLCore.rgba(r,g,b,a);
const JT=()=>window.CinderSim&&CinderSim.Simulation&&CinderSim.Simulation.jtacModel;
const FX={camera:false,always:false,drawn:0};

/* Who is looking, and from where: goggles down (nvg.js marks POV.nvg), a crew's seat in the dark, or an aircraft's camera
   the panel has put up. Null: nothing of this is seen. */
function viewer(){
 if(typeof sim==='undefined'||!sim||!sim.jtac||!sim.jtac.lit)return null;
 if(POV.on&&POV.nvg)return{kind:'goggles',eye:POV.eye};
 const dark=!!(sim.isDark&&sim.isDark());
 if(dark&&POV.free&&POV.free.on&&POV.free.inside)return{kind:'crew',eye:{x:POV.free.x,y:POV.free.y,z:POV.free.z}};
 if(dark&&POV.on&&POV.mode==='cabin')return{kind:'crew',eye:POV.eye};
 if(FX.camera||FX.always){const F=POV.free&&POV.free.on?POV.free:POV.on?POV.eye:null;return F?{kind:'camera',eye:{x:F.x,y:F.y,z:F.z}}:{kind:'camera',eye:null};}
 return null;
}
/* each light its own beat */
function phaseOf(id     ){let h=2166136261;for(let i=0;i<id.length;i++)h=Math.imul(h^id.charCodeAt(i),16777619)>>>0;return(h%1000)/1000;}
/* where to draw it: a man's on the man as he is drawn this frame (at the water's surface when he swims), a laid one where
   it lies */
function placeOf(A     ,L     ){
 if(L.of!=null){
  const u=sim.unitById(L.of);
  if(!u||u.editorRemoved||u.aboardHost||u.mounted)return null;
  const M=JT(),x=A.dX(u),y=A.dY(u),wd=sim.waterDepth?sim.waterDepth(x,y):0;
  if(wd>(M.swim||1.2))return{x,y,z:A.hAt(x,y)+wd+.15};
  const k=u.posture==='prone'?.3:u.posture==='crouch'?1.15:(M.helmet||1.75);
  return{x,y,z:A.hAt(x,y)+k};
 }
 return{x:L.x,y:L.y,z:A.hAt(L.x,L.y)+L.h};
}
function drawAll(){
 const A=API(),V=viewer(),M=JT();
 FX.drawn=0;
 if(!A||!V||!M)return;
 const t=A.dT(),wx=(M.weather||{})[sim.weather]??1,tint=V.kind==='goggles'?null:[.86,1,.84];
 for(const L of sim.jtac.lights){
  if(!L.on)continue;
  const K=M.kinds[L.kind];if(!K)continue;
  const p=placeOf(A,L);if(!p)continue;
  let d=60;
  if(V.eye){
   const hd=Math.hypot(p.x-V.eye.x,p.y-V.eye.y),dz=V.eye.z-p.z;d=Math.hypot(hd,dz);
   if(d>K.range*wx)continue;
   if(L.shroud&&L.kind==='strobe'&&Math.atan2(dz,hd)<Math.PI/2-M.shroud)continue;
  }
  /* the bloom keeps a far light a few pixels across: its size grows with the distance (EST) */
  const fade=1-Math.min(1,d/(K.range*wx)),c=(r     ,g     ,b     ,a     )=>tint?RGBA(r*tint[0],g*tint[1],b*tint[2],a):RGBA(r,g,b,a);
  if(L.kind==='strobe'){
   const ph=((t/(K.period||1.2))+phaseOf(L.id))%1;
   if(ph>(K.flash||.08)/(K.period||1.2))continue;
   A.glowParticle(p.x,p.y,p.z,.12+d*.0018,c(255,255,255,1),1);
   A.glowParticle(p.x,p.y,p.z,.6+d*.009,c(235,255,235,.35+.4*fade),1);
  }else if(L.kind==='chemlight'){
   A.glowParticle(p.x,p.y,p.z,.06+d*.0012,c(250,255,250,.95),1);
   A.glowParticle(p.x,p.y,p.z,.3+d*.005,c(225,250,225,.18+.3*fade),1);
  }else{
   A.glowParticle(p.x,p.y,p.z+.02,.5+d*.002,c(220,240,220,.2+.25*fade),1,.35);
  }
  FX.drawn++;
 }
}
if(typeof appendTacticalEntries==='function'){
 const previousEntries=appendTacticalEntries;
 appendTacticalEntries=function(entries     ){
  previousEntries(entries);
  try{if(viewer())entries.push({depth:1e9,draw:drawAll});}catch(e){/* nothing of the controllers' to draw */}
 };
}
window.CinderJtacFX={model:FX,viewer,draw:drawAll,
 /* the panel's aircraft camera (C2): while it is up, the marks are drawn as the crew's goggles show them */
 set camera(v){FX.camera=!!v;},get camera(){return FX.camera;},
 /* the gallery's overlay: draw them whatever the eye (frames that show what the goggles would) */
 set always(v){FX.always=!!v;},get always(){return FX.always;}};
})();
