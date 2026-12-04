/* GENERATED from src/director.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Battle Director, part two: what is shown (director-stream.js keeps the stream and works out the moments).

     THE PULSE      a slim dark strip in the top bar's empty middle, on the map and through a man's eyes alike: a light for
                    each squad (for each man, in a battle of forty or fewer), blue, red, or amber for the town, lit by every
                    round fired in it and out again in about a tenth of a second, so the flicker is the rate of fire; a red
                    ring round it when one of them is hit. Hover names them; a click goes into the eyes of the man in it who
                    fired last; shift-click pins him to the roster. Beside it, the moment at the top of the list.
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
 camList:[],q:'',cuts:[],placedAt:-1e9,bring:null,bringRow:null,bringTeam:''};
function reset(s     ){
 UI.sim=s;UI.cursor=DS.stateOf(s).n;UI.lights=[];UI.lightOf=new Int16Array(0);UI.veh.clear();UI.builtAt=-1e9;UI.builtN=-1;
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
   ids:[],flash:0,hit:0,rate:0,last:-1,lastT:-1e9,x:0,w:0,anon:k==='heard'};groups.set(k,g);}
  g.ids.push(u.id);
 }
 /* Vehicles fire too: a light for each side's vehicles. */
 UI.veh.clear();
 for(const v of s.vehicles||[]){
  if(!v||v.editorRemoved)continue;const sd=v.team===1?1:0,k=UI.honest&&sd===1?'heard':'v'+sd;
  let g=groups.get(k);if(!g){g={key:k,side:sd,label:k==='heard'?'Enemy fire, heard':'Vehicles',ids:[],flash:0,hit:0,rate:0,last:-1,lastT:-1e9,x:0,w:0,anon:k==='heard',veh:true};groups.set(k,g);}
  UI.veh.set(String(v.id),g);
 }
 const old=new Map(UI.lights.map((g     )=>[g.key,g]));
 const list=[...groups.values()].sort((a,b)=>a.side-b.side||(a.veh?1:0)-(b.veh?1:0)||String(a.label).localeCompare(String(b.label)));
 list.forEach((g,i)=>{const o     =old.get(g.key);if(o){g.flash=o.flash;g.hit=o.hit;g.rate=o.rate;g.last=o.last;g.lastT=o.lastT;}for(const id of g.ids)if(id>=0&&id<of.length)of[id]=i;});
 UI.lights=list;UI.lightOf=of;UI.builtN=s.units.length;UI.builtAt=performance.now();
 layout();
}
function lightFor(id     ,veh     ){
 if(veh!=null&&veh!==''&&id<0){return UI.veh.get(veh)||null;}
 if(id>=0&&id<UI.lightOf.length){const i=UI.lightOf[id];return i>=0?UI.lights[i]:null;}
 return null;
}
let cvW=0;
function layout(){
 const n=UI.lights.length,room=Math.max(60,Math.min(barW*.62,n*10+40));
 let gaps=0;for(let i=1;i<n;i++)if(UI.lights[i].side!==UI.lights[i-1].side)gaps++;
 const lw=Math.max(2,Math.min(8,Math.floor((room-gaps*6)/Math.max(1,n))-2));
 let x=1;UI.lights.forEach((g     ,i     )=>{if(i&&g.side!==UI.lights[i-1].side)x+=6;g.x=x;g.w=lw;x+=lw+2;});
 cvW=Math.max(20,x);
 const d=Math.min(2,devicePixelRatio||1);
 cv.width=Math.round(cvW*d);cv.height=Math.round(14*d);cv.style.width=cvW+'px';
}
function drawPulse(dt     ){
 const c=cv.getContext('2d'),d=Math.min(2,devicePixelRatio||1);
 c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,cvW,14);
 const kf=Math.exp(-dt/.11),kh=Math.exp(-dt/1.6),kr=Math.exp(-dt/10);
 const s     =UI.sim;
 for(const g of UI.lights){
  g.flash*=kf;g.hit*=kh;g.rate*=kr;
  let up=0;if(!g.veh&&s)for(const id of g.ids){const u=s.units[id];if(u&&u.alive)up++;}
  const gone=!g.veh&&g.ids.length&&!up;
  const f=g.flash;
  c.fillStyle=gone?'rgba(90,96,98,.45)':rgba(g.side,.3+.7*f);
  c.fillRect(g.x,2,g.w,10);
  if(f>.35){c.fillStyle=rgba(g.side,.35*f);c.fillRect(g.x-1,1,g.w+2,12);}
  if(f>.6){c.fillStyle='rgba(255,255,240,'+(.55*(f-.6)/.4).toFixed(3)+')';c.fillRect(g.x,4,g.w,6);}
  if(g.hit>.05){c.strokeStyle='rgba(255,70,52,'+Math.min(1,g.hit).toFixed(3)+')';c.lineWidth=1.2;c.strokeRect(g.x-.5,1.5,g.w+1,11);}
  if(gone){c.strokeStyle='rgba(20,24,26,.9)';c.lineWidth=1;c.beginPath();c.moveTo(g.x,11);c.lineTo(g.x+g.w,3);c.stroke();}
  if(UI.pins.length&&!UI.perMan&&!g.anon){for(const id of UI.pins)if(UI.lightOf[id]===UI.lights.indexOf(g)){c.fillStyle='#f2d59a';c.fillRect(g.x,13,g.w,1);break;}}
  else if(UI.perMan&&UI.pins.includes(g.ids[0])){c.fillStyle='#f2d59a';c.fillRect(g.x,13,g.w,1);}
 }
}
function lightAt(clientX     ){
 const r=cv.getBoundingClientRect(),x=clientX-r.left;
 let best     =null,bd=1e9;for(const g of UI.lights){const d=Math.abs(g.x+g.w/2-x);if(d<bd){bd=d;best=g;}}
 return bd<=Math.max(5,best?best.w:5)?best:null;
}
/* The man a light stands for: the one who fired last, if he is still up; else the most interesting of them up. */
function manOf(g     ){
 const s     =UI.sim;if(!s||!g||g.anon)return null;
 if(g.veh)return null;
 const last=g.last>=0?s.units[g.last]:null;if(last&&last.alive)return last;
 const St=DS.stateOf(s),M=St.m;let best=null,bi=-1;
 for(const id of g.ids){const u=s.units[id];if(!u||!u.alive)continue;const v=M&&id<M.cap?M.I[id]:0;if(v>bi){bi=v;best=u;}}
 return best;
}
cv.addEventListener('mousemove',(e     )=>{
 const g     =lightAt(e.clientX);if(!g){tip.style.display='none';return;}
 const s     =UI.sim;let up=0;for(const id of g.ids){const u     =s&&s.units[id];if(u&&u.alive)up++;}
 const rpm=Math.round(g.rate/10*60),last=g.last>=0&&s?s.units[g.last]:null;
 tip.innerHTML='<b>'+esc(g.label)+'</b>'+(g.anon?'':' · '+esc(DS.sideWord(s,g.side)))+'<br>'+
  (g.veh?'':g.anon?'what our side hears of theirs<br>':up+' of '+g.ids.length+' up<br>')+rpm+' rounds a minute'+(last&&!g.anon?'<br>last: '+esc(DS.nameOf(last)):'')+
  (g.anon||g.veh?'':'<br><span style="color:#8fa1a6">click: his eyes · shift-click: pin him</span>');
 tip.style.display='block';
 const r=cv.getBoundingClientRect();tip.style.left=Math.min(innerWidth-310,Math.max(4,e.clientX-60))+'px';tip.style.top=(r.bottom+8)+'px';
});
cv.addEventListener('mouseleave',()=>{tip.style.display='none';});
cv.addEventListener('click',(e     )=>{
 const g     =lightAt(e.clientX);if(!g)return;
 const u=manOf(g);if(!u){toast(g.anon?'Heard, not seen: nobody to look through.':'Nobody in it is up.','note');return;}
 if(e.shiftKey)pin(u);else eyes(u,true);
});
nowEl.addEventListener('click',()=>jumpTop(false));
autoK.addEventListener('click',()=>setAuto(!UI.auto.on));
dashK.addEventListener('click',()=>setDash(!UI.dash));

/* Where the strip goes: over the top bar's spacer when there is room, under the bar when there is not. */
let barW=300;
function place(){
 const was=bar.style.left+bar.style.width+bar.className;
 const sp=document.querySelector('#uiTop .ui-spacer');
 const r=sp&&sp.getClientRects().length?sp.getBoundingClientRect():null;
 if(r&&r.width>=150){bar.classList.remove('below');barW=Math.min(640,r.width-16);bar.style.left=(r.left+8)+'px';bar.style.right='auto';bar.style.transform='none';bar.style.width=barW+'px';}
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
  if(k===K.shot){const g=lightFor(R.a[i],R.text[i]);if(g){g.flash=1;g.rate+=R.v[i];if(R.a[i]>=0){g.last=R.a[i];}g.lastT=s.time;}}
  else if(k===K.wound||k===K.down){const g=lightFor(R.a[i],null);if(g&&!g.anon)g.hit=k===K.down?1.4:1;}
  /* (6.3.4) Bring him in: a toast when an order is taken and when it ends; the rest is in HUNT and NOW. */
  else if(k===K.task&&R.v[i]>0){let r=null;for(const x of R.tasks.values())if(x.n===R.b[i]){r=x;break;}
   if(r)toast((R.v[i]===1?'ORDER · ':'ORDER '+(r.result||'ENDED')+' · ')+(R.text[i]||r.target),R.v[i]===2&&r.result!=='CANCELLED'&&!GOOD.test(r.result||'')?'bad':'note',r.targetId>=0&&r.targetId<16777216?r.targetId:null);}
 });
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
