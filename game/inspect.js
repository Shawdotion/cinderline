/* GENERATED from src/inspect.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Hunters 4.2 — after the fight: the field, inspected.

   When an operation ends the panel comes up over a battlefield that has stopped. INSPECT THE FIELD puts the
   panel away and leaves you on that ground with everything as it ended — the dead where they fell, the
   wounded where they were left or laid, the wrecks, the craters, the burnt ground — and lets you read it:

     A MAN           click him: who he was, when he was hit and by whom, from how far and with what (the field
                     record, field-record.js), where each wound was and what it did, whether anybody got to
                     him and what they did, how he went down (bodies.js), and when he died — if he did. His
                     own record is a click further.
     A WRECK         click it: its hits, plate by plate, and what each did.
     THE ROUNDS      where each side fired from — the brass lies in drifts where they lay — and where the
                     rounds struck: pocks in the walls, the ground torn up. The biggest drifts are counted.
     WALK IT         through the eyes of one of the men who is still on his feet: W A S D to walk, drag (or
                     F, and the mouse) to look, SHIFT to go faster. Nothing can be fired: it is over.
     TIME            stopped, as it was; or going on, at the pace of a walk round the field or ten times it.
                     As it goes on, the birds that the fight put up come back when it has been quiet long
                     enough — and the crows and the ravens to the dead.

   BACK TO THE RESULT puts the panel back. Nothing here changes the outcome or anybody's record. */
(function(){
'use strict';
if(typeof document==='undefined')return;
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
const mmss=(t     )=>{t=Math.max(0,Math.floor(t||0));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');};

const css=document.createElement('style');
css.textContent=`
body.inspecting #result{display:none!important}
#inspectBar{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:1500;display:none;gap:7px;align-items:center;flex-wrap:wrap;justify-content:center;
 padding:8px 10px;border-radius:6px;background:#222d31f2;border:1px solid #4d5d62;color:#e3e9ea;font:600 11px var(--ui-font,system-ui);box-shadow:0 6px 20px #0006;max-width:94vw}
#inspectBar.on{display:flex}
#inspectBar button{font:600 10px/1 var(--ui-font,system-ui);letter-spacing:.06em;padding:6px 9px;border-radius:4px;border:1px solid #6b7f86;background:#3a4a50;color:#fff;cursor:pointer}
#inspectBar button.on{background:#3c7fa0;border-color:#5b9cbd}
#inspectBar .t{margin-right:4px;max-width:420px}
#inspectCard{position:fixed;right:16px;top:70px;z-index:1550;width:min(380px,calc(100vw - 32px));max-height:72vh;overflow:auto;display:none;
 background:#f7f9f6;border:1px solid #c3cfc8;border-radius:8px;padding:12px 14px;color:#2f3f45;font:12px/1.5 var(--ui-font,system-ui);box-shadow:0 12px 32px #1d2a2440}
#inspectCard.on{display:block}
#inspectCard h3{margin:0 0 2px;font:600 15px/1.25 var(--ui-font,system-ui)}
#inspectCard .sub{color:#6d818a;font-size:11px;margin-bottom:6px}
#inspectCard .w{border-top:1px dotted #c9d3cc;padding:5px 0}
#inspectCard .k{color:#6d818a}
#inspectCard .x{position:absolute;right:10px;top:8px;border:0;background:none;font-size:16px;cursor:pointer;color:#6d818a}
#inspectCard a{color:#3c7fa0;cursor:pointer;text-decoration:underline}
`;
document.head.append(css);
const bar=el('div');bar.id='inspectBar';document.body.append(bar);
const card=el('div');card.id='inspectCard';document.body.append(card);

const I={on:false,rate:0,rounds:false,walker:null,lastNow:0,think:0,crowsSent:false};
window.CinderInspect=I;

/* ---- the button on the result ------------------------------------------------------------------------- */
setInterval(()=>{
 const s=window.sim;
 if(!s||!s.result||I.on)return;
 const brief=document.querySelector('#result .brief');
 if(brief&&!document.querySelector('#inspectBtn')){
  const b=el('button',null,'INSPECT THE FIELD');b.id='inspectBtn';
  b.title='Put this away and walk the ground as the fight left it';
  b.style.marginLeft='6px';
  b.onclick=start;brief.append(b);
 }
},600);

function start(){
 const s=window.sim;if(!s)return;
 I.on=true;I.rate=0;I.rounds=false;I.lastNow=performance.now();
 s.inspecting=true;
 document.body.classList.add('inspecting');
 sendCrows(s);
 renderBar();bar.classList.add('on');
}
function stop(){
 const s=window.sim;
 I.on=false;I.walker=null;
 if(s)s.inspecting=false;
 if(window.CinderPOV&&CinderPOV.active())CinderPOV.exit();
 document.body.classList.remove('inspecting');
 bar.classList.remove('on');card.classList.remove('on');
}
function renderBar(){
 const s=window.sim;bar.innerHTML='';
 const dead=s.units.filter((u     )=>u.dead&&!u.zombie&&!u.unmanned).length,hurt=s.units.filter((u     )=>!u.dead&&u.incapacitated&&!u.zombie).length;
 const wrecks=(s.vehicles||[]).filter((v     )=>v.hp<=0||v.destroyed||v.knockedOut).length;
 bar.append(el('span','t','The field after the fight: '+dead+' dead, '+hurt+' wounded'+(wrecks?', '+wrecks+' wrecks':'')+'. Click a man or a wreck.'));
 const btn=(label     ,on     ,fn     ,title      )=>{const b=el('button',on?'on':null,label);if(title)b.title=title;b.onclick=fn;bar.append(b);return b;};
 btn('ROUNDS',I.rounds,()=>{I.rounds=!I.rounds;renderBar();},'Where each side fired from, and where the rounds struck');
 btn(I.walker?'STOP WALKING':'WALK IT',!!I.walker,toggleWalk,'Through the eyes of a man still on his feet: W A S D, drag to look, SHIFT faster');
 btn(I.rate===0?'TIME STOPPED':I.rate===1?'TIME ×1':'TIME ×10',I.rate>0,()=>{I.rate=I.rate===0?1:I.rate===1?10:0;renderBar();},'Let time go on: the birds come back when it has been quiet long enough');
 btn('BACK TO THE RESULT',false,stop);
}

/* ---- the clock: presentation only — the fight is over and nothing in it steps ----------------------------- */
function tick(){
 const now=performance.now(),dt=Math.min(.1,(now-I.lastNow)/1000);I.lastNow=now;
 const s=window.sim;
 if(!I.on||!s)return;
 if(!s.result){stop();return;}
 walk(s,dt);
 if(I.rate>0){
  const d=dt*I.rate;
  s.time+=d;
  I.think-=d;const think=I.think<=0;if(think)I.think=.25;
  if(s.birds&&s.stepFlock)for(const f of s.birds)s.stepFlock(f,d,think);
 }
}
setInterval(tick,50);

/* The crows to the dead: when they come back, the corvids come down where the bodies are. */
function sendCrows(s     ){
 if(I.crowsSent===s||!s.birds)return;I.crowsSent=s;
 const dead=s.units.filter((u     )=>u.dead&&!u.unmanned);
 if(!dead.length)return;
 const g=(x     ,y     )=>s.heightAt?s.heightAt(x,y):0;
 let k=0;
 for(const f of s.birds){
  if(!/rook|crow|raven/.test(f.kind))continue;
  const d=dead[(f.id*7+k++)%dead.length],a=(f.seed%628)/100,r=3+(f.seed%5);
  const x=clamp(d.x+Math.cos(a)*r,3,s.map.w-3),y=clamp(d.y+Math.sin(a)*r,3,s.map.h-3);
  f.home={kind:'ground',x,y,z:g(x,y),len:4,ang:a};
 }
}

/* ---- walking it --------------------------------------------------------------------------------------- */
const keys=new Set();
addEventListener('keydown',(e     )=>{if(I.walker&&!e.target .matches?.('input,select,textarea'))keys.add(e.code);},true);
addEventListener('keyup',e=>keys.delete(e.code),true);
addEventListener('blur',()=>keys.clear());
function toggleWalk(){
 const s=window.sim;
 if(I.walker){I.walker=null;if(window.CinderPOV&&CinderPOV.active())CinderPOV.exit();renderBar();return;}
 const c=typeof unproject==='function'?unproject(W/2,H*.49):{x:s.map.w/2,y:s.map.h/2};
 /* (on his feet: a hound of the Foundry has no man's eyes to walk the field with, gl-world.js povUnitEye) */
 const up=s.units.filter((u     )=>u.alive&&!u.incapacitated&&!u.zombie&&!u.mounted&&!u.editorRemoved&&!u.pw&&!(u.mech&&u.form==='hound'))
  .sort((a     ,b     )=>(a.team-b.team)||Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y));
 const u=up[0];
 if(!u){bar.querySelector('.t').textContent='Nobody is left on his feet to walk it with.';return;}
 u.pace='walk';u.posture='stand';u.aimTarget=null;u.gunTarget=null;u._lookKind='idle';u.intent='Walking the field after the fight';
 I.walker=u;
 if(window.CinderPOV)CinderPOV.enter(u);
 renderBar();
}
/* This writes into the battle on purpose — the walker's x, y, path, pace and heading, the clock and the birds — and it
   is the one page file that moves a man itself rather than through an order or the controls of a man the player has
   taken (Engine 6.0; UPDATE-ENGINE-60.md, the page and the battle). It only runs once the battle has a result and is no longer stepped (tick stops the
   inspection if the result goes), so no battle a digest covers is touched by it; a battle on its own thread would
   take these as commands. */
function walk(s     ,dt     ){
 const u     =I.walker;if(!u)return;
 const POV=window.CinderGL&&CinderGL.pov;
 if(!POV||POV.target!==u||!u.alive){I.walker=null;renderBar();return;}
 /* Where he looks: the drag turns his head and keeps it turned (or, taken with F, the mouse). */
 if(!POV.control&&POV.yawOff){u.head=u.angle=u.facing=(u.head??u.angle??0)+POV.yawOff;POV.yawOff=0;}
 const yaw=POV.control&&POV.ctrl?POV.ctrl.look.yaw:(u.head??u.angle??0);
 if(POV.control){u.angle=u.facing=u.head=yaw;}
 const f=(keys.has('KeyW')?1:0)-(keys.has('KeyS')?1:0),r=(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0);
 const fast=keys.has('ShiftLeft')||keys.has('ShiftRight');
 if(!f&&!r){u.path=[];u._speed=0;return;}
 const sp=(fast?3:1.4)*(f<0?.6:1),c=Math.cos(yaw),sn=Math.sin(yaw);
 let dx=(c*f-sn*r),dy=(sn*f+c*r);const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
 const nx=clamp(u.x+dx*sp*dt,1,s.map.w-1),ny=clamp(u.y+dy*sp*dt,1,s.map.h-1);
 if(!s.blocked||!s.blocked(nx,ny,.3)){u.x=nx;u.y=ny;}
 else if(!s.blocked(nx,u.y,.3))u.x=nx;else if(!s.blocked(u.x,ny,.3))u.y=ny;
 u.pace=fast?'run':'walk';u._speed=sp;u.path=[{x:u.x+dx*3,y:u.y+dy*3}];u._travel=Math.atan2(dy,dx);
 /* A man walking the field puts up the birds that have come back to it. */
 if(s.birds)for(const fl of s.birds){if((fl.state==='PERCHED'||fl.state==='FEEDING')&&Math.hypot(fl.at.x-u.x,fl.at.y-u.y)<(s.constructor.birdModel.kinds[fl.kind].fid*(fast?1.5:1)))s.flushBirds(fl,{x:u.x,y:u.y},{kind:'man',team:u.team,unit:u.id});}
}
/* Nothing is fired on an inspection: possess.js refuses playerFire while s.inspecting is set (it was a wrapper here,
   the one this file put into the battle's own calls; Engine 6.0 moved it to the battle). */

/* ---- reading a man or a wreck --------------------------------------------------------------------------- */
function pickAt(cx     ,cy     ){
 const s=window.sim;if(typeof project!=='function')return null;
 let best=null,bd=20;
 for(const u of s.units){
  if(u.editorRemoved||u.unmanned)continue;   // K4: one of them still on its feet has its card too (Z's P.zCard)
  const p=project(u.x,u.y,u.alive&&!u.incapacitated?1:.25);const d=Math.hypot(p.x-cx,p.y-cy);
  if(d<bd){bd=d;best={kind:'man',o:u};}
 }
 for(const v of s.vehicles||[]){
  if(v.editorRemoved||v.departed)continue;
  const p=project(v.x,v.y,1);const d=Math.hypot(p.x-cx,p.y-cy)*.6;
  if(d<bd){bd=d;best={kind:'vehicle',o:v};}
 }
 return best;
}
const SEV=(s     )=>s>=1?'critical':s>=.5?'serious':s>=.2?'moderate':'slight';
const REGION     ={brain:'the head',chest:'the chest',abdomen:'the belly',arms:'an arm',legs:'a leg'};
const CAUSE     ={projectile:'a round',blast:'a burst',fragment:'a fragment',melee:'hand to hand',fire:'fire',fall:'a fall',bite:'a bite'};
function bearing(from     ,to     ){
 const a=Math.atan2(to.y-from.y,to.x-from.x);
 return['east','south-east','south','south-west','west','north-west','north','north-east'][((Math.round(a/(Math.PI/4))%8)+8)%8];
}
function showMan(u     ){
 const s=window.sim,p=s.ensurePerson?s.ensurePerson(u):null;
 card.innerHTML='';
 const x=el('button','x','×');x.onclick=()=>card.classList.remove('on');card.append(x);
 card.append(el('h3',null,(p&&p.name)||u.weapon||'A soldier'));
 const side=u.team===0?'Blue':u.team===1?'Red':'';
 const state=u.dead?'Killed':u.alive?'On his feet':u.pw?'Taken prisoner':'Wounded, alive';
 const ROLE     ={RIFLE:'rifleman',MG:'machine gunner',AT:'anti-tank',MARKSMAN:'marksman',SNIPER:'sniper',MEDIC:'medic',ENGINEER:'engineer',SCOUT:'scout',GRENADIER:'grenadier',SUPPLY:'supply',BREACHER:'breacher'};
 card.append(el('div','sub',side+' · '+(ROLE[u.weapon]||(u.weapon||'').toLowerCase())+(u.squad?' · '+u.squad:'')+' · '+state));
 const line=(k     ,v     )=>{const d=el('div');d.append(el('span','k',k+' '),document.createTextNode(v));card.append(d);};
 /* Bodies (physique.js): his height, weight and build. */
 {const SS=window.CinderSim&&CinderSim.Simulation,t=SS&&SS.bodyLine&&s.bodyOf?SS.bodyLine(s.bodyOf(u)):'';if(t)line('Body',t);}
 if(u.downAt!=null)line('Went down','at '+mmss(u.downAt)+(u.downAtPlace?'':''));
 const note=s.collapseNote?s.collapseNote(u):null;if(note)line('How',note);
 if(u.dead&&u.diedAt!=null&&u.downAt!=null&&u.diedAt-u.downAt>20)line('Died','at '+mmss(u.diedAt)+', '+Math.round((u.diedAt-u.downAt)/60*10)/10+' minutes after he went down');
 else if(u.dead&&u.diedAt!=null)line('Died','at '+mmss(u.diedAt));
 for(const w of u.wounds||[]){
  const d=el('div','w');
  let t=(SEV(w.severity)+' wound to '+(REGION[w.region]||w.region)+', '+(CAUSE[w.cause]||w.cause||'unknown'));
  if(w.byName||w.by!=null){
   const who=w.byName||'one of '+(w.byTeam===u.team?'his own side':'theirs');
   t+=' — '+(w.byTeam===u.team?'from his own side: ':'')+who+(w.byWeapon?' ('+w.byWeapon+')':'')+(w.range!=null?', '+w.range+' m to the '+bearing(w.at||u,w.from):'');
  }
  t+=' · at '+mmss(w.time);
  if(w.vessel&&w.vessel!=='capillary')t+=' · '+w.vessel+' bleeding';
  if(w.treated)t+=' · treated'+(w.careTier?' by a '+w.careTier:'')+(w.treatedAt!=null?' at '+mmss(w.treatedAt):'');
  else if(!u.alive&&w.bleed>.004)t+=' · nobody got to it';
  d.textContent=t;card.append(d);
 }
 if(!(u.wounds||[]).length)card.append(el('div','w',u.alive?'Not a mark on him.':'No wound recorded.'));
 if(u.kills)line('He hit',u.kills+' of theirs in this fight');
 if(p&&window.CinderSoldierCard){const a=el('a',null,'His record');a.onclick=()=>CinderSoldierCard.showUnit(u);const d=el('div');d.style.marginTop='6px';d.append(a);card.append(d);}
 /* (6.3.1) INSPECT: him in the Field Inspector, the camera on him (tactical-ui.js). */
 if(window.CinderCardInspect){const d=el('div');d.style.marginTop='6px';d.append(CinderCardInspect.button(u));card.append(d);}
 showBeliefs(s,u);
 card.classList.add('on');
}
/* Stage 2, K4 — THE BELIEFS PANEL (LIVING-PLAN §2.10): what he believed when it ended, each line with where it came from
   and how old it was (talk.js S.talkBeliefLines), and the lessons he held (talk.js's card); one of them, its own card
   (Z's P.zCard). Reads only. */
function showBeliefs(s     ,u     ){
 const SS=window.CinderSim&&CinderSim.Simulation;if(!SS)return;
 const lines=[];
 if(u.zombie){const z=s.zCard?s.zCard(u.id):null;if(z)lines.push(...String(z).split('\n'));}
 else{
  /* V2 (request k-v1): the crowds before him as he counts them, first, as a man says them. */
  if(s.crowdCardLines){const c=s.crowdCardLines(u.id);if(Array.isArray(c))lines.push(...c);}
  if(SS.talkBeliefLines)lines.push(...SS.talkBeliefLines(s,u));
  if(SS.talkHeadLayer&&SS.talkHeadLayer.card)lines.push(...SS.talkHeadLayer.card(s,u.id));
 }
 /* his last close-combat event, as a sentence, for 30 s (melee-log.js; request I-m2) */
 if(SS.meleeLastLine){const m=SS.meleeLastLine(s,u.id);if(m)lines.push('Close quarters: '+m);}
 if(!lines.length)return;
 const h=el('div','k',u.zombie?'What it was':'What he believed');h.style.marginTop='8px';card.append(h);
 for(const t of lines.slice(0,14))card.append(el('div','w',t));
}
function showVehicle(v     ){
 const s=window.sim,cls=s.vehicleClass?s.vehicleClass(v):{};
 card.innerHTML='';
 const x=el('button','x','×');x.onclick=()=>card.classList.remove('on');card.append(x);
 card.append(el('h3',null,cls.name||'A vehicle'));
 card.append(el('div','sub',(v.team===0?'Blue':'Red')+' · '+(v.destroyed?'destroyed':v.knockedOut?'knocked out':v.hp<=0?'wrecked':'still running')+' · '+(v.hits||[]).length+' hits'));
 for(const h of (v.hits||[]).slice(-12).reverse()){
  const d=el('div','w');
  d.textContent=mmss(h.time)+' · '+(h.label||h.kind)+' on the '+(h.face||'hull')+(h.location?' ('+h.location+')':'')+': '+(h.outcome||'')+(h.effects&&h.effects.length?' — '+h.effects.join('; '):'');
  card.append(d);
 }
 if(!(v.hits||[]).length)card.append(el('div','w','Not hit.'));
 card.classList.add('on');
}
function wireClicks(){
 const c     =document.querySelector('#battlefield');if(!c||c._inspectWired)return;c._inspectWired=true;
 c.addEventListener('pointerdown',(e     )=>{
  if(!I.on||e.button!==0)return;
  const POV=window.CinderGL&&CinderGL.pov;if(POV&&POV.on)return;
  const r=c.getBoundingClientRect(),hit=pickAt(e.clientX-r.left,e.clientY-r.top);
  if(!hit)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(hit.kind==='man')showMan(hit.o);else showVehicle(hit.o);
 },true);
}
addEventListener('DOMContentLoaded',wireClicks);if(document.readyState!=='loading')setTimeout(wireClicks,0);

/* ---- the rounds: brass where they lay, marks where they struck -------------------------------------------- */
function drawRounds(){
 const s=window.sim,A=window.CinderGL&&CinderGL.api;
 if(!I.on||!I.rounds||!A||!s.fieldCells)return;
 const brass=A.col('#c9a64c'),steel=A.col('#6b6f68'),mark=A.col('#2b2a26cc');
 const cell=(CinderSim.Simulation.fieldRecordModel||{cell:4}).cell;
 const POV=CinderGL.pov;
 for(const team of [0,1]){
  for(const [x,y,n] of s.fieldCells('fired',team)){
   const k=Math.min(18,Math.ceil(Math.sqrt(n)*2));
   for(let i=0;i<k;i++){
    const h1=((i*73856093)^(Math.floor(x)*19349663)^(Math.floor(y)*83492791))>>>0,a=(h1%628)/100,r=((h1>>>10)%100)/100*cell*.45;
    const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r,z=A.hAt(px,py)+.012;
    A.seg(px-.02,py,z,px+.02,py,z,.012,1,team===0?brass:steel,0);
   }
   A.groundDecal(x,y,Math.min(1.6,.4+Math.sqrt(n)*.12),Math.min(1.6,.4+Math.sqrt(n)*.12),0,team===0?A.col('#c9a64c33'):A.col('#8f948a33'),1,Math.floor(x*7+y));
  }
 }
 for(const [x,y,n] of s.fieldCells('struck')){
  const k=Math.min(14,Math.ceil(Math.sqrt(n)*2));
  for(let i=0;i<k;i++){
   const h1=((i*2654435761)^(Math.floor(x)*40503)^(Math.floor(y)*2246822519))>>>0,a=(h1%628)/100,r=((h1>>>9)%100)/100*cell*.5;
   const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;
   A.disc(px,py,A.hAt(px,py)+.02+((h1>>>4)%10)/10*1.4,.05,1,mark,1,0);
  }
 }
 /* The biggest drifts of brass, counted, on the map. */
 if(POV&&POV.on||typeof ctx==='undefined'||typeof project!=='function')return;
 for(const team of [0,1]){
  const top=s.fieldCells('fired',team).sort((a     ,b     )=>b[2]-a[2]).slice(0,5);
  for(const [x,y,n] of top){if(n<25)continue;const p=project(x,y,.3);ctx.font='bold 10px Arial';ctx.textAlign='center';ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillText(n+' rounds',p.x+1,p.y-9);ctx.fillStyle=team===0?'#cfe4f0':'#f0d2c6';ctx.fillText(n+' rounds',p.x,p.y-10);}
 }
}
function installRounds(){
 if(typeof appendTacticalEntries!=='function'||appendTacticalEntries.inspect)return;
 const previous=appendTacticalEntries;
 appendTacticalEntries=function(entries     ){previous(entries);if(I.on&&I.rounds)entries.push({depth:1e9,draw:drawRounds});};
 appendTacticalEntries.inspect=true;
}
addEventListener('DOMContentLoaded',installRounds);if(document.readyState!=='loading')setTimeout(installRounds,0);
})();
/* Stage 2, K1: the *head* overlay and the lessons' lines on the card (talk.js's S.talkHeadLayer), through draw-layers.js. */
(function(){const S=window.CinderSim&&CinderSim.Simulation;if(S&&S.drawLayers&&S.talkHeadLayer)S.drawLayers.register('head',S.talkHeadLayer);})();
/* Stage 2, K2: the walkers (Tier 1) where their walks have them (town-lod.js's S.tier1Layer). */
(function(){const S=window.CinderSim&&CinderSim.Simulation;if(S&&S.drawLayers&&S.tier1Layer)S.drawLayers.register('walkers',S.tier1Layer);})();
