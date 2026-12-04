/* Hands 6.4.5: the film (UPDATE-FILM-645.md). Shapes; seconds.
   - every film place builds, with its camera, its two swordsmen in hakama and their swords
   - the shallows are a hand deep everywhere (wakes, the splash of a step), and nobody is slowed as in a river
   - steel on steel is recorded as a clash with its speed, for the sparks; the clash changes nothing in the fight
   node tests/test-film-645.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/',html=fs.readFileSync(base+'index.html','utf8');
for(const f of [...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1])){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
const H=body=>({side:'army',body,skill:'expert',weapon:'katana',nerve:'cold',dress:'hakama'});
function make(arena,seed){
 S.settings={mode:'skirmish',scenario:'duel',duelArms:'yard',duelYard:{slow:1,arena,a:H('wiry'),b:H('average')},mapSize:120,environment:'summer',timeOfDay:'day',weather:'CLEAR'};
 const s=new S(seed);s.setAutoplay(true);return s;
}

test('Every film place builds, with its camera, two swordsmen in hakama and their swords',()=>{
 for(const k of Object.keys(S.duelArenas).filter(k=>S.duelArenas[k].film)){
  const s=make(k,1);
  assert(s.duelCinema&&s.duelCinema.dist>0&&s.duelCinema.fovY>0,k+': no camera');
  assert.equal(s.units.length,2,k);
  for(const u of s.units){assert.equal(u.duelDress,'hakama',k);assert.equal(s.meleeObjOf(u),'katana',k);assert(!u.armour,k+': armour on a swordsman');}
  assert(s.objects.length+(s.relief||[]).length>=3,k+': no scenery');
 }
});

test('The shallows are a hand deep everywhere, and nobody wades as in a river',()=>{
 const s=make('shallows',2);
 for(const [x,y] of [[60,40],[5,5],[115,85]])assert(Math.abs(s.waterDepth(x,y)-.18)<1e-9,'depth at '+x+','+y+': '+s.waterDepth(x,y));
 assert(s.waterBodies&&s.waterBodies.length===1);
 assert.notEqual(s.surfaceAt?s.surfaceAt(60,40):null,'wading');
});

test('Steel on steel is a clash with its speed; recording it changes nothing in the fight',()=>{
 let n=0;const key=s=>(s.meleeLog?s.meleeLog.events:[]).filter(e=>e.kind==='contact').map(e=>e.t.toFixed(4)+':'+e.out).join(' ');
 for(const seed of [1,7,9]){
  const s=make('snowfield',seed);for(let i=0;i<8*30&&!s.result;i++)s.step(1/30);
  for(const c of s._mmClash||[]){n++;assert(c.v>0&&c.z>0&&c.objA==='katana'&&c.objB==='katana');}
  const t=make('snowfield',seed);for(let i=0;i<8*30&&!t.result;i++)t.step(1/30);assert.equal(key(t),key(s),'seed '+seed+' fought differently the second time');
 }
 assert(n>=1,'clashes: '+n);
});

let ok=0;const t0=Date.now();
for(const [n,f] of tests){try{f();ok++;console.log('ok  ',n);}catch(e){console.log('FAIL',n,'\n     ',e.message);}}
console.log(ok+' of '+tests.length+' passed in '+((Date.now()-t0)/1000).toFixed(1)+' s');
process.exitCode=ok===tests.length?0:1;
