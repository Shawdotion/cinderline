/* GENERATED from src/world-walk-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The world 7.20 — walking the war's ground yourself: the page's side of it (the walk is world-walk.ts).

   On the war's map, any unit of yours has GO THERE YOURSELF: you are put down beside it, in first person, on the ground
   it stands on, and from there you walk where you like. The window of ground round you is raised again, centred on you,
   whenever you come near its edge (world-walk.ts says when); the war's clock runs as you walk. Where you are is drawn on
   the war's map when you come back to it, and GO BACK DOWN puts you there again.

   What a new window costs is a pause while the battlefield is built again (measured in the notes of the edition); what
   it keeps is in world-walk.ts. */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderWar||!window.CinderWarUI)return;
const W=window.CinderWar,UI=window.CinderWarUI;
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};

const css=document.createElement('style');
css.textContent=`#worldWalkBar{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:1500;display:none;gap:8px;align-items:center;padding:8px 10px;border-radius:6px;background:#222d31f2;border:1px solid #4d5d62;color:#e3e9ea;font:600 11px var(--ui-font,system-ui);box-shadow:0 6px 20px #0006;max-width:92vw}
#worldWalkBar.on{display:flex}
#worldWalkBar button{font:600 10px/1 var(--ui-font,system-ui);letter-spacing:.06em;padding:6px 9px;border-radius:4px;border:1px solid #5b9cbd;background:#3c7fa0;color:#fff;cursor:pointer}`;
document.head.append(css);
const bar=el('div');bar.id='worldWalkBar';
const text=el('span',null,'');const back=el('button',null,'BACK TO THE WAR');
bar.append(text,back);document.body.append(bar);

let walking     =null;
const STATS={windows:0,lastMs:0,worstMs:0};
/* (each window its own seed, by its corner: the drawing keeps the ground it has built for as long as the battle's seed is
   the same, and a second window on the first one's seed was drawn with the first one's hills, the eye under them) */
const seedOf=(war     ,L     )=>((war.seed^0x77^Math.imul(L.x0|0,73856093)^Math.imul(L.y0|0,19349663))>>>0);
/* take the man who is you, in first person, as the command room does (you.ts) */
function take(){
 const s=window.sim,K=s&&s.worldWalk,u=K?s.unitById(K.you):null;
 if(!u)return null;
 if(window.CinderFreeCam&&CinderFreeCam.active())CinderFreeCam.exit();
 if(window.CinderPOVControl&&CinderPOVControl.active())CinderPOVControl.letGo(true);
 if(window.CinderPOV&&window.CinderPOVControl){CinderPOV.enter(u);CinderPOVControl.take(u);}
 return u;
}
function raise(settings     ,first     ){
 const war     =walking.war,t=performance.now();
 launchOperation(seedOf(war,settings.warLocale),true,settings);
 try{window.paused=false;}catch(e){}
 const u=take();
 const ms=performance.now()-t;STATS.windows++;STATS.lastMs=ms;if(!first&&ms>STATS.worstMs)STATS.worstMs=ms;
 say();
 if(first&&u&&window.CinderPOVControl)CinderPOVControl.note('You are on the ground at '+settings.warLocale.place+'. Walk where you like: the ground goes on. Click to take the mouse.',6000);
 return u;
}
function say(){
 if(!walking)return;
 const war=walking.war,Y=war.you;
 const K=window.sim&&window.sim.worldWalk,e=K&&K.fight?(war.engagements||[]).find((x     )=>x.id===K.fight):null;
 /* (7.22: a fight in the window is said to be one; and what became of the last one, once, when the country comes back) */
 text.textContent=(e?'In the fight at '+e.place:'On the ground at '+W.placeName(war,Y))+' ('+W.when(war)+'), '+(Y.x/1000).toFixed(2)+' km east, '+(Y.y/1000).toFixed(2)+' km south. The war goes on round you:';
 const F=Y.lastFight;
 if(F&&!F.told&&!e){F.told=true;const o=F.out;
  if(window.CinderPOVControl&&o)CinderPOVControl.note('The fight at '+F.place+': '+(o.winner==null?'nothing decided; the war has it now':W.TEAMS[o.winner].name+' won')+'. Blue lost '+(o.dead[0]+o.wounded[0])+', Red '+(o.dead[1]+o.wounded[1])+'.',9000);}
}
function go(at     ){
 const war=UI.war();
 if(!war||typeof launchOperation!=='function'){UI.toast&&UI.toast('The battlefield is not loaded.');return;}
 if(at||!war.you)W.walkStart(war,at);
 walking={war};W.walking=war;
 UI.api.paused=true;
 UI.close();
 raise(W.walkSettings(war),true);
 bar.classList.add('on');
}
function leave(){
 if(!walking)return;
 const war=walking.war,s=window.sim,K=s&&s.worldWalk,u=K?s.unitById(K.you):null;
 if(u){war.you.x=K.x0+u.x;war.you.y=K.y0+u.y;war.you.face=u.facing;}
 walking=null;W.walking=null;bar.classList.remove('on');
 if(window.CinderPOVControl&&CinderPOVControl.active())CinderPOVControl.letGo(true);
 if(window.CinderPOV&&CinderPOV.active())CinderPOV.exit();
 try{window.paused=true;}catch(e){}
 UI.open();
}
back.onclick=leave;
/* The window goes with you; and a battle launched over the top of a walk is not a walk any more. */
setInterval(()=>{
 if(!walking)return;
 const s=window.sim,K=s&&s.worldWalk;
 if(!K){walking=null;W.walking=null;bar.classList.remove('on');return;}
 if(K.shift)raise(W.walkShift(walking.war,s),false);
 else say();
},250);

UI.hooks.unit.push((u     ,actions     ,war     )=>{
 const mine=war.player==null||u.team===war.player;
 if(!mine)return;
 const b=el('button',null,'GO THERE YOURSELF');
 b.title='Be put down beside them, as yourself, and walk from there: the ground goes on as far as the war does';
 b.onclick=()=>go({x:u.x+6,y:u.y+5});
 actions.prepend(b);
});
/* where you are, on the war's map */
UI.hooks.over.push((ctx     ,s     ,war     ,toScreen     )=>{
 const Y=war&&war.you;if(!Y)return;
 const p=toScreen(Y.x,Y.y);
 ctx.save();ctx.strokeStyle='#ffe9a8';ctx.fillStyle='#ffe9a8';ctx.lineWidth=1.5;
 ctx.beginPath();ctx.arc(p.x,p.y,6,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(p.x,p.y,1.8,0,Math.PI*2);ctx.fill();
 ctx.font='600 10px system-ui';ctx.fillText('YOU',p.x+9,p.y+3);ctx.restore();
});
window.CinderWorldWalk={go,leave,active:()=>!!walking,stats:STATS};
})();
