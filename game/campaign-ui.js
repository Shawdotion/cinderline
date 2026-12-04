/* GENERATED from src/campaign-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The campaign console.

   The campaign used to be one dialogue box with a paragraph of text, a number input and three
   buttons. Everything the campaign knew was compressed into a single line of slashes, and
   everything the campaign could be asked was "continue" or "start again".

   There is now rather more of it than that: a front that is a network rather than a corridor,
   an itemised store where every round is counted, an order of battle you can rearrange, an
   opposing staff with its own plans and its own picture of you, and a roll of the men who are
   not coming back. None of that is usable through a paragraph, so this is a console: six
   screens, each answering one question a commander actually has between operations.

     BRIEF      Where we are, what we are being asked to do next, and what it is likely to cost.
     THE FRONT  The map. Which sectors are ours, which of theirs we can reach, what is holding
                each one, and what is out of supply. This is where the objective is chosen.
     ORDER OF BATTLE  The sections, who is in them, what they are missing and what they have
                learned. This is where the company is reorganised.
     STORES     What is in the boxes, how long it lasts, what it costs to buy and what the
                workshop can make. This is where the economy is played.
     INTELLIGENCE  What we think they have, with the error on it shown rather than hidden, what
                they appear to know about us, and everything they have done to us that was not
                a battle.
     THE ROLL   The dead, the wounded, the captured and the men who are grieving.

   Everything displayed here is read through the campaign's own readout functions, so the
   console cannot show something the campaign does not actually hold — including, importantly,
   the enemy's strength, which is shown as the estimate it is. */
(function(){
'use strict';
const C=window.CinderCampaign;
if(!C)return;
const q=(s     )=>document.querySelector(s);
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;
 if(text!==undefined)n.textContent=text;return n;};
const pct=(v     )=>Math.round((v||0)*100)+'%';
/* Every name in this console opens the man's record. It is the same card the battlefield and
   the headquarters use, so a name means the same thing wherever it is written. */
function name(id     ,text     ,cls      ){
 if(!window.CinderSoldierCard)return el('span',cls,text);
 const b=el('button','sc-link'+(cls?' '+cls:''),text);
 b.onclick=(e     )=>{e.stopPropagation();CinderSoldierCard.showCampaign(id);};
 return b;
}
const num=(v     )=>(v||0).toLocaleString('en-GB');

/* The campaign is opened from its saves (campaign-saves.js) once they have been found — on disk, in the
   browser's database — and from the browser's single old key when there is nothing else. */
let campaign=window.CinderSaves?null:C.load();
let tab='brief';
let selected     =null;                 // a soldier id, for the order of battle
let worksChoice     =null;              // what the works screen is offering to build
let recorded     =null;

/* ---- chrome ---------------------------------------------------------------------------------- */

const sheet=document.createElement('link');
sheet.rel='stylesheet';sheet.href='campaign.css';document.head.append(sheet);

const console_=el('div','overlay hidden');
console_.id='campaignConsole';
console_.setAttribute('role','dialog');
console_.setAttribute('aria-label','Campaign console');
console_.innerHTML=
 '<div class="cc-shell">'+
 '<div class="cc-head">'+
  '<div class="cc-title"><span class="cc-eyebrow">CAMPAIGN / FINITE COMPANY</span>'+
  '<h2 id="ccName">Cinderline</h2><p id="ccStatus"></p><p id="ccSaved" class="cc-saved"></p></div>'+
  '<div class="cc-actions">'+
   '<button id="ccDeploy" class="cc-primary">DEPLOY →</button>'+
   '<button id="ccHold" title="Pass a week without attacking: the wounded recover, replacements '+
   'arrive and the quartermaster draws his resupply — and so does the other side">HOLD THE LINE</button>'+
   '<button id="ccPersonnel" title="Every man in the formation, his file, and a drill to put him through">PERSONNEL</button>'+
   '<button id="ccSaves" title="Every campaign you have, its autosave, its backups and your own saves: load, export, import">SAVES</button>'+
   '<button id="ccNew">NEW COMPANY</button>'+
   '<button id="ccClose">RETURN TO FIELD</button>'+
  '</div>'+
 '</div>'+
 '<div class="cc-body"><div class="cc-tabs" id="ccTabs" role="tablist"></div>'+
 '<div class="cc-pane" id="ccPane"></div></div>'+
 '<div class="cc-foot"><span id="ccNote"></span></div>'+
 '</div>';
document.body.append(console_);

const TABS=[
 ['brief','Brief','Where we are and what is being asked'],
 ['debrief','Debrief','What the last operation did to the men'],
 ['front','The front','The map, and where to attack next'],
 ['orbat','Order of battle','Sections, officers and cohesion'],
 ['works','Works','What is built on the ground, and what is being dug'],
 ['stores','Stores','Every round, counted'],
 ['transport','Transport','What is actually getting to the front'],
 ['intel','Intelligence','What we think they have'],
 ['roll','The roll','The dead, the hurt and the missing'],
 ['honours','Honours','Who wears what, and what for'],
 ['hospital','The hospital','The ward, who brought them out, and what comes after'],
 ['saves','Saves','Load, back up, export and import']
];
const tabBar=q('#ccTabs');
for(const [key,label,note] of TABS){
 const b=el('button','cc-tab');
 b.dataset.tab=key;b.title=note;
 b.append(el('b',null,label),el('small',null,note));
 b.onclick=()=>{tab=key;render();};
 tabBar.append(b);
}

/* ---- screens ---------------------------------------------------------------------------------- */

function section(title     ,note      ){
 const s=el('section','cc-section');
 const h=el('h3',null,title);
 s.append(h);
 if(note)s.append(el('p','cc-note',note));
 return s;
}
function statRow(pairs     ){
 const row=el('div','cc-stats');
 for(const [label,value,tone] of pairs){
  const cell=el('div','cc-stat'+(tone?' '+tone:''));
  cell.append(el('b',null,String(value)),el('span',null,label));
  row.append(cell);
 }
 return row;
}
function table(head     ,rows     ,cls      ){
 const t=el('table','cc-table'+(cls?' '+cls:''));
 const thead=el('thead'),tr=el('tr');
 for(const h of head)tr.append(el('th',null,h));
 thead.append(tr);t.append(thead);
 const body=el('tbody');
 for(const row of rows){
  const line=el('tr');
  if(row.tone)line.className=row.tone;
  for(const cell of row.cells||row){
   const td=el('td');
   if(cell&&cell.nodeType)td.append(cell);
   else td.textContent=cell===null||cell===undefined?'—':String(cell);
   line.append(td);
  }
  body.append(line);
 }
 t.append(body);
 return t;
}

/* ---- who goes (Theatre 5.0) ------------------------------------------------------------------------ */

const TYPE_WORD     ={assault:'assault',support:'support',recce:'recce',pioneer:'pioneer',antiarmour:'anti-armour',airborne:'airborne'};
function forcePicker(ch     ){
 const f=ch.force,box=el('div','cc-force');
 const head=el('div','cc-force-head');
 head.append(el('b',null,'WHO GOES'),el('span',null,f.sections.length+' section'+(f.sections.length===1?'':'s')+', '+f.men+' men'+
  (f.rest?' · '+f.rest+' stay on the line':'')+(f.proposed?' · the staff’s choice':' · your choice')));
 if(!f.proposed){const back=el('button','cc-link','staff’s choice');back.onclick=()=>{C.setTaskForce(campaign,ch.kind,null);render();};head.append(back);}
 box.append(head);
 const row=el('div','cc-force-row');
 const chosen=new Set(f.keys);
 for(const s of f.all){
  const on=chosen.has(s.key);
  const b=el('button','cc-chip'+(on?' on':''));
  b.append(el('b',null,s.name),el('span',null,(TYPE_WORD[s.type]||s.type)+' · '+s.men+(s.fatigue>.3?' · tired':'')));
  b.title=(on?'Keep ':'Send ')+s.name+(on?' on the line':' on it');
  b.onclick=()=>{
   const keys=new Set(chosen);
   if(on)keys.delete(s.key);else keys.add(s.key);
   const err=C.setTaskForce(campaign,ch.kind,[...keys]);
   q('#ccNote').textContent=err||'';
   render();
  };
  row.append(b);
 }
 box.append(row);
 return box;
}

/* ---- brief -------------------------------------------------------------------------------------- */

function renderBrief(pane     ){
 const s=C.strength(campaign);
 const theatre=C.theatreSummary?C.theatreSummary(campaign):null;
 const stores=C.storeSummary?C.storeSummary(campaign):null;
 const people=C.peopleSummary?C.peopleSummary(campaign):null;
 const picture=C.opforPicture?C.opforPicture(campaign):null;

 const head=section('The situation');
 head.append(statRow([
  ['FIT',s.fit,s.fit<20?'bad':''],
  ['WOUNDED',s.wounded],
  ['CAPTURED',s.captured],
  ['DEAD',s.dead,'bad'],
  ['ON THE ROLL',s.holding+'/'+s.cap],
  ['DEPOT',campaign.draft??0,(campaign.draft??0)<6?'bad':''],
  ['VEHICLES',s.vehicles+'/'+s.vehicleCap],
  ['OPERATIONS',campaign.operation]
 ]));
 pane.append(head);
 /* The theatre at a glance (campaign-map.js): the line, the objective, what is coming. The front tab has it
    large, with the sectors to click. */
 if(window.CinderTheatreMap&&campaign.theatre&&!(C.foundingPending&&C.foundingPending(campaign))){
  const box=el('div','cc-brief-map');
  CinderTheatreMap.mount(box,campaign,{height:250,interactive:true,selected:campaign.theatre.objective,onSelect:()=>{tab='front';render();}});
  pane.append(box);
 }

 /* The build-up (buildup.js): once ashore, the reinforcement flow, the establishment growing towards its
    ceiling, and what the staff can see of the enemy's road and his replacements — the race the player is in,
    which is to hold the line until the odds are his. */
 const build=C.buildupSummary?C.buildupSummary(campaign):null;
 if(build&&build.ours.ashore&&!campaign.over){
  const bs=section('The build-up',
   'The company is ashore and the army builds up behind it. The line has to hold until the odds are ours.');
  const o=build.ours,t=build.theirs;
  bs.append(statRow([
   ['ON THE ROLL',o.holding+'/'+o.establishment],
   ['ESTABLISHMENT',o.establishment+(o.establishment<o.cap?' → '+o.cap:' (full)'),o.establishment<o.cap?'':''],
   ['ARRIVING / WK',o.perWeek||'—'],
   ['STILL TO LAND',o.toCome||'—'],
   ['IN THE DEPOT',o.waiting]
  ]));
  if(o.nextGrowth!=null)bs.append(el('p','cc-body-text cc-note','The establishment grows again in '+o.nextGrowth+' week'+(o.nextGrowth===1?'':'s')+(o.secure?'.':' — if the railhead is held and supplied.')));
  if(o.armyNote)bs.append(el('p','cc-body-text cc-note',o.armyNote));
  /* The enemy, as far as the intelligence picture allows. */
  if(t.road!=null){
   bs.append(statRow([
    ['THEIR ROAD',t.roadWord.toUpperCase(),t.road<.6?'bad':''],
    ['THEIR REINF. / WK (EST.)',t.perWeek!=null?'≈'+t.perWeek:'?'],
    ['THEIR MOVEMENT',t.move!=null?t.move+' / wk':'?'],
    ['THEIR DEPOT (EST.)',t.exhausted?'spent':(t.draft!=null?'≈'+t.draft:'?'),t.exhausted?'':'bad']
   ]));
   if(t.cuts&&t.cuts.length)bs.append(el('p','cc-body-text cc-note','Cuts on their road: '+t.cuts.map((x     )=>x.label+(x.sector?' ('+x.sector+')':'')+(x.weeks>0?', '+x.weeks+' wk more':'')).join('; ')+'.'));
  }else bs.append(el('p','cc-body-text cc-note','Their rear is dark: a reconnaissance would show what is coming up their road.'));
  pane.append(bs);
 }

 /* The week, as the decision it is: each choice a different battle, or none, with what the staff
    thinks it will cost. Their attack on one of our sectors, when one is forming up, comes first —
    it is the one that will happen whether we choose it or not. */
 /* The campaign is over: the best of what the depot fought, to watch again (highlights.js). */
 if(campaign.over&&window.CinderDepotReel&&C.depotReel){
  const reel=C.depotReel(campaign);
  if(reel.length)pane.append(CinderDepotReel.section(campaign,reel,'The reel','The campaign is over. These are the best of everything the depot fought while it lasted.'));
 }
 /* Before anything else: the company is not ashore yet (foothold.js). */
 const foot=C.footholdOf?C.footholdOf(campaign):null;
 if(foot&&foot.state==='PENDING'&&!campaign.over){
  const f=section('Before the campaign: the beach',
   'The company has trained; it has not got anywhere. The campaign begins from a beach the company has to take from the sea, and until it has, there is nothing else to do.');
  const names={recon:'Their positions found by swimmers',lane:'A lane cleared opposite the draw',battery:'The coastal gun raided',causeway:'The causeway blown'};
  const list=el('div','cc-foot');
  for(const [k,label] of Object.entries     (names))list.append(el('p','cc-body-text'+(foot.prep[k]?'':' cc-note'),(foot.prep[k]?'✓ ':'· ')+label+(foot.prep[k]?'':' — not done')));
  f.append(list);
  f.append(statRow([
   ['THEIR GARRISON (EST.)',(C.footholdGarrison(campaign)*6)+' men'],
   ['WEEKS WAITED',foot.weeks],
   ['READINESS',foot.alert<.5?'as they were':foot.alert<1.5?'warned':'expecting us',foot.alert>=1.5?'bad':''],
   ['LANDINGS TRIED',foot.attempts,foot.attempts?'bad':'']
  ]));
  const last=foot.log[foot.log.length-1];
  if(last)f.append(el('p','cc-body-text cc-note','Last night: '+((C.footholdModel.ops[last.kind]||{}).title||last.kind)+' — '+(last.done?'done':'not done')+(last.compromised?', and they know somebody was there':'')+'; '+last.lost+' of '+last.fielded+' hurt, killed or missing.'));
  pane.append(f);
 }
 /* Their offensive forming (Theatre 5.0): what the staff can see coming, before it comes. */
 const off=C.offensiveSeen?C.offensiveSeen(campaign):null;
 if(off&&!off.ready&&!campaign.over){
  const w=section('Their offensive is forming',
   'Men, guns and stores have been moving up opposite '+off.name+' for weeks. The staff put it at about '+off.men+' men. '+
   (off.weeks?'It will be ready in about '+off.weeks+' week'+(off.weeks===1?'':'s')+'.':'It is ready.')+
   ' When it comes, it can be met with everything the formation has — or not met, and it takes the sector.');
  w.classList.add('cc-fighting');pane.append(w);
 }
 if(C.weekChoices&&!campaign.over){
  const week=section('This week',
   'One decision. Each is a different battle, or none. The figures are the staff’s estimate from the odds and the ground, and they are wrong the way estimates are.');
  const list=el('div','cc-choices');
  for(const ch of C.weekChoices(campaign)){
   const card=el('div','cc-choice'+(ch.kind==='defend'||ch.kind==='offensive'?' urgent':'')+(ch.big?' big':''));
   card.append(el('b',null,ch.title),el('p','cc-body-text',ch.why));
   /* How big the operation is and what the ground is like: decided when the week is planned, so it
      is the same battle the button will start. */
   if(ch.kind!=='hold'&&ch.kind!=='deceive'&&C.operationScale&&C.SECTORS){
    const sector=C.SECTORS.find((s     )=>s.key===ch.sector);
    if(sector){
     const sc=C.operationScale(campaign),M=C.scaleModel;
     const size=Math.max(M.min,Math.min(M.max,Math.round(sector.size*sc.factor/10)*10));
     const ground=(C.sectorGround&&C.sectorGround[sector.key]||'').toLowerCase();
     card.append(el('p','cc-body-text cc-ground','Ground: '+C.operationGround(size,sc)+(ground?' — '+ground:'')+'.'));
    }
   }
   if(ch.losses&&ch.kind!=='deceive')card.append(statRow([
    ['OURS',ch.ours],
    ['THEIRS (EST.)',ch.known===false?'≈'+ch.theirs:ch.theirs],
    ['PREPARED',ch.worksKnown===false?'unknown':pct(ch.prepared),ch.worksKnown!==false&&ch.prepared>.6?'bad':''],
    ['LIKELY HIT',ch.losses[0]+'–'+ch.losses[1],ch.losses[1]>=ch.ours*.3?'bad':'']
   ]));
   /* Who goes (Theatre 5.0): the sections on it, chosen by the staff and changeable here, within what the work
      needs. The ones who do not go hold the line and rest. */
   if(ch.force&&ch.force.all&&ch.force.all.length)card.append(forcePicker(ch));
   /* The staff's own record, and the company's condition, where they change the estimate. */
   if(ch.losses&&C.estimateNote){const n=C.estimateNote(campaign,ch.kind);if(n)card.append(el('p','cc-body-text cc-note',n));}
   if(ch.losses&&ch.tired>(C.weeksModel?.fatigue?.shows??.25))card.append(el('p','cc-body-text cc-note',
    'The company is '+C.fatigueWord(ch.tired)+': slower, shakier, and the estimate allows for it.'));
   if(ch.foothold&&ch.night)card.append(statRow([['GOING',ch.men],['WHEN','Night'],['GROUND','The beach']]));
   if(ch.deep){
    card.append(statRow([['GOING',ch.men+' of '+ch.detachment],['WHEN','Night'],['GROUND','Theirs']]));
    card.append(el('p','cc-body-text cc-note','The likely hit is '+((campaign.deepTasks||[]).length?'what the detachments’ last night tasks actually cost.':'the staff’s guess: no detachment has been out on one yet.')+' The company holds its ground this week.'));
   }
   if(ch.kind==='recon'||ch.kind==='raid'){
    card.append(statRow([['GOING',ch.men],['WHEN','Night'],['GROUND','Theirs']]));
    card.append(el('p','cc-body-text cc-note',ch.fromRecord?'The likely hit is what the last '+(ch.kind==='raid'?'raids':'patrols')+' actually cost.':'The likely hit is the staff’s guess: the company has no record of '+(ch.kind==='raid'?'raiding':'patrolling')+' yet.'));
   }
   if(ch.kind==='deceive'&&ch.stores)card.append(el('p','cc-body-text cc-note','Costs '+Object.entries     (ch.stores).map(([k,n])=>n+' '+(k==='fuel'?'litres of fuel':k==='sandbag'?'bundles of sandbags':k)).join(' and ')+', and nobody is shot at.'));
   let decoy=null;
   if(ch.kind==='deceive'&&ch.decoys){
    decoy=el('select','cc-select');
    for(const d of ch.decoys)decoy.append(new Option('Point them at '+d.name,d.key));
    card.append(decoy);
   }
   const labels     ={hold:'HOLD THE LINE',defend:'MEET THEIR ATTACK →',recon:'SEND THE PATROL →',raid:'RAID →',deceive:'DECEIVE THEM',
    outpost:'TAKE THE OUTPOST →',ambush:'LAY THE AMBUSH →',push:'THE BATTALION ATTACKS →',offensive:'MEET THEIR OFFENSIVE →',
    landing:'LAND →',...Object.fromEntries(Object.entries     (C.footholdModel?C.footholdModel.ops:{}).map(([k,o])=>[k,o.label])),
    ...Object.fromEntries(Object.entries     (C.deepModel?C.deepModel.kinds:{}).map(([k,o])=>[k,o.label]))};
   if(ch.foothold&&ch.kind==='hold')labels.hold='WAIT A WEEK';
   const go=el('button','cc-small',labels[ch.kind]||'ATTACK →');
   go.onclick=()=>{
    if(ch.kind==='hold'){q('#ccHold').click();return;}
    if(ch.kind==='deceive'){
     const r=C.deceive(campaign,decoy.value);
     if(typeof r==='string'){q('#ccNote').textContent=r;return;}
     /* Whether it worked is not something we are told: it shows in where their reserve goes. */
     q('#ccNote').textContent='The deception is laid. Whether their staff believed it will show in where their reserve goes.'+
      (r&&r.replacements?' '+r.replacements+' replacements came up.':'')+(C.save(campaign)?'':' (Could not save.)');
     render();return;
    }
    const error=C.setOperationKind(campaign,ch.kind);
    if(error){q('#ccNote').textContent=error;return;}
    deploy();
   };
   card.append(go);
   list.append(card);
  }
  week.append(list);
  pane.append(week);
 }

 if(theatre){
  const orders=section('Orders',
   'The theatre has given the company one objective. The map screen is where a different one is chosen.');
  orders.append(el('p','cc-lead','Take '+theatre.objectiveName+'.'));
  const target=campaign.theatre.nodes[theatre.objective];
  /* The same estimate the week's choices use, from the intelligence picture only. */
  const est=C.sectorEstimate?C.sectorEstimate(campaign,theatre.objective):null;
  orders.append(el('p','cc-body-text',
   (C.SECTORS.find((x     )=>x.key===theatre.objective)||{}).note||''));
  orders.append(statRow([
   ['GARRISON (EST.)',est?(est.known?est.garrison:'≈'+est.garrison):'unknown'],
   ['PREPARED',est&&est.fortification!=null?pct(est.fortification):'unknown',est&&est.fortification>.6?'bad':''],
   ['AXES ONTO IT',theatre.choices?C.theatreObjectives(campaign).find((o     )=>o.key===theatre.objective)?.axes||1:1],
   ['SEASON',theatre.season],
   ['WEEK',theatre.week],
   ['SUPPLY',pct(theatre.supply),theatre.supply<.6?'bad':''],
   ['SECTORS HELD',theatre.mine],
   ['OUT OF SUPPLY',theatre.isolated,theatre.isolated?'bad':'']
  ]));
  orders.append(el('p','cc-note',theatre.seasonNote));

  /* The odds, stated plainly. The campaign always knew this and never said it, and a company
     that walks into a sector holding half again its own number is a company that comes back
     as a third of itself. The estimate carries the same error as everything else on the
     intelligence screen, which is why it says "about". */
  const settings=C.operationSettings(campaign);
  const odds=settings.odds;
  if(odds&&odds.theirs){
   /* The same estimate as the rest of the brief. This was a third figure: the true number they will
      field, scaled by how good our intelligence is — so perfect intelligence overestimated them. */
   const ours=odds.ours,theirs=est?est.garrison:Math.round(odds.theirs);
   const ratio=ours/Math.max(1,theirs);
   const line=el('p',ratio<1?'cc-warn':'cc-body-text',
    'We would field '+ours+' men against about '+theirs+' on the position'+
    (est&&est.fortification==null?', their works unknown':est&&est.fortification>.3?', dug in':'')+'. '+
    (ratio>=1.6?'That is the weight an attack wants.'
     :ratio>=1.15?'Adequate, if the ground helps.'
     :ratio>=.95?'Even. An attack into a prepared position at even numbers is expensive.'
     :'We would be attacking uphill and outnumbered. Hold the line and rebuild, or find somewhere thinner.'));
   orders.append(line);
  }
  pane.append(orders);
 }

 if(stores){
  const logistics=section('Logistics');
  const worst=stores.worst;
  logistics.append(statRow([
   ['CREDIT',num(stores.credit)],
   [worst?worst.label.toUpperCase():'STOCK',
    worst?worst.operations.toFixed(1)+' ops':'—',
    worst&&worst.operations<1.2?'bad':'']
  ]));
  if(worst&&worst.operations<1)
   logistics.append(el('p','cc-warn','The company cannot fill its basic loads. Men will deploy short.'));
  pane.append(logistics);
 }

 if(people){
  const men=section('The company');
  men.append(statRow([
   ['SECTIONS',people.sections],
   ['COHESION',pct(people.cohesion)],
   ['CLOSE BONDS',people.close],
   ['DEEP BONDS',people.deep],
   ['GRIEVING',people.grieving,people.grieving?'bad':''],
   ['ROLL OF HONOUR',people.roll,'bad']
  ]));
  pane.append(men);
 }

 const last=campaign.history[campaign.history.length-1];
 if(last){
  const report=section('Operation '+last.operation+' — '+last.result);
  const lines=[];
  if(last.killed.length)lines.push('Killed: '+last.killed.join(', '));
  if(last.wounded.length)lines.push('Wounded: '+last.wounded.join(', '));
  if(last.captured&&last.captured.length)lines.push('Taken prisoner: '+last.captured.join(', '));
  if(last.invalided&&last.invalided.length)lines.push('Invalided out: '+last.invalided.join(', '));
  if(last.returned.length)lines.push('Returned to duty: '+last.returned.join(', '));
  if(last.lostBetween&&last.lostBetween.length)
   lines.push('Lost holding ground between operations: '+last.lostBetween.join(', '));
  lines.push('Replacements: '+last.replacements);
  if(last.prisonersTaken)lines.push('Prisoners taken: '+last.prisonersTaken);
  if(last.grief&&last.grief.length)
   lines.push('Grief: '+last.grief.map((g     )=>g.name+' ('+g.kind+(g.permanent?', lasting':'')+')').join(', '));
  if(last.sabotage&&last.sabotage.length)
   lines.push('Against us: '+last.sabotage.map((x     )=>x.label+' — '+x.effect).join(' / '));
  for(const line of lines)report.append(el('p','cc-body-text',line));
  if(last.note)report.append(el('p','cc-warn',last.note));
  pane.append(report);
 }
}

/* ---- the front ------------------------------------------------------------------------------------ */

function renderFront(pane     ){
 if(!C.theatreOf){pane.append(el('p','cc-note','The theatre map is not loaded.'));return;}
 const t=C.theatreOf(campaign);
 const objectives=C.theatreObjectives(campaign);
 const picture=C.opforPicture?C.opforPicture(campaign):{accuracy:0,sectors:[]};
 const known=new Map((picture.sectors||[]).map((s     )=>[s.key,s]));

 /* The map of the theatre (campaign-map.js): the ground, the line, who is where and what is coming. Click a
    sector to see it; one we can reach can be made the objective from there. */
 const s=section('The front',
  'Ours washed blue, theirs ochre; the heavy line is the front, its teeth towards them. Hatched ground is out of supply. '+
  'Their garrisons are the staff’s estimate — a question mark where nobody knows. Scroll to zoom, drag to move, double-click to fit.');
 const layout=el('div','cc-front');
 const mapBox=el('div','cc-front-map'),side=el('div','cc-front-side');
 layout.append(mapBox,side);s.append(layout);pane.append(s);
 const showSector=(key     )=>{
  side.replaceChildren();
  if(!key){side.append(el('p','cc-note','Click a sector on the map.'));return;}
  const node=t.nodes[key],sec=C.SECTORS.find((x     )=>x.key===key)||{};
  side.append(el('b','cc-front-name',sec.name||key));
  side.append(el('p','cc-body-text',sec.note||''));
  const est=node.held===1&&C.sectorEstimate?C.sectorEstimate(campaign,key):null;
  side.append(statRow(node.held===0?[
   ['HELD','ours'],['SUPPLY',node.supplied?'in supply':'CUT OFF',node.supplied?'':'bad'],['DUG IN',pct(node.fortification)]
  ]:[
   ['HELD','theirs','bad'],['GARRISON',est?(est.known?est.garrison:'≈'+est.garrison):'?'],['DUG IN',est&&est.fortification!=null?pct(est.fortification):'unknown']
  ]));
  const def=C.defencesAt?C.defencesAt(campaign,key):null;
  if(def&&def.described&&def.described.length)side.append(el('p','cc-note','Works: '+def.described.join(', ')+'.'));
  const reach=objectives.find((o     )=>o.key===key);
  if(reach){
   side.append(el('p','cc-body-text','We touch it from '+reach.from.map((k     )=>(C.SECTORS.find((x     )=>x.key===k)||{}).name||k).join(' and ')+'.'+
    (reach.opens?' Taking it opens '+reach.opens+' more of theirs.':'')+(reach.cuts?' It would cut '+reach.cuts+' of theirs off from the citadel.':'')));
   const b=el('button','cc-small'+(t.objective===key?' on':''),t.objective===key?'THE OBJECTIVE':'MAKE IT THE OBJECTIVE');
   b.onclick=()=>{const error=C.setObjective(campaign,key);q('#ccNote').textContent=error||('Next objective: '+(sec.name||key)+'.');C.save(campaign);render();};
   side.append(b);
  }else if(node.held===1)side.append(el('p','cc-note','Nothing of ours touches it yet.'));
  const ev=(t.events||[]).filter((e     )=>e.text&&e.text.includes((sec.name||'').replace(/^The /,''))).slice(0,4);
  if(ev.length){side.append(el('p','cc-note','On it: '+ev.map((e     )=>'op '+e.operation+' — '+e.text).join(' · ')));}
 };
 if(window.CinderTheatreMap){
  const m=CinderTheatreMap.mount(mapBox,campaign,{height:470,interactive:true,selected:t.objective,onSelect:showSector});
  showSector(t.objective);
 }else mapBox.append(el('p','cc-note','The theatre map is not loaded.'));

 const choices=section('What we can reach',
  'Depth is how far forward it is. Taking a sector that cuts their ground off from the citadel is '+
  'worth more than the sector itself.');
 choices.append(table(
  ['Sector','Depth','Value','Garrison (est.)','Prepared','Axes','Opens','Cuts off',''],
  objectives.map((o     )=>{
   const estimate     =known.get(o.key);
   const button=el('button','cc-small'+(t.objective===o.key?' on':''),
    t.objective===o.key?'OBJECTIVE':'SELECT');
   button.onclick=()=>{const error=C.setObjective(campaign,o.key);
    q('#ccNote').textContent=error||'';render();};
   return{cells:[o.name,o.depth,o.value,
    estimate&&estimate.garrison!=null?estimate.garrison:'unknown',
    pct(o.fortification),o.axes,o.opens,o.cuts||'—',button],
    tone:o.cuts?'good':''};
  })));
 pane.append(choices);

 /* The fighting patrol. Enemy defences could only be reduced by assaulting the sector they were
    on, which left a company that had been beaten once with no answer at all: the garrison and
    the wire in front of it grew every quiet week and the only way to shrink either was to attack
    into ground it had already lost at. */
 if(C.canRaid){
  const patrol=section('Fighting patrol',
   'A party goes out at night, cuts the wire, lifts what it can of the minefield and comes back. '+
   'It is the scouts, the engineers and the breacher that make it work, and it does not always '+
   'come back with everybody. Concrete is a job for an assault, not a patrol.');
  const rows=objectives.map((o     )=>{
   const refusal=C.canRaid(campaign,o.key);
   const node=t.nodes[o.key];
   const level=Object.values     (node.defences||{}).reduce((a,b)=>a+b,0);
   const go=el('button','cc-small',refusal?'—':'SEND');
   go.disabled=!!refusal;
   if(refusal)go.title=refusal;
   go.onclick=()=>{
    const r=C.raid(campaign,o.key);
    q('#ccNote').textContent=r.note;
    if(r.ok)C.save(campaign);
    render();
   };
   return{cells:[o.name,level||'nothing dug',
    C.defencesAt?(C.defencesAt(campaign,o.key).described||[]).join(', ')||'—':'—',go],
    tone:refusal?'':'good'};
  });
  patrol.append(table(['Sector','Works','What is on it',''],rows));
  const log=(C.worksSummary?C.worksSummary(campaign).raids:[])||[];
  if(log.length)
   patrol.append(table(['Op','Sector','Result','Broke','Theirs','Ours'],
    log.map((r     )=>({cells:[r.operation,
     (C.SECTORS.find((x     )=>x.key===r.sector)||{}).name||r.sector,
     r.success?'got in':'beaten off',
     r.broke&&r.broke.length?r.broke.map((b     )=>b.label.toLowerCase()+(b.levels>1?' \u00d7'+b.levels:'')).join(', '):'\u2014',
     r.killed||0,
     r.lost.length?(()=>{const box=el('span','cc-names');
      r.lost.forEach((x     ,i     )=>{box.append(name(x.id,x.name+(x.state==='DEAD'?' (killed)':'')));
       if(i<r.lost.length-1)box.append(document.createTextNode(', '));});
      return box;})():'none'],
     tone:r.success?'good':'bad'}))));
  pane.append(patrol);
 }

 const ours=C.theatreExposed(campaign);
 if(ours.length){
  const risk=section('What they can reach',
   'Ours, with their ground touching it. They choose from this list between operations, and they '+
   'do not wait for us to be there.');
  risk.append(table(['Sector','Prepared','In supply','Losing it cuts off'],
   ours.map((o     )=>({cells:[(C.SECTORS.find((x     )=>x.key===o.key)||{}).name||o.key,
    pct(o.fortification),o.supplied?'yes':'NO',o.cuts||'—'],
    tone:!o.supplied||o.cuts?'bad':''}))));
  pane.append(risk);
 }
}

/* ---- order of battle --------------------------------------------------------------------------------- */

function renderOrbat(pane     ){
 if(!C.orbatOf){pane.append(el('p','cc-note','The order of battle is not loaded.'));return;}
 const orbat=C.orbatOf(campaign);
 const P=C.peopleModel;

 const head=section('Order of battle',
  'Click a man to pick him up, then click a section to post him there. Posting costs the section '+
  'he leaves some of what it has learned, and re-roling a section costs it nearly half.');
 const add=el('div','cc-row');
 for(const [key,template] of Object.entries     (P.TEMPLATES)){
  if(key==='depot')continue;
  const b=el('button','cc-small','+ '+template.label);
  b.title=template.note;
  b.onclick=()=>{const error=C.addSection(campaign,key);q('#ccNote').textContent=error||'';render();};
  add.append(b);
 }
 head.append(add);
 pane.append(head);

 const grid=el('div','cc-orbat');
 for(const s of orbat.sections){
  const readiness=C.sectionReadiness(campaign,s);
  const card=el('div','cc-section-card'+(s.type==='depot'?' depot':'')+
   (readiness.deployable||s.type==='depot'?'':' short'));
  const title=el('div','cc-section-head');
  title.append(el('b',null,s.name));
  title.append(el('span','cc-tag',P.TEMPLATES[s.type].label));
  card.append(title);

  if(s.type!=='depot'){
   card.append(el('div','cc-meter-label',
    readiness.fit+'/'+readiness.establishment+' fit · cohesion '+pct(s.cohesion)+
    (readiness.missing.length?' · short of '+readiness.missing.map((m     )=>m.short+' '+m.role).join(', '):'')));
   const meter=el('div','cc-meter');
   const fill=el('i');fill.style.width=pct(s.cohesion);meter.append(fill);
   card.append(meter);
   /* Where they come from: a section raised out of a founding syndicate says so, and how many of
      the men in it are still the men who trained together. */
   if(s.syndicate){
    const same=s.members.filter((id     )=>{const m=campaign.roster.find((x     )=>x.id===id);
     return m&&m.academy&&m.academy.course+' · '+m.academy.syndicate===s.syndicate;}).length;
    const [course,syn]=s.syndicate.split(' · ');
    card.append(el('div','cc-meter-label','Trained together: '+syn+' syndicate, '+course.replace('Founding Course, ','')+
     ' · '+same+' of '+s.members.length+' still with it'));
   }
  }

  const list=el('ul','cc-men');
  for(const id of s.members){
   const man=campaign.roster.find((x     )=>x.id===id);
   if(!man)continue;
   const item     =el('li','cc-man'+(selected===id?' picked':'')+
    (man.state!=='FIT'?' unfit':'')+(s.commander===id?' commands':''));
   const grief=campaign.bonds&&campaign.bonds.grief[id];
   const officer=C.officerProfile&&s.commander===id?C.officerProfile(campaign,id):null;
   const heading=el('b');
   heading.append(name(id,man.name));
   if(officer)heading.append(el('i','cc-rank',' '+officer.rank+' · '+officer.label));
   item.append(heading);
   const bonds=C.bondsOf(campaign,id).filter((b     )=>b.strength>=P.closeAt&&b.state!=='DEAD');
   item.append(el('span','cc-man-note',
    man.role+' · '+man.operations+' ops'+
    (man.state==='WOUNDED'?' · WOUNDED'+(man.invalided?' (invalided)':' '+man.outFor):'')+
    (man.state==='CAPTURED'?' · PRISONER':'')+
    (bonds.length?' · '+bonds.length+' close':'')+
    (grief?' · grieving for '+grief.for:'')));
   item.onclick=()=>{selected=selected===id?null:id;render();};
   list.append(item);
  }
  card.append(list);

  const actions=el('div','cc-row');
  const post     =el('button','cc-small',selected?'POST HERE':'—');
  post.disabled=!selected;
  post.onclick=()=>{
   const error     =C.postSoldier(campaign,selected,s.key);
   q('#ccNote').textContent=error||'';
   if(!error)selected=null;
   render();
  };
  actions.append(post);
  if(s.type!=='depot'){
   const role=el('select','cc-small');
   for(const [key,template] of Object.entries     (P.TEMPLATES)){
    if(key==='depot')continue;
    const o=new Option(template.label,key);
    if(key===s.type)o.selected=true;
    role.add(o);
   }
   role.onchange=()=>{const error=C.retypeSection(campaign,s.key,role.value);
    q('#ccNote').textContent=error||'';render();};
   actions.append(role);
   const disband=el('button','cc-small danger','DISBAND');
   disband.onclick=()=>{const error=C.disbandSection(campaign,s.key);
    q('#ccNote').textContent=error||'';render();};
   actions.append(disband);
  }
  card.append(actions);
  grid.append(card);
 }
 pane.append(grid);

 if(selected){
  const man     =campaign.roster.find((x     )=>x.id===selected);
  if(man){
   const detail=section(man.name);
   detail.append(el('p','cc-body-text',
    man.role+' · '+man.serviceMonths+' months in service · '+man.operations+
    ' operations · '+man.kills+' credited · '+man.wounds.length+' wounds on his record.'));
   const bonds=C.bondsOf(campaign,man.id).slice(0,8);
   if(bonds.length)detail.append(table(['Bonded to','Strength','State'],
    bonds.map((b     )=>[b.name,pct(b.strength),b.state])));
   const grief=campaign.bonds&&campaign.bonds.grief[man.id];
   if(grief)detail.append(el('p','cc-warn',
    'Grieving for '+grief.for+' — '+grief.kind+
    (grief.permanent?'. It does not look like lifting.':'. Expected to pass.')));
   pane.append(detail);
  }
 }
}

/* ---- stores ----------------------------------------------------------------------------------------- */

function renderStores(pane     ){
 if(!C.storesOf){pane.append(el('p','cc-note','The quartermaster is not loaded.'));return;}
 const st=C.storesOf(campaign);
 const model=C.stores;
 const endurance=C.storeEndurance(campaign);

 const head=section('Stores',
  'Endurance is how many operations the company can fight on what is in the boxes. Anything under '+
  'one means the men deploy short. Prices move: buying a thing makes the next lot of it cost more.');
 head.append(statRow([['CREDIT',num(Math.floor(st.credit))],
  ['WORKSHOP HOURS',num(st.held.hours)],
  ['POWDER',num(st.held.powder)],['STEEL',num(st.held.steel)]]));
 pane.append(head);

 const groups={ammunition:'Ammunition',medical:'Medical',stores:'Stores',raw:'Raw stock'};
 for(const [group,label] of Object.entries     (groups)){
  const keys=model.ORDER.filter((k     )=>model.ITEMS[k].group===group);
  if(!keys.length)continue;
  const s=section(label);
  s.append(table(
   ['Nature','Held','Per operation','Endurance','Price','Buy','Build'],
   keys.map((key     )=>{
    const item=model.ITEMS[key];
    const e=endurance[key];
    const buy=el('div','cc-buy');
    for(const n of buyAmounts(key)){
     const b=el('button','cc-small','+'+num(n));
     b.title=num(C.storePrice(campaign,key,n))+' credit';
     b.onclick=()=>{const error=C.buyStores(campaign,key,n);
      q('#ccNote').textContent=error||('Bought '+num(n)+' '+item.label.toLowerCase()+'.');render();};
     buy.append(b);
    }
    let build     ='—';
    if(C.canBuild(key)){
     build=el('div','cc-buy');
     for(const n of buyAmounts(key)){
      const b=el('button','cc-small','+'+num(n));
      b.title=Object.entries     (item.build).map(([k,v])=>Math.ceil(v*n)+' '+k).join(', ');
      b.onclick=()=>{const error=C.buildStores(campaign,key,n);
       q('#ccNote').textContent=error||('Made '+num(n)+' '+item.label.toLowerCase()+'.');render();};
      build.append(b);
     }
    }
    return{cells:[item.label,num(st.held[key]),e?num(e.perOperation):'—',
     e?e.operations.toFixed(1):'—',
     item.price?(item.price*(st.scarcity[key]||1)).toFixed(2):'—',
     buy,build],
     tone:e&&e.operations<1?'bad':e&&e.operations<1.3?'warn':''};
   })));
  pane.append(s);
 }

 const last=st.log[0];
 if(last){
  const used=section('Operation '+last.operation+' expenditure');
  used.append(table(['Nature','Used'],
   Object.entries     (last.used).map(([key,n])=>[model.ITEMS[key].label,num(n)])));
  pane.append(used);
 }
}
function buyAmounts(key     ){
 const price=C.stores.ITEMS[key].price;
 if(price>=200)return[1,5];
 if(price>=50)return[5,25];
 if(price>=5)return[25,100];
 return[500,2000];
}

/* ---- intelligence --------------------------------------------------------------------------------- */

function renderIntel(pane     ){
 if(!C.opforPicture){pane.append(el('p','cc-note','No intelligence branch is loaded.'));return;}
 const picture=C.opforPicture(campaign);
 const opfor=campaign.opfor||{};

 const head=section('Our picture of them',
  'Everything on this screen is an estimate. The confidence figure is what it is built on: the '+
  'scouts still on the roll, the prisoners we have taken and questioned, and how recently we '+
  'were in contact. A low confidence does not mean the numbers are missing — it means they are wrong.');
 head.append(statRow([
  ['CONFIDENCE',pct(picture.accuracy),picture.accuracy<.4?'bad':picture.accuracy>.7?'good':''],
  ['STRENGTH (EST.)',picture.strength],
  ['RESERVE (EST.)',picture.reserve===null?'unknown':picture.reserve],
  ['DOCTRINE',picture.doctrine],
  ['MORALE',picture.morale],
  ['PRISONERS QUESTIONED',campaign.interrogations||0]
 ]));
 if(picture.doctrineNote)head.append(el('p','cc-body-text',picture.doctrineNote));
 head.append(el('p','cc-body-text','Their own intelligence: '+picture.theirIntel+'.'));
 if(picture.expects)head.append(el('p','cc-warn',
  'They appear to be expecting an attack on '+
  ((C.SECTORS.find((s     )=>s.key===picture.expects)||{}).name||picture.expects)+'.'));
 pane.append(head);

 const counter=section('Counter-intelligence',
  'A prisoner in our cage is a man not reporting to them. Every one taken and processed on the '+
  'field costs them a little of what they know about us — which is the reason prisoner handling '+
  'is worth the escorts it costs.');
 counter.append(statRow([
  ['SCOUTS',campaign.roster.filter((s     )=>s.state==='FIT'&&s.role==='SCOUT').length],
  ['OUR MEN IN THEIR HANDS',campaign.roster.filter((s     )=>s.state==='CAPTURED').length,'bad'],
  ['THEIR ESTIMATE OF US',pct(opfor.intel||0),(opfor.intel||0)>.65?'bad':'']
 ]));
 pane.append(counter);

 if(opfor.sabotage&&opfor.sabotage.length){
  const s=section('Against us','What they have done that was not a battle.');
  s.append(table(['Op','Action','Effect'],
   opfor.sabotage.map((x     )=>({cells:[x.operation,x.label,x.effect],tone:'bad'}))));
  pane.append(s);
 }
 if(opfor.operations&&opfor.operations.length){
  const s=section('Their movements','Reported by patrols, prisoners and the fact of it happening.');
  s.append(table(['Op','Observed'],opfor.operations.map((x     )=>[x.operation,x.text])));
  pane.append(s);
 }
}

/* ---- the roll ----------------------------------------------------------------------------------------- */

function renderRoll(pane     ){
 const roll=(campaign.bonds&&campaign.bonds.roll)||[];
 const s=section('Roll of honour',
  'Every man the company has lost, what he was, and who is still carrying it.');
 if(!roll.length)s.append(el('p','cc-note','Nobody yet.'));
 else s.append(table(['Name','Role','Section','Op','Operations','Credited','Mourned by'],
  roll.map((r     )=>({cells:[name(r.id,r.name),r.role,r.section,r.operation,r.operations,r.kills,
   r.mournedBy.length?r.mournedBy.join(', '):'—'],tone:'bad'}))));
 pane.append(s);

 const hurt=campaign.roster.filter((x     )=>x.state==='WOUNDED');
 if(hurt.length){
  const w=section('In hospital');
  w.append(table(['Name','Role','Back in','Wounds'],
   hurt.map((x     )=>[name(x.id,x.name),x.role,
    x.invalided?'never — invalided out':x.outFor+' operations',x.wounds.length])));
  pane.append(w);
 }
 const held=campaign.roster.filter((x     )=>x.state==='CAPTURED');
 if(held.length){
  const p=section('In their hands',
   'They are questioned the way we question theirs. Each one makes their picture of us better.');
  p.append(table(['Name','Role','Operations'],
   held.map((x     )=>[name(x.id,x.name),x.role,x.operations])));
  pane.append(p);
 }
}

/* ---- honours ------------------------------------------------------------------------------------------

   Who wears what, and what for (campaign-honours.js). The gallantry roll with every citation, then the
   company as a parade: every man with anything, his ribbons in the order they are worn. */
function renderHonours(pane     ){
 if(!C.honoursOf){pane.append(section('Honours','The honours are not loaded.'));return;}
 const H=C.honoursOf(campaign);
 const head=section('Honours and awards',
  'What the company has been given, and for what. Gallantry is recommended from what the battle actually counted and comes back from '+
  'the chain as it comes back — sometimes a step down. Service is the star (three operations, and a clasp for each landmark after), the '+
  'wound stripe and the combat badge. The depot’s nods — the cup, top of the class, best shot — are worn last.');
 head.append(statRow([
  ['EMBER CROSS',H.counts.ember,H.counts.ember?'good':''],
  ['GALLANTRY MEDAL',H.counts.gallantry,H.counts.gallantry?'good':''],
  ['MENTIONED',H.counts.mention],
  ['CINDERLINE STAR',H.counts.star],
  ['WOUND STRIPES',H.counts.wound,H.counts.wound?'bad':''],
  ['COMBAT BADGE',H.counts.combat],
  ['DEPOT HONOURS',H.counts.depot]
 ]));
 pane.append(head);
 const roll=section('The gallantry roll','Every award and mention, newest first, in the words of the citation.');
 if(!H.awards.length)roll.append(el('p','cc-note','Nobody yet. It is meant to be rare.'));
 for(const a of H.awards){
  const row=el('div','cc-citation');
  const b=el('b');
  const kind=C.honoursModel.awards[a.kind];
  if(kind&&window.CinderRibbons)b.append(CinderRibbons.one({kind:a.kind,label:a.label,ribbon:kind.ribbon,count:1}));
  b.append(name(a.id,a.name),el('span',null,' — '+a.label+' · operation '+a.operation+(a.posthumous?' · posthumous':'')+
   (a.state==='DEAD'&&!a.posthumous?' · since killed':'')));
  row.append(b,el('p','cc-body-text',a.text+(a.recommended?' He was recommended for the '+a.recommended+'.':'')));
  roll.append(row);
 }
 pane.append(roll);
 const parade=section('On parade','Every man with anything on his chest, the most decorated first.');
 if(!H.wearers.length)parade.append(el('p','cc-note','Nobody has anything yet.'));
 else parade.append(table(['Name','Role','','Ribbons'],H.wearers.map((w     )=>({tone:w.state==='DEAD'?'bad':'',cells:[
  name(w.id,w.name),w.role,w.state==='DEAD'?'killed':w.state==='WOUNDED'?'in hospital':w.state==='CAPTURED'?'in their hands':'',
  window.CinderRibbons?CinderRibbons.bar(w.ribbons,true):w.ribbons.map((r     )=>r.short).join(' ')]}))));
 pane.append(parade);
}

/* ---- debrief ------------------------------------------------------------------------------------------ */

/* What a week that was not an ordinary attack produced — a patrol's count, a raid's prisoners, a
   deception laid — and how the staff's estimate compared with what it cost. The staff say what they
   know: whether their staff believed a deception shows only in where their reserve goes. */
function weekLines(r     ){
 const out=[];
 const sector=r.recon?.sector||r.sector;
 const where=sector?sectorName(sector):'the position';
 if(r.recon){
  const p=r.recon;
  if(!p.returned)out.push('The patrol onto '+where+' did not come back.');
  else{
   const found=[p.seen+' of them counted'];
   if(p.works)found.push(p.works+' fire position'+(p.works===1?'':'s')+' seen');
   if(p.minefields)found.push(p.minefields+' minefield'+(p.minefields===1?'':'s')+' found and marked on the map');
   out.push('The patrol came back from '+where+(p.compromised?' after being seen'+(p.alarm?' ('+p.alarm.toLowerCase()+')':''):' without being seen')+': '+found.join(', ')+'.');
   if(p.estimate!=null)out.push('On what it saw the staff put the garrison at about '+p.estimate+'. The next attack is planned on that for two weeks.');
  }
 }
 if(r.raid){
  const p=r.raid;
  out.push(p.prisoners?'The raid came back with '+p.prisoners+' prisoner'+(p.prisoners===1?'':'s')+(p.searched?' and whatever was in the position':'')+'. What they say goes into the staff picture.'
   :p.searched?'The raid got into the position and searched it, but came back with nobody.'
   :p.compromised?'The raid was found before it got in, and came back.':'The raid did not get into the position.');
 }
 if(r.deception){
  const name=sectorName(r.deception.decoy);
  out.push('A week of dummy positions and radio traffic towards '+name+'. Whether their staff believed it will show in where their reserve goes.');
 }
 if(r.estimate)out.push('The staff estimated about '+r.estimate.predicted+' casualties for this one; it cost '+r.estimate.actual+'.');
 if(r.fatigue!=null&&C.fatigueWord)out.push('The company is '+C.fatigueWord(r.fatigue)+(r.fatigue>=(C.weeksModel?.fatigue?.shows??.25)?': a week holding the line would give it back some of what it has spent.':'.'));
 return out;
}

function renderDebrief(pane     ){
 const d=C.debriefOf?C.debriefOf(campaign):null;
 const lastWeek=campaign.history[campaign.history.length-1]||{};
 const week=weekLines(lastWeek);
 if(week.length){
  const s=section('The week','What this week found out, took and cost, as the staff have it.');
  for(const line of week)s.append(el('p','cc-body-text',line));
  pane.append(s);
 }
 if(!d){
  if(!week.length)pane.append(section('Debrief','Nothing to report yet: the company has not fought an operation.'));
  return;
 }
 const head=section('Operation '+campaign.operation+' — '+d.result);
 head.append(statRow([
  ['FIELDED',d.fielded],
  ['CAME BACK FIT',d.returned],
  ['WOUNDED',d.hurt.length],
  ['TAKEN',d.taken.length,d.taken.length?'bad':''],
  ['KILLED',d.lost.length,'bad'],
  ['IMPROVED',d.improved.length,'good']
 ]));
 pane.append(head);

 /* From the hospital and the depot this week: who came back from a refresher in a new trade, and
    what the research ward did with the men who volunteered for it. */
 const last=campaign.history[campaign.history.length-1]||{};
 if((last.refreshed&&last.refreshed.length)||(last.research&&last.research.length)){
  const s=section('From the hospital');
  for(const r of last.refreshed||[])s.append(el('p','cc-body-text',r.name+' is back from the depot'+(r.from!==r.to?', retrained from '+r.from+' to '+r.to:', in his old trade')+'.'));
  for(const r of last.research||[])s.append(el('p','cc-body-text',r.name+' — '+r.programme+': '+r.result+'.'));
  pane.append(s);
 }

 if(d.citations.length){
  const s=section(C.awardHonours?'Honours and awards':'Citations',
   C.awardHonours?'What went up the chain for this operation, and what came back. Rare on purpose; each one is on his record for good.':
   'Rare on purpose. Each one goes on the record for the rest of the campaign.');
  for(const item of d.citations){
   const row=el('div','cc-citation');
   const b=el('b');
   const kind=item.kind&&C.honoursModel&&C.honoursModel.awards[item.kind];
   if(kind&&window.CinderRibbons)b.append(CinderRibbons.one({kind:item.kind,label:item.label,ribbon:kind.ribbon,count:1}));
   b.append(name(item.id,item.name),el('span',null,' — '+item.label+(item.posthumous?' (posthumous)':'')));
   row.append(b,el('p','cc-body-text',item.text+(item.recommended?' He was recommended for the '+item.recommended+'.':'')));
   s.append(row);
  }
  pane.append(s);
 }
 /* Service: the first time in action, the wounded, the star and its clasps. */
 const service=(lastWeek.honours&&lastWeek.honours.service)||[];
 if(service.length){
  const count=(k     )=>service.filter((x     )=>x.kind===k&&!x.clasp).length;
  const bits=[];
  if(count('combat'))bits.push(count('combat')+' in action for the first time (Combat Badge)');
  if(count('wound'))bits.push(count('wound')+' wounded (Wound Stripe)');
  if(count('star'))bits.push(count('star')+' reached three operations (Cinderline Star)');
  const clasps=service.filter((x     )=>x.clasp);
  if(clasps.length)bits.push(clasps.length+' earned a clasp to the star');
  if(bits.length){const s=section('Service');s.append(el('p','cc-body-text',bits.join('; ')+'.'));pane.append(s);}
 }

 if(d.notable.length){
  const s=section('Who did what',
   'Superlatives out of counters the simulation keeps anyway. A quiet operation produces a short list.');
  s.append(table(['','Man','Section',''],
   d.notable.map((n     )=>({cells:[n.what,name(n.id,n.name),n.section,n.detail]}))));
  pane.append(s);
 }

 if(d.improved.length){
  const s=section('What they learned',
   'Skills are earned separately, by doing them. A man who never gets to do a thing never gets '+
   'better at it, which is why this list is shorter than the company.');
  s.append(table(['Man','Role','Section','Improved at','Total'],
   d.improved.slice(0,18).map((m     )=>({cells:[
    name(m.id,m.name),m.role,m.section,
    Object.entries     (m.gains).sort((a,b)=>b[1]-a[1])
     .map(pair=>(C.skillLabels[pair[0]]||pair[0])+' +'+(pair[1]*100).toFixed(1))
     .join(', '),
    '+'+(m.gain*100).toFixed(1)],tone:'good'}))));
  pane.append(s);
 }

 if(d.sections.length){
  const s=section('By section');
  s.append(table(['Section','Commander','Strength','Lost','Accounted for'],
   d.sections.map((r     )=>({cells:[r.name,r.commander||'—',r.strength,r.lost,r.kills],
    tone:r.lost>=r.strength/2?'bad':r.lost===0?'good':''}))));
  pane.append(s);
 }

 if(d.lost.length){
  const s=section('Killed');
  s.append(table(['Name','Role','Section','Operations','Career total'],
   d.lost.map((m     )=>({cells:[m.name,m.role,m.section,m.operations,m.kills],tone:'bad'}))));
  pane.append(s);
 }
 if(d.taken.length){
  const s=section('Taken prisoner',
   'They are questioned the way we question theirs. Each one improves their picture of us.');
  s.append(table(['Name','Role','Section'],
   d.taken.map((m     )=>({cells:[m.name,m.role,m.section],tone:'bad'}))));
  pane.append(s);
 }
 if(d.hurt.length){
  const s=section('Wounded');
  s.append(table(['Name','Role','Severity'],d.hurt.map((m     )=>[m.name,m.role,m.severity||'light'])));
  pane.append(s);
 }
 if(d.facts.length){
  const s=section('And');
  for(const fact of d.facts)s.append(el('p','cc-body-text','· '+fact));
  pane.append(s);
 }
}

/* ---- works ------------------------------------------------------------------------------------------ */

function sectorName(key     ){return (C.SECTORS.find((s     )=>s.key===key)||{}).name||key;}

function renderWorks(pane     ){
 if(!C.worksSummary){pane.append(el('p','cc-note','No engineering branch is loaded.'));return;}
 const w=C.worksSummary(campaign);
 const I=C.infrastructureModel;
 const t=C.theatreOf(campaign);

 const head=section('Engineering',
  'Everything here is built by the company\u2019s own engineers out of the company\u2019s own '+
  'stores, and it only works while the sector it is in is held and in supply. Labour is '+
  'engineer-weeks: an engineer is worth eighteen riflemen at this, which is the whole reason '+
  'the establishment has any.');
 head.append(statRow([
  ['LABOUR / WEEK',w.labour],
  ['PROJECTS',w.projects.length],
  ['WEEKS TO FINISH',w.weeksLeft||'—'],
  ['WORKING',w.facilities.length],
  ['IDLE',w.idle.length,w.idle.length?'bad':'']
 ]));
 pane.append(head);

 if(w.projects.length){
  const s=section('Under construction');
  s.append(table(['What','Where','Progress','',''],
   w.projects.map((p     )=>{
    const key=Object.keys(I.FACILITIES).concat(Object.keys(I.DEFENCES))
     .find(k=>(I.FACILITIES[k]||I.DEFENCES[k]).label===p.label);
    const stop=el('button','cc-small danger','CANCEL');
    stop.onclick=()=>{
     q('#ccNote').textContent=C.cancelWork(campaign,p.sector,key)||'Stopped.';
     render();
    };
    return{cells:[p.label,sectorName(p.sector),p.percent+'%',p.stalled||'',stop],
     tone:p.stalled?'bad':''};
   })));
  pane.append(s);
 }

 if(w.facilities.length){
  const s=section('Working');
  s.append(table(['Facility','Where','What it does'],
   w.facilities.map((f     )=>({cells:[f.label,f.at.map(sectorName).join(', '),f.effect],tone:'good'}))));
  pane.append(s);
 }
 if(w.idle.length){
  const s=section('Built but idle',
   'A facility that cannot be paid for or cannot be reached stops working. It has not fallen down.');
  s.append(table(['Facility','Where'],
   w.idle.map((f     )=>({cells:[f.label,sectorName(f.at)],tone:'bad'}))));
  pane.append(s);
 }

 const mine     =Object.values     (t.nodes).filter(n=>n.held===0);
 const build=section('Build',
  'Facilities go behind the line; defences go wherever you expect to be attacked. Defences '+
  'arrive on the battlefield: a sector you have wired and dug is wire and trenches the other '+
  'side has to cross.');
 const chooser=el('div','cc-row');
 const where=el('select','cc-small');
 for(const node of mine)where.add(new Option(sectorName(node.key)+
  (node.supplied?'':' (out of supply)'),node.key));
 const what=el('select','cc-small');
 for(const pair of Object.entries     (I.FACILITIES))
  what.add(new Option('Facility · '+pair[1].label+' ('+pair[1].labour+' wk)','facility:'+pair[0]));
 for(const pair of Object.entries     (I.DEFENCES))
  what.add(new Option('Defence · '+pair[1].label+' ('+pair[1].labour+' wk)','defence:'+pair[0]));
 if(worksChoice)what.value=worksChoice;
 const go=el('button','cc-small','BEGIN');
 go.onclick=()=>{
  const parts=what.value.split(':');
  const error=C.beginWork(campaign,where.value,parts[0],parts[1]);
  q('#ccNote').textContent=error||('Started: '+
   (parts[0]==='facility'?I.FACILITIES[parts[1]].label:I.DEFENCES[parts[1]].label)+
   ' at '+sectorName(where.value)+'.');
  render();
 };
 what.onchange=()=>{worksChoice=what.value;render();};
 chooser.append(where,what,go);
 build.append(chooser);
 const parts=what.value.split(':');
 const spec=(parts[0]==='facility'?I.FACILITIES:I.DEFENCES)[parts[1]];
 if(spec){
  build.append(el('p','cc-body-text',spec.note));
  build.append(el('p','cc-note','Costs '+Object.entries     (spec.stores).map(pair=>
   pair[1]+' '+C.stores.ITEMS[pair[0]].label.toLowerCase()).join(', ')+
   ', and '+spec.labour+' engineer-weeks.'));
 }
 pane.append(build);

 const ground=section('The ground, as it stands',
  'Ours and theirs. Their defences are what the company is attacking into, and they dig every '+
  'week nobody attacks them.');
 ground.append(table(['Sector','Held by','Supply','Defences','Facilities'],
  Object.values     (t.nodes).sort((a,b)=>a.depth-b.depth).map(node=>{
   const def=C.defencesAt(campaign,node.key);
   return{cells:[
    sectorName(node.key),
    node.held===0?'us':'them',
    node.held===0?(node.supplied?'in supply':'CUT OFF'):'—',
    Object.entries     (node.defences||{}).filter(pair=>pair[1]>0)
     .map(pair=>(I.DEFENCES[pair[0]]?I.DEFENCES[pair[0]].label:pair[0])+' x'+pair[1])
     .join(', ')||'none',
    Object.keys(node.facilities||{})
     .map(k=>I.FACILITIES[k]?I.FACILITIES[k].label:k).join(', ')||'—'
   ],tone:node.held===0&&!node.supplied?'bad':def.level>.6?'warn':''};
  })));
 pane.append(ground);
}

/* ---- transport --------------------------------------------------------------------------------------- */

function renderTransport(pane     ){
 if(!C.transportSummary){pane.append(el('p','cc-note','No transport branch is loaded.'));return;}
 const t=C.transportSummary(campaign);
 const model=C.transportModel;

 const head=section('Transport',
  'Everything the theatre allocates arrives at the railhead. What reaches the company is what '+
  'the fleet can carry, and how much that is depends on how far forward the front is, what the '+
  'road is like this month, and how many lorries are still running.');
 head.append(statRow([
  ['LIFT / WEEK',t.tonnesPerWeek+' t'],
  ['ROUND TRIPS',t.tripsPerWeek],
  ['FUEL / WEEK',t.fuelPerWeek+' l'],
  ['FRONT DEPTH',t.depth],
  ['WAITING AT RAILHEAD',t.waiting+' t',t.waiting>t.tonnesPerWeek?'bad':'']
 ]));
 if(t.advice)head.append(el('p','cc-warn',t.advice));
 pane.append(head);

 const fleet=section('The fleet');
 fleet.append(table(['Class','Running','Off the road','','Buy'],
  t.fleet.map((f     )=>{
   const buy=el('div','cc-buy');
   for(const n of [1,3]){
    const b=el('button','cc-small','+'+n);
    b.title=(model.CLASSES[f.key].price*n)+' credit';
    b.onclick=()=>{
     q('#ccNote').textContent=C.buyTransport(campaign,f.key,n)||
      ('Bought '+n+' '+model.CLASSES[f.key].label.toLowerCase()+'.');
     render();
    };
    buy.append(b);
   }
   return{cells:[f.label,f.n,f.broken||'—',f.note,buy],tone:f.broken?'warn':''};
  })));
 pane.append(fleet);

 const waiting=Object.entries     (t.railhead||{}).filter(pair=>pair[1]>0);
 if(waiting.length){
  const s=section('At the railhead',
   'Owned, and not here. This is the difference between having a thing and being able to use it.');
  s.append(table(['Nature','Waiting','Tonnes'],
   waiting.map((pair     )=>[C.stores.ITEMS[pair[0]].label,pair[1],
    (model.WEIGHT[pair[0]]*pair[1]/1000).toFixed(2)])));
  pane.append(s);
 }
 const moved=Object.entries     (t.lastLift||{}).filter(pair=>pair[1]>0);
 if(moved.length){
  const s=section('Last lift forward');
  s.append(table(['Nature','Carried'],
   moved.map(pair=>[C.stores.ITEMS[pair[0]].label,pair[1]])));
  pane.append(s);
 }
 if(t.lost.length){
  const s=section('Lost on the road');
  s.append(table(['Class','What happened','Cargo'],
   t.lost.map((l     )=>({cells:[model.CLASSES[l.cls].label,l.what,
    Object.entries     (l.lost||{}).map(pair=>pair[1]+' '+
     C.stores.ITEMS[pair[0]].label.toLowerCase()).join(', ')||'—'],
    tone:'bad'}))));
  pane.append(s);
 }
}

/* ---- the hospital ----------------------------------------------------------------------------------------

   The men who are not fit, and the two things that can still be done for some of them: a refresher
   at the depot for a man back from a long wound, and the research ward for a man who is never
   coming back to the line otherwise. And the detachments that went in for the starred, with their
   records side by side, because that is what decides who is sent next time. */
function renderHospital(pane     ){
 if(!C.hospitalWard){pane.append(el('p','cc-note','The hospital is not loaded.'));return;}
 const ward=C.hospitalWard(campaign);
 const s=section('The ward',
  'Everybody on the roll who is not fit. A starred man says who went in for him and how. An invalided man will '+
  'not come back to the line; he can volunteer for an experimental programme, which most men do not come back from '+
  'to the line either.');
 s.append(statRow([
  ['IN HOSPITAL',ward.filter((w     )=>!w.invalided&&!w.retraining).length],
  ['AT THE DEPOT',ward.filter((w     )=>w.retraining).length],
  ['INVALIDED',ward.filter((w     )=>w.invalided).length,'bad'],
  ['IN A PROGRAMME',ward.filter((w     )=>w.research).length],
  ['BROUGHT OUT BY A DETACHMENT',campaign.roster.filter((m     )=>m.starred).length]
 ]));
 s.append(table(['Name','Trade','Wound','Out for','Brought out','Now'],
  ward.map((w     )=>{
   let now;
   if(w.research)now=w.research.label+' · week '+(campaign.operation-w.research.since)+' of '+w.research.weeks;
   else if(w.retraining)now='Refresher at the depot';
   else if(w.canResearch){
    const p=C.researchProgrammeFor(campaign.roster.find((m     )=>m.id===w.id));
    now=el('button','cc-small','VOLUNTEER: '+p.label.toUpperCase());
    now.title=p.note+' About '+Math.round(p.success*100)+' in 100 come back to the line.';
    now.onclick=()=>{const e=C.offerResearch(campaign,w.id);q('#ccNote').textContent=e||(w.name+' has volunteered.');C.save(campaign);render();};
   }else now='Recovering';
   return{tone:w.invalided?'bad':'',cells:[name(w.id,w.name),w.role,w.wound||'—',w.invalided?'for good':w.outFor+' op'+(w.outFor===1?'':'s'),
    w.starred?(w.starred.detachment||'a detachment')+(w.starred.method?' · '+w.starred.method:''):'',now]};
  })));
 pane.append(s);
 const back=C.hospitalRefreshable(campaign);
 if(back.length){
  const r=section('Back from a wound',
   'Sent back through the depot, a man does three weeks of trade training and is streamed again on what he can do now. '+
   'He is off the company while he is there.');
  r.append(table(['Name','Trade','Wounds',''],back.map((m     )=>{
   const b=el('button','cc-small','SEND TO THE DEPOT');
   b.onclick=()=>{const e=C.sendToDepot(campaign,m.id);q('#ccNote').textContent=e||(m.name+' is at the depot for three weeks.');C.save(campaign);render();};
   return[name(m.id,m.name),m.role,(m.wounds||[]).map((w     )=>w.region).join(', '),b];
  })));
  pane.append(r);
 }
 const dets=C.academySummary?C.academySummary(campaign).cadre.detachments:[];
 if(dets.length){
  const d=section('Who goes in for them',
   'The detachments, on their records. Each keeps a habit — the way it reaches first — and every task goes down whether it '+
   'worked or not; the next starred man goes to whichever record says it will get him.');
  d.append(table(['Detachment','Habit','Tasks','Recovered','Rate','On foot','By vehicle','By air'],
   dets.map((x     )=>[x.name,x.lean,x.tasks,x.recovered,x.rate==null?'—':pct(x.rate),
    x.methods.foot.recovered+'/'+x.methods.foot.used,x.methods.vehicle.recovered+'/'+x.methods.vehicle.used,
    x.methods.air.recovered+'/'+x.methods.air.used])));
  pane.append(d);
 }
}

/* ---- the founding course ------------------------------------------------------------------------------

   A company raised here is not raised yet: it is at the depot, all of it, on its founding course.
   This is the screen until the board has sat — what week they are in, what they are doing, who is
   still on it, which syndicate is winning — and the only decisions are how long to watch it for
   and what standard to hold it to. The depot itself (Shift-D) shows them doing it. */
function renderFounding(pane     ){
 const f=C.foundingStatus(campaign);
 const head=section('The founding course',
  'Nobody is on the company’s roll who has not passed out of the depot. '+f.enlisted+' men were enlisted for a company of '+
  f.target+', a platoon to a course and four syndicates to a platoon, because the course costs men. The syndicates they train '+
  'in become their sections, and the men they train beside are the men they will go back for.');
 head.append(statRow([
  ['WEEK',f.week+' / '+f.of],
  ['ENLISTED',f.enlisted],
  ['STILL ON THE COURSE',f.courses.reduce((n     ,x     )=>n+x.strength,0)],
  ['PASSED OUT',f.passedSoFar],
  ['WANTED',f.target]
 ]));
 const buttons=el('div','cc-choices');
 const week=el('button','cc-small','TRAIN ONE WEEK');
 /* A week with a force-on-force exercise in it is every bout of it fought out, which takes a few
    seconds for a whole founding intake: each week runs in its own task, with a note saying what the
    course is doing, so the page stays alive while it does. */
 const busy=(on     )=>{for(const b of buttons.querySelectorAll('button'))b.disabled=on;};
 const doing=()=>{
  const w=campaign.founding.week+1,ex=(C.academyModel.EVENTS||[]).find((e     )=>e.week===w&&(e.kind==='exercise'||e.kind==='range'));
  return'Week '+w+' at the depot'+(ex?': '+ex.label.toLowerCase()+(ex.kind==='range'?', every detail fired…':', every bout fought out…'):'…');
 };
 /* The week runs off the page (depot-async.js): the note says what the course is doing and how far it
    has got — which range detail, which bout. */
 const oneWeek=()=>{
  const said=doing();q('#ccNote').textContent=said;
  const step=C.stepAsync?C.stepAsync(campaign,'founding',null,(t     )=>{q('#ccNote').textContent=said+' '+t;}):
   new Promise(r=>setTimeout(()=>r(C.foundingWeek(campaign)),30));
  return step;
 };
 week.onclick=()=>{
  if(!C.foundingPending(campaign))return;
  busy(true);
  oneWeek().then(()=>{busy(false);after();},(err     )=>{busy(false);q('#ccNote').textContent='The week could not be run: '+(err&&err.message||err);});
 };
 const board=el('button','cc-small','TRAIN TO THE BOARD →');
 board.onclick=()=>{
  busy(true);
  const next=()=>{
   if(!C.foundingPending(campaign)||campaign.founding.state!=='TRAINING'){busy(false);after();return;}
   oneWeek().then(()=>{render();busy(true);next();},(err     )=>{busy(false);q('#ccNote').textContent='The week could not be run: '+(err&&err.message||err);});
  };
  next();
 };
 const watch=el('button','cc-small','THE WEEK AT THE DEPOT →');
 watch.title='Everything the depot did this week, class by class, with the bouts and the cup to watch — and the week controls';
 watch.onclick=()=>{if(window.CinderAcademyUI)window.CinderAcademyUI.open('week');};
 buttons.append(week,board,watch);
 head.append(buttons);
 /* What the last week did, here where the week was moved on (academy-classes.js keeps it): the whole of
    it, with everything to watch, is the depot's first screen. */
 const d=C.depotDigest?C.depotDigest(campaign)[0]:null;
 if(d){
  const lines=[];
  for(const g of d.classes)for(const it of g.items)if(['exercise','board','cup','left','incident','honour','selection'].includes(it.kind))
   lines.push((g.id==='depot'?'':g.name.replace(/^Class \d+ · /,'')+': ')+it.text);
  if(lines.length){
   const box=el('div','cc-digest');
   box.append(el('b',null,'Week '+d.week+' at the depot'));
   for(const line of lines.slice(0,8))box.append(el('p','cc-body-text',line));
   if(lines.length>8)box.append(el('p','cc-note','…and '+(lines.length-8)+' more on the depot’s screen.'));
   head.append(box);
  }
 }
 if(C.academySetStandard){
  const label=el('label','cc-field');
  label.append(el('span',null,'STANDARD'));
  const pick=el('select');
  for(const [key,std] of Object.entries     (C.academyModel.standards)){
   const o=el('option',null,std.label);o.value=key;if(key===f.standard)o.selected=true;pick.append(o);
  }
  pick.onchange=()=>{C.academySetStandard(campaign,pick.value);C.save(campaign);render();};
  label.append(pick);
  head.append(label,el('p','cc-body-text',(C.academyModel.standards[f.standard]||{}).note||''));
 }
 pane.append(head);
 if(f.courses.length){
  const s=section('On the course');
  s.append(table(['Course','Week','Phase','On it','Leading syndicate','Last period'],
   f.courses.map((x     )=>[x.name,x.week,x.phase,x.strength+' of '+x.started,
    x.syndicates[0]?x.syndicates[0].name+' ('+x.syndicates[0].points+')':null,
    x.last?x.last.label:null])));
  pane.append(s);
 }
 if(f.boards.length){
  const s=section('Boards');
  s.append(table(['Course','Passed','Discharged','Backsquadded','Top of the course','Syndicate'],
   f.boards.map((b     )=>[b.course,b.passed,b.discharged,b.backsquadded,b.best?b.best.name:null,b.syndicate?b.syndicate.name:null])));
  pane.append(s);
 }
 function after(){
  const done=!C.foundingPending(campaign);
  q('#ccNote').textContent=(done?'The company is raised: '+campaign.roster.length+' men on the roll.':
   'Week '+campaign.founding.week+' at the depot.')+(C.save(campaign)?'':' (Could not save.)');
  if(done)tab='orbat';
  render();
 }
}

/* ---- saves (Saves 5.0, campaign-saves.js) ----------------------------------------------------------------

   Every campaign there is, and every save of each: its autosave, a backup of each of its last three weeks, and
   saves of your own; where they are kept; and a file in and out. Loading another campaign leaves this one in
   its saves, as it is. */
const SV=()=>window.CinderSaves||null;
let savesRead=0;
function kindWord(k     ){return({auto:'Autosave',backup:'Backup',manual:'Your save',import:'Imported',export:'Exported'}       )[k]||k||'Save';}
function whereWord(m     ){
 const w=m&&m.where||[];
 return w.includes('disk')&&w.includes('browser')?'disk + browser':w.includes('disk')?'disk':w.includes('browser')?'this browser':'—';
}
function savedStatus(){
 const box=q('#ccSaved');if(!box)return;
 const S=SV();
 if(!S){box.textContent=campaign?'Saved in this browser.':'';box.className='cc-saved';return;}
 const st=S.status();
 let text='',bad=false;
 if(st.state==='starting')text='Finding the saves…';
 else if(st.state==='saving'||st.pending)text='Saving…';
 else if(st.state==='error'){text='NOT SAVED: '+st.error;bad=true;}
 else if(st.state==='legacy')text=campaign?'Kept in this browser’s small storage — export it to keep it safe.':'';
 else if(st.lastSaved)text='Saved '+S.ago(st.lastSaved)+' · '+(st.where==='disk'?'on disk':'in this browser');
 else if(campaign)text=st.where==='disk'?'Saves are kept on disk, in '+(st.dir||'saves/')+'.':'Saves are kept in this browser.';
 if(battleInProgress())text=(text?text+' · ':'')+'operation '+(campaign.operation+1)+' is being fought';
 box.textContent=text;box.className='cc-saved'+(bad?' bad':'');
}
addEventListener('cinderline:saves',()=>{savedStatus();if(tab==='saves'&&!console_.classList.contains('hidden')&&Date.now()-savesRead>600)render();});
setInterval(savedStatus,15000);

/* A campaign battle that has not finished. While it lasts the week cannot be moved on from here: it is the
   week. It can be abandoned — the campaign is then where it was before the battle began, and the battle is
   only a battle. */
function battleInProgress(){
 return typeof sim!=='undefined'&&!!sim&&!!sim.campaign&&!!campaign&&sim.campaign.state===campaign&&!sim.result&&!sim.campaignAbandoned;
}
function abandonBattle(){
 if(typeof sim!=='undefined'&&sim&&sim.campaign&&!sim.result)sim.campaignAbandoned=true;
}
/* Make a campaign the one open: from a save, or a new one. */
function setCampaign(c     ,note      ){
 if(c!==campaign&&battleInProgress())abandonBattle();
 campaign=c;selected=null;worksChoice=null;recorded=null;
 if(c&&tab==='saves')tab='brief';
 q('#ccNote').textContent=note||'';
 render();
 try{dispatchEvent(new CustomEvent('cinderline:campaign',{detail:{saveId:c&&c.saveId||null}}));}catch(e){}
}
function confirmLeave(what     ){
 if(!battleInProgress())return true;
 return confirm('Operation '+(campaign.operation+1)+' is still being fought. '+what+' abandons it: the company goes back to where it was before it began, and nothing that has happened in it counts.');
}
async function loadSave(id     ){
 const S=SV();if(!S)return;
 if(!confirmLeave('Loading another save'))return;
 q('#ccNote').textContent='Opening the save…';
 try{
  let c;
  try{c=await S.load(id);}
  catch(e     ){
   if(!e.damaged)throw e;
   if(!confirm(e.message+' Open it anyway?')){q('#ccNote').textContent='Not opened.';return;}
   c=await S.load(id,{anyway:true});
  }
  const m=S.list().find((x     )=>x.id===id);
  setCampaign(c,'Opened '+(m?(m.kind==='auto'?'the autosave — '+S.weekLabel(m).toLowerCase():
   kindWord(m.kind).toLowerCase()+' “'+(m.label||S.weekLabel(m))+'”'+(m.kind==='backup'?'':' — '+S.weekLabel(m).toLowerCase())):'the save')+'.');
 }catch(e     ){q('#ccNote').textContent='The save could not be opened: '+(e&&e.message||e);}
}
function slotRow(m     ){
 const S=SV();
 const acts=el('div','cc-buy');
 const ld=el('button','cc-small','LOAD');ld.onclick=()=>loadSave(m.id);
 const ex=el('button','cc-small','EXPORT');ex.title='Write this save to a file you can keep or carry to another machine';
 ex.onclick=()=>S.exportSlot(m.id).then((n     )=>{q('#ccNote').textContent='Exported to '+n+'.';},(e     )=>{q('#ccNote').textContent='Not exported: '+(e&&e.message||e);});
 const rn=el('button','cc-small','RENAME');
 rn.onclick=()=>{const v=prompt('Name this save:',m.label||'');if(v==null)return;S.rename(m.id,v.trim().slice(0,80)).then(()=>render());};
 const del=el('button','cc-small danger','DELETE');
 del.onclick=()=>{
  if(!confirm('Delete '+kindWord(m.kind).toLowerCase()+(m.label?' “'+m.label+'”':'')+' ('+S.weekLabel(m).toLowerCase()+')?'+(whereWord(m).includes('disk')?' On disk it goes to saves/trash.':'')))return;
  S.remove(m.id).then(()=>{q('#ccNote').textContent='Deleted.';render();});
 };
 acts.append(ld,ex);if(m.kind!=='auto')acts.append(rn);acts.append(del);
 return{cells:[kindWord(m.kind),m.kind==='auto'?'—':(m.label||''),S.weekLabel(m),
  (m.fit!=null?m.fit+' fit of '+m.holding:'—'),S.ago(m.savedAt),whereWord(m),S.bytes(m.stored||m.size||0),acts],
  tone:m.kind==='auto'?'good':''};
}
function renderSaves(pane     ){
 const S=SV();
 if(!S){
  const s=section('Saves','This copy of the game keeps one campaign, in this browser.');
  if(campaign){const b=el('button','cc-small','SAVE NOW');b.onclick=()=>{q('#ccNote').textContent=C.save(campaign)?'Saved.':'Could not save.';};s.append(b);}
  pane.append(s);return;
 }
 const st=S.status();
 const head=section('Saves',
  'Every campaign is kept as its autosave — written whenever the campaign is saved, which is after every week, '+
  'every change made here and every operation recorded — a backup of each of its last three weeks, and any saves of your own. '+
  'Going back to an earlier save keeps the later one as a backup. A battle is not saved while it is being fought: the campaign '+
  'is saved before it begins, and a battle abandoned halfway leaves it as it was.');
 head.append(statRow([
  ['KEPT',st.primary?(st.primary.startsWith('on disk')?'On disk':'In this browser'):'Small storage',st.primary?'':'bad'],
  ['COPY',st.mirror?'In this browser':'—'],
  ['CAMPAIGNS',S.campaigns().length],
  ['SAVES',S.list().length],
  ['LAST SAVED',st.lastSaved?S.ago(st.lastSaved):'—']
 ]));
 if(st.dir)head.append(el('p','cc-note','Folder: '+st.dir+(st.gzip?'':' · this browser cannot compress, so its copies are larger')));
 if(st.state==='error')head.append(el('p','cc-warn','The last save failed: '+st.error));
 if(st.state==='legacy')head.append(el('p','cc-warn',st.error||'This browser keeps one campaign. Export it to keep it.'));
 const leg=S.legacy&&S.legacy();
 if(leg)head.append(el('p','cc-note','The campaign kept in this browser’s old storage ('+(leg.name||'Cinderline')+', operation '+(leg.operation||0)+') is now a save of its own below.'));
 const row=el('div','cc-row');
 if(campaign){
  const nameIn=el('input','cc-input');nameIn.placeholder='Name for a save of your own';nameIn.maxLength=80;
  const keep=el('button','cc-small','SAVE A COPY');keep.title='A save of your own that the autosave never writes over';
  keep.onclick=()=>{q('#ccNote').textContent='Saving…';S.saveAs(campaign,nameIn.value.trim()||undefined).then((m     )=>{q('#ccNote').textContent='Saved as “'+m.label+'”.';render();},(e     )=>{q('#ccNote').textContent='Not saved: '+(e&&e.message||e);});};
  const now=el('button','cc-small','SAVE NOW');now.title='Write the autosave now';
  now.onclick=()=>{S.autosave(campaign,{now:true});q('#ccNote').textContent='Saving…';};
  const exp=el('button','cc-small','EXPORT TO A FILE');exp.onclick=()=>{try{q('#ccNote').textContent='Exported to '+S.exportCampaign(campaign)+'.';}catch(e     ){q('#ccNote').textContent='Not exported: '+(e&&e.message||e);}};
  row.append(nameIn,keep,now,exp);
 }
 const imp=el('button','cc-small','IMPORT FROM A FILE');
 imp.onclick=()=>{S.pickFile().then((f     )=>S.importText(f.text,f.name)).then((r     )=>{
  q('#ccNote').textContent='Imported'+(r.intact?'':' (it does not match its checksum: it has been edited)')+'. It is in the list below — LOAD it to play it.';render();
 },(e     )=>{if(e&&e.message==='No file.')return;q('#ccNote').textContent='Not imported: '+(e&&e.message||e);});};
 row.append(imp);
 head.append(row);
 pane.append(head);
 const groups=S.campaigns();
 if(!groups.length){pane.append(section('No saves yet','A campaign is saved as soon as it is raised.'));}
 for(const g of groups){
  const h=g.head||{};
  const mine=campaign&&campaign.saveId&&g.campaignId===campaign.saveId;
  const sec=section((h.name||'Cinderline')+(mine?' — open now':''));
  sec.classList.add('cc-save-group');if(mine)sec.classList.add('mine');
  sec.append(el('p','cc-body-text',[
   (h.armies||[]).length===2?h.armies[0]+' against '+h.armies[1]:'',
   S.weekLabel(h),
   h.over?'campaign '+String(h.over).toLowerCase():h.objective&&!(h.founding&&h.founding!=='RAISED')?'next: '+h.objective:'',
   h.held!=null&&h.sectors?h.held+' of '+h.sectors+' sectors held':'',
   h.season||''
  ].filter(Boolean).join(' · ')));
  sec.append(table(['Kind','Name','When','Strength','Saved','Kept','Size',''],g.slots.map(slotRow)));
  if(!mine){
   const all=el('button','cc-small danger','DELETE THE WHOLE CAMPAIGN');
   all.onclick=()=>{
    if(!confirm('Delete every save of '+(h.name||'this campaign')+' ('+g.slots.length+')? This cannot be undone from here'+(g.slots.some((m     )=>whereWord(m).includes('disk'))?' (on disk they go to saves/trash)':'')+'.'))return;
    Promise.all(g.slots.map((m     )=>S.remove(m.id))).then(()=>{q('#ccNote').textContent='Deleted.';render();});
   };
   const r2=el('div','cc-row');r2.append(all);sec.append(r2);
  }
  pane.append(sec);
 }
 if(Date.now()-savesRead>4000){savesRead=Date.now();S.refresh().then(()=>{if(tab==='saves'&&!console_.classList.contains('hidden'))render();});}
}

/* ---- the shell --------------------------------------------------------------------------------------- */

function render(){
 for(const b of tabBar.children)b.classList.toggle('on',b.dataset.tab===tab);
 const pane=q('#ccPane');
 pane.replaceChildren();
 savedStatus();
 const fighting=battleInProgress();
 if(tab==='saves'){
  if(!campaign){q('#ccName').textContent='No company';q('#ccStatus').textContent='Open a saved campaign, or raise a new company.';
   q('#ccDeploy').disabled=true;q('#ccHold').disabled=true;}
  else{q('#ccDeploy').disabled=!!campaign.over||fighting||!!(C.foundingPending&&C.foundingPending(campaign));q('#ccHold').disabled=q('#ccDeploy').disabled;}
  renderSaves(pane);
  return;
 }
 if(!campaign){
  q('#ccName').textContent='No company';
  q('#ccStatus').textContent='A company of up to '+C.RULES.manpowerCap+' soldiers and '+C.RULES.vehicleCap+' vehicles. Names, skills, losses and '+
   'injuries carry from one operation into the next. The draft behind you is finite.';
  q('#ccDeploy').disabled=true;
  q('#ccHold').disabled=true;
  /* Saved campaigns first: the commonest thing to want from this screen is the one you were playing. */
  const S=SV();
  if(S&&S.campaigns().length){
   const g=S.campaigns()[0],h=g.head||{};
   const sv=section('Carry on',(h.name||'Cinderline')+' · '+S.weekLabel(h)+' · saved '+S.ago(g.latest.savedAt)+'.');
   const row=el('div','cc-row');
   const b=el('button','cc-small','CONTINUE '+(h.name||'THE CAMPAIGN').toUpperCase()+' →');b.onclick=()=>loadSave((g.auto||g.head).id);
   const all=el('button','cc-small','ALL SAVES');all.onclick=()=>{tab='saves';render();};
   row.append(b,all);sv.append(row);pane.append(sv);
  }else if(S&&S.status().state==='starting')pane.append(section('Saves','Finding the saves…'));
  const s=section('Raise a company');
  const label=el('label','cc-field');
  label.append(el('span',null,'STARTING STRENGTH'));
  const input=el('input');input.type='number';input.min='12';input.max='96';input.value='64';
  input.id='ccStrength';
  label.append(input);
  s.append(label);
  s.append(el('p','cc-body-text',
   'Everything else follows from this number: the size of the depot behind you, how many sections '+
   'you can field, and how long you can go on fielding them.'));
  /* Which army the company is, and which it is fighting (Factions 4.3). */
  /* The armies a campaign can carry (The Foundry 7.0.20: its frames have no hospital, depot or pay; machines-mind.js). */
  const SF=window.CinderSim&&CinderSim.Simulation,Fx=SF&&SF.factionListFor?SF.factionListFor('campaign'):SF&&SF.factionList?SF.factionList():[];
  if(Fx.length){
   const pickF=(id     ,label     ,value     )=>{
    const l=el('label','cc-field');l.append(el('span',null,label));
    const sel=el('select');sel.id=id;
    for(const f of Fx){const o=el('option',null,f.name);o.value=f.key;if(f.key===value)o.selected=true;sel.append(o);}
    l.append(sel);return{l,sel};
   };
   /* Your army, and its usual enemy, by default (Colours 4.4). */
   const CCm=window.CinderColours?CinderColours.mine():'coalition';
   const own=pickF('ccOwnFaction','OUR ARMY',CCm),enemy=pickF('ccEnemyFaction','ACROSS THE LINE',window.CinderColours?CinderColours.rival(CCm):'federation');
   const about=el('p','cc-body-text');
   const say=()=>{const a=Fx.find((f     )=>f.key===own.sel.value),b=Fx.find((f     )=>f.key===enemy.sel.value);
    about.textContent=(a?a.name+': '+a.line:'')+'  ·  '+(b?b.name+': '+b.line:'');};
   own.sel.onchange=say;enemy.sel.onchange=say;say();
   const dl=el('label','cc-field');dl.append(el('span',null,'DRONES'));
   const ds=el('select');ds.id='ccDrones';
   for(const [v,t] of [['1','A few: reconnaissance'],['2','Many: reconnaissance, bombers and FPVs'],['3','Saturated'],['0','None']]){const o=el('option',null,t);o.value=v;ds.append(o);}
   dl.append(ds);
   s.append(own.l,enemy.l,about,dl);
  }
  pane.append(s);
  return;
 }
 const founding=!!(C.foundingPending&&C.foundingPending(campaign));
 q('#ccDeploy').disabled=!!campaign.over||founding||fighting;
 q('#ccHold').disabled=!!campaign.over||founding||fighting;
 q('#ccName').textContent=campaign.name||'Cinderline';
 /* The week is being fought: say so above whatever screen this is, with the way back to it. */
 if(fighting){
  const f=section('Operation '+(campaign.operation+1)+' is being fought',
   'The week does not move on until it is over. Back to the field to finish it — or abandon it, and the company is where it was before it began: nothing that has happened in it counts, for good or ill.');
  f.classList.add('cc-fighting');
  const row=el('div','cc-row');
  const back=el('button','cc-small','BACK TO THE FIELD →');back.onclick=close;
  const quit=el('button','cc-small danger','ABANDON THE OPERATION');
  quit.onclick=()=>{if(!confirm('Abandon operation '+(campaign.operation+1)+'? The battle goes on as a battle; the campaign does not count it.'))return;abandonBattle();q('#ccNote').textContent='Abandoned. The company is as it was before the operation began.';render();};
  row.append(back,quit);f.append(row);pane.append(f);
 }
 if(founding){
  const f=C.foundingStatus(campaign);
  q('#ccStatus').textContent='Raising the company · week '+f.week+' of '+f.of+' at the depot · '+
   f.courses.reduce((n     ,x     )=>n+x.strength,0)+' still on the founding course';
  renderFounding(pane);
  return;
 }
 const s=C.strength(campaign);
 const theatre=C.theatreSummary?C.theatreSummary(campaign):null;
 q('#ccStatus').textContent=
  (theatre?theatre.objectiveName+' · ':'')+
  'operation '+(campaign.operation+1)+' · '+
  s.fit+' fit of '+s.holding+' · '+
  (campaign.draft??0)+' in the depot'+
  (campaign.over?' · CAMPAIGN '+campaign.over:'');
 ({brief:renderBrief,debrief:renderDebrief,front:renderFront,orbat:renderOrbat,
   works:renderWorks,stores:renderStores,transport:renderTransport,
   intel:renderIntel,roll:renderRoll,hospital:renderHospital,honours:renderHonours}[tab]||renderBrief)(pane);
 /* While a battle is on, nothing on these screens may move the week on. */
 if(fighting)for(const b of pane.querySelectorAll('.cc-choice button,.cc-choice select'))b.disabled=true;
}

function open(which     ){
 if(which)tab=which;
 if(typeof paused!=='undefined')paused=true;
 console_.classList.remove('hidden');
 render();
 if(typeof sync==='function')sync();
}
function close(){console_.classList.add('hidden');}

function deploy(){
 if(!campaign||campaign.over)return;
 if(C.foundingPending&&C.foundingPending(campaign))return;
 if(battleInProgress()){close();return;}
 if(typeof loopRounds!=='undefined'){loopRounds=false;
  if(typeof loopBtn!=='undefined')loopBtn.textContent='LOOP OFF';}
 /* A battle that cannot be started says so here, where the button was pressed, rather than leaving the
    button looking dead with the reason in the browser's console. */
 try{
  /* The checkpoint: the campaign as it is going in — the objective, the sections, the choice of week — so that
     a battle abandoned, or a page closed in the middle of one, comes back to this and not to last week. */
  if(SV())SV().autosave(campaign,{now:true});
  const settings=C.operationSettings(campaign);
  /* Fought on the ground the week's choice says: the beach, while the company is not yet ashore. */
  launchOperation((campaign.seed+campaign.operation*7919)>>>0,true,
   {...settings,campaignState:campaign,scenario:'none',compactLayout:settings.compactLayout||'',aftermath:true});
 }catch(e     ){
  console.error('Cinderline: the operation could not be started',e);
  q('#ccNote').textContent='The operation could not be started: '+(e&&e.message||e)+'. Nothing has been spent; the week has not passed.';
  return;
 }
 close();
 recorded=null;
}

/* Holding the line. The verb a campaign of this shape cannot do without: a company that has
   been mauled is not obliged to attack again next week, and forcing it to was what actually
   ended campaigns. It is not free — the week passes for the other side too. */
/* Also asked for from the depot (academy-ui.js), which runs in the campaign's weeks: a week held here is
   a week there, and the depot shows what it did. Returns what it says. */
function holdWeek(done      ){
 if(!campaign||campaign.over)return null;
 if(C.stepBusy&&C.stepBusy())return 'A week is already being run.';
 /* The week is being fought on the field: it cannot be held as well. */
 if(battleInProgress())return 'Operation '+(campaign.operation+1)+' is being fought: finish it, or abandon it, first.';
 const before=C.strength(campaign);
 /* The week is the depot's week too — range days fired, exercises fought — so it runs off the page
    (depot-async.js) and says how far it has got. */
 if(C.stepAsync){
  const said='Holding the line; the depot’s week is being run…';
  q('#ccNote').textContent=said;
  for(const b of (document.querySelectorAll('#ccHold,#ccDeploy')       ))b.disabled=true;
  C.stepAsync(campaign,'hold',null,(t     )=>{q('#ccNote').textContent=said+' '+t;}).then((report     )=>{
   for(const b of (document.querySelectorAll('#ccHold,#ccDeploy')       ))b.disabled=false;
   const note=report?heldNote(report,before):'The line cannot be held just now.';
   q('#ccNote').textContent=note;render();
   if(typeof done==='function')done(note);
  },(err     )=>{
   for(const b of (document.querySelectorAll('#ccHold,#ccDeploy')       ))b.disabled=false;
   q('#ccNote').textContent='The week could not be run: '+(err&&err.message||err);
  });
  return said;
 }
 const report=C.holdLine(campaign);
 if(!report)return null;
 const note=heldNote(report,before);
 q('#ccNote').textContent=note;
 render();
 if(typeof done==='function')done(note);
 return note;
}
function heldNote(report     ,before     ){
 const after=C.strength(campaign);
 const back=(report.returned||[]).length;
 const note='Week held. '+
  (back?back+' back from hospital. ':'')+
  report.replacements+' replacements. '+
  (after.fit-before.fit>=0?'+':'')+(after.fit-before.fit)+' fit.'+
  ((report.sabotage||[]).length?' They were busy: '+report.sabotage.map((s     )=>s.label).join(', ')+'.':'')+
  (report.lostGround?' They took ground while we rested.':'')+
  (report.heldGround&&!report.lostGround?' They came at us and were held.':'')+
  ((report.lostBetween||[]).length?' '+report.lostBetween.length+' hurt or killed on the line.':'')+
  (C.save(campaign)?'':' (Could not save.)');
 return note;
}
q('#ccHold').onclick=()=>{const r=holdWeek();if(r&&battleInProgress())q('#ccNote').textContent=r;};
q('#ccDeploy').onclick=deploy;
q('#ccClose').onclick=close;
q('#ccSaves').onclick=()=>{tab='saves';render();};
q('#ccPersonnel').onclick=()=>{close();if(window.CinderPersonnelUI)CinderPersonnelUI.open({view:'men'});};
q('#ccNew').onclick=()=>{
 /* A new company is a new campaign beside the old one, not over it: the old one stays in its saves. Without
    the saves (the page opened somewhere that keeps one campaign) it is written over, and says so. */
 if(campaign&&!SV()&&!confirm('Start a new company? This copy of the game keeps one campaign: the one you have is written over.'))return;
 if(campaign&&SV()){
  if(!confirmLeave('Raising a new company'))return;
  abandonBattle();
  campaign=null;tab='brief';render();
  q('#ccNote').textContent='Choose the new company and press NEW COMPANY again. The one you had is in your saves.';
  return;
 }
 const input=q('#ccStrength');
 const strength=input?Number(input.value):64;
 /* Raised through the depot: every man in it will have passed out of the founding course before
    the first operation. */
 const c=C.newCampaign({seed:freshSeed(),strength:Math.max(12,Math.min(96,strength||64)),founding:!!C.beginFounding,
  own:q('#ccOwnFaction')?.value,enemy:q('#ccEnemyFaction')?.value});
 if(q('#ccDrones'))c.drones=+q('#ccDrones').value;
 tab='brief';
 setCampaign(c);
 const kept=SV()?(SV().status().where==='disk'?'Saved on disk.':'Saved in this browser.'):'Saved in this browser.';
 q('#ccNote').textContent=C.save(campaign)
  ?(C.foundingPending&&C.foundingPending(campaign)?'Enlisted and on the founding course. '+kept:'Company raised. '+kept)
  :'Browser storage is unavailable. Keep this page open to keep the company.';
};

/* Saving. Only ever after a fully resolved operation, so a battle abandoned halfway returns to
   the last checkpoint rather than to a half-counted one. */
function recordResult(){
 if(!sim.campaign||recorded===sim||!sim.result)return;
 /* A battle the campaign has let go — abandoned, or belonging to a campaign that is no longer the one open
    (another was loaded while it was fought) — is not the campaign's to record. */
 if(sim.campaignAbandoned||campaign&&sim.campaign.state!==campaign&&sim.campaign.state.saveId!==campaign.saveId){recorded=sim;return;}
 campaign=sim.campaign.state;
 const outcome=sim.campaignOutcome();
 recorded=sim;
 /* The debrief is what the console opens on after an operation, because it is the screen that
    answers the question the player actually has, which is what happened to his men. Recording it runs
    the depot's week as well — range days fired, exercises fought — off the page (depot-async.js). */
 tab='debrief';
 const saved=(report     )=>{q('#ccNote').textContent=C.save(campaign)
  ?'Operation '+report.operation+' recorded.'
  :'Unable to save in this browser. Keep the page open.';render();};
 if(C.stepAsync){
  const said='Recording the operation; the depot’s week is being run…';
  q('#ccNote').textContent=said;
  C.stepAsync(campaign,'outcome',outcome,(t     )=>{q('#ccNote').textContent=said+' '+t;}).then(saved,
   (err     )=>{q('#ccNote').textContent='The operation could not be recorded: '+(err&&err.message||err);});
  return;
 }
 saved(C.applyOutcome(campaign,outcome));
}

window.CinderCampaignUI={open,close,deploy,record:recordResult,hold:holdWeek,
 campaign:()=>campaign,rerender:render,setCampaign,battleInProgress,loadSave};

addEventListener('keydown',e=>{
 if(console_.classList.contains('hidden'))return;
 if(e.key==='Escape'){e.preventDefault();close();}
 e.stopImmediatePropagation();
},true);

render();
/* The campaign that was open last, from wherever its saves are. */
if(SV())SV().ready.then(()=>SV().openLatest()).then((c     )=>{
 if(c&&!campaign){campaign=c;render();try{dispatchEvent(new CustomEvent('cinderline:campaign',{detail:{saveId:c.saveId}}));}catch(e){}}
 else render();
});
})();
