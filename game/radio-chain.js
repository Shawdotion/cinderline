/* GENERATED from src/radio-chain.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Spoken 7.279 — the radio chain: a man's voice as it reaches another man's headset, made by the things it passes
   through, each the thing it is.

   radio-voice.js's radioChannel gave every transmission a passband, a clipper, dropouts at a rate set by the link's
   quality and hiss: a recipe for "sounds like a radio". Here the voice goes through what a transmission goes through,
   in order, and what is heard comes out of that:

     THE MIC        on a boom a couple of centimetres from his lips (or a handset's, or none: the intercom's open
                    mic), a noise-cancelling capsule: both faces open, so a far sound (the cabin, the street) arriving
                    at both is cancelled where it is low, and his voice, so close that its pressure falls steeply across
                    the capsule, is not. His speech at the capsule is his level at a metre (62 dB and his effort) and
                    20 log(1 / 0.02 m) = 34 dB more; the noise round him is as loud as it is (the transport's hold by
                    the battle's own figures, aew-cabin.ts: 104 dB at the propellers' blade pass 4 m away, the
                    harmonics 6, 10, 14 and 18 dB under, the rush 86 dB from 200 Hz to 2 kHz; the street by the
                    reports round him, voices-out.js), less what the capsule cancels: 22 dB at 200 Hz and below,
                    falling to 6 dB at 3 kHz (EST: a gradient capsule's rejection weakens as the wavelength nears its
                    port spacing). The capsule's own response: its port's low cut, a presence rise, its diaphragm's
                    mass rolling the top off (EST: a dynamic boom mic of the M-87 kind).
     THE KEY        pressed a little before he speaks and let go a little after, so the mic's noise is on the air for
                    that long; a squelch hears the carrier come and go.
     THE TRANSMITTER its audio levelled (a compressor, 3 ms to act, 150 ms to let go, 4:1 over its threshold: what lifts
                    the hold's drone up between his words), then for FM lifted 6 dB an octave over 300 Hz (pre-emphasis)
                    and clipped at full deviation, or for AM clipped at full modulation, then its splatter filter; for
                    secure traffic the speech is first coded at 16 kbit/s by continuously variable slope delta
                    modulation (CVSD: one bit a sample at 16 kHz, its step grown when three bits in a row agree, the
                    granular and slope-overload sound of tactical cipher sets).
     THE LINK       its carrier to noise C/N, dB: the battle's own SNR for the link where the radio model has it
                    (radio-net.ts), else from comms.js's quality; fading about it (a slow random walk, 3 dB for a link to
                    an aircraft, 4 on the ground, EST); for FM the noise after the discriminator 20 dB under C/N
                    (EST: the FM gain at a 5 kHz deviation with de-emphasis), and under its threshold the clicks of Rice's
                    rate, (B/2 sqrt 3) erfc(sqrt(C/N)) a second; for AM the noise 3 dB under C/N, rising in a fade
                    as the receiver's gain chases the carrier.
     THE RECEIVER   a squelch that opens over 8 dB C/N and shuts under 5 (a deep fade cuts him off mid-word: the
                    syllables a weak link loses); de-emphasis; its audio band; for FM, when the carrier goes, the
                    discriminator's full noise until the squelch shuts (the tail, 130 ms).
     THE EARPHONE   the headset's small driver, falling away under 150 Hz and over 6 kHz (EST).
   The sets: an aviation set (AM, its audio to 4.5 kHz, the reference clips' own top: they fall 15 dB an octave over
   it), a tactical manpack (FM, 300 Hz to 3.4 kHz), the same in cipher (CVSD), and the aircraft's intercom (no radio:
   the mic, the amplifier, the earphone). Nothing here reads the battle: the page (voice-live.js) hands over the line,
   the man's place and the link. */
(function(root){
'use strict';
const RC     =root.CinderRadioChain={};
const TAU=Math.PI*2;
const clamp=(v        ,a        ,b        )=>v<a?a:v>b?b:v;
const db=(x        )=>Math.pow(10,x/20);

/* ---- the things ------------------------------------------------------------------------------------------------- */
const MICS     =RC.MICS={
 boom:   {dist:.02,hp:200,lp:5500,peak:[2600,4,1.1],cancel:[22,6]},     // m; Hz; [Hz, dB, Q]; dB cancelled low, high
 handset:{dist:.03,hp:300,lp:3800,peak:[1800,5,1.2],cancel:[10,3]},
 open:   {dist:.3,hp:120,lp:8000,peak:[3000,2,1],cancel:[0,0]},
 /* (In the hull 7.286) the throat microphone of a padded tank helmet (a laryngophone: two contacts pressed either side of
    his larynx, crew-intercom.js CI.boom: every crew head but the crewman's helmet). It takes his voice as his neck's skin
    moves, not as the air does: the voicing strong, what is made past the larynx weak (the s, f and sh of his mouth and
    teeth, the bursts of p, t and k), the neck's tissue passing little over 3 kHz, steeply, and the air's noise round him
    hardly at all, the high of it least (EST: a contact pickup's, 30 dB down low and 34 high; the tissue's resonance a broad
    rise near 900 Hz). */
 throat: {dist:.02,hp:150,lp:2800,lpOrder:4,peak:[900,4,.8],cancel:[30,34]}
};
const SETS     =RC.SETS={
 /* band: the transmitter's audio (its splatter filter); rx: the receiver's audio stage, [low Hz, high Hz, order]: the
    noise is born in the receiver, so it is its band the hiss fills (an aviation set's passes what its IF passes,
    gently, EST; a combat net set's is cut hard at its channel's edge) */
 aviation:{mode:'am',band:[280,4500],rx:[250,6000,2],comp:[-26,4],clip:.8,tail:.02,fade:3},
 tactical:{mode:'fm',band:[300,3400],rx:[300,3400,4],comp:[-24,4],clip:.85,tail:.13,fade:4},
 secure:  {mode:'fm',band:[300,3400],rx:[300,3400,4],comp:[-24,4],clip:.85,tail:.03,fade:4,codec:'cvsd'},
 intercom:{mode:'ics',band:[150,6000],rx:[150,6000,2],comp:[-28,3],clip:.95,tail:0,fade:0}
};
/* Where he is: the noise round him. tones: [Hz, dB SPL] (a propeller's or a rotor's blade pass and harmonics); rush:
   [dB SPL, low Hz, high Hz] broadband; beat: the propellers' turns a minute apart (their tones beat as they drift).
   (In the hull 7.286) A vehicle's crew are in its own noise, made from its engine and tracks as they are when he speaks
   (vehicle-voice.js inside: a place of the same shape, with its tracks' clatter); 'vehicle' below is only for a hull
   whose own is not known. */
const PLACES     =RC.PLACES={
 /* the transport's hold (the gunship, the airborne radar): four propellers at about 6 m (104 dB at 4 m each, so
    100.5 at 6, and four of them 6 dB more), the rush */
 hold:{tones:[[68,106.5],[136,100.5],[204,96.5],[272,92.5],[340,88.5]],rush:[86,200,2000],beat:.004},
 cockpit:{tones:[],rush:[90,150,3000],beat:0},                         // EST: a cockpit's air and engines
 rotor:{tones:[[19,108],[38,102],[95,96],[1450,88]],rush:[94,100,2500],beat:.002},  // EST: blade pass, tail rotor, gearbox
 vehicle:{tones:[[42,100],[84,96],[126,92]],rush:[96,80,1500],beat:.01},           // EST: an engine's firing, tracks
 open:{tones:[],rush:[0,100,4000],beat:0},                             // the street: its level from the battle
 quiet:{tones:[],rush:[45,100,3000],beat:0}
};

/* ---- the little DSP -------------------------------------------------------------------------------------------- */
function bq(type        ,f0        ,Q        ,sr        ,gain         ){
 const w=TAU*clamp(f0,5,sr*.49)/sr,c=Math.cos(w),s=Math.sin(w),A=Math.pow(10,(gain||0)/40),al=s/(2*Math.max(.05,Q));
 let b0=0,b1=0,b2=0,a0=1,a1=0,a2=0;
 if(type==='lp'){b0=(1-c)/2;b1=1-c;b2=b0;a0=1+al;a1=-2*c;a2=1-al;}
 else if(type==='hp'){b0=(1+c)/2;b1=-(1+c);b2=b0;a0=1+al;a1=-2*c;a2=1-al;}
 else if(type==='peak'){b0=1+al*A;b1=-2*c;b2=1-al*A;a0=1+al/A;a1=-2*c;a2=1-al/A;}
 else if(type==='hs'){const sq=2*Math.sqrt(A)*al;b0=A*((A+1)+(A-1)*c+sq);b1=-2*A*((A-1)+(A+1)*c);b2=A*((A+1)+(A-1)*c-sq);a0=(A+1)-(A-1)*c+sq;a1=2*((A-1)-(A+1)*c);a2=(A+1)-(A-1)*c-sq;}
 else if(type==='ls'){const sq=2*Math.sqrt(A)*al;b0=A*((A+1)-(A-1)*c+sq);b1=2*A*((A-1)-(A+1)*c);b2=A*((A+1)-(A-1)*c-sq);a0=(A+1)+(A-1)*c+sq;a1=-2*((A-1)+(A+1)*c);a2=(A+1)+(A-1)*c-sq;}
 return{b0:b0/a0,b1:b1/a0,b2:b2/a0,a1:a1/a0,a2:a2/a0};
}
function run(x              ,c     ){let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<x.length;i++){const v=x[i],y=c.b0*v+c.b1*x1+c.b2*x2-c.a1*y1-c.a2*y2;x2=x1;x1=v;y2=y1;y1=y;x[i]=y;}return x;}
/* Butterworth of order 2n by n sections (Q of each from the poles' angles) */
function butter(x              ,type        ,f        ,order        ,sr        ){
 const n=order>>1;for(let k=0;k<n;k++){const Q=1/(2*Math.cos(Math.PI*(2*k+1)/(4*n)));run(x,bq(type,f,Q,sr));}return x;
}
function rng(seed        ){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
function gaussOf(r            ){return()=>{const u=Math.max(1e-12,r()),v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(TAU*v);};}
function rms(x              ,a=0,b=x.length){let s=0;for(let i=a;i<b;i++)s+=x[i]*x[i];return Math.sqrt(s/Math.max(1,b-a));}
/* the level of speech as the game reads it (radio-voice.js loudness): the 70th percentile of 20 ms blocks that speak */
function speechLevel(x              ,sr        ){
 const b=Math.round(sr*.02),k=Math.floor(x.length/b),L          =[];
 for(let i=0;i<k;i++)L.push(rms(x,i*b,(i+1)*b));
 if(!L.length)return 1e-6;L.sort((p,q)=>p-q);
 const floor=L[Math.floor(L.length*.15)],sp=L.filter(v=>v>Math.max(floor*2.2,1e-6));
 return(sp.length?sp[Math.floor(sp.length*.7)]:L[L.length-1])+1e-9;
}

/* ---- the noise round him ---------------------------------------------------------------------------------------- */
/* n samples of the place's noise, in pascals' stand-in: 1.0 RMS = 94 dB SPL (a pascal). */
RC.placeNoise=function(place     ,n        ,sr        ,seed        ,dbOpen         ){
 const P=typeof place==='string'?PLACES[place]||PLACES.quiet:place,r=rng(seed),g=gaussOf(r),out=new Float32Array(n);
 /* the blade pass and its harmonics: four propellers (or two rotors) a hair apart in their turns, so each harmonic is
    a few tones beating */
 const units=P.beat>0?4:1;
 for(const [f,L] of P.tones){
  const a=db(L-94)*Math.SQRT2/Math.sqrt(units);
  for(let u=0;u<units;u++){
   const ff=f*(1+P.beat*(u-(units-1)/2)*(.7+.6*r())),w=TAU*ff/sr;let ph=r()*TAU;
   const jit=.002;                                     // the blade pass is not a clock: a little wander in its phase
   for(let i=0;i<n;i++){ph+=w*(1+jit*Math.sin(i*TAU*.37/sr+u));out[i]+=a*Math.sin(ph);}
  }
 }
 const rush=P===PLACES.open&&dbOpen!=null?dbOpen:P.rush[0];
 if(rush>0){
  const x=new Float32Array(n);let b=0;
  for(let i=0;i<n;i++){b=.985*b+.12*g();x[i]=g()*.6+b;}     // a little more low than white, as a flow's noise is
  butter(x,'hp',P.rush[1],2,sr);butter(x,'lp',P.rush[2],2,sr);
  const k=db(rush-94)/(rms(x)+1e-12);for(let i=0;i<n;i++)out[i]+=x[i]*k;
 }
 /* (In the hull 7.286) a tracked hull's clatter, clatter: [links a second, dB, Hz, s]: each link of its tracks striking a
    wheel and the sprocket, a little early or late (EST: 8 per cent either way), each strike ringing the hull's plates (a
    ring at its pitch, dying away over the time given), at its level. Places without it are made as before, draw for draw. */
 const C=P.clatter;
 if(C&&C[0]>0&&C[1]>0){
  const x=new Float32Array(n),w=TAU*C[2]/sr,k=Math.exp(-1/(sr*C[3])),len=Math.round(sr*C[3]*6);
  for(let t=r()/C[0];t*sr<n;t+=(1+.16*(r()-.5))/C[0]){
   const i0=Math.floor(t*sr),ph=r()*TAU;let e=.75+.5*r();
   for(let j=0;j<len&&i0+j<n;j++){x[i0+j]+=e*Math.sin(ph+w*j);e*=k;}
  }
  const kk=db(C[1]-94)/(rms(x)+1e-12);for(let i=0;i<n;i++)out[i]+=x[i]*kk;
 }
 return out;
};

/* How loud the place is at his ear, A-weighted, under what he has over it (il: dB taken off at 125 Hz to 8 kHz by
   octaves, ear-defence.ts): what his Lombard rise answers (voice-live.js). Each tone at its own pitch; the rush spread
   evenly over eight bands of its span. A-weighting by IEC 61672's formula. */
function aWeight(f        ){
 const f2=f*f,r=(12194*12194*f2*f2)/((f2+20.6*20.6)*Math.sqrt((f2+107.7*107.7)*(f2+737.9*737.9))*(f2+12194*12194));
 return 20*Math.log10(r)+2.0;
}
function ilAt(il               ,f        ){
 if(!il)return 0;const x=Math.log2(f/125);if(x<=0)return il[0];if(x>=6)return il[6];
 const i=Math.floor(x),t=x-i;return il[i]*(1-t)+il[i+1]*t;
}
RC.placeAtEar=function(place     ,il                ,openDb         ){
 const P=typeof place==='string'?PLACES[place]||PLACES.quiet:place;let e=0;
 for(const [f,L] of P.tones)e+=Math.pow(10,(L+aWeight(f)-ilAt(il||null,f))/10);
 const rush=P===PLACES.open&&openDb!=null?openDb:P.rush[0];
 if(rush>0){const lo=P.rush[1],hi=P.rush[2],k=8;
  for(let j=0;j<k;j++){const f=lo*Math.pow(hi/lo,(j+.5)/k);e+=Math.pow(10,(rush-10*Math.log10(k)+aWeight(f)-ilAt(il||null,f))/10);}}
 /* (In the hull 7.286) the tracks' clatter, its energy where the hull's plates ring */
 const C=P.clatter;if(C&&C[0]>0&&C[1]>0)e+=Math.pow(10,(C[1]+aWeight(C[2])-ilAt(il||null,C[2]))/10);
 return e>0?10*Math.log10(e):0;
};

/* ---- CVSD, 16 kbit/s ------------------------------------------------------------------------------------------- */
/* One bit a sample at 16 kHz: the bit says whether the speech is over the decoder's running estimate; the estimate
   steps up or down by delta and leaks back (1 ms); delta grows towards its largest while three bits in a row agree
   (the speech is outrunning it: slope overload) and shrinks to its least otherwise (5 ms, the syllabic filter), the
   ratio of the two 10 (EST, after the military standard's 16 kbit/s coder). Coder and decoder are the same machine,
   so the decoder's estimate is what is heard, after a 3.4 kHz filter. */
RC.cvsd=function(x              ,fs        ){
 const leak=Math.exp(-1/(fs*.001)),syl=Math.exp(-1/(fs*.005)),dmax=.09,dmin=dmax/10,out=new Float32Array(x.length);
 let est=0,d=dmin,h=0;
 for(let i=0;i<x.length;i++){
  const bit=x[i]>est?1:0;h=((h<<1)|bit)&7;
  const run3=h===7||h===0;
  d=syl*d+(1-syl)*(run3?dmax:dmin);
  est=leak*est+(bit?d:-d);out[i]=est;
 }
 return out;
};
function resample(x              ,from        ,to        ){
 const n=Math.floor(x.length*to/from),out=new Float32Array(n),k=from/to;
 for(let i=0;i<n;i++){const t=i*k,j=Math.floor(t),f=t-j;out[i]=x[j]*(1-f)+(j+1<x.length?x[j+1]:0)*f;}
 return out;
}

/* ---- one transmission ------------------------------------------------------------------------------------------ */
/* THE TRANSMITTER: the mic's signal x (keyed for its first `keyed` samples) levelled, coded, emphasised and clipped */
/* (Cut off 7.347) tx: the set's mic gain (ref) and make-up (mk) as they were for the line, for a part of it made again;
   left empty they are measured from what is keyed, and written there. A set's gain does not change when he stops talking:
   measured from a piece that is mostly pause, the street round him was taken for his voice and turned up to it. */
function transmit(x              ,keyed        ,n        ,set     ,sr        ,tx      ){
 const comp=set.comp,thr=db(comp[0]),ratio=comp[1],at=1-Math.exp(-1/(sr*.003)),rel=1-Math.exp(-1/(sr*.15));
 const ref=tx&&tx.ref>0?tx.ref:speechLevel(x.subarray(0,keyed),sr);let env=0;
 for(let i=0;i<keyed;i++){
  const v=Math.abs(x[i])/ref*.25;env+=(v>env?at:rel)*(v-env);
  const over=env>thr?Math.pow(env/thr,1/ratio-1):1;x[i]=x[i]/ref*.25*over;
 }
 for(let i=keyed;i<n;i++)x[i]=0;
 const mk=tx&&tx.mk>0?tx.mk:.5/(speechLevel(x.subarray(0,keyed),sr));for(let i=0;i<keyed;i++)x[i]*=mk;
 if(tx){tx.ref=ref;tx.mk=mk;}
 let y=x;
 if(set.codec==='cvsd'){
  butter(y,'lp',3400,4,sr);
  const c=RC.cvsd(resample(y,sr,16000),16000),back=resample(c,16000,sr);
  y=new Float32Array(n);y.set(back.subarray(0,Math.min(n,back.length)));butter(y,'lp',3400,4,sr);
 }
 if(set.mode==='fm')run(y,bq('hs',1200,.6,sr,12));        // pre-emphasis: about 6 dB an octave over 300 Hz, to 3 kHz
 if(set.mode!=='ics')for(let i=0;i<keyed;i++){const v=y[i]/set.clip;y[i]=set.clip*(Math.abs(v)<.7?v:Math.sign(v)*(.7+.3*Math.tanh((Math.abs(v)-.7)/.3)));}
 butter(y,'lp',set.band[1],4,sr);                        // the splatter filter
 return y;
}
/* THE LINK and THE RECEIVER: y on the air for `keyed` samples at a carrier to noise about cn0 dB, fading; what the
   receiver's audio stage gives (before its band and the earphone) */
function receive(y              ,keyed        ,n        ,set     ,sr        ,cn0        ,fadeDb        ,r            ,g            ,tally     ){
 const tail=Math.round(sr*set.tail),blk=Math.round(sr*.01),nb=Math.ceil(n/blk),aF=Math.exp(-.01/.6);
 const out=new Float32Array(n),hiss=new Float32Array(n);
 for(let i=0;i<n;i++)hiss[i]=g();
 butter(hiss,'lp',set.rx[1],2,sr);const hk=1/(rms(hiss)+1e-12);
 let f=g()*fadeDb,open=false,gate=0;
 const Bif=16000;
 for(let k=0;k<nb;k++){
  f=aF*f+Math.sqrt(1-aF*aF)*fadeDb*g();
  const c=cn0+f,lin=Math.pow(10,c/10),on=(k*blk)<keyed;
  if(set.mode==='ics')open=on;
  else if(!open&&on&&c>8)open=true;
  else if(open&&(on?c<5:k*blk>=keyed+tail))open=false;
  const want=open?1:0;
  for(let i=k*blk;i<Math.min(n,(k+1)*blk);i++){
   gate+=(want-gate)*(want>gate?.02:.004);
   let v=0;
   if(set.mode==='ics'){v=i<keyed?y[i]:0;}
   else if(i<keyed){
    if(set.mode==='fm'){
     /* the signal held down near threshold, the noise after the discriminator 20 dB under C/N */
     v=y[i]*(1-Math.exp(-lin))+hiss[i]*hk*db(-(c+20))*.5;
     /* Rice's clicks under threshold: (B / 2 sqrt 3) erfc(sqrt(C/N)) a second */
     const rate=Bif/(2*Math.sqrt(3))*erfc(Math.sqrt(lin));
     if(open&&r()<rate/sr){tally.clicks++;const s=r()<.5?-1:1,m=Math.min(n,i+Math.round(sr*.0006));for(let j=i;j<m;j++)out[j]+=s*.9*Math.exp(-(j-i)/(sr*.00015));}
    }else v=y[i]+hiss[i]*hk*db(-(c-3))*.5;                // AM: the noise 3 dB under C/N
   }else if(i<keyed+tail){
    v=hiss[i]*hk*(set.mode==='fm'?.45:.15);             // the carrier gone: noise until the squelch shuts
   }
   out[i]+=v*gate;if(on&&want===0)tally.chopped++;
  }
 }
 if(set.mode==='fm')run(out,bq('hs',1200,.6,sr,-12));    // de-emphasis
 butter(out,'hp',set.rx[0],2,sr);butter(out,'lp',set.rx[1],set.rx[2],sr);
 return out;
}
/* dry: his voice as said (voice-model.js: speech at the game's level, 0.22). spec:
     set ('aviation' | 'tactical' | 'secure' | 'intercom'), mic ('boom' | 'handset' | 'open'),
     effort (dB over a normal voice), place (PLACES name) and openDb (the street's level, for 'open'),
     cn (dB, the link's carrier to noise) or quality (0..1), relay (a retransmission: the received audio keyed again
     on a second link), fade (dB), seed, lead and after (s the key is down before and after his voice);
     (Cut off 7.347) sl, tx and k2, a part of a line made again at the line's own levels (the end of one cut as its man
     went down, voice-live.ts): its dry voice's speech level, its set's mic gain and make-up (a pair for each hop) and its
     earphone's gain, as info gave them for the whole line.
     Measured afresh, a piece that is mostly silence after a cut would be turned up to speech level and over-driven.
   -> {audio, info}: what comes out of the listener's earphone, at the game's radio level. */
RC.render=function(dry              ,sr        ,spec     ){
 spec=spec||{};
 const set=SETS[spec.set]||SETS.tactical,mic=MICS[spec.mic]||MICS[set.mode==='ics'||spec.set==='aviation'?'boom':'handset'],seed=(spec.seed>>>0)||1;
 const r=rng(seed^0x51ed270b),g=gaussOf(r),tally={clicks:0,chopped:0};
 const lead=Math.round(sr*(spec.lead??.14)),after=Math.round(sr*(spec.after??.12)),hops=spec.relay&&set.mode!=='ics'?2:1;
 const tail=Math.round(sr*set.tail)*hops,relayGap=hops>1?Math.round(sr*.08):0;
 const n=lead+relayGap+dry.length+after+tail,keyed=lead+dry.length+after;
 /* THE MIC: his speech at the capsule against the noise round him there, as pressures (1.0 = 94 dB) */
 const sl=spec.sl>0?spec.sl:speechLevel(dry,sr),speechAt=62+(spec.effort||0)+20*Math.log10(1/mic.dist),sk=db(speechAt-94)/sl;
 const x=new Float32Array(n);for(let i=0;i<dry.length;i++)x[lead+i]=dry[i]*sk;
 const noise=RC.placeNoise(spec.place||'quiet',n,sr,seed,spec.openDb);
 run(noise,bq('ls',600,.7,sr,-(mic.cancel[0]-mic.cancel[1])));   // what the capsule cancels of a far sound
 for(let i=0;i<n;i++)noise[i]*=db(-mic.cancel[1]);
 for(let i=0;i<keyed;i++)x[i]+=noise[i];
 butter(x,'hp',mic.hp,2,sr);run(x,bq('peak',mic.peak[0],mic.peak[1],sr,mic.peak[2]));butter(x,'lp',mic.lp,mic.lpOrder||2,sr);
 const snrMic=20*Math.log10(speechLevel(x.subarray(lead,lead+dry.length),sr)/(rms(x,0,Math.max(1,lead-Math.round(sr*.01)))+1e-9));
 /* THE TRANSMITTER, THE LINK, THE RECEIVER: once, or twice through a relay (its own key-up a little after his) */
 const cn0=spec.cn!=null?spec.cn:6+26*clamp(spec.quality??.8,0,1),fadeDb=spec.fade??set.fade;
 const tx=[{...(spec.tx&&spec.tx[0]||{})},{...(spec.tx&&spec.tx[1]||{})}];
 let y=transmit(x,keyed,n,set,sr,tx[0]),out=receive(y,keyed,n,set,sr,cn0,fadeDb,r,g,tally);
 if(hops>1){
  const z=new Float32Array(n);z.set(out.subarray(0,n-relayGap),relayGap);
  y=transmit(z,keyed+relayGap,n,set,sr,tx[1]);out=receive(y,keyed+relayGap,n,set,sr,cn0,fadeDb,r,g,tally);
 }
 /* THE EARPHONE */
 butter(out,'hp',150,2,sr);run(out,bq('peak',2500,3,sr,1));butter(out,'lp',6000,2,sr);
 /* at the game's radio level (radio-voice.js: 0.235), its peaks held */
 const s0=lead+relayGap,part=spec.k2>0,k2=part?spec.k2:.235/speechLevel(out.subarray(s0,s0+dry.length),sr);let pk=0,kk=k2;
 for(let i=0;i<n;i++){out[i]*=k2;pk=Math.max(pk,Math.abs(out[i]));}
 /* a whole line is turned down to hold its peaks; a part keeps its line's gain, and the earphone's limit holds its own
    (a round at his microphone is far louder than his words) */
 if(pk>.95&&!part){const q=.95/pk;kk*=q;for(let i=0;i<n;i++)out[i]*=q;}
 else if(pk>.9&&part)for(let i=0;i<n;i++){const a=Math.abs(out[i]);if(a>.9)out[i]=Math.sign(out[i])*(.9+.05*Math.tanh((a-.9)/.05));}
 return{audio:out,info:{set:spec.set,mic:spec.mic,place:spec.place,cn:+cn0.toFixed(1),fade:fadeDb,hops,clicks:tally.clicks,
  chopped:+(tally.chopped/sr).toFixed(3),lead:(lead+relayGap)/sr,snrMic:+snrMic.toFixed(1),sl,k2:kk,tx:tx.slice(0,hops)}};
};
/* erfc by Abramowitz and Stegun 7.1.26 */
function erfc(z        ){const t=1/(1+.3275911*z),p=t*(.254829592+t*(-.284496736+t*(1.421413741+t*(-1.453152027+t*1.061405429))));return p*Math.exp(-z*z);}
RC._test={bq,butter,speechLevel,erfc,resample};
if(typeof module!=='undefined'&&module.exports)module.exports=RC;
})(typeof globalThis!=='undefined'?globalThis:this);
