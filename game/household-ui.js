/* GENERATED from src/household-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Household's screen (6.7; household.js). Browser only; composition only. It keeps the household in this browser's
   storage, exports it to a file and loads one back, runs the week's drills (headless, a pair at a time, so the page keeps
   breathing), and puts trials into the page through launchOperation as the Hold does, so a trial watched and the same trial
   run headless with the same seed are the same fight. Everything it shows is read off the record: nothing here decides.

   THE SCREEN, in five parts: THE MEN (each a person: face, body, past, his practice record as skills, his habits, kit,
   wounds, record and renown, what he still lacks for knighthood, and his plan for the week); THE WEEK (one week or four at
   drill, what each did and learnt, and the week's sparring bouts to watch); TRIALS (the lists, the gauntlet, the mêlée, the
   gate: who, against whom, blunts or sharps; watch it or have it fought unseen); THE MARKET (who is for hire); THE BOOK
   (the household's history, the fallen, the knights). */
(function(){
'use strict';
if(typeof document==='undefined'||typeof launchOperation!=='function')return;
const SIM=window.CinderSim&&CinderSim.Simulation;
if(!SIM||!SIM.householdNew)return;
const KEY='cinderline.household.v1';
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const pct=(x     )=>Math.round(100*(x||0));
const COMPS=SIM.householdComps,LAB=SIM.householdCompLabel,TR=SIM.householdTrades,RUNGS=SIM.householdRungs;
const wname=(k     )=>{const o=SIM.meleeObjects&&SIM.meleeObjects[k];return !k||k==='fist'?'bare hands':o&&o.name?o.name.replace(/ \(.*$/,''):k;};
const hname=(k     )=>{const p=SIM.harnessPresets&&SIM.harnessPresets[k];return !k||k==='none'?'no armour':p?p.label.replace(/ \(.*$/,'').toLowerCase():k;};
const css=`
#hhScreen{position:fixed;inset:0;z-index:9000;display:none;overflow:auto;background:rgba(236,239,233,.98);color:var(--ui-ink,#2a3330);font:12px/1.4 var(--ui-font,system-ui)}
#hhScreen .hh-in{max-width:1180px;margin:0 auto;padding:16px 16px 48px}
#hhScreen h2{margin:0;font:700 18px/1.2 var(--ui-font,system-ui);letter-spacing:.06em}
#hhScreen .hh-sub{margin:4px 0 0;color:var(--ui-ink-2,#4f5d57);max-width:820px}
#hhScreen .hh-head{display:flex;gap:12px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap}
#hhScreen .hh-stats{display:flex;gap:14px;flex-wrap:wrap;margin:8px 0 0;font:600 11px/1.3 var(--ui-mono,monospace);color:var(--ui-ink-2,#4f5d57)}
#hhScreen .hh-tabs{display:flex;gap:4px;margin:14px 0 10px;border-bottom:1px solid #cfd6cc;flex-wrap:wrap}
#hhScreen .hh-tabs button{padding:7px 12px;border:0;border-bottom:2px solid transparent;background:none;cursor:pointer;font:700 11px/1 var(--ui-font,system-ui);letter-spacing:.1em;color:var(--ui-ink-2,#4f5d57)}
#hhScreen .hh-tabs button.on{border-bottom-color:#7a4b2a;color:#2a3330}
#hhScreen .hh-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:10px}
#hhScreen .hh-card{display:flex;flex-direction:column;gap:6px;padding:10px 11px;border:1px solid #d6dcd2;border-radius:6px;background:#fff}
#hhScreen .hh-card.dead{opacity:.6}#hhScreen .hh-card.knight{border-color:#b08a3c;box-shadow:0 0 0 1px #e8d39d inset}
#hhScreen .hh-top{display:flex;gap:10px;align-items:flex-start}
#hhScreen .hh-face{flex:0 0 58px;width:58px;height:66px;border-radius:4px;overflow:hidden;background:#e4e8e1}
#hhScreen .hh-face img{width:58px;height:66px;display:block}
#hhScreen .hh-name{font:700 13px/1.2 var(--ui-font,system-ui)}#hhScreen .hh-who{color:var(--ui-ink-2,#4f5d57)}
#hhScreen .hh-chip{display:inline-block;margin-left:6px;padding:1px 6px;border-radius:9px;font:700 9px/1.4 var(--ui-mono,monospace);letter-spacing:.06em;background:#e3ecdf;color:#3d5a33}
#hhScreen .hh-chip.hurt{background:#f3e1d6;color:#8a3b1c}#hhScreen .hh-chip.dead{background:#ddd;color:#555}#hhScreen .hh-chip.kn{background:#f3e7c4;color:#7a5a12}
#hhScreen .hh-sk{display:grid;grid-template-columns:118px 1fr 28px;gap:2px 6px;align-items:center;font-size:11px}
#hhScreen .hh-bar{position:relative;height:7px;background:#e7ebe4;border-radius:4px;overflow:hidden}
#hhScreen .hh-bar i{position:absolute;left:0;top:0;bottom:0;background:#6b7f5c;border-radius:4px}
#hhScreen .hh-bar b{position:absolute;top:0;bottom:0;width:1px;background:rgba(0,0,0,.18)}
#hhScreen .hh-bar.ren i{background:#b08a3c}
#hhScreen .hh-n{text-align:right;font:600 10px/1 var(--ui-mono,monospace)}
#hhScreen .hh-line{color:var(--ui-ink-2,#4f5d57);font-size:11px}#hhScreen .hh-line b{color:#2a3330}
#hhScreen .hh-past{margin:0;padding-left:14px;color:var(--ui-ink-3,#6f7c75);font-size:11px}
#hhScreen .hh-plan{display:flex;gap:4px;flex-wrap:wrap;align-items:center;padding-top:6px;border-top:1px solid #edf0ea}
#hhScreen select,#hhScreen input{font:inherit;font-size:11px;padding:2px 3px;max-width:150px}
#hhScreen button.hh-go{padding:8px 16px;border:0;border-radius:4px;background:#7a4b2a;color:#fff;font:700 11px/1 var(--ui-font,system-ui);letter-spacing:.1em;cursor:pointer}
#hhScreen button.hh-go:disabled{opacity:.5;cursor:default}
#hhScreen button.hh-x{padding:5px 10px;border:1px solid #c9d1c5;border-radius:4px;background:#f4f6f2;cursor:pointer;font:600 10px/1 var(--ui-font,system-ui);letter-spacing:.06em;color:#2a3330}
#hhScreen .hh-g{margin:14px 0 6px;font:600 10px/1 var(--ui-mono,monospace);letter-spacing:.14em;color:var(--ui-ink-3,#6f7c75)}
#hhScreen table{border-collapse:collapse;width:100%}#hhScreen td,#hhScreen th{padding:3px 5px;border-top:1px solid #e6eae3;text-align:left;vertical-align:top;font-size:11px}
#hhScreen th{font:600 9px/1.2 var(--ui-mono,monospace);letter-spacing:.08em;color:#6f7c75}
#hhScreen .up{color:#3d6b2f;font-weight:600}#hhScreen .hh-warn{color:#8a3b1c}
#hhScreen .hh-form{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px;padding:10px;border:1px solid #d6dcd2;border-radius:6px;background:#fff}
#hhScreen .hh-form label{display:flex;justify-content:space-between;gap:8px;align-items:center}
#hhScreen .hh-rep{margin-top:10px;padding:10px;border:1px solid #d6dcd2;border-radius:6px;background:#fff}
#hhScreen .hh-knight{padding:10px;border:1px solid #b08a3c;border-radius:6px;background:#fbf5e4;font-size:12px}
#hhResult{position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:8500;display:none;max-width:min(560px,92vw);padding:10px 12px;border:1px solid #b08a3c;border-radius:6px;background:rgba(251,248,238,.97);font:12px/1.4 var(--ui-font,system-ui);color:#2a3330;box-shadow:0 2px 10px rgba(0,0,0,.15)}
#hhResult button{margin:6px 6px 0 0;padding:5px 10px;border:1px solid #c9d1c5;border-radius:4px;background:#f4f6f2;cursor:pointer;font:600 10px/1 var(--ui-font,system-ui)}
@media (max-width:600px){#hhScreen .hh-grid{grid-template-columns:1fr}#hhScreen .hh-sk{grid-template-columns:96px 1fr 26px}}`;

let H     =null,screen     =null,body     =null,tab='men',busy=false,status='',lastWeek     =null,lastTrial     =null,pending     =null,resultBox     =null,live$     =null;
function load(){try{const s=localStorage.getItem(KEY);H=s?SIM.householdLoad(s):null;}catch(e){H=null;}}
function save(){try{if(H)localStorage.setItem(KEY,SIM.householdSave(H));}catch(e){}}
const tick=()=>new Promise(r=>setTimeout(r,0));

function face(m     ,dead     ){
 const box=el('div','hh-face');
 try{if(window.CinderPortraits&&window.CinderPortraitUI){const f=CinderPortraits.features(m.portraitKey||m.id,{team:0,role:'RIFLE'});
  const img=el('img');img.src=CinderPortraitUI.render(f,'face',58,66,!!dead);img.alt='';box.append(img);}}catch(e){}
 return box;
}
/* a skill bar with the marks of the spread: a militiaman, a trained man, a knight, a master */
function bar(v     ,cls      ){const b=el('div','hh-bar'+(cls?' '+cls:'')),i=el('i');i.style.width=pct(Math.min(1,v))+'%';b.append(i);
 if(!cls)for(const t of [.25,.45,.7,.9]){const m=el('b');m.style.left=(t*100)+'%';b.append(m);}return b;}
const bestArm=(m     )=>Math.max(m.cqc.edged,m.cqc.stick,m.cqc.bayonet);
function stateChip(m     ){
 if(m.state==='dead')return el('span','hh-chip dead','DEAD');
 const hurt=SIM.householdHurt(m);
 if(hurt){const left=Math.max(0,...m.wounds.map((w     )=>w.left||0));return el('span','hh-chip hurt','HURT · '+left+' WK');}
return el('span','hh-chip','FIT');
}

/* ---- the screen ------------------------------------------------------------------------------------------------------ */
function build(){
 const st=el('style');st.textContent=css;document.head.append(st);
 screen=el('div');screen.id='hhScreen';const inner=el('div','hh-in');screen.append(inner);
 body=el('div');inner.append(body);document.body.append(screen);
 resultBox=el('div');resultBox.id='hhResult';document.body.append(resultBox);
}
function render(){
 if(!screen)build();
 body.textContent='';
 const head=el('div','hh-head'),hl=el('div');
 hl.append(el('h2',null,'THE HOUSEHOLD'),el('p','hh-sub','Fighters you keep, c. 1400. Each is a person with a body, a past and a record; his skill is the practice he has done, at the pell, in paired drills, sparring and wrestling, and in the fights you put him through. Trials are fought in the full simulation and death is permanent. Knighthood is earned from his own record and never bought.'));
 const btns=el('div');btns.style.cssText='display:flex;gap:6px;flex-wrap:wrap';
 const x=el('button','hh-x','CLOSE');x.onclick=close;
 const ex=el('button','hh-x','EXPORT');ex.title='Save the household to a file';ex.onclick=exportFile;ex.disabled=!H;
 const im=el('button','hh-x','IMPORT');im.title='Load a household from a file (replaces the one here)';im.onclick=importFile;
 btns.append(ex,im,x);head.append(hl,btns);body.append(head);
 if(H&&window.CinderCoastUI&&SIM.coastModel&&SIM.coastModel.on)btns.prepend(CinderCoastUI.door(H));   // (7.0) the door to the Old Coast: coast-ui.js
 if(!H){body.append(founding());return;}
 const stats=el('div','hh-stats');
 for(const s of [H.name.toUpperCase(),'WEEK '+H.week,'PURSE '+H.purse+' s.','MEN '+H.men.length+'/'+SIM.householdModel.n.cap,'LORD '+H.lord.toUpperCase(),'KNIGHTS '+H.men.filter((m     )=>m.knighted).length,'FALLEN '+H.fallen.length])stats.append(el('span',null,s));
 body.append(stats);
 if(status){const s=el('div','hh-line');s.style.marginTop='6px';s.textContent=status;body.append(s);}
 if(busy&&live$)body.append(live$.box);
 const tabs=el('div','hh-tabs');
 for(const [k,t] of [['men','THE MEN'],['week','THE WEEK'],['trials','TRIALS'],['market','THE MARKET'],['book','THE BOOK']]){const b=el('button',tab===k?'on':null,t);b.onclick=()=>{tab=k;render();};tabs.append(b);}
 body.append(tabs);
 ({men:menTab,week:weekTab,trials:trialsTab,market:marketTab,book:bookTab}       )[tab]();
}
function founding(){
 const f=el('div','hh-form');f.style.marginTop='14px';
 f.innerHTML='<label>Name<input id="hhName" value="The house at Ashby"></label><label>Lord<input id="hhLord" value="Sir Ralph Venables"></label><label>Seed<input id="hhSeed" type="number" placeholder="a new one"></label>';
 const go=el('button','hh-go','FOUND THE HOUSEHOLD');go.onclick=()=>{
  const seed=+(document.getElementById('hhSeed')       ) .value||((Math.random()*1e9)|0)+1;
  H=SIM.householdNew({seed,name:(document.getElementById('hhName')       ) .value||'The household',lord:(document.getElementById('hhLord')       ) .value||'Sir Ralph Venables'});
  save();tab='market';render();};
 const w=el('div');w.append(f,el('p','hh-sub','You start with an old hall, a yard with a pell, a stipend from your lord and 200 shillings. Hire from the market, train them, and put them through trials.'),go);
 return w;
}

/* ---- THE MEN --------------------------------------------------------------------------------------------------------- */
function manCard(m     ,opts     ){
 opts=opts||{};
 const dead=m.state==='dead',c=el('div','hh-card'+(dead?' dead':'')+(m.knighted?' knight':''));
 const top=el('div','hh-top'),who=el('div');who.style.flex='1';
 const nm=el('div','hh-name',(m.knighted?'Sir ':'')+m.name);
 if(!opts.market){nm.append(stateChip(m));if(m.knighted)nm.append(el('span','hh-chip kn','KNIGHT'));}
 who.append(nm,el('div','hh-who',m.tradeLabel+' · '+m.age+' · of '+m.from),
  el('div','hh-line',m.body.stature.toFixed(2)+' m · '+m.body.mass+' kg · strength '+m.body.strength.toFixed(2)+(m.body.grip<1?' (hand '+m.body.grip.toFixed(2)+')':'')+' · wind '+(m.body.fitness*(m.cond||1)).toFixed(2)+' · nerve '+pct(m.nerve)+' · learns ×'+m.talent.toFixed(2)));
 top.append(face(m,dead),who);c.append(top);
 const sk=el('div','hh-sk');
 for(const k of COMPS){const v=m.cqc[k]||0,d=opts.before?v-(opts.before[k]||0):0;sk.append(el('span',null,LAB[k]),bar(v),el('span','hh-n'+(d>=.005?' up':''),pct(v)+(d>=.005?'↑':'')));}
 c.append(sk);
 c.append(el('div','hh-line','Kit: '+wname(m.kit.weapon)+(m.kit.shield?' and '+wname(m.kit.shield).toLowerCase():'')+' · '+hname(m.kit.harness)+(m.kit.sidearm?' · '+wname(m.kit.sidearm).toLowerCase():'')));
 /* Harness 6.8: his harness as the record has it: to whose measure and how it fits him, the pieces bought for it, and what
    the fights have done to it (household.js; the armourer mends it) */
 const HR=m.harness,PMo=SIM.harnessPiecesModel&&SIM.harnessPiecesModel.on;
 if(HR&&PMo){const D=SIM.householdHarnessDamage(m),fit=SIM.harnessFitOf?SIM.harnessFitOf({H:m.body.stature,M:m.body.mass},HR.measure,HR.preset):1;
  const made=HR.measure==='own'?'made to his measure':HR.measure==='nobody'?'off the peg':'made for another man';
  const hurt=[D.lost?D.lost+' piece'+(D.lost>1?'s':'')+' lost':'',D.straps?D.straps+' strap'+(D.straps>1?'s':'')+' cut':'',D.holes?D.holes+' hole'+(D.holes>1?'s':''):'',D.rings?D.rings+' torn in the mail':'',D.dents?D.dents+' dent'+(D.dents>1?'s':''):''].filter(Boolean);
  c.append(el('div','hh-line'+(hurt.length?' hh-warn':''),'Harness: '+(HR.preset&&SIM.harnessPresets[HR.preset]?SIM.harnessPresets[HR.preset].label.replace(/ \(.*$/,'').toLowerCase():hname(m.kit.harness))+
   (HR.extra&&HR.extra.length?' with '+HR.extra.join(', '):'')+' · '+made+(fit<.995?', fits him '+pct(fit)+'%':'')+(D.mending?' · at the armourer\'s ('+D.mending+' wk)':hurt.length?' · '+hurt.join(', ')+' (mending '+D.cost+' s., '+D.days+' days)':'')));}
 const hb=m.habits||{},S0=SIM.householdSchools[hb.school]||SIM.householdSchools.none;
 const lines=Object.entries     (hb.lines||{}).filter(([,v])=>Math.abs(v       )>=.03).map(([k,v])=>({down:'from above',diag:'the diagonal',flat:'level',up:'rising'}[k]||k)+(v>0?' +':' ')+pct(v));
 c.append(el('div','hh-line','Habits: '+S0.label+(hb.taughtBy?', taught by '+hb.taughtBy:'')+(Math.abs(hb.thrust||0)>=.02?' · thrusts '+(hb.thrust>0?'+':'')+pct(hb.thrust)+'% more readily':'')+(lines.length?' · cuts '+lines.join(', '):'')));
 if(opts.market){const p=el('ul','hh-past');for(const l of m.past)p.append(el('li',null,l));c.append(p);return c;}
 const R=m.record,L=R.lists;
 c.append(el('div','hh-line','Record: lists '+L.won+'-'+L.lost+(L.drawn?'-'+L.drawn:'')+(L.best?' (best rung '+L.best+')':'')+' · fights to the death won '+R.outrance+' · gauntlet '+R.gauntlet.beaten+' beaten · gate '+R.gap.waves+' waves · put down '+R.downed+(R.deadDown?' ('+R.deadDown+' dead)':'')+' · saved '+R.saved+' · '+R.weeks+' weeks'));
 const ren=el('div','hh-sk');ren.append(el('span',null,'Renown'),bar(m.renown/100,'ren'),el('span','hh-n',Math.round(m.renown)));c.append(ren);
 const wy=SIM.householdWorthy(m);
 c.append(el('div','hh-line',m.knighted?'Knighted in week '+m.knighted.week+' by '+m.knighted.by+': '+m.knighted.deed:dead?'Died in week '+m.died.week+': '+m.died.how+'.':wy.ok?'Worthy of knighthood.':'For knighthood he lacks: '+wy.why.join('; ')+'.'));
 const W=(m.wounds||[]).filter((w     )=>w.left>0);
 if(W.length||m.lasting.length)c.append(el('div','hh-line hh-warn',W.map((w     )=>w.region+' '+pct(w.severity*w.left/w.total)+' ('+w.left+' wk, from '+w.where+')').concat(m.lasting.map((l     )=>l.what)).join(' · ')));
 const p=el('ul','hh-past');for(const l of m.past)p.append(el('li',null,l));c.append(p);
 if(!dead&&!opts.read)c.append(planRow(m));
 return c;
}
function planRow(m     ){
 const pl     =SIM.householdPlanOf(H,m.id),row=el('div','hh-plan');
 const sel=(opts     ,v     ,f     ,title     )=>{const s=el('select');s.title=title||'';for(const [k,t] of opts){const o=el('option',null,t);o.value=k;if(k===v)o.selected=true;s.append(o);}s.onchange=()=>{f(s.value);save();};return s;};
 const set     =(k     ,v     )=>{H.plan[m.id]=Object.assign(H.plan[m.id]||{},{[k]:v});};
 row.append(sel([['train','Train'],['rest','Rest']],pl.act,(v     )=>set('act',v),'This week'));
 row.append(sel([['drills','Pell and drills only'],['wasters','Sparring: wasters'],['feders','Sparring: feders, full intent']],pl.arms,(v     )=>set('arms',v),'How hard'));
 row.append(sel(COMPS.filter((k     )=>k!=='reading').map((k     )=>[k,LAB[k]]),pl.focus,(v     )=>set('focus',v),'What he works at'));
 const others     =H.men.filter((x     )=>x.id!==m.id&&x.state!=='dead').map((x     )=>[x.id,'with '+(x.knighted?'Sir ':'')+x.name.split(' ')[0]+' '+x.name.split(' ').slice(-1)[0]]);
 row.append(sel([['','Partner: the house decides']].concat(others),pl.partner||'',(v     )=>set('partner',v||null),'Who he trains with'));
 const hl=el('label');hl.style.cssText='display:flex;gap:3px;align-items:center';const hc=el('input');hc.type='checkbox';hc.checked=pl.harness;hc.disabled=!m.kit.harness||m.kit.harness==='none';hc.onchange=()=>{set('harness',hc.checked);save();};hl.append(hc,el('span',null,'in harness'));row.append(hl);
 const arm=el('select');arm.title='Buy him something from the armoury';arm.append(Object.assign(el('option',null,'Arm him…'),{value:''}));
 for(const [k,A] of Object.entries     (SIM.householdArmoury)){if(A.slot!=='piece'&&m.kit[A.slot]===k)continue;if(A.slot==='piece'&&!(SIM.harnessPiecesModel&&SIM.harnessPiecesModel.on))continue;
  const o=el('option',null,(A.label?A.label:A.slot==='harness'?hname(k):wname(k))+' · '+A.price+' s.');o.value=k;o.disabled=H.purse<A.price;arm.append(o);}
 arm.onchange=()=>{if(!arm.value)return;const r     =SIM.householdBuy(H,m.id,arm.value);status=r.error||'';save();render();};row.append(arm);
 /* (6.8) the armourer: mend what the fights did to his harness */
 const DM0=SIM.householdHarnessDamage&&SIM.harnessPiecesModel&&SIM.harnessPiecesModel.on?SIM.householdHarnessDamage(m):null;
 if(DM0&&(DM0.cost||DM0.lost)&&!DM0.mending){const mb=el('button','hh-x','MEND · '+DM0.cost+' s.');mb.title='The armourer: '+DM0.days+' days\' work';mb.disabled=H.purse<DM0.cost;
  mb.onclick=()=>{const r     =SIM.householdMend(H,m.id);status=r.error||'';save();render();};row.append(mb);}
 const dis=el('button','hh-x','DISMISS');dis.onclick=()=>{if(confirm('Dismiss '+m.name+'? He leaves the household.')){SIM.householdDismiss(H,m.id);save();render();}};row.append(dis);
 return row;
}
function menTab(){
 if(!H.men.length){body.append(el('p','hh-sub','Nobody yet. Hire from THE MARKET.'));return;}
 const g=el('div','hh-grid');for(const m of H.men)g.append(manCard(m,{before:lastWeek&&lastWeek.before[m.id]}));body.append(g);
}

/* ---- THE WEEK -------------------------------------------------------------------------------------------------------- */
async function runWeeks(n     ){
 if(busy||!H)return;busy=true;
 try{
  for(let w=0;w<n;w++){
   const before     ={};for(const m of H.men)before[m.id]=Object.assign({},m.cqc);
   const jobs=SIM.householdWeekJobs(H),res=[];
   for(let i=0;i<jobs.length;i++){status='Week '+H.week+': pair '+(i+1)+' of '+jobs.length+' at drill…';render();await tick();const r=jobs[i].run();r.pair=jobs[i].pair;res.push(r);}
   const wk=H.week,rep=SIM.householdWeekEnd(H,res);save();
   lastWeek={week:wk,rep,before,bouts:res.map(r=>({pair:r.pair,watch:r.watch,bout:r.bout}))};
  }
 }finally{busy=false;status='';}
 render();
}
function weekTab(){
 const row=el('div');row.style.cssText='display:flex;gap:8px;align-items:center;flex-wrap:wrap';
 const one=el('button','hh-go','ONE WEEK AT DRILL');one.disabled=busy;one.onclick=()=>runWeeks(1);
 const four=el('button','hh-go','FOUR WEEKS');four.disabled=busy;four.onclick=()=>runWeeks(4);
 row.append(one,four,el('span','hh-line','Each week every man fit to train works at the pell, at paired drills, sparring and wrestling, about fifteen hours. The pell and the drills are reckoned from his own blows and his read; each pair\'s sparring is fought out in full.'));
 body.append(row);
 if(!lastWeek){body.append(el('p','hh-sub','No week yet.'));return;}
 const R=lastWeek.rep,by     =(id     )=>H.men.find((m     )=>m.id===id)||H.fallen.find((m     )=>m.id===id);
 body.append(el('div','hh-g','WEEK '+lastWeek.week+' · WHAT EACH DID'));
 const t=el('table');t.innerHTML='<tr><th>MAN</th><th>PELL</th><th>DRILLS</th><th>SPARRING</th><th>WRESTLING</th><th>WHAT MOVED</th></tr>';
 for(const id in R.men){const m=by(id);if(!m)continue;const o=R.men[id],b=lastWeek.before[id]||{},tr=el('tr');
  const moved=COMPS.filter((k     )=>(m.cqc[k]||0)-(b[k]||0)>=.005).map((k     )=>LAB[k].toLowerCase()+' '+pct(b[k])+'→'+pct(m.cqc[k])).join(', ')||'—';
  const cells=[(m.knighted?'Sir ':'')+m.name,o.pell?o.pell.reps+' blows, '+pct(o.pell.clean)+'% clean':'—',o.drill?o.drill.fed+' fed, '+pct(o.drill.answered)+'% answered in time':'—',
   o.spar?o.spar.ex+' exchanges a minute; landed '+o.spar.landed+', took '+o.spar.taken+', answered '+o.spar.answered+(o.spar.wounds&&o.spar.wounds.length?'; hurt: '+o.spar.wounds.map((w     )=>w.region+' '+pct(w.severity)).join(', '):''):'—',
   o.wrestle?pct(o.wrestle.threw)+'% of tries put him off his feet':'—',moved];
  for(const x of cells)tr.append(el('td',null,x));t.append(tr);}
 body.append(t);
 if(R.log&&R.log.length)body.append(el('p','hh-line',R.log.join(' ')));
 body.append(el('div','hh-g','THE WEEK\'S SPARRING · WATCH A BOUT'));
 const g=el('div');g.style.cssText='display:flex;gap:6px;flex-wrap:wrap';
 for(const b of lastWeek.bouts){if(!b.watch)continue;const a=by(b.pair[0]),c=b.pair[1]?by(b.pair[1]):null;
  const w=el('button','hh-x',(a?a.name.split(' ')[0]:'?')+' and '+(c?c.name.split(' ')[0]:'a man of the town')+(b.bout&&b.bout.reason?' · '+b.bout.reason:''));
  w.title='The same bout, from the same seed, in the yard';w.onclick=()=>watch(b.watch.seed,b.watch.settings,null);g.append(w);}
 body.append(g);
}

/* ---- TRIALS ---------------------------------------------------------------------------------------------------------- */
const KINDS     ={lists:{label:'The lists',note:'One against one on the ladder, from a farm lad (rung 1) to a master (rung 10). With blunts the judges stop it when a man is hurt; à outrance with sharps, until one goes down. Each fights in his own harness.'},
 gauntlet:{label:'The gauntlet',note:'One man against several, one after another, each stepping in as the last goes down. No rest between: his breath and wounds go with him.'},
 melee:{label:'The mêlée',note:'A side of the household against a band, on the green or in a court. Blunts or sharps.'},
 gap:{label:'The gate',note:'The household holds the castle gate or the causeway against the dead for so many waves, then falls back behind it. Always sharp, and a bite that breaks the skin kills.'}};
const TS     ={kind:'lists',man:null,men:[],rung:3,arms:'blunts',n:3,waves:4,place:'',seed:''};
function trialsTab(){
 const live     =H.men.filter((m     )=>m.state!=='dead');
 if(!live.length){body.append(el('p','hh-sub','Nobody to send.'));return;}
 if(!TS.man||!live.some((m     )=>m.id===TS.man))TS.man=live[0].id;
 const f=el('div','hh-form');
 const sel=(label     ,opts     ,v     ,cb     )=>{const l=el('label');l.append(el('span',null,label));const s=el('select');for(const [k,t] of opts){const o=el('option',null,t);o.value=k;if(String(k)===String(v))o.selected=true;s.append(o);}s.onchange=()=>{cb(s.value);render();};l.append(s);return l;};
 f.append(sel('Trial',Object.entries     (KINDS).map(([k,v])=>[k,v.label]),TS.kind,(v     )=>TS.kind=v));
 const one=TS.kind==='lists'||TS.kind==='gauntlet';
 if(one)f.append(sel('Who',live.map((m     )=>[m.id,(m.knighted?'Sir ':'')+m.name+(SIM.householdHurt(m)?' (hurt)':'')]),TS.man,(v     )=>TS.man=v));
 if(TS.kind!=='gap')f.append(sel(TS.kind==='lists'?'Against':'From rung',RUNGS.slice(1).map((R     ,i     )=>[i+1,(i+1)+' · '+R.label]),TS.rung,(v     )=>TS.rung=+v));
 if(TS.kind!=='gap')f.append(sel('Arms',[['blunts','Blunts (à plaisance)'],['sharps','Sharps (à outrance)']],TS.arms,(v     )=>TS.arms=v));
 if(TS.kind==='gauntlet')f.append(sel('How many',[[2,'Two'],[3,'Three'],[4,'Four'],[5,'Five']],TS.n,(v     )=>TS.n=+v));
 if(TS.kind==='melee')f.append(sel('Their band',[[2,'Two'],[3,'Three'],[4,'Four'],[6,'Six'],[8,'Eight']],TS.n,(v     )=>TS.n=+v),sel('Where',[['green','The village green'],['churchyard','The churchyard'],['court','The castle court']],TS.place||'green',(v     )=>TS.place=v));
 if(TS.kind==='gap')f.append(sel('Waves',[[2,'Two'],[3,'Three'],[4,'Four'],[5,'Five'],[6,'Six'],[8,'Eight']],TS.waves,(v     )=>TS.waves=+v),sel('Where',[['court','The castle gate'],['bridge','The causeway']],TS.place||'court',(v     )=>TS.place=v));
 const sd=el('label');sd.append(el('span',null,'Seed'));const si=el('input');si.type='number';si.placeholder='a new one';si.value=TS.seed;si.oninput=()=>TS.seed=si.value;sd.append(si);f.append(sd);
 body.append(el('p','hh-sub',KINDS[TS.kind].note),f);
 if(!one){body.append(el('div','hh-g','WHO GOES'));const g=el('div');g.style.cssText='display:flex;gap:10px;flex-wrap:wrap';
  if(!TS.men.length)TS.men=live.filter((m     )=>!SIM.householdHurt(m)).map((m     )=>m.id);
  for(const m of live){const l=el('label');l.style.cssText='display:flex;gap:3px;align-items:center';const c=el('input');c.type='checkbox';c.checked=TS.men.includes(m.id);
   c.onchange=()=>{TS.men=c.checked?TS.men.concat(m.id):TS.men.filter((x     )=>x!==m.id);};l.append(c,el('span',null,(m.knighted?'Sir ':'')+m.name+(SIM.householdHurt(m)?' (hurt)':'')));g.append(l);}
  body.append(g);}
 if(TS.kind==='lists'||TS.kind==='gauntlet'){
  body.append(el('div','hh-g',TS.kind==='lists'?'HIS MAN':'THE FIRST OF THEM'));
  const o     =SIM.householdOpponent(H,TS.rung,0);const g=el('div','hh-grid');g.append(manCard(o,{market:true}));body.append(g);}
 const row=el('div');row.style.cssText='display:flex;gap:8px;margin-top:12px;flex-wrap:wrap';
 const T=()=>({kind:TS.kind,men:one?[TS.man]:TS.men.slice(),rung:TS.rung,arms:TS.kind==='gap'?'sharps':TS.arms,n:TS.n,waves:TS.waves,place:TS.place||(TS.kind==='gap'?'court':'green')});
 const go=el('button','hh-go','FIGHT IT · WATCH');go.disabled=busy;go.onclick=()=>fight(T(),true);
 const un=el('button','hh-go','FIGHT IT UNSEEN');un.disabled=busy;un.onclick=()=>fight(T(),false);
 row.append(go,un);body.append(row);
 if(lastTrial)body.append(trialReport(lastTrial));
}
function trialReport(L     ){
 const r=el('div','hh-rep');
 r.append(el('b',null,KINDS[L.T.kind].label+' · '+(L.O.result==='VICTORY'?'won':L.O.result==='DEFEAT'?'lost':'neither')+' · '+L.O.reason));
 for(const d of L.rep.deeds)r.append(el('div','hh-line','+'+d.worth+' renown, '+d.name+': '+d.text));
 for(const l of L.rep.log)r.append(el('div','hh-line hh-warn',l));
 if(L.rep.knighted)for(const id of L.rep.knighted){const m     =H.men.find((x     )=>x.id===id);if(m){const k=el('div','hh-knight');k.append(el('b',null,'Sir '+m.name+', knight.'),el('div',null,m.knighted.by+' dubs him in the yard. His greatest deed: '+m.knighted.deed+' His own harness, made to his measure, and his own arms.'));r.append(k);}}
 if(L.seed!=null){const w=el('button','hh-x','WATCH IT AGAIN');w.title='The same fight from the same seed (the record is not written twice)';w.onclick=()=>watch(L.seed,L.settings,null);r.append(w);}
 return r;
}
function fight(T     ,see     ){
 if(busy)return;
 const settings     =SIM.householdTrialSettings(H,T);if(!settings){status='Nobody to send.';render();return;}
 const seed=+TS.seed||((Math.random()*1e9)|0)+1;
 if(see){pending={T,seed,settings:JSON.parse(JSON.stringify(settings)),id:Math.random()};close();watch(seed,settings,pending);return;}
 busy=true;status='Fighting it out…';render();
 /* Seed 7.1: fought in the battle worker when the page can (battle-link.js), so the page never freezes, with a sketch of
    the fight drawn from the worker's table; with no worker here, on the page in chunks as before (fightHere). */
 const L=window.CinderLink;
 if(L&&!L.why()){fightInWorker(L,T,settings,seed);return;}
 fightHere(T,settings,seed);
}
function fightHere(T     ,settings     ,seed     ){
 const keep=SIM.settings;let s=null,i=0;
 try{SIM.settings=JSON.parse(JSON.stringify(settings));s=new SIM(seed);s.setAutoplay(true);}finally{SIM.settings=keep;}
 const step=()=>{try{for(let k=0;k<300&&!s.result&&i<900*30;k++,i++)s.step(1/30);}catch(e     ){busy=false;status='The fight failed: '+e.message;render();return;}
  if(!s.result&&i<900*30){status='Fighting it out… '+Math.round(s.time)+' s';render();setTimeout(step,0);return;}
  const O=s.householdOutcome(),rep     =SIM.householdTrialApply(H,T,O);save();busy=false;status='';
  lastTrial={T,O,rep,seed,settings};render();};
 setTimeout(step,0);
}
/* The same trial, the same seed and the same 900 s cap, in the worker: the page only draws the sketch and waits. */
function fightInWorker(L     ,T     ,settings     ,seed     ){
 let handle     =null,view     =null,ended=false;
 const box=el('div','hh-rep'),cv=el('canvas'),line=el('div','hh-line');
 cv.width=200;cv.height=140;cv.style.cssText='display:block;width:200px;height:140px;border:1px solid #d6dcd2;border-radius:4px';
 box.style.cssText='display:inline-block;margin-top:8px;padding:6px';box.append(cv,line);
 live$={box};render();
 const finish     =()=>{ended=true;live$=null;if(handle)handle.stop();};
 /* drawn when the worker says it has stepped (at most sixty times a second): an unseen trial runs faster than real time,
    so the newest picture is the one drawn, with no sliding between pictures */
 const draw     =()=>{
  if(ended||!handle||!handle.picture)return;
  const p=handle.picture;p.read(performance.now());p.alpha=1;
  if(p.cur.menRows)view=L.sketch(cv,p,handle.ready,{fit:'men',view});
  line.textContent='Fought in a worker · '+Math.round(Math.max(0,p.cur.time))+' s of the fight';
 };
 const hooks     ={
  stepped:draw,
  result:()=>{handle.ask('householdOutcome').then((O     )=>{finish();const rep     =SIM.householdTrialApply(H,T,O);save();busy=false;status='';
   lastTrial={T,O,rep,seed,settings};render();},(e     )=>{finish();busy=false;status='The fight failed: '+e.message;render();});},
  error:(m     )=>{finish();busy=false;status='The fight failed: '+m.message;render();},
 };
 L.start({settings:JSON.parse(JSON.stringify(settings)),seed,autoplay:true,h:1/30,steps:900*30,clocked:false,onSound:false,sight:false},hooks).then((r     )=>{
  if(!r.handle){live$=null;fightHere(T,settings,seed);return;}   // the worker would not do: on the page, as before
  handle=r.handle;draw();
 });
}
/* into the page: the same settings, the same seed; the trial's outcome is written once, when it ends */
const CAM     ={lists:{dist:9,height:2.4,lookZ:1,fovY:.7},gauntlet:{dist:10,height:2.8,lookZ:1,fovY:.72},spar:{dist:8,height:2.2,lookZ:1,fovY:.7}};
function watch(seed     ,settings     ,P     ){
 close();
 launchOperation(seed,true,JSON.parse(JSON.stringify(settings)));
 try{sim.__hh=P?P.id:null;}catch(e){}
 try{
  const G=window.CinderGL,k=settings.household&&settings.household.kind,u=sim.units.find((x     )=>x.team===0);
  if(sim.hold&&window.CinderHoldUI){CinderHoldUI.rec.view='film';CinderHoldUI.frame();}
  else if(G&&G.available&&u){if(!sim.duelCinema)sim.duelCinema=Object.assign({side:-1},CAM[k]||CAM.lists);if(!G.active)G.setActive(true);G.setPOV(u,'cinema');document.body.classList.add('pov-on');}
 }catch(e){}
}
function poll(){
 try{
  if(pending&&window.sim&&sim.__hh===pending.id&&sim.result&&!pending.done){
   pending.done=true;const O=sim.householdOutcome(),rep     =SIM.householdTrialApply(H,pending.T,O);save();
   lastTrial={T:pending.T,O,rep,seed:pending.seed,settings:pending.settings};showResult(lastTrial);pending=null;
  }
 }catch(e){}
 setTimeout(poll,500);
}
function showResult(L     ){
 resultBox.textContent='';resultBox.append(trialReport(L));
 const b=el('button',null,'THE HOUSEHOLD');b.onclick=()=>{resultBox.style.display='none';tab='trials';open();};
 const c=el('button',null,'CLOSE');c.onclick=()=>{resultBox.style.display='none';};
 resultBox.append(b,c);resultBox.style.display='block';
}

/* ---- THE MARKET, THE BOOK -------------------------------------------------------------------------------------------- */
function marketTab(){
 body.append(el('p','hh-sub','Who is for hire this week. Each is a real person of his trade: his body drawn from the men of the time, his skill the practice his past gave him. The fee is two weeks\' wages; the market changes each week.'));
 const g=el('div','hh-grid');
 for(const m of H.market){const c=manCard(m,{market:true});const row=el('div','hh-plan');
  row.append(el('span','hh-line','Asks '+m.wage+' s. a week; fee '+m.fee+' s.'));
  const b=el('button','hh-go','HIRE');b.disabled=H.men.length>=SIM.householdModel.n.cap||H.purse<m.fee;b.onclick=()=>{const r     =SIM.householdHire(H,m.id);if(r.error)status=r.error;save();render();};
  row.append(b);c.append(row);g.append(c);}
 body.append(g);
}
function bookTab(){
 const kn     =H.men.filter((m     )=>m.knighted).concat(H.fallen.filter((m     )=>m.knighted));
 if(kn.length){body.append(el('div','hh-g','THE KNIGHTS'));const g=el('div','hh-grid');for(const m of kn)g.append(manCard(m,{read:true}));body.append(g);}
 if(H.fallen.length){body.append(el('div','hh-g','THE FALLEN'));const t=el('table');for(const m of H.fallen){const tr=el('tr');tr.append(el('td',null,(m.knighted?'Sir ':'')+m.name),el('td',null,m.tradeLabel),el('td',null,'week '+m.died.week),el('td',null,m.died.how));t.append(tr);}body.append(t);}
 body.append(el('div','hh-g','THE BOOK OF THE HOUSEHOLD'));
 const t=el('table');for(const l of H.log.slice(0,200)){const tr=el('tr');tr.append(el('td',null,'week '+l.week),el('td',null,l.text));t.append(tr);}body.append(t);
}

/* ---- the file -------------------------------------------------------------------------------------------------------- */
function exportFile(){
 if(!H)return;
 const blob=new Blob([JSON.stringify(H,null,1)],{type:'application/json'}),a=document.createElement('a');
 a.href=URL.createObjectURL(blob);a.download=(H.name||'household').replace(/[^a-z0-9]+/gi,'-').toLowerCase()+'-week'+H.week+'.json';
 document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);
}
function importFile(){
 const i=document.createElement('input');i.type='file';i.accept='.json,application/json';
 i.onchange=()=>{const f=i.files&&i.files[0];if(!f)return;const r=new FileReader();
  r.onload=()=>{try{const h=SIM.householdLoad(String(r.result));if(H&&!confirm('Replace '+H.name+' (week '+H.week+') with '+h.name+' (week '+h.week+')?'))return;H=h;save();lastWeek=null;lastTrial=null;status='Loaded '+H.name+'.';render();}
   catch(e     ){status='Not a household file: '+e.message;render();}};r.readAsText(f);};
 i.click();
}

/* Speed 7.3: a trial fought unseen goes to a battle worker; one is got ready while the household is looked over, so
   FIGHT IT UNSEEN does not wait for the worker to load (battle-link.js prewarm; the trial is the same either way). */
function open(){if(!H)load();render();screen.style.display='block';if(window.CinderLink&&CinderLink.prewarm)CinderLink.prewarm();}
function close(){if(screen)screen.style.display='none';}
function boot(){
 build();load();poll();
 const ways=window.CinderPlayHub&&CinderPlayHub.ways;
 if(ways){const g=ways.find((x     )=>x.group==='CLOSE QUARTERS');
  if(g&&!g.items.some((w     )=>w.key==='household'))g.items.unshift({key:'household',title:'The Household',isNew:true,open,
   line:'Fighters you keep, c. 1400: hire them from the market, train them at the pell, in drills, sparring and wrestling, and put them through the lists, the gauntlet, the mêlée and the gate. Death is permanent; knighthood is earned.'});}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.CinderHouseholdUI={open,close,get household(){return H;},set household(h){H=h;save();},runWeeks,fight,watch,render};
})();
