/* GENERATED from src/grenade-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* What a grenade looks like: in the air, on the ground, and going off.

   Before 2.3 a thrown grenade was invisible until it burst. A man in a room had no way of seeing
   the thing that had just come through the door, and a player had no way of seeing it either.
   Now each kind is drawn as the object it is — a dark oval, a canister, a bottle with its rag
   alight — tumbling along its arc and lying where it stopped, and the kinds that do not explode
   have their own signature: the white glare of thermite, the flash of a stun grenade.

   PRESENTATION ONLY. It reads `sim.grenades`, `sim.thermites` and `sim.flashes` and writes
   nothing; its flicker comes from its own clock and its own random numbers. */
(function(){
'use strict';
if(typeof document==='undefined')return;
const prevEffects=typeof effects==='function'?effects:null;
if(!prevEffects)return;

const LOOK     ={
 FRAG:{c:'#3d4a38',r:.06,len:0},HE:{c:'#54553b',r:.065,len:0},FLASH:{c:'#50565a',r:.05,len:.12},
 SMOKE:{c:'#6d7372',r:.06,len:.14},MOLOTOV:{c:'#4d6a55',r:.045,len:.26},THERMITE:{c:'#5c5a52',r:.065,len:.13},
 WP:{c:'#62645c',r:.065,len:.13}
};
let seed=7;
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}

function glDraw(A     ){
 const col=A.col,t=sim.time;
 for(const g of sim.grenades||[]){
  const L=LOOK[g.kind]||LOOK.FRAG;
  const spin=g.rest?0:t*14+(g.spin||0);
  if(L.len){
   // A canister or a bottle: a short segment, turning in the air.
   const dx=Math.cos(spin)*L.len/2,dz=Math.sin(spin)*L.len/2;
   const a=Math.atan2(g.vy||0,g.vx||0),ux=Math.cos(a),uy=Math.sin(a);
   A.seg(g.x-ux*dx,g.y-uy*dx,g.z-dz,g.x+ux*dx,g.y+uy*dx,g.z+dz,L.r*2,2.2,col(L.c),A.SEG_ROUND|A.SEG_SHADED);
   if(g.kind==='MOLOTOV'){
    // The rag, alight.
    const fl=.7+.3*Math.sin(t*31+g.spin*5);
    A.glowParticle(g.x+ux*dx,g.y+uy*dx,g.z+dz+.04,.18*fl,col('#ffb14acc'),1);
    A.glowParticle(g.x+ux*dx,g.y+uy*dx,g.z+dz+.05,.07,col('#fff0c0'),1);
   }
  }else{
   A.disc(g.x,g.y,g.z,L.r,2.4,col(L.c),.8,A.DISC_SHADED);
  }
  if(g.rest)A.groundDecal(g.x,g.y,.09,.07,0,col('#1f2d3350'),1,7,1);
 }
 // Thermite: a small, fierce white light and a shower of sparks while it burns.
 for(const th of sim.thermites||[]){
  const left=th.until-t,z=A.hAt(th.x,th.y)+.15;
  if(left<=0)continue;
  const fl=.8+.2*Math.sin(t*47+th.x);
  A.glowParticle(th.x,th.y,z,.55*fl,col('#fff6e0'),1);
  A.glowParticle(th.x,th.y,z+.1,1.3*fl,col('#ffc07266'),1);
  seed=(Math.round(t*30)*977+Math.round(th.x*13))>>>0||1;
  for(let i=0;i<6;i++){
   const a=rnd()*6.283,r=rnd()*.9,h=rnd()*.7;
   A.glowParticle(th.x+Math.cos(a)*r,th.y+Math.sin(a)*r,z+h,.05,col('#ffe2a0'),1);
  }
 }
 // A stun grenade: brighter than everything for a tenth of a second, and a puff of grey after.
 for(const f of sim.flashes||[]){
  const age=t-f.time,z=A.hAt(f.x,f.y)+.4;
  if(age<.12)A.glowParticle(f.x,f.y,z,4.5*(1-age/.12)+1,col('#ffffff'),1);
  if(age<1)A.particle(f.x,f.y,z+age*.6,.5+age*1.4,C2(A,'#b8bcbe',.5*(1-age)),0,.8,0,f.x*3);
 }
}
function C2(A     ,hex     ,a     ){return window.CinderGLCore?window.CinderGLCore.packColour(hex,a):A.col(hex);}

/* The Canvas 2D fallback: the same things, flat. */
function draw2D(){
 if(typeof project!=='function'||typeof ctx==='undefined')return;
 const k=typeof scale==='function'?scale():4;
 for(const g of sim.grenades||[]){
  const L=LOOK[g.kind]||LOOK.FRAG,p=project(g.x,g.y,g.z-(sim.heightAt?.(g.x,g.y)||0));
  ctx.fillStyle=L.c;ctx.beginPath();ctx.arc(p.x,p.y,Math.max(1.6,k*.08),0,7);ctx.fill();
  if(g.kind==='MOLOTOV'){ctx.fillStyle='#ffb14a';ctx.beginPath();ctx.arc(p.x,p.y-2,Math.max(1.4,k*.06),0,7);ctx.fill();}
 }
 for(const th of sim.thermites||[]){const p=project(th.x,th.y,.2);ctx.fillStyle='#fff6e0';ctx.beginPath();ctx.arc(p.x,p.y,Math.max(2,k*.2),0,7);ctx.fill();}
 for(const f of sim.flashes||[]){const age=sim.time-f.time;if(age>.15)continue;const p=project(f.x,f.y,.4);
  ctx.fillStyle='rgba(255,255,255,'+(1-age/.15)+')';ctx.beginPath();ctx.arc(p.x,p.y,k*3,0,7);ctx.fill();}
}

effects=function(){
 prevEffects();
 if(typeof sim==='undefined'||!sim)return;
 const GLr=window.CinderGL;
 if(GLr&&GLr.active&&GLr.api)glDraw(GLr.api);
 else draw2D();
};
})();
