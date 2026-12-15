/* GENERATED from src/voice-bank.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Portable, offline speech. Full procedure clauses are preferred to isolated words.
   Unknown names still use the formant voice; no network speech service is involved.
   (Own throats 7.340) The clauses are said by the live voice's own network, Kokoro, in three of its British men
   (scripts/make-radio-assets.cjs), where they were Windows' David: the bank speaks until the live voice has loaded, and a
   man now sounds like the same kind of man before it and after. A man's atlas is picked by his id among the men's. */
(function(root){
'use strict';
const B     =root.CinderVoiceBank={ready:false,status:'loading',clips:null};
const tokens=(s     )=>String(s).toUpperCase().replace(/[’']/g,'').match(/[A-Z]+|\d|[.,!?;:]/g)||[];
const digits=['ZERO','ONE','TWO','THREE','FOUR','FIVE','SIX','SEVEN','EIGHT','NINER'];
B.tokens=(s     )=>tokens(s).map(t=>/^\d$/.test(t)?digits[+t]:t);
function index(m     ){
 B.entries=Object.keys(m.phrases).map(k=>({key:k,words:B.tokens(k),index:m.phrases[k]})).sort((a,b)=>b.words.length-a.words.length);
 B.byFirst=new Map();for(const e of B.entries){const k=e.words[0];if(!B.byFirst.has(k))B.byFirst.set(k,[]);B.byFirst.get(k).push(e);}
 B.ready=true;B.status='offline voices ready';return true;
}
/* Decoded at the atlases' own rate (16 kHz) where the page can: the clips are read at 16 kHz, and decoded at the audio
   context's 48 kHz the two voices took three times the memory (53 MB, 7.0.19) for samples a resampler had made up. */
B.load=function(ctx     ){
 if(B.promise)return B.promise;
 B.promise=(async()=>{
  const r=await fetch('assets/radio/manifest.json');if(!r.ok)throw Error('Voice manifest '+r.status);
  const m=await r.json();
  B.voices=await Promise.all(m.voices.map(async (v     )=>{
   const r=await fetch('assets/radio/'+v.file);if(!r.ok)throw Error('Voice atlas '+r.status);
   let dec=ctx;try{if(typeof OfflineAudioContext==='function')dec=new OfflineAudioContext(1,1,v.sourceRate||m.sampleRate||16000);}catch(e){dec=ctx;}
   const decoded=await dec.decodeAudioData(await r.arrayBuffer());
   return{...v,data:decoded.getChannelData(0),sampleRate:decoded.sampleRate};
  }));
  return index(m);
 })().catch(e=>{B.status='formant fallback';B.error=String(e);return false;});
 return B.promise;
};
/* Off the page (the sound worker, 7.0.19), where there is no audio context to decode with: the atlases read as the
   16-bit PCM make-radio-assets.cjs writes them, kept as it is (a gain of 1/32768 on each sample read), the same samples
   a 16 kHz decode gives. Only the voices of the sexes asked for: a soldier is a man, and the other atlas is 6.6 MB. */
function pcm16(buf     ){
 const v=new DataView(buf);let off=12;
 while(off+8<=v.byteLength){const id=String.fromCharCode(v.getUint8(off),v.getUint8(off+1),v.getUint8(off+2),v.getUint8(off+3)),n=v.getUint32(off+4,true);
  if(id==='data')return new Int16Array(buf.slice(off+8,off+8+n-(n%2)));off+=8+n+(n%2);}
 throw Error('Voice atlas has no PCM');
}
B.loadPCM=function(base     ,sexes     ){
 if(B.promise)return B.promise;
 const want=sexes||['male'];
 B.promise=(async()=>{
  const r=await fetch(base+'manifest.json');if(!r.ok)throw Error('Voice manifest '+r.status);
  const m=await r.json();
  const asked=m.voices.filter((v     )=>want.includes(v.sex));            // an atlas with no sex given: all of them
  B.voices=await Promise.all((asked.length?asked:m.voices).map(async (v     )=>{
   const r=await fetch(base+v.file);if(!r.ok)throw Error('Voice atlas '+r.status);
   return{...v,data:pcm16(await r.arrayBuffer()),gain:1/32768,sampleRate:v.sourceRate||m.sampleRate||16000};
  }));
  return index(m);
 })().catch(e=>{B.status='formant fallback';B.error=String(e);return false;});
 return B.promise;
};
/* opt.times, an array, is given each word's start and end (seconds) as the line comes out, a word of a phrase by its
   share of the phrase's letters: the caption makes out a word while it is said, not where its letters fall. */
B.render=function(text     ,opt     ,fallback     ){
 /* By the speaker's sex from the manifest (a soldier is a man), then by his id: by the id alone half the soldiers spoke as Zira. */
 const sr=opt.sampleRate||16000,own=B.voices.filter((v     )=>v.sex===(opt.sex||'male')),pool=own.length?own:B.voices,voice=pool[root.CinderRadioVoice.hash(opt.id||'default')%pool.length];
 const words=B.tokens(text),parts=[],times=Array.isArray(opt.times)?opt.times:null,g=voice.gain||1;let count=0;
 for(let i=0;i<words.length;){
  let data,said=null;
  if(/^[.,!?;:]$/.test(words[i])){data=new Float32Array(Math.round(sr*(words[i]===','?.10:.18)));i++;}
  else{
   const e=(B.byFirst.get(words[i])||[]).find((e     )=>e.words.every((w     ,k     )=>words[i+k]===w));
   if(e){
    const [start,end]=voice.ranges[e.index];
    const rate=1+(opt.stress||0)*.07;
    const n=Math.max(1,Math.round((end-start)/voice.sourceRate*sr/rate));data=new Float32Array(n);
    for(let j=0;j<n;j++){const p=(start/voice.sourceRate+j/sr*rate)*voice.sampleRate,k=Math.floor(p),f=p-k;data[j]=((voice.data[k]||0)*(1-f)+(voice.data[k+1]||0)*f)*g;}
    said=e.words;i+=e.words.length;
   }else{said=[words[i]];data=fallback(words[i++],{...opt,formantOnly:true,times:null});}
  }
  if(times&&said){const n=said.reduce((a     ,w     )=>a+w.length,0)||1;let at=count;
   for(const w of said){const d=data.length*w.length/n;times.push({text:w,t0:at/sr,t1:(at+d)/sr});at+=d;}}
  parts.push(data);count+=data.length;
  const gap=new Float32Array(Math.round(sr*.025));parts.push(gap);count+=gap.length;
 }
 const out=new Float32Array(count);let at=0;for(const p of parts){out.set(p,at);at+=p.length;}
 return out;
};
})(typeof globalThis!=='undefined'?globalThis:this);
