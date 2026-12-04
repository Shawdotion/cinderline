/* GENERATED from src/coast-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Old Coast's screens (7.0; coast.js, builder R). Browser only; composition only: everything shown is read off the
   world's record, and every decision goes through coast.js. It keeps the world in this browser's storage (its own key,
   never THE YARD's), exports it to a file and loads one back, runs the week headless a pair at a time so the page keeps
   breathing, and puts the fights into the page through launchOperation as the Household does, so a fight watched and the
   same fight from the same seed unseen are the same fight; WATCH IT AGAIN replays from the seed and never writes the record
   twice, and there is no REMATCH: a fight fought is fought.

   THE HALL (the men: body, skills, harness and its fit, wounds, what he is owed and how far he believes it, what the lord
   knows of him, his duties), THE WEEK, THE PLAN (the two parishes drawn from the plan, the ride's route and times, the
   warning, the bell's reach as a ring, the pursuit's meeting point; the raid planned and fought), THE GATEHOUSE (prisoners:
   believed worth, his claim, the asking and the terms; the truth is never shown), THE MARKET, THE BOOK. The play hub's
   card, and a door from THE YARD ("Take this household to the Old Coast"). */
(function(){
'use strict';
if(typeof document==='undefined'||typeof launchOperation!=='function')return;
const SIM=window.CinderSim&&CinderSim.Simulation;
if(!SIM||!SIM.coastNew||!SIM.coastModel)return;
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const pct=(x     )=>Math.round(100*(x||0)),CM=SIM.coastModel,COMPS=SIM.householdComps,LAB=SIM.householdCompLabel;
const css=`
#ocScreen{position:fixed;inset:0;z-index:9001;display:none;overflow:auto;background:rgba(238,235,226,.985);color:#2b2a26;font:12px/1.4 var(--ui-font,system-ui)}
#ocScreen .oc-in{max-width:1180px;margin:0 auto;padding:16px 16px 48px}
#ocScreen h2{margin:0;font:700 18px/1.2 var(--ui-font,system-ui);letter-spacing:.06em}
#ocScreen .oc-sub{margin:4px 0 0;color:#5a564c;max-width:860px}
#ocScreen .oc-head{display:flex;gap:12px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap}
#ocScreen .oc-stats{display:flex;gap:14px;flex-wrap:wrap;margin:8px 0 0;font:600 11px/1.3 var(--ui-mono,monospace);color:#5a564c}
#ocScreen .oc-tabs{display:flex;gap:4px;margin:14px 0 10px;border-bottom:1px solid #d3cdbd;flex-wrap:wrap}
#ocScreen .oc-tabs button{padding:7px 12px;border:0;border-bottom:2px solid transparent;background:none;cursor:pointer;font:700 11px/1 var(--ui-font,system-ui);letter-spacing:.1em;color:#5a564c}
#ocScreen .oc-tabs button.on{border-bottom-color:#7b2d26;color:#2b2a26}
#ocScreen .oc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:10px}
#ocScreen .oc-card{display:flex;flex-direction:column;gap:5px;padding:10px 11px;border:1px solid #dcd5c4;border-radius:6px;background:#fffdf8}
#ocScreen .oc-card.kn{border-color:#b08a3c;box-shadow:0 0 0 1px #e8d39d inset}
#ocScreen .oc-name{font:700 13px/1.2 var(--ui-font,system-ui)}#ocScreen .oc-line{color:#5a564c;font-size:11px}#ocScreen .oc-line b{color:#2b2a26}
#ocScreen .oc-warn{color:#8a3b1c}#ocScreen .oc-ok{color:#3d6b2f}
#ocScreen .oc-sk{display:grid;grid-template-columns:118px 1fr 28px;gap:2px 6px;align-items:center;font-size:11px}
#ocScreen .oc-bar{position:relative;height:7px;background:#ebe6da;border-radius:4px;overflow:hidden}#ocScreen .oc-bar i{position:absolute;left:0;top:0;bottom:0;background:#6d6a4e;border-radius:4px}
#ocScreen .oc-bar.ren i{background:#b08a3c}#ocScreen .oc-n{text-align:right;font:600 10px/1 var(--ui-mono,monospace)}
#ocScreen button.oc-go{padding:8px 16px;border:0;border-radius:4px;background:#7b2d26;color:#fff;font:700 11px/1 var(--ui-font,system-ui);letter-spacing:.1em;cursor:pointer}
#ocScreen button.oc-go:disabled{opacity:.5;cursor:default}
#ocScreen button.oc-x{padding:5px 10px;border:1px solid #cfc7b4;border-radius:4px;background:#f6f3ea;cursor:pointer;font:600 10px/1 var(--ui-font,system-ui);letter-spacing:.06em;color:#2b2a26}
#ocScreen .oc-g{margin:14px 0 6px;font:600 10px/1 var(--ui-mono,monospace);letter-spacing:.14em;color:#7a7466}
#ocScreen table{border-collapse:collapse;width:100%}#ocScreen td,#ocScreen th{padding:3px 5px;border-top:1px solid #e9e3d6;text-align:left;vertical-align:top;font-size:11px}
#ocScreen th{font:600 9px/1.2 var(--ui-mono,monospace);letter-spacing:.08em;color:#7a7466}
#ocScreen .oc-form{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px;padding:10px;border:1px solid #dcd5c4;border-radius:6px;background:#fffdf8}
#ocScreen .oc-form label{display:flex;justify-content:space-between;gap:8px;align-items:center}
#ocScreen select,#ocScreen input{font:inherit;font-size:11px;padding:2px 3px;max-width:170px}
#ocScreen .oc-rep{margin-top:10px;padding:10px;border:1px solid #dcd5c4;border-radius:6px;background:#fffdf8}
#ocScreen canvas{width:100%;max-width:900px;height:auto;border:1px solid #d3cdbd;border-radius:6px;background:#e9e5d3;display:block}
#ocAfter{position:fixed;right:12px;top:70px;z-index:8600;display:none;width:min(340px,90vw);max-height:70vh;overflow:auto;padding:10px 12px;border:1px solid #7b2d26;border-radius:6px;background:rgba(251,248,238,.96);font:11px/1.4 var(--ui-font,system-ui);color:#2b2a26}
#ocAfter button{margin:6px 6px 0 0;padding:5px 10px;border:1px solid #cfc7b4;border-radius:4px;background:#f6f3ea;cursor:pointer;font:700 10px/1 var(--ui-font,system-ui)}
@media (max-width:600px){#ocScreen .oc-grid{grid-template-columns:1fr}#ocScreen .oc-sk{grid-template-columns:96px 1fr 26px}}`;

let W     =null,screen     =null,body     =null,tab='hall',busy=false,status='',lastWeek     =null,plan     ={target:'bosc',by:'ford',hour:6,horse:false,men:null,beasts:12},ride     =null,pursuit     =null,last     =null,pending     =null,after     =null;
const KEY=CM.storeKey||'cinderline.coast.v1';
function load(){try{W=SIM.coastLoad('1');}catch(e){W=null;}}
function save(){try{if(W)SIM.coastSave(W);}catch(e){}}
const H     =()=>W?SIM.coastHouse(W):null,date=(J     )=>SIM.coastDate(J).text;
/* (7.0.1) a name for whoever a record names: one of the household (by his id, alive or fallen) or a person of the land (by
   his row); THE BOOK showed 'by p2ss1' and asked the register for a household man, and threw */
/* (7.0.1) another world in place (founded, from THE YARD, from a file): the ride, the pursuit and the last fight on the
   screen were the old world's (TURN AND HOLD fought the old pursuit's meeting on the new land) */
function fresh(){lastWeek=null;last=null;ride=null;pursuit=null;plan.men=null;plan.key=null;}
function whoIs(id     ){
 if(id==null)return'';
 for(const h of W&&W.households||[]){const m=h.men.find((x     )=>x.id===id)||h.fallen.find((x     )=>x.id===id);if(m)return m.name;}
 const p     =SIM.coastPerson(W,id);return p?p.name:String(id);
}
const tick=()=>new Promise(r=>setTimeout(r,0));
function bar(v     ,cls      ){const b=el('div','oc-bar'+(cls?' '+cls:'')),i=el('i');i.style.width=pct(Math.min(1,v))+'%';b.append(i);return b;}
const hname=(k     )=>{const p=SIM.harnessPresets&&SIM.harnessPresets[k];return !k||k==='none'?'no armour':p?p.label.replace(/ \(.*$/,'').toLowerCase():k;};
const wname=(k     )=>{const o=SIM.meleeObjects&&SIM.meleeObjects[k];return !k||k==='fist'?'bare hands':o&&o.name?o.name.replace(/ \(.*$/,''):k;};

function build(){
 const st=el('style');st.textContent=css;document.head.append(st);
 screen=el('div');screen.id='ocScreen';const inner=el('div','oc-in');screen.append(inner);body=el('div');inner.append(body);document.body.append(screen);
 after=el('div');after.id='ocAfter';document.body.append(after);
}
function render(){
 if(!screen)build();
 body.textContent='';
 const head=el('div','oc-head'),hl=el('div');
 hl.append(el('h2',null,'THE OLD COAST'),el('p','oc-sub','Lower Normandy, 1424-1450. A household holding a small post for the English king, its men trained week by week, armed piece by piece, taken out to raid, to hold the crossing, to the lists at Bayeux. What they take they carry home; what they lose stays lost; what they do stays on the land. Knighthood comes only for deeds the lord knows of, at an occasion where knights are made, with a harness made to the man\'s measure. In every world Normandy falls in 1450.'));
 const btns=el('div');btns.style.cssText='display:flex;gap:6px;flex-wrap:wrap';
 const ex=el('button','oc-x','EXPORT');ex.disabled=!W;ex.onclick=exportFile;const im=el('button','oc-x','IMPORT');im.onclick=importFile;const x=el('button','oc-x','CLOSE');x.onclick=close;
 btns.append(ex,im,x);head.append(hl,btns);body.append(head);
 if(!W){body.append(founding());return;}
 const h=H(),owed=h.men.reduce((a     ,m     )=>a+(m.coast?m.coast.owed:0),0),cap=h.men.find((m     )=>m.id===h.coast.captain);
 const stats=el('div','oc-stats');
 for(const s of [date(W.date)+' (Julian)','PURSE '+Math.round(h.purse)+' s.','MEN '+h.men.length+'/'+CM.n.cap,'CAPTAIN '+(cap?(cap.knighted?'Sir ':'')+cap.name:'none'),'OWED '+Math.round(owed)+' s.','PRISONERS '+W.prisoners.filter((p     )=>p.state==='held'||p.state==='agreed').length,'FOR '+h.lord.toUpperCase()])stats.append(el('span',null,s));
 body.append(stats);
 if(h.coast.ended){body.append(el('p','oc-line oc-warn','The household\'s story has ended: '+h.coast.ended.kind+' ('+h.coast.ended.why+'), '+date(h.coast.ended.d)+'. THE BOOK keeps it.'));
  /* (7.0.1) an ended story is a run over, and the next begins: there was no way back to the founding from here but a file */
  const nw=el('button','oc-go','A NEW WORLD');nw.title='Found another household on another seed (EXPORT first keeps this one\'s book)';
  nw.onclick=()=>{if(!confirm('Begin a new world? This one is replaced when the next is founded; EXPORT keeps its book.'))return;W=null;lastWeek=null;last=null;ride=null;pursuit=null;plan.men=null;status='';render();};body.append(nw);}
 if(status){const s=el('div','oc-line');s.style.marginTop='6px';s.textContent=status;body.append(s);}
 const tabs=el('div','oc-tabs');
 for(const [k,t] of [['hall','THE HALL'],['week','THE WEEK'],['plan','THE PLAN'],['gate','THE GATEHOUSE'],['market','THE MARKET'],['book','THE BOOK']]){const b=el('button',tab===k?'on':null,t);b.onclick=()=>{tab=k;render();};tabs.append(b);}
 body.append(tabs);
 ({hall:hallTab,week:weekTab,plan:planTab,gate:gateTab,market:marketTab,book:bookTab}       )[tab]();
}
function founding(){
 const f=el('div','oc-form');f.style.marginTop='14px';
 f.innerHTML='<label>Captain<input id="ocCap" value="Thomas Ashby"></label><label>For<input id="ocLord" value="Sir Ralph Venables"></label><label>Begin<select id="ocYear"></select></label><label>Seed<input id="ocSeed" type="number" placeholder="a new one"></label>';
 const sel=f.querySelector('#ocYear');for(const y in CM.starts){const o=el('option',null,y+': '+CM.starts[y]);o.value=y;if(y==='1424')o.selected=true;sel.append(o);}
 const go=el('button','oc-go','FOUND THE HOUSEHOLD');go.onclick=()=>{const seed=+(document.getElementById('ocSeed')       ) .value||((Math.random()*1e9)|0)+1;
  W=SIM.coastNew({seed,year:+sel.value,captainName:(document.getElementById('ocCap')       ) .value||'Thomas Ashby',lord:(document.getElementById('ocLord')       ) .value||'Sir Ralph Venables'});save();fresh();tab='market';render();};
 const w=el('div');w.append(f,el('p','oc-sub','You are a squire come over from England, given a post on the north bank of the river with an advance on a quarter\'s wages. Hire from the soldiers come over and from the parish, train them, and take them out. The pay comes from Rouen at the quarter days, late.'),go);
 let yard=null;try{const s=localStorage.getItem('cinderline.household.v1');yard=s?JSON.parse(s):null;}catch(e){}
 if(yard&&yard.men&&yard.men.length){const d=door(yard);d.style.marginLeft='8px';w.append(d);}
 return w;
}
/* the door from THE YARD: its household founds the run, its own save untouched */
function door(yardH     ){
 const b=el('button','oc-go','TAKE THIS HOUSEHOLD TO THE OLD COAST');b.title='Its men, their records, wounds and harness records go to a post in Normandy; THE YARD keeps its own';
 b.disabled=!(CM.on&&yardH&&yardH.men&&yardH.men.length);
 b.onclick=()=>{if(fighting())return;if(W&&!confirm('Replace the Old Coast world here (from '+date(W.date)+')?'))return;
  /* (7.0.1) a YARD save of another version is refused by its own loader: say so (the click did nothing and threw) */
  let Hc=null;try{Hc=SIM.coastFromYard(JSON.stringify(yardH));}catch(e     ){status='THE YARD\'s household cannot come over: '+e.message;open();return;}
  W=SIM.coastNew({seed:(yardH.seed^0x4f43)>>>0||1,year:1424,household:Hc});save();fresh();
  if(window.CinderHouseholdUI)CinderHouseholdUI.close();tab='hall';open();};
 return b;
}

/* ---- THE HALL ----------------------------------------------------------------------------------------------------------- */
function card(m     ,h     ,opts      ){
 opts=opts||{};const c=el('div','oc-card'+(m.knighted?' kn':'')),cc=m.coast||{};
 const nm=el('div','oc-name',(m.knighted?'Sir ':'')+m.name+(m.id===h.coast.captain?' · CAPTAIN':''));c.append(nm);
 c.append(el('div','oc-line',m.tradeLabel+' · '+m.age+' · '+m.body.stature.toFixed(2)+' m, '+m.body.mass+' kg · nerve '+pct(m.nerve)+(SIM.householdHurt(m)?' · HURT':'')));
 const sk=el('div','oc-sk');for(const k of COMPS){const v=m.cqc[k]||0;sk.append(el('span',null,LAB[k]),bar(v),el('span','oc-n',pct(v)));}c.append(sk);
 c.append(el('div','oc-line','Kit: '+wname(m.kit.weapon)+(m.kit.shield?' and '+wname(m.kit.shield).toLowerCase():'')+' · '+hname(m.kit.harness)+(m.kit.sidearm?' · '+wname(m.kit.sidearm).toLowerCase():'')));
 const R=m.harness;if(R&&SIM.harnessPiecesModel&&SIM.harnessPiecesModel.on){const D=SIM.householdHarnessDamage(m),fit=SIM.harnessFitOf?SIM.harnessFitOf({H:m.body.stature,M:m.body.mass},R.measure,R.preset):1;
  c.append(el('div','oc-line'+(D&&(D.lost||D.straps||D.holes)?' oc-warn':''),'Harness: '+(R.measure==='own'?'made to his measure':R.measure==='nobody'?'off the peg':'made for another man')+(fit<.995?', fits him '+pct(fit)+'%':'')+(D&&D.cost?' · mending '+D.cost+' s., '+D.days+' days':'')));}
 if(opts.market)return c;
 const b=cc.belief!=null?cc.belief:1;
 c.append(el('div','oc-line'+(cc.owed>0?' oc-warn':''),'Wage '+m.wage+' s. a week'+(cc.owed>0?' · owed '+Math.round(cc.owed)+' s. ('+cc.unpaidW+' weeks unpaid)':'')+' · believes he will be paid: '+pct(b)+'%'+(cc.purse?' · his own purse '+Math.round(cc.purse)+' s.':'')));
 if(h.coast.duty&&h.coast.duty[m.id]!=null)c.append(el('div','oc-line','This week: duties '+h.coast.duty[m.id]+' h of '+CM.n.week.waking+', '+(({train:'trains',drills:'the pell and drills only',rest:'no training'}       )[h.coast.act[m.id]]||'')));
 const ren=el('div','oc-sk');ren.append(el('span',null,'Known to '+h.lord.split(' ').slice(-1)[0]),bar((cc.known||0)/100,'ren'),el('span','oc-n',Math.round(cc.known||0)));c.append(ren);
 const wy=SIM.householdWorthy(m);c.append(el('div','oc-line',m.knighted?'Knighted '+(m.knighted.by?'by '+m.knighted.by:'')+': '+m.knighted.deed:wy.ok?'Worthy of knighthood.':'For knighthood: '+wy.why.join('; ')+'.'));
 const dd=(cc.deeds||[]).slice(0,3);if(dd.length)c.append(el('div','oc-line',dd.map((d     )=>d.text+' ('+(d.known>=1?'known':d.known?'known from his own household':'not yet known')+')').join(' ')));
 const W0=(m.wounds||[]).filter((w     )=>w.left>0);if(W0.length||m.lasting.length)c.append(el('div','oc-line oc-warn',W0.map((w     )=>w.region+' ('+w.left+' wk, '+w.where+')').concat(m.lasting.map((l     )=>l.what)).join(' · ')));
 const row=el('div');row.style.cssText='display:flex;gap:4px;flex-wrap:wrap;padding-top:5px;border-top:1px solid #efe9dc';
 const pf=el('button','oc-x',h.coast.payOrder.includes(m.id)?'PAID FIRST':'PAY HIM FIRST');pf.onclick=()=>{const L=h.coast.payOrder;if(L.includes(m.id))L.splice(L.indexOf(m.id),1);else L.unshift(m.id);save();render();};row.append(pf);
 const arm=el('select');arm.append(Object.assign(el('option',null,'Arm him…'),{value:''}));
 for(const [k,A] of Object.entries     (SIM.householdArmoury)){if(A.slot!=='piece'&&m.kit[A.slot]===k)continue;const o=el('option',null,(A.label||(A.slot==='harness'?hname(k):wname(k)))+' · '+A.price+' s.');o.value=k;o.disabled=h.purse<A.price;arm.append(o);}
 arm.onchange=()=>{if(!arm.value)return;const r=SIM.householdBuy(h,m.id,arm.value);status=r.error||'';save();render();};row.append(arm);
 const D=SIM.householdHarnessDamage&&SIM.householdHarnessDamage(m);if(D&&(D.cost||D.lost)&&!D.mending){const mb=el('button','oc-x','MEND · '+D.cost+' s.');mb.onclick=()=>{const r=SIM.householdMend(h,m.id);status=r.error||'';save();render();};row.append(mb);}
 if(m.id!==h.coast.captain){const cp=el('button','oc-x','MAKE CAPTAIN');cp.title='Only one of rank: a squire, a man-at-arms, a routier, a knight or a master';cp.disabled=!(m.knighted||/squire|manatarms|routier|knight|master/.test(m.trade));cp.onclick=()=>{h.coast.captain=m.id;h.coast.line.push({id:m.id,from:W.date});save();render();};row.append(cp);}
 /* (7.0.1) the captain is not dismissed (the post was left with a captain nobody had, and the book called him dead); a man
    of the parish dismissed is free to be hired again (his row kept him 'hired' for good) */
 const dis=el('button','oc-x','DISMISS');dis.disabled=m.id===h.coast.captain;if(dis.disabled)dis.title='Make another man captain first';
 dis.onclick=()=>{if(m.id===h.coast.captain)return;if(confirm('Dismiss '+m.name+'?')){SIM.householdDismiss(h,m.id);if(m.landPid!=null&&W.reg[m.landPid])W.reg[m.landPid].hired=null;save();render();}};row.append(dis);
 c.append(row);
 return c;
}
function hallTab(){
 const h=H();
 body.append(el('p','oc-sub','The standing orders: '+Object.entries     (h.coast.orders).map(([k,v])=>k+' '+v).join(' · ')+'. The boy, '+h.coast.boy.name+', '+h.coast.boy.age+', has armed the captain '+h.coast.boy.armed+' times.'));
 if(!h.men.length){body.append(el('p','oc-sub','Nobody at the post. Hire from THE MARKET.'));return;}
 const g=el('div','oc-grid');for(const m of h.men)g.append(card(m,h));body.append(g);
}
/* ---- THE WEEK ----------------------------------------------------------------------------------------------------------- */
async function runWeeks(n     ){
 if(busy||!W)return;
 if(fighting()){status='The fight is not over: CLOSE to go back to it.';render();return;}   // (7.0.1) not a week while it is fought
 if(pursuit&&pursuit.pursue&&pursuit.meet&&W.driving){status='They are riding after you: drop the beasts, or turn and hold (THE PLAN).';render();return;}
 busy=true;
 try{for(let w=0;w<n;w++){const h=H();if(h.coast.ended)break;status='The week of '+date(W.date)+'…';render();await tick();lastWeek=SIM.coastWeek(W,{});save();}}
 catch(e     ){status='The week failed: '+e.message;}
 finally{busy=false;if(!/failed/.test(status))status='';}
 render();
}
function weekTab(){
 const row=el('div');row.style.cssText='display:flex;gap:8px;align-items:center;flex-wrap:wrap';
 const one=el('button','oc-go','ONE WEEK');one.disabled=busy||!!H().coast.ended;one.onclick=()=>runWeeks(1);
 const four=el('button','oc-go','FOUR WEEKS');four.disabled=busy||!!H().coast.ended;four.onclick=()=>runWeeks(4);
 row.append(one,four,el('span','oc-line','The watch, labour on the post and the hurt take their hours first; training fills what is left. Wages are paid from the purse; the post\'s pay comes from Rouen at the quarter days, late. Across the river the French manor\'s men train on the same curve.'));
 body.append(row);
 if(!lastWeek){body.append(el('p','oc-sub','No week yet.'));return;}
 const r=el('div','oc-rep');r.append(el('b',null,'The week from '+lastWeek.text+(lastWeek.feasts&&lastWeek.feasts.length?' · '+lastWeek.feasts.join(', '):'')));
 if(lastWeek.duties)r.append(el('div','oc-line','The watch '+lastWeek.duties.watch+' h, nursing '+lastWeek.duties.nurse+' h: '+lastWeek.duties.each+' h a man.'));
 for(const l of lastWeek.log||[])r.append(el('div','oc-line',l));
 for(const l of lastWeek.terms||[])r.append(el('div','oc-line',l));
 for(const l of lastWeek.endings||[])r.append(el('div','oc-line oc-warn',l));
 body.append(r);
}
/* ---- THE PLAN: the two parishes, the ride, the fight ------------------------------------------------------------------- */
function drawPlan(cv     ){
 const pl     =SIM.coastPlanOf(W),g=cv.getContext('2d'),k=cv.width/pl.w;g.clearRect(0,0,cv.width,cv.height);
 const P=(p     )=>[p[0]*k,p[1]*k];
 g.fillStyle='#e7e2cc';g.fillRect(0,0,cv.width,cv.height);
 for(const R of pl.rivers||[]){g.strokeStyle='#6f93ad';g.lineWidth=Math.max(2,(R.width||10)*k);g.beginPath();R.pts.forEach((p     ,i     )=>{const [x,y]=P(p);i?g.lineTo(x,y):g.moveTo(x,y);});g.stroke();}
 for(const R of pl.roads||[]){g.strokeStyle='#9c8b6c';g.lineWidth=R.rank>=2?2:1.4;g.setLineDash([]);g.beginPath();R.pts.forEach((p     ,i     )=>{const [x,y]=P(p);i?g.lineTo(x,y):g.moveTo(x,y);});g.stroke();
  for(const h of R.hollow||[]){const a=R.pts[h.a],b=R.pts[h.b];if(!a||!b)continue;g.strokeStyle='#6b4a2a';g.lineWidth=3;g.setLineDash([4,3]);g.beginPath();g.moveTo(...P(a));g.lineTo(...P(b));g.stroke();g.setLineDash([]);}}
 for(const b of pl.buildings||[]){const p=b.fp&&Array.isArray(b.fp[0])?b.fp[0]:b.fp;if(!p)continue;const [x,y]=P(p);g.fillStyle=b.kind==='church'?'#5b5248':b.kind==='manor'?'#7b2d26':'#a2927a';const s=b.kind==='cour'?3:6;g.fillRect(x-s/2,y-s/2,s,s);}
 for(const c of SIM.coastCrossings(W)){const [x,y]=P(c.at);g.strokeStyle='#22313d';g.lineWidth=1.5;if(c.kind==='ford'){g.beginPath();g.arc(x,y,5,0,7);g.stroke();}else g.strokeRect(x-5,y-3,10,6);g.fillStyle='#22313d';g.font='10px system-ui';g.fillText(c.kind==='ford'?'ford '+SIM.coastDepth(W,'ford').toFixed(2)+' m':'bridge',x+7,y-6);}
 for(const p of pl.parishes||[]){const [x,y]=P(p.centre||[0,0]);g.fillStyle='#2b2a26';g.font='bold 12px system-ui';g.fillText(p.name+(p.allegiance==='french'?' (French)':''),x+8,y+16);}
 const post     =SIM.coastPostAt(W);{const [x,y]=P(post);g.fillStyle='#b08a3c';g.beginPath();g.arc(x,y,6,0,7);g.fill();g.fillStyle='#2b2a26';g.fillText('the post',x+8,y-6);}
 if(ride){g.strokeStyle='#b0281d';g.lineWidth=2.2;for(const L of ride.legs){g.beginPath();L.pts.forEach((p     ,i     )=>{const [x,y]=P(p);i?g.lineTo(x,y):g.moveTo(x,y);});g.stroke();}
  /* the watch's sight as a ring round the target's church, and the bell's minute */
  const t     =(pl.parishes||[]).find((p     )=>p.id===ride.target),[cx,cy]=P(t.centre);g.strokeStyle='rgba(176,40,29,.55)';g.setLineDash([5,4]);g.beginPath();g.arc(cx,cy,ride.warning.sight*k,0,7);g.stroke();
  g.strokeStyle='rgba(60,60,60,.35)';g.beginPath();g.arc(cx,cy,CM.n.pursue.bell*k,0,7);g.stroke();g.setLineDash([]);
  g.fillStyle='#b0281d';g.fillText('seen at '+ride.warning.sight+' m: the bell at '+SIM.coastClock(ride.at.bell),cx+8,cy-ride.warning.sight*k-4);}
 if(pursuit&&pursuit.meet){const [x,y]=P(pursuit.meet.at);g.fillStyle='#1d4f8a';g.beginPath();g.arc(x,y,7,0,7);g.fill();g.fillText('they meet '+SIM.coastClock(pursuit.meet.t)+' at '+pursuit.meet.where,x+9,y+4);}
}
function planTab(){
 /* (7.0.1) who can be sent: the men at the post, not held across the river. The choice is made again when they change
    (hired, killed, taken, a new world): it was made once, so a plan opened before the first hire stayed empty, and a dead
    man or another world's stayed ticked */
 const h=H(),here=h.men.filter((m     )=>m.state!=='dead'&&!(m.coast&&m.coast.held)),key=here.map((m     )=>m.id).join(',');
 if(!plan.men||plan.key!==key){plan.men=here.filter((m     )=>!SIM.householdHurt(m)).map((m     )=>m.id);plan.key=key;}
 const rode     =h.coast.rodeOn===W.date;   // (7.0.1) one ride a week: the raid fought, its day is spent
 const cv=el('canvas');cv.width=900;cv.height=Math.round(900*SIM.coastPlanOf(W).h/SIM.coastPlanOf(W).w);body.append(cv);
 const f=el('div','oc-form');f.style.marginTop='8px';
 const sel=(label     ,opts     ,v     ,cb     )=>{const l=el('label');l.append(el('span',null,label));const s=el('select');for(const [k,t] of opts){const o=el('option',null,t);o.value=k;if(String(k)===String(v))o.selected=true;s.append(o);}s.onchange=()=>{cb(s.value);ride=null;pursuit=null;render();};l.append(s);return l;};
 const pl     =SIM.coastPlanOf(W);
 f.append(sel('Raid',pl.parishes.filter((p     )=>p.allegiance!=='english').map((p     )=>[p.id,p.name]),plan.target,(v     )=>plan.target=v),sel('By',[['ford','the ford'],['bridge','the bridge']],plan.by,(v     )=>plan.by=v),
  sel('Set out',[[2,'02:00 (night)'],[5,'05:00 (before dawn)'],[6,'06:00 (dawn)'],[10,'10:00 (day)'],[18,'18:00 (dusk)']],plan.hour,(v     )=>plan.hour=+v),sel('Mounted',[[0,'on foot'],[1,'riding (time on the plan)']],plan.horse?1:0,(v     )=>plan.horse=v==='1'),
  sel('Drive off',[[0,'no beasts'],[6,'six beasts'],[12,'twelve beasts']],plan.beasts,(v     )=>plan.beasts=+v));
 body.append(f);
 const who=el('div');who.style.cssText='display:flex;gap:10px;flex-wrap:wrap;margin-top:6px';
 for(const m of here){const l=el('label');l.style.cssText='display:flex;gap:3px;align-items:center';const c=el('input');c.type='checkbox';c.checked=plan.men .includes(m.id);c.onchange=()=>{plan.men=c.checked?plan.men .concat(m.id):plan.men .filter((x     )=>x!==m.id);ride=null;};l.append(c,el('span',null,m.name+(SIM.householdHurt(m)?' (hurt)':'')));who.append(l);}
 body.append(who);
 const row=el('div');row.style.cssText='display:flex;gap:8px;margin-top:10px;flex-wrap:wrap';
 const rk=el('button','oc-go','RECKON THE RIDE');rk.disabled=busy||fighting()||rode||!plan.men .length||!!h.coast.ended;rk.onclick=()=>{ride=SIM.coastRide(W,{target:plan.target,by:plan.by,hour:plan.hour,men:plan.men .slice(),horse:plan.horse});pursuit=null;last=null;render();};row.append(rk);
 if(rode)row.append(el('span','oc-line','The household has ridden out this week: a fight fought is fought. THE WEEK first.'));
 if(ride&&!rode){const go=el('button','oc-go','RAID · WATCH');go.disabled=busy;go.onclick=()=>raid(true);const un=el('button','oc-go','RAID UNSEEN');un.disabled=busy;un.onclick=()=>raid(false);row.append(go,un);
  const aw=el('button','oc-x','WATCH THE CAPTAIN ARMED');aw.title='The boy arms him by the fire, piece by piece (arming.js\'s acts)';aw.onclick=watchArming;row.append(aw);}
 body.append(row);
 if(ride){const r=el('div','oc-rep');
  r.append(el('b',null,'The ride: '+ride.legs.map((L     )=>L.from+' to '+L.to+', '+L.m+' m in '+Math.round(L.s/60)+' min').join('; ')+'.'));
  for(const n of ride.notes)r.append(el('div','oc-line oc-warn',n));
  r.append(el('div','oc-line','Set out '+SIM.coastClock(ride.at.depart)+', over '+ride.cross+(ride.by==='ford'?' ('+ride.depth.toFixed(2)+' m deep)':'')+' at '+SIM.coastClock(ride.at.cross)+', at '+ride.targetName+' '+SIM.coastClock(ride.at.arrive)+'. '+ride.warning.by[0].toUpperCase()+ride.warning.by.slice(1)+' sees them at '+ride.warning.sight+' m ('+ride.warning.light+', '+ride.warning.weather+'): '+Math.round(ride.warning.s/60)+' min of warning, the bell at '+SIM.coastClock(ride.at.bell)+'.'));
  /* (7.0.1) reckoned once a ride: each man's plan is a world of its own, and every redraw of THE PLAN made them all again */
  const C     =W.counterpart,AB     =ride._arm||(ride._arm={A:SIM.coastArming(W,h,ride.men.slice(0,12),ride.warning.s,{practise:false}),B:C&&C.H?SIM.coastArming(W,C.H,C.H.men.map((m     )=>m.id),ride.warning.s,{boy:false,practise:false}):null}),A=AB.A;
  if(C&&C.H){const B=AB.B;
   if(B)r.append(el('div','oc-line','In that time the manor\'s men get on: '+C.H.men.map((m     )=>{const x=B.men[m.id];return m.name.split(' ')[0]+' '+(x?x.done+'/'+x.n:'?');}).join(', ')+' of their pieces.'));}
  if(A)r.append(el('div','oc-line','Your own, armed in the hall before you set out: '+h.men.filter((m     )=>A.men[m.id]).map((m     )=>m.name.split(' ')[0]+' '+Math.round(A.men[m.id].T)+' s'+(A.men[m.id].helper?' (by '+A.men[m.id].helper.split(' ')[0]+')':' (alone)')).join(', ')+'.'));
  body.append(r);}
 if(pursuit)body.append(pursuitPanel());
 if(last)body.append(resultPanel(last));
 drawPlan(cv);
}
function fightOf(){
 const C     =W.counterpart,pl     =SIM.coastPlanOf(W);
 const tgt     =ride.target;   // (the parish the ride reckoned: the plan's ids are numbers, a select's value a string)
 const pids     =SIM.coastPidsOf(W).filter((pid     )=>{const p     =SIM.coastPerson(W,pid);return p&&p.parish===tgt&&p.sex!=='F'&&!p.dead&&!p.held&&p.status!=='priest'&&p.age>=16&&p.age<=55&&(p.house===((pl.parishes.find((x     )=>x.id===tgt)||{}).manor)||p.status==='laboureur'&&(p.nerve||0)>=.4);}).slice(0,16);
 return{kind:'raid',parish:tgt,by:ride.by,from:ride.crossAt,men:ride.men.slice(),foes:{pids,plan:'hold'},where:{target:tgt},at:ride.at.arrive,warning:ride.warning.s,orders:H().coast.orders,beasts:plan.beasts,counterpart:C?C.manor:null};
}
function raid(see     ){
 if(busy||!ride||fighting()||H().coast.rodeOn===W.date)return;
 const fight=fightOf(),st     =SIM.coastFightSettingsOf(W,fight);if(!st){status=fight.foes.pids.length?'Nobody to send.':'Nobody of '+ride.targetName+' to raid.';render();return;}
 const seed=((Math.random()*1e9)|0)+1;
 if(see){pending={fight,seed,settings:JSON.parse(JSON.stringify(st))};W.pending={fight,seed};save();close();watch(seed,st);return;}
 busy=true;status='The raid is fought out…';render();
 setTimeout(()=>{try{const O     =SIM.coastFightRun(W,fight,seed);finish(fight,O,seed,st);}catch(e     ){status='The fight failed: '+e.message;}busy=false;render();},0);
}
function finish(fight     ,O     ,seed     ,st     ){
 W.pending=null;
 if(!O){save();return;}
 if(fight.kind==='raid'&&O.result==='VICTORY')O.beasts=fight.beasts||0;
 const rep     =SIM.coastApply(W,O);
 if(fight.kind==='raid'){pursuit=SIM.coastPursuit(W,ride,{beasts:O.beasts,leaveAt:ride.at.arrive+(O.at||120)+300,men:Object.keys(O.men).filter(id=>O.men[id].state!=='dead')});
  if(!pursuit||!pursuit.pursue||!pursuit.meet)SIM.coastHome(W);}
 else if(fight.kind==='crossing'){if(O.result==='VICTORY')SIM.coastHome(W);else SIM.coastDrop(W);}
 last={fight,O,rep,seed,settings:st};save();status='';
}
function pursuitPanel(){
 const r=el('div','oc-rep'),p     =pursuit;
 r.append(el('b',null,p.pursue?'The pursuit: word reaches the manor at '+SIM.coastClock(p.word)+'; they ride at '+SIM.coastClock(p.go)+'.':'No pursuit: '+p.why+'.'));
 if(p.pursue){r.append(el('div','oc-line',p.why+'.'));
  if(p.meet)r.append(el('div','oc-line oc-warn','At the cattle\'s pace they catch you at '+p.meet.where+', '+SIM.coastClock(p.meet.t)+'.'));
  if(p.drop!==undefined)r.append(el('div','oc-line',p.drop?'Without the beasts they still meet you at '+p.drop.where+', '+SIM.coastClock(p.drop.t)+'.':'Without the beasts you are home before them.'));
  const row=el('div');row.style.cssText='display:flex;gap:8px;margin-top:6px;flex-wrap:wrap';
  const drop=el('button','oc-x','DROP THE BEASTS ON THE BANK');drop.onclick=()=>{SIM.coastDrop(W);status='The beasts are left on the bank.';pursuit=Object.assign({},pursuit,{meet:pursuit.drop,dropped:true});if(!pursuit.meet)pursuit.pursue=false;save();render();};
  const turn=el('button','oc-go','TURN AND HOLD '+(p.meet&&p.meet.crossing?'THE CROSSING':'THE ROAD'));turn.disabled=!p.meet||busy;turn.onclick=()=>crossing();
  row.append(drop,turn);r.append(row);}
 return r;
}
function crossing(){
 const C     =W.counterpart;if(!C||!pursuit||!pursuit.meet)return;
 if(fighting())return;
 /* (7.0.1: row 0 is a man; one put down in the raid that day does not ride) */
 const pids     =C.H.men.filter((m     )=>{const r     =m.landPid!=null&&W.reg[m.landPid]||{};return m.state!=='dead'&&m.landPid!=null&&!r.held&&!r.dead&&!(r.down&&r.down.d===W.date);}).map((m     )=>m.landPid);
 const fight     ={kind:'crossing',by:ride.by,parish:C.parish,men:H().men.filter((m     )=>m.state!=='dead'&&ride.men.includes(m.id)).map((m     )=>m.id),foes:{pids,plan:'attack'},where:{at:pursuit.meet.at,crossing:pursuit.meet.crossing},place:pursuit.meet.crossing?'bridge':'green',at:pursuit.meet.t,orders:H().coast.orders};
 const seed=((Math.random()*1e9)|0)+1,st     =SIM.coastFightSettingsOf(W,fight);if(!st)return;
 pursuit=null;pending={fight,seed,settings:JSON.parse(JSON.stringify(st))};W.pending={fight,seed};save();close();watch(seed,st);
}
function resultPanel(L     ){
 const r=el('div','oc-rep');r.append(el('b',null,(L.fight.kind==='raid'?'The raid':'The fight')+' · '+(L.O.result==='VICTORY'?'held the field':L.O.result==='DEFEAT'?'beaten':'neither')+' · '+(L.O.reason||'')));
 for(const d of L.rep.deeds||[])r.append(el('div','oc-line',d.name+': '+d.text+' (worth '+d.worth+' as his standing is known)'));
 for(const p of L.rep.prisoners||[])r.append(el('div','oc-line','Prisoner: '+p.name+', believed worth '+p.believed+' l.t. a year; he says '+p.claimed+'; asked '+p.asked+' ('+p.state+').'));
 for(const l of L.rep.log||[])r.append(el('div','oc-line oc-warn',l));
 const w=el('button','oc-x','WATCH IT AGAIN');w.title='The same fight from the same seed; the record is not written twice. There is no rematch.';w.onclick=()=>{close();launchOperation(L.seed,true,JSON.parse(JSON.stringify(L.settings)));};r.append(w);
 return r;
}
function watchArming(){
 const h=H(),cap=h.men.find((m     )=>m.id===h.coast.captain);if(!cap)return;
 const st     =SIM.coastListsSettings(W,{men:[cap.id],rung:1,arms:'blunts',arming:'watch'});if(!st)return;
 close();launchOperation(((Math.random()*1e9)|0)+1,true,JSON.parse(JSON.stringify(st)));
 try{const G=window.CinderGL,u=sim.units.find((x     )=>x.team===0);if(G&&G.available&&u){sim.duelCinema={side:-1,dist:6,height:1.9,lookZ:1,fovY:.62};if(!G.active)G.setActive(true);G.setPOV(u,'cinema');document.body.classList.add('pov-on');}}catch(e){}
}
/* into the page: the same settings and seed; the outcome written once, when the fight (and its field after) is done */
function watch(seed     ,settings     ){
 launchOperation(seed,true,JSON.parse(JSON.stringify(settings)));
 try{sim.__oc=pending?pending.seed:null;if(pending)pending.sim=window.sim;if(sim.hold&&window.CinderHoldUI){CinderHoldUI.rec.view='film';CinderHoldUI.frame();}}catch(e){}
}
/* (7.0.1) a fight begun is fought. One watched and left before its end (another battle launched over it, the page closed)
   was never written, and the raid could be ridden again: now it is fought out unseen from its seed (the same fight: the
   page and the headless run step alike) and written once. W.pending is kept in the save for a page closed mid-fight. */
const fighting     =()=>!!(pending&&!pending.done);
function recover(){
 const P     =W&&W.pending;if(!P||!P.fight)return;
 const kind=P.fight.kind;pending=null;
 try{const O     =SIM.coastFightRun(W,P.fight,P.seed);finish(P.fight,O,P.seed,O&&O.settings);status='The '+(kind==='raid'?'raid':'fight')+' was left before its end: it was fought out unseen from its seed. '+(O?O.result:'');}
 catch(e     ){W.pending=null;save();status='The fight failed: '+e.message;}
}
function poll(){
 try{
  const s=window.sim;
  if(pending&&!pending.done&&pending.sim&&s!==pending.sim){recover();tab='plan';open();}
  else if(pending&&s&&s.__oc===pending.seed){
   const A=s.coast&&s.coast.after;   // F's field after (coast-after.js), while it steps with the result held
   if(A&&A.ended==null){after.style.display='block';after.textContent='';after.append(el('b',null,'THE FIELD AFTER · '+(A.mine?'the household has the field':'they have the field')));
    for(const y of s.coast.yields||[]){const w=y.worth||{believed:'?',seen:[]};const p={name:whoIs(y.pid)};if(p.name)after.append(el('div',null,p.name+' yields: believed worth '+w.believed+' l.t. ('+(w.seen||[]).join(', ')+')'));}
    after.append(el('div',null,A.taken.length+' taken, '+A.tended.length+' carried, '+A.stripped+' pieces stripped'+(isFinite(A.reckon)?'; the hamlets in about '+Math.max(0,Math.round((A.reckon-s.time)/60))+' min':'')));
    if(A.mine&&!A.home){const b=el('button',null,'ENOUGH: HOME');b.onclick=()=>{if(s.coastEnough)s.coastEnough();};after.append(b);}}
   if(s.result&&(!A||A.ended!=null)&&!pending.done){pending.done=true;after.style.display='none';
    const O=SIM.coastOutcomeOf(s,pending.fight);if(O){O.seed=pending.seed;O.settings=pending.settings;}finish(pending.fight,O,pending.seed,pending.settings);pending=null;tab='plan';open();}
  }
 }catch(e){}
 setTimeout(poll,500);
}
/* ---- THE GATEHOUSE, THE MARKET, THE BOOK ------------------------------------------------------------------------------- */
function gateTab(){
 body.append(el('p','oc-sub','Prisoners of the household. What each is believed worth is from what was seen of him (his harness, his sword, the arms on his surcoat); what he says is the least he believes you will take. He agrees when the asking is within what his people can raise in a year; the terms fall at the feasts and are paid if, by then, they can. What he can truly raise is his own affair. Ransoms are kept (the broker at Bayeux comes later).'));
 const t=el('table');t.innerHTML='<tr><th>PRISONER</th><th>TAKEN BY</th><th>SINCE</th><th>BELIEVED</th><th>HE SAYS</th><th>ASKED</th><th>STATE</th><th>TERMS</th></tr>';
 const h=H(),who=(id     )=>(h.men.find((m     )=>m.id===id)||h.fallen.find((m     )=>m.id===id)||{name:'—'}).name;
 for(const X of W.prisoners){const tr=el('tr');for(const c of [X.name,who(X.by),date(X.d),X.believed+' l.t.',X.claimed+' l.t.',X.asked+' l.t.',X.state+(X.cost?' · '+X.cost+' wk kept':''),X.terms.map((x     )=>x.feast+' '+x.sum+(x.paid?' paid':x.defaults?' owed':'')).join('; ')||'—'])tr.append(el('td',null,c));t.append(tr);}
 body.append(W.prisoners.length?t:el('p','oc-sub','The gatehouse is empty.'));
 const held=h.men.filter((m     )=>m.coast&&m.coast.held);if(held.length){body.append(el('div','oc-g','YOUR OWN, HELD'));for(const m of held){const d=el('div','oc-line',m.name+', held since '+date(m.coast.held.d)+' for '+m.coast.held.asked+' l.t. The men see whether you pay. ');
  const b=el('button','oc-x','BUY HIM BACK · '+Math.round(m.coast.held.asked*CM.n.lt)+' s.');b.disabled=h.purse<m.coast.held.asked*CM.n.lt;b.onclick=()=>{const r     =SIM.coastRedeem(W,m.id);status=r.error||r.text;save();render();};d.append(b);body.append(d);}}
}
function marketTab(){
 const h=H();
 body.append(el('p','oc-sub','For hire this week: soldiers come over from England (who comes is that week\'s starting condition), and young men of the parish without land who would take service. The post holds twelve.'));
 const g=el('div','oc-grid');
 for(const m of h.market||[]){const c=card(m,h,{market:true});c.append(el('div','oc-line',(m.landPid?'Of the parish. ':'Come over from England. ')+'Asks '+m.wage+' s. a week; fee '+m.fee+' s.'));
  const b=el('button','oc-go','HIRE');b.disabled=h.men.length>=CM.n.cap||h.purse<m.fee||!!h.coast.ended;b.onclick=()=>{const r=SIM.householdHire(h,m.id);if(r.error)status=r.error;else{if(m.landPid){W.reg[m.landPid]=W.reg[m.landPid]||{};W.reg[m.landPid].hired=h.name;}}save();render();};c.append(b);g.append(c);}
 body.append(g);
}
function bookTab(){
 const h=H();
 if(W.fights.length){body.append(el('div','oc-g','THE FIGHTS · WATCH IT AGAIN FROM ITS SEED'));const g=el('div');g.style.cssText='display:flex;gap:6px;flex-wrap:wrap';
  for(const f of W.fights.slice().reverse()){const b=el('button','oc-x',date(f.d).replace(/^\w+ /,'')+' · '+f.kind+' · '+(f.result||''));b.disabled=!f.seed||!f.settings;b.onclick=()=>{close();launchOperation(f.seed,true,JSON.parse(JSON.stringify(f.settings)));};g.append(b);}body.append(g);}
 const items     =Object.values     (W.items||{});if(items.length){body.append(el('div','oc-g','THINGS AND WHERE THEY CAME FROM'));const t=el('table');for(const I of items){const tr=el('tr');tr.append(el('td',null,I.def||I.kind),el('td',null,I.history.map((x     )=>date(x.d)+': '+x.how+(x.from!=null?' from '+whoIs(x.from):'')+(x.by!=null?' by '+whoIs(x.by):'')).join('; ')));t.append(tr);}body.append(t);}
 if(h.fallen.length){body.append(el('div','oc-g','THE FALLEN'));const t=el('table');for(const m of h.fallen){const tr=el('tr');tr.append(el('td',null,(m.knighted?'Sir ':'')+m.name),el('td',null,m.tradeLabel),el('td',null,m.died?m.died.how:''));t.append(tr);}body.append(t);}
 body.append(el('div','oc-g','THE BOOK'));
 const t=el('table');for(const l of W.log.slice().reverse().slice(0,300)){const tr=el('tr');tr.append(el('td',null,date(l.d).replace(/^\w+ /,'')),el('td',null,l.text));t.append(tr);}body.append(t);
}
/* ---- the file ------------------------------------------------------------------------------------------------------- */
function exportFile(){if(!W)return;const blob=new Blob([SIM.coastExport(W)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='old-coast-'+W.seed+'-'+SIM.coastDate(W.date).y+'.json';document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);}
function importFile(){if(fighting()){status='The fight is not over: CLOSE to go back to it.';render();return;}const i=document.createElement('input');i.type='file';i.accept='.json,application/json';
 i.onchange=()=>{const f=i.files&&i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const w=SIM.coastImport(String(r.result));if(W&&!confirm('Replace this world with the one in the file?'))return;W=w;save();fresh();status='Loaded.';render();}catch(e     ){status=e.message;render();}};r.readAsText(f);};i.click();}

function open(){if(!CM.on)return;if(!W)load();if(W&&W.pending&&!fighting())recover();render();screen.style.display='block';}
function close(){if(screen)screen.style.display='none';}
function boot(){
 build();load();poll();
 const ways=window.CinderPlayHub&&CinderPlayHub.ways;
 if(ways&&CM.on){const g=ways.find((x     )=>x.group==='CLOSE QUARTERS');
  if(g&&!g.items.some((w     )=>w.key==='oldcoast')){const i=g.items.findIndex((w     )=>w.key==='household');g.items.splice(i<0?0:i+1,0,{key:'oldcoast',title:'The Old Coast',isNew:true,open,
   line:'The Household grown into a roguelike: a post for the English king in Lower Normandy, 1424-1450. Hire, train, arm and ride out; ransoms on real estates; knighthood only for deeds the lord knows of. Death is permanent and Normandy falls in 1450.'});}}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.CinderCoastUI={open,close,door,render,runWeeks,get world(){return W;},set world(w){W=w;save();}};
})();
