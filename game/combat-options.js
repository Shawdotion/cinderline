/* GENERATED from src/combat-options.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Optional tactical pacing, carried sidearms and persistent impact records. */
(function(){
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const setup=P.setup,spawn=P.newInfantry,options=P.weaponOptions,shoot=P.shoot,step=P.step,move=P.movementFactor,hit=P.applyProjectileHit,vehicleHit=P.vehicleImpact,incap=P.incapacitate;
S.weaponProfiles.m9={name:'M9 service pistol',caliber:'9×19 mm',mass:.008,drag:.0031,speed:350,range:45,cyclic:null,magazine:15,reserve:30,reload:2.1,spread:2.1,aim:.24,burst:1,pause:.38,move:1,sound:'m9_9mm'};
S.paces={slow:{label:'Cautious walk',factor:.65,effort:-.004},walk:{label:'Walk',factor:1,effort:0},run:{label:'Run',factor:1.75,effort:.014},sprint:{label:'Sprint',factor:2.5,effort:.046}};
P.weaponOptions=function(u     ){return u.weapon==='PISTOL'?['m9']:options.call(this,u);};
/* 6.3.2: a person of the town is nobody's soldier. outbreak.js takes the sidearm newInfantry gave him (u.sidearm=null),
   and this, run for every man every step, filled it again with an issued pistol (??= takes null for "none yet"): every
   townsman carried an M9 nobody could see and drew it when one of them came close with his hands empty. With
   civ-arms.js (S.civArmsModel) on, a townsman has no sidearm: the only gun he has is his own, which that file puts in
   his hands. Off, as before. */
P.initCombatOptions=function(u     ){if(!u||u.vehicle||u.zombie)return;u.activeSlot??='primary';u.paceOrder??='auto';u.pace??='walk';u.impactHistory??=[];
 if(u.civilian&&S.civArmsModel&&S.civArmsModel.on===true){u.sidearm=false;return;}
 u.sidearm??=this.sidearmIssue(u);};
/* The sidearm by kit (Living 1, police.js): an army whose kit names one issues it with its own magazine; every army
   before the police issues the M9. Read only with the police model on. */
P.sidearmIssue=function(u     ){
 const id=S.policeModel&&S.policeModel.on&&this.factionOf?(this.kitFactionOf?this.kitFactionOf(u):this.factionOf(u.team)).kit.sidearm:null,w=id&&S.weaponProfiles[id];
 return w?{weapon:'PISTOL',weaponId:id,rounds:w.magazine,reserveRounds:w.reserve,reloadUntil:0,cooldown:0,stowedAt:this.time}
  :{weapon:'PISTOL',weaponId:'m9',rounds:15,reserveRounds:30,reloadUntil:0,cooldown:0,stowedAt:this.time};
};
P.setup=function(){setup.call(this);this.aiProfile=S.settings?.aiProfile==='classic'?'classic':'tactical';for(const u of this.units)this.initCombatOptions(u);};
P.newInfantry=function(...args       ){const u=spawn.apply(this,args);this.initCombatOptions(u);return u;};
P.switchWeapon=function(u     ,slot     ){
 this.initCombatOptions(u);if(u.vehicle||u.zombie||u.activeSlot===slot||!['primary','secondary'].includes(slot))return false;
 const snapshot={weapon:u.weapon,weaponId:u.weaponId,rounds:u.rounds,reserveRounds:u.reserveRounds,reloadUntil:u.reloadUntil||0,cooldown:u.cooldown||0,stowedAt:this.time};
 const next=slot==='primary'?u.primaryWeapon:u.sidearm;if(!next)return false;
 if(u.activeSlot==='primary')u.primaryWeapon=snapshot;else u.sidearm=snapshot;
 Object.assign(u,next);u.cooldown=Math.max(0,next.cooldown-(this.time-next.stowedAt),next.reloadUntil-this.time,.65);u.activeSlot=slot;u.switchUntil=this.time+.65;u.aimTarget=null;u.burstRemaining=0;u.intent=slot==='secondary'?'Drawing sidearm for close threat':'Returning to primary weapon';return true;
};
P.chooseWeapon=function(u     ){
 if(!u.alive||u.vehicle||u.zombie||this.time<(u.switchUntil||0)||this.time<(u.weaponOverrideUntil||0))return;
 /* Hands 6.7.2 (hands.js): which weapon is one sum, seconds to his next useful shot, the act's own time in it. */
 if(S.handlingModel&&S.handlingModel.on&&this.handsChoose)return this.handsChoose(u);
 const target=(u.seen||[]).map((id     )=>this.entity(id)).filter((v     )=>v?.alive&&!v.vehicle).sort((a     ,b     )=>dist(u,a)-dist(u,b))[0];
 const close=target&&dist(u,target)<14;
 if(u.activeSlot!=='secondary'){
  if(close&&u.sidearm?.rounds>0&&(u.rounds<=0||u.reloadUntil-this.time>.8||u.weapon==='AT'&&dist(u,target)<10))this.switchWeapon(u,'secondary');
 }else if(!close||dist(u,target)>20||u.rounds<=0&&u.primaryWeapon?.rounds>0&&u.primaryWeapon.reloadUntil<=this.time)this.switchWeapon(u,'primary');
};
P.setPace=function(ids     ,pace     ){if(pace!=='auto'&&!S.paces[pace])return;for(const u of this.units)if(ids.includes(u.id)&&u.alive)u.paceOrder=pace;};
P.choosePace=function(u     ){
 if(u.zombie)return;
 if(!u.path.length||u.posture==='prone'){u.pace='walk';return;}
 let pace=u.paceOrder!=='auto'?u.paceOrder:u.slotPace&&u.slot&&!u.manual?u.slotPace:this.aiProfile==='classic'?'walk':u.suppression>.5?'sprint':u.plan==='WITHDRAW'?'run':u.seen.length||this.indoors(u)?'slow':u.tacticalRole==='MOVE'?'run':'walk';
 if(u.fatigue>.8||u.vitals?.legs>.4||u.vitals?.blood<.8)pace=['run','sprint'].includes(pace)?'walk':pace;
 else if(u.fatigue>.55&&pace==='sprint')pace='run';
 if(u.posture==='crouch'&&pace==='sprint')pace='run';u.pace=pace;
};
P.movementFactor=function(u     ){return move.call(this,u)*(u.zombie?1:S.paces[u.pace||'walk'].factor);};
P.shoot=function(u     ,target     ){if(this.time<(u.switchUntil||0))return;if(S.handlingModel&&S.handlingModel.on&&this.handsGate&&this.handsGate(u))return;if(u.path?.length&&u.pace==='sprint'&&!u.vehicle)return;shoot.call(this,u,target);};
P.applyProjectileHit=function(u     ,p     ){
 const a=u.angle||0,dx=p.x-u.x,dy=p.y-u.y,region=this.hitRegion(u,p);
 (u.impactHistory??=[]).push({time:this.time,region,energy:Math.round(p.energy||0),forward:dx*CinderDMath.cos(a)+dy*CinderDMath.sin(a),side:-dx*CinderDMath.sin(a)+dy*CinderDMath.cos(a),height:p.z-this.heightAt(u.x,u.y),posture:u.posture,owner:p.owner});
 if(u.impactHistory.length>40)u.impactHistory.shift();hit.call(this,u,p);
};
P.recordSurfaceImpact=function(o     ,p     ,h     ){const a=o.angle||0,dx=p.x-o.x,dy=p.y-o.y;(o.impactHistory??=[]).push({time:this.time,energy:Math.round(p.energy||0),forward:dx*CinderDMath.cos(a)+dy*CinderDMath.sin(a),side:-dx*CinderDMath.sin(a)+dy*CinderDMath.cos(a),height:p.z-this.heightAt(o.x,o.y),face:h.axis,owner:p.owner});if(o.impactHistory.length>40)o.impactHistory.shift();};
P.vehicleImpact=function(v     ,p     ,h     ){const record=vehicleHit.call(this,v,p,h),a=v.angle||0,dx=p.x-v.x,dy=p.y-v.y;if(record)record.point={forward:dx*CinderDMath.cos(a)+dy*CinderDMath.sin(a),side:-dx*CinderDMath.sin(a)+dy*CinderDMath.cos(a),height:p.z-this.heightAt(v.x,v.y)};return record;};
P.incapacitate=function(u     ,dead     ,reason     ){if(!u.corpseKnownTeams)u.corpseKnownTeams=[u.team];for(const team of [0,1])if(!u.corpseKnownTeams.includes(team)&&this.units.some((v     )=>v.alive&&v.team===team&&dist(v,u)<45*this.visibility&&this.sight(v,u)))u.corpseKnownTeams.push(team);incap.call(this,u,dead,reason);if(!u.alive){u.fellAt??=this.time;u.fallenAngle??=u.angle;}};
P.step=function(dt     ){
 if(this.result)return;
 if(this.time>=(this.corpseCheckAt||0)){this.corpseCheckAt=this.time+2;for(const u of this.units)if(!u.alive&&!u.editorRemoved){u.corpseKnownTeams??=[u.team];for(const team of [0,1])if(!u.corpseKnownTeams.includes(team)&&this.units.some((v     )=>v.alive&&v.team===team&&dist(v,u)<30*this.visibility&&this.sight(v,u)))u.corpseKnownTeams.push(team);}}
 for(const u of this.units)if(u.alive&&!u.zombie){this.initCombatOptions(u);this.chooseWeapon(u);this.choosePace(u);if(u.path.length&&!(S.effortModel&&S.effortModel.on===true))u.fatigue=clamp(u.fatigue+dt*(S.paces[u.pace]?.effort||0),0,1);}
 step.call(this,dt);
};
})();
