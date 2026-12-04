/* GENERATED from src/academy-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The depot, on screen.

   academy.js decides everything: who is on which course, what they are doing this week, what
   they scored and where the board sent them. This file draws that and nothing else — every
   number on every screen here is read back out of the model, so the depot cannot show a range
   day that did not happen or a man who is not on a course.

   Eight screens (Honours 2.8), and the first is where the week is:

     THIS WEEK    Moving time on, and what it did, in one place: the week's controls (a founding
                  week, or a week holding the line), the depot's week class by class — periods,
                  bouts, who left and why, boards, the cup — with a WATCH button on everything
                  that can be watched, what next week holds, and the special operations news.
     CLASSES      Every course is a class with a name and an order of merit (academy-classes.js):
                  the ranks, the syndicates, the staff's list, and every period run with its
                  figures — rounds, hits, group size, times, marks, places.
     DEPOT CUP    The classes' knockout: the draw, the ties, every leg kept to be watched.
     EXERCISES    Force on force: every bout, the table, and the staff's notebook.
     THE BOARD    Results day. Who passed, where each of them was sent and why, who was
                  discharged, who was offered another attempt, and what each of them said.
     SPECIAL OPS  The program: its news, the cadre, the detachments and every recovery they
                  have run, with what happened on it.
     THE GROUNDS  A plan of the establishment with the classes in it, doing this week's period.
                  Men at desks on a written paper, in the firing point on a range day, round the
                  perimeter on the march, in the engineer park with a bridge half built. Click
                  anybody and you get his record.
     STANDARDS    The one lever, and what it has cost so far.

   The plan is a plan view rather than the battlefield's isometric, for the same reason the
   headquarters is: a compound is a thing you read the shape of. */
(function(){
'use strict';
const C=window.CinderCampaign;
const A=window.CinderAcademy;
if(!C||!A)return;

const q=(s     )=>document.querySelector(s);
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;
 if(text!==undefined)n.textContent=text;return n;};
const pct=(v     )=>Math.round((v||0)*100)+'%';

const sheet=document.createElement('link');
sheet.rel='stylesheet';sheet.href='academy.css';document.head.append(sheet);

let tab='week';
let raf=0,last=0,hovered     =null,watching     =null;
/* Where each figure actually is on the plan. The model says which area he is in; this holds
   the metre-by-metre position so that a man walks to his new place when the week changes
   rather than teleporting into it. */
const placed=new Map();

const panel=el('div','overlay hidden');
panel.id='academyConsole';
panel.setAttribute('role','dialog');
panel.setAttribute('aria-label','Training depot');
panel.innerHTML=
 '<div class="ac-shell">'+
  '<div class="ac-head">'+
   '<div class="ac-title"><span class="ac-eyebrow">DEPOT / SELECTION AND TRAINING</span>'+
   '<h2>Where a replacement comes from.</h2><p id="acStatus"></p></div>'+
   '<div class="ac-actions">'+
    '<button id="acPersonnel" title="Every man in the formation, his file, and a drill to put him through">PERSONNEL</button>'+
    '<button id="acToCampaign" title="Back to the campaign console">CAMPAIGN</button>'+
    '<button id="acClose">RETURN</button>'+
   '</div>'+
  '</div>'+
  '<div class="ac-tabs" id="acTabs" role="tablist"></div>'+
  '<div class="ac-body"><div class="ac-pane" id="acPane"></div></div>'+
  '<div class="ac-foot"><span id="acNote"></span></div>'+
 '</div>';
document.body.append(panel);

const TABS=[
 ['week','This week','Move the week on, and see what it did'],
 ['classes','Classes','Each class: its order of merit and every period run'],
 ['cup','Depot Cup','The classes’ knockout, every leg watchable'],
 ['exercises','Exercises','Force on force: every bout, the table, the staff’s list'],
 ['board','The board','Results, postings and what they said'],
 ['reel','The reel','The best of everything the depot has fought, to watch'],
 ['program','Special ops','The program: news, cadre, detachments, recoveries'],
 ['depot','The grounds','Who is where, doing what, right now'],
 ['standards','Standards','The one lever, and what it has cost']
];
/* Old names for screens that were folded or renamed, so a link from elsewhere still lands. */
const ALIAS     ={course:'classes',selection:'program'};
const tabBar=q('#acTabs');
for(const [key,label,note] of TABS){
 const b=el('button','ac-tab');
 b.dataset.tab=key;b.title=note;
 b.append(el('b',null,label),el('small',null,note));
 b.onclick=()=>{tab=key;render();};
 tabBar.append(b);
}

function campaign(){return window.CinderCampaignUI&&CinderCampaignUI.campaign();}

/* ---- shared furniture -------------------------------------------------------------------- */

function section(title     ,note      ){
 const s=el('section','ac-section');
 s.append(el('h3',null,title));
 if(note)s.append(el('p','ac-note',note));
 return s;
}
function stats(pairs     ){
 const row=el('div','ac-stats');
 for(const [label,value,tone] of pairs){
  const cell=el('div','ac-stat'+(tone?' '+tone:''));
  cell.append(el('b',null,String(value)),el('span',null,label));
  row.append(cell);
 }
 return row;
}
function table(head     ,rows     ,cls      ){
 const t=el('table','ac-table'+(cls?' '+cls:''));
 const thead=el('thead'),tr=el('tr');
 for(const h of head)tr.append(el('th',null,h));
 thead.append(tr);t.append(thead);
 const body=el('tbody');
 for(const row of rows){
  const line=el('tr');
  if(row.tone)line.className=row.tone;
  for(const cell of row.cells||row){
   const td=el('td');
   if(cell&&cell.nodeType)td.append(cell);
   else td.textContent=cell===null||cell===undefined?'—':String(cell);
   line.append(td);
  }
  body.append(line);
 }
 t.append(body);return t;
}

/* ---- the plan ------------------------------------------------------------------------------ */

const PLAN_W=1080,PLAN_H=600;
const TONE     ={
 inside:{fill:'#eef2ee',line:'#c3cfc8'},
 outside:{fill:'#e5e9e2',line:'#ccd4c9'},
 range:{fill:'#e7eae1',line:'#c1cab8'}
};

let canvas     =null,ctx     =null;

function scale(){return Math.min(PLAN_W/110,PLAN_H/74);}
function px(x     ,y     ){const k=scale();return{x:(x+2)*k,y:(y+3)*k};}

/* The track as a path, and as a position: `trackAt` walks the same rounded rectangle so that
   a runner is on the road rather than near it. */
function trackPath(t     ,k     ){
 const a=px(t.x,t.y),b=px(t.x+t.w,t.y+t.h);
 const r=t.r*k;
 ctx.beginPath();
 if(ctx.roundRect)ctx.roundRect(a.x,a.y,b.x-a.x,b.y-a.y,r);
 else ctx.rect(a.x,a.y,b.x-a.x,b.y-a.y);
}
/* A point a fraction of the way round the loop, in world units. Straights and corners in
   proportion to their real lengths, so a man running at a steady pace looks like one. */
function trackAt(t     ,f     ){
 const w=t.w-2*t.r,h=t.h-2*t.r,arc=Math.PI*t.r/2;
 const legs=[w,arc,h,arc,w,arc,h,arc];
 const total=legs.reduce((s,v)=>s+v,0);
 let d=((f%1)+1)%1*total;
 const x0=t.x,y0=t.y,x1=t.x+t.w,y1=t.y+t.h,r=t.r;
 for(let i=0;i<legs.length;i++){
  if(d>legs[i]){d-=legs[i];continue;}
  const u=d/legs[i];
  switch(i){
   case 0:return{x:x0+r+w*u,y:y0};
   case 1:return corner(x1-r,y0+r,r,-Math.PI/2,u);
   case 2:return{x:x1,y:y0+r+h*u};
   case 3:return corner(x1-r,y1-r,r,0,u);
   case 4:return{x:x1-r-w*u,y:y1};
   case 5:return corner(x0+r,y1-r,r,Math.PI/2,u);
   case 6:return{x:x0,y:y1-r-h*u};
   default:return corner(x0+r,y0+r,r,Math.PI,u);
  }
 }
 return{x:x0+r,y:y0};
}
function corner(cx     ,cy     ,r     ,from     ,u     ){
 const a=from+u*Math.PI/2;
 return{x:cx+Math.cos(a)*r,y:cy+Math.sin(a)*r};
}

function drawPlan(scene     ){
 const k=scale();
 ctx.clearRect(0,0,PLAN_W,PLAN_H);
 ctx.fillStyle='#e0e5de';ctx.fillRect(0,0,PLAN_W,PLAN_H);

 /* The perimeter track, which is the thing they run round and is therefore a real feature of
    the place rather than a border. */
 const t=scene.track;
 ctx.save();
 trackPath(t,k);
 ctx.strokeStyle='#cbbca4';ctx.lineWidth=Math.max(4,k*1.1);ctx.stroke();
 trackPath(t,k);
 ctx.strokeStyle='#ded3bf';ctx.lineWidth=1;ctx.setLineDash([5,7]);ctx.stroke();
 ctx.setLineDash([]);
 ctx.restore();

 for(const area of scene.areas){
  const a=px(area.x,area.y);
  const tone=TONE[area.kind]||TONE.inside;
  ctx.fillStyle=tone.fill;
  ctx.fillRect(a.x,a.y,area.w*k,area.h*k);
  ctx.strokeStyle=tone.line;ctx.lineWidth=area.kind==='inside'?1.6:1;
  if(area.kind!=='inside')ctx.setLineDash([4,4]);
  ctx.strokeRect(a.x,a.y,area.w*k,area.h*k);
  ctx.setLineDash([]);
  ctx.fillStyle='#71858d';
  ctx.font='600 10px ui-monospace,monospace';
  ctx.textAlign='left';
  ctx.fillText(area.label.toUpperCase(),a.x+6,a.y+13);
  furniture(area,k);
 }
}

/* What is in each area. Drawn so that the place is legible with nobody in it: a range with
   firing points and a butt, a classroom with desks, an engineer park with a stack of timber
   and a gap to bridge. */
function furniture(area     ,k     ){
 const a=px(area.x,area.y);
 const box     =(ox     ,oy     ,w     ,h     ,fill     ,line     )=>{
  ctx.fillStyle=fill;ctx.fillRect(a.x+ox*k,a.y+oy*k,w*k,h*k);
  if(line){ctx.strokeStyle=line;ctx.lineWidth=1;ctx.strokeRect(a.x+ox*k,a.y+oy*k,w*k,h*k);}
 };
 if(area.key==='classroom'){
  for(let r=0;r<3;r++)for(let col=0;col<4;col++)
   box(3+col*5.6,5+r*3.4,4.2,1.7,'#ded7c6','#c6bda8');
  box(3,14,20,.7,'#cfd6cc','#b7c1b4');                  // the board at the front
 }
 if(area.key==='range'){
  // Firing points on the left, lane markers, and the butts at the far end.
  box(2,3,3,13,'#d8d2bf','#c0b9a2');
  for(let lane=0;lane<6;lane++){
   ctx.strokeStyle='#d2d8ce';ctx.lineWidth=1;ctx.setLineDash([3,7]);
   ctx.beginPath();
   ctx.moveTo(a.x+5.5*k,a.y+(4+lane*2.2)*k);
   ctx.lineTo(a.x+40*k,a.y+(4+lane*2.2)*k);
   ctx.stroke();ctx.setLineDash([]);
   box(40,3.3+lane*2.2,1.2,1.4,'#b9a98c','#9d8e73');    // the target
  }
  box(43,2,2.4,14,'#cbd0c4','#adb5a5');                 // the butts
  ctx.fillStyle='#93a08f';ctx.font='8px ui-monospace,monospace';
  ctx.fillText('100 m',a.x+20*k,a.y+17.2*k);
 }
 if(area.key==='engineer'){
  for(let i=0;i<5;i++)box(2.5,4+i*1.5,7,.9,'#c9b894','#ad9c78');   // the timber stack
  box(12,5,8,1.1,'#b9ab8d','#9c8f72');                             // a spar over the gap
  box(12,9.5,8,4,'#d9ddd2','#bcc3b6');                             // the gap
 }
 if(area.key==='assault'){
  for(const ox of [4,9,14,19,24])box(ox,4,1.1,8,'#c2b192','#a4957a');
  box(3,13,24,1.2,'#cdb99a','#ab9a7c');
 }
 if(area.key==='lines'){
  for(let i=0;i<8;i++)box(2.5+(i%4)*5.8,4.5+Math.floor(i/4)*6,4.2,4.4,'#e3e7e1','#ccd4c9');
 }
 if(area.key==='medical'){
  for(let i=0;i<3;i++)box(2.5,4.5+i*4.4,10,3,'#e7dcd6','#c9b4aa');
 }
 if(area.key==='office'){
  for(let i=0;i<3;i++)box(2.5,4.5+i*3.6,12,2.2,'#dfe4dc','#c4ccc1');
 }
 if(area.key==='square'){
  ctx.strokeStyle='#d3d8cf';ctx.lineWidth=1;
  for(let i=1;i<4;i++){
   ctx.beginPath();ctx.moveTo(a.x+2*k,a.y+(3+i*3)*k);
   ctx.lineTo(a.x+(area.w-2)*k,a.y+(3+i*3)*k);ctx.stroke();
  }
 }
 if(area.key==='gate'){
  box(12,7,1,6,'#b6bdb0','#9ba396');
  box(13,9.4,12,.7,'#c3a97f','#a48c66');                          // the barrier
 }
}

/* Where a figure stands. Stable per man per area, so the same candidate is in the same seat
   every time you open the screen, and derived from his own id. */
function anchor(scene     ,person     ){
 const area=scene.areas.find((a     )=>a.key===person.where);
 const t=scene.track;
 const s=person.seed>>>0;
 if(person.where==='track'||!area){
  /* Round the perimeter, starting from his own point on it. */
  return{track:true,phase:(s%1000)/1000};
 }
 if(person.where==='classroom'&&person.posture==='sit'){
  const seat=s%12;
  return{x:area.x+5.1+(seat%4)*5.6,y:area.y+5.9+Math.floor(seat/4)*3.4};
 }
 if(person.where==='range'&&person.posture==='prone'){
  const lane=s%6;
  return{x:area.x+4+((s>>3)%3)*.8,y:area.y+4+lane*2.2};
 }
 return{x:area.x+2.5+((s%100)/100)*(area.w-5),
        y:area.y+4.2+(((s>>7)%100)/100)*(area.h-6)};
}

/* One figure. Small, and the posture is the point: sitting at a desk, lying in a firing point,
   bent over a piece of timber, running. */
function figure(p     ,at     ,k     ,now     ){
 const s=p.seed>>>0;
 const sway=Math.sin(now/700+s%10)*.12;
 const colour=p.staff?'#8a5f4a':p.syndicate==='RED'?'#9a5b52':p.syndicate==='BLUE'?'#4f6d86':
  p.syndicate==='GREEN'?'#557a5b':p.syndicate==='YELLOW'?'#8a7c42':'#5d6a5c';
 const point=px(at.x,at.y);
 ctx.save();
 ctx.translate(point.x,point.y);
 ctx.fillStyle=colour;
 ctx.strokeStyle=colour;
 ctx.lineWidth=Math.max(1.2,k*.2);
 const u=k*.9;
 if(p.posture==='sit'){
  ctx.fillRect(-u*.4,-u*1.5,u*.8,u*1.2);                      // torso
  ctx.beginPath();ctx.arc(0,-u*1.9,u*.42,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.moveTo(-u*.3,-u*.3);ctx.lineTo(u*.8,-u*.3);ctx.stroke();  // legs under the desk
 }else if(p.posture==='prone'){
  ctx.fillRect(-u*.2,-u*.35,u*2.1,u*.7);                      // flat
  ctx.beginPath();ctx.arc(u*2.2,0,u*.38,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.moveTo(u*2.3,0);ctx.lineTo(u*3.3,0);ctx.stroke();         // the rifle
 }else if(p.posture==='work'){
  ctx.save();ctx.rotate(-.5);
  ctx.fillRect(-u*.35,-u*1.6,u*.7,u*1.5);
  ctx.beginPath();ctx.arc(0,-u*2,u*.4,0,Math.PI*2);ctx.fill();
  ctx.restore();
  ctx.beginPath();ctx.moveTo(-u*.5,0);ctx.lineTo(u*.5,0);ctx.stroke();
 }else{
  const stride=p.posture==='run'?Math.sin(now/160+s)*u*.7:
   p.posture==='march'?Math.sin(now/420+s)*u*.35:0;
  ctx.fillRect(-u*.35,-u*2+sway,u*.7,u*1.35);
  ctx.beginPath();ctx.arc(0,-u*2.35+sway,u*.42,0,Math.PI*2);ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-stride*.5,-u*.65);ctx.lineTo(-stride,0);
  ctx.moveTo(stride*.5,-u*.65);ctx.lineTo(stride,0);
  ctx.stroke();
 }
 ctx.restore();
 at.screen={x:point.x,y:point.y,r:Math.max(7,k*1.1)};
}

function drawPeople(scene     ,now     ){
 const k=scale();
 /* Everybody's target position, eased towards, so a change of period is people walking across
    the depot rather than a cut. */
 for(const p of scene.people){
  const want=anchor(scene,p);
  let hold=placed.get(p.id);
  if(!hold){hold={...want};placed.set(p.id,hold);}
  if(want.track){
   /* Round he goes, at his own pace. A lap of a depot perimeter is a couple of minutes; this
      is faster than that because nobody wants to watch a lap in real time. */
   const at=trackAt(scene.track,want.phase+now/(26000+(p.seed%9000)));
   hold.x=at.x;hold.y=at.y;
  }else{
   hold.x+=((want.x)-hold.x)*.045;
   hold.y+=((want.y)-hold.y)*.045;
  }
  hold.where=p.where;
  figure(p,hold,k,now);
 }
 /* Kept for the whole-screen hover test and cleared of anybody who has left. */
 for(const id of [...placed.keys()])
  if(!scene.people.some((p     )=>p.id===id))placed.delete(id);

 if(hovered){
  const hold=placed.get(hovered.id);
  if(hold&&hold.screen){
   ctx.save();
   ctx.strokeStyle='#3c6553';ctx.lineWidth=1.4;
   ctx.beginPath();ctx.arc(hold.screen.x,hold.screen.y-k*.6,k*1.3,0,Math.PI*2);ctx.stroke();
   const label=hovered.name+' — '+hovered.doing;
   ctx.font='11px ui-monospace,monospace';
   const w     =ctx.measureText(label).width+12;
   const lx=Math.min(PLAN_W-w-4,Math.max(4,hold.screen.x-w/2));
   ctx.fillStyle='#f7f9f6ee';ctx.fillRect(lx,hold.screen.y-k*3.4,w,17);
   ctx.strokeStyle='#c3cfc8';ctx.strokeRect(lx,hold.screen.y-k*3.4,w,17);
   ctx.fillStyle='#2f3f45';ctx.textAlign='left';
   ctx.fillText(label,lx+6,hold.screen.y-k*3.4+12);
   ctx.restore();
  }
 }
}

function personAt(scene     ,x     ,y     ){
 let best=null,near=16;
 for(const p of scene.people){
  const hold=placed.get(p.id);
  if(!hold||!hold.screen)continue;
  const d=Math.hypot(hold.screen.x-x,hold.screen.y-y);
  if(d<near){near=d;best=p;}
 }
 return best;
}

/* ---- screens ------------------------------------------------------------------------------- */

function renderDepot(pane     ){
 const c=campaign();
 const scene=A.depotScene(c);
 const summary=A.summary(c);

 /* The grounds themselves, on the battlefield (Headquarters 4.9, places-ui.js). */
 if(window.CinderPlaces){const go=el('button','ac-go','WALK THE GROUNDS');go.title='The depot on the ground: walk among the candidates, see through their eyes';
  go.style.margin='0 0 8px';go.onclick=()=>CinderPlaces.open('depot');pane.append(go);}
 const wrap=el('div','ac-plan-wrap');
 canvas=el('canvas','ac-plan');
 canvas.width=PLAN_W;canvas.height=PLAN_H;
 ctx=canvas.getContext('2d');
 canvas.addEventListener('pointermove',(e     )=>{
  const r     =canvas.getBoundingClientRect();
  hovered=personAt(scene,(e.clientX-r.left)*PLAN_W/r.width,(e.clientY-r.top)*PLAN_H/r.height);
  canvas.style.cursor=hovered?'pointer':'default';
 });
 canvas.addEventListener('pointerleave',()=>{hovered=null;});
 canvas.addEventListener('click',(e     )=>{
  const r     =canvas.getBoundingClientRect();
  const p=personAt(scene,(e.clientX-r.left)*PLAN_W/r.width,(e.clientY-r.top)*PLAN_H/r.height);
  if(!p)return;
  watching=p;renderWatch();
 });
 wrap.append(canvas);

 const side=el('aside','ac-side');
 side.id='acSide';
 wrap.append(side);
 pane.append(wrap);
 renderWatch(scene,summary);

 if(!raf){last=performance.now();raf=requestAnimationFrame(frame);}
 (frame       ).scene=scene;
}

function renderWatch(scene      ,summary      ){
 const side=q('#acSide');
 if(!side)return;
 const c=campaign();
 scene=scene||(frame       ).scene;
 summary=summary||A.summary(c);
 side.innerHTML='';

 const watch=el('div','ac-watch');
 if(watching){
  watch.append(el('div','ac-watch-head',watching.name));
  watch.append(el('div','ac-watch-role',
   (watching.staff?'DIRECTING STAFF':watching.courseName+' · '+watching.syndicate+' SYNDICATE')));
  watch.append(el('p','ac-watch-doing',
   'In the '+(scene.areas.find((a     )=>a.key===watching.where)||{label:'depot'}).label.toLowerCase()+
   ', '+watching.doing+'.'));
  if(!watching.staff){
   watch.append(el('p','ac-watch-doing','Week '+watching.week+' · '+watching.event+
    ' · '+watching.points+' points on the table.'));
   const open=el('button','ac-link','Open his record');
   open.onclick=()=>showCandidate(watching.id);
   watch.append(open);
  }else watch.append(el('p','ac-watch-doing',watching.event+'.'));
 }else{
  watch.append(el('div','ac-watch-head','Nobody selected'));
  watch.append(el('p','ac-watch-doing',
   'Click anybody on the plan. Everybody here is a candidate on a course or a member of the '+
   'directing staff, and what each of them is doing is this week’s period.'));
 }
 side.append(watch);

 const courses=el('div','ac-rooms');
 courses.append(el('h4',null,'ON THE DEPOT'));
 if(!scene.courses.length)
  courses.append(el('p','ac-note','No course is running. The theatre has sent nobody to train.'));
 for(const course of scene.courses){
  const row=el('div','ac-room');
  row.append(el('b',null,course.name));
  row.append(el('span',null,'Week '+course.week+' · '+course.phase));
  row.append(el('span',null,course.strength+' still on it'));
  courses.append(row);
 }
 courses.append(el('h4',null,'WAITING TO BE POSTED'));
 if(!summary.waiting)courses.append(el('p','ac-note','Nobody. The next course boards in due time.'));
 for(const man of summary.posting.slice(0,8)){
  const row=el('div','ac-room');
  row.append(el('b',null,man.name));
  row.append(el('span',null,(man.stream||man.role)+' · training '+pct(man.training)));
  courses.append(row);
 }
 side.append(courses);
}

function frame(now     ){
 raf=requestAnimationFrame(frame);
 if(panel.classList.contains('hidden')||tab!=='depot'||!ctx||!(frame       ).scene){
  if(panel.classList.contains('hidden')){cancelAnimationFrame(raf);raf=0;}
  return;
 }
 last=now;
 drawPlan((frame       ).scene);
 drawPeople((frame       ).scene,now);
}

/* ---- this week ----------------------------------------------------------------------------------

   Moving time on and seeing what it did used to be two places: the campaign console to train a week or
   hold the line, and then the depot, tab by tab, to find out what had happened. Here it is one. */
let busyWeek=false;
function button(label     ,fn     ,cls      ){const b=el('button',cls||'ac-go',label);b.onclick=fn;return b;}
function chip(colour     ){const s=el('i','ac-chip');if(colour)s.style.background=colour;return s;}
function doingWeek(c     ){
 const w=(c.founding&&c.founding.week||0)+1;
 const ex=(C.academyModel.EVENTS||[]).find((e     )=>e.week===w&&(e.kind==='exercise'||e.kind==='range'));
 return'Week '+w+' at the depot'+(ex?': '+ex.label.toLowerCase()+(ex.kind==='range'?', every detail fired…':', every bout fought out…'):'…');
}
/* A founding week, or all of them to the board; otherwise a week held on the line — the depot runs in
   the campaign's time, so a week here is a week there. */
function advance(toBoard     ){
 const c=campaign();if(!c||busyWeek)return;
 const founding=!!(C.foundingPending&&C.foundingPending(c));
 if(!founding){
  tab='week';render();
  const note=window.CinderCampaignUI&&CinderCampaignUI.hold?CinderCampaignUI.hold((said     )=>{render();q('#acNote').textContent=said;}):null;
  q('#acNote').textContent=note||'The line cannot be held from here just now.';
  return;
 }
 busyWeek=true;
 for(const b of (document.querySelectorAll('#acPane .ac-time button')       ))b.disabled=true;
 const step=()=>{
  if(!C.foundingPending(c)||c.founding.state!=='TRAINING'){finish();return;}
  const said=doingWeek(c);
  q('#acNote').textContent=said;
  /* Off the page (depot-async.js), saying how far it has got. */
  const run=C.stepAsync?C.stepAsync(c,'founding',null,(t     )=>{const n=q('#acNote');if(n)n.textContent=said+' '+t;}):
   new Promise(r=>setTimeout(()=>r(C.foundingWeek(c)),30));
  run.then(()=>{
   if(toBoard&&C.foundingPending(c)&&c.founding.state==='TRAINING'){render();for(const b of (document.querySelectorAll('#acPane .ac-time button')       ))b.disabled=true;step();}
   else finish();
  },(err     )=>{busyWeek=false;render();q('#acNote').textContent='The week could not be run: '+(err&&err.message||err);});
 };
 const finish=()=>{
  busyWeek=false;
  const saved=C.save(c);
  render();
  const done=!C.foundingPending(c);
  q('#acNote').textContent=(done?'The company is raised: '+c.roster.length+' men on the roll.':'Week '+c.founding.week+' at the depot done.')+(saved?'':' (Could not save.)');
  if(window.CinderCampaignUI&&CinderCampaignUI.rerender)CinderCampaignUI.rerender();
 };
 step();
}
function renderWeek(pane     ){
 const c=campaign();
 const a=C.depotEnsure?C.depotEnsure(c):C.academyEnsure(c);
 const founding=!!(C.foundingPending&&C.foundingPending(c));
 const f=founding&&C.foundingStatus?C.foundingStatus(c):null;
 const head=section(founding?'Raising the company — week '+f.week+' of '+f.of:'Depot week '+a.week,
  founding?'The company is on its founding course, all of it: '+f.courses.reduce((n     ,x     )=>n+x.strength,0)+' still on it, '+
   f.passedSoFar+' passed out, '+f.target+' wanted. Nothing else happens until the board has sat.':
  'A week at the depot passes with every operation the company fights, and with every week it holds the line. '+
   'Hold one from here and what it did is below.');
 const row=el('div','ac-time');
 if(founding)row.append(button('TRAIN ONE WEEK',()=>advance(false)),button('TRAIN TO THE BOARD →',()=>advance(true),'ac-go ghost'));
 else{
  const hold=button('HOLD THE LINE ONE WEEK',()=>advance(false));
  hold.title='The company holds its ground and refits for a week — the other side gets the same week — and the depot runs its week.';
  row.append(hold,button('TO THE CAMPAIGN',()=>{close();if(window.CinderCampaignUI)CinderCampaignUI.open('brief');},'ac-go ghost'));
 }
 head.append(row);
 pane.append(head);

 /* The few worth watching from the week just gone (highlights.js). */
 const hl=C.weekHighlights?C.weekHighlights(c):[];
 if(hl.length)pane.append(highlightSection(c,hl,'Worth watching from week '+(hl[0].week??''),
  'Picked from what the record says happened: a man who did something, a fight that was close or quick or a final, the best on the range.'));
 const digest=C.depotDigest?C.depotDigest(c):[];
 if(!digest.length)pane.append(section('Nothing yet','The depot has not run a week since the classes were given names. The first week you move on is written up here.'));
 else{
  pane.append(digestSection(c,digest[0],'What the depot did in week '+digest[0].week,
   digest[0].founding?'The founding course, class by class.':'Class by class, and then the depot as a whole.'));
  if(digest.length>1){
   const s=section('Earlier weeks');
   for(const d of digest.slice(1)){
    const det=el('details','ac-past');
    const n=d.classes.reduce((k     ,g     )=>k+g.items.length,0);
    det.append(el('summary',null,'Week '+d.week+(d.operation?' · after operation '+d.operation:'')+' — '+n+' item'+(n===1?'':'s')));
    det.addEventListener('toggle',()=>{if(det.open&&det.children.length<2)det.append(digestBody(c,d));},{once:false});
    s.append(det);
   }
   pane.append(s);
  }
 }
 if(C.depotNext){
  const n=C.depotNext(c);
  const s=section('Next week — week '+n.week,'What is on the programme, as the depot has it.');
  const list=el('div','ac-next');
  for(const k of n.classes){
   const box=el('div','ac-next-class');
   const h=el('div','ac-dg-head');h.append(chip(k.colour),el('b',null,k.name),el('span',null,'week '+k.week+' · '+k.phase));
   box.append(h);
   if(!k.items.length)box.append(el('p','ac-note','No scheduled period.'));
   for(const it of k.items)box.append(el('p','ac-next-item ac-dg-'+it.kind,it.text));
   list.append(box);
  }
  const other=el('div','ac-next-class');
  other.append(el('div','ac-dg-head',''));other.firstChild.append(chip('#8a7a4a'),el('b',null,'The depot'));
  if(n.cup)other.append(el('p','ac-next-item ac-dg-cup'+(n.cup.later?' later':''),n.cup.text));
  if(n.cadre)other.append(el('p','ac-next-item ac-dg-selection',n.cadre.text));
  if(n.forms)other.append(el('p','ac-next-item ac-dg-depot',n.forms.text));
  list.append(other);
  s.append(list);
  pane.append(s);
 }
 const feed=C.depotFeed?C.depotFeed(c):[];
 if(feed.length){
  const s=section('Special operations','The program as news. The whole of it — the cadre, the detachments and every recovery they have run — is on its own screen.');
  const list=el('ul','ac-feed');
  for(const f of feed.slice(0,6))list.append(el('li','ac-feed-'+f.kind,'Week '+f.week+' · '+f.text));
  s.append(list,button('THE PROGRAM →',()=>{tab='program';render();},'ac-go ghost'));
  pane.append(s);
 }
 markSeen(c);
}
function digestSection(c     ,d     ,title     ,note     ){
 const s=section(title,note);
 s.append(digestBody(c,d));
 return s;
}
function digestBody(c     ,d     ){
 const wrap=el('div','ac-dg-wrap');
 for(const g of d.classes){
  const box=el('div','ac-dg');
  const head=el('div','ac-dg-head');
  head.append(chip(g.colour),el('b',null,g.name));
  if(g.course&&g.course!==g.name)head.append(el('span',null,g.course+(g.week?' · week '+g.week:'')));
  box.append(head);
  const list=el('ul','ac-dg-list');
  for(const it of g.items){
   const li=el('li','ac-dg-'+it.kind);
   li.append(el('span',null,it.text));
   for(const b of refButtons(c,it.ref))li.append(b);
   list.append(li);
  }
  box.append(list);
  wrap.append(box);
 }
 return wrap;
}
/* What a line of the week points at: the bouts to watch, the cup's legs, the board, the cup. */
function refButtons(c     ,ref     ){
 const out       =[];
 if(!ref)return out;
 if(ref.bouts&&ref.bouts.length&&ref.course&&C.exerciseBouts&&typeof launchOperation==='function'){
  const kept=C.exerciseBouts(c,ref.course).filter((b     )=>b.spec&&ref.bouts.includes(b.id));
  kept.forEach((b     ,i     )=>{const w=button(kept.length>1?'WATCH '+(i+1):'WATCH',()=>watchBout(b),'ac-watch-bout');
   w.title=(b.winner==null?'Stopped':b.winner===b.attacker?'The attack won':'The defence held')+' · '+(b.reason||'');out.push(w);});
 }
 if(ref.legs&&ref.legs.length&&C.depotCupLeg&&typeof launchOperation==='function'){
  ref.legs.forEach((id     ,i     )=>{const x=C.depotCupLeg(c,id);if(!x||!x.leg.spec)return;
   const w=button(i<2?'LEG '+(i+1):'DECIDER',()=>watchLeg(x),'ac-watch-bout');w.title=x.leg.reason||'';out.push(w);});
 }
 /* A range day's details, fired and kept (academy-range.js): each one watchable while the drill book keeps it. */
 if(ref.drills&&ref.drills.length&&C.drillById&&typeof launchOperation==='function'){
  const kept=ref.drills.map((id     )=>C.drillById(c,id)).filter((d     )=>d&&d.spec);
  kept.forEach((d     ,i     )=>{const w=button(kept.length>1?'DETAIL '+(i+1):'WATCH',()=>watchDrill(d),'ac-watch-bout');
   w.title=d.label+' · '+d.men.map((m     )=>m.name).join(', ');out.push(w);});
 }
 if(ref.board)out.push(button('THE BOARD',()=>{tab='board';render();},'ac-link'));
 if(ref.cup&&!ref.legs)out.push(button('THE CUP',()=>{tab='cup';render();},'ac-link'));
 return out;
}
/* Highlights: each with what made it one, and its WATCH. */
function highlightSection(c     ,list     ,title     ,note     ){
 const s=section(title,note);
 const box=el('div','ac-highlights');
 list.forEach((h     ,i     )=>{
  const row=el('div','ac-highlight');
  const head=el('div','ac-hl-head');
  head.append(el('b',null,(i+1)+'. '+h.title),el('span',null,(h.week!=null?'week '+h.week+' · ':'')+'score '+h.score));
  row.append(head);
  if(h.why&&h.why.length)row.append(el('p','ac-note',h.why.join(' · ')));
  const w=C.highlightWatch?C.highlightWatch(c,h):null;
  if(w&&typeof launchOperation==='function'){
   const b=button('WATCH',()=>{if(w.kind==='bout')watchBout(w.b);else if(w.kind==='leg')watchLeg(w.x);else watchDrill(w.d);},'ac-watch-bout');
   row.append(b);
  }else row.append(el('small','ac-note','No longer kept to be watched.'));
  box.append(row);
 });
 s.append(box);
 return s;
}
function renderReel(pane     ){
 const c=campaign();
 const reel=C.depotReel?C.depotReel(c):[];
 if(!reel.length){pane.append(section('The reel','Nothing on it yet. Each week the depot picks out what is worth watching, and the best of it is kept here, whole, for good.'));return;}
 pane.append(highlightSection(c,reel,'The reel — the best of it','The best the depot has fought since it began, kept whole so it can still be watched after the week that fought it has let it go.'));
}
window.CinderDepotReel={section:(c     ,list     ,title     ,note     )=>highlightSection(c,list,title,note)};
function watchDrill(d     ){
 close();
 if(window.CinderCampaignUI&&CinderCampaignUI.close)CinderCampaignUI.close();
 launchOperation(d.spec.seed,true,C.drillSettings(d.spec));
 if(typeof notice==='function')notice('Watching '+d.label+': the detail as it was fired.');
}
function watchLeg(x     ){
 const settings=C.exerciseSettings(x.leg.spec);
 close();
 if(window.CinderCampaignUI&&CinderCampaignUI.close)CinderCampaignUI.close();
 launchOperation(x.leg.spec.seed,true,settings);
 if(typeof notice==='function')notice('Watching '+x.cup.name+', '+x.round.label.toLowerCase()+': the leg as it was fought.');
}

/* What has happened since the depot was last looked at: a new week, new special operations news. Kept
   in this browser, per company; nothing in the campaign depends on it. */
function seenKey(c     ){return'cinder.depot.seen.'+(c&&c.seed);}
function readSeen(c     ){try{return JSON.parse(localStorage.getItem(seenKey(c))||'null')||{};}catch(e){return{};}}
function markSeen(c     ){
 if(!c)return;
 const d=C.depotDigest?C.depotDigest(c)[0]:null,f=C.depotFeed?C.depotFeed(c)[0]:null;
 const s=readSeen(c);
 if(tab==='week'&&d)s.week=d.week;
 if((tab==='week'||tab==='program')&&f)s.feed=f.key;
 try{localStorage.setItem(seenKey(c),JSON.stringify(s));}catch(e){}
}
function unseen(){
 const c=campaign();if(!c||!c.academy)return{week:false,news:0};
 const s=readSeen(c);
 const d=C.depotDigest?C.depotDigest(c)[0]:null;
 const feed=C.depotFeed?C.depotFeed(c):[];
 let news=0;for(const f of feed){if(f.key===s.feed)break;news++;}
 return{week:!!(d&&d.week!==s.week),news:s.feed===undefined?Math.min(news,feed.length):news};
}

/* ---- classes ---------------------------------------------------------------------------------------- */

function renderClasses(pane     ){
 const c=campaign();
 if(!C.depotClasses){renderCourse(pane);return;}
 const k=C.depotClasses(c);
 const a=C.academyEnsure(c);
 if(!k.running.length)pane.append(section('No class is running',
  'The depot forms a class when there are men in the draft to form one from. There are '+(c.draft||0)+' left.'));
 for(const x of k.running){
  const intake=a.intakes.find((i     )=>i.id===x.id);
  const s=section('',x.phaseNote);
  const h=s.querySelector('h3');
  h.append(chip(x.cls&&x.cls.colour),document.createTextNode(x.name+' — week '+x.week+' of '+x.boardAt+', '+x.phase.toLowerCase()));
  s.insertBefore(el('p','ac-sub',x.course+(x.founding?' · a founding platoon':'')+' · '+x.strength+' of '+x.started+' still on it'+
   (x.cups?' · '+x.cups+' Depot Cup'+(x.cups>1?'s':''):'')+(x.ties?' · '+x.ties+' cup tie'+(x.ties>1?'s':'')+' won':'')),h.nextSibling);
  s.append(el('h4',null,'THE ORDER OF MERIT'));
  s.append(table(['','Candidate','Syndicate','Points','Fights: bouts / won / put out / out','Cup','Honours',''],
   x.merit.map((m     )=>({tone:m.place===1?'good':'',cells:[m.place,nameOf(m.id,m.name),m.syndicate,m.points,
    m.field?m.field.bouts+' / '+m.field.wins+' / '+m.field.kills+' / '+m.field.outs:'—',
    (()=>{const cand=intake&&intake.candidates.find((y     )=>y.id===m.id);const t=cand&&cand.cup;return t&&t.bouts?t.wins+' of '+t.bouts+' legs won, '+t.kills+' put out':'—';})(),
    m.honours.length?m.honours.join(', '):'',m.watched?'on the staff’s list':'']}))));
  s.append(el('h4',null,'SYNDICATES'));
  s.append(table(['Syndicate','Still on it','Points'],x.syndicates.map((y     )=>[y.name,y.strength,y.points])));
  if(intake){
   const det=el('details','ac-past');
   det.append(el('summary',null,'Every period run ('+intake.events.length+')'));
   det.addEventListener('toggle',()=>{if(det.open&&det.children.length<2)for(const ev of intake.events.slice().reverse())det.append(eventBlock(ev));});
   s.append(det);
  }
  pane.append(s);
 }
 if(k.past.length){
  const s=section('Classes that have passed out','Their boards are on the board screen; this is what they left behind.');
  s.append(table(['Class','Course','Boarded','Passed','Top of the class','Cup','Depot honours'],
   k.past.map((p     )=>({cells:[p.name,p.course,p.board?'week '+p.board.week:'—',p.board?p.board.passed:'—',
    p.board&&p.board.best?p.board.best.name:'—',p.cups?p.cups+' won':p.ties?p.ties+' ties won':'—',
    (p.board&&p.board.honours||[]).map((x     )=>x.name+' ('+x.honours.join(', ')+')').join('; ')||'—']}))));
  pane.append(s);
 }
}
function eventBlock(ev     ){
 const block=el('div','ac-event');
 const head=el('div','ac-event-head');
 head.append(el('b',null,'Week '+ev.week+' · '+ev.label));
 head.append(el('span',null,(ev.instructor||'')+(ev.conditions?' · '+ev.conditions:'')));
 block.append(head);
 if(ev.note)block.append(el('p','ac-note',ev.note));
 if(ev.results&&ev.results.length)block.append(table(['','Candidate','What he did'],
  ev.results.map((r     )=>({tone:r.place===1?'good':r.place===ev.results.length&&ev.results.length>2?'bad':'',cells:[r.place,nameOf(r.id,r.name),r.line]}))));
 return block;
}

/* ---- the Depot Cup ------------------------------------------------------------------------------------ */

function renderCup(pane     ){
 /* When a cup has just been won, the reel is shown with it. */
 {const c0=campaign(),k0=C.depotCups?C.depotCups(c0):null,done=k0&&k0.find?k0.find((k     )=>k.state==='DONE'):null;
  const reel=C.depotReel?C.depotReel(c0):[];
  if(done&&reel.length&&done.finished!=null&&(c0&&c0.academy?c0.academy.week:0)-done.finished<=1)
   pane.append(highlightSection(c0,reel.slice(0,5),'The reel, as '+done.name+' is won','The five best things the depot has fought, to watch again.'));}
 const c=campaign();
 const cups=C.depotCups?C.depotCups(c):[];
 const n=C.depotNext?C.depotNext(c):null;
 const intro=section('The Depot Cup',
  'Every eight weeks the classes far enough on to have fought put up their best four and play a knockout: a round a week, '+
  'drawn by standing, the two best classes kept apart until the final. A tie is two legs in the village, each class attacking once, '+
  'four against three. Level on legs, it goes to men put out, then to the quicker attack, then a deciding leg. Every leg is fought out '+
  'and kept, and can be watched.');
 if(n&&n.cup)intro.append(el('p','ac-prize',n.cup.text+'.'));
 pane.append(intro);
 if(!cups.length){pane.append(section('No cup yet','The first is drawn as soon as two classes are in their fifth week.'));return;}
 for(const cup of cups){
  const E=cup.entries;
  const s=section('',cup.state==='DONE'?'Drawn week '+cup.formed+', finished week '+cup.finished+'.':'Drawn week '+cup.formed+'; a round each week.');
  s.querySelector('h3').append(document.createTextNode(cup.name+(cup.state==='DONE'?(cup.champion!=null?' — won by '+E[cup.champion].name:' — not decided'):' — in progress')));
  if(cup.best)s.append(el('p','ac-prize','Best player: '+cup.best.name+(cup.best.cls?' of '+cup.best.cls:'')+' — '+cup.best.hits+' put out in '+cup.best.bouts+' legs, out '+cup.best.outs+'.'));
  const bracket=el('div','ac-bracket');
  for(const r of cup.rounds){
   const col=el('div','ac-round');
   col.append(el('h5',null,r.label+(r.week?' · week '+r.week:'')));
   for(const m of r.matches){
    const box=el('div','ac-match'+(m.bye?' bye':''));
    const side=(k     )=>{
     if(k==null)return el('div','ac-side-row empty','—');
     const e=E[k],row=el('div','ac-side-row'+(m.winner===k&&!m.bye?' won':''));
     row.append(chip(e.cls&&e.cls.colour),el('b',null,e.name),el('small',null,'seed '+e.seed));
     return row;
    };
    box.append(side(m.a),side(m.b));
    box.append(el('p','ac-match-score',m.score||'to be played'));
    for(const [i,l] of (m.legs||[]).entries()){
     const line=el('div','ac-leg');
     const att=E[l.attacking];
     const what=l.winner==null?'stopped':l.winner===l.attacking?'taken':'held';
     line.append(el('span',null,(i<2?'Leg '+(i+1):'Decider')+': '+(att?att.cls.name:'?')+' attacking — '+what+
      ', '+Math.floor(l.duration/60)+':'+String(l.duration%60).padStart(2,'0')+', '+l.put[0]+'–'+l.put[1]+' put out'));
     if(l.spec&&typeof launchOperation==='function'){const w=button('WATCH',()=>watchLeg({cup,round:r,match:m,leg:l}),'ac-watch-bout');w.title=l.reason||'';line.append(w);}
     line.title=(l.reason||'')+((l.standouts||[]).length?' — '+l.standouts.map((x     )=>x.name+': '+x.what).join('; '):'');
     box.append(line);
    }
    col.append(box);
   }
   bracket.append(col);
  }
  s.append(bracket);
  const teams=el('details','ac-past');
  teams.append(el('summary',null,'The teams'));
  teams.append(table(['Class','Seed','Team'],E.map((e     )=>[e.name,e.seed,Object.values(e.names).join(', ')])));
  s.append(teams);
  pane.append(s);
 }
}

/* ---- the course ---------------------------------------------------------------------------- */

/* The columns an event prints depend on what kind of event it is, because a range day and a
   written paper are not the same table and pretending they are is how you end up with a
   column called "score". */
function renderCourse(pane     ){
 const c=campaign();
 const a=C.academyEnsure(c);
 if(!a.intakes.length){
  const s=section('No course is running',
   'The depot forms a course when there are men in the draft to form one from. There are '+
   (c.draft||0)+' left.');
  pane.append(s);
 }
 for(const intake of a.intakes){
  const live=intake.candidates.filter((x     )=>x.state==='TRAINING');
  const phase=A.phaseAt(intake.week).phase;
  const s=section(intake.name+' — week '+intake.week+', '+phase.label.toLowerCase(),
   phase.note);
  s.append(stats([
   ['on the course',live.length],
   ['started',intake.drawn],
   ['removed',intake.candidates.length-live.length],
   ['standard',(A.ACADEMY.standards[intake.standard]||{label:'—'}).label]
  ]));

  /* The syndicate table. This is the thing the course itself cares about. */
  const syn=intake.syndicates.slice().sort((x     ,y     )=>y.points-x.points);
  s.append(el('h4',null,'SYNDICATE COMPETITION'));
  s.append(table(['Syndicate','Still on it','Points'],
   syn.map((x     )=>[x.name,x.members.filter((id     )=>live.some((l     )=>l.id===id)).length,
    Math.round(x.points*100)/100])));

  /* And the individual table, which is what decides where everybody is posted. */
  const order=live.slice().sort((x     ,y     )=>y.points-x.points);
  s.append(el('h4',null,'THE COURSE, IN ORDER'));
  s.append(table(['','Candidate','Syndicate','Marksmanship','Physical','Written','Leadership','Points'],
   order.map((cand     ,i     )=>({cells:[
    i+1,
    candidateLink(cand),
    cand.syndicate,
    pct(cand.measured.marksmanship),
    pct(cand.measured.physical),
    pct(cand.measured.written),
    pct(cand.measured.leadership),
    Math.round(cand.points*100)/100
   ]}))));

  /* Every period that has been run, most recent first, with the figures. */
  s.append(el('h4',null,'PERIODS RUN'));
  for(const ev of intake.events.slice().reverse().slice(0,6)){
   const block=el('div','ac-event');
   const head=el('div','ac-event-head');
   head.append(el('b',null,'Week '+ev.week+' · '+ev.label));
   head.append(el('span',null,ev.instructor+(ev.conditions?' · '+ev.conditions:'')));
   block.append(head);
   block.append(el('p','ac-note',ev.note));
   block.append(table(['','Candidate','What he did'],
    ev.results.map((r     )=>({
     tone:r.place===1?'good':r.place===ev.results.length&&ev.results.length>2?'bad':'',
     cells:[r.place,nameOf(r.id,r.name),r.line]
    }))));
   s.append(block);
  }
  pane.append(s);
 }
}

/* ---- the exercises -----------------------------------------------------------------------------

   Force on force (academy-exercises.js, mode-exercise.js). Every bout the course has fought, the
   table it makes, and the staff's notebook — which is theirs, not the candidates'. Any bout still
   kept whole can be watched: it is launched as a battle from its own seed and its own men, and it is
   the same fight. */
function renderExercises(pane     ){
 const c=campaign();
 const a=C.academyEnsure(c);
 if(!C.exerciseBouts){pane.append(section('No exercises','The force-on-force exercises are not loaded.'));return;}
 const courses=[...a.intakes,...(a.history||[]).slice(0,3)];
 const any=courses.some(x=>(x.events||[]).some((e     )=>e.kind==='exercise'));
 if(!any){
  pane.append(section('No exercise yet',
   'The first is in week five: pairs in the shoot house. Then fire teams in the village in week eight, section against section on the training area in week ten, and the all-class exercise in week twelve.'));
  return;
 }
 for(const course of courses){
  const bouts=C.exerciseBouts(c,course.id);
  if(!bouts.length)continue;
  const inquiry=C.exerciseInquiry(c,course.id);
  const accidents=bouts.reduce((n     ,b     )=>n+(b.accidents||[]).length,0);
  const book=C.exerciseNotebook(c,course.id);
  const s=section(course.name+(course.state==='FINISHED'?' — passed out':' — week '+course.week),
   'Marking rounds, no grenades, no contact. A man hit is out and sits where he is. The staff umpire.');
  s.append(stats([['bouts fought',bouts.length],['accidents',accidents,accidents?'bad':''],
   ['on the staff list',book.filter((w     )=>!w.dropped&&!w.gone).length]]));
  if(inquiry)s.append(el('p','ac-note ac-inquiry','Board of inquiry, week '+inquiry.week+': a live round on the '+
   inquiry.event.toLowerCase()+(inquiry.victim?'. '+inquiry.victim+(inquiry.fatal?' was killed.':' was hit.'):'. Nobody was hit.')+
   (inquiry.firer?' The rifle was '+inquiry.firer+'\u2019s.':'')));

  /* The table: what everybody did when it was a fight. */
  const rows=C.exerciseTable(c,course.id);
  s.append(el('h4',null,'THE TABLE'));
  s.append(table(['','Candidate','Bouts','Won','Put out','Out','Rounds a man','Led (won)','What they talk about'],
   rows.map((r     ,i     )=>{
    const gone=r.state&&r.state!=='TRAINING'&&r.state!=='PASSED';
    return{tone:gone?'bad':i===0?'good':'',cells:[
     i+1,nameOf(r.id,r.name),r.bouts,r.wins,r.kills,r.outs,r.hits?Math.round(r.shots/r.hits):'—',
     r.led?r.led+' ('+r.ledWins+')':'—',
     (r.standouts||[]).slice(-2).join('; ')+(gone?' · '+String(r.state).toLowerCase():'')]};
   })));

  /* The bouts, newest first, each one watchable while it is kept whole. */
  s.append(el('h4',null,'THE BOUTS'));
  const list=el('div','ac-bouts');
  for(const b of bouts){
   const row=el('div','ac-bout');
   const side=(t     )=>{
    const ids=(b.sides||[])[t]||[];const lead=(b.leaders||[])[t];
    return ids.length+' — '+(lead?(b.names[lead]||lead):'?')+(ids.length>1?' and '+(ids.length-1)+' more':'');
   };
   const won=b.winner==null?'STOP':b.winner===b.attacker?'ATTACK WON':'DEFENCE HELD';
   const head=el('div','ac-bout-head');
   head.append(el('b',null,'Week '+b.week+' · '+b.event),el('span',null,won+' · '+Math.floor((b.duration||0)/60)+':'+String((b.duration||0)%60).padStart(2,'0')));
   row.append(head);
   row.append(el('p','ac-note',(b.attacker===0?'Blue ':'Red ')+'attacking ('+side(b.attacker)+') against '+(b.attacker===0?'red':'blue')+' ('+side(1-b.attacker)+'). '+(b.reason||'')));
   const notes=(b.standouts||[]).map((x     )=>(b.names[x.id]||x.id)+': '+x.what);
   for(const acc of b.accidents||[])notes.push((acc.kind==='live'?'LIVE ROUND — ':'INJURY — ')+(b.names[acc.unit]||'a man')+(acc.kind==='eye'?' hit in the eye':' hit'));
   if(notes.length)row.append(el('p','ac-note ac-bout-notes',notes.join(' · ')));
   if(b.spec&&typeof launchOperation==='function'){
    const w=el('button','ac-watch-bout','WATCH THIS BOUT');
    w.title='Fight it again, exactly as it went, on the battlefield';
    w.onclick=()=>watchBout(b);
    row.append(w);
   }else if(!b.spec)row.append(el('small','ac-note','Results only: the bout itself is no longer kept.'));
   list.append(row);
  }
  s.append(list);

  /* The notebook. */
  if(book.length){
   s.append(el('h4',null,'THE STAFF\u2019S NOTEBOOK — NOT SHOWN TO THE CANDIDATES'));
   for(const w of book){
    const box=el('div','ac-notebook'+(w.dropped||w.gone?' off':''));
    box.append(el('b',null,w.name),el('span',null,' — on the list since week '+w.since+', '+w.by+(w.dropped?'; off it in week '+w.dropped:w.gone?'; '+String(w.gone).toLowerCase():'')));
    box.append(el('p','ac-note',w.why));
    for(const n of (w.notes||[]).slice(-5))box.append(el('p','ac-note ac-notebook-line','Week '+n.week+': '+n.line));
    s.append(box);
   }
  }
  pane.append(s);
 }
}
/* Watching a bout: the same seed, the same men, the same ground, launched as a battle. */
function watchBout(b     ){
 const settings=C.exerciseSettings(b.spec);
 close();
 if(window.CinderCampaignUI&&CinderCampaignUI.close)CinderCampaignUI.close();
 launchOperation(b.spec.seed,true,settings);
 if(typeof notice==='function')notice('Watching '+b.event.toLowerCase()+', week '+b.week+': the bout as it was fought.');
}

function candidateLink(cand     ){return nameOf(cand.id,cand.name);}
function nameOf(id     ,name     ){
 const b=el('button','ac-link',name);
 b.onclick=()=>showCandidate(id);
 return b;
}

/* A candidate's own record. He is not on the roster yet, so the soldier card cannot show him —
   this is the depot's version of it, and it holds exactly what the depot knows. */
function showCandidate(id     ){
 const c=campaign();
 const a=C.academyEnsure(c);
 /* A man can appear on more than one course, because a man who is backsquadded or injured off
    keeps his identity and joins a later one — the record of the course he left is still on that
    course, with the state that took him off it. So gather every appearance and show the LIVE
    one; taking the first match showed a man's old course, his old syndicate and the injury he
    has since recovered from, under the name of somebody you had just clicked on a parade
    square. His earlier attempts go underneath, which is the interesting part anyway. */
 const appearances=[];
 for(const intake of a.intakes){
  const hit=intake.candidates.find((x     )=>x.id===id);
  if(hit)appearances.push({cand:hit,course:intake,live:hit.state==='TRAINING'});
 }
 for(const h of a.history){
  const roll=h.board&&h.board.roll&&h.board.roll.find((x     )=>x.id===id);
  if(roll)appearances.push({cand:{...roll,record:[],measured:roll.measured||{}},
   course:h,live:false});
 }
 if(!appearances.length)return;
 const chosen=appearances.find(x=>x.live)||appearances[appearances.length-1];
 const cand=chosen.cand,course=chosen.course;
 const earlier=appearances.filter(x=>x!==chosen);
 const box=q('#acCandidate')||(()=>{
  const n=el('div','ac-candidate hidden');n.id='acCandidate';document.body.append(n);return n;
 })();
 box.innerHTML='';
 const head=el('div','ac-cand-head');
 head.append(el('b',null,cand.name));
 const close=el('button','ac-cand-close','×');
 close.onclick=()=>box.classList.add('hidden');
 head.append(close);
 box.append(head);
 box.append(el('div','ac-cand-role',
  (course?(course.name||course.course)+' · ':'')+
  (cand.syndicate?cand.syndicate+' syndicate · ':'')+
  (cand.state==='TRAINING'?'under training':String(cand.state).toLowerCase())+
  (cand.attempt>1?' · second attempt':'')));
 if(cand.note)box.append(el('p','ac-note',cand.note));
 if(cand.measured&&Object.keys(cand.measured).length){
  box.append(el('h4',null,'WHAT THE DEPOT HAS MEASURED'));
  const rows=[];
  for(const k of A.SKILL_KEYS)rows.push([labelFor(k),pct(cand.measured[k]),
   bar(cand.measured[k],cand.confidence?cand.confidence[k]:1)]);
  for(const k of A.TRAIT_KEYS)rows.push([labelFor(k),pct(cand.measured[k]),
   bar(cand.measured[k],cand.confidence?cand.confidence[k]:1)]);
  box.append(table(['','Measured',''],rows));
  box.append(el('p','ac-note',
   'The seven above are the same skills the battle uses. Whatever the board decides, these '+
   'are the numbers he takes to the company.'));
 }
 if(cand.record&&cand.record.length){
  box.append(el('h4',null,'HIS RECORD'));
  box.append(table(['Week','Period','What he did'],
   cand.record.slice().reverse().map((r     )=>[r.week,r.event,r.line])));
 }
 if(cand.reaction){
  box.append(el('h4',null,'ON THE DAY'));
  box.append(el('p','ac-reaction',cand.reaction));
 }
 if(earlier.length){
  box.append(el('h4',null,'EARLIER ATTEMPTS'));
  box.append(table(['Course','Ended','Why'],
   earlier.map(x=>[x.course.name||x.course.course,stateWord(x.cand.state),
    x.cand.note||'—'])));
 }
 /* His personnel file: every drill he has done, and one to put him through now (personnel-ui.js). */
 if(window.CinderPersonnelUI){
  const go=el('button','ac-link','His personnel file · put him through a drill →');
  go.onclick=()=>{box.classList.add('hidden');
   CinderPersonnelUI.open({key:C.personnelKeyFor?C.personnelKeyFor(c,id):'a:'+id});};
  box.append(go);
 }
 box.classList.remove('hidden');
}

function labelFor(k     ){
 const S=window.CinderSim&&CinderSim.Simulation&&CinderSim.Simulation.skillCatalog;
 if(S&&S[k])return S[k].label;
 return({physical:'Physical',written:'Written work',leadership:'Leadership',
  engineering:'Engineering'}       )[k]||k;
}
/* A measurement with the confidence on it shown rather than hidden: a bar for the figure, and
   a paler bar behind it for how much of it the depot has actually seen. */
function bar(value     ,confidence     ){
 const wrap=el('span','ac-bar');
 const fill=el('i');fill.style.width=Math.round((value||0)*100)+'%';
 const conf=el('u');conf.style.width=Math.round((confidence??1)*100)+'%';
 conf.title='How much of this the depot has actually measured';
 wrap.append(conf,fill);
 return wrap;
}

/* ---- the board ------------------------------------------------------------------------------ */

function renderBoard(pane     ){
 const c=campaign();
 const summary=A.summary(c);
 if(!summary.boards.length){
  pane.append(section('No course has passed out yet',
   'The board sits in week fourteen. The first of the courses in the pipeline when the '+
   'formation was raised is the one that gets there first.'));
  return;
 }
 for(const board of summary.boards){
  const s=section((board.className?board.className+' · ':'')+board.course+(board.collapsed?' — closed':' — results'),
   board.collapsed?'Nobody was left on it. A course that loses everybody is still a course '+
   'and the depot keeps the record.':
   'Boarded in week '+board.week+' at '+
   (A.ACADEMY.standards[board.standard]||{label:'the'}).label.toLowerCase()+' standards.');
  s.append(stats([
   ['started',board.started],
   ['posted',board.passed,'good'],
   ['discharged',board.discharged,board.discharged?'bad':''],
   ['backsquadded',board.backsquadded],
   ['injured',board.injured],
   ['withdrew',board.withdrew]
  ]));
  if(board.best)s.append(el('p','ac-prize',
   'Top candidate: '+board.best.name+' ('+board.best.points+' points'+
   (board.best.stream?', to the '+board.best.stream.toLowerCase():'')+').'+
   (board.syndicate?'  Champion syndicate: '+board.syndicate.name+'.':'')));
  /* What the depot pinned on its men before they left (academy-classes.js): they take it with them. */
  if(board.honours&&board.honours.length)s.append(el('p','ac-prize ac-honours','Going with them: '+
   board.honours.map((x     )=>x.name+' — '+x.honours.join(', ')).join('; ')+'.'));
  if(board.streams.length){
   s.append(el('h4',null,'WHERE THEY WENT'));
   s.append(table(['Stream','Men','What it is'],
    board.streams.map((x     )=>[x.label,x.n,
     (A.STREAMS.find((st     )=>st.key===x.key)||{}).note||''])));
  }
  s.append(el('h4',null,'THE WHOLE COURSE'));
  s.append(table(['','Name','Ending','Posted to','Points','What he said'],
   board.roll.map((m     )=>({
    tone:m.state==='PASSED'?'':m.state==='DISCHARGED'?'bad':'',
    cells:[m.place||'—',nameOf(m.id,m.name),stateWord(m.state),m.stream||'—',m.points,
     m.reaction||m.note||'']
   }))));
  pane.append(s);
 }
}
function stateWord(state     ){
 return({PASSED:'Passed',DISCHARGED:'Discharged',BACKSQUAD:'Backsquadded',
  INJURED:'Injured off',WITHDRAWN:'Withdrew'}       )[state]||state;
}

/* ---- selection and the detachments ----------------------------------------------------------- */

function renderSelection(pane     ){
 const c=campaign();
 const summary=A.summary(c);
 const cadre=summary.cadre;

 const s=section('Selection',
  'A short cadre that the top of a course is invited to attempt. It is not marked like the '+
  'course and it is not passed by being taught: most of the men who attempt it are returned '+
  'to their unit in their own trade, and that is the ordinary outcome rather than a disgrace.');
 if(cadre.running){
  s.append(stats([['week',cadre.running.week+' of '+cadre.running.of],
   ['attempting',cadre.running.candidates.length]]));
  s.append(table(['Attempting'],cadre.running.candidates.map((x     )=>[nameOf(x.id,x.name)])));
 }else s.append(el('p','ac-note','No cadre is running. One forms when a board invites anybody.'));
 if(cadre.history.length){
  s.append(el('h4',null,'PREVIOUS CADRES'));
  for(const h of cadre.history.slice(0,3)){
   s.append(el('p','ac-note','Week '+h.week+': '+h.passed+' of '+h.attempted+' passed.'));
   s.append(table(['Name','Result','What he said'],
    h.results.map((r     )=>({tone:r.state==='PASSED'?'good':'',
     cells:[r.name,r.state==='PASSED'?'Passed':'Returned to unit',r.reaction]}))));
  }
 }
 pane.append(s);

 const d=section('The detachments',
  'What comes off selection, and what it is for. Starring a wounded man on the battlefield '+
  'raises a task on one of these; the record below is written by the tasks themselves, '+
  'whether they worked or not, and it is what decides which detachment is given the next one.');
 if(!cadre.detachments.length)
  d.append(el('p','ac-note','None. Nobody has passed selection.'));
 else{
  d.append(table(['Detachment','Men','Leans on','Tasks','Recovered','Rate','Compromised','Lost'],
   cadre.detachments.map((x     )=>({
    tone:x.rate!==null&&x.rate>=.6?'good':x.rate!==null&&x.rate<.34?'bad':'',
    cells:[x.name,x.operators,methodWord(x.lean),x.tasks,x.recovered,
     x.rate===null?'—':Math.round(x.rate*100)+'%',x.compromised,x.lost]
   }))));
  d.append(el('h4',null,'BY METHOD'));
  const rows=[];
  for(const x of cadre.detachments)
   for(const [key,m] of Object.entries     (x.methods))
    if(m.used)rows.push([x.name,methodWord(key),m.used,m.recovered,
     Math.round(m.recovered/m.used*100)+'%']);
  if(rows.length)d.append(table(['Detachment','Method','Attempts','Recovered','Rate'],rows));
  else d.append(el('p','ac-note',
   'No task has been run yet. The table fills itself the first time somebody is starred.'));
  d.append(el('h4',null,'THE MEN'));
  for(const x of cadre.detachments){
   d.append(el('p','ac-note',x.name+' — '+x.men.map((m     )=>m.name+
    (m.tasks?' ('+m.recovered+'/'+m.tasks+')':'')).join(', ')));
  }
 }
 pane.append(d);
}
function methodWord(key     ){return({foot:'On foot',vehicle:'By vehicle',air:'By air'}       )[key]||key;}

/* The program, whole (Honours 2.8): its news first, then the cadre and the detachments, then every
   recovery a detachment has run, with what happened on it. */
function renderProgram(pane     ){
 const c=campaign();
 const feed=C.depotFeed?C.depotFeed(c):[];
 const s=section('Special operations',
  'Selection takes the best of each class and fails most of them; the men who pass become the detachments that go onto a battlefield '+
  'for a starred casualty (★ on a wounded man, or the Recovery panel). This is the program as it happens — who was invited, how the '+
  'cadre is going, who joined which detachment, and every recovery they have run.');
 if(feed.length){
  s.append(el('h4',null,'THE NEWS'));
  const list=el('ul','ac-feed');
  for(const f of feed.slice(0,24))list.append(el('li','ac-feed-'+f.kind+(f.result?' r-'+String(f.result).toLowerCase():''),'Week '+f.week+(f.operation?' · op '+f.operation:'')+' · '+f.text));
  s.append(list);
 }else s.append(el('p','ac-note','No news yet. It starts with the first invitation to attempt selection.'));
 pane.append(s);
 /* The men themselves, their faces and their records, and the wall: the special operations room
    (specops-ui.js). */
 if(window.CinderSpecOpsUI){
  const go=el('button','ac-go','THE SPECIAL OPERATIONS ROOM →');
  go.onclick=()=>CinderSpecOpsUI.open('detachments');
  s.append(go);
 }
 const tasks=C.specialOpsOf?C.specialOpsOf(c):[];
 if(tasks.length){
  const r=section('Recoveries','Every task a detachment has run, newest first. Open one for what happened on it.');
  for(const t of tasks){
   const det=el('details','ac-past ac-task r-'+String(t.result).toLowerCase());
   det.append(el('summary',null,'Operation '+t.operation+' · '+t.detachment+' '+methodWord(t.method).toLowerCase()+' for '+(t.casualty||'a casualty')+' — '+
    (t.result==='RECOVERED'?'brought out':t.result==='DIED'?'he died before they reached him':'called off')+
    (t.seconds?' · '+Math.floor(t.seconds/60)+':'+String(Math.round(t.seconds%60)).padStart(2,'0'):'')+(t.losses?' · '+t.losses+' hit':'')+(t.compromised?' · compromised':'')));
   /* Kept newest first, as it was written; read in the order it happened. */
   for(const n of (t.narrative||[]).slice().reverse())det.append(el('p','ac-note',
    (n&&n.at!=null?Math.floor(n.at/60)+':'+String(n.at%60).padStart(2,'0')+' — ':'')+(n&&(n.line||n.text)||String(n))));
   r.append(det);
  }
  pane.append(r);
 }
 renderSelection(pane);
 markSeen(c);
}

/* ---- standards -------------------------------------------------------------------------------- */

function renderStandards(pane     ){
 const c=campaign();
 const summary=A.summary(c);
 const s=section('Standing orders to the depot',
  'The one lever, and it costs what it gives. Candidates come out of the draft, which does '+
  'not refill, so a man discharged in week two is a man the theatre sent you and you sent '+
  'back. Neither end of this is correct; that is what makes it a decision.');
 const row=el('div','ac-choices');
 for(const key of ['exacting','normal','urgent']){
  const std=A.ACADEMY.standards[key];
  const b=el('button','ac-choice'+(summary.standard===key?' on':''));
  b.append(el('b',null,std.label),el('span',null,std.note));
  b.onclick=()=>{C.academySetStandard(c,key);C.save(c);render();};
  row.append(b);
 }
 s.append(row);
 pane.append(s);

 const t=section('What the depot has done',
  'Everything below is counted, not estimated. "Taken" is how many men have come out of the '+
  'draft into a course; "posted" is how many walked out of the gate towards the company.');
 t.append(stats([
  ['depot week',summary.week],
  ['taken from the draft',summary.tally.taken],
  ['posted to the company',summary.tally.posted,'good'],
  ['discharged',summary.tally.discharged,summary.tally.discharged?'bad':''],
  ['backsquadded',summary.tally.backsquadded],
  ['injured',summary.tally.injured],
  ['withdrew',summary.tally.withdrew],
  ['left in the draft',summary.draft,summary.draft<6?'bad':'']
 ]));
 const streams=Object.entries     (summary.tally.streams||{}).sort((a,b)=>b[1]-a[1]);
 if(streams.length){
  t.append(el('h4',null,'EVERYTHING THE DEPOT HAS EVER POSTED'));
  t.append(table(['Stream','Men'],
   streams.map(([k,n])=>[(A.STREAMS.find((s     )=>s.key===k)||{label:k}).label,n])));
 }
 pane.append(t);

 const staff=section('The directing staff',
  'An instructor is not a quality multiplier. He has a temperament, it decides which way his '+
  'marking errs, and erring either way costs something.');
 staff.append(table(['Phase','Instructor','Marking','What he is like'],
  summary.staff.map((x     )=>[
   (A.PHASES.find((p     )=>p.key===x.phase)||{label:x.phase}).label,
   (x.rank||'SGT')+' '+x.name,x.label,x.tell])));
 pane.append(staff);

 const log=section('The depot log','Newest first.');
 log.append(table(['Week','Entry'],summary.log.map((x     )=>[x.week,x.line])));
 pane.append(log);
}

/* ---- render ----------------------------------------------------------------------------------- */

function render(){
 const c=campaign();
 for(const b of tabBar.children)b.classList.toggle('on',b.dataset.tab===tab);
 const pane=q('#acPane');
 pane.innerHTML='';
 if(!c){
  pane.append(section('No campaign',
   'The depot belongs to a formation. Raise one in the campaign console and it will have a '+
   'training establishment behind it.'));
  q('#acStatus').textContent='';
  return;
 }
 tab=ALIAS[tab]||tab;
 for(const b of tabBar.children)b.classList.toggle('on',b.dataset.tab===tab);
 const summary=A.summary(c);
 const cup=C.depotCups?C.depotCups(c).find((k     )=>k.state==='RUNNING'):null;
 q('#acStatus').textContent='Depot week '+summary.week+' · '+
  summary.intakes.length+(summary.intakes.length===1?' class running':' classes running')+
  (cup?' · '+cup.name+' in progress':'')+
  ' · '+summary.waiting+' waiting to be posted · '+summary.draft+' left in the draft';
 if(!busyWeek)q('#acNote').textContent=summary.log[0]?('Week '+summary.log[0].week+': '+summary.log[0].line):'';
 /* The tab strip says where something has happened that has not been looked at. */
 const u=unseen();
 for(const b of tabBar.children){
  const k=b.dataset.tab,flag=k==='week'?u.week:k==='program'?u.news>0:false;
  b.classList.toggle('fresh',!!flag&&k!==tab);
 }
 if(tab==='depot')renderDepot(pane);
 else{
  if(raf){cancelAnimationFrame(raf);raf=0;}
  ctx=null;(frame       ).scene=null;
  if(tab==='week')renderWeek(pane);
  if(tab==='classes')renderClasses(pane);
  if(tab==='cup')renderCup(pane);
  if(tab==='exercises')renderExercises(pane);
  if(tab==='board')renderBoard(pane);
  if(tab==='program')renderProgram(pane);
  if(tab==='reel')renderReel(pane);
  if(tab==='standards')renderStandards(pane);
 }
}

function open(which     ){
 const c=campaign();
 if(!c){
  if(window.CinderCampaignUI)CinderCampaignUI.open('brief');
  return;
 }
 if(which)tab=ALIAS[which]||which;
 if(typeof paused!=='undefined')paused=true;
 panel.classList.remove('hidden');
 render();
 if(typeof sync==='function')sync();
}
function close(){
 panel.classList.add('hidden');
 q('#acCandidate')?.classList.add('hidden');
 if(raf){cancelAnimationFrame(raf);raf=0;}
}

q('#acClose').onclick=close;
q('#acToCampaign').onclick=()=>{close();if(window.CinderCampaignUI)CinderCampaignUI.open('brief');};
q('#acPersonnel').onclick=()=>{close();if(window.CinderPersonnelUI)CinderPersonnelUI.open({view:'men'});};
addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!panel.classList.contains('hidden')){
  if(!q('#acCandidate')?.classList.contains('hidden')){
   q('#acCandidate').classList.add('hidden');e.stopImmediatePropagation();return;
  }
  close();e.stopImmediatePropagation();
 }
},true);

window.CinderAcademyUI={open,close,render,unseen,candidate:showCandidate,
 isOpen:()=>!panel.classList.contains('hidden')};
})();
