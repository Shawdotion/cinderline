/* GENERATED from src/kit-draw.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Kit 6.7.3 — what a man carries, drawn where he carries it (the drawing side of KIT-CONTRACT.md).

   The battle says where every item is (S.kitOf(u): its kind, its site on his body or 'handR'/'handL', how many, how full,
   stowed, in the hand, slung or an empty pouch) and what his hands are doing (S.handsPoseAt: each hand's step from one
   site to another, the item in the moving hand, how far he is bent down). This file turns that into places on a posed
   body: one site table (hands.js's HM.sites, which kit.js extends; the stand-ins below only until it does), one frame
   read off the figure's own shoulders and spine, so the same site lands in the same place on the map's figure
   (ragdoll.js), the close-combat figure (melee-figure.js), a man bent over a body and a dead man lying on his back.

   Pure arithmetic: no GL, no writes to the battle. The renderers hand it their own seg(); test-kitdraw-673.cjs loads it in
   node. Under S.kitPoseModel (drawing only, pushed into S.kitSwitches and S.livingSwitches); off, nothing here is called
   and the picture is 6.7.2's.

   Fixes 6.7.6 (S.kitReachModel, the drawing only): he bends to the height of what his hands go to (a man standing or
   crouched is reached as he stands, a man lying or a body knelt to); a reach into another man's pouch or hand finds him
   where he is now, not where he was last drawn; a fixed bayonet is on the muzzle of the rifle the figure draws. */
(function(root){
'use strict';
const CS=root.CinderSim,S=CS&&CS.Simulation;
if(S){
 if(!S.kitPoseModel)S.kitPoseModel={on:true};
 const K=S.kitSwitches||(S.kitSwitches=[]);if(!K.includes('kitPoseModel'))K.push('kitPoseModel');
 const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('kitPoseModel'))L.push('kitPoseModel');
}

/* ---- the sites ------------------------------------------------------------------------------------------------------
   [joint, forward, left, up] m from that joint on the standard man standing, as hands.js's table. kit.js puts these into
   HM.sites and its own win; these stand in until it is merged (EST, a fighting load as a chest rig, belt and assault
   pack carry it: six magazine pouches across the belly, grenades on the vest's sides, the knife handle-down on the left
   chest, the tourniquet on the left shoulder strap, the aid kit and canteen at the back of the belt). */
const SITES     ={
 magPouch0:['chest',.17,-.15,-.27],magPouch1:['chest',.18,-.09,-.27],magPouch2:['chest',.19,-.03,-.27],   // (By hand 7.37.9: from his right, as kit.js)
 magPouch3:['chest',.19,.03,-.27],magPouch4:['chest',.18,.09,-.27],magPouch5:['chest',.17,.15,-.27],
 grenadeL:['chest',.07,.2,-.32],grenadeR:['chest',.07,-.2,-.32],sheath:['chest',.17,.13,-.05],etool:['pelvis',-.2,-.13,.08],
 ifak:['pelvis',-.1,.15,0],tq:['chest',.15,.13,.02],radio:['chest',-.33,0,-.12],handset:['chest',.13,.15,.06],
 canteen:['pelvis',-.1,-.15,-.02],tubeBack:['chest',-.2,0,-.1],scabbard:['pelvis',.04,.17,-.03],daggerHip:['hipR',.04,-.07,.02],
 pack:['chest',-.3,0,-.2]};
const siteOf=(n     )=>{const H=S&&S.handlingModel;return H&&H.sites&&H.sites[n]||SITES[n]||null;};
/* where the battle's own six-pouch row is drawn when kit.js names fewer: centred on the belly */
const on=()=>!!(S&&S.kitPoseModel&&S.kitPoseModel.on&&S.kitOf);
const kr=()=>!!(S&&S.kitReachModel&&S.kitReachModel.on===true);

/* The figure's joints by name: the map's figure (ragdoll.js) and the close-combat figure (melee-figure.js, whose `top`
   is the neck and whose hands are its wrists). */
function jointsRD(J     ){return{chest:J.chest,top:J.chest,head:J.head,pelvis:J.pelvis,shL:J.lSh,shR:J.rSh,hipR:J.rHi,hipL:J.lHi,elR:J.rEl,elL:J.lEl,hR:J.rHa,hL:J.lHa,
 butt:J.butt!=null?J.butt:null,muzzle:J.muzzle!=null?J.muzzle:null};}
function jointsMF(J     ){return{chest:J.chest,top:J.neck,head:J.head,pelvis:J.pelvis,shL:J.lSh,shR:J.rSh,hipR:J.rHip,hipL:J.lHip,elR:J.rEl,elL:J.lEl,hR:J.rWr,hL:J.lWr};}

/* His frame from the drawn body: up his spine, across his shoulders, and forward out of his chest. The chest the sites
   hang from is ragdoll.js handsHold's (a hand's breadth over the middle of the shoulders), so both figures agree. */
function frameOf(p     ,M     ,R     ){
 const a=M.shL*3,b=M.shR*3,c=M.pelvis*3,t=M.top*3;
 let ux=p[t]-p[c],uy=p[t+1]-p[c+1],uz=p[t+2]-p[c+2],l=Math.hypot(ux,uy,uz)||1;R.tl=l;ux/=l;uy/=l;uz/=l;
 let lx=p[a]-p[b],ly=p[a+1]-p[b+1],lz=p[a+2]-p[b+2];const d=lx*ux+ly*uy+lz*uz;lx-=ux*d;ly-=uy*d;lz-=uz*d;
 l=Math.hypot(lx,ly,lz)||1;lx/=l;ly/=l;lz/=l;
 const F=R.F||(R.F=[0,0,0]),L=R.L||(R.L=[0,0,0]),U=R.U||(R.U=[0,0,0]),C=R.chest||(R.chest=[0,0,0]);
 /* (Right-handed) forward is up x left in the battle's world (x east, y south): left x up was out of his back, and every
    site on him was laid out as the mirror image of the man its table describes */
 F[0]=uy*lz-uz*ly;F[1]=uz*lx-ux*lz;F[2]=ux*ly-uy*lx;L[0]=lx;L[1]=ly;L[2]=lz;U[0]=ux;U[1]=uy;U[2]=uz;
 C[0]=(p[a]+p[b])/2+U[0]*.03+F[0]*.01;C[1]=(p[a+1]+p[b+1])/2+U[1]*.03+F[1]*.01;C[2]=(p[a+2]+p[b+2])/2+U[2]*.03+F[2]*.01;
 R.p=p;R.M=M;
 return R;
}
function anchor(R     ,j     ){
 if(j==='chest')return R.chest;
 const i=j==='shR'?R.M.shR:j==='hipR'?R.M.hipR:j==='head'?R.M.head:R.M.pelvis,p=R.p;
 return[p[i*3],p[i*3+1],p[i*3+2]];
}
/* A site on the drawn body, world metres. (Side on) A site on his carrier (kit.ts KM.carrierSites, put on the standard
   man's carrier) as far out again as his own carrier's front is from the standard man's (o.front, drawMan): a heavier man's
   plates stand farther out, and so do his pouches; a man in a chest rig and no carrier has his on his own chest. */
let FRONT=0,BACK=0;
const onVest=(n     )=>{const KM=S&&S.kitModel;return !!(KM&&KM.carrierSites&&KM.carrierSites[n]!=null);};
const onBack=(n     )=>{const KM=S&&S.kitModel;return !!(KM&&KM.packSites&&KM.packSites[n]);};
/* (Where it hangs 7.208) his outfit's places (outfit.ts): R.G his geometry, set by whoever drew him (drawMan, the reach) */
const outfitOn=()=>!!(S&&S.outfitModel&&S.outfitModel.on&&S.outfitAt);
function siteOn(R     ,name     ,out     ){
 if(R.G&&outfitOn()){const pl=S.outfitAt(R.G,name,null,0);if(pl){const F=placeFrame(R,pl,IFS),o=out||[0,0,0];o[0]=F.O[0];o[1]=F.O[1];o[2]=F.O[2];return o;}}
 const s=siteOf(name);if(!s)return null;
 /* (Side on 7.176) and a thing on his pack or his back (KM.packSites) as far back again as his back is from the standard man's */
 const A=anchor(R,s[0]),F=R.F,L=R.L,U=R.U,o=out||[0,0,0],f=s[1]+(FRONT&&onVest(name)?FRONT:0)-(BACK&&onBack(name)?BACK:0);
 o[0]=A[0]+F[0]*f+L[0]*s[2]+U[0]*s[3];o[1]=A[1]+F[1]*f+L[1]*s[2]+U[1]*s[3];o[2]=A[2]+F[2]*f+L[2]*s[2]+U[2]*s[3];
 return o;
}

/* (Where it hangs 7.208) A THING WHERE HIS OUTFIT PUTS IT (outfit.ts S.outfitAt): its place in his trunk's frame from his pelvis,
   turned to face straight out from what it hangs on (yaw), its foot pushed out where what is under it stands out farther
   (pitch), turned on its face (roll), and a thing that hangs from a clip hung toward plumb from it. Into out {O, F, L, U}. */
const IFR={O:[0,0,0],F:[0,0,0],L:[0,0,0],U:[0,0,0]},IFS={O:[0,0,0],F:[0,0,0],L:[0,0,0],U:[0,0,0]},IFC={O:[0,0,0],F:[0,0,0],L:[0,0,0],U:[0,0,0]};
function placeFrame(R     ,pl     ,out     ){
 const o=out||IFR,p=R.p,i=R.M.pelvis*3,F=R.F,L=R.L,U=R.U,OF=o.F,OL=o.L,OU=o.U;
 const cy=Math.cos(pl.yaw||0),sy=Math.sin(pl.yaw||0),cp=Math.cos(pl.pitch||0),sp=Math.sin(pl.pitch||0),cr=Math.cos(pl.roll||0),sr=Math.sin(pl.roll||0);
 for(let k=0;k<3;k++){
  o.O[k]=p[i+k]+F[k]*pl.f+L[k]*pl.l+U[k]*pl.u;
  const fi=cy*F[k]+sy*L[k],li=-sy*F[k]+cy*L[k],fp=fi*cp+U[k]*sp,up=U[k]*cp-fi*sp;
  OF[k]=fp;OU[k]=up*cr+li*sr;OL[k]=li*cr-up*sr;
 }
 /* hung from its clip: its up toward the world's by `hang`, its face kept square to it; never swung in through what it hangs
    on (its foot does not go behind the surface's face: what it hangs on holds it out) */
 if(pl.hang>0){
  const b0=OF[0],b1=OF[1],b2=OF[2];
  OU[0]-=OU[0]*pl.hang;OU[1]-=OU[1]*pl.hang;OU[2]+=(1-OU[2])*pl.hang;let m=Math.hypot(OU[0],OU[1],OU[2])||1;OU[0]/=m;OU[1]/=m;OU[2]/=m;
  const into=OU[0]*b0+OU[1]*b1+OU[2]*b2;if(into>0){OU[0]-=b0*into;OU[1]-=b1*into;OU[2]-=b2*into;m=Math.hypot(OU[0],OU[1],OU[2])||1;OU[0]/=m;OU[1]/=m;OU[2]/=m;}
  const d=OF[0]*OU[0]+OF[1]*OU[1]+OF[2]*OU[2];OF[0]-=OU[0]*d;OF[1]-=OU[1]*d;OF[2]-=OU[2]*d;m=Math.hypot(OF[0],OF[1],OF[2])||1;OF[0]/=m;OF[1]/=m;OF[2]/=m;
  OL[0]=OF[1]*OU[2]-OF[2]*OU[1];OL[1]=OF[2]*OU[0]-OF[0]*OU[2];OL[2]=OF[0]*OU[1]-OF[1]*OU[0];   // (Right-handed) its left, F x U here
 }
 /* a place given by its top (a clip): the thing's middle under it */
 if(pl.top){const k2=(pl.h||0)+(pl.zc||0);o.O[0]-=OU[0]*k2;o.O[1]-=OU[1]*k2;o.O[2]-=OU[2]*k2;}
 return o;
}
const TP=[0,0,0],TQ=[0,0,0],TW=[0,0,0],TX=[0,0,0],TY=[0,0,0];
function trunkPt(R     ,f     ,l     ,u     ,o     ){const p=R.p,i=R.M.pelvis*3;for(let k=0;k<3;k++)o[k]=p[i+k]+R.F[k]*f+R.L[k]*l+R.U[k]*u;return o;}
const mid3=(a     ,b     ,o     )=>{o[0]=(a[0]+b[0])/2;o[1]=(a[1]+b[1])/2;o[2]=(a[2]+b[2])/2;return o;};
/* A RADIO'S WHIP AND ITS HANDSET'S CORD (Where it hangs 7.208): the tape whip up from the radio's top (or out of his pack's lid),
   bending back as it goes (EST: half a metre over its foot, 7 cm back at its tip); the handset's coiled cord from the radio
   over his left shoulder and down to the handset on his strap, or to his hand while he talks. px: pixels a metre at him */
/* (Loose 7.211) THE WHIP SWINGS. A tape whip is a springy rod standing on the radio: when his body speeds up, slows, stops
   or turns, its foot is carried with him and its tip lags behind and springs back, the swing dying away. Each way across the
   ground the tip's angle off its rest is a damped oscillator driven by its foot's acceleration a:
       theta'' = -w^2 theta - 2 zeta w theta' - a / Lc
   w = 2 pi x 1.8 /s its own swing (EST: a tape whip half a metre long, by eye), zeta 0.12 its damping (the tape's own and
   the air's), Lc two thirds of its length (a uniform rod's centre of percussion: where a push at its foot turns it about).
   Speeding up at 3 m/s^2 lays it back 0.09 rad; stopping from 5 m/s at 6 m/s^2 throws it forward 0.21 (12 degrees), and it
   rings down over a second or two (its swing halves every 0.5 s). Drawing only, kept by the man (no field on him); the frame's own clock. */
const WHIP={f:1.8,zeta:.12,len:.5,max:.9,amax:30,on:true},SWING=new WeakMap();
const now=()=>(typeof performance!=='undefined'?performance.now():Date.now())/1000;
function whipSwing(u     ,base     ){
 if(!WHIP.on||!u)return null;
 const t=now();let s=SWING.get(u);
 if(!s){s={t,x:base[0],y:base[1],vx:0,vy:0,ax:0,ay:0,wx:0,wy:0};SWING.set(u,s);return s;}
 const dt=t-s.t;if(!(dt>1e-4))return s;
 const jump=Math.hypot(base[0]-s.x,base[1]-s.y);
 /* placed elsewhere (a scene, a seat, a long frame): it starts again at rest */
 if(jump>.6||dt>.25){s.t=t;s.x=base[0];s.y=base[1];s.vx=s.vy=s.ax=s.ay=s.wx=s.wy=0;return s;}
 const vx=(base[0]-s.x)/dt,vy=(base[1]-s.y)/dt;let ax=(vx-s.vx)/dt,ay=(vy-s.vy)/dt;
 const am=Math.hypot(ax,ay);if(am>WHIP.amax){ax*=WHIP.amax/am;ay*=WHIP.amax/am;}
 const w=2*Math.PI*WHIP.f,Lc=WHIP.len*2/3;
 /* the oscillator in small steps (semi-implicit Euler, stable at any frame rate) */
 const n=Math.max(1,Math.ceil(dt/.004)),h=dt/n;
 for(let i=0;i<n;i++){
  s.ax+=h*(-w*w*s.wx-2*WHIP.zeta*w*s.ax-ax/Lc);s.ay+=h*(-w*w*s.wy-2*WHIP.zeta*w*s.ay-ay/Lc);
  s.wx+=h*s.ax;s.wy+=h*s.ay;
 }
 const m=Math.hypot(s.wx,s.wy);if(m>WHIP.max){s.wx*=WHIP.max/m;s.wy*=WHIP.max/m;}
 s.t=t;s.x=base[0];s.y=base[1];s.vx=vx;s.vy=vy;
 return s;
}
/* (Hung 7.383) WHAT HANGS ON HIM SAGS AND SWINGS. The whip is a rod standing on the radio; two more things hang on a man by
   something that gives, and moved with nothing but him they had hung as if nailed to him:
   - HIS PACK ON ITS STRAPS. What is under the straps gives under it as a spring does: the pads' foam and the flesh of his
     shoulders come down about a centimetre and a half under a 12 kg pack (EST), so k = 118 N / 0.015 m, about 8 kN/m (the
     webbing's own stretch under that is a tenth of a millimetre). x (m) how far it has come down his back from where it
     would ride empty, along his trunk's axis U (up his back):
       x'' = g U_z + a.U - (k/m) x - 2 zeta w x'          w = sqrt(k/m), zeta 0.35 (EST: foam, and cloth sliding on cloth)
     a the acceleration of his back where it hangs. Standing, it settles at m g / k: a 6 kg assault pack 0.7 cm, a 12 kg
     pack 1.5, a 30 kg ruck 3.7. His stride works it: at a run his back as drawn rises and falls 13 cm from top to bottom
     (about 2 g either way, 2.7 times a second), which a 12 kg pack (its own 4.1 Hz) follows late by about 4 cm either way;
     a ruck of 20 kg and more, its own nearer the stride's, slams (the ruck's bounce loaded men know). The straps hold it
     both ways: each is a loop from the pack's top over his shoulder and under his arm to its bottom corner, so a pack
     thrown up is pulled down by the loop's lower half against his armpit as one sagging is held by its upper half on his
     shoulder (EST: the same give). Thrown farther than the loops allow (4 cm up, 14 down) it stops. Lying on his back (U
     level) it does not sag along him at all.
   - A THING ON A CORD: a bush hat round the back of his neck (headgear.ts 'cord', Hats on 7.381). A pendulum from the
     knot, its middle L from it: in the frame of the knot it falls along g - a, its cord holding it to L (a cord pulls
     and does not push: it may come in nearer, and does at the top of a bounce), damped (zeta 0.15, EST: cloth in air),
     so it swings at sqrt(g/L) (0.18 m: 1.2 Hz). It cannot go into his back or his pack (the plane through where it rests
     on them, n their outward normal: it comes off it at a fifth of the speed it hit it) nor under the ground, and where it
     lies on either it grips as cloth on cloth does (mu 0.5, EST; the seat's own slide law, headgear.ts: each knock takes
     mu times its push from its speed along the surface). Without the grip his stride's sway, 1.3 times a second from
     side to side and its own swing near that, rocked it 15 cm across his back. Standing it
     lies down his back; running, each footfall throws it up and it slaps down; lying on his side it falls to the ground
     behind him, and on his front it lies on his back.
   - A HELMET ON ITS STRAP (On his head 7.379: knocked off his head, held by the strap round his throat): the same, from the
     back of his neck, the strap keeping it within 8 cm of there and his nape behind it; heavier and snug, so damped more
     (zeta 0.3, off his nape at a tenth of the speed: EST). It rides his nape standing, swings off it as he bends forward,
     knocks as he runs, and falls toward the ground as he lies on his side.
   Drawing only, as the whip is: kept by the man and the thing (no field on him), on the battle's clock the drawing gives
   it (paused, it holds where it was; slowed, it swings as slowly) or else the frame's own, worked in 4 ms steps (semi-implicit Euler, stable at any frame rate); placed elsewhere or after a long frame it
   starts again at rest where it would lie. */
const HANG     ={on:true,g:9.81,sub:.004,amax:40,jump:.6,gap:.25,
 pack:{k:8000,zeta:.35,lo:-.04,hi:.14},
 cord:{zeta:.15,e:.2,mu:.5},strap:{zeta:.3,e:.1,mu:.4}};
if(S)S.hangModel=HANG;
const HUNG=new WeakMap();
/* its anchor's state: where it was drawn the last frames, from which its speed and its acceleration (as the whip's foot) */
function hungOf(u     ,key        ,p     ,t        ){
 let M=HUNG.get(u);if(!M){M={};HUNG.set(u,M);}
 let s=M[key];
 if(!s){s=M[key]={t,p:[p[0],p[1],p[2]],v:[0,0,0],a:[0,0,0],dt:0,fresh:true};return s;}
 const dt=t-s.t;s.dt=0;s.fresh=false;
 if(!(dt>1e-4)&&dt>-.1)return s;   // (Already fought 7.407: gone back in time, it is as one just seen)
 if(dt<0||Math.hypot(p[0]-s.p[0],p[1]-s.p[1],p[2]-s.p[2])>HANG.jump||dt>HANG.gap){
  s.t=t;s.p[0]=p[0];s.p[1]=p[1];s.p[2]=p[2];s.v[0]=s.v[1]=s.v[2]=0;s.a[0]=s.a[1]=s.a[2]=0;s.fresh=true;return s;}
 const vx=(p[0]-s.p[0])/dt,vy=(p[1]-s.p[1])/dt,vz=(p[2]-s.p[2])/dt;
 let ax=(vx-s.v[0])/dt,ay=(vy-s.v[1])/dt,az=(vz-s.v[2])/dt;
 const am=Math.hypot(ax,ay,az);if(am>HANG.amax){const q=HANG.amax/am;ax*=q;ay*=q;az*=q;}
 s.a[0]=ax;s.a[1]=ay;s.a[2]=az;s.v[0]=vx;s.v[1]=vy;s.v[2]=vz;s.p[0]=p[0];s.p[1]=p[1];s.p[2]=p[2];s.t=t;s.dt=dt;
 return s;
}
/* his pack's x this frame (m down his back from where it rides empty): p where it hangs on his back (world), U his trunk's
   axis up his back (unit, world), kg what it weighs, t the clock (s) */
function hangPack(u     ,p     ,U     ,kg        ,t         ){
 if(!HANG.on||!u||!(kg>0))return 0;
 const P=HANG.pack,w2=P.k/kg,w=Math.sqrt(w2),g=HANG.g,s=hungOf(u,'pack',p,t!=null?t:now());
 s.U0=U[0];s.U1=U[1];s.U2=U[2];s.kg=kg;
 if(s.fresh){s.x=Math.max(0,g*U[2]/w2);s.xv=0;return s.x;}
 if(!(s.dt>0))return s.x;
 const drive=g*U[2]+s.a[0]*U[0]+s.a[1]*U[1]+s.a[2]*U[2],n=Math.max(1,Math.ceil(s.dt/HANG.sub)),h=s.dt/n;
 for(let i=0;i<n;i++){
  s.xv+=h*(drive-w2*s.x-2*P.zeta*w*s.xv);s.x+=h*s.xv;
  if(s.x<P.lo){s.x=P.lo;if(s.xv<0)s.xv=0;}else if(s.x>P.hi){s.x=P.hi;if(s.xv>0)s.xv=0;}
 }
 return s.x;
}
/* the pack's x as last worked (the whip on its lid rides it), 0 if none or the model is off */
function packNow(u     ){if(!HANG.on)return 0;const M=u&&HUNG.get(u),s=M&&M.pack;return s&&s.x!=null?s.x:0;}
/* what a hung thing was doing when last drawn (the gallery's and the tests' reading: x and xv for the pack; b, bv, and the
   rest and normal it was given, for a thing on a cord or strap), or null */
function hungState(u     ,key        ){const M=u&&HUNG.get(u);return M&&M[key]||null;}
/* a thing on a cord or strap this frame (key 'cord' or 'strap', its own constants): its middle's place from the knot into
   out (world, m). k the knot (world), rest where it
   lies on him standing still (from the knot; its length is the cord's to the thing's middle), n his back's outward normal
   (unit, world: rest.n is how far off his back or pack it is held), gz the ground's height under it, r how far its middle
   stays over the ground, t the clock (s) */
/* its steps: m of h seconds, falling along (fx, fy, fz) in the knot's frame, damped by c (1/s) */
function bobRun(b     ,v     ,k     ,n     ,off        ,gz        ,r        ,L        ,c        ,fx        ,fy        ,fz        ,m        ,h        ,e        ,mu        ){
 for(let i=0;i<m;i++){
  v[0]+=h*(fx-c*v[0]);v[1]+=h*(fy-c*v[1]);v[2]+=h*(fz-c*v[2]);
  b[0]+=h*v[0];b[1]+=h*v[1];b[2]+=h*v[2];
  /* its cord: no farther than L from the knot, and nothing of its speed out along the cord there */
  const l=Math.hypot(b[0],b[1],b[2]);
  if(l>L){const q=L/l;b[0]*=q;b[1]*=q;b[2]*=q;const vr=(v[0]*b[0]+v[1]*b[1]+v[2]*b[2])/(L*L);if(vr>0){v[0]-=vr*b[0];v[1]-=vr*b[1];v[2]-=vr*b[2];}}
  /* not into his back or his pack: back onto the plane it rests on, off it at a fraction of the speed it hit it */
  const d=b[0]*n[0]+b[1]*n[1]+b[2]*n[2];
  if(d<off){const o=off-d;b[0]+=n[0]*o;b[1]+=n[1]*o;b[2]+=n[2]*o;
   const vn=v[0]*n[0]+v[1]*n[1]+v[2]*n[2];if(vn<0){const q=(1+e)*vn;v[0]-=q*n[0];v[1]-=q*n[1];v[2]-=q*n[2];grip(v,n,-mu*q);}}
  /* nor under the ground */
  const z=k[2]+b[2];if(z<gz+r){b[2]+=gz+r-z;if(v[2]<0){const q=-(1+e)*v[2];v[2]=-v[2]*e;grip(v,UPZ,mu*q);}}
 }
}
const UPZ=[0,0,1];
/* the slide law: its speed along the surface (normal n) less dv, never past stopping */
function grip(v     ,n     ,dv        ){
 const vn=v[0]*n[0]+v[1]*n[1]+v[2]*n[2],tx=v[0]-n[0]*vn,ty=v[1]-n[1]*vn,tz=v[2]-n[2]*vn,t=Math.hypot(tx,ty,tz);
 if(!(t>0))return;const q=t>dv?dv/t:1;v[0]-=tx*q;v[1]-=ty*q;v[2]-=tz*q;
}
function hangBob(u     ,key        ,k     ,rest     ,n     ,gz        ,r        ,out     ,t         ){
 const L=Math.hypot(rest[0],rest[1],rest[2]);
 if(!HANG.on||!u||!(L>.01)){out[0]=rest[0];out[1]=rest[1];out[2]=rest[2];return out;}
 const C=HANG[key]&&HANG[key].e!=null?HANG[key]:HANG.cord,g=HANG.g,s=hungOf(u,key,k,t!=null?t:now());
 const off=rest[0]*n[0]+rest[1]*n[1]+rest[2]*n[2],w=Math.sqrt(g/L);
 s.rest=rest;s.n=n;
 if(s.fresh||!s.b){
  /* first seen (or seen again): where it would have come to rest by now, a second of it hanging from a still knot damped
     hard, so a man found lying still has it on the ground and not standing out from his back until the battle moves */
  s.b=[rest[0],rest[1],rest[2]];s.bv=[0,0,0];
  bobRun(s.b,s.bv,k,n,off,gz,r,L,2*w,0,0,-g,250,.004,C.e,C.mu);s.bv[0]=s.bv[1]=s.bv[2]=0;
 }
 else if(s.dt>0){const m=Math.max(1,Math.ceil(s.dt/HANG.sub));bobRun(s.b,s.bv,k,n,off,gz,r,L,2*C.zeta*w,-s.a[0],-s.a[1],-g-s.a[2],m,s.dt/m,C.e,C.mu);}
 out[0]=s.b[0];out[1]=s.b[1];out[2]=s.b[2];return out;
}
/* v turned the way that takes the direction a to the direction b (both from the knot), into out: a hung thing's own axes
   follow its cord (Rodrigues: about a x b by the angle between them) */
function hangTurn(a     ,b     ,v     ,out     ){
 const la=Math.hypot(a[0],a[1],a[2])||1,lb=Math.hypot(b[0],b[1],b[2])||1;
 const ax=a[0]/la,ay=a[1]/la,az=a[2]/la,bx=b[0]/lb,by=b[1]/lb,bz=b[2]/lb;
 let kx=ay*bz-az*by,ky=az*bx-ax*bz,kz=ax*by-ay*bx;const sn=Math.hypot(kx,ky,kz),cs=ax*bx+ay*by+az*bz;
 if(sn<1e-6){out[0]=v[0];out[1]=v[1];out[2]=v[2];return out;}
 kx/=sn;ky/=sn;kz/=sn;
 const kv=kx*v[0]+ky*v[1]+kz*v[2],cx=ky*v[2]-kz*v[1],cy=kz*v[0]-kx*v[2],cz=kx*v[1]-ky*v[0];
 out[0]=v[0]*cs+cx*sn+kx*kv*(1-cs);out[1]=v[1]*cs+cy*sn+ky*kv*(1-cs);out[2]=v[2]*cs+cz*sn+kz*kv*(1-cs);
 return out;
}
/* (Shouldered 7.423) the top of his shoulder, his strap over it, as he is drawn (R.skin: in his skin), where the page has his carrier's shape */
function shoulder(R     ,G     ,f        ,l        ){
 const CM=(root       ).CinderCarrierMesh;return CM&&CM.shoulderAt?CM.shoulderAt(G,f,l,!!R.skin):S.trunkGeom.topAt(G.T,G.tl,f,l);
}
function whipAndCord(u     ,R     ,pl     ,put     ,px     ){
 const w=pl.whip;if(!w)return 0;
 /* (Hung 7.383) a radio in his pack: its whip out of the lid rides the pack down his back as it sags and bounces */
 const dn=pl.hide?packNow(u):0;
 trunkPt(R,w[0],w[1],w[2]-dn,TP);trunkPt(R,w[0]-.028,w[1]+.01,w[2]+.26-dn,TQ);trunkPt(R,w[0]-.07,w[1]+.022,w[2]+.5-dn,TW);
 /* its swing: the tip out along the angle, the middle a quarter as far (a rod bending from its foot) */
 const sw=whipSwing(u,TP);
 if(sw&&(sw.wx||sw.wy)){const dx=Math.sin(sw.wx)*WHIP.len,dy=Math.sin(sw.wy)*WHIP.len;TW[0]+=dx;TW[1]+=dy;TQ[0]+=dx*.27;TQ[1]+=dy*.27;
  const drop=WHIP.len*(1-Math.cos(Math.min(WHIP.max,Math.hypot(sw.wx,sw.wy))));TW[2]-=drop;TQ[2]-=drop*.2;}
 /* (Strapped 7.258) at least a pixel across (put.seg's fifth): far off, a whip 5 to 7 mm thick is under one, and a line drawn
    under a pixel wide comes out in dashes with sky between them, the whip in pieces over his head */
 put.seg(TP,TQ,.007,'black',1);put.seg(TQ,TW,.005,'black',1);
 if(!(px>60))return 2;
 if(byPtt(u)){headsetCable(R,w,dn,put);return 2;}
 /* its end: the handset on its clip, or his left hand (hands.ts's radio act takes it in his left) */
 const h=u&&u.hands,talk=!!(h&&h.act==='radio'&&h.steps&&h.steps[h.i]&&/^(lift|key|talk|listen|lower)$/.test(h.steps[h.i].ph));
 if(talk){const j=R.M.hL*3;TY[0]=R.p[j];TY[1]=R.p[j+1];TY[2]=R.p[j+2];}
 else{const hp=S.outfitAt(R.G,'handset','handset',0);if(!hp)return 2;const F=placeFrame(R,hp,IFC);for(let k=0;k<3;k++)TY[k]=F.O[k]-F.U[k]*(hp.h||.05);}
 /* over his shoulder: the top of him 10 cm to his left of his neck (outfit.ts's trunk) */
 const G=R.G,TG=S.trunkGeom,top=TG&&G?shoulder(R,G,-.03,.1):-1;
 trunkPt(R,-.03,.1,(top>0?top:R.tl+.1)+.012,TX);
 /* from the radio's connector (2 cm under the whip's foot), lying back over his back to his shoulder, and sagging forward
    down to the handset */
 trunkPt(R,w[0],w[1],w[2]-.02-dn,TP);
 const A=mid3(TP,TX,TQ);for(let k=0;k<3;k++)A[k]-=R.F[k]*.02;
 put.seg(TP,A,.011,'black',1);put.seg(A,TX,.011,'black',1);
 const B=mid3(TX,TY,TW);for(let k=0;k<3;k++)B[k]+=R.F[k]*.035-R.U[k]*.03;
 put.seg(TX,B,.011,'black',1);put.seg(B,TY,.011,'black',1);
 return 2;
}
/* (Press to talk 7.415) what a man talks through, as the battle has it: true with a switch on his chest and not a handset */
const byPtt=(u     )=>{const K=S&&S.talkKitOf?S.talkKitOf(u,null):null;return!!K&&(K.headset||K.strap);};
/* His headset's cable: from the radio over his left shoulder to the switch, lying on the strap all the way (or on his shoulder, with
   no carrier), and from the switch up the strap's inner edge to the left of his collar, where it goes in under what he wears on his
   head (head-style-toynose.ts draws it from there). Thin and straight where a handset's cord is coiled (EST: 5 mm and 4).
   The strap's outer face as carrier-mesh.ts lays it (Shouldered 7.423: CM.shoulderAt, on his shoulders as he is drawn), or the plates'
   tops where he is lower; the cable's middle its own radius over that, and as much again, for its short straight lengths across the strap's round.
   Its front face is the one the switch's back is on. The neck's place is his head's, 11.5 cm down and 5 to the left. */
const CABLE_OVER=[.0,.24,.48,.74,1];
function headsetCable(R     ,w     ,dn     ,put     ){
 const G=R.G,TG=S.trunkGeom,hp=S.outfitAt(G,'handset','ptt',0);if(!hp||!TG)return;
 const F=placeFrame(R,hp,IFC),h=hp.h||.03,vest=!!G.T.vest,face=hp.f-.004,Ut=G.Ut,l=hp.l+.009;
 const over=(f     )=>{const t=shoulder(R,G,f,l);return(t>0?t:vest?Ut+.01:R.tl)+.0055;};
 trunkPt(R,w[0],w[1],w[2]-.02-dn,TP);
 for(const t of CABLE_OVER){const f=-.065+(face-.012+.065)*t;trunkPt(R,f,l,over(f),TX);put.seg(TP,TX,.005,'black',1);for(let k=0;k<3;k++)TP[k]=TX[k];}
 trunkPt(R,face,l,Ut-.004,TX);put.seg(TP,TX,.005,'black',1);
 for(let k=0;k<3;k++)TY[k]=F.O[k]+F.U[k]*h+F.L[k]*.006;put.seg(TX,TY,.005,'black',1);
 for(let k=0;k<3;k++)TP[k]=F.O[k]+F.U[k]*h-F.L[k]*.006;
 trunkPt(R,face,hp.l-.026,Ut-.006,TX);put.seg(TP,TX,.004,'black',1);
 /* (on his neck's own line, a little over half way up it, so it stays on him when he leans to his sights) */
 const j=R.M.head*3,c=R.M.chest*3;for(let k=0;k<3;k++)TY[k]=R.p[c+k]+(R.p[j+k]-R.p[c+k])*.55-R.F[k]*.01+R.L[k]*.052;
 /* (Shouldered 7.423: along the strap to where it comes over his collarbone, and from there to his collar) */
 const li=hp.l-.02,C=trunkPt(R,.045,li,shoulder(R,G,.045,li)+.003,TQ);
 put.seg(TX,C,.004,'black',1);put.seg(C,TY,.004,'black',1);
}
const MT0=[0,0,0],MT1=[0,0,0];
const at3=(F     ,f     ,l     ,u     ,o     )=>{for(let k=0;k<3;k++)o[k]=F.O[k]+F.F[k]*f+F.L[k]*l+F.U[k]*u;return o;};
/* one thing he carries where his outfit puts it; -1: his outfit does not place it (kit-draw's own site, as before) */
function placedItem(u     ,it     ,k     ,st     ,R     ,put     ,px     ){
 const hs=it.site==='handset',pmag=k==='mag'&&it.site==='pouchBelt',kk=hs?it.id==='ptt'?'ptt':'handset':pmag?'pmag':k;
 const copies=k==='mag'||k==='dump'?1:Math.max(1,Math.min(3,it.n|0||1)),sl=hs?0:(it.slot|0)&&!/^magPouch/.test(it.site)?it.slot:0;
 const pl=S.outfitAt(R.G,it.site,kk,sl);if(!pl)return -1;
 /* in his pack: not seen (a radio's whip is, out of the lid) */
 if(pl.hide){if(k==='radio'&&!hs)whipAndCord(u,R,pl,put,px);return 0;}
 const F=placeFrame(R,pl,IFR),gk=pl.gp?'gp':kk,cp=pl.gp?1:copies,pouch=/^magPouch/.test(it.site);
 /* (Using it 7.233) a dump pouch by how many empties are in it (carrier-mesh.ts GEAR dump: rolled shut, or open) */
 const vr=k==='mag'&&pouch?(st==='empty'||!(it.n>0)?'empty':'full'):k==='dump'?String(Math.min(5,it.n|0)):'';
 const solid=!!put.item&&(k!=='mag'||pouch||pmag)&&put.item(gk,vr,F.O,F.F,F.L,F.U,cp);
 if(!solid){
  const bx=put.box&&BOX_ON[gk]&&(k!=='mag'||pouch)?BOX_ON[gk]:null,sh=ON[gk]||ON[k];
  for(let c=0;c<cp;c++){
   if(bx){const dz=c*.075;for(let q=0;q<3;q++)F.O[q]-=F.U[q]*dz;put.box(F.O,F.F,F.L,F.U,bx,sh[0][7]);for(let q=0;q<3;q++)F.O[q]+=F.U[q]*dz;
    if(ON_REST[gk]&&ON_REST[gk].length)parts(ON_REST[gk],F.O,F.F,F.L,F.U,put,dz);}
   else if(sh)parts(sh,F.O,F.F,F.L,F.U,put,c*.075);
  }
  if(k==='mag'&&pouch){
   if(st==='empty'||!(it.n>0))put.seg(at3(F,0,0,.045,MT0),at3(F,.045,0,.072,MT1),.05,'pouch');
   else put.seg(at3(F,.004,0,.045,MT0),at3(F,.004,0,.088,MT1),.028,'mag');
  }
 }
 if(k==='radio'&&!hs)whipAndCord(u,R,pl,put,px);
 return 1;
}

/* ---- the items, as parts [forward, left, up] → [forward, left, up], width (m), paint -----------------------------------
   Stowed, in his body's frame from the site; in the hand, in the hand's frame (up along the forearm). EST throughout: the
   sizes of the issue items as carried (a 30-round magazine 0.18 m, its pouch 0.12, a fragmentation grenade 0.06 across,
   a smoke canister 0.13 long, an aid-kit pouch 0.12, a folded entrenching tool 0.25, a radio 0.24 with its whip). */
const PAL={pouch:'#6d6a4f',mag:'#25292b',olive:'#566043',smoke:'#7d8572',black:'#1e2123',red:'#8c2b22',tan:'#8b7b57',
 steel:'#9aa1a4',leather:'#4b3526',wood:'#6b4a2e',pack:'#5a6141',glove:'#3b3a31',
 /* (Ear kit 7.284) ear protection off his head, in the makers' colours (ear-defence.ts KINDS colour) */
 earMuff:'#d1a91e',earElec:'#4a4c45',earPad:'#1d1e1c',earFoam:'#e3843b',earFlange:'#d9c43c',earLevel:'#c7b22b',earInear:'#2c2e2b',earCord:'#2b2d2f'};
/* (Carriers 7.179) what is a box of cloth on him, where a drawing can make one (put.box): its first part (ON below) as a box in
   its site's frame, [half its depth (forward), half its width (across), its foot and top (up), its middle forward], its other
   parts as they were. A magazine's pouch 6.2 cm deep, as wide as its slot on the row (5.7: the six sites 6 cm apart) and 12
   tall; a first-aid pouch 8 by 13 by 12; a radio's 8 by 9 by 24; a charge's block 6 by 9 by 10 (EST, issue pouches) */
const BOX_ON     ={mag:[.031,.0285,-.075,.045,0],ifak:[.04,.065,-.06,.06,0],radio:[.04,.045,-.13,.11,0],charge:[.03,.045,-.05,.05,-.05]};
const ON     ={
 mag:[[0,0,-.075,0,0,.045,.062,'pouch']],
 grenade:[[0,0,-.03,0,0,.03,.062,'olive'],[.02,0,.02,.02,0,.05,.012,'black']],
 smoke:[[0,0,-.06,0,0,.06,.05,'smoke'],[0,0,.06,0,0,.075,.03,'black']],
 knife:[[0,0,.12,0,0,-.02,.034,'black'],[0,0,-.02,0,0,-.12,.03,'leather']],
 bayonet:[[0,0,.2,0,0,-.04,.032,'black'],[0,0,-.04,0,0,-.15,.03,'black']],
 spade:[[0,0,-.2,0,0,-.05,.12,'olive'],[0,0,-.05,0,0,.18,.035,'wood']],
 ifak:[[0,0,-.06,0,0,.06,.1,'pouch'],[.05,0,.03,.052,0,.055,.03,'red']],
 tourniquet:[[0,0,-.045,0,0,.045,.034,'black'],[.012,0,.04,.012,0,.06,.02,'red']],
 radio:[[0,0,-.13,0,0,.11,.14,'olive'],[-.02,-.05,.11,-.05,-.08,.62,.008,'black']],
 handset:[[0,0,-.05,0,0,.05,.04,'black']],
 ptt:[[0,0,-.018,0,0,.018,.034,'black']],
 canteen:[[0,0,-.08,0,0,.07,.085,'olive'],[0,0,.07,0,0,.09,.03,'black']],
 charge:[[-.05,0,-.05,-.05,0,.05,.09,'tan']],
 flare:[[0,0,-.08,0,0,.08,.03,'red']],
 pack:[[0,0,-.18,0,0,.16,.3,'pack'],[-.07,0,.08,-.07,0,.12,.26,'pack']],
 /* (Where it hangs 7.208) a general-purpose pouch (a charge out of a pack rides in one), a pistol magazine's pouch on the belt */
 gp:[[0,0,-.06,0,0,.06,.1,'pouch']],
 pmag:[[0,0,-.05,0,0,.045,.036,'pouch'],[0,0,.045,0,0,.06,.026,'mag']],
 /* (Using it 7.233) a dump pouch, far off: its bag */
 dump:[[0,0,-.09,0,0,.06,.09,'pouch']],
 /* the Hold's: a sword's scabbard from the left hip, back and down, its hilt forward and up out of it; a rondel dagger's
    sheath at the right hip, handle up */
 scabbard:[[.06,0,.02,-.48,.04,-.62,.045,'leather']],
 sword:[[.06,0,.02,.17,0,.14,.03,'leather'],[.06,-.08,.03,.06,.08,.01,.018,'steel'],[.17,0,.14,.18,0,.15,.04,'steel']],
 sheathD:[[0,0,0,-.05,0,-.24,.032,'leather']],
 dagger:[[0,0,0,.03,0,.11,.026,'wood'],[0,-.04,0,0,.04,0,.014,'steel'],[.03,0,.11,.032,0,.12,.035,'steel']],
 shield:[[-.03,0,-.3,-.03,0,.3,.5,'wood']]};
/* (Carriers 7.179) the parts of a boxed thing after its box (BOX_ON), kept so a frame makes no arrays; and of a thing drawn
   as a solid (put.item), the parts the solid does not build (a radio's whip) */
const ON_REST     ={};for(const k in BOX_ON)ON_REST[k]=ON[k].slice(1);
const GEAR_REST     ={radio:ON.radio.slice(1)};
const IN     ={
 mag:[[0,0,-.02,0,0,.1,.03,'mag']],
 grenade:[[0,0,.0,0,0,.05,.065,'olive'],[.03,0,.04,.03,0,.07,.012,'black']],
 smoke:[[-.06,0,.02,.06,0,.02,.05,'smoke']],
 knife:[[0,0,-.03,0,0,.03,.03,'black'],[0,0,.03,0,0,.2,.02,'steel']],
 bayonet:[[0,0,-.03,0,0,.04,.03,'black'],[0,0,.04,0,0,.3,.022,'steel']],
 spade:[[0,0,-.05,0,0,.3,.035,'wood'],[0,0,.3,0,0,.48,.14,'olive']],
 ifak:[[0,0,-.02,0,0,.1,.09,'pouch']],
 tourniquet:[[0,0,0,0,0,.08,.04,'black'],[.015,0,.07,.015,0,.09,.02,'red']],
 radio:[[0,0,0,0,0,.1,.04,'black']],
 /* (By hand 7.37.9) a radio's handset in his hand: a bar a hand's length with the earpiece and the mouthpiece at its
    ends, held up the side of his face (EST: an H-250's 22 cm) */
 handset:[[0,0,-.11,0,0,.11,.045,'black'],[0,0,.08,0,.015,.11,.06,'black'],[0,0,-.11,0,.015,-.08,.055,'black']],
 canteen:[[0,0,0,0,0,.15,.085,'olive']],
 charge:[[0,0,0,0,0,.1,.09,'tan']],
 flare:[[0,0,-.02,0,0,.16,.03,'red']],
 dagger:[[0,0,-.04,0,0,.07,.026,'wood'],[0,0,.07,0,0,.3,.02,'steel']],
 /* Harness 6.8 (arming.js): a piece of harness carried or lying, a slab of plate a hand's span across (EST) */
 harness:[[0,0,-.06,0,0,.2,.15,'steel'],[0,0,-.06,0,0,-.02,.08,'leather']],
 /* (Ear kit 7.284) a pair off his head, far off (near, the solids: carrier-mesh.ts GEAR earMuff...): cups across, the band
    over them; plugs a pair of stubs, a corded pair's cord between them */
 earMuff:[[0,.096,-.035,0,.096,.035,.07,'earMuff'],[0,-.096,-.035,0,-.096,.035,.07,'earMuff'],[0,.096,.03,0,.05,.11,.02,'earMuff'],[0,.05,.11,0,-.05,.11,.02,'earMuff'],[0,-.05,.11,0,-.096,.03,.02,'earMuff']],
 earElec:[[0,.099,-.035,0,.099,.035,.072,'earElec'],[0,-.099,-.035,0,-.099,.035,.072,'earElec'],[0,.099,.03,0,.05,.11,.02,'earElec'],[0,.05,.11,0,-.05,.11,.02,'earElec'],[0,-.05,.11,0,-.099,.03,.02,'earElec']],
 earFoam:[[0,.011,-.006,0,.011,.006,.009,'earFoam'],[0,-.011,-.006,0,-.011,.006,.009,'earFoam']],
 earFlange:[[0,.02,-.012,0,.02,.012,.01,'earFlange'],[0,-.02,-.012,0,-.02,.012,.01,'earFlange'],[0,.02,-.01,0,0,-.05,.003,'earCord'],[0,0,-.05,0,-.02,-.01,.003,'earCord']],
 earLevel:[[0,.02,-.012,0,.02,.012,.01,'earLevel'],[0,-.02,-.012,0,-.02,.012,.01,'earLevel'],[0,.02,-.01,0,0,-.05,.003,'earCord'],[0,0,-.05,0,-.02,-.01,.003,'earCord']],
 earInear:[[0,.022,-.01,0,.022,.01,.017,'earInear'],[0,-.022,-.01,0,-.022,.01,.017,'earInear'],[0,.022,-.01,0,0,-.06,.003,'earCord'],[0,0,-.06,0,-.022,-.01,.003,'earCord']]};
/* (Ear kit 7.284) which pair a thing is (an act's item {kind:'ears', ek, look}, a lying one {kind:'ears', ears:{kind}}),
   how far its middle stands off what it lies on (its own half depth, less the 2.5 cm every lying thing is lifted), and
   where a hand holds it: by the cup on that hand's side, the other cup across toward his other hand */
const EARG     ={foam:'earFoam',flange:'earFlange',level:'earLevel',muffs:'earMuff',electronic:'earElec',inear:'earInear'};
const EAR_LIFT     ={earMuff:.011,earElec:.011,earFoam:-.0195,earFlange:-.019,earLevel:-.019,earInear:-.016};
const EAR_HOLD     ={earMuff:.096,earElec:.099,earFoam:0,earFlange:.02,earLevel:.02,earInear:.022};
function earG(it     ){
 const k=it.ek||(it.ears&&it.ears.kind);if(EARG[k])return EARG[k];
 return it.look==='plug'?'earFoam':it.look==='inear'?'earInear':it.look==='cups'?'earElec':'earMuff';
}
const EO=[0,0,0];
/* a pair at O in the frame F (its forward), L (across), U (its up): as a solid near, as its parts far */
function earAt(gk     ,O     ,F     ,L     ,U     ,put     ){
 if(put.item&&put.item(gk,'',O,F,L,U,1))return 1;
 return parts(IN[gk],O,F,L,U,put,0);
}
/* the item's size for the smallest-on-screen rule: under about 3 px it is not drawn */
const SIZE     ={gp:.14,pmag:.11,dump:.15,mag:.12,grenade:.06,smoke:.13,knife:.24,bayonet:.35,spade:.4,ifak:.12,tourniquet:.09,radio:.24,canteen:.17,
 charge:.1,flare:.16,pack:.4,sword:.9,dagger:.25,shield:.6,long:.8,pistol:.2,tube:1,harness:.3,
 ears:.2,earMuff:.2,earElec:.2,earFoam:.025,earFlange:.06,earLevel:.06,earInear:.07};
const GUN     ={long:1,pistol:1,tube:1},MELEE     ={sword:1,dagger:1,shield:1},FIG     ={knife:1,spade:1,bayonet:1};

/* ---- drawing them -------------------------------------------------------------------------------------------------- */
const stats={men:0,items:0,small:0,acts:0,reaches:0};
const T0=[0,0,0],T1=[0,0,0];
function parts(list     ,O     ,F     ,L     ,U     ,put     ,dz     ){
 let n=0;
 for(const q of list){
  for(let k=0;k<3;k++){T0[k]=O[k]+F[k]*q[0]+L[k]*q[1]+U[k]*(q[2]-dz);T1[k]=O[k]+F[k]*q[3]+L[k]*q[4]+U[k]*(q[5]-dz);}
  put.seg(T0,T1,q[6],q[7]);n++;
 }
 return n;
}
/* the hand's frame: up along the forearm, forward as near his front as that allows */
const HF={F:[0,0,0],L:[0,0,0],U:[0,0,0],O:[0,0,0]};
function handFrame(p     ,M     ,R     ,side     ){
 const h=(side==='L'?M.hL:M.hR)*3,e=(side==='L'?M.elL:M.elR)*3,O=HF.O,U=HF.U,F=HF.F,L=HF.L;
 O[0]=p[h];O[1]=p[h+1];O[2]=p[h+2];
 let ux=p[h]-p[e],uy=p[h+1]-p[e+1],uz=p[h+2]-p[e+2],l=Math.hypot(ux,uy,uz)||1;ux/=l;uy/=l;uz/=l;
 let fx=R.F[0],fy=R.F[1],fz=R.F[2];const d=fx*ux+fy*uy+fz*uz;fx-=ux*d;fy-=uy*d;fz-=uz*d;l=Math.hypot(fx,fy,fz);
 if(l<1e-3){fx=R.U[0];fy=R.U[1];fz=R.U[2];l=1;}
 F[0]=fx/l;F[1]=fy/l;F[2]=fz/l;U[0]=ux;U[1]=uy;U[2]=uz;
 L[0]=F[1]*U[2]-F[2]*U[1];L[1]=F[2]*U[0]-F[0]*U[2];L[2]=F[0]*U[1]-F[1]*U[0];   // (Right-handed) its left, F x U in this world
 return HF;
}
/* A gun of his that is not the renderer's own: on his back by its sling, a launcher across it, or in a hand. */
function gunAt(it     ,R     ,put     ,hand     ,from      ){
 if(!put.gun)return 0;
 const len=it.kind==='pistol'?.21:it.kind==='tube'?1:.9;
 if(hand){
  /* a gun in a hand points the way he faces over the ground, a little down (bent over, his chest faces the ground, so his
     front over the ground is that of his chest and spine together) */
  let fx=R.F[0]+R.U[0],fy=R.F[1]+R.U[1];const fl=Math.hypot(fx,fy)||1;fx/=fl;fy/=fl;
  const d=[fx*.95,fy*.95,-.3],l=Math.hypot(d[0],d[1],d[2]),g=it.kind==='pistol'?.03:.22;
  const b=[hand.O[0]-d[0]/l*g,hand.O[1]-d[1]/l*g,hand.O[2]-d[2]/l*g];
  /* (Quarters) on its way up off the ground, from.s the share of the way his hand has come: it hangs from his hand from the
     moment he has it, at its middle where he took hold of it and at its grip by the end, and turns from how it lay to how he
     holds it. What lay between his palm and its middle as he took it is made up in the first quarter of the way. */
  if(from){
   const w=from.it,T=w.thing,D=w.dir&&T?w.dir:[Math.cos(w.angle||0),Math.sin(w.angle||0),0],s=from.s,k=s<.25?(1-s/.25)**2:0,at=(T?(T.l||.9)/2:.4)*(1-s)+g*s;
   const mid=[w.x,w.y,(w.z!=null?w.z:from.z)+(T?0:.035)];
   for(let q=0;q<3;q++)d[q]=D[q]*(1-s)+d[q]/l*s;
   const n=Math.hypot(d[0],d[1],d[2])||1;
   for(let q=0;q<3;q++)b[q]=hand.O[q]+(mid[q]-hand.O[q])*k-d[q]/n*at;
   put.gun(b,[d[0]/n,d[1]/n,d[2]/n||1e-6],it);return 1;
  }
  put.gun(b,[d[0]/l,d[1]/l,d[2]/l],it);return 1;
 }
 const F=R.F,L=R.L,U=R.U,c=R.chest;
 if(it.kind==='tube'||it.site==='tubeBack'){
  const o=[c[0]-F[0]*.2+L[0]*.22-U[0]*.5,c[1]-F[1]*.2+L[1]*.22-U[1]*.5,c[2]-F[2]*.2+L[2]*.22-U[2]*.5];
  const d=[-L[0]*.56-F[0]*.04+U[0]*.83,-L[1]*.56-F[1]*.04+U[1]*.83,-L[2]*.56-F[2]*.04+U[2]*.83],l=Math.hypot(d[0],d[1],d[2]);
  put.gun(o,[d[0]/l,d[1]/l,d[2]/l],it);return 1;
 }
 if(it.kind==='pistol')return 0;
 /* a second long gun on his back, crossed the other way from the first (EST): the butt up by his right shoulder */
 const b=[c[0]-F[0]*.22-L[0]*.15+U[0]*.08,c[1]-F[1]*.22-L[1]*.15+U[1]*.08,c[2]-F[2]*.22-L[2]*.15+U[2]*.08];
 const d=[L[0]*.3-U[0]*.95,L[1]*.3-U[1]*.95,L[2]*.3-U[2]*.95],l=Math.hypot(d[0],d[1],d[2]);
 put.gun(b,[d[0]/l,d[1]/l,d[2]/l],it);return 1;
}
/* His own guns are the renderer's (the one in his hands, the one on its sling or in its holster): never drawn twice. */
function hisOwn(u     ,it     ){
 const id=it.weaponId;if(id==null)return true;
 return id===u.weaponId||u.primaryWeapon&&id===u.primaryWeapon.weaponId||u.sidearm&&id===u.sidearm.weaponId;
}
const SITE_P=[0,0,0];
/* Everything S.kitOf lists, on the drawn body p (figure joints M). put = {seg(a, b, width, paint), gun(butt, dir, item)};
   o = {px: pixels per metre at him (the smallest-on-screen rule), act: the act's item and hand (actItem), from:
   'living'|'body'|'melee'}. Returns the items drawn. (Side on) o.front: how much farther his carrier's front (or his chest's,
   with none on) stands than the standard man's carrier's, m; it holds for the act drawn after him (drawAct). */
function drawMan(u     ,p     ,M     ,put     ,o     ){
 FRONT=o&&o.front||0;BACK=o&&o.back||0;
 /* (Where it hangs 7.208) his outfit's geometry (outfit.ts S.outfitGeom, kept on his dress by the drawing); none for the
    close-combat figure, whose trunk is its own */
 RF.G=o&&o.fit&&o.from!=='melee'?o.fit:null;RF.skin=!!(o&&o.skin);
 if(!on()||!u)return 0;
 const list=S.kitOf(u);if(!list||!list.length)return 0;
 /* (Speed 7.3, S.speedDraw: his frame is worked out when the first item big enough to draw needs it, not before; with every
    item under the smallest size, as on the whole map, it is not needed at all. frameOf writes only RF, which every user
    works out again for itself.) */
 const lazy=!!(S.speedDraw&&S.speedDraw.on);
 let R=lazy?null:frameOf(p,M,RF);const px=o&&o.px!=null?o.px:1e9,act=o&&o.act||null,ak=act&&act.item?act.item.kind:null;
 let n=0;stats.men++;
 /* (Fixes 6.7.6) where he was when this picture of him was made, and where its pelvis is (so that the picture kept of
    him can be known for this one): a reach into him from a man drawn before him next time moves it on by how far he
    has gone since (worldSite) */
 if(kr()&&!(o&&o.from==='melee')){const i=M.pelvis*3;let r=DRAWN.get(u.id);if(!r)DRAWN.set(u.id,r={x:0,y:0,px:0,py:0});r.x=u.x;r.y=u.y;r.px=p[i];r.py=p[i+1];}
 for(const it of list){
  const k=it.kind,st=it.state;
  if(lazy){const z=SIZE[k];if(z&&z*px<3){stats.small++;continue;}if(!R)R=frameOf(p,M,RF);}
  else if(SIZE[k]&&SIZE[k]*px<3){stats.small++;continue;}
  /* (Fixes 6.7.6) a bayonet fixed rides on the muzzle of the rifle the figure draws, its socket over the barrel; not in
     his hand. The close-combat figure draws its own. */
  if(k==='bayonet'&&st==='fixed'&&kr()){if(!(o&&o.from==='melee')&&it.site!=='back'&&M.muzzle!=null&&M.butt!=null)n+=onMuzzle(p,M,put);continue;}
  /* the figure's dress already has him in a pack (gl-world.js dressOf): the radio and charges ride on it */
  if(k==='pack'&&o&&o.pack)continue;
  if(GUN[k]){
   if(hisOwn(u,it))continue;
   if(st==='hand'){if(ak===k)continue;n+=gunAt(it,R,put,handFrame(p,M,R,it.site==='handL'?'L':'R'));continue;}
   n+=gunAt(it,R,put,null);continue;
  }
  if(MELEE[k]){
   /* in his hand, it is the figure's own object: only the empty scabbard or sheath stays at his side */
   if(k==='shield'){if(st!=='hand'&&siteOn(R,it.site||'back',SITE_P)){n+=parts(ON.shield,SITE_P,R.F,R.L,R.U,put,0);}continue;}
   const site=k==='sword'?'scabbard':'daggerHip';
   /* (kit.js lists a drawn sword's scabbard as its own entry, 'empty': drawn once, from that) */
   if(st==='hand'&&list.some((x     )=>x!==it&&x.kind===k&&x.site===site))continue;
   if(!siteOn(R,it.site&&it.site!=='handR'&&it.site!=='handL'?it.site:site,SITE_P))continue;
   n+=parts(k==='sword'?ON.scabbard:ON.sheathD,SITE_P,R.F,R.L,R.U,put,0);
   /* the hilt or handle out of it only while it is sheathed */
   if(st==='stowed')n+=parts(k==='sword'?ON.sword:ON.dagger,SITE_P,R.F,R.L,R.U,put,0);
   continue;
  }
  if(st==='hand'||it.site==='handR'||it.site==='handL'){
   if(ak===k)continue;
   /* the close-combat figure holds his knife, spade or fixed bayonet as its own object (melee-arms.js combatknife,
      etool, the rifle's bayonet), from body.js's grip: not a second one at the wrist */
   if(o&&o.from==='melee'&&FIG[k])continue;
   const H=handFrame(p,M,R,it.site==='handL'?'L':'R');if(IN[k]){parts(IN[k],H.O,H.F,H.L,H.U,put,0);n++;}
   continue;
  }
  /* the pack's inside is not drawn: a magazine there is a magazine he cannot get at in a hurry */
  if(k==='mag'&&it.site==='pack')continue;
  /* (Where it hangs 7.208) where his outfit puts it, when it does */
  if(R.G&&outfitOn()){const m=placedItem(u,it,k,st,R,put,px);if(m>=0){n+=m;continue;}}
  const shape=ON[k];if(!shape||!siteOn(R,it.site,SITE_P))continue;
  if(k==='radio'&&it.site==='handset'){const hk=it.id==='ptt'?'ptt':'handset';if(!(put.item&&put.item(hk,'',SITE_P,R.F,R.L,R.U,1)))n+=parts(ON[hk],SITE_P,R.F,R.L,R.U,put,0);else n++;continue;}
  /* several of one thing at one site stack down the pouch row (EST 7.5 cm apart); a second slot sits behind the first */
  const copies=k==='mag'?1:Math.max(1,Math.min(3,it.n|0||1)),sl=(it.slot|0)&&!/^magPouch/.test(it.site)?it.slot:0;
  if(sl)for(let c=0;c<3;c++)SITE_P[c]-=R.F[c]*.065*sl;
  /* (Carriers 7.179) as a solid where the drawing makes one (put.item: carrier-mesh.ts, near to), what of it is not built
     there as it was (a radio's whip); else a box of cloth (put.box), else its round segments. A magazine is a pouch on the
     row of pouches only (a magazine anywhere else is the magazine); full, its top over it; empty, its flap open. */
  const vr=k==='mag'?(st==='empty'||!(it.n>0)?'empty':'full'):'';
  const solid=!!put.item&&(k!=='mag'||/^magPouch/.test(it.site))&&put.item(k,vr,SITE_P,R.F,R.L,R.U,copies);
  if(solid){if(GEAR_REST[k])parts(GEAR_REST[k],SITE_P,R.F,R.L,R.U,put,0);}
  else{
   const bx=put.box&&BOX_ON[k]&&(k!=='mag'||/^magPouch/.test(it.site))?BOX_ON[k]:null;
   for(let c=0;c<copies;c++){
    if(bx){const dz=c*.075;for(let q=0;q<3;q++)SITE_P[q]-=R.U[q]*dz;put.box(SITE_P,R.F,R.L,R.U,bx,shape[0][7]);for(let q=0;q<3;q++)SITE_P[q]+=R.U[q]*dz;
     if(ON_REST[k].length)parts(ON_REST[k],SITE_P,R.F,R.L,R.U,put,dz);}
    else parts(shape,SITE_P,R.F,R.L,R.U,put,c*.075);
   }
  }
  n++;
  if(k==='mag'&&!solid){
   /* the magazine's top showing over a full pouch's flap, and an empty pouch's flap left open */
   if(st==='empty'||!(it.n>0))put.seg(add3(SITE_P,R,0,0,.045),add3b(SITE_P,R,.045,0,.072),.05,'pouch');
   else put.seg(add3(SITE_P,R,.004,0,.045),add3b(SITE_P,R,.004,0,.088),.028,'mag');
  }
  if(k==='radio'&&siteOn(R,'handset',SITE_P))parts(byPtt(u)?ON.ptt:ON.handset,SITE_P,R.F,R.L,R.U,put,0);
 }
 stats.items+=n;
 return n;
}
const RF     ={},A3=[0,0,0],B3=[0,0,0],DRAWN=new Map(),MZ0=[0,0,0],MZ1=[0,0,0];
/* the bayonet along the rifle's own line past the muzzle (EST: a 0.12 m handle back along the barrel, a 0.18 m blade) */
function onMuzzle(p     ,M     ,put     ){
 const b=M.butt*3,m=M.muzzle*3;let dx=p[m]-p[b],dy=p[m+1]-p[b+1],dz=p[m+2]-p[b+2];const l=Math.hypot(dx,dy,dz);
 if(!(l>1e-3))return 0;dx/=l;dy/=l;dz/=l;
 MZ0[0]=p[m]-dx*.12;MZ0[1]=p[m+1]-dy*.12;MZ0[2]=p[m+2]-dz*.12;MZ1[0]=p[m];MZ1[1]=p[m+1];MZ1[2]=p[m+2];
 put.seg(MZ0,MZ1,.026,'black');
 MZ0[0]=p[m]+dx*.18;MZ0[1]=p[m+1]+dy*.18;MZ0[2]=p[m+2]+dz*.18;
 put.seg(MZ1,MZ0,.02,'steel');
 return 1;
}
function add3(P     ,R     ,f     ,l     ,u     ){for(let k=0;k<3;k++)A3[k]=P[k]+R.F[k]*f+R.L[k]*l+R.U[k]*u;return A3;}
function add3b(P     ,R     ,f     ,l     ,u     ){for(let k=0;k<3;k++)B3[k]=P[k]+R.F[k]*f+R.L[k]*l+R.U[k]*u;return B3;}

/* ---- the act: which hand has the item, how far he is bent ------------------------------------------------------------ */
/* The 6.7.2 acts' places for the hands and the gun: a hand at one of these holds no kit item of its own. */
const BASE=new Set(['grip','hang','holsterLeg','holsterBelt','compress','eye','over','back','guard','side','well','pistolWell','handR','handL']);
const fromKit=(n     )=>typeof n==='string'&&!BASE.has(n);
const moves=(x     )=>Array.isArray(x)&&x[0]!==x[1];
function stepOf(u     ,H     ){const h=u&&u.hands;return H&&h&&h.steps?h.steps[H.i]||null:null;}
/* The hand the item is in: the step's own `hand` if it names one; else the hand that went to where the item was (a pouch,
   the ground, a body), and it keeps it through the steps that follow until the item is gone. */
function itemHand(steps     ,i     ){
 let h=null;
 for(let j=0;j<=i&&j<steps.length;j++){
  const s=steps[j];
  if(!s.item){h=null;continue;}
  if(s.hand==='R'||s.hand==='L'){h=s.hand;continue;}
  const r=Array.isArray(s.R)&&(fromKit(s.R[0])||fromKit(s.R[1])),l=Array.isArray(s.L)&&(fromKit(s.L[0])||fromKit(s.L[1]));
  if(r&&!l)h='R';else if(l&&!r)h='L';else if(h==null)h=moves(s.L)&&!moves(s.R)?'L':'R';
 }
 return h||'R';
}
/* {item, hand} for the act at the moment drawn, or null. handsPoseAt's item if it gives one, else the step's. */
function actItem(u     ,H     ){
 if(!H)return null;
 const st=stepOf(u,H),item=H.item!==undefined?H.item:st&&st.item;
 if(!item)return null;
 /* (7.40.1) a pose with no act behind it (a man carrying a thing between acts, handle.ts) names its hand, or has none */
 return{item,hand:H.hand||(u.hands&&u.hands.steps?itemHand(u.hands.steps,H.i):'R')};
}
/* (Quarters) What he is taking up off the ground, at the moment drawn. Until his hand has closed on it it lies where it lay
   ('on'), and from then on it is in his hand ('up') and not on the ground as well: the battle has it on the ground until the
   lift is over, and it was drawn in both places. */
function offGround(u     ,H     ){
 const h=u&&u.hands,a=h&&h.arg,it=a&&a.item;
 if(!H||!it||it.x==null||a.fromGun||h.took||!h.steps||h.act!=='pickup'&&h.act!=='mags')return null;
 const g=h.steps.findIndex((s     )=>s.ph===(h.act==='pickup'?'grip':'out'));
 return g<0||H.i<g?null:H.i===g?'on':'up';
}
/* How far he is bent (0 standing, .5 stooped, 1 on a knee): eased from the last step's to this step's over the step. A step
   the battle made carries its own start (stoop0) and S.handsPoseAt has eased it already: that is taken as it is. */
function stoopOf(u     ,H     ){
 if(!H)return 0;
 const h=u&&u.hands,st=stepOf(u,H);
 if(st&&st.stoop0!=null&&H.stoop!=null)return H.stoop>0?Math.min(1,H.stoop,kr()?capOf(u):1):0;
 const cur=st&&st.stoop!=null?st.stoop:H.stoop||0;
 const prev=h&&h.steps&&H.i>0&&h.steps[H.i-1]?h.steps[H.i-1].stoop||0:0;
 const s=H.s!=null?H.s:1,v=prev+(cur-prev)*s;
 return v>0?Math.min(1,v,kr()?capOf(u):1):0;
}
/* (Small things in the hand) Where the hands of an act go in the world, over the whole of it: { k: its deepest stoop, pts: [side, x, y, z] of each place }, for how far he folds over for it (ragdoll.ts
   foldFor); null for one that stays on him. The one answer all through the act, so that he goes down once */
function foldOf(u     ,H     ,ctx     ){
 const h=u&&u.hands;if(!H||!h||!h.steps)return null;
 let k=0;const pts       =[],cap=kr()?capOf(u):1;
 for(const st of h.steps)k=Math.max(k,Math.min(cap,Math.max(st.stoop||0,st.stoop0||0)));
 if(!(k>0))return null;
 for(const side of ['R','L']){
  const seen=new Set();
  for(const st of h.steps){const q=st[side];if(Array.isArray(q))for(const n of q)if(isWorld(n)&&!n.startsWith('at:'))seen.add(n);}
  for(const n of seen){const o=worldSite(n,side,null,null,null,ctx,[0,0,0]);if(o)pts.push([side,o[0],o[1],o[2]]);}
 }
 return pts.length?{k,pts}:null;
}
/* (Small things in the hand) His own trunk, bent to what his hands are at (grips.ts leanStep), for the pose (ragdoll.ts stoopPose): { a, b: rad ahead and to his right, w: his shoulders
   turned on his hips (rad, the right one ahead), x, y, z: how far his hips have gone, ahead, right and up (m) }, at the moment drawn; null: upright */
const BEND     ={a:0,b:0,w:0,x:0,y:0,z:0},BL=[0,0,0,0];
function bendOf(u     ){
 const G=u&&u.ownHands,L=G&&G.lean,GM=CinderSim.Simulation.gripsModel;if(!L||!GM||!GM.hipsOf)return null;
 const TW=window.CinderTween,k=TW&&TW.valid?TW.alpha:1;let n=0;for(let i=0;i<4;i++){BL[i]=G.lean0[i]+(L[i]-G.lean0[i])*k;n+=Math.abs(BL[i]);}if(n<.004)return null;
 const h=GM.hipsOf(G,BL);BEND.a=BL[0];BEND.b=BL[1];BEND.w=BL[3];BEND.x=h[0];BEND.y=h[1];BEND.z=h[2];return BEND;
}
/* (Fixes 6.7.6) How low the man his hands go to is: a man standing is reached standing (0), one crouched bent to (.5),
   one lying, down or dead knelt beside (1, the battle's own). The battle knelt him for every mate it treated. */
function capOf(u     ){
 const h=u&&u.hands,a=h&&h.arg;if(!a)return 1;
 const v=a.patientU||(a.give?a.to:a.from)||null;
 if(!v||v.dead||!v.alive||v.incapacitated||v.posture==='prone'||v.carried)return 1;
 return v.posture==='crouch'?.5:0;
}
/* The act's item in its hand. bare: the figure is drawing no gun of his (his own is on the ground), so a gun of his own
   kind coming up off the ground is this one's to draw. */
function drawAct(u     ,p     ,M     ,put     ,ai     ,bare     ){
 if(!ai||!ai.item)return 0;
 const R=frameOf(p,M,RF),H=handFrame(p,M,R,ai.hand),k=ai.item.kind;
 stats.acts++;
 if(GUN[k]){if(!bare&&ai.item.weaponId!=null&&ai.item.weaponId===u.weaponId)return 0;return gunAt(ai.item,R,put,H,ai.from);}
 /* (Ear kit 7.284) a pair of ear protection: held by its cup on this hand's side, the band up his forearm's way */
 if(k==='ears'){const gk=earG(ai.item),sd=ai.hand==='L'?-1:1,h=EAR_HOLD[gk]||0;
  for(let q=0;q<3;q++)EO[q]=H.O[q]+H.L[q]*sd*h;return earAt(gk,EO,H.F,H.L,H.U,put);}
 const sh=IN[k]||IN[k==='sword'?'dagger':'mag'],B=k==='handset'&&ai.hand==='L'?handsetAt(u,p,M,H):H;
 parts(sh,B.O,B.F,B.L,B.U,put,0);return 1;
}

/* ---- (Press to talk 7.415) the switch on his rifle --------------------------------------------------------------------
   A man whose headset has a second one (headset.ts talkKitOf) has it on the left of his fore-end, lying along the barrel, its near
   end just ahead of his thumb: 6.4 cm forward of the middle of his hand and 2.5 over the guard's foot, where the side of a
   guard is flat, and as far out as the guard is half as wide in his hand (pov-weapons.ts fore, foreW). Measured against the
   metal of 22 guns that is within 2 mm on 17; SWITCH_AT is how far out the side stands on the other five. A laser box that
   has the place already (an M249's) keeps it, and the switch is not drawn. fr: the gun's frame {O (its sight), F, R, U}. */
const SWITCH_AT     ={m4a1:.0285,gl40:.0287,m249:.0316,pkm:.0114,rpd:.0265};
const SWO=[0,0,0],SWN=[0,0,0];
function gunSwitch(u     ,fr     ,G     ,key     ,put     ){
 if(!on()||!u||!G||!G.fore||G.foreW==null||G.cls==='tube'||G.fam==='pistolX'||!put.item)return 0;
 const K=S&&S.talkKitOf?S.talkKitOf(u,null):null;if(!K||!K.rifle)return 0;
 const f=G.fore,out=SWITCH_AT[G.base||String(key).split('@')[0]]||G.foreW,x=f[0]+.064,y=(f[1]||0)-out-.008,z=f[2]+.052,q=G.seats&&G.seats.laser;
 if(q&&q.roll<-1&&u.fit&&u.fit.laser&&Math.abs(q.at[2]-z)<.047)return 0;
 for(let k=0;k<3;k++){SWO[k]=fr.O[k]+fr.F[k]*x+fr.R[k]*y+fr.U[k]*z;SWN[k]=-fr.R[k];}
 return put.item('pttGun','',SWO,SWN,fr.U,fr.F,1)?1:0;
}

/* ---- a hand to the ground, or into another man's pouch -------------------------------------------------------------- */
const isWorld=(n     )=>n==='ground'||typeof n==='string'&&(n.startsWith('body:')||n.startsWith('door:')||n.startsWith('at:'));
/* Two bones from the shoulder to the target, his own lengths kept, the elbow out and down (EST); past his reach, the hand
   goes as far as the arm does along the line. Writes the elbow and hand of p.
   (Press to talk 7.415) way: where his elbow goes, if not there (forward, out, up). share: how far he is into the reach: his
   elbow leaves where the pose has it as his hand does, and is back there when his hand is. */
const ELBOW=[-.3,.5,-.5];
function reachArm(p     ,M     ,side     ,T     ,R     ,way      ,share         ){
 const si=(side==='L'?M.shL:M.shR)*3,ei=(side==='L'?M.elL:M.elR)*3,hi=(side==='L'?M.hL:M.hR)*3;
 const a=Math.hypot(p[ei]-p[si],p[ei+1]-p[si+1],p[ei+2]-p[si+2]),b=Math.hypot(p[hi]-p[ei],p[hi+1]-p[ei+1],p[hi+2]-p[ei+2]);
 let dx=T[0]-p[si],dy=T[1]-p[si+1],dz=T[2]-p[si+2],d=Math.hypot(dx,dy,dz);
 if(!(d>1e-4)||!(a>0)||!(b>0))return false;
 const mx=a+b-1e-3;if(d>mx){const k=mx/d;dx*=k;dy*=k;dz*=k;d=mx;}
 const ux=dx/d,uy=dy/d,uz=dz/d,x=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-x*x)),sd=side==='L'?1:-1;
 const E=way||ELBOW;let px=R.U[0]*E[2]+R.L[0]*sd*E[1]+R.F[0]*E[0],py=R.U[1]*E[2]+R.L[1]*sd*E[1]+R.F[1]*E[0],pz=R.U[2]*E[2]+R.L[2]*sd*E[1]+R.F[2]*E[0];
 if(share!=null&&share<1){const w=share,k=(1-w)/a;px=px*w+(p[ei]-p[si])*k;py=py*w+(p[ei+1]-p[si+1])*k;pz=pz*w+(p[ei+2]-p[si+2])*k;}
 const dt=px*ux+py*uy+pz*uz;px-=ux*dt;py-=uy*dt;pz-=uz*dt;const pl=Math.hypot(px,py,pz)||1;px/=pl;py/=pl;pz/=pl;
 p[ei]=p[si]+ux*x+px*h;p[ei+1]=p[si+1]+uy*x+py*h;p[ei+2]=p[si+2]+uz*x+pz*h;
 p[hi]=p[si]+dx;p[hi+1]=p[si+1]+dy;p[hi+2]=p[si+2]+dz;
 return true;
}
/* Where a world site is now. ctx: {x, y, f (his facing), hAt(x,y), pose(id) -> {p, M} drawn last picture or null,
   unit(id), ground(item) -> {x,y,z} or null}. */
function worldSite(n     ,side     ,p     ,M     ,R     ,ctx     ,out     ){
 if(n==='ground'){
  /* where the item lies, if it is the one his hand is after and it is within his reach; else the ground in front of his
     feet on that hand's side (EST 0.36 m out, 0.12 m over) */
  const g=ctx.groundAt&&ctx.groundAt(side);
  if(g){out[0]=g.x;out[1]=g.y;out[2]=(g.z!=null?g.z:ctx.hAt(g.x,g.y))+.03;return out;}
  /* (Right-handed) (-s, c) is his right in this world (y runs south): the left hand's side is the other */
  const c=Math.cos(ctx.f),s=Math.sin(ctx.f),sd=side==='L'?-1:1,x=ctx.x+c*.36-s*sd*.12,y=ctx.y+s*.36+c*sd*.12;
  out[0]=x;out[1]=y;out[2]=ctx.hAt(x,y)+.04;return out;
 }
 /* (Quick word) a place pointed at ('at:x,y,z', word-of-command.ts): the hand at the length of his arm as it is drawn,
    so the reach out to it is a reach and the arm ends straight; (Each hand) aimed so that his fingertip (15 cm past the
    hand's joint) is over the place as his eye sees it, the eye 8 cm before his head's joint (pov-control.ts pointAt: a
    man pointing puts his fingertip on the line from his eye to the place). No such point: the line from his shoulder. */
 if(typeof n==='string'&&n.startsWith('at:')){
  const q=n.slice(3).split(','),si=(side==='L'?M.shL:M.shR)*3,ei=(side==='L'?M.elL:M.elR)*3,hi=(side==='L'?M.hL:M.hR)*3;
  const L=(Math.hypot(p[ei]-p[si],p[ei+1]-p[si+1],p[ei+2]-p[si+2])+Math.hypot(p[hi]-p[ei],p[hi+1]-p[ei+1],p[hi+2]-p[ei+2]))*.97;
  if(M.head!=null&&R&&R.F&&L>0){
   const hj=M.head*3,E0=p[hj]+R.F[0]*.08,E1=p[hj+1]+R.F[1]*.08,E2=p[hj+2]+R.F[2]*.08,Lf=L+.15;
   let ex=+q[0]-E0,ey=+q[1]-E1,ez=+q[2]-E2;const D=Math.hypot(ex,ey,ez);
   if(D>1e-3){ex/=D;ey/=D;ez/=D;
    const wx=E0-p[si],wy=E1-p[si+1],wz=E2-p[si+2],bb=ex*wx+ey*wy+ez*wz,cc=wx*wx+wy*wy+wz*wz-Lf*Lf,disc=bb*bb-cc;
    if(disc>=0){const t=Math.min(D,-bb+Math.sqrt(disc));
     if(t>0){const ax=E0+ex*t-p[si],ay=E1+ey*t-p[si+1],az=E2+ez*t-p[si+2],al=Math.hypot(ax,ay,az);
      if(al>.16){const k=Math.min(L,al-.15)/al;out[0]=p[si]+ax*k;out[1]=p[si+1]+ay*k;out[2]=p[si+2]+az*k;return out;}}}}
  }
  const dx=+q[0]-p[si],dy=+q[1]-p[si+1],dz=+q[2]-p[si+2],d=Math.hypot(dx,dy,dz);
  if(!(d>1e-3)||!(L>0))return null;
  out[0]=p[si]+dx/d*L;out[1]=p[si+1]+dy/d*L;out[2]=p[si+2]+dz/d*L;return out;
 }
 /* (By hand 7.37.9) a door's handle, where the leaf has it now (breach.js leafHandle) */
 if(typeof n==='string'&&n.startsWith('door:')){const q=n.split(':'),hd=ctx.door&&ctx.door(+q[1]);if(!hd)return null;out[0]=hd.x;out[1]=hd.y;out[2]=hd.z;return out;}
 if(typeof n==='string'&&n.startsWith('body:')){
  const q=n.split(':'),id=+q[1],site=q[2]||'magPouch2',b=ctx.pose&&ctx.pose(id),hand=site==='handR'||site==='handL';
  /* his hand, in a pass hand to hand (hands.js): where it is drawn, not a site on his body */
  if(b&&hand){const i=(site==='handL'?b.M.hL:b.M.hR)*3;out[0]=b.p[i];out[1]=b.p[i+1];out[2]=b.p[i+2];return moved(id,ctx,out,b);}
  /* a man lying on his face has his pouches under him: the hand goes in under his chest, at the ground */
  if(b){const R2=frameOf(b.p,b.M,RF2);RF2.G=b.G||null;if(siteOn(R2,site,out)){moved(id,ctx,out,b);out[2]=Math.max(out[2],ctx.hAt(out[0],out[1])+.05);return out;}}
  const v=ctx.unit&&ctx.unit(id);if(!v)return null;
  /* not drawn whole: his hand held out in front of him at the height a standing man passes at (EST 1.05 m; 0.7
     crouched, 0.25 prone); anything else, the ground beside where he lies */
  if(hand){const a=v.angle||0,x=v.x+Math.cos(a)*.35,y=v.y+Math.sin(a)*.35;
   out[0]=x;out[1]=y;out[2]=ctx.hAt(v.x,v.y)+(v.posture==='prone'?.25:v.posture==='crouch'?.7:1.05);return out;}
  out[0]=v.x;out[1]=v.y;out[2]=ctx.hAt(v.x,v.y)+.15;return out;
 }
 if(n==='handR'||n==='handL'){const i=(n==='handL'?M.hL:M.hR)*3;out[0]=p[i];out[1]=p[i+1];out[2]=p[i+2];return out;}
 /* (Small things in the hand) a hand at his side is where his arm hangs from the shoulder, on a man upright and on one who bends (ragdoll.ts freeHand, stoopPose). The table's place is on his hip, and
    goes round behind him as he bends: his hand hopped there as it set off for a crate */
 const FA=n==='side'&&(root       ).CinderRagdoll&&(root       ).CinderRagdoll.freeArm;
 if(FA){const si=(side==='L'?M.shL:M.shR)*3,ei=(side==='L'?M.elL:M.elR)*3,hi=(side==='L'?M.hL:M.hR)*3,l=Math.hypot(p[ei]-p[si],p[ei+1]-p[si+1],p[ei+2]-p[si+2])+Math.hypot(p[hi]-p[ei],p[hi+1]-p[ei+1],p[hi+2]-p[ei+2])-.004;
  const c=Math.cos(ctx.f),s=Math.sin(ctx.f),h=FA.hand,o=side==='L'?h[1]:-h[1];
  out[0]=p[si]+(c*h[0]+s*o)*l;out[1]=p[si+1]+(s*h[0]-c*o)*l;out[2]=Math.max(p[si+2]+h[2]*l,ctx.hAt(p[si],p[si+1])+.05);return out;}
 return siteOn(R,n,out);
}
const RF2     ={},WA=[0,0,0],WB=[0,0,0],WT=[0,0,0];
/* (Fixes 6.7.6) the kept picture of him moved on by how far he has gone since it was made (drawMan's record): drawn
   before him in the frame, a hand into his pouch or his hand went to where he was a frame ago */
function moved(id     ,ctx     ,out     ,b     ){
 if(!kr()||!b)return out;
 const k=DRAWN.get(id),v=ctx.unit&&ctx.unit(id),i=b.M.pelvis*3;
 /* only the picture that record was made with: another (a pose kept from longer ago, a figure posed elsewhere) is left */
 if(k&&v&&Math.abs(b.p[i]-k.px)<1e-4&&Math.abs(b.p[i+1]-k.py)<1e-4){out[0]+=v.x-k.x;out[1]+=v.y-k.y;}
 return out;
}
/* (Press to talk 7.415) HIS HAND AT HIS RADIO'S SWITCH, or at his handset on its clip. The pose puts it where the battle's table has
   the thing, on a trunk that stands straight; the thing itself is drawn on him as he leans, and his hand came out 4 cm inside
   his chest behind it, standing, and 9 over it, crouched. So over the reach his hand comes onto the thing as it is drawn, stays on
   it while he talks, and leaves it over the way back (s, the reach's own share). HAND_ON: the middle of his hand from the thing's
   middle, out from him, to his left and up (m): at a switch the pack is in his palm, his fingers' ends over its buttons. */
const HAND_ON     ={ptt:[.036,.02,-.022],handset:[.024,.006,0]};
function onRadio(u     ,p     ,M     ,H     ,R     ){
 const L=H.L;if(H.act!=='radio'||!Array.isArray(L))return 0;
 let n=0;const share=(at     )=>{const a=L[0]===at,b=L[1]===at,s=H.s!=null?H.s:1;return a&&b?1:b?s:a?1-s:0;},i=M.hL*3,w=share('handset');
 const kind=byPtt(u)?'ptt':'handset',pl=w>0&&R.G&&outfitOn()?S.outfitAt(R.G,'handset',kind,0):null;
 if(pl){
  const F=placeFrame(R,pl,IFC),o=HAND_ON[kind];
  for(let k=0;k<3;k++)WT[k]=p[i+k]+(F.O[k]+F.F[k]*o[0]+F.L[k]*o[1]+F.U[k]*o[2]-p[i+k])*w;
  if(reachArm(p,M,'L',WT,R,null,w))n++;
 }
 const e=share('ear'),q=e>0?earHold(u,p,M,R):null;
 if(q){
  for(let k=0;k<3;k++)WT[k]=p[i+k]+(q.O[k]-p[i+k])*e;
  if(reachArm(p,M,'L',WT,R,PHONE,e)){n++;q.w=e;q.x=p[i];q.y=p[i+1];q.z=p[i+2];AT_EAR.set(u,q);}
 }
 return n?1:0;
}
/* HIS HANDSET AT HIS EAR. His hand went to where his ear would be if he looked the way his chest does, and the handset stood along his
   forearm, so a man who had turned his head held it out behind it. It is laid on his head as that was last drawn (gl-world.ts
   headDrawn): the earpiece flat on the outside of his left ear (helmets.ts S.headShape), or tucked under the rim of a helmet that
   comes down over it, and the other end down past his cheek, clear of the snout, beside his lips; his hand is round the middle
   of it, his elbow forward and down (PHONE). It goes round with his head to his left only as far as his elbow folds (AWAY, rad off
   his chest): past that he looks away from it. LIPS: where that end comes, forward of his head's joint, out to his left and up
   (EST, m). Null for a head too far off to be drawn as a solid: his hand is where the pose has it. */
const LIPS=[.13,.083,-.15],PHONE=[.75,.25,-.55],AWAY=.6,AT_EAR=new WeakMap         ();
function earHold(u     ,p     ,M     ,R     ){
 const GL=root.CinderGL,D=GL&&GL.headDrawn&&M.head!=null?GL.headDrawn(u):null,Q=S.headShape;if(!D||!Q||performance.now()-D.t>1000)return null;
 const E=Q.ear,B=Q.B0,A=Q.RA,hel=S.helmetOf?S.helmetOf(u):null,HM=S.helmetModel;
 const out=A[1]*Math.sqrt(Math.max(0,1-((E.x-B[0])/A[0])**2-((E.z-B[2])/A[2])**2))+E.out*.8;
 const rim=hel&&HM&&HM.shellOf?HM.shellOf(hel.type,hel.k).rim(Math.PI/2):1,ear=[E.x,out,Math.min(E.z,rim-.034)];
 const way=[LIPS[0]-ear[0],LIPS[1]-ear[1],LIPS[2]-ear[2]],l=Math.hypot(way[0],way[1],way[2]),t=D.up;let f=D.fwd;
 const across=()=>[f[1]*t[2]-f[2]*t[1],f[2]*t[0]-f[0]*t[2],f[0]*t[1]-f[1]*t[0]],h=M.head*3;let left=across();
 const by=Math.atan2(f[0]*R.L[0]+f[1]*R.L[1]+f[2]*R.L[2],f[0]*R.F[0]+f[1]*R.F[1]+f[2]*R.F[2])-AWAY;
 if(by>0){const c=Math.cos(by),q=Math.sin(by);f=[f[0]*c-left[0]*q,f[1]*c-left[1]*q,f[2]*c-left[2]*q];left=across();}
 const dir=(v     ,k        )=>f[k]*v[0]+left[k]*v[1]+t[k]*v[2];
 const O=[0,0,0],L=[0,0,0],U=[0,0,0];                 // its caps stand 15 mm off the bar on its L side (IN.handset): that side to his head
 for(let k=0;k<3;k++){U[k]=-dir(way,k)/l;O[k]=p[h+k]+dir(ear,k)+left[k]*.045-U[k]*.095;L[k]=-left[k];}
 return{O,L,U,w:0,x:0,y:0,z:0};
}
/* how it lies in his hand now: turned from the way his hand has it to that, over the lift and the lowering */
function handsetAt(u     ,p     ,M     ,H     ){
 const q=AT_EAR.get(u),i=M.hL*3;if(!q||Math.hypot(p[i]-q.x,p[i+1]-q.y,p[i+2]-q.z)>.08)return H;      // (gl-world.ts handsLiving eases his hand there)
 const w=q.w,U=[0,0,0],F=[0,0,0],L=[0,0,0];let l=0,d=0;
 for(let k=0;k<3;k++){U[k]=H.U[k]*(1-w)+q.U[k]*w;l+=U[k]*U[k];}l=Math.sqrt(l)||1;for(let k=0;k<3;k++)U[k]/=l;
 for(let k=0;k<3;k++){L[k]=H.L[k]*(1-w)+q.L[k]*w;d+=L[k]*U[k];}l=0;for(let k=0;k<3;k++){L[k]-=U[k]*d;l+=L[k]*L[k];}l=Math.sqrt(l);if(!(l>1e-3))return H;
 for(let k=0;k<3;k++)L[k]/=l;
 F[0]=U[1]*L[2]-U[2]*L[1];F[1]=U[2]*L[0]-U[0]*L[2];F[2]=U[0]*L[1]-U[1]*L[0];             // (L is F x U: handFrame)
 return{O:H.O,F,L,U};
}
/* (Small things in the hand) HIS OWN HANDS GOING BACK TO HIS GUN. The battle has each at its own place, on its way to where he himself sees his gun; the figure has the gun by
   its own act (ragdoll.ts handsHold). So each goes from the one to the other over its reach, and is on the figure's gun from the moment it has it (hand-play.ts meets): drawn at
   the battle's place to the end, a hand was up to 40 cm off a pistol that came out of its holster by itself.
   And HIS GUN COMING BACK INTO HIS HOLD (hands.ts `bring`) out of his own hands, which had it held back to throw: it goes in the hand that has it, turning the shortest way from
   how it pointed there to how he holds it. (It was at his chest, and his hands far behind it.) PG: the pose's butt, muzzle and hands, before his arms were moved */
const PG     ={b:[0,0,0],m:[0,0,0],R:[0,0,0],L:[0,0,0]},BT=[0,0,0],BD=[0,0,0],BA=[0,0,0];
function keepHold(p     ,M     ){for(let k=0;k<3;k++){PG.b[k]=p[M.butt*3+k];PG.m[k]=p[M.muzzle*3+k];PG.R[k]=p[M.hR*3+k];PG.L[k]=p[M.hL*3+k];}}
function toHold(X     ,side     ,s        ){const q=PG[side];for(let k=0;k<3;k++)BT[k]=X.p[k]+(q[k]-X.p[k])*s;return BT;}
/* how much of that way a hand has done at t: 0 as the act begins, 1 from the moment it has the gun */
function onWay(h     ,side     ,t        ){const PM=CinderSim.Simulation.handPlayModel,m=PM&&PM.meets&&PM.meets(h);if(!m)return 0;const D=m[side]-h.T0,x=D>1e-4?Math.max(0,Math.min(1,(t-h.T0)/D)):1;return x*x*x*(10+x*(6*x-15));}
function broughtGun(p     ,M     ,B     ,from     ,f     ){
 const s=B.s,side=from.right||!from.left?'R':'L',h=(side==='L'?M.hL:M.hR)*3,o=PG[side],c=Math.cos(f),n=Math.sin(f),v=from.d;
 let dx=PG.m[0]-PG.b[0],dy=PG.m[1]-PG.b[1],dz=PG.m[2]-PG.b[2];const len=Math.hypot(dx,dy,dz);if(len<1e-4)return;dx/=len;dy/=len;dz/=len;
 const l=Math.hypot(v[0],v[1],v[2])||1,ax=(c*v[0]-n*v[1])/l,ay=(n*v[0]+c*v[1])/l,az=v[2]/l;                  // how it pointed when he thought better of it
 /* the turn left to go: about hold x that, by (1 - s) of the angle between them */
 let wx=dy*az-dz*ay,wy=dz*ax-dx*az,wz=dx*ay-dy*ax,w=Math.hypot(wx,wy,wz);const a=Math.atan2(w,dx*ax+dy*ay+dz*az)*(1-s);
 if(w<1e-6){wx=0;wy=0;wz=1;w=1;}wx/=w;wy/=w;wz/=w;
 const ca=Math.cos(a),sa=Math.sin(a),turn=(x        ,y        ,z        ,out     )=>{const q=(wx*x+wy*y+wz*z)*(1-ca);out[0]=x*ca+(wy*z-wz*y)*sa+wx*q;out[1]=y*ca+(wz*x-wx*z)*sa+wy*q;out[2]=z*ca+(wx*y-wy*x)*sa+wz*q;return out;};
 turn(dx*len,dy*len,dz*len,BD);turn(PG.b[0]-o[0],PG.b[1]-o[1],PG.b[2]-o[2],BA);
 for(let k=0;k<3;k++){p[M.butt*3+k]=p[h+k]+BA[k];p[M.muzzle*3+k]=p[h+k]+BA[k]+BD[k];}
}
/* (Small things in the hand) As he lifts a big thing and sets it down (handle.ts) the places his hands are told, at his belly or his side, are on the thing itself: they stay where they took hold
   of it. IDLE: where a hand is that is at nothing: for a man whose hands are his own, where the battle has them */
const ON_IT=new Set(['carry','carryL','hangT','shoulderT']),IDLE=new Set(['side','grip','eye','compress','guard']);
/* Each hand whose step goes to or from the ground or another man is put there on the drawn (stooped) body. */
function reachWorld(u     ,p     ,M     ,H     ,ctx     ){
 const G=u&&u.ownHands,taken=!!(G&&H&&S.handsTaken&&S.handsTaken(u)),it=H&&(H.act==='lift'||H.act==='put')&&ctx&&ctx.item&&ctx.item.kind==='thing';
 if(!H&&!G)return 0;
 let n=0;const R=frameOf(p,M,RF);RF.G=ctx&&ctx.fit||null;
 if(H)for(const side of ['R','L']){
  const pr=H[side];if(!Array.isArray(pr))continue;
  const n0=it&&ON_IT.has(pr[0])?'ground':pr[0],n1=it&&ON_IT.has(pr[1])?'ground':pr[1];if(!(isWorld(n0)||isWorld(n1)))continue;
  const X=taken?(side==='L'?G.L:G.R).p:null,rest=(n     ,o     )=>{if(!X||!IDLE.has(n))return worldSite(n,side,p,M,R,ctx,o);o[0]=X[0];o[1]=X[1];o[2]=X[2];return o;};
  const a=rest(n0,WA),b=a&&rest(n1,WB);if(!a||!b)continue;
  const s=H.s!=null?H.s:1,arc=.04*Math.sin(Math.PI*(H.k!=null?H.k:s));
  WT[0]=a[0]+(b[0]-a[0])*s;WT[1]=a[1]+(b[1]-a[1])*s;WT[2]=a[2]+(b[2]-a[2])*s+arc;
  if(reachArm(p,M,side,WT,R))n++;
 }
 if(H)n+=onRadio(u,p,M,H,R);
 /* (Each hand) his hands his own (grips.ts): a hand that holds, or reaches to take hold, drawn where the battle has it
    (seen from outside him: over his shoulder, or by anyone else's eye). One that is still on his gun, or back on it, goes with the gun (hands.ts gunWay) */
 const B=G&&ctx&&ctx.bring||null,from=B&&u.hands&&u.hands.arg&&u.hands.arg.from||null,way=!B&&G&&G.play&&G.play.home&&H&&u.hands?u.hands:null;if(B||way)keepHold(p,M);
 if(G)for(const side of ['R','L']){const X=side==='L'?G.L:G.R;if(G.play&&G.play[side]&&G.play[side].mode==='gun'||taken&&Array.isArray(H[side])&&!(IDLE.has(H[side][0])&&IDLE.has(H[side][1])))continue;if(X&&X.p&&(X.t||X.want||X.goal||G.play&&!G.jug)&&reachArm(p,M,side,B?toHold(X,side,B.s):way&&H.t!=null?toHold(X,side,onWay(way,side,H.t)):X.p,R))n++;}
 if(from&&from.d)broughtGun(p,M,B,from,ctx.f);
 stats.reaches+=n;
 return n;
}
/* The ids of men or bodies a hand is going into this picture (the renderer keeps their drawn joints for the next). */
function bodyIds(H     ,out     ){
 if(!H)return out;
 for(const side of ['R','L']){const pr=H[side];if(Array.isArray(pr))for(const n of pr)if(typeof n==='string'&&n.startsWith('body:'))out.add(+n.split(':')[1]);}
 return out;
}

/* ---- until kit.js: S.kitOf from today's fields ---------------------------------------------------------------------- */
/* What the battle already tracks, put at its site: the long gun where hands.js says it is, the pistol in its holster or
   hand, a magazine per pouch (u.magazines, the other gun's on its slot), grenades and smoke from the issue (grenades.js),
   an engineer's charges and spade, the radio a leader or scout carries (ai-net.js), the Hold's sword, dagger and shield
   (melee-steel.js). The rest of a soldier's fighting load (the aid kit, tourniquet, canteen, knife) is EST issue, drawn
   only: the battle does not count them until kit.js does. A person of the town carries what civ-arms gives him, in his
   pockets, so only his gun shows. kit.js's own S.kitOf loads first and wins. */
const W=S&&S.weaponProfiles||{};
const isPistolW=(w     ,id     )=>w==='PISTOL'||!!(W[id]&&W[id].pistol);
const isTubeW=(w     ,id     )=>w==='AT'||!!(W[id]&&W[id].magazine===1&&W[id].reload>=4);
function bladeOf(key     ){
 const O=S&&S.meleeObjects,r=O&&O[key];if(!r)return null;
 const L=r.phys&&r.phys.L||r.L||0;
 if(r.kind==='shield')return'shield';
 if(r.kind!=='blade'&&!/sword|messer|katana|gladius|dagger|rondel|knife/.test(key))return null;
 return L>.6?'sword':'dagger';
}
function fallbackKitOf(u     ){
 const out       =[];
 if(!u||u.vehicle||u.zombie||u.isRow)return out;
 const sec=u.activeSlot==='secondary',held=S.handsHeld?S.handsHeld(u):{long:sec?'back':'hand',pistol:sec?'hand':'holster'};
 const cur={weapon:u.weapon,weaponId:u.weaponId,magazines:u.magazines};
 const pri=sec?u.primaryWeapon:cur,sid=sec?cur:u.sidearm;
 const civ=!!(u.civilian||u.civ);
 let longMags=null,pisMags=null,longW=null;
 if(!u.noFirearm&&pri&&pri.weapon&&!isPistolW(pri.weapon,pri.weaponId)){
  const tube=isTubeW(pri.weapon,pri.weaponId);
  out.push({kind:tube?'tube':'long',site:held.long==='hand'?'handR':held.long==='back'?(tube?'tubeBack':'back'):'hang',n:pri===cur?u.rounds|0:pri.rounds|0,
   weaponId:pri.weaponId,state:held.long==='hand'?'hand':held.long==='back'?'slung':'hang'});
  if(!tube){longMags=pri.magazines;longW=pri.weapon;}
 }else if(!u.noFirearm&&pri&&pri.weapon)pisMags=pri.magazines;
 if(!u.noFirearm&&sid&&sid.weapon&&isPistolW(sid.weapon,sid.weaponId)){
  const hk=u.holster||sid.holster||(u.police?'duty3':civ?'open':'army2');
  out.push({kind:'pistol',site:held.pistol==='hand'?'handR':/army|leg|drop/.test(hk)?'holsterLeg':'holsterBelt',weaponId:sid.weaponId,state:held.pistol==='hand'?'hand':'stowed'});
  if(!pisMags)pisMags=sid.magazines;
 }
 if(!civ){
  if(longMags){
   const LD=S.ammunitionLoads||{},P=Math.max(1,Math.min(6,(LD[longW]||LD.RIFLE||{carried:6}).carried||6)),o0=Math.floor((6-P)/2);
   for(let i=0;i<P;i++){const m=longMags[i];out.push({kind:'mag',site:'magPouch'+(o0+i),slot:o0+i,n:m?m.rounds|0:0,size:m?m.size:0,weaponId:pri.weaponId,state:m?'stowed':'empty'});}
   for(let i=P;i<longMags.length;i++)out.push({kind:'mag',site:'pack',n:longMags[i].rounds|0,size:longMags[i].size,weaponId:pri.weaponId,state:'stowed'});
  }
  if(pisMags)for(let i=0;i<Math.min(2,pisMags.length);i++)out.push({kind:'mag',site:'pouchBelt',slot:i,n:pisMags[i].rounds|0,size:pisMags[i].size,weaponId:sid?sid.weaponId:null,state:'stowed'});
  if(!u.police&&!u.noFirearm){
   const G=u.grenadeLoad,frag=G?(G.FRAG||0)+(G.HE||0)+(G.FLASH||0):u.grenades|0,smoke=G?G.SMOKE||0:u.smokeCharges|0;
   if(frag>0)out.push({kind:'grenade',site:'grenadeL',n:Math.min(2,frag),state:'stowed'});
   if(frag>2)out.push({kind:'grenade',site:'grenadeR',n:Math.min(2,frag-2),state:'stowed'});
   if(smoke>0)out.push({kind:'smoke',site:'grenadeR',slot:frag>2?1:0,n:Math.min(2,smoke),state:'stowed'});
   const role=u.role||u.weapon,eng=role==='ENGINEER'||role==='BREACHER',med=role==='MEDIC',rad=!!u.radio;
   if(eng||med||rad||role==='SUPPLY')out.push({kind:'pack',site:'pack',n:1,state:'stowed'});
   if(rad)out.push({kind:'radio',site:'radio',n:1,state:'stowed'});
   if(eng){out.push({kind:'spade',site:'etool',n:1,state:'stowed'});if((u.charges|0)>0)out.push({kind:'charge',site:'pack',n:Math.min(2,u.charges|0),state:'stowed'});}
   out.push({kind:'ifak',site:'ifak',n:1,state:'stowed'},{kind:'tourniquet',site:'tq',n:1,state:'stowed'},
    {kind:'canteen',site:'canteen',n:1,state:'stowed'},{kind:'knife',site:'sheath',n:1,state:'stowed'});
  }else if(u.police){
   if(u.radio)out.push({kind:'radio',site:'handset',n:1,state:'stowed'});
   out.push({kind:'tourniquet',site:'tq',n:1,state:'stowed'});
  }
 }
 /* the Hold's and the yard's steel: the sword he fights with (or has in his left hand while the dagger is out), the dagger,
    the shield on his arm */
 const main=u._msLong||u.meleeObj,mk=main?bladeOf(main):null;
 if(mk==='sword')out.push({kind:'sword',site:'scabbard',n:1,state:'hand',weaponId:main});
 if(u.meleeSidearm&&bladeOf(u.meleeSidearm)){const d=u.meleeObj===u.meleeSidearm;out.push({kind:'dagger',site:d?'handR':'daggerHip',n:1,state:d?'hand':'stowed',weaponId:u.meleeSidearm});}
 if(u.meleeShield)out.push({kind:'shield',site:'handL',n:1,state:'hand',weaponId:u.meleeShield});
 return out;
}
if(S&&!S.kitOf)S.kitOf=fallbackKitOf;
if(S&&!S.groundItemsOf)S.groundItemsOf=(sim     )=>sim&&sim.groundItems||[];

/* ---- things on the ground ------------------------------------------------------------------------------------------- */
/* Each lying item as parts on the ground plane at its x, y and angle (a gun goes to the renderer's own drawWeapon). */
const GF=[0,0,0],GL=[0,0,0],GU=[0,0,1],GO=[0,0,0];
function drawGround(items     ,put     ,hAt     ,pxAt     ){
 let n=0;
 for(const it of items){
  if(!it||it.x==null)continue;
  /* (Harness 6.8) a piece of harness.js's is drawn by gl-world.js as the piece it is; only today's kit lying is drawn here */
  if(it.kind==='harness'&&it.piece&&it.piece.def)continue;
  /* (The range) a gun or a magazine that is a record of its own (guns.ts) is drawn as its own model (gl-range.js) */
  if(it.drawnBy)continue;
  const z=it.z!=null?it.z:hAt(it.x,it.y),px=pxAt?pxAt(it.x,it.y,z):1e9,k=it.kind,gk=k==='ears'?earG(it):null;
  if((SIZE[gk||k]||.1)*px<3)continue;
  const a=it.angle||0,c=Math.cos(a),s=Math.sin(a);
  /* lying flat: its own "up" along the ground at its angle, its front to the sky */
  GU[0]=c;GU[1]=s;GU[2]=0;GF[0]=0;GF[1]=0;GF[2]=1;GL[0]=-s;GL[1]=c;GL[2]=0;
  GO[0]=it.x;GO[1]=it.y;GO[2]=z+.025;
  /* (Heave) a gun that is a body (things.ts) lies as its body lies: from its butt along its own axis */
  if(GUN[k]&&it.dir&&it.thing){if(put.gun){const D=it.dir,h=(it.thing.l||.9)/2;put.gun([it.x-D[0]*h,it.y-D[1]*h,it.z-D[2]*h],[D[0],D[1],D[2]||1e-6],it);n++;}continue;}
  if(GUN[k]){if(put.gun){put.gun([it.x-c*.4,it.y-s*.4,z+.035],[c,s,0],it);n++;}continue;}
  /* (Ear kit 7.284) a pair lying on its side, its band along the angle it was put down at (ear-kit.ts S.earPairLay) */
  if(gk){GO[2]+=EAR_LIFT[gk]||0;n+=earAt(gk,GO,GF,GL,GU,put)?1:0;continue;}
  const sh=IN[k]||ON[k];if(!sh)continue;
  parts(sh,GO,GF,GL,GU,put,0);n++;
 }
 return n;
}

/* ---- first person: the act's item in his hand, low in front of the eye --------------------------------------------- */
/* cam {x,y,z,yaw,pitch}; lift 0..1 how far up into view (the gun goes down as it comes up). Only the cheap ones. */
const POVK     ={grenade:1,smoke:1,knife:1,tourniquet:1,bayonet:1,flare:1,handset:1,ears:1};
function drawPov(ai     ,cam     ,lift     ,put     ,at     ){
 if(!ai||!ai.item||!POVK[ai.item.kind])return 0;
 const cy=Math.cos(cam.yaw),sy=Math.sin(cam.yaw),cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch);
 const F=[cy*cp,sy*cp,sp],Rt=[-sy,cy,0],U=[-sp*cy,-sp*sy,cp],sd=ai.hand==='L'?-1:1,l=Math.max(0,Math.min(1,lift));
 /* (By hand 7.37.9) `at`: his hand where the battle's strokes have it (the world, pov-control.js handAt) */
 const O=at||[cam.x+F[0]*.34+Rt[0]*sd*.11+U[0]*(-.26+.12*l),cam.y+F[1]*.34+Rt[1]*sd*.11+U[1]*(-.26+.12*l),cam.z+F[2]*.34+Rt[2]*sd*.11+U[2]*(-.26+.12*l)];
 /* the fist round it, then the item up out of it, leaning toward the middle of the view */
 const Up=[U[0]*.8+F[0]*.4-Rt[0]*sd*.2,U[1]*.8+F[1]*.4-Rt[1]*sd*.2,U[2]*.8+F[2]*.4-Rt[2]*sd*.2],ul=Math.hypot(Up[0],Up[1],Up[2]);
 Up[0]/=ul;Up[1]/=ul;Up[2]/=ul;
 const Lf=[F[1]*Up[2]-F[2]*Up[1],F[2]*Up[0]-F[0]*Up[2],F[0]*Up[1]-F[1]*Up[0]];   // (Right-handed) its left, F x Up in this world
 put.seg([O[0]-Up[0]*.03,O[1]-Up[1]*.03,O[2]-Up[2]*.03],[O[0]+Up[0]*.02,O[1]+Up[1]*.02,O[2]+Up[2]*.02],.075,'glove');
 /* (Ear kit 7.284) a pair held by its cup on this hand's side, the other cup toward the middle of the view */
 if(ai.item.kind==='ears'){const gk=earG(ai.item),h=EAR_HOLD[gk]||0;for(let q=0;q<3;q++)EO[q]=O[q]+Lf[q]*sd*h;return 1+earAt(gk,EO,F,Lf,Up,put);}
 return 1+parts(IN[ai.item.kind],O,F,Lf,Up,put,0);
}

root.CinderKitDraw={version:1,on,SITES,siteOf,PAL,ON,IN,SIZE,stats,jointsRD,jointsMF,frameOf,siteOn,placeFrame,whipSwing,WHIP,HANG,hangPack,hangBob,hangTurn,packNow,hungState,drawMan,drawAct,gunSwitch,actItem,offGround,itemHand,
 stoopOf,foldOf,bendOf,reachWorld,reachArm,worldSite,bodyIds,drawGround,drawPov,fallbackKitOf,stepOf};
})(typeof globalThis!=='undefined'?globalThis:this);
