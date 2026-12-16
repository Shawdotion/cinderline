/* GENERATED from src/command-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Command interface 1.0 — controls you can read.

   The old surface was six buttons with one-word labels and a hint line that only told you to
   click something. Nothing said what "flank" did differently from "move", nothing said what a
   click would cost, and there was no way at all to give the orders a commander actually gives:
   a shape, a posture for the whole company, a rake across a frontage.

   This replaces it with four strips, in the order a commander thinks:

     STANCE     — how the whole side fights. One click, applies to everybody, changeable at any
                  moment. This is the control that was missing entirely.
     ORDERS     — what the selected men do. Each button carries the sentence that describes it,
                  shown the moment you hover or select it, taken from the simulation's own order
                  catalogue so it cannot drift out of date.
     FORMATION  — what shape they do it in, including raking a frontage.
     SELECTION  — who you are talking to, and what they are doing.

   And the interaction itself: RIGHT-CLICK IS A SMART ORDER. The simulation reads what is under
   the cursor and decides whether you meant move, engage, take cover or mount up, and says which
   in the hint line. That removes the mode-first friction for the nine orders out of ten that are
   obvious, and leaves the explicit buttons for the ones that are not. */
(function(){
if(typeof document==='undefined')return;
const S=CinderSim.Simulation;

const q=(s     )=>document.querySelector(s);
const el=(tag     ,cls      ,text      )=>{const e=document.createElement(tag);if(cls)e.className=cls;
 if(text!=null)e.textContent=text;return e;};

const host=q('.commands');
if(!host)return;

/* ---- styles --------------------------------------------------------------------------------- */
const css=document.createElement('style');
css.textContent=`
.cmd-strip{display:flex;gap:4px;align-items:center;flex-wrap:wrap;margin:2px 0}
.cmd-strip>.cmd-tag{font:600 8px/1 ui-monospace,monospace;letter-spacing:.14em;opacity:.55;
 width:52px;flex:none;text-transform:uppercase}
.cmd-btn{font:600 9px/1.25 ui-monospace,monospace;letter-spacing:.06em;padding:5px 7px;
 border:1px solid #6d7a6a55;background:#1e2b2a99;color:#cfe0c8;border-radius:3px;cursor:pointer;
 text-transform:uppercase;white-space:nowrap}
.cmd-btn:hover{background:#2d3f3a;border-color:#9ab08f}
.cmd-btn.on{background:#5d7a4f;border-color:#bfd6ac;color:#f2f7ec}
.cmd-btn kbd{font:inherit;opacity:.5;margin-left:4px}
.cmd-btn.warn.on{background:#7a4f4f;border-color:#d6acac}
.cmd-says{font:400 10px/1.35 ui-sans-serif,system-ui;color:#cbd8c2;opacity:.9;
 min-height:26px;padding:3px 0 1px;max-width:640px}
.cmd-says b{color:#e8f0df}
.cmd-meta{font:600 8px/1 ui-monospace,monospace;letter-spacing:.1em;opacity:.55;margin-left:6px}
#cmdHelp{position:fixed;inset:0;background:#0d1616ee;z-index:640;display:none;overflow:auto;
 padding:32px}
#cmdHelp.on{display:block}
#cmdHelp .sheet{max-width:860px;margin:0 auto;background:#16211f;border:1px solid #47564a;
 border-radius:6px;padding:22px 26px;color:#d4e0cb;font:400 13px/1.55 ui-sans-serif,system-ui}
#cmdHelp h2{font:600 15px/1.2 ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;
 margin:0 0 4px}
#cmdHelp h3{font:600 10px/1 ui-monospace,monospace;letter-spacing:.16em;text-transform:uppercase;
 opacity:.6;margin:20px 0 6px;border-top:1px solid #38473c;padding-top:12px}
#cmdHelp table{width:100%;border-collapse:collapse}
#cmdHelp td{padding:3px 8px 3px 0;vertical-align:top}
#cmdHelp td.k{width:130px;font:600 11px/1.4 ui-monospace,monospace;color:#b7d0a6;white-space:nowrap}
#cmdHelp .close{float:right;cursor:pointer;background:none;border:1px solid #5b6b58;color:#cfe0c8;
 font:600 9px/1 ui-monospace,monospace;letter-spacing:.1em;padding:6px 10px;border-radius:3px}`;
document.head.append(css);

/* ---- the strips ------------------------------------------------------------------------------ */
const old=host.querySelector('.command-buttons');
if(old)old.style.display='none';

const panel=el('div','cmd-panel');
const says=el('div','cmd-says');
const strips     ={};
function strip(tag     ){
 const row=el('div','cmd-strip');
 row.append(el('span','cmd-tag',tag));
 panel.append(row);
 return row;
}
strips.reins=strip('Reins');
strips.stance=strip('Stance');
strips.order=strip('Order');
strips.form=strip('Shape');
panel.append(says);
host.append(panel);

/* Current explicit order mode. `null` means "no mode": a left click selects, a right click gives
   the smart order. That is the default and it is what most of a battle should be spent in. */
let mode     =null;
let hoverText     =null;

/* A confirmation of what you just ordered has to stay up long enough to read. The idle
   refresh below runs every nine-tenths of a second and was wiping it almost immediately, so an
   order you gave told you nothing about what it did. */
let stickUntil=0;
function tell(html     ,stick      ){says.innerHTML=html;if(stick)stickUntil=performance.now()+stick;}
function describe(force      ){
 if(!force&&performance.now()<stickUntil)return;
 if(hoverText)return tell(hoverText);
 const stance=sim.stanceOf?sim.stanceOf(0):null;
 const n=(typeof selected!=='undefined'?selected:[]).length;
 if(mode){
  const spec=S.orderCatalog[mode];
  tell('<b>'+spec.label.toUpperCase()+'</b> — '+spec.hint+
   ' <span class="cmd-meta">click the ground · esc to cancel</span>');
 }else{
  tell('<b>'+(stance?stance.label:'Balanced')+'</b> — '+(stance?stance.note:'')+
   ' <span class="cmd-meta">'+n+' selected · '+reinsSays()+' · ? for controls</span>');
 }
}

/* ---- the reins ---------------------------------------------------------------------------------

   Who is fighting each section: its own commander, or you. This is the control that was
   missing entirely — the choice used to be all-or-nothing and it was made once, on the setup
   screen, by picking observe or command. */
function selectedSections(){
 const ids=typeof selected!=='undefined'?selected:[];
 return [...new Set(ids.map((id     )=>sim.entity?.(id)).filter((u     )=>u&&u.squad&&ours(u.team)).map((u     )=>u.squad))];
}
/* (7.380) a section's side: red's sections are the player's to take too, when he holds red */
function teamOfSection(k     ){const s=(sim.squads||[]).find((q     )=>q.key===k);return s?s.team:0;}
function reinsSays(){
 const report=sim.reinsReport?sim.reinsReport('held'):[];
 const auto=report.filter((r     )=>r.reins==='auto');
 const obeying=report.filter((r     )=>r.obeying>0);
 if(!report.length)return '';
 return auto.length+' of '+report.length+' sections fighting themselves'+
  (obeying.length?', '+obeying.length+' still on your orders':'');
}
for(const [label,value,hint] of [
 ['AUTO','auto','Hand the selected sections to their own commanders. They fight using reports, '+
  'bounds, cover and the stance, exactly as the enemy does. An order you give them afterwards is '+
  'obeyed and then handed back.'],
 ['MINE','player','Take the selected sections. Nothing in them moves unless you say so.']
]){
 const b=el('button','cmd-btn',label);
 b.dataset.reins=value;
 b.title=hint;
 b.onmouseenter=()=>{hoverText='<b>REINS &middot; '+label+'</b> — '+hint;describe(true);};
 b.onmouseleave=()=>{hoverText=null;describe(true);};
 b.onclick=()=>{
  const keys=selectedSections();
  if(!keys.length){tell('<b>NOBODY SELECTED</b> — select men from the sections you want to hand over.',4000);return;}
  sim.setReins(keys,value);
  tell('<b>'+(value==='auto'?'RELEASED':'TAKEN')+'</b> — '+keys.join(', ')+
   '. <span class="cmd-meta">'+reinsSays()+'</span>',5000);
  refresh(true);
 };
 strips.reins.append(b);
}
{
 const b=el('button','cmd-btn','COMPANY');
 b.title='Hand the WHOLE company to its own commanders, or take all of it back. Sections that '+
  'arrive later follow whichever you chose.';
 b.onmouseenter=()=>{hoverText='<b>REINS &middot; COMPANY</b> — '+b.title;describe(true);};
 b.onmouseleave=()=>{hoverText=null;describe(true);};
 b.onclick=()=>{
  const all=(sim.reinsReport?sim.reinsReport('held'):[]).every((r     )=>r.reins==='auto');
  sim.setAllReins(all?'player':'auto','held');
  tell('<b>'+(all?'COMPANY TAKEN':'COMPANY RELEASED')+'</b> — '+
   (all?'every section is yours; nothing moves unless you say so.'
      :'every section is fighting under its own commander. Order any of them at any time.'),5500);
  refresh(true);
 };
 strips.reins.append(b);
}

/* ---- stance ---------------------------------------------------------------------------------- */
for(const key of ['balanced','aggressive','hold','defensive','concentrate','dispersed','withdraw']){
 const spec=S.stances[key];
 if(!spec)continue;
 const b=el('button','cmd-btn'+(key==='withdraw'?' warn':''),spec.short);
 b.dataset.stance=key;
 b.title=spec.label+' — '+spec.note;
 b.onmouseenter=()=>{hoverText='<b>'+spec.label.toUpperCase()+'</b> — '+spec.detail;describe(true);};
 b.onmouseleave=()=>{hoverText=null;describe(true);};
 b.onclick=()=>{
  sim.setStance(0,key);
  /* The withdrawal is the one stance that answers a question rather than just setting levers,
     so it reports the answer: who can be carried out and who is going on foot. */
  if(key==='withdraw'&&sim.withdrawalMeans){
   const m=sim.withdrawalMeans(0);
   tell('<b>WITHDRAWAL</b> — '+sim.withdrawalNote(m),8000);
   refresh(true);
   return;
  }
  refresh();
 };
 strips.stance.append(b);
}

/* ---- orders ---------------------------------------------------------------------------------- */
/* Forcing. By default a man puts his own survival first: under fire that would pin him he goes to
   ground and gets on with the order when it eases. A forced order is the commander saying this
   matters more than that — the men keep going through the fire, and some of them will not come
   back from it. The toggle forces every order until it is switched off; holding Alt or Ctrl while
   clicking forces that one order. */
let force=false;
function forced(e     ){return force||!!(e&&(e.altKey||e.ctrlKey));}
const forceBtn=el('button','cmd-btn warn');
forceBtn.innerHTML='FORCE<kbd>L</kbd>';
forceBtn.title='Force orders: the men carry them out through fire that would otherwise put them down. Hold Alt or Ctrl while clicking to force a single order.';
forceBtn.onmouseenter=()=>{hoverText='<b>FORCE</b> — '+forceBtn.title+' <b>It costs men.</b>';describe(true);};
forceBtn.onmouseleave=()=>{hoverText=null;describe(true);};
forceBtn.onclick=()=>{force=!force;refresh();tell(force?'<b>FORCED ORDERS</b> — the next orders are carried out whatever the fire. Click again to go back to safety first.':'<b>SAFETY FIRST</b> — men go to ground under fire and carry on when it eases.',4000);};
for(const key of ['move','rush','assault','flank','suppress','cover','hold','withdraw','escort','mount','dismount']){
 const spec=S.orderCatalog[key];
 if(!spec)continue;
 const b=el('button','cmd-btn');
 b.innerHTML=spec.short+'<kbd>'+spec.key_+'</kbd>';
 b.dataset.order=key;
 b.title=spec.hint;
 b.onmouseenter=()=>{hoverText='<b>'+spec.label.toUpperCase()+'</b> — '+spec.hint;describe(true);};
 b.onmouseleave=()=>{hoverText=null;describe(true);};
 b.onclick=(e     )=>pick(key,e);
 strips.order.append(b);
}
strips.order.append(forceBtn);

/* ---- formations ------------------------------------------------------------------------------ */
let formation     =null;
for(const key of ['line','rake','wedge','column','echelon','stagger']){
 const spec=S.formations[key];
 if(!spec)continue;
 const b=el('button','cmd-btn'+(key==='rake'?' warn':''),spec.short);
 b.dataset.form=key;
 b.title=spec.note;
 b.onmouseenter=()=>{hoverText='<b>'+spec.label.toUpperCase()+'</b> — '+spec.note+
  (key==='rake'?' <b>It uses a great deal of ammunition.</b>':'');describe(true);};
 b.onmouseleave=()=>{hoverText=null;describe(true);};
 b.onclick=()=>{formation=formation===key?null:key;mode=formation?'formation':null;refresh();};
 strips.form.append(b);
}
const clear=el('button','cmd-btn','FREE');
clear.title='Break formation: everybody reverts to ordinary movement.';
clear.onclick=()=>{sim.clearFormation?.(selected);formation=null;mode=null;refresh();};
strips.form.append(clear);

function pick(key     ,e      ){
 const spec=S.orderCatalog[key];
 /* Debussing is addressed to a VEHICLE rather than to men, so it does not go through the group
    order path at all: whatever is selected, work out which vehicles it means — one that is
    itself selected, or the one the selected men are riding in — and empty those. */
 if(key==='dismount'){
  const ids=typeof selected!=='undefined'?selected:[];
  const wanted=new Set();
  for(const id of ids){
   const e=sim.entity(id);
   if(e&&e.vehicle)wanted.add(e.id);
   else if(e&&e.mounted)wanted.add(e.mounted);
  }
  /* Nothing selected that is in or is a vehicle: the nearest friendly one with people in it. */
  if(!wanted.size)for(const v of sim.vehicles||[])
   if(ours(v.team)&&(v.occupants||[]).some((o     )=>!o.dismounted&&o.passenger))wanted.add(v.id);
  let out=0,said=null;
  for(const id of wanted){const r=sim.debus(id,'Debussing');if(r.men)out+=r.men;else said=r.error;}
  tell(out?'<b>OUT, BOTH SIDES</b> <span class="cmd-meta">'+out+' men</span>'
   :'<b>NO</b> — '+(said||'nobody aboard anything.'),4000);
  mode=null;formation=null;refresh(true);
  if(typeof sync==='function')sync();
  return;
 }
 if(spec&&spec.instant){
  const r=sim.groupOrder(selected,key,null,{force:forced(e)});
  tell('<b>'+(r.said||'').toUpperCase()+'</b>'+(r.error?' — '+r.error:'')+(r.note?' '+r.note:''),4000);
  mode=null;formation=null;refresh(true);
  if(typeof sync==='function')sync();
  return;
 }
 mode=mode===key?null:key;
 formation=null;
 refresh();
}

function refresh(keepSays      ){
 const sections=selectedSections();
 const held=sections.map(k=>sim.reinsOf?sim.reinsOf(k,teamOfSection(k)):'player');
 for(const b of panel.querySelectorAll('[data-reins]'))
  b.classList.toggle('on',held.length>0&&held.every(v=>v===b.dataset.reins));
 for(const b of panel.querySelectorAll('[data-stance]'))
  b.classList.toggle('on',(sim.stances||{})[0]===b.dataset.stance);
 for(const b of panel.querySelectorAll('[data-order]'))
  b.classList.toggle('on',mode===b.dataset.order);
 for(const b of panel.querySelectorAll('[data-form]'))
  b.classList.toggle('on',formation===b.dataset.form);
 forceBtn.classList.toggle('on',force);
 if(!keepSays)describe();
}

/* ---- the canvas ------------------------------------------------------------------------------

   Capture phase, so this runs before game.js's own handler and can take the click when it is one
   of ours. A left click with no mode set still selects, which is what game.js does and what
   everybody expects. */
const canvas=q('#battlefield');
let down     =null;
if(canvas){
 canvas.addEventListener('pointerdown',(e     )=>{
  down={x:e.clientX,y:e.clientY,button:e.button,at:performance.now()};
 },true);

 canvas.addEventListener('pointerup',(e     )=>{
  if(!down||typeof unproject!=='function')return;
  const moved=Math.hypot(e.clientX-down.x,e.clientY-down.y);
  const world=unproject(e.clientX,e.clientY);
  const inside=world.x>1&&world.y>1&&world.x<(sim.map?.w||50)-1&&world.y<(sim.map?.h||40)-1;
  const ids=typeof selected!=='undefined'?selected:[];
  down=null;
  if(!inside||!ids.length)return;

  /* A drag from a destination sets the axis the shape faces: press where you want them, drag
     the way you want them pointing. Only formations use it; everything else ignores it. */
  const dragged=moved>14;

  if(e.button===0&&mode==='mount'){
   /* Which vehicle he meant: the nearest friendly one with seats to where he clicked. */
   const v=(sim.vehicles||[]).filter((x     )=>!x.team&&x.hp>0&&!x.editorRemoved&&
    (sim.vehicleClass(x).seats||0)>0)
    .map((x     )=>({x,d:Math.hypot(x.x-world.x,x.y-world.y)}))
    .sort((a     ,b     )=>a.d-b.d)[0];
   const r=v&&v.d<9?sim.mountUp(ids,v.x.id):{error:'No vehicle with seats near that point.'};
   tell(r.error?'<b>NO</b> — '+r.error
    :'<b>GET IN</b> <span class="cmd-meta">'+r.men+' men</span>'+(r.note?' '+r.note:''),5000);
   e.stopImmediatePropagation();e.preventDefault();
   if(!e.shiftKey)mode=null;
   refresh(true);
   if(typeof sync==='function')sync();
   return;
  }

  if(e.button===0&&(mode||formation)){
   let result=null;
   if(formation){
    const err=sim.formationOrder(ids,formation,world);
    result=err?{error:err}:{said:S.formations[formation].note};
   }else{
    result=sim.groupOrder(ids,mode,world,{force:forced(e)});
   }
   tell(result.error?'<b>NO</b> — '+result.error
    :'<b>'+String(result.said||'').toUpperCase()+'</b>'+
     (result.note?' '+result.note:'')+
     (result.men?' <span class="cmd-meta">'+result.men+' men</span>':''),5000);
   e.stopImmediatePropagation();
   e.preventDefault();
   if(!e.shiftKey){mode=null;formation=null;}
   refresh(true);
   if(typeof sync==='function')sync();
   return;
  }

  if(e.button===2){
   /* The smart order. What the click means is decided by what is under it, and the hint line
      says which reading was taken so the player learns the rule rather than guessing at it. */
   const read=sim.readClick(ids,world);
   let result;
   if(read.kind==='mount'&&sim.mountUp)result=sim.mountUp(ids,read.vehicle);
   else result=sim.groupOrder(ids,read.kind,read.at||world,{force:forced(e),threat:read.target?
    {x:(read.at||world).x,y:(read.at||world).y,time:sim.time}:null});
   /* The order's own words and the reading are often the same sentence — "Move there." and
      "Moving there." — and printing both read like a stutter. Show the reading, which is the
      part that teaches the player the rule, and the order only when it adds something. */
   const said=String(result.said||read.kind);
   const same=said.replace(/[.\s]/g,'').toLowerCase().slice(0,6)===
    read.why.replace(/[.\s]/g,'').toLowerCase().slice(0,6);
   tell('<b>'+read.why+'</b>'+(same?'':' <span class="cmd-meta">'+said.toUpperCase()+'</span>')+
    (result.note?' '+result.note:''),5000);
   e.stopImmediatePropagation();
   e.preventDefault();
   refresh(true);
   if(typeof sync==='function')sync();
  }
 },true);
}

/* ---- keys ------------------------------------------------------------------------------------ */
addEventListener('keydown',(e     )=>{
 if(e.target .matches('input,select,textarea'))return;
 if(e.repeat)return;
 /* Looking through a man's eyes (pov.js), the keys are the view's: I, Esc, [ ], B. */
 if(window.CinderPOV&&window.CinderPOV.active())return;
 /* A film filling the screen (air-view.js) has the keys: the battle behind it is out of sight (Tankers aloft: the hose
    scene's R, T and K, and the viewer's own C, never reached it). */
 if(window.CinderAirView&&window.CinderAirView.full&&window.CinderAirView.full())return;
 /* The free camera (free-cam.js) loads after this file, so while it flies its own keys (H its help, L a film) would
    otherwise be taken here as orders before it hears them. */
 if(window.CinderFreeCam&&window.CinderFreeCam.active())return;
 const map     ={KeyM:'move',KeyR:'rush',KeyC:'cover',KeyF:'suppress',KeyG:'flank',KeyX:'assault',
  KeyH:'hold',KeyB:'withdraw',KeyT:'escort',KeyU:'mount',KeyY:'dismount'};
 if(e.code==='KeyL'&&!e.shiftKey){forceBtn.onclick();e.stopImmediatePropagation();return;}
 const forms     ={Digit7:'line',Digit8:'rake',Digit9:'wedge',Digit0:'column'};
 const stances     ={KeyZ:'balanced',KeyX:'aggressive',KeyB:'hold',KeyN:'defensive',KeyJ:'withdraw'};
 if(e.code==='KeyK'){
  /* K hands the selected sections over or takes them back; shift-K does the whole company. */
  if(e.shiftKey){
   const all=(sim.reinsReport?sim.reinsReport('held'):[]).every((r     )=>r.reins==='auto');
   sim.setAllReins(all?'player':'auto','held');
   tell('<b>'+(all?'COMPANY TAKEN':'COMPANY RELEASED')+'</b> — '+reinsSays(),5000);
  }else{
   const keys=selectedSections();
   if(keys.length){
    const auto=keys.every(k=>sim.reinsOf(k,teamOfSection(k))==='auto');
    sim.setReins(keys,auto?'player':'auto');
    tell('<b>'+(auto?'TAKEN':'RELEASED')+'</b> — '+keys.join(', '),4000);
   }
  }
  refresh(true);
  e.stopImmediatePropagation();
 }
 else if(map[e.code]&&!e.shiftKey){pick(map[e.code]);e.stopImmediatePropagation();}
 else if(forms[e.code]&&e.shiftKey){formation=forms[e.code];mode='formation';refresh();}
 else if(stances[e.code]&&e.shiftKey){sim.setStance(0,stances[e.code]);refresh();}
 else if(e.code==='Escape'){mode=null;formation=null;refresh();}
 else if(e.key==='?'||(e.code==='Slash'&&e.shiftKey)){help.classList.toggle('on');}
},true);

/* ---- the controls sheet ----------------------------------------------------------------------

   Every control in one place, with what it does rather than what it is called. This is the
   direct answer to not knowing what the buttons do. */
const help=el('div');
help.id='cmdHelp';
function row(k     ,v     ){return '<tr><td class="k">'+k+'</td><td>'+v+'</td></tr>';}
help.innerHTML='<div class="sheet">'+
 '<button class="close">CLOSE</button>'+
 '<h2>Controls</h2>'+
 '<p>Select men, then give an order. Most of the time you do not need to pick an order at all: '+
 'right-click and the simulation works out what you meant from what is under the cursor.</p>'+
 '<h3>Selecting</h3><table>'+
 row('Left click','Select one man, or one vehicle.')+
 row('Shift + left click','Add him to the selection.')+
 row('Drag a box','Select everybody inside it.')+
 row('1 – 9','Select a whole section: the card in that place along the bottom.')+
 '</table><h3>Ordering</h3><table>'+
 row('<b>Right click</b>','<b>Smart order.</b> Enemy under the cursor: put fire on it. Friendly '+
  'vehicle with seats: mount up. Cover, with a known threat about: get behind it. Long move '+
  'across ground you can be seen on: rush it. Otherwise: move, keeping the group&rsquo;s shape.')+
 Object.values     (S.orderCatalog).filter(o=>o.key_).map(o=>
  row(o.short+' &middot; '+o.key_,o.hint)).join('')+
 row('FORCE &middot; L','By default every man puts his own survival first: fire that would pin him puts him on the '+
  'ground, into the nearest cover, and he carries on with the order when it eases. FORCE (or Alt / Ctrl while clicking) '+
  'makes the order more important than that: they keep going through the fire. It costs men.')+
 row('SECTIONS','An order to most of a section is an order to the section: its leader carries it out with the '+
  'drills the enemy uses too — a wedge on the least exposed route, bounds by fire team under fire, a base of fire and '+
  'an assault. An order to a man or two picked out of a section is an order to those men.')+
 '</table><h3>Riding</h3><table>'+
 row('MOUNT &middot; U','Select men, press U, click a vehicle with seats. They walk to it and '+
  'climb in. A Mule carries four, a Jackal two. Use it to put a section two hundred metres '+
  'forward in fifteen seconds &mdash; and remember that a vehicle full of men that drives into '+
  'contact is seven casualties.')+
 row('DEBUS &middot; Y','Everybody out, both sides. Works on a vehicle you have selected or on '+
  'whatever the selected men are riding in.')+
 row('Right click a vehicle','The smart order reads it as MOUNT when you have men selected.')+
 '</table><h3>The reins &mdash; who fights each section</h3><table>'+
 row('AUTO &middot; K','Hand the selected sections to their own commanders. They use the whole '+
  'tactical layer &mdash; reports, bounds, cover, the stance, their commander&rsquo;s own '+
  'temperament &mdash; exactly as the enemy does.')+
 row('MINE &middot; K','Take them back. Nothing in the section moves unless you say so.')+
 row('COMPANY &middot; Shift-K','The whole company at once, including sections that arrive later.')+
 row('Orders on auto','An order given to a section on auto is obeyed and then HANDED BACK: its '+
  'commander picks the battle up again about half a minute later, or sooner once the move is '+
  'done. Hold, cover, suppress and escort are held until you say otherwise.')+
 '</table><h3>Shapes</h3><table>'+
 Object.values     (S.formations).map(f=>row(f.short,f.note)).join('')+
 row('FREE','Break formation and go back to ordinary movement.')+
 '</table><h3>Stance &mdash; how the whole side fights</h3><table>'+
 Object.values     (S.stances).map(s=>row(s.short,'<b>'+s.label+'.</b> '+s.detail)).join('')+
 '</table><h3>How movement works now</h3><table>'+
 row('Group shape','Men keep their spacing rather than all walking to one point. A spread '+
  'section arrives spread out.')+
 row('Bounding','A group ordered forward with a known threat near the axis moves in two halves: '+
  'one moves, the other is down and watching, and they swap every few seconds.')+
 row('Covered routes','Given two ways to the same place, they take the one that spends less time '+
  'in view of the last place anybody was seen &mdash; up to about twice the distance.')+
 '</table><h3>Camera and time</h3><table>'+
 row('WASD / arrows','Pan. Middle-drag also pans.')+
 row('Q / E','Rotate.')+
 row('Wheel / + &minus;','Zoom. Home resets.')+
 row('Space','Pause. Orders work while paused.')+
 row('P','Autoplay on or off.')+
 row('V','Truth view: sight lines, intentions, performance.')+
 row('Shift-U','The PANELS menu: show or hide any panel. (U alone is MOUNT.)')+
 row('Shift-H','The hand: take a vehicle by a corner, lift it, drop it; Shift-H or Esc gives the mouse back. (H alone is HOLD.)')+
 row('I','POV: see through the selected man&rsquo;s eyes, or from the selected vehicle. B changes the view, '+
  '[ ] go to the next man, drag looks about, the wheel zooms; I or Esc go back to the map.')+
 row('F','In his place: take him over (his legs and his rifle, a vehicle&rsquo;s wheel, a ship&rsquo;s helm); F again gives him back.')+
 row('E','In his place: use what he looks at, within his reach.')+
 row('?','This sheet. The top bar&rsquo;s ? opens the commander&rsquo;s brief, read from this battle.')+
 '</table></div>';
document.body.append(help);
help.querySelector('.close').onclick=()=>help.classList.remove('on');
help.addEventListener('click',(e     )=>{if(e.target===help)help.classList.remove('on');});

const helpBtn=el('button','cmd-btn','? CONTROLS');
helpBtn.title='Every control, and what it does.';
helpBtn.onclick=()=>help.classList.add('on');
strips.form.append(helpBtn);

refresh();
setInterval(()=>{if(!hoverText&&!mode)describe();},900);
})();
