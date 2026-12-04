/* GENERATED from src/personnel-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Personnel 2.9, on screen: every man the formation has, in one list, and any of them put through a drill.

   personnel.js decides everything — who there is, what is known of him, what a drill did — and this file
   draws it and nothing else. Two screens:

     THE MEN          One list: the company, the hospital, the depot's courses, the men waiting to be
                      posted, selection, the detachments, and the gone. Search it, filter it by where a
                      man is, sort it by any skill. Click a man for his file: what is known of him and how
                      well (a candidate's skills are what the depot has measured, pale where it has not
                      seen much), his drills, his record, and a place for your own notes. Tick men to put
                      them through a drill together: up to six on the range, one or two in the house.
     THE DRILL BOOK   Every drill run, newest first, with what each man did and what the staff took
                      from it — and the last two dozen can be watched again.
     THE DATABASE     (6.3.3) Every person the game knows — the formation, the battle on the screen,
                      its town — as records to query, compare, chart and export (personnel-db.js,
                      personnel-db-ui.js; the guide is PERSONNEL-DB.md). It needs no company.

   A drill is fought out when it is ordered (it takes a moment) and recorded; WATCH puts that same drill on
   the field — the same men, the same day, the same luck — and at ENDEX the card there leads back here. */
(function(){
'use strict';
const C=window.CinderCampaign;
if(!C||!C.personnel||typeof document==='undefined')return;
const q=(s     )=>document.querySelector(s);
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const pct=(v     )=>v==null?'—':Math.round(v*100)+'%';
const surname=(name     )=>String(name||'').trim().split(/\s+/).pop();

const sheet=document.createElement('link');
sheet.rel='stylesheet';sheet.href='personnel.css';document.head.append(sheet);

const SKILLS=['marksmanship','handling','acquisition','observation','discipline','fieldcraft','composure'];
const SHORT     ={marksmanship:'MKS',handling:'HND',acquisition:'ACQ',observation:'OBS',discipline:'DSC',fieldcraft:'FLD',composure:'CMP'};
function skillLabel(k     ){
 const cat=window.CinderSim&&CinderSim.Simulation&&CinderSim.Simulation.skillCatalog;
 return cat&&cat[k]?cat[k].label:k.charAt(0).toUpperCase()+k.slice(1);
}
const KINDS=[
 ['all','Everybody'],['company','The company'],['hospital','In hospital'],['depot','At the depot'],
 ['waiting','Waiting to be posted'],['selection','On selection'],['operator','Operators'],['gone','Gone']
];
const KIND_WORD     ={company:'Company',hospital:'Hospital',depot:'Depot',waiting:'Passed out',selection:'Selection',operator:'Operator',gone:'Gone'};
const DRILLS=[
 ['grouping','GROUPING','Prone at a hundred metres: four groups of five, measured with a rule. Up to six men.'],
 ['application','APPLICATION','Figure targets at a hundred to three hundred metres, up for seconds and down when hit. Up to six men.'],
 ['night','NIGHT','The same with no light but the sky. Up to six men.'],
 ['house','SHOOT HOUSE','Armed and unarmed figures in the depot’s house, room by room against the clock. One man or a pair.'],
 ['solo','HOUSE ALONE','The shoot house with nobody to cover him: every door and every corner his own. One man.'],
 ['lane','BATTLE LANE','The test of a soldier as a whole: a run, snap shooting, a casualty under fire, a grenade, a room and a dash past a position, against the clock, with thunderflashes and a dummy round. One man.']
];

let view='men',filter='all',search='',sort={key:'kind',dir:1};
let picked=new Set(),focus     =null,openDrill     =null,lastResult     =null;

/* ---- chrome ------------------------------------------------------------------------------------ */

const panel=el('div','overlay hidden');
panel.id='personnelConsole';
panel.setAttribute('role','dialog');
panel.setAttribute('aria-label','Personnel');
panel.innerHTML=
 '<div class="pe-shell">'+
  '<div class="pe-head">'+
   '<div class="pe-title"><span class="pe-eyebrow">PERSONNEL / THE WHOLE FORMATION</span>'+
   '<h2>Every man, and what he can do.</h2><p id="peStatus"></p></div>'+
   '<div class="pe-actions">'+
    '<button id="peToDepot" title="The depot’s screens">DEPOT</button>'+
    '<button id="peToCampaign" title="The campaign console">CAMPAIGN</button>'+
    '<button id="peClose">RETURN</button>'+
   '</div>'+
  '</div>'+
  '<div class="pe-tabs" id="peTabs" role="tablist"></div>'+
  '<div class="pe-body" id="peBody"></div>'+
  '<div class="pe-foot"><span id="peNote"></span></div>'+
  '<div class="pe-busy hidden" id="peBusy"><div><b id="peBusyText">On the range…</b><span>The drill is being fought out.</span></div></div>'+
  '<div class="pe-result hidden" id="peResult"></div>'+
 '</div>';
document.body.append(panel);

const TABS=[['men','The men','Everybody, where he is, and what is known of him'],['book','The drill book','Every drill run, and what it showed'],
 /* (6.3.3) Every person the game knows as data: a query bar, columns, compare, a chart and CSV (personnel-db-ui.js). */
 ['db','The database','Every person the game knows: query, compare, chart, export']];
for(const [key,label,note] of TABS){
 const b=el('button','pe-tab');b.dataset.tab=key;b.title=note;
 b.append(el('b',null,label),el('small',null,note));
 b.onclick=()=>{view=key;render();};
 q('#peTabs').append(b);
}
function campaign(){return window.CinderCampaignUI&&CinderCampaignUI.campaign();}
function note(text     ){q('#peNote').textContent=text||'';}

/* ---- the list ------------------------------------------------------------------------------------ */

function rowsFor(c     ){
 let rows=C.personnel(c);
 const counts     ={all:rows.length};
 for(const r of rows)counts[r.kind]=(counts[r.kind]||0)+1;
 if(filter!=='all')rows=rows.filter((r     )=>r.kind===filter);
 if(search){const s=search.toLowerCase();rows=rows.filter((r     )=>(r.name+' '+r.where+' '+r.role).toLowerCase().includes(s));}
 const order=KINDS.map(k=>k[0]);
 const val=(r     )=>{
  if(SKILLS.includes(sort.key))return r.skills?r.skills[sort.key]??-1:-1;
  if(sort.key==='name')return surname(r.name) .toLowerCase()+' '+r.name.toLowerCase();
  if(sort.key==='where')return r.where.toLowerCase();
  if(sort.key==='state')return r.stateWord.toLowerCase();
  if(sort.key==='role')return String(r.role).toLowerCase();
  if(sort.key==='drills')return r.drills;
  if(sort.key==='last')return r.lastDrill?r.lastDrill.score:-1;
  return order.indexOf(r.kind)*1000+(r.canDrill?0:500);
 };
 rows.sort((a     ,b     )=>{const x=val(a),y=val(b);return(x<y?-1:x>y?1:0)*sort.dir||surname(a.name) .localeCompare(surname(b.name)       );});
 return{rows,counts};
}
function skillCell(r     ,k     ){
 const td=el('td','pe-skill');
 const v=r.skills?r.skills[k]:null;
 if(v==null){td.textContent='—';return td;}
 const conf=r.confidence?r.confidence[k]??0:1;
 const bar=el('span','pe-bar');
 const fill=el('i');fill.style.width=Math.round(v*100)+'%';fill.style.opacity=String(.35+.65*Math.min(1,conf/.8));
 bar.append(fill);
 td.append(bar,el('span','pe-num',String(Math.round(v*100))));
 td.title=skillLabel(k)+': '+pct(v)+(r.confidence?' as measured ('+pct(conf)+' seen)':'');
 return td;
}
function renderMen(pane     ,c     ){
 const {rows,counts}     =rowsFor(c);
 const wrap=el('div','pe-men');
 const left=el('div','pe-list');
 /* Search and where he is. */
 const tools=el('div','pe-tools');
 const box=el('input','pe-search');box.type='search';box.placeholder='Find a man, a section, a course…';box.value=search;
 box.oninput=()=>{search=box.value;const pos=box.selectionStart;render();const again=q('#personnelConsole .pe-search');if(again){again.focus();again.setSelectionRange(pos,pos);}};
 tools.append(box);
 const chips=el('div','pe-chips');
 for(const [key,label] of KINDS){
  if(key!=='all'&&!counts[key])continue;
  const b=el('button','pe-chip'+(filter===key?' on':''),label+' '+(counts[key]||0));
  b.onclick=()=>{filter=key;render();};
  chips.append(b);
 }
 tools.append(chips);
 left.append(tools);
 left.append(drillBar(c,[...picked]));
 /* The men. */
 const t=el('table','pe-table');
 const head=el('tr');
 const th=(label     ,key     ,title      )=>{
  const h=el('th',key?'pe-sort'+(sort.key===key?' on':''):null,label+(sort.key===key?(sort.dir>0?' ▲':' ▼'):''));
  if(title)h.title=title;
  if(key)h.onclick=()=>{sort=sort.key===key?{key,dir:-sort.dir}:{key,dir:SKILLS.includes(key)||key==='drills'||key==='last'?-1:1};render();};
  return h;
 };
 head.append(th('',null),th('Name','name'),th('Where','where'),th('State','state'),th('Role','role'));
 for(const k of SKILLS)head.append(th(SHORT[k],k,skillLabel(k)));
 head.append(th('Drills','drills','Drills on his record'),th('Last','last','His last drill’s score'));
 const thead=el('thead');thead.append(head);t.append(thead);
 const body=el('tbody');
 for(const r of rows.slice(0,400)){
  const tr     =el('tr','pe-row pe-'+r.kind+(focus===r.key?' focus':'')+(picked.has(r.key)?' picked':''));
  const tick=el('td','pe-tick');
  const cb=el('input');cb.type='checkbox';cb.checked=picked.has(r.key);cb.disabled=!r.canDrill;
  cb.title=r.canDrill?'Put him through a drill':(r.why||'Cannot be put through a drill');
  cb.onclick=(e     )=>{e.stopPropagation();if(cb.checked)picked.add(r.key);else picked.delete(r.key);render();};
  tick.append(cb);tr.append(tick);
  const name=el('td','pe-name');name.append(el('b',null,r.name));
  if(r.watched)name.append(el('span','pe-flag','ON THE LIST'));
  tr.append(name,el('td','pe-where',r.where),el('td','pe-state',r.stateWord),el('td','pe-role',String(r.role).toLowerCase()));
  for(const k of SKILLS)tr.append(skillCell(r,k));
  tr.append(el('td','pe-drills',r.drills?String(r.drills):''),el('td','pe-last',r.lastDrill?pct(r.lastDrill.score):''));
  tr.onclick=()=>{focus=r.key;render();};
  body.append(tr);
 }
 t.append(body);
 const scroll=el('div','pe-scroll');scroll.append(t);
 if(!rows.length)scroll.append(el('p','pe-empty',search?'Nobody by that name.':'Nobody here.'));
 if(rows.length>400)scroll.append(el('p','pe-empty','And '+(rows.length-400)+' more: narrow the list to see them.'));
 left.append(scroll);
 wrap.append(left);
 const right=el('div','pe-file');
 if(focus)renderFile(right,c,focus);
 else right.append(el('p','pe-empty','Click a man for his file. Tick men to put them through a drill together.'));
 wrap.append(right);
 pane.append(wrap);
}

/* The drill buttons, for the men ticked (or one man, from his file). */
function drillBar(c     ,keys     ,one      ){
 const bar=el('div','pe-drillbar'+(one?' one':''));
 const n=keys.length;
 if(!one)bar.append(el('span','pe-picked',n?n+' picked: '+keys.map((k     )=>{const f=C.personnelFind(c,k);return f&&f.obj?surname(f.obj.name):'?';}).slice(0,6).join(', ')+(n>6?'…':''):'Tick men to put them through a drill together.'));
 for(const [practice,label,title] of DRILLS){
  const max=practice==='house'?2:practice==='solo'||practice==='lane'?1:6;
  const b=el('button','pe-drill',label);
  b.title=title+(n>max?' (Too many picked.)':'');
  b.disabled=!n||n>max;
  b.onclick=()=>conduct(keys,practice);
  bar.append(b);
 }
 /* Hunters 4.2: not a drill. The men ticked, into the zombie siege as its survivors, by name — and what
    happens to them there is real (fielded-ui.js). Men of the company only. */
 if(window.CinderFieldedUI){
  const company=keys.length&&keys.every((k     )=>String(k).startsWith('r:'));
  const s=el('button','pe-drill','THE SIEGE');
  s.style.background='#7a4136';s.style.borderColor='#7a4136';
  s.title='Put them in the zombie siege as its survivors, by name: up to eight men of the company. Not a drill — a man killed there is dead.';
  s.disabled=!n||n>8||!company;
  s.onclick=()=>{
   const men=keys.map((k     )=>{const m=C.drillMan(c,k),f=C.personnelFind(c,k);return m?{...m,role:f&&f.obj&&f.obj.role||'RIFLE'}:null;}).filter(Boolean);
   if(!men.length)return;
   if(!confirm('Put '+men.map((m     )=>m.name).join(', ')+' in the siege? It is not a drill: whatever happens to them there is real.'))return;
   CinderFieldedUI.launch({label:'The siege',mode:'survival',men,from:'personnel'});
  };
  bar.append(s);
 }
 if(!one&&n){const clear=el('button','pe-clear','CLEAR');clear.onclick=()=>{picked.clear();render();};bar.append(clear);}
 return bar;
}

/* ---- one man's file ------------------------------------------------------------------------------ */

function renderFile(box     ,c     ,key     ){
 const f=C.personFile(c,key);
 if(!f){box.append(el('p','pe-empty','He is no longer on any list.'));return;}
 const head=el('div','pe-file-head');
 head.append(el('div','pe-eyebrow',[KIND_WORD[f.kind==='candidate'?(f.row&&f.row.kind)||'depot':f.kind==='history'?'gone':f.kind]||'',f.role&&String(f.role).toLowerCase(),f.course||f.detachment].filter(Boolean).join(' · ')));
 head.append(el('h3',null,f.name));
 head.append(el('p','pe-state',(f.row?f.row.stateWord+' · '+f.row.where:'')));
 const x=el('button','pe-file-close','×');x.title='Close his file';x.onclick=()=>{focus=null;render();};
 head.append(x);
 /* (6.3.1) INSPECT: him on the field now being fought, if he is on it (tactical-ui.js); greyed with where he is if not. */
 if(window.CinderCardInspect&&window.sim){
  const rid=String(key).startsWith('r:')?String(key).slice(2):null;
  const b=rid?CinderCardInspect.button({campaignId:rid}):null;
  if(b){b.addEventListener('click',()=>{if(!b.disabled)close();});head.append(b);}
  else{const n=el('button','cin-inspect','INSPECT · not on this field');n.disabled=true;n.title=(f.row&&f.row.where?f.row.where+': ':'')+'not a man of the company on this field.';head.append(n);}
 }
 box.append(head);
 /* A drill for him alone, or with whoever else is ticked. */
 if(f.canDrill){
  const keys=picked.has(key)?[...picked]:[key];
  box.append(el('h4',null,keys.length>1?'A DRILL — HIM AND '+(keys.length-1)+' MORE':'A DRILL FOR HIM'));
  box.append(drillBar(c,keys,true));
 }else if(f.why)box.append(el('p','pe-note','No drills: '+f.why.toLowerCase()+'.'));
 /* What is known of him. */
 if(f.skills){
  box.append(el('h4',null,f.known==='measured'?'WHAT THE DEPOT HAS MEASURED':f.known==='never fielded'?'HIS SKILLS':'HIS SKILLS'));
  const t=el('table','pe-facts');
  for(const k of SKILLS){
   const v=f.skills[k];if(v==null)continue;
   const tr=el('tr');
   const conf=f.confidence?f.confidence[k]??0:null;
   const bar=el('span','pe-bar wide');const i=el('i');i.style.width=Math.round(v*100)+'%';
   if(conf!=null){const u=el('u');u.style.width=Math.round(conf*100)+'%';u.title='How much of this the depot has actually seen';bar.append(u);}
   bar.append(i);
   const td=el('td');td.append(bar);
   tr.append(el('th',null,skillLabel(k)),el('td','pe-num',pct(v)),td);
   t.append(tr);
  }
  box.append(t);
  if(f.known==='measured')box.append(el('p','pe-note','A candidate’s figures are what the staff have seen of him; the pale bar is how much they have seen. The truth is what the course is there to find out — and a drill is one more look at it.'));
 }
 /* Under the figures: what he is (talent.js) — his attributes, what is special about him, how far each
    skill can go and what he is cut out for. */
 if(window.CinderTalentUI&&window.CinderTalent&&C.portraitKey&&C.personnelFind){
  const pf=C.personnelFind(c,key);
  if(pf&&pf.obj){
   box.append(el('h4',null,'TALENT — WHAT HE IS, UNDER WHAT HE HAS LEARNED'));
   box.append(CinderTalentUI.block(CinderTalent.make(C.portraitKey(pf.obj)),f.skills));
  }
 }
 if(f.traits){
  box.append(el('h4',null,'TEMPERAMENT, AS THE STAFF SEE IT'));
  box.append(el('p','pe-note',Object.entries(f.traits).filter(([,v])=>typeof v==='number').map(([k,v])=>k+' '+pct(v)).join(' · ')));
 }
 if(f.watched)box.append(el('p','pe-flagline','On the staff’s list since week '+f.watched.since+': '+f.watched.why));
 /* His drills. */
 if(f.drills.length){
  box.append(el('h4',null,'HIS DRILLS'));
  for(const d of f.drills){
   const row=el('div','pe-drillrow');
   const top=el('div','pe-drilltop');
   top.append(el('b',null,d.label),el('span',null,(d.week?'depot week '+d.week:'')+(d.score!=null?' · '+pct(d.score):'')));
   const rec=C.drillById(c,d.id);
   if(rec&&rec.spec&&typeof launchOperation==='function'){const w=el('button','pe-watch','WATCH');w.onclick=()=>watch(rec);top.append(w);}
   row.append(top,el('p',null,d.line));
   if(d.measured&&d.measured.length)row.append(el('p','pe-moved','The staff took: '+d.measured.map((m     )=>skillLabel(m.key).toLowerCase()+' '+pct(m.before)+' → '+pct(m.after)).join(', ')));
   box.append(row);
  }
 }
 /* His record. */
 const record=f.depotRecord&&f.depotRecord.length?f.depotRecord:f.record;
 if(record&&record.length){
  box.append(el('h4',null,f.kind==='company'?'AT THE DEPOT':'HIS RECORD'));
  const t=el('table','pe-record');
  for(const r of record.slice(0,14)){const tr=el('tr');tr.append(el('td',null,r.week!=null?'Wk '+r.week:''),el('td',null,r.event||''),el('td',null,r.line||''));t.append(tr);}
  box.append(t);
 }
 const facts=[];
 if(f.ops)facts.push(f.ops+' operation'+(f.ops===1?'':'s'));
 if(f.kills)facts.push(f.kills+' engagement'+(f.kills===1?'':'s')+' credited');
 if(f.wounds&&f.wounds.length)facts.push(f.wounds.length+' wound'+(f.wounds.length===1?'':'s'));
 if(f.decorations&&f.decorations.length)facts.push(f.decorations.length+' honour'+(f.decorations.length===1?'':'s'));
 if(facts.length){box.append(el('h4',null,'SERVICE'));box.append(el('p','pe-note',facts.join(' · ')));}
 if(f.reaction){box.append(el('h4',null,'ON THE DAY'));box.append(el('p','pe-quote',f.reaction));}
 /* The other screens that know him. */
 const links=el('div','pe-links');
 if(f.campaignId&&window.CinderSoldierCard){const b=el('button','pe-link','Service record card');b.onclick=()=>CinderSoldierCard.showCampaign(f.campaignId);links.append(b);}
 if(f.kind==='candidate'&&window.CinderAcademyUI&&CinderAcademyUI.candidate){
  const b=el('button','pe-link','His depot record');b.onclick=()=>{close();CinderAcademyUI.open('classes');CinderAcademyUI.candidate(f.key.slice(2));};links.append(b);
 }
 if(links.children.length)box.append(links);
 /* Your own notes on him, kept with the campaign. */
 box.append(el('h4',null,'YOUR NOTES'));
 const ta=el('textarea','pe-notes');ta.value=f.notes||'';ta.placeholder='Anything you want to remember about him.';ta.maxLength=600;
 ta.onchange=()=>{C.personNote(c,key,ta.value);C.save(c);note('Noted.');};
 box.append(ta);
}

/* ---- the drill book ------------------------------------------------------------------------------- */

function renderBook(pane     ,c     ){
 const book=C.drillBook(c);
 const s=el('section','pe-section');
 s.append(el('h3',null,'The drill book'));
 s.append(el('p','pe-note','Every drill run, newest first: what each man did, and what the staff took from it for a man still under training. The last '+
  ((C.personnelModel&&C.personnelModel.keepWatchable)||24)+' can be watched again, exactly as they went.'));
 if(!book.length){s.append(el('p','pe-empty','No drills yet. Tick men on THE MEN and pick one.'));pane.append(s);return;}
 for(const d of book){
  const box     =el('div','pe-book'+(openDrill===d.id?' open':''));
  const top=el('div','pe-booktop');
  const t=el('b',null,d.id+' · '+d.label+(d.night?' (night)':''));
  const when=el('span',null,(d.week?'depot week '+d.week+' · ':'')+d.men.length+' m'+(d.men.length===1?'an':'en')+' · '+mmss(d.duration)+
   (d.kind==='house'?' · '+(d.cleared?'cleared':'not cleared'):d.kind==='lane'&&d.pass!=null?' · '+(d.pass?'passed':'failed'):''));
  top.append(t,when);
  if(d.spec&&typeof launchOperation==='function'){const w=el('button','pe-watch','WATCH');w.onclick=(e     )=>{e.stopPropagation();watch(d);};top.append(w);}
  else top.append(el('small','pe-note','figures only'));
  top.onclick=()=>{openDrill=openDrill===d.id?null:d.id;render();};
  box.append(top);
  const tbl=el('table','pe-bookmen');
  for(const m of d.men){
   const tr=el('tr');
   const who=el('td');const b=el('button','pe-link',m.name);b.onclick=()=>{view='men';focus=m.key;render();};who.append(b);
   tr.append(who,el('td',null,m.line),el('td','pe-num',pct(m.score)));
   tbl.append(tr);
  }
  box.append(tbl);
  if(openDrill===d.id){
   if(d.kind==='range'&&d.practice==='grouping'&&window.CinderDrillPaper){
    const papers=el('div','pe-papers');
    for(const m of d.men)if(m.paper){const w=el('div','pe-paper');w.append(CinderDrillPaper(m),el('span',null,surname(m.name)+(m.best!=null?' · best '+m.best+' cm':'')));papers.append(w);}
    box.append(papers);
   }
   for(const x of d.measured||[])box.append(el('p','pe-moved',x.name+': the staff took '+x.moved.map((m     )=>skillLabel(m.key).toLowerCase()+' '+pct(m.before)+' → '+pct(m.after)).join(', ')+'.'));
   if(d.reason)box.append(el('p','pe-note',d.reason));
  }
  s.append(box);
 }
 pane.append(s);
}
function mmss(t     ){t=Math.round(t||0);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');}

/* ---- running one, and watching one ----------------------------------------------------------------- */

function conduct(keys     ,practice     ){
 const c=campaign();
 if(!c||!keys.length)return;
 const label=(DRILLS.find(d=>d[0]===practice)||[])[1]||'drill';
 q('#peBusyText').textContent=practice==='house'||practice==='solo'?'In the shoot house…':practice==='lane'?'On the battle lane…':'On the range: '+label.toLowerCase()+'…';
 q('#peBusy').classList.remove('hidden');
 /* A moment for the screen to say so before the drill is fought out. */
 setTimeout(()=>{
  let res;
  try{res=C.drillConduct(c,keys,practice);}
  catch(e     ){console.error(e);res={error:'The drill could not be run: '+(e&&e.message||e)};}
  q('#peBusy').classList.add('hidden');
  if(!res||res.error){note(res?res.error:'The drill could not be run.');return;}
  note(C.save(c)?res.record.label+' recorded.':res.record.label+' run, but it could not be saved in this browser.');
  lastResult=res.record;
  render();
  showResult(res.record);
 },40);
}
function showResult(rec     ){
 const box=q('#peResult');
 box.replaceChildren();
 const head=el('div','pe-res-head');
 head.append(el('span','pe-eyebrow',rec.id+' · '+(rec.kind==='house'?'THE SHOOT HOUSE':rec.kind==='lane'?'THE BATTLE LANE':'THE DEPOT RANGE')+(rec.night?' · NIGHT':'')));
 head.append(el('h3',null,rec.label));
 head.append(el('p','pe-note',(rec.kind==='house'?(rec.cleared?'Cleared in ':'Not cleared: ')+mmss(rec.duration)+'. '+rec.threats+' armed and '+rec.noshoots+' unarmed figures. ':
  rec.kind==='lane'&&rec.pass!=null?(rec.pass?'Passed':'Failed')+', '+pct(rec.overall)+' overall, in '+mmss(rec.duration)+'. ':'')+(rec.reason||'')));
 box.append(head);
 const t=el('table','pe-bookmen');
 for(const m of rec.men){const tr=el('tr');tr.append(el('td',null,m.name),el('td',null,m.line),el('td','pe-num',pct(m.score)));t.append(tr);}
 box.append(t);
 if(rec.practice==='grouping'&&window.CinderDrillPaper){
  const papers=el('div','pe-papers');
  for(const m of rec.men)if(m.paper){const w=el('div','pe-paper');w.append(CinderDrillPaper(m),el('span',null,surname(m.name)+(m.best!=null?' · best '+m.best+' cm':'')));papers.append(w);}
  box.append(papers);
 }
 for(const x of rec.measured||[])box.append(el('p','pe-moved',x.name+': the staff took '+x.moved.map((m     )=>skillLabel(m.key).toLowerCase()+' '+pct(m.before)+' → '+pct(m.after)).join(', ')+'.'));
 const acts=el('div','pe-res-actions');
 if(rec.spec&&typeof launchOperation==='function'){const w=el('button','go','WATCH IT');w.title='The drill on the field, exactly as it went';w.onclick=()=>watch(rec);acts.append(w);}
 const done=el('button',null,'DONE');done.onclick=()=>box.classList.add('hidden');acts.append(done);
 box.append(acts);
 box.classList.remove('hidden');
}
function watch(rec     ){
 const spec=rec&&rec.spec;
 if(!spec||typeof launchOperation!=='function')return;
 close();
 if(window.CinderAcademyUI&&CinderAcademyUI.close)CinderAcademyUI.close();
 if(window.CinderCampaignUI&&CinderCampaignUI.close)CinderCampaignUI.close();
 if(typeof loopRounds!=='undefined'){loopRounds=false;if(typeof loopBtn!=='undefined'&&loopBtn)loopBtn.textContent='LOOP OFF';}
 launchOperation(spec.seed,true,C.drillSettings(spec));
}

/* ---- the screen -------------------------------------------------------------------------------------- */

function render(){
 const c=campaign();
 const body=q('#peBody');
 body.replaceChildren();
 for(const b of q('#peTabs').children)b.classList.toggle('on',b.dataset.tab===view);
 /* The database reads whatever there is — the battle on the screen and its town as well as a campaign — so it needs
    no company. */
 if(view==='db'&&window.CinderPersonnelDBUI){
  if(!c)q('#peStatus').textContent='No company raised: the people of the battle on the screen.';
  const pane=el('div','pe-pane');CinderPersonnelDBUI.render(pane,c);body.append(pane);
  if(!c)return;
 }
 if(!c){
  const s=el('section','pe-section');
  s.append(el('h3',null,'No formation yet'),el('p','pe-note','Personnel is every man in a company and its depot. Raise a company first.'));
  const b=el('button','pe-drill','THE CAMPAIGN →');b.onclick=()=>{close();window.CinderCampaignUI&&CinderCampaignUI.open('brief');};
  s.append(b);
  if(window.CinderPersonnelDBUI){const d=el('button','pe-drill','THE DATABASE →');d.title='Every person in the battle on the screen';d.onclick=()=>{view='db';render();};s.append(d);}
  body.append(s);q('#peStatus').textContent='';return;
 }
 const all=C.personnel(c),count=(k     )=>all.filter((r     )=>r.kind===k).length;
 q('#peStatus').textContent=[['company','in the company'],['hospital','in hospital'],['depot','at the depot'],['waiting','waiting to be posted'],
  ['selection','on selection'],['operator','operators'],['gone','gone']].filter(([k])=>count(k)).map(([k,w])=>count(k)+' '+w).join(' · ')+
  (C.drillBook(c).length?' · '+C.drillBook(c).length+' drills in the book':'');
 /* A man ticked who has since left every list, or can no longer be drilled, is unticked. */
 for(const k of [...picked]){const r=all.find((x     )=>x.key===k);if(!r||!r.canDrill)picked.delete(k);}
 if(view==='db'&&window.CinderPersonnelDBUI)return;
 const pane=el('div','pe-pane');
 if(view==='book')renderBook(pane,c);else renderMen(pane,c);
 body.append(pane);
}
/* opts: {key} a man's file, {keys} men ticked, {drill} a drill in the book. */
function open(opts     ){
 opts=opts||{};
 if(window.CinderAcademyUI&&CinderAcademyUI.isOpen&&CinderAcademyUI.isOpen())CinderAcademyUI.close();
 if(window.CinderCampaignUI&&CinderCampaignUI.close)CinderCampaignUI.close();
 if(opts.drill){view='book';openDrill=opts.drill;}
 if(opts.key){view='men';focus=opts.key;}
 if(opts.keys){const c=campaign();picked=new Set(opts.keys.filter((k     )=>{const r=c&&C.personnel(c).find((x     )=>x.key===k);return r&&r.canDrill;}));}
 if(opts.view)view=opts.view;
 if(typeof paused!=='undefined')paused=true;
 panel.classList.remove('hidden');
 q('#peResult').classList.add('hidden');
 render();
 if(typeof sync==='function')sync();
}
function close(){panel.classList.add('hidden');}

q('#peClose').onclick=close;
q('#peToDepot').onclick=()=>{close();window.CinderAcademyUI&&CinderAcademyUI.open('week');};
q('#peToCampaign').onclick=()=>{close();window.CinderCampaignUI&&CinderCampaignUI.open('brief');};
addEventListener('keydown',(e     )=>{
 if(panel.classList.contains('hidden'))return;
 if(e.key==='Escape'){
  e.preventDefault();
  if(!q('#peResult').classList.contains('hidden'))q('#peResult').classList.add('hidden');
  else if(focus&&view==='men'&&!(e.target&&e.target.matches&&e.target.matches('input,textarea'))){focus=null;render();}
  else close();
 }
 /* Keys typed here are for this screen, not orders to the battlefield underneath it. */
 e.stopImmediatePropagation();
},true);

window.CinderPersonnelUI={open,close,render,isOpen:()=>!panel.classList.contains('hidden'),last:()=>lastResult};
})();
