/* GENERATED from src/mode-uplink.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Uplink: put something up in the middle, and then keep it up.

   Every other mode in this game is about standing somewhere. This one is about building
   something and then paying for it, which produces a different battle: both sides want the
   same forty square metres, neither can win by staying out of it, and the side that is ahead
   has to defend a fixed point it cannot move.

   The shape of it:

   - The mast does not exist at the start. Somebody has to stand at the site and work, and
     while an enemy is also standing there nobody works. An engineer does it twice as fast,
     which is the first reason to keep your engineer alive.
   - Once it is up it belongs to whoever raised it, and it earns while it is held. It earns
     faster when nobody hostile is close, so contesting the site is worth doing even when you
     cannot take it.
   - It can be taken without being destroyed. Clear the site, stand on it, and it is yours in
     about fifteen seconds — the mast does not care who wired it.
   - It can be destroyed instead. It is a steel mast with three hundred and fifty points of
     structure, and bringing it down costs the holder everything he has not already banked and
     puts the site back to half-built.
   - At three fifths of the target the leader gets a real advantage rather than a number: an
     ammunition drop at his own line, a fresh section, and — if the operation has supporting
     fire — another mission's worth of it. That is the "significant advantage": it is
     material, it arrives on the map, and it can be shot at.

   Victory is the target score, or the higher score when the operation clock runs out. */
(function(root){
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const setup=P.setup,resolve=P.resolveObjectives,step=P.step,plan=P.planSquads;

const RULES={
 target:500,          // points to win
 advantage:.6,        // fraction of the target that triggers the reinforcement
 buildRate:.055,      // per man per second
 engineerRate:.13,
 radius:4,            // how close a man must be to work on it
 holdRadius:22,       // how close a friendly must be for it to earn
 contestRadius:14,    // how close an enemy must be to halve the rate
 captureSeconds:15,
 mastHp:350,
 earn:1.6
};
S.uplinkRules=RULES;

P.setup=function(){
 setup.call(this);
 if((S.settings&&S.settings.scenario)!=='uplink'||this.mode!=='skirmish')return;
 this.scenario='uplink';
 const x=this.map.w/2,y=this.map.h/2;
 this.uplink={x,y,work:0,owner:-1,built:false,mastId:null,capture:0,capturing:-1,
  score:[0,0],target:RULES.target,advantage:[false,false],lastOwner:-1};
 /* The site has to be standable-on. If the generator put a wall through the middle of the
    map, the site moves to the nearest clear ground rather than being unreachable. */
 if(this.blocked(x,y,1.2)){
  for(let r=2;r<this.map.w/2&&this.blocked(this.uplink.x,this.uplink.y,1.2);r+=2)
   for(let a=0;a<6;a++){
    const p={x:clamp(x+CinderDMath.cos(a)*r,4,this.map.w-4),y:clamp(y+CinderDMath.sin(a)*r,4,this.map.h-4)};
    if(!this.blocked(p.x,p.y,1.2)){this.uplink.x=p.x;this.uplink.y=p.y;break;}
   }
 }
 /* The sectors become the site and its two approaches, so the existing planner sends
    everybody to the middle instead of to three unrelated corners. */
 this.sectors=[
  {name:'UPLINK',x:this.uplink.x,y:this.uplink.y,weight:2},
  {name:'NORTH APPROACH',x:this.uplink.x,y:clamp(this.uplink.y-this.map.h*.22,6,this.map.h-6),weight:1},
  {name:'SOUTH APPROACH',x:this.uplink.x,y:clamp(this.uplink.y+this.map.h*.22,6,this.map.h-6),weight:1}
 ].map((p,i)=>({...p,id:i,control:0,owner:-1,contested:false}));
 this.sectorScore=[0,0];
 this.operationLimit=600;
 this.log('UPLINK','Erect and hold the relay mast at the centre. '+RULES.target+' points to win.');
};

P.uplinkWorkers=function(){
 const u=this.uplink,counts     =[[],[]];
 for(const unit of this.units){
  if(!unit.alive||unit.zombie||unit.editorRemoved)continue;
  if(dist(unit,u)<=RULES.radius)counts[unit.team].push(unit);
 }
 return counts;
};

P.raiseMast=function(team     ){
 const u=this.uplink;
 const mast=this.object(u.x,u.y,.9,.9,5.4,'steel',RULES.mastHp);
 mast.fixture='uplink';mast.team=team;
 u.mastId=mast.id;u.built=true;u.owner=team;u.lastOwner=team;u.work=1;
 this.rebuildSpatial();
 this.log('UPLINK',(this.sideName?this.sideName(team):(team?'RED':'BLUE'))+' has the mast up. It earns while they hold it.');
 this.uplinkSignal(team,'RELAY IS UP. HOLD THE SITE.');
};

P.uplinkMast=function(){
 const u=this.uplink;
 return u.mastId==null?null:this.objects.find((o     )=>o.id===u.mastId&&o.fixture==='uplink');
};

/* A line on the net, from whoever is nearest the site who can transmit. */
P.uplinkSignal=function(team     ,text     ){
 if(!this.transmit)return;
 const u=this.uplink;
 const from=this.units.filter((v     )=>v.alive&&v.team===team&&v.radio).sort((a     ,b     )=>dist(a,u)-dist(b,u))[0];
 if(!from)return;
 const to=this.units.find((v     )=>v.alive&&v.team===team&&v!==from);
 if(!to)return;
 this.transmit({from,to,type:'UPLINK',priority:'priority',
  text:`ALL STATIONS ${this.callsign(from)}, ${text} OUT.`});
};

/* The advantage. Not a multiplier: ammunition on the ground, a section off a truck, and
   another fire mission if the operation has any. */
P.uplinkAdvantage=function(team     ){
 const u=this.uplink;
 if(u.advantage[team])return;
 u.advantage[team]=true;
 const base={x:clamp(this.bases[team],4,this.map.w-4),y:this.map.h*.5};
 if(this.dropCache)this.dropCache(team,base,1200);
 if(this.deliver)this.deliver(team,'rifles');
 if(this.support&&this.support[team]){
  for(const kind in this.support[team].available)this.support[team].available[kind]++;
 }
 this.log('UPLINK ADVANTAGE',(this.sideName?this.sideName(team):(team?'RED':'BLUE'))+
  ' holds the relay: ammunition, a fresh section and another fire mission are released.');
 this.uplinkSignal(team,'RELAY THRESHOLD REACHED. RESUPPLY AND REINFORCEMENT INBOUND.');
};

/* Somebody has to be told to go and stand on it. The tactical planner bounds toward a goal
   and takes cover near it, which is correct for fighting and useless for building: a section
   ordered to the site ends up in a ditch nine metres short of it. So the site details its own
   working party, the same way a facility project details an engineer, and those men are given
   the exact point rather than a covered position near it. */
P.uplinkCrew=function(){
 const u=this.uplink;
 if(this.time<(u.crewAt||0))return;
 u.crewAt=this.time+4;
 for(const team of [0,1]){
  if(u.built&&u.owner===team)continue;                 // already theirs; no work to do
  if(team===0&&!this.autoplay)continue;                 // the player details his own men
  const near=this.units.filter((v     )=>v.alive&&!v.zombie&&v.team===team&&!v.manual&&
   !v.buildSite&&!v.facilityWork&&v.treating==null&&v.dragging==null&&
   v.suppression<.6&&dist(v,u)<45)
   .sort((a     ,b     )=>((b.weapon==='ENGINEER')       )-((a.weapon==='ENGINEER')       )||dist(a,u)-dist(b,u));
  const wanted=near.slice(0,2);
  for(const worker of wanted){
   if(dist(worker,u)<=RULES.radius){worker.path=[];worker.commitUntil=this.time+3;continue;}
   worker.commitUntil=0;
   this.assignTactical(worker,{x:u.x,y:u.y},u.built?'Moving onto the relay to rewire it':'Moving onto the relay site to build');
   worker.uplinkWorker=this.time+12;
  }
 }
};

P.updateUplink=function(dt     ){
 const u=this.uplink;
 if(!u)return;
 this.uplinkCrew();
 const [blue,red]=this.uplinkWorkers();
 const present=[blue,red];
 const mast=this.uplinkMast();

 // The mast can be brought down; everything already banked stays banked.
 if(u.built&&(!mast||mast.hp<=0)){
  const was=u.owner;
  u.built=false;u.owner=-1;u.mastId=null;u.work=.45;u.capture=0;u.capturing=-1;
  this.log('UPLINK','The mast is down. The site is back to half-built.');
  this.uplinkSignal(was===0?1:0,'RELAY IS DOWN. GET PEOPLE ONTO THE SITE.');
  this.rebuildSpatial();
 }

 if(!u.built){
  /* Work. Contested means nobody works: two sections shooting at each other across a
     foundation are not erecting anything. */
  const contested=blue.length&&red.length;
  if(!contested){
   const crew=blue.length?blue:red;
   if(crew.length){
    const team=crew[0].team;
    let rate=0;
    for(const worker of crew){
     if(worker.suppression>.55||worker.incapacitated)continue;
     rate+=(worker.weapon==='ENGINEER'?RULES.engineerRate:RULES.buildRate);
     worker.intent='Erecting the relay mast';
    }
    u.work=clamp(u.work+rate*dt,0,1);
    if(u.work>=1)this.raiseMast(team);
   }
  }else for(const worker of blue.concat(red))worker.intent='Contesting the relay site';
 }else{
  // Holding, earning, and being taken.
  const owner=u.owner,enemy=1-owner;
  const friendlyNear=this.units.some((v     )=>v.alive&&v.team===owner&&dist(v,u)<RULES.holdRadius);
  const enemyClose=this.units.some((v     )=>v.alive&&v.team===enemy&&dist(v,u)<RULES.contestRadius);
  if(friendlyNear){
   u.score[owner]+=dt*RULES.earn*(enemyClose?.45:1);
   this.sectorScore[owner]=u.score[owner];
  }
  // Rewiring: enemy alone on the site for long enough takes it intact.
  if(present[enemy].length&&!present[owner].length){
   if(u.capturing!==enemy){u.capturing=enemy;u.capture=0;}
   u.capture+=dt;
   for(const v of present[enemy])v.intent='Rewiring the relay';
   if(u.capture>=RULES.captureSeconds){
    u.owner=enemy;u.lastOwner=enemy;u.capture=0;u.capturing=-1;
    if(mast)mast.team=enemy;
    this.log('UPLINK','The relay has changed hands.');
    this.uplinkSignal(enemy,'RELAY IS OURS. DIG IN AROUND IT.');
   }
  }else if(u.capture>0){u.capture=Math.max(0,u.capture-dt*1.5);}
 }

 for(const team of [0,1])if(u.score[team]>=u.target*RULES.advantage)this.uplinkAdvantage(team);
 // The progress readout: build progress before it is up, score share afterwards.
 this.capture=u.built?clamp(u.score[Math.max(0,u.owner)]/u.target,0,1):u.work;
};

/* The site is the only thing worth defending, so the planner is pointed at it directly. */
(S.missionHooks??=[]).push(function(           team     ){
 if(this.scenario!=='uplink'||!this.uplink)return null;
 const u=this.uplink;
 return{type:'SEIZE',objectives:[{id:'uplink',x:u.x,y:u.y,r:10,weight:2,owner:u.built?u.owner:-1,name:'the relay site'}]};
});
P.planSquads=function(forced     ){
 plan.call(this,forced);
 if(this.stepCompany)return;
 if(this.scenario!=='uplink'||!this.uplink)return;
 const u=this.uplink;
 for(const key in this.plans){
  const p=this.plans[key];
  if(p.state==='WITHDRAW')continue;
  // Everybody orients on the mast; the ones already there hold, the rest come to it.
  const centre=p.center||{x:u.x,y:u.y};
  if(dist(centre,u)>RULES.holdRadius){p.goal={x:u.x,y:u.y};p.reason='Close on the relay site';}
  else if(u.built&&u.owner===p.team){p.state=p.state==='SUPPRESS'?'SUPPRESS':'DEFEND';
   p.reason='Hold the ground around a relay we own';}
 }
};

P.resolveObjectives=function(dt     ){
 if(this.scenario!=='uplink')return resolve.call(this,dt);
 this.updateUplink(dt);
 const u=this.uplink;
 const alive=[0,1].map(t=>this.units.some((v     )=>v.alive&&v.team===t&&!v.zombie));
 if(u.score[0]>=u.target||u.score[1]>=u.target){
  this.result=u.score[0]>=u.target?'VICTORY':'DEFEAT';
  this.endReason='Relay held to '+Math.round(u.target)+' points';
 }else if(!alive[0]||!alive[1]){
  this.result=alive[0]?'VICTORY':'DEFEAT';
  this.endReason='Force eliminated';
 }else if(this.time>=this.operationLimit){
  this.result=u.score[0]===u.score[1]?'DRAW':u.score[0]>u.score[1]?'VICTORY':'DEFEAT';
  this.endReason='Operation clock expired: '+Math.floor(u.score[0])+'–'+Math.floor(u.score[1]);
 }
};

P.step=function(dt     ){if(this.result)return;step.call(this,dt);};
})(typeof globalThis!=='undefined'?globalThis:this);
