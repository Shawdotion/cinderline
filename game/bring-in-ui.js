/* GENERATED from src/bring-in-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Bring him in — the row on the cards (bring-in.js is the order; this only shows it and gives it).

   A "BRING HIM IN" row on the Field Inspector (tactical-ui.js), on the PERSON / EQUIPMENT card (unit-info.js) and on the
   record card (soldier-card.js): all six kinds, the ones that fit him as buttons, the rest greyed with the reason in the
   tooltip (and on a press of the greyed one, under the row). A button's tooltip says who would go, how far, how long and
   what is known to be near. Where another team could go instead (a section instead of the detachment), a small "or ..."
   button sends that one. While somebody is going for him the row says who and how it stands, with CALL OFF.

   For the Director's Hunt panel: CinderBringInUI.row(man) gives the same row as an element (it keeps itself current while
   it is on the page), CinderBringInUI.html(man) as markup; the order itself is CinderBringIn (bring-in.js). (6.3.4)
   row(man, cls, team) is the row for the team the player names (S.bringInOptions's opts.team: a section's key, 'police',
   'detachment'): a section he names goes even in contact, which is his call. */
(function(){
'use strict';
if(typeof document==='undefined')return;
const esc=(s     )=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])       );
const SS=()=>window.CinderSim&&window.CinderSim.Simulation;
const st=document.createElement('style');
st.textContent='.bi-row{margin:8px 0 4px;padding:6px 0 2px;border-top:1px dotted #9fb2b5;font:11px/1.45 var(--ui-font,Arial)}'+
 '.bi-row .bi-h{font-weight:700;letter-spacing:.06em;font-size:10px;color:#4c6a72;margin-bottom:4px}'+
 '.bi-row .bi-b{display:flex;flex-wrap:wrap;gap:4px}'+
 '.bi-row button{padding:2px 7px;font:600 10px/1.5 var(--ui-mono,monospace);letter-spacing:.03em;border:1px solid #2f5b6b;border-radius:3px;background:#fff;color:#2f5b6b;cursor:pointer}'+
 '.bi-row button:hover:not(.off){background:#2f5b6b;color:#fff}'+
 '.bi-row button.off{border-color:#b9c3c6;color:#8a979b;cursor:help;background:#f3f5f5}'+
 '.bi-row button.alt{border-style:dashed;font-weight:500}'+
 '.bi-row button.stop{border-color:#8a4b3c;color:#8a4b3c}'+
 '.bi-row .bi-m{margin-top:4px;color:#5d6f74;min-height:0}'+
 '.bi-row .bi-m.err{color:#8a4b3c}';
document.head.append(st);

const LONG     ={RECOVER:'RECOVER',SECURE:'SECURE',CAPTURE:'CAPTURE',RESCUE:'RESCUE',ARREST:'ARREST',BODY:'BODY'};
function her(s     ,u     ){const T=s&&s.town;return!!(u&&u.pid!=null&&T&&T.reg&&T.reg.persons&&u.pid<T.reg.count&&!T.reg.persons.sex[u.pid]);}
function mins(t     ){t=Math.max(0,Math.round(t||0));return t<90?t+' s':Math.round(t/60)+' min';}
function tip(o     ){
 if(!o.ok)return o.why||'Not possible.';
 const t=o.team||{};
 const who=t.by==='detachment'?'The '+t.name+' detachment':t.by==='police'?t.name:(t.name||'A section')+' ('+(t.size||t.ids&&t.ids.length||'')+' men)';
 return who+(t.note?': '+t.note:'')+'. '+(o.distance!=null?o.distance+' m in':'')+(o.eta?', about '+mins(o.eta)+' there and back':'')+
  (o.risk?'. Risk '+o.risk.level+(o.risk.note?': '+o.risk.note:''):'')+'.';
}
/* The options, read at most once a second for a man (bring-in.js routes them). */
const cache=new Map();
function options(s     ,u     ,team     ){
 const k=u.id+'|'+(team||''),c=cache.get(k),now=performance.now();
 if(c&&c.sim===s&&now-c.at<1000)return c.list;
 const S=SS();if(!S||!S.bringInOptions)return null;
 let list=null;try{list=S.bringInOptions(s,u,team?{team}:undefined);}catch(e){list=null;}
 cache.set(k,{sim:s,at:now,list});
 if(cache.size>40)cache.delete(cache.keys().next().value);
 return list;
}
function markup(u     ,team      ){
 const s=window.sim;
 if(!s||!s.units||!u||u.vehicle||u.transport||!u.vitals&&!u.zombie||s.result||!s.orderBringIn)return'';
 const list=options(s,u,team);if(!list)return'';
 const open=list.find((o     )=>o.open)?.open||null;
 let h='<div class="bi-h">'+(her(s,u)?'BRING HER IN':u.zombie?'BRING IT IN':'BRING HIM IN')+'</div><div class="bi-b">';
 if(open){
  h+='<button type="button" class="stop" data-bi-cancel="'+esc(u.id)+'" title="Call it off: the men come back, and anybody in their hands is let go">CALL OFF</button>';
 }else for(const o of list){
  h+='<button type="button" class="'+(o.ok?'':'off')+'" data-bi-kind="'+o.kind+'" data-bi-unit="'+esc(u.id)+'"'+(team?' data-bi-team="'+esc(team)+'"':'')+(o.ok?'':' aria-disabled="true"')+' title="'+esc(tip(o))+'">'+LONG[o.kind]+'</button>';
  const alt=!team&&o.ok&&(o.teams||[]).find((t     )=>t.ok&&t!==o.team&&!(t.by===o.team.by&&t.name===o.team.name));
  if(alt){const key=alt.by==='detachment'?'detachment':alt.by==='police'?'police':alt.name;
   h+='<button type="button" class="alt" data-bi-kind="'+o.kind+'" data-bi-unit="'+esc(u.id)+'" data-bi-team="'+esc(key)+'" title="'+esc(tip({...o,team:alt,distance:alt.distance??o.distance}))+'">or '+esc(alt.by==='detachment'?alt.name:alt.by==='police'?'police':alt.name)+'</button>';}
 }
 h+='</div>';
 if(open){
  const r=s.bringInReport?s.bringInReport().open.find((x     )=>x.targetId===u.id):null;
  h+='<div class="bi-m">'+esc(open.name+': '+(LONG[open.kind]||open.kind).toLowerCase()+', '+String(open.state||'').toLowerCase()+(r?', '+mins(r.seconds)+(r.of?', '+r.up+' of '+r.of+' on their feet':''):'')+(r&&r.narrative&&r.narrative[0]?'. '+r.narrative[0].line:''))+'</div>';
 }
 return h;
}
/* Draw into a container only when what it shows has changed: the panels round it redraw every few hundred ms, and a button
   replaced between the press and the release never gets its click. */
function paint(box     ,u     ){
 const h=markup(u,box._team);
 const sig=(u?u.id:'')+'|'+h;
 if(box.dataset.sig===sig)return;
 box.dataset.sig=sig;
 const msg=box.querySelector('.bi-m.say');const keep=msg&&performance.now()<(+msg.dataset.until||0)?msg.outerHTML:'';
 box.innerHTML=h?h+keep:'';
 box.style.display=h?'':'none';
}
function say(box     ,text     ,bad     ){
 if(!box)return;
 let m=box.querySelector('.bi-m.say');
 if(!m){m=document.createElement('div');m.className='bi-m say';box.append(m);}
 m.textContent=text;m.classList.toggle('err',!!bad);m.dataset.until=String(performance.now()+8000);
 box.dataset.sig='';
}
/* The press (pointerdown, as tactical-ui.js's INSPECT does) or a keyboard click. */
const press=(e     )=>{
 if(e.type==='pointerdown'&&e.button!==0||e.type==='click'&&e.detail!==0)return;
 const b=e.target&&e.target.closest&&e.target.closest('.bi-row button[data-bi-kind],.bi-row button[data-bi-cancel]');if(!b)return;
 e.preventDefault();e.stopPropagation();
 const s=window.sim,box=b.closest('.bi-row');if(!s)return;
 const idRaw=b.dataset.biUnit||b.dataset.biCancel,id=/^\d+$/.test(idRaw)?Number(idRaw):idRaw;
 const u=s.entity?s.entity(id):s.units.find((x     )=>String(x.id)===String(idRaw));
 cache.clear();
 if(b.dataset.biCancel!=null){const r=s.cancelBringIn(u);say(box,r.why,!r.ok);}
 else if(b.classList.contains('off')){const o=(options(s,u,b.dataset.biTeam||undefined)||[]).find((x     )=>x.kind===b.dataset.biKind);say(box,LONG[b.dataset.biKind]+': '+(o&&o.why||'not possible.'),true);}
 else{const r=s.orderBringIn(u,b.dataset.biKind,b.dataset.biTeam||undefined);say(box,r.why,!r.ok);}
 if(box&&box._unit)paint(box,box._unit());
};
document.addEventListener('pointerdown',press,true);document.addEventListener('click',press,true);

function make(get     ){const box     =document.createElement('div');box.className='bi-row';box.style.display='none';box._unit=get;return box;}
/* The Field Inspector (tactical-ui.js says whom it is on: CinderFieldInspector.unit). */
let fiBox     =null,uiBox     =null;
function tick(){
 const s=window.sim;if(!s)return;
 const fi=document.querySelector('#fieldInspector');
 if(fi&&!fi.classList.contains('hidden')&&window.CinderFieldInspector){
  if(!fiBox||!fi.contains(fiBox)){fiBox=make(()=>window.CinderFieldInspector&&CinderFieldInspector.unit);const sum=fi.querySelector('#inspectionSummary');if(sum)sum.after(fiBox);else fi.append(fiBox);}
  const u=CinderFieldInspector.unit;
  paint(fiBox,u&&u.vitals&&!u.vehicle||u&&u.zombie?u:null);
 }
 /* The PERSON / EQUIPMENT card (unit-info.js): the man chosen in its list. */
 const ui=document.querySelector('#unitInfoPanel');
 if(ui&&!ui.classList.contains('hidden')){
  const pickUnit=()=>{const v=(document.querySelector('#inspectUnit')       )?.value;if(v==null||v==='')return null;return s.entity?s.entity(/^\d+$/.test(v)?Number(v):v):null;};
  if(!uiBox||!ui.contains(uiBox)){uiBox=make(pickUnit);const anchor=ui.querySelector('#unitInfoInspect');if(anchor)anchor.after(uiBox);else ui.append(uiBox);}
  const u=pickUnit();
  paint(uiBox,u&&(u.vitals&&!u.vehicle||u.zombie)?u:null);
 }
 /* Rows handed out (the record card, the Director's panel) keep themselves current while they are on the page. */
 for(const box of handed)if(box.isConnected)paint(box,box._unit());
 for(const box of [...handed]       )if(!box.isConnected&&performance.now()-box._born>3000)handed.delete(box);
}
const handed     =new Set();
setInterval(tick,500);

window.CinderBringInUI={
 /* A row for this man, as an element that keeps itself current. */
 row(u     ,cls     ,team     ){const box     =make(()=>u);if(cls)box.classList.add(cls);box._team=team||undefined;box._born=performance.now();handed.add(box);paint(box,u);return box;},
 /* ...and as markup, for a card drawn as a string (its buttons work by delegation; it does not update itself). */
 html(u     ){const h=markup(u);return h?'<div class="bi-row">'+h+'</div>':'';},
 refresh(){cache.clear();for(const b of [fiBox,uiBox,...handed])if(b)b.dataset.sig='';tick();}
};
})();
