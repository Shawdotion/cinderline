/* GENERATED from src/muster-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The lines 7.26 — THE LINES, a small board at the base, folded away until it is asked for.

   What the battalion is doing now (up, asleep, on guard, at a meal, at the range), the armoury's book (weapons in the
   racks and out on men) and the range (whether its red flags are flying, the detail on it and what it is doing).
   Read from the battle's own reports and records once a second while the board is open; nothing when it is folded,
   so the battle keeps the screen. It sits beside THE TOWER's tab and opens beside its board, never over it.

   Presentation only: it reads and changes nothing. */
(function(){
'use strict';
if(typeof document==='undefined')return;
const el=(tag     ,cls      ,text      )=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;};
const live=()=>(window.sim&&sim.place&&sim.place.lines&&sim.battalion)?sim:null;

const css=document.createElement('style');
css.textContent=`
#linesBoard{position:fixed;left:14px;bottom:86px;z-index:38;width:268px;max-height:50vh;overflow:auto;display:none;
 background:var(--ui-panel,#f7f9f6f2);border:1px solid var(--ui-line,#c3cfc8);border-radius:6px;box-shadow:var(--ui-shadow);
 padding:8px 10px;color:var(--ui-ink,#2f3f45);font:11px/1.35 var(--ui-font,system-ui)}
#linesBoard.on{display:block}
#linesBoard h3{margin:7px 0 2px;font:600 9.5px/1.2 var(--ui-font);letter-spacing:.14em;color:var(--ui-ink-3,#71858d);text-transform:uppercase}
#linesBoard .ln-top{font:600 11px/1.3 var(--ui-mono,monospace);letter-spacing:.03em}
#linesBoard .ln-row{display:flex;justify-content:space-between;gap:6px;font:10.5px/1.45 var(--ui-mono,monospace)}
#linesBoard .ln-row i{font-style:normal;color:var(--ui-ink-3,#71858d)}
#linesBoard .ln-red{color:var(--ui-bad,#9d4b3c);font-weight:600}
#linesBoardTab{position:fixed;left:126px;bottom:56px;z-index:38;display:none;font:600 9.5px/1 var(--ui-font,system-ui);letter-spacing:.08em;
 padding:6px 9px;border-radius:4px;border:1px solid var(--ui-line,#c3cfc8);background:var(--ui-panel,#f7f9f6f2);color:var(--ui-ink,#2f3f45);cursor:pointer}
#linesBoardTab.on{display:block}
`;
document.head.append(css);

const board=el('div');board.id='linesBoard';
const tab=el('button',null,'THE LINES  ▸');tab.id='linesBoardTab';
tab.title='The battalion\'s lines: who is up, asleep, on guard, at a meal or on the range; the armoury\'s racks; the range.';
const top=el('div','ln-top'),men=el('div'),arms=el('div'),range=el('div');
board.append(top,el('h3',null,'The battalion'),men,el('h3',null,'The armoury'),arms,el('h3',null,'The range'),range);
document.body.append(board,tab);
const state={open:false};
tab.onclick=()=>{state.open=!state.open;paint();};
if(window.CinderPanels&&CinderPanels.register)CinderPanels.register({id:'linesBoard',el:board,label:'The lines'});

const row=(k     ,v     ,cls      )=>{const r=el('div','ln-row'+(cls?' '+cls:''));r.append(el('i',null,k),el('span',null,String(v)));return r;};
function sum(doing     ,prefix     ){let n=0;for(const k in doing)if(k.startsWith(prefix))n+=doing[k];return n;}

function paint(){
 const s=live();
 tab.classList.toggle('on',!!s);
 board.classList.toggle('on',!!s&&state.open);
 tab.textContent=state.open?'THE LINES  ▾':'THE LINES  ▸';
 if(!s||!state.open)return;
 /* beside THE TOWER's board when that is open too */
 const air=document.getElementById('airBoard');
 board.style.left=air&&air.classList.contains('on')?'314px':'14px';
 const B=s.battalionReport?s.battalionReport():null,Rg=s.range,D=Rg&&Rg.detail,AR=s.armoury;
 const atRange=Rg?(D?D.men.filter((M     )=>!M.out).length:0)+(Rg.party?Rg.party.length:0):0;
 top.textContent=(B?B.clock:'')+' · '+(s.battalion.people?Object.keys(s.battalion.people).length:0)+' on the roll';
 men.replaceChildren();
 if(B){
  men.append(row('up',B.up+(B.walking?' ('+B.walking+' on the move)':'')),row('asleep',B.asleep),
   row('on guard',sum(B.doing,'guard:')),row('at a meal',sum(B.doing,'meal:')),row('at the range',atRange));
  if(B.down&&B.down.length)men.append(row('down',B.down.length,'ln-red'));
 }
 arms.replaceChildren();
 if(AR&&AR.counts){const c=AR.counts;
  arms.append(row('in the racks',c.in),row('out on men',c.out),row('issued / handed in',c.issues+' / '+c.handIns));
  if(c.refused||c.absent)arms.append(row('refused / absent',c.refused+' / '+c.absent));
 }else arms.append(row('book','not opened'));
 range.replaceChildren();
 if(!Rg)range.append(row('range','not opened'));
 else{
  range.append(row('red flags',Rg.red?'FLYING':'down',Rg.red?'ln-red':''));
  if(D)range.append(row('detail '+D.id,(D.practice&&D.practice.key||'')+' · '+String(D.state||'').toLowerCase()+(D.serial&&D.serial.dist?' · '+D.serial.dist+' m':'')),
   row('on the point',D.men.filter((M     )=>!M.out).length));
  if(Rg.queue&&Rg.queue.length)range.append(row('waiting',Rg.queue.length));
  if(Rg.halted)range.append(row('last halted',Rg.halted.why||'','ln-red'));
 }
}
setInterval(()=>{try{paint();}catch(e){}},1000);
window.CinderLinesUI={paint,open:(v     )=>{state.open=v!==false;paint();}};
})();
