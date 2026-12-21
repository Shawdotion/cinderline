/* GENERATED from src/why-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The why, in the page (On sight 7.395; why.ts reads, this shows). Browser only.

   WHY, in the top bar beside WORDS, opens a panel at the right: every man of the battle with what he is doing about the
   enemy he can see, in a word and a colour, the men who can see an armed enemy and are not firing first; and, for one
   man (the man whose eyes you are in, or the one you click), all of it: the verdict with the file and line that decided
   it and how long it has stood, his last forty seconds as a strip of colours, and his story, newest first, each change to
   his job, route, posture, fire order, place and errand with the file and line that made it. Under the list, the
   battle's tally: of the time men could see an armed enemy, the share under each verdict.

   Watching costs nothing until the panel is open (why-layers.ts), and the panel lets every man go when it closes. The
   panel folds (its head) and goes away (×, or WHY again), like every panel here. */
(function(){
'use strict';
if(typeof document==='undefined'||typeof window==='undefined')return;
const SIM     =(window       ).CinderSim&&(window       ).CinderSim.Simulation;
if(!SIM||!SIM.whyGates)return;
const G=SIM.whyGates;
const el=(tag        ,cls         ,text         )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const css=`
#whyPanel{position:fixed;right:10px;bottom:46px;z-index:8450;display:none;width:min(430px,44vw);max-height:min(74vh,760px);overflow:auto;
 border:1px solid #2f373d;border-left:3px solid #e0a028;border-radius:6px;background:rgba(19,22,25,.95);color:#e3e7ea;font:11px/1.35 var(--ui-font,system-ui)}
#whyPanel.on{display:block}
#whyPanel h3{position:sticky;top:0;margin:0;padding:6px 8px;display:flex;gap:8px;align-items:center;justify-content:space-between;cursor:pointer;
 background:#1b1f23;border-bottom:1px solid #2c3338;font:700 10.5px/1.2 var(--ui-mono,monospace);letter-spacing:.14em}
#whyPanel h3 span.n{color:#9aa6ae;font-weight:600;letter-spacing:.04em}
#whyPanel h3 button{padding:2px 7px;border:1px solid #3a444b;border-radius:3px;background:transparent;color:#cfd6db;cursor:pointer;font:600 10px/1 var(--ui-mono,monospace)}
#whyPanel.fold .wy-body{display:none}
#whyPanel .wy-body{padding:6px 8px 8px}
#whyPanel .wy-men{display:flex;flex-direction:column;gap:1px;max-height:220px;overflow:auto;margin-bottom:6px}
#whyPanel .wy-m{display:grid;grid-template-columns:10px 132px 1fr;gap:6px;align-items:center;padding:2px 4px;border-radius:3px;cursor:pointer;white-space:nowrap;overflow:hidden}
#whyPanel .wy-m:hover{background:#242a2f}#whyPanel .wy-m.on{background:#2b2618;box-shadow:inset 0 0 0 1px #e0a028}
#whyPanel .wy-m i{width:9px;height:9px;border-radius:2px;display:block}
#whyPanel .wy-m b{font-weight:600;overflow:hidden;text-overflow:ellipsis}#whyPanel .wy-m b.r{color:#ff9d8f}#whyPanel .wy-m b.u{color:#9cc3ff}
#whyPanel .wy-m span{color:#b8c2c8;overflow:hidden;text-overflow:ellipsis}
#whyPanel .wy-one{border-top:1px solid #2c3338;padding-top:6px}
#whyPanel .wy-name{font:700 12px/1.3 var(--ui-font,system-ui)}#whyPanel .wy-sub{color:#9aa6ae;margin-bottom:4px}
#whyPanel .wy-now{padding:5px 7px;border-radius:4px;background:#1f2428;margin:4px 0;font-weight:600}
#whyPanel .wy-by{color:#8fa0aa;font:10px/1.3 var(--ui-mono,monospace)}
#whyPanel canvas{display:block;width:100%;height:22px;border-radius:3px;background:#101315;margin:4px 0 2px}
#whyPanel .wy-ax{display:flex;justify-content:space-between;color:#6f7d86;font:9px/1 var(--ui-mono,monospace);margin-bottom:5px}
#whyPanel .wy-story{font:10px/1.35 var(--ui-mono,monospace);color:#cfd6db;max-height:220px;overflow:auto}
#whyPanel .wy-story div{display:grid;grid-template-columns:44px 1fr;gap:6px;padding:1px 0;border-bottom:1px dotted #262c31}
#whyPanel .wy-story div.why{color:#f2d59a}#whyPanel .wy-story em{display:block;font-style:normal;color:#7f8f99}
#whyPanel .wy-tally{border-top:1px solid #2c3338;margin-top:6px;padding-top:5px;color:#b8c2c8;font:10px/1.4 var(--ui-mono,monospace)}
#whyPanel .wy-tally i{display:inline-block;width:8px;height:8px;border-radius:2px;margin:0 4px 0 8px;vertical-align:-1px}
#whyPanel .wy-tally i:first-child{margin-left:0}
#whyPanel .wy-x{padding:3px 8px;border:1px solid #3a444b;border-radius:3px;background:#1c2125;color:#cfd6db;cursor:pointer;font:600 9.5px/1 var(--ui-font,system-ui);letter-spacing:.06em;margin:4px 6px 0 0}
#whyButton.on{box-shadow:inset 0 0 0 1px #e0a028}`;
let panel     =null,button     =null,open=false,folded=false,chosen     =null,timer     =0,lastSim     =null;
const simNow=()=>{const s=(window       ).sim;return s&&typeof s.whyWatch==='function'?s:null;};
const nameOf=(s     ,u     )=>{const p=s.ensurePerson?s.ensurePerson(u):u.person;return p&&p.name?p.name:'man '+u.id;};
const povMan=()=>{const GL=(window       ).CinderGL;const t=GL&&GL.pov&&GL.pov.target;return t&&!t.vehicle?t:null;};
function build(){
 const st=el('style');st.textContent=css;document.head.append(st);
 panel=el('div');panel.id='whyPanel';
 panel.innerHTML='<h3><span>THE WHY <span class="n"></span></span><span><button class="wy-f">FOLD</button> <button class="wy-c">×</button></span></h3>'+
  '<div class="wy-body"><div class="wy-men"></div><div class="wy-one"></div><div class="wy-tally"></div></div>';
 document.body.append(panel);
 panel.querySelector('h3').onclick=(e     )=>{if(e.target.closest('.wy-c'))return;folded=!folded;panel.classList.toggle('fold',folded);panel.querySelector('.wy-f').textContent=folded?'OPEN':'FOLD';};
 panel.querySelector('.wy-c').onclick=()=>toggle(false);
}
function control(){
 if(button)return;
 const radio=document.querySelector('#outloudButton')||document.querySelector('#radioButton');
 const bar=radio&&radio.parentElement||document.querySelector('.ui-globals')||document.querySelector('.top-right');
 if(!bar)return;
 button=el('button',undefined,'WHY');button.id='whyButton';button.type='button';
 button.title='Why each man is firing or not: the verdict, who decided it, and his story';
 button.onclick=()=>toggle(!open);
 bar.insertBefore(button,radio&&radio.parentElement===bar?radio.nextSibling:null);
}
function toggle(on         ){
 if(!panel)build();
 open=on;panel.classList.toggle('on',on);if(button)button.classList.toggle('on',on);
 const s=simNow();
 if(on){if(s){s.whyWatchAll(true);lastSim=s;}clearInterval(timer);timer=setInterval(tick,250);tick();}
 else{clearInterval(timer);timer=0;if(s){for(const u of s.units)s.whyUnwatch(u);}chosen=null;}
}
function choose(s     ,u     ){
 if(chosen&&chosen!==u&&chosen.alive!==undefined)s.whyWatch(chosen,false);
 chosen=u;if(u)s.whyWatch(u,true);
}
const HOT=new Set(['fire','gap']);
function rank(v     ){if(!v)return 9;if(v.code==='down')return 8;if(v.code==='clear'||v.code==='area')return 7;if(HOT.has(v.code))return 3;return 1;}
function tick(){
 const s=simNow();if(!s||!open)return;
 if(s!==lastSim){lastSim=s;chosen=null;s.whyWatchAll(true);}
 const pov=povMan();if(pov&&pov!==chosen)choose(s,pov);
 const men=s.units.filter((u     )=>!u.vehicle&&!u.zombie&&u.team!=null&&!u.civilian);
 for(const u of men)if(!s.whyRec(u))s.whyWatch(u);
 if(!chosen){const first=men.find((u     )=>{const v=s.whyOf(u);return v&&!HOT.has(v.code)&&v.code!=='clear'&&v.code!=='area'&&v.code!=='down';});if(first)choose(s,first);}
 men.sort((a     ,b     )=>rank(s.whyOf(a))-rank(s.whyOf(b))||(a.team-b.team)||(a.id-b.id));
 panel.querySelector('.n').textContent='· '+men.filter((u     )=>{const v=s.whyOf(u);return v&&v.code!=='clear'&&v.code!=='area'&&v.code!=='down';}).length+' of '+men.length+' see an armed enemy';
 if(folded)return;
 const list=panel.querySelector('.wy-men');list.textContent='';
 for(const u of men){
  const v=s.whyOf(u),g=v?G.find((x     )=>x.code===v.code):null;
  const row=el('div','wy-m'+(u===chosen?' on':''));
  const dot=el('i');dot.style.background=g?g.colour:'#333';row.append(dot);
  row.append(el('b',u.team?'r':'u',nameOf(s,u)));row.append(el('span',undefined,v?v.words:''));
  row.onclick=()=>{choose(s,u);tick();};list.append(row);
 }
 one(s);tally(s);
}
function one(s     ){
 const box=panel.querySelector('.wy-one');box.textContent='';
 const u=chosen;if(!u)return;
 const v=s.whyOf(u)||{},g=G.find((x     )=>x.code===v.code);
 box.append(el('div','wy-name',nameOf(s,u)+(u.team?' · RED':' · BLUE')));
 box.append(el('div','wy-sub',(u.weapon||'')+' · '+(u.posture||'')+(u.path&&u.path.length?' · moving':' · still')+' · sees '+(u.seen||[]).length+(u.suppression>.25?' · under fire':'')+' · now: '+(u.intent||'')));
 const now=el('div','wy-now',(v.words||'')+(v.since!=null?'  ('+(s.time-v.since).toFixed(1)+' s)':''));
 if(g)now.style.borderLeft='4px solid '+g.colour;box.append(now);
 if(v.by)box.append(el('div','wy-by','decided at '+v.by.file+':'+v.by.line+(v.by.fn?' '+v.by.fn:'')));
 const cv=el('canvas')                     ;cv.width=400;cv.height=22;box.append(cv);
 const ax=el('div','wy-ax');ax.append(el('span',undefined,'−40 s'),el('span',undefined,'−20 s'),el('span',undefined,'now'));box.append(ax);
 const st=s.whyStrip(u),c=cv.getContext('2d');
 if(c&&st.length){const t1=s.time,t0=t1-40;for(let i=0;i<st.length;i+=2){const t=st[i];if(t<t0)continue;const x=(t-t0)/40*400;c.fillStyle=G[st[i+1]].colour;c.fillRect(x,0,Math.max(1.2,400*.1/40),22);}}
 const eyes=el('button','wy-x','HIS EYES');eyes.onclick=()=>{const P=(window       ).CinderPOV;if(P&&P.enter)P.enter(u);};box.append(eyes);
 const story=el('div','wy-story');
 const S=s.whyStory(u).slice(-40).reverse();
 for(const e of S){const row=el('div',e.F==='why'?'why':'');row.append(el('span',undefined,e.t.toFixed(1)));
  const t=el('span',undefined,(e.F==='why'?'» ':e.F+': ')+e.text);if(e.by){const em=el('em',undefined,e.by.file+':'+e.by.line+(e.by.fn?' '+e.by.fn:''));t.append(em);}
  row.append(t);story.append(row);}
 if(!S.length)story.append(el('div',undefined,'his story starts when he is chosen'));
 box.append(story);
}
function tally(s     ){
 const box=panel.querySelector('.wy-tally');const T=s.whyTally;
 if(!T||!T.seconds){box.textContent='Nobody watched has seen an armed enemy yet.';return;}
 box.textContent='';box.append(el('div',undefined,'Of '+T.seconds.toFixed(0)+' man-seconds seeing an armed enemy:'));
 const line=el('div');
 for(const g of G){const v=T.codes[g.code];if(!v||v/T.seconds<.01)continue;const i=el('i');i.style.background=g.colour;line.append(i,document.createTextNode(g.words.toLowerCase()+' '+Math.round(100*v/T.seconds)+'%'));}
 box.append(line);
}
/* the top bar is gathered by ui-shell.js after the page loads: asked again until it is there */
let tries=0;const want=()=>{control();if(!button&&++tries<40)setTimeout(want,500);};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(want,0));else setTimeout(want,0);
(window       ).CinderWhy={toggle,choose:(u     )=>{const s=simNow();if(s)choose(s,u);},open:()=>open};
})();
