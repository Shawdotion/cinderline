/* GENERATED from src/evacuate-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The evacuation, from the chair (The evacuation 7.87, evacuate.ts).

   One control on the bar at the top, where WITHDRAW sits in a campaign: EVACUATE, for a battle fought from a base with its
   vehicles parked behind it. It asks once (a second press within a few seconds), because getting out gives up the base and
   is not undone; the company's commander calls it himself when he reads the base as lost. After that it is a readout of
   what it started: men at the wheels, vehicles away and out, how many in them, how many going on foot. */
(function(){
'use strict';
const top=document.querySelector('.ui-globals')||document.querySelector('header .top-right');
if(!top||typeof sim==='undefined')return;
const style=document.createElement('style');
style.textContent=`
#evacButton{letter-spacing:1px;border-color:#b98a6f88;color:#8a4b33}
#evacButton.armed{background:#e7c2b0;border-color:#a0573a;color:#5c2513}
#evacButton.running{background:#efe2cf;border-color:#b69a6a;color:#5d4a26;cursor:default}
`;
document.head.append(style);
const button=document.createElement('button');
button.id='evacButton';
button.hidden=true;
const audio=top.querySelector('#audio');
top.insertBefore(button,audio&&audio.parentElement===top?audio:top.firstChild);
const TIP='Give up the base. Every man to the nearest vehicle with a seat for him, the first to an empty one at its wheel; '+
 'each goes as soon as it is full or the enemy is on it, by the road to our own edge. Whoever has no seat goes on foot.';
let armedAt=-1e9,noteUntil=0;
button.onclick=()=>{
 const st=sim.evacStatus&&sim.evacStatus();
 if(!st||st.phase!=='holding'||!sim.callEvacuation)return;
 if(performance.now()-armedAt>4000){armedAt=performance.now();paint();return;}
 armedAt=-1e9;
 const r=sim.callEvacuation('the commander\'s own call');
 if(r&&r.error){button.title=r.error;noteUntil=performance.now()+2500;button.textContent=r.error.toUpperCase();return;}
 paint();
};
function paint(){
 const st=sim.evacStatus?sim.evacStatus():null;
 button.hidden=!st;
 if(!st||performance.now()<noteUntil)return;
 if(st.phase!=='holding'){
  button.classList.remove('armed');button.classList.add('running');
  button.textContent=(st.phase==='done'?'EVACUATED':'EVACUATING')+' · '+st.wheel+' AT THE WHEEL · '+st.away+' AWAY · '+
   st.out+' OUT WITH '+st.menOut+(st.coming?' · '+st.coming+' RUNNING FOR SEATS':'')+(st.foot?' · '+st.foot+' ON FOOT':'');
  button.title=(st.why?'Called: '+st.why+'. ':'')+st.vehicles+' vehicles still waiting.';
  return;
 }
 const armed=performance.now()-armedAt<4000;
 button.classList.toggle('armed',armed);button.classList.remove('running');
 button.textContent=armed?'CONFIRM: EVACUATE ('+st.vehicles+' VEHICLES)':'⇤ EVACUATE';
 button.title=TIP;
}
setInterval(paint,400);
paint();
})();
