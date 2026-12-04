/* GENERATED from src/stronghold-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Stronghold's screen (7.0.3; mode-stronghold.js). Browser only; composition only: it builds S.settings through
   S.strongholdSettings and launches as the Hold does (launchOperation), so a match in the page and a match headless with
   the same spec and seed are the same match.

   THE SCREEN: matches that start at a click, and every detail: who comes for the house (SWAT, special forces, an infantry
   section, 1944 infantry, patrol officers) and how many; who holds it (robbers, a militant cell, soldiers, desperate men)
   and how many; how many hostages; the house's size; the light, the power, what the assault knows, which door; the seed.

   IN THE MATCH: the tally beside it: the clock from the door going in, who of each side is standing, down, taken; each
   hostage and where he is; what the guard chose and why; the last of what happened. At the end, the verdict, and the
   times: the breach, the hostages' room, the house. */
(function(){
'use strict';
if(typeof document==='undefined'||typeof launchOperation!=='function')return;
const SIM=window.CinderSim&&CinderSim.Simulation;
if(!SIM||!SIM.strongholdSettings)return;
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const q=(id     )     =>document.getElementById(id);
const opts=(obj     ,pick     )=>Object.entries(obj).map(([k,v]     )=>'<option value="'+k+'"'+(k===pick?' selected':'')+'>'+(v&&v.label||v)+'</option>').join('');
const css=`
#shScreen{position:fixed;inset:0;z-index:9000;display:none;overflow:auto;background:rgba(236,241,238,.97);color:var(--ui-ink,#24343b);font:12px/1.4 var(--ui-font,system-ui)}
#shScreen .sh-in{max-width:1080px;margin:0 auto;padding:18px 18px 40px}
#shScreen h2{margin:0;font:700 18px/1.2 var(--ui-font,system-ui);letter-spacing:.06em}
#shScreen .sh-sub{margin:4px 0 0;color:var(--ui-ink-2,#4d626b);max-width:820px}
#shScreen .sh-head{display:flex;gap:12px;align-items:flex-start;justify-content:space-between}
#shScreen .sh-g{margin:16px 0 6px;font:600 10px/1 var(--ui-mono,monospace);letter-spacing:.14em;color:var(--ui-ink-3,#71858d)}
#shScreen .sh-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px}
#shScreen .sh-card{display:flex;flex-direction:column;gap:5px;padding:10px 11px;border:1px solid var(--ui-line-soft,#d8e0da);border-radius:6px;background:#fff;cursor:pointer;text-align:left;font:inherit;color:inherit}
#shScreen .sh-card:hover{border-color:var(--ui-accent,#5c7d52);box-shadow:0 1px 4px rgba(0,0,0,.08)}
#shScreen .sh-card b{font-size:12px}#shScreen .sh-card p{margin:0;color:var(--ui-ink-2,#4d626b)}
#shScreen .sh-card i{font-style:normal;font:600 9px/1.3 var(--ui-mono,monospace);color:var(--ui-ink-3,#71858d);letter-spacing:.06em}
#shScreen .sh-form{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#shScreen .sh-col{padding:10px;border:1px solid var(--ui-line-soft,#d8e0da);border-radius:6px;background:#fff}
#shScreen label{display:flex;justify-content:space-between;gap:8px;align-items:center;margin:4px 0}
#shScreen select,#shScreen input[type=number]{flex:0 0 58%;min-width:0;font:inherit;padding:2px 4px}
#shScreen .sh-note{margin:6px 0 0;color:var(--ui-ink-2,#4d626b)}
#shScreen button.sh-go{padding:8px 18px;border:0;border-radius:4px;background:var(--ui-accent,#5c7d52);color:#fff;font:700 11px/1 var(--ui-font,system-ui);letter-spacing:.1em;cursor:pointer}
#shScreen button.sh-x,#shTally button{padding:5px 10px;border:1px solid var(--ui-line,#c3cfc8);border-radius:4px;background:var(--ui-bg,#f3f6f4);cursor:pointer;font:600 10px/1 var(--ui-font,system-ui);letter-spacing:.06em;color:var(--ui-ink,#24343b)}
#shTally{position:fixed;right:10px;top:64px;z-index:8400;display:none;width:min(400px,44vw);max-height:78vh;overflow:auto;padding:8px 9px;border:1px solid var(--ui-line,#c3cfc8);border-radius:6px;background:rgba(247,249,248,.95);font:11px/1.3 var(--ui-font,system-ui);color:var(--ui-ink,#24343b)}
#shTally h3{margin:0 0 2px;font:700 12px/1.2 var(--ui-font,system-ui);letter-spacing:.08em}
#shTally .sh-top{display:flex;gap:10px;flex-wrap:wrap;font:600 10px/1.3 var(--ui-mono,monospace);color:var(--ui-ink-2,#4d626b);margin:2px 0 6px}
#shTally .sh-side{margin:6px 0 2px;font:600 10px/1 var(--ui-mono,monospace);letter-spacing:.1em;color:var(--ui-ink-3,#71858d)}
#shTally table{width:100%;border-collapse:collapse}#shTally td{padding:2px 3px;border-top:1px solid #e6ece8;vertical-align:top}
#shTally .why{color:var(--ui-ink-3,#71858d);font-size:10px}
#shTally .dn td{opacity:.45}#shTally .tk td{opacity:.7;font-style:italic}
#shTally .sh-ev{margin:6px 0 0;padding:5px 6px;border-left:3px solid #c9a35f;background:#fbf6ea;font-size:10px;line-height:1.4}
#shTally .sh-verdict{margin:6px 0;padding:7px 8px;border:1px solid #c3cfc8;border-left:4px solid #5c7d52;border-radius:5px;background:#fff;font-weight:600}
#shTally .sh-verdict.bad{border-left-color:#a0442c}
#shTally .sh-row{display:flex;gap:6px;margin-top:6px;flex-wrap:wrap}`;

/* ---- matches: one click ---------------------------------------------------------------------------------------------- */
const MATCHES=[
 {t:'A robbery gone wrong',l:'Three armed robbers trapped in a family house with two of the people who live there. A SWAT team of six, a ram, a breaching shotgun, stun grenades.',
  spec:{assault:'swat',assaultN:6,holders:'gang',holdersN:3,hostages:2,size:'house',timeOfDay:'day',power:'on',intel:'some',entry:'auto'}},
 {t:'The cell, at night',l:'A militant cell of four holding three hostages in a villa, the front door barricaded. Four operators with goggles and strip charges; the power cut before they go.',
  spec:{assault:'sof',assaultN:4,holders:'cell',holdersN:4,hostages:3,size:'villa',timeOfDay:'night',power:'cut',intel:'some',entry:'auto'}},
 {t:'First on scene',l:'One frightened man with a shotgun and a hostage in a cottage at dusk. Three patrol officers with pistols, a pump gun and a ram from the car.',
  spec:{assault:'police',assaultN:3,holders:'desperate',holdersN:1,hostages:1,size:'cottage',timeOfDay:'dusk',power:'on',intel:'some',entry:'auto'}},
 {t:'Two doors at once',l:'Eight SWAT officers in two teams, front and back on the same word, against four robbers holding two hostages.',
  spec:{assault:'swat',assaultN:8,holders:'gang',holdersN:4,hostages:2,size:'house',timeOfDay:'day',power:'on',intel:'some',entry:'both'}},
 {t:'Soldiers in the house',l:'An infantry section of eight against five soldiers holding a house with a machine gun. No hostages: just the house.',
  spec:{assault:'infantry',assaultN:8,holders:'soldiers',holdersN:5,hostages:0,size:'house',timeOfDay:'day',power:'on',intel:'none',entry:'auto'}},
 {t:'1944: the farmhouse',l:'A rifle section of 1944 — Garands, a Thompson, a BAR, grenades and nothing that stuns — against four soldiers in a cottage.',
  spec:{assault:'inf1944',assaultN:6,holders:'soldiers',holdersN:4,hostages:0,size:'cottage',timeOfDay:'day',power:'off',intel:'none',entry:'auto'}},
 {t:'Nobody knows where they are',l:'The same robbery, with nothing known: SWAT clears the house room by room to find them.',
  spec:{assault:'swat',assaultN:6,holders:'gang',holdersN:3,hostages:2,size:'house',timeOfDay:'day',power:'on',intel:'none',entry:'auto'}},
 {t:'The dark house',l:'Robbers holding two hostages at night with the lights on in the house. SWAT cuts the power before the door goes.',
  spec:{assault:'swat',assaultN:6,holders:'gang',holdersN:3,hostages:2,size:'house',timeOfDay:'night',power:'cut',intel:'some',entry:'auto'}}
];
const SIZES={cottage:'Cottage (5-6 rooms)',house:'House (8 rooms)',villa:'Villa (10-11 rooms)'};
const LIGHT={day:'Day',dusk:'Dusk',night:'Night'};
const POWER={on:'On: lights in the house',off:'Off: the house dark',cut:'Cut by the assault before it goes'};
const INTEL={none:'Nothing: clear it room by room',some:'Where the hostages are held'};
const ENTRY={auto:'Their choice (one team, a pair on the back)',front:'The front door',back:'The back door',both:'Front and back at once, two teams'};

let screen     =null,tally     =null;
const REC={seed:null,settings:null,spec:null};
function build(){
 const st=el('style');st.textContent=css;document.head.append(st);
 screen=el('div');screen.id='shScreen';
 const inner=el('div','sh-in');screen.append(inner);
 const head=el('div','sh-head'),hl=el('div');
 hl.append(el('h2',null,'THE STRONGHOLD'),el('p','sh-sub','A squad against a squad in one house, drawn for the match: shut doors and a locked front, stud walls a round goes through and a brick spine it does not, a garden, a car on the drive. Sometimes people are being held in it. Nobody is told what to do: the assault stacks, breaches and clears by its own training; the holders post themselves; the man guarding the hostages chooses, when the door goes, from who he is.'));
 const x=el('button','sh-x','CLOSE');x.onclick=close;head.append(hl,x);inner.append(head);
 inner.append(el('div','sh-g','MATCHES · ONE CLICK'));
 const grid=el('div','sh-grid');
 for(const m of MATCHES){const c=el('button','sh-card');const A=SIM.strongholdForces[m.spec.assault],H=SIM.strongholdHolders[m.spec.holders];
  c.append(el('b',null,m.t),el('p',null,m.l),el('i',null,(m.spec.assaultN+' '+A.label+' · '+m.spec.holdersN+' '+H.label+(m.spec.hostages?' · '+m.spec.hostages+' HOSTAGE'+(m.spec.hostages>1?'S':''):'')+' · '+m.spec.timeOfDay).toUpperCase()));
  c.onclick=()=>{fill(m.spec);go();};grid.append(c);}
 inner.append(grid);
 inner.append(el('div','sh-g','THE MATCH · EVERY DETAIL'));
 const form=el('div','sh-form');
 const a=el('div','sh-col');
 a.innerHTML='<b>THE ASSAULT</b>'+
  '<label>Who<select id="shA">'+opts(SIM.strongholdForces,'swat')+'</select></label>'+
  '<label>How many<input type="number" id="shAN" min="1" max="8" value="6"></label>'+
  '<label>The way in<select id="shEntry">'+opts(ENTRY,'auto')+'</select></label>'+
  '<label>What they know<select id="shIntel">'+opts(INTEL,'some')+'</select></label>'+
  '<p class="sh-note" id="shANote"></p>';
 const h=el('div','sh-col');
 h.innerHTML='<b>THE HOLDERS</b>'+
  '<label>Who<select id="shH">'+opts(SIM.strongholdHolders,'gang')+'</select></label>'+
  '<label>How many<input type="number" id="shHN" min="1" max="8" value="3"></label>'+
  '<label>Hostages<input type="number" id="shX" min="0" max="4" value="2"></label>'+
  '<p class="sh-note" id="shHNote"></p>';
 const p=el('div','sh-col');p.style.gridColumn='1/-1';
 p.innerHTML='<label>The house<select id="shSize">'+opts(SIZES,'house')+'</select></label>'+
  '<label>Light<select id="shLight">'+opts(LIGHT,'day')+'</select></label>'+
  '<label>Power<select id="shPower">'+opts(POWER,'on')+'</select></label>'+
  '<label>Seed<input type="number" id="shSeed" min="1" placeholder="a new house each time"></label>';
 form.append(a,h,p);inner.append(form);
 const row=el('div');row.style.cssText='margin-top:12px;display:flex;gap:8px;align-items:center';
 const goB=el('button','sh-go','BREACH');goB.onclick=go;row.append(goB);inner.append(row);
 document.body.append(screen);
 const note=()=>{const A=SIM.strongholdForces[q('shA') .value],H=SIM.strongholdHolders[q('shH') .value];
  q('shANote') .textContent=A?A.note:'';q('shHNote') .textContent=H?H.note:'';
  if(A){q('shAN') .max=A.max;if(+q('shAN') .value>A.max)q('shAN') .value=A.max;}if(H){q('shHN') .max=H.max;if(+q('shHN') .value>H.max)q('shHN') .value=H.max;}};
 for(const id of ['shA','shH'])q(id) .addEventListener('change',()=>{const A=SIM.strongholdForces[q('shA') .value],H=SIM.strongholdHolders[q('shH') .value];
  if(id==='shA'&&A)q('shAN') .value=A.n;if(id==='shH'&&H)q('shHN') .value=H.n;note();});
 note();
 tally=el('div');tally.id='shTally';document.body.append(tally);
}
function fill(s     ){
 q('shA') .value=s.assault;q('shAN') .value=s.assaultN;q('shH') .value=s.holders;q('shHN') .value=s.holdersN;q('shX') .value=s.hostages;
 q('shSize') .value=s.size;q('shLight') .value=s.timeOfDay;q('shPower') .value=s.power;q('shIntel') .value=s.intel;q('shEntry') .value=s.entry;
}
function specOf(){
 return{assault:q('shA') .value,assaultN:Math.max(1,Math.min(8,+q('shAN') .value||6)),holders:q('shH') .value,holdersN:Math.max(1,Math.min(8,+q('shHN') .value||3)),
  hostages:Math.max(0,Math.min(4,+q('shX') .value||0)),size:q('shSize') .value,timeOfDay:q('shLight') .value,power:q('shPower') .value,intel:q('shIntel') .value,entry:q('shEntry') .value};
}
function launch(seed     ,spec     ){
 const ov=SIM.strongholdSettings(spec);ov.stronghold.seed=seed;
 REC.seed=seed;REC.spec=spec;
 launchOperation(seed,true,ov);
 REC.settings=JSON.parse(JSON.stringify(SIM.settings));
 frame();
}
function go(){
 const spec=specOf(),seed=+q('shSeed') .value||(typeof freshSeed==='function'?freshSeed():(Math.random()*1e8|0)+1);
 close();launch(seed,spec);
}
/* the map over the house, close enough to see into its rooms (the walls are drawn cut down: gl-world.js) */
function frame(){
 try{
  const M=sim.stronghold;if(!M)return;
  if(window.CinderPOV&&CinderPOV.active())CinderPOV.exit();
  const b=sim.buildings[M.b];zoom=1;pan={x:0,y:0};
  const p0=project(b.x,b.y,0),p1=project(b.x+1,b.y+1,0),k1=Math.hypot(p1.x-p0.x,p1.y-p0.y)/Math.SQRT2;
  zoom=Math.max(.3,Math.min(9,(Math.min(W,window.innerHeight)*.8/(b.w+8))/Math.max(1e-3,k1)));
  const p=project(b.x,b.y,0);pan={x:W/2-p.x-Math.min(180,W*.12),y:(window.innerHeight-95)/2-p.y+30};
 }catch(e){}
}
function open(){if(!screen)build();screen.style.display='block';}
function close(){if(screen)screen.style.display='none';}

/* ---- the tally ------------------------------------------------------------------------------------------------------- */
const mm=(s     )=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const nameOf=(u     )=>{try{const p=sim.ensurePerson?sim.ensurePerson(u):null;return p&&p.name?p.name:'#'+u.id;}catch(e){return'#'+u.id;}};
const stateOf=(u     )=>u.dead?'dead':u.pw&&!u.hostage?'taken':u.incapacitated||!u.alive&&!u.hostage?'down':'up';
const HSTATE     ={HELD:'held, kneeling',DOWN:'flat on the floor',FROZEN:'frozen where he is',FLEE:'running',SHIELD:'held as a shield',SECURED:'down, a man of the team with him',FOLLOW:'being taken out',OUT:'out, safe',DEAD:'dead'};
let lastDraw=-1;
function drawTally(){
 let M=null;try{M=sim&&sim.stronghold;}catch(e){}
 if(!M){if(tally)tally.style.display='none';return;}
 if(sim.time===lastDraw&&!sim.result)return;lastDraw=sim.time;
 tally.style.display='block';
 if(!tally._row)buildRow();
 const body     =tally._body;body.textContent='';
 const b=sim.buildings[M.b];
 body.append(el('h3',null,'THE STRONGHOLD · '+M.A.label.toUpperCase()+' AGAINST '+M.Hd.label.toUpperCase()));
 const top=el('div','sh-top');
 top.append(el('span',null,mm(sim.time)));
 if(M.breachAt!=null)top.append(el('span',null,'DOOR IN AT '+mm(M.breachAt)));
 if(M.roomAt!=null)top.append(el('span',null,'HOSTAGES\' ROOM +'+Math.round(M.roomAt-(M.breachAt||0))+' S'));
 if(M.clearAt!=null)top.append(el('span',null,'HOUSE CLEAR '+mm(M.clearAt)));
 top.append(el('span',null,b.plan.label.toUpperCase()+' · '+b.rooms.length+' ROOMS'));
 body.append(top);
 if(sim.result&&M.tally){
  const T=M.tally,v=el('div','sh-verdict'+(sim.result==='VICTORY'?'':' bad'));
  v.textContent=(sim.result==='VICTORY'?'TAKEN — ':'FAILED — ')+T.why+'. '+T.line+'.';body.append(v);
 }
 const side=(title     ,ids     ,row     )=>{body.append(el('div','sh-side',title));const tb=el('table');for(const id of ids){const u=sim.units[id];if(u)tb.append(row(u));}body.append(tb);};
 side('THE ASSAULT · '+M.assault.filter((id     )=>stateOf(sim.units[id])==='up').length+' OF '+M.assault.length+' STANDING',M.assault,(u     )=>{
  const s=stateOf(u),tr=el('tr',s==='dead'||s==='down'?'dn':null);
  tr.append(Object.assign(el('td'),{innerHTML:'<b>'+nameOf(u).split(' ').slice(-1)[0]+'</b><div class="why">'+(u.squad==='CONTAIN'?'containment':u.squad==='ASSAULT-2'?'second team':'entry')+' · '+(u.weaponId||'')+'</div>'}),
   el('td','why',s==='up'?(u.intent||''):s==='dead'?'Killed':'Down: '+(u.intent||'')));
  return tr;});
 side('THE HOLDERS · '+M.holders.filter((id     )=>stateOf(sim.units[id])==='up').length+' OF '+M.holders.length+' HOLDING',M.holders,(u     )=>{
  const s=stateOf(u),tr=el('tr',s==='dead'||s==='down'?'dn':s==='taken'?'tk':null);
  const g=u.sh&&u.sh.role==='guard';
  tr.append(Object.assign(el('td'),{innerHTML:'<b>'+nameOf(u).split(' ').slice(-1)[0]+'</b>'+(g?' (guard)':'')+'<div class="why">'+(u.weaponId||'')+(u.sh?' · nerve '+u.sh.nerve.toFixed(2)+' · commitment '+u.sh.commit.toFixed(2):'')+'</div>'}),
   el('td','why',s==='taken'?'Taken: '+(u.intent||''):s==='up'?(g&&u.sh.why?u.sh.why+'. ':'')+(u.intent||''):s==='dead'?'Killed':'Down'));
  return tr;});
 if(M.hostages.length)side('THE HOSTAGES · '+M.hostages.filter((id     )=>{const u=sim.units[id];return u&&u.hostage&&u.hostage.out&&!u.dead;}).length+' OF '+M.hostages.length+' OUT',M.hostages,(u     )=>{
  const h=u.hostage,tr=el('tr',u.dead?'dn':null);
  tr.append(Object.assign(el('td'),{innerHTML:'<b>'+nameOf(u).split(' ').slice(-1)[0]+'</b><div class="why">nerve '+h.nerve.toFixed(2)+(h.bound?' · hands tied':'')+'</div>'}),
   el('td','why',(u.dead?'Dead':HSTATE[h.state]||h.state)+((u.wounds||[]).length&&!u.dead?' · hurt':'')));
  return tr;});
 const ev=el('div','sh-ev');
 for(const e of M.events.slice(-6))ev.append(el('div',null,mm(e.t)+'  '+e.text));
 if(M.events.length)body.append(ev);
}
function buildRow(){
 tally._body=el('div');tally.append(tally._body);
 const row=el('div','sh-row');tally._row=row;
 const again=el('button',null,'AGAIN');again.title='The same house and men, from the same seed';again.onclick=()=>{if(REC.spec)launch(REC.seed,REC.spec);};
 const nseed=el('button',null,'NEW HOUSE');nseed.title='The same sides, another house';nseed.onclick=()=>{if(REC.spec)launch((Math.random()*1e8|0)+1,REC.spec);};
 const scr=el('button',null,'THE STRONGHOLD');scr.onclick=open;
 const look=el('button',null,'THE HOUSE');look.title='Back over the house';look.onclick=frame;
 row.append(again,nseed,scr,look);tally.append(row);
}
function tick(){try{drawTally();}catch(e){}setTimeout(()=>requestAnimationFrame(tick),500);}

function boot(){
 if(!screen)build();close();tick();
 const ways=window.CinderPlayHub&&CinderPlayHub.ways;
 if(ways){const g=ways.find((x     )=>x.group==='CLOSE QUARTERS');
  if(g&&!g.items.some((w     )=>w.key==='stronghold'))g.items.unshift({key:'stronghold',title:'The Stronghold',isNew:true,open,
   line:'A squad against a squad in one house drawn for the match, hostages if you want them. SWAT, operators, infantry of today or 1944, or patrol officers, against robbers, a militant cell, soldiers or a desperate man; shut doors to breach, a guard who chooses when the door goes.'});}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.CinderStrongholdUI={open,close,matches:MATCHES,rec:REC,frame,launch};
})();
