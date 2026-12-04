/* GENERATED from src/scenario-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Setup controls and field readouts for the compact maps and the three new scenarios.

   One control chooses the shape of the operation — a generated district, one of the authored
   small maps, or one of the reduced scenarios — and the other controls appear or disappear
   with it, because a duel has no force size and a farmhouse has no map size. */
(function(){
'use strict';
const layouts=Simulation.compactLayouts||{};
/* Shores 5.9: the coasts, the ways of landing and the ways of holding a beach (shores.js, seaborne.js). */
const SH=Simulation.shoreModel,shoreKinds=SH?SH.order.map((k     )=>SH.kinds[k]).filter(Boolean):[];
const doctrines=(Simulation.landingDoctrineOrder||[]).map((k     )=>Simulation.landingDoctrines[k]).filter(Boolean);
const defences=(Simulation.landingDefenceOrder||[]).map((k     )=>Simulation.landingDefences[k]).filter(Boolean);

const mapLabel     =document.querySelector('#mapSize') .closest('label');
mapLabel.insertAdjacentHTML('beforebegin',
 `<label class="setup-label">GROUND<select id="compactLayout">
   <option value="" selected>Generated district · use the map size below</option>
   ${Simulation.townGrowModel&&Simulation.townGrowModel.on?'<option value="grown">A grown American town · a window on it at the map size below</option>':''}
   ${Object.values     (layouts).filter(l=>!l.hidden).map(l=>`<option value="${l.key}">${l.label} · ${l.w} × ${l.h} m</option>`).join('')}
   ${layouts.wheat?`<option value="wheat" hidden>${layouts.wheat.label} · ${layouts.wheat.w} × ${layouts.wheat.h} m</option>`:''}
  </select></label>
  <p id="groundNote">Seeded districts at the size chosen below, or one authored small map with a
  real interior. Small maps use two sections a side and put the objectives inside the building.</p>`);

mapLabel.insertAdjacentHTML('afterend',
 `<label class="setup-label">SCENARIO<select id="scenario">
   <option value="none" selected>Standard · the selected game mode</option>
   <option value="uplink">Uplink · erect a relay at the centre and hold it</option>
   <option value="house">The House · one man, nine rooms, and the infected</option>
   <option value="duel">Duel · one against one</option>
   <option value="vip">Escort · get a VIP across the district alive</option>
   <option value="convoy">Convoy · three lorries through the district</option>
   <option value="landing">The Beach · a landing on a defended coast</option>
   <option value="wheat">A man in the wheat · a section, a field and a sniper</option>
  </select></label>
  <label class="setup-label" id="landingPrepLabel" style="display:none">WHAT WAS DONE BEFOREHAND<select id="landingPrep">
   <option value="none" selected>Nothing · straight in</option>
   <option value="partial">Some of their positions found · not the guns covering the beach</option>
   <option value="partial,lane">...and a lane cleared by night opposite the draw</option>
   <option value="recon">Their positions found by swimmers</option>
   <option value="recon,lane">...and a lane cleared by night opposite the draw</option>
   <option value="recon,lane,battery">...and the coastal gun raided</option>
   <option value="recon,lane,battery,causeway">...and the causeway blown · everything</option>
  </select></label>
  <label class="setup-label" id="landingScaleLabel" style="display:none">SIZE OF THE LANDING<select id="landingScale">
   <option value="company" selected>A company · one stretch of beach, one draw</option>
   <option value="two">Two companies · 320 m of beach, two draws</option>
   <option value="battalion">A battalion · 480 m of beach, three draws</option>
  </select></label>
  <label class="setup-label" id="landingCoastLabel" style="display:none">THE COAST<select id="landingCoast">
   <option value="random" selected>Any coast · drawn for the battle, to suit how they land</option>
   ${shoreKinds.map((k     )=>`<option value="${k.key}">${k.label} · ${k.like}</option>`).join('')}
   <option value="classic">The first beach · the sea wall, the dunes and the draw</option>
  </select></label>
  <label class="setup-label" id="landingDoctrineLabel" style="display:none">HOW THEY LAND<select id="landingDoctrine">
   <option value="random" selected>Any doctrine · drawn for the battle</option>
   ${doctrines.map((d     )=>`<option value="${d.key}">${d.label} · ${d.like}</option>`).join('')}
   <option value="classic">The first beach's · six boat sections in three waves, nothing else</option>
  </select></label>
  <label class="setup-label" id="landingDefenceLabel" style="display:none">HOW THEY HOLD IT<select id="landingDefence">
   <option value="period" selected>As a beach was held in the landing's own time</option>
   ${defences.map((d     )=>`<option value="${d.key}">${d.label} · ${d.like}</option>`).join('')}
  </select></label>
  <label class="setup-label" id="landingWeightLabel" style="display:none">BEHIND THE FIRST WAVE<select id="landingWeight">
   <option value="assault">The assault company alone</option>
   <option value="followon" selected>A company following it</option>
   <option value="battalion">A company following it, and the battalion's third behind both</option>
  </select></label>
  <p id="landingDoctrineNote" style="display:none"></p>
  <label class="setup-label" id="houseStageLabel" style="display:none">THE STREET OUTSIDE<select id="houseStage">
   <option value="early">Early · the second day: a few of them, still in their houses</option>
   <option value="established" selected>Established · a week: the town lost</option>
   <option value="overrun">Overrun · three weeks: the street is theirs</option>
  </select></label>
  <label class="setup-label" id="duelArmsLabel" style="display:none">DUEL ARMS<select id="duelArms">
   <option value="pistol" selected>Service pistols · one magazine each</option>
   <option value="knife">Knives</option>
   <option value="fists">Bare hands</option>
   <option value="mixed">Knife against pistol</option>
  </select></label>
  <p id="scenarioNote">Standard operations use the game mode above.</p>`);

const scenarioNotes     ={
 none:'Standard operations use the game mode above.',
 uplink:'Neither side starts with the mast. Somebody has to stand at the centre and build it, it '+
  'earns while it is held, and at three fifths of the target the leader gets ammunition, a fresh '+
  'section and another fire mission. Needs the District Control game mode.',
 house:'One soldier, five magazines, a nine-room house and the things already in it. Ammunition runs '+
  'out before the house does, so it finishes hand to hand. Needs the Zombie Siege game mode.',
 duel:'Two men in a walled yard. Everything else is stripped away, which is what makes the '+
  'individual layer — skills, quirks, nerve — visible. Needs District Control.',
 vip:'Somebody who does not fight has to get from our side of the district to the extraction point on the '+
  'far side, alive. One section is his close protection; the rest clear the way. The enemy does not know '+
  'the route and has laid ambushes on the likely ones. Fought on a generated district at the force size above.',
 convoy:'Three soft-skinned lorries along the road and off the far side; two through is the job. The escort '+
  'goes ahead, the lorries come on behind it, stop short of trouble and drive out of fire rather than stop '+
  'in it. Fought on a generated district at the force size above.',
 wheat:'A section has to go and look at a farm across a field of standing wheat. A sniper and his number two lie '+
  'somewhere on the far side, told to wound the first man and wait for whoever comes for him. In the corn a man who '+
  'goes down is gone from sight: his mates find him by his voice, and the sniper hears it too. The day is drawn from '+
  'late May to July and the wheat is as tall as its day, so where a man can be seen changes with the month.',
 landing:'The company goes in from the sea, in waves, onto a defended coast: obstacles, wire, mines, a wall or a bank '+
  'or a promenade, positions behind it and guns on the headland. It is won by taking the ways off the beach and '+
  'holding them; it is lost when there are not enough men left ashore to go on. The coast is drawn for the battle — '+
  'sea wall, shingle and bluffs, coral reef, harbour town, flooded meadows, rocky cove — with its own tide; how they '+
  'land is a doctrine of its time, 1944 to the next one, with the fire, the armour, the aircraft and the craft it '+
  'had; and the defence holds it as its own time did. What was done by night beforehand still changes it more than '+
  'anything done on the day. Force size above is each company’s; a larger landing puts companies ashore side by side.'
};
const scenarioModes     ={uplink:'skirmish',house:'survival',duel:'skirmish',vip:'skirmish',convoy:'skirmish',landing:'skirmish',wheat:'skirmish'};
/* The escorts are fought on a generated district at the chosen size: only the authored ground is off. */
const onDistrict=(s     )=>s==='vip'||s==='convoy';
window.CinderScenarioOnDistrict=onDistrict;

const layoutSelect     =document.querySelector('#compactLayout');
/* Stage 2 (G1b): a skirmish on a grown town (town-grow.js, town-raise.js; generator §18 Q5). */
const GROWN_NOTE='A town of 25,000 grown from the seed, 1870 to now: the battle is a window on it at the map size below, with its streets, every storey of its houses, frame walls that hide a man and stop little, and the cars where their owners left them.';
const scenarioSelect     =document.querySelector('#scenario');

function syncSetup(){
 const layout=layoutSelect.value,scenario=scenarioSelect.value;
 document.querySelector('#groundNote') .textContent=layout
  ?(layout==='grown'?GROWN_NOTE:layouts[layout].note)
  :'Seeded districts at the size chosen below, or one authored small map with a real interior.';
 document.querySelector('#scenarioNote') .textContent=scenarioNotes[scenario];
 (document.querySelector('#duelArmsLabel')       ) .style.display=scenario==='duel'?'block':'none';
 /* Living 1b: the House's street is the outbreak's, as far as it has gone (outbreak.js S.outbreakStageModel). */
 const SM=Simulation.outbreakStageModel;
 (document.querySelector('#houseStageLabel')       ) .style.display=scenario==='house'&&SM&&SM.on?'block':'none';
 /* A scenario authors its own ground and its own force, so the map, force and ground controls
    are meaningless while one is selected — and saying so is better than quietly ignoring them. */
 const authored=scenario!=='none';
 for(const id of ['#mapSize','#forceSize','#compactLayout'])
  (document.querySelector(id)       ) .disabled=authored&&!(onDistrict(scenario)&&id!=='#compactLayout')&&!(scenario==='landing'&&id==='#forceSize');
 if(onDistrict(scenario))layoutSelect.value='';
 /* The wheat 7.30.2: the field is the mission's own ground, and only its. */
 if(scenario==='wheat'&&layouts.wheat)layoutSelect.value='wheat';
 else if(layoutSelect.value==='wheat')layoutSelect.value='';
 /* The landing is fought on the beach, and nowhere else. */
 if(scenario==='landing'&&layouts.beach)layoutSelect.value='beach';
 else if(scenario!=='landing'&&layoutSelect.value==='beach'&&authored)layoutSelect.value='';
 (document.querySelector('#landingPrepLabel')       ) .style.display=scenario==='landing'||layoutSelect.value==='beach'?'block':'none';
 /* Factions 4.3: the force size is each company's; the size of the landing is how many companies. */
 (document.querySelector('#landingScaleLabel')       ) .style.display=scenario==='landing'||layoutSelect.value==='beach'?'block':'none';
 /* The coast and the doctrines are a landing's own (a beach chosen as the ground for anything else is the first one). */
 for(const id of ['#landingCoastLabel','#landingDoctrineLabel','#landingDefenceLabel','#landingWeightLabel','#landingDoctrineNote']){
  const el     =document.querySelector(id);if(el)el.style.display=scenario==='landing'?'block':'none';
 }
 syncDoctrineNote();
 const mode     =document.querySelector('#gameMode');
 if(authored&&scenarioModes[scenario]&&mode.value!==scenarioModes[scenario]){
  mode.value=scenarioModes[scenario];
  mode.dispatchEvent(new Event('change'));
 }
}
/* What the chosen doctrine and defence are, in a sentence each. The weight's fixed choices need no note. */
function syncDoctrineNote(){
 const note=document.querySelector('#landingDoctrineNote');if(!note)return;
 const dk=(document.querySelector('#landingDoctrine')       ) .value,fk=(document.querySelector('#landingDefence')       ) .value;
 const D=Simulation.landingDoctrines&&Simulation.landingDoctrines[dk];
 const F=Simulation.landingDefences&&Simulation.landingDefences[fk==='period'&&D?D.defence:fk];
 if(dk==='classic'){note.textContent='The first beach as it was built: six boat sections in three waves, a fleet\'s guns for the run in, and its own defence.';return;}
 note.textContent=(D?D.line:'A doctrine of any period, and a coast drawn to suit it: what is coming is in the first lines of the log.')+
  (F?' The defence: '+F.note:' The defence holds the beach as the landing\'s own time did.');
}
for(const id of ['#landingDoctrine','#landingDefence'])document.querySelector(id) .addEventListener('change',syncDoctrineNote);
layoutSelect.onchange=syncSetup;
scenarioSelect.onchange=syncSetup;
syncSetup();
/* Living 1b: the street's stage goes into the battle's settings with the rest of the form (outbreakStage, which
   horde-county.js reads for the House), whichever way the House is launched: the form, or the hub's quick start. */
if(typeof launchOperation==='function'){
 const launch=launchOperation;
 window.launchOperation=function(seed     ,auto     ,overrides     ){
  const o=overrides||{},st     =document.querySelector('#houseStage');
  if(st&&(o.scenario||scenarioSelect.value)==='house'&&o.outbreakStage==null)overrides={...o,outbreakStage:st.value};
  return launch(seed,auto,overrides);
 };
}

/* ---- field readout ----------------------------------------------------------------------- */

const hud=document.createElement('div');
hud.id='scenarioHud';
/* The readout is rewritten several times a second. Writing it straight into the panel would
   wipe the close control panels.js appends to every registered panel, so the live text lives
   in its own child and the panel itself is never emptied. */
const hudBody=document.createElement('div');
hudBody.className='hud-body';
hud.append(hudBody);
document.body.append(hud);
/* Whose words they are. Four files write into the body (the branches below, outbreak-ui.js, drill-fx.js and
   exercise-fx.js), each while its own battle is on, and none of them cleared it after: so a battle with nothing to say
   (the river, the lift, the trades, the stronghold) showed the last battle's words, a horde's clock over the lift that
   followed it, or an empty box. The body is stamped with the battle it was written in (Clear view 7.7); the readout
   shows this battle's words and nothing else, and only when there are some. */
let wroteFor     =null;
new MutationObserver(()=>{wroteFor=hudBody.firstChild?sim:null;}).observe(hudBody,{childList:true,characterData:true,subtree:true});
/* And at the launch itself, so the new battle's first frames do not carry the old words until the next tick. (A battle
   made some other way, a duel's replay or the gallery's, is caught by that tick.) */
if(typeof launchOperation==='function'){
 const launch=launchOperation;
 window.launchOperation=function(seed     ,auto     ,overrides     ){
  const r=launch(seed,auto,overrides);
  hudBody.textContent='';hud.style.display='none';
  return r;
 };
}
const css=document.createElement('style');
css.textContent=`
#scenarioHud{position:absolute;left:50%;transform:translateX(-50%);top:58px;z-index:20;
 font:11px/1.5 Arial,sans-serif;color:#dfe7e1;background:#1e2a2ccc;border:1px solid #47605e;
 border-radius:4px;padding:6px 12px;text-align:center;backdrop-filter:blur(4px);display:none;
 max-width:min(520px,90vw)}
#scenarioHud b{display:block;letter-spacing:.14em;font-size:9px;color:#9fb6ac}
#scenarioHud .bar{height:4px;background:#37474a;border-radius:2px;margin-top:5px;overflow:hidden}
#scenarioHud .bar i{display:block;height:100%;background:#9fc3a5}
#scenarioHud .bar i.red{background:#c58a6f}
`;
document.head.append(css);

/* What the mission panel should say while a scenario is running. modes-ui.js asks for this
   each tick instead of writing its own text, so the two never flicker against each other. */
window.CinderObjectiveText=()=>{
 if(sim.scenario==='uplink')return{title:'Erect and hold the relay',
  detail:Simulation.uplinkRules.target+' points · advantage released at three fifths'};
 if(sim.scenario==='house')return{title:'Reach the north stair',
  detail:'One man · '+Simulation.houseRules.magazines+' magazines · nine rooms'};
 if(sim.scenario==='duel')return{title:'One against one',
  detail:(Simulation.duelArms[sim.duelSet]||{}).note||''};
 if(sim.wheat)return{title:'Look at the farm across the wheat',
  detail:sim.wheat.label+' · the wheat '+sim.wheat.cropH.toFixed(2)+' m · a sniper told to wound and wait'};
 if(sim.scenario==='vip'&&sim.escort)return{title:'Get '+sim.escort.title+' out',
  detail:'Alive, to the extraction point on the far side · '+Math.round(sim.escort.length)+' m of route'};
 if(sim.scenario==='convoy'&&sim.escort)return{title:'Get the convoy through',
  detail:Simulation.escortModel.convoy.need+' of '+sim.escort.trucks.length+' lorries off the far side'};
 if(sim.landing){
  /* Factions 4.3: a longer beach has a draw to each company's sector. There is no calling it off (Hunters 4.2). */
  const n=sim.beachSectors||1;
  /* Shores 5.9: a generated coast's ways off it are its own — gaps, streets, gullies — and its cover its own. */
  const way=sim.beachExitWord?sim.beachExitWord():'draw',cover=sim.beachCoverName?sim.beachCoverName():'the sea wall';
  return n>1?{title:'Get ashore and take the '+way+'s',
   detail:Math.ceil(n/2)+' of the '+n+' '+way+'s and the whole of '+cover+' ours for '+Simulation.beachModel.hold+' s · '+sim.beachH+' m of beach'}:
   {title:'Get ashore and take the '+way,
   detail:'The '+way+' and one other objective ours for '+Simulation.beachModel.hold+' s · over when nobody is left ashore and nobody left to send'};
 }
 return null;
};

setInterval(()=>{
 if(wroteFor!==sim&&hudBody.firstChild)hudBody.textContent='';
 if(sim.landing&&sim.landingReport){
  const r=sim.landingReport();
  hud.style.display='block';
  const gun=r.gun?'<span style="color:#e0a58a">coastal gun firing</span>':'coastal gun silent';
  /* Shores 5.9: a landing of a doctrine says which, when its next wave is due on the beach by the table, what is ashore
     of its armour and aircraft, the coast and its tide, and the last thing the fire plan did. */
  const D=sim.doctrineReport?sim.doctrineReport():null,C=sim.coastReport?sim.coastReport():null;
  if(D){
   const h=Math.round(sim.time-(D.hour||50)),hh=(h<0?'H−':'H+')+Math.floor(Math.abs(h)/60)+':'+String(Math.abs(h)%60).padStart(2,'0');
   const esc=(s     )=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])       );
   hudBody.innerHTML='<b>'+esc(D.doctrine.toUpperCase())+' · '+hh+(D.next?' · NEXT ON THE BEACH IN '+D.next.in+' S':'')+'</b>'+
    r.ashore+' ashore · '+r.afloat+' afloat · '+r.down+' down of '+r.embarked+(r.sunk?' · '+r.sunk+' craft lost':'')+
    (D.vehicles||D.lost?' · armour '+D.vehicles+(D.lost?' ('+D.lost+' lost)':''):'')+(D.helis?' · '+D.helis+' helicopters up':'')+' · '+gun+
    ' · their reserve '+(r.reserve==='cut'?'cut off':r.reserve==='come'?'<span style="color:#e0a58a">has come</span>':'on its way')+
    (r.sectors>1?' · '+(sim.beachExitWord?sim.beachExitWord():'draw')+'s ours '+r.draws.filter((d     )=>d.owner===0&&!d.contested).length+' / '+r.sectors:'')+
    (r.held!=null?' · held '+r.held+' / '+Simulation.beachModel.hold+' s':'')+
    (C?'<br><span style="color:#9fb6ac">'+esc(C.label)+' · the tide '+esc(C.tide)+(C.rising?', rising':', falling')+' · '+esc(D.defence.toLowerCase())+(D.sea?' · '+esc(D.sea):'')+'</span>':'')+
    (D.fires&&D.fires[0]&&sim.time-D.fires[0].t<40?'<br><span style="color:#d8c08f">'+esc(D.fires[0].text)+'</span>':'')+
    '<div class="bar"><i class="'+(r.down>r.embarked*.45?'red':'')+'" style="width:'+Math.round(r.held!=null?r.held/Simulation.beachModel.hold*100:r.ashore/Math.max(1,r.embarked)*100)+'%"></i></div>';
   return;
  }
  hudBody.innerHTML='<b>THE LANDING'+(r.next!=null?' · NEXT WAVE IN '+r.next+' S':'')+'</b>'+
   r.ashore+' ashore · '+r.afloat+' afloat · '+r.down+' down of '+r.embarked+(r.sunk?' · '+r.sunk+' craft lost':'')+' · '+gun+
   ' · their reserve '+(r.reserve==='cut'?'cut off':r.reserve==='come'?'<span style="color:#e0a58a">has come</span>':'on its way')+
   (r.sectors>1?' · draws ours '+r.draws.filter((d     )=>d.owner===0&&!d.contested).length+' / '+r.sectors:'')+
   (r.held!=null?' · '+(r.sectors>1?'held ':'the draw held ')+r.held+' / '+Simulation.beachModel.hold+' s':'')+
   '<div class="bar"><i class="'+(r.down>r.embarked*.45?'red':'')+'" style="width:'+Math.round(r.held!=null?r.held/Simulation.beachModel.hold*100:r.ashore/Math.max(1,r.embarked)*100)+'%"></i></div>';
  return;
 }
 if(!sim.scenario){hud.style.display='none';return;}
 if(sim.scenario==='uplink'){
  const u=sim.uplink;
  const owner=u.owner<0?'UNCLAIMED':(window.sideLabel?sideLabel(u.owner):(u.owner?'RED':'BLUE'));
  hudBody.innerHTML='<b>UPLINK · '+owner+'</b>'+
   (u.built
    ?(window.sideLabel?sideLabel(0):(0?'RED':'BLUE'))+' '+Math.floor(u.score[0])+' / '+u.target+' · '+(window.sideLabel?sideLabel(1):(1?'RED':'BLUE'))+' '+Math.floor(u.score[1])+
     (u.capture>0?' · rewiring '+Math.round(u.capture/Simulation.uplinkRules.captureSeconds*100)+'%':'')+
     (u.advantage[0]||u.advantage[1]?' · advantage released':'')
    :'Mast '+Math.round(u.work*100)+'% built — get somebody onto the site')+
   '<div class="bar"><i class="'+(u.owner===1?'red':'')+'" style="width:'+
    Math.round((u.built?Math.max(u.score[0],u.score[1])/u.target:u.work)*100)+'%"></i></div>';
 }else if(sim.scenario==='house'){
  const man=sim.units[0];
  const rounds=man?man.reserveRounds+man.rounds:0;
  hudBody.innerHTML='<b>THE HOUSE</b>'+
   (man&&man.alive
    ?Math.round(dist(man,sim.houseExit))+' m to the stair · '+rounds+' rounds · '+
     sim.infectedAll().filter((u     )=>u.alive).length+' still standing'+
     (sim.inMelee&&sim.inMelee(man)?' · HAND TO HAND'+(Simulation.meleeLastLine&&Simulation.meleeLastLine(sim,man.id)?': '+Simulation.meleeLastLine(sim,man.id):''):'')
    :'He is down.')+
   '<div class="bar"><i style="width:'+Math.round(sim.capture*100)+'%"></i></div>';
 }else if((sim.scenario==='vip'||sim.scenario==='convoy')&&sim.escortReport){
  const r=sim.escortReport();
  if(!r){hudBody.innerHTML='';hud.style.display='none';return;}
  const call=(k     )=>k&&sim.squadCallsign?sim.squadCallsign(k):k||'—';
  hudBody.innerHTML=(r.kind==='vip'
   ?'<b>ESCORT · '+r.title.toUpperCase()+'</b>'+r.name+' · '+r.state+' · '+r.toGo+' m to go · close protection '+call(r.cp)
   :'<b>CONVOY</b>'+r.through+' of '+r.total+' through, '+r.need+' needed · '+r.lost+' lost'+(r.halted?' · '+r.halted+' halted':'')+' · '+r.toGo+' m to go')+
   '<div class="bar"><i class="'+(r.state==='WOUNDED'||r.state==='KILLED'?'red':'')+'" style="width:'+Math.round((sim.capture||0)*100)+'%"></i></div>';
 }else if(sim.scenario==='duel'){
  const [a,b]=sim.units;
  const name=(u     )=>u?(sim.ensurePerson(u).name+' · '+(u.duelArm||'')):'—';
  const state=(u     )=>!u?'':!u.alive?'DOWN':u.melee&&u.melee.grappledBy!=null?'HELD':
   Math.round((u.vitals?u.vitals.blood:1)*100)+'% blood';
  hudBody.innerHTML='<b>DUEL · '+(Simulation.duelArms[sim.duelSet]||{}).label+'</b>'+
   name(a)+' ('+state(a)+')  vs  '+name(b)+' ('+state(b)+')';
 }
 /* A scenario with no words of its own here shows what another file wrote for it this battle, or nothing. */
 hud.style.display=hudBody.firstChild?'block':'none';
},250);

/* ---- rendering ---------------------------------------------------------------------------- */

const previousAppend=typeof appendTacticalEntries==='function'?appendTacticalEntries:null;
if(previousAppend)appendTacticalEntries=function(entries     ){
 previousAppend(entries);
 if(sim.scenario==='uplink'&&sim.uplink){
  const u=sim.uplink;
  entries.push({depth:project(u.x,u.y).y,draw:()=>{
   ring(u.x,u.y,Simulation.uplinkRules.radius,u.owner<0?'#d9cf9a':u.owner?'#c98a6f':'#8fc3a6');
   ring(u.x,u.y,Simulation.uplinkRules.holdRadius,'#7f9a8f44');
   if(!u.built){
    plane(u.x,u.y,2.4,2.4,'#c9b87a33',.05);
    label(u.x,u.y-1.6,'RELAY SITE · '+Math.round(u.work*100)+'%','#d9cf9a',8);
   }else{
    label(u.x,u.y-3,'RELAY · '+(window.sideLabel?sideLabel(u.owner):(u.owner?'RED':'BLUE')),u.owner?'#c98a6f':'#8fc3a6',8);
   }
  }});
 }
 if(sim.scenario==='house'&&sim.houseExit){
  entries.push({depth:project(sim.houseExit.x,sim.houseExit.y).y,draw:()=>{
   ring(sim.houseExit.x,sim.houseExit.y,2.4,'#9fc3a5');
   label(sim.houseExit.x,sim.houseExit.y-1.6,'STAIR','#9fc3a5',8);
  }});
 }
 /* The escort: the way out, and who is being got out along it. The route is a plan, and goes with them. */
 if((sim.scenario==='vip'||sim.scenario==='convoy')&&sim.escort){
  const E=sim.escort;
  entries.push({depth:project(E.exit.x,E.exit.y).y,draw:()=>{
   ring(E.exit.x,E.exit.y,Simulation.escortModel[E.kind].exit,'#9fc3a5');
   label(E.exit.x,E.exit.y-2,'EXTRACTION','#9fc3a5',8);
   if(!window.CinderDisplay||window.CinderDisplay.on('plans')){
    let prev=project(E.route[0].x,E.route[0].y,.05);
    for(let i=1;i<E.route.length;i++){const next=project(E.route[i].x,E.route[i].y,.05);line(prev,next,'#9fc3a544',1,[2,5]);prev=next;}
   }
  }});
  const v=sim.escortPrincipal&&sim.escortPrincipal();
  if(v&&!v.dead&&!v.editorRemoved)entries.push({depth:project(v.x,v.y).y+1,draw:()=>{
   const D=drawnAt(v);ring(D.x,D.y,1.1,v.incapacitated?'#c98a6f':'#e3d59a');
   label(D.x,D.y-2.2,v.incapacitated?'VIP · WOUNDED':'VIP','#e3d59a',7);
  }});
  for(const t of sim.escortTrucks?sim.escortTrucks():[])if(t.hp>0&&!t.departed)entries.push({depth:project(t.x,t.y).y+1,draw:()=>{
   const D=drawnAt(t);label(D.x,D.y-3.2,t.squad+(t.state==='HALTED'?' · HALTED':''),'#d9cf9a',7);
  }});
 }
 /* A man in hand-to-hand is worth marking: at this scale two figures at arm's length are one
    smudge, and whether he is fighting or being held is the whole state of the scenario. */
 for(const u of sim.units){
  if(!u.alive||!u.melee||!sim.inMelee(u)||!visible(u))continue;
  entries.push({depth:project(u.x,u.y).y+1,draw:()=>{
   const held=u.melee.grappledBy!=null,D=drawnAt(u);
   ring(D.x,D.y,.85,held?'#c96f5f':'#e0c58a');
   label(D.x,D.y-1.5,held?'HELD':'CLOSE COMBAT',held?'#c96f5f':'#e0c58a',7);
  }});
 }
};

if(window.CinderPanels)window.CinderPanels.register({id:'scenarioHud',el:hud,label:'Scenario readout'});

// The version this build actually is, in the two places the interface prints one.
const strip=document.querySelector('.bottom-strip');
if(strip&&strip.lastElementChild)strip.lastElementChild.textContent='INDIVIDUALS 1.4';
const eyebrow=document.querySelector('#operationSetup .eyebrow');
if(eyebrow)eyebrow.textContent='INDIVIDUALS 1.4 / OPERATION GENERATOR';
})();
