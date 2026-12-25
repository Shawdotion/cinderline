/* GENERATED from src/prisoners.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* What happens to the men who put their hands up.

   Until now a prisoner was a flag. `u.prisoner=true`, `u.alive=false`, and he stood exactly
   where he had surrendered for the rest of the operation — a statue in the middle of a
   battlefield, drawn with a label over his head, taking no part in anything and costing nobody
   anything. Then the operation ended and a number appeared in the campaign.

   That is the wrong shape for the thing it is modelling, and the reason is simple: TAKING
   PRISONERS IS EXPENSIVE. It is the one decision in a battle that trades combat power for
   something that is not combat power at all. Every man you take out of the line turns two
   other men into escorts; the column walks at the pace of the slowest wounded man in it and
   cannot fight while it walks; the collection point needs a guard on it; and the transport
   that takes them back is transport that is not bringing ammunition forward. An army that
   takes a hundred prisoners has, for about an hour, a smaller army.

   So this file makes the whole chain physical, and every stage of it is something you can
   watch happen on the ground:

     SURRENDERING  Weapon down, hands up, standing still where he stopped. He is not yet
                   anybody's responsibility, and until somebody walks over to him he is simply
                   a man in the open in the middle of a firefight — which is a dangerous place
                   to be, and one of the reasons surrendering is not free.
     SECURING      An escort is detailed off his section and walks to him. Hands behind the
                   head, on his knees, searched. His weapon and his ammunition become OUR
                   ammunition, which is the one part of this that is a gain rather than a cost,
                   and his papers become the other one.
     MARCHING      A column: escort in front, prisoners in single file two metres apart, a
                   second escort at the back if one can be spared. It walks at 1.1 m/s, which
                   is slower than anybody wants to move on a battlefield.
     HELD          At the collection point, sitting in rows, guarded. The guard is a rifle that
                   is not pointing at the enemy.
     PROCESSING    One at a time, three-quarters of a minute each: name, unit, what he was
                   doing there. What comes out of that is real information about the force he
                   came from, and in a campaign it is the single best intelligence source
                   either side has.
     LOADING       A truck comes forward, they climb in, and it drives off the map. Now, and
                   only now, does the escort go back to his section.

   A prisoner is never a combatant again in this operation. He is not shot at, he does not
   shoot, he cannot be targeted, and he holds `alive=false` for exactly that reason — every
   perception, targeting and planning pass in this simulation filters on it, and a flag that
   half the systems respect is worse than no flag. He is moved by this file and drawn by
   prisoners-fx.js, and by nothing else.

   The conduct modelled here is the ordinary handling of prisoners of war: they are collected,
   searched, guarded, questioned and evacuated. Nothing in this file mistreats them, and the
   decision points that exist in the literature but not here — refusing quarter, and everything
   downstream of that — are deliberately absent. */
(function(root){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
S.speedUpkeep=S.speedUpkeep||{on:true};
const baseSetup=P.setup,baseStep=P.step,baseThink=P.thinkUnit;

const PW={
 searchSeconds:9,          // hands secured, pouches emptied, weapon cleared
 processSeconds:46,        // one man, at the collection point
 marchSpeed:1.1,           // m/s, a column of men with their hands on their heads
 spacing:2.1,              // metres between men in the column
 escortPer:4,              // one escort for every four prisoners, minimum one
 escortRange:60,           // how far a section will send a man to collect somebody
 cageFrom:14,              // metres behind the objective the collection point goes
 truckAt:3,                // prisoners held before transport is worth calling
 truckAfter:90,            // ...or this many seconds, whichever comes first
 loadSeconds:2.4,          // one man climbing into the back
 guardFor:2,               // one guard per this many held prisoners, minimum one
 /* What a man gives up. Not everything, and not always: an ordinary soldier knows his own
    section and what he was told this morning, and he is frightened rather than co-operative.
    This is a gameplay model of interrogation value, not a claim about real interrogation. */
 tells:.72,
 /* When a man stops fighting. These are the conditions that decide whether an operation
    produces prisoners at all, and they were first written so tightly that it never did: two
    enemies inside eight metres is a bayonet range that this simulation, which fights at two
    hundred, almost never reaches. What actually happens is that a position is overrun — the
    men on it are alone, there are people standing over them at conversational distance, and
    something has run out. */
 overrunRange:15,        // metres: how close "standing over him" is
 overrunBy:2,            // how many of them it takes
 /* And the test that actually fires. "Nobody of his own within twenty metres" is the wrong
    question, because men are not overrun one at a time — a section is overrun together, and
    every man in it can see three other men of his own and is still finished. The question is
    who is there: inside this radius, how many of them against how many of us. */
 overwhelmRadius:26,
 overwhelmBy:2           // they outnumber what is left of us here by at least this many
};
S.prisonerModel=PW;

/* Outfix 6.7.6 — A MAN WHO YIELDS LYING DOWN STAYS DOWN (S.yieldPostureModel). He was stood straight up the moment he gave
   himself up, from prone or a crouch, in the open with their rifles on him and rounds still passing: to rise under guns is
   to be shot, and no man who has been lying in a firefight does it. Now he yields as he is: lying, he stays flat with his
   hands out in front of him where they can be seen, unless it has gone quiet enough round him for him to dare come up to
   his knees with his hands up (his suppression under 0.2 + 0.3 of his composure, EST: a steady man rises sooner, a shaken
   one stays flat); from a crouch he goes to his knees, hands up; standing, he stands, as before. He waits so for his
   captor, who has him on his knees for the search and orders him up to walk (the escort's own steps, below). On his knees
   the body is a crouched man's (as places.js has it: a kneel is a crouch to the battle; 'kneel' read as standing), and a
   stray round finds what the posture leaves of him (wounds.js bodyVolumes). Drawn by prisoners-fx.js and gl-world.js
   glPrisoner (u.pw.low: 'prone' or 'knees'). Off, every man is stood up as before. */
const YP=S.yieldPostureModel||(S.yieldPostureModel={on:true,rise:[.2,.3],stats:{prone:0,knees:0,stand:0}});
YP.reach=YP.reach||2.5;   // m: a prisoner within it is at his captor's feet to be searched (EST: an arm and a step)
{const L=S.outFixSwitches||(S.outFixSwitches=[]);if(!L.includes('yieldPostureModel'))L.push('yieldPostureModel');}
const ypOn=()=>YP.on===true;
P.yieldPosture=function(u     ,from     ){
 const p=this.ensurePerson?.(u),comp=p&&p.traits&&p.traits.composure!=null?p.traits.composure:.5,was=from||u.posture;
 const low=was==='prone'?((u.suppression||0)<YP.rise[0]+YP.rise[1]*comp?'knees':'prone'):was==='crouch'||was==='kneel'?'knees':null;
 YP.stats[low||'stand']++;
 return low;
};

const ROLE_PREFERENCE=['RIFLE','SCOUT','GRENADIER','ENGINEER','BREACHER','SUPPLY','MARKSMAN'];

/* ---- state ------------------------------------------------------------------------------- */

P.setup=function(){
 baseSetup.call(this);
 this.prisonerState={
  cages:[null,null],
  escorts:new Map(),                  // escort unit id → the party he is running
  parties:[],
  evacuated:[0,0],
  processed:[0,0],
  intelligence:[],
  captured:[0,0],
  serial:0,
  truckAsked:[0,0]
 };
};

/* Everything about one man's captivity lives on him, so it survives anything that rebuilds the
   lists around him. */
P.takePrisoner=function(u     ,team     ,how     ){
 if(!u||u.dead||u.pw)return null;
 u.prisoner=true;
 u.surrendered=how!=='collected';
 u.custody=team;
 u.alive=false;                        // no longer a combatant to any other system
 u.path=[];u.seen=[];u.goal=null;u.holdFire=true;u.roe='hold';
 /* (S.yieldPostureModel: a man who gives himself up does so as he is, low if he was low) */
 const low=ypOn()&&!u.incapacitated&&(how==='surrendered'||how==='surprised')?this.yieldPosture(u):null;
 u.posture=u.incapacitated?'prone':low==='prone'?'prone':low==='knees'?'crouch':'stand';
 u.pw={
  state:u.incapacitated?'CASUALTY':'SURRENDERING',
  since:this.time,how:how||'surrendered',
  party:null,slot:0,worked:0,searched:false,processed:false,
  id:++this.prisonerState.serial
 };
 if(ypOn())u.pw.low=low;
 u.intent=u.incapacitated?'Wounded, in enemy hands':low==='prone'?'Surrendered: flat, his hands out, waiting to be collected':
  low==='knees'?'Surrendered: on his knees, hands up, waiting to be collected':'Surrendered: hands up, waiting to be collected';
 this.prisonerState.captured[team]++;
 /* His weapon and his pouches. Somebody is going to pick those up, and in a campaign they are
    the difference between a company that can fight tomorrow and one that cannot. */
 u.pw.spoil={
  weapon:u.weaponId||null,
  rounds:(u.rounds||0)+(u.reserveRounds||0),
  magazines:(u.magazines||[]).length+(u.spareMagazines||[]).length
 };
 u.rounds=0;u.magazines=[];u.spareMagazines=[];u.reserveRounds=0;
 this.commandEvent?.(team,'CONTACT','ONE PRISONER, HANDS UP, HOLD FIRE, OUT');
 return u.pw;
};

P.prisonersOf=function(team     ){return this.units.filter((u     )=>u.pw&&u.custody===team&&!u.dead&&u.pw.state!=='AWAY');};

/* ---- the collection point ----------------------------------------------------------------- */

/* Where they are taken. Behind the objective, on our side of it, far enough back that the
   column is not walking across the front of our own position and close enough that the escort
   is not gone for ten minutes. */
P.prisonerCage=function(team     ){
 const state=this.prisonerState;
 if(state.cages[team]&&state.cages[team].hp>0)return state.cages[team];
 const objective=this.objectivePoint?this.objectivePoint():{x:this.map.w/2,y:this.map.h/2};
 const base=this.bases?this.bases[team]:(team?this.map.w-6:6);
 const toward=Math.sign(base-objective.x)||1;
 let spot=null;
 for(let ring=0;ring<10&&!spot;ring++){
  const p={x:clamp(objective.x+toward*(PW.cageFrom+ring*5),5,this.map.w-5),
           y:clamp(objective.y+((ring%3)-1)*7,5,this.map.h-5)};
  if(!this.blocked(p.x,p.y,3))spot=p;
 }
 if(!spot)spot={x:clamp(base,5,this.map.w-5),y:clamp(this.map.h/2,5,this.map.h-5)};
 /* Not a solid. A compound is wire and four posts, and putting an actual 4.6 m obstruction on
    the map meant the column marched to the collection point and could not get into it — the
    men stood outside their own cage for the rest of the operation. It is a place with a
    position and an extent, drawn by prisoners-fx.js, and nothing collides with it. */
 const o={id:'cage'+team,x:spot.x,y:spot.y,w:4.6,d:4.6,h:1.1,z:0,
  hp:240,maxHp:240,fixture:'cage',team,prisonerCage:true};
 state.cages[team]=o;
 this.log('PRISONERS','A collection point is open behind the objective.');
 return o;
};

/* Where a particular man stands, sits or kneels once he is in it. Rows of four, so a cage with
   twenty men in it looks like twenty men and not a pile. */
P.cageSlot=function(cage     ,index     ){
 const row=Math.floor(index/4),column=index%4;
 return{x:cage.x-1.7+column*1.15,y:cage.y-1.4+row*1.25};
};

/* ---- detailing an escort ------------------------------------------------------------------- */

/* Who gets sent. Not a machine gunner and not a medic: the machine gun is the section's
   firepower and the medic is doing something else. A rifleman, the nearest one, and preferably
   one who is not currently in contact. */
P.detailEscort=function(team     ,near     ){
 const candidates=this.units.filter((u     )=>u.alive&&u.team===team&&!u.zombie&&!u.editorRemoved&&
  !u.pw&&!u.escortDuty&&!u.incapacitated&&!u.buildSite&&!u.facilityWork&&
  u.treating==null&&u.dragging==null&&!u.thrown&&
  /* (From life 7.336) nor the man at the legs of a two-man carry (medical.ts: `carryingFor`): sent to search prisoners,
     he left the man at the shoulders to haul the casualty out alone, at a sixth of a walk */
  u.carryingFor==null&&
  /* (Quarters 7.424) nor a man with empty hands, or an empty gun, whom a prisoner need not mind */
  (!this.scatter||!this.armsOf||['gun','hand'].includes(this.armsOf(u)))&&
  (!u.downUntil||this.time>=u.downUntil)&&
  u.weapon!=='MG'&&u.weapon!=='MEDIC'&&u.weapon!=='AT'&&
  dist(u,near)<PW.escortRange);
 if(!candidates.length)return null;
 /* Close Quarters 2 (cqb-team.js, `handover`): a man of an entry team, while his building is not cleared, is the last
    one sent; 0 for everybody with the switch off, so the order is as it was. */
 const ec=this.cqbEscortCost?(u     )=>this.cqbEscortCost(u):null;
 candidates.sort((a     ,b     )=>{
  const pa=ROLE_PREFERENCE.indexOf(a.weapon),pb=ROLE_PREFERENCE.indexOf(b.weapon);
  return(ec?ec(a)-ec(b):0)||(a.seen.length-b.seen.length)||((pa<0?9:pa)-(pb<0?9:pb))||(dist(a,near)-dist(b,near));
 });
 return candidates[0];
};

/* A party is one escort and the men he is responsible for. It is the thing that walks. */
P.formPrisonerParty=function(team     ,prisoners     ){
 const escort=this.detailEscort(team,prisoners[0]);
 if(!escort)return null;
 const party={
  id:'pw'+(++this.prisonerState.serial),
  team,escort:escort.id,rear:null,
  members:prisoners.map((u     )=>u.id),
  state:'COLLECTING',since:this.time
 };
 escort.escortDuty=party.id;
 escort.manual=true;
 escort.intent='Detailed to collect prisoners';
 prisoners.forEach((u     ,i     )=>{u.pw.party=party.id;u.pw.slot=i;u.pw.state='WAITING';});
 this.prisonerState.parties.push(party);
 /* A second man on the back of the column once it is long enough to need one. Four men in
    front of one rifle is the point at which somebody walks away. */
 if(prisoners.length>PW.escortPer){
  const rear=this.detailEscort(team,prisoners[prisoners.length-1]);
  if(rear){rear.escortDuty=party.id;rear.manual=true;party.rear=rear.id;
   rear.intent='Rear escort on a prisoner column';}
 }
 this.log('PRISONERS',(this.ensurePerson?.(escort)?.name||'A rifleman')+' has been detailed to take '+
  prisoners.length+(prisoners.length===1?' prisoner':' prisoners')+' back.');
 return party;
};

/* ---- the pipeline -------------------------------------------------------------------------- */

/* ---- surrendering during the fight ----------------------------------------------------------

   The existing decision only ran during the aftermath, on men who were already withdrawing.
   That made prisoners a thing which happened after a battle was decided, when in fact it is
   one of the ways a battle gets decided: a section that is cut off, out of ammunition and has
   men standing over it stops fighting, and it stops fighting while the fighting is still going
   on. The conditions are deliberately hard, because a model that surrenders easily turns every
   firefight into a round-up:

     - he is on his own: nobody of his own side still fighting within fifteen metres,
     - there are at least two of them inside eight metres and they can see him,
     - and he has run out of something — ammunition, or nerve, or blood.

   The last term is where the individual comes in. Two men in identical positions do different
   things, and which one they do comes from his own composure and discipline rather than from a
   die roll with no name on it. This is a gameplay model of a decision, not a measured rate. */
P.resolveSurrender=function(){
 if(this.aftermath)return;                     // the aftermath has its own, gentler version
 const SU=S.speedUpkeep;let sq=null,asked=0;
 for(const u of this.units){
  if(!u.alive||u.zombie||u.pw||u.editorRemoved||u.manual||u.corneredDecision)continue;
  if(u.lastStand||u.escortDuty||u.guardDuty)continue;
  /* (On sight 7.395) A man with his hands on his own wounds finishes his dressing before he answers anybody: nobody puts
     his hands up from a tourniquet. The men covering him call on him the moment it is on (covered.ts). */
  if(u.treating===u.id&&S.coverModel&&S.coverModel.on===true&&(!this.mindHas||this.mindHas(u,'cover')))continue;
  /* The same four conditions, cheapest first. They are all required and none of them has a
     side effect, so the order changes nothing but the cost: the sight lines — a ray to every
     enemy within overrun range, for every man, every step — are only cast for a man who has
     already run out of something and is already outnumbered. */
  /* Something has run out. A man with a full magazine and his nerve intact does not put his
     hands up because two people are near him. */
  /* A man who never carried a gun (the duel's knife, bat or bare hands: noFirearm) has not run out of anything: what he
     fights with is in his hands (Duel 6.4.3: three men with batons put them down the moment one of theirs fell). */
  const dry=!u.noFirearm&&(u.ammoState==='BLACK'||u.ammoState==='RED'||(u.rounds<=0&&(u.reserveRounds||0)<=0));
  const broken=(u.morale??1)<.45&&u.suppression>.6;
  const bleeding=!!(u.vitals&&(u.vitals.blood<.78||u.wounds&&u.wounds.length>=2));
  if(!dry&&!broken&&!bleeding)continue;
  let them=0,us=0;
  /* (the squares cost about three counts to make: the first three men of a step are counted as before) */
  if(SU.on&&++asked>3){
   /* (Speed 7.3) The men in his square and the eight round it, by the same test: the squares are a metre wider than
      the radius, so nobody else can be inside it (whatever the last bit of a division does), and a count does not
      care in what order it is made. Nobody moves while this is weighed; the squares are made again after a man gives
      himself up, and if the roll grows, all the same. A man who is not at a finite place is inside nobody's radius. */
   const R=PW.overwhelmRadius;
   if(!sq||sq.n!==this.units.length||sq.R!==R)sq=squaresOf(this.units,R);
   const x=u.x,y=u.y,C=sq.C;
   if(x-x===0&&y-y===0){
    const cx=Math.floor(x/C),cy=Math.floor(y/C);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
     const l=sq.cells.get((cx+i)*65536+(cy+j));if(!l)continue;
     for(const v of l){
      if(!v.alive||v.pw)continue;
      if(v.team!==u.team){if(!v.zombie&&dist(v,u)<R)them++;}
      else if(v!==u&&dist(v,u)<R)us++;
     }
    }
   }
  }else
  for(const v of this.units){
   if(!v.alive||v.pw)continue;
   if(v.team!==u.team){if(!v.zombie&&dist(v,u)<PW.overwhelmRadius)them++;}
   else if(v!==u&&dist(v,u)<PW.overwhelmRadius)us++;
  }
  if(them-us<PW.overwhelmBy)continue;
  const over=[];
  for(const v of this.units){
   /* (Quarters 7.424) where men come in with nothing, only those who have found something can make him */
   if(v.alive&&v.team!==u.team&&!v.zombie&&!v.pw&&dist(v,u)<PW.overrunRange&&(!this.scatter||!this.armsOf||this.armsOf(v))&&this.sight(v,u)){over.push(v);if(over.length>=PW.overrunBy)break;}
  }
  if(over.length<PW.overrunBy)continue;
  u.corneredDecision=true;
  if(this.yieldOrFight(u,over,'cut off'))sq=null;
 }
};
/* His answer, cut off with them standing over him (above), or called on with a rifle on him the moment his own dressing
   is on (covered.ts, On sight 7.395): true, he has given himself up; false, he fights where he is. One weighing for both,
   so a man is the same man whichever way the moment comes. */
P.yieldOrFight=function(u     ,over     ,how     ){
 const dry=!u.noFirearm&&(u.ammoState==='BLACK'||u.ammoState==='RED'||(u.rounds<=0&&(u.reserveRounds||0)<=0));
 const bleeding=!!(u.vitals&&(u.vitals.blood<.78||u.wounds&&u.wounds.length>=2));
 const person=this.ensurePerson?.(u);
 const traits=person&&person.traits||{composure:.5,discipline:.5};
 /* Composure is what keeps him fighting when it is hopeless; discipline is what keeps him
    fighting when he has been told to. A man high in both goes down shooting. */
 /* ...and whom he would be giving himself up to, and what his own army expects of him (factions.js). */
 const resolve=traits.composure*.6+traits.discipline*.55+(dry?0:.25)+(bleeding?-.2:0)+
  (this.surrenderResolve?this.surrenderResolve(u,over[0].team):0);
 if(resolve>.72){u.lastStand=true;u.intent=how==='called'?'Called on to give himself up: fighting where he lies':'Cut off: fighting where he stands';return false;}
 this.takePrisoner(u,over[0].team,'surrendered');
 this.log('SURRENDER',(person?.name||'A soldier')+(how==='called'?' has his dressing on, a rifle on him, and puts his hands up.':' is cut off and has put his weapon down.'));
 return true;
};
/* The men by squares C a side (a metre more than the radius R), keyed by column and row; men not at a finite place are
   left out, as no radius can hold them. Made for one weighing of the surrenders and dropped after it. */
function squaresOf(units     ,R     ){
 const C=R+1,cells=new Map();
 for(const v of units){
  const x=v.x,y=v.y;if(!(x-x===0&&y-y===0))continue;
  const k=Math.floor(x/C)*65536+Math.floor(y/C),l=cells.get(k);
  if(l)l.push(v);else cells.set(k,[v]);
 }
 return{n:units.length,R,C,cells};
}

P.updatePrisoners=function(dt     ){
 const state=this.prisonerState;
 if(!state)return;

 /* A wounded prisoner belongs to the medical chain, not to a marching column — but he does not
    stay a casualty for ever. One who is lifted out has gone; one who comes round and can stand
    joins the queue with everybody else, which is where the men who surrendered wounded end up. */
 for(const u of this.units){
  if(!u.pw||u.pw.state!=='CASUALTY'||u.dead)continue;
  if(u.lifted){u.pw.state='AWAY';u.pw.awayAt=this.time;state.evacuated[u.custody]++;continue;}
  if(!u.incapacitated&&this.conscious?.(u)!==false){
   /* (S.yieldPostureModel: he comes round lying in their hands, and stays down or comes to his knees as any man yielding) */
   const low=ypOn()?this.yieldPosture(u,'prone'):null;
   if(ypOn())u.pw.low=low;
   u.pw.state='SURRENDERING';u.pw.since=this.time;u.posture=low==='prone'?'prone':low==='knees'?'crouch':'stand';
   u.intent=low==='prone'?'Come round in our hands: flat, his hands out':low==='knees'?'Come round in our hands: on his knees':'On his feet again, and in our hands';
  }
 }

 // Men who have surrendered and are not yet anybody's responsibility.
 for(const team of [0,1]){
  const loose=this.units.filter((u     )=>u.pw&&u.custody===team&&!u.dead&&
   u.pw.state==='SURRENDERING'&&!u.pw.party);
  if(!loose.length)continue;
  /* They are collected in groups, because one man does not walk four separate prisoners back
     one at a time. A group is whoever surrendered within twenty metres of each other. */
  const group=[loose[0]];
  for(const u of loose.slice(1))if(dist(u,loose[0])<20&&group.length<8)group.push(u);
  if(this.time-group[0].pw.since<2)continue;      // he is still putting his weapon down
  this.formPrisonerParty(team,group);
 }

 for(const party of state.parties)this.stepPrisonerParty(party,dt);
 state.parties=state.parties.filter((p     )=>p.state!=='DONE');

 this.stepCages(dt);
 this.stepPrisonerTransport(dt);
};

P.stepPrisonerParty=function(party     ,dt     ){
 const escort=this.unitById(party.escort);
 const members=party.members.map((id     )=>this.unitById(id)).filter((u     )=>u&&u.pw&&!u.dead);
 /* The escort is a soldier on a battlefield and he can be hit. If he is, the column stops
    where it is and waits for somebody else to be sent, which is exactly what happens. */
 if(!escort||!escort.alive||escort.incapacitated||escort.thrown){
  if(escort)escort.escortDuty=null;
  const replacement=members.length?this.detailEscort(party.team,members[0]):null;
  if(!replacement){
   for(const u of members)if(u.pw.state==='MARCHING'||u.pw.state==='WAITING')
    u.intent='Unescorted: waiting where the column stopped';
   if(!members.length)party.state='DONE';
   return;
  }
  party.escort=replacement.id;
  replacement.escortDuty=party.id;replacement.manual=true;
  /* (S.yieldPostureModel, Fixes 6.7.6 review: one sent to a search still going walks to them first, as the first did;
     taken on where he stood, he searched and stood up men up to 60 m from him) */
  if(ypOn()&&party.state==='SECURING'){party.state='COLLECTING';party.routeAt=0;}
  this.log('PRISONERS','The escort is down; another man takes the column on.');
  return;
 }
 if(!members.length){
  escort.escortDuty=null;escort.manual=false;escort.intent='Rejoining his section';
  const rear=party.rear!=null?this.unitById(party.rear):null;
  if(rear){rear.escortDuty=null;rear.manual=false;}
  party.state='DONE';
  return;
 }

 const cage=this.prisonerCage(party.team);

 if(party.state==='COLLECTING'){
  /* Walk to them. Until he is standing over them nothing is secured, and while he is walking
     they are still standing in the open with their hands up. */
  const nearest=members.reduce((a     ,u     )=>!a||dist(escort,u)<dist(escort,a)?u:a,null);
  if(dist(escort,nearest)>2.2){
   if(this.time>(party.routeAt||0)){
    party.routeAt=this.time+3;
    escort.path=this.pathTo(escort,{x:nearest.x,y:nearest.y});
    escort.goal={x:nearest.x,y:nearest.y};
   }
   escort.intent='Moving to collect a prisoner';
   return;
  }
  escort.path=[];
  party.state='SECURING';party.since=this.time;
  return;
 }

 if(party.state==='SECURING'){
  /* (S.yieldPostureModel, Fixes 6.7.6 review) He searches the men at his feet, and walks to the next of them: a man
     yielded flat 18 m off stays flat until his captor is over him, not brought to his knees from where the search began
     with nobody near him and rounds still passing. */
  let near=null;
  if(ypOn()){
   const left=members.filter((u     )=>!u.pw.searched),next=left.reduce((a     ,u     )=>!a||dist(escort,u)<dist(escort,a)?u:a,null);
   if(next&&dist(escort,next)>YP.reach){
    if(this.time>(party.routeAt||0)){party.routeAt=this.time+3;escort.path=this.pathTo(escort,{x:next.x,y:next.y});escort.goal={x:next.x,y:next.y};}
    escort.intent='Moving to the next prisoner';
    return;
   }
   near=(u     )=>dist(escort,u)<=YP.reach;
   if(next)escort.angle=CinderDMath.atan2(next.y-escort.y,next.x-escort.x);
  }
  escort.path=[];
  if(!near)escort.angle=CinderDMath.atan2(members[0].y-escort.y,members[0].x-escort.x);
  escort.intent='Securing and searching prisoners';
  let done=true;
  for(const u of members){
   if(u.pw.searched)continue;
   if(near&&!near(u)){done=false;continue;}
   u.pw.worked+=dt;
   u.pw.state='SECURING';
   /* (S.yieldPostureModel: on his knees is a crouched man's body; the man lying flat is brought up to them) */
   u.posture=u.incapacitated?'prone':ypOn()?'crouch':'kneel';if(ypOn())u.pw.low=u.incapacitated?null:'knees';
   u.intent='Hands behind the head; being searched';
   if(u.pw.worked>=PW.searchSeconds){
    u.pw.searched=true;
    this.collectSpoil(party.team,u);
   }else done=false;
  }
  if(!done)return;
  party.state='MARCHING';party.since=this.time;
  /* (S.yieldPostureModel: up on his feet to walk, on his captor's word) */
  for(const u of members){u.pw.state='MARCHING';if(ypOn()&&!u.incapacitated){u.posture='stand';u.pw.low=null;}}
  this.log('PRISONERS',members.length+' secured and moving to the collection point.');
  return;
 }

 if(party.state==='MARCHING'){
  /* The escort leads and the column follows him in file. The whole party moves at the pace of
     the column, not at his, so the section that lost him has lost him for the walk there and
     the walk back. */
  const near=dist(escort,cage);
  /* Arrival is "he is at the collection point", not "he is standing on the exact metre the
     route asked for". Testing the route instead left a column three metres short of its own
     cage for the rest of the operation, because the path-finder correctly returned an empty
     route for a destination he was already standing on. */
  const arrived=near<6||(near<12&&!escort.path.length&&this.time-party.since>12);
  if(!arrived){
   if(this.time>(party.routeAt||0)||!escort.path.length){
    party.routeAt=this.time+4;
    escort.path=this.pathTo(escort,{x:cage.x+3.4,y:cage.y});
    escort.goal={x:cage.x,y:cage.y};
   }
   escort.paceOrder='walk';
   /* On his feet: a column walks. He kept whatever posture he last had — lying flat, often — and
      crawled a column of prisoners across the field at a third of its pace. */
   escort.posture=escort.suppression>.3?'crouch':'stand';
   escort.intent='Escorting prisoners to the collection point';
  }else{
   escort.path=[];
   party.state='DELIVERING';party.since=this.time;
   return;
  }
  this.marchColumn(party,escort,members,dt);
  return;
 }

 if(party.state==='DELIVERING'){
  const held=this.units.filter((u     )=>u.pw&&u.custody===party.team&&u.pw.state==='HELD').length;
  let placed=0;
  for(const u of members){
   const slot=this.cageSlot(cage,held+placed);
   if(this.stepPrisonerToward(u,slot,dt)){
    u.pw.state='HELD';u.pw.heldAt=this.time;u.posture='sit';
    u.intent='Held at the collection point';
    u.pw.party=null;
   }else placed++;
  }
  party.members=party.members.filter((id     )=>{
   const u=this.unitById(id);
   return u&&u.pw&&!u.dead&&u.pw.state!=='HELD';
  });
  if(!party.members.length){
   escort.escortDuty=null;escort.manual=false;escort.paceOrder='auto';
   escort.intent='Prisoners handed over; rejoining his section';
   const rear=party.rear!=null?this.unitById(party.rear):null;
   if(rear){rear.escortDuty=null;rear.manual=false;rear.paceOrder='auto';}
   party.state='DONE';
   this.planAt=0;
  }
 }
};

/* Single file behind the man in front. Each prisoner steers for the point two metres behind
   whoever is ahead of him, which is what makes a column bend round a corner instead of nine
   men walking through a wall on the same bearing. */
P.marchColumn=function(party     ,escort     ,members     ,dt     ){
 let ahead=escort;
 members.sort((a     ,b     )=>a.pw.slot-b.pw.slot);
 for(const u of members){
  const bearing=CinderDMath.atan2(ahead.y-u.y,ahead.x-u.x);
  const target={x:ahead.x-CinderDMath.cos(bearing)*PW.spacing,y:ahead.y-CinderDMath.sin(bearing)*PW.spacing};
  this.stepPrisonerToward(u,target,dt);
  u.intent='Marching to the rear under escort';
  ahead=u;
 }
 const rear=party.rear!=null?this.unitById(party.rear):null;
 if(rear&&rear.alive){
  const last=members[members.length-1]||escort;
  rear.manual=true;
  if(dist(rear,last)>3.4&&this.time>(party.rearAt||0)){
   party.rearAt=this.time+2.5;
   rear.path=this.pathTo(rear,{x:last.x-1.6,y:last.y});
  }
  rear.intent='Rear escort on a prisoner column';
 }
};

/* A prisoner's own movement. He is not in the main step loop — he is not alive — so this is
   the only thing that moves him, and it is deliberately dumb: a man with his hands on his head
   does not path-find, he walks where he is told and goes round what is in front of him. */
P.stepPrisonerToward=function(u     ,target     ,dt     ){
 const d=Math.hypot(target.x-u.x,target.y-u.y);
 if(d<.35)return true;
 /* A wounded prisoner is helped along, which is slower again, and a man who cannot stand is
    not marched anywhere at all — the casualty chain has him. */
 if(u.incapacitated)return false;
 const speed=PW.marchSpeed*(u.wounds&&u.wounds.length?.72:1);
 const step=Math.min(d,speed*dt);
 const nx=u.x+(target.x-u.x)/d*step,ny=u.y+(target.y-u.y)/d*step;
 if(!this.blocked(nx,ny,.25)){u.x=nx;u.y=ny;u.angle=CinderDMath.atan2(target.y-u.y,target.x-u.x);}
 else{
  // Round the obstruction, either way, whichever is clear.
  const side=CinderDMath.atan2(target.y-u.y,target.x-u.x)+Math.PI/2;
  for(const sign of [1,-1]){
   const ax=u.x+CinderDMath.cos(side)*sign*step*1.4,ay=u.y+CinderDMath.sin(side)*sign*step*1.4;
   if(!this.blocked(ax,ay,.25)){u.x=ax;u.y=ay;break;}
  }
 }
 u.marching=this.time;
 return false;
};

/* ---- what the search produces --------------------------------------------------------------- */

/* His weapon, his ammunition and what he knows. The first two are physical and go into the
   capturing side's stores; the third is the reason anybody bothers questioning him. */
P.collectSpoil=function(team     ,u     ){
 const spoil=u.pw.spoil;
 if(!spoil)return;
 u.pw.spoil=null;
 if(spoil.rounds>0){
  /* Captured ammunition is real ammunition. It arrives as a cache on the ground where he was
     taken, because that is where it physically is, and somebody has to go and get it. */
  this.ammoCaches??=[];
  this.ammoCaches.push({x:u.x,y:u.y,team,rounds:spoil.rounds,hp:40,
   captured:true,weaponId:spoil.weapon});
  this.log('CAPTURED STORES',spoil.rounds+' rounds and '+spoil.magazines+
   ' magazines taken off a prisoner.');
 }
 this.prisonerState.spoils??=[0,0];
 this.prisonerState.spoils[team]=(this.prisonerState.spoils[team]||0)+spoil.rounds;
};

/* Interrogation at the collection point. What he gives up is what an ordinary soldier knows:
   which sub-unit he is from, roughly how many of them there were, what they had been told to
   do and where the rest of them went. The campaign reads this; the battle only logs it. */
P.prisonerIntelligence=function(u     ){
 const person=this.ensurePerson?.(u);
 const mine=this.units.filter((v     )=>v.team===u.team&&!v.zombie&&!v.editorRemoved);
 const standing=mine.filter((v     )=>v.alive&&!v.pw).length;
 const tells=this.random()<PW.tells;
 const item={
  at:this.time,team:u.custody,from:u.team,
  name:person?.name||'An unnamed prisoner',
  unit:u.squad||'an unidentified section',
  /* A frightened man under-reports or over-reports, and the error is the point: a number from
     a prisoner is a number with a margin on it. */
  strength:tells?Math.max(0,Math.round(standing*(.7+this.random()*.6))):null,
  intent:tells?(this.plans?.[u.squad]?.state||'no orders he understood'):null,
  support:tells?((this.support?.[u.team]?.missions||[]).length>0):null,
  armour:tells?(this.vehicles||[]).filter((v     )=>v.team===u.team&&v.alive&&!v.knockedOut).length:null,
  reliable:tells
 };
 this.prisonerState.intelligence.push(item);
 this.log('INTERROGATION',item.reliable
  ?item.name+' has given his section as '+item.unit+' and puts their strength at about '+
   item.strength+'.'
  :item.name+' has given his name and nothing that is worth writing down.');
 return item;
};

/* ---- the cage ------------------------------------------------------------------------------- */

/* A guard stands wherever he stopped on his way to the cage, and that can be in the road the lorry
   comes in on. The lane-clearing call cannot move him — the cage has him back at his post the next
   instant — so the lorry for his own prisoners stood in front of him for the rest of the battle. He
   steps off its line, and goes back when it is past. */
P.guardClearsLorry=function(guard     ,team     ){
 const lorry=(this.transports||[]).find((t     )=>t.team===team&&!t.departed&&t.path&&t.path.length&&dist(t,guard)<14);
 if(!lorry){guard.clearAt=0;return false;}
 const ca=CinderDMath.cos(lorry.angle||0),sa=CinderDMath.sin(lorry.angle||0),dx=guard.x-lorry.x,dy=guard.y-lorry.y;
 const along=dx*ca+dy*sa,across=-dx*sa+dy*ca;
 if(!(along>-1&&along<(lorry.w||5)/2+6&&Math.abs(across)<(lorry.d||2.5)/2+1.3)){
  if(guard.path.length&&guard.intent==="Stepping out of the lorry's way")guard.path=[];
  return false;
 }
 if(this.time>(guard.clearAt||0)){
  guard.clearAt=this.time+3;
  const side=across>=0?1:-1,off=(lorry.d||2.5)/2+2.4-Math.abs(across);
  const to={x:guard.x-sa*side*off,y:guard.y+ca*side*off};
  const goal=this.standable?this.standable(to):to;
  guard.path=this.pathTo(guard,goal);if(!guard.path.length)guard.path=[goal];
  guard.posture='stand';guard.intent="Stepping out of the lorry's way";
 }
 return true;
};
P.stepCages=function(dt     ){
 for(const team of [0,1]){
  /* A wounded prisoner never walks to the cage — the medical chain has him — but he is still a
     prisoner, he is still guarded, and he is still questioned, lying where he is. Leaving him
     out of this list meant an operation whose only prisoners were wounded produced no guards,
     no interrogation and no record that it had taken anybody at all. */
  const held=this.units.filter((u     )=>u.pw&&u.custody===team&&!u.dead&&
   ['HELD','PROCESSING','PROCESSED','LOADING','CASUALTY'].includes(u.pw.state));
  if(!held.length){this.releaseGuards(team);continue;}
  const cage=this.prisonerCage(team);
  if(!cage||cage.hp<=0)continue;

  /* A guard. The men standing on the cage are men who are not on the position, which is the
     running cost of having taken them. */
  const want=Math.max(1,Math.ceil(held.length/PW.guardFor/4));
  const guards=this.units.filter((u     )=>u.alive&&u.guardDuty===team);
  for(let i=guards.length;i<want;i++){
   const guard=this.detailEscort(team,cage);
   if(!guard)break;
   guard.guardDuty=team;guard.manual=true;
   guard.intent='Guarding the prisoner collection point';
  }
  for(const guard of this.units.filter((u     )=>u.alive&&u.guardDuty===team)){
   if(this.guardClearsLorry(guard,team))continue;
   if(dist(guard,cage)>4.5){
    if(this.time>(guard.guardAt||0)){
     guard.guardAt=this.time+4;
     guard.path=this.pathTo(guard,{x:cage.x-3.2,y:cage.y});
    }
   }else{guard.path=[];guard.posture='stand';guard.angle=CinderDMath.atan2(cage.y-guard.y,cage.x-guard.x);}
  }

  /* Processing, one man at a time. Forty-six seconds each is what makes a hundred prisoners a
     logistical event rather than a line in a report. */
  const working=held.find((u     )=>u.pw.state==='PROCESSING'||(u.pw.state==='CASUALTY'&&u.pw.questioning));
  if(working){
   working.pw.worked+=dt;
   if(working.pw.state==='PROCESSING')working.intent='Being processed';
   if(working.pw.worked>=PW.processSeconds+PW.searchSeconds){
    working.pw.processed=true;
    working.pw.questioning=false;
    if(working.pw.state==='PROCESSING')working.pw.state='PROCESSED';
    this.prisonerState.processed[team]++;
    this.prisonerIntelligence(working);
   }
  }else{
   const next=held.find((u     )=>!u.pw.processed&&(u.pw.state==='HELD'||u.pw.state==='CASUALTY'));
   if(next){
    if(next.pw.state==='HELD')next.pw.state='PROCESSING';
    else next.pw.questioning=true;
    next.pw.worked=PW.searchSeconds;
   }
  }
 }
};

P.releaseGuards=function(team     ){
 for(const u of this.units)if(u.guardDuty===team){
  u.guardDuty=null;u.manual=false;u.intent='Released from guard; rejoining his section';
 }
};

/* ---- getting them off the field --------------------------------------------------------------- */

P.stepPrisonerTransport=function(dt     ){
 const state=this.prisonerState;
 for(const team of [0,1]){
  const ready=this.units.filter((u     )=>u.pw&&u.custody===team&&!u.dead&&u.pw.state==='PROCESSED');
  const waiting=this.units.filter((u     )=>u.pw&&u.custody===team&&!u.dead&&
   ['HELD','PROCESSING','PROCESSED'].includes(u.pw.state));
  const truck=(this.transports||[]).find((t     )=>t.prisonerRun&&t.team===team&&t.hp>0&&!t.departed);
  if(!truck){
   const oldest=waiting.reduce((a     ,u     )=>Math.min(a,u.pw.heldAt??this.time),Infinity);
   const due=ready.length>=PW.truckAt||(waiting.length&&this.time-oldest>PW.truckAfter);
   if(due&&this.time>(state.truckAsked[team]||0)){
    state.truckAsked[team]=this.time+120;
    this.callPrisonerTransport(team);
   }
   continue;
  }
  if(truck.state!=='UNLOADING'&&truck.state!=='LOADING')continue;
  if(truck.state!=='LOADING'){truck.state='LOADING';truck.loadSince=this.time;}
  truck.path=[];
  /* They climb in one at a time. The truck waits until it has what it came for or until it has
     waited long enough, and then it goes: a lorry standing still near a front line is a target,
     which is why prisoner handling is done in a hurry. */
  const next=ready[0];
  if(next){
   /* Up over the tailgate (boarding.js), not into a fixed spot beside wherever the lorry stopped. */
   const gate=this.boardingDoors?this.boardingDoors(truck)[next.id%2]:{x:truck.x-3.1,y:truck.y+2.2};
   if(this.stepPrisonerToward(next,{x:gate.x,y:gate.y},dt)){
    next.pw.worked+=dt;
    next.intent='Climbing aboard';
    if(next.pw.worked>=PW.processSeconds+PW.searchSeconds+PW.loadSeconds){
     next.pw.state='AWAY';next.pw.awayAt=this.time;
     next.editorRemoved=true;               // off the field; nothing draws or counts him again
     truck.aboard=(truck.aboard||0)+1;
     state.evacuated[team]++;
    }
   }else next.intent='Moving to the transport';
   if(this.time-truck.loadSince<160)continue;
  }
  if(truck.aboard>0||this.time-truck.loadSince>160){
   truck.state='DEPARTING';
   truck.unloadAt=0;
   truck.path=this.pathTo(truck,truck.entry,true);
   this.log('PRISONERS',(truck.aboard||0)+' prisoners are away to the rear.');
   this.releaseGuards(team);
  }
 }
};

P.callPrisonerTransport=function(team     ){
 if(!this.transports)this.transports=[];
 const cage=this.prisonerCage(team);
 const location=this.deliveryLocation?this.deliveryLocation(team):null;
 const entry=location?location.entry:{x:this.bases?this.bases[team]:4,y:this.map.h/2};
 const truck={
  id:'pw-'+team+'-'+(this.transportSerial=(this.transportSerial||0)+1),
  team,x:entry.x,y:entry.y,z:0,w:5.5,d:2.5,h:2.6,material:'steel',
  hp:260,maxHp:260,transport:true,angle:0,navRadius:1.35,
  roles:[],cargoVehicle:null,cargoKey:null,key:'prisoners',
  prisonerRun:true,aboard:0,loadSince:this.time,
  state:'ARRIVING',
  /* Far enough off the wire that the lorry is not trying to park on the guard: a transport
     that cannot reach its drop point because somebody is standing on it simply stops, and the
     prisoners wait beside a vehicle that never arrives. */
  path:[],
  entry,drop:{x:clamp(cage.x+9,4,this.map.w-4),y:clamp(cage.y,4,this.map.h-4)},
  /* The convoy mover departs any transport that arrives with nothing to unload, and it runs
     earlier in the step than this file does — so a prisoner lorry reached the collection point
     and left again in the same frame, empty, every time. Holding `unloadAt` in the future makes
     the mover wait; this file releases it when the loading is actually finished. */
  unloadAt:this.time+1e6,departed:false,
  squad:(team?'RED':'BLUE')+' PW LIFT '+this.transportSerial
 };
 truck.path=this.pathTo?this.pathTo(truck,truck.drop,true):[];
 this.transports.push(truck);
 this.log('TRANSPORT','A lorry is coming forward for the prisoners.');
 return truck;
};

/* ---- hooks into the rest of it ------------------------------------------------------------- */

/* An escort or a guard is under orders. The planner may not take him back. */
P.thinkUnit=function(u     ){
 if(u&&u.alive&&(u.escortDuty||u.guardDuty)){
  this.perceive?.(u);
  /* He still defends himself and the men he is responsible for — a column that is fired on
     does not keep walking. */
  if(u.seen&&u.seen.length){u.posture='crouch';u.roe='free';}
  return;
 }
 baseThink.call(this,u);
};

/* The operation does not finish while a column is still walking. Consolidation is exactly when
   prisoners are collected and sent back, and an aftermath that declares itself complete with
   nine men standing in a field with their hands on their heads has not finished consolidating.
   Capped, so an escort who cannot get there does not hold the operation open for ever. */
const baseConsolidate=P.runConsolidate;
if(baseConsolidate)P.runConsolidate=function(dt     ){
 const done=baseConsolidate.call(this,dt);
 if(!done||!this.prisonerState)return done;
 const elapsed=this.time-this.aftermath.since;
 if(elapsed>S.aftermathModel.maxPhase)return true;
 const walking=this.units.some((u     )=>u.pw&&!u.dead&&
  ['SURRENDERING','WAITING','SECURING','MARCHING'].includes(u.pw.state));
 return !walking;
};

P.step=function(dt     ){
 baseStep.call(this,dt);
 if(!this.result){this.resolveSurrender();this.updatePrisoners(dt);}
};

if(typeof module!=='undefined'&&module.exports)module.exports=PW;
})(typeof globalThis!=='undefined'?globalThis:this);
