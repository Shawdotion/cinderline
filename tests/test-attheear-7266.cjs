/* At the ear 7.266: shapes and directions. The wind's noise at an ear is the camera port's law with an ear's opening, some
   15 dB louder a doubling of the wind; the men hear by pitch, so a breeze under a footfall's crunch leaves it nearly whole
   and a gale hides it; the player hears the place's floor band by band, so a cricket is heard far under a wind's rumble;
   a camera's windshield takes the tens of decibels such shields are sold for.  node tests/test-attheear-7266.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,WN=S.windNoise,EP=S.earPitch;
globalThis.window=globalThis;
const G=(require(base+'gunaudio.js'),globalThis.CinderGunAudio);
let pass=0;const ok=(name,fn)=>{fn();pass++;console.log('ok  ',name);};

ok('the wind at an ear by the port\'s law: its whole some 15 dB a doubling of the wind and its A-weighted part faster, a fresh 9 m/s wind between 60 and 85 dB(A) where 18 + 26 log10(1 + v) gave 44',()=>{
 /* its whole grows some 15 dB a doubling (U^(14/3) and the spectrum's own shift); its A-weighted part faster, its noise
    climbing into the band the ear weights most */
 const L=[3,6,9,12].map(v=>WN.at(v,1.6)),Z=[3,6,12].map(v=>WN.spec(v,1.6).LZ);
 console.log('  3, 6, 9, 12 m/s at a standing ear: '+L.map(x=>x.toFixed(1)).join(', ')+' dB(A) (the old law: '+[3,6,9,12].map(v=>(18+26*Math.log10(1+v)).toFixed(1)).join(', ')+'); unweighted at 3, 6, 12: '+Z.map(x=>x.toFixed(1)).join(', '));
 assert.ok(Math.abs((Z[1]-Z[0])-15)<3&&Math.abs((Z[2]-Z[1])-15)<3,'a doubling, whole');
 assert.ok(L[1]-L[0]>Z[1]-Z[0]&&L[3]-L[1]>Z[2]-Z[1],'a doubling, A-weighted');
 assert.ok(L[2]>60&&L[2]<85,'9 m/s: '+L[2]);
 assert.equal(WN.at(0),-Infinity,'a calm has no wind noise');
});

ok('a man hears by pitch: a 3 m/s breeze lies under a footfall\'s crunch and leaves it nearly whole, a 15 m/s gale hides it',()=>{
 const f=v=>{const W=WN.spec(v,1.6);return Math.pow(10,-EP.drop('step',36,W.LA,W.fx)/20);};
 const by=[3,6,9,15].map(f);
 console.log('  footsteps heard to '+by.map(x=>x.toFixed(2)).join(', ')+' of the calm\'s distance at 3, 6, 9, 15 m/s at the ear');
 assert.ok(by[0]>.85&&by[3]<.1&&by[1]>by[2]&&by[2]>by[3],'by pitch: '+by);
});

ok('the player hears the floor band by band: a cricket 15 dB under a 9 m/s wind\'s whole is still heard over it, where the whole\'s rule had it gone',()=>{
 const SS=globalThis.CinderSoundscape;
 const W=WN.spec(9,1.6),EPw=G.densProfile(EP.windDens(W.fx)),field=G.slopeProfile(0);
 /* the floor's bands: a day's field at 36 dB(A) and the wind at its level, each by its shape */
 const N=field.map((p,k)=>10*Math.log10(Math.pow(10,(36+p)/10)+Math.pow(10,(W.LA+EPw[k])/10)));
 const F=10*Math.log10(Math.pow(10,3.6)+Math.pow(10,W.LA/10));
 const sr=48000,c=G.renderChorus({sampleRate:sr,kind:'cricket',tempC:20,seed:42}),prof=G.profileOf({sampleRate:sr,getChannelData:()=>c.data||c.L||c});
 const got=F-15;let m=-Infinity;for(let k=0;k<N.length;k++)m=Math.max(m,got+prof[k]-N[k]);
 console.log('  the floor '+F.toFixed(1)+' dB(A); a chorus at '+got.toFixed(1)+' stands '+m.toFixed(1)+' dB over the floor in its best band');
 assert.ok(m>0,'the cricket is under the floor in every band');
});

ok('a camera\'s windshield: foam takes some 10 to 20 dB off the wind at its microphone, a furred basket some 25 to 40',()=>{
 const lv=sh=>G.portWind(10,2,.1,sh).Lp,bare=lv('none'),foam=lv('foam'),fur=lv('fur');
 console.log('  10 m/s, 2 m over grass: bare '+bare.toFixed(1)+', foam '+foam.toFixed(1)+', furred '+fur.toFixed(1)+' dB');
 assert.ok(bare-foam>10&&bare-foam<20&&bare-fur>25&&bare-fur<40,'the shields');
});

ok('a beep is heard over the wind by its pitch: a gale lifts what a low tone needs more than a high one\'s',()=>{
 const W=WN.spec(15,1.6),lo=EP.windOffset(W.fx,250),hi=EP.windOffset(W.fx,3000);
 assert.ok(lo>hi+10,'the wind\'s shape: '+lo+' at 250 Hz, '+hi+' at 3 kHz');
});

console.log('all '+pass+' passed');
