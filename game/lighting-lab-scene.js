/* GENERATED from src/lighting-lab-scene.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Loaded only by the inspection lab; normal battles keep their own renderer. */
(function(){
/* This lab inspects the 2D surface-lighting pipeline and draws its own articulated figure, so it
   runs on the Canvas 2D renderer — for this page only, without changing the player's choice. */
if(window.CinderGL&&window.CinderGL.setActive)window.CinderGL.setActive(false,{persist:false});
const range=new CinderSoldierLab(sim),shooter=range.shooter;
paused=false;speed=1;acc=0;selected=[];zoom=1.8;pan={x:0,y:0};rotation=0;loopRounds=false;
sim.aiProfile='classic';sim.commandNet=null;sim.transports=[];sim.facilityProjects=[];sim.timeOfDay='night';sim.lighting='moonlit';sim.weather='CLEAR';sim.onSound=playSound;
sim.step=(dt     )=>range.step(dt);
districtKey='';reliefKey='';winterSprites.clear();
const style=document.createElement('style');style.textContent='body>*:not(#battlefield):not(script):not(style){display:none!important}';document.head.append(style);
function center(){pan={x:0,y:0};const p=project(shooter.x,shooter.y,.8);pan={x:W*.48-p.x,y:H*.59-p.y};}
center();addEventListener('resize',center);
let soundWanted=true,level=.45;
async function unlock(){if(!soundWanted)return;enableAudio();audioOn=true;audio.player.setVolume(level);await audio.ac.resume();}
// Articulated inspection model. Barrel endpoint matches the simulation muzzle.
soldier=function(u     ){
 const prone=u.posture==='prone',crouch=u.posture==='crouch',reload=sim.time<u.reloadUntil;
 const kick=Math.max(0,1-(sim.time-u.shotAt)/.16)*.07,aim=u.angle,k=scale();
 const p     =(f     ,side     ,z     )=>project(u.x+Math.cos(aim)*f-Math.sin(aim)*side,u.y+Math.sin(aim)*f+Math.cos(aim)*side,z);
 const limb=(a     ,b     ,color     ,width     )=>{line(p(...a),p(...b),'#263333',Math.max(2,k*(width+.035)));line(p(...a),p(...b),color,Math.max(1,k*width));};
 const hip=prone?[-.5,0,.24]:[crouch?-.2:0,0,crouch?.57:.86],shoulder=prone?[-.08-kick,0,.42]:[-.12-kick,0,crouch?.99:1.43];
 winterShadow(u.x,u.y,.5,prone?1.6:.6,prone?.5:crouch?1.2:1.8);
 for(const side of [-1,1]){
  const knee=prone?[-1,side*.2,.13]:crouch?[side>0?.16:-.38,side*.16,side>0?.48:.12]:[side*.08,side*.16,.43];
  const foot=prone?[-1.45,side*.24,.09]:[crouch?(side>0?.18:-.69):.1,side*.17,.08];
  limb(hip,knee,'#89927a',.17);limb(knee,foot,'#78836d',.15);limb(foot,[foot[0]+.15,foot[1],.06],'#394743',.17);
 }
 limb(hip,shoulder,'#6e8069',.34);limb([hip[0]+.02,0,hip[2]+.13],[shoulder[0]+.02,0,shoulder[2]-.06],'#a3a78a',.27);
 const mz=prone?.5:crouch?1.1:1.6,hand=reload?[-.05,Math.sin(sim.time*12)*.13,mz-.27]:[.17-kick,0,mz-.09];
 for(const side of [-1,1]){const elbow=[-.3-kick,side*.29,mz-.3];limb([shoulder[0],side*.2,shoulder[2]],elbow,'#89927a',.12);limb(elbow,hand,'#8d987f',.095);}
 const head=p(shoulder[0]+.015,0,prone?.6:crouch?1.25:1.73);
 ctx.fillStyle='#b6a58a';ctx.beginPath();ctx.ellipse(head.x,head.y,k*.105,k*.13,0,0,7);ctx.fill();
 ctx.fillStyle='#8e9c86';ctx.beginPath();ctx.ellipse(head.x,head.y-k*.08,k*.15,k*.105,-.12,0,7);ctx.fill();
 const rear=[(u.weapon==='PISTOL'?.18:-.42)-kick,0,mz-.04],front=[.45-kick,0,mz-(reload?.3:0)];
 limb(rear,front,'#394844',u.weapon==='MG'?.075:.048);
 if(u.weapon==='PISTOL')limb([.2-kick,0,mz-.04],[.14-kick,0,mz-.2],'#404e48',.07);
 else{limb([-.29-kick,0,mz-.04],[-.06-kick,0,mz-.04],'#738277',.1);limb([-.03-kick,0,mz-.04],[-.09-kick,0,mz-.23],'#404e48',.07);}
 if(u.weapon==='MARKSMAN')limb([-.22,0,mz+.09],[.03,0,mz+.09],'#364541',.055);
};
const priorEffects=effects;
effects=function(){priorEffects();ctx.save();for(const t of range.traces){ctx.globalAlpha=t.life/.065;line(project(t.a.x,t.a.y,t.a.z),project(t.b.x,t.b.y,t.b.z),'#ffe6a5',1.5);}ctx.restore();};
canvas.addEventListener('pointerdown',(e     )=>{if(e.button!==1)e.stopImmediatePropagation();},true);
addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();e.stopImmediatePropagation();range.frozen=!range.frozen;}},true);
window.lightLab={
 configure(o     ){if(o.weapon&&o.weapon!==shooter.weaponId)range.equip(o.weapon);range.stance(o.posture);sim.weather=o.weather;sim.timeOfDay=o.time;sim.lighting=o.lighting;speed=Number(o.speed)||1;range.holdLight=!!o.holdLight;},
 async fire(){await unlock();range.fire();paused=false;},
 async live(){if(range.continuous){range.continuous=false;return;}await unlock();range.continuous=true;range.frozen=false;paused=false;},
 async reload(){await unlock();range.reload();paused=false;},
 freeze(){range.frozen=!range.frozen;},
 async sound(enabled     ){soundWanted=enabled;audioOn=enabled;if(enabled)await unlock();else if(audio)await audio.ac.suspend();},
 volume(value     ){level=Math.max(0,Math.min(1,value));if(audio)audio.player.setVolume(level);},
 rotate(){rotation+=Math.PI/4;center();},zoom(value     ){zoom=Number(value);center();},
 cover(){range.wall.hp=range.wall.hp>0?0:1000000;sim.rebuildSpatial();return range.wall.hp<=0;},
 reset(){range.reset();paused=false;},
 status(){return{...range.status(),audio:soundWanted?(audio?.ac.state==='running'?'On':'Ready — starts on fire'):'Muted',lights:surfaceLightStats.lights,lightingMs:surfaceLightStats.milliseconds};}
};
})();
