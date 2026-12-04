/* GENERATED from src/headquarters-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Drawing the base of operations, and letting you look at whoever is in it.

   A plan view rather than the isometric the battlefield uses, because a compound is a thing
   you read the shape of rather than a thing you fight over: rooms as rectangles, people as
   figures walking between them, and everything labelled. It runs in real time while the
   screen is open and stops when it is not, because a headquarters with nobody watching it does
   not need to be simulated.

   Everybody in it is clickable. The wounded man in the third bed is the wounded man in the
   order of battle, and clicking him opens the same record. */
(function(){
'use strict';
const HQ=window.CinderHQ;
if(!HQ)return;
const q=(s     )=>document.querySelector(s);
const el=(tag     ,cls     ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;
 if(text!==undefined)n.textContent=text;return n;};

/* ---- the panel ---------------------------------------------------------------------------------- */

const panel=el('div','overlay hidden');
panel.id='hqPanel';
panel.setAttribute('role','dialog');
panel.setAttribute('aria-label','Headquarters');
panel.innerHTML=
 '<div class="hq-shell">'+
  '<div class="hq-head">'+
   '<div class="hq-title"><span class="cc-eyebrow">HEADQUARTERS / REAR AREA</span>'+
   '<h2>The base of operations.</h2><p id="hqHeadline"></p></div>'+
   '<div class="hq-actions">'+
    '<button id="hqClose">RETURN</button>'+
   '</div>'+
  '</div>'+
  '<div class="hq-body">'+
   '<canvas id="hqPlan" width="1080" height="680"></canvas>'+
   '<aside class="hq-side">'+
    '<div class="hq-watch" id="hqWatch"></div>'+
    '<div class="hq-rooms" id="hqRooms"></div>'+
   '</aside>'+
  '</div>'+
 '</div>';
document.body.append(panel);

const canvas=q('#hqPlan'),ctx=canvas.getContext('2d');
let state     =null,last=0,raf=0,hovered     =null,watching     =null;

/* ---- the plan --------------------------------------------------------------------------------- */

const SCALE=()=>Math.min(canvas.width/112,canvas.height/70);
const px=(x     ,y     )=>({x:(x+3)*SCALE(),y:(y+3)*SCALE()});

const ROOM_TONE     ={
 inside:{fill:'#eef2ee',line:'#c3cfc8'},
 shed:{fill:'#e9ece6',line:'#bcc6ba'},
 outside:{fill:'#e5e9e2',line:'#ccd4c9'}
};

function drawPlan(campaign     ){
 const k=SCALE();
 ctx.clearRect(0,0,canvas.width,canvas.height);
 ctx.fillStyle='#e0e5de';ctx.fillRect(0,0,canvas.width,canvas.height);

 // The perimeter.
 const edge=px(0,0),far=px(106,64);
 ctx.strokeStyle='#b4bdb2';ctx.lineWidth=2;ctx.setLineDash([6,5]);
 ctx.strokeRect(edge.x-6,edge.y-6,far.x-edge.x+12,far.y-edge.y+12);
 ctx.setLineDash([]);

 for(const room of HQ.ROOMS){
  const a=px(room.x,room.y);
  const tone=ROOM_TONE[room.kind]||ROOM_TONE.inside;
  ctx.fillStyle=tone.fill;
  ctx.fillRect(a.x,a.y,room.w*k,room.h*k);
  ctx.strokeStyle=tone.line;ctx.lineWidth=room.kind==='outside'?1:1.6;
  if(room.kind==='outside')ctx.setLineDash([4,4]);
  ctx.strokeRect(a.x,a.y,room.w*k,room.h*k);
  ctx.setLineDash([]);
  ctx.fillStyle='#71858d';
  ctx.font='600 10px ui-monospace,monospace';
  ctx.textAlign='left';
  ctx.fillText(room.label.toUpperCase(),a.x+6,a.y+14);
  drawFurniture(room,k,campaign);
 }
}

/* What is in each room, read off the campaign. An empty workshop is an empty workshop. */
function drawFurniture(room     ,k     ,campaign     ){
 const props     =state.props||{};
 const a=px(room.x,room.y);
 const box=(ox     ,oy     ,w     ,h     ,fill     ,line     )=>{
  ctx.fillStyle=fill;ctx.fillRect(a.x+ox*k,a.y+oy*k,w*k,h*k);
  if(line){ctx.strokeStyle=line;ctx.lineWidth=1;ctx.strokeRect(a.x+ox*k,a.y+oy*k,w*k,h*k);}
 };
 if(room.key==='ops'){
  box(3,5,12,7,'#d8e0d6','#b9c4b6');           // the map table
  for(let i=0;i<3;i++)box(17,4+i*4,6,2.4,'#dfe4dc','#c4ccc1');
 }
 if(room.key==='signals'){
  for(let i=0;i<2;i++)box(2.5,5+i*6,5,3,'#d6dde4','#b4bfc8');
  box(9,5,5,9,'#dfe4dc','#c4ccc1');
 }
 if(room.key==='quarter'){
  // Racks, and crates on the floor for whatever is waiting at the railhead.
  for(let i=0;i<4;i++)box(2.5,4.5+i*3.2,17,1.6,'#d9d3c4','#c3bba8');
  const crates=Math.min(10,props.crates||0);
  for(let i=0;i<crates;i++)box(2+((i%5)*3.6),13.5+Math.floor(i/5)*2.6,2.6,1.9,'#c9b894','#ad9c78');
 }
 if(room.key==='medical'){
  const beds=Math.min(10,props.beds||0);
  for(let i=0;i<10;i++){
   const filled=i<beds;
   box(2.5+(i%5)*4.6,4.5+Math.floor(i/5)*6,3.6,4.2,filled?'#e7dcd6':'#e3e7e1',
    filled?'#c9b4aa':'#ccd4c9');
  }
 }
 if(room.key==='workshop'){
  for(let i=0;i<3;i++){
   const used=i<(props.hulls||0);
   box(2.5+i*7,5,5.6,12,used?'#ccd2c6':'#e3e7e1',used?'#a9b3a4':'#ccd4c9');
   if(used){ctx.fillStyle='#8e9a8b';ctx.font='9px ui-monospace,monospace';ctx.textAlign='center';
    ctx.fillText('ON BLOCKS',a.x+(5.3+i*7)*k,a.y+11.5*k);}
  }
 }
 if(room.key==='park'){
  const n=Math.min(8,(props.lorries||0));
  for(let i=0;i<n;i++)box(2+(i%4)*5.4,3.5+Math.floor(i/4)*6,4.4,2.4,'#c2c9bd','#a8b1a4');
  const broken=Math.min(3,props.broken||0);
  for(let i=0;i<broken;i++)box(2+i*5.4,12,4.4,2.4,'#d8cdc6','#bda79c');
 }
 if(room.key==='yard'){
  // Stacked timber and coils of wire, and one pile per project being built.
  for(let i=0;i<6;i++)box(2.5+i*2.6,3,1.8,6,'#cdbb95','#b2a07c');
  for(const [i,project] of (props.projects||[]).slice(0,3).entries()){
   box(20+i*5.6,3.5,4.4,4.4,'#cfd6c8','#b0bba8');
   ctx.fillStyle='#71858d';ctx.font='8px ui-monospace,monospace';ctx.textAlign='center';
   ctx.fillText(Math.round(project.done/project.labour*100)+'%',
    px(room.x,room.y).x+(22.2+i*5.6)*k,px(room.x,room.y).y+6.3*k);
  }
 }
 if(room.key==='square'){
  ctx.strokeStyle='#ccd4c9';ctx.lineWidth=1;ctx.setLineDash([3,4]);
  ctx.strokeRect(a.x+3*k,a.y+3*k,(room.w-6)*k,(room.h-6)*k);
  ctx.setLineDash([]);
 }
 if(room.key==='gate'){
  box(10,5,1.2,6,'#b7ada0','#9c9287');
  ctx.strokeStyle='#9c9287';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(a.x+11*k,a.y+8*k);ctx.lineTo(a.x+20*k,a.y+8*k);ctx.stroke();
 }
 if(room.key==='cookhouse'){
  box(2.5,4,6,3,'#d3cfc2','#bcb6a6');
  for(let i=0;i<3;i++)box(2.5,9+i*2.2,11,1.4,'#dfe4dc','#c4ccc1');
 }
 if(room.key==='barracks'){
  for(let i=0;i<8;i++)box(2+(i%4)*5,4+Math.floor(i/4)*6,3.8,4,'#e3e7e1','#ccd4c9');
 }
}

/* ---- people ------------------------------------------------------------------------------------- */

function drawPeople(){
 const k=SCALE();
 for(const person of state.people){
  const p=px(person.x,person.y);
  const r=Math.max(4.2,k*.62);
  const isHover     =hovered&&hovered.id===person.id;
  const isWatched     =watching&&watching.id===person.id;
  // A body and a head, from above.
  /* A body from above: shoulders as a short bar across the line of travel, and a head. Two
     shapes rather than one dot, because a compound with forty people in it needs them to be
     distinguishable at a glance. */
  const colour=person.campaignId?'#5d7f92':'#7e8a76';
  ctx.fillStyle=isWatched?'#5c7d52':colour;
  const across=(person.bearing||0)+Math.PI/2;
  ctx.save();
  ctx.translate(p.x,p.y);
  ctx.rotate(across);
  ctx.fillRect(-r*1.15,-r*.5,r*2.3,r);
  ctx.restore();
  ctx.beginPath();ctx.arc(p.x,p.y,r*.62,0,7);ctx.fill();
  if(person.bedbound){
   ctx.strokeStyle='#a85f45';ctx.lineWidth=1.4;
   ctx.beginPath();ctx.arc(p.x,p.y,r+2.5,0,7);ctx.stroke();
  }
  // Which way he is facing, when he is walking.
  if(person.goal){
   ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=1.4;
   ctx.beginPath();ctx.moveTo(p.x,p.y);
   ctx.lineTo(p.x+Math.cos(person.bearing)*r*2,p.y+Math.sin(person.bearing)*r*2);
   ctx.stroke();
  }
  if(isHover||isWatched){
   ctx.strokeStyle='#2f3f45';ctx.lineWidth=1.2;
   ctx.beginPath();ctx.arc(p.x,p.y,r+4,0,7);ctx.stroke();
   ctx.fillStyle='#2f3f45';ctx.font='600 10px system-ui,sans-serif';ctx.textAlign='center';
   ctx.fillText(person.name,p.x,p.y-r-7);
  }
 }
}

function personAt(cx     ,cy     ){
 const k=SCALE();
 let best=null,bestD=14;
 for(const person of state.people){
  const p=px(person.x,person.y);
  const d=Math.hypot(p.x-cx,p.y-cy);
  if(d<bestD){bestD=d;best=person;}
 }
 return best;
}

/* ---- the side panel ------------------------------------------------------------------------------ */

function renderSide(campaign     ){
 const C=window.CinderCampaign;
 const watch=q('#hqWatch');
 watch.replaceChildren();
 const person     =watching&&state.people.find((p     )=>p.id===watching.id);
 if(person){
  watch.append(el('div','hq-watch-head',person.name));
  watch.append(el('div','hq-watch-role',
   person.role+(person.campaignId?' · on the roll':' · attached staff')));
  watch.append(el('p','hq-watch-doing',
   (person.where?person.where.charAt(0).toUpperCase()+person.where.slice(1)+', ':'')+person.doing));
  if(person.campaignId&&window.CinderSoldierCard){
   const open=el('button','cc-small','OPEN HIS RECORD');
   open.onclick=()=>CinderSoldierCard.showCampaign(person.campaignId);
   watch.append(open);
  }
  const stop=el('button','cc-small','STOP WATCHING');
  stop.onclick=()=>{watching=null;};
  watch.append(stop);
 }else{
  watch.append(el('p','cc-note',
   'Click anybody to follow what he is doing. Men on the company roll are shown in blue; a red '+
   'ring is a man in a hospital bed.'));
 }

 const rooms=q('#hqRooms');
 rooms.replaceChildren();
 const counts     ={};
 for(const p of state.people)counts[p.station]=(counts[p.station]||0)+1;
 for(const room of HQ.ROOMS){
  const n=counts[room.key]||0;
  const row=el('div','hq-room'+(n?'':' empty'));
  row.append(el('b',null,room.label));
  row.append(el('span',null,n?n+(n===1?' man':' men'):'empty'));
  const note     =explain(room.key,campaign,state.props);
  if(note)row.append(el('small',null,note));
  rooms.append(row);
 }
}

/* Why the room looks the way it does, which is the whole point of the screen. */
function explain(key     ,campaign     ,props     ){
 switch(key){
  case'medical':return props.beds?props.beds+' in hospital; they come back when they come back.'
   :'Nobody hurt badly enough to be here.';
  case'workshop':return props.hulls?props.hulls+' vehicles on blocks.'
   :props.broken?props.broken+' lorries waiting for a fitter.':'Nothing needs work.';
  case'yard':return (props.projects&&props.projects.length)
   ?props.projects.map((p     )=>p.label+' '+Math.round(p.done/p.labour*100)+'%').join(', ')
   :'Nothing is being built.';
  case'quarter':return props.crates?props.crates+' loads still at the railhead.'
   :'Everything that arrived has gone forward.';
  case'park':return (props.lorries||0)+' running, '+(props.broken||0)+' off the road.';
  case'square':return'Replacements, if there are any.';
  case'ops':return props.headline||'';
  default:return null;
 }
}

/* ---- the loop --------------------------------------------------------------------------------- */

function frame(now     ){
 raf=requestAnimationFrame(frame);
 if(panel.classList.contains('hidden'))return;
 const campaign=window.CinderCampaignUI&&CinderCampaignUI.campaign();
 if(!campaign)return;
 if(!state)state=HQ.create(campaign);
 const dt=Math.min(.12,(now-last)/1000||0);
 last=now;
 HQ.step(state,campaign,dt);
 drawPlan(campaign);
 drawPeople();
 q('#hqHeadline').textContent=state.props.headline||'';
 if(Math.round(now/500)!==(frame       ).lastSide){(frame       ).lastSide=Math.round(now/500);renderSide(campaign);}
}

canvas.addEventListener('pointermove',(e     )=>{
 const r=canvas.getBoundingClientRect();
 hovered=personAt((e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height);
 canvas.style.cursor=hovered?'pointer':'default';
});
canvas.addEventListener('click',(e     )=>{
 const r=canvas.getBoundingClientRect();
 const person=personAt((e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height);
 if(!person)return;
 watching=person;
 if(person.campaignId&&window.CinderSoldierCard)CinderSoldierCard.showCampaign(person.campaignId);
});

function open(){
 const campaign=window.CinderCampaignUI&&CinderCampaignUI.campaign();
 if(!campaign){
  if(window.CinderCampaignUI)CinderCampaignUI.open('brief');
  return;
 }
 if(typeof paused!=='undefined')paused=true;
 state=state||HQ.create(campaign);
 HQ.review(state,campaign);
 panel.classList.remove('hidden');
 last=performance.now();
 if(!raf)raf=requestAnimationFrame(frame);
 if(typeof sync==='function')sync();
}
function close(){panel.classList.add('hidden');}

q('#hqClose').onclick=close;
addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!panel.classList.contains('hidden')){close();e.stopImmediatePropagation();}
},true);

window.CinderHQUI={open,close,state:()=>state};
})();
