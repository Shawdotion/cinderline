/* GENERATED from src/duel-film.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The film (Hands 6.4.4): the duel shot as the reference film was shot. Browser only; drawing only.

   Two things the simulation does not draw on its own:

   - SPARKS where steel meets steel hard enough to strike them. A blade turned aside, knocked away or bound
     (melee-men.js's list of clashes, sim._mmClash: where they met, how fast the blow was going, what each held) throws a spray of hot
     fragments when both are steel and the blow was going faster than about 7 m/s (EST: a cut, not a press). They fly
     outward from where the edges crossed, fall under gravity and cool from white to orange in about a quarter of a
     second, on the battle's own clock, so slow motion slows them. Nothing else sparks: wood on steel, a fist, a press.
   - THE FILM'S CAMERA is gl-world.js's 'cinema' eye (pov.js: B to it from a man's eyes); the Melee Duel's FILM cards
     (duel-ui.js) open on it.

   Reads the clashes and the drawn clock; writes nothing into the battle. */
(function(root){
'use strict';
if(typeof document==='undefined')return;
const L=root.CinderDrawLayers,SIM=root.CinderSim&&CinderSim.Simulation;
if(!L||!SIM)return;
const STEEL=/knife|blade|axe|katana|machete|sword|bayonet|hatchet|halligan|crowbar|sledge|hammer|etool|spade/;
const isSteel=(k     )=>{if(!k)return false;const o=SIM.meleeObjects&&SIM.meleeObjects[k],kind=o&&o.kind||'';return STEEL.test(String(k))||/blade|knife|axe|pry|hammer/.test(kind);};
const F={vMin:7,n:14,life:.26,g:9.8,speed:[2.2,6.5]};
const SPARKS       =[];
let lastSim     =null,lastT=-1;
/* a hash of the event's time and the spark's number: the same spray every time the moment is played */
function h(a     ,b     ){let x=Math.imul((a*1e4)|0,2654435761)^Math.imul(b+1,1597334677);x^=x>>>15;x=Math.imul(x,2246822519);x^=x>>>13;return((x>>>0)%100000)/100000;}
function collect(sim     ){
 if(sim!==lastSim){lastSim=sim;lastT=-1;SPARKS.length=0;}
 const Q=sim._mmClash;if(!Q)return;
 for(const e of Q){
  if(!(e.t>lastT))continue;lastT=e.t;
  if(!(e.v>=F.vMin)||!isSteel(e.objA)||!isSteel(e.objB))continue;
  SPARKS.push({x:e.x,y:e.y,z:e.z,t:e.t,k:Math.min(1.6,e.v/12)});
 }
 while(SPARKS.length>40)SPARKS.shift();
}
L.register('duel-film',{order:45,world(gl     ,sim     ){
 const G=root.CinderGL,K=G&&G.api,CC=root.CinderGLCore;
 if(!K||!CC||!sim)return;
 collect(sim);
 const TW=root.CinderTween,now=TW&&TW.valid?TW.time:sim.time;
 for(const s of SPARKS){
  const age=now-s.t;if(age<0||age>F.life)continue;
  const f=age/F.life,n=Math.round(F.n*s.k);
  for(let k=0;k<n;k++){
   const a=h(s.t,k)*6.283185307179586,el=(h(s.t,k+97)-.35)*1.6,sp=(F.speed[0]+(F.speed[1]-F.speed[0])*h(s.t,k+31))*s.k;
   const vx=Math.cos(a)*Math.cos(el)*sp,vy=Math.sin(a)*Math.cos(el)*sp,vz=Math.sin(el)*sp;
   const x=s.x+vx*age,y=s.y+vy*age,z=s.z+vz*age-.5*F.g*age*age;
   const hot=f<.35?'#fff6d8':f<.7?'#ffd27a':'#ff9a3a',r=.012+.012*(1-f);
   K.glowParticle(x,y,z,r,CC.packColour(hot,1-f*.8),1);
   /* its streak: where it was a moment ago */
   const t2=Math.max(0,age-.018),x2=s.x+vx*t2,y2=s.y+vy*t2,z2=s.z+vz*t2-.5*F.g*t2*t2;
   K.seg(x2,y2,z2,x,y,z,.006,1,CC.packColour(hot,.75*(1-f)),2);
  }
  if(age<.05)K.glowParticle(s.x,s.y,s.z,.07*s.k,CC.packColour('#fff3d0',1-age/.05),1);
 }
}});
root.CinderDuelFilm={F,SPARKS};
})(typeof globalThis!=='undefined'?globalThis:this);
