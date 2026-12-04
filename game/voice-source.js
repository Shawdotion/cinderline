/* GENERATED from src/voice-source.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Out loud 7.0.15 — the voice a man speaks with in the world, at the effort he speaks at.

   The radio voice (radio-voice.js) was built to be heard through a handset: four resonators driven by a pulse of one
   fixed shape, then cut to 300-3400 Hz by the radio, which hides what the source lacks. In the street there is no radio
   to hide it, and a shout is not a calm voice turned up: the vocal folds close harder and sooner, so the top of the
   spectrum rises against the bottom; the pitch climbs; the jaw opens and lifts the first formant; the vowels stretch
   while the consonants hardly do. This is that voice.

   It is not the default (7.0.19): heard in the game, men speaking in it sounded worse to the player than the phrase
   bank's recorded voice, so the world speaks with that (voices-out.js), and CinderVoicesOut.source = 'lf' chooses this.

     THE SOURCE  Fant's LF model of the derivative of the flow through the glottis, shaped by one number, Rd (Fant
                 1995): about 1.2 for a man talking, 0.6 for a shout (a short, hard closing, so more of the top), and
                 above 2.5 a whisper, where the folds stop and only breath is left. Each sample is the flow's change over
                 that sample, read from a table of the flow, so the sharp corner where the folds shut does not fold back
                 into the band as a hiss at 24 kHz.
     THE TRACT   six formants in cascade (the radio voice's four targets, the fifth and sixth above them by the man's
                 tract length), its nasal zero, and the friction of S, SH and the bursts in a parallel branch of its
                 own, as Klatt's synthesiser has it. Aspiration enters at the glottis and goes through the tract.
     EFFORT      e dB over a normal voice (62 dB at a metre; raised 68, loud 75, shouted 82: cqb-contract.js):
                 Rd from 1.2 down to 0.6 over 20 dB; f0 up 0.45 semitone a dB [EST, verify]; F1 up 3.5 Hz a dB [EST];
                 the vowels up to a fifth longer and the consonants half that (Pickett 1956), so the consonants' share
                 of the line falls; and from 14 dB up alternate periods long and short, the roughness of a voice pushed
                 past what it does easily (gunaudio.js's scream does the same, harder).
     THE BODY    who he is: pitch, tract length, rate, roughness, breath (radio-voice.js voiceFor, by his id), until
                 Short of breath gives each man his own from his body. opt.body overrides any of them.

   The words and their timing are the radio voice's own (phonemes' rules, buildFrames), built a word at a time so the
   caption knows when each word is said, with the drill's words its dictionary lacks added here: a man says STACKED,
   not what the spelling rules make of it. Nothing here touches the battle; it is loaded in the page, in the sound
   worker (sound-worker.js) and by the tests, and renders the same samples in each for the same line and seed. */
(function(root){
'use strict';
if(!root.CinderGunAudio&&typeof require==='function'&&typeof module!=='undefined'){try{require('./gunaudio.js');}catch(e){}}
if(!root.CinderRadioVoice&&typeof require==='function'&&typeof module!=='undefined'){try{require('./radio-voice.js');}catch(e){}}
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2;
const RV=()=>root.CinderRadioVoice;
const SR=24000;
const EFFORT     ={normal:0,raised:6,loud:13,shouted:20};                // dB over a normal voice (cqb-contract.js levels)
/* rd: Rd normal and shouted, and a whisper's; st: semitones of f0 a dB; f1: Hz of F1 a dB; vowel, cons: how much longer
   at 20 dB; rough: where the alternate periods begin and how far they take to come in (dB); f5, f6, bw: the fifth and sixth
   formants at the standard tract and the fourth to sixth's bandwidths (Hz, after Klatt's defaults). The levels of the
   parts were set by measuring them against the vowel, as a line comes out (EST): an S 12 dB under its vowel, SH 13, a T or
   K's burst and aspiration 13-14, an F 27, an H 16; and a man's line by day with 3% of its energy above 1 kHz, a shout 12%
   (an alpha ratio of about -15 dB rising to -9, inside the published spread for normal and shouted voices). lips: the lift
   a pulse table cannot carry past the sixth formant, a part of the first difference. */
const FX={rd:[1.2,.6],rdWhisper:2.7,st:.45,f1:3.5,vowel:.2,cons:.1,roughFrom:14,roughSpan:10,
 f5:4400,f6:5300,bw:[250,300,500],aspBreath:.07,fric:.12,asp:.6,lips:.8,target:.2};

/* ---- the words a drill uses that the radio voice's dictionary does not have -------------------------------------- */
const EXTRA     ={
 stacked:'S T AE K T',short:'SH AO R T',room:'R UW M',door:'D AO R',hallway:'HH AO L W EY',come:'K AH M',
 through:'TH R UW',frag:'F R AE G',bang:'B AE NG',grenade:'G R AX N EY D',status:'S T AE T AX S',last:'L AE S T',
 reloading:'R IY L OW D IH NG',gun:'G AH N',police:'P AX L IY S',hands:'HH AE N D Z',your:'Y AO R',whos:'HH UW Z',
 there:'DH EH R',theyre:'DH EH R',im:'AY M',armed:'AA R M D',ive:'AY V',called:'K AO L D',help:'HH EH L P',
 oclock:'AX K L AA K',machine:'M AX SH IY N',sniper:'S N AY P ER',wall:'W AO L',tree:'T R IY',sandbags:'S AE N D B AE G Z',
 fence:'F EH N S',wreck:'R EH K',twelve:'T W EH L V',eleven:'IH L EH V AX N',shooting:'SH UW T IH NG',us:'AH S',
 firing:'F AY ER IH NG',twenty:'T W EH N T IY',thirty:'TH ER T IY',forty:'F AO R T IY',fifty:'F IH F T IY',
 sixty:'S IH K S T IY',seventy:'S EH V AX N T IY',eighty:'EY T IY',ninety:'N AY N T IY',antitank:'AE N T IY T AE NG K',
 front:'F R AH N T',rear:'R IH R',quiet:'K W AY AX T',wait:'W EY T',stop:'S T AA P',drop:'D R AA P',it:'IH T',
 get:'G EH T',back:'B AE K',out:'AW T',coming:'K AH M IH NG',first:'F ER S T',second:'S EH K AX N D',
 by:'B AY',wire:'W AY ER',hit:'HH IH T',reload:'R IY L OW D',cover:'K AH V ER',covering:'K AH V ER IH NG',
 changing:'CH EY N JH IH NG',mag:'M AE G',magazine:'M AE G AX Z IY N',enemy:'EH N AX M IY',vehicle:'V IY HH IH K AX L'
};
function wordPhones(w     ){
 const key=String(w).toLowerCase().replace(/[^a-z0-9]/g,'');
 if(EXTRA[key])return EXTRA[key].split(' ');
 return RV().wordPhones(w);
}
/* A line as words, each with its phones (stress marked as the radio voice marks it: the first vowel of a word, more on
   a word in capitals) and the pause after it. */
function wordsOf(text     ){
 const PH=RV().PH,out=[];
 const tokens=String(text).split(/(\s+|[,.;:!?—-]+)/).filter(t=>t&&!/^\s+$/.test(t));
 for(const token of tokens){
  if(/^[,.;:!?—-]+$/.test(token)){if(out.length)out[out.length-1].after=Math.max(out[out.length-1].after,/[.!?]/.test(token)?1:.5);continue;}
  const phones=wordPhones(token).filter((p     )=>PH[p]);
  if(!phones.length)continue;
  const emphatic=/^[A-Z0-9']{2,}$/.test(token);
  out.push({text:token,phones,emphatic,after:emphatic?.28:.14});
 }
 return out;
}

/* ---- the source and the tract's resonator: Fant's LF pulse from Rd and Klatt's resonator, now in gunaudio.js (The cry,
   7.30.1) beside the scream that is driven by them; the same functions, moved unchanged. ---- */
const GA=root.CinderGunAudio.dsp,lfTable=GA.lfTable,flowAt=GA.flowAt,resonator=GA.resonator;

/* ---- the tract ----------------------------------------------------------------------------------------------------- */
function antiresonator(){
 return{b0:1,b1:0,b2:0,x1:0,x2:0,
  set(f     ,bw     ,sr     ){const r=Math.exp(-Math.PI*bw/sr),th=TAU*Math.min(f,sr*.46)/sr,a1=2*r*Math.cos(th),a2=-r*r;this.b0=1/(1-a1-a2);this.b1=-a1*this.b0;this.b2=-a2*this.b0;},
  run(x     ){const y=this.b0*x+this.b1*this.x1+this.b2*this.x2;this.x2=this.x1;this.x1=x;return y;}};
}
/* The friction's own band: a band-pass of unit gain at its centre (RBJ), so a phone's noise amplitude in the radio
   voice's table is the level the friction has, whatever its centre and width. */
function bandpass(){
 return{b0:0,b2:0,a1:0,a2:0,x1:0,x2:0,y1:0,y2:0,
  set(f     ,bw     ,sr     ){const w=TAU*Math.min(f,sr*.46)/sr,al=Math.sin(w)/(2*Math.max(.3,f/bw)),a0=1+al;this.b0=al/a0;this.b2=-al/a0;this.a1=-2*Math.cos(w)/a0;this.a2=(1-al)/a0;},
  run(x     ){const y=this.b0*x+this.b2*this.x2-this.a1*this.y1-this.a2*this.y2;this.x2=this.x1;this.x1=x;this.y2=this.y1;this.y1=y;return y;}};
}
function mulberry32(a     ){a|=0;return function(){a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}

/* e dB over normal from a name or a number; a whisper is its own thing. */
function effortOf(opt     ){
 const e=opt.effort;
 if(e==='whisper')return{e:-12,whisper:true};
 const v=typeof e==='number'?e:EFFORT[e]!=null?EFFORT[e]:6;
 return{e:clamp(v,-6,26),whisper:false};
}
/* Who is speaking: the radio voice's man by his id, and whatever the body says over it. */
function bodyOf(opt     ){
 const v=Object.assign({},RV().voiceFor(opt.id||'default',opt),opt.body||{});
 if(opt.body&&opt.body.f0)v.f0=opt.body.f0;
 return v;
}

/* ---- the plan of a line: its frames and when each word is said --------------------------------------------------- */
/* Each word's phones go through the radio voice's buildFrames with its stress raised where effort stretches it (the
   stress field lengthens a phone by a quarter of itself: 0.8 of it is a fifth). The consonants' share is counted from
   the frames: a frame of a vowel against a frame of anything spoken that is not. */
function plan(text     ,opt     ){
 opt=opt||{};
 const V=RV(),PH=V.PH,ef=effortOf(opt),voice=bodyOf(opt);
 const k=clamp(ef.e/20,0,1.3);
 const words=wordsOf(text),frames=[],times=[];
 let vowel=0,cons=0;
 for(const w of words){
  const items=w.phones.map((p     ,i     )=>{
   const vow=PH[p].type==='vowel';
   const s=vow&&i===w.phones.findIndex((q     )=>PH[q].type==='vowel')?(w.emphatic?1:.6):0;
   return{phone:p,stress:s+(vow?FX.vowel:FX.cons)*k/.25,emphatic:w.emphatic};
  });
  const n0=frames.length;
  const f=V.buildFrames(items,voice,{rate:opt.rate||1});
  for(const fr of f){frames.push(fr);if(fr.silent&&!fr.voice)continue;if(fr.voice>=1)vowel++;else cons++;}
  times.push({text:w.text,t0:n0*.005,t1:frames.length*.005});
  const gap=V.buildFrames([{phone:'_',stress:0,pause:w.after}],voice,{rate:opt.rate||1});
  for(const fr of gap)frames.push(fr);
 }
 while(frames.length&&frames[frames.length-1].silent)frames.pop();
 return{frames,words:times,voice,effort:ef.e,whisper:ef.whisper,vowel,consonant:cons,cv:vowel?cons/vowel:0,seconds:frames.length*.005};
}

/* ---- the render ---------------------------------------------------------------------------------------------------- */
function render(text     ,opt     ){
 opt=opt||{};
 const P=opt.plan||plan(text,opt);
 const sr=opt.sampleRate||SR,frames=P.frames,voice=P.voice;
 if(!frames.length)return new Float32Array(0);
 const perFrame=Math.round(.005*sr),n=frames.length*perFrame,out=new Float32Array(n);
 const rnd=mulberry32(RV().hash(text)+(opt.seed|0)*7919);
 const e=P.effort,whisper=P.whisper,k=clamp(e/20,0,1.3);
 const R     =[0,1,2,3,4,5].map(resonator),nasal=antiresonator(),fr1=bandpass(),fr2=bandpass();
 const rd0=whisper?FX.rdWhisper:clamp(FX.rd[0]+(FX.rd[1]-FX.rd[0])*k,.45,2.7);
 const f0Base=voice.f0*Math.pow(2,FX.st*Math.max(0,e)/12);
 const rough=clamp((e-FX.roughFrom)/FX.roughSpan,0,1)*.22+voice.rough*.05;
 let ph=0,per=sr/f0Base,amp=1,flip=1,s=0;
 let T=lfTable(rd0);
 const fricK=FX.fric*(1+.25*k),asp0=whisper?.3:FX.aspBreath*voice.breath*(1.4-k*.6);
 for(let fi=0;fi<frames.length;fi++){
  const fr=frames[fi],u=fi/frames.length;
  /* the phrase's pitch as the radio voice has it: high at the start and falling, a hard fall at the end, a wander */
  const decl=1.13-u*.3,term=u>.86?1-(u-.86)*1.1:1;
  const f0=f0Base*decl*term*(1+voice.range*.06*Math.sin(u*9.1));
  /* the end of a phrase relaxes: the folds close less hard */
  const rd=whisper?FX.rdWhisper:rd0+(u>.86?(u-.86)*2:0);
  if(Math.abs(rd-T.Rd)>.02)T=lfTable(rd);
  const sc=voice.scale;
  for(let i=0;i<4;i++){
   let f=(fr.f[i]||3300)*sc;if(i===0)f+=FX.f1*Math.max(0,e);
   R[i].set(f,(fr.bw&&fr.bw[i])||(i?150:90),sr);
  }
  R[4].set(FX.f5*sc,FX.bw[1],sr);R[5].set(FX.f6*sc,FX.bw[2],sr);
  if(fr.zero)nasal.set(fr.zero*sc,300,sr);
  if(fr.fric){fr1.set(fr.fric.centre,fr.fric.centre/Math.max(.3,fr.fric.q),sr);fr2.set(Math.min(sr*.42,fr.fric.centre*1.6),fr.fric.centre,sr);}
  const voiced=fr.voice>0&&!whisper;
  for(let j=0;j<perFrame;j++,s++){
   let src=0;
   if(voiced){
    const d=1/per;let p1=ph+d;
    if(p1>=1){
     /* a new period: its length and strength (jitter, shimmer), and near the top of the voice one long and quiet, the
        next short and strong */
     p1-=1;flip=-flip;
     per=sr/Math.max(50,f0*(1+(rnd()*2-1)*voice.rough*.02))*(flip>0?1:1+rough*.5);
     amp=(1+(rnd()*2-1)*voice.rough*.2)*(flip>0?1:1-rough*.7);
     src=(flowAt(T,1)-flowAt(T,ph)+flowAt(T,p1)-flowAt(T,0))/d;
    }else src=(flowAt(T,p1)-flowAt(T,ph))/d;
    ph=p1;src*=amp*fr.voice;
   }
   /* breath at the glottis, more of it in a breathy voice, all of it in a whisper; and the aspiration of a stop */
   const nz=rnd()*2-1,asp=(fr.asp||0)+(whisper?asp0*(fr.voice||0):voiced?asp0*fr.voice*(.5+.5*Math.max(0,src)):0);
   let v=src+nz*asp*FX.asp;
   if(fr.zero)v=nasal.run(v);
   for(let i=0;i<6;i++)v=R[i].run(v);
   let y=v;
   if(fr.fric){const z=(rnd()*2-1)*fr.fric.amp;y+=(fr1.run(z)+fr2.run(z)*.5)*fricK;}
   out[s]=y;
  }
 }
 /* the lips: the lift of the top a pulse table does not carry above the sixth formant (FX.lips of the first difference) */
 for(let i=out.length-1;i>0;i--)out[i]=out[i]-out[i-1]*FX.lips;
 return level(out,sr,opt.target||FX.target);
}
/* Loudness by the loud part of the line, as radio-voice.js levels a transmission: the seventieth percentile of the 20
   ms blocks that are speaking, set to the target, and anything that pushes past .8 bent under one. */
function level(b     ,sr     ,target     ){
 const block=Math.max(32,Math.round(sr*.02)),lv=[];
 for(let i=0;i+block<=b.length;i+=block){let s=0;for(let j=0;j<block;j++){const v=b[i+j];s+=v*v;}lv.push(Math.sqrt(s/block));}
 if(!lv.length)return b;
 const sorted=lv.slice().sort((x,y)=>x-y),floor=sorted[Math.floor(sorted.length*.15)]||0;
 const speak=lv.filter(v=>v>Math.max(floor*2.2,1e-6)).sort((x,y)=>x-y);
 const L=speak.length?speak[Math.floor(speak.length*.7)]:sorted[sorted.length-1];
 if(!(L>1e-7))return b;
 const g=Math.min(400,target/L);
 for(let i=0;i<b.length;i++){const v=b[i]*g,a=Math.abs(v);b[i]=a>.8?Math.sign(v)*(.8+.2*Math.tanh((a-.8)/.2)):v;}
 return b;
}

const API={render,plan,wordsOf,lfTable,EFFORT,FX,EXTRA,SR,effortOf};
root.CinderVoiceSource=API;

/* ---- in the sound worker (sound-worker.js loads this after the radio voice and the phrase bank): a line asked for is
   rendered here, in this voice or in the old one (the phrase bank where it has the words, the formant voice where not;
   7.0.19's default). On the page the old one was rendered on the main thread in the step it was said, 0.5-3 ms a line
   in a house assault (7.0.18).
   The bank is read here from its atlases the first time it is wanted (voice-bank.js loadPCM), and each word's time
   comes back with the line, so the caption follows the words as they are said. ---- */
const inWorker=typeof importScripts==='function'&&typeof document==='undefined';
if(inWorker&&typeof root.onmessage==='function'){
 const base=root.onmessage;
 let bank     =null;
 const old     =(j     )=>{
  const B=root.CinderVoiceBank;
  if(!bank&&B&&B.loadPCM&&j.bank)bank=B.loadPCM(j.bank);
  return(bank||Promise.resolve(false)).then(()=>{
   const t0=Date.now(),times       =[],data       =RV().renderSpeech(j.text,Object.assign({},j.opt,{times}));
   const T=new Float32Array(times.length*2);times.forEach((w,i)=>{T[2*i]=w.t0;T[2*i+1]=w.t1;});
   return{out:[data,T],ms:Date.now()-t0};
  });
 };
 root.onmessage=function(e){
  const d=e.data;
  if(!d||!d.job||d.job.kind!=='speech')return base.call(this,e);
  const j=d.job,fail=(err     )=>root.postMessage({id:d.id,error:String(err)});
  const done=(r     )=>root.postMessage({id:d.id,out:r.out,ms:r.ms},r.out.map((a     )=>a.buffer));
  try{
   if(j.source==='old')old(j).then(done,fail);
   else{const t0=Date.now(),data=render(j.text,j.opt);done({out:[data],ms:Date.now()-t0});}
  }catch(err){fail(err);}
 };
}
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof self!=='undefined'&&typeof window==='undefined'?self:typeof window!=='undefined'?window:globalThis);
