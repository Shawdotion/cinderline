/* GENERATED from src/ai-company.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Command 2.2 — the company commander.

   One man per side decides what the whole side is doing, from what has reached him. He takes a
   MISSION from the operation — seize these, hold these, get out — and turns it into a TASK for
   every section he commands:

     - He picks a main effort: the objective that is worth most against what he believes is on
       it and how far away it is.
     - If he knows of nobody there he advances to contact: one section leads, one overwatches it.
     - If he knows of somebody there he estimates the odds. With enough of an advantage he makes
       a deliberate attack — a base of fire sited off the axis where it can see the objective, an
       assault that comes in from a different angle so the fire can be kept on until the last
       moment, and a reserve. Without it he does not attack: he fixes the position and holds, and
       asks for fire.
     - Ground already held is held by somebody.

   His estimate is his PICTURE (ai-picture.js): reports that reached him over the net. A
   commander who has not heard from a section plans on where it last was. The player's own stance
   is the same set of levers the enemy commander pulls, so pressing, holding and pulling out mean
   the same thing on both sides. And modes no longer rewrite plans after the fact: a mode says
   what the mission is (`missionFor`), and the commander plans it. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const setup=P.setup,step=P.step,bodyStance=P.setStance;

const COMPANY={
 cadence:8,                // seconds between a commander's plans
 minTask:22,               // seconds a section is left on a task before it can be given another
 attackGroup:3,            // sections an attack wants: fire, assault, and a second assault or reserve
 sbfRange:[70,150],        // metres from the objective of a base of fire
 flank:70,                 // metres from the objective of the assault's flanking point
 defendNear:120,           // a held objective with reported enemy this close gets a section
 lostAt:.25,               // strength (as reported) at which a section is pulled out
 mainMin:50,               // seconds before he will even consider moving the main effort
 switchMargin:60,          // how much better another objective has to look before the weight moves
 mainHold:120,             // ...and how long he sticks with his choice before looking again
 coverBy:95,               // enemy this close to an objective is covering it
 forget:60,                // seconds after the last report on an objective before it is "empty" again
 commitFor:300             // seconds after the last report that an attack on its way is still pressed (7.310, EST)
};
S.companyModel=COMPANY;

/* ---- stance: the levers ----------------------------------------------------------------------

   Every field is a lever the commander reads. `attackRatio` is the one that matters most: how
   many of ours to each of theirs he wants before he will attack a position at all. */
const STANCES     ={
 balanced:{key:'balanced',label:'Balanced',short:'BAL',
  note:'Fire and movement in the ordinary proportions. The default.',
  detail:'Attack a position when the odds are about four to three, with a base of fire and a flanking '+
   'assault; hold what is taken; pull a section out when it is broken.',
  attackRatio:1.3,push:1,fire:1,spacing:1,breakAt:1,cover:1,recover:1,supportUse:1},
 aggressive:{key:'aggressive',label:'Aggressive',short:'AGG',
  note:'Close with them. Take the ground and pay for it.',
  detail:'Attacks on even odds, shorter preparation before an assault, assaults that press through '+
   'heavier losses, and sections that attack off the line of march. Wins ground quickly and it is '+
   'how you lose a company.',
  attackRatio:1.05,push:1.5,fire:.6,spacing:.9,breakAt:.6,cover:.6,recover:.7,supportUse:1.25},
 hold:{key:'hold',label:'Hold the line',short:'HOLD',
  note:'Nobody moves forward. Hold what we have and make them come to us.',
  detail:'No attacks. Every section occupies fighting positions where it is or on ground already '+
   'held, and stays in them.',
  attackRatio:Infinity,push:0,fire:1.4,spacing:1.1,breakAt:1.6,cover:1.6,recover:1.25,supportUse:1.1},
 defensive:{key:'defensive',label:'Defensive',short:'DEF',
  note:'Give ground rather than men. Trade space for the company.',
  detail:'No attacks; sections fall back to positions behind the line they are on, and break '+
   'contact early.',
  attackRatio:Infinity,push:-.5,fire:1.3,spacing:1.2,breakAt:1.9,cover:1.8,recover:1.35,supportUse:1.4},
 concentrate:{key:'concentrate',label:'Concentrate forward',short:'MASS',
  note:'Everybody up. One weight of men and fire on a narrow frontage.',
  detail:'Every section on the main effort and nobody left holding anything else. Overwhelming '+
   'local weight, and the worst formation there is to be caught in by a mortar.',
  attackRatio:1.3,push:1.2,fire:.9,spacing:.6,breakAt:.85,cover:.8,recover:1,supportUse:1,converge:1},
 dispersed:{key:'dispersed',label:'Dispersed',short:'DISP',
  note:'Spread out. Nothing worth a shell in one place.',
  detail:'Wide intervals and two separate efforts on two objectives. Slow, hard to coordinate, and '+
   'the only sensible answer to artillery.',
  attackRatio:1.8,push:.9,fire:1.1,spacing:1.8,breakAt:1.2,cover:1.2,recover:.9,supportUse:1,converge:-1},
 withdraw:{key:'withdraw',label:'Withdraw',short:'WDR',
  note:'Break contact and get out. Wounded first.',
  detail:'Every section breaks contact by fire teams toward the start line, and transport is brought '+
   'forward for whoever cannot walk.',
  attackRatio:Infinity,push:-1,fire:1.2,spacing:1.3,breakAt:9,cover:1.5,recover:1.8,supportUse:1.5,procedure:true}
};
S.stances=STANCES;
P.stanceOf=function(team     ){return STANCES[(this.stances||{})[team]]||STANCES.balanced;};

P.setStance=function(team     ,key     ){
 /* battlefield.js has an older `setStance(ids,posture)` for a man's body position. That one is
    called with an array; this one with a side. */
 if(Array.isArray(team))return bodyStance?bodyStance.call(this,team,key):undefined;
 const stance=STANCES[key];
 if(!stance)return'There is no such stance.';
 this.stances??={};
 if(this.stances[team]===key)return null;
 this.stances[team]=key;
 this.stanceSince??={};this.stanceSince[team]=this.time;
 /* Changing the stance is a new plan for the whole side, now — not whenever each section is
    next due for one. */
 const co=this.companyNode?.(team);if(co)co.nextAt=0;
 if(stance.procedure)this.log('STANCE / '+stance.short,stance.note+' '+this.withdrawalNote(this.withdrawalMeans(team)));
 else this.log('STANCE / '+stance.short,stance.note);
 return null;
};

/* ---- withdrawal: who can be carried and how long it takes --------------------------------------- */
const LIFT={perStretcher:2,walkingPace:1.25,carryPace:.85};
P.withdrawalMeans=function(team     ){
 /* (The evacuation 7.87: not a civilian's car on the road, now that cars have seats; the army does not command them) */
 const vehicles=(this.vehicles||[]).filter((v     )=>v.team===team&&!v.civilian&&!v.editorRemoved&&!v.destroyed&&!v.knockedOut&&(v.fire||0)<.4&&
  (this.vehicleMobility?this.vehicleMobility(v)>.2:v.hp>0));
 let seats=0;
 const free=(v     )=>Math.max(0,(this.vehicleClass(v).seats||0)-((v.occupants||[]).filter((o     )=>!o.dismounted).length));
 for(const v of vehicles)seats+=free(v);
 const men=this.units.filter((u     )=>u.alive&&u.team===team&&!u.zombie);
 const walking=men.filter((u     )=>!u.incapacitated),stretcher=men.filter((u     )=>u.incapacitated);
 const need=stretcher.length*LIFT.perStretcher;
 const distance=Math.round(this.withdrawalDistance(team));
 return{vehicles:vehicles.filter((v     )=>(this.vehicleClass(v).seats||0)>0).map((v     )=>({id:v.id,name:this.vehicleClass(v).name,seats:free(v),
   mobility:this.vehicleMobility?Math.round(this.vehicleMobility(v)*100)/100:1})),
  seats,walking:walking.length,stretcher:stretcher.length,liftShortfall:Math.max(0,need-seats),
  carriedByHand:Math.max(0,need-seats)/LIFT.perStretcher,distance,
  seconds:Math.round(distance/(Math.max(0,need-seats)>0?LIFT.carryPace:LIFT.walkingPace))};
};
P.withdrawalDistance=function(team     ){
 const men=this.units.filter((u     )=>u.alive&&u.team===team&&!u.zombie);
 if(!men.length)return 0;
 const home=this.rallyPoint(team,{x:men[0].x,y:men[0].y});
 return men.reduce((a     ,u     )=>Math.max(a,dist(u,home)),0);
};
P.withdrawalNote=function(m     ){
 const parts=[m.walking+' on their feet'];
 if(m.stretcher)parts.push(m.stretcher+' who cannot walk');
 const carriers=m.vehicles.filter((v     )=>v.seats>0).length;
 parts.push(m.seats?m.seats+' free seat'+(m.seats===1?'':'s')+' across '+carriers+' vehicle'+(carriers===1?'':'s')
  :m.vehicles.length?'every seat already full':'nothing running that carries anybody');
 let end;
 if(!m.stretcher)end='Everybody walks. About '+Math.max(1,m.seconds)+' s to the start line.';
 else if(m.liftShortfall>0)end=Math.ceil(m.carriedByHand)+' going out by hand over '+m.distance+' m — about '+
  Math.max(1,m.seconds)+' s, and the party carrying them is not fighting.';
 else end='The casualties ride. About '+Math.max(1,m.seconds)+' s to the start line.';
 return parts.join(', ')+'. '+end;
};
/* Transport forward to the casualties during a withdrawal. */
P.stepWithdrawal=function(){
 for(const team of [0,1]){
  if(!this.stanceOf(team).procedure)continue;
  if(this.time<(this.withdrawAt?.[team]||0))continue;
  (this.withdrawAt??={})[team]=this.time+3;
  this.withdrawalState??={};this.withdrawalState[team]=this.withdrawalMeans(team);
  const stretcher=this.units.filter((u     )=>u.alive&&u.team===team&&u.incapacitated);
  if(!stretcher.length)continue;
  for(const v of (this.vehicles||[]).filter((v     )=>v.team===team&&!v.civilian&&!v.evac&&!v.editorRemoved&&!v.destroyed&&!v.knockedOut&&(this.vehicleClass(v).seats||0)>0)){
   const casualty=stretcher.sort((a     ,b     )=>dist(v,a)-dist(v,b))[0];if(!casualty)break;
   if(dist(v,casualty)>6){v.path=this.pathTo(v,{x:casualty.x,y:casualty.y},true);v.intent='Coming forward for casualties';}
   else v.intent='Loading casualties';
  }
 }
};

/* ---- the opposing commander's stance ----------------------------------------------------------

   What the AI side's commander decides about the battle, read out of his own strength (which he
   knows), how pinned his men are (which he knows), how much ground he holds (which he knows) and
   what he believes is in front of him (which he estimates). */
/* (Head count 7.112) A crew is not one of his sections: a vehicle's (crewmen.ts, armor.js: a hull's, a landing craft's, a
   ship's watch), an aircraft's (inseat.ts, aew-crew.js, rotors.ts, ejection.js) or a drone team (drone-crews.js). Each is a
   squad of the battle, flagged as a crew or named one ("BLUE CREW 12", "BERKUT 2 CREW"), as reorganisation.js reads them. */
P.crewSquad=function(q     ){return !!q&&(!!q.vehicleCrew||!!q.droneCrew||q.aircrewOf!=null||!!q.crew||/(^| )CREW( |$)/.test(String(q.key||'')));};
const HEAD=S.headCountModel||(S.headCountModel={on:true});
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('headCountModel'))L.push('headCountModel');}
/* What he knows of his own strength: the men he has (on their feet or aboard) against the establishment he began with. */
P.commanderStrength=function(team     ){
 /* ...and the men he has aboard are his (Beachhead 4.6): counted as gone, a company still in its landing craft
    read as down to nothing, and its commander went onto the defensive — "giving ground rather than men" — before
    the first ramp went down. */
 /* (In the seat 7.111) ...and an aircraft's crew are not one of his sections: each aircraft's crew is a squad of the
    battle (inseat.ts, aew-crew.js), seated where no count of his men finds them, and its establishment counted without
    them made a raid's commander read his helicopters' sixteen aircrew as men lost (71% strength before a shot, 40 of 56: massing
    forward instead of closing). */
 /* (Head count 7.112) ...and his rifles alone, as ownStrength (ai-picture.js) has long counted them: every crew out of the
    establishment and the count alike. A crew's establishment counted with none of its men (seated where no count of his
    men finds them; a drone team left out of the count by name) had every side with vehicles read itself weaker than it
    was before a shot: a beach landing's company at 48%, its landing craft's and ships' thirty-nine crewmen men it never
    had, so that it could never be aggressive and went defensive having lost 10 of its 36 riflemen, not 24. */
 const crews=HEAD.on?new Set((this.squads||[]).filter((s     )=>s.team===team&&this.crewSquad(s)).map((s     )=>s.key))
  :S.rotorSeatModel&&S.rotorSeatModel.on?new Set((this.squads||[]).filter((s     )=>s.team===team&&s.aircrewOf!=null).map((s     )=>s.key)):null;
 const men=this.units.filter((u     )=>(u.alive||this.embarked?.(u))&&u.team===team&&!u.zombie&&!u.incapacitated&&!u.dead&&!u.droneCrew&&!(crews&&crews.has(u.squad)));
 const squads=(this.squads||[]).filter((s     )=>s.team===team&&!s.retired&&!(crews&&crews.has(s.key)));
 const initial=squads.reduce((n     ,s     )=>n+(s.initial||0),0)||men.length||1;
 const strength=men.length/initial;
 return{men,initial,strength};
};
P.commanderStance=function(team     ){
 const {men,strength}=this.commanderStrength(team);
 const pressure=men.length?men.reduce((n     ,u     )=>n+u.suppression,0)/men.length:0;
 const ammo=men.length?men.reduce((n     ,u     )=>n+clamp(u.rounds/Math.max(1,this.ensureWeapon(u).magazine),0,1),0)/men.length:1;
 const holding=(this.sectors||[]).filter((s     )=>s.owner===team).length,total=(this.sectors||[]).length||1;
 const mine=this.ownStrength(team),theirs=this.believedStrength(team);
 const odds=theirs>0?mine/theirs:null;
 if(strength<.35)return{key:'defensive',why:'down to '+Math.round(strength*100)+'% strength: giving ground rather than men'};
 if(ammo<.25)return{key:'hold',why:'ammunition low across the force: holding what we have'};
 if(pressure>.55)return{key:'dispersed',why:'the whole line is pinned: spreading out to get out from under it'};
 if(odds!==null&&odds<.8&&holding)return{key:'hold',why:'we believe they outnumber us: holding '+holding+' sector'+(holding>1?'s':'')};
 if(holding/total>=.6&&strength>.7)return{key:'hold',why:'holding '+holding+' of '+total+' sectors: making them come to us'};
 if(strength>.8&&holding===0&&(odds===null||odds>1.2))return{key:'aggressive',why:'at full strength with nothing held: closing with them'};
 if(strength>.6&&holding/total<.4&&(odds===null||odds>1))return{key:'concentrate',why:'behind on ground: massing forward on one frontage'};
 return{key:'balanced',why:'fire and movement in the ordinary proportions'};
};
/* A sandbox placement and a lab bench are experiments: nothing here decides anything in them. */
/* Scenes the command model stays out of: the single-actor weapons lab. The sandbox used to be one, and
   ran its men on a script of its own; since Combined Arms 3.0 it runs the game's AI (sandbox.js). */
P.aiAuthoredScene=function(){return this.mode==='lab';};
P.stepCommanderStance=function(){
 if(this.aiAuthoredScene())return;
 for(const team of [0,1]){
  if(this.playerHolds&&this.playerHolds(team)&&this.reinsDefault!=='auto')continue;   /* (7.380) a side the player holds: his stance */
  if(this.time<(this._stanceAt?.[team]||0))continue;
  (this._stanceAt??={})[team]=this.time+18;
  const want=this.commanderStance(team);
  if(!want||this.stances?.[team]===want.key)continue;
  this.setStance(team,want.key);
  this.commandEvent?.(team,'DECISION','Stance: '+want.key.toUpperCase()+' — '+want.why);
 }
};

/* ---- the mission -----------------------------------------------------------------------------------

   What the operation asks of a side. The default is the district fight: take and hold the
   sectors. Modes wrap this and say something else. Objectives are ground, which a side knows the
   ownership of; nothing here reads the other side's men. */
P.missionFor=function(team     ){
 /* A mode that has something to say says it here. Later files are asked first, so the end of an
    operation (aftermath.js) outranks the mode that was being fought. */
 const hooks=S.missionHooks||[];
 for(let i=hooks.length-1;i>=0;i--){const m=hooks[i].call(this,team);if(m)return m;}
 const sectors=this.sectors||[];
 if(!sectors.length)return{type:'HOLD'};
 return{type:'SEIZE',objectives:sectors.map((s     )=>({id:s.id,x:s.x,y:s.y,r:S.sectorRadius||12,weight:s.weight||1,owner:s.owner,name:s.name}))};
};
/* Where a side falls back to. */
P.rallyPoint=function(team     ,from     ){
 if(this.rallyFor){const r=this.rallyFor(team,from);if(r)return r;}
 if(this.bases&&this.bases[team]!==undefined&&this.bases[0]!==this.bases[1])
  return this.standable({x:this.bases[team],y:clamp(from?from.y:this.map.h/2,8,this.map.h-8)});
 return this.standable({x:this.map.w/2,y:this.map.h/2});
};

/* ---- planning ------------------------------------------------------------------------------------- */

/* The sections a commander can task, and what he knows of each. */
P.companySections=function(team     ){
 const co=this.companyNode(team);
 const out=[];
 for(const squad of this.squads||[]){
  if(squad.team!==team||squad.destroyed)continue;
  if(!this.sectionUnderAI(squad.key,team))continue;
  const node=this.commandNet?.squads?.[squad.key];
  if(!node||!this.sectionLeader(squad.key))continue;
  const men=this.sectionMembers(squad.key);
  const aboard=this.units.filter((u     )=>u.squad===squad.key&&this.embarked?.(u)).length;
  if(men.length+aboard<1)continue;
  /* What he knows: the last SITREP, or at the start of an operation, where he put them. A report with nobody in it (a
     section still in its boats) says nothing of where it is. And when the last report is old, what he can see for
     himself: his own section, and a section whose men are in his sight (Shores 5.9). A section with no radio reports by
     voice; a landing's commander, with a report a quarter of an hour old from the boats, kept telling a section lying
     at the foot of the wall to get off the sand for the rest of the battle — and his own section too. */
  const r0=co&&co.readiness[squad.key],r=r0&&r0.men>0?r0:null;
  const known=r&&this.time-r.time<30?r:null;
  const centroid=()=>{const m=men.filter((u     )=>!u.injury||u.injury.mobility==='walk'),g=m.length?m:men;
   return{x:g.reduce((s     ,u     )=>s+u.x,0)/g.length,y:g.reduce((s     ,u     )=>s+u.y,0)/g.length};};
  let at=known?{x:known.x,y:known.y}:null;
  if(!at&&men.length){
   const cdr=this.companyCommander(team);
   if(this.time<20||cdr&&(cdr.squad===squad.key||men.some((u     )=>dist(u,cdr)<200&&this.sight(cdr,u))))at=centroid();
  }
  if(!at&&r)at={x:r.x,y:r.y};
  if(!at)continue;
  out.push({key:squad.key,squad,at,men:known?known.men:men.length+aboard,pressure:known?known.pressure:0,ammo:known?known.ammo:1,
   status:known?known.status:null,mg:men.filter((u     )=>u.weapon==='MG').length,at_:men.filter((u     )=>u.weapon==='AT').length,
   type:squad.type,initial:squad.initial||men.length,task:this.sectionAI?.[squad.key]?.task||null});
 }
 return out;
};

function segDist(p     ,a     ,b     ){const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy||1,t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/l,0,1);return Math.hypot(a.x+dx*t-p.x,a.y+dy*t-p.y);}
let serial=0;
function task(type     ,at     ,extra     ){return{id:'t'+(++serial),type,at:{x:at.x,y:at.y},...extra};}
S._newTask=task;

/* Which way a position should face: the reported enemy nearest it, or the way the enemy is. */
P.faceFor=function(team     ,at     ,picture     ){
 const mass=this.contactMass(picture||this.picture(team),at,250);
 if(mass)return{x:mass.x,y:mass.y};
 const b=this.enemyBearing(team,at);
 return{x:at.x+CinderDMath.cos(b)*60,y:at.y+CinderDMath.sin(b)*60};
};
/* Ground worth holding near a place: somewhere with cover from the direction that matters and a
   view out towards it, and enough of that cover for a section. A commander told to hold does not
   hold the patch of open ground his men happened to be standing on when he was told; he looks
   round for the nearest wall, bank or building, and puts them there. */
P.positionNear=function(team     ,near     ,face     ,opts     ){
 opts=opts||{};
 const radius=opts.radius||35,threat={x:face.x,y:face.y};
 const cands=this.coverCandidates(near,radius);
 let best=null,score=Infinity;
 const seen       =[];
 /* Whether each candidate is protected, asked once: the room count below asked it again of every
    neighbour of every candidate — a ray each, a few hundred candidates, tens of thousands of rays in
    one plan and a visible hitch. Same answers, in the same order. */
 const prot=new Array(cands.length);
 const protAt=(i     )=>prot[i]??(prot[i]=this.protectedAt(cands[i],threat));
 for(let i=0;i<cands.length;i++){
  const c=cands[i];
  if(seen.some(s=>dist(s,c)<3))continue;seen.push(c);
  if(this.blocked(Math.round(c.x),Math.round(c.y),.3))continue;
  if(!protAt(i))continue;
  const view=this.viewFrom(c,threat,'stand')||this.viewFrom(c,threat,'crouch');
  /* How many more protected spots are within a few metres: a section needs somewhere for seven. */
  let room=0;for(let j=0;j<cands.length;j++){const d=cands[j];if(d!==c&&dist(d,c)<8&&protAt(j))room++;}
  const back=opts.forward?0:Math.max(0,(dist(c,threat)-dist(near,threat)))*.2;
  const s=dist(c,near)*.6+back+(view?0:10)-Math.min(room,6)*1.6;
  if(s<score){score=s;best={x:Math.round(c.x),y:Math.round(c.y),view,room};}
 }
 return best||this.standable(near);
};
/* What fire onto an objective is laid on (Honours 2.8): where the side believes the enemy there is
   looking from — its reports and its brief — or, knowing nothing, the objective's near edge. The middle
   of a copse or of a building is seen from nowhere, and a base of fire that looked for ground with a view
   of the middle of the copse found none, lay down on the start line a hundred and thirty metres back
   with nothing in sight, and spent the attack saying it had no clear shot. */
P.fireMarks=function(team     ,obj     ,from     ){
 const eyes=(this.knownEyes?this.knownEyes(team):[]).filter((e     )=>dist(e,obj)<35);
 if(eyes.length)return eyes;
 const out=[{x:obj.x,y:obj.y}];
 if(from){
  const d=dist(from,obj)||1,ux=(from.x-obj.x)/d,uy=(from.y-obj.y)/d;
  for(const [f,s] of [[10,0],[8,8],[8,-8]])out.push({x:obj.x+ux*f-uy*s,y:obj.y+uy*f+ux*s});
 }
 return out;
};
/* A base-of-fire position: off the axis, at range, where what it is to fire on can be seen from. */
P.sbfPosition=function(team     ,obj     ,from     ,side     ){
 const marks=this.fireMarks(team,obj,from);
 /* Seen from a fire position: a man kneeling behind something, not a man standing up in the open. */
 const sees=(p     )=>{let n=0;for(const m of marks)if(this.viewFrom(p,m,'crouch'))n++;return n;};
 const enough=Math.min(2,marks.length);
 /* First choice: good ground near where the section already is, if it can see what it is to fire on. */
 const near=this.positionNear(team,from,obj,{radius:30,forward:true});
 if(near&&dist(near,obj)<COMPANY.sbfRange[1]*1.1&&dist(near,obj)>40&&sees(near)>=enough)return near;
 const theta=CinderDMath.atan2(from.y-obj.y,from.x-obj.x);
 const d0=clamp(dist(from,obj)*.6,COMPANY.sbfRange[0],COMPANY.sbfRange[1]);
 /* The ground that sees most of it, taken as soon as something sees enough; closer in only if nothing
    further out sees anything. */
 let best=null,most=0;
 for(const ang of [.6,.35,.9,0,-.35]){for(const r of [d0,d0*.8,d0*1.2,70,55]){
  const p=this.standable({x:obj.x+CinderDMath.cos(theta+side*ang)*r,y:obj.y+CinderDMath.sin(theta+side*ang)*r});
  const n=sees(p);
  if(n>most){best=p;most=n;if(n>=enough)return p;}
 }}
 return best||this.standable({x:obj.x+CinderDMath.cos(theta)*d0,y:obj.y+CinderDMath.sin(theta)*d0});
};
/* Where to look for a man who is not where he was last seen (Combined Arms 3.0): the places near that
   spot that the searcher cannot see from where he stands — behind the pillar, round the end of the
   crate — nearest first, and not a place already looked at. Searching is what a man does when he
   reaches the spot and it is empty; settling down there as if it had been taken was the old answer,
   and a knife fighter sat ten metres from a pistol for four minutes. */
P.searchPoint=function(team     ,from     ,last     ,looked     ){
 looked=looked||[];
 let best=null,score=Infinity;
 for(const r of [5,9,13])for(let i=0;i<10;i++){
  const a=i*Math.PI/5+r*.3;
  const p=this.standable({x:last.x+CinderDMath.cos(a)*r,y:last.y+CinderDMath.sin(a)*r});
  if(p.x<2||p.y<2||p.x>this.map.w-2||p.y>this.map.h-2)continue;
  if(this.blocked(Math.round(p.x),Math.round(p.y),.35))continue;
  if(looked.some((l     )=>dist(l,p)<4))continue;
  if(this.viewFrom&&this.viewFrom(from,p,'stand'))continue;
  const s=dist(p,last)+dist(p,from)*.4;
  if(s<score){score=s;best=p;}
 }
 return best;
};
/* Which side to go round (Honours 2.8). The side was a coin fixed by the objective's number and the
   team, so half of all flanking assaults went up the open side of the ground while a sunken lane
   ran along the other. A commander looks at the ground: the flank whose route the objective can see
   least of is the one he takes, and the habit decides only between two that are much the same. */
P.bestFlank=function(obj     ,from     ,side     ){
 const a=this.flankPoint(obj,from,side),b=this.flankPoint(obj,from,-side);
 if(!this.routeExposure)return a;
 const eye={x:obj.x,y:obj.y};
 const seen=(p     )=>this.routeExposure(from,p,eye)+this.routeExposure(p,obj,eye)*.7;
 return seen(b)<seen(a)-.08?b:a;
};
P.flankPoint=function(obj     ,from     ,side     ){
 const theta=CinderDMath.atan2(from.y-obj.y,from.x-obj.x)-side*1.0;
 /* No further out than the ground and the distance allow (Honours 2.8): seventy metres off an
    objective thirty metres from the start line is off the edge of the shoot house, and the section
    spent its bout walking into the corner the router clamped it to. */
 const r=Math.min(COMPANY.flank,Math.max(18,dist(from,obj)*.6));
 return this.standable({x:obj.x+CinderDMath.cos(theta)*r,y:obj.y+CinderDMath.sin(theta)*r});
};

P.companyPlan=function(team     ){
 const co=this.companyNode(team);
 if(!co)return;
 const cdr=this.companyCommander(team);
 if(!cdr){co.status='NO COMMANDER';return;}
 if(this.time<(co.handoverUntil||0)){co.status='COMMANDER DOWN';return;}
 const secs=this.companySections(team);
 if(!secs.length)return;
 const mission=this.missionFor(team);
 /* An operation can set how hard a side presses — a raid ordered to go in is not called off
    because its commander would rather wait for better odds. */
 const stance=mission.press?{...this.stanceOf(team),...mission.press}:this.stanceOf(team);
 /* An ORDERED attack (a depot exercise: the umpire's scenario is the attack) is not talked out of
    by the force-posture rule, which counts pinned men at a third and so tells a section pinned in
    the open to consolidate — where it is, in the open — for the rest of the bout. It still breaks
    off when it is broken. */
 /* ...and a mission can say that the count is not what decides it without saying how to attack (Beachhead 4.6: a
    landing's commander decides between going now and holding at the wall by his stance). */
 const posture=mission.press&&(mission.press.ordered||mission.press.noPosture)?'NORMAL':this.forcePosture?.[team]||'NORMAL';
 const picture=this.picture(team);
 const tasks     ={},why       =[];
 const centre={x:secs.reduce((s     ,q     )=>s+q.at.x*q.men,0)/Math.max(1,secs.reduce((s     ,q     )=>s+q.men,0)),
               y:secs.reduce((s     ,q     )=>s+q.at.y*q.men,0)/Math.max(1,secs.reduce((s     ,q     )=>s+q.men,0))};
 /* A section that started as one man (a lone survivor, a sniper) is not broken by being one man. */
 const whole=(q     )=>q.men>=Math.min(2,q.initial||2);
 let free=secs.filter(whole);
 /* Broken sections come out, whatever the mission. */
 for(const q of secs){
  if(!whole(q)||q.men<=q.initial*COMPANY.lostAt*stance.breakAt&&q.pressure>.35||q.ammo<.08){
   tasks[q.key]=task('WITHDRAW',this.rallyPoint(team,q.at),{reason:q.ammo<.08?'Out of ammunition: back to replenish':'Broken: back to reorganise'});
   free=free.filter((x     )=>x!==q);
  }
 }
 const withdraw=mission.type==='WITHDRAW'||stance.procedure;
 const canAttack=stance.attackRatio<Infinity&&posture==='NORMAL'&&!withdraw;

 if(withdraw){
  /* (The base 7.92) a withdrawal may leave a rearguard: the sections it names hold with the task it gives them */
  for(const q of free)tasks[q.key]=mission.hold&&mission.hold[q.key]?mission.hold[q.key]:task('WITHDRAW',mission.at||this.rallyPoint(team,q.at),{reason:mission.reason||'Withdrawal ordered: break contact and get clear'});
  why.push('Withdrawing: every section breaking contact');
 }else if(mission.type==='CUSTOM'&&mission.plan){
  /* A mode with a shape of its own — the trench — plans its own tasks, from the same picture. */
  mission.plan.call(this,team,free,picture,tasks,why,stance);
 }else if(mission.type==='DEFEND'){
  this.planDefence(team,mission,free,picture,tasks,why,stance);
 }else if(mission.type==='SECURE'){
  const held=(mission.objectives||[]).filter((o     )=>o.owner===team);
  for(const q of free){
   const o=held.sort((a     ,b     )=>dist(a,q.at)-dist(b,q.at))[0];
   tasks[q.key]=o?task('DEFEND',o,{objectiveId:o.id,reason:mission.reason||'Securing the objective'}):task('DEFEND',q.at,{reason:'Holding'});
  }
  why.push(mission.reason||'Securing what is held');
 }else if(mission.type==='SEIZE'){
  this.planSeize(team,mission,free,picture,tasks,why,stance,canAttack,centre,posture);
 }else{
  for(const q of free)tasks[q.key]=task('DEFEND',q.at,{reason:'Holding'});
 }
 this.issueTasks(team,tasks,why);
 co.status='PLANNED';co.plannedAt=this.time;co.mission=mission.type;
};

P.planDefence=function(team     ,mission     ,free     ,picture     ,tasks     ,why     ,stance     ){
 const positions=(mission.positions||[]).slice();
 if(!positions.length){for(const q of free)tasks[q.key]=task('DEFEND',q.at,{reason:'Holding'});return;}
 const reserveWanted=mission.reserve!==false&&free.length>=Math.max(3,positions.length+1);
 const pool=free.slice();
 /* Most important positions first, each to the nearest section — except that a section already
    holding a position keeps it. Sections that swap sectors every time the picture shifts spend
    the fight walking across the middle of their own position. */
 positions.sort((a     ,b     )=>(b.weight||1)-(a.weight||1));
 const co=this.companyNode(team);
 const holding=co?(co.defence??={}):{};
 const lost=[];
 for(const p of positions){
  if(!pool.length)break;
  if(p.owner!=null&&p.owner!==team&&p.owner!==-1){lost.push(p);continue;}
  const was=p.id!=null&&holding[p.id]?pool.find((q     )=>q.key===holding[p.id]):null;
  if(!was)pool.sort((a     ,b     )=>dist(a.at,p)-dist(b.at,p));
  const q=was||pool[0];
  pool.splice(pool.indexOf(q),1);
  if(p.id!=null){for(const id in holding)if(holding[id]===q.key)delete holding[id];holding[p.id]=q.key;}
  tasks[q.key]=task('DEFEND',p,{face:p.face||null,objectiveId:p.id??null,allRound:!!p.allRound,radius:p.radius||null,reason:p.reason||'Holding '+(p.name||'the position')});
 }
 /* Counter-attack: a position that has been lost is retaken by whoever is left, immediately, and
    before the other side has consolidated it — which is the whole of the doctrine. */
 for(const p of lost){
  if(!pool.length)break;
  pool.sort((a     ,b     )=>dist(a.at,p)-dist(b.at,p));
  const q=pool.shift();
  tasks[q.key]=task('ATTACK',p,{objectiveId:p.id??null,reason:'Counter-attack: retaking '+(p.name||'the position')});
  why.push('Counter-attacking '+(p.name||'a lost position'));
 }
 for(const q of pool){
  const at=mission.reserveAt||q.at;
  tasks[q.key]=reserveWanted?task('RESERVE',at,{reason:'Company reserve'}):task('DEFEND',q.at,{reason:'Holding'});
 }
 why.push('Defending '+positions.length+' position'+(positions.length>1?'s':'')+(reserveWanted?' with a reserve':''));
};

P.planSeize=function(team     ,mission     ,free     ,picture     ,tasks     ,why     ,stance     ,canAttack     ,centre     ,posture     ){
 const co=this.companyNode(team);
 const objectives=mission.objectives||[];
 const held=objectives.filter((o     )=>o.owner===team);
 /* (Pace 7.315) Ground none of his men can walk to (water with no bridge or ford between, ways.ts footReach) is not
    ground to send them at on foot: a commander has his map. On a woodland skirmish (3 km, seed 1) the Harta, 34 m wide
    and 3.2 m deep with nothing across it, kept one side on a strip 200 m wide; its sections were sent at objectives
    over it and stood on the bank for twenty minutes. */
 const across=objectives.filter((o     )=>o.owner!==team&&this.footReach&&!this.footReach(centre,o));
 const unheld=objectives.filter((o     )=>o.owner!==team&&!across.includes(o));
 if(across.length)why.push('No way across to '+across.map((o     )=>o.name||'an objective').join(', ')+' on foot');
 let pool=free.slice();
 const assign=(q     ,t     )=>{tasks[q.key]=t;pool=pool.filter((x     )=>x!==q);};
 const nearest=(list     ,p     )=>list.slice().sort((a     ,b     )=>dist(a.at,p)-dist(b.at,p))[0];
 /* Held ground is held by somebody, unless everything is going forward. */
 if(stance.converge!==1||!canAttack){
  co.holders??={};
  for(const o of held){
   if(!pool.length)break;
   const threat=this.estimateNear(picture,o,COMPANY.defendNear);
   /* Whoever was holding it keeps holding it. */
   const was=co.holders[o.id]&&pool.find((q     )=>q.key===co.holders[o.id].key);
   if(was){assign(was,co.holders[o.id].task);continue;}
   const occupant=nearest(pool,o);
   if(!occupant)break;
   if(threat.men||dist(occupant.at,o)<30||!canAttack||pool.length>2){
    /* Held from cover beside it, facing the way the enemy will come: ground is held by being
       able to shoot at whoever walks onto it, not by standing on the middle of it. */
    const face=this.faceFor(team,o,picture);
    const t=task('DEFEND',this.positionNear(team,o,face,{radius:20}),{face,objectiveId:o.id,reason:'Holding '+o.name});
    co.holders[o.id]={key:occupant.key,task:t};assign(occupant,t);
   }
  }
 }
 if(!pool.length)return;
 /* Nothing to take, or not allowed to take it: fighting positions where we are, or behind. */
 if(!unheld.length||!canAttack){
  for(const q of pool){
   let at=q.at;
   if(stance.push<0){const r=this.rallyPoint(team,q.at);at=this.standable({x:q.at.x+(r.x-q.at.x)*.35,y:q.at.y+(r.y-q.at.y)*.35});}
   const o=held.length?held.slice().sort((a     ,b     )=>dist(a,q.at)-dist(b,q.at))[0]:null;
   const onObjective=o&&dist(o,q.at)<60&&stance.push>=0;
   const face=this.faceFor(team,onObjective?o:at,picture);
   const ground=onObjective?o:this.positionNear(team,at,face);
   assign(q,task('DEFEND',ground,{face,objectiveId:onObjective?o.id:null,
    reason:posture!=='NORMAL'?'Not strong enough to attack: holding':stance.push<0?'Giving ground to better positions':'Holding the line: no forward movement'}));
  }
  why.push(!unheld.length?'Everything is held':posture!=='NORMAL'?'Too weak to attack: consolidating':'Holding: no attacks');
  return;
 }
 /* The main effort. A commander does not change his mind about where the weight goes every time
    a report comes in: the objective he chose is kept for as long as it is still worth having and
    nothing is decisively better, which is what lets the sections actually get there. */
 const scored=unheld.map((o     )=>{
  const est=this.estimateNear(picture,o,40);
  const d=dist(centre,o);
  const score=(o.weight||1)*30-d*.15-est.men*6-est.vehicles*25+(o.owner===-1?8:0);
  return{o,est,score};
 }).sort((a     ,b     )=>b.score-a.score);
 co.efforts??={};
 const current=scored.find((x     )=>x.o.id===co.mainEffort);
 const since=this.time-(co.mainSince||0);
 /* (7.310) ...and not while the attack on it is going in (attackUnderway, below): the weight moved when another objective
    scored better two minutes on, which it does whenever the reports of the enemy round it come and go. On a 1 km
    skirmish (seed 8) the main effort went from one objective to another and back in three minutes, 420-600 s, with an
    assault section on its way each time: each move took its sections off their tasks and gave them others. */
 if(current&&scored[0]!==current&&(since<COMPANY.mainMin||scored[0].score<current.score+COMPANY.switchMargin&&since<COMPANY.mainHold||
  this.attackUnderway(team,co.efforts?.[current.o.id]))){
  scored.splice(scored.indexOf(current),1);scored.unshift(current);
 }
 if(co.mainEffort!==scored[0].o.id){co.mainEffort=scored[0].o.id;co.mainSince=this.time;}
 /* A battalion's attack has a main effort and two or three supporting ones; the mission says how many
    (campaign-tasks.js). Without it, a company's one or two. */
 const efforts=mission.efforts&&stance.converge!==1?Math.max(1,Math.min(mission.efforts,Math.ceil(pool.length/3))):stance.converge===1?1:stance.converge===-1||pool.length>=6?2:1;
 const live=new Set();
 for(let e=0;e<efforts&&pool.length&&e<scored.length;e++){
  const {o,est}=scored[e];
  const share=e===0?(efforts===1?pool.length:Math.ceil(pool.length*.6)):pool.length;
  /* The sections already on this effort stay on it; the rest of its share are the nearest. */
  const prior=co.efforts[o.id];
  const keep=prior?pool.filter((q     )=>prior.roles[q.key]):[];
  const others=pool.filter((q     )=>!keep.includes(q)).sort((a     ,b     )=>dist(a.at,o)-dist(b.at,o));
  const group=[...keep,...others].slice(0,Math.max(share,keep.length));
  live.add(o.id);
  this.planAttack(team,o,est,group,tasks,why,stance,centre);
  pool=pool.filter((q     )=>!group.includes(q));
 }
 for(const id in co.efforts)if(!live.has(+id)&&!live.has(id))delete co.efforts[id];
 for(const q of pool)assign(q,task('RESERVE',this.standable({x:q.at.x,y:q.at.y}),{reason:'Company reserve'}));
};

/* One objective, one group of sections. The shape of the attack — advance to contact, fix, or a
   deliberate attack — is decided with some hysteresis, and once decided each section keeps its
   role and its task for as long as the shape holds. Changing a base of fire's position because the
   arithmetic moved it fifteen metres is how a section spends an attack walking between fire
   positions. */
/* (Wheels and tracks 7.344) HIS OWN ARMOUR IN THE ODDS. The enemy's hulls near an objective count five men each against an
   attack (below) and his own counted nothing, so a company with a tank and a carrier behind it reckoned itself at the odds
   of its riflemen alone, and fixed where it could have attacked. His own count at the same weight: a hull of his side
   under the AI's hand that can fire (its main gun, or a manned ring gun with rounds) and either drive or reach the place
   from where it stands. */
P.supportingArmour=function(team     ,o     ){
 let n=0;
 for(const v of this.vehicles||[]){
  if(v.team!==team||!v.alive||v.knockedOut||v.destroyed||v.civilian||v.evac)continue;
  if(this.vehicleUnderAI&&!this.vehicleUnderAI(v))continue;
  if(!(this.vehicleCanFire&&this.vehicleCanFire(v))&&!(this.ringGunReady&&this.ringGunReady(v)))continue;
  if(this.vehicleMobility&&this.vehicleMobility(v)<=0&&!(this.vehicleReach&&dist(v,o)<=this.vehicleReach(v)))continue;
  n++;
 }
 return n;
};
P.planAttack=function(team     ,o     ,est     ,group     ,tasks     ,why     ,stance     ,centre     ){
 if(!group.length)return;
 const co=this.companyNode(team);
 co.efforts??={};
 const prior=co.efforts[o.id];
 const men=group.reduce((s     ,q     )=>s+q.men,0);
 const from=group.reduce((a     ,q     )=>({x:a.x+q.at.x/group.length,y:a.y+q.at.y/group.length}),{x:0,y:0});
 const side=((o.id||0)+team)%2?1:-1;
 let name=o.name||'the objective';
 /* Enemy between us and the objective is the enemy we have to deal with first. Reports near the
    axis of advance and closer than the objective become an intermediate objective: fight through
    it, then carry on. */
 const picture=this.picture(team);
 /* (7.310) ...placed by something better than a round's crack (ai-picture.js PICTURE.crack): a crack points at the
    round's line beside the man who heard it, so its guesses sat among our own sections, and the attack turned on them */
 /* (Heard twice 7.325) ...and seen, or heard there by two men: one man's reversed hearing at our own back edge was taken
    for "the enemy on the way", and a base of fire was laid onto it, facing the wrong way (300 m skirmish, seed 8) */
 const firm=(r     )=>!this.firmReport||this.firmReport(picture,r);
 const onAxis=picture.filter((r     )=>r.how!=='crack'&&this.time-r.time<45&&dist(r,o)>30&&dist(r,from)<dist(o,from)&&segDist(r,from,o)<55&&firm(r));
 /* ...and an empty objective with the enemy covering it from a little way off is taken by
    dealing with whoever is covering it: walking onto it is walking into their fire. */
 /* ...and on a beach, from where it can see it (Beachhead 4.6). Anybody within a hundred metres used to count, whatever
    was between: the guns in the emplacements at the two ends of a beach, slits looking along the sand and their
    landward sides blind, "covered" the draw behind the dunes, and a company with the defence down to four men spent
    minutes mounting a flanking attack on them while the draw stood empty and the enemy's reserve came down the road.
    Not everywhere: in a town the man in the house beside the objective covers the street up to it without seeing
    its middle, and asking only for a line to the objective walked a company past him (measured: a special-forces
    carry it left unsupported). */
 const covering=!onAxis.length&&!est.men?picture.filter((r     )=>r.how!=='crack'&&this.time-r.time<45&&dist(r,o)>25&&dist(r,o)<COMPANY.coverBy&&(!this.landing||this.coversObjective(r,o))&&firm(r)):[];
 const focus=onAxis.length?onAxis:covering.length?[this.primaryContact(covering,o)].filter(Boolean):[];
 /* Once he has decided to deal with the enemy on the way first, he deals with it: the intermediate
    objective is kept until our men are on it with nobody seen there, or nothing has been heard of it
    for a minute (Honours 2.8). Re-deciding every plan flipped the assault between the outpost and the
    objective as the reports aged, and each flip sent the section back to the start of its approach. */
 const held=co.efforts?.[o.id]?.inter;
 if(held){
  const fresh=picture.some((r     )=>dist(r,held)<25&&this.time-r.time<60);
  const ours=this.units.some((u     )=>u.alive&&u.team===team&&!u.vehicle&&dist(u,held)<10);
  const seenThere=picture.some((r     )=>dist(r,held)<18&&this.time-r.time<12);
  if(!fresh&&!this.attackUnderway(team,co.efforts[o.id])||ours&&!seenThere)co.efforts[o.id].inter=null;
 }
 const keep=co.efforts?.[o.id]?.inter;
 /* (7.310) ...and while the attack on it is on its way, where it is aimed stays put until the enemy has gone further from
    it than the flank the assault is going round by. It moved with every report of an enemy on the move: on a 1 km
    skirmish (seed 5) the objective of the assault sections went [773,402], [572,416], [511,465], [626,444], [741,410],
    [503,453] in 200 s, each with its own form-up point, and the sections turned about on each and never got nearer than
    380 m. Within the flank, the assault finds them where they are (ai-section.js); past it, it is another attack. */
 const sticky=keep&&this.attackUnderway(team,co.efforts[o.id])?COMPANY.flank:25;
 if(keep&&!focus.length){o={...o,x:keep.x,y:keep.y,name:keep.name};name=o.name;est=this.estimateNear(picture,keep,35);}
 else if(focus.length){
  const mass=keep&&dist(keep,this.contactMass(focus)||keep)<sticky?keep:onAxis.length?this.contactMass(onAxis):this.contactMass(covering,focus[0],40);
  if(mass){o={...o,x:mass.x,y:mass.y,name:'the enemy '+(onAxis.length?'on the way to ':'covering ')+name};name=o.name;est=this.estimateNear(picture,mass,35);
   const e=co.efforts[o.id]??={mode:'advance',roles:{},since:this.time,contactAt:-99};
   if(!e.inter||dist(e.inter,mass)>25)e.inter={x:mass.x,y:mass.y,name,at:this.time};}
 }
 const ratio=(men+this.supportingArmour(team,o)*5)/Math.max(.5,est.men+est.vehicles*5);
 let mode;
 if(!est.men&&!est.vehicles)mode=prior&&prior.mode!=='advance'&&(this.time-prior.contactAt<COMPANY.forget||this.attackUnderway(team,prior))?prior.mode:'advance';
 else{
  /* Against a position he believes is dug in he wants more: the old rule of thumb is three to one
     for a prepared defence. He attacked a campaign objective in its works at 1.3:1, and a company
     that walked onto a machine gun in a trench lost a third of itself in a minute and a half. */
  const need=stance.attackRatio*(group.length<2?1.5:1)*(1+clamp(o.prepared||0,0,1)*1.5);
  if(prior&&prior.mode==='deliberate')mode=ratio>=need*.75?'deliberate':'fix';
  else if(prior&&prior.mode==='fix')mode=ratio>=need*1.1?'deliberate':'fix';
  else mode=ratio>=need?'deliberate':'fix';
 }
 /* An ordered attack is briefed: the enemy is on the objective, which is why it is an attack, and
    the odds are not his to weigh. It is made as a deliberate attack from the start — approach by
    the covered flank, assemble, fire and movement onto it — not an advance to contact that walks
    into the position, nor a base of fire that never lifts. */
 if(stance.ordered)mode='deliberate';
 const effort=prior&&prior.mode===mode?prior:{mode,roles:{},since:this.time,contactAt:-99};
 const was=co.efforts[o.id];
 if(was&&was!==effort&&was.inter&&!effort.inter)effort.inter=was.inter;
 if(est.men||est.vehicles)effort.contactAt=this.time;
 co.efforts[o.id]=effort;
 const roles=effort.roles;
 /* Drop roles whose section is no longer in the group. */
 for(const k in roles)if(!group.some((q     )=>q.key===k))delete roles[k];
 /* ...and roles aimed at somewhere else: the intermediate objective has moved, or been dealt with. */
 for(const k in roles){const r=roles[k],aim=r.target||r.at;
  if((r.type==='ATTACK'||r.type==='MOVE'||r.type==='SUPPORT')&&dist(aim,o)>30)delete roles[k];}
 const have=(type     )=>Object.keys(roles).filter(k=>roles[k].type===type);
 const unassigned=group.filter((q     )=>!roles[q.key]).sort((a     ,b     )=>dist(a.at,o)-dist(b.at,o));
 const give=(q     ,t     )=>{roles[q.key]=t;};
 if(mode==='advance'){
  if(!have('MOVE').length&&unassigned.length)give(unassigned.shift(),task('MOVE',o,{objectiveId:o.id,bound:'auto',label:name,reason:'Advance to contact: lead onto '+name}));
  if(!have('SUPPORT').length&&unassigned.length){const q=unassigned.sort((a     ,b     )=>b.mg-a.mg)[0];unassigned.splice(unassigned.indexOf(q),1);
   give(q,task('SUPPORT',this.sbfPosition(team,o,from,side),{target:{x:o.x,y:o.y},objectiveId:o.id,reason:'Overwatch the lead section onto '+name}));}
  for(const q of unassigned)give(q,task('RESERVE',this.standable({x:from.x+(o.x-from.x)*.35,y:from.y+(o.y-from.y)*.35}),{reason:'Following the advance on '+name}));
  why.push('Advance to contact on '+name+': nothing reported there');
 }else if(mode==='fix'){
  if(!have('SUPPORT').length&&unassigned.length){const q=unassigned.sort((a     ,b     )=>b.mg-a.mg)[0];unassigned.splice(unassigned.indexOf(q),1);
   give(q,task('SUPPORT',this.sbfPosition(team,o,from,side),{target:{x:o.x,y:o.y},objectiveId:o.id,reason:'Fixing '+name+': not strong enough to assault'}));}
  for(const q of unassigned)give(q,task('DEFEND',this.positionNear(team,q.at,o),{face:{x:o.x,y:o.y},
   reason:'Holding in cover: estimated '+Math.round(est.men)+' on '+name+', odds '+ratio.toFixed(1)+' to 1'}));
  why.push('Fixing '+name+' — estimate '+Math.round(est.men)+' there, odds '+ratio.toFixed(1)+' to 1: not enough to attack');
  this.requestFire?.(team,o,est);
 }else{
  let sbfKey=have('SUPPORT')[0];
  /* One section on its own attacks with its own two fire teams, one firing while the other goes:
     making it the base of fire for an assault nobody is left to make is not an attack. */
  if(!sbfKey&&unassigned.length>1){
   const pick=unassigned.slice().sort((a     ,b     )=>(b.type==='SUPPORT'?2:0)+b.mg-(a.type==='SUPPORT'?2:0)-a.mg||dist(a.at,o)-dist(b.at,o))[0]||null;
   if(pick){unassigned.splice(unassigned.indexOf(pick),1);sbfKey=pick.key;
    give(pick,task('SUPPORT',this.sbfPosition(team,o,from,side),{target:{x:o.x,y:o.y},objectiveId:o.id,reason:'Base of fire onto '+name}));}
  }
  /* The form-up point belongs to what is being attacked: when that is an intermediate objective (the
     outpost on the way) and then the objective again, each gets its own (Honours 2.8 — the outpost was
     attacked from the copse's form-up point, beyond it). */
  if(!effort.via||!effort.viaFor||dist(effort.viaFor,o)>25){effort.via=this.bestFlank(o,from,side,team);effort.viaFor={x:o.x,y:o.y};}
  const via=effort.via;
  const assaults=have('ATTACK');
  for(const q of unassigned){
   if(assaults.length>=2&&!have('RESERVE').length){give(q,task('RESERVE',this.standable({x:from.x+(o.x-from.x)*.4,y:from.y+(o.y-from.y)*.4}),{reason:'Reserve for the attack on '+name}));continue;}
   /* A form-up point chosen off the ground (ground-sense.js) is where the assault assembles: out of
      the objective's sight, close enough to go from. */
   give(q,task('ATTACK',o,{objectiveId:o.id,via:via.direct?undefined:via,assembleAt:via.fup?{x:via.x,y:via.y}:undefined,goNow:via.direct||undefined,sbf:sbfKey,label:name,
    reason:via.direct?'Assault '+name+': close on the building and clear it':'Assault '+name+' from the flank'+(via.fup&&via.hidden?', forming up in dead ground':'')}));assaults.push(q.key);
  }
  why.push('Deliberate attack on '+name+': '+(sbfKey||'no')+' base of fire, '+have('ATTACK').join(' and ')+' assault'+(have('RESERVE').length?', '+have('RESERVE')[0]+' reserve':'')+
   ' — estimate '+Math.round(est.men)+' there, odds '+ratio.toFixed(1)+' to 1');
  this.requestFire?.(team,o,est);
 }
 for(const k in roles)tasks[k]=roles[k];
};

/* (7.310) Whether an attack he has launched is still on its way: a section he gave the assault is still on it, has men
   standing and has neither failed nor finished, and the last word of the enemy there is not commitFor old. A minute
   without a report used to make the objective "empty" again (forget), and he went back to an advance to contact: the
   assault sections, out of sight of the enemy in the dead ground they had been sent through to form up, were told to
   lead, overwatch or follow, and the attack began again from nothing when the next report came in. Measured on a 1 km
   woodland skirmish (seed 3): a deliberate attack at 246 s, the intermediate objective dropped at 290 s, an advance
   to contact again at 336 s; no section within 250 m of the enemy's position in ten minutes, and no assault. No report
   is not news that the enemy has gone; the assault itself finds that out (ai-section.js: nobody there). */
P.attackUnderway=function(team     ,e     ){
 if(!e||e.mode!=='deliberate'||this.time-(e.contactAt??-99)>COMPANY.commitFor)return false;
 for(const k in e.roles){
  if(e.roles[k].type!=='ATTACK')continue;
  const sec=this.sectionAI?.[k];
  if(!sec||!sec.task||sec.task.type!=='ATTACK'||sec.phase==='failed'||sec.phase==='consolidate'||sec.status==='ASSAULT FAILED')continue;
  if(this.units.some((u     )=>u.team===team&&u.squad===k&&u.alive&&!u.incapacitated))return true;
 }
 return false;
};
/* Whether a man where a report puts him could fire onto an objective: a line of sight from a crouching man there to
   a man in the middle of it, or anywhere near its edge. Read off the map, as a commander reads it. */
P.coversObjective=function(r     ,o     ){
 if(!this.viewFrom)return true;
 const R=Math.min(8,(o.r||12)*.6);
 for(const [dx,dy] of [[0,0],[R,0],[-R,0],[0,R],[0,-R]])if(this.viewFrom({x:r.x,y:r.y},{x:o.x+dx,y:o.y+dy},'crouch'))return true;
 return false;
};
/* Give the tasks that have changed. A section is left alone on a task it has not had long, unless
   what is new is getting out; and one that has just gone into its assault is let finish it. */
P.issueTasks=function(team     ,tasks     ,why     ){
 const co=this.companyNode(team);
 co.issued??={};
 let changed=0;
 for(const key in tasks){
  const want=tasks[key],now=co.issued[key];
  const sec=this.sectionAI?.[key];
  /* A new direction to face is a new order when it has swung round a long way: "enemy north-east of
     you, face them" is worth sending; ten degrees is not. */
  const bearing=(t     )=>t.face?CinderDMath.atan2(t.face.y-t.at.y,t.face.x-t.at.x):null;
  const swung=now&&now.face&&want.face&&Math.abs(CinderDMath.atan2(CinderDMath.sin(bearing(now) -bearing(want) ),CinderDMath.cos(bearing(now) -bearing(want) )))>.8;
  const same=now&&now.type===want.type&&dist(now.at,want.at)<14&&(now.objectiveId??null)===(want.objectiveId??null)&&!swung;
  if(same){/* keep */continue;}
  /* The player gave this section something to do and it has not finished holding it. */
  const node=this.commandNet?.squads?.[key];
  const playerTask=node&&node.order&&node.order.task&&node.order.task.by==='player'?node.order.task:null;
  if(playerTask&&this.time<(playerTask.holdUntil||0))continue;
  const age=now?this.time-now.issued:Infinity;
  /* An assault is left to finish — unless it has been an assault on nothing for half a minute (Shores 5.9, ai-section.js):
     a section going for a position its company has stopped wanting, with nobody there, is not committed to anything. */
  const againstNothing=sec&&sec.assault&&sec.assault.quietSince!=null&&this.time-sec.assault.quietSince>30;
  const committed=sec&&sec.task&&sec.task.id===now?.id&&(sec.phase==='assault'||sec.drill==='ASSAULT')&&!againstNothing;
  const urgent=want.type==='WITHDRAW'||!now||sec&&(sec.status==='ASSAULT FAILED'||sec.status==='HALTED BY CONTACT'||sec.status==='ON OBJECTIVE'||sec.status==='IN POSITION'&&now.type==='MOVE'||sec.status==='WITHDRAWN');
  if(!urgent&&(age<COMPANY.minTask||committed))continue;
  want.issued=this.time;want.by='company';
  if(this.transmitOrder(team,key,want)){co.issued[key]=want;changed++;}
 }
 const summary=why.join('. ');
 if(changed&&summary&&summary!==co.lastWhy){
  co.lastWhy=summary;
  this.commandEvent?.(team,'DECISION','Company: '+summary);
  if((this.playerHolds?this.playerHolds(team):team===0)||this.autoplay)this.log('COMPANY / PLAN',summary+'.');
 }
};

/* Supporting fire on an objective with a reported enemy on it, for the side's own commander. The
   fire-support model decides whether there is anything to fire and whether it is safe. */
P.requestFire=function(team     ,o     ,est     ){
 if(!this.callForFire||!this.support||!this.support[team])return;
 if(this.playerHolds?this.playerHolds(team):team===0&&!this.autoplay)return;   // the player calls his own (7.380: either side)
 const co=this.companyNode(team);
 /* How freely supporting fire is called is a stance lever: a defensive commander spends it on
    smaller targets and sooner; an aggressive one saves it for something worth it. */
 const use=this.stanceOf(team).supportUse||1;
 if(this.time<(co.fireAt||0))return;
 if(est.men<3/use&&!est.vehicles)return;
 co.fireAt=this.time+45/use;
 for(const kind of ['mortar','gun','air']){
  if(!this.supportAvailable?.(team,kind))continue;
  const err=this.callForFire(team,kind,{x:o.x,y:o.y},null,{});
  if(err===null){this.commandEvent?.(team,'ORDER','Fire mission on '+(o.name||'the objective'));break;}
 }
};

/* Going out for a casualty is a stance lever too. Pressing on means a man goes to a casualty beside
   him, or one bleeding out, and the rest wait for the fight to move on; holding means the
   ordinary willingness. */
const findCasualty=P.findCasualty;
if(findCasualty)P.findCasualty=function(u     ){
 const v=findCasualty.call(this,u);
 if(!v||!u)return v;
 const lever=this.stanceOf(u.team).recover??1;
 if(lever>=1)return v;
 if(dist(u,v)>6/lever&&!(v.vitals&&v.vitals.bleed>.002))return null;
 return v;
};

P.setup=function(){
 /* Each battle names its tasks from t1. The count ran on from battle to battle in one page, so a battle's names hung on
    what was fought before it there: the page's battle and its worker's, made from the same seed, named one task t9 and
    t1, and the page's battle after its menu battle was not the battle a fresh page makes. */
 serial=0;
 setup.call(this);
 this.stances={0:'balanced',1:'balanced'};
 this.stanceSince={0:0,1:0};
 const wanted=(S.settings||{}).stance;
 if(wanted&&STANCES[wanted])this.stances[0]=wanted;
};
P.stepCompany=function(forced     ){
 if(this.aiAuthoredScene()||!this.commandNet)return;
 for(const team of [0,1]){
  const co=this.companyNode(team);if(!co)continue;
  if(!forced&&this.time<(co.nextAt||0))continue;
  co.nextAt=this.time+COMPANY.cadence+team*.5;
  this.companyPlan(team);
 }
};
P.step=function(dt     ){
 if(this.result)return;
 step.call(this,dt);
 if(this.result)return;
 this.stepCommanderStance();
 this.stepWithdrawal();
};
})();
