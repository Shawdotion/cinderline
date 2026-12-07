/* GENERATED from src/proving-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The proving ground in the page (the haul, piece two): the card, the board, the camera on a lorry, a lorry taken.

   THE CHOICE   PLAY → The proving ground opens a small card: which lorries go round (a mixed fleet at work, all of
                them laden, or the same laden 3-tonner with four drivers from untrained to elite), the day (dry, rain,
                snow) and the hour (day, night). It launches the sandbox's barren field with S.settings.proving
                (proving.ts lays the course and puts the lorries on it); the sandbox's editor is put away and it runs.
   THE BOARD    A quiet panel at the top right, folded to a tab when wanted: each lorry by its colour and number, what
                it is and carries, its driver and his level, its speed, the road it is on, its rounds and its last
                round's time; the lorry the camera is on; the last lines of the book.
   THE CAMERA   Behind a lorry (pov.js's chase eye); FOLLOW changes lorry. TAKE THE WHEEL puts you in its seat with
                drive-control.js's keys (W throttle, S brake and reverse, A D the wheel, SPACE the handbrake, F to let
                go): its driver gives you the lorry and takes it back when you let go.

   Reads sim.proving; writes nothing into the battle but what launchOperation, pov.js and drive-control.js do. */
(function(){
'use strict';
if(typeof document==='undefined'||typeof launchOperation!=='function'||!window.CinderSim||!CinderSim.Simulation.proving)return;
const S=CinderSim.Simulation,PV=S.proving;
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const live=()=>{try{return window.sim&&sim.proving&&sim.provingScene?sim:null;}catch(e){return null;}};

const css=document.createElement('style');
css.textContent=`
body.haul-on #sandboxLab{display:none!important}
#haulBoard{position:fixed;right:14px;top:58px;z-index:38;width:372px;display:none;background:var(--ui-panel,#f7f9f6f2);
 border:1px solid var(--ui-line,#c3cfc8);border-radius:6px;box-shadow:var(--ui-shadow);padding:8px 10px;color:var(--ui-ink,#2f3f45);
 font:11px/1.35 var(--ui-font,system-ui)}
#haulBoard.on{display:block}
#haulBoard .hb-top{display:flex;justify-content:space-between;padding-right:46px;font:600 11px/1.3 var(--ui-mono,monospace);letter-spacing:.03em}
#haulBoard .hb-sub{font:10px/1.3 var(--ui-mono,monospace);color:var(--ui-ink-2,#4d626b)}
#haulBoard table{width:100%;border-collapse:collapse;margin-top:5px;font:10.5px/1.45 var(--ui-mono,monospace)}
#haulBoard th{font:600 8.5px/1.2 var(--ui-font);letter-spacing:.1em;color:var(--ui-ink-3,#71858d);text-align:left;padding:0 3px}
#haulBoard td{padding:1px 3px;white-space:nowrap}
#haulBoard tr.watched td{background:var(--ui-blue-soft,#d6e7ee)}
#haulBoard td.n{max-width:128px;overflow:hidden;text-overflow:ellipsis}
#haulBoard td em{font-style:normal;color:var(--ui-ink-3,#71858d)}
#haulBoard i.sw{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:4px;vertical-align:-1px;box-shadow:0 0 0 1px #0003}
#haulBoard .hb-car{font:10.5px/1.4 var(--ui-mono,monospace);margin-top:5px;color:var(--ui-ink-2,#4d626b)}
#haulBoard .hb-tools{display:flex;gap:4px;flex-wrap:wrap;margin:6px 0 2px}
#haulBoard button,#haulPick button{font:600 9px/1 var(--ui-font);letter-spacing:.05em;padding:5px 6px;border-radius:4px;border:1px solid var(--ui-line,#c3cfc8);
 background:var(--ui-panel-solid,#fff);color:var(--ui-ink,#2f3f45);cursor:pointer}
#haulBoard button.on,#haulPick button.on{background:var(--ui-accent,#5c7d52);color:#fff;border-color:var(--ui-accent,#5c7d52)}
#haulBoard .hb-log{font-size:10.5px;color:var(--ui-ink-2,#4d626b);border-top:1px solid var(--ui-line-soft,#d8e0da);margin-top:5px;padding-top:4px}
#haulBoard .hb-log div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#haulBoard .hb-log em{font:9.5px var(--ui-mono,monospace);font-style:normal;color:var(--ui-ink-3,#71858d);margin-right:5px}
#haulBoardTab{position:fixed;right:14px;top:58px;z-index:38;display:none;font:600 9.5px/1 var(--ui-font,system-ui);letter-spacing:.08em;
 padding:6px 9px;border-radius:4px;border:1px solid var(--ui-line,#c3cfc8);background:var(--ui-panel,#f7f9f6f2);color:var(--ui-ink,#2f3f45);cursor:pointer}
#haulBoardTab.on{display:block}
#haulPick{position:fixed;inset:0;z-index:2000;display:none;align-items:center;justify-content:center;background:#141a1c99}
#haulPick.on{display:flex}
#haulPick .cp{width:min(480px,calc(100vw - 32px));background:var(--ui-panel,#f7f9f6);border:1px solid var(--ui-line,#c3cfc8);border-radius:8px;
 box-shadow:var(--ui-shadow);padding:14px 16px;color:var(--ui-ink,#2f3f45);font:12px/1.45 var(--ui-font,system-ui)}
#haulPick h2{margin:0 0 2px;font:600 13px/1.3 var(--ui-font);letter-spacing:.12em}
#haulPick p{margin:4px 0 10px;color:var(--ui-ink-2,#4d626b)}
#haulPick h3{margin:10px 0 4px;font:600 9.5px/1.2 var(--ui-font);letter-spacing:.14em;color:var(--ui-ink-3,#71858d)}
#haulPick .cp-opts{display:flex;flex-direction:column;gap:4px}
#haulPick .cp-opts button{text-align:left;font:500 11px/1.3 var(--ui-font);padding:6px 8px;letter-spacing:0}
#haulPick .cp-row{display:flex;gap:4px;flex-wrap:wrap}
#haulPick .cp-go{display:flex;gap:6px;justify-content:flex-end;margin-top:12px}
#haulPick .cp-go button{font-size:10px;padding:7px 12px}
`;
document.head.append(css);

/* ---- the choice ------------------------------------------------------------------------------------------------ */

const FLEETS=[
 {key:'mixed',label:'A fleet at work: 3-tonners, field transports, the bowser, the crash tender and the low-loader with an excavator, laden and empty, drivers of every level'},
 {key:'laden',label:'All of them laden: three 3-tonners of ammunition, stores, a full bowser, a dozer on the low-loader, trained drivers'},
 {key:'drivers',label:'One lorry, four drivers: the same laden 3-tonner driven by an untrained, a trained, a skilled and an elite driver'},
 {key:'artics',label:'Articulated lorries: tractor units drawing a flatbed of steel, a box van of stores, a full fuel tanker, a dozer on a low-bed, and an empty flatbed'},
 {key:'road',label:'A road at work: artics and rigid lorries together, laden, on every kind of road'},
];
/* the day as chosen: not placed and dated by the atlas (atlas-place.ts), whose day comes first (season.js) and would make
   a dry summer's day a December one under snow */
const DAYS=[
 {key:'dry',label:'Dry',title:'A summer’s day: the roads dry.',set:{season:'summer',weather:'CLEAR',atlas:false}},
 {key:'rain',label:'Rain',title:'A summer’s day in the rain: the made roads at seven tenths of their grip, the gravel and the track worse.',set:{season:'summer',weather:'RAIN',atlas:false}},
 {key:'snow',label:'Snow',title:'Deep winter, snow falling: packed snow on the roads, a quarter of the grip.',set:{season:'deepwinter',weather:'SNOWFALL',atlas:false}},
 {key:'atlas',label:'As it falls',title:'The day the atlas gives the battle: its place, its date and its weather, whatever they are.',set:{}},
];
const HOURS=[{key:'day',label:'Day',set:{timeOfDay:'day'}},{key:'night',label:'Night',set:{timeOfDay:'night'}}];
const pick={fleet:FLEETS[0],day:DAYS[0],hour:HOURS[0]};
const scr=el('div');scr.id='haulPick';
{
 const C=PV.course;
 const box=el('div','cp');
 box.append(el('h2',null,'THE PROVING GROUND'),el('p',null,'The battle’s lorries at work on every kind of road, on one loop of about 7.8 km: '+
  'a highway at 80 km/h past a hill, a slip road, a town’s square corners on setts, a rolling country road, a gravel pass over a ridge in widened hairpins, and a rutted dirt track through a hollow. '+
  'Each driver is the battle’s own and keeps his lane and the limits; each lorry is its body, its weight and its load.'));
 box.append(el('h3',null,'WHO GOES ROUND'));
 const opts=el('div','cp-opts');
 for(const f of FLEETS){const b=el('button',null,f.label);b.dataset.k=f.key;b.onclick=()=>{pick.fleet=f;paintPick();};opts.append(b);}
 box.append(opts,el('h3',null,'THE DAY'));
 const days=el('div','cp-row cp-days');
 for(const d of DAYS){const b=el('button',null,d.label);b.dataset.d=d.key;b.title=d.title;b.onclick=()=>{pick.day=d;paintPick();};days.append(b);}
 box.append(days,el('h3',null,'THE HOUR'));
 const hours=el('div','cp-row cp-hours');
 for(const h of HOURS){const b=el('button',null,h.label);b.dataset.h=h.key;b.onclick=()=>{pick.hour=h;paintPick();};hours.append(b);}
 box.append(hours);
 const go=el('div','cp-go'),bClose=el('button',null,'CLOSE'),bGo=el('button','on','TO THE ROAD →');
 bClose.onclick=close;bGo.onclick=()=>launch(pick.fleet,pick.day,pick.hour);
 go.append(bClose,bGo);box.append(go);
 scr.append(box);
 scr.onclick=(e     )=>{if(e.target===scr)close();};
}
document.body.append(scr);
addEventListener('keydown',e=>{if(e.key==='Escape'&&scr.classList.contains('on')){e.preventDefault();close();}});
function paintPick(){
 for(const b of scr.querySelectorAll('.cp-opts button'))b.classList.toggle('on',b.dataset.k===pick.fleet.key);
 for(const b of scr.querySelectorAll('.cp-days button'))b.classList.toggle('on',b.dataset.d===pick.day.key);
 for(const b of scr.querySelectorAll('.cp-hours button'))b.classList.toggle('on',b.dataset.h===pick.hour.key);
}
function open(){paintPick();scr.classList.add('on');}
function close(){scr.classList.remove('on');}

/* ---- the camera and the wheel ------------------------------------------------------------------------------------- */

const board={open:true,watch:null,el:el('div'),tab:el('button',null,'THE PROVING GROUND')};
board.el.id='haulBoard';board.tab.id='haulBoardTab';board.tab.title='The proving ground: every lorry, its road, its rounds.';
const vOf=(s     ,no     )=>{const L=s.proving.lorries.find((q     )=>q.no===no);return L?s.vehicles.find((v     )=>v.id===L.vid):null;};
function watch(no     ){
 const s=live();if(!s)return;
 board.watch=no;
 const v=vOf(s,no);if(!v||!window.CinderPOV)return;
 try{
  if(window.CinderDrive&&CinderDrive.active()&&CinderDrive.vehicle()!==v)CinderDrive.letGo();
  CinderPOV.enter(v);
  if(window.CinderGL&&CinderGL.pov&&CinderGL.pov.target===v)CinderGL.pov.mode='chase';
 }catch(e){}
 paint();
}
function takeWheel(no     ){
 const s=live();if(!s)return;
 const v=vOf(s,no);if(!v)return;
 if(window.CinderDrive&&CinderDrive.active()){CinderDrive.letGo();paint();return;}
 if(!window.CinderPOV||!CinderPOV.active()||!window.CinderGL||CinderGL.pov.target!==v)watch(no);
 try{if(window.CinderDrive)CinderDrive.take(v);}catch(e){}
 paint();
}
function launch(fleet     ,day     ,hour     ){
 close();
 const seed=typeof freshSeed==='function'?freshSeed():1;
 launchOperation(seed,true,{mode:'sandbox',environment:'barren',weather:'CLEAR',timeOfDay:'day',squads:2,mapSize:240,drones:0,...day.set,...hour.set,proving:{fleet:fleet.key}});
 /* the sandbox's launch pauses for its editor (sandbox-ui.js): the proving ground runs; the battle before's card is put away */
 try{labPlacing=false;}catch(e){}
 try{paused=false;}catch(e){}
 const op=document.getElementById('ccOpfor');if(op)op.classList.add('hidden');
 const s=live();if(!s)return;
 board.open=true;
 watch(1);
 paint();
}

/* ---- the board ---------------------------------------------------------------------------------------------------- */

const B=board.el;
const head=el('div','hb-top'),sub=el('div','hb-sub'),table=el('table'),carLine=el('div','hb-car'),follow=el('div','hb-tools'),tools=el('div','hb-tools'),log=el('div','hb-log');
const mk=(t     ,title     ,fn     )=>{const b=el('button',null,t);b.title=title;b.onclick=fn;return b;};
const bWheel=mk('TAKE THE WHEEL (F)','Drive the lorry the camera is on: F, or this (W S A D, SPACE the handbrake, F again to let go).',()=>{if(board.watch!=null)takeWheel(board.watch);});
const bFold=mk('FOLD','Fold the board to a tab.',()=>{board.open=false;paint();});
tools.append(bWheel,bFold);
B.append(head,sub,table,carLine,follow,tools,log);
board.tab.onclick=()=>{board.open=true;paint();};
document.body.append(B,board.tab);
const swatch=(L     )=>{const i=el('i','sw');i.style.background=L.colour;return i;};
const clsName=(k     )=>((S.vehicleClasses||{})[k]||{}).name||k;
let followKey='';
function paint(){
 const s=live();
 document.body.classList.toggle('haul-on',!!s);
 B.classList.toggle('on',!!s&&board.open);board.tab.classList.toggle('on',!!s&&!board.open);
 if(!s)return;
 const R=s.proving,T=S.circuit.tracks[R.course];
 head.textContent='';head.append(el('span',null,'THE PROVING GROUND'),el('span',null,PV.clock(s.time-R.t0)));
 sub.textContent=(T?(T.L/1000).toFixed(1)+' km a round · ':'')+R.lorries.length+' lorries · '+(s.weather||'CLEAR').toLowerCase()+(s.timeOfDay==='night'?' · night':'');
 table.textContent='';
 const hr=el('tr');for(const h of ['','LORRY','DRIVER','KM/H','ON','RND','LAST'])hr.append(el('th',null,h));table.append(hr);
 for(const L of R.lorries){
  const tr=el('tr');if(L.no===board.watch)tr.className='watched';
  const a=el('td');a.append(swatch(L),document.createTextNode('#'+L.no));
  const n=el('td','n');n.textContent=clsName(L.cls)+' ';const w=el('em',null,L.what);n.append(w);n.title=clsName(L.cls)+': '+L.what;
  const sec=T?T.sections[L.sec]:null;
  tr.append(a,n,el('td',null,L.level),el('td',null,String(Math.round(L.speed*3.6))),el('td','n',L.tipped?'ON ITS SIDE':L.stuck?'stuck':sec?sec.name.replace(/^the /,''):''),
   el('td',null,String(L.rounds)),el('td',null,PV.clock(L.last)));
  tr.onclick=()=>watch(L.no);tr.style.cursor='pointer';
  table.append(tr);
 }
 const W=board.watch!=null?R.lorries.find((q     )=>q.no===board.watch):null;
 if(W){const v=vOf(s,W.no),b=v&&v._ch;
  carLine.textContent='#'+W.no+' '+clsName(W.cls)+', '+W.name+' ('+W.level+'): '+(b?(b.m/1000).toFixed(1)+' t':'')+' · '+Math.round(W.speed*3.6)+' km/h · best round '+PV.clock(W.best)+
   ' · top '+Math.round(W.top*3.6)+' km/h'+(v&&v.handDriven?' · YOU ARE DRIVING':'');}
 else carLine.textContent='';
 bWheel.classList.toggle('on',!!(window.CinderDrive&&CinderDrive.active()));
 const key=R.lorries.map((L     )=>L.no).join(',');
 if(key!==followKey){followKey=key;follow.textContent='';for(const L of R.lorries){const b=el('button');b.append(swatch(L),document.createTextNode('FOLLOW #'+L.no));b.dataset.no=String(L.no);b.title='The camera behind #'+L.no+', '+clsName(L.cls)+'.';b.onclick=()=>watch(L.no);follow.append(b);}}
 for(const b of follow.children)b.classList.toggle('on',+b.dataset.no===board.watch);
 log.textContent='';
 for(const e of R.events.slice(0,5)){const d=el('div');d.append(el('em',null,PV.clock(e.t-R.t0)),document.createTextNode(e.text));log.append(d);}
}
setInterval(paint,500);

window.CinderProvingUI={open,close,launch,watch,takeWheel,fleets:FLEETS,days:DAYS,hours:HOURS,board};
})();
