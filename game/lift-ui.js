/* GENERATED from src/lift-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Lift after lift 7.5 — the battle's screen (mode-lift.js). Browser only; composition only: it builds S.settings through
   S.liftSettings and launches as Over the river does (launchOperation), so a battle in the page and one headless with the
   same spec and seed are the same battle.

   THE SCREEN: battles that start at a click (the default, more cells, fewer lifts, the works' own frames of year four, no
   gunships, dusk, rain) and every detail: how many cells the works holds the airfield with, how many transports a lift
   and how many lifts the brigade has, the gunships, the year, the light, the weather, the seed.

   IN THE BATTLE: the panel beside it: the clock; what the brigade's commander reckons (the frames he believes standing,
   at so many men to a frame, against the men he has); each objective and what is happening on it; each lift (called,
   landed, men, what for); the works and the brigade by the numbers; the aircraft; the last of what happened; at the end,
   the verdict and the cost.

   THE CAMERAS: over each objective; RIDE IN, through the eyes of the machine gunner of the first assault section in the
   leading transport of the lift on its way in (river-cabin.js); THE COCKPIT and THE DOOR GUN (free-cam.js). Presentation
   only: nothing here is read by the battle. */
(function(){
'use strict';
if(typeof document==='undefined'||typeof launchOperation!=='function')return;
const SIM=window.CinderSim&&CinderSim.Simulation;
if(!SIM||!SIM.liftSettings)return;
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const q=(id     )     =>document.getElementById(id);
const mm=(t     )=>{t=Math.max(0,Math.round(t));return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');};
const css=`
#lfScreen{position:fixed;inset:0;z-index:9000;display:none;overflow:auto;background:rgba(232,236,233,.97);color:var(--ui-ink,#24343b);font:12px/1.4 var(--ui-font,system-ui)}
#lfScreen .lf-in{max-width:1080px;margin:0 auto;padding:18px 18px 40px}
#lfScreen h2{margin:0;font:700 18px/1.2 var(--ui-font,system-ui);letter-spacing:.06em}
#lfScreen .lf-sub{margin:4px 0 0;color:var(--ui-ink-2,#4d626b);max-width:860px}
#lfScreen .lf-head{display:flex;gap:12px;align-items:flex-start;justify-content:space-between}
#lfScreen .lf-g{margin:16px 0 6px;font:600 10px/1 var(--ui-mono,monospace);letter-spacing:.14em;color:var(--ui-ink-3,#71858d)}
#lfScreen .lf-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px}
#lfScreen .lf-card{display:flex;flex-direction:column;gap:5px;padding:10px 11px;border:1px solid var(--ui-line-soft,#d8e0da);border-radius:6px;background:#fff;cursor:pointer;text-align:left;font:inherit;color:inherit}
#lfScreen .lf-card:hover{border-color:var(--ui-accent,#5c7d52);box-shadow:0 1px 4px rgba(0,0,0,.08)}
#lfScreen .lf-card b{font-size:12px}#lfScreen .lf-card p{margin:0;color:var(--ui-ink-2,#4d626b)}
#lfScreen .lf-form{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#lfScreen .lf-col{padding:10px;border:1px solid var(--ui-line-soft,#d8e0da);border-radius:6px;background:#fff}
#lfScreen label{display:flex;justify-content:space-between;gap:8px;align-items:center;margin:4px 0}
#lfScreen select,#lfScreen input[type=number]{flex:0 0 58%;min-width:0;font:inherit;padding:2px 4px}
#lfScreen button.lf-go{padding:8px 18px;border:0;border-radius:4px;background:var(--ui-accent,#5c7d52);color:#fff;font:700 11px/1 var(--ui-font,system-ui);letter-spacing:.1em;cursor:pointer}
#lfScreen button.lf-x,#lfTally button{padding:5px 10px;border:1px solid var(--ui-line,#c3cfc8);border-radius:4px;background:var(--ui-bg,#f3f6f4);cursor:pointer;font:600 10px/1 var(--ui-font,system-ui);letter-spacing:.06em}
#lfTally{position:fixed;right:10px;top:64px;z-index:8400;display:none;width:min(420px,46vw);max-height:80vh;overflow:auto;padding:8px 9px;border:1px solid var(--ui-line,#c3cfc8);border-radius:6px;background:rgba(247,249,248,.94);font:11px/1.35 var(--ui-font,system-ui);color:var(--ui-ink,#24343b)}
#lfTally h3{margin:0 0 2px;font:700 12px/1.2 var(--ui-font,system-ui);letter-spacing:.08em}
#lfTally .lf-top{display:flex;flex-wrap:wrap;gap:4px 10px;margin:2px 0 6px;font:600 10px/1.3 var(--ui-mono,monospace);color:var(--ui-ink-2,#4d626b)}
#lfTally .lf-reckon{margin:4px 0;padding:5px 6px;border-radius:4px;background:#eef2ef;font-weight:600}
#lfTally .lf-reckon.short{background:#f6e7df;color:#7a3b21}
#lfTally .lf-verdict{margin:6px 0;padding:6px;border-radius:4px;background:#e2efe0;font-weight:700}
#lfTally .lf-verdict.bad{background:#f3e0d8}
#lfTally table{width:100%;border-collapse:collapse}#lfTally td{padding:1px 3px;vertical-align:top;border-top:1px solid #e3e8e5}
#lfTally .why{color:var(--ui-ink-2,#56686f);font-size:10px}
#lfTally .lf-ev{margin:2px 0;color:var(--ui-ink-2,#4d626b)}
#lfTally .lf-row{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0 2px}
#lfTally .lf-side{margin:6px 0 2px;font:700 10px/1.2 var(--ui-mono,monospace);letter-spacing:.1em;color:var(--ui-ink-3,#71858d)}
#lfTally .lf-st{font:700 9px/1 var(--ui-mono,monospace);letter-spacing:.08em;padding:2px 4px;border-radius:3px;background:#e9edea}
#lfTally .lf-st.HELD{background:#f3e0d8;color:#7a3b21}#lfTally .lf-st.ASSAULT{background:#f6eccf;color:#6b5418}#lfTally .lf-st.TAKEN{background:#e2efe0;color:#2f5a28}`;
const style=el('style');style.textContent=css;document.head.append(style);

/* ---- what the screen offers ---- */
const YEARS={one:'Year one: the treaty frames (S3s, a few S5s)',four:'Year four: the works\' own (S5s, Lances, a Hound)',nine:'Year nine: the Hounds'};
const MATCHES=[
 {title:'Lift after lift',line:'Year one. Four cells of treaty frames hold the tower, the terminal, the mall and the hangars: twenty-eight frames, S3s mostly. The brigade has eight Mi-8s, four Ka-52s and six lifts of 160 men, and sends them as it needs them.',spec:{}},
 {title:'Five cells',line:'A fifth cell among the parked aircraft on the apron, which goes for whatever lands near it. Thirty-five frames.',spec:{cells:5}},
 {title:'Six cells',line:'And a sixth in the blocks of flats on the road to the town. Forty-two frames, and eight lifts to take them with.',spec:{cells:6,lifts:8}},
 {title:'Three cells, three lifts',line:'The tower, the terminal and the mall, and only three lifts to take them with.',spec:{cells:3,lifts:3}},
 {title:'The works\' own',line:'Year four: S5s that a head shot only blinds, Lances, the M-6, now and then a Hound. The brigade has AP for its machine guns and marksmen, half its men are taught where to shoot, and it has eight lifts.',spec:{year:'four',lifts:8}},
 {title:'No gunships',line:'The Ka-52s are needed elsewhere: the brigade goes in with rifles, machine guns and rockets alone.',spec:{escorts:0}},
 {title:'At dusk',line:'The same battle as the light goes. The frames see in the dark; the brigade has goggles.',spec:{timeOfDay:'dusk'}},
 {title:'In the rain',line:'Low cloud and rain: the gunships see less, and so does everybody.',spec:{weather:'RAIN'}}
];
const REC={seed:null,spec:null};
let screen     =null,tally     =null,lastDraw=-1,ride=null;

function build(){
 screen=el('div');screen.id='lfScreen';
 const inn=el('div','lf-in');screen.append(inn);
 const head=el('div','lf-head');
 const t=el('div');t.append(el('h2',null,'LIFT AFTER LIFT'),el('p','lf-sub',
  'In the first year of the war with the Foundry its treaty frames came over the Vir in the night and took the airfield on the west bank and the mall across the road from it. '+
  'Zarechye\'s air assault brigade is sent to take it back, lift after lift, for as long as it takes. Ball sparks off a frame\'s chest: what stops one is a round in an S3\'s skull, a rocket, a gunship\'s cannon, or luck in a joint. '+
  'Before each lift the planners read the airfield for dead ground, as the raid\'s commander read the mall; the brigade\'s commander sends the next lift while he reckons he needs it, and holds it while he has enough. '+
  'Nothing is scripted after the first aircraft takes off.'));
 const x=el('button','lf-x','CLOSE');x.onclick=close;head.append(t,x);inn.append(head);
 inn.append(el('div','lf-g','BATTLES'));
 const grid=el('div','lf-grid');
 for(const m of MATCHES){const b=el('button','lf-card');b.append(el('b',null,m.title),el('p',null,m.line));b.onclick=()=>{close();launch(freshSeed(),m.spec);};grid.append(b);}
 inn.append(grid);
 inn.append(el('div','lf-g','EVERY DETAIL'));
 const form=el('div','lf-form'),c1=el('div','lf-col'),c2=el('div','lf-col');
 const sel=(id     ,label     ,opts     ,pick     )=>{const l=el('label');l.append(el('span',null,label));const s=el('select');s.id=id;s.innerHTML=Object.entries(opts).map(([k,v])=>'<option value="'+k+'"'+(k===pick?' selected':'')+'>'+v+'</option>').join('');l.append(s);return l;};
 const num=(id     ,label     ,v     ,min     ,max     )=>{const l=el('label');l.append(el('span',null,label));const i=el('input');i.type='number';i.id=id;i.value=v;i.min=min;i.max=max;l.append(i);return l;};
 c1.append(sel('lfYear','The year',YEARS,'one'),num('lfCells','Cells of frames (3-6)',4,3,6),num('lfHelis','Transports a lift (Mi-8)',8,2,10),num('lfLifts','Lifts the brigade has (1-8)',6,1,8),num('lfEsc','Gunships (Ka-52)',4,0,4));
 c2.append(sel('lfTime','Light',{day:'Day',dusk:'Dusk',night:'Night'},'day'),sel('lfWeather','Weather',{CLEAR:'Clear',RAIN:'Rain',FOG:'Fog'},'CLEAR'),num('lfSeed','Seed (blank: new)','',1,999999999));
 form.append(c1,c2);inn.append(form);
 const go=el('button','lf-go','GO');go.onclick=()=>{const seed=+q('lfSeed') .value||freshSeed();close();launch(seed,specOf());};
 const row=el('div','lf-row');row.style.marginTop='10px';row.append(go);inn.append(row);
 document.body.append(screen);
 tally=el('div');tally.id='lfTally';document.body.append(tally);
}
const lim=(v     ,a     ,b     ,d     )=>{v=Math.round(+v);return Number.isFinite(v)?Math.max(a,Math.min(b,v)):d;};
function specOf(){return{year:q('lfYear') .value,cells:lim(q('lfCells') .value,3,6,4),helis:lim(q('lfHelis') .value,2,10,8),lifts:lim(q('lfLifts') .value,1,8,6),escorts:lim(q('lfEsc') .value,0,4,4),
 timeOfDay:q('lfTime') .value,weather:q('lfWeather') .value};}
function freshSeed(){return typeof window.freshSeed==='function'?window.freshSeed():(Math.random()*1e8|0)+1;}
function open(){if(!screen)build();screen.style.display='block';}
function close(){if(screen)screen.style.display='none';}
function launch(seed     ,spec     ){
 const ov=SIM.liftSettings(spec);ov.lift.seed=seed;
 REC.seed=seed;REC.spec=spec;stopRide();
 launchOperation(seed,true,ov);
 frame('apron');
}

/* ---- the cameras ---- */
const VIEWS     ={apron:{x:1110,y:650,z:1.4},tower:{x:1600,y:630,z:3},terminal:{x:1120,y:775,z:2.6},mall:{x:1000,y:955,z:3.4},hangars:{x:530,y:585,z:2.6},flats:{x:445,y:1010,z:3}};
function frame(where     ){
 try{
  stopRide();
  if(window.CinderFreeCam&&CinderFreeCam.active())CinderFreeCam.exit();
  if(window.CinderPOV&&CinderPOV.active&&CinderPOV.active())CinderPOV.exit();
  const at=VIEWS[where]||VIEWS.apron;
  zoom=at.z;rotation=.6;pan={x:0,y:0};const p=project(at.x,at.y,0);pan={x:W/2-p.x,y:(window.innerHeight-95)/2-p.y};
 }catch(e){}
}
/* The leading transport of the lift on its way in (or of the last one), and the man RIDE IN puts you in: its assault
   section's machine gunner. It can be had once the aircraft is over the map's edge, for as long as he is aboard. */
function leadTransport(){
 const M=sim.lift;if(!M||!M.lifts.length)return null;
 for(let i=M.lifts.length-1;i>=0;i--){const L=M.lifts[i];const h=sim.rotorById(L.aircraft[0]);if(h&&h.lift&&h.lift.state==='INBOUND'&&h.lift.n===L.n)return h;}
 return null;
}
function rider(){
 const h=leadTransport();if(!h||h.state==='WAITING'||h.state==='GONE'||!(h.x<sim.map.w))return null;
 const ids=h.seats.filter((id     )=>id!=null).map((id     )=>sim.unitById(id)).filter((u     )=>u&&u.aboardHost===h&&!u.dead);
 return ids.find((u     )=>u.weapon==='MG'&&u.liftJob==='assault')||ids[1]||ids[0]||null;
}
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
 const lead=leadTransport(),h=alive(lead)?lead:sim.rotors.find(alive);if(!h)return;
 if(window.CinderPOV&&CinderPOV.active())CinderPOV.exit();
 if(CinderGL.cabin.crew.start(h,seat==='gunner'?'gunner':'cockpit'))ride={id:h.id,seat};
}
const POV_MODE=(m     )=>{if(window.CinderGL&&CinderGL.pov)CinderGL.pov.mode=m;};
function stopRide(){ride=null;if(window.CinderGL&&CinderGL.cabin)CinderGL.cabin.crew.stop();}

/* ---- the panel ---- */
const OBJ     ={HELD:'HELD',ASSAULT:'UNDER ASSAULT',TAKEN:'TAKEN'};
const AIR     ={INBOUND:'on a lift',HOME:'going home',READY:'at the pickup zone, ready',GROUNDED:'grounded',LOST:'lost',OUT:'out',
 ENROUTE:'flying',APPROACH:'coming in',LANDED:'on the ground',UNLOADING:'men out',LIFTING:'lifting',HOLDING:'holding',ORBIT:'on station',ATTACK:'running in',FALLING:'going down',DOWN:'DOWN',GONE:'away',WAITING:'waiting'};
function drawTally(){
 let M=null;try{M=sim&&sim.scenario==='lift'&&sim.lift;}catch(e){}
 if(!M){if(tally)tally.style.display='none';return;}
 if(sim.time===lastDraw&&!sim.result)return;lastDraw=sim.time;
 tally.style.display='block';tally.textContent='';
 tally.append(el('h3',null,'LIFT AFTER LIFT · YEAR '+String(M.year).toUpperCase()));
 const top=el('div','lf-top');
 top.append(el('span',null,mm(sim.time)),el('span',null,M.phase),el('span',null,'LIFT '+M.lifts.length+' OF '+M.st.lifts));
 const fleet=M.helis.map((id     )=>sim.rotorById(id)).filter(Boolean),ready=fleet.filter((h     )=>h.lift.state==='READY'&&sim.time>=h.lift.readyAt).length;
 if(M.lifts.length<M.st.lifts)top.append(el('span',null,ready+' OF '+fleet.filter((h     )=>h.lift.state!=='LOST'&&h.lift.state!=='GROUNDED').length+' AIRCRAFT READY'));
 tally.append(top);
 if(sim.result&&M.tally){const T=M.tally,v=el('div','lf-verdict'+(sim.result==='VICTORY'?'':' bad'));
  v.textContent=(sim.result==='VICTORY'?'THE AIRFIELD IS TAKEN — ':'THE AIRFIELD IS NOT TAKEN — ')+T.why+'. '+T.line+(T.perFrame?'; '+T.perFrame+' men dead for every frame destroyed':'')+'.';tally.append(v);}
 const R=M.reckon;
 if(R){const r=el('div','lf-reckon'+(R.short>0?' short':''));
  r.textContent='THE COMMANDER RECKONS: '+R.believed+' frames standing, at '+M.perFrame+' men to a frame '+R.need+'; '+R.standing+' standing on the ground'+(R.inbound?', '+R.inbound+' on the way':'')+
   (M.lifts.length>=M.st.lifts?'. Every lift is flown.':R.short>0?'. He needs the next lift.':'. The next lift is held.');tally.append(r);}
 /* the objectives */
 tally.append(el('div','lf-side','THE AIRFIELD'));
 const ot=el('table');
 for(const o of M.objectives){
  const tr=el('tr'),st=el('span','lf-st '+o.state,OBJ[o.state]||o.state);
  const c1=el('td');c1.append(el('b',null,o.label));
  const c2=el('td');c2.append(st);
  const c3=el('td','why',o.state==='TAKEN'?'at '+mm(o.takenAt)+(o.downs?' · '+o.downs+' frames seen down':''):(o.believed+' frames believed'+(o.downs?' · '+o.downs+' seen down':'')+(o.assaultedAt!=null?' · since '+mm(o.assaultedAt):'')));
  tr.append(c1,c2,c3);ot.append(tr);
 }
 tally.append(ot);
 if(M.unaccounted)tally.append(el('div','why',M.unaccounted+' frame'+(M.unaccounted>1?'s':'')+' unaccounted for, somewhere on the airfield.'));
 /* the lifts */
 tally.append(el('div','lf-side','THE LIFTS'));
 const lt=el('table');
 for(const L of M.lifts){
  const tr=el('tr');
  tr.append(Object.assign(el('td'),{innerHTML:'<b>LIFT '+L.n+'</b>'}),
   el('td','why',(L.n>1?'called '+mm(L.calledAt)+' · ':'')+(L.landedAt!=null?'down '+mm(L.landedAt):'inbound')+' · '+L.aircraft.length+' aircraft · '+L.men+' men'+(L.plan&&L.plan.targets?' · for '+L.plan.targets:'')));
  lt.append(tr);
 }
 tally.append(lt);
 /* the sides */
 const frames=M.frames.map((i     )=>sim.units[i]).filter(Boolean),up=frames.filter((u     )=>sim.liftFighting(u));
 const ser     ={};for(const f of frames){const k='S'+(f.series||3);(ser[k]??={n:0,up:0}).n++;if(sim.liftFighting(f))ser[k].up++;}
 tally.append(el('div','lf-side','THE WORKS · '+up.length+' OF '+frames.length+' FRAMES FIGHTING · '+Object.entries     (ser).map(([k,v])=>k+' '+v.up+'/'+v.n).join(' · ')));
 const raid=M.raid.map((i     )=>sim.units[i]).filter(Boolean);
 const n=(f     )=>raid.filter(f).length;
 tally.append(el('div','lf-side','THE BRIGADE · '+raid.length+' SENT · '+n((u     )=>u.alive&&!u.incapacitated&&!u.aboardHost)+' STANDING · '+n((u     )=>!u.dead&&u.aboardHost)+' ABOARD · '+
  n((u     )=>!u.dead&&(u.incapacitated||!u.alive)&&!u.aboardHost)+' DOWN · '+n((u     )=>u.dead)+' DEAD'));
 /* the aircraft, a line each */
 tally.append(el('div','lf-side','THE AIRCRAFT'));
 const at=el('table');
 for(const h of sim.rotors||[]){
  const tr=el('tr'),lost=Object.entries(h.parts).filter(([k,v]     )=>v&&v.lost).map(([k])=>k).join(', ');
  const life=h.lift?(h.lift.state==='READY'&&sim.time<h.lift.readyAt?(h.type.role==='gunship'?'rearmed in ':'loaded and ready in ')+mm(h.lift.readyAt-sim.time):AIR[h.lift.state]||h.lift.state):'';
  tr.append(Object.assign(el('td'),{innerHTML:'<b>'+h.callsign+'</b>'}),
   el('td','why',(h.state==='GONE'||h.state==='WAITING'?life:(AIR[h.state]||h.state)+(life&&h.type.role==='transport'?' · '+life:''))+(h.men.length?' · '+h.men.length+' aboard':'')+(h.hitsTaken?' · hit '+h.hitsTaken+'×':'')+(lost?' · '+lost+' gone':'')+(h.fire>0?' · ON FIRE':'')));
  at.append(tr);
 }
 tally.append(at);
 for(const e of M.events.filter((e     )=>e.kind!=='call').slice(0,8))tally.append(el('div','lf-ev',mm(e.t)+'  '+e.text));
 const row=el('div','lf-row');
 const b=(t     ,f     ,tip      ,off      )=>{const x=el('button',null,t);x.onclick=f;if(tip)x.title=tip;if(off)x.disabled=true;row.append(x);};
 b('AGAIN',()=>{if(REC.spec)launch(REC.seed,REC.spec);},'The same battle from the same seed');
 b('NEW SEED',()=>{if(REC.spec)launch(freshSeed(),REC.spec);},'The same sides, another day');
 for(const o of M.objectives)b(o.label,()=>frame(o.key));
 b('THE APRON',()=>frame('apron'));
 const cabin=!!(window.CinderGL&&CinderGL.cabin);
 b('RIDE IN',()=>startRide('rider'),'The leading transport of the lift on its way in: its assault section\'s machine gunner, his eyes, in the air, out of the door and on (B the cabin camera, [ ] seat by seat, F yours once he is out, I or ESC back)',!cabin||!rider());
 b('THE COCKPIT',()=>startRide('cockpit'),'The commander\'s eye in the left seat of a transport (free camera: \\ to leave)',!cabin);
 b('THE DOOR GUN',()=>startRide('gunner'),'The flight engineer\'s eye behind the door gun, laid where it is laid (free camera: \\ to leave)',!cabin);
 b('THE SCREEN',open);
 tally.append(row);
}
function tick(){try{drawTally();}catch(e){}setTimeout(()=>requestAnimationFrame(tick),500);}

function boot(){
 if(!screen)build();close();tick();
 const ways=window.CinderPlayHub&&CinderPlayHub.ways;
 if(!ways)return;
 let g=ways.find((x     )=>x.group==='AIR ASSAULT');
 if(!g){const i=Math.max(0,ways.findIndex((x     )=>x.group==='LANDINGS'));g={group:'AIR ASSAULT',note:'Helicopters, flown and shot at as what they are.',items:[]};ways.splice(i,0,g);}
 if(!g.items.some((x     )=>x.key==='lift'))g.items.push({key:'lift',title:'Lift after lift',isNew:true,open,line:'Year one: the treaty frames have taken the airfield. Zarechye\'s air assault brigade comes for it with eight Mi-8s and four Ka-52s, lift after lift, 160 men at a time, for as long as it takes.'});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.CinderLiftUI={open,close,matches:MATCHES,rec:REC,frame,launch,startRide,stopRide,rider,riding:()=>window.CinderGL&&CinderGL.cabin?CinderGL.cabin.crew.riding:null};
})();
