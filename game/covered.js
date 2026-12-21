/* GENERATED from src/covered.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Covered (On sight 7.395): a wounded enemy at his own wounds is held at gunpoint, and taken when he is done.

   WHAT WAS WRONG. A man of theirs down with his hands on his own wounds (medical.ts: putting his own dressing or tourniquet
   on, u.treating===u.id) was any other enemy to the men who saw him: shot if they had him in their sights, struck if they
   came on him with their rounds gone, walked onto by an assault. Nobody asked him to give up: the battle's surrender is a
   cornered man's own decision (prisoners.ts resolveSurrender), and nothing on the other side waited for it.

   WHAT IT IS NOW. Four parts, each built on what the battle already has.
   1. HE IS SEEN AT WORK. A man who sees him near enough to make out what his hands are doing (COVER.hands by daylight, less
      as the light goes) knows his hands are on his wounds and not on his weapon, and holds his fire on him: the men he
      could shoot at leave him out (sim.ts fireWhenReady), and so do his close fight and his stop for contact (ai-soldier.ts
      handToHand, contactThreat). This is not a law of war written in. The battle already refuses a man's shot while his
      hands are on a wound (fall-of-shot.ts), so a man at his own wounds can hurt nobody until he is done, and the men
      watching him can see that.
   2. ONE OR TWO COVER HIM. Within a shout (COVER.call), up to COVER.most men stop where they are and keep their weapons
      on him; the rest go on with what they were doing, but none walks nearer him than COVER.berth: one who comes that
      near stops and covers him too. How each holds his weapon is how safe he feels (P.coverSafety):
      on the sights and on him, at the high ready, or at the low ready. The difference shows only if he comes up fighting.
      A man on his sights fires at once, because his aim is already held on him (weapons.ts: an aim held on the same man
      in the same place needs no new sight picture). A man at the low ready has to bring his weapon up first (raise.ts).
   3. HE FINISHES, THEN ANSWERS. Nobody puts his hands up while they are on a tourniquet, so the overrun's decision waits
      until his dressing is on (prisoners.ts resolveSurrender). The moment it is on, with a rifle on him from within a
      shout, he answers: he gives himself up or he fights, by the same weighing the overrun uses (prisoners.ts
      P.yieldOrFight: his composure, his discipline, his rounds, his blood, his army's way). He is asked only when he is
      alone, by the overrun's own count: theirs within its radius at least two more than his own. If he gives himself up,
      the prisoners' chain has him: an escort is detailed, searches him and walks him back. If he fights, he is a man
      fighting, and the men covering him answer that.
   4. EACH MIND CHOOSES. Holding fire, covering and calling belong to the captor's mind (mark 'cover', mind-marks.ts);
      finishing before he answers belongs to the wounded man's. A side on an older mind shoots him, as before.

   Measured on the yard, 2026-12-20: tools/ai/bout.cjs and the staged scene in tests/test-onsight-7395.cjs.

   S.coverModel.on false: nobody is held, and the overrun asks a man at his wounds as it did before. */
(function(root     ){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S,dist,clamp}=root.CinderSim,P=S.prototype;
const COVER=S.coverModel={on:true,
 hands:100,     // m: how far a man makes out what another's hands are doing, by day (EST: an arm held out as a signal is
                //   made out to 150 m, word-of-command.ts shown.range; a hand at a wound is smaller than an arm)
 call:30,       // m: within a shout (EST): he stops and covers him, and calls on him when he is done
 most:2,        // men who stop to cover one man; the rest go on (EST: one covers, one searches)...
 berth:8,       // m: ...but none walks closer to him than this: one who comes this near stops and covers him too (EST:
                //   out of a lunge and a grenade's short throw, near enough to see his hands plainly)
 keep:.8,       // s: a man's cover is fresh this long after his last think on it (his thinks come every .35-.5 s)
 /* how safe he feels (P.coverSafety): on his sights below `aim`, at the high ready below `high`, else the low ready */
 aim:.45,high:.7,
 stats:{held:0,covered:0,called:0,gave:0,fought:0,notAlone:0}};
if(S.mindMark)S.mindMark({key:'cover',label:'Covers the wounded',edition:'7.395',date:'2026-12-20',model:COVER,
 what:'a wounded enemy at his own wounds is not shot: one or two cover him, and when his dressing is on he is called on to give himself up'});

/* His hands are on his own wounds: putting on his own dressing, conscious, not yet anybody's prisoner. */
const atWounds=(e     )=>!!e&&e.alive&&!e.pw&&!e.incapacitated&&e.treating===e.id;
P.coverHas=function(u     ){return COVER.on===true&&!u.zombie&&(!this.mindHas||this.mindHas(u,'cover'));};
/* He makes out what the man's hands are doing: he has him in sight, near enough by this light. */
P.seesAtWork=function(u     ,e     ,d        ){
 return d<=COVER.hands*clamp(this.visibility||1,.2,1)&&(u.seen||[]).includes(e.id);
};
/* He holds his fire on e: e is at his wounds and he can see it; or he has been covering e, e has done nothing hostile
   since, and e has not yet answered (the step between his dressing going on and his answer). Cheapest tests first:
   nearly every pair fails the first line. */
P.holdsAt=function(u     ,e     ){
 if(!e||(e.treating!==e.id&&u.coverOn!==e.id)||e.team===u.team||!this.coverHas(u))return false;
 if(atWounds(e))return this.seesAtWork(u,e,dist(u,e));
 return u.coverOn===e.id&&this.time-(u.coverAt??-99)<COVER.keep&&!(e.coverCall&&e.coverCall.t>=(u.coverSince??0))&&
  !((e.shotAt??-99)>=(u.coverSince??0));
};
/* A man of theirs he holds at his wounds lies within a berth of this place (ai-soldier.ts firePlan: no area fire there). */
P.heldNear=function(u     ,at     ){
 for(const id of u.seen||[]){
  const e=this.entity(id);
  if(e&&atWounds(e)&&e.team!==u.team&&Math.hypot(e.x-at.x,e.y-at.y)<COVER.berth&&this.holdsAt(u,e))return true;
 }
 return false;
};
/* How safe he feels, standing over a wounded man of theirs (EST weights, from the battle's own parts): his composure,
   less what the fire on him has done; more for each of his own within 15 m (up to three); more the further off he is;
   much less while another armed man of theirs is in his sight. */
P.coverSafety=function(u     ,e     ){
 const p=this.ensurePerson?this.ensurePerson(u):null,comp=p&&p.traits&&p.traits.composure!=null?p.traits.composure:.5;
 let mates=0,other=false;
 for(const v of this.units){
  if(v===u||!v.alive||v.vehicle||v.pw)continue;
  if(v.team===u.team){if(!v.incapacitated&&dist(u,v)<15)mates++;}
 }
 for(const id of u.seen||[]){
  const v=this.entity(id);
  if(v&&v!==e&&v.team!==u.team&&!v.vehicle&&(this.threatens?this.threatens(v):v.alive)&&(v.zombie||!this.canShoot||this.canShoot(v))&&!this.holdsAt(u,v)){other=true;break;}
 }
 return comp-.5*(u.suppression||0)+.12*Math.min(3,mates)+.2*clamp(dist(u,e)/COVER.call,0,1)-(other?.35:0);
};
/* The nearest man of theirs he holds at his wounds within a shout, or the one he was covering if that one has not yet
   answered. Null if another man of theirs is his to fight (contactThreat: the fight comes first), or if enough of his
   own are covering this one already. */
P.coverWho=function(u     ){
 if(!this.coverHas(u)||u.vehicle||u.zombie||u.incapacitated)return null;
 let best=null,bd=COVER.call;
 /* the man he is covering already, while he holds him, a little past a shout (he does not drop him for a step back) */
 if(u.coverOn!=null&&this.time-(u.coverAt??-99)<COVER.keep){const e=this.entity(u.coverOn);if(e&&this.holdsAt(u,e)&&dist(u,e)<COVER.call*1.2){best=e;bd=0;}}
 if(!best)for(const id of u.seen||[]){
  const e=this.entity(id);if(!e||!atWounds(e)||e.team===u.team)continue;
  const d=dist(u,e);if(d>=bd||!this.holdsAt(u,e))continue;
  let n=0;
  if(d>=COVER.berth)for(const v of this.units)if(v!==u&&v.team===u.team&&v.alive&&v.coverOn===e.id&&this.time-(v.coverAt??-99)<COVER.keep)n++;
  if(n>=COVER.most)continue;
  best=e;bd=d;
 }
 if(best&&this.contactThreat&&this.contactThreat(u))return null;
 return best;
};
/* He stops where he is with his weapon on him, as safe as he feels: the carry he asks (hands.ts S.carryOf reads
   u.coverHold) and, on his sights, his aim kept on him (weapons.ts reads u.aimPoint). */
P.coverHim=function(u     ,e     ){
 const now=this.time,d=dist(u,e),fresh=u.coverOn!==e.id||now-(u.coverAt??-99)>=COVER.keep;
 if(fresh){u.coverSince=now;COVER.stats.covered++;}
 u.coverOn=e.id;u.coverAt=now;
 e.coveredBy=u.id;e.coveredAt=now;
 if(atWounds(e))e.coverSeenAtWork=now;
 const safe=this.coverSafety(u,e);
 u.coverHold=safe<COVER.aim?'aim':safe<COVER.high?'high':'low';
 if(u.coverHold==='aim')u.aimPoint={x:e.x,y:e.y,t:now,id:e.id};
 u.path=[];u.goal=null;
 u.angle=CinderDMath.atan2(e.y-u.y,e.x-u.x);
 const m=Math.round(d)+' m';
 u.intent=atWounds(e)?(u.coverHold==='aim'?'Covering the wounded man, '+m+': on his sights while his hands are on his wounds':
  u.coverHold==='high'?'Covering the wounded man, '+m+': weapon up, waiting for him to finish':
  'Watching the wounded man, '+m+': weapon low, waiting for him to finish'):'Covering him, '+m+': "Hands up! Hands where I can see them!"';
};
const baseExec=P.executeSlot;
P.executeSlot=function(u     ){
 const e=COVER.on===true?this.coverWho(u):null;
 if(e){this.coverHim(u,e);return;}
 if(u.coverOn!=null&&this.time-(u.coverAt??-99)>=COVER.keep){u.coverOn=null;u.coverHold=null;}
 return baseExec.apply(this,arguments);
};
/* He is called on: he answers if he is alone (the overrun's own count), else he is a man fighting among his own. */
const PW=()=>S.prisonerModel||{overwhelmRadius:26,overwhelmBy:2};
P.callOn=function(by     ,e     ){
 COVER.stats.called++;
 e.coverCall={t:this.time,by:by.id,answer:'not alone'};
 const R=PW().overwhelmRadius;let them=0,us=0;
 for(const v of this.units){
  if(!v.alive||v.pw||v.zombie||v.vehicle||v.editorRemoved)continue;
  const d=dist(v,e);if(d>=R)continue;
  if(v.team!==e.team)them++;else if(v!==e&&!v.incapacitated)us++;
 }
 if(them-us<PW().overwhelmBy||!this.yieldOrFight){COVER.stats.notAlone++;return false;}
 const gave=this.yieldOrFight(e,[by],'called');
 e.coverCall.answer=gave?'gave':'fought';
 if(gave)COVER.stats.gave++;else COVER.stats.fought++;
 return gave;
};
/* At the start of each step, before anybody thinks or fires: a man covered while at his wounds whose dressing has just
   gone on is called on now, by the man covering him. */
if(root.CinderEngine)root.CinderEngine.system({
 name:'cover.call',reads:['men.care','men.cover'],writes:['men.prisoner'],phase:'start',
 when:()=>COVER.on===true,
 run(sim     ){
  const now=sim.time;
  for(const e of sim.units){
   if(e.coveredAt==null||now-e.coveredAt>=COVER.keep||!e.alive||e.pw||atWounds(e))continue;
   if(e.coverCall&&e.coverCall.t>=(e.coverSeenAtWork??-1))continue;
   const by=sim.entity(e.coveredBy);
   if(!by||!by.alive||by.incapacitated)continue;
   sim.callOn(by,e);
  }
 }
});
})(typeof window!=='undefined'?window:globalThis);
