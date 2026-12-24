/* GENERATED from src/drive-control.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Headquarters 4.9 — taking the wheel.

   Looking from a vehicle (pov.js, I with it selected), F takes the wheel (drive.js) and the view goes to the
   driver's seat. The keys are the pedals and the wheel:

     W            throttle                       S   brake; at a stand, reverse
     A D          steer                          SPACE   handbrake
     B            the driver's seat / behind the vehicle
     6            its headlamps (By their own light 7.422: the player's own key for his light); SHIFT, its spotlight, if it has one
     F            let go of the wheel: it stops where it is      ESC   back to the map

   Whose vehicle: one of yours, or any at the base. A vehicle the simulation was driving stops being driven by
   it while the player has it; let go, and it stays where it was left. */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderGL||!window.CinderGL.pov||!window.CinderPOV)return;
const GL=window.CinderGL,POV=GL.pov;
let v     =null,lastMode     =null,hudSaid='';
const keys=new Set();
const DRIVE_KEYS=new Set(['KeyW','KeyA','KeyS','KeyD','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
const hud=document.createElement('div');
hud.id='driveHud';
hud.style.cssText='position:fixed;left:50%;bottom:118px;transform:translateX(-50%);z-index:1600;display:none;padding:6px 10px;border-radius:5px;'+
 'background:#1e2629d9;border:1px solid #4b5b60;color:#e3e9ea;font:600 11px/1.3 ui-monospace,monospace;letter-spacing:.04em;text-align:center;pointer-events:none';
document.body.append(hud);

const helmed=(t     )=>!!(t&&t.ship&&t.helm&&t.hull);
function mine(t     ){return t&&t.vehicle&&!helmed(t)&&t.hp>0&&!t.destroyed&&(sim.autoplay||t.team===0||sim.place);}
/* (Same keys 7.295) whether F would give the player this wheel: what pov.ts says on the line along the bottom */
function can(t     ){return!!(mine(t)&&sim.takeWheel);}
function take(t     ){
 if(!mine(t)||!sim.takeWheel||!sim.takeWheel(t))return false;
 v=t;lastMode=POV.mode;POV.mode='driver';POV.yawOff=0;POV.pitchOff=0;POV.zoom=1;
 hud.style.display='block';
 return true;
}
function letGo(){
 if(v){(v       ).lampSet=null;if(sim.leaveWheel)sim.leaveWheel(v);}
 v=null;keys.clear();hud.style.display='none';
 if(POV.target&&POV.target.vehicle&&lastMode&&lastMode!=='driver')POV.mode=lastMode;
}
addEventListener('keydown',(e     )=>{
 if(e.target&&e.target.matches&&e.target.matches('input,select,textarea'))return;
 /* (Same keys 7.295) the air viewer full screen over the battle: the keys are its own (keys.ts) */
 if((window       ).CinderKeys&&(window       ).CinderKeys.covered())return;
 if(!window.CinderPOV.active()||!POV.target||!POV.target.vehicle){if(v)letGo();return;}
 const eat=()=>{e.preventDefault();e.stopImmediatePropagation();};
 /* (Same keys 7.295) a vessel with a helm is taken at her helm (atsea-ui.ts): F is left to it. This had given a ship to the
    land's wheel, and the helm's own F (let go) never came. */
 if(e.code==='KeyF'&&!e.repeat){if(!v&&helmed(POV.target))return;eat();if(v)letGo();else if(!take(POV.target)){}return;}
 if(!v)return;
 /* (On the boom 7.311) the wheel's zoom is the seat's picture or the boom's length: neither carries to the other */
 if(e.code==='KeyB'&&!e.repeat){eat();POV.mode=POV.mode==='driver'?'chase':'driver';POV.zoom=1;return;}
 {const KS=(window       ).CinderKeySlots,n=KS?KS.digitOf(e.code):null;
  if(n!=null&&KS.at(n)==='light'&&(sim       ).playerVehicleLamp){eat();if(!e.repeat){const r=(sim       ).playerVehicleLamp(v,e.shiftKey?'spot':'head');said=r.words;saidAt=performance.now();}return;}}
 if(DRIVE_KEYS.has(e.code)){eat();keys.add(e.code);}
},true);
let said='',saidAt=-1e9;
addEventListener('keyup',e=>{if(DRIVE_KEYS.has(e.code))keys.delete(e.code);},true);
addEventListener('blur',()=>keys.clear());

/* The pedals and the wheel, every frame, into the vehicle's hands. */
function frame(){
 requestAnimationFrame(frame);
 if(!v)return;
 if(!window.sim||!sim.vehicles||!sim.vehicles.includes(v)||v.hp<=0||!window.CinderPOV.active()||POV.target!==v){letGo();return;}
 const h=v.hand;if(!h)return;
 const fwd=keys.has('KeyW')||keys.has('ArrowUp'),back=keys.has('KeyS')||keys.has('ArrowDown');
 const left=keys.has('KeyA')||keys.has('ArrowLeft'),right=keys.has('KeyD')||keys.has('ArrowRight');
 h.throttle=(fwd?1:0)-(back?1:0);
 /* Right on the screen is right for the driver: (−sin ψ, cos ψ) looking along ψ, so a turn to the right is ψ growing. */
 const want=(left?-1:0)+(right?1:0);
 /* (the chassis 7.26) On a body the keys go to the hands as they are: the wheel is turned at a hand's rate in the battle's
    own time (driver.ts driverHands), not eased here once a frame. */
 const S=CinderSim.Simulation;
 if(S.drivesOnChassis&&S.drivesOnChassis(sim)&&S.drivableBody(sim,v))h.steer=want;
 else h.steer+=(want-h.steer)*.25;
 h.handbrake=keys.has('Space')?1:0;
 if(v.lampSet&&v.lampSet.spot&&POV.look&&(sim       ).playerLampAim)(sim       ).playerLampAim(v,POV.look.yaw,POV.look.pitch);
 const s=v.speedSigned??v.speedNow??0,cls=sim.vehicleClass?sim.vehicleClass(v):{};
 const road=sim.onRoad&&sim.onRoad(v.x,v.y);
 /* (Same keys 7.295) its keys as caps (keys.ts), the line rebuilt only when its words change */
 const line=(cls.name||'Vehicle').toUpperCase()+' · '+Math.round(Math.abs(s)*3.6)+' km/h'+(s<-.1?' · REVERSE':'')+(road?' · ROAD':' · OFF THE ROAD')+
  (sim.vehicleDriven&&!sim.vehicleDriven(v)?' · NOBODY ABLE TO DRIVE':'')+(performance.now()-saidAt<2200?' · '+said.toUpperCase():'')+' · {W S} throttle, brake · {A D} steer · {SPACE} handbrake · {B} view · {'+((window       ).CinderKeySlots?(window       ).CinderKeySlots.say('light'):'6')+'} lamps · {F} let go';
 if(line!==hudSaid){hudSaid=line;const CK=(window       ).CinderKeys;if(CK)hud.innerHTML=CK.html(line);else hud.textContent=line.replace(/[{}~]/g,'');}
}
requestAnimationFrame(frame);
window.CinderDrive={take,letGo,can,active:()=>!!v,vehicle:()=>v};
})();
