/* GENERATED from src/fire-control-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The FIRE button: the fire-control overlay (fire-control.js) on and off, remembered across
   operations for this session. */
(function(){
'use strict';
if(typeof document==='undefined')return;
const tools=document.querySelector('.view-tools');
if(!tools)return;
const S=CinderSim.Simulation;
const b=document.createElement('button');
b.textContent='FIRE';b.id='fireMapToggle';
b.title='Whose fire controls which ground: blue where our rounds are going, red where theirs are.';
const sync=()=>{b.classList.toggle('on',!!S.fireMapShown);b.setAttribute('aria-pressed',String(!!S.fireMapShown));};
b.onclick=()=>{S.fireMapShown=!S.fireMapShown;if(typeof sim!=='undefined'&&sim.setFireMap)sim.setFireMap(S.fireMapShown);sync();};
tools.append(b);sync();
/* A new operation is a new simulation: carry the choice over to it. */
let last     =null;
setInterval(()=>{if(typeof sim==='undefined'||sim===last)return;last=sim;if(sim.setFireMap&&!!sim.fireMapOn!==!!S.fireMapShown)sim.setFireMap(S.fireMapShown);},500);
})();
