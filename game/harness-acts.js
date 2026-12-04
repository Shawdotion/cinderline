/* GENERATED from src/harness-acts.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The visor and the knocked helm as acts of his hands (Harness 6.8, part H2; harness-body.js decides them and keeps the
   record). hands.js plans its own acts in P.handsPlan, which it defines at its own load, after the seal: so the two acts
   are wrapped in here, a file loaded after kit.js and before step-frame.js, which wraps no setup (test-frame-61). Their
   steps are harness-body.js's (P.hbVisorSteps: his hand to the visor by feel, timed by body.js's reach limits and his
   practice in harness), and their effect comes at the end of the step that carries it, through hands.js's step-end call
   (P.kitStepEnd, kit.js's, wrapped for this file's own fx names): the visor is up, or down, or the helm sits true, then.
   hands.js's own bookkeeping holds as for its other acts: a fall, a man on him or his death cuts the act short and the
   visor stays as it was. Nothing is registered in S.handsKitActs (kit.js's table plans only its own names). */
(function(){
'use strict';
const {Simulation:S}=CinderSim,P=S.prototype;
if(!S.handlingModel||!P.handsPlan||!P.hbVisorSteps)return;
/* the visor's edge on the standard man, a hand before his eyes, for the hands' drawing (hands.js's head joint) */
const SITE=S.handsSites,J=S.handlingModel.joint0&&S.handlingModel.joint0.head;
if(SITE&&J&&!SITE.visor)SITE.visor=[J[0]+.14,J[1],J[2]-.02];
const ACT     ={hbVisor:'visor',hbRight:'right'};
const basePlan=P.handsPlan;
P.handsPlan=function(u     ,act     ,arg     ){
 if(ACT[act])return S.visorModel&&S.visorModel.on===true?this.hbVisorSteps(u,ACT[act]):null;
 return basePlan.apply(this,arguments);
};
const baseEnd=P.kitStepEnd;
P.kitStepEnd=function(u     ,h     ,s     ){
 if(s&&(s.fx==='hbVisor'||s.fx==='hbRight')){if(this.hbCommit)this.hbCommit(u,s.fx==='hbVisor'?'visor':'right',h&&h.arg||null);return;}
 return baseEnd?baseEnd.apply(this,arguments):undefined;
};
S.harnessActs={owner:'Harness 6.8 (H2)',acts:Object.keys(ACT)};
})();
