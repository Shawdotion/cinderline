/* GENERATED from src/panel-drag.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Draggable interface panels.

   Every floating panel can be picked up by its own background and put somewhere else. Three
   things make that safe rather than annoying:

   - A drag only starts from inert chrome. Pointer-downs on a button, input, select, label,
     link, canvas or anything the user might be trying to read and select are left alone, and
     a press that never moves more than three pixels is treated as a click, not a drag. Panels
     here contain live controls, and a panel that steals the pointer from its own buttons is
     worse than one that cannot move at all.
   - The panel is switched to fixed positioning at its CURRENT on-screen rectangle. The panels
     are anchored in CSS by `right` and `top` in five different files; setting `left` without
     clearing `right` stretches them instead of moving them.
   - Positions persist per browser and are clamped back on screen on resize, so a panel parked
     against the right edge of a wide window is still reachable in a narrow one.

   Bars that span the window — title bar, command bar, status strip — are not draggable: they
   have no free space to grab and nowhere useful to go. */
(function(){
'use strict';
const STORE='cinderline.panelLayout';
const FIXED=new Set(['header','command','status']);
const MIN_VISIBLE=54;            // px of a panel that must stay on screen

let layout     ={};
try{const raw=localStorage.getItem(STORE);if(raw)layout=JSON.parse(raw)||{};}catch(e){layout={};}
function persist(){try{localStorage.setItem(STORE,JSON.stringify(layout));}catch(e){}}

const css=document.createElement('style');
css.textContent=`
.ui-draggable{cursor:default}
.ui-draggable::after{content:'⠿';position:absolute;left:5px;top:2px;font:11px/1 Arial,sans-serif;
 color:#8ba0a6;opacity:0;transition:opacity .13s;pointer-events:none;z-index:59}
.ui-draggable:hover::after{opacity:.55}
.ui-dragging{opacity:.94;box-shadow:0 16px 40px #0b1d2352!important;user-select:none}
.ui-moved::after{color:#a8895f}
`;
document.head.append(css);

const entries=new Map();

function interactive(node     ,panel     ){
 for(let el=node;el&&el!==panel;el=el.parentElement){
  if(el.matches&&el.matches('button,a,input,select,textarea,option,label,canvas,meter,progress,svg,[contenteditable]'))return true;
 }
 return false;
}

function place(el     ,x     ,y     ){
 el.style.position='fixed';
 el.style.left=Math.round(x)+'px';
 el.style.top=Math.round(y)+'px';
 el.style.right='auto';
 el.style.bottom='auto';
 el.style.margin='0';
}

function clampInto(el     ,x     ,y     ){
 const w=el.offsetWidth||160,h=el.offsetHeight||80;
 return{
  x:Math.max(MIN_VISIBLE-w,Math.min(x,innerWidth-MIN_VISIBLE)),
  y:Math.max(0,Math.min(y,innerHeight-Math.min(h,MIN_VISIBLE)))
 };
}

function restore(entry     ){
 const saved=layout[entry.id];
 if(!saved)return;
 const p=clampInto(entry.el,saved.x,saved.y);
 place(entry.el,p.x,p.y);
 entry.el.classList.add('ui-moved');
}

function attach(entry     ){
 if(!entry||!entry.el||FIXED.has(entry.id)||entries.has(entry.id))return;
 const el=entry.el;
 entries.set(entry.id,entry);
 el.classList.add('ui-draggable');
 el.title=el.title||'';
 restore(entry);

 let start     =null;
 el.addEventListener('pointerdown',(e     )=>{
  if(e.button!==0||interactive(e.target,el))return;
  const rect=el.getBoundingClientRect();
  start={px:e.clientX,py:e.clientY,ox:rect.left,oy:rect.top,moved:false,id:e.pointerId};
  // The battlefield treats pointer events as orders; a drag on a panel is not an order.
  e.stopPropagation();
 });
 el.addEventListener('pointermove',(e     )=>{
  if(!start||e.pointerId!==start.id)return;
  const dx=e.clientX-start.px,dy=e.clientY-start.py;
  if(!start.moved){
   if(Math.abs(dx)<3&&Math.abs(dy)<3)return;
   start.moved=true;
   el.classList.add('ui-dragging','ui-moved');
   try{el.setPointerCapture(e.pointerId);}catch(err){}
  }
  const p=clampInto(el,start.ox+dx,start.oy+dy);
  place(el,p.x,p.y);
  e.preventDefault();
 });
 const finish     =(e     )=>{
  if(!start)return;
  if(start.moved){
   const rect=el.getBoundingClientRect();
   layout[entry.id]={x:rect.left,y:rect.top};
   persist();
   el.classList.remove('ui-dragging');
   try{el.releasePointerCapture(start.id);}catch(err){}
   // Swallow the click that ends a drag, so dropping a panel over a control does not press it.
   const swallow=(ev     )=>{ev.stopPropagation();ev.preventDefault();};
   el.addEventListener('click',swallow,{capture:true,once:true});
   setTimeout(()=>el.removeEventListener('click',swallow,{capture:true}),0);
  }
  start=null;
 };
 el.addEventListener('pointerup',finish);
 el.addEventListener('pointercancel',finish);
 // Double-clicking bare panel background sends that one panel home.
 el.addEventListener('dblclick',(e     )=>{
  if(interactive(e.target,el))return;
  reset(entry.id);
 });
}

function reset(id     ){
 const entry=entries.get(id);
 if(!entry)return;
 delete layout[id];
 persist();
 const el=entry.el;
 el.style.position=el.style.left=el.style.top=el.style.right=el.style.bottom=el.style.margin='';
 el.classList.remove('ui-moved');
}
function resetAll(){for(const id of [...entries.keys()])reset(id);}

function attachAll(){
 if(!window.CinderPanels)return;
 for(const entry of window.CinderPanels.entries())attach(entry);
}
attachAll();
// Panels created later (comms, fire support, mode panels) come through CinderPanels.register.
setTimeout(attachAll,0);

addEventListener('resize',()=>{
 for(const entry of entries.values()){
  const saved=layout[entry.id];
  if(!saved)continue;
  const p=clampInto(entry.el,saved.x,saved.y);
  place(entry.el,p.x,p.y);
 }
});

/* A reset control in the PANELS menu, added next to Restore all / Hide all. The menu is
   rebuilt on every open, so the button is re-added by observing it rather than once. */
const menu=document.querySelector('#panelsMenu');
if(menu){
 new MutationObserver(()=>{
  const actions=menu.querySelector('.pm-actions');
  if(!actions||actions.querySelector('.pm-layout'))return;
  const b=document.createElement('button');
  b.type='button';b.className='pm-layout';b.textContent='Reset layout';
  b.title='Return every panel to its original position';
  b.onclick=e=>{e.stopPropagation();resetAll();};
  actions.append(b);
 }).observe(menu,{childList:true});
}

window.CinderPanelDrag={attach,attachAll,reset,resetAll,layout:()=>({...layout})};
})();
