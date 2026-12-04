/* Relief 7.248: shapes and directions, on ground made for the test (a stand-in no player sees: the rule is the battle's,
   the hills are this file's). A flat field gives no hill's echo; a valley's side 500 m off answers a shot late by its path
   and faint by Lambert's law, and plainer against a far shot's weaker direct sound; a slope the gun cannot see does not
   answer it; the ear's view of the ground is built a slice at a time; from high over it, no wall.
   node tests/test-relief-7248.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
globalThis.window=globalThis;
globalThis.document={readyState:'complete',querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},createElement:()=>({})};
Object.assign(globalThis,{playSound(){},enableAudio(){},updateVehicleAudio(){},audio:null,audioOn:true,W:1280,H:800,rotation:0,shotKey:()=>'m4a1_556'});
require(path.join(GAME,'soundscape.js'));
const R=CinderSoundscape.relief,M=R.model,dB=(g)=>20*Math.log10(g);
let pass=0;const ok=(name,fn)=>{fn();pass++;console.log('ok  ',name);};
const ground=(h)=>{globalThis.sim={heightAt:h,map:{w:4000,h:4000}};};
const full=(x,y,z)=>{let c;for(let i=0;i<200;i++)c=R.reliefFrom(x,y,z);return c;};
const taps=(sx,sy,lz)=>{const L={x:1000,y:1000,z:lz||1.62},p={x:sx,y:sy,z:1.45},d=Math.hypot(sx-L.x,sy-L.y,L.z-1.45);full(L.x,L.y,L.z);return R.reliefTaps(p,{listener:L,distance:d,inside:false},d,1.45,()=>1);};
const valley=(x)=>x>1500?(x-1500)*.3:0;

ok('a flat field gives no hill\'s echo',()=>{ground(()=>0);assert.equal(taps(1000,998),null);});

ok('a valley\'s side 500 m off answers late by its path and faint by Lambert\'s law; plainer against a far shot',()=>{
 ground(valley);const near=taps(1000,998),far=taps(900,1000);
 console.log('     2 m off: '+near.map(t=>t[0].toFixed(2)+' s '+dB(t[1]).toFixed(1)+' dB').join(', ')+'; 100 m off: '+far.map(t=>t[0].toFixed(2)+' s '+dB(t[1]).toFixed(1)+' dB').join(', '));
 for(const t of near)assert.ok(t[0]>2.9&&t[0]<4.2,'late by the path there and back: '+t[0]);
 assert.ok(dB(near[0][1])<-70&&dB(near[0][1])>-100,'faint against a shot 2 m off');
 assert.ok(dB(far[0][1])-dB(near[0][1])>25,'some 30 dB plainer against the weaker direct of a shot 100 m off');
 assert.ok(near.every(t=>t[2]<6000&&t[2]>500),'darkened by the air over a kilometre');
});

ok('a slope the gun cannot see does not answer it',()=>{
 /* a ridge 100 m across and 30 m high between the gun, 300 m west of the ear, and the valley's far side */
 ground((x)=>x>780&&x<880?30:valley(x));
 const hidden=taps(700,1000);
 ground(valley);const open=taps(700,1000);
 assert.ok(open&&open.length,'with no ridge, the far side answers the same shot');
 assert.ok(!hidden,'the gun behind the ridge: no answer from the far side');
});

ok('the ear\'s view of the ground is built a slice at a time',()=>{
 ground(valley);const c1=R.reliefFrom(1300,1300,1.62).length,c2=R.reliefFrom(1300,1300,1.62).length;
 assert.ok(c2>=c1,'the view grows as it is built');
 const side=2*Math.ceil(M.reach/M.cell)+1;assert.ok(side*side>M.budget,'more patches than one slice');
});

ok('from high over the ground, no wall to answer',()=>{ground(valley);assert.equal(taps(1000,998,200),null);});

console.log(`PASS ${pass} checks`);
