/* GENERATED from src/cage-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Hunters 4.2 — the cage, on screen.

   Every man the hunters have brought off the field: his face, his name, how and where he was taken and by
   whom, how long he has been held, what he has told us (and nobody knows which half is true), how hostile he
   still is and how much he has come to trust the men who talk to him, what he can do — and, if he has said
   he will serve, what to do with him: the depot's next course, the company as a scout, the siege, a fight.
   Any man held can be exchanged for one of ours they hold, or released.

   In a campaign the cage's weeks are the campaign's; outside one it keeps its own, and A WEEK PASSES moves
   it on. captives.js decides everything; this draws it. */
(function(){
'use strict';
if(typeof document==='undefined')return;
const CC=()=>window.CinderCaptives;
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const SKILLS=['marksmanship','handling','acquisition','observation','discipline','fieldcraft','composure'];
const SHORT     ={marksmanship:'Marksmanship',handling:'Handling',acquisition:'Acquisition',observation:'Observation',discipline:'Fire discipline',fieldcraft:'Fieldcraft',composure:'Composure'};
const STATE     ={HELD:'Held',WILLING:'Will serve',ENROLLED:'At the depot',POSTED:'Posted to the company',EXCHANGED:'Exchanged',RELEASED:'Released',DIED:'Dead'};

const css=document.createElement('style');
css.textContent=`
#cageScreen{position:fixed;inset:0;z-index:1950;display:flex;align-items:center;justify-content:center;background:#26312cbb;backdrop-filter:blur(3px);padding:18px}
#cageScreen.hidden{display:none}
.cg-shell{display:flex;flex-direction:column;width:min(1240px,98vw);height:min(880px,95vh);background:#f7f9f6;border:1px solid #c3cfc8;border-radius:10px;
 box-shadow:0 22px 60px #1d2a2440;overflow:hidden;color:#2f3f45;font:12px/1.55 var(--ui-font,system-ui,sans-serif)}
.cg-head{display:flex;gap:16px;align-items:flex-start;padding:16px 20px 12px;border-bottom:1px solid #c3cfc8;background:linear-gradient(180deg,#f9fbf8,#eff3ef)}
.cg-head .t{flex:1}
.cg-eyebrow{font:9.5px/1.4 var(--ui-mono,ui-monospace,monospace);letter-spacing:.16em;color:#9aa9ae}
.cg-head h2{margin:2px 0 3px;font:600 20px/1.2 var(--ui-font,system-ui)}
.cg-head p{margin:0;font-size:11px;color:#6d818a;max-width:760px}
.cg-acts{display:flex;gap:7px;flex-wrap:wrap;justify-content:flex-end}
.cg-acts button,.cg-btn{font:600 10.5px/1 var(--ui-font,system-ui);letter-spacing:.07em;padding:8px 12px;border-radius:5px;cursor:pointer;border:1px solid #c3cfc8;background:#fff;color:#4d626b}
.cg-btn.go{background:#3c7fa0;border-color:#3c7fa0;color:#fff}
.cg-btn.grim{background:#7a4136;border-color:#7a4136;color:#fff}
.cg-btn:disabled{opacity:.4;cursor:default}
.cg-body{display:flex;flex:1;min-height:0}
.cg-list{flex:0 0 360px;overflow:auto;border-right:1px solid #c3cfc8;padding:8px}
.cg-man{display:flex;gap:9px;align-items:center;padding:7px;border:1px solid transparent;border-radius:6px;cursor:pointer}
.cg-man:hover{background:#eef2ee}
.cg-man.on{background:#dbe6d4;border-color:#b6c7ad}
.cg-man img{width:46px;height:54px;border-radius:5px;background:#dfe6df;flex:0 0 auto}
.cg-man b{display:block;font-size:12px}
.cg-man small{display:block;font-size:10px;color:#6d818a;line-height:1.35}
.cg-tag{display:inline-block;padding:1px 6px;border-radius:3px;font:600 9px/1.5 var(--ui-font,system-ui);letter-spacing:.08em;background:#e1e8e1;color:#4d626b;margin-right:4px}
.cg-tag.will{background:#d5ead8;color:#2f6a3d}.cg-tag.gone{background:#ececec;color:#8b9aa0}.cg-tag.dead{background:#ead5cf;color:#8a3a2c}
.cg-pick{margin-left:auto}
.cg-file{flex:1;overflow:auto;padding:14px 18px}
.cg-file h3{margin:0;font:600 18px/1.2 var(--ui-font,system-ui)}
.cg-file h4{margin:14px 0 5px;font:600 9.5px/1.3 var(--ui-font,system-ui);letter-spacing:.14em;color:#7d8b92}
.cg-top{display:flex;gap:14px;align-items:flex-start}
.cg-top img{width:104px;height:120px;border-radius:7px;background:#dfe6df}
.cg-meter{display:grid;grid-template-columns:120px 1fr 44px;gap:6px;align-items:center;font-size:11px;margin:3px 0}
.cg-meter span.bar{height:7px;border-radius:4px;background:#dfe6df;overflow:hidden}
.cg-meter span.bar i{display:block;height:100%;background:#5b8a6a}
.cg-meter span.bar.red i{background:#b0674f}
.cg-list2 li{margin:3px 0;color:#4d626b}
.cg-note{font-size:10.5px;color:#6d818a}
.cg-empty{padding:30px;color:#6d818a;font-size:13px;line-height:1.6}
.cg-foot{padding:8px 20px;border-top:1px solid #c3cfc8;background:#f1f4f0;font-size:10.5px;color:#6d818a;min-height:15px}
`;
document.head.append(css);

const screen=el('div','hidden');screen.id='cageScreen';
screen.innerHTML='<div class="cg-shell"><div class="cg-head"><div class="t"><span class="cg-eyebrow">THE CAGE / PRISONERS OF WAR</span><h2>The men we have taken alive.</h2>'+
 '<p id="cgStatus"></p></div><div class="cg-acts" id="cgActs"></div></div><div class="cg-body"><div class="cg-list" id="cgList"></div><div class="cg-file" id="cgFile"></div></div>'+
 '<div class="cg-foot" id="cgFoot"></div></div>';
document.body.append(screen);
const q=(s     )=>screen.querySelector(s);

let focus     =null;const picked=new Set();
function campaign(){return window.CinderCampaignUI&&CinderCampaignUI.campaign&&CinderCampaignUI.campaign();}
function faceOf(c     ,w     ,h     ){
 try{const f=CinderPortraits.features(c.portraitKey||c.id,{team:c.state==='POSTED'||c.state==='ENROLLED'?0:1,role:c.role||'RIFLE'});return CinderPortraitUI.render(f,'face',w,h,c.state==='DIED');}catch(e){return null;}
}
function foot(t     ){q('#cgFoot').textContent=t||'';}
function meter(box     ,label     ,v     ,red     ,text      ){
 const r=el('div','cg-meter');r.append(el('span',null,label));const b=el('span','bar'+(red?' red':''));const i=el('i');i.style.width=Math.round(Math.max(0,Math.min(1,v||0))*100)+'%';b.append(i);r.append(b,el('span',null,text!=null?text:Math.round((v||0)*100)+'%'));box.append(r);
}

function render(){
 const C=CC();if(!C)return;
 const s=C.store(),camp=campaign();
 const live=s.captives.filter((c     )=>c.state==='HELD'||c.state==='WILLING');
 q('#cgStatus').textContent=(s.captives.length?live.length+' held now, '+s.captives.length+' taken in all':'Nobody has been taken alive yet.')+' · '+
  (camp?'the cage keeps the campaign\'s weeks':'week '+s.week+' (outside a campaign the cage keeps its own weeks)')+'. '+
  'A man is taken by the hunters (HUNTERS on the field, THE MEN). Whether he will serve is his decision; how he is treated and talked to is ours.';
 const acts=q('#cgActs');acts.replaceChildren();
 if(!camp){const w=el('button',null,'A WEEK PASSES');w.title='Move the cage on a week: wounds mend, hostility eases, and some men decide.';w.onclick=()=>{const lines=C.week(s);C.commit();foot(lines.length?lines.join(' '):'A week passes in the cage.');render();};acts.append(w);}
 const willing=s.captives.filter((c     )=>c.state==='WILLING');
 const sel=[...picked].map(id=>s.captives.find((c     )=>c.id===id)).filter(c=>c&&c.state==='WILLING');
 const siege=el('button','cg-btn go','THE SIEGE ('+sel.length+')');siege.disabled=!sel.length;
 siege.title='Put the men ticked into the zombie siege as its survivors. What happens to them is real.';
 siege.onclick=()=>field(sel,'survival');
 const fight=el('button','cg-btn','A FIGHT ('+sel.length+')');fight.disabled=!sel.length;
 fight.title='Put the men ticked into a fight against a section or two of the other side.';
 fight.onclick=()=>field(sel,'skirmish');
 acts.append(siege,fight);
 const close=el('button',null,'RETURN');close.onclick=closeIt;acts.append(close);
 /* The list. */
 const list=q('#cgList');list.replaceChildren();
 if(!s.captives.length){list.append(el('div','cg-empty','The cage is empty. Hunt a man in a battle — he must be one the company has seen — and if the detachment brings him off, he is here, with his name, his face and everything he can do.'));}
 const order=['WILLING','HELD','ENROLLED','POSTED','EXCHANGED','RELEASED','DIED'];
 for(const c of s.captives.slice().sort((a     ,b     )=>order.indexOf(a.state)-order.indexOf(b.state))){
  const row     =el('div','cg-man'+(focus===c.id?' on':''));
  const src=faceOf(c,46,54);if(src){const i=el('img');i.src=src;row.append(i);}
  const t=el('div');t.append(el('b',null,c.name));
  const tag=el('span','cg-tag'+(c.state==='WILLING'?' will':c.state==='DIED'?' dead':['RELEASED','EXCHANGED'].includes(c.state)?' gone':''),STATE[c.state]||c.state);
  const sm=el('small');sm.append(tag,document.createTextNode((c.weeks||0)+' wk · taken '+(c.taken.how||'')));
  t.append(sm);row.append(t);
  if(c.state==='WILLING'){const cb=el('input','cg-pick');cb.type='checkbox';cb.checked=picked.has(c.id);cb.title='Tick to put him in the siege or a fight';
   cb.onclick=(e     )=>{e.stopPropagation();if(cb.checked)picked.add(c.id);else picked.delete(c.id);render();};row.append(cb);}
  row.onclick=()=>{focus=c.id;render();};
  list.append(row);
 }
 file(s.captives.find((c     )=>c.id===focus)||s.captives[0]||null,s,camp);
}
function file(c     ,s     ,camp     ){
 const box=q('#cgFile');box.replaceChildren();
 if(!c)return;
 focus=c.id;
 const C=CC();
 const top=el('div','cg-top');
 const src=faceOf(c,104,120);if(src){const i=el('img');i.src=src;top.append(i);}
 const t=el('div');
 t.append(el('span','cg-eyebrow',[STATE[c.state]||c.state,String(c.role||'').toLowerCase(),c.experience].filter(Boolean).join(' · ').toUpperCase()));
 t.append(el('h3',null,c.name));
 const bt=c.taken.battle;
 t.append(el('p','cg-note','Taken '+(c.taken.how||'')+(c.taken.by?' by '+c.taken.by:'')+(bt&&bt.place?', '+String(bt.place).toLowerCase():'')+(bt&&bt.night?', at night':'')+'. '+
  (c.serviceMonths?Math.round(c.serviceMonths)+' months in uniform'+(c.conscript?' — a conscript':''):'')+(c.taken.kills?'. He had put down '+c.taken.kills+' of ours.':'.')));
 if(c.wounds&&c.wounds.length)t.append(el('p','cg-note','Wounds mending: '+c.wounds.map((w     )=>w.region+' ('+Math.round(w.severity*100)+'%)').join(', ')+'.'));
 top.append(t);box.append(top);
 /* What can be done. */
 const acts=el('div','cg-acts');acts.style.justifyContent='flex-start';acts.style.marginTop='10px';
 const act=(label     ,cls     ,title     ,fn     ,dis      )=>{const b=el('button','cg-btn'+(cls?' '+cls:''),label);b.title=title;b.disabled=!!dis;b.onclick=fn;acts.append(b);};
 const held=c.state==='HELD'||c.state==='WILLING';
 act('INTERVIEW',null,'Sit down with him for an hour. Once a week. Rapport is the only lever there is.',()=>{const r=C.interview(s,c.id);C.commit();foot(r.error||c.name+': "'+r.said+'"');render();},!held||c.interviewedWeek===s.week);
 if(c.state==='WILLING'){
  act('TO THE DEPOT','go','Put him in for the depot\'s next course: measured and trained like anybody, with his own skills under it.',()=>{const r=C.enrol(s,camp,c.id);C.commit();if(!r.error&&camp&&window.CinderCampaign)try{CinderCampaign.save(camp);}catch(e){}foot(r.error||c.name+' waits for the next course at the depot.');render();},!camp);
  act('POST AS A SCOUT','go','Post him straight to the company as a scout: a man who knows how the other side works.',()=>{const r=C.post(s,camp,c.id);C.commit();if(!r.error&&camp&&window.CinderCampaign)try{CinderCampaign.save(camp);}catch(e){}foot(r.error||c.name+' is on the company\'s roll.');render();},!camp);
  act('THE SIEGE','go','Put him in the zombie siege as one of the survivors (tick others to send them with him). What happens to him is real.',()=>field([c,...[...picked].map(id=>s.captives.find((x     )=>x.id===id)).filter(x=>x&&x!==c&&x.state==='WILLING')],'survival'));
 }
 const ours=camp&&camp.roster?camp.roster.filter((m     )=>m.state==='CAPTURED'):[];
 act('EXCHANGE','grim',ours.length?'Exchange him, man for man, for '+ours[0].name+', whom they hold.':'They hold nobody of ours to exchange him for.',()=>{const r=C.exchange(s,camp,c.id,ours[0]&&ours[0].id);C.commit();if(!r.error&&camp&&window.CinderCampaign)try{CinderCampaign.save(camp);}catch(e){}foot(r.error||c.name+' exchanged for '+r.ours.name+'.');render();},!held||!ours.length);
 act('RELEASE','grim','Let him go.',()=>{if(!confirm('Release '+c.name+'? He goes home, and is gone from the cage.'))return;const r=C.release(s,c.id);C.commit();foot(r.error||c.name+' released.');render();},!held);
 box.append(acts);
 /* Where he stands. */
 if(held){
  box.append(el('h4',null,'WHERE HE STANDS'));
  meter(box,'Hostility',c.hostility,true);
  meter(box,'Rapport',c.rapport,false);
  box.append(el('p','cg-note',c.state==='WILLING'?'He has said he will serve.':c.dieHard&&c.saidNever?'He has said he will never serve, and means it.':
   'Whether he will serve is his decision. Conscripts and men with doubts turn more often; men treated well and talked to more often still.'+(c.lastChance!=null?' (Last week, about a '+Math.round(c.lastChance*100)+'% chance.)':'')));
 }
 /* What he can do — the skills he fought with. */
 if(c.skills){
  box.append(el('h4',null,'WHAT HE CAN DO'));
  for(const k of SKILLS)if(c.skills[k]!=null)meter(box,SHORT[k],c.skills[k],false);
  if(c.traits)box.append(el('p','cg-note','Temperament: composure '+Math.round(c.traits.composure*100)+'%, discipline '+Math.round(c.traits.discipline*100)+'%, caution '+Math.round(c.traits.caution*100)+'%, empathy '+Math.round(c.traits.empathy*100)+'%.'));
 }
 if(c.told&&c.told.length){
  box.append(el('h4',null,'WHAT HE HAS TOLD US'));
  const ul=el('ul','cg-list2');for(const x of c.told)ul.append(el('li',null,'Week '+x.week+': '+x.text));box.append(ul);
  box.append(el('p','cg-note','Some of it is true. Nobody here knows which.'));
 }
 if(c.fielded&&c.fielded.length){
  box.append(el('h4',null,'HIS FIGHTS FOR US'));
  const ul=el('ul','cg-list2');for(const x of c.fielded)ul.append(el('li',null,'Week '+x.week+' — '+(x.label||'A fight')+': '+(x.line||x.state)));box.append(ul);
 }
 box.append(el('h4',null,'HIS RECORD'));
 const ul=el('ul','cg-list2');for(const x of c.record.slice().reverse())ul.append(el('li',null,'Week '+x.week+': '+x.text));box.append(ul);
}
function field(list     ,mode     ){
 if(!list.length||!window.CinderFieldedUI)return;
 if(!confirm((mode==='survival'?'Put '+list.map((c     )=>c.name).join(', ')+' in the siege?':'Put '+list.map((c     )=>c.name).join(', ')+' into a fight?')+' Whatever happens to them there is real: a man killed is dead.'))return;
 const r=CinderFieldedUI.launch({label:mode==='survival'?'The siege':'A fight',mode,men:list.map((c     )=>({...CC().soldierOf(c),team:0})),from:'cage'});
 if(r&&r.error)foot(r.error);else picked.clear();
}
function open(id     ){if(id)focus=id;screen.classList.remove('hidden');render();}
function closeIt(){screen.classList.add('hidden');}
addEventListener('keydown',e=>{if(e.key==='Escape'&&!screen.classList.contains('hidden')){e.stopPropagation();closeIt();}},true);
window.CinderCageUI={open,close:closeIt,render};
})();
