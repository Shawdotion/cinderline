/* GENERATED from src/tactical-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Command information is drawn from delivered reports, never hidden enemy positions. */
(function(){
const esc=(s     )=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])       );
const form     =document.querySelector('#battleSeed') .closest('label');
form.insertAdjacentHTML('beforebegin','<label class="setup-label">AI BEHAVIOR<select id="aiProfile"><option value="tactical">Tactical · command, reports & coordinated bounds</option><option value="classic">Classic · original combat behavior</option><option value="trial">Tactical, with the cover trial · both sides (Field Kit 3.1 experiment)</option></select></label><p>Tactical adds delayed reports, local initiative and coordinated movement. Classic keeps the original squad planner and pace. Both use the same weapons, injuries and reinforcement transports.</p><label class="setup-label">FIRE PLAN<select id="firePlan"><option value="quick">Quick · aim by the size of the mark</option><option value="classic">Classic (old) · to compare</option></select></label><p id="firePlanNote">Quick: a man aims as long as his mark asks (a chest at four metres is quick, at four hundred slow), swings onto it as he turns, and fires his pairs and bursts as he chose them. Classic is the old plan, one aim time at any range, kept to compare; it lasts until the page is closed.</p>');{const el     =document.querySelector('#firePlan'),S=CinderSim.Simulation;try{localStorage.removeItem('cinderline.firePlan');}catch(e){}S.firePlanDefault=el.value;el.addEventListener('change',()=>{S.firePlanDefault=el.value;});}
document.querySelector('#fixtureChoice') .insertAdjacentHTML('beforeend','<option value="radio">Radio relay · 32 supply / 24s</option>');
const pace=document.createElement('label');pace.innerHTML='Movement pace<select id="paceChoice"><option value="auto">Adaptive to situation</option><option value="slow">Cautious walk</option><option value="walk">Walk</option><option value="run">Run</option><option value="sprint">Sprint · no firing, high fatigue</option></select>';document.querySelector('#fieldTools') .append(pace);
pace.querySelector('select') .onchange=(e     )=>sim.setPace(selected,e.target .value);
const btn=document.createElement('button');btn.id='commandViewButton';btn.textContent='OFFICER VIEW';document.querySelector('.top-right') .append(btn);
const panel     =document.createElement('aside');panel.id='commandView';panel.className='hidden tactical-panel';panel.innerHTML='<b>OFFICER / BATTLE PLAN</b><label>Squad<select id="commandSquad"></select></label><label>Fire plan, this battle<select id="battleFirePlan"><option value="quick">Quick</option><option value="classic">Classic (old)</option></select></label><label><input id="commandOverlay" type="checkbox" checked> Show orders, reports & radio links</label><div id="commandDetails"></div>';document.body.append(panel);{const fp     =panel.querySelector('#battleFirePlan');fp.onchange=()=>{if(typeof sim!=='undefined'&&sim)sim._firePace=fp.value==='quick';};panel._syncFire=()=>{if(typeof sim!=='undefined'&&sim&&sim.firePaceOn)fp.value=sim.firePaceOn()?'quick':'classic';};}
btn.onclick=()=>{panel.classList.toggle('hidden');panel.classList.remove('ui-dismissed');updateCommandView();};
const inspectButton=document.createElement('button');inspectButton.textContent='INSPECT';inspectButton.title='Click an actor, corpse or vehicle. Alt-click a structure.';document.querySelector('.view-tools') .append(inspectButton);
let inspectArmed=false,inspected     =null,impactIndex=-1;
/* Whom the Field Inspector is on, for the rows other files add to it (bring-in-ui.js). */
window.CinderFieldInspector={get unit(){return inspected;}};
inspectButton.onclick=()=>{inspectArmed=!inspectArmed;inspectButton.textContent=inspectArmed?'CLICK OBJECT':'INSPECT';};
const inspector=document.createElement('aside');inspector.id='fieldInspector';inspector.className='hidden tactical-panel';inspector.innerHTML='<b>FIELD INSPECTOR</b><div id="inspectionSummary"></div><label>Recorded impact<select id="impactChoice"></select></label><div id="impactDiagram"></div><div id="impactDetails"></div><button id="switchCarriedWeapon">SWITCH CARRIED WEAPON</button><small>Click a soldier, corpse, tank or truck. Alt-click a structure. Diagrams show recorded projectile impacts; blast and other wounds are listed by region.</small>';document.body.append(inspector);
(document.querySelector('#impactChoice')       ) .onchange=(e     )=>{impactIndex=Number(e.target.value);updateInspector();};
/* (The logbook 7.95) a hit picked on a vehicle's card, from its list or its plan */
inspector.addEventListener('pointerdown',(e     )=>{const t=inspector.classList.contains('lb-mode')&&e.target .closest&&e.target .closest('[data-hit]');if(!t)return;impactIndex=Number(t.dataset.hit);updateInspector();});
{const st=document.createElement('style');st.textContent='#fieldInspector.lb-mode>label,#fieldInspector.lb-mode #impactDiagram,#fieldInspector.lb-mode #impactDetails{display:none}';document.head.append(st);}
/* The man's other panels, from his name. The summary is redrawn every few hundred milliseconds, so the
   buttons are found by delegation rather than wired one by one. */
document.querySelector('#inspectionSummary') .addEventListener('click',(e     )=>{
 const b=e.target .closest('[data-open]');if(!b||!inspected)return;
 const o=inspected;
 if(b.dataset.open==='card'&&window.CinderSoldierCard)CinderSoldierCard.showUnit(o);
 else if(b.dataset.open==='unit')openUnitInfo(o);
 else if(b.dataset.open==='file'){const id=sim.ensurePerson?.(o)?.campaignId;if(id&&window.CinderPersonnelUI)CinderPersonnelUI.open({key:'r:'+id});}
});
/* The person-and-equipment descriptor, opened on this man and set down beside the inspector rather than
   on top of it (unless the player has put it somewhere himself). */
/* The Command line. The battle's command net ranks every group's senior man by the army's ladder (ai-net.js); a police
   officer keeps his department's rank, and his part in the net is told in the department's words. */
const POLICE_ROLE     ={'Company commander':'Incident commander','Platoon leader':'Patrol sergeant','Squad leader':'Unit lead','Fireteam leader':'Senior officer','Rifleman':'Patrol officer'};
function commandLine(o     ){
 if(o.police){const R=((Simulation.armies||{}).police?.ranks||{})[o.police.rank];return (R?.title||o.police.title||'Officer')+' · '+(POLICE_ROLE[o.commandRole]||o.commandRole||'Patrol officer');}
 return (o.rank||'PVT')+' · '+(o.commandRole||o.role);
}
/* The Carried line: the gun he is not holding, as it is: the primary while the sidearm is out, else his sidearm, else
   nothing (a police officer has the one pistol until he takes the long gun from his car). */
function carriedLine(o     ){
 const w=o.activeSlot==='secondary'?o.primaryWeapon:o.sidearm;
 if(!w)return 'Nothing else';
 return (Simulation.weaponProfiles[w.weaponId]?.name||w.weapon||'Weapon')+' · '+(w.rounds??0)+' loaded';
}
/* 6.3.2 — the Body line: his height, weight and build (physique.js S.bodySizeModel), as the record card and the person
   card give them; nothing with the switch off (the standard man has no line). */
function bodyRow(o     ){
 const t=Simulation.bodyLine&&sim.bodyOf?Simulation.bodyLine(sim.bodyOf(o)):'';
 return t?'<dt>Body</dt><dd>'+esc(t)+'</dd>':'';
}
/* 6.3.1 — INSPECT FROM ANY CARD. Every card that shows a person has an INSPECT button (the record card, soldier-card.js;
   the person/equipment card, unit-info.js; the dispatch panel's officers and units, precinct-ui.js; the after-the-fight
   card and its beliefs, inspect.js; a personnel file, personnel-ui.js): it finds him on this field (sim.personOnMap: the
   man, the car he is riding in, a roster man who is here, a person of the town who is on the map), selects him, brings
   the camera to him and opens the Field Inspector on him. Somebody who is not on the map (a person of the town at home,
   a man in the depot) has the button greyed with the reason on it, and the reason in its tooltip. */
function inspectFocus(o     ){
 if(!o)return false;
 inspected=o;impactIndex=-1;inspector.classList.remove('hidden','ui-dismissed');inspectArmed=false;inspectButton.textContent='INSPECT';
 if(ours(o.team)&&(o.alive||o.vehicle&&o.hp>0)&&!o.transport&&!o.zombie)select([o.id]);
 if(typeof project==='function'){const p=project(o.x,o.y);pan.x+=W/2-p.x;pan.y+=H*.49-p.y;}
 updateInspector();
 return true;
}
const INSPECT_SHORT=(r     )=>/depot|formation/.test(r.why)?'not on this field':/town/.test(r.why)?'not on the map':/Lifted|Withdrawn|No longer/.test(r.why)?'gone from the field':/seen/.test(r.why)?'not seen':'not here';
window.CinderCardInspect={
 /* Where he is: {unit} or {why}. A man of theirs nobody on our side can see is not shown. */
 find(ref     ){
  if(!sim||!sim.personOnMap)return{why:'No battle.'};
  const r=sim.personOnMap(ref);
  if(r.unit&&!available(r.unit))return{why:'Not seen by anyone on your side.'};
  return r;
 },
 go(ref     ){const r=this.find(ref);return r.unit?inspectFocus(r.unit):false;},
 /* A button for a card built with elements. */
 button(ref     ,cls     ){
  const b=document.createElement('button');b.type='button';b.className='cin-inspect'+(cls?' '+cls:'');
  const r=this.find(ref);
  if(r.unit){b.textContent='INSPECT';b.title=r.note||'Select him, bring the camera to him and open the Field Inspector';b.onclick=e=>{e.stopPropagation();e.preventDefault();this.go(ref);};}
  else{b.textContent='INSPECT · '+INSPECT_SHORT(r);b.disabled=true;b.title=r.why;}
  return b;
 },
 /* The same, as markup, for a card drawn as a string: data-inspect is the unit's id (found again on the click). */
 /* A greyed button with a reason of the caller's own (a unit that is not on the map). */
 none(why     ,short     ){return'<button type="button" class="cin-inspect" disabled title="'+esc(why)+'">INSPECT · '+esc(short||'not on the map')+'</button>';},
 html(ref     ,cls     ){
  const r=this.find(ref);
  if(r.unit)return'<button type="button" class="cin-inspect'+(cls?' '+esc(cls):'')+'" data-inspect="'+esc(String(r.unit.id))+'" title="'+esc(r.note||'Select him, bring the camera to him and open the Field Inspector')+'">INSPECT</button>';
  return'<button type="button" class="cin-inspect'+(cls?' '+esc(cls):'')+'" disabled title="'+esc(r.why)+'">INSPECT · '+esc(INSPECT_SHORT(r))+'</button>';
 }
};
/* On the press, not the click: the panels these sit in are drawn again every few hundred milliseconds, and a button
   replaced between the press and the release never gets its click. A click from the keyboard (detail 0) works too. */
const inspectPress=(e     )=>{
 if(e.type==='pointerdown'&&e.button!==0||e.type==='click'&&e.detail!==0)return;
 const b=e.target&&e.target.closest&&e.target.closest('button.cin-inspect[data-inspect]');if(!b||b.disabled)return;
 e.preventDefault();e.stopPropagation();
 const id=b.dataset.inspect;CinderCardInspect.go(/^\d+$/.test(id)?Number(id):id);
};
document.addEventListener('pointerdown',inspectPress,true);document.addEventListener('click',inspectPress,true);
{const st=document.createElement('style');st.textContent='.cin-inspect{padding:2px 8px;font:600 10px/1.5 var(--ui-mono,monospace);letter-spacing:.04em;border:1px solid #2f5b6b;border-radius:3px;background:#fff;color:#2f5b6b;cursor:pointer}.cin-inspect:hover:not(:disabled){background:#2f5b6b;color:#fff}.cin-inspect:disabled{border-color:#b9c3c6;color:#8a979b;cursor:not-allowed;background:#f3f5f5}';document.head.append(st);}
function openUnitInfo(o     ){
 const panel     =document.querySelector('#unitInfoPanel'),pick     =document.querySelector('#inspectUnit');
 if(!panel||!pick)return;
 panel.classList.remove('hidden','ui-dismissed');
 if(!panel.classList.contains('ui-moved')){
  const r=inspector.getBoundingClientRect(),w=Math.min(340,innerWidth-24);
  const left=r.right+10+w<innerWidth?r.right+10:Math.max(8,r.left-w-10);
  panel.style.setProperty('left',Math.round(left)+'px','important');panel.style.setProperty('right','auto','important');
  panel.style.setProperty('top',Math.round(Math.max(60,r.top))+'px','important');panel.dataset.beside='1';
 }
 /* Its list of men is rebuilt on its own timer; choose him once he is in it. */
 const choose=()=>{if([...pick.options].some(x=>x.value===String(o.id))){pick.value=String(o.id);pick.dispatchEvent(new Event('change'));return true;}return false;};
 if(!choose()){let n=0;const t=setInterval(()=>{if(choose()||++n>8)clearInterval(t);},150);}
}
/* Set down beside the inspector, it goes back to its own place when the inspector is closed. */
setInterval(()=>{
 const panel     =document.querySelector('#unitInfoPanel');
 if(panel&&panel.dataset.beside&&(inspector.classList.contains('hidden')||inspector.classList.contains('ui-dismissed'))){
  for(const k of ['left','right','top'])panel.style.removeProperty(k);delete panel.dataset.beside;
 }
},500);
(document.querySelector('#switchCarriedWeapon')       ) .onclick=()=>{if(inspected?.alive&&!inspected.team&&!inspected.vehicle&&!inspected.transport){sim.switchWeapon(inspected,inspected.activeSlot==='secondary'?'primary':'secondary');inspected.weaponOverrideUntil=sim.time+6;}updateInspector();};
const css=document.createElement('style');css.textContent='.tactical-panel{position:absolute;right:14px;top:140px;width:310px;max-height:calc(100vh - 290px);overflow:auto;padding:14px;background:#edf3f1f5;border:1px solid #a4b9b5;border-radius:5px;z-index:31;color:#304b56;font:11px/1.55 Arial;box-shadow:0 12px 30px #112d3330}.tactical-panel b{display:block;letter-spacing:.6px}.tactical-panel select{display:block;width:100%;padding:5px;margin:5px 0 9px;background:#fff;color:#304b56}.tactical-panel p{margin:9px 0}.tactical-panel small{display:block;color:#58717c;margin-top:9px}.tactical-panel dl{display:grid;grid-template-columns:95px 1fr;gap:5px}.tactical-panel dd{margin:0}.tactical-panel svg{width:100%;height:190px;background:#20333e;border-radius:5px}.tactical-panel button{color:#36505b;background:#d4e3df;border:1px solid #9cb7b1;padding:6px;font-size:10px}#commandView{right:338px;width:300px}.fi-name{all:unset;cursor:pointer;font-weight:700;letter-spacing:.3px;border-bottom:1px dashed currentColor}.fi-name:hover{color:#1f6f8f}.fi-name i{font-style:normal;font-size:8.5px;letter-spacing:.12em;opacity:.7;margin-left:4px}.fi-links{display:flex;flex-wrap:wrap;gap:4px;margin:2px 0 8px}.tactical-panel .fi-links button{padding:4px 6px;font-size:9px;letter-spacing:.08em;cursor:pointer}.command-event{border-top:1px solid #bdcfcc;padding:5px 0}.command-stat{color:#5a736f}.tactical-panel meter{width:100%}@media(max-width:1000px){#commandView{right:12px;top:80px;width:280px}#fieldInspector{top:80px;right:12px;width:285px}}';document.head.append(css);
css.textContent+=' .view-tools{max-width:calc(100vw - 24px);width:auto}.view-tools button:last-of-type:not(.ui-close){width:auto;font-size:10px;padding:0 6px}';
const deliveryStatus=document.createElement('div');deliveryStatus.id='deliveryStatus';document.querySelector('#economyPanel') .append(deliveryStatus);
document.querySelector('#purchaseMessage') .textContent='Troops and supplies arrive by truck. Facilities need an available engineer to finish construction.';
setInterval(()=>{deliveryStatus.textContent=[...(sim.transports||[]).filter((t     )=>!t.team&&Simulation.modeCatalog[t.key]).map((t     )=>Simulation.modeCatalog[t.key].name+': '+t.state.toLowerCase().replaceAll('_',' ')+(t.roles.length?' / '+t.roles.length+' aboard':'')),...(sim.facilityProjects||[]).filter((s     )=>!s.team).map((s     )=>Simulation.modeCatalog[s.key].name+': '+s.state.toLowerCase()+' '+Math.floor(s.progress*100)+'%')].join(' · ');},500);
function available(u     ){return !u.editorRemoved&&(seesAll()||debug||ours(u.team)||(u.vitals&&!u.vehicle?visible(u):sim.units.some((v     )=>v.alive&&ours(v.team)&&dist(v,u)<45*sim.visibility&&sim.sight(v,u))));}
const previousVisible=visible;visible=function(u     ){return previousVisible(u)||(!u.alive&&!u.editorRemoved&&u.corpseKnownTeams?.includes(0));};
const previousSoldier=soldier;soldier=function(u     ){
 if(u.alive){previousSoldier(u);if(visible(u)&&u.rank&&['LT','SGT'].includes(u.rank)&&(selected.includes(u.id)||!panel.classList.contains('hidden')&&!panel.classList.contains('ui-dismissed'))){const D=drawnAt(u);label(D.x,D.y, u.rank,u.team?'#c98b68':'#72abc1',8);}return;}
 if(!visible(u)||u.editorRemoved)return;
 /* A man with a fall on record — or any man, when the GPU renderer is drawing bodies — goes
    down the chain to the renderer that draws the fall. This branch used to catch every
    casualty before it got there, so the falls bodies.js computes were never on the screen. */
 if(u.body||window.CinderGL&&window.CinderGL.active){
  previousSoldier(u);
  if(u.incapacitated&&!u.dead){const D=drawnAt(u),c=project(D.x,D.y,.6);ctx.fillStyle='#d7ae6b';ctx.font='bold 9px Arial';ctx.textAlign='center';ctx.fillText('+',c.x,c.y);}
  return;
 }
 const a=u.fallenAngle??u.angle??0,k=scale(),forward={x:Math.cos(a),y:Math.sin(a)},side={x:-Math.sin(a),y:Math.cos(a)},color=u.team?'#777466':'#53695f';
 const p=(f     ,s     ,z=.12)=>project(u.x+forward.x*f+side.x*s,u.y+forward.y*f+side.y*s,z);
 line(p(-.4,0),p(.35,0),color,Math.max(3,k*.24));
 for(const s of [-1,1]){line(p(-.35,s*.09),p(-.9,s*.26),color,Math.max(1.5,k*.11));line(p(.22,s*.08),p(-.1,s*.45),color,Math.max(1.5,k*.1));}
 const h=p(.52,.02,.16);ctx.fillStyle='#82908b';ctx.beginPath();ctx.ellipse(h.x,h.y,Math.max(2,k*.14),Math.max(1.4,k*.11),0,0,Math.PI*2);ctx.fill();
 line(p(.1,.5,.08),p(.75,.5,.08),'#26363d',1.3);
 if(u.incapacitated&&!u.dead){const c=p(0,0,.6);ctx.fillStyle='#d7ae6b';ctx.font='bold 9px Arial';ctx.fillText('+',c.x,c.y);}
};
function records(o     ){if(o?.vehicle)return o.hits||[];const impacts=o?.impactHistory||[];return [...impacts,...(o?.wounds||[]).filter((w     )=>!impacts.some((h     )=>h.region===w.region&&h.time===w.time)).map((w     )=>({...w,outcome:(w.cause||'Other injury')+' / affected region'}))].sort((a,b)=>a.time-b.time);}
function impactDiagram(o     ,hits     ,index     ){
 const human=!o.vehicle&&!o.transport&&o.vitals;
 const body=human?'<circle cx="80" cy="28" r="13"/><path d="M60 47 L100 47 L106 105 L96 113 L98 170 L82 170 L80 114 L78 170 L62 170 L64 113 L54 105 Z"/><path d="M60 50 L42 94 L31 89 L47 46 Z M100 50 L118 94 L129 89 L113 46 Z"/>':'<rect x="31" y="44" width="98" height="105" rx="12"/><rect x="19" y="45" width="12" height="104" rx="4"/><rect x="129" y="45" width="12" height="104" rx="4"/><ellipse cx="80" cy="89" rx="27" ry="26"/><path d="M76 88 L76 18 L84 18 L84 88 Z"/>';
 const points=hits.map((h     ,i     )=>{
  let x,y;if(human){const region=({brain:[80,28],chest:[80,64],abdomen:[80,95],arms:[45,78],legs:[70,141]}       )[h.region]||[80,85];x=region[0]+clamp((h.side||0)*50,-12,12);y=region[1];}
  else{const p=h.point||h;x=p.side!=null?80+clamp(p.side/Math.max(.5,o.d/2),-1,1)*45:(({left:35,right:125}       )[h.face]||80);y=p.forward!=null?98-clamp(p.forward/Math.max(1,o.w/2),-1,1)*48:(({front:48,rear:146}       )[h.face]||95);}
  return `<circle cx="${x}" cy="${y}" r="${i===index?6:3}" fill="${i===index?'#ffe090':'#f18d73'}" stroke="#ffefbf" stroke-width="${i===index?2:.4}"/>`;
 }).join('');
 return `<svg viewBox="0 0 260 190" role="img" aria-label="${human?'Body regions':'Top view'} with recorded impacts"><g fill="#496069" stroke="#93a7aa" stroke-width="1.5">${body}</g>${points}<text x="158" y="40" fill="#d1e5de" font-size="11">${human?'BODY REGIONS':'FRONT ↑'}</text><text x="158" y="63" fill="#f2ca94" font-size="10">● Selected impact</text><text x="158" y="82" fill="#f18d73" font-size="10">● Other impacts</text><text x="158" y="112" fill="#a7bcbf" font-size="9">${human?'Region schematic;':'Local hit coordinates;'}</text><text x="158" y="126" fill="#a7bcbf" font-size="9">${human?'not an X-ray.':'top projection.'}</text></svg>`;
}
function updateInspector(){
 if(inspector.classList.contains('hidden')||!inspected)return;
 const o=inspected;if(![...sim.units,...sim.vehicles,...sim.objects,...(sim.transports||[])].includes(o)||!available(o)){inspected=null;inspector.classList.add('hidden');return;}
 /* (The logbook 7.95) A vehicle or a convoy lorry has its own card, read from what the battle has for it (logbook.js:
    S.vehicleSheet, S.logbookHTML): what it is doing, how it is built, who is aboard, its arms, its parts by what it has,
    its hits where they struck on its plan. The card is written again only when something on it has changed. */
 const SS=window.CinderSim&&CinderSim.Simulation,LB=SS&&SS.logbookModel;
 if((o.vehicle||o.transport)&&LB&&LB.on&&SS.vehicleSheet){
  inspector.classList.add('lb-mode');
  const sh=SS.vehicleSheet(sim,o);if(impactIndex<0||impactIndex>=sh.hits.length)impactIndex=sh.hits.length-1;
  const html=SS.logbookHTML(sh,{sel:impactIndex,side:window.sideLabel?sideLabel(o.team):null,inspect:(id     )=>{if(!window.CinderCardInspect)return'';const r=CinderCardInspect.find(id);return r.unit&&r.unit!==o?CinderCardInspect.html(id):'';}});
  const box     =document.querySelector('#inspectionSummary');if(box._lb!==html){box.innerHTML=html;box._lb=html;}
  (document.querySelector('#switchCarriedWeapon')       ) .hidden=true;return;
 }
 inspector.classList.remove('lb-mode');(document.querySelector('#inspectionSummary')       ) ._lb=null;
 const human=!!o.vitals&&!o.vehicle,title=human?o.person?.name||o.squad:o.transport?'Reinforcement transport':o.vehicle?o.model||o.squad||'Armoured vehicle':o.fixture||'Structure',state=human?(o.dead?'KIA / CORPSE':o.incapacitated?'INCAPACITATED':o.intent||'Observing'):o.transport?o.state:o.hp<=0?'WRECK / DESTROYED':'OPERATIONAL';
 /* His name is the way to the rest of him: the record card (skills, talent, wounds, kills, the men he
    would cross open ground for), the person-and-equipment descriptor beside this panel, and his
    personnel file if the formation keeps one. */
 const fileId=human?sim.ensurePerson?.(o)?.campaignId:null;
 document.querySelector('#inspectionSummary') .innerHTML=`<b>${human?`<button class="fi-name" data-open="card" title="Open his record: skills, talent, wounds, kills, bonds">${esc(title)} <i>RECORD ↗</i></button>`:esc(title)}</b><p>${esc(o.team===0?'BLUE':o.team===1?'RED':'NEUTRAL')} · ${esc(state)}</p>`+(human?`<div class="fi-links"><button data-open="card">RECORD CARD</button><button data-open="unit">PERSON / EQUIPMENT</button>${fileId&&window.CinderPersonnelUI?'<button data-open="file">PERSONNEL FILE</button>':''}</div>`:'')+(human?`<dl><dt>Command</dt><dd>${esc(commandLine(o))}</dd><dt>Movement</dt><dd>${esc(o.posture)} / ${esc(o.pace||'walk')} · ${Math.round(o.fatigue*100)}% fatigue</dd><dt>Weapon</dt><dd>${esc(sim.weaponSpec(o).name)} · ${o.rounds} loaded</dd><dt>Carried</dt><dd>${esc(carriedLine(o))}</dd><dt>Condition</dt><dd>Blood ${Math.round((o.vitals.blood||0)*100)}% · ${o.wounds?.length||0} wounds</dd>${bodyRow(o)}</dl>`:`<p>${esc(o.material||'armour')} · ${Math.max(0,Math.round(o.hp))} / ${o.maxHp||'?'} integrity${o.transport?'<br>'+o.roles.length+' passengers aboard · '+esc(o.cargoVehicle||o.cargoKey||'troop transport'):''}${o.fixture==='radio'?'<br>Relay service '+Math.round((o.service??1)*100)+'% · '+(sim.relayOnline(o)?'ONLINE':'OFFLINE'):''}</p>`);
 /* The man's own face and kit, above his name. A corpse keeps the same face, dimmed. */
 if(human&&window.CinderPortraitUI)document.querySelector('#inspectionSummary') .insertAdjacentHTML('afterbegin',window.CinderPortraitUI.cardHTML(o,sim.ensurePerson(o)));
 const hits=records(o);if(impactIndex<0||impactIndex>=hits.length)impactIndex=hits.length-1;
 const selector     =document.querySelector('#impactChoice');selector.innerHTML=hits.length?hits.map((h     ,i     )=>`<option value="${i}" ${i===impactIndex?'selected':''}>${Math.floor(h.time||0)}s · ${esc(h.region||h.label||h.face||'surface')}</option>`).join(''):'<option>No recorded projectile impacts</option>';
 document.querySelector('#impactDiagram') .innerHTML=impactDiagram(o,hits,impactIndex);
 const h=hits[impactIndex];document.querySelector('#impactDetails') .innerHTML=h?`<p>${esc(h.region||h.label||h.face||'surface')} · ${Math.round(h.energy||0)} J at impact<br>${esc(h.outcome||'Wound resolved by region and energy')}${h.effects?.length?'<br>'+esc(h.effects.join(' · ')):''}</p>`:'<p>No projectile contact recorded.</p>';
 if(human)document.querySelector('#impactDetails') .innerHTML+='<p>'+esc((o.wounds||[]).map((w     )=>w.region+' / '+(w.cause||w.type||'injury')).join(' · ')||'No recorded wounds')+'</p>';
 if(o.vehicle){const c=sim.vehicleClass(o);document.querySelector('#inspectionSummary') .innerHTML=`<b>${esc(c.name)} · ${esc(c.role)}</b><p>${(window.sideLabel?sideLabel(o.team):(o.team?'RED':'BLUE'))} · ${esc(sim.vehicleStatus(o))}</p><p>${esc(sim.weaponSpec(o).name)} · ${o.rounds} loaded</p><dl>`+Object.entries     (o.systems||{}).map(([key,v])=>`<dt>${esc(key)}</dt><dd>${Math.round(v*100)}%</dd>`).join('')+'</dl><p>'+esc((o.crew||[]).map((c     )=>c.station+': '+(c.dead?'Killed':c.hp<=0?'Unconscious':c.name)).join(' · '))+'</p>';}
 (document.querySelector('#switchCarriedWeapon')       ) .hidden=!human||!o.alive||!ours(o.team)||!!o.zombie;
}
canvas.addEventListener('pointerup',(e     )=>{
 if(e.button!==0||!pointer||Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>7)return;
 const all=[...sim.units,...sim.vehicles,...(sim.transports||[]),...(e.altKey||inspectArmed?sim.objects:[])];
 const found=all.filter(available).map(o=>{const p=project(o.x,o.y,o.vitals?(o.alive?.7:.12):(o.h||2)*.6);return{o,d:Math.hypot(e.clientX-p.x,e.clientY-p.y),r:o.vehicle||o.transport||!o.vitals?Math.max(13,scale()*Math.max(o.w||1,o.d||1)*.55):Math.max(8,scale()*.7)};}).filter(x=>x.d<x.r).sort((a,b)=>a.d-b.d)[0]?.o;
 if(!found)return;
 inspected=found;impactIndex=-1;inspector.classList.remove('hidden','ui-dismissed');inspectArmed=false;inspectButton.textContent='INSPECT';
 if(ours(found.team)&&found.alive&&!found.transport)select(e.shiftKey?[...new Set([...selected,found.id])]:[found.id]);
 pointer=null;drag=null;e.stopImmediatePropagation();updateInspector();
},true);
function updateCommandView(){
 if(!panel.classList.contains('hidden')&&panel._syncFire)panel._syncFire();
 if(panel.classList.contains('hidden')||!sim.commandNet)return;
 const selector     =document.querySelector('#commandSquad'),old=selector.value,nodes=Object.values     (sim.commandNet.squads).filter(n=>seesAll()||debug||ours(n.team));
 selector.innerHTML=nodes.map((n     )=>`<option value="${esc(n.key)}">${esc(n.key)} · ${(window.sideLabel?sideLabel(n.team):(n.team?'RED':'BLUE'))}</option>`).join('');if(nodes.some((n     )=>n.key===old))selector.value=old;
 const n     =nodes.find((n     )=>n.key===selector.value),dest     =document.querySelector('#commandDetails');if(!n){dest.textContent='No active command network.';return;}
 const leader=sim.units[n.leader],p=sim.plans[n.key],r=n.readiness;
 dest.innerHTML=`<p><b>${sim.aiProfile==='classic'?'CLASSIC AI':'TACTICAL AI'}</b>${esc(leader?.rank)} ${esc(leader?.person?.name||'Unassigned')}<br>${esc(leader?.commandRole||'')} · ${esc(n.link||'Waiting for update')} link · battery ${Math.round((leader?.radioBattery??1)*100)}%</p>`;
 if(sim.aiProfile==='classic'){dest.innerHTML+='<p>Original autonomous squad planner. The delayed officer command model is inactive.</p>';}
 if(p)dest.innerHTML+=`<b>${esc(p.state)} · ${esc(n.order?.intent||'LOCAL INITIATIVE')}</b><p>${esc(p.reason)}</p><p class="command-stat">${r?r.men+' active · '+Math.round(r.pressure*100)+'% pressure · '+Math.round(r.ammo*100)+'% magazine readiness':''}<br>${n.order?'Order received '+Math.round(sim.time-n.order.received)+'s ago':'No delivered officer order'} · ${n.reports.length} received reports</p><p>${(p.options||[]).map((c     )=>esc(c.state)+': '+Math.round(c.score??c.utility??0)).join(' / ')}</p>`;
 dest.innerHTML+='<b>RECEIVED CONTACTS</b>'+((n.reports||[]).slice(-5).map((r     )=>`<div class="command-event">${Math.round(sim.time-r.time)}s old · ${Math.round((r.confidence||.5)*100)}% confidence · grid ${Math.round(r.x)}, ${Math.round(r.y)}</div>`).join('')||'<p>No recent reports. Unknown ground stays unknown.</p>');
 dest.innerHTML+='<b>COMMAND TRAFFIC</b>'+sim.commandNet.history.filter((h     )=>h.team===n.team).slice(-5).reverse().map((h     )=>`<div class="command-event">${Math.floor(h.time)}s / ${esc(h.type)}<br>${esc(h.text)}</div>`).join('');
 dest.innerHTML+='<small>Dashed amber rings are reported positions, not live enemy tracking. Rings expand and fade as reports age. Cyan marks the assigned goal and white lines show communications.</small>';
 if(sim.facilityProjects?.length)dest.innerHTML+='<p>'+sim.facilityProjects.filter((s     )=>s.team===n.team).map((s     )=>esc(Simulation.modeCatalog[s.key].name)+': '+esc(s.state)+' '+Math.floor(s.progress*100)+'%').join('<br>')+'</p>';
}
const previousEffects=effects;effects=function(){previousEffects();
 if(!(!window.CinderDisplay||window.CinderDisplay.on('plans')))return;
 if(panel.classList.contains('hidden')||panel.classList.contains('ui-dismissed')||!(document.querySelector('#commandOverlay')       ) .checked||!sim.commandNet)return;
 const n=sim.commandNet.squads[(document.querySelector('#commandSquad')       ) .value],p=n&&sim.plans[n.key],leader=n&&sim.units[n.leader];if(!p||!leader)return;
 /* From where the men are drawn (Engine 6.0). */const L=drawnAt(leader);ctx.save();line(project(L.x,L.y,1),project(p.goal.x,p.goal.y,.2),'#70d0e1bb',1.5,[5,5]);ring(p.goal.x,p.goal.y,2,'#74dbe6');label(p.goal.x,p.goal.y-2,p.state,'#a0e9ed',10);
 for(const r of n.reports){const age=sim.time-r.time;if(age>24)continue;ctx.globalAlpha=clamp(1-age/26,.12,.9);ring(r.x,r.y,1.5+age*.25,'#efb75e');label(r.x,r.y,Math.round(age)+'s report','#ffe0a2',9);}ctx.globalAlpha=1;
 const platoon=sim.commandNet.platoons.find((v     )=>v.id===n.platoon),officer=sim.units[platoon?.leader];if(officer&&officer!==leader){const O=drawnAt(officer);line(project(L.x,L.y,1.7),project(O.x,O.y,1.7),n.link==='lost'?'#d4727299':'#d1e3de88',1,[2,5]);}
 for(const u of sim.units.filter((u     )=>u.alive&&u.squad===n.key)){if(u.tacticalGoal){const D=drawnAt(u);line(project(D.x,D.y,.3),project(u.tacticalGoal.x,u.tacticalGoal.y,.3),u.tacticalRole==='COVER'?'#f4c47888':'#79dce088',1,[2,3]);}}
 const building=sim.buildings.find((b     )=>b.id===p.building);if(building){for(const e of sim.buildingLayout(building).entrances)ring(e.x,e.y,.5,'#98d49d');}
 ctx.restore();
};
setInterval(()=>{updateCommandView();updateInspector();},400);
})();

/* Dynamic objects join the same depth sort and light occlusion pass as the battlefield. */
function appendTacticalEntries(entries     ){
 /* (Already fought) onScreen is the map view's: it says nothing of what a camera on the ground has in its picture. Boats out beyond the map's own picture were
    left out of the camera's by it: a wake ran in to the beach with no boat in it. */
 const eye=typeof CinderGL!=='undefined'&&CinderGL.pov&&CinderGL.pov.on;
 for(const t of sim.transports||[])if((eye||onScreen(t))&&(seesAll()||debug||ours(t.team)||sim.units.some((u     )=>u.alive&&ours(u.team)&&dist(u,t)<45*sim.visibility&&sim.sight(u,t))))entries.push({depth:project(t.x,t.y).y,draw:()=>drawTransport(t)});
 for(const s of sim.facilityProjects||[])if(ours(s.team||0)||seesAll()||debug)entries.push({depth:project(s.x,s.y).y,draw:()=>{plane(s.x,s.y,4,4,'#c4a35d55',.04);box({x:s.x,y:s.y,w:4,d:4,h:.2+s.progress*2.2},'#8d9a8d');label(s.x,s.y,Simulation.modeCatalog[s.key].name+' '+Math.floor(s.progress*100)+'%','#826e45',8);}});
}
function drawTransport(t     ){
 const c=t.hp>0?(t.team?'#82775d':'#59736e'):'#454b49',front=Math.cos(t.angle)>=0?1:-1;
 winterShadow(t.x,t.y,t.w,t.d,t.h);
 box({x:t.x,y:t.y,w:t.w,d:t.d,h:.65,z:.55},c);
 box({x:t.x+front*(t.w/2-1),y:t.y,w:1.7,d:t.d,h:1.65,z:.7},c);
 box({x:t.x-front*.8,y:t.y,w:Math.max(1,t.w-2.1),d:t.d*.9,h:t.cargoVehicle?.45:1.35,z:1.1},t.hp>0?'#859185':'#535651');
 for(const x of [-t.w*.32,t.w*.32])for(const y of [-t.d*.52,t.d*.52])box({x:t.x+x,y:t.y+y,w:.8,d:.35,h:.8,z:.1},'#283638');
 label(t.x,t.y,t.state==='UNLOADING'?'DISEMBARKING · '+t.roles.length:t.state.replaceAll('_',' '),t.team?'#b97e60':'#4f889e',8);
}
               