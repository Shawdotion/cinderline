/* GENERATED from src/war-home-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Air & Home Front 4.1 — the home front on the war's screen.

   THE HOME TAB   every town your side holds: its people, its hands at the works, its food, its heart,
                  what it has suffered; the headquarters: its buildings, the men on the training ground and
                  the courses they are on, what the laboratory is working on (and what you want it to work
                  on next), what is in the workshop and what is being recovered from the field; the people on
                  the roads.
   A TOWN         clicked: its trades, its works and who is working them, a dozen of its people by name and
                  what has become of them, its news — and a button to go down into its streets.
   THE MAP        at the scale of the front: each headquarters, the towns under siege, the occupied towns,
                  the columns of refugees, the wrecks waiting for recovery. Closer in, war-city-ui.js. */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderWar||!window.CinderWarUI)return;
const W=window.CinderWar,UI=window.CinderWarUI,A=UI.api;
const {el,h,row,bar}=A;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
const pct=(v     )=>Math.round(clamp(v,0,1)*100)+'%';

{const css=document.createElement('style');css.textContent=`
.hm-people{display:grid;grid-template-columns:1fr;gap:2px;margin-top:4px}
.hm-person{font-size:11px;padding:3px 0;border-bottom:1px solid #2c393d}
.hm-person b{font-weight:600;color:#fff}.hm-person .f{color:#f0a070}
.hm-jobs{display:flex;flex-wrap:wrap;gap:3px 10px;font:10px/1.5 var(--ui-mono,monospace);color:#b9c7cb}
.hm-flag{font:700 9px/1 var(--ui-mono,monospace);letter-spacing:.08em;padding:2px 5px;border-radius:3px;margin-left:5px}
.hm-flag.siege{background:#7a4136;color:#ffd6c8}.hm-flag.occ{background:#5d4a2e;color:#f6e3bf}.hm-flag.strike{background:#4a4a2a;color:#eee}
.hm-sel select{width:100%;margin:4px 0;background:#1d2629;color:#e3e9ea;border:1px solid #4d5d62;border-radius:4px;padding:3px}
`;document.head.append(css);}

/* ---- the map at the scale of the front ------------------------------------------------------------- */
UI.hooks.under.push((ctx     ,s     ,war     ,toS     ,view     )=>{
 if(!war.home)return;
 const map=W.mapOf(war),sc=view.scale,now=performance.now();
 for(const g of map.towns){
  const T=war.towns[g.id],p=toS(g.x,g.y,s),r=Math.max(4,g.radius*sc);
  if(T.besieged){ctx.strokeStyle='rgba(255,90,60,.85)';ctx.lineWidth=2;ctx.setLineDash([5,4]);ctx.lineDashOffset=-now/120;ctx.beginPath();ctx.arc(p.x,p.y,r+6,0,7);ctx.stroke();ctx.setLineDash([]);ctx.lineDashOffset=0;}
  if(T.occupied&&sc<.12){ctx.strokeStyle='rgba(230,200,140,.7)';ctx.lineWidth=1;for(let k=-2;k<=2;k++){ctx.beginPath();ctx.moveTo(p.x-r*.7+k*r*.3,p.y+r*.6);ctx.lineTo(p.x-r*.1+k*r*.3,p.y-r*.6);ctx.stroke();}}
  if(sc>.035&&sc<.12&&T.pop){ctx.font='9px var(--ui-mono,monospace)';ctx.textAlign='center';ctx.fillStyle='#000a';ctx.fillText(T.pop.toLocaleString('en'),p.x+1,p.y+r+11);ctx.fillStyle=T.food<3?'#ffb08a':'#d8e2e4';ctx.fillText(T.pop.toLocaleString('en'),p.x,p.y+r+10);}
 }
 /* The headquarters at a distance: a square with its colour. */
 if(sc<.12)for(const H of war.hq||[]){const p=toS(H.x,H.y,s),c=H.team?'#e0715c':'#5fa8cf';ctx.fillStyle=H.lost?'#555':c;ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.fillRect(p.x-7,p.y-7,14,14);ctx.strokeRect(p.x-7,p.y-7,14,14);ctx.fillStyle='#fff';ctx.font='bold 8px var(--ui-mono,monospace)';ctx.textAlign='center';ctx.fillText('HQ',p.x,p.y+3);}
 /* People on the roads. */
 for(const c of war.refugees||[]){
  const p=toS(c.x,c.y,s),n=Math.min(14,2+Math.round(c.n/25));
  const nx=c.route[c.i]||c,dx=nx.x-c.x,dy=nx.y-c.y,dl=Math.hypot(dx,dy)||1;
  ctx.fillStyle='#e8dcc0';
  for(let k=0;k<n;k++){const b=k*Math.max(2.2,9*sc);ctx.beginPath();ctx.arc(p.x-dx/dl*b+Math.sin(k*2.3)*2,p.y-dy/dl*b+Math.cos(k*1.7)*2,Math.max(1.2,2*sc*2),0,7);ctx.fill();}
 }
 /* Wrecks in the field. */
 for(const w of war.wrecks||[]){if(w.done)continue;const p=toS(w.x,w.y,s);ctx.strokeStyle=w.team?'#e0715c':'#5fa8cf';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(p.x-4,p.y-4);ctx.lineTo(p.x+4,p.y+4);ctx.moveTo(p.x+4,p.y-4);ctx.lineTo(p.x-4,p.y+4);ctx.stroke();}
});

/* ---- clicking ------------------------------------------------------------------------------------------ */
UI.hooks.pick.push((sx     ,sy     ,s     ,war     ,toS     ,bd     )=>{
 if(!war.home)return null;
 const map=W.mapOf(war);let best=null;
 for(const H of war.hq||[]){const p=toS(H.x,H.y,s),d=Math.hypot(p.x-sx,p.y-sy)-1;if(d<bd&&(!best||d<best.d))best={kind:'hq',o:H,d};}
 for(const c of war.refugees||[]){const p=toS(c.x,c.y,s),d=Math.hypot(p.x-sx,p.y-sy);if(d<bd&&(!best||d<best.d))best={kind:'refugees',o:c,d};}
 for(const g of map.towns){const p=toS(g.x,g.y,s),d=Math.hypot(p.x-sx,p.y-sy)-.5;if(d<Math.max(bd,g.radius*UI.api.view.scale*.6)&&(!best||d<best.d))best={kind:'home-town',o:war.towns[g.id],at:g,d:Math.min(d,bd-.01)};}
 return best;
});

/* ---- a town -------------------------------------------------------------------------------------------- */
UI.hooks.select['home-town']=(box     ,sel     ,actions     ,war     ,api     ,title     )=>{
 const g=sel.at,R=W.townReport(war,g.id);
 title.textContent=(g.kind==='city'?'CITY':g.kind==='works'?'WORKS TOWN':g.kind.toUpperCase())+' · '+g.name.toUpperCase();
 const flags=el('div');
 if(R.besieged)flags.append(el('span','hm-flag siege','BESIEGED '+Math.round((war.time-R.besieged)/1440)+' DAYS'));
 if(R.occupied)flags.append(el('span','hm-flag occ','OCCUPIED'));
 if(R.strike>0)flags.append(el('span','hm-flag strike','ON STRIKE'));
 if(flags.children.length)box.append(flags);
 row(box,R.owner>=0?'Held by '+W.TEAMS[R.owner].name:'Held by nobody',R.pop.toLocaleString('en')+' people',
  g.capital!=null?'The railhead of '+W.TEAMS[g.capital].name+': lose it and the war is lost.':'');
 row(box,'Food · heart · health',Math.floor(R.food)+' days · '+pct(R.morale)+' · '+pct(R.health));
 bar(box,R.morale,R.morale<.35?'red':null);
 row(box,'Houses standing',pct(1-R.damage),R.dead+' killed · '+R.wounded+' wounded · '+R.fled+' fled · '+R.drafted+' called up'+(R.arrived?' · '+R.arrived+' refugees taken in':''));
 h(box,'WHAT ITS PEOPLE DO');
 const jobs=el('div','hm-jobs');for(const [k,v] of Object.entries     (R.jobs).sort((a,b)=>b[1]-a[1]))if(v>0)jobs.append(el('span',null,v+' '+k+(v===1?'':'s')));box.append(jobs);
 if(R.works.length){h(box,'ITS WORKS');for(const w of R.works)row(box,w.label,w.crew>.05?'townspeople '+pct(w.crew/.9):'no hands from the town',w.soldiers>.05?'and a works party':'');}
 h(box,'SOME OF ITS PEOPLE');
 const list=el('div','hm-people');
 for(const c of R.people.slice(0,12)){
  const d=el('div','hm-person');d.append(el('b',null,c.name));d.append(document.createTextNode(', '+c.age+', '+W.jobPhrase(c)));
  const f=W.fateText(c);if(f){d.append(document.createTextNode(' — '));d.append(el('span','f',f));}
  list.append(d);
 }
 box.append(list);
 if(R.log.length){h(box,'NEWS FROM THE TOWN');for(const l of R.log.slice(0,5))row(box,l.text,null,W.when({time:l.t}));}
 const go=el('button','go','INTO ITS STREETS');go.title='Zoom the map in until the town\'s streets and people can be seen';
 go.onclick=()=>{api.center(g,.55);api.refresh();};actions.append(go);
};
UI.hooks.select.hq=(box     ,sel     ,actions     ,war     ,api     ,title     )=>{
 const H=sel.o;title.textContent='HEADQUARTERS · '+W.TEAMS[H.team].name.toUpperCase();
 hqPanel(box,war,H,api);
 const go=el('button','go','LOOK AT IT');go.onclick=()=>{api.center(H,.6);api.refresh();};actions.append(go);
};
UI.hooks.select.refugees=(box     ,sel     ,actions     ,war     )=>{
 const c=sel.o,map=W.mapOf(war);
 box.parentNode&&0;
 row(box,c.n+' people from '+map.towns[c.from].name,'to '+map.towns[c.to].name,'On the road since '+W.when({time:c.since})+', leaving because of '+c.why+'.');
};

/* ---- the headquarters -------------------------------------------------------------------------------- */
function hqPanel(box     ,war     ,H     ,api     ){
 const team=H.team,mine=war.player===team||war.player==null;
 row(box,H.lost?'OVERRUN on '+W.when({time:H.lost}):H.alert?'ON ALERT: '+H.alert+' enemy units within 6 km':'Quiet',W.placeName(war,H));
 for(const k in H.buildings){const B=H.buildings[k];row(box,B.label,Math.round(B.hp)+'%');bar(box,B.hp/100,B.hp<40?'red':null);}
 const R=war.recruits[team]||[];
 const by     ={};for(const rc of R)by[rc.course]=(by[rc.course]||0)+1;
 h(box,'ON THE TRAINING GROUND');
 if(!R.length)box.append(el('div','wr-mute','Nobody on a course. Men called up come here first.'));
 for(const k in by)row(box,(W.HOME.course[k]||{label:k}).label,by[k]+' men');
 row(box,'Trained and waiting for a unit',String(war.pool[team].length));
 if(mine&&war.player===team){
  const acts=el('div','wr-actions');
  for(const [course,label,pick] of [['sniper','SNIPER COURSE',(p     )=>p.training>.5],['sf','SF SELECTION',(p     )=>p.training>.55],['engineer','ENGINEER COURSE',(p     )=>p.training>.35],['aircrew','AIRCREW',(p     )=>p.training>.45]]       ){
   const C=W.HOME.course[course];
   const b=el('button',null,label);b.title=C.label+': '+C.days+' days. Takes the two best men for it from the pool and the rifle sections.';
   b.onclick=()=>{const n=sendBest(war,team,course,pick,2);A.toast(n?n+' men sent on the '+C.label.toLowerCase()+'.':'Nobody suitable to send.');api.refresh();};
   acts.append(b);
  }
  box.append(acts);
 }
 const RS=war.research[team];
 h(box,'THE LABORATORY');
 if(RS.current){row(box,'Working on '+W.TECH[RS.current.key].label.toLowerCase(),pct(RS.current.progress),W.TECH[RS.current.key].effect);bar(box,RS.current.progress,'ok');}
 else if(RS.waiting)row(box,'Waiting for the stores to start on '+W.TECH[RS.waiting].label.toLowerCase(),null,'Needs '+Object.entries(W.TECH[RS.waiting].cost).map(([k,v])=>v+' '+k).join(', ')+' at the depot.');
 else box.append(el('div','wr-mute','Nothing under way.'));
 if(war.player===team){
  const s=el('select');s.append(new Option('Next: as the staff decides',''));
  for(const k in W.TECH)if(!RS.done[k]&&!(RS.current&&RS.current.key===k)){const T=W.TECH[k];const o=new Option(T.label+' · '+T.days+' days · '+Object.entries(T.cost).map(([i,n])=>n+' '+i).join(', '),k);if(RS.wish===k)o.selected=true;s.append(o);}
  s.onchange=()=>{RS.wish=s.value||null;A.save();};
  const wrap=el('div','hm-sel');wrap.append(s);box.append(wrap);
 }
 const done=Object.keys(RS.done);
 if(done.length)row(box,'Done',done.map(k=>W.TECH[k].label).join(' · '));
 h(box,'THE WORKSHOP');
 if(H.workshop&&H.workshop.length)for(const j of H.workshop)row(box,j.name,j.hp+'/'+j.max);
 else box.append(el('div','wr-mute','Nothing in for repair.'));
 const wr=(war.wrecks||[]).filter((w     )=>w.team===team&&!w.done);
 for(const w of wr)row(box,'Knocked-out '+w.kind+' at '+W.placeName(war,w),w.recovering?'being recovered':'waiting for recovery');
}
/* The best men for a course: from the pool first, then the best of the rifle sections. */
function sendBest(war     ,team     ,course     ,ok     ,n     ){
 const cand=war.pool[team].map((id     )=>war.people[id]).filter((p     )=>p&&p.state==='FIT'&&ok(p));
 for(const u of war.units)if(u.team===team&&!u.gone&&u.kind==='rifles'&&W.fit(war,u)>5)for(const id of u.men){const p=war.people[id];if(p&&p.state==='FIT'&&ok(p)&&p.role==='RIFLE')cand.push(p);}
 cand.sort((a     ,b     )=>b.training-a.training+(b.kills||0)*.02-(a.kills||0)*.02);
 let sent=0;for(const p of cand){if(sent>=n)break;if(W.sendOnCourse(war,team,p.id,course))sent++;}
 return sent;
}
W.sendBest=sendBest;

/* ---- the tab --------------------------------------------------------------------------------------------- */
UI.hooks.tabs.push(['home','HOME',(box     ,war     ,api     )=>{
 if(!war.home){box.append(el('div','wr-mute','This war was begun before the home front was kept. Its towns are counted from now on.'));return;}
 const team=war.player!=null?war.player:0,map=W.mapOf(war);
 h(box,'THE TOWNS OF '+W.TEAMS[team].name.toUpperCase());
 const towns=war.towns.filter((T     )=>T.owner===team).sort((a     ,b     )=>b.pop-a.pop);
 let pop=0,hands=0;
 for(const T of towns){
  const g=map.towns[T.id];pop+=T.pop;
  const r=row(box,g.name+(T.besieged?' — BESIEGED':'')+(T.occupied?' — OCCUPIED':'')+(T.strike>0?' — STRIKE':''),T.pop.toLocaleString('en'),
   'food '+Math.floor(T.food)+' days · heart '+pct(T.morale)+' · houses '+pct(1-T.damage)+(T.dead?' · '+T.dead+' killed':'')+(T.fled?' · '+T.fled+' fled':''));
  r.style.cursor='pointer';r.onclick=()=>{api.select(T,'home-town',g);api.center(g);};
 }
 row(box,'Everybody',pop.toLocaleString('en')+' people');
 const lost=war.towns.filter((T     )=>T.orig===team&&T.owner!==team);
 if(lost.length)row(box,'Taken from '+W.TEAMS[team].name,lost.map((T     )=>map.towns[T.id].name).join(', '),lost.reduce((s     ,T     )=>s+T.pop,0).toLocaleString('en')+' of its people under the other side.');
 h(box,'THE HEADQUARTERS');
 hqPanel(box,war,war.hq[team],api);
 h(box,'ON THE ROADS');
 const cols=(war.refugees||[]).filter((c     )=>c.side===team);
 if(!cols.length)box.append(el('div','wr-mute','Nobody.'));
 for(const c of cols){const r=row(box,c.n+' from '+map.towns[c.from].name,'to '+map.towns[c.to].name);r.style.cursor='pointer';r.onclick=()=>{api.select(c,'refugees');api.center(c);};}
 h(box,'THE COST TO THE TOWNS');
 for(const t of [0,1]){const own=war.towns.filter((T     )=>T.orig===t);row(box,W.TEAMS[t].name+"'s towns",own.reduce((s     ,T     )=>s+T.dead,0)+' killed',own.reduce((s     ,T     )=>s+T.wounded,0)+' wounded · '+own.reduce((s     ,T     )=>s+T.fled,0)+' fled · '+own.reduce((s     ,T     )=>s+T.drafted,0)+' called up');}
 void hands;
}]);
})();
