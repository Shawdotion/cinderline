/* GENERATED from src/trades-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Three trades 7.6 — the screen (mode-trades.js, trades.js). Browser only; composition only: it builds S.settings through
   S.tradesSettings and launches as Lift after lift does (launchOperation), so a battle in the page and one headless with
   the same spec and seed are the same battle.

   THE SCREEN: the three missions, each with the trade it is for first and the others beside it (the same job done by men
   trained for another, which is the comparison); the trades themselves, their schools and what each is good at; every
   detail (the town's temper for the rescue, the light, the weather, the seed).

   IN THE BATTLE: the panel beside it, by mission: for the rescue the crew one by one (on their feet, down, aboard; their
   blood), the aircraft and the team; for the reconnaissance the hide, each report and what it got, the pump man; for the
   seizure the jump, each objective and the company. The last of what happened, and at the end the verdict and the cost.
   Cameras over the places that matter. Presentation only: nothing here is read by the battle. */
(function(){
'use strict';
if(typeof document==='undefined'||typeof launchOperation!=='function')return;
const SIM=window.CinderSim&&CinderSim.Simulation;
if(!SIM||!SIM.tradesSettings||!SIM.trades)return;
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const q=(id     )     =>document.getElementById(id);
const mm=(t     )=>{t=Math.max(0,Math.round(t));return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');};
const css=`
#trScreen{position:fixed;inset:0;z-index:9000;display:none;overflow:auto;background:rgba(232,236,233,.97);color:var(--ui-ink,#24343b);font:12px/1.4 var(--ui-font,system-ui)}
#trScreen .tr-in{max-width:1120px;margin:0 auto;padding:18px 18px 40px}
#trScreen h2{margin:0;font:700 18px/1.2 var(--ui-font,system-ui);letter-spacing:.06em}
#trScreen .tr-sub{margin:4px 0 0;color:var(--ui-ink-2,#4d626b);max-width:900px}
#trScreen .tr-head{display:flex;gap:12px;align-items:flex-start;justify-content:space-between}
#trScreen .tr-g{margin:16px 0 6px;font:600 10px/1 var(--ui-mono,monospace);letter-spacing:.14em;color:var(--ui-ink-3,#71858d)}
#trScreen .tr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:8px}
#trScreen .tr-card{display:flex;flex-direction:column;gap:6px;padding:10px 11px;border:1px solid var(--ui-line-soft,#d8e0da);border-radius:6px;background:#fff;text-align:left}
#trScreen .tr-card b{font-size:12px}#trScreen .tr-card p{margin:0;color:var(--ui-ink-2,#4d626b)}
#trScreen .tr-kind{font:700 9px/1 var(--ui-mono,monospace);letter-spacing:.12em;color:var(--ui-ink-3,#71858d)}
#trScreen .tr-who{display:flex;flex-wrap:wrap;gap:4px}
#trScreen .tr-who button{padding:5px 8px;border:1px solid var(--ui-line,#c3cfc8);border-radius:4px;background:var(--ui-bg,#f3f6f4);cursor:pointer;font:600 10px/1 var(--ui-font,system-ui);letter-spacing:.05em}
#trScreen .tr-who button.own{background:var(--ui-accent,#5c7d52);border-color:var(--ui-accent,#5c7d52);color:#fff}
#trScreen .tr-who button:hover{border-color:var(--ui-accent,#5c7d52)}
#trScreen .tr-skill{display:grid;grid-template-columns:96px 1fr 30px;gap:4px;align-items:center;font-size:10px;color:var(--ui-ink-2,#4d626b)}
#trScreen .tr-bar{height:6px;border-radius:3px;background:#e3e8e5;overflow:hidden}#trScreen .tr-bar i{display:block;height:100%;background:#7f9a72}
#trScreen .tr-schools{font-size:10px;color:var(--ui-ink-2,#56686f)}
#trScreen .tr-form{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#trScreen .tr-col{padding:10px;border:1px solid var(--ui-line-soft,#d8e0da);border-radius:6px;background:#fff}
#trScreen label{display:flex;justify-content:space-between;gap:8px;align-items:center;margin:4px 0}
#trScreen select,#trScreen input[type=number]{flex:0 0 58%;min-width:0;font:inherit;padding:2px 4px}
#trScreen button.tr-go{padding:8px 18px;border:0;border-radius:4px;background:var(--ui-accent,#5c7d52);color:#fff;font:700 11px/1 var(--ui-font,system-ui);letter-spacing:.1em;cursor:pointer}
#trScreen button.tr-x,#trTally button{padding:5px 10px;border:1px solid var(--ui-line,#c3cfc8);border-radius:4px;background:var(--ui-bg,#f3f6f4);cursor:pointer;font:600 10px/1 var(--ui-font,system-ui);letter-spacing:.06em}
#trTally{position:fixed;right:10px;top:64px;z-index:8400;display:none;width:min(430px,46vw);max-height:80vh;overflow:auto;padding:8px 9px;border:1px solid var(--ui-line,#c3cfc8);border-radius:6px;background:rgba(247,249,248,.94);font:11px/1.35 var(--ui-font,system-ui);color:var(--ui-ink,#24343b)}
#trTally h3{margin:0 0 2px;font:700 12px/1.2 var(--ui-font,system-ui);letter-spacing:.08em}
#trTally .tr-top{display:flex;flex-wrap:wrap;gap:4px 10px;margin:2px 0 6px;font:600 10px/1.3 var(--ui-mono,monospace);color:var(--ui-ink-2,#4d626b)}
#trTally .tr-verdict{margin:6px 0;padding:6px;border-radius:4px;background:#e2efe0;font-weight:700}
#trTally .tr-verdict.bad{background:#f3e0d8}#trTally .tr-verdict.mid{background:#f6eccf}
#trTally table{width:100%;border-collapse:collapse}#trTally td{padding:1px 3px;vertical-align:top;border-top:1px solid #e3e8e5}
#trTally .why{color:var(--ui-ink-2,#56686f);font-size:10px}
#trTally .tr-ev{margin:2px 0;color:var(--ui-ink-2,#4d626b)}
#trTally .tr-row{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0 2px}
#trTally .tr-side{margin:6px 0 2px;font:700 10px/1.2 var(--ui-mono,monospace);letter-spacing:.1em;color:var(--ui-ink-3,#71858d)}
#trTally .tr-st{font:700 9px/1 var(--ui-mono,monospace);letter-spacing:.08em;padding:2px 4px;border-radius:3px;background:#e9edea}
#trTally .tr-st.bad{background:#f3e0d8;color:#7a3b21}#trTally .tr-st.ok{background:#e2efe0;color:#2f5a28}#trTally .tr-st.mid{background:#f6eccf;color:#6b5418}`;
const style=el('style');style.textContent=css;document.head.append(style);

const MISSIONS=SIM.tradesMissionList;
const T=SIM.trades,ORDER=SIM.tradeOrder;
const SKILL     ={marksmanship:'Marksmanship',handling:'Handling',acquisition:'Acquisition',observation:'Observation',discipline:'Fire discipline',fieldcraft:'Fieldcraft',composure:'Composure'};
const CONTACT     ={shield:'stands over its patients; fights only what it cannot go round',break:'breaks contact; attacks only what it cannot go round',close:'closes with what it meets',drill:'the section\'s drill: attacks when it has the men for it'};
const WEIGHT     ={light:'LIGHT',tactical:'TACTICAL',heavy:'HEAVY'};
const REC={seed:null,spec:null};
let screen     =null,tally     =null,lastDraw=-1;

function build(){
 screen=el('div');screen.id='trScreen';
 const inn=el('div','tr-in');screen.append(inn);
 const head=el('div','tr-head');
 const t=el('div');t.append(el('h2',null,'THREE TRADES'),el('p','tr-sub',
  'Pararescue, SEALs and Rangers are three different answers to three different questions, and line infantry is the measure of all three. '+
  'A pararescueman is a paramedic who can get to you; a SEAL is one of a few men doing a hard thing quietly, a long way from help; a Ranger is light infantry drilled until the drills are reflex. '+
  'Each mission below is the job one of them is for, on the airfield of Over the river. Send the trade it is for, or send another and see what its training does with a job that is not its own. '+
  'The difference is only in what the men know, what they carry and what they are for: the same rifles, the same bodies, the same bullets. Nothing is scripted after the start.'));
 const x=el('button','tr-x','CLOSE');x.onclick=close;head.append(t,x);inn.append(head);
 inn.append(el('div','tr-g','THE MISSIONS'));
 const grid=el('div','tr-grid');
 for(const m of MISSIONS){
  const c=el('div','tr-card');
  c.append(el('span','tr-kind',WEIGHT[m.weight]+' · '+m.kind.toUpperCase()),el('b',null,m.title),el('p',null,m.line));
  const who=el('div','tr-who');
  for(const k of m.trades){const b=el('button',k===m.trade?'own':null,(T[k].label).toUpperCase()+(k===m.trade?' (ITS TRADE)':''));b.onclick=()=>{close();launch(freshSeed(),{mission:m.key,trade:k});};who.append(b);}
  c.append(who);grid.append(c);
 }
 inn.append(grid);
 inn.append(el('div','tr-g','THE TRADES'));
 const tg=el('div','tr-grid');
 for(const k of ORDER){
  const C=SIM.tradeCard(k);if(!C)continue;
  const c=el('div','tr-card');
  c.append(el('span','tr-kind',C.unit.toUpperCase()+' · '+Math.round(C.weeks)+' WEEKS OF SCHOOL'),el('b',null,C.label),el('p',null,C.line));
  for(const s in SKILL){const r=el('div','tr-skill'),bar=el('div','tr-bar'),i=el('i');i.style.width=Math.round(C.skills[s]*100)+'%';bar.append(i);r.append(el('span',null,SKILL[s]),bar,el('span',null,Math.round(C.skills[s]*100)));c.append(r);}
  c.append(el('p','tr-schools','Every man: '+C.all+'. Its medic: '+C.medic+'. On contact it '+CONTACT[C.contact]+'.'));
  c.append(el('p','tr-schools',C.schools.map(([n,w]     )=>n+' '+w+' wk').join(' · ')));
  tg.append(c);
 }
 inn.append(tg);
 inn.append(el('div','tr-g','EVERY DETAIL'));
 const form=el('div','tr-form'),c1=el('div','tr-col'),c2=el('div','tr-col');
 const sel=(id     ,label     ,opts     ,pick     )=>{const l=el('label');l.append(el('span',null,label));const s=el('select');s.id=id;s.innerHTML=Object.entries(opts).map(([k,v])=>'<option value="'+k+'"'+(k===pick?' selected':'')+'>'+v+'</option>').join('');l.append(s);return l;};
 const num=(id     ,label     ,v     ,min     ,max     )=>{const l=el('label');l.append(el('span',null,label));const i=el('input');i.type='number';i.id=id;i.value=v;i.min=min;i.max=max;l.append(i);return l;};
 c1.append(sel('trMission','The mission',Object.fromEntries(MISSIONS.map((m     )=>[m.key,m.title+' ('+m.kind.toLowerCase()+')'])),'jolly'),
  sel('trTrade','Who goes',Object.fromEntries(ORDER.map((k     )=>[k,T[k].label])),'pj'),
  sel('trTown','The town (the rescue)',{quiet:'Quiet: two groups',roused:'Roused: four',swarming:'Swarming: six'},'roused'));
 c2.append(sel('trTime','Light',{'':'The mission\'s own',day:'Day',dusk:'Dusk',night:'Night'},''),sel('trWeather','Weather',{CLEAR:'Clear',RAIN:'Rain',FOG:'Fog'},'CLEAR'),num('trSeed','Seed (blank: new)','',1,999999999));
 form.append(c1,c2);inn.append(form);
 const go=el('button','tr-go','GO');go.onclick=()=>{const seed=+q('trSeed') .value||freshSeed();close();launch(seed,specOf());};
 const row=el('div','tr-row');row.style.marginTop='10px';row.append(go);inn.append(row);
 document.body.append(screen);
 tally=el('div');tally.id='trTally';document.body.append(tally);
}
function specOf(){const s     ={mission:q('trMission') .value,trade:q('trTrade') .value,town:q('trTown') .value,weather:q('trWeather') .value};if(q('trTime') .value)s.timeOfDay=q('trTime') .value;return s;}
function freshSeed(){return typeof window.freshSeed==='function'?window.freshSeed():(Math.random()*1e8|0)+1;}
function open(){if(!screen)build();screen.style.display='block';}
function close(){if(screen)screen.style.display='none';}
function launch(seed     ,spec     ){
 const ov=SIM.tradesSettings(spec);ov.trades.seed=seed;
 REC.seed=seed;REC.spec=spec;
 launchOperation(seed,true,ov);
 frame(spec.mission==='watch'?'hide':spec.mission==='rhino'?'runway':'wreck');
}

/* ---- the cameras ---- */
function viewOf(where     ){
 const M=sim.trades;if(!M)return{x:1100,y:650,z:1.4};
 if(where==='wreck'&&M.jolly)return{x:M.jolly.crash.x,y:M.jolly.crash.y,z:4};
 if(where==='landing'&&M.jolly)return{x:M.jolly.lz.x,y:M.jolly.lz.y,z:4};
 if(where==='town')return{x:900,y:1180,z:2};
 if(where==='hide'&&M.watch&&M.watch.hide)return{x:M.watch.hide.x,y:M.watch.hide.y,z:4.5};
 if(where==='posts')return{x:1640,y:640,z:3};
 if(where==='boat'&&M.watch)return{x:2044,y:690,z:3.5};
 if(where==='runway')return{x:1100,y:450,z:1.2};
 const o=M.rhino&&M.rhino.objectives.find((x     )=>x.key===where);if(o)return{x:o.at.x,y:o.at.y,z:2.8};
 if(where==='ccp'&&M.rhino)return{x:1180,y:600,z:3};
 if(where==='road')return{x:880,y:880,z:2.4};
 return{x:1100,y:650,z:1.4};
}
function frame(where     ){
 try{
  if(window.CinderFreeCam&&CinderFreeCam.active())CinderFreeCam.exit();
  if(window.CinderPOV&&CinderPOV.active&&CinderPOV.active())CinderPOV.exit();
  const at=viewOf(where);
  zoom=at.z;rotation=.6;pan={x:0,y:0};const p=project(at.x,at.y,0);pan={x:W/2-p.x,y:(window.innerHeight-95)/2-p.y};
 }catch(e){}
}

/* ---- the panel ---- */
const AIR     ={ENROUTE:'flying',APPROACH:'coming in',LANDED:'on the ground',UNLOADING:'team out',BOARDING:'loading',LIFTING:'lifting',HOLDING:'waiting',ORBIT:'circling',FALLING:'going down',DOWN:'DOWN',GONE:'away',WAITING:'holding over the far bank'};
const nameOf=(u     )=>(sim.ensurePerson&&sim.ensurePerson(u)?.name)||'a man';
function state(u     ){return u.dead?['DEAD','bad']:u.aboardHost?['ABOARD','ok']:u.incapacitated||!u.alive?['DOWN','bad']:u.wounds&&u.wounds.length?['HURT','mid']:['UP','ok'];}
function men(table     ,list     ,extra     ){
 for(const u of list){const tr=el('tr'),[s,c]=state(u);
  const a=el('td');a.append(el('b',null,nameOf(u)));
  const b=el('td');b.append(el('span','tr-st '+c,s));
  tr.append(a,b,el('td','why',(extra?extra(u)+' · ':'')+'blood '+Math.round(u.vitals.blood*100)+'%'+(u.tradeTransfusion?' · whole blood running in':'')+(u.intent&&!u.dead&&!u.aboardHost?' · '+u.intent:'')));table.append(tr);}
}
function drawTally(){
 let M=null;try{M=sim&&sim.scenario==='trades'&&sim.trades;}catch(e){}
 if(!M){if(tally)tally.style.display='none';return;}
 if(sim.time===lastDraw&&!sim.result)return;lastDraw=sim.time;
 const Mi=MISSIONS.find((m     )=>m.key===M.mission),Tr=T[M.trade];
 tally.style.display='block';tally.textContent='';
 tally.append(el('h3',null,Mi.title.toUpperCase()+' · '+Tr.label.toUpperCase()));
 /* The morning: NIGHTWATCH's own clock beside the battle's (it shows when the tally is folded, too) */
 const night=M.mission==='watch'&&SIM.morningModel&&SIM.morningModel.on===true&&M.watch.book&&SIM.morningClock;
 const top=el('div','tr-top');top.append(el('span',null,mm(sim.time)));if(night)top.append(el('span',null,SIM.morningClock(sim.time)+' LOCAL'));
 top.append(el('span',null,Mi.kind.toUpperCase()),el('span',null,Tr.unit));tally.append(top);
 if(sim.result&&M.tally){const v=el('div','tr-verdict'+(sim.result==='VICTORY'?'':sim.result==='DRAW'?' mid':' bad'));v.textContent=M.tally.why+'.';tally.append(v);}
 const row=el('div','tr-row');
 const b=(t     ,f     ,tip      )=>{const x=el('button',null,t);x.onclick=f;if(tip)x.title=tip;row.append(x);};
 if(M.mission==='jolly'){
  const J=M.jolly;
  tally.append(el('div','tr-side','DAGGER 21\'S CREW'));
  const t1=el('table');men(t1,sim.units.filter((u     )=>u.tradeSurvivor),(u     )=>u.tradeJob);tally.append(t1);
  tally.append(el('div','tr-side','THE AIRCRAFT'));
  const t2=el('table');
  for(const id of [J.low,J.high]){const h=sim.rotorById(id);if(!h)continue;const tr=el('tr');tr.append(Object.assign(el('td'),{innerHTML:'<b>'+h.callsign+'</b>'}),el('td','why',(AIR[h.state]||h.state)+(h.men.length?' · '+h.men.length+' aboard':'')+(h.hitsTaken?' · hit '+h.hitsTaken+'×':'')+(h.fire>0?' · ON FIRE':'')));t2.append(tr);}
  tally.append(t2);
  const team=sim.units.filter((u     )=>u.tradeJob==='rescue');
  tally.append(el('div','tr-side','THE RESCUE · '+team.filter((u     )=>u.alive&&!u.incapacitated&&!u.aboardHost).length+' ON THE GROUND · '+team.filter((u     )=>u.dead).length+' DEAD · '+(M.units||0)+' UNITS OF BLOOD GIVEN'));
  b('THE WRECK',()=>frame('wreck'));b('THE LANDING',()=>frame('landing'));b('THE TOWN',()=>frame('town'));
 }else if(M.mission==='watch'){
  const W=M.watch,R=W.reports[W.reports.length-1];
  const away=night&&W.night!=null;
  tally.append(el('div','tr-side','THE TEAM · '+(away?'AWAY BY BOAT · '+(W.morningAt!=null?'THE NIGHT IS OVER':'THE NIGHT RUNS ON'):W.phase==='IN'?'GOING IN':W.phase==='WATCH'?'WATCHING':W.phase==='OUT'?'GOING OUT UNSEEN':W.phase==='BREAK'?'BREAKING CONTACT':W.phase)));
  if(away&&W.verdict&&!sim.result)tally.append(el('div','why','Its verdict at the boat: '+W.verdict.why+'.'));
  const t1=el('table');men(t1,sim.units.filter((u     )=>u.squad===W.key),(u     )=>u.tradeRole.toLowerCase());tally.append(t1);
  /* (eyes is the hide's score for the posts' lines on it, not a count of posts) */
  if(W.hideRead)tally.append(el('div','why','The hide: '+Math.round(W.hideRead.track)+' m from the pump man\'s track; the posts\' lines on it '+(+W.hideRead.eyes).toFixed(1)+'; the leader\'s fieldcraft '+Math.round(W.hideRead.craft*100)+'.'));
  tally.append(el('div','tr-side','THE REPORT · '+W.reports.length+' SENT'+(R?' · '+Math.round(R.share*100)+'% OF THE GUARD':'')));
  if(R){const t2=el('table');for(const k in R.posts){const p=R.posts[k],tr=el('tr');tr.append(Object.assign(el('td'),{innerHTML:'<b>the '+k+'</b>'}),el('td','why',p.seen+' of '+p.of+' men seen'+(p.guns?' · '+p.guns+' crew-served':'')));t2.append(tr);}tally.append(t2);}
  const k0=W.keeper;tally.append(el('div','why','The pump man: '+(({HOME:'at the fuel farm',OUT:'on his way to the intake',INTAKE:'at the river intake',BACK:'on his way back',TELL:'running to the post',TOLD:'has told the post',HELD:'held by the team',TIED:'tied in the woods',
   FREE:'free of the cuffs, making for the post',FOUND:'found, walking back with the search',IN:'at the post, telling it'}       )[k0&&k0.state]||'—')+(W.choice?' · the team '+(W.choice==='detain'?'held him':'let him go'):'')+
   (night&&k0&&k0.due&&(k0.state==='HELD'||k0.state==='TIED')?' · expected back by '+SIM.morningClock(k0.due):'')+(night&&k0&&k0.shouting&&k0.state==='TIED'?' · shouting':'')));
  /* The morning: the guard's book, what it knows of the team, each beside the truth */
  if(night&&W.book.length){
   tally.append(el('div','tr-side','THE GUARD\'S BOOK · '+W.book.length+(W.book.length===1?' ENTRY':' ENTRIES')));
   const tb=el('table');
   for(const e of W.book){const tr=el('tr');
    tr.append(Object.assign(el('td'),{innerHTML:'<b>'+e.clock+'</b>'}),el('td','why',e.words+(e.how==='missing'?' · he lies '+e.err+' m from there':(e.n!=null?' · truth '+e.nTrue+' men, ':' · ')+e.err+' m off')));tb.append(tr);}
   tally.append(tb);
  }
  if(W.compromisedAt!=null)tally.append(el('div','tr-verdict bad','SEEN at '+mm(W.compromisedAt)+': '+W.compromisedBy));
  b('THE HIDE',()=>frame('hide'));b('THE POSTS',()=>frame('posts'));b('THE BOAT',()=>frame('boat'));
  /* The next night: HARD LANDING on the same airfield, the Rangers jumping into what the guard now believes (its book) */
  if(sim.result&&night&&SIM.nextNightModel&&SIM.nextNightModel.on===true)b('THE NEXT NIGHT →',()=>{
   const book=(W.book||[]).map((e     )=>({how:e.how,clock:e.clock,n:e.n,nHigh:e.nHigh,at:{x:e.at.x,y:e.at.y},words:e.words}));
   launch(REC.seed,{mission:'rhino',trade:'ranger',night:{from:'watch',trade:M.trade,seed:REC.seed,book}});
  },'HARD LANDING on this airfield the next night: the guard acts on what it learnt of the team');
 }else{
  const H=M.rhino;
  const all=sim.units.filter((u     )=>u.team===0&&u.tradePlatoon);
  tally.append(el('div','tr-side','THE JUMP · '+H.jumped+' OF '+all.length+' OUT OF THE DOOR · '+all.filter((u     )=>u.inAir).length+' UNDER CANOPY · '+all.filter((u     )=>u.rallyUntil&&sim.time<u.rallyUntil).length+' IN THE HARNESS'));
  tally.append(el('div','tr-side','THE OBJECTIVES'));
  const t1=el('table');
  for(const o of H.objectives){const tr=el('tr');const s=el('td');s.append(el('span','tr-st '+(o.state==='TAKEN'?'ok':'bad'),o.state));
   const foes=sim.units.filter((u     )=>u.team===1&&u.alive&&!u.incapacitated&&u.x>o.box.x0&&u.x<o.box.x1&&u.y>o.box.y0&&u.y<o.box.y1).length;
   tr.append(Object.assign(el('td'),{innerHTML:'<b>'+o.label+'</b>'}),s,el('td','why',o.state==='TAKEN'?'at '+mm(o.takenAt):foes+' of theirs still fighting'));t1.append(tr);}
  tally.append(t1);
  const n=(f     )=>all.filter(f).length;
  tally.append(el('div','tr-side','THE COMPANY · '+n((u     )=>u.alive&&!u.incapacitated)+' FIGHTING · '+n((u     )=>!u.dead&&u.incapacitated)+' DOWN · '+n((u     )=>u.dead)+' DEAD · '+(M.units||0)+' UNITS OF BLOOD'));
  const foes=sim.units.filter((u     )=>u.team===1);
  tally.append(el('div','tr-side','THE GARRISON · '+foes.filter((u     )=>u.alive&&!u.incapacitated).length+' OF '+foes.length+' FIGHTING'));
  if(H.secureAt!=null)tally.append(el('div','tr-verdict','THE AIRFIELD IS SECURE at '+mm(H.secureAt)));
  /* The next night: what last night's book left the guard, and when it saw the jump */
  if(H.night){const N=H.night;
   tally.append(el('div','tr-side','THE NEXT NIGHT · AFTER NIGHTWATCH'+(N.trade?' ('+String(N.trade).toUpperCase()+')':'')));
   tally.append(el('div','why',N.post?'Last night\'s book: '+N.post.words+'. The guard has two men at the edge of the trees watching it.':N.entries?'The book had nothing to act on.':'The guard learnt nothing of last night\'s team.'));
   /* the tally is drawn as the battle runs: what has not happened yet is "not yet" until the battle is over */
   const at=(v     )=>'at '+mm(v),over=!!sim.result;
   tally.append(el('div','why',(N.guardFirst!=null?'The guard first saw the company '+at(N.guardFirst)+'.':over?'The guard never saw the company.':'The guard has not seen the company yet.')+
    (N.post?(N.firstSeen!=null?' The post in the woods saw it '+at(N.firstSeen)+(N.firstReport!=null?', and its leader had it in his picture '+at(N.firstReport):'')+
       (N.link==='lost'?'; its set did not reach the garrison\'s commander then':'')+'.':over?' The post in the woods never saw it.':' The post in the woods has not seen it yet.')+
     (N.fired!=null?' It first fired '+at(N.fired)+(N.firedAt==='noise'?', at a noise in the dark':N.firedAt==='unseen'?', at what it could not see':'')+'.':'')+
     /* in the order they came; once its leader has the garrison, what the commander hears from the post is his own */
     (N.tookCommand!=null&&N.commander!=null&&N.tookCommand<=N.commander?'':N.commander!=null?' The garrison\'s commander first heard from the post '+at(N.commander)+'.':
      over?' Nothing from the post reached the garrison\'s commander.':' Nothing from the post has reached the garrison\'s commander yet.')+
     (N.tookCommand!=null?' Its leader took command of the garrison '+at(N.tookCommand)+', the senior platoon commander still standing.':''):'')));
  }
  b('THE RUNWAY',()=>frame('runway'));for(const o of H.objectives)b(o.label,()=>frame(o.key));b('THE AID POST',()=>frame('ccp'));b('THE ROAD',()=>frame('road'));
 }
 for(const e of M.events.slice(0,8))tally.append(el('div','tr-ev',mm(e.t)+'  '+e.text));
 b('AGAIN',()=>{if(REC.spec)launch(REC.seed,REC.spec);},'The same battle from the same seed');
 b('NEW SEED',()=>{if(REC.spec)launch(freshSeed(),REC.spec);},'The same mission and trade, another day');
 b('THE SCREEN',open);
 tally.append(row);
}
function tick(){try{drawTally();}catch(e){}setTimeout(()=>requestAnimationFrame(tick),500);}

function boot(){
 if(!screen)build();close();tick();
 const ways=window.CinderPlayHub&&CinderPlayHub.ways;
 if(!ways)return;
 let g=ways.find((x     )=>x.group==='SPECIAL OPERATIONS');
 if(!g){const i=Math.max(0,ways.findIndex((x     )=>x.group==='AIR ASSAULT'));g={group:'SPECIAL OPERATIONS',note:'Pararescue, SEALs and Rangers, each on its own kind of mission, and any of them on another\'s.',items:[]};ways.splice(i,0,g);}
 if(!g.items.some((x     )=>x.key==='trades'))g.items.push({key:'trades',title:'Three trades',isNew:true,open,line:'A downed crew to bring out, a guard to watch unseen, an airfield to take by parachute: the job each trade is for, and what the others make of it.'});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.CinderTradesUI={open,close,launch,frame,rec:REC};
})();
