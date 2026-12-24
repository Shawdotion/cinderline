/* GENERATED from src/ux-sections.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The section cards, as a readout of the fight.

   A card used to say "ALPHA · pioneer · 7": a name, a template and a head count. What a commander
   wants from a glance at his sections is different, and it is three things — what each one is
   doing, why, and whether it is in trouble. So each card now carries:

     WHAT   the drill it is in, in words: "Base of fire — firing", "Bounding — Bravo team moving",
            "Halted by contact", "In the dugouts under bombardment".
     WHY    the task and who gave it — your order, or the company plan — with the reason on hover.
     STATE  men standing against men it started with; how many are pinned; wounded; ammunition;
            and whether its leader can actually be reached on the net.

   Everything here is read from the simulation's own state: the section drill, its task, the net.
   Nothing is inferred for display that the section itself does not know. Presentation only. */
(function(root){
const TASK     ={
 MOVE:'Moving',ATTACK:'Attacking',SUPPORT:'Base of fire',DEFEND:'Holding',SECURE:'Securing',
 RESERVE:'Reserve',WITHDRAW:'Withdrawing',CLEAR:'Bombing along the trench'
};
const cap=(s     )=>s?s.charAt(0).toUpperCase()+s.slice(1).toLowerCase():'';

/* The task a section is working to: what its drill has, or, before it has picked it up, what is on
   the net for it. */
function taskOf(sec     ,node     ){return sec&&sec.task||node&&node.order&&node.order.task||null;}
function doing(key     ,sec     ,men     ,node     ){
 if(!men.length)return 'No one left standing';
 const t=taskOf(sec,node);
 if(!sec)return t?(TASK[t.type]||cap(t.type))+' — orders received':'Awaiting orders';
 const status=cap(sec.status||'');
 if(sec.drill==='BOUND'&&sec.bound){
  const moving=sec.bound.moving==='A'?'Alpha':'Bravo';
  return (t?TASK[t.type]||cap(t.type):'Moving')+' — bounding, '+moving+' team moving';
 }
 if(!t)return status||'Awaiting orders';
 /* a status that only repeats the task ("Moving — moving") says nothing more, so it is left off */
 const task=TASK[t.type]||cap(t.type);
 const pc=pace(sec),way=pc&&(pc.how==='overwatch'||pc.pace==='run')?(pc.how==='overwatch'?'in overwatch':'')+
  (pc.pace==='run'?(pc.how==='overwatch'?', ':'')+'at a run':''):'';
 const parts=[status&&status.toLowerCase()!==task.toLowerCase()?status.toLowerCase():'',way].filter(Boolean);
 return task+(parts.length?' — '+parts.join(', '):'');
}
/* (Pace 7.315) How its leader is moving it and why (pace.ts), while it is on the move to its task */
function pace(sec     ){return sec&&sec.pace&&sec.task&&sec.pace.task===sec.task.id&&sec.drill==='TRAVEL'?sec.pace:null;}
function why(sec     ,node     ){
 const t=taskOf(sec,node);
 if(!t)return 'No task';
 const by=t.by==='player'?'Your order':t.by==='company'?'Company plan':'';
 return (by?by+': ':'')+(t.reason||'').replace(/^Ordered: /,'');
}

/* One section as the card reads it, from the page's battle or one given. Quiet glass (glass.js) draws its ring from the
   same reading, so the card and the ring cannot disagree about a section, and test-glass can read a battle in node. */
/* (Already fought 7.407) the men by squad, gathered once for all the cards of a refresh: each card walked every man in the battle
   for its own (held 30 ms at most, since a man may be given another squad while the battle is held) */
const BY     ={sim:null,tick:-1,n:-1,at:-1,map:new Map           ()};
function menOf(s     ,key     )       {
 const t=performance.now();
 if(BY.sim!==s||BY.tick!==s.tick||BY.n!==s.units.length||!(t-BY.at<30)){
  BY.sim=s;BY.at=t;BY.tick=s.tick;BY.n=s.units.length;BY.map=new Map();
  for(const u of s.units)if(!u.zombie){const L=BY.map.get(u.squad);if(L)L.push(u);else BY.map.set(u.squad,[u]);}
 }
 return (BY.map.get(key)||[]).slice();
}
function read(key     ,s      ){
 s=s||(typeof sim!=='undefined'?sim:null);
 if(!s||!s.squads)return null;
 const squad=s.squads.find((q     )=>q.key===key);
 /* (Word of command 7.380) red's too, when red is the player's or he is watching */
 if(!squad||squad.team&&!(s.playerHolds?s.playerHolds(squad.team)||!!s.autoplay:false))return null;
 const sec=s.sectionAI&&s.sectionAI[key];
 const all=menOf(s,key);
 const men=all.filter((u     )=>u.alive&&!u.editorRemoved||s.embarked&&s.embarked(u));
 const initial=Math.max(1,squad.initial||all.length);
 const pinned=men.filter((u     )=>u.pinned||u.suppression>.7).length;
 const wounded=all.filter((u     )=>!u.dead&&u.incapacitated).length;
 const low=men.filter((u     )=>u.ammoState==='RED'||u.ammoState==='BLACK').length;
 const node=s.commandNet&&s.commandNet.squads[key];
 const leader=node&&s.units[node.leader];
 const reins=s.reinsOf?s.reinsOf(key,squad.team):'player';
 /* A drone crew (Drone Crews 4.7) says what it is doing and what it has left, and is called by its callsign. */
 const crew=s.crewCard?s.crewCard(key):null;
 const lost=!!(node&&node.link==='lost'&&leader&&leader.alive);
 const half=Math.ceil(men.length/2);
 return {key,squad,sec,all,men,initial,pinned,wounded,low,node,leader,reins,crew,lost,
  what:crew?crew.doing:doing(key,sec,men,node),why:crew?crew.why:why(sec,node),
  trouble:!!(pinned>=half||sec&&/FAILED|LEADER DOWN|BLOCKED/.test(sec.status||'')||lost),
  busy:!!(sec&&/CONTACT|ASSAULT|BOMBARD|BREAKING|CROSSING/.test(sec.status||''))};
}
root.CinderSections={read,doing,why};

if(typeof document==='undefined')return;
const css=document.createElement('style');
css.textContent=`
.unit-card[data-squad]{flex-direction:column!important;align-items:stretch!important;gap:3px!important;min-width:150px}
.unit-card[data-squad] .sx-head{display:flex;align-items:center;gap:6px;justify-content:space-between}
.unit-card[data-squad] .sx-reins{font:600 8px/1 ui-monospace,monospace;letter-spacing:.1em;padding:2px 4px;border-radius:2px;border:1px solid currentColor;opacity:.7}
.unit-card[data-squad] .sx-reins.auto{color:#4f7a5d}.unit-card[data-squad] .sx-reins.player{color:#3f6f8f}
.unit-card[data-squad] .sx-doing{font:600 10px/1.25 ui-sans-serif,system-ui;color:inherit;white-space:normal;min-height:25px}
.unit-card[data-squad] .sx-why{font:400 9px/1.25 ui-sans-serif,system-ui;opacity:.65;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.unit-card[data-squad] .sx-state{display:flex;gap:5px;align-items:center;font:600 8px/1 ui-monospace,monospace;letter-spacing:.04em}
.unit-card[data-squad] .sx-bar{flex:1;height:4px;background:#8882;border-radius:2px;overflow:hidden;min-width:28px}
.unit-card[data-squad] .sx-bar i{display:block;height:100%;background:#4f7a5d}
.unit-card[data-squad] .sx-flag{padding:1px 3px;border-radius:2px}
.unit-card[data-squad] .sx-flag.bad{background:#b0503f;color:#fff}.unit-card[data-squad] .sx-flag.warn{background:#c89a3c;color:#1d1d1d}
.unit-card[data-squad] .sx-crowds{font:400 9px/1.25 ui-sans-serif,system-ui;opacity:.8;white-space:normal}.unit-card[data-squad] .sx-crowds:empty{display:none}
.unit-card[data-squad].sx-trouble{box-shadow:inset 3px 0 0 #b0503f}
.unit-card[data-squad].sx-busy{box-shadow:inset 3px 0 0 #c89a3c}`;
document.head.append(css);

function enhance(card     ){
 if(card.dataset.sx)return;
 card.dataset.sx='1';
 const key=card.dataset.squad;
 card.innerHTML='<div class="sx-head"><strong>'+key+'</strong><span class="sx-reins"></span><span class="roster-count"></span></div>'+
  '<div class="sx-doing"></div><div class="sx-why"></div><div class="sx-crowds"></div>'+
  '<div class="sx-state"><span class="sx-bar"><i></i></span><span class="sx-pin"></span><span class="sx-wnd"></span><span class="sx-ammo"></span><span class="sx-net"></span></div>';
}

function update(){
 if(typeof sim==='undefined'||!sim||!sim.squads)return;
 for(const card of (document.querySelectorAll('.unit-card[data-squad]')       )){
  const key=card.dataset.squad;
  const r=read(key);
  if(!r)continue;
  enhance(card);
  const {sec,men,initial,pinned,wounded,low,node,leader,reins,crew,lost}=r;
  card.querySelector('.sx-reins') .textContent=reins==='auto'?'AUTO':'MINE';
  card.querySelector('.sx-reins') .className='sx-reins '+reins;
  card.querySelector('.roster-count') .textContent=men.length+'/'+initial;
  if(crew){card.querySelector('.sx-head strong') .textContent=crew.call;}
  card.querySelector('.sx-doing') .textContent=r.what;
  card.querySelector('.sx-why') .textContent=r.why;
  /* Stage 2 (V2, request i-v2): what the section's leader makes of the crowds before it, as he counts them (the draw
     layers' card lines: "a crowd of about 200, north, coming"), at most three. With no store there are none. */
  const DL=typeof CinderSim!=='undefined'&&CinderSim.Simulation&&CinderSim.Simulation.drawLayers;
  const cl=DL&&leader&&leader.alive?DL.cardLines(sim,leader.id).slice(0,3):[];
  card.querySelector('.sx-crowds') .textContent=cl.join(' · ');
  (card.querySelector('.sx-bar i')       ) .style.width=Math.round(100*men.length/initial)+'%';
  const flag=(sel     ,n     ,label     ,kind     )=>{const e=card.querySelector(sel);e.textContent=n?label:'';e.className=sel.slice(1)+(n?' sx-flag '+kind:'');};
  flag('.sx-pin',pinned,pinned+' PINNED',pinned>=Math.ceil(men.length/2)?'bad':'warn');
  flag('.sx-wnd',wounded,wounded+' WND','warn');
  flag('.sx-ammo',low,low>=Math.ceil(men.length/2)?'AMMO LOW':low+' LOW AMMO',low>=Math.ceil(men.length/2)?'bad':'warn');
  flag('.sx-net',lost?1:0,'NO COMMS','bad');
  card.classList.toggle('sx-trouble',r.trouble);card.classList.toggle('sx-busy',!r.trouble&&r.busy);
  card.title=[key+' — '+doing(key,sec,men,node),why(sec,node),pace(sec)?pace(sec).why:'',
   leader?(leader.alive?'Led by '+(leader.person?.name||'section commander')+(node.link&&node.link!=='lost'?' · on the net ('+node.link+')':' · not on the net'):'Leader down'):'',
   (()=>{const t=taskOf(sec,node);return t&&t.by==='player'&&t.holdUntil?'Handed back to its commander in '+Math.max(0,Math.ceil(t.holdUntil-sim.time))+' s':'';})()].filter(Boolean).join('\n');
 }
}
setInterval(update,400);
})(typeof globalThis!=='undefined'?globalThis:this);
