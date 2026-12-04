/* GENERATED from src/cockpit.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* In hot 7.12: the cockpit. A gunship in the player's own hands.

   TAKE CONTROL in the sight's window (sight-view.js), or F with one of our gunships chosen there (‹ ›), and the aircraft is
   his (stick.ts takeStick): the battle flies it by the forces on it, as it flies its own crews' (flight.ts), and reads his
   hands each step. The stick asks the airframe for an attitude, held by its stability augmentation, as a modern attack
   helicopter's does; the pedals a rate of turn; the collective the rotor's pull, twice the weight at the top of its
   travel, so about half of it holds a hover in still air. As much of it as the engines can turn the rotor to give: pull
   more than that and the rotor gives what the power allows, and the power gauge says so. The camera rides the pilot's seat
   (the Ka-52's left, the DAP's right: the pilot in command's), looking along the airframe with the player's own look
   about; the sight's picture is in the sight's window. Everything shown is read from the aircraft.

     W / S            cyclic forward / back: the nose down, to go; up, to slow
     A / D            cyclic left / right: bank, to turn
     Q / E            pedals left / right
     SHIFT / Z        collective up / down, held (it stays where it is left); the wheel, a little at a time
     the mouse        lays the sight (click the battle first, so the pointer is held), its cross in the sight's window
     the right button held: look about the cockpit; let go, and the head comes back to the nose
     left button, SPACE   fire the weapon chosen
     TAB              the next weapon
     L                lase: the range to what the cross is on, the sight held on that spot
     T                lock the man or the lorry nearest the cross; T again lets it go (so does moving the sight)
     V                the sight's wide field / narrow field
     F or ESC         give it back to its crew
   A gamepad (the browser's standard mapping): the left stick the cyclic, the right stick the sight, the right trigger
   up and the left trigger down on the collective, the shoulder buttons the pedals; A fire, B lase, X lock, Y the next
   weapon, VIEW the field, MENU give it back.

   The keys ramp the stick over about a third of a second while they are held and it centres when they are let go, so a
   tap is a small correction and a held key the full attitude (30 degrees of nose, 60 of bank). When the aircraft meets
   the ground too hard, is shot down, or falls (stick.ts takes the hands off), the screen says so and the camera goes
   back where it came from.

   Presentation and the player's hands only: the page writes h.hands between the steps and nothing else. */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderGL||!CinderGL.pov)return;
const GL=CinderGL,POV=GL.pov,F=POV.free,DEG=Math.PI/180;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
const surface=()=>typeof canvas!=='undefined'?canvas:document.querySelector('#battlefield');
/* the pilot's eye in the airframe (m: forward, starboard, up from the datum): (First seat 7.244) the gunship's pilot's, the
   first of its crew, where the battle seats him (pilot-look.ts seatEye, rotors.ts crewPlace), so the camera is in the seat
   his drawn body, his wounds and his look are in. A table of its own here had put the DAP's 0.2 m forward of and 0.23 m
   above the eye its cabin draws him with. */
const SEAT=(h     )=>window.CinderPilotLook?CinderPilotLook.seatEye(h,0):[4.75,-.42,2.25];
/* the stick's ramp and its return (per s); the collective's travel a second held, and a notch of the wheel */
const RAMP=3,CENTRE=5,COL=.3,NOTCH=.01;
const FLY=new Set(['KeyW','KeyS','KeyA','KeyD','KeyQ','KeyE','KeyZ','ShiftLeft','ShiftRight','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);

let h     =null,prevStep     =null,mine     =null,lastT=0,wheel=0,mdx=0,mdy=0,fireMouse=false,unlockSent=false,lastSim     =null;
const keys=new Set(),has=(c     )=>keys.has(c);
const stick     ={pitch:0,roll:0,pedal:0},look={az:0,el:-.06,held:false},pad     ={prev:[]},hold     ={};

/* ---- the panel: the readings, and a word when the controls go ----------------------------------------------------- */
const css=document.createElement('style');
css.textContent=`
#cockpitHud{position:fixed;left:calc(50% - 280px);bottom:12px;width:560px;max-width:calc(100vw - 24px);z-index:72;display:none;padding:6px 44px 6px 12px;box-sizing:border-box;
 background:var(--ui-panel,#f7f9f6f2);border:1px solid var(--ui-line,#c3cfc8);border-radius:var(--ui-radius,4px);box-shadow:var(--ui-shadow,none);
 font:600 var(--ui-sm,10px)/1.55 var(--ui-mono,monospace);color:var(--ui-ink,#2f3f45);letter-spacing:.03em;pointer-events:auto}
#cockpitHud.on{display:block}
#cockpitHud .ck-head{color:var(--ui-ink-2,#4d626b);letter-spacing:.1em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#cockpitHud .ck-keys{color:var(--ui-ink-3,#71858d);font-weight:500;font-size:var(--ui-xs,9px)}
#cockpitHud .ck-warn{color:var(--ui-warn,#a8803a)}
#cockpitHud .ck-bad{color:var(--ui-bad,#9d4b3c)}
#cockpitSay{position:fixed;left:50%;top:22%;transform:translateX(-50%);z-index:90;display:none;pointer-events:none;padding:8px 14px;
 background:var(--ui-panel,#f7f9f6f2);border:1px solid var(--ui-line,#c3cfc8);border-radius:var(--ui-radius,4px);
 font:600 var(--ui-md,11px)/1.5 var(--ui-mono,monospace);color:var(--ui-ink,#2f3f45);text-align:center;max-width:calc(100vw - 32px)}`;
document.head.append(css);
const panel=document.createElement('div');panel.id='cockpitHud';
panel.innerHTML='<div class="ck-head"></div><div class="ck-fly"></div><div class="ck-arm"></div><div class="ck-keys">W S A D cyclic · Q E pedals · SHIFT Z collective · '+
 'mouse sight (click: hold it) · right button look · SPACE fire · TAB weapon · L lase · T lock · V field · F or ESC give back</div>';
const pHead=panel.children[0],pFly=panel.children[1],pArm=panel.children[2];
const toast=document.createElement('div');toast.id='cockpitSay';let toastUntil=0;
function mount(){
 if(panel.isConnected)return;
 document.body.append(panel,toast);
 if(window.CinderPanels)CinderPanels.register({id:'cockpitHud',el:panel,label:'Cockpit'});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
const hudShown=()=>panel.isConnected&&!panel.classList.contains('ui-dismissed');
function say(t     ,ms      ){mount();toast.textContent=t;toast.style.display='block';toastUntil=performance.now()+(ms||4500);}
setInterval(()=>{if(toast.style.display==='block'&&performance.now()>toastUntil)toast.style.display='none';},250);

/* ---- taking it, and giving it back ---------------------------------------------------------------------------------- */
function take(t     ){
 if(h)return h===t;
 if(!window.sim||!t||!sim.rotors||!sim.rotors.includes(t))return false;
 if(t.team!==0){say('Not ours to fly.');return false;}
 if(!sim.stickable||!sim.stickable(t)){say((t.callsign||'It')+' cannot be flown now.');return false;}
 if(!sim.takeStick(t))return false;
 const FC=window.CinderFreeCam;
 if(!FC){sim.leaveStick(t);return false;}
 if(FC.active())FC.exit();
 F.held=true;FC.enter();
 if(!FC.active()){F.held=false;sim.leaveStick(t);say('The cockpit needs the 3D view.');return false;}
 h=t;lastSim=sim;guardFreeCam();
 for(const k in hold)delete hold[k];
 Object.assign(stick,{pitch:0,roll:0,pedal:0});Object.assign(look,{az:0,el:-.06,held:false});
 keys.clear();wheel=mdx=mdy=0;fireMouse=false;unlockSent=false;lastT=0;
 prevStep=F.step;
 mine=function(           tm     ){if(prevStep)prevStep.call(this,tm);try{place();}catch(e){console.warn('Cinderline: the pilot\'s seat',e);}};
 F.step=mine;F.fovY=2*Math.atan(12/22);
 if(GL.cabin)GL.cabin.flown=h;
 mount();panel.classList.add('on');
 if(window.CinderSightView)CinderSightView.show(h);
 say((h.callsign||'The aircraft')+': you have control. Click the battle to hold the pointer for the sight.',3500);
 return true;
}
function give(quiet      ,why      ){
 if(!h)return;
 const t=h;h=null;giving=true;
 for(const k in hold)delete hold[k];
 if(t.hands&&window.sim&&sim.leaveStick)sim.leaveStick(t);
 if(F.step===mine)F.step=prevStep;
 prevStep=null;mine=null;F.held=false;F.roll=0;F.inside=false;
 if(GL.cabin&&GL.cabin.flown===t)GL.cabin.flown=null;
 const FC=window.CinderFreeCam;if(FC&&FC.active())FC.exit();
 if(document.pointerLockElement)try{document.exitPointerLock();}catch(e){}
 keys.clear();fireMouse=false;panel.classList.remove('on');
 if(window.CinderSightView)CinderSightView.release();
 giving=false;
 if(!quiet)say(why||((t.callsign||'The aircraft')+': back to its crew.'),2500);
}
/* Anything else that takes the free camera away (the FREE CAM button, a place's own camera buttons, the crew's seat)
   gives the aircraft back first: else the cockpit kept the keys and wrote the hands with no cockpit to see from. */
let giving=false;
function guardFreeCam(){
 const FC=window.CinderFreeCam;if(!FC||FC.exit.cockpit)return;
 const ex=FC.exit;FC.exit=function(){if(h&&!giving)give(false,(h.callsign||'The aircraft')+': the camera was taken for something else; back to its crew.');return ex.apply(this,arguments);};
 FC.exit.cockpit=true;
}
/* the controls gone from under him: the aircraft down, falling, or taken by the battle */
function lost(){
 const t     =h,L=t.log&&t.log[0],w=L&&sim.time-L.t<5?L.text:'';
 const what=t.state==='DOWN'?'is down':t.state==='FALLING'?'is going down':t.state==='GONE'?'is gone':'is out of his hands';
 give(true);
 say((t.callsign||'The aircraft')+' '+what+(w?': '+w:'.')+' The controls are gone.',6000);
}

/* ---- the seat ------------------------------------------------------------------------------------------------------- */
/* Each frame, inside the free camera's own step (after river-cabin.js's, which levels it): the eye where the drawn
   aircraft has its pilot's eye, looking along the airframe with the player's look about, rolled with it. */
function place(){
 if(!h||!window.CinderCabin)return;
 const CC=CinderCabin,P=CC.pose(h),E=SEAT(h);
 const w=CC.toWorld(P,E),L=CC.lookWorld(P,look.az,look.el,0);
 F.x=w[0];F.y=w[1];F.z=w[2];F.vx=F.vy=F.vz=0;F.yaw=L.yaw;F.pitch=L.pitch;F.roll=L.roll;F.inside=true;
}

/* ---- the hands, each frame ------------------------------------------------------------------------------------------- */
const SGk=()=>window.CinderSights;
function sightField(){const S     =SGk()&&SGk().sightOf(h);if(!S)return .03;return h.hands&&h.hands.wide?S.wfov:S.nfov;}
function padRead(dt     ,H     ){
 const gp=navigator.getGamepads?[...navigator.getGamepads()].find(g=>g&&g.connected):null;
 if(!gp)return null;
 const ax=(i     )=>{const v=gp.axes[i]||0;return Math.abs(v)<.12?0:(v-Math.sign(v)*.12)/.88;},bt=(i     )=>gp.buttons[i]&&(gp.buttons[i].pressed||gp.buttons[i].value>.5);
 const edge=(i     )=>{const on=!!bt(i),was=!!pad.prev[i];pad.prev[i]=on;return on&&!was;};
 const out={roll:ax(0),pitch:-ax(1),pedal:(bt(5)?1:0)-(bt(4)?1:0),col:((gp.buttons[7]&&gp.buttons[7].value)||0)-((gp.buttons[6]&&gp.buttons[6].value)||0),fire:!!bt(0)};
 const sx=ax(2),sy=ax(3);
 if((sx||sy)&&SGk()){const S     =SGk().sightOf(h),r=sightField()*1.2*dt;
  if(H.A){if(!unlockSent){H.unlock=(H.unlock|0)+1;unlockSent=true;}}
  else{H.az=clamp((H.az||0)+sx*r,-S.az,S.az);H.el=clamp((H.el||0)-sy*r,S.el[0],S.el[1]);}}
 if(edge(1))H.lase=(H.lase|0)+1;
 if(edge(2)){if(H.A)H.unlock=(H.unlock|0)+1;else H.lock=(H.lock|0)+1;}
 if(edge(3))H.gun=((H.gun|0)+1)%h.type.guns.length;
 if(edge(8))H.wide=!H.wide;
 if(edge(9))give();
 return out;
}
let frameNo=0,hudFrame=-1;
function frame(t     ){
 requestAnimationFrame(frame);
 frameNo++;
 pump(t);
}
function pump(t     ){
 if(!h)return;
 if(!window.sim||sim!==lastSim||!sim.rotors||!sim.rotors.includes(h)){give(true);return;}
 if(!window.CinderFreeCam||!CinderFreeCam.active()){give(false,(h.callsign||'The aircraft')+': the camera was taken for something else; back to its crew.');return;}
 const H=h.hands;
 if(!H){lost();return;}
 const dt=lastT?clamp((t-lastT)/1000,0,.1):0;lastT=t;
 /* the stick: a key held ramps it, let go it centres */
 const want     ={pitch:(has('KeyW')||has('ArrowUp')?1:0)-(has('KeyS')||has('ArrowDown')?1:0),roll:(has('KeyD')||has('ArrowRight')?1:0)-(has('KeyA')||has('ArrowLeft')?1:0),
  pedal:(has('KeyE')?1:0)-(has('KeyQ')?1:0)};
 for(const k in stick){
  if(hold[k]!=null){stick[k]=hold[k];continue;}
  const w=want[k],v=stick[k];
  stick[k]=w?clamp(v+clamp(w-v,-RAMP*dt,RAMP*dt),-1,1):v-clamp(v,-CENTRE*dt,CENTRE*dt);
 }
 let col=H.collective;
 if(has('ShiftLeft')||has('ShiftRight'))col+=COL*dt;
 if(has('KeyZ'))col-=COL*dt;
 col+=wheel;wheel=0;
 let firePad=false;
 const g=padRead(dt,H);
 if(g){
  /* the pad's sticks, where they are moved, over the keys */
  if(g.pitch)stick.pitch=g.pitch;if(g.roll)stick.roll=g.roll;if(g.pedal)stick.pedal=g.pedal;
  col+=g.col*COL*dt;firePad=g.fire;
 }
 if(!h)return;
 H.pitch=stick.pitch;H.roll=stick.roll;H.pedal=stick.pedal;H.collective=clamp(col,0,1);
 H.fire=fireMouse||has('Space')||firePad;
 /* the sight: the mouse lays its ball (the battle turns it at its own rate, within its stops); moved while the tracker
    holds it, it lets the tracker go first */
 if(mdx||mdy){
  const S=SGk()&&SGk().sightOf(h);
  if(H.A){if(Math.hypot(mdx,mdy)>3&&!unlockSent){H.unlock=(H.unlock|0)+1;unlockSent=true;}}
  else if(S){const k=sightField()/400*.8;H.az=clamp((H.az||0)+mdx*k,-S.az,S.az);H.el=clamp((H.el||0)-mdy*k,S.el[0],S.el[1]);}
  mdx=mdy=0;
 }
 if(!H.A)unlockSent=false;
 /* the head back to the nose when the look is let go */
 if(!look.held){const k=1-Math.exp(-dt*7);look.az+=(0-look.az)*k;look.el+=(-.06-look.el)*k;}
 if(t-((pump       ).at||0)>100){(pump       ).at=t;readings();}
}
requestAnimationFrame(frame);

/* ---- the keys and the mouse ------------------------------------------------------------------------------------------ */
/* the gunship chosen in the sight's window (‹ ›): F takes it */
function watched(){
 const SV=window.CinderSightView,s=SV&&SV.subject;
 if(!s||!SV.pinned||!window.sim||!sim.rotors||!sim.rotors.includes(s)||s.team!==0)return null;
 if(POV.target)return null;
 /* (only with the pointer over the sight's window: everywhere else F is the map's own key, suppress) */
 const w=document.getElementById('sightView');if(!w||!w.matches(':hover'))return null;
 return sim.stickable&&sim.stickable(s)?s:null;
}
addEventListener('keydown',(e     )=>{
 if(e.target&&e.target.matches&&e.target.matches('input,select,textarea'))return;
 const c=e.code,eat=()=>{e.preventDefault();e.stopImmediatePropagation();};
 if(!h){
  if(c==='KeyF'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){const t=watched();if(t){eat();take(t);}}
  return;
 }
 /* the browser's own (ctrl+W is never a cyclic) */
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 const H=h.hands;if(!H)return;
 if(c==='Escape'||c==='KeyF'){eat();if(!e.repeat)give();return;}
 if(c==='Tab'){eat();if(!e.repeat)H.gun=((H.gun|0)+1)%h.type.guns.length;return;}
 if(c==='KeyL'){eat();if(!e.repeat)H.lase=(H.lase|0)+1;return;}
 if(c==='KeyT'){eat();if(!e.repeat){if(H.A)H.unlock=(H.unlock|0)+1;else H.lock=(H.lock|0)+1;}return;}
 if(c==='KeyV'){eat();if(!e.repeat)H.wide=!H.wide;return;}
 if(FLY.has(c)){eat();keys.add(c);}
},true);
addEventListener('keyup',e=>{keys.delete(e.code);},true);
addEventListener('blur',()=>{keys.clear();fireMouse=false;});
addEventListener('pointerdown',e=>{
 if(!h||e.target!==surface())return;
 e.preventDefault();e.stopImmediatePropagation();
 if(document.pointerLockElement!==surface()){try{const r=surface().requestPointerLock();if(r&&r.catch)r.catch(()=>{});}catch(_){}return;}
 buttons(e);
},true);
/* (the mouse's buttons as they are, from every event: a pointer's down comes only for the first button pressed and its up
   only for the last let go, the others arriving as moves; read from e.button, the trigger stuck on and emptied the belt) */
function buttons(e     ){fireMouse=!!(e.buttons&1);look.held=!!(e.buttons&2);}
addEventListener('pointerup',e=>{if(!h)return;buttons(e);},true);
addEventListener('pointermove',e=>{if(h&&document.pointerLockElement===surface())buttons(e);},true);
addEventListener('mousemove',e=>{
 if(!h||document.pointerLockElement!==surface())return;
 if(look.held){look.az=clamp(look.az+e.movementX*.0025,-2.4,2.4);look.el=clamp(look.el-e.movementY*.0025,-1.2,.8);}
 else{mdx+=e.movementX;mdy+=e.movementY;}
},true);
addEventListener('contextmenu',e=>{if(h&&(e.target===surface()||document.pointerLockElement))e.preventDefault();},true);
addEventListener('wheel',e=>{
 if(!h||e.target!==surface())return;
 e.preventDefault();e.stopImmediatePropagation();
 wheel+=-Math.sign(e.deltaY)*NOTCH;
},{capture:true,passive:false});
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement){fireMouse=false;look.held=false;}});

/* ---- the readings ------------------------------------------------------------------------------------------------------ */
const bearing=(a     )=>{let b=Math.atan2(Math.cos(a),-Math.sin(a))/DEG;if(b<0)b+=360;return b;};
function readings(){
 if(!h||!h.hands||!hudShown())return;
 const H=h.hands,Fm=h.fm||{},us=h.kind==='dap',T=h.type;
 /* the airspeed the pitot reads: the true speed times the root of the air's density (the battle's one air) over sea level's */
 const ias=(h.speed||0)*Math.sqrt((window.CinderFlight?CinderFlight.rho(Fm.z||0,window.sim||null):1.225)/1.225);
 const spd=us?Math.round(ias*1.94384)+' kt':Math.round(ias*3.6)+' km/h';
 const alt=us?Math.round((h.h||0)*3.28084)+' ft':Math.round(h.h||0)+' m';
 const vs=us?Math.round((h.vz||0)*196.85)+' ft/min':(h.vz||0).toFixed(1)+' m/s';
 const pw=Fm.Pav?Fm.P/Fm.Pav:0,nr=Fm.om>0?Fm.om:1;
 pHead.textContent=(h.callsign||h.id)+' · '+(T.label||h.kind)+' · YOU HAVE CONTROL'+(Fm.landed?' · ON ITS WHEELS':'');
 pFly.innerHTML='IAS '+spd+' · HT '+alt+' · VS '+(h.vz>=0?'+':'')+vs+' · HDG '+String(Math.round(bearing(h.angle))%360).padStart(3,'0')+
  ' · <span class="'+(pw>.97?'ck-bad':pw>.85?'ck-warn':'')+'">PWR '+Math.round(pw*100)+'% of '+((Fm.Pav||0)/1e6).toFixed(2)+' MW</span>'+
  /* (The rotor's own speed 7.204) the rotor's turn: the engines hold it at 100 while they can; under 95 the lift goes with it */
  ' · <span class="'+(nr<.9||nr>1.15?'ck-bad':nr<.95||nr>1.1?'ck-warn':'')+'">NR '+Math.round(nr*100)+'%</span>'+
  ' · COLL '+Math.round((H.collective||0)*100)+'% · '+(Fm.n||1).toFixed(1)+' g';
 const gi=H.gi!=null?H.gi:H.gun|0,g=T.guns[gi],Gd=h.guns&&h.guns[gi],Sg=h.sight||{};
 const rg=Sg.range&&Sg.range.r?Math.round(Sg.range.r)+' m':'----';
 const trk=H.A?'TRACK '+(H.A.label||''):Sg.track&&Sg.track.kind==='point'?'POINT':'NO TRACK';
 const L=h.log&&h.log[0],w=L&&sim.time-L.t<6?'“'+L.text+'”':'';
 pArm.textContent=(g?String(g.key).toUpperCase()+' '+(Gd?Gd.ammo:'?'):'')+' · RNG '+rg+' · '+trk+' · '+(H.wide?'WIDE':'NARROW')+(w?' · '+w:'');
}

/* ---- the symbols over the picture ---------------------------------------------------------------------------------- */
/* Over the main view, through its own camera (POV.cam, the free camera in the seat): the horizon with its ladder, the
   nose and the path, the heading, the sight's line, its track, the fire control's cue and where the rounds would land. */
let HUDC     =null,HUDat=0;
function hudCol(){const t=performance.now();if(!HUDC||t-HUDat>2000){HUDat=t;const s=getComputedStyle(document.documentElement);HUDC=(s.getPropertyValue('--sv-hud')||'#9cf0a6').trim();}return HUDC;}
function line(c     ,a     ,b     ,x     ,y     ){c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke();}
function drawHud(c     ,W     ,Ht     ){
 if(!h||!h.hands||!POV.on||!POV.cam||!hudShown()||!window.CinderSightView)return;
 const cam=POV.cam,P=CinderSightView.projector(POV.eye,cam.yaw,cam.pitch,cam.roll||0,cam.fovY,W,Ht),FL=window.CinderFlight,SG=SGk();
 const H=h.hands,col=hudCol();
 c.save();c.strokeStyle=col;c.fillStyle=col;c.lineWidth=1.4;c.font='600 11px ui-monospace,monospace';c.shadowColor='rgba(0,0,0,.7)';c.shadowBlur=2.5;
 /* the horizon and its ladder, every 10 degrees, round the aircraft's heading */
 const hd=h.angle;
 for(let el=-30;el<=30;el+=10){
  const a=el*DEG,span=el===0?30*DEG:5*DEG,gap=el===0?3*DEG:1.5*DEG,pt=(az     )=>P.dir([Math.cos(az)*Math.cos(a),Math.sin(az)*Math.cos(a),Math.sin(a)]);
  const L0=pt(hd-span),L1=pt(hd-gap),R0=pt(hd+gap),R1=pt(hd+span);
  if(!L0||!R1||!L1||!R0)continue;
  if(el<0)c.setLineDash([6,5]);
  line(c,L0.x,L0.y,L1.x,L1.y);line(c,R0.x,R0.y,R1.x,R1.y);c.setLineDash([]);
  if(el)c.fillText(String(Math.abs(el)),R1.x+5,R1.y+4);
 }
 /* the nose (the airframe's own line) and the path (where it is going) */
 if(FL){
  /* (the drawn pose, which the camera rides: the step's own attitude led the picture by a step) */
  const Q=window.CinderCabin?CinderCabin.pose(h):h,A=FL.axes(Q.angle,Q.pitch||0,Q.roll||0),n=P.dir(A.F);
  if(n){line(c,n.x-22,n.y,n.x-9,n.y);line(c,n.x-9,n.y,n.x-4,n.y+6);line(c,n.x-4,n.y+6,n.x,n.y);line(c,n.x,n.y,n.x+4,n.y+6);line(c,n.x+4,n.y+6,n.x+9,n.y);line(c,n.x+9,n.y,n.x+22,n.y);}
  const Fm=h.fm||{},V=Math.hypot(Fm.vx||0,Fm.vy||0,Fm.vz||0);
  if(V>3){const v=P.dir([Fm.vx/V,Fm.vy/V,Fm.vz/V]);if(v){c.beginPath();c.arc(v.x,v.y,5,0,7);c.stroke();line(c,v.x-13,v.y,v.x-5,v.y);line(c,v.x+5,v.y,v.x+13,v.y);line(c,v.x,v.y-5,v.x,v.y-10);}}
 }
 /* the sight: its line, its track, the cue and the impact point */
 if(SG){
  const Sg=h.sight||{},d=CinderSightView.lineOf?CinderSightView.lineOf(h).d:SG.fromAngles(SG.ballOf(sim,h).A,Sg.az||0,Sg.el||0),s=P.dir(d);
  if(s){c.beginPath();c.moveTo(s.x,s.y-9);c.lineTo(s.x+9,s.y);c.lineTo(s.x,s.y+9);c.lineTo(s.x-9,s.y);c.closePath();c.stroke();line(c,s.x-14,s.y,s.x-9,s.y);line(c,s.x+9,s.y,s.x+14,s.y);}
  const T=Sg.track;
  if(T&&Number.isFinite(T.x)){const q=P.p(T.x,T.y,T.z);if(q){if(T.lost)c.setLineDash([3,3]);c.strokeRect(q.x-11,q.y-11,22,22);c.setLineDash([]);}}
  const sol=H.sol;
  if(sol&&sol.from&&sol.line){const r=sol.range||1000,f=sol.from,q=P.p(f[0]+sol.line[0]*r,f[1]+sol.line[1]*r,f[2]+sol.line[2]*r);
   if(q){c.beginPath();c.moveTo(q.x,q.y-7);c.lineTo(q.x+7,q.y);c.lineTo(q.x,q.y+7);c.lineTo(q.x-7,q.y);c.closePath();c.fill();}}
  const I=H.ccip;
  if(I){const q=P.p(I[0],I[1],I[2]);if(q){c.beginPath();c.arc(q.x,q.y,8,0,7);c.stroke();c.fillRect(q.x-1,q.y-1,2,2);}}
 }
 /* the heading along the top */
 const b=bearing(hd);
 c.save();c.beginPath();c.rect(W/2-120,6,240,30);c.clip();
 for(let dg=Math.floor((b-30)/5)*5;dg<=b+30;dg+=5){const x=W/2+(dg-b)*4,big=dg%10===0;line(c,x,8,x,big?16:12);
  if(big)c.fillText(String(Math.round((((dg%360)+360)%360)/10)).padStart(2,'0'),x-7,29);}
 c.restore();line(c,W/2,17,W/2,23);
 /* the collective and the power, two bars at the left */
 const Fm=h.fm||{},pw=Fm.Pav?clamp(Fm.P/Fm.Pav,0,1.2):0,x0=18,y0=Ht*.62,hh=Ht*.22;
 c.strokeRect(x0,y0-hh,8,hh);c.fillRect(x0,y0-hh*clamp(H.collective||0,0,1),8,hh*clamp(H.collective||0,0,1));
 /* the mark where the collective holds the weight at this attitude, in this air, at this speed (the blades' pitch whose
    thrust, times the rotor's up-share, is the weight, with no climb or sink: flight.ts collectiveFor), as a pilot knows his
    hover torque; above it the aircraft settles to a climb, below it to a sink */
 if(window.CinderFlight&&CinderFlight.collectiveFor){const Q=window.CinderCabin?CinderCabin.pose(h):h,U=CinderFlight.axes(Q.angle,Q.pitch||0,Q.roll||0).U,S=CinderFlight.ROTOR[h.kind];
  if(S){const lv=clamp(CinderFlight.collectiveFor(sim,h,S.mass*9.81/Math.max(.3,U[2]),{axis:false}),0,1);line(c,x0-5,y0-hh*lv,x0+13,y0-hh*lv);}}
 c.strokeRect(x0+16,y0-hh,8,hh);c.fillRect(x0+16,y0-hh*Math.min(1,pw),8,hh*Math.min(1,pw));
 c.font='600 9px ui-monospace,monospace';c.fillText('COL',x0-2,y0+12);c.fillText('PWR',x0+13,y0+12);
 c.restore();
}
/* over the frame's picture: the battle's own head-up hook (gl-world.js POV.hud), kept on top of the others (other files wrap
   it after this one does, and this wraps again over them: drawn once a frame, whichever wrapper runs first) */
function ensureHud(){
 const base=POV.hud;if(base&&base.cockpit)return;
 const f     =function(           c     ,W     ,Ht     ){if(base)base.call(this,c,W,Ht);if(h&&hudFrame!==frameNo)try{hudFrame=frameNo;drawHud(c,W,Ht);}catch(e){console.warn('Cinderline: the cockpit\'s symbols',e);}};
 f.cockpit=true;POV.hud=f;
}
setInterval(ensureHud,500);ensureHud();

window.CinderCockpit={take,give,aircraft:()=>h,active:()=>!!h,stick,look,keys,SEAT,
 /* for a test or a film: the stick held where it is put (null lets the keys have it back), the collective set; and one
    frame of the hands at a time (a hidden page's frames do not come) */
 set(o     ){if(!h||!h.hands||!o)return false;for(const k of ['pitch','roll','pedal'])if(k in o)hold[k]=o[k]==null?null:clamp(+o[k],-1,1);if(o.collective!=null)h.hands.collective=clamp(+o.collective,0,1);return true;},
 pump:(t     )=>pump(t==null?performance.now():t)};
})();
