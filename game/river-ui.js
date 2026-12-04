/* GENERATED from src/river-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Over the river 7.4 — the raid's screen (mode-river.js). Browser only; composition only: it builds S.settings through
   S.riverSettings and launches as the Stronghold does (launchOperation), so a raid in the page and a raid headless with the
   same spec and seed are the same raid.

   THE SCREEN: raids that start at a click, and the details: who holds the airfield and the mall (the Compact, the Whistle,
   the Fifth, the Line Army, the Establishment), how many transports and gunships come, the light and the weather, the seed.

   IN THE RAID: the panel beside it: the clock, what the raid is doing, the case (on the desk, being burned, carried out,
   the raid's, aboard, out), the post's officer's choice and why, each aircraft and what it is doing and how hard it has
   been hit, who of each side is standing, the quick reaction force, the last of what happened; at the end, the verdict.

   THE CAMERAS: over the apron, over the mall; RIDE IN, through the eyes of the first assault's machine gunner in BERKUT
   1, sat on the port bench, as soon as it is over the map's edge (river-cabin.js: his head where his attention is, the
   cabin round him, out of the door at his turn and on as the same man; B for the cabin camera, [ ] seat by seat, F to have
   him the moment he is out); THE COCKPIT and THE DOOR GUN, the crew's eyes on the free camera (free-cam.js); and STEADY
   VIEW (Aboard 7.4.3). Presentation only: nothing here is read by the battle. */
(function(){
'use strict';
if(typeof document==='undefined'||typeof launchOperation!=='function')return;
const SIM=window.CinderSim&&CinderSim.Simulation;
if(!SIM||!SIM.riverSettings)return;
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const q=(id     )     =>document.getElementById(id);
const mm=(t     )=>{t=Math.max(0,Math.round(t));return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');};
const css=`
#rvScreen{position:fixed;inset:0;z-index:9000;display:none;overflow:auto;background:rgba(232,236,233,.97);color:var(--ui-ink,#24343b);font:12px/1.4 var(--ui-font,system-ui)}
#rvScreen .rv-in{max-width:1080px;margin:0 auto;padding:18px 18px 40px}
#rvScreen h2{margin:0;font:700 18px/1.2 var(--ui-font,system-ui);letter-spacing:.06em}
#rvScreen .rv-sub{margin:4px 0 0;color:var(--ui-ink-2,#4d626b);max-width:860px}
#rvScreen .rv-head{display:flex;gap:12px;align-items:flex-start;justify-content:space-between}
#rvScreen .rv-g{margin:16px 0 6px;font:600 10px/1 var(--ui-mono,monospace);letter-spacing:.14em;color:var(--ui-ink-3,#71858d)}
#rvScreen .rv-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px}
#rvScreen .rv-card{display:flex;flex-direction:column;gap:5px;padding:10px 11px;border:1px solid var(--ui-line-soft,#d8e0da);border-radius:6px;background:#fff;cursor:pointer;text-align:left;font:inherit;color:inherit}
#rvScreen .rv-card:hover{border-color:var(--ui-accent,#5c7d52);box-shadow:0 1px 4px rgba(0,0,0,.08)}
#rvScreen .rv-card b{font-size:12px}#rvScreen .rv-card p{margin:0;color:var(--ui-ink-2,#4d626b)}
#rvScreen .rv-form{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#rvScreen .rv-col{padding:10px;border:1px solid var(--ui-line-soft,#d8e0da);border-radius:6px;background:#fff}
#rvScreen label{display:flex;justify-content:space-between;gap:8px;align-items:center;margin:4px 0}
#rvScreen select,#rvScreen input[type=number]{flex:0 0 58%;min-width:0;font:inherit;padding:2px 4px}
#rvScreen button.rv-go{padding:8px 18px;border:0;border-radius:4px;background:var(--ui-accent,#5c7d52);color:#fff;font:700 11px/1 var(--ui-font,system-ui);letter-spacing:.1em;cursor:pointer}
#rvScreen button.rv-x,#rvTally button{padding:5px 10px;border:1px solid var(--ui-line,#c3cfc8);border-radius:4px;background:var(--ui-bg,#f3f6f4);cursor:pointer;font:600 10px/1 var(--ui-font,system-ui);letter-spacing:.06em}
#rvTally{position:fixed;right:10px;top:64px;z-index:8400;display:none;width:min(400px,44vw);max-height:78vh;overflow:auto;padding:8px 9px;border:1px solid var(--ui-line,#c3cfc8);border-radius:6px;background:rgba(247,249,248,.94);font:11px/1.35 var(--ui-font,system-ui);color:var(--ui-ink,#24343b)}
#rvTally h3{margin:0 0 2px;font:700 12px/1.2 var(--ui-font,system-ui);letter-spacing:.08em}
#rvTally .rv-top{display:flex;flex-wrap:wrap;gap:4px 10px;margin:2px 0 6px;font:600 10px/1.3 var(--ui-mono,monospace);color:var(--ui-ink-2,#4d626b)}
#rvTally .rv-case{margin:4px 0;padding:5px 6px;border-radius:4px;background:#eef2ef;font-weight:600}
#rvTally .rv-case.hot{background:#f6e7df;color:#7a3b21}
#rvTally .rv-verdict{margin:6px 0;padding:6px;border-radius:4px;background:#e2efe0;font-weight:700}
#rvTally .rv-verdict.bad{background:#f3e0d8}
#rvTally table{width:100%;border-collapse:collapse}#rvTally td{padding:1px 3px;vertical-align:top;border-top:1px solid #e3e8e5}
#rvTally .why{color:var(--ui-ink-2,#56686f);font-size:10px}
#rvTally .rv-ev{margin:2px 0;color:var(--ui-ink-2,#4d626b)}
#rvTally .rv-row{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0 2px}
#rvTally .rv-side{margin:6px 0 2px;font:700 10px/1.2 var(--ui-mono,monospace);letter-spacing:.1em;color:var(--ui-ink-3,#71858d)}`;
const style=el('style');style.textContent=css;document.head.append(style);

/* ---- what the screen offers ---- */
const ARMIES     ={coalition:'The Morland Compact',militia:'The Whistle',legion:'The Fifth',federation:'Zarechye\'s Line Army',baseline:'The Establishment'};
const MATCHES=[
 {title:'Over the river',line:'Four Mi-8s and two Ka-52s against the Whistle’s post in the mall: the coal towns’ committees, little armour, slow to turn out, and they fight from the buildings.',spec:{defenders:'militia'}},
 {title:'Against the Compact',line:'The hard raid: the Compact holds the airfield, plates and goggles on every man, and its quick reaction force is quick.',spec:{defenders:'coalition'}},
 {title:'Against the Fifth',line:'The Four Valleys\' long-service volunteers: they do not break, and nobody surrenders to them.',spec:{defenders:'legion'}},
 {title:'Two aircraft',line:'Half the lift: two Mi-8s and one gunship. Twenty men for the post.',spec:{defenders:'militia',helis:2,escorts:1}},
 {title:'At dusk',line:'The same raid as the light goes: goggles count.',spec:{defenders:'militia',timeOfDay:'dusk'}},
 {title:'In the rain',line:'Low cloud and rain: the gunships see less, and so does everybody.',spec:{defenders:'militia',weather:'RAIN'}},
 {title:'No missiles',line:'The guard without its launchers, as 7.4.1 fought it: the aircraft have only rounds to fear.',spec:{defenders:'militia',aa:'none'}},
 {title:'Flares held back',line:'The crews keep their flares for a launch they see, and fly the approach and the lift clean.',spec:{defenders:'coalition',flares:'warned'}}
];
const REC={seed:null,spec:null};
let screen     =null,tally     =null,lastDraw=-1,ride=null;

function build(){
 screen=el('div');screen.id='rvScreen';
 const inn=el('div','rv-in');screen.append(inn);
 const head=el('div','rv-head');
 const t=el('div');t.append(el('h2',null,'OVER THE RIVER'),el('p','rv-sub',
  'Zarechye\'s air assault comes low over the Vir for the post in the mall across the road from the airfield: its officer, two signallers and a case with the sector\'s codes. '+
  'Mi-8s put a section each down on the apron among the parked aircraft; Ka-52s run in on what they can see; the men rush the mall. The post\'s officer chooses to hold, to burn the codes or to carry them out the back; '+
  'the barracks in the town turn out by their own clock. The guard has shoulder-fired missiles at its posts, and the crews throw flares low over the airfield and when they see a launch. '+
  'Nothing is scripted after the aircraft take off, and nothing is rolled: rounds find the aircraft\'s parts, a missile flies to the light its seeker sees, a man\'s lead is his own judgement, and whatever burns, burns.'));
 const x=el('button','rv-x','CLOSE');x.onclick=close;head.append(t,x);inn.append(head);
 inn.append(el('div','rv-g','RAIDS'));
 const grid=el('div','rv-grid');
 for(const m of MATCHES){const b=el('button','rv-card');b.append(el('b',null,m.title),el('p',null,m.line));b.onclick=()=>{close();launch(freshSeed(),m.spec);};grid.append(b);}
 inn.append(grid);
 inn.append(el('div','rv-g','EVERY DETAIL'));
 const form=el('div','rv-form'),c1=el('div','rv-col'),c2=el('div','rv-col');
 const sel=(id     ,label     ,opts     ,pick     )=>{const l=el('label');l.append(el('span',null,label));const s=el('select');s.id=id;s.innerHTML=Object.entries(opts).map(([k,v])=>'<option value="'+k+'"'+(k===pick?' selected':'')+'>'+v+'</option>').join('');l.append(s);return l;};
 const num=(id     ,label     ,v     ,min     ,max     )=>{const l=el('label');l.append(el('span',null,label));const i=el('input');i.type='number';i.id=id;i.value=v;i.min=min;i.max=max;l.append(i);return l;};
 c1.append(sel('rvDef','Holding the airfield',ARMIES,'militia'),num('rvHelis','Transports (Mi-8)',4,1,4),num('rvEsc','Gunships (Ka-52)',2,0,2),
  sel('rvAA','The guard\'s launchers',{army:'The army\'s own',none:'None'},'army'));
 c2.append(sel('rvTime','Light',{day:'Day',dusk:'Dusk',night:'Night'},'day'),sel('rvWeather','Weather',{CLEAR:'Clear',RAIN:'Rain',FOG:'Fog'},'CLEAR'),num('rvSeed','Seed (blank: new)', '',1,999999999),
  sel('rvFlares','The crews\' flares',{pass:'Low and committed, and on a warning',warned:'On a warning only',none:'None'},'pass'));
 form.append(c1,c2);inn.append(form);
 const go=el('button','rv-go','GO');go.onclick=()=>{const seed=+q('rvSeed') .value||freshSeed();close();launch(seed,specOf());};
 const row=el('div','rv-row');row.style.marginTop='10px';row.append(go);inn.append(row);
 document.body.append(screen);
 tally=el('div');tally.id='rvTally';document.body.append(tally);
}
function specOf(){return{defenders:q('rvDef') .value,helis:Math.max(1,Math.min(4,+q('rvHelis') .value||4)),escorts:Math.max(0,Math.min(2,+q('rvEsc') .value||0)),timeOfDay:q('rvTime') .value,weather:q('rvWeather') .value,
 aa:q('rvAA') .value,flares:q('rvFlares') .value};}
function freshSeed(){return typeof window.freshSeed==='function'?window.freshSeed():(Math.random()*1e8|0)+1;}
function open(){if(!screen)build();screen.style.display='block';}
function close(){if(screen)screen.style.display='none';}
function launch(seed     ,spec     ){
 const ov=SIM.riverSettings(spec);ov.river.seed=seed;
 REC.seed=seed;REC.spec=spec;stopRide();
 launchOperation(seed,true,ov);
 frame('apron');
}

/* ---- the cameras ---- */
function frame(where     ){
 try{
  stopRide();
  if(window.CinderFreeCam&&CinderFreeCam.active())CinderFreeCam.exit();
  if(window.CinderPOV&&CinderPOV.active&&CinderPOV.active())CinderPOV.exit();
  const M=sim.river;if(!M)return;
  const b=sim.buildings[M.b],at=where==='mall'?{x:b.x,y:b.y-10,z:4.2}:{x:1110,y:760,z:1.5};
  zoom=at.z;rotation=.6;pan={x:0,y:0};const p=project(at.x,at.y,0);pan={x:W/2-p.x,y:(window.innerHeight-95)/2-p.y};
 }catch(e){}
}
/* The first transport (BERKUT 1), and the seat RIDE IN puts you in: the first assault's machine gunner, seat 2, the port
   bench's second. It can be had once the aircraft is over the map's edge (sixteen seconds after it takes off), and for as
   long as he is aboard. */
const RIDE_SEAT=2;
function firstTransport(){const M=sim.river;return M&&M.helis.length?sim.rotorById(M.helis[0]):null;}
function rider(){
 const h=firstTransport();if(!h||h.state==='WAITING'||h.state==='GONE'||!(h.x<sim.map.w))return null;
 const id=h.seats[RIDE_SEAT],u=id!=null?sim.unitById(id):null;
 return u&&u.aboardHost===h&&!u.dead?u:null;
}
/* RIDE IN: through his eyes (river-cabin.js), as I does for any man; THE COCKPIT and THE DOOR GUN: the crew's eyes, on the
   free camera, placed inside its own step each frame (river-cabin.js) */
function startRide(seat     ){
 if(!window.CinderGL||!CinderGL.cabin||!sim.rotors)return;
 stopRide();
 if(seat==='rider'||seat==null){
  const u=rider();if(!u||!window.CinderPOV)return;
  if(window.CinderFreeCam&&CinderFreeCam.active())CinderFreeCam.exit();
  if(CinderPOV.active())CinderPOV.exit();
  CinderPOV.enter(u);POV_MODE('eyes');
  return;
 }
 const alive=(x     )=>x&&x.type.role==='transport'&&x.state!=='GONE'&&x.state!=='DOWN'&&x.state!=='WAITING';
 const h=alive(firstTransport())?firstTransport():sim.rotors.find(alive);if(!h)return;
 if(window.CinderPOV&&CinderPOV.active())CinderPOV.exit();
 if(CinderGL.cabin.crew.start(h,seat==='gunner'?'gunner':'cockpit'))ride={id:h.id,seat};
}
const POV_MODE=(m     )=>{if(window.CinderGL&&CinderGL.pov)CinderGL.pov.mode=m;};
function stopRide(){ride=null;if(window.CinderGL&&CinderGL.cabin)CinderGL.cabin.crew.stop();}

/* ---- the panel ---- */
const CASE     ={POST:'On the desk in the camera room',SETTING:'The thermite is being set on it',BURNING:'Burning',ASH:'Ash: the codes are gone',DEF:'Being carried out the back by the post',
 DROPPED:'On the ground where its carrier fell',TAKEN:'The raid\'s: a man has it in his pack',ABOARD:'Aboard a helicopter',OUT:'Over the river',AWAY:'Away, out of the back of the mall'};
const STATE     ={ENROUTE:'flying',APPROACH:'coming in',LANDED:'on the ground',UNLOADING:'men out',BOARDING:'boarding',LIFTING:'lifting',HOLDING:'holding',ORBIT:'on station',ATTACK:'running in',FALLING:'going down',DOWN:'DOWN',GONE:'out',WAITING:'waiting'};
function stateOf(u     ){return!u?'gone':u.dead?'dead':u.pw?'taken':u.aboardHost?'aboard':u.incapacitated||!u.alive?'down':'up';}
function drawTally(){
 let M=null;try{M=sim&&sim.river;}catch(e){}
 if(!M){if(tally)tally.style.display='none';return;}
 if(sim.time===lastDraw&&!sim.result)return;lastDraw=sim.time;
 tally.style.display='block';tally.textContent='';
 tally.append(el('h3',null,'OVER THE RIVER · AGAINST '+(ARMIES[M.st.defenders]||M.st.defenders).toUpperCase()));
 const top=el('div','rv-top');
 top.append(el('span',null,mm(sim.time)),el('span',null,M.phase),M.landedAt!=null?el('span',null,'DOWN AT '+mm(M.landedAt)):el('span',null,'INBOUND'));
 if(M.alarm.at!=null)top.append(el('span',null,'ALARM '+mm(M.alarm.at)));
 tally.append(top);
 if(sim.result&&M.tally){const T=M.tally,v=el('div','rv-verdict'+(sim.result==='VICTORY'?'':' bad'));v.textContent=(sim.result==='VICTORY'?'THE RAID SUCCEEDED — ':'THE RAID FAILED — ')+T.why+'. '+T.line+'.';tally.append(v);}
 const C=M.case,hot=C&&['SETTING','BURNING','DEF','DROPPED'].includes(C.state);
 tally.append(el('div','rv-case'+(hot?' hot':''),'THE CASE: '+(CASE[C.state]||C.state)));
 if(M.officer.choice)tally.append(el('div','why','The post\'s officer chose to '+M.officer.choice.toLowerCase()+' at '+mm(M.officer.at)+': '+M.officer.why+'.'));
 /* the aircraft */
 tally.append(el('div','rv-side','THE AIRCRAFT'));
 const at=el('table');
 for(const h of sim.rotors||[]){
  const tr=el('tr');
  const lost=Object.entries(h.parts).filter(([k,v]     )=>v&&v.lost).map(([k])=>k).join(', ');
  tr.append(Object.assign(el('td'),{innerHTML:'<b>'+h.callsign+'</b><div class="why">'+h.type.label+'</div>'}),
   el('td','why',(STATE[h.state]||h.state)+(h.men.length?' · '+h.men.length+' aboard':'')+(h.hitsTaken?' · hit '+h.hitsTaken+'×':'')+(lost?' · '+lost+' gone':'')+(h.fire>0?' · ON FIRE':'')+
    (h.cm?' · '+h.cm.left+' flares':'')+(h.evade&&sim.time<h.evade.until?' · BREAKING':'')));
  at.append(tr);
 }
 tally.append(at);
 /* the missiles (Heat 7.4.2): each one fired, at what, and how it ended */
 const H=sim.heat;
 if(H&&(H.missiles.length||H.done.length)){
  tally.append(el('div','rv-side','THE MISSILES'));
  const mt=el('table'),cs=(id     )=>{const h=sim.rotorById(id);return h?h.callsign:'?';};
  for(const m of H.done.concat(H.missiles)){
   const tr=el('tr'),on=m.state==='LOST'?'lost it':['on the engines','on a flare','on a fire','on a fire'][m.onKind]||'';
   tr.append(Object.assign(el('td'),{innerHTML:'<b>'+mm(m.born)+'</b><div class="why">'+(m.kind==='old'?'old launcher':'newer launcher')+'</div>'}),
    el('td','why','at '+cs(m.target)+' · '+(m.end?m.end:'in flight, '+on)));
   mt.append(tr);
  }
  tally.append(mt);
 }
 /* the men */
 const raid=M.raid.map((i     )=>sim.units[i]),def=sim.units.filter((u     )=>u.team===1);
 const n=(L     ,s     )=>L.filter((u     )=>stateOf(u)===s).length;
 tally.append(el('div','rv-side','THE RAID · '+(n(raid,'up')+n(raid,'aboard'))+' OF '+raid.length+' STANDING · '+n(raid,'down')+' DOWN · '+n(raid,'dead')+' DEAD'));
 tally.append(el('div','rv-side','THE DEFENCE · '+n(def,'up')+' OF '+def.length+' STANDING · '+n(def,'down')+' DOWN · '+n(def,'dead')+' DEAD'+(n(def,'taken')?' · '+n(def,'taken')+' TAKEN':'')));
 const Q=M.qrf;tally.append(el('div','why','Quick reaction force: '+(Q.arrived!=null?'at the mall since '+mm(Q.arrived):Q.rolling!=null?'on the road since '+mm(Q.rolling):Q.called!=null&&sim.time>=Q.called?'called at '+mm(Q.called)+', turning out':Q.called!=null?'the report is going up':'not called')));
 for(const e of M.events.slice(0,7))tally.append(el('div','rv-ev',mm(e.t)+'  '+e.text));
 const row=el('div','rv-row');
 const b=(t     ,f     ,tip      ,off      )=>{const x=el('button',null,t);x.onclick=f;if(tip)x.title=tip;if(off)x.disabled=true;row.append(x);};
 b('AGAIN',()=>{if(REC.spec)launch(REC.seed,REC.spec);},'The same raid from the same seed');
 b('NEW SEED',()=>{if(REC.spec)launch(freshSeed(),REC.spec);},'The same sides, another day');
 b('THE APRON',()=>frame('apron'));b('THE MALL',()=>frame('mall'));
 const cabin=!!(window.CinderGL&&CinderGL.cabin);
 b('RIDE IN',()=>startRide('rider'),'BERKUT 1, the first assault\'s machine gunner on the port bench: his eyes, in the air, out of the door and on (B the cabin camera, [ ] seat by seat, F yours once he is out, I or ESC back)',!cabin||!rider());
 b('THE COCKPIT',()=>startRide('cockpit'),'The commander\'s eye in the left seat of a transport (free camera: \\ to leave)',!cabin);
 b('THE DOOR GUN',()=>startRide('gunner'),'The flight engineer\'s eye behind the door gun, laid where it is laid (free camera: \\ to leave)',!cabin);
 if(cabin)b('STEADY VIEW '+(CinderGL.cabin.steady?'ON':'OFF'),()=>{CinderGL.cabin.steady=!CinderGL.cabin.steady;lastDraw=-1;drawTally();},
  'On: the trunk\'s sway kept out of the eye, head turns capped at 400 degrees a second, the edges darkened while the view turns fast, the pilot\'s head not levelled. Off: as he feels it. The horizon is never levelled either way.');
 b('THE SCREEN',open);
 tally.append(row);
}
function tick(){try{drawTally();}catch(e){}setTimeout(()=>requestAnimationFrame(tick),500);}

function boot(){
 if(!screen)build();close();tick();
 const ways=window.CinderPlayHub&&CinderPlayHub.ways;
 if(ways&&!ways.some((g     )=>g.group==='AIR ASSAULT')){
  const i=Math.max(0,ways.findIndex((g     )=>g.group==='LANDINGS'));
  ways.splice(i,0,{group:'AIR ASSAULT',note:'Helicopters, flown and shot at as what they are: rounds find the parts, the crews and the men in the cabin. A raid on a very large map: an airfield on the Vir, a mall across the road, the edge of a town (Over the river 7.4).',
   items:[{key:'river',title:'Over the river',isNew:true,open,line:'Four Mi-8s and two Ka-52s, low over the Vir for the post in the mall: land on the apron among the burning aircraft, rush the mall, take the case, get out. Its officer may burn it or carry it away; the town\'s quick reaction force is coming.'}]});
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.CinderRiverUI={open,close,matches:MATCHES,rec:REC,frame,launch,startRide,stopRide,rider,riding:()=>window.CinderGL&&CinderGL.cabin?CinderGL.cabin.crew.riding:null};
})();
