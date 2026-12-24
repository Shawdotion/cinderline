/* GENERATED from src/pristan-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Pristan 7.10 — the screen, the panel, the cameras and the picture (mode-pristan.js and the missions that register with
   it; DESIGN 8.4 and 3.9). Browser only. Composition and presentation: the battle is built through S.pristanSettings and
   launched as Three trades launches (launchOperation), so a battle in the page and one headless with the same spec and
   seed are the same battle. Nothing here is read by the battle; what it keeps (where our side last saw each man of
   theirs, the boat camera's look) is its own.

     THE SCREEN    PLAY, SPECIAL OPERATIONS, Pristan. The missions the core has registered, in its order (never a fixed
                   list: a mission's file registers itself), each with the trade it is for first and the others beside
                   it; the night's knobs (the hour, the moon, the weather, the season, the garrison's readiness, the town,
                   the seed); and a plan of the place drawn from the map's own table (S.pristanPlace), the chosen
                   mission's objective marked on it.
     THE PANEL     pristanTally, framed and folded by clear-view.js: the clock at Pristan, our men, OUR side's traffic
                   (who said it, and how old the news is), what we believe of theirs (how much, and how old), the
                   cameras. At the end the verdict, the mission's measures, and what we believed set beside what was:
                   Life's record of the night is the debrief's, never the live panel's, because the panel is our side's.
     THE CAMERAS   the objective, the quay, the house (the map's camera); ride in the boat (the free camera in the first
                   boat of ours afloat, among its men, the player's drag kept as his look); the cabin door (river-cabin.js's
                   door gun when an aircraft of ours is up; in an H-60, which has no cabin described yet, the free camera
                   at its starboard door); through the goggles (a man of ours ashore, through his own tubes; while they
                   are all on the water, the boat's camera with the tube's look). A mission may add places of its own
                   (def.views).
     THE PICTURE   in a Pristan battle the other side is drawn from what our side sees (gl-world.js visible); where a man
                   of theirs was last seen is a mark with its age, their boats too; what we believed at the start (the
                   posts, the dogs, the lamps, the vehicle park, their launch, the billets) are marks with theirs; our
                   plan's points in our own colour. V shows the truth, and the screen says so: TRUTH.
     SWIMMERS      the battle keeps a man in the water at its surface (cold.js u.swimmer.surface); the field would draw
                   him standing on the river bed. Drawn here instead, head and shoulders out, posed by what he is doing
                   (swimming, treading water, thrashing in the cold shock, floating back in his vest, the HELP huddle,
                   holding a mate's face up, huddled, clinging to wreckage; out of his senses, limp on his back in a vest
                   or face down without one); a combat swimmer under on his rebreather is not drawn at all. gl-world.js
                   soldier() leaves a living swimmer (in any battle) to this pass while CinderGL.swimmers is set.

   Colours come from the interface's tokens (ui.css; clear.css gives them their night values), so the night interface
   (night.js) needs no twin of anything here. Figures are EST unless a source is named. */
(function(){
'use strict';
if(typeof document==='undefined'||typeof launchOperation!=='function')return;
const SIM=window.CinderSim&&CinderSim.Simulation;
if(!SIM||!SIM.pristanSettings||!SIM.pristanMissions)return;
const PM=SIM.pristanMissions,PLACE=SIM.pristanPlace||null,GL=window.CinderGL||null;
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const q=(id     )     =>document.getElementById(id);
const pad=(n     )=>String(n).padStart(2,'0');
const mm=(t     )=>{t=Math.max(0,Math.round(t));return pad(Math.floor(t/60))+':'+pad(t%60);};
const hhmm=(h     )=>{const s=((Math.round(h*3600)%86400)+86400)%86400;return pad(Math.floor(s/3600))+':'+pad(Math.floor(s/60)%60);};
/* an age as a man would say it */
const ago=(s     )=>{s=Math.max(0,+s||0);return s<90?Math.round(s)+' s':s<5400?Math.round(s/60)+' min':s<129600?Math.round(s/3600)+' h':Math.round(s/86400)+' d';};
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v)),wrapA=(a     )=>Math.atan2(Math.sin(a),Math.cos(a));
const live=()=>typeof sim!=='undefined'&&!!sim&&sim.scenario==='pristan'&&!!sim.pristan;
const truthOn=()=>typeof debug!=='undefined'&&!!debug;
const warned=new Set(),warn=(what     ,e     )=>{if(!warned.has(what)){warned.add(what);console.warn('Pristan screen: '+what,e);}};
const cap=(s     )=>String(s||'').toUpperCase();

const css=`
#prScreen{position:fixed;inset:0;z-index:9000;display:none;overflow:auto;background:var(--ui-bg-solid,#eef2ef);color:var(--ui-ink,#2f3f45);font:12px/1.45 var(--ui-font,system-ui)}
#prScreen .pr-in{max-width:1180px;margin:0 auto;padding:18px 18px 40px}
#prScreen .pr-head{display:flex;gap:12px;align-items:flex-start;justify-content:space-between}
#prScreen h2{margin:0;font:700 18px/1.2 var(--ui-font,system-ui);letter-spacing:.08em}
#prScreen .pr-where{margin:3px 0 0;font:600 10px/1.3 var(--ui-mono,monospace);letter-spacing:.12em;color:var(--ui-ink-3,#71858d)}
#prScreen .pr-sub{margin:8px 0 0;color:var(--ui-ink-2,#4d626b);max-width:940px}
#prScreen .pr-g{margin:16px 0 6px;font:600 10px/1 var(--ui-mono,monospace);letter-spacing:.14em;color:var(--ui-ink-3,#71858d)}
#prScreen .pr-cols{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:16px;align-items:start}
@media (max-width:920px){#prScreen .pr-cols{grid-template-columns:minmax(0,1fr)}}
#prScreen .pr-box{padding:10px 11px;border:1px solid var(--ui-line-soft,#d8e0da);border-radius:6px;background:var(--ui-panel-solid,#f7f9f6)}
#prScreen canvas.pr-plan{display:block;width:100%;height:auto;border-radius:4px}
#prScreen .pr-key{display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:6px;font-size:10px;color:var(--ui-ink-3,#71858d)}
#prScreen .pr-key i{display:inline-block;width:10px;height:10px;margin-right:4px;vertical-align:-1px;border-radius:2px}
#prScreen .pr-key .k-water{background:var(--ui-blue-soft,#d6e7ee);border:1px solid var(--ui-blue,#3c7fa0)}
#prScreen .pr-key .k-bld{background:var(--ui-ink-4,#9aa9ae)}
#prScreen .pr-key .k-obj{border:2px solid var(--ui-red,#a85f45)}
#prScreen .pr-key .k-bluff{background:var(--ui-sunk,#e7ece7);border:1px solid var(--ui-line,#c3cfc8)}
#prScreen .pr-card{display:flex;flex-direction:column;gap:6px;margin-bottom:8px}
#prScreen .pr-card.on{border-color:var(--ui-accent,#5c7d52)}
#prScreen .pr-card b{font-size:13px;letter-spacing:.04em}
#prScreen .pr-card p{margin:0;color:var(--ui-ink-2,#4d626b)}
#prScreen .pr-kind{font:700 9px/1.2 var(--ui-mono,monospace);letter-spacing:.12em;color:var(--ui-ink-3,#71858d)}
#prScreen .pr-who{display:flex;flex-wrap:wrap;gap:4px}
#prScreen .pr-who button,#prScreen button.pr-x{padding:5px 8px;border:1px solid var(--ui-line,#c3cfc8);border-radius:4px;background:var(--ui-bg,#f3f6f4);color:var(--ui-ink,#2f3f45);cursor:pointer;font:600 10px/1 var(--ui-font,system-ui);letter-spacing:.05em}
#prScreen .pr-who button.own{background:var(--ui-accent,#5c7d52);border-color:var(--ui-accent,#5c7d52);color:#fff}
#prScreen .pr-who button:hover{border-color:var(--ui-accent,#5c7d52)}
#prScreen .pr-form{display:grid;grid-template-columns:1fr 1fr;gap:2px 14px}
@media (max-width:560px){#prScreen .pr-form{grid-template-columns:1fr}}
#prScreen label{display:flex;justify-content:space-between;gap:8px;align-items:center;margin:2px 0}
#prScreen select,#prScreen input[type=number]{flex:0 0 58%;min-width:0;font:inherit;padding:2px 4px;background:var(--ui-bg,#f3f6f4);color:var(--ui-ink,#2f3f45);border:1px solid var(--ui-line,#c3cfc8);border-radius:3px}
#prScreen .pr-note{margin:6px 0 0;font-size:10px;color:var(--ui-ink-3,#71858d)}
#pristanTally{position:fixed;right:10px;top:64px;z-index:8400;display:none;width:min(420px,46vw);max-height:80vh;overflow:auto;padding:8px 9px;border:1px solid var(--ui-line,#c3cfc8);border-radius:6px;background:var(--ui-panel,#f7f9f6f2);font:11px/1.35 var(--ui-font,system-ui);color:var(--ui-ink,#2f3f45)}
#pristanTally h3{margin:0 0 2px;font:700 12px/1.2 var(--ui-font,system-ui);letter-spacing:.08em}
#pristanTally .pr-top{display:flex;flex-wrap:wrap;gap:4px 10px;margin:2px 0 6px;font:600 10px/1.3 var(--ui-mono,monospace);color:var(--ui-ink-2,#4d626b)}
#pristanTally .pr-verdict{margin:6px 0;padding:6px;border-radius:4px;background:var(--ui-accent-soft,#dbe6d4);font-weight:700}
#pristanTally .pr-verdict.bad{background:var(--ui-red-soft,#f0ded4)}
#pristanTally .pr-verdict.mid{background:var(--ui-sunk,#e7ece7)}
#pristanTally .pr-side{margin:8px 0 2px;font:700 10px/1.2 var(--ui-mono,monospace);letter-spacing:.1em;color:var(--ui-ink-3,#71858d)}
#pristanTally table{width:100%;border-collapse:collapse}
#pristanTally td{padding:1px 3px;vertical-align:top;border-top:1px solid var(--ui-line-soft,#d8e0da)}
#pristanTally th{padding:2px 3px;text-align:left;font:700 9px/1.2 var(--ui-mono,monospace);letter-spacing:.08em;color:var(--ui-ink-3,#71858d)}
#pristanTally .why{color:var(--ui-ink-2,#4d626b);font-size:10px}
#pristanTally .pr-tr{margin:2px 0;color:var(--ui-ink-2,#4d626b)}
#pristanTally .pr-tr b{color:var(--ui-ink,#2f3f45);font-weight:600}
#pristanTally .pr-age{font:600 9px/1 var(--ui-mono,monospace);color:var(--ui-ink-3,#71858d);white-space:nowrap}
#pristanTally .pr-tag{display:inline-block;min-width:34px;font:700 8px/1.3 var(--ui-mono,monospace);letter-spacing:.08em;padding:0 3px;border-radius:3px;background:var(--ui-sunk,#e7ece7);color:var(--ui-ink-3,#71858d);text-align:center}
#pristanTally .pr-row{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0 2px}
#pristanTally button{padding:5px 8px;border:1px solid var(--ui-line,#c3cfc8);border-radius:4px;background:var(--ui-bg,#f3f6f4);color:var(--ui-ink,#2f3f45);cursor:pointer;font:600 10px/1 var(--ui-font,system-ui);letter-spacing:.05em}
#pristanTally button:disabled{opacity:.45;cursor:default}
#pristanTally button.on{border-color:var(--ui-accent,#5c7d52);color:var(--ui-accent,#5c7d52)}
#prTruth{position:fixed;top:50px;left:50%;transform:translateX(-50%);z-index:8500;display:none;pointer-events:none;padding:3px 10px;border-radius:3px;background:var(--ui-red,#a85f45);color:#fff;font:700 10px/1.3 var(--ui-mono,monospace);letter-spacing:.16em;box-shadow:var(--ui-shadow,0 6px 22px #2c3a3d1f)}`;
const style=el('style');style.textContent=css;document.head.append(style);

/* ---- what the screen offers ------------------------------------------------------------------------------------------ */

const T=SIM.trades||{};
const ORDER=SIM.sofTradeOrder||Object.keys(T);
const WEIGHT     ={light:'LIGHT',tactical:'TACTICAL',heavy:'HEAVY'};
const KNOB={
 moon:{dark:'No moon',moonlit:'A moon'},
 weather:{CLEAR:'Clear',RAIN:'Rain',FOG:'Fog'},
 readiness:{relaxed:'Relaxed',normal:'Normal',forewarned:'Forewarned'},
 town:{asleep:'Asleep',uneasy:'Uneasy'}
};
/* the hours a night raid can be had in, from one in the morning into the dawn (DESIGN 8.1's knob), with the light each
   has by Life's own twilight (life.js; the core's light follows it) */
const HOURS       =[];for(let h=1;h<=5.51;h+=.5)HOURS.push(h);
function lightOf(h     ){
 const Tw=(SIM.lifeModel&&SIM.lifeModel.twilight)||{nautical:15900,civil:18300,sunrise:20400},s=h*3600;
 return s>=Tw.sunrise?'day':s>=Tw.civil?'first light':s>=Tw.nautical?'nautical twilight':'night';
}
/* the missions, as registered when asked (a mission's file may register after this one loads; none is fixed here) */
const missions=()=>(PM.order||[]).map((k     )=>PM.missions&&PM.missions[k]).filter(Boolean);
const tradesOf=(d     )=>{const all=(d.trades&&d.trades.length?d.trades:ORDER).filter((k     )=>T[k]);return[d.trade,...all.filter((k     )=>k!==d.trade)].filter((k,i,a)=>k&&T[k]&&a.indexOf(k)===i);};
/* what a mission's objective is on the plan before there is a battle to ask: its own `at` if it gives one, else where the
   design puts it */
function objectiveOf(d     ){
 if(!d||!PLACE)return null;
 if(d.at)return d.at;
 if(d.key==='barge')return{...PLACE.barge,label:'the ammunition barge'};
 if(d.key==='book')return{...PLACE.commander,label:'the battery commander\'s house'};
 return null;
}
const REC={seed:null,spec:null};
let screen     =null,tally     =null,truthTag     =null,chosen     =null;

function build(){
 screen=el('div');screen.id='prScreen';
 const inn=el('div','pr-in');screen.append(inn);
 const head=el('div','pr-head'),t=el('div');
 t.append(el('h2',null,'PRISTAN'),el('p','pr-where','NIZHNYAYA PRISTAN · THE LOWER LANDING-STAGE · A LINE TOWN ON THE VIR'),el('p','pr-sub',
  'A port on a backwater of the Vir behind a willow island, two or three kilometres behind the front: the quays and their cranes, the grain elevator, '+
  'the barges, the boatyard and the wooden town of the river people below; the bluff; and on it the upper town, the earth bastion with the battery '+
  'registered on the crossings, the barracks, the square and the cathedral. Each mission starts inside a night already going on: the guard at its '+
  'posts on its clock, the garrison and the town asleep, the dogs awake. Our side has a picture of the place, each thing in it as old as it is, and '+
  'a plan made from that picture alone. Nothing is scripted after the start.'));
 const x=el('button','pr-x','CLOSE');x.onclick=close;head.append(t,x);inn.append(head);
 const cols=el('div','pr-cols'),left=el('div'),right=el('div');cols.append(left,right);inn.append(cols);
 left.append(el('div','pr-g','THE PLACE'));
 const pb=el('div','pr-box'),cv=el('canvas','pr-plan');cv.id='prPlan';cv.width=900;cv.height=600;pb.append(cv);
 const key=el('div','pr-key');
 for(const [k,w] of [['k-water','the backwater'],['k-bld','buildings'],['k-bluff','the bluff'],['k-obj','the objective']]){const s=el('span');s.append(el('i',k),w);key.append(s);}
 pb.append(key,el('p','pr-note','North is up; the backwater flows south. The main channel and the front are off the map to the west.'));
 left.append(pb);
 right.append(el('div','pr-g','THE MISSIONS'));
 const list=el('div');list.id='prMissions';right.append(list);
 right.append(el('div','pr-g','THE NIGHT'));
 const fb=el('div','pr-box'),form=el('div','pr-form');
 const sel=(id     ,label     ,opts     ,pick     )=>{const l=el('label');l.append(el('span',null,label));const s=el('select');s.id=id;
  for(const [k,v] of Object.entries(opts)){const o=el('option',null,v);o.value=k;if(k===pick)o.selected=true;s.append(o);}
  l.append(s);return l;};
 const hours     ={'':'Its own hour'};for(const h of HOURS)hours[String(h)]=hhmm(h)+' · '+lightOf(h);
 const seasons     ={};for(const [k,v] of Object.entries     (PM.season||{thaw:{label:'the thaw'}}))seasons[k]=v.label?v.label[0].toUpperCase()+v.label.slice(1)+(v.tempC!=null?', '+v.tempC+' °C':''):k;
 const D=SIM.pristanDefaults||{};
 form.append(sel('prHour','The hour',hours,''),sel('prMoon','The moon',KNOB.moon,D.moon||'dark'),sel('prWeather','Weather',KNOB.weather,D.weather||'CLEAR'),
  sel('prSeason','Season',seasons,D.season||'thaw'),sel('prReady','The garrison',KNOB.readiness,D.readiness||'normal'),sel('prTown','The town',KNOB.town,D.town||'asleep'));
 const sl=el('label');sl.append(el('span',null,'Seed (blank: new)'));const si=el('input');si.type='number';si.id='prSeed';si.min=1;si.max=999999999;sl.append(si);form.append(sl);
 fb.append(form,el('p','pr-note','The garrison: relaxed, a quiet sector; normal, an ordinary night; forewarned, told to expect something. The season is the water\'s: '+
  'at the thaw a degree or two over freezing. The knobs go with whichever trade you send; the same seed and the same knobs give the same night, here or headless.'));
 right.append(fb);
 document.body.append(screen);
 tally=el('div');tally.id='pristanTally';document.body.append(tally);
 truthTag=el('div',null,'TRUTH · V: BACK TO OUR SIDE\'S PICTURE');truthTag.id='prTruth';document.body.append(truthTag);
 /* the night interface turns the tokens over, and the plan's colours are read from them: drawn again when it does */
 if(window.MutationObserver)new MutationObserver(()=>{if(screen.style.display==='block')sketch();}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 addEventListener('resize',()=>{if(screen&&screen.style.display==='block')sketch();});
}
/* the cards, from whatever has registered */
function cards(){
 const list=q('prMissions');if(!list)return;list.textContent='';
 const all=missions();
 if(!chosen||!all.some((d     )=>d.key===chosen))chosen=all.length?all[0].key:null;
 if(!all.length){list.append(el('p','pr-note','No mission has registered with the core.'));return;}
 for(const d of all){
  const c=el('div','pr-box pr-card'+(d.key===chosen?' on':''));
  c.append(el('span','pr-kind',(WEIGHT[d.weight]||cap(d.weight||''))+' · '+cap(d.kind||'')+(d.hour!=null?' · '+hhmm(d.hour):'')+(d.limit?' · '+Math.round(d.limit/60)+' MIN':'')),
   el('b',null,cap(d.title||d.key)),el('p',null,d.line||''));
  const who=el('div','pr-who');
  for(const k of tradesOf(d)){
   const b=el('button',k===d.trade?'own':null,cap(T[k].label)+(k===d.trade?' (ITS TRADE)':''));
   b.title=(T[k].unit||T[k].label)+(k===d.trade?': the trade this job is for':': the same job, done by men trained for another');
   b.onclick=()=>go({mission:d.key,trade:k});
   who.append(b);
  }
  c.onmouseenter=()=>{if(chosen!==d.key){chosen=d.key;for(const n of list.children)n.classList.toggle('on',n===c);sketch();}};
  c.append(who);list.append(c);
 }
}
function knobs(){
 const s     ={moon:q('prMoon') .value,weather:q('prWeather') .value,season:q('prSeason') .value,readiness:q('prReady') .value,town:q('prTown') .value};
 const h=q('prHour') .value;if(h!=='')s.hour=+h;
 return s;
}
function freshSeed(){return typeof window.freshSeed==='function'?window.freshSeed():(Math.random()*1e8|0)+1;}
function go(pick     ){const seed=+q('prSeed') .value||freshSeed();close();launch(seed,{...knobs(),...pick});}
function open(){if(!screen)build();cards();screen.style.display='block';sketch();}
function close(){if(screen)screen.style.display='none';}
function launch(seed     ,spec     ){
 const ov=SIM.pristanSettings({...spec,seed});
 REC.seed=seed;REC.spec={...spec};
 stopAll();
 launchOperation(seed,true,ov);
 frame('objective');
}

/* ---- the plan of the place (the map's own table: S.pristanPlace) -------------------------------------------------------- */

function sketch(){
 const cv     =q('prPlan');if(!cv||!PLACE)return;
 const P=PLACE,r=cv.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);
 /* drawn at the size it is shown, so its words are the size they say */
 if(r.width>10){const wp=Math.round(r.width*dpr),hp=Math.round(wp*P.H/P.W);if(cv.width!==wp||cv.height!==hp){cv.width=wp;cv.height=hp;}}
 const c=cv.getContext('2d'),w=cv.width,h=cv.height,k=Math.min(w/P.W,h/P.H),u=r.width>10?w/r.width:1;
 const st=getComputedStyle(document.documentElement),tok=(n     ,d     )=>(st.getPropertyValue(n)||'').trim()||d;
 const C={land:tok('--ui-panel-solid','#f7f9f6'),sunk:tok('--ui-sunk','#e7ece7'),water:tok('--ui-blue-soft','#d6e7ee'),waterInk:tok('--ui-blue','#3c7fa0'),
  line:tok('--ui-line','#c3cfc8'),road:tok('--ui-line-soft','#d8e0da'),bld:tok('--ui-ink-4','#9aa9ae'),ink:tok('--ui-ink-2','#4d626b'),ink3:tok('--ui-ink-3','#71858d'),
  green:tok('--ui-accent-soft','#dbe6d4'),obj:tok('--ui-red','#a85f45'),deck:tok('--ui-ink-3','#71858d')};
 const font=tok('--ui-font','system-ui');
 const X=(x     )=>x*k,Y=(y     )=>y*k;
 const rect=(o     ,fill     ,stroke      )=>{if(!o)return;if(fill){c.fillStyle=fill;c.fillRect(X(o.x0),Y(o.y0),X(o.x1-o.x0),Y(o.y1-o.y0));}if(stroke){c.strokeStyle=stroke;c.lineWidth=u;c.strokeRect(X(o.x0)+.5,Y(o.y0)+.5,X(o.x1-o.x0)-1,Y(o.y1-o.y0)-1);}};
 const word=(t     ,x     ,y     ,o     )=>{o=o||{};c.save();c.font=(o.b?'600 ':'')+Math.round((o.s||11)*u)+'px '+font;c.fillStyle=o.c||C.ink;c.textAlign=o.a||'center';c.translate(X(x),Y(y));if(o.r)c.rotate(o.r);c.fillText(t,0,0);c.restore();};
 c.clearRect(0,0,w,h);
 c.fillStyle=C.land;c.fillRect(0,0,X(P.W),Y(P.H));
 /* the island, a water meadow, west of the backwater */
 c.fillStyle=C.green;c.fillRect(0,0,X((P.island&&P.island.x1)||120)+2,Y(P.H));
 /* the backwater along its course, at its width */
 const R=P.river;
 if(R&&R.points){c.strokeStyle=C.water;c.lineWidth=X(R.width);c.lineCap='butt';c.beginPath();R.points.forEach(([x,y]     ,i     )=>i?c.lineTo(X(x),Y(y)):c.moveTo(X(x),Y(y)));c.stroke();}
 /* the bluff: twenty-two metres of grass and birch between the two towns */
 if(P.bluff){c.fillStyle=C.sunk;c.fillRect(X(P.bluff.x0),0,X(P.bluff.x1-P.bluff.x0),Y(P.H));
  c.strokeStyle=C.road;c.lineWidth=u;for(let y=8;y<P.H;y+=34){c.beginPath();c.moveTo(X(P.bluff.x0+6),Y(y));c.lineTo(X(P.bluff.x1-6),Y(y+10));c.stroke();}}
 /* the roads, by their width */
 for(const rd of P.roads||[]){c.strokeStyle=C.road;c.lineWidth=Math.max(1.5*u,X(rd.width));c.beginPath();rd.points.forEach(([x,y]     ,i     )=>i?c.lineTo(X(x),Y(y)):c.moveTo(X(x),Y(y)));c.stroke();}
 /* the decks over the water: the barges, the tug, the stage, the jetty */
 for(const kx of ['barge','tug','grainBarge','stage','jetty'])rect(P[kx],C.deck);
 /* the places, as the map's table lays them out */
 const B=C.bld;
 for(const kx of ['portOffice','canteen','customs','church','bath','shop','admin','telegraph','hotel','kindergarten','garages','commander'])rect(P[kx],B);
 for(const o of P.warehouses||[])rect(o,B);
 if(P.elevator){rect(P.elevator.head,B);c.fillStyle=B;for(const sx of P.elevator.silos.xs)for(const sy of P.elevator.silos.ys){c.beginPath();c.arc(X(sx),Y(sy),Math.max(1.2*u,X(P.elevator.silos.r)),0,7);c.fill();}}
 if(P.fuel){rect(P.fuel,null,C.line);c.fillStyle=B;for(const [tx,ty] of P.fuel.tanks){c.beginPath();c.arc(X(tx),Y(ty),Math.max(1.5*u,X(P.fuel.r)),0,7);c.fill();}}
 if(P.boatyard)rect(P.boatyard,null,C.line);
 if(P.bastion){rect(P.bastion,C.sunk,C.line);rect(P.bastion.cp,B);rect(P.bastion.billet,B);rect(P.bastion.bunker,B);c.fillStyle=C.ink;for(const [gx,gy] of P.bastion.guns)c.fillRect(X(gx)-2*u,Y(gy)-2*u,4*u,4*u);}
 if(P.garrison){rect(P.garrison,null,C.line);rect(P.garrison.barracks,B);rect(P.garrison.hq,B);rect(P.garrison.park,null,C.line);}
 if(P.school){rect(P.school,B);rect(P.school.yard,null,C.line);}
 if(P.square){rect(P.square,C.sunk,C.line);rect(P.square.hall,B);rect(P.square.rows,B);}
 if(P.cathedral){rect(P.cathedral.yard,null,C.line);rect(P.cathedral,B);}
 for(const [px,py] of P.panels||[])rect({x0:px-P.panelW/2,y0:py-P.panelD/2,x1:px+P.panelW/2,y1:py+P.panelD/2},B);
 /* the quay's edge */
 if(P.quay){c.strokeStyle=C.ink3;c.lineWidth=2*u;c.beginPath();c.moveTo(X(P.quay.x),Y(P.quay.y0));c.lineTo(X(P.quay.x),Y(P.quay.y1));c.stroke();}
 word('THE ISLAND',62,520,{c:C.ink3,s:11,r:-Math.PI/2});
 word('THE BACKWATER',196,330,{c:C.waterInk,s:10,r:-Math.PI/2});
 word('THE QUAY',300,760,{s:10,a:'left'});
 word('LOWER TOWN',540,880,{c:C.ink3,s:11,b:1});
 word('THE BLUFF',695,980,{c:C.ink3,s:10});
 word('UPPER TOWN',1010,985,{c:C.ink3,s:11,b:1});
 word('THE BASTION',850,80,{s:10});word('BARRACKS',1035,84,{s:10});word('THE SQUARE',918,545,{s:10});word('CATHEDRAL',1076,440,{s:10});
 word('BOATYARD',340,24,{s:10});word('FUEL FARM',346,318,{s:10});word('ELEVATOR',322,372,{s:10,a:'left'});word('PANEL BLOCKS',1352,560,{s:10});
 /* the chosen mission's objective */
 const d     =missions().find((m     )=>m.key===chosen),o=objectiveOf(d);
 if(o){
  c.strokeStyle=C.obj;c.lineWidth=2.5*u;
  if(o.x0!=null)c.strokeRect(X(o.x0)-4*u,Y(o.y0)-4*u,X(o.x1-o.x0)+8*u,Y(o.y1-o.y0)+8*u);
  else{c.beginPath();c.arc(X(o.x),Y(o.y),10*u,0,7);c.stroke();}
  const ox=o.x0!=null?(o.x0+o.x1)/2:o.x,oy=o.y0!=null?(o.y0+o.y1)/2:o.y,lw=ox<400;
  word(cap(o.label||'the objective'),lw?ox+50:ox,lw?oy+4:oy-30,{c:C.obj,b:1,s:11,a:lw?'left':'center'});
 }
}

/* ---- the cameras --------------------------------------------------------------------------------------------------------- */

const ZOOM={objective:6.5,quay:2.6,house:7.5};
/* a mission's own places for the cameras (def.views(sim, M) -> [{key, label, x, y, z}]), read once a battle */
const VIEWS={sim:null,list:[]};
function views()     {
 if(VIEWS.sim!==sim){VIEWS.sim=sim;VIEWS.list=[];const M=sim.pristan,d=M&&M.def;
  try{if(d&&typeof d.views==='function')VIEWS.list=(d.views.call(sim,sim,M)||[]).filter((v     )=>v&&v.key&&v.x!=null);}catch(e){warn('the mission\'s views',e);}}
 return VIEWS.list;
}
function viewOf(where     ){
 const M=sim.pristan,P=PLACE||{};
 if(where==='objective'){
  const o=M&&M.plan&&M.plan.objective&&M.plan.objective.at||M&&M.job&&(M.job.at||M.job.objective&&M.job.objective.at)||null;
  if(o)return{x:o.x,y:o.y,z:ZOOM.objective};
 }
 if(where==='quay'&&P.quay)return{x:P.quay.x+18,y:(P.quay.y0+P.quay.y1)/2+120,z:ZOOM.quay};
 if(where==='house'&&P.commander)return{x:(P.commander.x0+P.commander.x1)/2,y:(P.commander.y0+P.commander.y1)/2,z:ZOOM.house};
 const V     =views().find((v     )=>v.key===where);if(V)return{x:V.x,y:V.y,z:V.z||ZOOM.objective};
 return{x:(P.W||sim.map.w)/2,y:(P.H||sim.map.h)/2,z:1.2};
}
/* the map's camera over a place, the place in the middle of the field */
function frame(where     ){
 try{
  stopAll();
  const at=typeof where==='object'?where:viewOf(where);
  zoom=at.z||zoom;rotation=at.rot!=null?at.rot:.6;pan={x:0,y:0};const p=project(at.x,at.y,0);pan={x:W/2-p.x,y:H*.49-p.y};
 }catch(e){warn('the map\'s camera',e);}
}
/* every camera of this file let go, and the eye given back to the map */
function stopAll(){
 try{
  stopRide();
  if(GL&&GL.cabin&&GL.cabin.crew)GL.cabin.crew.stop();
  if(window.CinderJtacFX)CinderJtacFX.camera=false;
  if(window.CinderFreeCam&&CinderFreeCam.active())CinderFreeCam.exit();
  if(window.CinderPOV&&CinderPOV.active&&CinderPOV.active())CinderPOV.exit();
 }catch(e){warn('letting the cameras go',e);}
}
const gone=(c     )=>!c||c.state==='SUNK'||c.state==='GONE';
const menIn=(c     )=>{const R=SIM.riverCraftModel;return R&&R.men?R.men(c).map((x     )=>typeof x==='object'?x:sim.unitById(x)).filter(Boolean):[];};
const ourBoat=()=>{const all=(sim.riverCraft||[]).filter((c     )=>c.team===0&&!gone(c));return all.find((c     )=>menIn(c).length)||all[0]||null;};
const ourAir=()=>{const R=(sim.rotors||[]).filter((h     )=>h.team===0&&!['GONE','DOWN','FALLING','WAITING'].includes(h.state));return R.find((h     )=>h.men&&h.men.length)||R[0]||null;};

/* RIDE IN THE BOAT: the free camera (free-cam.js) put each frame where a man sits in her, low over the water among the
   others, looking ahead; she rolls and pitches with the river and so does the picture (by half: a man's head keeps itself
   level against much of it). The player's drag is kept as his look off her heading. Her frame is craft-fx.js's
   (CinderCraftFX.poseOf and W), so the camera and the boat drawn round it are the same boat between the steps. */
const RIDE={id:null,yawOff:0,pitch:-.06,lastYaw:null,goggles:false,tube:'white',filtered:false};
/* where the eye is, in her frame (m: forward, to starboard, up): in the aft-most seat nobody sits in (craft.js seats), his
   eye 0.8 m over the seat, so that the men ahead of him and the bow are in the picture and no man is inside the camera; a
   boat with every seat taken, the place craft.js gives the eye of her kind (T.eye), aft of her middle */
const EYE     ={socr:[-.45,.35,2.05]};
function eyeIn(c     ){
 const free=(c.seats||[]).filter((s     )=>s.id==null&&s.pose!=='stand').sort((a     ,b     )=>a.x-b.x)[0];
 if(free)return[free.x,free.y,free.z+.8];
 return EYE[c.kind]||[-(c.T&&c.T.len||4)*.2,0,(c.T&&c.T.eye)||1.1];
}
function ride(goggles     ){
 const c=ourBoat();if(!c||!window.CinderFreeCam||!window.CinderCraftFX||!GL||!GL.pov)return false;
 stopAll();
 const F=GL.pov.free;wrapStep(F);
 CinderFreeCam.enter();if(!CinderFreeCam.active())return false;
 Object.assign(RIDE,{id:c.id,yawOff:0,pitch:-.06,lastYaw:null,goggles:!!goggles});
 /* the tube the boat's men wear: the four-tube white set (trades.js tradeTube), else the green one */
 const m=menIn(c).find((x     )=>x.nightSight);
 RIDE.tube=m&&(m.isOperator||m.tradeTube==='white')?'white':'green';
 F.fovY=2*Math.atan(12/24);
 return true;
}
function stopRide(){
 RIDE.id=null;RIDE.lastYaw=null;DOOR.id=null;
 if(RIDE.filtered&&GL&&GL.canvas){GL.canvas.style.filter='';RIDE.filtered=false;}
}
function wrapStep(F     ){
 if(!F||F.pristanWrapped)return;
 const base=F.step;
 F.step=function(t     ){if(base)base.call(this,t);try{ridePlace(F);doorPlace(F);}catch(e){warn('the boat\'s and the door\'s cameras',e);}};
 F.pristanWrapped=true;
}
function ridePlace(F     ){
 if(RIDE.id==null)return;
 if(!F.on||!live()){stopRide();return;}
 const c=sim.rcById?sim.rcById(RIDE.id):null;
 if(gone(c)){stopRide();return;}
 const X=window.CinderCraftFX,TW=window.CinderTween,t=TW&&TW.valid?TW.time:sim.time;
 const P=X.poseOf(c,t),e=eyeIn(c),w=X.W(P,e[0],e[1],e[2]);
 /* what the player dragged since the last frame is his look; the boat's heading is the rest (the first frame keeps the
    ride's own look, not the map's view the free camera came away with) */
 if(RIDE.lastYaw!=null){RIDE.yawOff=wrapA(RIDE.yawOff+wrapA(F.yaw-RIDE.lastYaw));RIDE.pitch=clamp(F.pitch,-1.3,1.2);}
 F.x=w[0];F.y=w[1];F.z=w[2];F.vx=F.vy=F.vz=0;
 F.yaw=P.a+RIDE.yawOff;F.pitch=RIDE.pitch;F.roll=Math.atan2(P.sr,P.cr)*.5;
 RIDE.lastYaw=F.yaw;
}
/* The goggles over the boat's camera: nvg.js's tube (its filter and gain, GL.nvgModel) and a mask drawn here, since nvg.js
   draws the tube only through a man's own eyes and a man in a boat is aboard her, not on the field. */
const NOISE     ={};
function grainTile(kind     ){
 if(NOISE[kind])return NOISE[kind];
 const cv=document.createElement('canvas');cv.width=cv.height=160;
 const c     =cv.getContext('2d'),img=c.createImageData(160,160),tint=kind==='white'?[.92,.96,1]:[.55,1,.5];
 for(let i=0;i<img.data.length;i+=4){const v=Math.random()<.5?0:Math.floor(Math.random()*255);img.data[i]=v*tint[0];img.data[i+1]=v*tint[1];img.data[i+2]=v*tint[2];img.data[i+3]=Math.random()<.35?255:0;}
 c.putImageData(img,0,0);return NOISE[kind]=cv;
}
function rideHud(ctx     ,w     ,h     ){
 const N=GL&&GL.nvgModel,on=RIDE.id!=null&&RIDE.goggles&&N&&GL.pov.free&&GL.pov.free.on;
 /* (As dark as it is 7.421) in the one light the tube is worked in the picture (eye-fx.ts), as it is through a man's own eyes */
 const X=GL&&GL.eyeFx,L=GL&&GL.look,inPic=!!(X&&X.MODEL.on&&!X.failed&&L&&L.on&&L.one);
 if(!on||inPic){if(RIDE.filtered&&GL.canvas){GL.canvas.style.filter='';RIDE.filtered=false;}}
 if(X&&(on&&inPic)!==!!X.MODEL.ride){X.MODEL.ride=!!(on&&inPic);X.MODEL.tube=X.MODEL.ride?RIDE.tube:null;}
 if(!on)return;
 const a=sim.ambientLight?sim.ambientLight():.28,kind=RIDE.tube,tube=N.tube[kind]||N.tube.green;
 if(!inPic){const f=tube.filter(N.gain(a));if(GL.canvas.style.filter!==f)GL.canvas.style.filter=f;RIDE.filtered=true;}
 /* the tube's circle (one, green) or the four-tube band (white), forty degrees each, its edge soft */
 const fovY=GL.pov.fovY||GL.pov.free.fovY||1,r=(h/2)*Math.tan(20*Math.PI/180)/Math.tan(fovY/2)*1.04;
 const circles=kind==='white'?[-1.5,-.5,.5,1.5].map(dx=>[w/2+dx*r*.82,h/2,r]):[[w/2,h/2,r]];
 ctx.save();ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='destination-out';
 for(const [x,y,rr] of circles){const g=ctx.createRadialGradient(x,y,rr*.8,x,y,rr);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,rr,0,Math.PI*2);ctx.fill();}
 ctx.restore();
 if(!inPic){
 ctx.save();ctx.beginPath();for(const [x,y,rr] of circles){ctx.moveTo(x+rr,y);ctx.arc(x,y,rr,0,Math.PI*2);}ctx.clip();
 ctx.globalCompositeOperation='lighter';ctx.globalAlpha=N.grain(a);
 const tile=grainTile(kind),ox=Math.floor(Math.random()*160),oy=Math.floor(Math.random()*160);
 for(let x=-ox;x<w;x+=160)for(let y=-oy;y<h;y+=160)ctx.drawImage(tile,x,y);
 ctx.restore();
 }
 ctx.save();ctx.font='bold 10px Arial';ctx.textAlign='right';const s=(kind==='white'?'GOGGLES · white phosphor, four tubes':'GOGGLES · green phosphor')+' · from the boat';
 ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillText(s,w-15,23);ctx.fillStyle='#cfe8c6';ctx.fillText(s,w-16,22);ctx.restore();
}
function wrapHud(){
 const POV=GL&&GL.pov;if(!POV||!POV.hud||POV.hud.pristan)return;
 const base=POV.hud;
 const f=function(           ctx     ,w     ,h     ){const r=base.call(this,ctx,w,h);try{rideHud(ctx,w,h);}catch(e){warn('the goggles from the boat',e);}return r;};
 f.pristan=true;POV.hud=f;
}
/* THROUGH THE GOGGLES: a man of ours ashore and on his feet, through his own eyes (nvg.js puts his tubes down at night),
   the nearest to the objective. A man in the water would be looked through from the river bed (the field poses his eye on
   the ground under him) and a man in a boat is aboard her, so while they are all on the water it is the boat's camera
   with the tube's look. */
function goggles(){
 const o=viewOf('objective');
 const men=sim.units.filter((u     )=>u.team===0&&u.alive&&!u.editorRemoved&&!u.swimmer&&!u.aboardHost&&u.nightSight&&!u.incapacitated);
 if(men.length&&window.CinderPOV){
  men.sort((a     ,b     )=>Math.hypot(a.x-o.x,a.y-o.y)-Math.hypot(b.x-o.x,b.y-o.y));
  stopAll();CinderPOV.enter(men[0]);if(GL&&GL.pov)GL.pov.mode='eyes';
  if(window.CinderNVG)CinderNVG.goggles(men[0],true);
  return'eyes';
 }
 return ride(true)?'boat':null;
}
/* THE CABIN DOOR: the door gunner's seat of an aircraft of ours (river-cabin.js), and the controllers' marks as the crew's
   goggles show them (jtac-fx.js's aircraft camera) for as long as it is up. river-cabin.js lets go of the seat at once in an
   aircraft with no cabin described (rotors.ts RT.cabins has the Mi-8's alone, and Pristan's aircraft are H-60s); in one of
   those the door is the free camera at the starboard door, just outside the hull by the gun, looking out and down its arc,
   carried by the aircraft's own pose between the steps (cabin.ts pose), the player's drag kept as his look. */
const DOOR={id:null,yawOff:0,pitchOff:0,lastYaw:null,lastPitch:null};
function door(){
 const h=ourAir();if(!h||!GL||!GL.cabin||!GL.cabin.crew)return false;
 stopAll();
 const R=window.CinderRotors,cabin=!!(R&&R.cabins&&R.cabins[h.kind]);
 let ok=false;
 if(cabin)ok=GL.cabin.crew.start(h,'gunner');
 else if(window.CinderCabin&&window.CinderFreeCam&&GL.pov){
  const F=GL.pov.free;wrapStep(F);CinderFreeCam.enter();
  if(CinderFreeCam.active()){Object.assign(DOOR,{id:h.id,yawOff:0,pitchOff:0,lastYaw:null,lastPitch:null});F.fovY=2*Math.atan(12/20);ok=true;}
 }
 if(ok&&window.CinderJtacFX)CinderJtacFX.camera=true;
 return ok;
}
function doorPlace(F     ){
 if(DOOR.id==null)return;
 const h=(sim.rotors||[]).find((x     )=>x.id===DOOR.id),CC=window.CinderCabin;
 if(!F.on||!live()||!h||h.state==='GONE'||!CC){DOOR.id=null;return;}
 const P=CC.pose(h),g=(h.type&&h.type.guns||[]).find((q     )=>q.side===1),at=g?[g.at[0]-.3,g.at[1]+.14,g.at[2]+.25]:[2,1.32,1.6];
 if(DOOR.lastYaw!=null){DOOR.yawOff=clamp(DOOR.yawOff+wrapA(F.yaw-DOOR.lastYaw),-1.5,1.5);DOOR.pitchOff=clamp(DOOR.pitchOff+(F.pitch-DOOR.lastPitch ),-1,1);}
 const w=CC.toWorld(P,at),L=CC.lookWorld(P,Math.PI/2+DOOR.yawOff,-.3+DOOR.pitchOff,0);
 F.x=w[0];F.y=w[1];F.z=w[2];F.vx=F.vy=F.vz=0;F.yaw=L.yaw;F.pitch=L.pitch;F.roll=L.roll;
 DOOR.lastYaw=F.yaw;DOOR.lastPitch=F.pitch;
}
/* the aircraft camera is down when the crew's seat is left (\ or ESC): the marks are then no longer the crew's to see */
setInterval(()=>{try{if(window.CinderJtacFX&&CinderJtacFX.camera&&DOOR.id==null&&!(GL&&GL.cabin&&GL.cabin.crew&&GL.cabin.crew.riding))CinderJtacFX.camera=false;}catch(e){}},500);

/* ---- the picture: the other side as our side knows it ------------------------------------------------------------------ */

/* Where our side last saw each man of theirs, and each boat: read after every step (draw-tween.js's hook) and before every
   drawing of the marks, from what our men see (their seen and sighted lists, as gl-world.js friendlySees reads them) and
   what our boats' crews see (craft.js c.sees: a man aboard is off the field, and his own lists are empty). Their boats
   keep their own record of being seen (craft.js seenBy). Townspeople are not the other side and are not marked. */
const SEEN={sim:null,men:new Map(),craft:new Map(),at:-1};
function look(s     ){
 if(!s||s.scenario!=='pristan'||!s.pristan)return;
 if(SEEN.sim!==s){SEEN.sim=s;SEEN.men=new Map();SEEN.craft=new Map();SEEN.at=-1;}
 if(SEEN.at===s.time)return;SEEN.at=s.time;
 const put=(id     )=>{const v=s.unitById(id);if(!v||v.team===0||v.civilian||v.vehicle)return;SEEN.men.set(id,{x:v.x,y:v.y,t:s.time,gun:v.weapon==='MG'});};
 for(const v of s.units){if(v.team!==0||!v.alive)continue;if(v.seen)for(const id of v.seen)put(id);if(v.sighted)for(const id of v.sighted)put(id);}
 for(const c of s.riverCraft||[]){
  if(c.team===0){if(!gone(c))for(const id of c.sees||[])put(id);continue;}
  const b=c.seenBy&&c.seenBy[0];
  if(b&&b.t!=null)SEEN.craft.set(c.id,{x:b.x!=null?b.x:c.x,y:b.y!=null?b.y:c.y,t:b.t,label:c.callsign||'a boat',sunk:c.state==='SUNK'});
 }
}
{const TW=window.CinderTween;if(TW&&typeof TW.after==='function'){const after=TW.after;TW.after=function(s     ){const r=after.call(this,s);try{look(s);}catch(e){warn('our side\'s picture',e);}return r;};}}
let marksOn=true;try{marksOn=localStorage.getItem('cinderline.pristan.marks')!=='0';}catch(e){marksOn=true;}
function setMarks(v     ){marksOn=!!v;try{localStorage.setItem('cinderline.pristan.marks',marksOn?'1':'0');}catch(e){}}
/* the marks' colours on the field (the battle's canvas, not the interface: the map's own warm red for theirs and blue for
   ours, on a dark halo that reads over snow by day and over the river at night) */
const MK={them:'#e08a5c',themDim:'#d2a07f',ours:'#7fc0dc',halo:'rgba(10,14,16,.78)',lamp:'#e8d38a'};
function drawMarks(){
 if(!marksOn||!live()||typeof project!=='function'||typeof ctx==='undefined')return;
 if(GL&&GL.pov&&GL.pov.on)return;   // the map's camera only: through an eye there is only what the eye sees
 look(sim);
 const M=sim.pristan,now=sim.time,k=typeof scale==='function'?scale():1,near=k>2.2,close=k>4.5;
 const zOf=(x     ,y     )=>{const d=sim.waterDepth?sim.waterDepth(x,y):0;return d>0?d+.3:.3;};
 const at=(x     ,y     )=>{const p=project(x,y,zOf(x,y));return p.x<-60||p.y<-60||p.x>W+60||p.y>H+60?null:p;};
 const text=(t     ,x     ,y     ,c     )=>{ctx.font='9px monospace';ctx.textAlign='center';ctx.fillStyle=MK.halo;ctx.fillText(t,x+1,y+1);ctx.fillStyle=c;ctx.fillText(t,x,y);};
 const hollow=(p     ,shape     ,c     ,s     )=>{ctx.strokeStyle=c;ctx.beginPath();if(shape==='sq')ctx.rect(p.x-s,p.y-s,s*2,s*2);else if(shape==='o')ctx.arc(p.x,p.y,s,0,7);else{ctx.moveTo(p.x,p.y-s);ctx.lineTo(p.x+s,p.y);ctx.lineTo(p.x,p.y+s);ctx.lineTo(p.x-s,p.y);ctx.closePath();}ctx.stroke();};
 ctx.save();ctx.lineWidth=1.4;
 /* what we believed at the start: dim and hollow, each as old as the picture made it, and older by the battle's time */
 const B=M.believed||{};
 ctx.globalAlpha=.8;
 for(const p0 of B.posts||[]){const p=at(p0.x,p0.y);if(!p)continue;hollow(p,'sq',MK.themDim,4.5);if(near)text((close&&p0.name?p0.name:'post')+' · '+ago(p0.age+now),p.x,p.y-8,MK.themDim);}
 for(const d of B.dogs||[]){const p=at(d.x,d.y);if(!p)continue;hollow(p,'o',MK.themDim,3.5);if(close)text('dog · '+ago(d.age+now),p.x,p.y-7,MK.themDim);}
 for(const v of B.vehicles||[]){const p=at(v.x,v.y);if(!p)continue;hollow(p,'sq',MK.themDim,6);if(near)text('lorries · '+ago(v.age+now),p.x,p.y-10,MK.themDim);}
 for(const c of B.craft||[]){const p=at(c.x,c.y);if(!p)continue;hollow(p,'d',MK.themDim,6);if(near)text('their launch · '+ago(c.age+now),p.x,p.y-10,MK.themDim);}
 if(close)for(const L of B.lights||[]){const p=at(L.x,L.y);if(!p)continue;ctx.strokeStyle=MK.lamp;ctx.beginPath();ctx.moveTo(p.x-3,p.y);ctx.lineTo(p.x+3,p.y);ctx.moveTo(p.x,p.y-3);ctx.lineTo(p.x,p.y+3);ctx.stroke();}
 if(near&&sim.buildings)for(const b0 of B.billets||[]){const b=sim.buildings[b0.b];if(!b)continue;const p=at(b.x,b.y);if(!p)continue;hollow(p,'sq',MK.themDim,7);text(b0.label+' · '+ago(b0.age+now),p.x,p.y-11,MK.themDim);}
 /* our plan: where the boats are dropped and drift, the swimmers' entry, the charges, the waiting point, the ways in and out */
 const Pl=M.plan;
 if(Pl){
  ctx.globalAlpha=.85;ctx.strokeStyle=MK.ours;ctx.setLineDash([5,4]);
  const line=(pts     )=>{if(!pts||pts.length<2)return;ctx.beginPath();let first=true;for(const q0 of pts){if(!q0||q0.x==null)continue;const p=project(q0.x,q0.y,zOf(q0.x,q0.y));if(first){ctx.moveTo(p.x,p.y);first=false;}else ctx.lineTo(p.x,p.y);}ctx.stroke();};
  if(Pl.dropoff&&Pl.drift&&Pl.drift.wps)line([Pl.dropoff,...Pl.drift.wps]);
  if(Pl.route&&Pl.route.points)line(Pl.route.points);
  ctx.setLineDash([]);
  const spot=(o     ,label     )=>{if(!o||o.x==null)return;const p=at(o.x,o.y);if(!p)return;ctx.strokeStyle=MK.ours;ctx.beginPath();ctx.arc(p.x,p.y,4,0,7);ctx.stroke();if(near)text(label,p.x,p.y+13,MK.ours);};
  spot(Pl.dropoff,'drop-off');
  if(Pl.swim){spot(Pl.swim.entry,'swimmers in');spot(Pl.swim.pickup,'boats wait');for(const c of Pl.swim.charges||[])spot(c,'charge');}
  else if(Pl.landing)spot(Pl.landing,'landing');
  if(Pl.exfil&&!(Pl.swim&&Pl.swim.pickup&&Math.hypot(Pl.exfil.x-Pl.swim.pickup.x,Pl.exfil.y-Pl.swim.pickup.y)<5))spot(Pl.exfil,'out');
  for(const b of Pl.blocks||[])spot(b,'block');
 }
 /* where our side last saw each man of theirs: bright and filled, fading with its age; after a quarter of an hour the
    picture has moved on and the mark goes */
 const drawnNow=(id     )=>!truthOn()&&GL&&GL.sees?GL.sees(id):false;
 let n=0;
 for(const [id,s] of SEEN.men){
  const age=now-s.t;if(age>900)continue;
  /* drawn as himself while our side sees him: the mark is where he was last seen, not where he is */
  if(age<.5&&drawnNow(id))continue;
  const p=at(s.x,s.y);if(!p)continue;
  ctx.globalAlpha=clamp(1-age/1200,.35,1);ctx.fillStyle=MK.them;ctx.strokeStyle=MK.halo;
  ctx.beginPath();ctx.moveTo(p.x,p.y-4.5);ctx.lineTo(p.x+4.5,p.y);ctx.lineTo(p.x,p.y+4.5);ctx.lineTo(p.x-4.5,p.y);ctx.closePath();ctx.fill();ctx.stroke();
  /* the age under the mark, the believed post's name over it: a sighting at a post we knew of reads as both */
  if(near&&n<60){text((s.gun?'MG · ':'')+(age<1?'seen now':'seen '+ago(age)+' ago'),p.x,p.y+14,MK.them);n++;}
 }
 for(const [,s] of SEEN.craft){
  const age=now-s.t;if(age>1800)continue;
  const p=at(s.x,s.y);if(!p)continue;
  ctx.globalAlpha=clamp(1-age/2400,.4,1);ctx.fillStyle=MK.them;ctx.strokeStyle=MK.halo;
  ctx.beginPath();ctx.moveTo(p.x-8,p.y);ctx.lineTo(p.x-4,p.y-3.5);ctx.lineTo(p.x+8,p.y-3.5);ctx.lineTo(p.x+11,p.y);ctx.lineTo(p.x+8,p.y+3.5);ctx.lineTo(p.x-4,p.y+3.5);ctx.closePath();ctx.fill();ctx.stroke();
  text(s.label+(s.sunk?' · sunk':'')+' · '+(age<1?'now':ago(age)),p.x,p.y-9,MK.them);
 }
 ctx.restore();
}

/* ---- swimmers ---------------------------------------------------------------------------------------------------------- */

/* A man in the water, posed in his own frame (forward, to his left, up from the water's surface) by what cold.js says he
   is doing. What is under the surface is drawn as well and the water drawn over it (gl-world.js draws the water after the
   solid passes), so his arms are seen to go in and his legs below are the river's to show or hide. The rates (EST): a
   breaststroke in clothes about 35 strokes a minute, sculling about one a second each way, a cold-shocked man's arms two
   or three times that, a finned flutter kick nearly once a second. */
const SP=new Float32Array(17*3),JX={pelvis:0,chest:1,head:2,lSh:3,lEl:4,lHa:5,rSh:6,rEl:7,rHa:8,lHi:9,lKn:10,lFo:11,rHi:12,rKn:13,rFo:14,butt:15,muzzle:16};
const SWIM     ={drawn:0,draw:null};
function swimPose(A     ,u     ,t     ){
 const J=A.J||JX,Sw=u.swimmer,x=A.dX(u),y=A.dY(u),f=A.dA(u),S=Sw.surface;
 const cf=Math.cos(f),sf=Math.sin(f),L     ={};
 /* (Right-handed) lf to his left, (sf, -cf) in this world, as ragdoll.ts livingPoseTrunk lays a man */
 const P=(j     ,fw     ,lf     ,z     )=>{L[j]=[fw,lf,z];SP[j*3]=x+cf*fw+sf*lf;SP[j*3+1]=y+sf*fw-cf*lf;SP[j*3+2]=S+z;};
 const seed=((u.id*.6180339)%1+1)%1,bob=.02*Math.sin(t*1.9+seed*6.3),vest=!!u.lpu;
 const both=(l     ,r     ,fw     ,lf     ,z     )=>{P(l,fw,lf,z);P(r,fw,-lf,z);};
 const elbows=(out     ,down     )=>{for(const [sh,elb,ha,s] of [[J.lSh,J.lEl,J.lHa,1],[J.rSh,J.rEl,J.rHa,-1]]){const a=L[sh],b=L[ha];P(elb,(a[0]+b[0])/2,(a[1]+b[1])/2+s*out,(a[2]+b[2])/2-down);}};
 /* out of his senses he does nothing: in a vest it holds him on his back, his arms and legs hanging; without one he lies
    face down (cold.js drowns him by the vest he has) */
 const mode=!u.alive?(vest?'limp':'facedown'):Sw.mode||'tread';
 if(mode==='limp'){
  P(J.head,-.2,0,.12+bob*.5);P(J.chest,-.04,0,-.08+bob*.5);P(J.pelvis,.3,0,-.42);
  both(J.lSh,J.rSh,-.05,.19,-.08);both(J.lHa,J.rHa,0,.32,-.42);both(J.lEl,J.rEl,-.03,.3,-.25);
  both(J.lHi,J.rHi,.3,.1,-.42);both(J.lKn,J.rKn,.62,.13,-.62);both(J.lFo,J.rFo,.92,.16,-.8);
 }else if(mode==='facedown'){
  P(J.head,.32,0,-.06);P(J.chest,.08,0,-.04+bob*.5);P(J.pelvis,-.42,0,-.12);
  both(J.lSh,J.rSh,.06,.19,-.06);both(J.lHa,J.rHa,.25,.3,-.55);both(J.lEl,J.rEl,.12,.28,-.3);
  both(J.lHi,J.rHi,-.42,.1,-.12);both(J.lKn,J.rKn,-.85,.13,-.32);both(J.lFo,J.rFo,-1.25,.15,-.5);
 }else if(mode==='swim'){
  if(u.fins){
   /* a combat swimmer at the surface: his charge (or his hands) out in front, the flutter kick from the hips */
   const ph=t*5.2+seed*6.3;
   P(J.head,.3,0,.08+bob);P(J.chest,.06,0,-.08+bob);P(J.pelvis,-.45,0,-.24);
   both(J.lSh,J.rSh,.04,.19,-.1);both(J.lHa,J.rHa,.6,.11,-.12);elbows(.12,.06);
   both(J.lHi,J.rHi,-.45,.1,-.26);
   P(J.lKn,-.88,.11,-.32+.06*Math.sin(ph));P(J.rKn,-.88,-.11,-.32-.06*Math.sin(ph));
   P(J.lFo,-1.3,.12,-.36+.13*Math.sin(ph-.6));P(J.rFo,-1.3,-.12,-.36-.13*Math.sin(ph-.6));
  }else{
   /* breaststroke, head up: the pull sweeps the hands out and back to the chin, the recovery shoots them forward, then
      the glide; the legs draw up with the recovery and kick in the glide */
   const ph=((t/1.7)+seed)%1;let hf,hl,hz;
   if(ph<.4){const a=ph/.4;hf=.72-.5*a;hl=.12+.32*Math.sin(a*Math.PI);hz=-.1-.08*a;}
   else if(ph<.6){const a=(ph-.4)/.2;hf=.22+.5*a;hl=.12-.04*Math.sin(a*Math.PI);hz=-.18+.08*a;}
   else{hf=.72;hl=.12;hz=-.1;}
   const lift=ph<.4?.05*Math.sin(ph/.4*Math.PI):0;
   P(J.head,.34,0,.1+lift+bob);P(J.chest,.1,0,-.08+lift*.5+bob);P(J.pelvis,-.42,0,-.3);
   both(J.lSh,J.rSh,.08,.19,-.1+lift*.5);both(J.lHa,J.rHa,hf,hl,hz);elbows(.1,.06);
   both(J.lHi,J.rHi,-.42,.1,-.3);
   let kf,kl,kz,ff,fl,fz;
   if(ph<.4){kf=-.86;kl=.12;kz=-.38;ff=-1.28;fl=.14;fz=-.44;}
   else if(ph<.6){const a=(ph-.4)/.2;kf=-.86+.26*a;kl=.12+.14*a;kz=-.38-.1*a;ff=-1.28+.2*a;fl=.14+.22*a;fz=-.44+.02*a;}
   else{const e=Math.min(1,(ph-.6)/.4*2.5);kf=-.6-.26*e;kl=.26-.14*e;kz=-.48+.1*e;ff=-1.08-.2*e;fl=.36-.22*e;fz=-.42-.02*e;}
   both(J.lKn,J.rKn,kf,kl,kz);both(J.lFo,J.rFo,ff,fl,fz);
  }
 }else if(mode==='float'||mode==='hold'){
  /* lying back in his vest, his feet up in front of him; holding a mate, his hands on the man's head and chin ahead */
  const hz=vest?.17:.12,kick=mode==='hold'?.07*Math.sin(t*3.1+seed*6):0;
  P(J.head,-.18,0,hz+bob);P(J.chest,-.02,0,-.07+bob);P(J.pelvis,.34,0,-.36+bob);
  both(J.lSh,J.rSh,-.04,.19,-.07+bob);
  if(mode==='hold'){both(J.lHa,J.rHa,.46,.15,0);elbows(.1,.08);}
  else{const s=.03*Math.sin(t*.9+seed*5);both(J.lHa,J.rHa,.04+s,.62,-.03);elbows(.04,.06);}
  both(J.lHi,J.rHi,.34,.1,-.36+bob);
  P(J.lKn,.75,.12,-.42+kick);P(J.rKn,.75,-.12,-.42-kick);P(J.lFo,1.15,.15,-.38+kick*1.6);P(J.rFo,1.15,-.15,-.38-kick*1.6);
 }else if(mode==='help'){
  /* the HELP: knees drawn up to the chest, arms crossed over the vest, still */
  P(J.head,-.06,0,.18+bob);P(J.chest,0,0,-.08+bob);P(J.pelvis,.06,0,-.56+bob);
  both(J.lSh,J.rSh,-.01,.19,-.1+bob);P(J.lHa,.2,-.08,-.18+bob);P(J.rHa,.2,.08,-.2+bob);
  both(J.lEl,J.rEl,.17,.22,-.3+bob);
  both(J.lHi,J.rHi,.08,.1,-.56+bob);both(J.lKn,J.rKn,.36,.12,-.34+bob);both(J.lFo,J.rFo,.14,.1,-.72+bob);
 }else{
  /* upright: treading water, thrashing in the cold shock, huddled with the others, clinging to wreckage */
  const thrash=mode==='thrash',hz=(vest?.2:.12)+(thrash?-.04+.09*Math.sin(t*2.3+seed*4):0)+bob;
  const lean=mode==='cling'?.12:.03;
  P(J.head,lean+.02,0,hz);P(J.chest,lean*.4,0,hz-.27);P(J.pelvis,-.02,0,hz-.77);
  both(J.lSh,J.rSh,lean*.35,.19,hz-.29);
  const pz=hz-.77,ph=t*(thrash?5.5:2.2)+seed*6.3;
  if(thrash){
   P(J.lHa,.22+.15*Math.sin(ph),.36,.12+.34*Math.max(0,Math.sin(ph)));P(J.rHa,.22+.15*Math.sin(ph+Math.PI),-.36,.12+.34*Math.max(0,Math.sin(ph+Math.PI)));elbows(.12,.02);
  }else if(mode==='huddle'){both(J.lHa,J.rHa,.36,.32,-.06);elbows(.04,.08);}
  else if(mode==='cling'){both(J.lHa,J.rHa,.48,.18,.04);elbows(.08,.08);}
  else{P(J.lHa,.12+.12*Math.sin(ph),.45+.05*Math.cos(ph),-.1+.03*Math.cos(ph*2));P(J.rHa,.12+.12*Math.sin(ph+Math.PI),-.45-.05*Math.cos(ph),-.1+.03*Math.cos(ph*2+1));elbows(.08,.08);}
  both(J.lHi,J.rHi,-.02,.1,pz);
  if(mode==='huddle'||mode==='cling'){both(J.lKn,J.rKn,.06,.12,pz-.42);both(J.lFo,J.rFo,.02,.13,pz-.86);}
  else{P(J.lKn,.28,.22,pz-.22+.06*Math.sin(ph));P(J.rKn,.28,-.22,pz-.22-.06*Math.sin(ph));
   P(J.lFo,.05+.12*Math.sin(ph*1.3),.32,pz-.6);P(J.rFo,.05+.12*Math.sin(ph*1.3+1.6),-.32,pz-.6);}
 }
 /* his weapon slung across his back, out of his hands: from behind his left shoulder down to behind his right hip, his
    back being whichever way it faces (up when he swims, down into the water when he floats) */
 const c=L[J.chest],p=L[J.pelvis];let tf=c[0]-p[0],tz=c[2]-p[2];const tl=Math.hypot(tf,tz)||1;tf/=tl;tz/=tl;
 const bf=-tz,bz=tf;
 P(J.butt,c[0]+bf*.17-tf*.04,.15,c[2]+bz*.17-tz*.04);P(J.muzzle,p[0]+bf*.18-tf*.12,-.2,p[2]+bz*.18-tz*.12);
 return SP;
}
function drawSwimmers(){
 const A=GL&&GL.active&&GL.api;SWIM.drawn=0;
 /* the field and this pass hand a swimmer over by one flag (GL.swimmers): unset, the field draws him as it always did */
 if(!A||!A.figure||typeof sim==='undefined'||!sim||GL.swimmers!==SWIM)return;
 const POV=GL.pov,t=A.dT();
 for(const u of sim.units){
  const Sw=u.swimmer;
  /* the living, and a man out of his senses (the field hands over only the living: a man down in the water it still lays
     on the river bed as a body, under the surface, where it is not seen) */
  if(!Sw||u.dead||u.editorRemoved||Sw.under||Sw.surface==null)continue;
  if(typeof visible==='function'&&!visible(u))continue;
  if(POV&&POV.on){if(u===POV.target&&POV.hideSelf)continue;if(Math.hypot(u.x-POV.eye.x,u.y-POV.eye.y)>(POV.reach||420))continue;}
  else if(A.inView&&!A.inView(u.x,u.y,3))continue;
  const p=swimPose(A,u,t),f=A.dA(u);
  A.figure(u,p,{facing:f,headYaw:f,legYaw:f,onHim:false});
  /* fins on a combat swimmer's feet, under the water */
  if(u.fins&&A.seg&&A.col){const J=A.J||JX,fin=A.col('#1d2225');for(const j of [J.lFo,J.rFo]){const x=p[j*3],y=p[j*3+1],z=p[j*3+2];A.seg(x,y,z,x-Math.cos(f)*.45,y-Math.sin(f)*.45,z-.04,.1,1,fin,A.SEG_ROUND);}}
  SWIM.drawn++;
 }
}
SWIM.draw=drawSwimmers;
if(typeof appendTacticalEntries==='function'){
 const previous=appendTacticalEntries;
 appendTacticalEntries=function(entries     ){
  previous(entries);
  /* (the swimmers in any battle: a man may be put into deep water in any, and the field leaves him to this pass) */
  try{entries.push({depth:1e9-2,draw:()=>{try{drawSwimmers();}catch(e){warn('the swimmers',e);}}});
   if(live()&&marksOn)entries.push({depth:1e9+2,draw:()=>{try{drawMarks();}catch(e){warn('the marks',e);}}});}catch(e){warn('the picture',e);}
 };
 /* the field leaves a living swimmer to this pass (gl-world.js soldier) */
 if(GL)GL.swimmers=SWIM;
}

/* ---- the panel ------------------------------------------------------------------------------------------------------- */

const PHASE     ={PLANNED:'PLANNED','H-':'BEFORE H',INSERT:'GOING IN',APPROACH:'THE APPROACH',ACTION:'ON THE OBJECTIVE',EXFIL:'COMING OUT',OUT:'OUT',DONE:'DONE'};
const KIND     ={seen:'SEEN',heard:'HEARD',order:'ORDER',report:'REPORT',air:'AIR',boat:'BOAT'};
/* where a man of ours is, in a word or two */
function where(u     ){
 if(u.dead)return'dead';
 if(u.pw||u.surrendered)return'taken';
 if(u.extractedOff||u.aboardHost&&u.aboardHost.state==='GONE')return'out';
 if(u.aboardHost)return'aboard '+(u.aboardHost.callsign||'');
 if(u.swimmer)return u.swimmer.under?'under water':'in the water';
 if(u.incapacitated||!u.alive)return'down';
 if(u.wounds&&u.wounds.length)return'hurt, on his feet';
 return'on his feet';
}
/* the panel's buttons, made once a battle and never taken down while it lasts (a button rebuilt twice a second loses the
   click that lands as it goes) */
const CTL     ={sim:null,el:null,b:{}};
let lastDraw=-1,endDrawn     =null,top     =null,body     =null,head     =null,vslot     =null;
function controls(){
 if(CTL.sim===sim&&CTL.el)return CTL.el;
 const box=el('div');CTL.sim=sim;CTL.el=box;CTL.b={};
 box.append(el('div','pr-side','CAMERAS'));
 const r1=el('div','pr-row'),r2=el('div','pr-row');box.append(r1,r2);
 const b=(row     ,key     ,t     ,f     ,tip      )=>{const x=el('button',null,t);x.onclick=()=>{x.blur();f();};if(tip)x.title=tip;row.append(x);CTL.b[key]=x;return x;};
 b(r1,'obj','THE OBJECTIVE',()=>frame('objective'),'The map over the objective');
 b(r1,'quay','THE QUAY',()=>frame('quay'),'The map over the quay, the barges and the cranes');
 b(r1,'house','THE HOUSE',()=>frame('house'),'The map over the battery commander\'s house');
 b(r1,'boat','RIDE IN THE BOAT',()=>ride(false),'In the first boat of ours afloat, among its men (drag to look about; \\ or ESC back)');
 b(r1,'door','THE CABIN DOOR',()=>door(),'The door gunner\'s seat of an aircraft of ours (free camera: \\ to leave)');
 b(r1,'nvg','THROUGH THE GOGGLES',()=>goggles(),'Through a man of ours ashore, his tubes down (V puts them up); while all are on the water, from the boat with the tube\'s look');
 for(const v of views())b(r1,'v:'+v.key,cap(v.label||v.key),()=>frame(v.key));
 const mk=b(r2,'marks','MARKS',()=>{setMarks(!marksOn);mk.classList.toggle('on',marksOn);},'Where our side last saw each man of theirs, with its age; what we believed at the start; our plan');
 mk.classList.toggle('on',marksOn);
 b(r2,'again','AGAIN',()=>{if(REC.spec)launch(REC.seed,REC.spec);},'The same night from the same seed');
 b(r2,'seed','NEW SEED',()=>{if(REC.spec)launch(freshSeed(),REC.spec);},'The same mission, trade and knobs, another night');
 b(r2,'screen','THE SCREEN',open);
 return box;
}
function drawTally(){
 if(!tally)return;
 if(!live()){if(tally.style.display!=='none'){tally.style.display='none';lastDraw=-1;}return;}
 const fresh=CTL.sim!==sim;
 if(!fresh&&sim.time===lastDraw&&(!sim.result||endDrawn===sim))return;
 lastDraw=sim.time;
 const M=sim.pristan,Tl=sim.pristanTally?sim.pristanTally():null;if(!Tl)return;
 if(fresh||!head){
  tally.textContent='';head=el('h3');top=el('div','pr-top');vslot=el('div');body=el('div');
  tally.append(head,top,vslot,body,controls());
 }
 head.textContent=cap(Tl.title)+' · '+cap(Tl.label);
 /* the line that stays when the panel is folded: the clock at Pristan, how long it has gone, the plan's phase, our men */
 const nt=el('div','pr-top');
 nt.append(el('span',null,Tl.clock),el('span',null,'+'+mm(Tl.time)+' OF '+mm(Tl.limit)),el('span',null,PHASE[Tl.phase]||cap(Tl.phase||'')),el('span',null,Tl.ours.in+' OF '+Tl.ours.men+' IN IT'));
 tally.replaceChild(nt,top);top=nt;
 if(tally.style.display!=='block')tally.style.display='block';
 /* the verdict, once it is given */
 if(sim.result&&Tl.why&&!vslot.firstChild){const v=el('div','pr-verdict'+(sim.result==='VICTORY'?'':sim.result==='DRAW'?' mid':' bad'));v.textContent=cap(sim.result)+': '+Tl.why+'.';vslot.append(v);}
 if(!sim.result&&vslot.firstChild)vslot.textContent='';
 const out=[];
 /* our men, by section */
 const O=Tl.ours;
 out.push(el('div','pr-side','OUR MEN · '+O.in+' IN · '+O.out+' OUT · '+O.dead+' DEAD'+(O.taken?' · '+O.taken+' TAKEN':'')+(O.hurt?' · '+O.hurt+' HURT':'')));
 const bySq=new Map();
 for(const u of sim.units){if(u.team!==0||u.civilian)continue;const k=u.squad||'—';if(!bySq.has(k))bySq.set(k,[]);bySq.get(k).push(u);}
 const t1=el('table');
 for(const [k,men] of bySq){
  const c     ={};for(const u of men){const w=where(u);c[w]=(c[w]||0)+1;}
  const sq=sim.squads.find((s     )=>s.key===k),tr=el('tr'),a=el('td');a.append(el('b',null,k));
  tr.append(a,el('td','why',(sq&&sq.campaignName&&sq.campaignName!==k?sq.campaignName+': ':'')+Object.entries(c).map(([w,n])=>n+' '+w).join(', ')));t1.append(tr);
 }
 out.push(t1);
 /* our side's traffic, newest first: who said it, and how old the news in it is now; nothing of theirs */
 out.push(el('div','pr-side','OUR TRAFFIC · '+(sim.sof?sim.sof.traffic.length:0)+' SAID'));
 const tr=(Tl.traffic||[]).slice(-9).reverse();
 if(!tr.length)out.push(el('div','pr-tr','Nothing on the net yet.'));
 for(const l of tr){
  const d=el('div','pr-tr');
  d.append(el('span','pr-tag',KIND[l.kind]||cap(l.kind||'')),' ',el('span','pr-age',l.at+' '),el('b',null,l.source+': '),l.what,' ',el('span','pr-age','('+(l.old<1?'now':ago(l.old)+' old')+')'));
  out.push(d);
 }
 /* what we believe of theirs: how many of each, and how old */
 const Bf=Tl.believed||{},line=(label     ,b     )=>!b||!b.n?null:[label,b.n+(b.newest!=null?' · '+(b.newest===b.oldest?ago(b.newest)+' old':ago(b.newest)+' to '+ago(b.oldest)+' old'):'')];
 out.push(el('div','pr-side','WHAT WE BELIEVE OF THEIRS'));
 const t2=el('table'),row=(a     ,b     )=>{const x=el('tr');x.append(el('td',null,a),el('td','why',b));t2.append(x);};
 for(const r of [line('Posts',Bf.posts),line('Dogs',Bf.dogs),line('Billets',Bf.billets),line('Lorries',Bf.vehicles),line('Lamps',Bf.lights),line('Boats',Bf.craft)])if(r)row(r[0],r[1]);
 const s=Bf.seen||{};
 row('In our picture',s.n?s.n+' contact'+(s.n>1?'s':'')+' · the newest '+ago(s.newest)+' old':'nothing seen now');
 row('Heard',(Bf.heard||0)+' in the last minute');
 const nm=SEEN.sim===sim?[...SEEN.men.values()].filter(x=>sim.time-x.t<=900).length:0;
 row('Marked',nm?nm+' of their men seen by ours in the last quarter of an hour':'none of their men seen yet');
 out.push(t2);
 /* at the end: the mission's measures, and what we believed beside what was */
 if(Tl.debrief)out.push(...debrief(Tl,M));
 if(sim.result)endDrawn=sim;
 body.replaceChildren(...out);
 /* the cameras that can be had now */
 const B     =CTL.b;
 if(B.boat)B.boat.disabled=!ourBoat();
 if(B.door)B.door.disabled=!ourAir()||!(GL&&GL.cabin);
 if(B.nvg)B.nvg.disabled=!sim.units.some((u     )=>u.team===0&&u.nightSight&&!u.dead);
}
/* The debrief: the measures set beside the truth. The truth is Life's record of the night, the core's record of who saw
   us, and the mission's own measures; what we believed is the plan's and our traffic's. */
function debrief(Tl     ,M     ){
 const D=Tl.debrief,X=Tl.measures||{},tr=D.truth||{},out=[],clock=(t     )=>t==null?null:sim.pristanClock(t);
 out.push(el('div','pr-side','WHAT WE BELIEVED, AND WHAT WAS'));
 const t=el('table'),h=el('tr');h.append(el('th',null,''),el('th',null,'WE BELIEVED'),el('th',null,'IT WAS'));t.append(h);
 const two=(a     ,b     ,c     )=>{const r=el('tr');r.append(el('td',null,a),el('td','why',b==null?'—':b),el('td','why',c==null?'—':c));t.append(r);};
 const cb=X.compromised&&X.compromised.believed||D.sof&&D.sof.compromised&&{at:clock(D.sof.compromised.t),why:D.sof.compromised.why};
 const ct=Tl.seen&&Tl.seen.first;
 two('Seen',cb?(cb.at||'')+': '+(cb.why||cb.by||'compromised'):'never, that we knew',ct?ct.at+': '+ct.who+' made out '+ct.what:'never seen');
 const al=tr.alarm;
 two('Their alarm',null,al&&al.at!=null?clock(al.at)+': '+(al.why||'the alarm'):'no alarm');
 const mi=M.believed&&M.believed.missed||{},Bf=Tl.believed||{},nb=(b     )=>b&&b.n||0;
 two('Posts',nb(Bf.posts)+' believed',(nb(Bf.posts)+(mi.posts||0))+' manned'+(mi.posts?' ('+mi.posts+' we did not know of)':''));
 two('Dogs',nb(Bf.dogs)+' believed',tr.dogs?tr.dogs.n+' ('+tr.dogs.bouts+' bouts of barking)':null);
 const to=tr.turnout||{};
 two('The garrison',nb(Bf.billets)+' billets believed',to.armed?to.armed+' armed and out'+(to.firstArmed!=null?', the first at '+clock(to.firstArmed):''):'never turned out');
 const fires=(tr.fires||[]).filter((f     )=>f.kind!=='illumination'),illum=(tr.fires||[]).length-fires.length;
 two('Their fire',null,fires.length||illum?fires.length+' missions called'+(fires.length?', the first at '+clock(fires[0].t)+' on '+(fires[0].name||'a target'):'')+(illum?'; '+illum+' of illumination':''):'none');
 const hm=tr.harm&&tr.harm.civilians;
 two('Townspeople harmed',null,hm?(hm.killed||0)+' killed, '+(hm.wounded||0)+' wounded':null);
 out.push(t);
 /* the mission's own measures (a mission may put them in words itself: def.panel(sim, M, tally) -> [[label, text]]) */
 const def=M.def;let lines=null;
 try{lines=def&&typeof def.panel==='function'?def.panel.call(sim,sim,M,Tl):null;}catch(e){warn('the mission\'s panel',e);}
 if(!lines)lines=(SAY[M.mission]||sayAny)(X,Tl);
 if(lines&&lines.length){
  out.push(el('div','pr-side','THE MEASURES'));
  const m=el('table');for(const [a,b] of lines){const r=el('tr');r.append(el('td',null,a),el('td','why',b));m.append(r);}out.push(m);
 }
 /* who saw us, and how the word went up their chain */
 if(D.sightings&&D.sightings.length){
  out.push(el('div','pr-side','WHO SAW US · '+D.sightings.length));
  for(const s of D.sightings.slice(0,8))out.push(el('div','pr-tr',s.at+' · '+s.who+' made out '+s.what+' ('+(s.via==='voice'?'a shout':'by '+s.via)+(s.arrived!=null?', with the guardroom at '+clock(s.arrived):'')+(s.raised?': the alarm':'')+')'));
 }
 /* the night as it was, the last of it (Life's record) */
 if(D.night&&D.night.length){
  out.push(el('div','pr-side','THE NIGHT AS IT WAS'));
  for(const e of D.night.slice(-10).reverse())out.push(el('div','pr-tr',e.at+'  '+e.text));
 }
 return out;
}
/* THE BARGE's measures in words (pristan-barge.js tally) */
const SAY     ={
 barge(X     ){
  const B=X.barge||{},Tm=X.team||{},L=X.launch,out=[];
  out.push(['The barge',B.sunk?'sunk at '+B.sunkAt+(B.toAwash!=null?', awash '+B.toAwash+' s after the first charge':'')+(B.secondaries?', '+B.secondaries+' of her cargo going up':''):
   B.charges&&B.charges.length?'afloat'+(B.awash?', awash':'')+', '+B.charges.length+' charge'+(B.charges.length>1?'s':'')+' on her'+(B.water?', '+B.water+' t of water in her':''):'untouched']);
  if(B.charges&&B.charges.length)out.push(['The charges',B.charges.map((c     )=>c.kg+' kg '+c.depth+' m down on her '+c.side+' side, placed '+(c.placed||'—')+(c.fired?', fired '+(c.fires||''):', set for '+(c.fires||'—'))).join('; ')]);
  /* (the tally's team.out is the clock when the last of them was out, over the count of fates: the count is what is left) */
  const nOut=Math.max(0,(Tm.men||0)-(Tm.in||0)-(Tm.dead||0)-(Tm.taken||0));
  out.push(['The team',Tm.men+' men: '+nOut+' out'+(Tm.out?' (the last at '+Tm.out+')':'')+', '+Tm.in+' still in it, '+Tm.dead+' dead'+(Tm.taken?', '+Tm.taken+' taken':'')+(Tm.aborted?'; turned back at '+Tm.aborted:'')]);
  if(Tm.socCalled)out.push(['The SOC-R','called at '+Tm.socCalled+(Tm.picked?', '+Tm.picked+' picked out of the water':'')+(Tm.socOut?', away at '+Tm.socOut:'')+(Tm.leftAshore?', '+Tm.leftAshore+' left ashore':'')]);
  for(const s of X.swimmers||[])out.push(['Swimmer',s.name+': '+s.fate+(s.placed?', his charge on':'')+(s.minutes!=null?', '+s.minutes+' min in the water':'')+(s.minT!=null?', his core at its lowest '+s.minT+' °C':'')]);
  if(L)out.push(['Their launch',L.rounds+' round'+(L.rounds===1?'':'s')+(L.out?', out at '+L.out:'')+(L.lost?', lost at '+L.lost:'')+(L.saw?', saw '+L.saw:'')]);
  const F=X.fire;if(F)out.push(['Fire on the water',(F.onWater||[]).length?F.onWater.map((f     )=>f.at+' '+(f.on||f.kind)).join(', '):'none']);
  return out;
 }
};
/* any other mission's measures, said plainly from its record: a key and its plain values, one level down */
function sayAny(X     ){
 const out=[],words=(k     )=>k.replace(/([A-Z])/g,' $1').replace(/^./,(c     )=>c.toUpperCase());
 const flat=(v     )=>v==null?null:typeof v!=='object'?String(v):Array.isArray(v)?(v.length&&v.length<=4&&v.every(x=>typeof x!=='object')?v.join(', '):String(v.length)):
  Object.entries(v).filter(([,x])=>x!=null&&typeof x!=='object').map(([k,x])=>words(k).toLowerCase()+' '+x).join(', ');
 for(const [k,v] of Object.entries(X||{})){const f=flat(v);if(f)out.push([words(k),f]);}
 return out;
}
function truthLabel(){
 if(!truthTag)return;
 const d=live()&&truthOn()?'block':'none';if(truthTag.style.display!==d)truthTag.style.display=d;
}
function tick(){try{drawTally();truthLabel();}catch(e){warn('the panel',e);}setTimeout(()=>requestAnimationFrame(tick),500);}

function boot(){
 if(!screen)build();close();tick();
 wrapHud();
 const ways=window.CinderPlayHub&&CinderPlayHub.ways;
 if(!ways)return;
 let g=ways.find((x     )=>x.group==='SPECIAL OPERATIONS');
 if(!g){const i=Math.max(0,ways.findIndex((x     )=>x.group==='AIR ASSAULT'));g={group:'SPECIAL OPERATIONS',note:'Pararescue, SEALs, Rangers and the rest, each on its own kind of mission, and any of them on another\'s.',items:[]};ways.splice(i,0,g);}
 if(!g.items.some((x     )=>x.key==='pristan'))g.items.push({key:'pristan',title:'Pristan',isNew:true,open,
  line:'A port on the Vir behind the front, its garrison living its night: an ammunition barge to sink from the water, and whatever else has registered there, by the trade it is for or another.'});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.CinderPristanUI={open,close,launch,frame,stopAll,ride,goggles,door,draw:()=>{lastDraw=-1;drawTally();truthLabel();},sketch,rec:REC,
 marks:{get on(){return marksOn;},set on(v){setMarks(v);},seen:SEEN,draw:drawMarks},swimmers:SWIM,pose:swimPose,riding:()=>RIDE.id};
})();
