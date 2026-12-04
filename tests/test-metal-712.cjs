/* Metal 7.0.12: shapes and directions. A vehicle of 5 mm a side or less is sheet, thicker is plate, and with the switch
   off every vehicle is plate. 7.0.19 (Struck) changed what the first two ask. They asked that metal ring longer than the
   old filtered noise, and it rang as a bell does, seconds of a few clean modes. Metal where it stands is damped and its
   modes run together, so now its ring must be short, shorter than the old noise's; it must land as loud as metal did
   (gunaudio.js STRUCK.land) unless its blow stands at a strike's ceiling; and a post, a hull and a sheet must still sound
   apart, a car's trimmed door over soonest, a lorry's cab next, a container's bare sheet last. node tests/test-metal-712.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const A=require(path.join(GAME,'gunaudio.js'));
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
const sr=48000;
/* time from the loudest 50 ms to 40 dB below it */
function ring(d){const w=2400,step=240,lv=[];for(let i=0;i+w<=d.length;i+=step){let s=0;for(let j=0;j<w;j++)s+=d[i+j]*d[i+j];lv.push(10*Math.log10(s/w+1e-20));}
 let pk=0;for(let i=1;i<lv.length;i++)if(lv[i]>lv[pk])pk=i;let e=pk;while(e<lv.length&&lv[e]>lv[pk]-40)e++;return(e-pk)*step/sr;}
function rms(d,secs){const n=Math.min(d.length,Math.round(secs*sr));let s=0;for(let i=0;i<n;i++)s+=d[i]*d[i];return Math.sqrt(s/n);}
/* the centre of the ring's spectrum 20-200 ms after the strike, by a plain DFT over 100-8000 Hz in 50 Hz steps */
function centre(d){const a=Math.round(.02*sr),n=Math.round(.18*sr);let num=0,den=0;for(let f=100;f<=8000;f+=50){let re=0,im=0;
 for(let i=0;i<n&&a+i<d.length;i+=2){const w=2*Math.PI*f*i/sr;re+=d[a+i]*Math.cos(w);im+=d[a+i]*Math.sin(w);}const p=re*re+im*im;num+=f*p;den+=p;}return num/den;}
const takes=(m,o)=>[0,1,2].map(v=>A.renderImpact(m,Object.assign({sampleRate:sr,seed:3+v*97,variation:v},o)));
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
test('struck metal is short, shorter than the old noise rang, and lands as loud as metal did or at the ceiling',()=>{
 for(const m of ['steel','metal','armor','cab','car']){
  const now=takes(m),old=takes(m,{noise:true});
  assert.ok(mean(now.map(ring))<mean(old.map(ring)),m+' rings on ('+mean(now.map(ring)).toFixed(2)+' s against the noise\'s '+mean(old.map(ring)).toFixed(2)+')');
  for(const s of [1,3,7])for(let v=0;v<5;v++){const d=A.renderImpact(m,{sampleRate:sr,seed:s+v*97,variation:v});let p=0;for(const x of d)p=Math.max(p,Math.abs(x));
   const dB=20*Math.log10(rms(d,.1))-A.STRUCK.land;
   assert.ok(p<=A.STRUCK.ceil*1.001&&(p>=A.STRUCK.ceil*.99?dB<.2:Math.abs(dB)<.2),m+' lands '+dB.toFixed(2)+' dB from '+A.STRUCK.land+' at a peak of '+p.toFixed(2));}
 }
});

test('a post rings brightest, a hull lower, a sheet lowest, its boom left; a car\'s door is over soonest, a container\'s last',()=>{
 const st=takes('steel'),sh=takes('metal'),ar=takes('armor'),c=t=>mean(t.map(centre)),L=t=>mean(t.map(ring));
 assert.ok(c(st)>c(ar)&&c(ar)>c(sh),'centres '+[st,ar,sh].map(t=>Math.round(c(t))).join(', ')+' Hz');
 assert.ok(L(takes('car'))<L(takes('cab'))&&L(takes('cab'))<L(sh),'rings '+['car','cab','metal'].map(m=>L(takes(m)).toFixed(3)).join(', ')+' s');
});

test('5 mm a side or less is sheet, thicker is plate; off, all plate',()=>{
 const s=new S(1),C=S.vehicleClasses;
 for(const k of Object.keys(C)){const side=(C[k].armor||{}).side??1;assert.equal(s.vehicleSkin({vehicleClass:k}),side<=.005?'metal':'armor',k);}
 assert.equal(s.vehicleSkin({vehicleClass:'utility'}),'metal');assert.equal(s.vehicleSkin({vehicleClass:'tank'}),'armor');
 S.metalSoundModel.on=false;
 try{for(const k of Object.keys(C))assert.equal(s.vehicleSkin({vehicleClass:k}),'armor',k+' off');}finally{S.metalSoundModel.on=true;}
});

let fail=0;for(const [n,f] of tests){try{f();console.log('ok -',n);}catch(e){fail++;console.log('FAIL -',n,'\n ',e.message);}}
console.log(fail?fail+' failed':'all '+tests.length+' pass');process.exitCode=fail?1:0;
