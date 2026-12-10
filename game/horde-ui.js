/* GENERATED from src/horde-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Horde's screen (7.0.5; horde.js). Browser only; composition only: it builds S.settings through S.hordeSettings and
   launches as the Stronghold does (launchOperation), so a battle in the page and one headless from the same spec and seed
   are the same battle.

   THE SCREEN: battles that start at a click, and every detail: who holds (survivors, police, guardsmen, infantry, special
   forces), how many, how good (untrained to elite), with what (light, as they would have it, heavy); the horde (how many,
   what kind, from which side, how long before the first of them); the ground (its size and kind, the light, the country
   round it); the seed.

   IN THE BATTLE: the tally beside it: the time before them and how far the horde is; the leader's reading of the ground
   (what he chose and why, what he did not think to count); the house (openings barred, held, broken); the line and its
   wire and mines; the horde (in the town, waiting at the edge, put down, gone by); the defenders; what happened last. */
(function(){
'use strict';
if(typeof document==='undefined'||typeof launchOperation!=='function')return;
const SIM=window.CinderSim&&CinderSim.Simulation;
if(!SIM||!SIM.hordeSettings)return;
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const q=(id     )     =>document.getElementById(id);
const opts=(obj     ,pick     )=>Object.entries(obj).map(([k,v]     )=>'<option value="'+k+'"'+(k===pick?' selected':'')+'>'+(v&&v.label||v)+'</option>').join('');
const css=`
#hzScreen{position:fixed;inset:0;z-index:9000;display:none;overflow:auto;background:rgba(236,239,236,.97);color:var(--ui-ink,#24343b);font:12px/1.4 var(--ui-font,system-ui)}
#hzScreen .hz-in{max-width:1080px;margin:0 auto;padding:18px 18px 40px}
#hzScreen h2{margin:0;font:700 18px/1.2 var(--ui-font,system-ui);letter-spacing:.06em}
#hzScreen .hz-sub{margin:4px 0 0;color:var(--ui-ink-2,#4d626b);max-width:820px}
#hzScreen .hz-head{display:flex;gap:12px;align-items:flex-start;justify-content:space-between}
#hzScreen .hz-g{margin:16px 0 6px;font:600 10px/1 var(--ui-mono,monospace);letter-spacing:.14em;color:var(--ui-ink-3,#71858d)}
#hzScreen .hz-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px}
#hzScreen .hz-card{display:flex;flex-direction:column;gap:5px;padding:10px 11px;border:1px solid var(--ui-line-soft,#d8e0da);border-radius:6px;background:#fff;cursor:pointer;text-align:left;font:inherit;color:inherit}
#hzScreen .hz-card:hover{border-color:#8a5a3c;box-shadow:0 1px 4px rgba(0,0,0,.08)}
#hzScreen .hz-card b{font-size:12px}#hzScreen .hz-card p{margin:0;color:var(--ui-ink-2,#4d626b)}
#hzScreen .hz-card i{font-style:normal;font:600 9px/1.3 var(--ui-mono,monospace);color:var(--ui-ink-3,#71858d);letter-spacing:.06em}
#hzScreen .hz-form{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#hzScreen .hz-col{padding:10px;border:1px solid var(--ui-line-soft,#d8e0da);border-radius:6px;background:#fff}
#hzScreen label{display:flex;justify-content:space-between;gap:8px;align-items:center;margin:4px 0}
#hzScreen select,#hzScreen input[type=number]{flex:0 0 58%;min-width:0;font:inherit;padding:2px 4px}
#hzScreen .hz-note{margin:6px 0 0;color:var(--ui-ink-2,#4d626b)}
#hzScreen button.hz-go{padding:8px 18px;border:0;border-radius:4px;background:#8a5a3c;color:#fff;font:700 11px/1 var(--ui-font,system-ui);letter-spacing:.1em;cursor:pointer}
#hzScreen button.hz-x,#hzTally button{padding:5px 10px;border:1px solid var(--ui-line,#c3cfc8);border-radius:4px;background:var(--ui-bg,#f3f6f4);cursor:pointer;font:600 10px/1 var(--ui-font,system-ui);letter-spacing:.06em;color:var(--ui-ink,#24343b)}
#hzTally{position:fixed;right:10px;top:64px;z-index:8400;display:none;width:min(390px,44vw);max-height:80vh;overflow:auto;padding:8px 9px;border:1px solid var(--ui-line,#c3cfc8);border-radius:6px;background:rgba(247,249,248,.95);font:11px/1.35 var(--ui-font,system-ui);color:var(--ui-ink,#24343b)}
#hzTally h3{margin:0 0 2px;font:700 12px/1.2 var(--ui-font,system-ui);letter-spacing:.08em}
#hzTally .hz-top{display:flex;gap:10px;flex-wrap:wrap;font:600 10px/1.3 var(--ui-mono,monospace);color:var(--ui-ink-2,#4d626b);margin:2px 0 6px}
#hzTally .hz-side{margin:7px 0 2px;font:600 10px/1 var(--ui-mono,monospace);letter-spacing:.1em;color:var(--ui-ink-3,#71858d)}
#hzTally .hz-bar{height:7px;border-radius:3px;background:#e2e7e3;overflow:hidden;display:flex;margin:3px 0}
#hzTally .hz-bar span{display:block;height:100%}
#hzTally .why{color:var(--ui-ink-3,#71858d);font-size:10px}
#hzTally .hz-read{padding:5px 6px;border-left:3px solid #8a5a3c;background:#f7f1ec;font-size:10.5px}
#hzTally .hz-ev{margin:6px 0 0;padding:5px 6px;border-left:3px solid #c9a35f;background:#fbf6ea;font-size:10px;line-height:1.4}
#hzTally .hz-verdict{margin:6px 0;padding:7px 8px;border:1px solid #c3cfc8;border-left:4px solid #5c7d52;border-radius:5px;background:#fff;font-weight:600}
#hzTally .hz-verdict.bad{border-left-color:#a0442c}
#hzTally .hz-row{display:flex;gap:6px;margin-top:6px;flex-wrap:wrap}
#hzTally h3{padding-right:58px}
#hzTally .hz-ctl{position:absolute;top:6px;right:6px;display:flex;gap:4px}
#hzTally .hz-ctl button,#hzChip button{padding:2px 7px;font:700 12px/1 var(--ui-font,system-ui)}
#hzTally.hz-min{width:auto;max-width:min(460px,70vw);padding:5px 8px}
#hzTally .hz-line{padding-right:58px;font:600 10px/1.5 var(--ui-mono,monospace);color:var(--ui-ink-2,#4d626b);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#hzChip{position:fixed;right:10px;top:64px;z-index:8400;display:none;padding:5px 9px;border:1px solid var(--ui-line,#c3cfc8);border-radius:14px;background:rgba(247,249,248,.92);cursor:pointer;font:600 10px/1 var(--ui-mono,monospace);letter-spacing:.06em;color:var(--ui-ink,#24343b)}`;

/* ---- battles: one click --------------------------------------------------------------------------------------------- */
const BATTLES=[
 {t:'The village, by day',l:'Eight townspeople with what they had at home, the slow dead walking in from the east, two minutes to get ready.',
  spec:{who:'survivors',n:8,quality:'auto',kit:'standard',horde:80,mix:'slow',side:'east',prep:2,map:'medium',ground:'SHATTERED VILLAGE',timeOfDay:'day',country:'some'}},
 {t:'One old soldier',l:'Six of them, untrained but for one who served long ago. If he is the one they listen to, the house is chosen well.',
  spec:{who:'survivors',n:6,quality:'untrained',kit:'standard',horde:60,mix:'slow',side:'random',prep:3,map:'small',ground:'TOWN',timeOfDay:'day',country:'quiet'}},
 {t:'The same eight, trained',l:'The village again, and the same eight with training: watch what the leader reads off the same ground.',
  spec:{who:'survivors',n:8,quality:'trained',kit:'standard',horde:120,mix:'slow',side:'east',prep:2,map:'medium',ground:'SHATTERED VILLAGE',timeOfDay:'day',country:'some'}},
 {t:'The patrol cars',l:'Eight police officers with patrol rifles and pump guns from the cars. They know doors; nobody taught them this.',
  spec:{who:'police',n:8,quality:'auto',kit:'standard',horde:220,mix:'slow',side:'random',prep:1,map:'medium',ground:'TOWN',timeOfDay:'day',country:'some'}},
 {t:'Guardsmen at dusk',l:'Twelve reservists, a light machine gun, some wire, and the light going.',
  spec:{who:'guard',n:12,quality:'auto',kit:'standard',horde:350,mix:'slow',side:'random',prep:2,map:'medium',ground:'RAIL QUARTER',timeOfDay:'dusk',country:'some'}},
 {t:'A platoon in the town',l:'Sixteen infantry with machine guns, wire and mines, three minutes, and a horde of several hundred.',
  spec:{who:'infantry',n:16,quality:'auto',kit:'heavy',horde:450,mix:'slow',side:'random',prep:3,map:'large',ground:'WALLED DISTRICT',timeOfDay:'day',country:'some'}},
 {t:'Operators, at night',l:'Eight special forces with suppressed carbines and goggles. Quiet is what lets most of it walk past.',
  spec:{who:'elite',n:8,quality:'auto',kit:'standard',horde:300,mix:'slow',side:'random',prep:2,map:'medium',ground:'FACTORY BELT',timeOfDay:'night',country:'some'}},
 {t:'Runners among them',l:'The town\'s own mix: some of them run, and they come first, ahead of the rest. Eight trained townspeople, heavy kit, three minutes.',
  spec:{who:'survivors',n:8,quality:'trained',kit:'heavy',horde:100,mix:'mixed',side:'random',prep:3,map:'medium',ground:'random',timeOfDay:'day',country:'some'}},
 {t:'THE CITY\'S EDGE',l:'After Yonkers (World War Z): a company dug in across the road out of a lost city, on two kilometres of the world\'s own ground: the city\'s last streets, its ring road, the open country between and the motorway junction behind the line. Tanks on the road, the guns on call, the press behind it, the last refugees still coming, and ten thousand of the slow dead.',
  spec:{who:'army',variant:'edge',n:48,quality:'auto',kit:'standard',horde:10000,mix:'slow',side:'south',prep:2,map:'huge',ground:'random',timeOfDay:'day',country:'some'}}
];
const PREP     ={1:'1 minute',2:'2 minutes',3:'3 minutes'};
const LIGHT={day:'Day',dusk:'Dusk',night:'Night'};
/* how many of them on the map at once: the rest wait at its edge for room (each one on the map is drawn and thinks) */
const LIVE={600:'600 (a slower machine)',1000:'1,000',1500:'1,500 (a fast machine)'};
const COUNTRY={quiet:'Empty: only the horde',some:'A few about (the noise brings them)',many:'Many about'};
const SIDE={random:'Wherever it comes from',east:'East',west:'West',north:'North',south:'South'};
const QUAL={auto:'As their kind is',...Object.fromEntries(Object.entries     (SIM.hordeQuality).map(([k,v])=>[k,v.label]))};
const GROUND={random:'Any',...Object.fromEntries(SIM.hordeGrounds.map((g     )=>[g,g[0]+g.slice(1).toLowerCase()]))};

let screen     =null,tally     =null,chip     =null;
/* How the tally shows, as this viewer left it: in full, minimised to a line, or closed to a chip (kept in this browser
   only; a private window simply starts in full). It opens in full once when the battle ends, for the verdict. */
const VIEW_KEY='cinderline.hordeTally';
let view=(()=>{try{const v=localStorage.getItem(VIEW_KEY);return v==='min'||v==='closed'?v:'full';}catch(e){return'full';}})();
function setView(v     ){view=v;try{localStorage.setItem(VIEW_KEY,v);}catch(e){}lastDraw=-1;drawTally();}
const REC     ={seed:null,spec:null,settings:null};
function build(){
 const st=el('style');st.textContent=css;document.head.append(st);
 screen=el('div');screen.id='hzScreen';
 const inner=el('div','hz-in');screen.append(inner);
 const head=el('div','hz-head'),hl=el('div');
 hl.append(el('h2',null,'THE HORDE'),el('p','hz-sub','A horde of the infected walking in from one side of a town drawn for the battle, and the time before it gets there. Nobody is told what to do: their leader reads the ground — a house to hold, what to bar, where to stand, a line outside if he knows to — by what he knows, and they get ready in the time they have. The horde walks on across the town, and what hears them or sees them comes for them.'));
 const x=el('button','hz-x','CLOSE');x.onclick=close;head.append(hl,x);inner.append(head);
 inner.append(el('div','hz-g','BATTLES · ONE CLICK'));
 const grid=el('div','hz-grid');
 for(const m of BATTLES){const c=el('button','hz-card'),K=SIM.hordeDefenders[m.spec.who];
  c.append(el('b',null,m.t),el('p',null,m.l),el('i',null,(m.spec.n+' '+K.label+' · '+m.spec.horde+' OF THEM · '+(PREP[m.spec.prep]||m.spec.prep+' minutes')+' · '+m.spec.timeOfDay).toUpperCase()));
  c.onclick=()=>{fill(m.spec);go();};grid.append(c);}
 inner.append(grid);
 inner.append(el('div','hz-g','THE BATTLE · EVERY DETAIL'));
 const form=el('div','hz-form');
 const a=el('div','hz-col');
 a.innerHTML='<b>WHO HOLDS</b>'+
  '<label>Who<select id="hzWho">'+opts(SIM.hordeDefenders,'survivors')+'</select></label>'+
  '<label>How many<input type="number" id="hzN" min="1" max="30" value="8"></label>'+
  '<label>How good<select id="hzQ">'+opts(QUAL,'auto')+'</select></label>'+
  '<label>Kit<select id="hzKit">'+opts(SIM.hordeKits,'standard')+'</select></label>'+
  '<p class="hz-note" id="hzWhoNote"></p>';
 const h=el('div','hz-col');
 h.innerHTML='<b>THE HORDE</b>'+
  '<label>How many<input type="number" id="hzH" min="20" max="20000" value="80"></label>'+
  '<label>What kind<select id="hzMix">'+opts(SIM.hordeMixes,'slow')+'</select></label>'+
  '<label>From<select id="hzSide">'+opts(SIDE,'random')+'</select></label>'+
  '<label>The first of them in<select id="hzPrep">'+opts(PREP,'2')+'</select></label>'+
  '<label>In the town at once<select id="hzLive">'+opts(LIVE,String(SIM.hordeModel.live))+'</select></label>'+
  '<p class="hz-note">The fast ones come first; the body of it some minutes after. More than the town holds at once wait at its edge for room (a bound on the cost of the battle, not on the horde).</p>';
 const p=el('div','hz-col');p.style.gridColumn='1/-1';
 p.innerHTML='<label>The town<select id="hzMap">'+opts(SIM.hordeMaps,'medium')+'</select></label>'+
  '<label>What kind of place<select id="hzGround">'+opts(GROUND,'random')+'</select></label>'+
  '<label>Light<select id="hzLight">'+opts(LIGHT,'day')+'</select></label>'+
  '<label>The country round it<select id="hzCountry">'+opts(COUNTRY,'some')+'</select></label>'+
  '<label>Seed<input type="number" id="hzSeed" min="1" placeholder="a new town each time"></label>';
 form.append(a,h,p);inner.append(form);
 const row=el('div');row.style.cssText='margin-top:12px;display:flex;gap:8px;align-items:center';
 const goB=el('button','hz-go','STAND TO');goB.onclick=go;row.append(goB);inner.append(row);
 document.body.append(screen);
 q('hzWho') .addEventListener('change',()=>{REC.variant=null;const K=SIM.hordeDefenders[q('hzWho') .value];if(K){q('hzN') .value=K.n;q('hzH') .value=K.horde;}note();});
 note();
 tally=el('div');tally.id='hzTally';document.body.append(tally);
 chip=el('button');chip.id='hzChip';chip.title='Show the horde\'s tally';chip.onclick=()=>setView('full');document.body.append(chip);
}
/* what the kind chosen is, and the most of them there can be (set by hand or by a battle's click, which fires no change) */
function note(){const K=SIM.hordeDefenders[q('hzWho') .value];q('hzWhoNote') .textContent=K?K.note:'';if(K){q('hzN') .max=K.max;if(+q('hzN') .value>K.max)q('hzN') .value=K.max;}}
function fill(s     ){
 REC.variant=s.variant||null;
 q('hzWho') .value=s.who;q('hzN') .value=s.n;q('hzQ') .value=s.quality||'auto';q('hzKit') .value=s.kit||'standard';q('hzH') .value=s.horde;q('hzMix') .value=s.mix||'slow';
 q('hzSide') .value=s.side||'random';q('hzPrep') .value=String(s.prep||2);q('hzMap') .value=s.map||'medium';q('hzGround') .value=s.ground||'random';q('hzLight') .value=s.timeOfDay||'day';q('hzCountry') .value=s.country||'some';
 q('hzLive') .value=String(s.live||SIM.hordeModel.live);
 note();
}
function specOf(){
 return{variant:q('hzWho') .value==='army'&&REC.variant==='edge'?'edge':undefined,who:q('hzWho') .value,n:Math.max(1,+q('hzN') .value||8),quality:q('hzQ') .value,kit:q('hzKit') .value,horde:Math.max(20,Math.min(20000,+q('hzH') .value||200)),mix:q('hzMix') .value,
  side:q('hzSide') .value,prep:+q('hzPrep') .value||2,map:q('hzMap') .value,ground:q('hzGround') .value,timeOfDay:q('hzLight') .value,country:q('hzCountry') .value,live:+q('hzLive') .value||SIM.hordeModel.live};
}
function launch(seed     ,spec     ){
 const ov=SIM.hordeSettings(spec,seed);
 REC.seed=seed;REC.spec=spec;
 launchOperation(seed,true,ov);
 REC.settings=JSON.parse(JSON.stringify(SIM.settings));
 frame();
}
function go(){const spec=specOf(),seed=+q('hzSeed') .value||(typeof freshSeed==='function'?freshSeed():(Math.random()*1e8|0)+1);close();launch(seed,spec);}
/* the map over the house and the way they come */
function frame(){
 try{
  const X=sim.outbreak&&sim.outbreak.hd;if(!X)return;
  if(window.CinderPOV&&CinderPOV.active())CinderPOV.exit();
  const b=X.keep!=null?sim.buildings[X.keep]:null,c=b?{x:b.x,y:b.y}:X.muster;
  zoom=1;pan={x:0,y:0};
  const p0=project(c.x,c.y,0),p1=project(c.x+1,c.y+1,0),k1=Math.hypot(p1.x-p0.x,p1.y-p0.y)/Math.SQRT2;
  zoom=Math.max(.3,Math.min(6,(Math.min(W,window.innerHeight)*.8/90)/Math.max(1e-3,k1)));
  const p=project(c.x-X.dir.x*18,c.y-X.dir.y*18,0);pan={x:W/2-p.x-Math.min(180,W*.12),y:(window.innerHeight-95)/2-p.y+30};
 }catch(e){}
}
function open(){if(!screen)build();screen.style.display='block';}
function close(){if(screen)screen.style.display='none';}

/* ---- the tally ------------------------------------------------------------------------------------------------------- */
const mm=(s     )=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
let lastDraw=-1;
function bar(parts     ){const b=el('div','hz-bar');const tot=parts.reduce((s     ,p     )=>s+p[0],0)||1;for(const [n,c,t] of parts){if(!n)continue;const s=el('span');s.style.width=(100*n/tot)+'%';s.style.background=c;s.title=t+': '+n;b.append(s);}return b;}
function drawTally(){
 let st=null;try{st=sim&&sim.hordeStatus&&sim.hordeStatus();}catch(e){}
 if(!st){if(tally)tally.style.display='none';if(chip)chip.style.display='none';return;}
 if(sim.time===lastDraw&&!sim.result)return;lastDraw=sim.time;
 if(!tally._row)buildRow();
 /* Clear view 7.7: the frame round every mission's tally (clear-view.js) folds and closes this one as it does the others. */
 if(window.CinderClear&&CinderClear.docks(tally.id))view='full';
 const X=sim.outbreak.hd,K=SIM.hordeDefenders[X.who],f=st.horde||{};
 if(sim.result&&!X._uiEnd){X._uiEnd=true;if(view!=='full'){view='full';}}
 /* the one line the small views show */
 const line=mm(sim.time)+' · '+st.standing+'/'+st.men+' STANDING · '+(f.down||0)+' DOWN · '+(f.on||0)+' IN THE TOWN'+
  (st.phase==='PREP'&&st.eta!=null?' · THE FIRST IN '+mm(st.eta):'');
 if(view==='closed'){tally.style.display='none';chip.style.display='block';chip.textContent='THE HORDE · '+st.standing+'/'+st.men+' · '+(f.down||0)+' DOWN ▸';return;}
 chip.style.display='none';tally.style.display='block';
 tally.classList.toggle('hz-min',view==='min');
 tally._min.textContent=view==='min'?'+':'–';tally._min.title=view==='min'?'Show the whole tally':'Minimise to one line';
 const body     =tally._body;body.textContent='';
 tally._row.style.display=view==='min'?'none':'';
 if(view==='min'){body.append(el('div','hz-line','THE HORDE · '+line));return;}
 body.append(el('h3',null,'THE HORDE · '+(K?K.label.toUpperCase():'')+' · '+(f.total||0)+' FROM THE '+String(st.side).toUpperCase()));
 const top=el('div','hz-top');
 top.append(el('span',null,mm(sim.time)));
 if(st.phase==='PREP')top.append(el('span',null,st.eta!=null?'THE FIRST OF THEM IN ABOUT '+mm(st.eta):'GETTING READY'));
 else top.append(el('span',null,'STOOD TO AT '+mm(X.standAt||0)));
 if(st.head!=null&&f.coming)top.append(el('span',null,'THE NEAREST STILL COMING '+st.head+' M OUT'));
 if(st.fire==='hold')top.append(el('span',null,'FIRE HELD WHILE THEY GO BY'));
 body.append(top);
 if(sim.result&&X.tally){const T=X.tally,v=el('div','hz-verdict'+(sim.result==='VICTORY'?'':' bad'));v.textContent=(sim.result==='VICTORY'?'HELD — ':sim.result==='DRAW'?'STILL HOLDING — ':'OVERRUN — ')+T.why+'. '+T.line+'.';body.append(v);}
 body.append(el('div','hz-side','THE HORDE'));
 body.append(bar([[f.down,'#6f7d63','put down'],[f.passed,'#b9c2b4','gone by'],[f.on,'#a0442c','in the town'],[f.waiting,'#d08c5a','at the edge'],[f.coming,'#e6d3c2','still coming']]));
 body.append(el('div','why',(f.down||0)+' put down · '+(f.passed||0)+' gone by · '+(f.on||0)+' in the town · '+(f.waiting||0)+' waiting at the edge · '+(f.coming||0)+' still coming'));
 const R=st.reading;
 if(R){const r=el('div','hz-read');r.innerHTML='<b>The leader\'s reading</b> (what he knows: '+Math.round(R.k*100)+' of 100; he looked at '+R.looked+' buildings within '+R.R+' m): the '+R.chose+
  (R.why.length?' — '+R.why.join(', '):'')+(R.though.length?' (though '+R.though.join(', ')+')':'')+'.'+(R.missed.length?' He did not think to count '+R.missed.join(', ')+'.':'');body.append(el('div','hz-side','THE GROUND'));body.append(r);}
 body.append(el('div','hz-side','THE HOUSE · '+st.barred+' OF '+st.openings+' WAYS IN BARRED'+(st.breached?' · '+st.breached+' BROKEN':'')+' · '+st.posts+' HELD'));
 if(st.line)body.append(el('div','why','The line: '+st.line.men+' men'+(st.wire!=='0/0'?' · wire '+st.wire:'')+(st.mines!=='0/0'?' · mines '+st.mines:'')+(st.line.fallAt!=null?' · fell back at '+mm(st.line.fallAt)+(st.line.closed?', the door barred behind them':''):'')));
 const away=X.ids.map((id     )=>sim.units[id]).filter((u     )=>u&&u.lifted&&!u.dead).length;
 body.append(el('div','hz-side','THEY · '+st.standing+' OF '+st.men+' STANDING'+(st.dead?' · '+st.dead+' DEAD':'')+(away?' · '+away+' FELL BACK THROUGH THE TOWN':'')));
 const men=X.ids.map((id     )=>sim.units[id]).filter(Boolean);
 body.append(bar([[men.filter((u     )=>u.alive&&!u.incapacitated).length,'#5c7d52','standing'],[men.filter((u     )=>u.alive&&u.incapacitated).length,'#d08c5a','down'],[men.filter((u     )=>u.dead&&!(u.turned||u.risen)).length,'#444','dead'],[men.filter((u     )=>u.turned||u.risen).length,'#a0442c','turned'],[men.filter((u     )=>u.lifted&&!u.dead).length,'#7f97b8','fell back through the town']]));
 const ev=el('div','hz-ev');for(const e of st.events.slice(-6))ev.append(el('div',null,mm(e.t)+'  '+e.text));if(st.events.length)body.append(ev);
}
function buildRow(){
 const ctl=el('div','hz-ctl');
 const mn=el('button',null,'–');mn.onclick=()=>setView(view==='min'?'full':'min');
 const x=el('button',null,'×');x.title='Close (the chip at the side opens it again)';x.onclick=()=>setView('closed');
 ctl.append(mn,x);tally.append(ctl);tally._min=mn;
 tally._body=el('div');tally.append(tally._body);
 const row=el('div','hz-row');tally._row=row;
 const again=el('button',null,'AGAIN');again.title='The same town, men and horde, from the same seed';again.onclick=()=>{if(REC.spec)launch(REC.seed,REC.spec);};
 const nseed=el('button',null,'NEW TOWN');nseed.title='The same sides, another town';nseed.onclick=()=>{if(REC.spec)launch((Math.random()*1e8|0)+1,REC.spec);};
 const scr=el('button',null,'THE HORDE');scr.onclick=open;
 const look=el('button',null,'THE HOUSE');look.title='Back over the house and the way they come';look.onclick=frame;
 row.append(again,nseed,scr,look);tally.append(row);
}
function tick(){try{drawTally();}catch(e){}setTimeout(()=>requestAnimationFrame(tick),500);}

function boot(){
 if(!screen)build();close();tick();
 const ways=window.CinderPlayHub&&CinderPlayHub.ways;
 if(ways){const g=ways.find((x     )=>x.group==='A BATTLE');
  if(g&&!g.items.some((w     )=>w.key==='horde'))g.items.unshift({key:'horde',title:'The Horde',isNew:true,open,
   line:'A horde of the infected walking in from one side of a town, and minutes to get ready: their leader reads the ground and picks the house, the posts, the barricades, a line with wire and mines if he knows to. Survivors to special forces, untrained to elite, a hundred of them to thousands.'});}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.CinderHordeUI={open,close,battles:BATTLES,rec:REC,frame,launch};
})();
