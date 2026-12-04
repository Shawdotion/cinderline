/* One copy 7.177: the field copied once for all the sight workers, as numbers in memory the threads share
   (sight-workers.js packRecords, S.unpackRecords, packRelief, S.relinkRelief).

   Shape and direction: that a record made again from its numbers is the record postMessage would have made (the same
   keys in the same order, the same values, the odd ones sent as they are); that the copy a worker makes of a battle's
   field is the same packed or not, caught at the same instant, the ground's lists pointing at its own relief as before;
   and that real workers given the packed copy answer every line of every batch as the battle does. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
process.env.CINDERLINE_SIGHT_WORKERS='2';process.env.CINDERLINE_SIGHT_CHECKS='all';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,P=S.prototype,POOL=S.sightWorkerPool,PACK=S.sightPackModel;
const tests=[];const test=(name,f)=>tests.push([name,f]);
/* The same keys in the same order, and the same value by SameValue (NaN is NaN, -0 is not 0), all the way down. */
function same(a,b,p){
 if(typeof a!==typeof b)throw new Error(p+': '+typeof a+' against '+typeof b);
 if(a===null||typeof a!=='object'){if(!Object.is(a,b))throw new Error(p+': '+String(a)+' against '+String(b));return;}
 if(ArrayBuffer.isView(a)){assert.equal(a.length,b.length,p);for(let i=0;i<a.length;i++)if(!Object.is(a[i],b[i]))throw new Error(p+'['+i+']');return;}
 if(a instanceof Set||a instanceof Map){assert.equal(a.size,b.size,p);return;}
 assert.equal(Object.keys(a).join(),Object.keys(b).join(),p+': keys');
 for(const k of Object.keys(a))same(a[k],b[k],p+'.'+k);
}
function battle(seed,env){S.settings={mode:'battle',squads:6,mapSize:240,environment:env,armour:'full',transport:'full'};const s=new S(seed);s.setAutoplay(true);return s;}

test('a record made again from its numbers is the one postMessage makes, and the odd ones go as they are',()=>{
 class Thing{constructor(){this.x=1;}}
 const proto=JSON.parse('{"__proto__":{"x":1},"y":2}');
 const list=[{x:1,y:-0,z:NaN,w:Infinity,on:true,off:false,no:null,none:undefined,name:'hedge'},
  {x:2,y:3,z:4,w:5,on:false,off:true,no:null,none:undefined,name:'wall'},
  {a:1,in:{b:2,c:'x',d:undefined}},
  null,undefined,
  {a:1,in:{b:2,deep:{c:3}}},       // a record inside a record inside it
  {a:[1,2,3]},                     // an array
  new Thing(),                     // not a plain record
  proto,                           // a key named __proto__
  {y:2,x:1},{x:1,y:2},{x:3,y:4}];  // shapes that change from one record to the next
 const Pk=S.packRecords(list.length,i=>list[i]);
 const back=S.unpackRecords(Pk),want=structuredClone(list);
 for(let i=0;i<list.length;i++)same(back[i],want[i],'['+i+']');
 assert.deepEqual(Pk.odd.map(([i])=>i),[5,6,7,8],'the odd ones are sent by themselves');
 assert.equal(Pk.shapes.length,5,'each shape of keys kept once');
 assert.ok(Pk.v.buffer instanceof SharedArrayBuffer,'the numbers are in memory the threads share');
});

test('the copy a worker makes of the field is the same packed or not, caught at the same instant',()=>{
 /* The world as postSightBatch posts it, packed and then not, at the first batch: a stand-in worker that keeps it. */
 const keep=Object.assign({},POOL);let caught=[],pair=null;
 const fake={postMessage(m){if(m.type==='world')caught.push(structuredClone(m.world));if(m.type==='batch')Atomics.add(POOL.c,0,1);}};
 Object.assign(POOL,{started:true,size:1,ready:1,workers:[fake],c:new Int32Array(new SharedArrayBuffer(8)),broken:false,out:null,checks:0});
 const post=P.postSightBatch;
 P.postSightBatch=function(b){if(pair)return post.call(this,b);
  PACK.on=true;post.call(this,b);this.waitSightBatch(b);const A=caught.pop();
  this._sightWorld=null;POOL.out=null;PACK.on=false;const r=post.call(this,b);PACK.on=true;pair=[A,caught.pop()];return r;};
 /* As sight-worker.js world() makes it */
 const copy=w=>{const R=Object.create(S.prototype);Object.assign(R,w.terrain);S.relinkRelief(R,w);R.objects=w.pack?S.unpackRecords(w.pack):w.objects;return R;};
 try{
  const s=battle(3,'winter');for(let i=0;i<600&&!pair;i++)s.step(1/30);
  assert.ok(pair,'a batch was posted');
  const [A,B]=pair;
  assert.ok(A.pack&&A.objects===null&&A.reliefPack&&A.terrain.relief===null,'packed: no structure and no relief feature sent as an object');
  assert.equal(A.pack.odd.length,0,'every box packed');
  const RA=copy(A),RB=copy(B);
  same(RA.objects,RB.objects,'objects');same(RA.relief,RB.relief,'relief');
  for(const k of ['_groundBake','_roadBed','buildings','channels','_chanIndex'])if(RA[k]!=null||RB[k]!=null)same({...RA[k],src:0,gone:0},{...RB[k],src:0,gone:0},k);
  const links=R=>[R._groundBake&&R._groundBake.src===R.relief,R._roadBed&&R._roadBed.src===R.relief,R._roadBed&&[...R._roadBed.gone].map(f=>R.relief.indexOf(f)).join()];
  assert.deepEqual(links(RA),links(RB),'the bake and the bed point at the copy\'s own relief, and the bed\'s graded features are its own');
  assert.ok(RA._roadBed&&RA._roadBed.gone.size>0,'a bed with graded features, so the last is a test');
 /* the pool as it was; out (a batch still out) is not one of its keys until a batch is posted, so it is put back by hand,
    or the next battle waits for the stand-in's last batch for ever */
 }finally{P.postSightBatch=post;Object.assign(POOL,keep);POOL.out=null;}
});

test('real workers given the packed copy answer every line of every batch as the battle does',async()=>{
 const s=battle(7,'urban'),w0=PACK.stats.worlds||0;
 /* the workers load while the battle steps; then every batch is checked line for line (CINDERLINE_SIGHT_CHECKS=all) */
 const t=Date.now();while((!POOL.started||POOL.ready<POOL.size)&&Date.now()-t<60000){s.step(1/30);await new Promise(r=>setTimeout(r,20));}
 assert.equal(POOL.size,2);assert.equal(POOL.ready,2,'the workers loaded');
 for(let i=0;i<450&&!s.result;i++)s.step(1/30);
 const W=s._sightWorld;
 assert.ok((PACK.stats.worlds||0)>w0&&PACK.on,'the field went to the workers packed');
 assert.equal(POOL.broken,false,'no worker stood down');assert.equal(POOL.mismatches,0);
 assert.ok(W&&W.checked>=100,'batches checked line for line: '+(W&&W.checked));
});

test('a worker that never answers is stood down after the wait, and the battle answers its lines itself',()=>{
 /* the stand-in takes every message and answers none, as a worker that died would */
 const keep=Object.assign({},POOL),silent={postMessage(){}};
 Object.assign(POOL,{started:true,size:1,ready:1,workers:[silent],c:new Int32Array(new SharedArrayBuffer(8)),broken:false,out:null,checks:0,waitMs:300,stalls:0,buf:null,capL:0,capT:0,capN:0});
 try{
  const s=battle(11,'woodland'),t0=Date.now();
  for(let i=0;i<240&&!POOL.stalls;i++)s.step(1/30);
  const at=s.time;for(let i=0;i<60;i++)s.step(1/30);
  assert.equal(POOL.stalls,1,'stood down once');assert.equal(POOL.broken,true);
  assert.ok(Date.now()-t0<60000,'within the wait, not for ever');
  assert.ok(s.time>at+1.9,'the battle went on');
  /* the batch the battle wrote down last is its own: answered, nothing left out with a worker */
  const b=s._sightNext;assert.ok(b&&b.answers&&!b.pending,'the lines answered here');
  const own=s.solveSightBatch(b);assert.ok(own.every((x,i)=>x===b.answers[i]),'as the battle answers them');
 }finally{Object.assign(POOL,keep);POOL.out=null;}
});

(async()=>{let n=0;
 for(const [name,f] of tests){try{await f();n++;console.log('ok  - '+name);}catch(e){console.log('FAIL - '+name+'\n      '+String(e&&e.stack||e).split('\n').slice(0,3).join('\n      '));}}
 console.log(n===tests.length?n+' passed':(tests.length-n)+' of '+tests.length+' failed');
 for(const w of POOL.workers)try{w.terminate();}catch(e){}
 process.exit(n===tests.length?0:1);
})();
