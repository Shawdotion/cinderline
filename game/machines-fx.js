/* GENERATED from src/machines-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Foundry 7.0.20 — what the works' frames look like, and what comes off them.

   machines.js makes a frame a body of parts: plates with a rating and an integrity, actuators, limbs that part at a
   joint, a skull, a neck, a cell that vents. This file is how that body is seen. Page only: it reads the battle and
   writes nothing of it; its randomness is its own, seeded from where and when each thing happened, so a replay throws
   the same pieces the same way.

     THE FRAME      drawn from the same seventeen joints a man is (the pose, the ragdoll), but as what it is: thin alloy
                    struts with plating over their middles, an actuator disc at each shoulder, elbow, hip and knee with
                    the amber of its bearing showing, a chest plate with its ribs and the cell behind the sternum, the
                    spine in segments down an open waist, a pelvis plate, a skull on two pistons and its optics glowing:
                    two in front on the old S3, a ring of four on the S5 and S7 (design sheet 1). Nothing a man wears:
                    no kit, no pouches, no pack, no helmet. Each series its own metal: the S3 a warmer, older steel, the
                    S5 bright alloy, the S7 dark gunmetal. A limb machines.js says is gone is not drawn, alive or wrecked;
                    a wreck is the man's ragdoll with those joints parted before it falls, so it lies without them.
     THE HOUND      its own drawing (no skeleton of a man): a long plated hull with its nose and tail sloped, six optics
                    round it, four digitigrade legs (the front knees forward, the hind hocks back) trotting in diagonal
                    pairs at a stride read from the ground it covers, and a turret on top turning to what it aims at,
                    its gun along the turret line. With fewer than two legs it sits on its belly, a pillbox. Wrecked, the
                    hull lies down and canted, the legs splayed.
     THE STRIKE     every round a plate stops: a spray of sparks off the face (five to twelve, by the energy), a flake of
                    spall, a puff. Every round that goes through: sparks, the amber spit of the hydraulics behind the
                    plate, and a wisp of smoke. A plasma bolt on a plate splashes molten. A hydraulic line holed in a
                    joint (mechLeak) squirts its fluid out under pressure, a thin amber jet that lands in drops; lit by
                    an incendiary, it burns as it sprays.
     THE PIECES     what machines.js says left the frame (mechPartLeft) leaves it as a real piece, taken from where it
                    was drawn: an arm or a leg as its struts, plating and joints, a head with its optics going out, the
                    legs from the waist, a hound's turret with its gun or a leg; thrown along the hit by the energy that
                    took it, tumbling, bouncing, lying where it falls, leaking amber where it lands, under a shower of
                    sparks. Nothing comes off that machines.js did not take off.
     THE STOPPED    a limb that no longer works but is still on (machines.js's `fn`, or its actuator or member gone)
                    hangs from its last working joint, a dead weight that swings as the frame moves and drags on the
                    ground; a hound's stopped leg drags behind its hip. A line still bleeding drips from its joint until
                    it runs dry; fluid an incendiary lit flames and smokes at the joints (a hound's at its turret ring)
                    while it burns.
     THE CELL       breached and still on its feet, it vents: smoke and an orange flicker at the chest; at shutdown a
                    flare. A wreck smokes a while, a vented one for longer, and its torn joints spark.
     THE CARD       its portrait (portraits.js) is its skull and the optics it has left, not a man's face.

   The figures are presentation: how many sparks, how far a piece flies (a share of the energy left in the part, EST), how
   long a wreck smokes. None of them moves anything the battle reads. */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderSim)return;
/* The notes on the battle (below) go on wherever the page's files are loaded over a battle, the renderer or not (the
   parity test fights its battles with them, test-engine-60-parity.cjs); the drawing only where there is the renderer. */
const {Simulation:S}=CinderSim,P=S.prototype,GL=window.CinderGL||null,RD=window.CinderRagdoll||null,J=RD?RD.J:{},NJ=RD?RD.JOINTS:17;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));

/* ---- its own dice: seeded from where and when, as gore-fx.js's are ------------------------------------------- */
let seed=1;
function reseed(...v       ){let h=0x6d656368;for(const x of v)h=Math.imul(h^Math.round((x||0)*97),2654435761)>>>0;seed=h||1;if(G()&&G().fx)G().fx.reseed(...v,7);}
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
function rr(a     ,b     ){return a+rnd()*(b-a);}
const G=()=>window.CinderGore||null;
/* the battle on the page (game.js's own, a global binding and not a property of window) */
const SIM=()=>typeof sim!=='undefined'?sim:null;

/* ---- the metal ------------------------------------------------------------------------------------------------ */
/* By series: the old S3's warmer, worn steel; the S5's bright alloy (the sheet's); the S7's dark gunmetal. */
const METAL     ={
 3:{alloy:'#7a756c',plate:'#6c675d',plate2:'#5d5850',dark:'#36332e'},
 5:{alloy:'#858c92',plate:'#6a7177',plate2:'#5a6166',dark:'#2f3438'},
 7:{alloy:'#5f666b',plate:'#4d5459',plate2:'#41474b',dark:'#222528'}
};
const ACT='#9aa2a8',BEARING='#d9a03a',CELL='#c47a1a',SOCKET='#141414';
const RGB={alloy:[122,128,134],plate:[100,106,112],dark:[48,52,56],act:[154,162,168],amber:[200,140,40]};
const AMBER=[150,98,24];          // hydraulic fluid on the ground
const TONES=new Map();
function tone(s     ,dead     ){
 const key=(METAL[s]?s:5)+(dead?'d':'');
 let t=TONES.get(key);if(t)return t;
 const A=GL.api,m=METAL[METAL[s]?s:5],k=dead?.72:1,c=(h     )=>A.shade(A.col(h),k);
 t={alloy:c(m.alloy),plate:c(m.plate),plate2:c(m.plate2),dark:c(m.dark),act:c(ACT),bearing:c(BEARING),cell:c(CELL),socket:A.col(SOCKET),fluid:A.col('#b98424')};
 TONES.set(key,t);return t;
}

/* ---- what is left of it -------------------------------------------------------------------------------------- */
const LIMB_BONES     ={la:[J.lSh,J.lEl,J.lHa],ra:[J.rSh,J.rEl,J.rHa],ll:[J.lHi,J.lKn,J.lFo],rl:[J.rHi,J.rKn,J.rFo]};
const key2=(a     ,b     )=>a*64+b;
/* The bones not to draw: a limb gone at its root takes both its bones, at its middle the lower; the head off takes the
   neck; torn in half, the waist and the legs. Read from machines.js's own record of the frame (u.mb). */
function goneOf(b     ,bones     ){
 const g=new Set();
 const L=b.limbs||{};
 for(const k in LIMB_BONES){const lb=L[k];if(!lb||!lb.lost)continue;const [r,m,e]=LIMB_BONES[k];if(lb.lost==='root')g.add(key2(r,m));g.add(key2(m,e));}
 if(b.headOff)g.add(key2(J.chest,J.head));
 if(b.halved)for(const [a,c] of [[J.pelvis,J.chest],[J.pelvis,J.lHi],[J.pelvis,J.rHi],[J.lHi,J.lKn],[J.lKn,J.lFo],[J.rHi,J.rKn],[J.rKn,J.rFo]])g.add(key2(a,c));
 if(bones)for(const bn of bones)if(bn.hidden)g.add(key2(bn.stump!=null?bn.stump:bn.a,bn.b));
 return g;
}
/* Where each of a frame's optics sits round its head: a bearing off the way it faces, + toward the side machines.js calls
   its left ((-sin, cos) of the facing, the ragdoll's lSh). These are machines.js's own (OPTIC_AT), which its hit test and
   its split of sight to either side read, so the lens drawn dark is the one a round put out: the S3's pair either side of
   the front, its first on the left; the ring's four to the front, the left, the back and the right. machines.js's table
   where it lends it (S.mechOpticAt), else the same written out here: change the two together. */
const OPTIC_AT=S.mechOpticAt||{2:[.4,-.4],4:[0,Math.PI/2,Math.PI,-Math.PI/2]};
/* Its optics: which of those it was built with (two on an S3, a ring of four on an S5 or S7, six round a hound) are out.
   machines.js keeps the list (eyes.out); failing that a count still lit, or the S3's left and right. */
function optics(u     ){
 const b=u.mb||{},hound=u.form==='hound',n=hound?6:(b.series||u.series||5)>=5?4:2;
 let lit=n,out=null;
 const e=b.optics&&typeof b.optics==='object'?b.optics:b.eyes;
 /* machines.js's own list of which are out, when it keeps one */
 if(e&&Array.isArray(e.out)&&e.out.length)return e.out.length===n?e.out:Array.from({length:n},(_,i)=>!!e.out[i%e.out.length]);
 if(typeof e==='number')lit=e;
 else if(e&&Number.isFinite(e.left))lit=e.left;
 else if(e&&Array.isArray(e.list||e))out=(e.list||e).map((x     )=>!x);
 else if(e&&('l' in e||'r' in e)){if(n===2)out=[!e.l,!e.r];else lit=Math.round(n*((e.l?1:0)+(e.r?1:0))/2);}
 if(!out){
  lit=clamp(Math.round(lit),0,n);out=new Array(n).fill(false);
  /* which ones are out: an order of its own, so two frames with one optic gone are not blind on the same side */
  let h=(Math.imul((u.id|0)+3,2654435761)>>>0);
  const ord=[...Array(n).keys()].sort((a,c)=>((Math.imul(a+1,h)>>>0)%97)-((Math.imul(c+1,h)>>>0)%97));
  for(let i=0;i<n-lit;i++)out[ord[i]]=true;
 }
 return out;
}

/* ---- drawing the frame ----------------------------------------------------------------------------------------- */
const LAST=new WeakMap();        // unit → the joints it was last drawn with, for what comes off it next
function flicker(t     ,id     ){return .55+.45*Math.sin(t*37+id*1.3)*Math.sin(t*13.7+id*2.1);}
function keep(u     ,p     ,dead     ){
 let r=LAST.get(u);if(!r){r={p:new Float32Array(NJ*3),t:0,dead:false};LAST.set(u,r);}
 r.p.set(p.subarray?p.subarray(0,NJ*3):p.slice(0,NJ*3));r.t=SIM()?SIM().time:0;r.dead=dead;r.hound=null;
}
/* ---- a limb that has stopped ------------------------------------------------------------------------------------- */
/* A limb machines.js says no longer works but is still on (its `fn`: the drive motor wrecked, the loom cut, a line bled
   dry, its fluid burnt out; or its actuator or its member shot through) has nothing holding it where the pose would put
   it. It hangs from the last joint that still works: whole from the shoulder or the hip when the root has stopped or the
   upper member is gone, the forearm or the shin from the elbow or the knee when the middle has. Each joint below the
   stop is a weight on a rod of the limb's own length (the pose's), pinned to the joint above it, which the frame carries:
   it falls from where it was when it stopped, lags when the frame moves off and swings past when it stops, comes to rest
   under its pin, lies on the ground rather than going into it (and drags there, the ground holding it back), and keeps
   out of the frame's own trunk. Its state is the page's (SWING), stepped by the drawn clock; what the frame can still do
   is the injury model's, and this is only how the dead weight of the rest looks. */
const SWING=new WeakMap(),HANG=new Float32Array(NJ*3);
function slackAt(lb     ){
 if(!lb||lb.lost==='root')return null;
 if(lb.root<=0||lb.upper<=0)return'root';
 if(lb.lost!=='mid'&&(lb.mid<=0||lb.lower<=0))return'mid';
 return null;
}
function hang(u     ,b     ,p     ,A     ){
 let list     =null;
 for(const k in LIMB_BONES){const at=slackAt(b.limbs[k]);if(at)(list||(list=[])).push(k,at);}
 if(!list)return p;
 const now=A.dT(),sim=SIM();
 let sw=SWING.get(u);if(!sw||sw.sim!==sim){sw={sim,t:now,limbs:{}};SWING.set(u,sw);}
 const dt=now-sw.t;sw.t=now;
 HANG.set(p.subarray?p.subarray(0,NJ*3):p.slice(0,NJ*3));
 const X=(j     )=>[HANG[j*3],HANG[j*3+1],HANG[j*3+2]],pel=X(J.pelvis),che=X(J.chest);
 for(let i=0;i<list.length;i+=2){
  const k     =list[i],at     =list[i+1],[r,m,e]=LIMB_BONES[k],arm=k[1]==='a';
  const chain=at==='root'?[r,m,e]:[m,e],lens=[];
  for(let c=1;c<chain.length;c++){const a=X(chain[c-1]),z=X(chain[c]);lens.push(Math.hypot(z[0]-a[0],z[1]-a[1],z[2]-a[2])||.3);}
  let st=sw.limbs[k],run=Math.min(Math.max(dt,0),1/15);
  /* newly stopped: from where the pose had it; seen again after a while away: as it would have come to rest */
  if(!st||st.at!==at){st={at,pos:chain.slice(1).map(X),vel:chain.slice(1).map(()=>[0,0,0])};sw.limbs[k]=st;run=0;}
  else if(dt>.5||dt<0)run=1.2;
  const n=Math.ceil(run/.008),h=n?run/n:0,damp=Math.exp(-1.4*h),rad=arm?.04:.05;
  for(let s=0;s<n;s++)for(let c=0;c<st.pos.length;c++){
   const x=st.pos[c],v=st.vel[c],pin=c===0?X(chain[0]):st.pos[c-1],L=lens[c],o0=x[0],o1=x[1],o2=x[2];
   v[2]-=9.81*h;
   x[0]+=v[0]*h*damp;x[1]+=v[1]*h*damp;x[2]+=v[2]*h*damp;
   /* on its rod */
   let dx=x[0]-pin[0],dy=x[1]-pin[1],dz=x[2]-pin[2],l=Math.hypot(dx,dy,dz)||1e-6;
   x[0]=pin[0]+dx*L/l;x[1]=pin[1]+dy*L/l;x[2]=pin[2]+dz*L/l;
   /* an arm outside the trunk (a cylinder of 0.15 m round the spine) */
   if(arm){
    const sx=che[0]-pel[0],sy=che[1]-pel[1],sz=che[2]-pel[2],s2=sx*sx+sy*sy+sz*sz||1;
    const q=clamp(((x[0]-pel[0])*sx+(x[1]-pel[1])*sy+(x[2]-pel[2])*sz)/s2,0,1);
    const cx=x[0]-(pel[0]+sx*q),cy=x[1]-(pel[1]+sy*q),cz=x[2]-(pel[2]+sz*q),cl=Math.hypot(cx,cy,cz);
    if(cl<.15&&cl>1e-6){const f=.15/cl;x[0]=pel[0]+sx*q+cx*f;x[1]=pel[1]+sy*q+cy*f;x[2]=pel[2]+sz*q+cz*f;}
   }
   /* the ground under it, which holds back what drags on it */
   const g=A.hAt(x[0],x[1])+rad;
   let fr=1;if(x[2]<g){x[2]=g;fr=Math.exp(-14*h);}
   if(h>0){v[0]=(x[0]-o0)/h*fr;v[1]=(x[1]-o1)/h*fr;v[2]=(x[2]-o2)/h;}
  }
  for(let c=0;c<st.pos.length;c++){const j=chain[c+1],x=st.pos[c];HANG[j*3]=x[0];HANG[j*3+1]=x[1];HANG[j*3+2]=x[2];}
 }
 return HANG;
}
function frame(p     ,dead     ,opts     ,u     ){
 const A=GL.api,b=u.mb||{},T=tone(b.series||u.series||5,dead);
 if(!dead&&!u.dead&&b.limbs)p=hang(u,b,p,A);
 const X=(i     )=>p[i*3],Y=(i     )=>p[i*3+1],Z=(i     )=>p[i*3+2],JP=(j     )=>[X(j),Y(j),Z(j)];
 const gone=goneOf(b,opts&&opts.bones),has=(a     ,c     )=>!gone.has(key2(a,c));
 const FL=A.SEG_ROUND|A.SEG_SHADED;
 const SP=(a     ,c     ,w     ,col     ,min=1)=>A.seg(a[0],a[1],a[2],c[0],c[1],c[2],w,min,col,FL);
 const PL=(a     ,c     ,w     ,col     ,min=1)=>A.seg(a[0],a[1],a[2],c[0],c[1],c[2],w,min,col,A.SEG_SHADED);
 const D=(a     ,r     ,col     ,min=1)=>A.disc(a[0],a[1],a[2],r,min,col,1,A.DISC_SHADED);
 const lerp=(a     ,c     ,t     )=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t,a[2]+(c[2]-a[2])*t];
 const halved=!!b.halved,headOn=has(J.chest,J.head);
 /* The trunk's own frame — up the spine, across the shoulders, out of the chest — from the joints, so it is right
    standing, crawling or lying on its back (gl-world.js drawKit does the same for a man's kit). Torn in half, the
    spine is the neck's line. */
 let ux,uy,uz;
 if(!halved){ux=X(J.chest)-X(J.pelvis);uy=Y(J.chest)-Y(J.pelvis);uz=Z(J.chest)-Z(J.pelvis);}
 else if(headOn){ux=X(J.head)-X(J.chest);uy=Y(J.head)-Y(J.chest);uz=Z(J.head)-Z(J.chest);}
 else{ux=0;uy=0;uz=1;}
 const ul=Math.hypot(ux,uy,uz)||1;ux/=ul;uy/=ul;uz/=ul;
 let lx=X(J.lSh)-X(J.rSh),ly=Y(J.lSh)-Y(J.rSh),lz=Z(J.lSh)-Z(J.rSh);
 const dp=lx*ux+ly*uy+lz*uz;lx-=ux*dp;ly-=uy*dp;lz-=uz*dp;
 const ll=Math.hypot(lx,ly,lz)||1;lx/=ll;ly/=ll;lz/=ll;
 const fx=uy*lz-uz*ly,fy=uz*lx-ux*lz,fz=ux*ly-uy*lx;   // (Right-handed) out of its front: up x left in this world
 const tl=halved?.46:ul,B=halved?[X(J.chest)-ux*tl,Y(J.chest)-uy*tl,Z(J.chest)-uz*tl]:JP(J.pelvis);
 const at=(f     ,l     ,v     )=>[B[0]+fx*f+lx*l+ux*v*tl,B[1]+fy*f+ly*l+uy*v*tl,B[2]+fz*f+lz*l+uz*v*tl];
 /* The waist: the pelvis plate across the hips, the spine in segments, the three bars of the belly (sheet 1). */
 if(!halved){
  SP(JP(J.lHi),JP(J.rHi),.13,T.plate,1.2);
  SP(at(0,0,-.02),at(0,0,.06),.2,T.plate2,1.2);
  for(let i=0;i<3;i++)SP(at(.045,.075,.14+.1*i),at(.045,-.075,.14+.1*i),.045,T.alloy,.8);
 }
 for(let i=halved?2:0;i<4;i++)SP(at(-.035,0,.06+.21*i),at(-.035,0,.06+.21*i+.13),.07,T.dark,1);
 /* The chest: the plate, the two upper plates, the yoke across the shoulders, three ribs, the cell behind the sternum. */
 /* (flat-ended, as plates are: a capsule read as a toy's body) narrowing to the waist, the trapezoid of the sheet */
 PL(at(.025,0,halved?.52:.44),at(.025,0,.7),.29,T.plate,2);PL(at(.025,0,.68),at(.025,0,.97),.36,T.plate,2);
 for(const s of [1,-1])PL(at(.07,.085*s,.76),at(.07,.085*s,.95),.15,T.plate2,1);
 SP(JP(J.lSh),JP(J.rSh),.1,T.plate,1.2);
 for(let i=0;i<3;i++)SP(at(.16,.14,.56+.1*i),at(.16,-.14,.56+.1*i),.016,T.dark,.6);
 const cellAt=at(.17,0,.66);
 D(cellAt,.042,T.cell,.8);
 if(halved){D(at(-.02,0,.5),.085,T.dark,1);SP(at(0,.1,.49),at(0,-.1,.53),.04,T.alloy,.6);}      // the torn waist: dark metal, a strut end
 /* Neck and skull, on two pistons; the jaw plate under the optics. */
 const live=!dead&&!u.dead;
 if(headOn){
  const H=JP(J.head),hy=dead?Math.atan2(fy,fx):(opts.headYaw??opts.facing??Math.atan2(fy,fx)),hc=Math.cos(hy),hs=Math.sin(hy);
  for(const s of [1,-1]){const o=.028*s;SP([X(J.chest)+lx*o+ux*.04,Y(J.chest)+ly*o+uy*.04,Z(J.chest)+lz*o+uz*.04],[H[0]+lx*o-ux*.06,H[1]+ly*o-uy*.06,H[2]+lz*o-uz*.06],.022,T.dark,.6);}
  SP(JP(J.chest),lerp(JP(J.chest),H,.7),.03,T.alloy,.6);
  D(H,.104,T.alloy,2);
  D([H[0]+hc*.05,H[1]+hs*.05,H[2]-.06],.048,T.plate2,1);
  /* The optics: two in front (S3), or a ring of four (S5, S7), each a dark socket with the red of a lit one in it, where
     machines.js has them (OPTIC_AT), turned with the head they are on. */
  const out=optics(u),n=out.length,K=A.view.k||12,px=A.pov?0:2.2/K;
  const ring=OPTIC_AT[n]||OPTIC_AT[4];
  for(let i=0;i<n;i++){
   const a=hy+ring[i],o=[H[0]+Math.cos(a)*.094,H[1]+Math.sin(a)*.094,H[2]+.012];
   A.disc(o[0],o[1],o[2],.024,.6,T.socket,1,0);
   if(live&&!out[i]){
    A.glowParticle(o[0],o[1],o[2],Math.max(.022,px*.5),A.col('#ffd8c8',.95),1);
    A.glowParticle(o[0],o[1],o[2],Math.max(.07,px*1.15),A.col('#ff3a1e',.6),1);
   }
  }
 }else D([X(J.chest)+ux*.08,Y(J.chest)+uy*.08,Z(J.chest)+uz*.08],.05,T.dark,1);     // the neck's stump
 /* Arms and legs: a strut, its plating over the middle, the actuator at each joint with its bearing showing. */
 const eye=A.eyeward(X(J.chest),Y(J.chest),Z(J.chest));
 const act=(j     ,r     )=>{const a=JP(j);D(a,r,T.act,1);A.disc(a[0]+eye[0]*.012,a[1]+eye[1]*.012,a[2]+eye[2]*.012,r*.3,.5,T.bearing,1,0);};
 const stump=(j     ,r     )=>D(JP(j),r,T.dark,1);
 for(const [sh,el,ha] of [[J.lSh,J.lEl,J.lHa],[J.rSh,J.rEl,J.rHa]]){
  const A_=JP(sh),E=JP(el),Hn=JP(ha);
  if(has(sh,el)){SP(A_,E,.055,T.alloy);PL(lerp(A_,E,.2),lerp(A_,E,.72),.088,T.plate);
   if(has(el,ha)){SP(E,Hn,.048,T.alloy);PL(lerp(E,Hn,.22),lerp(E,Hn,.78),.074,T.plate);D(Hn,.036,T.dark,.8);act(el,.05);}
   else stump(el,.05);
   act(sh,.064);
  }else stump(sh,.06);
 }
 if(!halved){
  const fyaw=opts.legYaw??opts.facing??Math.atan2(fy,fx),tc=Math.cos(fyaw),ts=Math.sin(fyaw);
  for(const [hi,kn,fo] of [[J.lHi,J.lKn,J.lFo],[J.rHi,J.rKn,J.rFo]]){
   const Hh=JP(hi),K_=JP(kn),F=JP(fo);
   if(has(hi,kn)){SP(Hh,K_,.072,T.alloy);PL(lerp(Hh,K_,.18),lerp(Hh,K_,.72),.105,T.plate);
    if(has(kn,fo)){SP(K_,F,.062,T.alloy);PL(lerp(K_,F,.2),lerp(K_,F,.7),.09,T.plate);
     const dead_=dead||u.posture==='prone',dx=dead_?fx:tc,dy=dead_?fy:ts,dz=dead_?fz:0;
     SP([F[0]-dx*.03,F[1]-dy*.03,F[2]-.025-dz*.03],[F[0]+dx*.12,F[1]+dy*.12,F[2]-.025+dz*.12],.07,T.dark,.8);act(kn,.055);}
    else stump(kn,.055);
    act(hi,.062);
   }else stump(hi,.065);
  }
 }
 /* The cell, breached and still running: an orange flicker behind the sternum (the smoke is update's). */
 if(live&&b.cell&&b.cell.breached){const f=flicker(A.dT(),u.id|0);A.glowParticle(cellAt[0]+fx*.03,cellAt[1]+fy*.03,cellAt[2]+fz*.03,.12+.14*f,A.col('#ff8a2a',.5+.4*f),1);}
 /* A line still bleeding (machines.js lb.leak): the fluid running out of the joint as a thin trickle, which cells()
    lets fall in drops; it runs while the line has anything in it. */
 if(live&&b.limbs){const now=SIM()?SIM().time:0;for(const k in LIMB_BONES){const lb=b.limbs[k],L=lb&&lb.leak;
  if(!L||now>=L.until||lb.lost==='root'||lb.lost===L.at)continue;
  const j=JP(LIMB_BONES[k][L.at==='mid'?1:0]),f=.5+.5*Math.sin(A.dT()*9+(u.id|0)),len=.05+.07*f;
  A.seg(j[0],j[1],j[2]-.02,j[0],j[1],j[2]-.02-len,.011,.6,T.fluid,A.SEG_ROUND|A.SEG_SHADED);}}
 /* The gun, as every gun is drawn, between the hands or where it fell. */
 if(opts&&opts.weapon)A.drawWeapon(X(J.butt),Y(J.butt),Z(J.butt),X(J.muzzle),Y(J.muzzle),Z(J.muzzle),opts.weapon,opts.weaponId,opts.facing||0,!!opts.prone&&!dead,dead,opts.unit||null);
 keep(u,p,dead);
}

/* ---- the hound --------------------------------------------------------------------------------------------------- */
function qmul(a     ,b     ){return[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];}
function qrot(q     ,v     ){const x=q[0],y=q[1],z=q[2],w=q[3],tx=2*(y*v[2]-z*v[1]),ty=2*(z*v[0]-x*v[2]),tz=2*(x*v[1]-y*v[0]);return[v[0]+w*tx+y*tz-z*ty,v[1]+w*ty+z*tx-x*tz,v[2]+w*tz+x*ty-y*tx];}
const qAxis=(ax     ,a     )=>{const s=Math.sin(a/2);return[ax[0]*s,ax[1]*s,ax[2]*s,Math.cos(a/2)];};
/* Two bones from the hip to the foot, the knee bent toward `pole` (the law of cosines). */
function knee(H     ,F     ,a     ,b     ,pole     ){
 let dx=F[0]-H[0],dy=F[1]-H[1],dz=F[2]-H[2];const d0=Math.hypot(dx,dy,dz)||1e-6,d=Math.min(d0,(a+b)*.999);
 dx/=d0;dy/=d0;dz/=d0;
 const along=(a*a+d*d-b*b)/(2*d),h=Math.sqrt(Math.max(0,a*a-along*along)),k=pole[0]*dx+pole[1]*dy+pole[2]*dz;
 let qx=pole[0]-dx*k,qy=pole[1]-dy*k,qz=pole[2]-dz*k;const ql=Math.hypot(qx,qy,qz)||1;qx/=ql;qy/=ql;qz/=ql;
 return[[H[0]+dx*along+qx*h,H[1]+dy*along+qy*h,H[2]+dz*along+qz*h],[H[0]+dx*d,H[1]+dy*d,H[2]+dz*d]];
}
/* Sheet 2's hound in metres: hull 1.7 long and 0.6 wide, its belly at 0.47 and its back at 0.93 standing, the turret's
   top at 1.18; the hips just inside the skirts; thigh and shin as the sheet draws them (31 and 36 cm). */
const HOUND={hip:[.55,.25],thigh:.31,shin:.36,stand:.47,hull:[1.24,.58,.46],turret:[.5,.4,.2],ring:.47};
const LEGS     =[['fl',1,1],['fr',1,-1],['bl',-1,1],['br',-1,-1]];
const HSTATE=new WeakMap(),MUZ=new Float32Array(NJ*3);
function legGone(b     ,k     ){const lb=b.limbs&&b.limbs[k];return lb?lb.lost||null:null;}
function turretGone(u     ,b     ){const t=b.turret;return!!(t&&(t.lost||t.off||t.gone))||(b.lost||[]).some((l     )=>l&&(l.limb==='turret'||l.piece==='turret'))||!!(OFF.get(u)&&OFF.get(u).has('turret'));}
function hound(u     ){
 const A=GL.api,b=u.mb||{},T=tone(b.series||7,!!u.dead),now=A.dT(),x=A.dX(u),y=A.dY(u),yaw=A.dA(u),g=A.hAt(x,y);
 let m=HSTATE.get(u);
 if(!m||m.sim!==SIM()){m={sim:SIM(),px:x,py:y,t:now,ph:((u.id|0)*.37)%1,sp:0,stride:0,aim:yaw,down:u.dead?1:0,wasDead:!!u.dead};HSTATE.set(u,m);}
 const dt=clamp(now-m.t,0,.25);m.t=now;
 let moved=Math.hypot(x-m.px,y-m.py);if(moved>3)moved=0;m.px=x;m.py=y;
 if(dt>0)m.sp+=(moved/dt-m.sp)*Math.min(1,dt*5);
 /* Its legs: how many still carry it. Fewer than two and it is down on its belly, its turret still turning. */
 const legs=LEGS.filter(([k]     )=>!legGone(b,k)).length,dead=!!u.dead,pill=!dead&&legs<2;
 /* Going down: the legs fold and the hull drops over two thirds of a second from when it was first seen to. */
 const downTo=dead||pill?1:0;
 m.down=dt>0?(downTo>m.down?Math.min(downTo,m.down+dt*1.5):Math.max(downTo,m.down-dt*1.2)):m.down;
 const dk=m.down*m.down*(3-2*m.down);
 /* The trot: diagonal pairs, a stride that lengthens with its speed (EST: a hand under a metre at a walk, two at its
    sprint), its phase from the ground covered, so a hound standing still stands still. */
 const D=clamp(.85+.13*m.sp,.85,2.2);m.ph=(m.ph+moved/D)%1;
 m.stride+=((dead||pill||m.sp<.15?0:Math.min(.55,.12+m.sp*.07))-m.stride)*Math.min(1,dt*6);
 const bob=m.stride*.02*Math.sin(m.ph*Math.PI*4);
 /* The hull: canted where it lay down (its own lean from its number, EST), down on the ground. */
 const lean=(((Math.imul((u.id|0)+5,2246822519)>>>0)%1000)/1000-.5);
 const roll=dk*(dead?(lean<0?-1:1)*(.22+Math.abs(lean)*.3):0),pitch=dk*(dead?.07+lean*.08:.03);
 const base=g+HOUND.stand*(1-dk)+(dead?.06:.1)*dk+bob;
 const qy=[0,0,Math.sin(yaw/2),Math.cos(yaw/2)],qh=qmul(qmul(qy,qAxis([0,1,0],pitch)),qAxis([1,0,0],roll));
 const W=(v     )=>{const r=qrot(qh,v);return[x+r[0],y+r[1],base+r[2]];};
 const box=(c     ,s     ,col     ,q=qh)=>{const p=W(c);A.boxI(p[0],p[1],p[2]-s[2]*.5,s[0],s[1],s[2],q,col);};
 A.groundDecal(x,y,1,.42,yaw,A.SHADOW,1,u.id|0,1,0,0,g);
 const halved=!!b.halved;
 /* The hull (sheet 2): a long low box, its nose and its tail each a chevron of two sloped plates, armour skirts down
    its sides over the hips, a dorsal ridge, the belly plate. Torn in half, the front half and the torn end. */
 const H=HOUND.hull,pit=(a     )=>qmul(qh,qAxis([0,1,0],a));
 if(!halved){
  box([0,0,.23],H,T.plate);
  box([-.68,0,.33],[.24,.52,.22],T.plate2,pit(-.5));box([-.68,0,.12],[.24,.52,.22],T.plate2,pit(.5));
  box([0,0,.47],[1.0,.16,.04],T.plate2);
  for(const s of [1,-1])box([0,.3*s,.23],[1.02,.04,.3],T.plate2);
 }else{
  box([.31,0,.23],[.62,H[1],H[2]],T.plate);box([0,0,.23],[.05,H[1]*.92,H[2]*.9],T.dark);
  box([.31,0,.47],[.6,.16,.04],T.plate2);
  for(const s of [1,-1])box([.32,.3*s,.23],[.58,.04,.3],T.plate2);
 }
 box([halved?.31:0,0,.03],[halved?.6:1.1,.5,.06],T.dark);
 box([.7,0,.33],[.3,.54,.22],T.plate2,pit(.55));box([.7,0,.12],[.3,.54,.22],T.plate2,pit(-.55));
 /* the sensor ring: six optics round the hull in machines.js's order and places (MB.hound.sensors), two on the nose, one
    each side amidships, two on the tail, each set on the drawn hull's face there */
 const out=optics(u),K=A.view.k||12,px=A.pov?0:2.2/K;
 const RING=[[.8,.13,.36],[.8,-.13,.36],[0,.33,.32],[0,-.33,.32],[-.76,.12,.34],[-.76,-.12,.34]];
 for(let i=0;i<RING.length;i++){
  if(halved&&RING[i][0]<0)continue;
  const o=W(RING[i]);A.disc(o[0],o[1],o[2],.03,.6,T.socket,1,0);
  if(!dead&&!out[i]){A.glowParticle(o[0],o[1],o[2],Math.max(.025,px*.5),A.col('#ffd8c8',.95),1);A.glowParticle(o[0],o[1],o[2],Math.max(.08,px*1.15),A.col('#ff3a1e',.6),1);}
 }
 /* the legs */
 const fwd=qrot(qy,[1,0,0]),left=qrot(qy,[0,1,0]),eye=A.eyeward(x,y,base+.3);
 for(const [k,al,ac] of LEGS){
  const lost=legGone(b,k);if(lost==='root'||halved&&al<0)continue;
  const Hp=W([HOUND.hip[0]*al,HOUND.hip[1]*ac,.07]);
  const phase=(m.ph+(k==='fl'||k==='br'?0:.5))%1;
  let off,lift;
  if(phase<.6){off=m.stride*(.5-phase/.6);lift=0;}else{const t=(phase-.6)/.4;off=m.stride*(-.5+t);lift=Math.sin(Math.PI*t)*.12*Math.min(1,m.stride/.3);}
  /* a leg that has stopped (slackAt) steps no more: its foot drags on the ground behind its hip, the knee folded */
  const limp=!dead&&slackAt(b.limbs&&b.limbs[k]);
  if(limp){off=-.16-Math.min(.12,m.sp*.06);lift=0;}
  const up=[fwd[0]*off+left[0]*ac*.04,fwd[1]*off+left[1]*ac*.04];
  let F=[Hp[0]+up[0],Hp[1]+up[1],A.hAt(Hp[0]+up[0],Hp[1]+up[1])+.03+lift];
  /* folded out sideways as it goes down */
  if(dk>0){const so=[Hp[0]+left[0]*ac*.62+fwd[0]*al*.2,Hp[1]+left[1]*ac*.62+fwd[1]*al*.2];F=[F[0]+(so[0]-F[0])*dk,F[1]+(so[1]-F[1])*dk,F[2]+(A.hAt(so[0],so[1])+.04-F[2])*dk];}
  const pole=[fwd[0]*al*(1-dk)+left[0]*ac*dk,fwd[1]*al*(1-dk)+left[1]*ac*dk,.25*dk];
  const [Kn,Fe]=knee(Hp,F,HOUND.thigh,HOUND.shin,pole);
  A.seg(Hp[0],Hp[1],Hp[2],Kn[0],Kn[1],Kn[2],.075,1,T.alloy,A.SEG_ROUND|A.SEG_SHADED);
  A.seg(Hp[0]+(Kn[0]-Hp[0])*.2,Hp[1]+(Kn[1]-Hp[1])*.2,Hp[2]+(Kn[2]-Hp[2])*.2,Hp[0]+(Kn[0]-Hp[0])*.75,Hp[1]+(Kn[1]-Hp[1])*.75,Hp[2]+(Kn[2]-Hp[2])*.75,.105,1,T.plate,A.SEG_ROUND|A.SEG_SHADED);
  A.disc(Hp[0],Hp[1],Hp[2],.06,1,T.act,1,A.DISC_SHADED);A.disc(Hp[0]+eye[0]*.012,Hp[1]+eye[1]*.012,Hp[2]+eye[2]*.012,.018,.5,T.bearing,1,0);
  if(lost==='mid'){A.disc(Kn[0],Kn[1],Kn[2],.05,1,T.dark,1,A.DISC_SHADED);continue;}
  A.seg(Kn[0],Kn[1],Kn[2],Fe[0],Fe[1],Fe[2],.06,1,T.alloy,A.SEG_ROUND|A.SEG_SHADED);
  A.disc(Kn[0],Kn[1],Kn[2],.05,1,T.act,1,A.DISC_SHADED);
  A.disc(Fe[0],Fe[1],Fe[2],.045,.8,T.dark,1,A.DISC_SHADED);
 }
 /* the turret, turning to what it aims at, and its gun along the turret line */
 const tg=turretGone(u,b);
 let want=m.aim;
 const sm=SIM(),tgt=typeof u.aimTarget==='number'&&sm&&sm.unitById?sm.unitById(u.aimTarget):null;
 /* the turret's own bearing where machines-arms.js keeps one (it lays it on what it shoots), else what it aims at, else
    where it is looking */
 if(dead){}
 else if(Number.isFinite(u.turretAngle))want=u.turretAngle;
 else if(tgt)want=Math.atan2(A.dY(tgt)-y,A.dX(tgt)-x);
 else want=u.head??u.facing??yaw;
 let dw=((want-m.aim+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;
 /* a turret slews quickly but not at once (EST, two turns a second): it is a motor, not a cut between frames */
 m.aim+=clamp(dw,-dt*12.5,dt*12.5);
 if(!tg){
  /* on its own bearing, a little forward of the middle, sloped at the front; it keeps the hull's lean */
  const qa=qmul(qmul([0,0,Math.sin(m.aim/2),Math.cos(m.aim/2)],qAxis([0,1,0],pitch)),qAxis([1,0,0],roll));
  const rc=W([.05,0,HOUND.ring+.015]);
  A.boxI(rc[0],rc[1],rc[2]-.015,.38,.38,.03,qa,T.dark);
  const tc=W([.05,0,HOUND.ring+.13]),Tz=HOUND.turret,ca=Math.cos(m.aim),sa=Math.sin(m.aim);
  A.boxI(tc[0],tc[1],tc[2]-Tz[2]*.5,Tz[0],Tz[1],Tz[2],qa,T.plate);
  const tf=[tc[0]+ca*.27,tc[1]+sa*.27,tc[2]];
  A.boxI(tf[0],tf[1],tf[2]-.08,.12,.36,.16,qmul(qa,qAxis([0,1,0],.6)),T.plate2);
  /* its sight: a lit optic on the turret's face, the seventh eye that goes where the gun goes */
  if(!dead){const so=[tc[0]+ca*.2-sa*.12,tc[1]+sa*.2+ca*.12,tc[2]+.07];A.glowParticle(so[0],so[1],so[2],Math.max(.025,px*.5),A.col('#ffd8c8',.9),1);A.glowParticle(so[0],so[1],so[2],Math.max(.07,px),A.col('#ff3a1e',.5),1);}
  const gl=(RD.GUNS[u.weaponId]&&RD.GUNS[u.weaponId].len)||.9,droop=dead?-.18:0;
  const bx=tc[0]-ca*.1,by=tc[1]-sa*.1,bz=tc[2]+.01,mx=bx+ca*gl*Math.cos(droop),my=by+sa*gl*Math.cos(droop),mz=bz+gl*Math.sin(droop);
  if(u.weaponId)A.drawWeapon(bx,by,bz,mx,my,mz,u.weapon,u.weaponId,m.aim,false,dead,dead?null:u);
  if(!dead){MUZ[J.butt*3]=bx;MUZ[J.butt*3+1]=by;MUZ[J.butt*3+2]=bz;MUZ[J.muzzle*3]=mx;MUZ[J.muzzle*3+1]=my;MUZ[J.muzzle*3+2]=mz;A.noteMuzzle(u,MUZ);}
 }else{const rc=W([.05,0,HOUND.ring+.02]);A.disc(rc[0],rc[1],rc[2],.19,1,T.dark,1,A.DISC_SHADED);}
 /* a breached cell, still running: the flicker through the hull's seams */
 if(!dead&&b.cell&&b.cell.breached){const f=flicker(now,u.id|0),c=W([0,0,.5]);A.glowParticle(c[0],c[1],c[2],.14+.16*f,A.col('#ff8a2a',.45+.4*f),1);}
 /* where it is, for the pieces that leave it and the smoke off it */
 let r=LAST.get(u);if(!r){r={p:new Float32Array(NJ*3),t:0,dead:false};LAST.set(u,r);}
 r.t=SIM()?SIM().time:0;r.dead=dead;r.hound={x,y,yaw,base,qh,aim:m.aim,W};
 m.wasDead=dead;
}

/* ---- the battle's side: notes, nothing else ------------------------------------------------------------------ */
/* Watching machines.js's three hooks at the battle's outlet (outlet.js; One way 7.247: they were wrappers): as each call
   ends, what happened is noted, copied, for the frame after. Nothing here calls back into the battle, draws from its dice
   or writes what it owns. */
const Q       =[];
function note(sim     ,e     ){if(Q.length<2000){e.sim=sim;e.t=sim.time;Q.push(e);}}
const OUT=S.outlet;
if(OUT&&P.mechPlateStruck)OUT.watch('mechPlateStruck',{after(sim     ,a     ){
 const u=a[0],p=a[1],hp=a[2],E=a[3],stopped=a[4];
 if(u&&p)note(sim,{type:'struck',u,x:p.x,y:p.y,z:p.z,vx:p.vx||0,vy:p.vy||0,vz:p.vz||0,E:+E||0,stopped:!!stopped,plasma:!!p.plasma,
  part:hp&&hp.part||null,side:hp&&hp.side||'l',frag:p.kind==='fragment',m:+p.mass||0});
}});
if(OUT&&P.mechPartLeft)OUT.watch('mechPartLeft',{after(sim     ,a     ){
 const u=a[0],piece=a[1],at=a[2],dir=a[3],E=a[4],cause=a[5];
 if(u)note(sim,{type:'left',u,piece,at,dir:dir?{x:+dir.x||0,y:+dir.y||0,z:+dir.z||0}:{x:0,y:0,z:1},E:+E||0,cause:cause||null,
  lost:(u.mb&&u.mb.lost||[]).map((l     )=>l&&l.limb)});
}});
if(OUT&&P.mechLeak)OUT.watch('mechLeak',{after(sim     ,a     ){
 const u=a[0],hp=a[1],dir=a[2];
 if(u&&hp)note(sim,{type:'leak',u,part:hp.part||null,side:hp.side||'l',fire:!!hp.fire,
  dir:dir?{x:+dir.x||0,y:+dir.y||0,z:+dir.z||0}:{x:0,y:0,z:0}});
}});

/* ---- where on it ----------------------------------------------------------------------------------------------- */
const POSE_TMP=new Float32Array(NJ*3);
/* The joints it was last drawn with; not drawn lately (off the screen), as it would be drawn standing where it is. */
function jointsOf(u     ,sim     ){
 const r=LAST.get(u);
 if(r&&!r.hound&&sim.time-r.t<1.5)return r.p;
 const g=sim.heightAt?sim.heightAt(u.x,u.y):0;
 try{RD.livingPose(POSE_TMP,{x:u.x,y:u.y,g,facing:u.angle||0,posture:u.posture==='prone'?'prone':'stand',weapon:u.weapon,weaponId:u.weaponId});}
 catch(e){for(let j=0;j<NJ;j++){POSE_TMP[j*3]=u.x;POSE_TMP[j*3+1]=u.y;POSE_TMP[j*3+2]=g+1;}}
 return POSE_TMP;
}
function houndOf(u     ,sim     ){
 const r=LAST.get(u);
 if(r&&r.hound&&sim.time-r.t<1.5)return r.hound;
 const yaw=u.angle||0,base=(sim.heightAt?sim.heightAt(u.x,u.y):0)+HOUND.stand,qh=[0,0,Math.sin(yaw/2),Math.cos(yaw/2)];
 return{x:u.x,y:u.y,yaw,base,qh,aim:u.facing??yaw,W:(v     )=>{const q=qrot(qh,v);return[u.x+q[0],u.y+q[1],base+q[2]];}};
}
const J3=(p     ,j     )=>[p[j*3],p[j*3+1],p[j*3+2]];
const mid=(a     ,b     ,t=.5)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const PART_AT     ={skull:'head',optic:'head',neck:'neck',torso:'torso',spine:'torso',pelvis:'pelvis',
 shoulder:['Sh',0],upperArm:['Sh','El'],elbow:['El',0],forearm:['El','Ha'],hand:['Ha',0],hip:['Hi',0],thigh:['Hi','Kn'],knee:['Kn',0],shin:['Kn','Fo']};
function partPoint(u     ,sim     ,part     ,side     ){
 if(u.form==='hound'){const h=houndOf(u,sim);return h.W([0,0,.3]);}
 const p=jointsOf(u,sim),s=side==='r'?'r':'l',w=PART_AT[part];
 if(w==='head')return J3(p,J.head);
 if(w==='neck')return mid(J3(p,J.chest),J3(p,J.head),.55);
 if(w==='pelvis')return J3(p,J.pelvis);
 if(Array.isArray(w)){const a=J3(p,J[s+w[0]]);return w[1]?mid(a,J3(p,J[s+w[1]])):a;}
 return mid(J3(p,J.pelvis),J3(p,J.chest),.6);
}

/* ---- a round on it ------------------------------------------------------------------------------------------------ */
function struck(e     ,sim     ){
 const F=G().fx;
 reseed(e.x,e.y,e.z,e.t,e.E);
 const sp=Math.hypot(e.vx,e.vy,e.vz)||1,dx=e.vx/sp,dy=e.vy/sp,dz=e.vz/sp;
 /* where: the round's own place when it met the plate, unless that is not on the frame (then the part's) */
 let at=[e.x,e.y,e.z];
 if(!Number.isFinite(e.x+e.y+e.z)||Math.hypot(e.x-e.u.x,e.y-e.u.y)>1.2)at=partPoint(e.u,sim,e.part,e.side);
 const s=clamp(Math.cbrt(Math.max(1,e.E)/1700),.4,3);
 if(e.stopped){
  /* Stopped: sparks back off the face, five to twelve by the energy; a flake of spall; a puff of the face's dust. */
  const n=e.frag?Math.round(rr(2,4)):Math.round(clamp(5+7*e.E/5000,5,12));
  for(let i=0;i<n;i++){const v=rr(3,11);F.spark(at[0],at[1],at[2],-dx*v+rr(-3.5,3.5),-dy*v+rr(-3.5,3.5),-dz*v+rr(0,4),rr(.1,.32));}
  if(!e.frag)F.chunk({x:at[0]-dx*.03,y:at[1]-dy*.03,z:at[2],vx:-dx*rr(1.5,3.5)+rr(-1,1),vy:-dy*rr(1.5,3.5)+rr(-1,1),vz:rr(1,3),w:rr(.015,.03),d:rr(.012,.025),h:.004,rgb:[150,156,160],life:rr(6,14)});
  F.mote({x:at[0],y:at[1],z:at[2],r0:.03,r1:.16*s,life:.09,rgb:[255,226,170],a0:.9,kind:1,drag:0});
  F.mote({x:at[0]-dx*.05,y:at[1]-dy*.05,z:at[2],vx:-dx*.4,vy:-dy*.4,vz:.25,r0:.04,r1:.18*s,life:rr(.4,.8),rgb:[150,150,146],a0:.35,drag:2,buoy:.2});
  if(e.plasma){
   /* a bolt the plate held: it burns a pit in it, and the metal splashes molten */
   F.mote({x:at[0],y:at[1],z:at[2],r0:.06,r1:.45,life:.13,rgb:[214,196,255],a0:.95,kind:1,drag:0});
   F.mote({x:at[0],y:at[1],z:at[2],r0:.04,r1:.12,life:rr(.5,.9),rgb:[255,150,60],a0:.7,kind:1,drag:0});
   for(let i=0;i<6;i++){const v=rr(2,6);F.spark(at[0],at[1],at[2],-dx*v+rr(-2,2),-dy*v+rr(-2,2),rr(1,4),rr(.3,.6));}
  }
  return;
 }
 /* Through: sparks, the hydraulics' amber spit out behind the plate along the round, a wisp of smoke. */
 const n=e.frag?2:Math.round(rr(3,6));
 for(let i=0;i<n;i++){const v=rr(3,9);F.spark(at[0],at[1],at[2],-dx*v+rr(-3,3),-dy*v+rr(-3,3),rr(0,4),rr(.1,.3));}
 F.mote({x:at[0]+dx*.1,y:at[1]+dy*.1,z:at[2],vx:dx*1.6,vy:dy*1.6,vz:dz*1.6+.2,r0:.03,r1:.16*s,life:rr(.3,.5),rgb:RGB.amber,a0:.6,drag:3});
 for(let i=0;i<Math.round(rr(1,2.4));i++)F.chunk({x:at[0]+dx*.12,y:at[1]+dy*.12,z:at[2],vx:dx*rr(1.5,4)+rr(-.6,.6),vy:dy*rr(1.5,4)+rr(-.6,.6),vz:rr(.3,2),
  w:.014,d:.014,h:.01,rgb:RGB.amber,mark:AMBER,markR:.45,life:rr(2,4)});
 F.mote({x:at[0],y:at[1],z:at[2],vx:rr(-.2,.2),vy:rr(-.2,.2),vz:.55,r0:.04,r1:rr(.22,.36),life:rr(1.2,2),rgb:[64,62,60],a0:.38,drag:1.4,buoy:.35});
 if(e.plasma)F.mote({x:at[0],y:at[1],z:at[2],r0:.05,r1:.4,life:.12,rgb:[214,196,255],a0:.9,kind:1,drag:0});
}

/* ---- a line holed --------------------------------------------------------------------------------------------- */
/* The fluid is under pressure (a couple of hundred bar, EST), so it does not dribble: it leaves the hole as a thin jet
   on the side the round came out, fast at first, breaking into drops that land as amber marks, with a mist round the
   hole. Lit by an incendiary, the jet burns as it goes and the joint smokes. */
function leak(e     ,sim     ){
 const F=G().fx;
 reseed(e.u.id|0,e.t,5);
 const at=partPoint(e.u,sim,e.part,e.side),d=e.dir,h=Math.hypot(d.x,d.y);
 const a=h>.05?Math.atan2(d.y,d.x)+rr(-.7,.7):rr(0,Math.PI*2),cx=Math.cos(a),cy=Math.sin(a);
 const n=Math.round(rr(7,12));
 for(let i=0;i<n;i++){const v=rr(2.5,6)*(1-i/(n+2));
  F.chunk({x:at[0]+cx*.04,y:at[1]+cy*.04,z:at[2],vx:cx*v+rr(-.4,.4),vy:cy*v+rr(-.4,.4),vz:rr(.3,1.6),w:.01,d:.01,h:.007,rgb:RGB.amber,mark:AMBER,markR:.3,life:rr(2,4)});}
 F.mote({x:at[0]+cx*.08,y:at[1]+cy*.08,z:at[2],vx:cx*1.2,vy:cy*1.2,vz:.15,r0:.02,r1:.14,life:rr(.4,.7),rgb:RGB.amber,a0:.45,drag:3});
 if(!e.fire)return;
 F.mote({x:at[0]+cx*.15,y:at[1]+cy*.15,z:at[2],vx:cx*2,vy:cy*2,vz:.6,r0:.06,r1:.32,life:rr(.35,.6),rgb:[255,150,60],a0:.85,kind:3,drag:.8});
 F.mote({x:at[0],y:at[1],z:at[2],r0:.05,r1:.22,life:.12,rgb:[255,214,150],a0:.9,kind:1,drag:0});
 F.mote({x:at[0],y:at[1],z:at[2]+.05,vx:rr(-.2,.2),vy:rr(-.2,.2),vz:.7,r0:.05,r1:rr(.3,.5),life:rr(1.5,2.5),rgb:[46,42,40],a0:.45,drag:1.2,buoy:.35});
}

/* ---- a piece leaving it ----------------------------------------------------------------------------------------- */
/* What each piece is, as boxes along its own length (local x from the joint it parted at; the legs from the waist along
   local z, down): [offset, length, depth, height, metal]. Masses EST, from the frame's 175 kg. */
const ARM={root:{m:11,main:[.3,.075,.075,'alloy'],parts:[[[0,0,0],.17,.1,.1,'plate'],[[-.16,0,0],.08,.08,.08,'act'],[[.16,0,0],.07,.07,.07,'act'],
  [[.3,0,0],.27,.06,.06,'alloy'],[[.3,0,0],.15,.082,.082,'plate'],[[.47,0,0],.08,.07,.035,'dark']]},
 mid:{m:5,main:[.27,.06,.06,'alloy'],parts:[[[-.14,0,0],.065,.065,.065,'act'],[[0,0,0],.15,.082,.082,'plate'],[[.17,0,0],.08,.07,.035,'dark']]}};
const LEG={root:{m:19,main:[.42,.085,.085,'alloy'],parts:[[[0,0,0],.22,.115,.115,'plate'],[[-.21,0,0],.09,.09,.09,'act'],[[.22,0,0],.08,.08,.08,'act'],
  [[.44,0,0],.42,.072,.072,'alloy'],[[.44,0,0],.2,.095,.095,'plate'],[[.66,0,-.05],.07,.08,.18,'dark']]},
 mid:{m:9,main:[.42,.072,.072,'alloy'],parts:[[[-.22,0,0],.08,.08,.08,'act'],[[0,0,0],.2,.095,.095,'plate'],[[.23,0,-.05],.07,.08,.18,'dark']]}};
const HLEG={root:{m:10,main:[.34,.075,.075,'alloy'],parts:[[[0,0,0],.18,.1,.1,'plate'],[[-.17,0,0],.08,.08,.08,'act'],[[.17,0,0],.07,.07,.07,'act'],[[.37,0,0],.4,.06,.06,'alloy'],[[.57,0,0],.06,.06,.06,'dark']]},
 mid:{m:5,main:[.4,.06,.06,'alloy'],parts:[[[-.2,0,0],.07,.07,.07,'act'],[[.2,0,0],.06,.06,.06,'dark']]}};
function quatTo(v     ){
 /* the turn that takes local x onto v */
 const l=Math.hypot(v[0],v[1],v[2])||1,bx=v[0]/l,by=v[1]/l,bz=v[2]/l;
 if(bx<-.9999)return[0,0,1,0];
 const q=[0,-bz,by,1+bx],ql=Math.hypot(...q);return q.map(c=>c/ql);
}
function rgbOf(name     ,s     ){
 if(name==='act')return RGB.act;if(name==='dark')return RGB.dark;
 const m=METAL[METAL[s]?s:5][name==='plate'?'plate':'alloy'],n=parseInt(m.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255];
}
/* One piece into gore-fx.js's pieces. How fast it leaves is momentum, not energy: a round that parts a limb gives it at
   most what the round carried (its mass times its speed), so an 11 kg arm taken off by a .50 (42 g at 880 m/s) goes at
   three and a half metres a second, and one cut by a plasma bolt (3 g at 2,400) all but drops — the energy went into
   parting it. A blast pushes with its whole wind on the piece: EST, a metre and a half a second and a metre a second
   more for each 120 J of the blast's share a kilogram. `hit` the round that did it ({m, v}), or none for a blast. */
function throwPiece(F     ,sim     ,spec     ,s     ,at     ,q     ,dir     ,E     ,extra     ,hit     ){
 const v=hit&&hit.m>0?clamp(hit.m*hit.v/spec.m+.35,.5,6):clamp(1.5+Math.max(0,E)/(120*spec.m),1.5,8);
 const h=Math.hypot(dir.x,dir.y)||1,up=dir.z>.9;
 /* blown off by a blast it goes up and out, round the frame; struck off, along the round, a little up */
 const a=up?rnd()*Math.PI*2:Math.atan2(dir.y,dir.x)+rr(-.35,.35),hv=up?v*rr(.3,.6):v*Math.min(1,h);
 const w=v*rr(1.2,2.2);
 const c=F.chunk(Object.assign({x:at[0],y:at[1],z:at[2],vx:Math.cos(a)*hv,vy:Math.sin(a)*hv,vz:(up?v*rr(.7,1):rr(.3,1.2)+dir.z*v*.5),
  w:spec.main[0],d:spec.main[1],h:spec.main[2],rgb:rgbOf(spec.main[3],s),qx:q[0],qy:q[1],qz:q[2],qw:q[3],
  wx:rr(-1,1)*w,wy:rr(-1,1)*w,wz:rr(-1,1)*w*.5,keep:true,life:1e9,mark:AMBER,markR:2.2,long:'x',born:sim.time,
  parts:spec.parts.map(([o,L,d,hh,mt]     )=>({o,w:L,d,h:hh,rgb:rgbOf(mt,s)}))},extra||{}));
 return c;
}
/* Where it parted: sparks, the amber of the cut lines and a pool of it under the frame, a little smoke. */
function parting(F     ,sim     ,at     ,dir     ,E     ,big     ){
 const n=Math.round(clamp(15+15*E/8000,15,30)*(big?1.4:1));
 for(let i=0;i<n;i++){const a=rnd()*Math.PI*2,v=rr(3,10);F.spark(at[0],at[1],at[2],Math.cos(a)*v*.7+dir.x*v*.5,Math.sin(a)*v*.7+dir.y*v*.5,rr(1,7),rr(.15,.55));}
 F.mote({x:at[0],y:at[1],z:at[2],r0:.05,r1:.35,life:.1,rgb:[255,226,170],a0:.9,kind:1,drag:0});
 F.mote({x:at[0],y:at[1],z:at[2],vx:dir.x*.8,vy:dir.y*.8,vz:.6,r0:.05,r1:.32,life:rr(.4,.7),rgb:RGB.amber,a0:.65,drag:3});
 for(let i=0;i<Math.round(rr(3,5));i++){const a=rnd()*Math.PI*2,v=rr(1,3.5);
  F.chunk({x:at[0],y:at[1],z:at[2],vx:Math.cos(a)*v+dir.x*1.5,vy:Math.sin(a)*v+dir.y*1.5,vz:rr(.5,2.5),w:.016,d:.016,h:.01,rgb:RGB.amber,mark:AMBER,markR:.6,life:rr(2,4)});}
 const g=sim.heightAt?sim.heightAt(at[0],at[1]):0;
 F.groundMark(at[0],at[1],rr(.14,.26),rnd()*6.28,AMBER,.5,0);
 if(at[2]-g<.6)F.groundMark(at[0]+rr(-.2,.2),at[1]+rr(-.2,.2),rr(.06,.12),rnd()*6.28,AMBER,.45,0);
 F.mote({x:at[0],y:at[1],z:at[2],vx:rr(-.2,.2),vy:rr(-.2,.2),vz:.7,r0:.08,r1:rr(.5,.8),life:rr(1.5,2.6),rgb:[58,56,54],a0:.45,drag:1.1,buoy:.3});
}
const OFF=new WeakMap();      // unit → the pieces seen leaving it (a hound's turret, read when it is drawn)
const HIT=new WeakMap();      // unit → the round that last struck it, for the piece that round takes off
/* the round that took this piece off: one that struck it in the same step, or none (a blast, a burn) */
function roundOf(e     ){const h=HIT.get(e.u);return h&&h.t===e.t&&e.cause!=='blast'?h:null;}
function left(e     ,sim     ){
 const F=G().fx,u=e.u,b=u.mb||{},s=b.series||u.series||5,dir=e.dir;
 reseed(u.id|0,e.t,e.E,e.piece.length);
 let set=OFF.get(u);if(!set){set=new Set();OFF.set(u,set);}set.add(e.piece);
 if(u.form==='hound'){
  const h=houndOf(u,sim);
  if(e.piece==='turret'){
   const c=h.W([.05,0,HOUND.ring+.13]),gl=(RD.GUNS[u.weaponId]&&RD.GUNS[u.weaponId].len)||.9;
   const spec={m:45,main:[.5,.4,.2,'plate'],parts:[[[0,0,-.115],.38,.38,.03,'dark'],[[.27,0,0],.12,.36,.16,'plate']]};
   throwPiece(F,sim,spec,s,c,[0,0,Math.sin(h.aim/2),Math.cos(h.aim/2)],dir,e.E,{heavy:true,long:null,barrel:gl,barrelW:2.4,barrelRGB:[40,44,46],mark:null},roundOf(e));
   parting(F,sim,h.W([.05,0,HOUND.ring]),dir,e.E,true);
   return;
  }
  if(e.piece==='hull'){
   const c=h.W([-.45,0,.24]),spec={m:90,main:[.62,.58,.42,'plate'],parts:[[[-.3,0,.01],.28,.52,.32,'plate'],[[0,0,-.19],.55,.5,.08,'dark']]};
   throwPiece(F,sim,spec,s,c,h.qh,dir,e.E,{heavy:true,long:null},roundOf(e));
   parting(F,sim,h.W([0,0,.24]),dir,e.E,true);
   return;
  }
  const L     =LEGS.find((l     )=>l[0]===e.piece);
  if(L){
   const hip=h.W([HOUND.hip[0]*L[1],HOUND.hip[1]*L[2],.02]),spec=HLEG[e.at==='mid'?'mid':'root'];
   const g=sim.heightAt?sim.heightAt(hip[0],hip[1]):0,c=e.at==='mid'?[hip[0],hip[1],g+.22]:[hip[0],hip[1],hip[2]-.16];
   throwPiece(F,sim,spec,s,c,quatTo([0,0,-1]),dir,e.E,null,roundOf(e));
   parting(F,sim,e.at==='mid'?[hip[0],hip[1],g+.3]:hip,dir,e.E,false);
  }
  return;
 }
 const p=jointsOf(u,sim);
 if(e.piece==='head'){
  const H=J3(p,J.head),yaw=u.head??u.angle??0;
  /* its optics go out as it goes, all of them (machines.js has already counted them lost): the head's own store of
     power drains in a second or two (EST). The skull a ball, the jaw plate and the neck's stump boxes. */
  const n=(u.mb&&u.mb.eyes&&u.mb.eyes.n)||((u.mb&&u.mb.series||5)>=5?4:2),ring=OPTIC_AT[n]||OPTIC_AT[4],lamps       =[];
  ring.forEach((a     )=>{const o=[Math.cos(a)*.095,Math.sin(a)*.095,.012];lamps.push({o,r:.03,rgb:[255,216,200]},{o,r:.08,rgb:[255,58,30],a:.6});});
  const spec={m:7,main:[.16,.16,.16,'alloy'],parts:[[[.05,0,-.06],.07,.1,.05,'plate'],[[0,0,-.12],.05,.05,.07,'dark']]};
  throwPiece(F,sim,spec,s,H,[0,0,Math.sin(yaw/2),Math.cos(yaw/2)],dir,e.E,{long:null,lamps,lampFor:2.2,ball:.104},roundOf(e));
  parting(F,sim,mid(J3(p,J.chest),H,.5),dir,e.E,false);
  return;
 }
 if(e.piece==='legs'){
  /* the legs from the waist, without any lost before it was torn in half */
  const before=new Set(e.lost),pel=J3(p,J.pelvis),yaw=u.angle||0,parts=[[[0,0,0],.18,.36,.12,'plate']];
  for(const [k,y] of [['ll',.1],['rl',-.1]]         ){
   if(before.has(k))continue;
   parts.push([[0,y,-.25],.085,.085,.42,'alloy'],[[0,y,-.25],.11,.11,.2,'plate'],[[0,y,-.48],.08,.08,.08,'act'],[[0,y,-.7],.072,.072,.42,'alloy'],[[.06,y,-.92],.18,.08,.05,'dark']);
  }
  const spec={m:45,main:[.2,.3,.13,'plate'],parts};
  throwPiece(F,sim,spec,s,pel,[0,0,Math.sin(yaw/2),Math.cos(yaw/2)],dir,e.E,{long:'z',heavy:false},roundOf(e));
  parting(F,sim,mid(pel,J3(p,J.chest),.4),dir,e.E,true);
  return;
 }
 const LB=LIMB_BONES[e.piece];
 if(!LB)return;
 const arm=e.piece[1]==='a',spec     =(arm?ARM:LEG)[e.at==='mid'?'mid':'root'];
 const a=J3(p,e.at==='mid'?LB[1]:LB[0]),c=J3(p,e.at==='mid'?LB[2]:LB[1]);
 const d=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],dl=Math.hypot(...d)||1,half=spec.main[0]/2;
 const centre=[a[0]+d[0]/dl*half,a[1]+d[1]/dl*half,a[2]+d[2]/dl*half];
 throwPiece(F,sim,spec,s,centre,quatTo(d),dir,e.E,null,roundOf(e));
 parting(F,sim,a,dir,e.E,false);
}

/* ---- every frame: the notes made into sparks and pieces, the cells, the wrecks --------------------------------- */
let simRef     =null,mechs       =[],mechN=-1;
const TICK=new WeakMap();
function mechList(sim     ){
 if(sim!==simRef||sim.units.length!==mechN){simRef=sim;mechN=sim.units.length;mechs=sim.units.filter((u     )=>u.mech);}
 return mechs;
}
function chestOf(u     ,sim     ){
 if(u.form==='hound'){const h=houndOf(u,sim);return h.W([0,0,.48]);}
 const A=GL.api,st=u.dead||!u.alive?A.bodies.get(u):null;
 if(st&&st.rd)return J3(st.rd.p,J.chest);
 return mid(J3(jointsOf(u,sim),J.chest),J3(jointsOf(u,sim),J.pelvis),.25);
}
/* ---- a line bleeding, fluid burning ------------------------------------------------------------------------------- */
/* While machines.js has a line bleeding (`lb.leak`, until it runs dry and the joint stops) the joint drips: the pressure
   that threw the jet at the hit (mechLeak, leak above) is spent, and what is left runs out of the hole in drops, quick at
   first and slower as the reservoir empties, each landing as an amber spot. While fluid burns in a limb's actuators
   (`lb.fire`, an incendiary's) or in a hound's traverse (`turret.fire`), the joints burn: a small ragged flame (the
   fluid is a mineral oil, which burns smoky, EST) and dark smoke off it, alive or wrecked, until machines.js's fire is
   out. Where: the joint as last drawn (a wreck's as its body lies). */
function jointAt(u     ,sim     ,j     ){
 if(u.dead||!u.alive){const st=GL.api.bodies.get(u);if(st&&st.rd)return J3(st.rd.p,j);}
 return J3(jointsOf(u,sim),j);
}
function jointOf(u     ,sim     ,key     ,at     ){
 if(u.form==='hound'){
  const h=houndOf(u,sim),L     =LEGS.find((l     )=>l[0]===key);
  return L?h.W([HOUND.hip[0]*L[1],(HOUND.hip[1]+.04)*L[2],at==='mid'?-.24:.05]):h.W([.05,0,HOUND.ring]);
 }
 const B=LIMB_BONES[key];return B?jointAt(u,sim,at==='mid'?B[1]:B[0]):chestOf(u,sim);
}
/* (the flame's body is laid over what is behind it, not added to it, so it shows by day against snow or sky as well as
   at night; its hot heart is added) */
function burn(F     ,at     ,s     ){
 F.mote({x:at[0]+rr(-.03,.03),y:at[1]+rr(-.03,.03),z:at[2]+.02,vx:rr(-.15,.15),vy:rr(-.15,.15),vz:rr(.5,1.1),r0:.04*s,r1:rr(.1,.16)*s,
  life:rr(.18,.32),rgb:[255,Math.round(rr(110,160)),40],a0:.85,kind:0,drag:.8,buoy:.4});
 F.mote({x:at[0],y:at[1],z:at[2]+.05,vx:rr(-.1,.1),vy:rr(-.1,.1),vz:rr(.6,1),r0:.03*s,r1:.09*s,life:rr(.12,.2),rgb:[255,190,90],a0:.8,kind:3,drag:.8,buoy:.4});
 F.mote({x:at[0],y:at[1],z:at[2],r0:.03*s,r1:.06*s,life:.1,rgb:[255,220,150],a0:.8,kind:1,drag:0});
 if(rnd()<.35)F.mote({x:at[0],y:at[1],z:at[2]+.12,vx:rr(-.15,.15),vy:rr(-.15,.15),vz:rr(.5,.9),r0:.05*s,r1:rr(.3,.5)*s,life:rr(1.4,2.4),rgb:[40,37,35],a0:.42,drag:1.1,buoy:.35});
}
function fluids(u     ,b     ,sim     ,t     ,k     ,F     ){
 for(const key in b.limbs){
  const lb=b.limbs[key],L=lb.leak;
  if(L&&t<L.until&&lb.lost!=='root'&&lb.lost!==L.at){
   const d=k.drip||(k.drip={});
   let s=d[key];if(!s||s.L!==L)s=d[key]={L,from:t,next:t};
   if(t>=s.next){
    reseed(u.id|0,t,key.charCodeAt(0),8);
    const left=clamp((L.until-t)/Math.max(.5,L.until-s.from),0,1);       // the share of the run still to come
    s.next=t+(.07+.45*(1-left))*rr(.7,1.3);
    const at=jointOf(u,sim,key,L.at);
    F.chunk({x:at[0]+rr(-.02,.02),y:at[1]+rr(-.02,.02),z:at[2]-.08,vx:rr(-.1,.1),vy:rr(-.1,.1),vz:-rr(0,.3),w:.013,d:.013,h:.013,
     rgb:RGB.amber,mark:AMBER,markR:.5+.5*left,life:rr(1,2)});
    if(rnd()<.25*left)F.mote({x:at[0],y:at[1],z:at[2],vx:rr(-.2,.2),vy:rr(-.2,.2),vz:rr(0,.2),r0:.015,r1:.07,life:rr(.3,.5),rgb:RGB.amber,a0:.35,drag:3});
   }
  }
  if(lb.fire&&t<lb.fire.until&&lb.lost!=='root'){
   const bf=k.burn||(k.burn={});
   if(t>=(bf[key]||0)){
    reseed(u.id|0,t,key.charCodeAt(1),9);bf[key]=t+rr(.05,.09);
    for(const at of lb.lost==='mid'?['root']:['root','mid'])burn(F,jointOf(u,sim,key,at),1);
   }
  }
 }
 const T=b.turret;
 if(T&&T.fire&&!T.lost&&t<T.fire.until&&t>=(k.tburn||0)){
  /* where the burning fluid comes out between the turret and the hull: the flames lick up the turret's sides (drawn from
     a hand above the deck, clear of it: smoke and fire are soft particles, which fade into a surface just behind them) */
  reseed(u.id|0,t,11);k.tburn=t+rr(.04,.07);
  const a=rnd()*Math.PI*2;burn(F,houndOf(u,sim).W([.05+Math.cos(a)*.33,Math.sin(a)*.28,HOUND.ring+.14]),1.2);
 }
}
function cells(sim     ){
 const F=G().fx,list=mechList(sim),t=sim.time;
 for(const u of list){
  if(!u.mb||u.editorRemoved)continue;
  const b=u.mb,c=b.cell,breached=!!(c&&c.breached);
  let k=TICK.get(u);if(!k||k.sim!==sim){k={sim,smoke:0,wreck:0,spark:0,flared:false,deadAt:null};TICK.set(u,k);}
  if(b.timed||k.drip||k.burn||k.tburn)fluids(u,b,sim,t,k,F);
  if(!u.dead){
   if(!breached||t<k.smoke)continue;
   /* venting: smoke from the chest, and now and then a spark out of it */
   reseed(u.id|0,t,1);k.smoke=t+.12;
   const at=chestOf(u,sim);
   F.mote({x:at[0],y:at[1],z:at[2],vx:rr(-.25,.25),vy:rr(-.25,.25),vz:rr(.6,1.2),r0:.06,r1:rr(.4,.7),life:rr(1.6,2.8),rgb:[52,48,44],a0:.5,drag:1,buoy:.35});
   if(rnd()<.3)F.spark(at[0],at[1],at[2],rr(-2,2),rr(-2,2),rr(1,4),rr(.2,.45));
   continue;
  }
  if(k.deadAt==null)k.deadAt=t;
  const since=t-k.deadAt,at=chestOf(u,sim);
  /* at shutdown a vented cell flares, if it is seen going (a wreck come upon later has long since) */
  if(breached&&!k.flared){
   k.flared=true;
   if(since<.6){reseed(u.id|0,t,2);
    F.mote({x:at[0],y:at[1],z:at[2],r0:.2,r1:1.3,life:.35,rgb:[255,210,140],a0:.95,kind:1,drag:0});
    F.mote({x:at[0],y:at[1],z:at[2]+.1,vz:1.2,r0:.15,r1:.7,life:rr(.4,.7),rgb:[255,150,70],a0:.8,kind:3,drag:.5});
    for(let i=0;i<24;i++){const a=rnd()*Math.PI*2,v=rr(3,9);F.spark(at[0],at[1],at[2],Math.cos(a)*v,Math.sin(a)*v,rr(2,8),rr(.3,.8));}
    for(let i=0;i<3;i++)F.mote({x:at[0]+rr(-.2,.2),y:at[1]+rr(-.2,.2),z:at[2],vx:rr(-.3,.3),vy:rr(-.3,.3),vz:rr(.8,1.4),r0:.2,r1:rr(.9,1.4),life:rr(2.5,4),rgb:[44,40,38],a0:.55,drag:.8,buoy:.3});}
  }
  /* a wreck smokes a while: a vented cell for two minutes, anything else for forty-five seconds (EST) */
  if(since<(breached?120:45)&&t>=k.wreck){
   reseed(u.id|0,t,3);k.wreck=t+(breached?.3:.75);
   const fade=1-since/(breached?120:45);
   /* With the smoke field on (smoke.ts) the wisps drift with the battle's wind at their height (about 0.6 of the 10 m
      wind) rather than wandering at random; they are the near detail, and the field carries the rest. */
   const drift=typeof CinderSmoke!=='undefined'&&CinderSmoke.isOn()&&sim.wind?0.59:0,wx=drift?sim.wind.x*drift:0,wy=drift?sim.wind.y*drift:0,wander=drift?.3:1;
   F.mote({x:at[0]+rr(-.1,.1),y:at[1]+rr(-.1,.1),z:at[2]+.05,vx:rr(-.15,.15)*wander+wx,vy:rr(-.15,.15)*wander+wy,vz:rr(.4,.9),r0:.05,r1:rr(.35,.6)*(breached?1.4:1),life:rr(2,3.5),
    rgb:breached?[40,38,36]:[78,76,74],a0:(breached?.45:.3)*(.4+.6*fade),drag:.9,buoy:.25});
  }
  /* and its torn joints spark for a few seconds */
  if(since<7&&t>=k.spark&&(b.lost&&b.lost.length||b.headOff||b.halved)){
   reseed(u.id|0,t,4);k.spark=t+rr(.25,.7);
   for(let i=0;i<Math.round(rr(2,4));i++)F.spark(at[0]+rr(-.25,.25),at[1]+rr(-.25,.25),at[2]+rr(-.1,.2),rr(-2.5,2.5),rr(-2.5,2.5),rr(1,4),rr(.15,.4));
  }
 }
}
function update(sim     ,dt     ){
 const g=G();if(!g||!g.fx)return;
 for(const e of Q){
  if(e.sim!==sim)continue;
  try{if(e.type==='struck'){struck(e,sim);HIT.set(e.u,{t:e.t,m:e.m,v:Math.hypot(e.vx,e.vy,e.vz)});}else if(e.type==='leak')leak(e,sim);else left(e,sim);}catch(err){if(!(update       ).warned){(update       ).warned=true;console.warn('Cinderline machines-fx:',err);}}
 }
 Q.length=0;
 if(dt>0&&sim.units&&(sim._hasMechs||mechList(sim).length))cells(sim);
}

/* ---- a wreck's body: the joints parted before it falls ------------------------------------------------------------ */
/* The ragdoll is a man's (ragdoll.js); a frame's lies without what it lost: each joint machines.js parted is parted in
   the ragdoll as it is made, and what was beyond it is hidden (it is lying wherever its piece was thrown). */
/* A limb that hung slack (hang) goes into the wreck where it hung, not back where the pose would have held it: its
   joints in the new body start where they were last drawn (lengths are the pose's, so the body's own are kept), when
   that drawing is the moment before and its pin is where the body has it. */
function slackBody(u     ,rd     ){
 const r=LAST.get(u),b=u.mb,sim=SIM();
 if(!r||r.hound||r.dead||!b||!b.limbs||!sim||sim.time-r.t>.5||!rd.p||!rd.q)return;
 for(const k in LIMB_BONES){
  const at=slackAt(b.limbs[k]);if(!at)continue;
  const [R,M,E]=LIMB_BONES[k],pin=at==='root'?R:M;
  if(Math.hypot(rd.p[pin*3]-r.p[pin*3],rd.p[pin*3+1]-r.p[pin*3+1],rd.p[pin*3+2]-r.p[pin*3+2])>.05)continue;
  for(const j of at==='root'?[M,E]:[E])for(let i=0;i<3;i++)rd.p[j*3+i]=rd.q[j*3+i]=r.p[j*3+i];
 }
}
function partBody(u     ,rd     ){
 const b=u.mb;if(!b||!rd||!rd.sever)return;
 const zero={x:0,y:0,z:0},hide=(far     )=>{if(far)for(const bn of rd.bones)if(far.has(bn.b))bn.hidden=true;};
 for(const k in LIMB_BONES){const lb=b.limbs&&b.limbs[k];if(!lb||!lb.lost)continue;const [r,m,e]=LIMB_BONES[k];hide(lb.lost==='root'?rd.sever(r,m,zero):rd.sever(m,e,zero));}
 if(b.headOff)rd.sever(J.chest,J.head,zero);
 if(b.halved&&rd.split){rd.split(zero);const low=new Set([J.pelvis,J.lHi,J.rHi,J.lKn,J.rKn,J.lFo,J.rFo]);for(const bn of rd.bones)if(low.has(bn.b)||low.has(bn.a)&&bn.b!==J.chest)bn.hidden=true;}
}

/* ---- its card: a frame has no face --------------------------------------------------------------------------------- */
/* portraits.js gives every man a face from his record; a frame's card is its skull and optics instead (a hound's, its
   hull's nose and turret), in its series' metal, the optics it has left lit, dark when it is wrecked. Its record and its
   name are the card's as they are. */
function frameCard(ctx     ,w     ,h     ,F     ,dead     ){
 const m=METAL[F.series]||METAL[5],H=Math.min(w/2.5,h/3.1),cx=w/2,cy=h*.46,lw=Math.max(1,H*.04);
 const dim=(c     )=>dead?(window.CinderPortraits&&CinderPortraits.tone?CinderPortraits.tone(c,true):c):c;
 ctx.save();ctx.clearRect(0,0,w,h);
 const bg=ctx.createRadialGradient(w/2,h*.4,H*.3,w/2,h*.5,Math.max(w,h)*.8);
 bg.addColorStop(0,dead?'#2a2d2f':'#3a3f44');bg.addColorStop(1,dead?'#141617':'#1b1e21');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 const eye=(x     ,y     ,r     ,lit     )=>{ctx.fillStyle='#141414';ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  if(!lit||dead)return;const g=ctx.createRadialGradient(x,y,0,x,y,r*2.6);g.addColorStop(0,'#ffe2d8');g.addColorStop(.35,'#ff3a1e');g.addColorStop(1,'rgba(255,58,30,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*2.6,0,Math.PI*2);ctx.fill();};
 const lit=(i     )=>!F.out||!F.out[i];
 ctx.lineWidth=lw;ctx.strokeStyle='#1e2124';
 if(F.hound){
  /* the hull's nose head-on, the turret over it with its gun at the viewer, the front optics and the side ones */
  const hw=H*1.25,top=cy-H*.1;
  ctx.fillStyle=dim(m.plate);ctx.beginPath();ctx.moveTo(cx-hw,top);ctx.lineTo(cx+hw,top);ctx.lineTo(cx+hw*1.08,top+H*.45);ctx.lineTo(cx+hw*.9,top+H*.95);
  ctx.lineTo(cx-hw*.9,top+H*.95);ctx.lineTo(cx-hw*1.08,top+H*.45);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle=dim(m.plate2);ctx.fillRect(cx-H*.55,top-H*.5,H*1.1,H*.5);ctx.strokeRect(cx-H*.55,top-H*.5,H*1.1,H*.5);
  ctx.fillStyle='#202326';ctx.beginPath();ctx.arc(cx,top-H*.25,H*.16,0,Math.PI*2);ctx.fill();
  eye(cx-H*.35,top+H*.35,H*.08,lit(0));eye(cx+H*.35,top+H*.35,H*.08,lit(1));eye(cx-hw*.95,top+H*.3,H*.06,lit(2));eye(cx+hw*.95,top+H*.3,H*.06,lit(3));
  ctx.restore();return;
 }
 /* shoulders and the chest plate's top, the neck's pistons, the skull, its jaw plate, the optics */
 ctx.fillStyle=dim(m.plate);ctx.beginPath();ctx.moveTo(cx-H*1.6,h+2);ctx.lineTo(cx-H*1.25,cy+H*.95);ctx.lineTo(cx+H*1.25,cy+H*.95);ctx.lineTo(cx+H*1.6,h+2);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.fillStyle=dim('#9aa2a8');for(const s of [-1,1]){ctx.beginPath();ctx.arc(cx+s*H*1.25,cy+H*1.05,H*.2,0,Math.PI*2);ctx.fill();ctx.stroke();}
 ctx.fillStyle=dim(m.dark);for(const s of [-1,1])ctx.fillRect(cx+s*H*.16-H*.05,cy+H*.4,H*.1,H*.6);
 const sk=ctx.createLinearGradient(cx-H*.5,0,cx+H*.5,0);sk.addColorStop(0,dim(m.plate));sk.addColorStop(.5,dim(m.alloy));sk.addColorStop(1,dim(m.plate2));
 ctx.fillStyle=sk;ctx.beginPath();ctx.ellipse(cx,cy,H*.48,H*.58,0,0,Math.PI*2);ctx.fill();ctx.stroke();
 ctx.fillStyle=dim(m.plate2);ctx.beginPath();ctx.moveTo(cx-H*.38,cy+H*.15);ctx.quadraticCurveTo(cx,cy+H*.55,cx+H*.38,cy+H*.15);ctx.lineTo(cx+H*.3,cy+H*.45);ctx.quadraticCurveTo(cx,cy+H*.66,cx-H*.3,cy+H*.45);ctx.closePath();ctx.fill();
 /* the optics where machines.js has them round the head (OPTIC_AT), seen face-on as the world draws it: the side it calls
    its left on the picture's left (gl-world.js's eye is handed as the map is, so that side is on the left of a face seen
    from in front), a lens round the side smaller and out at the skull's edge, the one at the back not seen */
 const ring=OPTIC_AT[F.series>=5?4:2]||OPTIC_AT[4],big=ring.length===2?.1:.085;
 ring.forEach((a     ,i     )=>{const c=Math.cos(a);if(c<-.3)return;const front=c>.7;eye(cx-Math.sin(a)*H*(front?.45:.41),cy-H*(front?.04:.02),H*(front?big:.06),lit(i));});
 ctx.restore();
}
/* What the cards say of it. A man's card gives his age, his height and weight, his blood and his wounds; a frame has
   none of those. It has a series and the hours it has fought (machines.js's record of it), a mass, and what machines.js
   says is gone or stopped in it (mechSummary). */
const esc=(s     )=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])       );
function kindOf(u     ){const b=u.mb||{};return'Series '+(b.series||u.series||5)+(u.form==='hound'?' hound':' frame');}
function hoursOf(u     ){const h=u.person&&u.person.hours;return Number.isFinite(h)?h.toLocaleString('en-GB')+' h':null;}
/* the Body line: what it is, as a man's says his height and build */
function frameLine(u     ){const b=u.mb||{};return[kindOf(u),Math.round(b.mass||0)+' kg',hoursOf(u)].filter(Boolean).join(' · ');}
/* its condition: what is gone or stopped, or that nothing is */
function frameState(u     ){const s=SIM(),m=s&&s.mechSummary?s.mechSummary(u):null;return m&&m.words.length?m.words.join(' · '):'whole: nothing gone or stopped';}
function frameRounds(u     ){const s=SIM(),m=s&&s.mechSummary?s.mechSummary(u):null;if(!m)return'';
 return'Rounds on it: '+m.hits+' · '+m.stopped+' stopped by its plates · '+m.through+' through';}
/* portrait-ui.js's caption is a man's (age, uniform, role): a frame's says what it is and how long it has fought */
function recaption(html     ,u     ){
 if(!u||!u.mech||typeof html!=='string')return html;
 return html.replace(/(<div class="portrait-caption">)([^<]*)(<\/div>)/,(all,a,cap,c)=>a+esc([kindOf(u),hoursOf(u),...cap.split(' · ').slice(1)].filter(Boolean).join(' · '))+c);
}
function cardJoin(){
 const CP=window.CinderPortraits;
 if(CP&&!CP.__mech){CP.__mech=true;
  const bF=CP.forUnit,bD=CP.drawFace,bG=CP.drawFigure,bH=CP.drawFaceHeadOnly;
  CP.forUnit=function(unit     ,person     ){
   const f=bF.apply(this,arguments);
   if(f&&unit&&unit.mech){
    /* The record is kept on the person (portrait-ui.js featuresFor), so its optics are read when it is drawn, not when it
       was first made; and portrait-ui.js keeps each picture by the record's id, so the optics it has left are part of the
       id: a lens put out draws a new card, as being killed does. */
    f.frame={series:(unit.mb&&unit.mb.series)||unit.series||5,hound:unit.form==='hound',get out(){return optics(unit);}};
    const id=f.id;Object.defineProperty(f,'id',{get(){return id+'/o'+optics(unit).map(Number).join('');},enumerable:true,configurable:true});
   }
   return f;};
  CP.drawFace=function(ctx     ,w     ,h     ,f     ,opt     ){if(!f||!f.frame)return bD.apply(this,arguments);return frameCard(ctx,w,h,f.frame,!!(opt&&opt.dead));};
  if(bG)CP.drawFigure=function(ctx     ,w     ,h     ,f     ,opt     ){if(!f||!f.frame)return bG.apply(this,arguments);return frameCard(ctx,w,h,f.frame,!!(opt&&opt.dead));};
  if(bH)CP.drawFaceHeadOnly=function(ctx     ,w     ,h     ,f     ,dead     ){if(!f||!f.frame)return bH.apply(this,arguments);return frameCard(ctx,w,h,f.frame,!!dead);};
 }
 /* The pair as markup for the panels that ask for it (the Field Inspector, tactical-ui.js) with a frame's caption; the
    PERSON / EQUIPMENT card asks portrait-ui.js from inside, and recaptions for itself (unit-info.js). */
 const UI=window.CinderPortraitUI;
 if(UI&&!UI.__mech){UI.__mech=true;const bC=UI.cardHTML;UI.cardHTML=function(unit     ){return recaption(bC.apply(this,arguments),unit);};}
 /* The Body line (physique.js S.bodyLine, which every card reads off the body sim.bodyOf gives it): for the body a frame
    was handed, what the frame is. Only the cards read the line; the battle reads the body itself, which is left alone. */
 if(S.bodyLine&&!S.bodyLine.__mech){
  const bL=S.bodyLine;
  S.bodyLine=function(b     ){const s=SIM();if(b&&s&&s._hasMechs&&s.units){const u=mechList(s).find(m=>m.physique===b);if(u)return frameLine(u);}return bL.apply(this,arguments);};
  S.bodyLine.__mech=true;
 }
}
/* The Field Inspector (tactical-ui.js) writes a man's condition, his blood and his wounds, each time it draws itself; on a
   frame those two lines are written again from machines.js's record: what is gone or stopped, and the rounds on it. The
   inspector says whom it is on (CinderFieldInspector.unit); a man is left as he is. */
function inspectorJoin(){
 const fi     =document.querySelector('#fieldInspector');if(!fi||fi.__mech)return;fi.__mech=true;
 const fix=()=>{
  const FI=window.CinderFieldInspector,u=FI&&FI.unit;if(!u||!u.mech||fi.classList.contains('hidden'))return;
  for(const dt of fi.querySelectorAll('#inspectionSummary dt'))if(dt.textContent==='Condition'){const dd=dt.nextElementSibling,t=frameState(u);if(dd&&dd.textContent!==t)dd.textContent=t;}
  const det=fi.querySelector('#impactDetails'),p=det&&det.lastElementChild;
  if(p&&p.tagName==='P'&&p.textContent==='No recorded wounds'){const t=frameRounds(u);if(t)p.textContent=t;}
 };
 new MutationObserver(fix).observe(fi,{childList:true,subtree:true,characterData:true});
}

/* ---- through its own eyes ----------------------------------------------------------------------------------------- */
/* A hound has no man's head to see from (gl-world.js povUnitEye): it sees from its turret's sight, the eye that goes where
   the gun goes, a hand over the turret's roof, looking along the turret's bearing as it was last drawn. Its hull, turret
   and gun are drawn round the eye as they are, so it looks over its own deck and along its own barrel. */
function houndEye(u     ){
 const A=GL.api,sim=SIM(),m=HSTATE.get(u),own=m&&m.sim===sim,x=A.dX(u),y=A.dY(u),yaw=A.dA(u);
 const aim=own?m.aim:Number.isFinite(u.turretAngle)?u.turretAngle:u.head??u.facing??yaw;
 const dk=own?m.down*m.down*(3-2*m.down):0,base=A.hAt(x,y)+HOUND.stand*(1-dk)+.1*dk;
 const tx=x+Math.cos(yaw)*.05,ty=y+Math.sin(yaw)*.05,tz=base+HOUND.ring+.13,ca=Math.cos(aim),sa=Math.sin(aim);
 return{x:tx+ca*.2-sa*.12,y:ty+sa*.2+ca*.12,z:tz+.14,yaw:aim};
}
/* A frame's own arms seen through its eyes (gl-world.js's hands): the forearm's plating and the dark metal of the hand in
   its series' metal, not a man's sleeve and glove; and only an arm that still works the gun, read off machines.js's record
   as its armWorks reads it: one it has taken off, or whose joint, member, line or hand has stopped, is not on it (it hangs,
   slackAt). */
function viewArms(u     ){
 const b=u.mb||{},T=tone(b.series||u.series||5,false),L=b.limbs||{};
 const on=(k     )=>{const lb=L[k];return!lb||!lb.lost&&!lb.fn&&lb.upper>0&&lb.lower>0&&lb.root>0&&lb.mid>0&&lb.hand>0;};
 return{sleeve:T.plate,glove:T.dark,cuff:T.act,l:on('la'),r:on('ra')};
}

/* ---- joining in ------------------------------------------------------------------------------------------------- */
function join(){
 const g=G();if(!g||g.__mech)return;g.__mech=true;
 const bU=g.update,bC=g.bodyCreated,bR=g.reset;
 g.update=function(sim     ,dt     ,api     ){const r=bU.call(this,sim,dt,api);update(sim,dt);return r;};
 g.bodyCreated=function(u     ,st     ){const r=bC.call(this,u,st);if(u&&u.mech&&st&&st.rd&&u.form!=='hound'){slackBody(u,st.rd);partBody(u,st.rd);}return r;};
 g.reset=function(sim     ){Q.length=0;mechN=-1;return bR.call(this,sim);};
}
if(GL&&RD){GL.mech={frame,hound,houndEye,viewArms};join();cardJoin();}
if(GL&&RD)addEventListener('DOMContentLoaded',()=>{join();cardJoin();inspectorJoin();});
window.CinderMachinesFX={queue:Q,optics,goneOf,last:LAST,partBody,OPTIC_AT,frameLine,frameState,recaption};
})();
