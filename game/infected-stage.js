/* GENERATED from src/infected-stage.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* infected-stage.js — Z's (STAGE2-PLAN.md §4.8; agents M5): eyes by stage, and the body as the days go.

   Every infected was a person, and turned at a time: turnedAt, in battle seconds (before the battle, negative). What
   it is now follows from how long ago that was, in closed form, asked when it is wanted and never stepped:

     age            stage      sight at a man moving   at a man standing still
     under 2 h      fresh      x 1.0                   x 1.0
     2-24 h         clouding   x 0.7                   x 0.45
     1-3 days       opaque     x 0.4                   x 0.15
     over 3 days    decayed    x 0.25                  x 0.1

   FICTION, agents M5's table: the eyes of the dead cloud and dry (the cornea clouds within hours of death, and the
   eyes, open, dry and sink over the days after; how much a dead eye that still moves can make out is invented). What
   moves still catches what is left of them, so a still man is lost first. The factor multiplies into the one sight
   function (infected-mind.js mindPrey; the siege's hordeSees; z-store.js S.infectedSees), after the light, the
   posture and the indoors. So FIRST NIGHT's fresh ones, an hour turned, see a lit officer as far as their kind sees
   anything and run at him; a week-old town is mostly opaque and decayed, and a man who stands still at ten metres in
   the dusk is not seen by most of it (a decayed walker: 22 m x 0.75 x 0.8 x 0.1 = 1.3 m).

   THE BODY. From the first day the muscle goes: 5 % a day, compounding (FICTION, M5; nothing feeds it), to no less
   than 0.3 of a fresh one's (EST: it still walks). It is the movement factor's (zombies.js movementFactor), so it
   slows a row's legs (z-store.js legs) and a unit's alike. BLOATERS come from the second day to the seventh (FICTION,
   M5; the bloat stage of decomposition in the open in warm weather runs from about the second day to the sixth or
   seventh, EST from the forensic literature's usual account): a body drawn as a bloater whose age is outside that is
   a walker (before it, it has not bloated; after it, it has burst or gone flat).

   THE STARTING CONDITION (labelled as such). The army's town gives its own (outbreak.js's stage of the outbreak) ages
   back from the start, each drawn on its own dice: early (the second day) evenly over the last day and a half; the
   week, over seven days; overrun, over three weeks; the siege's countryside, the week's (EST: the rural siege is day
   N of the same outbreak, N a week). Those that turn in the battle (a bite, the dead getting up, FIRST NIGHT's) turn
   when they turn: fresh. One whose turning nobody knows (a unit of a mode that gives none) is fresh: factor 1, as
   before this file.

   S.zStageModel.on is the switch (S.living2Switches). Off, nothing here is asked: every factor is 1 and no age is
   drawn, and the battle is the First Night release's.

   The contract (Appendix A): S.infectedSight(row) -> factor; and here, with it:
     S.infectedSight(h, still, now)   the factor for a man still (true) or moving; h a handle, a unit or null
     S.infectedAge(h, now)            seconds since it turned, or null if nobody knows
     S.infectedMuscle(h, now)         its legs' share of a fresh one's
     S.zStageOf(age)                  'fresh' | 'clouding' | 'opaque' | 'decayed'
     S.zStageKind(kind, age)          a bloater only in its days
     P.zStartAge()                    an age for one of the STARTING CONDITION (its own dice), or null with the switch off
     P.zSetAge(z, age)                turnedAt on a row or a unit */
(function(){
'use strict';
const {Simulation:S,clamp}=CinderSim,P=S.prototype;
const H=3600,DAY=86400;
const ST=Object.assign(S.zStageModel||(S.zStageModel={on:true}),{
 /* FICTION (agents M5): the upper bound of each stage's age, and its sight at a man moving and at one still */
 stages:[{name:'fresh',until:2*H,moving:1,still:1},{name:'clouding',until:DAY,moving:.7,still:.45},
  {name:'opaque',until:3*DAY,moving:.4,still:.15},{name:'decayed',until:Infinity,moving:.25,still:.1}],
 muscle:{from:DAY,perDay:.05,least:.3},     // FICTION (M5) 5 % a day from day 1, compounding; the floor EST
 bloat:[2*DAY,7*DAY],                       // FICTION (M5); EST, the bloat stage's usual days
 /* STARTING CONDITION: ages are drawn evenly over (0, span] seconds back, by the outbreak's stage (EST) */
 span:{early:1.5*DAY,established:7*DAY,overrun:21*DAY,siege:7*DAY},
 salt:0x5a6e,
 stats:{drawn:0,asked:0,unbloated:0}
});
const on=()=>ST.on===true;

const ageOf=(h     ,now     )=>{
 if(!h)return null;
 let t;
 if(h.isRow){const r=h.r;if(r<0)return null;t=h.c.turnedAt[r];}
 else t=h.turnedAt;
 if(!(t===t)||t==null)return null;
 if(now==null){const sim=h.Z&&h.Z.sim;if(!sim)return null;now=sim.time;}
 return Math.max(0,now-t);
};
S.infectedAge=function(h     ,now     ){return on()?ageOf(h,now):null;};
S.zStageOf=function(age     ){
 if(age==null)return'fresh';
 for(const s of ST.stages)if(age<s.until)return s.name;
 return'decayed';
};
S.infectedSight=function(h     ,still     ,now     ){
 if(!on())return 1;
 const a=ageOf(h,now);if(a==null)return 1;
 ST.stats.asked++;
 for(const s of ST.stages)if(a<s.until)return still?s.still:s.moving;
 return 1;
};
S.infectedMuscle=function(h     ,now     ){
 if(!on())return 1;
 const a=ageOf(h,now),M=ST.muscle;if(a==null||a<=M.from)return 1;
 return Math.max(M.least,CinderDMath.exp(CinderDMath.ln(1-M.perDay)*(a-M.from)/DAY));
};
S.zStageKind=function(kind     ,age     ){
 if(!on()||kind!=='bloater'||age==null)return kind;
 if(age>=ST.bloat[0]&&age<=ST.bloat[1])return kind;
 ST.stats.unbloated++;return'walker';
};
/* The outbreak's age at the start: the army's stage (outbreak.js), the siege's countryside, else the week's. */
P.zStartSpan=function(){
 const O=this.outbreak;
 const k=O&&O.stage||(this.mode==='survival'&&this.scenario!=='house'?'siege':'established');
 return ST.span[k]||ST.span.established;
};
P.zStartAge=function(){
 if(!on())return null;
 const n=this._zAgeN=(this._zAgeN||0)+1;
 const seed=((this.operationSeed||this.seed||1)^ST.salt)>>>0;
 ST.stats.drawn++;
 /* (0, span]: never exactly now, so a STARTING CONDITION one is never taken for one that turned in the battle */
 return(1-S.livingDice(seed,0x5a6e,n))*this.zStartSpan()+1;
};
P.zSetAge=function(z     ,age     ){
 if(!z||age==null||!on())return z;
 const t=this.time-age;
 if(z.isRow){if(z.r>=0)z.c.turnedAt[z.r]=t;}
 else z.turnedAt=t;
 return z;
};
})();
