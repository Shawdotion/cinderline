/* GENERATED from src/melee-pose.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The drawn body is the simulated body (melee.md §4.19, §15.3 P1; MELEE-M1A-REVISED.md item 2). Owner: P. Browser only
   (after melee-figure.js). Under S.meleePoseModel: drawing only. It reads u.cqc, u.wounds, u.injury, u.mbal / u.bal and
   the figures' own memory, and never writes the simulation; it makes no handles (the infected's near figures come to it
   through z-draw.js's seam, as the handle z-draw.js already has, or not at all).

   WHO IS DRAWN AS HIS OWN BODY. A man (or one of the infected) is a fighter while the simulation has him in close
   contact (u.cqc, body.js's export, written by B under S.meleeModel) and for as long after as his figure is still
   moving on its own: the active ragdoll settling from a blow, a fall and the getting up, a hand on a fresh wound while
   he stands. The ~24 fighters nearest the eye (the middle of the screen, or the eye through his own eyes) are drawn
   whole by melee-figure.js; the rest, and everybody else, are today's figures. The nearest are chosen at the end of each
   picture for the next (a new fighter is admitted at once while there is room), so the choice never flickers within a
   picture. A man who walks off while clutching goes back to today's figure, which walks.

   HOW. gl-world.js's soldier() and the infected's near-figure seam (GL.zkit.glZombie, z-draw.js) are wrapped: a fighter
   drawn whole is posed there (his joints from u.cqc by 6.0's alpha, the ragdoll stepped by the drawn clock) and the rest
   pass to the figure below. Every fighter is then drawn from this file's draw layer (draw-layers.js, after the men and
   the rows), so that grips can be pinned first: a hand of one held on the joint of the other (u.cqc.grips, read as
   {joint: his, other: the other's id, otherJoint: the other's}; the one whose joint is a wrist is the one holding). An
   object he dropped lies drawn where it fell even after he is today's figure again. A weapon grabbed (weapon retention:
   grapple.js's P.heldWeaponOf and P.gripsOn, C's, read only) is drawn between the two bodies with every hand on it where
   the simulation says it holds (melee-figure.js retain()).
   Off (S.meleePoseModel.on false), nothing here draws and every call passes straight through: the picture is 6.3.4's.

   THE CONTRACT (as at hands-0):
   S.drawLayers.register('melee-pose', {world(gl, sim, frame), card(sim, id), order})
   CinderMeleePose.stats      {frame, fighters, full, drawn, built, held, ms}: the last picture's
   CinderMeleePose.figureOf(u) -> the figure drawn for him (the drawing's memory), or null */
(function(root){
'use strict';
const S=root.CinderSim&&root.CinderSim.Simulation;
const FIG=root.CinderMeleeFigure;
if(!S||!FIG||!FIG.version)return;
const M=S.meleePoseModel||(S.meleePoseModel={on:true});
Object.assign(M,{owner:'P',file:'melee-figure.js, melee-pose.js',
 walkOff:.35        // m/s: a fighter with no contact moving faster than this goes back to today's figure, which walks. EST
});
const on=()=>M.on!==false;
const FIGS=new WeakMap();                         // the drawing's memory: entity -> figure
const Q       =[];                                       // this picture's fighters drawn whole: {u, f, O, t}
const SEEN       =[];                                    // this picture's fighters, drawn whole or not: {u, x, y}
let FULL=new Set(),DROPS     =new Set(),lastSim     =null;
const stats={frame:0,fighters:0,full:0,drawn:0,built:0,held:0,ms:0,solid:0,handed:0};
let solidN=0;                                     // this picture's solid bodies, drawn where the map draws its men
const AT     ={x:0,y:0,g:0,f:0,t:0,ground:null,ko:false,fall:false,infected:false};
const GL=()=>root.CinderGL;

function wants(u     ){
 if(!u)return false;
 if(u.cqc)return true;
 const f=FIGS.get(u);
 /* (Motion 6.4.9: a man down or dead whose figure is still on its feet has a fall to make, as this body) */
 return !!(f&&(!FIG.settled(f)||!u.alive&&f.st&&f.st.mode==='up'));
}
function admit(u     ){
 if(FULL.has(u))return true;
 if(FULL.size<M.near){FULL.add(u);return true;}
 return false;
}
function figureOf(u     ,sim     ){
 let f=FIGS.get(u);
 const b=FIG.bodyRec(u,sim);
 if(!f||f.body!==b||f.person!==u.person){
  const old=f;f=FIG.build(u,sim);f.person=u.person;
  if(old&&old.st)f.st=old.st;                     // the same man, his body record made again: his motion goes on
  FIGS.set(u,f);stats.built++;
 }
 return f;
}
function fallOf(u     ){
 const b=u.zombie||u.isRow?u.bal:u.mbal,m=b&&b.mode;
 return m==='falling'||m==='down'||m==='crawl';
}
/* Pose one fighter where he is drawn; false if he is to be drawn as today's figure after all. */
function poseOne(u     ,sim     ,x     ,y     ,f     ){
 const K=GL().api,TW=root.CinderTween,tv=!!(TW&&TW.valid);
 const fig=figureOf(u,sim),t=tv?TW.time:sim.time;
 /* walked off: no contact, and moving as a man walks */
 if(!u.cqc&&fig.st&&fig.st.mode==='up'){
  const st=fig.st,dt=st.wt!=null?t-st.wt:0;
  const v=dt>0?Math.hypot(x-st.wx,y-st.wy)/dt:0;
  st.wx=x;st.wy=y;st.wt=t;
  if(v>M.walkOff){st.clutch=null;st.quiet=true;st.tone=1;st.D.fill(0);st.V.fill(0);return false;}
 }else if(fig.st){fig.st.wx=x;fig.st.wy=y;fig.st.wt=t;}
 AT.x=x;AT.y=y;AT.g=K.hAt(x,y);AT.f=f;AT.t=t;AT.ground=K.hAt;AT.sim=sim;   // the battle, read only (Motion 6.4.9: the pose at the drawn moment)
 AT.infected=!!(u.zombie||u.isRow);
 AT.ko=!AT.infected&&(!!(sim.conscious&&u.vitals&&!sim.conscious(u))||!!u.dead);   // the dead have no tone either (Motion 6.4.9)
 AT.fall=fallOf(u)||!u.alive;   // a man out of the fight (a casualty going down: bodies.js) goes down as this body (Motion 6.4.9)
 const O=FIG.pose(fig,u,tv?TW.alpha:1,AT);
 Q.push({u,f:fig,O,t});
 if(fig.st&&fig.st.drop)DROPS.add(fig);
 return true;
}
function seen(u     ,x     ,y     ){SEEN.push({u,x,y});}
/* A new battle: nothing of the last one's pictures is kept. Asked before a man is posed (it was asked only when the layer
   drew, after the men's pass, so the first picture of a battle posed its fighters and then forgot them: nobody was drawn
   in it). */
function fresh(sim     ){
 if(sim===lastSim)return;
 lastSim=sim;FULL=new Set();DROPS=new Set();Q.length=0;SEEN.length=0;
}
/* ---- the battle's own body (Flesh and bone, decided 2026-12-15) -------------------------------------------------------
   A man or one of the infected with a solid body in the battle (melee-figure.ts solidOf) is drawn here and now, where the
   map would have drawn him, from the battle's joints: at every distance at which he is drawn at all (he is not one of the
   nearest M.near: the map's own figure thins itself with distance, from the same joints), without the walk-off, and
   without a place in the layer's queue of figures to pin and draw. He is listed there only so that a hand of another
   figure can find the joint it holds. */
const SFRAME     ={api:null,u:null,t:0,f:0,sim:null};
function solidHere(u     ,sim     ,x     ,y     ,f     ){
 const K=GL().api,TW=root.CinderTween,tv=!!(TW&&TW.valid);
 const fig=figureOf(u,sim),t=tv?TW.time:sim.time;
 AT.x=x;AT.y=y;AT.g=K.hAt(x,y);AT.f=f;AT.t=t;AT.ground=K.hAt;AT.sim=sim;AT.infected=!!(u.zombie||u.isRow);AT.ko=false;AT.fall=false;
 const O=FIG.pose(fig,u,tv?TW.alpha:1,AT);
 if(fig.st){fig.st.wx=x;fig.st.wy=y;fig.st.wt=t;}
 SFRAME.api=K;SFRAME.u=u;SFRAME.t=t;SFRAME.f=f;SFRAME.sim=sim;
 FIG.draw(null,fig,O,SFRAME);
 SFRAME.u=SFRAME.sim=null;
 Q.push({u,f:fig,O,t,done:true});solidN++;
 if(fig.st&&fig.st.drop)DROPS.add(fig);
 return true;
}
/* THE HAND-OVER OF A BODY THE BATTLE NO LONGER KEEPS. A man down (out, or dead) whose solid body was drawn a moment ago
   and is gone from the battle's record is the map's body from now on (gl-world.ts glBody). That body is made from a fresh
   pose (makeBody: prone where he is, or standing as he was hit) and would fall afresh; here it is given the joints he was
   last drawn from, at rest, so it lies exactly where he lay, in the same skin, and moves again only when something moves
   it (a mate's hands, a blast). His gun is not put back in hands that did not hold it. The figure is forgotten, so the
   round figure never takes him. Older than a quarter of a second, the joints are not his any more (he was carried, or out
   of sight): the map's own body, as before. */
function handOver(u     ,fig     ,sim     ){
 const st=fig.st,p=fig.p17,K=GL().api,TW=root.CinderTween,t=TW&&TW.valid?TW.time:sim.time;
 st.solid=false;st.src=null;
 FIGS.delete(u);
 if(!p||u.isRow||typeof K.ensureBody!=='function'||!(st.t!=null&&(Math.abs(t-st.t)<.25||Math.abs(t-st.kept)<.25)))return;
 if(K.bodies&&K.bodies.get(u))return;             // the map has his body already: it is that body's to go on with
 const b=K.ensureBody(u),rd=b&&b.rd;
 if(!rd||!rd.p||!rd.q||rd.p.length<p.length)return;
 const n=st.gun?p.length:45;                      // the gun's two joints only where he held it
 for(let i=0;i<n;i++)rd.p[i]=rd.q[i]=p[i];
 if(!st.gun)b.weapon=null;
 rd.t=Math.max(rd.t||0,(rd.duration||0)+1);rd.done=true;rd.still=99;
 stats.handed++;
}

/* ---- the men: gl-world.js's soldier() ----------------------------------------------------------------------------- */
function chrome(u     ){
 /* what today's figure puts over a man on the map: the health bar of a selected man, PINNED */
 try{
  if(typeof project!=='function'||typeof ctx==='undefined'||!ctx)return;
  const TW=root.CinderTween,x=TW&&TW.valid?TW.x(u):u.x,y=TW&&TW.valid?TW.y(u):u.y;
  const h=u.posture==='prone'?.45:u.posture==='crouch'?1:1.5,p=project(x,y,h+.55);
  if(typeof selected!=='undefined'&&selected.includes(u.id)){ctx.fillStyle='#479dbb';ctx.fillRect(p.x-4,p.y,8*u.hp/100,1.5);}
  if(u.suppression>.65){ctx.fillStyle='#b77838';ctx.font='bold 7px Arial';ctx.textAlign='center';ctx.fillText('PINNED',p.x,p.y-4);}
 }catch(e){}
}
function manHere(u     ){
 const g=GL();
 if(!on()||!g||!g.active||!g.api||!u||u.editorRemoved)return false;
 /* (Flesh and bone) the battle's own body first, whatever else is true of him: fighting, falling, lying, dead, dragged */
 const sc=FIG.solidOf?FIG.solidOf(u):null;
 if(sc||FIGS.has(u)){
  const s0=simNow();
  if(s0){
   fresh(s0);
   if(sc){
    if(typeof visible==='function'&&!visible(u))return false;
    const TW=root.CinderTween,tv=!!(TW&&TW.valid),x=tv?TW.x(u):u.x,y=tv?TW.y(u):u.y,f=tv&&TW.angle?TW.angle(u):(u.angle||0),st=(FIGS.get(u)||{}).st;
    /* (Already fought 7.407) far off, what was written for him a moment ago does until he has moved by half a dot (gl-world.ts, men
       far off): on his feet, getting to them or at rest, that is, with nobody in his hands, and nothing he dropped still falling.
       A body that is falling is posed for every picture, since it is listened to for where it lands. */
    if(g.farFigure&&st&&st.solid&&!st.drop&&(!sc.free||sc.rest||sc.phase==='getup')&&!(sc.grips&&sc.grips.length)){g.farFigure(u,()=>solidHere(u,s0,x,y,f));st.kept=tv?TW.time:s0.time;}
    else solidHere(u,s0,x,y,f);
    if(!u.zombie)chrome(u);
    return true;
   }
   const fs=FIGS.get(u);
   if(fs&&fs.st&&fs.st.solid&&!u.alive){handOver(u,fs,s0);return false;}
  }
 }
 if(u.carried)return false;
 /* a man this figure drew goes on being drawn by it when he goes down (6.4.1: a knockout, his topple and his lying, were
    handed back to today's figure, pack, rifle and all): out, until he is up again; dead, until his body has settled */
 /* (Motion 6.4.9: a man killed where he stood still, his figure at rest, falls as this body too; until then he was handed
    at once to the battle's casualty figure, which fell with the rifle the duel had taken from him) */
 if(!u.alive){const f0=FIGS.get(u);if(!f0||u.dead&&f0.st&&f0.st.quiet&&f0.st.mode!=='up')return false;}
 if(typeof visible==='function'&&!visible(u))return false;
 if(!wants(u))return false;
 const sim=simNow();                              // game.js's battle (a global lexical binding, not on window)
 if(!sim)return false;
 fresh(sim);
 const TW=root.CinderTween,tv=!!(TW&&TW.valid);
 const x=tv?TW.x(u):u.x,y=tv?TW.y(u):u.y,f=tv&&TW.angle?TW.angle(u):(u.angle||0);
 seen(u,x,y);
 if(!admit(u))return false;
 if(!poseOne(u,sim,x,y,f))return false;
 if(!u.zombie)chrome(u);
 return true;
}
function simNow(){try{return typeof sim!=='undefined'?sim:null;}catch(e){return null;}}
if(typeof root.soldier==='function'){
 const below=root.soldier;
 root.soldier=function(u     ){
  let mine=false;
  try{mine=manHere(u);}catch(e){mine=false;warnOnce(e);}
  if(mine)return;
  return below.apply(this,arguments);
 };
}

/* ---- the infected's near figures: z-draw.js's seam (GL.zkit.glZombie, the handle it already has or its stand-in) -- */
function installRows(){
 const g=GL(),K=g&&g.zkit;
 if(!K||typeof K.glZombie!=='function'||K.glZombie.melee)return;
 const below=K.glZombie;
 const mine=function(           u     ,at     ){
  let drawn=false;
  try{
   if(on()&&g.active&&u&&at){
    const sim=simNow();
    /* (Flesh and bone) a row with a solid body in the battle: drawn from it, as a unit is */
    if(sim&&FIG.solidOf&&FIG.solidOf(u)){fresh(sim);drawn=solidHere(u,sim,at.x,at.y,at.f);}
    else if(sim&&wants(u)){fresh(sim);seen(u,at.x,at.y);if(admit(u))drawn=poseOne(u,sim,at.x,at.y,at.f);}
   }
  }catch(e){drawn=false;warnOnce(e);}
  if(drawn)return;
  return below.call(this,u,at);
 };
 mine.melee=true;K.glZombie=mine;
}
installRows();
if(typeof addEventListener==='function')addEventListener('DOMContentLoaded',installRows);
/* (Flesh and bone, decided 2026-12-15) one of the store's rows whose body is solid in the battle, drawn from it here and
   now where z-draw.js has it (x, y, facing f): for one that is dead (z-draw.js drawDeadRow, drawDeadList), which the seam
   above for the living does not take. False where it is not drawn here (the switch off, no solid record), and the map's
   own body takes it, as before. */
function rowSolid(u     ,x     ,y     ,f     ){
 try{
  const g=GL();
  if(!on()||!g||!g.active||!g.api||!u||!FIG.solidOf||!FIG.solidOf(u))return false;
  const sim=simNow();if(!sim)return false;
  fresh(sim);return solidHere(u,sim,x,y,f);
 }catch(e){warnOnce(e);return false;}
}

/* ---- grips: a hand held on what it holds -------------------------------------------------------------------------- */
const WR     ={lWr:['lSh','lEl'],rWr:['rSh','rEl']};
/* What a grip holds that is not a joint (grapple.js's parts): the collar at his neck, the hair at his head, a sleeve at
   the nearer elbow. A grip on a weapon is the weapon's (retainAll). */
const PART     ={collar:['neck'],hair:['head'],sleeve:['lEl','rEl']};
function pinGrips(byId     ){
 if(Q.length<2)return;
 for(const q of Q){
  if(q.done)continue;                             // a solid body's wrists are the battle's: never put anywhere here
  const c=q.u.cqc,G=c&&c.grips;if(!G||!G.length)continue;
  for(const gr of G){
   const arm=WR[gr.joint],o=byId.get(gr.other);
   if(!arm||!o)continue;
   const O=q.O,T=o.O,w=FIG.J[gr.joint]*3;
   let b=FIG.J[gr.otherJoint];
   if(b==null&&PART[gr.otherJoint]){
    let best=1e9;
    for(const n of PART[gr.otherJoint]){const k=FIG.J[n]*3,d=(T[k]-O[w])**2+(T[k+1]-O[w+1])**2+(T[k+2]-O[w+2])**2;if(d<best){best=d;b=FIG.J[n];}}
   }
   if(b==null)continue;
   const s=q.f.s;
   FIG.solve2(O,FIG.J[arm[0]],FIG.J[arm[1]],FIG.J[gr.joint],T[b*3],T[b*3+1],T[b*3+2],s.upperArm,s.forearm,0,0,-1);
  }
 }
}
/* ---- weapon retention: a grabbed weapon between two bodies (grapple.js's contract: P.heldWeaponOf, P.gripsOn; read,
        never written) ----------------------------------------------------------------------------------------------- */
const HELD       =[];
function retainAll(sim     ,byId     ){
 HELD.length=0;
 if(!Q.length||typeof sim.heldWeaponOf!=='function')return;
 const done=new Set();let grips=null;
 for(const q of Q){
  if(q.u.zombie||q.u.isRow)continue;
  let h=null;try{h=sim.heldWeaponOf(q.u);}catch(e){h=null;}
  if(!h||done.has(h.id))continue;done.add(h.id);
  if(!grips){
   grips=[];const ids=new Set();
   for(const r of Q){let G=null;try{G=typeof sim.gripsOn==='function'?sim.gripsOn(r.u):null;}catch(e){G=null;}
    if(G)for(const g of G)if(g&&g.weapon!=null&&!ids.has(g.id)){ids.add(g.id);grips.push(g);}}
  }
  /* (a solid body's hands are not pinned to the weapon: the retention reads a copy of his joints, drawn already) */
  const line=FIG.retain(h,grips,(id     )=>{const r=byId.get(id)||null;return r&&r.done?(r.copy||(r.copy={u:r.u,f:r.f,O:Float32Array.from(r.O)})):r;});
  if(line)HELD.push(line);
 }
}

/* ---- the layer: every fighter drawn whole, the dropped objects, and the nearest chosen for the next picture -------- */
let warned=false;
function warnOnce(e     ){if(!warned){warned=true;console.warn('melee-pose:',e);}}
function world(gl     ,sim     ,frame     ){
 const t0=typeof performance!=='undefined'?performance.now():0;
 stats.frame++;
 fresh(sim);
 const g=GL();
 stats.solid=solidN;solidN=0;
 if(!on()||!g||!g.active||!g.api){Q.length=0;SEEN.length=0;return;}
 const byId=new Map();for(const q of Q)if(q.u.id!=null)byId.set(q.u.id,q);
 try{pinGrips(byId);retainAll(sim,byId);}catch(e){warnOnce(e);HELD.length=0;}
 const K=g.api;let n=0;
 for(const q of Q){if(q.done)continue;try{n+=FIG.draw(gl,q.f,q.O,{api:K,u:q.u,t:q.t});}catch(e){warnOnce(e);}}
 for(const h of HELD){try{n+=FIG.drawHeld(K,h);}catch(e){warnOnce(e);}}
 stats.held=HELD.length;HELD.length=0;
 /* dropped objects of men no longer drawn whole */
 if(DROPS.size){
  const TW=root.CinderTween,t=TW&&TW.valid?TW.time:sim.time,drawn     =new Set(Q.map(q=>q.f));
  for(const f of DROPS){
   if(!f.st||!f.st.drop){DROPS.delete(f);continue;}
   if(!drawn.has(f))n+=FIG.drawDrop(gl,f,{api:K,t});
  }
 }
 /* the nearest to the eye are drawn whole in the next picture */
 let ex=0,ey=0;const Z=g.zkit,POV=Z&&Z.POV;
 if(POV&&POV.on&&POV.eye){ex=POV.eye.x;ey=POV.eye.y;}else if(Z&&Z.focus){const p=Z.focus();ex=p.x;ey=p.y;}
 if(SEEN.length>M.near){
  for(const s of SEEN)s.d=(s.x-ex)*(s.x-ex)+(s.y-ey)*(s.y-ey);
  SEEN.sort((a,b)=>a.d-b.d);
 }
 FULL=new Set();for(let i=0;i<SEEN.length&&i<M.near;i++)FULL.add(SEEN[i].u);
 stats.fighters=SEEN.length;stats.full=Q.length;stats.drawn=n;
 Q.length=0;SEEN.length=0;
 if(typeof performance!=='undefined')stats.ms=performance.now()-t0;
}
function card(sim     ,id     ){
 if(!on()||!sim||!sim.units)return null;
 const u=sim.units[id];const f=u&&FIGS.get(u);if(!f)return null;
 const b=f.body;if(!b||b.std)return null;
 return['Drawn as his own body: '+(b.stature*100).toFixed(0)+' cm, '+b.mass.toFixed(0)+' kg, arms '+(b.seg.arm*100).toFixed(0)+' cm'];
}
if(root.CinderDrawLayers)root.CinderDrawLayers.register('melee-pose',{order:40,world,card});

root.CinderMeleePose={stats,figureOf:(u     )=>FIGS.get(u)||null,wants,M,rowSolid};
})(typeof globalThis!=='undefined'?globalThis:this);
