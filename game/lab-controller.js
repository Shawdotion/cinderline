/* GENERATED from src/lab-controller.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Isolated inspection range: real weapons, ballistics and sound, without AI. */
(function(root){
class SoldierLab{                                                                                                                                                                                                 
 constructor(sim     ){
  this.sim=sim;this.shooter=sim.units[0];this.continuous=false;this.pending=0;this.frozen=false;this.holdLight=false;this.traces=[];
  sim.operationSeed=741;sim.map={w:28,h:24};
  for(const k of ['relief','roads','zones','buildings','sectors','smokes','sites','decals','objects','vehicles','projectiles','effects'])sim[k]=[];
  if(sim.smokeField)sim.smokeField=null;
  sim.units=[this.shooter];sim.time=1;sim.stats.shots=0;sim.result=null;sim.mode='skirmish';sim.autoplay=true;
  Object.assign(this.shooter,{id:0,x:14,y:16,angle:-Math.PI/2,posture:'stand',stanceOrder:'stand',path:[],suppression:0,fatigue:0,hp:100,alive:true,dead:false,incapacitated:false,buildSite:null,manual:true,shotAt:-10});
  this.wall=sim.object(14,12,12,.45,3.2,'brick',1000000);
  sim.object(20,16,.45,8,3.2,'concrete',1000000);sim.object(10,18,2,2,1,'wood',1000000);
  // Target the backstop itself so the normal obstruction check permits the shot.
  this.target=this.wall;this.equip('m4a1');sim.rebuildSpatial();
 }
 equip(id     ){const role=({m4a1:'RIFLE',m249:'MG',m240b:'MG',m110:'MARKSMAN',m9:'PISTOL'}       )[id];if(!role||!CinderSim.Simulation.weaponProfiles[id])return false;this.shooter.weapon=role;this.sim.equipWeapon(this.shooter,id);this.shooter.cooldown=0;this.pending=0;return true;}
 stance(value     ){if(['stand','crouch','prone'].includes(value))this.shooter.posture=this.shooter.stanceOrder=value;}
 fire(){this.frozen=false;this.pending=Math.min(3,this.pending+1);}
 reload(){if(this.sim.time<(this.shooter.reloadUntil||0))return;this.sim.reloadWeapon(this.shooter);this.frozen=false;}
 reset(){this.continuous=false;this.pending=0;this.frozen=false;this.sim.projectiles=[];this.sim.effects=[];this.traces=[];this.sim.stats.shots=0;this.shooter.shotAt=-10;this.equip(this.shooter.weaponId);}
 muzzle(){const u=this.shooter;return{x:u.x+Math.cos(u.angle)*.45,y:u.y+Math.sin(u.angle)*.45,z:u.posture==='prone'?.5:u.posture==='crouch'?1.1:1.6};}
 step(dt     ){
  if(this.frozen)return;
  const s=this.sim,u=this.shooter;s.time+=dt;s.tick++;u.cooldown=Math.max(0,u.cooldown-dt);
  s.effects=s.effects.filter((e     )=>!e.labHeld&&(e.life-=dt)>0);this.traces=this.traces.filter((e     )=>(e.life-=dt)>0);
  for(const p of s.projectiles){const end={x:p.x+p.vx*dt,y:p.y+p.vy*dt,z:p.z+p.vz*dt},hit=s.ray(p,end),f=hit?.t??1;this.traces.push({a:{x:p.x,y:p.y,z:p.z},b:{x:p.x+(end.x-p.x)*f,y:p.y+(end.y-p.y)*f,z:p.z+(end.z-p.z)*f},life:.065});}
  s.updateProjectiles(dt);
  if((this.pending||this.continuous)&&u.cooldown<=0){const before=s.stats.shots;s.shoot(u,this.target);if(s.stats.shots>before){this.pending=Math.max(0,this.pending-1);u.intent='Firing';}}
  if(this.holdLight)s.effects.push({...this.muzzle(),type:'muzzle',life:1,max:1,scale:1,labHeld:true});
 }
 status(){const s=this.sim,u=this.shooter,w=s.ensureWeapon(u);return{weapon:w.name,caliber:w.caliber,sound:w.sound,posture:u.posture,rounds:u.rounds,reserve:u.reserveRounds,shots:s.stats.shots,continuous:this.continuous,frozen:this.frozen,reload:Math.max(0,(u.reloadUntil||0)-s.time),action:this.frozen?'Frozen':s.time<u.reloadUntil?'Reloading':this.pending||this.continuous?u.intent:'Ready'};}
}
root.CinderSoldierLab=SoldierLab;
})(globalThis);
