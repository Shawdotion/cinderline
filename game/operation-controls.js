/* GENERATED from src/operation-controls.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Autoplay 7.103: every battle starts in autoplay, both sides commanding themselves, and LOOP on, so one battle runs into
   the next. P or TAKE COMMAND still hands our side to the player. AUTOPLAY ALWAYS in the operation form turns it off and
   on again (kept in this browser); off, every way in starts as it did before 7.103. One rule, in launchOperation, so
   every way in (the opening, QUICK START, the form, the campaign, the duel, the hold, the coast, the loop) obeys it. */
let autoAlways=true;try{autoAlways=localStorage.getItem('cinder.autoplayAlways')!=='off';}catch(e){}
const autoBtn=document.createElement('button');autoBtn.id='autoplay';autoBtn.textContent='▶ AUTOPLAY';autoBtn.title='Let both sides command themselves (P)';document.querySelector('.top-right') .append(autoBtn);
const loopBtn=document.createElement('button');loopBtn.id='loopRounds';loopBtn.textContent=autoAlways?'LOOP ON':'LOOP OFF';document.querySelector('.top-right') .append(loopBtn);
const newBtn=document.createElement('button');newBtn.id='newOperation';newBtn.textContent='NEW OPERATION';newBtn.title='Configure a fresh map, force composition and seed';document.querySelector('.top-right') .append(newBtn);
const aiPanel=document.createElement('div');aiPanel.id='aiSummary';document.body.append(aiPanel);
let loopRounds=autoAlways,roundNumber=1,nextRoundAt=0;
/* (The arena 7.189) the overrides of the battle on the screen when it asked to be repeated (loopSame: an arena round), for
   the loop, which then starts the same set-up on a fresh seed rather than a fresh operation from the form */
let loopWith     =null;
function freshSeed(){return crypto.getRandomValues(new Uint32Array(1))[0]%99999999+1;}
const setupPanel=document.createElement('div');setupPanel.id='operationSetup';setupPanel.className='overlay hidden';setupPanel.innerHTML=`<div class="brief panel"><div class="eyebrow">OPERATIONS 0.3 / BATTLE GENERATOR</div><h2>A different district.<br>A different battle.</h2><p>Kilometres of country from a world of its own: its towns and villages, woods, fields, rivers and bridges, the places fought for. Seeded weather, squad compositions and commander doctrines.</p><label class="setup-label">FORCE SIZE<select id="forceSize"><option value="3">3 squads per side · 36–48 infantry</option><option value="4" selected>4 squads per side · 48–64 infantry</option><option value="6">6 squads per side · 72–96 infantry</option></select></label><label class="setup-label">HF SET <span>(the company commander's and headquarters')</span><select id="hfKit"><option value="merlin" selected>Merlin · a military HF manpack</option><option value="g90">Xiegu G90 · a 20 W amateur portable</option></select></label><label class="setup-label">REPLAY SEED <span>(leave blank for a fresh operation)</span><input id="battleSeed" type="number" min="1" max="99999999" placeholder="Random new seed"></label><p>Each force includes mixed specialist squads and one armored carrier. Hold sectors to earn control points. First to 360 wins; highest score at six minutes also wins.</p><button id="launchAuto" class="primary">GENERATE & OBSERVE →</button> <button id="launchManual" class="primary">GENERATE & COMMAND</button><button id="cancelSetup">CANCEL</button></div>`;document.body.append(setupPanel);
const scoreLine=document.createElement('div');scoreLine.id='scoreLine';document.querySelector('.mission') .append(scoreLine);const operationInfo=document.createElement('div');operationInfo.id='operationInfo';document.querySelector('.mission') .append(operationInfo);
document.querySelector('.mission .eyebrow') .textContent='DISTRICT CONTROL · 120 × 88 M';document.querySelector('.objective-title') .innerHTML='<div>Capture and hold three sectors<small>360 control points · 6 minute operation</small></div>';
/* The roster. Every section, and then EVERY VEHICLE — which it did not do: there was one
   hard-coded card labelled KESTREL that selected the vehicle whose id happens to be 'tank', so
   the Mule, the Jackal, the Merlin and the second Basilisk were unselectable from the interface
   and the only way to give one an order was to know you could click it on the map. */
function rebuildRoster(){
 const parent     =document.querySelector('.units');parent.innerHTML='';
 /* Not the exercise's own staff (battle-lane.js): nobody commands them. */
 for(const s of sim.squads.filter((s     )=>!s.team&&!s.staff&&!s.editorRemoved)){
  const us=sim.units.filter((u     )=>u.squad===s.key),b=document.createElement('button');
  b.className='unit-card';b.dataset.squad=s.key;b.title=s.type+' / '+us.map((u     )=>u.weapon).join(', ');
  b.innerHTML=`<strong>${s.key}<small>${s.type.toLowerCase()}</small></strong><span class="roster-count">${us.length}</span>`;
  b.onclick=()=>select(us.filter((u     )=>u.alive).map((u     )=>u.id));
  parent.append(b);
 }
 for(const v of sim.vehicles.filter((v     )=>!v.team&&!v.editorRemoved)){
  const c=sim.vehicleClass(v),seats=c.seats||0;
  const b=document.createElement('button');
  b.className='unit-card armor';b.dataset.vehicle=v.id;
  b.innerHTML=`<strong>${c.name}<small>${c.role.toLowerCase()}</small></strong>`+
   `<span class="roster-count">${seats?'—':''}</span>`;
  b.onclick=()=>select([v.id]);
  parent.append(b);
 }
 refreshRoster();
}
/* Seats free, and what is wrong with it, kept current without rebuilding the row. */
function refreshRoster(){
 for(const b of (document.querySelectorAll('.unit-card[data-vehicle]')       )){
  const v=sim.vehicles.find((x     )=>String(x.id)===b.dataset.vehicle);
  if(!v){b.remove();continue;}
  const c=sim.vehicleClass(v),seats=c.seats||0;
  const aboard=(v.occupants||[]).filter((o     )=>!o.dismounted).length;
  const count=b.querySelector('.roster-count');
  if(count)count.textContent=seats?(seats-aboard)+'/'+seats:'';
  b.classList.toggle('lost',v.knockedOut||v.destroyed||v.hp<=0);
  b.title=[c.name+' · '+c.role,sim.vehicleStatus(v),
   seats?(seats-aboard)+' of '+seats+' seats free':null,
   sim.loadoutNote?sim.loadoutNote(v):null,
   sim.vehicleCrewNote?sim.vehicleCrewNote(v):null].filter(Boolean).join(' | ');
 }
}
function launchOperation(seed=freshSeed(),auto=true,overrides={}){if(autoAlways)auto=true;Simulation.settings={aiProfile:(document.querySelector("#aiProfile")       )?.value||"tactical",firePlan:(document.querySelector("#firePlan")       )?.value||Simulation.firePlanDefault||"quick",timeOfDay:(document.querySelector('#timeOfDay')       )?.value||'day',weather:(document.querySelector('#battleWeather')       )?.value||'seeded',lighting:(document.querySelector('#battleLighting')       )?.value||'natural',environment:(document.querySelector('#sandboxEnvironment')       )?.value||'barren',mode:(document.querySelector('#gameMode')       )?.value||'skirmish',squads:Number((document.querySelector('#forceSize')       ) .value),mapSize:Number((document.querySelector('#mapSize')       )?.value||180),groundPlace:(document.querySelector('#groundPlace')       )?.value||'',traffic:(document.querySelector('#traffic')       )?.value||'none',evacuation:(document.querySelector('#evacuation')       )?.value==='on',
 /* Added by later modules; each is a plain select and each defaults to the behaviour the
    operation had before that module existed. */
 fireSupport:(document.querySelector('#fireSupport')       )?.value||'none',
 /* (On station 7.96) an airborne radar on station behind the lines: none, ours, or both sides' (aew.ts) */
 aew:(document.querySelector('#aewStation')       )?.value||'none',
 scenario:(document.querySelector('#scenario')       )?.value||'none',
 compactLayout:(document.querySelector('#compactLayout')       )?.value||'',
 duelArms:(document.querySelector('#duelArms')       )?.value||'pistol',
 /* the duel yard's two fighters (duel-yard.js's panel; Hands 6.4), when the yard is chosen */
 duelYard:Simulation.duelYardPanelSpec?Simulation.duelYardPanelSpec():null,
 /* A landing's preparation (landing.js): which of the night's jobs were done before it went in. */
 landingPrep:(()=>{const v=(document.querySelector('#landingPrep')       )?.value||'none';return v==='none'?{}:Object.fromEntries(v.split(',').map((k     )=>[k,true]));})(),
 /* ...and how many companies go in (Factions 4.3). */
 landingScale:(document.querySelector('#landingScale')       )?.value||'company',
 /* ...onto what coast, landing how, against a defence of what kind, with how much behind it (Shores 5.9). Absent, the
    first beach and its own way of landing. */
 coast:(document.querySelector('#landingCoast')       )?.value||'classic',
 landingDoctrine:(document.querySelector('#landingDoctrine')       )?.value||'classic',
 landingDefence:(document.querySelector('#landingDefence')       )?.value||'period',
 landingWeight:(document.querySelector('#landingWeight')       )?.value||'followon',
 survivors:Number((document.querySelector('#survivors')       )?.value||6),
 garrison:Number((document.querySelector('#garrison')       )?.value||14),
 waves:Number((document.querySelector('#waves')       )?.value||10),
 biome:(document.querySelector('#biome')       )?.value||'auto',
 /* (Living ground) the day of the year: a month, or the seed's choice inside the biome's months (season.js) */
 season:(document.querySelector('#season')       )?.value||'auto',
 country:(document.querySelector('#country')       )?.value||'auto',
 vehicleLoadout:(document.querySelector('#vehicleLoadout')       )?.value||'varied',
 transport:(document.querySelector('#transport')       )?.value||'seeded',
 armour:(document.querySelector('#armour:enabled')       )?.value||'auto',
 obstacles:(document.querySelector('#obstacles:enabled')       )?.value||'none',power:(()=>{const v=+((document.querySelector('#powerDensity')       )?.value??-1);return v<0?'seeded':v;})(),grid:(document.querySelector('#gridCondition')       )?.value||'seeded',
 fires:(document.querySelector('#fires')       )?.value||'rare',
 /* The section held back for a drop (paratroopers-fx.js adds the select). paratroopers.js used to read the form
    itself at setup; the battle now takes it from here, so the same settings give the same battle in or out of the
    page (Engine 6.0). */
 airborneHeld:Number((document.querySelector('#airborneHeld')       )?.value||0),
 /* (Green light 7.354) and the other side's own, which its commander calls himself */
 airborneHeldB:Number((document.querySelector('#airborneHeldB')       )?.value||0),
 /* Factions 4.3: the armies, and the drones over the fight. */
 factions:[(document.querySelector('#factionBlue')       )?.value||'coalition',(document.querySelector('#factionRed')       )?.value||'federation'],
 drones:Number((document.querySelector('#drones')       )?.value??1),
 /* (Shot at 7.331) the halters, 0 to 3; left unset, the Foundry's year decides (halter.ts fieldLevel) */
 ...((v     )=>v===''||v==null?{}:{halters:Number(v)})((document.querySelector('#halters')       )?.value),
 /* (The G90 7.191) the HF set the company commander and the headquarters carry (radio-net.ts): the Merlin, or the G90 */
 hfKit:(document.querySelector('#hfKit')       )?.value||'merlin',/* (Into contact 7.342) the set-up: an encounter (encounters.ts) or the start lines at the edges */encounter:(()=>{const e     =document.querySelector('#encounter');return e&&!e.disabled&&e.value&&e.value!=='none'?{kind:e.value}:null;})(),...overrides};loopWith=(overrides       ).loopSame?overrides:null;sim=new Simulation(seed);sim.onSound=playSound;sim.setAutoplay(auto);paused=!auto;acc=0;pan={x:0,y:0};zoom=1;rotation=0;nextRoundAt=0;roundNumber++;rebuildRoster();select([]);document.querySelector('#result') .classList.add('hidden');setupPanel.classList.add('hidden');sync();}
function toggleAuto(){sim.setAutoplay(!sim.autoplay);if(sim.autoplay)paused=false;autoBtn.textContent=sim.autoplay?'Ⅱ TAKE COMMAND':'▶ AUTOPLAY';sync();}
autoBtn.onclick=toggleAuto;loopBtn.onclick=()=>{loopRounds=!loopRounds;loopBtn.textContent=loopRounds?'LOOP ON':'LOOP OFF';};newBtn.onclick=()=>{paused=true;setupPanel.classList.remove('hidden');sync();};(document.querySelector('#cancelSetup')       ) .onclick=()=>setupPanel.classList.add('hidden');
function launchFromForm(auto     ){for(const input of setupPanel.querySelectorAll('input')){if(!input.disabled&&!input.checkValidity()){input.reportValidity();return;}}const input     =document.querySelector('#battleSeed');launchOperation(input.value?Number(input.value):freshSeed(),auto);}
{const box=document.createElement('label');box.className='setup-label setup-toggle';box.innerHTML='<input id="autoplayAlways" type="checkbox"> AUTOPLAY ALWAYS<span>Every battle starts in autoplay, both sides commanding themselves, and runs on into the next. Press P or TAKE COMMAND to take our side. Off, a battle starts under your command, paused, as before.</span>';
 const input     =box.querySelector('input'),manual     =document.querySelector('#launchManual');input.checked=autoAlways;
 const show=()=>{if(manual)manual.style.display=autoAlways?'none':'';};show();
 input.onchange=()=>{autoAlways=input.checked;try{localStorage.setItem('cinder.autoplayAlways',autoAlways?'on':'off');}catch(e){}loopRounds=autoAlways;loopBtn.textContent=loopRounds?'LOOP ON':'LOOP OFF';show();};
 document.querySelector('#launchAuto')?.before(box);}
(document.querySelector('#launchAuto')       ) .onclick=()=>launchFromForm(true);(document.querySelector('#launchManual')       ) .onclick=()=>launchFromForm(false);(document.querySelector('#restart')       ) .onclick=()=>launchOperation(sim.operationSeed,!!sim.autoplay);document.querySelector('#again') .textContent='NEXT OPERATION →';(document.querySelector('#again')       ) .onclick=()=>launchOperation(freshSeed(),true);
const stopLoop=document.createElement('button');stopLoop.textContent='STOP LOOP';stopLoop.className='primary';stopLoop.onclick=()=>{loopRounds=false;loopBtn.textContent='LOOP OFF';nextRoundAt=0;};document.querySelector('#result .brief') .append(stopLoop);
/* (a film filling the screen has the keys: its P, the hose scene's and the Spitfire range's, set the battle behind it
   running) */
addEventListener('keydown',(e     )=>{if(e.target .matches('input,select'))return;if(window.CinderAirView&&window.CinderAirView.full&&window.CinderAirView.full())return;if(e.code==='KeyP'&&!e.repeat)toggleAuto();});   /* the number keys are game.ts's: 1 to 9, the cards in their places (The brief 7.298) */
setInterval(()=>{autoBtn.textContent=sim.autoplay?'Ⅱ TAKE COMMAND':'▶ AUTOPLAY';refreshRoster();const plans=Object.entries     (sim.plans||{}).filter(([,p])=>sim.autoplay||!p.team);aiPanel.innerHTML=sim.autoplay?`<b>OBSERVER · ${sim.units.filter((u     )=>u.alive).length+(sim.Z&&window.CinderZDraw?CinderZDraw.tally(sim).alive:0)}/${sim.units.length+(sim.Z&&window.CinderZDraw?CinderZDraw.tally(sim).all:0)} INFANTRY · ${sim.vehicles.filter((v     )=>v.alive).length} ARMOR</b><div class="doctrines">${(window.sideLabel?sideLabel(0):(0?'RED':'BLUE'))} ${sim.doctrines[0]} / ${(window.sideLabel?sideLabel(1):(1?'RED':'BLUE'))} ${sim.doctrines[1]}</div>`+plans.map(([name,p]     )=>`<div class="plan-row" title="${p.reason}"><span class="${p.team?'enemy-plan':''}">${name}</span> ${p.state.toLowerCase()} <em>${sim.sectors[p.objective]?.name||''}</em></div>`).join(''):'';
 if(sim.result&&sim.autoplay&&loopRounds&&!sim.campaign){if(!nextRoundAt)nextRoundAt=Date.now()+6000;const left=Math.max(0,Math.ceil((nextRoundAt-Date.now())/1000));document.querySelector('#resultText') .textContent=loopWith?`${sim.endReason} · Next round in ${left}s.`:`${sim.endReason} · ${Math.floor(sim.sectorScore[0])}–${Math.floor(sim.sectorScore[1])} control. Next fresh operation in ${left}s.`;if(Date.now()>=nextRoundAt)launchOperation(freshSeed(),true,loopWith||{});}else nextRoundAt=0;
},300);
rebuildRoster();

               