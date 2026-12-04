/* GENERATED from src/factions-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Factions 4.3 — the armies and the drones, in the interface. Read-only on the battle, apart from the DRONES
   panel's own setting.

     THE ARMIES   (the rail, ANALYSIS) the two armies of this battle — what they carry and wear, how they fight, how
                  much of them is armoured and has goggles, what their armour has stopped so far — and ALL THE
                  ARMIES, a page for each of the five with FIGHT AS THEM and FIGHT THEM.
     DRONES       (the rail, COMMAND) what each side has up, and what it has done: found, called fire on,
                  dropped, struck, lost to fire and to jamming; how many jammers each side carries; and the
                  setting, which can be changed in the middle of a fight.
     THE CARD     a man's army and kit on his record: the weapon, the armour and what it has stopped, goggles,
                  a jammer. */
(function(){
'use strict';
if(typeof document==='undefined')return;
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const S=()=>window.CinderSim&&CinderSim.Simulation;
const live=()=>window.sim||null;
const pct=(x     )=>Math.round((x||0)*100)+'%';

const css=document.createElement('style');
css.textContent=`
#armiesPanel,#dronesPanel{width:330px;max-height:72vh;overflow:auto}
.fx-army{margin:6px 0 9px;padding:7px 8px;border:1px solid #b9c4bb;border-left-width:4px;border-radius:4px;background:#eef2edcc}
.fx-army b{display:block;font-size:11.5px}
#armiesPanel .fx-army b .vir-flag{display:inline-block;width:22px;height:15px;vertical-align:middle}
.fx-army p{margin:3px 0 0;font-size:10px;line-height:1.5;color:#4f6169}
.fx-army dl{display:grid;grid-template-columns:auto 1fr;gap:1px 8px;margin:5px 0 0;font-size:9.5px}
.fx-army dt{color:#7d8b92;letter-spacing:.05em}
.fx-army dd{margin:0;color:#34474f}
.fx-btn{background:none;border:1px solid #6f8a7c;border-radius:4px;cursor:pointer;color:#3f5c4a;font:600 9.5px/1 var(--ui-font,system-ui,sans-serif);letter-spacing:.09em;padding:6px 9px;margin:3px 5px 0 0}
.fx-btn:hover{background:#e7efe9}
.fx-btn.on{background:#55705f;color:#fff;border-color:#3f5c4a}
.fx-h{margin:9px 0 4px;font:600 9px/1.2 var(--ui-font,system-ui,sans-serif);letter-spacing:.12em;color:#7d8b92}
.fx-drone{display:grid;grid-template-columns:1fr auto;gap:2px 6px;padding:3px 0;border-bottom:1px dotted #d3dbd3;font-size:10px}
.fx-drone small{color:#6b7d84}
.fx-stats{width:100%;border-collapse:collapse;font-size:9.5px;margin-top:4px}
.fx-stats th{text-align:left;color:#8b9aa0;font-weight:400;padding:2px 3px;border-bottom:1px solid #c6d0c8;letter-spacing:.06em}
.fx-stats td{padding:2px 3px;border-bottom:1px dotted #d8e0d8}
#fxBrowser{position:fixed;inset:0;z-index:2100;display:flex;align-items:center;justify-content:center;background:#1f2b2f66;backdrop-filter:blur(2px)}
#fxBrowser.hidden{display:none}
#fxBrowser .fx-shell{width:min(1120px,calc(100vw - 32px));max-height:calc(100vh - 40px);overflow:auto;background:var(--ui-panel-solid,#f7f9f6);border:1px solid var(--ui-line,#c3cfc8);border-radius:8px;box-shadow:var(--ui-shadow);padding:18px 20px 16px;font-family:var(--ui-font,system-ui,sans-serif)}
#fxBrowser h2{margin:2px 0 4px;font:600 17px/1.2 var(--ui-font,system-ui);color:#2f3f45}
#fxBrowser .fx-sub{margin:0 0 10px;color:#4d626b;font-size:11px;max-width:820px;line-height:1.5}
#fxBrowser .fx-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:10px}
#fxBrowser .fx-card{display:flex;flex-direction:column;gap:6px;padding:11px 12px;border:1px solid #d8e0da;border-top-width:5px;border-radius:6px;background:#fff}
#fxBrowser .fx-card b{font:600 14px/1.25 var(--ui-font);color:#2f3f45}
#fxBrowser .fx-card .fx-line{margin:0;font-weight:600;color:#40545c;font-size:11px;line-height:1.4}
#fxBrowser .fx-card p{margin:0;color:#4d626b;font-size:10.5px;line-height:1.5}
#fxBrowser .fx-card ul{margin:0;padding-left:16px;color:#4d626b;font-size:10.5px;line-height:1.5}
#fxBrowser .fx-card dl{display:grid;grid-template-columns:auto 1fr;gap:1px 10px;margin:0;font-size:10px}
#fxBrowser .fx-card dt{color:#7d8b92}
#fxBrowser .fx-card dd{margin:0;color:#34474f}
#fxBrowser .fx-close{float:right;padding:6px 12px;border:1px solid #c3cfc8;border-radius:4px;background:#f3f6f4;cursor:pointer;font:600 10px/1 var(--ui-font);letter-spacing:.08em}
`;
document.head.append(css);

/* ---- what an army is, in a few lines ------------------------------------------------------------------- */
function weaponName(id     ){const W=S()&&S().weaponProfiles;return W&&W[id]?W[id].name:id;}
function kitLines(F     ){
 const K=F.kit,D=F.doctrine,L=D.levers,odds=1.3*(L.attackRatio||1);
 const plate=K.plate?(pct(K.plate.wear)+' with plates rated to '+K.plate.limit+' J'+(K.plate.side?', side plates':'')):'no plates';
 const quarter=D.quarter>=.98?'always':D.quarter>=.85?'nearly always':D.quarter>=.6?'mostly':'rarely — officers and specialists';
 return[
  ['Rifle',weaponName(K.weapons.RIFLE)+(K.mix&&K.mix.RIFLE?' (and others)':'')],
  ['Machine gun',weaponName(K.weapons.MG)],
  ['Marksman',weaponName(K.weapons.MARKSMAN)],
  ['Anti-armour',weaponName(K.weapons.AT)],
  ['Armour',plate+'; '+(K.soft?pct(K.soft.wear)+' soft armour':'no soft armour')+'; '+(K.helmet?pct(K.helmet.wear)+' helmets':'no helmets')],
  ['Night vision',pct(K.nvg)+' of the men'],
  ['Attacks at',odds.toFixed(1)+' to 1 believed odds (balanced stance)'],
  ['Takes prisoners',quarter],
  ['Drones',F.drones?(F.drones.use>=1?'a full share':'fewer than most')+', '+(F.drones.ew>=.6?'many jammers':F.drones.ew>=.35?'some jammers':'few jammers'):'—']
 ];
}
function dl(pairs     ){const d=el('dl');for(const [k,v] of pairs){d.append(el('dt',null,k),el('dd',null,v));}return d;}

/* ---- the browser: all five ----------------------------------------------------------------------------- */
const browser=el('div','hidden');browser.id='fxBrowser';
document.body.append(browser);
function fight(key     ,side     ){
 const sel     =document.querySelector(side?'#factionRed':'#factionBlue');
 if(sel){sel.value=key;sel.dispatchEvent(new Event('change',{bubbles:true}));}
 close();
 (document.querySelector('#newOperation')       )?.click();
}
function open(){
 /* The army book has replaced this grid (Colours 4.4, colours-ui.js); the grid is kept for a page without it. */
 if(window.CinderColours){CinderColours.openBook();return;}
 const list=S()&&S().factionList?S().factionList():[];
 const shell=el('div','fx-shell');
 const x=el('button','fx-close','CLOSE');x.onclick=close;
 shell.append(x,el('h2',null,'The armies'),el('p','fx-sub','Armies and military companies, on either side of a skirmish, the campaign or The War. Each has its own people, equipment and way of fighting. None is a real army.'));
 const grid=el('div','fx-grid');
 for(const F of list){
  const c=el('div','fx-card');c.style.borderTopColor=F.color;
  c.append(el('b',null,F.name),el('p','fx-line',F.line),el('p',null,F.about));
  const ul=el('ul');for(const e of F.expect||[])ul.append(el('li',null,e));
  c.append(el('div','fx-h','WHAT TO EXPECT'),ul,el('div','fx-h','KIT AND HABITS'),dl(kitLines(F)));
  const row=el('div');
  const a=el('button','fx-btn','FIGHT AS THEM');a.onclick=()=>fight(F.key,0);
  const b=el('button','fx-btn','FIGHT THEM');b.onclick=()=>fight(F.key,1);
  row.append(a,b);c.append(row);
  grid.append(c);
 }
 shell.append(grid);
 browser.replaceChildren(shell);
 browser.classList.remove('hidden');
}
function close(){browser.classList.add('hidden');}
browser.addEventListener('click',(e     )=>{if(e.target===browser)close();});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!browser.classList.contains('hidden'))close();});

/* ---- THE ARMIES panel ---------------------------------------------------------------------------------- */
const armies=document.createElement('aside');
armies.id='armiesPanel';armies.className='tactical-panel ui-dismissed';
armies.innerHTML='<b>THE ARMIES</b><div id="armiesBody"></div>';
document.body.append(armies);
if(window.CinderPanels){CinderPanels.register({id:'armies',el:armies,label:'The armies'});CinderPanels.set('armies',false);}
let armiesKey='';
function refreshArmies(force     ){
 if(armies.classList.contains('ui-dismissed')&&!force)return;
 const body=document.querySelector('#armiesBody'),sim=live();if(!body)return;
 if(!sim||!sim.factionReport){body.replaceChildren(el('div','fx-army','No battle running.'));return;}
 const R=sim.factionReport();
 const equipment=[0,1].map(t=>sim.factionEquipmentReport?.(t));
 const key=JSON.stringify([R,equipment]);if(key===armiesKey&&!force)return;armiesKey=key;
 body.replaceChildren();
 for(const r of R){
  const F=sim.factionOf(r.team);
  const box=el('div','fx-army');box.style.borderLeftColor=F.color;
  const head=el('b');
  head.innerHTML=(window.CinderColours?CinderColours.flagSVG(F.key,22,15)+' ':'')+(sim.sideName?sim.sideName(r.team):F.name).replace(/[&<>]/g,(c     )=>(({'&':'&amp;','<':'&lt;','>':'&gt;'}       )[c]));
  box.append(head,el('p',null,F.line));
  const e=equipment[r.team];
  if(e?.contract){const c=e.contract;box.append(el('div','fx-h','CONTRACT · RECEIVED SITREPS'),el('p',null,c.why),dl([['Fresh coverage',pct(c.coverage)],['Reported losses',c.covered?pct(c.loss):'unknown'],['Reported ammunition',c.covered?pct(c.ammo):'unknown']]));}
  if(sim.formationOf){const fm=sim.formationOf(r.team);box.append(el('p',null,fm.battalion+', '+fm.company+(sim.callFamily?' · the '+sim.callFamily(r.team)+' net':'')));}
  box.append(dl([
   ['Men',String(r.men)],
   ['Plates',pct(r.plates)],['Helmets',pct(r.helmets)],['Goggles',pct(r.goggles)],
   ['Rounds stopped',String(r.stopped)],
   ['Surrenders refused',String(r.refused)]
  ]));
  if(e){
   box.append(el('div','fx-h','FIELD EQUIPMENT · OBSERVER LEDGER'),dl([['Radios working',e.liveRadios+' / '+e.radios],['Suppressed weapons',String(e.suppressed)],['Mean carried load',e.meanLoad.toFixed(1)+' kg'],['Tourniquets left',String(e.tourniquets)]]));
  }
  box.append(dl(kitLines(F).slice(0,4)));
  body.append(box);
 }
 const all=el('button','fx-btn','THE ARMY BOOK');all.onclick=open;
 body.append(all);
}

/* ---- DRONES panel -------------------------------------------------------------------------------------- */
const drones=document.createElement('aside');
drones.id='dronesPanel';drones.className='tactical-panel ui-dismissed';
drones.innerHTML='<b>DRONES</b><div id="dronesBody"></div>';
document.body.append(drones);
if(window.CinderPanels){CinderPanels.register({id:'drones',el:drones,label:'Drones'});CinderPanels.set('drones',false);}
const LEVELS=['NONE','A FEW','MANY','SATURATED'];
const STATE     ={TRANSIT:'going out',STATION:'watching',HUNT:'looking for a target',APPROACH:'going to a target',HOVER:'over the target',STRIKE:'going in',
 TERMINAL:'diving',LOST:'link lost',RTB:'coming back',RELOAD:'reloading',DOWN:'down',GONE:'gone'};
let dronesKey='';
function refreshDrones(force     ){
 if(drones.classList.contains('ui-dismissed')&&!force)return;
 const body=document.querySelector('#dronesBody'),sim=live();if(!body)return;
 if(!sim||!sim.dronesReport){body.replaceChildren(el('div','fx-army','No battle running.'));return;}
 const R=sim.dronesReport();
 const CR=sim.droneCrewsReport?[0,1].map(t=>sim.droneCrewsReport(t)):[[],[]];
 const FX=sim.crewFixesFor?[0,1].map(t=>sim.crewFixesFor(t)):[[],[]];
 const key=JSON.stringify([R.level,R.grounded,R.up,R.stats,R.jammers,CR,FX.map(L=>L.length)]);if(key===dronesKey&&!force)return;dronesKey=key;
 body.replaceChildren();
 const row=el('div');
 LEVELS.forEach((t,i)=>{const b=el('button','fx-btn'+(R.level===i?' on':''),t);b.onclick=()=>{sim.droneSetLevel&&sim.droneSetLevel(i);refreshDrones(true);};row.append(b);});
 body.append(row);
 if(R.grounded)body.append(el('p','fx-army','The weather has the small drones on the ground: rain, a storm or too much wind.'));
 for(const team of [0,1]){
  const name=sim.factionOf?sim.factionOf(team).short:(team?'Red':'Blue');
  /* Theirs only once ours have heard it, unless watching both sides. */
  const list=R.up[team].filter((d     )=>team===0||sim.autoplay||((sim.drones.list.find((x     )=>x.id===d.id)||{}).heardBy||{})[0]>sim.time-10);
  body.append(el('div','fx-h',(window.sideLabel?sideLabel(team):name.toUpperCase())+' · '+R.up[team].length+' UP'+(team&&list.length<R.up[team].length?' ('+list.length+' heard)':'')+' · '+R.jammers[team]+' JAMMERS'));
  for(const d of list){
   const r=el('div','fx-drone');
   r.append(el('span',null,d.label+(d.thermal?' · thermal':'')+(d.fiber?' · fibre':'')+(d.bombs?' · '+d.bombs+' bombs':'')),el('small',null,(STATE[d.state]||d.state)+(d.kind==='wing'?'':' · '+d.z+' m')));
   body.append(r);
  }
 }
 const t=el('table','fx-stats');
 const rows=[['Sent up','launched'],['Men and vehicles found','spotted'],['Fire missions called','missions'],['Grenades dropped','bombs'],['FPV strikes','strikes'],['Struck home','hits'],['Men put down','kills'],['Shot down','lost.shot'],['Jammed','lost.jammed'],['Theirs shot down','shotDown']];
 const get=(o     ,p     )=>p.split('.').reduce((a     ,k     )=>a&&a[k],o);
 t.innerHTML='<tr><th></th><th>'+(window.sideLabel?sideLabel(0):'BLUE')+'</th><th>'+(window.sideLabel?sideLabel(1):'RED')+'</th></tr>'+rows.map(([l,p])=>'<tr><td>'+l+'</td><td>'+(R.stats[0]?get(R.stats[0],p):'—')+'</td><td>'+(R.stats[1]?get(R.stats[1],p):'—')+'</td></tr>').join('');
 body.append(el('div','fx-h','WHAT THEY HAVE DONE'),t);
 /* The crews (Drone Crews 4.7): ours, as their own reports have them; theirs, as far as our direction-finders and
    drones have found them — unless both sides are being watched. */
 for(const team of [0,1]){
  const list=CR[team];if(!list.length)continue;
  const known=team===0||sim.autoplay;
  if(known){
   const c=el('table','fx-stats');
   c.innerHTML='<tr><th>'+(window.sideLabel?sideLabel(team):team?'RED':'BLUE')+' CREWS</th><th></th><th>men</th><th></th><th>left</th><th>up</th><th>moved</th><th>found</th></tr>'+
    list.map((x     )=>'<tr><td>'+x.call+'</td><td>'+x.label+(x.remote?'':' · mast at the site')+(x.commercial?' · commercial':'')+'</td><td>'+x.up+'/'+x.men+'</td><td>'+x.state+(x.mast?'':' · mast down')+'</td><td>'+
     (x.kind==='fpv'?x.stock.airframes+(x.stock.airframes===1?' FPV':' FPVs'):x.kind==='drop'?x.stock.munitions+(x.stock.munitions===1?' grenade':' grenades'):x.stock.airframes+(x.stock.airframes===1?' quad':' quads'))+' · '+x.stock.batteries+' batt.</td><td>'+x.sorties+'</td><td>'+x.moved+'</td><td>'+x.fixed+'</td></tr>').join('');
   body.append(c);
   /* Its picture (Drones 5.0, drone-view.js): through the eyes of its pilot, on the drone's camera. */
   if(window.CinderPOV&&sim.droneCrews&&sim.crewPilot){
    const row=el('div','fx-crew-look');
    for(const x of list){
     const crew=sim.droneCrews.find((k     )=>sim.crewCall(k)===x.call&&k.team===team);if(!crew)continue;
     const b=el('button','fx-btn','PICTURE: '+x.call);
     b.title='See what '+x.call+'\'s drone sees — through its pilot (I and B change the view)';
     b.onclick=()=>{const p=sim.crewPilot(crew);if(p)window.CinderPOV.enter(p);};
     row.append(b);
    }
    if(row.childNodes.length)body.append(row);
   }
  }
 }
 const ours=FX[0];
 body.append(el('p','fx-army',ours.length?'Their crews found: '+ours.map((f     )=>(f.how==='df'?'DF fix':f.how==='broadcast'?'pilot broadcast':'watched home')+' at '+(sim.gridOf?sim.gridOf(f):'')+(f.fired?' (fired on)':'')+(f.struck?' (struck)':'')).join(' · ')+'.':
  'None of their drone crews found yet.'));
 /* Each side's counter-drone kit (Air Guard 4.5), and what the drill has cost and saved. */
 if(sim.counterDroneReport){
  const k=el('table','fx-stats'),C=[0,1].map(x=>sim.counterDroneReport(x));
  const krow=(label     ,f     )=>'<tr><td>'+label+'</td><td>'+f(C[0])+'</td><td>'+f(C[1])+'</td></tr>';
  k.innerHTML='<tr><th></th><th>'+(window.sideLabel?sideLabel(0):'BLUE')+'</th><th>'+(window.sideLabel?sideLabel(1):'RED')+'</th></tr>'+
   krow('Air guards',(c     )=>c.guards)+krow('Shotguns',(c     )=>c.shotguns)+krow('Detectors',(c     )=>c.detectors)+krow('Drone guns',(c     )=>c.guns)+
   krow('Trench jammers',(c     )=>c.jammers)+krow('Thermal ponchos',(c     )=>c.ponchos+' of '+c.men)+krow('Caged vehicles',(c     )=>c.cages+' of '+c.vehicles)+krow('Vehicle jammers',(c     )=>c.vehicleEW);
  body.append(el('div','fx-h','AGAINST THEM'),k);
  const D=sim.drones||{};
  body.append(el('p','fx-army','Rounds fired at drones: '+(D.firedAt||0)+' · taken off their operators by drone guns: '+(D.gunned||0)+
   ' · FPVs gone off on a cage: '+(D.caged||0)+' · sections moved after being watched: '+(sim.airMoves||0)+'.'));
 }
}
setInterval(()=>{refreshArmies(false);refreshDrones(false);},800);

/* ---- the card ------------------------------------------------------------------------------------------ */
function installCard(){
 const Card=window.CinderSoldierCard;
 if(!Card||Card._kitWrapped)return;
 Card._kitWrapped=true;
 const showUnit=Card.showUnit;
 Card.showUnit=function(unit     ){
  showUnit.call(this,unit);
  const sim=live();
  if(!unit||!sim||unit.vehicle||unit.zombie||!sim.factionOf)return;
  const card=document.querySelector('#soldierCard .sc-body');
  if(!card||card.querySelector('.fx-card-kit'))return;
  const F=sim.factionOf(unit.team),A=sim.armourSummary?sim.armourSummary(unit):null;
  const s=el('section','sc-section fx-card-kit');
  s.append(el('h4',null,'HIS ARMY AND KIT'));
  const fm=sim.formationOf?sim.formationOf(unit.team):null;
  const pairs=[['Army',F.name+(fm?' — '+fm.battalion:'')],['Weapon',weaponName(unit.weaponId)],['Armour',A&&A.kit.length?A.kit.join(', '):'none'],
   ['Goggles',unit.nightSight?'yes':'no']];
  if(unit.jammer)pairs.push(['Jammer','a trench jammer against FPV video links']);
  if(unit.suppressor)pairs.push(['Suppressor','fitted; report and flash reduced, passing crack retained']);
  if(sim.locoLoad)pairs.push(['Carried load',sim.locoLoad(unit).toFixed(1)+' kg']);
  if(unit.radio)pairs.push(['Radio','battery '+pct(unit.radioBattery??1)]);
  /* Against drones (Air Guard 4.5). */
  const cd=[];
  if(unit.airGuard)cd.push('air guard for his section');
  if(unit.droneShotgun)cd.push('a shotgun with heavy shot, as well as his rifle');
  if(unit.droneDetector)cd.push('a drone detector');
  if(unit.droneGun)cd.push('a drone gun');
  if(unit.thermalPoncho)cd.push('a thermal poncho');
  if(cd.length)pairs.push(['Against drones',cd.join('; ')]);
  /* His crew, if he is on one (Drone Crews 4.7). */
  if(unit.droneCrew&&sim.crewOf){const c=sim.crewOf(unit);if(c)pairs.push(['Drone crew',unit.droneCrew.job+', '+sim.crewCall(c)+' ('+({isr:'reconnaissance',drop:'bomber',fpv:'FPV'}       )[c.kind]+')']);}
  if(A&&(A.stopped||A.through))pairs.push(['Hits on his armour',A.stopped+' stopped'+(A.through?', '+A.through+' through':'')]);
  s.append(dl(pairs));
  card.append(s);
 };
}
installCard();addEventListener('load',installCard);

window.CinderFactionsUI={open,close,refreshArmies,refreshDrones};
})();
