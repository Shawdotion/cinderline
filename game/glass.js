/* GENERATED from src/glass.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Quiet glass: the first step of the Instrument (showcase/reading/visions-2026-11-01.md, THE INSTRUMENT).

   Clear view 7.7 gave the battle four fifths of the screen by hiding what the section cards said: what each section is
   doing, why, and whether it is in trouble. Quiet glass gives that back without the cards, by making the normal state
   silent, the way a glass cockpit stays dark while all is well:

     THE RING ROW  each section a ring at the foot of the screen, with four arcs in fixed places: men standing (top),
                   ammunition (right), the men not pinned (bottom), the net (left). A sound section on the net is a closed
                   grey ring, so a row of sound sections is a row of identical rings and a broken one is seen before it is
                   read. In the middle is the drill in one word, on a solid disc for AUTO and a hollow one for MINE.
     THE RISE      when a section's WHAT or WHY changes, the new sentence stands over its ring for six seconds.
     THE NEWS DOT  an amber dot on a ring while the section has news the camera has not been to see.
     HALOS         for each section and each of the Director's moments that is off the screen, an arc at the screen's edge,
                   cut from a circle centred on the place: the more of it shows, the nearer the place (Baudisch and
                   Rosenholtz's Halo, 2003).

   Presentation only. It reads the battle as fields, through the section cards' own reading (ux-sections.js) and the
   Director's moments as director.js keeps them, and it calls nothing that makes or keeps something the first time it is
   asked, so a battle is the same to the bit with it on and off (test-glass). It is drawn in CLEAR with the deck folded;
   FULL keeps the cards, and the switch in the view tools' ⋯ puts the chips back. */
(function(root){
'use strict';

/* ---- the ring ----------------------------------------------------------------------------------------------------- */

/* The quarter each arc owns, as [start, end] in degrees clockwise from three o'clock, with a small gap between
   quarters so that four full arcs still read as one closed ring. */
const GAP=7;
const QUARTER     ={str:[-135+GAP/2,-45-GAP/2],amm:[-45+GAP/2,45-GAP/2],prs:[45+GAP/2,135-GAP/2],net:[135+GAP/2,225-GAP/2]};

/* The drill in one word, from the section's own drill (ai-section.js): a leader reading the ground or a door says READ
   until his reading is due (minds.js, cqc.js); a base of fire says FIRE once it is firing, and MOVE on its way there;
   a section reacting to contact is returning fire. Before the drill has a section, its task stands in. */
const DRILL     ={TRAVEL:'MOVE',BOUND:'BOUND',REACT:'FIRE',HASTY:'ASLT',ASSEMBLE:'ASLT',ASSAULT:'ASLT',CLEAR:'ASLT',
 CONSOLIDATE:'HOLD',DEFEND:'HOLD',HOLD:'HOLD',RESERVE:'HOLD',WITHDRAW:'BACK'};
const WORD     ={MOVE:'MOVE',ATTACK:'ASLT',SUPPORT:'FIRE',DEFEND:'HOLD',SECURE:'HOLD',RESERVE:'HOLD',WITHDRAW:'BACK',CLEAR:'ASLT'};
function word(r     ,now     ){
 if(!r||!r.men||!r.men.length)return '';
 /* a drone crew flies or does not (drone-crews.js says which on its card) */
 if(r.crew)return /^Drone crew — Flying/.test(r.crew.doing||'')?'FLY':'';
 const sec=r.sec,due=(o     )=>!!o&&typeof o.due==='number'&&typeof now==='number'&&now<o.due;
 if(sec&&(due(sec.reading)||due(sec.cqc&&sec.cqc.doorRead)))return 'READ';
 if(sec&&sec.drill==='SUPPORT')return sec.phase==='firing'?'FIRE':'MOVE';
 if(sec&&DRILL[sec.drill])return DRILL[sec.drill];
 const t=sec&&sec.task||r.node&&r.node.order&&r.node.order.task||null;
 return t?WORD[t.type]||String(t.type||'').slice(0,4).toUpperCase():'';
}

/* The four arcs, each a share of its quarter, with the flags the cards carried as how bad each is: an arc is grey while
   all is well, amber where the card would have shown a warning, red where it would have shown trouble. `heard` is the
   seconds since the section's leader was last heard on the net, `period` the SITREP period. A SITREP is made every
   period on the net's one-second tick and takes up to two seconds to arrive by radio or relay, so the net arc stays full
   for a period and three seconds, then empties over the next two periods; it is broken outright at NO COMMS. */
function ring(r     ,heard     ,period     ){
 if(!r)return null;
 const men=r.men?r.men.length:0;
 /* Nobody left: no arcs at all, only the faint track where the ring was. */
 if(!men)return {str:0,amm:0,prs:0,net:0,sev:{str:'',amm:'',prs:'',net:''},broken:false,tone:'',auto:r.reins==='auto',gone:true};
 const standing=r.men?r.men.filter((u     )=>!u.incapacitated).length:0;
 const n=Math.max(1,men),half=Math.ceil(men/2);
 const P=period>0?period:4;
 /* A leader riding in a vehicle is still on the net (ai-net.js present), though he is not "alive" on the ground. */
 const L=r.leader,onNet=!!L&&(L.alive||!!(L.mounted&&L.embarkedUnit&&!L.dead));
 let net=1;
 if(r.lost)net=0;
 else if(!onNet)net=0;
 else if(typeof heard==='number'&&heard>P+3)net=Math.max(0,1-(heard-P-3)/(2*P));
 return {
  str:Math.max(0,Math.min(1,standing/Math.max(1,r.initial||men))),
  amm:Math.max(0,1-r.low/n),
  prs:Math.max(0,1-r.pinned/n),
  net,
  sev:{str:r.wounded>0?'warn':'',amm:r.low>=half&&r.low?'bad':r.low?'warn':'',prs:r.pinned>=half&&r.pinned?'bad':r.pinned?'warn':'',
   net:r.lost?'bad':''},
  broken:!!r.lost,
  tone:r.trouble?'bad':r.busy?'warn':'',
  auto:r.reins==='auto'
 };
}
/* A ring is quiet when it would be drawn closed and grey: nothing missing, nothing flagged, nothing on the core. */
function quiet(g     ){
 if(!g)return true;
 return g.str>.999&&g.amm>.999&&g.prs>.999&&g.net>.999&&!g.tone&&!g.sev.str&&!g.sev.amm&&!g.sev.prs&&!g.sev.net;
}
/* The SVG path of an arc that fills `share` of its quarter from the quarter's anticlockwise end, so that it shortens
   anticlockwise as the share falls. */
function arcPath(cx     ,cy     ,rad     ,q     ,share     ){
 const [a0,a1]=QUARTER[q];
 const s=Math.max(0,Math.min(1,share));
 if(s<.004)return '';
 const end=a0+(a1-a0)*s,rad0=a0*Math.PI/180,rad1=end*Math.PI/180;
 const x0=cx+rad*Math.cos(rad0),y0=cy+rad*Math.sin(rad0),x1=cx+rad*Math.cos(rad1),y1=cy+rad*Math.sin(rad1);
 return 'M'+x0.toFixed(2)+' '+y0.toFixed(2)+'A'+rad+' '+rad+' 0 0 1 '+x1.toFixed(2)+' '+y1.toFixed(2);
}

/* ---- the news ------------------------------------------------------------------------------------------------------ */

/* What the glass remembers of each section between looks: its last sentence, how many men it had standing, whether its
   net was lost, when its sentence last changed (for the rise), and when it last had news against when the camera last
   had it on the screen (for the dot). The first reading of a battle is not news. Times are the caller's clock.

   A drill goes back and forth between its own phases: a section on a bound says "bounding, Bravo team moving", then
   "moving to fire position", then the first again, every few seconds. A sentence the section has said within the last
   forty seconds is not news, so it does not rise again; a new task, a new plan, contact, a failure is. */
const RISE=6,RECENT=40;
function Watch(         ){this.s=new Map();}
Watch.prototype.note=function(key     ,said     ,standing     ,lost     ,t     ,seen     ){
 let e=this.s.get(key);
 if(!e){e={said,standing,lost,riseAt:-Infinity,newsAt:-Infinity,seenAt:seen?t:-Infinity,said2:new Map([[said,t]])};this.s.set(key,e);return this.state(key,t);}
 let news=false;
 e.said2.set(e.said,t);
 if(said!==e.said){
  const last=e.said2.get(said);
  if(last===undefined||t-last>RECENT){e.riseAt=t;news=true;}
  if(e.said2.size>24)for(const [k,v] of e.said2)if(t-v>RECENT)e.said2.delete(k);
 }
 if(standing<e.standing)news=true;
 if(lost&&!e.lost)news=true;
 e.said=said;e.standing=standing;e.lost=lost;
 if(seen)e.seenAt=t;
 else if(news)e.newsAt=t;
 return this.state(key,t);
};
Watch.prototype.state=function(key     ,t     ){
 const e=this.s.get(key);
 if(!e)return {rise:false,dot:false,said:''};
 return {rise:t-e.riseAt<RISE,dot:e.newsAt>e.seenAt,said:e.said,riseAt:e.riseAt};
};
Watch.prototype.clear=function(){this.s.clear();};

/* ---- halos --------------------------------------------------------------------------------------------------------- */

/* For a place drawn at (x, y) on the screen's plane, with the battle's frame f={l,t,r,b}: null when it is inside the frame;
   otherwise a circle centred on the place whose edge comes `k` pixels into the frame, so a near place shows a tight arc
   and a far one a long, flat one. */
function halo(x     ,y     ,f     ,k     ){
 if(!(isFinite(x)&&isFinite(y)))return null;
 if(x>=f.l&&x<=f.r&&y>=f.t&&y<=f.b)return null;
 const qx=Math.max(f.l,Math.min(f.r,x)),qy=Math.max(f.t,Math.min(f.b,y));
 const d=Math.hypot(x-qx,y-qy);
 return {cx:x,cy:y,r:d+(k||22),d};
}

/* How big the rings are for a row of n within w pixels: 40 px six apart while they fit, smaller as the row fills, to a
   floor of 24 px; past that the row scrolls. The word goes below 32 px, where it can no longer be read. */
function sizes(n     ,w     ){
 const per=n>0?w/n:w;
 const s=Math.max(24,Math.min(40,Math.floor(per-(per>=46?6:4))));
 return {s,gap:s>=40?6:4,word:s>=32};
}

/* When the section's leader was last heard: the time of the last SITREP his first listener has from him (the platoon
   commander, or the company's when he reports straight to it), as the net keeps it (ai-net.js readiness). A leader who
   is himself the listener is heard whenever he speaks. Read as fields; null when nobody has heard him yet. */
function heardAt(s     ,key     ){
 const net=s&&s.commandNet;if(!net||!net.squads)return null;
 const node=net.squads[key];if(!node)return null;
 let at     =null;
 const take     =(r     )=>{const v=r&&r[key];if(v&&typeof v.time==='number'&&(at===null||v.time>at))at=v.time;};
 if(net.platoons)for(const p of net.platoons)if(p.id===node.platoon)take(p.readiness);
 if(net.company)take((net.company[node.team]||{}).readiness);
 if(node.readiness&&(node.link==='self'))take({[key]:node.readiness});
 return at;
}
/* Where a section is, for the camera and its halo: the middle of its men who are up, or of all its men if none is. */
function centre(r     ){
 const up=r.men.filter((u     )=>!u.incapacitated),at=up.length?up:r.men;
 if(!at.length)return null;
 let x=0,y=0;for(const u of at){x+=u.x;y+=u.y;}
 return {x:x/at.length,y:y/at.length};
}

const api     ={QUARTER,DRILL,WORD,RISE,RECENT,word,ring,quiet,arcPath,Watch,halo,sizes,heardAt,centre};
root.CinderGlass=api;
if(typeof document==='undefined')return;

/* ---- the page ------------------------------------------------------------------------------------------------------ */

const body=document.body,q=(s     )=>document.querySelector(s),SVG='http://www.w3.org/2000/svg';
const KEY='cinderline.glass';
const state=(()=>{try{return JSON.parse(localStorage.getItem(KEY)       )||{};}catch(e){return{};}})();
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}
const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href='glass.css';document.head.append(sheet);

/* The rise and the halos keep to the wall clock (a line stands six seconds of the player's time, at any speed); the
   gallery sets this to the battle's clock to measure. */
api.clock=()=>performance.now()/1000;
const battle=()=>typeof sim!=='undefined'?sim:null;
const watch=new (Watch       )();
let forSim     =null,on=state.off!==true,wasShown=false,litHalos=0;
/* What the last look found, for the frame's halos and for the measures: every place with its kind and tone. */
/* Marks lit at the last look: rings drawn other than closed and grey (some of it standing, such as a ring a section's
   losses have opened), cores tinted by contact or trouble, flagged arcs, news dots, rises and halos lit. */
let places       =[],lit={rings:0,tones:0,flags:0,dots:0,rises:0,halos:0},frameRect={l:0,t:0,r:innerWidth,b:innerHeight};

function shown(){return on&&!!window.CinderClear&&CinderClear.view()==='clear'&&!body.classList.contains('cv-deck-open');}
/* Through a man's eyes or the free camera the map's projection is not the screen's, and the halos stand down. */
function mapView(){
 const GL=window.CinderGL;
 if(GL&&GL.pov&&GL.pov.on)return false;
 if(window.CinderFreeCam&&CinderFreeCam.active&&CinderFreeCam.active())return false;
 return typeof project==='function';
}
/* The part of the window the battle has: under the top bar, over the deck, and left of the right-hand column. */
function frameNow(){
 const top=q('#uiTop'),side=q('.right-stack'),foot=q('footer');
 let t=0,b=innerHeight,r=innerWidth;
 if(top&&top.getClientRects().length)t=Math.max(t,top.getBoundingClientRect().bottom);
 if(side&&side.getClientRects().length&&getComputedStyle(side).display!=='none'){const sr=side.getBoundingClientRect();if(sr.height>40)r=Math.min(r,sr.left);}
 if(foot&&foot.getClientRects().length){let lo=b;for(const c of foot.children){const cr=c.getBoundingClientRect();if(cr.height>0&&cr.top<lo)lo=cr.top;}b=Math.min(b,lo);}
 return {l:4,t:t+4,r:r-4,b:b-4};
}
function onScreen(p     ,f     ){
 if(!p||!mapView())return false;
 const s=project(p.x,p.y,0);
 return s.x>=f.l&&s.x<=f.r&&s.y>=f.t&&s.y<=f.b;
}

/* ---- the rings ---- */

function el(tag     ,cls     ,attrs      ){const e=document.createElementNS(SVG,tag);if(cls)e.setAttribute('class',cls);if(attrs)for(const k in attrs)e.setAttribute(k,attrs[k]);return e;}
const C=20,RAD=16.5;
function makeRing(){
 const g=el('svg','qg-ring',{viewBox:'0 0 40 50','aria-hidden':'true'});
 g.append(el('circle','qg-disc',{cx:C,cy:C,r:19}),el('circle','qg-track',{cx:C,cy:C,r:RAD}));
 for(const k of ['str','amm','prs','net'])g.append(el('path','qg-a qg-'+k));
 g.append(el('circle','qg-core',{cx:C,cy:C,r:10.5}));
 const w=el('text','qg-word',{x:C,y:C});g.append(w);
 g.append(el('circle','qg-dot',{cx:33.6,cy:6.4,r:3.6}));
 const n=el('text','qg-name',{x:C,y:48});g.append(n);
 return g;
}
function makeHull(){
 const g=el('svg','qg-hull',{viewBox:'0 0 40 50','aria-hidden':'true'});
 g.append(el('rect','qg-disc',{x:1.5,y:1.5,width:37,height:37,rx:8}),el('rect','qg-track',{x:4,y:4,width:32,height:32,rx:6.5}));
 g.append(el('rect','qg-a qg-hp',{x:4,y:4,width:32,height:32,rx:6.5,pathLength:100}));
 g.append(el('text','qg-word',{x:C,y:C}),el('text','qg-name',{x:C,y:48}));
 return g;
}
function setText(e     ,s     ){if(e.textContent!==s)e.textContent=s;}
function setCls(e     ,c     ){if(e.getAttribute('class')!==c)e.setAttribute('class',c);}
/* A name to go under a ring, in what fits: GROUP 12 is G12, a vehicle's crew is CREW, a word of up to seven letters is
   itself. */
function shortName(key     ,crew     ){
 const k=String(crew&&crew.call||key),m=k.match(/^([A-Z])[A-Z]* (d+)$/);
 return m?m[1]+m[2]:/ CREW /.test(k)?'CREW':k.length>7?k.slice(0,7):k;
}
function paintRing(card     ,r     ,g     ,w     ,word     ,size     ){
 let svg=card.querySelector(':scope > .qg-ring');
 if(!svg){svg=makeRing();card.append(svg);}
 for(const k of ['str','amm','prs','net']){
  const p=svg.querySelector('.qg-'+k),d=arcPath(C,C,RAD,k,g[k]);
  if(p.getAttribute('d')!==d)p.setAttribute('d',d);
  setCls(p,'qg-a qg-'+k+(g.sev[k]?' '+g.sev[k]:'')+(k==='net'&&g.broken?' broken':''));
 }
 /* NO COMMS: the net arc is drawn whole, broken, so that it is seen as broken rather than as missing. */
 if(g.broken){const p=svg.querySelector('.qg-net');p.setAttribute('d',arcPath(C,C,RAD,'net',1));}
 setCls(svg.querySelector('.qg-core'),'qg-core '+(g.auto?'auto':'mine')+(g.tone?' '+g.tone:''));
 setText(svg.querySelector('.qg-word'),size.word?word:'');
 setText(svg.querySelector('.qg-name'),size.word?shortName(r.key,r.crew):'');
 setCls(svg,'qg-ring'+(w.dot?' news':'')+(w.rise?' rising':''));
}
function paintHull(card     ,v     ){
 let svg=card.querySelector(':scope > .qg-hull');
 if(!svg){svg=makeHull();card.append(svg);}
 const s=battle(),c=s.vehicleClass?s.vehicleClass(v):null;
 const share=Math.max(0,Math.min(1,(v.hp||0)/Math.max(1,v.maxHp||500)));
 const out=!!(v.knockedOut||v.destroyed||v.hp<=0);
 const p=svg.querySelector('.qg-hp');
 const dash=(out?100:share*100).toFixed(1)+' 100';
 if(p.getAttribute('stroke-dasharray')!==dash)p.setAttribute('stroke-dasharray',dash);
 setCls(p,'qg-a qg-hp'+(out?' bad':share<.5?' warn':''));
 setText(svg.querySelector('.qg-word'),c&&c.name?String(c.name).slice(0,5).toUpperCase():'');
 setText(svg.querySelector('.qg-name'),'');
}

/* ---- the rise ---- */

const riseBox=document.createElement('div');riseBox.id='qgRise';body.append(riseBox);
const lines=new Map();
/* The rising sentences stand in one column over the ring row, the newest nearest the rings, at most four at once: a
   company's new plan reaches several sections in the same second, and a staircase of them would cover the fight it is
   about. Each line is cut at the battle's edge; its ring is lit while its line is up, and the hover has the sentence
   whole. */
const MAXRISE=4,ROW=19;
function layRises(rs     ){
 const show=rs.slice().sort((a     ,b     )=>b.riseAt-a.riseAt).slice(0,MAXRISE);
 const want=new Set(show.map((x     )=>x.key));
 for(const [k,e] of lines)if(!want.has(k)){e.line.remove();lines.delete(k);}
 const row=q('footer .units'),rr=row&&row.getBoundingClientRect();
 if(!rr)return;
 const left=Math.max(6,rr.left),maxW=Math.max(160,Math.min(560,frameRect.r-left-6));
 show.forEach((x     ,i     )=>{
  let e=lines.get(x.key);
  if(!e){e={line:document.createElement('div')};e.line.className='qg-line';
   e.line.append(document.createElement('b'),document.createElement('span'));riseBox.append(e.line);lines.set(x.key,e);}
  setText(e.line.firstChild,x.name);setText(e.line.lastChild,x.text);
  e.line.className='qg-line'+(x.tone?' '+x.tone:'');
  e.line.style.left=left+'px';e.line.style.maxWidth=maxW+'px';
  e.line.style.bottom=(innerHeight-rr.top+4+i*ROW)+'px';
 });
 return show.length;
}

/* ---- one look ---- */

function look(){
 const s=battle();
 if(!shown()||!s||!s.squads||!window.CinderSections){places=[];lit={rings:0,tones:0,flags:0,dots:0,rises:0,halos:0};layRises([]);wasShown=false;return;}
 /* A new battle, or the glass back after FULL or the open deck (where the cards said it all): what is there now is
    where it starts from, not news. */
 if(s!==forSim||!wasShown){watch.clear();forSim=s;}
 wasShown=true;
 const t=api.clock(),f=frameRect=frameNow(),P=(S=>S&&S.netModel&&S.netModel.sitrepEvery)(window.CinderSim&&CinderSim.Simulation)||4;
 const units=q('footer .units');
 const cards=units?[...units.querySelectorAll('.unit-card[data-squad],.unit-card[data-vehicle]')]:[];
 const size=sizes(cards.length,units?Math.min(innerWidth*.44,640):640);
 body.style.setProperty('--qg-size',size.s+'px');body.style.setProperty('--qg-gap',size.gap+'px');
 const next=[],rises=[];const n={rings:0,tones:0,flags:0,dots:0,rises:0,halos:0};
 for(const card of cards){
  if(card.dataset.vehicle!=null){
   const v=(s.vehicles||[]).find((x     )=>String(x.id)===card.dataset.vehicle);if(!v)continue;
   paintHull(card,v);
   next.push({kind:'veh',key:'v'+v.id,x:v.x,y:v.y,tone:(v.knockedOut||v.destroyed||v.hp<=0)?'bad':'',card});
   continue;
  }
  const r=CinderSections.read(card.dataset.squad);if(!r)continue;
  const at=heardAt(s,r.key);
  const g     =ring(r,at===null?null:s.time-at,P);
  const c=centre(r);
  const standing=r.men.filter((u     )=>!u.incapacitated).length;
  const said=r.what+' · '+r.why;
  const w=watch.note(r.key,said,standing,r.lost,t,onScreen(c,f));
  paintRing(card,r,g,w,word(r,s.time),size);
  if(!quiet(g))n.rings++;if(g.tone)n.tones++;if(g.sev.str||g.sev.amm||g.sev.prs||g.sev.net)n.flags++;if(w.dot)n.dots++;
  if(w.rise){n.rises++;rises.push({key:r.key,card,name:shortName(r.key,r.crew),text:said,tone:g.tone,riseAt:w.riseAt});}
  if(c)next.push({kind:'sec',key:r.key,x:c.x,y:c.y,tone:g.broken?'bad':g.tone||(quiet(g)?'':'warn'),broken:g.broken,dot:w.dot,card});
 }
 /* The Director's moments, as it ranks them; an enemy's only where our side's picture has him (its seen0). */
 const DS=window.CinderDirector;
 const St=DS&&DS.stateOf?DS.stateOf(s):null;
 if(St&&St.top)for(const m of St.top){
  if(!m.alive)continue;
  if(m.side!==0&&!(St.seen0&&St.seen0.has(m.id)))continue;
  const u=s.units[m.id];if(!u)continue;
  const M=St.m,ok=M&&m.id<M.cap;
  const rate=ok?M.sh[m.id]*6:0,hit=ok?Math.max(M.wT[m.id],M.dT?M.dT[m.id]:-1e9):-1e9;
  next.push({kind:'mom',key:'m'+m.id,x:u.x,y:u.y,score:m.score,rate,hitAgo:s.time-hit,text:m.text,id:m.id});
 }
 places=next;
 /* rises counts the lines on the screen; a section past the fourth is lit on its ring only */
 n.rises=layRises(rises)||0;
 n.halos=litHalos;lit=n;
}

/* ---- halos ---- */

const halo2=document.createElement('canvas');halo2.id='qgHalo';
/* Over both of the battle's canvases (the GL world and the map's own layer over it) and under every panel: straight after
   whichever of the two comes last, at its stacking level. */
function placeCanvas(){
 const cs=[q('#world3d'),q('#battlefield')].filter(c=>c&&c.parentNode===body);
 const after=cs.sort((a,b)=>a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1).pop();
 if(after&&halo2.previousElementSibling!==after){after.after(halo2);const z=getComputedStyle(after).zIndex;halo2.style.zIndex=z==='auto'?'':z;}
 else if(!after&&!halo2.parentNode)body.prepend(halo2);
}
placeCanvas();
const TONE     ={'':'#d3dbde',warn:'#dca54a',bad:'#e06a52'};
let drawn       =[];
function drawHalos(){
 const dpr=Math.min(2,window.devicePixelRatio||1),Wd=innerWidth,Hd=innerHeight;
 const want=shown()&&mapView()&&places.length>0;
 /* Nothing drawn last frame and nothing to draw now: the canvas is already clear. */
 if(!want&&!drawn.length){litHalos=0;return;}
 if(halo2.width!==Math.round(Wd*dpr)||halo2.height!==Math.round(Hd*dpr)){halo2.width=Math.round(Wd*dpr);halo2.height=Math.round(Hd*dpr);}
 const x     =halo2.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,Wd,Hd);
 drawn=[];let count=0;
 if(!want){litHalos=0;return;}
 const f=frameRect,s=battle();
 x.save();x.beginPath();x.rect(f.l,f.t,f.r-f.l,f.b-f.t);x.clip();
 for(const p of places){
  if(p.kind==='veh')continue;
  const sp=project(p.x,p.y,0),h=halo(sp.x,sp.y,f,p.kind==='mom'?16:22);
  if(!h)continue;
  x.beginPath();x.arc(h.cx,h.cy,Math.min(h.r,40000),0,Math.PI*2);
  if(p.kind==='sec'){
   x.lineWidth=2.2;x.setLineDash(p.broken?[5,4]:[]);
   x.strokeStyle=TONE[p.tone]||TONE[''];x.globalAlpha=p.tone?.9:.5;x.stroke();
   if(p.dot){x.setLineDash([]);x.lineWidth=4;x.strokeStyle='#f0a93a';x.globalAlpha=.85;x.beginPath();x.arc(h.cx,h.cy,Math.min(h.r,40000),0,Math.PI*2);x.stroke();}
   /* lit by the fight: a section's halo in its ring's colours; one amber only for news is the dot's, counted there */
   if(p.tone)count++;
  }else{
   /* A moment's arc brightens with the rate its man is firing and keeps a red rim ten seconds after a man is hit there. */
   const glow=Math.min(1,.25+p.rate/60);
   x.setLineDash([]);x.lineWidth=1.6;x.strokeStyle='#f3e6c4';x.globalAlpha=glow;x.stroke();
   if(p.hitAgo<10){x.beginPath();x.arc(h.cx,h.cy,Math.min(h.r,40000)+3,0,Math.PI*2);x.lineWidth=1.6;x.strokeStyle='#e06a52';x.globalAlpha=.9*(1-p.hitAgo/10);x.stroke();}
   if(glow>.4||p.hitAgo<10)count++;
  }
  drawn.push({p,h});
 }
 x.restore();x.globalAlpha=1;x.setLineDash([]);
 litHalos=count;lit.halos=count;
}

/* ---- the camera there ---- */

/* A short glide of the map to the place, the way the Director follows a man; any key that moves the camera ends it. */
let glide     =null;
function flyTo(x     ,y     ){
 if(!mapView())return;
 glide={x,y,until:performance.now()+700};
}
addEventListener('keydown',e=>{if(glide&&/^(Key[WASDQE]|Arrow)/.test(e.code))glide=null;},true);
function glideStep(dt     ){
 if(!glide)return;
 if(performance.now()>glide.until||!mapView()){glide=null;return;}
 const p=project(glide.x,glide.y,0),k=Math.min(1,dt*9),dx=W/2-p.x,dy=H*.49-p.y;
 pan.x+=dx*k;pan.y+=dy*k;
 if(Math.abs(dx)<1&&Math.abs(dy)<1)glide=null;
}
function sectionCentre(key     ){const r=window.CinderSections&&CinderSections.read(key);return r&&centre(r);}
addEventListener('dblclick',(e     )=>{
 const card=e.target&&e.target.closest&&e.target.closest('footer .unit-card');
 if(!card||!shown())return;
 if(card.dataset.squad){const c=sectionCentre(card.dataset.squad);if(c)flyTo(c.x,c.y);}
 else if(card.dataset.vehicle!=null){const s=battle(),v=s&&(s.vehicles||[]).find((x     )=>String(x.id)===card.dataset.vehicle);if(v)flyTo(v.x,v.y);}
});
/* A press on the battle within a few pixels of a halo takes the camera there and goes no further, so it is not also
   an order; the click that follows it is swallowed too. */
let swallow=0;
function haloAt(cx     ,cy     ){
 let best=null,bd=9;
 for(const d of drawn){const dd=Math.abs(Math.hypot(cx-d.h.cx,cy-d.h.cy)-d.h.r);if(dd<bd){bd=dd;best=d;}}
 return best;
}
addEventListener('pointerdown',e=>{
 if(!shown()||!drawn.length||e.button!==0)return;
 const t     =e.target;if(!t||!(t.id==='world3d'||t.id==='battlefield'||t===halo2))return;
 const f=frameRect;if(e.clientX<f.l||e.clientX>f.r||e.clientY<f.t||e.clientY>f.b)return;
 const hit=haloAt(e.clientX,e.clientY);if(!hit)return;
 e.preventDefault();e.stopImmediatePropagation();swallow=performance.now()+500;
 flyTo(hit.p.x,hit.p.y);
},true);
for(const type of ['mousedown','mouseup','pointerup','click'])addEventListener(type,e=>{if(performance.now()<swallow){e.preventDefault();e.stopImmediatePropagation();}},true);

/* ---- the switch ---- */

function setOn(v     ){
 on=!!v;state.off=!on;save();
 body.classList.toggle('qg-on',on);
 if(sw){sw.classList.toggle('on',on);sw.title=on?'Rings: the sections as rings, their news and the halos (on). Click for the chips':'Rings are off: the sections as chips, as in 7.7. Click for the rings';}
 look();
}
let sw     =null;
const tools=q('.view-tools');
if(tools){
 sw=document.createElement('button');sw.type='button';sw.id='qgSwitch';sw.textContent='RINGS';
 sw.addEventListener('pointerdown',(e     )=>e.stopPropagation());
 sw.onclick=(e     )=>{e.stopPropagation();setOn(!on);};
 const more=q('#cvTools');if(more)more.before(sw);else tools.append(sw);
}
setOn(on);

let last=performance.now();
function frame(){
 const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;
 glideStep(dt);
 drawHalos();
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
setInterval(()=>{placeCanvas();look();},250);

Object.assign(api,{on:()=>on,setOn,look,draw:drawHalos,flyTo,lit:()=>({...lit}),places:()=>places.map(p=>({kind:p.kind,key:p.key,x:p.x,y:p.y,tone:p.tone,dot:!!p.dot})),
 frame:()=>({...frameRect}),watch});
})(typeof globalThis!=='undefined'?globalThis:this);
