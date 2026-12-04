/* One master 7.3.2: shapes and directions. The house defence (cqc.js buildingDefence) posts only the men free to take a
   post: the Stronghold's guard, whose work is the hostages, is never given one, and lets go of any slot another drill
   gives him, so his eyes never go to a slot's arc and, with nothing happening, are on the hostages' door the Stronghold
   gives him; the other holders are still posted.
   node tests/test-guard-732.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
function match(spec,seed){const set=S.strongholdSettings(spec);set.stronghold.seed=seed;S.settings=JSON.parse(JSON.stringify(set));const s=new S(seed);s.setAutoplay(true);return s;}
const guardOf=s=>s.stronghold.holders.map(id=>s.units[id]).find(u=>u.sh&&u.sh.role==='guard');

test('the guard holds no post, and his eyes never go to a slot’s arc; the other holders are still posted',()=>{
 /* seed 21: the house defence posts its men at 1.1 s; police v the cell, seed 15: the section's leader goes down and
    the hold that follows gave the guard a slot whose arc held his eyes off the door from 38 s (the review of 7.3.2) */
 for(const [spec,seed] of [[{assault:'swat',holders:'gang'},21],[{assault:'police',holders:'cell',size:'cottage'},15]]){
  const s=match(spec,seed),g=guardOf(s),others=s.stronghold.holders.map(id=>s.units[id]).filter(u=>u!==g);
  let posted=0;
  for(let i=0;i<30*60&&!s.result;i++){
   s.step(1/30);
   assert.ok(!(g.slot&&g.slot.task==='cqc-defend'),'seed '+seed+' at '+s.time.toFixed(1)+' s: the guard was given a post ('+(g.slot&&g.slot.why)+')');
   assert.notEqual(g._lookKind,'arc','seed '+seed+' at '+s.time.toFixed(1)+' s: his eyes are on a slot’s arc ('+(g.slot&&g.slot.why)+')');
   if(others.some(u=>u.slot&&u.slot.task==='cqc-defend'))posted++;
  }
  assert.ok(posted>0,'seed '+seed+': the other holders were posted');
 }
});

test('with nothing happening, the guard\'s eyes are on the hostages\' door',()=>{
 /* seed 21: the house defence posts its men at 1.1 s, and the assault is first heard at 2.17 s */
 const s=match({assault:'swat',holders:'gang'},21),g=guardOf(s),M=s.stronghold,b=s.buildings[M.b];
 const room=b.rooms.find(q=>q.id===M.room),door=s.planOf(b).doors.find(x=>!x.exterior&&x.rooms.includes(room.id));
 let n=0;
 while(s.time<2.1){
  s.step(1/30);
  if(s.time<1.5)continue;
  assert.equal(g._lookKind,'sector','at '+s.time.toFixed(2)+' s his eyes are on '+g._lookKind);
  const off=Math.abs(Math.atan2(Math.sin(g.head-Math.atan2(door.y-g.y,door.x-g.x)),Math.cos(g.head-Math.atan2(door.y-g.y,door.x-g.x))));
  assert.ok(off<1,'at '+s.time.toFixed(2)+' s his eyes are '+off.toFixed(2)+' rad off the door');
  n++;
 }
 assert.ok(n>=15,'sampled');
});

let failed=0;
for(const [n,f] of tests){try{f();console.log('ok  ',n);}catch(e){failed++;console.log('FAIL',n,'\n     ',e.message);}}
console.log(failed?failed+' of '+tests.length+' failed':'all '+tests.length+' passed');
process.exit(failed?1:0);
