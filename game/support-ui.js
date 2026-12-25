/* GENERATED from src/support-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Calling for fire, and watching it arrive.

   The setup control decides whether the operation has any supporting arms at all, because an
   operation with a mortar section is a different game from one without and that should be a
   decision rather than a default.

   In the field the panel is a call-for-fire pad: pick the asset, click the ground, and the
   nearest station that can both see the target and reach the net takes the mission. The
   refusals are the interesting part — no observer, danger close, nothing left in the
   allocation — so they are printed rather than swallowed. */
(function(){
'use strict';

/* ---- setup ------------------------------------------------------------------------------ */
const seedLabel     =document.querySelector('#battleSeed') .closest('label');
seedLabel.insertAdjacentHTML('beforebegin',
 `<label class="setup-label">SUPPORTING ARMS<select id="fireSupport">
   <option value="none" selected>None · infantry and armour only</option>
   <option value="mortars">Mortar section · 81 mm, fast and short-ranged</option>
   <option value="guns">Gun battery · 122 mm, slow and heavy</option>
   <option value="air">Air support · one pass, no adjustment</option>
   <option value="combined">Mortars and guns</option>
   <option value="full">Everything, both sides</option>
  </select></label>
  <p id="supportNote">Both sides get the same allocation. Missions are observed, adjusted and finite;
  the first round lands about a minute after somebody asks for it.</p>
  <label class="setup-label">AIRBORNE RADAR<select id="aewStation">
   <option value="none" selected>None</option>
   <option value="ours">Ours on station · 150 km behind our lines</option>
   <option value="both">Both sides on station</option>
  </select></label>
  <p id="aewNote">A radar aircraft flies its orbit far behind the line: what it sees is on its scope (F9).</p>`);
const supportNotes     ={
 none:'No indirect fire and no aircraft. Every casualty is caused by something on the map.',
 mortars:'Six missions a side. Seventeen to twenty-five seconds of flight, and a 75 m danger-close distance.',
 guns:'Four missions a side. Half a minute in the air, and it will flatten what it lands on.',
 air:'Two passes a side. One run along an axis, no adjustment, and a long wait for the next one.',
 combined:'Mortars for speed, guns for weight. Both observed and both finite.',
 full:'Mortars, guns and aircraft, both sides. Expect to be shelled.'
};
(document.querySelector('#fireSupport')       ) .onchange=(e     )=>{
 document.querySelector('#supportNote') .textContent=supportNotes[e.target.value];
};

/* ---- the pad ---------------------------------------------------------------------------- */
const button=document.createElement('button');
button.id='supportButton';button.textContent='FIRE SUPPORT';
button.title='Call for indirect fire or an air pass (J)';
document.querySelector('.top-right') .append(button);

const panel=document.createElement('aside');
panel.id='supportPanel';panel.className='hidden tactical-panel';
panel.innerHTML=`<b>CALL FOR FIRE</b>
<div id="supportAvailable"></div>
<label>Asset<select id="supportAsset"></select></label>
<button id="supportAim" type="button">SELECT TARGET</button>
<p id="supportMessage">Pick an asset, then click the ground. The nearest station that can see the
target and reach the net will take the mission.</p>
<div id="supportMissions"></div>
<small>Fire is observed: the first round is a ranging round, the observer corrects from where it
actually fell, and a mission he cannot see stays wide. Danger close is refused unless your own
people are already pinned. Allocations do not come back.</small>`;
document.body.append(panel);

const css=document.createElement('style');
css.textContent=`
#supportPanel{right:14px;top:160px;width:320px}
#supportPanel button{margin:4px 0}
#supportPanel #supportAim.armed{background:#e6cfc0;border-color:#b58f76}
#supportAvailable{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 8px}
#supportAvailable span{font:9px/1.5 monospace;letter-spacing:.06em;padding:2px 5px;border-radius:3px;
 background:#dde7e3;color:#3d565e}
#supportAvailable span.out{background:#e7dcd7;color:#8d7a72;text-decoration:line-through}
#supportMissions>div{border-top:1px solid #cad6d2;padding:4px 0;font:10px/1.5 monospace;color:#425a62}
#supportMissions .state{color:#7c5f3a}
.support-marker{pointer-events:none}
`;
document.head.append(css);

const assetSelect     =panel.querySelector('#supportAsset');
const aim     =panel.querySelector('#supportAim');
const message     =panel.querySelector('#supportMessage');
let arming=false,assetsKey='';

function refreshAssets(){
 const support=sim.support&&sim.support[0];
 const key=support?Object.keys(support.available).join(','):'';
 if(key!==assetsKey){
  assetsKey=key;
  assetSelect.replaceChildren();
  for(const kind in (support?support.available:{})){
   const o=document.createElement('option');
   o.value=kind;o.textContent=Simulation.supportAssets[kind].label;
   assetSelect.append(o);
  }
 }
 const box     =panel.querySelector('#supportAvailable');
 box.replaceChildren();
 if(!support||!key){
  const s=document.createElement('span');s.className='out';
  s.textContent='NO SUPPORTING ARMS IN THIS OPERATION';box.append(s);
  return;
 }
 for(const kind in support.available){
  const asset=Simulation.supportAssets[kind];
  const ready=sim.supportAvailable(0,kind);
  const s=document.createElement('span');
  s.className=ready?'':'out';
  const wait=Math.max(0,Math.ceil(support.readyAt[kind]-sim.time));
  s.textContent=asset.call+' ×'+support.available[kind]+(ready?'':wait?' '+wait+'s':' OUT');
  s.title=asset.label+' — '+asset.note;
  box.append(s);
 }
}

function refreshMissions(){
 const support=sim.support&&sim.support[0];
 const list     =panel.querySelector('#supportMissions');
 const rows=(support?support.missions:[]).filter((m     )=>m.state!=='COMPLETE'||sim.time-m.opened<25);
 list.replaceChildren();
 for(const m of rows){
  const asset=Simulation.supportAssets[m.kind];
  const row=document.createElement('div');
  row.innerHTML=asset.call+' · GRID '+sim.gridOf(m.aim)+
   ' <span class="state">'+m.state+(m.blind?' / UNOBSERVED':'')+
   (m.dangerClose?' / DANGER CLOSE':'')+'</span>';
  list.append(row);
 }
}

aim.onclick=()=>{
 arming=!arming;
 aim.classList.toggle('armed',arming);
 aim.textContent=arming?'CLICK THE TARGET':'SELECT TARGET';
 message.textContent=arming?'Click the ground where you want it.':'Cancelled.';
};

/* The battlefield canvas owns pointer events for orders, so this listens in the capture phase
   and stops the event when a mission is actually being placed. */
canvas.addEventListener('pointerdown',(e     )=>{
 if(!arming||e.button!==0)return;
 e.preventDefault();e.stopImmediatePropagation();
 const p=clickPlace(e.clientX,e.clientY);if(!p){message.textContent='That is the sky: choose a place on the ground.';return;}
 arming=false;aim.classList.remove('armed');aim.textContent='SELECT TARGET';
 const kind=assetSelect.value;
 if(!kind){message.textContent='This operation has no supporting arms.';return;}
 const error=sim.callForFire(0,kind,p,null,{player:true});
 message.textContent=error||(Simulation.supportAssets[kind].call+' has the mission at grid '+
  sim.gridOf(p)+'. Stand by.');
},true);

button.onclick=()=>{panel.classList.toggle('hidden');panel.classList.remove('ui-dismissed');refreshAssets();};
addEventListener('keydown',(e     )=>{
 if(e.target&&e.target.matches&&e.target.matches('input,select,textarea'))return;
 if(e.code==='KeyJ'&&!e.repeat){e.preventDefault();button.click();}
});
setInterval(()=>{
 if(panel.classList.contains('hidden')||panel.classList.contains('ui-dismissed'))return;
 refreshAssets();refreshMissions();
},400);

/* ---- rendering --------------------------------------------------------------------------

   Three things to draw: where friendly missions are aimed, the shells still in the air, and
   the aircraft. Rounds in flight are drawn as a descending marker with a shadow on the ground,
   because the interesting information is where it is going to land and how long is left. */
const previousAppend=typeof appendTacticalEntries==='function'?appendTacticalEntries:null;
if(previousAppend)appendTacticalEntries=function(entries     ){
 previousAppend(entries);
 /* The player can put these away (display.js). */
 if(!(!window.CinderDisplay||window.CinderDisplay.on('support')))return;
 if(!sim.incoming)return;
 for(const shell of sim.incoming){
  if(shell.team!==0&&!sim.autoplay&&!debug&&sim.time<shell.at-1.2)continue;   // no warning of theirs
  entries.push({depth:project(shell.x,shell.y).y,draw:()=>drawIncoming(shell)});
 }
 for(const plane of sim.aircraft||[])
  entries.push({depth:project(plane.x,plane.y).y+9999,draw:()=>drawAircraft(plane)});
 for(const s of sim.support||[])for(const m of s.missions){
  if(m.team!==0&&!sim.autoplay&&!debug)continue;
  if(m.state==='COMPLETE')continue;
  entries.push({depth:project(m.aim.x,m.aim.y).y,draw:()=>{
   ring(m.aim.x,m.aim.y,Simulation.supportAssets[m.kind].effectSpread,
    m.team?'#c98a6f88':'#e0c58a99');
   label(m.aim.x,m.aim.y-1.4,Simulation.supportAssets[m.kind].call+' · '+m.state,
    m.team?'#c98a6f':'#e0c58a',8);
  }});
 }
};

/* (7.264) The marker lies along the round's own path, not straight up from where it lands. The
   dashed line is the last of its descent (ordnance.js: its angle and the bearing back to the guns
   that fired it, which shells.js takes from the round's own flight), drawn from the ground up the
   line it is coming down, at most CAP metres of it; the dot is the round itself, where the battle
   has it (shellPosition), held at the top of the line while it is still higher than that. So a
   gun shell at thirty degrees leans in from its battery's side, a mortar bomb comes down nearly
   straight, and the dot comes in at the round's own speed in the last fraction of a second, which
   is all the sight of it anybody gets. The ring and the count still say where and when. */
const CAP=80;
/* (7.264) a point given at its height over the datum, as the battle gives a round's, put where the page draws it: the
   page's project() takes a height over the ground under the point (battlefield-ui.js), so the ground's own is taken off */
const gz=(x        ,y        )=>sim.heightAt?.(x,y)||0;
const projAbs=(x        ,y        ,z        )=>project(x,y,z-gz(x,y));
function drawIncoming(shell     ){
 const left=Math.max(0,shell.at-sim.time);
 const g=sim.heightAt?.(shell.x,shell.y)||0,D=shell.descent;
 let ux=0,uy=0,uz=1,speed=32;
 const along=!(Simulation.descentMarkModel&&Simulation.descentMarkModel.on===false);
 if(!along){const height=Math.min(60,left*32),gr=project(shell.x,shell.y,0),ai=project(shell.x,shell.y,height);   /* switched off: straight up, as before 7.264 */
  ctx.strokeStyle='#e8d7a880';ctx.setLineDash([3,4]);ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(ai.x,ai.y);ctx.lineTo(gr.x,gr.y);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle='#f0dca6';ctx.beginPath();ctx.arc(ai.x,ai.y,3,0,7);ctx.fill();ring(shell.x,shell.y,1.2+left*.2,'#e8c98aaa');if(left<3)label(shell.x,shell.y+1.8,left.toFixed(1)+'s','#e8c98a',8);return;}
 if(D){const ca=Math.cos(D.angle);ux=Math.cos(D.bearing)*ca;uy=Math.sin(D.bearing)*ca;uz=Math.sin(D.angle);speed=D.speed;}
 const now=left*speed,shown=Math.min(now,CAP),top=Math.min(CAP,Math.max(shown,CAP*.5));
 const ground=project(shell.x,shell.y,0),far=projAbs(shell.x+ux*top,shell.y+uy*top,g+uz*top);
 /* the dot: on the line's top while the round is higher, then the round itself, on its arc (ordnance.js shellPosition) */
 const at=now<=CAP&&sim.shellPosition?sim.shellPosition(shell,null,true):null;
 const air=at?projAbs(at.x,at.y,at.z):projAbs(shell.x+ux*shown,shell.y+uy*shown,g+uz*shown);
 ctx.strokeStyle='#e8d7a880';ctx.setLineDash([3,4]);ctx.lineWidth=1;
 ctx.beginPath();ctx.moveTo(far.x,far.y);ctx.lineTo(ground.x,ground.y);ctx.stroke();
 ctx.setLineDash([]);
 ctx.fillStyle=now>CAP?'#f0dca680':'#f0dca6';ctx.beginPath();ctx.arc(air.x,air.y,now>CAP?2.4:3,0,7);ctx.fill();
 ring(shell.x,shell.y,1.2+left*.2,'#e8c98aaa');
 if(left<3)label(shell.x,shell.y+1.8,left.toFixed(1)+'s','#e8c98a',8);
}

function drawAircraft(plane     ){
 /* In the 3D view it is the air viewer's model (battle-air.js); the flat arrow over it was a second one. */
 if(typeof window!=='undefined'&&window.CinderGL&&window.CinderGL.active&&window.CinderBattleAir)return;
 const p=project(plane.x,plane.y,plane.z||120);
 const a=plane.angle,k=Math.max(6,scale()*1.4);
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(Math.sin(a),Math.cos(a)*.51));
 ctx.fillStyle=plane.team?'#b98a6d':'#8fa6b4';
 ctx.beginPath();ctx.moveTo(k,0);ctx.lineTo(-k*.55,k*.28);ctx.lineTo(-k*.3,0);
 ctx.lineTo(-k*.55,-k*.28);ctx.closePath();ctx.fill();
 ctx.fillRect(-k*.15,-k*.72,k*.22,k*1.44);
 ctx.restore();
 const shadow=project(plane.x,plane.y,0);
 ctx.fillStyle='#00000033';ctx.beginPath();ctx.ellipse(shadow.x,shadow.y,k*.5,k*.26,0,0,7);ctx.fill();
}

if(window.CinderPanels)window.CinderPanels.register({id:'support',el:panel,label:'Fire support'});
})();
