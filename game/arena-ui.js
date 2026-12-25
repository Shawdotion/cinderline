/* GENERATED from src/arena-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The arena's screen and its board (The arena 7.189; arena.ts). Browser only; composition only: it builds a round's
   settings through S.arenaLaunch and launches it as every battle is launched (launchOperation), so a round in the page
   and a round headless with the same spec and seed are the same round, and the loop repeats it (loopSame).

   THE SCREEN: set pieces at a click, and the round to the last detail: the floor (the cell, the hall, the yard), the
   problem on it and what it asks of a man, the match (one against one to one against twenty, a section against a
   section), each side's grade from untrained to elite, what they carry, the light.

   THE BOARD (in the page's own colours, ui.css's tokens, so it reads by day and by night): beside the round, folding into the right-hand column with every mission's tally (clear-view.ts docks a
   panel named *Tally): the problem and what it asks, the clock, the round's firsts (who saw first, at what range, how
   soon he fired), a line a man (his grade, whether he is up, hit or down, when he first saw them, his first round, his
   rounds and his hits), and the tally of every round of this set-up the loop has run. Everything on it is the arena's
   record (arena.ts arena.record), which only reads the battle. */
(function(){
'use strict';
if(typeof document==='undefined'||typeof launchOperation!=='function')return;
const SIM=window.CinderSim&&CinderSim.Simulation;
if(!SIM||!SIM.arenaLaunch||!SIM.arenaFloors)return;
const el=(tag        ,cls         ,text         )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const FL=SIM.arenaFloors,PR=SIM.arenaProblems,GR=SIM.arenaGrades,AM=SIM.arenaArms;
const GRADE_KEYS=['untrained','recruit','regular','veteran','elite'];
const MATCHES=['1:1','1:2','1:3','1:5','1:10','1:20','2:2','2:4','3:3','4:4','5:5','4:8','8:8','12:12'];
const FA=SIM.floorArmsModel,FM=SIM.fallModes||{};   // (Quarters 7.424: what lies on the floor, and when covers go down through it)
const css=`
#arScreen{position:fixed;inset:0;z-index:12000;display:none;overflow:auto;color:#e3e7ea;font:12px/1.45 var(--ui-font,system-ui);
 background-color:#15181b;background-image:linear-gradient(rgba(120,140,160,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(120,140,160,.07) 1px,transparent 1px);background-size:24px 24px}
#arScreen .ar-in{max-width:1120px;margin:0 auto;padding:22px 20px 44px}
#arScreen .ar-head{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;border-bottom:1px solid #2c3338;padding-bottom:12px}
#arScreen h2{margin:0;font:700 20px/1.1 var(--ui-font,system-ui);letter-spacing:.18em}
#arScreen h2 span{color:#d8a634}
#arScreen .ar-sub{margin:6px 0 0;color:#9aa6ae;max-width:760px}
#arScreen .ar-g{margin:18px 0 7px;font:600 10px/1 var(--ui-mono,monospace);letter-spacing:.18em;color:#7d8a93}
#arScreen .ar-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(232px,1fr));gap:8px}
#arScreen .ar-t{display:flex;flex-direction:column;gap:4px;padding:10px 11px;border:1px solid #2f373d;border-radius:5px;background:#1c2125;cursor:pointer;text-align:left;font:inherit;color:inherit;position:relative}
#arScreen .ar-t:hover{border-color:#5a6a75}
#arScreen .ar-t.on{border-color:#d8a634;box-shadow:inset 0 0 0 1px #d8a634}
#arScreen .ar-t b{font-size:12px;letter-spacing:.03em}#arScreen .ar-t p{margin:0;color:#9aa6ae}
#arScreen .ar-t i{font-style:normal;font:600 9px/1.3 var(--ui-mono,monospace);color:#7d8a93;letter-spacing:.08em}
#arScreen .ar-t .ar-dots{position:absolute;right:10px;top:11px;font:9px/1 var(--ui-mono,monospace);letter-spacing:2px;color:#d8a634}
#arScreen .ar-chips{display:flex;flex-wrap:wrap;gap:6px}
#arScreen .ar-mind{font:600 10px/26px system-ui,sans-serif;letter-spacing:.12em;color:#8b969e;margin-right:6px}
#arScreen .ar-c{padding:6px 10px;border:1px solid #2f373d;border-radius:4px;background:#1c2125;color:#cfd6db;cursor:pointer;font:600 11px/1 var(--ui-mono,monospace);letter-spacing:.04em}
#arScreen .ar-c:hover{border-color:#5a6a75}#arScreen .ar-c.on{border-color:#d8a634;color:#fff;background:#2a2416}
#arScreen .ar-sides{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#arScreen .ar-side{padding:10px;border:1px solid #2f373d;border-radius:5px;background:#1a1e22}
#arScreen .ar-side.b{border-left:3px solid #3d7bd9}#arScreen .ar-side.r{border-left:3px solid #d9473d}
#arScreen .ar-side h4{margin:0 0 8px;font:700 10px/1 var(--ui-mono,monospace);letter-spacing:.16em;color:#9aa6ae}
#arScreen .ar-side input{width:58px;margin-left:6px;padding:3px 5px;background:#111417;border:1px solid #2f373d;color:#e3e7ea;font:600 12px var(--ui-mono,monospace);border-radius:3px}
#arScreen .ar-foot{display:flex;gap:12px;align-items:center;justify-content:space-between;margin-top:20px;padding-top:12px;border-top:1px solid #2c3338}
#arScreen .ar-sum{color:#9aa6ae;font:600 11px/1.4 var(--ui-mono,monospace)}
#arScreen button.ar-go{padding:10px 22px;border:0;border-radius:4px;background:#d8a634;color:#15181b;font:800 12px/1 var(--ui-font,system-ui);letter-spacing:.16em;cursor:pointer}
#arScreen button.ar-st{margin-left:auto;padding:10px 16px;border:1px solid #d8a634;border-radius:4px;background:transparent;color:#f2d28a;font:700 11px/1 var(--ui-font,system-ui);letter-spacing:.12em;white-space:nowrap;cursor:pointer}#arScreen button.ar-st:hover{background:#d8a63422}
#arScreen button.ar-x{padding:6px 11px;border:1px solid #3a444b;border-radius:4px;background:transparent;color:#cfd6db;cursor:pointer;font:600 10px/1 var(--ui-font,system-ui);letter-spacing:.1em}
#arenaTally{position:fixed;right:10px;top:64px;z-index:8400;display:none;width:min(440px,46vw);max-height:76vh;overflow:auto;padding:8px 10px;border:1px solid var(--ui-line,#c3cfc8);border-left:3px solid #c8962a;border-radius:6px;
 background:var(--ui-panel,rgba(247,249,248,.94));color:var(--ui-ink,#24343b);font:11px/1.35 var(--ui-font,system-ui)}
#arenaReview{position:fixed;left:10px;top:64px;z-index:8500;display:none;width:min(560px,44vw);max-height:calc(100vh - 80px);overflow:auto;padding:8px 10px 10px;
 border:1px solid #2f373d;border-left:3px solid #c8962a;border-radius:6px;background:rgba(21,24,27,.96);color:#e3e7ea;font:11px/1.35 var(--ui-font,system-ui)}
#arenaReview h3{margin:0 0 6px;display:flex;justify-content:space-between;align-items:center;gap:8px;font:700 11px/1.2 var(--ui-mono,monospace);letter-spacing:.14em}
#arenaReview canvas{display:block;width:100%;height:auto;border-radius:4px;background:#15181b}
#arenaReview button{padding:4px 9px;border:1px solid #3a444b;border-radius:4px;background:#1c2125;color:#cfd6db;cursor:pointer;font:600 9.5px/1 var(--ui-font,system-ui);letter-spacing:.08em}
#arenaReview .ar-rv-row{display:flex;gap:6px;align-items:center;margin-top:6px;font:600 10px/1 var(--ui-mono,monospace)}
#arenaReview .ar-rv-row input{flex:1;min-width:60px}
#arenaReview .ar-rv-key{margin-top:5px;font:600 9.5px/1.35 var(--ui-mono,monospace);color:#7d8a93}
#arenaReview .ar-rv-list{margin-top:5px;max-height:150px;overflow:auto;font:10.5px/1.4 var(--ui-font,system-ui);color:#cfd6db}
#arenaReview .ar-rv-list div{cursor:pointer;padding:1px 3px;border-radius:2px}#arenaReview .ar-rv-list div:hover,#arenaReview .ar-rv-list div.on{background:#2a3036}
#arenaTally h3{margin:0;font:700 11px/1.2 var(--ui-mono,monospace);letter-spacing:.14em;color:var(--ui-ink,#24343b)}
#arenaTally .ar-asks{margin:3px 0 6px;color:var(--ui-ink-2,#4d626b);font-size:10.5px}
#arenaTally .ar-top{display:flex;gap:10px;flex-wrap:wrap;font:600 10px/1.3 var(--ui-mono,monospace);color:var(--ui-ink-2,#4d626b);margin:2px 0 6px}
#arenaTally .ar-top b{color:var(--ui-ink,#24343b)}
#arenaTally .ar-first{margin:0 0 6px;font-size:10.5px;color:var(--ui-ink,#24343b)}
#arenaTally table{width:100%;border-collapse:collapse}
#arenaTally th{font:600 9px/1 var(--ui-mono,monospace);letter-spacing:.08em;color:var(--ui-ink-3,#71858d);text-align:right;padding:3px 3px}
#arenaTally th:nth-child(1){text-align:left}
#arenaTally td{padding:2px 2px;border-top:1px solid var(--ui-line-soft,#dfe6e2);text-align:right;font:600 10px/1.25 var(--ui-mono,monospace)}
#arenaTally td.nm{text-align:left;font:500 11px/1.25 var(--ui-font,system-ui);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:128px}
#arenaTally td.nm small{display:block;margin-left:12px;font:500 9.5px/1.25 var(--ui-font,system-ui);color:var(--ui-ink-3,#71858d);overflow:hidden;text-overflow:ellipsis}
#arenaTally tr.dn td{opacity:.42}#arenaTally tr.ht td.st{color:#b5651d}#arenaTally .ff{color:#c0392b}
#arenaTally i.sw{display:inline-block;width:7px;height:7px;border-radius:2px;margin-right:5px;vertical-align:middle}
#arenaTally .ar-series{margin-top:6px;padding-top:5px;border-top:1px solid var(--ui-line-soft,#dfe6e2);font:600 10px/1.4 var(--ui-mono,monospace);color:var(--ui-ink-2,#4d626b)}
#arenaTally .ar-row{display:flex;gap:6px;margin-top:6px}
#arenaTally button{padding:4px 9px;border:1px solid var(--ui-line,#c3cfc8);border-radius:4px;background:var(--ui-bg,#f3f6f4);color:var(--ui-ink,#24343b);cursor:pointer;font:600 9.5px/1 var(--ui-font,system-ui);letter-spacing:.08em}`;

/* ---- set pieces: rounds worth watching, at a click -------------------------------------------------------------------- */
const PIECES=[
 {t:'First sight',l:'An elite against a man who has never been trained, across the empty cell. Who sees whom, and how soon.',s:{floor:'cell',problem:'open',match:'1:1',tiers:['elite','untrained']}},
 {t:'Equals in the pillars',l:'Two regulars, the same rifle, a forest of columns. Whoever takes the corner wide.',s:{floor:'cell',problem:'pillars',match:'1:1',tiers:['regular','regular']}},
 {t:'One against five',l:'A veteran in the pillars against five recruits. Numbers or skill.',s:{floor:'cell',problem:'pillars',match:'1:5',tiers:['veteran','recruit']}},
 {t:'Clear the house',l:'Four regulars clear the kill house; two of theirs are somewhere inside.',s:{floor:'cell',problem:'house',match:'4:2',tiers:['regular','regular']}},
 {t:'The maze, two and two',l:'Two pairs in the maze, start in opposite corners. Listen.',s:{floor:'cell',problem:'maze',match:'2:2',tiers:['regular','regular']}},
 {t:'The maze with the lights off',l:'One against one in the maze at night. Their eyes, their ears and their nerve.',s:{floor:'cell',problem:'maze',match:'1:1',tiers:['veteran','veteran'],lights:'off'}},
 {t:'Hold the box',l:'Two veterans hold the box in the hall; eight recruits come for it.',s:{floor:'hall',problem:'box',match:'2:8',tiers:['veteran','recruit']}},
 {t:'Run the gauntlet',l:'Four across the hall to the green line, six in the middle to stop them.',s:{floor:'hall',problem:'gauntlet',match:'4:6',tiers:['regular','regular']}},
 {t:'Section against section',l:'Eight a side in the village on the yard. Streets, windows, houses.',s:{floor:'yard',problem:'village',match:'8:8',tiers:['regular','regular']}},
 {t:'One against twenty',l:'An elite somewhere in the village on the hall; twenty recruits come looking for him.',s:{floor:'hall',problem:'village',match:'1:20',tiers:['elite','recruit']}},
 /* (Quarters 7.424) */
 {t:'The quarters',l:'Trees and lit columns in two corners, sandbags and walls in the other two. Half the wood goes down through the floor while they are in it.',s:{floor:'hall',problem:'quarters',match:'8:8',tiers:['regular','regular']}},
 {t:'The scramble',l:'Empty hands. The guns are on the floor, loaded, and there is one for each man.',s:{floor:'cell',problem:'quarters',match:'5:5',tiers:['regular','regular'],arms:'none',scatter:{per:1,mags:'in'}}},
 {t:'Not a round in it',l:'Every man has a rifle and nothing to put in it. The magazines are somewhere on the floor, among others that will not fit it.',s:{floor:'cell',problem:'quarters',match:'5:5',tiers:['regular','regular'],arms:'rifles',scatter:{per:.5,mags:'apart'}}}
];

let screen     =null,board     =null,rv     =null;
const pick     ={floor:'cell',problem:'pillars',match:'1:1',tiers:['regular','regular'],arms:'rifles',lights:'on',falls:'waves',columns:'mixed',scatter:null};
try{Object.assign(pick,JSON.parse(localStorage.getItem('cinderline.arena')       )||{});}catch(e){}
/* (On sight 7.395) each side's mind (mind-marks.ts): an edition of the soldiers' minds, 'new' the newest, 'before' none
   of the marks, and the marks it is fought without. So the newest mind can be put against an older one, or against
   itself less one part, on the same ground from the same start. */
if(!Array.isArray(pick.mind)||pick.mind.length!==2)pick.mind=[{ed:'new',off:[]},{ed:'new',off:[]}];
const mindText=(m     )=>(m&&m.ed||'new')+((m&&m.off)||[]).map((k        )=>' -'+k).join('');
const mindsOf=()=>pick.mind.every((m     )=>(m.ed||'new')==='new'&&!(m.off||[]).length)?null:pick.mind.map(mindText);
const edLabel=(e        )=>{const E=SIM.mindEditions?SIM.mindEditions():[];return e==='new'?'Newest':e==='before'?'Before '+(E[1]||'the marks'):e;};
const save=()=>{try{localStorage.setItem('cinderline.arena',JSON.stringify(pick));}catch(e){}};
const dots=(n        )=>'●'.repeat(n)+'○'.repeat(Math.max(0,5-n));
const vs=(m        )=>m.replace(':',' v ');

function build(){
 const st=el('style');st.textContent=css;document.head.append(st);
 screen=el('div');screen.id='arScreen';
 screen.innerHTML='<div class="ar-in"><div class="ar-head"><div><h2>THE <span>ARENA</span></h2><p class="ar-sub">A training hall where the battle\'s own men are measured. A floor, a problem built to ask one thing of a man, '+
  'and any match on it, each side at its own grade. The round starts at once and, with LOOP on, the next one follows on its own; the board beside it keeps the tally.</p></div>'+
  '<button class="ar-x">CLOSE</button></div><div class="ar-g">SET PIECES</div><div class="ar-grid ar-pieces"></div>'+
  '<div class="ar-g">FLOOR</div><div class="ar-grid ar-floors"></div><div class="ar-g">PROBLEM, BASIC TO INTRICATE</div><div class="ar-grid ar-problems"></div>'+
  '<div class="ar-g">MATCH</div><div class="ar-chips ar-match"></div><div class="ar-g">THE SIDES</div><div class="ar-sides"></div>'+
  '<div class="ar-g">ARMS AND LIGHT</div><div class="ar-chips ar-arms"></div>'+
  '<div class="ar-g">WEAPONS ON THE FLOOR</div><div class="ar-chips ar-lie"></div><div class="ar-more"></div>'+
  '<div class="ar-colbox"><div class="ar-g">THE COLUMNS</div><div class="ar-chips ar-cols"></div></div>'+
  '<div class="ar-fallbox"><div class="ar-g">COVERS GO DOWN THROUGH THE FLOOR</div><div class="ar-chips ar-falls"></div></div>'+
  '<div class="ar-foot"><div class="ar-sum"></div><button class="ar-st" title="Change it before it is fought: its walls, its doors, who is where and what they are told">ON THE SAND TABLE</button><button class="ar-go">START THE ROUND →</button></div></div>';
 document.body.append(screen);
 screen.querySelector('.ar-x').onclick=close;
 screen.querySelector('.ar-go').onclick=()=>go(Object.assign({},pick));
 /* (The sand table 7.406) this floor, problem and match laid out to be changed, or from the board the round that is on */
 const T=(window       ).CinderMaps;
 screen.querySelector('.ar-st').onclick=()=>{close();save();T.open({arena:{floor:pick.floor,problem:pick.problem,match:pick.match,tiers:pick.tiers.slice(),arms:pick.arms,lights:pick.lights,falls:pick.falls,columns:pick.columns,scatter:pick.scatter},seed:1});};
 if(!T)screen.querySelector('.ar-st').remove();
 const pc=screen.querySelector('.ar-pieces');
 for(const p of PIECES){const b=el('button','ar-t');b.innerHTML='<i>'+FL[p.s.floor].label.toUpperCase()+' · '+PR[p.s.problem].label.toUpperCase()+' · '+vs(p.s.match)+'</i><b></b><p></p>';
  b.querySelector('b') .textContent=p.t;b.querySelector('p') .textContent=p.l;b.onclick=()=>go(Object.assign({arms:'rifles',lights:'on',falls:'waves',columns:'mixed',scatter:null},p.s));pc.append(b);}
 /* the board: clear-view.ts frames it as it frames every *Tally (one fold, one close, one drag; registering it again gave
    it a second set, the review). Its button is built once, outside the part redrawn: a button rebuilt under a press
    swallows the click */
 board=el('div');board.id='arenaTally';board.innerHTML='<div class="ar-body"></div><div class="ar-row"><button class="ar-open">THE ARENA…</button><button class="ar-rv-open">REVIEW</button><button class="ar-st" title="This floor on the sand table, to be changed and fought again">SAND TABLE</button></div>';
 document.body.append(board);(board.querySelector('.ar-open')       ).onclick=open;
 if(T)(board.querySelector('.ar-st')       ).onclick=()=>T.open({battle:true});else (board.querySelector('.ar-st')       ).remove();
 /* (The review) its own panel, beside the battle rather than in the board's column, where it would be a scroll */
 rv=el('div');rv.id='arenaReview';
 rv.innerHTML='<h3><span>THE REVIEW</span><button class="ar-rv-x">CLOSE</button></h3><canvas width="840" height="840"></canvas><div class="ar-rv-row"><button class="ar-rv-play">PLAY</button>'+
  '<input type="range" class="ar-rv-t" min="0" max="1" step="0.1" value="0"><span class="ar-rv-tl">0.0 s</span></div>'+
  '<div class="ar-rv-key">TRACKS · SIGHT (DASHED) · ROUNDS (AMBER) · STROKES (BLUE) · HITS (WHITE) · DOWN (CROSS)</div><div class="ar-rv-list"></div>';
 document.body.append(rv);
 reviewWire();
}
function render(){
 const F=FL[pick.floor]||FL.cell;
 if(!PR[pick.problem]||!PR[pick.problem].sizes.includes(F.key))pick.problem=Object.values     (PR).find(p=>p.sizes.includes(F.key)).key;
 const fl=screen.querySelector('.ar-floors');fl.innerHTML='';
 for(const f of Object.values     (FL)){const b=el('button','ar-t'+(f.key===pick.floor?' on':''));b.innerHTML='<i>'+f.L+' × '+f.L+' M</i><b></b><p></p>';
  b.querySelector('b') .textContent=f.label;b.querySelector('p') .textContent=f.note;b.onclick=()=>{pick.floor=f.key;render();};fl.append(b);}
 const pr=screen.querySelector('.ar-problems');pr.innerHTML='';
 for(const p of Object.values     (PR).filter(p=>p.sizes.includes(F.key)).sort((a,b)=>a.grade-b.grade)){
  const b=el('button','ar-t'+(p.key===pick.problem?' on':''));b.innerHTML='<span class="ar-dots">'+dots(p.grade)+'</span><b></b><p></p>';
  b.querySelector('b') .textContent=p.label;b.querySelector('p') .textContent=p.asks;b.onclick=()=>{pick.problem=p.key;render();};pr.append(b);}
 const mt=screen.querySelector('.ar-match');mt.innerHTML='';
 for(const m of MATCHES){const b=el('button','ar-c'+(m===pick.match?' on':''),vs(m));b.onclick=()=>{pick.match=m;render();};mt.append(b);}
 const sd=screen.querySelector('.ar-sides');sd.innerHTML='';
 const [na,nb]=SIM.arenaMatch(pick.match);
 [0,1].forEach(t=>{const box=el('div','ar-side '+(t?'r':'b'));box.innerHTML='<h4>'+(t?'RED · EAST':'BLUE · WEST')+'<label style="float:right">MEN<input type="number" min="1" max="40"></label></h4><div class="ar-chips"></div>';
  const inp=box.querySelector('input')                    ;inp.value=String(t?nb:na);
  inp.onchange=()=>{const v=Math.max(1,Math.min(40,+inp.value||1)),m=SIM.arenaMatch(pick.match);m[t]=v;pick.match=m[0]+':'+m[1];render();};
  const ch=box.querySelector('.ar-chips') ;
  for(const g of GRADE_KEYS){const b=el('button','ar-c'+(pick.tiers[t]===g?' on':''),GR[g].label);b.title=GR[g].note;b.onclick=()=>{pick.tiers=t?[pick.tiers[0],g]:[g,pick.tiers[1]];render();};ch.append(b);}
  /* the mind: an edition, then the marks it has, each one that can be fought without */
  const M=pick.mind[t],eds=['new',...(SIM.mindEditions?SIM.mindEditions():[]).filter((e        )=>e!=='before').slice(0,-1).reverse(),'before'];
  const mh=el('div','ar-chips');mh.style.marginTop='6px';mh.append(el('span','ar-mind','MIND'));
  for(const e of eds){const b=el('button','ar-c'+((M.ed||'new')===e?' on':''),edLabel(e));b.onclick=()=>{M.ed=e;M.off=[];render();};mh.append(b);}
  box.append(mh);
  const marks=Object.values     (SIM.mindMarks||{}).filter((k     )=>M.ed==='new'||M.ed!=='before'&&SIM.mindEditionCmp(k.edition,M.ed)<=0);
  if(marks.length){const mk=el('div','ar-chips');mk.style.marginTop='4px';
   for(const k of marks){const on=!(M.off||[]).includes(k.key),b=el('button','ar-c'+(on?' on':''),(on?'✓ ':'✗ ')+(k.label||k.key));b.title=k.what||'';
    b.onclick=()=>{M.off=on?[...(M.off||[]),k.key]:(M.off||[]).filter((x        )=>x!==k.key);render();};mk.append(b);}
   box.append(mk);}
  sd.append(box);});
 const ar=screen.querySelector('.ar-arms');ar.innerHTML='';
 for(const k of Object.keys(AM)){const b=el('button','ar-c'+(pick.arms===k?' on':''),AM[k].label);b.title=AM[k].note;b.onclick=()=>{pick.arms=k;render();};ar.append(b);}
 for(const [k,l] of [['on','Lights on'],['dim','Dusk'],['off','Lights off']]){const b=el('button','ar-c'+(pick.lights===k?' on':''),l);b.onclick=()=>{pick.lights=k;render();};ar.append(b);}
 /* (Quarters 7.424) weapons on the floor: how many, where their magazines are, and how much of each kind (floor-arms.ts) */
 const li=screen.querySelector('.ar-lie'),mo=screen.querySelector('.ar-more');li.innerHTML='';mo.innerHTML='';
 const T=FA?FA.spec(pick.scatter):null;
 if(FA)for(const [per,l,note] of FA.steps){const b=el('button','ar-c'+((T?T.per:0)===per?' on':''),l);b.title=note;b.onclick=()=>{pick.scatter=per?{per,kinds:T?T.kinds:pick.kinds||{},mags:T?T.mags:'in'}:null;if(T)pick.kinds=T.kinds;render();};li.append(b);}
 if(T){
  const row=(name        )=>{const r=el('div','ar-chips');r.style.marginTop='6px';r.append(el('span','ar-mind',name));mo.append(r);return r;};
  const mr=row('MAGAZINES');for(const k of Object.keys(FA.terms)){const b=el('button','ar-c'+(T.mags===k?' on':''),FA.terms[k].label);b.title=FA.terms[k].note;b.onclick=()=>{pick.scatter={...T,mags:k};render();};mr.append(b);}
  const kr=row('KINDS');for(const k of FA.order){const i=Math.max(0,FA.parts.findIndex((q     )=>q[2]===T.kinds[k])),b=el('button','ar-c'+(T.kinds[k]?' on':''),FA.kinds[k].label+': '+FA.parts[i][1].toLowerCase());
   b.title='Press for many, a few or none: '+(FA.kinds[k].guns||FA.kinds[k].things).map((id        )=>SIM.weaponProfiles[id]?SIM.weaponProfiles[id].name:SIM.meleeObjects[id]?SIM.meleeObjects[id].name:id).join(', ');
   b.onclick=()=>{const kinds={...T.kinds,[k]:FA.parts[(i+1)%3][2]};if(FA.order.some((q        )=>kinds[q])){pick.scatter={...T,kinds};render();}};kr.append(b);}
 }
 /* (Quarters) how high the columns stand (arena.ts S.arenaColumns) */
 const cb=screen.querySelector('.ar-colbox'),cc=screen.querySelector('.ar-cols'),CM=SIM.arenaColumns||{};cb.style.display=PR[pick.problem].columns&&Object.keys(CM).length?'':'none';cc.innerHTML='';
 for(const k of Object.keys(CM)){const b=el('button','ar-c'+((pick.columns||'mixed')===k?' on':''),CM[k].label);b.title=CM[k].note;b.onclick=()=>{pick.columns=k;render();};cc.append(b);}
 const fb=screen.querySelector('.ar-fallbox'),fc=screen.querySelector('.ar-falls');fb.style.display=PR[pick.problem].falls&&Object.keys(FM).length?'':'none';fc.innerHTML='';
 for(const k of Object.keys(FM)){const b=el('button','ar-c'+((pick.falls||'waves')===k?' on':''),FM[k].label);b.title=FM[k].note;b.onclick=()=>{pick.falls=k;render();};fc.append(b);}
 screen.querySelector('.ar-sum').textContent=F.label+' · '+PR[pick.problem].label+' · '+vs(pick.match)+' · '+GR[pick.tiers[0]].label+' against '+GR[pick.tiers[1]].label+' · '+AM[pick.arms].label+(T?' · '+FA.say(T):'')+(pick.lights!=='on'?' · '+(pick.lights==='off'?'lights off':'dusk'):'');
 save();
}
function open(){if(!screen)build();render();screen.style.display='block';}
function close(){if(screen)screen.style.display='none';}
function go(spec     ){
 /* copies: the screen's pick, the set piece and the launched round each keep their own grades. (Quarters 7.424) What a set piece
    does not say is as it comes: with the last round's weapons left in the pick, the screen showed them and the round had none. */
 spec=Object.assign({falls:'waves',columns:'mixed',scatter:null},spec,{tiers:(spec.tiers||['regular','regular']).slice(0,2)});
 close();Object.assign(pick,spec,{tiers:spec.tiers.slice()});save();
 const seed=typeof (window       ).freshSeed==='function'?(window       ).freshSeed():(Math.random()*1e9)>>>0;
 const set=SIM.arenaLaunch(spec),minds=mindsOf();if(minds)set.minds=minds;
 launchOperation(seed,true,set);
}

/* ---- the board ----------------------------------------------------------------------------------------------------------- */
const SERIES     ={key:'',rounds:0,won:[0,0],drawn:0,secs:0,hits:[0,0],shots:[0,0],counted:new WeakSet()};
const mmss=(t        )=>{t=Math.max(0,Math.round(t));return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');};
const sec=(v     )=>v==null?'–':v.toFixed(1);
function tick(){
 const s=(window       ).sim;
 /* (The sand table 7.406) a drawn map's round is the arena's too, whichever of its two ways it is fought (map-doc.ts); the
    one laid out on the table is not being fought at all */
 if(!s||!s.arena||s.scenario!=='arena'&&s.scenario!=='drawn'||s.onTable){if(board)board.style.display='none';if(rv)rv.style.display='none';return;}
 if(rv&&RV.open)rv.style.display='block';
 if(!board)build();
 const A=s.arena,R=s.arenaRecord?s.arenaRecord():A.rec;if(!R)return;
 /* the series: every round of the same set-up the loop runs, counted once each, at its end */
 const mt=(s.minds||[]).map((m     )=>m?m.text:'new');
 const key=JSON.stringify([A.floor,A.problem,A.match,A.tiers,A.arms,A.lights,mt,A.drawn||null,s.scatter||null,A.falls||null,A.columns||null]);
 if(key!==SERIES.key){Object.assign(SERIES,{key,rounds:0,won:[0,0],drawn:0,secs:0,hits:[0,0],shots:[0,0],counted:new WeakSet()});}
 if(s.result&&!SERIES.counted.has(s)){SERIES.counted.add(s);SERIES.rounds++;
  if(A.winner===0||A.winner===1)SERIES.won[A.winner]++;else SERIES.drawn++;SERIES.secs+=A.endedAt!=null?A.endedAt:s.time;
  for(const k in R.men){const m=R.men[k];SERIES.hits[m.team]+=m.hits;SERIES.shots[m.team]+=m.shots;}}
 const F=SIM.arenaFloorOf(A),up=SIM.arenaUp,f=R.first;
 const nm=(id     )=>R.men[id]?R.men[id].name:'?';
 const men=Object.values     (R.men).sort((a,b)=>a.team-b.team||a.id-b.id);
 let html='<h3>'+(A.problem==='drawn'?'':'THE ARENA · '+F.label.toUpperCase()+' · ')+esc(A.label.toUpperCase())+' · '+A.match[0]+' V '+A.match[1]+'</h3><div class="ar-asks"></div>'+
  '<div class="ar-top"><span><b>'+mmss(s.time)+'</b> / '+mmss(s.operationLimit)+'</span><span>'+GR[A.tiers[0]].label.toUpperCase()+(mt.length?' ('+esc(mt[0])+')':'')+' v '+GR[A.tiers[1]].label.toUpperCase()+(mt.length?' ('+esc(mt[1])+')':'')+'</span>'+
  (s.result?'<span><b>'+(s.result==='MEDICAL STOP'?'MEDICAL STOP':A.winner===0?'BLUE WINS':A.winner===1?'RED WINS':'DRAWN')+'</b></span>':A.medical?'<span><b>MEDICAL STOP'+'</b></span>':'')+'</div>';
 html+='<div class="ar-first">'+(f.sight?'First sight: <b>'+esc(nm(f.sight.by))+'</b> at '+f.sight.range+' m, '+f.sight.t.toFixed(1)+' s':'Nobody has seen anybody yet')+
  (f.hit?' · first hit: <b>'+esc(nm(f.hit.by))+'</b> at '+f.hit.t.toFixed(1)+' s':'')+'</div>';
 html+='<table><tr><th></th><th>STATE</th><th title="when he first saw one of them (s)">SAW</th><th title="his first round (s)">1ST</th><th title="rounds fired">RDS</th><th>HITS</th><th title="men he put down">DN</th></tr>';
 for(const m of men){const u=s.unitById?s.unitById(m.id):s.units[m.id],isUp=u&&up(u),hit=m.taken>0;
  html+='<tr class="'+(isUp?(hit?'ht':''):'dn')+'"><td class="nm"><i class="sw" style="background:'+(m.team?'#d9473d':'#3d7bd9')+'"></i>'+esc(m.name)+
   /* (Quarters) with weapons on the floor, what he has to fight with */
   (s.scatter&&s.armsSay&&isUp?'<small title="what he has to fight with">'+esc(s.armsSay(u))+'</small>':'')+'</td>'+
   '<td class="st">'+(isUp?(hit?'HIT':'UP'):'DOWN')+'</td><td>'+sec(m.sightAt)+'</td><td>'+sec(m.shotAt)+'</td><td>'+m.shots+'</td><td>'+m.hits+(m.blows?'+'+m.blows+'b':'')+(m.bursts?'+'+m.bursts+'g':'')+
   /* a hit on his own side: what a test of a man's judgement should show as plainly as his hits */
   (m.ff?' <span class="ff" title="hits on his own side">'+m.ff+'ff</span>':'')+'</td><td>'+m.downs+'</td></tr>';}
 html+='</table>';
 /* (The Lab's sheet) a round under the Lab's protocol: its sheet, man by man, and its incident log */
 const LB=(s       ).hallSheets&&(s       ).hallSheets.lab;
 if(LB&&Object.keys(LB).length){
  const mc=(q     )=>q==null?'-':(q*1e3).toFixed(q<.01?1:0);
  html+='<div class="ar-lab"><b>THE LAB\'S SHEET</b><table><tr><th></th><th title="bursts he fired">BU</th><th title="pulses that reached him">IN</th><th title="charge through his head / his own seizure threshold, mC">HEAD mC</th><th title="seizures">SZ</th><th title="jolts: under his threshold">JT</th><th title="pulses that locked him">LK</th><th>HEART</th><th title="CPR from (s)">CPR</th><th>SHK</th><th title="a beat back (s)">BACK</th></tr>';
  for(const m of men){const w=LB[m.id];if(!w)continue;
   html+='<tr><td class="nm"><i class="sw" style="background:'+(m.team?'#d9473d':'#3d7bd9')+'"></i>'+esc(m.name)+'</td><td>'+w.bursts+'</td><td>'+w.pulses+'</td><td>'+mc(w.qHead)+' / '+mc(w.seize)+'</td><td>'+w.seized+'</td><td>'+w.jolts+'</td><td>'+w.locks+'</td>'+
    '<td>'+(w.arrest?(w.arrest.kind==='vf'?'VF ':'ASYS ')+w.arrest.t.toFixed(0)+'s':w.breath!=null?'APNOEA':'-')+'</td><td>'+(w.cprFrom!=null?w.cprFrom.toFixed(0):'-')+'</td><td>'+(w.shocks||'-')+'</td><td>'+(w.back!=null?w.back.toFixed(0):w.died!=null?'DIED':'-')+'</td></tr>';}
  html+='</table>';
  const inc=(s       ).hallSheets.incidents||[];
  for(const e of inc.slice(-4))html+='<div class="ar-inc">'+e.t.toFixed(0)+' s · '+esc(e.name)+': '+esc(e.what)+(e.log?' <i>('+esc(e.log)+')</i>':'')+'</div>';
  if((s       ).arena&&(s       ).arena.medical)html+='<div class="ar-inc"><b>MEDICAL STOP</b> · the round is over'+(s.result?'':': the physician with him')+'</div>';
  html+='</div>';
 }
 if(SERIES.rounds)html+='<div class="ar-series">ROUNDS '+SERIES.rounds+' · BLUE '+SERIES.won[0]+' · RED '+SERIES.won[1]+' · DRAWN '+SERIES.drawn+' · MEAN '+Math.round(SERIES.secs/SERIES.rounds)+' s<br>'+
  'HITS PER ROUND FIRED · BLUE '+pct(SERIES.hits[0],SERIES.shots[0])+' · RED '+pct(SERIES.hits[1],SERIES.shots[1])+'</div>';
 html=html.replace('<div class="ar-asks"></div>','<div class="ar-asks">'+esc(A.asks)+'</div>');
 const body=board.querySelector('.ar-body');
 /* a fresh body in place of the old: clear-view.ts's frame watches the board's own children, so only a new child carries
    the new heading, folded line and chip to it; the button row is never rebuilt */
 if(body&&(body       )._html!==html){const nb=el('div','ar-body');nb.innerHTML=html;(nb       )._html=html;body.replaceWith(nb);}
 board.style.display='block';
 if(RV.open)reviewTick(s);
}
const pct=(h        ,n        )=>n?Math.round(h/n*100)+'%':'–';
const esc=(t        )=>String(t).replace(/[&<>"]/g,(c        )=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}       )[c]);
setInterval(tick,250);

/* ---- the review ----------------------------------------------------------------------------------------------------------
   (The review) THE ROUND AGAIN FROM ABOVE, drawn from the arena's record alone (arena.ts: the review's samples, each man's
   fire, the hits, the bursts and the downs): the floor and what stands on it (the
   taller, that a man cannot see over, darker), each man's track up to the moment on the slider, where he is then and which
   way he faces, the lines of sight he had then, the rounds, strokes and hits of the two seconds before, and every down so
   far, a cross where he fell, with the battle's own words for it in the list beneath. Drag the slider, press a line of the
   list to go to its moment, or PLAY it at four times. While the slider is at the end it follows the round as it goes. */
const RV     ={open:false,t:0,live:true,playing:false,last:0,listKey:'',sel:-1};
function reviewWire(){
 const q=(c        )=>rv.querySelector(c)       ,ob=board.querySelector('.ar-rv-open')       ;
 const show=(on         )=>{RV.open=on;rv.style.display=on?'block':'none';ob.textContent=on?'CLOSE REVIEW':'REVIEW';RV.listKey='';if(on)reviewTick((window       ).sim);};
 ob.onclick=()=>show(!RV.open);q('.ar-rv-x').onclick=()=>show(false);
 q('.ar-rv-t').oninput=(e     )=>{RV.t=+e.target.value;RV.live=RV.t>=+e.target.max-.05;RV.playing=false;q('.ar-rv-play').textContent='PLAY';reviewTick((window       ).sim);};
 q('.ar-rv-play').onclick=()=>{const s=(window       ).sim;if(!s)return;RV.playing=!RV.playing;q('.ar-rv-play').textContent=RV.playing?'PAUSE':'PLAY';
  if(RV.playing){if(RV.t>=reviewEnd(s)-.05)RV.t=0;RV.live=false;RV.last=performance.now();requestAnimationFrame(reviewPlay);}};
 q('.ar-rv-list').onclick=(e     )=>{const d=e.target.closest('[data-t]');if(!d)return;RV.t=+d.dataset.t;RV.live=false;RV.playing=false;RV.sel=+d.dataset.i;q('.ar-rv-play').textContent='PLAY';RV.listKey='';reviewTick((window       ).sim);};
}
const reviewEnd=(s     )=>s&&s.arena?(s.arena.endedAt!=null?s.arena.endedAt:s.time):0;
function reviewPlay(now        ){
 if(!RV.playing||!RV.open)return;
 const s=(window       ).sim;if(!s||!s.arena){RV.playing=false;return;}
 RV.t=Math.min(reviewEnd(s),RV.t+(now-RV.last)/1e3*4);RV.last=now;
 if(RV.t>=reviewEnd(s)){RV.playing=false;(rv.querySelector('.ar-rv-play')       ).textContent='PLAY';}
 reviewTick(s);
 if(RV.playing)requestAnimationFrame(reviewPlay);
}
function reviewTick(s     ){
 if(!s||!s.arena||!rv)return;
 const R=s.arena.rec;if(!R||!R.review)return;
 const end=reviewEnd(s),sl=rv.querySelector('.ar-rv-t')       ;
 if(RV.live)RV.t=end;
 RV.t=Math.max(0,Math.min(end,RV.t));
 sl.max=String(Math.max(.1,end));sl.value=String(RV.t);
 (rv.querySelector('.ar-rv-tl')       ).textContent=RV.t.toFixed(1)+' s';
 /* the list: the firsts and every down and up, each with the battle's words */
 const L=R.log||[],key=L.length+'|'+(R.first.sight?1:0)+(R.first.hit?1:0)+'|'+RV.sel;
 if(key!==RV.listKey){RV.listKey=key;
  const nm=(id     )=>R.men[id]?R.men[id].name:'?',side=(id     )=>R.men[id]&&R.men[id].team?'red':'blue',items       =[];
  if(R.first.sight)items.push({t:R.first.sight.t,h:'<b>'+esc(nm(R.first.sight.by))+'</b> ('+side(R.first.sight.by)+') sees first, '+esc(nm(R.first.sight.of))+' at '+R.first.sight.range+' m'});
  if(R.first.hit)items.push({t:R.first.hit.t,h:'<b>'+esc(nm(R.first.hit.by))+'</b> ('+side(R.first.hit.by)+') hits first: '+esc(nm(R.first.hit.on))});
  for(const e of L){if(e.k==='down')items.push({t:e.t,h:'<b>'+esc(nm(e.id))+'</b> ('+side(e.id)+') '+(e.dead?'killed':'down')+(e.why?': '+esc(e.why):'')+(e.by!=null?' · by '+esc(nm(e.by))+(R.men[e.by]&&R.men[e.id]&&R.men[e.by].team===R.men[e.id].team?' (his own side)':''):'')});
   else if(e.k==='up')items.push({t:e.t,h:'<b>'+esc(nm(e.id))+'</b> ('+side(e.id)+') up again'});}
  items.sort((a,b)=>a.t-b.t);
  (rv.querySelector('.ar-rv-list')       ).innerHTML=items.map((it,i)=>'<div data-t="'+it.t.toFixed(2)+'" data-i="'+i+'"'+(i===RV.sel?' class="on"':'')+'>'+it.t.toFixed(1)+' s · '+it.h+'</div>').join('')||'<i>Nothing yet.</i>';
 }
 reviewDraw(s);
}
/* where a man was at time t: between the two samples about it */
function reviewAt(Tk          ,t        ,o     ){
 const n=Tk.length/6;if(!n)return null;
 let lo=0,hi=n-1;if(t<=Tk[0]){lo=hi=0;}else if(t>=Tk[(n-1)*6]){lo=hi=n-1;}else{while(hi-lo>1){const m=(lo+hi)>>1;if(Tk[m*6]<=t)lo=m;else hi=m;}}
 const a=lo*6,b=hi*6,f=hi>lo?(t-Tk[a])/(Tk[b]-Tk[a]):0;
 let da=Tk[b+3]-Tk[a+3];da=Math.atan2(Math.sin(da),Math.cos(da));
 o.x=Tk[a+1]+(Tk[b+1]-Tk[a+1])*f;o.y=Tk[a+2]+(Tk[b+2]-Tk[a+2])*f;o.a=Tk[a+3]+da*f;o.st=Tk[a+4];o.p=Tk[a+5];o.i=lo;return o;
}
function reviewDraw(s     ){
 const cv=rv.querySelector('canvas')                     ;if(!cv||!s||!s.arena)return;
 const g=cv.getContext('2d')                            ,W=cv.width,A=s.arena,R=A.rec;if(!R||!R.review)return;
 /* (Which side 7.238) drawn as the battle's maps are, x east to the right and y south down the page, north at the top: it
    had drawn y up the page, so with east to the right the arena was its own mirror image, south at the top */
 const V=R.review,L=A.L||Math.min(s.map.w,s.map.h),pad=16,LX=A.w||L,LY=A.h||L,k=(W-2*pad)/Math.max(LX,LY),x0=(W-LX*k)/2,y0=(W-LY*k)/2,X=(x        )=>x0+x*k,Y=(y        )=>y0+y*k,t=RV.t;
 const BLUE='#4f8fe6',RED='#e2554a',col=(id     )=>R.men[id]&&R.men[id].team?RED:BLUE;
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#15181b';g.fillRect(0,0,W,W);
 g.fillStyle='#1f2428';g.fillRect(X(0),Y(0),LX*k,LY*k);
 g.strokeStyle='rgba(120,140,160,.12)';g.lineWidth=1;g.beginPath();
 const gr=Math.max(LX,LY)>120?10:5;for(let v=gr;v<LX;v+=gr){g.moveTo(X(v),Y(0));g.lineTo(X(v),Y(LY));}for(let v=gr;v<LY;v+=gr){g.moveTo(X(0),Y(v));g.lineTo(X(LX),Y(v));}g.stroke();
 /* the problem's zones and the two start boxes */
 g.setLineDash([6,4]);g.lineWidth=1.5;
 for(const z of A.zones||[]){g.strokeStyle='rgba(216,166,52,.75)';g.strokeRect(X(z.x0),Y(z.y0),(z.x1-z.x0)*k,(z.y1-z.y0)*k);}
 (A.starts||[]).forEach((b     ,i        )=>{g.strokeStyle=i?'rgba(226,85,74,.45)':'rgba(79,143,230,.45)';g.strokeRect(X(b[0]),Y(b[1]),(b[2]-b[0])*k,(b[3]-b[1])*k);});
 g.setLineDash([]);
 /* what stands on the floor: a box a man cannot see over darker than one he can */
 for(const o of s.objects||[]){
  if(!o||o.hp<=0||o.editorRemoved||(o.z||0)>1.2||o.x<-1||o.y<-1||o.x>LX+1||o.y>LY+1)continue;
  g.save();g.translate(X(o.x),Y(o.y));g.rotate(o.yaw||0);
  g.fillStyle=(o.h||0)+(o.z||0)>=1.6?'#6a7680':'#424c54';g.fillRect(-o.w/2*k,-o.d/2*k,o.w*k,o.d*k);g.restore();
 }
 /* each man's track to the moment */
 const P     ={},pos     ={x:0,y:0,a:0,st:0,p:0,i:0};
 for(const id in V.tracks){const Tk=V.tracks[id];if(!Tk.length||Tk[0]>t)continue;
  g.strokeStyle=col(id);g.globalAlpha=.35;g.lineWidth=2;g.beginPath();
  for(let i=0;i<Tk.length&&Tk[i]<=t;i+=6){if(i===0)g.moveTo(X(Tk[1]),Y(Tk[2]));else g.lineTo(X(Tk[i+1]),Y(Tk[i+2]));}
  const p=reviewAt(Tk,t,pos);if(p){g.lineTo(X(p.x),Y(p.y));P[id]={x:p.x,y:p.y,a:p.a,st:p.st,p:p.p};}
  g.stroke();g.globalAlpha=1;}
 /* the lines of sight he had at the moment: the sample of his at or just before it */
 g.setLineDash([5,5]);g.lineWidth=1.2;
 const seenBy     ={};
 for(let i=V.sight.length-1;i>=0;i--){const e=V.sight[i];if(e[0]>t)continue;if(e[0]<t-V.dt-1e-6)break;if(seenBy[e[1]])continue;seenBy[e[1]]=1;
  const a=P[e[1]];if(!a)continue;g.strokeStyle=col(e[1]);g.globalAlpha=.7;
  for(const id of e[2]){const b=P[id];if(!b)continue;g.beginPath();g.moveTo(X(a.x),Y(a.y));g.lineTo(X(b.x),Y(b.y));g.stroke();}}
 g.setLineDash([]);g.globalAlpha=1;
 /* the two seconds before: rounds at their man (amber), strokes along their channels (blue), hits (white) */
 const fade=(t0        )=>Math.max(0,1-(t-t0)/2);
 for(const f of V.fire){if(f[0]>t||f[0]<t-2||f[5]==null)continue;g.strokeStyle='#e8a33a';g.globalAlpha=.85*fade(f[0]);g.lineWidth=1.5;
  g.beginPath();g.moveTo(X(f[3]),Y(f[4]));g.lineTo(X(f[5]),Y(f[6]));g.stroke();}
 for(const r of V.strokes||[]){if(r[0]>t||r[0]<t-2)continue;
  g.strokeStyle='#9fd3ff';g.globalAlpha=fade(r[0]);g.lineWidth=r[3]>=0?2.5:1.5;g.beginPath();g.moveTo(X(r[4]),Y(r[5]));g.lineTo(X(r[6]),Y(r[7]));g.stroke();}
 for(const h of V.hits){if(h[0]>t||h[0]<t-2||h[4]==null)continue;g.strokeStyle=h[8]?'#ff6b5a':'#ffffff';g.globalAlpha=fade(h[0]);g.lineWidth=2;
  g.beginPath();g.moveTo(X(h[4]),Y(h[5]));g.lineTo(X(h[6]),Y(h[7]));g.stroke();g.beginPath();g.arc(X(h[6]),Y(h[7]),4,0,6.283);g.fillStyle=g.strokeStyle;g.fill();}
 g.globalAlpha=1;
 /* every down so far: a cross where he fell */
 for(const e of R.log||[]){if(e.k!=='down'||e.t>t||e.x==null)continue;const x=X(e.x),y=Y(e.y);
  g.strokeStyle=col(e.id);g.lineWidth=3;g.beginPath();g.moveTo(x-7,y-7);g.lineTo(x+7,y+7);g.moveTo(x+7,y-7);g.lineTo(x-7,y+7);g.stroke();}
 /* the men at the moment: up a filled disc with his facing, hit a ring round it, down hollow */
 g.font='600 18px system-ui';g.textAlign='left';
 for(const id in P){const p=P[id],x=X(p.x),y=Y(p.y),c=col(id);
  if(p.st>=2){g.strokeStyle=c;g.lineWidth=2;g.beginPath();g.arc(x,y,7,0,6.283);g.stroke();continue;}
  g.fillStyle=c;g.beginPath();if(p.p===2)g.ellipse(x,y,10,5,p.a,0,6.283);else g.arc(x,y,p.p===1?6:8,0,6.283);g.fill();
  if(p.st===1){g.strokeStyle='#e8a33a';g.lineWidth=2;g.beginPath();g.arc(x,y,11,0,6.283);g.stroke();}
  g.strokeStyle='#ffffff';g.lineWidth=2.5;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(p.a)*16,y+Math.sin(p.a)*16);g.stroke();
  const nm=R.men[id]?String(R.men[id].name).split(' ').pop():'';g.fillStyle='rgba(227,231,234,.85)';g.fillText(nm          ,x+10,y-10);}
 g.fillStyle='rgba(227,231,234,.9)';g.font='600 20px system-ui';g.fillText(t.toFixed(1)+' s',pad+4,W-pad-6);
}

/* ---- the floor, drawn as the ground ----------------------------------------------------------------------------------
   The arena's floor is the battle's own ground (arena.ts sim.floors makes it hard underfoot), drawn as the hall's floor:
   its colour on the district's picture and its kind on the ground's (ground-kind.ts: 18 the courts' sealed floor, 19 the
   yard's concrete pad), which the terrain's shader draws with its grid (gl-core.ts groundKind). Laid over the ground as a
   plate it hid the blood, the scorch and the men's shadows, and a prone man was half under it (the review). The ground
   beyond the map keeps its own colour and kind (gl-world.ts
   kindBeyond leaves the hall's floors out). Painted after whatever painted the ground before, as the place painters are. */
if(typeof rebuildDistrict==='function'){
 const previous=rebuildDistrict;
 rebuildDistrict=function(         ){
  previous.apply(this,arguments       );
  const s=(window       ).sim,GK=(window       ).CinderGroundKind;
  if(!s||!s.arena||s.scenario!=='arena'||s.arena.floorRec||typeof districtTexture==='undefined'||!districtTexture)return;   // (a drawn map on open ground has its own: map-shelf.ts)
  /* the kind over the whole map, to its edge, where the arena's walls stand outside it (gl-world.ts kindBeyond leaves the
     hall's floors out of what it carries past the map); the district's colour is left as it was, since the kind draws the
     floor in its own colour and the picture's coarse levels carried a painted floor out to the horizon */
  /* (The hall floor) the floor's own square: with its gallery staffed the map runs on north of it, and that is apron */
  if(GK&&GK.on){GK.rect(0,0,s.arena.w||s.arena.L||s.map.w,s.arena.h||s.arena.L||s.map.h,s.arena.floorKind||'sealed');GK.active=true;}
 };
}
(window       ).CinderArena={open,close,go,pieces:PIECES,review:RV,reviewDraw,reviewTick};
})();
