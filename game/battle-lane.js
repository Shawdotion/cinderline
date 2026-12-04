/* GENERATED from src/battle-lane.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Battle Lane 5.8 — one man, a course of stands, against the clock: what he is like tired, frightened, hurried and
   unlucky.

   The range measures a man's shooting and the shoot house his room drill, each on its own and each fresh. Nobody is
   tested fresh in a war. The lane is the depot's test of a soldier as a whole: a course he runs alone, stand after
   stand, with his heart going from the start, the staff letting off thunderflashes beside him and firing blank at
   him, and the things that go wrong for everybody going wrong for him too. Every stand is fought out in the ordinary
   simulation — he has to see a figure before he can shoot it, read it before he should, get to a casualty and drag
   him, throw a grenade the way his arm throws, take a room the way the clearing drill takes one, and choose his own
   way past a position he knows is there — so what it measures is what he is.

   THE STANDS, in order:
     THE RUN-IN      150 metres flat out between banks, through wire, round posts, through mud. His legs and his
                     wind, and the heart he arrives at the firing point with.
     SNAP SHOOTING   Kneeling behind a low wall: figures up for four to seven seconds at fifty to a hundred and
                     twenty-five metres, one at a time — and one of them unarmed. Somewhere in his magazine a dummy
                     round, as on any range: the stoppage, and how fast he clears it.
     THE CASUALTY    A man down in the open twelve metres beyond a bank, the staff firing blank across the ground:
                     out to him, and back behind the bank with him.
     THE GRENADE     From a bay behind a low wall into a pit twenty-two metres off: where it lands.
     THE ROOM        A small house of two rooms, armed figures and an unarmed one in it, taken alone.
     THE DASH        To the finish, past a position he has been told is there: across the open, or round by the
                     walled lane that it cannot see into. Nobody tells him which; he goes the way he reads the
                     ground (ground-sense.js, minds.js), and the staff fire blank at him for as long as they can see
                     him.

   STRESS: thunderflashes beside him during the first stands; blank fire while he is in the open; the clock.
   LUCK: which figures come up and for how long, where the dummy round is, when the thunderflashes go off, how a
   grenade bounces — the drill's own dice, so the same lane run again is the same lane.

   SCORED stand by stand against the depot's standards, and as a whole: a pass needs half marks overall and no round
   in the unarmed. Figures are the depot's standards, chosen to order men against each other, not regulations. */
(function(root){
'use strict';
const SIM=root.CinderSim;if(!SIM)return;
const {Simulation:S,dist,clamp}=SIM,P=S.prototype;
if(!S.drillModel||!P.applyDrill)return;
const baseOutcome=P.drillOutcome,baseBriefed=P.briefedEnemy;

const LANE={
 limit:620,
 start:{x:10,y:10},
 run:{to:{x:64,y:10},standard:[22,45]},
 shoot:{at:{x:64,y:10},ranges:[50,75,100,125],lateral:[-3,0,3],exposures:6,up:[4,7],gap:[2,4],stoppage:[2,5],first:[1,3],clear:[2.5,6]},
 casualty:{bank:{x:68,y:26},dummy:{x:80,y:26},staff:{x:124,y:26},open:70.2,standard:[40,110],exposed:[15,50]},   // a drag is a third of a walk (medical.js)
 grenade:{bay:{x:69.8,y:42},pit:{x:92,y:42},standard:[1.2,6]},
 room:{figures:{threats:2,noshoots:1},standard:[18,70]},
 dash:{finish:{x:186,y:59.5},staff:{x:150,y:28},standard:[40,110],exposed:[0,14]},
 flash:{perStand:[0,2],near:[8,13],within:[3,18],suppression:.32},
 blank:{every:[1.3,2.6],suppression:.16},
 pass:.6
};
S.drillLane=LANE;
const ORDER=['run','shoot','casualty','grenade','room','dash'];
const STAND     ={
 run:{label:'The run-in',say:'Go. Through the wire, round the posts, through the mud, to the firing point.'},
 shoot:{label:'Snap shooting',say:'Firing point. Figures will appear: engage them as they come up.'},
 casualty:{label:'The casualty',say:'Man down beyond the bank. Get him back into cover.'},
 grenade:{label:'The grenade',say:'Grenade bay. Into the pit.'},
 room:{label:'The room',say:'The house. Clear it.'},
 dash:{label:'The dash',say:'Enemy position on the high ground to the north. Get to the finish.'}
};
const FAIL_TO_FEED=['failure to feed',.26,2,3.2];

/* ---- the ground --------------------------------------------------------------------------------- */

const GROUND={
 key:'lane',label:'Depot battle lane',w:196,h:68,squads:1,men:8,vehicles:0,academy:true,drillGround:true,hidden:true,
 approach:{x:10,y:10},rear:{x:190,y:60},
 note:'A run through wire, posts and mud; a firing point; a casualty in the open; a grenade bay; a small house; and a dash past a position to the finish.',
 build(sim     ,a     ){
  const bank={material:'sand',h:1,hp:3000,t:.8};
  /* The run-in: a track six metres wide between banks, the wire right across it, posts, and mud. */
  /* ...closed at the start end, so the only way to the firing point is down it. */
  a.wall(8,6.5,62,6.5,bank);a.wall(8,13.5,62,13.5,bank);a.wall(8.2,6.5,8.2,13.5,bank);
  for(const [x,y] of [[32,8.4],[36,11.6],[40,8.4],[44,11.6]])a.prop(x,y,.5,.5,1.2,'wood',400);
  for(const y of [7.4,9.2,11,12.8])sim.zones.push({type:'wire',x:22,y,r:1.9});
  sim.zones.push({type:'mud',x:52,y:10,r:3.2});
  /* The firing point: a low wall to kneel behind; downrange, a mantlet in front of every place a figure can come up,
     and the butts. */
  a.prop(65.6,10,.6,3.2,.85,'sand',3000);
  for(const r of LANE.shoot.ranges)for(const dy of LANE.shoot.lateral)a.prop(64+r-1.6,10+dy,.9,2.2,.45,'sand',3000);
  a.wall(194,1,194,20,{material:'sand',h:5,hp:5000,t:3});
  /* The casualty: a bank to drag him behind, ten metres of it. */
  a.wall(69.5,21,69.5,31,{material:'sand',h:1.3,hp:3000,t:1});
  /* The grenade bay, and the pit: a ring of sandbags. */
  a.prop(71.4,42,.6,4,1,'sand',3000);
  for(let k=0;k<6;k++){const t=k/6*Math.PI*2;a.prop(92+CinderDMath.cos(t)*2.2,42+CinderDMath.sin(t)*2.2,.7,.7,.45,'sand',800);}
  /* The house: two rooms, a way in on the west, a way through, a way out on the east. */
  const x0=100,x1=114,y0=35,y1=47,b=a.building((x0+x1)/2,(y0+y1)/2,x1-x0,y1-y0),id=b.id;
  const W={building:id,material:'concrete',h:2.8,hp:900},I={building:id,material:'concrete',h:2.7,hp:700,t:.3};
  a.wall(x0,y0,x1,y0,W);a.wall(x0,y1,x1,y1,W);
  a.wall(x0,y0,x0,y1,{...W,gaps:[[41,1.2]]});
  a.wall(x1,y0,x1,y1,{...W,gaps:[[44,1.2]]});
  a.wall(107,y0,107,y1,{...I,gaps:[[38,1.1]]});
  const R=(i     ,ax     ,ay     ,bx     ,by     )=>({id:i,x0:ax,y0:ay,x1:bx,y1:by,kind:'room',roof:true,cx:(ax+bx)/2,cy:(ay+by)/2,area:(bx-ax-1)*(by-ay-1)});
  b.rooms=[R(0,x0,y0,107,y1),R(1,107,y0,x1,y1)];
  b.doors=[{axis:'v',x:x0,y:41,w:1.2,rooms:[0,-1],exterior:true},{axis:'v',x:107,y:38,w:1.1,rooms:[1,0]},
   {axis:'v',x:x1,y:44,w:1.2,rooms:[1,-1],exterior:true}];
  b.windows=[];b.kind='lane house';
  for(const [px,py,pw,pd,ph] of [[103,37.5,1.6,.8,1],[110.5,44.8,1.2,1.2,1.1]])a.prop(px,py,pw,pd,ph,'wood',120);
  /* The dash: open ground under the position on the rise to the north, and along the south a walled lane it cannot
     see into, longer, to the same finish. */
  a.wall(118,55.5,182,55.5,{material:'brick',h:1.7,hp:500,t:.5});
  a.wall(118,64,186,64,{material:'brick',h:1.7,hp:500,t:.5});
  a.prop(LANE.dash.staff.x,LANE.dash.staff.y,3,1,1.1,'sand',3000);
  return{sectors:[{name:'FINISH',x:LANE.dash.finish.x,y:LANE.dash.finish.y}],bases:[6,190]};
 }
};
S.drillGrounds&&(S.drillGrounds.lane=GROUND);
if(S.compactLayouts)S.compactLayouts.lane=GROUND;

/* ---- setting it up ------------------------------------------------------------------------------ */

P.laneMan=function(){return this.units.find((u     )=>u.drillMan&&!u.drillTarget)||null;};
P.laneHouse=function(){return(this.buildings||[]).find((b     )=>b.kind==='lane house')||null;};
P.setupLane=function(spec     ,men     ){
 const d=this.drill,u=men[0];if(!u)return;
 const r=this.drillRandom();
 const L     =d.lane={stand:null,stands:{},since:0,dummy:null,exposures:[],house:null,figures:[],flashes:[],blankAt:0,
  stoppageAt:LANE.shoot.stoppage[0]+Math.floor(r()*(LANE.shoot.stoppage[1]-LANE.shoot.stoppage[0]+1))};
 /* The snap shooting: six of the twelve places a figure can come up, one of them unarmed, each up for its own time. */
 const places=[];for(const range of LANE.shoot.ranges)for(const dy of LANE.shoot.lateral)places.push({range,dy});
 for(let i=places.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[places[i],places[j]]=[places[j],places[i]];}
 const unarmed=1+Math.floor(r()*(LANE.shoot.exposures-1));
 places.slice(0,LANE.shoot.exposures).forEach((p,i)=>{
  const t=this.makeDrillTarget(LANE.shoot.at.x+p.range,LANE.shoot.at.y+p.dy,Math.PI,{kind:i===unarmed?'noshoot':'threat',range:p.range,lane:0,posture:'stand',stand:'shoot'});
  L.exposures.push({t:t.id,up:LANE.shoot.up[0]+r()*(LANE.shoot.up[1]-LANE.shoot.up[0]),gap:LANE.shoot.gap[0]+r()*(LANE.shoot.gap[1]-LANE.shoot.gap[0]),range:p.range,kind:i===unarmed?'noshoot':'threat'});
 });
 /* The room: figures where a man coming in will find them, as in the shoot house. */
 const b=this.laneHouse();
 if(b){
  L.house=b.id;
  const kinds=[...Array(LANE.room.figures.threats).fill('threat'),...Array(LANE.room.figures.noshoots).fill('noshoot')];
  for(let i=kinds.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[kinds[i],kinds[j]]=[kinds[j],kinds[i]];}
  const count     ={};
  for(const kind of kinds)for(let tries=0;tries<40;tries++){
   const room=b.rooms[Math.floor(r()*b.rooms.length)];if((count[room.id]||0)>=2)continue;
   const x=room.x0+1+r()*(room.x1-room.x0-2),y=room.y0+1+r()*(room.y1-room.y0-2);
   if(this.blocked(x,y,.4)||L.figures.some((id     )=>dist(this.unitById(id),{x,y})<1.8))continue;
   const door=b.doors.filter((o     )=>o.rooms.includes(room.id)).sort((p     ,q     )=>Math.hypot(p.x-x,p.y-y)-Math.hypot(q.x-x,q.y-y))[0];
   const t=this.makeDrillTarget(x,y,door?CinderDMath.atan2(door.y-y,door.x-x):Math.PI,{kind,room:room.id,posture:r()<.25?'crouch':'stand',stand:'room'});
   L.figures.push(t.id);count[room.id]=(count[room.id]||0)+1;break;
  }
 }
 /* The casualty: a dummy in uniform, lying in the open, who weighs what a man weighs. On our side, because a man goes to
    his own wounded; but the lane's, not a section anybody commands: not on the roster (operation-controls.js), and not
    reported as a section lost when the reorganisation finds its one member down (reorganisation.js). */
 this.squads.push({key:'LANE STAFF',team:0,type:'ASSAULT',initial:0,index:1,aggression:0,flankSign:1,campaignName:'Lane staff',staff:true});
 const dm=this.newInfantry(0,'RIFLE','LANE STAFF',{...LANE.casualty.dummy});
 Object.assign(dm,{incapacitated:true,manual:true,roe:'hold',posture:'prone',path:[],laneDummy:true,rounds:0,reserveRounds:0});
 dm.vitals??={};dm.vitals.bleed=0;dm.vitals.blood=1;
 L.dummy=dm.id;L.dummyAt={x:dm.x,y:dm.y};
 /* The man, at the start line, on his feet. */
 Object.assign(u,{x:LANE.start.x,y:LANE.start.y,angle:0,manual:true,roe:'hold',posture:'stand',stanceOrder:'auto',path:[],goal:null});
 u.read={};u.hasty={};u.grenadeLoad={};u.grenades=0;
 d.phase='RUNNING';d.since=0;
 /* His card, for whoever is watching (ux-sections.js): the stand he is on and what he was told, not the section's own
    idea of a task, since the lane moves him itself on most stands. Set on this battle, because drone-crews.js sets the
    card after this file loads. */
 const card=this.crewCard;
 this.crewCard=function(key     ){
  const L=this.drill&&this.drill.lane;
  if(L&&L.stand&&key!=='LANE STAFF'){
   const t=Math.max(0,Math.floor(this.time-L.stands[L.stand].start));
   return{call:key,doing:STAND[L.stand].label+' · '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0'),why:STAND[L.stand].say};
  }
  if(L&&this.result&&key!=='LANE STAFF')return{call:key,doing:this.endReason||'Lane complete.',why:''};
  return card?card.call(this,key):null;
 };
 this.log('DRILL','The battle lane: '+this.drill.men[u.id].name+'. Six stands against the clock.');
 this.startStand('run');
};

/* ---- the stands ---------------------------------------------------------------------------------- */

P.startStand=function(key     ){
 const d=this.drill,L=d.lane,u=this.laneMan();if(!u)return;
 const m=d.men[u.id];
 L.stand=key;L.stands[key]={key,label:STAND[key].label,start:this.time,end:null,threats0:m.threats||0,noshoots0:m.noshoots||0,shots0:m.shots||0};
 this.log('DRILL',STAND[key].say);
 const go=(p     ,pace     )=>{u.manual=true;u.paceOrder=pace;u.path=this.pathTo(u,p);u.goal={x:p.x,y:p.y};};
 if(key==='run'){u.stanceOrder='auto';go(LANE.run.to,'sprint');}
 if(key==='shoot'){u.path=[];u.paceOrder='auto';u.stanceOrder='crouch';u.posture='crouch';u.angle=0;u.fireOrder=true;u.roe='free';L.next=this.time+1.5;L.ex=0;L.cur=null;}
 if(key==='casualty'){u.fireOrder=false;u.roe='hold';u.stanceOrder='auto';L.cas='BANK';go(LANE.casualty.bank,'sprint');}
 if(key==='grenade'){u.stanceOrder='auto';L.thrown=null;go(LANE.grenade.bay,'run');}
 if(key==='room')for(const id of L.figures)this.raiseTarget(this.unitById(id));
 if(key==='room'||key==='dash'){
  u.manual=false;u.paceOrder='auto';u.stanceOrder='auto';u.roe='free';u.path=[];u.goal=null;
  /* His orders for it come from the lane's own conducting officer (below), now. */
  this.stepCompany&&this.stepCompany(true);
 }
 /* Thunderflashes during the first stands, when the drill's dice say. */
 if(key==='run'||key==='shoot'||key==='casualty'||key==='grenade'){
  let salt=0;const r=this.drillRandom2?()=>this.drillRandom2(u,1000+(++salt)*97+ORDER.indexOf(key)*131):()=>this.random();
  const n=LANE.flash.perStand[0]+Math.floor(r()*(LANE.flash.perStand[1]-LANE.flash.perStand[0]+1));
  for(let i=0;i<n;i++)L.flashes.push({at:this.time+LANE.flash.within[0]+r()*(LANE.flash.within[1]-LANE.flash.within[0]),done:false,side:r()<.5?-1:1,d:LANE.flash.near[0]+r()*(LANE.flash.near[1]-LANE.flash.near[0])});
 }
};
P.endStand=function(extra     ){
 const d=this.drill,L=d.lane,u=this.laneMan();
 const st=L.stands[L.stand];if(!st)return;
 st.end=this.time;st.time=Math.round((st.end-st.start)*10)/10;
 const m=u?d.men[u.id]:null;
 if(m){st.threats=(m.threats||0)-st.threats0;st.noshoots=(m.noshoots||0)-st.noshoots0;st.shots=(m.shots||0)-st.shots0;}
 Object.assign(st,extra||{});
 st.score=Math.round(this.standScore(st)*100)/100;
 const next=ORDER[ORDER.indexOf(L.stand)+1];
 if(next)this.startStand(next);
 else{L.stand=null;this.finishDrill('Lane complete.');}
};
const band=(v     ,good     ,bad     )=>clamp((bad-v)/(bad-good),0,1);
P.standScore=function(st     ){
 switch(st.key){
  case'run':return band(st.time,LANE.run.standard[0],LANE.run.standard[1]);
  case'shoot':{const of=Math.max(1,st.armed||5);
   return clamp(.7*(st.threats||0)/of+.15*(st.first!=null?band(st.first,LANE.shoot.first[0],LANE.shoot.first[1]):0)+
    .15*(st.cleared!=null?band(st.cleared,LANE.shoot.clear[0],LANE.shoot.clear[1]):0)-(st.noshoots?.4:0),0,1);}
  case'casualty':return .6*band(st.time,LANE.casualty.standard[0],LANE.casualty.standard[1])+.4*band(st.open||0,LANE.casualty.exposed[0],LANE.casualty.exposed[1]);
  case'grenade':return st.miss!=null?band(st.miss,LANE.grenade.standard[0],LANE.grenade.standard[1]):0;
  case'room':return clamp(.6*(st.threats||0)/LANE.room.figures.threats+.2*band(st.time,LANE.room.standard[0],LANE.room.standard[1])+.2-(st.noshoots?.5:0),0,1);
  case'dash':return .5*band(st.time,LANE.dash.standard[0],LANE.dash.standard[1])+.5*band(st.exposed||0,LANE.dash.exposed[0],LANE.dash.exposed[1]);
 }
 return 0;
};

/* ---- the conducting officer ---------------------------------------------------------------------- */

P.stepLane=function(dt     ,men     ){
 const d=this.drill,L=d.lane,u=men.find((v     )=>!v.drillTarget);if(!L||!u)return;
 if(!u.alive||u.incapacitated){this.finishDrill('He is down.');return;}
 const m=d.men[u.id],st=L.stands[L.stand];if(!st)return;
 /* The dummy stays a dummy: down, not bleeding to death, and where he was left — a wounded man crawls for cover by
    himself (medical.js), and this one has to be fetched. */
 const dm=this.unitById(L.dummy);
 if(dm){dm.alive=true;dm.dead=false;dm.incapacitated=true;if(dm.vitals){dm.vitals.bleed=0;dm.vitals.blood=1;}
  if(dm.draggedBy==null){dm.path=[];dm.goal=null;dm.casualtyMove=null;dm.x=L.dummyAt.x;dm.y=L.dummyAt.y;}else L.dummyAt={x:dm.x,y:dm.y};}
 this.laneFlashes(u);
 switch(L.stand){
  case'run':{
   /* Under the wire on his belly, and up and running again the other side of it. */
   const wire=this.zones.some((z     )=>z.type==='wire'&&dist(u,z)<z.r+.3);
   if(wire){u.posture='prone';u.paceOrder='walk';}
   else if((this.postureWant?this.postureWant(u):u.posture)==='prone'){u.posture='stand';u.paceOrder='sprint';}
   if(dist(u,LANE.run.to)<1.6)this.endStand();
   else if(!u.path.length)u.path=this.pathTo(u,LANE.run.to);
   break;
  }
  case'shoot':{
   u.path=[];
   /* The dummy round. */
   if(L.stopAt==null&&(m.shots||0)-st.shots0>=L.stoppageAt&&!u.stoppage){L.stopAt=this.time;this.startStoppage?.(u,FAIL_TO_FEED,'rifle');}
   if(L.stopAt!=null&&L.clearedAt==null&&!(u.reloadUntil>this.time))L.clearedAt=this.time;
   const cur=L.cur;
   if(cur){
    const t=this.unitById(cur.t);
    if(cur.firstAt==null&&(m.shots||0)>cur.shots)cur.firstAt=this.time;
    if(!t.drillTarget.up||this.time>=cur.downAt){
     if(t.drillTarget.up)this.lowerTarget(t,'time');
     if(cur.firstAt!=null&&cur.kind==='threat')(st.firsts??=[]).push(cur.firstAt-cur.upAt);
     L.cur=null;L.next=this.time+cur.gap;
    }
   }else if(L.ex<L.exposures.length){
    if(this.time>=L.next){
     const e=L.exposures[L.ex++],t=this.unitById(e.t);
     this.raiseTarget(t);u.roe='free';
     L.cur={t:e.t,upAt:this.time,downAt:this.time+e.up,gap:e.gap,kind:e.kind,shots:m.shots||0,firstAt:null};
     if(e.kind==='threat'){m.exposures=(m.exposures||0)+1;}
    }
   }else if(!(u.reloadUntil>this.time)){
    const f=st.firsts&&st.firsts.length?st.firsts.reduce((s     ,v     )=>s+v,0)/st.firsts.length:null;
    u.fireOrder=false;u.roe='hold';
    this.endStand({armed:L.exposures.filter((e     )=>e.kind==='threat').length,first:f!=null?Math.round(f*10)/10:null,
     cleared:L.stopAt!=null&&L.clearedAt!=null?Math.round((L.clearedAt-L.stopAt)*10)/10:null,stoppage:L.stopAt!=null});
   }
   break;
  }
  case'casualty':{
   const C=LANE.casualty;
   if(u.x>C.open){st.open=(st.open||0)+dt;this.laneBlank(u,C.staff);}
   if(L.cas==='BANK'){
    if(dist(u,C.bank)<1.6||!u.path.length){L.cas='OUT';u.paceOrder='sprint';u.path=this.pathTo(u,dm);u.goal={x:dm.x,y:dm.y};}
   }else if(L.cas==='OUT'){
    if(dist(u,dm)<1.3){
     /* Hold of him, and back to the bank — dragged, which is the one way to start at once under fire (medical.js
        brings the man along behind whoever is dragging him). */
     u.dragging=dm.id;dm.draggedBy=u.id;u.carryMethod='drag';u.dragTo={x:C.bank.x,y:C.bank.y};
     u.path=this.pathTo(u,u.dragTo);u.dragRoute=u.path;u.posture='crouch';u.paceOrder='auto';
     u.intent='Dragging the casualty back to the bank';
     L.cas='DRAG';
    }else if(!u.path.length){u.path=this.pathTo(u,dm);}
   }else if(L.cas==='DRAG'){
    if(dm.x<C.open-.8&&dist(dm,C.bank)<2.6){this.dropCasualty&&this.dropCasualty(u,'Casualty in cover');L.cas='DONE';this.endStand();}
    else if(u.dragging==null){L.cas='OUT';u.path=this.pathTo(u,dm);}
    else if(!u.path.length){u.dragTo={x:C.bank.x,y:C.bank.y};u.path=this.pathTo(u,u.dragTo);}
   }
   break;
  }
  case'grenade':{
   const G=LANE.grenade;
   if(L.thrown==null){
    if(dist(u,G.bay)<1.3){
     u.path=[];u.posture='crouch';
     u.grenadeLoad={FLASH:1};u.grenades=1;
     if(this.throwGrenade&&this.throwGrenade(u,G.pit,'FLASH')){L.thrown=this.time;L.gpos=null;}
    }else if(!u.path.length)u.path=this.pathTo(u,G.bay);
   }else{
    const g=(this.grenades||[]).find((x     )=>x.owner===u.id&&x.born>=L.thrown-.01);
    if(g)L.gpos={x:g.x,y:g.y};
    if(!g&&L.gpos||this.time-L.thrown>6){u.posture='stand';this.endStand({miss:L.gpos?Math.round(dist(L.gpos,G.pit)*10)/10:null});}
   }
   break;
  }
  case'room':{
   const up=L.figures.map((id     )=>this.unitById(id)).filter((t     )=>t&&t.drillTarget.kind==='threat'&&t.drillTarget.up);
   const sec=this.sectionAI&&this.sectionAI[u.squad];
   const said=sec&&sec.cqc&&sec.cqc.done;
   if(!up.length||said)this.endStand({calledClear:!!said,standing:up.length});
   break;
  }
  case'dash':{
   const D=LANE.dash;
   /* Seen from the position — and fired at for as long as he is. */
   const seen=!this.ray({x:D.staff.x,y:D.staff.y,z:1.6},{x:u.x,y:u.y,z:u.posture==='prone'?.4:u.posture==='crouch'?.95:1.3});
   if(seen){st.exposed=(st.exposed||0)+dt;this.laneBlank(u,D.staff);}
   if(u.y>55.6&&u.y<64&&u.x>119&&u.x<181)st.inLane=(st.inLane||0)+dt;
   if(dist(u,D.finish)<3)this.endStand({route:(st.inLane||0)>8?'the walled lane':'the open',exposed:Math.round((st.exposed||0)*10)/10});
   break;
  }
 }
};
/* A thunderflash: a bang a few metres to his side — the startle, and his heart. */
P.laneFlashes=function(u     ){
 const L=this.drill.lane;
 for(const f of L.flashes){
  if(f.done||this.time<f.at)continue;
  f.done=true;
  const a=(u.angle||0)+f.side*Math.PI/2;
  let p=null;
  for(const k of [1,.8,.6,1.2]){const q={x:clamp(u.x+CinderDMath.cos(a)*f.d*k,2,this.map.w-2),y:clamp(u.y+CinderDMath.sin(a)*f.d*k,2,this.map.h-2)};if(!this.blocked(q.x,q.y,.3)){p=q;break;}}
  if(!p)continue;
  this.sound?.('blast',{x:p.x,y:p.y,blastScale:.25});
  this.startle?.(u,p,'blast');
  u.suppression=clamp((u.suppression||0)+LANE.flash.suppression*(1-dist(u,p)/18),0,1);
  (this.effects??=[]).push({x:p.x,y:p.y,type:'blast',life:.5,max:.5,r:1.5});
  L.flashCount=(L.flashCount||0)+1;
 }
};
/* Blank fire from the staff's position: the noise, and what being fired at does to a man. */
P.laneBlank=function(u     ,from     ){
 const L=this.drill.lane;
 if(this.time<(L.blankAt||0))return;
 const r=this.drillRandom2?this.drillRandom2(u,7000+Math.floor(this.time*7)):this.random();
 L.blankAt=this.time+LANE.blank.every[0]+r*(LANE.blank.every[1]-LANE.blank.every[0]);
 this.sound?.('mg',{x:from.x,y:from.y});
 u.suppression=clamp((u.suppression||0)+LANE.blank.suppression,0,1);
 this.startle?.(u,from,'crack');
};

/* ---- his orders on the room and the dash ------------------------------------------------------------- */

(S.missionHooks??=[]).push(function(           team     ){
 const d=this.drill;
 if(!d||d.kind!=='lane'||this.result)return null;
 const L=d.lane;
 if(team===0&&L&&L.stand==='room'){
  const b=this.buildings.find((x     )=>x.id===L.house);
  return{type:'CUSTOM',plan(t     ,free     ,picture     ,tasks     ,why     ){
   for(const q of free)if(q.key!=='LANE STAFF')tasks[q.key]=S._newTask('CLEAR',{x:b.x,y:b.y},{building:b.id,reason:'The room on the lane'});
   why.push('The lane: the room');
  }};
 }
 if(team===0&&L&&L.stand==='dash'){
  const f=LANE.dash.finish;
  return{type:'CUSTOM',plan(t     ,free     ,picture     ,tasks     ,why     ){
   for(const q of free)if(q.key!=='LANE STAFF')tasks[q.key]=S._newTask('MOVE',{x:f.x,y:f.y},{reason:'The lane: to the finish',label:'the finish',pace:'run',arrive:2.5,pressOn:true,bound:'never'});
   why.push('The lane: the dash');
  }};
 }
 return{type:'CUSTOM',plan(t     ,free     ,picture     ,tasks     ,why     ){why.push('The lane');}};
});
/* On the dash he has been told where the position is; on the rest of the lane there is nobody to know about. */
P.briefedEnemy=function(team     ){
 const d=this.drill;
 if(d&&d.kind==='lane'&&team===0)return d.lane&&d.lane.stand==='dash'?[{x:LANE.dash.staff.x,y:LANE.dash.staff.y}]:[];
 return baseBriefed?baseBriefed.call(this,team):[];
};
/* On the lane's own stands — the run, the firing point, the casualty, the grenade — the man does what the stand asks
   (the conducting officer above moves him and puts him where he shoots from) and looks and shoots as a man does; on
   the room and the dash he is a soldier with a task, and his own drill takes him through it. */
const baseThinkLane=P.thinkUnit;
P.thinkUnit=function(u     ){
 const d=this.drill;
 if(d&&d.kind==='lane'&&u&&u.drillMan&&d.lane&&d.lane.stand&&d.lane.stand!=='room'&&d.lane.stand!=='dash'&&!u.drillTarget){
  this.perceive(u);
  if(d.lane.stand==='shoot'){u.path=[];u.posture=u.stanceOrder==='auto'?'crouch':u.stanceOrder;}
  else if(u.dragging==null&&d.lane.stand!=='run')u.posture='stand';
  return;
 }
 return baseThinkLane.call(this,u);
};
/* The lane's wire is low wire, built to be crawled under: a man on his belly beneath it goes at a crawl, not at the
   crawl of a man caught in an entanglement as well (battlefield.js slows anybody inside wire to three-tenths). */
const baseMoveLane=P.movementFactor;
P.movementFactor=function(u     ){
 const b=baseMoveLane.call(this,u);
 const d=this.drill;
 if(d&&d.kind==='lane'&&u&&u.drillMan&&u.posture==='prone'&&this.zones.some((z     )=>z.type==='wire'&&dist(u,z)<z.r))return b/.3;
 return b;
};
/* The lane's man is not a casualty for anybody else to fetch, and the dummy is not one for his section's medics. */
const baseFind=P.findCasualty;
if(baseFind)P.findCasualty=function(u     ){const d=this.drill;if(d&&d.kind==='lane')return null;return baseFind.call(this,u);};

/* ---- what the conducting officer writes down ----------------------------------------------------- */

P.drillOutcome=function(){
 const d=this.drill;
 if(!d||d.kind!=='lane')return baseOutcome?baseOutcome.call(this):null;
 const L=d.lane,u=this.laneMan(),m=u?d.men[u.id]:null;
 const stands=ORDER.map(k=>L.stands[k]).filter(Boolean).map(s=>({...s,threats0:undefined,noshoots0:undefined,shots0:undefined}));
 const done=stands.filter(s=>s.end!=null);
 const overall=done.length?Math.round(ORDER.reduce((s,k)=>s+((L.stands[k]&&L.stands[k].end!=null?L.stands[k].score:0)||0),0)/ORDER.length*100)/100:0;
 const noshoot=done.some(s=>s.noshoots);
 const finished=d.endex==='Lane complete.';
 const res={kind:'lane',practice:'lane',label:d.label,duration:d.duration??Math.round(this.time),reason:d.endex,
  stands,overall,pass:finished&&!noshoot&&overall>=LANE.pass,finished,flashes:L.flashCount||0,
  men:m?[{id:m.id,name:m.name,shots:m.shots||0,threats:m.threats||0,noshoots:m.noshoots||0,overall,pass:finished&&!noshoot&&overall>=LANE.pass}]:[]};
 return res;
};
S.laneStands=STAND;
})(typeof globalThis!=='undefined'?globalThis:this);
