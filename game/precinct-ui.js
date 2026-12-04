/* GENERATED from src/precinct-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living 1 (First Night), area C — the watch commander's panel (browser only; LIVING-PLAN §8.3 C, §2.10).

   What the watch commander has: the board (answered calls only, in the callers' words, minutes late, and as often as
   not twice), his units and where they are, what has been said on the radio, and what his officers have come to believe
   (the lesson overlay: each officer ringed by his belief that only the head stops them, blue for "body shots stop
   people", red for "only the head"; it spreads from the first officer who saw it, by the radio). And on the ground the
   staging area, the perimeter points and the scenes. All of it reads the state; none of it changes it (the determinism
   contract, LIVING-PLAN §2.7). */
(function(){
'use strict';
if(typeof window==='undefined'||!window.CinderSim)return;
const S=CinderSim.Simulation;
const on=()=>window.sim&&sim.outbreak&&sim.outbreak._fn&&S.firstNightModel&&S.firstNightModel.on;
const esc=(t     )=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])       );
const clock=(t     )=>{const s=((Math.floor(t)%86400)+86400)%86400;return String(Math.floor(s/3600)).padStart(2,'0')+':'+String(Math.floor(s/60)%60).padStart(2,'0');};
/* Belief to colour: blue (people stop when shot) through to red (only the head). */
const beliefColour=(th     )=>{const k=Math.max(0,Math.min(1,(th-.2)/.6));const r=Math.round(70+k*170),g=Math.round(130-k*70),b=Math.round(200-k*150);return'rgb('+r+','+g+','+b+')';};

let panel     =null,open=true;
function ensurePanel(){
 if(panel)return panel;
 panel=document.createElement('div');panel.id='precinctPanel';
 panel.innerHTML='<div class="pp-head"><b>DISPATCH</b><button type="button" aria-label="Fold the dispatch panel">–</button></div><div class="pp-body"></div>';
 panel.addEventListener('click',(e     )=>{
  const b=e.target .closest&&e.target .closest('.pp-send');if(!b||!window.sim||!sim.town||!sim.town.police)return;
  const ids=sim.town.police.units.filter((u     )=>!u.onMap&&!u.out&&u.agency==='town'&&u.state==='PATROL').map((u     )=>u.id);
  if(ids.length)sim.dispatchAssign(b.dataset.call,ids);render();
 });
 panel.querySelector('button') .onclick=()=>{open=!open;panel.classList.toggle('folded',!open);panel.querySelector('button').textContent=open?'–':'+';};
 document.body.append(panel);
 const st=document.createElement('style');
 st.textContent='#precinctPanel{position:absolute;right:12px;top:96px;width:330px;max-height:62vh;overflow:auto;z-index:25;background:#f7f8faee;border:1px solid #c9d0da;border-radius:6px;font:11px/1.35 var(--ui-font,Arial,sans-serif);color:#24303c;box-shadow:0 2px 10px #0002}'+
  '#precinctPanel .pp-head{display:flex;justify-content:space-between;align-items:center;padding:6px 9px;background:#26324a;color:#fff;border-radius:6px 6px 0 0;position:sticky;top:0}'+
  '#precinctPanel .pp-head button{background:none;border:0;color:#fff;font-size:14px;cursor:pointer}'+
  '#precinctPanel.folded .pp-body{display:none}#precinctPanel .pp-body{padding:6px 9px}'+
  '#precinctPanel h4{margin:8px 0 3px;font:600 10px/1 var(--ui-mono,monospace);letter-spacing:.06em;color:#4d5d70}'+
  '#precinctPanel .call{padding:3px 0;border-bottom:1px solid #e3e7ec}#precinctPanel .p0,#precinctPanel .p1{color:#9b2c22}'+
  '#precinctPanel .bar{height:6px;background:#e3e7ec;border-radius:3px;overflow:hidden;margin:2px 0 4px}#precinctPanel .bar i{display:block;height:100%}'+
  '#precinctPanel .pp-send{margin-top:2px;padding:1px 6px;font:600 9px/1.4 var(--ui-mono,monospace);border:1px solid #26324a;border-radius:3px;background:#fff;color:#26324a;cursor:pointer}'+
  '#precinctPanel .unit{display:flex;justify-content:space-between;gap:6px}#precinctPanel .radio{color:#3f4f61;font-style:italic}'+
  '@media (max-width:700px){#precinctPanel{left:8px;right:8px;width:auto;top:auto;bottom:8px;max-height:40vh}}';
 document.head.append(st);
 return panel;
}
function render(){
 if(!on()){if(panel)panel.style.display='none';return;}
 const p=ensurePanel();p.style.display='block';
 if(!open)return;
 const D=sim.dispatch||{board:[],log:[]},T=sim.town,F=sim.outbreak._fn,rep=sim.firstNightReport();
 const now=T?T.clock.at0+sim.time:0;
 let h='<div>'+clock(now)+' · '+(T?T.population.toLocaleString()+' people in town':'')+'</div>';
 /* The board. */
 h+='<h4>THE BOARD · ANSWERED CALLS</h4>';
 const board=D.board.slice().reverse().slice(0,10);
 if(!board.length)h+='<div class="call">Nothing on the board.</div>';
 for(const b of board){
  const units=(b.units||[]).map((id     )=>T&&T.police&&T.police.units[id]?T.police.units[id].callsign:'').filter(Boolean).join(', ');
  /* The watch commander may send every free unit to a call (an order, like any other: P.dispatchAssign). */
  const free=T&&T.police?T.police.units.filter((u     )=>!u.onMap&&!u.out&&u.agency==='town'&&u.state==='PATROL').length:0;
  h+='<div class="call p'+b.priority+'"><b>P'+b.priority+'</b> '+esc(b.words||b.kind||'a call')+(b.dup?' <i>(×'+(b.dup+1)+')</i>':'')+
   '<br><small>'+esc(b.state)+(units?' · '+esc(units):'')+(b.inWindow?'':' · elsewhere in town')+'</small>'+
   (free&&b.state!=='CLEARED'?' <button type="button" class="pp-send" data-call="'+esc(b.id)+'">SEND '+free+' FREE</button>':'')+'</div>';
 }
 /* The units. */
 if(T&&T.police){
  h+='<h4>UNITS</h4>';
  for(const u of T.police.units){
   const eta=u.state==='ASSIGNED'&&u.eta!=null?Math.max(0,Math.round(u.eta-now)):null;
   /* (6.3.1) INSPECT: the first of its crew on the map (in his car when he is riding: the car), or why not. */
   const c=u.onMap&&(u.crew||[]).find((c     )=>c.uid!=null&&sim.units[c.uid]&&!sim.units[c.uid].dead);
   const ib=!window.CinderCardInspect?'':c?CinderCardInspect.html({unitId:c.uid}):u.onMap?CinderCardInspect.none('Its car is here; its officers are not standing.','not standing'):CinderCardInspect.none(u.out?'Gone from the district.':'On the road in town, not on the map: '+u.state.toLowerCase()+'.','not on the map');
   h+='<div class="unit"><span>'+esc(u.callsign)+(u.agency==='county'?' (county)':'')+'</span><span>'+esc(u.onMap?'on scene':u.state.toLowerCase())+(eta!=null?' · '+Math.floor(eta/60)+':'+String(eta%60).padStart(2,'0'):'')+' '+ib+'</span></div>';
  }
 }
 /* What they believe. */
 const offs=sim.units.filter((u     )=>u.police&&u.alive&&!u.zombie);
 if(offs.length){
  h+='<h4>BODY SHOTS STOP THEM / ONLY THE HEAD</h4>';
  for(const u of offs){const th=sim.lessonPeek(u,'head');
   h+='<div class="unit"><span>'+esc(u.police.callsign)+' '+esc((u.person||{}).name||'')+'</span><span>'+Math.round(th*100)+'% '+(window.CinderCardInspect?CinderCardInspect.html(u):'')+'</span></div><div class="bar"><i style="width:'+Math.round(th*100)+'%;background:'+beliefColour(th)+'"></i></div>';}
 }
 /* The radio. */
 if(D.log&&D.log.length){
  h+='<h4>RADIO</h4>';
  for(const l of D.log.slice(-6).reverse())h+='<div class="radio">'+esc(l.from)+': '+esc(l.text)+'</div>';
 }
 if(rep){
  h+='<h4>THE NIGHT</h4><div>Officers '+rep.fit+' fit of '+rep.officers+(rep.officersExposed?' · '+rep.officersExposed+' bitten':'')+
   ' · people saved '+rep.saved+', dead '+rep.dead+' · infected about '+rep.infected+', put down '+rep.putDown+'</div>';
  if(rep.phones)h+='<div>911: '+rep.phones.answered+' answered, '+rep.phones.blocked911+' could not get through, '+rep.phones.abandoned+' hung up, '+rep.phones.queue+' waiting</div>';
  if(sim.result)h+='<div><b>'+esc(sim.endReason)+'</b></div>';
 }
 /* Drawn again only when something on it has changed (6.3.1: a button is not replaced under the pointer for nothing). */
 const body=p.querySelector('.pp-body');if(body._h!==h){body.innerHTML=h;body._h=h;}
}
setInterval(render,500);

/* First Night 6.2: the night's end under its own name. The skirmish's banner (district.js sync) titles every skirmish
   "Blue (or Red) holds the district", which over a police night read "Red holds the district." for a district the shift
   had given up. The night's own ending (mission-firstnight.js: RELIEVED, EVACUATED, DISTRICT LOST) is the title. */
function hookTitle(){
 if(typeof sync!=='function')return;
 const baseSync=sync;
 sync=function(         ){
  const r=baseSync.apply(this,arguments);
  if(on()&&sim.result){
   const t=document.querySelector('#resultTitle');
   const title={'RELIEVED':'The shift is relieved.','EVACUATED':'The district is evacuated.','DISTRICT LOST':'The district is lost.'}[String(sim.endReason||'').split(':')[0]];
   if(t&&title)t.textContent=title;
  }
  return r;
 };
}

/* On the ground (the tactical view): staging, the perimeter points, the scenes, and each officer's belief. */
function hookGround(){
 if(typeof appendTacticalEntries!=='function'||typeof ring!=='function'||typeof label!=='function'||typeof project!=='function')return false;
 const prev=appendTacticalEntries;
 appendTacticalEntries=function(entries     ){
  prev(entries);
  if(!on())return;
  const D=sim.dispatch;if(!D)return;
  const mark=(p     ,draw     )=>entries.push({depth:project(p.x,p.y).y,draw});
  if(D.staging)mark(D.staging,()=>{ring(D.staging.x,D.staging.y,D.staging.r,'#7fa6d9','#7fa6d910');label(D.staging.x,D.staging.y-D.staging.r-1,'STAGING','#7fa6d9',8);});
  for(const q of D.perimeter||[])mark(q,()=>{ring(q.x,q.y,2.2,'#7fa6d9');label(q.x,q.y-3,'PERIMETER','#7fa6d9',7);});
  for(const sc of D.scenes||[])mark(sc.place,()=>{ring(sc.place.x,sc.place.y,5,'#e3d59a');label(sc.place.x,sc.place.y-6,'CALL: '+String(sc.words||'').slice(0,40).toUpperCase(),'#e3d59a',7);});
  for(const u of sim.units){
   if(!u.police||!u.alive||u.zombie)continue;
   const th=sim.lessonPeek(u,'head');
   mark(u,()=>ring(u.x,u.y,1.4,beliefColour(th)));
  }
 };
 return true;
}
if(document.readyState==='complete'){hookGround();hookTitle();}else addEventListener('load',()=>{hookGround();hookTitle();});
})();
