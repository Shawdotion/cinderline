/* GENERATED from src/crack-field.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Crack 7.0.17 — the round's own shock wave, heard from the flight the battle actually gave it.

   A round faster than sound drags a cone of shock behind its nose, and a man near its line hears the cone go over him as
   a crack: before the report when he is downrange, and from a place on the line that is neither the shooter nor the
   round. Until now the page made that crack up from the shot alone (soundscape.js crack()): the gun's nameplate speed
   for the whole flight, a flat line from a muzzle 1.4 m over the ground, a crack from the shooter's own bearing, every
   calibre the same 0.2 ms snap, and nothing more than 26 m off the line. So a round that had slowed to the speed of
   sound at 900 m cracked as if it were still at the muzzle, half a second early; a 120 mm shell snapped like a 5.56; a
   tank's and a mount's rounds were heard as a carbine's; and the crack always pointed back at the man who fired.

   This file hears it from the battle's own flight instead. Every segment a round flies is in the segment ring
   (ballistics.js: start, end, times, speed, kind, who fired it, the nature loaded), after the drag, the drop and any
   bounce. Each step, after the step (sound-tap.js afterStep: a frame can be ten of them and none may be lost), the new
   segments are read, joined into rounds, and solved against the listener:

     THE CONE        Sound sent from a point s along a segment flown at speed v reaches a listener at along-track a and
                     miss r at t0 + s/v + √((a−s)² + r²)/c. The shock is where that is least (the first arrival, the
                     cone's edge): s* = a − r/√(M²−1), arriving rM/(c√(M²−1)) after the round was there. Each is solved
                     on its own speed, so a round slowing along its flight is heard where it was when its cone left it.
                     Where the least falls at a joint (the drag stepped the speed down between two segments and the cone's
                     edge passed between them, or the round fell below Mach 1 still coming on, and the shock it carried
                     goes on ahead of it as a long, weak pop), it is sent from there. Where it falls before the muzzle,
                     or beyond where the round struck or was turned by a bounce, that line's cone never reached the
                     listener and there is no crack from it (he hears the report and the strike: the rule the
                     shooter-finding microphones work by); a bounce's new line has a cone of its own. The test holds
                     each case to a brute-force search of the same flight's retarded times to a tenth of a millisecond.
     THE N-WAVE      Whitham's far field of a slender body: the crack's length T = 1.82 M d r^1/4 / (c (M²−1)^3/8 l^1/4)
                     and its peak Δp = 0.53 p0 (M²−1)^1/8 d / (r^3/4 l^1/4), d and l the flying body's diameter and length
                     (rounds.js: a bullet is its own body, a dart is thin, a shell is its calibre). So a 5.56 at 5 m is a
                     0.15 ms snap at 143 dB, a .50 a longer whip, a 120 mm dart (27 mm across, 0.7 m long, Mach 5) a
                     third of a millisecond, and the same gun's HE shell a 2.5 ms boom at 50 m; and a round slowing to
                     the speed of sound gives a long, weak pop, then nothing.
     WHAT IS HEARD   By the energy that reaches the ear, not the peak: a tenth of a millisecond of 140 dB carries what a
                     hundred milliseconds of about 110 does (L_eq,100ms = L_peak + 10 log10(T/3 / 0.1 s)), less the air
                     and whatever stands between, against the noise of the place. No distance gate: a crack 200 m off its
                     line is plainly heard in a quiet field, as it is.
     THE TAKES       Band-limited: the N-wave is drawn at four times the sample rate with the rise its strength gives it
                     (a weak shock is a thick one: about 10 µs near a 5.56, a hundred and more far off, EST) and brought
                     down through a proper low-pass, so a crack of 0.1 ms is not a smear of aliased samples. Log buckets of
                     T, three takes each, rendered in the tap's worker; the playback rate puts each crack at its own T. The
                     take is chosen by the segment's number in the ring, so the same round sounds the same each time.
     BELOW MACH 1    A zip at the closest approach, as loud as v^6/r² (a turbulent wake's dipole, EST), within a few
                     metres; a fragment's whirrs at its tumble.

   The crack is panned from where its cone left the round, and so comes from ahead and off the line, which is what makes
   men in the field look the wrong way for the shooter; the report follows from the shooter, and the gap between them grows
   with the range (0.45 s at 300 m for the battle's 5.56), so a man can learn to range a rifle by ear. The old crack is
   refused at the Player (CinderTap.override). Nothing here writes to the battle or asks it anything but where its
   things are: the ring, the men's and vehicles' own fields, heightAt. Headless none of it is loaded. */
(function(root){
'use strict';
const inWorker=typeof importScripts==='function'&&typeof document==='undefined';
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
const C=343;                         // the speed of sound (gunaudio.js SPEED_OF_SOUND)
const KIND='shock';                  // the takes' kind in the Player's cache and the worker's jobs: shock:<key>:

/* ---- the cone ------------------------------------------------------------------------------------------------------ */
/* One segment of a flight against a listener L: a point moving from A (at t0) to B (at t1) at a steady speed. Its
   along-track a and miss r from the segment's line, the speed v and Mach M, and s, where along it the shock that reaches
   L was sent if that is on the line at all (-Infinity below Mach 1, where the arrival only grows along the flight). The
   ring's segment is the chord the battle moved the round along in that step, so this is the flight as it was flown. */
function solve(ax     ,ay     ,az     ,bx     ,by     ,bz     ,t0     ,t1     ,L     ,o     ,c      ){
 c=c||C;o=o||{};
 const dx=bx-ax,dy=by-ay,dz=bz-az,len=Math.hypot(dx,dy,dz),tau=t1-t0;
 o.len=len;o.t0=t0;o.ax=ax;o.ay=ay;o.az=az;
 if(!(len>1e-6)||!(tau>0)){o.ok=false;return o;}
 const ux=dx/len,uy=dy/len,uz=dz/len,ex=L.x-ax,ey=L.y-ay,ez=(L.z||0)-az;
 const a=ex*ux+ey*uy+ez*uz,r=Math.sqrt(Math.max(0,ex*ex+ey*ey+ez*ez-a*a)),v=len/tau,M=v/c;
 o.ok=true;o.ux=ux;o.uy=uy;o.uz=uz;o.a=a;o.r=r;o.v=v;o.M=M;
 o.s=M>1?a-r/Math.sqrt(M*M-1):-Infinity;
 return o;
}
/* When sound sent from s along the segment reaches the listener. */
function arrival(o     ,s     ,c     ){return o.t0+s/o.v+Math.hypot(o.a-s,o.r)/(c||C);}
/* The point s along the segment, and the time it was there. */
function pointAt(o     ,s     ){return{x:o.ax+o.ux*s,y:o.ay+o.uy*s,z:o.az+o.uz*s,t:o.t0+s/o.v};}
/* The brute force the solve is held to, with nothing of the cone in it: the retarded time itself. Where the round was at
   each moment of its flight (each segment [ax,ay,az,bx,by,bz,t0,t1] walked from A to B in its time), and when what it
   sent then reaches L: t + |L − x(t)|/c. The first arrival is the least of those, found on a grid of `dt` seconds over
   the whole flight and then by a golden-section search between the grid's neighbours. For the test and the measure;
   never in the page. Returns {t (arrival), te (when it was sent), i (the segment), x, y, z} or null. */
function brute(segs     ,L     ,dt     ,c     ){
 c=c||C;dt=dt||2e-6;let best=null;const lz=L.z||0;
 const at=(g     ,t     )=>{const f=(t-g[6])/(g[7]-g[6]),x=g[0]+(g[3]-g[0])*f,y=g[1]+(g[4]-g[1])*f,z=g[2]+(g[5]-g[2])*f;return{t:t+Math.hypot(L.x-x,L.y-y,lz-z)/c,x,y,z};};
 for(let i=0;i<segs.length;i++){
  const g=segs[i];if(!(g[7]>g[6]))continue;
  const n=Math.max(1,Math.ceil((g[7]-g[6])/dt));
  for(let k=0;k<=n;k++){const te=g[6]+(g[7]-g[6])*k/n,a=at(g,te);if(!best||a.t<best.t)best={t:a.t,te,i,k,n,g};}
 }
 if(!best)return null;
 const g=best.g;let lo=g[6]+(g[7]-g[6])*Math.max(0,best.k-1)/best.n,hi=g[6]+(g[7]-g[6])*Math.min(best.n,best.k+1)/best.n;
 for(let k=0;k<100;k++){const m1=lo+(hi-lo)*.381966,m2=lo+(hi-lo)*.618034;if(at(g,m1).t<at(g,m2).t)hi=m2;else lo=m1;}
 const te=(lo+hi)/2,a=at(g,te),b=at(g,best.te),w=a.t<b.t?{a,te}:{a:b,te:best.te};
 return{t:w.a.t,te:w.te,i:best.i,x:w.a.x,y:w.a.y,z:w.a.z};
}

/* ---- the N-wave ------------------------------------------------------------------------------------------------------ */
/* Whitham's far field (Whitham 1952; the bullet's by DuMond and others, 1946). Near Mach 1 the slender-body law runs to
   infinity and stops being true, so the shape is taken at Mach 1.05 at the least (the cone's place and time are not:
   they are the solve's); and the miss at half a metre at the least. `r` is the miss the shock has come, the
   perpendicular from the line for a crack off the cone's edge, and for one sent from a joint (not on the cone) at
   least as far as the ray it travelled would put it from a line at the cone's angle. */
const WH={kT:1.82,kP:.53,p0:101325,pRef:2e-5,mFloor:1.05,rMin:.5};
function nwave(d     ,l     ,M     ,r     ,c      ){
 const Me=Math.max(M,WH.mFloor),m2=Me*Me-1,rr=Math.max(r,WH.rMin),l4=Math.pow(Math.max(l,d),.25);
 const T=WH.kT*Me*d*Math.pow(rr,.25)/((c||C)*Math.pow(m2,.375)*l4);
 const dp=WH.kP*WH.p0*Math.pow(m2,.125)*d/(Math.pow(rr,.75)*l4);
 const peak=20*Math.log10(dp/WH.pRef);
 return{T,dp,peak,eq:peak+10*Math.log10(T/3/.1)};
}
/* The rise of the shock: a weak shock is a thick one (its thickness goes as one over its strength), about 10 µs at a
   5.56's crack 5 m off (the plan's figure, EST), so about 56 µs at 50 m and the 150 µs it is held to far off. */
const RISE={ref:10e-6,min:4e-6,max:150e-6};
let DP_ANCHOR=0;
function riseOf(dp     ){return clamp(RISE.ref*DP_ANCHOR/Math.max(1e-6,dp),RISE.min,RISE.max);}

/* ---- the bodies -------------------------------------------------------------------------------------------------------- */
/* A fragment's body when the ring cannot say (it keeps no mass): a 3.5 g lump of steel, the middle of the battle's 1.2 to
   7.5 g (ballistics.js FRAG), a cube 7.6 mm a side. A bullet nobody can name is a 5.56's, a rocket a launcher's. */
const BODY={fragment:{d:.0076,l:.0076},bullet:{d:.0057,l:.023},rocket:{d:.084,l:.45},anchor:{d:.00556,l:.023}};

/* ---- the takes --------------------------------------------------------------------------------------------------------- */
/* Log buckets of T a half-octave apart from 0.1 ms to 4.5 ms (the playback rate puts each crack at its own T, at most
   19% off the take's), each in three rises: sharp (12 µs, which at 48 kHz is the band's own edge), softened (45) and
   blunt (120 µs). Three takes of each, 108 in all; the zips four speeds, a bullet's and a fragment's, 24 more: 1.2 MB, 75 ms of
   rendering in the worker at the first touch. */
const NB={t0:1e-4,n:12,rises:[12e-6,45e-6,120e-6],edges:[25e-6,75e-6],onset:5e-4,tail:.03};
const ZB={v:[100,180,260,330],onset:.04,len:.12};
function bucketT(T     ){return clamp(Math.round(2*Math.log2(T/NB.t0)),0,NB.n-1);}
function tOf(k     ){return NB.t0*Math.pow(2,k/2);}
function riseBand(rise     ){return rise<NB.edges[0]?0:rise<NB.edges[1]?1:2;}
function zBand(v     ){let b=0,bd=Infinity;for(let i=0;i<ZB.v.length;i++){const d=Math.abs(Math.log(v/ZB.v[i]));if(d<bd){bd=d;b=i;}}return b;}
function mulberry32(a     ){a|=0;return function(){a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
/* A windowed-sinc low-pass (Blackman, 127 taps) at 20 kHz of the four-times rate, odd and linear in phase, so the shock
   is brought down to the sample rate where it was drawn, its front not moved. */
const OS=4,TAPS=127;let FIR     =null,FIR_SR=0;
function firFor(sr     ){
 if(FIR&&FIR_SR===sr)return FIR;
 const fc=Math.min(20000,.45*sr)/(sr*OS),h=new Float64Array(TAPS),m=(TAPS-1)/2;let s=0;
 for(let i=0;i<TAPS;i++){const x=i-m,w=.42-.5*Math.cos(2*Math.PI*i/(TAPS-1))+.08*Math.cos(4*Math.PI*i/(TAPS-1));h[i]=(x===0?2*fc:Math.sin(2*Math.PI*fc*x)/(Math.PI*x))*w;s+=h[i];}
 for(let i=0;i<TAPS;i++)h[i]/=s;FIR=h;FIR_SR=sr;return h;
}
function decimate(x     ,sr     ){
 const h=firFor(sr),m=(TAPS-1)/2,n=Math.floor(x.length/OS),out=new Float32Array(n);
 for(let k=0;k<n;k++){let acc=0;const c=k*OS;for(let j=0;j<TAPS;j++){const i=c+j-m;if(i>=0&&i<x.length)acc+=h[j]*x[i];}out[k]=acc;}
 return out;
}
/* An N-wave of length T and rise `rise` whose peak is 1 (a unit of Δp): up at the bow shock, a straight fall to −1, up
   again at the tail shock; behind it the wake's faint hiss (−22 dB, EST). Its bow shock is NB.onset into the take. The
   takes differ by a little in T (±2%), in how strong the tail shock is beside the bow's, and in the wake. */
function renderN(T     ,rise     ,sr     ,seed     ,variation     ){
 const r=mulberry32((seed|0)+variation*7919+Math.round(T*1e7)),fs=sr*OS;
 T*=1+(r()-.5)*.04;const tailK=.94+r()*.06;
 const n=Math.ceil((NB.onset+T+NB.tail)*fs),x=new Float64Array(n),w=rise/2.197,on=NB.onset;
 /* each shock a smooth step 10-90% in `rise` (a tanh); the fall between them straight; the tail shock's side a little
    weaker than the bow's */
 for(let i=0;i<n;i++){const t=i/fs-on,h1=.5+.5*Math.tanh(t/w),h2=.5+.5*Math.tanh((t-T)/w),ramp=1-2*t/T;
  x[i]=h1*(1-h2)*(ramp>0?ramp:ramp*tailK);}
 /* the wake: noise in a band about 2.4 kHz (EST), dying in 4 ms behind the tail shock */
 const i0=Math.floor((on+T)*fs),wake=new Float64Array(n-i0);let b1=0,b2=0,pk=0;
 const f=2*Math.sin(Math.PI*2400/fs),q=1/1.4;
 for(let i=0;i<wake.length;i++){const t=i/fs,nz=r()*2-1,hp=nz-b2-q*b1;b1+=f*hp;b2+=f*b1;wake[i]=b1*Math.exp(-t/.004)*Math.min(1,t/2e-4);if(Math.abs(wake[i])>pk)pk=Math.abs(wake[i]);}
 if(pk>0)for(let i=0;i<wake.length;i++)x[i0+i]+=.08*wake[i]/pk;
 return decimate(x,sr);
}
/* A zip: a subsonic round's wake going by, a band of noise swept down through its Doppler (from f0/(1−M) coming to
   f0/(1+M) going), loudest at the closest approach (ZB.onset into the take), for a miss of 2 m. A fragment's tumbles
   (EST: a tenth of its speed over its size) and beats the noise at that rate: the whirr. Peak 1. */
function renderZ(v     ,frag     ,sr     ,seed     ,variation     ){
 const r=mulberry32((seed|0)+variation*104729+(v|0)*31+(frag?7:0)),n=Math.round(ZB.len*sr),out=new Float32Array(n),M=Math.min(.95,v/C);
 const f0=700+r()*200,rr=2,ft=frag?.1*v/BODY.fragment.d:0,ph=r()*Math.PI*2;let b1=0,b2=0,pk=0;
 for(let i=0;i<n;i++){const t=i/sr-ZB.onset,x=v*t,d=Math.hypot(x,rr),cos=-x/d;
  const fc=clamp(f0/(1-M*cos),150,.4*sr),f=2*Math.sin(Math.PI*fc/sr),q=1/2.2,nz=r()*2-1,hp=nz-b2-q*b1;b1+=f*hp;b2+=f*b1;
  let y=b1*rr/d;if(ft)y*=.55+.45*Math.sin(2*Math.PI*ft*i/sr+ph);out[i]=y;}
 const fade=Math.round(.004*sr);for(let i=0;i<fade;i++){out[i]*=i/fade;out[n-1-i]*=i/fade;}
 for(let i=0;i<n;i++){const a=Math.abs(out[i]);if(a>pk)pk=a;}
 if(pk>0)for(let i=0;i<n;i++)out[i]/=pk;
 return out;
}
/* A key's three takes: 'n<k>.<rise band>' an N-wave, 'z<v band>.<0|1>' a zip. */
function renderKey(key     ,sr     ,seed     ){
 const out=[];
 if(key[0]==='n'){const [k,j]=key.slice(1).split('.').map(Number);for(let v=0;v<3;v++)out.push(renderN(tOf(k),NB.rises[j],sr,seed,v));}
 else if(key[0]==='z'){const [b,f]=key.slice(1).split('.').map(Number);for(let v=0;v<3;v++)out.push(renderZ(ZB.v[b],f===1,sr,seed,v));}
 return out;
}
const ALL_KEYS       =[];for(let k=0;k<NB.n;k++)for(let j=0;j<3;j++)ALL_KEYS.push('n'+k+'.'+j);for(let b=0;b<ZB.v.length;b++)for(const f of [0,1])ALL_KEYS.push('z'+b+'.'+f);
/* The 5.56's crack at 5 m, the anchor: its Δp and T (M855 at the battle's 880 m/s), and the peak of its bucket's takes
   (the 0.141 ms bucket, sharp, the mean of the three: a crack this short loses a quarter of its peak to the band, as
   a 48 kHz microphone would read it; test-crack-717.cjs holds this figure to the render). */
const ANCHOR     =nwave(BODY.anchor.d,BODY.anchor.l,880/C,5);DP_ANCHOR=ANCHOR.dp;ANCHOR.take=.76;

const CF     ={solve,arrival,pointAt,brute,nwave,riseOf,renderN,renderZ,renderKey,bucketT,tOf,riseBand,zBand,ALL_KEYS,NB,ZB,WH,RISE,BODY,ANCHOR,KIND,C};

/* ---- in the worker: the takes rendered off the page's thread --------------------------------------------------------- */
/* Loaded by the tap's worker after sound-worker.js (CinderSoundWorker.register below): a job of this kind is rendered
   here, and every other passes to the worker's own answer. */
if(inWorker){
 const base=root.onmessage;
 root.onmessage=function(e){
  const d=e.data;
  if(!d||!d.job||d.job.kind!==KIND)return base?base.call(this,e):undefined;
  const t0=Date.now();
  try{const out=renderKey(d.job.key,d.job.sampleRate,d.job.seed);root.postMessage({id:d.id,out,ms:Date.now()-t0},out.map(a=>a.buffer)       );}
  catch(err){root.postMessage({id:d.id,error:String(err)});}
 };
 root.CinderCrack=CF;
 return;
}
root.CinderCrack=CF;
if(typeof module!=='undefined'&&module.exports)module.exports=CF;

/* ---- in the page: the reader ----------------------------------------------------------------------------------------- */
const TAP=root.CinderTap;
if(!TAP||!TAP.afterStep||!TAP.ringReader)return;
/* Levels. The crack band's air (soundscape.js AIR.crack, 12 dB/km); the anchor: a 5.56's crack at 5 m is played at the
   peak the old crack gave it there (its take's 0.9, the old ear-and-display curve's 18/23 and its own 1 − 5/32: 0.594;
   the old take carried 2.6 times the energy at that peak, in its saturation and a wake a third of the shock), and
   every other crack by its Δp against that one, up to a cannon's report fired beside the ear (1.0, 2 dB over the
   anchor: a .50 at 5 m, or any shell going by close, is as loud as the mix can carry; past that the limiter, too slow
   for a millisecond, would let it clip). The zip: 100 dB at a metre for a 7.62 bullet at 330 m/s (EST),
   v^6 over r², played at .35 there, within 40 m (7.264, The rush: it was 6 m, "a few metres", beyond which the fight
   round the listener was to cover it; but a subsonic 7.62 ten metres off is 77 dB and plainly heard where nothing else
   is, so how far off a zip is heard is now the ear's to say, by its level against the place's noise, as every other
   sound's is: smooth() below. The same law is the rush's, rush.js, for every bigger thing going by); a fold: cracks of one
   firer within 2 ms are one (a shotgun's pellets, a shell's fragments). */
const LV={air:.012,anchor:.9*18/23*(1-5/32)/ANCHOR.take,cap:1,fold:.002};
const ZIP={db1:100,v1:330,d1:.00762,vol:.35,reach:40};
const STATS     ={steps:0,segments:0,rounds:0,cracks:0,interior:0,joint:0,zips:0,folded:0,heard:0,played:0,inaudible:0,silent:0,
 standIns:0,mainRenders:0,refusedOld:0,lost:0,ms:0,by:{man:0,vehicle:0,mount:0,fragment:0,unknown:0}};
CF.stats=STATS;CF.LV=LV;CF.ZIP=ZIP;
CF.log=null;                         // an array to keep each crack played in (the gallery's marks and measures), or null
const RR=TAP.ringReader();
let ROUNDS=new Map(),NEXT=new Map(),lastSim     =null;
const PENDING       =[];
/* A round fired in a step is flown its whole step in the same step (sim.js step moves the clock on, then the men fire,
   then the rounds fly), so by the ring it left a step before its report was made. Timed from the report instead, the
   gap between the crack and the thump is the air's. The rule is the tap's (CinderTap.reportShift, the report's step),
   so a round's crack and its strikes (impact-voice.js) are moved alike and heard in the order they happened. */
TAP.override('crack','crack',function(){STATS.refusedOld++;return null;},0);
const SWk=()=>root.CinderSoundWorker||null,SSk=()=>root.CinderSoundscape||null;
function player(){return typeof audio!=='undefined'&&audio&&audio.player&&(typeof audioOn==='undefined'||audioOn)?audio.player:null;}
if(SWk()&&SWk().register)SWk().register('crack-field.js');

/* Who fired the round, and with what: a man's own gun, a vehicle's, a mount's (its id is the vehicle's and its place,
   mounts.js), read from their own fields; the nature by the ring's round among that gun's natures. With no gun to be
   found, the round alone: the gun whose nature of that name flies nearest this speed. Never unitById (it would make an
   infected's row for a high number) and never ensurePerson. */
function vehicleOf(s     ,id     ){const V=s.vehicles||[];for(let i=0;i<V.length;i++)if(V[i].id===id)return V[i];return null;}
function sourceOf(s     ,who     ,kind     ){
 if(kind===1)return{sort:'fragment',weaponId:null};
 if(typeof who==='number'&&who>=0&&who<16777216){const u=s.units&&s.units[who];if(u&&u.id===who)return{sort:u.mountShooter?'mount':u.vehicle?'vehicle':'man',weaponId:u.weaponId||null};}
 if(typeof who==='string'){
  const m=/^(.*):mount:(\d+)$/.exec(who);
  if(m){const v=vehicleOf(s,m[1]),mt=v&&v.mounts&&v.mounts[+m[2]];if(mt)return{sort:'mount',weaponId:mt.weaponId||mt.mountGun||null};}
 }
 if(who!=null){const v=vehicleOf(s,who);if(v)return{sort:'vehicle',weaponId:v.weaponId||null};}
 return{sort:'unknown',weaponId:null};
}
function bodyFor(weaponId     ,round     ,kind     ,speed     ){
 if(kind===1)return BODY.fragment;
 const S=root.CinderSim&&CinderSim.Simulation,W=S&&S.weaponProfiles||{},R=root.CinderRounds;
 let wid=weaponId,nat=null;
 if(wid&&W[wid]&&W[wid].natures&&round){for(const k in W[wid].natures)if(W[wid].natures[k].round===round){nat=k;break;}}
 if(!wid&&round){let bd=Infinity;for(const id in W){const N=W[id].natures;if(!N)continue;for(const k in N){if(N[k].round!==round)continue;const d=Math.abs((N[k].speed||0)-speed);if(d<bd){bd=d;wid=id;nat=k;}}}}
 const b=R&&wid?R.body(wid,nat):null;
 return b||(kind===2?BODY.rocket:BODY.bullet);
}
/* Where a man's shock is born: at his muzzle, not where the battle starts his round (sim.js shoot: 0.45 m out from his
   middle along the line, or from his gun where he leans out or holds it up). His eye is ahead of his middle by his
   posture (the page's own eye through his eyes, gl-world.js: 0.14 m standing, 0.30 crouched, 0.66 prone, as measured);
   a shouldered gun's muzzle is ahead of his eye by its barrel (rounds.js) and the 0.25 m of receiver in front of his
   cheek (EST: an M4's 0.62 m), a pistol's at the end of his arms (0.45 m and its barrel, EST). His own ears are behind
   it, so his own rounds never crack at him: lying prone his eye was ahead of where his round starts, and through his
   eyes seven shots in ten cracked at the loudest a crack can be played (7.0.18's integration review); a mate at his
   shoulder is behind it too. Measured along the round's first segment from its start; a mount's and a vehicle's rounds
   start at the muzzle. */
const MUZZLE     ={eye:{stand:.14,crouch:.3,prone:.66},receiver:.25,arms:.45,barrel:.4};
function muzzleOf(s     ,src     ,who     ,R     ,i     ){
 if(src.sort!=='man')return 0;
 const u=s.units[who];if(!u)return 0;
 const RN=root.CinderRounds,e=RN&&src.weaponId?RN.of(src.weaponId):null,b=e&&e.barrel>0?e.barrel/1000:MUZZLE.barrel;
 const reach=(MUZZLE.eye[u.posture]??MUZZLE.eye.stand)+b+(e&&e.pistol?MUZZLE.arms:MUZZLE.receiver);
 const dx=R.bx[i]-R.ax[i],dy=R.by[i]-R.ay[i],l=Math.hypot(dx,dy);if(!(l>1e-6))return 0;
 return Math.max(0,reach-((R.ax[i]-u.x)*dx+(R.ay[i]-u.y)*dy)/l);
}
function newRound(s     ,R     ,i     ){
 const kind=R.kind[i],who=R.who[i],src=sourceOf(s,who,kind);
 const shift=kind!==1?TAP.reportShift(who,R.t0[i],s):0;
 STATS.rounds++;
 return{kind,who,sort:src.sort,body:bodyFor(src.weaponId,R.round[i],kind,R.speed[i]),shift,muzzle:muzzleOf(s,src,who,R,i),approach:false,near:false,last:null,spare:{},by:0,bz:0};
}

/* A crack from a point s along segment o (its own line, speed and start), heard at L now. */
function crack(ch     ,o     ,s     ,how     ,q     ,L     ){
 const P=pointAt(o,s),D=Math.hypot(L.x-P.x,L.y-P.y,(L.z||0)-P.z);
 const ex=L.x-o.ax,ey=L.y-o.ay,ez=(L.z||0)-o.az,a=ex*o.ux+ey*o.uy+ez*o.uz,r=Math.sqrt(Math.max(0,ex*ex+ey*ey+ez*ez-a*a));
 const Me=Math.max(o.M,WH.mFloor),rw=Math.max(r,D*Math.sqrt(Me*Me-1)/Me);
 const N=nwave(ch.body.d,ch.body.l,o.M,rw);
 STATS.cracks++;STATS[how]++;
 PENDING.push({ch,P,D,N,M:o.M,r:rw,t:P.t+ch.shift,arr:P.t+ch.shift+D/C,q,how,n:1,zip:false});
}
/* A zip at the closest approach (below Mach 1, within reach). */
function zip(ch     ,o     ,s     ,q     ,L     ){
 const P=pointAt(o,s),D=Math.hypot(L.x-P.x,L.y-P.y,(L.z||0)-P.z);if(D>ZIP.reach)return;
 STATS.zips++;
 PENDING.push({ch,P,D,v:o.v,t:P.t+ch.shift,arr:P.t+ch.shift+D/C,q,how:'zip',n:1,zip:true});
}
/* One new segment: joined to its round (the one whose last segment ended exactly here last step, or the one just
   before it in this step, 5 mm on after a hit), then solved. */
let prevQ=-2,prevCh     =null,prevR     =null,prevI=0;
function segment(s     ,R     ,i     ,q     ,L     ){
 STATS.segments++;
 let ch=null;
 if(prevCh&&prevQ===q-1&&R.who[i]===prevR.who[prevI]&&R.kind[i]===prevR.kind[prevI]&&Math.abs(R.t0[i]-prevR.t1[prevI])<1e-5&&
  Math.hypot(R.ax[i]-prevR.bx[prevI],R.ay[i]-prevR.by[prevI],R.az[i]-prevR.bz[prevI])<.02)ch=prevCh;
 else{const c=ROUNDS.get(R.ax[i]);if(c&&c.by===R.ay[i]&&c.bz===R.az[i]&&c.kind===R.kind[i]){ch=c;ROUNDS.delete(R.ax[i]);}}
 if(!ch)ch=newRound(s,R,i);
 const o=solve(R.ax[i],R.ay[i],R.az[i],R.bx[i],R.by[i],R.bz[i],R.t0[i],R.t1[i],L,ch.spare);
 if(o.ok){
  const sup=o.M>1;
  /* the cone's edge on this segment; or the least at the joint behind it, the round having been coming on at the end of
     its last segment and going away (or below Mach 1) from the start of this one */
  if(sup&&o.s>=ch.muzzle&&o.s<=o.len)crack(ch,o,o.s,'interior',q,L);
  else if(ch.approach&&ch.last&&(!sup||o.s<0)&&o.ux*ch.last.ux+o.uy*ch.last.uy+o.uz*ch.last.uz>.999)crack(ch,ch.last,ch.last.len,'joint',q,L);
  ch.approach=sup&&o.s>o.len;
  if(!sup&&o.r<=ZIP.reach){if(o.a>=ch.muzzle&&o.a<=o.len)zip(ch,o,o.a,q,L);else if(ch.near&&ch.last&&o.a<0)zip(ch,ch.last,ch.last.len,q,L);}
  ch.near=!sup&&o.a>o.len;
  ch.spare=ch.last||{};ch.last=o;
 }
 ch.muzzle=0;                         // past its first segment the round is past the muzzle
 ch.by=R.by[i];ch.bz=R.bz[i];NEXT.set(R.bx[i],ch);
 prevQ=q;prevCh=ch;prevR=R;prevI=i;
}

/* ---- playing them ----------------------------------------------------------------------------------------------------- */
/* The audio time of battle time t, heard D metres off: the step's own time on the tap's clock (what every sound made in
   this step is given), moved by t's place in the step at the line's slope; then the flight of the sound itself. Held to
   now only after the flight is added: a crack sent a step back (a mount's, a fragment's, a round with no report seen)
   may be sent before now on the clock and still be on its way, and its arrival is then the true one. */
function whenOf(pl     ,s     ,t     ,D     ){
 const now=pl.ctx.currentTime,base=TAP.mapTime(s.time,now),O=TAP.offline,K=TAP.clock,slope=O?O.speed:K&&K.ok?K.r:1;
 return Math.max(now,base+(t-s.time)/slope+D/C);
}
function takesFor(pl     ,key     ){
 const id=KIND+':'+key+':',have=pl.cache.get(id);if(have&&have.length)return have;
 const W=SWk();
 if(!W||W.sync||!W.start()){
  /* the gallery's microphone (the worker in sync mode), or no worker: made here, as every take was before the tap */
  const list=renderKey(key,pl.sr,pl.seed).map(d=>{const b=pl.ctx.createBuffer(1,d.length,pl.sr);b.copyToChannel(d,0);return b;});
  pl.cache.set(id,list);STATS.mainRenders++;return list;
 }
 W.want(pl,key,KIND,'');
 /* meanwhile the nearest made: the same family, the nearest length, then the nearest rise */
 let best=null,bd=Infinity;const fam=key[0],[k,j]=key.slice(1).split('.').map(Number);
 for(const [cid,list] of pl.cache){if(!cid.startsWith(KIND+':'+fam)||!list.length)continue;const [k2,j2]=cid.split(':')[1].slice(1).split('.').map(Number);const d=Math.abs(k2-k)+.5*Math.abs(j2-j);if(d<bd){bd=d;best=list;}}
 if(best)STATS.standIns++;
 return best||[];
}
const smooth=(got     ,floor     )=>{const S=SSk()&&SSk().listening||{fadeFrom:-3,fadeTo:9},t=clamp((got-floor-S.fadeFrom)/(S.fadeTo-S.fadeFrom),0,1);return t*t*(3-2*t);};
function sound(pl     ,s     ,c     ,L     ){
 const SS=SSk();if(!SS||!SS.place)return;
 const pl0=SS.place({x:c.P.x,y:c.P.y},c.P.z,L),loss=SS.lossOf?SS.lossOf(pl0,'crack'):0;
 let key,vol,db,rate=1,lead,pk;
 if(!c.zip){
  db=c.N.eq+10*Math.log10(c.n)-LV.air*c.D-loss;
  /* (On camera) and its loudest, the shock's own Δp, for a listener that hears pressures (the camera; its `db` is its
     energy's, what the ear goes by) */
  pk=20*Math.log10(Math.max(1e-9,c.N.dp)/2e-5)+10*Math.log10(c.n)-LV.air*c.D-loss;
  const a=smooth(db,pl0.floor);if(a<.02){STATS.inaudible++;return;}
  const k=bucketT(c.N.T);key='n'+k+'.'+riseBand(riseOf(c.N.dp));rate=clamp(tOf(k)/c.N.T,.5,2);lead=NB.onset/rate;
  vol=Math.min(LV.cap,LV.anchor*c.N.dp/DP_ANCHOR*Math.sqrt(c.n)*Math.pow(10,-(LV.air*c.D+loss)/20)*a);
 }else{
  const d=c.ch.body.d,r=Math.max(.5,c.D);
  db=ZIP.db1+60*Math.log10(c.v/ZIP.v1)+20*Math.log10(d/ZIP.d1)-20*Math.log10(r)-loss;
  const a=smooth(db,pl0.floor);if(a<.02){STATS.inaudible++;return;}
  key='z'+zBand(c.v)+'.'+(c.ch.kind===1?1:0);lead=ZB.onset;
  vol=Math.min(1,ZIP.vol*Math.pow(c.v/ZIP.v1,3)*(d/ZIP.d1)/r*Math.pow(10,-loss/20)*a);
 }
 STATS.heard++;
 const takes=takesFor(pl,key);if(!takes.length){STATS.silent++;return;}
 const when=whenOf(pl,s,c.t,c.D);
 const src=pl.play(takes[c.q%takes.length],{distance:c.D,reference:1e9,pan:pl0.pan,occluded:pl0.occluded,muffled:pl0.muffled,indoor:pl0.indoor,
  env:pl0.env,env2:pl0.env2,wet2:pl0.wet2,when:Math.max(pl.ctx.currentTime,when-lead),skipDelay:true,rate,volume:vol,db,pk,dx:pl0.dx,dy:pl0.dy,listener:pl0.listener},'crack');
 if(src){STATS.played++;STATS.by[c.ch.sort]++;}
 if(CF.log){CF.log.push({t:c.t,arr:c.arr,when,how:c.how,sort:c.ch.sort,who:c.ch.who,x:c.P.x,y:c.P.y,z:c.P.z,D:c.D,M:c.M,r:c.r,
  T:c.N?c.N.T:0,dp:c.N?c.N.dp:0,db,n:c.n,key,vol,L:{x:L.x,y:L.y,z:L.z},played:!!src});if(CF.log.length>600)CF.log.shift();}
}
/* Cracks of one firer within 2 ms of each other are heard as one: the louder, its energy the sum. */
function fold(){
 PENDING.sort((a,b)=>a.arr-b.arr);
 let w=0;
 for(let i=0;i<PENDING.length;i++){
  const c     =PENDING[i];let into     =null;
  for(let j=w-1;j>=0&&c.arr-PENDING[j].arr<=LV.fold;j--){const k     =PENDING[j];if(k.zip===c.zip&&k.ch.who===c.ch.who&&k.ch.kind===c.ch.kind){into=k;break;}}
  if(into){into.n+=c.n;if(!c.zip&&c.N.dp>into.N.dp){into.N=c.N;into.P=c.P;into.D=c.D;into.M=c.M;}STATS.folded++;}
  else PENDING[w++]=c;
 }
 PENDING.length=w;
}

TAP.afterStep(function(s     ,dt     ){
 /* Only the battle being heard (the page's `sim`), asked before anything of this reader's is touched. Others are fought
    on the page's thread with nobody listening (an academy exercise's fight, a coast's run, the household's trials), and
    their cracks were played against this battle's ear within the second, their steps cost this battle's rounds their
    joins, and their times moved the tap's clock (7.0.18's integration review). The parity test's stub ear hears every
    battle. */
 const heard=typeof sim!=='undefined'?sim:null;if(!TAP.stub&&s!==heard)return;
 if(s!==lastSim){lastSim=s;ROUNDS.clear();NEXT.clear();}
 const pl=player(),SS=SSk();
 if(!pl||!SS||!SS.listener){RR.skip(s);ROUNDS.clear();return;}
 const t0=typeof performance!=='undefined'?performance.now():0;
 if(!pl.__shockAsked){pl.__shockAsked=true;const W=SWk();if(W&&!W.sync&&W.start())for(const k of ALL_KEYS)W.want(pl,k,KIND,'');}
 const L=SS.listener(),lost=RR.lost;
 prevCh=null;prevQ=-2;PENDING.length=0;
 RR.drain(s,(R     ,i     ,q     )=>segment(s,R,i,q,L));
 STATS.lost+=RR.lost-lost;
 /* what was not carried on this step has ended (struck, run out, gone off the map): its last segments are forgotten */
 const was=ROUNDS;was.clear();ROUNDS=NEXT;NEXT=was;
 if(PENDING.length){fold();for(const c of PENDING)sound(pl,s,c,L);PENDING.length=0;}
 STATS.steps++;if(t0)STATS.ms+=performance.now()-t0;
});
})(typeof self!=='undefined'&&typeof window==='undefined'?self:typeof window!=='undefined'?window:globalThis);
