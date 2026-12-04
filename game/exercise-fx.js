/* GENERATED from src/exercise-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Drawing the depot's exercise (mode-exercise.js). Read-only: nothing in this file changes any state.

   A man hit on an exercise is not a casualty and must not look like one. He is OUT: he sits down
   where he was, takes his helmet off, puts his hands on his head and waits for the umpire, and
   everybody can see at a glance that he has been put out rather than hurt. Drawn from the same
   boxes as every other man, in the attitude the drill gives him, with a small label; and the
   objective the attack is trying to take is marked, because an exercise is fought for a place. */
(function(){
'use strict';
if(typeof soldier!=='function')return;
const baseSoldier=soldier,baseEntries=typeof appendTacticalEntries==='function'?appendTacticalEntries:null;
const CLOTH=['#7d8574','#8a7a6a'],SKIN=['#c1a28b','#a8846c'];

function sitting(u     ){
 const col=CLOTH[u.team?1:0],skin=SKIN[u.team?1:0];
 const ground=sim.heightAt?.(u.x,u.y)||0;
 const a=u.angle||0,side=a+Math.PI/2,h=.5;
 plane(u.x+.25,u.y+.25,.8,.6,'#18292045',ground+.03);
 box({x:u.x,y:u.y,w:.5,d:.5,h:.2,z:ground+.04},'#43594f');
 box({x:u.x,y:u.y,w:.46,d:.38,h:h*.62,z:ground+.22},col);
 const headZ=ground+h*.95;
 box({x:u.x,y:u.y,w:.3,d:.3,h:.27,z:headZ},skin);
 for(const sign of [-1,1]){
  const sx=u.x+Math.cos(side)*sign*.26,sy=u.y+Math.sin(side)*sign*.26;
  box({x:sx,y:sy,w:.12,d:.12,h:h*.5,z:ground+h*.6},col);
  box({x:sx*.55+u.x*.45,y:sy*.55+u.y*.45,w:.1,d:.1,h:.09,z:headZ+.22},skin);
 }
 /* His helmet, on the ground beside him. */
 box({x:u.x+Math.cos(a)*.55,y:u.y+Math.sin(a)*.55,w:.26,d:.26,h:.12,z:ground+.02},'#4f5a4f');
 if(typeof label==='function')label(u.x,u.y-.9,'OUT','#a06a3c',7);
}

soldier=function(u     ){
 if(!u||!u.exOut||u.dead||!sim.exercise)return baseSoldier(u);
 sitting(u);
};

/* What the exercise is for, in the operation panel, and how it stands, in the scenario strip. */
const objectiveText=window.CinderObjectiveText;
window.CinderObjectiveText=()=>{
 const ex=sim.exercise;
 if(sim.scenario!=='exercise'||!ex)return objectiveText?objectiveText():null;
 const obj=sim.sectors[0]||{name:'the objective'};
 const n=(t     )=>sim.units.filter((u     )=>u.team===t).length;
 return{title:(ex.attacker?'Red':'Blue')+' attacks the '+obj.name.toLowerCase(),
  detail:'Depot exercise · marking rounds · '+n(0)+' blue against '+n(1)+' red · '+Math.round((sim.operationLimit||0)/60)+' minutes'};
};
setInterval(()=>{
 const ex=sim&&sim.exercise,hud     =document.querySelector('#scenarioHud');
 if(!ex||sim.scenario!=='exercise'||!hud)return;
 const body=hud.querySelector('.hud-body');if(!body)return;
 const inIt=(t     )=>sim.units.filter((u     )=>u.team===t&&u.alive).length,all=(t     )=>sim.units.filter((u     )=>u.team===t).length;
 const obj=sim.sectors[0];
 const holding=ex.holdSince!=null?' · the attack is on the '+obj.name.toLowerCase()+' ('+Math.max(0,Math.ceil(Simulation.exerciseModel.hold.for-(sim.time-ex.holdSince)))+' s)':'';
 hud.style.display='block';
 body.innerHTML='<b>EXERCISE · '+(sim.exercise.kind||'').replace(/^ex-/,'').toUpperCase()+'</b>BLUE '+inIt(0)+'/'+all(0)+' in · RED '+inIt(1)+'/'+all(1)+' in'+holding+
  (sim.result?' · ENDEX: '+sim.endReason:'');
},250);
})();
