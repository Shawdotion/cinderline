/* Living 1 — the spine's contract (living.js, body-clock.js, operations.js, power.js; LIVING-PLAN §2, §8).

   Shape and direction, not golden numbers:
   - switches: every living switch is a table with .on, listed once in S.livingSwitches, on by default;
   - parameters: every shared figure has a value, a source and a kind (SOURCED, EST, FICTION);
   - heaps: equal times pop in the order they were pushed, and after a save and a load the rest pops as it would have;
   - lanes: each man and each row is visited once a period on its own beat, the period kept in seconds when the step
     changes; nothing runs with the clock off;
   - the town: pure data (a structured clone is the same town); the 1 Hz barrier applies at T what was worked out at
     T - 1 from the battle's inputs up to T - 1, once a battle second whatever the step;
   - the battle's events run at the end of the step they fall in, in (time, seq) order;
   - grid edits: what changed is recorded where it changed; a version raised elsewhere, a list cut in the middle or a
     ring run past means a whole rebuild; requests in a step make one rebuild at its end;
   - regional rebuilds are exact: after random edits on a 360 m town at night, the light raster, every patch, the lux
     and the level are a whole re-bake's to the bit (the self-check) and 200 sample points read the same as on a twin
     battle rebuilt whole; the horde's walkable raster likewise, with hulls moved; and the regional re-bake costs less
     than a whole one;
   - battles: a siege and a night battle fought with the regional rebuilds and their checks on are the battles fought
     with them off, and with every living switch off (6.1's Move asks the body clock for its beat); proofall.cjs against
     6.1 is the full proof.

   About a minute. node tests/test-living-contract.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs'),crypto=require('node:crypto');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
const S=CinderSim.Simulation,P=S.prototype;
const tac={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',drones:0,factions:['coalition','federation']};
const MAPS={
 quiet:{...tac,environment:'winter',mode:'skirmish',mapSize:240,squads:2,armour:'none',transport:'none',fireSupport:'none'},
 town:{...tac,timeOfDay:'night',environment:'urban',mode:'skirmish',scenario:'none',districtStyle:'WALLED DISTRICT',mapSize:360,squads:4,
  armour:'auto',transport:'seeded',fireSupport:'mortars',power:2,grid:'intact'},
 night240:{...tac,timeOfDay:'night',environment:'urban',mode:'skirmish',mapSize:240,squads:6,armour:'auto',transport:'seeded',fireSupport:'mortars'},
 survival:{mode:'survival',mapSize:180,environment:'winter'}
};
function make(name,seed){S.settings=JSON.parse(JSON.stringify(MAPS[name]));const s=new S(seed);s.setAutoplay(true);return s;}
function lcg(seed){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
let n=0;const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}

test('Switches: every living switch is a table with .on, listed once, on by default',()=>{
 const L=S.livingSwitches;
 assert(Array.isArray(L),'S.livingSwitches is an array');
 for(const k of ['gridRegions','lightFastModel','bodyClockModel','livingSpine'])assert(L.includes(k),k+' is listed');
 assert.equal(new Set(L).size,L.length,'no switch is listed twice');
 for(const k of L){assert(S[k]&&typeof S[k]==='object','S.'+k+' is a table');assert.equal(S[k].on,true,'S.'+k+'.on is on by default');}
});

test('Parameters: every shared figure has a value, a source and a kind',()=>{
 const tags=new Set();
 for(const [k,p] of Object.entries(S.livingParams)){
  assert(p.v!==undefined,k+' has a value');assert(typeof p.src==='string'&&p.src.length>8,k+' has a source');
  assert(['SOURCED','EST','FICTION'].includes(p.tag),k+' is SOURCED, EST or FICTION');tags.add(p.tag);
  assert.deepEqual(S.livingParam(k),p.v);
 }
 for(const k of ['turnClock','wakeMargin','groan'])assert.equal(S.livingParams[k].tag,'FICTION',k+' is a property of the infected');
 assert.equal(S.livingParam('householdSize'),2.5);
 assert.throws(()=>S.livingParam('noSuchFigure'));
});

test('Heaps: equal times pop in push order; a saved and loaded heap pops the rest as the original would',()=>{
 const R=lcg(7),H=new S.EventHeap(),pushed=[];
 for(let i=0;i<3000;i++){const t=Math.floor(R()*40)/4,seq=H.push(t,'k'+(i%7),i,null);pushed.push({t,seq,a:i});}
 assert.equal(H.size,3000);
 const half=[];for(let i=0;i<1200;i++)half.push(H.pop());
 const want=pushed.slice().sort((x,y)=>x.t-y.t||x.seq-y.seq);
 assert.deepEqual(half.map(e=>e.seq),want.slice(0,1200).map(e=>e.seq),'by time, then in the order pushed');
 const J=S.EventHeap.from(JSON.parse(JSON.stringify(H))),C=S.EventHeap.from(structuredClone(H));
 for(const h of [H,J,C])for(let i=0;i<500;i++)h.push(Math.floor(lcg(i+1)()*40)/4,'late',i);
 const rest=h=>{const o=[];while(h.size){const e=h.pop();o.push(e.t+':'+e.seq+':'+e.kind+':'+e.a);}return o;};
 const a=rest(H),b=rest(J),c=rest(C);
 assert.deepEqual(b,a,'a heap saved as JSON and loaded pops as the original');assert.deepEqual(c,a,'a cloned heap pops as the original');
 for(let i=1;i<a.length;i++){const [t0,s0]=a[i-1].split(':').map(Number),[t1,s1]=a[i].split(':').map(Number);assert(t0<t1||t0===t1&&s0<s1,'popped in (time, seq) order');}
 const K=new S.EventHeap();for(let i=0;i<50;i++)K.push(i%5,'x',i);
 assert.equal(K.remove(e=>e.a%3===0),17);
 const left=[];while(K.size)left.push(K.pop().a);
 assert.deepEqual(left,[...Array(50).keys()].filter(i=>i%3).sort((x,y)=>x%5-y%5||x-y),'what is left keeps its order');
 assert.throws(()=>H.push(NaN,'bad'));
});

test('Lanes: each man and each row once a period on his own beat, in seconds whatever the step; nothing with the clock off',()=>{
 for(const dt of [1/30,1/60]){
  const s=make('quiet',3),calls={tick:new Map(),slow:new Map(),minutes:new Map()},rows=[],order=[];let secs=null;
  for(const lane of ['tick','slow','minutes'])S.bodyLane(lane,'test-'+lane,function(u,sec){calls[lane].set(u.id,(calls[lane].get(u.id)||0)+1);if(lane==='tick')secs=sec;
   if(lane==='minutes')assert(this.laneDue('slow',u.id)&&this.laneDue('tick',u.id),'a minute beat falls on his slow beat and his tick');});
  const ids=[...Array(97).keys()].map(i=>1000+i*7);
  S.rowLane('slow','test-rows',{ids(){return ids;},run(id){rows.push(id);order.push(this.tick);}});
  try{
   const steps=Math.round(2/dt);for(let i=0;i<steps;i++)s.step(dt);
   const men=s.units.length;
   assert(men>10);
   for(const u of s.units){assert.equal(calls.tick.get(u.id),10,'five times a second');assert.equal(calls.slow.get(u.id),2,'once a second');}
   assert(Math.abs(secs-.2)<1e-9,'a tick is a fifth of a second since the last ('+secs+')');
   assert.equal(rows.length,2*ids.length,'each row twice in two seconds');
   for(const id of ids)assert.equal(rows.filter(x=>x===id).length,2);
   /* in one step, the rows due run in the order of the array */
   const first=rows.slice(0,order.filter(t=>t===order[0]).length);assert.deepEqual(first,ids.filter(id=>first.includes(id)));
   S.bodyClockModel.on=false;const before=S.bodyClockModel.stats.calls;for(let i=0;i<30;i++)s.step(dt);
   assert.equal(S.bodyClockModel.stats.calls,before,'nothing runs with the clock off');
  }finally{S.bodyClockModel.on=true;for(const lane of ['tick','slow','minutes'])S.bodyLane(lane,'test-'+lane,null);S.rowLane('slow','test-rows',null);}
  assert.equal(S.bodyClockModel.lanes.length,0,'test work taken off again');
 }
 /* the minutes lane: once in 1,800 steps at 1/30 */
 const s=make('quiet',4);s.step(1/30);
 assert.equal(s.bodyEvery('minutes',1/30),1800);assert.equal(s.bodyEvery('slow',1/60),60);assert.equal(s.bodyEvery('tick',1/60),12);
});

test('The town: pure data; the barrier applies at T what the town worked out at T - 1 from inputs up to T - 1',()=>{
 const town=S.newTown({seed:11,size:'small',start:22*3600+600});
 assert.equal(town.population,8000);assert.equal(town.plan.version,1);
 for(const k of ['plan','reg','stores','works','log','heap','clock','exchange'])assert(k in town,'town.'+k);
 S.townPlanCells(town.plan,40,40);assert.equal(town.plan.cells.B.length,1600);
 S.townAt(town,town.clock.t+5,'hello',1);S.townAt(town,town.clock.t+5,'hello',2);
 const copy=S.townRevive(structuredClone(town));
 assert.deepEqual(JSON.parse(JSON.stringify(copy.heap)),JSON.parse(JSON.stringify(town.heap)),'a cloned town is the same town');
 const seen=[],applied=[],heard=[];
 S.townCompute('test-echo',(T,t,inputs,out)=>{let m=-Infinity;for(const x of inputs)m=Math.max(m,x.t);seen.push({t,n:inputs.length,m});out.push({kind:'echo',at:t-T.clock.at0,max:m,n:inputs.length});});
 S.townApply('test-echo',function(out,T){for(const o of out)if(o.kind==='echo')applied.push({T,at:o.at,max:o.max,n:o.n});});
 S.townOn('hello',(T,e)=>{heard.push(e.a+'@'+(e.t-T.clock.at0)+'/'+(seen[seen.length-1].t-T.clock.at0));});
 try{
  for(const dt of [1/30,1/60]){
   const s=make('quiet',5);seen.length=applied.length=heard.length=0;
   const t2=S.newTown({seed:11,size:'small'});s.townSetup(t2);
   S.townAt(t2,t2.clock.at0+2.5,'hello','b');S.townAt(t2,t2.clock.at0+2.5,'hello','c');S.townAt(t2,t2.clock.at0+1,'hello','a');
   const steps=Math.round(6.5/dt);
   for(let i=0;i<steps;i++){s.step(dt);s.townInput('ping',{tick:s.tick});}
   assert.equal(seen.length,6,'one barrier a battle second ('+seen.length+')');
   for(const a of applied){assert.equal(a.at,a.T-1,'applied at T, worked out at T - 1');assert(a.max<=a.T-1+1e-6,'from inputs up to T - 1');assert(a.n>0);}
   assert.equal(applied.length,5);
   assert.deepEqual(heard,['a@1/1','b@2.5/3','c@2.5/3'],'town events at the first barrier at or after them, equal times in push order');
   assert(Math.abs(t2.clock.t-(t2.clock.at0+6))<1e-9,'the town is at the last barrier');
  }
  /* the pre-roll: the town stepped with no battle */
  heard.length=0;S.townStep(town,town.clock.t+10,[],[]);assert.deepEqual(heard,['1@5/10','2@5/10']);
 }finally{S.townCompute('test-echo',null);S.townApply('test-echo',null);S.townOn('hello',null);}
 const impl={promote(){},demote(){},placeOf(){return null;}};
 S.tiers.register('person',impl);assert.equal(S.tiers.get('person'),impl);assert.throws(()=>S.tiers.register('ghost',impl));
 /* a person's dice: his own, the same every time, spread */
 const d=[];for(let i=0;i<2000;i++)d.push(S.livingDice(11,i,0));
 assert.equal(S.livingDice(11,5,3),S.livingDice(11,5,3));assert.notEqual(S.livingDice(11,5,3),S.livingDice(11,5,4));
 const mean=d.reduce((a,b)=>a+b,0)/d.length;assert(mean>.45&&mean<.55&&Math.min(...d)>=0&&Math.max(...d)<1);
});

test('The battle\'s events: at the end of the step they fall in, in (time, seq) order',()=>{
 const s=make('quiet',6),got=[];
 S.livingOn('test-ev',function(e){got.push(e.a+'@'+this.tick);if(e.a==='x')this.livingAt(this.time,'test-ev','now');});
 try{
  s.step(1/30);const t=s.time;
  s.livingAt(t+.5,'test-ev','b');s.livingAt(t+.5,'test-ev','c');s.livingAt(t+.1,'test-ev','a');s.livingAt(t+1,'test-ev','x');
  for(let i=0;i<40;i++)s.step(1/30);
  const at=x=>+got.find(g=>g.startsWith(x+'@')).split('@')[1];
  assert.deepEqual(got.map(g=>g.split('@')[0]),['a','b','c','x','now']);
  assert.equal(at('b'),at('c'));assert.equal(at('x'),at('now'),'an event pushed for now runs in the same pass');
  assert.equal(at('a'),1+Math.ceil(.1*30-1e-9),'in the step whose end reaches it');
 }finally{S.livingOn('test-ev',null);}
});

test('Grid edits: recorded where they are; whole when the record cannot follow; requests make one rebuild a step',()=>{
 const s=make('town',2);for(let i=0;i<3;i++)s.step(1/30);
 const m0=s.gridMark();assert(typeof m0==='number');
 assert.deepEqual(s.gridEditsSince(m0),[],'nothing since the mark');
 const o=s.objects.find(o=>o.hp>0&&o.w>1&&o.w<6&&o.x>40&&o.x<s.map.w-40);
 o.hp=0;s.rebuildSpatial();
 const e1=s.gridEditsSince(m0);
 assert(e1.length>=1,'the knocked-down structure is recorded');
 assert(e1.some(e=>e.x0<=o.x-o.w/2+1e-9&&e.x1>=o.x+o.w/2-1e-9&&e.y0<=o.y-o.d/2+1e-9&&e.y1>=o.y+o.d/2-1e-9),'its box');
 assert(e1.every(e=>e.version===s.gridVersion&&e.kind==='grid'));
 assert(e1.every(e=>e.x1-e.x0<o.w+3&&e.y1-e.y0<o.d+3),'and no more than its box');
 const m1=s.gridMark();
 const q=s.objects.find(q=>q.hp>0&&q!==o&&q.h>1);q.h-=.5;
 const m2=s.gridMark(),e2=s.gridEditsSince(m1);
 assert(e2.length===1&&e2[0].kind==='drift','a structure changed with no rebuild is recorded at the next mark');
 assert.deepEqual(s.gridEditsSince(m2),[]);
 s.gridEdit('door',10,10,11,12);
 const e3=s.gridEditsSince(m2);assert(e3.some(e=>e.kind==='door'&&e.x0===10&&e.y1===12),'an edit that is not a structure');
 s.gridVersion++;
 const m3=s.gridMark();assert.equal(s.gridEditsSince(m2),null,'a version raised elsewhere: rebuild whole');assert.deepEqual(s.gridEditsSince(m3),[]);
 const was=S.gridRegions.ring;S.gridRegions.ring=8;
 try{for(let i=0;i<12;i++)s.gridEdit('x',i,i,i+1,i+1);assert.equal(s.gridEditsSince(m3),null,'the ring has moved past the mark');}finally{S.gridRegions.ring=was;}
 const m4=s.gridMark();s.objects.splice(5,1);s.rebuildSpatial();assert.equal(s.gridEditsSince(m4),null,'a list cut in the middle');
 /* requests in a step: one rebuild at its end; between steps, at once */
 const v0=s.gridVersion;s.requestGridRebuild();assert.equal(s.gridVersion,v0+1,'between steps a request rebuilds at once');
 let calls=0;const reb=P.rebuildSpatial;P.rebuildSpatial=function(){calls++;return reb.apply(this,arguments);};
 S.livingOn('test-req',function(){this.requestGridRebuild();this.requestGridRebuild();this.requestGridRebuild();assert.equal(calls,0,'not yet');});
 try{s.livingAt(s.time,'test-req');const f0=S.livingSpine.stats.flushes;s.step(1/30);
  assert.equal(S.livingSpine.stats.flushes,f0+1);assert(calls>=1&&calls<=2,'one rebuild for three requests ('+calls+')');}
 finally{P.rebuildSpatial=reb;S.livingOn('test-req',null);}
});

/* Twin battles: one rebuilt regionally (with its checks), one whole, the same edits on both. */
function twin(name,seed,warm){
 const L=S.lightFastModel,G=S.gridRegions;
 L.on=true;G.on=true;const a=make(name,seed);
 L.on=false;G.on=false;const b=make(name,seed);
 for(let i=0;i<warm;i++){L.on=G.on=true;a.step(1/30);L.on=G.on=false;b.step(1/30);}
 L.on=G.on=true;
 return{a,b,both(f){L.on=G.on=true;L.check=G.check=true;try{f(a,true);L.on=G.on=false;L.check=G.check=false;f(b,false);}finally{L.on=G.on=true;L.check=G.check=false;}}};
}
test('Light: after random edits on a 360 m town at night the regional re-bake is a whole one, to the bit, and cheaper',()=>{
 const T=twin('town',3,40),R=lcg(91),L=S.lightFastModel;
 assert(T.a.power&&T.a.power.lights.filter(l=>l.lit).length>=10,'a lit town ('+(T.a.power&&T.a.power.lights.filter(l=>l.lit).length)+' lights)');
 const pts=[];for(let i=0;i<200;i++)pts.push({x:4+R()*(T.a.map.w-8),y:4+R()*(T.a.map.h-8)});
 const r0=L.regional;let tReg=0,tWhole=0;
 for(let round=0;round<4;round++){
  const lit=T.a.power.lights.filter(l=>l.lit),near=T.a.objects.map((o,i)=>i).filter(i=>{const o=T.a.objects[i];return o.hp>0&&o.h>=.25&&lit.some(l=>Math.hypot(l.x-o.x,l.y-o.y)<15);});
  const pick=[];for(let k=0;k<4;k++)pick.push(near[Math.floor(R()*near.length)]);
  const mv=near[Math.floor(R()*near.length)],add={x:20+R()*(T.a.map.w-40),y:20+R()*(T.a.map.h-40)};
  T.both((s,regional)=>{
   for(const i of pick)s.objects[i].hp=0;
   const o=s.objects[mv];if(round%2)o.h=Math.max(.3,o.h-.8);else o.x+=.7;
   if(round===2)s.object(add.x,add.y,2,.9,1.2,'wood',60);
   s.rebuildSpatial();s.power.raster.at=-10;
   const t0=process.hrtime.bigint();s.stepPower(1/30);const ms=Number(process.hrtime.bigint()-t0)/1e6;
   if(regional)tReg+=ms;else tWhole+=ms;
  });
  for(const p of pts){assert.equal(T.a.staticLux(p),T.b.staticLux(p),'lux at a sample point');assert.equal(T.a.litAbove(p),T.b.litAbove(p),'level at a sample point');}
  assert.deepEqual(Array.from(T.a.power.lux),Array.from(T.b.power.lux),'the whole lux field');
 }
 assert.equal(L.regional-r0,4,'every re-bake was regional');
 /* the check itself costs a whole re-bake: time them apart */
 const s=T.a,one=s.objects.find(o=>o.hp>0&&o.h>=.25&&s.power.lights.some(l=>l.lit&&Math.hypot(l.x-o.x,l.y-o.y)<10));
 const time=f=>{const t0=process.hrtime.bigint();f();return Number(process.hrtime.bigint()-t0)/1e6;};
 one.hp=0;s.rebuildSpatial();s.power.raster.at=-10;const reg=time(()=>s.stepPower(1/30));
 L.on=false;s.objects.find(o=>o.hp>0&&o!==one&&o.h>=.25).hp=0;s.rebuildSpatial();s.power.raster.at=-10;const whole=time(()=>s.stepPower(1/30));L.on=true;
 console.log('  a structure knocked down by a lit light: regional '+reg.toFixed(1)+' ms, whole '+whole.toFixed(1)+' ms ('+s.power.lights.filter(l=>l.lit).length+' lit)');
 assert(reg<whole,'the regional re-bake is cheaper than a whole one');
});

test('Walkable cells: after random edits and hulls moved, the horde\'s raster is a whole rebuild\'s, cell for cell',()=>{
 for(const [name,seed] of [['survival',4],['night240',2]]){
  const T=twin(name,seed,60),R=lcg(seed*13),G=S.gridRegions,r0=G.stats.regional;
  T.both(s=>s.hordePassability());
  for(let round=0;round<5;round++){
   const alive=T.a.objects.map((o,i)=>i).filter(i=>T.a.objects[i].hp>0);
   const pick=[];for(let k=0;k<3;k++)pick.push(alive[Math.floor(R()*alive.length)]);
   const vi=T.a.vehicles.length?Math.floor(R()*T.a.vehicles.length):-1;
   T.both(s=>{
    for(const i of pick)s.objects[i].hp=0;
    if(vi>=0){const v=s.vehicles[vi];v.x+=3;v.angle=(v.angle||0)+.4;}
    s.rebuildSpatial();s.hordePassability();
   });
   assert.deepEqual(Array.from(T.a._horde.pass),Array.from(T.b._horde.pass),name+': the raster');
  }
  assert(G.stats.regional-r0>=5,name+': worked out regionally ('+(G.stats.regional-r0)+')');
  if(name==='night240')assert(T.a.vehicles.length>0,'hulls to move');
 }
});

test('Battles: a siege and a night battle are the same with the regional rebuilds (and their checks) on, off, and every living switch off',()=>{
 const digest=s=>{const h=crypto.createHash('sha1');for(const u of s.units)h.update([u.id,u.x,u.y,u.hp,u.alive,u.posture,u.intent].join(';'));for(const o of s.objects)h.update(String(o.hp));h.update(String(s.projectiles.length));return h.digest('hex');};
 for(const [name,seed,secs] of [['survival',4,40],['night240',1,20]]){
  const G=S.gridRegions,L=S.lightFastModel,out={};
  for(const way of ['on','off','all']){
   const on=way==='on';G.on=L.on=on;G.check=L.check=on;
   /* every switch of the stage off: what proofall.cjs does with SWITCHES_OFF=@living (Move reads the body clock) */
   if(way==='all')for(const k of S.livingSwitches)S[k].on=false;
   /* on and off compare the exact work alone: the stage's models (the builders' switches) change battles by design,
      so they are held off in both (Living 1, area A: zbody, infection, holdout, the kit fixes are such models) */
   else for(const k of S.livingSwitches)if(!['gridRegions','lightFastModel','bodyClockModel','livingSpine'].includes(k))S[k].on=false;
   try{const s=make(name,seed);for(let i=0;i<secs*30&&!s.result;i++)s.step(1/30);out[way]=digest(s);}
   finally{for(const k of S.livingSwitches)S[k].on=true;G.check=L.check=false;}
  }
  assert.equal(out.on,out.off,name+': the same battle with the regional rebuilds off');
  assert.equal(out.on,out.all,name+': the same battle with every living switch off');
 }
});

(async()=>{
 const t0=Date.now();
 for(const [name,f] of tests){await f();console.log('PASS '+name);n++;}
 console.log(n+' Living 1 contract checks passed in '+((Date.now()-t0)/1000).toFixed(0)+' s');
})().catch(e=>{console.error(e);process.exit(1);});
