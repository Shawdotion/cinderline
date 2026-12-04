/* Eyes on the door 7.3.1: shapes and directions. In the stronghold a man told where to keep his eyes is given a
   bearing, as every reader of holdFace takes it, so no head or trunk goes to NaN; the guard can see, and sees the men
   who come for him; a hostage takes the wound of a round that reaches him, while a prisoner in custody still takes
   none.
   node tests/test-eyes-731.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
function match(spec,seed){const set=S.strongholdSettings(spec);set.stronghold.seed=seed;S.settings=JSON.parse(JSON.stringify(set));const s=new S(seed);s.setAutoplay(true);return s;}
const guardOf=s=>s.stronghold.holders.map(id=>s.units[id]).find(u=>u.sh&&u.sh.role==='guard');

test('no man in a stronghold has a head, a trunk or a holdFace that is not a number',()=>{
 for(const [spec,seed] of [[{assault:'swat',holders:'gang'},21],[{assault:'infantry',holders:'cell',size:'villa'},2]]){
  const s=match(spec,seed);
  for(let i=0;i<30*60&&!s.result;i++){
   s.step(1/30);
   if(i%15)continue;
   for(const u of s.units){
    assert.ok(Number.isFinite(u.head)&&Number.isFinite(u.facing),'man '+u.id+' at '+s.time.toFixed(1)+' s: head '+u.head+', trunk '+u.facing);
    assert.ok(u.holdFace==null||Number.isFinite(u.holdFace),'man '+u.id+' at '+s.time.toFixed(1)+' s: holdFace is a bearing');
   }
  }
 }
});

test('the guard can see: a man in front of his eyes is in his sight, and he sees the men who come for him',()=>{
 /* where he looks is his own business now (his door, the section's window post, a noise); that he can see is the point */
 const s=match({assault:'swat',holders:'gang'},21),g=guardOf(s);
 for(let i=0;i<30*3;i++)s.step(1/30);
 const ahead={x:g.x+Math.cos(g.head)*3,y:g.y+Math.sin(g.head)*3,posture:'stand'},E=s.eyeWeight(g,ahead,3);
 assert.ok(E.rate>0&&E.range>0,'a man 3 m in front of his eyes is in his sight: rate '+E.rate+', range '+E.range);
 let saw=null;
 for(let i=0;i<30*120&&!s.result&&saw==null;i++){s.step(1/30);if((g.seen||[]).some(id=>{const v=s.unitById(id);return v&&v.team===0&&!v.hostage;}))saw=s.time;}
 assert.ok(saw!=null,'the guard saw one of the assault with his own eyes');
});

test('a hostage takes the wound of a round that reaches him; a prisoner in custody does not',()=>{
 const s=match({assault:'swat',holders:'gang'},21),g=guardOf(s);
 for(let i=0;i<30*3;i++)s.step(1/30);
 const h=s.stronghold.hostages.map(id=>s.units[id]).sort((a,c)=>Math.hypot(a.x-g.x,a.y-g.y)-Math.hypot(c.x-g.x,c.y-g.y))[0];
 assert.ok(h.prisoner&&h.hostage,'a hostage is held as a prisoner of the holders');
 s.strongholdFire(g,h,1);
 for(let i=0;i<3;i++)s.step(1/30);
 assert.ok((h.wounds||[]).length>0,'the round wounds him');
 const p=s.units.find(u=>u.team===1&&u!==g&&!u.hostage&&u.alive);
 Object.assign(p,{prisoner:true,custody:1});
 const n=(p.wounds||[]).length;s.addWound(p,'chest',.5,'projectile',900,g.id);
 assert.equal((p.wounds||[]).length,n,'a prisoner in custody takes no wound, as before');
});

let failed=0;
for(const [n,f] of tests){try{f();console.log('ok  ',n);}catch(e){failed++;console.log('FAIL',n,'\n     ',e.message);}}
console.log(failed?failed+' of '+tests.length+' failed':'all '+tests.length+' passed');
process.exit(failed?1:0);
