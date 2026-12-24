/* GENERATED from src/dogs-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Pristan 7.10 — dogs drawn: lying, standing, barking, on their chains; and the posts' searchlight beams (dogs-fx.js).
   What life.js decided, as it looks. Read-only: nothing here changes the battle; what it keeps (where each dog was
   before the last step, for drawing it between steps) is its own.

     A DOG         A small body on four legs by its own size (sim.dogs[i].size, its height at the shoulder), its coat by
                   its number: lying flat with its head on its paws when it is quiet; up on its legs, head turned to
                   what it heard, when it is alert; head up and jaw open, a breath of steam in the cold air at each bark,
                   when it barks; on its side when it has been shot. A chained dog's chain runs from its kennel to its
                   collar and sags when it is slack; a kennel is a box with a pitched lid and a dark door. The boatyard's
                   dogs run free inside their fence and have no kennel drawn.
     A SEARCHLIGHT A post's searchlight (life.js: a power.js light it switches and turns ten degrees at a time) is drawn as
                   the beam goes out to where its light stops lighting the ground (power.js bakes a flood out to about
                   fifty metres), and a bright lamp head.

   Drawn in a Pristan battle with Life (sim.life) only. In the map view without the GL renderer, a dot and a short line
   for the head. */
(function(){
'use strict';
if(typeof document==='undefined'||typeof appendTacticalEntries!=='function')return;
const G=()=>window.CinderGL&&window.CinderGL.active&&window.CinderGL.api?window.CinderGL.api:null;
const on=()=>typeof sim!=='undefined'&&!!sim&&sim.scenario==='pristan'&&!!sim.life&&(sim.dogs&&sim.dogs.length||sim.life.lights&&sim.life.lights.search.length);
const TAU=Math.PI*2,wrapA=(a     )=>{a=(a+Math.PI)%TAU;if(a<0)a+=TAU;return a-Math.PI;};
const COATS=['#2b2622','#5b4431','#7c6a54','#a08766','#3d3833','#b9a88c','#6e5a45','#4a4a46'];

/* ---- where a dog is drawn: between the steps (draw-tween.js's rule, as craft-fx.js keeps it for craft) ------------- */
const KEPT=new WeakMap();
const rec=(d     )=>{let r=KEPT.get(d);if(!r){r={px:d.x,py:d.y,ph:d.heading,cx:d.x,cy:d.y,ch:d.heading,bt:-1,at:-1};KEPT.set(d,r);}return r;};
const TW=window.CinderTween;
if(TW&&typeof TW.before==='function'&&typeof TW.after==='function'){
 const before=TW.before,after=TW.after;
 TW.before=function(s     ){if(s&&s.dogs&&s.life)for(const d of s.dogs){const r=rec(d);r.px=d.x;r.py=d.y;r.ph=d.heading;r.bt=s.tick;}return before.call(this,s);};
 TW.after=function(s     ){const out=after.call(this,s);if(s&&s.dogs&&s.life)for(const d of s.dogs){const r=rec(d);r.cx=d.x;r.cy=d.y;r.ch=d.heading;r.at=s.tick;}return out;};
}
function drawn(d     ){
 const r=KEPT.get(d);
 if(!r||!TW||!TW.valid||r.at!==sim.tick||r.bt!==r.at-1||Math.hypot(r.cx-r.px,r.cy-r.py)>3)return{x:d.x,y:d.y,h:d.heading||0,barkAt:d.lastBark??-9};
 const k=TW.alpha;return{x:r.px+(r.cx-r.px)*k,y:r.py+(r.cy-r.py)*k,h:r.ph+wrapA(r.ch-r.ph)*k,barkAt:d.lastBark??-9};
}
const clock=()=>TW&&TW.valid?TW.time:sim.time;
const hAt=(x     ,y     )=>sim.heightAt?sim.heightAt(Math.max(0,Math.min(sim.map.w,x)),Math.max(0,Math.min(sim.map.h,y))):0;

/* ---- a dog in GL ---------------------------------------------------------------------------------------------------- */
function dogGL(A     ,d     ,now     ){
 const P=drawn(d),s=d.size||.55,g=hAt(P.x,P.y),q=A.quatYaw(P.h),c=Math.cos(P.h),n=Math.sin(P.h);
 const at=(u     ,v     )=>({x:P.x+c*u-n*v,y:P.y+n*u+c*v});
 const coat=A.col(COATS[d.coat%COATS.length]),dark=A.col('#1c1a18'),nose=A.col('#0e0d0c');
 const L=1.25*s,W=.32*s,H=.33*s;
 if(d.state==='dead'){
  /* on its side */
  const p=at(0,0);A.boxI(p.x,p.y,g+.01,L,H,W*.9,q,coat);
  const h=at(L*.55,0);A.boxI(h.x,h.y,g+.01,.3*s,.24*s,.2*s,q,coat);
  return;
 }
 if(d.state==='lying'){
  /* flat, head on its paws */
  const p=at(0,0);A.boxI(p.x,p.y,g+.02,L*.95,W*1.1,H*.75,q,coat);
  const paws=at(L*.55,0);A.boxI(paws.x,paws.y,g+.01,.32*s,W*.9,.06*s,q,coat);
  const h=at(L*.6,0);A.boxI(h.x,h.y,g+.04,.3*s,.24*s,.2*s,q,coat);
  const sn=at(L*.6+.2*s,0);A.boxI(sn.x,sn.y,g+.04,.14*s,.13*s,.11*s,q,dark);
  for(const v of [-1,1]){const e=at(L*.55,v*.07*s);A.boxI(e.x,e.y,g+.04+.2*s,.05*s,.04*s,.08*s,q,dark);}
  const t=at(-L*.6,.1*s);A.boxI(t.x,t.y,g+.03,.32*s,.05*s,.05*s,q,coat);
  return;
 }
 /* up on its legs, or barking: the jaw open on each bark, the head up */
 const legH=.52*s,z0=g+legH,barking=d.state==='barking',since=now-(P.barkAt||-9),open=barking&&since>=0&&since<.35;
 for(const [u,v] of [[.38,.3],[.38,-.3],[-.38,.3],[-.38,-.3]]){const p=at(u*L,v*W*2);A.boxI(p.x,p.y,g,.08*s,.08*s,legH+.02,q,coat);}
 const b=at(0,0);A.boxI(b.x,b.y,z0,L,W,H,q,coat);
 const neck=at(L*.5,0);A.boxI(neck.x,neck.y,z0+H*.5,.18*s,.2*s,.26*s,q,coat);
 const up=barking?.16*s:.08*s;
 const h=at(L*.62,0);A.boxI(h.x,h.y,z0+H*.6+up,.3*s,.24*s,.24*s,q,coat);
 const sn=at(L*.62+.2*s,0);A.boxI(sn.x,sn.y,z0+H*.6+up+(open?.07*s:.03*s),.16*s,.13*s,.1*s,q,dark);
 if(open){const j=at(L*.62+.2*s,0);A.boxI(j.x,j.y,z0+H*.6+up-.02*s,.15*s,.12*s,.05*s,q,dark);}
 const tip=at(L*.62+.29*s,0);A.boxI(tip.x,tip.y,z0+H*.6+up+(open?.12*s:.08*s),.04*s,.06*s,.04*s,q,nose);
 for(const v of [-1,1]){const e=at(L*.56,v*.08*s);A.boxI(e.x,e.y,z0+H*.6+up+.24*s,.05*s,.04*s,(d.state==='up'||barking?.11:.08)*s,q,dark);}
 const t=at(-L*.55,0);A.boxI(t.x,t.y,z0+H*(barking||d.state==='up'?.9:.4),.3*s,.06*s,.06*s,q,coat);
 /* steam at the jaw in the cold air (early April at night: about freezing, EST) */
 if(open&&A.particle){const m=at(L*.62+.36*s,0);A.particle(m.x,m.y,z0+H*.6+up+.06*s,.07+.25*since,A.col('#d9dde2',.25*(1-since/.35)),0);}
}
function kennelGL(A     ,d     ){
 const k=d.kennel;if(!k)return;
 const g=hAt(k.x,k.y),q=A.quatYaw(0),wood=A.col('#5e4a35'),lid=A.col('#3e3328'),hole=A.col('#121110');
 A.boxI(k.x,k.y,g,.9,.75,.62,q,wood);
 for(const v of [-1,1])A.boxI(k.x,k.y+v*.19,g+.62+.06,.98,.44,.09,A.quatYaw(0),lid);
 A.boxI(k.x+.46,k.y,g+.06,.03,.34,.38,q,hole);
}
function chainGL(A     ,d     ){
 if(d.chain==null||!d.anchor||d.state==='dead')return;
 const P=drawn(d),s=d.size||.55,g0=hAt(d.anchor.x,d.anchor.y),g1=hAt(P.x,P.y);
 const lying=d.state==='lying',cz=g1+(lying?.12*s:.52*s+.33*s*.6);
 const ax=d.anchor.x+(d.kennel?.48:0),ay=d.anchor.y,az=g0+.12,len=Math.hypot(P.x-ax,P.y-ay),slack=Math.max(0,d.chain-len);
 const mx=(ax+P.x)/2,my=(ay+P.y)/2,mz=Math.max(Math.min(az,cz)-Math.min(.45,slack*.35),Math.min(g0,g1)+.02);
 const steel=A.col('#7d7f80');
 A.seg(ax,ay,az,mx,my,mz,.012,1,steel,A.SEG_ROUND);A.seg(mx,my,mz,P.x,P.y,cz,.012,1,steel,A.SEG_ROUND);
}
/* ---- a searchlight's beam --------------------------------------------------------------------------------------------- */
function beamGL(A     ,l     ){
 /* (By their own light 7.422) a post's lamp is among the battle's, its beam drawn as every lamp's is (beams.ts, beam-air.ts) */
 {const S=window.CinderSim&&window.CinderSim.Simulation       ;if(S&&S.beamModel&&S.beamModel.on)return;}
 const reach=Math.min(52,Math.sqrt(Math.max(1,(l.I||150000)/.06))*.55),c=Math.cos(l.yaw||0),n=Math.sin(l.yaw||0);
 const gEnd=hAt(l.x+c*reach,l.y+n*reach);
 A.seg(l.x,l.y,l.z,l.x+c*reach,l.y+n*reach,gEnd+.8,.5,1,A.col('#dfe7ff',.16),A.SEG_GLOW);
 A.seg(l.x,l.y,l.z,l.x+c*reach*.6,l.y+n*reach*.6,(l.z+gEnd+.8)/2+.4,.25,1,A.col('#f2f5ff',.22),A.SEG_GLOW);
 if(A.glowParticle){A.glowParticle(l.x,l.y,l.z,.35,A.col('#ffffff',.95),1);A.glowParticle(l.x+c*reach,l.y+n*reach,gEnd+.3,2.6,A.col('#dfe7ff',.18),1);}
}
/* ---- the map view without the renderer ------------------------------------------------------------------------------- */
function dog2D(d     ){
 if(typeof ctx==='undefined'||typeof project!=='function')return;
 const P=drawn(d),p=project(P.x,P.y,.3),q=project(P.x+Math.cos(P.h)*.6,P.y+Math.sin(P.h)*.6,.3);
 ctx.save();try{
  ctx.fillStyle=d.state==='dead'?'#5a3a32':COATS[d.coat%COATS.length];ctx.strokeStyle=d.state==='barking'?'#d8b45a':'#1c1a18';ctx.lineWidth=d.state==='barking'?2:1;
  ctx.beginPath();ctx.arc(p.x,p.y,Math.max(2,(typeof scale==='function'?scale():6)*.18),0,TAU);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();
 }finally{ctx.restore();}
}

function drawAll(){
 const A=G(),now=clock();
 if(A){
  for(const d of sim.dogs||[]){
   if(A.inView&&!A.inView(d.x,d.y,6))continue;
   if(d.kennel)kennelGL(A,d);
   chainGL(A,d);dogGL(A,d,now);
  }
  for(const S1 of (sim.life.lights&&sim.life.lights.search)||[]){const l=S1.l;if(l&&l.lit&&(!A.inView||A.inView(l.x,l.y,60)))beamGL(A,l);}
 }else for(const d of sim.dogs||[])dog2D(d);
}
const previousEntries=appendTacticalEntries;
appendTacticalEntries=function(entries     ){
 previousEntries(entries);
 if(on())entries.push({depth:1e9-2,draw:drawAll});
};
window.CinderDogsFX={drawn,drawAll};
})();
