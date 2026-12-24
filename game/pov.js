/* GENERATED from src/pov.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* POV — Combined Arms 3.0: the battle through one man's eyes, or from a vehicle's hatch or its sight.

   Press I with a man or a vehicle selected (no button: it is a key only). The camera goes to
   his eyes, looking where his head is turned — which is where the simulation has him looking (senses.js):
   at the man he is laying his rifle on, at what startled him, over his arc, along his route, back over his
   shoulder if he is the last man of a file. What is drawn round the edge is what his head is doing with it:

     - a bracket on every enemy he has seen, solid on the one he is aiming at;
     - a faint ring, closing in, on something his eye is still making out — the certainty the perception
       model is building (weapons.js perceive), before it becomes a man he has seen;
     - where he thinks a shot came from, if all he has is the sound of it;
     - the edges going dark when he is under fire: the tunnel vision the eye model gives a frightened man.

   A vehicle is seen from its commander's hatch (down inside it, on the periscopes, when the crew is
   buttoned up), down its gunner's sight, or from behind. B changes the view, [ and ] go to the next man
   or vehicle, dragging looks about (it drifts back to where he is looking when you let go), the wheel
   zooms, and I or Esc go back to the map. Nothing here touches the simulation. */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderGL||!window.CinderGL.pov)return;
const GL=window.CinderGL,POV=GL.pov;
const $=(q     )=>document.querySelector(q);
const CUE     ={AT:'an anti-tank team',MG:'a machine gun',vehicle:'a vehicle',marksman:'a marksman',infantry:'a man the infantry reported',unknown:'a reported contact'};
const LOOK     ={aim:'on the man he is aiming at',threat:'at the threat',startle:'startled: towards what caught his eye or ear',
 arc:'over his arc',route:'along his route',glance:'glancing out to a flank',rear:'back over his shoulder',idle:'looking about him'};

const style=document.createElement('style');
/* Down among the men the screen is his view: the panels go while it lasts, apart from the top bar and the
   view tools. I or Esc is the way back. */
/* (7.292) not while the 3D view's shaders are still compiling (gl-world.js, gl-preparing): the map is in 2D then */
style.textContent=['.right-stack','footer','#uiDock','#uiStatus','#orderHint','.drill-hud','#drillHud']
 .map(s=>'html:not(.gl-preparing) body.pov-on '+s).join(',')+'{display:none!important}';
document.head.append(style);

/* ---- who can be looked through -------------------------------------------------------------------- */
function mine(e     ){return sim.autoplay||(typeof ours==='function'?ours(e.team):e.team===0);}
function candidates(){
 const men=sim.units.filter((u     )=>u.alive&&!u.editorRemoved&&!u.zombie&&!u.mounted&&mine(u));
 men.sort((a     ,b     )=>a.team-b.team||String(a.squad).localeCompare(String(b.squad))||a.id-b.id);
 /* Aboard 7.4.3: the men in an aircraft's cabin (river-cabin.js), by aircraft and then by seat, so [ ] goes seat by seat */
 const R=sim.rotors||[];
 const air=GL.cabin?sim.units.filter((u     )=>u.aboardHost&&R.includes(u.aboardHost)&&!u.dead&&u.team!=null&&mine(u)&&GL.cabin.wants(u))
  .sort((a     ,b     )=>R.indexOf(a.aboardHost)-R.indexOf(b.aboardHost)||(a.rotorSeat??99)-(b.rotorSeat??99)):[];
 const vs=(sim.vehicles||[]).filter((v     )=>v.hp>0&&!v.destroyed&&!v.editorRemoved&&!v.departed&&mine(v));
 return[...men,...air,...vs];
}
function pick(){
 for(const id of (typeof selected!=='undefined'?selected:[])){
  const e=sim.entity(id);
  if(e&&(e.vehicle?e.hp>0&&!e.destroyed:e.alive)&&mine(e))return e;
 }
 const c=typeof unproject==='function'?unproject(W/2,H*.49):{x:sim.map.w/2,y:sim.map.h/2};
 return candidates().sort((a,b)=>Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y))[0]||null;
}
let notice     =null;
function say(text     ){notice={text,until:performance.now()+3200};}
function enter(t     ){
 if(!t)return;
 if(!GL.active){if(GL.available)GL.setActive(true);else return;}
 GL.setPOV(t,crewMan(t)?'drone':undefined);document.body.classList.add('pov-on');
 say(t.vehicle?'The '+nameOf(t)+(POV.mode==='commander'?': from '+word(t,'commander'):''):POV.mode==='drone'?'The picture '+nameOf(t)+'\'s crew is flying':'Through the eyes of '+nameOf(t));
}
function exit(){if(POV.control&&window.CinderPOVControl)CinderPOVControl.letGo(true);GL.setPOV(null);document.body.classList.remove('pov-on');look=null;}
function toggle(){if(POV.target)exit();else enter(pick());}
function cycle(dir     ){
 if(POV.control&&window.CinderPOVControl)CinderPOVControl.letGo(true);
 /* (From every seat) in a helicopter's cabin, round its seats: its crew's and its riders' (river-cabin.js) */
 if(POV.target&&POV.target.aboardHost&&GL.cabin&&GL.cabin.cycle&&GL.cabin.cycle(dir))return;
 const list=candidates();if(!list.length)return;
 let i=list.indexOf(POV.target);i=(i<0?0:i+dir+list.length)%list.length;
 GL.setPOV(list[i]);say((list[i].vehicle?'':'Through the eyes of ')+nameOf(list[i]));
 if(typeof select==='function')try{select([list[i].id]);}catch(e){}
}
/* A man of a drone crew also has its picture: the pilot's goggles or screen, the observer's tablet (Drones 5.0). */
const crewMan=(t     )=>!!(t&&!t.vehicle&&sim.crewOf&&sim.crewOf(t));
/* a man: his eyes, over his shoulder, and the film's still camera on the fight he is in (Hands 6.4.4) */
/* ...and a man aboard an aircraft: his eyes, or the cabin camera in its aft corner (Aboard 7.4.3) */
const aboard=(t     )=>!!(t&&!t.vehicle&&t.aboardHost&&GL.cabin&&GL.cabin.wants(t));
/* (Same keys 7.295) a ship: her bridge wing (gl-world.ts stands the commander's and the driver's eye both there) and
   astern of her, named as hers; the line under the view had offered a car's hatch, seat and chase camera */
function modes(t     ){return t.vehicle?(t.ship?['commander','chase']:sim.vehicleClass(t).bike?['driver','chase']:(sim.vehicleClass(t).guns||[]).length?['commander','gunner','driver','chase']:['commander','driver','chase']):aboard(t)?['eyes','cabin']:crewMan(t)?['drone','eyes','shoulder','cinema']:['eyes','shoulder','cinema'];}
const MODE_WORD     ={eyes:'his eyes',shoulder:'over his shoulder',commander:'the commander\'s hatch',gunner:'the gunner\'s sight',chase:'behind the vehicle',driver:"the driver's seat",drone:'the drone\'s camera',cabin:'the cabin camera',seat:'his seat'};
/* (the bike) a motorcycle has a rider, not a driver, and no hatch */
function word(t     ,m     ){if(t&&t.ship){if(m==='commander'||m==='driver')return'her bridge wing';if(m==='chase')return'astern of her';}const c=t&&t.vehicle&&sim.vehicleClass?sim.vehicleClass(t):null;if(c&&c.bike){if(m==='driver')return"the rider's eye";if(m==='chase')return'behind the bike';}return MODE_WORD[m];}
function nextMode(){
 const t=POV.target;if(!t||POV.control)return;
 const m=modes(t);POV.mode=m[(m.indexOf(POV.mode)+1)%m.length];POV.sm=null;POV.zoom=1;
 if(aboard(t)){POV.yawOff=0;POV.pitchOff=0;}
 say('View: '+word(t,POV.mode));
}
function nameOf(e     ){
 if(!e)return'';
 if(e.vehicle){const c=sim.vehicleClass?sim.vehicleClass(e):null;return(c&&c.name?c.name:'vehicle')+(e.team?' (red)':'');}
 const p=sim.ensurePerson?sim.ensurePerson(e):null;
 return(p&&p.name?p.name:(e.weapon||'Soldier')+' '+e.id)+(e.team?' (red)':'');
}

/* ---- keys and the mouse, while looking through somebody ------------------------------------------- */
addEventListener('keydown',(e     )=>{
 if(e.target&&e.target.matches&&e.target.matches('input,select,textarea'))return;
 /* (Same keys 7.295) the air viewer full screen over the battle: the keys are its own (keys.ts) */
 if((window       ).CinderKeys&&(window       ).CinderKeys.covered())return;
 /* The produced character as well as the physical key: not every input source sets `code` (panels.js). */
 if((e.code==='KeyI'||(e.key&&e.key.toLowerCase()==='i'))&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();e.stopImmediatePropagation();toggle();return;}
 if(!POV.target)return;
 const eat=()=>{e.preventDefault();e.stopImmediatePropagation();};
 /* (The command room 7.9.6: while a man's hands are on something, a plot table, ESC is its, to step back from it.) */
 /* (Word of command 7.380) and while his order line is open, ESC is the line's, to put it away */
 if(e.code==='Escape'){if(window.CinderPOVControl&&(POV.control&&CinderPOVControl.lent&&CinderPOVControl.lent()||CinderPOVControl.orderLine&&CinderPOVControl.orderLine()||POV.control&&(window       ).CinderKeySlots&&(window       ).CinderKeySlots.open()))return;eat();exit();return;}
 if(e.code==='BracketRight'){eat();cycle(1);return;}
 if(e.code==='BracketLeft'){eat();cycle(-1);return;}
 /* M: the marks on the men he has seen, on or off while watching (kept between battles). Taking him (F) has its own M. */
 if(e.code==='KeyM'&&!e.repeat&&!POV.control&&!e.ctrlKey&&!e.metaKey&&!e.altKey){eat();POV.watchMarks=!POV.watchMarks;try{localStorage.setItem('cinderline.pov.watchMarks',POV.watchMarks?'1':'0');}catch(_){}say('Marks on the men he has seen: '+(POV.watchMarks?'on':'off')+'.');return;}
 /* With a man in the player's hands B is his (the bipod: pov-control.js). */
 if(e.code==='KeyB'&&!e.repeat&&!POV.control){eat();nextMode();return;}
},true);
let look     =null;
/* (On the boom 7.311) the view from behind a vehicle is a camera on a boom (gl-world.ts povChaseBoom): the drag swings it
   round the vehicle, all the way round, and the wheel draws it in and out; dragged, it stays where it was put while the
   vehicle stands, and goes back behind it once the vehicle is on the move and the hand has been off for 1.5 s */
const onBoom=()=>!!(POV.look&&POV.look.orbit&&POV.target&&POV.target.vehicle&&POV.mode==='chase');
let draggedAt=0;
const surface=()=>typeof canvas!=='undefined'?canvas:$('#battlefield');
function wire(){
 const c=surface();if(!c||c._povWired)return;c._povWired=true;
 c.addEventListener('pointerdown',(e     )=>{
  if(!POV.on||POV.control)return;
  e.preventDefault();e.stopImmediatePropagation();
  look={x:e.clientX,y:e.clientY};try{c.setPointerCapture(e.pointerId);}catch(_){}
 },true);
 c.addEventListener('pointermove',(e     )=>{
  if(!POV.on||!look||POV.control)return;
  e.stopImmediatePropagation();
  /* (On the boom 7.311) a swing round a vehicle: a drag across the picture's height swings the boom 2 rad (a screen's width
     at 16:9, 200 deg), the head's turn a picture's height (the world held under the hand) */
  const boom=onBoom(),k=boom?2/Math.max(240,H):POV.fovY/Math.max(240,H);
  POV.yawOff+=(e.clientX-look.x)*k;POV.pitchOff-=(e.clientY-look.y)*k;
  if(boom){POV.yawOff=Math.atan2(Math.sin(POV.yawOff),Math.cos(POV.yawOff));draggedAt=performance.now();}
  else POV.yawOff=Math.max(-Math.PI,Math.min(Math.PI,POV.yawOff));
  {const pl=boom?1.6:1;POV.pitchOff=Math.max(-pl,Math.min(pl,POV.pitchOff));}
  look={x:e.clientX,y:e.clientY};
 },true);
 c.addEventListener('pointerup',(e     )=>{if(!POV.on||POV.control)return;e.stopImmediatePropagation();look=null;},true);
 c.addEventListener('wheel',(e     )=>{
  if(!POV.on||POV.control)return;
  e.preventDefault();e.stopImmediatePropagation();
  /* (On the boom 7.311) on the boom, the wheel is its length: from twice its length at rest to a third of it */
  const CB=onBoom()&&window.CinderSim&&CinderSim.Simulation.chaseBoomModel;
  POV.zoom=CB?Math.max(CB.zoomLo,Math.min(CB.zoomHi,POV.zoom*Math.exp(-e.deltaY*.0016))):Math.max(1,Math.min(7,POV.zoom*Math.exp(-e.deltaY*.0016)));
 },{capture:true,passive:false});
}
addEventListener('DOMContentLoaded',wire);
if(document.readyState!=='loading')setTimeout(wire,0);

/* A man who is hit: the eye stays where it was for a moment (gl-world.js holds it), then goes to the
   next man of his section, or back to the map. */
setInterval(()=>{
 if(!POV.target)return;
 /* out of the aircraft, the cabin camera has nobody aboard to be with: back to his eyes */
 if(POV.mode==='cabin'&&!aboard(POV.target)){POV.mode='eyes';POV.yawOff=0;POV.pitchOff=0;}
 /* Knocked out (injuries.js): the view stays with him, dark, until he comes round — or dies. In his seat in a cabin too,
    where he is off the field (river-cabin.js). */
 const KO=POV.target.injury&&POV.target.injury.out&&!POV.target.dead&&(!POV.target.editorRemoved||aboard(POV.target));
 if(KO){POV.lostAt=null;return;}
 /* Gone down with him (gl-world.js povFallingEye): long enough to see where he ended up. */
 if(POV.lostAt!=null&&performance.now()-POV.lostAt>(POV.fallEye?3600:2200)){
  const was=POV.target;
  const list=candidates();
  const next=list.filter(x=>!x.vehicle&&!was.vehicle&&x.squad===was.squad).sort((a,b)=>Math.hypot(a.x-was.x,a.y-was.y)-Math.hypot(b.x-was.x,b.y-was.y))[0];
  if(next){GL.setPOV(next);say(nameOf(was)+' is down. Now with '+nameOf(next)+'.');}
  else{exit();}
 }
},250);

/* ---- what is drawn over the view ------------------------------------------------------------------- */
let last=performance.now();
function brackets(ctx     ,p     ,s     ,colour     ,width     ,alpha     ){
 const x=p.x,y=p.y,a=s*.45;
 const path=()=>{ctx.beginPath();for(const [sx,sy] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
  ctx.moveTo(x+sx*s,y+sy*s-sy*a);ctx.lineTo(x+sx*s,y+sy*s);ctx.lineTo(x+sx*s-sx*a,y+sy*s);}};
 ctx.globalAlpha=alpha;
 ctx.strokeStyle='rgba(10,10,10,.7)';ctx.lineWidth=width+2.2;path();ctx.stroke();
 ctx.strokeStyle=colour;ctx.lineWidth=width;path();ctx.stroke();
 ctx.globalAlpha=1;
}
function panel(ctx     ,x     ,y     ,w     ,lines     ){
 const h=10+lines.length*14;
 ctx.fillStyle='rgba(18,26,30,.62)';ctx.fillRect(x,y,w,h);
 ctx.textAlign='left';
 lines.forEach((l     ,i     )=>{ctx.font=(i===0?'bold 12px':'11px')+' Arial';ctx.fillStyle=l.c||'#e6ecee';ctx.fillText(l.t,x+9,y+17+i*14);});
 return h;
}
function compass(ctx     ,W     ,yaw     ){
 const w=Math.min(420,W*.4),x0=W/2-w/2,y=54,span=Math.PI*.9;
 ctx.fillStyle='rgba(18,26,30,.45)';ctx.fillRect(x0,y-10,w,22);
 ctx.strokeStyle='#dfe7ea';ctx.fillStyle='#dfe7ea';ctx.lineWidth=1;ctx.textAlign='center';ctx.font='10px Arial';
 /* Bearings as on a map with north up the screen: the map's y runs south. */
 const names     ={0:'E',90:'S',180:'W',270:'N',45:'SE',135:'SW',225:'NW',315:'NE'};
 for(let d=0;d<360;d+=15){
  const a=d*Math.PI/180,off=Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw));
  if(Math.abs(off)>span/2)continue;
  const x=W/2+off/(span/2)*w/2;
  ctx.beginPath();ctx.moveTo(x,y+8);ctx.lineTo(x,y+(names[d]?1:5));ctx.stroke();
  if(names[d])ctx.fillText(names[d],x,y-1);
 }
 ctx.fillStyle='#f2c46b';ctx.beginPath();ctx.moveTo(W/2,y+12);ctx.lineTo(W/2-4,y+17);ctx.lineTo(W/2+4,y+17);ctx.fill();
}
function tunnel(ctx     ,W     ,H     ,k     ){
 if(k<=.02)return;
 const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*(.55-.25*k),W/2,H/2,Math.max(W,H)*.75);
 g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(8,4,4,'+(.78*k).toFixed(3)+')');
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
}
try{POV.watchMarks=localStorage.getItem('cinderline.pov.watchMarks')!=='0';}catch(_){POV.watchMarks=true;}
function seenMarks(ctx     ,t     ,W     ,H     ){
 if(POV.control?POV.marks===false:POV.watchMarks===false)return;
 /* aboard, he has seen nobody from his seat: no marks (until the men aboard perceive through the openings) */
 if(aboard(t))return;
 const ground=POV.ground||((x     ,y     )=>sim.heightAt?sim.heightAt(x,y):0);
 const seen=new Set(t.seen||[]);
 /* Living 2 Scope: through a telescope nothing is written inside the glass — no boxes, no figures (one small mark, if
    the player keeps marks on: pov-control.js glassMark) — and with the other eye shut there is nothing round it to
    mark either. */
 const glass=POV.glass,inGlass=(p     ,m     )=>!!(glass&&p&&Math.hypot(p.x-glass.x,p.y-glass.y)<glass.r+(m||0));
 /* The caret follows the same M as the rest (6.3.4): watching, POV.watchMarks, already asked above. */
 if(glass&&glass.dark){if(POV.glassMark)POV.glassMark(ctx,t);return;}
 if(glass&&POV.glassMark)POV.glassMark(ctx,t);
 for(const id of seen){
  const e=sim.entity(id);if(!e||e.x==null)continue;
  const z=ground(e.x,e.y)+(e.vehicle?1.3:e.posture==='prone'?.25:e.posture==='crouch'?.8:1.1);
  const p=POV.project(e.x,e.y,z);if(!p||p.x<-40||p.y<-40||p.x>W+40||p.y>H+40)continue;
  if(inGlass(p,24))continue;
  const s=Math.max(12,Math.min(52,(e.vehicle?3.2:1.1)*POV.focalPx/((POV.dpr||1)*p.d)));
  const aimed=t.aimTarget===id||t.gunTarget===id;
  /* In his sights the man he is aiming at is in the sight picture: the mark stands back from it, unlabelled. */
  const sights=aimed&&POV.auto&&POV.ctrl&&POV.ctrl.adsT>.5;
  if(sights){brackets(ctx,p,s*1.6,'#ff3b2a',1.2,.45);continue;}
  brackets(ctx,p,s,aimed?'#ff3b2a':'#ff9b6a',aimed?2.6:1.8,aimed?1:.9);
  ctx.font='bold 11px Arial';ctx.textAlign='center';
  const label=(aimed?'AIMING · ':'')+(e.vehicle?(sim.vehicleClass?sim.vehicleClass(e).name+' · ':''):(e.weapon&&e.weapon!=='RIFLE'?e.weapon+' · ':''))+Math.round(p.d)+' m';
  ctx.fillStyle='rgba(10,10,10,.7)';ctx.fillText(label,p.x+1,p.y+s+14);
  ctx.fillStyle=aimed?'#ff8a70':'#ffd0b5';ctx.fillText(label,p.x,p.y+s+13);
 }
 /* What the eye is still making out: certainty building, not yet a man. */
 for(const k in t.spotted||{}){
  const c=t.spotted[k];if(c<.12||c>=.9)continue;
  const id=isNaN(+k)?k:+k;if(seen.has(id))continue;
  const e=sim.entity(id);if(!e||e.x==null)continue;
  const p=POV.project(e.x,e.y,ground(e.x,e.y)+1);if(!p||p.x<0||p.y<0||p.x>W||p.y>H)continue;
  if(inGlass(p,40))continue;
  const r=10+26*(1-c);
  ctx.globalAlpha=.25+.55*c;ctx.strokeStyle='#f3d27a';ctx.lineWidth=1;ctx.setLineDash([3,3]);
  ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
  ctx.font='9px Arial';ctx.textAlign='center';ctx.fillStyle='#f3d27a';ctx.fillText('?'+Math.round(c*100)+'%',p.x,p.y-r-3);
  ctx.globalAlpha=1;
 }
 /* A shot heard and not seen: where he thinks it came from. */
 const m=t.memory;
 if(m&&m.source==='sound'&&sim.time-m.time<10){
  const p=POV.project(m.x,m.y,ground(m.x,m.y)+1);
  if(p&&p.x>0&&p.x<W&&p.y>0&&p.y<H&&!inGlass(p,20)){ctx.strokeStyle='#9fd0ff';ctx.globalAlpha=.8;ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(p.x,p.y,16,0,Math.PI*2);ctx.stroke();
   ctx.font='9px Arial';ctx.textAlign='center';ctx.fillStyle='#9fd0ff';ctx.fillText('HEARD',p.x,p.y-20);ctx.globalAlpha=1;}
  else{
   const a=Math.atan2(m.y-POV.eye.y,m.x-POV.eye.x),off=Math.atan2(Math.sin(a-POV.yaw),Math.cos(a-POV.yaw));
   const x=W/2+Math.sin(off)*W*.42,y=H/2-Math.cos(off)*H*.38;
   ctx.fillStyle='#9fd0ff';ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText(off>0?'HEARD ▶':'◀ HEARD',x,y);
  }
 }
}
function reticle(ctx     ,W     ,H     ){
 const x=W/2,y=H/2;
 ctx.strokeStyle='rgba(20,30,20,.85)';ctx.lineWidth=1.2;
 ctx.beginPath();ctx.moveTo(x-W*.3,y);ctx.lineTo(x-14,y);ctx.moveTo(x+14,y);ctx.lineTo(x+W*.3,y);ctx.moveTo(x,y+14);ctx.lineTo(x,y+H*.3);ctx.stroke();
 for(let i=1;i<=4;i++){ctx.beginPath();ctx.moveTo(x-5,y+14+i*14);ctx.lineTo(x+5,y+14+i*14);ctx.stroke();}
 const g=ctx.createRadialGradient(x,y,Math.min(W,H)*.36,x,y,Math.max(W,H)*.62);
 g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.25,'rgba(0,0,0,.92)');g.addColorStop(1,'rgba(0,0,0,.96)');
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
}
/* (Same keys 7.295) the keys along the bottom, as caps (keys.ts), wrapped in the part of the view no panel covers */
function keyLine(ctx     ,W     ,H     ,row        ){
 const CK=(window       ).CinderKeys;
 if(CK){CK.strip(ctx,W,H,[row],{bottom:H-14,colour:'rgba(230,236,238,.9)'});return;}
 ctx.font='10px Arial';ctx.textAlign='center';ctx.fillStyle='rgba(230,236,238,.85)';ctx.fillText(row.replace(/[{}~]/g,''),W/2,H-14);
}
POV.hud=function(ctx     ,W     ,H     ){
 const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;
 /* Let go of the mouse and the eye drifts back to where he is looking. */
 const boom=onBoom();
 if(!look&&(POV.yawOff||POV.pitchOff)&&(!boom||(POV.look.moving&&now-draggedAt>1500))){
  const k=Math.exp(-dt/(boom?1.2:1.1));POV.yawOff*=k;POV.pitchOff*=k;
  if(Math.abs(POV.yawOff)<.002)POV.yawOff=0;if(Math.abs(POV.pitchOff)<.002)POV.pitchOff=0;
 }
 const t=POV.target;if(!t)return;
 const lookInfo=POV.look||{};
 /* The drone's own screen (drone-view.js): its symbology, its picture, its interference. */
 if(!t.vehicle&&POV.mode==='drone'&&window.CinderDroneView){
  window.CinderDroneView.hud(ctx,W,H,t,lookInfo.drone||null);
  keyLine(ctx,W,H,'{I} {ESC} back to the map · {[ ]} next · {M} marks · {B} '+modes(t).map(m=>word(t,m)).join(' / ')+(lookInfo.drone&&!lookInfo.control?' · {DRAG} pan the camera · {WHEEL} zoom'+(POV.zoom>1.05?' ×'+POV.zoom.toFixed(1):''):''));
  return;
 }
 if(t.vehicle){
  if(lookInfo.sight)reticle(ctx,W,H);
  seenMarks(ctx,t,W,H);
  const cls=sim.vehicleClass?sim.vehicleClass(t):{};
  const cmd=sim.stationCrew?sim.stationCrew(t,'Commander'):null;
  const lines=[{t:(cls.name||'Vehicle')+' · '+(cls.role||'')+(t.civilian?' · CIVILIAN':t.team?' · RED':' · BLUE')},
   {t:'From '+word(t,POV.mode)+(lookInfo.buttoned?' — buttoned up, on the periscopes':'')+(boom&&(Math.abs(POV.yawOff)>.05||Math.abs(POV.pitchOff)>.05)?' — swung round, '+Math.round(Math.abs(POV.yawOff)*180/Math.PI)+' deg off'+(lookInfo.stopped?', drawn in by what is in the way':''):boom&&lookInfo.stopped?' — drawn in by what is in the way':'')},
   {t:(t.task&&t.task.type?t.task.type+': ':'')+(t.intent||''),c:'#f2d59a'},
   {t:'Sees '+(t.seen||[]).length+(t.watch&&t.watch.cue?' · the commander is putting the gunner onto '+(CUE[t.watch.why]||'a reported contact'):'')},
   {t:'Hull '+Math.round(t.hp)+'/'+(t.maxHp||500)+(cmd&&sim.crewAble&&!sim.crewAble(cmd)?' · commander down':'')}];
  /* (Off his ears 7.291) the helmet of the man in this seat: on, or off in his lap, and 3 (seat-intercom.ts) */
  const SIx=(window       ).CinderSeatIntercom,hl=SIx&&SIx.helmLine?SIx.helmLine(sim):null;if(hl)lines.push(hl);
  panel(ctx,12,40,Math.min(470,W*.42),lines);
 }else{
  /* Out, or only just come round (injuries.js): nothing, and then a grey, narrow world. */
  const I=t.injury;
  if(I&&I.out&&!t.dead){
   ctx.fillStyle='rgba(2,2,3,.97)';ctx.fillRect(0,0,W,H);
   ctx.textAlign='center';ctx.fillStyle='rgba(200,206,210,.55)';ctx.font='12px Arial';
   ctx.fillText('UNCONSCIOUS — '+String(I.out.why||'').replace(/^.*?: /,''),W/2,H/2);
   ctx.font='10px Arial';ctx.fillStyle='rgba(200,206,210,.35)';
   ctx.fillText('He will come round, if nothing else happens to him. I or Esc: back to the map  ·  [ ]: next man',W/2,H/2+20);
   return;
  }
  if(I&&sim.confused&&sim.confused(t)){
   const left=Math.max(0,I.confusedUntil-sim.time),k=Math.min(1,left/40);
   ctx.fillStyle='rgba(120,124,126,'+(.18+.32*k).toFixed(3)+')';ctx.fillRect(0,0,W,H);
   tunnel(ctx,W,H,.55+.4*k);
  }
  seenMarks(ctx,t,W,H);
  tunnel(ctx,W,H,Math.min(1,Math.max(t.suppression||0,POV.dying?1:0)));
  const p=sim.ensurePerson?sim.ensurePerson(t):null;
  /* aboard: where he sits, his turn out and the crew's reckoning, and what his head is on (river-cabin.js) */
  const seat=aboard(t)&&GL.cabin.lines?GL.cabin.lines(t):null;
  const lines=[{t:(p&&p.name?p.name:'Soldier')+' · '+(t.weapon||'')+' · '+(t.squad||'')+(t.team?' · RED':' · BLUE')},
   ...(seat||[{t:'Looking '+(LOOK[t._lookKind]||'about him')+(POV.yawOff||POV.pitchOff?' (you are looking about)':'')}]),
   {t:t.intent||'',c:'#f2d59a'},
   {t:'Sees '+(t.seen||[]).length+' · '+(seat?'sat in the cabin':t.posture||'stand')+((t.suppression||0)>.65?' · PINNED':(t.suppression||0)>.25?' · under fire':'')+' · '+Math.round(t.hp)+'% fit'}];
  if(POV.dying)lines.push({t:'HIT',c:'#ff6a55'});
  const hurt=sim.injuryWords?sim.injuryWords(t).slice(0,3):[];
  if(hurt.length)lines.push({t:hurt.join(' · '),c:'#ffb59c'});
  panel(ctx,12,40,Math.min(470,W*.42),lines);
 }
 compass(ctx,W,POV.yaw);
 const armed=aboard(t)&&window.CinderPOVControl&&CinderPOVControl.armed&&CinderPOVControl.armed()===t;
 /* (Same keys 7.295) F takes whatever the eye is in, and says so: a man, or a vehicle's wheel where drive-control.ts would
    give it (CinderDrive.can: one of ours, at a place, or in autoplay). Nothing had said F takes a wheel. */
 const DR=(window       ).CinderDrive;
 const SEA=(window       ).CinderAtSeaUI;
 const takes=t.vehicle?(SEA&&SEA.canHelm&&SEA.canHelm(t)?(SEA.helmOn()?'{F} let go of the helm · {A D} the wheel · {X} amidships · {W S} the telegraph':'{F} take the helm'):DR&&DR.can&&DR.can(t)?'{F} take the wheel':''):aboard(t)?(armed?'Yours the moment he is out · {F} not after all':'{F} yours the moment he is out'):'{F} take him: move, aim and fire as him';
 keyLine(ctx,W,H,(takes?takes+' · ':'')+'{I} {ESC} back to the map · {[ ]} next · {M} marks · {B} '+modes(t).map(m=>word(t,m)).join(' / ')+(boom?' · {DRAG} swing round · {WHEEL} nearer, further'+(lookInfo.boom?' '+lookInfo.boom.toFixed(1)+' m':''):' · {DRAG} look about · {WHEEL} zoom'+(POV.zoom>1.05?' ×'+POV.zoom.toFixed(1):'')));
 if(notice&&now<notice.until){
  ctx.font='bold 13px Arial';ctx.textAlign='center';ctx.globalAlpha=Math.min(1,(notice.until-now)/600);
  ctx.fillStyle='rgba(18,26,30,.6)';const w=ctx.measureText(notice.text).width+24;ctx.fillRect(W/2-w/2,H*.18-16,w,24);
  ctx.fillStyle='#fff';ctx.fillText(notice.text,W/2,H*.18);ctx.globalAlpha=1;
 }
};
window.CinderPOV={enter,exit,toggle,cycle,nextMode,candidates,active:()=>!!POV.target,say};
})();
