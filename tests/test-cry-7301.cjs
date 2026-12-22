/* The cry 7.30.1: a man's scream is one breath (or two) pushed through folds held tight, torn, growling and cracking as
   each take draws, in the recordings' colour. Shape-and-direction checks on the renders themselves, read with a small
   pitch tracker of the test's own (YIN's dip, 25 ms frames every 10 ms):
   - the spoken voice and the scream are driven by one source, gunaudio.js's LF table;
   - a man has eight takes, in the Player and in the sound worker, and so has each of his short cries (7.404); the others four;
   - the mix: among the eight, takes in the head register, takes with a second breath, and plain chest screams;
   - every take is levelled by its loudness and has died away by its end; one breath lasts 1.5-3.2 s, two 3-5.5 s;
   - none is a clean note (a clean period in under 45% of its frames: the first cut, the one he called pathetic, 66-97%;
     the recordings 4-23%), and each is still a voice (a pitch held in a quarter of its frames or more);
   - the same seed gives the same take; the grunt and the gasp are short and the moan is long.
   node tests/test-cry-7301.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),path=require('node:path');
const G=require(path.join(GAME,'gunaudio.js')),V=require(path.join(GAME,'voice-source.js'));
require(path.join(GAME,'sound-worker.js'));
const SR=48000,take=(kind,v)=>G.renderScream(kind,{sampleRate:SR,seed:1+v*97,variation:v});   // as the Player makes them
let n=0;
function test(name,f){f();console.log('PASS '+name);n++;}

/* Frame by frame: the level (dB under the loudest frame) and the deepest dip of YIN's normalised difference over the
   voice's range of periods (near 0 a clean period, over .4 no pitch to hold). */
function frames(x){
 const W=1200,hop=480,tmin=37,tmax=690,out=[];let top=-1e9;
 for(let at=0;at+W+tmax<x.length;at+=hop){
  let e=0;for(let j=0;j<W;j++)e+=x[at+j]*x[at+j];
  const db=10*Math.log10(e/W+1e-20);top=Math.max(top,db);
  let run=0,dip=1;
  for(let t=1;t<=tmax;t++){let s=0;for(let j=0;j<W;j++){const v=x[at+j]-x[at+j+t];s+=v*v;}run+=s;if(t>=tmin&&run>0)dip=Math.min(dip,s*t/run);}
  out.push({db,dip});
 }
 for(const f of out)f.rel=f.db-top;
 return out.filter(f=>f.rel>-30);
}
/* The loud part: the 70th percentile of 20 ms RMS after a 60 Hz high-pass, in dB. */
function loud(x){
 const y=x.slice();G.dsp.filt(y,G.dsp.bq('hp',60,.5,SR));const b=Math.round(SR*.02),lv=[];
 for(let i=0;i+b<=y.length;i+=b){let s=0;for(let j=0;j<b;j++)s+=y[i+j]*y[i+j];lv.push(Math.sqrt(s/b));}
 lv.sort((p,q)=>p-q);return 20*Math.log10(lv[Math.floor(lv.length*.7)]);
}

test('the scream and the spoken voice are driven by one source',()=>{
 assert.equal(V.lfTable,G.dsp.lfTable,'voice-source.js has a glottal source of its own');
 assert(G.dsp.lfTable(.42).te>0&&G.dsp.resonator,'gunaudio.js lacks the LF table or the resonator');
});

test('a man has eight takes, in the Player and in the sound worker, and his short cries too; the others four',()=>{
 const SW=globalThis.CinderSoundWorker;
 for(const k of ['male','hurt','grunt','groan']){
  assert.equal(G.VOICES[k].takes,8,k);
  assert.equal(SW.count('scream',k,5),8,'the sound worker makes a different number of takes: '+k);
 }
 for(const k of ['zombie','gasp','moan'])assert.equal(SW.count('scream',k,5),4,k);
});

const male=[0,1,2,3,4,5,6,7].map(v=>take('male',v)),mf=male.map(frames);

test('the mix: head-register takes, takes with a second breath, and plain chest screams',()=>{
 const t=male.map(x=>x.take);
 assert(t.some(d=>d.head),'no take in the head register');
 assert(t.some(d=>d.sob),'no take with a second breath');
 assert(t.some(d=>!d.head&&!d.sob),'no plain chest scream');
 for(const d of t)if(d.head)assert(d.f0>600,'a head-register take at '+d.f0+' Hz');
});

test('every take is levelled by its loudness and has died away by its end; one breath or two',()=>{
 male.forEach((x,i)=>{
  // the last 150 ms against the loudest 20 ms: a second, shorter cry falls in a quarter of a second, so not a tenth of the take
  const s=x.length/SR,L=loud(x),b=Math.round(SR*.02),db=[];for(let k=0;k+b<=x.length;k+=b){let e=0;for(let j=0;j<b;j++)e+=x[k+j]*x[k+j];db.push(10*Math.log10(e/b+1e-20));}
  const top=Math.max(...db),end=Math.max(...db.slice(-8))-top;
  if(x.take.sob)assert(s>3&&s<5.5,'take '+i+' (two breaths) lasts '+s.toFixed(2)+' s');
  else assert(s>1.5&&s<3.2,'take '+i+' (one breath) lasts '+s.toFixed(2)+' s');
  assert(Math.abs(L+10)<1.5,'take '+i+' is levelled to '+L.toFixed(1)+' dB, not -10');
  assert(end<-15,'take '+i+' is still '+(-end).toFixed(0)+' dB under its top in its last 150 ms');
 });
});

test('none is a clean note, and each is still a voice',()=>{
 mf.forEach((f,i)=>{
  const clean=f.filter(g=>g.dip<.15).length/f.length,held=f.filter(g=>g.dip<.4).length/f.length;
  assert(clean<.45,'take '+i+' is a clean note in '+(clean*100).toFixed(0)+'% of its frames');
  assert(held>=.25,'take '+i+' holds a pitch in only '+(held*100).toFixed(0)+'% of its frames');
 });
});

test('the same seed gives the same take; the grunt and the gasp are short, the moan long',()=>{
 const a=take('male',2),b=male[2];
 assert.equal(a.length,b.length);for(let i=0;i<a.length;i+=101)assert.equal(a[i],b[i],'the same seed gave another take');
 for(const [k,lo,hi] of [['hurt',.25,.8],['gasp',.15,.5],['moan',1.2,3],['zombie',1,2.5]])for(let v=0;v<4;v++){
  const x=take(k,v),s=x.length/SR;
  assert(s>lo&&s<hi,k+' take '+v+' lasts '+s.toFixed(2)+' s');
  for(let i=0;i<x.length;i+=7)assert(Number.isFinite(x[i]),k+' take '+v+' is not a number at '+i);
 }
});

console.log(n+' passed');
