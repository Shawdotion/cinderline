/* GENERATED from src/sound-tap.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Tap 7.0.13 — the ear's side of the battle: one tap on what the battle does, one clock, one ledger of voices.

   The battle knows the energy, calibre, material, angle, load and effort behind every sound it makes, and almost none
   of it reached the ear, for reasons of plumbing rather than of sound:

     - what the battle said went through one payload builder (weapons.js) that kept a place, a key and a few flags and
       dropped the rest; and an event of a kind the page did not know (a siren, a ramp, a stoppage's click, a taser, a
       barricade torn at, a shout) fell through to the gunshot at the bottom of soundscape.js and played as a carbine;
     - every sound was played at the moment the frame ran, not the moment it happened: a frame runs several of the
       battle's steps, so at double speed, or after a slow frame, a machine gun's burst came out in clumps;
     - the voices went to whoever came first: the forty-fourth sound of a fight was refused, however loud.

   This file is the cure for all three, and the floor every later edition of the sound stands on. Nothing in it writes
   to the battle or asks the battle anything but where the ground is (heightAt, a pure read); headless none of it is
   loaded, and the eleven proof battles and the page's own parity test say the battle is the same to the bit.

     THE RAW RECORD  The battle's sound call is watched at its outlet (outlet.js), outermost of all its own wrappers (One
                     way 7.247; it was this file's wrapper): what was passed to it (the man,
                     the round, the vehicle, as they are at that moment) is kept for as long as the call lasts, and a
                     reader of the sound gets it beside the payload. A man's facing then is the line of his shot
                     (senses.js turns him to it for the length of the call), so what is heard can be aimed by it.
     THE CLAIMS      Every kind of sound has an owner: soundscape.js for the kinds it has always played, a later file for
                     what it takes over (claim), and this file's own stand-ins for the six that had none. A kind nobody
                     owns is named once in the console and plays nothing; it never becomes a gunshot again.
     THE CLOCK       Each event is played at its own battle time, mapped to the audio clock: when(t) = anchor + (t -
                     anchor's battle time) / rate, the rate the battle is actually being shown at, per second of the
                     clock the sound is played on (measured, so a big battle at 0.4 of real time is heard at 0.4 too,
                     in step with what is drawn, and an audio thread that falls behind is followed), with a lead just
                     long enough that every step of a long frame lands in the future and none is bunched at now: a few
                     milliseconds in a steady game, a frame's worth when frames run several steps (below).
     THE READERS     onFrame, afterStep (after each of the battle's steps: a frame can be ten of them, and a reader of
                     the segment ring must not lose one), onRoundEnd (every round that ended in a step, at the end time
                     of its last flight segment, including the ones fired and ended in the same step, which a look at
                     the rounds between steps never sees; rounds that run out of life or fly off the map are not
                     strikes and are not reported), each with the round's shift from its report.
     THE REPORT'S STEP A man's round is flown in the step he fires it, so by the ring it leaves a step before its
                     report; every reader times a round from its report, by one rule kept here (below), so a round's
                     strikes and its crack are heard in the order they happened.
     THE LEDGER      One scale, the level that reaches the ear in dB (soundscape.js heard() stamps it), and one count of
                     forty-four voices, each held from when its sound begins to when it ends: a new sound louder than the
                     quietest it overlaps takes its voice, with a 10 ms fade; voices, cries, effort and the rest have
                     budgets inside the forty-four; priority sounds and flash words are never taken, and words being
                     said only by a flash word. What is given up, and what the cheap gate turns away, is summed by bearing
                     into eight sectors (din), the distant fight a later edition will play.
     THE GRID        The buildings in 32 m cells, so placing a sound asks only the buildings near its line, not every
                     building on a two-kilometre map three times over.
   And small things the later editions need: a cheap gate before placing, the rear shelf (−4 dB above 4 kHz behind the
   head, through a man's eyes only), Doppler as a playback rate, the gallery microphone's offline clock. */
(function(root){
'use strict';
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
const LEAD={min:.006,margin:.004,max:.25,fall:.06,drift:.05,rateStep:.05,slew:.1,window:3,squeeze:.5};
const GATE={below:12};                                   // dB under the floor at which the cheap gate turns a sound away
/* (Every voice) the sounds' budgets (cries, effort, grains) three times what they were, with the count (the page's
   Player, gunaudio.js VOICE_COUNT), and a sound is cut for another only when the other masks it (VOICE: below). Words
   keep theirs (speech, radio, and the contact reports' three inside speech: SUB_BUDGET), as they were: the drill's calls
   and the orders are to be made out, and a word is not unsaid for another. */
const BUDGET     ={speech:6,cries:9,effort:12,grains:6,radio:2},WORDS     ={speech:1,radio:1};
const LOOP_BUDGET=36,ENGINE_KINDS=new Set(['engine','tracks','traverse','rotor']);
/* mask: dB under a newcomer at which a playing sound is masked by it (EST: so far under a louder sound overlapping it, a
   sound is not heard: the louder spreads over its bands and the ear's own reflex and stun follow it); fade: how long a
   masked sound takes to go (s); over: how far past the count and the budgets sounds come in before anything heard is cut */
const VOICE     ={mask:25,fade:.03,over:1.5};
const CAT_OF     ={scream:'cries'},CAT_DB     ={radio:75,speech:70,cries:70,effort:60,grains:50,world:60};
const DIN={tau:1};
const T     ={enabled:true,offline:null,din:new Float64Array(8),worklets:[],players:[],
 stats:{sounds:0,unknown:0,gated:0,admitted:0,stolen:0,refused:0,over:0,masked:0,loopOver:0,loopRefused:0,loopStolen:0,strikes:0,expired:0,exits:0,
  reanchors:0,drifts:0,turns:0,shakesHeld:0,since:0}};
root.CinderTap=T;
const HEAR       =[],STEP       =[],ENDS       =[],FRAME       =[];
const warned=new Set();
function warn(what     ,e      ){if(warned.has(what))return;warned.add(what);if(typeof console!=='undefined')console.warn('Cinderline tap: '+what,e||'');}
T.onSound=(fn     )=>{HEAR.push(fn);return fn;};
T.afterStep=(fn     )=>{STEP.push(fn);return fn;};
T.onRoundEnd=(fn     )=>{ENDS.push(fn);return fn;};
T.onFrame=(fn     )=>{FRAME.push(fn);return fn;};
T.off=(fn     )=>{for(const L of [HEAR,STEP,ENDS,FRAME]){const i=L.indexOf(fn);if(i>=0)L.splice(i,1);}};

/* ---- the battle's side: three watches at its outlet (below) --------------------------------------------------------- */
const RAW       =[];                    // type, p, type, p ... of the sound calls under way, the innermost last
const READERS       =[];
function ringReader(){
 /* A reader of the segment ring from where it last read; how many it lost to the ring's wrapping (none expected: if
    any are ever lost, the cap is raised through S.segmentRingModel, which only the page reads). While the tap is off
    (the microphone's silent prelude) every reader is moved on with the ring, so what it is handed when the tap comes
    back on is what was flown since, not the prelude's backlog of strikes and cracks, and the prelude is not counted
    as lost. */
 const r     ={seq:-1,lost:0,sim:null};
 r.drain=function(s     ,fn     ){
  const R=s&&s.segmentRing;if(!R)return 0;
  if(r.sim!==s||r.seq<0||r.seq>R.seq){r.sim=s;r.seq=R.seq;return 0;}
  let from=r.seq;if(R.seq-from>R.cap){r.lost+=R.seq-from-R.cap;from=R.seq-R.cap;}
  if(fn)for(let q=from;q<R.seq;q++)fn(R,q%R.cap,q);
  const n=R.seq-from;r.seq=R.seq;return n;
 };
 r.skip=function(s     ){const R=s&&s.segmentRing;if(R){r.sim=s;r.seq=R.seq;}};
 READERS.push(r);
 return r;
}
T.ringReader=ringReader;
T.ring=ringReader();
/* The report's step. The battle moves its clock on, then the men fire, then the rounds fly (sim.js step), so a man's
   round is flown its whole firing step in the step it is fired, and by the ring it leaves a step before its report. A
   mount fires after the rounds have flown, and its round flies from the next step, from its report's own moment. So a
   round's shift is its report's time less the start of its first segment, from nothing to a step and a half (else
   none: a fragment, a round whose report was not heard), taken as the round first flies, before a later shot of the
   same gun can be heard (a machine gun firing every step would otherwise lend its next report to the round before).
   onRoundEnd hands it on with each round's end, roundShift(p) gives it for a round in hand (a strike), and
   reportShift(who, t0, s) for a round's first segment on the ring (a crack), so every reader times a round alike. */
const SHOTS=new Set(['rifle','mg','cannon','rocket']);
const REPORTS=new WeakMap(),SHIFT=new WeakMap(),FLOWN=new WeakMap();
function reportsOf(s     ){let m=REPORTS.get(s);if(!m)REPORTS.set(s,m=new Map());return m;}
function shiftFrom(s     ,who     ,t0     ,h     ){
 const m=REPORTS.get(s),at=m&&who!=null?m.get(who):undefined;if(at===undefined)return 0;
 const d=at-t0;return d>=0&&d<=h*1.5?d:0;
}
T.roundShift=(p     )=>SHIFT.get(p)||0;
T.reportShift=function(who     ,t0     ,s     ){
 if(!s)return 0;
 const f=FLOWN.get(s);if(f&&f.t0===t0&&f.by.has(who))return f.by.get(who);
 return shiftFrom(s,who,t0,s.stepSeconds||1/60);
};
let E0=new Float64Array(64);
const NEW=new Set();
/* When a round that ended in this step ended: the end time of the newest segment since the call that ends where the
   round is, else the step's end. A round's end is written as its segment's end (ballistics.js), so the match is exact;
   the height is left out because a round into the ground is put on it after. */
function endOf(R     ,seq0     ,p     ,t     ){
 if(R)for(let q=R.seq-1;q>=seq0&&q>=R.seq-R.cap;q--){const i=q%R.cap;if(R.bx[i]===p.x&&R.by[i]===p.y)return[R.t1[i],q];}
 return[t,-1];
}
/* Watched at the battle's outlet (outlet.js; One way 7.247: these three were the battle's outermost wrappers, put on it
   by this file): the sound call's raw record for as long as it lasts, the readers after each step, and the rounds about
   to fly and those that ended. The outlet's watch of each is outermost of the battle's own, as the wrappers were. */
const OUT=root.CinderSim&&CinderSim.Simulation.outlet;
if(OUT){
 OUT.watch('sound',{before(s     ,a     ){RAW.push(a[0],a[1]);},after(){RAW.length-=2;}});
 OUT.watch('step',{after(s     ,a     ,r     ,_     ,threw     ){
  if(threw)return;
  if(T.enabled){
   T.ring.drain(s);
   for(let i=0;i<STEP.length;i++){try{STEP[i](s,a[0]);}catch(e){warn('a reader after the step',e);}}
  }else for(let i=0;i<READERS.length;i++)READERS[i].skip(s);
 }});
 if(typeof CinderSim.Simulation.prototype.updateProjectiles==='function')OUT.watch('updateProjectiles',{
  before(s     ,a     ){
   if(!T.enabled)return null;
   const dt=a[0],old=s.projectiles,n=old.length;
   /* each round about to fly for the first time: its shift from its report (the report's step, above); its first
      segment will start at s.time - dt, as ballistics.js writes it */
   const t0=s.time-dt;let f=FLOWN.get(s);if(!f)FLOWN.set(s,f={t0,by:new Map()});f.t0=t0;f.by.clear();
   for(let i=0;i<n;i++){
    const p=old[i];if(SHIFT.has(p))continue;
    const who=p.owner??null,frag=p.kind==='fragment',d=frag?0:shiftFrom(s,who,t0,dt);
    SHIFT.set(p,d);if(!frag&&!f.by.has(who))f.by.set(who,d);
   }
   if(!ENDS.length)return null;
   const R0=s.segmentRing;
   if(E0.length<n)E0=new Float64Array(n*2);
   for(let i=0;i<n;i++)E0[i]=old[i].energy;
   return{old,n,R0,seq00:R0?R0.seq:0};
  },
  after(s     ,a     ,r     ,k     ,threw     ){
   if(threw||!k)return;
   const old=k.old,n=k.n;
   /* the ring is made by the first round that flies, and made again if its size is changed: then it is all new */
   const R=s.segmentRing,seq0=R===k.R0?k.seq00:0;
   const now=s.projectiles;NEW.clear();for(let i=0;i<now.length;i++)NEW.add(now[i]);
   const M=s.map||{w:50,h:40};
   for(let i=0;i<n;i++){
    const p=old[i];if(NEW.has(p))continue;
    /* ran out (ballistics.js: life spent or too little energy, it never flew) or left the map: not a strike */
    if(p.life<=0||E0[i]<2){T.stats.expired++;continue;}
    if(!(p.x>0&&p.y>0&&p.x<M.w&&p.y<M.h)){T.stats.exits++;continue;}
    T.stats.strikes++;
    const [t,q]=endOf(R,seq0,p,s.time);
    const sh=SHIFT.get(p)||0;
    for(let j=0;j<ENDS.length;j++){try{ENDS[j](p,t,s,q,sh);}catch(e){warn("a reader of a round's end",e);}}
   }
   NEW.clear();
  }});
}

/* ---- the clock ------------------------------------------------------------------------------------------------------ */
/* Battle time to audio time. `ok` false (paused, or not yet anchored): now. The lead is what the frames of the last
   three seconds needed: a frame of one step needs none, so in a steady game the lead is a few milliseconds and the
   sound lands with the picture. A frame that runs several steps (double speed, a slow frame) is seen coming before its
   first step: if that step's events would land before now, the line is moved on by the shortfall at once, so they
   land in the future and not all at now, and after the frame the lead is where the line then puts the drawn time
   (what is owed of a stall the frame clamp let go is not, so a quarter-second hitch at 1x leaves a lead of the 80 ms
   the frame ran, not of the quarter second). The lead held is the second largest of the three seconds' needs: slow
   frames that recur keep theirs, and a lone hitch does not keep the sound behind its picture. Once the need has gone
   it falls back by 6% of the time passing, so the sound catches its picture up at a tempo 6% quick, about the most a
   burst's beat can be pressed without its being heard (EST; two milliseconds a frame was 12% at 60 frames a second
   and 29% at 144). It may go past the frame clamp's 80 ms (game.js), which limits the battle time a frame runs, not
   the wall time between frames: a battle the machine can show only at 0.4 of real time, a picture every 200 ms, needs
   a lead of a picture's interval or its first steps bunch; it stops at a quarter second, the page's watchdog frame.
   Anchored afresh on a pause or a new battle, anchored again on a drift over 50 ms (what is already scheduled stands:
   see mapTime), turned about the present on a change of rate over 5%, and slewed a tenth of the way to the drawn clock
   each frame. */
const K     ={ok:false,A:0,T:0,r:1,lead:LEAD.min,needs:[],minSlack:Infinity,last:-Infinity,lastWhen:-Infinity,first:true,
 raised:false,prevNow:NaN,sr0:0,ask0:1,askNow:1,rateSeen:NaN,seenAt:NaN,skip:0,srs:[]};
T.clock=K;
/* Before a frame's first step: if the step it is about to take would map before now, the line is moved on by the
   shortfall. */
function preStep(s     ,now     ){
 if(T.offline||!K.ok||!s||s!==K.sim)return;                       // a battle the clock is not anchored to yet: nothing to raise
 const h=s.stepSeconds||1/60,w=K.A+(s.time+h-K.T)/K.r,short=now+LEAD.margin-w;
 if(short>0){const add=Math.min(short,LEAD.max-K.lead);if(add>0){K.A+=add;K.raised=true;}}
}
T.preStep=preStep;
/* Never before a sound already given its time, and never on top of it: an event later in the battle goes at least half
   its battle spacing after the last one. On the line they are a whole spacing apart, so the floor only bites when the
   line has been moved back under sounds already scheduled (a drift), and then it squeezes them rather than stacking. */
function mapTime(t     ,now     ){
 const O     =T.offline;
 if(O)return Math.max(now,(t-O.t0)/O.speed+O.lead);
 if(!K.ok)return now;
 let w=K.A+(t-K.T)/K.r;
 const later=t>=K.last;
 if(later){const f=K.lastWhen+(t-K.last)/K.r*LEAD.squeeze;if(w<f)w=f;}
 if(w-now<K.minSlack)K.minSlack=w-now;
 w=clamp(w,now,now+1);
 if(later){K.last=t;K.lastWhen=w;}
 return w;
}
T.mapTime=mapTime;
function clockFrame(now     ,drawn     ,rate     ,paused     ,s     ){
 K.first=true;
 if(s!==undefined&&s!==K.sim){K.sim=s;K.ok=false;}
 const raised=K.raised&&K.ok&&Number.isFinite(drawn);K.raised=false;
 if(raised){K.lead=clamp(K.A+(drawn-K.T)/K.r-now,LEAD.min,LEAD.max);K.needs.push(now,K.lead);}
 if(K.minSlack<Infinity){if(K.minSlack<0)K.needs.push(now,K.lead-K.minSlack+LEAD.margin);K.minSlack=Infinity;}
 let cut=0;while(cut<K.needs.length&&K.needs[cut]<now-LEAD.window)cut+=2;if(cut)K.needs.splice(0,cut);
 let m1=0,m2=LEAD.min;for(let i=1;i<K.needs.length;i+=2){const v=K.needs[i];if(v>m1){if(m1>m2)m2=m1;m1=v;}else if(v>m2)m2=v;}
 const fall=!raised&&Number.isFinite(K.prevNow)?clamp(now-K.prevNow,0,LEAD.max)*LEAD.fall:0;K.prevNow=now;
 const want=clamp(m2,LEAD.min,LEAD.max),lead=want>K.lead?want:Math.max(want,K.lead-fall);
 if(K.ok)K.A+=lead-K.lead;
 K.lead=lead;
 if(paused||!Number.isFinite(drawn)||!(rate>0)){K.ok=false;return;}
 const target=now+K.lead;
 const pred=K.ok?K.A+(drawn-K.T)/K.r:NaN,e=pred-target;
 if(!K.ok){K.A=target;K.T=drawn;K.r=rate;K.ok=true;K.last=-Infinity;K.lastWhen=-Infinity;T.stats.reanchors++;return;}
 if(!(Math.abs(e)<=LEAD.drift)){K.A=target;K.T=drawn;K.r=rate;T.stats.reanchors++;T.stats.drifts++;return;}
 /* a new rate turns the line about the present: the same audio time for the drawn time now, a new slope after it */
 if(Math.abs(rate-K.r)>K.r*LEAD.rateStep){K.A=pred;K.T=drawn;K.r=rate;T.stats.reanchors++;T.stats.turns++;}
 K.A-=e*LEAD.slew;
}
T.clockFrame=clockFrame;
/* The middle of the last three measures; of two, the older, until a third says which was the odd one. */
const mid3=(a     )=>a.length<3?a[0]:a[0]>a[1]?(a[1]>a[2]?a[1]:a[0]>a[2]?a[2]:a[0]):(a[0]>a[2]?a[0]:a[1]>a[2]?a[2]:a[1]);
/* The rate the battle is shown at, battle seconds a wall second: game.js's simRate, measured over half a second and
   already the speed button, the duel yard's slow motion and whatever the budget let go together. When the button or
   the slow motion changes, the last measure is scaled by the change at once, and the next two measures are not taken:
   their half seconds straddle the change. Otherwise it is the middle of the last three measures: a half second with a
   hitch in it reads two-thirds of the rate (the frame clamp let a fifth of a second go), and taken alone it would
   stretch the next half second's sound by half; a rate the machine keeps to is taken a measure later. A measure is
   simRate changed, or the same simRate 0.6 s after the last (a window is at least half a second). */
function measuredRate(s     ,wall     ){
 const sr=typeof simRate==='number'&&simRate>0?simRate:1;
 const ts=s&&s.timeScale>0&&s.timeScale<1?s.timeScale:1,ask=(typeof speed==='number'?speed:1)*ts;
 if(!(K.sr0>0)){K.sr0=sr;K.ask0=ask;K.askNow=ask;K.rateSeen=sr;K.seenAt=wall;K.skip=0;K.srs=[sr];}
 if(ask!==K.askNow){K.askNow=ask;K.skip=2;}
 if(sr!==K.rateSeen||!(wall-K.seenAt<.6)){K.rateSeen=sr;K.seenAt=wall;
  if(K.skip>0){if(!--K.skip)K.srs.length=0;}
  else{K.srs.push(sr);if(K.srs.length>3)K.srs.shift();K.sr0=mid3(K.srs);K.ask0=ask;}}
 return clamp(K.sr0*ask/(K.ask0||ask),.01,20);
}
/* How fast the audio clock runs against the wall's. The line's slope is battle seconds per second of the clock the
   sound is played on, and simRate is per wall second. On a healthy machine the two clocks keep pace; under load the
   audio thread can fall behind (this machine's ran at 0.64-0.78 of the wall in 2x play, a fresh context beside it at
   1.00), and a slope taken per wall second then runs the line ahead of the sound, so it is re-anchored again and again
   and the rounds come out of order. Measured over half seconds, the middle of the last three taken, within 2.5% of the
   wall taken as the wall's; a frame a second after the last (a hidden tab), or an audio clock that has stood still or
   gone back (a suspended or a new context), starts the measure again. */
const PACE={win:.5,gap:1,near:.025,lo:.25,hi:2};
const AP     ={w0:NaN,a0:NaN,wl:NaN,al:NaN,k:1,ks:[]};
function audioPace(now     ,wall     ){
 if(!Number.isFinite(AP.w0)||!(wall-AP.wl<PACE.gap)||now<AP.al){AP.w0=wall;AP.a0=now;}
 else if(wall-AP.w0>=PACE.win){
  if(now>AP.a0){AP.ks.push(clamp((now-AP.a0)/(wall-AP.w0),PACE.lo,PACE.hi));if(AP.ks.length>3)AP.ks.shift();
   const k=mid3(AP.ks);AP.k=Math.abs(k-1)<PACE.near?1:k;}
  AP.w0=wall;AP.a0=now;
 }
 AP.wl=wall;AP.al=now;
 return AP.k;
}
T.pace=AP;
/* The slope the line is given: battle seconds per audio second. `wall` in seconds (performance.now()/1000). */
T.rateFor=function(s     ,now     ,wall     ){return measuredRate(s,wall)/audioPace(now,wall);};

/* ---- the event in hand ---------------------------------------------------------------------------------------------- */
const CUR     ={on:false,t:0,type:null,raw:null,sim:null,when:null,now:NaN};
function currentSim(){return typeof sim!=='undefined'?sim:null;}
function currentPlayer(){return typeof audio!=='undefined'&&audio&&audio.player?audio.player:null;}
/* The audio time of the event being sounded (computed once, when something asks), or now. */
T.now=function(ctx     ){
 const c=ctx||(currentPlayer()&&currentPlayer().ctx),now=c?c.currentTime:0;
 if(!CUR.on)return now;
 if(CUR.when==null||CUR.now!==now){CUR.when=mapTime(CUR.t,now);CUR.now=now;}
 return CUR.when;
};
/* A take seeded by the event: the step, the kind and who made it, so the same event sounds the same each time. */
function eventSeed(kind     ){
 const s     =CUR.sim,r     =CUR.raw;let h=((s&&s.tick) |0)*2654435761>>>0;
 const id=r&&typeof r.id==='number'?r.id:r?Math.round((r.x||0)*97+(r.y||0)*131):0;
 h=Math.imul(h^id,16777619)>>>0;for(let i=0;i<kind.length;i++)h=Math.imul(h^kind.charCodeAt(i),16777619)>>>0;
 return h&0x7fffffff;
}

/* ---- the ledger ----------------------------------------------------------------------------------------------------- */
/* A sound holds a voice from when it starts to when it ends, not from when it is handed over: a strike 150 m off is
   handed over half a second before it is heard, a crack as long before as its flight to the ear, and counted from then
   they kept the nearer sounds out of a pool that was half empty (7.0.18's integration review: a fifth to a third of
   the strikes heard in a firefight refused, with 18-37 of the 44 voices playing). So a new sound counts, and may take
   the voice of, only the sounds whose time overlaps its own; and the ledger keeps a record for each sound still to come
   as well as each playing, four to a voice. */
const RECORDS=4;
/* Inside the speech budget, the face-to-face contact reports (Out loud: a grid and a range read out, five seconds and
   more) hold three voices at most, so the drill's calls, the orders and the mates' words always have three (EST). */
const SUB_BUDGET     ={report:3};
function Ledger(           n     ){this.n=n;this.v=[];this.loops=new Map();}
/* A place among the voices for a sound that plays from `at` to `end`, or null. */
Ledger.prototype.admit=function(opt     ,end     ,at     ,kind     ,now     ){
 const cat=opt.cat||CAT_OF[kind]||'world',db=Number.isFinite(opt.db)?opt.db:CAT_DB[cat]!=null?CAT_DB[cat]:60;
 const keep=!!(opt.priority||opt.flash),cap=BUDGET[cat],sub=opt.sub||null,subCap=sub?SUB_BUDGET[sub]:null;
 const from=Number.isFinite(at)&&at>now?at:now;
 let free=null,busy=0,inCat=0,inSub=0,qAll=null,qCat=null,qSub=null;
 for(let i=0;i<this.v.length;i++){
  const s=this.v[i];
  if(s.end<=now){if(!free)free=s;continue;}
  if(s.end<=from||s.at>=end)continue;                      // over before this one begins, or begun only after it ends
  busy++;if(s.cat===cat)inCat++;if(sub&&s.sub===sub)inSub++;
  /* who may give way: never a priority sound; and words being said only to a flash word (GRENADE, MAN DOWN): a louder
     line cut 38 of 99 off in the middle in the review's heavy fight, and a word is not unsaid by a louder one */
  if(s.keep||s.whole&&s.at<=now&&!keep)continue;
  if(!qAll||s.db<qAll.db)qAll=s;
  if(s.cat===cat&&(!qCat||s.db<qCat.db))qCat=s;
  if(sub&&s.sub===sub&&(!qSub||s.db<qSub.db))qSub=s;
 }
 if(!free&&this.v.length<this.n*RECORDS*VOICE.over){free={at:0,end:0,db:0,cat:null,sub:null,keep:false,whole:false,src:null,g:null,more:null,dx:0,dy:0};this.v.push(free);}
 /* (Every voice) Nothing the ear could hear is cut for another. A full budget, or the full count, lets a newcomer take
    a playing sound's voice only when that sound is masked by it, VOICE.mask dB or more under it (its cut is then a sound
    nobody hears stop); else the newcomer comes in over the budget, and over the count up to VOICE.over times it, before
    anything is cut. Only past that, every voice playing and heard, does the quietest give way to a louder newcomer, as
    before. Before, the fourth cry took the quietest cry's voice whatever it was, and the forty-fifth sound the quietest
    sound's, in 10 ms. */
 const masked=(q     )=>!!q&&(keep||db-q.db>=VOICE.mask);
 let take=null;
 if(subCap!=null&&inSub>=subCap)take=qSub&&(keep||db>qSub.db)?qSub:null;       // words: their own budgets, as before
 else if(cap!=null&&inCat>=cap&&WORDS[cat])take=qCat&&(keep||db>qCat.db)?qCat:null;
 else if(cap!=null&&inCat>=cap&&masked(qCat))take=qCat;
 else if(busy>=this.n&&masked(qAll))take=qAll;
 else if(free&&busy<this.n*VOICE.over){take=free;if(busy>=this.n||cap!=null&&inCat>=cap)T.stats.over++;}
 else if(qAll&&(keep||db>qAll.db))take=qAll;
 if(!take){
  if(keep)return{at:from,end,db,cat,keep,src:null,g:null,over:true};     // a priority sound is never refused: over the count, as before
  T.stats.refused++;spill(opt.dx,opt.dy,db);return null;
 }
 if(take!==free){T.stats.stolen++;if(masked(take))T.stats.masked++;spill(take.dx,take.dy,take.db);steal(take,now);}
 T.stats.admitted++;
 take.at=from;take.end=end;take.db=db;take.cat=cat;take.sub=sub;take.keep=keep;take.whole=cat==='speech';
 take.dx=opt.dx||0;take.dy=opt.dy||0;take.src=null;take.g=null;take.more=null;take.vk=null;
 return take;
};
function steal(s     ,now     ){
 /* (Every voice) over VOICE.fade, its echoes with it (a voice's taps are sources of their own, gunaudio.js play) */
 const f=VOICE.fade;
 try{const g=s.g&&s.g.gain;if(g){g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);g.linearRampToValueAtTime(0,now+f);}if(s.src)s.src.stop(now+f+.002);}catch(e){}
 if(s.more)for(const m of s.more)try{m.stop(now+f+.002);}catch(e){}
 if(s.vk)s.vk.cut=true;                                // its answers not yet made are not made
}
/* Engines and their running gear: LOOP_BUDGET loops; (Every voice) past it, the quietest gives way only to one that masks
   it, or one 3 dB louder once VOICE.over times the budget are running, and else the newcomer comes in over the budget */
Ledger.prototype.admitLoop=function(key     ,kind     ,opt     ,isNew     ,player     ){
 if(!ENGINE_KINDS.has(kind))return true;
 const db=Number.isFinite(opt.db)?opt.db:60,L=this.loops;
 if(!isNew){L.set(key,db);return true;}
 for(const k of L.keys())if(!player.loops||!player.loops.has(k))L.delete(k);
 if(L.size<LOOP_BUDGET){L.set(key,db);return true;}
 let qk=null,qd=Infinity;for(const [k,d] of L)if(d<qd){qd=d;qk=k;}
 if(db-qd<VOICE.mask&&L.size<LOOP_BUDGET*VOICE.over){T.stats.loopOver++;L.set(key,db);return true;}
 if(db>qd+3){L.delete(qk);const i=qk.lastIndexOf(':');player.stopLoop(qk.slice(0,i),qk.slice(i+1));T.stats.loopStolen++;L.set(key,db);return true;}
 T.stats.loopRefused++;return false;
};
T.Ledger=Ledger;
/* The din: energy given up or turned away, by its bearing from the listener in eight sectors (east first, anticlockwise
   on the map), each a sum of powers, falling away over a second. */
function spill(dx     ,dy     ,db     ){
 if(!Number.isFinite(db)||dx==null)return;
 const a=Math.atan2(-(dy||0),-(dx||0)),i=((Math.floor(a/(Math.PI/4))%8)+8)%8;
 T.din[i]+=Math.pow(10,db/10);
}
T.spill=spill;

/* ---- the cheap gate --------------------------------------------------------------------------------------------- */
/* Before placing a sound: its level with nothing in the way, by spreading and its own air figure alone, against the floor
   less 12 dB. Nothing the full test would hear is turned away (it can only lose more on the way), and what is turned
   away goes to the din. */
T.audibleCheap=function(level     ,alpha     ,r     ,floor     ,p     ,L     ){
 const got=level-20*Math.log10(Math.max(1,r))-(alpha||0)*r;
 if(got>=floor-GATE.below)return true;
 T.stats.gated++;if(p&&L)spill(L.x-p.x,L.y-p.y,got);
 return false;
};

/* ---- the grid of buildings ------------------------------------------------------------------------------------------ */
/* 32 m cells over the battle's buildings, made again when the battle or its list of buildings changes; whether one is
   ruined is asked when it is used. Each cell keeps its buildings in the battle's order, so the first found is the one
   the plain search found first. */
const GR={cell:32,sim:null,list:null,n:-1,x0:0,y0:0,cols:0,rows:0,cells:null,stamp:null,tick:0,at:[],near:[],along:[]};
function gridOf(s     ){
 const B=s&&s.buildings;if(!B||!B.length)return null;
 if(GR.sim===s&&GR.list===B&&GR.n===B.length)return GR;
 const C=GR.cell,M=s.map||{w:0,h:0};
 let x0=0,y0=0,x1=M.w||0,y1=M.h||0;
 for(const b of B){x0=Math.min(x0,b.x-b.w/2);y0=Math.min(y0,b.y-b.d/2);x1=Math.max(x1,b.x+b.w/2);y1=Math.max(y1,b.y+b.d/2);}
 x0-=C;y0-=C;
 const cols=Math.ceil((x1-x0)/C)+1,rows=Math.ceil((y1-y0)/C)+1,cells=new Array(cols*rows);
 for(let i=0;i<B.length;i++){const b=B[i];
  const cx0=Math.floor((b.x-b.w/2-x0)/C),cx1=Math.floor((b.x+b.w/2-x0)/C),cy0=Math.floor((b.y-b.d/2-y0)/C),cy1=Math.floor((b.y+b.d/2-y0)/C);
  for(let cy=cy0;cy<=cy1;cy++)for(let cx=cx0;cx<=cx1;cx++){const k=cy*cols+cx;(cells[k]||(cells[k]=[])).push(i);}}
 Object.assign(GR,{sim:s,list:B,n:B.length,x0,y0,cols,rows,cells,stamp:new Uint32Array(B.length),tick:0});
 return GR;
}
const grid={
 /* the buildings whose box takes in the point's cell: any that holds the point is among them, in the battle's order */
 at(x     ,y     ,_a     ,_b     ,s     ){
  const G=gridOf(s);if(!G)return s&&s.buildings||[];
  const out     =G.at;out.length=0;
  const cx=Math.floor((x-G.x0)/G.cell),cy=Math.floor((y-G.y0)/G.cell);
  if(cx<0||cy<0||cx>=G.cols||cy>=G.rows)return out;
  const c     =G.cells [cy*G.cols+cx];if(c)for(let i=0;i<c.length;i++)out.push(G.list [c[i]]);
  return out;
 },
 /* the buildings within r of a point (by their cells), in the battle's order */
 near(x     ,y     ,r     ,_b     ,s     ){
  const G     =gridOf(s);if(!G)return s&&s.buildings||[];
  const out     =G.near;out.length=0;const st=++G.tick,idx=[];
  const cx0=Math.max(0,Math.floor((x-r-G.x0)/G.cell)),cx1=Math.min(G.cols-1,Math.floor((x+r-G.x0)/G.cell));
  const cy0=Math.max(0,Math.floor((y-r-G.y0)/G.cell)),cy1=Math.min(G.rows-1,Math.floor((y+r-G.y0)/G.cell));
  for(let cy=cy0;cy<=cy1;cy++)for(let cx=cx0;cx<=cx1;cx++){const c     =G.cells [cy*G.cols+cx];if(c)for(let i=0;i<c.length;i++){const k=c[i];if(G.stamp [k]!==st){G.stamp [k]=st;idx.push(k);}}}
  idx.sort((a,b)=>a-b);for(const k of idx)out.push(G.list [k]);
  return out;
 },
 /* the buildings in the cells a segment crosses (Amanatides and Woo, as operations.js walks its own grid) */
 along(ax     ,ay     ,bx     ,by     ,s     ){
  const G     =gridOf(s);if(!G)return s&&s.buildings||[];
  const out     =G.along;out.length=0;const st=++G.tick,C=G.cell;
  const dx=bx-ax,dy=by-ay,X0=G.x0,Y0=G.y0,X1=G.x0+G.cols*C,Y1=G.y0+G.rows*C;
  /* the part of the segment inside the grid */
  let t0=0,t1=1;
  if(dx===0){if(ax<X0||ax>X1)return out;}else{let a=(X0-ax)/dx,b=(X1-ax)/dx;if(a>b){const q=a;a=b;b=q;}t0=Math.max(t0,a);t1=Math.min(t1,b);}
  if(dy===0){if(ay<Y0||ay>Y1)return out;}else{let a=(Y0-ay)/dy,b=(Y1-ay)/dy;if(a>b){const q=a;a=b;b=q;}t0=Math.max(t0,a);t1=Math.min(t1,b);}
  if(t0>t1)return out;
  const sx=ax+dx*t0,sy=ay+dy*t0;
  let gx=clamp(Math.floor((sx-X0)/C),0,G.cols-1),gy=clamp(Math.floor((sy-Y0)/C),0,G.rows-1);
  const ex=clamp(Math.floor((ax+dx*t1-X0)/C),0,G.cols-1),ey=clamp(Math.floor((ay+dy*t1-Y0)/C),0,G.rows-1);
  const stepX=dx>0?1:dx<0?-1:0,stepY=dy>0?1:dy<0?-1:0;
  const tdx=dx!==0?C/Math.abs(dx):Infinity,tdy=dy!==0?C/Math.abs(dy):Infinity;
  let tmx=dx!==0?((X0+(gx+(stepX>0?1:0))*C)-ax)/dx:Infinity,tmy=dy!==0?((Y0+(gy+(stepY>0?1:0))*C)-ay)/dy:Infinity;
  for(let guard=0;guard<4*(G.cols+G.rows)+8;guard++){
   const c     =G.cells [gy*G.cols+gx];if(c)for(let i=0;i<c.length;i++){const k=c[i];if(G.stamp [k]!==st){G.stamp [k]=st;out.push(G.list [k]);}}
   if(gx===ex&&gy===ey)break;
   if(tmx<tmy){if(tmx>t1)break;gx+=stepX;tmx+=tdx;}else{if(tmy>t1)break;gy+=stepY;tmy+=tdy;}
   if(gx<0||gy<0||gx>=G.cols||gy>=G.rows)break;
  }
  return out;
 }
};
T.grid=grid;

/* ---- shapers, and Doppler ------------------------------------------------------------------------------------------- */
/* Through a man's eyes (or over his shoulder, or behind his vehicle) a sound from behind his head loses its top: −4 dB
   above 4 kHz straight behind, less towards the side. In the view from above the bottom of the screen is not behind
   anybody, so there it only pans. Made for one-shots; a loop's bearing changes, and is a later edition's. */
function povLike(){const P=root.CinderGL&&root.CinderGL.pov;return!!(P&&P.on&&P.eye);}
function rearShelf(ctx     ,opt     ,prop     ,tail     ,at     ){
 if(at==null||!opt.listener||!opt.listener.right||!povLike())return null;
 const R=opt.listener.right,fx=R.y,fy=-R.x,sx=-(opt.dx||0),sy=-(opt.dy||0),d=Math.hypot(sx,sy);if(d<.5)return null;
 const back=-(sx*fx+sy*fy)/d;if(back<.05)return null;
 const f=ctx.createBiquadFilter();f.type='highshelf';f.frequency.value=4000;f.gain.value=-4*back;tail.connect(f);return f;
}
T.rearShelf=rearShelf;
/* The ratio a moving source's pitch is heard at: (c - vL·u)/(c - vS·u), u the unit vector from where the source was when
   it sent what is heard now (the retarded time, two passes of tau = r(t - tau)/c) to the listener. A playback rate, never
   a delay line. The camera's own motion is never in it (its vL is zero); a man's is, through his eyes. */
T.doppler=function(s     ,l     ,c     ){
 c=c||343;const svx=s.vx||0,svy=s.vy||0,svz=s.vz||0,sz=s.z||0,lz=l.z||0;
 let tau=Math.hypot(l.x-s.x,l.y-s.y,lz-sz)/c;
 for(let k=0;k<2;k++)tau=Math.hypot(l.x-(s.x-svx*tau),l.y-(s.y-svy*tau),lz-(sz-svz*tau))/c;
 const x=s.x-svx*tau,y=s.y-svy*tau,z=sz-svz*tau,d=Math.hypot(l.x-x,l.y-y,lz-z)||1,ux=(l.x-x)/d,uy=(l.y-y)/d,uz=(lz-z)/d;
 return clamp((c-((l.vx||0)*ux+(l.vy||0)*uy+(l.vz||0)*uz))/(c-(svx*ux+svy*uy+svz*uz)),.25,4);
};
/* A playback rate ramped to its new value over the frame, so a pitch slides and never steps. */
T.rampRate=function(param     ,v     ,now     ,dt     ){try{param.cancelScheduledValues(now);param.setValueAtTime(param.value,now);param.linearRampToValueAtTime(v,now+Math.max(.005,dt||.016));}catch(e){param.value=v;}};

/* ---- the claims ------------------------------------------------------------------------------------------------------ */
const CLAIMS=new Map(),OVERRIDES=new Map();
const KNOWN=new Set(['rifle','mg','cannon','rocket','blast','thunder','impact','ricochet','reload','scream','glass','arc','melee']);
let basePlay     =null;
/* A kind of sound taken over: play(type, payload, raw, sim) sounds it. The last claim stands. */
T.claim=function(type     ,owner     ,play     ){CLAIMS.set(type,{owner,play});};
T.ownerOf=function(type     ){const c=CLAIMS.get(type);if(c)return c.owner;if(KNOWN.has(type)||root.CinderSupportAudio&&CinderSupportAudio.handles(type))return'soundscape';return null;};
/* A Player method taken over, in order: fn(args, next) with `this` the player; next(...args) is the one below it. */
T.override=function(method     ,owner     ,fn     ,order     ){
 const L=OVERRIDES.get(method)||[];L.push({owner,fn,order:order||0});L.sort((a     ,b     )=>a.order-b.order);OVERRIDES.set(method,L);
 for(const p of T.players)wrapMethod(p,method);
};
function wrapMethod(pl     ,method     ){
 const L=OVERRIDES.get(method);if(!L||!L.length)return;
 const base=Object.getPrototypeOf(pl)[method];
 pl[method]=function(...args       ){
  const run=(i     ,a     )=>i>=L.length?base.apply(this,a):L[i].fn.call(this,a,(...b       )=>run(i+1,b.length?b:a));
  return run(0,args);
 };
}
/* Lines up behind the battle's own wiring: the readers of the sound, then whoever owns the kind. */
function hearOnly(s     ,type     ,p     ){
 const raw     =RAW.length&&RAW[RAW.length-2]===type?RAW[RAW.length-1]:null;
 CUR.on=true;CUR.t=s?s.time:0;CUR.type=type;CUR.raw=raw;CUR.sim=s;CUR.when=null;
 if(T.enabled){
  if(s&&raw&&raw.id!=null&&SHOTS.has(type))reportsOf(s).set(raw.id,CUR.t);     // the report's step, above
  for(let i=0;i<HEAR.length;i++){try{HEAR[i](type,p,raw,CUR.t,s);}catch(e){warn('a reader of the sound',e);}}
 }
 return raw;
}
function ear(           type     ,p     ){
 const s=this&&this.units?this:currentSim();
 const was={on:CUR.on,t:CUR.t,type:CUR.type,raw:CUR.raw,sim:CUR.sim,when:CUR.when,now:CUR.now};
 T.stats.sounds++;
 try{
  const raw=hearOnly(s,type,p);
  const c=CLAIMS.get(type);
  if(c){if(typeof audioOn!=='undefined'&&audioOn&&currentPlayer())c.play(type,p,raw,s);}
  else if(KNOWN.has(type)||root.CinderSupportAudio&&CinderSupportAudio.handles(type)){if(basePlay)basePlay(type,p);}
  else{T.stats.unknown++;warn('no sound owns "'+type+'"; it plays nothing');}
 }finally{Object.assign(CUR,was);}
}
T.ear=ear;
/* soundscape.js's own player of the sounds, as it was before the tap stood in front of it (for the tests' before). */
T.soundscapePlay=()=>basePlay;

/* ---- the stand-ins: the six kinds that fell through to a carbine ---------------------------------------------- */
/* Levels at a metre, dB: the battle's own where it has one (sound-level.js: the siren 128, a shout 90); EST otherwise
   (a steel ramp slammed down on the surf 122, a dead hammer's click 70, a taser's crackle 95), and a torn barricade the
   soundscape's own figure for wood struck, by how hard. Heights in metres over the ground. */
function simLevel(k     ,d     ){const S=root.CinderSim&&CinderSim.Simulation,L=S&&S.soundLevelModel&&S.soundLevelModel.levels;return L&&Number.isFinite(L[k])?L[k]:d;}
const STAND     ={
 siren:{level:()=>simLevel('siren',128),air:.004,z:1.6,vol:.8},
 ramp:{level:()=>122,air:.006,z:1,vol:.9},
 click:{level:()=>70,air:.012,z:1.3,vol:.7},
 taser:{level:()=>95,air:.006,z:1.1,vol:.8},
 breach:{level:()=>{const SS=root.CinderSoundscape;return SS&&SS.levels&&SS.levels.impact?SS.levels.impact.wood:102;},air:.006,z:1,vol:.6},
 shout:{level:()=>simLevel('shout',90),air:.004,z:1.6,vol:.9,cat:'speech',cls:'voice'},
 /* (Sparks) a plasma bolt's strike, of 3.6 kJ (its share of that is its volume: plasma-gun.ts), a small firecracker's 134 at a
    metre; the carbine blowing its heat out, a hair dryer's 86 (both EST) */
 boil:{level:()=>134,air:.006,z:.6,vol:.6},
 vent:{level:()=>86,air:.012,z:1.3,vol:.75}
};
T.standIns=STAND;
function standIn(type     ,p     ,raw     ,s     ){
 const SS=root.CinderSoundscape,pl0=currentPlayer(),k=STAND[type];if(!SS||!SS.heard||!pl0||!k)return;
 const v=p&&p.volume!=null?clamp(p.volume,.05,2):1;
 const ground=s&&s.heightAt?s.heightAt(p.x,p.y)||0:0;
 const pl=SS.heard(p,k.level()+20*Math.log10(v),k.air,ground+k.z,k.cls||'sound');if(!pl)return;
 pl0.emit(type,type,Object.assign({},pl,{volume:k.vol*pl.audible,cat:k.cat}));
}

/* ---- (Cut off 7.347) a voice lasts while the man making it can ------------------------------------------------------- */
/* The voices a man is making, his cries (soundscape.js: scream) and his words face to face (voices-out.js), kept by whose
   they are till each ends. When the battle says he can no longer make one (cry.ts cryHushStep: 'hush', with by and why),
   each still sounding is stopped as that moment reaches the ear, its own delay after it (gunaudio.js play: src.hush), the
   way his body stops it: killed or knocked out, cut where it is (20 and 40 ms, no breath behind it); fainting, falling away
   over a quarter second and down a third of an octave as it goes; a chest that takes no air, the shout choked off in 60 ms
   and his breath sounds left (gasp, moan, breath). The fades and the fall are EST. When he was hushed is kept six seconds
   (hushOf), for his words rendered after it and said before it (voices-out.js: up to a second and a half late). */
const HUSH     ={killed:{f:.02,sag:0},out:{f:.04,sag:0},faint:{f:.28,sag:320},breath:{f:.06,sag:120},
 keeps:{breath:['gasp','moan','breath']},per:8,kept:6};
T.hush=HUSH;
const VOICES=new Map(),HUSHED=new Map();
HUSH.stats={events:0,cut:0,kept:0};
/* node: what gunaudio.js play gave back for one of his voices; kind: its voice ('male', 'gasp', ... or 'line') */
T.voiceOf=function(by     ,node     ,kind     ){
 if(by==null||!node||typeof node.hush!=='function')return node;
 let L=VOICES.get(by);if(!L)VOICES.set(by,L=[]);
 const e={node,kind:kind||'voice'};L.push(e);if(L.length>HUSH.per)L.shift();
 try{node.addEventListener('ended',()=>{const i=L.indexOf(e);if(i>=0)L.splice(i,1);});}catch(err){}
 return node;
};
/* the first time he was hushed at or after battle time `since`: {t, why, T (its audio time at him), f, sag}, or null */
T.hushOf=function(by     ,since     ){
 const R=by==null?null:HUSHED.get(by);if(!R)return null;
 for(const h of R)if(h.t>=since-1e-9)return h;
 return null;
};
function hushVoices(type     ,p     ,raw     ,s     ){
 if(!p||p.by==null)return;
 const pl=currentPlayer();if(!pl||!pl.ctx)return;
 const H=HUSH[p.why]||HUSH.killed,keep=HUSH.keeps[p.why]||null,T0=T.now(pl.ctx),t=s?s.time:CUR.t;
 HUSH.stats.events++;
 let R=HUSHED.get(p.by);if(!R)HUSHED.set(p.by,R=[]);
 R.push({t,why:p.why,T:T0,f:H.f,sag:H.sag});
 while(R.length&&R[0].t<t-HUSH.kept)R.shift();
 const V=VOICES.get(p.by);if(!V)return;
 for(let i=V.length-1;i>=0;i--){
  const v=V[i];
  if(keep&&keep.indexOf(v.kind)>=0){HUSH.stats.kept++;continue;}
  V.splice(i,1);
  if(v.node.hush(T0+(v.node.delay||0),H.f,H.sag))HUSH.stats.cut++;
 }
}
T.claim('hush','tap',hushVoices);

/* ---- the players ---------------------------------------------------------------------------------------------------- */
/* What the tap puts on each Player the page makes: the clock, the take seeds, the ledger, the rear shelf, the overrides. */
function attach(pl     ){
 if(!pl||pl.__tap)return pl;
 pl.__tap=true;
 const H=pl.hooks||(pl.hooks={});if(!pl.shapers)pl.shapers=[];
 const led=new (Ledger       )(pl.maxVoices||44);pl.__ledger=led;
 H.clock=()=>T.now(pl.ctx);
 H.take=(key     ,kind     )=>CUR.on?eventSeed(kind):null;
 H.admit=(opt     ,end     ,at     ,kind     )=>led.admit(opt,end,at,kind,pl.ctx.currentTime);
 H.admitLoop=(key     ,kind     ,opt     ,isNew     )=>led.admitLoop(key,kind,opt,isNew,pl);
 pl.shapers.push(rearShelf);
 for(const m of OVERRIDES.keys())wrapMethod(pl,m);
 T.players.push(pl);if(T.players.length>4)T.players.shift();
 return pl;
}
T.attach=attach;

/* ---- once a frame ----------------------------------------------------------------------------------------------- */
const SHAKES       =[];let lastSim     =null,lastNow=NaN,shakeBase     =null;
const wallNow=()=>(typeof performance!=='undefined'?performance.now():Date.now())/1000;
function drawnTime(s     ){const TW=root.CinderTween;return TW&&TW.valid?TW.time:s?s.time:0;}
function newBattle(s     ){
 if(s&&basePlay&&s.onSound===basePlay)s.onSound=ear;
 K.ok=false;SHAKES.length=0;T.stats.since=s?s.time:0;VOICES.clear();HUSHED.clear();
 const pl=currentPlayer();if(pl&&root.CinderSoundWorker&&CinderSoundWorker.primeBattle)CinderSoundWorker.primeBattle(pl,s);
}
function frame(){
 const s=currentSim();
 if(s!==lastSim){lastSim=s;newBattle(s);}
 if(!shakeBase&&typeof root.shakeScreen==='function')wrapShake();
 const pl=currentPlayer();if(pl&&!pl.__tap)attach(pl);
 /* (Every voice) answers waiting their time are made as it nears */
 if(pl&&typeof pl.dueNow==='function')pl.dueNow();
 const now=pl?pl.ctx.currentTime:0;
 if(pl&&!T.offline)clockFrame(now,drawnTime(s),T.rateFor(s,now,wallNow()),typeof paused!=='undefined'&&!!paused,s);
 const dt=Number.isFinite(lastNow)?Math.max(0,now-lastNow):0;lastNow=now;
 if(dt>0){const k=Math.exp(-dt/DIN.tau);for(let i=0;i<8;i++)T.din[i]*=k;}
 if(SHAKES.length){const D=drawnTime(s);let i=0;while(i<SHAKES.length){if(SHAKES[i]<=D+1e-9){const a       =SHAKES[i+1],b       =SHAKES[i+2];SHAKES.splice(i,3);try{shakeBase(a,b);}catch(e){}}else i+=3;}}
 for(let i=0;i<FRAME.length;i++){try{FRAME[i](s,now);}catch(e){warn('a reader of the frame',e);}}
}
T.frame=frame;
/* A burst's shake on the frame that draws it: one made in a step ahead of the drawing waits for the drawing. */
function wrapShake(){
 shakeBase=root.shakeScreen;
 root.shakeScreen=function(size     ,distance     ){
  if(CUR.on&&CUR.sim&&drawnTime(CUR.sim)<CUR.t-1e-6&&SHAKES.length<60){SHAKES.push(CUR.t,size,distance);T.stats.shakesHeld++;return;}
  return shakeBase(size,distance);
 };
}

/* ---- the gallery's microphone (tools/gallery/page/mic.js) --------------------------------------------------------- */
/* Offline the battle is stepped up to each suspend before what it made is scheduled, so every event is at or before the
   context's time: it is put a frame ahead, on t - t0 over the speed shown plus the frame. The worker renders where it is
   asked, so a take repeats exactly; registered worklets are loaded into the offline context too. */
T.worklet=(url     )=>{if(!T.worklets.includes(url))T.worklets.push(url);};
/* (On camera) the camera's level, so an offline take can listen through a camera */
if(typeof document!=='undefined'&&root.CinderGunAudio&&CinderGunAudio.cameraUrl){const u=CinderGunAudio.cameraUrl();if(u)T.worklet(u);}
T.offlineBegin=async function(ctx     ,player     ,o     ){
 T.offline={t0:o.t0,speed:o.speed||1,lead:o.lead||1/60};
 if(root.CinderSoundWorker)CinderSoundWorker.sync=true;
 attach(player);
 for(const u of T.worklets)await ctx.audioWorklet.addModule(u);
 /* (Every voice) the speakers' limiter is a worklet: the player made before its module was here takes it now */
 if(player&&typeof player.useLimiter==='function')player.useLimiter();
};
T.offlineEnd=function(){T.offline=null;if(root.CinderSoundWorker)CinderSoundWorker.sync=false;K.ok=false;};

/* ---- the parity test's ear (test-engine-60-parity.cjs) ---------------------------------------------------------- */
/* Readers on every reader the tap has, reading what a reader is given, so that the battles the page fights with them
   registered are shown to be the battles fought without; earFor(fn) puts them in front of a test's own onSound. */
T.stubEar=function(){
 const st=T.stub={sounds:0,steps:0,ends:0,segments:0,frames:0,sum:0,bad:null};
 const FIELDS=['x','y','z','angle','facing','weaponId','id','vx','vy','vz','energy','kind','owner','team','round','material'];
 const look=(o     )=>{if(!o||typeof o!=='object')return;for(const k of FIELDS){const v=o[k];if(typeof v==='number'&&v===v)st.sum+=1;}};
 HEAR.push((type     ,p     ,raw     )=>{st.sounds++;if(p)for(const k in p){const v=p[k];if(typeof v==='number'&&v===v)st.sum+=1;}look(raw);});
 const rr     =ringReader();
 /* the frame's readers, with the battle and the audio clock as a frame hands them, every fourth step (there are no
    frames headless; the test's page has a Player of its own, 7.0.18, whose clock runs on with the battles) */
 FRAME.push((s     )=>{st.frames++;if(s&&s.units)for(const u of s.units)look(u);});
 STEP.push((s     )=>{st.steps++;st.segments+=rr.drain(s,(R     ,i     )=>{st.sum+=R.t1[i]>=R.t0[i]?1:0;});
  if(st.steps%4===0){const pl=currentPlayer(),now=pl?pl.ctx.currentTime:0;
   for(let i=0;i<FRAME.length;i++){try{FRAME[i](s,now);}catch(e){warn('a reader of the frame',e);}}}});
 /* the report's step (above): a fragment's shift none, any other round's none (a mount's, one whose report was not
    heard) or the one step it was flown before its report, and never more than the rule's step and a half. What is
    wrong is kept in `bad` for the test to read: a reader's throw is caught and only warned of (above). */
 const bad=(m     )=>{if(!st.bad)st.bad=m;throw new Error(m);};
 ENDS.push((p     ,t     ,s     ,q     ,sh     )=>{st.ends++;look(p);if(t>s.time+1e-9)bad('a round ended after its step');
  const f=FLOWN.get(s),h=f?s.time-f.t0:s.stepSeconds||1/30;
  if(!(sh>=0&&sh<=1.5*h+1e-9)||p.kind==='fragment'&&sh!==0||sh!==0&&Math.abs(sh-h)>1e-9)
   bad('a round\'s shift from its report is not the report\'s step: '+sh+' s in a step of '+h+' s');});
 return st;
};
T.earFor=function(fn     ){return function(           type     ,p     ){const s=this&&this.units?this:currentSim();const was=CUR.on;try{hearOnly(s,type,p);}finally{CUR.on=was;}return fn(type,p);};};

/* ---- in the page ------------------------------------------------------------------------------------------------------ */
if(typeof document!=='undefined'&&typeof playSound==='function'&&root.CinderGunAudio){
 basePlay=playSound;
 /* The page hands this name to every battle it makes (game.js, operation-controls.js, autoplay.js, sandbox-ui.js,
    duel-ui.js, the lighting lab), so from now on each is born listening through the tap. */
 playSound=ear;
 if(typeof sim!=='undefined'&&sim&&sim.onSound===basePlay)sim.onSound=ear;
 for(const k in STAND)T.claim(k,'tap',standIn);
 if(root.CinderSoundWorker)CinderSoundWorker.register('radio-voice.js');
 const TW=root.CinderTween;
 if(TW&&typeof TW.frame==='function'){const f=TW.frame;TW.frame=function(s     ,a     ,h     ){const r=f.call(this,s,a,h);try{frame();}catch(e){warn('the frame',e);}return r;};}
 /* The first step of each frame (game.js brackets every step with the drawing's before and after): the clock looks at
    where that step's events would land before it is taken. */
 if(TW&&typeof TW.before==='function'){const b=TW.before;TW.before=function(s     ){if(K.first){K.first=false;try{const pl=currentPlayer();if(pl)preStep(s,pl.ctx.currentTime);}catch(e){warn('the step',e);}}return b.call(this,s);};}
 if(typeof enableAudio==='function'){const en=enableAudio;enableAudio=function(){en();try{const pl=currentPlayer();if(pl)attach(pl);}catch(e){warn('the player',e);}};}
}
if(typeof module!=='undefined'&&module.exports)module.exports=T;
})(typeof window!=='undefined'?window:globalThis);
