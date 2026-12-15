/* GENERATED from src/chassis-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The chassis — the invisible hand, in the page.

   HAND in the view's tools (or Shift-H) puts the mouse in the hand's place. Over a vehicle, the corner or edge nearest
   the pointer is ringed; press and the hand takes hold of it (sim.handGrab, chassis.js), move and the hand moves
   across the ground at its height, roll the wheel and it rises or falls a third of a metre a notch; let go of the
   button and the vehicle is let go, with whatever way it was moving and turning. The vehicle does the rest itself: it
   hangs from that one point under its own weight, swings, lands, rocks and settles, or rolls over. Shift-H again, or ESC,
   gives the mouse back.

   Drawing only: the hand's place goes to the battle as the tests send it (handTo), and nothing else here touches it. */
(function(){
'use strict';
if(typeof document==='undefined'||typeof sim==='undefined')return;
let on=false,hover     =null,held     =null,mouse={x:0,y:0},btn=null;
const LIFT=0.33;

/* The points a hand may take: the hull's corners, top and bottom, and the middles of the roof's edges and of the ends. */
function grips(v     ){
 const b=v._ch;return b&&b.grips||[];
}
function nearest(sx     ,sy     ){
 let best=null,bd=28;
 for(const v of sim.vehicles||[]){
  if(v.editorRemoved||v.departed||!sim.chassisOf||!sim.chassisOf(v))continue;
  for(const g of grips(v)){
   const w=sim.chassisPoint(v,g[0],g[1],g[2]);if(!w)continue;
   const p=project(w.x,w.y,w.z),d=Math.hypot(p.x-sx,p.y-sy);
   if(d<bd){bd=d;best={v,b:g,w};}
  }
 }
 return best;
}
/* The ground point under the pointer at a height: the map's projection undone with that height added back. */
function atHeight(sx     ,sy     ,z     ){return unproject(sx,sy+z*scale()*1.48);}
function canvasEvent(e     ){return e.target&&(e.target.tagName==='CANVAS')&&!(window.CinderGL&&window.CinderGL.pov&&window.CinderGL.pov.on);}

function set(v     ){
 on=v;if(!on&&held){sim.handLet&&sim.handLet();held=null;}
 hover=null;
 const b     =document.querySelector('#handToggle');if(b){b.classList.toggle('active',on);b.style.background=on?'#6b5a2a':'';}
 document.body.style.cursor=on?'grab':'';
}
addEventListener('pointerdown',e=>{
 if(!on||!canvasEvent(e)||e.button!==0)return;
 const n=nearest(e.clientX,e.clientY);
 e.stopImmediatePropagation();e.preventDefault();
 if(!n||!sim.handGrab||!sim.handGrab(n.v,n.b[0],n.b[1],n.b[2]))return;
 held={v:n.v,z:n.w.z};btn=e.pointerId;
 document.body.style.cursor='grabbing';
},true);
addEventListener('pointermove',e=>{
 mouse={x:e.clientX,y:e.clientY};
 if(!on)return;
 if(held){const p=atHeight(e.clientX,e.clientY,held.z);sim.handTo(p.x,p.y,held.z);e.stopImmediatePropagation();}
 else hover=canvasEvent(e)?nearest(e.clientX,e.clientY):null;
},true);
addEventListener('pointerup',e=>{
 if(!on)return;
 if(held){sim.handLet();held=null;document.body.style.cursor='grab';e.stopImmediatePropagation();e.preventDefault();}
 else if(canvasEvent(e))e.stopImmediatePropagation();
},true);
addEventListener('wheel',e=>{
 if(!on||!held)return;
 e.stopImmediatePropagation();e.preventDefault();
 held.z+=e.deltaY<0?LIFT:-LIFT;
 const p=atHeight(mouse.x,mouse.y,held.z);sim.handTo(p.x,p.y,held.z);
},{capture:true,passive:false});
/* Shift-H, because H alone is the order HOLD (command-ui.js hears it first and keeps it). In the capture phase and kept
   here, so game.js's older order keys, which do not look at shift, do not also take it as HOLD. */
addEventListener('keydown',(e     )=>{
 if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
 if(e.code==='KeyH'&&e.shiftKey&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!(window.CinderGL&&window.CinderGL.pov&&window.CinderGL.pov.on)){
  if(!e.repeat)set(!on);
  e.preventDefault();e.stopImmediatePropagation();
 }
 else if(e.code==='Escape'&&on)set(false);
},true);

/* What the hand shows: a ring on the point it would take, and while it holds, the line from the hand to the point. */
function overlay(){
 if(!on||typeof ctx==='undefined')return;
 ctx.save();
 if(held&&sim._hand){
  const HD=sim._hand,w=sim.chassisPoint(held.v,HD.bx,HD.by,HD.bz);
  if(w){
   const a=project(HD.x,HD.y,HD.z),b=project(w.x,w.y,w.z),g=project(HD.x,HD.y,sim.heightAt?sim.heightAt(HD.x,HD.y):0);
   ctx.strokeStyle='#e8c46a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
   ctx.setLineDash([3,4]);ctx.strokeStyle='#e8c46a88';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(g.x,g.y);ctx.stroke();ctx.setLineDash([]);
   ctx.fillStyle='#e8c46a';ctx.beginPath();ctx.arc(a.x,a.y,6,0,Math.PI*2);ctx.fill();
   ctx.font="600 11px ui-monospace,monospace";ctx.fillText((HD.z-(sim.heightAt?sim.heightAt(HD.x,HD.y):0)).toFixed(1)+' m',a.x+9,a.y-6);
  }
 }else if(hover){
  const p=project(hover.w.x,hover.w.y,hover.w.z);
  ctx.strokeStyle='#e8c46a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y,7,0,Math.PI*2);ctx.stroke();
 }
 ctx.font='600 11px ui-monospace,monospace';ctx.fillStyle='#e8c46a';ctx.textAlign='left';
 ctx.fillText(held?'HAND: drag to move, wheel to lift, release to drop':'HAND: press on a corner to take hold (SHIFT-H or ESC to put it away)',14,(typeof H!=='undefined'?H:innerHeight)-110);
 ctx.restore();
}
function install(){
 const tools=document.querySelector('.view-tools');
 if(tools&&!document.querySelector('#handToggle')){
  const b=document.createElement('button');b.id='handToggle';b.textContent='HAND';b.title='The invisible hand: take a vehicle by a corner, lift it, drop it (Shift-H)';
  b.style.cssText='width:auto;font-size:9px;letter-spacing:1px;padding:0 6px';b.onclick=()=>set(!on);tools.append(b);
 }
 if(typeof render==='function'&&!render.hand){const base=render;render=function(         ){const r=base.apply(this,arguments);overlay();return r;};render.hand=true;}
}
addEventListener('DOMContentLoaded',()=>setTimeout(install,0));
if(document.readyState!=='loading')setTimeout(install,0);
window.CinderHand={set,get on(){return on;}};

/* The driving readout. For the vehicle the player has the wheel of (drive-control.js; v.handDriven), what its body's
   engine and gearbox are doing, as chassis.js writes them every step (v.chd): the speed over the ground along its nose,
   the gear the box is in (R, N, 1, 2 ...), the engine's revs as a bar to its governed most with the band it pulls best
   in marked (from its most torque to its rated power), and the throttle the engine is given and the brake. One quiet
   line just over the driving bar, in its style; nothing while nobody drives or the body has no engine, so the battle
   keeps the screen. */
const rd=document.createElement('div');
rd.id='chassisReadout';
rd.style.cssText='position:fixed;left:50%;bottom:150px;transform:translateX(-50%);z-index:1600;display:none;padding:4px 9px;border-radius:5px;'+
 'background:#1e2629c4;border:1px solid #4b5b60;color:#e3e9ea;font:600 11px/1.2 ui-monospace,monospace;letter-spacing:.04em;pointer-events:none;white-space:nowrap';
const bar=(k     ,w     ,band      )=>'<span style="display:inline-block;vertical-align:middle;position:relative;width:'+w+'px;height:6px;margin-left:4px;background:#0d1214;border:1px solid #3d4a4e">'+
 '<span data-k="'+k+'" style="position:absolute;left:0;top:0;bottom:0;width:0;background:#cfd8da"></span>'+
 (band?'<span data-k="band" style="position:absolute;top:-3px;bottom:-3px;border-left:1px solid #e8a33b;border-right:1px solid #e8a33b"></span>':'')+'</span>';
rd.innerHTML='<span data-k="kmh" style="display:inline-block;min-width:58px;text-align:right">0 km/h</span>'+
 '<span data-k="gear" style="display:inline-block;min-width:12px;margin:0 7px;padding:0 3px;border:1px solid #6d7d82;border-radius:3px;text-align:center">N</span>'+
 bar('rpm',90,true)+'<span data-k="rpmn" style="display:inline-block;min-width:44px;margin-left:5px;color:#9fb0b4">0</span>'+
 '<span style="color:#9fb0b4">T</span>'+bar('th',30)+'<span style="color:#9fb0b4;margin-left:7px">B</span>'+bar('br',30)+
 /* (the bike) a motorcycle's dash shows its lean */
 '<span data-k="lean" style="display:none;min-width:52px;margin-left:8px;color:#e3e9ea"></span>';
const K     ={};
function mountReadout(){if(rd.isConnected||!document.body)return;document.body.append(rd);for(const e of (rd.querySelectorAll('[data-k]')       ))K[e.dataset.k]=e;}
let shown     =null;
function readout(){requestAnimationFrame(readout);update();}
function update(){
 const CM=window.CinderSim&&CinderSim.Simulation&&CinderSim.Simulation.chassisModel;
 const v=CM&&CM.on&&typeof sim!=='undefined'&&sim&&sim.vehicles?sim.vehicles.find((x     )=>x.handDriven&&!x.editorRemoved&&!x.departed):null;
 const D=v&&v.chd;
 if(!D){if(shown!==null){rd.style.display='none';shown=null;}return;}
 mountReadout();
 const E=v._ch&&v._ch.eng&&v._ch.eng.P,mx=E&&E.max||3000,rpm=Math.max(0,D.rpm||0);
 if(shown!==v){
  rd.style.display='block';shown=v;
  /* the band it pulls best in, from the engine's own figures */
  if(E&&K.band){K.band.style.left=(100*E.rpmT/mx).toFixed(1)+'%';K.band.style.width=(100*(E.rpmP-E.rpmT)/mx).toFixed(1)+'%';}
 }
 K.kmh.textContent=Math.round(Math.abs(D.kmh||0))+' km/h';
 K.gear.textContent=D.gear!=null?String(D.gear):'N';
 K.gear.style.color=D.gear==='R'?'#e8a33b':'#e3e9ea';
 K.rpm.style.width=Math.min(100,100*rpm/mx).toFixed(1)+'%';
 K.rpm.style.background=rpm>.97*mx?'#e8a33b':'#cfd8da';
 K.rpmn.textContent=String(Math.round(rpm/50)*50);
 K.th.style.width=Math.min(100,100*Math.max(0,D.throttle||0)).toFixed(0)+'%';
 const C=v.ctl,br=C?Math.max(C.brake||0,C.handbrake?1:0):0;
 K.br.style.width=Math.min(100,100*br).toFixed(0)+'%';
 K.br.style.background=C&&C.handbrake?'#e8a33b':'#cfd8da';
 const BK=CinderSim.Simulation.bike,b=v._ch;
 if(K.lean){if(b&&b.bike&&BK){K.lean.style.display='inline-block';const l=BK.leanOf(b)*57.2958;K.lean.textContent=(l<0?'L ':'R ')+Math.abs(l).toFixed(0)+'°';}else K.lean.style.display='none';}
}
requestAnimationFrame(readout);
window.CinderChassisReadout={update,el:rd};

/* (wave 2) The circuit's asphalt. The ground's picture (district.js) paints every road in its biome's colour for a road,
   which on the thaw's open ground is a pale track; the ground's kinds (ground-kind.js, sward.js) already say asphalt
   there, and the terrain's shader draws asphalt's grain and cracks over whatever colour is under them. So the circuit's
   roads (sim.roads with circuit, racing.ts) are painted the colour of a dark, fresh-laid racing surface over the
   district's road after every other painter has had the picture (this file loads after them, so its wrapper is the
   outermost), as Pristan's painter colours its own roads by their surface (pristan-fx.js). Drawing only, and only for
   a battle with a circuit, which only the chassis lays.
   (Two wheels round 7.374) Each length in the colour of its own surface (racing.ts sections: the chassis's wheels and the
   sward's kinds read the same word), a stage's gravel grey-buff and its earth brown as Pristan's painter has them; painted
   asphalt, Cinder Fell's gravel was drawn as a dark racing surface its wheels found loose. */
const ASPHALT='#46484b',PAINT     ={asphalt:ASPHALT,gravel:'#857e70',dirt:'#6d604f',earth:'#6d604f',mud:'#6d604f'};
if(typeof rebuildDistrict==='function'){
 const prev=rebuildDistrict;
 rebuildDistrict=function(         ){
  const r=prev.apply(this,arguments);
  try{
   const CM=window.CinderSim&&CinderSim.Simulation.chassisModel,R=typeof sim!=='undefined'&&sim&&sim.roads;
   if(CM&&CM.on&&R&&R.some((x     )=>x&&x.circuit)&&typeof districtTexture!=='undefined'){
    const c=districtTexture.getContext('2d'),sx=districtTexture.width/sim.map.w,sy=districtTexture.height/sim.map.h;
    c.save();c.scale(sx,sy);c.lineCap='round';c.lineJoin='round';
    for(const rd of R){
     if(!rd||!rd.circuit||!rd.points||rd.points.length<2)continue;
     c.strokeStyle=PAINT[rd.surface]||ASPHALT;c.lineWidth=rd.width||10;c.beginPath();c.moveTo(rd.points[0][0],rd.points[0][1]);
     for(let i=1;i<rd.points.length;i++)c.lineTo(rd.points[i][0],rd.points[i][1]);
     c.stroke();
    }
    c.restore();
   }
  }catch(e){console.warn('Cinderline chassis: the circuit\'s paint',e);}
  return r;
 };
}
})();
