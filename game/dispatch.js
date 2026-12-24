/* GENERATED from src/dispatch.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living 1 (First Night), area C — dispatch: the station on the net, the shift's units, the board, and the radio
   (LIVING-PLAN §4.6, §5.4, §6.5, §8.3 C; precinct.md §2.9; research: design-work/precinct/police §4).

   THE STATION is off the map, on the police net (comms.js's queue: precedence, air time, traffic dropped when the net
   is busy). Its dispatcher is a person with a job: he puts what the call-takers heard on the board, sends units, and
   says on the air what he has been told twice.

   THE BOARD holds only ANSWERED calls (phones.js): each with the caller's own words and the place he believes it is,
   minutes late, and as often as not twice (a second call about the same place is the same job, and raises it). A call
   that never got through is not on it: a district whose people cannot get through is silent, and silent is not calm.
   Officers' own calls go on it too ("officer needs assistance" is priority 0).

   PRIORITY by the call-taker's reading (phones.js): 0 an officer needs assistance, 1 violence in progress, 2 urgent
   (medical), 3 routine. ASSIGNMENT by nearness, by the dispatcher's policy (precinct.md §2.9; LIVING-PLAN §14 D19):
   priority 1 gets the two nearest free units (and a unit on a routine call is pulled off it); priority 0 every free
   unit in the town; 2 and 3 one unit when one is free. Units are the on-duty shift (S.livingParams.onDutyShift), most
   one to a car, each a row of the town (town.police), off the map until its car reaches the window.

   ARRIVALS by road (LIVING-PLAN §5.4, Stage 1: road time to the window's edge only): a unit sent "shows en route"
   after EST 20-60 s, drives the town's streets at EST 13 m/s by its distance at a grid's 1.25 (EST), and its car comes
   in at the window's edge on the line it is coming from and drives to the scene (police-cars.js). Base §2.9's clocks
   are what this gives, not what it is set to: the first two cars in minutes, the rest as other calls let them go.
   Mutual aid comes when the sergeant asks for it: EST 15-30 min, singly, for the outer perimeter (police notes §4).

   THE RADIO. Everything an officer says goes through comms.js's queue on the police net; what arrives is heard by every
   set on it, on the map and in the cars still driving in. A lesson said on the air (police-know.js) teaches each who
   hears it (beliefs.js: the speaker's own evidence times trust, at most 3); the dispatcher, after two independent reports
   of the same thing, says it to all units as his own act (each a += 1: precinct.md §2.8).

   The switch is S.dispatchModel.on (with the police model). Off, no unit is made and no board kept. Nothing in 6.1 has
   a town or a call. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const POLICE=S.policeModel;

const DISPATCH={
 on:true,
 enRoute:[20,60],            // s from assignment to rolling (EST)
 speed:13,grid:1.25,         // m/s code 3 in town; the streets' distance as a share of the straight line (EST)
 service:[1200,2700],        // s a routine or ordinary call keeps a unit (travel and the job; EST)
 dupe:{r:60,within:900},     // m and s inside which a second call is the same job
 mutual:{eta:[900,1800],units:[3,6],trigger:{infected:4,down:1}},   // EST (police notes §4)
 rebroadcast:2,              // independent reports before the dispatcher says it to all units
 trust:{dispatcher:1.5},
 stats:{answered:0,board:0,assigned:0,arrived:0,p0:0,rebroadcasts:0,mutual:0}
};
S.dispatchModel=DISPATCH;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('dispatchModel'))L.push('dispatchModel');}
const on=()=>DISPATCH.on&&POLICE&&POLICE.on;
const live=(u     )=>u&&u.alive&&!u.editorRemoved&&!u.lifted;

/* ---- the shift: the town's police units as rows ------------------------------------------------------------------------ */
/* The on-duty shift for a town: `officers` of them in cars (most single-crewed), one a sergeant, each car somewhere on
   its beat; a few already on ordinary calls. Pure data on the town (town.police). */
S.policeShift=function(town     ,officers     ,opts     ){
 opts=opts||{};
 const T     =town.police={units:[],seq:0,agency:'town',mutual:null,dice:0};
 const roll=()=>{T.dice++;return S.livingDice(town.seed^0x0c0b,4091,T.dice);};
 const pl=town.plan,ext=town.works&&town.works.phones?town.works.phones.extent:null;
 const cx=ext?ext.x:(pl&&pl.window?pl.window.x+pl.window.w/2:0),cy=ext?ext.y:(pl&&pl.window?pl.window.y+pl.window.h/2:0);
 const R=ext?ext.r:Math.sqrt((town.population||25000)/2000/Math.PI)*1000;
 let left=Math.max(1,officers|0),n=0;
 while(left>0){
  const two=left>=2&&roll()>=POLICE.singleCrewed;
  const crewN=two?2:1;left-=crewN;n++;
  const beat=1+(n%4),num=10+n;
  const a=roll()*Math.PI*2,r=R*Math.sqrt(roll())*.85;
  const crew=[];
  for(let i=0;i<crewN;i++)crew.push({role:n===1&&i===0?'SERGEANT':(roll()<.3?'SENIOR':'PATROL'),lessons:null,seed:T.dice});
  T.units.push({id:T.seq++,callsign:S.policeCallsign(beat,crewN,num),beat,crew,state:'PATROL',at:{x:cx+CinderDMath.cos(a)*r,y:cy+CinderDMath.sin(a)*r},
   call:null,busyUntil:null,eta:null,agency:'town',onMap:false,sergeant:n===1});
 }
 /* The sergeant's car goes by his callsign too: 2-SAM-1. */
 const sg     =T.units.find((u     )=>u.sergeant);if(sg)sg.callsign=sg.beat+'-SAM-'+(sg.crew.length>1?2:1);
 /* A night has ordinary work in it already: some units are on calls when the night begins (EST one in four). */
 for(const u of T.units)if(!u.sergeant&&roll()<(opts.busyShare??.25)){u.state='BUSY';u.busyUntil=(town.clock.t)+DISPATCH.service[0]*roll();u.call='ordinary';}
 return T;
};

/* ---- the station ------------------------------------------------------------------------------------------------------ */
P.dispatchState=function(){
 if(this.dispatch)return this.dispatch;
 this._policeBattle=true;
 const station={station:true,id:'dispatch',callsign:'DISPATCH',team:0,alive:true,dispatcher:true,lessonKind:'dispatcher',x:0,y:0};
 return this.dispatch={board:[],scenes:[],station,reports:{},said:{},log:[],staging:null,perimeter:[],mutualAt:null,shotsFired:false,seq:0};
};
/* Town metres to the battle's, and back. */
P.townToMap=function(p     ){const W=this.town&&this.town.plan&&this.town.plan.window;return W?{x:p.x-W.x,y:p.y-W.y}:{x:p.x,y:p.y};};
P.mapToTown=function(p     ){const W=this.town&&this.town.plan&&this.town.plan.window;return W?{x:p.x+W.x,y:p.y+W.y}:{x:p.x,y:p.y};};
/* Where a board call is on the map: a call about a dwelling of the window is at the building its household is seated in
   (town-plan.js's binding, area D: the window's buildings are today's district, not the plan's own), else its point. */
P.boardBuilding=function(b     ){
 const T=this.town,W=T&&T.plan&&T.plan.window,D=T&&T.works&&T.works.dcalls;
 if(!W||!W.bind||!D||!S.townCallDwelling)return null;
 for(const id of b.calls||[b.id]){
  const dc=typeof id==='string'&&id[0]==='d'?D[id.slice(1)]:null;if(!dc)continue;
  const dw=S.townCallDwelling(T,dc),seat=dw>=0?W.bind.dwellings[dw]:null;
  if(seat){const B=(this.buildings||[]).find((x     )=>x.id===seat.b);if(B)return B;}
 }
 return null;
};
P.boardMapPoint=function(b     ){const B=this.boardBuilding(b);return B?{x:B.x,y:B.y}:b.place?this.townToMap(b.place):null;};
P.inWindow=function(p     ){const q=this.townToMap(p);return q.x>=0&&q.y>=0&&q.x<=this.map.w&&q.y<=this.map.h;};

/* The barrier's outputs (phones.js): answered calls onto the board. */
if(S.townApply)S.townApply('dispatch',function(           outputs     ){
 if(!on()||!this.town||!this.town.police)return;
 for(const ev of outputs){
  if(ev.kind==='call:answered')this.boardCall(ev.call);
 }
});
P.boardCall=function(c     ){
 const D=this.dispatchState();
 DISPATCH.stats.answered++;
 const place=c.content.place||null;
 const pri=c.content.priority??(S.phonesPriority?S.phonesPriority(c.content):3);
 /* The same job, called again. */
 if(place){
  for(const b of D.board){
   if(b.state==='CLEARED'||!b.place||Math.hypot(b.place.x-place.x,b.place.y-place.y)>DISPATCH.dupe.r||this.time-b.at>DISPATCH.dupe.within)continue;
   b.calls.push(c.id);b.dup++;if(pri<b.priority){b.priority=pri;b.words=c.content.words||b.words;}
   if(this.inWindow(place)&&this.policeAddLead)this.policeAddLead(this.townToMap(place),'another call: '+(c.content.words||'the same'),'call');
   /* Living 1b: "officer needs assistance" is every free unit in the town (priority 0), and an officer calls it from his
      own job, so it always lands on that job as the same call. It went out only while the job had fewer than two
      units, which the officer and his cover already were: on small night 1 the officer held at his call and then the
      sergeant bitten both called it, and the third car of the shift, on an ordinary call across town, was never sent.
      With S.backupInboundModel (mission-firstnight.js) the raised job sends the free units as priority 0 does. */
   if(b.priority<=1&&b.units.length<2||pri===0&&S.backupInboundModel&&S.backupInboundModel.on===true)this.dispatchAssign(b.id);
   return b;
  }
 }
 const b={id:c.id,calls:[c.id],pid:c.pid,words:c.content.words||'',kind:c.content.kind||null,priority:pri,place,at:this.time,
  answeredAt:c.answeredAt,units:[],state:'PENDING',dup:0,ordinary:!!c.content.ordinary,inWindow:place?this.inWindow(place):false,officer:c.content.unit??null};
 D.board.push(b);DISPATCH.stats.board++;
 if(b.inWindow&&this.policeAddLead)this.policeAddLead(this.boardMapPoint(b),'the call: '+(b.words||b.kind||'a call'),'call');
 if(D.board.length>200)D.board.splice(0,D.board.length-200);
 this.log?.('DISPATCH','P'+pri+' '+(b.words||b.kind||'a call')+(b.inWindow?'':' (elsewhere in town)'));
 this.dispatchAssign(b.id);
 return b;
};
P.boardOf=function(){return this.dispatch?this.dispatch.board.slice():[];};

/* Send units to a job: the dispatcher's policy, by nearness. `unitIds` names them instead (the watch commander). */
P.dispatchAssign=function(callId     ,unitIds     ){
 if(!on())return[];
 const D=this.dispatchState(),T=this.town&&this.town.police;if(!T)return[];
 const b=D.board.find((x     )=>x.id===callId);if(!b||b.state==='CLEARED')return[];
 const tNow=this.town.clock.at0+this.time;
 const free=(u     )=>u.state==='PATROL'||(u.state==='BUSY'&&(b.priority<=1&&u.callPriority!=null?u.callPriority>=3:b.priority===0&&u.call==='ordinary'));
 let want=b.priority===0?Infinity:b.priority===1?2:1;
 want-=b.units.length;
 if(want<=0&&!unitIds)return[];
 const at=b.place||{x:0,y:0};
 const cand=unitIds?T.units.filter((u     )=>unitIds.includes(u.id)):T.units.filter((u     )=>!u.onMap&&!u.out&&free(u)&&u.agency==='town'&&!b.units.includes(u.id));
 cand.sort((a     ,c     )=>Math.hypot(a.at.x-at.x,a.at.y-at.y)-Math.hypot(c.at.x-at.x,c.at.y-at.y)||a.id-c.id);
 const sent=[];
 for(const u of cand){
  if(!unitIds&&sent.length>=want)break;
  u.state='ASSIGNED';u.call=b.id;u.callPriority=b.priority;
  const roadT=Math.hypot(u.at.x-at.x,u.at.y-at.y)*DISPATCH.grid/DISPATCH.speed;
  const er=DISPATCH.enRoute[0]+(DISPATCH.enRoute[1]-DISPATCH.enRoute[0])*S.livingDice(this.town.seed,9000+u.id,(u.trips=(u.trips||0)+1));
  u.rollAt=tNow+er;
  if(b.inWindow){
   /* To the window's edge, on the line from where he is. */
   const edge=this.windowEntry(u.at,at);
   u.entry=edge;u.eta=u.rollAt+Math.hypot(u.at.x-edge.x,u.at.y-edge.y)*DISPATCH.grid/DISPATCH.speed;
  }else{u.entry=null;u.eta=u.rollAt+roadT;u.busyUntil=u.eta+DISPATCH.service[0]+(DISPATCH.service[1]-DISPATCH.service[0])*S.livingDice(this.town.seed,9100+u.id,u.trips);}
  b.units.push(u.id);sent.push(u.id);DISPATCH.stats.assigned++;
 }
 /* The sergeant goes to the first violent call in the district himself: somebody has to run it. */
 if(b.priority<=1&&b.inWindow&&!unitIds){
  const sg=T.units.find((u     )=>u.sergeant&&!u.onMap&&!u.out&&(u.state==='PATROL'||u.state==='BUSY')&&!b.units.includes(u.id));
  if(sg&&!D.board.some((x     )=>x!==b&&x.units.includes(sg.id))){
   sg.state='ASSIGNED';sg.call=b.id;sg.callPriority=b.priority;
   const edge=this.windowEntry(sg.at,at);sg.entry=edge;
   sg.rollAt=tNow+DISPATCH.enRoute[1];sg.eta=sg.rollAt+Math.hypot(sg.at.x-edge.x,sg.at.y-edge.y)*DISPATCH.grid/DISPATCH.speed;
   b.units.push(sg.id);sent.push(sg.id);
  }
 }
 /* Officers already in the district with nothing in front of them take a new violent call there. */
 if(b.priority<=1&&b.inWindow&&!unitIds&&b.units.length<2){
  const there=this.officers().filter((u     )=>u.police.task&&u.police.task.kind!=='STAGE'&&u.police.task.kind!=='WITHDRAW'&&(!this.sceneOf(u)||this.sceneOf(u).state==='SEARCHED')&&!(u.seen&&u.seen.some((id     )=>{const f=this.entity(id);return f&&f.zombie&&f.alive;})));
  const pl=this.townToMap(at);
  there.sort((a     ,c     )=>dist(a,pl)-dist(c,pl)||a.id-c.id);
  const go=there.slice(0,2);
  if(go.length){
   b.units.push(...new Set(go.map((u     )=>u.police.unit)));b.state='ON SCENE';
   for(const u of go){u.police.scene=null;const sc0=this.sceneOf(u);if(sc0){if(sc0.contact===u.id)sc0.contact=null;if(sc0.cover===u.id)sc0.cover=null;}}
   this.policeScene(b,go);
   this.policeRadio(D.station,{type:'DISPATCH',priority:'priority',text:go.map((u     )=>u.police.callsign).join(', ')+', take '+(b.words||'the call')+'.'});
  }
 }
 if(sent.length){
  b.state='ASSIGNED';
  if(b.inWindow||b.priority<=1)this.policeRadio(D.station,{type:'DISPATCH',priority:b.priority<=1?'priority':'routine',
   text:sent.map(id=>T.units[id].callsign).join(', ')+', '+(b.priority===0?'officer needs assistance':b.words||b.kind||'a call')+'. Code '+(b.priority<=1?'3':'2')+'.'});
 }
 return sent;
};
/* Where a car coming from a point of the town enters the window, on the line to the scene. */
P.windowEntry=function(from     ,to     ){
 const W=this.town.plan.window,w=this.map.w,h=this.map.h;
 const a=this.townToMap(from),b=this.townToMap(to);
 let best={x:clamp(a.x,2,w-2),y:clamp(a.y,2,h-2)};
 const dx=b.x-a.x,dy=b.y-a.y;let tMin     =Infinity;
 for(const [t,ok] of [[(0-a.x)/dx,dx>0],[(w-a.x)/dx,dx<0],[(0-a.y)/dy,dy>0],[(h-a.y)/dy,dy<0]]       ){
  if(!ok||!isFinite(t       )||t<0||t>1)continue;
  const x=a.x+dx*t,y=a.y+dy*t;if(x<-.01||y<-.01||x>w+.01||y>h+.01)continue;
  if(t<tMin){tMin=t;best={x:clamp(x,3,w-3),y:clamp(y,3,h-3)};}
 }
 return this.mapToTown(best);
};

/* The town's units over time, once a battle second: routine work ending, units rolling, cars reaching the window. */
P.stepDispatch=function(){
 if(!on()||!this.town||!this.town.police)return;
 const T=this.town.police,tNow=this.town.clock.at0+this.time;
 for(const u of T.units){
  if(u.out)continue;
  if(u.state==='BUSY'&&u.busyUntil!=null&&tNow>=u.busyUntil){u.state='PATROL';u.call=null;u.callPriority=null;u.busyUntil=null;}
  if(u.state==='ASSIGNED'){
   if(!u.entry){if(tNow>=u.eta){u.state='BUSY';const b=this.dispatch&&this.dispatch.board.find((x     )=>x.id===u.call);if(b&&b.place)u.at={x:b.place.x,y:b.place.y};}continue;}
   if(tNow>=u.eta&&!u.onMap)this.policeUnitArrives(u);
  }
 }
 /* Mutual aid: units of the county, on their own clock. */
 for(const u of T.units)if(u.agency==='county'&&u.state==='ASSIGNED'&&!u.onMap&&tNow>=u.eta)this.policeUnitArrives(u);
 if(BAID.on)this.boardAidCheck(tNow);
};
/* The 6.2 review — THE BOARD ASKS FOR HELP (S.boardAidModel). Mutual aid was asked for only by the sergeant's eyes: four
   of them in sight at once, or an officer down. On a small night whose window stayed quiet the two officers there looked
   "round the block" for fifty minutes while the board logged more than twenty-five calls of violence elsewhere in the
   town, 911 was tried 680 times with all circuits busy, and nobody asked the county for anything. A shift that cannot
   answer its calls knows it from the board, not from what is in front of it: the dispatcher reads it once a minute, and
   when calls of violence are holding with nobody free to send from several streets (three calls from three, EST), or
   the 911 centre has been turning callers away and calls of violence are holding (twenty in ten minutes and two, EST),
   the request goes out (the sergeant makes it, on the air, if he is on the map; the station otherwise). The county's
   units go to the calls that are holding, the oldest first: to a call in the window by its edge, and elsewhere, as every
   unit off the window does in Stage 1, on the road (they travel, LIVING-PLAN §5.4). Not the district's own request
   (police-ai.js: what the sergeant sees), which stays his and still brings the outer perimeter. Nothing about when
   anything turns or arrives is changed. S.boardAidModel.on is the switch (S.livingSwitches): off, as before. */
const BAID={on:true,every:60,fresh:900,holding:3,places:3,jammed:{holding:2,blocked:20,over:600},stats:{reads:0,requests:0,assigned:0}};
S.boardAidModel=BAID;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('boardAidModel'))L.push('boardAidModel');}
P.boardAidCheck=function(tNow     ){
 const D=this.dispatch,T=this.town&&this.town.police;if(!D||!T||T.mutualTown)return;
 if(this.time<(D.aidCheckAt||0))return;D.aidCheckAt=this.time+BAID.every;BAID.stats.reads++;
 const N=this.town.works&&this.town.works.phones,H=D.aidHist||(D.aidHist=[]);
 H.push({t:tNow,b:N?N.stats.blocked911:0});while(H.length>1&&tNow-H[0].t>BAID.jammed.over)H.shift();
 const turnedAway=H[H.length-1].b-H[0].b;
 const hold=D.board.filter((b     )=>b.priority===1&&b.state!=='CLEARED'&&!b.units.length&&this.time-b.at<=BAID.fresh).sort((a     ,b     )=>a.at-b.at||String(a.id).localeCompare(String(b.id)));
 const places=new Set(hold.map((b     )=>b.place?Math.floor(b.place.x/100)+':'+Math.floor(b.place.y/100):String(b.id)));
 const why=hold.length>=BAID.holding&&places.size>=BAID.places?hold.length+' calls of violence holding across town and nobody to send'
  :hold.length>=BAID.jammed.holding&&turnedAway>=BAID.jammed.blocked?'911 is turning callers away, and calls of violence are holding':null;
 if(!why)return;
 const sg=this.officers?this.officers().find((o     )=>o.police&&o.police.role==='SERGEANT'&&live(o)&&!o.incapacitated):null;
 this.requestMutualAid(sg||D.station,why,{town:true,jobs:hold});
};
/* A unit reaches the window: its car at the edge, driving to the scene. */
P.policeUnitArrives=function(row     ){
 const D=this.dispatchState(),b=D.board.find((x     )=>x.id===row.call);
 const entry=this.townToMap(row.entry||this.mapToTown({x:2,y:this.map.h/2}));
 const scene=b&&b.place?this.townToMap(b.place):(D.staging||{x:this.map.w/2,y:this.map.h/2});
 const goal=row.agency==='county'&&D.staging?D.staging:scene;
 const road=this.roadEntryNear?this.roadEntryNear(entry):null;
 const at=road||(this.standable?this.standable(entry,1.4):entry);
 const v=this.makePatrolCar(row,at,CinderDMath.atan2(goal.y-at.y,goal.x-at.x));
 if(!v)return;
 row.onMap=true;row.state='ON MAP';row.car=v.id;
 const dark=!!D.quiet||row.crew.some((c     )=>c.lessons&&c.lessons.noise&&c.lessons.noise.a/(c.lessons.noise.a+c.lessons.noise.b)>=.6);
 this.patrolCarDrive(v,goal,{dark});
 this.policeRadio(D.station,{type:'ENROUTE',priority:'routine',text:row.callsign+' arriving'},row);
};
/* The car has stopped: its officers get out, with what they know, to the job. */
P.policeCarArrived=function(v     ){
 const T=this.town&&this.town.police;if(!T)return;
 const row=T.units[v.police.unit];if(!row||row.dismounted)return;
 row.dismounted=true;DISPATCH.stats.arrived++;
 const D=this.dispatchState(),b=D.board.find((x     )=>x.id===row.call);
 const a=v.angle||0;
 const officers       =[];
 row.crew.forEach((c     ,i     )=>{
  const side=i%2?1:-1;
  const at={x:v.x+CinderDMath.cos(a)*.6-CinderDMath.sin(a)*side*(v.d/2+.6),y:v.y+CinderDMath.sin(a)*.6+CinderDMath.cos(a)*side*(v.d/2+.6)};
  const u=this.makeOfficer({role:c.role,squad:row.callsign,callsign:row.callsign,car:v.id,unit:row.id,agency:row.agency,lessons:c.lessons,name:c.name},at);
  if(!u)return;
  c.uid=u.id;
  /* What he knows is his own from now on (and goes back to the row if he leaves the window). */
  c.lessons=null;u.angle=a;
  officers.push(u);
 });
 this.resetCommandNet?.();
 if(b){b.state='ON SCENE';this.policeScene(b,officers);}
 else if(row.agency==='county')for(const u of officers)u.police.task={kind:'CONTAIN',at:null};
 this.policeRadio(officers[0]||D.station,{type:'ONSCENE',priority:'routine',text:row.callsign+(b?' on scene.':' at staging.')});
};
/* A scene: the job's place on the map, the building it is in, and who is at it. */
P.policeScene=function(b     ,officers     ){
 const D=this.dispatchState();
 let sc=D.scenes.find((s     )=>s.call===b.id);
 if(!sc){
  const seated=this.boardBuilding(b);
  const place=seated?{x:seated.x,y:seated.y}:this.townToMap(b.place);
  let bld=seated,bd=seated?-1:18;
  for(const x of this.buildings||[]){if(!x.rooms||!x.rooms.length)continue;const d=Math.max(0,Math.abs(x.x-place.x)-x.w/2)+Math.max(0,Math.abs(x.y-place.y)-x.d/2);if(d<bd){bd=d;bld=x;}}
  sc={id:++D.seq,call:b.id,place,building:bld?bld.id:null,officers:[],contact:null,cover:null,openedAt:this.time,state:'ON SCENE',words:b.words};
  D.scenes.push(sc);
 }
 for(const u of officers){
  if(!sc.officers.includes(u.id))sc.officers.push(u.id);
  u.police.scene=sc.id;
  /* Contact and cover: the first to arrive talks and acts; the second stands off and watches (San Diego PD after
     Grape Street, 1984). */
  /* The sergeant runs the scene from staging (precinct.md §3.2), unless he is all there is. */
  if(u.police.role==='SERGEANT'&&(sc.contact!=null||officers.length>1)){u.police.task={kind:'STAGE',scene:sc.id};continue;}
  if(sc.contact==null)sc.contact=u.id;else if(sc.cover==null)sc.cover=u.id;
  u.police.task={kind:u.id===sc.contact?'CONTACT':u.id===sc.cover?'COVER':'RESPOND',scene:sc.id};
 }
 return sc;
};
P.sceneOf=function(u     ){const D=this.dispatch;return D&&u&&u.police&&u.police.scene!=null?D.scenes.find((s     )=>s.id===u.police.scene)||null:null;};

/* An officer's own call: "officer needs assistance", priority 0, onto the board from the air, not the phone. */
P.officerNeedsAssistance=function(u     ,why     ){
 if(!on()||!u||!u.police)return null;
 const D=this.dispatchState();
 if(this.time<(D.p0At||0))return null;
 D.p0At=this.time+60;DISPATCH.stats.p0++;
 this.policeRadio(u,{type:'P0',priority:'flash',text:u.police.callsign+', officer needs assistance! '+(why||'')});
 return this.boardCall({id:'p0-'+Math.round(this.time),pid:null,content:{words:'Officer needs assistance: '+(why||''),priority:0,place:this.mapToTown(u),unit:u.police.unit}});
};
/* The sergeant asks for mutual aid: the county's units, singly, on their own clock. */
P.requestMutualAid=function(by     ,why     ,opts     ){
 if(!on()||!this.town||!this.town.police)return 0;
 /* The board's request for the town (S.boardAidModel, above): its own, the county's units to the calls holding. */
 if(opts&&opts.town&&BAID.on)return this.requestTownAid(by,why,opts.jobs||[]);
 const T=this.town.police;if(T.mutual)return 0;
 const M=DISPATCH.mutual,tNow=this.town.clock.at0+this.time;
 const n=M.units[0]+Math.floor(S.livingDice(this.town.seed,9301,1)*(M.units[1]-M.units[0]+1));
 T.mutual={at:tNow,n,why:why||''};DISPATCH.stats.mutual++;
 const D=this.dispatchState(),from=this.mapToTown(D.staging||{x:2,y:this.map.h/2});
 for(let i=0;i<n;i++){
  const eta=tNow+M.eta[0]+(M.eta[1]-M.eta[0])*S.livingDice(this.town.seed,9302,i+1);
  const row={id:T.seq++,callsign:'COUNTY '+(21+i),beat:9,crew:[{role:'PATROL',lessons:null}],state:'ASSIGNED',at:from,call:null,busyUntil:null,
   eta,agency:'county',onMap:false,entry:from};
  T.units.push(row);
 }
 this.policeRadio(by||D.station,{type:'MUTUAL',priority:'priority',text:'Request mutual aid: '+(why||'we need more units')+'.'});
 return n;
};
P.requestTownAid=function(by     ,why     ,jobs     ){
 const T=this.town.police;if(T.mutualTown||!jobs.length)return 0;
 const M=DISPATCH.mutual,tNow=this.town.clock.at0+this.time,D=this.dispatchState();
 const n=M.units[0]+Math.floor(S.livingDice(this.town.seed,9311,1)*(M.units[1]-M.units[0]+1));
 T.mutualTown={at:tNow,n,why:why||''};BAID.stats.requests++;
 for(let i=0;i<n;i++){
  const b=jobs[i%jobs.length],eta=tNow+M.eta[0]+(M.eta[1]-M.eta[0])*S.livingDice(this.town.seed,9312,i+1);
  const row={id:T.seq++,callsign:'COUNTY '+(31+i),beat:9,crew:[{role:'PATROL',lessons:null}],state:'ASSIGNED',at:b.place?{x:b.place.x,y:b.place.y}:{x:0,y:0},
   call:b.id,callPriority:b.priority,busyUntil:null,eta,agency:'county',onMap:false,entry:null,townAid:true};
  /* To a call in the window, in at its edge on the line from the town's edge (the staging side when there is one). */
  if(b.inWindow)row.entry=this.mapToTown(D.staging||{x:2,y:this.map.h/2});
  else row.busyUntil=eta+DISPATCH.service[0]+(DISPATCH.service[1]-DISPATCH.service[0])*S.livingDice(this.town.seed,9313,i+1);
  T.units.push(row);b.units.push(row.id);b.state='ASSIGNED';BAID.stats.assigned++;
 }
 this.policeRadio(by||D.station,{type:'MUTUAL',priority:'priority',text:'Request mutual aid for the town: '+(why||'we need more units')+'.'});
 return n;
};

/* ---- the radio net ------------------------------------------------------------------------------------------------------ */
/* Say something on the police net (comms.js's queue: dropped if the net is busy with something more important). A
   lesson said this way is heard by every set on the net when it has been said. */
P.policeRadio=function(from     ,spec     ,row     ){
 if(!on()||!from||!this.transmit)return null;
 const D=this.dispatchState();
 const rec=this.transmit({from,to:null,net:'POLICE',type:spec.type||'TRAFFIC',priority:spec.priority||'routine',text:spec.text,
  quality:from.station?.8:undefined});
 if(!rec)return null;
 D.log.push({t:Math.round(this.time),from:rec.fromCall,text:spec.text,type:spec.type});if(D.log.length>120)D.log.shift();
 if(spec.lesson){const id=typeof from.id==='number'?from.id:-1,ev={lesson:spec.lesson,from:from.station?'dispatch':from.id};
  /* (Suite trust 7.133) The radio is in his hands (By hand 7.37.9, hands.js radioKeyFor): a call he cannot make yet,
     the net busy past his patience or his hands at something else, is held (its time Infinity) until he makes it. Its
     lesson had been put on the clock at Infinity and was never heard: no two reports reached the dispatcher, and no
     word went round. Heard when it is said (the step's end below), never if it is dropped or cut. */
  this.policeWhenSaid(rec,'policeHeard',id,ev);}
 return rec;
};
/* (Hands full 7.410) What a call on the police net leads to, on the clock for when it has been said: now if its time is
   known, else when he makes it (the step's end, below). */
P.policeWhenSaid=function(rec     ,kind     ,id     ,ev     ){
 const at=S.saidAt(rec);if(at==null)return;
 if(at<Infinity)this.livingAt?.(at,kind,id,ev);
 else{const D=this.dispatchState();(D.lessonPend||(D.lessonPend=[])).push({rec,kind,id,ev});}
};
/* Who is on the net: officers on the map with a set, and every crew still in its car. */
P.policeNet=function(){
 const out=[];
 /* (6.3.1, S.carFixModel) ...and those riding in a car to a job (embark.js's seats): the car has a set. */
 const riding=S.carFixModel&&S.carFixModel.on===true&&this.embarked;
 for(const u of this.units)if(u.police&&(live(u)||riding&&this.embarked(u))&&u.radio&&!u.incapacitated)out.push(u);
 const T=this.town&&this.town.police;
 /* ...the crews still in their cars, driving in on the map or not yet there (the county's once they are sent). */
 if(T)for(const r of T.units)if(!r.dismounted&&!r.out&&(r.agency==='town'||r.state==='ASSIGNED'))for(const c of r.crew){if(!c.lessonKind)c.lessonKind='police';out.push(c);}
 return out;
};
if(S.livingOn)S.livingOn('policeHeard',function(           ev     ){
 if(!on())return;
 const D=this.dispatchState(),b=ev.b||{},name=b.lesson;
 const from=b.from==='dispatch'?D.station:this.unitById(b.from);
 if(!from||!name)return;
 for(const h of this.policeNet()){if(h===from)continue;this.tellLesson(from,h,name,from.station?'dispatcher':from.police&&from.police.role==='SERGEANT'?'sergeant':'officer');}
 /* The dispatcher's own act: after two independent reports of the same thing, to all units. */
 if(!from.station){
  const R=D.reports[name]||(D.reports[name]=[]);
  if(!R.includes(from.id))R.push(from.id);
  if(R.length>=DISPATCH.rebroadcast&&!D.said[name]){
   D.said[name]=this.time;DISPATCH.stats.rebroadcasts++;
   const words=S.lessonWords&&S.lessonWords[name];
   const rec=this.transmit({from:D.station,net:'POLICE',type:'BROADCAST',priority:'priority',quality:.8,
    text:'All units, be advised: '+(words?words.radio:name)});
   if(rec)this.livingAt?.(rec.time+rec.seconds,'policeBroadcast',-1,{lesson:name});
  }
 }
});
if(S.livingOn)S.livingOn('policeBroadcast',function(           ev     ){
 if(!on())return;
 const name=ev.b&&ev.b.lesson;if(!name)return;
 for(const h of this.policeNet())this.lessonHeard(h,name,1,'the dispatcher, to all units');
 this.log?.('DISPATCH','All units: '+((S.lessonWords&&S.lessonWords[name]||{}).radio||name));
});

/* The units over time, on the battle's seconds. */
if(S.onStepEnd)S.onStepEnd('dispatch',function(         ){
 if(!this.town||!this.town.police||!on())return;
 /* (Suite trust 7.133) a held lesson call, put on the clock when he makes it (policeRadio) */
 const LP=this.dispatch&&this.dispatch.lessonPend;
 if(LP&&LP.length){let w=0;for(const p of LP){const at=S.saidAt(p.rec);if(at==null)continue;if(at<Infinity){this.livingAt?.(at,p.kind,p.id,p.ev);continue;}LP[w++]=p;}LP.length=w;}
 if(Math.floor(this.time)===this._dispatchSec)return;
 this._dispatchSec=Math.floor(this.time);
 this.stepDispatch();
});

/* ---- Stage 2, O3: POLICE AS AN ESTABLISHED GROUP — who goes to "officer needs assistance" (S.policeGroupModel) --------
   Stage 1 kept the dispatcher's rule for an officer's own call: priority 0, every free unit in the town, by the
   dispatcher's say (P0). It is not how it happens: the call goes out on the air, and the officers who hear it go
   because one of their own is in trouble, whatever the board says (LIVING-PLAN §6.5; organized M14). At Clackamas Town
   Center (2012) and in Watertown (2013, "more than 2,500 officers converged ... did not self-organise": MEMA's after-action
   review, via WBUR) the convergence came from the officers, and it pulled them off what they were doing. Here each unit
   that hears it weighs it (EST, in choose.js's units):
     help  = his tie to the one calling (his own shift 0.8, the county's 0.5) × the danger he hears (down 1, being
             attacked 0.8)
     duty  = what he is on: nothing 0, a routine call 0.15, an urgent one 0.45, violence in progress 0.75 (the people
             at it are his too), already sent to a call 0.6
     cost  = 0.04 a minute of driving,
   with his own weighing (a pure die of the unit and the call, ±0.15), and goes when help passes duty and cost. Free cars
   converge, the committed mostly stay, and some leave their calls: the emergent, uncoordinated rush the reviews describe.
   Officers on the map weigh it the same way (police-ai.js, policeConverge), with what is in front of them as their duty.
   The police methods (RESPOND, CONTACT, COVER, FORM, RESCUE, FETCH, STAGE, CONTAIN, WITHDRAW) are registered as
   group-plan.js methods of kind 'police': their drills are police-ai.js's, as before. Off, the dispatcher's P0 rule. */
const PG=Object.assign(S.policeGroupModel||(S.policeGroupModel={on:true}),{
 help:{down:1,attacked:.8,town:.8,county:.5},
 duty:{none:0,routine:.15,urgent:.45,violent:.75,assigned:.6},
 drive:.04,noise:.15,fresh:90,
 onMap:{nothing:.05,RESPOND:.2,CONTACT:.5,COVER:.45,FORM:.7,STAGE:.7,CONTAIN:.4,WITHDRAW:2,people:.65,far:.002},
 stats:{heard:0,went:{free:0,busy:0,committed:0},stayed:{free:0,busy:0,committed:0},onMapWent:0,onMapStayed:0}
});
if(S.groupMethods)for(const k of ['RESPOND','CONTACT','COVER','FORM','RESCUE','FETCH','STAGE','CONTAIN','WITHDRAW'])
 S.groupMethods.register(k,{name:k.toLowerCase(),kind:'police',needs:(sim     ,u     )=>!!(u&&u.police),drill:'police-ai.js'});
function dutyOf(r     ){
 const D=PG.duty;
 if(r.state==='PATROL')return{d:D.none,k:'free'};
 if(r.state==='ASSIGNED')return{d:D.assigned,k:'committed'};
 const p=r.callPriority;
 if(p==null||p>=3)return{d:D.routine,k:'busy'};
 return{d:p<=1?D.violent:D.urgent,k:'committed'};
}
const assign0=P.dispatchAssign;
P.dispatchAssign=function(callId     ,unitIds     ){
 if(PG.on!==true||unitIds||!on())return assign0.call(this,callId,unitIds);
 const D=this.dispatchState(),T=this.town&&this.town.police;if(!T)return assign0.call(this,callId,unitIds);
 const b=D.board.find((x     )=>x.id===callId);
 if(!b||b.priority!==0||b.state==='CLEARED')return assign0.call(this,callId,unitIds);
 /* Each unit that hears it weighs it. */
 const at=b.place||{x:0,y:0},tNow=this.town.clock.at0+this.time;
 const danger=/down/i.test(b.words||'')?PG.help.down:PG.help.attacked;
 const go=[];
 for(const r of T.units){
  if(r.onMap||r.out||b.units.includes(r.id))continue;
  PG.stats.heard++;
  const du=dutyOf(r),tie=r.agency==='county'?PG.help.county:PG.help.town;
  const mins=Math.hypot(r.at.x-at.x,r.at.y-at.y)*DISPATCH.grid/DISPATCH.speed/60;
  const own=(S.livingDice(this.town.seed,9400+r.id,Math.round(tNow))-.5)*2*PG.noise;
  if(tie*danger-du.d-PG.drive*mins+own>0){go.push(r.id);PG.stats.went[du.k]++;}else PG.stats.stayed[du.k]++;
 }
 /* Pulled off what they were on: the calls they leave hold on the board. */
 for(const id of go){const r=T.units[id];if(r.call&&r.call!==b.id){const old=D.board.find((x     )=>x.id===r.call);if(old)old.units=old.units.filter((x     )=>x!==id);}}
 if(!go.length)return[];
 return assign0.call(this,callId,go);
};
/* Who is calling for help, and where: what the officers on the map hear. */
const need0=P.officerNeedsAssistance;
P.officerNeedsAssistance=function(u     ,why     ){
 const r=need0.call(this,u,why);
 if(r&&PG.on===true){const D=this.dispatchState();D.needs={id:u.id,x:u.x,y:u.y,t:this.time,down:/down/i.test(why||'')};}
 return r;
};

/* Police units as tiers (LIVING-PLAN §2.2): a row of the town until its car reaches the window (promoted: the car and its
   officers on the map), a row again when it leaves (Stage 3). The battle is passed as the third argument. */
if(S.tiers&&!S.tiers.get('police'))S.tiers.register('police',{
 promote(id     ,why     ,sim     ){const r=sim&&sim.town&&sim.town.police&&sim.town.police.units[id];if(!r||r.onMap)return false;sim.policeUnitArrives(r);return true;},
 demote(id     ,sim     ){const r=sim&&sim.town&&sim.town.police&&sim.town.police.units[id];if(!r)return false;r.onMap=false;r.out=true;return true;},
 placeOf(id     ,sim     ){const r=sim&&sim.town&&sim.town.police&&sim.town.police.units[id];return r?(r.onMap?{tier:0,car:r.car}:{tier:2,at:r.at,state:r.state}):null;}
});
})();
