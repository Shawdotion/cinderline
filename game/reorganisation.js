/* GENERATED from src/reorganisation.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Battlefield reorganisation.

   A section that has lost half its men is not half a section. It has lost its gun group or its
   commander or both, it cannot fire and move at the same time any more, and pushing it forward
   as though it were still a section is how the remaining half die too. What actually happens is
   that somebody reorganises: the survivors are amalgamated with a neighbouring section under
   whoever is senior, orphaned specialists are cross-attached to whoever can use them, and the
   composite sub-unit goes back into the line as one thing that works instead of two things that
   do not.

   This file does that, and does one other thing that follows from it: a force that has been
   badly beaten stops attacking. Attacking is what a force with local superiority does. A force
   down to half strength against an intact enemy consolidates, holds what it has, and waits —
   and a simulation where the losing side keeps walking into the same fire is a simulation where
   every result is a rout.

   Both are aimed at the same symptom. Battles were being decided early and then continuing to
   be decided, because the side that took the first heavy loss went on behaving exactly as it had
   before, feeding itself into the same engagement in ones and twos.

   Thresholds are published in `S.reorganisationModel`. They are doctrine-shaped tuning choices —
   roughly the strengths at which real sub-units are declared ineffective — not a citation. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const baseSetup=P.setup,baseStep=P.step,basePlan=P.planSquads;

const REORG={
 ineffective:.45,     // fraction of a squad's original strength below which it is not a squad
 absorbRange:70,      // metres: how far survivors will go to join somebody
 maxSize:14,          // a composite section stops taking people at some point
 interval:12,         // seconds between reorganisation reviews
 settle:20,           // seconds after a merge before that squad is reviewed again
 rejoinPace:'run',    // men crossing to a new section do not stroll
 // Force-level posture. Ratios of effective strength against the other side.
 defensive:.72,       // below this the force stops attacking and consolidates
 desperate:.42,       // below this it gives ground and holds only what it can
 postureInterval:6,
 /* Breaking off. A battle is not fought to the last man; it is fought until one side's
    commander decides the objective is not worth what taking it now costs, and disengages.
    Without this an operation runs to its clock and both sides are annihilated, which is why a
    campaign formation was losing half its establishment in a single afternoon. */
 breakOffLosses:.40,  // fraction of its starting strength a force has to have lost
 breakOffFor:25,      // ...and how long it has to have been beaten before it accepts it
  breakOffMinutes:1  // and not in the first couple of minutes: that is not a battle yet
};
S.reorganisationModel=REORG;

P.setup=function(){
 baseSetup.call(this);
 this.reorgAt=REORG.interval;
 this.postureAt=0;
 this.forcePosture=['NORMAL','NORMAL'];
 this.compositeSerial=0;
};

/* ---- who is still a section ------------------------------------------------------------------ */

P.squadStrength=function(key     ){
 const squad=this.squads.find((s     )=>s.key===key);
 if(!squad)return null;
 const alive=this.units.filter((u     )=>u.alive&&!u.zombie&&u.squad===key&&!u.editorRemoved);
 /* Men riding in a vehicle are the section's too. Counting only the men on the ground declared
    a section that had got into a Mule destroyed, and it got out into a section that no longer
    existed. */
 /* (At a word 7.373) And so are men riding an aircraft to a drop, or held emplaned for one (paratroopers.ts). A
    section whose men were all aboard was struck off at the next review, twelve seconds into its run in, with "IS
    COMBAT INEFFECTIVE, OUT OF ACTION" on the net; it landed whole, into a section the net, the company and the
    section's own drills all pass over, and was never given an order again. */
 const aboard=this.units.filter((u     )=>u.squad===key&&!u.zombie&&(this.embarked&&this.embarked(u)||!u.dead&&(u.aboard!=null||u.airborneReserve)));
 const initial=Math.max(1,squad.initial||alive.length+aboard.length||1);
 return{squad,alive,aboard,initial,ratio:(alive.length+aboard.length)/initial};
};
P.squadCentre=function(us     ){
 if(!us.length)return null;
 return{x:us.reduce((a     ,u     )=>a+u.x,0)/us.length,y:us.reduce((a     ,u     )=>a+u.y,0)/us.length};
};

/* Who takes them. Preferably a section that is itself under strength — putting two halves
   together makes one section, whereas pouring four men into a full one makes an unwieldy
   thirteen-man blob — and preferably a near one, because they have to walk there under fire. */
P.absorbingSquad=function(weak     ,centre     ){
 let best=null,bestScore=Infinity;
 for(const s of this.squads){
  if(s.team!==weak.team||s.key===weak.key)continue;
  const other=this.squadStrength(s.key);
  if(!other||!other.alive.length||other.aboard.length)continue;
  if(other.alive.length>=REORG.maxSize)continue;
  if(s.destroyed||other.squad.destroyed)continue;
  /* A dismounted crew can be absorbed — three men on foot with no vehicle join whoever is
     nearest, which is what happens — but it cannot be the thing that absorbs a rifle section. */
  if(other.squad.crew||other.squad.noMerge||/ CREW /.test(other.squad.key))continue;
  if(this.time-(s.mergedAt||-1e9)<REORG.settle)continue;
  const c=this.squadCentre(other.alive);
  const d=dist(centre,c);
  if(d>REORG.absorbRange)continue;
  /* Prefer a section that also needs people. An under-strength section plus an under-strength
     section is the amalgamation doctrine actually describes; topping up a full one is not. */
  const needs=other.ratio<.85?-22:0;
  const score=d+needs+other.alive.length*2;
  if(score<bestScore){bestScore=score;best=other;}
 }
 return best;
};

/* Move a man to another section. He keeps his name, his skills, his wounds and his ammunition;
   what changes is who he is taking orders from and who he is standing next to. */
P.reassign=function(u     ,key     ){
 const from=u.squad;
 u.squad=key;
 u.commitUntil=0;
 u.tacticalGoal=null;
 u.path=[];
 u.rejoining=key;
 if(u.pace!==undefined)u.pace=REORG.rejoinPace;
 return from;
};

P.reorganiseForce=function(team     ){
 const squads=this.squads.filter((s     )=>s.team===team);
 let merged=0;
 for(const s of squads){
  /* Not a fighting section at all — a principal and nobody else (mode-escort.js): never merged. */
  if(s.noMerge)continue;
  const state=this.squadStrength(s.key);
  if(!state)continue;
  // Part of it is riding somewhere: it is not a section to be broken up.
  if(state.aboard.length)continue;
  if(!state.alive.length){
   // Nobody left. The section stops existing rather than lingering as an empty plan.
   if(!s.destroyed){
    s.destroyed=true;
    delete this.plans[s.key];
    /* Not said of an exercise's own staff or boards (drills.js, battle-lane.js): they were never a section to lose. */
    if(!s.staff)this.log('REORGANISATION',this.squadCallsign(s.key)+' has ceased to exist as a formed section.');
    this.commandEvent?.(team,'CASUALTY',this.squadCallsign(s.key)+' IS COMBAT INEFFECTIVE, OUT OF ACTION');
   }
   continue;
  }
  if(state.ratio>REORG.ineffective)continue;
  if(this.time-(s.mergedAt||-1e9)<REORG.settle)continue;
  const centre=this.squadCentre(state.alive);
  const host=this.absorbingSquad(s,centre);
  if(!host)continue;

  /* The merge. The survivors join the host section; the host's establishment grows, so it is
     not immediately judged to be under strength itself; and the emptied section is struck off. */
  for(const u of state.alive)this.reassign(u,host.squad.key);
  host.squad.initial=Math.min(REORG.maxSize,host.squad.initial+state.alive.length);
  host.squad.mergedAt=this.time;
  host.squad.composite=true;
  s.destroyed=true;
  s.mergedAt=this.time;
  delete this.plans[s.key];
  merged++;
  this.planAt=0;                                  // re-plan immediately with the new grouping
  const n=state.alive.length;
  this.log('REORGANISATION',this.squadCallsign(s.key)+' is down to '+n+
   (n===1?' man':' men')+'. Amalgamated with '+this.squadCallsign(host.squad.key)+'.');
  this.commandEvent?.(team,'ORDER',this.squadCallsign(s.key)+' AMALGAMATE WITH '+
   this.squadCallsign(host.squad.key)+', ACKNOWLEDGE');
 }
 return merged;
};

/* ---- force posture ---------------------------------------------------------------------------

   Effective strength, not head count: a man who is pinned, out of ammunition or being carried
   is not contributing to the fight, and a force that counts him is a force that thinks it can
   still attack. */
P.effectiveStrength=function(team     ){
 let n=0;
 for(const u of this.units){
  if(!u.alive||u.zombie||u.team!==team||u.editorRemoved||u.incapacitated||u.droneCrew)continue;
  let value=1;
  if(u.suppression>.7)value*=.3;
  else if(u.suppression>.4)value*=.7;
  if(u.dragging!=null||u.carryingFor!=null)value*=.15;
  if(u.magazines!==undefined&&u.magazines<=0)value*=.4;
  if(u.vitals&&u.vitals.blood<.8)value*=.7;
  n+=value;
 }
 // Armour counts, and counts heavily, because it is what decides whether an attack is possible.
 for(const v of this.vehicles||[]){
  if(!v.alive||v.team!==team||v.knockedOut)continue;
  n+=v.vehicleClass==='tank'?7:4;
 }
 return n;
};
P.updatePosture=function(){
 if(!this.forcePosture)this.forcePosture=['NORMAL','NORMAL'];
 /* (The 6.2 review, S.infectedDrillsModel in ai-section.js: one army's strength against another's is no reading of a
    horde; the siege's flipped between 0 % and 200 % every half minute. The town's missions skip it already: outbreak.js.) */
 if(this.mode==='survival'&&this.infectedDrillsAside&&this.infectedDrillsAside())return;
 for(let team=0;team<2;team++){
  /* His own strength he knows. The other side's he believes: what his picture says is there,
     not what is. Reading the enemy's true effective strength here gave both commanders a
     perfect count of the other side's men, which is the one thing no commander has. */
  const mine=this.effectiveStrength(team),theirs=this.believedStrength?this.believedStrength(team):this.effectiveStrength(1-team);
  const ratio=theirs<=.01?2:mine/theirs;
  /* Early on, with little seen, the estimate is mostly the floor: do not let an empty picture
     talk a commander out of attacking. */
  const was=this.forcePosture[team];
  const now=ratio<REORG.desperate?'DESPERATE':ratio<REORG.defensive?'CONSOLIDATE':'NORMAL';
  this.forcePosture[team]=now;
  this.forceRatio=this.forceRatio||[1,1];
  this.forceRatio[team]=ratio;
  if(now!==was&&(team===0||this.autoplay)){
   this.log('COMMAND / POSTURE',(team?'Red':'Blue')+' is at '+Math.round(ratio*100)+
    '% of the other side’s effective strength: '+
    (now==='DESPERATE'?'give ground, hold what can be held.':
     now==='CONSOLIDATE'?'break off the attack and consolidate.':
     'strength restored; offensive action is possible again.'));
   this.planAt=0;
  }
 }
};

/* ---- breaking off ------------------------------------------------------------------------------

   The test is deliberately two-sided: a force has to be BOTH badly reduced against what it
   started with AND clearly weaker than what it is facing, and it has to have been in that state
   for long enough to be sure of it. A section pinned for thirty seconds is not a beaten force. */
/* (Wheels and tracks 7.344) A man still with his side, for what it has left: on the field, in a seat (embark.js standing),
   or at his station in a hull and neither killed nor out of it there. A crewman is seated as a passenger is (crewmen.ts:
   alive false and kept off the field until he gets out), so the starting count below had every crew in it and what was
   left had none: a side of three sections with a carrier, a tank, two Mules, a Jackal and a Merlin (19 men on foot, 19
   in the hulls) read as half lost before a shot, broke off at 96 s with every man alive, and sent its vehicles off the
   field (a 1 km skirmish, seed 23); 13 crew to 19 men was past the 40 %. The Foundry's sizing and the camp had each met
   it as their own and taken their men off the starting count (machines-era.js, camp.ts); this is the same count at both
   ends, so their corrections stand. A section riding in a Mule was as lost to it as a crew. */
P.withSide=function(u     ){
 if(!u||u.zombie||u.droneCrew)return false;
 if(u.alive&&!u.editorRemoved)return true;
 if(this.embarked&&this.embarked(u))return true;
 /* (Brought down 7.363) and a man aboard an aircraft in his place (paratroopers.ts boardOf: the stick on its way and
    the crew who fly it; aew-crew.ts: the crew at the consoles) while he can do his part. One killed or put down aboard
    is lost as one on the ground is. Counted as lost, the crew of a drop that came and went ended a battle */
 if((u.aboard!=null||u.aboardAew!=null)&&!u.dead&&!u.incapacitated)return true;
 return u.crewOf!=null&&u.mounted!=null&&!u.dead&&!u.incapacitated;
};
P.checkBreakOff=function(){
 if(this.result||this.decided)return;
 /* ...and in Command Post the battle is about the headquarters: a mauled company still has one.
    Nor in War Economy, which is a war of production: losing the first section out of two used to
    be 46% of the starting strength, and the whole fifteen-minute war ended two minutes in with
    the loser's headquarters standing and credits in hand to replace it. */
 if(this.mode==='trench'||this.mode==='fortress'||this.mode==='survival'||this.mode==='hq'||this.mode==='economy')return;
 /* A sandbox is an experiment, and an experiment is not ended by one side having been beaten in it. */
 if(this.aiAuthoredScene?.())return;
 /* (The arena 7.189) nor is a round in the hall: the officer running it calls it, when one side is down or time is up */
 if(this.scenario==='arena')return;
 /* Nor a duel: it is decided when every man on one side is down. A side of the infected has no men to count, so it
    read as wholly lost from the start and "broke off" once the rule's time had run (decided 2026-12-17: a swordsman's
    fight with three walkers that took over a minute and a half was ended as a victory with all three on their feet) */
 if(this.scenario==='duel')return;
 if(this.time<REORG.breakOffMinutes*60)return;
 if(!this.startingStrength){
  this.startingStrength=[0,1].map(t=>this.units.filter((u     )=>u.team===t&&!u.zombie&&!u.droneCrew).length);
  return;
 }
 this.beatenSince=this.beatenSince||[null,null];
 const lost=[0,1].map(t=>{
  const start=this.startingStrength[t]||1;
  let left=0;for(const u of this.units)if(u.team===t&&this.withSide(u))left++;
  return 1-left/start;
 });
 /* Who is ahead on the ground. A formation that is winning presses on through losses that
    would make it break off if it were not — which is both true and the thing that stops this
    rule ending every battle in a draw the moment both sides are hurt. */
 const held=[0,1].map(t=>(this.sectors||[]).filter((p     )=>p.owner===t).length);
 let candidate=-1,worst=0;
 for(let team=0;team<2;team++){
  /* Against ITS OWN starting strength, not against the enemy's remaining strength. Both sides
     grind each other down at about the same rate, so a relative test never fires until one is
     effectively destroyed — which is exactly what it did: it triggered at ninety-one per cent
     losses. "We have lost half the company and we still have not taken it" is a decision a
     commander makes without reference to what it cost the other side. */
  if(lost[team]<REORG.breakOffLosses){this.beatenSince[team]=null;continue;}
  /* (The mayfly 7.348) in the sandbox a side nobody was ever put on has nobody to lose. An experiment with machines
     alone, or with one side's men, was ended a minute and a half in by the absent side's "hundred per cent" */
  if(this.mode==='sandbox'&&!this.units.some((u     )=>u.team===team&&!u.zombie&&!u.droneCrew)){this.beatenSince[team]=null;continue;}
  if(held[team]>held[1-team]){this.beatenSince[team]=null;continue;}   // still winning: press on
  if(this.beatenSince[team]==null){this.beatenSince[team]=this.time;continue;}
  if(this.time-this.beatenSince[team]<REORG.breakOffFor)continue;
  // If both are past it, the one that is worse off is the one that gives way.
  if(lost[team]>worst){worst=lost[team];candidate=team;}
 }
 if(candidate<0)return;
 this.result=candidate===0?'DEFEAT':'VICTORY';
 this.endReason=(candidate?'Red':'Blue')+' has lost '+Math.round(lost[candidate]*100)+
  '% of its strength and is breaking off';
 this.log('BREAKING OFF',this.endReason+'. The objective is not worth what it now costs.');
 this.commandEvent?.(candidate,'ORDER','WE ARE NOT GOING TO TAKE IT. BREAK OFF AND WITHDRAW, OUT');
};

/* ---- the plan sees both of the above ---------------------------------------------------------- */

P.planSquads=function(forced     ){
 basePlan.call(this,forced);
 /* The company commander reads the posture himself (ai-company.js) and does not attack from a
    beaten one; rewriting the sections' plans afterwards is only for the partial stacks. */
 if(this.stepCompany)return;
 if(!this.plans||!this.forcePosture)return;
 for(const squad of this.squads||[]){
  const plan=this.plans[squad.key];
  if(!plan)continue;
  const posture=this.forcePosture[squad.team]||'NORMAL';
  if(posture==='NORMAL')continue;
  /* A beaten force does not attack. ADVANCE, ASSAULT and FLANK are all offensive action and
     all of them come off the table; SUPPRESS stays, because a force that has stopped attacking
     still has to make the enemy keep his head down while it consolidates. */
  if(posture==='CONSOLIDATE'&&['ADVANCE','ASSAULT','FLANK'].includes(plan.state)){
   plan.state=plan.contact?'DEFEND':'SECURE';
   plan.reason='Consolidating: not strong enough to press an attack';
   plan.since=this.time;
  }else if(posture==='DESPERATE'&&!['WITHDRAW','DEFEND'].includes(plan.state)){
   plan.state=plan.contact?'DEFEND':'WITHDRAW';
   plan.reason='Badly reduced: give ground and hold what can be held';
   plan.since=this.time;
   if(plan.state==='WITHDRAW'&&this.bases)
    plan.goal={x:this.bases[squad.team],y:clamp(plan.center?.y??this.map.h/2,8,this.map.h-8)};
  }
 }
};

P.step=function(dt     ){
 baseStep.call(this,dt);
 if(this.result)return;
 if(this.time>=(this.postureAt||0)){
  this.postureAt=this.time+REORG.postureInterval;
  this.updatePosture();
  this.checkBreakOff();
 }
 if(this.time>=(this.reorgAt||REORG.interval)){
  this.reorgAt=this.time+REORG.interval;
  for(let team=0;team<2;team++)this.reorganiseForce(team);
  /* Struck-off sections stay in the roster, flagged. Removing them renumbered everything after
     them, and a dismounted crew created later then picked up an index a live section was
     already using — so two different sections answered to the same callsign. A section that
     has ceased to exist is also a thing worth being able to look up afterwards. */
 }
 /* A man crossing to his new section closes up on it and then stops being a straggler. Until
    he does he is not where his new plan expects him, and treating him as though he were makes
    the whole section behave as if it is spread over sixty metres, because it is. */
 for(const u of this.units){
  if(!u.rejoining)continue;
  if(!u.alive||u.incapacitated){u.rejoining=null;continue;}
  const mates=this.units.filter((v     )=>v.alive&&v!==u&&v.squad===u.rejoining&&!v.rejoining);
  if(!mates.length){u.rejoining=null;continue;}
  const centre=this.squadCentre(mates);
  if(dist(u,centre)<6){u.rejoining=null;if(u.pace!==undefined)u.pace='walk';continue;}
  /* Not while his hands are full: a man carrying, treating or holding the legs of a casualty
     finishes that and joins them afterwards. */
  if(u.dragging!=null||u.carryingFor!=null||u.treating!=null)continue;
  /* Nor while he cannot go (7.9.1). A man who has broken (breaking.js) hears no orders: he stays where he ran, froze
     or hid. A man just come round (injuries.js) lies still until he knows where he is, and one who can only crawl
     stays where he is to be come back for. Each had the route taken off him in the step he was given it, and was
     given it again in the next: in the last 48 seconds of Lift after lift (seed 13), two men lying up where they had
     broken were given theirs 5,349 times between them. */
  if(u.broken||this.confused?.(u)||u.injury&&u.injury.mobility!=='walk')continue;
  /* Whatever else takes it off him does so for its own reason (he is down from a trip, pinned, at the place his
     section has just given him, a marksman going down for the shot in front of him), and a route asked the next step
     goes the same way: a route to them once a second at most. A man who has walked his to its end does not wait for
     the next: six metres take longer than a second. */
  if(!u.path.length&&this.time>=(u.rejoinRouteAt||0)){
   u.rejoinRouteAt=this.time+1;
   u.path=this.pathTo(u,centre);
   u.intent='Joining '+this.squadCallsign(u.rejoining);
   u.commitUntil=this.time+3;
  }
 }
};
})();
