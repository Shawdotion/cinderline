/* GENERATED from src/minds.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Minds 5.2 — thinking at two speeds.

   A man does two kinds of thinking. One is the reflex: get down, return fire, turn to the crack, crawl to the bank —
   decided in a fraction of a second, every half-second, and the battle already does it well. The other is working
   something out: which way to take the section across ground the enemy may be watching, where to put the base of
   fire and which flank to go round. That takes time, it takes longer for a man who is frightened, tired or being
   shot at, and how long and how well it is done is a skill. Until this file the second kind was the first kind:
   every plan in the battle was made, in full, in the instant it was wanted, by whoever happened to hold the
   appointment.

   Now a plan is a DELIBERATION. It is started when the problem arises, it takes the thinking time the problem and
   the man give it, and its answer arrives at the end of that time — while the man and his section go on with the
   reflexes and with their last plan meanwhile. Two plans in this edition:

     THE ROUTE. A section leader taking his section across ground the enemy is known to watch reads the ground
     first: a second or two for a short move, more for a long one. If his last route still goes the same way the
     section carries on along it while he does; if it does not, the section goes firm where it is until he has it.
     How he weighs the ground is his fieldcraft: a man who reads ground well goes further round to keep out of
     sight, a man who does not takes the line that looks shortest.

     THE COMPANY'S PLAN. A company commander's plan is issued when he has made it, not the moment he started. While
     he is making it he is not making another. How many flanks he weighs for an attack is his fieldcraft too.

   The good section leader is quicker and goes the covered way; the poor one is slower and goes the open way; the
   commander who reads ground well finds the flank the other one does not look at, and has his plan out while the
   other is still making his.

   Deterministic: a deliberation's answer is worked out on the battle's own thread, at the moment it is due, from
   the battle as it is then; nothing about it depends on how fast the machine is. The figures are a plausible band
   for trained men; they are not measurements of anybody. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const baseRoute=P.sectionRoute,baseTravel=P.travelSlots,baseBound=P.boundSlots,
      basePlan=P.companyPlan,baseIssue=P.issueTasks,baseStepCo=P.stepCompany,baseStep=P.step;
if(!baseRoute||!baseTravel||!baseBound||!basePlan||!baseIssue)return;

const MINDS     ={
 /* Seconds, before the man: a base and so much more for the size of the problem. */
 /* A section commander going firm to look at ground before a covered move and give his men the route: a few seconds,
    more for a long move. A company commander's plan: the picture, the ground, a task for each section — ten seconds
    or so for an ordinary man, far quicker than a written estimate, far slower than a glance. */
 route:{base:2.5,per:.015,min:.8,max:15,skill:'fieldcraft'},      // per metre of the move
 plan:{base:2.5,per:1.5,min:1,max:40,skill:'fieldcraft'},         // per section given something new to do
 /* Close Quarters 2: the leader's read of the next door (CQB2.md §5.2) — the door and the stack, how many the room takes,
    the points, what is seen from outside, and the mode — one deliberation, started while the team is still moving, so a
    trained leader's read is hidden in the approach and only an untrained leader's delay makes his team wait. A second
    and so much more for each thing in play (doors, rooms, the ways in) [E]. It is read through the leader's knowledge
    of his force's entry modes (cqb-know.js, the `modes` tenet), not one of the seven skills: `skillOf`. */
 door:{base:1,per:.6,min:.3,max:12,skill:'fieldcraft',skillOf(           u     )     {return u&&this.cqbAvail?this.cqbAvail(u,'modes'):.5;}},
 /* The man. His skill at the thing scales the time from `worst` (skill 0) to `best` (skill 1); at the middle the
    time is about what the base says. */
 skill:{worst:1.7,best:.55},
 stress:.9,                // share more at full stress
 fire:.6,                  // ...under fire (his suppression)
 fatigue:.4,               // ...worn out
 /* How skill shows in the answer as well as the time. Trained men are taught to use dead ground, so the middle of
    the band weighs a watched piece of ground more than the battle did (ground-sense.js charged 1.3 a watcher); a
    man who reads ground well charges it 2.6, one who does not under 0.8. */
 exposure:{worst:.6,best:2},       // how much the leader weighs ground a known enemy can see, as a share of 1.3
 options:{worst:2,best:6},         // form-up points a commander weighs for an attack
 carryOn:12,                        // metres: an old route ending this near the new place is still going that way
 /* Under fire there is no going firm to study the ground: the leader takes the first covered line he sees, now, and
    he sees it worse the more frightened he is — at full stress or full suppression he weighs a watched piece of
    ground half as much as he would calm. Under fire is any man of the section with this much suppression. */
 underFire:.5,panic:.5
};
S.mindsModel=MINDS;

/* How long `u` takes to think through a problem of `kind` and `size`. */
/* (Close Quarters 2) A kind with `skillOf` is read through something other than the seven skills — a tenet of what he
   knows (cqb-know.js) — and that reading already holds his fear, his fire and his fatigue (A = k·(a + (1 − a)·(1 − s))),
   so they are not counted a second time here. The kinds without it are as they were. */
P.thinkingTime=function(u     ,kind     ,size     ){
 const k=MINDS[kind];if(!k)return 0;
 let t=k.base+(k.per||0)*(size||0);
 const s=k.skillOf?k.skillOf.call(this,u):u&&this.skill?this.skill(u,k.skill):.5;
 t*=MINDS.skill.worst+(MINDS.skill.best-MINDS.skill.worst)*clamp(s,0,1);
 if(k.skillOf)return clamp(t,k.min,k.max);
 const p=u&&this.ensurePerson?this.ensurePerson(u):null;
 t*=1+clamp(p&&p.stress||0,0,1)*MINDS.stress+clamp(u&&u.suppression||0,0,1)*MINDS.fire+clamp(u&&u.fatigue||0,0,1)*MINDS.fatigue;
 return clamp(t,k.min,k.max);
};
const lerp=(band     ,s     )=>band.worst+(band.best-band.worst)*clamp(s,0,1);

/* ---- the route --------------------------------------------------------------------------------- */

/* Whether this route is one ground-sense.js would plan through cover: the same tests it makes. */
function wantsReading(sim     ,sec     ,from     ,to     ){
 const G=S.groundModel;
 if(!G||!sim.groundActive)return false;
 if(dist(from,to)<G.minRoute||sec.task&&sec.task.forced)return false;
 return sim.groundActive(sec.team);
}
P.sectionRoute=function(sec     ,from     ,to     ){
 const fresh=sec.route&&sec.routeTo&&dist(sec.routeTo,to)<=4&&this.time-sec.routeAt<=18;
 if(fresh||!wantsReading(this,sec,from,to)){sec.reading=null;return baseRoute.call(this,sec,from,to);}
 const leader=this.sectionLeader?this.sectionLeader(sec.key):null;
 if(!leader){sec.reading=null;return baseRoute.call(this,sec,from,to);}
 if(this.units.some((u     )=>u.alive&&u.squad===sec.key&&(u.suppression||0)>MINDS.underFire)){
  sec.reading=null;
  const p=this.ensurePerson?this.ensurePerson(leader):null,fear=clamp(Math.max(p&&p.stress||0,leader.suppression||0),0,1);
  const was=this._groundWeight;
  this._groundWeight=S.groundModel.weight*lerp(MINDS.exposure,this.skill?this.skill(leader,MINDS.route.skill):.5)*(1-MINDS.panic*fear);
  try{return baseRoute.call(this,sec,from,to);}finally{this._groundWeight=was;}
 }
 /* A new problem — somewhere else to go, or somebody else leading — is thought about from the start. */
 const key=Math.round(to.x/4)+':'+Math.round(to.y/4)+':'+leader.id;
 let r=sec.reading;
 if(!r||r.key!==key){
  const T=this.thinkingTime(leader,'route',dist(from,to));
  r=sec.reading={key,by:leader.id,from:this.time,due:this.time+T,to:{x:to.x,y:to.y},halted:false};
 }
 if(this.time<r.due){
  /* Still reading the ground: along the last route if it is still going the same way, otherwise firm here. */
  if(sec.route&&sec.routeTo&&dist(sec.routeTo,to)<=MINDS.carryOn){r.halted=false;return sec.route;}
  r.halted=true;
  return[{x:Math.round(from.x),y:Math.round(from.y)}];
 }
 /* He has it. How he weighed the ground is his fieldcraft. */
 sec.reading=null;
 const was=this._groundWeight;
 this._groundWeight=S.groundModel.weight*lerp(MINDS.exposure,this.skill?this.skill(leader,MINDS.route.skill):.5);
 try{return baseRoute.call(this,sec,from,to);}finally{this._groundWeight=was;}
};
/* A section waiting on its leader's reading goes firm where it stands, facing the way it is going: men down where
   they are, weapons out, nobody walking about. Asked before the drill runs, so that a bound's teams are not
   counted as having arrived at the place they are standing in. */
function firmFor(sim     ,sec     ,men     ,to     ){
 if(!men.length)return false;
 let x=0,y=0;for(const u of men){x+=u.x;y+=u.y;}
 sim.sectionRoute(sec,{x:x/men.length,y:y/men.length},to);
 const r=sec.reading;
 if(!r||!r.halted)return false;
 for(const u of men){
  if(!u.alive)continue;
  sim.setSlot(u,{x:Math.round(u.x*2)/2,y:Math.round(u.y*2)/2,posture:'fire',pace:'walk',fire:{mode:'free'},
   face:{x:to.x,y:to.y},why:'Halted: the section commander is reading the ground'});
 }
 sec.status='READING THE GROUND';
 return true;
}
P.travelSlots=function(sec     ,men     ,to     ,opts     ){
 if(firmFor(this,sec,men,to))return false;
 return baseTravel.call(this,sec,men,to,opts);
};
P.boundSlots=function(sec     ,teams     ,to     ,threat     ,opts     ){
 if(firmFor(this,sec,[...(teams.A||[]),...(teams.B||[])],to))return false;
 return baseBound.call(this,sec,teams,to,threat,opts);
};

/* ---- the company's plan ------------------------------------------------------------------------- */

/* The plan made at the start of a battle was made before it, in the assembly area: it goes out at once — whether it
   is asked for as the first (forced) plan or while the battle is being set up, before its first step. */
if(baseStepCo)P.stepCompany=function(forced     ){
 const was=this._planForced;this._planForced=!!forced;
 try{return baseStepCo.call(this,forced);}finally{this._planForced=was;}
};
P.companyPlan=function(team     ){
 const co=this.companyNode?this.companyNode(team):null;
 /* He is still working out the last one. */
 if(co&&co.thinking&&this.time<co.thinking.due&&!this._planForced)return;
 /* How many flanks he weighs is his fieldcraft (ground-sense.js `bestFlank`). */
 const cdr=this.companyCommander?this.companyCommander(team):null;
 const was=this._flankOptions;
 this._flankOptions=cdr?Math.round(lerp(MINDS.options,this.skill?this.skill(cdr,MINDS.plan.skill):.5)):null;
 try{return basePlan.call(this,team);}finally{this._flankOptions=was;}
};
/* What he has to think out is what changes: a section given something new to do (the test ai-company.js makes before
   it sends an order). A plan that changes nothing is "carry on", and goes out at once; one change is a few seconds;
   a whole new plan for the company is the full time. */
function changedTasks(co     ,tasks     ){
 let n=0;
 const bearing=(t     )=>t.face?CinderDMath.atan2(t.face.y-t.at.y,t.face.x-t.at.x):null;
 for(const key in tasks){
  const want=tasks[key],now=co.issued&&co.issued[key];
  const swung=now&&now.face&&want.face&&Math.abs(CinderDMath.atan2(CinderDMath.sin(bearing(now) -bearing(want) ),CinderDMath.cos(bearing(now) -bearing(want) )))>.8;
  if(!(now&&now.type===want.type&&dist(now.at,want.at)<14&&(now.objectiveId??null)===(want.objectiveId??null)&&!swung))n++;
 }
 return n;
}
P.issueTasks=function(team     ,tasks     ,why     ){
 const co=this.companyNode?this.companyNode(team):null,cdr=this.companyCommander?this.companyCommander(team):null;
 if(!co||!cdr||this._planForced||this.time<=0)return baseIssue.call(this,team,tasks,why);
 const changes=changedTasks(co,tasks);
 if(!changes)return baseIssue.call(this,team,tasks,why);
 co.thinking={tasks,why,by:cdr.id,from:this.time,due:this.time+this.thinkingTime(cdr,'plan',changes),changes};
};
/* A plan that is due goes out, if the man who was making it is still the man in command. */
P.step=function(dt     ){
 baseStep.call(this,dt);
 for(const team of [0,1]){
  const co=this.companyNode?this.companyNode(team):null,th=co&&co.thinking;
  if(!th||this.time<th.due)continue;
  co.thinking=null;
  const cdr=this.companyCommander(team);
  if(!cdr||cdr.id!==th.by)continue;
  /* Only to the sections that are still his: one the player has taken back since he started stays where the player
     has it (ai-company.js plans only for sections under its own command, and so does a plan made before they were
     taken). */
  const tasks     ={};
  for(const key in th.tasks)if(!this.sectionUnderAI||this.sectionUnderAI(key,team))tasks[key]=th.tasks[key];
  baseIssue.call(this,team,tasks,th.why);
 }
};
})();
