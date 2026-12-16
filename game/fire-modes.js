/* GENERATED from src/fire-modes.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Weight of Fire 5.7 — how a man fires: one aimed round at a time, quick pairs, short bursts, or the magazine.

   Everybody with a rifle fired it the same way whatever was in front of him: one aimed round every two-thirds of a
   second, at a man three hundred metres off and at a crowd of the infected six metres off alike. Nobody ever went to
   automatic. A rifle with a selector is not used like that. A man shoots single aimed rounds at anything he has time
   to aim at; close in, at a man he has to put down now, he fires two quick rounds and looks again; at several of them
   together he fires short bursts into them; and at a mass of them on top of him — or a man coming at him from a few
   metres, or when his nerve has gone — he holds the trigger down. Each is a choice he makes as he starts to fire,
   from what he sees: how far, how many together, whether they are coming at him, how much he has left to fire, and
   what he is like (a steady man with the infected coming one at a time takes them in the head with aimed rounds; a
   frightened one empties his magazine at the first of them).

   And the weapon answers as weapons do. A burst comes at the rifle's cyclic rate, and every round of it after the
   first climbs off the point of aim — less for a man who handles his weapon well, less kneeling, less lying down — so
   a burst is a way to put a lot of rounds into a crowd close in, and a waste of them at a man a long way off. The
   rounds are spent: a man on automatic is changing magazines, and a man with few left keeps to single shots.

   Machine guns already fire bursts (weapons.js); rocket launchers, marksman's rifles and anything without a selector
   fire single rounds, as before. Figures are ordinary ones: two rounds a quarter of a second apart, bursts of three
   to five, the magazine in bursts of eight to eighteen at twelve or thirteen rounds a second. */
(function(){
'use strict';
const SIM=typeof CinderSim!=='undefined'?CinderSim:null;
if(!SIM)return;
const {Simulation:S,dist,clamp}=SIM,P=S.prototype;
const baseSpec=P.weaponSpec,baseShoot=P.shoot,baseSpread=P.baseSpread;
if(!baseSpec||!baseShoot)return;

const FIRE     ={
 pair:{gap:.13,pause:.42},        // two rounds this far apart, then this long to look again
 burst:{n:[3,5],pause:.5},
 auto:{n:[8,18],pause:.35},
 near:25,                         // metres inside which a rifleman shoots a man with quick pairs
 mass:3,                          // metres round the man he is firing at within which others count as with him
 crowd:2,                         // others with him (so three in all), inside autoAt, and it is the magazine
 autoAt:15,                       // metres inside which three or more together get the magazine
 bursts:45,                       // metres inside which bursts are worth their rounds at two or more together
 swarm:4,                         // ...or this many coming at him inside it from anywhere: he is being swarmed
 rush:9,                          // metres inside which a man coming at him gets automatic, if he is not one to aim
 climb:.16,                       // spread each round of a burst adds to the next, for an average hand
 keep:2                           // magazines in hand below which a man keeps to single rounds
};
S.fireModelModes=FIRE;
/* Speed 7.3 (fire) — how many are with the man he fires at, and how many are near him, counted from the men near each
   place (the men index, men-index.js menNearBox) instead of every man on the roll; the switch is line-of-fire.js's
   (S.speedFire), `modes` false turns this part alone off. The counts are exact: every man either count takes is within
   its distance of its place on each axis, the index answers every such man (it allows for the most a man moves between
   its squares being made and a question) and some more, each is asked the same questions, and a count does not care in
   what order it is made. */
const SPD=S.speedFire=S.speedFire||{on:true};
if(SPD.modes===undefined)SPD.modes=true;
if(SPD.pad===undefined)SPD.pad=.05;
const AROUND       =[];
const LABEL     ={single:'Aimed single shots',pair:'Quick pairs',burst:'Short bursts into them',auto:'Full automatic into them'};

/* Whether the man in front of him is coming at him: the infected hunting him, or anybody closing fast. */
function coming(sim     ,u     ,t     ){
 if(t.zombie)return!!(t.zs&&t.zs.mode==='HUNT');
 const sp=t._speed||0;if(sp<1.4||t._travel==null)return false;
 const bx=u.x-t.x,by=u.y-t.y,l=Math.hypot(bx,by)||1;
 return(CinderDMath.cos(t._travel)*bx+CinderDMath.sin(t._travel)*by)/l>.7;
}
/* Magazines he still has, counting the one on the weapon — the side's pool, where the battle keeps one. */
function magazines(sim     ,u     ,w     ){
 const per=Math.max(1,w.magazine||30);
 if(['economy','survival'].includes(sim.mode)&&sim.modeState&&sim.modeState.ammo){
  const pool=sim.modeState.ammo[u.team]||0,men=Math.max(1,sim.units.filter((v     )=>v.team===u.team&&v.alive&&!v.vehicle).length);
  return(u.rounds||0)/per+pool/men/per;
 }
 return((u.rounds||0)+(u.reserveRounds||0))/per;
}
/* How he fires at `target`, decided as he starts to. */
P.fireModeFor=function(u     ,target     ){
 const w=baseSpec.call(this,u);
 if(!w||!target||u.vehicle||u.mountShooter||u.weapon==='AT'||u.weapon==='MG'||u.weapon==='MARKSMAN'||(w.burst||1)>1)return'single';
 const selector=!!w.cyclic;                       // a rifle that has an automatic setting
 const d=this.rangeTo?this.rangeTo(u,target):dist(u,target);   // (Open sky 7.364) up to a man in the air
 let mass=0,near=0;
 if(SPD.on===true&&SPD.modes!==false&&this.menNearBox){
  /* The same two counts, each over the men near its own place (above). */
  const us=this.units;
  let A       =this.menNearBox(target.x,target.y,Math.max(0,FIRE.mass)+SPD.pad,AROUND);
  for(let q=0;q<A.length;q++){
   const v=us[A[q]];
   if(v===target||!v.alive||v.team===u.team||v.vehicle||v.editorRemoved||v.pw||v.incapacitated)continue;
   if(Math.abs(v.x-target.x)<FIRE.mass&&Math.abs(v.y-target.y)<FIRE.mass&&dist(v,target)<FIRE.mass)mass++;
  }
  A=this.menNearBox(u.x,u.y,Math.max(0,FIRE.autoAt)+SPD.pad,AROUND);
  for(let q=0;q<A.length;q++){
   const v=us[A[q]];
   if(v===target||!v.alive||v.team===u.team||v.vehicle||v.editorRemoved||v.pw||v.incapacitated)continue;
   if(Math.abs(v.x-u.x)<FIRE.autoAt&&Math.abs(v.y-u.y)<FIRE.autoAt&&dist(v,u)<FIRE.autoAt&&(!v.zombie||!v.zs||v.zs.mode==='HUNT'))near++;
  }
 }else for(const v of this.units){
  if(v===target||!v.alive||v.team===u.team||v.vehicle||v.editorRemoved||v.pw||v.incapacitated)continue;
  if(Math.abs(v.x-target.x)<FIRE.mass&&Math.abs(v.y-target.y)<FIRE.mass&&dist(v,target)<FIRE.mass)mass++;
  if(Math.abs(v.x-u.x)<FIRE.autoAt&&Math.abs(v.y-u.y)<FIRE.autoAt&&dist(v,u)<FIRE.autoAt&&(!v.zombie||!v.zs||v.zs.mode==='HUNT'))near++;   // the siege's infected all know where he is; the town's only when hunting
 }
 const person=this.ensurePerson?this.ensurePerson(u):null,tr=person&&person.traits||{};
 const steady=clamp(((tr.composure??.5)+(this.skill?this.skill(u,'discipline'):.5))/2,0,1);
 const fear=clamp(u.suppression||0,0,1);
 const short=magazines(this,u,w)<FIRE.keep||!!u.conserving;
 const rush=coming(this,u,target);
 /* One of the infected coming on its own, at a man steady enough to aim: rounds into the head, not a spray. */
 const aimHead=target.zombie&&mass<1&&this.headShotBetter&&this.headShotBetter(u,target);
 if(selector&&!short){
  if(d<FIRE.autoAt&&(mass>=FIRE.crowd||near>=FIRE.swarm))return'auto';
  if(rush&&d<FIRE.rush&&!aimHead&&(mass>=1||steady<.55||fear>.4))return'auto';
  /* His nerve gone, somebody close: the whole magazine at him, whether it is the thing to do or not. */
  if(fear>.6&&steady<.35&&d<20)return'auto';
  if(d<FIRE.bursts&&(mass>=1||near>=2)&&!aimHead)return'burst';
 }
 if(d<FIRE.near)return'pair';
 return'single';
};
/* The weapon as he is using it: rounds to a pull of the trigger, the time between them, and between pulls. */
P.weaponSpec=function(u     ,need     ){
 const w=baseSpec.call(this,u,need);
 const m=u&&u.fireMode;
 if(!S.specNeeds(need,'burst','interval','pause')||!w||!m||m==='single')return w;
 /* Written into this call's own spec (weapons.js) rather than copied. */
 if(m==='pair'){w.burst=2;w.interval=FIRE.pair.gap;w.pause=Math.min(w.pause,FIRE.pair.pause);return w;}
 if(!w.cyclic)return w;
 w.burst=Math.max(2,u.fireBurst||3);w.interval=60/w.cyclic;w.pause=Math.min(w.pause,FIRE[m].pause);
 return w;
};
P.shoot=function(u     ,target     ){
 /* The start of a pull of the trigger: how this one is fired. */
 if(u&&target&&!u.vehicle&&!(u.burstRemaining>0)){
  const m=this.fireModeFor(u,target);
  u.fireMode=m;u.burstShot=0;
  if(m==='burst'||m==='auto'){const [a,b]=FIRE[m].n;u.fireBurst=Math.max(2,Math.min(a+Math.floor(this.random()*(b-a+1)),u.rounds||a));}
  else u.fireBurst=m==='pair'?2:1;
 }
 const before=this.stats.shots;
 baseShoot.call(this,u,target);
 if(this.stats.shots>before&&u){
  const m=u.fireMode||'single';
  (this.stats.fireModes??={single:0,pair:0,burst:0,auto:0})[m]++;
  u.burstShot=(u.burstShot||0)+1;
  if(m!=='single')u.intent=LABEL[m];
  if(!(u.burstRemaining>0))u.burstShot=0;
 }
};
/* The climb: each round of a burst after the first lands further from where it was aimed than the one before. A heavier,
   stronger man holds it down a little better (physique.js P.bodyRecoilK, EST; 1 with the switch off): the gun pushes
   less of him back, and he can lean on it harder. His handling is still most of it. */
if(baseSpread)P.baseSpread=function(u     ,target     ,crossing     ){
 const s=baseSpread.call(this,u,target,crossing);
 const n=u&&u.burstShot||0;
 if(!n||!u.fireMode||u.fireMode==='single')return s;
 const hand=this.skill?this.skill(u,'handling'):.5;
 const k=FIRE.climb*(1.4-.8*hand)*(u.posture==='prone'?.5:u.posture==='crouch'?.8:1)*(u.fireMode==='pair'?.6:1)*(this.bodyRecoilK?this.bodyRecoilK(u):1);
 return s*(1+k*n);
};

/* ---- Living 1: at the infected, the decision is one of TIME (S.zFireModel) -----------------------------------------

   What decided how a man fired at one of them was how far it was and how many stood with it: a walker at twenty metres
   got quick pairs and, with another beside it, short bursts, wherever he believed his rounds would stop it; and whether
   he went for the head was a sum on the 5.3 hit points, which said that two or three rounds in the body stop a walker,
   so a man who knew better still put five or seven rounds into its chest from thirty metres (Living 1 area A: rounds
   for one put down 1.8 -> 5.3 once the body no longer stopped them). A man who knows that only the head works, facing
   a walker that comes at a walking pace, has time: he lets it come to where his shot at the head is more likely than
   not, and fires one aimed round. What changes that is how much time he has, and that is a sum he can make:

     - what is coming at him (that he sees, or hears close): how far, how fast, so when each will be on him;
     - what it takes him to put each down where he would meet it: one aimed round every so long (his weapon's), each
       stopping it with the chance he believes — at the head his chance of hitting a box 23 x 29 cm from there with the
       hands he has now (the spread his next round is drawn from, zombies.js expectedSpread), at the body his chance of
       a body hit times what he believes a body hit does (1 - his belief in the head: beliefs.js) — the better of the two;
     - taken in the order they reach him: if he can put each down before it is on him, he has TIME IN HAND;
       otherwise TIME IS RUNNING OUT.

   Time in hand: aimed single rounds at the head (or the body, for a man who believes the body works), and if his shot
   at the head from here is less likely than not and waiting for it still leaves him time for the rest, he holds fire
   and lets it come. Time running out: into a dense close mass (others within three metres of the one he fires at),
   controlled bursts at the middle of it — rounds that go through one into the next (the penetration model), legs
   broken that leave crawlers to slow those behind, a head by chance; at a single one closing, quick pairs or aimed
   rounds at whatever stops it soonest. DESPERATE — two or more on him, or one on him with others pressing and no time,
   or his nerve gone with them close — the magazine on automatic. The sum is his own: fear shortens the time he feels he
   has, so the frightened man goes to bursts and the magazine too soon, and the steady man, who feels the time he has,
   holds the aimed fire longer; a poor shot's wide spread makes the head a long chance, so he fires early and often.
   Nothing here is a bonus: what a burst does is what the rounds do.

   The same sum decides whether a grenade or a launcher is worth its noise against them (grenades.js planGrenade,
   below): only into a crowd, and only when time is running out. S.zFireModel.on is the switch (S.livingSwitches). */
const ZF     ={
 on:true,
 R:60,                 // m: what he reckons with
 reach:1.2,            // m: arm's reach, where his time ends
 good:.5,              // the head shot he waits for: more likely than not (EST)
 onHim:3,              // m: inside this, it is on him
 reacquire:.35,        // s: from one to the next
 aimed:.6,             // s: an aimed single round, at the least (the weapon's own pause when longer)
 hold:{steady:.35,fear:.5},   // too unsteady or too frightened, and he does not wait
 sure:.85,             // how sure of each he wants to be before it is on him (EST)
 close:2.5,            // m: one that is down, he takes from here
 slow:1.6,             // m/s: a walker's pace and less: one he can let come
 /* Where he aims when he aims for the head of one of them: the brain, above the eyes (the top twelfth of a standing
    figure, wounds.js hitRegion; zbody.js hitPart's brain, from the brows up), not the middle of the head a man aims at
    on a man (operations.js AIM.head, 1.62 m standing, which is the eyes and the face). */
 brain:{stand:1.72,crouch:1.2,prone:.6},
 /* (Those that count 7.38.1) false: the plan walks every row of its box, as before; the same plan either way, only
    slower (test-count-7381.cjs) */
 few:true,
 stats:{plans:0,hold:0,byWhy:{inHand:0,running:0,desperate:0},modes:{},launcherHeld:0,grenadesHeld:0}
};
S.zFireModel=ZF;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('zFireModel'))L.push('zFireModel');}
const shareBox=(w     ,h     ,s     ,d     )=>{const e=2*s*d;return Math.min(1,w/Math.max(e,1e-6))*Math.min(1,h/Math.max(e,1e-6));};

/* ---- Living 1b (F): what a man expects of his own round is what it does (S.shotExpectModel) ---------------------------

   The sum above is made on the spread his next round is drawn from (zombies.js expectedSpread) and on what a round in
   the head does. Both were wrong: the spread far too wide, and every round in the head box counted a stop.

   THE SPREAD. expectedSpread asks the weapon chain for the spread from outside the shot. Inside the shot, experience.js
   applies the calm (combat^(1-calm) x fundamentals^calm: a composed good shot at one in plain sight shoots to his range
   card) and fall-of-shot.js keeps the fight's fright out of the arousal model for an aimed shot, both keyed on the
   shot's own target (u._shotTarget), which only the shoot path sets; battlefield.js braces him at an emplacement and
   takes most of his tiredness off his aim there; and wounds.js puts a hurt arm and shock into his fatigue for the shot.
   Asked from outside, none of that was there (the brace was read from his last shot, wherever that was). Against the spread sim.js laySolution then drew the
   round from (1,544 first rounds of a pull at the infected in five battles, scratchpad lfwork/tools/spreadcal.cjs), the
   expectation was 2.1 times too wide at the median, 1.7 for poor shots and 2.4 for good ones, 4.4 at the ninetieth
   percentile. At the range (a walker standing in plain sight, a settled man; scratchpad fwork/range.cjs) a good shot
   (marksmanship .8) believed his head shot a one-in-ten chance at 30 m when it put the walker down four times in ten,
   and a one-in-five chance at 20 m when it was one in two; so he waited, or went for the body, or fired a burst. Now it is asked in the shot's own frame (the same target, the same fatigue, nothing else
   changed) and it is the spread the round is drawn from (in the same five battles, within 1.5 % for nine rounds in
   ten: what moves between the sum and the pull is his flinch and his settling). police-arms.js draws the TASER's probes
   on the same call, and so gets the spread of his hands for that aimed shot too.

   THE HEAD. The sum counted a round anywhere in the 23 x 29 cm box as a stop, aimed at its middle. What stops one is the
   brain (zbody.js headStopZone: from the orbits up, now that the flown round's part is where it struck), and he aims
   above the brows (ZF.brain), the middle of that band. A lying head is its own box where it lies, at the brain's share
   of what meets it, and his round is laid on it (operations.js, S.lyingBodyModel); laid steeply at it, the round goes
   where it was laid (operations.js, S.muzzleLineModel). The chance is the share of a spread of +/- s*d each way about
   his aim that falls in that band and across that width. At the range, what he expects and what his rounds do:
   marksmanship .8 at 20 / 30 / 50 m, 0.89 / 0.52 / 0.19 expected and 0.86 / 0.54 / 0.19 put down by the head; .5 at
   20 / 30 m, 0.38 / 0.17 and 0.33 / 0.21; .8 at one lying 30 m off, 0.58 and 0.54. Before: .8 at 30 m expected 0.10
   and put down 0.38; .5 at 30 m, 0.07 and 0.19; .8 at one lying 30 m off, 0.05 and none.

   Nothing else in the sum changes. What he does not know (his zero, his range estimate, the high his fear puts on the
   round: fall-of-shot.js) stays out of it, as it should. In battle that is the difference left: rounds he was sure of
   (0.95 and over) put one down seven times in ten, those he gave an even chance (0.5-0.75) five in ten, a long chance
   (under 0.1) one in sixteen (five battles of the sieges and the relay; before, the same bands gave 0.48, 0.63 and
   0.19). S.shotExpectModel.on is the switch, for the hold below too. */
const SX={on:true,stats:{framed:0}};
S.shotExpectModel=SX;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('shotExpectModel'))L.push('shotExpectModel');}
const baseExpected=P.expectedSpread;
if(baseExpected)P.expectedSpread=function(u     ,target     ){
 if(!SX.on||!u||u.zombie||u._shotTarget!==undefined)return baseExpected.call(this,u,target);
 /* The shot's own frame: its target for the calm and the arousal (experience.js, fall-of-shot.js); at an emplacement and
    standing still, braced on it with most of his tiredness off his aim (battlefield.js); and a hurt arm and shock in his
    fatigue as wounds.js puts them there for the shot. */
 const f0=u.fatigue,b0=u.braced;
 u._shotTarget=target||null;
 if(this.emplacementFor){const at=!!this.emplacementFor(u)&&!(u.path&&u.path.length);u.braced=at;if(at)u.fatigue*=.3;}
 if(u.vitals)u.fatigue=clamp(u.fatigue+u.vitals.arms*.5+u.vitals.shock*.25,0,1);
 SX.stats.framed++;
 try{return baseExpected.call(this,u,target);}finally{u._shotTarget=undefined;u.fatigue=f0;u.braced=b0;}
};
/* The share of rounds laid at height `aim` with an even spread of +/- e metres each way that land in the band lo..hi and
   across a width w. */
const shareBand=(aim     ,e     ,lo     ,hi     ,w     )=>{e=Math.max(e,1e-6);return Math.max(0,Math.min(aim+e,hi)-Math.max(aim-e,lo))/(2*e)*Math.min(1,w/(2*e));};
const downOf=(v     )=>!!(v.bal&&(v.bal.mode==='down'||v.bal.mode==='falling'))||v.posture==='prone';
/* ---- The 6.2 review: ONE OF THEM AT SOMEBODY ELSE (S.zVictimModel) ---------------------------------------------------

   The time decision counted only what was coming at the shooter, so a man held his fire on one of them that was biting
   his mate or one of the people: with time in hand he turned from it to one merely walking at him; one lying on its
   victim read as "down", so he let it come or get up; one standing over its victim read as a slow walker (its speed
   floored at 0.3 m/s), so he "waited for the head shot" from a creature that was not coming at all. Measured over about
   thirty battles: 270 such holds, 21 within 25 m in one rescue alone (a rifleman at 4-5 m, his head belief 0.9, holding
   while it was on a prone soldier), and a whole section holding at 85-91 m while the people in the house were bitten.
   The time that matters there is the victim's, and it is already running out. So one of them at one of ours or the
   people (holding him, or at arm's length and at him: its last bite was at him, or it is hunting him there) is never
   held for and never turned away from; he takes its head where that is likely from here, else quick pairs (never the
   magazine into a struggle), and the line of fire (line-of-fire.js) decides whether the victim is in the way. Where no
   round of his is sound from here (one in seven, EST), he does not fire and wait: he goes to them, to where it is. Only
   one of them on him first turns him from it. S.zVictimModel.on is the switch (S.livingSwitches): off, as before. */
const VICTIM={on:true,sound:1/7,go:{near:8,far:150,free:6,for:4},stats:{plans:0,closing:0,redirectKept:0}};
S.zVictimModel=VICTIM;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('zVictimModel'))L.push('zVictimModel');}
const victimOk=(v     ,w     )=>!!w&&!w.zombie&&!w.dead&&!w.lifted&&!w.editorRemoved&&w.team===0&&
 Math.abs(w.x-v.x)<1.8&&Math.abs(w.y-v.y)<1.8&&dist(w,v)<1.8;
/* Who one of them is at now: holding him, or at arm's length and at him. Null when it is at nobody. */
P.zVictimOf=function(v     ){
 if(!v||!v.zombie||!v.alive||v.dead)return null;
 const m=v.melee,ent=(id     )=>this.entity?this.entity(id):this.units[id];
 if(m&&m.grappling!=null){const w=ent(m.grappling);if(victimOk(v,w))return w;}
 /* Its last bite was at him and it is still at it (the horde's own rate: zombies.js hordeAct). */
 if(m&&m.with!=null&&this.time<(v.meleeAt||0)+1){const w=ent(m.with);if(victimOk(v,w))return w;}
 if(v.intent==='Attacking survivor'&&this.time<(v.meleeAt||0)+1){
  let best=null,bd=1.8;
  /* (Z audit, request Z->O 1: the men it may be at are men, never the rows of the infected: this.units holds them all.) */
  for(const w of this.units){if(!victimOk(v,w))continue;const d=dist(w,v);if(d<bd){bd=d;best=w;}}
  if(best)return best;
 }
 /* police-know.js's reading, where it is loaded: a hunter at arm's length of one of ours. */
 if(this.figureAttacking){const w=this.figureAttacking(v);if(victimOk(v,w))return w;}
 return null;
};
/* Coming at him, as he can see it: closing on him, or already close. Not what is in its head. */
function closing(u     ,v     ,d     ){
 if(d<6)return true;
 const sp=v._speed||0;if(sp<.3)return false;
 const a=v._travel!=null?v._travel:v.angle||0,bx=u.x-v.x,by=u.y-v.y;
 return(CinderDMath.cos(a)*bx+CinderDMath.sin(a)*by)/(d||1)>.6;
}
/* His plan against `target`: {mode, aim ('head' | 'body'), hold, why ('inHand' | 'running' | 'desperate'), have, need}. */
P.zFirePlan=function(u     ,target     ){
 const c=u._zfp;if(c&&c.t===this.time&&c.id===target.id)return c.plan;
 const HEAD=S.headModel||{w:.23,h:.29,bodyW:.36,bodyH:.87,skull:150};
 /* The weapon in his hands as the battle has it now (its round's energy for the skull: any later wrapper's say). */
 const w=(this.weaponSpec?this.weaponSpec(u):baseSpec.call(this,u))||{};
 const person=this.ensurePerson?this.ensurePerson(u):null,tr=person&&person.traits||{};
 const steady=clamp(((tr.composure??.5)+(this.skill?this.skill(u,'discipline'):.5))/2,0,1);
 /* How frightened he is now (fall-of-shot.js: suppression, his stress, the threat he feels), else the suppression. */
 const fear=clamp(this.fearNow?this.fearNow(u):u.suppression||0,0,1);
 const theta=this.lessonPeek?this.lessonPeek(u,'head'):.9;
 const stopBody=clamp(1-theta,.05,1);
 const tau=Math.max(ZF.aimed,w.pause||0);
 /* His spread for an aimed round as he would fire it: stopped to aim (a man walking stops for it), the first round of a
    pull, with the fear and the hands he has now (the spread his round will be drawn from, worked out in advance). */
 let s0=.01;
 if(this.expectedSpread){const p0=u.path,b0=u.burstShot;u.path=[];u.burstShot=0;try{s0=this.expectedSpread(u,target);}finally{u.path=p0;u.burstShot=b0;}}
 /* (zbody.ts S.skullModel) with the head as structures, whether his round ends one by the head at all is whether
    anywhere on the front of one its track ends it (headStopZone), not a number of joules */
 const skull=!!(this.zSkullOn&&this.zSkullOn()&&this.headStopZone);
 const energy=w.energy||0,canHead=skull?!!this.headStopZone('stand',energy,w):!HEAD.skull||energy>=HEAD.skull;
 /* The better of the head and the body, per round, as he believes it, at d metres; `post` is how the one he fires at
    is: 'stand', 'crouch' or 'prone' (down). */
 const sx=SX.on;
 const zones     ={},lyingAim=!!(S.lyingBodyModel&&S.lyingBodyModel.on);
 const zoneOf=(post     )=>post in zones?zones[post]:(zones[post]=this.headStopZone?this.headStopZone(post,energy,w):null);
 /* At the head, with the shot's own spread (S.shotExpectModel): the band that stops it, about where he lays the round:
    above the brows on one upright (ZF.brain), the middle of a lying head where it lies; laid over the middle of a lying
    body (the lying model off), no round of his reaches its head. With the head as structures, upright, the middle of
    the band his round ends one in (z.aim). */
 const headAt=(d     ,post     )=>{
  const z=zoneOf(post);if(!z)return 0;
  const aim=post==='prone'?(lyingAim?(z.lo+z.hi)/2:null):z.aim??ZF.brain[post]??ZF.brain.stand;
  return aim==null?0:shareBand(aim,s0*d,z.lo,z.hi,z.w)*z.share;
 };
 const per=sx&&this.headStopZone?(d     ,post     )=>{const f=post==='prone'?.5:1,ph=canHead?headAt(d,post):0,pb=shareBox(HEAD.bodyW,HEAD.bodyH*f,s0,d)*stopBody;return{ph,pb,p:Math.max(ph,pb)};}
  :(d     ,post     )=>{const f=post==='prone'?.5:1,ph=canHead?shareBox(HEAD.w,HEAD.h*f,s0,d):0,pb=shareBox(HEAD.bodyW,HEAD.bodyH*f,s0,d)*stopBody;return{ph,pb,p:Math.max(ph,pb)};};
 const postOf=(v     )=>downOf(v)?'prone':v.posture==='crouch'?'crouch':'stand';
 /* What is coming at him. */
 const seen=new Set(u.seen||[]),threats       =[];
 const look=(v     )=>{
  if(!v||!v.alive||!v.zombie||v.dead||v.editorRemoved)return;
  const dx=v.x-u.x,dy=v.y-u.y;if(Math.abs(dx)>ZF.R||Math.abs(dy)>ZF.R)return;
  const d=Math.hypot(dx,dy);if(d>ZF.R)return;
  if(!seen.has(v.id)&&v!==target&&d>10)return;
  if(!closing(u,v,d))return;
  const vs=Math.max(.3,v._speed||0);
  threats.push({v,d,vs,t:Math.max(0,d-ZF.reach)/vs,prone:downOf(v),post:postOf(v)});
 };
 /* Who can pass `look`: one he has seen, the one he fires at, or one within 10 m. Every other row of the 120 m box was
    walked (and given a handle) only to be turned away at `seen.has`: late in an overrun town, hundreds a plan, a fifth of
    the whole step. With the store open those three are visited instead, each once and by the same test; the threats are
    sorted by time and id below, so the list is the one the walk made (Those that count 7.38.1). Without the store the
    walk is as it was. */
 const Z=this.Z;
 if(Z&&ZF.few!==false){
  const done=new Set(),once=(v     )=>{if(v&&v.isRow===true&&!done.has(v)){done.add(v);look(v);}};
  if(u.seen)for(const id of u.seen)if(typeof id==='number'&&id>=16777216)once(this.unitById(id));
  once(target);
  this.forInfectedNear(u.x,u.y,10,once);
 }
 else if(this.forInfectedNear)this.forInfectedNear(u.x,u.y,ZF.R,look);else for(const v of this.units)look(v);
 /* Stage 2 (z-percept.js, S.crowdPerceptModel): what he sees of a crowd behind the figures he made out is coming too:
    each body of its mass at its place in the crowd and the crowd's pace, as his own count has it, with no figure to fire
    at (v null). With no store, or the percepts off, there is none, and the sum is the one it was. */
 if(this.crowdComing)this.crowdComing(u,ZF.R,(d     ,vs     )=>{threats.push({v:null,d,vs,t:Math.max(0,d-ZF.reach)/vs,prone:false,post:'stand'});});
 threats.sort((a,b)=>a.t-b.t||(a.v?a.v.id:4294967296)-(b.v?b.v.id:4294967296));
 /* The first coming at him that is a figure: what he can turn to and fire at. */
 const fig     =threats.find(th=>th.v)||null;
 /* How much of the time he has he feels he has. */
 const k=clamp(.55+.45*steady-.35*fear,.25,1);
 /* What is coming is not his alone: the armed men beside him take their share of it (up to five of them). */
 let friends=0;
 /* (Those that count 7.38.1) Down the roll as before, but asking first where each man stands: a man with fewer than five
    beside him walks the roll to its end on every plan, and most of it is far off. The same tests in another order, each a
    plain read, so the same men are counted. */
 const ux=u.x,uy=u.y,us=this.units;
 for(let i=0,n=us.length;i<n&&friends<5;i++){const v=us[i],dx=v.x-ux;if(dx>=12||dx<=-12)continue;const dy=v.y-uy;if(dy>=12||dy<=-12)continue;
  if(v===u||!v.alive||v.team!==u.team||v.zombie||v.civilian||v.vehicle||v.incapacitated||v.editorRemoved)continue;
  if(Math.abs(v.x-u.x)<12&&Math.abs(v.y-u.y)<12&&dist(v,u)<12&&((v.rounds||0)>0||(v.magazines||[]).some((m     )=>m.rounds>0)))friends++;}
 const share=1/(1+friends);
 /* One of them, taken from `start` seconds on: an aimed round every tau as it comes, each with the chance he believes
    from where it is then, until it would be on him (as he feels the time): the chance it is down by then, and the
    seconds it would take him on the way (what he expects to spend, not the worst). */
 const takeDown=(th     ,start     )=>{
  let up=1,used=0,t=start;const T=th.t*k;
  for(let n=0;n<60&&t<=T;n++){used+=tau*up;up*=1-per(Math.max(1,th.d-th.vs*t),th.post).p;t+=tau;if(up<.01)break;}
  return{P:1-up,used};
 };
 /* All of them in the order they would reach him (the first from `firstStart` when he lets it come): time in hand
    while he is sure enough of each before it is on him. */
 const schedule=(firstStart     )=>{
  let clock=0;
  for(let i=0;i<threats.length&&i<30;i++){
   const th       =threats[i],start=i===0&&firstStart!=null?firstStart:clock;
   const r=takeDown(th,start);
   if(r.P<ZF.sure)return false;
   clock=start+(r.used+(i>0?ZF.reacquire:0))*(i===0?1:share);
  }
  return true;
 };
 const ok=schedule(null);
 let onHim=0;for(const th of threats)if(th.d<ZF.onHim)onHim++;
 let mass=0;
 const near=(v     )=>{if(v!==target&&v.alive&&v.zombie&&!v.dead&&Math.abs(v.x-target.x)<FIRE.mass&&Math.abs(v.y-target.y)<FIRE.mass&&dist(v,target)<FIRE.mass)mass++;};
 if(this.forInfectedNear)this.forInfectedNear(target.x,target.y,FIRE.mass+1,near);else for(const v of this.units)near(v);
 const dT=Math.max(1,dist(u,target)),here=per(dT,postOf(target)),headHere=here.ph>0&&here.ph>=here.pb;
 const nerveGone=fear>.6&&steady<.35;
 let plan     ;
 /* A head shot he is likely to make from here (one at arm's length, a steady man close in) is still the quickest way to
    put it down, with the time out or not: the bursts and the magazine are for what he cannot take that way. */
 const sure=headHere&&here.ph>=ZF.good;
 /* One of them at somebody else (S.zVictimModel, above): the victim's time, not his. */
 const victim=VICTIM.on?this.zVictimOf(target):null,atOther=victim&&victim!==u?victim:null;
 if(nerveGone&&dT<20)plan={mode:'auto',aim:'body',hold:false,why:'desperate'};
 else if(onHim>=3||onHim>=2&&!ok)plan=sure?{mode:'pair',aim:'head',hold:false,why:'desperate'}:{mode:'auto',aim:'body',hold:false,why:'desperate'};
 else if(atOther){
  VICTIM.stats.plans++;
  plan={mode:sure?'single':'pair',aim:headHere?'head':'body',hold:false,why:'running',victim:atOther.id};
  /* No round of his sound from here: he goes to them (zShoot, below), and does not fire meanwhile; unless one is coming
     at him that will be on him first, which is his to deal with. */
  if(here.p<VICTIM.sound){
   if(fig&&fig.v!==target&&fig.t<=VICTIM.go.free)plan.redirect=fig.v;
   else{plan.hold=true;plan.close=atOther;}
  }
 }
 else if(!ok){
  if(mass>=1&&dT<FIRE.bursts&&!sure)plan={mode:'burst',aim:'body',hold:false,why:'running'};
  else plan={mode:dT<FIRE.near?'pair':'single',aim:headHere?'head':'body',hold:false,why:'running'};
 }else{
  plan={mode:'single',aim:headHere?'head':'body',hold:false,why:'inHand'};
  /* One that is down (fallen, crawling) is no hurry while the time is in hand, and lying it is a poor mark: its head
     is a hand's breadth off the ground at the far end of it. He lets it come, or get up, and takes it close. */
  const me     =threats.find(th=>th.v===target);
  /* Something is coming at him and this one is not: he fires at what is coming. */
  if(!me&&fig&&(seen.has(fig.v.id)||fig.d<10))plan.redirect=fig.v;
  else if(downOf(target)&&dT>ZF.close&&steady>=ZF.hold.steady&&fear<ZF.hold.fear)plan.hold=true;
  /* Waiting for the head shot he can make: worth it while it is not likely from here, the head is what he would go
     for when it is (he believes it), and waiting still leaves him the time for the rest. */
  /* ...only while it is the one thing coming, and slow: with others coming, every second he waits on it they close,
     and he fires at what he has (a walker at forty metres now is one fewer at five later). */
  if(!plan.hold&&!plan.redirect&&threats.length<=1&&(!me||me.vs<=ZF.slow)&&canHead&&here.ph<ZF.good&&steady>=ZF.hold.steady&&fear<ZF.hold.fear&&s0>0){
   /* The range his head shot becomes likely from: for the shot's own band, found by halving (it only falls with range);
      none, if it is not likely even at arm's length. */
   const tp=postOf(target);
   let dGood=Math.sqrt(HEAD.w*HEAD.h/ZF.good)/(2*s0);
   if(sx&&this.headStopZone){
    if(headAt(1,tp)<ZF.good)dGood=0;
    else{let a=1,b=dT;for(let i=0;i<24;i++){const m=(a+b)/2;if(headAt(m,tp)>=ZF.good)a=m;else b=m;}dGood=a;}
   }
   const atGood=per(dGood,tp);
   if(dGood>0&&atGood.ph>=atGood.pb&&dGood<dT){
    if(!me)plan.hold=true;                    // not coming at him: nothing to gain by firing at it now
    else{
     const wait=(dT-dGood)/me.vs;
     /* The schedule with this one met at the good range, after the wait. */
     const rest       =threats.filter(th=>th!==me);threats.length=0;threats.push(me,...rest);
     if(schedule(wait))plan.hold=true;
     /* Not sure of it if he waits that long, he still lets it come while one more aimed round's time leaves him sure
        of it: he opens from the last range he can, not from where it is a long chance (S.shotExpectModel). With his
        own spread in the sum, a poor shot's likely range can be closer than his time allows (a walker felt to be on
        him at six metres, his head shot likely only from six): a long chance from thirty metres every 0.6 s was the
        only other answer, a magazine of noise for a walker he would take at ten. */
     else if(sx&&wait>tau&&schedule(tau)){plan.hold=true;plan.last=true;}
    }
   }
  }
 }
 /* With the time running out, the one he fires at is the one that will be on him first (one he can see): a round at
    one fifty metres off while another is ten metres off is a round he does not have. */
 /* (One at somebody else he is not turned from, but for one on him: S.zVictimModel.) */
 if(!plan.redirect&&plan.why!=='inHand'&&fig&&fig.v!==target&&(seen.has(fig.v.id)||fig.d<10)&&fig.t<(threats.find(th=>th.v===target)||{t:Infinity}).t){
  if(plan.victim!=null&&!(fig.d<ZF.onHim))VICTIM.stats.redirectKept++;
  else plan.redirect=fig.v;
 }
 plan.have=threats.length?Math.round(threats[0].t*10)/10:null;
 plan.n=threats.length;plan.friends=friends;plan.s=Math.round(s0*1e4)/1e4;plan.k=Math.round(k*100)/100;plan.tau=tau;
 if(sx)plan.ph=here.ph;
 u._zfp={t:this.time,id:target.id,plan};
 return plan;
};
/* Where he aims at one of them: the plan's, when the switch is on (police-know.js's own rule stands for officers, in
   front of this). */
const baseHeadBetter=P.headShotBetter;
if(baseHeadBetter)P.headShotBetter=function(u     ,target     ){
 if(!ZF.on||!target||!target.zombie||target.dead||!u||u.zombie||u.vehicle||u.mountShooter||u.police)return baseHeadBetter.call(this,u,target);
 return this.zFirePlan(u,target).aim==='head';
};
const baseModeFor=P.fireModeFor;
P.fireModeFor=function(u     ,target     ){
 if(!ZF.on||!target||!target.zombie||!u||u.zombie)return baseModeFor.call(this,u,target);
 const w=baseSpec.call(this,u);
 if(!w||u.vehicle||u.mountShooter||u.weapon==='AT'||u.weapon==='MG'||u.weapon==='MARKSMAN'||(w.burst||1)>1)return'single';
 const plan=this.zFirePlan(u,target);
 const short=magazines(this,u,w)<FIRE.keep||!!u.conserving;
 let m=plan.mode;
 if((m==='auto'||m==='burst')&&(!w.cyclic||short))m=dist(u,target)<FIRE.near?'pair':'single';
 return m;
};
/* The head of one of them is the brain: when he goes for it he aims there. */
const baseAimPoint=P.aimPointFor;
if(baseAimPoint)P.aimPointFor=function(u     ,target     ){
 const H=S.aimModel&&S.aimModel.head;
 if(!ZF.on||!H||!target||!target.zombie||target.dead||!u||u.zombie||u.vehicle||!this.headShotBetter(u,target))return baseAimPoint.call(this,u,target);
 const was={stand:H.stand,crouch:H.crouch,prone:H.prone};Object.assign(H,ZF.brain);
 /* (zbody.ts S.skullModel) upright, the middle of the band his round ends one in (headStopZone), not above the brows */
 if(this.zSkullOn&&this.zSkullOn()&&this.headStopZone){
  const w=(this.weaponSpec?this.weaponSpec(u):baseSpec.call(this,u))||{};
  for(const k of ['stand','crouch']){const z=this.headStopZone(k,w.energy||0,w);if(z&&z.aim!=null)H[k]=z.aim;}
 }
 try{return baseAimPoint.call(this,u,target);}finally{Object.assign(H,was);}
};
/* ---- The 6.2 review: NO FIRE AT A PLACE AGAINST WHAT TAKES NO COVER (S.zAreaFireModel) ---------------------------------

   Area and blind fire skipped the time decision and the line beyond the mark: both looked only at a target that was one
   of them. So 6.1's suppression drills went on firing at the infected's last reported places ("Defending: engaging the
   reported enemy", "Contact: into cover and returning fire", a machine gun's bursts at the section's last contact): in
   an early evacuation 3,683 rounds at places against 1,980 at the infected, the first of them at a group 131 m off three
   seconds in with nothing seen, and two of the people struck by it; in the House, 9 of 11 rounds into an empty room
   while a walker closed unseen from 5 m. Suppression is fire that keeps a man's head down, and they do not put theirs
   down: what it does here is draw the county and spend rounds the men do not have. In a battle whose enemy is the
   infected (the town's missions, FIRST NIGHT, the siege and the House) a place is fired at only where a mass of them
   (three) was seen within the last two seconds, by him or his section; and then as the time decision would fire at the
   nearest of them (held while the time is in hand: he waits to see them), and not with one of ours beyond the place
   (line-of-fire.js ownBeyond). The player's own orders stand. S.zAreaFireModel.on is the switch (S.livingSwitches). */
const AREA={on:true,r:5,mass:3,recent:2,stats:{checked:0,held:0,fired:0}};
S.zAreaFireModel=AREA;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('zAreaFireModel'))L.push('zAreaFireModel');}
/* A place, not a figure: area fire, blind fire, a suppression order's point. Not a lamp, a structure or a vehicle. */
const placeShot=(t     )=>!!t&&!t.zombie&&t.alive===undefined&&!t.fixture&&!t.vehicle&&(typeof t.id==='string'?/^(area|blind):/.test(t.id):t.id==null);
/* Is the enemy here the infected (and nobody else)? */
P.infectedFoe=function(){return !!this.outbreak||this.mode==='survival';};
/* The nearest of a mass of them at the place that he or his section saw in the last two seconds; null if there is none. */
P.zAreaMass=function(u     ,at     ){
 const mates       =[];for(const v of this.units)if(v.team===u.team&&v.squad===u.squad&&v.alive&&!v.zombie)mates.push(v);
 const seenBy     =(z     )=>{for(const m of mates){if(m.seen&&m.seen.includes(z.id))return true;if(m.memory&&m.memory.id===z.id&&this.time-m.memory.time<=AREA.recent)return true;}return false;};
 let n=0,lead=null,ld=Infinity;
 const look=(z     )=>{if(!z||!z.zombie||!z.alive||z.dead)return;const d=Math.hypot(z.x-at.x,z.y-at.y);if(d>AREA.r||!seenBy(z))return;n++;if(d<ld){ld=d;lead=z;}};
 if(this.forInfectedNear)this.forInfectedNear(at.x,at.y,AREA.r+1,look);else for(const z of this.units)look(z);
 return n>=AREA.mass?lead:null;
};
/* The 6.2 review (S.policeRedirectModel): the time decision's turn to what is coming at him can put an officer's round
   on a figure the law has not cleared him to shoot: police-know.js gates the target it picks, and the turn came after
   that. An officer turns only to a figure he may use deadly force on (police-know.js policeDeadly); otherwise he keeps
   the one he was cleared for. Not seen in play (no redirect of an officer in five nights), but it is the use-of-force
   ladder area C models, and it will matter when people can be misread. */
const POLR={on:true,stats:{kept:0}};
S.policeRedirectModel=POLR;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('policeRedirectModel'))L.push('policeRedirectModel');}
/* Going to one of them at somebody else, when no round of his is sound from here (S.zVictimModel): free to (nothing of
   theirs on him within a few seconds, no casualty in his hands, not on a post), and within reach of it. */
P.zCloseOn=function(u     ,w     ,z     ){
 const G=VICTIM.go;
 if(!w||!z||u.static||u.mounted||u.dragging!=null||u.treating!=null||u.buildSite||u.pinned||dist(u,z)>G.far)return false;
 const d=dist(u,z)||1,k=Math.max(0,d-G.near)/d;
 const p0={x:u.x+(z.x-u.x)*k,y:u.y+(z.y-u.y)*k},p=this.standable?this.standable(p0,.3):p0;
 const e=u.errand;
 if(!(e&&e.victim===w.id&&Math.hypot(e.at.x-p.x,e.at.y-p.y)<3&&u.path&&u.path.length)){
  u.errand={until:this.time+G.for,at:{x:p.x,y:p.y},why:'Going to them',stay:false,victim:w.id};
  u.path=this.pathTo(u,p);
  if(!u.path.length){u.errand=null;return false;}
 }else e.until=this.time+G.for;
 if(u._vicPace===undefined)u._vicPace=u.paceOrder;
 u.paceOrder='run';
 u.intent='Going to '+(this.ensurePerson?.(w)?.name||'them')+': one of them is on '+(w.civilian?'them':'him');
 VICTIM.stats.closing++;
 return true;
};
/* His pace back as it was when the going is over. */
const baseThinkV=P.thinkUnit;
if(baseThinkV)P.thinkUnit=function(u     ){
 if(u&&u._vicPace!==undefined&&!(u.errand&&u.errand.victim!=null)){u.paceOrder=u._vicPace;u._vicPace=undefined;}
 return baseThinkV.call(this,u);
};
/* At the trigger: hold for the head shot; a launcher only into a crowd with time running out. */
const zShoot=P.shoot;
P.shoot=function(u     ,target     ){
 let why=null;
 /* A place, in a battle against the infected (S.zAreaFireModel, above). */
 if(AREA.on&&u&&!u.zombie&&!u.vehicle&&!u.mountShooter&&!(u.burstRemaining>0)&&!u.manual&&!u.possessed&&!(this.time<(u.playerOrderedUntil||0))&&placeShot(target)&&this.infectedFoe()){
  AREA.stats.checked++;
  const lead=this.zAreaMass(u,target);
  let hold=lead?null:'nothing of theirs seen there';
  if(!hold&&ZF.on){const pl=this.zFirePlan(u,lead);if(pl.hold||pl.why==='inHand')hold='time in hand: he waits to see them';}
  if(!hold&&this.ownBeyond&&this.ownBeyond(u,{x:target.x,y:target.y,zombie:true,posture:'stand',aimZ:target.aimZ}))hold='one of ours beyond it';
  if(hold){AREA.stats.held++;u.cooldown=Math.max(u.cooldown||0,.25);u.intent='Holding fire at the place: '+hold;return;}
  AREA.stats.fired++;
 }
 if(ZF.on&&u&&target&&target.zombie&&!u.zombie&&!u.vehicle&&!u.mountShooter&&!(u.burstRemaining>0)&&!u.manual&&!u.possessed){
  const w=baseSpec.call(this,u);
  let plan=this.zFirePlan(u,target);
  /* An officer turns only to a figure he is cleared for (S.policeRedirectModel, above). */
  const cleared=(r     )=>!(POLR.on&&u.police&&this.policeDeadly&&!this.policeDeadly(u,r));
  if(plan.redirect&&plan.redirect.alive&&!plan.redirect.dead&&!cleared(plan.redirect))POLR.stats.kept++;
  else if(plan.redirect&&plan.redirect.alive&&!plan.redirect.dead){target=plan.redirect;plan=this.zFirePlan(u,target);ZF.stats.redirected=(ZF.stats.redirected||0)+1;}
  ZF.stats.plans++;
  /* (Stage 2, S.groupWithdrawModel; withdraw.js) Walking back with his section, the time in hand: he does not stop for
     an aimed round, and does not wait for it either. One decision with the walk. */
  const GWD=S.groupWithdrawModel;
  if(GWD&&GWD.on===true&&GWD.walkBack&&plan.why==='inHand'&&!plan.close&&u.path&&u.path.length&&this.time-(u._wdWalkOn??-9)<1){
   GWD.walkBack.stats.heldOnTheMove=(GWD.walkBack.stats.heldOnTheMove||0)+1;
   u.cooldown=Math.max(u.cooldown||0,.25);u.intent='Moving back: it cannot keep up; weapon on it';
   return;
  }
  if(w&&w.explosive){
   let crowd=0;const c=(v     )=>{if(v.alive&&v.zombie&&!v.dead&&dist(v,target)<4)crowd++;};
   if(this.forInfectedNear)this.forInfectedNear(target.x,target.y,5,c);else for(const v of this.units)c(v);
   /* (Never into one of them at somebody: S.zVictimModel.) */
   if(crowd<3||plan.why==='inHand'||plan.victim!=null){
    ZF.stats.launcherHeld++;
    if(u.sidearm&&u.sidearm.rounds>0&&this.switchWeapon&&this.switchWeapon(u,'secondary','notWorth')){u.intent='Not worth the launcher: his pistol';}
    else{u.cooldown=Math.max(u.cooldown||0,.5);u.intent='Holding the launcher: not worth its noise';}
    return;
   }
  }else if(plan.hold&&plan.close){
   /* One of them at somebody, and no round of his sound from here: he goes to them, or (not free to) holds on it. */
   if(!this.zCloseOn(u,plan.close,target)){u.cooldown=Math.max(u.cooldown||0,.25);u.intent='One of them is on '+(this.ensurePerson?.(plan.close)?.name||'one of ours')+': too far for a sound shot';}
   if(u.angle!=null)u.angle=CinderDMath.atan2(target.y-u.y,target.x-u.x);
   return;
  }else if(plan.hold){
   ZF.stats.hold++;
   (this.stats.zFire||(this.stats.zFire={hold:0,why:{inHand:{},running:{},desperate:{}}})).hold++;
   u.cooldown=Math.max(u.cooldown||0,.25);
   u.intent='Letting it come: waiting for the head shot';
   if(u.angle!=null)u.angle=CinderDMath.atan2(target.y-u.y,target.x-u.x);
   return;
  }
  why=plan.why;
 }
 const before=this.stats.shots;
 const r=zShoot.call(this,u,target);
 /* When and where he last fired (outbreak.js breaking contact reads it). */
 if((ZF.on||S.breakContactModel&&S.breakContactModel.on)&&u&&this.stats.shots>before){u.lastShotAt=this.time;u.lastShotPos={x:u.x,y:u.y};}
 /* A pull of the trigger at one of them, by the situation it was decided in (the measurements read it). */
 if(why&&this.stats.shots>before){ZF.stats.byWhy[why]++;const st=this.stats.zFire||(this.stats.zFire={hold:0,why:{inHand:{},running:{},desperate:{}}});st.last=why;const m=u.fireMode||'single';st.why[why][m]=(st.why[why][m]||0)+1;}
 return r;
};
})();
