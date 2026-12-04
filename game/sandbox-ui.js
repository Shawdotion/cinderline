/* GENERATED from src/sandbox-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Sandbox editor, layout persistence and repeatable experiments. */
document.querySelector('#gameMode') .insertAdjacentHTML('beforeend','<option value="sandbox">Sandbox Lab · place actors & build test maps</option>');
document.querySelector('#mapSize') .closest('label') .insertAdjacentHTML('afterend','<label class="setup-label" id="sandboxEnvironmentLabel" style="display:none">SANDBOX ENVIRONMENT<select id="sandboxEnvironment"><option value="barren">Barren · flat empty ground</option><option value="generated">Generated · buildings & terrain</option></select></label>');
const oldModeChange=(document.querySelector('#gameMode')       ) .onchange;(document.querySelector('#gameMode')       ) .onchange=(e     )=>{oldModeChange(e);const on=e.target.value==='sandbox';(document.querySelector('#sandboxEnvironmentLabel')       ) .style.display=on?'block':'none';if(on){(document.querySelector('#forceSize')       ) .disabled=true;document.querySelector('#modeDescription') .textContent='An empty actor roster. Place blue and red teams, build cover, and run repeatable experiments. No economy, waves, or automatic victory.';document.querySelector('#operationSetup .brief>p:last-of-type') .textContent='Launch opens the editor paused. All sandbox placement is free.';}};
const lab=document.createElement('aside');lab.id='sandboxLab';lab.innerHTML=`<b>SANDBOX LAB <span id="labState">EDITING</span></b><label>Placement tool<select id="labTool"><optgroup label="Actors"><option value="RIFLE">Rifle infantry</option><option value="MG">Machine gunner</option><option value="AT">Anti-tank infantry</option><option value="MARKSMAN">Marksman</option><option value="SCOUT">Scout</option><option value="MEDIC">Medic</option><option value="ENGINEER">Engineer</option><option value="armor">Armored carrier</option></optgroup><optgroup label="Environment"><option value="sandbags">Low sandbag cover</option><option value="barricade">Wood barricade</option><option value="hedgehog">Steel obstacle</option><option value="emplacement">Firing position</option><option value="wall">Concrete wall</option><option value="building">Building with doors & windows</option><option value="grove">Woodland patch</option><option value="mud">Mud patch</option><option value="rubble">Rubble patch</option><option value="wire">Wire patch</option><option value="hill">Hill · +3 m</option><option value="hollow">Hollow · −2 m</option></optgroup><optgroup label="Loose things"><option value="thing:sandbag">Sandbag · 17 kg</option><option value="thing:crate">Ammunition crate · 30 kg</option><option value="thing:chest">Heavy crate · 80 kg, two men</option><option value="thing:drum">200-litre drum · full</option><option value="thing:shape">Shape made at random · any weight</option><option value="yard">Carry yard mark · men take the shapes near it</option></optgroup><option value="erase">Erase actor / structure / terrain</option></select></label><div class="lab-row"><label>Team<select id="labTeam"><option value="0">Blue</option><option value="1">Red</option></select></label><label>Infantry count<select id="labCount"><option value="1">1</option><option value="5">5</option><option value="10">10</option></select></label></div><div class="lab-row"><label>Stance<select id="labStance"><option value="auto">Adaptive</option><option value="stand">Stand</option><option value="crouch">Crouch</option><option value="prone">Prone</option></select></label><label>Behavior<select id="labBehavior"><option value="advance">Advance & fight</option><option value="hold">Hold & fire</option></select></label></div><label>Facing / structure rotation<select id="labRotation">${Array.from({length:24},(_,i)=>'<option value="'+i*15+'">'+i*15+'°</option>').join('')}</select></label><div class="lab-buttons"><button id="labPlace">PLACE TOOL</button><button id="labSelect">SELECT / COMMAND</button><button id="labRun">RUN / PAUSE</button><button id="labUndo">UNDO</button><button id="labReset">RESET EXPERIMENT</button><button id="labPreset">FIRING-LANE PRESET</button><button id="labYard">CARRY YARD</button><button id="labSave">SAVE LAYOUT</button><button id="labLoad">LOAD LAYOUT</button></div><small id="labNotice">Choose a tool, click Place Tool, then click the battlefield. Editing requires pause.</small><small id="labCounts"></small>`;document.body.append(lab);
const labStyle=document.createElement('style');labStyle.textContent='#sandboxLab{display:none;position:absolute;left:12px;top:218px;width:258px;max-height:calc(100vh - 325px);overflow:auto;z-index:17;background:#f5f7f1ee;border:1px solid #a5b8b8;border-radius:5px;padding:10px;color:#3e535c;font:11px Arial}#sandboxLab b{display:block;margin-bottom:9px}#labState{float:right;color:#71863c}#sandboxLab label{display:block;margin:5px 0}#sandboxLab select{width:100%;padding:4px;background:white;color:#344d59;border:1px solid #b0c2c0;font-size:11px}.lab-row{display:flex;gap:8px}.lab-row label{width:50%}.lab-buttons{display:flex;flex-wrap:wrap;gap:5px;margin:9px 0}#sandboxLab button{padding:6px;font-size:10px;background:#dce9e5;border:1px solid #a0b6b0;color:#344d59;cursor:pointer}#sandboxLab small{display:block;line-height:1.4;margin:6px 0}body.sandbox-mode #fieldTools,body.sandbox-mode #aiSummary{display:none}';document.head.append(labStyle);
let labPlacing=false,labRosterKey='';const notice=(text     )=>document.querySelector('#labNotice') .textContent=text;
function refreshLab(){districtKey='';reliefKey='';winterSprites.clear();rebuildRoster();const roster     =document.querySelector('.units');roster.replaceChildren();for(const squad of sim.squads){const members=sim.units.filter((u     )=>u.squad===squad.key&&!u.editorRemoved);if(!members.length)continue;const b=document.createElement('button');b.className='unit-card';b.dataset.squad=squad.key;b.style.color=squad.team?'#a35548':'#347b99';b.textContent=squad.key;b.onclick=()=>select(members.filter((u     )=>u.alive).map((u     )=>u.id));roster.append(b);}for(const v of sim.vehicles.filter((v     )=>!v.editorRemoved)){const b=document.createElement('button');b.className='unit-card';b.textContent=(v.team?'RED':'BLUE')+' ARMOR';b.onclick=()=>select([v.id]);roster.append(b);}labRosterKey=sim.operationSeed+':'+sim.editorSerial;}
function replaceLab(blueprint     ){try{const next=Simulation.fromSandboxBlueprint(blueprint);sim=next;sim.onSound=playSound;paused=true;acc=0;selected=[];refreshLab();sync();return true;}catch(e     ){notice('Layout could not be loaded: '+e.message);return false;}}
const originalLaunch=launchOperation;launchOperation=function(seed     ,auto     ,overrides     ){originalLaunch(seed,auto,overrides);if(sim.mode==='sandbox'){paused=true;sim.setAutoplay(true);labPlacing=true;refreshLab();notice('Empty test roster ready. Click to place the selected tool.');sync();}};
(document.querySelector('#labPlace')       ) .onclick=()=>{paused=true;if(sim.time>0)replaceLab(sim.sandboxBlueprint());labPlacing=true;notice('Initial layout ready. Click to place. Repeat clicks add more. Escape stops placement.');sync();};(document.querySelector('#labSelect')       ) .onclick=()=>{labPlacing=false;notice('Select either team using the bottom roster, then issue battlefield orders.');};
(document.querySelector('#labRun')       ) .onclick=()=>{paused=!paused;if(!paused)labPlacing=false;sync();};(document.querySelector('#labUndo')       ) .onclick=()=>{if(!paused){notice('Pause before editing.');return;}const b=sim.sandboxBlueprint();b.actions=b.actions.slice(0,-1);if(replaceLab(b))notice('Last edit undone. Experiment reset to initial state.');};(document.querySelector('#labReset')       ) .onclick=()=>{if(replaceLab(sim.sandboxBlueprint()))notice('Original layout restored: fresh actors, ammunition and structures.');};
(document.querySelector('#labSave')       ) .onclick=()=>{try{localStorage.setItem('cinderline-sandbox-layout-v1',JSON.stringify(sim.sandboxBlueprint()));notice('Layout saved in this browser. Saves deployment, not current combat damage.');}catch(e     ){notice('Browser storage unavailable: '+e.message);}};
(document.querySelector('#labLoad')       ) .onclick=()=>{try{const text=localStorage.getItem('cinderline-sandbox-layout-v1');if(!text){notice('No saved layout yet.');return;}if(replaceLab(JSON.parse(text)))notice('Saved layout loaded and paused.');}catch(e     ){notice('Invalid saved layout: '+e.message);}};
/* (How to carry anything 7.220) eight riflemen in a line and twelve shapes made at random before them; the yard's mark gives each
   shape to as many of them as it wants. Run to watch them look each one over and carry it. */
(document.querySelector('#labYard')       ) .onclick=()=>{const w=sim.map.w,h=sim.map.h,x0=Math.round(w/2),y0=Math.round(h*.35),acts       =[];
 for(let i=0;i<8;i++)acts.push({kind:'RIFLE',team:0,count:1,x:x0+(i-3.5)*1.6,y:y0,behavior:'hold',stance:'stand',rotation:90});
 for(let i=0;i<12;i++)acts.push({kind:'thing:shape',count:1,x:x0+(i%6-2.5)*3.2,y:y0+6+Math.floor(i/6)*3.4,rotation:(i*45)%180});
 acts.push({kind:'yard',x:x0,y:y0+7,rotation:90});
 replaceLab({version:1,seed:sim.operationSeed,mapSize:w,environment:'barren',actions:acts});notice('Carry yard: eight men, twelve shapes made at random. Run, and each is looked over and carried by as many as it wants.');};
(document.querySelector('#labPreset')       ) .onclick=()=>{const w=sim.map.w,h=sim.map.h;replaceLab({version:1,seed:sim.operationSeed,mapSize:w,environment:'barren',actions:[{kind:'RIFLE',team:0,count:5,x:w/2-18,y:h/2,behavior:'hold',stance:'crouch'},{kind:'MG',team:1,count:1,x:w/2+18,y:h/2,behavior:'hold',stance:'prone',rotation:180},{kind:'sandbags',x:w/2-12,y:h/2,rotation:90},{kind:'wall',x:w/2+8,y:h/2+7,rotation:90}]});notice('Firing-lane preset loaded. Run, compare stances, or add cover.');};
canvas.addEventListener('pointerdown',(e     )=>{if(sim.mode!=='sandbox'||!labPlacing||e.button!==0)return;e.preventDefault();e.stopImmediatePropagation();pointer=null;if(!paused){notice('Pause to edit the environment.');return;}const p=unproject(e.clientX,e.clientY),error=sim.sandboxApply({weaponId:(document.querySelector('#labWeapon')       )?.value,kind:(document.querySelector('#labTool')       ) .value,...p,team:Number((document.querySelector('#labTeam')       ) .value),count:Number((document.querySelector('#labCount')       ) .value),stance:(document.querySelector('#labStance')       ) .value,behavior:(document.querySelector('#labBehavior')       ) .value,rotation:Number((document.querySelector('#labRotation')       ) .value)});if(error)notice(error);else{refreshLab();notice('Placed. Click again to repeat, or run the experiment.');}},true);
addEventListener('keydown',e=>{if(e.code==='Escape')labPlacing=false;});const oldVisibility=visible;visible=function(u     ){return sim.mode==='sandbox'?!u.editorRemoved:oldVisibility(u);};const oldDistrictRebuild=rebuildDistrict;rebuildDistrict=function(){oldDistrictRebuild();if(sim.mode==='sandbox'&&sim.sandboxEnvironment==='barren')districtTrees=districtTrees.filter(([x,y]     )=>sim.zones.some((z     )=>z.type==='grove'&&Math.hypot(x-z.x,y-z.y)<z.r));};
setInterval(()=>{const active=sim.mode==='sandbox';lab.style.display=active?'block':'none';document.body.classList.toggle('sandbox-mode',active);if(!active)return;document.querySelector('#labState') .textContent=paused?(labPlacing?'PLACING':'PAUSED'):'RUNNING';document.querySelector('.objective-title>div') .firstChild .textContent='Sandbox actor experiments';document.querySelector('.objective-title small') .textContent='Free placement · no victory timer';document.querySelector('#scoreLine') .textContent=`BLUE ${sim.units.filter((u     )=>u.alive&&!u.team).length} / RED ${sim.units.filter((u     )=>u.alive&&u.team).length+(sim.Z&&window.CinderZDraw?CinderZDraw.tally(sim).alive:0)} / ${sim.stats.shots} SHOTS`;document.querySelector('#labCounts') .textContent=`${sim.objects.filter((o     )=>o.hp>0).length} cover pieces · ${sim.sandboxActions.length} edits · ${sim.map.w} × ${sim.map.h} m`;if(labRosterKey!==sim.operationSeed+':'+sim.editorSerial)refreshLab();},300);

const oldLabRestart=(document.querySelector('#restart')       ) .onclick;(document.querySelector('#restart')       ) .onclick=()=>{if(sim.mode==='sandbox')(document.querySelector('#labReset')       ) .click();else oldLabRestart();};
document.querySelector('.bottom-strip') .lastElementChild .textContent='SANDBOX LAB 0.7';

/* 6.3.1 — FIELD TOOLS: the Sandbox Lab's tools in any battle, FIRST NIGHT included (sandbox.js P.adminSpawn says what each
   makes, and by which of the game's own ways). The ` key (backquote) or the SANDBOX button opens the panel; pick a tool,
   then click the map: each click places one more (or takes off, or makes the noise) until the tool is picked again, or
   Escape. They are plainly sandbox: the panel says so, and once a battle has had them its button says so too. */
(function(){
const TOOLS=[
 ['THE INFECTED',[['walker','Walker'],['runner','Runner'],['bloater','Bloater'],['pack','A pack']]],
 ['POLICE',[['officer','Patrol officer'],['sergeant','Sergeant']]],
 ['PEOPLE',[['soldier','Soldier (rifleman)'],['civilian','Townsperson']]],
 ['ON THE MAP',[['remove','Take off'],['gunshot','Gunshot'],['scream','Scream']]],
 /* (Off his feet 7.78) the battle's own flight and balance, by hand */
 ['THE HAND',[['hand','Lift, carry, drop'],['sweep','Sweep his legs']]]
];
const box=document.createElement('aside');box.id='sandboxField';box.className='hidden';
box.innerHTML='<b>SANDBOX · FIELD TOOLS <button type="button" class="sf-x" title="Close (`)">×</button></b>'+
 '<small class="sf-warn">Sandbox tools: they change this battle by hand. Pick a tool, then click the map.</small>'+
 TOOLS.map(([h,list]     )=>'<div class="sf-h">'+h+'</div><div class="sf-row">'+list.map(([k,t]     )=>'<button type="button" class="sf-tool" data-tool="'+k+'">'+t+'</button>').join('')+'</div>').join('')+
 '<div class="sf-opts"><label>Pack of <input id="sfCount" type="number" min="2" max="40" value="8"></label><label>kind <select id="sfKind"><option value="walker">walkers</option><option value="runner">runners</option><option value="bloater">bloaters</option></select></label>'+
 '<label><input id="sfCar" type="checkbox" checked> officer with his car</label><label>soldier of <select id="sfTeam"><option value="0">BLUE</option><option value="1">RED</option></select></label></div>'+
 '<small id="sfNote">No tool picked.</small><small id="sfUsed"></small>';
document.body.append(box);
const st=document.createElement('style');
st.textContent='#sandboxField{position:absolute;left:12px;top:140px;width:262px;max-height:calc(100vh - 230px);overflow:auto;z-index:32;background:#fbf6ecf5;border:2px dashed #b9852f;border-radius:5px;padding:9px 10px;color:#4a3a1c;font:11px/1.45 Arial}'+
 '#sandboxField b{display:flex;justify-content:space-between;align-items:center;color:#8a5a12;letter-spacing:.04em}#sandboxField .sf-x{border:0;background:none;font-size:15px;cursor:pointer;color:#8a5a12}'+
 '#sandboxField .sf-warn{display:block;margin:4px 0 6px;color:#7a5b26}#sandboxField .sf-h{margin-top:6px;font:600 9px/1.2 var(--ui-mono,monospace);letter-spacing:.08em;color:#9a7a44}'+
 '#sandboxField .sf-row{display:flex;flex-wrap:wrap;gap:4px;margin-top:3px}#sandboxField .sf-tool{padding:4px 6px;font-size:10px;border:1px solid #c9a565;border-radius:3px;background:#fff;color:#4a3a1c;cursor:pointer}'+
 '#sandboxField .sf-tool.on{background:#b9852f;color:#fff;border-color:#8a5a12}#sandboxField .sf-tool:disabled{opacity:.45;cursor:not-allowed}'+
 '#sandboxField .sf-opts{margin-top:7px;display:grid;gap:3px}#sandboxField .sf-opts input[type=number]{width:46px}#sandboxField small{display:block}#sfNote{margin-top:6px;font-weight:600}#sfUsed{color:#9a7a44}'+
 '#sandboxFieldButton.used{color:#b9852f}@media (max-width:700px){#sandboxField{left:8px;right:8px;width:auto;top:auto;bottom:8px;max-height:45vh}}';
document.head.append(st);
const open=document.createElement('button');open.id='sandboxFieldButton';open.type='button';open.textContent='SANDBOX';open.title='Sandbox field tools: spawn, take off, make a noise (` key)';
document.querySelector('.top-right') .append(open);
let tool     =null;
const note=(t     )=>{box.querySelector('#sfNote') .textContent=t;};
const toggle=(on      )=>{box.classList.toggle('hidden',on===undefined?!box.classList.contains('hidden'):!on);if(box.classList.contains('hidden'))arm(null);else refresh();};
open.onclick=()=>toggle();
(box.querySelector('.sf-x')       ) .onclick=()=>toggle(false);
function arm(k     ){
 tool=k;
 for(const b of (box.querySelectorAll('.sf-tool')       ))b.classList.toggle('on',b.dataset.tool===k);
 if(!k){note('No tool picked.');return;}
 const label=box.querySelector('.sf-tool[data-tool="'+k+'"]') .textContent;
 note('Click the map: '+label+(k==='pack'?' of '+(box.querySelector('#sfCount')       ) .value:'')+'. Escape stops.');
}
box.addEventListener('click',(e     )=>{const b=e.target .closest('.sf-tool');if(!b||b.disabled)return;arm(tool===b.dataset.tool?null:b.dataset.tool);});
/* What this battle allows (sandbox.js P.adminCan): a tool it does not is greyed with the reason. */
function refresh(){
 if(box.classList.contains('hidden')||!window.sim)return;
 for(const b of (box.querySelectorAll('.sf-tool')       )){const why=sim.adminCan?sim.adminCan(b.dataset.tool):'Not in this edition.';b.disabled=!!why;b.title=why||'';if(why&&tool===b.dataset.tool)arm(null);}
 const n=(sim.adminLog||[]).length;
 box.querySelector('#sfUsed') .textContent=n?'This battle has had '+n+' sandbox edit'+(n>1?'s':'')+'.':'';
}
setInterval(()=>{refresh();open.classList.toggle('used',!!(window.sim&&sim.adminUsed));open.textContent=window.sim&&sim.adminUsed?'SANDBOX •':'SANDBOX';},600);
/* Ctrl+Z (Cmd+Z): the last hand edit taken back (sandbox.js P.adminUndo). In the Sandbox Lab's own battles it is the
   lab's Undo button. Caught before the command keys, where Z alone is a stance; in a text box it is the box's own undo,
   except in an empty line bar, where there is nothing of the box's to undo. */
const toast=document.createElement('div');toast.id='sfUndoToast';
toast.style.cssText='position:absolute;left:50%;top:70px;transform:translateX(-50%);z-index:40;background:#fbf6ecf5;border:2px dashed #b9852f;border-radius:5px;padding:5px 12px;color:#4a3a1c;font:600 12px Arial;display:none;pointer-events:none';
document.body.append(toast);let toastT=0;
const say=(t     )=>{toast.textContent=t;toast.style.display='block';clearTimeout(toastT);toastT=setTimeout(()=>{toast.style.display='none';},2600);if(!box.classList.contains('hidden'))note(t);};
addEventListener('keydown',e=>{
 if(e.code!=='KeyZ'||!(e.ctrlKey||e.metaKey)||e.shiftKey||e.altKey||!window.sim)return;
 const t     =e.target;
 if(t&&(t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable||(t.tagName==='INPUT'&&!(t.id==='slInput'&&!t.value))))return;
 e.preventDefault();e.stopImmediatePropagation();
 if(sim.mode==='sandbox'&&!(sim.adminUndos||[]).length){const b     =document.querySelector('#labUndo');if(b){b.click();say(document.querySelector('#labNotice')?.textContent||'Undone.');}return;}
 const r=sim.adminUndo?sim.adminUndo():{error:'Nothing to undo.'};
 say(r.error||r.said);
 if(r.ok&&typeof rebuildRoster==='function')try{rebuildRoster();}catch(err){}
 refresh();
},true);
addEventListener('keydown',e=>{
 const t     =e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable))return;
 if(e.code==='Backquote'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();toggle();}
 else if(e.code==='Escape'&&tool)arm(null);
});
/* The click on the map: one placement, between the battle's steps (the page's handlers always are). */
let ours=false;
canvas.addEventListener('pointerdown',(e     )=>{
 if(!tool||tool==='hand'||tool==='sweep'||e.button!==0||box.classList.contains('hidden'))return;
 e.preventDefault();e.stopImmediatePropagation();pointer=null;drag=null;ours=true;
 const p=unproject(e.clientX,e.clientY);
 const r=sim.adminSpawn({kind:tool,x:p.x,y:p.y,count:+(box.querySelector('#sfCount')       ) .value,type:(box.querySelector('#sfKind')       ) .value,
  car:(box.querySelector('#sfCar')       ) .checked,team:+(box.querySelector('#sfTeam')       ) .value});
 note(r.error?'No: '+r.error:r.said+' Click again for another.');
 if(r.ok&&(tool==='officer'||tool==='sergeant'||tool==='soldier'||tool==='remove')&&typeof rebuildRoster==='function')try{rebuildRoster();}catch(err){}
 refresh();
},true);
canvas.addEventListener('pointerup',(e     )=>{if(ours){ours=false;e.preventDefault();e.stopImmediatePropagation();}},true);
canvas.addEventListener('click',(e     )=>{if(tool&&!box.classList.contains('hidden')){e.stopImmediatePropagation();}},true);
/* (Off his feet 7.78) THE HAND. Press on a man to take him off his feet: the battle's flight holds him by the chest where
   the hand is (blast-throw.js P.handHold), with his feet a little over a metre off the ground; move to carry him, turn
   the wheel to lift him higher or lower him, and let go to drop him where he is, or on the move to fling him: he leaves
   the hand at the speed it had (P.handRelease), and lands as the flight lands him. SWEEP: drag across a man, and his
   legs go the way you dragged (contact.ts P.sweepLegs). Both are hand edits of this battle and its log says so. The
   battle must be running for him to move: the hand only says where. */
let held     =null,trail       =[],sweepFrom     =null;
const nearestMan=(p     ,r     )=>{let best=null,bd=r;for(const u of sim.units){if(!u.alive||u.vehicle||u.editorRemoved||u.isRow||u.mounted)continue;const d=Math.hypot(u.x-p.x,u.y-p.y);if(d<bd){bd=d;best=u;}}return best;};
const handLog=(what     )=>{(sim.adminLog||(sim.adminLog=[])).push({t:Math.round(sim.time*10)/10,kind:'hand',what});sim.adminUsed=true;};
function holdAt(p     ){
 if(!held||!sim.handHold)return;
 const u=held.u,g=sim.heightAt?sim.heightAt(p.x,p.y)||0:0,b=sim.bodyOf?sim.bodyOf(u):null,H=b&&b.stature?b.stature:1.75;
 held.p={x:p.x,y:p.y};sim.handHold(u,p.x,p.y,g+held.lift+.72*H);
 trail.push({x:p.x,y:p.y,z:g+held.lift,t:performance.now()});if(trail.length>16)trail.shift();
}
canvas.addEventListener('pointerdown',(e     )=>{
 if((tool!=='hand'&&tool!=='sweep')||e.button!==0||box.classList.contains('hidden')||!window.sim)return;
 e.preventDefault();e.stopImmediatePropagation();pointer=null;drag=null;ours=true;
 const p=unproject(e.clientX,e.clientY);
 if(tool==='sweep'){sweepFrom=p;note('Drag across his legs, the way they are to go.');return;}
 const u=nearestMan(p,1.5);
 if(!u){note('No man within a metre and a half of that.');return;}
 if(!sim.handHold){note('Not in this edition.');return;}
 held={u,lift:1.2,p};trail=[];holdAt(p);
 handLog('took '+(u.name||'a man')+' up');
 note('Holding '+(u.name||'him')+': move to carry, the wheel lifts or lowers him, let go to drop (on the move: fling).');
},true);
canvas.addEventListener('pointermove',(e     )=>{if(held&&tool==='hand'){e.preventDefault();e.stopImmediatePropagation();holdAt(unproject(e.clientX,e.clientY));}},true);
canvas.addEventListener('wheel',(e     )=>{if(!held||tool!=='hand')return;e.preventDefault();e.stopImmediatePropagation();
 held.lift=Math.max(.3,Math.min(12,held.lift+(e.deltaY<0?.25:-.25)));holdAt(held.p);note('His feet '+held.lift.toFixed(2)+' m off the ground.');},{capture:true,passive:false});
canvas.addEventListener('pointerup',(e     )=>{
 if(tool==='sweep'&&sweepFrom&&window.sim){
  const p=unproject(e.clientX,e.clientY),dx=p.x-sweepFrom.x,dy=p.y-sweepFrom.y,mid={x:(p.x+sweepFrom.x)/2,y:(p.y+sweepFrom.y)/2};
  const u=nearestMan(mid,1.5)||nearestMan(sweepFrom,1.5);sweepFrom=null;
  if(u&&sim.sweepLegs&&sim.sweepLegs(u,Math.hypot(dx,dy)>.2?dx:1,Math.hypot(dx,dy)>.2?dy:0)){handLog('swept '+(u.name||'a man')+"'s legs");note('Swept '+(u.name||'him')+'.');}
  else note('No man near that line to sweep.');
  return;
 }
 if(!held)return;
 /* the hand's speed over its last tenth of a second or so is what he leaves it with */
 const now=performance.now();let a     =trail[0];for(const q of trail)if(now-q.t<=140){a=q;break;}
 const b     =trail[trail.length-1],dt=Math.max(.016,(b.t-a.t)/1000);
 const vx=(b.x-a.x)/dt,vy=(b.y-a.y)/dt,vz=(b.z-a.z)/dt,sp=Math.hypot(vx,vy,vz);
 sim.handRelease(held.u,vx,vy,vz);
 handLog((sp>1.5?'flung ':'let ')+(held.u.name||'a man')+(sp>1.5?' at '+sp.toFixed(1)+' m/s':' fall'));
 note(sp>1.5?'Flung at '+sp.toFixed(1)+' m/s.':'Let go.');
 held=null;trail=[];
},true);
})();

