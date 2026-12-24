/* GENERATED from src/environment.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Conditions are operation state. Never consume combat RNG for presentation. */
(function(){
 const S=CinderSim.Simulation, setup=S.prototype.setup;
 S.environmentOptions={
  timeOfDay:{day:1,dusk:.65,night:.28},
  weather:{CLEAR:1,RAIN:.72,SNOWFALL:.83,FOG:.42},
  lighting:['natural','moonlit','cinematic']
 };
 /* Wind. It is here rather than in the renderer because three different systems want the same
    vector and they must agree: smoke and dust drift with it, a fire spreads down it far faster
    than across it, and a man downwind of a burning building is in the smoke. Derived from the
    operation seed so a given operation always has the same weather, and deliberately not
    re-rolled per restart.

    Speeds are metres per second: a still winter morning is under 1, a stiff breeze is 8. */
 const WIND     ={CLEAR:[0,4.5],RAIN:[2,9],SNOWFALL:[1,7],FOG:[0,1.6]};
 S.prototype.rollWind=function(){
  const seed=(this.operationSeed||this.seed||1)>>>0;
  // A dedicated stream: asking for wind must not move the combat sequence by one draw.
  let s=Math.imul(seed^0x9e3779b9,2246822519)>>>0;
  const next=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
  const band=WIND[this.weather]||WIND.CLEAR;
  const speed=band[0]+next()*(band[1]-band[0]);
  const dir=next()*Math.PI*2;
  return{dir,speed,x:CinderDMath.cos(dir)*speed,y:CinderDMath.sin(dir)*speed,
   // Gusts are what actually spread a fire; a steady mean does not.
   gust:1+next()*.8};
 };
 S.prototype.setup=function(){
  setup.call(this);
  const options=S.environmentOptions, settings=S.settings||{};
  this.timeOfDay=Object.hasOwn(options.timeOfDay,settings.timeOfDay)?settings.timeOfDay:'day';
  this.lighting=options.lighting.includes(settings.lighting)?settings.lighting:'natural';
  if(Object.hasOwn(options.weather,settings.weather))this.weather=settings.weather;
  this.visibility=S.nightLit&&S.nightLit()&&this.skyVisibility?this.skyVisibility():options.weather[this.weather]*options.timeOfDay[this.timeOfDay];
  this.wind=this.rollWind();
 };
})();
