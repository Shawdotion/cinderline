/* On camera 7.241: shapes and directions. A camera's capsule is linear under its overload point and held under its
   ceiling over it; its level gives a quiet sound all its gain; one AK-74 shot at 2 m on the open field (the game's own
   report and field, through the chain sample by sample) comes out with most of its energy late, where in the air most of
   it is in the bang; the level falls at once at the bang and climbs back no faster than its rate; a camera hears a voice
   at its own decibels, the place beside it at its ratio, and nothing of the ear's; the player chooses it.
   node tests/test-camera-7241.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const G=CinderGunAudio,C=G.CAM;
globalThis.window=globalThis;
globalThis.document={readyState:'complete',querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},createElement:()=>({})};
Object.assign(globalThis,{playSound(){},enableAudio(){},updateVehicleAudio(){},audio:null,audioOn:true,W:1280,H:800,rotation:0,
 shotKey:(type,p)=>G.PRESETS[p.soundKey]?p.soundKey:'m4a1_556'});
for(const f of ['soundscape.js','sound-worker.js','sound-tap.js'])require(base+f);
const SS=CinderSoundscape;
let pass=0;const ok=(name,fn)=>{fn();pass++;console.log('ok  ',name);};
const sr=48000,dB=v=>20*Math.log10(v);
const capsule=x=>x>=0?C.ceil*Math.tanh(x/C.ceil):C.ceil*C.neg*Math.tanh(x/(C.ceil*C.neg));

ok('the capsule is linear under its overload point and held under its ceiling over it',()=>{
 /* read as a WaveShaper reads its curve: between its points, on the straight line */
 const cv=G.capsuleCurve(),at=x=>{const p=Math.min(cv.length-1,Math.max(0,(x/C.span+1)/2*(cv.length-1))),i=Math.min(cv.length-2,Math.floor(p));return cv[i]+(cv[i+1]-cv[i])*(p-i);};
 assert.ok(Math.abs(at(.01)/.01-1)<.01,'0.01 gives '+at(.01));
 assert.ok(at(56)<=C.ceil+1e-6&&at(56)>C.ceil-.01,'155 dB (56 times) gives '+at(56));
 assert.ok(at(-56)>=-C.ceil*C.neg-1e-6,'the rarefaction is held lower: '+at(-56));
});

ok('the level gives a quiet sound all its gain, a straight line through',()=>{
 const L=new G.CameraLevel(C,sr),n=sr,I=[new Float32Array(n)],O=[new Float32Array(n)];
 for(let i=0;i<n;i++)I[0][i]=1e-3*Math.sin(2*Math.PI*1000*i/sr);
 L.run(I,O,n);let pk=0;for(let i=n-4800;i<n;i++)pk=Math.max(pk,Math.abs(O[0][i]));
 const out=dB(pk*C.adc);
 assert.ok(Math.abs(out-(-60+C.alc.max))<.6,'a tone 60 dB under the overload point comes out at '+out.toFixed(2)+' dBFS');
});

/* the test bed: one AK-74 shot at 2 m (155 dB) on the open field, its own report and the field's answer at its ratio */
const shot=G.renderShot('g_ak74',{sampleRate:sr,seed:1,variation:0}),ir=G.renderIR('open',{sampleRate:sr,seed:1});
let bp=0;for(const v of shot)bp=Math.max(bp,Math.abs(v));
const A=Math.pow(10,(155-C.aop)/20)/bp,k=A*G.reverberant('open',2,null)/Math.sqrt(G.irBandGain(ir,sr));
const n=Math.round(1.6*sr),t0=Math.round(.1*sr),x=new Float32Array(n),head=shot.subarray(0,Math.round(.08*sr));
for(let i=0;i<shot.length;i++)x[t0+i]+=A*shot[i];
for(let i=0;i<head.length;i++){const h=head[i]*k;if(!h)continue;for(let j=0;j<ir.length&&t0+i+j<n;j++)x[t0+i+j]+=h*ir[j];}
const Lv=new G.CameraLevel(C,sr),out=new Float32Array(n),gain=[],B=48;
for(let i=0;i<n;i+=B){const m=Math.min(B,n-i),O=[new Float32Array(m)];const I=[Float32Array.from(x.subarray(i,i+m),capsule)];Lv.run(I,O,m);
 for(let j=0;j<m;j++){const v=O[0][j]*C.adc;out[i+j]=v>1?1:v<-1?-1:v;}gain.push(Lv.g);}
const late=(a,ms)=>{let e=0,l=0;for(let i=t0;i<a.length;i++){const v=a[i]*a[i];e+=v;if(i>t0+ms*sr/1000)l+=v;}return 10*Math.log10(l/e);};

ok('an AK-74 shot at 2 m: in the air the bang holds the energy, on the camera the late part does',()=>{
 const air=late(x,50),cam=late(out,50);
 assert.ok(air<-6,'in the air '+air.toFixed(1)+' dB comes after 50 ms');
 assert.ok(cam>-3,'on the camera '+cam.toFixed(1)+' dB comes after 50 ms (more than half)');
 assert.ok(cam-air>8,'the camera lifts the late share by '+(cam-air).toFixed(1)+' dB');
});

ok('the level falls at once at the bang and climbs back at its own rate, to its ceiling',()=>{
 const i0=Math.round(.1*sr/B),i10=Math.round(.11*sr/B);
 assert.ok(gain[i10]<0,'10 ms after the bang the gain is '+gain[i10].toFixed(1)+' dB');
 const rate=.9*(C.alc.max-C.alc.min)/C.alc.decay*B/sr;let most=0;
 for(let i=i0+1;i<gain.length;i++)most=Math.max(most,gain[i]-gain[i-1]);
 assert.ok(most<=rate+1e-9,'its fastest climb '+most.toFixed(3)+' dB a block, its rate '+rate.toFixed(3));
 assert.equal(gain[gain.length-1],C.alc.max,'and it is all given back 1.5 s after');
});

ok('a camera hears a voice at its own decibels, the place at its ratio, nothing of the ear',()=>{
 assert.equal(G.camLevel({db:150,pk:146}),146);assert.equal(G.camLevel({db:150}),150);assert.equal(G.camLevel({db:150,ear:false}),null);
 const param=v=>({value:v,setTargetAtTime(x){this.value=x;},setValueAtTime(x){this.value=x;},cancelScheduledValues(){},linearRampToValueAtTime(){}});
 const nd=o=>Object.assign({connect(){},disconnect(){}},o),gains=[];
 const ctx={currentTime:0,sampleRate:sr,destination:{},createGain:()=>{const g=nd({gain:param(1)});gains.push(g);return g;},
  createBiquadFilter:()=>nd({type:'',frequency:param(1),Q:param(1),gain:param(0)}),createStereoPanner:()=>nd({pan:param(0)}),createDelay:()=>nd({delayTime:param(0)}),
  createDynamicsCompressor:()=>nd({threshold:param(0),knee:param(0),ratio:param(1),attack:param(0),release:param(0)}),
  createOscillator:()=>nd({type:'',frequency:param(0),start(){},stop(){}}),createConvolver:()=>nd({buffer:null,normalize:true}),
  createBuffer:(c,N,r)=>({numberOfChannels:c,length:N,sampleRate:r,duration:N/r,copyToChannel(){},getChannelData:()=>new Float32Array(N)}),
  createBufferSource:()=>nd({buffer:null,loop:false,playbackRate:param(1),start(){},stop(){},onended:null})};
 const pl=new G.Player(ctx,{}),d=new Float32Array(4800);d[10]=.5;
 const buf={numberOfChannels:1,length:4800,sampleRate:sr,duration:.1,getChannelData:()=>d};
 pl.cam=true;let exposed=0;pl.expose=()=>{exposed++;};
 const g0=gains.length;pl.play(buf,{distance:2,db:155,when:0,skipDelay:true,rate:1,env:'open'},'shot');
 const voice=gains[g0].gain.value,send=gains[g0+1].gain.value;
 assert.ok(Math.abs(voice-Math.pow(10,(155-C.aop)/20)/.5)<1e-6,'the voice at 155 dB: '+voice);
 assert.ok(Math.abs(send-G.reverberant('open',2,null))<1e-9,'the place at its own ratio, not lifted: '+send);
 assert.equal(exposed,0,'and the ear is not touched');
 assert.equal(pl.listenAs('ear'),'ear');
});

ok('the player chooses it: SOUND panel or the top bar, kept with his settings, a camera unless he asks (On air 7.296)',()=>{
 assert.equal(SS.prefs.hearAs,'camera');
 assert.equal(SS.setPrefs({hearAs:'camera'}).hearAs,'camera');
 assert.equal(SS.setPrefs({hearAs:'anything'}).hearAs,'ear');
 assert.ok(/data-k="hearAs"/.test(fs.readFileSync(base+'sound-settings.js','utf8')),'the panel offers it');
 const K=new Function(G.CameraLevel.toString()+';return CameraLevel;')();
 assert.ok(new K(C,sr).g===C.alc.max,'the worklet\'s module is CameraLevel\'s own text');
});

console.log(`PASS ${pass} checks`);
