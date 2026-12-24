/* GENERATED from src/ui-shell.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The navigation, composed after every feature has registered its panel.

   This program grew one control at a time. Each module that arrived brought its own button and
   put it wherever there was room, so by the time there were thirty of them the screen had a
   vertical list of thirty identical rows in no order at all, and finding FIRE SUPPORT meant
   reading the list. A list is not navigation. Navigation is knowing where a thing will be
   before you look for it.

   So the controls are now grouped by WHAT THEY ARE FOR, in the order a commander needs them:

     OPERATION   Start, restart, hand over to the planner, loop.
     CAMPAIGN    The war between the battles. One console, six screens, opened at the screen
                 you want rather than at a front page you then have to navigate out of.
     COMMAND     The things you use to fight the battle you are in: the net, supporting arms,
                 and what the officers think they are doing.
     THE MEN     Individuals, casualties, prisoners.
     MATERIEL    Stores, engineering, armour, and the sandbox.
     ANALYSIS    What happened, and what hit what.
     DISPLAY     Panels and layout.

   Each group collapses, the rail itself collapses to icons, and both remember what you did —
   because somebody running a long campaign wants the campaign group open and everything else
   shut, and somebody tuning a sandbox wants the opposite, and neither of them should have to
   arrange it twice.

   Everything below is composition. No control's behaviour is redefined here: the buttons the
   old modules own are moved rather than re-implemented, which is what keeps this file from
   becoming a second copy of the program that has to be kept in step with the first. */
(function(){
'use strict';
const q=(s     )=>document.querySelector(s), C=window.CinderCampaign;
document.body.classList.add('ui-shell');
const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href='ui.css';document.head.append(sheet);

/* ---- remembering the shape of it ---------------------------------------------------------- */

const KEY='cinderline.nav';
const state=(()=>{
 try{return JSON.parse(localStorage.getItem(KEY)       )||{};}catch(e){return{};}
})();
function remember(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}

/* ---- the top bar ---------------------------------------------------------------------------- */

const top=document.createElement('div');top.id='uiTop';
top.innerHTML='<button id="uiRailToggle" title="Collapse the control rail" aria-label="Collapse the control rail">☰</button>'+
 '<span class="ui-brand"><i>◈</i> CINDERLINE</span><span class="ui-sep"></span>'+
 '<div class="ui-clock"></div><div class="ui-state"></div>'+
 '<span class="ui-spacer"></span><div class="ui-globals"></div>';
document.body.append(top);
top.querySelector('.ui-clock') .append(q('#clock'));
top.querySelector('.ui-state') .append(q('#state'));
for(const id of ['audio','volume','radioButton','help'])
 if(q('#'+id))top.querySelector('.ui-globals') .append(q('#'+id));

const dock=document.createElement('nav');dock.id='uiDock';
dock.setAttribute('aria-label','Operation, campaign and panels');
document.body.append(dock);

q('#uiRailToggle').onclick=()=>{
 state.collapsed=!state.collapsed;
 document.body.classList.toggle('ui-rail-collapsed',!!state.collapsed);
 remember();
};
if(state.collapsed)document.body.classList.add('ui-rail-collapsed');

/* ---- groups --------------------------------------------------------------------------------- */

const groups=new Map();
function group(label     ,glyph     ,openByDefault      ){
 const wrap=document.createElement('div');wrap.className='ui-group-wrap';
 const head=document.createElement('button');
 head.type='button';head.className='ui-group';
 head.innerHTML='<span class="ui-glyph">'+glyph+'</span><span class="ui-group-label">'+label+
  '</span><span class="ui-caret">▾</span>';
 const body=document.createElement('div');body.className='ui-group-body';
 const open=state['g:'+label]===undefined?openByDefault!==false:!!state['g:'+label];
 wrap.classList.toggle('shut',!open);
 head.setAttribute('aria-expanded',String(open));
 head.onclick=()=>{
  const shut=wrap.classList.toggle('shut');
  state['g:'+label]=!shut;head.setAttribute('aria-expanded',String(!shut));remember();
 };
 wrap.append(head,body);dock.append(wrap);
 groups.set(label,body);
 return body;
}
function action(into     ,label     ,fn     ,key      ,glyph      ){
 const b=document.createElement('button');b.type='button';b.title=label+(key?' ('+key+')':'');
 b.setAttribute('aria-label',label);
 b.innerHTML='<span class="ui-dot">'+(glyph||'')+'</span><span class="ui-text">'+label+
  '</span><span class="ui-key">'+(key||'')+'</span>';
 b.onclick=fn;into.append(b);return b;
}
/* A button another module owns. Its text is written by that module — the autoplay control
   rewrites itself every frame — so it is moved rather than rebuilt, and the glyph it shows when
   the rail is collapsed has to come from an attribute this file can set once and a pseudo
   element the owning module cannot reach. */
function moveButton(into     ,id     ,label     ,key     ,glyph     ){
 const old=q('#'+id);if(!old)return null;
 old.classList.add('ui-native');old.dataset.label=label;
 if(glyph)old.dataset.glyph=glyph;
 old.title=label+(key?' ('+key+')':'');
 into.append(old);return old;
}

/* ---- OPERATION ------------------------------------------------------------------------------- */

const operations=group('OPERATION','◇');
moveButton(operations,'newOperation','New operation','','◇');
moveButton(operations,'autoplay','Autoplay','P','▶');
moveButton(operations,'loopRounds','Loop rounds','','↻');

/* ---- CAMPAIGN -------------------------------------------------------------------------------- */

/* Three groups, by the question each answers (Depth 2.6). THE CAMPAIGN: what happens this week, and
   what happened last week. THE COMPANY: what we are — the men, the stores, the works, the
   headquarters. THE DEPOT: where the men come from. Fifteen rows in one list was a list. */
const campaignGroup=group('THE CAMPAIGN','⌗');
const openConsole=(which     )=>{
 if(window.CinderCampaignUI)window.CinderCampaignUI.open(which);
};
const campaignButton=action(campaignGroup,'This week',()=>openConsole('brief'),'⇧C','◈');
action(campaignGroup,'The front',()=>openConsole('front'),'','▦');
action(campaignGroup,'Debrief',()=>openConsole('debrief'),'','✎');
action(campaignGroup,'Intelligence',()=>openConsole('intel'),'','◐');
action(campaignGroup,'Hold the line',()=>{
 if(window.CinderCampaignUI){window.CinderCampaignUI.open('brief');q('#ccHold')?.click();}
},'','◌');
/* Every campaign kept, and a week to go back to (Saves 5.0). */
action(campaignGroup,'Saves',()=>openConsole('saves'),'','⎙');
const companyGroup=group('THE COMPANY','⋀',false);
/* Every man in the formation in one list, his file, and a drill to put him through (personnel-ui.js). */
const personnel=(opts      )=>{if(window.CinderPersonnelUI)CinderPersonnelUI.open(opts||{view:'men'});};
action(companyGroup,'Personnel',()=>personnel(),'','☷');
/* Every person the game knows, as a database: the query bar, compare, the chart and CSV (personnel-db-ui.js, 6.3.3). */
action(companyGroup,'Personnel database',()=>personnel({view:'db'}),'','⌕');
action(companyGroup,'Special operations',()=>{if(window.CinderSpecOpsUI)CinderSpecOpsUI.open('detachments');},'','✦');
action(companyGroup,'The cage',()=>{if(window.CinderCageUI)CinderCageUI.open();},'','◎');
action(companyGroup,'Order of battle',()=>openConsole('orbat'),'','⋀');
action(companyGroup,'The roll',()=>openConsole('roll'),'','†');
action(companyGroup,'Stores',()=>openConsole('stores'),'','▤');
action(companyGroup,'Works',()=>openConsole('works'),'','⌂');
action(companyGroup,'Transport',()=>openConsole('transport'),'','⇄');
action(companyGroup,'Hospital',()=>openConsole('hospital'),'','+');
action(companyGroup,'Honours',()=>openConsole('honours'),'','❦');
/* The base itself, on the ground (Headquarters 4.9, places-ui.js); the old plan when it is not loaded. */
action(companyGroup,'Headquarters',()=>{
 if(window.CinderPlaces)CinderPlaces.open('base');
 else if(window.CinderHQUI)CinderHQUI.open();
},'H','▣');
/* The depot. Its own screens, and the only place in the program where you can watch a man who is
   not yet a soldier — or watch him fight, on the course's exercises. */
const depot=(which     )=>{if(window.CinderAcademyUI)CinderAcademyUI.open(which);};
const depotGroup=group('THE DEPOT','◘',false);
/* This week first (Honours 2.8): moving the depot's week on and seeing what it did are one screen, and
   the two rows that change without being looked at say so. */
const depotWeek=action(depotGroup,'This week',()=>depot('week'),'⇧D','◘');
action(depotGroup,'Classes',()=>depot('classes'),'','◫');
action(depotGroup,'Depot Cup',()=>depot('cup'),'','♜');
action(depotGroup,'Exercises',()=>depot('exercises'),'','⚔');
action(depotGroup,'Drills',()=>personnel({view:'book'}),'','◎');
action(depotGroup,'The board',()=>depot('board'),'','✦');
const depotOps=action(depotGroup,'Special operations',()=>depot('program'),'','✧');
action(depotGroup,'The grounds',()=>depot('depot'),'','▦');
setInterval(()=>{
 const u=window.CinderAcademyUI&&CinderAcademyUI.unseen?CinderAcademyUI.unseen():null;
 depotWeek.classList.toggle('ui-new',!!(u&&u.week));
 depotOps.classList.toggle('ui-new',!!(u&&u.news));
 depotOps.dataset.count=u&&u.news?String(Math.min(9,u.news)):'';
},1500);

/* ---- panels, by what they are for ------------------------------------------------------------ */

const PANELS=[
 ['COMMAND','✦',[
  ['comms','Comms','K'],
  ['support','Fire support','J'],
  ['commandView','Officer plans','']
 ]],
 /* The armies (Colours 4.4): who is fighting, and over them the drones. The book and the opposing forces are
    below the panels. */
 ['THE ARMIES','⚑',[
  ['armies','This battle\'s armies',''],
  ['drones','Drones','']
 ]],
 ['THE MEN','⋀',[
  ['unitInfo','Person / equipment',''],
  ['casualties','Casualties',''],
  ['recovery','Recovery ★','*'],
  ['hunters','Hunters ◎',''],
  ['prisoners','Prisoners','']
 ]],
 ['MATERIEL','▤',[
  ['economy','Logistics',''],
  ['fieldTools','Fieldcraft',''],
  ['armor','Armor',''],
  ['sandbox','Sandbox lab','']
 ]],
 ['ANALYSIS','◑',[
  ['battleStats','Battle statistics',''],
  ['fieldInspector','Impact inspector','']
 ]]
];
const panelIds=PANELS.flatMap(([,,list]     )=>list.map(([id]     )=>id));
const panelButtons       =[];

function showPanel(id     ){
 const entries=CinderPanels.entries(),entry=entries.find((e     )=>e.id===id);
 if(!entry)return;
 const visible=!entry.el.classList.contains('ui-dismissed')&&
  !entry.el.classList.contains('hidden')&&getComputedStyle(entry.el).display!=='none';
 for(const other of panelIds)CinderPanels.set(other,false);
 if(!visible){entry.el.classList.remove('hidden');CinderPanels.set(id,true);}
}
for(const [label,glyph,list] of PANELS){
 const body=group(label,glyph,label==='COMMAND');
 for(const [id,name,key] of list)
  panelButtons.push([id,action(body,name,()=>showPanel(id),key)]);
 if(label==='THE ARMIES'){
  action(body,'Army book',()=>window.CinderColours&&CinderColours.openBook(),'','⚑');
  action(body,'Opposing forces',()=>window.CinderColours&&CinderColours.showOpfor(true),'','⚔');
  action(body,'The Vir',()=>window.CinderColours&&CinderColours.openBook('vir'),'','≈');
 }
}

/* ---- DISPLAY ---------------------------------------------------------------------------------- */

const display=group('DISPLAY','▣',false);
moveButton(display,'panelsBtn','All panels','Shift-U','▤');
action(display,'Reset layout',()=>CinderPanelDrag.resetAll());

// Keep the old header in the DOM: older modules still own its controls and state.
q('header').style.display='none';
q('.right-stack').append(q('.mission'));
const keep=new Set(['mission','minimap','reports','command','viewTools','orderHint','scenarioHud']);
for(const e of CinderPanels.entries())if(!keep.has(e.id))CinderPanels.set(e.id,false);

/* ---- the operation setup screen ---------------------------------------------------------------- */

const mode=q('#gameMode');
for(const [key,label] of [['trench','Trench · lines fought for bay by bay'],['fortress','Fortress · build and defend'],['hq','Command Post · find their HQ, keep yours']])
 mode.add(new Option(label,key));
q('#forceSize').closest('label').insertAdjacentHTML('afterend',
 '<label class="setup-label">STARTING SURVIVORS<input id="survivors" type="number" min="1" max="24" value="6"></label>'+
 '<label class="setup-label">DEFENDING GARRISON<input id="garrison" type="number" min="3" max="40" value="14"></label>'+
 '<label class="setup-label">WAVES TO SURVIVE<input id="waves" type="number" min="1" max="200" value="10"></label>');
q('#battleWeather').closest('label').insertAdjacentHTML('beforebegin',
 '<label class="setup-label">BIOME<select id="biome"><option value="auto">Seeded terrain</option>'+
 Object.entries     (Simulation.biomes).map(([key,b])=>'<option value="'+key+'">'+(b.label||key)+'</option>').join('')+
 '</select></label>'+
 /* Living ground: the month (season.js). Left to the seed, a day inside the biome's months; a month with the biome left
    to the seed chooses the biome the month has. */
 '<label class="setup-label">SEASON<select id="season"><option value="auto">Seeded by the ground</option>'+
 ['January','February','March','April','May','June','July','August','September','October','November','December'].map((m,i)=>'<option value="'+(i+1)+'">'+m+'</option>').join('')+
 '</select></label>'+
 /* Hunters 4.2: country, not only towns (country.js). */
 '<label class="setup-label">GROUND<select id="country"><option value="auto">Seeded: a town, or the country</option><option value="off">A town</option>'+
 ['TREE BELTS','HEDGEROWS','FOREST','BALKA','GREEN ZONE','RIDGE'].map(k=>'<option value="'+k+'">'+k.charAt(0)+k.slice(1).toLowerCase()+'</option>').join('')+
 '</select></label>'+
 '<label class="setup-label">ACCIDENTAL FIRES<select id="fires"><option value="rare">Very rare</option><option value="normal">Normal</option><option value="off">Off</option></select></label>');
/* Factions 4.3: the two armies, and how many drones are over the fight. */
{
 const FL=Simulation.factionList?Simulation.factionList():[];
 const opts=(v     )=>FL.map((f     )=>'<option value="'+f.key+'"'+(f.key===v?' selected':'')+'>'+f.name+'</option>').join('');
 /* Your army by default (Colours 4.4): the one you chose, against its usual enemy. */
 const yours=(()=>{try{const k=localStorage.getItem('cinderline.army');return FL.some((f     )=>f.key===k)?k:'coalition';}catch(e){return'coalition';}})();
 q('#battleWeather').closest('label').insertAdjacentHTML('beforebegin',
  '<label class="setup-label">YOUR ARMY<select id="factionBlue">'+opts(yours)+'</select></label>'+
  '<label class="setup-label">AGAINST<select id="factionRed">'+opts(yours==='federation'?'coalition':'federation')+'</select></label>'+
  '<div id="factionNote" class="setup-note"></div>'+
  '<label class="setup-label">DRONES<select id="drones"><option value="0">None</option><option value="1" selected>A few: reconnaissance overhead</option>'+
  '<option value="2">Many: reconnaissance, droppers and FPVs</option><option value="3">Saturated: the sky is full of them</option></select></label>'+
  '<div id="dronesNote" class="setup-note"></div>'+
  /* Shot at 7.331: the halters (halter.ts) had a setting and nothing that wrote it. Left at the first choice the
     setting stays unset, and the Foundry's own year decides, as before. */
  '<label class="setup-label">HALTERS<select id="halters"><option value="" selected>As the Foundry’s year has them</option><option value="0">None</option>'+
  '<option value="1">A few: packs of up to four</option><option value="2">Many: packs of up to six</option><option value="3">Thick: packs of up to ten</option></select></label>'+
  '<div id="haltersNote" class="setup-note"></div>');
 const say=()=>{
  const a=FL.find((f     )=>f.key===q('#factionBlue').value),b=FL.find((f     )=>f.key===q('#factionRed').value);
  q('#factionNote').textContent=(a?a.name+': '+a.line:'')+(b?'  Against '+b.name+': '+b.line:'');
  const d=+q('#drones').value;
  q('#dronesNote').textContent=['No drones on either side.','A few reconnaissance quadcopters overhead: they find men for the guns and the mortars.',
   'Reconnaissance, quadcopters that drop grenades, and FPV strike drones. Men hide from the sky.',
   'Every side has drones up all the time. Nothing moves in the open for long.'][d]||'';
  const h=q('#halters').value;
  q('#haltersNote').textContent=h===''?'The Foundry sends halters where its year has them: none in year one. No other army has any.':
   h==='0'?'No halters, whatever the year.':
   'The enemy sends halters, whoever he is: drones that settle on a man’s head and take him. '+['','One for every seventh man','One for every fifth man','One for every third man'][+h]+', in packs.';
 };
 for(const id of ['factionBlue','factionRed','drones','halters'])q('#'+id).addEventListener('change',say);
 say();
 /* The Foundry 7.0.20: each side its own size, and a battle against the Foundry set in a year of the war, with
    everything the year decides open to change by hand (machines-era.js). The controls only; what they mean is
    S.foundryEra's, and the note under them is that function's own answer for what is set. */
 const sizes='<option value="">As the force size</option>'+[1,2,3,4,5,6,8,9,10,12,16,20,24,32,48,60,64].map(n=>'<option value="'+n+'">'+n+
  (n===1?' section':' sections')+(n===3?' · a platoon':n===9?' · a company':n===32?' · a battalion':'')+'</option>').join('');
 const pctBox=(id     )=>'<input id="'+id+'" type="number" min="0" max="100" step="1">';
 q('#dronesNote').insertAdjacentHTML('afterend',
  '<label class="setup-label">SECTIONS, YOUR SIDE<select id="squadsBlue">'+sizes+'</select></label>'+
  '<label class="setup-label">SECTIONS, THEIRS<select id="squadsRed">'+sizes+'</select></label>'+
  '<div id="sidesNote" class="setup-note"></div>'+
  '<div id="foundryBox" class="fy-box" hidden>'+
   /* Its count in frames: a section of frames is six to eight of them, too coarse for a few against a company. */
   '<label class="setup-label">HOW MANY FRAMES <span>(1 to 48; blank, as many as its sections hold)</span>'+
    '<input id="foundryFrames" type="number" min="1" max="48" step="1" placeholder="as its sections"></label>'+
   '<label class="setup-label">THE YEAR OF THE WAR<select id="foundryYear">'+
    '<option value="one">Year one · the treaty frames come over the water</option>'+
    '<option value="four" selected>Year four · the works’ own frames</option>'+
    '<option value="nine">Year nine · the Hounds</option></select></label>'+
   '<div id="foundryYearNote" class="setup-note"></div>'+
   '<label class="setup-label">THE FOUNDRY’S SERIES <span>(percent, taken as shares of their total)</span>'+
    '<span class="fy-mix"><span>S3</span>'+pctBox('foundryS3')+'<span>S5</span>'+pctBox('foundryS5')+'<span>S7</span>'+pctBox('foundryS7')+'</span></label>'+
   '<label class="setup-label">HOUNDS <span>(percent of the S7s)</span>'+pctBox('foundryHounds')+'</label>'+
   '<label class="setup-label">THE WORKS’ OWN GUNS <span>(percent of the frames; the rest carry men’s)</span>'+pctBox('foundryOwnGuns')+'</label>'+
   '<div id="menBox">'+
    '<div id="menHead" class="fy-head"></div>'+
    '<label class="setup-label">ARMOUR-PIERCING ROUNDS<select id="menAp"><option value="none">None: ball</option>'+
     '<option value="support">For the machine guns, marksmen and snipers</option><option value="all">In every 7.62 and .338</option></select></label>'+
    '<label class="setup-label">12.7 MM RIFLES<select id="menAmr"><option value="none">None</option>'+
     '<option value="platoon">One a platoon</option><option value="section">One a section</option></select></label>'+
    '<label class="setup-label">THEIR 12.7 ROUNDS<select id="menApHeavy"><option value="false">Ball</option>'+
     '<option value="true">Incendiary and tungsten darts (API, SLAP)</option></select></label>'+
    '<label class="setup-label">TAUGHT WHERE TO SHOOT A FRAME <span>(percent of the men)</span>'+pctBox('menTaught')+'</label>'+
   '</div>'+
   '<div id="foundryNote" class="setup-note"></div>'+
  '</div>');
 const fyStyle=document.createElement('style');
 fyStyle.textContent='#operationSetup .fy-mix{display:flex;gap:6px;align-items:center;margin-top:4px;text-transform:none;letter-spacing:0}'+
  '#operationSetup .fy-mix input{width:4.4em;margin-top:0}'+
  '#operationSetup .fy-head{margin:12px 0 0;padding-top:8px;border-top:1px dotted var(--ui-line,#c3cfc8);font:600 var(--ui-xs,9px)/1.3 var(--ui-font,sans-serif);letter-spacing:.14em;color:var(--ui-ink-4,#8a979c)}';
 document.head.append(fyStyle);
}
const notes     ={hq:'Each side’s headquarters team sets up a command post in a building or a dug-in pit: radio station, mast, command table, generator and battle-management computers, each doing a real job. Every transmission gives their direction finders a bearing, a mast is seen on the skyline, a generator is heard. Find their command post and overrun it, or kill their commander and operations officer; keep yours alive by guarding it, keeping radio discipline and moving it. The Command Post panel runs your own: radio discipline, the mast, and moving it.',skirmish:'Capture three sectors. Both sides share the same tactical AI; the profile control chooses the planner.',economy:'Two squads and a carrier per side. Build facilities and bring reinforcements and ammunition in by truck.',survival:'A small, configurable survivor group. No troop or armor purchases; supplies and defenses remain available. Infected arrive in escalating waves.',sandbox:'Place infantry, opposing tanks, trucks and cover, then run the simulation.',trench:'Two trench systems — front, support and reserve lines each — across a cratered no man’s land. Both sides attack behind barrages and counter-attack what they lose; inside a trench it is fought bay by bay with grenades. Take their reserve line to win. The garrison figure is men per side.',fortress:'A fixed garrison defends the keep. Use Fieldcraft to build defenses with supplies earned between waves. No reinforcements.'};
mode.onchange=null;
const oldParagraph=q('#operationSetup .brief>p:last-of-type');if(oldParagraph)oldParagraph.remove();
let lastMode=mode.value;
function configure(){
 const m=mode.value,sv=q('#scenario').value,scenario=sv!=='none',siege=['trench','fortress'].includes(m);
 /* An escort is fought on a generated district at the chosen force size: only the authored ground is off. */
 const district=!!(window.CinderScenarioOnDistrict&&window.CinderScenarioOnDistrict(sv));
 q('#modeDescription').textContent=notes[m]||'';
 q('#sandboxEnvironmentLabel').style.display=m==='sandbox'?'block':'none';
 if(m!==lastMode){if(m==='fortress'){q('#garrison').value=12;q('#waves').value=12;}if(m==='trench')q('#garrison').value=35;q('#garrison').parentElement.firstChild.textContent=m==='trench'?'MEN PER SIDE':'DEFENDING GARRISON';if(m==='hq'&&q('#mapSize'))q('#mapSize').value='360';if(m==='survival')q('#waves').value=10;lastMode=m;}
 for(const [id,show] of [['survivors',m==='survival'&&!scenario],['garrison',siege&&!scenario],['waves',['survival','fortress'].includes(m)&&!scenario]]){
  const el=q('#'+id);el.disabled=!show;el.closest('label').hidden=!show;
 }
 for(const id of ['forceSize','airborneHeld','mapSize','compactLayout']){const el=q('#'+id);if(!el)continue;el.disabled=(scenario&&!(district&&id!=='compactLayout')&&!(sv==='landing'&&id==='forceSize'))||siege||((id==='forceSize'||id==='airborneHeld')&&['economy','survival','sandbox'].includes(m))||(id==='compactLayout'&&m!=='skirmish');}
 if(m!=='skirmish')q('#compactLayout').value='';
 // A siege owns its map. Switching to one clears incompatible authored content.
 if(siege){q('#compactLayout').value='';q('#scenario').value='none';q('#scenario').disabled=true;}else q('#scenario').disabled=false;
}
mode.addEventListener('change',configure);q('#scenario').addEventListener('change',configure);q('#compactLayout').addEventListener('change',configure);
const brief=q('#operationSetup .brief'),head=document.createElement('div'),body=document.createElement('div'),foot=document.createElement('div');
head.className='setup-head';body.className='setup-body';foot.className='setup-foot';
head.innerHTML='<div class="eyebrow">OPERATION GENERATOR</div><h2>Choose the ground. Set the stakes.</h2><p>Command a force or observe both sides. Every battle uses a replayable seed. For a war rather than a battle, open the campaign console.</p>';
function section(title     ,ids     ){const el=document.createElement('section');el.className='setup-section';el.innerHTML='<h3>'+title+'</h3>';for(const id of ids){const control=q('#'+id);if(control)el.append(control.matches('input,select')?control.closest('label'):control);}body.append(el);}
section('01 / MISSION',['gameMode','modeDescription','scenario','scenarioNote','duelArms','landingPrep','landingScale','landingCoast','landingDoctrine','landingDefence','landingWeight','landingDoctrineNote','forceSize','airborneHeld','survivors','garrison','waves']);
section('02 / GROUND',['compactLayout','groundNote','mapSize','sandboxEnvironment','biome','season','country','battleSeed']);
section('03 / CONDITIONS',['timeOfDay','battleWeather','battleNight','battleLighting','fires','fireSupport','supportNote','aewStation','aewNote','aiProfile','firePlan','firePlanNote']);
section('04 / FORCES',['factionBlue','factionRed','factionNote','drones','dronesNote','halters','haltersNote','hfKit','squadsBlue','squadsRed','sidesNote','foundryBox']);
for(const id of ['launchAuto','launchManual','cancelSetup'])foot.append(q('#'+id));{const box=q('#autoplayAlways');if(box)foot.prepend(box.closest('label'));}
// Preserve any extension control not known to this composer.
for(const label of [...brief.querySelectorAll('label')])body.lastElementChild .append(label);
brief.replaceChildren(head,body,foot);configure();
/* The Foundry 7.0.20: the sides' sizes, the year of the war and the men's answer to the frames, from the form into the
   battle's settings. Choosing a year fills every control under it with that year's; a control changed after that is
   marked as set by hand and is the only kind written, so the settings say exactly what was chosen and the year
   (machines-era.js) supplies the rest. */
{
 const SIM=()=>window.CinderSim&&CinderSim.Simulation;
 const HAND=['foundryS3','foundryS5','foundryS7','foundryHounds','foundryOwnGuns','menAp','menAmr','menApHeavy','menTaught'];
 const MEN=['menAp','menAmr','menApHeavy','menTaught'];
 const HANDNAME     ={foundryMix:'the series',foundryHounds:'the Hounds',foundryOwnGuns:'the guns',ap:'AP',amr:'the 12.7 rifles',apHeavy:'their 12.7 rounds',taught:'the teaching'};
 const sides=()=>[q('#factionBlue').value,q('#factionRed').value];
 const nameOf=(k     )=>{const F=SIM()&&SIM().factions&&SIM().factions[k];return F?F.name:k;};
 const YEAR     ={
  one:'The treaty frames come over the water: S3s carrying the rifles and machine guns they were built to use, a few S5s, no Hounds and no plasma yet. The men have ball, a .338 or two and the rockets, and nobody knows where to shoot one; the head works, by luck, because the treaty frames keep their brains there.',
  four:'The works’ own frames: S3s and S5s half and half, the Lance on most of the S5s and some of the S3s, the first Hounds, and a head shot no longer kills. The men have AP for the machine guns and marksmen, an M107 a platoon, and the knees and the eyes drilled into the trained men.',
  nine:'The Hounds: S5s and S7s, a third of the works on four legs, the Lance on two frames in three (launchers, M-6s and Spikes on the rest), thick joint housings, the mind at its sharpest. The men have AP in every 7.62 and .338, an M107 a section with API and SLAP, and every trained man shoots joints.'};
 /* Only a generated skirmish is sized by side; everything else sizes itself (machines-era.js). */
 const sizable=()=>q('#gameMode').value==='skirmish'&&(q('#scenario')?.value||'none')==='none'&&!q('#compactLayout')?.value;
 /* The year and the men's answer are a column of their own beside 04 / FORCES, shown only for a battle against the
    Foundry: under the armies they made one column twice the height of the rest of the form. Moved here, after the
    composer has swept the extension controls into FORCES, so none of them is hidden with it. */
 const fySec=document.createElement('section');fySec.className='setup-section';fySec.id='foundrySection';
 {const box=q('#foundryBox');fySec.innerHTML='<h3>04 / FORCES · THE FOUNDRY</h3>';box.hidden=false;fySec.append(box);body.append(fySec);}
 function fill(){
  const M=SIM()&&SIM().foundryEraModel;if(!M)return;
  const Y=M.years[q('#foundryYear').value]||M.years[M.standard];
  const set=(id     ,v     )=>{const c=q('#'+id);c.value=String(v);delete c.dataset.hand;};
  set('foundryS3',Math.round(Y.mix[3]*100));set('foundryS5',Math.round(Y.mix[5]*100));set('foundryS7',Math.round(Y.mix[7]*100));
  set('foundryHounds',Math.round(Y.hounds*100));set('foundryOwnGuns',Math.round(Y.ownGuns*100));
  set('menAp',Y.men.ap);set('menAmr',Y.men.amr);set('menApHeavy',String(Y.men.apHeavy));set('menTaught',Math.round(Y.men.taught*100));
 }
 function formSettings(){
  const out     ={};
  for(const id of ['squadsBlue','squadsRed']){const c=q('#'+id);if(c&&!c.disabled&&c.value)out[id]=Number(c.value);}
  const [b,r]=sides(),isF=[b==='machines',r==='machines'];
  if(!isF[0]&&!isF[1])return out;
  {const c=q('#foundryFrames');if(c&&!c.disabled&&c.value!==''&&Number(c.value)>=1)out.foundryFrames=Math.min(48,Math.round(Number(c.value)));}
  out.foundryYear=q('#foundryYear').value;
  const hand=(id     )=>{const c=q('#'+id);return c&&c.dataset.hand&&!c.disabled&&c.value!==''?c.value:null;};
  if(hand('foundryS3')!=null||hand('foundryS5')!=null||hand('foundryS7')!=null)
   out.foundryMix={s3:+q('#foundryS3').value||0,s5:+q('#foundryS5').value||0,s7:+q('#foundryS7').value||0};
  if(hand('foundryHounds')!=null)out.foundryHounds=+hand('foundryHounds');
  if(hand('foundryOwnGuns')!=null)out.foundryOwnGuns=+hand('foundryOwnGuns');
  if(isF[0]!==isF[1]){
   const m     ={};
   if(hand('menAp')!=null)m.ap=hand('menAp');
   if(hand('menAmr')!=null)m.amr=hand('menAmr');
   if(hand('menApHeavy')!=null)m.apHeavy=hand('menApHeavy')==='true';
   if(hand('menTaught')!=null)m.taught=+hand('menTaught');
   if(Object.keys(m).length)out.menKit={[isF[0]?1:0]:m};
  }
  return out;
 }
 function notes(){
  const [b,r]=sides(),isF=[b==='machines',r==='machines'],any=isF[0]||isF[1];
  const menTeam=isF[0]!==isF[1]?(isF[0]?1:0):null;
  const can=sizable();
  for(const id of ['squadsBlue','squadsRed'])q('#'+id).disabled=!can;
  const sb=q('#squadsBlue').value,sr=q('#squadsRed').value;
  /* A Foundry side counted in frames is that many frames, in the fewest sections that hold them unless its sections are set. */
  const fc=any&&q('#foundryFrames').value!==''?Math.max(1,Math.min(48,Math.round(+q('#foundryFrames').value)))+' frames':'';
  const said=(v     ,f     )=>f&&fc?fc+(v?' in '+v+(v==='1'?' section':' sections'):''):v||'the force size';
  q('#sidesNote').textContent=can?'Each side its own number of sections: a few frames against a company was the war’s usual shape.'+
   (sb||sr||fc?' Yours: '+said(sb,isF[0])+'; theirs: '+said(sr,isF[1])+'.':''):'This mission or ground sizes both sides itself.';
  fySec.hidden=!any;
  for(const id of ['foundryYear',...HAND])q('#'+id).disabled=!any||(MEN.includes(id)&&menTeam==null);
  q('#foundryFrames').disabled=!any||!can;
  q('#menBox').hidden=menTeam==null;
  if(!any)return;
  const S=SIM();if(!S||!S.foundryEraFrom)return;
  q('#foundryYearNote').textContent=YEAR[q('#foundryYear').value]||'';
  q('#menHead').textContent=menTeam==null?'':'THEIR ANSWER: '+nameOf(sides()[menTeam]).toUpperCase();
  /* What the battle will make of it, in the battle's own words (S.foundryEraFrom is what S.foundryEra resolves). */
  const E=S.foundryEraFrom({factions:[b,r],...formSettings()});
  const of20=(x     )=>{const n=Math.round(x*20);return n||(x>0?'under one':0);};
  const pc=(x     )=>Math.round(x*100)+'%';
  const series=[3,5,7].filter(k=>E.mix[k]>0).map(k=>of20(E.mix[k])+' S'+k).join(', ');
  const lines=['Of every twenty frames: '+series+(E.mix[7]>0?'; '+(E.hounds>0?pc(E.hounds)+' of the S7s on four legs':'no Hounds'):'')+'.',
   pc(E.ownGuns)+' carry the works’ own guns'+(E.plasma?'':' (no Lance yet)')+'; the rest carry men’s.'];
  /* The count, and the sections the battle will spread it through (machines-era.js's own sizing). */
  if(E.frames!=null){
   const Z=S.foundrySizingOf?S.foundrySizingOf({mode:q('#gameMode').value,scenario:q('#scenario')?.value||'none',
    compactLayout:q('#compactLayout')?.value||'',squads:+q('#forceSize').value||4,factions:[b,r],...formSettings()}):null;
   const k=Z?Z.want[isF[1]?1:0]:null;
   lines.unshift(E.frames+(E.frames===1?' frame':' frames')+(k?', spread through '+(k===1?'one section':k+' sections')+(k*8<E.frames?', which hold at most '+k*8:''):'')+'.');
  }
  if(menTeam!=null){
   const m=E.men[menTeam];
   lines.push(nameOf(sides()[menTeam])+': '+({none:'ball',support:'AP for the machine guns, marksmen and snipers',all:'AP in every 7.62 and .338'}       )[m.ap]+'; '+
    ({none:'no 12.7 mm rifles',platoon:'an M107 a platoon',section:'an M107 a section'}       )[m.amr]+(m.amr!=='none'?(m.apHeavy?' with API and SLAP':' with ball'):'')+'; '+
    (m.taught>0?pc(m.taught)+' taught the knees, the optics and the elbows':'nobody taught where to shoot one')+'.');
  }
  const byHand=E.hand.filter((k     )=>k!=='foundryYear'&&k!=='foundryFrames').map((k     )=>HANDNAME[k.split('.').pop()]||k);
  if(byHand.length)lines.push('Set by hand: '+byHand.join(', ')+'.');
  q('#foundryNote').textContent=lines.join(' ');
 }
 q('#foundryYear').addEventListener('change',()=>{fill();notes();});
 for(const id of HAND)for(const ev of ['input','change'])q('#'+id).addEventListener(ev,()=>{q('#'+id).dataset.hand='1';notes();});
 for(const ev of ['input','change'])q('#foundryFrames').addEventListener(ev,notes);
 for(const id of ['factionBlue','factionRed','squadsBlue','squadsRed','gameMode','scenario','compactLayout'])q('#'+id)?.addEventListener('change',notes);
 fill();notes();
 /* Into the battle. A launch that brings its own size or its own armies is another screen's battle (a drill, the
    campaign, a restart, which carries the last battle's settings whole): the form's sizes or its Foundry are not part
    of it. Everything else launched from the form or the Play screen reads them. */
 const launch=window.launchOperation;
 if(typeof launch==='function'){
  window.launchOperation=function(seed     ,auto     ,overrides     ){
   const o=overrides||{},f     =formSettings();
   if('squads' in o){delete f.squadsBlue;delete f.squadsRed;delete f.foundryFrames;}
   if('factions' in o||'factionBlue' in o||'factionRed' in o)for(const k of ['foundryYear','foundryMix','foundryHounds','foundryOwnGuns','foundryFrames','menKit'])delete f[k];
   return launch.call(this,seed,auto,{...f,...o});
  };
 }
 window.CinderFoundryForm={settings:formSettings,fill,notes};
}
setupPanel.setAttribute('role','dialog');setupPanel.setAttribute('aria-label','New operation');setupPanel.setAttribute('aria-modal','true');
let wasPaused=true;
newBtn.onclick=()=>{wasPaused=paused;paused=true;setupPanel.classList.remove('hidden');q('#gameMode').focus();sync();};
q('#cancelSetup').onclick=()=>{setupPanel.classList.add('hidden');paused=wasPaused;sync();};

/* ---- the campaign, which now has a console of its own -------------------------------------------- */

const UI=()=>window.CinderCampaignUI;
q('#again').onclick=()=>{
 if(sim.campaign&&UI()){UI().open('brief');q('#result').classList.add('hidden');}
 else launchOperation(freshSeed(),true);
};
q('#restart').onclick=()=>{
 if(sim.campaign&&UI())UI().deploy();
 else launchOperation(sim.operationSeed,!!sim.autoplay,{...Simulation.settings});
};
loopBtn.addEventListener('click',()=>{if(sim.campaign){loopRounds=false;loopBtn.textContent='LOOP OFF';}});

/* ---- live readout --------------------------------------------------------------------------------- */

const status=document.createElement('div');status.id='uiStatus';document.body.append(status);
const statistics=document.createElement('div');statistics.id='battleStats';
statistics.className='tactical-panel ui-dismissed';
statistics.innerHTML='<b>BATTLE STATISTICS</b><div id="battleStatsBody"></div>';
document.body.append(statistics);
CinderPanels.register({id:'battleStats',el:statistics,label:'Battle statistics'});
CinderPanels.set('battleStats',false);

let lastRoster='';
setInterval(()=>{
 for(const [id,b] of panelButtons){
  const e=CinderPanels.entries().find((e     )=>e.id===id);
  const on=e&&!e.el.classList.contains('ui-dismissed')&&!e.el.classList.contains('hidden')&&
   getComputedStyle(e.el).display!=='none';
  b.classList.toggle('on',!!on);b.setAttribute('aria-pressed',String(!!on));
  b.disabled=!e||(id==='sandbox'&&sim.mode!=='sandbox')||
   (id==='economy'&&(!['economy','survival'].includes(sim.mode)||!!sim.scenario));
 }
 campaignButton.classList.toggle('on',!!sim.campaign);
 for(const option of q('#buyChoice').options)
  option.disabled=sim.mode==='survival'&&(!!Simulation.modeCatalog[option.value]?.roles||['armor','tank'].includes(option.value));
 if(q('#buyChoice').selectedOptions[0]?.disabled)q('#buyChoice').value='ammo';
 const siege=sim.siegeStatus?.(),after=sim.aftermathStatus?.();
 q('.mission .eyebrow').textContent=(sim.arena&&sim.arena.problem==='drawn'?sim.arena.label:sim.scenario||sim.mode).toUpperCase()+' · '+sim.map.w+' × '+sim.map.h+' M';
 /* The card's length line was written once at load ("9 minute operation", the first battlefield's limit) and never
    again, while a generated skirmish runs a limit of its own (1200 s on a 1 km map). Where the line is still the sector
    fight's words, its minutes are the battle's (The brief 7.298); a mode that writes a line of its own is left alone. */
 /* (Held ground 7.312) and where ground scores only out of the other side's fire and no total ends it (operations.ts
    sectorHoldModel), the line says so in place of the total */
 const len=q('.objective-title small');
 if(len&&isFinite(sim.operationLimit)&&sim.operationLimit>0){
  const HELD='Scores while out of enemy fire',m=new RegExp('^(\\d[\\d,]* control points|'+HELD+') · \\d+ minute operation$').exec(len.textContent||'');
  if(m){const head=sim.sectorHoldApplies&&sim.sectorHoldApplies()?HELD:m[1]===HELD?'360 control points':m[1];
   const said=head+' · '+Math.round(sim.operationLimit/60)+' minute operation';if(len.textContent!==said)len.textContent=said;}
 }
 const reports=q('#reports');reports.replaceChildren();
 for(const event of sim.events.slice(0,3)){const row=document.createElement('div');row.className='report';const title=document.createElement('b'),time=document.createElement('time'),text=document.createElement('p');title.textContent=event.title;time.textContent=Math.floor(event.time/60)+':'+String(Math.floor(event.time%60)).padStart(2,'0');text.textContent=event.body;row.append(title,time,text);reports.append(row);}
 const phase=after?after.phase:siege?siege.state:sim.result||'ENGAGEMENT';
 const wave=siege?'Wave '+siege.wave+(siege.target?' / '+siege.target:' · endless')+' · '+siege.held+' held':sim.mode==='survival'?'Wave '+sim.modeState.wave+' / '+sim.modeState.maxWaves:'';
 const detail=after?'Evacuated '+after.lifted+' · withdrawn '+after.withdrawn.join(' / ')+(after.helicopter?' · helicopter '+after.helicopter:''):siege?(siege.nextIn!=null?'Next assault in '+siege.nextIn+'s':siege.bombardIn!=null?'Barrage lifts in '+siege.bombardIn+'s':siege.attackers+' attackers')+' · '+siege.defenders+' defenders':sim.arena&&sim.arena.problem==='drawn'?sim.arena.label:sim.scenario||sim.mapStyle;
 const pw=sim.prisonerState;
 const prisoners=pw?pw.captured[0]+pw.captured[1]:0;
 /* The trench fight, in the terms it is fought in: whose guns are firing, who is attacking what,
    and how much of each side's trench is in the other side's hands, line by line. */
 const tr=sim.trenchStatus?.();
 const lineWords=['front','support','reserve'];
 const trenchPhase=tr?(tr.barrage[1]?'Enemy barrage · '+tr.barrage[1]+'s':tr.barrage[0]?'Our barrage · lifts in '+tr.barrage[0]+'s':
  tr.attack[1]?'They are attacking':tr.attack[0]?'We are attacking':'Holding the line'):null;
 const trenchGround=tr?'Theirs taken: '+tr.lines[1].map((l     ,i     )=>lineWords[i]+' '+l.lost+'/'+l.total).join(' · ')+
  ' — ours lost: '+tr.lines[0].map((l     ,i     )=>lineWords[i]+' '+l.lost+'/'+l.total).join(' · '):null;
 status.replaceChildren();
 const cells=[
  ['OPERATION',sim.campaign?'CAMPAIGN · '+(sim.campaign.state.operation+1):sim.mode.toUpperCase()],
  ['PHASE',trenchPhase||phase],
  ['WAVES',tr?'':wave],
  ['GROUND',trenchGround||''],
  ['PRISONERS',prisoners?(pw.captured[0]+' taken · '+pw.processed[0]+' processed · '+pw.evacuated[0]+' away'):''],
  ['FIELD',detail]
 ];
 for(const [label,value] of cells)if(value){
  const cell=document.createElement('div');cell.className='ui-cell';
  const b=document.createElement('b'),span=document.createElement('span');
  b.textContent=label;span.textContent=value;cell.append(b,span);status.append(cell);
 }
 /* Command Post: our headquarters' state, and what we know of theirs. */
 const hqs=sim.hqStatus?.(0);
 if(hqs){const t=hqs.target;
  q('.objective-title>div').firstChild.textContent='Find their command post; keep yours';
  q('.objective-title small').textContent='Our CP: '+(hqs.cp?hqs.cp.state.toLowerCase():'none')+' · radio '+hqs.emcon+(hqs.mast?' · mast up':'');
  q('#scoreLine').textContent=t?(t.err<=8?'Their CP located ('+t.how+')':'Their CP within about '+Math.round(t.err)+' m of a fix'):'Their CP: not located';}
 if(tr){q('.objective-title>div').firstChild.textContent='Take their reserve line; hold yours';q('.objective-title small').textContent=trenchPhase;q('#scoreLine').textContent=trenchGround;}
 if(siege){q('.objective-title>div').firstChild.textContent='Defend the keep';q('.objective-title small').textContent=wave+' · '+siege.supplies+' construction supplies';q('#scoreLine').textContent=detail;}
 /* The campaign's operations, at whatever size (Theatre 5.0): what the task is, and how it stands. */
 const cop=sim.campaignOpStatus?.(),task=sim.taskStatus?.();
 if(task&&task.kind==='ambush'){
  q('.objective-title>div').firstChild.textContent='Ambush their road, then get out';
  q('.objective-title small').textContent=task.state==='WAITING'?'Lying up by the road: nobody fires until it is sprung':
   task.state==='SPRUNG'?'Sprung — '+(task.why||'')+(task.qrf?' · their reaction force is coming':task.qrfIn!=null?' · their reaction force in about '+task.qrfIn+' s':''):'Out, the way we came';
 }else if(cop&&!sim.result){
  const pct=Math.round((cop.taken||0)*100),title=({attack:'Take '+(cop.sector||'the objective'),defend:'Hold '+(cop.sector||'the position'),
   outpost:'Take their outpost, and hold it',push:'The battalion attack on '+(cop.sector||'the position'),offensive:'Hold until their offensive breaks'}       )[cop.kind];
  if(title){
   q('.objective-title>div').firstChild.textContent=title;
   const waves=task&&task.waves?task.waves.find((w     )=>!w.in):null;
   q('.objective-title small').textContent=(cop.kind==='defend'||cop.kind==='offensive'?'They hold '+pct+'% of it':'Taken '+pct+'% of it')+
    (cop.holding!=null?' · held for '+cop.holding+' s more':'')+(waves?' · their second wave in about '+Math.max(0,Math.ceil(waves.at-sim.time))+' s':'')+
    ' · light for '+Math.floor(cop.limitIn/60)+' min';
  }
 }
 const roster=sim.operationSeed+':'+sim.squads.map((s     )=>s.key).join(',')+':'+sim.vehicles.length;
 if(roster!==lastRoster){rebuildRoster();const armor=q('[data-squad="KESTREL"]');if(armor&&(!sim.tank||sim.tank.hp<=0))armor.remove();lastRoster=roster;if(sim.mode==='sandbox'){CinderPanels.set('sandbox',true);}}
 /* Men: not drones, and not the battle lane's casualty, who is a dummy (battle-lane.js). */
 /* The infected that are rows of the store (Stage 2) are no units: counted from it on their side (z-draw.js tally); with no store, nothing added (zfix). */
 const zt=(window.CinderZDraw&&sim.Z?CinderZDraw.tally(sim):null);
 const rows=[0,1].map(team=>{const us=sim.units.filter((u     )=>u.team===team&&!u.unmanned&&!u.laneDummy),z=team===1&&zt?zt:null;return(sim.factionOf?sim.factionOf(team).short.toUpperCase()+(sim.factionKey(0)===sim.factionKey(1)?(team?' (RED)':' (BLUE)'):''):team?'RED':'BLUE')+' · '+(us.filter((u     )=>u.alive&&!u.prisoner).length+(z?z.alive:0))+' active · '+(us.filter((u     )=>u.dead).length+(z?z.killed:0))+' killed · '+(us.filter((u     )=>u.incapacitated&&!u.dead).length+(z?z.down:0))+' wounded · '+us.filter((u     )=>u.prisoner).length+' captured · '+(sim.withdrawn?.[team]||0)+' withdrew';});
 const support=sim.battleLedger?.support||{};
 q('#battleStatsBody').textContent=rows.join('\n')+
  '\nShots '+sim.stats.shots+' · penetrations '+sim.stats.penetrations+
  '\nArmor lost '+sim.vehicles.filter((v     )=>v.destroyed||v.knockedOut||v.hp<=0).length+
  ' · trucks lost '+(sim.transports||[]).filter((t     )=>t.destroyed||t.hp<=0).length+
  '\nFire support kills '+(support.artillery||0)+' · air support kills '+(support.air||0)+
  ' · evacuated '+(sim.evacuated||0)+
  (pw?'\nPrisoners taken '+pw.captured[0]+'/'+pw.captured[1]+' · processed '+pw.processed[0]+
   ' · evacuated '+pw.evacuated[0]:'');
 /* The credited list is people, so it is people you can click. Everywhere else in this program
    a name opens the man's record and there is no reason this panel should be the exception. */
 const credited=[...sim.units,...sim.vehicles]
  .filter(u=>u.kills>0&&!u.unmanned).sort((a,b)=>b.kills-a.kills).slice(0,8);
 const body=q('#battleStatsBody');
 const previous=body.querySelector('.stat-people');
 if(previous)previous.remove();
 if(credited.length){
  const list=document.createElement('div');
  list.className='stat-people';
  const heading=document.createElement('b');heading.textContent='Confirmed engagements';
  list.append(heading);
  for(const u of credited){
   const row=document.createElement('div');
   const who=(u.person&&u.person.name)||u.vehicleClass||u.squad;
   const label=(window.sideLabel?sideLabel(u.team):(u.team?'RED':'BLUE'))+' · '+who+' · '+u.kills;
   if(u.person&&window.CinderSoldierCard)
    row.append(CinderSoldierCard.link(label,()=>CinderSoldierCard.showUnit(u)));
   else row.textContent=label;
   list.append(row);
  }
  body.append(list);
 }
 if(sim.result){
  q('#result').classList.remove('hidden');
  if(siege){q('#resultTitle').textContent=sim.result==='VICTORY'?'The fortress holds.':'The position is lost.';q('#resultText').textContent=sim.endReason+' · '+siege.held+' waves held.';}
  if(sim.campaign&&UI())UI().record();
  q('#again').textContent=sim.campaign?'CAMPAIGN DEBRIEF →':'NEXT OPERATION →';
 }
},250);

/* ---- keyboard ----------------------------------------------------------------------------------- */

addEventListener('keydown',(e     )=>{
 if(e.target .matches('input,select,textarea'))return;
 if(e.key==='C'&&e.shiftKey&&!e.repeat){e.preventDefault();openConsole('brief');}
 if(e.key==='D'&&e.shiftKey&&!e.repeat){e.preventDefault();depot('week');}
});
addEventListener('keydown',e=>{
 if(e.key!=='Escape')return;
 if(!setupPanel.classList.contains('hidden'))q('#cancelSetup').click();
});
// Modal controls keep their normal keyboard behavior without issuing battlefield orders.
addEventListener('keydown',e=>{
 if(setupPanel.classList.contains('hidden'))return;
 const modal=setupPanel;
 if(e.key==='Escape'){e.preventDefault();q('#cancelSetup').click();}
 if(e.key==='Tab'){
  const items=[...modal.querySelectorAll('button,input,select')].filter(el=>!el.disabled&&el.getClientRects().length);
  const first=items[0],last=items.at(-1);
  if(first&&((e.shiftKey&&document.activeElement===first)||(!e.shiftKey&&document.activeElement===last))){e.preventDefault();(e.shiftKey?last:first).focus();}
 }
 e.stopImmediatePropagation();
},true);
})();
