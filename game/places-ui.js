/* GENERATED from src/places-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Headquarters 4.9 — going to the base, the depot and the Wing, and what is on the screen while you are there.

   HEADQUARTERS (and THE GROUNDS at the depot, THE WING's plan) open the place itself on the battlefield
   (places.js): the campaign stands still, and the ground and its people are drawn and simulated as a fight is.
   Look round from the map, take the eyes of anybody there (I), take him by the hand and walk him (F), take
   the wheel of a lorry or a vehicle on the park (F from its hatch: drive-control.js).

     THE BAR      where you are and the hour; the hour to jump to; how fast the day goes by; the staff;
                  back to the campaign.
     THE STAFF    the week as the headquarters worked it (staff.js): each cell, who is in it, how loaded it
                  is and how long it is keeping its men; its jobs, and how much of each got done; and what it
                  came to — the men posted, the net's security, the picture, the fleet, the hull on the
                  blocks, the ward. Everybody in it by name: click one and the map goes to him.
     THE MAP      each room named on the ground, so the plan of the place can be read from above.

   Changing who is posted to the staff is a campaign decision and is written to the campaign; nothing that
   happens on the ground is. */
(function(){
'use strict';
if(typeof document==='undefined')return;
const C=window.CinderCampaign,S=window.CinderSim&&CinderSim.Simulation;
if(!C||!S||!C.placeSettings)return;
const q=(s     )=>document.querySelector(s);
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined&&text!==null)n.textContent=text;return n;};
const pct=(v     )=>Math.round(Math.max(0,v)*100)+'%';

const css=document.createElement('style');
css.textContent=`
#placeBar{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:1500;display:none;gap:6px;align-items:center;flex-wrap:wrap;justify-content:center;
 max-width:calc(100vw - 32px);padding:7px 9px;border-radius:6px;background:#222d31f2;border:1px solid #4b5b60;color:#e3e9ea;font:500 11px/1.2 var(--ui-font,system-ui);box-shadow:0 6px 22px #0006}
#placeBar.on{display:flex}
#placeBar .pl-where{font-weight:600;letter-spacing:.06em;margin-right:4px}
#placeBar .pl-clock{font:600 13px/1 var(--ui-mono,monospace);min-width:44px;color:#fff}
#placeBar .pl-group{display:flex;gap:3px;align-items:center;padding-left:6px;border-left:1px solid #4b5b60}
#placeBar button{font:600 10px/1 var(--ui-font,system-ui);letter-spacing:.05em;padding:5px 7px;border-radius:4px;border:1px solid #5b6b70;background:#33424a;color:#e3e9ea;cursor:pointer}
#placeBar button.on{background:#5c7d52;border-color:#7b9a6f}
#placeBar button.primary{background:#3c7fa0;border-color:#5b9cbd}
body.place-on footer,body.place-on .mission.panel,body.place-on #aiPanel{display:none!important}
#placePanel{position:fixed;right:12px;top:58px;bottom:70px;width:340px;max-width:calc(100vw - 24px);z-index:1490;display:none;overflow:auto;
 background:var(--ui-panel,#f7f9f6f2);border:1px solid var(--ui-line,#c3cfc8);border-radius:6px;box-shadow:var(--ui-shadow);padding:10px 12px;color:var(--ui-ink,#2f3f45);font:11px/1.4 var(--ui-font,system-ui)}
#placePanel.on{display:block}
#placePanel h3{margin:10px 0 4px;font:600 10px/1.2 var(--ui-font);letter-spacing:.14em;color:var(--ui-ink-3,#71858d);text-transform:uppercase}
#placePanel h3:first-child{margin-top:0}
#placePanel .pl-note{color:var(--ui-ink-3,#71858d);font-size:10.5px;margin:2px 0 6px}
#placePanel .pl-cell{border-top:1px solid var(--ui-line-soft,#d8e0da);padding:6px 0}
#placePanel .pl-cell b{font-weight:600}
#placePanel .pl-row{display:flex;justify-content:space-between;gap:8px;font:10px/1.5 var(--ui-mono,monospace);color:var(--ui-ink-2,#4d626b)}
#placePanel .pl-bar{height:5px;border-radius:3px;background:var(--ui-sunk,#e7ece7);overflow:hidden;margin:3px 0}
#placePanel .pl-bar i{display:block;height:100%;background:var(--ui-accent,#5c7d52)}
#placePanel .pl-bar i.over{background:var(--ui-warn,#a8803a)}
#placePanel .pl-bar i.bad{background:var(--ui-bad,#9d4b3c)}
#placePanel .pl-job{display:flex;gap:6px;align-items:center;font-size:10.5px;color:var(--ui-ink-2,#4d626b)}
#placePanel .pl-job span{flex:1;min-width:0}
#placePanel .pl-job em{font:9.5px var(--ui-mono,monospace);font-style:normal;color:var(--ui-ink-3,#71858d)}
#placePanel .pl-person{display:flex;justify-content:space-between;gap:6px;padding:3px 4px;border-radius:3px;cursor:pointer;font-size:10.5px}
#placePanel .pl-person:hover,#placePanel .pl-person.sel{background:var(--ui-blue-soft,#d6e7ee)}
#placePanel .pl-person small{color:var(--ui-ink-3,#71858d);font-size:9.5px;text-align:right}
#placePanel .pl-who{border:1px solid var(--ui-line,#c3cfc8);border-radius:5px;padding:7px 8px;margin:6px 0;background:var(--ui-panel-solid,#f7f9f6)}
#placePanel .pl-who .pl-name{font-weight:600;font-size:12px}
#placePanel .pl-actions{display:flex;gap:4px;flex-wrap:wrap;margin-top:6px}
#placePanel button{font:600 9.5px/1 var(--ui-font);letter-spacing:.05em;padding:5px 7px;border-radius:4px;border:1px solid var(--ui-line,#c3cfc8);background:var(--ui-panel-solid,#fff);color:var(--ui-ink,#2f3f45);cursor:pointer}
#placePanel button.on{background:var(--ui-accent,#5c7d52);color:#fff;border-color:var(--ui-accent,#5c7d52)}
#placePanel .pl-empty{border:1px dashed var(--ui-line,#c3cfc8);border-radius:5px;padding:6px 8px;color:var(--ui-ink-3,#71858d);font-size:10.5px}
`;
document.head.append(css);

/* ---- the bar --------------------------------------------------------------------------------------------- */
const bar=el('div');bar.id='placeBar';
const where=el('span','pl-where','THE BASE'),clock=el('span','pl-clock','10:00');
const hours=el('span','pl-group'),speeds=el('span','pl-group'),tools=el('span','pl-group');
for(const [label,h] of [['06',6],['09',9],['13',13],['19',19],['23',23],['03',3]]){
 const b=el('button',null,label+':00');b.title='Go to '+label+':00';b.onclick=()=>{if(window.sim&&sim.placeSetHour)sim.placeSetHour(h);};hours.append(b);
}
const speedBtns       =[];
for(const k of (S.placeModel?S.placeModel.speeds:[1,20,120])){
 const b=el('button',null,'×'+k);b.title=k===1?'The clock as the battle\'s: an hour in an hour':'An hour in '+Math.round(60/k*10)/10+' minutes';
 b.onclick=()=>{if(window.sim&&sim.placeSetSpeed)sim.placeSetSpeed(k);};speeds.append(b);speedBtns.push([k,b]);
}
const staffBtn=el('button',null,'STAFF');staffBtn.title='The week the headquarters worked, and everybody in it';
const eyesBtn=el('button',null,'EYES');eyesBtn.title='Through the eyes of whoever is selected (I). F there takes him, or the wheel.';
const backBtn=el('button','primary','BACK TO THE CAMPAIGN');
/* The command room 7.9.6: you, walking the place as yourself (you.js); SHIFT and a click for your name. */
const youBtn=el('button',null,'YOU');youBtn.title='Walk the place as yourself: W A S D, the mouse to look, V over your shoulder, E use, F let go (SHIFT-click: your name)';
youBtn.onclick=(e     )=>{youBtn.blur();if(!window.CinderYou)return;if(e.shiftKey){CinderYou.rename();return;}if(window.CinderPOVControl&&CinderPOVControl.active()&&CinderPOVControl.man()===CinderYou.here()){CinderPOVControl.letGo();return;}CinderYou.walk();};
tools.append(youBtn,staffBtn,eyesBtn,backBtn);
/* The clock's own button. At a place the footer is hidden, and the PLAY button with it: a place that had been
   stopped (Space, or one of the campaign's screens: below) had nothing on it to start it again, and nothing to say
   it was stopped but PAUSED in small letters at the top. */
const playBtn=el('button',null,'Ⅱ');playBtn.title='Stop or start the clock (Space)';
playBtn.onclick=()=>{if(typeof pause==='function')pause();render(true);};
bar.append(where,clock,playBtn,hours,speeds,tools);
document.body.append(bar);
const panel=el('aside');panel.id='placePanel';document.body.append(panel);

let visiting     =null,chosen     =null,lastRender=0;

function campaign(){return window.CinderCampaignUI&&CinderCampaignUI.campaign?CinderCampaignUI.campaign():null;}
/* Go to a place. `key`: base | depot | wing. */
function open(key     ,opts     ){
 opts=opts||{};
 const c=opts.campaign||campaign();
 if(!c){if(window.CinderCampaignUI)CinderCampaignUI.open('brief');return false;}
 if(typeof launchOperation!=='function')return false;
 if(window.sim&&sim.campaignOp&&!sim.result&&!sim.place&&!opts.force&&!confirm('Leave the battle that is on the field and go to the '+(key==='base'?'base':key)+'?'))return false;
 const settings=C.placeSettings(c,key,{hour:opts.hour??((window.sim&&sim.place&&sim.placeHour)?sim.placeHour():10)});
 visiting={key,campaign:c};
 for(const ui of [window.CinderCampaignUI,window.CinderAcademyUI,window.CinderSpecOpsUI,window.CinderHQUI])try{ui&&ui.close&&ui.close();}catch(e){}
 launchOperation((settings.place.seed^0x51a7e)>>>0,true,settings);
 try{window.paused=false;}catch(e){}
 if(typeof paused!=='undefined')try{paused=false;}catch(e){}
 stoppedByPlayer=false;screenOpen=false;
 bar.classList.add('on');document.body.classList.add('place-on');
 render(true);
 return true;
}
function leave(){
 if(!visiting)return;
 const key=visiting.key;visiting=null;
 bar.classList.remove('on');panel.classList.remove('on');chosen=null;document.body.classList.remove('place-on');
 if(window.CinderPOV&&CinderPOV.active())CinderPOV.exit();
 try{paused=true;}catch(e){}
 if(key==='depot'&&window.CinderAcademyUI)CinderAcademyUI.open('depot');
 else if(key==='wing'&&window.CinderSpecOpsUI)CinderSpecOpsUI.open('wing');
 else if(window.CinderCampaignUI)CinderCampaignUI.open('brief');
}
backBtn.onclick=leave;
staffBtn.onclick=()=>{panel.classList.toggle('on');staffBtn.classList.toggle('on',panel.classList.contains('on'));render(true);};
eyesBtn.onclick=()=>{if(!window.CinderPOV)return;if(CinderPOV.active())CinderPOV.exit();else{const u=chosenUnit();CinderPOV.enter(u||null);}};
/* Another battle launched over the top of a visit is not a visit any more. */
setInterval(()=>{if(visiting&&window.sim&&!sim.place){visiting=null;bar.classList.remove('on');panel.classList.remove('on');document.body.classList.remove('place-on');}},800);

function chosenUnit(){
 if(!window.sim||!sim.place)return null;
 if(chosen){const p     =sim.place.people.find((x     )=>x.pid===chosen);if(p)return sim.units[p.unit];}
 const id=(typeof selected!=='undefined'&&selected||[])[0];
 return id!=null?sim.entity(id):null;
}
/* The map to a man, and him selected. */
function goTo(p     ){
 const u=sim.units[p.unit];if(!u)return;
 chosen=p.pid;
 try{select([u.id]);}catch(e){}
 if(typeof project==='function'&&typeof pan!=='undefined'){const s=project(u.x,u.y);pan.x+=W/2-s.x;pan.y+=H*.49-s.y;}
 render(true);
}

/* ---- the staff panel ------------------------------------------------------------------------------------ */
const CELLS=['ops','intel','signals','quarter','medical','workshop'];
function bar_(v     ,cls     ){const b=el('div','pl-bar');const i=el('i',cls);i.style.width=Math.min(100,Math.round(v*100))+'%';b.append(i);return b;}
function render(force     ){
 if(!visiting||!window.sim||!sim.place)return;
 const now=performance.now();
 const rep=sim.placeReport();
 where.textContent=(rep.label||'').toUpperCase()+(visiting.campaign?' · WEEK '+(visiting.campaign.operation||0):'');
 const stopped=typeof paused!=='undefined'&&!!paused;
 clock.textContent=rep.clock+(stopped?' · PAUSED':'');
 playBtn.textContent=stopped?'▶ PLAY':'Ⅱ';playBtn.classList.toggle('primary',stopped);
 for(const [k,b] of speedBtns)b.classList.toggle('on',rep.speed===k);
 eyesBtn.classList.toggle('on',!!(window.CinderPOV&&CinderPOV.active()));
 youBtn.classList.toggle('on',!!(window.CinderYou&&window.CinderPOVControl&&CinderPOVControl.active()&&CinderPOVControl.man()===CinderYou.here()));
 if(!panel.classList.contains('on'))return;
 if(!force&&now-lastRender<700)return;
 lastRender=now;
 const c=visiting.campaign,sum=C.staffSummary?C.staffSummary(c):null,W=sum&&sum.week;
 const scroll=panel.scrollTop;
 panel.replaceChildren();
 /* Who is selected. */
 const sel     =chosen&&rep.people.find((p     )=>p.pid===chosen);
 if(sel)panel.append(whoCard(sel,sum,c));
 if(visiting.key==='base'&&W){
  panel.append(el('h3',null,'The week the staff worked'));
  panel.append(el('p','pl-note',W.outcome?'Week '+W.op+', '+(({attack:'an attack',defend:'a defence',raid:'a raid',recon:'a patrol',deceive:'a deception',hold:'holding the line'}       )[W.kind]||W.kind)+
   '. What each cell had to do, how much of it got done, and what it came to.':'No week has been worked yet: this is what they would do with a quiet one.'));
  const out=el('div','pl-cell');
  const row=(a     ,b     )=>{const r=el('div','pl-row');r.append(el('span',null,a),el('span',null,b));out.append(r);};
  row('Men posted from the depot',W.postingCap!=null?String(W.postingCap):'—');
  row('The net: security',pct(Math.min(1.5,W.security)/1.5)+(W.security<.85?' — leaking':W.security>1.2?' — tight':''));
  row('The picture: worked',pct(W.processed)+' · quality '+(W.intelQuality||0).toFixed(2));
  row('Fleet maintained',pct(W.maintenance)+(W.breakdownFactor>1.05?' · breakdowns ×'+W.breakdownFactor.toFixed(2):''));
  row('Lorries back from the fitters',String(W.lorryRepairs||0));
  if(sum.repair)row('The hull on the blocks',sum.repair.progress+'%');
  row('Stores handled this week',(W.handleTonnes||0).toFixed(1)+' t');
  const short=(W.care||[]).filter((x     )=>x.share<.999).length;
  row('The ward',(W.care||[]).length?(W.care.length+' nursed'+(short?', '+short+' given less than they need':'')):'empty');
  panel.append(out);
  for(const k of CELLS){
   const v=W.cells[k];if(!v)continue;
   const box=el('div','pl-cell');
   const head=el('div','pl-row');head.append(el('b',null,v.label),el('span',null,v.men+'/'+v.posts+' · '+v.hours+' h'));box.append(head);
   box.append(bar_(Math.min(1,v.load/1.3),v.load>1.15?'bad':v.load>1?'over':''));
   box.append(el('div','pl-row',null));
   box.lastChild.append(el('span',null,'load '+pct(v.load)),el('span',null,'aptitude '+v.aptitude.toFixed(2)));
   for(const j of v.jobs){const r=el('div','pl-job');r.append(el('span',null,j.label),el('em',null,j.share>=.999?'done':pct(j.share)));box.append(r);}
   const men=sum.people.filter((p     )=>p.cell===k);
   for(const p of men)box.append(personRow(p,rep));
   panel.append(box);
  }
  /* The room nobody is in. */
  panel.append(el('h3',null,'Cyber cell'));
  panel.append(el('div','pl-empty','The room is built, wired and dark. Nobody is posted to it and nothing is run from it.'));
  /* Who goes to the staff. */
  panel.append(el('h3',null,'Rear-trained men'));
  panel.append(el('p','pl-note','Men the depot streamed to the orderly room and stores, or to the technical and analytical trades, can be posted to the staff — where they are not fielded — or kept in the line.'));
  const o=el('div','pl-actions');
  for(const [k,label] of [['staff','TO THE STAFF'],['line','KEEP IN THE LINE']]){
   const b=el('button',sum.order===k?'on':null,label);
   b.onclick=()=>{C.staffOrder(c,k);C.save&&C.save(c);render(true);};o.append(b);
  }
  panel.append(o);
 }
 /* Everybody else here. */
 const others=rep.people.filter((p     )=>p.kind!=='staff');
 if(others.length){
  panel.append(el('h3',null,visiting.key==='base'?'Also here':'Here'));
  const groups     ={};for(const p of others)(groups[p.kind]??=[]).push(p);
  const LABEL     ={patient:'In the ward',driver:'Drivers',replacement:'Waiting to be posted',pioneer:'The working party',cook:'The cookhouse',sentry:'The guard',hqguard:'The headquarters guard'};
  for(const [kind,list] of Object.entries     (groups)){
   const box=el('div','pl-cell');box.append(el('b',null,LABEL[kind]||kind));
   for(const p of list)box.append(personRow(p,rep));
   panel.append(box);
  }
 }
 panel.scrollTop=scroll;
}
function personRow(p     ,rep     ){
 const live=rep.people.find((x     )=>x.pid===('s:'+p.id)||x.pid===p.pid)||p;
 const r     =el('div','pl-person'+(chosen===live.pid?' sel':''));
 r.append(el('span',null,live.name+(live.nightDuty?' · night':'')),el('small',null,(live.doing||'').slice(0,46)));
 r.onclick=()=>{const q2=sim.place.people.find((x     )=>x.pid===live.pid);if(q2)goTo(q2);};
 return r;
}
function whoCard(p     ,sum     ,c     ){
 const box=el('div','pl-who');
 const st=sum&&p.pid.startsWith('s:')?sum.people.find((x     )=>'s:'+x.id===p.pid):null;
 box.append(el('div','pl-name',p.name));
 const line=st?(st.trade+', '+st.cellLabel.toLowerCase()+(st.source==='roster'?' · ours, from the depot':' · attached from battalion')):
  (({patient:'Wounded',driver:'Driver, the transport',replacement:'Replacement',pioneer:'Pioneer',cook:'Cook',sentry:'Sentry',hqguard:'Headquarters guard'}       )[p.kind]||p.kind);
 box.append(el('div','pl-note',line));
 box.append(el('div',null,p.doing||''));
 if(st){
  const r=el('div','pl-row');r.append(el('span',null,'This week '+st.hours+' h'),el('span',null,'tired '+pct(st.fatigue)));box.append(r);
  if(st.aptitude!=null){const r2=el('div','pl-row');const T=window.CinderTalent;r2.append(el('span',null,'Built for it'),el('span',null,T&&T.band?T.band(st.aptitude):st.aptitude.toFixed(2)));box.append(r2);}
 }
 const acts=el('div','pl-actions');
 const u=sim.units[(sim.place.people.find((x     )=>x.pid===p.pid)||{}).unit];
 const eyes=el('button',null,'EYES');eyes.onclick=()=>{if(window.CinderPOV&&u)CinderPOV.enter(u);};
 const walk=el('button',null,'WALK AS HIM');walk.title='Through his eyes and in his shoes: W A S D, the mouse to look, F to let him go';
 walk.onclick=()=>{if(!u||!window.CinderPOV)return;CinderPOV.enter(u);if(window.CinderPOVControl)CinderPOVControl.take(u);};
 acts.append(eyes,walk);
 if(p.campaignId&&window.CinderSoldierCard){const b=el('button',null,'RECORD');b.onclick=()=>CinderSoldierCard.showCampaign(p.campaignId);acts.append(b);}
 if(st&&st.source==='roster'){const b=el('button',null,'BACK TO THE LINE');b.onclick=()=>{C.staffPost(c,st.campaignId,null);C.save&&C.save(c);render(true);};acts.append(b);}
 box.append(acts);
 return box;
}
/* The campaign's screens stop the battle's clock when they open — the console, personnel, the depot, special
   operations, the old plan of the compound, the operation form, the brief — and none of them starts it again when
   it closes: in a fight the PLAY button is there for that. At a place it is not, and the base, the depot or the
   Wing stood still from then on (measured: each of the four screens opened and closed at the base left it at no
   steps a second). So at a place, when the last screen closes, the clock starts again — unless the player stopped
   it himself (Space, or the bar's button: game.js pause, which is how both reach it), which is his and is left. */
const SCREENS='.overlay:not(.hidden),#specOpsRoom:not(.hidden)';
let screenOpen=false,stoppedByPlayer=false;
if(typeof pause==='function'){const basePause=pause;pause=function(         ){const r=basePause.apply(this,arguments);stoppedByPlayer=!!paused;return r;};}
function screens(){
 if(!visiting||!window.sim||!sim.place||typeof paused==='undefined'){screenOpen=false;return;}
 if(document.querySelector(SCREENS)){screenOpen=true;return;}
 if(screenOpen&&paused&&!stoppedByPlayer){paused=false;if(typeof sync==='function')sync();render(true);}
 screenOpen=false;
}
setInterval(screens,250);
setInterval(()=>render(false),500);

/* ---- the rooms, named on the map --------------------------------------------------------------------------- */
if(typeof effects==='function'){
 const prior=effects;
 effects=function(){
  prior();
  if(!window.sim||!sim.place||typeof ctx==='undefined'||typeof project!=='function')return;
  if(window.CinderGL&&CinderGL.pov&&CinderGL.pov.on)return;
  ctx.save();
  ctx.textAlign='center';ctx.font='600 10px ui-monospace,monospace';
  for(const r of Object.values     (sim.place.rooms)){
   const s=project(r.cx,r.cy,r.inside?3.6:.4);
   if(s.x<-80||s.y<-40||s.x>W+80||s.y>H+40)continue;
   /* (the airbase 7.23: the base is 2.4 km across now, and from far enough off to see all of it every name would
      lie on every other; a room is named once it is big enough on the screen to be read as a room) */
   if(sim.place.field){const a=project(r.x0,r.y0,0),b=project(r.x1,r.y1,0);if(Math.hypot(b.x-a.x,b.y-a.y)<(r.inside?64:90))continue;}
   const t=r.key==='cyber'?'CYBER CELL — NOT STOOD UP':r.label.toUpperCase();
   const w=ctx.measureText(t).width+8;
   ctx.fillStyle=r.key==='cyber'?'#2f3b40b8':'#f3f6f4c8';ctx.fillRect(s.x-w/2,s.y-8,w,13);
   ctx.fillStyle=r.key==='cyber'?'#d8dcd6':'#3f5158';ctx.fillText(t,s.x,s.y+2);
  }
  ctx.restore();
 };
}

window.CinderPlaces={open,leave,active:()=>!!visiting,render:()=>render(true)};
})();
