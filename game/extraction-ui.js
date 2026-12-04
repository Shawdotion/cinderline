/* GENERATED from src/extraction-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Starring a man, and watching what happens to him.

   The control is one button and it is deliberately the only one. You do not pick the
   detachment, you do not pick the method and you do not route them in: you say *that man*, and
   people whose job this is work out the rest and tell you what they decided and why. A player
   who could choose the method would choose the helicopter every time and the whole of the
   decision in extraction.js would be dead code.

   It appears in four places, because a man can be looked at from four:

     THE RECORD    A star on his card, next to his name. The card opens from the battlefield
                   (double-click him), the order of battle and the roll.
     THE FIELD     `*` stars whichever casualty is selected or nearest the cursor, so it can
                   be done in the two seconds you have while watching him bleed.
     THE PANEL     RECOVERY (the rail, THE MEN) lists every man of ours who is down, how long
                   he has and whether anybody of ours can reach him, each with a star and a
                   FIND button that takes the camera to him; every task that is running, as the
                   steps it goes through; and which detachment is free.
     THE PROMPT    When a man of ours goes down where nobody can reach him, the prompt says so
                   and offers the star — once, for a few seconds, and only for that man.

   Everything the panel shows is read back from the simulation: `sim.extractionReport()` for the
   tasks and the men's own state for the casualties. It cannot show a task that is not running.

   Honours 2.8: none of this worked in a browser. `sim` is a top-level `let` in game.js, which is
   not a property of `window`, and every check here was `window.sim` — so the star button did
   nothing, `*` did nothing and the panel said "No simulation". game.js now exposes it. The panel
   was also missing from the rail, so it could only appear by itself. */
(function(){
'use strict';

const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;
 if(text!==undefined)n.textContent=text;return n;};
const live=()=>window.sim||null;

const css=document.createElement('style');
css.textContent=`
.sc-star{
 background:none;border:1px solid #c3a24a;border-radius:4px;cursor:pointer;
 color:#a07f2e;font:600 10px/1 var(--ui-font,system-ui,sans-serif);letter-spacing:.09em;
 padding:6px 9px;margin:0 6px 0 0;white-space:nowrap;
}
.sc-star:hover{background:#f6efd9}
.sc-star.on{background:#c3a24a;color:#fff;border-color:#a88a35}
.sc-star[disabled]{opacity:.42;cursor:not-allowed;border-color:#c3cfc8;color:#9aa9ae}
.sc-star-why{
 margin:0;padding:5px 8px;border-left:3px solid #c3a24a;background:#faf6ea;
 font-size:10.5px;line-height:1.55;color:#6d5f38;
}
#recoveryPanel{width:318px;max-height:70vh;overflow:auto}
#recoveryPanel h5{margin:9px 0 4px;font:600 9px/1.2 var(--ui-font,system-ui,sans-serif);letter-spacing:.12em;color:#7d8b92}
#recoveryPanel .rec-dets{display:flex;flex-wrap:wrap;gap:4px;margin:2px 0 4px}
#recoveryPanel .rec-det{font-size:9.5px;padding:2px 6px;border-radius:3px;background:#dfe8dc;color:#3f5c44}
#recoveryPanel .rec-det.busy{background:#efe4c8;color:#7b6428}
#recoveryPanel .rec-task{
 margin:0 0 7px;padding:6px 7px;border:1px solid #b9c4bb;border-radius:4px;background:#eef2edcc;
}
#recoveryPanel .rec-task b{display:block;font-size:11px}
#recoveryPanel .rec-line{font-size:10px;color:#5c7079;line-height:1.5}
#recoveryPanel .rec-state{
 display:inline-block;padding:1px 5px;border-radius:3px;font-size:9px;letter-spacing:.09em;
 background:#d7e2d3;color:#3f5c44;margin-right:4px;
}
#recoveryPanel .rec-state.hot{background:#e9d3cc;color:#8a4a3c}
#recoveryPanel .rec-steps{display:flex;gap:2px;margin:4px 0 2px}
#recoveryPanel .rec-steps i{flex:1;height:4px;border-radius:2px;background:#d3dbd3}
#recoveryPanel .rec-steps i.done{background:#7fa487}
#recoveryPanel .rec-steps i.now{background:#c3a24a}
#recoveryPanel .rec-narr{margin:4px 0 0;font-size:9.5px;color:#73858c;line-height:1.5}
#recoveryPanel .rec-cas{display:grid;grid-template-columns:1fr auto auto;gap:4px;align-items:center;
 padding:4px 0;border-bottom:1px dotted #d3dbd3}
#recoveryPanel .rec-cas b{font-size:10.5px}
#recoveryPanel .rec-cas small{display:block;font-size:9.5px;color:#6b7d84;line-height:1.4}
#recoveryPanel .rec-cas small.hot{color:#9a4a38}
#recoveryPanel .rec-btn{background:none;border:1px solid #b9c4bb;border-radius:3px;cursor:pointer;
 font:600 9px/1 var(--ui-font,system-ui,sans-serif);letter-spacing:.08em;padding:4px 6px;color:#4d6269}
#recoveryPanel .rec-btn:hover{background:#e6ece5}
#recoveryPanel .rec-btn.star{border-color:#c3a24a;color:#a07f2e}
#recoveryPanel .rec-btn.star.on{background:#c3a24a;color:#fff}
#recoveryPanel table{width:100%;border-collapse:collapse;font-size:9.5px;margin-top:4px}
#recoveryPanel th{text-align:left;color:#8b9aa0;font-weight:400;padding:2px 3px;
 border-bottom:1px solid #c6d0c8;letter-spacing:.07em}
#recoveryPanel td{padding:2px 3px;border-bottom:1px dotted #d8e0d8}
.rec-toast{position:fixed;left:50%;bottom:118px;transform:translateX(-50%);z-index:640;
 display:flex;gap:10px;align-items:center;padding:8px 10px 8px 12px;border-radius:6px;
 background:#2f3b36f2;color:#f1efe6;font:12px/1.4 var(--ui-font,system-ui,sans-serif);
 box-shadow:0 6px 22px #0005;max-width:min(560px,92vw)}
.rec-toast b{color:#e4c472}
.rec-toast button{background:#c3a24a;border:0;border-radius:4px;color:#fff;cursor:pointer;
 font:600 10px/1 var(--ui-font,system-ui,sans-serif);letter-spacing:.08em;padding:7px 9px;white-space:nowrap}
.rec-toast button.ghost{background:none;border:1px solid #8e9a93;color:#d7ddd6}
`;
document.head.append(css);

/* ---- the star on the record ------------------------------------------------------------------ */

function starButton(unit     ){
 const wrap=el('div','sc-star-wrap');
 const button=el('button','sc-star');
 const why=el('p','sc-star-why');
 why.style.display='none';
 const sim=live();
 const task=sim&&sim.extraction
  ?sim.extraction.tasks.find((t     )=>t.casualtyId===unit.id&&t.open):null;
 const starred=!!unit.starred||!!task;
 button.classList.toggle('on',starred);
 button.textContent=starred?'★ RECOVERY TASKED':'☆ STAR FOR RECOVERY';
 button.title=starred
  ?'A detachment has this man. Click to stand them down.'
  :'Send a detachment in for this man specifically. They choose how to go in.';
 if(unit.extracted||unit.lifted){
  button.disabled=true;button.textContent='★ RECOVERED';
 }else if(unit.dead){
  button.disabled=true;button.textContent='☆ NOT RECOVERABLE';
 }
 button.onclick=()=>{
  const result=star(unit);
  why.textContent=result.why;
  why.style.display='';
  if(window.CinderSoldierCard&&CinderSoldierCard.visible())
   setTimeout(()=>CinderSoldierCard.showUnit(unit),40);
 };
 wrap.append(button);
 if(task){
  why.textContent=task.detachment+' · '+methodWord(task.method)+' · '+task.state.toLowerCase()+
   (task.compromised?' · compromised':'');
  why.style.display='';
 }
 wrap.append(why);
 return wrap;
}

function methodWord(key     ){return({foot:'on foot',vehicle:'by vehicle',air:'by air',boat:'by boat'}       )[key]||key;}

/* The one call that stars or un-stars a man, from wherever it is asked. */
function star(unit     ){
 const sim=live();
 if(!sim||!sim.starCasualty)return{ok:false,why:'There is no battle running.'};
 const result=sim.starCasualty(unit);
 if(result.ok&&!result.cancelled&&window.CinderPanels)CinderPanels.set('recovery',true);
 announce(result.why);
 refresh(true);
 return result;
}

/* The card is built by soldier-card.js and does not know about this file, so the button is
   spliced in after it renders. Wrapping `showUnit` rather than reaching into `render` keeps
   every other caller of the card working unchanged. */
function install(){
 const Card=window.CinderSoldierCard;
 if(!Card||Card._starWrapped)return;
 Card._starWrapped=true;
 const showUnit=Card.showUnit;
 Card.showUnit=function(unit     ){
  showUnit.call(this,unit);
  if(!unit||unit.team!==0||unit.zombie)return;
  /* Only for a man who is actually a casualty. A star on a man standing up is a button that
     answers "he is on his feet and unhurt", which is a worse interface than no button. */
  if(!unit.incapacitated&&!unit.dead&&!(unit.wounds||[]).length&&!unit.starred)return;
  const card=document.querySelector('#soldierCard .sc-body');
  if(!card||card.querySelector('.sc-star-wrap'))return;
  const s=el('div','sc-section');
  s.append(el('h4',null,'RECOVERY'));
  s.append(starButton(unit));
  card.prepend(s);
 };
}
install();
addEventListener('load',install);

/* ---- the key --------------------------------------------------------------------------------- */

/* `*` on whoever is selected, or on the nearest casualty of ours to the cursor. A control that
   needs a dialogue opened first is a control you do not use while a man is bleeding. */
let cursor={x:0,y:0};
addEventListener('pointermove',e=>{
 if(typeof unproject!=='function')return;
 const canvas=document.querySelector('#battlefield');
 if(!canvas||e.target!==canvas)return;
 try{cursor=unproject(e.clientX,e.clientY);}catch(err){}
});

addEventListener('keydown',e=>{
 if(e.key!=='*')return;
 const target     =e.target;
 if(target&&/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))return;
 const sim=live();
 if(!sim||!sim.starCasualty)return;
 const pick=nearestCasualty(sim);
 e.preventDefault();
 if(!pick){announce('No casualty of ours near the cursor to star. Open RECOVERY for the list.');return;}
 star(pick);
},true);

function nearestCasualty(sim     ){
 const picked=typeof selected!=='undefined'&&Array.isArray(selected)?selected.map(id=>sim.entity?sim.entity(id):null):[];
 const chosen=picked.filter(u=>u&&u.team===0&&!u.dead&&!u.extracted&&(u.incapacitated||(u.wounds||[]).length));
 if(chosen.length)return chosen[0];
 let best=null,near=26;
 for(const u of sim.units){
  if(u.team!==0||u.dead||u.zombie||u.editorRemoved||u.isOperator)continue;
  if(!u.incapacitated&&!(u.wounds||[]).length)continue;
  const d=Math.hypot(u.x-cursor.x,u.y-cursor.y);
  if(d<near){near=d;best=u;}
 }
 return best;
}

function announce(text     ){
 const hint=document.querySelector('#orderHint');
 if(hint){
  hint.textContent=text.toUpperCase();
  clearTimeout((announce       ).timer);
  (announce       ).timer=setTimeout(()=>{hint.textContent='SELECT A SQUAD · RIGHT-CLICK TO MOVE';},5200);
 }
 const sim=live();
 if(sim&&sim.log)sim.log('RECOVERY',text);
}

/* Take the camera to a place on the ground. `pan`, `project`, `W` and `H` are game.js's. */
function find(x     ,y     ){
 if(typeof project!=='function'||typeof pan==='undefined')return;
 try{
  const p=project(x,y,.6);
  pan.x+=W/2-p.x;pan.y+=(H-95)/2-p.y;
 }catch(e){}
}

/* ---- reading the casualties ---------------------------------------------------------------------

   Who of ours is down, how long he has and whether anybody can get to him — from what the
   simulation keeps on the men themselves, and from the enemy the company actually knows about
   (`knownHostiles`), never from where the enemy really is. */
function casualties(sim     ){
 const out=[];
 const able=sim.units.filter((v     )=>v.team===0&&v.alive&&!v.incapacitated&&!v.zombie&&!v.editorRemoved&&!v.pw&&!v.isOperator&&!v.vehicle);
 const known=sim.knownHostiles?sim.knownHostiles(0):[];
 for(const u of sim.units){
  if(u.team!==0||u.zombie||u.vehicle||u.isOperator||u.editorRemoved)continue;
  if(u.dead||u.extracted||u.lifted||u.pw)continue;
  if(!u.incapacitated)continue;
  const v=u.vitals||{blood:1,bleed:0};
  const clock=v.bleed>1e-4?v.blood/v.bleed:Infinity;
  let friend=Infinity;
  for(const f of able){const d=Math.hypot(f.x-u.x,f.y-u.y);if(d<friend)friend=d;}
  let watched=0;
  for(const e of known)if(Math.hypot(e.x-u.x,e.y-u.y)<180&&(!sim.sight||sim.sight(e,u)))watched++;
  const carried=u.draggedBy!=null;
  const treated=able.some((f     )=>f.treating===u.id);
  const task=sim.extraction?sim.extraction.tasks.find((t     )=>t.casualtyId===u.id&&t.open):null;
  const out_of_reach=!carried&&!treated&&(friend>38||watched>0&&friend>12);
  out.push({u,name:sim.ensurePerson?.(u)?.name||u.squad||'A casualty',section:u.squad,
   clock,friend,watched,carried,treated,task,unreachable:out_of_reach,
   blood:Math.round((v.blood??1)*100)});
 }
 /* The worst first: out of reach and bleeding fastest. */
 out.sort((a     ,b     )=>(b.unreachable-a.unreachable)||(a.clock-b.clock)||(b.friend-a.friend));
 return out;
}
function clockWords(s     ){
 if(s===Infinity)return'not bleeding';
 if(s<60)return'about '+Math.max(5,Math.round(s/5)*5)+' s of blood';
 return'about '+Math.round(s/60)+' min of blood';
}

/* ---- the panel --------------------------------------------------------------------------------- */

const panel=document.createElement('aside');
panel.id='recoveryPanel';
panel.className='tactical-panel ui-dismissed';
panel.innerHTML='<b>RECOVERY ★</b><div id="recoveryBody"></div>';
document.body.append(panel);
if(window.CinderPanels){
 CinderPanels.register({id:'recovery',el:panel,label:'Recovery'});
 CinderPanels.set('recovery',false);
}

/* The steps a task goes through, in order, so a running task reads as how far along it is. */
const STEPS=['INSERTING','MOVING','STABILISING','CARRYING','EXTRACTING','WITHDRAWING','HOMEWARD'];
const STEP_WORDS     ={INSERTING:'going in',MOVING:'on the way to him',STABILISING:'working on him where he lies',
 CARRYING:'carrying him out',EXTRACTING:'getting him and themselves aboard',WITHDRAWING:'on the way out with him',
 HOMEWARD:'carrying their own out'};

let lastKey='';
function refresh(force     ){
 if(panel.classList.contains('ui-dismissed')&&!force)return;
 const body=document.querySelector('#recoveryBody');
 const sim=live();
 if(!body)return;
 if(!sim||!sim.extractionReport){body.replaceChildren(el('div','rec-line','No battle running.'));return;}
 const report=sim.extractionReport();
 const cas=casualties(sim);
 /* Rebuilt only when something a reader would notice has changed: rebuilding every half-second
    ate the click on a button that had just been redrawn under the pointer. */
 const key=JSON.stringify([report.open.map((t     )=>[t.id,t.state,t.team,t.stabilised,t.compromised,t.aircraft&&t.aircraft.state,t.narrative[0]&&t.narrative[0].line]),
  cas.map(c=>[c.u.id,c.unreachable,c.carried,c.treated,!!c.task,Math.round(Math.min(c.clock,999)/15),Math.round(Math.min(c.friend,99))]),
  report.history.length,report.detachments.map((d     )=>d.tasks)]);
 if(key===lastKey&&!force)return;
 lastKey=key;
 body.replaceChildren();

 /* Who is free. */
 const busy=new Set(report.open.map((t     )=>t.detachment));
 const dets=el('div','rec-dets');
 for(const d of report.detachments)
  dets.append(el('span','rec-det'+(busy.has(d.name)?' busy':''),d.name+(busy.has(d.name)?' · on a task':' · ready')+
   (d.tasks?' · '+d.recovered+'/'+d.tasks:'')));
 body.append(el('h5',null,'DETACHMENTS'),dets);

 /* What is running. */
 if(report.open.length)body.append(el('h5',null,'RUNNING'));
 for(const task of report.open){
  const box=el('div','rec-task');
  const head=el('div','rec-line');
  head.append(el('b',null,'★ '+task.casualty));
  box.append(head);
  const steps=el('div','rec-steps');
  const at=STEPS.indexOf(task.state);
  STEPS.forEach((s,i)=>steps.append(el('i',i<at?'done':i===at?'now':'')));
  box.append(steps);
  const state=el('span','rec-state'+(task.compromised?' hot':''),task.state);
  const line=el('div','rec-line');
  line.append(state,document.createTextNode(task.detachment+' · '+methodWord(task.method)+' · '+(STEP_WORDS[task.state]||'')));
  box.append(line);
  box.append(el('div','rec-line',
   task.team+' of '+task.of+' on their feet · '+task.reach+' m in · '+task.seconds+' s'+
   (task.stabilised?' · stabilised':'')+(task.compromised?' · COMPROMISED':'')));
  if(task.aircraft)box.append(el('div','rec-line',
   'Aircraft '+task.aircraft.state.toLowerCase()+' · '+task.aircraft.hp+'% · '+
   task.aircraft.hits+' hits'));
  for(const n of task.narrative.slice(0,3))
   box.append(el('div','rec-narr','· '+n.line));
  const u=sim.entity?sim.entity(sim.extraction.tasks.find((t     )=>t.id===task.id)?.casualtyId):null;
  const row=el('div','rec-line');
  if(u){const f=el('button','rec-btn','FIND');f.onclick=()=>find(u.x,u.y);row.append(f);}
  const stand=el('button','rec-btn','STAND DOWN');
  stand.title='Call the task off. The detachment comes back and he stays where he is.';
  stand.onclick=()=>{if(u)star(u);};
  row.append(document.createTextNode(' '),stand);
  box.append(row);
  body.append(box);
 }

 /* Our men who are down. */
 body.append(el('h5',null,'OURS, DOWN'+(cas.length?' ('+cas.length+')':'')));
 if(!cas.length)body.append(el('div','rec-line',
  'Nobody of ours is down. When somebody is, he is listed here with how long he has, and a star.'));
 for(const c of cas.slice(0,14)){
  const row=el('div','rec-cas');
  const who=el('div');
  who.append(el('b',null,c.name));
  const where=c.carried?'being carried':c.treated?'being treated':
   c.friend===Infinity?'nobody of ours is left standing':Math.round(c.friend)+' m from the nearest of ours';
  who.append(el('small',null,(c.section?c.section+' · ':'')+clockWords(c.clock)+' · '+where));
  if(c.unreachable&&!c.task)who.append(el('small','hot',
   c.watched?'In view of '+c.watched+' known enemy position'+(c.watched===1?'':'s')+': his section cannot get to him.':
   'Too far out for his section to reach.'));
  if(c.task)who.append(el('small',null,'★ '+c.task.detachment+' has him · '+String(c.task.state).toLowerCase()));
  const f=el('button','rec-btn','FIND');f.title='Take the camera to him';f.onclick=()=>find(c.u.x,c.u.y);
  const s=el('button','rec-btn star'+(c.task?' on':''),c.task?'★':'☆ STAR');
  s.title=c.task?'Stand the detachment down':'Send a detachment in for him. They choose how.';
  s.onclick=()=>star(c.u);
  row.append(who,f,s);
  body.append(row);
 }

 if(report.history.length){
  body.append(el('h5',null,'THIS BATTLE'));
  const t=el('table');
  t.innerHTML='<thead><tr><th>Man</th><th>Who</th><th>How</th><th>Result</th></tr></thead>';
  const tb=el('tbody');
  for(const h of report.history.slice(0,6)){
   const tr=el('tr');
   tr.append(el('td',null,h.casualty),el('td',null,h.detachment),el('td',null,methodWord(h.method)),
    el('td',null,h.result));
   tb.append(tr);
  }
  t.append(tb);body.append(t);
 }
 body.append(el('div','rec-line','Star a man with ☆, press * over him on the field, or use the star on his record (double-click him). '+
  'In a campaign the detachments are the depot’s own: SPECIAL OPERATIONS on the rail has their records.'));
}
setInterval(()=>refresh(false),450);

/* ---- the prompt -------------------------------------------------------------------------------- */

/* A man of ours down where nobody can reach him is the one moment this control exists for, and a
   control nobody is told about does not exist. Once per man, and never for a man somebody has. */
const told=new Set();let toastSim     =null;
const toast=el('div','rec-toast');toast.style.display='none';document.body.append(toast);
let toastTimer=0;
function prompt(sim     ,c     ){
 toast.replaceChildren();
 const text=el('span');
 text.append(el('b',null,c.name),document.createTextNode(' is down '+Math.round(Math.min(c.friend,999))+' m from anybody of ours'+
  (c.watched?', in view of the enemy':'')+' — '+clockWords(c.clock)+'.'));
 const go=el('button',null,'★ SEND A DETACHMENT');
 go.onclick=()=>{star(c.u);hide();};
 const look=el('button','ghost','FIND');look.onclick=()=>find(c.u.x,c.u.y);
 const no=el('button','ghost','×');no.title='Not now';no.onclick=hide;
 toast.append(text,go,look,no);
 toast.style.display='flex';
 clearTimeout(toastTimer);toastTimer=setTimeout(hide,11000);
}
function hide(){toast.style.display='none';}
setInterval(()=>{
 const sim=live();
 if(!sim||!sim.starCasualty||sim.result||sim.mode==='sandbox'){hide();return;}
 if(sim!==toastSim){toastSim=sim;told.clear();hide();}
 /* Only for a battle the player is commanding: autoplay watching is not the moment. */
 if(sim.autoplay&&sim.reinsDefault!=='player'&&!sim.campaign)return;
 if(toast.style.display!=='none')return;
 for(const c of casualties(sim)){
  if(!c.unreachable||c.task||told.has(c.u.id))continue;
  if(c.clock<20)continue;                 // past saving by the time anybody got there
  told.add(c.u.id);
  prompt(sim,c);
  break;
 }
},1500);

/* A task opening is worth seeing even if the panel is closed: it is the one thing in this
   file that happens because the player asked for it. */
let known=0,knownSim     =null;
setInterval(()=>{
 const sim=live();
 if(!sim||!sim.extraction)return;
 if(sim!==knownSim){knownSim=sim;known=sim.extraction.tasks.length;return;}
 const n=sim.extraction.tasks.length;
 if(n>known&&window.CinderPanels)CinderPanels.set('recovery',true);
 known=n;
},600);

window.CinderRecoveryUI={refresh:()=>refresh(true),panel,star,casualties:()=>{const s=live();return s?casualties(s):[];}};
})();
