/* GENERATED from src/extraction.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Going in to get one man.

   Everything else in this simulation treats a casualty as a problem for the people standing
   next to him. Somebody in his own section crawls over, puts a dressing on, drags him to cover
   and, if the ground is ever held, a lorry or a helicopter takes him off it afterwards. That
   is the right model for almost every casualty and it has one hole in it: the man nobody can
   reach. He is down two hundred metres forward of anybody, the section that would have gone
   for him has been driven off the position, and the aftermath will not run for another twenty
   minutes because the battle has not finished. He bleeds out where he is, and the only thing
   the player can do about it is watch.

   STARRING him is the answer to that. It is one click, it means *that man specifically*, and
   what it does is raise a task on a detachment of people whose entire job is to go and get
   somebody out of a place nobody else can get into.

   The design rules are these:

   1. IT IS NOT A RESCUE BUTTON. The star raises a request. A detachment takes the task, works
      out how to do it, and may fail — with the casualty still on the ground, with operators
      hurt, or with a helicopter in a field with its tail rotor gone. The failure is the point:
      a recovery that always works is a button that undoes casualties.

   2. THE METHOD IS A DECISION MADE ON THE GROUND. Three ways in — on foot, by vehicle, by
      air — and the detachment chooses between them by reasoning about the four things that
      actually decide it: how far in he is, how much time he has left (read off his blood
      volume and what is coming out of him, not off a timer), how much of the route can be seen
      by people who would shoot at it, and whether there is anywhere to put an aircraft down.
      Each is better at something and each is worse at something, and the right answer is
      different from one casualty to the next.

   3. STEALTH IS A REAL STATE, NOT A FLAG. An operator is harder to see because the perception
      model is told he is harder to see: the observer's certainty about him leaks away every
      time it is looked for, in proportion to his fieldcraft and how low he is carrying
      himself. He is not invisible and he is not immune. And the moment he fires he is an
      ordinary man in the open, for the rest of the task — which is why they do not fire.

   4. THEY AVOID CONTACT AND THEY ARE NOT PACIFISTS. The team moves for concealment rather than
      for speed, breaks its movement when somebody is looking, and goes round rather than
      through. If a threat is close enough that it cannot be gone round, it is killed, quietly
      and at short range, and that is the moment the task usually starts going wrong.

   5. HE IS STABILISED BEFORE HE IS MOVED. The detachment's medic works on him where he lies,
      using the same four tiers of care the rest of the medical model uses, and only then is he
      picked up. That is not flavour: it is the reason an extracted man arrives at the hospital
      as a serious casualty rather than a critical one, and the campaign reads the difference
      straight off the wound records.

   6. IT IS ALL WRITTEN DOWN. Every task goes onto the detachment's record — what they chose,
      how far in, whether they were compromised, whether he lived — and onto the record for
      that method. Two detachments run their own tasks their own way and their evacuation rates
      diverge, which is what makes them two detachments rather than one with two names.

   The man who comes off is not lost. He goes to the hospital as a wounded man on the roll, he
   recovers over several operations, and he can be sent back through the depot afterwards. That
   is the whole point of starring somebody.

   The helicopter's engagement is resolved in this file rather than through the projectile
   layer: an aircraft is not a unit or a vehicle in this simulation and making it one would
   reach into a dozen systems that have no business knowing about it. The numbers it uses —
   weapon ranges, line of sight, suppression — are the simulation's own, but it is a modelled
   engagement and not full ballistics, and nothing here claims otherwise. */
(function(root){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
/* One rotor (the rotor road, piece 2): the recovery aircraft is an aircraft of parts, sent (rotorSend), flown in, round,
   back and out by its pilot (rotor-pilot.ts), hit by the battle's own rounds on its parts (rotors.ts rotorGroundFire,
   rotorStrike) and brought down by what is hit; this file keeps its rules (in, the team out, up to wait, back when
   called, the casualty in, home; off a hot landing site; lifting when it is hit) in the record the team boards, which
   reads the aircraft's place each step. (One fleet 7.194) Always: the aircraft of 7.107 that S.oneRotorModel off gave
   back (a point that slid and sank, brought down by a die thrown for each man in range) is gone. */
const baseSetup=P.setup,baseStep=P.step,baseThink=P.thinkUnit,basePerceive=P.perceive;

const EX     ={
 /* Who may be starred. A man who is on his feet does not need a detachment sent for him. */
 starWhen:'down',
 teamSize:4,
 /* Insertion. The team comes on from our own edge, which is where they would come from. */
 insertFrom:6,
 /* Movement. An operator moves slower than a rifleman because he is moving for concealment,
    and much slower again while anybody is looking at the ground he is on. */
 pace:1.55,                 // m/s, tactical movement
 stalkPace:.7,              // ...while under observation
 /* ...and a stalk proper (The Wing 4.8, wing-exercises.js): flat on the ground and slow the whole way, seen or
    not — a man who walks to the crest and goes down there has been seen walking to the crest. Asked for by a
    mover that wants it; a task walking in for a man bleeding to a clock does not crawl. */
 crawlPace:.3,
 sprintPace:2.6,            // ...when it has already gone wrong and speed is all that is left
 /* A bound is a rush and then a look, and the two are not the same length: he is up and
    moving for several seconds and down for a couple. Making them equal halved his speed over
    any distance, which turned a hundred-metre stalk into seven minutes and timed the task out
    before anybody reached the casualty. */
 boundSeconds:[3.2,5.5],    // how long a bound runs
 boundDown:[1.2,2.4],       // ...and how long he is down at the end of it
 /* Concealment. The fraction of an observer's certainty about a covert man that leaks away
    each time he looks for him. Scaled by the operator's fieldcraft and by how low he is. */
 concealment:.7,
 concealFloor:.1,           // nobody is invisible
 /* ...and the most a man can be concealed, lying still. Taken off what each look adds (The Wing 4.8, perceive below),
    a man lying still in cover with the best fieldcraft is made out at a tenth of the speed; one crawling, at a
    third; one walking upright, at most of it. Movement is what gives a man away. */
 concealMax:.92,
 /* Engagement. They will not fire past this, and they will not fire at all unless a threat is
    inside it and in the way. */
 engageAt:34,
 silencedReport:38,         // metres at which a suppressed shot is heard rather than located
 /* How long the work on scene takes. */
 stabiliseFor:14,
 /* The helicopter. */
 /* (One fleet 7.194) The aircraft is the battle's (rotors.ts): its speed, its descent, what it takes and what brings it
    down are its own type's and its parts', and the rates and hit points of 7.107's aircraft are gone. What is left is the
    team's: the ground it is called to. An aircraft does not sit and wait: it puts the team down, gets out, and comes
    back when they call for it, which is the only reason air recovery is survivable at all, and the reason it is two
    passes rather than one. */
 air:{
  speed:41,                 // m/s inbound, for the record the team boards; the aircraft flies at its own
  lzClear:7,                // metres of clear ground it needs
  lzSearch:46,              // ...within this of the casualty
  lzKeepFrom:55             // ...and this far from anybody who would shoot at it
 },
 /* The vehicle. Fast, loud, and it cannot go where there is no room for it. */
 vehicleStandoff:18,        // how close it will drive to the casualty
 /* How wide they will go round somebody, and how much the going round is worth. A route that
    only avoids sightlines walks past a position at fifteen metres behind a hedge, which is
    unseen right up to the moment it is not. */
 avoid:55,
 proximityWeight:4.5,
 refinePoints:16,
 commitWithin:34,           // metres from the casualty at which the approach stops dodging
 reroute:4,                 // seconds between one route being worked out and the next
 contactReroute:3,          // ...and at the soonest, when a contact is seen close
 routeAgainst:8,            // the known contacts a route is scored against: the nearest
 /* How far ahead a route is worked out in detail, and how long "no way through" stands before he asks
    again (The Wing 4.8). A man going two hundred metres across ground he has seen people on plans the
    next bound or two and keeps the rest as a direction; the whole way, priced against everything he had
    seen, ran the search out of room, came back empty, and was asked again the next frame — thirty
    searches a second a man, and a night task ran at a fifth of real time. */
 planReach:64,
 noRoute:2.5,
 /* Failure. A task that cannot be finished is closed rather than left running for ever. A
    stalk of two hundred metres is minutes of work and the limit has to allow for it; what
    actually ends a task is the casualty dying or the team being spent. */
 giveUpAfter:540,
 /* ...and it applies to getting TO him. Once they have hold of him they do not put him down
    because a clock ran out: what ends a task at that point is the casualty dying or the team
    being too few to carry him, and both of those are already tested. */
 carryGiveUp:1200,
 /* What the detachment is prepared to accept before it aborts: if it has lost half its number
    the task is over, because four men who have lost two are not going to carry anybody. */
 abortLosses:.5,
 /* Factions 4.3. One of their own down: the seconds to get a tourniquet or a dressing on him where he lies.
    And the aircraft at a pickup: how long it will sit in the hover being shot at with nobody yet at its
    door before it goes round, and how long after that before it will come in again. */
 buddyAid:9,
 hotHover:30,
 goRound:18,
 /* Hunters 4.2. THE SEA. Where our own edge is the sea (the beach), there is no walking in and no walking
    out: a team comes in by raiding craft — a rigid inflatable with two coxswains — run in fast and slowed
    through the surf until its bow grounds, and goes out the same way. Having put them in it stands off out
    of range of anything on the beach and comes back in when it is called. It is small, fast and low, and
    it can be hit: badly holed, it pulls out with whoever is aboard; holed worse, it sinks where it is. The
    detachment has two; when both are gone the operators swim for it, towing the man if they have him —
    which is slow, and is what combat swimmers are trained to do. */
 boat:{speed:12,surf:3.2,beachIn:7,standoff:-150,hp:240,abortAt:.5,sinkAt:.14,boats:2,
  range:240,falloff:1.8,counted:150,hitPer:{MG:.2,AT:.06,MARKSMAN:.05,default:.03},damage:{MG:9,AT:70,MARKSMAN:6,default:4},
  waitAtBeach:35},
 swim:{pace:.85,towed:.55,depth:.95},
 /* THE INFECTED. Everything above about going round, holding fire and not being seen is about men who can
    be avoided and will shoot back if they are not. The infected are neither: they come to noise and to the
    living, a man who goes flat in front of one is a man it can reach, and the way through them is to kill
    them before they arrive. So against them a team fights — at any range it can hit, the nearest closing
    first, on its feet — and goes on with the task. It does not hold fire, go to ground, or go round. */
 infected:{engageAt:85,closeAt:14}
};
S.extractionModel=EX;
/* Reckoning 6.7.2 — OPERATORS MOVE UNDER EACH OTHER'S FIRE (S.operatorPushModel). Each man stopped dead for every one of
   them inside 14 m until it was down, and a carry with an escort of three stood still two thirds of the time while the man
   on the shoulders turned. A team that kills them as they come does not stop for each: a man walks on while his mates
   who can see it will have it down before it reaches him (their rounds at the chances they believe, zFirePlan), as far
   as he trusts them to (his composure and discipline). A starred man who turns in their hands closes the task: there is
   nothing to bring home. */
const OP=S.operatorPushModel||(S.operatorPushModel={on:true,reach:.8,trust:[.4,.5],stats:{walked:0,stopped:0,turned:0}});
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('operatorPushModel'))L.push('operatorPushModel');}

/* ---- state -------------------------------------------------------------------------------- */

P.setup=function(){
 baseSetup.call(this);
 this.boats=[];
 this.extraction={
  tasks:[],serial:0,
  /* The detachments. In a campaign these are the real ones off the academy, records and all,
     and what this file writes onto them is what the depot reports afterwards. In a skirmish
     there is no depot, so two are generated for the afternoon and forgotten. */
  detachments:null,
  /* Every task, closed or open, for the readout. */
  history:[]
 };
};

/* Where the detachments come from. The campaign's if there is one, generated if not — and the
   generated ones are deliberately given the same shape, so nothing downstream has to know
   which it is looking at. */
P.extractionDetachments=function(){
 const x=this.extraction;
 if(x.detachments)return x.detachments;
 const campaign=this.campaign&&this.campaign.state;
 const C=root.CinderCampaign;
 if(campaign&&C&&C.academyDetachments){
  /* A campaign's detachments are the ones its depot has put through selection, and none until it has:
     nobody is made up for the afternoon in a war that keeps records (Field Kit 3.1). */
  const live=C.academyDetachments(campaign);
  x.detachments=live||[];return x.detachments;
 }
 const names=['HALYARD','CROWBAR'];
 x.detachments=names.map((name,i)=>({
  name,formed:0,operators:Array.from({length:EX.teamSize},(_,n)=>({
   id:'sf'+i+'-'+n,
   name:(this.ensurePerson?({...this.makePerson('sf'+i+'-'+n)}).name:'Operator '+n),
   skills:{marksmanship:.72,handling:.75,acquisition:.7,observation:.74,discipline:.76,
    fieldcraft:.8,composure:.78},
   tasks:0,recovered:0
  })),
  tasks:0,recovered:0,lost:0,compromised:0,
  methods:{foot:{used:0,recovered:0},vehicle:{used:0,recovered:0},air:{used:0,recovered:0}},
  lean:['foot','vehicle','air'][i%3]
 }));
 return x.detachments;
};

/* ---- starring a man ------------------------------------------------------------------------ */

/* The one thing the player does. It returns a sentence rather than a boolean, because a
   control that silently does nothing is the thing this simulation is written against. */
P.starCasualty=function(u     ){
 if(!u)return{ok:false,why:'Nobody selected.'};
 if(u.team!==0)return{ok:false,why:'He is not one of ours.'};
 if(u.dead)return{ok:false,why:'He is dead. There is nothing to recover.'};
 if(u.extracted||u.lifted)return{ok:false,why:'He is already off the field.'};
 const existing=this.extraction.tasks.find((t     )=>t.casualtyId===u.id&&t.open);
 if(existing){
  this.closeTask(existing,'CANCELLED','The task was called off.');
  u.starred=false;
  return{ok:true,cancelled:true,why:existing.detachment+' has been stood down.'};
 }
 if(!u.incapacitated&&u.alive&&!(u.wounds||[]).length)
  return{ok:false,why:'He is on his feet and unhurt. A detachment is for a man who cannot '+
   'be reached by his own section.'};
 if(!this.extractionDetachments().length)
  return{ok:false,why:'The formation has no special forces detachment: nobody has come through selection at the depot yet.'};
 const task=this.raiseExtraction(u);
 if(!task)return{ok:false,why:'No detachment is free: every one is already committed.'};
 u.starred=true;
 return{ok:true,task,why:task.detachment+' has the task, going in '+
  ({foot:'on foot',vehicle:'by vehicle',air:'by air',boat:'by boat, from the sea'}       )[task.method]+'.'};
};

/* Which detachment, and how they are going in. */
P.raiseExtraction=function(u     ){
 const x=this.extraction;
 const all=this.extractionDetachments();
 /* A detachment runs one task at a time: these are four men, not a service — and four men still
    walking back from the last one have not finished it. */
 const busy=new Set(x.tasks.filter((t     )=>t.open||t.team.some((id     )=>{const u=this.entity(id);return u&&u.exfil&&u.alive;}))
  .map((t     )=>t.detachment));
 /* ...and a man mending from the last one is not on this one (specops.js). */
 const ready=(op     )=>!(op.outFor>0)&&!op.gone;
 const free=all.filter((d     )=>!busy.has(d.name)&&d.operators.filter(ready).length>=2);
 if(!free.length)return null;
 /* Whoever has the better record for the method this ground calls for. A detachment that has
    never run a task has no record, so it is taken on its habit instead, which is how a new
    detachment gets its first job. */
 const method=this.chooseExtractionMethod(u);
 const score=(d     )=>{
  const m=d.methods[method]||{used:0,recovered:0};
  const rate=m.used?m.recovered/m.used:(d.lean===method?.55:.45);
  const overall=d.tasks?d.recovered/d.tasks:.5;
  return rate*.65+overall*.35;
 };
 const detachment=free.sort((a     ,b     )=>score(b)-score(a))[0];
 const task=this.beginExtraction(u,detachment,method);
 return task;
};

/* The decision. Four readings off the battlefield and nothing else. */
P.extractionPicture=function(u     ){
 const edge=this.extractionEdge();
 const reach=dist(u,edge);
 /* How long he has. Blood volume against what is coming out of him, which is a number the
    medical model already keeps and updates every frame. Unconsciousness is not death, so what
    matters is the distance to nought rather than to the unconscious threshold. */
 const vitals=u.vitals||{blood:1,bleed:0};
 const clock=vitals.bleed>1e-4?vitals.blood/vitals.bleed:Infinity;
 /* What can see the ground he is lying on, and what is near the route in. Known contacts only:
    a detachment plans on what the company has actually seen, not on where the enemy is. */
 const known=this.knownHostiles(0);
 const overwatch=known.filter((v     )=>dist(v,u)<180&&this.sight(v,u)).length;
 const nearRoute=known.filter((v     )=>this.nearSegment(v,edge,u)<60).length;
 const lz=this.findLandingSite(u);
 const drivable=this.pathTo({x:edge.x,y:edge.y,navRadius:1.35},
  {x:u.x,y:u.y},true).length>0;
 /* Whether anybody of ours is actually looking at the ground he is lying on. This is the
    difference between "there is nothing there" and "we cannot see", and they are not the same
    sentence: a picture with no contacts in it because nobody can see anything is the worst
    possible basis for putting an aircraft down. */
 const eyes=this.units.filter((v     )=>v.alive&&v.team===0&&!v.zombie&&!v.editorRemoved&&
  dist(v,u)<200&&this.sight(v,u)).length;
 return{edge,reach,clock,overwatch,nearRoute,lz,drivable,eyes,known:known.length};
};

P.chooseExtractionMethod=function(u     ){
 const p=this.extractionPicture(u);
 /* Blind. Nobody of ours can see him, so everything the picture says about what is around him
    is an absence of information rather than an absence of enemy. You do not fly into ground
    nobody has looked at, and you do not drive into it either — you walk, slowly, and find out.
    The exception is the man who will be dead before anybody walks that far, and then it is a
    gamble taken on purpose. */
 const blind=p.eyes===0;
 /* Air is the fastest thing available by a long way and the only one that answers a man with
    two minutes left a long way forward. It needs somewhere to land, it needs the ground round
    that somewhere not to be full of people who will shoot at it, and it wants somebody to have
    looked at it first. */
 const site=p.lz&&!p.lz.marginal;
 const airWorth=site&&p.overwatch<=1&&p.nearRoute<=3&&(!blind||p.clock<110);
 const airNeeded=p.clock<170||p.reach>170;
 if(airWorth&&airNeeded)return 'air';
 /* From the sea there is no walking and no driving: a boat (Hunters 4.2). */
 if(this.extractionSeaward())return 'boat';
 /* A vehicle is quick and it is loud. It is worth it when the ground will take one and the
    distance is more than men should walk under observation, and it is a bad idea in the middle
    of a position that is still being fought over. */
 if(p.drivable&&p.reach>70&&p.nearRoute<=4&&p.clock<420&&(!blind||p.clock<220))return 'vehicle';
 /* Otherwise they walk, which is what they would rather do anyway. */
 if(p.clock<90&&p.lz)return 'air';
 return 'foot';
};

/* Whether our own side of the field is the sea: a beach, with the sea behind us. */
P.extractionSeaward=function(){
 const sh=this.shore;
 if(!sh)return false;
 const e=this.extractionEdge();
 return e.x<sh.lineMax;
};
/* Our own edge of the map, which is where anything of ours comes from. */
P.extractionEdge=function(){
 const location=this.deliveryLocation?this.deliveryLocation(0):null;
 if(location)return{x:location.entry.x,y:location.entry.y};
 const base=this.bases?this.bases[0]:4;
 return{x:base<this.map.w/2?EX.insertFrom:this.map.w-EX.insertFrom,y:this.map.h/2};
};

/* What the company knows about, rather than what is there. */
P.knownHostiles=function(team     ){
 /* Recomputed once a tick rather than once per operator per route: this walks every unit and
    every unit's contact list, and four men re-planning inside one frame walked it four times
    for an answer that cannot have changed between them. */
 const cache=this._knownCache||(this._knownCache={});
 if(cache.tick===this.tick&&cache.team===team)return cache.out;
 const out=[];
 /* (Already fought 7.407) everybody the side's own men have in sight, gathered once; each man was looked for in every man's
    list (880 men: some ten million looks a step). The same men, in the same order. */
 const sight=new Set     ();
 for(const w of this.units)if(w.alive&&w.team===team&&w.seen)for(let i=0;i<w.seen.length;i++)sight.add(w.seen[i]);
 for(const v of [...this.units,...(this.vehicles||[])]){
  if(!v.alive||v.team===team||v.zombie||v.editorRemoved||v.pw)continue;
  if(sight.has(v.id))out.push(v);
 }
 cache.tick=this.tick;cache.team=team;cache.out=out;
 return out;
};

/* Perpendicular distance from a point to the line the route runs along. Enough for "is this
   contact near the way in", which is the only question asked of it. */
P.nearSegment=function(p     ,a     ,b     ){
 const dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy;
 if(len<1e-6)return dist(p,a);
 const t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/len,0,1);
 return Math.hypot(p.x-(a.x+dx*t),p.y-(a.y+dy*t));
};

/* Somewhere to put an aircraft down: clear of buildings, clear of the casualty, and close
   enough to him that the team is not carrying him three hundred metres to reach it. */
/* Somewhere to put an aircraft down, and it is chosen on two separate things: whether the
   ground will take it, and whether there is anybody standing on it.

   The second one is the pilot's, not the planner's. Everything else in this file plans on what
   the company has seen, because a plan made on what is actually there is cheating — but an
   aircraft on finals is a man looking straight down at the field from four hundred feet, and
   he will not put his skids on top of a section he can see from there. So the site avoids
   every hostile within `lzKeepFrom`, seen or not, and that is the one place in this file where
   something is allowed to know what is on the ground. */
/* Living 1 (B; precinct.md §4.1): the infected on the ground are what the pilot is looking down at too. They were left
   out of what he keeps clear of, so the aircraft put down in a crowd of them. S.lzInfectedModel.on is the switch. */
const LZI={on:true};
S.lzInfectedModel=LZI;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('lzInfectedModel'))L.push('lzInfectedModel');}
P.findLandingSite=function(u     ){
 const hostiles=this.units.filter((v     )=>v.alive&&v.team!==0&&(!v.zombie||LZI.on)&&!v.editorRemoved&&!v.pw)
  .concat((this.vehicles||[]).filter((v     )=>v.alive&&v.team!==0&&!v.knockedOut));
 let fallback=null;
 for(let r=10;r<=EX.air.lzSearch;r+=6){
  for(let a=0;a<12;a++){
   const angle=a/12*Math.PI*2+r;
   const p={x:clamp(u.x+CinderDMath.cos(angle)*r,8,this.map.w-8),
            y:clamp(u.y+CinderDMath.sin(angle)*r,8,this.map.h-8)};
   let clear=true;
   for(let s=0;s<8&&clear;s++){
    const t=s/8*Math.PI*2;
    if(this.blocked(p.x+CinderDMath.cos(t)*EX.air.lzClear,p.y+CinderDMath.sin(t)*EX.air.lzClear,1.2,true))clear=false;
   }
   if(!clear||this.blocked(p.x,p.y,EX.air.lzClear*.5,true))continue;
   const nearest=hostiles.reduce((d     ,v     )=>Math.min(d,dist(v,p)),Infinity);
   if(nearest>=EX.air.lzKeepFrom)return p;
   /* Ground that would do if there were nowhere better. Kept so that a casualty in a built-up
      street still gets an answer rather than none, and so the answer is visibly a worse one. */
   if(nearest>EX.air.lzKeepFrom*.45&&(!fallback||nearest>fallback.nearest))
    fallback={...p,nearest,marginal:true};
  }
 }
 return fallback;
};

/* ---- the task -------------------------------------------------------------------------------- */

P.beginExtraction=function(casualty     ,detachment     ,method     ){
 const x=this.extraction;
 const picture=this.extractionPicture(casualty);
 const task     ={
  id:'ex'+(++x.serial),
  casualtyId:casualty.id,
  casualtyName:this.ensurePerson?.(casualty)?.name||casualty.squad||'A casualty',
  detachment:detachment.name,
  method,
  open:true,
  raisedAt:this.time,
  state:'INSERTING',
  team:[],
  entry:{...picture.edge},
  lz:method==='air'?picture.lz:null,
  vehicle:null,
  aircraft:null,
  reach:Math.round(picture.reach),
  clockAt:picture.clock,
  compromised:false,
  contacts:0,
  killed:0,
  losses:0,
  stabilised:false,
  narrative:[],
  result:null
 };
 /* The men. They are the detachment's own operators, put onto the field as real soldiers with
    the detachment's skills, so everything that happens to them afterwards goes through the
    ordinary ballistics, perception and medical model. */
 const roles=['SCOUT','RIFLE','MEDIC','MARKSMAN'];
 const spread=method==='air'?3.4:2.2;
 detachment.operators.filter((op     )=>!(op.outFor>0)&&!op.gone).forEach((op     ,i     )=>{
  const at=this.clearSpotNear(picture.edge,spread*(i+1));
  const unit=this.newInfantry(0,roles[i%roles.length],detachment.name,at);
  unit.covert=true;
  unit.operator={detachment:detachment.name,id:op.id,task:task.id,slot:i};
  unit.rank='OP';
  unit.manual=true;                       // the planner does not have these men
  unit.roe='hold';                        // ...and they do not shoot at what they pass
  unit.posture='crouch';
  unit.isOperator=true;
  unit.nightSight=true;                   // the detachment's goggles (Hunters 4.2)
  /* An operator's skills are the detachment's. people.js made him a person when he was
     spawned; this replaces what that person can do with what this man can do. */
  const person=this.ensurePerson(unit);
  if(person){
   person.name=op.name;
   const CC=globalThis.CinderCampaign;if(CC&&CC.portraitKey)person.portraitKey=CC.portraitKey(op);
   person.skills={...op.skills};
   person.skillsAtStart={...op.skills};
   person.experience='Operator';
   person.detachment=detachment.name;
  }
  /* A man who is riding in is not on the battlefield. Until the door opens he is inside the
     thing carrying him: nobody sees him, nobody shoots at him, and he sees nothing — which is
     the same `alive=false` the simulation uses for everybody who is off the field, with
     `dead` left alone so that the task still counts him as one of its four. And nothing draws
     him: `alive=false` alone is what a body is, and a man riding in a lorry was drawn as a
     corpse on the road under it (Boarding 2.9). */
  if(method!=='foot')this.putAboard(unit,null);
  task.team.push(unit.id);
  op.tasks++;
 });
 detachment.tasks++;
 x.tasks.push(task);

 if(method==='vehicle')task.vehicle=this.callExtractionVehicle(task);
 if(method==='air')task.aircraft=this.launchExtractionAircraft(task);
 /* (One rotor) the team riding in are aboard the aircraft that carries them, so that whatever comes of it comes of them:
    put aboard before it was made, they had no host, and a crash on the way in left them riding a wreck for ever */
 if(method==='air'&&task.aircraft)for(const id of task.team){const u=this.entity(id);if(u&&u.mounted&&!u.aboardHost)u.aboardHost=task.aircraft;}
 if(method==='boat'){task.boatsLeft=EX.boat.boats;task.boat=this.launchExtractionBoat(task,casualty);}

 this.log('RECOVERY',detachment.name+' has the task for '+task.casualtyName+', '+
  task.reach+' m forward, going in '+
  ({foot:'on foot.',vehicle:'by vehicle.',air:'by air.',boat:'by boat, from the sea.'}       )[method]);
 this.commandEvent?.(0,'RECOVERY',detachment.name+', TASK ACCEPTED, '+
  ({foot:'MOVING ON FOOT',vehicle:'MOUNTED',air:'AIRBORNE',boat:'BOATS IN'}       )[method]+', OUT');
 this.narrate(task,detachment.name+' accepted the task. '+
  this.methodReason(method,picture));
 return task;
};

/* Why they chose what they chose, in a sentence, because a decision the player cannot read is
   a decision the player cannot disagree with. */
P.methodReason=function(method     ,p     ){
 const clock=p.clock===Infinity?'He is not bleeding to a clock':
  'About '+Math.round(p.clock)+' seconds of blood left';
 const seen=p.eyes?p.eyes+(p.eyes===1?' man of ours has eyes on him':
  ' of ours have eyes on him'):'nobody can see him';
 if(method==='boat')return clock+'; '+seen+'. Our side of this field is the sea: in by raiding craft through the surf, '+
  'and out the same way when it is called back in.';
 if(method==='air')return clock+'; '+seen+', a landing site '+
  (p.lz?Math.round(dist(p.lz,p.edge))+' m in':'nearby')+
  ' and '+p.overwatch+' known position'+(p.overwatch===1?'':'s')+
  ' overlooking him. Going in by air.';
 if(method==='vehicle')return clock+'; '+seen+', '+Math.round(p.reach)+
  ' m of ground that will take a vehicle and '+p.nearRoute+
  ' known contact'+(p.nearRoute===1?'':'s')+' near the route. Driving in.';
 return clock+'; '+seen+', '+p.nearRoute+' known contact'+(p.nearRoute===1?'':'s')+
  ' near the route and '+
  (!p.lz?'nowhere to land':p.lz.marginal?'only a landing site with people beside it':
   'a landing site they will not use blind')+'. Walking in.';
};

P.narrate=function(task     ,line     ){
 task.narrative.unshift({at:Math.round(this.time),line});
 if(task.narrative.length>14)task.narrative.pop();
};

/* Somewhere to kneel beside him, on roughly the bearing asked for and on ground a man can
   actually stand on. A fixed bearing at a fixed radius puts the man who is supposed to be
   doing the medicine inside a wall about as often as a casualty falls beside one, and a
   target inside a wall is a man pressed against it for the rest of the task. */
P.spotBeside=function(at     ,bearing     ,want     ){
 /* Inwards before outwards. Searching only outwards left the man who is supposed to be doing
    the medicine six metres from the casualty whenever the ground immediately round him was
    tight — against a wall, in a doorway, in a courtyard — and six metres is not treating
    anybody. The ground the casualty is lying on is by definition ground a man can be on, so
    the innermost ring is nearly on top of him, which is where somebody working on him is. */
 const rings=[want,want*.55,.7,want+1.5,want+3,want+4.5];
 for(const radius of rings){
  for(let turn=0;turn<8;turn++){
   const a=bearing+(turn%2?1:-1)*Math.ceil(turn/2)*(Math.PI/5);
   const p={x:clamp(at.x+CinderDMath.cos(a)*radius,3,this.map.w-3),
            y:clamp(at.y+CinderDMath.sin(a)*radius,3,this.map.h-3)};
   if(!this.blocked(p.x,p.y,.34))return p;
  }
 }
 return{x:clamp(at.x,3,this.map.w-3),y:clamp(at.y,3,this.map.h-3)};
};

P.clearSpotNear=function(p     ,offset     ){
 for(let r=0;r<14;r++){
  const a=r*1.7,d=offset+r*1.6;
  const q={x:clamp(p.x+CinderDMath.cos(a)*d,3,this.map.w-3),y:clamp(p.y+CinderDMath.sin(a)*d,3,this.map.h-3)};
  if(!this.blocked(q.x,q.y,.4))return q;
 }
 return{x:clamp(p.x,3,this.map.w-3),y:clamp(p.y,3,this.map.h-3)};
};

/* ---- concealment ------------------------------------------------------------------------------

   The whole of the stealth model, and it is deliberately one hook. The perception layer builds
   a certainty per observer per target and calls it seen at 0.9; a covert man makes that
   certainty leak away every time it is accumulated, by an amount that comes off his own
   fieldcraft and off how low he is carrying himself. He is never invisible — the floor sees to
   that — and the moment he fires, `exposed` is set and he is an ordinary man for the rest of
   the task. */
P.concealmentOf=function(u     ){
 if(!u.covert||u.exposed)return 0;
 const person=this.ensurePerson?.(u);
 const craft=person?.skills?.fieldcraft??.7;
 const low=u.posture==='prone'?1.25:u.posture==='crouch'?1:.72;
 const moving=(u.path&&u.path.length)?.78:1.15;
 return clamp(EX.concealment*craft*low*moving,EX.concealFloor,EX.concealMax);
};

/* The covert men on the field, once a tick. Walking every observer's whole contact list and
   looking each id up in the unit array was an O(observers x contacts x units) scan inside the
   hottest loop in the simulation; there are never more than a handful of covert men, so the
   loop runs over them instead and the lookup disappears. */
P.covertUnits=function(){
 const cache=this._covertCache||(this._covertCache={tick:-1,tasks:-1,list:[]});
 /* The hunters' men are covert too (hunters.js): counting only the casualty tasks meant a hunt on a field with no
    casualty task running was fought with the concealment model off, and every team was seen walking in. */
 /* ...and so are a detachment's men on a night task (deep-tasks.js) or on the Wing's ground (wing-exercises.js),
    which say so in `covertWork`. */
 const tasks=(this.extraction?this.extraction.tasks.length:0)+(this.hunt?this.hunt.tasks.length:0)+(this.covertWork||0);
 /* Keyed on the task count as well as the tick. A task raised part-way through a frame put
    four covert men on the field after this had already answered "none" for that tick, and the
    cache went on saying none until the next one — so the first frame of every insertion was
    fought with the concealment model switched off. `exposed` men are left in the list on
    purpose: `concealmentOf` returns nought for them, so a man compromised mid-tick stops being
    concealed immediately without this having to be rebuilt. */
 if(cache.tick===this.tick&&cache.tasks===tasks)return cache.list;
 cache.tick=this.tick;cache.tasks=tasks;
 cache.list=tasks?this.units.filter((u     )=>u.covert&&u.alive&&!u.editorRemoved):[];
 return cache.list;
};

/* What leaks away is what this look added, not what the observer already held (The Wing 4.8). The leak used to
   be taken off his whole certainty after each look, and a look that saw him clearly had already filled it to
   the top: so however long and however close anybody looked, certainty about a covert man never rose above
   one less the leak — 0.64 for a man lying still with average fieldcraft — and never reached the 0.9 at which
   he is seen. Every operator with fieldcraft over about 0.42 could not be seen at all until he fired, which is
   invisibility with a floor nobody could reach. Taken off the gain, concealment is how slowly he is made out:
   a lot slower lying still in the shadow of a hedge, a little slower walking upright, and never not at all. */
P.perceive=function(u     ){
 const covert=this.covertUnits();
 /* Concealment is against the other side. Until The line 7.31 only our own men were ever covert, and this asked
    whether the observer was theirs (team !== 0); a covert party of either side (the line's sneaking men) is hidden
    from the men of the other, which for every covert man before it is the same question. */
 let foes=false;
 if(u&&covert.length)for(const v of covert)if(v.team!==u.team){foes=true;break;}
 let was=null;
 if(foes){u.spotted??={};was=new Map();for(const v of covert)if(v.team!==u.team)was.set(v.id,u.spotted[v.id]||0);}
 basePerceive.call(this,u);
 if(!foes||!u.spotted)return;
 let dropped=false;
 for(const v of covert){
  if(v===u||v.team===u.team||u.spotted[v.id]===undefined)continue;
  const leak=this.concealmentOf(v);
  if(leak<=0)continue;
  const before=was?was.get(v.id)||0:0,now=u.spotted[v.id];
  if(now>before)u.spotted[v.id]=clamp(before+(now-before)*(1-leak),0,1);
  if(u.spotted[v.id]<.9&&(u.seen||[]).includes(v.id))dropped=true;
 }
 if(!dropped)return;
 const lost=new Set(covert.filter((v     )=>(u.spotted[v.id]||0)<.9).map((v     )=>v.id));
 u.seen=(u.seen||[]).filter((id     )=>!lost.has(id));
 /* A memory of a contact that is no longer held is a memory of where somebody was, and it
    ages out on its own. What must not survive is an aim point on a man nobody can see. */
 if(u.memory&&lost.has(u.memory.id))u.aimTarget=null;
};

/* ---- moving like somebody who does not want to be seen ------------------------------------- */

/* Is anybody looking at the ground he is on? Not "can he be shot", which is a different and
   later question — this is the thing that decides whether he moves at all. */
/* Is anybody looking at the ground he is on?

   Throttled per man, because this is a line-of-sight sweep over every hostile on the field and
   four men asking it thirty times a second is a hundred and fifty ray casts a frame for an
   answer that cannot meaningfully change in a third of a second. That was ten milliseconds a
   frame, which is most of the budget, to re-derive the same number. */
P.observedFrom=function(u     ,range     ){
 if(u._obsAt!==undefined&&this.time<u._obsAt)return u._obsN||0;
 u._obsAt=this.time+.3;
 let n=0;
 for(const v of this.units){
  if(!v.alive||v.team===0||v.zombie||v.editorRemoved||v.pw)continue;
  if(dist(v,u)>(range||140))continue;
  if(this.sight(v,u))n++;
 }
 for(const v of this.vehicles||[]){
  if(!v.alive||v.team===0||v.knockedOut)continue;
  if(dist(v,u)<(range||140)&&this.sight(v,u))n++;
 }
 u._obsN=n;
 return n;
};

/* One operator, one tick. He is not in the ordinary planner — `manual` keeps the tactical
   layer off him — so this is the only thing that moves him. */
P.stepOperator=function(u     ,target     ,dt     ,opt     ){
 opt=opt||{};
 const watched=this.observedFrom(u,150);
 const hurried=opt.hurry||u.exposed;
 /* With the infected on him he does not stalk or go to ground: he stands, and if one is close he stops and
    kills it before he takes another step (Hunters 4.2). */
 if(u.infectedNear&&!(OP.on===true&&u._opGo)){u.posture='stand';u.path=[];u.intent='Killing the infected closing on him';return false;}
 if(u.infectedNear)u.intent=u._opGo.say;
 const infected=u.roe==='free'&&u.aimTarget!=null&&this.entity(u.aimTarget)?.zombie;
 /* Posture follows the ground rather than the order: a man crossing open ground with somebody
    looking at it goes down, and a man behind a wall with nobody looking gets up and moves. */
 u.posture=hurried||infected?'stand':opt.crawl?'prone':watched?(watched>1?'prone':'crouch'):'crouch';
 /* Bounds. He runs, he stops, he looks, he runs. Without this an operator crosses two hundred
    metres in one unbroken line, which is the single most visible thing a man can do. */
 if(!hurried&&!infected&&watched){
  if(this.time>(u.boundUntil||0)){
   u.boundMoving=!u.boundMoving;
   const band=u.boundMoving?EX.boundSeconds:EX.boundDown;
   u.boundUntil=this.time+band[0]+this.random()*(band[1]-band[0]);
  }
  if(!u.boundMoving){u.path=[];u.intent='Down, watching';return false;}
 }
 /* Seeing somebody before they see you is the whole of what this team is for, and what it is
    for is not shooting him — it is going round him. A contact inside the avoidance radius that
    has not yet compromised the task throws the route away and puts the man down while a new
    one is worked out, which is the thing the ordinary planner never does. */
 if(!hurried&&this.time>(u.reactAt||0)){
  u.reactAt=this.time+1.1;
  const near=(u.seen||[]).map((id     )=>this.entity(id))
   .filter((v     )=>v&&v.alive&&!v.zombie&&dist(v,u)<EX.avoid);
  /* Going firm is for the approach, not for the last thirty metres: a man who stops every time
     he sees somebody, within sight of the casualty he was sent for, never reaches him. */
  if(near.length&&!u.exposed&&dist(u,target)>EX.commitWithin){
   /* A new way round at most every few seconds (The Wing 4.8): working one out every time he looked up, with
      forty of them in sight on a night task, cost fifty milliseconds a step — the battle ran at a twentieth
      of real time. He still goes down at once. */
   if(this.time-(u.contactRouteAt??-99)>=EX.contactReroute){u.routeAt=0;u.contactRouteAt=this.time;}
   u.posture='prone';
   u.intent='Contact seen: going round';
   if(!u.wentFirm){u.wentFirm=this.time;u.path=[];return false;}
  }else u.wentFirm=0;
 }
 /* A man with somebody on his shoulders or at the end of his arms moves at the carry's pace, whatever the
    hurry: the medical model's own fractions of a walk. */
 const carrying=u.dragging!=null||opt.carrying;
 const carry=carrying?(S.medicalModel?.evac?.[u.dragging!=null?({drag:'dragSpeed',fireman:'carrySpeed',pair:'pairSpeed',support:'supportSpeed'}       )[u.carryMethod]||'dragSpeed':'carrySpeed']??.5):1;
 /* Nobody sprints with a man on his shoulders: a carry goes at its fraction of a walk, hurried or not
    (about 0.85 m/s over the shoulders, 0.5 dragging). */
 const pace=carrying?(watched&&!hurried?EX.stalkPace:EX.pace)*carry:hurried?EX.sprintPace:opt.crawl?EX.crawlPace:watched?EX.stalkPace:EX.pace;
 const d=dist(u,target);
 /* `arrive` is how close counts as there. Boarding wants a man at the door, not near it: a man stopped at
    1.4 m by this and asked for 1.1 m by the door stood "moving to the door" until the aircraft gave up on
    him (Factions 4.3). */
 if(d<(opt.arrive??1.4))return true;
 /* Route. Recomputed rarely, because a path recomputed every frame is a man who walks into
    every wall he is trying to go round. */
 if(((!u.path||!u.path.length)&&this.time>=(u.noRouteUntil||0))||this.time>(u.routeAt||0)||
    dist(u.routeFor||{x:1e5,y:1e5},target)>6){
  /* A route is expensive — an A* over the whole map — and the thing it is routing to does not
     move, so it is worth recomputing about as often as the ground changes rather than as often
     as the man does. Contact throws it away immediately; nothing else needs to. */
  u.routeAt=this.time+EX.reroute;
  u.routeFor={x:target.x,y:target.y};
  const goal=d>EX.planReach?{x:u.x+(target.x-u.x)*EX.planReach/d,y:u.y+(target.y-u.y)*EX.planReach/d}:target;
  u.path=this.coveredStretch(u,goal,target);
  u.noRouteUntil=u.path.length?0:this.time+EX.noRoute;
 }
 /* No route at all — the pathfinder could not join the two points, which happens when the
    man or the point he is going to is inside something. He walks at it and goes round what is
    in front of him, which is what a person does and costs nothing. Asking the pathfinder again
    every frame is what it must not do: that is an A* over the whole map thirty times a second
    per man, and it was seventy per cent of the frame. */
 const next=u.path[0];
 if(!next)return this.nudgeToward(u,target,pace*dt);
 const step=Math.min(dist(u,next),pace*dt);
 const bearing=CinderDMath.atan2(next.y-u.y,next.x-u.x);
 const nx=u.x+CinderDMath.cos(bearing)*step,ny=u.y+CinderDMath.sin(bearing)*step;
 if(!this.blocked(nx,ny,.3)){u.x=nx;u.y=ny;u.angle=bearing;u.stuck=0;}
 else{
  /* A step into something is a step to go round, not a reason to throw the waypoint away.
     Discarding it on contact consumed the whole route in a handful of frames — each shifted
     point putting the next one further through the same wall — and left the man pressed
     against it with nothing to follow, four metres short of the casualty, until the task
     timed out. He slides along the obstruction instead, and only gives up on the waypoint
     after he has failed at it for a while, which is also when a new route is worth asking
     for. */
  let slid=false;
  for(const sign of [1,-1]){
   const side=bearing+sign*Math.PI/2;
   const ax=u.x+CinderDMath.cos(side)*step*1.3,ay=u.y+CinderDMath.sin(side)*step*1.3;
   if(this.blocked(ax,ay,.3))continue;
   u.x=ax;u.y=ay;u.angle=side;slid=true;break;
  }
  u.stuck=(u.stuck||0)+1;
  if(!slid||u.stuck>20){u.path.shift();u.stuck=0;u.routeAt=0;}
 }
 if(dist(u,next)<.9)u.path.shift();
 return false;
};

/* Straight at it, round whatever is in the way. */
P.nudgeToward=function(u     ,target     ,step     ){
 const d=dist(u,target);
 if(d<1.2)return true;
 const bearing=CinderDMath.atan2(target.y-u.y,target.x-u.x);
 const nx=u.x+CinderDMath.cos(bearing)*step,ny=u.y+CinderDMath.sin(bearing)*step;
 if(!this.blocked(nx,ny,.3)){u.x=nx;u.y=ny;u.angle=bearing;return false;}
 for(const sign of [1,-1]){
  const side=bearing+sign*Math.PI/2;
  const ax=u.x+CinderDMath.cos(side)*step*1.5,ay=u.y+CinderDMath.sin(side)*step*1.5;
  if(!this.blocked(ax,ay,.3)){u.x=ax;u.y=ay;u.angle=side;return false;}
 }
 return false;
};

/* A route chosen for what can see it as well as for its length. The pathfinder gives the
   short way; this walks that route and pulls each leg towards whatever cover is beside it,
   which is the difference between crossing a street and crossing a street along the wall. */
P.coveredRoute=function(u     ,target     ){return this.coveredStretch(u,target,target);};
/* ...and the same for one stretch of a longer way: routed to `target`, the end of the stretch, and committed
   only near `final`, the end of the whole way (The Wing 4.8). */
P.coveredStretch=function(u     ,target     ,final     ){
 const route=this.pathTo(u,target);
 if(!route.length)return route;
 /* The nearest few of what is known: the far ones cost nothing a crawl round this stretch can change. */
 const known=this.knownHostiles(0).slice().sort((a     ,b     )=>dist(a,u)-dist(b,u)).slice(0,EX.routeAgainst);
 if(!known.length)return route;
 /* Only the near end is worth refining. The far end of a two-hundred-metre route will be
    recomputed four times before he gets to it, and scoring every point of it against every
    known contact is the most expensive thing this file can be made to do. */
 const refine=Math.min(route.length,EX.refinePoints);
 for(let i=0;i<refine;i++){
  const p=route[i];
  /* ...and the last stretch onto him is COMMITTED. Exposure shapes the route; it does not get
     to argue with the destination. A casualty lying near the people who put him there sits in
     the middle of the avoidance radius, so scoring the final approach the same way as the rest
     pushed every waypoint back out again — the team closed to twenty metres and then circled
     him for eight minutes, re-routing away from the man they had been sent for, until the task
     timed out. Inside this radius he goes to him. */
  if(dist(p,final)<EX.commitWithin)break;
  let best=p,score=this.exposureAt(p,known);
  for(const reach of [4,8])for(let a=0;a<8;a++){
   const angle=a/8*Math.PI*2;
   const q={x:clamp(p.x+CinderDMath.cos(angle)*reach,2,this.map.w-2),
            y:clamp(p.y+CinderDMath.sin(angle)*reach,2,this.map.h-2)};
   if(this.blocked(q.x,q.y,.35))continue;
   /* A detour has to be worth taking, and a longer one has to be worth more. */
   const s=this.exposureAt(q,known)+reach*.09;
   if(s<score){score=s;best=q;}
  }
  route[i]=best;
 }
 return route;
};

/* What a point costs. Two separate things, and they are not the same thing: being SEEN from a
   position, which is what decides whether anybody starts shooting, and being NEAR one, which is
   what decides whether going round is even possible. A man behind a wall forty metres from a
   section is unseen and is still somewhere no sensible person walks. */
P.exposureAt=function(p     ,known     ){
 let n=0;
 const at={x:p.x,y:p.y,posture:'crouch'};
 for(const v of known){
  const d=dist(v,p);
  if(d>EX.avoid)continue;
  n+=clamp(1-d/EX.avoid,0,1)*EX.proximityWeight;
  if(d<=130&&this.sight(at,v))n+=clamp(3-d/80,.4,3);
 }
 return n;
};

/* ---- the task, running ------------------------------------------------------------------------ */

P.updateExtraction=function(dt     ){
 const x=this.extraction;
 if(!x||!x.tasks.length)return;
 for(const task of x.tasks){
  if(!task.open)continue;
  this.stepExtraction(task,dt);
 }
};

P.stepExtraction=function(task     ,dt     ){
 const casualty=this.entity(task.casualtyId);
 const team=task.team.map((id     )=>this.entity(id)).filter(Boolean);
 /* Everybody still on the task: on the ground, or aboard whatever is carrying them in. A man
    who has been hit is neither. */
 const up=team.filter((u     )=>u&&!u.dead&&!u.incapacitated&&!u.extractedOff);
 const onFoot=up.filter((u     )=>u.alive&&!u.mounted);
 const detachment=this.extractionDetachments().find((d     )=>d.name===task.detachment);
 /* Carry home 7.130: the task's end has been reached, and they are carrying their own out before it is over. */
 if(task.state==='HOMEWARD')return this.extractionHomewardStep(task,onFoot,dt);

 /* Ends that are not the task's own doing. */
 if(!casualty){this.closeTask(task,'DIED','He is gone from the field.');return;}
 /* Reckoning 6.7.2: turned. He is dead to the infection's rule (zTurn), and one of them stands where he was: there is no
    body to bring home, and his own detachment must not go on carrying "him" while he walks about (traced: 167 s). A bug
    fix as much as a model, so it holds with either of the edition's switches on. */
 if(casualty.turned&&(OP.on===true||S.reckonModel&&S.reckonModel.on===true)){
  OP.stats.turned++;
  this.closeTask(task,'TURNED','He turned in their hands: there is nothing to bring home.');
  this.log('RECOVERY',task.casualtyName+' has turned. '+task.detachment+' breaks off: there is nothing to bring home.');
  return;
 }
 /* Dead. Men who have got to him, and are not under the kind of fire that would cost another man to do it,
    bring him home (Hunters 4.2): a body recovered is a man buried by his own people and a family told, and
    detachments do it. Otherwise they leave him, which is what the record says. */
 if(casualty.dead&&!task.bringingHome){
  if(this.mayBringHome(task,up,casualty)){
   task.bringingHome=true;
   if(task.state==='MOVING'||task.state==='STABILISING'){task.state='CARRYING';const m=this.extractionMedic(task,up,casualty);if(m)m.treating=null;}
   this.narrate(task,'He has died. Bringing him home.');
   this.log('RECOVERY',task.casualtyName+' has died. '+task.detachment+' is bringing his body out.');
  }else{
   this.closeTask(task,'DIED',task.state==='MOVING'?'They did not reach him in time.':'He died, and under that fire they could not bring him.');return;
  }
 }
 if(task.bringingHome&&task.state==='CARRYING'&&this.heavyFireOn(up)>=3){
  this.closeTask(task,'DIED','Under heavy fire carrying his body: they had to leave him.');return;
 }
 const carrying=task.state==='CARRYING'||task.state==='EXTRACTING'||task.state==='WITHDRAWING';
 /* Reckoning 6.7.2: among the infected the senior man on his feet reckons whether it can still be done (reckon.js
    P.rkTaskReckon); the fixed time and the half lost give way to that, and the aircraft's time on station is the only
    clock left. */
 const RKT=S.reckonModel&&S.reckonModel.on===true&&this.rkTaskReckon&&(this.infectedFoe?this.infectedFoe():this.outbreak||this.mode==='survival');
 if(RKT){
  const v=this.rkTaskReckon(task,up,casualty,carrying);
  if(v){this.closeTask(task,'ABORTED',v);return;}
 }
 const limit=carrying||RKT?EX.carryGiveUp:EX.giveUpAfter;
 if(this.time-task.raisedAt>limit){
  this.closeTask(task,'ABORTED',carrying
   ?'Still carrying him with nowhere to take him. The task was broken off.'
   :'Too long getting to him. The task was broken off.');
  return;
 }
 if(!RKT&&up.length<Math.ceil(team.length*EX.abortLosses)&&!carrying){
  this.closeTask(task,'ABORTED',task.detachment+' has lost half its number and broken contact.');
  return;
 }
 /* ...and carrying or not, a task with nobody of the team left on his feet is over: the carry party was shot
    down round him, and nothing was ever going to move him again (The Wing 4.8 — it stayed open, "carrying",
    with four men dead or down, until the battle ended). */
 if(!up.length&&task.state!=='INSERTING'){
  this.closeTask(task,'ABORTED','Nobody of '+task.detachment+' is left on his feet.');
  return;
 }

 /* Contact. Anything close enough to be in the way is dealt with; anything else is walked
    round. This is the only thing that makes them shoot. */
 this.operatorContact(task,onFoot);

 /* One of their own down: whoever is with him is with him, and the task goes on with the rest
    (Factions 4.3). */
 const withFallen=task.state==='INSERTING'?new Set():this.extractionOwnDown(task,onFoot,casualty,dt);
 task.withFallenIds=[...withFallen].map(u=>u.id);
 const free=withFallen.size?onFoot.filter((u     )=>!withFallen.has(u)):onFoot;

 /* Only men on the ground move and work; a man still inside the vehicle or the aircraft waits for his
    turn at the door (Boarding 2.9), and the ones already aboard for the way out stay aboard. */
 switch(task.state){
  case 'INSERTING':  return this.extractionInsert(task,up,casualty,dt);
  case 'MOVING':     return this.extractionApproach(task,free.length?free:onFoot,casualty,dt);
  case 'STABILISING':return this.extractionStabilise(task,free.length?free:onFoot,casualty,dt);
  case 'CARRYING':   return this.extractionCarry(task,free.length?free:onFoot,casualty,dt);
  case 'EXTRACTING': return this.extractionLift(task,up,casualty,dt,detachment);
  case 'WITHDRAWING':return this.extractionWithdraw(task,up,casualty,dt,detachment);
 }
};

/* ---- aboard, and off (Boarding 2.9) ------------------------------------------------------------

   A man inside the vehicle or the aircraft is not on the battlefield: nobody sees him, shoots at him
   or draws him. He is put on the ground at a door and taken off it at one, by boarding.js, one at a
   time — never the whole team at once. */
P.putAboard=function(u     ,host     ){
 u.alive=false;u.mounted=true;u.editorRemoved=true;u.path=[];u.goal=null;
 u.aboardHost=host||null;
 if(host){u.x=host.x;u.y=host.y;CinderSim.menMoved();}
 u.intent=host?'Aboard':'Mounted';
 return u;
};
P.letOff=function(u     ,host     ){
 if(!u||u.dead)return null;
 u.mounted=false;u.editorRemoved=false;u.aboardHost=null;u.z=0;
 if(u.incapacitated){u.alive=false;return u;}
 u.alive=true;u.posture='crouch';u.path=[];
 return u;
};
/* What is carrying the team out, if it can: the vehicle while it runs, the aircraft while it flies. */
P.extractionHost=function(task     ){
 if(task.method==='vehicle'){const v=task.vehicle;return v&&v.hp>0&&!v.burnedOut&&!v.departed?v:null;}
 if(task.method==='air'){const a=task.aircraft;return a&&a.state!=='GONE'&&a.state!=='HIT'?a:null;}
 if(task.method==='boat'){const b=task.boat;return b&&!['SUNK','GONE','DEPARTING'].includes(b.state)?b:null;}
 return null;
};
/* One man onto the vehicle or aircraft: to the door he will be through soonest, his turn at it, and
   aboard. Returns true once he is. */
P.boardTeamMan=function(host     ,u     ,dt     ,hurry     ){
 if(u.mounted)return true;
 if(u.boardingUntil!=null){
  u.path=[];u.posture='crouch';u.intent='Getting in';
  if(this.time<u.boardingUntil)return false;
  u.boardingUntil=null;
  this.putAboard(u,host);
  return true;
 }
 const door=this.boardingDoorFor?this.boardingDoorFor(host,u):{i:0,x:host.x,y:host.y};
 if(dist(u,door)>1.1){this.stepOperator(u,door,dt,{hurry,arrive:.8});u.intent='Moving to the door';return false;}
 const until=this.claimDoor?this.claimDoor(host,u,door):this.time+1.5;
 if(until==null){
  const wait=this.stackBeside?this.stackBeside(host,door,u):door;
  if(dist(u,wait)>.8)this.stepOperator(u,wait,dt,{hurry});
  u.posture='crouch';u.intent='Waiting his turn at the door';
  return false;
 }
 u.boardingUntil=until;u.path=[];
 return false;
};
/* Everybody aboard a host that is out of action gets out of it — through its doors, one at a time —
   and he is lifted out with them. */
P.everybodyOut=function(task     ,host     ,reason     ){
 const aboard=this.units.filter((u     )=>u.aboardHost===host&&!u.dead);
 if(!aboard.length)return 0;
 this.queueEgress(host,aboard.map((u     )=>({unitId:u.id,casualty:!!u.incapacitated,intent:reason,
  out:()=>this.letOff(u,host)})),{reason});
 return aboard.length;
};

/* Getting onto the ground. On foot they are already on it. Mounted, they ride until the vehicle stops
   and then get out of the back of it one at a time; by air, out of the doors in the hover, and the
   aircraft does not lift until the last of them is clear. The first man out starts moving; the rest
   come out behind him. */
P.extractionInsert=function(task     ,up     ,casualty     ,dt     ){
 const host=task.method==='vehicle'?task.vehicle:task.method==='air'?task.aircraft:task.method==='boat'?task.boat:null;
 const aboard=up.filter((u     )=>u.mounted);
 if(host&&aboard.length){
  const alive=task.method==='vehicle'?host.hp>0&&!host.burnedOut:task.method==='boat'?host.state!=='SUNK'&&host.state!=='GONE':host.state!=='GONE'&&host.state!=='HIT';
  const there=task.method==='vehicle'?(host.arrived||!alive):task.method==='boat'?host.state==='BEACHED':host.state==='DOWN';
  if(!there){
   for(const u of aboard){u.x=host.x;u.y=host.y;u.intent=task.method==='air'?'Aboard, inbound':'Mounted, going forward';}CinderSim.menMoved();
   return;
  }
  if(!task.dismounting){
   task.dismounting=true;
   this.queueEgress(host,aboard.map((u     )=>({unitId:u.id,intent:'Out and moving',out:()=>this.letOff(u,host)})),
    {reason:task.method==='air'?'Out of the aircraft':'Out of the back'});
   this.narrate(task,task.method==='air'?'Down at the landing site. Out of the doors, one at a time.':
    task.method==='boat'?'The bow is on the bottom in the surf. Over the side into the water, one at a time.':
    'At the drop-off. Out over the tailgate, one at a time.');
  }
  if(up.some((u     )=>u.alive&&!u.mounted))task.state='MOVING';
  return;
 }
 task.state='MOVING';
 this.narrate(task,'On the ground and moving.');
};

/* The approach. Everybody on the ground heads for the casualty, spread out, moving for concealment. */
P.extractionApproach=function(task     ,up     ,casualty     ,dt     ){
 up.forEach((u     ,i     )=>{
  /* They do not all walk to the same square metre. One goes to him; the others take the
     ground around him, because the men who are not doing the medicine are covering it. */
  const angle=i/Math.max(1,up.length)*Math.PI*2;
  const stand=i===0?2.1:6.5;
  const to=this.spotBeside(casualty,angle,stand);
  this.stepOperator(u,to,dt);
  u.intent=i===0?'Moving to the casualty':'Covering the recovery';
 });
 /* Whoever gets to him first does the work. Waiting for one particular man to arrive meant a
    team standing around a casualty none of them was allowed to treat because the one who had
    been given the job was held up on the far side of a wall. */
 const onHim=up.find((u     )=>dist(u,casualty)<3.2);
 if(onHim){
  task.medicId=onHim.id;
  task.state='STABILISING';
  task.stabiliseAt=this.time;
  this.narrate(task,'On him. Working.');
  this.log('RECOVERY',task.detachment+' is on '+task.casualtyName+'.');
 }
};

/* The man doing the work: the one who got to him, while he can; otherwise whoever of them is nearest. */
P.extractionMedic=function(task     ,up     ,casualty     ){
 const named=up.find((u     )=>u.id===task.medicId);
 if(named)return named;
 const near=up.slice().sort((a     ,b     )=>dist(a,casualty)-dist(b,casualty))[0]||null;
 if(near)task.medicId=near.id;
 return near;
};

/* The medicine. The same four tiers the rest of the model uses, applied by the man who came to
   do it, and it is the reason he arrives at the hospital as something other than a body. */
P.extractionStabilise=function(task     ,up     ,casualty     ,dt     ){
 const medic=this.extractionMedic(task,up,casualty);
 if(!medic)return;
 if(casualty.dead){medic.treating=null;task.state='CARRYING';return;}
 /* He has to be at him to work on him. */
 if(dist(medic,casualty)>3.2){this.stepOperator(medic,this.spotBeside(casualty,0,1.4),dt);medic.intent='Moving to the casualty';return;}
 medic.path=[];
 medic.posture='crouch';
 medic.intent='Working on '+task.casualtyName;
 medic.treating=casualty.id;
 /* (Reckoning 6.7.2: with the team pushing on, a medic came to this with no care of his own in hand, and medical.js's
    think, which finishes a man's care when its time is up, found a care with no kind and threw. The work is this, and it
    ends when this says.) */
 if(OP.on===true){medic.treatTier=medic.treatTier||'medic';medic.treatUntil=Math.max(medic.treatUntil||0,task.stabiliseAt+EX.stabiliseFor*(this.handlingFactor?.(medic)||1));}
 for(const u of up)if(u!==medic){u.path=[];u.posture='prone';u.intent='Covering';}
 if(this.time-task.stabiliseAt<EX.stabiliseFor*(this.handlingFactor?.(medic)||1))return;
 medic.treating=null;
 /* Tourniquet on a limb, packing everywhere else, and it is the best tier a man with his
    hands on the wound can manage. */
 for(const wound of casualty.wounds||[]){
  if((wound.control||0)>=1)continue;
  const limb=wound.region==='arms'||wound.region==='legs';
  this.applyCare?.(casualty,limb&&wound.vessel==='arterial'?'tourniquet':'medic',wound);
 }
 this.refreshBleeding?.(casualty);
 casualty.stabilised=true;
 task.stabilised=true;
 if(this.casualtyStats)this.casualtyStats.treated=(this.casualtyStats.treated||0)+1;
 task.state='CARRYING';
 this.narrate(task,'Stabilised. Picking him up.');
 this.log('RECOVERY',task.casualtyName+' is stabilised. '+task.detachment+' is lifting him.');
};

/* Where he is being carried to: the aircraft's landing site, the vehicle's tailgate, or on foot the
   edge of the field itself — our own ground starts off the map, not six metres short of its edge. */
P.extractionPoint=function(task     ){
 /* For air it is the landing site, not the aircraft: the aircraft is at two thousand feet
    going round in a circle and will not be at the pickup until somebody calls it in. */
 if(task.method==='air'&&task.lz)return{x:task.lz.x,y:task.lz.y};
 /* By sea it is the water's edge where the boat will come in for them. */
 if(task.method==='boat'){const q=task.pickup||this.boatPickup(task,this.entity(task.casualtyId));return{x:q.x,y:q.y};}
 const v=task.method==='vehicle'?this.extractionHost(task):null;
 if(v){
  const c=this.entity(task.casualtyId)||v;
  const doors=this.boardingDoors?this.boardingDoors(v):[{x:v.x,y:v.y}];
  const d=doors.slice().sort((a     ,b     )=>dist(a,c)-dist(b,c))[0];
  return{x:d.x,y:d.y};
 }
 return this.extractionExit(task);
};
/* The way off the field on foot: straight out at our own edge, level with where they came in. */
P.extractionExit=function(task     ,from     ){
 if(this.extractionSeaward()){const y=clamp((from||task.entry||{y:this.map.h/2}).y,4,this.map.h-4);return{x:this.shoreLine(y)-1.2,y};}
 const e=task.entry||this.extractionEdge();
 const west=e.x<this.map.w/2;
 return{x:west?1.2:this.map.w-1.2,y:clamp((from||e).y,3,this.map.h-3)};
};

P.extractionCarry=function(task     ,up     ,casualty     ,dt     ){
 const bearer=this.extractionMedic(task,up,casualty);
 if(!bearer)return;
 /* By sea: where along the water's edge they will be taken off, chosen once, as they pick him up. */
 if(task.method==='boat'&&!task.pickup)task.pickup=this.boatPickup(task,casualty);
 const to=this.extractionPoint(task);
 /* The carry itself goes through the ordinary medical model: the same methods, the same
    speeds, the same reasons to put him down. The override points the bearer at the aircraft
    rather than at an aid post, which is what `aidPostOverride` is for. */
 if(casualty.dead){task.manualCarry=true;casualty.laidOut=null;}
 else if(bearer.dragging==null||bearer.dragging===undefined){
  bearer.aidPostOverride={x:to.x,y:to.y};
  if(!this.beginDrag?.(bearer,casualty)){
   /* Nowhere to take him by the ordinary route — carry him by hand, which this file can do
      because it is already moving these men itself. */
   task.manualCarry=true;
  }
 }else if(bearer.aidPostOverride&&dist(bearer.aidPostOverride,to)>2)bearer.aidPostOverride={x:to.x,y:to.y};
 /* The carry is the medical model's (its methods, its speeds, the time it takes to get him up), but its
    route is kept here. An operator's thinking is this file's, so nothing else re-routes him, and anything
    that cleared his route — a burst nearby putting him flat, a contact — left him standing with the man on
    his shoulders and the aircraft waiting in the hover, for good (Factions 4.3). */
 if(!task.manualCarry&&bearer.dragging===casualty.id&&this.time>=(bearer.downUntil||0)&&this.time>=(bearer.stunUntil||0))
  this.continueDrag?.(bearer);
 if(task.manualCarry){
  casualty.x=bearer.x-CinderDMath.cos(bearer.angle||0)*.8;
  casualty.y=bearer.y-CinderDMath.sin(bearer.angle||0)*.8;
  casualty.carriedBy=bearer.id;
 }
 /* The man on the other end of a two-man carry is in the carry, not covering it. */
 const escorts=up.filter((u     )=>u!==bearer&&u.carryingFor!==bearer.id);
 escorts.forEach((u     ,i     )=>{
  const angle=(i+1)/Math.max(1,escorts.length+1)*Math.PI*2;
  this.stepOperator(u,this.spotBeside(bearer,angle,5),dt,{hurry:task.compromised||OP.on===true&&!!task.fightingInfected});
  u.intent='Covering the carry';
 });
 if(task.manualCarry)this.stepOperator(bearer,to,dt,{hurry:true,carrying:true});
 bearer.intent='Carrying '+task.casualtyName+' out';
 /* How fast the carry is actually going, measured, not assumed: a drag under fire and a two-man carry in
    dead ground differ by three times. */
 const c=task.carryPace??(task.carryPace={x:casualty.x,y:casualty.y,t:this.time,v:.5});
 if(this.time-c.t>=2){c.v=c.v*.5+dist(c,casualty)/(this.time-c.t)*.5;c.x=casualty.x;c.y=casualty.y;c.t=this.time;}
 /* Call it in so that it arrives as they do. Called at a fixed distance it came in to hover over an open
    landing site for two minutes while a man was dragged the last seventy metres to it, being shot at the
    whole time. */
 const air=task.aircraft;
 if(task.method==='air'&&air&&!air.returning&&this.time>=(air.comeBackAfter||0)){
  const eta=dist(casualty,to)/Math.max(.15,c.v);
  /* (One fleet 7.194) how long its own type takes to come back and down: its cruise and its sink */
  const R=this.rotorById?this.rotorById(air.rotor):null,T=R?R.type:{cruise:41,sink:6};
  const back=dist(air,air.lz)/T.cruise+Math.max(0,air.z||0)/T.sink;
  if(eta<=back+8){
   air.returning=true;
   if(air.state==='ORBIT')air.state='RETURNING';
   this.narrate(task,'Aircraft called in for the pickup.');
  }
 }
 if(task.method==='boat'&&task.boat&&!task.boat.returning&&dist(bearer,to)<80){
  task.boat.returning=true;task.boat.pickup=task.pickup;
  this.narrate(task,'Boat called in for the pickup.');
 }
 const near=task.method==='air'?5.5:task.method==='vehicle'?3.2:task.method==='boat'?3.5:4;
 /* The carry sets him down inside 3.5 m of where it was going (medical.js), so that is "there" too. */
 if(dist(bearer,to)<near||(dist(casualty,to)<Math.max(near,4.4)&&bearer.dragging==null)){
  task.state='EXTRACTING';
  this.narrate(task,task.method==='foot'?'At our own lines.':'At the extraction point.');
 }
};

/* The walk out, when there is nothing to ride out on. */
P.extractionOnFoot=function(task     ,why     ){
 /* On a beach there is no walking out: the boats, while there are boats (Hunters 4.2). */
 if(this.extractionSeaward()){
  task.aircraft=task.aircraft&&task.aircraft.state!=='GONE'?task.aircraft:null;
  task.method='boat';task.state='CARRYING';task.manualCarry=true;task.pickup=null;
  if(task.boatsLeft==null)task.boatsLeft=EX.boat.boats;
  if(!task.boat||['SUNK','GONE'].includes(task.boat.state)){
   if(task.boatsLeft>0)task.boat=this.launchExtractionBoat(task,this.entity(task.casualtyId),'pickup');
   else{task.swim=true;}
  }
  this.narrate(task,why+(task.swim?' No boats left: they will swim him out.':' A boat is coming in for them.'));
  return;
 }
 task.method='foot';task.aircraft=task.aircraft&&task.aircraft.state!=='GONE'?task.aircraft:null;
 task.state='CARRYING';task.manualCarry=true;
 this.narrate(task,why);
};

/* Off the field. The casualty goes in first, lifted through a door by the man who carried him; then
   the team, one at a time; then the vehicle drives out, or the aircraft lifts, with all of them in it.
   Recovered is when he is off the field — out of the far side of the map — not when he is at the
   tailgate. */
P.extractionLift=function(task     ,up     ,casualty     ,dt     ,detachment     ){
 const onFoot=up.filter((u     )=>u.alive&&!u.mounted);
 /* Men carrying one of their own are carrying him (Factions 4.3); the rest cover and wait. */
 const helping=new Set(task.withFallenIds||[]);
 const cover=onFoot.filter((u     )=>!helping.has(u.id));
 if(task.method==='foot'){
  /* On foot, the edge of the map is the end of it: he is carried off it. */
  const to=this.extractionExit(task,casualty);
  const bearer=this.extractionMedic(task,onFoot,casualty);
  /* Nobody on his feet to carry him (still getting out of the vehicle, or down): he waits. Being near
     the edge is not being carried off it. */
  if(!bearer&&dist(casualty,to)>3)return;
  if(bearer&&dist(casualty,to)>3){
   task.manualCarry=true;
   this.stepOperator(bearer,to,dt,{hurry:true,carrying:true});
   casualty.x=bearer.x-CinderDMath.cos(bearer.angle||0)*.8;casualty.y=bearer.y-CinderDMath.sin(bearer.angle||0)*.8;
   casualty.carriedBy=bearer.id;
   for(const u of cover)if(u!==bearer)this.stepOperator(u,{x:to.x,y:clamp(u.y,3,this.map.h-3)},dt);
   return;
  }
  /* At the edge with him. Any of their own still being carried is waited for, a while. */
  task.atEdgeSince??=this.time;
  const behind=this.extractionFallen(task).filter((f     )=>task.ownDown&&task.ownDown[f.id]&&task.ownDown[f.id].helper!=null);
  if(behind.length&&this.time-task.atEdgeSince<90){
   if(bearer){bearer.path=[];bearer.posture='crouch';bearer.intent='At the edge with him, waiting for the others';}
   return;
  }
  this.recoverCasualty(task,casualty,detachment);
  return;
 }
 if(task.method==='air'){
  const air=task.aircraft;
  if(!air||air.state==='GONE'||air.state==='HIT'||(air.done&&!casualty.aboardHost)){
   /* The aircraft left, or was brought down, while they were carrying him. They walk, which
      is a very long way with a man on somebody's shoulders and is exactly the cost of having
      chosen the fast method and had it taken away. */
   this.extractionOnFoot(task,'No aircraft. Carrying him out on foot.');
   return;
  }
  if(air.state!=='DOWN'){
   /* Called in, unless it has just gone round off a hot landing site, in which case it comes when it can. */
   if(this.time>=(air.comeBackAfter||0)){air.returning=true;if(air.state==='ORBIT')air.state='RETURNING';}
   for(const u of cover){u.path=[];u.posture='prone';u.intent='Waiting on the landing site';}
   return;
  }
 }
 if(task.method==='boat'){
  const boat=task.boat;
  if(task.swim||!boat||boat.state==='SUNK'||boat.state==='GONE'){
   if(!task.swim&&task.boatsLeft>0){task.boat=this.launchExtractionBoat(task,casualty,'pickup');this.narrate(task,'The boat is gone. The second boat is coming in.');return;}
   task.swim=true;
   return this.extractionSwim(task,onFoot,casualty,dt,detachment);
  }
  if(boat.state!=='BEACHED'||boat.phase!=='pickup'){
   if(!task.pickup)task.pickup=this.boatPickup(task,casualty);
   boat.returning=true;boat.pickup=task.pickup;
   const edge=this.extractionPoint(task);
   for(const u of cover){
    if(u.id===task.medicId&&!casualty.aboardHost&&dist(u,edge)>2){this.stepOperator(u,edge,dt,{hurry:true,carrying:casualty.carriedBy===u.id});continue;}
    u.path=[];u.posture='prone';u.intent='Waiting at the water\'s edge for the boat';
   }
   if(!casualty.aboardHost&&casualty.carriedBy!=null){const b=this.entity(casualty.carriedBy);if(b){casualty.x=b.x-CinderDMath.cos(b.angle||0)*.8;casualty.y=b.y-CinderDMath.sin(b.angle||0)*.8;}}
   return;
  }
 }
 const host=this.extractionHost(task);
 if(!host){this.extractionOnFoot(task,'The vehicle is out of action. Carrying him out on foot.');return;}

 /* He goes in first. */
 if(casualty.aboardHost!==host){
  const bearer=this.extractionMedic(task,onFoot,casualty);
  if(!casualty.loadingInto){
   const doors=this.boardingDoors?this.boardingDoors(host):[{i:0,x:host.x,y:host.y}];
   const door=doors.slice().sort((a     ,b     )=>dist(a,casualty)-dist(b,casualty))[0];
   /* He has to be at the door: the carry brings him to it. */
   if(dist(casualty,door)>3.5){
    if(bearer){
     task.manualCarry=true;this.stepOperator(bearer,door,dt,{hurry:true,carrying:true});
     casualty.x=bearer.x-CinderDMath.cos(bearer.angle||0)*.8;casualty.y=bearer.y-CinderDMath.sin(bearer.angle||0)*.8;
     casualty.carriedBy=bearer.id;
    }
    return;
   }
   const until=this.claimDoor?this.claimDoor(host,bearer,door,'casualty'):this.time+5;
   if(until==null)return;
   /* The carry is over: he is set down at the door and lifted in. */
   if(bearer){
    if(bearer.dragging===casualty.id&&this.dropCasualty)this.dropCasualty(bearer,'Lifting him in');
    bearer.aidPostOverride=null;bearer.path=[];bearer.intent='Lifting him in';
   }
   casualty.carriedBy=null;
   casualty.x=door.x;casualty.y=door.y;CinderSim.menMoved();
   casualty.loadingInto=host;casualty.loadedAt=until;
   task.manualCarry=false;
   this.narrate(task,'Lifting him in.');
  }else if(this.time>=casualty.loadedAt){
   casualty.loadingInto=null;
   casualty.aboardHost=host;casualty.editorRemoved=true;casualty.x=host.x;casualty.y=host.y;CinderSim.menMoved();
   this.narrate(task,'He is aboard.');
   this.log('RECOVERY',task.casualtyName+' is aboard. '+task.detachment+' is getting in.');
  }
  for(const u of cover)if(u!==bearer){u.path=[];u.posture=u.suppression>.3?'prone':'crouch';u.intent='Covering the loading';}
  return;
 }
 /* Then any of their own who is down, the same way: brought to a door by the man carrying him and lifted
    in (Factions 4.3). It used to be "anybody who is down stays down", and a detachment does not do that. */
 if(this.extractionLoadFallen(task,host,cover,dt))return;
 /* Then the team: nearest first, each his turn at a door — and the last stretch to it is a run, not a
    stalk: the aircraft is in the hover, the vehicle is stopped, and both are being looked at. */
 task.boardingSince??=this.time;
 onFoot.sort((a     ,b     )=>dist(a,host)-dist(b,host));
 for(const u of onFoot)this.boardTeamMan(host,u,dt,true);
 /* It does not wait for ever. A man who has not reached a door half a minute after the casualty went
    in is left to walk out — the aircraft or the vehicle is a target for every second it waits. */
 const late=this.time-task.boardingSince>(task.method==='air'?25:task.method==='boat'?EX.boat.waitAtBeach:40);
 if(onFoot.some((u     )=>!u.mounted)&&!late)return;
 for(const u of onFoot)if(!u.mounted){
  u.boardingUntil=null;u.exfil={host:null,edge:this.extractionExit(task,u),since:this.time};
  this.narrate(task,(this.ensurePerson?.(u)?.name||'One of them')+' could not get to the '+(task.method==='air'?'aircraft':'vehicle')+' and is walking out.');
 }
 /* All aboard. Off. */
 if(task.method==='vehicle'){
  host.departing=true;host.path=[];host.state='DEPARTING';
  this.narrate(task,'Everybody in. Driving out.');
 }else if(task.method==='boat'){
  host.state='DEPARTING';host.done=true;
  this.narrate(task,'Everybody in. Off the beach and out to sea.');
 }else{
  host.done=true;host.aboard=this.units.filter((u     )=>u.aboardHost===host).length;host.state='LIFTING';
  this.narrate(task,'Everybody in. Lifting.');
 }
 task.state='WITHDRAWING';
 this.log('RECOVERY',task.detachment+' is on the way out with '+task.casualtyName+'.');
};

/* One of their own into the vehicle, aircraft or boat, after the casualty and before the team: true while
   that is still going on. A man being carried is waited for, but not for ever. */
P.extractionLoadFallen=function(task     ,host     ,cover     ,dt     ){
 const waiting=this.extractionFallen(task).filter((f     )=>task.ownDown&&task.ownDown[f.id]);
 if(!waiting.length)return false;
 task.loadFallenSince??=this.time;
 const nameOf=(u     )=>this.ensurePerson?.(u)?.name||'One of them';
 /* (Last man 7.182) "Not for ever" is counted from the last ground a carry gained, not from the first wait: a man dragged to the
    door at a crawl is still coming. The clock used to run from the start of the loading, and on the grenade scene of
    test-factions-43 it ran out while a teammate, 1.6 m from the door, was being lifted in: the rest boarded and the aircraft
    lifted without him, half in. A man already being lifted in is always finished, since hands are on him at the door. */
 let busy=false,lifting=false;
 for(const f of waiting){
  if(f.loadingInto){
   busy=true;lifting=true;
   if(this.time<f.loadedAt)continue;
   f.loadingInto=null;f.carriedBy=null;
   f.aboardHost=host;f.editorRemoved=true;f.x=host.x;f.y=host.y;CinderSim.menMoved();
   if(f.dead)f.bodyRecovered=true;
   this.narrate(task,nameOf(f)+(f.dead?'\'s body is aboard.':' is aboard.'));
   continue;
  }
  const doors=this.boardingDoors?this.boardingDoors(host):[{i:0,x:host.x,y:host.y}];
  const door=doors.slice().sort((a     ,b     )=>dist(a,f)-dist(b,f))[0];
  const toDoor=dist(f,door);
  if(toDoor>3.5){
   const rec=task.ownDown[f.id];
   if(rec.helper!=null){
    busy=true;
    /* half a metre nearer the door than he has yet been: the carry is gaining, and the wait starts again */
    if(toDoor<(rec.nearestDoor??Infinity)-.5){rec.nearestDoor=toDoor;task.loadFallenSince=this.time;}
   }
   continue;
  }
  const until=this.claimDoor?this.claimDoor(host,null,door,'casualty'):this.time+5;
  busy=true;
  if(until==null)continue;
  const h=f.draggedBy!=null?this.unitById(f.draggedBy):null;
  if(h&&h.dragging===f.id&&this.dropCasualty)this.dropCasualty(h,'Lifting him in');
  f.carriedBy=null;f.x=door.x;f.y=door.y;CinderSim.menMoved();
  f.loadingInto=host;f.loadedAt=until;
  this.narrate(task,'Lifting '+nameOf(f)+' in.');
 }
 if(!busy||!lifting&&this.time-task.loadFallenSince>60)return false;
 for(const u of cover){u.path=[];u.posture=u.suppression>.3?'prone':'crouch';u.intent='Covering the loading';}
 return true;
};

/* On the way out. Recovered when whatever is carrying him leaves the field; if it is knocked out on
   the way, everybody gets out of it and he is carried. */
P.extractionWithdraw=function(task     ,up     ,casualty     ,dt     ,detachment     ){
 if(task.method==='boat'){
  const b=task.boat;
  if(b&&b.state==='GONE'&&casualty.aboardHost===b){this.recoverCasualty(task,casualty,detachment);return;}
  if(!b||b.state==='SUNK'||casualty.aboardHost!==b)this.extractionOnFoot(task,'The boat has been sunk with him in it.');
  return;
 }
 if(task.method==='vehicle'){
  const v=task.vehicle;
  if(v&&v.departed){this.recoverCasualty(task,casualty,detachment);return;}
  if(!v||v.hp<=0||v.burnedOut){
   this.everybodyOut(task,v,'Out of the burning vehicle');
   this.extractionOnFoot(task,'The vehicle was hit on the way out. Everybody out; carrying him.');
   return;
  }
  return;
 }
 if(task.method==='air'){
  const air=task.aircraft;
  if(air&&air.state==='GONE'&&casualty.aboardHost===air){this.recoverCasualty(task,casualty,detachment);return;}
  /* A crash puts everybody back on the ground (stepExtractionAircraft); he is carried from there. */
  if(!air||casualty.aboardHost!==air)this.extractionOnFoot(task,'Carrying him out on foot.');
 }
};

/* He is off. This is the only place in this file that decides a man was recovered. */
P.recoverCasualty=function(task     ,casualty     ,detachment     ){
 if(!task.open||task.homeward)return;   // (already off, and his own are being carried home: Carry home 7.130)
 if(casualty.dead){
  casualty.bodyRecovered=true;casualty.editorRemoved=true;casualty.lifted=true;casualty.starred=false;casualty.carriedBy=null;casualty.loadingInto=null;
  for(const id of task.team){const u=this.entity(id);if(u){u.aidPostOverride=null;u.intent='Extracting';}}
  this.closeTask(task,'BROUGHT HOME',task.casualtyName+'\'s body is off the field: he will be buried by his own.');
  return;
 }
 casualty.extracted=true;
 casualty.lifted=true;
 casualty.editorRemoved=true;
 casualty.alive=false;
 casualty.starred=false;
 casualty.draggedBy=null;
 casualty.loadingInto=null;
 this.evacuated=(this.evacuated||0)+1;
 for(const id of task.team){
  const u=this.entity(id);
  if(u){if(u.dragging!=null&&this.dropCasualty)this.dropCasualty(u,null);u.aidPostOverride=null;u.intent='Extracting';}
 }
 this.closeTask(task,'RECOVERED',task.casualtyName+' is off the field.');
};

P.closeTask=function(task     ,result     ,note     ){
 if(!task.open)return;
 /* Carry home 7.130: not while one of their own is down on the field and they have the men to carry him (below). A
    task called off from outside is over at once: the detachment has other orders. */
 if(!task.homeward&&result!=='CANCELLED'&&this.extractionHomeward(task,result,note))return;
 task.open=false;
 task.result=result;
 task.closedAt=this.time;
 task.seconds=Math.round(this.time-task.raisedAt);
 this.narrate(task,note);
 const casualty=this.entity(task.casualtyId);
 if(casualty)casualty.starred=false;
 /* The record. This is what makes two detachments different from one, and it is written
    whether the task worked or not — a detachment that only records its successes has no
    record at all. */
 const detachment=this.extractionDetachments().find((d     )=>d.name===task.detachment);
 if(detachment){
  const method=detachment.methods[task.method]||(detachment.methods[task.method]={used:0,recovered:0});
  method.used++;
  if(result==='RECOVERED'){
   detachment.recovered++;method.recovered++;
   const op=detachment.operators[0];
   if(op)op.recovered=(op.recovered||0)+1;
  }
  if(task.compromised)detachment.compromised++;
  detachment.lost=(detachment.lost||0)+task.losses;
 }
 /* The operators come off with the task — not by vanishing where they stand. Men who were hit have
    been carried out before this (Carry home 7.130), unless nobody was left to carry them, the fire
    would not let them bring the dead, or the time ran out; those stay where they are. Men aboard
    the vehicle or the aircraft go with it. The rest go back the way they came: to their vehicle if it
    is still there and still running, and it waits for them; otherwise on foot, off our own edge. */
 const v=task.vehicle&&task.vehicle.hp>0&&!task.vehicle.burnedOut&&!task.vehicle.departed?task.vehicle:
  task.boat&&!['SUNK','GONE','DEPARTING'].includes(task.boat.state)?task.boat:null;
 for(const id of task.team){
  const u=this.entity(id);
  if(!u)continue;
  if(u.dragging!=null&&this.dropCasualty)this.dropCasualty(u,null);
  u.aidPostOverride=null;u.treating=null;
  /* Aboard: they go with whatever they are in, and are off the field when it is. */
  if(u.mounted){if(!u.aboardHost)u.extractedOff=true;continue;}
  if(!u.alive||u.incapacitated||u.dead)continue;
  u.exfil={host:v,edge:this.extractionExit(task,u),since:this.time};
  u.intent=v?'Back to the vehicle':'Withdrawing to our lines';
 }
 if(task.method==='air'&&task.aircraft&&task.aircraft.state!=='GONE'&&
    task.aircraft.state!=='HIT'){
  task.aircraft.done=true;
  if(task.aircraft.state!=='DOWN'||!this.egressing(task.aircraft))task.aircraft.state='LIFTING';
 }
 if(v&&v.boat){
  /* The boat comes back in for them, wherever they are coming out to. */
  const waiting=task.team.some((id     )=>{const u=this.entity(id);return u&&u.exfil&&u.exfil.host===v;});
  if(waiting){v.returning=true;v.done=true;v.awaitUntil=this.time+240;if(!v.pickup)v.pickup=this.boatPickup(task,task.team.map((id     )=>this.entity(id)).find((u     )=>u&&u.exfil)||null);}
  else if(v.state!=='BEACHED'||!this.egressing(v)){v.state='DEPARTING';v.done=true;}
 }else if(v&&!v.departing){
  const waiting=task.team.some((id     )=>{const u=this.entity(id);return u&&u.exfil&&u.exfil.host===v;});
  if(waiting){v.awaitingExfil=true;v.awaitUntil=this.time+90;}
  else{v.departing=true;v.path=[];v.state='DEPARTING';}
 }
 this.extraction.history.unshift({
  id:task.id,detachment:task.detachment,method:task.method,result,
  casualty:task.casualtyName,reach:task.reach,seconds:task.seconds,
  compromised:task.compromised,contacts:task.contacts,losses:task.losses,
  stabilised:task.stabilised,narrative:task.narrative.slice(0,6),note
 });
 this.extraction.history=this.extraction.history.slice(0,12);
 this.log('RECOVERY',task.detachment+': '+result+'. '+note);
 this.commandEvent?.(0,'RECOVERY',task.detachment+', '+result+', OUT');
};

/* Operators going home after a task: to the vehicle that brought them, if it is waiting, and out in
   it; otherwise on foot, covert still, off our own edge. */
P.stepExfil=function(dt     ){
 for(const u of this.units){
  const x=u.exfil;
  if(!x)continue;
  if(u.dead||u.incapacitated||(!u.alive&&!u.mounted)){u.exfil=null;continue;}
  if(u.mounted)continue;
  const v=x.host;
  if(v&&v.boat){
   if(v.state==='BEACHED'&&v.phase==='pickup'){if(this.boardTeamMan(v,u,dt,true))u.intent='Aboard, going home';continue;}
   if(!['SUNK','GONE','DEPARTING'].includes(v.state)){
    /* To the water's edge where it will come in, and down there until it does. */
    const at=v.pickup||x.edge;
    if(dist(u,at)>3){this.stepOperator(u,at,dt,{});u.intent='To the water\'s edge for the boat';}
    else{u.path=[];u.posture='prone';u.intent='Waiting at the water\'s edge for the boat';}
    continue;
   }
   x.host=null;
  }
  if(v&&!v.boat&&v.hp>0&&!v.burnedOut&&!v.departed&&!v.departing){
   if(this.boardTeamMan(v,u,dt,false))u.intent='Aboard, going home';
   continue;
  }
  if(v&&!v.boat&&(v.departing||v.departed))x.host=null;
  /* No boat on a beach: they swim for it. */
  if(this.extractionSeaward()&&!x.host){
   if(this.stepSwimmer(u,{x:-6,y:u.y},dt)){u.editorRemoved=true;u.alive=false;u.extractedOff=true;u.exfil=null;u.swimming=false;u.intent='Off the field';}
   continue;
  }
  this.stepOperator(u,x.edge,dt,{});
  u.intent='Withdrawing to our lines';
  if(Math.abs(u.x-x.edge.x)<2.4){u.editorRemoved=true;u.alive=false;u.extractedOff=true;u.exfil=null;u.intent='Off the field';}
 }
};

/* ---- one of their own down (Factions 4.3) ---------------------------------------------------------

   A man of the team hit and down used to be left where he fell. The task went on round him, nothing in the
   team's orders looked at him, and worse: the ordinary soldier's first aid could take one of the others the
   moment he was weapons-free and walk him off the task to the nearest casualty, which with a grenade among
   them was the man beside him — and a carry whose route a burst had cleared was never given another, so the
   team stood where it was and the aircraft hung in the hover.

   That is not how a detachment works. Every operator carries his own tourniquet and dressing and is trained
   to put them on the man next to him, and nobody is left. So: the nearest man not doing the work on the
   casualty gets to him and stops his bleeding where he lies; and when they move he is carried out with the
   man they came for, on the same route, to the same aircraft, boat, vehicle or edge, and lifted in after
   him. Four men carrying two are slow and cover neither well, and that is the price. A man of theirs killed
   is brought out as well when there are hands enough for it and the fire allows. */
P.extractionFallen=function(task     ){
 return task.team.map((id     )=>this.entity(id)).filter((u     )=>u&&!u.extractedOff&&!u.lifted&&!u.mounted&&!u.aboardHost&&
  (u.incapacitated&&!u.dead||u.dead&&!u.bodyRecovered));
};
P.extractionOwnDown=function(task     ,onFoot     ,casualty     ,dt     ){
 const busy=new Set();
 const fallen=this.extractionFallen(task).filter((f     )=>!f.loadingInto);
 if(!fallen.length||!onFoot.length)return busy;
 task.ownDown??={};
 const home=task.state==='HOMEWARD';
 const moving=task.state==='CARRYING'||task.state==='EXTRACTING'||home;
 /* The man carrying the casualty, or working on him, and the second man of a two-man carry, are his; going home the
    casualty is off or left, and every man is a pair of hands. */
 const main=!home&&(task.state==='STABILISING'||moving)?onFoot.find((u     )=>u.id===task.medicId):null;
 const reserved=(u     )=>u===main||main&&u.carryingFor===main.id;
 const nameOf=(u     )=>this.ensurePerson?.(u)?.name||'One of them';
 const hands=onFoot.filter((u     )=>!reserved(u)).length;
 const wounded=fallen.filter((f     )=>!f.dead),dead=fallen.filter((f     )=>f.dead);
 const list=wounded.concat(hands>wounded.length&&this.heavyFireOn(onFoot)<2?dead:[]);
 const host=this.extractionHost(task);
 for(const f of list){
  const rec=task.ownDown[f.id]??(task.ownDown[f.id]={since:this.time,treated:!!f.dead,manual:!!f.dead});
  /* Dead on the way out: the medical model lets go of a body every step, so he is carried by hand. */
  if(f.dead&&!rec.manual){
   rec.manual=true;rec.treated=true;
   const h=f.draggedBy!=null?this.unitById(f.draggedBy):null;
   if(h&&h.dragging===f.id&&this.dropCasualty)this.dropCasualty(h,null);
  }
  if(!rec.said){rec.said=true;this.narrate(task,nameOf(f)+(f.dead?' has been killed. They will not leave him.':' is down. Getting to him.'));}
  let helper=rec.helper!=null?this.entity(rec.helper):null;
  if(helper&&(!helper.alive||helper.incapacitated||helper.mounted||reserved(helper)||busy.has(helper)))helper=null;
  if(!helper){
   helper=onFoot.filter((u     )=>!reserved(u)&&!busy.has(u)&&(u.dragging==null||u.dragging===f.id)&&u.carryingFor==null)
    .sort((a     ,b     )=>dist(a,f)-dist(b,f))[0]||null;
   if(rec.helper!==(helper?helper.id:null))rec.careAt=null;
   rec.helper=helper?helper.id:null;
  }
  if(!helper)continue;
  busy.add(helper);
  /* His bleeding first, where he lies. */
  if(!rec.treated){
   if(dist(helper,f)>1.6){this.stepOperator(helper,f,dt,{hurry:true,arrive:1.2});helper.intent='To '+nameOf(f)+', who is down';continue;}
   rec.careAt??=this.time;
   const seconds=EX.buddyAid*(this.handlingFactor?.(helper)||1);
   helper.path=[];helper.posture=helper.suppression>.4?'prone':'crouch';
   helper.treating=f.id;helper.treatTier='buddy';helper.treatWound=null;helper.treatUntil=rec.careAt+seconds;
   helper.intent='Tourniquet on '+nameOf(f);
   if(this.time-rec.careAt<seconds)continue;
   for(const w of f.wounds||[]){
    if((w.control||0)>=1)continue;
    const limb=w.region==='arms'||w.region==='legs';
    this.applyCare?.(f,limb&&w.vessel==='arterial'?'tourniquet':'buddy',w);
   }
   this.refreshBleeding?.(f);
   helper.treating=null;rec.treated=true;
   this.narrate(task,nameOf(f)+'\'s bleeding is stopped.');
  }
  /* Kept beside until they move; then carried with the casualty. */
  if(!moving){helper.path=[];helper.posture='prone';helper.intent='With '+nameOf(f);continue;}
  /* Going home: to the vehicle's door while it waits for them, otherwise straight out at their own edge from where
     he lies (the landing site means nothing once the aircraft has gone). */
  const homeHost=home&&task.method==='vehicle'&&host&&!host.departing?host:null;
  let to=home&&!homeHost?this.extractionExit(task,f):this.extractionPoint(task);
  if((task.state==='EXTRACTING'||homeHost)&&host&&this.boardingDoors){
   const d=this.boardingDoors(host).slice().sort((a     ,b     )=>dist(a,f)-dist(b,f))[0];
   if(d)to={x:d.x,y:d.y};
  }
  if(dist(f,to)<3.5){
   if(helper.dragging===f.id&&this.dropCasualty)this.dropCasualty(helper,null);
   f.carriedBy=null;
   /* On foot, the edge of the field is the end of it for him as well. */
   if(task.method==='foot'||home&&!homeHost){
    f.extractedOff=true;f.lifted=true;f.editorRemoved=true;f.alive=false;f.draggedBy=null;
    if(f.dead)f.bodyRecovered=true;
    this.narrate(task,nameOf(f)+(f.dead?'\'s body is off the field.':' is off the field.'));
   }else{helper.path=[];helper.intent='Beside '+nameOf(f);}
   continue;
  }
  if(!rec.manual){
   if(helper.dragging===f.id){
    if(helper.aidPostOverride&&dist(helper.aidPostOverride,to)>2)helper.aidPostOverride={x:to.x,y:to.y};
    if(this.time>=(helper.downUntil||0)&&this.time>=(helper.stunUntil||0))this.continueDrag?.(helper);
    helper.intent='Carrying '+nameOf(f)+' out';
    continue;
   }
   if(dist(helper,f)>1.6){this.stepOperator(helper,f,dt,{hurry:true,arrive:1.2});helper.intent='To '+nameOf(f);continue;}
   /* Carry home 7.130: what must be done before he is moved (injuries.js: on his side, a splint) is done first, and
      seen through. beginDrag starts it and answers yes; the ordinary first aid that would see it through does not run
      for a man on a task, and asked again every step it started again every step: the helper knelt "carrying" him for
      the rest of the battle and he never moved (seed 3132, 50 s before the aircraft lifted and for ever after). */
   if(helper.treating===f.id&&String(helper.treatTier||'').startsWith('inj:')){this.continueTreatment?.(helper);continue;}
   helper.aidPostOverride={x:to.x,y:to.y};
   if(this.beginDrag?.(helper,f)){if(helper.dragging===f.id)helper.intent='Carrying '+nameOf(f)+' out';continue;}
   helper.aidPostOverride=null;rec.manual=true;
  }
  /* By hand: the medical model will not move a body, or found no way. */
  if(dist(helper,f)>1.6&&f.carriedBy!==helper.id){this.stepOperator(helper,f,dt,{hurry:true,arrive:1.2});helper.intent='To '+nameOf(f);continue;}
  this.stepOperator(helper,to,dt,{hurry:true,carrying:true});
  f.x=helper.x-CinderDMath.cos(helper.angle||0)*.8;f.y=helper.y-CinderDMath.sin(helper.angle||0)*.8;f.carriedBy=helper.id;
  helper.intent='Carrying '+nameOf(f)+' out';
 }
 return busy;
};

/* ---- carry home (7.130) ---------------------------------------------------------------------------

   The rule above held only while the task ran. The moment it ended (the aircraft gone with the casualty,
   the task broken off, the casualty dead) every man still standing was sent home on his own and the men
   of theirs who were down stayed where they lay, which is the opposite of the rule. Traced on seed 3132:
   the aircraft lifted hit with the casualty aboard, the wounded man was beside its landing site with a
   mate on either side of him, and the two of them walked off the field without him.

   Now an end is not the end while one of their own is down on the field and there are men to carry him.
   The task stays open, as HOMEWARD, and the same carry as extractionOwnDown (the medical model's drag,
   by hand where that has no way) takes him to the vehicle if it is still waiting for them, or straight out
   at their own edge. The rest keep with the carry and fight what comes close. When nobody is carrying
   anybody any more (all out, or no hands, or the fire will not let them bring the dead) the task ends
   with the result and words it was going to have. On a shore the way out is by water, which this does
   not yet carry a man through: there the end is the end, as before. */
P.extractionHomeward=function(task     ,result     ,note     ){
 if(this.extractionSeaward()||task.method==='boat')return false;
 const onFoot=task.team.map((id     )=>this.entity(id)).filter((u     )=>u&&u.alive&&!u.mounted&&!u.dead&&!u.incapacitated&&!u.extractedOff&&!u.editorRemoved);
 if(!onFoot.length)return false;
 const fallen=this.extractionFallen(task).filter((f     )=>!f.loadingInto);
 const wounded=fallen.filter((f     )=>!f.dead);
 const take=wounded.length?wounded:onFoot.length>0&&this.heavyFireOn(onFoot)<2?fallen:[];
 if(!take.length)return false;
 task.homeward={result,note,since:this.time,from:task.state};
 task.state='HOMEWARD';task.manualCarry=false;
 /* Whatever brought them is not coming back for this: the aircraft goes home, as it would have. A vehicle still
    here stands and waits (stepExtractionVehicle holds it while the task is open). */
 const air=task.method==='air'?task.aircraft:null;
 if(air&&air.state!=='GONE'&&air.state!=='HIT'){air.done=true;if(air.state!=='DOWN'||!this.egressing(air))air.state='LIFTING';}
 for(const id of task.team){const u=this.entity(id);if(u){u.aidPostOverride=null;if(u.treating===task.casualtyId)u.treating=null;}}
 const nameOf=(u     )=>this.ensurePerson?.(u)?.name||'One of them';
 this.narrate(task,note+' Not everybody is out: carrying '+take.map(nameOf).join(' and ')+' home.');
 this.log('RECOVERY',task.detachment+': '+note+' Carrying '+take.length+' of their own home first.');
 return true;
};
P.extractionHomewardStep=function(task     ,onFoot     ,dt     ){
 const H=task.homeward;
 const end=()=>this.closeTask(task,H.result,H.note);
 if(!onFoot.length||this.time-H.since>EX.carryGiveUp)return end();
 /* A man already sent walking (late for the aircraft's door) is in the carry now: one thing steers him, not two
    (stepExfil took him to the edge while the carry took him back to his mate). The end gives every man his way home. */
 for(const u of onFoot)if(u.exfil)u.exfil=null;
 this.operatorContact(task,onFoot);
 const busy=this.extractionOwnDown(task,onFoot,null,dt);
 const host=task.method==='vehicle'?this.extractionHost(task):null;
 const loading=host&&!host.departing&&this.extractionLoadFallen(task,host,onFoot.filter((u     )=>!busy.has(u)),dt);
 if(!busy.size&&!loading)return end();
 /* The others keep with the carry: close enough to cover it, not so far ahead that it is alone. */
 const carriers=[...busy];
 for(const u of onFoot){
  if(busy.has(u)||loading)continue;
  const c=carriers.slice().sort((a,b)=>dist(a,u)-dist(b,u))[0];
  if(!c)continue;
  if(dist(u,c)>5){this.stepOperator(u,c,dt,{arrive:4});}
  else{u.path=[];u.posture=u.suppression>.4?'prone':'crouch';}
  u.intent='Covering the carry';
 }
};

/* ---- when it goes wrong -------------------------------------------------------------------- */

/* They do not shoot at what they pass. They shoot at what is in the way and close, and the
   moment they do the whole team is an ordinary team of four men in the open. */
P.operatorContact=function(task     ,up     ){
 if(this.time<(task.contactAt||0))return;
 task.contactAt=this.time+.4;
 for(const u of up){
  if(u.swimming){u.roe='hold';continue;}
  /* The infected first: they are fought, not avoided (Hunters 4.2). The nearest one closing on him or on
     the man they came for, at any range he can hit. */
  const Z=EX.infected,casualty=this.entity(task.casualtyId);
  const z=this.infectedAll().filter((v     )=>v.alive&&v.zombie&&!v.editorRemoved&&(dist(v,u)<Z.engageAt||casualty&&dist(v,casualty)<Z.engageAt*.6)&&this.sight(u,v))
   .sort((a     ,b     )=>dist(u,a)-dist(u,b))[0];
  if(z){
   u.roe='free';u.aimTarget=z.id;u.infectedNear=dist(u,z)<Z.closeAt;
   u.memory={x:z.x,y:z.y,time:this.time,id:z.id,vehicle:false,source:'sight'};
   if(!u.seen.includes(z.id))u.seen.push(z.id);
   if(!task.fightingInfected){task.fightingInfected=true;this.narrate(task,'The infected are on them: weapons free, fighting through.');}
   /* (Reckoning 6.7.2: walk on while the mates who see it will have it down first; reckon.js keeps the task's picture.) */
   if(OP.on===true)u._opGo=u.infectedNear&&this.rkOperatorGo?this.rkOperatorGo(task,u,z,up):null;
   if(this.rkTaskSaw)this.rkTaskSaw(task,u,z);
   continue;
  }
  if(OP.on===true)u._opGo=null;
  u.infectedNear=false;
  const threat=this.units.filter((v     )=>v.alive&&v.team!==0&&!v.zombie&&!v.editorRemoved&&!v.pw&&
   !(task.kind==='hunt'&&v.id===task.targetId&&!task.compromised)&&
   dist(v,u)<EX.engageAt&&this.sight(u,v))
   .sort((a     ,b     )=>dist(u,a)-dist(u,b))[0];
  if(!threat){u.roe='hold';continue;}
  /* Somebody is close enough that walking round him is not on. */
  u.roe='free';
  u.aimTarget=threat.id;
  u.memory={x:threat.x,y:threat.y,time:this.time,id:threat.id,vehicle:false,source:'sight'};
  if(!u.seen.includes(threat.id))u.seen.push(threat.id);
  if(!task.compromised&&(threat.seen||[]).includes(u.id)){
   task.compromised=true;
   task.contacts++;
   for(const v of up)v.exposed=true;
   this.narrate(task,'Compromised. Seen at '+Math.round(dist(u,threat))+' m.');
   this.log('RECOVERY',task.detachment+' has been compromised on the approach.');
  }
 }
};

/* ---- the vehicle --------------------------------------------------------------------------- */

P.callExtractionVehicle=function(task     ){
 const entry=task.entry;
 const target=this.entity(task.casualtyId);
 const stop=this.clearSpotNear(target||entry,EX.vehicleStandoff);
 const truck     ={
  id:'ex-veh-'+task.id,
  team:0,x:entry.x,y:entry.y,z:0,w:5.2,d:2.4,h:2.3,material:'steel',
  hp:210,maxHp:210,transport:true,angle:0,navRadius:1.35,
  roles:[],cargoVehicle:null,cargoKey:null,key:'recovery',
  extraction:task.id,state:'INBOUND',arrived:false,departing:false,
  entry,drop:stop,
  /* The convoy mover (reinforcements.js) leaves this one alone: it is driven from here, and the
     convoy mover would drive it a second time on the way in and then park it for good — "unloading"
     against a timer set a million seconds ahead, which is why the recovery vehicle never left. */
  unloadAt:this.time+1e6,departed:false,
  squad:task.detachment+' RECOVERY'
 };
 truck.path=this.pathTo?this.pathTo(truck,stop,true):[];
 this.transports??=[];
 this.transports.push(truck);
 return truck;
};

/* The recovery vehicle, from the moment it is called until it is off the field — including after the
   task is over: it goes on driving until it has left, with whoever is in it. */
P.stepExtractionVehicle=function(task     ,dt     ){
 const v=task.vehicle;
 if(!v||v.departed)return;
 if(v.hp<=0||v.burnedOut){
  /* Its own flag: trucks.js marks a knocked-out lorry DESTROYED itself, first. */
  if(!v.knockedOutHere){
   v.knockedOutHere=true;v.state='DESTROYED';v.path=[];
   /* Knocked out with men in it: out, through the back, one at a time. */
   const n=this.everybodyOut(task,v,'Out of the knocked-out vehicle');
   /* And the way out is on foot now, whatever stage the task is at — said when it happens. */
   if(task.open&&task.method==='vehicle'){
    const loaded=['EXTRACTING','WITHDRAWING'].includes(task.state);
    task.method='foot';
    if(loaded)this.extractionOnFoot(task,'The vehicle has been knocked out'+(n?' with '+n+' in it':'')+'. Carrying him out on foot.');
    else this.narrate(task,'The vehicle has been knocked out. They will have to carry him out on foot.');
   }
  }
  return;
 }
 /* A hit driver is replaced by a man in the back, as in any lorry (trucks.js) — here, one of the team. */
 if(v.driver&&!v.driver.able&&this.time-(v.driver.hit||0)>5&&this.units.some((u     )=>u.aboardHost===v&&!u.incapacitated&&!u.dead)){
  v.driver.able=true;v.driver.hit=0;
  this.narrate(task,'The driver is hit. One of the team has the wheel.');
 }
 /* Not going anywhere: the engine gone, or the fire in it. Everybody out, and on foot. */
 if(v.systems&&(v.systems.engine<=.05||v.fire>.5)&&!v.immobile){
  v.immobile=true;v.path=[];v.state='IMMOBILE';
  const n=this.everybodyOut(task,v,'Out of the disabled vehicle');
  if(task.open&&task.method==='vehicle'){
   const loaded=['EXTRACTING','WITHDRAWING'].includes(task.state);
   task.method='foot';
   if(loaded)this.extractionOnFoot(task,'The vehicle is disabled'+(n?' with '+n+' in it':'')+'. Carrying him out on foot.');
   else this.narrate(task,'The vehicle is disabled. They will have to carry him out on foot.');
  }
  return;
 }
 if(v.immobile){v.path=[];return;}
 /* Men getting out, or getting in: it stands still for them. */
 if(this.egressing&&this.egressing(v)){v.state='UNLOADING';v.path=[];return;}
 if(v.awaitingExfil){
  const outside=this.units.some((u     )=>u.exfil&&u.exfil.host===v&&u.alive&&!u.incapacitated&&!u.mounted);
  if(outside&&this.time<v.awaitUntil){v.state='WAITING';v.path=[];return;}
  v.awaitingExfil=false;v.departing=true;v.path=[];
 }
 if(!v.departing&&v.arrived){v.state=task.state==='EXTRACTING'?'LOADING':'WAITING';v.path=[];return;}
 /* ((the chassis 7.26, wave 3) its driver hit, on its wheels: nobody at the wheel until one of the team has it, and it
    does as it was left, crew.js nobodyDriving (the battle's record of a vehicle nobody drives); not parked on its
    brakes, below) */
 if(this.nobodyDriving&&this.nobodyDriving(v,dt)){v._exDrove=true;v.state='STOPPED';return;}
 const to=v.departing?v.entry:v.drop;
 if(!v.path||!v.path.length){
  v.path=this.pathTo(v,to,true);
  if(!v.path.length){
   if(v.departing){v.departed=true;v.state='GONE';this.hostLeft(task,v);return;}
   v.arrived=true;return;
  }
 }
 const next=v.path[0];
 /* Its own speed, as the truck model has it: a hit radiator, flat tyres or a hit driver slow it or
    stop it like any other lorry (trucks.js). */
 const k=this.truckSpeed?clamp(this.truckSpeed(v)/4.2,0,1.3):1;
 const speed=(v.departing?9:7.5)*k;
 v.state=v.departing?'DEPARTING':'INBOUND';
 if(speed<=0){v.state='STOPPED';return;}
 /* (the chassis 7.26) on its wheels: its driver takes it along the route at that pace (reinforcements.js chassisDrive),
    and it is there when it stands at its stop, not when its middle first passes three metres from it */
 if(this.chassisBody&&this.chassisBody(v)){
  v._exDrove=true;
  const r=this.chassisDrive(v,v.path,{top:speed},dt);
  if((r.state==='stuck'||r.state==='held'&&this.time-(v._exHeld??=this.time)>5)&&this.time>(v.repathAt||0)){
   v.repathAt=this.time+4;v._exHeld=null;const way=this.chassisWayRound(v,to);if(way.length)v.path=way;
  }else if(r.state!=='held')v._exHeld=null;
  if(!v.departing&&(dist(v,v.drop)<3||r.state==='arrived'&&dist(v,v.drop)<6)&&Math.abs(r.u)<.5){v.arrived=true;v.path=[];}
  if(v.departing&&dist(v,v.entry)<6){v.departed=true;v.state='GONE';this.hostLeft(task,v);}
  return;
 }
 const d=dist(v,next);
 const step=Math.min(d,speed*dt);
 const bearing=CinderDMath.atan2(next.y-v.y,next.x-v.x);
 v.x+=CinderDMath.cos(bearing)*step;v.y+=CinderDMath.sin(bearing)*step;v.angle=bearing;
 if(d<1.5)v.path.shift();
 if(!v.departing&&dist(v,v.drop)<3){v.arrived=true;v.path=[];}
 if(v.departing&&dist(v,v.entry)<6){v.departed=true;v.state='GONE';this.hostLeft(task,v);}
};
/* (the chassis 7.26) A recovery vehicle on its wheels that was not driven along its route this step (getting men in or
   out, waiting, there, disabled) stands on its brakes, and once it has stood a moment its engine is off. */
const stepExVeh=P.stepExtractionVehicle;
P.stepExtractionVehicle=function(task     ,dt     ){
 const v=task&&task.vehicle;
 if(!v||v.departed||!this.chassisBody||!this.chassisBody(v))return stepExVeh.call(this,task,dt);
 v._exDrove=false;
 const r=stepExVeh.call(this,task,dt);
 if(!v._exDrove&&!v.departed&&v.hp>0)this.chassisPark(v,dt);
 return r;
};
/* Whatever was carrying them has left the field: everybody in it is off it too. */
P.hostLeft=function(task     ,host     ){
 for(const u of this.units){
  if(u.aboardHost!==host)continue;
  u.extractedOff=true;u.exfil=null;
  if(task&&task.open&&u.id===task.casualtyId)continue;   // recovered, by the task, below
 }
 const casualty=task?this.entity(task.casualtyId):null;
 if(task&&task.open&&casualty&&casualty.aboardHost===host){
  const detachment=this.extractionDetachments().find((d     )=>d.name===task.detachment);
  this.recoverCasualty(task,casualty,detachment);
 }
};

/* ---- the aircraft ---------------------------------------------------------------------------

   It is fast, it is the only thing that answers a man a long way forward with two minutes of
   blood left, and it is a large slow target in the hover. All three of those are the same
   decision seen from different ends. */
P.launchExtractionAircraft=function(task     ){
 const lz=task.lz||this.findLandingSite(this.entity(task.casualtyId))||task.entry;
 task.lz=lz;
 /* (the battle's aircraft are rotors.ts's: without it, none comes) */
 if(!this.rotorSend)return null;
 const team=(this.entity(task.casualtyId)||{}).team??0,R=this.rotorSend(team===1?1:0,lz,{within:EX.air.lzSearch,task:'insert',callsign:'RECOVERY'});
 if(!R)return null;
 task.lz=R.lz;
 /* (One fleet 7.194) hp: what its parts have left, out of 100 (stepExtractionRotor) */
 const air={rotor:R.id,x:R.x,y:R.y,z:R.h,lz:R.lz,angle:R.angle,aircraftHost:true,phase:'insert',state:'INBOUND',speed:EX.air.speed,
  hp:100,maxHp:100,aboard:0,loading:0,hits:0,task:task.id};
 this.log('RECOVERY','Aircraft inbound for '+task.casualtyName+'. It will land and it can be shot at.');
 return air;
};

P.stepExtractionAircraft=function(task     ,dt     ){
 const air=task.aircraft;
 if(!air||air.state==='GONE')return;
 this.stepExtractionRotor(task,air,dt);
};

/* (One rotor) The recovery aircraft as an aircraft of parts: the record the team boards reads the aircraft's place each step;
   its states are the aircraft's (in, down, up to wait in a circle off the site, back, home), its being hit is the battle's
   rounds on its parts, its coming down the battle's own fall; this keeps the mission's rules. */
P.stepExtractionRotor=function(task     ,air     ,dt     ){
 const R=this.rotorById(air.rotor);
 if(!R||R.state==='GONE'){if(air.state!=='GONE'&&air.state!=='HIT'){air.state='GONE';this.hostLeft(task,air);}return;}
 air.x=R.x;air.y=R.y;air.z=R.h;air.angle=R.angle;
 /* nobody gets out of it in the air (boarding.js reads this) */
 air.holdDoors=!(R.state==='LANDED'||R.state==='BOARDING');
 air.lastHitAt=R.shotAt;air.hits=R.hitsTaken;
 /* (One fleet 7.194) what its parts have left, as the panel shows it: until now a constant 300 from the aircraft of 7.107 */
 air.hp=this.rotorHealth?Math.round(this.rotorHealth(R)*100):100;
 if(air.hits&&!air.underFire){air.underFire=true;this.narrate(task,'The aircraft is being engaged.');}
 /* coming down: where it came down, whoever was in it is in the wreck, put on the field, and the record says so */
 if(R.state==='FALLING'||R.state==='DOWN'){
  if(air.state!=='HIT'){air.state='HIT';this.log('RECOVERY','The aircraft has been hit badly and is going down.');}
  if(R.state==='DOWN'&&!air.crashed){
   air.crashed=true;air.holdDoors=true;air.state='GONE';
   const x0=clamp(R.x,2,this.map.w-2),y0=clamp(R.y,2,this.map.h-2),aboard=this.units.filter((u     )=>u.aboardHost===air&&!u.dead);
   aboard.forEach((u     ,i     )=>{const a=i*2.1,p={x:clamp(x0+CinderDMath.cos(a)*(2+i*.6),2,this.map.w-2),y:clamp(y0+CinderDMath.sin(a)*(2+i*.6),2,this.map.h-2)};
    this.letOff(u,air);u.x=p.x;u.y=p.y;CinderSim.menMoved();u.posture='prone';
    if(!u.alive&&u.id===task.casualtyId)this.addWound?.(u,'chest',.45,'the aircraft he was in came down',0,null);});
   this.log('RECOVERY','The aircraft is down.');
   this.narrate(task,'The aircraft is down on the field.'+(aboard.length?' '+aboard.length+(aboard.length===1?' man was':' men were')+' aboard.':''));
   if(air.aboard>0||aboard.length)task.aboardLost=true;
  }
  return;
 }
 const holdAt=()=>({x:air.lz.x<this.map.w/2?Math.max(-30,air.lz.x-260):Math.min(this.map.w+30,air.lz.x+260),y:air.lz.y});
 const goHome=()=>{const h={x:air.lz.x<this.map.w/2?-900:this.map.w+900,y:air.lz.y};this.rotorLift(R,[{x:(R.x+h.x)/2,y:R.y},h],'out',{task:'out'});air.state='LIFTING';air.home=true;};
 const goWait=()=>{const p=holdAt();this.rotorLift(R,[p],'hold',{hold:{x:p.x,y:p.y,r:140},task:'wait'});air.state='LIFTING';air.home=false;};
 /* its own hurt: hit hard, with an engine or more gone, or holed and still taking rounds, it does not sit on a hot site */
 const hurt=R.power<1||R.damaged&&this.time-R.shotAt<5||(R.recent||[]).length>=4;
 if(R.state==='LANDED'||R.state==='BOARDING'){
  if(air.state!=='DOWN'){
   R.state='BOARDING';air.state='DOWN';air.downSince=this.time;air.loading=0;
   this.narrate(task,air.phase==='pickup'?'Aircraft back on the ground for the pickup.':'Aircraft on the ground.');
  }
  /* (putting the team down, it lets them out first, hurt or not: men get out of an aircraft that is taking fire as fast as
     they can, and it lifts when the last is clear, below) */
  const putting=air.phase!=='pickup'&&this.units.some((u     )=>u.aboardHost===air&&u.mounted&&!u.dead&&task.team.includes(u.id));
  if(hurt&&!putting){
   const casualty=this.entity(task.casualtyId),his=casualty&&casualty.aboardHost===air;
   air.done=true;air.holdDoors=true;goHome();
   this.narrate(task,his?'The aircraft has taken hits and is lifting — with him aboard.':'The aircraft has taken hits and is lifting without him.');
   this.log('RECOVERY','The aircraft has been hit and has lifted. '+task.casualtyName+(his?' is aboard it.':' is still on the ground.'));
   return;
  }
  /* the team put down: up to wait off the site, or home if the task is over */
  if(air.phase!=='pickup'&&task.dismounting&&!this.egressing(air)){
   if(air.done)goHome();else goWait();
   this.narrate(task,air.done?'The last man is out. The aircraft is going home.':'The last man is clear. The aircraft is lifting to wait off the site.');
   return;
  }
  if(air.phase==='pickup'){
   const casualty=this.entity(task.casualtyId);
   if(casualty&&casualty.aboardHost===air&&!this.egressing(air)&&(air.done||!this.units.some((u     )=>u.loadingInto===air))){air.done=true;goHome();this.narrate(task,'He is aboard. The aircraft is lifting for home.');return;}
   const there=!casualty||casualty.aboardHost===air||casualty.loadingInto===air||dist(casualty,air)<12||this.units.some((u     )=>u.aboardHost===air||u.loadingInto===air);
   const shot=this.time-(R.shotAt??-1e9)<5;
   if(!there&&shot&&this.time-(air.downSince??this.time)>EX.hotHover&&task.open&&!air.done){
    goWait();air.returning=false;air.comeBackAfter=this.time+EX.goRound;
    this.narrate(task,'The landing site is hot and nobody is at the door yet: the aircraft is going round.');
    this.log('RECOVERY','The recovery aircraft has gone round off a hot landing site.');
   }
  }
  return;
 }
 if(R.state==='HOLDING'){
  if(air.state!=='ORBIT'){air.state='ORBIT';air.orbitAt=this.time;}
  if(air.returning){air.state='RETURNING';air.calledAt=this.time;air.phase='pickup';
   this.rotorFly(R,[],'land',{lz:air.lz,task:'pickup'});}
  return;
 }
 if(air.state==='LIFTING'||air.state==='RETURNING')return;
 air.state='INBOUND';
};
/* ---- the sea: boats, and swimming (Hunters 4.2) ---------------------------------------------------

   A beach has the sea behind it, and nothing of ours walks out of the sea. The raiding craft comes in from
   off the map at speed, slows for the surf and puts its bow on the bottom a few metres out, in water to a
   man's waist; the team goes over the side one at a time; it backs off through the surf, turns, and stands
   off beyond the range of anything on the beach. Called, it comes back to the water's edge where they are,
   takes the casualty in over the bow first and then the team, and goes. While it is in the surf it is a
   target, and the men on the beach shoot at it; a mortar bomb or a shell near it does what a blast does. */

/* Where along the water's edge to come out: near where the man is, and of the stretch within reach of him
   the one fewest known positions can see. */
P.boatPickup=function(task     ,near     ){
 const sh=this.shore,known=this.knownHostiles(0);
 const y0=clamp(near?near.y:(task.entry?task.entry.y:this.map.h/2),6,this.map.h-6);
 let best     =null;
 for(let dy=-36;dy<=36;dy+=6){
  const y=clamp(y0+dy,6,this.map.h-6),p={x:this.shoreLine(y)-1.2,y};
  const s=this.exposureAt(p,known)+Math.abs(dy)*.04;
  if(!best||s<best.s)best={x:p.x,y:p.y,s};
 }
 return{x:best.x,y:best.y};
};
P.boatBeachPoint=function(p     ){return{x:this.shoreLine(p.y)-EX.boat.beachIn,y:p.y};};

P.launchExtractionBoat=function(task     ,near     ,phase     ){
 const B=EX.boat;
 task.boatsLeft=(task.boatsLeft==null?B.boats:task.boatsLeft)-1;
 const at=phase==='pickup'?(task.pickup||this.boatPickup(task,near)):this.boatPickup(task,near);
 if(phase==='pickup')task.pickup=at;
 const beach=this.boatBeachPoint(at);
 const boat={
  id:'boat-'+task.id+'-'+(B.boats-task.boatsLeft),boat:true,team:0,task:task.id,
  x:-70,y:beach.y,angle:0,w:8.4,d:2.9,h:1.3,
  hp:B.hp,maxHp:B.hp,hits:0,state:phase==='pickup'?'RETURNING':'INBOUND',phase:phase||'insert',
  beach,pickup:phase==='pickup'?at:null,returning:phase==='pickup',holdDoors:true,speed:0
 };
 (this.boats??=[]).push(boat);
 this.log('RECOVERY',(phase==='pickup'?'A boat is coming in to take them off.':'Raiding craft inbound with '+task.detachment+'.')+' It can be shot at in the surf.');
 return boat;
};

P.stepExtractionBoat=function(task     ,dt     ){
 const B=EX.boat,b=task.boat,sh=this.shore;
 if(!b||b.state==='GONE'||b.state==='SUNK'||!sh)return;
 /* Shot at while it is near enough to the beach to be worth shooting at. */
 if(b.x>-45)this.engageBoat(task,b,dt);
 b.holdDoors=b.state!=='BEACHED';
 if(b.hp<=b.maxHp*B.sinkAt)return this.sinkBoat(task,b);
 if(b.hp<b.maxHp*B.abortAt&&!b.aborted&&b.state!=='DEPARTING'){
  if(this.egressing(b)&&b.phase==='insert'){/* still putting men over the side: it finishes that first */}
  else{
   b.aborted=true;b.state='DEPARTING';b.done=true;
   const his=this.units.some((u     )=>u.id===task.casualtyId&&u.aboardHost===b);
   this.narrate(task,his?'The boat is badly holed and pulling out — with him aboard.':'The boat is badly holed and pulling out.');
   this.log('RECOVERY','The boat has been hit badly and is pulling out.');
  }
 }
 const surf=this.shoreLine(clamp(b.y,0,this.map.h))-26;
 const go=(to     ,speed     ,reverse      )=>{
  const dx=to.x-b.x,dy=to.y-b.y,d=Math.hypot(dx,dy)||1,travel=Math.min(d,speed*dt);
  b.x+=dx/d*travel;b.y+=dy/d*travel;b.speed=travel/Math.max(dt,1e-6);
  if(!reverse&&d>.5)b.angle=CinderDMath.atan2(dy,dx);
  return d-travel;
 };
 const pace=()=>b.x<surf?B.speed:B.surf;
 switch(b.state){
  case 'INBOUND':
  case 'RETURNING':{
   if(b.state==='RETURNING'&&b.pickup)b.beach=this.boatBeachPoint(b.pickup);
   if(go(b.beach,pace())<.6){
    b.state='BEACHED';b.x=b.beach.x;b.y=b.beach.y;b.angle=0;b.speed=0;b.beachedAt=this.time;
    if(b.returning)b.phase='pickup';
    this.narrate(task,b.phase==='pickup'?'The boat is in, bow on the sand, for the pickup.':'The boat is in the surf.');
   }
   break;
  }
  case 'BEACHED':{
   b.speed=0;
   if(b.phase==='insert'){
    if(task.dismounting&&!this.egressing(b)&&!this.units.some((u     )=>u.aboardHost===b)){b.state='BACKING';this.narrate(task,'The boat is backing off through the surf to stand off.');}
   }else{
    /* For the pickup it waits while there is anybody coming to it, and not past its time. */
    const coming=task.team.some((id     )=>{const u=this.entity(id);return u&&u.alive&&!u.mounted&&(u.exfil&&u.exfil.host===b||task.open);});
    if(b.done&&(!coming||this.time>(b.awaitUntil||0))&&!this.egressing(b)){b.state='DEPARTING';}
   }
   break;
  }
  case 'BACKING':{
   if(go({x:surf-4,y:b.y},2.6,true)<.8){b.state='STANDOFF';}
   if(b.returning&&b.pickup){b.state='RETURNING';b.phase='pickup';}
   break;
  }
  case 'STANDOFF':{
   go({x:B.standoff,y:b.y},B.speed);
   if(b.returning){b.state='RETURNING';b.phase='pickup';if(!b.pickup)b.pickup=task.pickup||this.boatPickup(task,this.entity(task.casualtyId));}
   break;
  }
  case 'DEPARTING':{
   /* Off the bottom backwards, then turn and run. */
   if(b.x>surf-2)go({x:surf-6,y:b.y},2.8,true);
   else go({x:-75,y:b.y},B.speed);
   if(b.x<-70){b.state='GONE';this.hostLeft(task,b);this.narrate(task,'The boat is out to sea.');}
   break;
  }
 }
};
/* Hit. Badly enough and it goes down where it is: whoever was in it is in the water. */
P.sinkBoat=function(task     ,b     ){
 b.state='SUNK';b.sunkAt=this.time;b.speed=0;
 (task.wrecks??=[]).push(b);
 const aboard=this.units.filter((u     )=>u.aboardHost===b&&!u.dead);
 aboard.forEach((u     ,i     )=>{
  this.letOff(u,b);
  u.x=clamp(b.x+CinderDMath.cos(i*2.3)*1.6,-3,this.map.w-2);u.y=clamp(b.y+CinderDMath.sin(i*2.3)*1.6,2,this.map.h-2);CinderSim.menMoved();
  if(u.alive&&this.waterDepth&&this.waterDepth(u.x,u.y)>EX.swim.depth){u.swimming=true;u.posture='prone';}
 });
 this.log('RECOVERY','The boat has been sunk'+(aboard.length?' with '+aboard.length+' aboard':'')+'.');
 if(task.open)this.narrate(task,'The boat has been sunk'+(aboard.length?'. Everybody in it is in the water.':'.'));
};
/* Who shoots at it: everybody on the beach who can see it, with what he has. Moving fast through the surf
   it is hard to hit; on the bottom, loading, it is not. */
P.engageBoat=function(task     ,b     ,dt     ){
 const B     =EX.boat;
 if(this.time<(b.engageAt||0))return;
 b.engageAt=this.time+.5;
 const point={x:b.x,y:b.y,posture:'crouch',vehicle:true};
 const moving=b.speed>5?.35:b.speed>1?.65:1;
 let damage=0,shooters=0;
 for(const v of this.units){
  if(!v.alive||v.team===0||v.zombie||v.editorRemoved||v.pw||v.incapacitated||v.resting)continue;
  const d=dist(v,b);
  if(d>B.range||!this.sight(v,point))continue;
  if(d<B.counted)shooters++;
  const reach=Math.pow(clamp(1-d/B.range,0,1),B.falloff);
  const chance=(B.hitPer[v.weapon]??B.hitPer.default)*reach*moving*clamp(1-(v.suppression||0),.25,1);
  if(this.random()<chance*.5){damage+=(B.damage[v.weapon]??B.damage.default);b.hits++;}
  if(d<B.counted)v.intent='Engaging the boat';
 }
 if(!damage)return;
 b.hp-=damage;
 if(!b.underFire){b.underFire=true;this.narrate(task,'The boat is being engaged'+(shooters?' from '+shooters+(shooters===1?' position.':' positions.'):'.'));}
};

/* Swimming: low in the water, slow, nothing in his hands but the man he is towing. */
P.stepSwimmer=function(u     ,to     ,dt     ,towing     ){
 const d=dist(u,to);
 if(d<1.2)return true;
 const deep=this.waterDepth?this.waterDepth(u.x,u.y):0;
 const sh=this.shore;
 u.swimming=deep>EX.swim.depth||!!(sh&&u.x<this.shoreDeep(u.y));
 const pace=u.swimming?(towing?EX.swim.towed:EX.swim.pace):1.2;
 const a=CinderDMath.atan2(to.y-u.y,to.x-u.x),step=Math.min(d,pace*dt);
 const nx=u.x+CinderDMath.cos(a)*step,ny=u.y+CinderDMath.sin(a)*step;
 /* In the water there is nothing to walk round; ashore the ordinary rules. */
 if(u.swimming||!this.blocked(nx,ny,.3)){u.x=nx;u.y=ny;}
 else{u.x=Math.max(-8,u.x-step);}
 u.angle=a;u.path=[];u.goal=null;u.roe='hold';u.aimTarget=null;
 u.posture=u.swimming?'prone':'crouch';
 u.intent=u.swimming?(towing?'Swimming out, towing him':'Swimming out to sea'):'Into the water';
 return u.x<-5;
};
/* The last way off a beach: everybody into the sea, the casualty towed by whoever has him. */
P.extractionSwim=function(task     ,up     ,casualty     ,dt     ,detachment     ){
 const bearer=this.extractionMedic(task,up,casualty);
 if(!task.swimNoted){task.swimNoted=true;this.narrate(task,'No boat left. Into the sea with him: they are swimming him out.');this.log('RECOVERY',task.detachment+' is swimming out with '+task.casualtyName+'.');}
 let off=false;
 if(bearer){
  const done=this.stepSwimmer(bearer,{x:-6,y:bearer.y},dt,true);
  casualty.x=bearer.x-CinderDMath.cos(bearer.angle||0)*.9;casualty.y=bearer.y-CinderDMath.sin(bearer.angle||0)*.9;casualty.carriedBy=bearer.id;casualty.laidOut=null;
  if(done){bearer.editorRemoved=true;bearer.alive=false;bearer.extractedOff=true;bearer.swimming=false;off=true;}
 }
 for(const u of up)if(u!==bearer){
  if(this.stepSwimmer(u,{x:-6,y:clamp(u.y,3,this.map.h-3)},dt,false)){u.editorRemoved=true;u.alive=false;u.extractedOff=true;u.swimming=false;}
 }
 if(off)this.recoverCasualty(task,casualty,detachment);
};

/* Whether they can bring him home: somebody of them is with him, and the fire on them is not the kind that
   would cost a man to do it. */
P.heavyFireOn=function(up     ){
 let n=0;
 for(const v of this.units){
  if(!v.alive||v.team===0||v.zombie||v.editorRemoved||v.pw||v.incapacitated)continue;
  if(up.some((u     )=>u.alive&&dist(u,v)<150&&(v.seen||[]).includes(u.id)))n++;
 }
 return n;
};
P.mayBringHome=function(task     ,up     ,casualty     ){
 const onFoot=up.filter((u     )=>u.alive&&!u.mounted);
 if(onFoot.length<2)return false;
 if(!onFoot.some((u     )=>dist(u,casualty)<30))return false;
 return this.heavyFireOn(onFoot)<2;
};

/* ---- hooks into the rest of it ---------------------------------------------------------------- */

/* An operator is under orders from this file. The planner may not have him, and neither may
   the stance, the reins or the formation layer. */
P.thinkUnit=function(u     ){
 if(u&&u.isOperator&&u.alive){
  this.perceive?.(u);
  /* He still shoots at what `operatorContact` told him to shoot at, through the ordinary
     firing path, and at nothing else. */
  if(u.roe==='free'&&u.seen&&u.seen.length)baseThink.call(this,u);
  return;
 }
 baseThink.call(this,u);
};

/* An operator does not go off to look after somebody else's casualty: his own are looked after by
   extractionOwnDown. The ordinary first aid used to take him whenever he was weapons-free and walk him off
   the task to the nearest man down — with a grenade among them, the man beside him (Factions 4.3). */
const baseFindCasualty=P.findCasualty;
if(baseFindCasualty)P.findCasualty=function(u     ){if(u&&u.isOperator)return null;return baseFindCasualty.call(this,u);};

const baseBlast=P.blast;
if(baseBlast)P.blast=function(p     ){
 const r=baseBlast.apply(this,arguments);
 /* A shell or a bomb in the water beside a boat (Hunters 4.2). */
 for(const b of this.boats||[]){
  if(b.state==='GONE'||b.state==='SUNK'||!p)continue;
  const d=Math.hypot(b.x-p.x,b.y-p.y),R=6*Math.max(.5,p.blastScale||1);
  if(d<R)b.hp-=Math.round(180*(1-d/R)*Math.max(.5,p.blastScale||1));
 }
 return r;
};
P.step=function(dt     ){
 baseStep.call(this,dt);
 if(this.result||!this.extraction)return;
 for(const task of this.extraction.tasks){
  /* A task that is over still has its vehicle or aircraft on the field until they have left it — with
     the team and the man in them. It used to stop being driven the moment the task closed, which is
     why the recovery vehicle never left. */
  const vehicle=task.vehicle&&!task.vehicle.departed;
  const aircraft=task.aircraft&&task.aircraft.state!=='GONE';
  const boat=task.boat&&task.boat.state!=='GONE'&&task.boat.state!=='SUNK';
  if(!task.open&&!vehicle&&!aircraft&&!boat)continue;
  if(task.vehicle)this.stepExtractionVehicle(task,dt);
  if(task.aircraft)this.stepExtractionAircraft(task,dt);
  if(task.boat)this.stepExtractionBoat(task,dt);
 }
 this.updateExtraction(dt);
 this.stepExfil(dt);
};

/* What the interface reads. */
P.extractionReport=function(){
 const x=this.extraction;
 if(!x)return null;
 return{
  open:x.tasks.filter((t     )=>t.open).map((t     )=>({
   id:t.id,casualty:t.casualtyName,detachment:t.detachment,method:t.method,
   state:t.state,reach:t.reach,compromised:t.compromised,
   seconds:Math.round(this.time-t.raisedAt),
   stabilised:t.stabilised,
   team:t.team.map((id     )=>this.entity(id)).filter((u     )=>u&&u.alive&&!u.incapacitated).length,
   of:t.team.length,
   aircraft:t.aircraft?{state:t.aircraft.state,
    hp:Math.round(t.aircraft.hp/t.aircraft.maxHp*100),hits:t.aircraft.hits}:null,
   narrative:t.narrative.slice(0,5)
  })),
  history:x.history,
  detachments:this.extractionDetachments().map((d     )=>({
   name:d.name,operators:d.operators.length,lean:d.lean,
   tasks:d.tasks,recovered:d.recovered,compromised:d.compromised,lost:d.lost,
   rate:d.tasks?Math.round(d.recovered/d.tasks*100):null,
   methods:d.methods
  }))
 };
};

if(typeof module!=='undefined'&&module.exports)module.exports={EX};
})(typeof globalThis!=='undefined'?globalThis:this);
