/* GENERATED from src/battlefield-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Battlefield controls and height-aware presentation. */
const flatProject=project,flatUnproject=unproject,oldEffects=effects;let absoluteHeight=false;
project=function(x     ,y     ,z=0){return flatProject(x,y,z+(absoluteHeight?0:sim.heightAt(x,y)));};
/* (Zoom true 7.278) The ground under a point on the screen: what is drawn there, which the wheel zooms about, a click
   sends men or a fire mission to, and the sandbox places things on. The picture is a parallel view looking down into the
   battle from the near side, so
   a point on the screen is a line of sight: at height z it is over the ground point flatUnproject(x, y + 1.25kz)
   (district.ts project, read backwards), and the higher it is the nearer the eye. What the eye sees there is where
   that line first goes under the ground, and the battle already finds that for any line (groundHit: the men's eye
   lines, the rounds, with its sea, channels, cuts and furrows). So the line is walked from over the highest ground
   to under the lowest.
   It had been found by guessing a point, reading the ground's height there and guessing again. Each guess moves 1.73 m
   along the ground for every metre of height it reads (1.25/0.51 down the screen, over the square root of two), so
   its error grows by 1.73 times the slope's tangent each time: it settles only on ground under 30 degrees. On the
   mountains (Real mountains 7.271: half the ground over 33 degrees, crags at 60 to 70) four guesses in ten fell 20
   pixels and more from the cursor, one in ten 180 and more, and the view, kept still about that point, lurched
   away from whatever was under the cursor at every turn of the wheel. */
const GROUND_SPAN=new WeakMap         ();
/* The lowest and highest ground on the map, read once a map on a 97-point square lattice (some 21 m apart on a 2 km
   map; a crag between two points stands at most a few tens of metres over them, and the line starts 50 m over the
   highest read). Past the battle's ground the ground is level at 0 (heightAt), so 0 is in the span. Read again when
   the relief is changed. */
function groundSpan(s     ){
 const key=s.map.w+':'+s.map.h+':'+(s.relief?s.relief.length:0);let r=GROUND_SPAN.get(s);if(r&&r.key===key)return r;
 let lo=0,hi=0;const n=96;
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const h=s.heightAt(s.map.w*i/n,s.map.h*j/n);if(h<lo)lo=h;if(h>hi)hi=h;}
 r={key,lo,hi};GROUND_SPAN.set(s,r);return r;
}
/* Where the line of sight through (x, y), from height top down to bot, first meets the ground: over the battle's
   ground (groundExtent) by its groundHit, past it where the line comes down to the level ground at 0. null if it
   meets none. */
function sightHit(s     ,x     ,y     ,k     ,top     ,bot     ){
 const A=flatUnproject(x,y+top*k),B=flatUnproject(x,y+bot*k),dx=B.x-A.x,dy=B.y-A.y;
 const at=(t     )=>({x:A.x+dx*t,y:A.y+dy*t,z:top+(bot-top)*t}),level=top/(top-bot);
 const E=typeof s.groundExtent==='function'?s.groundExtent():null;
 if(E===null){const h=s.groundHit(at(0),at(1));return h?at(h.t):null;}
 /* the stretch of it over the ground's cells, as fractions of the way from A to B (a hair inside their far edges:
    groundHit's quick way takes a line wholly on them) */
 let t0=0,t1=1;
 for(const [p,d,m0,m1] of [[A.x,dx,E.x0,E.x1-1e-6],[A.y,dy,E.y0,E.y1-1e-6]]){
  if(Math.abs(d)<1e-12){if(p<m0||p>m1){t0=1;t1=0;}continue;}
  let ta=(m0-p)/d,tb=(m1-p)/d;if(ta>tb){const q=ta;ta=tb;tb=q;}if(ta>t0)t0=ta;if(tb<t1)t1=tb;
 }
 if(t0<t1){
  if(t0>0&&level<=t0)return at(level);
  const h=s.groundHit(at(t0),at(t1));
  if(h)return at(t0+(t1-t0)*h.t);
  return level>=t1?at(level):null;
 }
 return at(level);
}
unproject=function(x     ,y     ){
 const s=sim;if(!s||!s.map||typeof s.groundHit!=='function')return flatUnproject(x,y);
 const G=groundSpan(s),k=scale()*1.25,bot=G.lo-5;let top=G.hi+50;
 /* a crag standing higher than the lattice read it, right where the line starts: start higher */
 for(let tries=0;tries<3;tries++){const A=flatUnproject(x,y+top*k);if(s.heightAt(A.x,A.y)<top)break;top+=G.hi-G.lo+100;}
 const hit=sightHit(s,x,y,k,top,bot);
 return hit?{x:hit.x,y:hit.y}:flatUnproject(x,y);
};
/* (Small things in the hand) What a click is at, for whatever sets a thing or sends somebody there: the ground under it on the map (unproject), or, in
   a man's own eyes, what he sees there (gl-world.ts POV.placeAt); with the mouse taken, what he looks at. null: the sky. Through his eyes it had been
   the map camera's place, and a table he was to have before him was set up 190 m away */
window.clickPlace=function(x        ,y        ){
 const V=window.CinderGL&&CinderGL.active&&CinderGL.pov;
 if(!V||!V.on||!V.placeAt)return unproject(x,y);
 return document.pointerLockElement?V.placeAt(W/2,H/2):V.placeAt(x,y);
};
effects=function(){absoluteHeight=true;try{oldEffects();}finally{absoluteHeight=false;}};
const reliefCanvas=document.createElement('canvas');let reliefKey='';
function drawRelief(){// Small textured patches follow the sampled surface; contour shading makes slopes readable.
 /* A page laid out at zero size — loaded in a hidden pane, or before the first resize — gives
    W=H=0. Sizing the cache canvas to that and then caching the key made `drawImage` throw on
    every frame from then on, which kills the render loop permanently: the key matches, so it
    never resizes again even once the pane becomes visible. Bail until there is a viewport. */
 if(!(W>0&&H>0))return;
 /* Rasterised with a margin round the viewport and keyed without the pan, so panning slides
    the cached relief instead of redrawing it; it is rebuilt only once the camera has moved
    most of a margin away from where it was drawn. */
 const M=Math.round(Math.max(W,H)*.5),moved=Math.max(Math.abs(pan.x-((drawRelief       ).px??1e9)),Math.abs(pan.y-((drawRelief       ).py??1e9)));
 /* (High ground) the map's ground by its whole key (district.js: seed, biome, layout, size and place), not its seed alone */
 const cacheKey=[typeof districtKeyOf==='function'?districtKeyOf():sim.operationSeed,W,H,zoom,rotation].join(',');if(cacheKey!==reliefKey||moved>M*.8){reliefKey=cacheKey;(drawRelief       ).px=pan.x;(drawRelief       ).py=pan.y;reliefCanvas.width=W+2*M;reliefCanvas.height=H+2*M;const main=ctx;ctx=reliefCanvas.getContext('2d');ctx.translate(M,M);
 const step=8,sx=2048/sim.map.w,sy=1536/sim.map.h;
 for(let y=0;y<sim.map.h;y+=step)for(let x=0;x<sim.map.w;x+=step){const w=Math.min(step,sim.map.w-x),h=Math.min(step,sim.map.h-y),p=project(x,y),a=project(x+w,y),b=project(x,y+h),q=project(x+w,y+h),sw=w*sx,sh=h*sy;
 for(const second of [false,true]){ctx.save();ctx.beginPath();const v=second?[q,b,a]:[p,a,b];ctx.moveTo(v[0].x,v[0].y);ctx.lineTo(v[1].x,v[1].y);ctx.lineTo(v[2].x,v[2].y);ctx.closePath();ctx.clip();if(second)ctx.transform((q.x-b.x)/sw,(q.y-b.y)/sw,(q.x-a.x)/sh,(q.y-a.y)/sh,a.x+b.x-q.x,a.y+b.y-q.y);else ctx.transform((a.x-p.x)/sw,(a.y-p.y)/sw,(b.x-p.x)/sh,(b.y-p.y)/sh,p.x,p.y);ctx.drawImage(districtTexture,x*sx,y*sy,sw,sh,0,0,sw,sh);const slope=sim.heightAt(x+w,y)-sim.heightAt(x,y+h);ctx.fillStyle=slope>0?'#52677d12':'#ffffff0a';ctx.fillRect(0,0,sw,sh);ctx.restore();}}
 ctx=main;}ctx.drawImage(reliefCanvas,pan.x-(drawRelief       ).px-M,pan.y-(drawRelief       ).py-M);
 for(const z of sim.zones)if(z.type==='wire'){for(let i=-2;i<=2;i++){const a=project(z.x-z.r*.7,z.y+i*.7,.2),b=project(z.x+z.r*.7,z.y+i*.7,.2);line(a,b,'#5f666ab0',1,[2,2]);}}
 for(const r of sim.relief){if(debug){ring(r.x,r.y,r.r,'#69816b66');label(r.x,r.y,`${r.h>0?'RIDGE':'HOLLOW'} ${r.h.toFixed(1)}m`,'#53675d',8);}}
 for(const s of sim.sites){const f=Simulation.fixtures[s.type];plane(s.x,s.y,s.w||f.w,s.d||f.d,'#d5ac4d66',.1);for(const q of s.parts||[])plane(q.x,q.y,q.w,q.d,'#d5ac4d44',.1);label(s.x,s.y,`${(s.label||s.type).toUpperCase()} ${Math.floor(s.progress*100)}% / ${s.status}`,'#866225',8);}
}
const terrainPanel=document.createElement('div');terrainPanel.id='fieldTools';terrainPanel.innerHTML=`<b>FIELDCRAFT <span id="supplyReadout"></span></b><label>Selected infantry stance <select id="stanceChoice"><option value="auto">Adaptive</option><option value="stand">Stand · fast</option><option value="crouch">Crouch · steady</option><option value="prone">Prone · low profile</option></select></label><label>Engineer construction <select id="fixtureChoice"><option value="sandbags">Sandbags · 12 supply / 12s</option><option value="barricade">Barricade · 8 / 8s</option><option value="hedgehog">Steel obstacle · 18 / 18s</option><option value="emplacement">Firing position · 28 / 24s</option><option value="aidpost">Aid post · 24 / 22s</option></select></label><div><button id="selectEngineer">SELECT ENGINEER</button> <button id="placeFixture">PLACE</button> <button id="cancelFixture">CANCEL BUILD</button></div><small id="fieldFeedback">Select an engineer, choose a fixture, then place on open ground.</small></div>`;document.body.append(terrainPanel);
const style=document.createElement('style');style.textContent=`#fieldTools{position:absolute;left:12px;top:226px;width:245px;padding:10px;background:#f5f7f1eb;border:1px solid #a8b7b8;color:#3e535c;font:11px Arial;z-index:12;border-radius:5px}#fieldTools b{display:block;font-size:11px;margin-bottom:7px}#fieldTools label{display:block;margin:7px 0}#fieldTools select{display:block;width:100%;background:#fff;color:#344d59;border:1px solid #bcc9c9;padding:4px;margin-top:3px;font-size:11px}#fieldTools button{font-size:9px;padding:5px 4px;background:#e0e8e6;color:#344d59;border:1px solid #adbfbc;cursor:pointer}#fieldTools small{display:block;margin-top:7px;line-height:1.4}#supplyReadout{float:right;color:#68855a}.units{overflow-x:auto;max-width:60vw}#operationSetup .brief{max-height:88vh;overflow:auto}#aiSummary{max-height:240px;overflow:auto}@media(max-height:750px){#fieldTools{top:210px;width:215px}}`;document.head.append(style);
(document.querySelector('#stanceChoice')       ) .onchange=(e     )=>{sim.setStance(selected,e.target.value);document.querySelector('#fieldFeedback') .textContent=`Stance set for ${selected.filter((id     )=>typeof id==='number').length} selected infantry.`;};
(document.querySelector('#selectEngineer')       ) .onclick=()=>{const u=sim.units.find((u     )=>!u.team&&u.alive&&u.weapon==='ENGINEER'&&!u.buildSite);if(u){select([u.id]);const p=project(u.x,u.y);pan.x+=W/2-p.x;pan.y+=H*.49-p.y;}else document.querySelector('#fieldFeedback') .textContent='No available friendly engineer.';};
let placingFixture=false;(document.querySelector('#placeFixture')       ) .onclick=()=>{placingFixture=true;document.querySelector('#fieldFeedback') .textContent='Click clear ground to build. Escape cancels placement.';};
(document.querySelector('#cancelFixture')       ) .onclick=()=>{placingFixture=false;for(const id of selected){const u=sim.entity(id);if(u?.buildSite)sim.cancelBuild(u);}};
const fieldCanvas     =document.querySelector('#battlefield')||document.querySelector('canvas');
fieldCanvas.addEventListener('pointerdown',(e     )=>{if(!placingFixture)return;e.preventDefault();e.stopImmediatePropagation();const r=fieldCanvas.getBoundingClientRect(),p=unproject(e.clientX-r.left,e.clientY-r.top),u=selected.map((id     )=>sim.entity(id)).find((u     )=>u?.alive&&u.weapon==='ENGINEER');const ok=sim.startBuild(u,(document.querySelector('#fixtureChoice')       ) .value,p);document.querySelector('#fieldFeedback') .textContent=ok?'Construction ordered. Engineers pause work under fire.':'Cannot build: select a free engineer, check supplies, and use reachable clear ground.';if(ok)placingFixture=false;},true);
addEventListener('keydown',e=>{if(e.code==='Escape')placingFixture=false;});
const force     =document.querySelector('#forceSize');force.insertAdjacentHTML('beforeend','<option value="8">8 squads per side · 96–128 infantry</option><option value="12">12 squads per side · 144–192 infantry</option><option value="16">16 squads per side · 192–256 infantry</option><option value="24">24 squads per side · 288–384 infantry</option><option value="32">32 squads per side · 384–512 infantry</option><option value="48">48 squads per side · 576–768 infantry</option><option value="64">64 squads per side · 768–1,024 infantry</option>');
document.querySelector('#forceSize') .closest('label') .insertAdjacentHTML('beforebegin','<label class="setup-label">MAP SIZE<select id="mapSize"><option value="800" hidden>Close country · 800 × 800 m</option><option value="1000">A village · 1 × 1 km</option><option value="1500">Country · 1.5 × 1.5 km</option><option value="2000" selected>Country · 2 × 2 km</option><option value="3000">Wide country · 3 × 3 km</option><option value="5000">A front · 5 × 5 km</option><option value="120" hidden>District · 120 × 88 m</option><option value="180" hidden>Large · 180 × 132 m</option><option value="240" hidden>Expanded · 240 × 176 m</option><option value="360" hidden>Open ground · 360 × 264 m</option><option value="480" hidden>Long range · 480 × 352 m</option><option value="640" hidden>Valley · 640 × 469 m</option></select></label>');
/* (The country at scale) The skirmish is fought on kilometres of country, a window of a world of its own (country-scale.js);
   the small sizes stay, hidden, for the modes and presets that ask for them by number. The force follows the ground until
   the player chooses one himself: a squad or two for every few hundred metres of front. */
/* (The motorway) where on the world a skirmish at scale is fought: where its places are, or on the motorway at its junction
   nearest the world's middle (country-scale.js settings.groundPlace) */
document.querySelector('#mapSize') .closest('label') .insertAdjacentHTML('afterend','<label class="setup-label">WHERE<select id="groundPlace"><option value="" selected>Where the towns are</option><option value="motorway">On the motorway, at a junction</option></select></label>');
/* (The open road: traffic) how much traffic is on the motorway, vehicles an hour a lane (traffic.ts), when the battle is on it.
   (Suite trust 7.133) None until the player asks for it: the battles the page opens with have no traffic. */
document.querySelector('#groundPlace') .closest('label') .insertAdjacentHTML('afterend','<label class="setup-label">TRAFFIC<select id="traffic"><option value="none" selected>None</option><option value="light">Light (300 an hour a lane)</option><option value="moderate">Moderate (900)</option><option value="heavy">Heavy (1,500)</option><option value="jammed">Jammed (a bottleneck ahead)</option></select></label>');
/* (The open road: the ride, ride.ts) one click to the road: the motorway's window with no war on it, the machine chosen in
   the middle lane where the carriageway comes in, ridden in the traffic by its own rider, the eye his; F puts the player's
   hands on the bars (drive-control.js: W S A D) and F again gives them back; R rides again. At the setup's time of day,
   weather and traffic. */
document.querySelector('#traffic') .closest('label') .insertAdjacentHTML('afterend','<label class="setup-label">RIDE<select id="rideKind"><option value="sportbike">Sportbike</option><option value="trailbike">Trail bike</option><option value="saloon">Car</option></select><button id="rideGo" type="button" class="setup-button">RIDE THE MOTORWAY</button><button id="rideRing" type="button" class="setup-button">RIDE THE RING</button><button id="raceRing" type="button" class="setup-button">RACE THE RING</button></label>');
/* (The evacuation 7.87, evacuate.ts) a skirmish fought from a base, its vehicles parked behind it; when the base is lost its
   commander, or the player, calls for everybody to get out in them */
document.querySelector('#rideGo') .closest('label') .insertAdjacentHTML('afterend','<label class="setup-label">THE BASE<select id="evacuation"><option value="" selected>No base</option><option value="on">A forward base, staffed by the hour; evacuate if it falls</option></select></label>');
/* (The ring 7.89, ring.ts) RIDE THE RING: the 3 km window round the city of the world's first ring, the machine on the
   ring, round and round with no end to it. (The race 7.91, race.ts) RACE THE RING: the same, with rivals on a grid round
   him, three laps through the traffic */
const rideOff=async(where     ,race      )=>{
 const kind=(document.querySelector('#rideKind')       ) .value,old=window.sim;
 launchOperation(undefined,true,{mode:'skirmish',scenario:'none',mapSize:where==='ring'?3000:2000,groundPlace:where,ride:kind,squads:1,armour:'none',transport:'none',fireSupport:'none',drones:0,atlas:null,...(race?{race:true}:{})});
 for(let k=0;k<900&&window.sim===old;k++)await new Promise(r=>setTimeout(r,50));
 const s=window.sim,v=s&&s.ride&&s.ride.v;
 if(!v)return;
 /* the eye his, from his seat (a car's view opened at its commander's place, over the roof) */
 if(window.CinderPOV){CinderPOV.enter(v);if(window.CinderGL&&CinderGL.pov)CinderGL.pov.mode='driver';}
};
document.querySelector('#rideGo') .addEventListener('click',()=>rideOff('motorway'));
document.querySelector('#rideRing') .addEventListener('click',()=>rideOff('ring'));
document.querySelector('#raceRing') .addEventListener('click',()=>rideOff('ring',true));
/* What the ride shows while its rider has the bars (drive-control.js shows its own once the player has them): the machine,
   its speed and gear, and the keys; at the window's far edge, where the rider has stopped, that the road leaves it here. */
{const hud=document.createElement('div');
 hud.id='rideHud';
 hud.style.cssText='position:fixed;left:50%;bottom:118px;transform:translateX(-50%);z-index:1600;display:none;padding:6px 10px;border-radius:5px;'+
  'background:#1e2629d9;border:1px solid #4b5b60;color:#e3e9ea;font:600 11px/1.3 ui-monospace,monospace;letter-spacing:.04em;text-align:center;pointer-events:none';
 document.body.append(hud);
 const riding=()=>{const s=window.sim,R=s&&s.ride,v=R&&R.v;return v&&window.CinderPOV&&CinderPOV.active()&&CinderGL.pov&&CinderGL.pov.target===v?v:null;};
 const frame=()=>{
  requestAnimationFrame(frame);
  const v=riding();
  if(!v||(window.CinderDrive&&CinderDrive.active())){hud.style.display='none';return;}
  const s=window.sim,b=v._ch,c=v.traffic,cls=s.vehicleClass?s.vehicleClass(v):{},bike=!!(b&&b.bike);
  const u=b?Math.hypot(b.vx,b.vy):0,gear=b&&b.eng?b.eng.gear:0;
  const end=c&&c.ride&&(c.sOut-c.s)*c.dir<CinderSim.Simulation.trafficModel.rideEnd+12&&u<1;
  hud.textContent=v.riderOff?'HE CAME OFF AT '+v.riderOff.kmh+' KM/H · R ride again':
   end?'THE ROAD LEAVES THE WINDOW HERE · R ride again':
   (cls.name||'Vehicle').toUpperCase()+' · '+Math.round(u*3.6)+' km/h'+(gear?' · gear '+gear:'')+' · F take the '+(bike?'bars':'wheel')+' · R '+(s.ringRace?'race':'ride')+' again';
  hud.style.display='block';
 };
 requestAnimationFrame(frame);
 addEventListener('keydown',(e     )=>{
  if(e.code!=='KeyR'||e.repeat||!riding())return;
  if(e.target&&e.target.matches&&e.target.matches('input,select,textarea'))return;
  e.preventDefault();e.stopImmediatePropagation();
  /* (The ring 7.89) again where he was: the ring if he rode the ring; (The race 7.91) the race if he raced */
  (document.querySelector(window.sim&&window.sim.ringRace?'#raceRing':window.sim&&window.sim.ride&&window.sim.ride.ring?'#rideRing':'#rideGo')       ) .click();
 },true);
 /* (The race 7.91) the race as he stands in it, whoever has the bars: his place, his lap, his gap (where the leader passed
    the same mark, race.ts), the start's count, his finish */
 const race=document.createElement('div');
 race.id='raceHud';
 race.style.cssText=hud.style.cssText.replace('bottom: 118px','bottom: 150px').replace('bottom:118px','bottom:150px');
 document.body.append(race);
 const ord=(n     )=>n+(n%10===1&&n%100!==11?'st':n%10===2&&n%100!==12?'nd':n%10===3&&n%100!==13?'rd':'th');
 const tick=()=>{
  requestAnimationFrame(tick);
  const s=window.sim,G=s&&s.ringRace,me=G&&G.racers.find((R     )=>R.rider),v=me&&me.v;
  const watching=v&&window.CinderPOV&&CinderPOV.active()&&CinderGL.pov&&CinderGL.pov.target===v;
  if(!watching){race.style.display='none';return;}
  const n=G.racers.length,place=G.order.indexOf(me)+1,clock=CinderSim.Simulation.raceRing.clock;
  race.textContent=!G.started?'THE RACE · '+G.laps+' LAPS · '+n+' ON THE GRID · AWAY IN '+Math.max(0,Math.ceil(G.startAt-s.time))+' s':
   me.finished!=null?'FINISHED '+ord(place).toUpperCase()+' OF '+n+' · '+clock(me.finished)+(place>1?' · +'+(me.finished-G.finishers[0].finished).toFixed(1)+' s':''):
   me.out?'OUT: '+me.out.toUpperCase()+' · '+G.order.filter((R     )=>!R.out&&R.finished==null).length+' STILL RACING':
   'P'+place+' OF '+n+' · LAP '+Math.min(G.laps,me.lap+1)+' OF '+G.laps+(place>1&&me.gap?' · +'+me.gap.toFixed(1)+' s':place===1&&G.order[1]&&!G.order[1].out&&G.order[1].gap?' · LEADS BY '+G.order[1].gap.toFixed(1)+' s':'');
  race.style.display='block';
 };
 requestAnimationFrame(tick);}
{const suggest     ={1000:'6',1500:'8',2000:'8',3000:'12',5000:'16'},ms     =document.querySelector('#mapSize');let chosen=false;
 force.addEventListener('change',()=>{chosen=true;});
 ms.addEventListener('change',()=>{const s=suggest[ms.value];if(s&&!chosen)force.value=s;});
 force.value=suggest[ms.value]||force.value;}
document.querySelector('#operationSetup .eyebrow') .textContent='BATTLEFIELD 0.5 / OPERATION GENERATOR';document.querySelector('#operationSetup p') .textContent='Seeded hills, hollows, compounds, woodland, wire and material cover. Larger maps support longer approaches and more infantry.';document.querySelectorAll('#operationSetup p')[1].textContent='Mixed specialists and armor. Both sides receive engineers and 150 construction supplies. Hold three sectors to 360 points; time limit nine minutes.';
setInterval(()=>{document.querySelector('#supplyReadout') .textContent=`${(window.sideLabel?sideLabel(0):(0?'RED':'BLUE'))} ${sim.supplies[0]} / ${(window.sideLabel?sideLabel(1):(1?'RED':'BLUE'))} ${sim.supplies[1]}`;document.querySelector('.mission .eyebrow') .textContent=`${(sim.scenario||sim.mode||'skirmish').toUpperCase()} · ${sim.map.w} × ${sim.map.h} M`;const us=selected.map((id     )=>sim.entity(id)).filter((u     )=>u?.alive&&!u.vehicle);if(us.length&&new Set(us.map((u     )=>u.stanceOrder)).size===1)(document.querySelector('#stanceChoice')       ) .value=us[0].stanceOrder;},500);
document.querySelector('.objective-title small') .textContent='360 control points · 9 minute operation';document.querySelector('.bottom-strip') .lastElementChild .textContent='BATTLEFIELD 0.5';
const baseFieldObject=drawObject;
/* Footing 6.0.1: a standing structure is drawn from the box the battle has for it (sim.seatBox, seat.js), its corners
   projected at their absolute heights, so this view stops draping it over the ground as the 3D view has. Its own height
   is measured from the ground the box was set on (zg): the box's top less its height. */
function drawStandingObject(o     ){
 const b=sim.seatBox(o),zg=b.z+b.h-o.h-(o.z||0),top=b.z+b.h;
 if(o.fixture==='hedgehog'){for(const sign of [-1,1]){line(project(o.x-.8,o.y-.6*sign,zg+.1),project(o.x+.8,o.y+.6*sign,Math.min(top,zg+1.7)),'#525d65',Math.max(2,scale()*.2));}line(project(o.x,o.y-.9,zg+.8),project(o.x,o.y+.9,zg+.8),'#6d777b',Math.max(2,scale()*.2));return;}
 if(o.fixture==='boulder'){const x0=b.x-b.w/2,x1=b.x+b.w/2,y0=b.y-b.d/2,y1=b.y+b.d/2,lo=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(([x,y])=>project(x,y,b.z)),hi=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(([x,y])=>project(x,y,top));polygon([lo[1],lo[2],hi[2],hi[1]],'#7f8e9a');polygon([lo[2],lo[3],hi[3],hi[2]],'#98a3aa');polygon(hi,'#e5eaeb');return;}
 baseFieldObject(Object.assign({},o,{x:b.x,y:b.y,w:b.w,d:b.d,z:b.z,h:b.h}));
 if(o.fixture==='aidpost'){const p=project(o.x,o.y,top+.2);ctx.fillStyle='#ae5550';ctx.fillRect(p.x-5,p.y-1,10,3);ctx.fillRect(p.x-1,p.y-5,3,10);}
 if(o.fixture==='emplacement')line(project(o.x-1,o.y,top-.05),project(o.x+1,o.y,top-.05),'#404e54',3);
}
drawObject=function(o     ){if(o.hp<=0||!sim.seatBox)return baseFieldObject(o);const was=absoluteHeight;absoluteHeight=true;try{drawStandingObject(o);}finally{absoluteHeight=was;}};

