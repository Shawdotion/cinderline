/* GENERATED from src/step-frame.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Weight 6.1 (frame) — the step frame: the outermost wrapper of the battle's step, and the placement rule.

   Every file of the battle wraps `step` round the one loaded before it, so what runs first in a step, and what is
   still going on when a given line runs, hangs on the order of index.html. This file is loaded last of the battle
   (after seat-seal.js, before portraits.js; the headless harness loads exactly that block), so its wrapper is
   the outermost: whatever it says about the step is true of the whole of it, wherever another file loads.

   - `this.inStep` is true from the first line of the step to the last (and Simulation.stepFrame.depth counts the
     steps under way, for code on a man that cannot see the battle, such as an accessor).
   - Named hooks run at the start (prologue) and at the end (epilogue) of every step that is fought, in the order
     declared below; a name not declared runs after those, in the order it was registered (load order).
     Simulation.onStepStart(name,fn) and onStepEnd(name,fn) register them (sim.js), with `this` the battle and
     the step's dt as the argument.

   THE PLACEMENT RULE, in one place (PLAN-61 §1.3):
   - Posture (Move 6.1's accessor): a write while inStep is a wish, which the body carries out at its own rate; a
     write between steps is a placement, and holds at once.
   - Facing (Senses 2.7, unchanged): a write to `angle` is always a wish; `faceNow` is the placement.
   - Head and bore (Motor 6.1): placed only by placeMotor(u,{facing,head,bore}); the possessed man's look is the
     player's own eyes and is set at once.
   - Every placement stamps u._placedAt = this.tick (markPlaced), so tests of smooth movement leave those steps out.
   - The page's files (casualty-fx.js and everything after portraits.js) run outside inStep, and write no posture
     (test-frame-61.cjs lists the ones that do).

   Nothing here changes a battle: the flag and the stamp are read by nobody yet, and the one hook registered by the
   frame itself (the men index) only says the index is to be made again before the next question. */
(function(){
'use strict';
const {Simulation:S}=CinderSim,P=S.prototype;
const FRAME=S.stepFrame;
/* The declared order. menIndex first: anything later in the prologue that asks where men are gets them as they
   stand. The ears deliver what has arrived before the body's clock ticks on it (PLAN-61 §2.8, §1.5). zStep (Stage 2,
   z-store.js) last: the store of the infected reads the men as the index has them, steps the rows' bodies and runs the
   minds that are due, before anyone moves this step (STAGE2-PLAN §4.3). Until it is registered nothing runs there. */
FRAME.order.start=['menIndex','earDelivery','bodyClock','zStep'];
FRAME.order.end=['bodyClock'];
function sorted(){
 if(FRAME.sorted)return FRAME.sorted;
 const by=(list     ,order     )=>{const rank=(n     )=>{const i=order.indexOf(n);return i<0?order.length:i;};
  return list.map((h     ,i     )=>({h,i})).sort((a     ,b     )=>rank(a.h.name)-rank(b.h.name)||a.i-b.i).map((x     )=>x.h);};
 return FRAME.sorted={start:by(FRAME.start,FRAME.order.start),end:by(FRAME.end,FRAME.order.end)};
}
const step=P.step;
P.step=function(dt     ){
 /* A battle that is over fights no more steps; the chain inside returns at once, as it did. */
 if(this.result)return step.call(this,dt);
 const was=this.inStep===true,prev=FRAME.sim;
 this.inStep=true;FRAME.depth++;FRAME.sim=this;
 try{
  const H=sorted();
  for(let i=0;i<H.start.length;i++)H.start[i].fn.call(this,dt);
  const r=step.call(this,dt);
  for(let i=0;i<H.end.length;i++)H.end[i].fn.call(this,dt);
  return r;
 }finally{this.inStep=was;FRAME.depth--;FRAME.sim=prev;}
};
/* A placement: he is put somewhere, or facing somewhere, at once rather than getting there. */
P.markPlaced=function(u     ){if(u)u._placedAt=this.tick;};
/* The names of the hooks as they will run (tests and the UPDATE notes). */
S.stepFrameOrder=function(){const H=sorted();return{start:H.start.map((h     )=>h.name),end:H.end.map((h     )=>h.name)};};
})();
