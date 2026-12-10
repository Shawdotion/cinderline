/* GENERATED from src/pose-carry.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* pose-carry.ts (From life 7.336): a man's whole pose between the battle's steps.

   WHAT WAS WRONG. Engine 6.0 (draw-tween.ts) carries where a man is and which way he faces between the battle's steps.
   His pose was still worked out on every picture from what the battle said at that moment, and most of what the battle
   says about a body changes only at its steps: how far up his weapon is, how far he leans, how far through getting
   down he is, what his hands are at. So with thirty steps a second and sixty pictures, a joint moved on one picture and
   stood on the next (a rifle coming up, its muzzle picture by picture: 0, 12, 12, 34, 34, 51 cm). Counted on 281 men
   over 40 s of a fight (tools/gallery/posejumps.cjs, 7.330): over the two pictures of a step the weapon's judder was
   0.47, his arms' 0.39, his trunk's 0.20 (0 is moving evenly on both, 1 moving on one of them only).

   WHAT IT IS NOW. His pose is taken as each step leaves it: the drawing asks for the battle held at its step
   (draw-tween.ts hold), so every spring in the pose runs a step at a time and the pose of a step is one pose. It is
   kept in his own frame (from the ground under him, turned to his trunk's facing) with the pose of the step before,
   and what is drawn is as far from the one to the other as the picture's moment is between the two steps, put back
   where he is drawn. One step behind the battle, as his place already is, and moving on every picture.

   WHAT IT IS NOT. A movement. Nothing here decides how a man gets from one thing to another; it shows what the battle's
   steps hold, on every picture instead of every other. Where the pose changes kind in one step (one carry for another,
   a hand to a pouch) that is still as sudden as the pose makes it, and it is mended where the pose is made, by giving
   the man the movement a man makes, never by fading one pose into another here.

   NOT CARRIED (drawn as before): a man with a casualty in his hands, a man in a way aboard a vehicle, and a man with
   an eye on him (the player's own, a helmet camera), whose pose is worked out for the eye at the picture's moment.

   Presentation only: nothing here writes to the battle. K.on false, the drawing is 7.330's. Pure, so the tests reach
   it: poses in, poses out. */
(function(root     ){
'use strict';
const PI=Math.PI,TAU=PI*2,NJ=17,N3=NJ*3;

const K     ={
 on:true,       // the pose carried between the steps
 gap:.25,       // s: a man not drawn for longer than this starts again where he is
 jump:3,        // m, and
 snap:1.2,      // rad in one step: a placement, not a movement (draw-tween.ts LIMIT.man, SNAP)
 stats:{starts:0,steps:0,drawn:0,between:0}
};

const wrap=(a     )=>{a=(a+PI)%TAU;if(a<0)a+=TAU;return a-PI;};

/* ---- his own frame -----------------------------------------------------------------------------------------------

   World to his own: from (x, y) on the ground at g, turned so his trunk faces along x. A pose kept this way goes with
   him: put back at another place and facing it is the same body there. */
function toLocal(W     ,x     ,y     ,g     ,a     ,L     ){
 const c=Math.cos(a),s=Math.sin(a);
 for(let i=0;i<N3;i+=3){const dx=W[i]-x,dy=W[i+1]-y;L[i]=dx*c+dy*s;L[i+1]=dy*c-dx*s;L[i+2]=W[i+2]-g;}
}
function toWorld(B     ,x     ,y     ,g     ,a     ,W     ){
 const c=Math.cos(a),s=Math.sin(a);
 for(let i=0;i<N3;i+=3){const bx=B[i],by=B[i+1];W[i]=x+bx*c-by*s;W[i+1]=y+bx*s+by*c;W[i+2]=g+B[i+2];}
}

/* ---- a man's record ---------------------------------------------------------------------------------------------- */
const RECS=new WeakMap();
function make(){
 return{sim:null,fl:-1,n:0,
  tA:0,tB:0,FA:new Float32Array(N3),FB:new Float32Array(N3),   // the last two steps' poses, in his own frame, and their times
  gA:0,gB:0,lA:NaN,lB:NaN,                                     // the ground under him and his legs' facing (from his trunk's) at each
  xB:0,yB:0,aB:0,                                              // where the later step had him
  tD:-Infinity,                                                // the moment last drawn
  g:0,leg:NaN};                                                // as drawn: the ground under him, his legs' facing
}
function rec(u     ){let r=RECS.get(u);if(!r){r=make();RECS.set(u,r);}return r;}
/* what a man is, for not carrying him across a change of it (draw-tween.ts manFlags) */
function flagsOf(u     ){return(u.alive?1:0)|(u.mounted?2:0)|(u.carried?4:0)|(u.editorRemoved?8:0)|(u.draggedBy!=null?16:0)|(u.vehicle?32:0);}

const LN=new Float32Array(N3);

/* ---- the drawing's side ---------------------------------------------------------------------------------------------

   W: his pose in the world as the latest step left it, worked out with the battle held at its step. A: {sim, u,
   t (the battle's time), T (the moment drawn), sx, sy, sg, sa (where he stands at the step, the ground under him, his
   trunk's facing), x, y, a (where he is drawn, and facing), leg (his legs' facing at the step, or null)}. W is written
   with the pose to draw; r.g is the ground under him as drawn, r.leg his legs' facing as drawn (not a number when he
   has none).

   The arithmetic, for one coordinate of one joint in his own frame: A at the step before (time tA), B at the latest
   (tB), the picture's moment T between them. w = (T - tA) / (tB - tA), drawn = A + (B - A) w. Two pictures to a step,
   w is a half and then one: half the step's movement on each. */
function draw(r     ,W     ,A     ){
 const t=A.t,fl=flagsOf(A.u);
 let T=A.T;
 toLocal(W,A.sx,A.sy,A.sg,A.sa,LN);
 const lg=A.leg!=null&&A.leg===A.leg?wrap(A.leg-A.sa):NaN;
 let fresh=r.n===0||r.sim!==A.sim||r.fl!==fl||t<r.tB-1e-9||t-r.tB>K.gap;
 if(!fresh){const dx=A.sx-r.xB,dy=A.sy-r.yB;fresh=dx*dx+dy*dy>K.jump*K.jump||Math.abs(wrap(A.sa-r.aB))>K.snap;}
 if(fresh){
  /* no step before this one to draw from: he is drawn as he is */
  r.sim=A.sim;r.fl=fl;r.n=1;r.FA.set(LN);r.FB.set(LN);r.tA=r.tB=t;r.gA=r.gB=A.sg;r.lA=r.lB=lg;r.tD=-Infinity;
  K.stats.starts++;
 }else if(t>r.tB+1e-9){
  /* a new step: the latest becomes the one before */
  const f=r.FA;r.FA=r.FB;r.FB=f;r.FB.set(LN);r.tA=r.tB;r.tB=t;r.gA=r.gB;r.gB=A.sg;r.lA=r.lB;r.lB=lg;r.n=2;
  K.stats.steps++;
 }else{
  /* the same step drawn again: the pose as it is now worked out stands for the step */
  r.FB.set(LN);r.gB=A.sg;r.lB=lg;
 }
 r.xB=A.sx;r.yB=A.sy;r.aB=A.sa;
 if(T<r.tD)T=r.tD;            // the picture's moment never goes back over one already drawn
 if(T>r.tB)T=r.tB;
 const dT=r.tB-r.tA,w=dT>0?T<=r.tA?0:(T-r.tA)/dT:1;
 r.tD=T;
 r.g=r.gA+(r.gB-r.gA)*w;
 r.leg=r.lB===r.lB?A.a+(r.lA===r.lA?r.lA+wrap(r.lB-r.lA)*w:r.lB):NaN;
 K.stats.drawn++;
 /* as the step left him, where the step left him: the pose stands as it was worked out */
 if(w>=1&&A.x===A.sx&&A.y===A.sy&&A.a===A.sa)return;
 if(w<1)K.stats.between++;
 const a=r.FA,b=r.FB;
 for(let i=0;i<N3;i++)LN[i]=a[i]+(b[i]-a[i])*w;
 toWorld(LN,A.x,A.y,r.g,A.a,W);
}

const API     ={K,rec,draw,make,toLocal,toWorld};
if(typeof module!=='undefined'&&module.exports)module.exports=API;
else root.CinderPoseCarry=API;
})(typeof window!=='undefined'?window:globalThis);
