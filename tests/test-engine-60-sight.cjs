/* Engine 6.0 — sight lines, the same answers sooner.

   Exactness checks, not golden numbers. Every change here claims to give exactly the answer the 5.9 code gave, so
   the checks are: that every sight line a battle asks (a man looked at, a point, a vehicle, a transport; in the
   end-of-step batch or on the spot) gets the 5.9 answer, compared call by call; that a hull struck exactly where the
   one looked at is struck goes the way the original's list of candidates sends it; that the batch, now written down as rows and columns,
   asks the very pairs the 5.4 batch asked, in its order, from the very same points; that a wrong remembered wall
   changes nothing; that the kept copy of the grid follows the battle when a wall falls, moves, or the list of
   structures is swapped under it; that the rule for a kept box is one rule wherever it is written, and that a
   structure reshaped without the grid being rebuilt is caught by the check; that the ground probe gives the
   reference probe's t to the last bit; and that a whole battle, with the narrowings or without them, with sight
   workers or without them, ends the same to the last digit. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
process.env.CINDERLINE_SIGHT_WORKERS=process.env.CINDERLINE_SIGHT_WORKERS||'2';
const assert=require('node:assert/strict');
const fs=require('node:fs'),crypto=require('node:crypto');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
const S=CinderSim.Simulation,P=S.prototype,M=S.losFastModel,POOL=S.sightWorkerPool;
let n=0;const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
function battle(settings,seed){S.settings=settings;const s=new S(seed);s.setAutoplay(true);return s;}
const ARMOUR={mode:'battle',squads:6,mapSize:240,environment:'winter',armour:'full',transport:'full'};
/* The battalion landing: some sixty landing craft, which trucks.js has every man ashore look at as transports. */
const LANDING={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',drones:1,factions:['coalition','federation'],
 environment:'barren',mode:'skirmish',scenario:'landing',compactLayout:'beach',mapSize:240,armour:'none',transport:'none',fireSupport:'mortars',
 squads:8,landingScale:'battalion',landingPrep:{recon:true},coast:'wall',landingDoctrine:'neptune',landingDefence:'period',landingWeight:'followon'};
const WOODS={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',drones:1,factions:['coalition','federation'],
 environment:'woodland',mode:'skirmish',mapSize:300,squads:8,armour:'auto',transport:'seeded',fireSupport:'mortars'};
function run(s,secs){const end=s.time+secs;while(s.time<end&&!s.result)s.step(1/30);}
const num=v=>typeof v==='number'?v.toPrecision(17):String(v);
function digest(s){
 const h=crypto.createHash('sha1');h.update(s.seed+'|'+num(s.time)+'|'+JSON.stringify(s.stats));
 for(const u of s.units)h.update([u.id,num(u.x),num(u.y),num(u.hp),u.alive,u.posture,num(u.angle),num(u.suppression),(u.seen||[]).join(','),(u.path||[]).length].join(';'));
 for(const o of s.objects)h.update(num(o.hp));
 return h.digest('hex');
}
const KEYS=['field','hint','vehicleTargets','points'];
function with59(f){const was=KEYS.map(k=>M[k]);for(const k of KEYS)M[k]=false;try{return f();}finally{KEYS.forEach((k,i)=>M[k]=was[i]);}}
/* The original question, as operations.js asks it of the full nearest-hit ray. */
const slow=function(source,target,ignore,b){const r=this.ray(source,target,ignore);return !!(r&&r.o!==b);};
async function workersReady(){
 const t=Date.now();
 if(!POOL.started)P.postSightBatch.call(battle(ARMOUR,1),{dup:true});
 while(POOL.ready<POOL.size&&Date.now()-t<30000)await new Promise(r=>setTimeout(r,50));
 return POOL.size>0&&POOL.ready===POOL.size;
}

test('Every sight line a battle asks gets the 5.9 answer, call by call: men, points, vehicles and transports, batched or not',()=>{
 const was=POOL.broken;POOL.broken=true;
 const los=P.losBlocked,prot=P.protectedAt,view=P.viewFrom;
 const R={calls:0,man:0,point:0,veh:0,trans:0,mismatch:0,first:null,prot:0,protMismatch:0};
 let inside=false,flip=false,on=true;
 P.losBlocked=function(a,b,ign,t){
  if(inside||!on)return los.call(this,a,b,ign,t);
  inside=true;
  try{
   flip=!flip;let fresh,old;
   if(flip){fresh=los.call(this,a,b,ign,t);old=with59(()=>los.call(this,a,b,ign,t));}
   else{old=with59(()=>los.call(this,a,b,ign,t));fresh=los.call(this,a,b,ign,t);}
   R.calls++;if(t==null)R.point++;else if(typeof t.id==='number'&&this.units[t.id]===t)R.man++;else if((this.transports||[]).includes(t))R.trans++;else if(t.vehicle)R.veh++;
   if(!Object.is(fresh,old)){R.mismatch++;if(!R.first)R.first={time:this.time,t:t&&t.id,fresh,old};}
   return fresh;
  }finally{inside=false;}
 };
 /* protectedAt and viewFrom used to ask the full nearest-hit ray; they now ask the any-strike question. */
 P.protectedAt=function(p,threat,posture){const r=prot.call(this,p,threat,posture);if(threat){const hz=(x,y)=>this.heightAt(x,y);
  const ref=!!this.ray({x:threat.x,y:threat.y,z:hz(threat.x,threat.y)+1.5},{x:p.x,y:p.y,z:hz(p.x,p.y)+(posture==='prone'?.35:posture==='stand'?1.3:.8)});R.prot++;if(ref!==r)R.protMismatch++;}return r;};
 P.viewFrom=function(p,threat,posture){const r=view.call(this,p,threat,posture);if(threat){const hz=(x,y)=>this.heightAt(x,y);
  const ref=!this.ray({x:p.x,y:p.y,z:hz(p.x,p.y)+(posture==='prone'?.4:posture==='crouch'?1.1:1.65)},{x:threat.x,y:threat.y,z:hz(threat.x,threat.y)+1.1});R.prot++;if(ref!==r)R.protMismatch++;}return r;};
 try{
  run(battle(ARMOUR,11),40);run(battle(WOODS,3),25);
  /* The landing craft are in sight of the men ashore once the first wave is in; most lines to them end on the beach,
     and are answered with the ground asked first. */
  on=false;const l=battle(LANDING,3);run(l,14);on=true;M.stats=R.stats={hint:0,miss:0,veh:0,groundFirst:0};run(l,5);
 }
 finally{P.losBlocked=los;P.protectedAt=prot;P.viewFrom=view;POOL.broken=was;M.stats=null;}
 assert(R.stats&&R.stats.groundFirst>1000,'the ground was not asked first: '+JSON.stringify(R.stats));
 assert.equal(R.mismatch,0,'a line differs: '+JSON.stringify(R.first));
 assert.equal(R.protMismatch,0,'protectedAt or viewFrom differs from the full ray');
 assert(R.man>20000&&R.point>500&&R.veh>200&&R.trans>2000&&R.prot>500,'too few lines of some kind: '+JSON.stringify(R));
 console.log('  '+R.calls+' lines ('+R.man+' to men, '+R.point+' to points, '+R.veh+' to vehicles, '+R.trans+' to transports, '+R.stats.groundFirst+' of them answered with the ground asked first) and '+R.prot+' cover questions, all as 5.9');
});

test('A hull struck exactly where the one looked at is struck goes the way the original\'s list of candidates sends it',()=>{
 const was=POOL.broken;POOL.broken=true;
 const s=battle(ARMOUR,5);run(s,1);
 /* Open ground, so that the hulls set down are all there is to strike. */
 let spot=null;
 for(let y=10;y<s.map.h-10&&!spot;y+=2)for(let x=4;x<s.map.w-30&&!spot;x+=2)
  if(!s.objects.some(o=>o.hp>0&&Math.abs(o.x-x-11)<14+o.w/2&&Math.abs(o.y-y)<6+o.d/2))spot={x,y};
 assert(spot,'no open ground');
 /* Two vehicles and two transports whose near faces are the same plane, 18 m from the eye: a line to any of them
    enters all four at the same point. The original takes the structures, then the vehicles, then the transports,
    and the first struck at the nearest point is the one it reports; so a vehicle hides a transport behind the same
    face, an earlier vehicle a later one, an earlier transport a later one, and never the other way about. */
 const x0=spot.x,y0=spot.y,hull=(id,x,w,vehicle)=>({id,team:1,x:x0+x,y:y0,z:0,w,d:3,h:2.4,hp:100,alive:true,vehicle,transport:!vehicle,material:'steel'});
 const V1=hull('tie-v1',20,4,true),V2=hull('tie-v2',19,2,true),T1=hull('tie-t1',19,2,false),T2=hull('tie-t2',20,4,false);
 s.vehicles.push(V1,V2);s.transports.push(T1,T2);
 const stats=M.stats={hint:0,miss:0,veh:0};
 let n=0;const seen={blocked:0,clear:0};
 try{
  for(const off of [0,.5,-.7,1.1])for(const b of [V1,V2,T1,T2])for(const ignore of [null,V1]){
   if(b===ignore)continue;
   const e={x:x0,y:y0+off,z:s.heightAt(x0,y0+off)+1.65},t={x:b.x,y:b.y,z:s.heightAt(b.x,b.y)+(b.vehicle?1.7:1.4)};
   const ref=slow.call(s,e,t,ignore,b),got=s.losBlocked(e,t,ignore,b);
   assert.equal(got,ref,b.id+' from '+off+(ignore?' leaving out '+ignore.id:''));n++;seen[ref?'blocked':'clear']++;}
 }finally{M.stats=null;s.vehicles.splice(s.vehicles.indexOf(V1),2);s.transports.splice(s.transports.indexOf(T1),2);POOL.broken=was;}
 assert(seen.blocked>8&&seen.clear>2,'the ties did not go both ways: '+JSON.stringify(seen));
 assert.equal(stats.veh,n,'some lines went to the original instead');
 console.log('  '+n+' lines to hulls sharing a face, '+seen.blocked+' hidden by an earlier hull and '+seen.clear+' not, as the full ray');
});

test('The batch asks the pairs the 5.4 batch asked, in its order, from the same points, and answers them as operations.js would',()=>{
 const was=POOL.broken;POOL.broken=true;
 try{
  /* The 5.4 batch, written out pair by pair with its own arithmetic. */
  const s=battle({mode:'battle',mapSize:240,environment:'winter'},1);
  /* ...each man's heights by his own stature (physique.js P.bodyK, 1 for the standard man) */
  /* a hull on the chassis (7.27) is moved at the end of the step, after the batch was made: read it where it stood
     when the batch asked (nothing else moves it in a step) */
  const CHon=!!(S.chassisModel&&S.chassisModel.on),pre=new Map(),at=a=>CHon&&a.vehicle&&pre.has(a)?pre.get(a):a;
  const eye=a0=>{const a=at(a0);return{x:a0.lean?a.x+a0.leanX:a.x,y:a0.lean?a.y+a0.leanY:a.y,z:(s.heightAt?.(a.x,a.y)||0)+(a0.vehicle?2:(a0.posture==='prone'?.4:a0.posture==='crouch'?1.1:1.65)*s.bodyK(a0))};};
  const body=b0=>{const b=at(b0);return{x:b.x,y:b.y,z:(s.heightAt?.(b.x,b.y)||0)+(b0.vehicle?1.7:(b0.posture==='prone'?.4:b0.posture==='crouch'?.95:1.4)*s.bodyK(b0))};};
  const leaning=b=>({x:b.x+b.leanX,y:b.y+b.leanY,z:(s.heightAt?.(b.x,b.y)||0)+(b.posture==='prone'?.35:b.posture==='crouch'?1.15:1.55)*s.bodyK(b)});
  const same=(p,a,o)=>Object.is(p.x,a[o])&&Object.is(p.y,a[o+1])&&Object.is(p.z,a[o+2]);
  let asked=0,leans=0,seen=0,batches=0;
  /* Every batch from 5 s on, until one with a man leaning round a corner in it has been checked as well. */
  for(let i=0;i<30*45&&!s.result&&!(leans&&asked>3000);i++){
   if(CHon){pre.clear();for(const u of s.vehicles||[])pre.set(u,{x:u.x,y:u.y});}
   s.step(1/30);const B=s._sightNext;if(s.time<5||!B||!B.answers)continue;batches++;
   for(let r=0;r<B.nL;r++){const u=B.L[r],e=eye(u);assert(same(e,B.eyes,r*3),'eye '+r);
    for(let c=0;c<B.nT;c++){const v=B.T[c],k=r*B.nT+c;
     if(v.team===u.team||v===u){assert.equal(B.answers[k],-1,'pair '+k+' asked');continue;}
     asked++;const t=body(v),l=v.lean&&!v.vehicle?leaning(v):null;
     assert(same(t,B.bodies,c*3),'body '+c);assert.equal(!!l,B.hasLean[c]===1,'lean '+c);if(l){assert(same(l,B.leans,c*3),'lean point '+c);leans++;}
     const ign=u.vehicle?u:null,ans=!slow.call(s,e,t,ign,v)?1:l&&!slow.call(s,e,l,ign,v)?2:0;
     assert.equal(B.answers[k],ans,'answer '+k);if(ans)seen++;}}
  }
  assert(asked>3000&&leans>0,'too little was asked: '+asked+' pairs, '+leans+' leaning');
  console.log('  '+batches+' batches, '+asked+' pairs, '+seen+' seen, '+leans+' with a leaning head: points and answers as the 5.4 batch and the full ray');
 }finally{POOL.broken=was;}
});

test('A wrong remembered wall changes no answer, and a right one is used',()=>{
 const was=POOL.broken;POOL.broken=true;
 try{
  const s=battle(WOODS,7);run(s,20);
  const B=s.sightBatch(1/30);
  const plain=with59(()=>s.solveSightBatch(B));
  const H=S.losHints(s);let r=12345;const R=()=>{r=(1664525*r+1013904223)>>>0;return r/4294967296;};
  for(let i=0;i<H.tab.length;i++)H.tab[i]=R()<.1?0:R()<.05?s.objects.length+5:1+Math.floor(R()*s.objects.length);
  const stats=M.stats={hint:0,miss:0,veh:0};
  let wrong,right;
  try{wrong=s.solveSightBatch(B);right=s.solveSightBatch(B);}finally{M.stats=null;}
  for(let i=0;i<plain.length;i++){assert.equal(wrong[i],plain[i],'pair '+i+' with walls guessed at random');assert.equal(right[i],plain[i],'pair '+i+' with walls remembered');}
  assert(stats.hint>100&&stats.miss>100,'the remembered walls were not tried: '+JSON.stringify(stats));
  console.log('  '+plain.length+' pairs answered alike with random walls and remembered ones; '+stats.hint+' lines ended on a remembered wall');
 }finally{POOL.broken=was;}
});

test('The kept copy of the grid follows the battle: walls felled, moved, frozen, and the list swapped under it',()=>{
 const s=battle(ARMOUR,21);run(s,10);
 const men=s.units.filter(u=>u.alive&&!u.vehicle);
 const lines=[];for(let i=0;i<men.length;i++)for(let j=0;j<men.length;j+=3){const a=men[i],b=men[j];if(a===b)continue;
  lines.push([{x:a.x,y:a.y,z:s.heightAt(a.x,a.y)+1.65},{x:b.x,y:b.y,z:s.heightAt(b.x,b.y)+1.4},b]);}
 const check=what=>{let blocked=0;for(const [e,t,b] of lines){const ref=slow.call(s,e,t,null,b);assert.equal(s.losBlocked(e,t,null,b),ref,what);
  assert.equal(s.losBlocked(e,t,null,null),!!s.ray(e,t),what+' (a point)');if(ref)blocked++;}return blocked;};
 const b0=check('as built');
 /* The walls that block most lines, felled where they stand, the grid not yet tidied. */
 const hits=new Map();for(const [e,t] of lines){const r=s.ray(e,t);if(r&&r.o&&!r.o.terrain)hits.set(r.o,(hits.get(r.o)||0)+1);}
 const top=[...hits].sort((x,y)=>y[1]-x[1]).map(x=>x[0]);
 for(const o of top.slice(0,6))o.hp=0;
 const b1=check('walls felled without a rebuild');
 /* A wall moved and the grid rebuilt; a wall that cannot keep its box (worldBox works it out afresh every time). */
 const o=s.objects.find(o=>o.hp>0&&o.w>2);o.x+=2.5;s.rebuildSpatial();check('a wall moved');
 const shut=top[6];delete shut._wb;Object.preventExtensions(shut);check('a wall that cannot keep its box');
 /* The same structures in a new list; then a list whose places no longer match the grid's structures. */
 s.objects=s.objects.slice();check('the list copied');
 s.objects=s.objects.slice(1);check('the list shifted');assert(s._sightField.foreign,'a shifted list was not noticed');
 s.rebuildSpatial();check('the shifted list rebuilt');
 assert(b0>50&&b1<b0,'the felled walls changed nothing: '+b0+' then '+b1);
 console.log('  '+lines.length+' lines, '+b0+' blocked as built and '+b1+' with six walls felled: every answer the full ray\'s');
});

test('One rule for a kept box: battlefield.js\'s and sim-fastpath.js\'s two copies of it agree on every box of a battle with each of its fields changed in turn, and worldBox hands the kept box back exactly when the rule says it may',()=>{
 /* sim-fastpath.js trusts its copies to say a structure's kept edges are still its box. Changing every number on the
    object and on its box, one at a time, catches a field added to the rule in one place and not the others, whether or
    not any battle ever changes that field. */
 const was=POOL.broken;POOL.broken=true;
 try{
  const s=battle(ARMOUR,17);run(s,8);
  const K=S.worldBoxKept,k1=M.kept,k2=M.keptHull;
  assert(typeof K==='function'&&typeof k1==='function'&&typeof k2==='function','the rule or its copies are not to be found');
  const agree=(o,what)=>{const a=K(o),b=k1(o),c=k2(o);assert(a===b&&a===c,what+': battlefield.js says '+a+', sim-fastpath.js '+b+' and '+c);return a;};
  let boxes=0,changed=0,broke=0;
  for(const o of s.objects.concat(s.vehicles||[],s.transports||[])){
   s.worldBox(o);const c=o._wb;if(!c)continue;
   boxes++;assert(agree(o,'a box just made'),'a box just made is not kept');
   for(const obj of [o,c])for(const key of Object.keys(obj)){
    const v=obj[key];if(typeof v!=='number'||key==='_cc'||key==='_rs')continue;
    obj[key]=v+.25;changed++;
    const kept=agree(o,(obj===c?'its box\'s ':'its ')+key+' changed');
    assert.equal(s.worldBox(o)===c,kept,key+': worldBox and the rule disagree');
    if(!kept)broke++;
    obj[key]=v;o._wb=c;
   }
  }
  assert(boxes>300&&broke>=boxes*6,'too little was changed: '+boxes+' boxes, '+broke+' changes that broke the rule');
  console.log('  '+boxes+' boxes, '+changed+' fields changed one at a time ('+broke+' that the rule must notice): the three agree, and worldBox with them');
 }finally{POOL.broken=was;}
});

test('A structure reshaped without the grid being rebuilt is caught with the check on (operations.js rebuildSpatial, THE RULE), and every answer is right again once it is rebuilt',()=>{
 const was=POOL.broken;POOL.broken=true;
 const s=battle(ARMOUR,21);run(s,10);
 const men=s.units.filter(u=>u.alive&&!u.vehicle);
 const lines=[];for(let i=0;i<men.length;i++)for(let j=1;j<men.length;j+=3){const a=men[i],b=men[j];if(a===b)continue;
  lines.push([{x:a.x,y:a.y,z:s.heightAt(a.x,a.y)+1.65},{x:b.x,y:b.y,z:s.heightAt(b.x,b.y)+1.4},b]);}
 const hits=new Map();for(const [e,t] of lines){const r=s.ray(e,t);if(r&&r.o&&!r.o.terrain)hits.set(r.o,(hits.get(r.o)||0)+1);}
 /* The structure most lines stop on: a wall, not a hull (a vehicle is not in the structures' grid, and with bodies under
    the men, Move 6.1, the hull of a carrier they gather round was the thing most lines met at ten seconds). */
 const top=[...hits].filter(x=>!x[0].vehicle&&!x[0].transport).sort((x,y)=>y[1]-x[1]).map(x=>x[0]);
 M.check=true;
 try{
  for(const [e,t,b] of lines)s.losBlocked(e,t,null,b);
  const o=top[0],h=o.h;o.h=.4;
  assert.throws(()=>{for(const [e,t,b] of lines)s.losBlocked(e,t,null,b);},/reshaped without the grid being rebuilt/,'a wall lowered in place went unnoticed');
  s.rebuildSpatial();
  for(const [e,t,b] of lines)assert.equal(s.losBlocked(e,t,null,b),slow.call(s,e,t,null,b),'after the rebuild');
  o.h=h;s.rebuildSpatial();
 }finally{M.check=false;POOL.broken=was;}
 console.log('  a wall lowered in place stopped the check; after the rebuild '+lines.length+' lines were the full ray\'s');
});

test('The ground probe gives the reference probe\'s t to the last bit, uncapped and capped, over many features or few',()=>{
 let k=0,hits=0;
 for(const [settings,seed,few] of [[WOODS,5,false],[ARMOUR,9,false],[ARMOUR,9,true]]){
  const s=battle(settings,seed);
  if(few)s.relief=s.relief.filter(p=>p.h>0).slice(0,20);
  assert(few?s.relief.length<=24:s.relief.length>24,'the relief is not the size wanted');
  let r=99+seed;const R=()=>{r=(1664525*r+1013904223)>>>0;return r/4294967296;};
  for(let i=0;i<15000;i++){
   const a={x:R()*s.map.w,y:R()*s.map.h,z:(R()-.2)*3},len=R()<.5?R()*30:R()*300,ang=R()*6.283;
   const b={x:a.x+Math.cos(ang)*len,y:a.y+Math.sin(ang)*len,z:(R()-.2)*3};
   a.z+=s.heightAt(a.x,a.y);b.z+=s.heightAt(b.x,b.y);
   const cap=R()<.4?undefined:R()*1.1;
   const x=s.groundHit(a,b,cap),y=s.groundHitReference(a,b,cap);
   assert(x===null&&y===null||!!(x&&y&&Object.is(x.t,y.t)),'segment '+i+' differs');k++;if(y)hits++;
  }
 }
 assert(hits>2000&&hits<k-2000,'the segments were nearly all one way: '+hits+' of '+k);
 console.log('  '+k+' segments, '+hits+' meeting the ground, every t the reference probe\'s');
});

test('A whole battle with the narrowings and without them, with sight workers and without them, is the same battle',async()=>{
 assert(await workersReady(),'the worker threads never came up');
 const was=POOL.broken,checks=POOL.checks;
 try{
  POOL.broken=true;
  const a=battle(ARMOUR,31);with59(()=>run(a,35));
  /* With the check on as well: no kept box is ever stale, through every shell that knocks a wall about. */
  M.check=true;
  const b=battle(ARMOUR,31);run(b,35);
  assert.equal(digest(a),digest(b),'with the narrowings switched off');
  assert(b.gridVersion>10,'the grid was hardly rebuilt ('+b.gridVersion+'), so the check proved little');
  /* With the workers, every batch checked line by line against the battle's own answers. */
  POOL.broken=false;POOL.checks=Infinity;POOL.mismatches=0;
  let posted=0;const c=battle(ARMOUR,31);const post=c.postSightBatch;c.postSightBatch=function(x){const r=post.call(this,x);if(r)posted++;return r;};
  run(c,35);
  assert.equal(POOL.mismatches,0,'a worker answered differently: '+JSON.stringify(POOL.first));
  assert(!POOL.broken&&posted>500,'the workers were not used: '+posted);
  assert.equal(digest(c),digest(b),'with sight workers');
  console.log('  three runs of 35 s alike ('+b.gridVersion+' grids, every kept box checked at use); '+posted+' batches answered by the workers and every line checked');
 }finally{POOL.broken=was;POOL.checks=checks;M.check=false;}
});

(async()=>{
 for(const [name,f] of tests){await f();console.log('PASS '+name);n++;}
 console.log(n+' Engine 6.0 sight checks passed');
 process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
