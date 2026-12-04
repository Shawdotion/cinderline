/* GENERATED from src/clear-view.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Clear view 7.7: the battle is the screen.

   The interface had been arranged (ui-shell.js) but never made small. At 1440 by 900 a skirmish showed the battle on 53
   per cent of the screen: the rest was under the rail, the command deck and the right-hand column. Six of the missions
   (over the river, lift after lift, three trades, the hold, the stronghold, the horde) put up a tally of their own on top
   of the column, over the tactical map, and only the horde's could be folded away. The panel menu's close control never
   lasted on the others, because they redraw themselves from nothing twice a second and take it with them.

   So the screen has three levels now, and every panel a fold:

     FULL   everything where 7.6 put it.
     CLEAR  the rail out of the way until it is asked for (☰), the command deck down to one row of sections and orders
            (▴ opens the rest), the status strip down to a line. The default.
     BARE   the battle, and a pill at the top to come back by.

   The switch is in the top bar; ; puts the interface away and brings it back (Escape brings it back too), and Shift+;
   goes between FULL and CLEAR. Every panel the panel menu knows has a fold beside its close, which leaves its heading.
   Every mission's tally goes into a frame of its own in the right-hand column, in place of the generic brief it stood
   over: a title strip that folds it to its first line, and a close that puts it in the top bar as a chip. The frame
   goes round the tally rather than into it, so the redraws cannot take it away, and it follows the tally in and out
   of sight.

   Presentation only: nothing here is read by the battle. Like ui-shell.js it moves what the other files made rather
   than making it again, and every choice is kept in this browser. */
(function(root){
'use strict';

/* A mission's tally: every *-ui.js that makes one names it xxTally, and the coast's aftermath panel is one in all but
   name. test-clear-77.cjs reads the files for every id this has to catch. */
const ALSO=new Set(['ocAfter']);
function docks(id     ){return typeof id==='string'&&(/Tally$/.test(id)||ALSO.has(id));}
root.CinderClear={docks};
if(typeof document==='undefined')return;

const q=(s     )=>document.querySelector(s),body=document.body;
const KEY='cinderline.clear';
const state=(()=>{try{return JSON.parse(localStorage.getItem(KEY)       )||{};}catch(e){return{};}})();
if(!state.folds||typeof state.folds!=='object')state.folds={};
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}

/* After ui.css, so it wins on equal terms. The deck changes height when it arrives, and the view tools stand on it. */
const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href='clear.css';document.head.append(sheet);
sheet.addEventListener('load',()=>deckHeight());

/* ---- the three levels ---------------------------------------------------------------------------------------------- */

const VIEWS=['full','clear','bare'];
const NAME     ={full:'FULL',clear:'CLEAR',bare:'BARE'};
const SAYS     ={full:'Every panel, the rail and the whole command deck, as 7.6 laid them out',
 clear:'The rail behind ☰, the command deck to one row, the status to a line',
 bare:'The battle and nothing else (; or Escape brings the interface back)'};
let view=VIEWS.includes(state.view)?state.view:'clear';
let back=view==='bare'?'clear':view;
const switchButtons       =[];

/* The rail's own icons-only state (ui-shell.js keeps it) is for the full screen; the fly-out always opens with its words. */
function navCollapsed(){try{return!!(JSON.parse(localStorage.getItem('cinderline.nav')       )||{}).collapsed;}catch(e){return false;}}
function rail(open     ){body.classList.toggle('cv-rail-open',!!open&&view!=='full');}
function setView(v     ){
 if(!VIEWS.includes(v))return;
 if(v!=='bare')back=v;
 view=v;state.view=v;save();
 for(const k of VIEWS)body.classList.toggle('cv-'+k,k===v);
 body.classList.toggle('ui-rail-collapsed',v==='full'&&navCollapsed());
 rail(false);
 for(const b of switchButtons){const on=b.dataset.view===v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));}
 deckHeight();
}

const top=q('#uiTop'),globals=q('#uiTop .ui-globals');
if(globals){
 const sw=document.createElement('div');sw.id='cvSwitch';sw.setAttribute('role','group');
 sw.setAttribute('aria-label','How much of the interface is on the screen');
 for(const v of VIEWS){
  const b=document.createElement('button');b.type='button';b.dataset.view=v;
  b.innerHTML='<span class="cv-long">'+NAME[v]+'</span><span class="cv-short">'+NAME[v][0]+'</span>';
  b.title=SAYS[v]+(v==='bare'?' (;)':' (Shift+;)');
  b.onclick=()=>setView(v);sw.append(b);switchButtons.push(b);
 }
 globals.prepend(sw);
}

const toggle=q('#uiRailToggle');
if(toggle){
 const own=toggle.onclick;
 toggle.onclick=(e     )=>{if(view==='full'){if(own)own.call(toggle,e);return;}rail(!body.classList.contains('cv-rail-open'));};
}
/* The fly-out shuts when something in it is chosen, or anywhere else is pressed; a group heading only opens its group. */
const dock=q('#uiDock');
if(dock)dock.addEventListener('click',(e     )=>{const b=e.target.closest('button');if(b&&!b.classList.contains('ui-group'))rail(false);});
addEventListener('pointerdown',(e     )=>{
 if(!body.classList.contains('cv-rail-open')||!e.target .closest)return;
 if(!e.target .closest('#uiDock,#uiRailToggle'))rail(false);
},true);

/* BARE's way back: the clock, the battle's state, and the key. */
const pill=document.createElement('button');pill.id='cvPill';pill.type='button';
pill.title='Bring the interface back (; or Escape)';pill.onclick=()=>setView(back);
body.append(pill);
setInterval(()=>{
 if(view!=='bare')return;
 const t=(q('#clock')||{}).textContent||'',s=(q('#state')||{}).textContent||'';
 const text=t+'   '+s+'   ·   ; SHOW';if(pill.textContent!==text)pill.textContent=text;
},250);

addEventListener('keydown',(e     )=>{
 if(e.target&&e.target.matches&&e.target.matches('input,select,textarea,[contenteditable]'))return;
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if((e.code==='Semicolon'||e.key===';'||e.key===':')&&!e.repeat){
  e.preventDefault();
  if(e.shiftKey)setView(view==='full'?'clear':'full');
  else setView(view==='bare'?back:'bare');
  return;
 }
 if(e.code==='Escape'){if(view==='bare')setView(back);rail(false);}
});

/* ---- the command deck ------------------------------------------------------------------------------------------------ */

/* CLEAR keeps the sections as chips and the ORDER row; the rest of command-ui.js's strips (reins, stance, shape) and
   what the last order said come back with ▴. The strips are made once, at load, so they are named once by their tags. */
const footer=q('footer');
let deckBtn     =null;
function deck(){
 body.classList.toggle('cv-deck-open',!!state.deck);
 if(deckBtn){deckBtn.textContent=state.deck?'▾':'▴';deckBtn.title=state.deck?'Fold the command deck to one row':'The whole command deck: reins, stance, orders and shape';}
 deckHeight();
}
function deckHeight(){
 if(!footer)return;
 const h=footer.getClientRects().length&&getComputedStyle(footer).display!=='none'?footer.offsetHeight:0;
 body.style.setProperty('--cv-deck-h',h+'px');
}
if(footer){
 for(const strip of footer.querySelectorAll('.cmd-strip')){
  const tag=strip.querySelector('.cmd-tag');if(tag)strip.dataset.cv=tag.textContent.trim().toLowerCase();
 }
 deckBtn=document.createElement('button');deckBtn.type='button';deckBtn.id='cvDeck';
 deckBtn.addEventListener('pointerdown',(e     )=>e.stopPropagation());
 deckBtn.onclick=(e     )=>{e.stopPropagation();state.deck=!state.deck;save();deck();};
 footer.append(deckBtn);
 if(window.ResizeObserver)new ResizeObserver(deckHeight).observe(footer);
}

/* The view tools in CLEAR: the camera's own buttons, and ⋯ for the toggles other files hung beside them (debug, inspect,
   the fire map, the renderer, gore, the free camera, film light). */
const tools=q('.view-tools');
if(tools){
 const more=document.createElement('button');more.type='button';more.id='cvTools';more.textContent='⋯';
 const say=()=>{const on=!!state.tools;body.classList.toggle('cv-tools-open',on);more.title=on?'Fewer view tools':'More view tools: debug, inspect, the fire map, the renderer, the free camera';};
 more.addEventListener('pointerdown',e=>e.stopPropagation());
 more.onclick=e=>{e.stopPropagation();state.tools=!state.tools;save();say();};
 tools.append(more);say();
}

/* ---- folds ----------------------------------------------------------------------------------------------------------- */

/* Not the bars that span the screen (they have levels of their own), nor the strips too small to fold. */
const NOFOLD=new Set(['header','command','status','viewTools','orderHint','scenarioHud']);
/* What a folded panel still shows besides its heading. */
const KEEP     ={mission:'.objective-title',reports:'#reports'};
const managed=new WeakSet();

function foldPanel(entry     ,on     ,quiet      ){
 entry.el.classList.toggle('cv-folded',!!on);
 if(on)entry.el.scrollTop=0;
 state.folds[entry.id]=!!on;if(!quiet)save();
 const b=entry.el.querySelector(':scope > .cv-fold');
 if(b){b.textContent=on?'+':'–';b.title=on?'Unfold '+entry.label:'Fold '+entry.label+' to its heading';}
}
function manage(entry     ){
 if(!entry||!entry.el||managed.has(entry.el))return;
 managed.add(entry.el);
 entry.el.classList.add('cv-panel');
 if(NOFOLD.has(entry.id)||entry.el.classList.contains('cv-frame'))return;
 const keep=KEEP[entry.id]&&entry.el.querySelector(KEEP[entry.id]);if(keep)keep.classList.add('cv-keep');
 const b=document.createElement('button');b.type='button';b.className='cv-fold';
 b.addEventListener('pointerdown',e=>e.stopPropagation());
 b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();foldPanel(entry,!entry.el.classList.contains('cv-folded'));});
 entry.el.append(b);
 /* A panel that rebuilds its contents takes the fold with them; it is put back, after the close, at once. */
 new MutationObserver(()=>{if(b.parentNode!==entry.el)entry.el.append(b);}).observe(entry.el,{childList:true});
 foldPanel(entry,!!state.folds[entry.id],true);
}

/* ---- the missions' tallies ------------------------------------------------------------------------------------------- */

const frames=new Map();
const side=q('.right-stack');
let tray     =null;
if(top){tray=document.createElement('span');tray.id='cvTray';const st=top.querySelector('.ui-state');if(st)st.after(tray);else top.append(tray);}

function folded(rec     ,on     ,quiet      ){
 rec.f.classList.toggle('cv-folded',!!on);
 rec.fold.textContent=on?'+':'–';
 rec.fold.title=on?'Show the whole panel':'Fold to its first line';
 if(!quiet){state.folds[rec.key]=!!on;save();}
}
function frame(el     ){
 if(!el||!el.id||frames.has(el.id))return;
 const f=document.createElement('section');f.className='cv-frame';f.id='cvf-'+el.id;f.hidden=true;
 const head=document.createElement('div');head.className='cv-head';
 const title=document.createElement('b');title.className='cv-title';
 const fold=document.createElement('button');fold.type='button';fold.className='cv-fold';
 const x=document.createElement('button');x.type='button';x.className='cv-x';x.textContent='×';
 x.title='Close to a chip in the top bar';
 const line=document.createElement('div');line.className='cv-line';
 const inner=document.createElement('div');inner.className='cv-body';
 head.append(title,fold,x);f.append(head,line,inner);
 for(const b of [fold,x])b.addEventListener('pointerdown',e=>e.stopPropagation());
 el.classList.add('cv-docked');inner.append(el);
 (side||body).append(f);
 const rec={el,f,key:f.id,title,line,fold,verdict:false};
 fold.onclick=e=>{e.stopPropagation();folded(rec,!f.classList.contains('cv-folded'));};
 x.onclick=e=>{e.stopPropagation();if(window.CinderPanels)CinderPanels.set(rec.key,false);else f.classList.add('ui-dismissed');missions();};
 /* A folded line is the heading the tally gives itself and the line under it, as text. */
 const sync=()=>{
  const shown=!!el.style.display&&el.style.display!=='none';
  if(f.hidden===shown)f.hidden=!shown;
  const h=el.querySelector('h3');
  const t=h?h.textContent:(el.firstElementChild?el.firstElementChild.textContent.slice(0,80):'');
  if(title.textContent!==t){title.textContent=t;title.title=t;}
  /* The line under a tally's heading is a row of spans with no spaces between them. */
  const next=h&&h.nextElementSibling;
  const l=!next?'':(next.children.length?[...next.children].map(c=>c.textContent.trim()).filter(Boolean).join(' · '):next.textContent).replace(/\s+/g,' ').trim();
  if(line.textContent!==l)line.textContent=l;
  /* When the battle is decided, a folded tally opens once for the verdict, as the horde's did (horde-ui.js). */
  const v=!!el.querySelector('[class$="-verdict"],[class*="-verdict "]');
  if(v&&!rec.verdict&&f.classList.contains('cv-folded'))folded(rec,false,true);
  rec.verdict=v;
  missions();
 };
 new MutationObserver(sync).observe(el,{attributes:true,attributeFilter:['style'],childList:true});
 frames.set(el.id,rec);
 folded(rec,!!state.folds[rec.key],true);
 if(window.CinderPanels)CinderPanels.register({id:rec.key,el:f,label:'Mission panel ('+el.id+')'});
 sync();
}
/* The column widens for a tally, and the generic brief it used to stand over gives way to it; a closed tally is a chip. */
function missions(){
 let any=false;
 const chips=[];
 for(const rec of frames.values()){
  if(rec.f.hidden)continue;
  if(rec.f.classList.contains('ui-dismissed'))chips.push(rec);else any=true;
 }
 body.classList.toggle('cv-mission',any);
 if(!tray)return;
 const want=chips.map(r=>r.key).join(',');
 if(tray.dataset.keys===want){for(const r of chips){const c=tray.querySelector('[data-key="'+r.key+'"]');if(c&&c.textContent!=='▸ '+r.title.textContent)c.textContent='▸ '+r.title.textContent;}return;}
 tray.dataset.keys=want;tray.textContent='';
 for(const r of chips){
  const c=document.createElement('button');c.type='button';c.className='cv-chip';c.dataset.key=r.key;
  c.textContent='▸ '+r.title.textContent;c.title='Open the mission panel again';
  c.onclick=()=>{if(window.CinderPanels)CinderPanels.set(r.key,true);else r.f.classList.remove('ui-dismissed');missions();};
  tray.append(c);
 }
}

/* ---- putting it together --------------------------------------------------------------------------------------------- */

function sweep(){
 for(const el of [...body.children])if(docks(el.id))frame(el);
 if(window.CinderPanels)for(const entry of CinderPanels.entries())manage(entry);
}
if(window.CinderPanels){
 const register=CinderPanels.register;
 CinderPanels.register=function(spec     ){const entry=register.call(this,spec);if(entry)manage(entry);return entry;};
 /* A chip comes and goes with the menu's restore and hide, too. */
 const set=CinderPanels.set;CinderPanels.set=function(id     ,v     ){const r=set.call(this,id,v);missions();return r;};
}
sweep();
/* Tallies made later than this file (a mission's screen built when it is first opened) are caught as they arrive. */
new MutationObserver((list     )=>{for(const m of list)for(const n of m.addedNodes)if(n.nodeType===1&&docks(n.id))frame(n);}).observe(body,{childList:true});
setInterval(()=>{if(window.CinderPanels)for(const entry of CinderPanels.entries())manage(entry);missions();},2000);

setView(view);deck();
Object.assign(root.CinderClear,{view:()=>view,setView,fold:(id     ,on     )=>{
 const rec=[...frames.values()].find(r=>r.el.id===id||r.key===id);if(rec)return folded(rec,on);
 const entry=window.CinderPanels&&CinderPanels.entries().find((e     )=>e.id===id);if(entry)foldPanel(entry,on);
},frames:()=>[...frames.values()].map(r=>({id:r.el.id,shown:!r.f.hidden,folded:r.f.classList.contains('cv-folded'),closed:r.f.classList.contains('ui-dismissed')}))});
})(typeof globalThis!=='undefined'?globalThis:this);
