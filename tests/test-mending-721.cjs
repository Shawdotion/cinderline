/* Mending 7.0.21 (UPDATE-MENDING-721.md). Shapes and directions; a few seconds.
   - a Hold carrying the page form's coast (the landing's coast by name) sets up as a Hold, not as a coast fight
   - the same Hold with no coast at all is the same Hold, to the man
   node tests/test-mending-721.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/',html=fs.readFileSync(base+'index.html','utf8');
for(const f of [...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1])){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
const SPEC={band:{people:'menatarms',kit:'heavy',skill:'theirs',n:8},foe:'dead',place:'court',timeOfDay:'day'};
const hold=(coast,secs)=>{
 S.settings=Object.assign({},S.holdSettings(SPEC));
 if(coast!==undefined)S.settings.coast=coast;
 const s=new S(7);s.setAutoplay(true);for(let i=0;i<secs*30&&!s.result;i++)s.step(1/30);
 return s;
};
const sig=s=>s.units.map(u=>[u.id,u.team,+u.x.toFixed(3),+u.y.toFixed(3),u.alive?1:0].join(',')).join(';');

test('A Hold launched with the form\'s coast name sets up as a Hold, not a coast fight',()=>{
 for(const name of ['classic','random']){
  const s=hold(name,3);
  assert.ok(s.hold,'it is a hold ('+name+')');
  assert.ok(!s.coast,'and not a coast fight ('+name+')');
  assert.ok(s.units.some(u=>u.team===0&&u.alive),'the band stands ('+name+')');
 }
});

test('The same Hold with no coast at all is the same Hold, to the man',()=>{
 assert.equal(sig(hold('classic',4)),sig(hold(undefined,4)));
});

let ok=0;const t0=Date.now();
for(const [n,f] of tests){try{f();ok++;console.log('ok  ',n);}catch(e){console.log('FAIL',n,'\n',e.message);process.exitCode=1;}}
console.log(ok+' of '+tests.length+' passed in '+((Date.now()-t0)/1000).toFixed(1)+' s');
