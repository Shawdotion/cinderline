/* Low pass 7.245: shapes and directions. Aircraft are heard by the one law the shots are (a jet over a helicopter by what
   their own decibels say, not each played to the same loudest); a jet's roar steepens into shocks on its way, more for a
   longer path, a helicopter's hardly at all; a propeller's thickness tones hold its high harmonics up as its tips go
   faster; a jet going over close leaves the ear dulled by its dose, a quiet sound none and a camera none; an aircraft
   flown by hand in another battle is not heard in a new one.
   node tests/test-lowpass-7245.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
if(!globalThis.CinderVehicleVoice)require(path.join(GAME,'vehicle-voice.js'));
const G=CinderGunAudio,SA=CinderSoundAir,VV=CinderVehicleVoice,dB=(p)=>20*Math.log10(p/2e-5),sr=48000;
/* a radix-2 FFT, in place */
function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]];}}
 for(let len=2;len<=n;len<<=1){const a=-2*Math.PI/len,wr=Math.cos(a),wi=Math.sin(a);for(let i=0;i<n;i+=len){let cr=1,ci=0;for(let k=0;k<len/2;k++){const ur=re[i+k],ui=im[i+k],vr=re[i+k+len/2]*cr-im[i+k+len/2]*ci,vi=re[i+k+len/2]*ci+im[i+k+len/2]*cr;re[i+k]=ur+vr;im[i+k]=ui+vi;re[i+k+len/2]=ur-vr;im[i+k+len/2]=ui-vi;const q=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=q;}}}}
let pass=0;const ok=(name,fn)=>{fn();pass++;console.log('ok  ',name);};
const sk=(a)=>{const d=[];for(let i=1;i<a.length;i++)d.push(a[i]-a[i-1]);const m=d.reduce((s,v)=>s+v,0)/d.length;let m2=0,m3=0;for(const v of d){m2+=(v-m)**2;m3+=(v-m)**3;}return m3/d.length/Math.pow(m2/d.length,1.5);};

ok('the one law: pressure in proportion, held under one by the ear\'s knee, a shot\'s and a jet\'s alike',()=>{
 const a=G.earAmp(80),b=G.earAmp(100);
 assert.ok(Math.abs(b/a-10)<.3,'20 dB is ten times the pressure while quiet: '+(b/a).toFixed(2));
 assert.ok(G.earAmp(155)>.9&&G.earAmp(155)<1,'a rifle 2 m off near the top: '+G.earAmp(155).toFixed(3));
 const rifle18=G.earAmp(157-20*Math.log10(36)),law=18/(18+36);
 assert.ok(Math.abs(rifle18-law)<1e-9,'a rifle 36 m off as the shots\' own law has it: '+rifle18.toFixed(4)+' '+law.toFixed(4));
});

ok('aircraft by their own decibels: a jet at military power far over a helicopter at the same range',()=>{
 const sim={time:0,map:{w:1000,h:1000}},hz=1.6;
 const jet=SA.voice(sim,500,500,hz+60,500,500,hz,{comps:SA.spectrum('jet',{power:1}),L1:150,psi:90});
 const heli=SA.voice(sim,500,500,hz+60,500,500,hz,{comps:SA.spectrum('rotor',{}),L1:128,psi:90});
 console.log('     at 60 m: jet LA '+jet.LA.toFixed(1)+' LZ '+jet.LZ.toFixed(1)+' (at 1 m toward him '+jet.LZ1.toFixed(1)+'), helicopter LZ '+heli.LZ.toFixed(1));
 assert.ok(jet.LZ>=jet.LA,'the roar\'s low end: unweighted over weighted');
 assert.ok(Math.abs(jet.LZ1-jet.LZ-20*Math.log10(jet.path.R))<6,'at a metre less the spreading and the air\'s little');
 assert.ok(dB(G.earAmp(jet.LZ))-dB(G.earAmp(heli.LZ))>12,'the jet over the helicopter on the bus by their levels');
});

ok('a jet\'s roar steepens into shocks on its way, more for a longer path; a helicopter\'s hardly',()=>{
 const buf=VV.renderTurbine({sampleRate:sr,T:VV.DT.jet.turbine,spool:1,seed:1});
 const p1=2e-5*Math.pow(10,155/20),run=(k)=>{const S=new G.Steepener(64),Y=new Float32Array(buf.length);S.run(buf,Y,buf.length,k);return sk(Y.subarray(2000));};
 const s0=run(0),s60=run(G.steepK(p1,.16,60,sr)),s300=run(G.steepK(p1,.16,300,sr));
 console.log('     slope skewness: linear '+s0.toFixed(2)+', 60 m '+s60.toFixed(2)+', 300 m '+s300.toFixed(2)+'; a helicopter\'s k at 60 m '+G.steepK(2e-5*Math.pow(10,130/20),.16,60,sr).toFixed(2));
 assert.ok(Math.abs(s0)<.5&&s60>s0+.5&&s300>s60,'it grows with the path, from the small skew of the loop itself');
 assert.ok(G.steepK(2e-5*Math.pow(10,130/20),.16,60,sr)<G.steepK(p1,.16,60,sr)/10,'a helicopter steepens ten times less');
});

ok('a propeller\'s thickness tones hold its high harmonics up as its tips go faster',()=>{
 const o=(rpm,Q)=>({B:2,R:.965,rpm,Q,T:0,theta:Math.PI/2,r:1,M:8});
 const fullL=SA.gutin(o(2700,474)),fullT=SA.thickness(o(2700,474)),cruL=SA.gutin(o(2400,420)),cruT=SA.thickness(o(2400,420));
 console.log('     the 172 in its disc\'s plane, harmonics 1 and 4: full power loading '+dB(fullL[0]).toFixed(1)+' '+dB(fullL[3]).toFixed(1)+', thickness '+dB(fullT[0]).toFixed(1)+' '+dB(fullT[3]).toFixed(1));
 assert.ok(dB(fullL[0])-dB(fullT[0])>5,'the first harmonic the loading\'s');
 assert.ok(dB(fullT[3])>dB(fullL[3])-1,'the fourth the thickness\'s, at full power');
 assert.ok(dB(fullT[3])-dB(fullT[0])>dB(cruT[3])-dB(cruT[0]),'faster tips hold the thickness\'s harmonics up');
 const loop=(rpm,load)=>{const d=VV.renderPiston({sampleRate:sr,E:VV.ENG.o360,rpm,load,seed:1});let a=0,h=0;const N=8192,re=new Float64Array(N),im=new Float64Array(N);for(let i=0;i<N;i++)re[i]=d[i]*(.5-.5*Math.cos(2*Math.PI*i/N));fft(re,im);for(let k=1;k<N/2;k++){const e=re[k]*re[k]+im[k]*im[k];a+=e;if(k*sr/N>=500)h+=e;}return h/a;};
 const hiFull=loop(2700,1),hiCru=loop(2400,.65);
 console.log('     its loop\'s share over 500 Hz: full power '+(100*hiFull).toFixed(1)+' %, cruise '+(100*hiCru).toFixed(1)+' %');
 assert.ok(hiFull>hiCru*1.5,'the rasp at full power');
});

ok('a jet going over close dulls the ear by its dose; a quiet sound and a camera leave it',()=>{
 const param=v=>({value:v,setTargetAtTime(x){this.value=x;},setValueAtTime(x){this.value=x;},cancelScheduledValues(){},linearRampToValueAtTime(x){this.value=x;}});
 const nd=o=>Object.assign({connect(){},disconnect(){}},o);
 const ctx={currentTime:0,sampleRate:sr,destination:{},createGain:()=>nd({gain:param(1)}),createBiquadFilter:()=>nd({type:'',frequency:param(1),Q:param(1),gain:param(0)}),
  createStereoPanner:()=>nd({pan:param(0)}),createDelay:()=>nd({delayTime:param(0)}),createDynamicsCompressor:()=>nd({threshold:param(0),knee:param(0),ratio:param(1),attack:param(0),release:param(0)}),
  createOscillator:()=>nd({type:'',frequency:param(0),start(){},stop(){}}),createConvolver:()=>nd({buffer:null,normalize:true}),
  createBuffer:(c,N,r)=>({numberOfChannels:c,length:N,sampleRate:r,duration:N/r,copyToChannel(){},getChannelData:()=>new Float32Array(N)}),
  createBufferSource:()=>nd({buffer:null,loop:false,playbackRate:param(1),start(){},stop(){},onended:null})};
 const over=(L,cam)=>{const pl=new G.Player(ctx,{});pl.cam=cam;for(let i=0;i<16;i++){ctx.currentTime=i*.25;pl.exposeSteady(L,.25,ctx.currentTime);}ctx.currentTime=0;return pl.tts;};
 const t130=over(130,false),t120=over(120,false),t100=over(100,false),tc=over(130,true);
 console.log('     after 4 s: 130 dB(A) '+t130.toFixed(1)+' dB, 120 '+t120.toFixed(1)+', 100 '+t100.toFixed(1)+', a camera '+tc.toFixed(1));
 assert.ok(t130>6&&t130<12&&t120>2&&t120<t130&&t100===0&&tc===0,'by the dose, none under it, none for a camera');
});

ok('an aircraft flown by hand in another battle is not heard in a new one',()=>{
 const s1={time:500,map:{w:1000,h:1000}};globalThis.sim=s1;VV.aircraft('ghost','jet',100,100,60,1,200,0,0);
 const out=[];s1.time=500.2;VV.gather(s1,out);
 const heardOld=out.some(q=>q.id==='ext:ghost');
 const s2={time:3,map:{w:1000,h:1000}};VV.gather(s2,out);
 assert.ok(heardOld,'heard in its own battle');
 assert.ok(!out.some(q=>q.id==='ext:ghost'),'gone from the next, whose clock starts again');
});
console.log(`PASS ${pass} checks`);
