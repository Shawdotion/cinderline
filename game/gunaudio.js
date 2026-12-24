/* GENERATED from src/gunaudio.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Cinderline weapon audio synthesis.

   Every buffer here is generated from an explicit parameter set: no external samples, no
   recordings, no licence obligations. The physical labels (charge, barrel, blast peak) are
   MODELLING CHOICES chosen to sound plausible and to differ between calibers in the right
   direction. They are not measured acoustic data for a specific weapon, ammunition lot,
   barrel, microphone or distance, and nothing here is calibrated against real sound
   pressure levels. Treat the numbers as tunable scenario parameters, exactly like weapons.js.

   Runs in the browser (playback via Player) and in Node (offline rendering + WAV export). */
(function(root){
'use strict';
const TAU=Math.PI*2,clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
const SPEED_OF_SOUND=343;

/* ---------------------------------------------------------------- primitives */
function mulberry32(a     ){a|=0;return function(){a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function noise(n     ,rnd     ){const b=new Float32Array(n);for(let i=0;i<n;i++)b[i]=rnd()*2-1;return b;}
function mix(dst     ,src     ,off     ,g     ){off=Math.max(0,Math.round(off));const n=Math.min(src.length,dst.length-off);for(let i=0;i<n;i++)dst[off+i]+=src[i]*g;return dst;}
function gain(b     ,g     ){for(let i=0;i<b.length;i++)b[i]*=g;return b;}
function peak(b     ){let m=0;for(let i=0;i<b.length;i++){const v=Math.abs(b[i]);if(v>m)m=v;}return m;}
function norm(b     ,to      ){const m=peak(b);if(m>1e-9)gain(b,(to===undefined?1:to)/m);return b;}

/* Exponential decay with a raised-cosine attack, so no layer starts on a hard discontinuity. */
function env(b     ,sr     ,attack     ,tau     ,curve     ){const a=Math.max(1,Math.round(attack*sr));for(let i=0;i<b.length;i++){let e=Math.exp(-(i/sr)/tau);if(curve&&curve!==1)e=Math.pow(e,curve);if(i<a)e*=.5-.5*Math.cos(Math.PI*i/a);b[i]*=e;}return b;}

/* RBJ biquad coefficients. */
function bq(type     ,f0     ,Q     ,sr     ,dbGain      ){
 const w=TAU*clamp(f0,10,sr*.49)/sr,c=Math.cos(w),s=Math.sin(w),A=Math.pow(10,(dbGain||0)/40),al=s/(2*Math.max(.05,Q));
 let b0,b1,b2,a0,a1,a2;
 if(type==='lp'){b0=(1-c)/2;b1=1-c;b2=b0;a0=1+al;a1=-2*c;a2=1-al;}
 else if(type==='hp'){b0=(1+c)/2;b1=-(1+c);b2=b0;a0=1+al;a1=-2*c;a2=1-al;}
 else if(type==='bp'){b0=al;b1=0;b2=-al;a0=1+al;a1=-2*c;a2=1-al;}
 else if(type==='peak'){b0=1+al*A;b1=-2*c;b2=1-al*A;a0=1+al/A;a1=-2*c;a2=1-al/A;}
 else if(type==='lowshelf'){const b=2*Math.sqrt(A)*al;b0=A*((A+1)-(A-1)*c+b);b1=2*A*((A-1)-(A+1)*c);b2=A*((A+1)-(A-1)*c-b);a0=(A+1)+(A-1)*c+b;a1=-2*((A-1)+(A+1)*c);a2=(A+1)+(A-1)*c-b;}
 else{b0=1;b1=0;b2=0;a0=1;a1=0;a2=0;}
 return{b0:b0/a0,b1:b1/a0,b2:b2/a0,a1:a1/a0,a2:a2/a0};
}
function filt(b     ,c     ,passes      ){for(let p=0;p<(passes||1);p++){let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<b.length;i++){const x=b[i],y=c.b0*x+c.b1*x1+c.b2*x2-c.a1*y1-c.a2*y2;x2=x1;x1=x;y2=y1;y1=y;b[i]=y;}}return b;}

/* One-pole lowpass whose cutoff collapses over time: the blast is brilliant for a few
   milliseconds and dull immediately after, which is most of what reads as "gunshot". */
function sweepLP(b     ,sr     ,f0     ,f1     ,tau     ){let y=0;for(let i=0;i<b.length;i++){const f=f1+(f0-f1)*Math.exp(-(i/sr)/tau),a=1-Math.exp(-TAU*clamp(f,20,sr*.45)/sr);y+=a*(b[i]-y);b[i]=y;}return b;}

/* Free-field blast overpressure, Friedlander form: p(t)=(1-t/T)e^(-a t/T).
   Positive spike, then the negative under-pressure phase. */
function friedlander(n     ,sr     ,T     ,a     ){const b=new Float32Array(n);for(let i=0;i<n;i++){const t=(i/sr)/T;b[i]=(1-t)*Math.exp(-a*t);}return b;}

/* Ideal N-wave: the ballistic shock of a supersonic projectile passing the listener. */
function nwave(n     ,sr     ,T     ){const b=new Float32Array(n),len=Math.max(2,Math.round(T*sr));for(let i=0;i<n;i++)b[i]=i<len?1-2*(i/len):0;return b;}

function modeTone(n     ,sr     ,f     ,tau     ,ph     ){const b=new Float32Array(n);for(let i=0;i<n;i++){const t=i/sr;b[i]=Math.sin(TAU*f*t+ph)*Math.exp(-t/tau);}return b;}

/* Downward-swept tone: the expanding gas sphere drops in pitch as it grows.
   ph0=PI/2 starts the pulse at maximum pressure and decays from there, which is how the
   low-frequency part of a blast actually behaves. Starting at zero phase instead makes the
   waveform peak several milliseconds late and buries the shock under the swell. */
function sweepTone(n     ,sr     ,f0     ,f1     ,tauF     ,tauA     ,ph0      ){const b=new Float32Array(n);let ph=ph0||0;for(let i=0;i<n;i++){const t=i/sr,f=f1+(f0-f1)*Math.exp(-t/tauF);ph+=TAU*f/sr;b[i]=Math.sin(ph)*Math.exp(-t/tauA);}return b;}

/* (Full quality) A bend made at OS.n times the take's rate. A curve (tanh, a clip) makes harmonics, and one above the
   take's Nyquist (half its rate) folds back into the band as a tone the sound never had: a 15 kHz part's third harmonic,
   45 kHz, comes back at 48 - 45 = 3 kHz in a 48 kHz take. Bent at the take's own rate, every overload in the game (the
   shots' crack, a blast's front, an engine's bark, a strike) carried that fold-back as a grit under it. So the take is
   raised to four times its rate by a windowed-sinc interpolator (Blackman, OS.half output samples a side, cut at 0.92 of
   the take's Nyquist), bent there, and brought back down through the same low pass: what the bend makes over the take's
   own band is taken off before it can fold. The bend itself, and so the overload's character, is unchanged. */
const OS     ={n:4,half:16,cut:.92,kernel:null};
function osKernel(){
 if(OS.kernel)return OS.kernel;
 const N=OS.n,L=OS.half*N,fc=.5/N*OS.cut,h=new Float64Array(2*L+1);let sum=0;
 for(let i=-L;i<=L;i++){const s=i===0?2*fc:Math.sin(TAU*fc*i)/(Math.PI*i),w=.42+.5*Math.cos(Math.PI*i/L)+.08*Math.cos(TAU*i/L);h[i+L]=s*w;sum+=s*w;}
 for(let i=0;i<h.length;i++)h[i]/=sum;
 return OS.kernel=h;
}
function bendOS(b     ,f                     ){
 const N=OS.n,h=osKernel(),L=(h.length-1)>>1,n0=b.length,P=Math.ceil(L/N)+2;
 if(!n0)return b;
 /* the take mirrored a kernel's width past each end, so its first and last samples are filtered as its middle is (a
    part of a take, the first 0.4 s of a near thunder, joins the rest with no step) */
 const n=n0+2*P,x=new Float64Array(n);
 for(let i=0;i<n;i++){let k=i-P;if(k<0)k=-k;if(k>=n0)k=2*(n0-1)-k;x[i]=b[Math.max(0,Math.min(n0-1,k))];}
 const m=n*N,up=new Float64Array(m);
 for(let j=0;j<m;j++){let acc=0;const i0=Math.max(0,Math.ceil((j-L)/N)),i1=Math.min(n-1,Math.floor((j+L)/N));for(let i=i0;i<=i1;i++)acc+=x[i]*h[j-i*N+L];up[j]=f(acc*N);}
 for(let i=P;i<P+n0;i++){let acc=0;const c=i*N,k0=Math.max(-L,-c),k1=Math.min(L,m-1-c);for(let k=k0;k<=k1;k++)acc+=up[c+k]*h[k+L];b[i-P]=acc;}
 return b;
}
/* Shock steepening and recording-chain overload both add harmonics; a gunshot that has
   never clipped anything sounds like a balloon. (Full quality) bent at four times the rate (bendOS). */
function saturate(b     ,drive     ){const k=Math.tanh(drive);return bendOS(b,(x        )=>Math.tanh(x*drive)/k);}
/* (Full quality) An AudioParam taken to v from time t with a time constant of tau (4 ms), starting from wherever its own
   automation has it at t (cancelAndHoldAtTime; where a browser lacks it, from its value now): no step in it. */
function glide(p     ,v     ,t     ,tau      ){
 try{if(typeof p.cancelAndHoldAtTime==='function')p.cancelAndHoldAtTime(t);else{p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);}p.setTargetAtTime(v,t,tau||.004);}catch(e){}
}

function fade(b     ,sr     ,t     ){const k=Math.min(b.length,Math.max(2,Math.round(t*sr)));for(let i=0;i<k;i++)b[b.length-1-i]*=.5-.5*Math.cos(Math.PI*i/k);return b;}

/* ---- the voice: its source and its resonator, shared by every voice in the game ----------------------------------
   Fant's LF model of the glottal flow's derivative, shaped by one number, Rd, and Klatt's two-pole resonator for a
   formant. They were written for the spoken voice (voice-source.js, Out loud 7.0.15) and live here so that the scream
   (renderScream) is driven by the same folds as the shout: a scream is the far end of the same effort axis, Rd near
   0.4, not a second model of a voice. Moved unchanged, so every spoken line renders to the sample as it did. */
/* Ra = (−1 + 4.8 Rd)/100, Rk = (22.4 + 11.8 Rd)/100, and Rg from Rd = (1/0.11)(0.5 + 1.2 Rk)(Rk/(4 Rg) + Ra): then in
   parts of a period the peak of the flow at tp = 1/(2 Rg), the folds shut at te = tp(1 + Rk), and the return phase
   ta = Ra. The open phase is E0 e^(αt) sin(πt/tp), the return −(e^(−ε(t−te)) − e^(−ε(1−te)))/(ε ta), with ε from
   ε ta = 1 − e^(−ε(1−te)) and α such that the flow is back where it began at the period's end (no net air in a cycle).
   The table is the flow (the derivative's running sum), normalised so the derivative's closing peak is 1. */
const N_LF=2048,LF=new Map();
function lfTable(Rd     ){
 const key=Math.round(clamp(Rd,.3,2.7)*40);
 let T=LF.get(key);if(T)return T;
 Rd=key/40;
 const Ra=(-1+4.8*Rd)/100,Rk=(22.4+11.8*Rd)/100,Rg=Rk/(4*(.11*Rd/(.5+1.2*Rk)-Ra));
 const tp=1/(2*Rg),te=Math.min(.97,tp*(1+Rk)),ta=Math.max(.002,Ra),tb=1-te,wg=Math.PI/tp;
 let eps=1/ta;for(let i=0;i<40;i++){const x=Math.exp(-eps*tb),f=eps*ta-1+x,df=ta-tb*x;eps=Math.max(1e-3,eps-f/df);}
 const ret=-(1/(eps*ta))*((1-Math.exp(-eps*tb))/eps-tb*Math.exp(-eps*tb));     // the return phase's area (Ee = 1)
 const open=(a     )=>{const s=Math.sin(wg*te),E0=-1/(Math.exp(a*te)*s);return E0*(Math.exp(a*te)*(a*s-wg*Math.cos(wg*te))+wg)/(a*a+wg*wg);};
 let lo=-60,hi=120;for(let i=0;i<80;i++){const m=(lo+hi)/2;if(open(m)+ret>0)lo=m;else hi=m;}
 const alpha=(lo+hi)/2,E0=-1/(Math.exp(alpha*te)*Math.sin(wg*te));
 const E=new Float64Array(N_LF+1);
 for(let i=0;i<=N_LF;i++){const t=i/N_LF;E[i]=t<=te?E0*Math.exp(alpha*t)*Math.sin(wg*t):-(Math.exp(-eps*(t-te))-Math.exp(-eps*tb))/(eps*ta);}
 /* the flow: the derivative summed (trapezium), in units of a whole period, so a step of dφ reads E as ΔU/dφ */
 const U=new Float64Array(N_LF+2);for(let i=1;i<=N_LF;i++)U[i]=U[i-1]+(E[i-1]+E[i])/(2*N_LF);U[N_LF+1]=U[N_LF];
 T={Rd,U,te,tp};LF.set(key,T);
 return T;
}
const flowAt=(T     ,ph     )=>{const x=ph*N_LF,i=Math.min(N_LF,Math.floor(x)),f=x-i;return T.U[i]+(T.U[i+1]-T.U[i])*f;};

function resonator(){
 return{a1:0,a2:0,b0:1,y1:0,y2:0,
  set(f     ,bw     ,sr     ){const r=Math.exp(-Math.PI*bw/sr),th=TAU*Math.min(f,sr*.46)/sr;this.a1=2*r*Math.cos(th);this.a2=-r*r;this.b0=1-this.a1-this.a2;},
  run(x     ){const y=this.b0*x+this.a1*this.y1+this.a2*this.y2;this.y2=this.y1;this.y1=y;return y;}};
}

/* Noise of length `n` whose first `head` samples are drawn from `rnd` exactly as before and whose
   continuation comes from a stream of its own. A layer lengthened to let it decay then consumes
   the same draws from the shared stream as it always did, so every layer after it — and so the
   whole of a report that was already right — comes out sample for sample as it was. */
function longNoise(n     ,head     ,rnd     ,seed     ){
 const out=new Float32Array(Math.max(n,head));
 out.set(noise(head,rnd));
 if(n>head){const more=noise(n-head,mulberry32(seed));out.set(more,head);}
 return out.length===n?out:out.subarray(0,n);
}

/* --------------------------------------------------------------- presets

   charge  : propellant mass proxy in grams. Drives blast size and depth.
   barrel  : barrel length in inches. A shorter barrel leaves more unburnt gas at the
             muzzle, so the report is sharper and brighter. Used as a brightness multiplier.
   body    : centre frequency, Q and decay of the main blast band.
   sub     : the low-frequency thump, swept downward as the gas sphere expands.
   shock   : leading pressure discontinuity.
   modes   : damped receiver/barrel resonances; the metallic identity of the weapon.
   mech    : bolt carrier / action noise, offset in seconds after the shot.
   links   : belt link and ejected case clatter.
   tail    : the weapon's own immediate reflection, before any environment convolution.
   lpFloor : optional floor for the brightness collapse; defaults to 2.6x the blast band.  */
const PRESETS     ={
 m9_9mm:{label:'M9 service pistol',caliber:'9x19 mm',charge:.4,barrel:4.9,dur:.24,
  shock:{T:.00015,amp:.7},hi:{f:6100,tau:.0011,amp:.5},body:{f:1100,q:.9,tau:.0038,amp:.8},
  sub:{f:155,glide:1.7,tauF:.008,tau:.016,amp:.27},modes:[[2050,.009,.16],[3800,.006,.09]],
  mech:{t:.024,tau:.004,amp:.2,f:[1800,3100,4500],q:10},links:null,tail:{amp:.21,tau:.032,f:2100},sat:2,bright:1.1},
 /* Living 1 (police-arms.js): a pump 12-gauge. A heavy charge from a long barrel at low pressure: a deep, round boom
    with less crack than a rifle, and the pump's two strokes after it (the mech, a shell chambered by hand). */
 shotgun_12:{label:'Remington 870 pump shotgun',caliber:'12 gauge 00 buckshot',charge:2.1,barrel:18.5,dur:.42,
  shock:{T:.0003,amp:.6},hi:{f:3900,tau:.0014,amp:.36},body:{f:520,q:.75,tau:.0075,amp:1},
  sub:{f:86,glide:2.2,tauF:.016,tau:.04,amp:.72},modes:[[1180,.012,.14],[2260,.008,.08]],
  mech:{t:.34,tau:.012,amp:.32,f:[900,1650,2700],q:7},links:null,tail:{amp:.38,tau:.07,f:1300},sat:2.2,bright:.85},
 m4a1_556:{label:'M4A1 carbine',caliber:'5.56x45 mm',charge:1.62,barrel:14.5,dur:.36,
  shock:{T:.00022,amp:.85},hi:{f:5200,tau:.0016,amp:.55},
  body:{f:790,q:.85,tau:.0052,amp:1},sub:{f:118,glide:2.4,tauF:.012,tau:.026,amp:.5},
  modes:[[1690,.013,.18],[2950,.009,.12],[4520,.006,.07]],
  mech:{t:.019,tau:.0055,amp:.14,f:[1420,2600,3950],q:11},
  links:null,tail:{amp:.34,tau:.055,f:1700},sat:2.4,bright:1},
 m249_556:{label:'M249 SAW',caliber:'5.56x45 mm',charge:1.68,barrel:18,dur:.38,
  shock:{T:.00025,amp:.78},hi:{f:4700,tau:.0018,amp:.5},
  body:{f:690,q:.8,tau:.0062,amp:1},sub:{f:104,glide:2.5,tauF:.014,tau:.032,amp:.62},
  modes:[[1480,.015,.2],[2610,.01,.13],[3980,.007,.08]],
  mech:{t:.016,tau:.007,amp:.19,f:[1180,2250,3400],q:9},
  links:{count:3,t:.028,spread:.03,amp:.11,f:[3100,4600],tau:.004},
  tail:{amp:.36,tau:.06,f:1550},sat:2.3,bright:.95},
 m240b_762:{label:'M240B machine gun',caliber:'7.62x51 mm',charge:2.95,barrel:24.8,dur:.46,
  shock:{T:.00034,amp:.8},hi:{f:3900,tau:.0021,amp:.42},
  body:{f:455,q:.78,tau:.0092,amp:1},sub:{f:76,glide:2.8,tauF:.02,tau:.048,amp:.92},
  modes:[[1120,.019,.22],[1980,.013,.14],[3150,.008,.08]],
  mech:{t:.024,tau:.009,amp:.21,f:[880,1740,2900],q:8},
  links:{count:4,t:.034,spread:.04,amp:.13,f:[2700,4100],tau:.005},
  tail:{amp:.42,tau:.075,f:1200},sat:2.2,bright:.85},
 m110_762:{label:'M110 SASS',caliber:'7.62x51 mm',charge:2.85,barrel:20,dur:.44,
  shock:{T:.0003,amp:.88},hi:{f:4300,tau:.002,amp:.48},
  body:{f:520,q:.82,tau:.0085,amp:1},sub:{f:84,glide:2.7,tauF:.018,tau:.044,amp:.85},
  modes:[[1260,.018,.2],[2180,.012,.13],[3420,.008,.07]],
  mech:{t:.022,tau:.0085,amp:.17,f:[1020,1960,3120],q:10},
  links:null,tail:{amp:.4,tau:.07,f:1300},sat:2.3,bright:.9},
 launcher_placeholder:{label:'Generic unguided launcher (placeholder)',caliber:'Uncalibrated HEAT model',charge:60,barrel:0,dur:1.1,
  shock:{T:.0011,amp:.6},hi:{f:2600,tau:.004,amp:.3},
  body:{f:165,q:.6,tau:.035,amp:1},sub:{f:44,glide:3.2,tauF:.06,tau:.17,amp:1.1},
  modes:[[320,.05,.16],[610,.03,.1]],
  mech:{t:.05,tau:.02,amp:.08,f:[540,1100,1900],q:6},
  links:null,tail:{amp:.5,tau:.2,f:700},sat:1.9,bright:.6,
  motor:{delay:.03,attack:.02,tau:.34,amp:.45,f:1150,flutter:62}},
 /* The ring-mounted heavy machine gun. Until these two existed the .50 on a Mule and the grenade
    launcher on a Jackal fell back to the light machine gun's report, so the heaviest small arm on
    the field sounded like the lightest. Twelve point seven millimetres is nine times the charge of
    a 5.56: the blast band sits an octave and more lower, the thump is a real one, and the long
    barrel keeps it from being as bright as it is loud. */
 m2hb_127:{label:'M2HB heavy machine gun',caliber:'12.7x99 mm',charge:15,barrel:45,dur:.62,
  shock:{T:.00055,amp:.95},hi:{f:3300,tau:.0026,amp:.36},
  body:{f:330,q:.72,tau:.013,amp:1},sub:{f:58,glide:3,tauF:.028,tau:.07,amp:1},
  modes:[[760,.026,.2],[1420,.017,.13],[2380,.011,.07]],
  mech:{t:.034,tau:.011,amp:.22,f:[640,1300,2250],q:7},
  links:{count:3,t:.05,spread:.05,amp:.14,f:[2200,3500],tau:.006},
  tail:{amp:.46,tau:.1,f:950},sat:2.1,bright:.72,lpFloor:900},
 /* (Sparks) The plasma carbine (plasma-gun.ts). An arc of 1.6 kJ, a pistol's charge, and no powder: a short hard snap. Then
    its coils: six of them on four steel rods (the two modes, a half-kilo mass on 40 MN/m of rod: 1.4 kHz), and the note the
    blow makes running along their winding (coilRun). */
 torus1:{label:'TR-1 plasma carbine',caliber:'argon or neon, .14 g',charge:.35,barrel:11,dur:.62,
  shock:{T:.00013,amp:.6},hi:{f:5600,tau:.0012,amp:.36},
  body:{f:900,q:.8,tau:.0042,amp:.66},sub:{f:126,glide:2.1,tauF:.01,tau:.022,amp:.46},
  modes:[[1430,.0074,.2],[3650,.0045,.1]],mech:null,links:null,tail:{amp:.24,tau:.045,f:1700},sat:2,bright:1,
  coil:{run:13,stiff:1.81,paths:4,back:.62,blow:3200,thin:700,loss:.0028,amp:.92},rise:{from:2300,to:6400,T:.165,amp:.03}},
 /* A 40 mm grenade launcher is not a gun going off so much as a heavy thing being thrown: a low
    muzzle velocity, a small charge in a high-low pressure chamber, so a hollow pop and a thump with
    no crack in it. The round is subsonic, so there is no ballistic crack either (game.js). */
 mk19_40:{label:'Mk 19 grenade launcher',caliber:'40x53 mm',charge:4.5,barrel:16,dur:.5,
  shock:{T:.0009,amp:.45},hi:{f:1900,tau:.002,amp:.16},
  body:{f:210,q:.8,tau:.016,amp:1},sub:{f:62,glide:2.2,tauF:.03,tau:.06,amp:.85},
  modes:[[420,.03,.18],[880,.018,.1]],
  mech:{t:.07,tau:.014,amp:.26,f:[520,980,1700],q:6},
  links:{count:2,t:.12,spread:.06,amp:.12,f:[1500,2600],tau:.008},
  tail:{amp:.4,tau:.09,f:700},sat:1.7,bright:.5,lpFloor:620},

 /* ---- vehicle armament ----------------------------------------------------------------

    Two things separate a gun from a rifle, and both are here rather than in the mix. The
    blast band moves down by roughly an octave per doubling of bore, so a 30 mm sits near
    240 Hz and a 120 mm near 90 Hz where a 5.56 sits near 790. And the report stops being a
    crack and becomes an event with a tail: a shot that is over in 0.36 s at 5.56 takes 2.4 s
    to finish at 120 mm, most of which is the district answering back.

    The action noise is different in kind too. There is no bolt carrier on a tank gun; what
    you hear after the shot is the breech opening and a spent stub case hitting the floor of
    the turret, which is why `mech` is offset by half a second instead of twenty milliseconds. */
 falconet_30:{label:'Falconet 30 autocannon',caliber:'30×173 mm',charge:155,barrel:88,dur:.95,
  shock:{T:.0013,amp:1.25},hi:{f:3000,tau:.0035,amp:.34},
  body:{f:240,q:.7,tau:.022,amp:1},sub:{f:52,glide:3,tauF:.045,tau:.13,amp:.8},
  modes:[[430,.045,.2],[820,.03,.13],[1500,.02,.07]],
  mech:{t:.05,tau:.016,amp:.2,f:[520,980,1700],q:7},
  links:{count:5,t:.06,spread:.05,amp:.18,f:[1600,2600],tau:.006},
  tail:{amp:.5,tau:.16,f:800},sat:2,bright:.6,lpFloor:1150},
 culverin_120:{label:'Culverin 120 mm L/55',caliber:'120×570 mm smoothbore',charge:7800,barrel:216,dur:2.4,
  shock:{T:.004,amp:1.7},hi:{f:1400,tau:.006,amp:.22},
  body:{f:92,q:.55,tau:.09,amp:1},sub:{f:29,glide:3.4,tauF:.09,tau:.42,amp:.95},
  modes:[[140,.09,.22],[255,.06,.13],[430,.04,.07]],
  // Breech opening and the stub case hitting the turret floor, half a second after the shot.
  mech:{t:.55,tau:.05,amp:.16,f:[380,760,1300],q:6},
  links:{count:2,t:.95,spread:.12,amp:.14,f:[520,1150],tau:.02},
  tail:{amp:.68,tau:.45,f:420},sat:1.7,bright:.42,lpFloor:820}
};

/* Impact resonance per material. Shares names with sim.js MAT where they overlap.
   Not terminal-ballistically calibrated.
   7.0.19: concrete, brick and wood ring in a broad band (q about 1), where they rang in a narrow one (2.2-4.5, through
   two passes of the filter): a wall or a timber in place is damped and its modes run together, and the narrow band was a
   hiss with a note in it, and wood's a tonk, a woodblock's. And each third of an octave of that band dies at its own rate,
   T60 = 2.2/(f·eta), the top first, as a thing in place does (eta: a wall's or a timber's loss in place, EST from the
   textbook's ranges: concrete 0.01-0.02, brickwork 0.01-0.03, wood nailed or hung 0.03-0.06); one decay for the whole
   band was a burst of white noise, a hiss at 8 kHz as long as the knock at 250 Hz. These are what is heard of a strike
   until its own take is made (impact-voice.js) and of a blow nothing else voices (a tree felled, a barricade torn at). */
const MATERIALS     ={
 concrete:{f:1650,q:1.2,tau:.028,sub:190,subAmp:.4,grit:.7,bright:5200,eta:.015},
 brick:{f:1280,q:1.1,tau:.032,sub:160,subAmp:.45,grit:.8,bright:4400,eta:.02},
 wood:{f:620,q:1,tau:.055,sub:140,subAmp:.35,grit:.35,bright:3400,eta:.04},
 sand:{f:430,q:1.1,tau:.045,sub:95,subAmp:.5,grit:.95,bright:1800},
 earth:{f:380,q:1,tau:.05,sub:88,subAmp:.55,grit:1,bright:1500},
 steel:{f:2950,q:9,tau:.09,sub:240,subAmp:.25,grit:.3,bright:8200},
 /* A round striking armour is not the same event as one striking a girder: a big plate is
    stiff, heavy and well damped at the top end, so it rings low and long rather than bright
    and short. This is what a hit that did NOT get through sounds like from outside. */
 armor:{f:1750,q:12,tau:.38,sub:135,subAmp:.85,grit:.2,bright:5200},
 flesh:{f:290,q:1.4,tau:.03,sub:110,subAmp:.6,grit:.5,bright:1400},
 /* Senses 2.7: what else a round finds. Window and lamp glass rings high and short; a car door or a
    container side is thin sheet that booms; mud, snow and standing water swallow the round. */
 glass:{f:4200,q:6,tau:.03,sub:300,subAmp:.2,grit:.9,bright:9000},
 metal:{f:1150,q:5,tau:.13,sub:170,subAmp:.4,grit:.4,bright:6000},
 /* 7.0.19: a lorry's cab and a car's body are struck metal of their own (METAL); here only so a name the battle hears
    always has a take, as the sheet's */
 cab:{f:1150,q:5,tau:.13,sub:170,subAmp:.4,grit:.4,bright:6000},
 car:{f:1150,q:5,tau:.13,sub:170,subAmp:.4,grit:.4,bright:6000},
 mud:{f:300,q:.8,tau:.04,sub:80,subAmp:.6,grit:.5,bright:1200},
 snow:{f:350,q:.9,tau:.03,sub:90,subAmp:.4,grit:.3,bright:1100},
 water:{f:900,q:1.2,tau:.06,sub:120,subAmp:.4,grit:.6,bright:3000}
};

/* 7.0.19, struck metal as it is where it stands. 7.0.12 rang a round on metal at five to nine clean modes from a few
   ratios, the lowest dying in half a second: that is a free plate a hand's breadth across, a glockenspiel's bar, hung where
   nothing takes its energy but the air, and every round on a post, a lorry or a hull rang like one (a pitch the ear holds,
   5-14 partials each its own line, three seconds at 2 kHz). What a round strikes in a battle is big, joined, painted and
   loaded, and four things follow from that (the textbook plate, Cremer and Heckl, Fahy); the model is made of them:
     its modes are many    a plate has n = A·√12 / (2·h·c_L) of them a hertz (c_L 5,420 m/s in steel): 0.12 a hertz for 3 m²
                           of 8 mm, a quarter for 1.2 m² of 1.5 mm. Where each mode's width (η·f) is more than the space to
                           the next (over the frequency where η·f·n = 1) they overlap and beat at random, and the ear hears a
                           band of metallic noise with no note in it: a clang, not a bell. There the ring is noise in
                           third-octave bands. Under it, down to the lowest mode of one plate between its edges
                           (π·h·c_L / (√12·w²) for a panel w across), the modes stand apart and each is made as itself; under
                           that only the thing's own few lowest modes ring, a post's or a hull's as a whole, a box's air.
     they are damped       joints, bolts, paint, trim and what is against it take the energy: a loss factor η of 0.005-0.02
                           for built steel, more at the bottom where the joints work hardest, 0.01-0.05 for bare or ribbed
                           sheet, 0.05-0.2 for a trimmed panel, 0.005-0.02 for a hull, against 1e-4 to 1e-3 for a free
                           plate. Each band dies at its own T60 = 2.2 / (f·η): a post's ring lasts a fifth of a second at 1 kHz.
     it radiates from its edges   under its critical frequency f_c = c0² / (1.8·h·c_L) a plate's bending moves the air only
                           in strips along its edges (Maidanik's edge modes): σ = (P·λc / S)·g(√(f/f_c)) of what a piston
                           would, P/S the length of its edges over its area, λc the wavelength at f_c; over f_c, all of it.
                           So a hull radiates nearly all it rings, a post its top, a thin sheet little but its top octave.
     the blow is most of it  a bullet does not bounce off steel, it splashes, in about its length over its speed (25 µs for
                           a 5.56): everything in it, as high as hearing goes. A thick plate takes little of it into its
                           ring (a point's mobility goes as 1/h²: a hull's ring stands 11 dB further under its splash than a
                           post's), and a sheet is holed, so what is heard of it is the hole punched and torn. Then the
                           fragments tick on what is round it, and a car's or a cab's trim and glass knock in their seals.
   Nothing in the world hangs free (no range here has a steel target), so nothing rings as a gong does; one would be the
   same model with A .15, h .01, w .3 and η 8e-4. Modelling choices for a game, as everything in this file: the shapes are
   the physics named, the numbers are the textbook's ranges for the things the world has, EST where no figure was to hand.
     A, h, w    its area (m²), its thickness (m), and the width of one plate between its edges, ribs or stiffeners (m)
     hr         the thickness its bending radiates as, where its ribs or corrugations stiffen it across them (EST)
     eta, slope its loss factor in place at 1 kHz, and how that goes with frequency: η·(f/1 kHz)^slope
     low        its own lowest modes, under its plates': [Hz, η, dB under the ring's onset] (a post's bong, a box's boom,
                a hull's knock; EST, -27 to -35 dB, for one mode is a small share of a ring of hundreds: heard because it
                lasts)
     blow       the splash's peak over the ring's onset (EST for a post, 1.6; a hull's from the mobility; a sheet's the hole's)
     splash     [lowest Hz, highest Hz, decay s, tears]: a hard face's splash is bright and over in half a millisecond; a
                sheet's is the hole, duller and shorter, its petals tearing after it
     ticks, span   the jacket's and the core's fragments ticking on what is round it, over span s, falling away
     rattle     [knocks, span s, level]: trim and glass knocking in their seals, each at a pitch of its own (EST)
   steel is a post, a girder, a hedgehog, a bridge's members, a mast: 3 m² of 8 mm in strips a foot across, joined to more
   steel and to the ground. armor is a carrier's or a tank's hull: 30 mm over 8 m² in panels a metre across, with stowage,
   tracks, liner and crew against it. metal is the sheet of a container, a lorry's body, a clad shed or an open vehicle:
   1.5 mm, ribbed, bare or painted (η 0.02), with a box of air behind it that booms. cab is a lorry's cab (1.2 mm, its
   trim and seals: 0.04); car is a car's body (0.9 mm, its pads, trim and seals: 0.08), the panel that dies soonest. */
const METAL     ={
 steel:{A:3,h:.008,w:.3,eta:.01,slope:-.3,low:[[95,.04,-30],[170,.035,-32],[260,.03,-35]],blow:1.6,splash:[2000,20000,.0005,0],ticks:6,span:.025},
 metal:{A:1.2,h:.0015,hr:.006,w:.3,eta:.02,slope:0,low:[[72,.06,-25],[128,.05,-30]],blow:2.2,splash:[700,4000,.0003,5],ticks:3,span:.008},
 armor:{A:8,h:.03,w:1,eta:.01,slope:-.2,low:[[70,.05,-27],[118,.05,-29]],blow:6,splash:[2500,20000,.0004,0],ticks:8,span:.03},
 cab:{A:1.2,h:.0012,w:.5,eta:.04,slope:0,low:[[80,.1,-27],[135,.08,-30]],blow:2.2,splash:[700,4000,.0003,5],ticks:3,span:.008,rattle:[5,.03,.04]},
 car:{A:1.2,h:.0009,w:.6,eta:.08,slope:0,low:[[75,.12,-27],[128,.1,-30]],blow:2.2,splash:[700,4000,.0003,5],ticks:3,span:.008,rattle:[8,.03,.05]}
};
const C_STEEL=5420;                                   // the longitudinal wave's speed in steel plate, m/s
/* Where a strike's take lands. A short sound is as loud as the energy in its first tenth of a second (the ear's own time
   for one), so a strike lands by that RMS, as struck metal has since 7.0.12: `land` dB, what 7.0.18's metal landed at. A
   strike's blow stands far over its ring, where a bell's does not, so at a ring's loudness it would stand far over full
   scale. Two things keep it in hand:
     the ear's overload, once (overload): the take's top shaped at its own peak by the saturator every strike has had
     (renderShot's, impact-audio.js's), 3 dB off its very top and less below it, so the blow still stands to its ring
     within 3 dB of where the model put it. 7.0.19 first ran it seven times over at a bell's loudness, which crushed the
     splash into a soft 'pff' and brought the tail up with it.
     a ceiling (`ceil`): no strike's blow stands higher than this at its peak; a take whose would comes down whole, a
     little quieter, its blow standing as it was. A strike two metres off must not pull the master's limiter down on the
     rest of the battle for longer than its own sound lasts (measured in the page: at 1.4, a 5.56 on a post, a lorry or a
     hull two metres off does not move it, a .50 by under 2 dB; 7.0.18's bells moved it by up to 5 and 11 dB).
   impact-audio.js's takes are shaped and capped the same way. */
const STRUCK={land:-9.5,ceil:1.4};
function overload(out     ){const p=peak(out);if(!(p>0))return out;gain(out,1/p);saturate(out,1.2);return gain(out,p);}
function landStrike(out     ,sr     ,dB     ,ceil     ){
 const m=Math.min(out.length,Math.round(.1*sr));let s=0;for(let i=0;i<m;i++)s+=out[i]*out[i];
 let g=Math.pow(10,dB/20)/(Math.sqrt(s/m)||1);const p=peak(out)*g;if(p>ceil)g*=ceil/p;
 return gain(out,g);
}
/* How high a blow of `tau` s reaches: about flat to 0.7/tau, then a second-order roll-off (impact-audio.js's own). */
const reachOf=(f     ,tau     )=>1/Math.sqrt(1+Math.pow(f*tau/.7,4));
/* How much of its bending a plate radiates at f, in amplitude (√σ): all of it over its critical frequency fc; under it,
   from its edges (Maidanik): σ = (P·λc/S)·g(α), α = √(f/fc), g = ((1-α²)·ln((1+α)/(1-α)) + 2α) / (4π²·(1-α²)^1.5),
   which is α/π² low down and rises to meet 1 at fc. ps: the length of its edges over its area, 1/m. */
function radiation(f     ,fc     ,ps     ){
 if(f>=fc)return 1;const a=Math.min(.98,Math.sqrt(f/fc)),a2=a*a;
 const g=((1-a2)*Math.log((1+a)/(1-a))+2*a)/(4*Math.PI*Math.PI*Math.pow(1-a2,1.5));
 return Math.sqrt(Math.min(1,ps*(SPEED_OF_SOUND/fc)*g));
}
/* The dense ring of a thing with too many modes to tell apart: noise in third-octave bands from lo to hi, each starting at
   once at level(f) and dying at its own rate (an amplitude's time constant 1/(π·f·η), so T60 = 2.2/(f·η)), each band run
   only until it is 60 dB under the loudest. Added into out; a band's noise through two passes of its filter, so its
   skirts do not carry a low band's long tail up into a high band that has died. */
function bandsInto(out     ,sr     ,rnd     ,lo     ,hi     ,eta     ,level     ){
 for(let f=lo;f<Math.min(hi,sr*.45);f*=1.2599){const a=level(f);if(!(a>1e-3))continue;
  const tau=1/(Math.PI*f*eta(f)),n=Math.min(out.length,Math.round(tau*Math.log(a/1e-3)*sr));if(n<8)continue;
  const b=noise(n,rnd);filt(b,bq('bp',f*(.97+.06*rnd()),4.32,sr),2);
  const r=Math.exp(-1/(tau*sr));let e=a;for(let i=0;i<n;i++){out[i]+=b[i]*e;e*=r;}}
 return out;
}
/* A struck metal's own figures: its modes a hertz, one plate's lowest mode, where its modes overlap, its loss factor at
   f, each band's level at the onset (what it radiates, times how high the blow reaches), and how long its take runs: the
   longest of its rings' and its low modes' times to 60 dB down. */
function metalModel(M     ,contact     ){
 const fc=SPEED_OF_SOUND*SPEED_OF_SOUND/(1.8*(M.hr||M.h)*C_STEEL),ps=2/M.w+2/Math.sqrt(M.A);
 const n=M.A*Math.sqrt(12)/(2*M.h*C_STEEL),f1=Math.PI*M.h*C_STEEL/(Math.sqrt(12)*M.w*M.w);
 const fM=clamp(Math.pow(Math.pow(1000,M.slope)/(M.eta*n),1/(1+M.slope)),100,4000);
 const eta=(f     )=>M.eta*Math.pow(f/1000,M.slope),level=(f     )=>radiation(f,fc,ps)*reachOf(f,contact);
 let len=.05;
 for(let f=Math.max(f1,60);f<16000;f*=1.2599){const a=level(f);if(a>1e-3)len=Math.max(len,Math.log(a/1e-3)/(Math.PI*f*eta(f)));}
 for(const [f,e] of M.low)len=Math.max(len,7/(Math.PI*f*e));
 return{fc,n,f1,fM,eta,level,len:Math.min(1.6,len)+.03};
}
function metalLength(material     ,contact     ){return metalModel(METAL[material]||METAL.steel,contact||2.5e-5).len;}
/* A decaying sine added into out, as modeTone's, by the resonator's recurrence: each sample is 2·r·cos(w) of the last less
   r² of the one before, two multiplies where modeTone takes a sine and an exponential. Two seconds of ten modes, five takes,
   were 120 ms of the first metal hit of a battle; this way they are a few. */
function ringInto(out     ,n     ,sr     ,f     ,tau     ,ph     ,a     ){
 const w=TAU*f/sr,r=Math.exp(-1/(tau*sr)),c=2*r*Math.cos(w),r2=r*r;
 let y2=a*Math.sin(ph),y1=a*r*Math.sin(w+ph);n=Math.min(n,out.length);
 if(n>0)out[0]+=y2;if(n>1)out[1]+=y1;
 for(let i=2;i<n;i++){const y=c*y1-r2*y2;out[i]+=y;y2=y1;y1=y;}
}
const gauss=(rnd     )=>Math.sqrt(-2*Math.log(rnd()+1e-12))*Math.cos(TAU*rnd());
/* The strike itself, unscaled, into a new buffer: the ring, the splash and what it throws.
   contact: the blow's length, s. A projectile's (under a tenth of a millisecond: a rifle round's 25 µs, a fragment's, a
   .50's) splashes and throws fragments; a slab's (a landing craft's ramp on its stops, 2 ms) does neither, it knocks, and
   rings only as high as its blow reaches. The level and the length are fixed by the metal alone: a harder blow is louder,
   and heard for longer only because it takes longer to fall under the noise of the place, not because it rings longer. */
function metalStrike(material     ,sr     ,rnd     ,contact     ){
 const M=METAL[material]||METAL.steel,K=metalModel(M,contact),n=Math.round(K.len*sr),out=new Float32Array(n);
 bandsInto(out,sr,rnd,K.fM,16000,K.eta,K.level);
 /* under the overlap, each of its plates' modes as itself, at its density, at random about the bands' level (the bands'
    sum has a power a hertz of about a²/(2·sr), so a mode's mean square is a²/(sr·n)) */
 const per=1/Math.sqrt(sr*K.n);
 for(let f=Math.max(K.f1,60)*(1+.2*rnd());f<K.fM;f+=(.3+1.4*rnd())/K.n){const tau=1/(Math.PI*f*K.eta(f));
  ringInto(out,Math.round(tau*7*sr),sr,f,tau,rnd()*TAU,K.level(f)*per*gauss(rnd));}
 const top=peak(out)||1;
 for(const [f0,e,db] of M.low){const f=f0*(.95+.1*rnd()),tau=1/(Math.PI*f*e);ringInto(out,Math.round(tau*7*sr),sr,f,tau,rnd()*TAU,top*Math.pow(10,db/20));}
 if(contact<1e-4){
  /* the splash, as high as the blow reaches; a sheet's hole tearing open after it, its petals parting */
  const [lo,hi,dec,tears]=M.splash,b=noise(Math.round(.003*sr),rnd);
  for(let i=0;i<b.length;i++){const t=i/sr;b[i]*=Math.exp(-t/dec)*Math.min(1,t/.00003);}
  for(let j=0;j<tears;j++){const q=noise(Math.round(.0004*sr),rnd);env(q,sr,.00001,.00008,1);filt(q,bq('bp',2000+5000*rnd(),1.2,sr));
   mix(b,norm(q),Math.round((.0002+.0015*rnd())*sr),.25+.35*rnd());}
  filt(b,bq('hp',lo,.7,sr));filt(b,bq('lp',clamp(Math.min(hi,.7/contact),1500,sr*.45),.7,sr));
  mix(out,norm(b),0,M.blow*top);
  /* its fragments, ticking on what is round it, fewer and fainter as they go */
  for(let j=0;j<M.ticks;j++){const x=Math.pow(rnd(),.7),q=noise(Math.round(.002*sr),rnd);
   env(q,sr,.00002,.0003,1);filt(q,bq('bp',1500+rnd()*5000,1.5,sr));
   mix(out,norm(q),Math.round((.002+x*M.span)*sr),M.blow*top*.12*(.3+.7*rnd())*(1-.6*x));}
  /* trim and glass knocking in their seals, each at its own pitch, so no one pitch buzzes */
  if(M.rattle)for(let j=0;j<M.rattle[0];j++){const x=rnd(),q=noise(Math.round(.0015*sr),rnd);
   env(q,sr,.00002,.0003+.0003*rnd(),1);filt(q,bq('bp',2000+4000*rnd(),1.5,sr));
   mix(out,norm(q),Math.round((.006+x*M.rattle[1])*sr),M.blow*top*M.rattle[2]*(.4+.6*rnd())*(1-.8*x));}
 }else{
  /* a slab's blow: the contact itself, a low knock as long as it lasts */
  const q=noise(Math.round(contact*4*sr),rnd);env(q,sr,contact/2,contact,1);filt(q,bq('lp',.7/contact,.7,sr),2);
  mix(out,norm(q),0,M.blow*top*.5);
 }
 filt(out,bq('hp',40,.7,sr));
 return out;
}
function renderMetal(material     ,opt     ){
 opt=opt||{};
 const sr=opt.sampleRate||48000;
 const rnd=mulberry32((opt.seed==null?3:opt.seed)+(opt.variation||0)*7919+101);
 const energy=clamp(opt.energy==null?1:opt.energy,.2,4);
 const out=metalStrike(material,sr,rnd,opt.contact||2.5e-5);
 fade(out,sr,.02);
 /* Its top into the ear's overload once, then it lands as loud as a metal strike did, under a strike's ceiling
    (STRUCK). The energy is its level and nothing else. */
 return gain(landStrike(overload(out),sr,STRUCK.land,STRUCK.ceil),Math.sqrt(energy));
}

function preset(key     ){return PRESETS[key]||PRESETS.m4a1_556;}

/* A handgun's report from its load (Living 2, pistols.js registers one per gun of its catalogue). The M9's preset
   above is the anchor: a gun with the M882 load's powder (0.36 g), a 9 mm bore at 235 MPa and a 4.9 in barrel comes out
   as m9_9mm to the sample. From it, by the direction the physics goes (the scale of each is a modelling choice, as
   every number in this file is):
     - more powder, and a shorter barrel to burn it in, leaves more gas at the muzzle: a harder shock, more of the
       brilliant spit and more saturation (the muzzle-blast index, powder over the root of the barrel's length);
     - a wider bore at lower pressure (a .45, a .455) puts the blast band and the thump lower and slower; a high
       pressure (a .357, a Tokarev) puts them up and brightens the whole;
     - the action after the shot is the slide's, heavier and lower for a 1911's, a toggle's for a Luger, and none for a
       revolver, whose cylinder turned before the shot; a revolver also vents part of its blast sideways at the gap
       between the cylinder and the barrel, a second hissing spit at the same instant (`gap`), and loads by its own
       cylinder (`revolver`, renderReload).
   o = {label, caliber, charge (g of powder), barrel (in), bore (mm), mpa (chamber pressure), action: 'slide' | 'heavy' |
   'light' | 'toggle' | 'revolver'}. */
const PISTOL_ANCHOR={charge:.36,bore:9.02,mpa:235,barrel:125/25.4};   // the M9: M882's powder, 9.02 mm, 235 MPa, 125 mm
function pistolReport(o     ){
 const A=PISTOL_ANCHOR,c=Math.max(.05,(o.charge||A.charge)/A.charge),b=(o.bore||A.bore)/A.bore,pr=(o.mpa||A.mpa)/A.mpa,bl=(o.barrel||A.barrel)/A.barrel;
 const blast=c/Math.sqrt(bl),rev=o.action==='revolver';
 const k=o.action==='heavy'?.85:o.action==='light'?1.12:o.action==='toggle'?.92:1;
 const r=(v     )=>Math.round(v*1e5)/1e5;
 return{label:o.label||'Pistol',caliber:o.caliber||'',charge:r(.4*c),barrel:o.barrel||A.barrel,dur:r(clamp(.24*Math.pow(c,.15),.16,.34)),
  shock:{T:r(.00015*Math.pow(c,1/3)*Math.sqrt(b)),amp:r(.7*Math.pow(blast,.3))},
  hi:{f:r(6100*Math.pow(pr,.15)*Math.pow(b,-.3)),tau:r(.0011*Math.pow(c,.2)),amp:r(.5*Math.pow(blast,.35))},
  body:{f:r(1100*Math.pow(b,-.6)*Math.pow(pr,.25)*Math.pow(c,-.15)),q:.9,tau:r(.0038*b*Math.pow(c,.3)),amp:.8},
  sub:{f:r(155*Math.pow(b,-.6)*Math.pow(pr,.2)),glide:1.7,tauF:r(.008*Math.pow(c,.3)),tau:r(.016*Math.pow(c,.35)*b),amp:r(.27*Math.sqrt(c)*b)},
  modes:rev?[[1500,.012,.18],[2700,.008,.1]]:[[r(2050*k),.009,.16],[r(3800*k),.006,.09]],
  mech:rev?null:o.action==='toggle'?{t:.02,tau:.005,amp:.24,f:[1500,2600,3900],q:8}
   :{t:r(.024*(o.action==='heavy'?1.15:1)),tau:.004,amp:o.action==='heavy'?.22:.2,f:[1800,3100,4500].map(x=>r(x*k)),q:10},
  gap:rev?{amp:r(.45*Math.pow(blast,.4)),f:4800,tau:.0009}:null,revolver:rev||undefined,
  links:null,tail:{amp:.21,tau:r(.032*Math.pow(c,.2)),f:r(2100*Math.pow(b,-.4))},
  sat:r(clamp(2+.3*Math.log2(blast),1.7,2.6)),bright:r(clamp(1.1*Math.pow(pr,.2)*Math.pow(bl,-.2),.8,1.4))};
}

/* ------------------------------------------------------------- renderers */

/* One muzzle report at the reference distance. Distance, occlusion and environment are
   applied at playback, not baked in, so the same buffer serves every range. */
function renderShot(key     ,opt     ){
 opt=opt||{};
 const p=Object.assign({},preset(key),opt.override||{}),sr=opt.sampleRate||48000;
 const rnd=mulberry32((opt.seed==null?1:opt.seed)*2654435761+(opt.variation||0)*40503);
 const n=Math.round((opt.duration||p.dur)*sr),out=new Float32Array(n),blast=new Float32Array(n);
 const j=(a     )=>1+(rnd()*2-1)*a;                                   // shot-to-shot variation
 const barrelBright=p.barrel?clamp(20/Math.max(7,p.barrel),.7,1.5):1;

 // 1. Leading shock: the pressure discontinuity that makes the onset read as an explosion.
 const shock=friedlander(Math.round(.03*sr),sr,p.shock.T*j(.14),1.7);
 filt(shock,bq('hp',140,.6,sr));
 mix(blast,norm(shock),0,p.shock.amp*barrelBright);

 // 2. High band: the brief brilliant spit of escaping gas.
 const hi=noise(Math.round(.02*sr),rnd);
 env(hi,sr,.00008,p.hi.tau*j(.15),1);
 filt(hi,bq('hp',p.hi.f*j(.08),.7,sr));
 mix(blast,norm(hi),Math.round(.0002*sr),p.hi.amp*barrelBright*p.bright);

 /* Every layer runs until it has died away, not to a fixed length. The body was a fixed 0.14 s,
    the sub-thump 0.25 s and each ringing mode at most 0.2 s, which is plenty for a rifle, whose
    layers are gone in a twentieth of a second — and it cut a 120 mm gun's thump off at a quarter
    of a second while it was still at nearly full level (−5 dB), its body at −13 dB and its first
    barrel mode at −19 dB, and an autocannon's and a launcher's thump at −13 to −17 dB. That is a
    report that stops dead instead of rolling away. Each layer is now as long as its own decay
    takes to reach about −60 dB (seven time constants), within the report's length; the small arms
    come out sample for sample as they were, because their layers were already that short. */
 const until=(tau     ,atLeast     )=>Math.round(Math.max(atLeast,Math.min(p.dur,tau*7))*sr);

 // 3. Main blast body, centred on this caliber's blast peak.
 const body=longNoise(until(p.body.tau,.14),Math.round(.14*sr),rnd,(opt.seed||1)*7919+(opt.variation||0)*104723+11);
 env(body,sr,.00012,p.body.tau*j(.1),1);
 filt(body,bq('bp',p.body.f*j(.07),p.body.q,sr),2);
 filt(body,bq('lowshelf',260,.7,sr,5));
 mix(blast,norm(body),0,p.body.amp);

 // 4. Sub thump, gliding down as the gas sphere expands.
 const sub=sweepTone(until(p.sub.tau,.25),sr,p.sub.f*p.sub.glide,p.sub.f*j(.05),p.sub.tauF,p.sub.tau,Math.PI/2);
 mix(blast,norm(sub),Math.round(.0004*sr),p.sub.amp);

 // 5. Receiver and barrel resonances: the weapon's metallic identity.
 for(const m of p.modes){const t=modeTone(Math.round(Math.min(p.dur,m[1]*9)*sr),sr,m[0]*j(.03),m[1],rnd()*TAU);mix(blast,t,Math.round(.0003*sr),m[2]*p.bright);}

 // 5b. A revolver's cylinder gap: the blast that leaves sideways at the same instant (pistolReport). Only a preset
 //     with a gap draws anything here, so every other report comes out as it was.
 if(p.gap){const g=noise(Math.round(.012*sr),rnd);env(g,sr,.00005,p.gap.tau*j(.15),1);filt(g,bq('hp',p.gap.f*j(.08),.8,sr));mix(blast,norm(g),Math.round(.0001*sr),p.gap.amp*p.bright);}

 // 5c. (Sparks) A coil gun's windings, and its bank filling again (coilRun). Only a preset with a coil draws anything here.
 if(p.coil){
  mix(out,coilRun(n,sr,rnd,p.coil),0,p.coil.amp);
  const R=p.rise;if(R){const w=sweepTone(Math.round(R.T*sr),sr,R.from*j(.03),R.to,R.T*.6,R.T*1.2);env(w,sr,.02,R.T,1);fade(w,sr,.02);mix(out,w,Math.round(.012*sr),R.amp);}
 }

 // Brightness collapse, then shock steepening. Applied to the blast only, so the action
 // noise that follows stays crisp.
 /* Brightness collapse. The floor defaults to a multiple of the blast band, which is right
    for small arms but wrong for a gun: tying it to a 92 Hz body would drop the collapse to
    239 Hz, and a one-pole that low smears the shock front over several milliseconds, so the
    report peaks late and stops reading as a gun at all. A large-calibre blast keeps real
    mid-band content for tens of milliseconds, so those presets set `lpFloor` explicitly. */
 sweepLP(blast,sr,20000*p.bright,p.lpFloor||p.body.f*2.6,.007);
 saturate(blast,p.sat);
 mix(out,blast,0,1);

 // 6. Action noise: bolt carrier travel, unlocking, feed. Arrives after the report.
 if(p.mech){
  const mech=noise(Math.round(.06*sr),rnd);
  env(mech,sr,.0004,p.mech.tau*j(.18),1);
  const res=new Float32Array(mech.length);
  for(const f of p.mech.f){const band=mech.slice();filt(band,bq('bp',f*j(.05),p.mech.q,sr));for(let i=0;i<res.length;i++)res[i]+=band[i];}
  filt(res,bq('hp',400,.7,sr));
  mix(out,norm(res),Math.round(p.mech.t*j(.2)*sr),p.mech.amp);
 }

 // 7. Belt links and ejected case clatter.
 if(p.links)for(let k=0;k<p.links.count;k++){
  const tick=noise(Math.round(.02*sr),rnd);
  env(tick,sr,.0002,p.links.tau*j(.4),1);
  filt(tick,bq('bp',p.links.f[k%p.links.f.length]*j(.15),7,sr));
  mix(out,norm(tick),Math.round((p.links.t+rnd()*p.links.spread)*sr),p.links.amp*(.5+rnd()*.7));
 }

 // 8. Rocket motor, if this preset has one.
 if(p.motor){
  const motor=noise(Math.round(Math.min(p.dur,p.motor.tau*4)*sr),rnd);
  for(let i=0;i<motor.length;i++)motor[i]*=1+.35*Math.sin(TAU*p.motor.flutter*i/sr);
  env(motor,sr,p.motor.attack,p.motor.tau,1);
  filt(motor,bq('lp',p.motor.f,.8,sr),2);
  filt(motor,bq('hp',110,.7,sr));
  mix(out,norm(motor),Math.round(p.motor.delay*sr),p.motor.amp);
 }

 // 9. The weapon's own immediate reflection, kept short: the environment adds the rest.
 const tail=noise(Math.round(Math.min(p.dur,p.tail.tau*6)*sr),rnd);
 env(tail,sr,.002,p.tail.tau,1);
 filt(tail,bq('lp',p.tail.f,.7,sr),2);
 filt(tail,bq('hp',120,.7,sr));
 mix(out,norm(tail),Math.round(.004*sr),p.tail.amp);

 filt(out,bq('hp',38,.7,sr));                                  // drop the DC the blast leaves behind
 fade(out,sr,p.coil?.2:.008);                                   // (the wire is still falling through 500 Hz at the end: it is let down, not cut)
 return norm(out,.92);
}

/* ---- (Sparks) the plasma carbine ---------------------------------------------------------------------------------------

   THE COIL. The films' blaster was a hammer on the guy wire of a wireless mast, and this gun makes the same sound by itself: every
   shot is a blow on thirteen metres of copper wire. A bend runs along a stiff wire the faster the shorter it is, so of a
   blow at one end the top arrives first and the bottom last: a note, falling. For a wire of bending stiffness EI and mass m
   a metre, w = K k^2 with K = sqrt(EI/m), which is a quarter of its thickness times the speed of sound in it (2 mm of
   copper: .0005 m x 3,614 m/s = 1.81 m2/s), a bend goes at 2 sqrt(K w), and after l metres what is heard at t is
        f(t) = l^2 / (8 pi K t^2)          13 m: 5 kHz at 27 ms, 1.6 kHz at 48, 500 Hz at 86
   and again off the ends, having gone 3 l, 5 l, 7 l: nine, twenty-five and forty-nine times as slow. How loud each part of
   it is: the root of how fast the note is falling, times what a push of a third of a millisecond has in it at that
   pitch, times how well so thin a thing shakes the air, less the wire's own loss on the way.

   {run: metres of wire, stiff: K, paths, back: what an end sends back, blow and thin: Hz, loss} */
function coilRun(n        ,sr        ,rnd            ,C     ){
 const out=new Float32Array(n),a0=C.run*C.run/(8*Math.PI*C.stiff)*(1+(rnd()-.5)*.09);
 for(let k=0;k<C.paths;k++){
  const a=a0*(2*k+1)*(2*k+1),g=Math.pow(C.back,k),ph=rnd()*TAU;
  for(let i=Math.ceil(Math.sqrt(a/Math.min(17000,sr*.42))*sr);i<n;i++){
   const t=i/sr,f=a/(t*t);if(f<80)break;
   const blow=1/(1+f*f/(C.blow*C.blow)),gives=f*f/(f*f+C.thin*C.thin);
   out[i]+=g*Math.sqrt(2*a/(t*t*t))*blow*gives*Math.exp(-Math.PI*C.loss*f*t)*Math.sin(ph-TAU*a/t);
  }
 }
 return norm(out);
}
/* THE STRIKE. A tenth of a gram of whatever it met boils off at once: a crack like a firecracker's, a thump under it, and then
   the melt it threw, spitting as each drop goes out, with a hiss below that. */
function renderBoil(opt     ){
 opt=opt||{};
 const sr=opt.sampleRate||48000,rnd=mulberry32((opt.seed==null?17:opt.seed)+(opt.variation||0)*7919+409),n=Math.round(.85*sr),out=new Float32Array(n);
 const front=new Float32Array(Math.round(.16*sr));
 mix(front,filt(friedlander(Math.round(.03*sr),sr,.00021*(1+rnd()*.3),1.5),bq('hp',120,.6,sr)),0,1);
 const crack=noise(Math.round(.014*sr),rnd);env(crack,sr,.00005,.0013,1);filt(crack,bq('hp',2300,.7,sr));mix(front,norm(crack),0,.7);
 const body=noise(front.length,rnd);env(body,sr,.0001,.0085,1);filt(body,bq('bp',640*(1+(rnd()-.5)*.2),.7,sr),2);mix(front,norm(body),0,.8);
 mix(front,sweepTone(front.length,sr,210,92,.012,.021,Math.PI/2),0,.5);
 saturate(front,2);mix(out,front,0,1);
 /* the drops: many at first and small, fewer and later; as in any spitting pan a few are far louder than the rest */
 for(let t=.006;t<.7;){
  t+=-Math.log(1-rnd()*.999)/(1100*Math.exp(-t/.075)+75*Math.exp(-t/.26));if(t>=.7)break;
  const f=2400+7000*rnd(),tau=.00018+.0009*rnd()*rnd(),len=Math.round(tau*8*sr),i0=Math.round(t*sr),g=.32*Math.pow(rnd(),3.2)*Math.exp(-t/.3),ph=rnd()*TAU;
  for(let i=0;i<len&&i0+i<n;i++){const x=i/sr;out[i0+i]+=g*Math.exp(-x/tau)*Math.sin(TAU*f*x+ph);}
 }
 const hiss=noise(Math.round(.6*sr),rnd);env(hiss,sr,.012,.13,1);filt(hiss,bq('hp',4200,.6,sr));mix(out,norm(hiss),Math.round(.004*sr),.055);
 filt(out,bq('hp',60,.7,sr));fade(out,sr,.03);return norm(out,.85);
}
/* THE VENT. The shutters clack open, a blower no bigger than a hair dryer's runs up, twenty-eight litres of air a second go out
   between the fins, and the metal ticks as it draws in. */
function renderVent(opt     ){
 opt=opt||{};
 const sr=opt.sampleRate||48000,rnd=mulberry32((opt.seed==null?19:opt.seed)+(opt.variation||0)*6151+77),n=Math.round(2.4*sr),out=new Float32Array(n);
 /* the air: loud where the slots are thin (a fifth of the speed over the width: .2 x 34 m/s / .8 mm = 8.5 kHz), full at once and
    let down as the throat cools; a little unsteady, as air is */
 const air=noise(n,rnd),low=noise(n,rnd);filt(air,bq('bp',7600,.55,sr));filt(low,bq('bp',1500,.6,sr));norm(air);norm(low);
 let slow=0;for(let i=0;i<n;i++){const t=i/sr;slow+=(rnd()*2-1-slow)*.0009;const flow=(1-Math.exp(-t/.035))*Math.exp(-t/1.15)*(t>1.95?Math.exp(-(t-1.95)/.07):1)*(1+7*slow);out[i]=(air[i]*.6+low[i]*.42)*flow;}
 /* the blower: nine blades, up to twenty thousand turns a minute in a fifth of a second, and down again when it is cut */
 let ph=0;for(let i=0;i<n;i++){const t=i/sr,w=(1-Math.exp(-t/.11))*(t>1.9?Math.exp(-(t-1.9)/.22):1);ph+=TAU*3000*w/sr;out[i]+=.05*w*w*(Math.sin(ph)+.45*Math.sin(2*ph+.7)+.2*Math.sin(3*ph));}
 const clack=noise(Math.round(.03*sr),rnd);env(clack,sr,.0002,.0032,1);filt(clack,bq('bp',2100,2.2,sr));mix(out,norm(clack),0,.75);
 const shut=noise(Math.round(.03*sr),rnd);env(shut,sr,.0002,.0028,1);filt(shut,bq('bp',2500,2.4,sr));mix(out,norm(shut),Math.round(2.02*sr),.5);
 for(let k=0,m=5+Math.floor(rnd()*4);k<m;k++){const t=.5+1.75*Math.pow(rnd(),.7);mix(out,modeTone(Math.round(.05*sr),sr,3800+3600*rnd(),.006+.006*rnd(),rnd()*TAU),Math.round(t*sr),.1+.16*rnd());}
 filt(out,bq('hp',90,.7,sr));fade(out,sr,.04);return norm(out,.7);
}

/* Supersonic ballistic crack. Heard only near the trajectory, and downrange it arrives
   BEFORE the muzzle blast. miss = perpendicular distance from the listener to the path. */
function renderCrack(opt     ){
 opt=opt||{};
 const sr=opt.sampleRate||48000,rnd=mulberry32(opt.seed==null?7:opt.seed),miss=clamp(opt.miss==null?5:opt.miss,.3,60);
 // N-wave duration grows with miss distance: a close pass is a shorter, sharper shock.
 const T=clamp(.00012*Math.pow(miss,.28)*(opt.caliber||1),.00008,.0012);
 const n=Math.round(.12*sr),out=new Float32Array(n);
 const N=nwave(Math.round(.004*sr),sr,T);
 filt(N,bq('lp',clamp(16000/Math.pow(miss,.35),2200,18000),.8,sr));
 filt(N,bq('hp',260,.7,sr));
 mix(out,norm(N),0,1);
 // Turbulent wake behind the shock.
 const wake=noise(Math.round(.05*sr),rnd);
 env(wake,sr,.0003,.0055,1);
 filt(wake,bq('bp',clamp(3200/Math.pow(miss,.2),700,4200),1.1,sr));
 mix(out,norm(wake),Math.round(T*sr),.32);
 saturate(out,1.6);
 fade(out,sr,.006);
 return norm(out,.9);
}

function renderImpact(material     ,opt     ){
 opt=opt||{};
 if(METAL[material]&&!opt.noise)return renderMetal(material,opt);
 const m=MATERIALS[material]||MATERIALS.concrete,sr=opt.sampleRate||48000;
 const rnd=mulberry32((opt.seed==null?3:opt.seed)+(opt.variation||0)*7919);
 const energy=clamp(opt.energy==null?1:opt.energy,.2,4);
 /* A struck plate rings for as long as it rings. The buffer was a fixed 0.3 s and the ring in it a
    fixed 0.2 s, so a round off armour — "low and long", a 0.38 s decay — was chopped at a fifth of a
    second while still at −5 dB, and steel and sheet metal at −13 to −19 dB: a clank that stopped
    dead. The ring now runs to about −55 dB, capped at two seconds; earth, brick and flesh, which are
    over in a few hundredths, are the length they always were. */
 /* A thing in place (eta) rings as it is damped, not as hard as it is hit: its take runs until its 250 Hz third has
    fallen 40 dB. */
 const ringFor=m.eta?clamp(Math.log(100)/(Math.PI*250*m.eta),.2,1):clamp(m.tau*energy*6.4,.2,2);
 const n=Math.round(Math.max(.3,ringFor+.02)*sr),out=new Float32Array(n);
 const hit=noise(Math.round(.04*sr),rnd);
 env(hit,sr,.00006,.0022*energy,1);
 filt(hit,bq('bp',m.bright,.8,sr));
 mix(out,norm(hit),0,.7*m.grit);
 if(m.eta){
  /* its band as thirds of an octave (bandsInto), each as loud as the band's filter lets it be and dying at its own rate */
  const ring=bandsInto(new Float32Array(n),sr,rnd,100,Math.min(16000,m.bright*2),()=>m.eta,(f     )=>1/Math.sqrt(1+m.q*m.q*Math.pow(f/m.f-m.f/f,2)));
  mix(out,norm(ring),0,1);
 }else{
  const ring=longNoise(Math.round(ringFor*sr),Math.round(.2*sr),rnd,((opt.seed==null?3:opt.seed)+(opt.variation||0)*7919)*13+5);
  env(ring,sr,.0002,m.tau*energy,1);
  filt(ring,bq('bp',m.f,m.q,sr),2);
  mix(out,norm(ring),0,1);
 }
 const thud=sweepTone(Math.round(.12*sr),sr,m.sub*2.2,m.sub,.008,.022*energy,Math.PI/2);
 mix(out,norm(thud),0,m.subAmp*energy);
 const debris=noise(Math.round(.18*sr),rnd);
 env(debris,sr,.004,.045,2);
 filt(debris,bq('bp',m.bright*.8,1.4,sr));
 mix(out,norm(debris),Math.round(.01*sr),.12*m.grit);
 filt(out,bq('hp',70,.7,sr));
 saturate(out,1.5);
 fade(out,sr,.01);
 return norm(out,.85);
}

function renderRicochet(opt     ){
 opt=opt||{};
 const sr=opt.sampleRate||48000,seed=opt.seed==null?11:opt.seed;
 /* The whine is let die away (0.8 s) rather than cut off at 0.42 s at −24 dB, which is what made a
    ricochet end in a click. */
 const rnd=mulberry32(seed+(opt.variation||0)*104729),n=Math.round(.9*sr),out=new Float32Array(n);
 mix(out,renderImpact(opt.material||'concrete',{sampleRate:sr,seed:seed+1,variation:opt.variation,energy:.7}),0,.8);
 // The whine: a destabilised, spinning round, pitch falling as it departs.
 const f0=1400+rnd()*1600,whine=sweepTone(Math.round(.8*sr),sr,f0,f0*(.25+rnd()*.2),.16,.15);
 const wob=new Float32Array(whine.length),rate=14+rnd()*6;
 for(let i=0;i<whine.length;i++)wob[i]=whine[i]*(1+.4*Math.sin(TAU*rate*i/sr));
 filt(wob,bq('bp',f0*.6,1.2,sr));
 mix(out,norm(wob),Math.round(.006*sr),.55);
 fade(out,sr,.03);
 /* Struck metal (7.0.19) lands by its first tenth of a second's loudness, with its splash standing well over it: scaled
    to its peak, as the rest are, the whine would come out ten decibels under where it was. So it is left as mixed. */
 return METAL[opt.material]?out:norm(out,.8);
}

/* ------------------------------------------------------------- detonation

   What actually makes a high-explosive burst sound like one, in the order the ear gets it:

   1. The shock front. A detonation front reaches the listener as a pressure discontinuity
      with a rise time under a millisecond, which is faster than any microphone, any speaker
      and most of the ear. Everything downstream of it overloads. That overload — not the
      loudness — is what reads as "harsh", so the front is deliberately driven hard into
      asymmetric saturation rather than being mixed in politely underneath the body.
   2. The crack riding on it. Broadband, gone in two milliseconds. This is the layer that was
      missing before, and it is the difference between a snap and a thud.
   3. The gas sphere. A few kilos of explosive make a fireball that expands, overshoots,
      collapses and rebounds, so the low frequency SWEEPS DOWN rather than sitting still.
   4. The combustion roar behind it: mid-band, turbulent, amplitude-modulated by the eddies.
   5. The ground reflection, ten to thirty milliseconds later depending on how high the burst
      was. It is the second thump people hear and do not consciously notice.
   6. The town. Four or five discrete slaps off walls between eighty milliseconds and a second
      and a half, each duller than the last. A burst in a street sounds enormous because of
      these; the same charge in a field sounds small.
   7. Debris. Masonry, grit and fragments coming back down for the better part of two seconds,
      dense at first and thinning out. This is most of the perceived size of the thing.

   Modelling choices for a game, not measured ordnance acoustics. `size` is a blast-radius
   scale, roughly 0.6 for a grenade through 4 for a heavy shell. */
/* (Full quality) takes of each size of burst: six, not two, so a barrage is not two blasts over and over */
const BLAST_TAKES=6;
function renderExplosion(opt     ){
 opt=opt||{};
 const sr=opt.sampleRate||48000,rnd=mulberry32((opt.seed==null?5:opt.seed)+(opt.variation||0)*15485863);
 const size=clamp(opt.size==null?1:opt.size,.3,4);
 /* Bigger charges ring the surroundings for longer, and the debris takes longer to land. */
 const dur=clamp(2.1+size*.65,1.4,4.2),n=Math.round(dur*sr),out=new Float32Array(n);
 const S=(t     )=>Math.round(t*sr);

 /* ---- 1. the front --------------------------------------------------------------------
    Rendered into its own buffer so it can be saturated on its own. A Friedlander pulse with
    a positive-phase duration of a couple of milliseconds, plus the literal discontinuity: the
    first sample steps to full scale, because that is what a shock front is. */
 const frontLen=S(.30),front=new Float32Array(frontLen);
 const shock=friedlander(S(.09),sr,.0012*Math.pow(size,.55),1.35);
 mix(front,shock,0,1);
 front[0]+=.9;front[1]+=.55;front[2]+=.3;         // the step itself, before any filtering
 // The crack: broadband, two milliseconds, and the harshest thing in the file.
 const crack=noise(S(.02),rnd);
 filt(crack,bq('hp',1100,.6,sr),1);
 env(crack,sr,.00004,.0016,1);
 mix(front,norm(crack),0,.85);
 // A second, shorter stress wave off the casing breaking up.
 const casing=noise(S(.012),rnd);
 filt(casing,bq('bp',3200+rnd()*1400,.7,sr),1);
 env(casing,sr,.00003,.0009,1);
 mix(front,norm(casing),S(.0009),.5);
 filt(front,bq('hp',42,.6,sr),1);
 /* Asymmetric overload. A symmetric tanh sounds like a fuzz pedal; pushing the positive
    half-cycle harder than the negative is what a diaphragm slammed in one direction does,
    and it is why real blast recordings sound broken rather than distorted. */
 /* (Full quality) bent at four times the rate (bendOS): driven this hard, at the take's own rate its harmonics folded
    back as a hash under the front */
 bendOS(front,(v        )=>{const x=v*4.2;return x>0?Math.tanh(x):Math.tanh(x*.62);});
 mix(out,front,0,1.0);

 /* ---- 2. the gas sphere ----------------------------------------------------------------
    As with a gun's report, each layer runs until it has died away. The sweep was a fixed 1.35 s
    and the roar a fixed 0.55 s, which cut a heavy shell's low end off at −10 dB and its roar at
    −14 dB: a big burst that stopped instead of rolling. `until` is seven time constants (about
    −60 dB), inside the burst's own length. */
 const until=(tau     ,atLeast     )=>S(Math.max(atLeast,Math.min(dur-.01,tau*7)));
 const bodyTau=.075*Math.pow(size,.8),tailSeed=((opt.seed==null?5:opt.seed)+(opt.variation||0)*15485863)*31+7;
 const body=longNoise(until(bodyTau,.85),S(.85),rnd,tailSeed);
 env(body,sr,.0003,bodyTau,1);
 filt(body,bq('lp',760/Math.pow(size,.7),.9,sr),2);
 mix(out,norm(body),S(.0006),1.05);
 // The sweep down: expansion, overshoot, collapse. Starts at peak pressure.
 const sub=sweepTone(until(.30*size,1.35),sr,118/Math.pow(size,.55),26/Math.pow(size,.3),
                     .085*size,.30*size,Math.PI/2);
 mix(out,norm(sub),S(.0012),1.15);
 /* The rebound: the sphere over-expands, collapses and pulses again. In water this is the
    bubble pulse and it is unmistakable; in air it is weak, but it is the reason a big burst
    has a second swell rather than a clean decay. */
 if(size>.8){
  const pulse=sweepTone(until(.16,.55),sr,62/Math.pow(size,.4),30,.1,.16,Math.PI/2);
  mix(out,norm(pulse),S(.085*size),.3);
 }

 /* ---- 3. the roar ----------------------------------------------------------------------
    Mid-band turbulence, modulated by its own eddies rather than by a clean LFO. */
 /* The first 0.55 s draws on the shared stream exactly as it always did; the rest of the roar, and of
    its eddies, on its own. */
 const roarHead=S(.55),roarLen=Math.max(roarHead,Math.min(until(.11*size/1.3,.55),n-S(.004)));
 const roar=longNoise(roarLen,roarHead,rnd,tailSeed+1);
 filt(roar,bq('bp',430/Math.pow(size,.35),.45,sr),1);
 let eddy=0;const rest=mulberry32(tailSeed+2);
 for(let i=0;i<roarLen;i++){
  eddy+=(((i<roarHead?rnd():rest())*2-1) - eddy)*.0009;   // slow random walk: the turbulence
  roar[i]*=(1+eddy*3.2);
 }
 env(roar,sr,.002,.11*size,1.3);
 mix(out,norm(roar),S(.004),.55);

 /* ---- 4. ground reflection --------------------------------------------------------------
    A burst a metre or two up puts the reflection ten to thirty milliseconds behind the direct
    arrival, softer and duller because the ground ate the top end. */
 const bounceAt=S(.013+size*.006);
 const bounce=new Float32Array(Math.min(frontLen,n-bounceAt));
 for(let i=0;i<bounce.length;i++)bounce[i]=front[i];
 filt(bounce,bq('lp',1700,.7,sr),1);
 mix(out,bounce,bounceAt,.42);

 /* ---- 5. the town ------------------------------------------------------------------------
    Discrete slaps off whatever is standing. Irregular spacing, each duller and quieter than
    the last, so they read as reflections rather than as a delay line. */
 let echoAt=.075+rnd()*.05,echoGain=.30;
 for(let k=0;k<5&&echoAt<dur-.25;k++){
  const at=S(echoAt),len=Math.min(S(.28),n-at);
  if(len<64)break;
  const slap=new Float32Array(len);
  for(let i=0;i<len&&i<frontLen;i++)slap[i]=front[i];
  // Each bounce off brick and snow removes another octave from the top.
  filt(slap,bq('lp',2600/(1+k*.9),.7,sr),2);
  filt(slap,bq('hp',70,.7,sr),1);
  env(slap,sr,.001,.05+k*.02,1);
  mix(out,slap,at,echoGain);
  echoAt+=.1+rnd()*.22+k*.06;
  echoGain*=.6;
 }

 /* ---- 6. debris --------------------------------------------------------------------------
    Grit, masonry and fragments landing. Density falls off as the material comes down, and
    heavier pieces land later and lower. Without this a burst sounds like it happened in an
    anechoic chamber. */
 /* (Full quality) Eight times as many pieces, each an eighth of the energy, so the fall is as loud as it was; and their
    sizes spread as broken things' do, many small and a few large: each piece's loudness drawn from a Pareto law (alpha 3,
    held under ten times its least, its mean square brought to 1). Before, one piece came every 4 to 90 ms, each as loud
    as the rest, and the fall was a string of separate clicks: a heavy shell's take jumped by over 6 dB from one 2 ms to
    the next some 120 times in its fall (design-work/voices blastcheck.cjs). */
 const debrisFor=clamp(.9+size*.55,.7,2.4),DEN=8,AP=1/Math.sqrt(3*(.9/.999)*DEN);
 let t=.11+rnd()*.05;
 while(t<debrisFor){
  const heavy=rnd()<.22*Math.min(1,size);
  const len=S(heavy?.05:.014),piece=noise(len,rnd);
  filt(piece,bq('bp',heavy?260+rnd()*220:1300+rnd()*2600,heavy?.8:.55,sr),1);
  env(piece,sr,.0002,heavy?.012:.0028,1);
  const fall=1-t/debrisFor,a=Math.pow(1-rnd()*.999,-1/3)*AP;   // thinning out as it lands; this piece's own size
  mix(out,norm(piece),S(t),(heavy?.30:.17)*(.35+fall*.8)*Math.min(1.4,size)*a);
  // Poisson-ish spacing that lengthens as the fall thins, an eighth of what it was.
  t+=(.004+rnd()*(.016+ .07*(1-fall)))/DEN;
 }

 /* ---- 7. the tail -------------------------------------------------------------------------
    Dust settling and the low roll of the district returning it. */
 const rumble=noise(n,rnd);
 env(rumble,sr,.03,.40*size,1.5);
 filt(rumble,bq('lp',420,.7,sr),2);
 mix(out,norm(rumble),S(.03),.42);

 /* ---- output ------------------------------------------------------------------------------
    A gentle high-pass to take the DC the front leaves behind, then a limiter rather than a
    normaliser: peak-normalising a signal whose peak is a one-sample shock throws away all the
    loudness, which is exactly how the old burst ended up sounding small. */
 filt(out,bq('hp',28,.7,sr),1);
 filt(out,bq('peak',120,.8,sr,2.5),1);            // the chest of it
 saturate(out,1.9);
 /* A long burst's rumble is still a little above silence at the end of the buffer; it is let go
    over a third of a second rather than sixty milliseconds, so the end of it is the district
    going quiet and not an edit. */
 fade(out,sr,.32);
 return norm(out,.97);
}

/* Reload: magazine release, magazine seat, bolt release or charging handle. Belt-fed
   weapons get a longer feed-tray and cover sequence instead. */

/* ------------------------------------------------------------- voice

   A scream is one breath pushed out through vocal folds held tight, and everything in it comes from that breath. The
   cry (7.30.1) builds it so; before, it was a buzz of random cycles under a falling envelope, which a pitch tracker
   could not hold for one frame and which died away from its first instant.

   THE BREATH  He has some air in his chest and pushes it out as hard as he can. P, the pressure under the folds (1 =
               his full push), comes up in a few hundredths of a second, holds while the air lasts, and falls as the
               last of it goes: near the bottom of a breath the chest cannot be squeezed with the force it had at the
               top. The air leaves at a rate that goes as the square root of P (flow through a narrow gap, Bernoulli),
               so the last of it leaves slowly and the fall is drawn out. Under the threshold pressure the folds stop,
               and what is left is breath.
   THE FOLDS   Fant's LF pulse (above, the spoken voice's own), shaped by Rd: pressed and bright at the full push,
               laxer and breathier as P falls. Loudness goes as P^1.5, about 9 dB for each doubling of the pressure
               (Titze and Sundberg 1992); the pitch less (tension holds a scream's pitch).
   BREAKING    Folds pushed this hard do not keep to one way of moving. They fall into period doubling (every other
               cycle longer and weaker, a note an octave under the scream) or into chaos (no two cycles alike) for a
               few hundredths of a second and come out again, oftener the harder the push (as P squared).

   A MAN'S SCREAM (after he heard the first cut and called it pathetic: "i dont feel the current screams"). Measured,
   the first cut was a clean note: three recorded screams carry as much energy between their harmonics as on them, it
   4-11 dB less. Of nine options built on a bench (tools/voice/options.cjs) a mix of seven was chosen, and a man's scream
   now has all of these, each take drawing its own share:
   - torn: the breaks nearly back to back (doubling 8-30 and chaos 4-25 episodes a second at the full push, as a take
     draws), chaos rougher (12% jitter, 35% shimmer, up to 0.3 s), jumps of pitch held a moment (register breaks, up
     to an octave), a wobble of 1.2 semitones (Fitch, Neubauer and Herzel 2002: the nonlinear phenomena of distress);
   - gravel: the false folds above the true folds drawn into the airstream under a hard push, choking the flow once
     every two or three cycles and hissing where they narrow (Borch, Sundberg et al. 2004: what makes "distorted"
     singing distorted), a growl at a half or a third of the scream's pitch;
   - wail: a yelp at the onset (the pitch shoots up 4-10 semitones in an eighth of a second and overshoots), an arch,
     the pitch following the failing pressure down at the end (P^0.3) as the folds drop into creak at 60-80 Hz;
   - shriek: about one take in three in the head register, near 720 Hz (one of the recordings is at 771), the jaw
     dropped so the first formant rides up with the pitch;
   - sob: about one take in three runs out of air and drags another in, a ragged gasp with an inhaled squeak in it,
     then a second, shorter cry broken by the chest catching four or five times a second;
   - the recordings' colour: their long-term spectrum from 400 Hz to 3 kHz laid over ours as five peaking filters
     (their own band limits are not copied). This is the one part bent toward data rather than built from a
     mechanism; it was chosen.
   Eight takes rather than four, so the mix shows; each levelled by its loudness, not its peak, under a soft limiter
   (the recordings are mastered dense, with a crest of 7-9 dB). The horde, a gasp, a moan, a strain and a hard breath are
   the breath and folds alone, with numbers of their own.

   A MAN'S SHORT CRIES (7.404). A scream is the far end; most of what a hurt man says is short and low, and the two short
   voices here were level, clean notes that no throat makes. Three now have the scream's own parts, each at a chest voice's
   pitch: the yelp a hurt drives out of him, the grunt he shuts his teeth on, and the groan he lets through them. What sets
   them apart from a small scream is how they move. The pitch comes down the whole length of the cry, four to eight
   semitones, as he lets go of it; the jaw closes on the end of it; the false folds growl an octave or more under it; and
   the tube over the folds is drawn tight, which brings the third, fourth and fifth formants together (2.2 to 3.6 kHz) and
   gives a growl its edge without raising its pitch. Set beside eight recorded men (Valve's and Gearbox's short cries of
   pain for Half-Life, read where they lie by tools/voice, none of them in the game): 0.36 to 0.95 s, the pitch falling six
   to eight semitones, harmonics over noise by 4 to 9 dB. The pitches are lower than men's measured cries of mild pain (a
   mean of 271 Hz, Pisanski, Raine and Reby 2020), by choice.

   Modelling choices for a game, not a model of any particular person or larynx. Recordings measured: Valve's
   Ricochet, sound/player/scream1-3.wav, read where they lie by tools/voice; none of them is in the game. */
const VOICES     ={
 /* f0: the pitch at the full push (Hz); spread: semitones either way a take may sit; air: litres in the breath (the
    least and most a take has); flow: litres a second at the full push; attack: seconds for the push to come on; hold:
    the share of the air spent before the pressure begins to fall; rd: Rd at the full push and at the threshold;
    doubling, chaos: episodes a second at the full push (the least and most a take has); dwell: an episode's mean
    length (s); jitter: cycle to cycle (sd, a share of the period); breath: the air heard through the folds (its
    turbulence is a first difference of white noise, 14 dB under white at 1.5 kHz, so the other cries' levels are the
    old white ones times five: their noise in the middle of the band is what it was);
    formants: [Hz, bandwidth Hz]. All EST: the air a gasp takes in before a cry (about a litre), the flow of a pressed
    loud voice (0.3-0.5 L/s), and Rd 0.4 the far, pressed end of the axis voice-source.js runs from talk (1.2) to shout
    (0.6). A man's scream adds the parts of the mix (renderScream reads each only where it is given):
    takes: how many the Player makes; loud: dB the loud part is levelled to; rough: chaos's jitter and shimmer and
    the longest episode; tremorDepth, wander (semitones) and wanderTime (s): how the pitch wobbles; jumps: register
    breaks a second at the full push, their sizes (semitones) and how long each holds; falseFolds: their ratio to the
    true folds, how far they choke the flow, the push they join at, their hiss; contour: the yelp (semitones, its
    time, its overshoot) and the arch; pitchExp: how far the pitch follows the pressure; fry: the push under which the
    folds drop into creak, and its pitch; head: the share of takes in the head register and its voice; sob: the share
    that take a second breath, its air (of the first), the sobs a second and their depth, the gasp's length, the second
    cry's step in pitch; colour: peaking filters [Hz, Q, dB]. The short cries add two (7.404): the contour's fall, the
    semitones the pitch comes down over the cry; and jaw, how far the first formant falls as the push fails, a share (the
    mouth closing; .07 where a voice does not say). */
 male   :{f0:400,spread:3,air:[.75,1.15],flow:.45,attack:.05,hold:.62,rd:[.32,1.2],doubling:[8,30],chaos:[4,25],dwell:.06,
          jitter:.03,breath:.7,formants:[[880,110],[1350,130],[2650,180],[3500,260],[4500,350]],
          takes:8,loud:-10,rough:{jit:.12,shim:.35,dwellMax:.3},tremorDepth:.03,wander:1.2,wanderTime:.08,
          jumps:{rate:3,sizes:[-5,3,5,7,12],dwell:[.05,.2]},falseFolds:{ratio:[2,3],depth:[.3,.85],from:.35,noise:2.5},
          contour:{yelp:[4,10],time:.12,over:2,arch:[0,4]},pitchExp:.3,fry:{from:.35,f:[60,80]},
          head:{share:.33,f0:720,rd:[.32,1.2],formants:[[1050,120],[1700,150],[2900,200],[3800,280],[4800,380]]},
          sob:{share:.33,air:.6,rate:[4,5.5],depth:.75,gasp:[.28,.4],shift:1.5},
          colour:[[515,4.48,-2.2],[680,2.02,8.6],[1149,1.34,-4.2],[1597,4.1,3.5],[2797,2.86,-6.8]]},
 // The horde (FICTION): lower, wetter, and deliberately far into period doubling, nearly all of the time.
 zombie :{f0:190,spread:3,air:[.55,.8],flow:.5,attack:.06,hold:.55,rd:[.3,1.1],doubling:[18,30],chaos:[3,8],dwell:.08,
          jitter:.02,breath:2.5,formants:[[520,90],[1090,140],[2250,250],[3150,290],[4200,400]]},
 /* A yelp, "AGH" (7.404): the breath already in his chest driven out at once by the hurt, before he can draw another. It
    opens on a wide jaw that shuts on it, and falls from about 240 Hz to 150 in under half a second. */
 hurt   :{f0:225,spread:3,air:[.13,.22],flow:.5,attack:.02,hold:.3,rd:[.38,1.3],doubling:[5,16],chaos:[1,6],dwell:.03,
          jitter:.015,breath:.8,formants:[[760,100],[1380,140],[2300,150],[2850,190],[3600,280]],jaw:.3,
          takes:8,loud:-12.5,rough:{jit:.08,shim:.3,dwellMax:.12},tremorDepth:.015,wander:.7,wanderTime:.06,
          falseFolds:{ratio:[2,3],depth:[.2,.6],from:.35,noise:1},
          contour:{yelp:[1,4],time:.045,over:1,arch:[0,1],fall:[4,8]},pitchExp:.15,fry:{from:.25,f:[60,85]}},
 /* A groan through shut teeth, "nnrgh" (7.404): pain past what he holds in, held in all the same. A slower push and a
    slower flow than the yelp's (the throat nearly closed), the mouth shut on it (a low first formant), the growl deepest
    of the three, swelling and then sinking. About a second. */
 groan  :{f0:140,spread:3,air:[.23,.37],flow:.34,attack:.13,hold:.35,rd:[.42,1.4],doubling:[4,14],chaos:[2,8],dwell:.05,
          jitter:.02,breath:1.7,formants:[[460,90],[1220,150],[2150,170],[2700,210],[3450,300]],jaw:.15,
          takes:8,loud:-13,rough:{jit:.06,shim:.3,dwellMax:.15},tremorDepth:.025,wander:1.2,wanderTime:.12,
          falseFolds:{ratio:[2,3],depth:[.35,.75],from:.3,noise:1.3},
          contour:{yelp:[1,3],time:.2,over:.5,arch:[1,4],fall:[4,8]},pitchExp:.15,fry:{from:.25,f:[55,75]}},
 /* Air forced out past a wounded diaphragm. A chest or abdominal hit does not produce a sustained cry, because
    sustaining one needs the breath the wound just took: what comes out is short, breathy and barely voiced (the folds
    hardly closing, Rd near the top of the axis, and the air leaking fast past them). */
 gasp   :{f0:150,spread:2,air:[.12,.18],flow:.7,attack:.02,hold:.3,rd:[1.9,2.7],doubling:[0,1],chaos:[0,2],dwell:.02,
          jitter:.02,breath:4.5,formants:[[560,110],[1150,160],[2350,260],[3300,300],[4300,400]]},
 /* Low, sustained and involuntary: what a conscious casualty lying on the ground actually makes, minutes after the
    hit, rather than the scream at the moment of it. A slow breath, gently pushed: a lax voice that does not break. */
 moan   :{f0:135,spread:2,air:[.55,.75],flow:.35,attack:.12,hold:.6,rd:[1.1,1.8],doubling:[0,.5],chaos:[0,.5],dwell:.03,
          jitter:.006,breath:2.2,formants:[[480,80],[980,120],[2100,210],[3200,300],[4200,400]]},
 /* (Struggle 7.236) THE EFFORT'S VOICE (cry.ts P.effortVoice): breath held against a shut throat and let past folds pressed
    tight. All EST, by the same breath and folds:
    - grunt: the pent breath let go as a lift goes, at once (a fast attack, a quick flow): short, pressed (Rd well to the
      pressed end), low in a man's chest voice, an "uh" with the jaw half shut, a little rough at the push. A blow or a
      round that he can hold in drives out the same sound (7.404), so it is a man's short cry too, falling and growling as
      the yelp does;
    - strain: a groan held through a lift that grinds or a hold that is going: the throat nearly shut, so the flow is slow and
      the breath lasts a second or two; pressed, a mouth near closed (a low first formant: "nnngh"), breaking into a lower
      note now and then as pressed folds do;
    - breath: blown hard or let go, the folds hardly closing (Rd at the breathy end, as the gasp's), a lot of air fast. */
 grunt  :{f0:155,spread:3,air:[.11,.2],flow:.6,attack:.015,hold:.25,rd:[.4,1.3],doubling:[3,12],chaos:[1,6],dwell:.03,
          jitter:.015,breath:1.2,formants:[[560,90],[1280,140],[2250,160],[2800,200],[3500,290]],jaw:.25,
          takes:8,loud:-13,rough:{jit:.07,shim:.3,dwellMax:.1},tremorDepth:.015,wander:.6,wanderTime:.06,
          falseFolds:{ratio:[2,3],depth:[.2,.55],from:.3,noise:1},
          contour:{yelp:[0,2],time:.04,over:.5,arch:[0,1],fall:[3,7]},pitchExp:.15,fry:{from:.25,f:[55,80]}},
 strain :{f0:165,spread:3,air:[.3,.5],flow:.22,attack:.08,hold:.7,rd:[.4,1.1],doubling:[4,14],chaos:[1,6],dwell:.05,
          jitter:.02,breath:1.2,formants:[[330,80],[1250,180],[2350,260],[3300,320],[4300,420]]},
 breath :{f0:120,spread:2,air:[.5,.8],flow:.9,attack:.05,hold:.3,rd:[2,2.7],doubling:[0,0],chaos:[0,0],dwell:.02,
          jitter:.01,breath:5,formants:[[700,150],[1200,200],[2500,300],[3400,350],[4400,450]]}
};
const SCREAM={pth:.08,dt:.001,level:1.5,pitch:.12,tremor:[5,7],tremorDepth:.015,wander:.5,lips:.8};

/* The breath, a millisecond at a time: P from the share of the air spent, the air spent from the flow at √P, until the
   pressure is well under the folds' threshold. Returns P by the millisecond. With `sob`, the chest catches some times
   a second while the air goes out, each catch at its own interval (a quarter either way) and depth; the breath still
   ends on the pressure without the catches in it. */
function breathCurve(v     ,air     ,sob      ,rnd      ){
 const C=SCREAM,P=[];let spent=0,t=0,k0=0,k1=0,kd=0;
 const nextSob=(at     )=>{k0=at;k1=at+(1+(rnd()*2-1)*.25)/sob.rate;kd=sob.depth*(.7+.3*rnd());};
 if(sob)nextSob(v.attack);
 for(;t<10;t+=C.dt){
  const push=t<v.attack?.5-.5*Math.cos(Math.PI*t/v.attack):1;
  const s=Math.min(1,spent/air),fall=s<v.hold?1:Math.max(0,1-Math.pow((s-v.hold)/(1-v.hold),1.6));
  const base=push*fall;let p=base;
  if(sob&&t>v.attack){if(t>=k1)nextSob(k1);p*=1-kd*(.5-.5*Math.cos(TAU*(t-k0)/(k1-k0)));}
  P.push(p);
  spent+=v.flow*Math.sqrt(p)*C.dt;
  if(t>v.attack&&base<C.pth*.5)break;
 }
 return P;
}

/* One breath's cry, sample by sample. Every part of the mix is read only where the voice gives it, so a voice without
   them (the horde, a gasp, a moan) draws the same numbers in the same order as before. */
function cryBreath(v     ,take     ,rnd     ,sr     ,P     ){
 const C=SCREAM,T=P.length*C.dt,n=Math.round((T+.04)*sr),out=new Float32Array(n);
 const Pat=(t     )=>{const x=t/C.dt,i=Math.min(P.length-2,Math.floor(x)),f=Math.min(1,x-i);return Math.max(0,P[i]+(P[i+1]-P[i])*f);};
 const gauss=()=>(rnd()+rnd()+rnd()-1.5)*2;
 const R=take.formants.map(()=>resonator()),J=v.jumps,FF=v.falseFolds,K=v.contour,FRY=v.fry,RO=v.rough;
 const wanderSt=v.wander==null?C.wander:v.wander,tremorDepth=v.tremorDepth==null?C.tremorDepth:v.tremorDepth,pitchExp=v.pitchExp==null?C.pitch:v.pitchExp;
 /* the tract, shaped for each cycle of the folds, and before the first (7.404). It used to be shaped only as a cycle ended,
    so a cry's first cycle went out as the bare pulse and hiss at the folds, past no mouth at all: a click. In a scream it
    was lost in the slow rise; in a grunt, a gasp or a hard breath, which come on at once, it was the loudest thing in the
    take, and since a take is levelled to its peak it held the voice itself down, a gasp by 15 to 19 dB. */
 const tract=(p     )=>{for(let k=0;k<R.length;k++){const [f,bw]=take.formants[k];R[k].set(f*take.vowel*(k===0?(v.jaw==null?.93+.07*p:1-v.jaw*(1-p)):1),bw,sr);}};
 tract(0);
 let L=lfTable(take.rd[0]),ph=0,per=sr/take.f0,amp=1,flip=1,mode=0,left=0,depth=0,wander=0,wantWander=0,wanderLeft=0,wPrev=0;
 let cyc=0,jump=0,jumpLeft=0,fry=0;
 for(let i=0;i<n;i++){
  const t=i/sr,p=t<T?Pat(t):0;
  // the folds sound only above the threshold pressure; under it, breath
  const voiced=clamp((p-C.pth)/(C.pth*.5),0,1);
  const d=1/per;let p1=ph+d,src;
  if(p1>=1){
   /* A new cycle of the folds: whether an episode starts or ends, then its length and strength. */
   p1-=1;flip=-flip;cyc++;
   const dtp=per/sr;
   if(mode){left-=dtp;if(left<=0)mode=0;}
   else{
    const u=rnd(),pd=take.dRate*p*p*dtp,pc=take.cRate*p*p*dtp;
    if(u<pd||u<pd+pc){mode=u<pd?1:2;left=clamp(-Math.log(1-rnd())*v.dwell*(mode===2?1.3:1),.008,RO?RO.dwellMax:.15);}
   }
   depth+=((mode===1?.6+.4*rnd():0)-depth)*.5;                    // doubling comes in and goes out over a few cycles
   // a register break: an abrupt step in pitch, held a moment, then back
   if(J){if(jumpLeft>0){jumpLeft-=dtp;if(jumpLeft<=0)jump=0;}else if(rnd()<J.rate*p*p*dtp){jump=J.sizes[Math.floor(rnd()*J.sizes.length)];jumpLeft=J.dwell[0]+(J.dwell[1]-J.dwell[0])*rnd();}}
   if((wanderLeft-=dtp)<=0){wantWander=(rnd()*2-1)*wanderSt;wanderLeft=(v.wanderTime?2*v.wanderTime:.25)+rnd()*.3;}
   wander+=(wantWander-wander)*Math.min(1,dtp/(v.wanderTime||.15));
   const tremor=1+tremorDepth*Math.sin(TAU*take.tremRate*t+take.tremPh);
   // the contour: the yelp at the onset with its overshoot, and the arch over the cry
   let st=wander+jump;
   if(K){const y=K.time,o=K.over;st+=t<y?-take.yelp+(take.yelp+o)*(.5-.5*Math.cos(Math.PI*t/y)):t<3*y?o*(.5+.5*Math.cos(Math.PI*(t-y)/(2*y))):0;
    st+=take.arch*Math.pow(Math.sin(Math.PI*clamp(t/T,0,1)),1.5);
    if(K.fall)st-=take.fall*clamp(t/T,0,1);}                       // and the fall, all the way down it
   let fNow=take.f0*Math.pow(Math.max(p,C.pth),pitchExp)*tremor*Math.pow(2,st/12);
   // creak as the push fails: the pitch falls to a rattle of 60-80 Hz, the cycles irregular
   fry=FRY&&t>T*.5?clamp((FRY.from-p)/(FRY.from-C.pth),0,1):0;
   if(fry)fNow=Math.exp(Math.log(fNow)*(1-fry)+Math.log(take.fryF)*fry);
   const jit=(mode===2?(RO?RO.jit:.06):v.jitter)*(1-fry)+.25*fry,shim=(mode===2?(RO?RO.shim:.25):.1)*(1-fry)+.4*fry;
   per=sr/fNow*(1+gauss()*jit)*(flip>0?1-.15*depth:1+.15*depth);
   // a doubled pair is one loud cycle and one soft about the same mean: the push under the folds has not changed
   amp=Math.max(0,(1+gauss()*shim)*(flip>0?1+.6*depth:1-.6*depth));
   // Rd from the pressure, and the tract for this cycle: the jaw opening a little further with the push
   const rd=(take.rd[0]+(take.rd[1]-take.rd[0])*clamp(1-p,0,1))*(1-fry)+.45*fry;
   if(Math.abs(rd-L.Rd)>.025)L=lfTable(rd);
   tract(p);
   src=(flowAt(L,1)-flowAt(L,ph)+flowAt(L,p1)-flowAt(L,0))/d;
  }else src=(flowAt(L,p1)-flowAt(L,ph))/d;
  ph=p1;
  /* breath through the folds: turbulence, whose noise rises with frequency (a first difference of white noise, 6 dB
     an octave), louder while the folds are open, more of it in a breathy voice and in chaos. The false folds, where
     the voice has them: once every two or three cycles of the true folds they swing in and choke the flow, smoothly,
     and hiss where they narrow; they join in only under a hard push. */
  const open=ph<L.te?1:.35,lax=1+(L.Rd-take.rd[0]),w=rnd()*2-1,turb=w-wPrev;wPrev=w;
  let asp,ffm=1;
  if(FF){
   const dff=take.ffDepth*clamp((p-FF.from)/(1-FF.from)*2,0,1)*(1-fry),phi=((cyc%take.ffRatio)+ph)/take.ffRatio,close=.5-.5*Math.cos(TAU*phi);
   ffm=1-dff*close;asp=turb*(v.breath*open*lax*(mode===2?1.6:1)+FF.noise*dff*close)*Math.pow(p,.75);
  }else asp=turb*v.breath*open*lax*(mode===2?1.6:1)*Math.pow(p,.75);
  let y=src*amp*ffm*voiced*Math.pow(p,C.level)+asp;
  for(let k=0;k<R.length;k++)y=R[k].run(y);
  out[i]=y;
 }
 // the lips: the lift a pulse table does not carry above the formants (as the spoken voice has it)
 for(let i=n-1;i>0;i--)out[i]-=out[i-1]*C.lips;
 return out;
}

/* A gasp of air dragged back in between two cries: turbulence through an open mouth, and in the middle of it the folds
   caught by the inward air, a thin irregular squeak. */
function gaspIn(rnd     ,sr     ,dur     ){
 const n=Math.round(dur*sr),out=new Float32Array(n);
 const R=[[650,260],[1300,300],[2600,350],[3600,420]].map(([f,bw])=>{const r=resonator();r.set(f*(.95+.1*rnd()),bw,sr);return r;});
 let wPrev=0,ph=0;const fq=700+rnd()*400;
 for(let i=0;i<n;i++){
  const t=i/sr,u=t/dur,e=Math.min(1,t/.04)*Math.pow(1-u,.6)*(1+.3*Math.sin(TAU*9*t));
  const w=rnd()*2-1,turb=w-wPrev;wPrev=w;
  ph+=fq*(1+.08*Math.sin(TAU*23*t)+.06*(rnd()-.5))/sr;
  const sq=u>.25&&u<.7?Math.sin(TAU*ph)*.12*Math.sin(Math.PI*(u-.25)/.45):0;
  let y=(turb*2.5+sq)*e;for(const r of R)y=r.run(y);out[i]=y;
 }
 return out;
}
/* Loudness: the loud part, the 70th percentile of 20 ms RMS after a 60 Hz high-pass. */
function loudOf(x     ,sr     ){
 const y=x.slice();filt(y,bq('hp',60,.5,sr));const b=Math.round(sr*.02),lv=[];
 for(let i=0;i+b<=y.length;i+=b){let s=0;for(let j=0;j<b;j++)s+=y[i+j]*y[i+j];lv.push(Math.sqrt(s/b));}
 lv.sort((p,q)=>p-q);return lv[Math.floor(lv.length*.7)]||1e-9;
}

function renderScream(kind     ,opt     ){
 opt=opt||{};
 const v=Object.assign({},VOICES[kind]||VOICES.male,opt.override||{}),C=SCREAM;
 const sr=opt.sampleRate||48000,rnd=mulberry32((opt.seed==null?21:opt.seed)+(opt.variation||0)*7907);
 const lerp=(r     ,u     )=>r[0]+(r[1]-r[0])*u;
 // the take: how much air he has, the note he screams on, how readily his folds break, the vowel his mouth makes
 const air=lerp(v.air,rnd());
 const f0=v.f0*(opt.pitch||1)*Math.pow(2,(rnd()*2-1)*v.spread/12);
 const take     ={air,f0,dRate:lerp(v.doubling,rnd()),cRate:lerp(v.chaos,rnd()),vowel:1+(rnd()-.5)*.08,
  tremRate:lerp(C.tremor,rnd()),tremPh:rnd()*TAU,rd:v.rd,formants:v.formants};
 // and, where the voice has them, the parts of the mix this take draws
 if(v.head&&rnd()<v.head.share){take.f0*=v.head.f0/v.f0;take.rd=v.head.rd;take.formants=v.head.formants;take.head=true;}
 take.sob=!!(v.sob&&rnd()<v.sob.share);
 if(v.falseFolds){take.ffRatio=rnd()<.5?2:3;take.ffDepth=lerp(v.falseFolds.depth,rnd());}
 if(v.contour){take.yelp=lerp(v.contour.yelp,rnd());take.arch=lerp(v.contour.arch,rnd());if(v.contour.fall)take.fall=lerp(v.contour.fall,rnd());}
 if(v.fry)take.fryF=lerp(v.fry.f,rnd());
 let P=breathCurve(v,take.air);
 if(opt.duration){take.air*=opt.duration/(P.length*C.dt);P=breathCurve(v,take.air);}   // a breath lasting about so long
 let out     =cryBreath(v,take,rnd,sr,P);
 if(take.sob){
  /* He runs out: a gasp of air dragged back in, some 14 dB under the cry, and a second, shorter cry broken by sobs. */
  const g=gaspIn(rnd,sr,lerp(v.sob.gasp,rnd()));
  const t2=Object.assign({},take,{air:take.air*v.sob.air,f0:take.f0*Math.pow(2,(rnd()*2-1)*v.sob.shift/12),yelp:(take.yelp||0)*.6});
  const P2=breathCurve(v,t2.air,{rate:lerp(v.sob.rate,rnd()),depth:v.sob.depth},rnd);
  const b=cryBreath(v,t2,rnd,sr,P2),k=loudOf(out,sr)/loudOf(g,sr)*Math.pow(10,-14/20),gap=Math.round(.02*sr);
  for(let i=0;i<g.length;i++)g[i]*=k;
  const all=new Float32Array(out.length+g.length+b.length+2*gap);
  all.set(out,0);all.set(g,out.length+gap);all.set(b,out.length+g.length+2*gap);out=all;
 }
 if(v.colour)for(const [f,q,g] of v.colour)filt(out,bq('peak',f,q,sr,g));
 filt(out,bq('hp',120,.7,sr));
 fade(out,sr,.03);
 /* what this take drew, for the tools and tests to read: its register, whether it took a second breath, its pitch */
 out.take={head:!!take.head,sob:take.sob,f0:Math.round(take.f0)};
 if(v.loud==null)return norm(out,.86);
 /* Levelled by loudness, as the recordings sit, and anything over 0.8 bent under one (as voice-source.js levels a
    line), so a rough take and a clean one are as loud as each other. */
 const gl=Math.pow(10,v.loud/20)/loudOf(out,sr);
 for(let i=0;i<out.length;i++){const s=out[i]*gl,a=Math.abs(s);out[i]=a>.8?Math.sign(s)*(.8+.2*Math.tanh((a-.8)/.2)):s;}
 return out;
}

/* (The blast) A reload as the gun's own action does it (guns.ts S.gunAction: how its magazine is let go, how it is
   charged, whether its bolt stays back): each act at its share of the gun's own reload time (`reload.T`, the battle's
   weapon profile), and every part that strikes rings at the gun's receiver modes (its report's `mech`, the same metal
   the action rings with after each shot), so an AK-74's steel and an M4's aluminium differ as their actions do. An act:
   [share of T, what it is, level dB under the loudest (the carrier slammed home), contact s (how hard: a latch snaps, a
   hand pushes), the part's own extra ring Hz or 0]. EST: the order is each maker's drill, the shares and levels shaped by
   how each act is done (a magazine dropped free falls about 1.2 m before it lands). */
const ACTS     ={
 ak:[[.05,'paddle',-14,2e-5,5200],[.09,'out',-9,4e-4,3600],[.34,'drop',-11,1e-3,0],[.60,'hook',-7,3e-4,3600],[.66,'seat',-5,6e-5,5200],[.84,'back',-18,0,0],[.91,'home',0,3e-5,0]],
 svd:[[.05,'paddle',-14,2e-5,5200],[.09,'out',-9,4e-4,3600],[.34,'drop',-11,1e-3,0],[.60,'hook',-7,3e-4,3600],[.66,'seat',-5,6e-5,5200],[.84,'back',-18,0,0],[.91,'home',0,3e-5,0]],
 m14:[[.05,'paddle',-14,2e-5,5200],[.09,'out',-9,4e-4,3600],[.34,'drop',-11,1e-3,0],[.60,'hook',-7,3e-4,3600],[.66,'seat',-5,6e-5,5200],[.84,'back',-18,0,0],[.91,'home',0,3e-5,0]],
 ar:[[.05,'button',-15,2e-5,6100],[.08,'out',-12,5e-4,4400],[.30,'drop',-10,1e-3,0],[.60,'in',-8,4e-4,4400],[.64,'seat',-6,6e-5,6100],[.86,'home',0,3e-5,0]],
 hk:[[.05,'button',-15,2e-5,6100],[.09,'out',-11,5e-4,4400],[.32,'drop',-10,1e-3,0],[.58,'in',-8,4e-4,4400],[.62,'seat',-6,6e-5,6100],[.80,'slap',-4,1e-4,0],[.82,'home',0,3e-5,0]],
 pistol:[[.06,'button',-15,2e-5,6800],[.10,'out',-13,5e-4,5200],[.34,'drop',-12,1e-3,0],[.62,'in',-9,4e-4,5200],[.66,'seat',-6,6e-5,6800],[.86,'home',0,4e-5,0]],
 /* (Sparks) a plasma carbine's cell: nothing to draw back, and its contacts home with a snap */
 cell:[[.05,'button',-12,2e-5,6100],[.09,'out',-9,5e-4,3600],[.32,'drop',-7,1e-3,0],[.60,'in',-6,4e-4,3600],[.66,'seat',0,4e-5,5200]],
 bolt:[[.06,'up',-12,1e-4,0],[.12,'back',-16,0,0],[.30,'out',-12,5e-4,4400],[.60,'in',-8,4e-4,4400],[.66,'seat',-7,6e-5,6100],[.84,'forward',-15,0,0],[.90,'down',-3,8e-5,0]],
 belt:[[.06,'cover',-4,1e-4,0],[.22,'links',-16,0,0],[.50,'links',-14,0,0],[.70,'cover',-2,1e-4,0],[.86,'back',-17,0,0],[.92,'catch',-6,5e-5,0]]
};
/* how long each strike rings, s: a carrier slammed home or a cover shut rings the receiver for tens of milliseconds, a
   latch's snap for a few (EST) */
const ACT_RING     ={home:.03,down:.025,cover:.03,catch:.02,slap:.02,seat:.008,paddle:.005,button:.005,hook:.012,in:.012,out:.012,up:.012};
/* the drop's thud and the scrapes are not the receiver's ring: a dull knock and a filtered rush */
function reloadAct(out     ,sr     ,rnd     ,at     ,what     ,amp     ,contact     ,extra     ,modes     ,q     ){
 const i0=Math.round(at*sr);
 if(what==='back'||what==='forward'||what==='links'){
  /* a carrier ridden back on its spring, a bolt run forward, a belt's links laid: a rush of 60-120 ms, its band the parts' */
  const len=Math.round((what==='links'?.12:.08)*sr),e=noise(len,rnd);
  for(let i=0;i<len;i++){const t=i/len;e[i]*=Math.sin(Math.PI*t)*(what==='links'?(.5+.5*Math.sin(TAU*28*t)):1);}
  filt(e,bq('bp',what==='links'?3400:2200,1.2,sr));mix(out,norm(e),i0,amp);return;
 }
 if(what==='drop'){
  /* a magazine landing on the ground, a metre down: a knock low and short, then a rattle */
  const e=noise(Math.round(.06*sr),rnd);env(e,sr,.0005,.01,1);filt(e,bq('lp',900,.7,sr),2);mix(out,norm(e),i0,amp);
  const r=noise(Math.round(.03*sr),rnd);env(r,sr,.0003,.004,1);filt(r,bq('bp',2400+rnd()*1200,4,sr));mix(out,norm(r),i0+Math.round(.05*sr),amp*.4);return;
 }
 if(what==='pouch'){
  /* (Clicks) a pouch's flap pulled open and a magazine drawn: cloth and a hook-and-loop's tearing crackle, 0.1 s (EST) */
  const len=Math.round(.12*sr),e=noise(len,rnd);
  for(let i=0;i<len;i++){const t=i/len;e[i]*=Math.sin(Math.PI*t)*(rnd()<.18?1:.25);}
  filt(e,bq('bp',2400,.8,sr));mix(out,norm(e),i0,amp);return;
 }
 if(what==='tap'){
  /* (Clicks) a palm struck up on a magazine's base: a dull knock (the hand is soft), the receiver ringing a little under it */
  const e=noise(Math.round(.04*sr),rnd);env(e,sr,.0008,.006,1);filt(e,bq('lp',1100,.7,sr),2);mix(out,norm(e),i0,amp);
  const len=Math.round(.05*sr),r=noise(len,rnd);env(r,sr,.0003,.008,1);const res=new Float32Array(len);
  for(const f of modes){const band=r.slice();filt(band,bq('bp',f,q,sr));for(let i=0;i<len;i++)res[i]+=band[i];}
  mix(out,norm(res),i0,amp*.3);return;
 }
 /* a strike: a blow as short as its contact, through the receiver's modes (and the part's own ring), ringing out */
 const tau=ACT_RING[what]||.01,len=Math.round(tau*9*sr),e=noise(len,rnd);
 env(e,sr,Math.max(.00005,contact),tau*(1+(rnd()-.5)*.3),1);
 const res=new Float32Array(len);
 for(const f of extra?modes.concat([extra]):modes){const band=e.slice();filt(band,bq('bp',f*(1+(rnd()-.5)*.06),q,sr));for(let i=0;i<len;i++)res[i]+=band[i];}
 filt(res,bq('hp',300,.7,sr));
 /* a hard blow (a short contact) is bright: its top passes; a pushed one is dull */
 filt(res,bq('lp',clamp(.7/Math.max(contact,1e-5),1500,16000),.7,sr));
 mix(out,norm(res),i0,amp);
}
function renderReload(key     ,opt     ){
 opt=opt||{};
 const p=preset(key),sr=opt.sampleRate||48000;
 const rnd=mulberry32((opt.seed==null?13:opt.seed)+(opt.variation||0)*31337);
 /* (The blast) a gun whose action and reload time the report knows (gun-report.js puts `reload` on its preset): its own */
 const R=p.reload,acts=R&&!p.revolver?ACTS[R.feed==='links'?'belt':R.kind]:null;
 if(acts){
  const T=clamp(R.T||2.5,.8,9),n=Math.round((T+.35)*sr),out=new Float32Array(n);
  const modes=(p.mech&&p.mech.f||[1420,2600,3950]).slice(0,3),q=p.mech&&p.mech.q||8;
  for(const a of acts)reloadAct(out,sr,rnd,a[0]*T*(1+(rnd()-.5)*.06),a[1],Math.pow(10,a[2]/20),a[3],a[4],modes,q);
  fade(out,sr,.02);
  return norm(out,.55);
 }
 const belt=!!p.links,n=Math.round((belt?2.6:1.6)*sr),out=new Float32Array(n);
 /* A revolver (pistolReport): the latch and the cylinder swung out, the ejector rod and the empties falling, the
    rounds going in, the cylinder closed. */
 const events=p.revolver
  ?[[0,.08,[1900,3400],10,.015],[.32,.12,[2600,4200],8,.02],[.42,.05,[3800,5600],12,.008],[1.05,.1,[1500,2900],8,.03],[1.42,.09,[2200,3900],10,.015]]
  :belt
  ?[[0,.10,[1100,2300],7,.05],[.30,.13,[780,1600],5,.08],[.85,.09,[2600,4200],9,.02],[1.35,.16,[620,1350],4,.10],[1.9,.12,[900,2100],6,.05]]
  :[[0,.07,[1500,3100],9,.02],[.22,.12,[820,1750],6,.05],[.62,.09,[1250,2600],8,.03],[.95,.14,[700,1500],5,.07]];
 for(const ev of events){
  const t     =ev[0],amp=ev[1],freqs     =ev[2],q=ev[3],tau     =ev[4];
  const e=noise(Math.round(Math.min(.3,tau*8)*sr),rnd);
  env(e,sr,.0003,tau*(1+(rnd()-.5)*.3),1);
  const res=new Float32Array(e.length);
  for(const f of freqs){const band=e.slice();filt(band,bq('bp',f*(1+(rnd()-.5)*.1),q,sr));for(let i=0;i<res.length;i++)res[i]+=band[i];}
  filt(res,bq('hp',300,.7,sr));
  mix(out,norm(res),Math.round((t+(rnd()-.5)*.04)*sr),amp);
 }
 fade(out,sr,.02);
 return norm(out,.55);
}
/* ---- (Clicks) a reload heard move by move -------------------------------------------------------------------------

   The battle changes a magazine in its hands' own moves (hands.ts HM.reloadPhases: a rifle's button system drop, pouch,
   index, seat, base, ready; a pistol's heel system reach, out, pouch, index, seat, base, rack, ready), each timed by the
   man's own hands (his kit, his corrections, a fumble). Here each move ending makes the sounds its gun's action makes
   there, by the same acts the whole reload is made of (ACTS: its release, the magazine out, the empty landing, the new one
   in and seated, the bolt home), each struck through the gun's own receiver; and a pouch opened and a palm on the base,
   which a reload's span had left out. PHASE_ACTS[kind][move]: [[at, act]], `at` the share of the move it comes at (0
   its start, 1 its end), or 'fall', the empty landing at his feet (soundscape.ts times it by his height); an act marked
   'open' only when the bolt is held open (the change is not a retention: rounds left, nothing to send home). */
/* (and the empty kept, Using it 7.233: released and stripped out by hand, then into the dump pouch) */
const PA_KEEP     ={strip:[[0,'button'],[.25,'out']],dump:[[.8,'pouch']]};
const PA_BUTTON     =Object.assign({drop:[[0,'button'],[.15,'out'],['fall','drop']],pouch:[[.6,'pouch']],index:[[1,'in']],seat:[[1,'seat']],base:[[1,'tap']],ready:[[.4,'home','open']]},PA_KEEP);
const PHASE_ACTS     ={
 ar:PA_BUTTON,
 cell:Object.assign({},PA_BUTTON,{ready:[]}),
 pistol:PA_BUTTON,
 ak:{drop:[[0,'paddle'],[.15,'out'],['fall','drop']],strip:[[0,'paddle'],[.25,'out']],dump:[[.8,'pouch']],pouch:[[.6,'pouch']],index:[[1,'hook']],seat:[[1,'seat']],base:[],ready:[[.3,'back','open'],[.75,'home','open']]},
 svd:{drop:[[0,'paddle'],[.15,'out'],['fall','drop']],strip:[[0,'paddle'],[.25,'out']],dump:[[.8,'pouch']],pouch:[[.6,'pouch']],index:[[1,'hook']],seat:[[1,'seat']],base:[],ready:[[.3,'back','open'],[.75,'home','open']]},
 m14:{drop:[[0,'paddle'],[.15,'out'],['fall','drop']],strip:[[0,'paddle'],[.25,'out']],dump:[[.8,'pouch']],pouch:[[.6,'pouch']],index:[[1,'hook']],seat:[[1,'seat']],base:[],ready:[[.3,'back','open'],[.75,'home','open']]},
 hk:Object.assign({drop:[[0,'button'],[.15,'out'],['fall','drop']],pouch:[[.6,'pouch']],index:[[1,'in']],seat:[[1,'seat']],base:[[1,'tap']],ready:[[.2,'back','open'],[.65,'slap','open'],[.7,'home','open']]},PA_KEEP),
 bolt:Object.assign({drop:[[0,'button'],[.15,'out'],['fall','drop']],pouch:[[.6,'pouch']],index:[[1,'in']],seat:[[1,'seat']],base:[[1,'tap']],ready:[[.1,'up'],[.3,'back'],[.6,'forward'],[.85,'down']]},PA_KEEP),
 heel:{reach:[],out:[[0,'button'],[.3,'out'],['fall','drop']],pouch:[[.6,'pouch']],index:[[1,'in']],seat:[[1,'seat']],base:[[1,'tap']],rack:[[.3,'back'],[.8,'home']],ready:[]}
};
/* an act's level (dB against the loudest, the bolt home), how hard its contact is (s) and a part's own ring (Hz), where
   its gun's own list (ACTS) does not give them (EST) */
const ACT_DEF     ={pouch:[-22,0,0],tap:[-10,3e-4,0],home:[0,3e-5,0],back:[-16,0,0],forward:[-15,0,0],slap:[-4,1e-4,0],button:[-15,2e-5,6100],paddle:[-14,2e-5,5200],
 out:[-12,5e-4,4400],in:[-8,4e-4,4400],hook:[-7,3e-4,3600],seat:[-6,6e-5,6100],drop:[-10,1e-3,0],up:[-12,1e-4,0],down:[-3,8e-5,0]};
/* an act's figures for a gun: its own list's where it has it, else ACT_DEF's */
function actOf(key     ,act     ){
 const p=preset(key),R=p&&p.reload,list=R&&ACTS[R.feed==='links'?'belt':R.kind],own=list&&list.find((a     )=>a[1]===act);
 const d=own?[own[2],own[3],own[4]]:ACT_DEF[act]||[-12,1e-4,0];
 return{db:d[0],contact:d[1],extra:d[2]};
}
/* One act alone, for a move's sound: its strike through the gun's receiver, at its loudest 1 (its level is the caller's,
   by actOf's db). */
function renderAct(key     ,act     ,opt      ){
 opt=opt||{};
 const p=preset(key),sr=opt.sampleRate||48000,rnd=mulberry32((opt.seed==null?17:opt.seed)+(opt.variation||0)*7919);
 const modes=(p&&p.mech&&p.mech.f||[1420,2600,3950]).slice(0,3),q=p&&p.mech&&p.mech.q||8,a=actOf(key,act);
 const out=new Float32Array(Math.round(.35*sr));
 reloadAct(out,sr,rnd,.004,act,1,a.contact,a.extra,modes,q);
 fade(out,sr,.01);
 return norm(out,1);
}

/* ------------------------------------------------- continuous vehicle sound

   Everything above is a one-shot. A vehicle is not: it is audible the whole time it is on the
   field, and what you hear is three things layered.

   - The powerpack. A four-stroke diesel fires half its cylinders per revolution, so a V12 at
     1800 rpm has a firing frequency of 1800/60 × 6 = 180 Hz. That pulse train, its harmonics
     and the turbocharger's whine are the engine's identity, and playback rate maps directly
     onto engine speed: a vehicle under load is not just louder, it is lower.
   - The running gear. Track pins and links slapping the return rollers — a periodic metallic
     clatter at road-wheel rate, which is why a tracked vehicle is recognisable from a long
     way off even when the engine is not.
   - The turret drive, a hydraulic whine that is only there while the turret is actually
     moving.

   Loop seam: noise does not repeat, so the tail is cross-faded into the head and the overlap
   discarded. The tonal parts are built from an exact whole number of cycles, so their phase
   is continuous across the join by construction. */
function loopify(b     ,sr     ,xf     ){
 const n=b.length,k=Math.min(Math.round((xf||.05)*sr),Math.floor(n/3));
 const out=new Float32Array(n-k);
 out.set(b.subarray(0,n-k));
 for(let i=0;i<k;i++){const w=.5-.5*Math.cos(Math.PI*i/k);out[i]=out[i]*w+b[n-k+i]*(1-w);}
 return out;
}
/* opt: {cylinders, rpm, load, sampleRate, seed} */
function renderEngine(opt     ){
 opt=opt||{};
 const sr=opt.sampleRate||48000,rnd=mulberry32(opt.seed==null?71:opt.seed);
 const cyl=opt.cylinders||12,rpm=opt.rpm||1500;
 const fire=rpm/60*(cyl/2);                                     // firing pulses per second
 const cycles=Math.max(8,Math.round(fire*.6));                  // whole cycles → seamless join
 const n=Math.round(cycles/fire*sr)+Math.round(.06*sr);
 const out=new Float32Array(n);

 // Firing pulses: a sharp compression event per cylinder, unevenly loud because engines are.
 const pulse=new Float32Array(n);
 const period=sr/fire;
 for(let k=0;k*period<n;k++){
  const at=Math.round(k*period),len=Math.round(period*.55);
  const amp=.7+rnd()*.6;
  for(let i=0;i<len&&at+i<n;i++){
   const t=i/sr;
   pulse[at+i]+=Math.sin(TAU*fire*1.5*t)*Math.exp(-t*90)*amp;
  }
 }
 filt(pulse,bq('lp',420,.8,sr));
 mix(out,norm(pulse),0,.85);

 // Block rumble: the low body of the engine, an octave below the firing rate.
 const rumble=new Float32Array(n);
 for(let i=0;i<n;i++){const t=i/sr;rumble[i]=Math.sin(TAU*fire*.5*t)*.6+Math.sin(TAU*fire*t+1.1)*.3;}
 filt(rumble,bq('lp',260,.7,sr));
 mix(out,rumble,0,.5);

 // Turbo: broadband hiss with a tonal whine that climbs with load.
 const turbo=noise(n,rnd);
 filt(turbo,bq('bp',2400+1800*(opt.load||0),1.4,sr),2);
 mix(out,norm(turbo),0,.1+.1*(opt.load||0));
 const whine=new Float32Array(n);
 const wf=Math.round(fire*22)/1;                                 // harmonic of the firing rate
 for(let i=0;i<n;i++)whine[i]=Math.sin(TAU*wf*(i/sr));
 filt(whine,bq('hp',1200,.7,sr));
 mix(out,whine,0,.035+.05*(opt.load||0));

 saturate(out,1.6);
 return norm(loopify(out,sr,.05),.62);
}
/* Track clatter: metallic impacts at road-wheel rate, each a short damped resonance. */
function renderTracks(opt     ){
 opt=opt||{};
 const sr=opt.sampleRate||48000,rnd=mulberry32(opt.seed==null?83:opt.seed);
 const rate=opt.rate||9;                                         // link impacts per second
 const cycles=Math.max(6,Math.round(rate*.9)),period=sr/rate;
 const n=Math.round(cycles*period)+Math.round(.08*sr);
 const out=new Float32Array(n);
 for(let k=0;k*period<n;k++){
  const at=Math.round(k*period+(rnd()-.5)*period*.28);
  const amp=.35+rnd()*.65;
  const click=noise(Math.round(.035*sr),rnd);
  env(click,sr,.0002,.004+rnd()*.006,1);
  const res=new Float32Array(click.length);
  for(const f of [760,1450,2600,3900]){
   const band=click.slice();
   filt(band,bq('bp',f*(1+(rnd()-.5)*.16),9,sr));
   for(let i=0;i<res.length;i++)res[i]+=band[i];
  }
  filt(res,bq('hp',340,.7,sr));
  mix(out,norm(res),at,amp*.5);
  // The hull answers each impact with a low thud.
  const thud=modeTone(Math.round(.05*sr),sr,95+rnd()*35,.018,rnd()*TAU);
  mix(out,thud,at,amp*.22);
 }
 return norm(loopify(out,sr,.04),.5);
}
/* Turret drive: a hydraulic whine, present only while the turret is actually moving. */
function renderTraverse(opt     ){
 opt=opt||{};
 const sr=opt.sampleRate||48000,rnd=mulberry32(opt.seed==null?91:opt.seed);
 const f=opt.f||330,cycles=48,n=Math.round(cycles/f*sr)+Math.round(.04*sr);
 const out=new Float32Array(n);
 for(let i=0;i<n;i++){
  const t=i/sr;
  out[i]=Math.sin(TAU*f*t)*.5+Math.sin(TAU*f*2*t+.7)*.22+Math.sin(TAU*f*3.02*t+2.1)*.12;
 }
 const grind=noise(n,rnd);
 filt(grind,bq('bp',f*4.5,2.2,sr));
 mix(out,norm(grind),0,.18);
 filt(out,bq('lp',3200,.8,sr));
 return norm(loopify(out,sr,.02),.4);
}

/* A helicopter. The loudest thing on a quiet field and, until this, a silent one: the recovery
   aircraft and the casualty helicopter hovered on their landing sites without a sound. What carries
   is the main rotor — each blade going past is a pressure pulse, four blades at about five turns a
   second is a thump nineteen times a second, sharper and harder when the blades cut through their
   own wake — the tail rotor's buzz five or six times higher, and the turbine's whine over the top.
   Built from a whole number of blade passes so the loop joins. */
function renderRotor(opt     ){
 opt=opt||{};
 const sr=opt.sampleRate||48000,rnd=mulberry32(opt.seed==null?223:opt.seed);
 const bpf=opt.bpf||19.2,passes=24,len=passes/bpf,n=Math.round(len*sr)+Math.round(.05*sr);
 const out=new Float32Array(n);
 /* The blade slap: a short, low, hard pulse per blade. */
 for(let k=0;k*sr/bpf<n;k++){
  const at=Math.round(k*sr/bpf),amp=.8+rnd()*.35;
  const slap=sweepTone(Math.round(.06*sr),sr,190,72,.008,.014,Math.PI/2);
  const crack=noise(Math.round(.012*sr),rnd);env(crack,sr,.0003,.0025,1);filt(crack,bq('bp',420,.9,sr));
  mix(out,slap,at,amp);mix(out,norm(crack),at,.35*amp);
 }
 /* The broadband swish of the disc, breathing at the blade rate. */
 const swish=noise(n,rnd);filt(swish,bq('bp',900,.6,sr));
 for(let i=0;i<n;i++)swish[i]*=.5+.5*Math.pow(Math.max(0,Math.sin(Math.PI*bpf*i/sr)),4);
 mix(out,norm(swish),0,.22);
 /* Tail rotor: a buzz with its harmonics. */
 const tail=new Float32Array(n),tf=Math.round(bpf*5.6*len)/len;   // a whole number of cycles a loop
 for(let i=0;i<n;i++){const t=i/sr;tail[i]=Math.sin(TAU*tf*t)+.5*Math.sin(TAU*tf*2*t+.4)+.25*Math.sin(TAU*tf*3*t+1.3);}
 mix(out,norm(tail),0,.14);
 /* The turbine. */
 const whine=new Float32Array(n);
 for(let i=0;i<n;i++)whine[i]=Math.sin(TAU*6400*i/sr)+.4*Math.sin(TAU*6400*1.5*i/sr);
 mix(out,whine,0,.018);
 const hiss=noise(n,rnd);filt(hiss,bq('hp',3000,.7,sr));mix(out,norm(hiss),0,.05);
 filt(out,bq('hp',30,.7,sr));
 saturate(out,1.4);
 return norm(loopify(out,sr,.05),.6);
}

/* (The drone 7.105) A propeller heard through the hull it is beside. Each blade going past the skin is a push on it,
   B of them a turn, so the propeller is a tone at its blade-pass frequency, B x rpm / 60 (a four-bladed propeller at
   1,020 rpm, 68 Hz), and its harmonics: the push is short, so it is not a pure tone. Not normalised: `tones` are the
   harmonics' amplitudes (the blade pass's 1 is a sine at its own level), so whoever plays it sets its level by
   decibels (soundscape.js hull). Its strength wanders a little, slowly, as the air into the disc does (`wander`, EST
   0.15: about 1.3 dB either way at under 2 Hz). `rush` (an RMS on the same scale) is a broadband band of noise from
   `lo` to `hi` Hz: the air on the skin and the engines. A whole number of blade passes, and each wander a whole number
   of turns, a loop, so it joins: the tone held is cycles x sampleRate / N, a hair off `bpf`. */
function renderDrone(opt     ){
 opt=opt||{};
 const sr=opt.sampleRate||48000,rnd=mulberry32(opt.seed==null?331:opt.seed);
 const f0=opt.bpf||68,cycles=Math.max(1,Math.round(f0*(opt.seconds||3)));
 const N=Math.round(cycles/f0*sr),k=Math.round(.05*sr),n=N+k,out=new Float32Array(n);
 const tones=opt.tones||[],wander=opt.wander==null?.15:opt.wander;
 for(let h=0;h<tones.length;h++){
  const a=tones[h];if(!(a>0))continue;
  const ph=rnd()*TAU,m1=rnd()*TAU,m2=rnd()*TAU,w1=TAU*(1+Math.floor(rnd()*2))/N,w2=TAU*(3+Math.floor(rnd()*3))/N,ww=TAU*cycles*(h+1)/N;
  for(let i=0;i<n;i++)out[i]+=a*(1+wander*(.6*Math.sin(w1*i+m1)+.4*Math.sin(w2*i+m2)))*Math.sin(ww*i+ph);
 }
 if(opt.rush>0){
  const r=noise(n,rnd);filt(r,bq('hp',opt.lo||200,.7,sr));filt(r,bq('lp',opt.hi||2000,.7,sr));
  let s=0;for(let i=0;i<N;i++)s+=r[i]*r[i];
  const g=opt.rush*Math.SQRT1_2/Math.sqrt(s/N||1);for(let i=0;i<n;i++)out[i]+=r[i]*g;
 }
 return loopify(out,sr,k/sr);
}
/* (The drone 7.105) A headset's cups over the ears, as their passive attenuation takes off what reaches the ear from
   the cabin (EST: in the band such headsets publish, 9 dB at 63 Hz, 14 at 125, 18 at 250, 26 at 500, 32 at 1 kHz, 34 at
   2, 40 at 4 and 8). Little at the bottom, because a cup that small and that light cannot stop a wave many metres long:
   why aircrew in turboprops still hear the drone under their headsets, and why headsets that cancel it were made. Made
   here as a flat cut and two high shelves (Web Audio's, slope 1), fitted to those bands to within 2.5 dB (68 Hz: 10.6 dB
   off). What comes through the headset's own speakers (the radio's way in) is not under the cups. */
const CUPS={flat:-10.5,lo:{f:321,db:-21},hi:{f:2350,db:-9}};
/* what the cups do to a tone of f Hz, in dB (negative: taken off): the flat cut and the two shelves' responses as Web
   Audio makes them (its high shelf is the Audio EQ Cookbook's with a slope of 1), at 48 kHz */
function cupsDb(f     ,sr     ){
 sr=sr||48000;let db=CUPS.flat;const w=TAU*f/sr;
 for(const s of [CUPS.lo,CUPS.hi]){
  const A=Math.pow(10,s.db/40),w0=TAU*s.f/sr,c=Math.cos(w0),sA=2*Math.sqrt(A)*Math.sin(w0)/2*Math.SQRT2;
  const b0=A*((A+1)+(A-1)*c+sA),b1=-2*A*((A-1)+(A+1)*c),b2=A*((A+1)+(A-1)*c-sA),a0=(A+1)-(A-1)*c+sA,a1=2*((A-1)-(A+1)*c),a2=(A+1)-(A-1)*c-sA;
  const nr=b0+b1*Math.cos(w)+b2*Math.cos(2*w),ni=b1*Math.sin(w)+b2*Math.sin(2*w),dr=a0+a1*Math.cos(w)+a2*Math.cos(2*w),di=a1*Math.sin(w)+a2*Math.sin(2*w);
  db+=10*Math.log10((nr*nr+ni*ni)/(dr*dr+di*di));
 }
 return db;
}

/* Environment impulse response. This is where "outdoors in a district" comes from: without
   it, synthesised gunfire sounds like a noise burst in a vacuum. */
const ENVIRONMENTS     ={
 district:{rt:1.35,pre:.011,taps:16,tapSpread:.16,tapAmp:.5,lp:4200,damp:.55},
 indoor:{rt:.55,pre:.004,taps:26,tapSpread:.05,tapAmp:.8,lp:3000,damp:.45},
 open:{rt:2.1,pre:.03,taps:7,tapSpread:.4,tapAmp:.28,lp:2600,damp:.7},
 urbanClose:{rt:.95,pre:.006,taps:22,tapSpread:.09,tapAmp:.75,lp:5200,damp:.5},
 /* Senses 2.7: the places a sound is made in. A small room is short, dense and hard — the shot is
    all early reflection, which is why a rifle indoors is so much louder than outside. A hall rings.
    A street between buildings throws the report back off the faces as distinct slaps. A wood is
    diffuse and dull; snow lying on everything soaks the reverberation up. */
 room:{rt:.42,pre:.0018,taps:38,tapSpread:.028,tapAmp:1,lp:3600,damp:.38},
 /* The Stronghold 7.0.3: a small hard room (a bathroom, a hall) rings shorter and brighter; a corridor flutters between
    its two walls a metre and a half apart. */
 roomSmall:{rt:.3,pre:.0011,taps:30,tapSpread:.016,tapAmp:1.1,lp:4200,damp:.34},
 corridor:{rt:.58,pre:.0016,taps:48,tapSpread:.04,tapAmp:1.05,lp:4400,damp:.44},
 hall:{rt:1.7,pre:.009,taps:30,tapSpread:.13,tapAmp:.72,lp:3900,damp:.52},
 street:{rt:1.15,pre:.012,taps:14,tapSpread:.24,tapAmp:.82,lp:5200,damp:.55},
 forest:{rt:1.3,pre:.018,taps:44,tapSpread:.2,tapAmp:.24,lp:2300,damp:.5},
 snow:{rt:.75,pre:.02,taps:8,tapSpread:.3,tapAmp:.2,lp:2400,damp:.45}
};
/* (Lined 7.253) A lined room's answer: its own reverberation time (Eyring's, the battle's), short; its early reflections
   few and weak, as the faces give back little. Registered once per time, to a hundredth of a second. */
function linedEnv(rt     ){
 const T=Math.max(.12,Math.round((Number.isFinite(rt)?rt:.4)*100)/100),name='lined@'+T.toFixed(2);
 if(!ENVIRONMENTS[name])ENVIRONMENTS[name]={rt:T,pre:.004,taps:10,tapSpread:.05,tapAmp:.3,lp:4800,damp:.7};
 return name;
}
function renderIR(environment     ,opt     ){
 opt=opt||{};
 const sr=opt.sampleRate||48000,rnd=mulberry32(opt.seed==null?17:opt.seed);
 const E=ENVIRONMENTS[environment]||ENVIRONMENTS.district;
 const n=Math.round(E.rt*sr),ir=new Float32Array(n);
 // Late field: decaying noise, progressively darker as high frequencies are absorbed.
 const late=noise(n,rnd);
 for(let i=0;i<n;i++)late[i]*=Math.exp(-6.9078*(i/sr)/E.rt);
 let y=0;
 for(let i=0;i<n;i++){const f=E.lp*Math.exp(-(i/sr)/(E.rt*E.damp))+180,a=1-Math.exp(-TAU*clamp(f,60,sr*.45)/sr);y+=a*(late[i]-y);late[i]=y;}
 mix(ir,late,Math.round(E.pre*sr),1);
 // Discrete early reflections from nearby faces.
 for(let k=0;k<E.taps;k++){
  const t=E.pre+Math.pow(rnd(),1.4)*E.tapSpread;
  const a=E.tapAmp*Math.pow(clamp(1-t/(E.tapSpread+E.pre),0,1),1.5)*(rnd()<.5?-1:1)*(.4+rnd()*.8);
  const i=Math.round(t*sr);if(i<n-4){ir[i]+=a;ir[i+1]+=a*.5;ir[i+2]+=a*.2;}
 }
 filt(ir,bq('hp',90,.7,sr));
 fade(ir,sr,.05);
 return norm(ir,.7);
}

/* ------------------------------------------------------------ Senses 2.7

   The world's own noise. Everything above is a weapon; what follows is the place the weapon is
   fired in — the weather, the ground, the machinery of a town — and the few noises a battle makes
   that are not a gun. The same rule as the rest of this file: generated from an explicit parameter
   set, labelled physically, and a MODELLING CHOICE rather than a measurement. */

/* The near field. Within a few metres a rifle is not a sound, it is a blow: the microphone, the
   eardrum and the chest all overload together. This layer is laid on top of the ordinary report for
   a listener very close to the muzzle — a hard-clipped slap and a thump felt more than heard. */
function renderSlap(opt     ){
 opt=opt||{};
 const sr=opt.sampleRate||48000,rnd=mulberry32(opt.seed==null?29:opt.seed);
 /* The thump runs until it is gone (0.24 s). Cut at 0.1 s it was still at −29 dB, and the six-fold
    overload below lifts that to −13: every close shot ended in a click. */
 const n=Math.round(.26*sr),out=new Float32Array(n);
 const s=noise(Math.round(.006*sr),rnd);
 env(s,sr,.00002,.0011,1);
 filt(s,bq('hp',900,.6,sr));
 mix(out,norm(s),0,1);
 const thump=sweepTone(Math.round(.24*sr),sr,190,58,.012,.03,Math.PI/2);
 mix(out,norm(thump),0,.9);
 for(let i=0;i<n;i++){const x=out[i]*6;out[i]=x>0?Math.min(1,x):Math.max(-.8,x*.8);}   // the overload is the sound
 fade(out,sr,.02);
 return norm(out,.95);
}

/* Thunder is not a bang with a tail. The lightning channel is kilometres of tortuous hot air, every
   metre of it a source of shock, and what a listener hears is every stretch of it arriving in turn —
   the nearest first, then the rest, at the speed of sound, each duller than the last because the air
   has taken its top end off. A strike close by is a violent tearing rip (the near stretches arriving
   together), a boom as the return stroke's column arrives, and the long roll of the channel overhead.
   From a few kilometres it is only the roll: the rip has been absorbed, and the parts of the channel
   that happen to lie across the line of sight arrive together as swells.

   `distance` is to where the bolt met the ground; the channel goes up from there for several
   kilometres, wandering. Rendered at 22 kHz: thunder has nothing up there that survives the air. */
function renderThunder(opt     ){
 opt=opt||{};
 const sr=opt.sampleRate||22050,rnd=mulberry32(opt.seed==null?97:opt.seed);
 const D=clamp(opt.distance==null?1500:opt.distance,30,12000);
 /* The channel: a random walk from the ground up to the cloud and along under it. */
 const seg     =[];let x=0,y=0,z=0,ax=rnd()*TAU;
 const up=1400+rnd()*2600,along=600+rnd()*3200*(rnd()<.5?1:.4);
 let climbed=0,run=0;
 while(climbed<up||run<along){
  const len=18+rnd()*55;
  const rising=climbed<up;
  ax+=(rnd()-.5)*1.4;
  const dz=rising?len*(.55+rnd()*.4):len*(rnd()-.45)*.3;
  const dh=Math.sqrt(Math.max(0,len*len-dz*dz));
  x+=Math.cos(ax)*dh;y+=Math.sin(ax)*dh;z=Math.max(0,z+dz);
  if(rising)climbed+=Math.max(0,dz);else run+=dh;
  seg.push({x,y,z,len});
  if(seg.length>260)break;
 }
 /* Listener at distance D on a bearing from the ground point. */
 const lb=rnd()*TAU,lx=Math.cos(lb)*D,ly=Math.sin(lb)*D;
 let rmin=Infinity,rmax=0;
 for(const s of seg){s.r=Math.hypot(s.x-lx,s.y-ly,s.z);if(s.r<rmin)rmin=s.r;if(s.r>rmax)rmax=s.r;}
 const span=Math.min(22,(rmax-rmin)/SPEED_OF_SOUND+2.5);
 const n=Math.round(span*sr),out=new Float32Array(n);
 for(const s of seg){
  const at=(s.r-rmin)/SPEED_OF_SOUND;
  const i0=Math.round(at*sr);if(i0>=n-10)continue;
  /* Each stretch: an N-wave that lengthens with range, lowpassed by the air it crossed. */
  const T=clamp(.004+s.r*.0000035+s.len*.00006,.004,.05);
  const len=Math.min(n-i0,Math.round((T*3+.08)*sr));
  const w=nwave(len,sr,T);
  const fc=clamp(9000*Math.exp(-s.r/2200),60,9000);
  filt(w,bq('lp',fc,.7,sr));
  if(s.r>900)filt(w,bq('lp',fc*1.2,.7,sr));
  const a=(s.len/40)*Math.pow(rmin/Math.max(rmin,s.r),1.1)*(.6+rnd()*.8);
  mix(out,w,i0,a);
 }
 /* The rumble that fills between the arrivals: low noise following their density. */
 const bed=noise(n,rnd);
 filt(bed,bq('lp',clamp(900*Math.exp(-D/3000),70,900),.7,sr),2);
 const dens=new Float32Array(n);
 for(const s of seg){const i=Math.round((s.r-rmin)/SPEED_OF_SOUND*sr);if(i>=0&&i<n)dens[i]+=s.len/40*Math.pow(rmin/s.r,1.1);}
 let e=0;const k=1-Math.exp(-1/(.35*sr));
 for(let i=0;i<n;i++){e+=(dens[i]*sr*.02-e)*k;bed[i]*=e;}
 mix(out,norm(bed),0,D<500?.35:.8);
 filt(out,bq('hp',18,.7,sr));
 /* A close strike overloads everything, which is what makes it a crack and not a rumble. */
 if(D<700){for(let i=0;i<Math.min(n,Math.round(.4*sr));i++){const v=out[i]*2.6;out[i]=Math.tanh(v);}}
 fade(out,sr,.4);
 return{data:norm(out,.95),sampleRate:sr};
}

/* Rain (Honours 2.8). What rain sounds like is not drops: it is tens of thousands of drops a second
   on everything within a few hundred metres, merged into one sound with a body to it — a hiss on
   stone and slate, a softer rush on grass and leaves — with a dense crackle of near impacts running
   through it that the ear hears as texture, not as events. The first version built it the other
   way round: a quiet hiss under a hundred or so loud, separate clicks a second, one drop in ten
   eleven times louder than the rest, and a ringing "plink" on a fifth of them, normalised to its
   loudest click — a leaking tap in a cave, not rain. Measured on the same seed it had a crest factor
   of 8, a fifth of its energy in the plink band and nothing below 800 Hz.

   Layers, all shaped by what it is falling on (`surface`: 'hard' — roofs, road, stone; 'soft' —
   grass, earth, leaves; or 'mixed'):
     WASH     the far field: correlated between the ears for a steady image, breathing slowly.
     PATTER   thousands of sub-millisecond impacts a second, of nearly even strength, filtered as a
              whole by the surface: a fine crackle on hard ground, a dull patter on soft.
     NEAR     a few drops a second close by, a little louder and never much louder — presence.
     BODY     the splash and run-off of heavy rain: the low roar of a downpour.
     PLOPS    only in light rain on standing water, a rare and quiet one.
   Levelled by its average loudness, not its loudest instant, so a heavier band is a louder sound
   rather than a more ticked one. Storm bands passing over are the soundscape's to add, in time with
   the ones drawn (soundscape.js). */
function renderRain(opt     ){
 opt=opt||{};
 const sr=opt.sampleRate||48000,secs=opt.seconds||6,I=clamp(opt.intensity==null?.6:opt.intensity,0,1.6);
 const surface=opt.surface||'mixed',hard=surface==='hard'?1:surface==='soft'?0:.5;
 /* Only the surface that is asked for is filtered: a bed is street or field, and doing both and
    weighting one by nought doubled the time a storm took to render. */
 const doHard=hard>0,doSoft=hard<1;
 const wet=clamp(opt.puddles==null?.3:opt.puddles,0,1);
 const n=Math.round(secs*sr),xf=.25,N=n+Math.round(xf*sr);
 const seed=opt.seed==null?61:opt.seed;
 const shared=noise(N,mulberry32(seed+4099));
 const chans=[];
 for(let c=0;c<2;c++){
  const rnd=mulberry32(seed+c*977);
  const out=new Float32Array(N);
  /* WASH. Mostly this ear's own, partly shared with the other. */
  const own=noise(N,rnd);
  const wash=new Float32Array(N);
  for(let i=0;i<N;i++)wash[i]=own[i]*.86+shared[i]*.5;
  const washHard     =doHard?(doSoft?wash.slice():wash):null,washSoft     =doSoft?wash:null;
  if(doHard){filt(washHard,bq('hp',180,.7,sr));filt(washHard,bq('peak',3200,.8,sr,2));filt(washHard,bq('peak',700,.7,sr,2.5));filt(washHard,bq('lp',10000,.7,sr));}
  if(doSoft){filt(washSoft,bq('hp',110,.7,sr));filt(washSoft,bq('peak',1300,.7,sr,3));filt(washSoft,bq('lp',6200,.7,sr));}
  /* It breathes: a slow wander of a few per cent, never a flicker. */
  let g=0,gt=0;
  for(let i=0;i<N;i++){if(i%2400===0)gt=(rnd()-.5)*.16;g+=(gt-g)*.00018;out[i]+=((doHard?washHard[i]*hard:0)+(doSoft?washSoft[i]*(1-hard):0))*(1+g);}
  /* PATTER. Thousands of tiny impacts, of nearly even strength. */
  const pat=new Float32Array(N),rate=1500+5400*I;
  for(let t=rnd()*.002;t<N/sr;t+=-Math.log(Math.max(1e-6,rnd()))/rate){
   const at=Math.round(t*sr),len=Math.round((.00035+rnd()*.0009)*sr),k0=Math.exp(-1/(len*.32));
   let e=.55+rnd()*.45;
   for(let k=0;k<len&&at+k<N;k++){pat[at+k]+=(rnd()*2-1)*e;e*=k0;}
  }
  const patHard     =doHard?(doSoft?pat.slice():pat):null,patSoft     =doSoft?pat:null;
  if(doHard){filt(patHard,bq('hp',1100,.7,sr));filt(patHard,bq('peak',4200,.9,sr,2));filt(patHard,bq('lp',9000,.7,sr));}
  if(doSoft){filt(patSoft,bq('lp',2100,.7,sr));filt(patSoft,bq('hp',260,.7,sr));}
  const pr=(doHard?rms(patHard)*hard:0)+(doSoft?rms(patSoft)*(1-hard):0)||1,wr=rms(out)||1;
  const pg=wr*(.42+.18*Math.min(I,1))/pr;
  for(let i=0;i<N;i++)out[i]+=((doHard?patHard[i]*hard:0)+(doSoft?patSoft[i]*(1-hard):0))*pg;
  /* NEAR. A few drops a second close by: a tick off something hard, a tup into earth. */
  const near=new Float32Array(N),nearRate=5+20*I;
  for(let t=rnd()*.1;t<N/sr;t+=-Math.log(Math.max(1e-6,rnd()))/nearRate){
   const at=Math.round(t*sr),isHard=rnd()<hard,len=Math.round((isHard?.0022:.004)*sr),a=.7+rnd()*.3;
   const f=isHard?2600+rnd()*3400:500+rnd()*500,k0=Math.exp(-1/(len*.28));let ph=rnd()*TAU,e=a;
   for(let k=0;k<len&&at+k<N;k++){ph+=TAU*f/sr;near[at+k]+=e*((rnd()*2-1)*.65+Math.sin(ph)*.35);e*=k0;}
  }
  filt(near,bq(hard>.5?'hp':'lp',hard>.5?900:1500,.7,sr));
  /* Sized against the wash, not against their own average — they are sparse, and scaled by their
     own average each one stood out like a dripping tap. At most a little above the texture. */
  for(let i=0;i<N;i++)out[i]+=near[i]*wr*1.15;
  /* BODY. The splash and run-off under it all: some in steady rain, a roar in a downpour. */
  if(I>.3){
   const body=noise(N,rnd);filt(body,bq('lp',950,.7,sr));filt(body,bq('hp',140,.7,sr));
   const br=rms(body)||1,k=Math.min(1,(I-.3)*.95);
   for(let i=0;i<N;i++)out[i]+=body[i]/br*wr*.65*k;
  }
  /* PLOPS. Only light rain on standing water, and seldom. */
  if(I<.9&&wet>.2){
   const plopRate=.8*wet*(1-I);
   for(let t=rnd()*.5;t<N/sr;t+=-Math.log(Math.max(1e-6,rnd()))/plopRate){
    const at=Math.round(t*sr),f=650+rnd()*700,len=Math.round(.045*sr);let ph=0;
    for(let k=0;k<len&&at+k<N;k++){ph+=TAU*f*(1+k/len*.6)/sr;out[at+k]+=Math.sin(ph)*Math.exp(-k/(len*.25))*wr*.35;}
   }
  }
  filt(out,bq('hp',55,.7,sr));
  /* Levelled by its average loudness, a little louder the heavier it is; the rare peak rounded off. */
  const target=.085+.035*Math.min(I,1.4),r0=rms(out)||1;
  for(let i=0;i<N;i++){const v=out[i]*target/r0;out[i]=Math.abs(v)<.5?v:Math.sign(v)*(.5+.4*Math.tanh((Math.abs(v)-.5)/.4));}
  chans.push(loopify(out,sr,xf));
 }
 return{L:chans[0],R:chans[1],sampleRate:sr};
}
function rms(b     ){let e=0;for(let i=0;i<b.length;i++)e+=b[i]*b[i];return Math.sqrt(e/Math.max(1,b.length));}

/* Wind. What is heard of the wind round a listener is the air's turbulence at his ear and the air rushing over the
   ground and everything on it: broadband, its weight low but not narrow, its middle rising with the speed (the eddies
   off a thing of size D come at about 0.2 U / D a second: a head, a post, a stalk). `strength` is the wind there over
   12 m/s. soundscape.js gives the bed its loudness by the battle's own law for the wind's noise at an ear (senses.js
   S.windNoise: 18 + 26 log10(1 + v) dB) and its gusts from the battle's field as they pass (sward.js windAt).

   (Hush 7.101) Before, the roar was noise through four poles under 180-300 Hz and carried most of the bed's
   energy: noise squeezed into a band that narrow and that low has a loudness that lurches tens of times a second,
   which the ear hears as roughness (amplitude changes at 15 to 300 a second), so the bed burbled like broken surf.
   Its flutter was a new level every quarter second, reached in 35 ms: steps. Now the roar is two poles over a corner
   that rises with the speed, the rush a broad band two octaves wide, a little air high over the grass, each mixed by
   its own loudness, so the low band no longer outweighs the middle; and the flutter finer than the battle's gusts
   (cells of 22 m going by at the wind's speed, a few seconds each) is a smooth wander, an Ornstein-Uhlenbeck walk of
   a third of a second and a tenth either way:  f += -f dt/tau + sigma sqrt(2 dt/tau) N(0,1). The street's whistle is
   its own bed (renderWhistle), so the field's wind and the street's are no longer one buffer cached by whichever
   was heard first. */
function renderWind(opt     ){
 opt=opt||{};
 const sr=opt.sampleRate||48000,secs=opt.seconds||14,W=clamp(opt.strength==null?.5:opt.strength,0,1.8),v=12*W;
 const N=Math.round(secs*sr)+Math.round(.3*sr),chans=[];
 for(let c=0;c<2;c++){
  const rnd=mulberry32((opt.seed==null?73:opt.seed)+c*1543),out=new Float32Array(N);
  /* the flutter: tau 0.33 s, sigma 0.1; a uniform draw times sqrt(12) has a variance of one */
  const fl=new Float32Array(N),k=1/(.33*sr),s=.1*Math.sqrt(2*k)*Math.sqrt(12);let f=0;
  for(let i=0;i<N;i++){f+=-f*k+s*(rnd()-.5);fl[i]=f;}
  const roar=noise(N,rnd);filt(roar,bq('lp',90+22*v,.5,sr));filt(roar,bq('hp',35,.7,sr));
  for(let i=0;i<N;i++)roar[i]*=1+.6*fl[i];
  /* the rush of air over things, strongest in the flutter's peaks */
  const rush=noise(N,rnd);filt(rush,bq('bp',380+55*v,.45,sr));
  for(let i=0;i<N;i++){const g=1+1.4*fl[i];rush[i]*=g>0?g:0;}
  /* and the air over the grass, high and faint, only in a fresh wind */
  const air=noise(N,rnd);filt(air,bq('hp',2200,.6,sr));filt(air,bq('lp',7000,.6,sr));
  for(let i=0;i<N;i++){const g=1+2*fl[i];air[i]*=g>0?g*g:0;}
  const r1=rms(roar)||1,r2=rms(rush)||1,r3=rms(air)||1,a1=.42,a2=.5+.15*W,a3=.05+.1*W;
  for(let i=0;i<N;i++)out[i]=roar[i]/r1*a1+rush[i]/r2*a2+air[i]/r3*a3;
  chans.push(loopify(out,sr,.3));
 }
 return{L:norm(chans[0],.7),R:norm(chans[1],.7),sampleRate:sr};
}
/* (Hush 7.101) The wind's whistle round corners and wires, a thing of streets: narrow resonances (an aeolian tone
   locks on to a wire or an edge and lets go again), its own bed beside the wind's, faded in where there are streets
   round the listener and as the gust there passes about 6 m/s (soundscape.js). Each tone comes and goes on its own
   slow wander, a second and a half, as lock-in does. */
function renderWhistle(opt     ){
 opt=opt||{};
 const sr=opt.sampleRate||48000,secs=opt.seconds||14,N=Math.round(secs*sr)+Math.round(.3*sr),chans=[];
 for(let c=0;c<2;c++){
  const rnd=mulberry32((opt.seed==null?79:opt.seed)+c*1543),out=new Float32Array(N);
  for(let j=0;j<3;j++){
   const wf=700+rnd()*1900,w=noise(N,rnd);filt(w,bq('bp',wf,28,sr),2);
   const k=1/(1.5*sr),s=Math.sqrt(2*k)*Math.sqrt(12);let f=0;
   for(let i=0;i<N;i++){f+=-f*k+s*(rnd()-.5);const g=f-.4;w[i]*=g>0?g*g:0;}
   const r=rms(w)||1;for(let i=0;i<N;i++)out[i]+=w[i]/r*.33;
  }
  chans.push(loopify(out,sr,.3));
 }
 return{L:norm(chans[0],.7),R:norm(chans[1],.7),sampleRate:sr};
}

/* Footsteps, by what they land on. */
const SURFACES     ={
 hard:  {click:[1800,.9],grit:.35,thud:[140,.35],len:.13},
 gravel:{click:[3400,.5],grit:1,thud:[120,.3],len:.2,grains:26},
 snow:  {click:[2200,.2],grit:.2,thud:[110,.5],len:.22,crunch:40},
 mud:   {click:[600,.1],grit:.1,thud:[90,.6],len:.25,suck:true},
 grass: {click:[900,.15],grit:.25,thud:[100,.45],len:.16,swish:true},
 floor: {click:[1500,.7],grit:.15,thud:[170,.7],len:.16,hollow:185},
 water: {click:[1500,.3],grit:.2,thud:[120,.3],len:.22,splash:true},
 rubble:{click:[2600,.7],grit:.8,thud:[150,.45],len:.2,grains:14},
 /* Sand gives under the boot: almost no heel click, a dull thud, and a soft dry hiss of grains
    shifting rather than gravel's bright crunch. Dry steppe is baked earth with burnt grass on it:
    a harder footfall, and stalks that crackle. Arid ground and the summer steppe used to be gravel
    and a wet lawn. */
 sand:  {click:[700,.12],grit:.7,gritBand:[500,2600],thud:[105,.55],len:.22,crunch:26,crunchFrom:900,crunchSpan:2200,crunchAmp:.55},
 dry:   {click:[1300,.3],grit:.35,thud:[125,.45],len:.18,grains:16,grainFrom:2600,grainSpan:4200,swish:true}
};
function renderFootstep(surface     ,opt     ){
 opt=opt||{};
 const S_=SURFACES[surface]||SURFACES.hard,sr=opt.sampleRate||48000;
 const rnd=mulberry32((opt.seed==null?131:opt.seed)+(opt.variation||0)*3571+surface.length*19);
 const n=Math.round((S_.len+.1)*sr),out=new Float32Array(n);
 /* The heel's thud is let die away (0.16 s) rather than cut at 0.09 s. */
 const th=sweepTone(Math.round(.16*sr),sr,S_.thud[0]*1.5,S_.thud[0],.01,.025,Math.PI/2);
 mix(out,norm(th),0,S_.thud[1]);
 const c=noise(Math.round(.02*sr),rnd);env(c,sr,.0002,.003,1);filt(c,bq('bp',S_.click[0]*(.85+rnd()*.3),1.2,sr));
 mix(out,norm(c),Math.round(.004*sr),S_.click[1]);
 const g=noise(Math.round(S_.len*sr),rnd);env(g,sr,.004,S_.len*.35,1.4);
 if(S_.gritBand){filt(g,bq('hp',S_.gritBand[0],.7,sr));filt(g,bq('lp',S_.gritBand[1],.7,sr));}
 else filt(g,bq('hp',1500,.7,sr));
 mix(out,norm(g),Math.round(.01*sr),S_.grit*.3);
 if(S_.grains||S_.crunch){
  const count=S_.grains||S_.crunch;
  for(let k=0;k<count;k++){
   const at=Math.round((.01+Math.pow(rnd(),.7)*S_.len*.8)*sr),len=Math.round(.003*sr),q=noise(len,rnd);
   const from=S_.crunchFrom||S_.grainFrom||(S_.crunch?1500:2500),span=S_.crunchSpan||S_.grainSpan||3500;
   env(q,sr,.00005,.0008,1);filt(q,bq('bp',from+rnd()*span,2,sr));
   mix(out,q,at,(.12+rnd()*.25)*(S_.crunchAmp||1));
  }
 }
 if(S_.suck){const s=sweepTone(Math.round(.15*sr),sr,420,140,.05,.05,0);mix(out,norm(s),Math.round(.05*sr),.25);}
 if(S_.hollow)mix(out,modeTone(Math.round(.15*sr),sr,S_.hollow*(.9+rnd()*.2),.04,0),Math.round(.003*sr),.3);
 if(S_.swish){const s=noise(Math.round(.12*sr),rnd);env(s,sr,.02,.05,1);filt(s,bq('bp',4200,.6,sr));mix(out,norm(s),0,.2);}
 if(S_.splash){
  const s=noise(Math.round(.12*sr),rnd);env(s,sr,.002,.035,1);filt(s,bq('bp',2400,.7,sr));mix(out,norm(s),Math.round(.006*sr),.55);
  for(let k=0;k<3;k++){const f=900+rnd()*2000,len=Math.round(.02*sr),b=new Float32Array(len);let ph=0;for(let i=0;i<len;i++){const tt=i/sr;ph+=TAU*f*(1+tt*12)/sr;b[i]=Math.sin(ph)*Math.exp(-tt/.007);}mix(out,b,Math.round((.02+rnd()*.08)*sr),.18);}
 }
 filt(out,bq('hp',45,.7,sr));
 fade(out,sr,.02);
 return norm(out,.8);
}

/* Glass going: the crack, then the shards coming down, each ringing high and short and bouncing. */
function renderGlass(opt     ){
 opt=opt||{};
 const sr=opt.sampleRate||48000,rnd=mulberry32((opt.seed==null?151:opt.seed)+(opt.variation||0)*6007);
 const n=Math.round(1.3*sr),out=new Float32Array(n);
 const crack=noise(Math.round(.03*sr),rnd);env(crack,sr,.00003,.004,1);filt(crack,bq('hp',2200,.6,sr));
 mix(out,norm(crack),0,1);
 const pop=sweepTone(Math.round(.05*sr),sr,420,160,.01,.012,Math.PI/2);mix(out,norm(pop),0,.4);
 const shards=14+Math.floor(rnd()*16);
 for(let k=0;k<shards;k++){
  const fall=.03+Math.pow(rnd(),1.6)*.9,f=2800+rnd()*6500;
  for(let b=0;b<1+(rnd()<.5?1:0);b++){
   const at=Math.round((fall+b*(.04+rnd()*.07))*sr);if(at>=n-100)continue;
   const t=modeTone(Math.round(.06*sr),sr,f*(1+b*.03),.006+rnd()*.012,rnd()*TAU);
   const tick=noise(Math.round(.004*sr),rnd);env(tick,sr,.00002,.0006,1);
   mix(out,t,at,(.18+rnd()*.3)/(1+b));mix(out,tick,at,.2/(1+b));
  }
 }
 filt(out,bq('hp',300,.7,sr));
 fade(out,sr,.05);
 return norm(out,.85);
}

/* An electrical failure: the bang of a transformer going or a conductor shorting to earth, the blue
   crackle of the arc, and the loud hum under it for as long as it holds. */
function renderArc(opt     ){
 opt=opt||{};
 const sr=opt.sampleRate||48000,rnd=mulberry32((opt.seed==null?163:opt.seed)+(opt.variation||0)*7121);
 const dur=.9+rnd()*.8,n=Math.round(dur*sr),out=new Float32Array(n);
 const bang=friedlander(Math.round(.06*sr),sr,.0015,1.5);filt(bang,bq('hp',80,.6,sr));mix(out,norm(bang),0,1);
 const hum=new Float32Array(n);
 for(let i=0;i<n;i++){const t=i/sr;hum[i]=Math.sin(TAU*100*t)+.6*Math.sin(TAU*200*t+.5)+.4*Math.sin(TAU*300*t+1.1)+.25*Math.sin(TAU*500*t);}
 for(let i=0;i<n;i++){const t=i/sr;hum[i]*=Math.exp(-t/(dur*.5))*(t<.02?t/.02:1);}
 saturate(hum,3);
 mix(out,norm(hum),Math.round(.01*sr),.45);
 for(let t=.01;t<dur;t+=.002+rnd()*.02){
  const len=Math.round(.004*sr),c=noise(len,rnd);env(c,sr,.00002,.0008,1);filt(c,bq('hp',2000,.6,sr));
  mix(out,c,Math.round(t*sr),(.2+rnd()*.5)*Math.exp(-t/(dur*.6)));
 }
 fade(out,sr,.05);
 return norm(out,.9);
}

/* A loop: a transformer's hum (twice the mains frequency and its harmonics, a few per cent of noise),
   a sodium lamp's ballast buzz, or a diesel set. */
function renderHum(opt     ){
 opt=opt||{};
 const sr=opt.sampleRate||48000,rnd=mulberry32(opt.seed==null?181:opt.seed);
 const f=opt.f||100,cycles=Math.round(f*1.5),n=Math.round(cycles/f*sr),out=new Float32Array(n);
 const h=opt.buzz?[1,.8,.7,.6,.5,.45,.4,.3]:[1,.45,.28,.14,.08];
 for(let i=0;i<n;i++){const t=i/sr;let v=0;for(let k=0;k<h.length;k++)v+=h[k]*Math.sin(TAU*f*(k+1)*t+k*.7);out[i]=v;}
 if(opt.buzz)saturate(out,2.2);
 const hiss=noise(n,rnd);filt(hiss,bq('bp',f*8,1.5,sr));mix(out,norm(hiss),0,.05);
 return norm(out,.5);
}

/* Fire: the roar of it, and the crackle and pop of things in it giving way. */
function renderFire(opt     ){
 opt=opt||{};
 const sr=opt.sampleRate||48000,secs=opt.seconds||6,n=Math.round(secs*sr);
 const rnd=mulberry32(opt.seed==null?191:opt.seed),out=new Float32Array(n+Math.round(.1*sr));
 const roar=noise(out.length,rnd);filt(roar,bq('lp',260,.7,sr),2);filt(roar,bq('hp',30,.7,sr));
 let g=.5;for(let i=0;i<roar.length;i++){g+=((rnd())-g)*.00005;roar[i]*=.5+g;}
 mix(out,norm(roar),0,.7);
 for(let t=0;t<secs;t+=-Math.log(Math.max(1e-6,rnd()))/28){
  const pop=rnd()<.08,len=Math.round((pop?.01:.003)*sr),c=noise(len,rnd);
  env(c,sr,.00003,pop?.003:.0008,1);filt(c,bq('bp',pop?900+rnd()*800:2500+rnd()*4000,1,sr));
  mix(out,c,Math.round(t*sr),pop?.9:.25+rnd()*.35);
 }
 return norm(loopify(out,sr,.1),.6);
}

/* (The wind) What the wind moves, heard: a crown of leaves, a pine's needles, bare twigs in winter, long grass. Each a
   loop of the texture alone: soundscape.js (rustle) gives it its loudness from the gust at the leaves themselves
   (sward.js windAt) and its place. EST throughout, as these sound:
     leaves  leaves rubbing and knocking: a broad rustle from 1.2 to 7 kHz, fluttering as the leaves do (a few to thirty
             times a second), and the tick of a leaf on a leaf
     pines   needles do not knock: a smooth sough from 300 Hz to 2.5 kHz, swelling and easing over a second or so
     twigs   a bare crown: a thin hiss high up, 2 to 9 kHz, and a branch creaking now and then
     grass   long grass and corn: a soft swish from 600 Hz to 5 kHz in slow waves */
function renderRustle(opt     ){
 opt=opt||{};
 const sr=opt.sampleRate||48000,secs=opt.seconds||7,kind=opt.kind||'leaves',n=Math.round(secs*sr);
 const rnd=mulberry32((opt.seed==null?331:opt.seed)+(kind==='pines'?17:kind==='twigs'?29:kind==='grass'?41:0)),out=new Float32Array(n+Math.round(.2*sr)),N=out.length;
 const body=noise(N,rnd);
 /* a slow swell: a target every `step` seconds, eased toward */
 const swell=(step     ,lo     ,hi     ,rate     )=>{let g=(lo+hi)/2,t=g;const k=Math.round(step*sr);for(let i=0;i<N;i++){if(i%k===0)t=lo+(hi-lo)*rnd();g+=(t-g)*rate;body[i]*=g;}};
 if(kind==='leaves'){
  filt(body,bq('hp',1200,.7,sr),2);filt(body,bq('lp',7000,.7,sr));
  const fl=[4+rnd()*4,9+rnd()*6,17+rnd()*12,26+rnd()*8],ph=fl.map(()=>rnd()*6.283);
  for(let i=0;i<N;i++){const t=i/sr;let m=0;for(let k=0;k<fl.length;k++)m+=Math.max(0,Math.sin(6.283*fl[k]*t+ph[k]));body[i]*=.35+.65*m/fl.length*2;}
  mix(out,norm(body),0,.8);
  for(let t=0;t<secs;t+=-Math.log(Math.max(1e-6,rnd()))/90){const len=Math.round(.004*sr),c=noise(len,rnd);env(c,sr,.0002,.002,1);
   filt(c,bq('bp',2500+rnd()*4000,1.5,sr));mix(out,c,Math.round(t*sr),.15+rnd()*.2);}
 }else if(kind==='pines'){
  filt(body,bq('hp',300,.7,sr),2);filt(body,bq('lp',2500,.7,sr),2);swell(.35,.45,1,.00004);mix(out,norm(body),0,.85);
 }else if(kind==='twigs'){
  filt(body,bq('hp',2000,.7,sr),2);filt(body,bq('lp',9000,.7,sr));swell(.25,.4,1,.0001);mix(out,norm(body),0,.7);
  for(let t=.5;t<secs-.5;t+=1.5+rnd()*3){const len=Math.round((.12+rnd()*.15)*sr),c=new Float32Array(len),f0=180+rnd()*200;
   for(let i=0;i<len;i++){const u=i/len;c[i]=Math.sin(6.283*(f0*(1+.4*u))*i/sr)*Math.sin(Math.PI*u)*(.6+.4*rnd());}
   mix(out,c,Math.round(t*sr),.12);}
 }else{
  filt(body,bq('hp',600,.7,sr),2);filt(body,bq('lp',5000,.7,sr));swell(.6,.3,1,.00003);mix(out,norm(body),0,.8);
 }
 return norm(loopify(out,sr,.15),.6);
}

/* (Crickets 7.252) A chorus of insects of a kind (insects.ts), a loop of `seconds` s: `n` singers at their own
   distances (a gain each), their carriers and rates a few per cent apart, their phases their own; placed round the loop
   (a song crossing its end comes in at its start), so the loop has no seam.
     cricket      chirps of three or four pulses of the carrier (a field cricket's 4.6 kHz), the chirps at the air's rate
                  (Dolbear's law, insects.ts insectRate: N60 = 7.2 T - 32 a minute), the pulses quickening with the warmth
                  (some 25 a second at 20 °C, EST), each pulse a raised cosine of 0.6 of its period
     grasshopper  songs of one to two and a half seconds, a pulse every 1/30 s or so (each a scrape of the hind leg's file
                  across the wing's vein: a burst of noise 6 to 14 kHz), then a rest of two to six
     cicada       the tymbals buckling some 200 times a second, each click the body's resonance near the carrier dying in
                  two milliseconds, in phrases that swell over a second or two, hold, and fall away */
function renderChorus(opt     ){
 opt=opt||{};
 const sr=opt.sampleRate||48000,secs=opt.seconds||8,N=Math.round(secs*sr),out=new Float32Array(N),kind=opt.kind||'cricket';
 const T=Number.isFinite(opt.tempC)?opt.tempC:20,rnd=mulberry32((opt.seed==null?907:opt.seed)+(kind==='grasshopper'?13:kind==='cicada'?29:0));
 const put=(i0        ,b              ,g        )=>{for(let i=0;i<b.length;i++){const j=(i0+i)%N;out[j<0?j+N:j]+=b[i]*g;}};
 if(kind==='cricket'){
  const n=opt.n||10,rate=Math.max(10,Math.min(220,7.2*T-32))/60,pr=Math.max(8,25*Math.max(.4,T/20));
  for(let s=0;s<n;s++){
   const f=4600*(1+(rnd()-.5)*.1),cr=rate*(1+(rnd()-.5)*.15),pp=1/(pr*(1+(rnd()-.5)*.1)),np=3+(rnd()<.5?1:0),g=.25+.75*rnd(),ph=rnd()/cr;
   const pl=Math.round(.6*pp*sr),pulse=new Float32Array(pl);
   for(let i=0;i<pl;i++)pulse[i]=Math.sin(6.283185*f*i/sr)*.5*(1-Math.cos(6.283185*i/pl));
   for(let t=ph;t<secs;t+=1/cr*(1+(rnd()-.5)*.06))for(let k=0;k<np;k++)put(Math.round((t+k*pp)*sr),pulse,g*(k===np-1?.8:1));
  }
 }else if(kind==='grasshopper'){
  const n=opt.n||6,pr=30*Math.max(.6,T/25);
  for(let s=0;s<n;s++){
   const g=.25+.75*rnd(),fc=9000*(1+(rnd()-.5)*.3);let t=rnd()*secs;
   const song=1+rnd()*1.5,rest=2+rnd()*4,cycles=Math.max(1,Math.floor(secs/(song+rest)));
   for(let c=0;c<cycles;c++){
    for(let u=0;u<song;u+=1/(pr*(1+(rnd()-.5)*.1))){const len=Math.round(.006*sr),b=noise(len,rnd);
     for(let i=0;i<len;i++)b[i]*=Math.sin(Math.PI*i/len);filt(b,bq('bp',fc*(.85+.3*rnd()),1.2,sr));
     const sw=Math.sin(Math.PI*u/song);put(Math.round((t+u)*sr),b,g*(.4+.6*sw));}
    t+=song+rest;
   }
  }
 }else{
  const n=opt.n||3;
  for(let s=0;s<n;s++){
   const f=5200*(1+(rnd()-.5)*.2),cl=200*(1+(rnd()-.5)*.2),g=.4+.6*rnd(),len=Math.round(.002*sr),click=new Float32Array(len*2);
   for(let i=0;i<click.length;i++)click[i]=Math.sin(6.283185*f*i/sr)*Math.exp(-i/len);
   let t=rnd()*secs;const up=1+rnd(),hold=3+rnd()*3,down=.8+rnd()*.6,gap=rnd()*3,ph=up+hold+down;
   for(let u=0;u<ph;u+=1/cl){const e=u<up?u/up:u<up+hold?1:1-(u-up-hold)/down;put(Math.round((t+u)*sr),click,g*e*e);}
   t+=ph+gap;
  }
 }
 /* a little air between the singers and the ear: the highest of it softened (EST) */
 filt(out,bq('lp',kind==='grasshopper'?15000:12000,.7,sr));
 return norm(out,.6);
}

/* ---- (Sounders aboard) THE VEHICLES' SOUNDERS. What rings in a vehicle's warning devices, each made from the thing that
   makes it rather than from a recording: renderBeep sends a beep here when its transducer is one of these kinds.

   A gaussian draw for a unit's scatter, a two-pole resonator at f with bandwidth f/Q (unit gain at its peak), and a slow
   wander (three incommensurate sines: a hand's waver, a reed's drift). */
const gaussOf=(rnd     )=>Math.sqrt(-2*Math.log(Math.max(1e-12,rnd())))*Math.cos(TAU*rnd());
function resoOf(f     ,Q     ,sr     ){
 const r=Math.exp(-Math.PI*(f/Q)/sr),th=TAU*Math.min(f,sr*.46)/sr,a1=2*r*Math.cos(th),a2=-r*r,b0=(1-r)*Math.sqrt(1-2*r*Math.cos(2*th)+r*r);
 let y1=0,y2=0;
 return(x     )=>{const y=b0*x+a1*y1+a2*y2;y2=y1;y1=y;return y;};
}
function wanderOf(rnd     ,rate     ){const p=[rnd()*TAU,rnd()*TAU,rnd()*TAU],f=[rate,rate*1.73,rate*2.91];return(t     )=>(Math.sin(TAU*f[0]*t+p[0])+.6*Math.sin(TAU*f[1]*t+p[1])+.35*Math.sin(TAU*f[2]*t+p[2]))/1.95;}

/* THE DISC HORN (a car's, a van's, a lorry's electric horn). A steel diaphragm with an iron armature at its middle over an
   electromagnet whose current runs through contacts the armature itself opens: pulled down, it opens them, the pull dies,
   the diaphragm springs back and shuts them again, about f times a second. At the bottom of each stroke the armature
   strikes the pole piece, and the tone disc on its stem rings at its own pitch after each blow (EST 2.4 to 3 kHz): that
   ring is the horn's brightness, the band UN R28 asks it to fill (the level in 1.8 to 3.55 kHz over any component
   above). The contacts' arcing makes each period a little different (EST 0.9 %) and now and then they bounce (a second,
   weaker blow): the rasp. The swing builds over the first strokes (the coil's current rises over L/R, EST 1.5 ms) and
   dies within a few milliseconds of the current being cut. A higher supply runs it faster and harder (EST 9 % of pitch
   for each tenth more volts: a running engine's 14 V against a resting battery's 12.4). opt: {f, fT, dur, jit, volts,
   seed}. */
function renderDiscHorn(opt     ){
 const sr=opt.sampleRate||48000,rnd=mulberry32(opt.seed||11),dur=Math.max(.02,opt.dur||.4),volts=opt.volts||1;
 const f=(opt.f||420)*(1+.09*(volts-1)),fT=opt.fT||2600,jit=opt.jit==null?.009:opt.jit;
 const M=Math.round(dur*sr),N=M+Math.round(.03*sr),y=new Float32Array(N);
 const dia=resoOf(f*1.03,4.5,sr),disc=resoOf(fT,14,sr),disc2=resoOf(fT*1.61,9,sr),body=resoOf(f*2.02,6,sr);
 const strikes       =[];let t=.0015+.5/f,k=0;
 while(t<dur){strikes.push([t,1-Math.pow(.55,k+1)]);t+=(1/f)*(1+jit*gaussOf(rnd));k++;}
 const force=new Float32Array(N),blow=new Float32Array(N);
 for(let s=0;s<strikes.length;s++){
  const ts=strikes[s][0],a=strikes[s][1],P=s+1<strikes.length?strikes[s+1][0]-ts:1/f,w=.45*P;
  const i0=Math.round((ts-w)*sr),n=Math.round(w*sr);
  for(let i=0;i<n;i++)if(i0+i>=0&&i0+i<N)force[i0+i]+=a*Math.sin(Math.PI*i/n);
  const ib=Math.round(ts*sr),am=a*(1+.2*gaussOf(rnd));
  if(ib<N){blow[ib]+=am;if(ib+1<N)blow[ib+1]-=.5*am;}
  if(rnd()<.2){const ib2=ib+6+Math.floor(rnd()*14);if(ib2<N)blow[ib2]+=.35*am;}
 }
 let v1=0;
 for(let i=0;i<N;i++){
  const d=dia(force[i]*.25+blow[i]*3),acc=d-v1;v1=d;
  y[i]=acc*14+disc(blow[i]*6)*4.2+disc2(blow[i]*6)*1.1+body(blow[i]*3)*.9+blow[i]*.6;
 }
 /* the swing's hard limits, the armature at the pole and the diaphragm at its rim (a soft clip, EST); the housing: little
    under 300 Hz from a disc this size, the band's lift, nothing much over 8 kHz. (Sounders aboard) the clip bent at four
    times the rate (bendOS): the disc's ring and the blows reach past 10 kHz, and their clipped harmonics folded back */
 norm(y,1);{const k=Math.tanh(1.6);bendOS(y,(x        )=>Math.tanh(1.6*x)/k);}
 filt(y,bq('hp',280,.7,sr));filt(y,bq('peak',2900,1.1,sr,4));filt(y,bq('lp',8000,.7,sr));
 for(let i=M;i<N;i++)y[i]*=Math.exp(-(i-M)/sr/.004);
 return norm(y,.5);
}
/* a horn as fitted: one, or a pair a set interval apart (the high note a touch louder in the band), each its own unit
   and its own seed, wired together so they sound at once */
function renderDiscHorns(opt     ){
 const n=opt.pair?2:1,seed=opt.seed||11,a=renderDiscHorn(Object.assign({},opt,{seed:seed*3+1}));
 if(n<2)return a;
 /* the second unit is its own: tuned to its nominal note to a per cent or so (EST 1 %, by its seed), so the harmonics the two
    notes share (420 x 5 = 525 x 4 = 2100 Hz) do not quite meet and beat a few times a second, the roughness of a real pair */
 const rp=mulberry32(seed*7+3),det=1+.01*(rp()+rp()+rp()-1.5)/.5;
 const b=renderDiscHorn(Object.assign({},opt,{f:(opt.f||420)*opt.pair*det,fT:(opt.fT||2600)*1.18,seed:seed*3+2}));
 const y=new Float32Array(Math.max(a.length,b.length));mix(y,a,Math.round(.0007*(opt.sampleRate||48000)),.85);mix(y,b,0,1);
 return norm(y,.5);
}

/* THE AIR HORN (a lorry's trumpets, a locomotive's chord, a ship's Tyfon, a fire engine's two-tone), as a source and a
   filter. Air from the reservoir lifts a diaphragm off its seat and the bell's column takes the puffs. What the valve lets
   through is not a steady wave: each puff is the diaphragm's own stroke, a little longer or shorter than the last
   (jitter: a correlated wander, EST 0.6 % stroke to stroke and 0.3 % slow), stronger or weaker (shimmer, EST 6 %),
   opening gently and slamming shut (a Rosenberg pulse: open for EST 0.45 of the stroke, closing in the next 0.12 to
   0.22, the quicker at full pressure, which is the brassiness), the air's turbulence riding on each puff while the gap
   is open. At the start the valve flutters before it locks on, alternate strokes strong and weak (period doubling, EST
   30 % dying over 60 ms), its pitch climbing with the chamber's pressure onto the bell's (EST from 12 % under; the
   chamber fills over tauP, EST 40 ms for a lorry's, 70 for a locomotive's long manifold, 120 for a ship's); at the end,
   as the pressure fails, the strokes double again and it growls out. The bell does not follow the valve: its
   resonances stand where its length puts them, on its own note's harmonics stretched a little by the flare (EST 0.4 % a
   harmonic), each sharper at the bottom than the top (Q EST 26 at the first, falling as 1 / (1 + 0.3 (n - 1))),
   weighted as its mouth radiates them (EST rising to the 4th, falling after), with a little of the stroke straight
   through (the flare's top). So a stroke off pitch is heard through a bell that does not fit it, dull, and blooms as the
   pitch comes on. A chord's bells are fed down the manifold a few milliseconds apart, each its own unit a few tenths of
   a per cent off its note: they beat. Nothing here repeats exactly; a tone of steady harmonics (this function before)
   was a synthesiser's ("8 bitty"). opt: {bells: [Hz...], dur, tauP, tauR, Q, modes, direct, breath (dB under),
   seed}. */
function hornStrokes(o     ,sr     ){
 const f0=o.f,dur=o.dur,tauP=o.tauP||.05,tauR=o.tauR||tauP*1.2,rnd=mulberry32(o.seed||1),lag=o.lag||0;
 const N=Math.round((dur+.5)*sr),ex=new Float32Array(N),nz=new Float32Array(N);
 let i=Math.round(lag*sr),jA=0,slow=0,alt=1;
 const pAt=(t     )=>(t<dur?1-Math.exp(-t/tauP):(1-Math.exp(-dur/tauP))*Math.exp(-(t-dur)/tauR));
 while(i<N){
  const t=Math.max(0,i/sr-lag),p=Math.max(0,pAt(t));
  if(t>dur&&p<.22)break;
  jA=.5*jA+.0052*gaussOf(rnd);slow=.995*slow+.0004*gaussOf(rnd);
  const pitch=f0*(.88+.12*Math.min(1,p/.9))*(1+jA+slow),n=Math.max(4,Math.round(sr/pitch));
  const flutter=t<dur?.3*Math.exp(-t/.06):.45*clamp((.55-p)/.3,0,1);
  alt=-alt;
  const A=Math.pow(Math.min(1,p),1.4)*(1+.06*gaussOf(rnd))*(1+alt*flutter);
  const Op=.45*(1+.04*gaussOf(rnd)),Cp=Math.max(.04,(.22-.1*Math.min(1,p))*(1+.05*gaussOf(rnd)));
  let prev=0;
  for(let j=0;j<n&&i+j<N;j++){
   const ph=j/n,u=ph<Op?.5*(1-Math.cos(Math.PI*ph/Op)):ph<Op+Cp?Math.cos(.5*Math.PI*(ph-Op)/Cp):0;
   ex[i+j]+=A*(u-prev)*n/8;prev=u;nz[i+j]=A*u;
  }
  i+=n;
 }
 const br=new Float32Array(N);for(let j=0;j<N;j++)br[j]=(rnd()*2-1)*nz[j];
 filt(br,bq('bp',2400,.7,sr));norm(br,1);norm(ex,1);
 const y=new Float32Array(N),NB=o.modes||12;
 for(let m=1;m<=NB;m++){
  const fm=f0*m*(1+.004*(m-1));if(fm>sr*.45)break;
  const z=Float32Array.from(ex),Q=(o.Q||26)/(1+.3*(m-1)),w=m<=4?Math.pow(m/4,.7):Math.pow(4/m,1.1);
  filt(z,bq('bp',fm,Q,sr));filt(z,bq('bp',fm,Q,sr));mix(y,z,0,w*Q/10);
 }
 norm(y,1);mix(y,ex,0,o.direct==null?.12:o.direct);mix(y,br,0,Math.pow(10,-(o.breath==null?22:o.breath)/20));
 return y;
}
function renderAirHorn(opt     ){
 const sr=opt.sampleRate||48000,rnd=mulberry32(opt.seed||21),bells=opt.bells||[370,466],dur=Math.max(.05,opt.dur||1);
 let N=0;const parts       =[];
 bells.forEach((fb     ,bi     )=>{
  const y=hornStrokes(Object.assign({},opt,{dur,f:fb*(1+.0025*gaussOf(rnd)),lag:bi*(.003+.007*rnd()),seed:(opt.seed||21)*31+bi}),sr);
  norm(y,Math.pow(10,(opt.spread==null?1.5:opt.spread)*gaussOf(rnd)/20));parts.push(y);N=Math.max(N,y.length);
 });
 const out=new Float32Array(N);for(const y of parts)mix(out,y,0,1);
 filt(out,bq('hp',bells[0]*.7,.7,sr));
 let end=out.length;while(end>1&&Math.abs(out[end-1])<1e-6)end--;
 return norm(out.slice(0,end),.5);
}

/* THE STEAM WHISTLE (a ship of the age of steam; a locomotive's air whistle), as a jet and a bell. A bell whistle is a
   cup over a ring-shaped slit. Steam (or air) leaves the slit as a thin sheet and meets the bell's sharp lip; which side
   of the lip it goes depends on how the air in the bell's mouth is moving as it arrives, and what goes in pushes the air
   in the bell. So the bell's own column (a pipe shut at the top: it rings at its quarter wave and its odd multiples)
   steers the jet that drives it: a loop, and the note is the bell's, pulled a little by the jet's travel time.
     THE BELL    a wave down to the shut top and back (half the note's period, whole at the top but for the walls, EST
                 0.6 %), turned over at the open mouth less what the mouth lets out: a one-pole low-pass on the reflection,
                 its corner at three times the note (a 15 cm bell's mouth lets out what has ka over about one: 730 Hz, three
                 times a 238 Hz note). What it lets out, the reflection's complement, is the sound.
     THE JET     moved sideways by the air in the mouth, answering slow movements and not fast ones (its receptivity, EST a
                 one-pole low-pass at 2.5 times the note: without it the jet drives every harmonic as hard as the note and
                 the loop is chaos), carried to the lip in 0.7 of the note's period at full pressure and longer as the
                 pressure is lower (the jet's speed goes as the root of the pressure). Between about 0.6 and 0.85 of a
                 period the bell sounds its note; quicker or slower it jumps to its third (overblowing, as whistles do).
                 At the lip the sheet divides smoothly (tanh of its offset over its thickness, the lip EST 12 % off its
                 middle); the flow's change into the bell pushes the column (EST 0.3 of the flow at the note); the edge's
                 own sound radiates straight out (EST 0.12), which is where a shut pipe's weak even harmonics come from.
                 Under its least pressure (EST a sixth of its working pressure, fully from a third) it cannot hold the
                 column up and only hisses. Its turbulence (as the jet's speed squared) is breath in the bell.
     THE STEAM   the valve opens over a tenth of a second or so (EST 0.08 s), so it speaks late and comes up onto its note
                 (measured: 204 Hz at 30 ms, 233 at 0.1 s, its 238 by 0.25 s); water lying in the line comes out first,
                 the sheet broken by slugs of it for the first half second (EST) with a crackle; the steam's hiss (EST 20
                 dB under the note) as long as there is pressure; the boiler's pressure never quite still (EST 0.4 %). On
                 air (opt.air: a locomotive's whistle) no water, less hiss (EST 30 dB under).
     A CHIME     a bell divided into chambers over one slit: each its own column driven by its own sector of the jet,
                 each its own unit a few tenths of a per cent off its note, so they beat.
   Measured: each bell plays its note to 0.02 Hz once fitted (the loop's own delays found by playing it and moving the
   column, once a note); the 3rd harmonic 9 dB and the 5th 15 dB under the note, the even ones 43 to 51 dB under.
   opt: {bells: [Hz...], dur, seed, air, open, shut, wet, hiss}. */
function steamDelay(max        ){
 const buf=new Float64Array(max+8);let w=0;
 return{put(x        ){buf[w]=x;w=(w+1)%buf.length;},
  get(d        ){const i=Math.floor(d),f=d-i,n=buf.length,at=(k        )=>buf[((w-1-k)%n+n)%n];
   const y0=at(i-1),y1=at(i),y2=at(i+1),y3=at(i+2),c0=y1,c1=.5*(y2-y0),c2=y0-2.5*y1+2*y2-.5*y3,c3=.5*(y3-y0)+1.5*(y1-y2);
   return((c3*f+c2)*f+c1)*f+c0;}};
}
function steamChamber(o     ){
 const sr=o.sr,f=o.f,N=o.p.length,y=new Float32Array(N),rnd=mulberry32(o.seed||1);
 const D=sr/(2*f)+(o.fit||0),pipe=steamDelay(Math.ceil(D)+16);
 const T=sr/f,Jf=(o.jet==null?.7:o.jet)*T,jet=steamDelay(Math.ceil(Jf*4)+16);
 const am=Math.exp(-TAU*(o.corner||3)*f/sr),ar=Math.exp(-TAU*(o.recept||2.5)*f/sr);
 const K=o.drive==null?.3:o.drive,G0=o.gain==null?.5:o.gain,h=o.thick||1,off=o.offset==null?.12:o.offset;
 const dn=sr/(TAU*f),nz=o.noise==null?.06:o.noise,edge=o.edge==null?.12:o.edge,wv=mulberry32((o.seed||1)*7+3);
 let lp=0,rec=0,Qp=0,back=0,slow=0;
 for(let n=0;n<N;n++){
  const p=o.p[n],U=Math.sqrt(Math.max(0,p));
  const pIn=.994*pipe.get(D);
  lp=(1-am)*pIn+am*lp;
  const u=-(back-pIn);
  rec=(1-ar)*(u+nz*U*U*(rnd()*2-1)*3)+ar*rec;
  jet.put(rec);
  slow=.9995*slow+.0004*(wv()*2-1);
  const Ue=U*(1+slow),J=Ue>.05?Jf/Ue:Jf*20,eta=jet.get(Math.min(J,Jf*4+8))*G0/Math.max(Ue,.05);
  const w=clamp((p-(o.least||.16))/(o.least||.16),0,1),Q=Ue*Math.tanh(eta/h+off),s=K*w*w*(Q-Qp)*dn;
  Qp=Q;
  back=-lp+s;
  pipe.put(back);
  y[n]=pIn-lp+edge*s;
 }
 return y;
}
function steamValve(dur        ,sr        ,o     ,rnd     ){
 const tail=o.air?.12:.35,N=Math.round((dur+tail+.05)*sr),p=new Float32Array(N),spit=new Float32Array(N);
 const tv=o.open||.08,tr=o.shut||.03,wet=o.air?0:(o.wet==null?1:o.wet);
 if(wet>0){let t=.02+.03*rnd();while(t<.55){const len=.003+.012*rnd(),i0=Math.round(t*sr),n=Math.round(len*sr),d=.5+.5*rnd();for(let i=0;i<n&&i0+i<N;i++)spit[i0+i]=Math.max(spit[i0+i],d*Math.sin(Math.PI*i/n));t+=.015+.09*rnd()*(1+3*t);}}
 const pull=1+.03*gaussOf(rnd);
 for(let i=0;i<N;i++){const t=i/sr,on=t<dur?1-Math.exp(-t/tv):(1-Math.exp(-dur/tv))*Math.exp(-(t-dur)/tr);p[i]=on*pull*(1-wet*spit[i]);}
 return{p,spit,N};
}
function steamPitch(y     ,sr        ,f0        ,t0        ,t1        ){
 const i0=Math.round(t0*sr),n=Math.round((t1-t0)*sr);
 const mag=(f        )=>{const w=TAU*f/sr,c=2*Math.cos(w);let s1=0,s2=0;for(let i=i0;i<i0+n;i++){const v=(y[i]||0)*(.5-.5*Math.cos(TAU*(i-i0)/n)),s=v+c*s1-s2;s2=s1;s1=s;}return s1*s1+s2*s2-c*s1*s2;};
 let best=f0,bm=-1;
 for(let f=f0*.85;f<=f0*1.15;f+=f0*.002){const m=mag(f);if(m>bm){bm=m;best=f;}}
 let lo=best-f0*.002,hi=best+f0*.002;
 for(let k=0;k<30;k++){const a=lo+(hi-lo)/3,b=hi-(hi-lo)/3;if(mag(a)>mag(b))hi=b;else lo=a;}
 return(lo+hi)/2;
}
const STEAM_FIT=new Map();
function steamFit(f        ,o     ,sr        ){
 const k=Math.round(f)+'|'+(o.jet||.7)+'|'+(o.corner||3);
 if(STEAM_FIT.has(k))return STEAM_FIT.get(k);
 let fit=0;
 for(let it=0;it<4;it++){
  const P=new Float32Array(Math.round(.7*sr)).fill(1),y=steamChamber(Object.assign({},o,{sr,f,p:P,seed:5,fit,noise:0})),fp=steamPitch(y,sr,f,.4,.65);
  if(!Number.isFinite(fp))break;
  fit+=sr/(2*f)-sr/(2*fp);
 }
 STEAM_FIT.set(k,fit);
 return fit;
}
function renderSteamWhistle(opt     ){
 const sr=opt.sampleRate||48000,dur=Math.max(.15,opt.dur||2),bells=opt.bells||[238],seed=opt.seed||31,rnd=mulberry32(seed);
 const air=!!opt.air,V=steamValve(dur,sr,opt,rnd),p=V.p,spit=V.spit,N=V.N,out=new Float32Array(N);
 bells.forEach((fb     ,bi     )=>{
  const f=fb*(1+.003*gaussOf(rnd)),o     =Object.assign({},opt,{sr,f,p,seed:seed*13+bi});
  o.fit=steamFit(fb,opt,sr)*fb/f;
  const y=steamChamber(o);
  norm(y,Math.pow(10,1.2*gaussOf(rnd)/20));
  mix(out,y,0,1);
 });
 norm(out,1);
 const hs=new Float32Array(N);for(let i=0;i<N;i++)hs[i]=(rnd()*2-1)*Math.pow(Math.max(0,p[i]),1.5);
 filt(hs,bq('hp',air?2500:1200,.7,sr));filt(hs,bq('lp',11000,.7,sr));norm(hs,1);
 mix(out,hs,0,Math.pow(10,-(opt.hiss==null?(air?30:20):opt.hiss)/20));
 if(!air){const cr=new Float32Array(N);for(let i=0;i<N;i++)if(spit[i]>.2&&rnd()<.02)cr[i]=(rnd()*2-1);filt(cr,bq('hp',1500,.7,sr));norm(cr,1);mix(out,cr,0,.12);}
 filt(out,bq('hp',bells[0]*.6,.7,sr));
 let end=out.length;while(end>1&&Math.abs(out[end-1])<1e-6)end--;
 return norm(out.slice(0,end),.5);
}

/* THE SIREN, as an amplifier, a driver and a horn. The amplifier switches its supply across the driver's coil at the
   swept note: a square (band-limited, each edge smoothed by its polyBLEP so nothing folds back under the Nyquist
   frequency: a naive square's aliases are the crossing lines of a chip tune), its edges then slowed by the output
   stage (EST a 40 microsecond rise), sagging a little as its supply does under a hundred watts (EST 4 %). The driver's
   diaphragm is a mass on a spring (EST resonance 700 Hz), with its first break-up ring (EST 4.8 kHz) and its compression
   chamber's low-pass. The horn is a bore from the throat to the mouth (EST a folded 0.35 m): what reaches the mouth
   mostly goes out, but the mouth is small to the low notes' wavelengths and sends them back inverted (a reflection that
   falls away over its cut-off, EST 1.1 kHz), to the throat and back again off the diaphragm (EST 0.82): so the horn
   rings at its own resonances, a ripple the sweep runs through, the swell and sag of a real siren's loudness as it
   climbs. In the throat the air is driven past 150 dB, where it no longer answers in proportion: a crest runs ahead of a
   trough, and an even, square-law part grows (EST the 2nd harmonic some 17 dB under the note at full power). Radiated
   as the mouth's air moves (its rate of change). sirenPitch(mode, t, o): its pitch t s into a cycle, the motor siren's
   sweep it copies (a first-order climb as a rotor spins up, a coast as it slows). opt: {mode, fLo, fHi, fA, fB, cpm,
   gate, duty (the amplifier switched on and off: gate Hz, on a share duty), dur, from, scale, ramp, periodic (a loop's
   length: its waver made to come round with it)}. */
function sirenPitch(mode     ,t     ,o     ){
 const lo=o.fLo||675,hi=o.fHi||1700;
 if(mode==='hilo'||mode==='twotone'){const P=60/(o.cpm||(mode==='hilo'?48:20));return(t%P)<P/2?(o.fA||(mode==='hilo'?833:440)):(o.fB||(mode==='hilo'?1250:587));}
 /* (Sounders aboard, the road) a car alarm's siren (EST, as such sirens run): the whoop climbs as its oscillator's
    capacitor charges, quick then slower, for most of its cycle and drops back in the rest; the phaser falls the same way;
    the machine gun's bursts (renderSiren's gate) each fall from its top to its bottom while the amplifier is on */
 if(mode==='whoop'||mode==='phaser'){const P=60/(o.cpm||(mode==='whoop'?100:300)),u=(t%P)/P,run=.86,k=mode==='whoop'?.45:.3;
  if(u<run){const x=(1-Math.exp(-(u/run)/k))/(1-Math.exp(-1/k));return mode==='whoop'?lo+(hi-lo)*x:hi-(hi-lo)*x;}
  const y=(u-run)/(1-run);return mode==='whoop'?hi-(hi-lo)*y:lo+(hi-lo)*y;}
 if(mode==='mgun'){const P=1/(o.gate||11),u=(t%P)/P;return hi-(hi-lo)*Math.min(1,u/(o.duty||.5));}
 const P=60/(o.cpm||(mode==='yelp'?194:12)),u=(t%P)/P,up=mode==='yelp'?.55:.45,tu=mode==='yelp'?.35:.4,td=mode==='yelp'?.25:.45;
 if(u<up){const x=u/up;return lo+(hi-lo)*(1-Math.exp(-x/tu))/(1-Math.exp(-1/tu));}
 const x=(u-up)/(1-up);return hi-(hi-lo)*(1-Math.exp(-x/td))/(1-Math.exp(-1/td));
}
function renderSiren(opt     ){
 const sr=opt.sampleRate||48000,mode=opt.mode||'wail',dur=Math.max(.05,opt.dur||5),N=Math.round(dur*sr),y=new Float32Array(N),t0=opt.from||0,scale=opt.scale||1;
 const rnd=mulberry32(opt.seed||7),Lp=opt.periodic||0;
 const blep=(t     ,dt     )=>{if(t<dt){t/=dt;return t+t-t*t-1;}if(t>1-dt){t=(t-1)/dt;return t*t+t+t+1;}return 0;};
 const pole1=(fc     )=>{const a=Math.exp(-TAU*fc/sr);let z=0;return(x     )=>(z=(1-a)*x+a*z);};
 const unit=(f     ,r     )=>{const w=TAU*f/sr,g=(1-r)*2*Math.sin(w),a1=-2*r*Math.cos(w),a2=r*r;let y1=0,y2=0;return(x     )=>{const v=x-a1*y1-a2*y2;y2=y1;y1=v;return v*g;};};
 /* the driver's own figures when its transducer gives them (a car alarm's piezo siren is a small, high one) */
 const slew=pole1(1/(TAU*(opt.edge||40e-6))),drv=unit(opt.drv||700,opt.drvR||.93),brk=unit(opt.brk||4800,.985),ch=pole1(opt.chamber||6200),mouth=pole1(opt.mouth||1100);
 const T=Math.max(2,Math.round((opt.horn||.35)/343*sr)),L=T+4,fwd=new Float32Array(L),bk=new Float32Array(L);
 const Rt=opt.Rt||.82,kNL=opt.nl==null?.2:opt.nl;
 /* its waver: slow, a few tenths of a per cent (a loop's made of whole turns over its length so it comes round) */
 const wf=Lp?[1/Lp,3/Lp,7/Lp]:[.9+.3*rnd(),2.3+.5*rnd(),5.1+rnd()],wp=[rnd()*TAU,rnd()*TAU,rnd()*TAU];
 const wvAt=(t     )=>(Math.sin(TAU*wf[0]*t+wp[0])+.5*Math.sin(TAU*wf[1]*t+wp[1])+.25*Math.sin(TAU*wf[2]*t+wp[2]))/1.75;
 /* a loop's pitch scaled so its whole turn, waver and all, is a whole number of cycles: the wave comes round */
 let sc=scale;
 if(Lp){const n=Math.round(Lp*sr);let tot=0;for(let i=0;i<n;i++){const t=i/sr;tot+=sirenPitch(mode,t0+t,opt)*(1+.0015*wvAt(t))/sr;}sc=Math.round(tot)/tot;}
 let ph=0,back=0,prev=0,w=0;
 for(let i=0;i<N;i++){
  const t=i/sr,wv=wvAt(t);
  const f=sirenPitch(mode,t0+t,opt)*sc*(1+.0015*wv),dt=f/sr;
  ph+=dt;if(ph>=1)ph-=1;
  let sq=ph<.5?1:-1;sq+=blep(ph,dt);sq-=blep((ph+.5)%1,dt);
  /* (Sounders aboard, the road) the amplifier gated (opt.gate Hz, on a share opt.duty): cut before the output stage, so its
     edges are the stage's own and the driver and the horn ring on through each gap by themselves */
  const g=opt.gate?(((t0+t)*opt.gate)%1<(opt.duty||.5)?1:0):1,v=slew(sq*g),sag=1-.04*(.5+.5*Math.sin(TAU*(Lp?2/Lp:1.3)*t));
  let d=drv(v*sag)*.6+v*sag*.08;d+=brk(d)*.35;d=ch(d);
  const out=d+Rt*back,nl=out+kNL*out*out/(1+Math.abs(out))-kNL*.5*Math.abs(out)*out/(2+Math.abs(out));
  fwd[w]=nl;
  const atMouth=fwd[(w-T+L)%L],refl=-.9*mouth(atMouth);
  bk[w]=refl;back=bk[(w-T+L)%L];w=(w+1)%L;
  const rad=atMouth+refl;y[i]=rad-prev;prev=rad;
 }
 /* the output stage's soft top, (Sounders aboard) bent at four times the rate (bendOS): the siren's harmonics run past
    the Nyquist frequency at the top of its sweep, and the tanh's own folded back under it */
 norm(y,1);
 {const k=Math.tanh(1.3);bendOS(y,(x        )=>Math.tanh(1.3*x)/k);}
 if(opt.ramp){const r=Math.round(opt.ramp*sr);for(let i=0;i<r&&i<N;i++){const g=.5-.5*Math.cos(Math.PI*i/r);y[i]*=g;y[N-1-i]*=g;}}
 return norm(y,.5);
}
/* A siren's cycle as a loop that joins: its total phase over the cycle made a whole number of turns (its pitch scaled by
   a part in a thousand or less), its waver and sag made to come round with it, and rendered twice over, the second
   kept: the horn's and the driver's ringing carried in from the first, so the end runs into the start as it would */
function sirenLoop(opt     ){
 const sr=opt.sampleRate||48000,mode=opt.mode||'wail';
 /* (Sounders aboard, the road) a cycle of the new shapes is its cpm's; the machine gun's, its gate's */
 const P=mode==='hilo'||mode==='twotone'?60/(opt.cpm||(mode==='hilo'?48:20)):mode==='mgun'?1/(opt.gate||11):60/(opt.cpm||(mode==='yelp'?194:mode==='whoop'?100:mode==='phaser'?300:12));
 const n=Math.max(1,Math.round((opt.cycles||1)*P*sr));
 let tot=0;for(let i=0;i<n;i++)tot+=sirenPitch(mode,i/sr,opt)/sr;
 const y=renderSiren(Object.assign({},opt,{dur:2*n/sr,scale:Math.round(tot)/tot,ramp:0,periodic:n/sr}));
 return norm(y.slice(n,2*n),.5);
}

/* THE CHIME (a cluster's warning chime: a door open, the lights left on, the belt), as the cluster makes it (Sounders
   aboard, the road): a recording of a struck bar played by the cluster through its sounder, in the dash, in the cab.
     THE STRIKE   the plunger's contact, a quarter of a millisecond (steel on steel, EST): a force like a half-sine, which
                  rings every mode of the bar with its own spectrum (strong low, falling over 1 / contact time), the
                  'tick' at the front of a ding;
     THE BAR      its modes at a free bar's ratios (1, 2.756, 5.404, 8.933), each a resonator dying at its own rate (the
                  higher sooner), each struck as the hammer's place along it takes it (EST: struck near a quarter of its
                  length, the second mode strongest after the first); two near twins of the note (a bar's two bending
                  planes, EST 1.2 Hz apart) beat slowly as it dies;
     THE SOUNDER  a 30 mm speaker behind the dash (EST): a mass on its suspension, so a high-pass at its resonance (EST
                  780 Hz, Q 2), its cone breaking up near 4.8 kHz (a peak), its excursion stiffening at the loud moment
                  (a cubic, EST 3 % at the ding's peak); the dash's cavity behind its grille ringing at EST 1.9 kHz;
     THE CAB      the windscreen's and the side glass's first answers (EST 1.6, 3.1 and 4.4 ms, at 0.45, 0.3, 0.2): what
                  makes it sound in a car and not in a room.
   Before, three steady partials summed, each a sine dying at its rate: a tone of steady parts, a synthesiser's.
   opt: {f, tau, dur, seed}. */
/* a two-pole resonator at f with a time constant tau (s): its impulse rings at f and dies over tau */
function barRing(f        ,tau        ,sr        ){const r=Math.exp(-1/(tau*sr)),th=TAU*f/sr,a1=2*r*Math.cos(th),a2=-r*r;let y1=0,y2=0;return(x        )=>{const y=x+a1*y1+a2*y2;y2=y1;y1=y;return y;};}
function renderChime(opt     ){
 const sr=opt.sampleRate||48000,f=opt.f||880,tau=opt.tau||.3,N=Math.round(Math.max(.1,opt.dur||1)*sr),rnd=mulberry32(opt.seed||7);
 /* the strike: a half-sine of force over the contact (EST 0.25 ms, steel on steel) */
 const tc=.00025,nc=Math.max(2,Math.round(tc*sr)),F=new Float32Array(N);for(let i=0;i<nc;i++)F[i]=Math.sin(Math.PI*i/nc);
 /* the bar: its modes [ratio, the hammer's share, its decay's share of tau] (the higher die faster still: tau over the
    mode's ratio to the 0.35) */
 const MODES=[[1,1,1],[1.0014,.55,1],[2.756,.45,.55],[5.404,.2,.3],[8.933,.08,.18]];
 const y=new Float32Array(N);
 for(const [k,a,td] of MODES){
  const fm=f*k*(1+.002*(rnd()-.5));if(fm>sr*.45)continue;
  const R=barRing(fm,tau*td/Math.pow(k,.35),sr),z=new Float32Array(N);
  for(let i=0;i<N;i++)z[i]=R(F[i]);
  norm(z,a);mix(y,z,0,1);
 }
 /* the sounder: its suspension (a high-pass at its resonance), its cone's break-up, its excursion's stiffness, the dash's cavity */
 filt(y,bq('hp',780,2,sr));filt(y,bq('peak',4800,3,sr,4));filt(y,bq('peak',1900,2.5,sr,3));filt(y,bq('lp',7500,.7,sr));
 norm(y,1);bendOS(y,(v        )=>v-.03*v*v*v);
 /* the cab's first answers */
 const out=new Float32Array(N+Math.round(.006*sr));mix(out,y,0,1);
 for(const [ms,g] of [[1.6,.45],[3.1,.3],[4.4,.2]]){const z=Float32Array.from(y);filt(z,bq('lp',5000,.7,sr));mix(out,z,Math.round(ms/1000*sr),g);}
 return norm(out.slice(0,N),.5);
}
/* THE GONG (a warship's general alarm, struck through the ship as she goes to action stations; a ship's bell and gong
   at anchor in fog would want the same, COLREGs Rule 35(g)). A steel dome on a bulkhead struck by a solenoid's hammer
   at each pulse of the alarm's contact maker. Struck, it rings in its bending shapes, the rim going oval, three-lobed,
   four-lobed and on (n = 2, 3, 4, 5, 6 lobes) at n(n^2 - 1) / sqrt(n^2 + 1) for a thin ring (Rayleigh): 1, 2.83, 5.42,
   8.77 and 12.9 times the lowest, each a few per cent off in a cast dome (EST 1.5 %). No dome is quite round, so each
   shape is two a fraction apart (EST 0.4 %), both rung by a blow off their nodes: they beat, a bell's slow wah. Each dies
   at its own rate (EST 1.6, 0.7, 0.35, 0.2, 0.12 s); the hammer's contact (EST 0.6 ms: a steel ball on steel, Hertz)
   is a blow whose spectrum falls away above about one over its length, so the upper shapes are rung less. Each blow its
   own (EST 10 % in force, 3 % in time), a dome rung hard a touch sharp at the blow (EST 0.3 %, settling over 0.15 s), the
   plunger's clack on its stop riding on it. Measured, one blow's first 0.4 s: 332 Hz, 943 Hz 1.6 dB over it (and dying
   faster), 1755 Hz 13.6 dB under, 2883 Hz 42 dB under. opt: {f, strikes: [t...] or n and every, force, hit, split,
   modes: [[ratio, dB, tau]...], seed}. */
const GONG_SHAPES=[[1,0,1.6],[2.83,-4,.7],[5.42,-9,.35],[8.77,-15,.2],[12.9,-22,.12]];
function renderGong(opt     ){
 const sr=opt.sampleRate||48000,f=opt.f||330,seed=opt.seed||61,rnd=mulberry32(seed);
 const every=opt.every||.6,n=opt.n||1,hit=opt.hit||.0006,split=opt.split||.004;
 const times=opt.strikes||Array.from({length:n},(_,k)=>k*every);
 const SH=opt.modes||GONG_SHAPES,last=times[times.length-1]||0,N=Math.round((last+2.2*SH[0][2]+.1)*sr),y=new Float32Array(N);
 const pairs=SH.map((m     )=>{const r=m[0]*(1+(m[0]>1?.015*gaussOf(rnd):0));return{f1:f*r*(1-split/2),f2:f*r*(1+split/2),A:Math.pow(10,m[1]/20),tau:m[2],mix:.35+.3*rnd(),p1:rnd()*TAU,p2:rnd()*TAU};});
 for(const t0 of times){
  const tj=t0*(1+.03*gaussOf(rnd)*(t0>0?.3:0)),force=(opt.force||1)*(1+.1*gaussOf(rnd)),len=hit*(1+.15*gaussOf(rnd)),i0=Math.round(tj*sr);
  for(const P of pairs){
   const x=P.f1*len,blow=Math.abs(Math.cos(Math.PI*x)/(1-4*x*x+1e-9)),amp=force*P.A*Math.min(1,blow),M=Math.round(Math.min(5*P.tau,(N-i0)/sr)*sr);
   for(let i=0;i<M&&i0+i<N;i++){const t=i/sr,e=Math.exp(-t/P.tau),sharp=1+.003*force*Math.exp(-t/.15);
    y[i0+i]+=amp*e*((1-P.mix)*Math.sin(TAU*P.f1*sharp*t+P.p1)+P.mix*Math.sin(TAU*P.f2*sharp*t+P.p2))*(t<.0004?t/.0004:1);}
  }
  const ic=i0+Math.round((.004+.002*rnd())*sr),CL=Math.round(.006*sr);
  for(let i=0;i<CL&&ic+i<N;i++)y[ic+i]+=.06*force*(rnd()*2-1)*Math.exp(-i/(.0015*sr));
 }
 filt(y,bq('hp',f*.5,.7,sr));
 return norm(y,.5);
}
/* THE RELAY (a flasher's tick and tock). Its armature closing on the contact, a sharp blow ringing the frame's metal (EST
   3.1 and 5.7 kHz, a few milliseconds) and the plastic case's knock (EST 650 Hz); opening, a lighter one. opt: {open}. */
function renderRelay(opt     ){
 const sr=opt.sampleRate||48000,close=!opt.open,N=Math.round(.04*sr),y=new Float32Array(N),rnd=mulberry32(opt.seed||41);
 const a=close?1:.55,modes=close?[[3100,.004,1],[5700,.0025,.6],[650,.006,.7],[9200,.001,.3]]:[[3500,.003,.8],[6400,.002,.5],[720,.004,.5]];
 for(const m of modes){const p=rnd()*TAU;for(let i=0;i<N;i++){const t=i/sr;y[i]+=a*m[2]*Math.sin(TAU*m[0]*t+p)*Math.exp(-t/m[1]);}}
 for(let i=0;i<24;i++)y[i]+=a*(rnd()*2-1)*(1-i/24);
 return norm(y,.5*a);
}
/* a low-pass FIR (windowed sinc, Blackman) for coming down from a finer grid: cut at the output's 0.45 */
const FIR_LP=new Map();
function firLP(os        ,taps        ){
 const key=os+'|'+taps;let h=FIR_LP.get(key);if(h)return h;
 h=new Float64Array(taps);const fc=.45/os,M=taps-1;let s=0;
 for(let i=0;i<taps;i++){const x=i-M/2,w=.42-.5*Math.cos(TAU*i/M)+.08*Math.cos(2*TAU*i/M);h[i]=(x===0?2*fc:Math.sin(TAU*fc*x)/(Math.PI*x))*w;s+=h[i];}
 for(let i=0;i<taps;i++)h[i]/=s;
 FIR_LP.set(key,h);return h;
}
/* THE MOTOR AS A SPEAKER (a drone's speed controllers, as BLHeli_S beeps). No sounder: two short pulses of current a
   cycle through the standing motor's windings, phase A to B and then C to B some 0.2 ms apart (the routine's own waits),
   each a climb at V / L for the beep's strength (40 turns of a four-clock loop: 6.5 us at its 24.5 MHz; the beacon's 80)
   and a freewheel down through the diodes at (Vd + I R) / L, to nothing in some 160 us; then the off wait that sets the
   note. The pull on the teeth squeezes the bell out of round and pushes it and the prop along the shaft; the torque on
   the magnets rocks the rotor on its detent and bends the arm; the iron's magnetostriction rings the stator. What is
   heard is those parts ringing at their own pitches (each a resonant high-pass: a mass on a spring driven by a force, as
   its acceleration), each motor's mix of the two pulses set by where its rotor stopped (the torques go as cos(theta - 60
   degrees) and cos(theta) of its electrical angle), each controller on its own clock (the EFM8's oscillator is held to
   2 %: EST 0.5 % between units, so four motors beat), each motor at its arm's end on the way to the ear. Every pulse is
   placed on a grid four times finer than the output's and brought down through a low-pass at the output's Nyquist
   frequency, so nothing folds back (the version before switched a naive square at the output's rate: its aliases were
   the lines between the harmonics, his "8 bitty"). EST all but the strengths and the clock. opt: {f, dur, motors, ring,
   ringQ, prop, arm, torsion, stator, strength, V, L, R, arms, spread, seed} (sounders-drones.ts's transducers). */
function renderMotorBeep(opt     ){
 const sr=opt.sampleRate||48000,OS=4,fq=sr*OS,f=opt.f||837,dur=Math.max(.005,opt.dur||.15),n=opt.motors||4,rnd=mulberry32(opt.seed||51);
 const clk=24.5e6,st=opt.strength||40,V=opt.V||22,L=opt.L||30e-6,R=opt.R||.08,Vd=.7,tOn=st*4/clk,half=(4*1024+4*st+600+20)/clk;
 const ring=opt.ring||2400,rQ=opt.ringQ||18,stator=opt.stator||ring*2.6,arm=opt.arm||650,tors=opt.torsion||1600,prop=opt.prop||900;
 const spread=opt.spread==null?.005:opt.spread,arms=opt.arms||.11,N=Math.round((dur+.035)*fq),out=new Float64Array(N+512);
 const az=rnd()*TAU,el=.15+rnd()*.7,ux=Math.cos(el)*Math.cos(az),uy=Math.cos(el)*Math.sin(az);
 const Ip=V*tOn/L,a=R/L,b=Vd/R,tDn=Math.log((Ip+b)/b)/a,span=Math.ceil((tOn+tDn)*fq)+2;
 const I=(t        )=>(t<0?0:t<tOn?Ip*t/tOn:t<tOn+tDn?(Ip+b)*Math.exp(-a*(t-tOn))-b:0);
 for(let m=0;m<n;m++){
  const k=1+spread*gaussOf(rnd),P=1/(f*k),tau=half/k,th=rnd()*TAU,wA=Math.cos(th-Math.PI/3),wC=Math.cos(th);
  const rA=.5+.5*Math.abs(Math.cos(th+.7)),rC=.5+.5*Math.abs(Math.cos(th-.9));
  const tq=new Float64Array(N),rd=new Float64Array(N),sq=new Float64Array(N);
  for(let c=0;c*P<dur;c++)for(const [ts,w,r] of [[c*P,wA,rA],[c*P+tau,wC,rC]]){
   const i0=Math.floor(ts*fq);
   for(let j=0;j<span&&i0+j<N;j++){const tA=(i0+j)/fq-ts;let x=0;for(let q=0;q<4;q++)x+=I(tA+(q+.5)/(4*fq));x/=4;if(x>0){tq[i0+j]+=w*x;rd[i0+j]+=r*x;sq[i0+j]+=x*x;}}
  }
  const part=(src              ,fm        ,Q        ,g        )                       =>{const z=Float64Array.from(src);filt(z,bq('hp',fm,Q,fq));filt(z,bq('lp',Math.min(fq*.4,fm*3),.7,fq));return[z,g];};
  const parts=[part(rd,ring*(1+.04*gaussOf(rnd)),rQ,1),part(rd,prop*(1+.08*gaussOf(rnd)),2.5,1.1),part(tq,arm*(1+.05*gaussOf(rnd)),5,1),part(tq,tors*(1+.06*gaussOf(rnd)),10,.6),part(sq,stator*(1+.04*gaussOf(rnd)),15,.08/Ip)];
  const an=(m+.5)/n*TAU,dly=Math.round(64+(-(Math.cos(an)*arms*ux+Math.sin(an)*arms*uy))/343*fq),lvl=.8+.2*rnd();
  for(const [z,g] of parts)for(let i=0;i<N;i++)out[i+dly]+=z[i]*g*lvl;
 }
 const h=firLP(OS,96),M2=Math.floor((out.length-h.length)/OS),y=new Float32Array(M2);
 for(let o=0;o<M2;o++){let s=0;const i0=o*OS;for(let j=0;j<h.length;j++)s+=out[i0+j]*h[j];y[o]=s;}
 filt(y,bq('hp',180,.7,sr));
 return norm(y.slice(Math.round((64+h.length/2)/OS)),.5);
}
/* THE PULSES (a radar warning receiver's audio). What a pilot hears of a radar is its pulses: the receiver's video of
   each into his headset, so a radar at 1 kHz pulse rate is a 1 kHz buzz, a beam sweeping over him a burst rising and
   falling with the beam's shape. opt: {f (pulses a second), dur, shape ('beam' or 'flat'), stagger}. */
function renderPulses(opt     ){
 const sr=opt.sampleRate||48000,dur=Math.max(.005,opt.dur||.1),N=Math.round((dur+.01)*sr),y=new Float32Array(N),prf=Math.max(20,opt.f||1000);
 let t=0,k=0;
 while(t<dur){
  const w=opt.shape==='flat'?1:Math.sin(Math.PI*clamp(t/dur,0,1)),i=Math.round(t*sr);
  if(i<N){y[i]+=w;if(i+1<N)y[i+1]+=w*.6;}
  t+=1/prf*(opt.stagger?1+opt.stagger*((k%3)-1):1);k++;
 }
 filt(y,bq('hp',300,.7,sr));filt(y,bq('lp',3400,.7,sr));filt(y,bq('peak',1000,1,sr,3));
 return norm(y,.5);
}
/* (Sounders aboard, the air) WHAT A CREW HEARS IN ITS HEADSETS, each made from the things that make it.
   renderIcs(opt)    A WARNING TONE IN THE HEADSET. Every tone of the air family is an electronic unit's, carried by the
                     aircraft's intercom into a moving-coil earphone sealed over the ear. Three things make it, in order:
       THE GENERATOR   a square from the unit's oscillator (or a tone chip's sine), its phase the sum of its frequency so a
                       sweep has no seams, band-limited at both edges (polyBLEP: nothing folds back under the Nyquist
                       frequency). A comparator's two thresholds are never quite symmetric, so the square is a little off
                       half (EST 48.5 to 51.5 %, each unit its own): that puts in the even harmonics a perfect square has
                       none of, at some 30 dB under. Its pitch wanders a little with its temperature and its supply (EST
                       0.15 %, slow) and jitters from cycle to cycle (EST 0.02 %). It is keyed by an analog switch whose
                       RC opens and closes it over a millisecond or two (never instantly: an instant key is a click).
       THE INTERCOM    its amplifier passes EST 300 Hz to 6 kHz (two poles each side), and a warning is set near the top of
                       its swing so it cuts through, where the output stage rounds the peaks (a tanh: odd harmonics that
                       grow as it is pushed: EST some 3 % of third harmonic at a warning's level, the amplifier's and the
                       earphone's a few per cent, not a hi-fi's).
       THE EARPHONE    a diaphragm on its suspension in a closed cup: its resonance lifts the band about it (EST 1.6 kHz,
                       +5 dB, Q 1.8), the cup's seal leaks the bottom (EST under 120 Hz), and the coil pulls harder one way
                       than the other at full swing (EST its 2nd harmonic 32 dB under). Its tail rings on a few
                       milliseconds after the drive stops.
   renderRwr(opt)    A RADAR'S PULSES AS A WARNING RECEIVER HEARS THEM, one pass of its beam:
       THE BEAM        the radar's one-way pattern swept over the receiver: its power over the receiver's threshold a
                       parabola in decibels (a Gaussian main lobe: 12 dB down a beamwidth off its peak), from the
                       threshold up to its peak and down again over the burst, never under the aerial's far sidelobes.
       THE RECEIVER    each pulse detected (a crystal video detector) in the receiver's own noise: well over the threshold
                       every pulse is caught; near it, some are and some are not (EST: the odds a logistic of the margin,
                       1.5 dB wide), so a burst frays at its edges, from a stream seeded by the pass (the same pass, the
                       same burst). Its log video: each pulse's height the decibels it stands over the threshold, over
                       its span (EST 40 dB), so a burst swells and fades as the beam goes over, and a near radar is no
                       louder than a far one once both are well over. The pulse stretcher holds each for EST 50 us, or
                       an audio amplifier would have nothing of a microsecond's pulse to pass.
       A HIGH RATE     a pulse-Doppler set's 20 to 27 thousand a second are past any headset: the receiver keys a tone of
                       its own (EST its rate over sixteen) with the same detections.
       THEN            the same intercom and earphone as a warning tone.
   A transducer of kind 'speaker' that carries `ics` is voiced by renderIcs (sounders-air.js's headset), one of kind
   'pulses' that carries `rx` by renderRwr (its receiver's audio: opt.over, how far over its threshold the beam's peak
   stood, from the beep's mod 'rx:dB' the air family sets on every burst). Every figure EST unless cited. */
/* polyBLEP: the band-limited step's residual at a phase t (0 to 1) with phase step dt (renderSiren's) */
const polyBlep=(t        ,dt        )=>{if(t<dt){t/=dt;return t+t-t*t-1;}if(t>1-dt){t=(t-1)/dt;return t*t+t+t+1;}return 0;};
const ICS0     ={band:[300,6000],drive:.6,fR:1600,QR:1.8,gR:5,seal:120,h2:-32,duty:.015,drift:.0015,jitter:.0002};
/* THE INTERCOM AND THE EARPHONE: what every headset tone goes through on its way to the ear */
function headsetChain(y     ,T     ,sr        ){
 filt(y,bq('hp',T.band[0],.707,sr));filt(y,bq('lp',T.band[1],.707,sr));
 /* the amplifier's soft top, the signal set near its swing */
 norm(y,1);const k=Math.tanh(T.drive);bendOS(y,(x        )=>Math.tanh(T.drive*x)/k);
 /* the earphone: its diaphragm's lift, the cup's leaking seal, its coil's one-sided pull */
 filt(y,bq('peak',T.fR,T.QR,sr,T.gR));filt(y,bq('hp',T.seal,.707,sr));
 norm(y,1);const a2=2*Math.pow(10,T.h2/20);for(let i=0;i<y.length;i++)y[i]+=a2*y[i]*y[i];
 filt(y,bq('hp',20,.707,sr));
 return y;
}
function renderIcs(opt     ){
 opt=opt||{};
 const sr=opt.sampleRate||48000,T=Object.assign({},ICS0,(opt.tr&&opt.tr.ics)||{}),dur=Math.max(.004,opt.dur||.1);
 const fA=Math.max(20,opt.fA||1000),fB=Math.max(20,opt.fB||fA),mod=opt.mod?String(opt.mod).split(':'):null,mk=mod?mod[0]:null,mr=mod?+mod[1]||1:0;
 const rnd=mulberry32(opt.seed||7),M=Math.round(dur*sr),N=M+Math.round(.025*sr),x=new Float32Array(N);
 /* the unit: its comparator's duty and its wander, its own (by its seed) */
 const duty=.5+T.duty*(rnd()*2-1),wv=wanderOf(rnd,.6),sine=opt.drive==='sine';
 /* the analog switch: its RC (EST a third of the device's ramp, never under 0.3 ms) */
 const tauG=Math.max(.0003,(opt.ramp||.003)/3),kG=1-Math.exp(-1/(tauG*sr));
 let ph=rnd(),jit=0,env=0;
 for(let i=0;i<N;i++){
  const t=i/sr;
  let f=fA,on=i<M?1:0;
  if(mk==='tri'){const u=(t*mr)%1;f=fA+(fB-fA)*(u<.5?u*2:2-u*2);}
  else if(mk==='alt')f=Math.floor(t*mr*2)%2?fB:fA;
  else if(mk==='gate')on=on&&!(Math.floor(t*mr*2)%2)?1:0;
  else if(fB!==fA)f=fA+(fB-fA)*Math.min(1,t/dur);
  jit=.7*jit+T.jitter*gaussOf(rnd);
  f*=1+T.drift*wv(t)+jit;
  const dt=f/sr;ph+=dt;if(ph>=1)ph-=1;
  let v        ;
  if(sine)v=Math.sin(TAU*ph)+.006*Math.sin(2*TAU*ph)+.003*Math.sin(3*TAU*ph);
  else{v=ph<duty?1:-1;v+=polyBlep(ph,dt);v-=polyBlep((ph+1-duty)%1,dt);}
  env+=(on-env)*kG;
  x[i]=v*env;
 }
 return norm(headsetChain(x,T,sr),.5);
}
function renderRwr(opt     ){
 opt=opt||{};
 const sr=opt.sampleRate||48000,T=Object.assign({},ICS0,(opt.tr&&opt.tr.ics)||{}),RX=Object.assign({stretch:50e-6,span:40,edge:1.5,divide:16},(opt.tr&&opt.tr.rx)||{});
 const dur=Math.max(.01,opt.dur||.05),over=opt.over==null?30:opt.over,floor=opt.floor==null?-25.2:opt.floor;
 const prfs=opt.prfs||[opt.prf||1200],cpi=opt.cpi||dur,rnd=mulberry32(opt.seed||11);
 const xm=Math.sqrt(Math.min(over,-floor)/12.04),N=Math.round((dur+.03)*sr),x=new Float32Array(N);
 const oAt=(t        )=>Math.max(over+floor,over-12.04*Math.pow((t/dur-.5)*2*xm,2));
 const high=prfs.every((p     )=>p>6000);
 if(!high){
  /* each pulse: caught or not by its margin, its height the log video's, held by the stretcher */
  const w=Math.max(1,Math.round(RX.stretch*sr)),stag=opt.stagger||0;
  let t=rnd()/prfs[0],k=0;
  while(t<dur){
   const o=oAt(t),pd=1/(1+Math.exp(-o/RX.edge));
   if(rnd()<pd){const a=clamp(o/RX.span,0,1)*(1+.04*gaussOf(rnd)),i0=Math.round(t*sr);for(let i=0;i<w&&i0+i<N;i++)x[i0+i]+=a;}
   t+=1/prfs[(Math.floor(t/cpi))%prfs.length]*(1+(stag?stag*((k%3)-1):0)+.0005*gaussOf(rnd));k++;
  }
 }else{
  /* a tone the receiver keys for a rate it cannot pass: each detection interval (half a millisecond's) keyed on or off by
     the odds at its margin, the tone's height by the log video */
  let ph=0,keyed=0;
  const step=Math.round(.0005*sr);
  for(let i=0;i<Math.round(dur*sr);i++){
   const t=i/sr,o=oAt(t),prf=prfs[(Math.floor(t/cpi))%prfs.length];
   if(i%step===0)keyed=rnd()<1/(1+Math.exp(-o/RX.edge))?clamp(o/RX.span,0,1):0;
   const f=prf/RX.divide,dt=f/sr;ph+=dt;if(ph>=1)ph-=1;
   let v=ph<.5?1:-1;v+=polyBlep(ph,dt);v-=polyBlep((ph+.5)%1,dt);
   x[i]=v*keyed;
  }
  filt(x,bq('lp',8000,.707,sr));
 }
 return norm(headsetChain(x,T,sr),.5);
}
/* A beep whose transducer is one of the vehicles' kinds, from renderBeep's spec: its device's note fA (the low of a pair,
   the root of a chord, a siren's low or its first note), its length, and the transducer's own figures. (Sounders aboard)
   the gong a warship's general alarm strikes (the sea's) */
const SOUNDER_KINDS     ={disc:1,reed:1,whistle:1,driver:1,chime:1,relay:1,motor:1,pulses:1,gong:1};
/* A sounder held on, as a loop that joins itself: a siren's cycle (sirenLoop), an air horn's steady middle cross-faded
   into itself (its breath is noise and never repeats), or any other steady tone through its transducer, a whole number
   of its cycles (and of its gate's, a pulsing tone's) taken once it has rung up. spec: {tr, drive, f, mode, fLo, fHi, fA,
   fB, cpm, cycles, mod, len}. */
function renderHeld(spec     ){
 const sr=spec.sampleRate||48000,T=spec.tr||{},m=spec.mode;
 if(T.kind==='driver')return sirenLoop({sampleRate:sr,mode:m||'wail',fLo:spec.fLo,fHi:spec.fHi,fA:spec.fA,fB:spec.fB,cpm:spec.cpm,cycles:spec.cycles||1,
  gate:spec.gate,duty:spec.duty,drv:T.drv,drvR:T.drvR,brk:T.brk,chamber:T.chamber,mouth:T.mouth,horn:T.horn,Rt:T.Rt,nl:T.nl,edge:T.edge});
 if(T.kind==='reed'){
  const y=renderAirHorn({sampleRate:sr,bells:(T.bells||[1]).map((r     )=>r*(spec.f||400)),dur:3.4,tauP:T.tauP,hp:T.hp,top:T.top,brass:T.brass,slope:T.slope,breath:T.breath,spread:T.spread,seed:spec.seed||7});
  return norm(loopify(y.slice(Math.round(.8*sr),Math.round(3.2*sr)),sr,.15),.5);
 }
 const f=Math.max(20,spec.f||1000),mod=spec.mod?String(spec.mod).split(':'):null,gr=mod&&mod[0]==='gate'?(+mod[1]||1):0;
 /* a whole number of cycles, and of the gate's periods (each 1/(2 gr) on, as renderBeep's gate) */
 const per=gr?1/gr:1,len=Math.max(1,Math.round((spec.len||1)/per))*per,pre=Math.max(1,Math.round(.25/per))*per;
 const fq=Math.round(f*len)/len;
 const y=renderBeep(Object.assign({},spec,{sampleRate:sr,dur:pre+len+.05,fA:fq,fB:fq,ramp:0}));
 const i0=Math.round(pre*sr),n=Math.round(len*sr);
 return norm(y.slice(i0,i0+n),.5);
}
function renderSounder(opt     ){
 const T=opt.tr||{},sr=opt.sampleRate||48000,dur=Math.max(.004,opt.dur||.1),fA=Math.max(20,opt.fA||1000),fB=Math.max(20,opt.fB||fA),seed=opt.seed||7;
 const mod=opt.mod?String(opt.mod).split(':'):null,mk=mod?mod[0]:null,mr=mod?+mod[1]||0:0;
 if(T.kind==='disc')return renderDiscHorns({sampleRate:sr,f:fA,pair:T.pair,fT:T.fT,jit:T.jit,dur,volts:opt.volts||T.volts||1,seed});
 if(T.kind==='reed')return renderAirHorn({sampleRate:sr,bells:(T.bells||[1]).map((r     )=>r*fA),dur,tauP:T.tauP,hp:T.hp,top:T.top,brass:T.brass,slope:T.slope,breath:T.breath,spread:T.spread,seed});
 /* (Sounders aboard) a whistle with the transducer's own figures (a locomotive's on air: no water in its line) */
 if(T.kind==='whistle')return renderSteamWhistle(Object.assign({},T,{sampleRate:sr,bells:(T.bells||[1]).map((r     )=>r*fA),dur,seed}));
 /* (Sounders aboard) a beep's siren in any of its shapes (mode:rate); the machine gun's rate is its gate's */
 if(T.kind==='driver'){const sh=mk==='alt'?'hilo':mk==='wail'||mk==='yelp'||mk==='hilo'||mk==='twotone'||mk==='whoop'||mk==='phaser'||mk==='mgun'?mk:'wail';
  return renderSiren({sampleRate:sr,mode:sh,fLo:fA,fHi:fB,fA,fB,cpm:sh==='mgun'?undefined:mr||undefined,gate:sh==='mgun'?mr||11:undefined,dur,ramp:opt.ramp||.004,
  drv:T.drv,drvR:T.drvR,brk:T.brk,chamber:T.chamber,mouth:T.mouth,horn:T.horn,Rt:T.Rt,nl:T.nl,edge:T.edge});}
 if(T.kind==='chime')return renderChime({sampleRate:sr,f:fA,tau:T.tau,dur:Math.max(dur,T.ring||.8),seed});
 if(T.kind==='gong')return renderGong({sampleRate:sr,f:fA,n:1,hit:T.hit,split:T.split,modes:T.modes,seed});
 if(T.kind==='relay')return renderRelay({sampleRate:sr,open:mk==='open',seed});
 /* (Sounders aboard, the drones) the motor with its transducer's own figures: its windings, its bell, its prop, its arm */
 if(T.kind==='motor')return renderMotorBeep(Object.assign({},T,{sampleRate:sr,f:fA,dur,seed}));
 /* (Sounders aboard, the air) a warning receiver's audio: its pulses as the receiver detects them */
 if(T.rx)return renderRwr({sampleRate:sr,prf:fA,dur,over:mk==='rx'?mr:30,tr:T,seed});
 return renderPulses({sampleRate:sr,f:fA,dur,shape:T.shape,stagger:T.stagger});
}

/* (Beeps 7.260) One beep, made as the thing that beeps makes it (beeps.js: S.beepModel's transducer and the device's
   drive). The circuit's drive first: a square from a logic pin or a horn's own oscillator (its odd harmonics, each
   under the Nyquist frequency so none folds back), or a tone generator's sine; its frequency held, swept (fA to fB over
   the beep), warbled (tri:R, between fA and fB R times a second), alternated (alt:R) or gated (gate:R), its phase the
   sum of its frequency so a sweep has no seams. Then the transducer, sample by sample, which is what makes it sound
   like the thing it is: a bender's or a diaphragm's resonance (its pressure as its acceleration: a resonant high-pass at
   f0 with its Q) and its housing's cavity (a resonant low-pass at fH), so the beep rings up and dies away over
   tau = Q/(pi f0) by itself, the click at each end; the hardening of its stiffness at a full swing (a polynomial whose
   terms give a steady tone at f0 its nl levels of 2nd and 3rd harmonic, weaker as the swing is smaller); its plate's
   next mode rung by the drive's edges; a horn's cut-off or a speaker's band. Normalised; the level is the battle's.
   (Beeps, the texture) A horn that drives itself does not start at its pitch: its feedback finds the plate's resonance
   as the swing grows, so the first few milliseconds slide down onto it (opt.glide: [the start over f, its time
   constant], EST 3 % over 5 ms), the squeal at the front of a smoke alarm's beep; and a battery sags under the beep's
   current, so the beep droops a little and a self-driven horn's pitch with it (opt.sag: [dB, share of pitch] over the
   beep, EST). */
function renderBeep(opt     ){
 opt=opt||{};
 const sr=opt.sampleRate||48000,T=opt.tr||{kind:'speaker',hp:300,lp:4000},drive=opt.drive||'square';
 /* (Sounders aboard) a vehicle's horn, siren, chime, relay, motor or receiver: made as that thing makes it; a crew's
    headset tone through its intercom and earphone (a speaker that carries `ics`) */
 if(T.kind==='speaker'&&T.ics)return renderIcs(opt);
 if(SOUNDER_KINDS[T.kind])return renderSounder(opt);
 const dur=Math.max(.004,opt.dur||.1),fA=Math.max(20,opt.fA||1000),fB=Math.max(20,opt.fB||fA),mod=opt.mod?String(opt.mod).split(':'):null;
 const tau=T.Q&&T.f0?T.Q/(Math.PI*T.f0):.002,M=Math.round(dur*sr),N=M+Math.round(Math.min(.3,8*tau+.012)*sr);
 const x=new Float32Array(N),rise=Math.max(1,Math.round((opt.ramp||0)*sr)),h2=T.h2!=null?Math.pow(10,T.h2/20):0;
 const mk=mod?mod[0]:null,mr=mod?+mod[1]||1:0;
 const gl=opt.glide||null,sg=opt.sag||null;
 let ph=0;
 for(let i=0;i<M;i++){
  const t=i/sr;let f=fA,on=1;
  if(mk==='tri'){const u=(t*mr)%1;f=fA+(fB-fA)*(u<.5?u*2:2-u*2);}
  else if(mk==='alt')f=Math.floor(t*mr*2)%2?fB:fA;
  else if(mk==='gate')on=Math.floor(t*mr*2)%2?0:1;
  else if(fB!==fA)f=fA+(fB-fA)*t/dur;
  if(gl)f*=1+(gl[0]-1)*Math.exp(-t/gl[1]);
  if(sg)f*=1+sg[1]*t/dur;
  ph+=TAU*f/sr;
  let v=0;
  if(drive==='sine')v=Math.sin(ph);
  else{const K=Math.floor(.45*sr/f);for(let k=1;k<=K;k+=2)v+=Math.sin(k*ph)/k;v*=4/Math.PI;if(h2)v+=Math.sin(2*ph)*h2;}
  const e=i<rise?.5-.5*Math.cos(Math.PI*i/rise):i>M-rise?.5-.5*Math.cos(Math.PI*(M-i)/rise):1;
  x[i]=v*e*on*(sg?Math.pow(10,sg[0]*t/dur/20):1);
 }
 const y=Float32Array.from(x);
 if(T.kind==='speaker'){filt(y,bq('hp',T.hp||300,1.1,sr));filt(y,bq('lp',T.lp||4000,.75,sr));}
 else{filt(y,bq('hp',T.f0,T.Q||5,sr));if(T.fH)filt(y,bq('lp',T.fH,T.QH||1,sr));if(T.hp)filt(y,bq('hp',T.hp,.7,sr));}
 /* the swing's own stiffness: on the swing as a share of its fullest, a2 y^2 + a3 y^3 give a steady tone at full swing
    its 2nd and 3rd harmonics at nl dB under it; the square's DC taken off after */
 norm(y,1);
 if(T.nl){const a2=2*Math.pow(10,T.nl[0]/20),a3=4*Math.pow(10,T.nl[1]/20);for(let i=0;i<N;i++){const v=y[i];y[i]=v+a2*v*v+a3*v*v*v;}
  filt(y,bq('hp',20,.7,sr));}
 /* the plate's next mode, rung by the drive's edges and harmonics, at its level under the steady tone */
 if(T.modes&&T.f0)for(const m of T.modes){const z=Float32Array.from(x);filt(z,bq('bp',T.f0*m[0],T.Q||5,sr));mix(y,z,0,Math.pow(10,m[1]/20));}
 return norm(y,.5);
}

/* Brass on the ground: a spent case hitting something hard rings high, bounces once or twice, and
   rolls. On earth or snow there is nothing to hear. */
function renderCasing(opt     ){
 opt=opt||{};
 const sr=opt.sampleRate||48000,rnd=mulberry32((opt.seed==null?211:opt.seed)+(opt.variation||0)*4099);
 const n=Math.round(.45*sr),out=new Float32Array(n);
 let at=0,amp=1;
 for(let b=0;b<3;b++){
  const f1=3600+rnd()*2200,f2=f1*(2.4+rnd()*.3);
  mix(out,modeTone(Math.round(.12*sr),sr,f1,.03,rnd()*TAU),Math.round(at*sr),amp);
  mix(out,modeTone(Math.round(.08*sr),sr,f2,.015,rnd()*TAU),Math.round(at*sr),amp*.5);
  at+=.05+rnd()*.07;amp*=.45;
 }
 fade(out,sr,.03);
 return norm(out,.5);
}

/* -------------------------------------------------------- distance model

   Applied at playback so one rendered buffer serves every range.
   - spherical spreading  : amplitude falls with distance
   - air absorption       : high frequencies go first, which is what turns a crack into a
                            thump at a few hundred metres
   - reflected/direct mix : the further away, the more of what arrives is reflection

   This is a listening model, not a calibrated propagation solver: no wind, no temperature
   gradient, no ground effect, no humidity term. The gain's ref/(ref+d) is an ear-and-display
   curve, how loud a thing at a range should seem to a man watching this screen, and not a law
   of carry: whether a sound reaches the listener at all, and at what level, is decided before
   it gets here (soundscape.js heard(): six decibels a doubling, the air, the walls, the floor). */
/* Reverb 7.33: how much of a sound its place gives back. Every space's impulse response is built to an energy of one
   (Player.envFrom), so a send of s puts s^2 of the sound's energy into the place's answer, whatever the sound is: a shot,
   a scream held for two seconds or an engine running all day. The send is then the place's own ratio of reverberant to
   direct energy at the distance, the diffuse field of a room (Sabine; Kuttruff, Room Acoustics, ch. 5):

       Er / Ed = 16 pi r^2 / (Q A)          r_c = sqrt(Q A / (16 pi)) = 0.057 sqrt(Q V / RT60)

   r the range in metres, A the space's absorption in square metres (each surface's area times its absorption, an open
   side or the sky counted whole), Q the source's directivity (2 for a source near the ground, which radiates into the
   half space; 1 in a room, whose floor is one of its surfaces). Inside a building, A is the battle's own room constant
   (sound-level.js P.roomLevel: R = S a / (1 - a), its 2.6 m ceiling and 0.25 absorption) from the room or building the
   sound is in, so the page's room and the battle's room are one room. Out of doors A is the space's EST geometry below;
   Sabine's RT60 = 0.161 V / A from it lies near each IR's own length (shown), which is the check that the two agree.
   Beyond `reach` the range is held: past its own walls a space's field stops growing against the direct sound, and what
   comes out of it is the next space's to answer (Player.play's second space).
   Before 7.33 the send was a curve, 0.14 + d/150, taken after the distance gain and multiplied by it again, into a
   response peak-normalised to 0.7 (an energy of about 345): every place gave back 8 to 17 dB more than the sound itself,
   the open field most, at 1 m as at 100 m, and a sustained sound was drowned in its own tail. */
const PLACES     ={
 /* a field to hedges and tree lines 300 m round, 10 m high: V = pi 300^2 10; A = the sky 2.83e5 + grass (0.3) 0.85e5
    + the ring of trees (0.5) 0.09e5. RT60 1.2 s (IR 2.1 s: the long tail is the far tree lines' slow return) */
 open:{V:2.83e6,A:3.77e5,Q:2,reach:300},
 /* the same field under snow, which takes nearly everything that falls on it (0.9) */
 snow:{V:2.83e6,A:5.47e5,Q:2,reach:300},
 /* under the canopy of a wood 100 m round, 15 m high: canopy (0.6) and litter (0.6) 1.9e4 each, the open edge 0.9e4.
    RT60 1.6 s (IR 1.3) */
 forest:{V:4.71e5,A:4.7e4,Q:2,reach:100},
 /* a street 12 m between faces 10 m high, 100 m long: the sky 1200, its two open ends 240, brick and glass (0.05) 100,
    the road (0.03) 36. RT60 1.23 s (IR 1.15) */
 street:{V:1.2e4,A:1576,Q:2,reach:50},
 /* a square in a town, 80 m across with 8 m faces, a quarter of its sides open to the streets out of it.
    RT60 1.12 s (IR 1.35) */
 district:{V:5.12e4,A:7328,Q:2,reach:40},
 /* a yard or an alley 6 m by 30 m between 10 m faces. RT60 0.86 s (IR 0.95) */
 urbanClose:{V:1800,A:335,Q:2,reach:15},
 /* rooms: plan and height when nothing better is known (the battle's room or building is used when it is) */
 room:{w:5,d:4},roomSmall:{w:3,d:2.5},corridor:{w:1.5,d:12},hall:{w:20,d:15,h:5},indoor:{w:8,d:6}
};
/* The battle's room constant, R = S a / (1 - a) (sound-level.js), for a plan w by d under h. */
function roomConstant(w     ,d     ,h     ){
 const M=typeof CinderSim!=='undefined'&&CinderSim.Simulation&&CinderSim.Simulation.soundLevelModel,R0=M&&M.room;
 const a=R0&&R0.absorption>0?R0.absorption:.25,H=h||(R0&&R0.height)||2.6,S=2*w*d+2*(w+d)*H;
 return S*a/(1-a);
}
/* The space a sound is in, as {A, Q, reach}: a room from opt.room (the battle's room rectangle) or, for a hall, its
   building (opt.inside), else the place's table. */
function placeOfSound(env     ,opt     ){
 /* (Lined 7.253) a building that says what it is lined with is heard as its own room (sound-level.js roomAcoustics) */
 const Ac=opt&&opt.acoustics;if(Ac&&Ac.R>0)return{A:Ac.R,Q:1,reach:Math.hypot(Ac.w,Ac.d)};
 const P=PLACES[env]||PLACES.district;
 if(P.A)return P;
 const r=opt&&opt.room,b=opt&&opt.inside;
 const w=r&&r.x1>r.x0?r.x1-r.x0:b&&b.w>0&&env==='hall'?b.w:P.w,d=r&&r.y1>r.y0?r.y1-r.y0:b&&b.d>0&&env==='hall'?b.d:P.d;
 const h=b&&b.ceiling>0?b.ceiling:P.h;
 return{A:roomConstant(w,d,h),Q:1,reach:Math.hypot(w,d)};
}
/* A response's power gain in the octave 500 Hz to 1 kHz: the response through an octave band-pass, over the band-pass's
   own impulse through it. Over the whole band it would be the sum of the squares, but every response here is darkened
   (renderIR's falling low pass), and a voice or an engine, whose energy lies low, would be given back 8 to 10 dB more
   than the ratio says. */
function irBandGain(ir     ,sr     ){
 const c=bq('bp',707,1.41,sr),h=filt(Float32Array.from(ir),c),u=new Float32Array(Math.round(sr*.05));u[0]=1;filt(u,c);
 let e=0,e0=0;for(let i=0;i<h.length;i++)e+=h[i]*h[i];for(let i=0;i<u.length;i++)e0+=u[i]*u[i];
 return e0>0?e/e0:0;
}
/* The direct sound's share of a level that a send of `t` shares with its place: Ed / (Ed + Er) = 1 / (1 + t^2), as an
   amplitude. */
function dryShare(t     ){return 1/Math.sqrt(1+t*t);}
/* The send: the amplitude of the place's answer against the direct sound at range r, sqrt(Er / Ed). */
function reverberant(env     ,distance     ,opt     ){
 const P=placeOfSound(env,opt),r=clamp(distance||0,.5,P.reach);
 return Math.sqrt(16*Math.PI*r*r/(P.Q*P.A));
}
function propagation(distance     ,opt     ){
 opt=opt||{};
 const d=Math.max(0,distance),ref=opt.reference==null?18:opt.reference;
 return{
  delay:d/SPEED_OF_SOUND,
  gain:clamp(ref/(ref+d),0,1)*(opt.occluded?.42:1)*(opt.muffled?.62:1),
  /* A sound made inside a building and heard from outside comes through the walls and out of the
     windows: the low end carries, the top does not. */
  cutoff:Math.min(clamp(20000*Math.exp(-d/130)*(opt.occluded?.05:1),opt.occluded?340:620,20000),opt.muffled?1300:20000),
  /* the place's answer against the direct sound, as a send into a response of energy one (above): no longer a curve,
     and no longer lifted for a sound indoors or through a wall, which the room's own size and absorption now say */
  tail:reverberant(opt.env,d,opt)
 };
}

/* ---- the ear (The blast): what an ear with nothing in it makes of a sound too loud for it --------------------------

   A rifle two metres off puts 145 to 160 dB on the eardrum for a millisecond; the place answers it with 110 to 125 dB for
   the next half second. Played at its true distance under the bang (on an open field 36 dB at two metres, by the place's
   own ratio above), the answer is a whisper after a click, and the shot pops. An ear does not hear it so. Past the
   threshold of pain loudness all but stops growing with level: the bang is as loud as anything can be and little
   louder, while the answer, under that threshold, is heard for everything it is. So a voice that reaches the ear over
   the knee is drawn down at its loudest by a fast compressor whose release is the ear's own time to take in a loudness,
   and the place's answer (the send, taken before it) goes on at its own level: close up, the field's or the room's
   answer stands beside a flattened bang. That is the blast a bystander with nothing in his ears hears; a camera's
   microphone, which saturates lower still and then turns its gain up, records the same shape more so.

     EAR.knee     dB at the ear (the voice's peak) where loudness stops growing with level (EST: the threshold of pain
                  is 120-140 dB; 130 is its middle)
     EAR.ratio    1/ratio of the level over the knee is still heard as louder (EST)
     EAR.soft     the knee's width, dB
     EAR.release  the ear's time to take in a loudness, s (EST: loudness integrates over about a tenth of a second)
     EAR.every    the curve's step, s
   The curve comes from the voice's own buffer (its peak in each millisecond against its loudest) and the level it
   arrives with (earCurve, for measuring a take: what the ear makes of a voice moment by moment). In play the voice is
   left where the distance's gain puts it (flat near a loud source: the knee by another name) and the place's answer is
   raised by what the knee takes off the bang (earCut at the voice's loudest), as the ear lets go. Under the knee nothing
   changes: a far shot is as it was.

   And the ear's muscles and its tiredness, on the whole of what is heard:
     EAR.reflex   the stapedius, drawn tight `latency` s after an arrival over `from` dB and held while the noise goes
                  on, takes the low end (a shelf under `f` Hz) down by up to `most` dB, a dB for every `per` dB over
                  `from`, and lets go over `relax` s (EST, the published bands: threshold some 85-100 dB for a tone,
                  higher for a click, and a brief impulse draws it weakly; 25-35 ms onset at high levels, 10-15 dB below
                  1 kHz; reviews find it too unreliable to count on against gunfire, so it is kept modest here). Too slow
                  for a first shot's bang; it takes some of the low end off its echo and off the rounds of a burst.
     EAR.tts      the threshold left raised after an impulse over `from` dB peak (NIOSH's limit for an unprotected ear,
                  140): `per` dB of shift for every dB over it, `most` at most, above a shelf at `f` Hz and a share
                  `broad` of it off everything; it goes back over `recover` s (EST: the shift two minutes after rifle
                  fire is 10-30 dB at 4 kHz for tens of rounds; it recovers over minutes to hours) and rings faintly while
                  it lasts. The few seconds' stun (deafen) is on top of it, from the same level: `stun.span` dB over
                  `stun.from` is the whole of it. */
const EAR={knee:130,ratio:8,soft:6,release:.1,every:.001,
 reflex:{from:130,per:2,most:8,f:800,latency:.03,rise:.05,hold:.25,relax:.6},
 tts:{from:140,per:.4,most:40,f:3000,broad:.2,recover:60,ring:.0035},
 stun:{from:140,span:25},
 /* the middle ear's own limit: the annular ligament holds the stapes, and over it what reaches the cochlea is clipped (EST:
    AHAAH's model clips some 10 dB lower than cadaver ears were measured to, Greene et al. 2017, so some 150 dB), and
    past the threshold of pain (140 dB at the peak, NIOSH's limit for an impulse) a report is a blow felt as much as heard:
    the overload laid on top of the report (renderSlap) from `from`, all of it `span` dB over. Before, any rifle within 9 m
    slapped at the same strength whatever its level */
 slap:{from:140,span:15},
 /* (Low pass) a loud sound that goes on (a jet going over, an engine beside the ear) by its dose: the ear sums its energy
    over the last `tau` s, 10^(L/10) dt with L its A-weighted level at the ear, and takes it as an impulse whose report
    carried that energy in `imp` s (EST: a rifle's at the ear carries its energy in some 2 ms), so the same law
    (EAR.tts) holds for both: a jet at 130 dB(A) for 4 s leaves some 9 dB, at 120 dB(A) 5, at 100 nothing. Only what is
    over `from` dB(A) is counted (EST: under it a few seconds can do no harm). */
 dose:{tau:10,imp:.002,from:100}};
/* a buffer's envelope: its peak in each `every`, in dB against its loudest, kept with the buffer */
const ENV1=new WeakMap();
function envelopeOf(buffer     ){
 let e=ENV1.get(buffer);if(e)return e;
 const d=buffer.getChannelData(0),n=Math.max(1,Math.round(buffer.sampleRate*EAR.every)),K=Math.ceil(d.length/n);
 e=new Float32Array(K);let top=0;
 for(let k=0;k<K;k++){let m=0;for(let i=k*n,j=Math.min(d.length,i+n);i<j;i++){const v=Math.abs(d[i]);if(v>m)m=v;}e[k]=m;if(m>top)top=m;}
 for(let k=0;k<K;k++)e[k]=top>0&&e[k]>0?20*Math.log10(e[k]/top):-200;
 ENV1.set(buffer,e);return e;
}
/* what the ear takes off a moment at x dB: nothing under the knee, (1 - 1/ratio) of the excess over it, a soft knee
   `soft` dB wide between */
function earCut(x     ){const W=EAR.soft,r=1-1/EAR.ratio,o=x-EAR.knee;
 if(o<=-W/2)return 0;if(o>=W/2)return -o*r;const z=o+W/2;return -r*z*z/(2*W);}
/* The gain a voice is drawn down by, a value every EAR.every s of its buffer (played at `rate`), when it arrives with its
   loudest at Lpk dB: at once at its loudest, let go at the ear's release. null when it never reaches the knee. */
function earCurve(env     ,Lpk     ,rate      ){
 const k=Math.exp(-EAR.every/(rate||1)/EAR.release),out=new Float32Array(env.length);let g=0,most=0;
 for(let i=0;i<env.length;i++){const c=earCut(Lpk+env[i]);g=Math.min(c,g*k);out[i]=g;if(g<most)most=g;}
 if(most>-.2)return null;
 for(let i=0;i<out.length;i++)out[i]=Math.pow(10,out[i]/20);
 return out;
}

/* ---- the camera (On camera): what a camera's microphone makes of the same air ------------------------------------------

   The clips of a rifle fired beside a camera roar for half a second (The blast's reference folder: all 34 are a camera
   driven past its full scale, more than half of each shot's energy after its first 50 ms). That is the microphone, not
   the field. Its capsule is linear up to its overload point and then can give no more, so a bang 35 dB over that point
   is recorded at it, while the place's answer, 35 dB under the bang and so near the overload point, is recorded for all
   it is: the answer as loud as the bang. And the camera's automatic level, its gain up for the quiet before the shot,
   draws it down a moment too late for the bang and gives it back over seconds, so the quiet after a shot is a hole that
   slowly fills. This listener is that camera at the listener's place (a man's head, the free camera), chosen by the
   player (SOUND: Hear through a camera). Every sound reaches it at its true pressure, the battle's own decibels at the ear
   (a voice's `db`, or `pk` where its loudest is not its `db`), not by the ear's law of loudness; then its own chain:

     the capsule    linear to CAM.aop, then held under its ceiling (a tanh, uneven between the halves of the wave): a
                    WaveShaper, four times oversampled, as a capsule clips before anything samples it
     the coupling   first-order high-pass at CAM.couple Hz: what an uneven clip leaves as a step is let go over 1/(2 pi f)
     the low cut    second-order at CAM.lowcut Hz, the camera's own (wind, handling; EST: 80-150 Hz on phones and cameras)
     the level      CAM.alc, a recording chip's automatic level as one is built (the Wolfson WM8960's, a common one, at
                    its defaults: datasheet rev 4.2, table 12): a gain from `min` to `max` dB over the capsule's own full
                    scale, aimed at putting the loudest of what it hears (a peak falling over `peak` s, EST) at `target`
                    dBFS. It moves at a steady rate in decibels: down across 90 % of its range in `attack` s while the
                    level is over the target, up across it in `decay` s once it is under (after `hold` s), and down at its
                    fastest (`fastest` s across the range) while it is over `limit` dBFS, the chip's peak limiter. Its
                    rate back up, some 220 dB/s, outruns a field's answer dying away, so the answer is lifted back to the
                    target as it dies, until the gain is all given back: the half second the clips hold near full scale.
                    (EST: a camcorder may be set slower; after a loud sound its level is "much lower for several seconds".)
                    An AudioWorklet (CameraLevel, below).
     the converter  full scale, hard (a WaveShaper; the level hands it its signal over `adc`)
     playback       the recording's full scale `play` dB under the battle's loudest, as a clip is played back (EST: a
                    loudness normaliser turns such a clip down a few dB)

     CAM.aop        dB peak at the capsule where its distortion reaches 10 % (EST: 110-120 dB for most phones' and
                    cameras' MEMS and electret capsules of the last decade, 130-135 for the best now; 120, the common one).
                    On the camera's bus 1.0 is this level.
     CAM.ceil       the most the capsule gives, against its overload point: a tanh with this ceiling distorts some 10 %
                    for a tone at 1.0
     CAM.neg        the rarefaction half's ceiling against the compression's (EST: a capsule and its preamplifier clip
                    unevenly)
     CAM.span       the capsule's curve is drawn out to this many times its overload point (past it, the ceiling; a tanh
                    is at its ceiling long before) */
const CAM={aop:120,ceil:.9,neg:.8,span:16,couple:20,lowcut:80,
 alc:{target:-6,min:-17.25,max:30,attack:.024,decay:.192,hold:0,limit:-1.16,fastest:.006,peak:.01},adc:32,play:-6};
/* a buffer's loudest sample and its running level (RMS), kept with the buffer: the camera hears a voice scaled to its
   decibels by its loudest (a report, a strike) or by its running level (a loop, a bed) */
const PEAK1=new WeakMap(),RMS1=new WeakMap();
function peakOf(buffer     ){let p=PEAK1.get(buffer);if(p!=null)return p;p=0;
 for(let c=0;c<buffer.numberOfChannels;c++){const d=buffer.getChannelData(c);for(let i=0;i<d.length;i++){const v=d[i]<0?-d[i]:d[i];if(v>p)p=v;}}
 PEAK1.set(buffer,p);return p;}
function rmsOf(buffer     ){let r=RMS1.get(buffer);if(r!=null)return r;let e=0,n=0;
 for(let c=0;c<buffer.numberOfChannels;c++){const d=buffer.getChannelData(c);for(let i=0;i<d.length;i++)e+=d[i]*d[i];n+=d.length;}
 r=n?Math.sqrt(e/n):0;RMS1.set(buffer,r);return r;}
/* the gain that brings a buffer to L dB at the camera (1.0 the capsule's overload point); (One ear) a running level the
   battle gives A-weighted (`aw`: a loop's, a bed's) by the buffer's own A-weighted running level (rmsAOf, below) */
function camGain(L     ,buffer     ,running      ,aw      ){const k=running?(aw?rmsAOf(buffer):rmsOf(buffer)):peakOf(buffer);return k>0?Math.pow(10,(L-CAM.aop)/20)/k:0;}
/* the level a voice reaches the camera with: its loudest at the ear when the caller knows it apart from its `db` (a crack,
   whose `db` is its energy's), else its `db`; none for one whose `db` is not its own (`ear: false`) */
function camLevel(opt     ){return Number.isFinite(opt.pk)?opt.pk:opt.ear!==false&&Number.isFinite(opt.db)?opt.db:null;}
/* (Low pass) The one law of loudness on the player's bus, as the shots have had it all along: a report's distance gain
   ref / (ref + d), its reach ref = 18 m at 157 dB at a metre and 20 dB less for every 20 dB quieter, is a / (1 + a) with
   a = 10^((L - EAR_FS) / 20), L the level reaching the ear (dB) and EAR_FS = 157 - 20 log10 18 = 131.9 dB the bus's full
   scale: the pressure itself, in proportion, until the ear's knee holds it under one. A continuous voice is put on it by
   its running level (its loop's RMS), a report by its loudest; so a jet and a rifle are heard against each other as
   their own decibels say. */
const EAR_FS=157-20*Math.log10(18);
function earAmp(L     ){if(!Number.isFinite(L))return 0;const a=Math.pow(10,(L-EAR_FS)/20);return a/(1+a);}
/* (One ear) A loop's or a bed's level is the battle's A-weighted running level (an engine's at a metre, the rain's at the
   ear: what a sound level meter set to A reads), so its buffer is brought to it by its own A-weighted running level: the
   buffer through IEC 61672-1's A curve (poles at 20.6 Hz twice, 107.7, 737.9 and 12194 Hz twice, four zeros at nought;
   each pole a first-order section by the bilinear transform, prewarped, the whole set to 0 dB at 1 kHz), its RMS kept with
   the buffer. A diesel's thump has most of its energy where A takes 10 to 30 dB off, rain almost none: brought to their
   levels by plain RMS, the engine would have played that much under its level and the rain at it. */
const AW={f1:20.598997,f2:107.65265,f3:737.86223,f4:12194.217};
function aWeighted(x                           ,sr        ){
 const w=(f        )=>2*sr*Math.tan(Math.PI*f/sr),K=2*sr,y=new Float64Array(x.length);
 const secs=[['h',AW.f1],['h',AW.f1],['h',AW.f2],['h',AW.f3],['l',AW.f4],['l',AW.f4]]                     ;
 for(let i=0;i<x.length;i++)y[i]=x[i];
 let g1k=1;
 for(const [kind,f] of secs){const W=w(f),b=kind==='h'?K/(K+W):W/(K+W),a=(K-W)/(K+W);let xp=0,yp=0;
  for(let i=0;i<y.length;i++){const xi=y[i],yi=kind==='h'?b*(xi-xp)+a*yp:b*(xi+xp)+a*yp;xp=xi;yp=yi;y[i]=yi;}
  /* its gain at 1 kHz, from the same section: |H(e^jw)| at w = 2 pi 1000 / sr */
  const om=2*Math.PI*1000/sr,cr=Math.cos(om),ci=-Math.sin(om),den=Math.hypot(1-a*cr,-a*ci),num=kind==='h'?b*Math.hypot(1-cr,-ci):b*Math.hypot(1+cr,ci);
  g1k*=num/den;}
 for(let i=0;i<y.length;i++)y[i]/=g1k;
 return y;
}
const RMSA=new WeakMap();
/* (Live air) A take's octave bands: its power in each octave from 63 Hz to 16 kHz (a bandpass a band wide, Q 1.41, over
   the first two seconds of its first channel), and its profile: each band's level against the take's A-weighted whole,
   so a sound at L dB(A) has L + profile[b] dB in band b. A sound is lost under a noise band by band, not by the two
   wholes: a cricket's 4.6 kHz song is not hidden by a wind that is all rumble. Cached per take. */
const OCT     ={f:[63,125,250,500,1000,2000,4000,8000,16000],A:[-26.2,-16.1,-8.6,-3.2,0,1.2,1,-1.1,-6.6]};
const BANDS=new WeakMap();
function bandsOf(buffer     ){
 if(!buffer||typeof buffer.getChannelData!=='function')return null;
 let b=BANDS.get(buffer);if(b)return b;
 const sr=buffer.sampleRate,x=buffer.getChannelData(0),n=Math.min(x.length,Math.round(2*sr)),e=new Float64Array(OCT.f.length);
 for(let k=0;k<OCT.f.length;k++){const fc=OCT.f[k];if(fc>sr*.45){e[k]=0;continue;}
  const y=Float32Array.from(x.subarray(0,n));filt(y,bq('bp',fc,1.41,sr),1);let s=0;for(let i=0;i<n;i++)s+=y[i]*y[i];e[k]=s/Math.max(1,n);}
 BANDS.set(buffer,e);return e;
}
const PROF=new WeakMap();
function profileOf(buffer     ){
 if(!buffer)return null;let p=PROF.get(buffer);if(p)return p;
 const e=bandsOf(buffer);if(!e)return null;
 let a=0;for(let k=0;k<e.length;k++)a+=e[k]*Math.pow(10,OCT.A[k]/10);if(!(a>0))return null;
 p=new Float64Array(e.length);for(let k=0;k<e.length;k++)p[k]=e[k]>0?10*Math.log10(e[k]/a):-120;
 PROF.set(buffer,p);return p;
}
/* (At the ear) a profile from a density a hertz (the wind's by its law: senses.ts S.earPitch.windDens): each octave's
   power integrated, against the A-weighted whole */
function densProfile(dens                     ){
 const e=OCT.f.map((fc        )=>{let p=0;const a=fc/Math.SQRT2,b=fc*Math.SQRT2;for(let i=0;i<24;i++){const x=a*Math.pow(b/a,(i+.5)/24);p+=dens(x)*x*Math.log(b/a)/24;}return p;});
 let a=0;for(let k=0;k<e.length;k++)a+=e[k]*Math.pow(10,OCT.A[k]/10);
 return Float64Array.from(e.map((v        )=>10*Math.log10(v/a)));
}
/* a profile from a slope: band power growing as f^s (pink 0, white 1, the wind's -8/3 spectrum -5/3), as a profile */
function slopeProfile(s        ){
 const e=OCT.f.map((f        )=>Math.pow(f/1000,s));let a=0;for(let k=0;k<e.length;k++)a+=e[k]*Math.pow(10,OCT.A[k]/10);
 return Float64Array.from(e.map((v        )=>10*Math.log10(v/a)));
}
function rmsAOf(buffer     ){if(!buffer||typeof buffer.getChannelData!=='function')return 1;   // a stand-in with no samples (a test's)
 let r=RMSA.get(buffer);if(r!=null)return r;let e=0,n=0;const sr=buffer.sampleRate||48000;
 for(let c=0;c<buffer.numberOfChannels;c++){const d=buffer.getChannelData(c),N=d.length;
  /* a loop: the curve run over the buffer twice, measured the second time round, so the 20 Hz section has settled */
  const two=new Float32Array(2*N);two.set(d,0);two.set(d,N);const y=aWeighted(two,sr);for(let i=N;i<2*N;i++)e+=y[i]*y[i];n+=N;}
 r=n?Math.sqrt(e/n):0;RMSA.set(buffer,r);return r;}
/* (One ear) The ear's range. On the one law the bus is the pressure itself: a rifle two metres off at its top and steady
   rain, 52 dB, eighty decibels under it, as they are. An ear takes both in, its range being some 120 dB; a screen's
   speakers give some fifty between the room's own noise and the loudest they play, so the rain, played at its true place
   under the rifle, is under the room. Every voice the ear hears is put on a range the screen can give, the place's own
   quiet at its foot and the bus's top where it was: a voice at A of full scale is played at A^k, every difference of
   decibels taken by the same share k = B / (EAR_FS - floor), B the screen's range (the SOUND panel's; 50 dB), floor the
   place's noise (soundscape.js noiseFloor: the field's quiet, the wind, the rain). k is 1 (the true decibels) where the
   place is as loud as the range is wide, and on a camera, whose own level does this its way. */
const RANGE={B:50,min:.3,tau:4};
function rangeK(B     ,floor     ){return Number.isFinite(B)&&Number.isFinite(floor)?clamp(B/Math.max(1,EAR_FS-floor),RANGE.min,1):1;}
/* the capsule's curve, x from -span to span times the overload point: y = c tanh(x / c), c the ceiling of that half */
function capsuleCurve(n      ){n=n||16385;const K=CAM.span,c=CAM.ceil,cn=c*CAM.neg,out=new Float32Array(n);
 for(let i=0;i<n;i++){const x=(i/(n-1)*2-1)*K;out[i]=x>=0?c*Math.tanh(x/c):cn*Math.tanh(x/cn);}return out;}
/* the converter's: hard at full scale, its input handed over 1/adc */
function adcCurve(n      ){n=n||4097;const K=CAM.adc,out=new Float32Array(n);
 for(let i=0;i<n;i++){const x=(i/(n-1)*2-1)*K;out[i]=x>1?1:x<-1?-1:x;}return out;}
/* The camera's filters and its level, sample by sample: one class, run by the page's AudioWorklet (cameraUrl: its own
   text in a module) and by a test in node. In: the capsule's output (1.0 its overload point), one channel or two. Out: the
   level's, over CAM.adc. The level is one gain for both channels, read off the louder (a camera's two capsules share it). */
class CameraLevel{                                                                                                   
 constructor(p     ,sr     ){
  this.p=p;const A=p.alc;
  /* the coupling: u = a (u' + x - x'), a = e^(-2 pi f / sr); the low cut: a Butterworth high-pass (Q 1/sqrt 2), the
     cookbook's biquad */
  const w=2*Math.PI*p.lowcut/sr,cs=Math.cos(w),al=Math.sin(w)*Math.SQRT1_2,a0=1+al;
  /* the level's steps, dB a sample: 90 % of its range over each time */
  const span=.9*(A.max-A.min);
  this.k={a:Math.exp(-2*Math.PI*p.couple/sr),b0:(1+cs)/2/a0,b1:-(1+cs)/a0,b2:(1+cs)/2/a0,a1:-2*cs/a0,a2:(1-al)/a0,
   att:span/(A.attack*sr),dcy:span/(A.decay*sr),lim:span/(A.fastest*sr),fall:Math.exp(-1/(A.peak*sr)),hold:Math.round(A.hold*sr)};
  this.z=[[0,0,0,0,0,0],[0,0,0,0,0,0]];this.g=A.max;this.held=0;this.pk=0;
 }
 run(I     ,O     ,n     ){
  const k=this.k,A=this.p.alc,ch=O.length,over=1/this.p.adc;
  for(let i=0;i<n;i++){
   let m=0;
   for(let c=0;c<ch;c++){
    const s=I[c]||I[0],x=s?s[i]:0,z=this.z[c];
    const u=k.a*(z[0]+x-z[1]);z[0]=u;z[1]=x;
    const y=k.b0*u+k.b1*z[2]+k.b2*z[3]-k.a1*z[4]-k.a2*z[5];z[3]=z[2];z[2]=u;z[5]=z[4];z[4]=y;
    O[c][i]=y;const v=y<0?-y:y;if(v>m)m=v;
   }
   /* the level at the converter (the loudest, a peak falling over A.peak, at the gain now), dBFS: over the limit, down at
      the fastest; over the target, down at the attack's rate; under it, after the hold, up at the decay's */
   this.pk=m>this.pk?m:this.pk*k.fall;
   const L=this.pk>1e-9?20*Math.log10(this.pk)+this.g:-200;
   if(L>A.limit){this.g-=k.lim;this.held=k.hold;}
   else if(L>A.target){this.g-=k.att;this.held=k.hold;}
   else if(this.held>0)this.held--;
   else this.g+=k.dcy;
   this.g=this.g>A.max?A.max:this.g<A.min?A.min:this.g;
   const G=Math.pow(10,this.g/20)*over;
   for(let c=0;c<ch;c++)O[c][i]*=G;
  }
 }
}
/* ---- (Low pass) a loud sound steepening on its way: what makes a jet crackle -----------------------------------------

   Sound is not quite linear. Each part of a wave travels at c0 + beta p / (rho0 c0), faster where its pressure is high,
   so over a path the compressions gain on the rarefactions: a part of pressure p arrives early by
     dt = beta p1 r1 ln(r / r1) / (rho0 c0^3)                                                   s
   on a wave spreading from a source of size r1, p1 its pressure there (Earnshaw's solution, carried over a sphere; Hamilton
   and Blackstock 1998, Nonlinear Acoustics, ch. 4): beta 1.2 the air's coefficient of nonlinearity, rho0 c0^3 some
   4.9e7 kg/s^3. Where a peak would overtake the trough ahead of it the wave cannot fold: there it is a shock, a jump.
   A jet at military power, 155 dB at a metre, heard 60 m off, has its peaks some 0.2 ms ahead of its troughs: a fifth of
   a 1 kHz wave's period, and its roar's fronts are shocks; that is the crackle, heard loudest behind a jet going away and
   strongest for some hundreds of metres, until the air's absorption takes the shocks' tops. A helicopter at a metre is
   30 dB quieter and steepens 30 times less.
   Here: each sample's arrival is its index plus a latency D less k times its value (k: dt per unit of the voice, in
   samples, the voice's own scale brought to its pressure by its caller), held from going back before the last (a shock
   where it would), and the output read off the arrivals in order. One class, run by an AudioWorklet node in an
   aircraft's voice (vehicle-voice.js) and by a test in node. */
class Steepener{                                                                                                                                     
 constructor(D      ){this.D=D||64;this.M=4095;this.x=new Float32Array(4096);this.a=new Float64Array(4096);this.n=0;this.out=0;this.last=-1e9;this.ri=0;}
 run(X     ,Y     ,n     ,k     ){
  const D=this.D,M=this.M;
  for(let i=0;i<n;i++){
   const j=this.n++,v=X?X[i]:0,s=k*v;let a=j+D-(s>D?D:s<-D?-D:s);if(a<this.last)a=this.last;this.last=a;
   this.x[j&M]=v;this.a[j&M]=a;
   const t=this.out++;
   while(this.ri+1<this.n&&this.a[(this.ri+1)&M]<=t)this.ri++;
   const has=this.ri+1<this.n,a0=this.a[this.ri&M],a1=has?this.a[(this.ri+1)&M]:a0,x0=this.x[this.ri&M],x1=has?this.x[(this.ri+1)&M]:x0;
   Y[i]=a0>t?0:a1>a0?x0+(x1-x0)*Math.min(1,(t-a0)/(a1-a0)):x1;
  }
 }
}
/* The sound's worklets in one module, made once (a Blob, as impact-voice.js makes its grains'): the camera's level
   (CameraLevel, On camera) and the steepening (Steepener, Low pass), each class's own text and a processor round it. The
   gallery's microphone loads it into its offline context (sound-tap.js registers it). */
let CAMERA_URL     =null;
/* (Mic wind) The wind at a camera's microphone. Air going past the port at U m/s with gusts of u' in it presses on the
   port by its stagnation pressure, 1/2 rho (U + u')^2, whose swing is p' = c rho U u' (c 1 at the port, EST; wind noise on
   a bare microphone is the stagnation pressure's swing, growing as the square of the wind). The swing u' near the ground is
   the surface layer's turbulence: its strength sigma_u = I U with I = 1 / ln(z / z0) (EN 1991-1-4, z0 the ground's
   roughness, z no lower than 2 m), its size L = 300 (z / 200)^(0.67 + 0.05 ln z0) m, its spectrum von Karman's,
   S_u(f) = 4 sigma_u^2 (L / U) / (1 + 70.8 (f L / U)^2)^(5/6): at the frequencies a microphone hears, the -5/3 power law of
   eddies cascading down. A body the size D round the port feels the eddies smaller than itself only on average: above
   f_x = U / (pi D) its pressure falls by one order more (-8/3 together, -26.7 dB a decade, the slope measured on
   microphones in the wind). The level goes as U^(14/3): 14 dB for each doubling of the wind.
     PORT.c     the share of the stagnation pressure's swing at the port (EST 1)
     PORT.D     the body round the port, m (EST: a phone's or a compact camera's microphone housing, 2 cm)
     PORT.zMin  the height the surface layer's figures are taken from at the least, m (EN 1991-1-4 z_min for rough grass)
   WindPort is the generator, sample by sample (the page's AudioWorklet 'cinder-windport', and a test in node): white noise
   through the -5/3 slope (eight first-order pole-zero shelves half a decade apart, the first pole at 5 Hz, each zero
   10^(5/12) above its pole: within a decibel of the power law from 20 Hz to 10 kHz) and the body's first-order low pass at f_x; out, g times noise whose density at 100 Hz is one
   (per Hz), g the pressure's density there in the camera's units (its capsule's overload point, 20 Pa, as one). Two
   channels, two ports, their noises apart. */
const PORT={c:1,rho:1.2,D:.02,zMin:2,tau:.12};
class WindPort{                                                                                                          
 constructor(sr        ,seed         ){
  this.sr=sr;this.seed=[(seed||1)>>>0||1,((seed||1)*2654435761)>>>0||7];
  const K=2*sr,warp=(f        )=>2*sr*Math.tan(Math.PI*Math.min(f,.45*sr)/sr);
  this.sec=[0,1,2,3,4,5,6,7].map(k=>{const fp=5*Math.pow(10,k/2),wp=warp(fp),wz=warp(fp*Math.pow(10,5/12));return[(K+wz)/(K+wp),(wz-K)/(K+wp),(wp-K)/(K+wp)];});
  /* |H| at 100 Hz, for the density there to be one per Hz: white noise of variance one has 2 / sr per Hz */
  const om=2*Math.PI*100/sr,cr=Math.cos(om),ci=-Math.sin(om);let h=1;
  for(const [b0,b1,a1] of this.sec)h*=Math.hypot(b0+b1*cr,b1*ci)/Math.hypot(1+a1*cr,a1*ci);
  this.norm=1/(h*Math.sqrt(2/sr));
  this.st=[new Float64Array(16),new Float64Array(16)];this.lp=[0,0];
 }
 /* a normal deviate from the channel's own stream (xorshift32, two uniforms by Box and Muller) */
 gauss(c        ){let s=this.seed[c];s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;const u1=(s>>>0)/4294967296+1e-12;s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;
  const u2=(s>>>0)/4294967296;this.seed[c]=s;return Math.sqrt(-2*Math.log(u1))*Math.cos(2*Math.PI*u2);}
 /* n samples into each of out's channels, at g (the density at 100 Hz) and the body's corner fx (Hz) */
 run(out     ,n        ,g        ,fx        ){
  if(!(g>0)){for(let c=0;c<out.length;c++)out[c].fill(0);this.lp=[0,0];return;}
  const a=Math.exp(-2*Math.PI*Math.max(1,fx)/this.sr),k=g*this.norm;
  for(let c=0;c<out.length&&c<2;c++){const o=out[c],S=this.st[c],sec=this.sec;let y=this.lp[c];
   for(let i=0;i<n;i++){let x=this.gauss(c);
    for(let j=0;j<8;j++){const [b0,b1,a1]=sec[j],v=b0*x+b1*S[2*j]-a1*S[2*j+1];S[2*j]=x;S[2*j+1]=v;x=v;}
    y=(1-a)*x+a*y;o[i]=k*y;}
   this.lp[c]=y;}
 }
}
/* The figures for a camera at height z (m) over ground of roughness z0 (m) in a wind of U m/s there: the surface layer's
   turbulence (I, sigma_u, L), the pressure's density at 100 Hz (Pa^2/Hz), g in the camera's units, the body's corner and
   the whole level from 20 Hz up (dB SPL, the -5/3 and -8/3 slopes integrated) */
/* (At the ear) A windshield round the camera's microphone, the SOUND panel's: foam a few centimetres thick, or a furred
   basket ten or more across. The eddies smaller than the shield are averaged over it (its D, so its corner U/(pi D)
   comes down an octave or two), and its skin turns most of the air's swing aside before the capsule (its c). EST, from
   the tens of decibels such shields are sold for: foam some 10 to 20 dB, a furred basket some 25 to 35. */
const SHIELD     ={none:{c:1,D:.02},foam:{c:.3,D:.06},fur:{c:.1,D:.15}};
function portWind(U        ,z        ,z0        ,shield      ){
 if(!(U>.2))return{U,g:0,fx:100,Lp:-Infinity};
 const sh=SHIELD[shield]||SHIELD.none,c=PORT.c*sh.c,D=Math.max(PORT.D,sh.D);
 const zz=Math.max(PORT.zMin,z||0),r0=Math.max(.01,z0||.1),I=1/Math.log(zz/r0),su=I*U,L=300*Math.pow(zz/200,.67+.05*Math.log(r0));
 const Su=(f        )=>4*su*su*(L/U)/Math.pow(1+70.8*Math.pow(f*L/U,2),5/6);
 const S100=Math.pow(c*PORT.rho*U,2)*Su(100),fx=U/(Math.PI*D);
 /* the whole from 20 Hz to 20 kHz: the -5/3 slope, the body's first-order low pass over it, summed a third of an octave
    at a time */
 let e=0;for(let f=20;f<2e4;f*=Math.pow(2,1/3)){const df=f*(Math.pow(2,1/6)-Math.pow(2,-1/6));e+=S100*Math.pow(f/100,-5/3)/(1+(f/fx)*(f/fx))*df;}
 const Lp=10*Math.log10(e/4e-10);
 return{U,z:zz,z0:r0,I,su,L,S100,g:Math.sqrt(S100)/20,fx,Lp};
}
/* (Every voice) The last thing before the speakers. It had been a compressor (Web Audio's own: over -9 dB at 12 to 1, 2 ms
   to bite, 0.16 s to let go, and every sound under it lifted 3.8 dB to make up): the loudest third of the battle squeezed
   into a decibel or two, and everything else ducked under each close shot and blast and let back up a sixth of a second
   later; a 2 ms bite follows a 40 Hz rumble's own cycles (25 ms), so a heavy shell's body came out bent and pumping, the
   "choppy" of the loudest blasts. The ear's own knee (EAR, earAmp) already keeps every voice under the top, and its
   reflex, stun and raised threshold are the ear's real ways of being overwhelmed; the speakers need only what would go
   over their top taken off, with nothing else touched. So: a limiter with a look ahead. Each sample's need is the gain
   that would put it at the ceiling (1 under it); the least need over the next D samples (the look ahead, 5 ms) is
   held, let back towards 1 with a time constant of rel (0.1 s, EST: long against a rumble's cycle, short against the
   gap between shots), and smoothed by a running mean over D, so the gain has come all the way down by the moment the
   peak leaves the delay line and never steps. Under the ceiling it is a 5 ms delay and nothing else. */
const LIMIT     ={ceiling:Math.pow(10,-1/20),ahead:.005,rel:.1,makeup:Math.pow(10,3.8/20)};
/* (Every voice) how far ahead of its time an answer is made (s): one later than this waits in the player's queue (due) */
const DUE     ={ahead:.25};
class Limiter{                                                                                                                              
                                                                                                                                  
                                                                                           
 constructor(sr        ,opt      ){
  const o=opt||{};this.sr=sr;this.D=Math.max(1,Math.round((o.ahead||.005)*sr));this.ceil=o.ceiling||.8912509;
  this.r=1-Math.exp(-1/((o.rel||.1)*sr));
  this.dl=[new Float32Array(this.D),new Float32Array(this.D)];this.w=0;
  const Q=this.D+2;this.qi=new Int32Array(Q);this.qv=new Float32Array(Q);this.qh=0;this.qt=0;this.n=0;this.rel=1;
  this.box=new Float64Array(this.D+1).fill(1);this.bi=0;this.sum=this.D+1;this.least=1;
 }
 /* inL, inR in; outL, outR out; n samples */
 run(inL     ,inR     ,outL     ,outR     ,n        ){
  const D=this.D,Q=D+2,dl0=this.dl[0],dl1=this.dl[1],qi=this.qi,qv=this.qv,ceil=this.ceil,r=this.r,box=this.box;
  let qh=this.qh,qt=this.qt,w=this.w,rel=this.rel,bi=this.bi,sum=this.sum,least=this.least,k=this.n;
  for(let i=0;i<n;i++,k++){
   const a=inL?inL[i]||0:0,b=inR?inR[i]||0:a,p=Math.max(Math.abs(a),Math.abs(b)),need=p>ceil?ceil/p:1;
   /* the least need over the last D+1 samples: a queue that keeps only the needs that can still be the least */
   while(qt!==qh&&qv[(qt-1+Q)%Q]>=need)qt=(qt-1+Q)%Q;
   qi[qt]=k;qv[qt]=need;qt=(qt+1)%Q;
   while(qi[qh]<=k-D-1)qh=(qh+1)%Q;
   const h=qv[qh];
   rel=Math.min(h,rel+(1-rel)*r);
   sum+=rel-box[bi];box[bi]=rel;bi=(bi+1)%(D+1);
   const g=Math.min(1,sum/(D+1));if(g<least)least=g;
   const ya=dl0[w],yb=dl1[w];dl0[w]=a;dl1[w]=b;w=(w+1)%D;
   if(outL)outL[i]=ya*g;if(outR)outR[i]=yb*g;
  }
  this.qh=qh;this.qt=qt;this.w=w;this.rel=rel;this.bi=bi;this.sum=sum;this.least=least;this.n=k;
  if(k>1e9){this.n=0;for(let j=0;j<Q;j++)qi[j]-=k;}
 }
}
function cameraUrl(){
 if(CAMERA_URL!==null)return CAMERA_URL||null;CAMERA_URL=false;
 try{
  if(typeof Blob==='function'&&typeof URL!=='undefined'&&URL.createObjectURL)CAMERA_URL=URL.createObjectURL(new Blob([CameraLevel.toString()+'\n'+Steepener.toString()+'\n'+WindPort.toString()+
   '\nclass CinderCamera extends AudioWorkletProcessor{constructor(o){super();this.L=new CameraLevel(o.processorOptions,sampleRate);'+
   'this.port.onmessage=e=>{if(e.data&&e.data.reset)this.L=new CameraLevel(o.processorOptions,sampleRate);};}'+
   'process(inp,out){const O=out[0];if(O&&O.length)this.L.run(inp[0]||[],O,O[0].length);return true;}}'+
   '\nregisterProcessor("cinder-camera",CinderCamera);'+
   '\nclass CinderSteepen extends AudioWorkletProcessor{static get parameterDescriptors(){return [{name:"k",defaultValue:0,minValue:0,maxValue:1e4,automationRate:"k-rate"}];}'+
   'constructor(){super();this.S=new Steepener(64);}'+
   'process(inp,out,P){const O=out[0];if(O&&O.length){const I=inp[0]&&inp[0][0];this.S.run(I,O[0],O[0].length,P.k[0]);for(let c=1;c<O.length;c++)O[c].set(O[0]);}return true;}}'+
   '\nregisterProcessor("cinder-steepen",CinderSteepen);'+
   '\nclass CinderWindPort extends AudioWorkletProcessor{static get parameterDescriptors(){return [{name:"g",defaultValue:0,minValue:0,maxValue:100,automationRate:"k-rate"},{name:"fx",defaultValue:100,minValue:1,maxValue:20000,automationRate:"k-rate"}];}'+
   'constructor(o){super();this.W=new WindPort(sampleRate,(o&&o.processorOptions&&o.processorOptions.seed)||1);}'+
   'process(inp,out,P){const O=out[0];if(O&&O.length)this.W.run(O,O[0].length,P.g[0],P.fx[0]);return true;}}'+
   '\nregisterProcessor("cinder-windport",CinderWindPort);'+
   '\n'+Limiter.toString()+
   '\nclass CinderLimiter extends AudioWorkletProcessor{constructor(o){super();this.L=new Limiter(sampleRate,o&&o.processorOptions);this.t=0;}'+
   'process(inp,out){const I=inp[0]||[],O=out[0];if(O&&O.length){this.L.run(I[0],I[1]||I[0],O[0],O[1]||null,O[0].length);'+
   'if((this.t+=O[0].length)>=4096){this.t=0;this.port.postMessage(this.L.least);this.L.least=1;}}return true;}}'+
   '\nregisterProcessor("cinder-limiter",CinderLimiter);'],{type:'text/javascript'}));
 }catch(e){CAMERA_URL=false;}
 return CAMERA_URL||null;
}
/* the steepening's figures: beta, rho0 c0^3 (kg/s^3), the source's size r1 (m) the path is counted from (EST: a strike
   fighter's jet makes its noise over some ten diameters of its plume, 8 m) */
const STEEP={beta:1.2,rc3:1.21*343*343*343,r1:8};
/* k for a voice: dt per unit of its signal, in samples, for a path of r m from a source whose pressure at a metre is p1 Pa
   (rms) for `unit` of the voice's own scale (its running level) */
function steepK(p1     ,unit     ,r     ,sr     ){if(!(p1>0)||!(unit>0)||!(r>STEEP.r1))return 0;
 return sr*STEEP.beta*(p1/unit)*Math.log(r/STEEP.r1)/STEEP.rc3;}

/* ------------------------------------------------------------- WAV export */
function toWav(samples     ,sampleRate     ,bits     ){
 bits=bits||16;
 const n=samples.length,bytes=bits/8,size=44+n*bytes,ab=new ArrayBuffer(size),dv=new DataView(ab);
 const str=(o     ,s     )=>{for(let i=0;i<s.length;i++)dv.setUint8(o+i,s.charCodeAt(i));};
 str(0,'RIFF');dv.setUint32(4,size-8,true);str(8,'WAVE');str(12,'fmt ');
 dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);
 dv.setUint32(24,sampleRate,true);dv.setUint32(28,sampleRate*bytes,true);
 dv.setUint16(32,bytes,true);dv.setUint16(34,bits,true);str(36,'data');dv.setUint32(40,n*bytes,true);
 for(let i=0;i<n;i++){const v=clamp(samples[i],-1,1);
  if(bits===16)dv.setInt16(44+i*2,v<0?v*32768:v*32767,true);
  else dv.setInt32(44+i*4,v<0?v*2147483648:v*2147483647,true);}
 return ab;
}

/* ----------------------------------------------------------- browser player

   Rendering is lazy and cached: the first shot from a weapon renders its variations, every
   later shot is a buffer playback through a per-voice distance chain. */
/* Weather beds off the main thread (Honours 2.8). A storm's rain is two six-second stereo beds, a few
   hundred milliseconds each in a browser, and rendering them on the page's own thread stopped the
   battle dead for most of a second as the rain began. A worker loads this same file and renders
   them; the bed fades in when it arrives. Where there are no workers (the tests, node) it renders
   where it is, as before. */
let bedWorkerState     =null;
function bedWorker(){
 if(bedWorkerState!==null)return bedWorkerState||null;
 bedWorkerState=false;
 try{
  if(typeof Worker==='undefined'||typeof document==='undefined'||typeof Blob==='undefined')return null;
  const tag     =[...document.querySelectorAll('script[src]')].find((s     )=>/gunaudio\.js(\?|$)/.test(s.src));
  if(!tag)return null;
  const code='importScripts('+JSON.stringify(tag.src)+');onmessage=function(e){var d=e.data,G=self.CinderGunAudio;'+
   'try{var r=d.fn==="rain"?G.renderRain(d.opt):d.fn==="whistle"?G.renderWhistle(d.opt):G.renderWind(d.opt);postMessage({id:d.id,L:r.L,R:r.R},[r.L.buffer,r.R.buffer]);}'+
   'catch(err){postMessage({id:d.id,error:String(err)});}};';
  const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
  const w=new Worker(url),waiting=new Map();let serial=0;
  w.onmessage=e=>{const d=e.data,p=waiting.get(d.id);if(!p)return;waiting.delete(d.id);d.error?p.reject(new Error(d.error)):p.resolve(d);};
  w.onerror=()=>{bedWorkerState=false;for(const p of waiting.values())p.reject(new Error('worker failed'));waiting.clear();};
  bedWorkerState={request(fn     ,opt     ){const id=++serial;return new Promise((resolve,reject)=>{waiting.set(id,{resolve,reject});w.postMessage({id,fn,opt});});}};
  return bedWorkerState;
 }catch(e){bedWorkerState=false;return null;}
}
/* (Every voice) How many sounds the page plays at once before the ledger (sound-tap.js) asks which can go: 128, three
   times the old 44 (EST: with each echo a source of its own, a voice costs the audio thread some 10 ms a second of sound
   offline, design-work/voices scene-cost.js; the busiest fight measured held 21) */
const VOICE_COUNT=128;
/* (Muffs 7.267) WHAT IS IN OR OVER THE EARS THE PLAYER HEARS THROUGH (ear-defence.ts: the man he looks through, his own
   protector as the battle has it in or on). A protector takes its own decibels off each octave of everything heard from
   outside (its `il`, 125 Hz to 8 kHz): made here as a low shelf at 125 Hz, peaking filters at 250 Hz to 4 kHz and a high
   shelf at 8 kHz, Web Audio's own (the Audio EQ Cookbook's), their gains fitted to the curve (PROT.passes: each moved by
   what the cascade still misses at its octave; Q 0.9: each octave within a decibel of the curve and within 4 dB of it
   between them, where an octave-wide Q left 10). On the ear's range, as every level difference is (k: a protector's 30 dB
   is 30 k on the screen). Electronic hearing protection adds its microphones' path beside it (Player.protect): the band
   it passes, lifted by its gain, held under its limit at the ear by a fast limiter, and its own hiss. */
const PROT={f:[125,250,500,1000,2000,4000,8000],q:.9,passes:16,relax:.7,kinds:['lowshelf','peaking','peaking','peaking','peaking','peaking','highshelf']};
/* the response in dB at f of one such filter (its gain g dB at f0, Q q) at the sample rate sr */
function biquadDb(kind        ,f0        ,g        ,q        ,f        ,sr        ){
 const A=Math.pow(10,g/40),w0=2*Math.PI*f0/sr,cw=Math.cos(w0),sw=Math.sin(w0);let b0,b1,b2,a0,a1,a2;
 if(kind==='peaking'){const al=sw/(2*q);b0=1+al*A;b1=-2*cw;b2=1-al*A;a0=1+al/A;a1=-2*cw;a2=1-al/A;}
 else{const al=sw/2*Math.SQRT2,sA=2*Math.sqrt(A)*al;
  if(kind==='lowshelf'){b0=A*((A+1)-(A-1)*cw+sA);b1=2*A*((A-1)-(A+1)*cw);b2=A*((A+1)-(A-1)*cw-sA);a0=(A+1)+(A-1)*cw+sA;a1=-2*((A-1)+(A+1)*cw);a2=(A+1)+(A-1)*cw-sA;}
  else{b0=A*((A+1)+(A-1)*cw+sA);b1=-2*A*((A-1)+(A+1)*cw);b2=A*((A+1)+(A-1)*cw-sA);a0=(A+1)-(A-1)*cw+sA;a1=2*((A-1)-(A+1)*cw);a2=(A+1)-(A-1)*cw-sA;}}
 const w=2*Math.PI*f/sr,c1=Math.cos(w),s1=Math.sin(w),c2=Math.cos(2*w),s2=Math.sin(2*w);
 const nr=b0+b1*c1+b2*c2,ni=-(b1*s1+b2*s2),dr=a0+a1*c1+a2*c2,di=-(a1*s1+a2*s2);
 return 10*Math.log10((nr*nr+ni*ni)/(dr*dr+di*di));
}
/* the whole cascade's response at f (dB) */
function protDb(g          ,f        ,sr        ){let s=0;for(let i=0;i<7;i++)s+=biquadDb(PROT.kinds[i],PROT.f[i],g[i],PROT.q,f,sr);return s;}
/* the seven gains whose cascade takes `want` dB (negative) off at the seven octaves */
function fitProtector(want          ,sr        ){
 const g=want.slice();
 for(let p=0;p<PROT.passes;p++){const got=PROT.f.map((f)=>protDb(g,f,sr));for(let i=0;i<7;i++)g[i]+=(want[i]-got[i])*PROT.relax;}
 return g;
}
class Player{                                                                                                                                                                                                                            
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          
 constructor(ctx     ,opt     ){
  opt=opt||{};
  this.ctx=ctx;this.sr=ctx.sampleRate;this.variations=opt.variations||5;this.maxVoices=opt.maxVoices||VOICE_COUNT;
  this.cache=new Map();this.voices=[];this.due=[];this.seed=opt.seed||1;this.environment=null;
  /* The chain: every voice → the bus → what the listener's ears are doing (a close blast shuts them
     down to a muffled ring) → master level → a limiter so that overlapping automatic fire does not
     add up to a wall of clipping. The weather bed goes through the ears too. */
  this.master=ctx.createGain();this.volume=opt.volume==null?.55:opt.volume;this.master.gain.value=this.volume;
  /* (Every voice) the speakers' limiter (LIMIT, Limiter): the worklet as soon as it is loaded (useLimiter); till then, and
     in a browser with no worklets, Web Audio's compressor set as a limiter at the same ceiling. limIn carries the old
     compressor's makeup, so everything under its old threshold is as loud as it was; only the loudest moments differ. */
  this.limIn=ctx.createGain();this.limIn.gain.value=LIMIT.makeup;
  this.limiter=ctx.createDynamicsCompressor();
  this.limiter.threshold.value=20*Math.log10(LIMIT.ceiling);this.limiter.knee.value=0;this.limiter.ratio.value=20;
  this.limiter.attack.value=.001;this.limiter.release.value=LIMIT.rel;
  this.master.connect(this.limIn);this.limIn.connect(this.limiter);this.limiter.connect(ctx.destination);
  this.limitLeast=1;this.useLimiter();
  this.ears=ctx.createBiquadFilter();this.ears.type='lowpass';this.ears.frequency.value=20000;this.ears.Q.value=.5;
  this.duck=ctx.createGain();this.duck.gain.value=1;
  /* Tap 7.0.13: the points other files plug into (sound-tap.js builds what goes in them). `hooks` holds the tap's
     functions and `shapers` the nodes a voice passes through before its pan; with nothing registered every line below
     plays as it did. `busIn` is the way into the master, where a listener's own dose of noise will sit; `radioBus` is
     the radio's way in; the limiter is the one final limiter both go through. */
  this.hooks={};this.shapers=[];
  this.busIn=ctx.createGain();this.radioBus=ctx.createGain();this.radioBus.connect(this.limIn);
  /* (The drone 7.105) a headset's cups between all that and the master, open (a shelf's gain is 0 dB until set) until headset(true) */
  this.cupLo=ctx.createBiquadFilter();this.cupLo.type='highshelf';this.cupLo.frequency.value=CUPS.lo.f;
  this.cupHi=ctx.createBiquadFilter();this.cupHi.type='highshelf';this.cupHi.frequency.value=CUPS.hi.f;
  this.cup=ctx.createGain();this.cup.gain.value=1;this.cupsOn=false;
  /* (The blast) the ear's own (EAR): the stapedius's shelf on everything that happens somewhere, and the raised
     threshold's shelf and cut on everything heard. Open (a shelf's gain is 0 dB until set) until an exposure sets them. */
  this.reflex=ctx.createBiquadFilter();this.reflex.type='lowshelf';this.reflex.frequency.value=EAR.reflex.f;
  this.ttsShelf=ctx.createBiquadFilter();this.ttsShelf.type='highshelf';this.ttsShelf.frequency.value=EAR.tts.f;
  this.ttsAll=ctx.createGain();this.ttsAll.gain.value=1;this.tts=0;this.ttsAt=0;
  this.ears.connect(this.ttsShelf);this.ttsShelf.connect(this.ttsAll);this.ttsAll.connect(this.duck);
  /* (Muffs 7.267) what is in or over the ears (open, every gain 0 dB, until protect sets them): the protector's seven filters
     on the way to the master, the electronic path beside them (silent until a set with microphones is on), their sum then
     through the cups as before */
  this.prot=PROT.kinds.map((kind,i)=>{const b=ctx.createBiquadFilter();b.type=kind;b.frequency.value=PROT.f[i];if(kind==='peaking')b.Q.value=PROT.q;b.gain.value=0;return b;});
  this.protSum=ctx.createGain();this.protKey='';this.protNow=null;
  this.eHP=ctx.createBiquadFilter();this.eHP.type='highpass';this.eHP.frequency.value=200;this.eHP.Q.value=.7;
  this.eLP=ctx.createBiquadFilter();this.eLP.type='lowpass';this.eLP.frequency.value=6000;this.eLP.Q.value=.7;
  this.eGain=ctx.createGain();this.eGain.gain.value=1;
  this.eLim=ctx.createDynamicsCompressor();this.eLim.knee.value=0;this.eLim.ratio.value=20;this.eLim.attack.value=.001;this.eLim.release.value=.08;this.eLim.threshold.value=-30;
  this.eOut=ctx.createGain();this.eOut.gain.value=0;this.hissG=ctx.createGain();this.hissG.gain.value=0;
  this.busIn.connect(this.prot[0]);for(let i=0;i<6;i++)this.prot[i].connect(this.prot[i+1]);this.prot[6].connect(this.protSum);
  this.busIn.connect(this.eHP);this.eHP.connect(this.eLP);this.eLP.connect(this.eGain);this.eGain.connect(this.eLim);this.eLim.connect(this.eOut);this.eOut.connect(this.protSum);
  this.hissG.connect(this.protSum);
  this.duck.connect(this.busIn);this.protSum.connect(this.cupLo);this.cupLo.connect(this.cupHi);this.cupHi.connect(this.cup);this.cup.connect(this.master);
  this.bus=ctx.createGain();this.bus.connect(this.reflex);this.reflex.connect(this.ears);
  this.bed=ctx.createGain();this.bed.gain.value=1;this.bed.connect(this.ears);
  /* Tinnitus: a tone that is always running and normally silent. */
  try{
   this.ring=ctx.createOscillator();this.ring.type='sine';this.ring.frequency.value=6100;
   this.ringGain=ctx.createGain();this.ringGain.gain.value=0;
   this.ring.connect(this.ringGain);this.ringGain.connect(this.master);
   /* (The blast) and its faint hold while the threshold stays raised (EAR.tts.ring) */
   this.ringSlow=ctx.createGain();this.ringSlow.gain.value=0;this.ring.connect(this.ringSlow);this.ringSlow.connect(this.master);
   this.ring.start();
  }catch(e){this.ring=null;}
  this.hearingDamage=opt.hearingDamage!==false;
  this.envs=new Map();
  /* The default environment's send, kept as `tailBus` for anything that still addresses it. */
  this.setEnvironment(opt.environment||'district');
  this.tailBus=this.envBus(this.environment);
 }
 /* Master level, 0..1, applied smoothly so a slider drag does not click. */
 setVolume(v     ){const g=clamp(v,0,1);this.volume=g;
  try{this.master.gain.setTargetAtTime(g,this.ctx.currentTime,.02);}catch(e){this.master.gain.value=g;}}
 /* The listener's own level: how far the field as a whole is lifted for a listener a long way off
    (soundscape.js). Everything that happens somewhere goes through the bus; the weather bed does
    not, because rain is round the listener, not at a range from him. Moved slowly, so zooming does
    not pump. */
 setListening(g     ){if(this.cam)return;const v=clamp(g,.25,4);if(Math.abs(v-(this.listening||1))<.01)return;this.listening=v;
  try{this.bus.gain.setTargetAtTime(v,this.ctx.currentTime,.35);}catch(e){this.bus.gain.value=v;}}
 /* (One ear) The ear's range (RANGE): k as the soundscape works it out from the place's noise (rangeK); a camera's is 1,
    its own level doing the rest. `ranged` is a voice at A of the bus's full scale as the ear's range plays it, A^k; a
    voice's gain under it is reckoned from where its buffer puts it, its loudest for a report and its running level for a
    loop or a bed (rangedGain), and a level the battle gives in decibels is put on the one law first (lawGain: A-weighted,
    as its decibels are). */
 range(k     ){this.k=clamp(Number.isFinite(k)?k:1,RANGE.min,1);return this.k;}
 ranged(A     ){const k=this.cam||!(this.k<1)?1:this.k;return A>0?Math.pow(A,k):0;}
 rangedGain(g     ,buffer     ,run      ){if(this.cam||!(this.k<1)||!buffer||typeof buffer.getChannelData!=='function')return g;
  const lv=run?rmsOf(buffer):peakOf(buffer);return lv>0&&g>0?this.ranged(g*lv)/lv:0;}
 lawGain(L     ,buffer     ){const lv=rmsAOf(buffer);return lv>0?this.ranged(earAmp(L))/lv:0;}
 /* (On camera) What hears the battle: the ear, as before, or a camera at the same place (CAM). The camera's chain is
    made the first time it is asked for, once its worklet is in the context (asked for here; the gallery's microphone has
    it loaded already); until then the ear goes on. Everything that happens somewhere (the bus) and the weather round the
    listener (the bed) go to the one that listens; the camera's recording goes out past the ear's cups, as a camera is
    not under a headset. The far listener's lift (setListening) is the ear's: a camera's level does that itself, so the
    bus is put back to the battle's own level (the SOUND panel's) while it listens. Returns what is listening now. */
 /* (Every voice) The speakers' limiter as a worklet (Limiter, 'cinder-limiter' in the camera's module), put in the
    compressor's place once its module is in this context: now if it is, else when it has loaded (an offline take's
    tap loads it and calls this again). Its deepest gain over each 4096 samples comes back as limitLeast. */
 useLimiter(){
  const ctx=this.ctx,url=cameraUrl();
  if(this.limNode||!url||!ctx.audioWorklet||typeof AudioWorkletNode==='undefined')return!!this.limNode;
  try{
   const n=new AudioWorkletNode(ctx,'cinder-limiter',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:'explicit',
    processorOptions:{ceiling:LIMIT.ceiling,ahead:LIMIT.ahead,rel:LIMIT.rel}});
   n.port.onmessage=(e     )=>{const v=+e.data;if(Number.isFinite(v))this.limitLeast=Math.min(this.limitLeast,v);};
   this.limIn.disconnect();this.limIn.connect(n);n.connect(ctx.destination);
   try{this.limiter.disconnect();}catch(e){}
   this.limiter=this.limNode=n;return true;
  }catch(e){
   if(!this.limLoading){this.limLoading=true;try{ctx.audioWorklet.addModule(url).then(()=>{try{this.useLimiter();}catch(e2){}},()=>{});}catch(e3){}}
   return false;
  }
 }
 listenAs(mode     ){
  const want=mode==='camera';this.camWant=want;
  if(want===!!this.cam)return want?'camera':'ear';
  if(want&&!this.camNode&&!this.camChain())return 'ear';
  try{
   if(want){this.bus.disconnect(this.reflex);this.bed.disconnect(this.ears);this.bus.connect(this.camIn);this.bed.connect(this.camIn);
    this.camNode.port.postMessage({reset:true});
    const b=this._battleLevel==null?1:this._battleLevel;this.listening=1;
    try{this.bus.gain.cancelScheduledValues(this.ctx.currentTime);this.bus.gain.setValueAtTime(b,this.ctx.currentTime);}catch(e){this.bus.gain.value=b;}}
   else{this.bus.disconnect(this.camIn);this.bed.disconnect(this.camIn);this.bus.connect(this.reflex);this.bed.connect(this.ears);this.listening=null;
    if(this.camWindNode)try{const gp=this.camWindNode.parameters.get('g');gp.cancelScheduledValues(this.ctx.currentTime);gp.setValueAtTime(0,this.ctx.currentTime);}catch(e){}}
  }catch(e){return this.cam?'camera':'ear';}
  this.cam=want;
  return want?'camera':'ear';
 }
 /* (Low pass) A steepening node for a voice (Steepener: a loud sound's own nonlinearity on its way), once the sound's
    worklets are in this context (asked for here the first time; the gallery's microphone has them already); null until. */
 steepener(){
  const ctx=this.ctx,url=cameraUrl();if(this.wkFailed||!url||!ctx.audioWorklet||typeof AudioWorkletNode==='undefined')return null;
  try{return new AudioWorkletNode(ctx,'cinder-steepen',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1],channelCount:1,channelCountMode:'explicit'});}
  catch(e){if(!this.wkLoading){this.wkLoading=true;ctx.audioWorklet.addModule(url).then(()=>{},()=>{this.wkFailed=true;});}return null;}
 }
 camChain(){
  if(this.camState==='loading'||this.camState==='failed')return false;
  const ctx=this.ctx,url=cameraUrl();
  if(!url||!ctx.audioWorklet||typeof AudioWorkletNode==='undefined'){this.camState='failed';return false;}
  const make=()=>{
   const node=new AudioWorkletNode(ctx,'cinder-camera',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],processorOptions:CAM});
   const camIn=ctx.createGain();camIn.gain.value=1/CAM.span;
   const capsule=ctx.createWaveShaper();capsule.curve=capsuleCurve();capsule.oversample='4x';
   const adc=ctx.createWaveShaper();adc.curve=adcCurve();adc.oversample='4x';
   const camOut=ctx.createGain();camOut.gain.value=Math.pow(10,CAM.play/20);
   camIn.connect(capsule);capsule.connect(node);node.connect(adc);adc.connect(camOut);camOut.connect(this.master);
   /* (Mic wind) the wind at the port, pressing on the capsule with the sound (WindPort; silent until camWind gives it a
      wind and the camera listens) */
   let windNode=null;try{windNode=new AudioWorkletNode(ctx,'cinder-windport',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2],processorOptions:{seed:(this.seed||1)+7}});windNode.connect(camIn);}catch(e){windNode=null;}
   Object.assign(this,{camIn,capsule,adc,camOut,camNode:node,camWindNode:windNode,camState:'ready'});
  };
  try{make();return true;}catch(e){}
  this.camState='loading';
  ctx.audioWorklet.addModule(url).then(()=>{try{make();if(this.camWant)this.listenAs('camera');}catch(e){this.camState='failed';}},()=>{this.camState='failed';});
  return false;
 }
 /* (The drone 7.105) The headset's cups on (true) or off: CUPS over everything the ears hear of the world, eased over
    a tenth of a second as cups are put on; the radio's way in stays outside them. */
 /* (Mic wind) The wind at the camera's port now: U m/s there (the battle's gust and all), z m over ground of roughness z0 m
    (portWind); none while the ear listens. Returns the figures. */
 camWind(U     ,z     ,z0     ,shield      ){const n=this.camWindNode,w     =portWind(this.cam?U:0,z,z0,shield);this.camWindNow=w;if(!n)return w;
  const t=this.ctx.currentTime;try{n.parameters.get('g').setTargetAtTime(w.g||0,t,PORT.tau);n.parameters.get('fx').setTargetAtTime(Math.max(1,w.fx||100),t,PORT.tau);}catch(e){}
  return w;}
 /* (Muffs 7.267) What is in or over the ears: null (open), or {key, il: dB off at 125 Hz to 8 kHz, hear: {gain, lo, hi, limit,
    hiss} for a set with microphones, impulse: {from, per, most} for a level-dependent plug, fit}. Eased in over a tenth of a
    second, as a man pushes a plug home or settles a cup; on the ear's range (k) as it stands now. The key says when it is the
    same. */
 protect(spec     ){
  const k=this.cam?1:(this.k>0&&this.k<1?this.k:1),key=spec?spec.key+'|'+k.toFixed(2):'open';
  if(key===this.protKey)return spec;
  this.protKey=key;this.protNow=spec||null;
  const t=this.ctx.currentTime,set=(p     ,v        ,tau=.04)=>{try{p.setTargetAtTime(v,t,tau);}catch(e){p.value=v;}};
  const g=spec&&spec.il?fitProtector(spec.il.map((v        )=>-v*k),this.sr):[0,0,0,0,0,0,0];
  for(let i=0;i<7;i++)set(this.prot[i].gain,g[i]);
  const H=spec&&spec.hear;
  if(H){
   /* the microphones' path: their band, lifted by the set's gain, held under its limit at the ear (the bus's level for
      `limit` dB at the ear on the one law and the ear's range), and the electronics' own hiss at its level */
   set(this.eHP.frequency,H.lo||200,.01);set(this.eLP.frequency,H.hi||6000,.01);
   set(this.eGain.gain,Math.pow(10,k*(H.gain||0)/20));
   const th=clamp(k*((H.limit||82)-EAR_FS),-100,0);
   try{this.eLim.threshold.setValueAtTime(th,t);}catch(e){this.eLim.threshold.value=th;}
   /* a Web Audio compressor lifts everything by its own make-up gain, (1 / its curve at full scale)^0.6 by the spec: with a
      hard knee at th dB and a ratio of 20 that is 0.57 th dB down at full scale, so 10^(-0.57 th / 20) up. The microphones'
      path must not be louder for its limiter: taken back here (its first take was 13 to 14 dB over the open ear) */
   set(this.eOut.gain,Math.pow(10,.6*(1-1/20)*th/20));
   if(!this.hissSrc){try{const n=this.ctx.createBufferSource(),len=this.sr*2,b=this.ctx.createBuffer(1,len,this.sr),d=b.getChannelData(0);
    let s=((this.seed||1)*9301+49297)>>>0;for(let i=0;i<len;i++){s=(Math.imul(s,1103515245)+12345)>>>0;d[i]=(s/4294967296*2-1)*.5;}
    n.buffer=b;n.loop=true;const hp=this.ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=1200;n.connect(hp);hp.connect(this.hissG);n.start();this.hissSrc=n;}catch(e){}}
   set(this.hissG.gain,this.ranged(earAmp(H.hiss||24)));
  }else{set(this.eOut.gain,0);set(this.hissG.gain,0);}
  return spec;
 }
 /* (Muffs 7.267) what the ears' protector takes off an impulse of Lpk dB peak at the ear: its attenuation where a report's
    energy is (1 to 4 kHz), more for a level-dependent plug as the impulse is louder (ear-defence.ts's own rule) */
 protImpulse(Lpk        ){
  const P=this.protNow;if(!P||!P.il||!Number.isFinite(Lpk))return 0;
  let il=(P.il[3]+P.il[4]+P.il[5])/3;
  if(P.impulse)il=Math.max(il,Math.min(P.impulse.most,Math.max(0,(Lpk-P.impulse.from)*P.impulse.per))*(P.fit==null?1:P.fit));
  return il;
 }
 /* (Muffs 7.267) the threshold his fire has already left the man the player now hears through (ear-defence.ts), taken up by the
    ear's own shelf as it stands, recovering from there */
 seedTts(db        ){
  if(!(db>=0)||this.cam)return;const T=EAR.tts,t=this.ctx.currentTime;this.tts=Math.min(T.most,db);this.ttsAt=t;
  try{const s=this.ttsShelf.gain;s.cancelScheduledValues(t);s.setValueAtTime(-this.tts,t);s.setTargetAtTime(0,t+.05,T.recover);
   const a=this.ttsAll.gain;a.cancelScheduledValues(t);a.setValueAtTime(Math.pow(10,-this.tts*T.broad/20),t);a.setTargetAtTime(1,t+.05,T.recover);}catch(e){}
 }
 headset(on     ){on=!!on;if(on===this.cupsOn)return on;this.cupsOn=on;const t=this.ctx.currentTime;
  try{this.cupLo.gain.setTargetAtTime(on?CUPS.lo.db:0,t,.04);this.cupHi.gain.setTargetAtTime(on?CUPS.hi.db:0,t,.04);this.cup.gain.setTargetAtTime(on?Math.pow(10,CUPS.flat/20):1,t,.04);}
  catch(e){this.cupLo.gain.value=on?CUPS.lo.db:0;this.cupHi.gain.value=on?CUPS.hi.db:0;this.cup.gain.value=on?Math.pow(10,CUPS.flat/20):1;}
  return on;}
 /* One reverberant space per kind of place, built the first time something happens in one. */
 envBus(name     ){
  name=ENVIRONMENTS[name]?name:(this.environment||'district');
  const e=this.envs.get(name);
  return e?e.send:this.envFrom(name,renderIR(name,{sampleRate:this.sr,seed:this.seed}));
 }
 /* The space built from its impulse response: apart from envBus so that one rendered elsewhere (Tap 7.0.13: the sound
    worker's, sound-worker.js) is built the same way. */
 envFrom(name     ,ir     ){
  const conv=this.ctx.createConvolver();conv.normalize=false;
  const b=this.ctx.createBuffer(1,ir.length,this.sr);b.copyToChannel(ir,0);conv.buffer=b;
  /* Reverb 7.33: the response brought to an energy of one in the octave at 500 Hz to 1 kHz (irBandGain), where a space's
     absorption is quoted, so a voice's send is its place's ratio and nothing else (propagation's tail); above it the
     response's own darkening is the air's and the surfaces' greater absorption of the top. Peak-normalised to 0.7, the
     street's gave back 25 dB more than went into it. */
  const E=irBandGain(ir,this.sr);
  const send=this.ctx.createGain();send.gain.value=E>0?1/Math.sqrt(E):1;send.connect(conv);conv.connect(this.bus);
  this.envs.set(name,{conv,send});
  return send;
 }
 setEnvironment(name     ){
  if(this.environment===name)return;
  this.environment=ENVIRONMENTS[name]?name:'district';
  this.envBus(this.environment);
 }
 buffers(key     ,kind     ,extra      ){
  const id=kind+':'+key+':'+(extra||'');
  let list=this.cache.get(id);
  if(!list){
   list=[];
   const count=kind==='shot'?this.variations:kind==='blast'?BLAST_TAKES:kind==='scream'?((VOICES[key]&&VOICES[key].takes)||4):kind==='step'?4:kind==='slap'?2:(kind==='impact'||kind==='ricochet')&&METAL[key]?5:3;
   for(let v=0;v<count;v++){
    const o={sampleRate:this.sr,seed:this.seed+v*97,variation:v};
    let data;
    if(kind==='shot')data=renderShot(key,o);
    else if(kind==='reload')data=renderReload(key,o);
    else if(kind==='act')data=renderAct(key,extra,o);
    else if(kind==='impact')data=renderImpact(key,o);
    else if(kind==='ricochet')data=renderRicochet(Object.assign({material:key},o));
    else if(kind==='crack')data=renderCrack(Object.assign({miss:extra?+extra:5},o));
    else if(kind==='scream')data=renderScream(key,o);
    else if(kind==='slap')data=renderSlap(o);
    else if(kind==='step')data=renderFootstep(key,o);
    else if(kind==='glass')data=renderGlass(o);
    else if(kind==='arc')data=renderArc(o);
    else if(kind==='casing')data=renderCasing(o);
    else data=renderExplosion(Object.assign({size:extra?+extra:1},o));
    const b=this.ctx.createBuffer(1,data.length,this.sr);b.copyToChannel(data,0);list.push(b);
   }
   this.cache.set(id,list);
  }
  return list;
 }
 /* Pre-render what a scenario needs, so the first trigger pull does not stutter. */
 prime(keys     ){
  for(const k of keys||Object.keys(PRESETS)){this.buffers(k,'shot');this.buffers(k,'reload');}
  this.buffers('concrete','impact');this.buffers('explosion','blast','1');this.buffers('near','slap');
 }
 /* opt: {distance, pan, occluded, indoor, muffled, env, when, volume, rate, skipDelay, reference, wet,
         env2, wet2} — env2/wet2 is a second space the sound excites: a shot in a room, heard from
         outside, is the room answering and then the street answering what comes out of it. */
 emit(key     ,kind     ,opt     )     {
  opt=opt||{};
  /* Crack character changes slowly with miss distance, so bucket it: caching per whole
     metre would render a fresh variation set almost every pass. */
  /* Blast buckets run in half-steps: a grenade, a mortar bomb and a 152 mm shell are three
     different sounds, and rounding them all to "1" made every burst on the map identical. */
  const extra=kind==='blast'?String(Math.round(clamp(opt.size||1,.3,4)*2)/2):kind==='crack'?String(Math.max(1,Math.round(clamp(opt.miss||5,1,40)/3))*3):kind==='act'?String(opt.act||'seat'):'';
  const list=this.buffers(key,kind,extra);
  /* A take is chosen by the event when it says (opt.take, or the tap's seed for it, Tap 7.0.13), so the same event
     sounds the same each time; otherwise at random, as before. None ready yet (the worker has it): nothing, this once. */
  if(!list.length)return null;
  const take=opt.take!=null?opt.take:this.hooks.take?this.hooks.take(key,kind,opt):null;
  return this.play(list[take!=null?((take|0)%list.length+list.length)%list.length:(Math.random()*list.length)|0],opt,kind);
 }
 /* Play a buffer through the distance model, into the right space. */
 /* (Every voice) the answers waiting in the queue that are now within DUE.ahead of their time, made; asked at every play,
    loop and bed (each frame) and by the tap's frame */
 dueNow(t      ){
  const q=this.due;if(!q||!q.length)return;const now=Number.isFinite(t)?t:this.ctx.currentTime,keep       =[];
  for(const e of q){if(e[0]<now+DUE.ahead){try{e[1]();}catch(err){}}else keep.push(e);}
  this.due=keep;
 }
 play(buffer     ,opt     ,kind      )     {
  opt=opt||{};
  const ctx=this.ctx,now=ctx.currentTime,H=this.hooks;
  this.dueNow(now);
  /* With the tap's ledger (H.admit) the loudest hold the voices; without it the first come, as before. */
  if(!H.admit){
   this.voices=this.voices.filter((t     )=>t>now);
   if(this.voices.length>=this.maxVoices&&!opt.priority)return null;
  }
  /* Reference distance: how far this source carries before it is half as loud. A rifle is
     18 m; a detonation is not, and treating the two the same is most of why every explosion
     sounded like it happened in the next room with the door shut. */
  const prop=propagation(opt.distance||0,{occluded:opt.occluded,indoor:opt.indoor,reference:opt.reference,muffled:opt.muffled,night:opt.night,
   env:ENVIRONMENTS[opt.env]?opt.env:this.environment,room:opt.room,inside:opt.inside,acoustics:opt.acoustics});
  /* A sound with no time of its own is at its event's time when the tap has one (H.clock: the battle clock), else now. */
  const at=(opt.when==null?H.clock?H.clock(opt):now:opt.when)+(opt.skipDelay?0:prop.delay);
  /* A sound holds its place among the voices for as long as it plays, or for its slot when it has one: a struck post's
     ring goes on two seconds, most of them quiet, and should not keep the next shot from being heard. */
  const end=at+Math.min(buffer.duration,opt.slot||buffer.duration);
  let slot=null;
  if(H.admit){slot=H.admit(opt,end,at,kind);if(!slot)return null;}else this.voices.push(end);
  const src=ctx.createBufferSource();src.buffer=buffer;
  const rate=opt.rate||(1+(Math.random()-.5)*.045);               // slight per-shot pitch spread
  if(H.rate)H.rate(src.playbackRate,rate,opt,at);else src.playbackRate.value=rate;
  const air=ctx.createBiquadFilter();air.type='lowpass';air.frequency.value=prop.cutoff;air.Q.value=.7;
  const vol=(opt.volume==null?1:opt.volume);
  /* The distance's gain is how loud the sound should seem at its range, all of it; the place shares it between the direct
     sound and its own answer by their ratio (Reverb 7.33: dryShare), so a sound never grows louder going away from it. */
  /* (The blast) the ear (below): what it takes off the loudest of a voice over its knee, C dB, worked out first because
     the place's share is reckoned against the voice as it arrives, before the knee: near a loud gun the bang arrives C
     dB over what the distance's gain says, so a room takes its share of that, not of the flattened bang (in the range
     house at two metres it had taken 10 dB off the bang that it never took outside) */
  /* (On camera) a camera hears the voice at its true level at the ear (camLevel; the muzzle's pattern is the report's
     shaper's, below), the direct sound at that level and the place's answer beside it at the place's own ratio, with no
     ear in it: no knee, no lift, no reflex, ring or stun. A voice the battle gives no level of its own is left at the ear's
     gain (a stand-in: the ear's 1.0 is some 120-130 dB, the camera's overload point being 120). */
  const camL=this.cam?camLevel(opt):null;
  /* (Muffs 7.267) the level at the eardrum, under what is in or over the ears: the knee, the place's lift, the threshold left
     and the stun all go by it (the voice itself is under the protector's filters on its way) */
  const heard=!this.cam&&this.earOn!==false&&opt.ear!==false&&Number.isFinite(opt.db),Lout=heard?opt.db+(opt.report&&Number.isFinite(opt.report.dL)?opt.report.dL:0):null,Lpk     =heard?Lout-this.protImpulse(Lout):null;
  const C=heard?-earCut(Lpk):0,lift=C>.2?Math.pow(10,C/20):1;
  const wetR=prop.tail*(opt.wet==null?1:opt.wet),dryS=dryShare(wetR/lift);
  /* (One ear) on the ear's range: the voice where the distance's gain and its volume put it, by its loudest, played at
     that to the k (rangedGain) */
  const g=ctx.createGain();g.gain.value=(camL!=null?camGain(camL,buffer):this.rangedGain(prop.gain*vol,buffer)*dryS)*(opt.dry==null?1:opt.dry);
  const pan=ctx.createStereoPanner();pan.pan.value=clamp(opt.pan||0,-1,1);
  /* The send is taken after the voice's gain (pan into send), so it is the place's ratio alone: multiplied by the
     distance's gain and the volume again, as it was before 7.33, the answer fell twice as fast as the sound. */
  const send=ctx.createGain();send.gain.value=wetR;
  src.connect(air);air.connect(g);
  /* The shapers (none unless registered): each takes the chain so far and hands back its own last node, or nothing. */
  let tail=g;const shaped       =[];
  for(const s of this.shapers){const n=s(ctx,opt,prop,tail,at);if(n&&n!==tail){shaped.push(n);tail=n;}}
  tail.connect(pan);
  if(slot){slot.src=src;slot.g=g;}
  /* (The blast) the ear. The voice itself is already where the ear puts it: the distance's gain (propagation's
     ref/(ref+d)) is flat near a loud source and falls as 1/d beyond, which is the ear's knee by another name (an AK-74
     from 2 m to 25 m: 7 dB down by that gain, 6 by EAR). What the old curve never did is the other half: the place's
     answer arrives under the knee and is heard for all it is, so against a bang the ear has flattened by C dB it stands C
     dB higher than its ratio to the bang says. The send (wetR, the place's ratio) is raised by C as the ear lets go of
     the bang (EAR.release): at two metres from a rifle by 12 to 17 dB, at 25 m by nothing. The level is the voice's
     loudest at the ear, with the muzzle's pattern towards the ear when it has one. */
  if(lift>1)try{send.gain.setValueAtTime(wetR,at);send.gain.setTargetAtTime(wetR*lift,at,EAR.release);}catch(e){send.gain.value=wetR*lift;}
  pan.connect(this.bus);
  /* ...and what a report or a burst does to the ear itself (expose: the reflex, the raised threshold, the stun), from the
     level it arrives with and what its place adds to it (the answer's energy over the direct's, wetR squared: in a small
     room at two metres the room gives more than the gun); over the middle ear's limit, the overload (the slap: EAR.slap)
     on top of it. One law at every range, in a room or out of one: before, a rifle stunned at 2.6 m and slapped at 9 m
     outside whatever its level, a tank gun the same. */
  if(heard&&(kind==='shot'||kind==='blast')){
   const Lexp=Lpk+10*Math.log10(1+wetR*wetR);
   this.expose(Lexp,at);
   if(kind==='shot'&&Lexp>EAR.slap.from)this.slap(Object.assign({},opt,{volume:clamp((Lexp-EAR.slap.from)/EAR.slap.span,0,1),ear:false,taps:null,report:null}));
  }
  pan.connect(send);send.connect(this.envBus(opt.env||this.environment));
  /* The Stronghold 7.0.3: the first reflections off the walls of the room it is fired in, each a delayed copy at its
     own level (soundscape.js roomTaps), before the room's tail takes over. (The blast) a tap may carry a third figure,
     the cutoff of what its surface gives back (the ground outside takes the top off a sound it returns), and be as late
     as its path makes it. */
  /* (Every voice) Each reflection is a source of its own: the same take started dl later, at its own level, through its
     own low pass, into the voice's chain where its copy used to be taken. It had been a delay line on the voice's output,
     made as long as its echo was late: a hill's answer 3 s off held 3 s of buffer (some 600 kB) for every shot that
     heard it, made and cleared with each shot, and every node of the voice was held till its last echo had come.
     Offline, 64 voices at once with four taps each took 5 to 9 times the render of the same voices without
     (design-work/voices scene-cost.js). A source not yet started costs next to nothing, and each ends with its take. */
  const tapNodes       =[],more       =[],vk     ={cut:false,hush:null},copies       =[];let live=1,tapBus     =null;
  /* (Cut off 7.347) a copy stopped as the stop reaches it, dl after the voice's own (src.hush, below) */
  const hushCopy=(s2     ,tg     ,dl     )=>{const h=vk.hush;if(!h)return;const t=Math.max(ctx.currentTime,h.T+dl);
   try{tg.gain.setValueAtTime(tg.gain.value,t);tg.gain.linearRampToValueAtTime(0,t+h.f);s2.stop(t+h.f+.005);}catch(e){}
   if(h.sag)try{s2.detune.setValueAtTime(0,t);s2.detune.linearRampToValueAtTime(-h.sag,t+h.f);}catch(e){}};
  const done=()=>{try{src.disconnect();air.disconnect();g.disconnect();pan.disconnect();send.disconnect();if(send2)send2.disconnect();for(const n of tapNodes)n.disconnect();for(const n of shaped)n.disconnect();}catch(e){}};
  const ended=()=>{if(--live<=0)done();};
  /* the answers heard beside the shapers share one way in: the voice's gain and its air, once for them all */
  const besideIn=()=>{if(!tapBus){tapBus=ctx.createGain();tapBus.gain.value=g.gain.value;const a2=ctx.createBiquadFilter();a2.type='lowpass';a2.frequency.value=prop.cutoff;a2.Q.value=.7;
   tapBus.connect(a2);a2.connect(pan);tapNodes.push(tapBus,a2);}return tapBus;};
  if(opt.taps&&opt.taps.length)for(const tp of opt.taps){
   const dl=tp[0],gn=tp[1],fc=tp[2];
   if(!(dl>0)||!(gn>0))continue;
   /* (The blast) a reflection arriving after the bang is heard as the ear has let go of it by then: lifted by as much of
      C as the ear's release has given back at its delay (none for the ground's, inside the bang; 43 % of it for a wall
      ten metres off, 57 ms behind) */
   const lk=C>.2?Math.pow(10,C*(1-Math.exp(-dl/EAR.release))/20):1;
   const make=()=>{
    if(vk.cut){ended();return;}
    const s2=ctx.createBufferSource();s2.buffer=buffer;s2.playbackRate.value=rate;
    const tg=ctx.createGain();let last     =s2;
    if(fc>0&&fc<18000){const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=fc;lp.Q.value=.7;s2.connect(lp);last=lp;tapNodes.push(lp);}
    /* a room's walls answer the gun all round it, so their copies are heard beside the shapers (the muzzle's pattern
       towards the ear), at the voice's own gain and through its own air; a fourth figure sends it through them all, air,
       gain and shapers, as the direct sound goes, for an image that lies the way the ear does (the ground's) */
    tg.gain.value=gn*lk;last.connect(tg);tg.connect(tp[3]?air:besideIn());
    tapNodes.push(tg,s2);more.push(s2);s2.onended=ended;
    /* due already (a long frame): from where the take has got to by now */
    const t0=at+dl,t1=ctx.currentTime;try{if(t0>=t1)s2.start(t0);else s2.start(t1,(t1-t0)*rate);}catch(e){}
    copies.push([s2,tg,dl]);if(vk.hush)hushCopy(s2,tg,dl);
   };
   /* (Every voice) an answer later than DUE.ahead is made when it is nearly due (dueNow), not with its shot: made at
      once, a hill's answer 3 s off held its nodes for 3 s doing nothing. Four answers 1.1 to 2.9 s late cost 27 ms of
      render a second of a voice made at once, 9 made when due (none, 1.3; design-work/voices scene-cost2.js) */
   live++;
   if(dl>DUE.ahead)this.due.push([at+dl,make]);else make();
  }
  if(slot){slot.more=more;slot.vk=vk;}
  /* The second space. A shot fired in a room and heard from outside used to be the room and
     nothing else — a 0.4 s room that fell 40 dB in 0.4 s — so from the street it was a muffled
     thud that stopped dead: the "cut off" report of every bout fought through the shoot house and
     the village. What gets out of a room through its walls, doors and windows sets the street or
     the field ringing as well, and that ringing is most of what a man outside hears after it. */
  let send2     =null;
  if(opt.env2&&opt.env2!==(opt.env||this.environment)&&(opt.wet2||0)>0){
   /* what comes out of the first space is all of it, direct and answer together, so the share is given back */
   send2=ctx.createGain();const w2=reverberant(opt.env2,opt.distance||0,null)*opt.wet2/dryS;send2.gain.value=w2;
   if(lift>1)try{send2.gain.setValueAtTime(w2,at);send2.gain.setTargetAtTime(w2*lift,at,EAR.release);}catch(e){send2.gain.value=w2*lift;}
   pan.connect(send2);send2.connect(this.envBus(opt.env2));
  }
  src.start(at);
  /* (Every voice) the voice's nodes are let go when its own take and its every echo's have ended */
  src.onended=ended;
  /* (Cut off 7.347) a voice stopped where it has got to, because the man making it can no longer (sound-tap.js
     hushVoices): from T (audio time, the stop as it reaches the ear) its gain to nothing over f s and its pitch down by sag
     cents as it goes (a voice failing, not a tape stopped), its echoes each as the stop reaches them, dl later, and its
     place among the voices given up when it ends. What the place's answer already has of it rings on: the send is after
     the gain. Nothing changes unless it is asked. */
  src.delay=opt.skipDelay?0:prop.delay;src.at=at;src.end=at+buffer.duration/Math.max(.05,rate);
  src.hush=(T0     ,f     ,sag     )=>{
   if(vk.cut||vk.hush||!Number.isFinite(T0)||T0>=src.end)return false;    // stolen, stopped, or over by then
   const t=Math.max(ctx.currentTime,T0);f=Math.max(.005,f||.02);vk.hush={T:t,f,sag:sag>0?sag:0};
   try{g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+f);src.stop(t+f+.005);}catch(e){}
   if(sag>0)try{src.detune.setValueAtTime(0,Math.max(t,at));src.detune.linearRampToValueAtTime(-sag,t+f);}catch(e){}
   for(const c of copies)hushCopy(c[0],c[1],c[2]);
   if(slot&&slot.src===src&&slot.end>t+f)slot.end=t+f;
   return true;
  };
  return src;
 }
 /* A buffer rendered once for one event (thunder), from a Float32Array at its own rate. */
 playData(data     ,sampleRate     ,opt     ){
  const b=this.ctx.createBuffer(1,data.length,sampleRate||this.sr);b.copyToChannel(data,0);
  return this.play(b,Object.assign({priority:true},opt||{}));
 }
 /* ---- continuous voices -------------------------------------------------------------

    A one-shot is fire-and-forget; a vehicle is a voice that lives as long as the vehicle
    does. `loop(id, kind, opt)` starts one the first time it sees an id and updates it after
    that, so the caller just describes the vehicle's current state every frame and does not
    have to track audio nodes. `stopLoop` fades out and releases. */
 loopBuffer(kind     ,variant     ,spec     ){
  const id='loop:'+kind+':'+variant;
  let b=this.cache.get(id);
  if(!b){
   const o={sampleRate:this.sr,seed:this.seed+41};
   /* (The drone 7.105) a drone is made from what the caller says it is (its blade pass, its harmonics, its rush), kept
      under its variant's name */
   const data=kind==='drone'?renderDrone(Object.assign({},spec||{},{sampleRate:this.sr,seed:o.seed+((spec&&spec.seed)||0)}))
    :kind==='engine'?renderEngine(Object.assign({cylinders:variant==='heavy'?12:variant==='genset'?4:8,
     rpm:variant==='heavy'?1500:variant==='genset'?1500:1900,load:variant==='genset'?.6:.4},o))
    :kind==='tracks'?renderTracks(Object.assign({rate:variant==='heavy'?8:11},o))
    :kind==='fire'?renderFire(o)
    :kind==='hum'?renderHum(Object.assign({f:100},o))
    :kind==='buzz'?renderHum(Object.assign({f:100,buzz:true},o))
    :kind==='rotor'?renderRotor(o)
    :kind==='rustle'?renderRustle(Object.assign({kind:variant},o))
    /* (Crickets 7.252) a chorus of insects, its kind and the air's temperature (to 2 °C) in the variant: 'cricket:20' */
    /* (Sounders aboard) a sounder held on (a siren, a buzzer, a steady warning tone): one cycle of it that joins itself */
    :kind==='held'?renderHeld(Object.assign({},spec||{},{sampleRate:this.sr}))
    :kind==='chorus'?renderChorus(Object.assign({kind:String(variant).split(':')[0],tempC:+String(variant).split(':')[1]},o))
    :renderTraverse(Object.assign({f:variant==='heavy'?270:430},o));
   b=this.ctx.createBuffer(1,data.length,this.sr);b.copyToChannel(data,0);
   this.cache.set(id,b);
  }
  return b;
 }
 loop(id     ,kind     ,opt     ){
  this.dueNow();
  opt=opt||{};
  this.loops=this.loops||new Map();
  const key=id+':'+kind,H=this.hooks;
  let v=this.loops.get(key);
  /* The tap's ledger keeps a budget of engines: a new one comes in while there is room, or if it is louder than the
     quietest (which then goes). Told of every update, so it knows how loud each one is now. */
  if(H.admitLoop&&!H.admitLoop(key,kind,opt,!v)&&!v)return null;
  const env=ENVIRONMENTS[opt.env]?opt.env:this.environment;
  const prop=propagation(opt.distance||0,{occluded:opt.occluded,indoor:opt.indoor,reference:opt.reference,muffled:opt.muffled,env,room:opt.room,inside:opt.inside,acoustics:opt.acoustics});
  if(!v){
   const ctx=this.ctx;
   const src=ctx.createBufferSource();
   src.buffer=this.loopBuffer(kind,opt.variant||'light',opt.spec);
   src.loop=true;
   const air=ctx.createBiquadFilter();air.type='lowpass';air.frequency.value=18000;air.Q.value=.7;
   const g=ctx.createGain();g.gain.value=0;
   const pan=ctx.createStereoPanner();
   src.connect(air);air.connect(g);
   let tail=g;const shaped=[];
   for(const s of this.shapers){const n=s(ctx,opt,prop,tail,null);if(n&&n!==tail){shaped.push(n);tail=n;}}
   /* (Sounders aboard) where it goes: a held sounder heard aboard its own vehicle plays in its cab's air (busIn, under the
      cups) or in the crew's headsets (radioBus); everything else out in the world */
   tail.connect(pan);pan.connect(opt.dest==='radio'?this.radioBus:opt.dest==='cabin'?this.busIn:this.bus);
   /* (Hush 7.101) each loop from its own place in its buffer: two of a kind (eight sectors of leaves round the
      listener, two lorries idling) share one buffer, and started at its head within a fifth of a second of each other
      they summed as one noise with a copy of itself a few milliseconds late, a comb filter, heard as a hollow rush */
   try{src.start(ctx.currentTime+Math.random()*.2,Math.random()*src.buffer.duration);}catch(e){}
   v={src,air,g,pan,shaped,send:null};
   this.loops.set(key,v);
  }
  /* Its place's answer (Reverb 7.33): every loop has one now, as every one-shot has, its send the place's ratio (opt.wet
     scales it; 0 for none). Before, a loop had none unless asked, and an engine in a street did not ring off the faces. */
  const wet=opt.wet==null?1:opt.wet;
  if(wet>0&&!v.send){v.send=this.ctx.createGain();v.send.gain.value=0;v.pan.connect(v.send);v.send.connect(this.envBus(env));}
  const t=this.ctx.currentTime,smooth=.09;
  // A loop is never delayed by time of flight: it is continuous, so there is nothing to delay.
  try{
   /* (On camera) a camera hears a loop at its own decibels at the ear, by its running level, the place's answer beside it */
   const camL=this.cam&&Number.isFinite(opt.db)?opt.db:null;
   /* (One ear) and the ear hears it so too: at its decibels on the one law (lawGain), by its running level A-weighted as
      its level is, its fading in over the threshold (`audible`) and the player's own level for its kind (`pref`) beside
      it; a hand-set `volume` is for a loop the battle gives no level (`law: false`), on the ear's range as it was */
   const law=camL==null&&Number.isFinite(opt.db)&&opt.law!==false;
   v.g.gain.setTargetAtTime(camL!=null?camGain(camL,v.src.buffer,true,opt.law!==false):(law?this.lawGain(opt.db,v.src.buffer)*(opt.audible==null?1:opt.audible)*(opt.pref==null?1:opt.pref)
    :this.rangedGain(prop.gain*(opt.volume==null?1:opt.volume),v.src.buffer,true))*dryShare(v.send?prop.tail*wet:0),t,smooth);
   v.air.frequency.setTargetAtTime(clamp(prop.cutoff,200,20000),t,smooth);
   v.pan.pan.setTargetAtTime(clamp(opt.pan||0,-1,1),t,smooth);
   const rate=clamp(opt.rate||1,.25,3);
   if(H.rate)H.rate(v.src.playbackRate,rate,opt,null,v);else v.src.playbackRate.setTargetAtTime(rate,t,smooth);
   if(v.send)v.send.gain.setTargetAtTime(prop.tail*wet,t,smooth);
  }catch(e){}
  return v;
 }
 stopLoop(id     ,kind     ){
  if(!this.loops)return;
  for(const key of [...this.loops.keys()]){
   if(key!==id+':'+kind&&!(kind==null&&key.startsWith(id+':')))continue;
   const v=this.loops.get(key);this.loops.delete(key);
   try{v.g.gain.setTargetAtTime(0,this.ctx.currentTime,.05);
    v.src.stop(this.ctx.currentTime+.4);
    v.src.onended=()=>{try{v.src.disconnect();v.air.disconnect();v.g.disconnect();v.pan.disconnect();if(v.send)v.send.disconnect();for(const n of v.shaped||[])n.disconnect();}catch(e){}};
   }catch(e){}
  }
 }
 activeLoops(){return this.loops?this.loops.size:0;}
 /* ---- the weather bed ----------------------------------------------------------------

    Rain and wind are not at a place: they are all round the listener. Each is a stereo loop
    rendered once for its strength band, faded in and out, darkened as the camera pulls back
    (from high up rain is a hiss, close to it is drops). */
 bedBuffer(kind     ,band     ,opt     ){
  const id='bed:'+kind+':'+band;
  let b=this.cache.get(id);
  if(!b){
   /* Rain is rendered for what it is falling on: 'rainhard' and 'rainsoft' are two beds the
      soundscape crossfades as the camera moves between street and field. */
   const surface=kind==='rainhard'?'hard':kind==='rainsoft'?'soft':'mixed';
   const r=kind.startsWith('rain')?renderRain(Object.assign({sampleRate:this.sr,seed:this.seed+band*13+(surface==='soft'?7:0),intensity:band/4},opt||{},{surface}))
    :kind==='whistle'?renderWhistle({sampleRate:this.sr,seed:this.seed+band*19})
    :renderWind(Object.assign({sampleRate:this.sr,seed:this.seed+band*17,strength:band/4},opt||{}));
   b=this.ctx.createBuffer(2,r.L.length,this.sr);b.copyToChannel(r.L,0);b.copyToChannel(r.R,1);
   this.cache.set(id,b);
  }
  return b;
 }
 /* The bed if it is ready; otherwise asked for from the worker (or rendered here if there is none)
    and null until it arrives. */
 bedReady(kind     ,band     ,opt     ){
  const id='bed:'+kind+':'+band;
  const have=this.cache.get(id);if(have)return have;
  const worker=bedWorker();
  if(!worker)return this.bedBuffer(kind,band,opt);
  this.pending=this.pending||new Set();
  if(this.pending.has(id))return null;
  this.pending.add(id);
  const surface=kind==='rainhard'?'hard':kind==='rainsoft'?'soft':'mixed';
  const rain=kind.startsWith('rain');
  const args=rain?Object.assign({sampleRate:this.sr,seed:this.seed+band*13+(surface==='soft'?7:0),intensity:band/4},opt||{},{surface})
   :kind==='whistle'?{sampleRate:this.sr,seed:this.seed+band*19}
   :Object.assign({sampleRate:this.sr,seed:this.seed+band*17,strength:band/4},opt||{});
  /* Only numbers and flags cross to the worker. */
  const clean     ={};for(const k in args)if(typeof args[k]!=='function'&&typeof args[k]!=='object')clean[k]=args[k];
  worker.request(rain?'rain':kind==='whistle'?'whistle':'wind',clean).then((r     )=>{
   const b=this.ctx.createBuffer(2,r.L.length,this.sr);b.copyToChannel(r.L,0);b.copyToChannel(r.R,1);
   this.cache.set(id,b);this.pending.delete(id);
  },()=>{this.pending.delete(id);bedWorkerState=false;});
  return null;
 }
 weather(kind     ,level     ,opt     ){
  this.dueNow();
  opt=opt||{};
  this.beds=this.beds||new Map();
  let band=level<=0?0:clamp(Math.round(level*4),1,6);
  let v=this.beds.get(kind);
  const t=this.ctx.currentTime;
  /* (Hush 7.101) A bed keeps its band while the level stays within three quarters of a band of it, so a listener
     on a band's edge does not swap beds back and forth; and the old bed plays on until the new band's is ready, then
     the two cross. Before, the old one faded at once and the new one came only when the worker had rendered it, so at
     the start of a session, when no band is rendered yet, every change of band (a camera coming down from the
     whole-map view) was a hole in the wind. */
  if(v&&band&&Math.abs(level*4-v.band)<.75)band=v.band;
  if(v&&v.band!==band&&(!band||this.bedReady(kind,band,opt))){
   try{v.g.gain.setTargetAtTime(0,t,.6);v.src.stop(t+3);}catch(e){}
   this.beds.delete(kind);v=null;
  }
  if(!band)return null;
  if(!v){
   const buffer=this.bedReady(kind,band,opt);
   if(!buffer)return null;
   const src=this.ctx.createBufferSource();src.buffer=buffer;src.loop=true;
   const lp=this.ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=16000;lp.Q.value=.5;
   const g=this.ctx.createGain();g.gain.value=0;
   src.connect(lp);lp.connect(g);g.connect(this.bed);
   try{src.start(t+Math.random()*.1);}catch(e){}
   v={src,lp,g,band};this.beds.set(kind,v);
  }
  try{
   /* (On camera) the bed at its decibels at the ear when the soundscape gives them (`db`; `pref` the player's own level
      for it), by its running level */
   const camL=this.cam&&Number.isFinite(opt.db)?opt.db:null;
   /* (One ear) and so the ear: on the one law by its A-weighted running level (lawGain), faded in over what else is round
      it (`audible`), the player's level for it beside; a bed given no level stays at its hand-set `volume`, ranged */
   const pref=opt.pref==null?1:opt.pref,law=camL==null&&Number.isFinite(opt.db)&&opt.law!==false;
   v.g.gain.setTargetAtTime(camL!=null?camGain(camL,v.src.buffer,true,opt.law!==false)*pref
    :law?this.lawGain(opt.db,v.src.buffer)*(opt.audible==null?1:opt.audible)*pref:this.rangedGain(clamp(opt.volume==null?.5:opt.volume,0,1.5),v.src.buffer,true),t,.8);
   v.lp.frequency.setTargetAtTime(clamp(opt.cutoff||16000,300,18000),t,.8);
  }catch(e){}
  return v;
 }
 /* ---- the listener's ears ------------------------------------------------------------

    A burst close by, or a gun fired beside the head, is a temporary threshold shift: for a few
    seconds everything is muffled and there is a whine in both ears, and it comes back slowly. */
 deafen(strength     ,when     ){
  if(!this.hearingDamage||this.cam)return;   // (On camera) a camera has no ears to dull
  const s=clamp(strength,0,1);if(s<.05)return;
  /* At the moment the blow arrives (`when`; else the event's time on the tap's clock), never before now. */
  const now=this.ctx.currentTime,t=Math.max(now,when!=null?when:this.hooks.clock?this.hooks.clock():now);
  try{
   const f=this.ears.frequency,cut=clamp(20000*Math.pow(1-s,2.2),450,20000);
   /* (Full quality) shut over some 4 ms from where they stand at the blow (glide), not in its one sample: stepped, the
      cutoff and the gain clicked under every stun, and a shelling's blows stepped them again each time */
   glide(f,Math.min(f.value,cut),t);f.setTargetAtTime(20000,t+.25+s*.6,.9+s*3.2);
   const d=this.duck.gain;glide(d,Math.min(d.value,1-.55*s),t);d.setTargetAtTime(1,t+.2,1.2+s*2);
   if(this.ringGain){
    const r=this.ringGain.gain;r.cancelScheduledValues(t);r.setValueAtTime(r.value,t);
    /* (The blast) the ring by the square of the blow: a shot that only just dulls the ears (s 0.2, a rifle 2 m to the side)
       rings faintly, at a twenty-fifth of a blast's (s 1); linear, it rang over everything the field gave back */
    r.linearRampToValueAtTime(.045*s*s*this.volume/.55,t+.04);r.setTargetAtTime(0,t+.3+s,1+s*3.5);
    this.ring.frequency.setValueAtTime(5400+Math.random()*1600,t);
   }
  }catch(e){}
 }
 /* (The blast) What an arrival does to the ear itself, from its loudest at the ear (Lpk, dB peak) at `when`: the
    stapedius drawn tight a moment later (EAR.reflex), the threshold left raised (EAR.tts, held and recovering here,
    this.tts in dB at the shelf), and the few seconds' stun (deafen) by the same level. One law for every impulse: a
    shot, a burst, a crack, a bolt of lightning, at any range, inside or out. */
 /* (Low pass) A loud sound that goes on, as the ear's dose (EAR.dose): L its A-weighted level at the ear over the last dt s.
    Raises the threshold left (EAR.tts) to what the dose of the last seconds comes to, never lowering it. */
 exposeSteady(L     ,dt     ,when      ){
  if(this.cam||!this.hearingDamage||!Number.isFinite(L)||!(dt>0))return;
  const Dz=EAR.dose,T=EAR.tts,now=this.ctx.currentTime,t=Math.max(now,when!=null?when:now);
  const k=Math.exp(-Math.max(0,t-(this.doseAt||t))/Dz.tau);this.doseE=(this.doseE||0)*k+(L>Dz.from?Math.pow(10,L/10)*dt:0);this.doseAt=t;
  if(!(this.doseE>0))return;
  const Leq=10*Math.log10(this.doseE/Dz.imp);if(Leq<=T.from)return;
  const was=this.tts*Math.exp(-Math.max(0,t-this.ttsAt)/T.recover),want=Math.min(T.most,T.per*(Leq-T.from));
  if(want<=was+.05)return;
  this.tts=want;this.ttsAt=t;const kk=this.volume/.55;
  try{
   const s=this.ttsShelf.gain;s.cancelScheduledValues(t);s.setValueAtTime(-was,t);s.linearRampToValueAtTime(-want,t+.25);s.setTargetAtTime(0,t+.25,T.recover);
   const a=this.ttsAll.gain;a.cancelScheduledValues(t);a.setValueAtTime(Math.pow(10,-was*T.broad/20),t);a.linearRampToValueAtTime(Math.pow(10,-want*T.broad/20),t+.25);a.setTargetAtTime(1,t+.25,T.recover);
   if(this.ringSlow){const r=this.ringSlow.gain;r.cancelScheduledValues(t);r.setValueAtTime(T.ring*kk*was/20,t);r.linearRampToValueAtTime(T.ring*kk*want/20,t+.5);r.setTargetAtTime(0,t+.5,T.recover/2);}
  }catch(e){}
 }
 expose(Lpk     ,when      ){
  if(!Number.isFinite(Lpk)||this.cam)return;
  const now=this.ctx.currentTime,t=Math.max(now,when!=null?when:this.hooks.clock?this.hooks.clock():now),R=EAR.reflex,T=EAR.tts,S=EAR.stun;
  if(Lpk>R.from){
   const t1=t+R.latency,rx=this._rx&&t1<this._rx.until?this._rx.depth:0,depth=Math.min(rx,-Math.min(R.most,(Lpk-R.from)/R.per));
   this._rx={depth,until:t1+R.hold};
   try{const f=this.reflex.gain;f.cancelScheduledValues(t1);f.setTargetAtTime(depth,t1,R.rise/3);f.setTargetAtTime(0,t1+R.hold,R.relax);}catch(e){}
  }
  if(this.hearingDamage&&Lpk>T.from){
   /* the shift there is now (what was, recovered since), and this one's on top of it */
   const was=this.tts*Math.exp(-Math.max(0,t-this.ttsAt)/T.recover);
   this.tts=Math.min(T.most,was+T.per*(Lpk-T.from));this.ttsAt=t;
   const k=this.volume/.55;
   try{
    const s=this.ttsShelf.gain;s.cancelScheduledValues(t);s.setValueAtTime(-was,t);s.linearRampToValueAtTime(-this.tts,t+.05);s.setTargetAtTime(0,t+.05,T.recover);
    const a=this.ttsAll.gain;a.cancelScheduledValues(t);a.setValueAtTime(Math.pow(10,-was*T.broad/20),t);a.linearRampToValueAtTime(Math.pow(10,-this.tts*T.broad/20),t+.05);a.setTargetAtTime(1,t+.05,T.recover);
    if(this.ringSlow){const r=this.ringSlow.gain;r.cancelScheduledValues(t);r.setValueAtTime(T.ring*k*was/20,t);r.linearRampToValueAtTime(T.ring*k*this.tts/20,t+.3);r.setTargetAtTime(0,t+.3,T.recover/2);}
   }catch(e){}
  }
  if(Lpk>S.from)this.deafen(clamp((Lpk-S.from)/S.span,0,1),t);
 }
 /* The ears' duck on its own, without the muffling or the ring: everything else drawn back by `amount` at `when` and
    let up over `hold` seconds (Tap 7.0.13; for a voice that must be heard over the fight). Not `duck`: that name is
    the gain node itself, set on each player in the constructor, which would hide a method of the same name. */
 duckFor(amount     ,when     ,hold     ){
  const now=this.ctx.currentTime,t=Math.max(now,when!=null?when:now),a=clamp(amount||0,0,.9);if(a<.02)return;
  try{const d=this.duck.gain;glide(d,Math.min(d.value,1-a),t);d.setTargetAtTime(1,t+(hold||.3),.25);}catch(e){}
 }
 shot(key     ,opt     ){return this.emit(key,'shot',opt);}
 slap(opt     ){return this.emit('near','slap',opt);}
 scream(kind     ,opt     ){return this.emit(VOICES[kind]?kind:'male','scream',opt);}
 reload(key     ,opt     ){return this.emit(key,'reload',opt);}
 /* (Clicks) one move of a reload, its act (PHASE_ACTS) */
 handAct(key     ,act     ,opt     ){return this.emit(key,'act',Object.assign({},opt||{},{act}));}
 impact(material     ,opt     ){return this.emit(MATERIALS[material]?material:'concrete','impact',METAL[material]?Object.assign({slot:.5},opt):opt);}
 ricochet(material     ,opt     ){return this.emit(MATERIALS[material]?material:'concrete','ricochet',METAL[material]?Object.assign({slot:.6},opt):opt);}
 explosion(opt     ){return this.emit('explosion','blast',opt);}
 crack(opt     ){return this.emit('crack','crack',opt);}
 step(surface     ,opt     ){return this.emit(SURFACES[surface]?surface:'hard','step',opt);}
 glass(opt     ){return this.emit('glass','glass',opt);}
 arc(opt     ){return this.emit('arc','arc',opt);}
 casing(opt     ){return this.emit('brass','casing',opt);}
 /* (Beeps 7.260) A beep's buffer, rendered once for its kind and shape (renderBeep; spec.key names the shape) */
 beepBuffer(spec     ){
  const id='beep:'+spec.key;let b=this.cache.get(id);
  if(!b){const data=renderBeep(Object.assign({sampleRate:this.sr},spec));b=this.ctx.createBuffer(1,data.length,this.sr);b.copyToChannel(data,0);this.cache.set(id,b);}
  return b;
 }
 /* (Beeps 7.260) One beep, on the one law: its level at the ear (opt.db, A-weighted) set by its buffer's own A-weighted
    running level (lawGain), as a loop's is; its time of flight and its place's answer as a one-shot's; where it goes
    (opt.dest): out in the world (the bus, the ear's own way in), a cabin's air under the cups (busIn), or a headset's or
    an earpiece's own speaker (radioBus). A camera hears it at its decibels as everything else. */
 beep(buffer     ,opt     )     {
  opt=opt||{};
  const ctx=this.ctx,now=ctx.currentTime,dest=opt.dest||null;
  this.voices=this.voices.filter((t     )=>t>now);
  if(this.voices.length>=this.maxVoices+8)return null;
  const prop=propagation(opt.distance||0,{occluded:opt.occluded,indoor:opt.indoor,reference:opt.reference,muffled:opt.muffled,
   env:ENVIRONMENTS[opt.env]?opt.env:this.environment,room:opt.room,inside:opt.inside,acoustics:opt.acoustics});
  const at=Math.max(now,(opt.when==null?now:opt.when)+(dest||opt.skipDelay?0:prop.delay));
  const src=ctx.createBufferSource();src.buffer=buffer;
  const air=ctx.createBiquadFilter();air.type='lowpass';air.frequency.value=clamp(opt.cutoff||20000,200,20000);air.Q.value=.7;
  const wetR=dest?0:prop.tail*(opt.wet==null?1:opt.wet),dryS=dryShare(wetR);
  const camL=this.cam&&!dest&&Number.isFinite(opt.db)?opt.db:null;
  const g=ctx.createGain();
  g.gain.value=(camL!=null?camGain(camL,buffer,true,true):this.lawGain(opt.db,buffer))*(opt.audible==null?1:opt.audible)*dryS;
  const pan=ctx.createStereoPanner();pan.pan.value=clamp(opt.pan||0,-1,1);
  src.connect(air);air.connect(g);g.connect(pan);
  pan.connect(dest==='radio'?this.radioBus:dest==='cabin'?this.busIn:this.bus);
  let send     =null;
  if(wetR>0){send=ctx.createGain();send.gain.value=wetR;pan.connect(send);send.connect(this.envBus(opt.env||this.environment));}
  /* (Beeps, the texture) its images: each a delayed copy at its own gain (the ground's: soundscape.js groundImage; a
     negative gain is a reflection that turns the wave over) */
  const tapNodes       =[];
  if(opt.taps&&opt.taps.length)for(const tp of opt.taps){
   const dl=tp[0],gn=tp[1];if(!(dl>0)||!gn)continue;
   const dn=ctx.createDelay(Math.max(.05,dl+.01)),tg=ctx.createGain();dn.delayTime.value=dl;tg.gain.value=gn;
   g.connect(dn);dn.connect(tg);tg.connect(pan);tapNodes.push(dn,tg);
  }
  /* (Sounders aboard) a moving sounder's beep at its Doppler (sound-tap.js doppler: a playback rate, its pitch and length) */
  const rate=opt.rate&&Number.isFinite(opt.rate)?clamp(opt.rate,.25,4):1;
  if(rate!==1)src.playbackRate.value=rate;
  this.voices.push(at+buffer.duration/rate);
  src.start(at);
  src.onended=()=>{try{src.disconnect();air.disconnect();g.disconnect();pan.disconnect();if(send)send.disconnect();for(const n of tapNodes)n.disconnect();}catch(e){}};
  return src;
 }
 dispose(){if(this.loops)for(const k of [...this.loops.keys()])this.stopLoop(k.split(':')[0],k.split(':')[1]);
  if(this.beds)for(const v of this.beds.values())try{v.src.stop();}catch(e){}
  try{if(this.ring)this.ring.stop();this.master.disconnect();this.limiter.disconnect();this.limIn.disconnect();this.bus.disconnect();this.bed.disconnect();this.ears.disconnect();this.busIn.disconnect();this.radioBus.disconnect();
   if(this.camNode){this.camIn.disconnect();this.capsule.disconnect();this.camNode.disconnect();this.adc.disconnect();this.camOut.disconnect();}}catch(e){}}
}

const API={PRESETS,MATERIALS,METAL,STRUCK,ENVIRONMENTS,VOICES,SHIELD,OCT,bandsOf,profileOf,slopeProfile,densProfile,VOICE_COUNT,BLAST_TAKES,LIMIT,DUE,Limiter,bendOS,glide,OS,SPEED_OF_SOUND,pistolReport,renderMetal,metalStrike,metalLength,bandsInto,ringInto,radiation,overload,landStrike,
 renderShot,coilRun,renderBoil,renderVent,renderCrack,renderImpact,renderRicochet,renderExplosion,renderReload,renderAct,actOf,PHASE_ACTS,ACT_DEF,renderScream,renderIR,
 renderEngine,renderTracks,renderTraverse,renderRotor,renderDrone,CUPS,cupsDb,loopify,
 linedEnv,renderSlap,renderThunder,renderRain,renderWind,renderWhistle,renderRustle,renderChorus,renderBeep,renderSounder,renderHeld,renderDiscHorn,renderDiscHorns,renderAirHorn,renderSteamWhistle,renderSiren,sirenPitch,sirenLoop,renderChime,renderGong,GONG_SHAPES,renderRelay,renderMotorBeep,firLP,renderPulses,renderIcs,renderRwr,headsetChain,SOUNDER_KINDS,renderFootstep,renderGlass,renderArc,renderHum,renderFire,renderCasing,SURFACES,
 propagation,PLACES,reverberant,dryShare,irBandGain,toWav,Player,EAR,earCurve,earCut,envelopeOf,
 CAM,PROT,fitProtector,protDb,CameraLevel,camGain,camLevel,capsuleCurve,adcCurve,cameraUrl,peakOf,rmsOf,EAR_FS,earAmp,Steepener,STEEP,steepK,aWeighted,rmsAOf,RANGE,rangeK,WindPort,portWind,PORT,
 dsp:{mulberry32,noise,mix,gain,peak,norm,env,bq,filt,sweepLP,friedlander,nwave,modeTone,sweepTone,saturate,fade,lfTable,flowAt,resonator}};
root.CinderGunAudio=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof globalThis!=='undefined'?globalThis:this);
