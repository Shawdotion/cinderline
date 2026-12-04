/* Mend 7.9.2: shapes and directions. A broken femur bleeds inside and the bleeding tapers as it tamponades, a splint
   holds it to about half, a pelvis bleeds more and a shin less, and no wound's bleeding is ever not a number; in JOLLY a
   casualty is carried to the lee of the wreck where the rescue team works, not to a collection point half a kilometre
   off, and the crew come out.
   node tests/test-mend-792.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
/* A man with one broken bone and nothing else, the medical step alone for `mins` minutes (clotting, the sum of the
   bleeding, the blood it takes, as medical.js and wounds.js do it each step). */
function broken(bone,control,mins){
 S.settings={mode:'battle',mapSize:240,environment:'winter'};
 const s=new S(5),u=s.units.find(v=>v.team===0&&v.alive);
 s.breakBone(u,s.injuryOf(u),{side:'L'},bone==='pelvis'?'abdomen':'legs',{bone,site:bone},100,true);
 const inner=u.wounds.find(w=>w.internal);
 if(control)inner.control=control;
 const dt=1/30,first=inner.bleed;
 for(let i=0;i<mins*60*30;i++){s.clotWounds(u,dt);s.refreshBleeding(u);u.vitals.blood=Math.max(0,u.vitals.blood-u.vitals.bleed*dt);}
 return{lost:1-u.vitals.blood,first,now:inner.bleed};
}

test('a broken femur bleeds inside and tapers; a splint holds it to about half; a pelvis bleeds more and a shin less',()=>{
 const f=broken('femur',0,20),sp=broken('femur',.45,20),p=broken('pelvis',0,20),t=broken('tibia',0,20);
 for(const r of [f,sp,p,t])assert.ok(Number.isFinite(r.now)&&r.now>=0,'the bleeding inside is a number: '+r.now);
 assert.ok(f.now<f.first*.1,'it tapers as it tamponades: '+f.first.toPrecision(2)+' to '+f.now.toPrecision(2)+' in 20 min');
 assert.ok(f.lost>.15&&f.lost<.35,'a femur loses about a quarter of the blood untreated: '+f.lost.toFixed(2));
 assert.ok(sp.lost<f.lost*.65,'a splint holds it: '+sp.lost.toFixed(2)+' against '+f.lost.toFixed(2));
 assert.ok(p.lost>f.lost&&t.lost<f.lost,'pelvis '+p.lost.toFixed(2)+', femur '+f.lost.toFixed(2)+', shin '+t.lost.toFixed(2));
 assert.ok(p.lost<.65,'a pelvis untreated about half: '+p.lost.toFixed(2));
});

test('JOLLY: the crew\'s casualty is carried to the lee of the wreck, where the rescue team works, and the crew come out',()=>{
 S.settings=JSON.parse(JSON.stringify(S.tradesSettings({mission:'jolly',trade:'pj',seed:11})));
 const s=new S(11);s.setAutoplay(true);
 const J=s.trades.jolly,c=J.crash,crew=s.units.filter(u=>u.tradeSurvivor);
 let far=0;
 for(let i=0;i<30*600&&!s.result;i++){
  s.step(1/30);
  if(J.phase!=='PICKUP')for(const u of crew)if(!u.aboardHost&&!u.dead)far=Math.max(far,Math.hypot(u.x-c.x,u.y-c.y));
 }
 assert.ok(far<30,'the crew stay by their wreck until the pickup: '+far.toFixed(0)+' m at the most (7.9.1: 243 m, carried east)');
 assert.ok(s.result,'over by ten minutes');
 assert.ok(s.trades.tally.jolly.saved>=3,'the crew brought out: '+s.trades.tally.jolly.saved+' of 4');
});

let passed=0,failed=0;
for(const [n,f] of tests){try{f();passed++;console.log('PASS '+n);}catch(e){failed++;console.log('FAIL '+n+'\n  '+(e&&e.message||e));}}
console.log(passed+' passed, '+failed+' failed');
if(failed)process.exit(1);
