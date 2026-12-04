/* GENERATED from src/autoplay.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ const autoBtn=document.createElement('button');autoBtn.id='autoplay';autoBtn.textContent='▶ AUTOPLAY';autoBtn.title='Let both sides command themselves (P)';document.querySelector('.top-right') .append(autoBtn);
const loopBtn=document.createElement('button');loopBtn.id='loopRounds';loopBtn.textContent='LOOP OFF';loopBtn.title='Automatically start another battle after the result';document.querySelector('.top-right') .append(loopBtn);
const aiPanel=document.createElement('div');aiPanel.id='aiSummary';document.body.append(aiPanel);
let loopRounds=false,roundNumber=1,nextRoundAt=0;
function toggleAuto(){sim.setAutoplay(!sim.autoplay);if(sim.autoplay){sim.armorManual=false;paused=false;}autoBtn.textContent=sim.autoplay?'Ⅱ TAKE COMMAND':'▶ AUTOPLAY';sync();}
autoBtn.onclick=toggleAuto;loopBtn.onclick=()=>{loopRounds=!loopRounds;loopBtn.textContent=loopRounds?'LOOP ON':'LOOP OFF';};
addEventListener('keydown',e=>{if(e.code==='KeyP'&&!e.repeat)toggleAuto();});
setInterval(()=>{autoBtn.textContent=sim.autoplay?'Ⅱ TAKE COMMAND':'▶ AUTOPLAY';const plans=Object.entries(sim.plans||{}).filter(([name])=>sim.autoplay||name==='ALPHA'||name==='BRAVO');aiPanel.innerHTML=sim.autoplay?`<b>OBSERVER MODE · ROUND ${roundNumber}</b>`+plans.map(([name,p]     )=>`<div><span>${name}</span> ${p.state.toLowerCase()} <small>${p.reason}</small></div>`).join(''):'';
 if(sim.result&&sim.autoplay&&loopRounds){if(!nextRoundAt)nextRoundAt=Date.now()+5000;$('#resultText').textContent=`${sim.result} · Next round in ${Math.max(0,Math.ceil((nextRoundAt-Date.now())/1000))}s. Turn LOOP off to keep this result.`;if(Date.now()>=nextRoundAt){const seed=741+roundNumber++*37;sim=new Simulation(seed);sim.onSound=playSound;sim.setAutoplay(true);paused=false;acc=0;nextRoundAt=0;$('#result').classList.add('hidden');select([]);}}else nextRoundAt=0;
 if(sim.result==='DRAW')$('#resultTitle').textContent='A contested field.';
},250);
               