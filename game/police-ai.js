/* GENERATED from src/police-ai.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living 1 (First Night), area C — police tasks on the men's own minds (LIVING-PLAN §8.3 C; precinct.md §3.2-3.3;
   research: design-work/precinct/police §8).

   An officer is a man of the 6.1 stack (the arbiter, his reflexes, his senses, hand to hand): what this file gives him is
   his job, as errands (ai-soldier.js `errand`), each with a reason he can say:

     CONTACT    the first officer at a call: to the caller's place on foot, pistol out, and he talks and acts.
     COVER      the second: stands off from the contact officer at an angle of about 45 degrees and 3-5 m, watching the
                hands and the surroundings, gun ready (San Diego PD after Grape Street, 1984; police notes §8).
     RESPOND    the next ones: to the scene, and then to wherever people are being attacked.
     FORM       people being attacked inside a building: the officers at hand go in, one to four of them (ALERRT since
                Columbine: stop the killing, then stop the dying).
     RESCUE     people found (within reach of him: People 5.5's `met`) are taken to the staging area, or his car.
     FETCH      the long gun from his car's trunk: when he believes body hits do not stop them (`head` 0.5), or has seen
                three of them at once, or his pistol is half spent; when nothing is on top of him; 6-12 s at the trunk.
     STAGE      the sergeant: a staging area at the edge on the road he came in by, out of the hot zone; perimeter points
                round the scene; mutual aid when the count calls for it; the withdrawal when officers are going down
                faster than they stand.
     CONTAIN    later units and mutual aid: a perimeter point with the engine block of their car between them and the
                scene, facing in.
     WITHDRAW   back to the cars and to staging.
   "Distance + cover = time" (PERF ICAT) is a preference here, not a rule: an officer with one of them closer than 2.5 m
   and his gun free steps back to shoot rather than stand in its reach.

   What he may do with his weapons is police-know.js's (the use of force); what he knows is beliefs.js's. The switch is
   S.policeKnowModel.on (with the police model). A man the player has taken in hand is the player's. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const POLICE=S.policeModel,KNOW=S.policeKnowModel;

const TACTICS={
 cover:{angle:Math.PI/4,dist:4},
 short:6,                     // m short of the call's place the contact officer stops to look and talk
 stepBack:2.5,back:3.2,
 fetch:{head:.5,seen:3,low:.5,clear:8,trunk:[6,12]},
 rescue:{lead:30,arrive:9},
 staging:{fromScene:70,edge:14,r:12},
 perimeter:{r:45,n:4},
 withdraw:{ratio:1},          // officers down or bitten at least this share of those standing (EST)
 attackR:40,                  // m within which an officer goes to people being attacked
 lead:{fresh:180,far:160,reached:5,ring:28,grow:6},   // s a lead is worth following, m he goes for one, m at which it is looked at, m round the block, points a ring
 approach:{far:70,near:11},   // m: a figure in sight he goes to talk to, and how close he goes before the commands
 stats:{fetched:0,rescued:0,withdrawals:0,staged:0,formed:0}
};
S.policeTactics=TACTICS;
const on=()=>KNOW&&KNOW.on&&POLICE&&POLICE.on;
const live=(u     )=>u&&u.alive&&!u.editorRemoved&&!u.lifted;

/* An errand: where, why, for how long, and whether he stays there (ai-soldier.js reads it). */
const CARFIX=S.carFixModel||{on:false};
P.policeErrand=function(u     ,at     ,why     ,opts     ){
 opts=opts||{};
 const e=u.errand;
 const same=e&&e.police&&e.at&&at&&Math.hypot(e.at.x-at.x,e.at.y-at.y)<1.5;
 u.errand={until:this.time+(opts.for||3),at:at?{x:at.x,y:at.y}:{x:u.x,y:u.y},why,stay:opts.stay!==false,posture:opts.posture||'stand',police:true};
 /* (6.3.1, S.carFixModel) A long way on foot is walked as the town's people walk it (town-lod.js planRoute: by the
    streets on a grown window, a search with room for the distance otherwise); with no way found he does not ask again
    at every think, but in a few seconds. Before, the battle's budget ran out for anything past about 150 m and the
    empty answer was asked for again and again while he stood. A route that already ends within a few metres of a
    goal that moves (his partner, a lead) is kept; he plans again at most once a second. */
 if(CARFIX.on===true&&at&&dist(u,at)>40&&this.planRoute){
  const end=u.path&&u.path.length?u.path[u.path.length-1]:null;
  if(!(end&&Math.hypot(end.x-at.x,end.y-at.y)<6)&&this.time>=(u.police.noRouteAt||0)){
   u.path=this.planRoute(u,this.standable?this.standable(at,.3):at);
   u.police.noRouteAt=this.time+(u.path.length?1:3);
  }
 }
 else if(at&&dist(u,at)>1.4&&(!same||!u.path||!u.path.length))u.path=this.pathTo(u,this.standable?this.standable(at,.3):at);
 else if(!at||dist(u,at)<=1.4)u.path=[];
 u.paceOrder=opts.pace||'walk';
 u.intent=why;
};

/* People he can see being attacked, near: the nearest such figure, and its victim. */
P.policeAttackNear=function(u     ,r     ){
 let best=null,bd=r;
 const look=(f     )=>{
  if(!f.zombie||!f.alive||Math.abs(f.x-u.x)>bd||Math.abs(f.y-u.y)>bd)return;
  const d=dist(u,f);if(d>=bd)return;
  const v=this.figureAttacking(f);if(!v||v===u)return;
  if(!(u.seen&&u.seen.includes(f.id))&&!(this.sight&&this.sight(u,f)))return;
  best={fig:f,victim:v};bd=d;
 };
 /* Stage 2 (request o-z1): with the store the squares near him answer (in row order); without it the old loop. */
 if(this.Z)this.forInfectedNear(u.x,u.y,r,look);else for(const f of this.infectedAll())look(f);
 return best;
};

P.policeThink=function(u     ){
 const T=u.police.task||(u.police.task={kind:'RESPOND'});
 const now=this.time,D=this.dispatch,sc=this.sceneOf?this.sceneOf(u):null;
 /* What he sees he says: a sighting is a lead for everybody on the net (once in a while, not every look). */
 if(now>=(u.police.sightAt||0)){
  for(const id of u.seen||[]){const f=this.entity(id);if(f&&f.zombie&&f.alive){this.policeAddLead({x:f.x,y:f.y},'seen by '+u.police.callsign,u.id);u.police.sightAt=now+5;break;}}
 }
 /* What the people he meets tell him: where they saw it. */
 const O=this.outbreak;
 if(O&&O.civilians&&now>=(u.police.askAt||0)){
  u.police.askAt=now+3;
  for(const id of O.civilians){const c=this.unitById(id);if(!live(c)||!c.civ||!c.civ.from||Math.abs(c.x-u.x)>7||Math.abs(c.y-u.y)>7)continue;
   if(c.civ.toldPolice&&now-c.civ.toldPolice<60)continue;c.civ.toldPolice=now;this.policeAddLead(c.civ.from,'a neighbour saw it there',c.id);}
 }
 /* Held, or hurt: the officer calls for help (once a minute, and the board takes it). */
 if((u.melee&&u.melee.grappledBy!=null)||(u.bittenAt!=null&&now-u.bittenAt<2)||u.incapacitated){
  this.officerNeedsAssistance?.(u,u.incapacitated?'officer down':'officer being attacked');
  if(u.incapacitated)return;
 }
 /* (6.3.1) On his way back to his car (embark.js walks him to its door and puts him in): unless one of them is on top
    of him, when the car can wait. */
 if(u.mountTarget!=null&&CARFIX.on===true){
  const close=(u.seen||[]).some((id     )=>{const f=this.entity(id);return f&&f.zombie&&f.alive&&dist(u,f)<TACTICS.fetch.clear;});
  if(!close&&!(u.melee&&u.melee.grappledBy!=null))return;
  u.mountTarget=null;u.embusUntil=null;
  if(u.police.drive){u.police.drive.go=false;u.police.drive.until=now+15;}
 }
 /* The withdrawal, once ordered, is everybody's. */
 if(D&&D.withdraw&&T.kind!=='WITHDRAW'){T.kind='WITHDRAW';}
 if(T.kind==='WITHDRAW'){
  const to=D&&D.staging||(this.carOf(u)?this.carCoverPoint(this.carOf(u)):null);
  if(to){this.policeErrand(u,to,'Withdrawing to staging',{pace:'run',stay:true,for:4});}
  this.policeLadder(u,'cover');
  return;
 }
 /* What is in front of him: the ladder (police-know.js). */
 const L=this.policeLadder(u,T.kind==='COVER'?'cover':'contact');
 if(L&&L.fig){
  const d=dist(u,L.fig);
  if(L.did==='deadly'){
   /* Out of its reach to shoot, if he can: distance and cover are time. */
   if(d<TACTICS.stepBack&&!(u.melee&&u.melee.grappledBy!=null)){
    const a=CinderDMath.atan2(u.y-L.fig.y,u.x-L.fig.x);
    const to=this.peopleAway?this.peopleAway(u,CinderDMath.cos(a),CinderDMath.sin(a),TACTICS.back):{x:u.x+CinderDMath.cos(a)*TACTICS.back,y:u.y+CinderDMath.sin(a)*TACTICS.back};
    this.policeErrand(u,to,'Giving himself room to shoot',{pace:'run',for:1.2});
   }else this.policeErrand(u,null,'Engaging: '+L.why,{for:1});
   return;
  }
  if(L.did!=='watch'){this.policeErrand(u,null,u.intent,{for:1.2});return;}
 }
 /* One of them in sight and coming to nothing yet: the contact officer goes to talk to it (to command range), the
    cover officer with him; nobody walks up to one he has already read as something else. */
 if(T.kind!=='STAGE'&&T.kind!=='CONTAIN'&&T.kind!=='COVER'){
  let fig=null,fd=TACTICS.approach.far;
  for(const id of u.seen||[]){const f=this.entity(id);if(!f||!f.zombie||!f.alive)continue;const d=dist(u,f);if(d<fd){fd=d;fig=f;}}
  if(fig&&fd>TACTICS.approach.near){
   const k=(fd-TACTICS.approach.near)/fd;
   this.policeErrand(u,{x:u.x+(fig.x-u.x)*k,y:u.y+(fig.y-u.y)*k},'Approaching the subject',{pace:'walk',for:2});
   return;
  }
 }
 /* People being attacked near him: stop the killing. */
 const atk=this.policeAttackNear(u,TACTICS.attackR);
 /* (Stage 2, S.policeGroupModel) One of his own calling for help: he weighs it against what is in front of him. */
 if(S.policeGroupModel&&S.policeGroupModel.on===true&&this.policeConverge(u,T,atk))return;
 if(atk){
  if(T.kind!=='FORM'&&this.indoors&&this.indoors(atk.fig)){TACTICS.stats.formed++;T.form=true;}
  this.policeErrand(u,{x:atk.fig.x,y:atk.fig.y},'Going to the people being attacked',{pace:'run',for:2});
  return;
 }
 /* The long gun. */
 if(this.policeShouldFetch(u)){
  const car=this.carOf(u),tp=this.trunkPoint(car);
  if(dist(u,tp)>2){this.policeErrand(u,tp,'To the car for the '+(car.police.trunk.gun==='r870'?'shotgun':'rifle'),{pace:'run',for:4});return;}
  if(u.police.trunkUntil==null){
   const k=TACTICS.fetch.trunk;u.police.trunkUntil=now+k[0]+(k[1]-k[0])*this.random();
  }
  if(now>=u.police.trunkUntil){u.police.trunkUntil=null;if(this.takeLongGun(u,car))TACTICS.stats.fetched++;}
  else{this.policeErrand(u,tp,'At the trunk: unlocking the rack, loading',{for:1.5});return;}
 }else u.police.trunkUntil=null;
 /* People found are taken out to staging when there is one; until there is, to his car, where they wait in its lee
    (and the cage holds three). They are saved when they are at staging (precinct.md §3.6). */
 const following=this.policeFollowers(u);
 if(following.length){
  const car=this.carOf(u),to=D&&D.staging||(car?this.carCoverPoint(car,sc?sc.place:null):null);
  /* With none of them in sight and a staging area to go to, he tells them where it is and they go themselves. */
  const quiet=!(u.seen||[]).some((id     )=>{const f=this.entity(id);return f&&f.zombie&&f.alive;});
  if(D&&D.staging&&quiet){
   /* They go themselves, and are saved when they are there (the waiting, police-ai's thinkCivilian, counts it). */
   for(const c of following){c.civ.leader=null;c.civ.waitAt={x:D.staging.x,y:D.staging.y,staging:true};c.civ.sentBy=u.id;}
   this.policeLog('SEND',u,'"Go to the end of the street, to the police cars. Go now."',15);
  }else if(to&&dist(u,to)>TACTICS.rescue.arrive){this.policeErrand(u,to,'Taking '+following.length+' '+(following.length===1?'person':'people')+(D&&D.staging?' out to staging':' to the car'),{pace:'walk',for:3});return;}
  else{
   /* There with them: left at staging (saved when they are in it) or by the car; he is free to go back to the job. */
   const atStaging=!!(D&&D.staging&&to===D.staging);
   for(const c of following){c.civ.leader=null;c.civ.waitAt={x:to?to.x:u.x,y:to?to.y:u.y,staging:atStaging};}
  }
 }
 /* (6.3.1) A job a long way off is driven to. */
 if(CARFIX.on===true&&this.policeDriveTo(u,T,sc))return;
 switch(T.kind){
  case'STAGE':return this.policeStage(u);
  case'CONTAIN':return this.policeContain(u,T);
  case'COVER':case'CONTACT':case'RESPOND':default:if(T.kind==='COVER'){
   const c=sc&&this.unitById(sc.contact);
   if(live(c)&&c!==u&&!c.incapacitated){
    const tgt=this.policePoint(c,sc),a=CinderDMath.atan2(tgt.y-c.y,tgt.x-c.x)+Math.PI-TACTICS.cover.angle*(u.id%2?1:-1);
    const p={x:c.x+CinderDMath.cos(a)*TACTICS.cover.dist,y:c.y+CinderDMath.sin(a)*TACTICS.cover.dist};
    this.policeErrand(u,p,'Cover: watching '+((this.ensurePerson?.(c)||{}).name||'his partner')+'\'s back',{for:2});
    u.angle=CinderDMath.atan2(tgt.y-u.y,tgt.x-u.x);
    return;
   }
   /* No contact officer left: he is it. */
   if(sc){sc.contact=u.id;sc.cover=null;}T.kind='CONTACT';
  }
  // fall through
  {
   if(!sc){const L=this.policeLead(u);if(L){this.policeErrand(u,L,'Looking for it: '+L.why,{pace:'walk',for:3});return;}
    this.policeErrand(u,null,'Holding: no call',{for:2});return;}
   if(sc.state!=='SEARCHED'){
    const p=this.policePoint(u,sc);
    if(sc.state!=='SEARCHED'){this.policeErrand(u,p,T.kind==='CONTACT'?'Contact: '+(sc.words?'"'+sc.words+'"':'the call'):'Responding to the scene',{pace:'walk',for:3});return;}
   }
   /* Nobody at the address: what the neighbours say, what the others have seen, and the block round it. */
   const L=this.policeLead(u,sc);
   this.policeErrand(u,L,'Looking for it: '+L.why,{pace:'walk',for:3});
  }
 }
};
/* (Stage 2, O3) "Officer needs assistance", heard on the map: help (his tie to the one calling, the danger) against his
   duty (what he is on: people being attacked in front of him, his scene, staging) and the distance (dispatch.js's
   S.policeGroupModel, which says why). Goes at a run while it is fresh and the one calling is still on his feet or down
   where he was; true when he is going. */
P.policeConverge=function(u     ,T     ,atk     ){
 const D=this.dispatch,PG=S.policeGroupModel,N=D&&D.needs;
 if(!N||N.id===u.id||this.time-N.t>PG.fresh||D.withdraw)return false;
 const v=this.unitById(N.id);if(!v||!v.police||v.risen||v.zombie)return false;
 if(dist(v,u)<4){u.police.converging=null;return false;}
 const me=u.police.converging;
 if(!me||me.t!==N.t){
  const help=(v.police.agency===u.police.agency?PG.help.town:PG.help.county)*(N.down||v.incapacitated?PG.help.down:PG.help.attacked);
  const duty=atk?PG.onMap.people:(PG.onMap[T.kind]??PG.onMap.nothing);
  const own=(S.livingDice(this.town?this.town.seed:1,9500+u.id,Math.round(N.t))-.5)*2*PG.noise;
  const go=help-duty-PG.onMap.far*dist(u,v)+own>0;
  u.police.converging={t:N.t,go};
  if(go)PG.stats.onMapWent++;else PG.stats.onMapStayed++;
 }
 if(!u.police.converging.go)return false;
 this.policeErrand(u,{x:v.x,y:v.y},'Going to help: officer needs assistance',{pace:'run',for:2});
 return true;
};
/* (6.3.1, S.carFixModel; police-cars.js says why) Where his job is, if it is a place to go to: his scene while it is
   not yet searched, his perimeter point. Null for the sergeant at staging, a withdrawal, or looking round. */
P.policeJobPlace=function(u     ,T     ,sc     ){
 if(T.kind==='CONTAIN')return T.at||null;
 if(T.kind==='STAGE'||T.kind==='WITHDRAW')return null;
 return sc&&sc.state!=='SEARCHED'?sc.place:null;
};
/* A job further off than a walk: back to his car and drive (police-cars.js: it goes by the roads, parks short and they
   get out). Not when the car cannot go (gone, burning, stopped short on its last drive a minute ago, already away, full)
   or is further from him than the job is worth going back for, or there is no way by road: then he walks, and if it is
   far he says so and asks for another unit. True while he is on his way to the car. */
P.policeDriveTo=function(u     ,T     ,sc     ){
 const to=this.policeJobPlace(u,T,sc);
 if(!to||dist(u,to)<=CARFIX.rideFar){u.police.drive=null;return false;}
 const was=u.police.drive;
 if(was&&Math.hypot(was.to.x-to.x,was.to.y-to.y)<8&&this.time<was.until&&!was.go)return false;
 const car=this.carOf(u),C=car&&car.police;
 let why=null;
 if(!car||car.hp<=0||car.editorRemoved||car.knockedOut||car.destroyed||(car.fire&&car.fire.burning))why='no car';
 else if(!C.parked)why='the car is away';
 else if(this.time<(C.noDriveUntil||0))why='the road is blocked';
 else if(dist(u,car)>CARFIX.reach)why='the car is too far back';
 else if(this.freeSeats&&this.freeSeats(car)<=0&&(car.occupants||[]).every((o     )=>o.dismounted||o.unitId!==u.id))why='the car is full';
 else if(!this.patrolCarRoute(car,to))why='no way there by road';
 const d=Math.round(dist(u,to));
 if(why){
  u.police.drive={to:{x:to.x,y:to.y},go:false,until:this.time+CARFIX.retry,why};
  if(d>CARFIX.foot)this.policeAskUnit(u,sc,why);
  else if(!was||was.go||was.why!==why)this.policeLog?.('FOOT',u,'on foot to the job, '+d+' m: '+why,30);
  return false;
 }
 u.police.drive={to:{x:to.x,y:to.y},go:true,until:this.time+CARFIX.retry,car:car.id};
 u.mountTarget=car.id;u.embusUntil=null;u.embarkRouteAt=0;u.embarkBest=null;u.embarkTried=false;u.path=[];u.goal=null;u.errand=null;
 u.intent='Back to the car: the job is '+d+' m off';
 CARFIX.stats.mounts++;
 this.policeLog?.('DRIVE',u,'back to his car to drive to the job, '+d+' m',20);
 return true;
};
/* He cannot drive to a job far off: he says so on the air, comes off it on the board, and the dispatcher sends a free
   unit if there is one (dispatch.js); he goes on foot all the same. Once a job. */
P.policeAskUnit=function(u     ,sc     ,why     ){
 const key=sc?sc.id:'job';if(u.police.askedFor===key)return;
 u.police.askedFor=key;CARFIX.stats.asked++;
 const D=this.dispatch,b=D&&sc?D.board.find((x     )=>x.id===sc.call):null;
 this.policeRadio?.(u,{type:'TRAFFIC',priority:'priority',text:u.police.callsign+', '+why+'. On foot to '+(sc&&sc.words?'"'+sc.words+'"':'the job')+'; send another unit.'});
 if(b&&b.state!=='CLEARED'){b.units=b.units.filter((id     )=>id!==u.police.unit);this.dispatchAssign?.(b.id);}
};
/* Officers in a car (embark.js's seats): on the net, and standing, while they ride. */
P.policeAboard=function(){return this.units.filter((u     )=>u.police&&!u.zombie&&this.embarked&&this.embarked(u));};
/* Where the job is for him now: the room or the place he has not looked at yet, short of the place itself. */
P.policePoint=function(u     ,sc     ){
 const b=sc.building!=null?this.buildings.find((x     )=>x.id===sc.building):null;
 const done=sc.searched||(sc.searched=[]);
 if(b&&b.rooms&&b.rooms.length){
  /* The rooms in order of nearness to him; one he has stood in is done. */
  for(const r of b.rooms)if(!done.includes(r.id)&&Math.hypot(r.cx-u.x,r.cy-u.y)<2.2)done.push(r.id);
  const left=b.rooms.filter((r     )=>!done.includes(r.id)&&r.kind!=='corridor').sort((a     ,c     )=>Math.hypot(a.cx-u.x,a.cy-u.y)-Math.hypot(c.cx-u.x,c.cy-u.y));
  if(left.length)return{x:left[0].cx,y:left[0].cy};
  sc.state='SEARCHED';
 }
 const pl=sc.place,d=dist(u,pl);
 if(d>TACTICS.short){const k=(d-TACTICS.short)/d;return{x:u.x+(pl.x-u.x)*k,y:u.y+(pl.y-u.y)*k};}
 return pl;
};
/* Where to look when the address is empty: the freshest lead near him (a call's place, a sighting by an officer on the
   air, what somebody he met told him); otherwise round the block, a little further each time. */
P.policeLead=function(u     ,sc     ){
 const D=this.dispatchState(),now=this.time,L=D.leads||(D.leads=[]);
 let best=null,bs=Infinity;
 for(const l of L){
  if(now-l.t>TACTICS.lead.fresh||l.done&&l.done[u.id])continue;
  const d=dist(u,l);if(d>TACTICS.lead.far)continue;
  if(d<TACTICS.lead.reached){(l.done||(l.done={}))[u.id]=true;continue;}
  const s=d+(now-l.t)*.4;if(s<bs){bs=s;best=l;}
 }
 if(best)return{x:best.x,y:best.y,why:best.why||'a lead'};
 const c=sc?sc.place:{x:u.x,y:u.y},k=u.police.loop=(u.police.loop||0);
 const ring=TACTICS.lead.ring*(1+Math.floor(k/TACTICS.lead.grow)),a=(k%8)/8*Math.PI*2+(u.id%2?Math.PI/8:0);
 const p={x:clamp(c.x+CinderDMath.cos(a)*ring,4,this.map.w-4),y:clamp(c.y+CinderDMath.sin(a)*ring,4,this.map.h-4)};
 if(dist(u,p)<4)u.police.loop=k+1;
 return{x:p.x,y:p.y,why:'round the block'};
};
/* A lead: something seen or said about where one of them is. */
P.policeAddLead=function(p     ,why     ,src     ){
 const D=this.dispatchState(),L=D.leads||(D.leads=[]);
 for(const l of L)if(Math.abs(l.x-p.x)<6&&Math.abs(l.y-p.y)<6){l.t=this.time;l.why=why;l.done=null;return l;}
 const l={x:p.x,y:p.y,t:this.time,why,src:src??null,done:null};L.push(l);if(L.length>60)L.shift();return l;
};
/* The people of the town who have taken him for their lead (People 5.5: met, and following). */
P.policeFollowers=function(u     ){
 const O=this.outbreak;if(!O||!O.civilians)return[];
 const out=[];
 for(const id of O.civilians){const c=this.unitById(id);if(live(c)&&c.civ&&c.civ.met&&c.civ.leader===u.id&&!c.incapacitated&&dist(c,u)<TACTICS.rescue.lead)out.push(c);}
 return out;
};
P.policeShouldFetch=function(u     ){
 if(u.police.longGun)return false;
 const car=this.carOf(u);if(!car||!car.police||!car.police.trunk.gun||car.hp<=0)return false;
 const F=TACTICS.fetch;
 /* Not with one of them close. */
 for(const id of u.seen||[]){const f=this.entity(id);if(f&&f.zombie&&f.alive&&dist(u,f)<F.clear)return false;}
 const seen=(u.seen||[]).filter((id     )=>{const f=this.entity(id);return f&&f.zombie&&f.alive;}).length+(this.crowdRestOf?this.crowdRestOf([u]):0);
 const low=(u.rounds+(u.reserveRounds||0))<(S.weaponProfiles[this.policeDutyPistol?this.policeDutyPistol():'glock17'].magazine*3+1)*F.low;
 const why=this.lesson(u,'head')>=F.head||seen>=F.seen||low;
 if(why&&!u.police.fetchSaid){u.police.fetchSaid=true;this.policeLog('FETCH',u,'going back to the car for the long gun',20);}
 return why&&dist(u,car)<160;
};

/* ---- the sergeant ------------------------------------------------------------------------------------------------------ */
P.policeStage=function(u     ){
 const D=this.dispatchState(),O=this.outbreak;
 if(!D.staging){
  /* Near the edge his car came in by, on open ground, out of the hot zone and, if it can be, out of its sight. */
  const car=this.carOf(u),sc=D.scenes[0],hot=sc?sc.place:{x:this.map.w/2,y:this.map.h/2};
  const from=car?{x:car.x,y:car.y}:{x:u.x,y:u.y};
  const ax=from.x-hot.x,ay=from.y-hot.y,l=Math.hypot(ax,ay)||1;
  const want={x:clamp(hot.x+ax/l*Math.max(TACTICS.staging.fromScene,l),TACTICS.staging.edge,this.map.w-TACTICS.staging.edge),
   y:clamp(hot.y+ay/l*Math.max(TACTICS.staging.fromScene,l),TACTICS.staging.edge,this.map.h-TACTICS.staging.edge)};
  const p=this.openGround?this.openGround(want,6)||want:want;
  D.staging={x:p.x,y:p.y,r:TACTICS.staging.r,name:'STAGING'};
  if(O)O.square={x:p.x,y:p.y,r:TACTICS.staging.r,name:'STAGING'};
  /* Perimeter points round the scene, facing in. */
  D.perimeter=[];
  for(let i=0;i<TACTICS.perimeter.n;i++){
   const a=i/TACTICS.perimeter.n*Math.PI*2+CinderDMath.atan2(ay,ax)+Math.PI/TACTICS.perimeter.n;
   const q={x:clamp(hot.x+CinderDMath.cos(a)*TACTICS.perimeter.r,6,this.map.w-6),y:clamp(hot.y+CinderDMath.sin(a)*TACTICS.perimeter.r,6,this.map.h-6)};
   const g=this.openGround?this.openGround(q,3)||q:q;
   D.perimeter.push({x:g.x,y:g.y,face:hot,held:null});
  }
  TACTICS.stats.staged++;
  this.policeRadio(u,{type:'STAGE',priority:'priority',text:'Staging at the '+(p.y<this.map.h/2?'north':'south')+' end. Perimeter units to the corners.'});
 }
 this.policeErrand(u,D.staging,'Command post at staging',{for:3});
 /* Mutual aid when the count calls for it; the withdrawal when officers are going down faster than they stand. */
 const offs=this.officers(),down=this.units.filter((v     )=>v.police&&!v.zombie&&(v.dead||v.incapacitated||v.risen||v.bittenAt!=null&&!v.dead)).length;
 const seen=new Set();for(const o of offs)for(const id of o.seen||[]){const f=this.entity(id);if(f&&f.zombie&&f.alive)seen.add(id);}
 /* Stage 2 (z-percept.js): and the crowds they see, behind the figures, each once at the largest count. */
 const inCrowds=this.crowdRestOf?this.crowdRestOf(offs):0;
 const M=S.dispatchModel.mutual.trigger;
 /* The rest of the shift, when it is more than a call: two or more of them in sight, or shots fired. */
 if(!D.allUnits&&(seen.size+inCrowds>=2||offs.some((o     )=>o.police.firstShotAt!=null))){
  D.allUnits=this.time;
  const T=this.town.police,sc=D.scenes[0],b=sc?D.board.find((x     )=>x.id===sc.call):null;
  const free=T.units.filter((r     )=>!r.onMap&&!r.out&&r.agency==='town'&&(r.state==='PATROL'||r.state==='BUSY'&&r.callPriority!=null&&r.callPriority>=3)).map((r     )=>r.id);
  /* Quiet, if he believes the noise brings them: an order the cars coming in obey. */
  const quiet=this.lesson(u,'noise')>=.6;if(quiet)D.quiet=this.time;
  if(b&&free.length){this.dispatchAssign(b.id,free);this.policeRadio(u,{type:'ALLUNITS',priority:'priority',text:'All available units to the scene.'+(quiet?' Come in quiet, no sirens.':'')});}
 }
 if(!this.town.police.mutual&&(seen.size+inCrowds>=M.infected||down>=M.down))this.requestMutualAid(u,down?'an officer down':(seen.size+inCrowds)+' of them in sight');
 /* (Living 1b: those he has called in and is waiting for stand with him, mission-firstnight.js S.backupInboundModel.) */
 const inbound=S.backupInboundModel&&S.backupInboundModel.on===true&&this.policeInbound?this.policeInbound():0;
 /* (6.3.1) and those riding in a car to a job. */
 const riding=CARFIX.on===true?this.policeAboard().length:0;
 if(!D.withdraw&&offs.length&&down>=(offs.filter((v     )=>!v.incapacitated).length+inbound+riding)*TACTICS.withdraw.ratio&&down>=2){
  D.withdraw=this.time;TACTICS.stats.withdrawals++;
  this.policeRadio(u,{type:'WITHDRAW',priority:'flash',text:'All units, pull back to staging. Pull back now.'});
 }
};
P.policeContain=function(u     ,T     ){
 const D=this.dispatchState();
 if(!T.at){
  const free=(D.perimeter||[]).find((p     )=>p.held==null||!live(this.unitById(p.held)));
  if(free){free.held=u.id;T.at={x:free.x,y:free.y};T.face=free.face;}
  else if(D.staging)T.at={x:D.staging.x,y:D.staging.y};
 }
 if(!T.at){this.policeErrand(u,null,'Holding',{for:2});return;}
 this.policeErrand(u,T.at,'Perimeter: holding the corner',{for:3});
 if(T.face&&dist(u,T.at)<2)u.angle=CinderDMath.atan2(T.face.y-u.y,T.face.x-u.x);
};

/* People an officer has left at his car or at staging wait there, as they were told, until one of them is close; and
   once there is a staging area, people told to wait at a car walk to it (the officer said where it was). They are
   saved when they are there. (People 5.5's own mind otherwise: outbreak.js; area D's civilianPlan replaces both.) */
const baseCiv=P.thinkCivilian;
if(baseCiv)P.thinkCivilian=function(u     ){
 const c=u&&u.civ;
 if(!on()||!c||!c.waitAt||!live(u)||u.incapacitated)return baseCiv.call(this,u);
 const D=this.dispatch;
 /* Once there is a staging area, everybody told to wait goes to a place of his own in it. */
 if(D&&D.staging&&!c.waitAt.spot){
  const r=D.staging.r*.75*Math.sqrt(S.livingDice(this.town?this.town.seed:1,u.id,6)),a=S.livingDice(this.town?this.town.seed:1,u.id,5)*Math.PI*2;
  const p={x:D.staging.x+CinderDMath.cos(a)*r,y:D.staging.y+CinderDMath.sin(a)*r};
  c.waitAt={...(this.standable?this.standable(p,.3):p),staging:true,spot:true};
 }
 let near=false;const nz=(z     )=>{if(!near&&z.zombie&&z.alive&&Math.abs(z.x-u.x)<10&&Math.abs(z.y-u.y)<10&&dist(z,u)<10)near=true;};
 /* Stage 2 (request o-z1): with the store the squares near him answer; without it the old loop. */
 if(this.Z)this.forInfectedNear(u.x,u.y,10,nz);else for(const z of this.infectedAll()){nz(z);if(near)break;}
 if(near){c.waitAt=null;return baseCiv.call(this,u);}
 if(c.waitAt.staging&&D&&D.staging&&dist(u,D.staging)<D.staging.r+2&&!c.saved){c.saved=this.time;c.savedBy='police';TACTICS.stats.rescued++;}
 const d=dist(u,c.waitAt);
 c.speed=S.peopleSpeed?S.peopleSpeed(c,d>3?'hurry':'stand'):1.2;c.pace='walk';u.pace='walk';
 if(d>1.5){if(!u.path||!u.path.length||now0(this,u))u.path=this.pathTo(u,c.waitAt);}else u.path=[];
 u.posture=d>1.5?'stand':'crouch';
 u.intent=c.waitAt.staging?'Going to the staging area, as the police said':'Waiting by the police car';
};
const now0=(sim     ,u     )=>{const c=u.civ;if(sim.time<(c.waitRouteAt||0))return false;c.waitRouteAt=sim.time+2;return true;};

/* Every think of an officer: his job first, then the man's own mind (which reads the errand). */
const baseThink=P.thinkUnit;
P.thinkUnit=function(u     ){
 if(on()&&u&&u.police&&live(u)&&!u.zombie&&!u.manual&&!u.possessed&&this.time>=(u.manualUntil||0))this.policeThink(u);
 return baseThink.call(this,u);
};

/* A police section is not put into a strongpoint by its drill (strongpoints.js): its officers' places are their jobs. */
const baseLine=P.lineSlots;
if(baseLine)P.lineSlots=function(sec     ,men     ,at     ,target     ,opts     ){
 if(on()&&sec&&this._policeBattle&&men&&men.length&&men[0].police)return baseLine.call(this,sec,men,at,target,{...(opts||{}),noBuildings:true});
 return baseLine.call(this,sec,men,at,target,opts);
};

/* The police side's commander, as a mission: nothing for the sections to be marched about by; each officer's job is
   his own (above). */
(S.missionHooks??=[]).push(function(           team     ){
 /* (Z audit, request Z->O 1: officers are men, never rows of the infected: this.units holds every one of them.) */
 if(!on()||team!==0||!this.dispatch||!this.units.some((u     )=>u.police&&u.alive))return null;
 return{type:'CUSTOM',plan(t     ,free     ,picture     ,tasks     ,why     ){
  for(const q of free){const at=q.at;tasks[q.key]=S._newTask('RESERVE',at,{reason:'On the job'});}
  why.push('Police: each officer on his own job');
 }};
});
})();
