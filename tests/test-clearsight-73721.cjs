/* Clear sight 7.37.21: shapes and directions. The late layers of collisionCandidates (aircraft parts, dogs, river craft) each
   say when they add nothing to a stretch, and with nothing near it the fast line of sight (sim-fastpath.js) answers
   again; with an aircraft, a dog or a craft near the line its layer is not quiet and the original answers; and a battle
   is the same battle, to the bit, walked the fast way or the long way.   node tests/test-clearsight-73721.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation,P=S.prototype;
const tests=[];const test=(n,f)=>tests.push([n,f]);
function battle(seed){S.settings={mode:'battle',mapSize:180,environment:'winter'};const s=new S(seed);s.setAutoplay(true);return s;}
/* the layers above the chain the fast path knows, top first */
function layers(){const L=[];let f=P.collisionCandidates;while(f&&typeof f.quiet==='function'&&typeof f.inner==='function'){L.push(f);f=f.inner;}return L;}
/* the battle's state as bits: every man's place, facing, life and fear, and the shots and hits */
function digest(s){const dv=new DataView(new ArrayBuffer(8));let H=0x811c9dc5;
 const mix=v=>{dv.setFloat64(0,+v||0);for(let i=0;i<8;i++)H=Math.imul(H^dv.getUint8(i),16777619)>>>0;};
 for(const u of s.units){mix(u.x);mix(u.y);mix(u.angle);mix(u.alive?1:0);mix(u.suppression);mix(u.morale);}
 mix(s.stats.shots);mix(s.stats.hits);return H;}

test('each late layer says what it wraps and when it adds nothing',()=>{
 const L=layers();
 assert.ok(L.length>=3,'aircraft parts, dogs and river craft each declare themselves ('+L.length+')');
 const s=battle(3);
 assert.equal(S.plainCandidates(s,{x:10,y:10,z:1.6},{x:60,y:40,z:1.4}),true,'with nothing of theirs about, the chain is the one the fast path knows');
});

test('something near the line, and its layer is not quiet',()=>{
 const a={x:0,y:50,z:1.6},b={x:100,y:50,z:1.4};
 const stand=(over)=>Object.assign({collisionCandidates:P.collisionCandidates,rotorBase:P.rotorBase,heightAt:()=>0,map:{w:200,h:200},
  rotors:[],dogs:[],riverCraft:[],scenario:'pristan',life:{}},over);
 assert.equal(S.plainCandidates(stand({}),a,b),true,'nothing there: quiet');
 /* (The short way 7.293) an aircraft's type has its hubs' heights since 7.194 (rotors.ts sweepOf); one over the middle */
 const heli={rotorR:8,rotorZ:[3]};
 assert.equal(S.plainCandidates(stand({rotors:[{state:'HOVER',type:heli,x:50,y:52,h:1}]}),a,b),false,'a helicopter on the line');
 assert.equal(S.plainCandidates(stand({rotors:[{state:'HOVER',type:heli,x:50,y:120,h:1}]}),a,b),true,'one 70 m off it');
 assert.equal(S.plainCandidates(stand({rotors:[{state:'GONE',type:heli,x:50,y:50,h:1}]}),a,b),true,'one gone');
 assert.equal(S.plainCandidates(stand({dogs:[{x:40,y:50.3,dead:false}]}),a,b),false,'a dog on the line');
 assert.equal(S.plainCandidates(stand({dogs:[{x:40,y:50.3,dead:true}]}),a,b),true,'a dead one');
 const craft={state:'AFLOAT',T:{len:12},level:0,x:60,y:51};
 assert.equal(S.plainCandidates(stand({riverCraft:[craft]}),a,b),false,'a river craft on a round\'s stretch');
 const s=stand({riverCraft:[craft]});s._sightFrom=a;
 assert.equal(S.plainCandidates(s,a,b),true,'but a line of sight is never told of a craft (craft.js)');
});

test('a line of sight in an ordinary battle is walked the fast way',()=>{
 /* the long way asks the candidate list with sight's own two points; count those asks, with the layers quiet and not */
 const run=(quiet)=>{
  const s=battle(5);let slow=0,lines=0;
  const top=P.collisionCandidates,sight=P.sight,saved=layers().map(f=>f.quiet);
  P.collisionCandidates=function(a,b){if(a===this._sightFrom)slow++;return top.call(this,a,b);};
  P.collisionCandidates.inner=top;P.collisionCandidates.quiet=function(){return true;};
  if(!quiet)for(const f of layers().slice(1))f.quiet=function(){return false;};
  /* (Vision points 7.99) a vehicle's lines are walked from the places its seeing is done (vision.ts visionChoose, a
     point of its own, not sight's _sightFrom), so the lines counted are men's, whose walk is sight's own */
  P.sight=function(a,b){if(!a.vehicle)lines++;return sight.call(this,a,b);};
  try{for(let i=0;i<30*6;i++)s.step(1/30);}
  finally{P.collisionCandidates=top;P.sight=sight;layers().forEach((f,i)=>{f.quiet=saved[i];});}
  return{slow,lines};
 };
 const fast=run(true),long=run(false);
 assert.ok(fast.lines>200,'men looked ('+fast.lines+' lines)');
 assert.ok(long.slow>fast.lines*.5,'with a layer that will not say, most lines go the long way ('+long.slow+')');
 assert.ok(fast.slow<long.slow*.1,'with the layers quiet, hardly any do ('+fast.slow+' of '+fast.lines+')');
});

test('the battle is the same battle, the fast way or the long way',()=>{
 const run=(quiet)=>{
  const saved=layers().map(f=>f.quiet);
  if(!quiet)for(const f of layers())f.quiet=function(){return false;};
  try{const s=battle(9);for(let i=0;i<30*10;i++)s.step(1/30);return{d:digest(s),shots:s.stats.shots};}
  finally{layers().forEach((f,i)=>{f.quiet=saved[i];});}
 };
 const a=run(true),b=run(false);
 assert.ok(a.shots>0,'a fight ('+a.shots+' shots)');
 assert.equal(a.d,b.d,'every man where he was, every round where it went');
});

let failed=0;
for(const [n,f] of tests){try{f();console.log('ok  - '+n);}catch(e){failed++;console.log('FAIL - '+n+'\n      '+(e&&e.message));}}
console.log(failed?failed+' of '+tests.length+' failed':'all '+tests.length+' passed');
process.exitCode=failed?1:0;
