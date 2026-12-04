/* GENERATED from src/retreat-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The withdrawal, from the chair.

   One control, on the bar at the top where it cannot be pressed by accident while giving orders:
   WITHDRAW. It asks once — a second press within a few seconds — because calling off an operation
   gives up the ground and is not undone. After that it is a readout of the thing it started: how
   many are off the field, how many wounded went with them, how many are still lying out there, and
   whether they have seen us go and what they have decided to do about it. */
(function(){
'use strict';
/* The shell moves the global controls into its own bar; the button goes where they went. */
const top=document.querySelector('.ui-globals')||document.querySelector('header .top-right');
if(!top||typeof sim==='undefined')return;
const style=document.createElement('style');
style.textContent=`
#withdrawButton{letter-spacing:1px;border-color:#b98a6f88;color:#8a4b33}
#withdrawButton.armed{background:#e7c2b0;border-color:#a0573a;color:#5c2513}
#withdrawButton.running{background:#efe2cf;border-color:#b69a6a;color:#5d4a26;cursor:default}
#withdrawButton.pursued{background:#f0cdbf;border-color:#a0573a;color:#6b2616}
`;
document.head.append(style);
const button=document.createElement('button');
button.id='withdrawButton';
button.hidden=true;
const audio=top.querySelector('#audio');
top.insertBefore(button,audio&&audio.parentElement===top?audio:top.firstChild);
const TIP='Break off this operation. The company pulls back to its start line by sections and goes back for '+
 'every wounded man it can reach; the enemy may see it and follow. The ground is given up.';
let armedAt=-1e9,noteUntil=0;
button.onclick=()=>{
 if(!sim.orderWithdrawal||sim.retreat)return;
 const no=sim.canWithdraw(0);
 if(no){button.title=no;noteUntil=performance.now()+2500;button.textContent=no.toUpperCase();return;}
 if(performance.now()-armedAt>4000){armedAt=performance.now();paint();return;}
 armedAt=-1e9;
 const r=sim.orderWithdrawal(0);
 if(r&&r.error){button.title=r.error;return;}
 paint();
};
function paint(){
 const show=!!sim.campaign&&!!sim.orderWithdrawal&&(!!sim.retreat||!sim.decided&&!sim.result);
 button.hidden=!show;
 if(!show)return;
 if(performance.now()<noteUntil)return;
 const st=sim.retreatStatus?.();
 if(st){
  button.classList.remove('armed');button.classList.add('running');
  button.classList.toggle('pursued',!!st.pursuing&&st.phase!=='WITHDRAWN');
  button.textContent=(st.phase==='WITHDRAWN'?'WITHDRAWN':'WITHDRAWING')+' · '+st.off+' OFF · '+
   st.carriedOff+' WOUNDED OUT'+(st.lying?' · '+st.lying+' LYING':'')+
   (st.pursuing?' · PURSUED':st.pursuing===false?' · NOT FOLLOWED':'');
  button.title=(st.why||'They have not seen us go yet.')+' '+st.still+' still on the field, '+st.carrying+' carrying a casualty.';
  return;
 }
 const armed=performance.now()-armedAt<4000;
 button.classList.toggle('armed',armed);button.classList.remove('running','pursued');
 const lying=sim.units.filter((u     )=>u.team===0&&u.incapacitated&&!u.dead&&!u.editorRemoved).length;
 button.textContent=armed?'CONFIRM: WITHDRAW'+(lying?' AND BRING '+lying+' WOUNDED':''):'⇤ WITHDRAW';
 button.title=TIP;
}
setInterval(paint,400);
paint();
})();
