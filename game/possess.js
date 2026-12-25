/* GENERATED from src/possess.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The War 4.0 — taking a man's place: the player's hands on one soldier.

   Looking through a man's eyes (pov.js) was watching. This is doing: the player takes one man — his
   legs, his eyes, his rifle — and the simulation stops deciding for him. Everything else about him stays
   his: his skills, his heart, his fear, how tired he is, what he is carrying, how fast he can turn lying
   on his belly, whether his rifle jams. The player does not get a better soldier than the one he took.

     HIS LEGS     go where the player steers, at the pace asked for and the ground allows, his trunk
                  facing where the player is looking — walking backwards and sideways is slower, as it
                  is for everybody (senses.js).
     HIS RIFLE    fires where the player is pointing it, through the same ballistics as every other
                  round. How far it strays is the man's: steady and aimed down the sights, a little; from
                  the hip, a lot; on the move, more; with rounds cracking past, more again. The shot is
                  his — rounds counted, practice earned, fouling and stoppages as anybody's.
     HIS SECTION  still takes orders, and the player can give them from where he lies (pov.js).

   The simulation's own reflexes for him are off — he does not go to ground by himself, he does not
   return fire by himself — because the player is his reflexes. Releasing him gives him back to his
   section's drill. Player input is input, like an order; nothing here draws on the battle's stream except
   the shot itself, which is a shot. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const baseThink=P.aiThink,basePace=P.choosePace,baseChoose=P.chooseWeapon,baseWant=P.bodyWant,baseSpread=P.baseSpread,baseArousal=P.arousal,baseThinkUnit=P.thinkUnit;

const HANDS={
 /* Dispersion of a player's shot before the man's skill and the weapon multiply it (radians, half-width). */
 ads:.0016,hip:.011,move:{ads:.009,hip:.02},sprint:.05,suppression:.02,fatigue:.006,
 step:1.6            // metres ahead the legs are sent each time the player steers
};
/* ...and nearer, when that is in the way: down to a short pace (EST) */
const REACH=[HANDS.step,1,.6,.35];
S.handsModel=HANDS;

P.possess=function(u     ){
 if(!u||u.vehicle||u.zombie||!u.alive||u.incapacitated)return false;
 if(u.possessed)return true;
 u.possessed=true;
 u._was={manual:u.manual,roe:u.roe,stanceOrder:u.stanceOrder,paceOrder:u.paceOrder};
 u.manual=true;u.roe='hold';u.path=[];u.slot=null;u.errand=null;u.goal=null;
 u.ctrl={yaw:u.head??u.angle??0,pitch:0,pace:'walk',ads:false,moving:false};
 u.intent='Under the player\'s hand';
 return true;
};
P.release=function(u     ){
 if(!u||!u.possessed)return;
 /* (Small things in the hand) his hands are the battle's again: left his own, his rifle hung on its sling for good */
 if(u.ownHands&&this.handsOwn)this.handsOwn(u,false);
 u.possessed=false;
 const w=u._was||{};
 u.manual=!!w.manual;u.roe=w.roe||'free';u.stanceOrder=w.stanceOrder||'auto';u.paceOrder=w.paceOrder||'auto';
 u.path=[];u.ctrl=null;u._was=null;u.leanTo=0;
 u.intent='Back with his section';
};
/* Nobody thinks for him. */
if(baseThink)P.aiThink=function(u     ){if(u&&u.possessed)return;return baseThink.call(this,u);};
if(baseThinkUnit)P.thinkUnit=function(u     ){if(u&&u.possessed){if(this.perceive&&this.tick%2===0)this.perceive(u);return;}return baseThinkUnit.call(this,u);};
/* Nor which weapon is in his hands (Living 2 FPS): combat-options.js's chooseWeapon, run for every man every step, put
   the rifle back in his hands two thirds of a second after the player drew his pistol, whenever nobody was within
   fourteen metres. What he holds is the player's, as his legs are; a wound that leaves him one arm still puts the pistol
   in his hand (injuries.js does that itself). */
if(baseChoose)P.chooseWeapon=function(u     ){if(u&&u.possessed)return;return baseChoose.call(this,u);};
if(basePace)P.choosePace=function(u     ){
 if(u&&u.possessed){let p=u.ctrl&&u.ctrl.pace||'walk';if(u.posture==='prone')p='walk';if(u.posture==='crouch'&&p==='sprint')p='run';u.pace=p;return;}
 return basePace.call(this,u);
};
/* His trunk faces where the player looks, at the rate a trunk turns. */
if(baseWant)P.bodyWant=function(u     ,moving     ,travel     ){
 if(u&&u.possessed&&u.ctrl)return u.ctrl.yaw;
 return baseWant.call(this,u,moving,travel);
};
/* The legs: a step at a time in the direction asked, if the ground lets him. */
P.playerMove=function(u     ,dx     ,dy     ,pace     ){
 if(!u||!u.possessed||!u.alive||u.incapacitated)return;
 const l=Math.hypot(dx,dy);
 u.ctrl.pace=pace||'walk';u.ctrl.moving=l>.01;
 /* (Small things in the hand) on his way to something a hand was sent for, a step or two off (hand-play.ts wayTo): his own legs, till the player moves him */
 {const q=u.ownHands&&u.ownHands.play,w=q&&q.way;if(w){if(l<.01){u.path=[{x:w.x,y:w.y}];return;}w.off=true;}}
 if(l<.01){u.path=[];return;}
 const ux=dx/l,uy=dy/l;
 /* Up to what is in the way, then along it. The legs are sent a step ahead, and nearer when that is in a wall, a desk or
    a door's frame: sent only the full step, a man stopped a body's length short of any wall and could never stand at a
    table or a screen (The command room 7.9.6). The nearest he is sent is a short pace, so his body (blocked's own .25)
    stops a hand's breadth off it. */
 const go=(tx     ,ty     )=>{u.path=[{x:clamp(tx,1,this.map.w-1),y:clamp(ty,1,this.map.h-1)}];};
 for(const s of REACH)if(!this.blocked(u.x+ux*s,u.y+uy*s,.25)){go(u.x+ux*s,u.y+uy*s);return;}
 /* Slide along what is in the way, his shoulders a little in: brought up to a wall he can stand a shade inside the body's
    margin (the legs brake past their point), and a slide tested at the full margin then found every way blocked. */
 for(const s of REACH){
  if(Math.abs(ux)>.02&&!this.blocked(u.x+ux*s,u.y,.2)){go(u.x+ux*s,u.y);return;}
  if(Math.abs(uy)>.02&&!this.blocked(u.x,u.y+uy*s,.2)){go(u.x,u.y+uy*s);return;}
 }
 u.path=[];
};
/* `yaw` is where his weapon and shoulders point; `look` where his head is turned (it may be off the
   weapon by as much as his neck allows); `want` where the player wants to look, which is where his body
   is coming round to. */
P.playerAim=function(u     ,yaw     ,pitch     ,ads     ,look     ,want     ){
 if(!u||!u.possessed||!u.ctrl)return;
 u.ctrl.yaw=want!=null?want:yaw;u.ctrl.weaponYaw=yaw;u.ctrl.pitch=pitch;u.ctrl.ads=!!ads;
 const head=look!=null?look:yaw;
 u._lookAt=null;u._lookRel=null;u._look=head;u.head=head;
};
P.playerStance=function(u     ,posture     ){
 if(!u||!u.possessed||!['stand','crouch','prone'].includes(posture))return;
 u.posture=posture;u.stanceOrder=posture;
};
P.playerLean=function(u     ,side     ){if(u&&u.possessed)u.leanTo=clamp(side,-1,1)*.45;};
P.playerReload=function(u     ){if(!u||!u.possessed)return false;if(u.stoppage&&!u.stoppage.broken)return false;const before=u.rounds;this.reloadWeapon&&this.reloadWeapon(u);return u.rounds!==before||this.time<(u.reloadUntil||0);};
P.playerThrow=function(u     ,at     ,kind      ){if(!u||!u.possessed||!this.throwGrenade)return false;return this.throwGrenade(u,{x:clamp(at.x,2,this.map.w-2),y:clamp(at.y,2,this.map.h-2)},kind);};
P.playerSwitch=function(u     ){if(!u||!u.possessed||!this.switchWeapon)return false;return this.switchWeapon(u,u.activeSlot==='secondary'?'primary':'secondary');};

/* How far above the sight line the bore has to point for a round to come back up onto it at `zero`
   metres: the sight is `sightH` above the bore, and the round drops on the way. Radians. */
/* Found the way the round will fly: stepped as the projectile integrator steps it (ballistics.js — a
   sixtieth of a second, gravity, drag along the velocity), the angle that brings it up through the sight
   line at the zero range. Worked out once for each weapon, sight height and zero. */
const ZERO_CACHE=new Map();
function riseAt(v0     ,k     ,theta     ,Z     ){
 const dt=1/60;let x=0,z=0,vx=v0*CinderDMath.cos(theta),vz=v0*CinderDMath.sin(theta);
 for(let i=0;i<4000;i++){
  const nx=x+vx*dt,nz=z+vz*dt-4.905*dt*dt;
  if(nx>=Z){const f=(Z-x)/Math.max(1e-9,nx-x);return z+(nz-z)*f;}
  x=nx;z=nz;vz-=9.81*dt;
  if(k){const v=Math.hypot(vx,vz);if(v>1){const s=Math.max(0,1-k*v*dt);vx*=s;vz*=s;}}
  if(vx<1)break;
 }
 return -1e9;
}
function zeroAngle(w     ,sightH     ,zero     ,id      ){
 const v0=w&&w.speed||880,k=w&&w.drag||0,Z=Math.max(10,zero||100),h=sightH||.065;
 const key=v0+':'+k+':'+h+':'+Z+(id&&S.ordnanceModel&&S.ordnanceModel.motors[id]?':'+id:'');
 let th=ZERO_CACHE.get(key);
 if(th!=null)return th;
 /* (Sparks) a rocket whose motor lights on the way flies flatter than its launch: its sight is marked for that (ordnance.ts) */
 const climb=id&&S.rocketHold?S.rocketHold(id,v0,k,Z):0;
 if(climb>0){th=CinderDMath.atan2(climb,v0)+h/Z;ZERO_CACHE.set(key,th);return th;}
 let lo=-.01,hi=.45;
 for(let i=0;i<48;i++){const mid=(lo+hi)/2;if(riseAt(v0,k,mid,Z)<h)lo=mid;else hi=mid;}
 th=(lo+hi)/2;ZERO_CACHE.set(key,th);
 return th;
}
S.zeroAngle=zeroAngle;
/* The same flight, for the bullet-drop marks of an optic's reticle (pov-optics.js: read by the drawing, nothing else). */
S.riseAt=riseAt;
const BOLT     ={sniper338:1.15};
function playerCycle(u     ,w     ,auto     ){
 if(BOLT[u.weaponId]!=null)return BOLT[u.weaponId];
 if(w.magazine<=1)return .4;
 const cyc=w.cyclic?60/w.cyclic:.08;
 return auto&&w.cyclic?cyc:Math.max(cyc,.085);
}
S.playerCycle=playerCycle;
/* The shot. Two ways to be told where it goes:
     `opts.launch` {origin, dir, up, right}: the muzzle and the weapon's sight line, from the player's
                   hands (pov-control.js). The round leaves the muzzle along the BORE — the sight line
                   turned up by the weapon's zero — give or take the man's spread, and goes where the
                   ballistics take it: high at short range, low past the zero. Nothing aims it.
     `at`          a point in the world (the older way, for anything that has no hands to read): the
                   round is laid on it the way any man's is. */
P.playerFire=function(u     ,at     ,opts     ){
 opts=opts||{};
 /* (Raise 7.124) the trigger is his, the weapon's height is the battle's: on the sights only once it is up (raise.ts);
    pulled before, the round goes from the hip, with the hip's spread */
 if(opts.ads&&this.raiseUp&&!this.raiseUp(u))opts=Object.assign({},opts,{ads:false});
 /* Nothing is fired on an inspection of the field after the fight (inspect.js sets the flag). The refusal was a
    wrapper in that page file; it is the battle's rule, so it is here, where a battle run off the page keeps it too. */
 if(this.inspecting)return{fired:false,why:'it is over'};
 if(!u||!u.possessed||!u.alive||u.incapacitated)return{fired:false,why:'not his to fire'};
 const w=this.ensureWeapon?this.ensureWeapon(u):null;
 /* A man walking round the base has left his rifle in the rack (places.js). */
 if(!w||w.unarmed||u.routine&&u.routine.unarmed)return{fired:false,why:'nothing to fire'};
 /* (Quarters) nor has one whose gun is on the ground, or who came in with none: there is nothing in his hands to click */
 if(u.kit&&(u.activeSlot==='secondary'?u.kit.pistolDown:u.kit.longDown)!=null)return{fired:false,why:'nothing in his hands to fire'};
 /* (Small things in the hand) his gun on its sling, on his back or in its holster, and his hands on something else or on nothing: it comes up
    first, and he fires then (hands.ts handsGate) */
 if(u._handsHeld&&!u.hands&&this.handsGate&&S.handlingModel&&S.handlingModel.on===true&&(u.activeSlot==='secondary'?u._handsHeld.pistol==='holster':u._handsHeld.long==='hang'||u._handsHeld.long==='back')&&this.handsGate(u))return{fired:false,why:'cycling'};
 if(u.stoppage)return{fired:false,why:u.stoppage.broken?'his weapon is out of action':'stoppage: '+u.stoppage.name};
 if(this.time<(u.reloadUntil||0))return{fired:false,why:'reloading'};
 if(u.rounds<=0)return{fired:false,why:'empty',click:true};
 if(this.time<(u.plasmaVent||0))return{fired:false,why:'blowing its heat out',click:true};   // (Sparks) plasma-gun.ts
 if(u.cooldown>0)return{fired:false,why:'cycling'};
 if(u.ctrl&&u.ctrl.pace==='sprint'&&u.ctrl.moving)return{fired:false,why:'running'};
 if(u.throwUntil&&this.time<u.throwUntil)return{fired:false,why:'throwing'};
 const L=opts.launch;
 if(!L&&!at)return{fired:false,why:'nowhere to fire'};
 /* The bore, and the man's spread about it. */
 let dir     =null,origin=null;
 if(L){
  const th=zeroAngle(w,opts.sightH,opts.zero,u.weaponId),c=CinderDMath.cos(th),sn=CinderDMath.sin(th);
  let d={x:L.dir.x*c+L.up.x*sn,y:L.dir.y*c+L.up.y*sn,z:L.dir.z*c+L.up.z*sn};
  const moving=u.ctrl&&u.ctrl.moving;
  let s=opts.ads?HANDS.ads:HANDS.hip;
  if(moving)s+=u.ctrl.pace==='sprint'?HANDS.sprint:opts.ads?HANDS.move.ads:HANDS.move.hip;
  s+=(u.suppression||0)*HANDS.suppression+(u.fatigue||0)*HANDS.fatigue+(100-u.hp)*.0002;
  /* The heart's share (heart.js): the fight's fear is in the sway the player holds the sights through. */
  const H=S.heartModel,heart=H&&this.arousalBpm?1+clamp((this.arousalBpm(u)-H.effects.aim[0])/H.effects.aim[1],0,H.effects.aim[2])*.5:1;
  s*=(w.spread||1)*(opts.braced?.75:1)*(this.skill?1.25-.5*this.skill(u,'marksmanship'):1)*heart;
  /* Roughly normal: two draws added, which is the shape a group has. */
  const ex=(this.random()+this.random()-1)*s,ey=(this.random()+this.random()-1)*s;
  d={x:d.x+L.right.x*ex+L.up.x*ey,y:d.y+L.right.y*ex+L.up.y*ey,z:d.z+L.right.z*ex+L.up.z*ey};
  const dl=Math.hypot(d.x,d.y,d.z)||1;dir={x:d.x/dl,y:d.y/dl,z:d.z/dl};
  origin=L.origin;
  /* For the shot's bookkeeping (the check for a friend in the way, which way he faces), a point well down
     the line. */
  at={x:origin.x+dir.x*120,y:origin.y+dir.y*120,z:origin.z+dir.z*120};
 }
 const target={x:at.x,y:at.y,id:'aim:'+u.id,aimZ:at.z};
 u._playerShot={ads:!!opts.ads};
 const n=this.projectiles.length,before=this.stats.shots;
 u._aimX=at.x;u._aimY=at.y;u._aimZ=at.z;
 try{CinderSim.fire.call(this,u,target);}finally{u._aimX=null;u._aimY=null;u._aimZ=null;u._playerShot=null;}
 if(this.stats.shots<=before)return{fired:false,why:'check fire: a friend is in the way'};
 /* His weapon cycles at its own rate, not at the pace the drill fires it: an automatic at its cyclic
    rate, a semi-automatic as fast as the trigger resets, a bolt as fast as he can work it. */
 u.cooldown=playerCycle(u,w,!!opts.auto);
 /* The round itself, from the muzzle along the bore. */
 if(L&&this.projectiles.length>n){
  const pr=this.projectiles.at(-1),v=pr.muzzle||Math.hypot(pr.vx,pr.vy,pr.vz)||w.speed||880;
  pr.x=pr.px=origin.x;pr.y=pr.py=origin.y;pr.z=pr.pz=origin.z;
  pr.vx=dir.x*v;pr.vy=dir.y*v;pr.vz=dir.z*v;pr.player=true;
  /* A shotgun's pellets went out as their own rounds: give each the line too, keeping its spread. */
  for(let i=n;i<this.projectiles.length-1;i++){const q=this.projectiles[i];if(q.owner!==u.id)continue;const qv=Math.hypot(q.vx,q.vy,q.vz)||v;
   const jx=(this.random()-.5)*.03,jy=(this.random()-.5)*.03;q.x=q.px=origin.x;q.y=q.py=origin.y;q.z=q.pz=origin.z;
   q.vx=(dir.x+L.right.x*jx+L.up.x*jy)*qv;q.vy=(dir.y+L.right.y*jx+L.up.y*jy)*qv;q.vz=(dir.z+L.right.z*jx+L.up.z*jy)*qv;}
 }
 if(this.projectiles.length>n&&this.lightMotor)this.lightMotor(u,this.projectiles.at(-1));   // (Sparks) his rocket's own motor
 /* What every shot does to a man and his rifle. */
 const p=this.ensurePerson?this.ensurePerson(u):null;
 if(p){p.roundsFired=(p.roundsFired||0)+1;}
 if(this.practise){this.practise(u,'marksmanship',(u.seen||[]).length?1.6:.35);this.practise(u,'handling',.5);}
 const M=S.mishapModel;
 if(M&&this.stoppageChance&&this.startStoppage&&this.mishapDraw){
  u.fouling=clamp((u.fouling||0)+M.fouling.perRound,0,3);
  if(S.barrelModel&&S.barrelModel.on)this.barrelRound(u);
  else if(u.weapon==='MG')u.barrelHeat=clamp((u.barrelHeat||0)+M.barrel.perRound,0,1.2);
  if(this.mishapDraw(u,7,this.stats.shots)<this.stoppageChance(u)){
   const k=u.weapon==='MG'?'mg':u.weapon==='AT'?'tube':u.activeSlot==='secondary'?'pistol':'rifle';
   const list=M.kinds[k]||M.kinds.rifle;let r=this.mishapDraw(u,9,this.stats.shots),pick=list[list.length-1];
   for(const kind of list){if(r<kind[1]){pick=kind;break;}r-=kind[1];}
   this.startStoppage(u,pick,k);
  }
 }
 const pr=this.projectiles.length>n?this.projectiles.at(-1):null;
 return{fired:true,projectile:pr,rounds:u.rounds};
};
/* How far a player's shot strays, before the man and the weapon: the shooting, not the fight — the
   fight is in the sway the player has to hold the sights through (pov.js). */
if(baseSpread)P.baseSpread=function(u     ,target     ,crossing     ){
 if(u&&u._playerShot){
  const ads=u._playerShot.ads,moving=u.ctrl&&u.ctrl.moving;
  let s=ads?HANDS.ads:HANDS.hip;
  if(moving)s+=u.ctrl.pace==='sprint'?HANDS.sprint:ads?HANDS.move.ads:HANDS.move.hip;
  return s+(u.suppression||0)*HANDS.suppression+(u.fatigue||0)*HANDS.fatigue+(100-u.hp)*.0002;
 }
 return baseSpread.call(this,u,target,crossing);
};
if(baseArousal)P.arousal=function(u     ,p     ){
 if(u&&u._playerShot){const H=S.heartModel;if(!H||!this.arousalBpm)return 1;const [from,per,max]=H.effects.aim;return 1+clamp((this.arousalBpm(u)-from)/per,0,max)*.5;}
 return baseArousal.call(this,u,p);
};
/* His section, from where he is: the orders the command bar gives, given to the men round him. */
P.playerSectionOrder=function(u     ,kind     ,at     ,force     ){
 if(!u||!u.possessed)return null;
 const ids=this.units.filter((v     )=>v!==u&&v.alive&&!v.incapacitated&&v.squad===u.squad&&v.team===u.team).map((v     )=>v.id);
 if(!ids.length)return null;
 const r=this.command(ids,kind,at?{x:at.x,y:at.y}:null);
 if(force&&this.sectionsInSelection){for(const v of this.units)if(ids.includes(v.id)&&v.slot)v.slot.forced=true;}
 return r;
};
/* A dead or downed man cannot be held. */
const baseIncap=P.incapacitate;
P.incapacitate=function(u     ,...rest       ){const r=baseIncap.call(this,u,...rest);if(u&&u.possessed&&(!u.alive||u.incapacitated))this.release(u);return r;};
})();
