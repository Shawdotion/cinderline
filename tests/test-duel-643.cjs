/* Duel 6.4.3: sides of more than one, and the end of a game announced, not imposed (UPDATE-DUEL-643.md). Shapes; seconds.
   - a side may be a list of fighters: every arena sets them all out, on free ground, a man's breadth apart
   - one a side is the old duel: a list of one fights the same fight as a fighter
   - a side is beaten only when every man on it is down
   - a man with a knife in his hands, outnumbered, has not run out of ammunition (he does not give himself up for it)
   - in the page the world runs on after the result, which is kept as declared, and settles after a minute
   node tests/test-duel-643.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/',html=fs.readFileSync(base+'index.html','utf8');
for(const f of [...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1])){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
const F=(side,body,skill,weapon,nerve)=>({side,body,skill,weapon,nerve});
const N=(n,f)=>Array.from({length:n},()=>Object.assign({},f));
function make(spec,seed){
 S.settings={mode:'skirmish',scenario:'duel',duelArms:'yard',duelYard:Object.assign({slow:1},spec),mapSize:120,environment:'summer'};
 const s=new S(seed);s.setAutoplay(true);return s;
}
function fight(spec,seed,secs){const s=make(spec,seed);for(let i=0;i<(secs||60)*30&&!s.result;i++)s.step(1/30);return s;}
const contacts=s=>(s.meleeLog?s.meleeLog.events:[]).filter(e=>e.kind==='contact');

test('Every arena sets out four a side on free ground, a man\'s breadth apart',()=>{
 for(const k of Object.keys(S.duelArenas)){
  const s=make({arena:k,a:N(4,F('army','average','trained','etool','steady')),b:N(4,F('civilian','average','brawler','batwood','steady'))},1);
  assert.deepEqual([0,1].map(t=>s.units.filter(u=>u.team===t).length),[4,4],k+': four a side');
  for(const u of s.units)assert(!s.blocked(u.x,u.y,.2),k+': man '+u.id+' stands in something at '+u.x.toFixed(2)+','+u.y.toFixed(2));
  for(const u of s.units)for(const v of s.units)if(u.id<v.id)assert(Math.hypot(u.x-v.x,u.y-v.y)>.6,k+': men '+u.id+' and '+v.id+' on top of each other');
  assert.equal(s.units.filter(u=>u.team===0&&u.duelArm==='entrenching tool').length,4,k+': each armed as his own fighter');
 }
});

test('One a side is the old duel: a list of one fights the same fight as a fighter',()=>{
 const a=F('army','wiry','expert','combatknife','cold'),b=F('army','average','expert','combatknife','cold');
 const key=s=>contacts(s).map(e=>e.t.toFixed(3)+':'+e.F+':'+e.out).join(' ');
 const one=fight({arena:'mat',a,b},9,8),list=fight({arena:'mat',a:[a],b:[b]},9,8);
 assert(key(one).length>0,'a fight happened');
 assert.equal(key(list),key(one));
 assert.deepEqual(one.units.map(u=>u.squad),['BLUE DUELLIST','RED DUELLIST']);
});

test('A side is beaten only when every man on it is down',()=>{
 let ended=0;
 for(const seed of [1,2,3]){
  /* stepped as the page steps it (stepSeconds), and given three minutes: with the infected's bodies (Flesh and bone) a
     walker bites only where its mouth gets to, and a cut to the head ends one only through the hindbrain, so three
     walkers against a swordsman take one to three minutes (48 to 86 s at a sixtieth, 2026-12-17). Stepped by a
     thirtieth their holds slip open more often (a hand's slide at the end of a step grows with the step: the 90th
     percentile 5.1 cm at a thirtieth, 1.5 at a sixtieth) and the fight runs longer still. */
  const s=make({arena:'field',a:F('army','wiry','expert','katana','cold'),b:N(3,F('walker'))},seed);
  const h=s.stepSeconds||1/60;for(let i=0;i<180/h&&!s.result;i++)s.step(h);
  if(!s.result)continue;ended++;
  const up=u=>u.alive&&!u.incapacitated,lost=s.result==='VICTORY'?1:0;
  assert.equal(s.units.filter(u=>u.team===lost&&up(u)).length,0,'seed '+seed+': '+s.result+' with men of the beaten side still up');
  assert(s.units.some(u=>u.team!==lost&&up(u)),'seed '+seed+': nobody of the winners is up');
 }
 assert(ended>=2,'decided in '+ended+' of 3 within three minutes');
});

test('A man with a knife, outnumbered, has not run out of ammunition',()=>{
 const s=make({arena:'field',a:F('army','average','trained','combatknife','steady'),b:N(3,F('army','average','trained','combatknife','steady'))},4);
 const u=s.units.find(x=>x.team===0);
 s.units.filter(x=>x.team===1).forEach((v,k)=>{v.x=u.x+3;v.y=u.y-1.5+k*1.5;});
 if(s.rebuildSpatial)s.rebuildSpatial();
 s.sight=()=>true;
 s.resolveSurrender();
 assert(!u.prisoner,'an unhurt man with a knife in his hands gave himself up as if his magazine were empty');
});

test('In the page the world runs on after the result, as declared, and settles after a minute',()=>{
 global.window=globalThis;global.document={readyState:'complete',createElement:()=>({}),getElementById:()=>null,head:{append(){}}};global.requestAnimationFrame=()=>0;
 const step0=S.prototype.step;
 require(base+'run-on.js');
 try{
  const s=make({arena:'mat',a:F('army','average','trained','combatknife','steady'),b:F('civilian','average','untrained','fist','shaky')},3);
  while(!s.result&&s.time<120)s.step(1/30);
  assert(s.result,'decided');
  const r=s.result,why=s.endReason,t=s.time;
  for(let i=0;i<30*30;i++)s.step(1/30);
  assert(s.time>t+29,'the clock ran on ('+(s.time-t).toFixed(1)+' s)');
  assert.equal(s.result,r);assert.equal(s.endReason,why);
  for(let i=0;i<40*30;i++)s.step(1/30);
  const t1=s.time;s.step(1/30);
  assert.equal(s.time,t1,'it settles: no more steps a minute after');
 }finally{S.prototype.step=step0;delete global.document;}
});

let ok=0;const t0=Date.now();
for(const [n,f] of tests){try{f();ok++;console.log('ok  ',n);}catch(e){console.log('FAIL',n,'\n     ',e.message);}}
console.log(ok+' of '+tests.length+' passed in '+((Date.now()-t0)/1000).toFixed(1)+' s');
process.exitCode=ok===tests.length?0:1;
