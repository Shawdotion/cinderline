/* GENERATED from src/director.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Battle Director, part two: what is shown (director-stream.js keeps the stream and works out the moments).

     THE PULSE      a slim dark strip in the top bar's empty middle, on the map and through a man's eyes alike: a light for
                    each squad (for each man, in a battle of forty or fewer), blue, red, or amber for the town, lit by every
                    round fired in it and out again in about a tenth of a second, so the flicker is the rate of fire; a red
                    ring round it when one of them is hit. Hover names them; a click goes into the eyes of the man in it who
                    fired last; shift-click pins him to the roster. Beside it, the moment at the top of the list.
     THE KIT        (On air 7.296) at each side's end of the strip, a lamp for each kind of kit it has in the battle, drawn
                    as a small picture rather than a bar: aircraft, fixed-wing drones, reconnaissance quads, bombers, FPVs,
                    mortars, guns, vehicles. Dim while none is up; lit while one is (in the air, on a fire mission, running);
                    white at what it does (a launch, a grenade let go, a strike, a round fired, a pass); a red ring at a
                    loss; grey and struck through when it is all gone. Hover says what is up and what it has done; a click on
                    a drone's lamp goes into the crew flying one, onto its picture.
     ON AIR         (On air 7.296) at each side's outer end its radio's lamp, lit while one of its stations has the net (the
                    battle's own air time, comms.js: from a transmission's start for 0.38 s a word and 0.55 s more); a green
                    cap on the light of the man, the squad or the battery that is talking, and on the radio's own lamp.
                    (Keyed 7.327) The cap is his voice: faint while his switch is down and he says nothing, brighter and
                    thicker with each syllable, more so the harder he speaks (comms.ts airLevel; for the line in the
                    player's ears, the sound itself, comms-ui.ts level). Hover the lamp for who is on the
                    air now, by name, the one in your ears marked; a click goes into his eyes. No names hang over the
                    battle.
     NOW            Tab: into the eyes of the top moment; Tab again within four seconds, the next one down.
     AUTO           D (through a man's eyes) or Shift+Tab (anywhere), or the AUTO light: the auto-director cuts between the
                    moments as a broadcast director does, holding a shot 8 to 15 s and cutting early only for a moment more
                    than twice as big; never to a man who is down. Taking the man (F), Esc or I end it.
     THE DASHBOARD  F2 or the ≡ light: NOW, the five moments with their jumps; ROSTER, the men pinned, each a live card with
                    his heart, stress, blood, rounds, posture, intent, shots, hits, kills, distance and body, and what has
                    just happened to him ("Okafor is under fire", "Martinez is down") — kept for the battle; HUNT, anybody
                    by name, role, squad or side, followed with his trail behind him; COUNT, rounds a minute by side, hit
                    rates, men down over time, rounds left, the infected, 911 calls a minute, and where the shots come from.
                    HONEST shows only what our side knows: enemies it has not seen are not named, found or looked through.
     HELMET CAMS    a pinned man's CAM: his view in a small window, 320 by 180 at about nine pictures a second (GL.eyeShot).
     BRING HIM IN   (6.3.4) HUNT → BRING IN on anybody found (the infected too, asked for by name): the kinds of
                    S.bringInOptions for him (bring-in.js), the ones that fit as buttons and the rest greyed with the
                    reason, given by sim.orderBringIn (bring-in-ui.js's row); and how it goes, from the stream (K.task):
                    under the row, in ORDERS on NOW and HUNT, and a toast when it is taken and when it ends.

   Presentation only: it reads the battle and changes nothing in it (director-stream.js says how), but for the one order
   the player gives from HUNT, which is the battle's own (sim.orderBringIn, sim.cancelBringIn). */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderDirector)return;
const DS=window.CinderDirector,K=DS.K,MOD=DS.model;
const GLr=()=>window.CinderGL||null,POVr=()=>(window.CinderGL&&window.CinderGL.pov)||null;
const $=(q     )=>document.querySelector(q);
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
const esc=(s     )=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])       );
const SIDE_RGB=[[92,172,228],[236,108,84],[226,184,86],[150,184,110]];
const rgba=(s     ,a     )=>{const c=SIDE_RGB[s]||SIDE_RGB[2];return'rgba('+c[0]+','+c[1]+','+c[2]+','+a.toFixed(3)+')';};
const store={get(k     ,d     ){try{const v=localStorage.getItem('cinderline.director.'+k);return v==null?d:JSON.parse(v);}catch(e){return d;}},
 set(k     ,v     ){try{localStorage.setItem('cinderline.director.'+k,JSON.stringify(v));}catch(e){}}};
const live=()=>typeof sim!=='undefined'&&sim&&sim.units?sim:null;

const css=el('style');
css.textContent=`
#dirBar{position:fixed;z-index:330;top:6px;left:50%;height:22px;display:none;align-items:center;gap:6px;padding:0 5px 0 7px;border-radius:11px;box-sizing:border-box;
 background:#1b2427e0;border:1px solid #3a484d;color:#dfe7e9;font:600 10px/1 var(--ui-font,system-ui);user-select:none;max-width:calc(100vw - 16px)}
#dirBar.on{display:flex}
#dirBar.below{top:38px}
#dirBar canvas{display:block;height:14px;cursor:pointer;flex:0 0 auto}
#dirBar .now{flex:1 1 auto;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;cursor:pointer;color:#b9c6ca;font-weight:500}
#dirBar .now b{color:#f3f6f7;font-weight:600}
#dirBar .k{flex:0 0 auto;font:700 8px/1 var(--ui-font,system-ui);letter-spacing:.07em;padding:3px 4px;border:1px solid #56666b;border-radius:3px;color:#9fb0b5;cursor:pointer}
#dirBar .k:hover{color:#fff;border-color:#8da1a7}
#dirBar .k.on{background:#b8463a;border-color:#e0675a;color:#fff}
#dirTip{position:fixed;z-index:340;pointer-events:none;background:#121a1df2;color:#e6ecee;border:1px solid #3a484d;border-radius:4px;padding:5px 7px;
 font:500 11px/1.35 var(--ui-font,system-ui);display:none;max-width:300px}
#dirTip b{font-weight:700}
#dirTip .air{display:inline-block;max-width:100%;vertical-align:bottom;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#dirTip .air i{font-style:normal;color:#8fa1a6}
#dirTip .air.heard{color:#9ff0b4}
#dirToast{position:fixed;z-index:331;left:50%;transform:translateX(-50%);top:32px;display:flex;flex-direction:column;gap:3px;align-items:center;pointer-events:none}
#dirToast div{pointer-events:auto;cursor:pointer;background:#1b2427ea;color:#f1d7a0;border:1px solid #6b5a3a;border-radius:10px;padding:3px 9px;
 font:600 10px/1.25 var(--ui-font,system-ui);animation:dirIn .18s ease-out;max-width:80vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#dirToast div.bad{color:#ffb8aa;border-color:#7a3f36}
#dirToast div.note{color:#cfe0e6;border-color:#46585e}
@keyframes dirIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}
#dirDash{position:fixed;z-index:335;right:10px;top:40px;width:340px;max-height:calc(100vh - 54px);display:none;flex-direction:column;box-sizing:border-box;
 background:#1b2427f2;border:1px solid #3a484d;border-radius:8px;color:#dfe7e9;font:500 11px/1.4 var(--ui-font,system-ui);box-shadow:0 10px 28px #0007}
#dirDash.on{display:flex}
#dirDash .top{display:flex;align-items:center;gap:3px;padding:6px 6px 5px;border-bottom:1px solid #33413f}
#dirDash .tab{font:700 9px/1 var(--ui-font,system-ui);letter-spacing:.08em;padding:5px 7px;border-radius:4px;border:1px solid transparent;background:none;color:#9fb0b5;cursor:pointer}
#dirDash .tab.on{color:#fff;background:#2f3d42;border-color:#4b5c61}
#dirDash .sp{flex:1}
#dirDash label.hon{display:flex;align-items:center;gap:3px;font:600 9px/1 var(--ui-font,system-ui);letter-spacing:.05em;color:#9fb0b5;cursor:pointer}
#dirDash .x{border:0;background:none;color:#9fb0b5;font-size:15px;cursor:pointer;padding:0 4px}
#dirDash .body{overflow:auto;padding:7px 8px 9px;flex:1 1 auto}
#dirDash .mom{display:flex;gap:6px;align-items:center;padding:5px 0;border-bottom:1px dotted #3a484d}
#dirDash .bar{flex:0 0 34px;height:5px;border-radius:3px;background:#2c3a3e;overflow:hidden}
#dirDash .bar i{display:block;height:100%;background:#e0b552}
#dirDash .mom .t{flex:1 1 auto;min-width:0}
#dirDash button.b{font:700 8px/1 var(--ui-font,system-ui);letter-spacing:.06em;padding:4px 5px;border-radius:3px;border:1px solid #56666b;background:#2a373b;color:#e6ecee;cursor:pointer;flex:0 0 auto}
#dirDash button.b:hover{border-color:#8da1a7}
#dirDash button.b.on{background:#3c7fa0;border-color:#5b9cbd}
#dirDash .card{border:1px solid #3a484d;border-left:3px solid var(--c,#56a8e0);border-radius:5px;padding:6px 7px;margin:0 0 7px;background:#212c30}
#dirDash .card.down{opacity:.72;border-left-color:#777}
#dirDash .card .h{display:flex;gap:6px;align-items:baseline}
#dirDash .card .h b{font-size:12px}
#dirDash .sub,#dirDash .dim{color:#8fa1a6}
#dirDash .vit{display:flex;flex-wrap:wrap;gap:3px 9px;margin:3px 0 1px;font-variant-numeric:tabular-nums}
#dirDash .vit span em{font-style:normal;color:#8fa1a6;margin-right:2px}
#dirDash .int{color:#f2d59a}
#dirDash .al{color:#ffb8aa;font-size:10px}
#dirDash .btns{display:flex;gap:4px;margin-top:5px;flex-wrap:wrap}
#dirDash input.q{width:100%;box-sizing:border-box;padding:5px 7px;border-radius:4px;border:1px solid #4b5c61;background:#121a1d;color:#e6ecee;font:500 11px var(--ui-font,system-ui);margin-bottom:6px}
#dirDash .row{display:flex;gap:5px;align-items:center;padding:3px 0;border-bottom:1px dotted #33413f}
#dirDash .row .t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#dirDash .dot{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:4px;vertical-align:middle}
#dirDash h4{margin:8px 0 3px;font:700 9px/1 var(--ui-font,system-ui);letter-spacing:.09em;color:#9fb0b5}
#dirDash table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}
#dirDash td,#dirDash th{padding:2px 3px;text-align:right}
#dirDash th{color:#8fa1a6;font-weight:600;font-size:10px}
#dirDash td:first-child,#dirDash th:first-child{text-align:left}
#dirDash canvas{display:block}
#dirCams{position:fixed;z-index:334;right:10px;bottom:10px;display:flex;flex-direction:column-reverse;gap:6px}
body.dir-dash #dirCams{right:360px;bottom:auto;top:40px;flex-direction:column}
#dirCams .cam{position:relative;width:240px;height:135px;border:1px solid #3a484d;border-radius:6px;overflow:hidden;background:#05080a;box-shadow:0 6px 18px #0006;cursor:pointer}
#dirCams canvas{width:100%;height:100%;display:block}
#dirCams .lab{position:absolute;left:0;right:0;bottom:0;padding:3px 6px;background:linear-gradient(transparent,#000b);color:#e6ecee;font:600 10px/1.2 var(--ui-font,system-ui);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#dirCams .rec{position:absolute;left:6px;top:5px;color:#ff6a5a;font:700 8px/1 var(--ui-font,system-ui);letter-spacing:.08em}
#dirCams .cx{position:absolute;right:3px;top:1px;border:0;background:none;color:#e6ecee;font-size:14px;cursor:pointer}
#dirDash .bring{border:1px solid #4b5c61;border-radius:6px;padding:6px 7px 4px;margin:0 0 7px;background:#212c30}
#dirDash .bring .h{display:flex;gap:6px;align-items:baseline}
#dirDash .bring .h b{font-size:12px}
#dirDash .bring .bi-row{margin:4px 0 2px;padding:5px 0 1px;border-top:1px dotted #3a484d;font:500 11px/1.45 var(--ui-font,system-ui)}
#dirDash .bring .bi-row .bi-h{color:#9fb0b5;font-size:9px}
#dirDash .bring .bi-row button{background:#2a373b;color:#e6ecee;border-color:#6b8a94;font:700 9px/1.6 var(--ui-font,system-ui);letter-spacing:.05em}
#dirDash .bring .bi-row button:hover:not(.off){background:#3c7fa0;border-color:#5b9cbd;color:#fff}
#dirDash .bring .bi-row button.off{background:#1d2629;border-color:#3a484d;color:#66777c}
#dirDash .bring .bi-row button.stop{border-color:#b8463a;color:#ffb8aa}
#dirDash .bring .bi-row .bi-m{color:#b9c6ca}
#dirDash .bring .bi-row .bi-m.err{color:#ffb8aa}
#dirDash .bring .prog{margin-top:3px;font-size:10px;color:#b9c6ca}
#dirDash .bring .who{display:flex;align-items:center;gap:5px;margin-top:4px;font:600 9px/1 var(--ui-font,system-ui);letter-spacing:.06em;color:#9fb0b5}
#dirDash .bring .who select{flex:1;min-width:0;padding:2px 4px;border-radius:3px;border:1px solid #4b5c61;background:#121a1d;color:#e6ecee;font:500 10px var(--ui-font,system-ui)}
#dirDash .bring .prog div{padding:1px 0}
#dirDash .ord{padding:4px 0;border-bottom:1px dotted #33413f;cursor:pointer}
#dirDash .ord:hover{background:#263337}
#dirDash .st{font:700 8px/1 var(--ui-font,system-ui);letter-spacing:.06em;padding:2px 4px;border-radius:3px;background:#2f3d42;color:#cfe0e6;margin-right:4px}
#dirDash .st.ok{background:#2e5a3e;color:#c9f0d4}
#dirDash .st.bad{background:#6a2e27;color:#ffd0c8}
#dirDash .ord .ln{color:#8fa1a6;font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media (max-width:700px){
 #dirDash{left:8px;right:8px;width:auto;top:auto;bottom:8px;max-height:58vh}
 body.dir-dash #dirCams{right:10px;bottom:calc(58vh + 16px)}
 #dirCams .cam{width:176px;height:99px}
 #dirBar .now{display:none}
}`;
document.head.append(css);

/* ---- the elements --------------------------------------------------------------------------------------------------- */
const bar=el('div');bar.id='dirBar';
const cv=el('canvas');cv.title='';
const nowEl=el('span','now');nowEl.title='The moment at the top (Tab: into his eyes)';
const autoK=el('span','k','AUTO');autoK.title='The auto-director: cuts between the moments (D through a man\'s eyes, Shift+Tab anywhere)';
const dashK=el('span','k','≡');dashK.title='The battle dashboard (F2)';
bar.append(cv,nowEl,autoK,dashK);
const tip=el('div');tip.id='dirTip';
const toastBox=el('div');toastBox.id='dirToast';
const dash=el('div');dash.id='dirDash';
const cams=el('div');cams.id='dirCams';
function mount(){if(!bar.isConnected)document.body.append(bar,tip,toastBox,dash,cams);}
if(document.body)mount();else addEventListener('DOMContentLoaded',mount);

/* ---- the state, one battle at a time --------------------------------------------------------------------------------- */
const UI     ={sim:null,cursor:0,lights:[],lightOf:new Int16Array(0),veh:new Map(),builtAt:-1e9,builtN:-1,perMan:false,
 pins:[],cards:new Map(),alerts:new Map(),follow:null,honest:!!store.get('honest',false),tab:store.get('tab','now'),dash:false,
 auto:{on:false,cutAt:-1e9,mine:null,min:8,max:15},tabAt:-1e9,tabIdx:0,lastTick:-1,uiAt:0,wall:performance.now(),cost:0,camMs:0,
 camList:[],q:'',cuts:[],placedAt:-1e9,bring:null,bringRow:null,bringTeam:'',
 /* (On air 7.296) the kit's lamps, the strip's order, and what each lamp was last seen doing */
 kit:[],row:[],kitAt:-1e9,airAt:-1e9,drones:new Map(),vehs:new Map(),shells:new WeakSet(),planes:new WeakMap(),dstat:[null,null],
 airSeen:new Set()};
function reset(s     ){
 UI.sim=s;UI.cursor=DS.stateOf(s).n;UI.lights=[];UI.lightOf=new Int16Array(0);UI.veh.clear();UI.builtAt=-1e9;UI.builtN=-1;
 UI.kit=[];UI.row=[];UI.kitAt=-1e9;UI.drones.clear();UI.vehs.clear();UI.shells=new WeakSet();UI.planes=new WeakMap();UI.dstat=[null,null];
 UI.airSeen.clear();
 UI.bring=null;UI.bringRow=null;UI.bringTeam='';
 UI.pins=[];UI.cards.clear();UI.alerts.clear();UI.follow=null;UI.auto.on=false;UI.auto.mine=null;UI.lastTick=-1;
 for(const c of UI.camList)c.wrap.remove();UI.camList=[];
 autoK.classList.remove('on');
}

/* ---- the Pulse's lights ------------------------------------------------------------------------------------------------ */
function build(s     ){
 const men=s.units.filter((u     )=>u&&!u.zombie&&!u.editorRemoved);
 UI.perMan=men.length<=40;
 const groups=new Map(),of=new Int16Array(s.units.length).fill(-1);
 const key=(u     )=>{const sd=DS.sideOf(u);
  if(UI.honest&&sd===1)return'heard';
  return UI.perMan?'m'+u.id:sd+'|'+(u.squad||(u.police?'POLICE':u.civilian?'TOWN':'—'));};
 for(const u of men){
  const k=key(u);let g=groups.get(k);
  if(!g){g={key:k,side:k==='heard'?1:DS.sideOf(u),label:k==='heard'?'Enemy fire, heard':UI.perMan?DS.nameOf(u):(u.squad||(u.police?'Police':u.civilian?'Townspeople':'—')),
   ids:[],flash:0,hit:0,rate:0,last:-1,lastT:-1e9,x:0,w:0,cap:0,capTo:-1e9,air:[],lv:0,anon:k==='heard'};groups.set(k,g);}
  g.ids.push(u.id);
 }
 /* (On air 7.296) Vehicles fire too: their lamp is in the kit now (buildKit), lit by their fire as a squad's light is. */
 const old=new Map(UI.lights.map((g     )=>[g.key,g]));
 const list=[...groups.values()].sort((a,b)=>a.side-b.side||String(a.label).localeCompare(String(b.label)));
 list.forEach((g,i)=>{const o     =old.get(g.key);if(o){g.flash=o.flash;g.hit=o.hit;g.rate=o.rate;g.last=o.last;g.lastT=o.lastT;g.cap=o.cap;g.capTo=o.capTo;g.air=o.air||[];g.lv=o.lv||0;}for(const id of g.ids)if(id>=0&&id<of.length)of[id]=i;});
 UI.lights=list;UI.lightOf=of;UI.builtN=s.units.length;UI.builtAt=performance.now();
 buildKit(s,list);
 layout();
}
function lightFor(id     ,veh     ){
 if(veh!=null&&veh!==''&&id<0){return UI.veh.get(veh)||null;}
 if(id>=0&&id<UI.lightOf.length){const i=UI.lightOf[id];return i>=0?UI.lights[i]:null;}
 return null;
}

/* ---- (On air 7.296) the kit's lamps ------------------------------------------------------------------------------------
   Each side's kit as the battle holds it, a lamp for each kind: its drone crews and the drones it has flown (drones.js
   sim.drones, drone-crews.js sim.droneCrews), its supporting arms (fire-support.js sim.support: mortars, guns, a ground-
   attack pass), its aircraft over the field (sim.aircraft), its vehicles. In the order they stand at a side's end of the
   strip, from the outside in: the radio, the aircraft, the drones from the highest to the lowest, the guns, the vehicles
   next to the men. Their names are the battle's own (the drone and support tables). */
const KIT_ORDER=['mic','air','wing','isr','drop','fpv','mortar','gun','veh'];
const DRONE_KINDS     ={isr:1,drop:1,fpv:1,wing:1};
const KW=11,KG=2,GAP={gap:true};
const SimC=()=>(window       ).CinderSim&&(window       ).CinderSim.Simulation;
function kitLabel(k     ){
 const D=SimC()&&SimC().droneModel,A=SimC()&&SimC().supportAssets;
 if(D&&D.kinds&&D.kinds[k])return String(D.kinds[k].label).replace(/^./,(c     )=>c.toUpperCase())+'s';
 if(A&&A[k]&&k!=='air')return A[k].label;
 return({mic:'Radio',air:'Aircraft',veh:'Vehicles'}       )[k]||k;
}
function lamp(side     ,kind     ){
 return{key:'k'+side+':'+kind,side,kind,kit:true,label:kitLabel(kind),ids:[],have:0,up:0,inAir:0,live:0,left:null,states:{},
  flash:0,hit:0,rate:0,last:-1,lastT:-1e9,lastV:null,cap:0,capTo:-1e9,air:[],lv:0,gone:false,x:0,w:KW,n:{}};
}
/* What kinds of kit a side has in this battle, read as fields. */
function kitKinds(s     ,side     ){
 const k=new Set();
 for(const c of s.droneCrews||[])if(c&&c.team===side&&c.kind)k.add(c.kind);
 const D=s.drones;if(D&&D.list)for(const d of D.list)if(d&&d.team===side&&d.kind)k.add(d.kind);
 const sup=s.support&&s.support[side];if(sup&&sup.available)for(const a in sup.available)k.add(a);
 for(const p of s.aircraft||[])if(p&&p.team===side&&!p.gone)k.add('air');
 for(const v of s.vehicles||[])if(v&&!v.editorRemoved&&(v.team===1?1:0)===side)k.add('veh');
 return k;
}
const kitSig=(s     )=>[0,1].map(sd=>[...kitKinds(s,sd)].sort().join(',')).join('|');
function buildKit(s     ,list     ){
 const old=new Map(UI.kit.map((g     )=>[g.key,g])),kit       =[];
 for(const side of [0,1]){
  const kinds     =kitKinds(s,side);
  /* the radio, where the side has men to talk on it */
  if(list.some((g     )=>g.side===side))kinds.add('mic');
  for(const k of KIT_ORDER)if(kinds.has(k))kit.push(old.get('k'+side+':'+k)||lamp(side,k));
 }
 UI.kit=kit;UI.kinds=kitSig(s);
 UI.veh.clear();
 for(const v of s.vehicles||[]){
  if(!v||v.editorRemoved)continue;
  const g=kit.find((x     )=>x.side===(v.team===1?1:0)&&x.kind==='veh');if(g)UI.veh.set(String(v.id),g);
 }
}
/* Honest: their kit is shown only as our side hears it, while it acts. */
const lampHidden=(g     )=>UI.honest&&g.side===1&&g.kind!=='mic'&&g.flash<.04&&g.hit<.05;

/* The strip's order: our kit (the radio outermost), our lights, theirs, their kit (the radio at the far end), then the
   town's and the infected's lights; each group a little apart. */
function rowOf(){
 const L=UI.lights,K=UI.kit,row       =[];
 const gap=()=>{if(row.length&&row[row.length-1]!==GAP)row.push(GAP);};
 const sides=[...new Set(L.map((g     )=>g.side).concat(K.map((g     )=>g.side)))].sort((a     ,b     )=>a-b);
 for(const sd of sides){
  if(sd===0)row.push(...K.filter((g     )=>g.side===0));
  gap();row.push(...L.filter((g     )=>g.side===sd));
  if(sd===1){gap();row.push(...K.filter((g     )=>g.side===1).reverse());}
 }
 while(row.length&&row[row.length-1]===GAP)row.pop();
 return row;
}
let cvW=0;
/* a light's width, and the whole row's, in a strip w wide */
function rowFit(row     ,w     ){
 const n=UI.lights.length,kitW=UI.kit.length*(KW+KG);
 let gaps=0;for(const g of row)if(g===GAP)gaps++;
 /* the lamps take the NOW line's room before the lights': the strip may grow to four fifths of the bar */
 const room=Math.max(60,Math.min(w*.62,w*.8-kitW,n*10+40));
 const lw=Math.max(2,Math.min(8,Math.floor((room-gaps*6)/Math.max(1,n))-2));
 let wide=1;for(const g of row)wide+=g===GAP?6:g.kit?KW+KG:lw+2;
 return {lw,wide};
}
function layout(){
 const row=UI.row=rowOf(),lw=rowFit(row,barW).lw;
 let x=1;for(const g of row){if(g===GAP){x+=6;continue;}g.x=x;if(g.kit){g.w=KW;x+=KW+KG;}else{g.w=lw;x+=lw+2;}}
 cvW=Math.max(20,x);
 const d=Math.min(2,devicePixelRatio||1);
 cv.width=Math.round(cvW*d);cv.height=Math.round(14*d);cv.style.width=cvW+'px';
}

/* The lamps' pictures, each in an 11 by 14 box: drawn in outline while none is up, filled while one is. */
function ln(c     ,x0     ,y0     ,x1     ,y1     ){c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();}
function dot(c     ,x     ,y     ,r     ,on     ){c.beginPath();c.arc(x,y,r,0,6.2832);if(on)c.fill();else c.stroke();}
function quad(c     ,on     ,cy     ){
 ln(c,2.2,cy-4.3,8.8,cy+4.3);ln(c,8.8,cy-4.3,2.2,cy+4.3);
 for(const p of [[2.2,cy-4.3],[8.8,cy-4.3],[2.2,cy+4.3],[8.8,cy+4.3]])dot(c,p[0],p[1],1.55,on);
 dot(c,5.5,cy,1,true);
}
function shape(c     ,pts     ,on     ){c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();if(on)c.fill();else c.stroke();}
const GLYPH     ={
 /* a quad from above: two arms crossed, a rotor at each end, the camera in the middle */
 isr(c     ,on     ){quad(c,on,7);},
 /* the same with its grenade slung under it */
 drop(c     ,on     ){quad(c,on,6);dot(c,5.5,12.6,1.2,true);},
 /* an arrowhead going in: the strike */
 fpv(c     ,on     ){shape(c,[1.2,2.4,10.4,7,1.2,11.6,3.9,7],on);},
 /* a straight wing, its body and its tail: the small aircraft a kilometre up */
 wing(c     ,on     ){c.lineWidth=on?1.7:1.15;ln(c,.6,6,10.4,6);ln(c,5.5,2.4,5.5,12.2);ln(c,3.4,11.6,7.6,11.6);},
 /* a swept jet from above */
 air(c     ,on     ){shape(c,[5.5,1.2,6.5,5.6,10.6,8.8,10.6,10,6.4,8.7,6.2,11.1,7.6,12.3,7.6,13.1,5.5,12.5,3.4,13.1,3.4,12.3,4.8,11.1,4.6,8.7,.4,10,.4,8.8,4.5,5.6],on);},
 /* a mortar: its base plate, its tube up steep, its bipod */
 mortar(c     ,on     ){ln(c,.8,12.6,7.4,12.6);c.lineWidth=on?2.4:1.8;ln(c,3,11.8,8.6,2.6);c.lineWidth=1.1;ln(c,6.9,7,9.6,12.6);},
 /* a gun: a long barrel, a wheel, a trail */
 gun(c     ,on     ){c.lineWidth=on?1.9:1.4;ln(c,2.4,9.2,10.6,4.2);c.lineWidth=1.1;ln(c,4.4,10.4,.4,12.8);dot(c,4.6,10.4,2,on);},
 /* a vehicle from the side: its hull, its turret, its gun */
 veh(c     ,on     ){shape(c,[.6,8.4,10.4,8.4,9.4,11.8,1.6,11.8],on);shape(c,[3.2,5.6,7.4,5.6,7.4,8.4,3.2,8.4],on);ln(c,7.4,6.6,10.8,6.6);},
 /* a microphone on its stand */
 mic(c     ,on     ){c.beginPath();c.moveTo(4,3);c.arcTo(4,1.4,5.5,1.4,1.5);c.arcTo(7,1.4,7,3,1.5);c.lineTo(7,6.3);c.arcTo(7,7.8,5.5,7.8,1.5);c.arcTo(4,7.8,4,6.3,1.5);c.closePath();if(on)c.fill();else c.stroke();
  c.beginPath();c.arc(5.5,6.2,3.2,.15,Math.PI-.15);c.stroke();ln(c,5.5,9.4,5.5,11.8);ln(c,3.4,12.4,7.6,12.4);}
};
function drawLamp(c     ,g     ){
 if(lampHidden(g))return;
 const f=g.flash,them=UI.honest&&g.side===1&&g.kind!=='mic',lit=!them&&g.up>0,dead=!them&&g.gone;
 const a=them?.3+.7*f:lit?.66+.34*f:.3+.6*f;
 c.save();c.translate(g.x,0);c.lineCap='round';c.lineJoin='round';c.lineWidth=1.15;
 if(f>.3&&!dead){c.fillStyle=rgba(g.side,.3*f);c.beginPath();c.arc(KW/2,7,6.6,0,6.2832);c.fill();}
 const col=dead?'rgba(108,116,118,.6)':rgba(g.side,Math.min(1,a));
 c.strokeStyle=col;c.fillStyle=col;GLYPH[g.kind](c,lit||f>.5);
 if(f>.6&&!dead){const w='rgba(255,255,240,'+(.7*(f-.6)/.4).toFixed(3)+')';c.strokeStyle=w;c.fillStyle=w;c.lineWidth=1.15;GLYPH[g.kind](c,true);}
 if(g.hit>.05){c.strokeStyle='rgba(255,70,52,'+Math.min(1,g.hit).toFixed(3)+')';c.lineWidth=1.2;c.beginPath();c.arc(KW/2,7,6.3,0,6.2832);c.stroke();}
 if(dead){c.strokeStyle='rgba(20,24,26,.9)';c.lineWidth=1;ln(c,.5,12.5,KW-.5,1.5);}
 if(g.cap>.05){c.fillStyle='rgba(159,240,180,'+Math.min(1,g.cap).toFixed(3)+')';c.fillRect(1,0,KW-2,capH(g));}
 c.restore();
}
/* (Keyed 7.327) THE CAP IS HIS VOICE. How loud whoever is on the air under this light is now, 0 to 1: the loudest of them
   (a squad's light can have two of its men on two nets). The line in the player's ears by its own sound (comms-ui.ts
   level); every other by the net's account of it (comms.ts airLevel), with his effort as the voice would have it where
   the page can say (voice-live.ts: the noise round him, his arousal, his composure; worked out once a transmission). */
const AIR_EFFORT=new Map         ();
function airEffort(s     ,r     ){
 if(AIR_EFFORT.has(r.id))return AIR_EFFORT.get(r.id);
 let E     =null;
 try{const VL=(window       ).CinderVoiceLive,u=typeof r.from==='number'?s.units[r.from]:null;
  if(VL&&VL.momentOf&&VL.radioEffort&&u)E=VL.radioEffort(s,u,VL.momentOf(s,u,{stress:r.stress}),r.priority);}catch(e){E=null;}
 if(!(E>=0))E=null;
 AIR_EFFORT.set(r.id,E);if(AIR_EFFORT.size>300)AIR_EFFORT.delete(AIR_EFFORT.keys().next().value);
 return E;
}
function airLevelOf(s     ,g     ,T     ){
 const SC=SimC(),R=(window       ).CinderRadio;let top=0;
 for(const a of g.air||[]){
  if(!(a.until>T))continue;
  let v     =a.heard&&R&&R.level?R.level(a.r.id):null;
  if(v==null)v=SC&&SC.airLevel?SC.airLevel(a.r,T,a.effort==null?undefined:a.effort):1;
  if(v>top)top=v;
 }
 return top;
}
/* the cap's light and its height, px: a keyed set with nobody speaking is a faint thin line; a full voice the old cap and half as thick again */
const CAP={idle:.22,thin:1,thick:2.4,rise:.02,fall:.07};
const capH=(g     )=>CAP.thin+(CAP.thick-CAP.thin)*(g.lv||0);
function capStep(s     ,g     ,T     ,dt     ,kc     ){
 if(g.capTo>T){const v=s?airLevelOf(s,g,T):1;g.lv=(g.lv||0)+(v-(g.lv||0))*(1-Math.exp(-dt/(v>(g.lv||0)?CAP.rise:CAP.fall)));g.cap=CAP.idle+(1-CAP.idle)*g.lv;}
 else{g.cap=(g.cap||0)*kc;g.lv=(g.lv||0)*kc;}
}
function drawPulse(dt     ){
 const c=cv.getContext('2d'),d=Math.min(2,devicePixelRatio||1);
 c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,cvW,14);
 const kf=Math.exp(-dt/.11),kh=Math.exp(-dt/1.6),kr=Math.exp(-dt/10),kc=Math.exp(-dt/.2);
 const s     =UI.sim,T=s?s.time:0;
 for(const g of UI.lights){
  g.flash*=kf;g.hit*=kh;g.rate*=kr;
  /* (On air 7.296) his switch is down: the cap stays while the battle says he is talking, then goes in a fifth of a second.
     (Keyed 7.327) and is as bright and as thick as his voice is loud (capStep) */
  capStep(s,g,T,dt,kc);
  let up=0;if(s)for(const id of g.ids){const u=s.units[id];if(u&&u.alive)up++;}
  const gone=g.ids.length&&!up;
  const f=g.flash;
  c.fillStyle=gone?'rgba(90,96,98,.45)':rgba(g.side,.3+.7*f);
  c.fillRect(g.x,2,g.w,10);
  if(f>.35){c.fillStyle=rgba(g.side,.35*f);c.fillRect(g.x-1,1,g.w+2,12);}
  if(f>.6){c.fillStyle='rgba(255,255,240,'+(.55*(f-.6)/.4).toFixed(3)+')';c.fillRect(g.x,4,g.w,6);}
  if(g.hit>.05){c.strokeStyle='rgba(255,70,52,'+Math.min(1,g.hit).toFixed(3)+')';c.lineWidth=1.2;c.strokeRect(g.x-.5,1.5,g.w+1,11);}
  if(gone){c.strokeStyle='rgba(20,24,26,.9)';c.lineWidth=1;c.beginPath();c.moveTo(g.x,11);c.lineTo(g.x+g.w,3);c.stroke();}
  if(g.cap>.05){c.fillStyle='rgba(159,240,180,'+Math.min(1,g.cap).toFixed(3)+')';c.fillRect(g.x-.5,0,g.w+1,capH(g));}
  if(UI.pins.length&&!UI.perMan&&!g.anon){for(const id of UI.pins)if(UI.lightOf[id]===UI.lights.indexOf(g)){c.fillStyle='#f2d59a';c.fillRect(g.x,13,g.w,1);break;}}
  else if(UI.perMan&&UI.pins.includes(g.ids[0])){c.fillStyle='#f2d59a';c.fillRect(g.x,13,g.w,1);}
 }
 for(const g of UI.kit){g.flash*=kf;g.hit*=kh;g.rate*=kr;capStep(s,g,T,dt,kc);drawLamp(c,g);}
}

/* What the kit is doing, from the battle's records, ten times a second: how many are up, and what each has done since the
   last look (a drone new in the list is a launch; the side's own counts say a grenade let go, a strike, something found;
   a drone gone down that was not a strike is a loss; a round new in sim.incoming is a round fired; an aircraft's rounds and
   its release are its pass). */
const DSTATE     ={TRANSIT:'going out',STATION:'on station',HUNT:'hunting',APPROACH:'closing in',HOVER:'over a target',STRIKE:'going in',
 TERMINAL:'diving',RTB:'coming home',LOST:'its link lost'};
const dcount=(st     )=>({bombs:st.bombs||0,strikes:st.strikes||0,spotted:st.spotted||0,missions:st.missions||0});
function kitTick(s     ){
 const now=performance.now();if(now-UI.kitAt<100)return;UI.kitAt=now;
 /* a kind new to the battle (a fixed-wing up, a pass called, a vehicle brought in) is a new lamp */
 if(kitSig(s)!==UI.kinds)build(s);
 const T=s.time,by     ={};
 for(const g of UI.kit){by[g.key]=g;if(g.kind!=='mic'){g.have=0;g.up=0;g.inAir=0;g.states={};}}
 const L=(side     ,k     )=>by['k'+(side===1?1:0)+':'+k]||null;
 const act=(g     ,f     ,what     ,n      )=>{if(!g)return;g.flash=Math.max(g.flash,f);g.n[what]=(g.n[what]||0)+(n||1);g.lastT=T;};
 for(const c of s.droneCrews||[]){const g=c&&L(c.team,c.kind);if(g)g.have++;}
 const D=s.drones;
 if(D&&D.list){
  const downs       =[];
  for(const d of D.list){
   const g=L(d.team,d.kind);if(!g)continue;
   const was=UI.drones.get(d.id);
   if(was===undefined&&d.state!=='GONE'&&d.state!=='DOWN')act(g,.9,'launched');
   else if(was!==undefined&&was!=='DOWN'&&d.state==='DOWN')downs.push(d);
   UI.drones.set(d.id,d.state);
   if(d.state!=='GONE'&&d.state!=='DOWN'&&d.state!=='RELOAD'){g.up++;g.states[d.state]=(g.states[d.state]||0)+1;}
  }
  for(const side of [0,1]){
   const st=D.stats&&D.stats[side];if(!st)continue;
   const p=UI.dstat[side]||dcount(st),q=dcount(st);
   if(q.bombs>p.bombs)act(L(side,'drop'),1,'drops',q.bombs-p.bombs);
   let struck=q.strikes-p.strikes;if(struck>0)act(L(side,'fpv'),1,'strikes',struck);
   if(q.spotted>p.spotted||q.missions>p.missions){
    const eye=[L(side,'isr'),L(side,'wing')].find((g     )=>g&&g.up)||L(side,'isr')||L(side,'wing');
    if(eye){eye.flash=Math.max(eye.flash,.62);eye.n.found=(eye.n.found||0)+Math.max(0,q.spotted-p.spotted);if(q.missions>p.missions)eye.n.missions=(eye.n.missions||0)+q.missions-p.missions;}
   }
   for(const d of downs){if(d.team!==side)continue;if(d.kind==='fpv'&&struck>0){struck--;continue;}const g=L(side,d.kind);if(g){g.hit=1.3;g.n.lost=(g.n.lost||0)+1;}}
   UI.dstat[side]=q;
  }
 }
 for(const v of s.vehicles||[]){
  if(!v||v.editorRemoved)continue;const g=L(v.team,'veh');if(!g)continue;
  const dead=!!v.destroyed||v.alive===false;g.have++;if(!dead)g.up++;
  if(UI.vehs.get(v.id)===false&&dead){g.hit=1.4;g.n.lost=(g.n.lost||0)+1;}
  UI.vehs.set(v.id,dead);
 }
 for(const p of s.aircraft||[]){
  if(!p||p.team==null||p.gone)continue;const g=L(p.team,'air');if(!g)continue;
  g.have++;
  const gz=s.heightAt&&s.map?s.heightAt(Math.max(0,Math.min(s.map.w,p.x||0)),Math.max(0,Math.min(s.map.h,p.y||0))):0;
  if(p.kind==='attack'||(p.z||0)-(gz||0)>3)g.up++;
  const was=UI.planes.get(p),rounds=p.rounds||0,rel=!!p.released;
  if(was&&(rounds>was.rounds||rel&&!was.rel))act(g,1,'passes');
  UI.planes.set(p,{rounds,rel});
 }
 for(const sh of s.incoming||[]){
  const g=sh&&L(sh.team,sh.kind);if(!g)continue;
  if(sh.at>T)g.inAir++;
  if(!UI.shells.has(sh)){UI.shells.add(sh);if(sh.at>T)act(g,1,'rounds');}
 }
 for(const side of [0,1]){
  const sup=s.support&&s.support[side];if(!sup)continue;
  for(const k of ['mortar','gun','air']){
   const g=L(side,k);if(!g)continue;
   g.live=(sup.missions||[]).filter((m     )=>m&&m.kind===k&&m.state!=='COMPLETE'&&m.state!=='ABORTED').length;
   g.left=sup.available?sup.available[k]||0:0;
   if(k!=='air'){g.have=Math.max(g.have,1);g.up+=g.live;g.gone=!(g.left>0)&&!g.live&&!g.inAir;}
  }
 }
 const veh=UI.kit.filter((g     )=>g.kind==='veh');for(const g of veh)g.gone=g.have>0&&!g.up;
}

/* The tip over a lamp: what is up, and what it has done this battle. */
function lampTip(g     ){
 const s     =UI.sim,side=esc(DS.sideWord(s,g.side)),n=g.n||{},out       =[];
 const hint=(t     )=>out.push('<span style="color:#8fa1a6">'+t+'</span>');
 if(UI.honest&&g.side===1&&g.kind!=='mic')return'<b>'+esc(g.label)+'</b> · '+side+'<br>what our side hears of theirs, as it acts';
 if(DRONE_KINDS[g.kind]){
  const crews=(s.droneCrews||[]).filter((c     )=>c.team===g.side&&c.kind===g.kind).length;
  const st=Object.keys(g.states||{}).map((k     )=>g.states[k]+' '+(DSTATE[k]||k.toLowerCase())).join(', ');
  out.push(g.up?g.up+' up'+(st?': '+st:''):'none up');
  out.push(crews?crews+' crew'+(crews>1?'s':'')+' on the field':g.kind==='wing'?'launched from far behind the lines':'flown from off the map');
  const did=[['launched','launched'],['drops','grenades let go'],['strikes','strikes'],['found','things found'],['missions','fire missions called'],['lost','lost']]
   .filter((x     )=>n[x[0]]).map((x     )=>x[1]+' '+n[x[0]]);
  if(did.length)out.push(did.join(' · '));
  if(crews)hint('click: the picture its crew is flying');
 }else if(g.kind==='veh'){
  out.push(g.up+' of '+g.have+' running');out.push(Math.round(g.rate/10*60)+' rounds a minute'+(n.lost?' · lost '+n.lost:''));
  if(g.up)hint('click: into the one that fired last');
 }else if(g.kind==='mortar'||g.kind==='gun'){
  out.push(g.live?'on a fire mission':'no mission now');
  if(g.inAir)out.push(g.inAir+' round'+(g.inAir>1?'s':'')+' in the air');
  out.push((n.rounds?n.rounds+' fired · ':'')+(g.left||0)+' mission'+(g.left===1?'':'s')+' left');
 }else if(g.kind==='air'){
  out.push(g.up?g.up+' over the battle':'none up');if(g.have>g.up)out.push((g.have-g.up)+' on the ground');
  if(g.live)out.push('a ground-attack pass under way');
  if(g.left!=null)out.push(g.left+' pass'+(g.left===1?'':'es')+' left'+(n.passes?' · '+n.passes+' delivered':''));
 }else if(g.kind==='mic'){
  out.push(g.up?g.up+' on the air now':'the net is quiet');
  /* (decided 2026-12-06) who is talking lives here, under the pointer, and nowhere over the battle */
  for(const r of (g.onAir||[]).slice(0,5))out.push('<span class="air'+(r.heard?' heard':'')+'">'+esc(airName(r))+' <i>· '+esc(netWord(r))+(r.heard?' · in your ears':'')+'</i></span>');
  if((g.onAir||[]).length>5)out.push('and '+(g.onAir.length-5)+' more');
  if(n.calls)out.push(n.calls+' calls this battle');
  if(g.up)hint('click: into the eyes of the one talking');
 }
 return'<b>'+esc(g.label)+'</b> · '+side+'<br>'+out.join('<br>');
}
function lampClick(g     ){
 const s     =UI.sim;if(!s||lampHidden(g))return;
 if(UI.honest&&g.side===1&&g.kind!=='mic'){toast('Honest: heard, not seen: nothing to look through.','note');return;}
 if(DRONE_KINDS[g.kind]){
  const D=s.drones,crews=(s.droneCrews||[]).filter((c     )=>c.team===g.side&&c.kind===g.kind);
  const up=(c     )=>c.drone&&D&&D.list&&D.list.some((d     )=>d.id===c.drone&&d.state!=='GONE'&&d.state!=='DOWN');
  const c=crews.find(up)||crews[0],u=c&&s.crewPilot?s.crewPilot(c):null;
  if(u){eyes(u,true);return;}
  toast(g.kind==='wing'?'Flown from far behind the lines: no crew on the field to look through.':'None of its crews is up to look through.','note');return;
 }
 if(g.kind==='veh'){
  const vs=(s.vehicles||[]).filter((v     )=>v&&!v.editorRemoved&&(v.team===1?1:0)===g.side&&!v.destroyed&&v.alive!==false);
  const v=vs.find((v     )=>String(v.id)===g.lastV)||vs[0];
  if(v){eyes(v,true);return;}
  toast('Its vehicles are all gone.','note');return;
 }
 if(g.kind==='mic'){
  const r=(g.onAir||[])[0];
  if(r){airClick(r);return;}
  toast('Nobody is on the air.','note');return;
 }
 toast(g.label+': '+lampTip(g).split('<br>').slice(1).join(' · ').replace(/<[^>]+>/g,''),'note');
}

/* ---- (On air 7.296) who is on the air ----------------------------------------------------------------------------------
   The battle's net (comms.js transmit): a station holds its net from the record's time for its air time, 0.38 s a word and
   0.55 s more, 0.8 to 9 s; a station that found the net busy goes after the one before it, so a record can lie a little
   ahead of the clock. Every record is made no more than 9.3 s before it is sent and lasts at most 9 s, so none made 20 s
   before now can still be on. And what the radio is saying in the player's ears (comms-ui.js CinderRadio.saying: one line
   a side at most, each side's net in its own ear), which can lag the net by its queue, is on as long as it is heard.
   The names are not drawn over the battle (decided 2026-12-06: a tag a side under the strip stood over the view's own
   buttons); they are in the radio lamp's tip, and a click on the lamp goes into the eyes of the one talking. */
const NET     ={SQUAD:'SECTION',COMMAND:'COMMAND',SUPPORT:'FIRES',AIR:'AIR'};
function onAir(s     ){
 const log=s.radioLog||[],T=s.time,on       =[];
 for(let i=log.length-1;i>=0;i--){const r=log[i];if(!r)continue;if(r.time<T-20)break;
  /* (Cut off 7.347) a line stopped as its man went down is on until his key is up */
  const end=r.time+(r.stop?Math.min(r.seconds||1,r.stop.at+r.stop.hold):(r.seconds||1));if(r.time<=T&&T<end)on.push(r);}
 return on;
}
const netWord=(r     )=>{const n=String(r.net||'').split(':')[0];return(NET[n]||n||'net').toLowerCase()+' net'+(r.priority&&r.priority!=='routine'?' · '+String(r.priority).toUpperCase():'');};
/* a station's callsign, and the man's name when our side may know it (Honest: not theirs) */
function airName(r     ){
 const side=r.team===1?1:0,hide=UI.honest&&side===1||typeof r.from!=='number'||!r.fromName;
 return String(r.fromCall||'')+(hide?'':' ('+r.fromName+')');
}
function airTick(s     ){
 const now=performance.now();if(now-UI.airAt<100)return;UI.airAt=now;
 const T=s.time,on=onAir(s),R=(window       ).CinderRadio,said=R&&typeof R.saying==='function'?R.saying():null;
 const heard       =Array.isArray(said)?said:said?[said]:[],isH=(r     )=>heard.some((h     )=>h.id===r.id);
 for(const h of heard)if(!on.some((r     )=>r.id===h.id))on.push(h);
 const mic=[0,1].map(i=>UI.kit.find((g     )=>g.side===i&&g.kind==='mic')||null);
 for(const m of mic)if(m){m.up=0;m.onAir=[];}
 /* (Keyed 7.327) who is talking under each light, for its cap's level (airLevelOf): made again each look */
 for(const g of UI.lights)if(g.air)g.air.length=0;else g.air=[];
 for(const g of UI.kit)if(g.air)g.air.length=0;else g.air=[];
 /* in the tip and for a click: the ones in the player's ears first, then the most pressing (a flash breaks in over all,
    then priority, then routine), then the one that began first */
 const rank     ={flash:0,priority:1,routine:2};
 on.sort((a     ,b     )=>(isH(b)?1:0)-(isH(a)?1:0)||(rank[a.priority]??2)-(rank[b.priority]??2)||a.time-b.time);
 for(const r of on){
  const side=r.team===1?1:0,m=mic[side],until=isH(r)?Math.max(r.time+(r.seconds||1),T+.15):r.time+(r.seconds||1);
  /* (Keyed 7.327) the record as the net has it (the radio's copy of a heard one is the same transmission), and his effort */
  const A={r,until,heard:isH(r),effort:airEffort(s,r)},capOn=(g     )=>{g.capTo=Math.max(g.capTo,until);g.air.push(A);};
  if(m){m.up++;m.onAir.push({...r,heard:isH(r)});capOn(m);if(!UI.airSeen.has(r.id)){m.flash=Math.max(m.flash,.85);m.n.calls=(m.n.calls||0)+1;}}
  /* the cap on whoever's switch is down: his light (his squad's, or the enemy heard), his crew's drone lamp, a battery's lamp */
  if(typeof r.from==='number'){
   const g=lightFor(r.from,null);if(g)capOn(g);
   const u=s.units[r.from],c=u&&u.droneCrew&&s.crewOf?s.crewOf(u):null;
   const k=c&&UI.kit.find((x     )=>x.side===side&&x.kind===c.kind);if(k)capOn(k);
  }else if(typeof r.from==='string'&&r.from.indexOf('battery:')===0){
   const k=UI.kit.find((x     )=>x.side===side&&x.kind===r.from.split(':')[2]);if(k)capOn(k);
  }
  UI.airSeen.add(r.id);
 }
 if(UI.airSeen.size>600)UI.airSeen=new Set([...UI.airSeen].slice(-300));
}
function airClick(r     ){
 const s     =UI.sim;if(!s||!r)return;
 if(typeof r.from!=='number'){toast(String(r.fromCall||'The station')+' is off the map: nobody on the field to look through.','note');return;}
 const u=s.units[r.from];if(u)eyes(u,true);
}

function lightAt(clientX     ){
 const r=cv.getBoundingClientRect(),x=clientX-r.left;
 let best     =null,bd=1e9;
 for(const g of UI.row){if(g===GAP||g.kit&&lampHidden(g))continue;const d=Math.abs(g.x+g.w/2-x);if(d<bd){bd=d;best=g;}}
 return best&&bd<=Math.max(5,best.kit?best.w/2+2:best.w)?best:null;
}
/* The man a light stands for: the one who fired last, if he is still up; else the most interesting of them up. */
function manOf(g     ){
 const s     =UI.sim;if(!s||!g||g.anon)return null;
 if(g.veh||g.kit)return null;
 const last=g.last>=0?s.units[g.last]:null;if(last&&last.alive)return last;
 const St=DS.stateOf(s),M=St.m;let best=null,bi=-1;
 for(const id of g.ids){const u=s.units[id];if(!u||!u.alive)continue;const v=M&&id<M.cap?M.I[id]:0;if(v>bi){bi=v;best=u;}}
 return best;
}
cv.addEventListener('mousemove',(e     )=>{
 const g     =lightAt(e.clientX);if(!g){tip.style.display='none';return;}
 const s     =UI.sim;
 if(g.kit)tip.innerHTML=lampTip(g);
 else{
  let up=0;for(const id of g.ids){const u     =s&&s.units[id];if(u&&u.alive)up++;}
  const rpm=Math.round(g.rate/10*60),last=g.last>=0&&s?s.units[g.last]:null;
  tip.innerHTML='<b>'+esc(g.label)+'</b>'+(g.anon?'':' · '+esc(DS.sideWord(s,g.side)))+'<br>'+
   (g.anon?'what our side hears of theirs<br>':up+' of '+g.ids.length+' up<br>')+rpm+' rounds a minute'+(last&&!g.anon?'<br>last: '+esc(DS.nameOf(last)):'')+
   (g.capTo>(s?s.time:0)?'<br><span style="color:#9ff0b4">on the air now</span>':'')+
   (g.anon?'':'<br><span style="color:#8fa1a6">click: his eyes · shift-click: pin him</span>');
 }
 tip.style.display='block';
 const r=cv.getBoundingClientRect();tip.style.left=Math.min(innerWidth-310,Math.max(4,e.clientX-60))+'px';tip.style.top=(r.bottom+8)+'px';
});
cv.addEventListener('mouseleave',()=>{tip.style.display='none';});
cv.addEventListener('click',(e     )=>{
 const g     =lightAt(e.clientX);if(!g)return;
 if(g.kit){lampClick(g);return;}
 const u=manOf(g);if(!u){toast(g.anon?'Heard, not seen: nobody to look through.':'Nobody in it is up.','note');return;}
 if(e.shiftKey)pin(u);else eyes(u,true);
});
nowEl.addEventListener('click',()=>jumpTop(false));
autoK.addEventListener('click',()=>setAuto(!UI.auto.on));
dashK.addEventListener('click',()=>setDash(!UI.dash));

/* Where the strip goes: over the top bar's spacer when there is room, under the bar when there is not. Room is for all of
   it: the lights and the two keys do not shrink, and in a space too narrow for them they ran on over the bar's own
   buttons and took their clicks. Once under the bar it goes back only with some room to spare, so a word changing its
   length in the bar does not send it up and down. */
let barW=300;
const KEYS=84;   /* the strip's ends, its gaps and its two keys, px */
function fitsBar(width     ){
 const w=Math.min(640,width-16);
 return width>=150&&w>=rowFit(rowOf(),w).wide+KEYS+(bar.classList.contains('below')?24:0);
}
function place(){
 const was=bar.style.left+bar.style.width+bar.className;
 const sp=document.querySelector('#uiTop .ui-spacer');
 const r=sp&&sp.getClientRects().length?sp.getBoundingClientRect():null;
 if(r&&fitsBar(r.width)){bar.classList.remove('below');barW=Math.min(640,r.width-16);bar.style.left=(r.left+8)+'px';bar.style.right='auto';bar.style.transform='none';bar.style.width=barW+'px';}
 /* A narrow screen: under the bar, to the right, the lights and the keys only (the view's own panel is on the left). */
 else if(innerWidth<700){bar.classList.add('below');barW=Math.max(120,Math.min(300,innerWidth-230));bar.style.left='auto';bar.style.right='8px';bar.style.transform='none';bar.style.width='auto';}
 else{bar.classList.add('below');barW=Math.min(560,innerWidth-16);bar.style.left='50%';bar.style.right='auto';bar.style.transform='translateX(-50%)';bar.style.width=barW+'px';}
 const br=bar.getBoundingClientRect();toastBox.style.top=(br.bottom+4)+'px';
 if(UI.lights.length&&was!==bar.style.left+bar.style.width+bar.className)layout();
}
addEventListener('resize',()=>setTimeout(place,50));

/* ---- toasts -------------------------------------------------------------------------------------------------------- */
function toast(text     ,kind     ,id      ){
 const d=el('div',kind||'',text);if(id!=null){d.title='Into his eyes';d.onclick=()=>{const s     =UI.sim,u=s&&s.units[id];if(u)eyes(u,true);};}
 toastBox.prepend(d);while(toastBox.children.length>3)toastBox.lastChild.remove();
 setTimeout(()=>{d.style.transition='opacity .5s';d.style.opacity='0';setTimeout(()=>d.remove(),520);},kind==='bad'?6500:4200);
}

/* ---- looking: eyes, the map, following ------------------------------------------------------------------------------- */
function ours(u     ){return!!u&&(u.team===0&&!u.zombie);}
function knownToUs(u     ){const s=UI.sim;return!UI.honest||ours(u)||(s&&DS.stateOf(s).seen0.has(u.id));}
function eyes(u     ,byHand     ){
 const s=UI.sim,G=GLr(),P=POVr();if(!u||!s)return false;
 if(UI.honest&&!ours(u)){toast('Honest: '+(knownToUs(u)?DS.nameOf(u):'he')+' is not one of ours to look through.','note');return false;}
 if(!u.alive){toast(DS.nameOf(u)+' is down.','note');return false;}
 if(byHand&&UI.auto.on)setAuto(false,true);
 if(G&&G.available&&window.CinderPOV){
  if(P&&P.control&&window.CinderPOVControl)window.CinderPOVControl.letGo(true);
  window.CinderPOV.enter(u);
  if(P&&P.target===u){UI.auto.mine=u;return true;}
 }
 mapTo(u);return true;
}
function mapTo(u     ){
 if(!u||typeof project!=='function')return;
 const P=POVr();if(P&&P.target&&window.CinderPOV)window.CinderPOV.exit();
 const p=project(u.x,u.y,0);pan.x+=W/2-p.x;pan.y+=H*.49-p.y;
}
function setFollow(id     ){
 const s     =UI.sim;if(!s)return;
 if(UI.follow!=null&&UI.follow!==id&&!UI.pins.includes(UI.follow))DS.track(s,UI.follow,false);
 UI.follow=id;if(id!=null){DS.track(s,id,true);const u=s.units[id];if(u)mapTo(u);}
 renderDash(true);
}
addEventListener('keydown',(e     )=>{if(UI.follow!=null&&/^(Key[WASD]|Arrow)/.test(e.code)&&!(e.target&&e.target.matches&&e.target.matches('input,textarea,select'))){UI.follow=null;}},true);

/* ---- the roster ------------------------------------------------------------------------------------------------------ */
function pin(u     ){
 const s=UI.sim;if(!s||!u)return;
 if(UI.pins.includes(u.id)){toast(DS.nameOf(u)+' is already on the roster.','note');return;}
 if(UI.honest&&!knownToUs(u)){toast('Honest: not one our side has seen.','note');return;}
 UI.pins.push(u.id);DS.track(s,u.id,true);
 UI.cards.set(u.id,DS.card(s,u));
 toast(DS.nameOf(u)+' pinned to the roster (F2).','note');
 if(!UI.dash){UI.tab='roster';}
 renderDash(true);
}
function unpin(id     ){
 const s=UI.sim;UI.pins=UI.pins.filter((x     )=>x!==id);UI.cards.delete(id);UI.alerts.delete(id);
 if(s&&UI.follow!==id)DS.track(s,id,false);
 camOff(id);renderDash(true);
}
/* What has just happened to a pinned man, said once (and not again for a while). */
const AL_GAP     ={hit:0,down:0,fire:20,melee:20,crowd:30,cut:45,dry:600,bite:0};
function alerts(s     ,now     ){
 for(const id of UI.pins){
  const u=s.units[id];if(!u)continue;
  const was=UI.cards.get(id),c=DS.card(s,u);UI.cards.set(id,c);if(!was)continue;
  const nm=c.name,say=(kind     ,text     ,bad      )=>{
   const A=UI.alerts.get(id)||{list:[],at:{}};UI.alerts.set(id,A);
   if(now-(A.at[kind]??-1e9)<AL_GAP[kind])return;A.at[kind]=now;
   A.list.unshift({t:now,text});A.list.length=Math.min(A.list.length,4);
   toast(text,bad?'bad':'',id);
  };
  if(was.alive&&!c.alive)say('down',nm+(c.dead?' is killed':' is down'),true);
  else if(c.wounds>was.wounds&&c.alive)say('hit',nm+' is hit'+(c.woundWhere?' in the '+c.woundWhere:''),true);
  if(!c.alive)continue;
  if(c.suppression>.55&&was.suppression<=.55||c.nearRounds>=3&&c.nearRounds-was.nearRounds>=1.5)say('fire',nm+' is under fire');
  if(now-c.meleeAt<2)say('melee',nm+' is in hand to hand',true);
  if(c.crowd>=6&&was.crowd<6)say('crowd','The infected are on '+nm,true);
  if(c.cut&&!was.cut)say('cut',nm+' is cut off');
  if(c.rounds===0&&(c.reserve===0||c.reserve==null)&&(was.rounds>0||was.reserve>0))say('dry',nm+' is out of ammunition',true);
 }
}

/* ---- the auto-director ----------------------------------------------------------------------------------------------- */
function setAuto(on     ,quiet      ){
 const A=UI.auto;A.on=!!on;autoK.classList.toggle('on',A.on);
 if(A.on){
  /* Already with a man: the shot starts now, with him. On the map: straight to the top moment. */
  A.cutAt=-1e9;A.mine=null;const P=POVr(),withHim=P&&P.target&&!P.target.vehicle&&P.target.alive;
  if(withHim){A.mine=P.target;A.cutAt=UI.sim?UI.sim.time:0;}
  if(!quiet)toast('Auto-director on: it cuts to the moments (D or Shift+Tab: off).','note');if(!withHim)direct(true);}
 else if(!quiet)toast('Auto-director off.','note');
}
function direct(force     ){
 const A=UI.auto,s     =UI.sim,P=POVr();if(!A.on||!s)return;
 if(P&&P.control){setAuto(false,true);toast('Auto-director off: he is in your hands.','note');return;}
 const now=s.time,St=DS.stateOf(s),M=St.m;
 if(A.mine&&P&&P.target!==A.mine){
  if(!P.target){setAuto(false,true);toast('Auto-director off.','note');return;}
  A.mine=P.target;A.cutAt=now;note('carried on with '+DS.nameOf(P.target));   /* pov.js moved on from a man who went down, or the player moved the eye: carry on from there */
 }
 const cur=P&&P.target&&!P.target.vehicle?P.target:null;
 const curScore=cur&&cur.alive&&M&&cur.id<M.cap?M.I[cur.id]:0;
 const best=St.top.find((m     )=>m.alive&&(!UI.honest||m.side===0)&&(!cur||m.id!==cur.id&&Math.hypot(m.x-cur.x,m.y-cur.y)>=MOD.sep));
 const held=now-A.cutAt;
 let go=false;
 if(!cur||force)go=true;
 else if(!cur.alive)go=held>2.6;
 else if(held>=A.max)go=!!best&&best.score>.3;
 else if(held>=A.min)go=!!best&&best.score>curScore*1.25;
 else go=!!best&&best.score>Math.max(curScore*2.2,14);
 if(!go||!best)return;
 const u=s.units[best.id];if(!u||!u.alive)return;
 const why=!cur?'start':!cur.alive?'he is down':held>=A.max?'held '+Math.round(held)+' s':held>=A.min?'it died down':'a bigger moment';
 if(eyes(u,false)){A.cutAt=now;A.mine=POVr()&&POVr().target||u;note('cut to '+DS.nameOf(u)+' ('+why+'; '+best.score.toFixed(1)+' against '+curScore.toFixed(1)+')');}
}
/* The director's own record of its cuts: the last twenty, for the curious (CinderDirectorUI.UI.cuts). */
function note(text     ){const s     =UI.sim;UI.cuts.push((s?s.time.toFixed(1):'?')+' s: '+text);if(UI.cuts.length>20)UI.cuts.shift();}
function jumpTop(next     ){
 const s     =UI.sim;if(!s)return;
 const St=DS.stateOf(s),list=St.top.filter((m     )=>m.alive&&(!UI.honest||m.side===0));
 if(!list.length){toast('Nothing happening worth a look just now.','note');return;}
 const t=performance.now();
 UI.tabIdx=next&&t-UI.tabAt<4000?(UI.tabIdx+1)%list.length:0;UI.tabAt=t;
 const m=list[UI.tabIdx],u=s.units[m.id];
 if(eyes(u,true))toast((UI.tabIdx+1)+' of '+list.length+': '+m.text,'note',m.id);
}

/* ---- keys -------------------------------------------------------------------------------------------------------------- */
/* (6.3.4) A screen over the battle (the Personnel console and its database, the campaign, the depot, a record card, the
   play hub): Tab is its own, moving between its fields. */
function screenUp(){
 for(const d of document.querySelectorAll('.overlay,[role="dialog"]'))
  if(!d.classList.contains('hidden')&&d.getClientRects().length&&getComputedStyle(d).display!=='none'&&getComputedStyle(d).visibility!=='hidden')return true;
 return false;
}
function keys(e     ){
 if(e.target&&e.target.matches&&e.target.matches('input,select,textarea'))return;
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 const P=POVr();
 if(e.code==='F2'){e.preventDefault();setDash(!UI.dash);return;}
 if(e.code==='Tab'){
  if(P&&P.control)return;
  if(screenUp())return;
  e.preventDefault();
  if(e.shiftKey)setAuto(!UI.auto.on);else jumpTop(true);
  return;
 }
 /* D while watching a man; not while walking the field after the battle (inspect.js), where D is a step to the right,
    nor driving (drive-control.js takes it first). */
 if(e.code==='KeyD'&&!e.repeat&&!e.shiftKey&&P&&P.target&&!P.control&&!(window.CinderInspect&&window.CinderInspect.walker)){e.preventDefault();setAuto(!UI.auto.on);}
}
/* After every other file's own: the setup screen's Tab trap (ui-shell.js) comes first. */
addEventListener('DOMContentLoaded',()=>addEventListener('keydown',keys,true));
if(document.readyState!=='loading')setTimeout(()=>addEventListener('keydown',keys,true),0);

/* ---- helmet cams ------------------------------------------------------------------------------------------------------- */
function camOn(id     ){
 const s     =UI.sim,u=s&&s.units[id];if(!u)return;
 if(UI.camList.some((c     )=>c.id===id)){camOff(id);return;}
 if(UI.honest&&!ours(u)){toast('Honest: not one of ours.','note');return;}
 const G=GLr();if(!G||!G.available||!G.eyeShot){toast('Helmet cams need the GL renderer.','note');return;}
 if(UI.camList.length>=2)camOff(UI.camList[0].id);
 const wrap=el('div','cam'),c=el('canvas'),lab=el('div','lab',DS.nameOf(u)),rec=el('div','rec','● CAM'),x=el('button','cx','×');
 c.width=320;c.height=180;wrap.append(c,rec,lab,x);cams.append(wrap);
 x.onclick=(e     )=>{e.stopPropagation();camOff(id);renderDash(true);};
 wrap.onclick=()=>{const v=UI.sim&&UI.sim.units[id];if(v)eyes(v,true);};
 wrap.title='Click: into his eyes';
 UI.camList.push({id,wrap,canvas:c,lab,last:-1e9,state:''});
 if(!UI.pins.includes(id))pin(u);
 renderDash(true);
}
function camOff(id     ){const i=UI.camList.findIndex((c     )=>c.id===id);if(i>=0){UI.camList[i].wrap.remove();UI.camList.splice(i,1);}}
function blank(c     ,text     ){const x=c.canvas.getContext('2d');x.fillStyle='#05080a';x.fillRect(0,0,320,180);x.fillStyle='#8fa1a6';x.font='600 13px system-ui';x.textAlign='center';x.fillText(text,160,95);c.state=text;}
function camFrame(){
 const G=GLr(),s     =UI.sim;if(!UI.camList.length||!s||!G||!G.eyeShot)return;
 if(!G.active){for(const k of UI.camList)if(k.state!=='THE GL RENDERER IS OFF')blank(k,'THE GL RENDERER IS OFF');return;}
 const t=performance.now();let c     =null;
 for(const k of UI.camList)if(t-k.last>=105&&(!c||k.last<c.last))c=k;
 if(!c)return;
 c.last=t;
 const u=s.units[c.id],P=POVr();
 /* (a man aboard an aircraft is off the field, alive false, but he has eyes: his seat's, in the cabin, river-cabin.js) */
 const aboard=!!(u&&!u.alive&&!u.dead&&u.aboardHost&&G.cabin&&G.cabin.wants&&G.cabin.wants(u));
 if(!u||!u.alive&&!aboard){if(c.state!=='SIGNAL LOST')blank(c,'SIGNAL LOST');return;}
 if(P&&P.on&&P.target===u){if(c.state!=='ON THE MAIN SCREEN')blank(c,'ON THE MAIN SCREEN');return;}
 const t0=performance.now();
 if(G.eyeShot(u,c.canvas))c.state='';
 UI.camMs=UI.camMs*.8+(performance.now()-t0)*.2;
}

/* ---- the frame ----------------------------------------------------------------------------------------------------------- */
const baseRender=render;
render=function(         ){
 const s=live();
 if(s&&s!==UI.sim)reset(s);
 try{camFrame();}catch(e){console.warn('Director cams',e);}
 const r=baseRender.apply(this,arguments);
 try{frame(s);}catch(e){console.warn('Director',e);}
 return r;
};
function frame(s     ){
 if(!s)return;
 mount();
 const t0=performance.now(),dt=Math.min(.25,Math.max(0,(t0-UI.wall)/1000));UI.wall=t0;
 /* The top bar's items change with the screen and the battle: the strip finds its room again once a second. */
 if(!bar.classList.contains('on')||t0-UI.placedAt>1000){bar.classList.add('on');UI.placedAt=t0;place();}
 if(UI.builtN!==s.units.length||t0-UI.builtAt>3000)build(s);
 const St=DS.update(s,{honest:UI.honest});
 /* The lights: every round fired since the last frame, every man hit. */
 UI.cursor=DS.each(s,UI.cursor,(k     ,i     ,R     )=>{
  if(k===K.shot){const g=lightFor(R.a[i],R.text[i]);if(g){g.flash=1;g.rate+=R.v[i];if(R.a[i]>=0){g.last=R.a[i];}else if(g.kit&&R.text[i])g.lastV=R.text[i];g.lastT=s.time;}}
  else if(k===K.wound||k===K.down){const g=lightFor(R.a[i],null);if(g&&!g.anon)g.hit=k===K.down?1.4:1;}
  /* (6.3.4) Bring him in: a toast when an order is taken and when it ends; the rest is in HUNT and NOW. */
  else if(k===K.task&&R.v[i]>0){let r=null;for(const x of R.tasks.values())if(x.n===R.b[i]){r=x;break;}
   if(r)toast((R.v[i]===1?'ORDER · ':'ORDER '+(r.result||'ENDED')+' · ')+(R.text[i]||r.target),R.v[i]===2&&r.result!=='CANCELLED'&&!GOOD.test(r.result||'')?'bad':'note',r.targetId>=0&&r.targetId<16777216?r.targetId:null);}
 });
 /* (On air 7.296) the kit's lamps and who is on the air, from the battle's records, a tenth of a second apart */
 kitTick(s);airTick(s);
 drawPulse(dt);
 if(St.tick!==UI.lastTick){
  UI.lastTick=St.tick;
  alerts(s,s.time);
  direct(false);
  const m=St.top.find((x     )=>!UI.honest||x.side===0);
  const txt=m?m.text:'quiet';
  if(nowEl._t!==txt){nowEl._t=txt;nowEl.innerHTML=m?'<b>NOW</b> · '+esc(txt):'<span style="color:#7d8d92">nothing much happening</span>';}
 }
 const P=POVr();
 if(!(P&&P.on))trails(s);
 if(UI.follow!=null&&!(P&&P.on)){const u=s.units[UI.follow];if(u&&typeof project==='function'){const p=project(u.x,u.y,0),k=Math.min(1,dt*3);pan.x+=(W/2-p.x)*k;pan.y+=(H*.49-p.y)*k;}}
 if(t0-UI.uiAt>250){UI.uiAt=t0;renderDash(false);camLabels(s);}
 UI.cost=UI.cost*.95+(performance.now()-t0)*.05;
}
/* His trail on the map: where he has been in the last minute, fading with age; honest, only where we saw him. */
function trails(s     ){
 if(typeof ctx==='undefined'||typeof project!=='function')return;
 const St=DS.stateOf(s),ids     =new Set(UI.pins);if(UI.follow!=null)ids.add(UI.follow);
 if(!ids.size)return;
 const now=s.time,hz=typeof s.heightAt==='function'?null:0;
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 for(const id of ids){
  const tr=St.trails.get(id),u=s.units[id];if(!tr||!u)continue;
  if(UI.honest&&!ours(u)&&!St.seen0.has(id))continue;
  const n=Math.min(tr.n,tr.x.length),sd=DS.sideOf(u),main=id===UI.follow;
  let prev=null;
  for(let q=n-1;q>=0;q--){
   const j=(tr.n-1-q)%tr.x.length;if(j<0)continue;
   if(UI.honest&&!ours(u)&&!tr.vis[j]){prev=null;continue;}
   const p=project(tr.x[j],tr.y[j],hz==null?0:0);const age=now-tr.t[j];
   if(prev){ctx.strokeStyle=rgba(sd,Math.max(.08,(main?.85:.55)*(1-age/60)));ctx.lineWidth=main?2.4:1.6;ctx.beginPath();ctx.moveTo(prev.x,prev.y);ctx.lineTo(p.x,p.y);ctx.stroke();}
   prev=p;
  }
  if(u.alive){const p=project(u.x,u.y,0);ctx.fillStyle=main?'#f2d59a':rgba(sd,.9);ctx.beginPath();ctx.moveTo(p.x,p.y-22);ctx.lineTo(p.x+4,p.y-28);ctx.lineTo(p.x,p.y-34);ctx.lineTo(p.x-4,p.y-28);ctx.closePath();ctx.fill();}
 }
 ctx.restore();
}
function camLabels(s     ){
 for(const c of UI.camList){
  const u=s.units[c.id];if(!u)continue;
  const k=DS.card(s,u);
  c.lab.textContent=k.name+(k.alive?' · ♥'+(k.bpm?Math.round(k.bpm):'—')+' · '+(k.rounds!=null?k.rounds+(k.reserve!=null?'+'+k.reserve:''):'')+' · '+k.posture:' · down');
 }
}

/* ---- the dashboard ----------------------------------------------------------------------------------------------------- */
function setDash(on     ){
 UI.dash=!!on;dash.classList.toggle('on',UI.dash);document.body.classList.toggle('dir-dash',UI.dash);
 if(UI.dash)renderDash(true);
}
function shell(){
 if(dash._built)return;dash._built=true;
 dash.innerHTML='<div class="top">'+['now','roster','hunt','count'].map(t=>'<button class="tab" data-tab="'+t+'">'+t.toUpperCase()+'</button>').join('')+
  '<span class="sp"></span><label class="hon" title="Only what our side knows: enemies it has not seen are not named, found, followed or looked through"><input type="checkbox" class="honest"> HONEST</label>'+
  '<button class="x" title="Close (F2)">×</button></div><div class="body"></div>';
 dash.querySelector('.x').onclick=()=>setDash(false);
 const h=dash.querySelector('.honest');h.checked=UI.honest;
 h.onchange=()=>{UI.honest=h.checked;store.set('honest',UI.honest);if(UI.sim)build(UI.sim);renderDash(true);};
 for(const b of dash.querySelectorAll('.tab'))b.onclick=()=>{UI.tab=b.dataset.tab;store.set('tab',UI.tab);renderDash(true);};
 dash.addEventListener('click',(e     )=>{
  const b=e.target.closest('[data-act]');if(!b)return;
  const s     =UI.sim;if(!s)return;
  const a=b.dataset.act;
  /* (6.3.4) Bring him in: choosing whom (anybody HUNT finds, one of the infected by his row's id) and letting him go. */
  if(a==='unbring'){bringPick(null);return;}
  const holder=b.closest('[data-id]');if(!holder)return;
  const id=+holder.dataset.id;
  if(a==='bring'){bringPick(id,b.classList.contains('ord'));return;}
  const u=s.units[id];if(!u)return;
  if(a==='eyes')eyes(u,true);
  else if(a==='pin')pin(u);
  else if(a==='unpin')unpin(id);
  else if(a==='map')mapTo(u);
  else if(a==='follow')setFollow(UI.follow===id?null:id);
  else if(a==='cam')camOn(id);
  else if(a==='inspect'){if(UI.honest&&!knownToUs(u)){toast('Honest: not one our side has seen.','note');return;}
   if(window.CinderCardInspect&&window.CinderCardInspect.go(u))return;mapTo(u);}
 });
}
let huntInput     =null;
function renderDash(force     ){
 if(!UI.dash)return;
 shell();
 const s=UI.sim;if(!s)return;
 for(const b of dash.querySelectorAll('.tab'))b.classList.toggle('on',b.dataset.tab===UI.tab);
 const body=dash.querySelector('.body');
 if(UI.tab==='hunt'){huntTab(s,body,force);return;}
 huntInput=null;
 const html=UI.tab==='now'?nowTab(s):UI.tab==='roster'?rosterTab(s):countTab(s);
 if(body._html!==html){body._html=html;body.innerHTML=html;if(UI.tab==='count')countDraw(s,body);}
 else if(UI.tab==='count')countDraw(s,body);
}
const pct=(v     )=>v==null?'—':Math.round(v*100)+'%';
function nowTab(s     ){
 const St=DS.stateOf(s),list=St.top.filter((m     )=>!UI.honest||m.side===0||St.seen0.has(m.id)),max=Math.max(10,...list.map((m     )=>m.score));
 let h='<div class="dim" style="margin-bottom:4px">Tab: into the top one · Tab again: the next · '+(UI.auto.on?'<b style="color:#ffb8aa">AUTO ON</b>':'D or Shift+Tab: the auto-director')+'</div>';
 if(!list.length)h+='<div class="dim">Nothing much happening just now.</div>';
 for(const m of list){
  const u=s.units[m.id];
  h+='<div class="mom" data-id="'+m.id+'"><span class="bar"><i style="width:'+Math.round(100*m.score/max)+'%;background:'+rgba(m.side,.95)+'"></i></span>'+
   '<span class="t">'+esc(m.text)+'</span>'+(u&&u.alive?'<button class="b" data-act="eyes">EYES</button>':'')+
   '<button class="b" data-act="pin">PIN</button></div>';
 }
 const R=St,log=[];for(let j=R.n-1;j>=0&&j>=R.n-DS.CAP&&log.length<6;j--){const i=j%DS.CAP;if(R.k[i]===K.log||R.k[i]===K.radio)log.push(R.text[i]);}
 if(log.length)h+='<h4>THE LOG</h4>'+log.map(t=>'<div class="dim" style="font-size:10px">'+esc(t)+'</div>').join('');
 h+=ordersHtml(s,false);
 return h;
}
function rosterTab(s     ){
 if(!UI.pins.length)return'<div class="dim">Nobody pinned. Shift-click a light on the Pulse, or PIN a moment or a man found in HUNT.</div>';
 let h='';
 for(const id of UI.pins){
  const u=s.units[id];if(!u)continue;
  const c=UI.cards.get(id)||DS.card(s,u),A=UI.alerts.get(id),cam=UI.camList.some((x     )=>x.id===id);
  const hidden=UI.honest&&!knownToUs(u);
  h+='<div class="card'+(c.alive?'':' down')+'" data-id="'+id+'" style="--c:'+rgba(c.side,1)+'"><div class="h"><b>'+esc(c.name)+'</b><span class="sub">'+esc(c.role)+(c.squad?' · '+esc(c.squad):'')+' · '+esc(c.sideWord)+'</span>'+
   '<span class="sp" style="flex:1"></span><button class="b" data-act="unpin" title="Off the roster">×</button></div>';
  if(hidden){h+='<div class="dim">Out of our sight.</div></div>';continue;}
  h+='<div class="vit"><span><em>♥</em>'+(c.bpm?Math.round(c.bpm):'—')+'</span><span><em>stress</em>'+pct(c.stress)+'</span><span><em>blood</em>'+pct(c.blood)+'</span>'+
   '<span><em>rounds</em>'+(c.rounds!=null?c.rounds:'—')+(c.reserve!=null?'+'+c.reserve:'')+'</span><span>'+esc(c.alive?c.posture:c.dead?'killed':'down')+'</span>'+
   (c.suppression>.25?'<span style="color:#ffb8aa">'+(c.suppression>.65?'pinned':'under fire')+'</span>':'')+'</div>'+
   '<div class="int">'+esc(c.intent)+'</div>'+
   '<div class="dim">'+Math.round(c.shots)+' fired · '+c.hits+' hits · '+c.kills+' kills · '+Math.round(c.dist)+' m covered'+(c.wounds?' · '+c.wounds+' wounds':'')+'</div>'+
   (c.body?'<div class="dim">'+c.body.stature.toFixed(2)+' m · '+Math.round(c.body.mass)+' kg · '+c.body.age+' · '+esc(c.body.sex)+(c.body.vo2?' · VO₂max '+Math.round(c.body.vo2):'')+'</div>':'')+
   (A&&A.list.length?'<div class="al">'+A.list.slice(0,3).map((a     )=>esc(a.text)+' <span class="dim">'+Math.max(0,Math.round(s.time-a.t))+' s ago</span>').join('<br>')+'</div>':'')+
   '<div class="btns">'+(c.alive?'<button class="b" data-act="eyes">EYES</button>':'')+'<button class="b" data-act="inspect">INSPECT</button>'+
   '<button class="b'+(cam?' on':'')+'" data-act="cam">CAM</button><button class="b'+(UI.follow===id?' on':'')+'" data-act="follow">FOLLOW</button><button class="b" data-act="map">MAP</button></div></div>';
 }
 return h;
}
function huntTab(s     ,body     ,force     ){
 if(!huntInput||!body.contains(huntInput)){
  body._html=null;body.innerHTML='<input class="q" placeholder="Hunt: name, role, squad or side (e.g. red mg, Okafor, police, infected)"><div class="bring" style="display:none"></div><div class="res"></div><div class="ords"></div>';
  huntInput=body.querySelector('.q');huntInput.value=UI.q;
  huntInput.oninput=()=>{UI.q=huntInput.value;huntList(s,body);};
  huntInput.onkeydown=(e     )=>{if(e.code==='Escape'){huntInput.blur();}e.stopPropagation();};
  if(force&&UI.bring==null)setTimeout(()=>huntInput&&huntInput.focus(),0);
  UI.bringRow=null;
 }
 bringPanel(s,body);
 huntList(s,body);
 const o=body.querySelector('.ords'),oh=ordersHtml(s,true);if(o&&o._html!==oh){o._html=oh;o.innerHTML=oh;}
}
/* Whom a row stands for: a man of the roll by his place in it, one of the infected (a row of the store) by its id. */
function personAt(s     ,id     ){if(!s||id==null||!(id>=0))return null;return id>=16777216?(s.unitById?s.unitById(id):null):s.units[id]||null;}
function whoText(u     ){return u&&u.zombie?'One of the infected'+(typeof u.zombie==='string'?' ('+u.zombie+')':''):DS.nameOf(u);}
function huntList(s     ,body     ){
 const res=body.querySelector('.res');if(!res)return;
 const found=DS.find(s,UI.q,UI.honest,30),inf=DS.findInfected?DS.findInfected(s,UI.q,8):[];
 let h='<div class="dim" style="margin-bottom:3px">'+(UI.follow!=null?'Following '+esc(DS.nameOf(s.units[UI.follow]))+' — WASD or FOLLOW again to stop':(found.length+inf.length)+' found'+(UI.honest?' (honest)':''))+'</div>';
 for(const u of found){
  const sd=DS.sideOf(u);
  h+='<div class="row" data-id="'+u.id+'"><span class="t"><span class="dot" style="background:'+rgba(sd,1)+'"></span>'+esc(DS.nameOf(u))+
   ' <span class="dim">'+esc(DS.roleOf(u))+(u.squad?' · '+esc(u.squad):'')+(u.alive?'':u.dead?' · killed':' · down')+'</span></span>'+
   '<button class="b'+(UI.bring===u.id?' on':'')+'" data-act="bring" title="Bring him in: the orders that fit him">BRING IN</button>'+
   '<button class="b'+(UI.follow===u.id?' on':'')+'" data-act="follow">FOLLOW</button>'+(u.alive?'<button class="b" data-act="eyes">EYES</button>':'')+'<button class="b" data-act="pin">PIN</button></div>';
 }
 for(const z of inf){
  h+='<div class="row" data-id="'+z.id+'"><span class="t"><span class="dot" style="background:'+rgba(3,1)+'"></span>One of the infected'+
   ' <span class="dim">'+(z.kind?esc(z.kind)+' · ':'')+Math.round(z.d)+' m from the nearest of ours</span></span>'+
   '<button class="b'+(UI.bring===z.id?' on':'')+'" data-act="bring" title="What can be done about it">BRING IN</button></div>';
 }
 if(res._html!==h){res._html=h;res.innerHTML=h;}
}
/* (6.3.4) Bring him in, from the hunt: the man chosen, the orders that fit him (bring-in-ui.js's row: S.bringInOptions for
   him, the rest greyed with the reason; a press gives sim.orderBringIn), and how the order goes, heard in the stream. */
function bringPick(id     ,keep      ){
 const s=UI.sim;
 if(id==null||UI.bring===id&&!keep){UI.bring=null;UI.bringRow=null;renderDash(true);return;}
 const u=personAt(s,id);if(!u){toast('Not on the field any more.','note');return;}
 if(UI.honest&&!u.zombie&&!knownToUs(u)){toast('Honest: not one our side has seen.','note');return;}
 UI.bring=id;UI.bringRow=null;UI.bringTeam='';
 if(UI.tab!=='hunt'){UI.tab='hunt';store.set('tab',UI.tab);}
 if(!UI.dash)setDash(true);else renderDash(true);
}
function bringPanel(s     ,body     ){
 const box=body.querySelector('.bring');if(!box)return;
 const u=UI.bring!=null?personAt(s,UI.bring):null;
 if(!u||!window.CinderBringInUI){box.style.display='none';if(box._for!==null){box._for=null;box.innerHTML='';}UI.bringRow=null;return;}
 box.style.display='';
 if(box._for!==UI.bring||box._team!==UI.bringTeam||!UI.bringRow||!box.contains(UI.bringRow)){
  box._for=UI.bring;box._team=UI.bringTeam;
  box.innerHTML='<div class="h"></div><label class="who">WHO GOES <select></select></label><div class="slot"></div><div class="prog"></div>';
  /* Who goes: the section leader's judgement (the nearest section not in contact, or the detachment where its drill fits), or a
     team the player names: a section he names goes even in contact, with its men who are not pinned (bring-in.js). */
  const sel=box.querySelector('.who select'),men=new Map();
  for(const v of s.units)if(v&&v.alive&&!v.incapacitated&&v.team===0&&!v.civilian&&!v.zombie&&!v.editorRemoved){const k=v.police?'police':v.squad;if(k)men.set(k,(men.get(k)||0)+1);}
  const opts=[['','Their judgement']].concat([...men].filter(([k])=>k!=='police').map(([k,n])=>[k,k+' ('+n+' up)']));
  if(men.has('police'))opts.push(['police','The police ('+men.get('police')+' officers)']);
  opts.push(['detachment','A special forces detachment']);
  for(const [v,t] of opts){const o=document.createElement('option');o.value=v;o.textContent=t;sel.append(o);}
  sel.value=UI.bringTeam||'';
  sel.onchange=()=>{UI.bringTeam=sel.value;UI.bringRow=null;renderDash(true);};
  UI.bringRow=window.CinderBringInUI.row(u,null,UI.bringTeam||undefined);
  box.querySelector('.slot').append(UI.bringRow);
  box.querySelector('.h')._html=null;box.querySelector('.prog')._html=null;
 }
 const sd=DS.sideOf(u),state=u.alive?(u.posture||'up'):u.dead?'killed':'down';
 const hh='<span class="dot" style="background:'+rgba(sd,1)+'"></span><b>'+esc(whoText(u))+'</b><span class="sub">'+(u.zombie?'':esc(DS.roleOf(u))+(u.squad?' · '+esc(u.squad):'')+' · ')+esc(state)+'</span>'+
  '<span class="sp" style="flex:1"></span><button class="b" data-act="unbring" title="Close">×</button>';
 const he=box.querySelector('.h');if(he._html!==hh){he._html=hh;he.innerHTML=hh;}
 /* The order's own lines, as the stream heard them: the newest task for him. */
 const St=DS.stateOf(s);let t=null;for(const r of St.tasks.values())if(r.targetId===u.id&&(!t||r.n>t.n))t=r;
 const ph=t?'<div><span class="st'+stCls(t)+'">'+esc(t.open?(t.state||'GOING'):(t.result||'ENDED'))+'</span>'+
   esc(t.team)+' · '+esc(LABELS[t.kind]||t.kind)+' · '+Math.round((t.open?s.time:t.closedAt)-t.at)+' s</div>'+t.lines.slice(0,5).map((l     )=>'<div><span class="dim">'+Math.round(l.t)+' s</span> '+esc(l.line)+'</div>').join(''):'';
 const pe=box.querySelector('.prog');if(pe._html!==ph){pe._html=ph;pe.innerHTML=ph;}
}
const LABELS     ={RECOVER:'recover',SECURE:'secure',CAPTURE:'capture',RESCUE:'rescue',ARREST:'arrest',BODY:'the body'};
/* How an order ended: brought in (green), called off (plain), or not (red). */
const GOOD=/^(RECOVERED|SECURED|TAKEN|CAPTURED|RESCUED|ARRESTED)$/;
const stCls=(r     )=>r.open||r.result==='CANCELLED'?'':GOOD.test(r.result||'')?' ok':' bad';
/* Every order heard this battle: those under way first, then the last few ended. */
function ordersHtml(s     ,full     ){
 const St=DS.stateOf(s),all=[...St.tasks.values()];if(!all.length)return'';
 const open=all.filter(r=>r.open).sort((a,b)=>b.n-a.n),done=all.filter(r=>!r.open).sort((a,b)=>b.n-a.n).slice(0,full?4:2);
 let h='<h4>ORDERS'+(open.length?' <span class="dim">('+open.length+' under way)</span>':'')+'</h4>';
 for(const r of [...open,...done]){
  h+='<div class="ord" data-id="'+r.targetId+'" data-act="bring" title="The man it is for"><span class="st'+stCls(r)+'">'+esc(r.open?(r.state||'GOING'):(r.result||'ENDED'))+'</span>'+
   '<b>'+esc(r.team)+'</b> · '+esc(LABELS[r.kind]||r.kind)+' · '+esc(r.target)+' <span class="dim">'+Math.round((r.open?s.time:r.closedAt)-r.at)+' s</span>'+
   (r.lines[0]?'<div class="ln">'+esc(r.lines[0].line)+'</div>':'')+'</div>';
 }
 return h;
}
function countTab(s     ){
 const St=DS.stateOf(s),T=St.tot,sides=[0,1,2].filter(x=>T.shots[x]||T.men[x]||T.down[x]);
 const hideEnemy=(x     )=>UI.honest&&x===1;
 let h='<h4>ROUNDS A MINUTE</h4><canvas class="spark" width="320" height="52" style="width:100%;height:52px"></canvas>';
 h+='<h4>MEN DOWN, OVER TIME</h4><canvas class="cas" width="320" height="40" style="width:100%;height:40px"></canvas>';
 h+='<table><tr><th></th>'+sides.map(x=>'<th style="color:'+rgba(x,1)+'">'+esc(DS.sideWord(s,x))+'</th>').join('')+'</tr>';
 const row=(name     ,f     )=>'<tr><td>'+name+'</td>'+sides.map(x=>'<td>'+(hideEnemy(x)&&f!==fired?'<span class="dim">?</span>':f(x))+'</td>').join('')+'</tr>';
 const fired=(x     )=>Math.round(T.shots[x]);
 h+=row('rounds fired',fired)+row('hits',(x     )=>T.hits[x])+row('hit rate',(x     )=>T.shots[x]?(100*T.hits[x]/T.shots[x]).toFixed(1)+'%':'—')+
  row('down / dead',(x     )=>T.down[x]+' / '+T.dead[x])+row('men up',(x     )=>T.men[x])+row('rounds left',(x     )=>T.rounds[x].toLocaleString())+'</table>';
 const last=St.bins.slice(-6),calls=last.reduce((a     ,b     )=>a+b.calls,0),mins=Math.max(1/6,last.length*MOD.bin/60);
 /* The infected as every panel counts them (zfix: z-draw.js tally over the store, and any still units). */
 const it=DS.infectedTally?DS.infectedTally(s):{alive:St.infected,down:0,killed:0};
 h+='<h4>THE TOWN</h4><div>'+(it.alive||it.down||it.killed?'<b>'+it.alive+'</b> of the infected on their feet · <b>'+it.down+'</b> down · <b>'+it.killed+'</b> killed':'none of the infected on the map')+
  (St.phones?' · <b>'+(calls/mins).toFixed(1)+'</b> 911 calls a minute':'')+'</div>';
 h+='<h4>WHERE THE SHOTS COME FROM <span class="dim">(the last two minutes, most)</span></h4><canvas class="heat" width="144" height="144" style="width:144px;height:144px;border:1px solid #3a484d;border-radius:4px"></canvas>';
 h+='<div class="dim" style="margin-top:6px">The director: '+UI.cost.toFixed(2)+' ms a frame'+(UI.camList.length?' · cams '+UI.camMs.toFixed(1)+' ms a picture':'')+' · '+St.n.toLocaleString()+' events</div>';
 return h;
}
function countDraw(s     ,body     ){
 const St=DS.stateOf(s),B=St.bins;
 const sp=body.querySelector('canvas.spark');
 if(sp){const c=sp.getContext('2d'),w=sp.width,h=sp.height;c.clearRect(0,0,w,h);
  const per=60/MOD.bin;let mx=6;for(const b of B)for(let x=0;x<3;x++)mx=Math.max(mx,b.shots[x]*per);
  c.strokeStyle='#33413f';c.lineWidth=1;c.beginPath();c.moveTo(0,h-.5);c.lineTo(w,h-.5);c.stroke();
  for(const x of [0,1,2]){if(!B.some((b     )=>b.shots[x]))continue;c.strokeStyle=rgba(x,.95);c.lineWidth=1.6;c.beginPath();
   B.forEach((b     ,i     )=>{const px=w-(B.length-1-i)*(w/(MOD.bins-1)),py=h-3-(h-8)*b.shots[x]*per/mx;i?c.lineTo(px,py):c.moveTo(px,py);});c.stroke();}
  c.fillStyle='#8fa1a6';c.font='9px system-ui';c.fillText(Math.round(mx)+'/min',2,9);c.fillText(Math.round(B.length*MOD.bin/60)+' min',w-30,h-3);}
 const cs=body.querySelector('canvas.cas');
 if(cs){const c=cs.getContext('2d'),w=cs.width,h=cs.height;c.clearRect(0,0,w,h);
  const cum=[0,0,0];const pts=B.map((b     )=>{for(let x=0;x<3;x++)cum[x]+=b.down[x];return cum.slice();});
  const mx=Math.max(3,...pts.map((p     )=>Math.max(...p)));
  for(const x of [0,1,2]){if(!pts.length||!pts[pts.length-1][x])continue;c.strokeStyle=rgba(x,.95);c.lineWidth=1.6;c.beginPath();
   pts.forEach((p     ,i     )=>{const px=w-(pts.length-1-i)*(w/(MOD.bins-1)),py=h-3-(h-8)*p[x]/mx;i?c.lineTo(px,py):c.moveTo(px,py);});c.stroke();}}
 const hm=body.querySelector('canvas.heat');
 if(hm){const c=hm.getContext('2d'),n=MOD.heat,sz=hm.width/n,H_=St.heat;c.fillStyle='#121a1d';c.fillRect(0,0,hm.width,hm.height);
  let mx=0;for(let i=0;i<H_.length;i++)if(H_[i]>mx)mx=H_[i];
  if(mx>0)for(let y=0;y<n;y++)for(let x=0;x<n;x++){const v=H_[y*n+x]/mx;if(v<.02)continue;c.fillStyle='rgba(255,'+Math.round(200-150*v)+','+Math.round(90-80*v)+','+(.25+.75*Math.sqrt(v)).toFixed(3)+')';c.fillRect(x*sz,y*sz,sz+.5,sz+.5);}
  /* The men where they are now, faintly, so the heat has a map under it. */
  const mw=(s.map&&s.map.w)||400,mh=(s.map&&s.map.h)||400;
  for(const u of s.units){if(!u||!u.alive||u.zombie)continue;const sd=DS.sideOf(u);if(UI.honest&&sd===1&&!St.seen0.has(u.id))continue;c.fillStyle=rgba(sd,.7);c.fillRect(u.x/mw*hm.width-1,u.y/mh*hm.height-1,2,2);}}
}

/* toast: the line at the top of the screen, for a word that is not the director's own (gl-world.ts, a lost 3D view) */
window.CinderDirectorUI={UI,eyes,pin,unpin,camOn,camOff,setAuto,setDash,jumpTop,setFollow,build,toast};
})();
