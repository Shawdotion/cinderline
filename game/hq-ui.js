/* GENERATED from src/hq-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Command Post panel, and what the side knows drawn on the ground.

   Three questions, in the order a commander asks them:

     IS MY COMMAND POST WORKING?   What is up, what is being set up, what has been destroyed, and
                                   what each of those is doing for the company right now — whether
                                   the net is relayed, whether the commander is planning at his
                                   table or away from it, whether we can take fixes.
     WHAT DOES IT COST ME?          Radio discipline and the mast, with what they buy and what they
                                   give away, and a plain count of what we have put on the air in
                                   the last two minutes: every station transmission is a bearing for
                                   their direction finders.
     WHERE IS THEIRS?               What we believe, from what: a sighting, a generator heard, a fix
                                   with its error, or bearings that have not crossed yet — drawn on
                                   the map as lines and an error circle, never as the truth.

   Read-only except for the three decisions the panel exists to make. Presentation otherwise. */
(function(){
'use strict';
if(typeof document==='undefined')return;

const button=document.createElement('button');
button.id='cpButton';button.textContent='COMMAND POST';
button.title='Your headquarters: radio discipline, the mast, moving it, and what we know of theirs';
button.hidden=true;
document.querySelector('.top-right')?.append(button);

const panel=document.createElement('aside');
panel.id='cpPanel';panel.className='hidden tactical-panel';
panel.innerHTML=`<b>COMMAND POST</b>
<div id="cpState"></div>
<div id="cpFittings"></div>
<div id="cpEffects"></div>
<div class="cp-head">RADIO DISCIPLINE</div>
<div class="cp-row" id="cpEmcon"><button data-emcon="free">FREE</button><button data-emcon="restricted">RESTRICTED</button><button data-emcon="silent">SILENT</button></div>
<div class="cp-row"><button id="cpMast" type="button">MAST</button></div>
<p id="cpEmconNote"></p>
<p id="cpSent"></p>
<div class="cp-head">MOVE IT</div>
<div class="cp-row"><button id="cpPick" type="button">CHOOSE A NEW SITE</button><button id="cpBest" type="button">BEST SITE</button></div>
<div class="cp-head">THEIRS</div>
<p id="cpTheirs"></p>
<p id="cpMessage"></p>
<small>Overrun theirs, or kill their commander and operations officer. A command post is found by
what it puts on the air, by a mast on the skyline, by a generator heard, and by the men going in and
out of it.</small>`;
document.body.append(panel);

const css=document.createElement('style');
css.textContent=`
#cpPanel{right:14px;top:160px;width:330px}
#cpPanel .cp-head{margin:9px 0 3px;font:600 9px/1 ui-monospace,monospace;letter-spacing:.14em;color:#6f858c}
#cpPanel .cp-row{display:flex;gap:5px;flex-wrap:wrap}
#cpPanel .cp-row button{flex:1;margin:2px 0}
#cpPanel .cp-row button.on{background:#d9e6de;border-color:#5c7d52;color:#2f4a36}
#cpPanel #cpPick.armed{background:#e6cfc0;border-color:#b58f76}
#cpPanel p{margin:4px 0;font:10.5px/1.45 ui-sans-serif,system-ui;color:#4d626b}
#cpState{font:600 11px/1.4 ui-sans-serif,system-ui;color:#2f3f45;margin:3px 0 5px}
#cpFittings>div{display:grid;grid-template-columns:118px 1fr 58px;gap:6px;align-items:center;font:10px/1.6 ui-monospace,monospace;color:#425a62}
#cpFittings i{display:block;height:5px;border-radius:2px;background:#8882;overflow:hidden}
#cpFittings i b{display:block;height:100%;background:#5c7d52}
#cpFittings .gone{color:#a85f45;text-decoration:line-through}
#cpEffects span{display:block;font:10px/1.5 ui-sans-serif,system-ui;color:#4d626b}
#cpEffects span.bad{color:#a85f45}
#cpTheirs{font-weight:600!important;color:#6d4a36!important}
`;
document.head.append(css);

const q=(s     )=>panel.querySelector(s);
let arming=false,lastMode     =null;
const STATE     ={ESTABLISHING:'Setting up',OPEN:'Open',PACKING:'Packing up',MOVING:'On the move',OVERRUN:'Overrun'};
const EMCON     ={
 free:'Everything goes out over the air: the company is commanded as fast as the net allows, and every station transmission is a bearing for them.',
 restricted:'Routine returns at a third of the rate, and the station on low power: harder to find, and the net reaches less far.',
 silent:'Nothing on the air. Orders go by runner and only contact reports come back, slowly. Nothing for them to take a bearing on.'
};
const ago=(t     )=>Math.max(0,Math.round(sim.time-t))+' s ago';

function refresh(){
 if(typeof sim==='undefined'||!sim)return;
 const hq=sim.mode==='hq'&&sim.hqStatus?sim.hqStatus(0):null;
 button.hidden=!hq;
 if(!hq){panel.classList.add('hidden');lastMode=sim.mode;return;}
 if(lastMode!=='hq'||sim.hqPanelFor!==sim.operationSeed){
  panel.classList.remove('hidden');sim.hqPanelFor=sim.operationSeed;
 }
 lastMode='hq';
 if(panel.classList.contains('hidden')||panel.classList.contains('ui-dismissed'))return;
 const cp=hq.cp;
 const where=cp?(cp.field?'a dug-in pit':'a building'):'nowhere';
 q('#cpState').textContent=cp?(STATE[cp.state]||cp.state)+' — in '+where+
  (cp.state==='ESTABLISHING'&&cp.field&&!cp.dug?' · digging '+Math.round(cp.digProgress*100)+'%':'')+
  (cp.state==='PACKING'?' · '+cp.packIn+' s':'')+
  (cp.jumps?' · moved '+cp.jumps+'×':'')+
  (cp.overrun>0?' · ENEMY INSIDE '+Math.ceil(cp.overrun)+' s':''):'No command post';
 const rows=q('#cpFittings');rows.replaceChildren();
 for(const f of cp?cp.fittings:[]){
  const row=document.createElement('div');
  const name=document.createElement('span');name.textContent=f.label;if(f.destroyed)name.className='gone';
  const bar=document.createElement('i');const fill=document.createElement('b');
  fill.style.width=(f.destroyed?0:f.built?100*f.hp/f.max:100*f.progress)+'%';
  if(!f.built&&!f.destroyed)fill.style.background='#c89a3c';
  bar.append(fill);
  const state=document.createElement('span');
  state.textContent=f.destroyed?'DESTROYED':f.built?(f.key==='mast'&&!hq.mast?'LOWERED':'UP'):f.progress>0?Math.round(f.progress*100)+'%':'—';
  row.append(name,bar,state);rows.append(row);
 }
 const fx=q('#cpEffects');fx.replaceChildren();
 const add=(text     ,bad     )=>{const s=document.createElement('span');s.textContent=text;if(bad)s.className='bad';fx.append(s);};
 add(hq.station?'Station on the air: relays the net; fire missions go through it.':'Station off the air: no relay, no fire missions.',!hq.station);
 add(hq.table?'Commander at the table: planning at full pace.':hq.commanderAt?'Commander in the command post, but no table.':'Commander away from the table: planning a third as often.',!hq.table);
 add(hq.df.length?'Direction finding: '+hq.df.map((k     )=>k==='ew'?'EW operator’s set':'command post computers').join(' and ')+'.':'No direction finding: the EW operator is moving or down, and the computers are not working.',!hq.df.length);
 const down=hq.officers.filter((o     )=>o&&!o.standing).map((o     )=>o.title.toLowerCase());
 if(down.length)add('Down: '+down.join(', ')+'.',true);
 for(const b of q('#cpEmcon').children)b.classList.toggle('on',b.dataset.emcon===hq.emcon);
 const mastBtn=q('#cpMast');mastBtn.textContent=hq.mast?'MAST UP — LOWER IT':'MAST DOWN — RAISE IT';mastBtn.classList.toggle('on',hq.mast);
 q('#cpEmconNote').textContent=EMCON[hq.emcon]+(hq.mast?' The mast doubles the station’s reach and can be seen on the skyline from about 180 m.':' With the mast down the station reaches a street or two through walls, and there is nothing on the skyline.');
 q('#cpSent').textContent='On the air in the last two minutes: '+hq.sent.station+' from the command post, '+hq.sent.manpack+' from the sections.';
 const t=hq.target,intel=hq.intel;
 const lines=intel.bearings.filter((b     )=>sim.time-b.time<150).length;
 q('#cpTheirs').textContent=t?(t.err<=8?'Located: '+t.how+', '+ago(t.time)+'.':'Somewhere here: '+t.how+', '+ago(t.time)+'.'):
  lines?lines+' bearing'+(lines>1?'s':'')+' on their station, not crossing yet. Move the EW operator for a cross-bearing.':'Nothing yet. Their station has to transmit, or somebody has to see it.';
}
setInterval(refresh,400);

for(const b of q('#cpEmcon').children)b.onclick=()=>{sim.hqSetEmcon?.(0,b.dataset.emcon);refresh();};
q('#cpMast').onclick=()=>{const up=sim.hq&&sim.hq.mast[0];sim.hqSetMast?.(0,!up);refresh();};
q('#cpBest').onclick=()=>{const error=sim.hqJump?.(0,null);q('#cpMessage').textContent=error||'Packing up to move to the best site we have.';refresh();};
q('#cpPick').onclick=()=>{
 arming=!arming;q('#cpPick').classList.toggle('armed',arming);
 q('#cpPick').textContent=arming?'CLICK THE NEW SITE':'CHOOSE A NEW SITE';
 q('#cpMessage').textContent=arming?'Click a building, or open ground for a dug-in pit.':'';
};
canvas.addEventListener('pointerdown',(e     )=>{
 if(!arming||e.button!==0)return;
 e.preventDefault();e.stopImmediatePropagation();
 const p=clickPlace(e.clientX,e.clientY);if(!p){q('#cpMessage').textContent='That is the sky: choose a place on the ground.';return;}
 arming=false;q('#cpPick').classList.remove('armed');q('#cpPick').textContent='CHOOSE A NEW SITE';
 const error=sim.hqJump?.(0,p);
 q('#cpMessage').textContent=error||'Packing up. The headquarters will set up again there.';
 refresh();
},true);
button.onclick=()=>{panel.classList.toggle('hidden');panel.classList.remove('ui-dismissed');refresh();};

/* ---- on the ground -------------------------------------------------------------------------- */

const OURS='#3c7fa0',THEIRS='#a85f45',FIX='#c7864f';
function bearingLine(b     ,life     ,color     ){
 const age=sim.time-b.time;if(age>life)return;
 const len=420,x2=b.rx+Math.cos(b.a)*len,y2=b.ry+Math.sin(b.a)*len;
 ctx.save();
 ctx.globalAlpha=Math.max(.12,1-age/life)*.8;
 line(project(b.rx,b.ry,.3),project(x2,y2,.3),color,1,[5,5]);
 ctx.restore();
}
function drawCP(team     ,cp     ,known     ){
 const color=team?THEIRS:OURS;
 ring(cp.site.x,cp.site.y,Simulation.hqModel.reach,color+'aa');
 label(cp.site.x,cp.site.y-7.5,(team?'THEIR CP':'CP')+' · '+(STATE[cp.state]||cp.state).toUpperCase(),color,8);
 if(!known)return;
 for(const k of Simulation.hqModel.order){
  const f=cp.fittings[k],at=sim.fittingAt(cp,k);
  if(k==='mast'){
   if(f.built&&!f.destroyed&&sim.hq.mast[team]){const roof=sim.cpRoof(cp);line(project(at.x,at.y,roof),project(at.x,at.y,roof+5),color,1.5);}
   continue;
  }
  const g=sim.heightAt?.(at.x,at.y)||0;
  if(f.destroyed){label(at.x,at.y,'✕',THEIRS,9);continue;}
  ctx.save();ctx.globalAlpha=f.built?1:.35+.5*f.progress;
  box({x:at.x,y:at.y,w:.8,d:.6,h:.7,z:g},f.built?'#4d5f55':'#8e9a8f');
  ctx.restore();
 }
}
const baseEntries=typeof appendTacticalEntries==='function'?appendTacticalEntries:null;
appendTacticalEntries=function(entries     ){
 if(baseEntries)baseEntries(entries);
 if(typeof sim==='undefined'||!sim||sim.mode!=='hq'||!sim.hq||!(!window.CinderDisplay||window.CinderDisplay.on('plans')))return;
 const hq=sim.hq,own=hq.cp[0],intel=hq.intel[0];
 const godView=sim.autoplay||(typeof debug!=='undefined'&&debug);
 if(own&&own.state!=='OVERRUN')entries.push({depth:project(own.site.x,own.site.y).y+50,draw:()=>{
  drawCP(0,own,true);
  if(own.next&&(own.state==='PACKING'||own.state==='MOVING')){
   line(project(own.site.x,own.site.y,.3),project(own.next.x,own.next.y,.3),OURS+'99',1,[3,5]);
   ring(own.next.x,own.next.y,3,OURS+'88');label(own.next.x,own.next.y-4,'NEW SITE',OURS,8);
  }
 }});
 const theirs=hq.cp[1];
 if(godView&&theirs)entries.push({depth:project(theirs.site.x,theirs.site.y).y+50,draw:()=>drawCP(1,theirs,true)});
 /* What we believe: bearings, the fix and its error, a sighting. */
 entries.push({depth:-8e5,draw:()=>{
  for(const b of intel.chatter)bearingLine(b,Simulation.hqModel.chatterLife,'#8fa6b4');
  for(const b of intel.bearings)bearingLine(b,Simulation.hqModel.bearingLife,FIX);
  const t=sim.huntTarget(0);
  if(t&&t.err>8){
   ctx.save();ctx.setLineDash([4,4]);ring(t.x,t.y,t.err,FIX+'cc');ctx.restore();
   label(t.x,t.y-Math.min(t.err,40)-2,'THEIR CP? ±'+Math.round(t.err)+' m',FIX,8);
  }else if(t){
   ring(t.x,t.y,2.2,THEIRS);ring(t.x,t.y,4,THEIRS+'88');
   label(t.x,t.y-5,'THEIR CP · '+ago(t.time),THEIRS,8);
  }
  const ew=sim.hqMan(0,'ew');
  if(ew&&ew.alive&&!ew.incapacitated)label(ew.x,ew.y-2.6,ew.path.length?'DF · MOVING':'DF',OURS,7);
 }});
};

if(window.CinderPanels)window.CinderPanels.register({id:'hq',el:panel,label:'Command post'});
})();
