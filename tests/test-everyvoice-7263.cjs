/* Every voice 7.263: shapes and directions. A bend made at four times the rate folds nothing back; the speakers' limiter
   takes off only what would go over its ceiling; every echo is a source of its own, with no delay line; the stun glides
   where it stepped; a burst's fall is a patter, in six takes of each size; a fight's worth of sounds that mask nothing
   is let in whole.  node tests/test-everyvoice-7263.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
globalThis.window=globalThis;
globalThis.document={readyState:'complete',querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},createElement:()=>({})};
Object.assign(globalThis,{playSound(){},enableAudio(){},updateVehicleAudio(){},audio:null,audioOn:true,W:1280,H:800,rotation:0,shotKey:()=>'m4a1_556'});
require(base+'sound-tap.js');
const G=CinderGunAudio,TAP=CinderTap,sr=48000,dB=v=>20*Math.log10(v);
/* an audio context whose nodes remember what they were told */
const made=[];
const param=v=>({value:v,ev:[],setTargetAtTime(x,t){this.ev.push(['target',x,t]);},setValueAtTime(x,t){this.value=x;this.ev.push(['set',x,t]);},cancelScheduledValues(t){this.ev.push(['cancel',t]);},
 cancelAndHoldAtTime(t){this.ev.push(['hold',t]);},linearRampToValueAtTime(x,t){this.value=x;this.ev.push(['ramp',x,t]);}});
const node=(kind,o)=>{const n=Object.assign({kind,connect(){},disconnect(){}},o);made.push(n);return n;};
function fakeContext(){
 return{currentTime:0,sampleRate:sr,destination:{},
  createGain:()=>node('gain',{gain:param(1)}),createBiquadFilter:()=>node('biquad',{type:'',frequency:param(1),Q:param(1),gain:param(0)}),
  createStereoPanner:()=>node('pan',{pan:param(0)}),createDelay:()=>node('delay',{delayTime:param(0)}),
  createDynamicsCompressor:()=>node('comp',{threshold:param(0),knee:param(0),ratio:param(1),attack:param(0),release:param(0)}),
  createOscillator:()=>node('osc',{type:'',frequency:param(0),start(){},stop(){}}),createConvolver:()=>node('conv',{buffer:null,normalize:true}),
  createBuffer:(c,n,r)=>({numberOfChannels:c,length:n,sampleRate:r,duration:n/r,copyToChannel(){},getChannelData:()=>new Float32Array(n)}),
  createBufferSource:()=>node('src',{buffer:null,loop:false,playbackRate:param(1),start(t){this.at=t;},stop(t){this.stopAt=t;},onended:null})};
}
let pass=0;const ok=(name,fn)=>{fn();pass++;console.log('ok  ',name);};
const mag=(b,f)=>{let re=0,im=0;for(let i=0;i<b.length;i++){const w=.5-.5*Math.cos(2*Math.PI*i/(b.length-1));re+=b[i]*w*Math.cos(2*Math.PI*f*i/sr);im-=b[i]*w*Math.sin(2*Math.PI*f*i/sr);}return Math.hypot(re,im);};

ok('a bend made at four times the rate folds nothing back: a 15 kHz tone driven hard leaves its 45 kHz harmonic out of the band, where at the take\'s own rate it came back at 3 kHz',()=>{
 const tone=()=>{const b=new Float32Array(sr/2);for(let i=0;i<b.length;i++)b[i]=.9*Math.sin(2*Math.PI*15000*i/sr);return b;};
 const flat=tone();for(let i=0;i<flat.length;i++)flat[i]=Math.tanh(flat[i]*3)/Math.tanh(3);
 const os=G.bendOS(tone(),x=>Math.tanh(x*3)/Math.tanh(3));
 const was=dB(mag(flat,3000)/mag(flat,15000)),now=dB(mag(os,3000)/mag(os,15000));
 console.log('  the 3 kHz fold-back: '+was.toFixed(1)+' dB under the tone at the take\'s rate, '+now.toFixed(1)+' dB bent at four times it');
 assert.ok(was>-20&&now<-50,'the fold-back');
});

ok('the speakers\' limiter takes off only what would go over its ceiling: a peak 6 dB over full scale comes out at the ceiling, and under it the sound is the same, 5 ms late',()=>{
 const L=new G.Limiter(sr,{ceiling:G.LIMIT.ceiling,ahead:G.LIMIT.ahead,rel:G.LIMIT.rel}),n=sr,a=new Float32Array(n),o=new Float32Array(n);
 for(let i=0;i<n;i++)a[i]=(i>sr*.3&&i<sr*.31?2:.3)*Math.sin(2*Math.PI*40*i/sr);
 L.run(a,a,o,null,n);let pk=0;for(const v of o)pk=Math.max(pk,Math.abs(v));
 const D=Math.round(G.LIMIT.ahead*sr);let diff=0;for(let i=D;i<sr*.25;i++)diff=Math.max(diff,Math.abs(o[i]-a[i-D]));
 console.log('  +6.0 dBFS in, '+dB(pk).toFixed(2)+' dBFS out; under the ceiling the largest change '+diff);
 assert.ok(pk<=G.LIMIT.ceiling+1e-6&&diff===0,'the limiter');
});

ok('every echo a source of its own: a voice with four answers makes no delay line, each answer its take started that much later, the late ones made only as they near, and the voice let go only when the last has ended',()=>{
 const ac=fakeContext(),pl=new G.Player(ac,{volume:.55});made.length=0;
 const buf=ac.createBuffer(1,sr,sr),taps=[[.012,.5,4000,1],[.057,.3,3000],[.31,.15,2500],[.70,.08,2000]];
 const src=pl.play(buf,{when:1,distance:30,pan:.2,env:'open',rate:1,skipDelay:true,taps});
 let srcs=made.filter(n=>n.kind==='src');
 assert.deepEqual(srcs.map(s=>+(s.at-1).toFixed(3)).sort((a,b)=>a-b),[0,.012,.057],'the near answers made with the shot');
 ac.currentTime=1.1;pl.dueNow();assert.equal(made.filter(n=>n.kind==='src').length,4,'the treeline\'s answer made a quarter second ahead');
 ac.currentTime=1.5;pl.dueNow();srcs=made.filter(n=>n.kind==='src');
 assert.equal(made.filter(n=>n.kind==='delay').length,0,'a delay line was made');
 assert.deepEqual(srcs.map(s=>+(s.at-1).toFixed(3)).sort((a,b)=>a-b),[0,.012,.057,.31,.7],'the answers\' starts');
 let gone=0;for(const n of made)if(n.kind==='pan')n.disconnect=()=>{gone++;};
 src.onended();for(const s of srcs.slice(1,4))s.onended();assert.equal(gone,0,'let go before its last answer ended');
 srcs[4].onended();assert.equal(gone,1,'not let go when its last answer ended');
});

ok('the stun glides from where it stands, and never steps: the ears\' cutoff and the duck at a blow',()=>{
 const ac=fakeContext(),pl=new G.Player(ac,{volume:.55});
 pl.deafen(1,2);
 for(const p of [pl.ears.frequency,pl.duck.gain]){
  assert.ok(!p.ev.some(e=>e[0]==='set'&&e[2]===2),'stepped at the blow: '+JSON.stringify(p.ev));
  assert.ok(p.ev.some(e=>e[0]==='hold'&&e[1]===2)&&p.ev.some(e=>e[0]==='target'&&e[2]===2),'no glide from where it stood: '+JSON.stringify(p.ev));
 }
});

ok('a burst\'s fall is a patter, as loud as it was: six takes of each size, and over 1 kHz its loudness jumps 6 dB from one 5 ms to the next under 60 times (7.262: 106 to 128)',()=>{
 assert.equal(G.BLAST_TAKES,6);
 const hp=b=>{const a=Math.exp(-2*Math.PI*1000/sr),o=new Float32Array(b.length);let y=0,x0=0;for(let i=0;i<b.length;i++){y=a*(y+b[i]-x0);x0=b[i];o[i]=y;}return o;};
 for(const size of [.6,1.5,3.5]){
  const b=hp(G.renderExplosion({sampleRate:sr,seed:1,variation:0,size})),w=Math.round(sr*.005),e=[];
  for(let i=Math.round(.13*sr);i+w<=Math.round(1.7*sr);i+=w){let s=0;for(let j=i;j<i+w;j++)s+=b[j]*b[j];e.push(10*Math.log10(s/w+1e-20));}
  let jumps=0;for(let i=1;i<e.length;i++)if(Math.abs(e[i]-e[i-1])>6)jumps++;
  console.log('  size '+size+': '+jumps+' jumps');
  assert.ok(jumps<60,'size '+size+': '+jumps);
 }
});

ok('a fight\'s worth of sounds that mask nothing is let in whole: 160 sounds into 128 voices, none cut and none refused, the last 32 over the count',()=>{
 const L=new TAP.Ledger(G.VOICE_COUNT),s0=Object.assign({},TAP.stats);
 for(let i=0;i<160;i++)assert.ok(L.admit({db:60+(i%20),dx:10,dy:0},5,0,'shot',0),'sound '+i+' refused');
 assert.equal(TAP.stats.stolen-s0.stolen,0);assert.equal(TAP.stats.refused-s0.refused,0);assert.equal(TAP.stats.over-s0.over,32);
});

console.log('all '+pass+' passed');
