/* GENERATED from src/run-on.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The end of a game, announced, not imposed (Duel 6.4.3). Browser only; drawing and the page's clock.

   A game used to end by stopping the world: the battle froze where it stood, the screen went dark and blurred behind a
   card, and nothing could be looked at until the card was dealt with. Now the result is a notice at the top of the screen: what
   happened and the buttons that were on the card, out of the way and tucked down to one line at a click. The field stays
   in view, and the camera, the selection and the inspector work on it as before.

   And the world runs on. A battle that is decided has not stopped: the wounded fall, the beaten man gives himself up or
   walks away, a body settles. For up to a minute after the result (RUN.max) the battle keeps being stepped with its
   result kept as it was declared, so nothing after it can change what the notice says. Only where nothing else owns the
   time after a result: not in a campaign (its own brief takes the battle over), and not while the aftermath is running
   (aftermath.js: breaking, securing and consolidating are already the time after the result, until it says complete).
   A message the battle has already written is not written again while it runs on (a result re-declared every step would
   otherwise fill the reports).

   Page only, outermost on the step: a headless battle ends where it always ended, so page = headless holds up to the
   result, which is as far as the proof sets and drills compare. The one other place: a watched battle fought in a worker
   (ghost-thread.ts), which loads this after its battle's scripts and asks for it (runOnHere), so the battle the page
   draws runs on there as it would have here. */
(function(){
'use strict';
const G     =typeof globalThis!=='undefined'?globalThis:self;
const SIM=G.CinderSim&&G.CinderSim.Simulation;
if(!SIM||(typeof document==='undefined'&&!SIM.runOnHere))return;
const P=SIM.prototype,base=P.step;
const RUN=SIM.runOnModel={on:true,max:60};

function eligible(s     ){
 if(!RUN.on||!s.result||s.campaign)return false;
 if(s.aftermath&&!s.aftermath.done)return false;
 const st=SIM.settings||{};
 return st.runOn!==false;
}
P.step=function(dt     ){
 if(!this.result||!eligible(this))return base.apply(this,arguments);
 const R=this._runOn||(this._runOn={result:this.result,reason:this.endReason,at:this.time});
 if(this.time-R.at>=RUN.max)return;
 const write=this.log;
 this.log=function(t     ,b     ){const E=this.events||[];for(const e of E)if(e.title===t&&e.body===b)return;return write.call(this,t,b);};
 this.result=null;this.endReason=null;
 try{return base.apply(this,arguments);}
 finally{
  if(Object.prototype.hasOwnProperty.call(this,'log'))delete this.log;
  if(this.log!==write)this.log=write;
  this.result=R.result;this.endReason=R.reason;
 }
};

if(typeof document==='undefined')return;   // a worker's battle: the step only
/* ---- the notice: the result card docked in the corner, no shade over the field ---------------------------------- */
const css=`
#result.overlay{position:fixed!important;inset:auto!important;top:58px!important;left:50%!important;right:auto!important;bottom:auto!important;transform:translateX(-50%);
 display:block!important;background:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;pointer-events:none;z-index:520!important}
#result.overlay.hidden{display:none!important}
#result .brief{pointer-events:auto;position:relative;width:min(380px,92vw)!important;max-height:min(62vh,640px)!important;overflow:auto;
 padding:14px 16px!important;box-shadow:0 4px 18px rgba(0,0,0,.22)!important}
#result h2{font-size:20px!important;line-height:1.2!important;margin:8px 0 6px!important}
#result .brief>p{font-size:11.5px!important;line-height:1.55!important;margin:0 0 4px!important}
#result .primary{padding:8px 14px!important;margin-top:8px!important}
body.ui-shell #result #drillCard.brief{width:min(520px,94vw)!important;max-height:min(70vh,720px)!important}
#result .ro-tuck{position:absolute;top:6px;right:6px;width:22px;height:22px;padding:0;border:1px solid rgba(127,140,140,.35);border-radius:4px;
 background:transparent;font:700 12px/1 system-ui;cursor:pointer;color:inherit}
#result.ro-tucked .brief{max-height:none!important;overflow:hidden;padding:8px 36px 8px 12px!important}
#result.ro-tucked .brief>*:not(.eyebrow):not(h2):not(.ro-tuck){display:none!important}
#result.ro-tucked h2{font-size:14px!important;margin:4px 0 0!important}
#result .ro-live{display:block;margin-top:2px;font:600 9px/1.3 var(--ui-mono,monospace);letter-spacing:.08em;opacity:.7}`;
function boot(){
 const st=document.createElement('style');st.textContent=css;document.head.append(st);
 const r=document.getElementById('result');if(!r)return;
 const brief=r.querySelector('.brief');if(!brief)return;
 const b=document.createElement('button');b.className='ro-tuck';b.title='Tuck the notice away (click again to open it)';b.textContent='–';
 b.onclick=e=>{e.stopPropagation();r.classList.toggle('ro-tucked');b.textContent=r.classList.contains('ro-tucked')?'+':'–';};
 brief.prepend(b);
 /* a line under the heading while the world runs on, so the moving field is not taken for a game still being played */
 const live=document.createElement('span');live.className='ro-live';
 const eb=brief.querySelector('.eyebrow');if(eb)eb.append(live);
 const tick=()=>{try{
  const s=typeof sim!=='undefined'?sim:null,R=s&&s._runOn;
  live.textContent=R&&!r.classList.contains('hidden')?(s.time-R.at<RUN.max?'· the field runs on':'· the field has settled'):'';
  if(r.classList.contains('hidden')&&r.classList.contains('ro-tucked')){r.classList.remove('ro-tucked');b.textContent='–';}
 }catch(e){}requestAnimationFrame(tick);};
 requestAnimationFrame(tick);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
