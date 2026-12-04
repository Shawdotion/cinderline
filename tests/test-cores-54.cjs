/* Cores 5.4 — the sight lines men will need, worked out before they need them, on the machine's other cores.

   Shape and direction, not golden numbers: that nearly every line a man looks round with was worked out at the end of
   the step before, and is the line operations.js would have given then; that a man who looks round when nobody
   expected him to still sees (his lines worked out on the spot); that the same battle comes out with worker threads
   and without them, to the last digit; that a single answer from the workers that differs from the battle's own
   stands the workers down and the battle's answer is used; and that a battle stepped in one unbroken loop, as
   bench.cjs steps it, still finds its workers once they have loaded. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
process.env.CINDERLINE_SIGHT_WORKERS=process.env.CINDERLINE_SIGHT_WORKERS||'2';
const assert=require('node:assert/strict');
const fs=require('node:fs'),crypto=require('node:crypto');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
const S=CinderSim.Simulation,P=S.prototype,POOL=S.sightWorkerPool;
let n=0;const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
function battle(seed,squads=6,map=240,vehicles){
 S.settings={mode:'battle',squads,mapSize:map,environment:'winter',...(vehicles?{armour:'full',transport:'full'}:{})};
 const s=new S(seed);s.setAutoplay(true);return s;
}
function run(s,secs){const end=s.time+secs;while(s.time<end&&!s.result)s.step(1/30);}
const num=v=>typeof v==='number'?v.toPrecision(17):String(v);
function digest(s){
 const h=crypto.createHash('sha1');h.update(s.seed+'|'+num(s.time)+'|'+JSON.stringify(s.stats));
 for(const u of s.units)h.update([u.id,num(u.x),num(u.y),num(u.hp),u.alive,u.posture,num(u.angle),(u.seen||[]).join(','),(u.path||[]).length].join(';'));
 return h.digest('hex');
}
async function workersReady(){
 const t=Date.now();
 while(POOL.ready<POOL.size&&Date.now()-t<30000)await new Promise(r=>setTimeout(r,50));
 return POOL.size>0&&POOL.ready===POOL.size;
}

test('Nearly every line a man looks round with was worked out at the end of the step before',()=>{
 const was=POOL.broken;POOL.broken=true;   // the battle's own thread: the same answers, checked below
 /* (Speed 7.3: with S.speedPerceive on, a look reads a pair the batch says is blocked straight from the batch, without
    _sightPre, so the count below would leave out most of the ready lines. The batch is worked out the same either way;
    the switch only changes how a look reads it, so this is measured with it off.) */
 const SP=S.speedPerceive,spWas=SP&&SP.on;if(SP)SP.on=false;
 try{
  const s=battle(404,8,240,true);
  let asked=0,ready=0,checked=0;
  const pre=s._sightPre;
  s._sightPre=function(a,b){
   const r=pre.call(this,a,b);
   if(this._perceiver===a){asked++;if(r!==undefined)ready++;}
   return r;
  };
  run(s,40);
  /* ...and an answer written down is the line operations.js gives from where everybody was then. */
  const L=s._sightNext;
  assert(L&&L.answers&&L.nL*L.nT,'no lines were written down at the end of the step');
  /* Engine 6.0: a line is a looker's row and a target's column; -1 is a pair not asked (one side, or himself). */
  const src={x:0,y:0,z:0},to={x:0,y:0,z:0},lean={x:0,y:0,z:0},n=L.nL*L.nT;
  for(let i=0;i<n;i+=Math.max(1,Math.floor(n/300))){
   const r=(i/L.nT)|0,c=i-r*L.nT,u=L.L[r],v=L.T[c];
   if(v.team===u.team||v===u){assert.equal(L.answers[i],-1,'pair '+i+' should not have been asked');continue;}
   src.x=L.eyes[r*3];src.y=L.eyes[r*3+1];src.z=L.eyes[r*3+2];to.x=L.bodies[c*3];to.y=L.bodies[c*3+1];to.z=L.bodies[c*3+2];
   lean.x=L.leans[c*3];lean.y=L.leans[c*3+1];lean.z=L.leans[c*3+2];
   const ign=u.vehicle?u:null;
   const seen=!s.losBlocked(src,to,ign,v)?1:L.hasLean[c]&&!s.losBlocked(src,lean,ign,v)?2:0;
   assert.equal(L.answers[i],seen,'line '+i);checked++;
  }
  assert(ready/asked>.95,'only '+ready+' of '+asked+' lines were ready when they were asked for');
  console.log('  '+ready+' of '+asked+' lines were ready ('+(100*ready/asked).toFixed(1)+'%); '+checked+' checked against operations.js');
 }finally{POOL.broken=was;if(SP)SP.on=spWas;}
});

test('A man who looks round when nobody expected him to still sees what is there to see',()=>{
 const was=POOL.broken;POOL.broken=true;
 try{
  const s=battle(91,4,180);
  run(s,25);
  const u=s.units.find(x=>x.alive&&!x.vehicle&&x.team===0);
  /* Nobody wrote lines down for him in this step: he works them out now. */
  s._sightLines=null;
  const before=s.stats.shots;
  s.perceive(u);
  assert(Array.isArray(u.seen),'he did not look');
  const visible=s.units.filter(v=>v.alive&&v.team!==u.team&&s.sight(u,v)).length;
  assert(visible===0||u.spotted&&Object.keys(u.spotted).length,'he had men in sight and noted none of them');
  assert.equal(s.stats.shots,before);
 }finally{POOL.broken=was;}
});

test('With worker threads or without them, the same battle to the last digit',async()=>{
 assert(await workersReady(),'the worker threads never came up');
 for(const [seed,squads,map,veh] of [[404,8,240,false],[11,6,240,true]]){
  const was=POOL.broken;
  POOL.broken=true;const a=battle(seed,squads,map,veh);run(a,45);
  POOL.broken=false;const b=battle(seed,squads,map,veh);run(b,45);
  POOL.broken=was;
  assert.equal(POOL.mismatches,0,'a worker answered differently');
  assert.equal(digest(a),digest(b),'seed '+seed+(veh?' with armour':''));
 }
});

test('One answer from the workers that differs stands them down, and the battle\'s own answer is used',async()=>{
 assert(await workersReady(),'the worker threads never came up');
 const s=battle(7,4,180);run(s,5);
 const batch=s.sightBatch(1/30);
 assert(batch&&batch.nL*batch.nT,'nothing to look at');
 s._sightWorld=null;   // a new copy of the field, checked
 assert(s.postSightBatch(batch),'the batch did not go to the workers');
 assert(batch.check,'the first batch of a field was not to be checked');
 batch.check=batch.check.slice();batch.check[0]=batch.check[0]===1?0:1;   // the battle's answer, made to differ
 const own=batch.check;
 const quiet=console.warn;console.warn=()=>{};
 try{s.waitSightBatch(batch);}finally{console.warn=quiet;}
 assert(POOL.broken,'the workers were not stood down');
 assert.equal(batch.answers,own,'the workers\' answers were used');
 POOL.broken=false;POOL.mismatches=0;
});

test('A battle stepped in one unbroken loop still finds its workers once they have loaded',()=>{
 /* A fresh process, so that the pool starts cold: nothing in the loop ever pauses for a message. */
 const code="const fs=require('node:fs');for(const [,f] of fs.readFileSync('index.html','utf8').matchAll(/<script src=\"([^\"]+)\"/g)){if(f==='portraits.js')break;require('../game/'+f);}"+
  "const S=CinderSim.Simulation,P=S.sightWorkerPool;S.settings={mode:'battle',squads:6,mapSize:240,environment:'winter'};"+
  "const s=new S(404);s.setAutoplay(true);let used=0;const post=s.postSightBatch;s.postSightBatch=function(b){const r=post.call(this,b);if(r)used++;return r;};"+
  "const t=Date.now();while(Date.now()-t<15000&&!used&&!s.result)s.step(1/30);"+
  "console.log(JSON.stringify({used,size:P.size,ready:P.ready,broken:P.broken}));process.exit(0);";
 const r=require('node:child_process').spawnSync(process.execPath,['-e',code],{cwd:base,env:{...process.env,CINDERLINE_SIGHT_WORKERS:'2'},encoding:'utf8',timeout:60000});
 const out=JSON.parse((r.stdout||'').trim().split('\n').pop()||'{}');
 assert.equal(out.size,2,'no workers were started: '+(r.stderr||'').slice(0,300));
 assert(!out.broken,'the workers were stood down');
 assert(out.used>0&&out.ready===2,'the loop never used its workers: '+JSON.stringify(out));
});

(async()=>{
 for(const [name,f] of tests){await f();console.log('PASS '+name);n++;}
 console.log(n+' Cores 5.4 checks passed');
 process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
