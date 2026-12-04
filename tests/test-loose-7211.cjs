/* Loose 7.211 (src/kit-draw.ts whipSwing): a radio's whip is a springy rod that lags and springs back as his body speeds up
   and stops. Shapes and directions, headless, on a clock of its own. node tests/test-loose-7211.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
let T=0;Object.defineProperty(globalThis,'performance',{value:{now:()=>T*1000},configurable:true,writable:true});
const base=GAME+'/';
const order=[...fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of order){if(f==='portraits.js')break;require(base+f);}
require(base+'ragdoll.js');require(base+'kit-draw.js');
const KD=CinderKitDraw;
let n=0;const test=(name,f)=>{f();console.log('PASS '+name);n++;};
/* his radio's foot carried along x: still, speeding up at 3 m/s^2 to 5 m/s, running, stopping at 6 m/s^2, still */
function run(u){const p=[0,0,1.3],dt=1/60,L=[];let v=0;
 for(let i=0;i<360;i++){T=10+i*dt;const t=i*dt;let a=0;if(t>.5&&v<5&&t<3)a=3;else if(t>=3&&v>0)a=-6;v=Math.max(0,v+a*dt);p[0]+=v*dt;const s=KD.whipSwing(u,p);L.push({t,v,w:s?s.wx:0});}
 return L;}
const peak=(L,a,b)=>L.filter(r=>r.t>=a&&r.t<b).reduce((m,r)=>Math.abs(r.w)>Math.abs(m)?r.w:m,0);

test('Speeding up, the whip lags back; stopping, it is thrown forward, further for the harder stop',()=>{
 const L=run({id:1});
 assert(peak(L,.5,1.5)<-.04,'laid back: '+peak(L,.5,1.5).toFixed(3));
 assert(peak(L,3,3.8)>.1,'thrown forward: '+peak(L,3,3.8).toFixed(3));
 assert(Math.abs(peak(L,3,3.8))>Math.abs(peak(L,.5,1.5)),'the harder stop throws it further');
});

test('Its swing dies away when he stands: three seconds on, under a quarter of its peak',()=>{
 const L=run({id:2});assert(Math.abs(peak(L,5.6,6))<.25*Math.abs(peak(L,3,3.8)));
});

test('Put somewhere else at once (a scene, a seat), it starts again at rest; switched off, it does not swing',()=>{
 const u={id:3},p=[0,0,1.3];T=50;KD.whipSwing(u,p);T=50.016;p[0]=5;const s=KD.whipSwing(u,p);
 assert.equal(s.wx,0);
 KD.WHIP.on=false;try{assert.equal(KD.whipSwing({id:4},p),null);}finally{KD.WHIP.on=true;}
});
console.log(n+' passed');
