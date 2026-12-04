/* Speed 7.3, draw (S.speedDraw): the renderer's CPU side made cheaper without changing a bit of what it draws. The checks,
   headless: the living pose (ragdoll.js) and a colour at an alpha (gl-core.js) come out the same with the switch on and
   off, for every posture, pace, weapon class, carry and build. The whole frame's GL stream was compared in the lane's
   proof (every call and every byte to every buffer, hashed per frame); these keep the two pieces with the most sums.
   node tests/test-speed-draw-73.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
const order=[...fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of order){if(f==='portraits.js')break;require(base+f);}
globalThis.window=globalThis;
require(base+'gl-core.js');require(base+'ragdoll.js');require(base+'kit-draw.js');
const S=CinderSim.Simulation,RD=CinderRagdoll,C=CinderGLCore;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}

test('One switch, on by default, shared by the drawing files',()=>{
 assert(S.speedDraw&&S.speedDraw.on===true);
 /* (Muzzles 7.30) ragdoll.js is one of the battle's scripts now, loaded before portraits.js: a man's round leaves the
    muzzle of the pose he is drawn in, so the battle reads the pose. gl-core.js is still the page's alone. */
 assert(order.indexOf('ragdoll.js')>=0&&order.indexOf('ragdoll.js')<order.indexOf('portraits.js'),'ragdoll.js among the battle\'s scripts');
 assert(order.indexOf('gl-core.js')>order.indexOf('portraits.js'),'gl-core.js a drawing file: a headless battle never loads it');
});

/* a few thousand poses of every kind, the switch off then on, compared bit for bit */
let r=20261028;const rnd=()=>(r=(Math.imul(r,1103515245)+12345)>>>0)/4294967296,pick=a=>a[Math.floor(rnd()*a.length)];
const WEAP=[['RIFLE','m4a1'],['MG','m249'],['AT','launcher'],['PISTOL','m9'],['AT','rpg7'],['BREACHER','shotgun'],['SNIPER','sniper338'],['RIFLE','ak74']];
function args(){
 const w=pick(WEAP),b=rnd()<.2?null:{h:.9+rnd()*.2,w:.9+rnd()*.2,stride:.95+rnd()*.1,stance:.9+rnd()*.3,feet:rnd()*.1-.05,lean:rnd()*.04,
  leg:rnd()<.3?1:.95+rnd()*.1,arm:rnd()<.3?undefined:[.31+rnd()*.03,.33+rnd()*.03]};
 return{x:rnd()*400,y:rnd()*300,g:rnd()*3,facing:rnd()*7-3.5,posture:pick(['stand','crouch','prone',undefined]),moving:rnd()<.6,
  pace:pick(['walk','run','sprint','slow',undefined]),phase:rnd()*20-10,aiming:rnd()<.4,weapon:w[0],weaponId:w[1],build:b,
  gait:rnd()<.9?{p:rnd()*3-1}:null,strideScale:rnd(),recoil:rnd()<.3?rnd()*.05:0,rise:rnd()<.3?rnd()*.2:0,shove:rnd()<.3?rnd()*.1:0,
  life:rnd()<.2?null:{t:rnd()*100,seed:rnd()*100,rate:1.3+rnd()*.5,sway:rnd()*.03},hc:pick([null,'patrol','low','high','aim','back','hang','none']),
  headYaw:rnd()<.5?rnd()*6-3:null,legs:rnd()<.5?rnd()*6-3:null,carry:rnd()<.05?'supported':undefined};
}
test('The living pose is the same pose, to the bit, with the switch on and off',()=>{
 const A=new Float32Array(RD.JOINTS*3),B=new Float32Array(RD.JOINTS*3),ua=new Uint32Array(A.buffer),ub=new Uint32Array(B.buffer);
 let diff=0;
 for(let i=0;i<20000;i++){
  const a=args();A.fill(7);B.fill(7);
  S.speedDraw.on=false;RD.livingPose(A,a);S.speedDraw.on=true;RD.livingPose(B,a);
  for(let k=0;k<ua.length;k++)if(ua[k]!==ub[k]){diff++;break;}
 }
 S.speedDraw.on=true;
 assert.equal(diff,0,diff+' poses differ');
});

test('A colour at an alpha is the same four bytes with the switch on and off',()=>{
 const cols=['#e6eaec','#c8c8c2','#fff','#0008','#12345678','rgba(10,20,30,.5)','rgb(1,2,3)','#9a78f0','bogus'];
 for(const c of cols)for(const a of [0,-0,.001,.25,.5,.999,1,1.5,NaN,null]){
  S.speedDraw.on=false;const x=C.packColour(c,a);S.speedDraw.on=true;const y=C.packColour(c,a);
  assert.equal(x,y,c+' at '+a);
 }
});
console.log(n+' passed');
