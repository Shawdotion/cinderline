/* One ear 7.249: every continuous sound at its own decibels on the one law, and the ear's range.
   node tests/test-oneear-7249.cjs */
'use strict';
const G=require('../game/gunaudio.js');
let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
const sr=48000,sine=(f,n)=>{const d=new Float32Array(n||sr);for(let i=0;i<d.length;i++)d[i]=Math.sin(2*Math.PI*f*i/sr);return d;};
const buf=d=>({numberOfChannels:1,sampleRate:sr,length:d.length,getChannelData:()=>d});
const rms=a=>{let e=0;for(let i=0;i<a.length;i++)e+=a[i]*a[i];return Math.sqrt(e/a.length);};
const dB=x=>20*Math.log10(x);

/* 1. the A curve is IEC 61672's (within its class 1 tolerances): a tone through it, its level against the tone's own */
{const at=f=>{const x=sine(f,2*sr),y=G.aWeighted(x,sr);return dB(rms(y.subarray(sr))/rms(x.subarray(sr)));};
 const want={50:-30.2,100:-19.1,1000:0,4000:1.0,10000:-2.5},got={};for(const f in want)got[f]=+at(+f).toFixed(2);
 const tol={50:1,100:1,1000:.7,4000:1,10000:2};
 ok(Object.keys(want).every(f=>Math.abs(got[f]-want[f])<tol[f]),'the A curve at 50 Hz, 100 Hz, 1, 4 and 10 kHz as IEC 61672 gives it: '+JSON.stringify(got));}

/* 2. a loop is brought to its level by its own A-weighted running level: a 100 Hz hum needs some 19 dB more gain than a
   1 kHz tone to read the same on a meter set to A */
{const P=G.Player.prototype,me=Object.assign(Object.create(P),{k:1,cam:false});const law=(L,b)=>P.lawGain.call(me,L,b);
 const r=law(70,buf(sine(100)))/law(70,buf(sine(1000)));
 ok(Math.abs(dB(r)-19.1)<.7,'a hum against a tone at the same A level: '+dB(r).toFixed(1)+' dB more gain (19.1)');}

/* 3. the ear's range: the place's quiet B under the top, every step between shared by k, the top where it was */
{const k=G.rangeK(50,36),P=G.Player.prototype,me={k,cam:false},rg=A=>P.ranged.call(me,A);
 const floorAt=dB(rg(G.earAmp(36)));
 ok(Math.abs(k-.521)<.002&&Math.abs(floorAt+50)<.3&&rg(1)===1,'a quiet field (36 dB): k '+k.toFixed(3)+', its quiet at '+floorAt.toFixed(1)+' dBFS, full scale stays');
 ok(G.rangeK(50,95)===1&&G.rangeK(100,36)===1&&P.ranged.call({k,cam:true},.01)===.01,'k 1 where the place is as loud as the range is wide, at the true setting, and on a camera');}

/* 4. the battle's sounds in their own order on it: a rifle (157 dB at a metre) at 2 m, 100 m, 1 km; a tank idling at
   20 m (73 dB at the ear); steady rain (52 dB); in the rain's place (k by its noise) */
{const k=G.rangeK(50,52),P=G.Player.prototype,me={k,cam:false},at=L=>dB(P.ranged.call(me,G.earAmp(L)));
 const lv=[['rifle 2 m',157-20*Math.log10(2)],['rifle 100 m',157-40],['rifle 1 km',157-60],['tank 20 m',73],['rain',52]].map(([n,L])=>[n,+at(L).toFixed(1)]);
 ok(lv.every((x,i)=>!i||x[1]<lv[i-1][1])&&Math.abs(lv[4][1]+50)<.5,'loudest to quietest as their decibels say, the rain at the foot of the range: '+JSON.stringify(lv));}

console.log(fail?fail+' FAILED':'all passed');process.exit(fail?1:0);
