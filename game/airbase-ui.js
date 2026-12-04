/* GENERATED from src/airbase-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The airbase 7.23 — the page's side of the field: the tower's board, the eye that follows what is happening, and the
   forces drawn on an aircraft as it moves.

   The base is 2.4 km across now and something is nearly always happening somewhere on it, so the page gives four things
   the old compound did not need:

     THE BOARD      a small panel, folded away or open (CinderPanels): the runway in use and the wind as the tower would
                    give them, every aircraft and what it is doing, what has just happened, and the reaction force's
                    drill and the casualty flight when they are on. Click a line and the map goes there.
     AUTO           the map follows whatever is most worth watching, the way a man in the tower's cab turns his head: a
                    take-off run, one on short final, a landing run, a helicopter lifting, the chalk doubling in.
     FORCES         the whiteboard, alive: on the aircraft being followed, the forces on it at this instant as arrows to
                    one scale (a weight's length is twelve metres of ground), with their numbers; and on the board the
                    one line that explains a take-off and a landing, N = W - L, worked with the numbers as they change.
     THE TOWER      take the local controller's seat: the aircraft ask you, and you clear them or hold them
                    (sim.airbaseTower, sim.airbaseClear). The pilots' own eyes stay the last safeguard.

   And one piece of drawing: every hard surface of the base (its roads, the runway, the apron, the pads) as flat pieces
   of its own, crisp at any zoom. The ground's picture is one texture over the whole map, which was 8 cm a texel on the
   old compound and is over a metre on the field: a road painted into it comes out as a smear.

   Presentation only: nothing here changes the battle except the three things a player asks for by pressing a button
   (the tower, a clearance, a scramble). */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderSim)return;
const GL=window.CinderGL||null;
const el=(tag     ,cls      ,text      )=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;};
const live=()=>(window.sim&&sim.place&&sim.airbase)?sim:null;
const KT=1.944;

/* ---- hard standing, drawn as what it is --------------------------------------------------------------------- */

/* A road of the place as flat pieces along its run, a couple of centimetres over the ground (under the paint, which
   dress-fx.js lays at two), in the tone of its surface: tarmac for a road, the lighter grey of an airfield's
   pavement, concrete for a pad. Long runs are cut every sixty metres so each piece sits on its own ground. */
if(GL){
 GL.placeDecorKinds=GL.placeDecorKinds||{};
 const TONE     ={airfield:['#585b5c',.012],asphalt:['#4c4e50',.014],concrete:['#8b8b85',.016]};
 GL.placeDecorKinds.hardstand=function(M     ,d     ,z     ,I     ){
  const [col,lift]=TONE[d.surface]||TONE.asphalt,h=d.w/2,up=[0,0,1],hAt=(x     ,y     )=>I&&I.hAt?I.hAt(x,y):z;
  for(let i=0;i+1<d.pts.length;i++){
   const a=d.pts[i],b=d.pts[i+1],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);if(!(L>0))continue;
   const nx=-dy/L*h,ny=dx/L*h,n=Math.max(1,Math.ceil(L/60));
   const p=(t     ,s     )=>{const x=a[0]+dx*t+nx*s,y=a[1]+dy*t+ny*s;return[x,y,hAt(x,y)+lift];};
   for(let k=0;k<n;k++)M.quad(p(k/n,1),p((k+1)/n,1),p((k+1)/n,-1),p(k/n,-1),up,col);
  }
 };
}

/* ---- the board ---------------------------------------------------------------------------------------------- */

const css=document.createElement('style');
css.textContent=`
#airBoard{position:fixed;left:14px;bottom:86px;z-index:38;width:292px;max-height:62vh;overflow:auto;display:none;
 background:var(--ui-panel,#f7f9f6f2);border:1px solid var(--ui-line,#c3cfc8);border-radius:6px;box-shadow:var(--ui-shadow);
 padding:8px 10px;color:var(--ui-ink,#2f3f45);font:11px/1.35 var(--ui-font,system-ui)}
#airBoard.on{display:block}
#airBoard h3{margin:8px 0 3px;font:600 9.5px/1.2 var(--ui-font);letter-spacing:.14em;color:var(--ui-ink-3,#71858d);text-transform:uppercase}
#airBoard .ab-top{font:600 11px/1.3 var(--ui-mono,monospace);letter-spacing:.03em}
#airBoard .ab-sub{font:10px/1.3 var(--ui-mono,monospace);color:var(--ui-ink-2,#4d626b)}
#airBoard .ab-tools{display:flex;gap:4px;flex-wrap:wrap;margin:6px 0 2px}
#airBoard button{font:600 9px/1 var(--ui-font);letter-spacing:.05em;padding:5px 6px;border-radius:4px;border:1px solid var(--ui-line,#c3cfc8);
 background:var(--ui-panel-solid,#fff);color:var(--ui-ink,#2f3f45);cursor:pointer}
#airBoard button.on{background:var(--ui-accent,#5c7d52);color:#fff;border-color:var(--ui-accent,#5c7d52)}
#airBoard button.warn{background:var(--ui-bad,#9d4b3c);color:#fff;border-color:var(--ui-bad,#9d4b3c)}
#airBoard .ab-row{display:flex;gap:6px;align-items:baseline;padding:2px 4px;border-radius:3px;cursor:pointer;font-size:10.5px}
#airBoard .ab-row:hover,#airBoard .ab-row.sel{background:var(--ui-blue-soft,#d6e7ee)}
#airBoard .ab-row b{font:600 10px var(--ui-mono,monospace);min-width:86px}
#airBoard .ab-row span{flex:1;min-width:0;color:var(--ui-ink-2,#4d626b)}
#airBoard .ab-row em{font:9.5px var(--ui-mono,monospace);font-style:normal;color:var(--ui-ink-3,#71858d)}
#airBoard .ab-row.air b{color:var(--ui-accent,#5c7d52)}
#airBoard .ab-ask{border:1px solid var(--ui-warn,#a8803a);border-radius:4px;padding:4px 6px;margin:3px 0;font-size:10.5px}
#airBoard .ab-ask div{display:flex;gap:4px;margin-top:3px}
#airBoard .ab-feed{font-size:10.5px;color:var(--ui-ink-2,#4d626b);padding:2px 4px;border-radius:3px;cursor:pointer}
#airBoard .ab-feed:hover{background:var(--ui-blue-soft,#d6e7ee)}
#airBoard .ab-feed em{font:9.5px var(--ui-mono,monospace);font-style:normal;color:var(--ui-ink-3,#71858d);margin-right:5px}
#airBoard .ab-eq{font:10.5px/1.5 var(--ui-mono,monospace);border-top:1px solid var(--ui-line-soft,#d8e0da);margin-top:6px;padding-top:5px}
#airBoard .ab-eq i{font-style:normal;color:var(--ui-ink-3,#71858d)}
#airBoard canvas{display:block;width:100%;height:54px;margin-top:4px;background:var(--ui-sunk,#e7ece7);border-radius:3px}
#airBoardTab{position:fixed;left:14px;bottom:56px;z-index:38;display:none;font:600 9.5px/1 var(--ui-font,system-ui);letter-spacing:.08em;
 padding:6px 9px;border-radius:4px;border:1px solid var(--ui-line,#c3cfc8);background:var(--ui-panel,#f7f9f6f2);color:var(--ui-ink,#2f3f45);cursor:pointer}
#airBoardTab.on{display:block}
`;
document.head.append(css);

const board=el('div');board.id='airBoard';
const alarm=el('div','ab-ask');alarm.style.display='none';
const tab=el('button',null,'THE TOWER');tab.id='airBoardTab';tab.title='The airfield: the runway in use, every aircraft, what is happening now.';
const top=el('div','ab-top'),sub=el('div','ab-sub'),tools=el('div','ab-tools'),asking=el('div'),list=el('div'),feed=el('div'),eq=el('div','ab-eq');
const plot=document.createElement('canvas');plot.width=544;plot.height=108;
const mk=(text     ,title     ,fn     )=>{const b=el('button',null,text);b.title=title;b.onclick=fn;tools.append(b);return b;};
const state     ={open:false,auto:false,forces:false,follow:null,last:null,hist:[],seen:0,sim:null,lit:-1,swapAt:0};
const bAuto=mk('AUTO','Follow whatever is most worth watching.',()=>{state.auto=!state.auto;if(!state.auto)state.follow=null;paint();});
const bForces=mk('FORCES','Draw the forces on the aircraft being followed, with their numbers.',()=>{state.forces=!state.forces;paint();});
const bTower=mk('TAKE THE TOWER','Take the local controller\'s seat: the aircraft ask you.',()=>{const s=live();if(!s)return;s.airbaseTower(!s.airbase.tower.hands);paint();});
mk('SCRAMBLE','Send off the first flight of fighters that is on the ground and ready.',()=>{const s=live();if(s)s.airbaseScramble();paint();});
/* (7.24) a practice engagement: the next flight home sends its last jet into the arresting cable with nothing wrong
   with her. The crash crew turn out, the runway is closed while she is in it, and she taxies in herself. */
const bPractice=mk('PRACTICE CABLE','The next flight home sends its last jet into the arresting cable, for practice. Press again to cancel.',()=>{const s=live();if(s&&s.airbasePractice)s.airbasePractice();paint();});
for(const [name,x,y,z] of [['COMPOUND',80,60,7,true],['APRON',1140,530,4.6],['RUNWAY',1200,330,2.2],['PADS',805,535,6]]       ){
 mk(name,'Go to the '+name.toLowerCase()+'.',()=>{const s=live();if(!s)return;const o=name==='COMPOUND'?s.place.origin||{x:0,y:0}:{x:0,y:0};state.auto=false;state.follow=null;lookAt(o.x+x,o.y+y,z);paint();});
}
board.append(top,sub,alarm,tools,asking,el('h3',null,'Aircraft'),list,el('h3',null,'Now'),feed,eq,plot);
document.body.append(board,tab);
tab.onclick=()=>{state.open=!state.open;paint();};
if(window.CinderPanels&&CinderPanels.register)CinderPanels.register({id:'airBoard',el:board,label:'The tower\'s board'});

const PHASE     ={cold:'cold on her stand',crew:'crew walking out',start:'starting up',waittaxi:'ready, waiting to taxi',taxiout:'taxiing out',hold:'at the holding point',
 lineup:'lining up',roll:'on her take-off run',climb:'climbing out',away:'away',inbound:'inbound',final:'on final',goaround:'going round again',rollout:'on her landing run',
 taxiin:'taxiing in',shutdown:'shutting down',turn:'being turned round',waitlift:'ready to lift',lifting:'lifting',padin:'coming in to the pad',padded:'down on the pad',
 stuck:'stopped on the runway',towed:'under tow'};
/* (7.24) what the crash crew and the tug are doing, in the board's words */
const CREW     ={call:'running for the tender',standby:'at standby',toher:'driving to her',attend:'beside her',board:'getting aboard',toreel:'driving to the reels',rewind:'winding the cable in',home:'going home',done:'home'};
const TUG     ={cab:'its man is coming',go:'driving out to her',tobar:'its man is getting down to the bar',hitch:'the bar is going on',hitched:'on the bar',tow:'drawing her in',tocast:'letting her go on her stand',aboard:'its man is getting back in',home:'going home'};
const ASK     ={taxi:'asks to taxi',takeoff:'is ready for departure',land:'asks to land',lift:'asks to lift',pad:'asks for the pad'};
/* How much each thing is worth watching, for AUTO: the higher the more. */
const WORTH     ={roll:9,rollout:8,final:8,goaround:7,climb:6,lineup:6,lifting:6,padin:5,padded:4,taxiout:4,taxiin:4,hold:3,inbound:3,start:2,crew:2,waittaxi:2,waitlift:2,shutdown:1,stuck:5,towed:5};

/* The map to a point of the ground (the page's own pan and zoom, as the gallery's camera sets them). */
function lookAt(x     ,y     ,z     ){
 if(typeof project!=='function'||typeof pan==='undefined')return;
 if(window.CinderGL&&CinderGL.pov&&CinderGL.pov.on)return;
 if(z)zoom=z;
 pan={x:0,y:0};const p=project(x,y);pan={x:W/2-p.x,y:H*.49-p.y};
 if(typeof render==='function')render();
}
function craftOf(s     ,id     ){return s.airbase.craft.find((p     )=>p.id===id)||null;}
const groundPos=(p     )=>({x:Math.max(-200,Math.min(sim.map.w+200,p.x)),y:Math.max(-200,Math.min(sim.map.h+200,p.y))});

function paint(){
 const s=live();
 tab.classList.toggle('on',!!s);
 board.classList.toggle('on',!!s&&state.open);
 tab.textContent=state.open?'THE TOWER  ▾':'THE TOWER  ▸';
 if(!s||!state.open)return;
 const R=s.airbaseReport(),w=R.wind;
 top.textContent=R.tower+' · RUNWAY '+R.runway+(R.closed?' · CLOSED':R.held.length?' · '+R.held.join(', '):' · clear');
 /* (7.24) the emergency in hand, in a line of its own: who, what, and where each part of it has got to */
 {const C=R.crash,out=(R.cables||[]).find((g     )=>g.state!=='ready');
  alarm.style.display=C||R.closed?'':'none';
  if(C||R.closed){
   const mins=R.closed?Math.floor(R.closedFor/60)+':'+String(Math.floor(R.closedFor%60)).padStart(2,'0'):'';
   alarm.replaceChildren(el('b',null,C?(C.kind==='practice'?'PRACTICE ENGAGEMENT':'EMERGENCY')+' · '+C.callsign:'RUNWAY CLOSED'),
    document.createTextNode((C&&C.kind!=='practice'?' · no brakes':'')+(R.closed?' · '+R.closed+' · closed '+mins:'')
     +(C?' · crash crew: '+(CREW[C.state]||C.state):'')+(R.tug&&R.tug!=='idle'?' · tug: '+(TUG[R.tug]||R.tug):'')+(out?' · cable '+out.state+(out.out>1?', '+Math.round(out.out)+' m of tape out':''):'')));
  }}
 bPractice.style.display=(R.cables||[]).length&&R.hooked?'':'none';   /* (no fighter of this field carries a hook: nothing to practise with) */bPractice.classList.toggle('on',!!R.practice);
 sub.textContent='wind '+(w.kt<2?'calm':String(w.from).padStart(3,'0')+'° '+w.kt+' kt')+' · '+(R.headwind>=0?Math.round(R.headwind*KT)+' kt on the nose':Math.round(-R.headwind*KT)+' kt on the tail')
  +(R.lit&&R.lit.runway?' · runway lights ON':'')+(R.manned?'':' · NOBODY IN THE CAB')+(R.standby?' · crash crew at standby':'');
 bAuto.classList.toggle('on',state.auto);bForces.classList.toggle('on',state.forces);
 bTower.classList.toggle('warn',R.hands);bTower.textContent=R.hands?'GIVE THE TOWER BACK':'TAKE THE TOWER';
 /* what is being asked, when the tower is yours */
 asking.replaceChildren();
 if(R.hands){
  if(!R.asking.length)asking.append(el('div','ab-sub','The tower is yours. Nobody is asking for anything.'));
  for(const a of R.asking){
   const box=el('div','ab-ask');box.append(el('b',null,a.callsign),document.createTextNode(' '+(ASK[a.req]||a.req)+(a.clr?' (told: '+a.clr+')':'')));
   const row=el('div');
   const yes=el('button','on',a.req==='land'?'CLEARED TO LAND':a.req==='takeoff'?'CLEARED FOR TAKE-OFF':'APPROVED');yes.onclick=()=>{s.airbaseClear(a.id,true);paint();};
   const no=el('button',null,a.req==='land'?'GO AROUND':a.req==='takeoff'?'HOLD SHORT':'HOLD');no.onclick=()=>{s.airbaseClear(a.id,false);paint();};
   row.append(yes,no);box.append(row);asking.append(box);
  }
 }
 list.replaceChildren();
 for(const c of R.craft){
  const row=el('div','ab-row'+(state.follow===c.id?' sel':'')+(c.agl>2?' air':''));
  row.append(el('b',null,c.callsign),el('span',null,(PHASE[c.phase]||c.phase)+(c.fault?' · '+c.fault+' fault':'')+(c.blocked?' · a vehicle stands in her way':'')),
   el('em',null,c.phase==='away'?'':c.agl>2?Math.round(c.agl)+' m '+Math.round(c.speed*KT)+' kt':c.speed>1?Math.round(c.speed*KT)+' kt':''));
  row.onclick=()=>{state.auto=false;state.follow=state.follow===c.id?null:c.id;if(state.follow&&c.phase!=='away'){const g=groundPos(c);lookAt(g.x,g.y,Math.max(typeof zoom==='number'?zoom:1,c.kind==='jet'?5:7));}paint();};
  list.append(row);
 }
 feed.replaceChildren();
 for(const e of R.events.slice(-6).reverse()){
  const row=el('div','ab-feed');row.append(el('em',null,e.clock),document.createTextNode(e.text));
  if(e.x!=null)row.onclick=()=>{state.auto=false;state.follow=e.craft&&craftOf(s,e.craft)?e.craft:null;const g=groundPos(e);lookAt(g.x,g.y,Math.max(zoom,5));paint();};
  feed.append(row);
 }
 /* the one line, with the numbers as they are */
 const F=state.follow?s.airbaseForces(state.follow):null;
 eq.replaceChildren();plot.style.display=F&&state.forces?'block':'none';
 if(F&&state.forces){
  const kn=(v     )=>(v/1000).toFixed(0)+' kN',pc=(v     )=>Math.round(100*v/F.W)+' %';
  if(F.kind==='jet'){
   eq.append(el('div',null,F.callsign+' · '+Math.round(F.v*KT)+' kt'+(F.gnd?' on her wheels':' flying, '+Math.round(F.agl)+' m up')+' · stalls at '+Math.round(F.vStall*KT)+' kt'));
   const l1=el('div');l1.append(el('i',null,'on her wheels  N = W − L = '),document.createTextNode(kn(F.W)+' − '+kn(F.L)+' = '+kn(F.gnd?F.N:0)+'  ('+pc(F.gnd?F.N:0)+')'));
   /* (7.24) in the cable the sum has a fourth term, and it is the one that stops her */
   const C=F.pull>0?F.pull:0,net=F.T-F.D-F.F-C;
   const l2=el('div');l2.append(el('i',null,'along her run  T − D − F'+(C?' − C':'')+' = '),document.createTextNode(kn(F.T)+' − '+kn(F.D)+' − '+kn(F.F)+(C?' − '+kn(C):'')+' = '+kn(net)+'  → '+(net/F.mass).toFixed(1)+' m/s²'+(C?'  (C: the cable)':'')));
   eq.append(l1,l2);
  }else eq.append(el('div',null,F.callsign+' · rotor at '+Math.round(F.spin*100)+' % · '+(F.gnd?pc(F.N)+' of her weight still on her wheels':Math.round(F.agl)+' m up, '+Math.round(F.v*KT)+' kt')));
  drawPlot(F);
 }
}
/* The last minute of the followed aircraft: her speed (the line), the share of her weight the wing carries (the
   filled part), and the weight on her wheels going to nothing as the two meet. */
function drawPlot(F     ){
 const H0     =state.hist;
 if(!H0.length||H0[H0.length-1].t!==sim.time){H0.push({t:sim.time,id:F.id,v:F.v,l:F.L/F.W,vs:F.vStall||0});}
 while(H0.length&&(H0[0].id!==F.id||sim.time-H0[0].t>60))H0.shift();
 const x     =plot.getContext('2d'),w=plot.width,h=plot.height;x.clearRect(0,0,w,h);
 if(H0.length<2)return;
 const vmax=Math.max(40,...H0.map((q     )=>q.v),F.vStall||0)*1.1,X=(q     )=>w-(sim.time-q.t)/60*w,Yv=(v     )=>h-4-(v/vmax)*(h-10);
 x.fillStyle='#8fb58588';x.beginPath();x.moveTo(X(H0[0]),h);for(const q of H0)x.lineTo(X(q),h-Math.min(1.2,q.l)*(h-10)/1.2);x.lineTo(X(H0[H0.length-1]),h);x.fill();
 x.strokeStyle='#5c7d52';x.setLineDash([4,4]);x.beginPath();x.moveTo(0,h-(h-10)/1.2);x.lineTo(w,h-(h-10)/1.2);x.stroke();x.setLineDash([]);
 if(F.vStall){x.strokeStyle='#9d4b3c';x.setLineDash([2,5]);x.beginPath();x.moveTo(0,Yv(F.vStall));x.lineTo(w,Yv(F.vStall));x.stroke();x.setLineDash([]);}
 x.strokeStyle='#2f3f45';x.lineWidth=2;x.beginPath();H0.forEach((q     ,i     )=>i?x.lineTo(X(q),Yv(q.v)):x.moveTo(X(q),Yv(q.v)));x.stroke();x.lineWidth=1;
 x.fillStyle='#2f3f45';x.font='600 15px ui-monospace,monospace';x.fillText('speed',6,16);x.fillStyle='#5c7d52';x.fillText('lift ÷ weight',70,16);x.fillStyle='#9d4b3c';x.fillText('stall',196,16);
}

/* ---- AUTO, and following ------------------------------------------------------------------------------------ */

function choose(s     ){
 const A=s.airbase;let best=null,bw=0;
 /* (7.24) an emergency comes before everything: her, from her call to her stand; then the crew winding the cable in */
 if(A.crash){
  const C=A.crash,p=C.p,ph=p.base.phase;
  if(s.aircraft.includes(p)&&['inbound','final','goaround','rollout','stuck','towed'].includes(ph))return{id:p.id,zoom:ph==='inbound'||ph==='goaround'?3.2:ph==='stuck'||ph==='towed'?8:4.5};
  if(C.tender&&C.state!=='done'&&C.state!=='home')return{id:null,at:C.tender.v,zoom:8};
 }
 for(const p of A.craft){const w=WORTH[p.base.phase]||0;if(w>bw&&(p.base.kind==='jet'?s.aircraft.includes(p):p.state!=='WAITING'&&p.state!=='GONE')){bw=w;best=p;}}
 /* the drill and the casualty are men on the ground: the lorry, the helicopter they are at */
 if(A.casevac&&bw<7)return{id:A.casevac.h.id,zoom:9};
 if(A.drill&&bw<6)return{id:A.drill.state==='drive'||A.drill.state==='home'||A.drill.state==='muster'||A.drill.state==='remount'?null:A.drill.heli.id,at:A.drill.v,zoom:9};
 return best?{id:best.id,zoom:best.base.kind==='jet'?(['roll','rollout','final','climb','goaround','inbound'].includes(best.base.phase)?3.2:6):7}:null;
}
function tick(){
 const s=live();
 if(s!==state.sim){state.sim=s;state.follow=null;state.hist.length=0;state.lit=-1;
  /* a base just opened: the map on the compound, where the look begins */
  if(s){const o=s.place.origin||{x:0,y:0};setTimeout(()=>{if(live()===s)lookAt(o.x+80,o.y+60,7);},60);}
  paint();}
 if(!s)return;
 /* the field's lamps are lit and put out by the tower: the place's mesh is made again when they change */
 const lit=s.airbase.lit?s.airbase.lit.n:0;
 if(lit!==state.lit){state.lit=lit;if(GL&&GL.placeRebuild)GL.placeRebuild();}
 if(state.auto&&performance.now()>state.swapAt){
  const c=choose(s);
  if(c&&(c.id!==state.follow||c.at)){state.follow=c.id;state.at=c.at||null;state.zoomTo=c.zoom;state.swapAt=performance.now()+7000;}
  else if(!c){state.at=null;}
 }
 const p=state.follow?craftOf(s,state.follow):null,at=state.auto&&state.at&&!p?state.at:p;
 if(at&&(state.auto||state.follow)&&!(p&&p.base.phase==='away')){
  const g=groundPos(at);
  if(g.x>-150&&g.y>-150&&g.x<s.map.w+150&&g.y<s.map.h+150)lookAt(g.x,g.y,state.auto?state.zoomTo:0);
 }
}
setInterval(()=>{try{tick();}catch(e){}},1000/30);
setInterval(()=>{try{paint();}catch(e){}},250);

/* ---- the forces, drawn on her -------------------------------------------------------------------------------- */

/* On the map's own canvas, over the aircraft: each force an arrow from where it acts, all to one scale (a force equal
   to her weight is twelve metres long on the ground she stands on), in the same colours as the board's line. */
if(typeof effects==='function'){
 const prior=effects;
 effects=function(){
  prior();
  const s=live();
  if(!s||!state.forces||!state.follow||typeof ctx==='undefined'||typeof project!=='function')return;
  if(window.CinderGL&&CinderGL.pov&&CinderGL.pov.on)return;
  const F=s.airbaseForces(state.follow);if(!F||F.phase==='away')return;
  const g=s.heightAt?s.heightAt(Math.max(0,Math.min(s.map.w,F.x)),Math.max(0,Math.min(s.map.h,F.y))):0,z0=Math.max(.2,(F.kind==='jet'?F.z-g:F.agl)),
   c=Math.cos(F.heading),sn=Math.sin(F.heading),K=20/F.W;
  /* (the names and numbers go in a key beside her, each in its arrow's colour: written at the arrows' tips they lay
     on one another whenever two forces pointed the same way) */
  const key       =[];
  const arrow=(x0     ,y0     ,zz0     ,x1     ,y1     ,zz1     ,col     ,text     )=>{
   if(text)key.push([col,text]);
   const a=project(x0,y0,zz0),b=project(x1,y1,zz1),L=Math.hypot(b.x-a.x,b.y-a.y);if(L<3)return;
   ctx.strokeStyle='#10161a';ctx.lineWidth=5.5;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
   ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
   const ux=(b.x-a.x)/L,uy=(b.y-a.y)/L;ctx.beginPath();ctx.moveTo(b.x+ux*3,b.y+uy*3);ctx.lineTo(b.x-ux*9-uy*6,b.y-uy*9+ux*6);ctx.lineTo(b.x-ux*9+uy*6,b.y-uy*9-ux*6);ctx.fill();
  };
  const kn=(v     )=>Math.round(v/1000)+' kN';
  ctx.save();ctx.textAlign='left';ctx.lineCap='round';
  arrow(F.x,F.y,z0,F.x,F.y,z0-F.W*K,'#5d6b73','weight '+kn(F.W));
  if(F.L>F.W*.02)arrow(F.x,F.y,z0,F.x,F.y,z0+F.L*K,'#5c9d52','lift '+kn(F.L));
  if(F.T>F.W*.01)arrow(F.x+c*4,F.y+sn*4,z0,F.x+c*(4+F.T*K),F.y+sn*(4+F.T*K),z0,'#d9822b','thrust '+kn(F.T));
  if(F.D>F.W*.01)arrow(F.x-c*5,F.y-sn*5,z0,F.x-c*(5+F.D*K),F.y-sn*(5+F.D*K),z0,'#4a7fb5','drag '+kn(F.D));
  if(F.gnd&&F.N>F.W*.02)arrow(F.x-sn*2.2,F.y+c*2.2,.05,F.x-sn*2.2,F.y+c*2.2,.05+F.N*K,'#8a5fb0','on her wheels '+kn(F.N));
  if(F.gnd&&F.F>F.W*.01)arrow(F.x-c*2,F.y-sn*2,.1,F.x-c*(2+F.F*K),F.y-sn*(2+F.F*K),.1,'#b5483a',(F.brake>.2?'brakes ':'tyres ')+kn(F.F));
  /* (7.24) the arresting cable's pull, at her hook */
  if(F.gnd&&F.pull>F.W*.01)arrow(F.x-c*6,F.y-sn*6,.35,F.x-c*(6+F.pull*K),F.y-sn*(6+F.pull*K),.35,'#d7b93a','the cable '+kn(F.pull));
  {const at=project(F.x,F.y,z0),x0=at.x+70,y0=at.y-36-key.length*8;
   ctx.font='600 12px ui-monospace,monospace';
   const wide     =Math.max(...key.map(k=>ctx.measureText(k[1]).width))+30;
   ctx.fillStyle='#10161ad9';ctx.fillRect(x0,y0,wide,key.length*17+8);
   key.forEach(([col,text],i)=>{ctx.fillStyle=col;ctx.fillRect(x0+7,y0+8+i*17,11,11);ctx.fillStyle='#fff';ctx.fillText(text,x0+24,y0+18+i*17);});}
  ctx.restore();
 };
}

window.CinderAirbaseUI={open:(on     )=>{state.open=on!==false;paint();},follow:(id     )=>{state.auto=false;state.follow=id;paint();},auto:(on     )=>{state.auto=on!==false;paint();},
 forces:(on     )=>{state.forces=on!==false;paint();},lookAt,state};
})();
