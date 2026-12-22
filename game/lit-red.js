/* GENERATED from src/lit-red.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Lit red 7.396: the player's own men drawn in red over everything, through walls, trees, smoke, hulls and the ground, at
   the press of a button in the top bar, so where each of them is can be seen at a glance.

   ONE WORLD. Nothing here draws a second man. As each of the player's men is drawn, gl-world.ts keeps the round parts he
   was drawn with (his weapon, his kit, his limbs where he is too small for his skin), lays his body on his own joints at
   his own limbs' widths where his skin is drawn (gl-rig.ts), and puts a ball where his head was drawn; when the picture is
   finished it draws them again as red glow with the depth test off, so nothing in the picture can stand in front of them.
   This file holds the switch, the red, and who is lit.

   Who is lit: the men of the side the player holds (ai-orders.ts playerHolds); while he watches (autoplay, which every
   battle starts in), the side he held last, blue if he has held none. Alive, or down and not dead; not one of the
   infected, not a civilian, not a man taken off the field. The man whose eyes the camera is is left out by the drawing
   (gl-world.ts litWants): his own body would be the screen. Nothing of the other side is lit, and nothing in the battle
   changes: what a man sees, knows or does is his own; this is the player's picture only.

   S.litRedModel = {on, colour, alpha, minPx}: on, the switch (the button); colour, the red of the button's own figure;
   alpha, how much of the picture under a part's middle it covers; minPx, the least width a part is drawn at, in pixels, so
   a man a kilometre off is still a red mark. S.litRedOf(sim, u): whether u is lit. */
(function(){
'use strict';
const root     =typeof window!=='undefined'?window:globalThis;
const S     =root.CinderSim&&root.CinderSim.Simulation;
if(!S)return;
const M     =S.litRedModel=S.litRedModel||{on:false,colour:'#ed1c24',alpha:.9,minPx:2.5};

/* the side the player holds; while he watches, the side he held last (sim.held), blue if none */
function held(sim     ,team     ){
 if(team==null||!sim)return false;
 if(!sim.autoplay&&sim.playerHolds)return !!sim.playerHolds(team);
 const h=sim.held;
 return h?!!h[team]:team===0;
}
S.litRedOf=function(sim     ,u     ){
 return !!(u&&!u.dead&&!u.zombie&&!u.civilian&&!u.editorRemoved&&held(sim,u.team));
};

/* ---- the button ---------------------------------------------------------------------------------------------------
   In the top bar, first of its buttons: the figure lit red when the men are, grey when not. It stood in the view tools at
   first, and went with them when that row was closed (panels.ts remembers a closed row), leaving no sign of it; the top
   bar cannot be closed, and only BARE puts it away. A page with no top bar has it in the view tools still
   (clear.css #litRed). The figure is the one picture the button has: off is the same figure with its colour taken out. */
if(typeof document==='undefined')return;
function mark(){
 const b=document.getElementById('litRed');
 if(!b)return;
 b.classList.toggle('on',!!M.on);
 b.setAttribute('aria-pressed',M.on?'true':'false');
}
function button(){
 const bar=document.querySelector('#uiTop .ui-globals'),at=bar||document.querySelector('.view-tools');
 if(!at||document.getElementById('litRed'))return;
 const b=document.createElement('button');
 b.id='litRed';
 b.title='Your men lit red, seen through everything (walls, trees, smoke, the ground). Click again for the plain picture.';
 const img=document.createElement('img');
 img.src='assets/icons/lit-red.png';img.alt='Light my men red';img.draggable=false;
 b.append(img);
 b.onclick=()=>{b.blur();M.on=!M.on;mark();};
 if(bar)bar.prepend(b);else at.append(b);
 mark();
}
addEventListener('DOMContentLoaded',button);
if(document.readyState!=='loading')setTimeout(button,0);
})();
