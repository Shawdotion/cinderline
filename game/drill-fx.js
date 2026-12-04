/* GENERATED from src/drill-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Drawing a drill (drills.js), and saying how it went. Read-only: nothing in this file changes any state.

   A figure target is a board, not a man, and must not look like one. On the range it is an olive
   figure standing behind its mantlet: up, it stands; down, it lies back flat behind the bank, which is
   what a firer sees happen when his round strikes and the target drops. In the shoot house the boards
   are painted — a man with a rifle across him, or somebody with empty hands raised — because telling
   the one from the other is what the house is there to test. Every board carries the holes the rounds
   actually made in it, where they made them: nothing on it is drawn that did not happen.

   The lanes are numbered at the firing point with the man on each; the target lines are marked in
   metres and the one that is up picked out. The strip across the top of the field says how the practice
   stands — which exposure, how long the figures have left, each lane's score so far; in the house, the
   clock, the armed figures down and the rooms entered. At ENDEX a card says what each man did, in the
   conducting officer's words, with the way to watch it again and the way back to his file. */
(function(){
'use strict';
if(typeof document==='undefined'||typeof soldier!=='function')return;
const Sim=window.CinderSim&&CinderSim.Simulation;
if(!Sim||!Sim.drillModel)return;
const R=Sim.drillModel.range;
const baseSoldier=soldier,baseEntries=typeof appendTacticalEntries==='function'?appendTacticalEntries:null;
const drilling=()=>typeof sim!=='undefined'&&sim&&sim.drill&&sim.scenario==='drill';
const esc=(s     )=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])       );
const surname=(name     )=>String(name||'').trim().split(/\s+/).pop();
const mmss=(t     )=>{t=Math.max(0,Math.round(t||0));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');};
const POSTURE     ={prone:'prone',crouch:'kneeling',stand:'standing'};

/* ---- the boards ---------------------------------------------------------------------------------- */

const PAINT     ={figure:'#5c6747',threat:'#6a5847',noshoot:'#b8c6ce',weapon:'#262a27',hands:'#c9aa8e',
 hole:'#141715',wrong:'#b25140'};

/* A board's pieces in its own frame: across its centre line, the height of the foot of the piece, its
   width and its height, its paint, and how far it stands proud of the board. A standing figure is the
   height of a standing man, because what the rounds strike is the man the board stands for. */
function pieces(kind     ,crouch     ){
 const k=crouch?.66:1,face=PAINT[kind]||PAINT.figure;
 const out=[[-.1,.04*k,.15,.82*k,face,0],[.1,.04*k,.15,.82*k,face,0],[0,.84*k,.46,.62*k,face,0],[0,1.49*k,.22,.26*k,face,0]];
 if(kind==='threat')out.push([0,1.08*k,.72,.07,PAINT.weapon,.035]);
 if(kind==='noshoot')out.push([-.3,1.28*k,.09,.42*k,face,0],[.3,1.28*k,.09,.42*k,face,0],
  [-.3,1.7*k,.1,.09,PAINT.hands,.01],[.3,1.7*k,.1,.09,PAINT.hands,.01]);
 return out;
}
/* A point of the board in the world: `along` towards the way it faces, `across` its centre line. */
function at(t     ,along     ,across     ){
 const a=t.angle||0;
 return{x:t.x+Math.cos(a)*along-Math.sin(a)*across,y:t.y+Math.sin(a)*along+Math.cos(a)*across};
}
function glApi(){const G=window.CinderGL;return G&&G.active&&G.api?G.api:null;}
/* One piece: a lit box in the WebGL world, or the 2D renderer's box, which is square to the map and so
   takes whichever way round is nearer. */
function put(api     ,x     ,y     ,z     ,along     ,across     ,h     ,a     ,colour     ){
 if(api){api.boxI(x,y,z,along,across,h,api.quatYaw(a),api.col(colour));return;}
 const square=Math.abs(Math.cos(a))>=Math.abs(Math.sin(a));
 box({x,y,z,w:square?along:across,d:square?across:along,h},colour);
}
function drawBoard(t     ){
 const T=t.drillTarget,api=glApi(),a=t.angle||0;
 const ground=sim.heightAt?.(t.x,t.y)||0;
 const kind=T.kind==='threat'||T.kind==='noshoot'?T.kind:'figure';
 const crouch=(T.posture||t.posture)==='crouch';
 const up=!!T.up,wrong=!up&&T.why==='noshoot';
 for(const [across,foot,w,h,paint,proud] of pieces(kind,crouch)){
  const colour=wrong&&paint!==PAINT.weapon&&paint!==PAINT.hands?PAINT.wrong:paint;
  if(up){const p=at(t,proud,across);put(api,p.x,p.y,ground+foot,.035,w,h,a,colour);}
  /* Down: fallen back about its foot, flat on the ground behind where it stood. */
  else{const p=at(t,-(foot+h/2),across);put(api,p.x,p.y,ground+.02+proud,h,w,.03,a,colour);}
 }
 /* The holes, for this showing of it: a range board goes up again and again, and is patched between. */
 const since=sim.drill.kind==='range'?(sim.drill.practice==='grouping'?(sim.drill.upAt??0):(T.upAt??0)):0;
 for(const hit of T.hits||[]){
  if(hit.at<since-.01)continue;
  const across=((hit.x??t.x)-t.x)*-Math.sin(a)+(hit.y-t.y)*Math.cos(a);
  const height=(hit.z??ground+1.2)-ground;
  if(Math.abs(across)>.65||height<0||height>2.1)continue;
  if(up){const p=at(t,.045,across);put(api,p.x,p.y,ground+height-.03,.012,.06,.06,a,PAINT.hole);}
  else{const p=at(t,-height,across);put(api,p.x,p.y,ground+.055,.06,.06,.006,a,PAINT.hole);}
 }
 if(wrong&&typeof label==='function')label(t.x,t.y-1.2,'NO-SHOOT','#b25140',7);
}

/* The figures are drawn here, as boards: never as men, alive or down. */
soldier=function(u     ){
 if(u&&u.drillTarget&&drilling())return;
 return baseSoldier(u);
};

const INK={lane:'#2c4a3e',man:'#3f5a4e',line:'#5d6b5f',live:'#9a5d17'};
appendTacticalEntries=function(entries     ){
 if(baseEntries)baseEntries(entries);
 if(!drilling())return;
 const d=sim.drill;
 for(const id of d.targets){
  const t=sim.units[id];
  if(!t||!t.drillTarget||(typeof onScreen==='function'&&!onScreen(t)))continue;
  entries.push({depth:project(t.x,t.y).y,draw:()=>drawBoard(t)});
 }
 if(d.kind!=='range')return;
 /* The firing point: each lane's number, the man on it and how he stands. */
 const men=Object.values(d.men);
 for(const lane of d.lanes){
  const m     =men.find((x     )=>x.lane===lane.i);
  const x=R.firingLine-3.4,y=lane.y;
  entries.push({depth:project(x,y).y,draw:()=>{
   label(x,y-.4,'LANE '+(lane.i+1),INK.lane,8);
   if(m)label(x,y+1.3,surname(m.name)+' · '+laneScore(d,m),INK.man,7);
  }});
 }
 /* The target lines, in metres, the one that is up picked out. */
 const top=R.firstLane-4.6;
 const live=d.practice==='grouping'?R.practices.grouping.range:d.phase==='UP'?d.range:null;
 for(const range of R.targetAt){
  const x=R.firingLine+range,on=range===live;
  entries.push({depth:project(x,top).y,draw:()=>label(x,top,range+' m',on?INK.live:INK.line,on?9:7)});
 }
};
function laneScore(d     ,m     ){
 if(d.practice==='grouping'){const g=R.practices.grouping;return 'group '+Math.min(g.groups,(d.group||0)+(d.phase==='GROUP'?1:0))+' · '+Math.min(g.per,m.inGroup||0)+'/'+g.per;}
 return m.hits+'/'+m.exposures;
}

/* ---- the objective and the strip -------------------------------------------------------------------- */

const objectiveText=window.CinderObjectiveText;
window.CinderObjectiveText=()=>{
 if(!drilling())return objectiveText?objectiveText():null;
 const d=sim.drill,n=Object.keys(d.men).length;
 if(d.kind==='house')return{title:'The shoot house',detail:(n>1?'A pair':'One man')+' · armed and unarmed figures · against the clock'};
 if(d.kind==='lane')return{title:'The battle lane',detail:'One man · six stands against the clock · thunderflashes, blank fire and a dummy round'};
 const pr=R.practices[d.practice]||{};
 return{title:pr.label||d.label,detail:'Depot range · '+n+' lane'+(n===1?'':'s')+(d.night?' · at night':'')+' · '+
  (d.practice==='grouping'?'four groups of five at 100 m':'figures at 100 to 300 m')};
};
function strip(){
 const d=sim.drill,men=Object.values(d.men);
 const bar=(f     )=>'<div class="bar"><i style="width:'+Math.round(Math.max(0,Math.min(1,f))*100)+'%"></i></div>';
 const endex=sim.result?'<br>ENDEX · '+esc(sim.endReason||''):'';
 if(d.kind==='house'){
  const all=d.targets.map((id     )=>sim.units[id]).filter(Boolean);
  const armed=all.filter((t     )=>t.drillTarget.kind==='threat'),down=armed.filter((t     )=>!t.drillTarget.up).length;
  const rooms=Object.values     (d.rooms),entered=rooms.filter(r=>r.entered!=null).length;
  return '<b>SHOOT HOUSE · '+(men.length>1?'A PAIR':'ONE MAN')+' · '+mmss(d.duration??sim.time)+'</b>'+
   'Armed figures down '+down+' of '+armed.length+' · rooms entered '+entered+' of '+rooms.length+
   (d.noshootHit?' · <span style="color:#e0937f">'+d.noshootHit+' unarmed hit</span>':'')+endex+bar(armed.length?down/armed.length:0);
 }
 /* The lane: the stand he is on, what he was told and how long he has been at it; the stands behind him, scored. */
 if(d.kind==='lane'){
  const L=d.lane,ST=Sim.laneStands||{},keys=Object.keys(ST),cur=L&&L.stand&&ST[L.stand];
  const done=keys.filter(k=>L&&L.stands[k]&&L.stands[k].end!=null);
  const now=cur?esc(cur.say)+' · '+mmss(sim.time-L.stands[L.stand].start):'';
  const scored=done.map(k=>esc(ST[k].label)+' '+Math.round((L.stands[k].score||0)*100)+'%').join(' · ');
  return '<b>BATTLE LANE · '+mmss(d.duration??sim.time)+(cur?' · STAND '+(keys.indexOf(L.stand)+1)+' OF '+keys.length+': '+esc(cur.label.toUpperCase()):'')+'</b>'+
   now+(now&&scored?'<br>':'')+scored+endex+bar(done.length/Math.max(1,keys.length));
 }
 const pr=R.practices[d.practice];if(!pr)return'';
 const lanes=men.map((m     )=>(m.lane+1)+' '+esc(surname(m.name))+' '+laneScore(d,m).replace(/^group \d+ · /,'')).join(' · ');
 const left=(v     )=>Math.max(0,Math.ceil(v));
 if(d.practice==='grouping'){
  const line=d.done?'Four groups fired':d.phase==='READY'?'Stand by':
   d.phase==='REST'?'Group '+d.group+' fired · patching the targets · next in '+left(d.nextAt-sim.time)+' s':
   'Group '+(d.group+1)+' of '+pr.groups+' · in your own time';
  return '<b>RANGE · '+esc(pr.label.toUpperCase())+'</b>'+line+'<br>'+lanes+endex+bar((d.group+(d.phase==='GROUP'?.5:0))/pr.groups);
 }
 const total=pr.exposures.length,ex=pr.exposures[d.seq];
 const line=d.done?'All '+total+' exposures fired':
  d.phase==='UP'?'Figures up at '+d.range+' m, '+POSTURE[ex?ex[1]:'prone']+' · '+left(d.upFor-(sim.time-d.upAt))+' s':
  ex?'Next: '+ex[0]+' m, '+POSTURE[ex[1]]+' · in '+left(d.nextAt-sim.time)+' s':'Last exposure fired';
 return '<b>RANGE · '+esc(pr.label.toUpperCase())+(d.night?' · NIGHT':'')+' · EXPOSURE '+Math.min(total,d.seq+(d.phase==='UP'?1:0))+' OF '+total+'</b>'+
  line+'<br>'+lanes+endex+bar(d.seq/total);
}

/* ---- ENDEX ------------------------------------------------------------------------------------------ */

const css=document.createElement('style');
css.textContent=`
#drillCard{display:none}
#result.drill-endex>.brief:not(#drillCard){display:none!important}
#result.drill-endex #drillCard{display:block}
body.ui-shell #result #drillCard.brief{width:min(780px,94vw)!important;max-height:86vh;overflow:auto}
#drillCard .dc-eyebrow{font:600 9px/1.3 var(--ui-mono,monospace);letter-spacing:.14em;color:var(--ui-ink-3,#71858d)}
#drillCard h2{margin:4px 0 2px}
#drillCard .dc-why{margin:0 0 10px}
#drillCard table{width:100%;border-collapse:collapse;font:11px/1.45 var(--ui-font,system-ui);color:var(--ui-ink,#2f3f45)}
#drillCard th{text-align:left;font:600 9px/1.3 var(--ui-mono,monospace);letter-spacing:.1em;color:var(--ui-ink-3,#71858d);padding:4px 6px;border-bottom:1px solid var(--ui-line,#c3cfc8)}
#drillCard td{padding:5px 6px;border-bottom:1px solid var(--ui-line-soft,#e1e7e2);vertical-align:top}
#drillCard td.dc-score{font:600 11px/1.45 var(--ui-mono,monospace);white-space:nowrap}
#drillCard .dc-papers{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0 4px}
#drillCard .dc-paper{display:flex;flex-direction:column;align-items:center;gap:2px;font:10px/1.3 var(--ui-font,system-ui);color:var(--ui-ink-2,#4d626b)}
#drillCard .dc-paper canvas{border:1px solid var(--ui-line,#c3cfc8);border-radius:3px;background:#f4f1e6}
#drillCard .dc-note{margin:8px 0 0;font-size:10.5px!important;color:var(--ui-ink-3,#71858d)!important}
#drillCard .dc-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
#drillCard .dc-actions button{padding:8px 12px;border-radius:4px;border:1px solid var(--ui-line,#c3cfc8);background:var(--ui-bg,#f3f6f4);font:600 10px/1 var(--ui-font,system-ui);letter-spacing:.07em;cursor:pointer;color:var(--ui-ink,#2f3f45)}
#drillCard .dc-actions button.go{background:var(--ui-blue,#3c7fa0);border-color:var(--ui-blue,#3c7fa0);color:#fff}
`;
document.head.append(css);

const result=document.querySelector('#result');
const card=document.createElement('div');
card.id='drillCard';card.className='brief panel';
card.setAttribute('role','region');card.setAttribute('aria-label','Drill results');
if(result)result.append(card);
let cardFor     =null;

function el(tag     ,cls      ,text      ){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
/* The paper, as the firer sees it: his left on the left, a centimetre to a pixel, the rings every ten. */
function paper(m     ){
 const c=el('canvas');c.width=c.height=120;
 const g=c.getContext('2d');
 g.fillStyle='#f4f1e6';g.fillRect(0,0,120,120);
 g.strokeStyle='#d6d0bd';g.lineWidth=1;
 for(let r=10;r<=50;r+=10){g.beginPath();g.arc(60,60,r,0,7);g.stroke();}
 g.strokeStyle='#b9b19a';g.beginPath();g.moveTo(54,60);g.lineTo(66,60);g.moveTo(60,54);g.lineTo(60,66);g.stroke();
 const COL=['#2d5d7b','#8a4b2f','#4f6b33','#6b3f73'];
 for(const p of m.paper||[]){
  const x=60-p.dy,y=60-p.dz;
  if(x<-2||x>122||y<-2||y>122)continue;
  g.fillStyle=COL[p.group%COL.length];g.beginPath();g.arc(x,y,2.1,0,7);g.fill();
 }
 return c;
}
/* The drill book draws the same paper (personnel-ui.js). */
window.CinderDrillPaper=paper;
function renderCard(){
 const d=sim.drill,out=sim.drillOutcome?sim.drillOutcome():null;
 card.replaceChildren();
 if(!out)return;
 const C=window.CinderCampaign;
 const line=(m     )=>C&&C.drillLine?C.drillLine(out,m):(m.hits!=null?m.hits+' hits':m.shots+' rounds');
 const score=(m     )=>C&&C.drillScore?C.drillScore(out,m):null;
 card.append(el('div','dc-eyebrow','ENDEX · '+(d.kind==='house'?'THE SHOOT HOUSE':d.kind==='lane'?'THE BATTLE LANE':'THE DEPOT RANGE')+(d.night?' · NIGHT':'')));
 card.append(el('h2',null,out.label||d.label));
 let why=(out.reason||sim.endReason||'')+' '+mmss(out.duration)+'.';
 if(d.kind==='house')why=(out.cleared?'Cleared':'Not cleared')+' in '+mmss(out.duration)+'. '+out.threats+' armed and '+out.noshoots+' unarmed figures in '+
  (out.rooms||[]).length+' rooms; '+(out.rooms||[]).filter((r     )=>r.entered!=null).length+' entered. '+(out.reason||'');
 if(d.kind==='lane')why=(out.men[0]?out.men[0].name+': ':'')+(out.pass?'passed':'failed')+', '+Math.round((out.overall||0)*100)+'% overall, in '+mmss(out.duration)+'. '+
  (out.reason||'')+(out.flashes?' '+out.flashes+' thunderflash'+(out.flashes===1?'':'es')+'.':'');
 card.append(el('p','dc-why',why));
 const t=el('table'),head=el('tr'),lane=d.kind==='lane';
 for(const h of lane?['STAND','WHAT HE DID','SCORE']:[d.kind==='range'?'LANE':'',"MAN",'WHAT HE DID','SCORE'])head.append(el('th',null,h));
 const thead=el('thead');thead.append(head);t.append(thead);
 const body=el('tbody');
 /* The lane is one man: his stands one under another, in the conducting officer's words (personnel.js). */
 if(lane){
  const ST=Sim.laneStands||{},per=C&&C.laneStandLines?C.laneStandLines(out):{};
  for(const k of Object.keys(ST)){
   const st=(out.stands||[]).find((s     )=>s.key===k),said=per[k],tr=el('tr');
   tr.append(el('td',null,ST[k].label),el('td',null,said?said.charAt(0).toUpperCase()+said.slice(1):st?'Not finished':'Not reached'),
    el('td','dc-score',st&&st.end!=null?Math.round((st.score||0)*100)+'%':'—'));
   body.append(tr);
  }
 }
 else for(const m of out.men){
  const tr=el('tr');
  tr.append(el('td',null,d.kind==='range'?String(m.lane+1):''),el('td',null,m.name),el('td',null,line(m)));
  const s=score(m);tr.append(el('td','dc-score',s==null?'—':Math.round(s*100)+'%'));
  body.append(tr);
 }
 t.append(body);card.append(t);
 if(d.practice==='grouping'){
  const box=el('div','dc-papers');
  for(const m of out.men){
   const w=el('div','dc-paper');
   w.append(paper(m),el('b',null,surname(m.name)),el('span',null,m.best!=null?'best '+m.best+' cm · mean '+m.mean+' cm':'no group'));
   box.append(w);
  }
  card.append(box);
 }
 /* The drill book's record of it: the same drill, the same men, the same day, so the same figures —
    unless somebody took a hand in it while it was being watched. */
 const camp=window.CinderCampaignUI&&CinderCampaignUI.campaign&&CinderCampaignUI.campaign();
 const rec=camp&&C&&C.drillById&&d.id?C.drillById(camp,d.id):null;
 if(rec){
  const same=rec.men.every((r     )=>{const m=out.men.find((x     )=>x.id===r.key);return m&&line(m)===r.line;});
  card.append(el('p','dc-note',same?'As it stands in the drill book: '+rec.label+', '+(rec.week?'depot week '+rec.week:'before the first depot week')+'.':
   'The drill book has it as it was first run; this showing went differently — somebody took a hand in it.'));
 }
 const acts=el('div','dc-actions');
 const again=el('button','go','WATCH AGAIN');again.title='The same drill, the same men, the same day';
 again.onclick=()=>{
  if(typeof loopRounds!=='undefined')loopRounds=false;
  launchOperation(sim.operationSeed,true,{...Sim.settings});
 };
 acts.append(again);
 if(window.CinderPersonnelUI){
  const back=el('button',null,'BACK TO PERSONNEL');back.title='The drill book, and each man’s file';
  back.onclick=()=>CinderPersonnelUI.open({drill:d.id,keys:out.men.map((m     )=>m.id)});
  acts.append(back);
 }
 if(window.CinderPlayHub){const other=el('button',null,'SOMETHING ELSE…');other.onclick=()=>CinderPlayHub.open();acts.append(other);}
 card.append(acts);
}
function syncEnd(){
 if(!result)return;
 const on=!!(drilling()&&sim.result&&!result.classList.contains('hidden'));
 result.classList.toggle('drill-endex',on);
 if(on&&cardFor!==sim){cardFor=sim;renderCard();}
}
/* Everything that shows the result screen writes its own title on it; a drill's ENDEX is not a battle's
   and is shown the moment the screen is, before anybody has seen "Red holds the district". */
if(result)new MutationObserver(syncEnd).observe(result,{attributes:true,attributeFilter:['class']});

setInterval(()=>{
 syncEnd();
 if(!drilling())return;
 const hud     =document.querySelector('#scenarioHud'),body=hud&&hud.querySelector('.hud-body');
 if(!body)return;
 hud.style.display='block';
 body.innerHTML=strip();
},250);
})();
