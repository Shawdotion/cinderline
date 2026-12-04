/* GENERATED from src/dmath.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Hybrid H0 — the deterministic maths kit, JavaScript half (HYBRID.md §5). Its Rust half is rust/dmath/src/lib.rs, line
   for line. Every twin of a core computes its transcendentals here (as D.exp, D.ln ...), never with Math's own, and
   the core computes them with the same algorithm in the same order, so the two give the same bits. hybrid.js compares
   the two halves in the player's browser at load (the kernel fuzz, HYBRID §7.2).

   Since Stage 2's M0 (6.2.1) THE SIMULATION ITSELF computes with it: every exp, log, log10, sin, cos, tan, atan,
   atan2, acos, cbrt and tanh a battle takes is CinderDMath's, not Math's (STAGE2-PLAN §5.1 item 12, the gate's
   harness/gate-math.cjs; UPDATE-LIVING-2.md). Chrome and Node differ in the last bit of 18 of 20 of Math's functions
   (UPDATE-FIRST-NIGHT-62.md §5.3), so one seed fought two battles, one in the page and one in the headless proofs;
   the kit gives one answer in every engine. It is Node 24's own bits for every function the simulation moved (the
   First Night release's probe of 200,000 inputs a function, and test-hybrid-dmath.cjs), so the move changed no
   headless battle: the proofs against the First Night release stayed SAME. pow stays on Math (the kit's is fdlibm's,
   within one ulp of V8's but not its bits), and so do hypot (V8's own, the same in every engine) and sqrt (IEEE 754).
   So it is loaded FIRST in index.html, before sim.js, and sim.js requires it under Node for the tests that load
   sim.js by name.

   Why it exists. A core in Rust and its twin in JavaScript must give the same answer to the last bit, or the battle
   digest with the core on is not the digest with it off, and every proof of a speed-up stops being a proof. + - * /
   and sqrt are IEEE 754 operations with one correctly rounded answer, in V8 and in WebAssembly alike. Math.exp, log,
   sin, cos, atan2 and pow are not: the standard leaves them "implementation-approximated", and V8 has changed its own
   more than once (its ieee754 port of fdlibm replaced an older table; Math.pow moved again in 2019). Math.hypot in V8 is
   Kahan-normalised, not sqrt(x*x+y*y) (6.0 rust study, work/rust/fpcheck.cjs: they differ in 41 % of cases).

   So every transcendental a core needs is written here once, from + - * / sqrt and fixed polynomials, in the order of
   operations of Sun's fdlibm (the algorithms V8 itself ports in src/base/ieee754.cc), with each constant given by its
   bits so the two halves cannot read a decimal differently. There is no fused multiply-add anywhere (JavaScript has
   none; Rust does not contract a*b+c without being told; wasm32 has no FMA outside relaxed-simd, which a core must not
   enable). Accuracy is fdlibm's: under one ulp for exp, ln, sin, cos and atan on their main ranges (test-hybrid-dmath.cjs
   measures it against V8's Math), so a core loses nothing a man could notice by using it.

   With them, what a core must not take from Rust's own f64 (HYBRID §5.4): jmin and jmax are Math.min and Math.max
   (NaN in, NaN out; -0 below +0), clamp is the game's Math.max(a, Math.min(b, v)), jsign is Math.sign (f64::signum
   gives 1 for +0), and livingDice is living.js's S.livingDice, the integer hash every packed row draws its dice from.
   batch(f, a, b, out) is the table the core exports as dm_batch, so the two halves can be compared function by
   function.

   The fdlibm notice, as its licence asks:
   ====================================================
   Copyright (C) 1993 by Sun Microsystems, Inc. All rights reserved.
   Developed at SunPro, a Sun Microsystems, Inc. business.
   Permission to use, copy, modify, and distribute this software is freely granted, provided that this notice
   is preserved.
   ====================================================

   Bits are read through a Float64Array and a Uint32Array over one buffer (little-endian, checked at load). */
(function(root,factory){
 const api=factory();
 root.CinderDMath=api;
 if(typeof module==='object'&&module&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const F=new Float64Array(1),U=new Uint32Array(F.buffer);
F[0]=1;if(U[1]!==0x3ff00000)throw new Error('dmath: this machine is not little-endian');
const hi=(x     )=>{F[0]=x;return U[1]|0;};
const lo=(x     )=>{F[0]=x;return U[0];};
const bits=(h     ,l     )=>{U[1]=h;U[0]=l;return F[0];};
const setHi=(x     ,h     )=>{F[0]=x;U[1]=h;return F[0];};

/* ---- constants, by their bits ------------------------------------------------------------------------------ */
const LN2_HI=bits(0x3fe62e42,0xfee00000),LN2_LO=bits(0x3dea39ef,0x35793c76),TWO54=bits(0x43500000,0);
const LG1=bits(0x3fe55555,0x55555593),LG2=bits(0x3fd99999,0x9997fa04),LG3=bits(0x3fd24924,0x94229359),
      LG4=bits(0x3fcc71c5,0x1d8e78af),LG5=bits(0x3fc74664,0x96cb03de),LG6=bits(0x3fc39a09,0xd078c69f),
      LG7=bits(0x3fc2f112,0xdf3e5244);
const IVLN10=bits(0x3fdbcb7b,0x1526e50e),LOG10_2HI=bits(0x3fd34413,0x509f6000),LOG10_2LO=bits(0x3d59fef3,0x11f12b36);
const O_THRESHOLD=bits(0x40862e42,0xfefa39ef),U_THRESHOLD=bits(0xc0874910,0xd52d3051),INVLN2=bits(0x3ff71547,0x652b82fe),
      TWOM1000=bits(0x01700000,0);
const P1=bits(0x3fc55555,0x5555553e),P2=bits(0xbf66c16c,0x16bebd93),P3=bits(0x3f11566a,0xaf25de2c),
      P4=bits(0xbebbbd41,0xc5d26bf1),P5=bits(0x3e663769,0x72bea4d0);
const S1=bits(0xbfc55555,0x55555549),S2=bits(0x3f811111,0x1110f8a6),S3=bits(0xbf2a01a0,0x19c161d5),
      S4=bits(0x3ec71de3,0x57b1fe7d),S5=bits(0xbe5ae5e6,0x8a2b9ceb),S6=bits(0x3de5d93a,0x5acfd57c);
const C1=bits(0x3fa55555,0x5555554c),C2=bits(0xbf56c16c,0x16c15177),C3=bits(0x3efa01a0,0x19cb1590),
      C4=bits(0xbe927e4f,0x809c52ad),C5=bits(0x3e21ee9e,0xbdb4b1c4),C6=bits(0xbda8fae9,0xbe8838d4);
const INVPIO2=bits(0x3fe45f30,0x6dc9c883),PIO2_1=bits(0x3ff921fb,0x54400000),PIO2_1T=bits(0x3dd0b461,0x1a626331),
      PIO2_2=bits(0x3dd0b461,0x1a600000),PIO2_2T=bits(0x3ba3198a,0x2e037073),PIO2_3=bits(0x3ba3198a,0x2e000000),
      PIO2_3T=bits(0x397b839a,0x252049c1);
const ATANHI=[bits(0x3fddac67,0x0561bb4f),bits(0x3fe921fb,0x54442d18),bits(0x3fef730b,0xd281f69b),bits(0x3ff921fb,0x54442d18)];
const ATANLO=[bits(0x3c7a2b7f,0x222f65e2),bits(0x3c81a626,0x33145c07),bits(0x3c700788,0x7af0cbbd),bits(0x3c91a626,0x33145c07)];
const AT=[bits(0x3fd55555,0x5555550d),bits(0xbfc99999,0x9998ebc4),bits(0x3fc24924,0x920083ff),bits(0xbfbc71c6,0xfe231671),
 bits(0x3fb745cd,0xc54c206e),bits(0xbfb3b0f2,0xaf749a6d),bits(0x3fb10d66,0xa0d03d51),bits(0xbfadde2d,0x52defd9a),
 bits(0x3fa97b4b,0x24760deb),bits(0xbfa2b444,0x2c6a6c2f),bits(0x3f90ad3a,0xe322da11)];
const PI=bits(0x400921fb,0x54442d18),PI_O_2=bits(0x3ff921fb,0x54442d18),PI_O_4=bits(0x3fe921fb,0x54442d18),
      PI_LO=bits(0x3ca1a626,0x33145c07);

/* ---- ln (fdlibm e_log.c) ------------------------------------------------------------------------------------- */
function ln(x     ){
 let hx=hi(x);const lx=lo(x);let k=0;
 if(hx<0x00100000){
  if(((hx&0x7fffffff)|lx)===0)return -Infinity;
  if(hx<0)return NaN;
  k-=54;x*=TWO54;hx=hi(x);
 }
 if(hx>=0x7ff00000)return x+x;
 k+=(hx>>20)-1023;
 hx&=0x000fffff;
 let i=(hx+0x95f64)&0x100000;
 x=setHi(x,hx|(i^0x3ff00000));
 k+=(i>>20);
 const f=x-1.0;
 if((0x000fffff&(2+hx))<3){
  if(f===0){if(k===0)return 0;const dk=k;return dk*LN2_HI+dk*LN2_LO;}
  const R=f*f*(0.5-0.33333333333333333*f);
  if(k===0)return f-R;
  const dk=k;return dk*LN2_HI-((R-dk*LN2_LO)-f);
 }
 const s=f/(2.0+f),dk=k,z=s*s;
 i=hx-0x6147a;
 const w=z*z,j=0x6b851-hx;
 const t1=w*(LG2+w*(LG4+w*LG6)),t2=z*(LG1+w*(LG3+w*(LG5+w*LG7)));
 i|=j;
 const R=t2+t1;
 if(i>0){
  const hfsq=0.5*f*f;
  if(k===0)return f-(hfsq-s*(hfsq+R));
  return dk*LN2_HI-((hfsq-(s*(hfsq+R)+dk*LN2_LO))-f);
 }
 if(k===0)return f-s*(f-R);
 return dk*LN2_HI-((s*(f-R)-dk*LN2_LO)-f);
}

/* ---- log10 (fdlibm e_log10.c) ------------------------------------------------------------------------------- */
function log10(x     ){
 let hx=hi(x);const lx=lo(x);let k=0;
 if(hx<0x00100000){
  if(((hx&0x7fffffff)|lx)===0)return -Infinity;
  if(hx<0)return NaN;
  k-=54;x*=TWO54;hx=hi(x);
 }
 if(hx>=0x7ff00000)return x+x;
 k+=(hx>>20)-1023;
 const i=(k>>>31);
 hx=(hx&0x000fffff)|((0x3ff-i)<<20);
 const y=k+i;
 x=setHi(x,hx);
 const z=y*LOG10_2LO+IVLN10*ln(x);
 return z+y*LOG10_2HI;
}

/* ---- exp (fdlibm e_exp.c) ------------------------------------------------------------------------------------ */
function exp(x     ){
 let hx=hi(x);const xsb=(hx>>>31)&1;hx&=0x7fffffff;
 let h=0,l=0,k=0;
 if(hx>=0x40862e42){
  if(hx>=0x7ff00000){if(((hx&0xfffff)|lo(x))!==0)return x+x;return xsb===0?x:0.0;}
  if(x>O_THRESHOLD)return Infinity;
  if(x<U_THRESHOLD)return 0;
 }
 if(hx>0x3fd62e42){
  if(hx<0x3ff0a2b2){
   if(xsb===0){h=x-LN2_HI;l=LN2_LO;k=1;}else{h=x+LN2_HI;l=-LN2_LO;k=-1;}
  }else{
   k=(INVLN2*x+(xsb===0?0.5:-0.5))|0;
   const t=k;h=x-t*LN2_HI;l=t*LN2_LO;
  }
  x=h-l;
 }else if(hx<0x3e300000){
  return 1.0+x;
 }else k=0;
 const t=x*x;
 const c=x-t*(P1+t*(P2+t*(P3+t*(P4+t*P5))));
 if(k===0)return 1.0-((x*c)/(c-2.0)-x);
 const y=1.0-((l-(x*c)/(2.0-c))-h);
 if(k>=-1021)return setHi(y,(hi(y)+(k<<20))|0);
 return setHi(y,(hi(y)+((k+1000)<<20))|0)*TWOM1000;
}

/* ---- sin, cos (fdlibm k_sin.c, k_cos.c, s_sin.c, s_cos.c; e_rem_pio2.c's medium path) --------------------------- */
function kSin(x     ,y     ,iy     ){
 const ix=hi(x)&0x7fffffff;
 if(ix<0x3e400000)return x;
 const z=x*x,v=z*x,r=S2+z*(S3+z*(S4+z*(S5+z*S6)));
 if(iy===0)return x+v*(S1+z*r);
 return x-((z*(0.5*y-v*r)-y)-v*S1);
}
function kCos(x     ,y     ){
 const ix=hi(x)&0x7fffffff;
 if(ix<0x3e400000)return 1.0;
 const z=x*x,r=z*(C1+z*(C2+z*(C3+z*(C4+z*(C5+z*C6)))));
 if(ix<0x3fd33333)return 1.0-(0.5*z-(z*r-x*y));
 const qx=ix>0x3fe90000?0.28125:bits(ix-0x00200000,0);
 const hz=0.5*z-qx,a=1.0-qx;
 return a-(hz-(z*r-x*y));
}
/* x reduced by the nearest multiple n of pi/2: R[0]+R[1] = x - n pi/2, returns n mod 4. fdlibm's medium path up to
   |x| = 2^20 pi/2 (e_rem_pio2.c's bound, 0x413921fb), and Payne and Hanek's reduction beyond it (remPio2Large, below),
   as V8 does.
   Until Stage 2's M0 the medium path ran on past its bound: still the same bits in both halves, but its first product
   n * pio2_1 is no longer exact once n passes 2^20, so sin(1.28e9) was out in the seventh digit and tan(1e300) was
   NaN. No core took angles that large; the simulation, which computes with the kit since M0, might (a phase times a
   clock, a hash of a seed), and V8 is exact there, so the kit is too. */
const R=[0,0];
function remPio2(x     ){
 const hx=hi(x),ix=hx&0x7fffffff;
 if(ix>0x413921fb)return remPio2Large(x,hx,ix);
 const t0=Math.abs(x);
 const fn=Math.floor(t0*INVPIO2+0.5);
 let r=t0-fn*PIO2_1,w=fn*PIO2_1T;
 const j=ix>>20;
 let y0=r-w;
 let i=j-((hi(y0)>>20)&0x7ff);
 if(i>16){
  let t=r;w=fn*PIO2_2;r=t-w;w=fn*PIO2_2T-((t-r)-w);y0=r-w;
  i=j-((hi(y0)>>20)&0x7ff);
  if(i>49){t=r;w=fn*PIO2_3;r=t-w;w=fn*PIO2_3T-((t-r)-w);y0=r-w;}
 }
 const y1=(r-y0)-w;
 const n4=fn-4*Math.floor(fn/4);
 if(hx<0){R[0]=-y0;R[1]=-y1;return (4-n4)&3;}
 R[0]=y0;R[1]=y1;return n4;
}
/* ---- the reduction of large arguments (fdlibm e_rem_pio2.c's last branch and k_rem_pio2.c at prec 2, as V8 ports
   them): x - n pi/2 for any finite |x| > 2^20 pi/2, to the last bit. |x| is cut into three 24-bit pieces (KX) at a
   scale 2^e0; each is multiplied by just the 24-bit pieces of 2/pi (IPIO2) that matter at that scale, the integer part
   mod 8 is n, and the fraction, carried as 24-bit integers (KIQ), is multiplied back by pi/2 in 24-bit pieces (PIO2T)
   and summed into R[0] + R[1]; when the fraction is too close to zero, more pieces of 2/pi are taken ("recompute").
   IPIO2 is 2/pi in 24-bit pieces and PIO2T is pi/2 in 24-bit pieces, each written out here as fdlibm has them, and
   both checked against 2/pi and pi/2 worked out from scratch by Machin's formula in BigInt arithmetic
   (design-work/stage2/i/m0/twooverpi.cjs): all 66 and all 8 agree. */
const IPIO2=[0xA2F983,0x6E4E44,0x1529FC,0x2757D1,0xF534DD,0xC0DB62,0x95993C,0x439041,0xFE5163,0xABDEBB,0xC561B7,0x246E3A,
 0x424DD2,0xE00649,0x2EEA09,0xD1921C,0xFE1DEB,0x1CB129,0xA73EE8,0x8235F5,0x2EBB44,0x84E99C,0x7026B4,0x5F7E41,0x3991D6,0x398353,
 0x39F49C,0x845F8B,0xBDF928,0x3B1FF8,0x97FFDE,0x05980F,0xEF2F11,0x8B5A0A,0x6D1F6D,0x367ECF,0x27CB09,0xB74F46,0x3F669E,0x5FEA2D,
 0x7527BA,0xC7EBE5,0xF17B3D,0x0739F7,0x8A5292,0xEA6BFB,0x5FB11F,0x8D5D08,0x560330,0x46FC7B,0x6BABF0,0xCFBC20,0x9AF436,0x1DA9E3,
 0x91615E,0xE61B08,0x659985,0x5F14A0,0x68408D,0xFFD880,0x4D7327,0x310606,0x1556CA,0x73A8C9,0x60E27B,0xC08C6B];
const PIO2T=[bits(0x3ff921fb,0x40000000),bits(0x3e74442d,0),bits(0x3cf84698,0x80000000),bits(0x3b78cc51,0x60000000),
 bits(0x39f01b83,0x80000000),bits(0x387a2520,0x40000000),bits(0x36e38222,0x80000000),bits(0x3569f31d,0)];
const TWO24=bits(0x41700000,0),TWON24=bits(0x3e700000,0);
const KX=new Float64Array(3),KF=new Float64Array(20),KQ=new Float64Array(20),KFQ=new Float64Array(20),KIQ=new Int32Array(20);
/* k_rem_pio2.c, prec 2 (jk = jp = 4): KX[0..nx-1] at scale 2^e0 in, R[0] + R[1] out, n mod 8 returned. Every value
   truncated to an integer here is positive and below 2^31, so Math.trunc and an Int32Array's store are C's casts. */
function kRemPio2(nx     ,e0     ){
 const jk=4,jp=4,jx=nx-1;
 let jv=((e0-3)/24)|0;if(jv<0)jv=0;
 let q0=e0-24*(jv+1);
 let i,j,k,z,fw,n,ih,carry;
 j=jv-jx;const m=jx+jk;
 for(i=0;i<=m;i++,j++)KF[i]=j<0?0:IPIO2[j];
 for(i=0;i<=jk;i++){fw=0;for(j=0;j<=jx;j++)fw+=KX[j]*KF[jx+i-j];KQ[i]=fw;}
 let jz=jk;
 for(;;){
  for(i=0,j=jz,z=KQ[jz];j>0;i++,j--){fw=Math.trunc(TWON24*z);KIQ[i]=Math.trunc(z-TWO24*fw);z=KQ[j-1]+fw;}
  z=scalbn(z,q0);
  z-=8.0*Math.floor(z*0.125);
  n=Math.trunc(z);
  z-=n;
  ih=0;
  if(q0>0){i=KIQ[jz-1]>>(24-q0);n+=i;KIQ[jz-1]-=i<<(24-q0);ih=KIQ[jz-1]>>(23-q0);}
  else if(q0===0)ih=KIQ[jz-1]>>23;
  else if(z>=0.5)ih=2;
  if(ih>0){
   n+=1;carry=0;
   for(i=0;i<jz;i++){j=KIQ[i];if(carry===0){if(j!==0){carry=1;KIQ[i]=0x1000000-j;}}else KIQ[i]=0xffffff-j;}
   if(q0>0){if(q0===1)KIQ[jz-1]&=0x7fffff;else if(q0===2)KIQ[jz-1]&=0x3fffff;}
   if(ih===2){z=1.0-z;if(carry!==0)z-=scalbn(1.0,q0);}
  }
  if(z===0){
   j=0;for(i=jz-1;i>=jk;i--)j|=KIQ[i];
   if(j===0){
    for(k=1;jk>=k&&KIQ[jk-k]===0;k++){}
    for(i=jz+1;i<=jz+k;i++){KF[jx+i]=IPIO2[jv+i];fw=0;for(j=0;j<=jx;j++)fw+=KX[j]*KF[jx+i-j];KQ[i]=fw;}
    jz+=k;continue;
   }
  }
  break;
 }
 if(z===0){jz-=1;q0-=24;while(KIQ[jz]===0){jz--;q0-=24;}}
 else{
  z=scalbn(z,-q0);
  if(z>=TWO24){fw=Math.trunc(TWON24*z);KIQ[jz]=Math.trunc(z-TWO24*fw);jz+=1;q0+=24;KIQ[jz]=fw;}
  else KIQ[jz]=Math.trunc(z);
 }
 fw=scalbn(1.0,q0);
 for(i=jz;i>=0;i--){KQ[i]=fw*KIQ[i];fw*=TWON24;}
 for(i=jz;i>=0;i--){fw=0;for(k=0;k<=jp&&k<=jz-i;k++)fw+=PIO2T[k]*KQ[i+k];KFQ[jz-i]=fw;}
 fw=0;for(i=jz;i>=0;i--)fw+=KFQ[i];
 R[0]=ih===0?fw:-fw;
 fw=KFQ[0]-fw;
 for(i=1;i<=jz;i++)fw+=KFQ[i];
 R[1]=ih===0?fw:-fw;
 return n&7;
}
/* e_rem_pio2.c's last branch: z = |x| scaled to [2^23, 2^24) by its exponent (e0 = ilogb(x) - 23), cut into 24-bit
   pieces, trailing zero pieces dropped. */
function remPio2Large(x     ,hx     ,ix     ){
 const e0=(ix>>20)-1046;
 let z=bits((ix-(e0<<20))>>>0,lo(x));
 for(let i=0;i<2;i++){KX[i]=Math.trunc(z);z=(z-KX[i])*TWO24;}
 KX[2]=z;
 let nx=3;while(KX[nx-1]===0)nx--;
 const n=kRemPio2(nx,e0);
 if(hx<0){R[0]=-R[0];R[1]=-R[1];return (-n)&3;}
 return n&3;
}
function sin(x     ){
 const ix=hi(x)&0x7fffffff;
 if(ix<=0x3fe921fb)return kSin(x,0,0);
 if(ix>=0x7ff00000)return x-x;
 const n=remPio2(x);
 switch(n){
  case 0:return kSin(R[0],R[1],1);
  case 1:return kCos(R[0],R[1]);
  case 2:return -kSin(R[0],R[1],1);
  default:return -kCos(R[0],R[1]);
 }
}
function cos(x     ){
 const ix=hi(x)&0x7fffffff;
 if(ix<=0x3fe921fb)return kCos(x,0);
 if(ix>=0x7ff00000)return x-x;
 const n=remPio2(x);
 switch(n){
  case 0:return kCos(R[0],R[1]);
  case 1:return -kSin(R[0],R[1],1);
  case 2:return -kCos(R[0],R[1]);
  default:return kSin(R[0],R[1],1);
 }
}

/* ---- atan, atan2 (fdlibm s_atan.c, e_atan2.c) -------------------------------------------------------------- */
function atan(x     ){
 const hx=hi(x),ix=hx&0x7fffffff;let id;
 if(ix>=0x44100000){
  if(ix>0x7ff00000||(ix===0x7ff00000&&lo(x)!==0))return x+x;
  return hx>0?ATANHI[3]+ATANLO[3]:-ATANHI[3]-ATANLO[3];
 }
 if(ix<0x3fdc0000){
  if(ix<0x3e200000)return x;
  id=-1;
 }else{
  x=Math.abs(x);
  if(ix<0x3ff30000){
   if(ix<0x3fe60000){id=0;x=(2.0*x-1.0)/(2.0+x);}
   else{id=1;x=(x-1.0)/(x+1.0);}
  }else{
   if(ix<0x40038000){id=2;x=(x-1.5)/(1.0+1.5*x);}
   else{id=3;x=-1.0/x;}
  }
 }
 const z=x*x,w=z*z;
 const s1=z*(AT[0]+w*(AT[2]+w*(AT[4]+w*(AT[6]+w*(AT[8]+w*AT[10])))));
 const s2=w*(AT[1]+w*(AT[3]+w*(AT[5]+w*(AT[7]+w*AT[9]))));
 if(id<0)return x-x*(s1+s2);
 const zz=ATANHI[id]-((x*(s1+s2)-ATANLO[id])-x);
 return hx<0?-zz:zz;
}
function atan2(y     ,x     ){
 if(x!==x||y!==y)return x+y;
 const hx=hi(x),ix=hx&0x7fffffff,lx=lo(x),hy=hi(y),iy=hy&0x7fffffff,ly=lo(y);
 if(hx===0x3ff00000&&lx===0)return atan(y);
 const m=((hy>>>31)&1)|((hx>>>30)&2);
 if((iy|ly)===0){
  if(m<2)return y;
  return m===2?PI:-PI;
 }
 if((ix|lx)===0)return hy<0?-PI_O_2:PI_O_2;
 if(ix===0x7ff00000){
  if(iy===0x7ff00000)return m===0?PI_O_4:m===1?-PI_O_4:m===2?3.0*PI_O_4:-3.0*PI_O_4;
  return m===0?0.0:m===1?-0.0:m===2?PI:-PI;
 }
 if(iy===0x7ff00000)return hy<0?-PI_O_2:PI_O_2;
 const k=(iy-ix)>>20;
 let z;
 if(k>60)z=PI_O_2+0.5*PI_LO;
 else if(hx<0&&k<-60)z=0.0;
 else z=atan(Math.abs(y/x));
 switch(m){
  case 0:return z;
  case 1:return -z;
  case 2:return PI-(z-PI_LO);
  default:return (z-PI_LO)-PI;
 }
}

/* ---- the rest ------------------------------------------------------------------------------------------------ */
/* x^y: fdlibm e_pow.c, whole (log2 of x in double-double, y split, 2^z by the exp kernel). */
const BP=[1.0,1.5],DP_H=[0.0,bits(0x3fe2b803,0x40000000)],DP_L=[0.0,bits(0x3e4cfdeb,0x43cfd006)],TWO53=bits(0x43400000,0);
const L1=bits(0x3fe33333,0x33333303),L2=bits(0x3fdb6db6,0xdb6fabff),L3=bits(0x3fd55555,0x518f264d),L4=bits(0x3fd17460,0xa91d4101),
      L5=bits(0x3fcd864a,0x93c9db65),L6=bits(0x3fca7e28,0x4a454eef);
const PLG2=bits(0x3fe62e42,0xfefa39ef),PLG2_H=bits(0x3fe62e43,0),PLG2_L=bits(0xbe205c61,0x0ca86c39),OVT=8.0085662595372944372e-17,
      CP=bits(0x3feec709,0xdc3a03fd),CP_H=bits(0x3feec709,0xe0000000),CP_L=bits(0xbe3e2fe0,0x145b01f5),
      IVLN2=bits(0x3ff71547,0x652b82fe),IVLN2_H=bits(0x3ff71547,0x60000000),IVLN2_L=bits(0x3e54ae0b,0xf85ddf44);
const HUGE=1.0e300,TINY=1.0e-300;
const setLo0=(x     )=>{F[0]=x;U[0]=0;return F[0];};
function scalbn(x     ,n     ){
 /* x * 2^n by exact powers of two (the result is subnormal only here, where it rounds once) */
 while(n>1000){x*=bits(0x7e700000,0);n-=1000;}
 while(n<-1000){x*=TWOM1000;n+=1000;}
 return x*bits((n+1023)<<20,0);
}
function pow(x     ,y     ){
 const hx=hi(x),lx=lo(x),hy=hi(y),ly=lo(y);
 let ix=hx&0x7fffffff;const iy=hy&0x7fffffff;
 if((iy|ly)===0)return 1.0;
 if(ix>0x7ff00000||(ix===0x7ff00000&&lx!==0)||iy>0x7ff00000||(iy===0x7ff00000&&ly!==0))return x+y;
 let yisint=0,k,j;
 if(hx<0){
  if(iy>=0x43400000)yisint=2;
  else if(iy>=0x3ff00000){
   k=(iy>>20)-0x3ff;
   if(k>20){j=ly>>>(52-k);if(((j<<(52-k))>>>0)===ly)yisint=2-(j&1);}
   else if(ly===0){j=iy>>(20-k);if((j<<(20-k))===iy)yisint=2-(j&1);}
  }
 }
 if(ly===0){
  if(iy===0x7ff00000){
   if(((ix-0x3ff00000)|lx)===0)return y-y;
   else if(ix>=0x3ff00000)return hy>=0?y:0.0;
   else return hy<0?-y:0.0;
  }
  if(iy===0x3ff00000){if(hy<0)return 1.0/x;return x;}
  if(hy===0x40000000)return x*x;
  if(hy===0x3fe00000){if(hx>=0)return Math.sqrt(x);}
 }
 let ax=Math.abs(x);
 if(lx===0){
  if(ix===0x7ff00000||ix===0||ix===0x3ff00000){
   let z=ax;
   if(hy<0)z=1.0/z;
   if(hx<0){
    if(((ix-0x3ff00000)|yisint)===0)z=(z-z)/(z-z);
    else if(yisint===1)z=-z;
   }
   return z;
  }
 }
 let n=(hx>>31)+1;
 if((n|yisint)===0)return (x-x)/(x-x);
 let s=1.0;
 if((n|(yisint-1))===0)s=-1.0;
 let t1,t2,t,u,v,w;
 if(iy>0x41e00000){
  if(iy>0x43f00000){
   if(ix<=0x3fefffff)return hy<0?HUGE*HUGE:TINY*TINY;
   if(ix>=0x3ff00000)return hy>0?HUGE*HUGE:TINY*TINY;
  }
  if(ix<0x3fefffff)return hy<0?s*HUGE*HUGE:s*TINY*TINY;
  if(ix>0x3ff00000)return hy>0?s*HUGE*HUGE:s*TINY*TINY;
  t=ax-1.0;
  w=(t*t)*(0.5-t*(0.3333333333333333333333-t*0.25));
  u=IVLN2_H*t;
  v=t*IVLN2_L-w*IVLN2;
  t1=setLo0(u+v);
  t2=v-(t1-u);
 }else{
  n=0;
  if(ix<0x00100000){ax*=TWO53;n-=53;ix=hi(ax);}
  n+=(ix>>20)-0x3ff;
  j=ix&0x000fffff;
  ix=j|0x3ff00000;
  if(j<=0x3988e)k=0;
  else if(j<0xbb67a)k=1;
  else{k=0;n+=1;ix-=0x00100000;}
  ax=setHi(ax,ix);
  u=ax-BP[k];
  v=1.0/(ax+BP[k]);
  const ss=u*v;
  const s_h=setLo0(ss);
  let t_h=bits(((ix>>1)|0x20000000)+0x00080000+(k<<18),0);
  let t_l=ax-(t_h-BP[k]);
  const s_l=v*((u-s_h*t_h)-s_h*t_l);
  let s2=ss*ss;
  let r=s2*s2*(L1+s2*(L2+s2*(L3+s2*(L4+s2*(L5+s2*L6)))));
  r+=s_l*(s_h+ss);
  s2=s_h*s_h;
  t_h=setLo0(3.0+s2+r);
  t_l=r-((t_h-3.0)-s2);
  u=s_h*t_h;
  v=s_l*t_h+t_l*ss;
  const p_h=setLo0(u+v);
  const p_l=v-(p_h-u);
  const z_h=CP_H*p_h;
  const z_l=CP_L*p_h+p_l*CP+DP_L[k];
  t=n;
  t1=setLo0(((z_h+z_l)+DP_H[k])+t);
  t2=z_l-(((t1-t)-DP_H[k])-z_h);
 }
 const y1=setLo0(y);
 let p_l=(y-y1)*t1+y*t2;
 let p_h=y1*t1;
 let z=p_l+p_h;
 j=hi(z);let i=lo(z)|0;
 if(j>=0x40900000){
  if(((j-0x40900000)|i)!==0)return s*HUGE*HUGE;
  if(p_l+OVT>z-p_h)return s*HUGE*HUGE;
 }else if((j&0x7fffffff)>=0x4090cc00){
  if(((j-0xc090cc00)|i)!==0)return s*TINY*TINY;
  if(p_l<=z-p_h)return s*TINY*TINY;
 }
 i=j&0x7fffffff;
 k=(i>>20)-0x3ff;
 n=0;
 if(i>0x3fe00000){
  n=j+(0x00100000>>(k+1));
  k=((n&0x7fffffff)>>20)-0x3ff;
  t=bits(n&~(0x000fffff>>k),0);
  n=((n&0x000fffff)|0x00100000)>>(20-k);
  if(j<0)n=-n;
  p_h-=t;
 }
 t=setLo0(p_l+p_h);
 u=t*PLG2_H;
 v=(p_l-(t-p_h))*PLG2+t*PLG2_L;
 z=u+v;
 w=v-(z-u);
 t=z*z;
 t1=z-t*(P1+t*(P2+t*(P3+t*(P4+t*P5))));
 const r=(z*t1)/(t1-2.0)-(w+z*w);
 z=1.0-(r-z);
 j=hi(z);
 j=(j+(n<<20))|0;
 if((j>>20)<=0)z=scalbn(z,n);
 else z=setHi(z,j);
 return s*z;
}
/* ---- tan, acos, cbrt, expm1, tanh (Stage 2's M0) ----------------------------------------------------------------
   The transcendentals the simulation calls that H0's kit lacked (tan at 4 sites, acos 1, cbrt 5, tanh 1; and expm1,
   which tanh needs), each a port of the routine V8 itself ports in src/base/ieee754.cc, so that the bits are Node's:
   fdlibm's k_tan.c and s_tan.c (on the kit's own reduction, remPio2), e_acos.c, s_expm1.c and s_tanh.c, and FreeBSD
   msun's s_cbrt.c (Sun's code, under the notice above). Over the First Night release's probe (200,000 inputs a
   function, hashed as bits in Node 24.1 and Chrome 152) and 200,000 more across twenty-four decades and the edges,
   each gives Node's bits (design-work/stage2/i/m0/kit-check.cjs). The gate's trial found tan(1e300) the one input
   that did not: it was past the medium reduction, which is why remPio2 now reduces large arguments as V8 does; sin,
   cos and tan then give Node's bits on 441,731 inputs at every scale up to 2^1023 (m0/trig-large.cjs). */
const TT=[bits(0x3fd55555,0x55555563),bits(0x3fc11111,0x1110fe7a),bits(0x3faba1ba,0x1bb341fe),bits(0x3f9664f4,0x8406d637),
 bits(0x3f8226e3,0xe96e8493),bits(0x3f6d6d22,0xc9560328),bits(0x3f57dbc8,0xfee08315),bits(0x3f4344d8,0xf2f26501),
 bits(0x3f3026f7,0x1a8d1068),bits(0x3f147e88,0xa03792a6),bits(0x3f12b80f,0x32f0a7e9),bits(0xbef375cb,0xdb605373),
 bits(0x3efb2a70,0x74bf7ad4)];
const PIO4=bits(0x3fe921fb,0x54442d18),PIO4LO=bits(0x3c81a626,0x33145c07);
/* tan on [-pi/4, pi/4] (fdlibm k_tan.c): x + y the reduced argument, iy 1 for tan and -1 for -1/tan. Below 2^-28
   fdlibm's `(int)x == 0` (there only to raise inexact) is always true, so it is left out, here and in the Rust half. */
function kTan(x     ,y     ,iy     ){
 const hx=hi(x),ix=hx&0x7fffffff;
 if(ix<0x3e300000){
  const low=lo(x);
  if(((ix|low)|(iy+1))===0)return 1/Math.abs(x);
  if(iy===1)return x;
  const w=x+y,z=setLo0(w),v=y-(z-x),a=-1/w,t=setLo0(a),s=1+t*z;
  return t+a*(s+t*v);
 }
 if(ix>=0x3fe59428){
  if(hx<0){x=-x;y=-y;}
  const z=PIO4-x,w=PIO4LO-y;x=z+w;y=0.0;
 }
 let z=x*x,w=z*z;
 let r=TT[1]+w*(TT[3]+w*(TT[5]+w*(TT[7]+w*(TT[9]+w*TT[11]))));
 let v=z*(TT[2]+w*(TT[4]+w*(TT[6]+w*(TT[8]+w*(TT[10]+w*TT[12])))));
 let s=z*x;
 r=y+z*(s*(r+v)+y);
 r+=TT[0]*s;
 w=x+r;
 if(ix>=0x3fe59428){
  v=iy;
  return (1-((hx>>30)&2))*(v-2.0*(x-(w*w/(w+v)-r)));
 }
 if(iy===1)return w;
 z=setLo0(w);v=r-(z-x);const a=-1.0/w,t=setLo0(a);s=1.0+t*z;
 return t+a*(s+t*v);
}
/* tan x (fdlibm s_tan.c). */
function tan(x     ){
 const ix=hi(x)&0x7fffffff;
 if(ix<=0x3fe921fb)return kTan(x,0,1);
 if(ix>=0x7ff00000)return x-x;
 const n=remPio2(x);
 return kTan(R[0],R[1],1-((n&1)<<1));
}
/* acos x (fdlibm e_acos.c). */
const PIO2_HI=bits(0x3ff921fb,0x54442d18),PIO2_LO=bits(0x3c91a626,0x33145c07),
 PS0=bits(0x3fc55555,0x55555555),PS1=bits(0xbfd4d612,0x03eb6f7d),PS2=bits(0x3fc9c155,0x0e884455),PS3=bits(0xbfa48228,0xb5688f3b),
 PS4=bits(0x3f49efe0,0x7501b288),PS5=bits(0x3f023de1,0x0dfdf709),QS1=bits(0xc0033a27,0x1c8a2d4b),QS2=bits(0x40002ae5,0x9c598ac8),
 QS3=bits(0xbfe6066c,0x1b8d0159),QS4=bits(0x3fb3b8c5,0xb12e9282);
function acos(x     ){
 const hx=hi(x),ix=hx&0x7fffffff;
 if(ix>=0x3ff00000){
  if(((ix-0x3ff00000)|lo(x))===0){if(hx>0)return 0.0;return PI+2.0*PIO2_LO;}
  return (x-x)/(x-x);
 }
 if(ix<0x3fe00000){
  if(ix<=0x3c600000)return PIO2_HI+PIO2_LO;
  const z=x*x,p=z*(PS0+z*(PS1+z*(PS2+z*(PS3+z*(PS4+z*PS5))))),q=1.0+z*(QS1+z*(QS2+z*(QS3+z*QS4))),r=p/q;
  return PIO2_HI-(x-(PIO2_LO-x*r));
 }else if(hx<0){
  const z=(1.0+x)*0.5,p=z*(PS0+z*(PS1+z*(PS2+z*(PS3+z*(PS4+z*PS5))))),q=1.0+z*(QS1+z*(QS2+z*(QS3+z*QS4)));
  const s=Math.sqrt(z),r=p/q,w=r*s-PIO2_LO;
  return PI-2.0*(s+w);
 }else{
  const z=(1.0-x)*0.5,s=Math.sqrt(z),df=setLo0(s),c=(z-df*df)/(s+df);
  const p=z*(PS0+z*(PS1+z*(PS2+z*(PS3+z*(PS4+z*PS5))))),q=1.0+z*(QS1+z*(QS2+z*(QS3+z*QS4))),r=p/q,w=r*s+c;
  return 2.0*(df+w);
 }
}
/* cbrt x (FreeBSD msun s_cbrt.c, as V8 ports it): a first guess from the exponent's bits divided by three, one step of
   a polynomial to 23 bits, rounded to 21 bits (the 64-bit add of 2^31 and mask, done here on the two 32-bit halves),
   then one Newton step in double. */
const CB1=715094163,CB2=696219795,
 CP0=bits(0x3ffe03e6,0x0f61e692),CP1=bits(0xbffe28e0,0x92f02420),CP2=bits(0x3ff9f160,0x4a49d6c2),CP3=bits(0xbfe844cb,0xbee751d9),
 CP4=bits(0x3fc2b000,0xd4e4edd7);
function cbrt(x     ){
 let hx=hi(x);const low=lo(x);
 const sign=hx&0x80000000;hx=(hx^sign)>>>0;
 if(hx>=0x7ff00000)return x+x;
 let t;
 if(hx<0x00100000){
  if((hx|low)===0)return x;
  t=bits(0x43500000,0);t*=x;
  const high=hi(t)>>>0;
  t=bits((sign|(Math.floor((high&0x7fffffff)/3)+CB2))>>>0,0);
 }else t=bits((sign|(Math.floor(hx/3)+CB1))>>>0,0);
 let r=(t*t)*(t/x);
 t=t*((CP0+r*(CP1+r*CP2))+((r*r)*r)*(CP3+r*CP4));
 F[0]=t;{const L=U[0]>>>0,H=U[1]>>>0,carry=L>=0x80000000?1:0;U[0]=((L+0x80000000)>>>0)&0xc0000000;U[1]=(H+carry)>>>0;}t=F[0];
 const s=t*t;r=x/s;const w=t+t;r=(r-t)/(w+r);t=t+t*r;
 return t;
}
/* e^x - 1 (fdlibm s_expm1.c). */
const Q1=bits(0xbfa11111,0x111110f4),Q2=bits(0x3f5a01a0,0x19fe5585),Q3=bits(0xbf14ce19,0x9eaadbb7),Q4=bits(0x3ed0cfca,0x86e65239),
 Q5=bits(0xbe8afdb7,0x6e09c32d);
function expm1(x     ){
 let hx=hi(x);const xsb=hx&0x80000000;hx&=0x7fffffff;
 let y,hi_,lo_,c=0,t,e,k;
 if(hx>=0x4043687a){
  if(hx>=0x40862e42){
   if(hx>=0x7ff00000){if(((hx&0xfffff)|lo(x))!==0)return x+x;return xsb===0?x:-1.0;}
   if(x>O_THRESHOLD)return Infinity;
  }
  if(xsb!==0){if(x+TINY<0.0)return TINY-1.0;}
 }
 if(hx>0x3fd62e42){
  if(hx<0x3ff0a2b2){
   if(xsb===0){hi_=x-LN2_HI;lo_=LN2_LO;k=1;}else{hi_=x+LN2_HI;lo_=-LN2_LO;k=-1;}
  }else{
   /* k = (int)(x/ln2 + 1/2 toward x's sign): |x| < 709.8 here, so the truncation is in range */
   k=Math.trunc(INVLN2*x+(xsb===0?0.5:-0.5));
   t=k;hi_=x-t*LN2_HI;lo_=t*LN2_LO;
  }
  x=hi_-lo_;
  c=(hi_-x)-lo_;
 }else if(hx<0x3c900000){
  t=HUGE+x;return x-(t-(HUGE+x));
 }else k=0;
 const hfx=0.5*x,hxs=x*hfx;
 const r1=1.0+hxs*(Q1+hxs*(Q2+hxs*(Q3+hxs*(Q4+hxs*Q5))));
 t=3.0-r1*hfx;
 e=hxs*((r1-t)/(6.0-x*t));
 if(k===0)return x-(x*e-hxs);
 e=(x*(e-c)-c);
 e-=hxs;
 if(k===-1)return 0.5*(x-e)-0.5;
 if(k===1){if(x<-0.25)return -2.0*(e-(x+0.5));return 1.0+2.0*(x-e);}
 if(k<=-2||k>56){
  y=1.0-(e-x);
  if(k===1024)y=y*2.0*bits(0x7fe00000,0);else y=y*bits(((0x3ff+k)<<20)>>>0,0);
  return y-1.0;
 }
 const twopk=bits(((0x3ff+k)<<20)>>>0,0);
 if(k<20){
  t=bits((0x3ff00000-(0x200000>>k))>>>0,0);
  y=t-(e-x);y=y*twopk;
 }else{
  t=bits(((0x3ff-k)<<20)>>>0,0);
  y=x-(e+t);y+=1.0;y=y*twopk;
 }
 return y;
}
/* tanh x (fdlibm s_tanh.c). */
function tanh(x     ){
 const jx=hi(x),ix=jx&0x7fffffff;
 if(ix>=0x7ff00000){if(jx>=0)return 1/x+1;return 1/x-1;}
 let z;
 if(ix<0x40360000){
  if(ix<0x3e300000){if(HUGE+x>1)return x;}
  if(ix>=0x3ff00000){const t=expm1(2*Math.abs(x));z=1-2/(t+2);}
  else{const t=expm1(-2*Math.abs(x));z=-t/(t+2);}
 }else z=1-TINY;
 return jx>=0?z:-z;
}

/* V8's Math.hypot for two arguments, exactly (Kahan-normalised; src/builtins/math.tq): what ported code that said
   Math.hypot or dist() means, to the bit. */
function hypot(x     ,y     ){
 const ax=Math.abs(x),ay=Math.abs(y);
 const max=Math.max(ax,ay);
 if(max===Infinity)return Infinity;
 if(x!==x||y!==y)return NaN;
 if(max===0)return 0;
 let sum=0,comp=0;
 let n=ax/max,summand=n*n-comp,pre=sum+summand;comp=(pre-sum)-summand;sum=pre;
 n=ay/max;summand=n*n-comp;pre=sum+summand;comp=(pre-sum)-summand;sum=pre;
 return Math.sqrt(sum)*max;
}
/* The length of (x, y) the cheap way, sqrt(x*x + y*y): for new code, where nothing has to match Math.hypot. */
const norm=(x     ,y     )=>Math.sqrt(x*x+y*y);
/* JavaScript's own, named as the Rust half names them (jmin, jmax: f64::min and max differ on -0 and NaN). */
const jmin=Math.min,jmax=Math.max;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
const jsign=Math.sign;
/* living.js's S.livingDice, to the bit (test-hybrid-dmath.cjs compares the three). */
function mix32(h     ){h^=h>>>16;h=Math.imul(h,0x21f0aaad);h^=h>>>15;h=Math.imul(h,0x735a2d97);h^=h>>>15;return h>>>0;}
function livingDice(seed     ,id     ,n     ){
 let h=mix32((seed|0)^0x9e3779b9);h=mix32(h^Math.imul((id|0)+0x7feb352d,0x846ca68b));h=mix32(h^Math.imul((n|0)+0x165667b1,0xc2b2ae35));
 return h/4294967296;
}
/* A whole number for the dice: truncated and clamped into the int32 range first (NaN is 0), as the Rust half does. */
const diceInt=(x     )=>{const t=clamp(Math.trunc(x),-2147483648,2147483647);return t===t?t:0;};
/* The kit over arrays, the same table as the Rust half's `batch` (exported by every core as dm_batch). */
const BATCH=[exp,ln,log10,sin,cos,atan,atan2,pow,hypot,norm,(x     ,y     )=>livingDice(diceInt(x),diceInt(y),3),jsign,jmin,jmax,
 (x     ,y     )=>clamp(x,-1.0,y),tan,acos,cbrt,expm1,tanh];
const BATCH_NAMES=['exp','ln','log10','sin','cos','atan','atan2','pow','hypot','norm','livingDice','jsign','jmin','jmax','clamp',
 'tan','acos','cbrt','expm1','tanh'];
function batch(f     ,a     ,b     ,out     ){const fn=BATCH[f];for(let k=0;k<out.length;k++)out[k]=fn?fn(a[k],b[k]):NaN;return out;}

return{ln,log10,exp,sin,cos,tan,atan,atan2,acos,cbrt,expm1,tanh,pow,hypot,norm,sqrt:Math.sqrt,jmin,jmax,clamp,jsign,
 livingDice,batch,BATCH_NAMES,_bits:{hi,lo,bits}};
});
