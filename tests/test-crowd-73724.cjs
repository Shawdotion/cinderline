/* Faces in the crowd 7.37.24: shapes and directions. In an outbreak the infected a man's look has asked about are bodies
   in the end-of-step batch, as men are; his look takes their lines from it and asks far fewer itself; worked out on two
   worker threads the answers are the battle's own, line for line, every batch checked; which rows go in is the looks'
   doing, so a handle made by a read changes nothing; and the men still see the infected and fight them.
   node tests/test-crowd-73724.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
process.env.CINDERLINE_SIGHT_CHECKS='all';          // every batch a worker answers is checked against the battle's own
process.env.CINDERLINE_SIGHT_WORKERS='2';           // two worker threads, as the page has four
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation,P=S.prototype,LINES=S.sightLineModel;
const tests=[];const test=(n,f)=>tests.push([n,f]);
/* the play hub's evacuation, smaller: a platoon into an overrun town */
function outbreak(seed,men){const M=S.outbreakModel.missions.evacuate;
 S.settings={aiProfile:'tactical',weather:'CLEAR',lighting:'natural',environment:'barren',mode:'skirmish',scenario:'outbreak',
  outbreak:{mission:'evacuate',men,stage:'overrun'},squads:Math.max(3,Math.ceil(men/6)),mapSize:M.map,timeOfDay:M.tod,armour:'none',
  transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',districtStyle:M.ground,compactLayout:'',
  landingPrep:{},factions:['coalition','federation'],season:'auto'};
 const s=new S(seed);s.setAutoplay(true);return s;}
/* how a step's lines of sight were answered: from the batch, or asked in the middle of a look */
function count(s,steps){
 const r={lines:0,batch:0,rowsInBatch:0,batches:0};const sight=P.sight;
 P.sight=function(a,b){r.lines++;if(this._sightPre&&this._sightPre(a,b)!==undefined)r.batch++;return sight.call(this,a,b);};
 try{for(let i=0;i<steps;i++){s.step(1/30);const L=s._sightNext;if(L){r.batches++;for(const t of L.T)if(t&&t.isRow)r.rowsInBatch++;}}}
 finally{P.sight=sight;}
 return r;}

test('the infected a man has made out are in the batch, and his look takes their lines from it',()=>{
 const a=outbreak(7,40);for(let i=0;i<30*20;i++)a.step(1/30);
 const on=count(a,30*5);
 LINES.rows=false;let off;
 try{const b=outbreak(7,40);for(let i=0;i<30*20;i++)b.step(1/30);off=count(b,30*5);}finally{LINES.rows=true;}
 assert.ok(on.rowsInBatch>0,'rows in the batches ('+on.rowsInBatch+' over '+on.batches+')');
 assert.equal(off.rowsInBatch,0,'and none with the rows left out');
 assert.ok(on.batch>on.lines*.5,'most lines a look asks come from the batch ('+on.batch+' of '+on.lines+')');
 assert.ok(on.lines<off.lines*.5,'and a look asks far fewer of them ('+on.lines+' against '+off.lines+')');
});

test('on worker threads every answer is the battle\'s own, and the wall table stays the men\'s size',()=>{
 const POOL=S.sightWorkerPool;
 {
  const s=outbreak(11,30);let rows=0;
  for(let i=0;i<30*25;i++){s.step(1/30);const L=s._sightNext;if(L&&L.pending)for(const t of L.T)if(t&&t.isRow){rows++;break;}}
  assert.ok(POOL.size===2&&POOL.ready===2,'two workers up ('+POOL.ready+')');
  assert.ok(rows>20,'batches with rows in them went to the workers ('+rows+')');
  assert.equal(POOL.broken,false,'no worker answer differed from the battle\'s ('+JSON.stringify(POOL.first)+')');
  assert.equal(POOL.mismatches,0);
  const H=s._losHints;assert.ok(!H||H.w<4096,'the wall table is sized by the men ('+(H&&H.w)+')');
 }
});

test('which infected go in the batch is the looks\' doing: a handle made by a read changes nothing',()=>{
 /* a panel reading a rescue's options makes handles (test-bring-in.cjs); here, a handle for every row at 10 s */
 const digest=s=>{const dv=new DataView(new ArrayBuffer(8));let H=0x811c9dc5;const mix=v=>{dv.setFloat64(0,+v||0);for(let i=0;i<8;i++)H=Math.imul(H^dv.getUint8(i),16777619)>>>0;};
  for(const u of s.units){mix(u.x);mix(u.y);mix(u.angle);mix(u.alive?1:0);}const c=s.Z.c;for(let r=0;r<s.Z.n;r++){mix(c.x[r]);mix(c.y[r]);}mix(s.stats.shots);return H;};
 const run=(read)=>{const s=outbreak(13,30);for(let i=0;i<30*20;i++){if(read&&i===30*10){const Z=s.Z;for(let r=0;r<Z.n;r++)Z.handle(r);}s.step(1/30);}return digest(s);};
 assert.equal(run(true),run(false),'the same battle, every row with a handle or not');
});

test('the men still see the infected, and fight them',()=>{
 const s=outbreak(5,40);let seenRows=0,shots0=s.stats.shots;
 for(let i=0;i<30*40;i++){s.step(1/30);if(i%30===0)for(const u of s.units)if(u.alive&&u.team===0&&u.seen)for(const id of u.seen)if(id>=(S.Z_BASE||16777216))seenRows++;}
 assert.ok(seenRows>50,'men hold infected in sight ('+seenRows+' sightings)');
 assert.ok(s.stats.shots>shots0,'and fire at them ('+(s.stats.shots-shots0)+' shots)');
});

let failed=0;
for(const [n,f] of tests){try{f();console.log('ok  - '+n);}catch(e){failed++;console.log('FAIL - '+n+'\n      '+(e&&e.message));}}
console.log(failed?failed+' of '+tests.length+' failed':'all '+tests.length+' passed');
process.exit(failed?1:0);
