/* GENERATED from src/machines-mind.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Foundry 7.0.20 — the mind: what a frame decides, and why nothing in it is a man's.

   WHAT A MAN'S MIND IS FOR. Most of what decides a soldier in this game is there because he is a man. Fire near him
   pins him; he tires; his heart runs; he is afraid of dying and of watching his friends die; he breaks, or puts his
   hands up; he goes back for the wounded; he shouts to his mates because shouting is the only way to tell them. A
   frame has none of it. What is left of the soldier when those are taken out is the part that kills: where the enemy
   is, what each of them can do to it, and whom to shoot first. This file takes the human parts out of a frame and
   puts in what a networked machine has instead. Its body is machines.js; its guns are machines-arms.js.

   NOTHING HUMAN IN IT. Suppression, morale, fatigue and stress are held at their resting values wherever the battle
   reads them for a frame: at the start and the end of every step, and before it thinks. Near misses still arrive
   (ballistics.js gives them to anybody a round passes) and are counted here; they do nothing. It is never pinned or
   frozen, never stays down for shelling, never breaks, never surrenders and is never taken; it gives no care and
   takes none, carries nobody and fetches no bodies.

   THE DATALINK. Every frame of a side knows every contact any frame has. How sure each frame is of each man it is
   looking at goes on the net, and a frame with a line to a man another frame has made out has made him out too: it is
   one picture. A frame's memory of the enemy is the freshest the net has, nearer before further. Its eyes are its
   optics (machines.js mechSight): the old S3 looks forward through two, the S5 and S7 through a ring round the head,
   the hound round its hull; a frame that has lost its optics sees little, and hunts by the net and by sound.

   EVERY SHOT GIVES THE SHOOTER AWAY. A report is a sharp edge in time. Three microphones at known places that each
   hear it fix where it came from by the differences in when it arrived, as gunshot locators do. The fix is good when
   the frames that heard it are spread wide against the range to the gun, and poor when they are bunched or far off
   (a time-difference fix loses range as the square of range over baseline); a suppressed rifle is heard past a
   hundred metres or so by nobody, and is not fixed at all. Whether a frame hears is sound-level.js's question: the
   report's level at a metre, spread, absorbed by the air, cut by the buildings, against the background and margin.

   FIRE ALLOCATION. Targets are shared out across the net. What can hurt a frame comes first (the rocket, the .50, the
   .338 close enough, plasma), then whoever is shooting, then whoever gives orders, then the rest; a second frame on a
   man is wasted unless he takes two. A man who destroyed a frame goes on the net as a priority: it learns in the
   fight, and the weapon that did it is watched for.

   THE VALUE OF A MAN DOWN. A wounded man takes men out of the fight to fetch him, and the first one into the open is
   a target. So a frame leaves a downed man while the net knows his friends are near him, shoots whoever comes to him
   first, and finishes him when nobody is near him: a man down can come round.

   THREAT READ. A frame that knows of nothing within reach that can get through its chest plate stands and walks; one
   that does uses cover and posture as a soldier does. It does not lie down for fire that cannot hurt it. A man's
   rounds are read as his side issues them: a hard core meets the plate at a share of it (machines-men.js).

   NO SHOUTING. The datalink does what a contact call does, so a frame says nothing (cqb-calls.js), and what its
   command would have put on the radio goes over the datalink, not on a man's net (comms.js).

   TO THE LAST FRAME. A force of men breaks off when it has lost enough of itself that the ground is not worth the
   rest; the works never does. Nothing in it weighs what the ground costs: its order is to keep the line clear, and a
   frame is spent as a round is. What ends a fight with it is the ground held, every frame down, or the men breaking off;
   and ground is held by somebody standing on it, not under fire, not by having stood on it once.

   AFTER THE BATTLE. Whichever way it was decided, a frame keeps the rules it fought by; beaten, it does not break
   contact (it holds or goes on, as its stance says) and is not told to; and nobody is taken in, either way
   (aftermath.js). So a man who knows of a frame still fighting within his reach keeps his fire too, and nothing comes
   forward for the works: no ambulance, stores, relief or helicopter. For this edition the Foundry fights in skirmishes
   only: the campaign and The War are wars of men, and hold it out.

   Every rule here reads what the frames know (their own sight, the net, what they heard) and never where the other
   side really is. What a frame does in a given street is what these rules add up to; none of it is a script. The
   dice are the frames' own (machines.js mechRand), never the battle's, and in a battle without frames every wrapper
   hands straight on, so every other battle is the battle it was. Figures are design values (EST). */
(function(root){
'use strict';
const Sim=root.CinderSim;if(!Sim)return;
const {Simulation:S,clamp,dist}=Sim,P=S.prototype,DM=root.CinderDMath;

const MIND={
 on:true,
 /* The net. A frame's spotting is shared while it is fresh (a look is every 0.35-0.5 s); a contact is kept for as long
    as a man keeps a memory (weapons.js perceive forgets at 14 s); a frame takes the net's contact when it is fresher. */
 net:{spotFresh:.6,keep:14,adopt:.5,perMetre:1/60,located:.5,sound:4},
 /* The locator. Three ears for a fix in a plane (two time differences). The onset of a report is picked to about 0.4 ms
    by an S5's microphones in the open (EST: sampling is not the limit; wind, the ground's reflection and a blast wave
    spread by its own loudness are), worse for the S3 and better for the S7 by their sensors; echo among walls or
    indoors widens it. More ears help, but only up to `ears`: what wind and temperature do to one ear they do to all,
    and that does not average out. A fix worse than `max` metres is not a fix; none is better than `floor`. A gun is
    fixed again at most every `every` seconds: within it the track goes on. */
 hear:{n:3,onset:4e-4,c:343,ears:6,max:15,floor:.3,echo:1.6,every:.5},
 /* What a target is worth (multipliers, in the sheet's order) and what a shot at it is worth: how much of him shows,
    and how far inside the gun's reach he is (the base's range sense: a long gun cares less, as marksmanship.js says). */
 fire:{threat:3,firing:1.5,firingFor:3.5,leader:1.3,killer:3,learned:1.5,rescuer:4,finish:.5,overkill:.3,stay:1.35,
  exposure:{stand:1,crouch:.7,prone:.4},rangeK:{MARKSMAN:.3,SNIPER:.25,MG:.7},assignFor:2,
  /* A man down is made sure of with a short burst, not the gun's whole one: `finishBurst` seconds of its rate of fire,
     and never fewer than `finishMin` rounds, so the gun's own count still ends the burst and gives it its pause. */
  finishBurst:.2,finishMin:3},
 /* A man down: friends of his believed within `near` metres leave him lying as bait; nobody within `clear`, he is
    finished; anyone within `come` of him is going to him. Contacts younger than `fresh` seconds count. */
 downed:{near:30,clear:40,come:3,fresh:10,keep:20},
 /* Ground, with the works in the fight: a sector scores for its owner while somebody of the owner's able to fight is on
    it and none of them has had a round of the other side's crack past him in the last `underFire` seconds. */
 ground:{underFire:5},
 /* After the decision: a man who knows of a frame still able to fight keeps his fire if he saw it within `memory`
    seconds. `facing` off: men keep the men's restraint whatever is in front of them (the before). */
 after:{facing:true,memory:8},
 stats:null
};
S.machineMindModel=MIND;

/* ---- the frames' own state, kept beside the battle rather than on the men -------------------------------------- */
function mindOf(sim     ){
 return sim._mind||(sim._mind={sides:new Map(),frames:new Map(),framesTick:-1,threat:new Map(),pick:new Map(),
  finishing:new Map(),rescuers:new Map(),rescuersAll:new Set(),calmed:new WeakSet(),pruneAt:0,
  stats:{located:0,heard:0,unfixed:0,fixErr:0,fixSigma:0,bearings:0,finished:0,diedDown:0,finishShots:0,finishPicks:0,
   rescuerShots:0,rescuersDown:0,rescuerPicks:0,baited:0,picks:0,spread:{1:0,2:0,3:0,'4+':0},suppressionMax:0,
   nearMissMax:0,nearMissSteps:0,stand:0,auto:0,stance:{},learned:0,surrenderRefused:0,quarterRefused:0,careBlocked:0,
   breakBlocked:0,calls:{},datalink:{},collectSkipped:0,breakOffHeld:0,withdrawUnsaid:0,huntRefused:0,
   transportsHeld:0,sitrepUnsaid:0,menFreed:0,idleScore:[0,0],firedScore:[0,0],idleBreakOff:0,finishCapped:0}});
}
/* The teams that field frames this step. */
function frameTeams(sim     ){framesOf(sim,0);return mindOf(sim).frames.keys();}
function sideOf(sim     ,team     ){
 const M=mindOf(sim);let N=M.sides.get(team);
 if(!N){N={team,contacts:new Map(),spot:new Map(),assign:new Map(),load:new Map(),killers:new Map(),lethal:new Map(),
  downed:new Map(),heardAt:new Map(),fixes:[],datalink:[]};M.sides.set(team,N);}
 return N;
}
/* The frames of a side as this step has them (a step's list; whether each is still up is asked where it matters). A
   frame the battle's size stood down (machines-era.js) was never on the field: it stays in the battle's list, where it
   was raised, but it is nobody's ears, no threat's yardstick and no wreck, so it is not in this one. */
function framesOf(sim     ,team     ){
 const M=mindOf(sim);
 if(M.framesTick!==sim.tick){M.framesTick=sim.tick;M.frames.clear();
  for(const u of sim.units){if(!u.mech||u.dead||u.editorRemoved)continue;let a=M.frames.get(u.team);if(!a)M.frames.set(u.team,a=[]);a.push(u);}}
 return M.frames.get(team)||[];
}
const on=(sim     )=>MIND.on&&sim._hasMechs===true;
/* A side the works fields: its doctrine says so (machines.js). */
function machineSide(sim     ,team     ){
 const F=sim.factionOf?sim.factionOf(team):null;
 return!!(F&&F.doctrine&&F.doctrine.stance==='machine');
}
/* A frame's dice, or failing them (an older body), a hash of the frame and the moment: never the battle's. */
function rand(sim     ,u     ){
 if(sim.mechRand)return sim.mechRand(u);
 let h=Math.imul((u.id|0)^0x9e3779b9,2654435761)^Math.imul(sim.tick|0,40503);h^=h>>>15;return(h>>>0)/4294967296;
}
const senseOf=(f     )=>{const T=S.machineModel&&S.machineModel.series&&S.machineModel.series[f.series];return T&&T.sense||1;};
/* Ears that work: a processor running, with the head still on. A frame lying with its legs gone still listens. */
const hears=(f     )=>!f.dead&&!f.editorRemoved&&!(f.mb&&(f.mb.cpu===false||f.mb.headOff));
/* Optics all round it: the S5 and S7 carry a ring round the head, the hound round its hull; the S3 looks forward. */
const ringed=(u     )=>u.form==='hound'||(u.series||0)>=5;

/* ---- nothing human in it ----------------------------------------------------------------------------------------- */
/* The resting values of everything that is a man's: written back wherever the battle might read them for a frame.
   What the fire tried to do to it is kept (nearMissMax), as the measure that it did nothing. */
function calm(sim     ,u     ,St     ){
 const s=u.suppression||0;
 if(s>0){if(s>St.nearMissMax)St.nearMissMax=s;u.suppression=0;}
 if(u.morale!==1)u.morale=1;
 if(u.fatigue)u.fatigue=0;
 if(u.pinned)u.pinned=false;
 if(u.lastBurstNear!=null)u.lastBurstNear=null;
 if(u.frozen)u.frozen=false;
 /* prisoners.js asks each man once whether he gives himself up; a frame has been asked, and the answer is no. */
 if(!u.corneredDecision)u.corneredDecision=true;
 const M=mindOf(sim);
 if(!M.calmed.has(u)){
  M.calmed.add(u);
  /* Its record (people.js) carries a stress and breaking.js a pressure to break: in a frame there is nothing for
     either to be, so they read nought whatever is added to them. */
  const p=sim.ensurePerson?sim.ensurePerson(u):null;
  if(p)for(const k of ['stress','breakPressure']){try{Object.defineProperty(p,k,{get(){return 0;},set(){},enumerable:true,configurable:true});}catch(e){p[k]=0;}}
 }
}
P.mindCalmAll=function(){
 const St=mindOf(this).stats;let any=false;
 for(const u of this.units){if(!u.mech||u.dead)continue;if((u.suppression||0)>0)any=true;calm(this,u,St);}
 if(any)St.nearMissSteps++;
};
if(S.onStepStart)S.onStepStart('machinesMind',function(         ){if(on(this)){this.mindCalmAll();this.mindPrune();}});
if(S.onStepEnd)S.onStepEnd('machinesMind',function(         ){if(on(this))this.mindCalmAll();});

/* Fatigue: going costs it nothing it notices (sim.js effortStep, the seam the body's housekeeping runs through). */
const baseEffort=P.effortStep;
if(baseEffort)P.effortStep=function(u     ,dt     ,moving     ){
 if(u&&u.mech&&on(this)){if(u.fatigue)u.fatigue=0;return;}
 return baseEffort.apply(this,arguments);
};
/* The heart (heart.js) and the fright in the aim (people.js): no pulse to race, no fear to shake the hands. */
const baseArousal=P.arousal;
if(baseArousal)P.arousal=function(u     ,p     ){if(u&&u.mech&&on(this))return 1;return baseArousal.apply(this,arguments);};
const baseArousalBpm=P.arousalBpm;
if(baseArousalBpm)P.arousalBpm=function(u     ){if(u&&u.mech&&on(this))return 0;return baseArousalBpm.apply(this,arguments);};
const baseHeart=P.heartReport;
if(baseHeart)P.heartReport=function(u     ){if(u&&u.mech&&on(this))return null;return baseHeart.apply(this,arguments);};
/* It does not break (breaking.js). */
const baseBreak=P.breakMan;
if(baseBreak)P.breakMan=function(u     ){if(u&&u.mech&&on(this)){mindOf(this).stats.breakBlocked++;return;}return baseBreak.apply(this,arguments);};
/* Nobody's prisoner, and it takes none. A man who puts his hands up to it is still a man in front of it, and knows it
   (the same answer factions.js gives for an army that keeps none, without its roll: there is nothing to roll). */
const baseTake=P.takePrisoner;
if(baseTake)P.takePrisoner=function(u     ,team     ,how     ){
 if(!u||!on(this))return baseTake.apply(this,arguments);
 const St=mindOf(this).stats;
 if(u.mech){St.surrenderRefused++;return null;}
 if(team==null||u.team===team||!machineSide(this,team))return baseTake.apply(this,arguments);
 St.quarterRefused++;
 if(how==='surrendered'&&!u.incapacitated){
  u.corneredDecision=true;u.lastStand=true;u.noQuarter=true;u.intent='No quarter from them: fighting where he stands';
  this.quarterRefused??={0:0,1:0};this.quarterRefused[team?1:0]++;
  if(!this._quarterSaid||this.time-this._quarterSaid>120){this._quarterSaid=this.time;
   this.log?.('NO QUARTER',(this.ensurePerson?.(u)?.name||'A soldier')+' tried to give himself up to the Foundry. Nothing in it stops for a surrender: he fights on.');}
 }
 return null;
};
/* The rule above, for whoever asks before taking anybody: a frame is taken by nobody, and nobody by the works. */
function refused(sim     ,u     ,team     ){return !!(u&&(u.mech||team!=null&&u.team!==team&&machineSide(sim,team)));}
/* Nor hunted for, nor sent hunting. A detachment's snatch (hunters.js) ends in a take, which the rule above refuses, and
   the task would stand over him empty-handed, asking again every step; with the works as our side the detachment is
   raised as frames, and they take nobody. So the order is refused when it is given, in a sentence, as it is for one of
   the infected. Calling off a task already open still goes through. */
const NOT_TAKEN={frame:'A frame is nobody\'s prisoner: there is nothing in it to take alive, and nothing to carry.',
 works:'The works takes nobody alive and carries nobody: its frames fight, and that is all they do.'};
const baseOrderHunt=P.orderHunt;
if(baseOrderHunt)P.orderHunt=function(u     ){
 if(!u||!on(this)||!(u.mech||machineSide(this,0)))return baseOrderHunt.apply(this,arguments);
 if(this.hunt&&this.hunt.tasks.some((t     )=>t.open&&t.targetId===u.id))return baseOrderHunt.apply(this,arguments);
 mindOf(this).stats.huntRefused++;
 return{ok:false,why:u.mech?NOT_TAKEN.frame:NOT_TAKEN.works};
};
/* The Director's orders to bring a man in (bring-in.js) ask the same of a section: a capture ends in the same take, and
   a recovery or a body in a drag or a carry, both refused above, so the section would stand at a wreck for ever having
   said it had a prisoner. A frame down is a wreck where it lies; with the works as our side, nobody is taken or carried
   in. ARREST and RESCUE are the base's to refuse (a frame is no townsperson). Asked before the base's own reasons, so
   the greyed button says why. */
const baseWhyNot=P.bringInWhyNot;
if(baseWhyNot)P.bringInWhyNot=function(kind     ,t     ){
 if(!t||!on(this)||kind==='ARREST')return baseWhyNot.apply(this,arguments);
 /* Not counted: the page asks this for every button it draws. */
 const why=t.mech&&kind!=='RESCUE'?NOT_TAKEN.frame:machineSide(this,0)?NOT_TAKEN.works:null;
 return why||baseWhyNot.apply(this,arguments);
};
/* No care given or taken: no medic's round, no drag, no carry, no aid tent, no going back for the dead, and a frame on
   the ground does not see to itself or crawl for the collection point (medical.js, injuries.js, field-medicine.js). */
for(const [name,none] of [['casualtyCare',false],['findCasualty',null],['casualtyAgency',undefined],['spareMan',false],
 ['atThePoint',false],['bodyToFetch',null]]       ){
 const base=P[name];if(!base)continue;
 P[name]=function(u     ){if(u&&u.mech&&on(this)){mindOf(this).stats.careBlocked++;return none;}return base.apply(this,arguments);};
}
for(const [name,none] of [['beginDrag',false],['careNeed',null],['startBodyCarry',false]]       ){
 const base=P[name];if(!base)continue;
 P[name]=function(a     ,b     ){if(on(this)&&(a&&a.mech||b&&b.mech)){mindOf(this).stats.careBlocked++;return none;}return base.apply(this,arguments);};
}
/* A section of the works is not broken by being one frame (ai-company.js pulls out a section reduced to one man to
   reorganise): a frame alone goes on with what its section was doing. Out of ammunition it still goes back for more. */
const baseSections=P.companySections;
if(baseSections)P.companySections=function(team     ){
 const out=baseSections.apply(this,arguments);
 if(!on(this)||!machineSide(this,team))return out;
 for(const q of out)if(q.men>=1&&q.men<2&&q.initial>q.men)q.initial=q.men;
 return out;
};
/* It does not shout. A contact call, a drill's word, a warning: what a man has to say aloud, the net has already
   carried (cqb-calls.js, which mates-word.js calls through). Counted by word. */
const baseCall=P.cqbCall;
if(baseCall)P.cqbCall=function(u     ,word     ){
 if(u&&u.mech&&on(this)){const C=mindOf(this).stats.calls,k=S.cqbCallKey?S.cqbCallKey(String(word||'')):String(word||'');C[k]=(C[k]||0)+1;return null;}
 return baseCall.apply(this,arguments);
};
/* Nor does it talk on a man's radio. What the command model has a section leader or a witness say on the net (comms.js
   transmit: an order, a situation report, a contact report, a man down, a section's shout) is, between frames, the
   datalink's: it is kept with the side's net here, not in the battle's radio log, so the headset and the radio panel
   (which read that log) never hear a frame. Everything else is the base's own: the message the command model delivers
   (ai-net.js) goes as it went, the caller gets the record as it did, and a net the frames have kept busy is busy as it
   was, so a frame knows no more and no less than before; only where the record is filed changes. */
/* (7.316) What a frame's message is on the datalink. The command model gives it a man's words (comms.ts); the link
   carries fields: who to whom, then the message without the voice procedure, numbers as numbers. Kept beside the
   words (r.data), which the battle's own readers of the record still read; the page shows and sends this. */
const NUMW     ={ZERO:0,ONE:1,TWO:2,THREE:3,FOUR:4,FIVE:5,SIX:6,SEVEN:7,EIGHT:8,NINE:9,NINER:9,TEN:10,ELEVEN:11,TWELVE:12};
const DIGW='(?:ZERO|ONE|TWO|THREE|FOUR|FIVE|SIX|SEVEN|EIGHT|NINER?)';
function dataForm(t        ){
 let s=String(t||'').trim(),m,head='';
 if((m=s.match(/^(.+?), THIS IS (.+?), (.*)$/))){head=m[2]+' > '+m[1]+': ';s=m[3];}
 else if((m=s.match(/^ALL STATIONS (.+?), (.*)$/))){head=m[1]+' > ALL: ';s=m[2];}
 s=s.replace(/[,.\s]*\b(OVER|OUT)\.?$/,'').replace(/\bROGER, WILCO\b/,'ACK').replace(/\bSITREP\b/,'STATUS')
  .replace(/\bAMMUNITION\b/g,'AMMO').replace(/\bNO CONTACT\b/g,'NO TRACKS').replace(/\bACKNOWLEDGE\b/g,'ACK REQ')
  .replace(/\b(ZERO|ONE|TWO|THREE|FOUR|FIVE|SIX|SEVEN|EIGHT|NINE|TEN|ELEVEN|TWELVE) EFFECTIVE\b/g,(_        ,w        )=>NUMW[w]+' UP')
  .replace(new RegExp('\\bGRID ('+DIGW+'(?: '+DIGW+')*)','g'),(_        ,d        )=>'GRID '+d.split(' ').map((w        )=>NUMW[w]).join(''));
 return head+s.replace(/[.\s]+$/,'').replace(/\s+/g,' ')+'.';
}
/* (7.316) Nor do its batteries or its aircraft: a station of a side the works fields (fire-support.js, jtac.js) is on its
   datalink as a frame is, where it had talked on the radio in a man's voice. */
const baseTransmit=P.transmit;
if(baseTransmit)P.transmit=function(spec     ){
 const from=spec&&spec.from;
 if(!from||!(from.mech||from.station&&machineSide(this,from.team))||!on(this)||!Array.isArray(this.radioLog))return baseTransmit.apply(this,arguments);
 const log=this.radioLog;
 this.radioLog=[];
 let r;
 try{r=baseTransmit.apply(this,arguments);}finally{this.radioLog=log;}
 if(r){
  r.channel='datalink';r.datalink=true;r.data=dataForm(r.text);
  const N=sideOf(this,from.team),D=mindOf(this).stats.datalink;
  N.datalink.push(r);if(N.datalink.length>120)N.datalink.shift();
  D[r.type]=(D[r.type]||0)+1;
 }
 return r;
};

/* ---- doctrine ----------------------------------------------------------------------------------------------------- */
/* Its command (ai-company.js, factions.js): it attacks whenever it is sent to and the odds it believes are not hopeless;
   sent to hold, it holds; it never gives ground or spreads out from under fire. Below even odds by half it takes what
   its command would otherwise have chosen, with the backward choices left out. */
const BACK=new Set(['withdraw','defensive','dispersed']);
const baseStance=P.commanderStance;
if(baseStance)P.commanderStance=function(team     ){
 const want=baseStance.apply(this,arguments);
 if(!on(this)||!machineSide(this,team))return want;
 const mission=this.missionFor?this.missionFor(team):null;
 const attacking=!mission||mission.type==='SEIZE';
 const mine=this.ownStrength?this.ownStrength(team):1,theirs=this.believedStrength?this.believedStrength(team):0;
 const odds=theirs>0?mine/theirs:null;
 let out;
 if(!attacking)out={key:'hold',why:mission.type==='SECURE'?'the ground is taken: holding it, and clearing whoever is left on it':'holding the line it was given: nothing in it gives ground'};
 else if(odds===null||odds>=.5)out={key:'aggressive',why:odds===null?'nothing known in front of it: going to find it':'closing with them at '+odds.toFixed(1)+' to 1'};
 else out=want&&BACK.has(want.key)?{key:'hold',why:'outnumbered '+(1/odds).toFixed(1)+' to 1: holding, not giving ground'}:want;
 const St=mindOf(this).stats;St.stance[out.key]=(St.stance[out.key]||0)+1;
 return out;
};

/* ---- to the last frame (reorganisation.js) ------------------------------------------------------------------------- */
/* A side of men that has lost two fifths of what it started with, is not ahead on the ground and has stayed so for
   twenty-five seconds breaks off: its commander decides the objective is not worth what taking it now costs. That is a
   man's sum, the men who are left against the ground, and the works has nobody to do it and nothing to do it with. Its
   order was never "take it if it is worth it" but "keep the line clear", and a frame is spent as a round is. Counted
   as men count, it ended fights the works had not lost: with a few frames on the field, two frames with one down was
   "half its strength gone, breaking off", and the battle went to the men while the other frame was still killing them.
   So a Foundry side never breaks off on its losses. The rule asks each side whether it has been beaten for long
   enough, keeping when it was first beaten; for the works the answer is put in before it asks (beaten since never)
   and taken out after, so the works is never the side that gives way and the men's side is asked exactly as it was. A
   fight with the works ends by the game's other rules: the ground held, every frame down, or the men breaking off on
   their own losses. The first time the works is past the losses that would have broken off a side of men, the log
   says so once, so the player knows why the battle goes on. */
const baseBreakOff=P.checkBreakOff;
if(baseBreakOff)P.checkBreakOff=function(){
 if(!on(this)||this.result||this.decided)return baseBreakOff.apply(this,arguments);
 const works=[0,1].filter(t=>machineSide(this,t));
 if(!works.length)return baseBreakOff.apply(this,arguments);
 /* Its first asking only counts the sides (and the sizing in machines-era.js corrects that count after it). */
 const counted=!!this.startingStrength,B=this.beatenSince||(this.beatenSince=[null,null]);
 for(const t of works)B[t]=Infinity;
 /* Ground nobody of its owner's stands on is not held (below), so it is not "ahead on the ground" either. */
 const idle=counted?idleGround(this):[],was=idle.map(p=>p.owner);
 for(const p of idle)p.owner=-1;
 try{return baseBreakOff.apply(this,arguments);}
 finally{
  idle.forEach((p,i)=>{p.owner=was[i];});
  for(const t of works)B[t]=null;
  if(counted){if(idle.length&&this.result)mindOf(this).stats.idleBreakOff++;this.mindLastFrame(works);}
 }
};

/* ---- the ground, held (operations.js, reorganisation.js) ------------------------------------------------------------ */
/* Ground is held by men standing on it. The battle's count of it lets a sector go on scoring for whoever took it last
   until the other side has stood on it alone for most of half a minute, and counts it as theirs when it asks whether a
   beaten side is still ahead on the ground; it is contested only when both sides stand on it. Between armies of men
   that is near enough: both sides come for ground, and a side that has left a sector is soon standing on another. The
   works does not: it hunts men from where it can shoot them and does not stand on ground, so against it a sector taken
   early went on scoring for the men with nobody of theirs left on it (in one battle, half of the men's score came from
   ground none of them could fight on, and they won on it with one man of thirty-eight still up), went on scoring while
   frames shot the men on it, and kept the men from ever breaking off, thirty-seven of thirty-eight lost, because they
   "held" it.
   So, in a battle with the works in it, ground counts for its owner only while somebody of the owner's able to fight
   is on it: on the clock, and in the break-off's question. And it scores only while it is not under fire: a sector
   whose men are being shot at on it by the other side (a round has cracked past one of them in the last few seconds,
   ai-picture.js crackHeard) is being fought over, not held, wherever the fire comes from. Under fire it still counts as
   theirs for the break-off: they are on it, fighting for it. A sector its owner has left keeps its owner (whoever comes
   onto it alone still has to take it); it scores nothing for anybody. Both sides alike: the works' ground scores for it
   by the same rules. A battle without the works counts as it did. */
const worksIn=(sim     )=>on(sim)&&(machineSide(sim,0)||machineSide(sim,1));
/* Nobody of the owner's able to fight on it: 'empty'; any of them under fire (asked only for the clock): 'fired'; else
   null, held. */
function groundState(sim     ,p     ,team     ,fire     ){
 const R=S.sectorRadius,now=sim.time,F=MIND.ground.underFire;
 let any=false;
 for(const u of sim.units){
  if(u.team!==team||!u.alive||u.incapacitated||u.editorRemoved||u.vehicle||dist(u,p)>=R)continue;
  any=true;if(!fire)return null;
  if(now-(u.shotAtAt??-99)<F)return 'fired';
 }
 return any?null:'empty';
}
function idleGround(sim     ){
 const out=[];
 for(const p of sim.sectors||[])if(p.owner>=0&&groundState(sim,p,p.owner,false))out.push(p);
 return out;
}
/* The clock. What ground that is empty or under fire would score is taken off before the count (so the count's own
   decision at its total is made on the true score) and given back after if the count did not add it after all: the
   sector was contested, changed hands, or the battle's own resolver does not keep this clock (a mode with its own, which
   never sets `contested`). */
const baseResolve=P.resolveObjectives;
if(baseResolve)P.resolveObjectives=function(dt     ){
 if(this.aftermath||!this.sectorScore||!worksIn(this))return baseResolve.apply(this,arguments);
 const held=[];
 for(const p of this.sectors||[]){
  if(!(p.owner>=0))continue;
  const why=groundState(this,p,p.owner,true),w=dt*(+p.weight||0);if(!why||!(w>0))continue;
  held.push({p,o:p.owner,w,c:p.contested,why});p.contested=null;p.scored=null;this.sectorScore[p.owner]-=w;
 }
 if(!held.length)return baseResolve.apply(this,arguments);
 try{return baseResolve.apply(this,arguments);}
 finally{
  const St=mindOf(this).stats;
  for(const x of held){
   const ran=x.p.contested!==null;if(!ran)x.p.contested=x.c;
   /* (Held ground 7.312) the count says whether it scored the sector (p.scored, operations.ts): it may now pass over a
      held one that the other side can fight for. A count that does not say is read as before. */
   const added=ran&&(x.p.scored!=null?x.p.scored===true:!x.p.contested&&x.p.owner===x.o);
   if(!added)this.sectorScore[x.o]+=x.w;
   else(x.why==='empty'?St.idleScore:St.firedScore)[x.o]+=x.w;
  }
 }
};
/* How much of the works is gone, against the count the rule keeps, and the once-a-battle line in the log. */
P.mindLastFrame=function(works     ){
 const R=S.reorganisationModel,St=mindOf(this).stats;
 if(!R||!this.startingStrength)return;
 for(const t of works){
  const start=this.startingStrength[t]||1;
  let left=0;for(const u of this.units)if(u.alive&&u.team===t&&!u.zombie&&!u.editorRemoved&&!u.droneCrew)left++;
  const lost=1-left/start;
  if(lost<R.breakOffLosses)continue;
  St.breakOffHeld++;
  const M=mindOf(this);
  if(!M.lastFrameSaid){M.lastFrameSaid=true;
   this.log('TO THE LAST FRAME','The Foundry has lost '+(start-left)+' of its '+start+' frames and does not break off: nothing in it weighs what the ground costs. It fights on'+(left===1?' with its last frame.':' with the '+left+' it has left.'));}
 }
};

/* ---- after the battle is decided (aftermath.js) -------------------------------------------------------------------- */
/* The winners hold their fire on men walking away and keep their launchers on their backs; the beaten fire only at what
   is close enough to stop them getting away: men's restraint, and a man's reasons for it. A frame of either side keeps
   the rules it fought by: whoever it can see of theirs is a target, walking away or not.
   So the restraint is only a man's to keep with men. Facing the works it would have him hold fire at fifty metres on a
   frame that is still killing his section, and keep his launcher slung because a frame is not a vehicle: the decision
   ends the battle for the men and not for the works. A man who himself knows of a frame still able to fight (he sees
   it, or saw it in the last few seconds) within his gun's reach, or within a launcher's for the anti-tank man, keeps his
   fire free, winner or beaten. What he does not know of he does not shoot at; nobody else is changed. */
const baseDiscipline=P.aftermathFireDiscipline;
if(baseDiscipline)P.aftermathFireDiscipline=function(){
 const r=baseDiscipline.apply(this,arguments);
 if(!on(this)||!this.aftermath)return r;
 for(const u of this.units)if(u.mech&&u.alive&&!u.isOperator&&machineSide(this,u.team)){u.roe='free';u.aftermathHold=false;}
 if(!MIND.after.facing)return r;
 const St=mindOf(this).stats,now=this.time;
 for(const u of this.units){
  if(!u.aftermathHold||u.mech||!u.alive||u.zombie||u.editorRemoved||u.isOperator||u.pw||machineSide(this,u.team))continue;
  const m=u.memory,fresh=m&&m.id!=null&&m.source!=='sound'&&now-m.time<MIND.after.memory?m.id:null;
  let near=Infinity;
  for(const id of fresh!=null?[...(u.seen||[]),fresh]:u.seen||[]){
   const f=this.entity(id);
   if(f&&f.mech&&f.alive&&!f.incapacitated&&!f.editorRemoved&&f.team!==u.team&&machineSide(this,f.team))near=Math.min(near,dist(u,f));
  }
  if(near===Infinity)continue;
  const at=u.weapon==='AT'||u.role==='AT';
  const spec=at?null:this.weaponSpec?this.weaponSpec(u,'range'):null,reach=at?220:(spec&&spec.range||300);
  if(near<=reach){u.roe='free';u.aftermathHold=false;const M=mindOf(this);(M.freed||(M.freed=new Set())).add(u.id);St.menFreed=M.freed.size;}
 }
 return r;
};
/* The beaten side breaks contact (runBreakContact): its men are taken off the planner and walked, or run, to their own
   edge and off it. Nothing in a frame breaks contact. A Foundry beaten on the battle's count is still every frame it has
   on its feet, each doing what its mission and its stance say (below: the mission it was fighting for; the stance above:
   holding, or going on at the odds it believes), so there is nobody to withdraw and the phase is over at once. The
   winners go on to clearing the ground, and find the frames on it. */
const baseBreakContact=P.runBreakContact;
if(baseBreakContact)P.runBreakContact=function(dt     ){
 const a=this.aftermath;
 if(!a||a.loser<0||!on(this)||!machineSide(this,a.loser))return baseBreakContact.apply(this,arguments);
 if(!a.framesHeld){
  a.framesHeld=true;
  const n=framesOf(this,a.loser).filter((f     )=>f.alive&&!f.incapacitated&&!f.editorRemoved).length;
  this.log('NO WITHDRAWAL','The Foundry does not break contact: '+(n===1?'its last frame holds where it is, or goes on.':n+' frames hold where they are, or go on.'));
 }
 return true;
};
/* The moment it is decided (beginAftermath) the beaten side's command net is given the order to break contact and
   withdraw by sections. It is an order to men who can be withdrawn; the works' net would carry, in its record, the one
   order nothing in it obeys (above). So while the decision is being taken in, a beaten works' command hears no order:
   the call is answered here for the length of that one function and handed back after. The winner's word, and
   everything a battle the works has won or drawn hears, is the base's. */
const baseBegin=P.beginAftermath;
if(baseBegin)P.beginAftermath=function(){
 if(this.aftermath||!this.result||!on(this))return baseBegin.apply(this,arguments);
 const loser=this.result==='VICTORY'?1:this.result==='DEFEAT'?0:-1;
 if(loser<0||!machineSide(this,loser))return baseBegin.apply(this,arguments);
 const own=Object.prototype.hasOwnProperty.call(this,'commandEvent'),was=this.commandEvent,St=mindOf(this).stats;
 this.commandEvent=function(team     ,type     ,text     ){
  if(team===loser&&type==='ORDER'){St.withdrawUnsaid++;return;}
  return was?was.apply(this,arguments):undefined;
 };
 try{return baseBegin.apply(this,arguments);}
 finally{if(own)this.commandEvent=was;else delete this.commandEvent;}
};
/* What the beaten works' command is told. aftermath.js tells the beaten side to withdraw (its mission hook); the works
   is told nothing it would act on, and keeps the mission the battle would give it with nothing decided (the other
   hooks', asked with the aftermath set aside for the question). A later file's hook is asked first (ai-company.js). */
(S.missionHooks??=[]).push(function(           team     ){
 const a=this.aftermath;
 if(!a||a.done||team!==a.loser||this._mindMission||!on(this)||!machineSide(this,team))return null;
 this._mindMission=true;this.aftermath=null;
 try{return this.missionFor(team);}finally{this.aftermath=a;this._mindMission=false;}
});
/* The ground it has taken, or the ground taken from it. Consolidation goes round the beaten side's wounded on the
   objective and takes them in (runConsolidate: takePrisoner 'collected', and the log that he was "found and taken in").
   The works takes nobody in and nobody takes in a frame (the rule above), so the collector does not go round a man it
   would refuse: he is not logged as taken, nor marked collected, and lies where he is. A man down on the works' ground
   is the frames' business (the value of a man down, below); a frame down on men's ground is a wreck. */
const baseConsolidate=P.runConsolidate;
if(baseConsolidate)P.runConsolidate=function(dt     ){
 const a=this.aftermath;
 if(!a||!on(this))return baseConsolidate.apply(this,arguments);
 const team=a.winner<0?0:a.winner,held=[],works=machineSide(this,team);
 for(const u of this.units)
  if(!u.collected&&!u.dead&&u.incapacitated&&u.team!==team&&!u.zombie&&!u.editorRemoved&&refused(this,u,team)){held.push([u,u.collected]);u.collected=true;}
 /* Nor does the works dig in on it: no aid post (nothing in it is treated) and no sandbags (it does not hold ground as
    men hold it; it goes on clearing it). */
 if(works)a.builtAt=Infinity;
 const before=a.collectAt;
 let r;
 try{r=baseConsolidate.apply(this,arguments);}
 finally{
  for(const [u,was] of held){if(was===undefined)delete u.collected;else u.collected=was;}
  /* Counted once a man: those the round passed by, within its reach of the objective. */
  if(held.length&&a.collectAt!==before&&this.objectivePoint){
   const M=mindOf(this),c=this.objectivePoint(),R=((S.aftermathModel&&S.aftermathModel.secureRadius)||34)+24;
   const by=M.notTaken||(M.notTaken=new Set());
   for(const [u] of held)if(dist(u,c)<=R)by.add(u.id);
   M.stats.collectSkipped=by.size;
  }
 }
 /* The phase ends when nobody of the side it serves lies waiting to be lifted. The works' frames down are wrecks, and
    nothing comes for them (below): they are not waited for. */
 const AM=S.aftermathModel;
 if(!r&&works&&AM&&!a.helicopter&&this.time-a.since>AM.consolidateFor&&
  !this.units.some((u     )=>!u.dead&&u.incapacitated&&!u.mech&&(u.team===team||u.custody===team)&&!u.lifted&&u.draggedBy==null))r=true;
 return r;
};
/* Nothing comes forward for the works. The men's aftermath sends the side holding the ground an ambulance, stores and
   a relief section, and a helicopter for the worst hurt; for the works the relief would be raised as five more frames
   (it raises everything on its side as frames), after a fight that has been decided, and the ambulance and the
   helicopter would come for wrecks. The works has no hospital and no reserve on call: what it builds comes up its own
   line, not by a convoy it calls on the radio. So for the side the aftermath serves (the winner, or blue in a draw),
   when that side is the works, nothing is called. The callers only ask once and do not read the answer. */
for(const name of ['callAftermathTransport','launchCasevacHelicopter']){
 const base=P[name];if(!base)continue;
 P[name]=function(){
  const a=this.aftermath;
  if(!a||!on(this)||!machineSide(this,a.winner<0?0:a.winner))return base.apply(this,arguments);
  mindOf(this).stats.transportsHeld++;
  return null;
 };
}
/* Nor does it ask for any. The ground secured, the men's command sends "position secure, send the ambulance" and the
   log says to bring the transport forward; for the works, the log says the ground is clear and nothing is sent. */
const baseSecure=P.runSecure;
if(baseSecure)P.runSecure=function(dt     ){
 const a=this.aftermath;
 if(!a||a.winner<0||!on(this)||!machineSide(this,a.winner))return baseSecure.apply(this,arguments);
 const team=a.winner,St=mindOf(this).stats;
 const ownE=Object.prototype.hasOwnProperty.call(this,'commandEvent'),wasE=this.commandEvent;
 const ownL=Object.prototype.hasOwnProperty.call(this,'log'),wasL=this.log;
 this.commandEvent=function(t     ,type     ,text     ){
  if(t===team&&type==='SITREP'){St.sitrepUnsaid++;return;}
  return wasE?wasE.apply(this,arguments):undefined;
 };
 this.log=function(kind     ,text     ,...rest       ){
  if(kind==='POSITION SECURE')text=String(text||'').replace(/\s*Bring the transport forward\.?$/,' Nothing comes forward for the works.');
  return wasL.call(this,kind,text,...rest);
 };
 try{return baseSecure.apply(this,arguments);}
 finally{
  if(ownE)this.commandEvent=wasE;else delete this.commandEvent;
  if(ownL)this.log=wasL;else delete this.log;
 }
};

/* ---- its eyes, and the net ---------------------------------------------------------------------------------------- */
/* Where it can see, and how well (senses.js eyeWeight). A ring of optics has no edge to its view and no centre: a man
   anywhere round it is a man in front of it. The S3's two look where its head points, as a man's eyes do. Either way
   its sensors and what is left of them (mechSight) scale how far it sees and how fast it makes a man out. Aiming does
   not narrow a ring's view. One shared answer, read at once by the caller, as the base's is. */
const MEYE={rate:1,range:1};
const baseEye=P.eyeWeight;
if(baseEye)P.eyeWeight=function(u     ,v     ,distance     ){
 if(!u||!u.mech||u.vehicle||!on(this))return baseEye.apply(this,arguments);
 const k=this.mechSight?this.mechSight(u):1;
 if(ringed(u)){MEYE.rate=k;MEYE.range=k;return MEYE;}
 const e=baseEye.apply(this,arguments);
 MEYE.rate=(e?e.rate:1)*k;MEYE.range=(e?e.range:1)*k;return MEYE;
};
/* ...and so whether its eyes ask the light at v (senses.js eyeAsksLight, Speed 7.3): a ring's never do. */
const baseAsks=P.eyeAsksLight;
if(baseAsks)P.eyeAsksLight=function(u     ,v     ,distance     ){
 if(!u||!u.mech||u.vehicle||!on(this))return baseAsks.call(this,u,v,distance);
 return ringed(u)?false:baseAsks.call(this,u,v,distance);
};
/* A look (weapons.js perceive and its wrappers), with the net round it. Before: how sure the net is of each man, so a
   frame with a line to him has him made out. After: what this frame made out, for the others; every man it can see,
   as a contact; and, if it sees nobody itself, the net's best contact as its memory. */
const basePerceive=P.perceive;
P.perceive=function(u     ){
 if(!u||!u.mech||u.vehicle||!on(this))return basePerceive.apply(this,arguments);
 const N=sideOf(this,u.team),now=this.time,C=MIND.net;
 const sp=u.spotted||(u.spotted={});
 for(const [k,s] of N.spot)if(now-s.t<=C.spotFresh&&s.c>(sp[k]||0))sp[k]=s.c;
 const before=new Map();for(const k in sp)before.set(k,sp[k]);
 const r=basePerceive.apply(this,arguments);
 const seen=u.seen||[],seenKeys=new Set();for(const id of seen)seenKeys.add(String(id));
 for(const k in sp){
  const c=sp[k],b=before.get(k)||0;
  /* What it is making out with its own optics: rising, or held made out while it has a line. What falls (no line to
     him: a share it was given, or its own sight going stale) is not put back on the net. */
  if(c>b||seenKeys.has(k)){const s=N.spot.get(k);if(!s||c>=s.c||now-s.t>C.spotFresh){if(s){s.c=c;s.t=now;}else N.spot.set(k,{c,t:now});}}
 }
 for(const id of seen){
  const v=this.entity(id);if(!v)continue;
  const c=N.contacts.get(v.id);
  if(c){c.x=v.x;c.y=v.y;c.time=now;c.source='sight';c.by=u.id;c.vehicle=!!v.vehicle;c.arms=null;}
  else N.contacts.set(v.id,{id:v.id,x:v.x,y:v.y,time:now,source:'sight',vehicle:!!v.vehicle,by:u.id,arms:null});
 }
 if(!seen.length)this.mindAdopt(u,N);
 return r;
};
/* The net's best contact for this frame: the freshest, nearer before further, a fix by ear a little behind a man seen
   and a bearing heard well behind both. Taken when it is fresher than what the frame remembers. A copy: what one
   frame does with its memory is its own. */
P.mindAdopt=function(u     ,N     ){
 const now=this.time,C=MIND.net;
 let best=null,bs=Infinity;
 for(const c of N.contacts.values()){
  const age=now-c.time;if(age>C.keep)continue;
  const s=age+Math.hypot(c.x-u.x,c.y-u.y)*C.perMetre+(c.source==='located'?C.located:c.source==='sound'?C.sound:0);
  if(s<bs){bs=s;best=c;}
 }
 if(!best)return;
 const m=u.memory;
 if(m&&m.time>=best.time-C.adopt&&!(m.source==='sound'&&best.source!=='sound'))return;
 u.memory={x:best.x,y:best.y,time:best.time,id:best.id,vehicle:!!best.vehicle,source:best.source};
};
/* Once a second: contacts nobody has refreshed in a man's memory span go; assignments nobody has renewed; men down
   nobody has seen lately; the record of who was fixed when. */
P.mindPrune=function(){
 const M=mindOf(this),now=this.time;
 if(now<M.pruneAt)return;
 M.pruneAt=now+1;
 for(const N of M.sides.values()){
  for(const [k,c] of N.contacts)if(now-c.time>MIND.net.keep)N.contacts.delete(k);
  for(const [k,s] of N.spot)if(now-s.t>MIND.net.spotFresh*4)N.spot.delete(k);
  for(const [fid,a] of N.assign){const f=this.entity(fid);if(!f||f.dead||!f.alive||now-a.t>MIND.fire.assignFor){N.assign.delete(fid);const n=(N.load.get(a.id)||1)-1;if(n>0)N.load.set(a.id,n);else N.load.delete(a.id);}}
  for(const [k,e] of N.downed){const v=this.entity(k);if(!v||v.dead||v.pw||!v.incapacitated||now-e.seen>MIND.downed.keep)N.downed.delete(k);}
  for(const [k,t] of N.heardAt)if(now-t>5)N.heardAt.delete(k);
 }
};

/* ---- what can hurt it --------------------------------------------------------------------------------------------- */
/* A man's weapon as a frame reads it: the gun's muzzle energy, how fast the air takes it off (v falls as e^-kx, so the
   energy as e^-2kx), its reach, and whether it is a warhead (a rocket, a grenade, a shell) that does not have to get
   through the plate to do its work. */
const ARMS=new Map(),WARHEAD={E0:0,drag:0,range:300,heavy:true,plasma:false};
function armsOf(v     ){
 if(!v)return null;
 const id=v.weaponId,W=id&&S.weaponProfiles?S.weaponProfiles[id]:null;
 if(!W)return v.weapon==='AT'?WARHEAD:null;
 const key=id+(v.weapon==='AT'?':AT':'');
 let A=ARMS.get(key);if(A)return A;
 A={E0:.5*(W.mass||0)*(W.speed||0)*(W.speed||0),drag:W.drag||0,range:W.range||0,heavy:!!(W.explosive||W.cannon||v.weapon==='AT'),plasma:!!W.plasma};
 ARMS.set(key,A);return A;
}
/* The share of a plate's rating a man's rounds meet it at: a bolt's (machines.js MB.plasma), else what his side's armoury
   issues for his gun (machines-men.js menRoundShare: AP and API .6, ball the whole plate). What a side issues is no
   secret to the works by the year it is issued: its frames have been struck by those rounds, and a man's gun says which
   of them he has been given. Without that file, ball. */
function shareOf(sim     ,v     ,A     ){
 if(A&&A.plasma)return S.machineModel&&S.machineModel.plasma||.45;
 const k=v&&sim.menRoundShare?sim.menRoundShare(v):1;
 return k>0?k:1;
}
/* Whether those arms, d metres off, at that share of the plate, get through frame f's chest plate as it is now
   (machines.js mechCanBeHurtBy: a plate cracked by what it has stopped lets through less). */
function canHurt(sim     ,f     ,A     ,d     ,k     ){
 if(!A||!(A.range>0)||d>A.range*1.05)return false;
 if(A.heavy)return true;
 const E=A.E0*DM.exp(-2*A.drag*d);
 return sim.mechCanBeHurtBy?sim.mechCanBeHurtBy(f,E,k):E>3600*k;
}
/* Whether a man can destroy any frame of this side he has the reach of. Once a step a man. */
P.mindThreatens=function(v     ,team     ){
 const M=mindOf(this),key=team+':'+v.id;let c=M.threat.get(key);
 if(c&&c.tick===this.tick)return c.yes;
 const A=armsOf(v);let yes=false;
 if(A){const k=shareOf(this,v,A);for(const f of framesOf(this,team)){if(f.dead)continue;if(canHurt(this,f,A,dist(f,v),k)){yes=true;break;}}}
 if(!c)M.threat.set(key,c={tick:0,yes});
 c.tick=this.tick;c.yes=yes;
 return yes;
};
/* What this frame knows of that could get through its own plate from where it is: a contact on the net, its weapon as
   it was seen, or a fix by ear with the gun its report gave away; the rounds as his side issues them. */
P.mindThreatTo=function(u     ,N     ){
 const now=this.time;
 for(const c of N.contacts.values()){
  if(now-c.time>MIND.net.keep)continue;
  const v=c.id!=null?this.entity(c.id):null,A=c.arms||armsOf(v);
  if(A&&canHurt(this,u,A,Math.hypot(c.x-u.x,c.y-u.y),shareOf(this,v,A)))return c;
 }
 return null;
};

/* ---- thinking ------------------------------------------------------------------------------------------------------ */
/* Before it thinks: nothing human, and the threat read (stand and walk, or use the ground). After: the men down it
   can see go on the net. The base's thinking does everything else, with what the net has given it. */
const baseThink=P.thinkUnit;
P.thinkUnit=function(u     ){
 if(!u||!u.mech||!on(this))return baseThink.apply(this,arguments);
 const St=mindOf(this).stats;
 calm(this,u,St);
 if(u.alive&&!u.incapacitated)this.mindStance(u);
 const r=baseThink.apply(this,arguments);
 const s=u.suppression||0;if(s>St.suppressionMax)St.suppressionMax=s;
 calm(this,u,St);
 if(u.alive&&!u.incapacitated)this.mindDowned(u);
 return r;
};
/* Stand, or use the ground. Only on legs (a frame crawling on its arms is the injury model's), only over the base's own
   choices (another order is somebody's), and a hound has no other way to be. */
P.mindStance=function(u     ){
 const St=mindOf(this).stats;
 if(u.stanceOrder&&u.stanceOrder!=='auto'&&u.stanceOrder!=='stand')return;
 if(u.form==='hound'){u.stanceOrder='stand';return;}
 if(this.injuryMobility&&this.injuryMobility(u)!=='walk')return;
 const threat=this.mindThreatTo(u,sideOf(this,u.team));
 u.stanceOrder=threat?'auto':'stand';
 if(threat)St.auto++;else St.stand++;
};
/* The men down this frame can see: on the net, where they lie, and what is known of the men near them. A man seen
   down is no longer a contact on his feet: the frame watching him knows he is down. Each is looked at by one frame a
   second at most; the rest of the net has it. */
P.mindDowned=function(u     ){
 const N=sideOf(this,u.team),now=this.time;
 const spec=this.weaponSpec?this.weaponSpec(u,'range'):null,reach=spec&&spec.range||400;
 for(const v of this.units){
  if(v.team===u.team||v.mech||v.vehicle||v.zombie||v.civilian||v.editorRemoved||!(v.incapacitated||v.dead)||v.pw||v.surrendered)continue;
  const d=dist(u,v);if(d>reach)continue;
  if(v.dead){if(N.contacts.has(v.id)&&this.sight(u,v))N.contacts.delete(v.id);continue;}
  const e=N.downed.get(v.id);
  if(e&&now-e.seen<1)continue;
  if(!this.sight(u,v))continue;
  N.contacts.delete(v.id);
  if(e){e.seen=now;e.x=v.x;e.y=v.y;}
  else N.downed.set(v.id,{id:v.id,x:v.x,y:v.y,seen:now,since:now,state:null,tick:-1,near:Infinity,by:u.id});
 }
};
/* Bait, or finish. His friends believed within `near` metres: he is left. None within `clear`: he is finished. Between
   the two, as he was: a friend of his walking off does not turn him at once. */
P.mindDownedState=function(N     ,v     ,e     ){
 if(e.tick===this.tick)return e.state;
 e.tick=this.tick;
 const D=MIND.downed,now=this.time;let near=Infinity;
 for(const c of N.contacts.values()){
  if(c.id===v.id||now-c.time>D.fresh)continue;
  const dd=Math.hypot(c.x-v.x,c.y-v.y);if(dd<near)near=dd;
 }
 const was=e.state;
 e.near=near;e.state=near<=D.near?'bait':near>D.clear?'finish':(was||'bait');
 if(e.state==='bait'&&was!=='bait')mindOf(this).stats.baited++;
 return e.state;
};

/* ---- fire allocation ----------------------------------------------------------------------------------------------- */
const leader=(v     )=>!!(v.rank&&v.rank!=='PVT'||v.radio===true||v.commandRole&&/leader|commander/i.test(v.commandRole));
/* Which of the men it can see it shoots (the step's fire, sim.js), or which man down it can see that nobody will come
   for. Each is worth what he can do to the frames and what a shot at him is worth: how much of him shows and how far
   inside the gun's reach he is. A man the net has other frames on is worth less to this one, unless he takes more. */
const baseSelect=P.selectTarget;
P.selectTarget=function(u     ,candidates     ){
 if(!u||!u.mech||!on(this))return baseSelect?baseSelect.apply(this,arguments):(candidates&&candidates[0])||null;
 const M=mindOf(this),St=M.stats,N=sideOf(this,u.team),F     =MIND.fire,now=this.time;
 const s=u.suppression||0;if(s>St.suppressionMax)St.suppressionMax=s;
 /* (The trial) told to fire at a mark at a known distance (u.longShot), it reaches that far, as a man does (sim.ts) */
 const spec=this.weaponSpec?this.weaponSpec(u,'range'):null,reach=Math.max(spec&&spec.range||400,u.longShot||0);
 const rk=F.rangeK[u.role]??F.rangeK[u.weapon]??1;
 const rangeOf=(d     )=>Math.pow(clamp(1-d/(reach*1.05),.04,1),rk);
 /* Its own place on the net is in the count while it stands; the others are the rest. */
 const mine=N.assign.get(u.id),mineId=mine?mine.id:null;
 const others=(id     )=>(N.load.get(id)||0)-(mineId===id?1:0);
 let best=null,bestScore=0,flag=null;
 for(const v of candidates||[]){
  if(!v)continue;
  const d=dist(u,v);if(d>reach*1.05)continue;
  let sc,fl=null;
  /* A vehicle is for a launcher; anything else only scratches it. */
  if(v.vehicle)sc=(u.weapon==='AT'?2:.02)*rangeOf(d);
  else{
   let val=1,need=1;
   if(this.mindThreatens(v,u.team)){val*=F.threat;need++;}
   if(now-(v.shotAt??-99)<F.firingFor)val*=F.firing;
   if(leader(v))val*=F.leader;
   if(N.killers.has(v.id)){val*=F.killer;need++;}
   else if(v.weaponId&&N.lethal.has(v.weaponId))val*=F.learned;
   for(const e of N.downed.values())if(Math.hypot(v.x-e.x,v.y-e.y)<=MIND.downed.come){val*=F.rescuer;fl='rescuer';break;}
   sc=val*(F.exposure[v.posture]??1)*rangeOf(d);
   if(u.aimTarget===v.id&&now-(u.aimPoint?.t??-99)<2)sc*=F.stay;
   const n=others(v.id);if(n>=need)sc*=Math.pow(F.overkill,n-need+1);
  }
  if(sc>bestScore){bestScore=sc;best=v;flag=fl;}
 }
 /* A man down that nobody is coming for. A rocket is not spent on him. */
 if(u.weapon!=='AT')for(const e of N.downed.values()){
  const v=this.entity(e.id);if(!v||!v.incapacitated||v.dead||v.pw)continue;
  if(this.mindDownedState(N,v,e)!=='finish')continue;
  const d=dist(u,v);if(d>reach*1.05)continue;
  const sc=F.finish*F.exposure.prone*rangeOf(d)*(others(v.id)>=1?F.overkill:1);
  if(sc>bestScore&&this.sight(u,v)){bestScore=sc;best=v;flag='finish';}
 }
 if(!best){M.pick.delete(u.id);return null;}
 /* On the net: this frame is on him. */
 if(mineId!==best.id){
  if(mine){const n=(N.load.get(mine.id)||1)-1;if(n>0)N.load.set(mine.id,n);else N.load.delete(mine.id);}
  N.assign.set(u.id,{id:best.id,t:now});N.load.set(best.id,(N.load.get(best.id)||0)+1);
 }else mine.t=now;
 const n=N.load.get(best.id)||1;
 St.picks++;St.spread[n>=4?'4+':n]++;
 M.pick.set(u.id,{id:best.id,flag});
 if(flag==='finish'){St.finishPicks++;u.intent='Making sure of a man down';}
 else if(flag==='rescuer'){St.rescuerPicks++;M.rescuersAll.add(best.id);u.intent='Engaging a man going to a casualty';}
 return best;
};
/* A round fired at a man it chose for what he was doing (the step's fire).
   Making sure of a man down is a short burst, whatever the gun: an aimed round from a rifle, a fifth of a second from
   the rotary (ten rounds at 3,000 a minute), three from any other gun that fires bursts. It was the gun's whole burst,
   and worse: a man lying down is never in a frame's list of what it sees (weapons.js perceive keeps men on their
   feet), so every look cleared the gun's lay, and the base, finding the lay gone, started the burst again; the rotary
   never reached its pause and put ninety-four rounds into one man in two seconds. So while it is finishing, a lay
   still on the same man is kept, and the burst is cut to the short one after each round, whether it began on him down
   or on him standing. The gun's own count then ends it and gives it its pause. */
const baseShoot=P.shoot;
P.shoot=function(u     ,target     ){
 if(!u||!u.mech||!on(this))return baseShoot.apply(this,arguments);
 const M=mindOf(this),pk=M.pick.get(u.id),flag=pk&&target&&pk.id===target.id?pk.flag:null;
 if(!flag)return baseShoot.apply(this,arguments);
 let cap=0;
 if(flag==='finish'){
  const W=u.weaponId&&S.weaponProfiles?S.weaponProfiles[u.weaponId]:null,F=MIND.fire;
  if(W&&W.burst>1){
   cap=Math.min(W.burst,Math.max(F.finishMin,Math.round((W.cyclic||0)/60*F.finishBurst)));
   if(u.aimTarget==null&&u.aimPoint&&u.aimPoint.id===target.id)u.aimTarget=target.id;
  }
 }
 const before=this.stats?this.stats.shots:0;
 const r=baseShoot.apply(this,arguments);
 if(this.stats&&this.stats.shots>before){
  if(flag==='finish'){
   M.stats.finishShots++;M.finishing.set(target.id,this.time);
   if(cap&&u.burstRemaining>cap-1){u.burstRemaining=cap-1;M.stats.finishCapped++;}
  }
  else{M.stats.rescuerShots++;M.rescuers.set(target.id,this.time);}
 }
 return r;
};

/* ---- the ears ------------------------------------------------------------------------------------------------------ */
/* A report, as the shooter's gun makes it (sound-level.js's levels at a metre). */
P.mindReportLevel=function(u     ,spec     ){
 const SND=S.soundLevelModel;if(!SND)return 0;
 if(spec&&spec.cannon)return SND.levels.cannon;
 if(u.weapon==='AT')return SND.levels.rocket;
 const type=u.weapon==='MG'?'mg':u.activeSlot==='secondary'||u.weapon==='PISTOL'?'pistol':'rifle';
 const peak=spec&&spec.sound&&SND.peaks[spec.sound]!=null?SND.peaks[spec.sound]:SND.peakByType[type]||SND.peakByType.rifle;
 return peak-SND.shortReport-(u.suppressor?SND.suppressor:0);
};
/* A round fired (sim.js fire): the men hear it as ai-picture.js has them hear it, and the frames as below. The men's
   loop is ai-picture.js's as it stands, with the frames left out of it: their ears are the locator's, and their dice
   their own, so nothing a frame hears draws on the battle's. */
const baseHear=P.hearShot;
if(baseHear)P.hearShot=function(u     ,spec     ){
 if(!u||!on(this))return baseHear.apply(this,arguments);
 const H=S.hearingModel;
 if(H){
  const loud=spec&&spec.quiet?spec.quiet:1;
  const R=(spec&&spec.cannon?H.cannon:u.weapon==='AT'?H.rocket:u.weapon==='MG'?H.mg:H.rifle)*loud*(this.soundCarry?this.soundCarry():1);
  const echo=this.indoors&&this.indoors(u)?H.indoors:1;
  for(const v of this.units){
   if(!v.alive||v.team===u.team||v.zombie||v.pw||v.mech)continue;
   const d=dist(v,u);if(d>R)continue;
   if(v.seen&&v.seen.includes(u.id))continue;
   if(v.memory&&v.memory.source==='sight'&&this.time-v.memory.time<3)continue;
   const deaf=(v.deafUntil&&this.time<v.deafUntil?.15:1)*(this.hearQuiet?this.hearQuiet(v,1000):1);
   if(this.random()>=H.chance*(1-d/R)*deaf+.1)continue;
   const err=(H.error[0]+d*H.error[1])*echo;
   v.memory={x:clamp(u.x+(this.random()-.5)*2*err,1,this.map.w-1),y:clamp(u.y+(this.random()-.5)*2*err,1,this.map.h-1),
    time:this.time,id:null,source:'sound'};
  }
 }
 for(const team of frameTeams(this))if(team!==u.team)this.mindLocate(u,spec,team);
};
/* The frames of one side hear a report. Three or more that hear it clearly fix the gun; one or two take a bearing. */
P.mindLocate=function(u     ,spec     ,team     ){
 const N=sideOf(this,team),St=mindOf(this).stats,now=this.time,Hm=MIND.hear;
 const last=N.heardAt.get(u.id);
 if(last!=null&&now-last<Hm.every)return;
 N.heardAt.set(u.id,now);
 const L1=this.mindReportLevel(u,spec);if(!(L1>0))return;
 const ev={L1,x:u.x,y:u.y,indoor:!!(this.indoors&&this.indoors(u))};
 const T=this.soundThreshold?this.soundThreshold():75;
 const ears=[];
 for(const f of framesOf(this,team)){
  if(!hears(f))continue;
  const L=this.eventLevelPlain?this.eventLevelPlain(ev,f.x,f.y,!!(this.indoors&&this.indoors(f))):S.receivedLevel?S.receivedLevel(L1,dist(f,u),0):0;
  if(L>=T)ears.push(f);
 }
 if(!ears.length)return;
 St.heard++;
 /* The nearest ear's dice place the error: one draw for how far, one for which way. */
 let near=ears[0],nd=Infinity;for(const f of ears){const d=dist(f,u);if(d<nd){nd=d;near=f;}}
 if(ears.length<Hm.n){
  /* One or two: a bearing and a rough range, as a man's ears give it (ai-picture.js), and only to the frame that heard. */
  for(const f of ears){
   if(f.seen&&f.seen.includes(u.id))continue;
   if(f.memory&&f.memory.source==='sight'&&now-f.memory.time<3)continue;
   const d=dist(f,u),err=(4+d*.13)*(ev.indoor?Hm.echo:1);
   f.memory={x:clamp(u.x+(rand(this,f)-.5)*2*err,1,this.map.w-1),y:clamp(u.y+(rand(this,f)-.5)*2*err,1,this.map.h-1),time:now,id:null,source:'sound'};
   St.bearings++;
  }
  St.unfixed++;
  return;
 }
 /* The fix. The ears' spread (twice the furthest from their middle) is the baseline; the range from their middle to
    the gun over it is how far outside its own array the gun is. A range difference is good to c times the onset error;
    the bearing goes as that over the baseline and the range as its square, and ears beyond three help as their root,
    up to the few whose errors are their own. Indoors or among walls the onset is smeared by the echo. */
 let cx=0,cy=0,sense=0;for(const f of ears){cx+=f.x;cy+=f.y;sense+=senseOf(f);}
 const n=ears.length;cx/=n;cy/=n;sense/=n;
 let b=0;for(const f of ears)b=Math.max(b,Math.hypot(f.x-cx,f.y-cy));
 b=Math.max(1,2*b);
 const k=Math.hypot(u.x-cx,u.y-cy)/b;
 const dr=Hm.c*Hm.onset/sense*Math.SQRT2*(ev.indoor?Hm.echo:1);
 const sigma=Math.max(Hm.floor,dr*Math.sqrt(k*k+k*k*k*k)/Math.sqrt(Math.min(n,Hm.ears)-2));
 if(sigma>Hm.max){St.unfixed++;return;}
 const r1=rand(this,near),r2=rand(this,near);
 const e=sigma*Math.sqrt(-2*DM.ln(1-r1*.999999)),a=r2*2*Math.PI;
 const x=clamp(u.x+e*DM.cos(a),1,this.map.w-1),y=clamp(u.y+e*DM.sin(a),1,this.map.h-1);
 St.located++;St.fixErr+=Math.hypot(x-u.x,y-u.y);St.fixSigma+=sigma;
 /* The gun its report gave away: what the frames can tell of it by ear (its energy, its reach, a warhead or not). */
 const arms={E0:spec&&spec.energy||0,drag:spec&&spec.drag||0,range:spec&&spec.range||0,heavy:!!(spec&&(spec.explosive||spec.cannon)||u.weapon==='AT'),plasma:!!(spec&&spec.plasma)};
 const c=N.contacts.get(u.id);
 /* A man in sight now is better than a fix: the fix goes on only where the net has nothing fresher. */
 if(!(c&&c.source==='sight'&&c.time>=now)){
  if(c){c.x=x;c.y=y;c.time=now;c.source='located';c.by=near.id;c.vehicle=!!u.vehicle;c.arms=arms;c.sigma=sigma;}
  else N.contacts.set(u.id,{id:u.id,x,y,time:now,source:'located',vehicle:!!u.vehicle,by:near.id,arms,sigma});
 }
 N.fixes.push({t:now,x,y,tx:u.x,ty:u.y,sigma,ears:ears.map(f=>f.id),by:u.id});
 if(N.fixes.length>32)N.fixes.shift();
};
/* A round cracking past a frame tells it it is being fired on, and roughly from where (ai-picture.js's rule for a man,
   with the frame's own dice). It does not flinch: that is the heart's, and it has none. */
const baseCrack=P.crackHeard;
if(baseCrack)P.crackHeard=function(v     ,shooter     ){
 if(!v||!v.mech||!on(this))return baseCrack.apply(this,arguments);
 if(!shooter||this.time<(v.crackAt||0))return;
 v.crackAt=this.time+1.5;v.shotAtAt=this.time;
 if(v.seen&&v.seen.includes(shooter.id))return;
 if(v.memory&&this.time-v.memory.time<2&&v.memory.source!=='sound')return;
 const d=dist(v,shooter),err=6+d*.18;
 v.memory={x:clamp(shooter.x+(rand(this,v)-.5)*2*err,1,this.map.w-1),y:clamp(shooter.y+(rand(this,v)-.5)*2*err,1,this.map.h-1),
  time:this.time,id:null,source:'sound'};
};

/* ---- what it learns, and what it counts ------------------------------------------------------------------------------ */
/* A man going down or dying. A frame destroyed: who did it goes on the net as a priority, and his weapon is watched for
   (it learns in the fight); if the frame could see him, so is where he is. A man of theirs finished on the ground, or
   shot going to one, is counted. */
const baseIncap=P.incapacitate;
P.incapacitate=function(u     ,dead     ,reason     ){
 if(!u||!on(this))return baseIncap.apply(this,arguments);
 const wasDead=!!u.dead,wasDown=!!(u.incapacitated&&!u.dead),saw=u.mech?(u.seen||[]).slice():null;
 const r=baseIncap.apply(this,arguments);
 if(wasDead||!(u.dead||u.incapacitated))return r;
 const M=mindOf(this),now=this.time;
 if(u.mech){this.mindLearn(u,saw);return r;}
 const src=u.lastDamageSource,by=src&&src.owner!=null?this.entity(src.owner):null;
 const frame=!!(by&&by.mech&&by.team!==u.team);
 /* Finished: dead on the ground with a frame's round in him, fired as a finishing round in the last few seconds.
    Dead on the ground of what he already had is not the frames' doing, and is counted apart. */
 if(u.dead&&wasDown){if(frame&&now-(M.finishing.get(u.id)??-99)<3)M.stats.finished++;else M.stats.diedDown++;M.finishing.delete(u.id);}
 if(frame&&now-(M.rescuers.get(u.id)??-99)<5){M.stats.rescuersDown++;M.rescuers.delete(u.id);}
 return r;
};
P.mindLearn=function(f     ,saw     ){
 const now=this.time,H=f.impactHistory;let owner=null;
 if(H&&H.length){const h=H[H.length-1];if(h&&h.owner!=null&&now-h.time<2)owner=h.owner;}
 if(owner==null&&f.mb&&f.mb.ventBy!=null)owner=f.mb.ventBy;
 const o=owner!=null?this.entity(owner):null;
 if(!o||o.team===f.team)return;
 const N=sideOf(this,f.team);
 N.killers.set(o.id,{t:now,frame:f.id});
 if(o.weaponId)N.lethal.set(o.weaponId,(N.lethal.get(o.weaponId)||0)+1);
 if(saw&&saw.includes(o.id)){const c=N.contacts.get(o.id);if(c){c.x=o.x;c.y=o.y;c.time=now;c.source='sight';}else N.contacts.set(o.id,{id:o.id,x:o.x,y:o.y,time:now,source:'sight',vehicle:!!o.vehicle,by:f.id,arms:null});}
 mindOf(this).stats.learned++;
};
/* Its setup runs inside the seal (machines-setup.js): a layer over the setup, not a wrapper after it. */
S.machineSetupLayer((baseSetup     )=>function(         ){this._mind=null;return baseSetup.apply(this,arguments);});

/* ---- where it fights ------------------------------------------------------------------------------------------------ */
/* The campaign and The War are wars of men: a company with a depot behind it, a hospital, recruits, replacements and
   pay, and a front of towns that raise men and feed them. A frame has no use for any of it, and what it would need in
   its place (a works that builds, arms and repairs frames, and keeps its line) is not built yet, so for this edition
   the Foundry is held out of both: it fights in skirmishes and from the Play hub. The screens that list the armies for
   them ask S.factionListFor('campaign' | 'war'): S.factionList itself is the skirmish form's as well, so the filter
   cannot go there. A campaign or a war asked for with it anyway is raised against the army it would have had with
   nothing chosen (campaign.js's and factions.js's defaults), rather than a war nothing in it is made for. */
const HELD_OUT     ={campaign:new Set(['machines']),war:new Set(['machines'])};
S.factionsHeldOut=HELD_OUT;
S.factionListFor=function(where     ){
 const L=S.factionList?S.factionList():[],H=HELD_OUT[where];
 return H?L.filter((f     )=>!H.has(f.key)):L;
};
const Camp=root.CinderCampaign;
if(Camp)for(const name of ['newCampaign','rawCampaign']){
 const base=Camp[name];if(typeof base!=='function')continue;
 Camp[name]=function(opt     ){
  const H=HELD_OUT.campaign;
  if(!opt||!(H.has(opt.own)||H.has(opt.enemy)))return base.apply(this,arguments);
  const o={...opt};
  if(H.has(o.own))delete o.own;
  if(H.has(o.enemy))delete o.enemy;
  return base.call(this,o);
 };
}
const War=root.CinderWar;
if(War&&typeof War.newWar==='function'){
 const base=War.newWar;
 War.newWar=function(opts     ){
  const H=HELD_OUT.war,F=opts&&opts.factions,pick=F&&typeof F==='object'?[F[0],F[1]]:null;
  if(!opts||!(pick&&(H.has(pick[0])||H.has(pick[1]))||H.has(opts.factionBlue)||H.has(opts.factionRed)))return base.apply(this,arguments);
  const D=S.factionKeysFrom?S.factionKeysFrom({}):['coalition','federation'],o={...opts};
  if(pick)o.factions=pick.map((k,t)=>H.has(k)?D[t]:k);
  if(H.has(o.factionBlue))delete o.factionBlue;
  if(H.has(o.factionRed))delete o.factionRed;
  return base.call(this,o);
 };
}

/* For the tests, the after-action and the page's overlays: what the mind has done, and what each side's net holds. */
P.mindStats=function(){
 const St=mindOf(this).stats,frames=this.units.filter((u     )=>u.mech);
 return{...St,fixErr:St.located?+(St.fixErr/St.located).toFixed(2):null,fixSigma:St.located?+(St.fixSigma/St.located).toFixed(2):null,
  surrendersByFrames:frames.filter((u     )=>u.pw||u.surrendered||u.prisoner).length,brokenFrames:frames.filter((u     )=>u.broken).length,
  rescuersEngaged:mindOf(this).rescuersAll.size};
};
P.mindPicture=function(team     ){
 const N=mindOf(this).sides.get(team);if(!N)return null;
 return{contacts:[...N.contacts.values()].map(c=>({id:c.id,x:c.x,y:c.y,time:c.time,source:c.source,sigma:c.sigma??null})),
  downed:[...N.downed.values()].map(e=>({id:e.id,x:e.x,y:e.y,state:e.state,near:e.near})),
  assign:[...N.assign.entries()].map(([f,a])=>({frame:f,target:a.id})),killers:[...N.killers.keys()],fixes:N.fixes.slice(),
  datalink:N.datalink.slice(-12).map((r     )=>({time:r.time,from:r.from,type:r.type,text:r.text}))};
};
/* (7.316) What the datalink carried since a time, chosen as the net's traffic is (comms.ts radioTraffic: 'all', a team,
   a net or a unit): for the page, which hears a side's frames as the data bursts they send and shows each decoded. */
P.datalinkTraffic=function(scope     ,since     ){
 if(!this._mind)return[];
 const from=since===undefined?-Infinity:since,id=typeof scope==='string'&&scope.startsWith('unit:')?Number(scope.slice(5)):null,out       =[];
 for(const N of this._mind.sides.values())for(const r of N.datalink){
  if(r.time>this.time||r.time<=from)continue;
  if(scope===undefined||scope==='all'||(typeof scope==='number'?r.team===scope:id!=null?r.from===id||r.to===id:r.net===scope))out.push(r);
 }
 return out.sort((a,b)=>a.time-b.time);
};
})(typeof globalThis!=='undefined'?globalThis:this);
