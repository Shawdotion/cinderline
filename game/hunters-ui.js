/* GENERATED from src/hunters-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Hunters 4.2 — asking for a man, and watching the hunt.

   One control, as with the star for a casualty (extraction-ui.js): you name the man and the detachment does
   the rest, and tells you what it decided and why. It is in three places:

     THE RECORD   HUNT on the card of any man of theirs the company has seen (double-click him).
     THE PANEL    HUNTERS (the rail, THE MEN): every hunt running, as its steps — to the hide, watching,
                  closing or darting, taking him, securing him, getting out — with what the team has said;
                  the men of theirs the company can see, the likeliest first (on his own, asleep, lying hurt),
                  each with HUNT and FIND; and what came of every hunt this battle.
     THE CAGE     a man brought off is a prisoner of ours, with a name, a face and everything he can do, and
                  goes into the cage (captives.js, cage-ui.js) the moment he is off the field.

   Read-only on the battle: everything is from `sim.huntReport()` and the men themselves. */
(function(){
'use strict';
if(typeof document==='undefined')return;
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const live=()=>window.sim||null;

const css=document.createElement('style');
css.textContent=`
.hu-btn{background:none;border:1px solid #6f8a7c;border-radius:4px;cursor:pointer;color:#3f5c4a;
 font:600 10px/1 var(--ui-font,system-ui,sans-serif);letter-spacing:.09em;padding:6px 9px;margin:0 6px 0 0;white-space:nowrap}
.hu-btn:hover{background:#e7efe9}
.hu-btn.on{background:#55705f;color:#fff;border-color:#3f5c4a}
.hu-btn[disabled]{opacity:.42;cursor:not-allowed}
.hu-why{margin:4px 0 0;padding:5px 8px;border-left:3px solid #6f8a7c;background:#eef3ef;font-size:10.5px;line-height:1.55;color:#40564a}
#huntersPanel{width:330px;max-height:72vh;overflow:auto}
#huntersPanel h5{margin:9px 0 4px;font:600 9px/1.2 var(--ui-font,system-ui,sans-serif);letter-spacing:.12em;color:#7d8b92}
#huntersPanel .hu-task{margin:0 0 7px;padding:6px 7px;border:1px solid #b9c4bb;border-radius:4px;background:#eef2edcc}
#huntersPanel .hu-task b{display:block;font-size:11px}
#huntersPanel .hu-line{font-size:10px;color:#5c7079;line-height:1.5}
#huntersPanel .hu-state{display:inline-block;padding:1px 5px;border-radius:3px;font-size:9px;letter-spacing:.09em;background:#d7e2d3;color:#3f5c44;margin-right:4px}
#huntersPanel .hu-state.hot{background:#e9d3cc;color:#8a4a3c}
#huntersPanel .hu-steps{display:flex;gap:2px;margin:4px 0 2px}
#huntersPanel .hu-steps i{flex:1;height:4px;border-radius:2px;background:#d3dbd3}
#huntersPanel .hu-steps i.done{background:#7fa487}
#huntersPanel .hu-steps i.now{background:#55705f}
#huntersPanel .hu-narr{margin:3px 0 0;font-size:9.5px;color:#73858c;line-height:1.5}
#huntersPanel .hu-man{display:grid;grid-template-columns:1fr auto auto;gap:4px;align-items:center;padding:4px 0;border-bottom:1px dotted #d3dbd3}
#huntersPanel .hu-man b{font-size:10.5px}
#huntersPanel .hu-man small{display:block;font-size:9.5px;color:#6b7d84;line-height:1.4}
#huntersPanel .hu-man small.good{color:#3f6a4c}
#huntersPanel .hu-sm{background:none;border:1px solid #b9c4bb;border-radius:3px;cursor:pointer;font:600 9px/1 var(--ui-font,system-ui,sans-serif);letter-spacing:.08em;padding:4px 6px;color:#4d6269}
#huntersPanel .hu-sm:hover{background:#e6ece5}
#huntersPanel .hu-sm.go{border-color:#6f8a7c;color:#3f5c4a}
#huntersPanel table{width:100%;border-collapse:collapse;font-size:9.5px;margin-top:4px}
#huntersPanel th{text-align:left;color:#8b9aa0;font-weight:400;padding:2px 3px;border-bottom:1px solid #c6d0c8;letter-spacing:.07em}
#huntersPanel td{padding:2px 3px;border-bottom:1px dotted #d8e0d8}
.hu-toast{position:fixed;left:50%;bottom:162px;transform:translateX(-50%);z-index:640;display:flex;gap:10px;align-items:center;
 padding:8px 10px 8px 12px;border-radius:6px;background:#2c3b33f2;color:#eef1ea;font:12px/1.4 var(--ui-font,system-ui,sans-serif);
 box-shadow:0 6px 22px #0005;max-width:min(560px,92vw)}
.hu-toast b{color:#bfe0c6}
.hu-toast button{background:#55705f;border:0;border-radius:4px;color:#fff;cursor:pointer;font:600 10px/1 var(--ui-font,system-ui,sans-serif);letter-spacing:.08em;padding:7px 9px;white-space:nowrap}
.hu-toast button.ghost{background:none;border:1px solid #8e9a93;color:#d7ddd6}
`;
document.head.append(css);

const STEPS=['STALKING','WATCHING','CLOSING','TAKING','SECURING','EXFIL'];
const WORDS     ={INSERTING:'coming in by boat',STALKING:'stalking to a hide',WATCHING:'in the hide, waiting for the moment',CLOSING:'crawling up on him',
 DARTING:'moving up to dart him',DARTED:'darted: waiting for him to go down',TAKING:'taking him',SECURING:'cuffs, gag, hood',EXFIL:'bringing him out'};

function announce(text     ){
 const hint=document.querySelector('#orderHint');
 if(hint){hint.textContent=String(text).toUpperCase();clearTimeout((announce       ).t);(announce       ).t=setTimeout(()=>{hint.textContent='SELECT A SQUAD · RIGHT-CLICK TO MOVE';},5200);}
}
function hunt(u     ){
 const sim=live();
 if(!sim||!sim.orderHunt)return{ok:false,why:'There is no battle running.'};
 const r=sim.orderHunt(u);
 if(r.ok&&!r.cancelled&&window.CinderPanels)CinderPanels.set('hunters',true);
 announce(r.why);refresh(true);
 return r;
}
function find(x     ,y     ){
 if(typeof project!=='function'||typeof pan==='undefined')return;
 try{const p=project(x,y,.6);pan.x+=W/2-p.x;pan.y+=(H-95)/2-p.y;}catch(e){}
}

/* ---- the record ------------------------------------------------------------------------------------- */

function installCard(){
 const Card=window.CinderSoldierCard;
 if(!Card||Card._huntWrapped)return;
 Card._huntWrapped=true;
 const showUnit=Card.showUnit;
 Card.showUnit=function(unit     ){
  showUnit.call(this,unit);
  const sim=live();
  if(!unit||!sim||!sim.orderHunt||unit.zombie||unit.vehicle||unit.isOperator)return;
  /* One of ours (breaking.js): brought in, by force, for his own good — offered for a man who has broken, or
     any man of ours on his feet the player judges needs taking off the field. */
  const ours=unit.team===0;
  if(ours&&(unit.dead||unit.incapacitated||unit.extractedOff))return;
  const card=document.querySelector('#soldierCard .sc-body');
  if(!card||card.querySelector('.hu-wrap'))return;
  const s=el('div','sc-section hu-wrap');
  s.append(el('h4',null,ours?(unit.broken?'HE HAS BROKEN':'TAKE HIM OFF THE FIELD'):'TAKE HIM ALIVE'));
  const task=sim.hunt&&sim.hunt.tasks.find((t     )=>t.open&&t.targetId===unit.id);
  const b=el('button','hu-btn'+(task?' on':''),task?(ours?'◎ BEING BROUGHT IN':'◎ HUNT TASKED'):(ours?'◎ BRING HIM IN':'◎ HUNT HIM'));
  const why=el('p','hu-why');why.style.display='none';
  b.title=task?'A detachment is after this man. Click to call them off.':ours?'Send a detachment to take him off the field by force, quietly, for his own good. He will not come willingly.':'Send a detachment to take this man alive, quietly. They choose how and when.';
  if(ours&&unit.broken){why.textContent=unit.broken.came?'He has come round, and is no use to anybody today.':unit.broken.kind==='flee'?'He ran.':unit.broken.kind==='hide'?'He has crawled off to hide and will not come out.':'He has frozen where he is.';why.style.display='';}
  if(unit.dead||unit.pw){b.disabled=true;b.textContent=unit.pw?'◎ A PRISONER':'◎ DEAD';}
  b.onclick=()=>{const r=hunt(unit);why.textContent=r.why;why.style.display='';};
  if(task){why.textContent=task.detachment+' · '+(WORDS[task.state]||task.state.toLowerCase());why.style.display='';}
  s.append(b,why);
  card.prepend(s);
 };
}
installCard();addEventListener('load',installCard);

/* ---- the panel ---------------------------------------------------------------------------------------- */

const panel=document.createElement('aside');
panel.id='huntersPanel';panel.className='tactical-panel ui-dismissed';
panel.innerHTML='<b>HUNTERS ◎</b><div id="huntersBody"></div>';
document.body.append(panel);
if(window.CinderPanels){CinderPanels.register({id:'hunters',el:panel,label:'Hunters'});CinderPanels.set('hunters',false);}

let lastKey='';
function refresh(force     ){
 if(panel.classList.contains('ui-dismissed')&&!force)return;
 const body=document.querySelector('#huntersBody');
 const sim=live();if(!body)return;
 if(!sim||!sim.huntReport){body.replaceChildren(el('div','hu-line','No battle running.'));return;}
 const R=sim.huntReport(),cands=sim.huntCandidates?sim.huntCandidates():[];
 const key=JSON.stringify([R.open.map((t     )=>[t.id,t.state,t.team,t.waited&&Math.round(t.waited/15),t.narrative[0]&&t.narrative[0].line]),
  cands.map((c     )=>[c.u.id,c.alone,c.asleep,c.wounded,!!c.task,c.broken||null]),R.history.length,R.captured.length]);
 if(key===lastKey&&!force)return;
 lastKey=key;
 body.replaceChildren();
 /* Detachments, and which are out. */
 const dets=sim.extractionDetachments?sim.extractionDetachments():[];
 const line=el('div','hu-line');
 line.textContent=dets.length?dets.map((d     )=>d.name+(sim.detachmentBusy&&sim.detachmentBusy(d.name)?' · out':' · ready')).join('   '):
  'No special forces detachment: in a campaign, nobody has come through selection yet.';
 body.append(el('h5',null,'DETACHMENTS'),line);
 if(R.open.length)body.append(el('h5',null,'RUNNING'));
 for(const t of R.open){
  const box=el('div','hu-task');
  box.append(el('b',null,'◎ '+t.target));
  const steps=el('div','hu-steps'),at=STEPS.indexOf(t.state==='DARTING'||t.state==='DARTED'?'CLOSING':t.state==='INSERTING'?'STALKING':t.state);
  STEPS.forEach((s,i)=>steps.append(el('i',i<at?'done':i===at?'now':'')));
  box.append(steps);
  const l=el('div','hu-line');l.append(el('span','hu-state'+(t.compromised?' hot':''),t.state));
  l.append(document.createTextNode(t.detachment+' · '+(WORDS[t.state]||'')+(t.waited!=null?' · '+Math.floor(t.waited/60)+':'+String(t.waited%60).padStart(2,'0')+' waiting':'')));
  box.append(l);
  box.append(el('div','hu-line',t.team+' of '+t.of+' on their feet · '+t.seconds+' s'+(t.method?' · '+t.method:'')));
  for(const n of t.narrative.slice(0,3))box.append(el('div','hu-narr','· '+n.line));
  const row=el('div','hu-line');
  const u=sim.entity?sim.entity(t.targetId):null;
  if(u){const f=el('button','hu-sm','FIND');f.onclick=()=>find(u.x,u.y);row.append(f,document.createTextNode(' '));}
  const off=el('button','hu-sm','CALL OFF');off.title='Bring them back without him.';off.onclick=()=>{if(u)hunt(u);};
  row.append(off);box.append(row);body.append(box);
 }
 const ours=cands.filter((c     )=>c.ours),theirs=cands.filter((c     )=>!c.ours);
 if(ours.length){
  body.append(el('h5',null,'OURS, BROKEN ('+ours.length+')'));
  for(const c of ours){
   const row=el('div','hu-man'),who=el('div');
   who.append(el('b',null,c.name));
   who.append(el('small',null,(c.broken==='flee'?'ran':c.broken==='hide'?'hiding':'frozen')+(c.wounded?' · hurt':'')+(c.moving?' · moving':'')));
   if(c.task)who.append(el('small',null,'◎ '+c.task.detachment+' · '+(WORDS[c.task.state]||c.task.state.toLowerCase())));
   const f=el('button','hu-sm','FIND');f.onclick=()=>find(c.u.x,c.u.y);
   const h=el('button','hu-sm go',c.task?'◎':'◎ BRING IN');h.title=c.task?'Call it off':'Take him off the field, by force, for his own good';h.onclick=()=>hunt(c.u);
   row.append(who,f,h);body.append(row);
  }
 }
 body.append(el('h5',null,'THEIRS, SEEN'+(theirs.length?' ('+theirs.length+')':'')));
 if(!theirs.length)body.append(el('div','hu-line','Nobody of theirs is in sight of any of ours. A man is hunted from where he was seen.'));
 for(const c of theirs.slice(0,14)){
  const row=el('div','hu-man'),who=el('div');
  who.append(el('b',null,c.name));
  const bits=[c.asleep?'asleep':null,c.wounded?'hurt':null,c.alone?'on his own':c.others+' of his near him',c.moving?'moving':null].filter(Boolean);
  who.append(el('small',c.asleep||c.wounded||c.alone?'good':null,bits.join(' · ')));
  if(c.task)who.append(el('small',null,'◎ '+c.task.detachment+' · '+(WORDS[c.task.state]||c.task.state.toLowerCase())));
  const f=el('button','hu-sm','FIND');f.onclick=()=>find(c.u.x,c.u.y);
  const h=el('button','hu-sm go',c.task?'◎':'◎ HUNT');h.title=c.task?'Call the hunt off':'Take him alive';h.onclick=()=>hunt(c.u);
  row.append(who,f,h);body.append(row);
 }
 if(R.history.length){
  body.append(el('h5',null,'THIS BATTLE'));
  const tb=el('table');tb.innerHTML='<thead><tr><th>Man</th><th>Who</th><th>Result</th></tr></thead>';
  const b=el('tbody');
  for(const h of R.history.slice(0,8)){const tr=el('tr');tr.append(el('td',null,h.target),el('td',null,h.detachment),el('td',null,h.result+(h.how?' — '+h.how:'')));b.append(tr);}
  tb.append(b);body.append(tb);
 }
 body.append(el('div','hu-line','A hunt goes in quietly, waits for him to be alone, and takes him by hand — or darts him if he is alone but watchful. '+
  'Men taken go to THE CAGE (THE COMPANY on the rail). One of ours brought in goes to the aid post, not the cage.'));
}
setInterval(()=>refresh(false),500);

/* ---- taken: into the cage ------------------------------------------------------------------------------ */

const toast=el('div','hu-toast');toast.style.display='none';document.body.append(toast);
let toastTimer=0,swept     =null,count=0;
function tell(c     ){
 toast.replaceChildren();
 const t=el('span');t.append(el('b',null,c.name),document.createTextNode(' taken alive, '+(c.taken.how||'')+'. He is in the cage.'));
 const open=el('button',null,'THE CAGE');open.onclick=()=>{toast.style.display='none';window.CinderCageUI&&CinderCageUI.open(c.id);};
 const x=el('button','ghost','×');x.onclick=()=>{toast.style.display='none';};
 toast.append(t,open,x);toast.style.display='flex';
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>{toast.style.display='none';},12000);
}
setInterval(()=>{
 const sim=live();
 if(!sim||!sim.hunt||!window.CinderCaptives)return;
 if(swept!==sim){swept=sim;count=0;}
 if(sim.hunt.captured.length>count){
  count=sim.hunt.captured.length;
  const added=CinderCaptives.takeFrom(sim);
  if(added.length)tell(added[added.length-1]);
 }
},800);

window.CinderHuntersUI={refresh:()=>refresh(true),hunt,panel};
})();
