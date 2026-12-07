/* GENERATED from src/panels.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Dismissible interface panels.

   Every floating panel gets a close control, and anything closed can be brought back from the
   PANELS menu (or the U key, which works even when the title bar itself has been dismissed —
   a control surface that can delete its own way back is a trap).

   Dismissal uses its own class rather than the `hidden` class the game logic toggles, so a
   panel the player has closed stays closed even when the simulation would otherwise reopen it
   (selecting a unit, taking a casualty). Choices persist per browser. */
(function(){
'use strict';
const STORE='cinderline.dismissedPanels';

/* Order here is the order shown in the menu. `sel` is matched once at startup. */
const PANELS=[
 {id:'header',sel:'header',label:'Title bar'},
 {id:'mission',sel:'.mission',label:'Mission brief'},
 {id:'minimap',sel:'.map-panel',label:'Tactical overview'},
 {id:'reports',sel:'.comms',label:'Field reports'},
 {id:'fieldTools',sel:'#fieldTools',label:'Fieldcraft'},
 {id:'economy',sel:'#economyPanel',label:'Economy'},
 {id:'casualties',sel:'#casualtyPanel',label:'Casualties'},
 {id:'sandbox',sel:'#sandboxLab',label:'Sandbox lab'},
 {id:'unitInfo',sel:'#unitInfoPanel',label:'Unit / weapon'},
 {id:'commandView',sel:'#commandView',label:'Officer plans'},
 {id:'fieldInspector',sel:'#fieldInspector',label:'Impact inspector'},
 {id:'armor',sel:'#armorPanel',label:'Armor status'},
 {id:'viewTools',sel:'.view-tools',label:'View tools'},
 {id:'orderHint',sel:'#orderHint',label:'Order hint'},
 {id:'command',sel:'footer',label:'Command bar'},
 {id:'status',sel:'.bottom-strip',label:'Status strip'}
];

const css=document.createElement('style');
css.textContent=`
.ui-dismissed{display:none!important}
.ui-close{position:absolute;top:3px;right:3px;width:17px;height:17px;line-height:15px;
 padding:0;margin:0;text-align:center;font:12px/15px Arial,sans-serif;cursor:pointer;
 background:#eef2edcc;color:#6b8089;border:1px solid #a8b7b8;border-radius:3px;
 opacity:.45;transition:opacity .12s,background .12s,color .12s;
 pointer-events:auto;z-index:60}
.ui-close:hover,.ui-close:focus{opacity:1;background:#e5cdc2;color:#43555e;border-color:#9d8478;outline:none}
#panelsMenu{position:fixed;top:44px;right:12px;width:198px;z-index:400;
 background:#f5f7f1f5;border:1px solid #a8b7b8;border-radius:5px;padding:8px;
 font:11px Arial,sans-serif;color:#3e535c;box-shadow:0 8px 28px #0000001f;
 backdrop-filter:blur(6px)}
#panelsMenu.ui-dismissed{display:none!important}
#panelsMenu .pm-head{display:flex;justify-content:space-between;align-items:center;
 letter-spacing:.12em;font-size:9px;color:#7d929a;margin-bottom:6px}
#panelsMenu button.pm-row{display:flex;width:100%;align-items:center;gap:7px;
 background:none;border:0;padding:4px 3px;font:11px Arial,sans-serif;color:#3e535c;
 cursor:pointer;text-align:left;border-radius:3px}
#panelsMenu button.pm-row:hover{background:#e4eae3}
#panelsMenu .pm-box{width:12px;height:12px;border:1px solid #93a6ad;border-radius:2px;
 flex:0 0 auto;text-align:center;line-height:11px;font-size:10px;color:#4a6b57}
#panelsMenu .pm-on .pm-box{background:#cfe0cd}
#panelsMenu .pm-off{color:#9aa9af}
#panelsMenu .pm-actions{display:flex;gap:5px;margin-top:7px;border-top:1px solid #d3dcd8;padding-top:7px}
#panelsMenu .pm-actions button{flex:1;font:10px Arial,sans-serif;padding:4px;cursor:pointer;
 background:#e8ece7;border:1px solid #a8b7b8;border-radius:3px;color:#42565f}
#panelsMenu .pm-actions button:hover{background:#dbe3da}
#panelsMenu .pm-hint{margin-top:6px;font-size:9px;color:#8a9ba2;line-height:1.4}
#panelsBtn.pm-active{background:#dfe7dd}
`;
document.head.appendChild(css);

let dismissed=new Set();
try{const raw=localStorage.getItem(STORE);if(raw)dismissed=new Set(JSON.parse(raw));}catch(e){}
function persist(){try{localStorage.setItem(STORE,JSON.stringify([...dismissed]));}catch(e){}}

const found       =[];
for(const p of PANELS){
 const el=document.querySelector(p.sel);
 if(el)found.push(Object.assign({el},p));
}

function apply(entry     ){entry.el.classList.toggle('ui-dismissed',dismissed.has(entry.id));}
function setDismissed(entry     ,off     ){
 if(off)dismissed.add(entry.id);else dismissed.delete(entry.id);
 apply(entry);persist();renderMenu();
}

function attach(entry     ){
 // Absolutely positioned children need a positioned ancestor; only promote static ones.
 if(getComputedStyle(entry.el).position==='static')entry.el.style.position='relative';
 const close=document.createElement('button');
 close.className='ui-close';
 close.type='button';
 close.textContent='×';
 close.title='Close '+entry.label+'  (U reopens the panel menu)';
 close.setAttribute('aria-label','Close '+entry.label);
 // The battlefield canvas treats clicks as orders; keep this one to itself.
 close.addEventListener('pointerdown',e=>e.stopPropagation());
 close.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();setDismissed(entry,true);});
 entry.el.appendChild(close);
 apply(entry);
}
for(const entry of found)attach(entry);

/* The menu lives on the body, not in the header, so dismissing the header does not strand it. */
const menu=document.createElement('div');
menu.id='panelsMenu';
menu.className='ui-dismissed';
document.body.appendChild(menu);

function renderMenu(){
 if(menu.classList.contains('ui-dismissed'))return;
 menu.textContent='';
 const head=document.createElement('div');
 head.className='pm-head';
 head.innerHTML='<span>INTERFACE PANELS</span><span>'+(found.length-dismissed.size)+' / '+found.length+'</span>';
 menu.appendChild(head);
 for(const entry of found){
  const on=!dismissed.has(entry.id);
  const row=document.createElement('button');
  row.type='button';
  row.className='pm-row '+(on?'pm-on':'pm-off');
  const box=document.createElement('span');
  box.className='pm-box';
  box.textContent=on?'✓':'';
  const name=document.createElement('span');
  name.textContent=entry.label;
  row.append(box,name);
  row.onclick=e=>{e.stopPropagation();setDismissed(entry,on);};
  menu.appendChild(row);
 }
 const actions=document.createElement('div');
 actions.className='pm-actions';
 const all=document.createElement('button');
 all.type='button';all.textContent='Restore all';
 all.onclick=e=>{e.stopPropagation();dismissed.clear();found.forEach(apply);persist();renderMenu();};
 const none=document.createElement('button');
 none.type='button';none.textContent='Hide all';
 none.onclick=e=>{e.stopPropagation();found.forEach(x=>dismissed.add(x.id));found.forEach(apply);persist();renderMenu();};
 actions.append(all,none);
 menu.appendChild(actions);
 const hint=document.createElement('div');
 hint.className='pm-hint';
 hint.textContent='Press Shift-U to open this menu at any time.';
 menu.appendChild(hint);
}

function toggleMenu(force      ){
 const open=force===undefined?menu.classList.contains('ui-dismissed'):force;
 menu.classList.toggle('ui-dismissed',!open);
 const btn=document.querySelector('#panelsBtn');
 if(btn)btn.classList.toggle('pm-active',open);
 if(open)renderMenu();
}

// Header button, when the header is present. Shift-U covers the case where it is not.
const topRight=document.querySelector('header .top-right');
if(topRight){
 const btn=document.createElement('button');
 btn.id='panelsBtn';
 btn.type='button';
 btn.textContent='PANELS';
 btn.title='Show or hide interface panels (Shift-U)';
 btn.onclick=e=>{e.stopPropagation();toggleMenu();};
 const help=topRight.querySelector('#help');
 if(help)topRight.insertBefore(btn,help);else topRight.appendChild(btn);
}

addEventListener('keydown',(e     )=>{
 // e.target is not always an element (synthetic events, document-level dispatch).
 if(e.target&&e.target.matches&&e.target.matches('input,select,textarea'))return;
 // Match the physical key and the produced character: not every input source sets `code`
 // (virtual keyboards, some IMEs, remote sessions). U alone is the order MOUNT (command-ui.js, which hears it first and
 // keeps it), so the menu is on Shift-U.
 if((e.code==='KeyU'||(e.key&&e.key.toLowerCase()==='u'))&&e.shiftKey&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat){e.preventDefault();toggleMenu();}
 if(e.code==='Escape'&&!menu.classList.contains('ui-dismissed'))toggleMenu(false);
});
// Clicking away closes the menu, but not clicks inside it or on its own button.
addEventListener('pointerdown',(e     )=>{
 if(menu.classList.contains('ui-dismissed'))return;
 if(menu.contains(e.target       )||e.target .closest('#panelsBtn'))return;
 toggleMenu(false);
});

/* Panels created by modules that load after this one register themselves, so a late panel
   still gets a close control, a menu row and — through CinderPanelDrag — a drag handle. */
function register(spec     ){
 const el=spec.el||document.querySelector(spec.sel);
 if(!el||found.some(f=>f.id===spec.id))return null;
 const entry={el,id:spec.id,sel:spec.sel||null,label:spec.label||spec.id};
 found.push(entry);
 attach(entry);
 if(window.CinderPanelDrag)window.CinderPanelDrag.attach(entry);
 renderMenu();
 return entry;
}

window.CinderPanels={
 list:()=>found.map(f=>({id:f.id,label:f.label,visible:!dismissed.has(f.id)})),
 entries:()=>found.slice(),
 register,
 set:(id     ,visible     )=>{const entry       =found.find(f=>f.id===id);if(entry)setDismissed(entry,!visible);},
 restoreAll:()=>{dismissed.clear();found.forEach(apply);persist();renderMenu();},
 toggleMenu
};
})();
