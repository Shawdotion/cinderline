/* GENERATED from src/air-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The air arm uses the same aircraft and orders as the staff. */
(function(root){
'use strict';
if(!root.CinderWarUI||!root.CinderWar)return;
const UI=root.CinderWarUI,W=root.CinderWar,A=UI.api,{el,h,row}=A;
const own=(war     ,o     )=>war.player==null||o.team===war.player;
const flying=(a     )=>['transit','station','rtb','landing'].includes(a.state);
const labels     ={cas:'CLOSE SUPPORT',strike:'STRIKE',cap:'AIR PATROL',recon:'RECONNAISSANCE',csar:'RESCUE PILOT'};
function button(box     ,text     ,fn     ,disabled      ){const b=el('button',null,text);b.disabled=!!disabled;b.onclick=fn;box.append(b);return b;}
function issue(war     ,a     ,kind     ){
 A.ordering('Click the '+(kind==='cas'?'engagement':kind==='csar'?'downed pilot':kind==='strike'?'known bridge, works or enemy position':'patrol area')+' for '+a.name+'. Right click cancels.',(p     ,hit     )=>{
  const m     ={kind,target:{x:p.x,y:p.y}};
  if(kind==='cas'){
   const e=war.engagements.filter((e     )=>!e.done&&e.sides[a.team].units.length&&W.distance(e,p)<W.AIR.stationRange).sort((x     ,y     )=>W.distance(x,p)-W.distance(y,p))[0];
   if(!e){UI.toast('No friendly engagement here.');return;}m.e=e.id;m.target={x:e.x,y:e.y};m.place=e.place;
  }else if(kind==='csar'){
   const d=war.air.downed.filter((d     )=>d.team===a.team&&d.state==='evading'&&W.distance(d,p)<2500).sort((x     ,y     )=>W.distance(x,p)-W.distance(y,p))[0];
   if(!d){UI.toast('No downed pilot awaiting recovery here.');return;}m.ref=d.id;m.target={x:d.x,y:d.y};
  }else if(kind==='strike'){
   if(!hit||!['bridge','facility','work','airbase','known-work'].includes(hit.kind)){UI.toast('Select a known target: bridge, works, airfield or structure.');return;}
   const o=hit.o;
   if(o.team===a.team||o.owner===a.team){UI.toast('Strike refused: friendly target.');return;}
   m.what=hit.kind==='bridge'?'bridge':hit.kind==='facility'?'works':hit.kind==='airbase'?'airfield':o.type==='dump'?'dump':'structure';
   m.ref=o.id;m.target={x:hit.at?.x??o.x??p.x,y:hit.at?.y??o.y??p.y};
  }
  if(W.task(war,a,m,'player')){UI.toast(a.name+' tasked.');A.save();A.refresh();}
  else UI.toast('Unable: check aircraft state, weather, fuel, stores and remaining weapons.');
 });
 UI.toast('Select the target on the map.');
}
function aircraftPanel(box     ,a     ,war     ,actions     ){
 const T=W.AIR_TYPES[a.type],b=W.airBase(war,a.base),p=war.people[a.pilot];
 row(box,T.label,a.state.toUpperCase(),p?.name||'Aircrew');
 row(box,'Base',b?.name||'Unavailable');
 row(box,'Airframe',Math.round(a.hp)+'%','Fuel endurance '+Math.max(0,Math.round(a.fuel))+' min · '+(a.state==='ready'?'stores loaded before departure':Math.max(0,a.mun)+' attack passes left'));
 if(a.mission)row(box,'Task',labels[a.mission.kind]||a.mission.kind,W.describeMission(war,a.mission));
 const why=W.canFly(war,a);if(why)row(box,'Departure unavailable',why);
 button(actions,'WATCH AIRCRAFT',()=>root.CinderAirView.watch(war,a.id,{mode:'mini',hold:true}),a.state==='down');
 if(war.player===a.team){
  for(const kind of T.roles.filter((k     )=>labels[k]))button(actions,labels[kind],()=>issue(war,a,kind),!['ready','transit','station','rtb'].includes(a.state));
  button(actions,'RECALL',()=>{W.recallAircraft(war,a);A.save();A.refresh();},!['preflight','taxi','transit','station'].includes(a.state));
 }
 h(box,'SORTIE LOG');for(const l of a.log.slice(0,6))row(box,l.text,null,W.clock({time:l.t}));
}
UI.hooks.select.aircraft=(box     ,sel     ,actions     ,war     ,api     ,title     )=>{title.textContent=sel.o.name.toUpperCase();aircraftPanel(box,sel.o,war,actions);};
UI.hooks.select.airbase=(box     ,sel     ,actions     ,war     ,api     ,title     )=>{
 const b=sel.o;title.textContent=b.name.toUpperCase();row(box,b.kind,Math.round(b.hp)+'%','Runway damage '+Math.round(b.cratered*100)+'%');
 if(own(war,b))row(box,'Stocks',Math.floor(W.stock(b,'fuel'))+' fuel · '+Math.floor(W.stock(b,'airmun'))+' munitions');
};
UI.hooks.select.downed=(box     ,sel     ,actions     ,war     ,api     ,title     )=>{title.textContent='DOWNED PILOT';row(box,sel.o.name,sel.o.state,sel.o.aircraft);};
UI.hooks.tabs.push(['air','AIR',(box     ,war     )=>{
 h(box,'AIR OPERATIONS');
 const controls=el('div','wr-actions');box.append(controls);
 button(controls,root.CinderRadio?.listening?'RADIO ON':'RADIO OFF',()=>{
  if(typeof audioOn!=='undefined'&&!audioOn)(document.querySelector('#audio')       ) .click();
  root.CinderRadio?.setListening(!root.CinderRadio.listening);A.refresh();
 });
 if(war.player!=null)button(controls,war.delegate.air===false?'STAFF CONTROL OFF':'STAFF CONTROL ON',()=>{war.delegate.air=war.delegate.air===false;A.save();A.refresh();});
 const fleet=war.air?.aircraft.filter((a     )=>own(war,a))||[];
 if(!fleet.length){row(box,'No aircraft assigned to this war.');return;}
 for(const b of war.air.bases.filter((b     )=>own(war,b)))row(box,b.name,Math.floor(W.stock(b,'fuel'))+' fuel / '+Math.floor(W.stock(b,'airmun'))+' loads',b.cratered>.6?'Runway closed':b.kind==='carrier'?'Carrier operations':'Airfield operations');
 for(const a of fleet){
  const r=row(box,a.name,a.state.toUpperCase(),W.AIR_TYPES[a.type].label+(a.mission?' · '+(labels[a.mission.kind]||a.mission.kind):''));
  r.style.cursor='pointer';r.title='Select for tasks, recall and aircraft view';r.tabIndex=0;r.setAttribute('role','button');r.setAttribute('aria-label',a.name+' · '+a.state);r.onclick=()=>A.select(a,'aircraft');r.onkeydown=(e     )=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();A.select(a,'aircraft');}};
 }
 const down=war.air.downed.filter((d     )=>own(war,d)&&d.state==='evading');
 if(down.length){h(box,'PILOTS AWAITING RESCUE');for(const d of down){const r=row(box,d.name,d.aircraft);r.onclick=()=>UI.select(d,'downed');}}
 h(box,'AIR NET');
 for(const r of (war.air.radio||[]).filter((r     )=>own(war,r)).slice(-8).reverse())row(box,r.fromCall,W.clock({time:r.time}),r.text);
 box.append(el('small',null,'Fuel, ammunition, weather, runway condition and air defence constrain sorties. Aircraft view follows the war; WATCH sets its pace.'));
}]);
function objects(war     ){return[...(war.air?.bases||[]).filter((b     )=>own(war,b)).map((o     )=>({kind:'airbase',o})),...(war.air?.aircraft||[]).filter((a     )=>own(war,a)&&flying(a)).map((o     )=>({kind:'aircraft',o})),...(war.air?.downed||[]).filter((d     )=>own(war,d)&&d.state==='evading').map((o     )=>({kind:'downed',o}))];}
UI.hooks.over.push((ctx     ,s     ,war     ,toS     )=>{
 for(const {kind,o} of objects(war)){
  const p=toS(o.x,o.y,s);ctx.save();ctx.translate(p.x,p.y);ctx.strokeStyle=ctx.fillStyle=o.team?'#ee9277':'#9bdaff';ctx.lineWidth=2;
  if(kind==='aircraft'){ctx.rotate(o.heading||0);ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(-7,-6);ctx.lineTo(-3,0);ctx.lineTo(-7,6);ctx.closePath();ctx.fill();}
  else if(kind==='airbase'){ctx.strokeRect(-9,-5,18,10);ctx.beginPath();ctx.moveTo(-6,0);ctx.lineTo(6,0);ctx.stroke();}
  else{ctx.beginPath();ctx.arc(0,0,7,0,Math.PI*2);ctx.stroke();ctx.fillText('P',-3,4);}
  ctx.restore();ctx.fillStyle=o.team?'#ee9277':'#c5eaff';ctx.font='10px sans-serif';ctx.textAlign='center';ctx.fillText(o.name,p.x,p.y-12);
 }
});
UI.hooks.pick.push((sx     ,sy     ,s     ,war     ,toS     ,bd     )=>{
 let best=null;for(const item of objects(war)){const p=toS(item.o.x,item.o.y,s),d=Math.hypot(p.x-sx,p.y-sy);if(d<Math.min(bd,14)&&(!best||d<best.d))best={...item,d};}return best;
});
let lastWar     =null,lastId=0;
UI.hooks.frame.push((war     )=>{
 if(lastWar!==war){lastWar=war;lastId=war.air?.radioSerial||0;root.CinderRadio?.stop();return;}
 const film=root.CinderAirView?.film();
 for(const r of war.air?.radio||[]){if(r.id<=lastId)continue;lastId=r.id;
  if(own(war,r)&&war.time-r.time<4&&!(film?.src.war===war&&film.src.id===r.aircraft))root.CinderRadio?.enqueue(r);
 }
});
})(globalThis);
