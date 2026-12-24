/* GENERATED from src/fall-of-shot.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The War 4.0 — fall of shot: a man who watches where his rounds go, and corrects.

   Two men lying side by side, a man in plain sight fifty metres off, twenty seconds of looking at him —
   and nobody hit him. That was the shape of a lot of fighting, and the reasons were in the arithmetic:

   1. FEAR WAS COUNTED THREE TIMES. The base dispersion grew with suppression (sim.js), the arousal model
      grew it again with any recent contact and any round past him (people.js), and the calm model grew
      it a third time from the same suppression, the same crack and the same enemy in sight
      (experience.js) — then the heart's band on top. A man who had merely seen the enemy in the last
      twenty seconds shot with four times his range dispersion before anything had come his way, and
      half of what a prone man fired went into the ground in front of him.
   2. EVERY SHOT WAS A NEW SHOT. All of a man's error was drawn afresh for each round, so nothing he saw
      of the last one helped the next. Real error is two things: where he is holding — off by his
      misjudged range, his lead on a moving man, the high a frightened man fires, his own rifle and
      cheek — which is the same from round to round; and the round-to-round wobble of his hands and the
      trigger, which is not. The first is exactly what watching the strike fixes.

   So now:

     FEAR COUNTS ONCE. For an aimed shot at a man in his sight, the fight's fear, hurry and movement are
     the calm model's alone; the heart keeps its own share; the base keeps the body (fatigue, wounds).
     Fire at a place — suppression, a window, where somebody was — is untouched: nobody there to be
     careful with.
     A HOLD. On a new target a man's hold is off by his range estimate (which only matters at range: the
     drop at fifty metres is two centimetres), his lead on a crossing man, his own zero, and — live,
     shot by shot — the high that fear puts into every frightened man's shooting.
     THE STRIKE. Where the round went is read back: a puff of dust short of him, a strike on the wall
     beside his head, the man going down. If the shooter can see it — daylight or a flare, dry ground
     that throws dust, a tracer, his attention not wholly on the rounds coming the other way — he
     moves his hold by part of what he saw, more if he is a good shot and a good observer. A round that
     goes high goes nowhere he can see, unless it is a tracer: which is why frightened men keep firing
     over people's heads, and why "aim low" is what every sergeant says.
     THE MAN BESIDE HIM. A friend on the same target a few metres away sees the strike too, and says so.
     A pair walks its rounds in faster than one man.
     WHAT HE KNOWS OF THE RANGE stays with him: the next man up near the last one, at much the same
     distance, starts from the corrected hold.

   And two instincts that come out of the same reading:

     MASKED. Rounds kicking up the dirt a few metres in front of his own muzzle, or striking his own
     cover, mean the line is masked: he comes up a posture to fire over it, unless the fire is too heavy.
     HANDS FULL. A man with his hands in a casualty's wound does not keep bringing his rifle round to a
     man fifty metres off, frozen in the act; he carries on with what his hands are doing, unless the
     enemy is on top of him.

   And something a side learns in a battle: the KILLING GROUND. Where its men were hit, and from where,
   is remembered for a couple of minutes, and a man choosing a fire position or a place to go to ground
   does not choose the spot where the last man was shot from the same gun.

   Draws here come from a hash of the man and the moment (corners.js `handDraw`), never the battle's
   stream, so asking whether he saw it does not move the battle. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const baseFire=CinderSim.fire,baseUpdate=P.updateProjectiles,baseHit=P.applyProjectileHit,baseArousal=P.arousal,
      baseThreat=P.threatFelt,baseShoot=P.shoot,baseView=P.viewPosture,basePace=P.choosePace,basePosition=P.positionCost,
      baseSetup=P.setup;

const FOS={
 off:false,
 base:.008,                   // the body's dispersion, before fatigue and wounds: what sim.js starts from
 moveShare:.5,                // share of the old walking term kept for aimed fire (the calm has the rest)
 watched:.5,                  // share of the contact fear left for an enemy in sight who is not firing
 high:.0065,                  // rad a wholly frightened, uncomposed man fires high
 composureHigh:.75,           // share of that a fully composed man holds back
 range:[.22,.07],             // relative error of his range estimate: a poor observer, a good one
 lead:[.6,.18],               // relative error of his lead on a moving man: a poor shot, a good one
 zero:.0005,                  // rad: his own rifle and cheek weld, the same every time
 gain:[.3,.75],               // share of what he saw that he corrects by: poor, good
 maxStep:.012,                // rad: the most he moves his hold on one strike (a wild round is put down to a wild round)
 maxHold:.035,                // rad: and the furthest his hold ever wanders
 noise:[.35,.1],              // how far off his reading of a strike is, as a share of it
 see:{base:.55,skill:.4,suppressed:.55,far:12,farShare:.35,over:.55,tracer:.85,spotter:5,spotterGain:.12},
 light:[[300,1],[30,.8],[3,.45],[0,.15]],   // lux at the strike, and how well its dust is seen
 masked:{near:.55,strikes:2,within:8,for:14,brave:.5},
 carry:{metres:15,share:.15},
 hands:15,                    // m: closer than this, a man with full hands drops them and fights
 exposed:{range:150},         // m: walking in sight of a man who is shooting, inside this, he runs
 kill:{radius:6,life:150,max:80,cost:9}
};
S.fallOfShotModel=FOS;

function hash(a     ,b     ,c     ){
 let h=Math.imul((a|0)^0x9e3779b9,0x85ebca6b)^Math.imul((b|0)+0x632be5ab,0xc2b2ae35)^Math.imul((c|0)+0x27d4eb2f,0x165667b1);
 h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;h=Math.imul(h,0x297a2d39);h^=h>>>15;
 return(h>>>0)/4294967296;
}
const idNum=(u     )=>typeof u.id==='number'?u.id:String(u.id).split('').reduce((s,c)=>s*31+c.charCodeAt(0)|0,7);
function draw(sim     ,u     ,k     ){
 if(sim.handDraw)return sim.handDraw(u,k);
 return hash(idNum(u)^(sim.seed|0),Math.floor(sim.time*20),k);
}
function gauss(a     ,b     ){return Math.sqrt(-2*CinderDMath.ln(Math.max(1e-9,a)))*CinderDMath.cos(2*Math.PI*b);}
const lerp=(a     ,b     ,t     )=>a+(b-a)*clamp(t,0,1);
function skillOf(sim     ,u     ,name     ){return sim.skill?sim.skill(u,name):.5;}
function aimed(sim     ,u     ,target     ){
 return !FOS.off&&u&&!u.vehicle&&!u.zombie&&!u.mountShooter&&target&&typeof target.id==='number'&&!target.vehicle&&
  (u.seen||[]).includes(target.id);
}

P.setup=function(...args       ){
 const r=baseSetup.apply(this,args);
 this.killingGround=[[],[]];
 return r;
};

/* ---- fear, counted once ------------------------------------------------------------------------------- */

/* sim.js asks this for the additive part of a shot's dispersion. */
P.baseSpread=function(u     ,target     ,crossing     ){
 const moving=u.path&&u.path.length?(this.movingSpread?this.movingSpread(u):.025):0;
 const legacy=.008+u.suppression*.06+u.fatigue*.012+moving+(100-u.hp)*.00025+crossing;
 if(!aimed(this,u,target)||!this.fireCalm||this.fireCalm(u,target)==null)return legacy;
 return FOS.base+u.fatigue*.012+moving*FOS.moveShare+(100-u.hp)*.00025;
};
/* The fright the arousal model adds is the calm model's business for an aimed shot; the heart keeps its own. */
if(baseArousal)P.arousal=function(u     ,p     ){
 const full=baseArousal.call(this,u,p);
 if(!u||u._shotTarget===undefined||!aimed(this,u,u._shotTarget)||!this.fireCalm||this.fireCalm(u,u._shotTarget)==null)return full;
 const H=S.heartModel;
 if(!H||!this.arousalBpm)return 1;
 const [from,per,max]=H.effects.aim;
 return 1+clamp((this.arousalBpm(u)-from)/per,0,max);
};
/* An enemy he can see who is not shooting is watched, not feared like one who is. */
if(baseThreat)P.threatFelt=function(u     ){
 const f=baseThreat.call(this,u),C=S.fireCalmModel;
 if(FOS.off||!C||f!==C.contact||!this.isEngaging)return f;
 for(const id of u.seen||[]){const e=this.entity(id);if(this.threatens(e)&&this.isEngaging(e,u,this.time)>=.4)return f;}
 return f*FOS.watched;
};
/* How frightened he is right now, from nought: the calm model's reading of it. */
P.fearNow=function(u     ){
 const C=S.fireCalmModel,p=this.ensurePerson?this.ensurePerson(u):null;
 if(!C||!p)return clamp(u.suppression||0,0,1);
 const crack=this.time-(u.shotAtAt??-99)<C.crackFor?C.crack:0;
 return clamp((u.suppression||0)*1.2+(p.stress||0)*.8+crack+(this.threatFelt?this.threatFelt(u):0),0,1.4);
};

/* ---- the hold -------------------------------------------------------------------------------------------- */

function timeOfFlight(w     ,d     ){
 const v=w&&w.speed||800,k=w&&w.drag||0;
 return k?(CinderDMath.exp(k*d)-1)/(k*v):d/v;
}
/* Where he is holding on this man: made when he takes him on, kept while he stays on him. */
P.holdFor=function(u     ,target     ,d     ){
 const H=u._hold;
 if(H&&H.id===target.id)return H;
 const ob=skillOf(this,u,'observation'),mk=skillOf(this,u,'marksmanship');
 const w=this.ensureWeapon?this.ensureWeapon(u):null,tof=timeOfFlight(w,d),drop=.5*9.81*tof*tof;
 const rangeErr=gauss(draw(this,u,41),draw(this,u,42))*lerp(FOS.range[0],FOS.range[1],ob);
 let pitch=2*rangeErr*drop/Math.max(1,d),yaw=0;
 /* What he knows of the range carries to the next man up near the last one at much the same distance. */
 if(H&&this.time-H.t<25&&Math.hypot(target.x-H.x,target.y-H.y)<FOS.carry.metres&&Math.abs(d-H.d)<H.d*FOS.carry.share){
  pitch=H.pitch;yaw=H.yaw*.5;
 }
 const n=idNum(u)^(u.person&&u.person.id!=null?Number(u.person.id)|0:0);
 const own=u.person&&u.person.zero||{yaw:(hash(n,71,1)*2-1)*FOS.zero,pitch:(hash(n,71,2)*2-1)*FOS.zero};
 if(u.person&&!u.person.zero)u.person.zero=own;
 return u._hold={id:target.id,x:target.x,y:target.y,d,t:this.time,pitch,yaw,
  lead:gauss(draw(this,u,43),draw(this,u,44))*lerp(FOS.lead[0],FOS.lead[1],mk),
  zeroYaw:own.yaw,zeroPitch:own.pitch,shots:0,seen:0,hits:0,read:0};
};
/* The offset from the man's centre to where this round is laid, in metres. */
P.shotHold=function(u     ,target     ,d     ,ux     ,uy     ){
 const H=this.holdFor(u,target,d);
 H.x=target.x;H.y=target.y;H.t=this.time;H.d=d;
 const p=this.ensurePerson?this.ensurePerson(u):null;
 const comp=p&&p.skills?clamp(p.skills.composure??.5,0,1):.5;
 const high=FOS.high*clamp(this.fearNow(u),0,1)*(1-comp*FOS.composureHigh);
 const pitch=H.pitch+H.zeroPitch+high,yaw=H.yaw+H.zeroYaw;
 /* The lead: where he will be when the round gets there, as this man judges it. */
 let lx=0,ly=0,lz=0;
 const moving=target.path&&target.path.length&&target._speed>.3;
 if(moving){
  const w=this.ensureWeapon?this.ensureWeapon(u):null,tof=timeOfFlight(w,d)*(1+H.lead);
  const a=target._travel??target.angle??0;
  lx=CinderDMath.cos(a)*target._speed*tof;ly=CinderDMath.sin(a)*target._speed*tof;
 }
 /* (Open sky 7.364) A man coming down through the air is led as a man running is: by what he is doing, which is the
    battle's to say (paratroopers.ts airVelocity: his fall and his drift, m/s), over the round's flight up the slant to
    him, and off by the same judgement (H.lead). Under a canopy he comes down 5 or 6 m/s and a round is 0.15 s getting
    150 m up to him, so the lead is under a metre; before his canopy he falls at 50 and it is seven. */
 else{
  const v=this.airVelocity?this.airVelocity(target):null;
  if(v){
   const w=this.ensureWeapon?this.ensureWeapon(u):null,up=this.rangeTo?this.rangeTo(u,target):d;
   const tof=timeOfFlight(w,Math.max(d,up))*(1+H.lead);
   lx=v.vx*tof;ly=v.vy*tof;lz=v.vz*tof;
  }
 }
 return{x:-uy*yaw*d+lx,y:ux*yaw*d+ly,z:pitch*d+lz};
};

/* ---- the shot ---------------------------------------------------------------------------------------------- */

/* (Sparks) the round itself, and whether it is a tracer (tracerRound, below) or a plasma carbine's bolt (plasma-gun.ts) */
function away(sim     ,u     ,target     ){
 const n=sim.projectiles.length,r=baseFire.call(sim,u,target);
 if(u&&sim.projectiles.length>n){
  const p=sim.projectiles[sim.projectiles.length-1],w=sim.ensureWeapon?sim.ensureWeapon(u):null;
  if(w&&w.plasma){if(sim.plasmaRound)sim.plasmaRound(u,p,w);}
  else if(p.kind==='bullet'&&sim.tracerRound(u,w))p.tracer=true;
 }
 return r;
}
CinderSim.fire=function(u     ,target     ){
 if(!aimed(this,u,target))return away(this,u,target);
 const gp=this.gunPoint?this.gunPoint(u):null,ox=gp?gp.x:u.x,oy=gp?gp.y:u.y;
 const ax=u._aimX!=null?u._aimX:target.x,ay=u._aimY!=null?u._aimY:target.y;
 const d=Math.hypot(ax-ox,ay-oy)||1,ux=(ax-ox)/d,uy=(ay-oy)/d;
 const g=this.heightAt?this.heightAt(ax,ay)||0:0;
 const az=u._aimZ!=null?u._aimZ:target.aimZ!=null?target.aimZ:g+(target.posture==='prone'?.4:target.posture==='crouch'?.9:1.2);
 const off=this.shotHold(u,target,d,ux,uy);
 const sx=u._aimX,sy=u._aimY,sz=u._aimZ,n=this.projectiles.length;
 u._aimX=ax+off.x;u._aimY=ay+off.y;u._aimZ=az+off.z;
 try{away(this,u,target);}finally{u._aimX=sx;u._aimY=sy;u._aimZ=sz;}
 if(this.projectiles.length>n){
  const p=this.projectiles.at(-1);
  const w=this.ensureWeapon?this.ensureWeapon(u):null;
  /* How steady the shot was: a round snatched on the move, or as the rifle swings on, teaches him little. */
  const calm=this.fireCalm?this.fireCalm(u,target):null;
  const steady=(calm==null?.5:.25+.75*calm)*(u.path&&u.path.length?0:1)*(1-clamp((u._swing||0)/1.2,0,1));
  p.fos={u:u.id,t:target.id,d,ox,oy,oz:p.z,ux,uy,az,k:this.stats.shots,steady,
   tracer:!!p.tracer};
  if(u._hold)u._hold.shots++;
 }
};

if(baseHit)P.applyProjectileHit=function(u     ,p     ){
 if(p&&p.fos&&u&&u.id===p.fos.t)p.fos.hit=true;
 /* The killing ground: where a man of this side was hit, and from where the round came. */
 if(p&&u&&!u.zombie&&(u.team===0||u.team===1)&&this.killingGround){
  const shooter=p.owner!=null?this.unitById(p.owner):null;
  const known=shooter&&this.units.some((v     )=>v.alive&&v.team===u.team&&((v.seen||[]).includes(shooter.id)||v.memory&&this.time-v.memory.time<6&&dist(v.memory,shooter)<14));
  const K=this.killingGround[u.team];
  K.push({x:u.x,y:u.y,t:this.time,from:known?{x:shooter.x,y:shooter.y}:null});
  if(K.length>FOS.kill.max)K.shift();
 }
 return baseHit.call(this,u,p);
};

/* ---- where it went, and whether he saw it ------------------------------------------------------------------ */

if(baseUpdate)P.updateProjectiles=function(dt     ){
 let watched     =null;
 for(const p of this.projectiles)if(p.fos&&!p.fos.done)(watched||(watched=[])).push(p);
 const r=baseUpdate.call(this,dt);
 if(!watched)return r;
 const stamp=this._fosStamp=(this._fosStamp||0)+1;
 for(const p of this.projectiles)p._fos=stamp;
 for(const p of watched){
  const F=p.fos,alive=p._fos===stamp;
  if(F.hit){this.readShot(p,'hit');continue;}
  const s=(p.x-F.ox)*F.ux+(p.y-F.oy)*F.uy;
  if(alive&&s<F.d)continue;
  if(alive){
   const s0=(p.px-F.ox)*F.ux+(p.py-F.oy)*F.uy,f=clamp((F.d-s0)/((s-s0)||1),0,1);
   this.readShot(p,'past',p.px+(p.x-p.px)*f,p.py+(p.y-p.py)*f,p.pz+(p.z-p.pz)*f,F.d);
  }else this.readShot(p,'struck',p.x,p.y,p.z,Math.max(.5,s));
 }
 return r;
};
/* (Sparks) WHICH ROUNDS ARE TRACERS. One round in four of a belt, counted from the belt's end, so they are the very rounds
   whose painted tips come up it into the gun (actions.ts); and the last three of a rifle's magazine, as soldiers load them, so
   that three lights in a row tell him it is nearly out. It had been one of a machine gun's rounds aimed at a man, when the count
   of everybody's shots could be divided by four: one in twenty of its rounds, unevenly, and none of a rifle's.
   Asked once, as the round leaves the gun (away, above), when `u.rounds` are those left behind it, and written on the round:
   p.tracer, the mark the boats' and the helicopters' guns already put on theirs. What he learns from it (readShot), what it
   sets alight (a holed tank: trucks.ts, rotors.ts) and the light the page draws in the air (tracers.ts) are the one round. */
const TRACER     =S.tracerModel||(S.tracerModel={on:true,belt:4,last:3,rifles:{m4a1:1,ak74:1,ak103:1,akm:1,g3:1,m14:1,bar:1}});
P.tracerRound=function(u     ,w     ){
 if(!w||!u)return false;
 const belt=!!(w.tracer||u.weapon==='MG');
 if(TRACER.on!==true)return belt&&this.stats.shots%4===0;
 const left=u.rounds||0;
 return belt?(left+1)%TRACER.belt===0:left<TRACER.last&&!!TRACER.rifles[u.weaponId];
};
/* How well a strike can be seen where it lands. */
P.strikeLight=function(x     ,y     ,z     ){
 const lux=this.luxAt?this.luxAt({x,y,z}):this.isDark&&this.isDark()?1:1000;
 for(const [at,k] of FOS.light)if(lux>=at)return k;
 return FOS.light.at(-1) [1];
};
P.strikeGround=function(){
 const b=this.biome&&this.biome.key||'';
 let k=/desert|steppe|arid|dust/.test(b)?1:/wood|forest|marsh/.test(b)?.7:/snow|winter|ash/.test(b)?.9:.85;
 const w=String(this.weather||'').toUpperCase();
 if(/RAIN|STORM|DRIZZLE/.test(w))k*=.6;
 return k;
};
P.readShot=function(p     ,kind     ,x     ,y     ,z     ,s     ){
 const F=p.fos;F.done=true;
 const u=this.unitById(F.u);
 if(!u||!u.alive||u.incapacitated)return;
 const H=u._hold;if(!H||H.id!==F.t)return;
 if(kind==='hit'){H.hits++;H.read++;return;}
 const t=this.entity(F.t);if(!t)return;
 /* (Open sky 7.364) a man up on something or in the air is read where he is (u.perchZ). In the air a round that passes
    him strikes nothing he can be seen against, over him or under: only a tracer shows where it went (below). */
 const up=t.perchZ>0?t.perchZ:0,sky=up>0&&!!t.inAir;
 const tz=(this.heightAt?this.heightAt(t.x,t.y)||0:0)+up+(t.posture==='prone'?.3:t.posture==='crouch'?.8:1.1);
 /* As angles off the man, at his distance. */
 let yaw,pitch,far;
 if(kind==='past'){
  yaw=((x-t.x)*-F.uy+(y-t.y)*F.ux)/F.d;pitch=(z-tz)/F.d;far=Math.hypot(x-t.x,y-t.y);
 }else{
  const lat=(x-F.ox)*-F.uy+(y-F.oy)*F.ux,tlat=(t.x-F.ox)*-F.uy+(t.y-F.oy)*F.ux;
  yaw=lat/s-tlat/F.d;pitch=(z-F.oz)/s-(tz-F.oz)/F.d;
  far=Math.hypot(x-t.x,y-t.y);
  /* Dirt thrown up just in front of him, or his own cover struck: the line is masked. */
  if(s<F.d*FOS.masked.near)this.lineMasked(u);
 }
 /* Could he see it? */
 const E=FOS.see,ob=skillOf(this,u,'observation');
 let seeP;
 if(sky||kind==='past'&&z-tz>E.over)seeP=0;                             // high, or past a man in the sky: nothing to see
 else seeP=this.strikeLight(x,y,z)*this.strikeGround();
 if(F.tracer)seeP=Math.max(seeP,E.tracer);
 seeP*=(E.base+E.skill*ob)*(1-E.suppressed*clamp(u.suppression||0,0,1));
 if(far>E.far)seeP*=E.farShare;
 /* A friend on the same man beside him sees it too, and says. */
 let spotter=false;
 for(const v of this.units){
  if(v===u||!v.alive||v.team!==u.team||v.incapacitated||v.zombie)continue;
  if(Math.abs(v.x-u.x)>E.spotter||Math.abs(v.y-u.y)>E.spotter||dist(v,u)>E.spotter)continue;
  if(!(v.seen||[]).includes(F.t))continue;
  const vp=((sky?0:this.strikeLight(x,y,z)*this.strikeGround())||(F.tracer?E.tracer:0))*(E.base+E.skill*skillOf(this,v,'observation'));
  if((sky||kind==='past'&&z-tz>E.over)&&!F.tracer)continue;
  seeP=1-(1-seeP)*(1-vp*.9);spotter=true;break;
 }
 if(hash(idNum(u)^(this.handSeed|0),F.k,91)>=seeP)return;
 const mk=skillOf(this,u,'marksmanship');
 const gain=(lerp(FOS.gain[0],FOS.gain[1],(ob+mk)/2)+(spotter?E.spotterGain:0))*clamp(F.steady??1,0,1);
 if(gain<=.01)return;
 const noise=lerp(FOS.noise[0],FOS.noise[1],ob);
 const nY=(hash(F.k,idNum(u),92)*2-1)*noise,nP=(hash(F.k,idNum(u),93)*2-1)*noise;
 const M=FOS.maxStep,L=FOS.maxHold;
 H.yaw=clamp(H.yaw-clamp(gain*yaw*(1+nY),-M,M),-L,L);
 H.pitch=clamp(H.pitch-clamp(gain*pitch*(1+nP),-M,M),-L,L);
 H.seen++;H.read++;
 if(spotter)H.spotted=(H.spotted||0)+1;
 if(this.practise)this.practise(u,'observation',.3);
};

/* ---- masked: come up to fire over it ------------------------------------------------------------------------ */

const ORDER=['prone','crouch','stand'];
P.lineMasked=function(u     ){
 const M=FOS.masked,m=u._masked||(u._masked={n:0,at:-99});
 if(this.time-m.at>M.within)m.n=0;
 m.n++;m.at=this.time;
 if(m.n>=M.strikes){
  const up=ORDER[Math.min(2,ORDER.indexOf(u.posture)+1)];
  if(up!==u.posture){u.maskedUntil=this.time+M.for;u.maskedPosture=up;m.n=0;}
 }
};
if(baseView)P.viewPosture=function(u     ,look     ){
 const r=baseView.call(this,u,look);
 if(!r||!u||!(this.time<(u.maskedUntil||0))||!u.maskedPosture||(u.suppression||0)>=FOS.masked.brave)return r;
 if(ORDER.indexOf(r)>=ORDER.indexOf(u.maskedPosture))return r;
 return this.viewFrom&&this.viewFrom({x:u.x,y:u.y},look,u.maskedPosture)?u.maskedPosture:r;
};

/* ---- hands full ---------------------------------------------------------------------------------------------- */

P.shoot=function(u     ,target     ,...rest       ){
 if(u&&!u.vehicle&&!u.zombie&&target&&(u.treating!=null||u.dragging!=null||u.carryingFor!=null)&&dist(u,target)>FOS.hands)return;
 return baseShoot.call(this,u,target,...rest);
};

/* ---- exposed on the move ------------------------------------------------------------------------------------- */

/* Walking upright in sight of a man who is shooting is how men are killed. A man who finds himself doing it
   runs for wherever he is going — unless he has been told to creep, or he is in cover from that man. */
if(basePace)P.choosePace=function(u     ){
 basePace.call(this,u);
 if(FOS.off||u.zombie||u.vehicle||!u.path||!u.path.length||u.posture==='prone')return;
 if(u.pace!=='walk'&&u.pace!=='slow')return;
 if(u.paceOrder&&u.paceOrder!=='auto')return;
 if(u.fatigue>.8||u.vitals?.legs>.4||u.vitals?.blood<.8)return;
 for(const id of u.seen||[]){
  const e=this.entity(id);
  if(!e||e.vehicle||!this.threatens||!this.threatens(e)||dist(u,e)>FOS.exposed.range)continue;
  if(!this.isEngaging||this.isEngaging(e,u,this.time)<.4)continue;
  if(this.protectedAt&&this.protectedAt(u,e))continue;
  u.pace='run';u.exposedRun=this.time;
  return;
 }
};

/* ---- the killing ground --------------------------------------------------------------------------------------- */

if(basePosition)P.positionCost=function(c     ,u     ,info     ){
 let cost=basePosition.call(this,c,u,info)||0;
 const K=this.killingGround&&u&&(u.team===0||u.team===1)?this.killingGround[u.team]:null;
 if(!K||!K.length)return cost;
 const R=FOS.kill.radius,now=this.time;
 for(const k of K){
  const age=now-k.t;if(age>FOS.kill.life)continue;
  if(Math.abs(k.x-c.x)>R||Math.abs(k.y-c.y)>R)continue;
  const d=Math.hypot(k.x-c.x,k.y-c.y);if(d>R)continue;
  /* Not where the last man was shot from that gun, unless this spot is in cover from it. */
  if(k.from&&this.protectedAt&&this.protectedAt(c,k.from))continue;
  cost+=FOS.kill.cost*(1-d/R)*(1-age/FOS.kill.life);
 }
 return cost;
};
})();
