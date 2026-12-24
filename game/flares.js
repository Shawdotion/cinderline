/* GENERATED from src/flares.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Depth 2.6, reworked in Senses 2.7 — night, and the light men make in it.

   At night a man sees perhaps a hundred and forty metres, and what decides a fight in the dark is the
   light somebody puts up. A flare is a burning magnesium candle hung under a small parachute a couple
   of hundred metres above the ground. It is not daylight. A candle of forty thousand candela at a
   hundred and eighty metres puts a little over one lux on the ground under it — the light of the sky a
   quarter of an hour after sunset — and the circle it lights is soft-edged and a few hundred metres
   across. Under it a man standing up has an outline, a man moving is seen, colour is gone, and every
   shadow swings as the candle swings under its canopy. An 81 mm illumination round is a much bigger
   candle much higher up: about the same light on the ground, over a much bigger circle, for a minute.

   The light is light (power.js): it adds to whatever else is lighting the ground, in lux, and it lights
   BOTH sides. That is the whole art of using it. A flare over the enemy lights your own men too if they
   are under it, so it is put well beyond him — far enough that he is lit and silhouetted and the men
   who fired it are out at the dim edge of the circle — and aimed off upwind so the drift carries it
   over him rather than away. A section that is itself moving forward in the dark does not light the
   ground it is crossing. And everybody, on both sides, is taught the same drill: when a flare goes up
   and you are caught in the open, go flat and keep still, because what the light shows a sentry is
   movement.

   Flares are few: a section commander carries two, a grenadier a couple of rounds for his launcher.
   The company's mortars hold illumination for the night and fire it on request, one round at a time,
   timed so the next candle is burning before the last one dies.

   The candle intensities, heights, burn times and rates of fall are a plausible band for hand-fired
   and 40 mm parachute illumination and an 81 mm illumination round — chosen so the three behave
   differently in the right direction — not a specification of any of them. */
(function(root){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const setup=P.setup,step=P.step;

const FLARE     ={
 kinds:{
  /* I: candela; apex: metres; rise: seconds to ignition; burn: seconds; fall: m/s under the canopy.
     (Flares 7.43.5) smoke: grams a second the candle burns to (EST: a magnesium and sodium nitrate candle of 0.1-0.7 kg
     over its burn, most of it left as white oxide), laid as the battle's smoke aloft (aloft.ts). */
  HAND:  {label:'hand-fired flare',   maxRange:160,I:40000, apex:180,rise:3.5,burn:30,fall:2.1,smoke:4},
  GL40:  {label:'40 mm illumination', maxRange:300,I:70000, apex:200,rise:3,  burn:40,fall:2.4,smoke:5},
  MORTAR:{label:'81 mm illumination', maxRange:4500,I:600000,apex:550,rise:0,burn:60,fall:4.5,tof:[17,25],smoke:12}
 },
 carried:{leader:{HAND:2},GRENADIER:{GL40:2}},
 mortarRounds:8,             // illumination rounds a mortar section holds for a night operation
 cooldown:26,                // seconds between one section's flares
 mortarEvery:45,             // seconds between illumination rounds over the same ground
 /* Metres beyond the contact the candle is put, as a share of its height: far enough that he is in
    the bright middle of the circle and we are out at its edge. */
 beyond:.55,
 aimOff:.8,                  // share of the burn's wind drift a firer allows for
 ignite:.6,                  // seconds a candle takes to come up to full brightness
 fade:4,                     // seconds over which it sputters out at the end of its burn
 flicker:.1,                 // the candle's own unsteadiness
 lit:.45,                    // light level above which ground counts as lit for the AI's purposes
 aimInDark:1.3,              // extra spread, as a share of the day's, for a man aiming into full darkness
 acuity:.6,                  // share of a flare's light that counts for making things out and aiming
 freezeFor:14                // seconds a man lies still under a flare before he goes on anyway
};
S.flareModel=FLARE;

/* How dark it is where there is no light: the time of day's own figure, which the environment also
   folds into `visibility`. */
P.ambientLight=function(){
 /* (As dark as it is 7.421) this battle's own sky, where it has one (night-light.ts) */
 const sky=S.skyLight?S.skyLight(this):null;
 if(sky)return level(sky.lux);
 const tod=S.environmentOptions?.timeOfDay||{day:1,dusk:.65,night:.28};
 return tod[this.timeOfDay]??1;
};
/* ---- (As dark as it is 7.421) what the light on a man leaves of an eye's sight ---------------------------------------------

   One law for every eye that looks at him (eyesight.ts): the bare eye's share of a day's sight by the light on him, an
   image tube's by the same light and any that only a tube can see, a thermal sight's by none. `byLaw` is night-light.ts's
   switch; with it off these are the rules of before (the level over the level, 2.2 for goggles). */
const EY=(globalThis       ).CinderEyesight;
const byLaw=()=>!!(EY&&S.nightLit&&S.nightLit());
/* the light on him this tick, asked once for every eye that looks at him: all of it (and how much of it is a flare's, in
   flick). Kept on what has a place of its own in the battle (a man, a hull, a row of the horde); a point somebody only asks
   about, one object moved from cell to cell, is worked out each time. */
let flick=0;
P.luxOn=function(v     ){
 const keep=v.alive!==undefined||v._lxT!==undefined;
 if(keep&&v._lxT!==undefined&&v._lxT===this.tick&&v._lxX===v.x&&v._lxY===v.y&&v._lxP===v.posture){flick=v._lxF;return v._lxE;}
 const E=this.luxAt?this.luxAt(v):(S.skyLux?S.skyLux(this):.05);
 const F=this.flares&&this.flares.length?this.flareLux(v):0;
 /* (kept with where he stood, so that it is the same whoever asks first. Not _lx: that is where his legs last left him, locomotion.ts) */
 if(keep){v._lxT=this.tick;v._lxE=E;v._lxF=F;v._lxX=v.x;v._lxY=v.y;v._lxP=v.posture;}
 flick=F;
 return E;
};
/* the light that shows what stands at v, E lux on it: on snow the ground behind it is five times as bright as grass is by the same (eyesight.ts
   SNOW). On a battle's open ground, under its own sky, and where v stands */
P.openLux=function(){return this.ambientLux()*(this.snow&&EY?EY.SNOW:1);};
P.showLux=function(v     ,E     ){
 if(!this.snow||!EY||!(this.snowAt(v.x,v.y)>.02)||(v.alive!==undefined?this.roomAtCached(v):this.roomAt(v)))return E;
 return E*EY.SNOW;
};
/* what a tube has beside it: the infrared of a lamp or a flood no eye sees (beams.ts) */
P.tubeLux=function(v     ){return this.luxOn(v)+(this.irLuxOn?this.irLuxOn(v):0);};
const sizeOf=(v     )=>v.vehicle||v.vehicleClass?EY.SIZE.hull:v.rcCraft?EY.SIZE.boat:1;
/* the share a bare eye has of what stands at v; `rate`, of what it makes out rather than how far off (a flare's light swings
   and flickers, and gives a shape its outline more than its detail) */
P.eyeShare=function(v     ,rate      ){
 const E=this.luxOn(v),F=flick;
 return EY.share(this.showLux(v,rate&&F>0?Math.max(1e-6,E-F*(1-FLARE.acuity)):E),0,sizeOf(v));
};
P.tubeShareOn=function(v     ,u      ){return EY.tubeShare(this.showLux(v,this.tubeLux(v)),u&&u.tubeKind,sizeOf(v));};
const skyPart=(sim     )=>Math.max(1e-4,sim.skyShare?sim.skyShare():1);
/* what goggles make of the range at which a man at v can be seen, against the bare eye under the open sky, and how fast a
   shape is made out through them */
P.tubeFactor=function(v     ,u      ){
 if(byLaw())return this.tubeShareOn(v,u)/skyPart(this);
 return 2.2*(this.hasLocalLight&&!this.hasLocalLight()?1:this.lightFactor(v));
};
P.tubeRate=function(v     ,u      ){return byLaw()?EY.quick(this.tubeShareOn(v,u)):Math.max(.55,this.darkRate(v));};
/* the same through a gunner's thermal sight */
P.heatFactor=function(v     ){return byLaw()?EY.heatShare(sizeOf(v))/skyPart(this):1;};
P.heatRate=function(v     ){return byLaw()?EY.quick(EY.heatShare(sizeOf(v))):1;};
P.isDark=function(){return this.ambientLight()<.9;};
/* The Horde 7.0.5 (from play): GOGGLES ARE FOR THE DARK. A man with night vision had it down from the first of dusk: he
   saw further and sooner than a man without, and was drawn through the tube. At dusk the light is still the eye's (civil
   twilight runs from a few hundred lux to a few, and a man reads outdoors through it), and an image tube there is worse
   than the eye: forty degrees of field against nearly two hundred, no depth, less detail (EST: the tube resolves about
   half of what a good eye does). So he keeps them up until the eye fails: down when it is dark outside, or inside a
   building in the dusk. The point it is dark (EST): the game's night. S.gogglesDuskModel.on is the switch (in
   S.livingSwitches): off, they are down whenever it is not full day, as before. */
const GD=S.gogglesDuskModel||(S.gogglesDuskModel={on:true,down:.45});
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('gogglesDuskModel'))L.push('gogglesDuskModel');}
P.gogglesOn=function(u     ){
 if(!u||!u.nightSight)return false;
 if(GD.on!==true)return this.isDark();
 const a=this.ambientLight();
 if(a<GD.down)return true;
 return a<.9&&!!(this.indoors&&this.indoors(u));
};

/* ---- the flares ------------------------------------------------------------------------------ */

P.issueFlares=function(){
 if(!this.isDark())return;
 for(const u of this.units){
  if(u.zombie||u.vehicle||u.flareKit)continue;
  const kit={};
  const first=this.units.find((v     )=>v.squad===u.squad&&!v.vehicle&&!v.zombie)===u;
  if(first)Object.assign(kit,FLARE.carried.leader);
  if(u.weapon==='GRENADIER')Object.assign(kit,FLARE.carried.GRENADIER);
  u.flareKit=kit;
 }
 const mortars=(t     )=>this.support?.[t]?.available?.mortar!==undefined;
 this.illum=[0,1].map(t=>({rounds:mortars(t)?FLARE.mortarRounds:0,readyAt:0,fired:0}));
};

/* A candle in the air. `at` is where it is aimed; the man is where it comes from. */
P.fireFlare=function(u     ,at     ,kind     ){
 const K=FLARE.kinds[kind];
 if(!K)return null;
 const from=u?{x:u.x,y:u.y}:{x:at.x,y:at.y};
 const d=dist(from,at);
 const aim=d>K.maxRange?{x:from.x+(at.x-from.x)/d*K.maxRange,y:from.y+(at.y-from.y)/d*K.maxRange}:{x:at.x,y:at.y};
 /* Where it actually goes: a hand flare is aimed by eye at the sky, a round from a tube is laid. */
 const scatter=kind==='HAND'?.12:kind==='GL40'?.07:.04;
 const spread=(this.random()-.5)*2*dist(from,aim)*scatter;
 const ang=this.random()*Math.PI*2;
 const to={x:clamp(aim.x+CinderDMath.cos(ang)*spread,0,this.map.w),y:clamp(aim.y+CinderDMath.sin(ang)*spread,0,this.map.h)};
 const f={id:'f'+(this.flareSerial=(this.flareSerial||0)+1),kind,team:u?u.team:null,by:u?u.id:null,
  from,to,x:from.x,y:from.y,z:u?1.5:K.apex,born:this.time,ignite:this.time+(K.tof?K.tof[0]+this.random()*(K.tof[1]-K.tof[0]):K.rise),
  apex:K.apex*(.9+this.random()*.2),burn:K.burn*(.9+this.random()*.2),I:K.I,fall:K.fall,
  burning:false,out:false};
 (this.flares??=[]).push(f);
 this.stats.flares=(this.stats.flares||0)+1;
 if(u)u.flareAt=this.time;
 return f;
};

P.stepFlares=function(dt     ){
 if(!this.flares||!this.flares.length)return;
 const wind=this.wind||{x:0,y:0};
 for(const f of this.flares){
  if(f.out)continue;
  if(this.time<f.ignite){
   /* Climbing (a round from a mortar is simply in flight and not drawn). */
   const K=FLARE.kinds[f.kind];
   if(!K.tof){
    const k=clamp((this.time-f.born)/Math.max(.1,f.ignite-f.born),0,1);
    f.x=f.from.x+(f.to.x-f.from.x)*k;f.y=f.from.y+(f.to.y-f.from.y)*k;f.z=1.5+(f.apex-1.5)*CinderDMath.sin(k*Math.PI/2);
   }
   continue;
  }
  if(!f.burning){f.burning=true;f.x=f.to.x;f.y=f.to.y;f.z=f.apex;f.lit=Math.min(this.time,f.ignite);}
  /* Under the parachute it drifts with the wind and sinks, and it burns until it does not.
     (One air, 7.38) It sinks at the speed its parachute's drag holds it at, which goes as the
     root of sea level's density over the battle's air's where it hangs (air.ts airOf): its
     rate of fall is the sea level's on a standard day. */
  /* (Flares 7.43.5) It goes with the battle's one wind where it hangs (sward.js windAt, as the aircraft's flares and
     their smoke do): a canopy is carried at the wind's own speed, and two hundred metres up the wind is stronger than
     on the ground. It burns to smoke as it goes, laid where the candle was (aloft.ts), by how hard it is burning. */
  const x0=f.x,y0=f.y,z0=f.z,W=this.windAt?this.windAt(f.x,f.y,Math.max(.5,f.z-(this.heightAt?.(f.x,f.y)||0)),this.time):wind;
  f.x=clamp(f.x+(W.x||0)*dt,-400,this.map.w+400);f.y=clamp(f.y+(W.y||0)*dt,-400,this.map.h+400);
  {const A=globalThis.CinderAir;f.z=Math.max(8,f.z-f.fall/(A&&A.sigmaOf?Math.sqrt(A.sigmaOf(this,f.z)):1)*dt);}
  {const AL=globalThis.CinderAloft,K=FLARE.kinds[f.kind];if(AL&&K&&K.smoke)AL.lay(this,f,'candle',x0,y0,z0,f.x,f.y,f.z,K.smoke*strength(f,this.time)*dt,dt);}
  if(this.time-f.lit>=f.burn){f.out=true;f.burning=false;}
 }
 this.flares=this.flares.filter((f     )=>!f.out);
};

/* How bright a candle is burning now, 0..1: coming up to full, steady with its own flutter, and
   sputtering out at the end. The flutter is a hash of the candle and the moment, not a draw. */
function strength(f     ,now     ){
 if(!f.burning)return 0;
 const age=now-f.lit,left=f.burn-age;
 let s=age<FLARE.ignite?age/FLARE.ignite:1;
 if(left<FLARE.fade)s*=Math.max(0,left/FLARE.fade)*(.75+.25*CinderDMath.sin(now*37+f.born));
 return s*(1-FLARE.flicker*.5+FLARE.flicker*.5*CinderDMath.sin(now*23+f.born*7));
}
/* Lux one candle puts on a point on the ground: intensity times the cosine of the angle it arrives at,
   over the square of the distance. */
function candleLux(f     ,p     ,now     ){
 const s=strength(f,now);if(s<=0)return 0;
 const dx=p.x-f.x,dy=p.y-f.y,h=Math.max(1,f.z-(p.z||0)),d2=dx*dx+dy*dy+h*h;
 return f.I*s*h/(d2*Math.sqrt(d2));
}
S.candleLux=candleLux;
P.flareLux=function(p     ,only     ){
 let E=0;
 for(const f of this.flares||[])if(!only||only(f))E+=candleLux(f,p,this.time);
 return E;
};
const level=(E     )=>S.lightLevel?S.lightLevel(E):clamp(.28+E*.2,.28,1);
/* The light level at a point, everything included (power.js adds the lamps, rooms, fires and torches
   to `luxAt`). */
P.illuminationAt=function(p     ){
 if(this.luxAt)return level(this.luxAt(p));
 return level((S.luxOfLevel?S.luxOfLevel(this.ambientLight()):.05)+this.flareLux(p));
};
/* The factor perception applies to the range at which a man at `v` can be seen: one in daylight and
   in the plain dark, more where something is lighting him. */
P.lightFactor=function(v     ){
 const amb=this.ambientLight();
 if(amb>=.99)return 1;
 /* (As dark as it is 7.421) the law's share at him against the open sky's: more under a lamp, and less in a dark house */
 if(byLaw())return this.eyeShare(v)/skyPart(this);
 const lit=this.illuminationAt(v);
 return lit>amb?lit/amb:1;
};

/* How fast a shape is made out, as a share of daylight: by starlight a man looking at something is
   several seconds making it out, and in good light nearly as quick as by day. Never below an eighth:
   a man walking about in the open at forty metres is seen at night. Flare light counts for less than
   steady light: it swings and flickers, every shadow moves with it, and a man's eyes are half-shut
   against it. It gives a shape its outline at range (lightFactor) but only part of the acuity. */
P.darkRate=function(v     ){
 const amb=this.ambientLight();
 if(amb>=.9)return 1;
 if(byLaw())return EY.quick(this.eyeShare(v,true));
 let E=this.luxAt?this.luxAt(v,true):(S.luxOfLevel?S.luxOfLevel(amb):.05);
 if(this.flares&&this.flares.length)E+=this.flareLux(v)*FLARE.acuity;
 return clamp(Math.pow(level(E)/.9,1.6),.12,1);
};

/* How lit a man is by flares — anybody's. A flare lights friend and foe alike; that it is put beyond the
   enemy is what keeps our men in the dim edge of it. (The name is older than that rule.) */
P.flareLightOn=function(u     ){
 if(!this.flares||!this.flares.length)return this.ambientLight();
 const base=this.luxAt?this.luxAt(u,true):(S.luxOfLevel?S.luxOfLevel(this.ambientLight()):.05);
 return level(base+this.flareLux(u));
};
P.enemyLightOn=P.flareLightOn;

/* The flare drill, which every soldier is taught before his first night out: when a flare goes up and
   you are caught in the open, go flat where you are and keep still until it dies, because what the
   light shows a sentry is movement. Then move in the dark. A man already still stays as he is (a man
   firing keeps firing); a man on a forced order, or carrying somebody, keeps going; and nobody lies
   still under a flare for ever — after a while he takes his chance and goes on. */
P.flareDrill=function(u     ){
 if(!this.flares||!this.flares.length||u.vehicle||u.zombie||!this.isDark())return false;
 let fz=u.flareFreeze;
 /* Keeping still is so as not to be seen. A man with rounds already coming at him has been: lying still in
    the light gains him nothing, and his ordinary reflexes under fire (ai-soldier.js) take over. */
 const found=this.time-(u.shotAtAt??-99)<8;
 if(this.forcedMan?.(u)||u.dragging!=null||u.carryingFor!=null||u.treating!=null||found){
  if(fz){u.flareFreeze=null;if(fz.path&&fz.path.length&&!u.path.length)u.path=fz.path;}
  return false;
 }
 const lit=this.flareLightOn(u)>=FLARE.lit;
 if(!lit){
  if(fz){u.flareFreeze=null;if(!fz.over&&fz.path&&fz.path.length&&!u.path.length)u.path=fz.path;}
  return false;
 }
 if(!fz){
  if(!u.path||!u.path.length)return false;
  fz=u.flareFreeze={since:this.time,path:u.path,over:false};
 }
 if(fz.over)return false;
 if(this.time-fz.since>FLARE.freezeFor){
  fz.over=true;
  if(fz.path&&fz.path.length&&!u.path.length)u.path=fz.path;
  return false;
 }
 u.path=[];u.posture='prone';
 u.intent='Flare: flat and still until it dies';
 return true;
};
const reflex=P.reflex;
if(reflex)P.reflex=function(u     ){
 if(reflex.call(this,u))return true;
 return this.flareDrill(u);
};

/* Aimed fire in the dark. Seeing a man and hitting him are different problems: by starlight the
   foresight is lost against the target and the target is a shape, so a rifleman without a night sight
   throws his rounds far wider than he would by day. In good light over the target it is nearly a
   daylight shot again, which is the other half of why flares go up. Vehicles keep their own sights. */
const spec=P.weaponSpec;
P.weaponSpec=function(u     ,need     ){
 const w=spec.call(this,u,need);
 if(!S.specNeeds(need,'spread')||!w||!w.spread||!u||u.vehicle||u.zombie||this.gogglesOn(u)||!this.isDark())return w;
 const t=u.aimTarget!=null?this.entity(u.aimTarget):u.memory;
 const lit=this.darkRate(t||u);
 if(!(lit>=1))w.spread=w.spread*(1+FLARE.aimInDark*(1-lit));// this call's own spec (weapons.js)
 return w;
};

/* ---- who puts one up -------------------------------------------------------------------------- */

/* Where to put it: beyond the contact from us by a good part of its height, so that he is in the
   bright middle and we are at the edge, and upwind by what the wind will carry it while it burns. */
P.flareAimPoint=function(from     ,threat     ,kind     ){
 const K=FLARE.kinds[kind];
 const dx=threat.x-from.x,dy=threat.y-from.y,l=Math.hypot(dx,dy)||1;
 const beyond=clamp(K.maxRange*1.1-l,20,K.apex*FLARE.beyond);
 const wind=this.wind||{x:0,y:0};
 const drift=K.burn*.5*.8*FLARE.aimOff;
 return{x:threat.x+dx/l*beyond-wind.x*drift,y:threat.y+dy/l*beyond-wind.y*drift};
};
/* Would a flare over there light us up as well? The section's own men, at the light it would put on
   them, against the light it would put on him. */
function wouldLightUs(sim     ,men     ,at     ,threat     ,kind     ){
 const K=FLARE.kinds[kind],f={x:at.x,y:at.y,z:K.apex,I:K.I,burning:true,lit:sim.time-10,burn:K.burn,born:0};
 const onHim=candleLux(f,threat,sim.time);
 let worst=0;for(const u of men)worst=Math.max(worst,candleLux(f,u,sim.time));
 return worst>onHim*.7;
}
/* A section at night that has the enemy somewhere it cannot see. */
const ADVANCING=new Set(['ASSEMBLE','ASSAULT','HASTY','CLEAR','BOMB']);
P.sectionFlare=function(sec     ){
 if(!this.isDark()||this.time<(sec.flareAt||0))return null;
 const threat=sec.threat;
 if(!threat||this.time-threat.time>20)return null;
 const men=this.sectionMembers(sec.key).filter((u     )=>u.alive&&!u.incapacitated&&!u.vehicle);
 if(!men.length)return null;
 /* A section closing on the enemy in the dark does not light the ground it is crossing: the dark is
    its cover. Only in contact, with the fight already given away, does it want to see. */
 if(ADVANCING.has(sec.drill)&&!(this.time-(sec.contactAt??-99)<10))return null;
 const c=sec.centre||men[0];
 const range=dist(c,threat);
 if(range<25||range>420)return null;
 /* Somebody can already see him, or the ground is already lit: nothing to add. */
 if(threat.id!=null&&men.some((u     )=>(u.seen||[]).includes(threat.id)))return null;
 if(this.illuminationAt(threat)>FLARE.lit)return null;
 /* The man with the longest reach who is not pinned: a grenadier's launcher first, then the section
    commander's hand flares. */
 const order=men.slice().sort((a     ,b     )=>((b.flareKit?.GL40||0)-(a.flareKit?.GL40||0)));
 for(const u of order){
  if(u.pinned||u.suppression>.8||(u.flareAt&&this.time-u.flareAt<3))continue;
  const kit=u.flareKit||{};
  for(const kind of ['GL40','HAND']){
   if(!(kit[kind]>0))continue;
   const at=this.flareAimPoint(u,threat,kind);
   const K=FLARE.kinds[kind];
   if(dist(u,at)>K.maxRange*1.15)continue;
   if(wouldLightUs(this,men,at,threat,kind))continue;
   kit[kind]--;
   const f=this.fireFlare(u,at,kind);
   sec.flareAt=this.time+FLARE.cooldown;
   u.intent='Flare up: lighting the ground where they are';
   this.shout?.(sec,u,'FLARE!','priority');
   this.log?.(sec.key+' / FLARE',(this.squadCallsign?this.squadCallsign(sec.key):sec.key)+' has a '+K.label+' up beyond the contact at '+Math.round(range)+' m.');
   return f;
  }
 }
 /* Nobody in the section has one left, or none it can put far enough out. The company's mortars do,
    if it has any, and a mortar can put a candle anywhere. */
 return this.requestIllumination(sec.team,this.flareAimPoint(c,threat,'MORTAR'),sec.key);
};

/* An illumination mission from the mortars: a round every forty-five seconds over the same ground
   while it is asked for, from the night's allocation. No adjustment — it is light, not a target. */
P.requestIllumination=function(team     ,at     ,by     ){
 const I=this.illum?.[team];
 if(!I||I.rounds<=0||this.time<I.readyAt)return null;
 if(this.illuminationAt(at)>FLARE.lit)return null;
 I.rounds--;I.fired++;I.readyAt=this.time+FLARE.mortarEvery;
 const f=this.fireFlare(null,at,'MORTAR');
 if(f){f.team=team;f.by=by||null;}
 this.log?.((by||'COMPANY')+' / ILLUMINATION','Mortars: one round illumination on the way. '+I.rounds+' left.');
 this.commandEvent?.(team,'REQUEST','ILLUMINATE, GRID '+Math.round(at.x)+' '+Math.round(at.y)+', OVER');
 return f;
};

/* ---- installation ------------------------------------------------------------------------------ */

P.setup=function(){
 setup.call(this);
 this.flares=[];this.flareSerial=0;this.illum=null;
 for(const u of this.units)u.flareKit=null;
 this._flaresIssued=false;
};
P.step=function(dt     ){
 if(this.result)return;
 /* Issued when the battle starts rather than during setup: modes and scenarios that load later
    rebuild the force after this file's setup has run. */
 if(!this._flaresIssued){this._flaresIssued=true;this.issueFlares();}
 step.call(this,dt);
 this.stepFlares(dt);
};
const drill=P.drillSection;
if(drill)P.drillSection=function(sec     ){
 const r=drill.call(this,sec);
 if(this.isDark()){
  if(sec.status==='ENGAGED'||sec.drill==='REACT')sec.contactAt=this.time;
  this.sectionFlare(sec);
 }
 return r;
};
})(typeof globalThis!=='undefined'?globalThis:this);
