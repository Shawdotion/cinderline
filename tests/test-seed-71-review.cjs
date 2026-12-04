/* Seed 7.1, the review's fix (src/smoke-field.ts inject). Shape and direction; under a second.
   - a canister burning against a wall puts none of its smoke under the ceiling, loses none, and its tiles are handed
     back once the smoke has gone (before the fix, what its jet put into the top layer under the roof hung there for
     ever: no face lets smoke along the ceiling and nothing vents it, so the tile stayed live and was stepped for good)
   node tests/test-seed-71-review.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/',html=fs.readFileSync(base+'index.html','utf8');
for(const f of [...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1])){if(f==='portraits.js')break;require(base+f);}
const F=CinderSmokeField;
let n=0;const test=(name,f)=>{f();console.log('PASS '+name);n++;};

test('A canister against a wall puts nothing under the ceiling, loses nothing, and its tiles are handed back',()=>{
 /* A building east of x = 50; the canister burns just outside its west wall, its jet reaching under the roof. */
 const roofed=(x,y)=>x>=50&&x<70&&y>=40&&y<60;
 const f=F.create(120,100,{groundAt:()=>0,roofedAt:roofed,solidsIn:()=>[],solidity:()=>1});
 F.inject(f,49.5,50.5,2,90);
 assert(Math.abs(F.total(f)-90)<1e-3,'the jet made or lost smoke going in: '+F.total(f).toFixed(4));
 assert.equal(F.sigmaAt(f,50.5,50.5,2),0,'smoke was put under the ceiling');
 assert(F.sigmaAt(f,50.5,50.5,1)>0,'what the jet put by the wall did not stay in the room');
 const air={wx:-3,wy:0,z0:.1,night:false};
 for(let k=0;k<4200;k++)F.step(f,.1,air);
 assert.equal(F.stats(f).tiles,0,'tiles were kept after the smoke had gone: '+JSON.stringify(F.stats(f)));
});

console.log(n+' passed');
