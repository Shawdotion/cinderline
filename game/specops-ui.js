/* GENERATED from src/specops-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Landfall 3.2 — the special operations room.

   The detachments as men rather than as a line in the depot's news: every operator's face, whether he is
   fit to go, what he is good at, what he carries on a task and every task he has been on; the task that is
   running now, if there is one, with the team on it as they are this second; and the wall — the men who
   did not come back, and the men who served and left, with what they did.

   Draws what specops.js, academy.js and extraction.js keep. Changes nothing. */
(function(){
'use strict';
const C=window.CinderCampaign;
if(!C||typeof document==='undefined')return;
const q=(s     )=>document.querySelector(s);
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined&&text!==null)n.textContent=text;return n;};
const pct=(v     )=>v==null?'—':Math.round(v*100)+'%';
const SKILLS=['marksmanship','handling','acquisition','observation','discipline','fieldcraft','composure'];
const ROLES=['SCOUT','RIFLE','MEDIC','MARKSMAN'];
/* What a man in each place on the team carries in on a task. The detachments go suppressed and at
   night-capable (stealth.js, extraction.js); the rest is the job. */
const LOADOUT     ={
 SCOUT:['Carbine, suppressed, with a night sight','Four magazines','Two smoke, one fragmentation','IR strobe and a small radio','Point man: finds the way in and the way out'],
 RIFLE:['Rifle, suppressed, with an under-barrel launcher','Six magazines, six 40 mm rounds','Two smoke, two fragmentation','The team radio','Covers the others and carries the weight'],
 MEDIC:['Carbine, suppressed','Four magazines','Aid bag: tourniquets, chest seals, packing, a litter','One smoke','Works on the man they came for, on the spot'],
 MARKSMAN:['Marksman rifle, suppressed, with a night sight','Five magazines','Pistol, two magazines','Spotting scope','Overwatch: kills what threatens the others']
};
function skillLabel(k     ){
 const S=window.CinderSim&&CinderSim.Simulation;
 const cat=S&&S.skillCatalog;
 return cat&&cat[k]?cat[k].label:k.charAt(0).toUpperCase()+k.slice(1);
}
function campaign(){return window.CinderCampaignUI&&CinderCampaignUI.campaign();}
function cadre(c     ){return c&&c.academy&&c.academy.cadre||null;}

/* Faces: the man's own (campaign.js portraitKey), dimmed if he is dead. */
function face(man     ,role     ,dead     ,w     ,h     ){
 if(!window.CinderPortraits||!window.CinderPortraitUI)return el('div','so-noface','—');
 const key=man.portraitKey||(C.portraitKey?C.portraitKey(man):'op:'+man.id);
 const f=CinderPortraits.features(key,{team:0,role:role||'RIFLE'});
 const img=el('img','so-face'+(dead?' dead':''));
 img.alt='';img.width=w||72;img.height=h||84;
 img.src=CinderPortraitUI.render(f,'face',w||72,h||84,!!dead);
 return img;
}
function figure(man     ,role     ,dead     ){
 if(!window.CinderPortraits||!window.CinderPortraitUI)return el('div');
 const key=man.portraitKey||(C.portraitKey?C.portraitKey(man):'op:'+man.id);
 const f=CinderPortraits.features(key,{team:0,role:role||'RIFLE'});
 const img=el('img','so-figure'+(dead?' dead':''));
 img.alt='';img.width=78;img.height=140;img.src=CinderPortraitUI.render(f,'figure',78,140,!!dead);
 return img;
}

/* ---- the shell ------------------------------------------------------------------------------------ */

const css=document.createElement('style');
css.textContent=`
#specOpsRoom{position:fixed;inset:0;z-index:2100;display:flex;align-items:center;justify-content:center;background:#1c2622cc;backdrop-filter:blur(3px);padding:18px}
#specOpsRoom.hidden{display:none}
.so-shell{display:flex;flex-direction:column;width:min(1280px,98vw);height:min(880px,95vh);background:var(--ui-panel-solid,#f6f8f5);
 border:1px solid var(--ui-line,#c3cfc8);border-radius:10px;overflow:hidden;box-shadow:0 22px 60px #0e151240;color:var(--ui-ink,#2f3f45);font:12px/1.55 var(--ui-font,system-ui,sans-serif)}
.so-head{display:flex;gap:16px;align-items:flex-start;padding:15px 20px 12px;border-bottom:1px solid var(--ui-line,#c3cfc8);background:linear-gradient(180deg,#f9fbf8,#edf1ec)}
.so-head h2{margin:2px 0;font:600 20px/1.2 var(--ui-font,system-ui)}
.so-head p{margin:0;color:var(--ui-ink-3,#6d818a);font-size:11px;max-width:760px}
.so-eyebrow{font:9.5px/1.4 var(--ui-mono,monospace);letter-spacing:.16em;color:var(--ui-ink-4,#9aa9ae)}
.so-actions{margin-left:auto;display:flex;gap:7px}
.so-actions button,.so-tabs button{font:600 10.5px/1 var(--ui-font,system-ui);letter-spacing:.07em;padding:8px 12px;border-radius:5px;cursor:pointer;border:1px solid var(--ui-line,#c3cfc8);background:#fff;color:var(--ui-ink-2,#4d626b)}
.so-tabs{display:flex;gap:6px;padding:9px 20px;border-bottom:1px solid var(--ui-line,#c3cfc8)}
.so-tabs button.on{background:#2f4a42;color:#eef4ef;border-color:#2f4a42}
.so-tabs button .n{opacity:.7;margin-left:5px}
.so-body{flex:1 1 auto;overflow:auto;padding:14px 20px 22px}
.so-det{border:1px solid var(--ui-line,#c3cfc8);border-radius:8px;padding:12px 14px;margin-bottom:14px;background:#fff}
.so-det h3{margin:0;font:600 15px/1.3 var(--ui-font,system-ui);letter-spacing:.04em}
.so-det .so-sub{color:var(--ui-ink-3,#6d818a);font-size:11px}
.so-stats{display:flex;flex-wrap:wrap;gap:14px;margin:8px 0 10px}
.so-stats div{min-width:74px}.so-stats b{display:block;font:600 16px/1.1 var(--ui-mono,monospace)}.so-stats span{font-size:9.5px;letter-spacing:.1em;color:var(--ui-ink-4,#9aa9ae)}
.so-team{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}
.so-op{display:flex;gap:10px;align-items:flex-start;border:1px solid var(--ui-line,#d6ded9);border-radius:7px;padding:8px;cursor:pointer;background:#fbfcfa}
.so-op:hover{border-color:#7fa392;background:#f3f8f4}
.so-op .who b{display:block;font-size:12.5px}.so-op .who span{display:block;font-size:10.5px;color:var(--ui-ink-3,#6d818a)}
.so-face{border-radius:5px;background:#dfe6e1;flex:0 0 auto}.so-face.dead,.so-figure.dead{filter:grayscale(1) contrast(.9);opacity:.85}
.so-tag{display:inline-block;font:600 9px/1 var(--ui-mono,monospace);letter-spacing:.1em;padding:3px 6px;border-radius:3px;margin-top:4px;background:#e2ece5;color:#2f5a45}
.so-tag.hurt{background:#f4e6d9;color:#8a4f2b}.so-tag.task{background:#dfe8f3;color:#2f4f75}.so-tag.dead{background:#e9e2e2;color:#6d3b36}
.so-mini{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;margin-top:5px;width:120px}
.so-mini i{display:block;height:14px;background:#e3e9e5;position:relative;border-radius:2px;overflow:hidden}
.so-mini i u{position:absolute;left:0;right:0;bottom:0;background:#6f9e85}
.so-file{display:grid;grid-template-columns:auto 1fr;gap:18px}
.so-file .pics{display:flex;flex-direction:column;gap:8px;align-items:center}
.so-file h3{margin:0 0 2px;font:600 18px/1.2 var(--ui-font,system-ui)}
.so-sec{margin:12px 0 4px;font:600 9.5px/1 var(--ui-mono,monospace);letter-spacing:.15em;color:var(--ui-ink-4,#8d9da2)}
.so-skill{display:grid;grid-template-columns:120px 1fr 38px;gap:8px;align-items:center;font-size:11px;margin:2px 0}
.so-skill .bar{height:6px;background:#e3e9e5;border-radius:3px;overflow:hidden}.so-skill .bar i{display:block;height:100%;background:#5f917a}
.so-skill span{font:10.5px var(--ui-mono,monospace);text-align:right;color:var(--ui-ink-3)}
.so-list{margin:4px 0;padding-left:18px;list-style:disc}.so-list li{margin:1px 0;padding:0;color:#34474d;font-size:11.5px;line-height:1.45;opacity:1}.so-list li::before{content:none}
.so-hist{width:100%;border-collapse:collapse;font-size:11px}.so-hist td,.so-hist th{text-align:left;padding:4px 6px;border-bottom:1px solid #e3e9e5}
.so-hist th{font:600 9px var(--ui-mono,monospace);letter-spacing:.1em;color:var(--ui-ink-4)}
.so-wall{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}
.so-stone{display:flex;gap:12px;border:1px solid #d8d2cc;border-radius:8px;padding:10px;background:linear-gradient(180deg,#fbfaf8,#f1eeea)}
.so-stone b{display:block;font-size:13px;letter-spacing:.03em}.so-stone .when{font-size:10.5px;color:#7a6d63}.so-stone p{margin:4px 0 0;font-size:11px;color:#4f4a45;font-style:italic}
.so-empty{color:var(--ui-ink-3,#6d818a);font-size:12px;padding:10px 2px}
.so-live{border:1px solid #b9cbd9;border-radius:8px;padding:12px;background:#f5f9fc;margin-bottom:12px}
.so-live .row{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px;margin-top:8px}
.so-live .man{display:flex;gap:8px;align-items:center;background:#fff;border:1px solid #d7e2ea;border-radius:6px;padding:6px}
.so-live .man b{display:block}.so-live .man span{display:block;font-size:10.5px;color:#5b6f7c}
.so-feed{list-style:none;padding:0;margin:0}.so-feed li{padding:5px 0;border-bottom:1px solid #e6ece8;font-size:11.5px}
.so-back{margin-bottom:10px}
.so-wing-sec{margin:14px 0 4px}
.so-wing-orders{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:8px}
.so-wing-orders .so-sub{margin-right:4px}
.so-wing-orders button,.so-wing-ctl button{font:600 10px/1 var(--ui-font,system-ui);letter-spacing:.05em;padding:5px 9px;border-radius:4px;cursor:pointer;border:1px solid var(--ui-line,#c3cfc8);background:#fff;color:var(--ui-ink-2,#4d626b)}
.so-wing-orders button.on,.so-wing-ctl button.on{background:#2f4a42;color:#eef4ef;border-color:#2f4a42}
.so-wman{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid #e6ece8}
.so-wman-b{flex:1;min-width:0}
.so-wman-h{display:flex;gap:7px;align-items:center;flex-wrap:wrap}
.so-wman-h b{font-size:12.5px}
.so-wman-line{margin:3px 0 0;font-size:11px;color:var(--ui-ink-3,#6d818a)}
.so-tag{font:9px/1.3 var(--ui-mono,monospace);letter-spacing:.08em;text-transform:uppercase;color:var(--ui-ink-4,#9aa9ae);border:1px solid var(--ui-line,#c3cfc8);border-radius:3px;padding:1px 5px}
.so-tag.good{color:#2f6a4a;border-color:#2f6a4a}.so-tag.bad{color:#9a4a3a;border-color:#caa}
.so-wing-ctl{display:flex;gap:6px;align-items:center;margin-top:5px}
.so-wing-ctl .so-sub{flex:1;min-width:0}
.so-wing-wx{margin:2px 0 6px;font-size:11px;font-style:italic;color:var(--ui-ink-3,#6d818a)}
.so-wing-board{margin:8px 0 2px;font-weight:600}
.so-wing-plan{margin:10px 0 4px;border:1px solid var(--ui-line,#c3cfc8);border-radius:8px;overflow:hidden;background:#e0e5de}
.so-wing-canvas{display:block;width:100%;height:auto}
.so-wing-cap{padding:6px 10px;font:10.5px/1.4 var(--ui-mono,monospace);letter-spacing:.06em;color:var(--ui-ink-3,#6d818a);border-top:1px solid var(--ui-line,#c3cfc8);background:#f3f6f1}
`;
document.head.append(css);

const panel=el('div','hidden');panel.id='specOpsRoom';
panel.innerHTML=`<div class="so-shell" role="dialog" aria-label="Special operations">
 <div class="so-head"><div><div class="so-eyebrow">THE DEPOT / SPECIAL OPERATIONS</div><h2 id="soTitle">The detachments</h2>
 <p id="soDesc">The men who passed selection, as they are: fit to go or mending, what each is good at and carries, every task each has been on, the task running now — and the men who are not here any more.</p></div>
 <div class="so-actions"><button id="soToDepot">THE DEPOT</button><button id="soClose">CLOSE ✕</button></div></div>
 <div class="so-tabs" id="soTabs"></div>
 <div class="so-body" id="soBody"></div></div>`;
document.body.append(panel);

let tab='detachments',focus     =null,timer     =null;

function statusOf(op     ,liveIds     ){
 if(liveIds&&liveIds.has(op.id))return['ON A TASK NOW','task'];
 if(op.outFor>0)return['MENDING · '+op.outFor+' WEEK'+(op.outFor===1?'':'S'),'hurt'];
 return['FIT TO GO',''];
}
function liveOperators(){
 const s=window.sim;
 if(!s||!s.units)return new Map();
 const m=new Map();
 for(const u of s.units)if(u.operator&&!u.extractedOff)m.set(u.operator.id,u);
 return m;
}
function miniSkills(op     ){
 const w=el('div','so-mini');
 for(const k of SKILLS){const i=el('i');i.title=skillLabel(k)+' '+pct((op.skills||{})[k]);const u=el('u');u.style.height=Math.round(((op.skills||{})[k]||0)*100)+'%';i.append(u);w.append(i);}
 return w;
}

function renderTabs(c     ){
 const k=cadre(c)||{};
 const past=C.specOpsPast?C.specOpsPast(c):{fallen:[],alumni:[]};
 const live=[...liveOperators().values()].length;
 const ws=C.wingSummary?C.wingSummary(c):null;
 const inTraining=ws?((ws.course?ws.course.on:0)+(ws.buildup?ws.buildup.men.length:0)+(ws.continuation?ws.continuation.men.length:0)):0;
 const tabs=[['detachments','Detachments',(k.detachments||[]).reduce((n     ,d     )=>n+(d.operators||[]).length,0)],
  ['wing','The Wing',inTraining||''],
  ['active','On a task now',live||''],['wall','The wall',past.fallen.length+past.alumni.length||''],['news','Tasks and news','']];
 const bar=q('#soTabs');bar.replaceChildren();
 for(const [key,label,n] of tabs){
  const b=el('button',tab===key?'on':null,label);
  if(n!=='')b.append(el('span','n',String(n)));
  b.onclick=()=>{tab=key;focus=null;render();};
  bar.append(b);
 }
}

function renderDetachments(body     ,c     ){
 const k=cadre(c);
 const dets=(k&&k.detachments)||[];
 const live=liveOperators(),liveIds=new Set(live.keys());
 if(k&&k.running){
  const r=el('div','so-det');
  r.append(el('h3',null,'Selection is running'),el('p','so-sub','Week '+k.running.week+' of the cadre: '+(k.running.candidates||[]).map((x     )=>x.name).join(', ')+'. Most of them will not pass.'));
  body.append(r);
 }
 if(!dets.length){body.append(el('p','so-empty','There are no detachments yet. Nobody has come through selection at the depot: the best of each class is invited to attempt it, and most of them fail.'));return;}
 for(const d of dets){
  const box=el('div','so-det');
  const ready=(d.operators||[]).filter((op     )=>C.operatorReady?C.operatorReady(op):true).length;
  box.append(el('h3',null,d.name),el('p','so-sub','Formed in week '+(d.formed||0)+' · leans to going in '+(({foot:'on foot',vehicle:'by vehicle',air:'by air',boat:'by boat'}       )[d.lean]||d.lean)+
   ' · '+ready+' of '+(d.operators||[]).length+' fit to go'+(ready<2?' — not enough to be sent':'')));
  const st=el('div','so-stats');
  for(const [v,l] of [[d.tasks||0,'TASKS'],[d.recovered||0,'BROUGHT OUT'],[d.lost||0,'HIT ON TASKS'],[d.lostMen||0,'LOST FOR GOOD'],[d.compromised||0,'COMPROMISED']]){const x=el('div');x.append(el('b',null,String(v)),el('span',null,l));st.append(x);}
  const m=d.methods||{};
  const x=el('div');x.append(el('b',null,['foot','vehicle','air'].map(k2=>(m[k2]?m[k2].recovered+'/'+m[k2].used:'0/0')).join(' · ')),el('span',null,'FOOT · VEHICLE · AIR'));st.append(x);
  box.append(st);
  const team=el('div','so-team');
  (d.operators||[]).forEach((op     ,i     )=>{
   const role=ROLES[i%ROLES.length];
   const card=el('div','so-op');
   card.append(face(op,role,false,60,70));
   const who=el('div','who');
   const [word,cls]=statusOf(op,liveIds);
   who.append(el('b',null,op.name),el('span',null,role.charAt(0)+role.slice(1).toLowerCase()+' · '+(op.history||[]).length+' task'+((op.history||[]).length===1?'':'s')+' · '+(op.recovered||0)+' brought out'));
   who.append(el('span','so-tag '+cls,word));
   who.append(miniSkills(op));
   card.append(who);
   card.onclick=()=>{focus={kind:'op',id:op.id,det:d.name};render();};
   team.append(card);
  });
  box.append(team);
  body.append(box);
 }
}

function findMan(c     ,f     ){
 const k=cadre(c);if(!k)return null;
 if(f.kind==='op'){const d=(k.detachments||[]).find((x     )=>x.name===f.det);const i=d?d.operators.findIndex((o     )=>o.id===f.id):-1;return i<0?null:{man:d.operators[i],det:d,role:ROLES[i%ROLES.length],state:'serving'};}
 const list=f.kind==='fallen'?k.fallen||[]:k.alumni||[];
 const man=list.find((x     )=>x.id===f.id);return man?{man,det:null,role:(man.history&&man.history.length&&man.history[man.history.length-1].role)||'RIFLE',state:f.kind}:null;
}
function renderFile(body     ,c     ){
 const found     =findMan(c,focus);
 const back=el('button','so-back','← BACK');back.onclick=()=>{focus=null;render();};
 body.append(back);
 if(!found){body.append(el('p','so-empty','He is not on the record any more.'));return;}
 const {man,role,state}=found,dead=state==='fallen';
 const file=el('div','so-file');
 const pics=el('div','pics');pics.append(face(man,role,dead,104,120),figure(man,role,dead));
 file.append(pics);
 const main=el('div');
 main.append(el('div','so-eyebrow',(man.detachment||focus.det||'')+' · '+role),el('h3',null,man.name));
 const live=liveOperators().get(man.id);
 const [word,cls]=state==='fallen'?[man.fell&&man.fell.state==='CAPTURED'?'TAKEN BY THE ENEMY':'KILLED','dead']:state==='alumni'?['SERVED · LEFT','']:statusOf(man,new Set(live?[man.id]:[]));
 main.append(el('span','so-tag '+cls,word));
 main.append(el('p','so-sub',man.course?'From '+man.course+'.':''));
 if(state==='fallen'&&man.citation)main.append(el('p','so-sub','“'+man.citation+'”'));
 if(state==='alumni'&&man.left)main.append(el('p','so-sub',man.left.why+', in week '+man.left.week+'.'));
 const st=el('div','so-stats');
 for(const [v,l] of [[(man.history||[]).length,'TASKS'],[man.recovered||0,'BROUGHT OUT'],[man.kills||0,'ENGAGEMENTS'],[man.wounds||0,'WOUNDS']]){const x=el('div');x.append(el('b',null,String(v)),el('span',null,l));st.append(x);}
 main.append(st);
 if(live&&window.sim&&sim.heartReport){
  const h=sim.heartReport(live);
  main.append(el('div','so-sec','RIGHT NOW'),el('p',null,(live.dead?'Killed':live.incapacitated?'Down':live.alive?'On the ground':'Aboard')+' · '+(live.intent||'')+(h&&h.bpm?' · '+h.bpm+' bpm, '+h.zone:'')));
 }
 main.append(el('div','so-sec','WHAT HE IS GOOD AT'));
 for(const k of SKILLS){
  const row=el('div','so-skill');const bar=el('div','bar');const i=el('i');i.style.width=Math.round(((man.skills||{})[k]||0)*100)+'%';bar.append(i);
  row.append(el('div',null,skillLabel(k)),bar,el('span',null,pct((man.skills||{})[k])));main.append(row);
 }
 if(window.CinderTalentUI&&window.CinderTalent){
  main.append(el('div','so-sec','TALENT'));
  main.append(CinderTalentUI.block(CinderTalent.make(man.portraitKey||(C.portraitKey?C.portraitKey(man):'op:'+man.id)),man.skills));
 }
 main.append(el('div','so-sec','WHAT HE CARRIES IN, AS '+role));
 const ul=el('ul','so-list');for(const line of LOADOUT[role]||LOADOUT.RIFLE)ul.append(el('li',null,line));main.append(ul);
 main.append(el('div','so-sec','EVERY TASK'));
 const hist=(man.history||[]).slice().reverse();
 if(!hist.length)main.append(el('p','so-empty','Not yet sent on one.'));
 else{
  const t=el('table','so-hist');t.innerHTML='<tr><th>WHEN</th><th>FOR</th><th>HOW</th><th>RESULT</th><th>HIM</th></tr>';
  for(const h of hist){
   const tr=el('tr');
   for(const v of ['Op '+(h.operation??'?')+(h.week!=null?' · week '+h.week:''),h.casualty||'—',(({foot:'On foot',vehicle:'By vehicle',air:'By air',boat:'By boat'}       )[h.method]||'—'),
    h.result==='RECOVERED'?'Brought out':h.result==='BROUGHT HOME'?'Died; his body brought home':h.result==='DIED'?'Died; not brought out':h.result?'Called off':'—',
    (h.state==='FIT'?'Unhurt':h.state==='WOUNDED'?'Wounded':h.state==='DEAD'?'Killed':h.state==='CAPTURED'?'Taken':'—')+(h.kills?' · '+h.kills+' engaged':'')+(h.peakBpm?' · peak '+h.peakBpm+' bpm':'')])tr.append(el('td',null,v));
   t.append(tr);
  }
  main.append(t);
 }
 file.append(main);
 body.append(file);
}

function renderActive(body     ){
 const s=window.sim;
 const tasks=s&&s.extraction?(s.extraction.tasks||[]).filter((t     )=>t.open||t.team.some((id     )=>{const u=s.entity(id);return u&&u.exfil&&u.alive;})):[];
 if(!tasks.length){body.append(el('p','so-empty','No detachment is on a task at the moment. Star a wounded man on the field (★), or open the Recovery panel, to send one.'));return;}
 for(const t of tasks){
  const box=el('div','so-live');
  box.append(el('h3',null,t.detachment+' — '+(t.open?'going in for ':'coming back from ')+(t.casualtyName||'a casualty')),
   el('p','so-sub',(({foot:'On foot',vehicle:'By vehicle',air:'By air',boat:'By boat'}       )[t.method]||'')+' · '+Math.floor((s.time-t.raisedAt)/60)+':'+String(Math.round((s.time-t.raisedAt)%60)).padStart(2,'0')+
    ' · '+(t.contacts||0)+' contact'+(t.contacts===1?'':'s')+' · '+(t.losses||0)+' hit'+(t.compromised?' · compromised':' · not seen')+(t.stabilised?' · he is stabilised':'')));
  const row=el('div','row');
  t.team.forEach((id     ,i     )=>{
   const u=s.entity(id);if(!u)return;
   const p=s.ensurePerson?s.ensurePerson(u):null;
   const man={id:u.operator&&u.operator.id,name:p?p.name:'Operator',portraitKey:p&&p.portraitKey};
   const m=el('div','man');
   m.append(face(man,ROLES[i%ROLES.length],u.dead,44,52));
   const h=s.heartReport?s.heartReport(u):null;
   const w=el('div');
   w.append(el('b',null,man.name),el('span',null,u.dead?'Killed':u.incapacitated?'Down':u.mounted?'Aboard':u.alive?(u.intent||''):'Off the field'),
    el('span',null,h&&h.bpm?h.bpm+' bpm · '+h.zone:''));
   m.append(w);m.onclick=()=>{if(window.CinderSoldierCard)CinderSoldierCard.showUnit(u);};
   row.append(m);
  });
  box.append(row);
  body.append(box);
 }
}

function renderWall(body     ,c     ){
 const past=C.specOpsPast?C.specOpsPast(c):{fallen:[],alumni:[]};
 body.append(el('div','so-sec','THE MEN WHO DID NOT COME BACK'));
 if(!past.fallen.length)body.append(el('p','so-empty','Nobody yet.'));
 else{
  const wall=el('div','so-wall');
  for(const m of past.fallen){
   const s2=el('div','so-stone');
   const role=(m.history&&m.history.length&&m.history[m.history.length-1].role)||'RIFLE';
   s2.append(face(m,role,true,56,66));
   const w=el('div');
   w.append(el('b',null,m.name),el('div','when',(m.detachment||'')+' · '+(m.fell&&m.fell.state==='CAPTURED'?'taken':'killed')+(m.fell?' on operation '+m.fell.operation+(m.fell.week!=null?', week '+m.fell.week:''):'')+' · '+((m.history||[]).length)+' tasks'),
    el('p',null,m.citation||''));
   s2.append(w);s2.onclick=()=>{focus={kind:'fallen',id:m.id};render();};
   wall.append(s2);
  }
  body.append(wall);
 }
 body.append(el('div','so-sec','THE MEN WHO SERVED AND LEFT'));
 if(!past.alumni.length)body.append(el('p','so-empty','Nobody has rotated out yet.'));
 else{
  const wall=el('div','so-wall');
  for(const m of past.alumni){
   const s2=el('div','so-stone');
   const role=(m.history&&m.history.length&&m.history[m.history.length-1].role)||'RIFLE';
   s2.append(face(m,role,false,56,66));
   const w=el('div');
   w.append(el('b',null,m.name),el('div','when',(m.detachment||'')+' · '+((m.history||[]).length)+' tasks · '+(m.recovered||0)+' brought out'),el('p',null,m.left?m.left.why+'.':''));
   s2.append(w);s2.onclick=()=>{focus={kind:'alumni',id:m.id};render();};
   wall.append(s2);
  }
  body.append(wall);
 }
}

function renderNews(body     ,c     ){
 const tasks=C.specialOpsOf?C.specialOpsOf(c):[];
 body.append(el('div','so-sec','EVERY TASK, NEWEST FIRST'));
 if(!tasks.length)body.append(el('p','so-empty','No tasks run yet.'));
 else{
  const ul=el('ul','so-feed');
  for(const t of tasks)ul.append(el('li',null,'Operation '+t.operation+' · '+t.detachment+' went in '+(({foot:'on foot',vehicle:'by vehicle',air:'by air',boat:'by boat'}       )[t.method]||'')+' for '+(t.casualty||'a casualty')+' — '+
   (t.result==='RECOVERED'?'brought out':t.result==='BROUGHT HOME'?'he died, and they brought his body home':t.result==='DIED'?'he died, and they could not bring him':'called off')+(t.losses?' · '+t.losses+' of the team hit':'')+(t.compromised?' · compromised':'')));
  body.append(ul);
 }
 const feed=C.depotFeed?C.depotFeed(c).filter((f     )=>['task','fell','cadre','selection','news'].includes(f.kind)||/selection|detachment|operator/i.test(f.text||'')):[];
 body.append(el('div','so-sec','THE PROGRAM'));
 if(!feed.length)body.append(el('p','so-empty','Nothing yet.'));
 else{const ul=el('ul','so-feed');for(const f of feed.slice(0,40))ul.append(el('li',null,'Week '+f.week+' · '+f.text));body.append(ul);}
}

/* ---- the Wing's grounds, as a plan (The Wing 4.8) ---------------------------------------------------------

   The same idea as the depot's plan (academy-ui.js): a plan view of the Wing with its features — the hills,
   the woods, the killing house, the demolitions range, the obstacle course on the training area — and the men
   in them, each doing this week's leg or module, walking across when the week turns rather than cutting. Plan
   view, not the battlefield's isometric, because it is a map of a place and reads as one. Draws `C.wingScene`;
   changes nothing. */
const WPLAN_W=1040,WPLAN_H=520;
let wingCanvas     =null,wingCtx     =null,wingRaf     =null,wingScene     =null,wingHover     =null,wingBounds     =null;
const wingPlaced=new Map();
function wrand(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
function wingScale(){if(!wingBounds)return 8;return Math.min(WPLAN_W/(wingBounds.w+6),WPLAN_H/(wingBounds.h+8));}
function wpx(x     ,y     ){const k=wingScale();return{x:(x-wingBounds.x0+3)*k,y:(y-wingBounds.y0+4)*k};}
const WTONE     ={
 hills:{fill:'#e3e2d7',line:'#c3c0a8'},woods:{fill:'#dde6da',line:'#b6ccb4'},outside:{fill:'#e6e9e0',line:'#ccd4c9'},
 inside:{fill:'#eef2ee',line:'#c3cfc8'}
};
function wtone(area     ){return WTONE[area.kind]||WTONE[area.key==='hills'?'hills':area.key==='woods'?'woods':area.kind]||WTONE.outside;}

/* The features of each ground: drawn from the area's own key with a stable seed, so the hills are the same
   hills every time and a man is on a ridge rather than near one. */
function wingFeatures(area     ,k     ){
 const a=wpx(area.x,area.y),w=area.w*k,h=area.h*k,r=wrand((area.key||'x').split('').reduce((n     ,c     )=>(n*31+c.charCodeAt(0))>>>0,7));
 wingCtx.save();
 wingCtx.beginPath();wingCtx.rect(a.x,a.y,w,h);wingCtx.clip();
 if(area.key==='hills'){
  /* Ridge lines climbing the ground: nested chevrons, a contour map of high ground. */
  wingCtx.strokeStyle='#bdb89c';wingCtx.lineWidth=1;
  for(let i=0;i<7;i++){const yy=a.y+h*(.18+i*.12);
   wingCtx.beginPath();for(let x=0;x<=10;x++){const px2=a.x+w*x/10,amp=(6+i*2)*(k/8);wingCtx.lineTo(px2,yy-Math.abs(Math.sin(x/10*Math.PI+i))*amp);}wingCtx.stroke();}
 }else if(area.key==='woods'){
  wingCtx.fillStyle='#9fb89e';
  const n=Math.round(w*h/(70*k/8));
  for(let i=0;i<n;i++){const x=a.x+r()*w,y=a.y+r()*h,rad=(1.1+r()*.8)*(k/8);
   wingCtx.beginPath();wingCtx.arc(x,y,rad,0,Math.PI*2);wingCtx.fill();}
 }else if(area.key==='house'){
  /* The killing house: rooms off a central corridor. */
  wingCtx.strokeStyle='#b7b0a4';wingCtx.lineWidth=1.3;
  wingCtx.strokeRect(a.x+4,a.y+16,w-8,h-20);
  wingCtx.beginPath();wingCtx.moveTo(a.x+w/2,a.y+16);wingCtx.lineTo(a.x+w/2,a.y+h-4);
  wingCtx.moveTo(a.x+4,a.y+16+(h-20)/2);wingCtx.lineTo(a.x+w-4,a.y+16+(h-20)/2);wingCtx.stroke();
 }else if(area.key==='demolitions'){
  wingCtx.fillStyle='#d8cdba';
  for(let i=0;i<5;i++){const x=a.x+8+r()*(w-16),y=a.y+18+r()*(h-24),rad=(2+r()*3)*(k/8);
   wingCtx.beginPath();wingCtx.arc(x,y,rad,0,Math.PI*2);wingCtx.fill();}
  wingCtx.strokeStyle='#caa96f';wingCtx.lineWidth=1;wingCtx.setLineDash([3,3]);
  wingCtx.strokeRect(a.x+4,a.y+16,w-8,h-20);wingCtx.setLineDash([]);
 }else if(area.key==='area'){
  /* The obstacle course along the top, and a stalking lane across. */
  wingCtx.strokeStyle='#b9c3b4';wingCtx.lineWidth=1.4;
  for(let i=0;i<6;i++){const x=a.x+10+i*((w-20)/6);
   wingCtx.beginPath();wingCtx.moveTo(x,a.y+18);wingCtx.lineTo(x,a.y+28);wingCtx.stroke();}
  wingCtx.strokeStyle='#cdd4c9';wingCtx.setLineDash([4,6]);
  wingCtx.beginPath();wingCtx.moveTo(a.x+6,a.y+h-10);wingCtx.lineTo(a.x+w-6,a.y+h*.5);wingCtx.stroke();wingCtx.setLineDash([]);
 }else if(area.kind==='inside'){
  wingCtx.strokeStyle='#d2d8ce';wingCtx.lineWidth=1;
  for(let i=1;i*14<h-14;i++){wingCtx.beginPath();wingCtx.moveTo(a.x+3,a.y+14+i*12);wingCtx.lineTo(a.x+w-3,a.y+14+i*12);wingCtx.stroke();}
 }else if(area.key==='gate'){
  wingCtx.strokeStyle='#c3c0a8';wingCtx.lineWidth=2;
  wingCtx.beginPath();wingCtx.moveTo(a.x+w*.3,a.y+h-6);wingCtx.lineTo(a.x+w*.3,a.y+14);wingCtx.lineTo(a.x+w*.7,a.y+14);wingCtx.lineTo(a.x+w*.7,a.y+h-6);wingCtx.stroke();
 }
 wingCtx.restore();
}

function wingWhere(scene     ,p     ){
 const area=scene.areas.find((a     )=>a.key===p.where)||scene.areas[0];
 const s=p.seed>>>0;
 return{x:area.x+2.5+((s%100)/100)*(area.w-5),y:area.y+(area.kind==='hills'?6:4.5)+(((s>>7)%100)/100)*(area.h-(area.kind==='hills'?9:6))};
}
function wingFigure(p     ,at     ,k     ,now     ){
 const s=p.seed>>>0;
 const colour=p.kind==='staff'?'#8a5f4a':p.kind==='operator'?'#3c6553':p.kind==='waiting'?'#8a7c52':p.kind==='continuation'?'#4f6d86':'#5d6a5c';
 const pt=wpx(at.x,at.y);const u=Math.max(3.4,k*.62);
 wingCtx.save();wingCtx.translate(pt.x,pt.y);wingCtx.fillStyle=colour;wingCtx.strokeStyle=colour;wingCtx.lineWidth=Math.max(1.3,k*.16);
 if(p.posture==='prone'){
  wingCtx.fillRect(-u*.2,-u*.3,u*2,u*.6);wingCtx.beginPath();wingCtx.arc(u*2.1,0,u*.34,0,Math.PI*2);wingCtx.fill();
 }else if(p.posture==='sit'){
  wingCtx.fillRect(-u*.35,-u*1.3,u*.7,u*1.1);wingCtx.beginPath();wingCtx.arc(0,-u*1.7,u*.38,0,Math.PI*2);wingCtx.fill();
 }else if(p.posture==='crouch'){
  wingCtx.fillRect(-u*.35,-u*1.1,u*.7,u*1);wingCtx.beginPath();wingCtx.arc(0,-u*1.5,u*.4,0,Math.PI*2);wingCtx.fill();
 }else{
  const stride=p.posture==='run'?Math.sin(now/150+s)*u*.7:p.posture==='march'?Math.sin(now/400+s)*u*.4:0;
  const sway=Math.sin(now/700+s%10)*.1;
  wingCtx.fillRect(-u*.32,-u*1.8+sway,u*.64,u*1.2);wingCtx.beginPath();wingCtx.arc(0,-u*2.1+sway,u*.4,0,Math.PI*2);wingCtx.fill();
  wingCtx.beginPath();wingCtx.moveTo(-stride*.5,-u*.6);wingCtx.lineTo(-stride,0);wingCtx.moveTo(stride*.5,-u*.6);wingCtx.lineTo(stride,0);wingCtx.stroke();
 }
 wingCtx.restore();
 at.screen={x:pt.x,y:pt.y,r:Math.max(6,k*.9)};
}
function drawWingPlan(now     ){
 if(!wingCtx||!wingScene)return;
 const k=wingScale();
 wingCtx.clearRect(0,0,WPLAN_W,WPLAN_H);
 wingCtx.fillStyle='#e0e5de';wingCtx.fillRect(0,0,WPLAN_W,WPLAN_H);
 for(const area of wingScene.areas){
  const a=wpx(area.x,area.y),w=area.w*k,h=area.h*k,tone=wtone(area);
  wingCtx.fillStyle=tone.fill;wingCtx.fillRect(a.x,a.y,w,h);
  wingCtx.strokeStyle=tone.line;wingCtx.lineWidth=area.kind==='inside'?1.5:1;
  if(area.kind!=='inside'&&area.kind!=='hills'&&area.kind!=='woods')wingCtx.setLineDash([4,4]);
  wingCtx.strokeRect(a.x,a.y,w,h);wingCtx.setLineDash([]);
  wingFeatures(area,k);
  wingCtx.fillStyle='#71858d';wingCtx.font='600 10px ui-monospace,monospace';wingCtx.textAlign='left';
  wingCtx.fillText(area.label.toUpperCase(),a.x+6,a.y+12);
 }
 for(const p of wingScene.people){
  const want=wingWhere(wingScene,p);let hold=wingPlaced.get(p.id);
  if(!hold){hold={x:want.x,y:want.y};wingPlaced.set(p.id,hold);}
  hold.x+=(want.x-hold.x)*.05;hold.y+=(want.y-hold.y)*.05;
  wingFigure(p,hold,k,now);
 }
 for(const id of [...wingPlaced.keys()])if(!wingScene.people.some((p     )=>p.id===id))wingPlaced.delete(id);
 if(wingHover){
  const hold=wingPlaced.get(wingHover.id);
  if(hold&&hold.screen){
   wingCtx.save();wingCtx.strokeStyle='#3c6553';wingCtx.lineWidth=1.4;
   wingCtx.beginPath();wingCtx.arc(hold.screen.x,hold.screen.y-k*.5,k*1.2,0,Math.PI*2);wingCtx.stroke();
   const label=wingHover.name+' — '+wingHover.doing;
   wingCtx.font='11px ui-monospace,monospace';const w=wingCtx.measureText(label).width+12;
   const lx=Math.min(WPLAN_W-w-4,Math.max(4,hold.screen.x-w/2)),ly=Math.max(16,hold.screen.y-k*3);
   wingCtx.fillStyle='#f7f9f6ee';wingCtx.fillRect(lx,ly-13,w,17);
   wingCtx.strokeStyle='#c3cfc8';wingCtx.strokeRect(lx,ly-13,w,17);
   wingCtx.fillStyle='#2f3f45';wingCtx.textAlign='left';wingCtx.fillText(label,lx+6,ly-1);
   wingCtx.restore();
  }
 }
}
function wingPersonAt(x     ,y     ){
 let best=null,near=16;
 for(const p of wingScene.people){const h=wingPlaced.get(p.id);if(!h||!h.screen)continue;
  const d=Math.hypot(h.screen.x-x,h.screen.y-y);if(d<near){near=d;best=p;}}
 return best;
}
function stopWingPlan(){if(wingRaf){cancelAnimationFrame(wingRaf);wingRaf=null;}wingCanvas=null;wingCtx=null;}
function renderWingPlan(host     ,c     ){
 wingScene=C.wingScene?C.wingScene(c):null;
 if(!wingScene||!wingScene.areas.length)return;
 let x1=0,y1=0;for(const a of wingScene.areas){x1=Math.max(x1,a.x+a.w);y1=Math.max(y1,a.y+a.h);}
 wingBounds={x0:0,y0:0,w:x1,h:y1};
 const wrap=el('div','so-wing-plan');
 wingCanvas=el('canvas','so-wing-canvas');wingCanvas.width=WPLAN_W;wingCanvas.height=WPLAN_H;
 wingCtx=wingCanvas.getContext('2d');
 wingCanvas.addEventListener('pointermove',(e     )=>{const r     =wingCanvas.getBoundingClientRect();
  wingHover=wingPersonAt((e.clientX-r.left)*WPLAN_W/r.width,(e.clientY-r.top)*WPLAN_H/r.height);
  wingCanvas.style.cursor=wingHover?'pointer':'default';});
 wingCanvas.addEventListener('pointerleave',()=>{wingHover=null;});
 wrap.append(wingCanvas);
 /* The Wing itself, on the battlefield (Headquarters 4.9, places-ui.js). */
 if(window.CinderPlaces){const go=el('button','so-back','WALK THE WING');go.title='The Wing on the ground: the hills, the house, the men on them';
  go.style.margin='8px 10px';go.onclick=()=>CinderPlaces.open('wing');host.append(go);}
 const cap=el('div','so-wing-cap');
 const line=wingScene.course?wingScene.course.name+' · week '+wingScene.course.week+' of '+wingScene.course.of+(wingScene.course.leg?' · '+wingScene.course.leg.toLowerCase():'')
  :wingScene.continuation?wingScene.continuation.name+' · '+(wingScene.continuation.module||'the school')
  :'No course on the ground this week.';
 cap.textContent=line;
 wrap.append(cap);
 host.append(wrap);
 if(!wingRaf){let t0=performance.now();const loop     =(now     )=>{if(!wingCtx){wingRaf=null;return;}drawWingPlan(now);wingRaf=requestAnimationFrame(loop);};wingRaf=requestAnimationFrame(loop);}
}

/* ---- the Wing: selection and the school, as they run (The Wing 4.8) --------------------------------------- */

/* One man on a course, with the last thing he did on it — his figures off the hill, not a mark. */
function wingManRow(m     ,extra      ){
 const row=el('div','so-wman');
 row.append(face(m,m.trade||'RIFLE',false,40,48));
 const col=el('div','so-wman-b');
 const head=el('div','so-wman-h');
 head.append(el('b',null,m.name));
 if(m.source==='line')head.append(el('span','so-tag',(m.from||'the company')));
 else if(m.from)head.append(el('span','so-tag',m.from));
 if(m.attempt>1)head.append(el('span','so-tag','attempt '+m.attempt));
 if(m.state&&m.state!=='ON')head.append(el('span','so-tag '+(m.state==='SELECTED'?'good':'bad'),m.state.toLowerCase()));
 col.append(head);
 const last=m.last&&m.last.line;
 if(last)col.append(el('p','so-wman-line',last));
 if(extra)col.append(extra);
 row.append(col);
 return row;
}

function renderWing(body     ,c     ){
 const sum=C.wingSummary?C.wingSummary(c):null;
 if(!sum){body.append(el('p','so-empty','There is no Wing yet.'));return;}
 /* The order for volunteers. */
 const head=el('div','so-det');
 head.append(el('h3',null,'The Wing'),
  el('p','so-sub',sum.operators+' operator'+(sum.operators===1?'':'s')+' across '+sum.detachments.length+' detachment'+(sum.detachments.length===1?'':'s')+
   '. Selection takes the men the depot measures to the standard and the men of the company who put their names down; most do not pass. The bar is where it was.'));
 const orders=el('div','so-wing-orders');
 orders.append(el('span','so-sub','Volunteers from the company:'));
 for(const key of ['all','nco','none']){
  const b=el('button',sum.release===key?'on':null,({all:'Every volunteer',nco:'Not section commanders',none:'Nobody'})[key]);
  b.onclick=()=>{C.wingSetRelease&&C.wingSetRelease(c,key);render();};
  orders.append(b);
 }
 head.append(orders);
 body.append(head);

 /* The grounds, as a plan: the men on the hills, in the woods, in the killing house, on the range. */
 renderWingPlan(body,c);

 /* The build-up, then the course running. */
 if(sum.buildup){
  const sec=el('div','so-wing-sec');
  const left=Math.max(0,sum.buildup.until-sum.week);
  sec.append(el('div','so-sec','THE BUILD-UP · '+sum.buildup.name),
   el('p','so-sub',sum.buildup.men.length+(sum.buildup.men.length===1?' man':' men')+' resting and getting fit — the hills in '+left+' week'+(left===1?'':'s')+'.'));
  for(const m of sum.buildup.men)sec.append(wingManRow(m));
  body.append(sec);
 }
 if(sum.course){
  const co=sum.course,leg=(co.events[co.events.length-1])||null;
  const sec=el('div','so-wing-sec');
  sec.append(el('div','so-sec',co.name.toUpperCase()+' · WEEK '+co.week+' OF '+co.of),
   el('p','so-sub',co.on+' of '+co.started+' still on it'+(leg?' — '+leg.label.toLowerCase():'')+'.'));
  /* This week's ground and weather, from the event. */
  if(leg&&leg.legs&&leg.legs.length){
   const wx=leg.legs.find((x     )=>x.weather);
   if(wx)sec.append(el('p','so-wing-wx','The day: '+wx.weather+'.'));
  }
  for(const m of co.men.filter((x     )=>x.state==='ON'||x.state==='SELECTED'))sec.append(wingManRow(m));
  const gone=co.men.filter((x     )=>x.state&&x.state!=='ON'&&x.state!=='SELECTED');
  if(gone.length)sec.append(el('p','so-sub',gone.length+' off the course this week: '+gone.map((x     )=>x.name+' ('+(x.state||'').toLowerCase()+')').join(', ')+'.'));
  body.append(sec);
 }
 if(sum.continuation){
  const k=sum.continuation,sec=el('div','so-wing-sec');
  sec.append(el('div','so-sec',k.name.toUpperCase()+' · THE SCHOOL · WEEK '+k.week+' OF '+k.of),
   el('p','so-sub','Selected, and learning the trade before they are badged.'));
  for(const m of k.men.filter((x     )=>x.state==='ON'))sec.append(wingManRow(m));
  body.append(sec);
 }
 if(!sum.buildup&&!sum.course&&!sum.continuation)body.append(el('p','so-empty','No course is running. '+(sum.lineOpen?'Volunteers and the depot’s invited men form the next one on the cycle.':'The company is not ashore yet: nobody leaves it for selection until it is.')));

 /* Who the line is offering. */
 const vols=C.wingVolunteers?C.wingVolunteers(c):[];
 if(sum.lineOpen){
  const sec=el('div','so-wing-sec');
  const forward=vols.filter((v     )=>v.forward);
  sec.append(el('div','so-sec','FROM THE LINE'),
   el('p','so-sub',forward.length?forward.length+' putting their names forward; hold a man back or send one against the order.':'Nobody of the company is forward for selection just now.'));
  for(const v of vols.slice(0,24)){
   const ctl=el('div','so-wing-ctl');
   const strong=el('span','so-sub','strength '+pct(v.strength)+(v.decorated?' · decorated':'')+(v.noted?' · noted at the depot':'')+(v.commands?' · commands a section':'')+(v.tired&&!v.forward?' · worn out':''));
   ctl.append(strong);
   const hold=el('button',v.ask==='hold'?'on':null,'HOLD');
   hold.onclick=()=>{C.wingAsk&&C.wingAsk(c,v.id,v.ask==='hold'?null:'hold');render();};
   const send=el('button',v.ask==='go'?'on':null,'SEND');
   send.onclick=()=>{C.wingAsk&&C.wingAsk(c,v.id,v.ask==='go'?null:'go');render();};
   ctl.append(hold,send);
   const row=el('div','so-wman');
   row.append(face({portraitKey:null,id:v.id,name:v.name},v.role,false,36,44));
   const col=el('div','so-wman-b');
   const h=el('div','so-wman-h');h.append(el('b',null,v.name),el('span','so-tag',v.role));
   if(v.forward)h.append(el('span','so-tag '+(v.released?'good':'bad'),v.released?'forward':'held by the order'));
   col.append(h,ctl);
   row.append(col);
   sec.append(row);
  }
  body.append(sec);
 }

 /* The last courses, and what came of them. */
 if(sum.history&&sum.history.length){
  const sec=el('div','so-wing-sec');
  sec.append(el('div','so-sec','RECENT COURSES'));
  for(const h of sum.history.slice(0,4)){
   const b=h.board;
   sec.append(el('p','so-wing-board',h.name+': '+b.selected+' of '+b.started+' selected.'));
   const sel=b.men.filter((m     )=>m.state==='SELECTED');
   for(const m of sel)sec.append(el('p','so-sub','· '+m.name+(m.reaction?' — '+m.reaction:'')));
  }
  body.append(sec);
 }
}

const HEADINGS     ={
 detachments:['The detachments','The men who passed selection, as they are: fit to go or mending, what each is good at and carries, every task each has been on, the task running now — and the men who are not here any more.'],
 wing:['The Wing','Selection, and the school after it: the hills, the woods, the killing house and the range, with the men on them this week — and who the depot and the company are putting forward. The bar has not moved.'],
 active:['On a task now','The task running this second, with the team on it as they are.'],
 wall:['The wall','The men who did not come back, and the men who served and left, with what they did.'],
 news:['Tasks and news','Every task the detachments have run, and what the program has done, week by week.']
};
function render(){
 const c=campaign();
 const body=q('#soBody');body.replaceChildren();
 /* The plan's animation loop is tied to the Wing tab being on screen: anything else leaves it. */
 if(tab!=='wing'||focus)stopWingPlan();
 /* The header follows the tab. */
 const h=HEADINGS[tab]||HEADINGS.detachments,ht=q('#soTitle'),hd=q('#soDesc');
 if(ht&&!focus)ht.textContent=h[0];if(hd&&!focus)hd.textContent=h[1];
 renderTabs(c);
 if(!c){body.append(el('p','so-empty','There is no campaign. The detachments are the depot’s, and the depot is the campaign’s.'));return;}
 if(focus){renderFile(body,c);return;}
 if(tab==='active')renderActive(body);
 else if(tab==='wing')renderWing(body,c);
 else if(tab==='wall')renderWall(body,c);
 else if(tab==='news')renderNews(body,c);
 else renderDetachments(body,c);
}
function open(which     ){
 if(which)tab=which;focus=null;
 if(window.CinderAcademyUI&&CinderAcademyUI.isOpen&&CinderAcademyUI.isOpen())CinderAcademyUI.close();
 if(window.CinderCampaignUI&&CinderCampaignUI.close)CinderCampaignUI.close();
 if(window.CinderPersonnelUI&&CinderPersonnelUI.isOpen&&CinderPersonnelUI.isOpen())CinderPersonnelUI.close();
 if(typeof paused!=='undefined'&&tab!=='active')paused=true;
 panel.classList.remove('hidden');
 render();
 clearInterval(timer);
 /* The task running now changes by the second. */
 timer=setInterval(()=>{
  if(panel.classList.contains('hidden')){clearInterval(timer);return;}
  const live     =!focus&&tab==='active'||focus&&focus.kind==='op'&&liveOperators().has(focus.id);
  if(!live)return;
  const b=q('#soBody'),top=b.scrollTop;render();b.scrollTop=top;
 },700);
 if(typeof sync==='function')sync();
}
function close(){panel.classList.add('hidden');clearInterval(timer);stopWingPlan();}
q('#soClose').onclick=close;
q('#soToDepot').onclick=()=>{close();window.CinderAcademyUI&&CinderAcademyUI.open('program');};
addEventListener('keydown',e=>{
 if(panel.classList.contains('hidden'))return;
 if(e.key==='Escape'){e.preventDefault();if(focus){focus=null;render();}else close();}
 e.stopImmediatePropagation();
},true);
window.CinderSpecOpsUI={open,close,render,isOpen:()=>!panel.classList.contains('hidden')};
})();
