/* Engine 6.0 — what the review of the edition found, put right and held there.

   Exactness, not golden numbers. The sight workers kept a stale copy of any structure the battle reshaped without
   changing how many there were: a car a tank drives over is flattened from 1.4 m to 0.55 (trees.js), and the workers
   went on answering lines against the car as it had been, so that a convoy battle fought with two workers parted
   from the same battle fought without them at 105 s (a line from man 24 to man 40 at 93 s, seen past the flattened
   car by the battle, hidden by the workers). That was so in 5.9 too; the check of the workers' first batches had long
   finished. Here the convoy is fought with workers and every batch checked line by line, and it must be the battle
   fought without them, with at least one car flattened while the workers were answering. And the relief: a feature
   changed where it lies says so (battlefield.js, THE RULE for the relief), and the probe and the workers follow; the
   workers, sent the ground again, take each box the battle keeps as the battle keeps it, raised on the ground as it
   was when it was made, as the battle never raises a kept box again (a line to a tank parted on the first batch
   after the ground was changed until they did, and a hill put down in the sandbox would have done the same).
   Runs in about a minute. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
process.env.CINDERLINE_SIGHT_WORKERS=process.env.CINDERLINE_SIGHT_WORKERS||'2';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
const S=CinderSim.Simulation,P=S.prototype,POOL=S.sightWorkerPool;
let n=0;const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const tac={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',drones:1,factions:['coalition','federation']};
const CONVOY={...tac,squads:4,mapSize:240,mode:'skirmish',scenario:'convoy',environment:'woodland',armour:'auto',transport:'seeded'};
const make=(set,seed)=>{S.settings=JSON.parse(JSON.stringify(set));const s=new S(seed);s.setAutoplay(true);return s;};
/* Every bit of the battle every five seconds, as the proof harness takes it. */
const f64=new Float64Array(1),u32=new Uint32Array(f64.buffer);
function fight(s,secs,each){
 let h=0x811c9dc5;const U=v=>{h^=v;h=Math.imul(h,16777619)>>>0;};
 const N=v=>{if(typeof v!=='number'){T(String(v));return;}f64[0]=v;U(u32[0]);U(u32[1]);};
 const T=v=>{const t=String(v);for(let i=0;i<t.length;i++)U(t.charCodeAt(i));U(0x7f);};
 const out=[];
 for(let i=0;i<Math.round(secs*30)&&!s.result;i++){
  s.step(1/30);each?.(s,i);
  if(i%150===149){
   for(const u of s.units){N(u.x);N(u.y);N(u.hp);N(u.facing);N(u.head);N(u.fatigue);N(u.suppression);T(u.alive);T(u.posture);T(u.intent);T(u.aimTarget);}
   for(const v of s.vehicles||[]){N(v.x);N(v.y);N(v.angle);N(v.hp);}
   for(const o of s.objects)N(o.hp);
   N((s.projectiles||[]).length);N(s.units.length);N(s.objects.length);
   out.push(Math.round(s.time)+':'+h.toString(16));
  }
 }
 return out;
}
async function workersReady(){
 const t=Date.now();
 if(!POOL.started)P.postSightBatch.call(make({mode:'battle',mapSize:180,environment:'winter'},1),{dup:true});
 while(POOL.ready<POOL.size&&Date.now()-t<30000)await new Promise(r=>setTimeout(r,50));
 return POOL.size>0&&POOL.ready===POOL.size;
}

test('A convoy fought with sight workers, every line they answer checked, is the convoy fought without them: the cars the tanks flatten are flattened for the workers too',async()=>{
 const was=POOL.broken,checks=POOL.checks;
 try{
  /* Without workers (they are started, and come up, meanwhile). */
  POOL.broken=true;
  const plain=fight(make(CONVOY,4),110);
  assert(await workersReady(),'the worker threads never came up');
  /* With them, every batch checked against the battle's own answers; and where a structure is reshaped with the
     list the same length, noted with whether the workers were in use. */
  POOL.broken=false;POOL.checks=Infinity;POOL.mismatches=0;POOL.first=null;
  const s=make(CONVOY,4);
  let posted=0,shape=null;const flattened=[];
  const post=s.postSightBatch;s.postSightBatch=function(b){const r=post.call(this,b);if(r)posted++;return r;};
  const look=x=>x.objects.map(o=>o.h);
  const withWorkers=fight(s,110,(x)=>{
   const now=look(x);
   if(shape&&now.length===shape.length)for(let i=0;i<now.length;i++)if(now[i]<shape[i]&&x.objects[i].flattened)flattened.push({t:+x.time.toFixed(2),i,was:shape[i],now:now[i],posted});
   shape=now;
  });
  assert.equal(POOL.mismatches,0,'a worker answered a line differently from the battle: '+JSON.stringify(POOL.first));
  assert(!POOL.broken&&posted>1000,'the workers were not used: '+posted+' batches');
  assert(flattened.some(f=>f.posted>100),'no car was flattened while the workers were answering, so this proves nothing: '+JSON.stringify(flattened));
  assert.deepEqual(withWorkers,plain,'the convoy with workers is not the convoy without them');
  console.log('  '+posted+' batches answered by the workers, every line checked; cars flattened at '+flattened.map(f=>f.t+' s').join(', ')+'; '+plain.length+' checkpoints alike');
 }finally{POOL.broken=was;POOL.checks=checks;}
});

test('A relief feature changed where it lies, and said so (_reliefVer, _reliefIdx, _reliefMax), is the ground every probe and the workers then see, over few features or many',async()=>{
 for(const few of [true,false]){
  const s=make({mode:'battle',mapSize:240,environment:'winter'},9);
  if(few)s.relief=s.relief.filter(p=>p.h>0).slice(0,20);
  assert(few?s.relief.length<=24:s.relief.length>24);
  let r=7;const R=()=>{r=(1664525*r+1013904223)>>>0;return r/4294967296;};
  const segs=[];for(let i=0;i<3000;i++){const a={x:R()*s.map.w,y:R()*s.map.h,z:0},g=R()*6.283,l=20+R()*160,b={x:a.x+Math.cos(g)*l,y:a.y+Math.sin(g)*l,z:0};
   a.z=s.heightAt(a.x,a.y)+.4+R()*1.4;b.z=s.heightAt(b.x,b.y)+.4+R()*1.4;segs.push([a,b]);}
  const same=what=>{let hits=0;for(const [a,b] of segs){const x=s.groundHit(a,b),y=s.groundHitReference(a,b);assert(x===null&&y===null||!!(x&&y&&Object.is(x.t,y.t)),what);if(y)hits++;}return hits;};
  const before=same('as built');
  const key0=JSON.stringify([s._reliefVer]);
  /* Every rise three times as high, where it lies; and said so. */
  for(const p of s.relief)if(p.h>0)p.h*=3;
  s._reliefVer=(s._reliefVer|0)+1;s._reliefIdx=null;s._reliefMax=null;
  const after=same('every rise tripled in place');
  assert(after>before,'the higher ground hid no more lines ('+before+' then '+after+'), so this proves nothing');
  assert.notEqual(JSON.stringify([s._reliefVer]),key0);
  console.log('  '+(few?'20':s.relief.length)+' features: '+segs.length+' probes the reference\'s before and after ('+before+' then '+after+' meeting the ground)');
 }
 /* The workers hold a copy of the ground: said so, it is sent to them again, and every line they answer after is the
    battle's. */
 const was=POOL.broken,checks=POOL.checks;
 try{
  POOL.broken=false;POOL.checks=Infinity;POOL.mismatches=0;
  assert(await workersReady(),'the worker threads never came up');
  const s=make({mode:'battle',mapSize:240,environment:'winter',armour:'full',transport:'full'},9);
  let posted=0;const post=s.postSightBatch;s.postSightBatch=function(b){const r=post.call(this,b);if(r)posted++;return r;};
  fight(s,4);const W=s._sightWorld;
  assert(W&&POOL.size>0&&!POOL.broken,'the workers were not answering');
  for(const p of s.relief)if(p.h>0)p.h*=3;
  s._reliefVer=(s._reliefVer|0)+1;s._reliefIdx=null;s._reliefMax=null;
  posted=0;fight(s,6);
  assert.equal(POOL.mismatches,0,'a worker answered a line on the old ground: '+JSON.stringify(POOL.first));
  assert(posted>100,'the workers answered only '+posted+' batches on the new ground');
  assert(s._sightWorld!==W,'the ground was changed and said so, and the workers were not sent it again');
  /* A hill put down in the middle of the field, as the sandbox puts one down: under walls and hulls already boxed. */
  const W2=s._sightWorld;s.relief.push({x:s.map.w/2,y:s.map.h/2,r:30,h:4});
  posted=0;fight(s,6);
  assert.equal(POOL.mismatches,0,'a worker answered a line without the hill: '+JSON.stringify(POOL.first));
  assert(s._sightWorld!==W2&&!POOL.broken&&posted>100,'the hill was not sent, or the workers stopped answering ('+posted+' batches)');
  console.log('  with workers: every line checked after the ground was changed in place and after a hill was put down, none differs');
 }finally{POOL.broken=was;POOL.checks=checks;}
});

(async()=>{
 for(const [name,f] of tests){await f();console.log('PASS '+name);n++;}
 console.log(n+' Engine 6.0 review fixes checked');
 process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
