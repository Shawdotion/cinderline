/* GENERATED from src/voice-model.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Spoken 7.279 — the voice model: a neural voice run live, each man's own voice from it, said in the moment he says it.

   Every line a man said on the net or out loud was the formant synthesiser's (radio-voice.js), or words recorded once
   and strung together (voice-bank.js), or the source-filter voice (voice-source.js), and each sounded like what it
   was. Now a neural voice says it: Kokoro-82M (hexgrad, Apache-2.0, of the StyleTTS 2 family), run in a worker of its
   own (voice-worker.js) by onnxruntime-web (Microsoft, MIT). It runs as three graphs with the game's own arithmetic
   between them, because that arithmetic is where a man's voice and his moment go in:

     PLAN     the phonemes (voice-g2p.js) and his prosody's style: how long each phoneme lasts (frames of 25 ms), and
              the features the other two graphs read
     CURVES   those features laid out in time: the pitch curve F0 (Hz) and the energy curve N, a value every 12.5 ms
     DECODE   the phonemes laid out in time, the two curves and his timbre's style: the sound, 24,000 samples a second

   HIS VOICE   (voice-live.js voiceOf, seeded by his name as everything else about him is) two of the base voices
               blended for the sound of him (the decoder's half of the style), one or two for his timing and tune (the
               predictor's half), so the same throat can talk like another man; his calm pitch, his pace, his pauses,
               how far his pitch moves, how audibly he breathes, how often his mouth clicks before a word.
   THE MOMENT  (voice-live.js momentOf, read off the battle when he speaks) E, his effort, dB over a normal voice (62 dB
               at a metre); A, his arousal, from his heart (heart.js: the rate that fear, not work, gives him, from the
               "working" zone at 90 a minute to "tunnel vision" at 175); D, his want of breath, from what his body is
               doing and has spent (effort.js); C, his composure, from his nature and his training (people.js).
   WHAT IT DOES TO HIS VOICE (knobs)
     pitch      +0.45 semitone a dB of effort (EST, voice-source.js) and +5 st at full arousal (EST: crews recorded in
                emergencies speak a third or more higher), a third less of that in the most composed man
     tune       wider in a man losing his composure, flatter in one holding it (the level "radio voice" a trained man
                keeps): range x (1 + A(0.35(1-C) - 0.2C))
     pace       hurried by arousal in a man without composure, slowed on purpose by one with it:
                x (1 + A(0.2(1-C) - 0.06C)); effort stretches the vowels a little, -0.3 % a dB (EST after Pickett 1956);
                (No drawl 7.343) all of it x 1.06
     pauses    cut when hurried, kept when composed: x (1 - A(0.5(1-C) - 0.1C))
     brightness the folds close harder with effort and with tension: +0.2 dB an octave above 500 Hz for each dB of
                effort, up to 4 kHz, +1.5 at full arousal (EST: the 2-4 kHz region of a raised voice rises half again as
                fast as its level, Lienard and Di Benedetto 1999: half a dB over the rest for each dB, at the band's
                middle, 2.83 kHz, 2.5 octaves above 500 Hz, so 0.5 / 2.5; (Own throats 7.340) it was 0.28 to 4.5 kHz,
                0.7 dB a dB at the band's middle and 12.4 dB at the top for a 14 dB shout, which rang thin and hissing)
     tremor     fear's tremor in the pitch, 5.5 times a second, 0.6 st deep at full arousal in a man with no composure
                (EST)
     breath     he speaks for G = 3.5(1 - 0.7D) s on one breath (EST: conversation's breath groups of three to four
                seconds, Hoit and Hixon 1987, shortened by exercise, Baker et al. 2008) and breathes in at the pause
                before he would run out, as speakers do; the in-breath's level rises with D: a winded man gasps.
     rasp       (2 Dec) folds driven past what they hold steady stop repeating each cycle alike: alternate cycles differ
                (the wave's level swung at half the pitch: a subharmonic, period doubling) and each wanders (jitter in the
                pitch curve), and a shout turns rough. From 15 dB of effort, full 15 dB later (EST: the shouted register
                begins some 20 dB over a normal voice, Traunmueller and Eriksson 2000), more in a hoarse man (voice.rasp,
                from his name), who is a little rough at any effort
   HIS TRACT   (2 Dec) how deep he sounds is his pitch and the length of his vocal tract: the tract is a tube closed at
               the folds and open at the lips, its resonances (the formants) at F_n = (2n - 1) c / 4L, so a longer tract
               lowers all of them together and a man sounds bigger at the same pitch. Each base voice sounds like a tract
               of its own: its vowels in Peterson and Barney's words (heed, hid, head ... hud) set beside the means of
               their 33 men (1952), the tract the inverse of the formants' mean ratio (tools/voice/tract-lpc.py). Kokoro's
               men come out .84 to 1.02 of an average man's, their median .96; kokoro-ru's dima, carried across on Russian
               sentences said by every voice, .87, a small man's. Each man's is his body's (voice-live.js). The decoder is asked for the line a = his tract / the voice's times faster at a times the
               pitch, and what it makes is stretched back a times longer: every frequency comes down by a, so his pitch is
               his again and his formants are where his tract puts them.
   HIS THROAT  (2 Dec) the model is the throat. Kokoro's own ('en': its English, and the sounds it learnt from its other
               languages) or kokoro-ru's ('ru': the same network taught Russian, zaakirio/kokoro-ru, OpenRAIL: 29 h of
               Russian speech, its man dima), chosen by his first tongue (voice.model, voice-live.js); a throat other
               than the first is loaded the first time one of its men speaks, and until it is ready the first says his
               lines, as before. Every knob acts the same in both: the graphs are the same network. (7.322) And
               Thorsten-Voice/Kokoro's ('de': the network taught German on the Thorsten-Voice recordings, Apache-2.0,
               its man thorsten), for the men whose first tongue is German: its graphs are Kokoro's own with the
               fine-tuned numbers put in their places (tools/voice/de-throat.py), quantised as Kokoro's were.
   The pitch moves the model's own curve before the decoder makes the sound, so the voice is made at that pitch with
   its own throat (nothing is pitch-shifted after). Nothing here reads the battle: the page sends the voice and the
   moment, and the same line, voice, moment and take give the same samples. */
(function(root){
'use strict';
const VM     =root.CinderVoiceModel={ready:false,state:'off',error:null,
 stats:{renders:0,seconds:0,ms:{plan:0,curves:0,decode:0,post:0},load:{}       ,ep:null       }};
const SR=24000,HOP=600,LATENT_D=640,LATENT_T=512,HARM=9;
const PAUSE_CHARS=' ,.!?;:—…';             // the tokens whose length is his pause, not a sound
const STOP_CHARS=',.!?;:—…';               // the pauses a man can breathe at (a word's gap is not one)
const CALIBRATE='Copy, standing by. Two minutes out, on the north side of the road.';
/* (2 Dec) The throats: where each model's three graphs are, and the line its natural pitch is read on (in its language) */
VM.models={
 en:{name:'en',dir:'',state:'off',ready:false,sessions:null,calibrate:CALIBRATE},
 ru:{name:'ru',dir:'ru/',state:'off',ready:false,sessions:null,calibrate:'П+онял, жд+у. Две мин+уты, на с+еверной сторон+е дор+оги.'},
 /* (7.322) Thorsten-Voice/Kokoro: the network taught German */
 de:{name:'de',dir:'de/',state:'off',ready:false,sessions:null,calibrate:'‹Ver·standen, ich warte. Zwo Min+uten, auf der Nord=seite der Straße.›'}
};

/* The moment's figures (EST unless said), shown on the whiteboard of the edition. */
const K     =VM.K={
 pitch:{effort:.45,arousal:5,held:.3},
 range:{loose:.35,held:.2},
 /* (7.322) each tune's haste: the men of a set (Kokoro's British men, its Spanish, Italian and Portuguese, and the one man
    each of kokoro-ru and Thorsten-Voice/Kokoro) make the same sounds in this share of the time Kokoro's American men take
    (geometric means, the men weighted as they are drawn; tools/voice/throat-pace.cjs, the plan's durations over 6 to 12
    lines in English and the throat's own language, 8 Dec). His speed is multiplied by it (VM.paceOf), so pace 1 is the
    same haste for every people, a set's men keep their spread about it, and his own pace, his English (VT.prosody) and
    his tongue's tune are on top. */
 pace:{loose:.2,held:.06,effort:.003,bases:{bm_daniel:1.083,bm_fable:1.083,bm_george:1.083,bm_lewis:1.083,dima:.936,
  em_alex:.863,im_nicola:.863,pm_alex:.863,thorsten:.906},
  /* (No drawl 7.343, decided 2026-12-11) every man a little quicker, in every throat and the phrase bank: the median
     man said a line's sounds at 4.95 syllables a second calm and 4.92 under fire (tools/voice/drawl.cjs), a calm
     reader's pace, slow for men with a fight on. A high voice's least pace is voice-live.js's (F.voice.paceFloor). */
  all:1.06},
 pauses:{loose:.5,held:.1},
 tilt:{effort:.2,arousal:1.5,from:500,to:4000},
 tremor:{hz:5.5,st:.6},
 rasp:{from:15,span:15,am:.45,jitter:.03,hoarse:.3},
 /* his tract over the voice's (above): the base voices' tracts as a share of an average man's, measured 2 Dec against
    Peterson and Barney's men (tools/voice/tract-lpc.py --hvd); dima carried across on the Russian sentences (.80 to .93 by
    which of Kokoro's men carries it). (7.322) Kokoro's Spanish, Italian and Portuguese men measured the same way 8 Dec
    (Kokoro's twelve again within .02 of the figures here); thorsten carried across on German sentences (.92 to 1.10).
    The ratio held to these bounds, past which the decoder is asked too much. */
 tract:{on:true,lo:.85,hi:1.25,bases:{am_adam:.974,am_echo:.904,am_eric:.952,am_fenrir:.857,am_liam:.990,am_michael:1.002,
  am_onyx:1.012,am_puck:.836,bm_daniel:1.015,bm_fable:.868,bm_george:.999,bm_lewis:.951,dima:.869,
  em_alex:1.015,im_nicola:1.072,pm_alex:.981,thorsten:.997}},  // dB of effort where it begins, dB to the full; the swing; the wander; a hoarse man's at rest
 breath:{group:3.5,want:.7,inhale:[.42,.14],release:.07,onset:.05,level:-27,breathy:9,winded:10},
 lead:{base:.2,perWord:.025,most:.5,urgent:.35},
 /* (In the hull 7.286) a drilled call said as quickly as the battle has it said, up to so many times his own pace (EST:
    quicker, the decoder smears his words) */
 fit:{most:1.6},
 /* (In the hull 7.286) his voice from so long before his first word to so long after his last (s, EST: the onset the
    decoder gives a first sound, and his last word's fall); the decoder's silence beyond them is its own */
 edge:[.04,.12],
 click:{level:-24},
 level:.22,                                        // the speech's level out, as the game levels every voice (radio-voice.js)
 ceiling:.89,                                      // its peaks held under -1 dB of full scale (limit)
 plans:24,                                         // lines whose plan is kept: it depends on the words and his prosody only
 maxPhonemes:510
};
const clamp=(v        ,a        ,b        )=>v<a?a:v>b?b:v;

/* ---- the little arithmetic -------------------------------------------------------------------------------------- */
/* torch.round: halves to the even neighbour, as the model was trained to lay its frames out */
function roundEven(x        ){const f=Math.floor(x),d=x-f;return d>.5?f+1:d<.5?f:(f%2===0?f:f+1);}
function hash(s        ){let n=2166136261;for(let i=0;i<s.length;i++){n^=s.charCodeAt(i);n=Math.imul(n,16777619);}return n>>>0;}
function rng(seed        ){let s=(seed>>>0)||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
/* the decoder's noise: Gaussian, from a seed, so a take repeats */
function gauss(n        ,seed        ){
 const r=rng(seed),o=new Float32Array(n);
 for(let i=0;i<n;i+=2){const u=Math.max(1e-12,r()),v=r(),m=Math.sqrt(-2*Math.log(u));o[i]=m*Math.cos(2*Math.PI*v);if(i+1<n)o[i+1]=m*Math.sin(2*Math.PI*v);}
 return o;
}
/* in place, radix 2; inv divides by n */
function fft(re              ,im              ,inv         ){
 const n=re.length;
 for(let i=1,j=0;i<n;i++){let bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;
  if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t;}}
 for(let len=2;len<=n;len<<=1){
  const h=len>>1,a=(inv?2:-2)*Math.PI/len;
  for(let k=0;k<h;k++){const wr=Math.cos(a*k),wi=Math.sin(a*k);
   for(let i=k;i<n;i+=len){const j=i+h,xr=re[j]*wr-im[j]*wi,xi=re[j]*wi+im[j]*wr;re[j]=re[i]-xr;im[j]=im[i]-xi;re[i]+=xr;im[i]+=xi;}}
 }
 if(inv)for(let i=0;i<n;i++){re[i]/=n;im[i]/=n;}
}
/* The voice brighter by slope dB an octave from 500 Hz up to 4.5 kHz and level above: a gain on every frequency,
   with no phase, so nothing in time moves. */
function tilt(y              ,slope        ){
 if(Math.abs(slope)<1e-3||y.length<32)return y;
 let n=1;while(n<y.length+SR/10)n<<=1;
 const re=new Float64Array(n),im=new Float64Array(n);re.set(y);
 fft(re,im,false);
 const T=K.tilt,top=Math.log2(T.to/T.from);
 for(let k=0;k<=n/2;k++){
  const f=k*SR/n,o=clamp(Math.log2(Math.max(f,1)/T.from),0,top),g=Math.pow(10,slope*o/20);
  re[k]*=g;im[k]*=g;if(k>0&&k<n/2){re[n-k]*=g;im[n-k]*=g;}
 }
 fft(re,im,true);
 const out=new Float32Array(y.length);for(let i=0;i<y.length;i++)out[i]=re[i];
 return out;
}
/* The level a listener calls the level he is talking at, as radio-voice.js's loudness reads it: the 20 ms blocks that
   are speech (over 2.2 times the quietest sixth's level), and the 70th percentile of those. */
function speechRms(y              ){
 const b=Math.round(.02*SR),k=Math.floor(y.length/b);if(k<1)return 1e-6;
 const L=new Float64Array(k);
 for(let i=0;i<k;i++){let s=0;for(let j=i*b;j<(i+1)*b;j++)s+=y[j]*y[j];L[i]=Math.sqrt(s/b);}
 L.sort();const floor=L[Math.floor(k*.15)],sp=Array.from(L).filter(v=>v>Math.max(floor*2.2,1e-5));
 return(sp.length?sp[Math.floor(sp.length*.7)]:L[k-1])+1e-9;
}
/* Peaks held under the ceiling without bending the wave: the gain each sample needs, the least of it over the next 2 ms
   (so it is down before the peak comes), smoothed over those 2 ms (no step to click), let back up over 50 ms. A soft
   clip bent the neural voice's sharper peaks into a rasp; this is a level change too quick to hear as one. */
function limit(y              ,ceil        ){
 const n=y.length,W=Math.round(.002*SR),rel=1-Math.exp(-1/(.05*SR)),need=new Float32Array(n);
 let any=false;for(let i=0;i<n;i++){const a=Math.abs(y[i]);need[i]=a>ceil?ceil/a:1;if(a>ceil)any=true;}
 if(!any)return y;
 const mn=new Float32Array(n),dq=new Int32Array(n);let h=0,t=0;
 for(let i=n-1;i>=0;i--){while(t>h&&need[dq[t-1]]>=need[i])t--;dq[t++]=i;while(dq[h]>i+W)h++;mn[i]=need[dq[h]];}
 let sum=0,g=1;const box=new Float32Array(n);
 for(let i=0;i<n;i++){sum+=mn[i];if(i>=W)sum-=mn[i-W];box[i]=sum/Math.min(i+1,W);}
 for(let i=0;i<n;i++){const want=Math.min(box[i],mn[i]);g=want<g?want:g+(want-g)*rel;y[i]*=g;}
 return y;
}
/* A two-pole resonance (a formant of the open tract), unity gain at rest. */
function resonate(x              ,f        ,bw        ){
 const r=Math.exp(-Math.PI*bw/SR),th=2*Math.PI*f/SR,a1=2*r*Math.cos(th),a2=-r*r,b0=1-a1-a2,y=new Float32Array(x.length);
 let y1=0,y2=0;for(let i=0;i<x.length;i++){const v=b0*x[i]+a1*y1+a2*y2;y2=y1;y1=v;y[i]=v;}
 return y;
}
/* An in-breath: the flow rises, holds and falls, and its noise (as flow^1.5) passes through a relaxed open tract,
   formants near 600, 1450 and 2500 Hz with wide bandwidths. Quick and hard in a winded man. RMS = level. */
function breath(r            ,seconds        ,level        ,hurry        ){
 const n=Math.max(16,Math.round(seconds*SR)),src=new Float32Array(n),N=gauss(n,(r()*4294967296)>>>0);
 const rise=.07*(1-.4*hurry),fall=.11*(1-.3*hurry),wob=3+2*r();
 for(let i=0;i<n;i++){const t=i/SR;let f=Math.min(1,t/rise)*Math.min(1,(seconds-t)/fall);
  f=clamp(f,0,1)*(1+.08*Math.sin(2*Math.PI*wob*t));src[i]=N[i]*Math.pow(Math.max(0,f),1.5);}
 const a=resonate(src,620+80*r(),320),b=resonate(src,1450+150*r(),420),c=resonate(src,2500+200*r(),500),d=resonate(src,5200,1800);
 const top=.12+.2*hurry,out=new Float32Array(n);let s=0;
 for(let i=0;i<n;i++){const v=a[i]+.55*b[i]+.3*c[i]+top*d[i];out[i]=v;s+=v*v;}
 const g=level/(Math.sqrt(s/n)+1e-9);for(let i=0;i<n;i++)out[i]*=g;
 return out;
}
/* The lips and tongue parting before the first word. */
function click(r            ,level        ){
 const n=Math.round(.006*SR),f=2200+1400*r(),sg=r()<.5?1:-1,out=new Float32Array(n);
 for(let i=0;i<n;i++){const t=i/SR;out[i]=Math.sin(2*Math.PI*f*t)*Math.exp(-t/.0012)*level*sg;}
 return out;
}

/* ---- his voice and his moment ----------------------------------------------------------------------------------- */
/* What the moment does to his voice: the knobs, from his voice, the moment and his natural pitch (Hz). */
VM.knobs=function(v     ,m     ,natural        ){
 m=m||{};
 const E=Math.max(0,+m.effort||0),A=clamp(+m.arousal||0,0,1),D=clamp(+m.breath||0,0,1),C=clamp(m.composure==null?.5:+m.composure,0,1);
 const st=12*Math.log2((v.hz||natural)/natural)+K.pitch.effort*E+K.pitch.arousal*A*(1-K.pitch.held*C);
 const h=clamp(+(v.rasp||0),0,1),sh=clamp((E-K.rasp.from)/K.rasp.span,0,1);
 return{
  st,
  range:(v.range||1)*(1+A*(K.range.loose*(1-C)-K.range.held*C)),
  speed:K.pace.all*(v.pace||1)*(1+A*(K.pace.loose*(1-C)-K.pace.held*C))*(1-K.pace.effort*E),
  pause:(v.pauses||1)*(1-A*(K.pauses.loose*(1-C)-K.pauses.held*C)),
  tilt:K.tilt.effort*E+K.tilt.arousal*A,
  tremor:K.tremor.st*A*A*(1-C),
  rasp:clamp(sh*(.6+.4*h)+K.rasp.hoarse*h*h,0,1),
  group:K.breath.group*(1-K.breath.want*D),
  effort:E,arousal:A,breath:D,composure:C
 };
};
/* Where he breathes: walking the line's tokens, at each pause he can breathe at, if the speech from his last breath
   to the next such pause would run past his breath group, he breathes here, and the pause is held open long enough to
   take it. pd: each token's frames (changed in place); returns [{token, frames}] of the in-breaths. */
VM.breaths=function(pd            ,ids                   ,kn     ,full         ){
 const stop=VM.stopIds,pause=VM.pauseIds,frame=HOP/SR,G=kn.group/frame,out       =[];
 const want=K.breath.inhale[0]-K.breath.inhale[1]*kn.breath;
 let since=full?0:.3*G;
 const T=pd.length;
 for(let i=0;i<T;i++){
  if(!stop.has(ids[i])){if(!pause.has(ids[i]))since+=pd[i];continue;}
  let ahead=0,j=i+1;for(;j<T&&!stop.has(ids[j]);j++)if(!pause.has(ids[j]))ahead+=pd[j];
  if(j>=T&&ahead<2)break;                          // the line's last stop, nothing after it: he has finished
  if(since+ahead>G&&since>0){
   const need=Math.ceil((want+K.breath.release+K.breath.onset)/frame);
   if(pd[i]<need)pd[i]=need;
   out.push({token:i,inhale:want});since=0;
  }
 }
 return out;
};
/* The style rows for a line of n phonemes: his timbre's half and his prosody's, each a blend of the base voices. */
function blend(list     ,n        ,from        ,to        ){
 const P=VM.packs,row=clamp(n-1,0,P.rows-1),out=new Float32Array(to-from);
 let tot=0;for(const e of list)tot+=e[1];
 for(const e of list){const v=P.index[e[0]];if(v==null)throw Error('no base voice '+e[0]);
  const base=(v*P.rows+row)*P.dims;for(let i=from;i<to;i++)out[i-from]+=P.data[base+i]*e[1]/tot;}
 return out;
}
VM.styleOf=function(voice     ,n        ){return{timbre:blend(voice.timbre,n,0,128),prosody:blend(voice.prosody,n,128,256)};};

/* ---- the three graphs ------------------------------------------------------------------------------------------- */
function T(type        ,data     ,dims          ){return new VM.ort.Tensor(type,data,dims);}
/* (2 Dec) One graph at a time, whichever throat's: onnxruntime's WebGPU backend runs one session at once, and a second
   throat's graphs made and warmed while the first's ran were refused ("Session mismatch": one line in nine in the page's
   battle, 2 Dec). Every run, and every graph made once the first throat is up, waits its turn here. */
let gate              =Promise.resolve();
function turn(f                  )              {const p=gate.then(f,f);gate=p.then(()=>{},()=>{});return p;}
/* The plan reads only the words and his prosody, not the moment, so a line he says again (COPY, ROGER, his callsign)
   is planned once. */
const PLANS=new Map            ();
async function plan(M     ,ids          ,prosody              ,key         ){
 if(key)key=M.name+'|'+key;
 if(key&&PLANS.has(key)){const p=PLANS.get(key);PLANS.delete(key);PLANS.set(key,p);return p;}
 const n=ids.length,ids64=new BigInt64Array(n);for(let i=0;i<n;i++)ids64[i]=BigInt(ids[i]);
 const o=await turn(()=>M.sessions.plan.run({input_ids:T('int64',ids64,[1,n]),style:T('float32',prosody,[1,128])}));
 const p={dur:o.dur.data                ,d:o.d.data                ,te:o.t_en.data                ,n};
 if(key){PLANS.set(key,p);while(PLANS.size>K.plans)PLANS.delete(PLANS.keys().next().value          );}
 return p;
}
/* Each token's frames at his pace, his pauses his own. */
function lengths(p     ,ids          ,kn     ){
 const pd=new Int32Array(p.n);
 for(let i=0;i<p.n;i++){let x=p.dur[i]/kn.speed;if(VM.pauseIds.has(ids[i]))x*=kn.pause;pd[i]=Math.max(1,roundEven(x));}
 return pd;
}
/* His tract (HIS TRACT): the same frames a times fewer for the decoder, taken from the ones the breaths have lengthened,
   rounded on the running total so every word keeps its place; none less than a frame. */
function shrink(pd0            ,a        ){
 const pd=new Int32Array(pd0.length);let c0=0,c=0;
 for(let i=0;i<pd0.length;i++){c0+=pd0[i];const to=Math.max(c+1,Math.round(c0/a));pd[i]=to-c;c=to;}
 return pd;
}
/* The plan's features laid out frame by frame: en [640 x F] for the curves, asr [512 x F] for the decoder. */
function layOut(p     ,pd            ){
 let F=0;for(const k of pd)F+=k;
 const idx=new Int32Array(F);let f=0;for(let i=0;i<pd.length;i++)for(let j=0;j<pd[i];j++)idx[f++]=i;
 const en=new Float32Array(LATENT_D*F),asr=new Float32Array(LATENT_T*F),n=p.n;
 for(let k=0;k<F;k++){const r=idx[k]*LATENT_D;for(let c=0;c<LATENT_D;c++)en[c*F+k]=p.d[r+c];}
 for(let c=0;c<LATENT_T;c++){const o=c*F,r=c*n;for(let k=0;k<F;k++)asr[o+k]=p.te[r+idx[k]];}
 return{F,en,asr};
}
async function curves(M     ,L     ,prosody              ){
 const o=await turn(()=>M.sessions.curves.run({en:T('float32',L.en,[1,LATENT_D,L.F]),style:T('float32',prosody,[1,128])}));
 return{F0:o.F0.data                ,N:o.N.data                };
}
/* The pitch curve his: its movement about the line's median scaled (range), his tremor, then all of it moved by st.
   Only voiced frames (over 40 Hz) are touched, as the model leaves the rest. */
VM.shapePitch=function(F0              ,kn     ,seed        ,ts         ){
 const v          =[];for(const f of F0)if(f>40)v.push(f);
 const out=new Float32Array(F0);if(!v.length)return out;
 v.sort((a,b)=>a-b);const med=v[(v.length-1)>>1],mul=Math.pow(2,kn.st/12),r=rng(seed^0x9e3779b9);
 let ph=r()*2*Math.PI,rate=K.tremor.hz;
 const dt=HOP/2/SR*(ts||1);                                         // a frame's time as heard (his tract: below)
 for(let i=0;i<out.length;i++){
  rate+=(K.tremor.hz*(.85+.3*r())-rate)*.05;ph+=2*Math.PI*rate*dt;
  const f=F0[i];if(!(f>40))continue;
  let g=med*Math.pow(Math.max(1,f)/med,kn.range);
  if(kn.tremor>0)g*=Math.pow(2,kn.tremor*Math.sin(ph)/12);
  if(kn.rasp>0)g*=1+K.rasp.jitter*kn.rasp*(2*r()-1);              // the rasp's wander, frame to frame
  out[i]=g*mul;
 }
 return out;
};
async function decode(M     ,L     ,F0              ,N              ,timbre              ,seed        ){
 const F=L.F,o=await turn(()=>M.sessions.decode.run({asr:T('float32',L.asr,[1,LATENT_T,F]),F0:T('float32',F0,[1,2*F]),N:T('float32',N,[1,2*F]),
  timbre:T('float32',timbre,[1,128]),noise:T('float32',gauss(F*HOP*HARM,seed),[1,F*HOP,HARM])}));
 return o.audio.data                ;
}
const now=()=>typeof performance!=='undefined'?performance.now():Date.now();
/* His tract over his voice's (above): 1 where he has none, or the voice is not measured. */
VM.tractOf=function(V     ){
 const T=K.tract;if(!T.on||!(V&&V.tract>0))return 1;
 let w=0,L=0;for(const [n,x] of V.timbre||[]){const b=T.bases[n];if(b>0){L+=x*b;w+=x;}}
 return w>0?clamp(V.tract/(L/w),T.lo,T.hi):1;
};
/* (7.322) His tune's own haste taken out (K.pace.bases): 1 for Kokoro's American men and a tune not measured. */
VM.paceOf=function(V     ){
 const B=K.pace.bases;let w=0,L=0;
 for(const [n,x] of V&&V.prosody||[])if(x>0){L+=x*Math.log(B[n]||1);w+=x;}
 return w>0?Math.exp(L/w):1;
};
/* Stretched a times longer: every frequency in it down by a (four-point Hermite between the samples). Squeezed (a < 1)
   every frequency goes up, so what would go past the top of the band is cleared first, or it would fold back down. */
function stretch(y              ,a        ){
 if(a<1)y=lowpass(y,.95*a);
 const n=Math.round(y.length*a),out=new Float32Array(n),last=y.length-1;
 for(let i=0;i<n;i++){
  const x=i/a,j=Math.floor(x),t=x-j;
  const y0=y[Math.max(0,j-1)],y1=y[Math.min(last,j)],y2=y[Math.min(last,j+1)],y3=y[Math.min(last,j+2)];
  const c1=.5*(y2-y0),c2=y0-2.5*y1+2*y2-.5*y3,c3=.5*(y3-y0)+1.5*(y1-y2);
  out[i]=((c3*t+c2)*t+c1)*t+y1;
 }
 return out;
}
/* Below fc (a share of the top of the band) and nothing much above: a windowed sinc, 31 taps (Blackman). */
function lowpass(y              ,fc        ){
 const N=15,h=new Float32Array(2*N+1);let sum=0;
 for(let k=-N;k<=N;k++){
  const w=.42+.5*Math.cos(Math.PI*k/N)+.08*Math.cos(2*Math.PI*k/N);
  h[k+N]=(k===0?fc:Math.sin(Math.PI*fc*k)/(Math.PI*k))*w;sum+=h[k+N];
 }
 const out=new Float32Array(y.length);
 for(let i=0;i<y.length;i++){let v=0;for(let k=-N;k<=N;k++){const j=i+k;if(j>=0&&j<y.length)v+=h[k+N]*y[j];}out[i]=v/sum;}
 return out;
}
/* The rasp's alternate cycles (above): the wave's level swung at half its pitch, the phase run along the pitch curve
   (F0 a value every HOP/2 samples), so the swing keeps time with the folds through every glide of the line. */
function rasp(y              ,F0              ,depth        ,seed        ){
 const half=HOP/2,d=K.rasp.am*depth,last=F0.length-1;let ph=rng(seed)()*2*Math.PI;
 for(let i=0;i<y.length;i++){
  const k=i/half,j=Math.min(last,Math.floor(k)),a=F0[j],b=F0[Math.min(last,j+1)];
  const f=a>40&&b>40?a+(b-a)*(k-j):a>40?a:b>40?b:0;if(!f)continue;
  ph+=Math.PI*f/SR;y[i]*=1-d*(.5-.5*Math.cos(ph));
 }
 return y;
}

/* His natural pitch: the median of his prosody's own curve over a fixed line (once for each prosody). */
const NATURAL=new Map               ();
VM.naturalHz=async function(voice     ,M      ){
 M=M||VM.models.en;
 const key=M.name+'|'+JSON.stringify(voice.prosody);
 if(NATURAL.has(key))return NATURAL.get(key) ;
 const G=root.CinderVoiceG2P,s=G.say(M.calibrate,{model:M.name}),st=VM.styleOf(voice,s.ps.length);
 const p=await plan(M,s.ids,st.prosody),L=layOut(p,lengths(p,s.ids,{speed:1,pause:1})),c=await curves(M,L,st.prosody);
 const v          =[];for(const f of c.F0)if(f>40)v.push(f);v.sort((a,b)=>a-b);
 const hz=v.length?v[(v.length-1)>>1]:110;NATURAL.set(key,hz);return hz;
};

/* ---- a line ----------------------------------------------------------------------------------------------------- */
/* Cut where a line is longer than the model takes (510 phonemes): at its sentences. */
function pieces(text        ,tongue      ,model         ){
 const G=root.CinderVoiceG2P,o={tongue,model},s=G.say(text,o);if(s.ps.length<=K.maxPhonemes)return[s];
 const out       =[];let cur='';
 for(const sen of text.split(/(?<=[.!?])\s+/)){
  const tryIt=cur?cur+' '+sen:sen;
  if(cur&&G.say(tryIt,o).ps.length>K.maxPhonemes){out.push(G.say(cur,o));cur=sen;}else cur=tryIt;
 }
 if(cur)out.push(G.say(cur,o));
 return out;
}
/* One line, said by this voice in this moment. opt: {seed (the take), breathe (an in-breath before it: he has been
   quiet a while), lead (false: none at all)}. Returns {audio (24 kHz, his speech at K.level), sr, words [{text, t0,
   t1}] (s), info}. */
VM.render=async function(text        ,voice     ,moment     ,opt     ){
 opt=opt||{};
 if(VM.letters)await VM.readWords(root.CinderVoiceG2P.unknown(text));
 const t0=now(),seed=(hash(String(text))^Math.imul((opt.seed|0)+1,2654435761)^hash(voice.key||''))>>>0,r=rng(seed);
 /* his throat: his tongue's model where it is ready (asked to load where not), else the first; in its base voices */
 const want=VM.models[voice.model]||VM.models.en,M=want.ready?want:(VM.loadModel(want.name),VM.models.en);
 const V=M.name!=='en'&&voice.models&&voice.models[M.name]?{...voice,...voice.models[M.name]}:voice;
 const natural=await VM.naturalHz(V,M),kn=VM.knobs(V,moment,natural),ms={plan:0,curves:0,decode:0,post:0},tr=VM.tractOf(V);
 kn.speed*=VM.paceOf(V);                                                    // (7.322) his tune's own haste out
 const parts                =[],words       =[],breaths       =[],voiced          =[];let at=0,F=0;
 const P=pieces(text,voice.tongue,M.name);
 /* (In the hull 7.286) opt.secs: how long the battle has his words take (a drilled call, crew-intercom.js secsOf). He
    says them that quickly, up to K.fit.most times his own pace and never slower than it. His own pace is measured
    first, from his first word's start to his last one's end, pauses and all; the plans are kept, so the loop below
    does not run them again. */
 if(opt.secs>0){
  let t=now(),fr=0;
  for(const s of P){
   if(!s.words.length)continue;
   const st=VM.styleOf(V,s.ps.length),pd=lengths(await plan(M,s.ids,st.prosody,JSON.stringify(V.prosody)+'|'+s.ps),s.ids,kn);
   for(let i=s.words[0].from;i<s.words[s.words.length-1].to;i++)fr+=pd[i];
  }
  kn.own=fr*HOP/SR;kn.fit=clamp(kn.own/opt.secs,1,K.fit.most);kn.speed*=kn.fit;ms.plan+=now()-t;
 }
 for(let pi=0;pi<P.length;pi++){
  const s=P[pi],st=VM.styleOf(V,s.ps.length);
  let t=now();const p=await plan(M,s.ids,st.prosody,JSON.stringify(V.prosody)+'|'+s.ps);ms.plan+=now()-t;
  const pd0=lengths(p,s.ids,kn),drawn=VM.breaths(pd0,s.ids,kn,opt.lead!==false&&opt.breathe!==false||pi>0);
  /* his tract: the decoder makes it tr times faster and tr times higher, and it is stretched back below */
  const pd=tr===1?pd0:shrink(pd0,tr);
  const L=layOut(p,pd);F+=L.F;
  t=now();const c=await curves(M,L,st.prosody);ms.curves+=now()-t;
  const F0=VM.shapePitch(c.F0,kn,seed+pi,tr);for(const f of F0)if(f>40)voiced.push(f);
  const F0d=tr===1?F0:F0.map((f        )=>f*tr);
  t=now();let a=await decode(M,L,F0d,c.N,st.timbre,seed+977*pi);ms.decode+=now()-t;
  t=now();
  if(kn.rasp>0)a=rasp(a,F0d,kn.rasp,seed+31*pi);
  if(tr!==1)a=stretch(a,tr);
  a=tilt(a,kn.tilt);
  const cum=new Int32Array(pd.length+1);for(let i=0;i<pd.length;i++)cum[i+1]=cum[i]+pd[i];
  const fh=HOP/SR*tr;                                                         // a frame's time as heard
  for(const w of s.words)words.push({text:w.text,t0:at+cum[w.from]*fh,t1:at+cum[w.to]*fh});
  /* late in the held pause: the breath ends just before the next word starts (onset), and never before the last one's
     release */
  for(const b of drawn)breaths.push({at:at+Math.max(cum[b.token]*fh+K.breath.release,cum[b.token+1]*fh-K.breath.onset-b.inhale),inhale:b.inhale});
  parts.push(a);at+=a.length/SR;ms.post+=now()-t;
 }
 let t=now();
 let speech              ;
 if(parts.length===1)speech=parts[0];else{speech=new Float32Array(Math.round(at*SR));let o=0;for(const a of parts){speech.set(a,o);o+=a.length;}}
 /* (In the hull 7.286) the decoder's silence before his first word and after his last, its start and end tokens', is
    its own and not his: a third of a second before every line (measured in the seat), which a keyed call heard after
    its switch's own lead, and every call after it on a crew's intercom later still. His voice is kept from K.edge[0]
    before his first word to K.edge[1] after his last; a line's in-breath and click still go before it (below). */
 if(words.length){
  const a=Math.max(0,Math.floor((words[0].t0-K.edge[0])*SR)),b=Math.min(speech.length,Math.ceil((words[words.length-1].t1+K.edge[1])*SR));
  if(b>a&&(a>0||b<speech.length)){
   const cut=a/SR;speech=speech.slice(a,b);
   for(const w of words){w.t0-=cut;w.t1-=cut;}
   for(const x of breaths)x.at-=cut;
  }
 }
 const g=K.level/speechRms(speech);for(let i=0;i<speech.length;i++)speech[i]*=g;
 /* the in-breaths in the pauses held for them */
 const B=K.breath,lvl=K.level*Math.pow(10,(B.level+B.breathy*(voice.breathy??.4)+B.winded*kn.breath+6*kn.arousal)/20);
 for(const b of breaths){const x=breath(r,b.inhale,lvl,kn.breath),o=Math.round(b.at*SR);for(let i=0;i<x.length&&o+i<speech.length;i++)speech[o+i]+=x[i];}
 /* before the first word: an in-breath after a silence, and his mouth's click now and then */
 const lead                =[];
 if(opt.lead!==false){
  if(opt.breathe!==false){
   const nw=String(text).split(/\s+/).length,L=K.lead,secs=Math.min(L.most,L.base+L.perWord*nw)*(1-L.urgent*kn.arousal)*(1-.3*kn.breath);
   lead.push(breath(r,secs,lvl,Math.max(kn.arousal,kn.breath)),new Float32Array(Math.round(SR*(.06+.06*r()))));
  }
  if(r()<(voice.click??.25))lead.push(click(r,K.level*Math.pow(10,K.click.level/20)),new Float32Array(Math.round(SR*.03)));
 }
 let n0=0;for(const x of lead)n0+=x.length;
 const audio=new Float32Array(n0+speech.length);let o=0;for(const x of lead){audio.set(x,o);o+=x.length;}audio.set(speech,o);
 const shift=n0/SR;for(const w of words){w.t0+=shift;w.t1+=shift;}
 limit(audio,K.ceiling);
 ms.post+=now()-t;
 const S=VM.stats;S.renders++;S.seconds+=audio.length/SR;for(const k in ms)(S.ms       )[k]+=(ms       )[k];
 voiced.sort((a,b)=>a-b);const q=(k        )=>voiced.length?Math.round(voiced[Math.floor(k*(voiced.length-1))]):0;
 return{audio,sr:SR,words,info:{ms,total:now()-t0,seconds:audio.length/SR,frames:F,natural,knobs:kn,model:M.name,tract:+tr.toFixed(3),f0:[q(.1),q(.5),q(.9)],lead:shift,breaths:breaths.length,breathAt:breaths.map(b=>+(b.at+shift).toFixed(3)),
  ps:P.map((s     )=>s.ps).join(' | ')}};
};

/* ---- loading ---------------------------------------------------------------------------------------------------- */
/* opt: {ort (onnxruntime-web), base (the assets' address, ending /), ep ('webgpu' or 'wasm' for the decoder; the
   other two graphs are small and run on the CPU's threads), threads, fetch (url -> Response, for the tests)} */
/* The letter network (voice-g2p.js): each new word read once, kept for the rest of the battle */
VM.readWords=async function(words          ){
 const N=VM.letters,G=root.CinderVoiceG2P;if(!N||!words.length)return;
 for(const w of words){
  const ids=new BigInt64Array([...w].map(c=>BigInt(Math.max(0,N.spec.letters.indexOf(c)))));
  const o=await N.session.run({letters:new VM.ort.Tensor('int64',ids,[1,ids.length])}),lp=o.logp;
  G.learnt.set(w,G.readNet(lp.data,lp.dims[1],lp.dims[2],N.spec.phonemes.join('')));
  VM.stats.read=(VM.stats.read|0)+1;
 }
};
VM.load=async function(opt     ){
 const ort=VM.ort=opt.ort,base=opt.base,get=opt.fetch||((u        )=>fetch(u)),L=VM.stats.load,t0=now();
 VM.state='loading';
 try{
  const json=async(f        )=>(await get(base+f)).json(),bytes=async(f        )=>new Uint8Array(await (await get(base+f)).arrayBuffer());
  const kokoro=await json('kokoro.json'),pv=await json('voices.json'),raw=await bytes('voices.bin');
  VM.vocab=kokoro.vocab;
  VM.pauseIds=new Set([...PAUSE_CHARS].map(c=>kokoro.vocab[c]).filter(x=>x!=null));
  VM.stopIds=new Set([...STOP_CHARS].map(c=>kokoro.vocab[c]).filter(x=>x!=null));
  /* the base voices: half floats to floats, once */
  const h=new Uint16Array(raw.buffer,raw.byteOffset,raw.byteLength>>1),data=new Float32Array(h.length);
  for(let i=0;i<h.length;i++){const x=h[i],s=x&0x8000?-1:1,e=(x>>10)&31,m=x&1023;
   data[i]=e===0?s*m*Math.pow(2,-24):e===31?(m?NaN:s*Infinity):s*(1+m/1024)*Math.pow(2,e-15);}
  VM.packs={data,rows:pv.rows,dims:pv.dims,names:pv.names,model:pv.model||{},index:Object.fromEntries(pv.names.map((n        ,i        )=>[n,i]))};
  root.CinderVoiceG2P.load(await json('lexicon.json'),kokoro.vocab);
  /* the British dictionaries, for the men taught their English British (voice-tongue.js); American if they will not load */
  try{root.CinderVoiceG2P.loadGB(await json('lexicon-gb.json'));}catch(e     ){VM.stats.gbError=String(e&&e.message||e);}
  L.assets=now()-t0;
  if(opt.threads)ort.env.wasm.numThreads=opt.threads;
  /* the runtime's threads sleep between lines instead of spinning for the next one: spinning held four of the
     processor's cores and halved the page's frame rate with nothing being said (headless Edge, 29 frames a second
     to 10) */
  const quiet={session:{intra_op:{allow_spinning:'0'},inter_op:{allow_spinning:'0'}}};
  const make=async(f        ,ep          )=>ort.InferenceSession.create(await bytes(f),{executionProviders:ep,graphOptimizationLevel:'all',extra:quiet});
  let t=now();
  VM.sessions={plan:await make('plan.onnx',['wasm']),curves:await make('curves.onnx',['wasm'])};
  L.small=now()-t;t=now();
  let ep=opt.ep||'wasm';
  if(ep==='webgpu'){try{VM.sessions.decode=await make('decode.onnx',['webgpu']);}catch(e     ){VM.stats.gpuError=String(e&&e.message||e);ep='wasm';}}
  if(!VM.sessions.decode)VM.sessions.decode=await make('decode.onnx',['wasm']);
  VM.stats.ep=ep;L.decoder=now()-t;t=now();
  Object.assign(VM.models.en,{sessions:VM.sessions,state:'ready',ready:true});VM._make=make;
  /* the letter network, for words no list has; the voice speaks without it (spelling them) if it will not load */
  try{VM.letters={spec:await json('g2pnet.json'),session:await make('g2pnet.onnx',['wasm'])};}catch(e     ){VM.stats.lettersError=String(e&&e.message||e);}
  L.letters=now()-t;t=now();
  /* the first line compiles the decoder's kernels: said once here, not in the battle */
  await VM.render('Radio check.',{key:'warm',timbre:[['am_michael',1]],prosody:[['am_michael',1]],hz:110},{},{lead:false});
  L.warm=now()-t;L.total=now()-t0;
  VM.ready=true;VM.state='ready';
 }catch(e     ){VM.state='failed';VM.error=String(e&&e.stack||e);throw e;}
 return VM;
};
/* (2 Dec) A throat other than the first: its graphs made the first time one of its men speaks (VM.render), its decoder
   where the first's runs, and one line said once to compile it; a line said while it loads is said by the first. */
VM.loadModel=function(name        ){
 const M=VM.models[name];if(!M||M.state!=='off'||!VM._make)return false;
 M.state='loading';const t0=now();
 M.loading=(async()=>{
  try{
   const make=(f        ,ep          )=>turn(()=>VM._make(M.dir+f,ep));
   const S     ={plan:await make('plan.onnx',['wasm']),curves:await make('curves.onnx',['wasm'])};
   if(VM.stats.ep==='webgpu'){try{S.decode=await make('decode.onnx',['webgpu']);}catch(e){}}
   if(!S.decode)S.decode=await make('decode.onnx',['wasm']);
   M.sessions=S;M.state='ready';M.ready=true;
   const P=VM.packs.names.filter((n        )=>(VM.packs.model||{})[n]===name);
   if(P.length)await VM.render(M.calibrate,{key:'warm-'+name,model:name,models:{[name]:{timbre:[[P[0],1]],prosody:[[P[0],1]]}},timbre:[['am_michael',1]],prosody:[['am_michael',1]],hz:110},{},{lead:false});
   VM.stats.load[name]=now()-t0;
  }catch(e     ){M.state='failed';M.ready=false;M.error=String(e&&e.message||e);VM.stats[name+'Error']=M.error;}
 })();
 return false;
};
VM._test={roundEven,rasp,tilt,limit,speechRms,breath,gauss,hash,lengths,layOut,K,shrink,stretch,lowpass};
if(typeof module!=='undefined'&&module.exports)module.exports=VM;
})(typeof globalThis!=='undefined'?globalThis:this);
