/* GENERATED from src/police-know.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living 1 (First Night), area C — what an officer makes of what is in front of him, and what he may do about it
   (LIVING-PLAN §8.3 C; precinct.md §2.8, §3.4; research: design-work/precinct/police §5-8).

   This is not a cap on seeing or thinking. He sees what any man sees (perceive). What he does with it is a policeman's:

   READING A FIGURE (generalised from drills.js's reading of drill targets). Each figure he sees he reads as a person or
   as something else. The read takes time, longer with distance and darkness and shorter with observation and
   acquisition (drills.js's figures). Until it is read he treats it as a person. The cues that read one: it is attacking
   or biting somebody (at once); no response to a command after 2 s while it keeps coming; a groan within 12 m; wounds
   he can see by the light within 20 m. In Stage 1 the town's people are never targets (they are of our side); an
   officer misreading a person is Stage 4 (LIVING-PLAN §14 D28).

   THE USE OF FORCE (Graham v. Connor, 490 U.S. 386 (1989); the ladder is not a staircase, NYPD-AFD10). Deadly force is
   allowed when the figure is attacking a person, him included; or is closing inside 7 m (21 ft covered in 1.5 s;
   draw and fire take 1.8 s: Sandel et al. 2020) after a command, and the TASER has been tried on it or nobody near
   has one, or it is within 2.5 m of him (to him it is still a person, coming at him unarmed); or, once he believes only the head stops them
   (lesson `head` at 0.7 or more), when he has read it as infected. Short of that he talks (commands are a shout,
   which they hear; spoken when he believes noise brings them), uses the TASER at 1.2-7.6 m (the contact officer, while
   the cover officer keeps his pistol on it), or OC within 4 m. The order is the doctrine; what he reaches for is
   decided by the law and what is in front of him at the moment, and as his lesson grows he goes to the gun sooner:
   the TASER is used early in the night and less as the night teaches them.

   WHERE HE AIMS (zombies.js `headShotBetter`, wrapped, not edited). Centre mass is the doctrine: with little belief
   in `head` he aims for the body. The failure drill is doctrine too (DSIAC; police notes §7): a figure that has taken two
   body hits he made or watched and still comes gets the head, at whatever range his hands allow. Once he believes
   (`head` 0.5 or more) he weighs the head against the body as any man does, with the hits he BELIEVES a body takes to
   stop it, 1/(1 - belief) capped at 8, instead of the truth zombies.js reads ("a man who knows that...").

   WHAT TEACHES HIM (beliefs.js; the police instance of precinct.md §2.8): his own body hits on a figure that is still
   going three seconds later (+0.5 each), body hits he watched (+0.25 each), a head hit dropping one (+0.5), a TASERed
   one getting up (+0.5), the dead getting up (+2; rise +3), arrivals that came at a shot or a siren (noise +0.25). Past
   0.6 with two pieces of his own he says it: a shout to whoever is near ("Aim for the head!", which the infected hear)
   and the radio (dispatch.js carries it to every set on the net).

   The switch is S.policeKnowModel.on (with S.policeModel.on): off, officers are men like any other (6.1's arithmetic),
   and nothing here runs. Nothing in 6.1 has an officer in it. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const POLICE=S.policeModel,LESSONS=S.lessonsModel;

const KNOW     ={
 on:true,
 read:{base:.3,eye:.55,acquire:.3,far:.035,farther:.008,dark:1.6},   // drills.js's house reading (Battle Lane 5.8)
 groan:12,wounds:20,commandFor:2,                                   // m, m, s: the cues
 closing:7,                                                          // m: inside this after a command (21 ft)
 close:2.5,                                                          // m: inside this a man coming on is on him, whatever else there is
 believe:.7,weigh:.5,failure:2,maxHits:8,                            // the head lesson's thresholds; the failure drill
 command:{every:3.2,reach:25,shout:22,spoken:9},                     // s between commands; m a figure is talked to; m a shout and a word carry at night
 taser:{lo:1.2,hi:7.6},oc:4,
 trunkCheck:3,                                                       // s: still going this long after a body hit
 held:.2,                                                            // rad added to a held man's dispersion (EST, before the gun's own factor)
 threat:{far:10},                                                    // m inside which one hunting him is felt as a contact (EST)
 noise:{within:60,near:30,every:10},                                 // s after a noise, m of it, s between pieces
 stats:{}
};
S.policeKnowModel=KNOW;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('policeKnowModel'))L.push('policeKnowModel');}
const on=()=>KNOW.on&&POLICE&&POLICE.on;
/* What the officers did, this battle (measurements: nothing reads them). */
P.policeKnowStats=function(){return this._policeKnow||(this._policeKnow={reads:0,commands:0,deadly:0,headAims:0,bodyAims:0,failureDrills:0,firstShots:[],aimsByMinute:{}});};
const live=(u     )=>u&&u.alive&&!u.editorRemoved&&!u.lifted;

/* A line in the log, said as the officer: not more than once in a few seconds for the same thing. */
P.policeLog=function(kind     ,u     ,text     ,every     ){
 if(!u||!this.log)return;
 const k=kind+':'+(u.id??''),L=this._policeLogAt||(this._policeLogAt={});
 if(this.time<(L[k]||0))return;L[k]=this.time+(every??4);
 const who=(u.police?u.police.callsign+' ':'')+(this.ensurePerson?.(u)?.name||'');
 this.log('POLICE',who+': '+text);
};

/* ---- reading ---------------------------------------------------------------------------------------------------------- */
/* His reading of a figure: {seenAt, readAt, as ('PERSON' | 'INFECTED'), cue, cmdAt, cmds, d0}. */
P.policeRead=function(u     ,f     ){
 const R=u.police.read||(u.police.read={});
 let r=R[f.id];
 if(!r){
  const p=this.ensurePerson?.(u)||{},sk=p.skills||{},K=KNOW.read,d=dist(u,f);
  const dark=this.ambientLight?this.ambientLight()<.35:(S.settings&&S.settings.timeOfDay)==='night';
  r=R[f.id]={seenAt:this.time,readAt:this.time+(K.base+K.eye*(1-(sk.observation??.5))+K.acquire*(1-(sk.acquisition??.5))+
   K.far*Math.min(d,30)+K.farther*Math.max(0,d-30))*(dark?K.dark:1),as:'PERSON',cue:null,cmdAt:null,cmds:0,d0:d,fx:f.x,fy:f.y,tLast:this.time,toward:0,cx:f.x,cy:f.y};
 }
 return r;
};
/* Is the figure attacking somebody of ours (him included) right now: holding one, or on top of one. */
P.figureAttacking=function(f     ){
 if(!f||!f.zombie||!f.alive)return null;
 const m=f.melee;
 if(m&&m.grappling!=null){const v=this.unitById(m.grappling);if(live(v)&&!v.zombie)return v;}
 if(f.zs&&f.zs.mode==='HUNT'){
  for(const v of this.units){
   if(v.team!==0||v.zombie||!live(v)||Math.abs(v.x-f.x)>1.3||Math.abs(v.y-f.y)>1.3)continue;
   if(dist(v,f)<1.25)return v;
  }
 }
 return null;
};
/* What he now reads it as, with what cue. */
P.policeReadNow=function(u     ,f     ){
 const r=this.policeRead(u,f);
 if(r.as==='INFECTED')return r;
 const d=dist(u,f),now=this.time;
 const victim=this.figureAttacking(f);
 let cue=null;
 if(victim)cue=victim===u?'it is on him':'attacking somebody';
 else if(now>=r.readAt){
  const closing=r.toward>.3||(f.zs&&f.zs.mode==='HUNT');
  if(r.cmdAt!=null&&now-r.cmdAt>=KNOW.commandFor&&closing)cue='no response to commands';
  else if(f.zs&&f.zs.mode==='HUNT'&&d<=KNOW.groan)cue='the groan';
  else if(d<=KNOW.wounds&&(f.impactHistory&&f.impactHistory.length||f.lastHit)&&(this.lightAt?this.lightAt(f.x,f.y)>.3:!(this.ambientLight&&this.ambientLight()<.35)))cue='the wounds on it';
 }
 /* Coming at him is the figure's own movement towards him, not his towards it. */
 if(now-r.tLast>.8){const mx=f.x-r.fx,my=f.y-r.fy,l=Math.hypot(u.x-r.fx,u.y-r.fy)||1;r.toward=(mx*(u.x-r.fx)+my*(u.y-r.fy))/l;r.fx=f.x;r.fy=f.y;r.tLast=now;}
 if(cue){r.as='INFECTED';r.cue=cue;r.readAt=Math.min(r.readAt,now);this.policeKnowStats().reads++;
  this.policeLog('READ',u,'reads it: '+cue,8);}
 return r;
};
/* Has it come on at him since he told it to stop: a metre or more of its own way towards him, or hunting him. */
P.policeCameOn=function(u     ,f     ,r     ){
 if(f.zs&&f.zs.mode==='HUNT'&&f.zs.target&&Math.hypot(f.zs.target.x-u.x,f.zs.target.y-u.y)<4)return true;
 const mx=f.x-r.cx,my=f.y-r.cy,l=Math.hypot(u.x-r.cx,u.y-r.cy)||1;
 return(mx*(u.x-r.cx)+my*(u.y-r.cy))/l>1;
};
/* An officer near the figure who could still put a TASER on it. */
P.policeTaserNear=function(f     ){
 for(const v of this.units){
  if(!v.police||!live(v)||v.incapacitated||!v.police.taser||!(v.police.taser.cartridges>0))continue;
  if(Math.abs(v.x-f.x)>KNOW.taser.hi+4||Math.abs(v.y-f.y)>KNOW.taser.hi+4)continue;
  const t=v.police.task;if(t&&t.kind==='COVER'&&this.units.some((w     )=>w!==v&&w.police&&live(w)&&w.police.taser&&w.police.taser.cartridges>0&&dist(w,f)<KNOW.taser.hi+4))continue;
  if(dist(v,f)<=KNOW.taser.hi+4)return v;
 }
 return null;
};
/* Deadly force, by the law and what is in front of him. Returns the reason, or null. */
P.policeDeadly=function(u     ,f     ){
 if(!f||!f.alive||!f.zombie)return null;
 const victim=this.figureAttacking(f);
 if(victim)return victim===u?'self-defence':'defence of another';
 /* Grabbed, he fights for his life whatever has him. */
 if(u.melee&&u.melee.grappledBy===f.id)return'self-defence';
 const r=this.policeRead(u,f),d=dist(u,f);
 /* Coming on after commands, it is still a person to him: the TASER first if anybody near it has one and it has not
    been tried; the gun when it has been tried and it is still coming, or when it is too close for anything else. */
 if(r.cmdAt!=null&&this.time-r.cmdAt>=1&&d<=KNOW.closing&&this.policeCameOn(u,f,r)){
  if(d<=KNOW.close||f.taserDone||!this.policeTaserNear(f))return'closing after commands';
 }
 if(r.as==='INFECTED'&&this.lesson(u,'head')>=KNOW.believe)return'read as infected';
 return null;
};

/* ---- whom he shoots at: only what the law lets him ------------------------------------------------------------------ */
const baseSelect=P.selectTarget;
P.selectTarget=function(u     ,visible     ){
 if(!on()||!u||!u.police)return baseSelect?baseSelect.call(this,u,visible):visible[0];
 const ok=(visible||[]).filter((f     )=>{if(!f||!f.zombie)return false;this.policeReadNow(u,f);return !!this.policeDeadly(u,f);});
 /* Nothing he may shoot: he looks again in a moment (a decision, not a trigger held). */
 if(!ok.length){u.aimTarget=null;u.cooldown=Math.max(u.cooldown||0,.15);return null;}
 const t=baseSelect?baseSelect.call(this,u,ok):ok[0];
 if(t&&!u.police.firstShotAt){u.police.firstShotAt=this.time;
  const rd=this.policeRead(u,t);u.police.firstDeadly={why:this.policeDeadly(u,t),d:Math.round(dist(u,t)*10)/10,commanded:rd.cmdAt!=null,read:rd.as};this.policeKnowStats().firstShots.push(Math.round(dist(u,t)*10)/10);
  this.policeKnowStats().deadly++;this.policeLog('DEADLY',u,'deadly force: '+this.policeDeadly(u,t)+' at '+dist(u,t).toFixed(1)+' m',6);}
 return t;
};

/* ---- where he aims ----------------------------------------------------------------------------------------------------- */
/* Aims at the head and at the body, in all and by the minute of the battle. */
/* The opening shots (not the failure drill, which is doctrine at any belief) by his belief: what the lesson changes. */
P.policeAimTally=function(head     ,th     ,drill     ){const k=this.policeKnowStats(),m=Math.floor(this.time/60),b=k.aimsByMinute[m]||(k.aimsByMinute[m]={head:0,body:0});
 if(drill)k.drillShots=(k.drillShots||0)+1;
 const band=th==null||drill?null:th<.5?'low':'high',B=band&&(k.aimsByBelief||(k.aimsByBelief={low:{head:0,body:0},high:{head:0,body:0}}))[band];
 if(head){k.headAims++;b.head++;if(B)B.head++;}else{k.bodyAims++;b.body++;if(B)B.body++;}};
const shareIn=(w     ,h     ,s     ,d     )=>{const e=2*s*d;return Math.min(1,w/Math.max(e,1e-6))*Math.min(1,h/Math.max(e,1e-6));};
/* Body hits that figure has taken that he made or watched. */
P.trunkHitsSeen=function(u     ,f     ){const e=f&&f._pev&&f._pev[u.id];return e?e.own+e.watched:0;};
/* What those body hits have taught him so far: each hit is evidence once, when it is plain it did not stop the figure:
   three seconds on and it is still going, or the moment he goes to the head because it is still coming. */
P.policePayTrunk=function(u     ,f     ,why     ){
 const e=f&&f._pev&&f._pev[u.id];if(!e||!live(u))return 0;
 const E=LESSONS.evidence,own=e.own-e.paidOwn,w=e.watched-e.paidW;
 let th=0;
 if(own>0){th=this.evidence(u,'head',E.ownTrunk*own,{why:why||'his body hits did not stop it',from:f.id});e.paidOwn=e.own;}
 if(w>0){th=this.evidence(u,'head',E.watchedTrunk*w,{why:'watched body hits not stop it',from:f.id});e.paidW=e.watched;}
 return th;
};
const baseHead=P.headShotBetter;
if(baseHead)P.headShotBetter=function(u     ,target     ){
 if(!on()||!u||!u.police)return baseHead.call(this,u,target);
 if(!target||!target.zombie||target.dead||u.vehicle)return false;
 const spec=this.weaponSpec?this.weaponSpec(u):null,energy=spec&&spec.energy||0,HEAD=S.headModel;
 if(!HEAD||energy<HEAD.skull)return false;
 const d=Math.max(1,dist(u,target)),s=this.expectedSpread(u,target);
 const f=target.posture==='prone'?.5:target.posture==='crouch'?.7:1;
 const pHead=shareIn(HEAD.w,HEAD.h*f,s,d),pBody=shareIn(HEAD.bodyW,HEAD.bodyH*f,s,d);
 if(!(pHead>0))return false;
 /* The failure drill: two body hits and it still comes. */
 if(this.trunkHitsSeen(u,target)>=KNOW.failure){
  if(!target._drilled||!target._drilled[u.id]){(target._drilled||(target._drilled={}))[u.id]=true;this.policeKnowStats().failureDrills++;
   this.policeLog('DRILL',u,'two to the body and it is still coming: the head',6);}
  this.policePayTrunk(u,target,'two to the body and it kept coming');
  u.police.aim={head:true,th:this.lesson(u,'head'),t:this.time,drill:true};return true;
 }
 const th=this.lesson(u,'head');
 if(th<KNOW.weigh){u.police.aim={head:false,th,t:this.time};return false;}
 const hits=Math.min(KNOW.maxHits,1/Math.max(1e-6,1-th));
 const head=1/pHead<hits/Math.max(pBody,1e-6);
 u.police.aim={head,th,t:this.time};
 return head;
};

/* ---- the ladder short of the gun (police-ai.js asks on his think) ------------------------------------------------------ */
/* One look at what is in front of him: the nearest figure he sees that is coming, and what he does about it, short of
   shooting (shooting is selectTarget's, above). Returns {fig, did} or null. */
P.policeLadder=function(u     ,role     ){
 if(!on()||!u||!u.police||!live(u)||u.incapacitated)return null;
 let fig=null,fd=Infinity;
 for(const id of u.seen||[]){const f=this.entity(id);if(!f||!f.zombie||!f.alive)continue;const d=dist(u,f);if(d<fd){fd=d;fig=f;}}
 if(!fig||fd>KNOW.command.reach)return null;
 const r=this.policeReadNow(u,fig),now=this.time;
 const deadly=this.policeDeadly(u,fig);
 u.angle=CinderDMath.atan2(fig.y-u.y,fig.x-u.x);
 if(deadly)return{fig,did:'deadly',why:deadly};
 /* Commands: a shout (or a word, if he believes noise brings them). */
 if(now>=(u.police.cmdNext||0)){
  u.police.cmdNext=now+KNOW.command.every;
  if(r.cmdAt==null){r.cmdAt=now;r.d0=fd;r.cx=fig.x;r.cy=fig.y;}
  r.cmds++;this.policeKnowStats().commands++;
  const quiet=this.lesson(u,'noise')>=.6;
  const reach=quiet?KNOW.command.spoken:KNOW.command.shout;
  this.policeShout(u,reach,quiet?'quiet':'command');
  this.policeLog('CMD',u,quiet?'"Police. Stop there."':'"POLICE! STOP! GET ON THE GROUND!"',6);
  u.intent=quiet?'Talking to it: "Police. Stop there."':'Commands: "Police! Get on the ground!"';
  return{fig,did:'command'};
 }
 /* The TASER: the contact officer (or a man alone) while the cover officer keeps his gun on it. */
 const T=u.police.taser;
 if((role!=='cover')&&!(fig.taserUntil>now)&&T&&T.cartridges>0&&fd>=KNOW.taser.lo&&fd<=KNOW.taser.hi&&r.cmdAt!=null&&now-r.cmdAt>=1){
  if(u.police.taserUp==null){u.police.taserUp=now+(S.taserModel?S.taserModel.draw:1.4);u.cooldown=Math.max(u.cooldown||0,S.taserModel?S.taserModel.draw:1.4);
   u.intent='TASER out';return{fig,did:'taser-draw'};}
  /* Set, then fire: a man moving does not put two probes where he means to. */
  if(now>=u.police.taserUp&&u.path&&u.path.length){u.path=[];return{fig,did:'taser-draw'};}
  if(now>=u.police.taserUp){
   u.police.taserUp=null;
   const res=this.taserFire?this.taserFire(u,fig):{fired:false};
   u.intent=res.lockout?'TASER: it is down':res.fired?'TASER: '+(res.why||'no effect'):'TASER: '+(res.why||'nothing');
   return{fig,did:'taser',res};
  }
  return{fig,did:'taser-draw'};
 }
 if(fd<=KNOW.oc&&u.police.oc>0&&!(T&&T.cartridges>0)&&r.cmdAt!=null){this.ocSpray?.(u,fig);return{fig,did:'oc'};}
 return{fig,did:'watch'};
};
/* A shout or a word: what the infected hear (sound-level.js when it is there; outbreak.js's noise otherwise), and the
   officers near who hear the words. */
P.policeShout=function(u     ,reach     ,kind     ){this.policeSound('shout',u.x,u.y,reach,u.id,kind==='quiet');};

/* A man held fires from retention, his gun hand pushed about in the struggle (EST about 25 degrees either way with a
   pistol): what being attacked does to his shooting here is in his hands, physically (police notes §6; precinct.md §3.4),
   not a dulling of anything he sees. Any man held, in a battle with police in it. */
/* The 6.2 review — HELD BY ONE OF THEM, IN ANY BATTLE. The hands were an officer's only: a soldier held at arm's length
   shot as if they were free, so his head shot at one to three metres was always "sure", the time decision (fire-modes.js
   zFirePlan, whose spread is this one) gave the desperate man aimed pairs at the heads, and "if desperate, full auto"
   never came (the siege of 12: 0 of 833 rounds on automatic, with four to nine of them within 3 m of a man). The
   struggle is in his hands whoever he is: a man held by one of the infected fires from retention in every battle. The
   sum then finds the head no longer sure, and the desperate rule reaches the magazine, as it was written to.
   S.heldHandsModel.on is the switch (S.livingSwitches): off, the police battle's rule alone, as before. */
const HELD={on:true,stats:{held:0}};
S.heldHandsModel=HELD;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('heldHandsModel'))L.push('heldHandsModel');}
const heldByInfected=(sim     ,u     )=>{const h=sim.entity?sim.entity(u.melee.grappledBy):sim.units[u.melee.grappledBy];return !!(h&&h.zombie&&h.alive);};
const baseSpreadFn=P.baseSpread;
if(baseSpreadFn)P.baseSpread=function(u     ,target     ,crossing     ){
 const b=baseSpreadFn.call(this,u,target,crossing);
 if(!u||u.zombie||!u.melee||u.melee.grappledBy==null)return b;
 if(on()&&this._policeBattle)return b+KNOW.held;
 if(HELD.on&&heldByInfected(this,u)){HELD.stats.held++;return b+KNOW.held;}
 return b;
};

/* One of them coming for him is a threat felt, as a man shooting at him is (experience.js's fire calm): fall-of-shot.js
   counts an enemy who is not firing as watched rather than feared, which is right for a soldier across a field and
   wrong for a man with something that bites walking at him and not stopping. Felt as a contact at ten metres, twice
   that at arm's length (EST). Stress through the hands (Nieuwenhuys & Oudejans 2012), not through the eyes. In a
   battle with police in it; the infected modes' soldiers are 6.1's until the integrator says otherwise. */
const baseThreat=P.threatFelt;
if(baseThreat)P.threatFelt=function(u     ){
 const f=baseThreat.call(this,u);
 if(!on()||!this._policeBattle||!u||u.zombie||!u.seen||!u.seen.length)return f;
 let close=Infinity;
 for(const id of u.seen){const z=this.entity(id);if(!z||!z.zombie||!z.alive||!z.zs||z.zs.mode!=='HUNT')continue;const d=dist(u,z);if(d<close)close=d;}
 if(close>KNOW.threat.far)return f;
 const k=S.fireCalmModel?S.fireCalmModel.contact:.45;
 return Math.max(f,k*(1+clamp((KNOW.threat.far-close)/KNOW.threat.far,0,1)));
};

/* ---- his shots, counted as the research counts them (precinct.md §3.4; police notes §6) ------------------------------ */
/* Each trigger pull of an officer's is a shot, tagged with whether he was being attacked when he fired (held, or one of
   them within arm's length of him) and its range band (inside 7 yards, 6.4 m, or beyond); a shot hit if any of its
   rounds or pellets struck one of them. These are measurements: nothing reads them. */
P.policeShots=function(){return this._policeShots||(this._policeShots={lone:{n:0,hit:0},attacked:{n:0,hit:0},near:{n:0,hit:0},far:{n:0,hit:0},ranges:[],perOfficer:{},head:0,body:0});};
let shotSerial=0;
const baseShoot=P.shoot;
P.shoot=function(u     ,target     ){
 if(!on()||!u||!u.police)return baseShoot.call(this,u,target);
 const n0=this.projectiles.length;
 const r=baseShoot.call(this,u,target);
 if(this.projectiles.length>n0&&target){
  const d=dist(u,target);
  let attacked=!!(u.melee&&u.melee.grappledBy!=null);
  /* Stage 2: with the store the squares answer it (rows near him), not a pass over every infected the battle holds. */
  if(!attacked&&this.Z)this.forInfectedNear(u.x,u.y,1.6,(f     )=>{if(!attacked&&f.zombie&&f.alive&&Math.abs(f.x-u.x)<1.6&&Math.abs(f.y-u.y)<1.6&&dist(f,u)<1.6)attacked=true;});
  else if(!attacked)for(const f of this.infectedAll()){if(f.zombie&&f.alive&&Math.abs(f.x-u.x)<1.6&&Math.abs(f.y-u.y)<1.6&&dist(f,u)<1.6){attacked=true;break;}}
  const SHOTS=this.policeShots(),shot={id:++shotSerial,ctx:attacked?'attacked':'lone',band:d<=6.4?'near':'far',hit:false};
  SHOTS[shot.ctx].n++;SHOTS[shot.band].n++;SHOTS.ranges.push(Math.round(d*10)/10);if(SHOTS.ranges.length>4000)SHOTS.ranges.shift();
  SHOTS.perOfficer[u.id]=(SHOTS.perOfficer[u.id]||0)+1;
  if(u.police.firstDeadly&&u.police.firstDeadly.shotAt==null){u.police.firstDeadly.shotAt=Math.round(this.time*10)/10;u.police.firstDeadly.d=Math.round(d*10)/10;}
  for(let i=n0;i<this.projectiles.length;i++)this.projectiles[i].policeShot=shot;
  /* Where that shot was laid (the last decision, this step): the head or the body. */
  const A=u.police.aim;if(A&&A.t>=this.time-.05)this.policeAimTally(A.head,A.th,A.drill);
 }
 return r;
};

/* ---- what teaches him ------------------------------------------------------------------------------------------------- */
const TRUNK=new Set(['chest','abdomen','torso','pelvis']),HEADR=new Set(['brain','head','face','jaw']);
const baseHit=P.applyProjectileHit;
if(baseHit)P.applyProjectileHit=function(u     ,p     ){
 const was=on()&&this._policeBattle&&u&&u.zombie&&u.alive;
 if(was&&p&&p.policeShot&&!p.policeShot.hit){const s=p.policeShot,SHOTS=this.policeShots();s.hit=true;SHOTS[s.ctx].hit++;SHOTS[s.band].hit++;}
 const r=baseHit.call(this,u,p);
 if(!was||!p)return r;
 const o=p.owner!=null?this.unitById(p.owner):null;
 const last=u.impactHistory&&u.impactHistory[u.impactHistory.length-1];
 const region=last&&last.time===this.time?last.region:null;
 if(!region)return r;
 if(!TRUNK.has(region))return r;
 /* Who saw it go in: the shooter, if he is an officer, and every officer with it in his sight. */
 const ev=u._pev||(u._pev={});let any=false;
 for(const v of this.units){
  if(!v.police||!live(v)||v.zombie)continue;
  if(v!==o&&!(v.seen&&v.seen.includes(u.id)))continue;
  const e=ev[v.id]||(ev[v.id]={own:0,watched:0,paidOwn:0,paidW:0});
  if(v===o)e.own++;else e.watched++;any=true;
 }
 if(any)this.livingAt?.(this.time+KNOW.trunkCheck,'policeTrunk',u.id,null);
 return r;
};
/* Three seconds after a body hit: still going? Then it taught the man who made it and the men who watched. */
if(S.livingOn)S.livingOn('policeTrunk',function(           ev     ){
 if(!on())return;
 const f=this.unitById(ev.a);
 if(!f||!f.alive||f.dead||f.incapacitated||!f._pev)return;
 for(const id in f._pev)this.policePayTrunk(this.unitById(id),f);
});
/* A head hit that drops one; and a TASERed one getting up. */
const baseIncap=P.incapacitate;
P.incapacitate=function(u     ,dead     ,reason     ){
 const was=on()&&this._policeBattle&&u&&u.zombie&&u.alive;
 const r=baseIncap.call(this,u,dead,reason);
 const last=was&&!u.alive&&u.impactHistory&&u.impactHistory[u.impactHistory.length-1];
 if(last&&last.time>=this.time-.05&&HEADR.has(last.region)){
  const by=last.owner!=null?this.unitById(last.owner):null;
  this.witnessLesson('headDrop',u,{by:by&&by.police?by.id:null});
 }
 return r;
};
P.onTaserRise=function(t     ){if(on()&&this._policeBattle)this.witnessLesson('taserRise',t);};
/* The dead getting up: area A's P.riseDead when it is there; otherwise outbreak.js's rising, found by its mark. */
const baseRise=P.riseDead;
if(baseRise)P.riseDead=function(u     ){
 const r=baseRise.apply(this,arguments);
 if(on()&&this._policeBattle&&u){u._riseSeen=true;const z=r&&r.zombie?r:this.policeRisenAt(u);if(z)this.witnessLesson('rise',z);}
 return r;
};
P.policeRisenAt=function(u     ){
 let best=null,bd=2;
 if(this.Z){this.forInfectedNear(u.x,u.y,2,(z     )=>{if(!z.zombie||!z.alive||Math.abs(z.x-u.x)>bd||Math.abs(z.y-u.y)>bd)return;const d=dist(z,u);if(d<bd){bd=d;best=z;}});return best;}
 for(const z of this.infectedAll()){if(!z.zombie||!z.alive||Math.abs(z.x-u.x)>bd||Math.abs(z.y-u.y)>bd)continue;const d=dist(z,u);if(d<bd){bd=d;best=z;}}
 return best;
};

/* Once a second, for each officer: the risings found by their mark (when area A's riseDead is not there), arrivals
   that came at a noise, and saying what he has learnt. */
/* Registered when the first officer is made (a battle with police in it), so a battle without them has no work of
   this file on its lanes. */
P.policeKnowLane=function(){if(KNOW.laned||!S.bodyLane)return;KNOW.laned=true;S.bodyLane('slow','policeKnow',policeSecond);};
function policeSecond(           u     ){
 if(!u.police||!on()||!live(u)||u.zombie)return;
 const now=this.time;
 /* Risings, once a second for the battle (the first officer on his beat does it). */
 if(!baseRise&&this._policeRiseScan!==Math.floor(now)){
  this._policeRiseScan=Math.floor(now);
  for(const d of this.units){if(d.risen&&!d._riseSeen){d._riseSeen=true;const z=this.policeRisenAt(d);if(z)this.witnessLesson('rise',z);}}
 }
 /* Arrivals at a noise: one he now sees for the first time that was drawn to a shot or a siren. */
 const O=this.outbreak,N=KNOW.noise;
 if(O&&O.noise&&now>=(u.police.noiseAt||0)){
  const known=u.police.known||(u.police.known={});
  for(const id of u.seen||[]){
   if(known[id])continue;known[id]=1;
   const f=this.entity(id);if(!f||!f.zs||!f.zs.target||(f.zs.mode!=='ALERT'&&f.zs.mode!=='HUNT'))continue;
   const drew=O.noise.some((n     )=>(n.kind==='rifle'||n.kind==='mg'||n.kind==='siren'||n.kind==='shout')&&now-n.at<N.within&&Math.hypot(n.x-f.zs.target.x,n.y-f.zs.target.y)<N.near);
   if(drew){this.evidence(u,'noise',LESSONS.evidence.noiseArrival,{why:'it came at the noise',from:f.id});u.police.noiseAt=now+N.every;break;}
  }
 }
 /* Saying it: a shout to whoever is near, and the radio. */
 for(const name of LESSONS.names){
  if(!this.lessonWorthTelling(u,name))continue;
  this.lessonSaid(u,name);
  const text=LESSON_WORDS[name];
  /* Not shouted, when what he has learnt is that noise brings them: said to those beside him, and on the air. */
  const quiet=name==='noise',R=quiet?KNOW.command.spoken:18;
  this.policeShout(u,quiet?KNOW.command.spoken:KNOW.command.shout,quiet?'quiet':'shout');
  for(const v of this.units){
   if(v===u||!live(v)||v.zombie||v.team!==0||Math.abs(v.x-u.x)>R||Math.abs(v.y-u.y)>R||dist(u,v)>R)continue;
   this.tellLesson(u,v,name,v.police?(u.police.role==='SERGEANT'?'sergeant':'officer'):'officer');
  }
  this.policeLog('LESSON',u,'"'+text.shout+'"',10);
  this.policeRadio?.(u,{type:'LESSON',lesson:name,priority:'priority',text:text.radio});
 }
}
const LESSON_WORDS     ={
 head:{shout:'Aim for the head!',radio:'Body shots are not stopping them. Aim for the head.'},
 noise:{shout:'Keep it quiet!',radio:'They are coming to the noise. Kill your sirens.'},
 bite:{shout:'Don\'t let them bite you!',radio:'Be advised, the bitten are turning.'},
 rise:{shout:'They\'re getting back up!',radio:'Be advised, the dead are getting back up.'}
};
S.lessonWords=LESSON_WORDS;
})();
