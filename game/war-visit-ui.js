/* GENERATED from src/war-visit-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Hunters 4.2 — The War: SEE THEM, on a unit's panel.

   Any unit of yours (or any unit at all when nobody's side is being played): the war stands still, and the
   battlefield opens on the ground where it is, with its men and its neighbours doing what they are doing
   (war-visit.js). Look round, take the eyes of any of them, walk among them. BACK TO THE WAR at the bottom
   puts the map back exactly as it was: nothing that happens on a visit is written to the war. A unit in a
   fight is not visited — the panel offers the fight itself. */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderWar||!window.CinderWarUI)return;
const W=window.CinderWar,UI=window.CinderWarUI;
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};

const css=document.createElement('style');
css.textContent=`#warVisitBar{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:1500;display:none;gap:8px;align-items:center;padding:8px 10px;border-radius:6px;background:#222d31f2;border:1px solid #4d5d62;color:#e3e9ea;font:600 11px var(--ui-font,system-ui);box-shadow:0 6px 20px #0006;max-width:92vw}
#warVisitBar.on{display:flex}
#warVisitBar button{font:600 10px/1 var(--ui-font,system-ui);letter-spacing:.06em;padding:6px 9px;border-radius:4px;border:1px solid #5b9cbd;background:#3c7fa0;color:#fff;cursor:pointer}`;
document.head.append(css);
const bar=el('div');bar.id='warVisitBar';
const text=el('span',null,'');const back=el('button',null,'BACK TO THE WAR');
bar.append(text,back);document.body.append(bar);

let visiting     =null;
function visit(u     ){
 const war=UI.war();
 if(!war||typeof launchOperation!=='function'){UI.toast&&UI.toast('The battlefield is not loaded.');return;}
 if(u.engaged){UI.toast&&UI.toast(u.name+' is in a fight: open the fight to fight it or watch it.');return;}
 if(W.fit(war,u)<1){UI.toast&&UI.toast('There is nobody left in '+u.name+' to see.');return;}
 const settings=W.visitSettings(war,u);
 visiting={war,unit:u.id};
 UI.api.paused=true;
 UI.close();
 let h=7;for(const c of String(u.id))h=(Math.imul(h,31)+c.charCodeAt(0))|0;
 launchOperation((war.seed^h^Math.floor(war.time))>>>0,true,settings);
 /* A look, not a fight: the clock of the battlefield is the player's to start. */
 try{window.paused=false;}catch(e){}
 text.textContent='With '+u.name+', '+settings.warLocale.visit.text+' ('+W.when(war)+'). The war is waiting:';
 bar.classList.add('on');
}
function leave(){
 if(!visiting)return;
 visiting=null;bar.classList.remove('on');
 try{window.paused=true;}catch(e){}
 UI.open();
}
back.onclick=leave;
/* Another battle launched over the top of a visit is not a visit any more. */
setInterval(()=>{if(visiting&&window.sim&&!sim.warVisit){visiting=null;bar.classList.remove('on');}},800);

UI.hooks.unit.push((u     ,actions     ,war     ,api     )=>{
 const mine=war.player==null||u.team===war.player;
 if(!mine)return;
 const b=el('button',null,'SEE THEM');
 b.title=u.engaged?'In a fight: open the fight to fight it or watch it':'Go to them on the ground: see them, by name, doing what they are doing';
 b.disabled=!!u.engaged;
 b.onclick=()=>visit(u);
 actions.prepend(b);
});
window.CinderWarVisit={visit,leave,active:()=>!!visiting};
})();
