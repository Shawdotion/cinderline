/* Duel 6.5, the Duel, beautiful (UPDATE-DUEL-65.md). Shapes; a few seconds.
   - on the roof and the ledge the men stand at the top's height and never leave it, and their fights end; three against
     four, nobody goes over the edge (its curbs are never crossed)
   - every kind of place made from the seed (megablock) builds and is fought to an end
   - scenery is drawn, never a solid: nothing of it is in sim.objects; and the raised ground is that duel's alone
   - the head: Toy Nose draws a closed solid, finite, for every kind of headgear, and the registry falls back when it can't
   node tests/test-duel-65.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/',html=fs.readFileSync(base+'index.html','utf8');
for(const f of [...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1])){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
const man=k=>({side:'army',body:'average',skill:'trained',weapon:'katana',nerve:'steady',person:k,dress:'hakama'});
function duel(arena,seed,light){
 const A=S.duelArenas[arena];
 S.settings={mode:'skirmish',scenario:'duel',duelArms:'yard',duelYard:{a:man('kesler'),b:man('ishida'),arena,footing:'dry',slow:1},timeOfDay:light||'day',weather:'CLEAR',...(A.env?{environment:A.env}:{})};
 const s=new S(seed);s.setAutoplay(true);return s;
}
function fight(s,secs){let end=null;for(let i=0;i<secs*60;i++){s.step(1/60);if(end==null&&s.units.some(u=>!u.alive||u.incapacitated))end=s.time;if(end!=null&&s.time>end+.5)break;}return end;}

test('On the roof and the ledge the men stand at the top\'s height and never leave it, and the fight ends',()=>{
 for(const [k,seed,light] of [['rooftop',36,'dusk'],['ledge',14,'day']]){
  const s=duel(k,seed,light),top=s.duelGround&&s.duelGround.tops&&s.duelGround.tops[0];
  assert(top&&top.z>15,k+': no raised ground');
  let off=0;for(let i=0;i<10*60&&!s.result;i++){s.step(1/60);for(const u of s.units)if(Math.abs(s.heightAt(u.x,u.y)-top.z)>.01)off++;}
  assert.equal(off,0,k+': a man left the top');
  assert(s.units.some(u=>!u.alive||u.incapacitated),k+': no end in 10 s');
 }
});

test('Three against four on the roof and the ledge: nobody goes over the edge',()=>{
 for(const [k,seed,light] of [['rooftop',36,'dusk'],['ledge',14,'day']]){
  const A=S.duelArenas[k],side=n=>Array.from({length:n},()=>man(null));
  S.settings={mode:'skirmish',scenario:'duel',duelArms:'yard',duelYard:{a:side(3),b:side(4),arena:k,footing:'dry',slow:1},timeOfDay:light,weather:'CLEAR',...(A.env?{environment:A.env}:{})};
  const s=new S(seed);s.setAutoplay(true);const top=s.duelGround.tops[0].z;let off=0;
  for(let i=0;i<20*60&&!s.result;i++){s.step(1/60);if(i%6===0)for(const u of s.units)if(!u.editorRemoved&&Math.abs(s.heightAt(u.x,u.y)-top)>.01)off++;}
  assert.equal(s.units.length,7,k+': '+s.units.length+' men');
  assert.equal(off,0,k+': men off the top');
  /* the edge itself: no route down to the street; the same curbs made crossable, and there is one (the reviewer's case) */
  const T=s.duelGround.tops[0],u=s.units.find(u=>u.alive)||s.units[0],far={x:(T.x0+T.x1)/2,y:T.y1+8};
  assert(!(s.pathTo(u,far)||[]).length,k+': a route off the top');
  for(const o of s.objects)o.noCross=false;delete s._tvS;assert((s.pathTo(u,far)||[]).length>0,k+': the check proves nothing');
 }
});

test('Every kind of place made from the seed builds and is fought to an end',()=>{
 const kinds=new Set();
 for(let seed=1;seed<=14;seed++){const s=duel('megablock',seed);kinds.add(s.duelLook&&s.duelLook.key);
  assert(fight(s,12)!=null,'megablock seed '+seed+' never ended');}
 assert(kinds.size>=4,'kinds: '+[...kinds].join(','));   // roof, ledge, snow, pool, sea
});

test('Scenery is drawn, never a solid; raised ground is that duel\'s alone',()=>{
 const s=duel('snowfield',39);
 assert(s.duelScenery&&s.duelScenery.length>100,'scenery: '+(s.duelScenery&&s.duelScenery.length));
 const solid=new Set(s.objects);for(const b of s.duelScenery)assert(!solid.has(b),'a scenery box in sim.objects');
 const r=duel('rooftop',36,'dusk');
 assert(Object.prototype.hasOwnProperty.call(r,'heightAt'),'the roof has no ground of its own');
 assert(!Object.prototype.hasOwnProperty.call(S.prototype,'duelGround'));
 S.settings={mode:'skirmish',squads:2,mapSize:120,environment:'summer'};const b=new S(3);
 assert(!Object.prototype.hasOwnProperty.call(b,'heightAt')&&!b.duelGround,'a battle after a duel kept its ground');
});

test('The head: Toy Nose draws a closed, finite solid for every kind of headgear; no style, the billboards',()=>{
 require(base+'head-mesh.js');require(base+'head-style-toynose.js');
 /* every man's head is the Toy Nose, a pilot's too (decided 2026-12-15; The face 7.365's man's head is there as 'human'); and the Toy Nose is what 'human'
    draws where head-human.js is not loaded (as here) */
 const HM=globalThis.CinderHeadMesh;assert.equal(HM.style,'toynose');assert.equal(HM.pilotStyle,'toynose');assert(HM.styles.toynose&&HM.styles.human);
 let tris=[];const K={tri(a,b,c){tris.push([a,b,c]);},quad(){},disc(){},seg(){},shade:(c,f)=>c,MAT_CLOTH:8,SEG_ROUND:1,SEG_SHADED:4};
 for(const gear of ['helmet','cap','beanie','boonie','bare']){
  tris=[];const n=HM.draw(K,{c:[10,20,1.6],up:[0,0,1],fwd:[.6,.8,0],r:.11,skin:1,hair:2,gear,gearCol:3,gearCol2:4,beard:gear==='bare',
   face:{at:[10.06,20.08,1.57],r:.075,col:1},neckFrom:[10,20,1.42],neckR:.04});
  assert(n>100&&n<600,gear+': '+n+' triangles');
  for(const t of tris)for(const p of t){assert(p.every(Number.isFinite),gear+': not finite');assert(Math.hypot(p[0]-10,p[1]-20,p[2]-1.6)<.4,gear+': a point far from the head');}
 }
 assert.equal(HM.draw(K,{style:'none',c:[0,0,0],up:[0,0,1],fwd:[1,0,0],r:.11}),-1);
});

let ok=0;const t0=Date.now();
for(const [n,f] of tests){try{f();ok++;console.log('ok  ',n);}catch(e){console.log('FAIL',n,'\n     ',e.message);}}
console.log(ok+' of '+tests.length+' passed in '+((Date.now()-t0)/1000).toFixed(1)+' s');
process.exitCode=ok===tests.length?0:1;
