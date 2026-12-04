/* GENERATED from src/storm.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Storm 1.0 — weather that is an event rather than a filter.

   Rain, snow and fog are all the same thing in this simulation: a number that makes it harder
   to see and a particle layer over the top. They are conditions. A storm is not a condition,
   it is a sequence of events, and the events are the reason to have one at all:

     THE FLASH     arrives instantly and lights the whole field, including the parts nobody can
                   see into. For a fifth of a second everything is visible and then it is not.
     THE THUNDER   arrives later. Sound travels at about 343 m/s, so a strike two kilometres
                   away is heard six seconds after it is seen, and a strike overhead is heard
                   at once and is a different noise entirely. That delay is the whole character
                   of a storm and it is free: the simulation already knows where the strike was.
     THE WIND      is the top of the band rather than the middle of it, which matters because
                   three systems already read the wind vector — smoke drifts on it, fire runs
                   down it, and a man downwind of a burning building is in the smoke.
     THE WATER     puts fires out. A storm is the worst weather in the game to start a fire in
                   and the only weather in which the sky starts one for you.

   Lightning igniting something is deliberately rare. It is a once-in-several-operations event:
   most strikes are not on the map at all, most of the ones that are hit open ground, and most
   of what they hit is soaking wet. When it does happen it is the most memorable thing that
   will happen that afternoon, which is exactly the right frequency for it.

   Everything here runs on a stream of its own, seeded from the operation. Asking the weather a
   question must never move the combat sequence by one draw — a battle fought in a storm and the
   same battle fought in the rain have to be the same battle up to the weather. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const setup=P.setup,step=P.step;

/* Visibility. A storm is worse than rain and better than fog: the rain is heavier but it is
   also moving, and the flashes are worth something. */
S.environmentOptions.weather.STORM=.5;

const STORM     ={
 /* Strikes per minute, and how far away they are. Most of a storm is somewhere else: the cell
    is kilometres across and the map is a hundred and eighty metres of it. */
 rate:[.5,2.2],               // strikes a minute, drawn once per operation
 distance:[120,5200],         // metres from the middle of the map
 onMapChance:.14,             // the fraction of strikes that are actually on the field
 speedOfSound:343,
 /* What a strike does to the men who are near it. A flash and a bang at fifty metres is not
    an injury and it is not suppression in the military sense; it is a whole company ducking
    at once and taking a second to work out that nothing is shooting at them. */
 startleRange:70,
 startle:.3,
 /* Fire. The chance a strike that lands on the map finds something that will burn in the
    middle of a downpour, which is not much. */
 ignite:{wood:.35,brick:.08,concrete:.05,steel:.10,default:.06},
 fireDamp:.22,                // a storm is wetter than rain: fire.js reads this
 /* Wind, in metres per second. The top of this band is a gale and will move smoke across the
    whole map in twenty seconds. */
 wind:[9,17],
 /* Presentation, published here so the renderer and the tests agree about it. */
 flash:{life:.42,near:1,far:.35},
 rumble:{life:2.6}
};
S.stormModel=STORM;

/* Wind. environment.js owns the table; a storm is added to it rather than special-cased. */
P.rollWind=(function(base){
 return function(         ){
  const w=base.call(this);
  if(this.weather!=='STORM')return w;
  const speed=STORM.wind[0]+this.stormRandom()*(STORM.wind[1]-STORM.wind[0]);
  return{...w,speed,x:CinderDMath.cos(w.dir)*speed,y:CinderDMath.sin(w.dir)*speed,gust:1.4+this.stormRandom()*.9};
 };
})(P.rollWind);

P.stormRandom=function(){
 this._stormSeed??=(Math.imul((this.operationSeed||this.seed||1)^0x517cc1b7,2654435761)>>>0);
 this._stormSeed=(Math.imul(this._stormSeed,1664525)+1013904223)>>>0;
 return this._stormSeed/4294967296;
};

P.setup=function(){
 setup.call(this);
 this.strikes=[];
 this.stormFlash=0;
 if(this.weather!=='STORM'){this.nextStrike=Infinity;return;}
 const rate=STORM.rate[0]+this.stormRandom()*(STORM.rate[1]-STORM.rate[0]);
 this.stormRate=rate;
 /* The first one does not wait a full interval, because an operation that opens in a storm
    should say so within the first few seconds. */
 this.nextStrike=this.time+2+this.stormRandom()*(60/rate);
 this.log('WEATHER','Thunderstorm over the position: heavy rain, gusting wind, and about '+
  rate.toFixed(1)+' strikes a minute somewhere in the cell.');
};

/* ---- one strike -------------------------------------------------------------------------------

   A strike is a point, a moment and a distance. Everything else — how bright, how loud, how
   late the noise is — comes out of the distance. (Lightning strikes, lightning.ts) And now its own current: the
   leader comes down anywhere under the cell, as likely over one square metre as another, so the
   map's share of the strikes is its share of the cell's area (a 180 m map takes one strike in some
   seven hundred, a 2 km square one in seven); where it comes down within a striking distance of the
   map, the flash takes whatever its leader meets first there (lightning.ts). opts: a test bed's
   leader {x, y} and flash numbers (lightning.ts flashOf). */
P.lightningStrike=function(opts      ){
 const o=opts||{},LT=S.lightningModel,on=!!(LT&&LT.on===true&&this.flashStrike);
 const W=this.map?.w||50,H=this.map?.h||40,centre={x:W/2,y:H/2};
 if(!on)return oldStrike.call(this);
 let x,y;
 if(o.x!=null){x=o.x;y=o.y;}
 else{
  const bearing=this.stormRandom()*Math.PI*2,rr=LT.cell*Math.sqrt(this.stormRandom());
  x=centre.x+CinderDMath.cos(bearing)*rr;y=centre.y+CinderDMath.sin(bearing)*rr;
 }
 const F=this.flashOf(o);
 let hit=null;
 if(x>-F.r&&y>-F.r&&x<W+F.r&&y<H+F.r)hit=this.flashStrike(x,y,F);
 const sx=hit?hit.x:x,sy=hit?hit.y:y,onMap=sx>=0&&sy>=0&&sx<=W&&sy<=H,distance=Math.max(1,dist({x:sx,y:sy},centre));
 const strike={
  at:this.time,x:sx,y:sy,onMap,distance,
  flash:clamp(STORM.flash.near*CinderDMath.exp(-distance/1800)+STORM.flash.far*CinderDMath.exp(-distance/6000),.06,1),
  thunderAt:this.time+distance/STORM.speedOfSound,heard:false,struck:null,
  /* the flash's own numbers, for the drawing's flicker and the report */
  I:Math.round(F.I*10)/10,strokes:F.strokes.map((s     )=>({dt:s.dt,I:Math.round(s.I*10)/10})),cc:F.cc?{dur:F.cc.dur}:null,
  what:hit?hit.kind:null,oid:hit&&hit.o?hit.o.id:null,uid:hit&&hit.u?hit.u.id:null,poleId:hit&&hit.pole?hit.pole.id:null,r:Math.round(F.r),flashed:!!hit
 };
 this.strikes.push(strike);
 if(this.strikes.length>12)this.strikes.shift();
 this.stormFlash=Math.max(this.stormFlash,strike.flash);
 if(onMap){
  this.stormGroundStrike(strike);
  const what=strike.what==='man'?'a man':strike.what==='tree'?'a tree':strike.what==='tower'?'a mast':strike.what==='pole'||strike.what==='line'?'the power line':
   strike.what==='vehicle'?'a vehicle':strike.what==='metal'?'steel':strike.what==='wall'?'a building':'the ground';
  this.log('WEATHER','Lightning struck '+what+' near grid '+(this.gridOf?this.gridOf(strike):Math.round(sx)+','+Math.round(sy))+' ('+Math.round(F.I)+' kA, '+F.strokes.length+
   (F.strokes.length===1?' stroke':' strokes')+(F.cc?', a continuing current':'')+').');
 }
 return strike;
};
/* The strike as it was before (Lightning strikes' switch off, S.lightningModel.on = false): a point on the storm's dice. */
function oldStrike(         ){
 const onMap=this.stormRandom()<STORM.onMapChance;
 const centre={x:(this.map?.w||50)/2,y:(this.map?.h||40)/2};
 let x,y,distance;
 if(onMap){
  x=2+this.stormRandom()*((this.map?.w||50)-4);
  y=2+this.stormRandom()*((this.map?.h||40)-4);
  distance=dist({x,y},centre);
 }else{
  const bearing=this.stormRandom()*Math.PI*2;
  const t=this.stormRandom();
  distance=STORM.distance[0]+(STORM.distance[1]-STORM.distance[0])*(t*t);
  x=centre.x+CinderDMath.cos(bearing)*distance;
  y=centre.y+CinderDMath.sin(bearing)*distance;
 }
 const strike={
  at:this.time,
  x,y,onMap,distance,
  flash:clamp(STORM.flash.near*CinderDMath.exp(-distance/1800)+STORM.flash.far*CinderDMath.exp(-distance/6000),.06,1),
  thunderAt:this.time+distance/STORM.speedOfSound,
  heard:false,
  struck:null
 };
 this.strikes.push(strike);
 if(this.strikes.length>12)this.strikes.shift();
 this.stormFlash=Math.max(this.stormFlash,strike.flash);
 if(onMap){
  this.stormGroundStrike(strike);
  this.log('WEATHER','Lightning struck the ground near grid '+
   (this.gridOf?this.gridOf(strike):Math.round(x)+','+Math.round(y))+'.');
 }
 return strike;
}

/* What a strike does where it lands. Two things: it frightens everybody near it, and very
   occasionally it sets something alight. */
P.stormGroundStrike=function(strike     ){
 for(const u of this.units||[]){
  if(!u.alive||u.zombie)continue;
  const d=dist(u,strike);
  if(d>STORM.startleRange)continue;
  const share=1-d/STORM.startleRange;
  u.suppression=clamp((u.suppression||0)+STORM.startle*share,0,1);
  /* Not a wound and not a hit reaction: a flinch, which the body model already draws. */
  if(share>.5&&this.flinch)u.flinchUntil=Math.max(u.flinchUntil||0,this.time+.35*share);
 }
 /* (Lightning strikes) a flash's own current decides what it sets alight (lightning.ts): the old search is for the old strike. */
 if(strike.flashed)return;
 /* Something to burn. The roll is on the storm's own stream and the fire is started directly
    rather than through `ignite`, which rolls on the combat sequence — the weather must not
    move the battle's dice. */
 if(!this.startFire)return;
 let best=null,bestScore=0;
 for(const o of this.solids?.()||this.objects||[]){
  if(o.hp<=0||o.wreck||o.vehicle||o.burning)continue;
  const d=Math.hypot(Math.max(0,Math.abs(o.x-strike.x)-o.w/2),Math.max(0,Math.abs(o.y-strike.y)-o.d/2));
  if(d>6)continue;
  /* Lightning goes for height. A three-metre wall is a better path to ground than the mud
     beside it, and that is why the thing that burns in a storm is always the tall one. */
  const score=(o.h||1)/(1+d);
  if(score>bestScore){bestScore=score;best=o;}
 }
 if(!best)return;
 const chance=STORM.ignite[best.material]??STORM.ignite.default;
 if(this.stormRandom()>=chance)return;
 strike.struck=best.id;
 this.startFire(best.x,best.y,best,'struck by lightning');
};

/* ---- the storm running ------------------------------------------------------------------------ */
P.stepStorm=function(dt     ){
 if(this.weather!=='STORM'||dt<=0)return;
 this.stormFlash=Math.max(0,this.stormFlash-dt/STORM.flash.life);
 if(this.time>=this.nextStrike){
  this.lightningStrike();
  const rate=this.stormRate||1;
  /* Exponential spacing, so strikes cluster the way they actually do rather than arriving on
     a metronome. */
  const gap=-CinderDMath.ln(Math.max(1e-6,this.stormRandom()))*(60/rate);
  this.nextStrike=this.time+clamp(gap,1.5,240);
 }
 for(const s of this.strikes){
  if(s.heard||this.time<s.thunderAt)continue;
  s.heard=true;
  /* The noise. A strike on the map is a crack; one four kilometres away is a roll that takes
     several seconds to arrive and several more to finish. */
  this.sound?.('thunder',{x:s.x,y:s.y,distance:s.distance,
   size:clamp(3.4-s.distance/1600,.6,3.4),near:s.onMap});
 }
};

P.stormReport=function(){
 if(this.weather!=='STORM')return null;
 const last=this.strikes[this.strikes.length-1];
 return{
  rate:this.stormRate,
  wind:this.wind?Number(this.wind.speed.toFixed(1)):null,
  strikes:this.strikes.length,
  fires:this.strikes.filter((s     )=>s.struck!=null).length,
  last:last?{distance:Math.round(last.distance),onMap:last.onMap,
   delay:Number((last.distance/STORM.speedOfSound).toFixed(1))}:null
 };
};

P.step=function(dt     ){
 if(this.result)return;
 step.call(this,dt);
 this.stepStorm(dt);
};
})();
