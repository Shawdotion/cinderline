/* GENERATED from src/effort.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Weight 6.1 — a load slot, kept by the frame (PLAN-61 Appendix A) so that index.html need not change again.
   Owner: Physio (W3, stage P5).
   Effort: the energy-balance fatigue model, through the effortStep seam (sim.js).

   7.33 fills it. Until now sim.js tired a man by a flat 0.008 a second whenever he had a route and gave it back at 0.025 a
   second only when he stood (combat-options.js added each pace's own figure on top), so a man walking on the flat was
   spent in about two minutes and never got his breath back on the move, however easy the going; a loaded march and a
   stroll cost the same. Now what he pays is what his going costs:

     WHAT IT COSTS  M, watts of metabolism, of the standard man (80 kg) under his own load L kg (locomotion.js locoLoad) at
                    his own speed V m/s over his own ground (the mover's surface, Pandolf's terrain factor eta) and grade
                    G %: walking, Pandolf, Givoni & Goldman (1977), M = 1.5W + 2(W+L)(L/W)^2 + eta(W+L)(1.5V^2 + .35VG);
                    running, from 2.2 m/s, the cost of a metre run (about 4.2 J/kg/m, Margaria et al. 1963) over standing,
                    with the same climb; crawling and lying their own (EST); a hard start or getting up off the ground is
                    the mover's own power (u._locoPower, the kinetic and lift power of the step) at a muscle's quarter
                    efficiency. His body (physique.js) and his harness are heart.js's, on whatever tires him, as before.
     WHAT HE HAS    a critical power CP, the most he can keep up for long, and a store W' above it (the critical-power
                    model, Monod and Scherrer 1965; Skiba et al. 2012 for its balance). His fatigue is the share of the
                    store spent: f = 1 - W'bal/W'.
     ABOVE CP       he spends it: dW'bal = -(M - CP) dt. A loaded run at 3 m/s spends about 0.4 kW, the store in four
                    minutes; a sprint at 4.25 m/s about 0.9 kW, in a minute and a half.
     BELOW CP       he pays it back, faster the further under he is: W'bal += (W' - W'bal)(1 - e^(-dt/tau)),
                    tau = 546 e^(-0.01 D) + 316 s, D the watts under CP (Skiba et al. 2012, a cyclist's mechanical watts;
                    here the metabolic margin at the muscle's quarter efficiency). Standing, tau is about 370 s; walking
                    at 1.7 m/s with 24 kg about 480 s: a walk on the flat gives his breath back, a hard climb or soft
                    ground can push him over CP and he spends.

   His fitness and his endurance are the battle's (heart.js scales every rise by his fitness and his body and every fall
   by his fitness and his visor; talent.js by his endurance), so a fit man's store goes further and comes back sooner.
   The infected, a county's rows and the machines keep their own rules. Long work's other tiredness (the glycogen gone in
   hours, the want of sleep) is not this store's: war-forces.js and staff.js keep the hours. S.effortModel.on is the
   switch: off, sim.js's rule and the paces' figures as before. Every figure marked EST is estimated. */
(function(root){
'use strict';
const SIM=root.CinderSim;if(!SIM)return;
const S=SIM.Simulation,P=S.prototype;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
const DM=root.CinderDMath||Math;
const EM=S.effortModel=S.effortModel||{on:true};
Object.assign(EM,{
 std:80,                      // kg: the standard man (physique.js's); his own body is heart.js's ratio over this
 cp:1050,                     // W metabolic: critical power, about 80% of the VO2max of an 80 kg man of 50 ml/kg/min (EST)
 wp:80000,                    // J metabolic: the store over CP; at a loaded run's 437 J/m it is 180 m (a runner's D' 150-250 m; EST)
 eff:.25,                     // metabolic watts to a muscle's mechanical (Skiba's tau is in mechanical watts)
 tau:[546,.01,316],           // s, 1/W, s: Skiba et al. 2012, tau = 546 e^(-0.01 D) + 316
 run:4.2,                     // J/kg/m: the cost of a metre run over standing (Margaria et al. 1963)
 walkTo:1.9,runFrom:2.2,      // m/s: Pandolf to here, running from here, blended between (physique.js's bounds)
 lying:1.2,                   // W/kg: lying still (about 1 MET; EST)
 crawl:11,                    // W/kg of him and half his load: crawling on his belly (about 9-10 METs; EST)
 ahead:1,                     // m: the grade is read over this much of his way ahead
 stats:{steps:0,over:0,under:0}
});
const on=()=>EM.on===true;
/* (Over the snow 7.281) A MAN ON SKIS does not walk: each ski slides on the snow and stays on it, and his legs and his poles
   push him along. What that costs him is what he pushes against and the stride itself:
     M = 1.5 W + 2 (W+L) (L/W)^2  +  tau [ c (W+L) V^2  +  F V / e ]                      (W metabolic)
     F = (W+L) g (mu cos th + sin th)  +  R                                                 (N, his push along his way)
   The first two terms are Pandolf's standing, a walker's own. c (W+L) V^2 is the stride's cost: his legs and arms swung,
   the skis slid forward, the poles planted. e is the efficiency of the push, the one Pandolf's climbing term implies (it
   costs 0.35 (W+L) V G watts to lift (W+L) g V G / 100: e = 9.81 / 35 = 0.28), so a climb on skis is paid as a walker's on
   firm ground. mu is the ski's sliding friction on snow: a waxed ski on cold snow 0.035, very cold 0.045, on wet snow at
   the thaw 0.07, on climbing skins 0.13 (EST: published glide figures run from 0.02 on a race track to 0.1). R is what his
   two tracks cost to press into the snow: the Bekker rut work of each ski's plate under his whole weight (trail.ts, by
   the law a tank's track ploughs by), nought in a packed track. c = 0.6 makes a metre skied on a prepared track at 2 m/s
   cost 3 J/kg (Formenti, Ardigo and Minetti 2005: about 3 J/kg/m for modern skis on a packed track), a third of it the
   glide (friction about 30 % of a skier's cost: Spring et al. 1988). tau is his technique, 1 + (1 - skill)^2 (EST): a
   novice slips back and wastes his push, about 1.6 times an expert's cost; with his rifle in his hands and his poles
   hanging from his wrists 1.25 times more (EST). Going down, gravity pushes him: F below nought is speed he must shed,
   and he goes no faster than he can control (oversnow.ts). */
EM.ski={stride:.6,eff:9.81/35,mu:{cold:.045,dry:.035,wet:.07,skin:.13},rifle:1.25};
/* his push along his way (N): sliding friction, the climb (down below nought), his tracks pressed */
function skiForce(M        ,G        ,mu        ,R        ){const q=Math.sqrt(1e4+G*G);return M*9.81*(mu*100/q+G/q)+R;}
S.skiForce=skiForce;
/* what skiing at V (m/s) up a grade G (%, down below nought) costs (W metabolic): the standard man W under L kg */
S.skiPower=function(W        ,L        ,V        ,G        ,mu        ,R        ,tech        ,rifle         ){
 const M=W+L,stand=1.5*W+2*M*(L/W)*(L/W);
 if(!(V>.02))return stand;
 const F=skiForce(M,G,mu,R),k=tech*(rifle?EM.ski.rifle:1);
 /* running down on gravity: no stride, his stance held against the run (EST a fifth of the stride's cost) */
 if(F<=0)return stand+k*EM.ski.stride*M*V*V*.2;
 return stand+k*(EM.ski.stride*M*V*V+F*V/EM.ski.eff);
};
/* ...and the speed whose cost is P (W): the root of k c M V^2 + k F V / e = P - stand. Infinity: gravity carries him,
   as fast as he lets it (oversnow.ts holds him to what he can control). */
S.skiSpeed=function(W        ,L        ,P        ,G        ,mu        ,R        ,tech        ,rifle         ){
 const M=W+L,stand=1.5*W+2*M*(L/W)*(L/W),F=skiForce(M,G,mu,R),k=tech*(rifle?EM.ski.rifle:1);
 if(F<=0)return Infinity;
 const a=k*EM.ski.stride*M,b=k*F/EM.ski.eff,c=P-stand;
 if(!(c>0))return 0;
 return (-b+Math.sqrt(b*b+4*a*c))/(2*a);
};
/* What his going costs now, W metabolic: the standard man under his load, at his speed, on his ground, up his grade. */
P.effortPower=function(u     ,moving     ){
 const W=EM.std,L=this.locoLoad?Math.max(0,this.locoLoad(u)||0):24;
 const prone=u._pr==='prone'||u.posture==='prone';
 let V=0;
 if(moving)V=u._vx!==undefined?DM.sqrt((u._vx||0)*(u._vx||0)+(u._vy||0)*(u._vy||0)):(u._V||1.7*((S.paces&&S.paces[u.pace]||{}).factor||1));
 /* (Over the snow 7.281) on skis, the skier's own cost (above), up or down his way as it is */
 const SG=!prone&&S.snowGait?S.snowGait(u):null;
 if(SG==='ski'&&S.skiState){
  const lift0=(u._locoPower>0?u._locoPower:0)/EM.eff;
  if(!(V>.05))return 1.5*W+2*(W+L)*(L/W)*(L/W)+lift0;
  let G=0;
  if(this.heightAt&&u._vx!==undefined){const ux=(u._vx||0)/V,uy=(u._vy||0)/V,a=EM.ahead;G=clamp(100*((this.heightAt(u.x+ux*a,u.y+uy*a)||0)-(this.heightAt(u.x,u.y)||0))/a,-100,100);}
  const K=S.skiState(this,u);
  return S.skiPower(W,L,V,G,K.mu,u._skiR>0?u._skiR:0,K.tech,K.rifle)+lift0;
 }
 /* (Over the snow 7.281) what is on his feet besides his boots (snowshoes): a kilogram there costs him as several on his
    back (oversnow.ts S.footKg), in every term his going moves */
 /* (Footing 7.282) and crampons on his boots (steep.ts) */
 const Lf=(SG||!prone&&u.climbKit&&u.climbKit.worn)&&S.footKg?S.footKg(u):0;
 const c=u._lcap,SURF=S.surfaceModel;
 /* (Breaking trail) in snow the terrain factor of his own last step there, by what it pressed (trail.ts u._snowEta) */
 const eta=c&&c.surface==='snow'&&u._snowEta>0?u._snowEta:c&&c.surface&&SURF&&SURF[c.surface]?SURF[c.surface].eta:1;
 const lift=(u._locoPower>0?u._locoPower:0)/EM.eff;
 if(prone)return (V>.05?EM.crawl*(W+L*.5)*eta:EM.lying*W)+lift;
 const stand=1.5*W+2*(W+L)*(L/W)*(L/W);
 if(!(V>.05))return stand+lift;
 /* the grade up his way, %; down is costed as the level (Pandolf's term goes below standing downhill, which no walker
    finds: EST) */
 let G=0;
 if(this.heightAt&&u._vx!==undefined){const ux=(u._vx||0)/V,uy=(u._vy||0)/V,a=EM.ahead;G=clamp(100*((this.heightAt(u.x+ux*a,u.y+uy*a)||0)-(this.heightAt(u.x,u.y)||0))/a,0,40);}
 const Wm=W+L+Lf,climb=eta*Wm*.35*V*G;
 if(V<=EM.walkTo)return stand+eta*Wm*1.5*V*V+climb+lift;
 const run=1.5*W+eta*EM.run*Wm*V+climb;
 if(V>=EM.runFrom)return run+lift;
 const walk=stand+eta*Wm*1.5*V*V+climb,t=(V-EM.walkTo)/(EM.runFrom-EM.walkTo);
 return walk+(run-walk)*t+lift;
};
/* Skiba's time constant for paying the store back, s, at M watts metabolic under CP. */
S.effortTau=function(M     ){const D=Math.max(0,EM.cp-M)*EM.eff,T=EM.tau;return T[0]*DM.exp(-T[1]*D)+T[2];};
const baseEffort=P.effortStep;
P.effortStep=function(u     ,dt     ,moving     ){
 if(!on()||!u||u.zombie||u.isRow||u.mech||!(dt>0))return baseEffort.apply(this,arguments);
 const M=this.effortPower(u,moving),Wp=EM.wp;
 let bal=Wp*(1-clamp(u.fatigue||0,0,1));
 if(M>EM.cp){bal-=(M-EM.cp)*dt;EM.stats.over++;}
 else{bal=Wp-(Wp-bal)*DM.exp(-dt/S.effortTau(M));EM.stats.under++;}
 EM.stats.steps++;
 u._effortW=M;
 u.fatigue=clamp(1-bal/Wp,0,1);
};
})(typeof globalThis!=='undefined'?globalThis:this);
