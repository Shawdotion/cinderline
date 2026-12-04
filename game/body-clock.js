/* GENERATED from src/body-clock.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Weight 6.1 — a load slot, kept by the frame (PLAN-61 Appendix A) so that index.html need not change again.
   Owner: Physio (W3, stages P1-P4).
   The body clock: phases, lanes (fast, tick, slow), bodyDue/bodyNow/bodyFlush, arousalOf and threatOf.

   Living 1 (the spine; LIVING-PLAN §2.6) fills the slot with the lanes and nothing else: the scheduler that 61-physio
   §2.2-2.3 specifies, under the names its parked branch (w61-physio) uses, so that Physio's work merges onto this file
   rather than beside it, and the lanes the living town needs added to it. Nothing in 6.1 registers work on a lane, so
   loading this changes no battle.

     fast      every step.
     tick      five times a second (K = 6 steps at 1/30 s), each on his own beat: a man's id mod K, or a row's stable id.
     slow      once a second (K = 30), on a beat that falls on one of his ticks (30 is a multiple of 6).
     minutes   once a simulated minute (K = 1,800), on a beat that falls on one of his slow beats (1,800 is a multiple
               of 30): households indoors, a group's quiet reviews, works staff, spoilage. LIVING-PLAN §2.6 writes the
               phase as "id mod 60" in seconds; on steps it is id mod 1,800, the same minute, spread over its steps.
     events    when due, in (time, seq) order: the battle's heap and the town's heap (living.js, S.EventHeap).

   Why beats: the work is the same, but spread. 61-physio measured the heart's targets on a landing: 443-446 men on one
   step in six unphased, 74 a step phased; the same total, a sixth of the peak. A beat is the integer step count and the
   id, never the float time, so no boundary jitters, and K follows dt (round(1/(hz·dt))), so a lane keeps its rate in
   seconds when the step changes (battle-scale.js steps at 30 Hz or faster).

   6.1 already asks it. Move's locomotion.js stands in for bodyEvery, bodyDue and bodyNow until this file has them, and
   gives way to them when it has (it loads later): a man's caps are worked out on his tick. So these three must answer
   as its stand-ins do, on or off: his phase is its idn (a number id as it is, a string by its hash), the step is the
   one under way, and the step's beginning (bodyBegin) is kept whether the lanes run or not. The proofs check it
   (proofall.cjs with the living switches off, and on).

   Phases come from stable ids only (R36): a man's id, a person's register id, an infected's person id, a row's
   permanent id; never an index into a packed array that compaction can move. A string id takes a hash.

   Register work:
     S.bodyLane(lane, name, fn)            fn.call(sim, u, seconds) for each man of this.units on his beat, at the end of
                                            the step, in the order of the roll ('fast', 'tick', 'slow', 'minutes').
     S.rowLane(lane, name, {ids, run})     ids.call(sim) gives the stable ids of the rows (an array: hand back a new
                                            one, or a longer one, when the rows change), run.call(sim, id, seconds) for
                                            each row on its beat, in the order of that array. LIVING-PLAN Appendix B's
                                            P.onLane(lane, fn) is this.
   Ask:
     P.laneDue(lane, id) / P.bodyDue(u, lane)   is it his beat this step (bodyDue also: an event this step, a moment
                                                 he was waiting for).
     P.bodyEvery(lane, dt), P.bodyDelta(lane), P.bodyStepNo(), P.bodyNow(u), P.bodyEventSince(u, n).
   Work registered again under the same name replaces the old. Lanes run in the order they were registered (the order
   of index.html), after the step's own work: the step frame's end hook 'bodyClock' (step-frame.js), first of the end.

   S.bodyClockModel.on is the switch, listed in S.livingSwitches. Off, no lane runs; the beat is kept for Move. */
(function(){
'use strict';
const {Simulation:S}=CinderSim,P=S.prototype;

const CLOCK     ={
 on:true,
 /* The lanes, in Hz (61-physio §2.2): five a second for what drives a heart (a beat-to-beat quantity) and for an
    excited infected's senses; once a second for learning, batteries, the county's rows and the town's barrier; once
    a minute for households indoors and works staff (LIVING-PLAN §2.6). */
 tick:5,slow:1,minutes:1/60,
 lanes:[],
 /* What has run (the tests). */
 stats:{runs:0,calls:0}
};
S.bodyClockModel=CLOCK;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('bodyClockModel'))L.push('bodyClockModel');}
const LANES=['fast','tick','slow','minutes'];
/* Registered again under the same name: replaced; registered as null: taken off. */
function register(lane     ,name     ,e     ){
 if(!LANES.includes(lane))throw new Error('body clock: no lane '+lane+' (fast, tick, slow, minutes)');
 const i=CLOCK.lanes.findIndex((l     )=>l.name===name);
 if(!e){if(i>=0)CLOCK.lanes.splice(i,1);return;}
 if(i>=0)CLOCK.lanes[i]=e;else CLOCK.lanes.push(e);
}
S.bodyLane=function(lane     ,name     ,fn     ){register(lane,name,fn?{lane,name,fn,rows:null}:null);};
S.rowLane=function(lane     ,name     ,spec     ){register(lane,name,spec?{lane,name,fn:null,rows:spec}:null);};

/* ---- the beat ---------------------------------------------------------------------------------------------------- */
/* A man's or a row's phase id: locomotion.js's idn to the bit (a number as it is, |0; a string by its hash), since Move
   asks bodyDue for its caps. A bucket takes it modulo K, made positive. */
const idOf=(i     )=>{if(typeof i==='number')return i|0;let n=7;const s=String(i);for(let k=0;k<s.length;k++)n=n*31+s.charCodeAt(k)|0;return n<0?-n:n;};
const slot=(id     ,K     )=>((idOf(id)%K)+K)%K;
const idn=(u     )=>idOf(u&&typeof u==='object'?u.id:u);
S.lanePhaseId=idOf;
/* The clock runs when it is on and the step frame is loaded (its hooks keep the lanes' time). */
P.bodyClockOn=function(){return CLOCK.on===true&&typeof S.stepFrameOrder==='function';};
/* Steps in a lane's period ('fast', 'tick', 'slow', 'minutes', or a rate in Hz) at this dt. */
P.bodyEvery=function(lane     ,dt     ){
 if(lane==='fast')return 1;
 const hz=typeof lane==='number'?lane:CLOCK[lane];
 return Math.max(1,Math.round(1/(hz*(dt||this._bodyDt||1/30))));
};
/* The step being fought (in a step), or the next one (between steps). */
P.bodyStepNo=function(){return this.inStep&&this._bodyStep!=null?this._bodyStep:this.tick+1;};
/* Is this his beat at step n of period K. */
P.bodyBeat=function(u     ,n     ,K     ){return(n+idn(u))%K===0;};
/* Is it the beat of stable id `id` (a man, or a row's id) on a lane this step. */
P.laneDue=function(lane     ,id     ){return(this.bodyStepNo()+idOf(id))%this.bodyEvery(lane||'tick')===0;};
/* Due on a lane this step: his beat, an event this step (bodyNow), or a moment he is waiting for. */
P.bodyDue=function(u     ,lane     ){
 const n=this.bodyStepNo();
 return(n+idn(u))%this.bodyEvery(lane||'tick')===0||u._bodyNow===n||u._bodyNext!=null&&u._bodyNext<=n;
};
/* An event: something happened to him this step that whoever caches anything of his body should look at again. */
P.bodyNow=function(u     ){if(u)u._bodyNow=this.bodyStepNo();};
/* Has anything happened to him since step `n` (for a cache kept with the step it was made in). */
P.bodyEventSince=function(u     ,n     ){return u._bodyNow!=null&&u._bodyNow>n;};
/* Seconds since the last beat of a lane, for those on their beat this step (the same for all of them). */
P.bodyDelta=function(lane     ){
 if(lane==='fast')return this._bodyDt||1/30;
 const d=this._bodyDelta;return d&&d[lane]!=null?d[lane]:this.bodyEvery(lane)*(this._bodyDt||1/30);
};
/* Once a step, before anything of the step is done: the step's number and dt, and each lane's seconds since those on
   their beat this step last had it. Each lane keeps the time its beats last fell, by step mod K. */
P.bodyBegin=function(dt     ){
 const n=this.tick+1;
 if(this._bodyBegun===n)return;
 this._bodyBegun=n;this._bodyStep=n;this._bodyDt=dt;
 const D=this._bodyDelta||(this._bodyDelta={}),R=this._bodyRings||(this._bodyRings={});
 for(const lane of ['tick','slow','minutes']){
  const K=this.bodyEvery(lane,dt);
  let r=R[lane];if(!r||r.length!==K){r=R[lane]=new Float64Array(K);r.fill(this.time);}
  const i=n%K,end=this.time+dt;
  D[lane]=end-r[i];r[i]=end;
 }
};
/* The men whose beat it is on a lane of period K this step, in the order of the roll: the roll is kept sorted into
   buckets by beat, made again when the roll is another list or has grown. */
P.bodyBucket=function(K     ,n     ){
 const units=this.units;let B=this._bodyBuckets;
 if(!B||B.of!==units||B.len!==units.length){B=this._bodyBuckets={of:units,len:units.length,byK:new Map()};}
 let by=B.byK.get(K);
 if(!by){by=[];for(let p=0;p<K;p++)by.push([]);for(const u of units)by[slot(u&&u.id,K)].push(u);B.byK.set(K,by);}
 return by[(K-n%K)%K];
};
/* The same for a lane's rows, kept on the work's own entry. */
function rowBucket(sim     ,e     ,K     ,n     ){
 const ids=e.rows.ids.call(sim)||[];let B=e._b;
 if(!B||B.sim!==sim||B.of!==ids||B.len!==ids.length){B=e._b={sim,of:ids,len:ids.length,byK:new Map()};}
 let by=B.byK.get(K);
 if(!by){by=[];for(let p=0;p<K;p++)by.push([]);for(let i=0;i<ids.length;i++)by[slot(ids[i],K)].push(ids[i]);B.byK.set(K,by);}
 return by[(K-n%K)%K];
}

/* ---- the hooks (step-frame.js runs them: 'bodyClock' first at the start and first at the end of every step) ------ */
const hooks=S.onStepStart&&S.onStepEnd;
if(hooks){
 /* The beat is begun every step, on or off: Move reads it (above). */
 S.onStepStart('bodyClock',function(           dt     ){this.bodyBegin(dt);});
 S.onStepEnd('bodyClock',function(           dt     ){
  if(!CLOCK.on||!CLOCK.lanes.length)return;
  const n=this._bodyStep!=null?this._bodyStep:this.tick;
  for(let li=0;li<CLOCK.lanes.length;li++){
   const e     =CLOCK.lanes[li],K=this.bodyEvery(e.lane,dt),secs=this.bodyDelta(e.lane);
   if(e.rows){const due=rowBucket(this,e,K,n),run=e.rows.run;for(let i=0;i<due.length;i++)run.call(this,due[i],secs);CLOCK.stats.calls+=due.length;}
   else{const due=K===1?this.units:this.bodyBucket(K,n),fn=e.fn;for(let i=0;i<due.length;i++)fn.call(this,due[i],secs);CLOCK.stats.calls+=due.length;}
  }
  CLOCK.stats.runs++;
 });
}
})();
