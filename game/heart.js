/* GENERATED from src/heart.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Landfall 3.2 — a pulse for every man, and what it does to him.

   A man's heart rate is the sum of everything that is happening to him, which is why it is worth having:
   it is one number that every other part of his state moves, and that moves everything he does with his
   hands and his eyes. It is worked out, not rolled, every step, from:

     WHO HE IS       resting and maximum rates from his age and how fit he is (the depot's measure of him
                     where there is one; otherwise drawn from his name, the same every battle). A fit man
                     rests lower, works lower at the same effort, and comes down faster.
     WHAT HE IS DOING standing, walking, running, sprinting; crawling; bent double; carrying a casualty or
                     dragging one; digging, building, pitching a tent; working on a wound; fighting hand
                     to hand; the weight of what he carries (a gun and its belts, a launcher).
     WHAT IS BEING DONE TO HIM  rounds cracking past (a jolt each time, and the fire he is under), the enemy
                     in sight or heard, the strain he has carried since this started (people.js), a fire
                     close to him, the pain of his wounds.
     WHAT IS WRONG WITH HIM  blood lost: the heart runs faster to keep what is left moving — a man a third
                     down is at a hundred and thirty — until it cannot, and then it slows, which is the end.
                     Shock. Fatigue from the fighting he has already done.
     WHERE HE IS     heat on a summer afternoon or in dry country; cold that makes a still man shiver.
     HOW HE TAKES IT a trained, composed man's heart goes up less for the same fright.

   And it does things back, in the bands the physiology of fear is usually described in: to about a
   hundred and fifteen nothing; up to a hundred and forty-five he is as sharp as he will ever be; past that
   his hands go — magazine changes, clearing a stoppage, a dressing, a drag — and his aim with them; past
   a hundred and seventy-five his vision closes in and he takes longer to see what is at the edge of it.
   The renderer breathes him harder and lets his muzzle wander more, and the interface shows it: on his
   card, through his eyes, in the rows at the aid post.

   Deterministic: no dice, only what is already true about him. */
(function(){
'use strict';
const {Simulation:S,clamp}=CinderSim,P=S.prototype;
const baseStep=P.step,baseArousal=P.arousal,baseHandling=P.handlingFactor,baseObserve=P.observationFactor;

const HEART     ={
 rest:[50,76],age:[19,38],
 /* Beats above rest for what he is doing (a fit man a little less, an unfit one more). */
 exertion:{stand:5,slow:18,walk:30,run:70,sprint:100,crawl:44,crouchWalk:12,carry:50,dig:34,treat:14,melee:85,
  load:{MG:10,AT:10,SUPPLY:8,ANTIMAT:10}},
 /* ...for what is being done to him (a composed, trained man less, a green and nervous one more). */
 stress:{suppression:56,strain:34,contact:14,heard:8,pain:22,painCap:44,fire:26,startle:14,alone:6},
 /* Blood: the heart speeds to hold pressure from about a tenth lost, and fails below about half. */
 blood:{from:.92,gain:190,cap:80,collapse:.47,fall:600},
 shock:26,fatigue:18,
 climate:{hot:7,cold:5},
 /* Seconds to go most of the way up, and down (down is slower, and slower still for an unfit man). */
 rise:6,fall:26,
 /* What it does to him. */
 effects:{hands:[145,110,.35],aim:[155,150,.2],eyes:[170,120,.3]},
 zones:[[0,'resting'],[90,'working'],[115,'alert'],[145,'hands going'],[175,'tunnel vision'],[200,'overwhelmed']]
};
S.heartModel=HEART;

function hash(s     ){let n=2166136261;for(let i=0;i<s.length;i++){n^=s.charCodeAt(i);n=Math.imul(n,16777619);}return n>>>0;}
/* Who he is, once: age, fitness, resting and maximum rates. */
P.heartOf=function(u     ){
 if(u._heart)return u._heart;
 const p=this.ensurePerson?this.ensurePerson(u):null;
 const h=hash((p&&(p.nameKey??p.name)?p.nameKey??p.name:'#'+u.id)+':heart');   // (6.3.3: the name his dice were dealt under)
 const r1=(h&0xffff)/0xffff,r2=((h>>>16)&0xffff)/0xffff;
 const training=p&&p.training!=null?p.training:.5;
 /* The depot measured him (academy.js): that is his fitness, where it is known. */
 const t=this.talentOf?this.talentOf(u):null;
 const measured=p&&p.physical!=null?p.physical:p&&p.skills&&p.skills.fitness!=null?p.skills.fitness:t?t.attr.endurance*.7+t.attr.strength*.1+t.attr.speed*.2:null;
 const age=p&&p.age?p.age:Math.round(HEART.age[0]+r1*(HEART.age[1]-HEART.age[0]));
 const fitness=clamp(measured!=null?measured:.35+r2*.4+training*.22,.25,.98);
 const rest=HEART.rest[1]-(HEART.rest[1]-HEART.rest[0])*fitness+(age-25)*.15;
 return u._heart={age,fitness,rest,max:Math.round(208-.7*age)};
};

/* Where his heart is going, and the biggest reason. */
P.heartTarget=function(u     ,h     ){
 const p=this.ensurePerson?this.ensurePerson(u):null;
 const E     =HEART.exertion,T=HEART.stress;
 const awake=!u.incapacitated||(this.conscious?this.conscious(u):true);
 let work=0,fear=0,body=0,why='resting';
 const moving=!!(u.path&&u.path.length)&&!u.incapacitated;
 if(awake&&!u.incapacitated){
  const pace=u.slotPace||u.pace||'walk';
  if(u.posture==='prone')work=moving?E.crawl:0;
  else work=moving?(E[pace]??E.walk)+(u.posture==='crouch'?E.crouchWalk:0):E.stand*(u.posture==='crouch'?.5:1);
  if(u.dragging!=null||u.carryingFor!=null||u.bodyCarry)work+=E.carry;
  /* (Struggle 7.236) a load in his hands at a share of what he can give (grasp.ts u.strainNow) works him as a carry does: from
     nothing at the least share that tires a hold (Rohmert's 15 %) to all of it at his best (EST: a hold kept up drives the
     heart and the blood's pressure up with how hard it is) */
  else if(u.strainNow>.15)work+=E.carry*clamp((u.strainNow-.15)/.85,0,1);
  if(u.buildSite||u.facilityWork||u.errand&&u.errand.pitch!=null&&!moving)work=Math.max(work,E.dig);
  if(u.treating!=null)work=Math.max(work,E.treat);
  if(this.inMelee&&this.inMelee(u))work=Math.max(work,E.melee);
  work+=E.load[u.weapon]||0;
  work*=1.3-h.fitness*.5;
  if(work>12)why=u.dragging!=null||u.carryingFor!=null||u.bodyCarry?'carrying a man':this.inMelee&&this.inMelee(u)?'hand to hand':
   u.buildSite||u.facilityWork?'digging':moving?(u.posture==='prone'?'crawling':(u.slotPace||u.pace)==='sprint'?'sprinting':(u.slotPace||u.pace)==='run'?'running':'on the move'):'working';
  /* Fear. */
  const composure=p&&p.traits?p.traits.composure:.5,training=p?p.training??.5:.5;
  const tal=this.talentOf?this.talentOf(u):null;
  const nerve=(1.35-composure*.7)*(1.22-training*.5)*(tal?1.25-tal.attr.nerve*.5:1);
  fear=(u.suppression||0)*T.suppression+(p?p.stress||0:0)*T.strain;
  if((u.seen||[]).length)fear+=T.contact;
  else if(u.memory&&this.time-u.memory.time<8)fear+=T.heard;
  if(u.fireEscape&&this.time-u.fireEscape.at<4)fear+=T.fire;
  let pain=0;for(const w of u.wounds||[])pain+=w.severity*(w.treated?.5:1);
  fear+=Math.min(T.painCap,pain*T.pain);
  fear*=nerve;
  if(fear>work&&fear>12)why=(u.suppression||0)>.4?'under fire':pain>.6?'in pain':(u.seen||[]).length?'the enemy in sight':'strain';
 }
 /* The body. */
 const v=u.vitals||{},B=HEART.blood,blood=v.blood??1;
 if(blood<B.from){
  if(blood>B.collapse)body=Math.min(B.cap,(B.from-blood)*B.gain);
  else body=Math.min(B.cap,(B.from-B.collapse)*B.gain)-(B.collapse-blood)*B.fall;
  if(blood<.85)why=blood>B.collapse?'blood loss':'failing';
 }
 body+=(v.shock||0)*HEART.shock+(u.fatigue||0)*HEART.fatigue;
 /* The weather he is in. */
 const biome=this.biome&&this.biome.key,day=!this.timeOfDay||this.timeOfDay==='day';
 if(awake&&day&&(biome==='arid'||biome==='summer'))body+=HEART.climate.hot*(work>20?1.4:1);
 if(awake&&biome==='winter'&&work<10)body+=HEART.climate.cold;
 const value=clamp(h.rest+work+fear+body,26,h.max);
 return{value,work,fear,body,why};
};

/* ---- every step ------------------------------------------------------------------------------------ */

/* Fitness in the legs as well as the heart (Battle Lane 5.8). His fitness set how hard his heart worked and how fast
   it came down, and nothing else: a fit man and an unfit one ran at the same speed and were blown after the same
   twenty seconds of sprinting. A fit man runs a little faster, tires much more slowly and gets his wind back sooner;
   an unfit one the other way. Whatever tires him (combat-options.js, sim.js) tires him at his own rate.
   Bodies (physique.js): and at what moving costs HIS body, per kilogram, against the standard man's with the same load
   at the same speed (Pandolf): a light man under the same ruck pays more for each step, a heavy one a little less
   (P.bodyEffortK, 1 with the switch off). */
const FIT={speed:[.9,.2],tire:[1.45,.9],recover:[.6,.8]};
S.fitnessModel=FIT;
const baseMoveFit=P.movementFactor;
if(baseMoveFit)P.movementFactor=function(u     ){
 const b=baseMoveFit.call(this,u);
 /* (Iron 7.72) a frame's legs are its series' (machines.js), not a man's fitness */
 if(!u||u.vehicle||u.zombie||u.civilian||u.mech||(u.pace!=='run'&&u.pace!=='sprint'))return b;
 return b*(FIT.speed[0]+FIT.speed[1]*this.heartOf(u).fitness);
};
P.step=function(dt     ){
 baseStep.call(this,dt);
 if(!(dt>0))return;
 for(const u of this.units){
  if(u.vehicle||u.zombie||u.drillTarget)continue;
  if(!u.civilian&&u.alive){
   const was=u._fatWas,f=this.heartOf(u).fitness;
   /* (Harness 6.8: his breath's return also by what restricts it, P.bodyRecoverK, harness-body.js's: 1 for a man without a visor) */
   if(was!=null&&u.fatigue!==was){const d=u.fatigue-was;u.fatigue=clamp(was+d*(d>0?(FIT.tire[0]-FIT.tire[1]*f)*(this.bodyEffortK?this.bodyEffortK(u):1):(FIT.recover[0]+FIT.recover[1]*f)*(this.bodyRecoverK?this.bodyRecoverK(u):1)),0,1);}
   u._fatWas=u.fatigue;
  }
  if(u.dead){if(u.bpm)u.bpm=0;continue;}
  if(u.editorRemoved&&!u.mounted)continue;
  const h=this.heartOf(u);
  /* (The hall 7.192, rhythm.ts) a heart that is fibrillating has no beat and no rate to follow. */
  if(u.rhythm&&u.rhythm.kind){u.bpm=0;u._beatAt=this.time;continue;}
  /* Before it starts, the waiting: a few beats up. */
  if(u.bpm==null||!(u.bpm>0))u.bpm=h.rest+8;
  const t=this.heartTarget(u,h);
  /* A round cracking past is a jolt, at once. */
  if(u.shotAtAt!=null&&u.shotAtAt!==u._crackSeen){
   u._crackSeen=u.shotAtAt;
   if(this.time-u.shotAtAt<.6&&!u.incapacitated){
    const p=this.ensurePerson?this.ensurePerson(u):null;
    const nerve=p&&p.traits?(1.35-p.traits.composure*.7):1;
    u.bpm=Math.min(h.max,u.bpm+HEART.stress.startle*nerve);
   }
  }
  const tau=t.value>u.bpm?HEART.rise:HEART.fall*(1.55-h.fitness);
  u.bpm+=(t.value-u.bpm)*(1-CinderDMath.exp(-dt/tau));
  u.bpmWhy=t.why;u.bpmWork=t.work;
  if(u.bpm>(u.bpmPeak||0))u.bpmPeak=u.bpm;
  /* (The hall 7.192) the beat's phase, 0 at the R wave, so the battle knows where in his own beat a moment falls
     (rhythm.ts: the vulnerable period). Its start is his own, seeded by his name. */
  u._beat=((u._beat??(this.beatSeed?this.beatSeed(u):0))+dt*u.bpm/60)%1;u._beatAt=this.time;
 }
};

/* ---- what it does to him ------------------------------------------------------------------------------ */

/* What the effects read is not the raw rate. A heart driven by running is not a heart driven by fear: the
   narrowing of the eyes and the loss of the fine movements of the hands that the bands describe are the
   work of fear and shock, and exertion does much less of it — so the part of the rate that is effort
   counts for four tenths. */
HEART.effortCounts=.4;
P.arousalBpm=function(u     ){if(!u||!(u.bpm>0))return 0;return Math.max(0,u.bpm-(1-HEART.effortCounts)*(u.bpmWork||0));};
const band=(bpm     ,[from,per,max]     )=>clamp(((bpm||0)-from)/per,0,max);
/* His hands: everything done with them (reloads, stoppages, dressings, lifting a man). */
if(baseHandling)P.handlingFactor=function(u     ){return baseHandling.call(this,u)*(1+band(this.arousalBpm(u),HEART.effects.hands));};
/* His aim, on top of the fright the arousal model already reads. */
if(baseArousal)P.arousal=function(u     ,p     ){return baseArousal.call(this,u,p)*(1+band(this.arousalBpm(u),HEART.effects.aim));};
/* His eyes: the edge of what he can see closes in. */
if(baseObserve)P.observationFactor=function(u     ){return baseObserve.call(this,u)*(1-band(this.arousalBpm(u),HEART.effects.eyes));};

/* A man can be ordered through fire; he cannot be ordered past what his body is doing. With his heart
   over the top of what it can do and the rounds still coming, a forced order does not reach him: he
   freezes where he is, and gets up again when it eases (ai-soldier.js reflex treats him as any other
   man under fire). */
const baseForced=P.forcedMan;
HEART.freeze={bpm:188,ofMax:.93,suppression:.55};
if(baseForced)P.forcedMan=function(u     ){
 if(!baseForced.call(this,u))return false;
 const F=HEART.freeze;
 if(this.arousalBpm(u)>=Math.min(F.bpm,this.heartOf(u).max*F.ofMax)&&(u.suppression||0)>F.suppression){
  if(!u.frozen){u.frozen=true;u.frozenAt=this.time;this.stats&&(this.stats.frozen=(this.stats.frozen||0)+1);}
  return false;
 }
 if(u.frozen)u.frozen=false;
 return true;
};

/* For the interface: the rate, the band it is in, and why. */
P.heartReport=function(u     ){
 if(!u||u.vehicle||u.zombie)return null;
 const bpm=Math.round(u.bpm||0);
 if(u.dead||bpm<=0)return{bpm:0,zone:'none',why:'no pulse',level:4};
 /* The band is named from the arousal, not the rate: a man at a hundred and sixty from running up a hill is
    working hard, not losing his hands. */
 const a=this.arousalBpm(u);
 let zone     ='resting',level=0;
 HEART.zones.forEach(([from,name]     ,i     )=>{if(a>=from){zone=name;level=i;}});
 if((u.bpmWork||0)>40&&level<3&&bpm>=130)zone='working hard';
 return{bpm,arousal:Math.round(a),zone,why:u.bpmWhy||'',level,peak:Math.round(u.bpmPeak||bpm),max:this.heartOf(u).max,rest:Math.round(this.heartOf(u).rest)};
};
})();
