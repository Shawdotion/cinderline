/* The Stronghold 7.0.3: shapes and directions. The house is drawn on the route-finder's grid and every room can be
   reached once its doors are open; a locked door takes more than one blow and is open after; a match is fought to an
   end with a tally; a man does not fire through his own wounded lying in front of him (S.downInLineModel); a man who
   knows his own stun grenade is coming is stunned less than one who does not (S.stunAvertModel); a room is darker than
   the street by day, the windowless corridor darker than a room with windows (S.interiorLightModel).
   node tests/test-stronghold-703.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
function match(spec,seed){const set=S.strongholdSettings(spec);set.stronghold.seed=seed;S.settings=JSON.parse(JSON.stringify(set));const s=new S(seed);s.setAutoplay(true);return s;}

test('the house is on the walking grid and every room can be reached once its doors are open',()=>{
 for(const size of ['cottage','house','villa'])for(const seed of [3,11]){
  const s=match({size,hostages:2},seed),b=s.buildings[s.stronghold.b];
  assert.ok(b.rooms.length>=5,size+' has its rooms');
  for(const d of b.doors)assert.equal(d.axis==='h'?d.x%1:d.y%1,0,'door on a whole metre: '+d.label);
  assert.ok(b.front&&b.back&&b.front.exterior&&b.back.exterior,'a front and a back door');
  assert.ok(s.leafOn(b.front)&&s.leafOn(b.front).locked,'the front door is shut and locked');
  for(const rec of s.leaves)s.openLeaf(rec,'open',null);
  const out={x:b.front.x,y:b.front.y+2.5,team:0};
  for(const r of b.rooms){const p=s.floorIn(r,{x:r.cx,y:r.cy}),path=s.pathTo(out,p);assert.ok(path&&path.length,size+' seed '+seed+': a way to the '+r.label);}
 }
});

test('a locked door takes more than one blow, and is open after',()=>{
 const s=match({},5),b=s.buildings[s.stronghold.b],rec=s.leafOn(b.front);
 const blow=S.doorLeafModel.blow.ram[0];
 assert.ok(rec.strength>blow,'a deadbolted door is more than one blow of a ram');
 assert.ok(s.blocked(b.front.x,b.front.y,.3),'shut, the doorway is blocked');
 s.openLeaf(rec,'ram',null);
 assert.equal(s.leafOn(b.front),null);
 assert.ok(!s.blocked(b.front.x,b.front.y,.3),'open, it is a way in');
});

test('a match is fought to its own end, with a tally',()=>{
 const s=match({assault:'swat',holders:'gang'},21);
 for(let i=0;i<30*400&&!s.result;i++)s.step(1/30);
 assert.ok(s.result,'it ends');
 const T=s.stronghold.tally;
 assert.ok(T&&T.why&&T.hostages.n===2,'the tally says how it went');
 assert.ok(T.breach!=null,'the door went in');
 assert.ok(T.hostages.out+T.hostages.dead+T.hostages.inside===2,'every hostage is accounted for');
});

test('a man does not fire through his own wounded lying in front of him',()=>{
 const s=match({},5);
 const [a,c]=s.units.filter(u=>u.team===0&&!u.hostage),e=s.units.find(u=>u.team===1);
 Object.assign(a,{x:30,y:30,posture:'stand'});Object.assign(e,{x:38,y:30,posture:'prone'});
 Object.assign(c,{x:33,y:30.1,posture:'prone',alive:false,incapacitated:true});
 assert.ok(s.ownDownInLine(a,e),'the wounded man is in the line');
 S.downInLineModel.on=false;assert.equal(s.ownDownInLine(a,e),null,'off, as before');S.downInLineModel.on=true;
});

test('a man who knows his own stun grenade is coming is stunned less',()=>{
 const s=match({},5);
 const [a,c,t]=s.units.filter(u=>u.team===0&&!u.hostage);
 for(const u of [a,c]){Object.assign(u,{x:20,y:5,posture:'stand',stunUntil:0});}
 c.x=21;t.x=60;t.y=5;
 a._burstExpectedUntil=s.time+5;c._burstExpectedUntil=0;
 s.stunGrenade({x:21,y:7,team:0,owner:t.id,kind:'FLASH'});
 assert.ok((a.stunUntil||0)<(c.stunUntil||0),'the one who expected it is stunned less ('+(a.stunUntil||0).toFixed(2)+' against '+(c.stunUntil||0).toFixed(2)+')');
});

test('by day a room is darker than the street, the corridor darker than a room with windows',()=>{
 const s=match({timeOfDay:'day'},5);s.step(1/30);
 const b=s.buildings[s.stronghold.b],corr=b.rooms.find(r=>r.kind==='corridor');
 const lit=b.rooms.filter(r=>b.windows.some(w=>w.room===r.id)&&r.kind!=='corridor');
 const lux=r=>s.luxAt({x:r.cx,y:r.cy,z:1});
 const street=s.luxAt({x:b.x,y:b.y+b.d/2+5,z:1});
 assert.ok(lit.every(r=>lux(r)<street*.25),'a room with windows has less than a quarter of the street\'s light');
 assert.ok(lux(corr)<Math.max(...lit.map(lux)),'the corridor is darker than the brightest room');
 S.interiorLightModel.on=false;assert.ok(Math.abs(lux(corr)-street)<1,'off, the day is the day indoors as out');S.interiorLightModel.on=true;
});

let failed=0;
for(const [n,f] of tests){try{f();console.log('ok  ',n);}catch(e){failed++;console.log('FAIL',n,'\n     ',e.message);}}
console.log(failed?failed+' of '+tests.length+' failed':'all '+tests.length+' passed');
process.exit(failed?1:0);
