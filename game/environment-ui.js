/* GENERATED from src/environment-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Canvas lighting and precipitation. Weather follows simulation time, including pause. */
(function(){
 const form     =document.querySelector('#battleSeed') .closest('label');
 form.insertAdjacentHTML('beforebegin',`<label class="setup-label">TIME OF DAY<select id="timeOfDay"><option value="day">Day</option><option value="dusk">Dusk</option><option value="night">Night</option></select></label>
 <label class="setup-label">WEATHER<select id="battleWeather"><option value="seeded">Seeded weather</option><option value="CLEAR">Clear</option><option value="RAIN">Rain</option><option value="STORM">Thunderstorm</option><option value="SNOWFALL">Snow</option><option value="FOG">Fog</option></select></label>
 <label class="setup-label">LIGHTING<select id="battleLighting"><option value="natural">Natural · subdued light</option><option value="moonlit">Moonlit · brighter cool light</option><option value="cinematic">Cinematic · warm combat glow</option></select></label>
 <label class="setup-label">STREET LIGHTING &amp; POWER · <b id="powerDensityLabel">SEEDED</b><input id="powerDensity" type="range" min="-1" max="3" step="1" value="-1"></label>
 <label class="setup-label">GRID<select id="gridCondition"><option value="seeded">Seeded from the ground</option><option value="intact">Intact · working, a few lamps out</option><option value="patchy">Patchy · a quarter of the lamps out, some lines down</option><option value="failing">Failing · half the lamps out, lines down</option><option value="down">Down · no mains, a generator or two</option></select></label>
 <p>Darkness and weather reduce spotting range for both sides. At dusk and night the street lamps, lit rooms and floodlights are light the men see by: they keep out of it, shoot out a lamp that has their street lit, and put out the lights in rooms they move into. The network fails like one — a burst under a line can black out the district. Lighting style changes presentation only.</p>`);
 /* The slider says what it is set to. */
 const pd     =document.querySelector('#powerDensity'),pl=document.querySelector('#powerDensityLabel');
 const names=['SEEDED','NONE','SPARSE','STANDARD','DENSE'];
 if(pd&&pl&&pd.addEventListener){const show=()=>{pl.textContent=names[+pd.value+1]||'SEEDED';pd.title='Street lighting: '+pl.textContent.toLowerCase();};pd.addEventListener('input',show);show();}
 const previousSync=sync;
 sync=function(){previousSync();const info=document.querySelector('#operationInfo');if(info)info.textContent=`${sim.mapStyle} · ${(sim.timeOfDay||'day').toUpperCase()} · ${sim.weather} · SEED ${sim.operationSeed}`;};
 const previousEffects=effects;
 effects=function(){
  ctx.save();
  try{
   const night=sim.timeOfDay==='night',dusk=sim.timeOfDay==='dusk',cinematic=sim.lighting==='cinematic';
   /* With the GPU renderer the darkness and the weather are an ambient term in its shaders —
      so muzzle flashes and bursts stay bright at night instead of being dimmed with everything
      else — and the source glows are its additive particles. Rain, snow and the lightning
      flash are in front of everything and stay here. */
   const gpu=typeof window!=='undefined'&&window.CinderGL&&window.CinderGL.active;
   if(gpu)previousEffects();
   else{
   if(night||dusk){
    ctx.fillStyle=night?(sim.lighting==='moonlit'?'rgba(12,28,58,.64)':'rgba(5,13,30,.82)'):'rgba(64,35,49,.38)';ctx.fillRect(0,0,W,H);
   }
   if(sim.weather==='RAIN'||sim.weather==='FOG'||sim.weather==='STORM'){
    ctx.fillStyle=sim.weather==='FOG'?(night?'rgba(77,96,116,.26)':'rgba(185,199,206,.32)')
     :sim.weather==='STORM'?'rgba(26,42,60,.34)':'rgba(37,62,83,.16)';ctx.fillRect(0,0,W,H);
   }
   if(typeof compositeSurfaceLighting==='function')compositeSurfaceLighting();
   /* The network's lamps and lit rooms (power.js), for the 2D renderer: a pool of light round each. */
   if((night||dusk)&&sim.power){
    ctx.globalCompositeOperation='screen';
    for(const l of sim.power.lights){
     if(!l.lit)continue;
     const p=project(l.x,l.y,0),r=Math.max(6,scale()*(l.kind==='room'?4:l.kind==='street'?12:9));
     if(p.x+r<0||p.x-r>W||p.y+r<0||p.y-r>H)continue;
     const c=l.colour||[1,.8,.6],rgb=Math.round(255*c[0])+','+Math.round(255*c[1])+','+Math.round(255*c[2]);
     const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
     g.addColorStop(0,'rgba('+rgb+',.34)');g.addColorStop(1,'rgba('+rgb+',0)');
     ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(p.x,p.y,r,r*.55,0,0,Math.PI*2);ctx.fill();
    }
    ctx.globalCompositeOperation='source-over';
   }
   previousEffects();
   if(night||dusk||cinematic){
    ctx.globalCompositeOperation='screen';
    // Effects/projectiles store absolute altitude; project normally adds terrain height.
    const at=(p     )=>project(p.x,p.y,(p.z||0)-sim.heightAt(p.x,p.y));
    for(const e of sim.effects){
     if(e.type!=='muzzle'&&e.type!=='blast')continue;
     const p=at(e),f=Math.max(0,Math.min(1,e.life/e.max));
     // Small source bloom only; reflected light now comes from world-space surfaces.
     const radius=Math.max(4,scale()*(e.type==='blast'?1.8:.55)*Math.sqrt(e.scale||1)*(cinematic?1.3:1));
     if(p.x+radius<0||p.x-radius>W||p.y+radius<0||p.y-radius>H)continue;
     const glow=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,radius);
     glow.addColorStop(0,`rgba(255,223,155,${f*.65})`);glow.addColorStop(.2,`rgba(255,156,66,${f*.32})`);glow.addColorStop(1,'rgba(255,112,32,0)');
     ctx.fillStyle=glow;ctx.fillRect(p.x-radius,p.y-radius,radius*2,radius*2);
    }
    ctx.strokeStyle='#ffb95755';ctx.lineWidth=4;ctx.beginPath();
    for(const p of sim.projectiles){const a=at({x:p.px,y:p.py,z:p.pz}),b=at(p);if(!Number.isFinite(a.x+a.y+b.x+b.y))continue;ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);}ctx.stroke();
    ctx.globalCompositeOperation='source-over';
   }
   }
   // A fixed particle budget and arithmetic hashes avoid allocations and RNG changes.
   const storm=sim.weather==='STORM',rain=sim.weather==='RAIN'||storm,snow=sim.weather==='SNOWFALL';
   /* With the GPU renderer rain and snow are drops in the world (gl-world.js) and lightning lights
      the ground there; this pass is the 2D renderer's. */
   if((rain||snow)&&W>0&&H>0&&!gpu){
    /* A storm is twice the rain and it is not falling vertically: the slant comes from the
       wind vector the simulation is already using for smoke and fire, so what you see on the
       screen and what the fire model is doing agree with each other. */
    const budget=storm?820:rain?420:180;
    const count=Math.min(budget,Math.ceil(W*H/(storm?2100:rain?4200:10000))),t=sim.time;
    const wind=sim.wind||{x:0,y:0,speed:0};
    const slant=storm?Math.max(-22,Math.min(22,wind.x*1.7)):-5;
    const fall=storm?900:rain?620:32;
    ctx.strokeStyle=night?'#bad5ed66':storm?'#7d94a870':'#58778e66';
    ctx.fillStyle=night?'#c6d7e8aa':'#ffffffcc';ctx.lineWidth=storm?1.2:1;ctx.beginPath();
    for(let i=0;i<count;i++){
     const x=((i*137.508+(sim.operationSeed%997)+t*(storm?150:rain?90:12))%(W+40))-20;
     const y=((i*251.73+t*fall)%(H+30))-15;
     if(rain){ctx.moveTo(x,y);ctx.lineTo(x+slant,y-(storm?21:15));}else{ctx.moveTo(x+1.3,y);ctx.arc(x,y,1.3,0,Math.PI*2);}
    }
    if(rain)ctx.stroke();else ctx.fill();
   }
   /* The flash. It arrives instantly, it lights everything including what nobody can see into,
      and it is gone in four-tenths of a second. Drawn last, over the whole field, because that
      is what lightning does to a scene. */
   if(storm&&sim.stormFlash>0&&!gpu){
    const f=Math.min(1,sim.stormFlash);
    ctx.globalCompositeOperation='screen';
    ctx.fillStyle='rgba(200,218,245,'+(f*.55).toFixed(3)+')';
    ctx.fillRect(0,0,W,H);
    ctx.globalCompositeOperation='source-over';
   }
  }finally{ctx.restore();}
 };
})();
