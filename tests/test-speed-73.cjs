/* Speed 7.3: the same battles, for less. Shape and direction: that every battle switch of the edition is there and on;
   that a battle fought with all of them on is the same battle to the bit as with all of them off, and that the checks
   at the trigger were asked in it; and that those checks keep squares of their own (men-index.js ownSquares), so that
   asking them never changes the moment the shared squares are made (beliefs.js takes every man in those as a watcher),
   while a holdout's push makes their own again and leaves the shared alone, as 7.2 did. The lanes' own tests are
   test-speed-move-73.cjs, test-speed-draw-73.cjs and test-load-73.cjs; the proof is the 11 and 9 battles against v7.2.
   node tests/test-speed-73.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,MEN=S.menIndexModel;
const SWITCHES=['speedPerceive','speedFire','speedMinds','speedMove','speedUpkeep'];
const SET={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',drones:1,factions:['coalition','federation'],
 environment:'woodland',mode:'skirmish',mapSize:240,squads:6,armour:'auto',transport:'seeded',fireSupport:'combined'};
const f64=new Float64Array(1),u32=new Uint32Array(f64.buffer);
const make=seed=>{S.settings=JSON.parse(JSON.stringify(SET));const s=new S(seed);s.setAutoplay(true);return s;};
/* A battle's digest at every step: where every man is, his state and what he is doing. A NaN counts as one value: its
   sign is the engine's choice, not the battle's. */
function fight(seed,secs){
 const s=make(seed);
 let h=0x811c9dc5;
 const mixU=v=>{h^=v;h=Math.imul(h,16777619)>>>0;},mixS=v=>{const t=String(v);for(let i=0;i<t.length;i++)mixU(t.charCodeAt(i));mixU(0x7f);};
 const mixN=v=>{if(typeof v!=='number'){mixS(v);return;}if(v!==v){mixU(0x7ff8);return;}f64[0]=v;mixU(u32[0]);mixU(u32[1]);};
 for(let i=0;i<secs*30&&!s.result;i++){s.step(1/30);
  for(const u of s.units){mixN(u.x);mixN(u.y);mixN(u.hp);mixN(u.facing);mixN(u.head);mixS(u.alive);mixS(u.posture);mixS(u.intent);mixS(u.aimTarget);}}
 return{s,digest:h.toString(16),fired:s.units.reduce((n,u)=>n+(u.person&&u.person.roundsFired||0),0)};
}
const setAll=on=>{for(const k of SWITCHES)S[k].on=on;};
let n=0;
function test(name,f){f();n++;console.log('ok '+n+' - '+name);}

test('every battle switch of the edition is there and on',()=>{
 for(const k of SWITCHES)assert.equal(S[k]&&S[k].on,true,k+' is not on');
});

test('a battle with every switch on is the same battle to the bit as with every switch off, and the trigger\'s checks were asked',()=>{
 setAll(true);
 const f0=MEN.fireBuilt,on=fight(3,25),asked=MEN.fireBuilt-f0;
 setAll(false);
 const off=fight(3,25);
 setAll(true);
 assert.ok(on.fired>0,'nobody fired: the checks at the trigger were not tried');
 assert.ok(asked>0,'the checks at the trigger never made their squares');
 assert.equal(on.digest,off.digest,'switched on, the battle is another battle');
 assert.equal(on.fired,off.fired);
});

test('the trigger\'s checks keep their own squares: the shared ones are made when 7.2 made them, and a push makes only theirs again',()=>{
 setAll(true);
 const s=make(3);for(let i=0;i<30;i++)s.step(1/30);
 const u=s.units.find(v=>!v.vehicle&&v.alive);
 s.menIndexStale();
 const b0=MEN.built,f0=MEN.fireBuilt;
 s.menNearBox(u.x,u.y,5,[]);s.menInBand(u.x,u.y,1,0,30,.5,.05,[]);
 assert.equal(MEN.built,b0,'asking the trigger\'s checks made the shared squares');
 assert.equal(MEN.fireBuilt,f0+1,'the trigger\'s squares were not made once for its two questions');
 s.menNear(u.x,u.y,5,[]);
 assert.equal(MEN.built,b0+1,'the shared squares were not made at their own next question');
 s.menShifted(u);
 s.menNearBox(u.x,u.y,5,[]);
 assert.equal(MEN.fireBuilt,f0+2,'a push did not make the trigger\'s squares again');
 s.menNear(u.x,u.y,5,[]);
 assert.equal(MEN.built,b0+1,'a push made the shared squares again, which 7.2 did not');
});

console.log(n+' passed');
