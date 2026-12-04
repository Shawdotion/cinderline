/* Engine 6.0 — the route search, faster and the same.

   Exactness, not golden numbers: that in scripted battles — a company landing on the first beach, a landing across
   dunes and flooded meadows, a night in town, the trenches, a quiet outbreak mission, a skirmish with armour and
   transport — every route the new search gives is the route the classic search gives, waypoint for waypoint, to the
   last bit (Object.is), with the layers that matter live (sea, river, light, trench, mines and wire, the infected,
   vehicles); that a battle fought by the new search alone is the battle fought by the classic alone; that a wrapper
   of routeCost, blocked or blockedByVehicle that does not declare itself still gives the classic route (asked per
   edge, per cell, everywhere, as before), and one that does is not asked per edge; that a layer which lies about
   itself is caught by this very comparison; that a layer paying a man to cross ground (a number below nought) and a
   field crowded with hulls still give the classic routes; and that Math.hypot behaves as the wire count assumes. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
/* The two cores side by side, swapped in under every outer wrapper (trees.js gives a vehicle's crush level to both,
   outbreak.js retries both without the danger), alternating which goes first so neither warms a cache for the other. */
const SH={mode:'shadow',n:0,veh:0,wpts:0,mismatch:0,first:null,in:null};
const same=(a,b)=>{
 if(a.length!==b.length)return false;
 for(let i=0;i<a.length;i++){const p=a[i],q=b[i];if(!Object.is(p.x,q.x)||!Object.is(p.y,q.y)||Object.keys(p).length!==Object.keys(q).length)return false;}
 return true;
};
/* Each link of the chains the search reads as arrays, noted with the file that defines it, as index.html loads them. */
const CHAINS=['routeCost','blocked','blockedByVehicle','stepBlocked'],links={};for(const m of CHAINS)links[m]=[];
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
 if(globalThis.CinderSim&&CinderSim.Simulation)for(const m of CHAINS){const fn=CinderSim.Simulation.prototype[m],L=links[m];if(typeof fn==='function'&&(!L.length||L[L.length-1].fn!==fn))L.push({file:f,fn});}
 if(f==='operations.js'){
  const P=CinderSim.Simulation.prototype,fast=P.pathTo,classic=P.pathToClassic;
  assert.equal(typeof classic,'function','operations.js keeps the classic search');
  P.pathTo=function(u,target,vehicle){
   if(SH.mode==='new')return fast.apply(this,arguments);
   if(SH.mode==='classic')return classic.apply(this,arguments);
   const was=SH.in;let a,b;
   try{
    if(SH.n++&1){SH.in='new';b=fast.apply(this,arguments);SH.in='classic';a=classic.apply(this,arguments);}
    else{SH.in='classic';a=classic.apply(this,arguments);SH.in='new';b=fast.apply(this,arguments);}
   }finally{SH.in=was;}
   if(vehicle)SH.veh++;SH.wpts+=a.length;
   if(!same(a,b)){SH.mismatch++;if(!SH.first)SH.first={t:+this.time.toFixed(2),man:u&&u.id,vehicle:!!vehicle,classic:a.slice(0,4),fresh:b.slice(0,4)};}
   return a;
  };
 }
}
const S=CinderSim.Simulation,P=S.prototype;
let n=0;const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const run=(s,secs)=>{const end=s.time+secs;while(s.time<end&&!s.result)s.step(1/30);return s;};
const reset=()=>{SH.mode='shadow';SH.n=0;SH.veh=0;SH.wpts=0;SH.mismatch=0;SH.first=null;};

/* How often each layer was live in a search, by what it reads. */
const live={};
const label=L=>{const t=String(L.prepare);return /outbreak/.test(t)?'infected':/careAboutLight/.test(t)?'light':/isTrench/.test(t)?'trench':/belts/.test(t)?'mines':/_chanIndex/.test(t)?'river':/shore/.test(t)?'sea':'other';};
for(const chain of [P.routeCost,P.blocked]){
 let f=chain;
 while(f&&f.layer){const L=f.layer,prep=L.prepare,k=label(L);live[k]=0;L.prepare=function(){const r=prep.apply(this,arguments);if(r)live[k]++;return r;};f=L.inner;}
}
const zero=()=>{for(const k in live)live[k]=0;};

const tac={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',drones:1,factions:['coalition','federation']};
const SETS={
 landing:{...tac,environment:'barren',mode:'skirmish',scenario:'landing',compactLayout:'beach',mapSize:240,armour:'none',transport:'none',
  fireSupport:'mortars',squads:6,landingScale:'company',landingPrep:{}},
 marsh:{...tac,environment:'barren',mode:'skirmish',scenario:'landing',compactLayout:'beach',mapSize:240,armour:'none',transport:'none',
  fireSupport:'mortars',squads:6,landingScale:'company',landingPrep:{recon:true},coast:'marsh',landingDoctrine:'neptune',landingDefence:'period',landingWeight:'followon'},
 night:{...tac,timeOfDay:'night',environment:'urban',mode:'skirmish',mapSize:240,squads:6,armour:'auto',transport:'seeded',fireSupport:'mortars'},
 trench:{...tac,environment:'barren',mode:'trench',mapSize:240,squads:6,armour:'none',transport:'none',fireSupport:'mortars'},
 armour:{...tac,environment:'woodland',mode:'skirmish',mapSize:360,squads:12,armour:'auto',transport:'seeded',fireSupport:'combined'},
 battle:{mode:'battle',squads:4,mapSize:240,environment:'winter',armour:'full',transport:'full'}
};
/* (In the week-old town the checks were written for: Living 1b made the rescue's own story early, where the few infected
   leave the light layer unasked. The stage is ignored with its switch off.) */
function outbreak(mission,seed){
 const M=S.outbreakModel.missions[mission],men=M.men[2];
 S.settings={mode:'skirmish',scenario:'outbreak',outbreak:{mission,men,stage:'established'},squads:Math.max(3,Math.ceil(men/6)),mapSize:M.map,timeOfDay:M.tod,weather:'CLEAR',
  armour:'none',transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',districtStyle:M.ground,factions:['coalition','federation']};
 const s=new S(seed);s.setAutoplay(true);return s;
}
function battle(key,seed){S.settings=JSON.parse(JSON.stringify(SETS[key]));const s=new S(seed);s.setAutoplay(true);return s;}
/* Every route of a stretch of battle compared; the layers named must have been live in some of its searches. */
function shadow(s,secs,layers,minSearches){
 reset();zero();run(s,secs);
 assert.equal(SH.mismatch,0,'a route differs: '+JSON.stringify(SH.first));
 assert(SH.n>=minSearches,'only '+SH.n+' searches were compared');
 for(const k of layers)assert(live[k]>0,'the '+k+' layer was never live ('+JSON.stringify(live)+')');
 return {searches:SH.n,vehicles:SH.veh,waypoints:SH.wpts,live:{...live}};
}

test('A company landing on the first beach: every route is the classic route (the sea, the wire and the mines live)',()=>{
 shadow(battle('landing',1),45,['sea','mines'],60);
});
test('A landing across dunes and flooded meadows: every route is the classic route (a river and a shore that wanders)',()=>{
 const s=battle('marsh',3);
 assert(s._chanIndex&&s.shore&&s.shore.rows,'the marsh coast has its floods and its rows');
 shadow(s,45,['sea','river'],40);
});
test('A night in town: every route is the classic route (the light a man cares about)',()=>{
 shadow(battle('night',1),30,['light'],150);
});
test('The trenches: every route is the classic route (a route that stays below the surface)',()=>{
 shadow(battle('trench',1),30,['trench'],40);
});
test('A quiet outbreak mission: every route is the classic route (the infected as a cost, and the retry through them)',()=>{
 const s=outbreak('rescue',5);
 assert(s.outbreak.stealth,'rescue goes quietly');
 shadow(s,40,['infected','light'],60);
});
test('A skirmish with armour and transport: every route is the classic route, vehicles\' routes included',()=>{
 reset();
 const s=battle('armour',2),r=shadow(s,25,[],300);
 assert(r.vehicles>0,'no vehicle asked for a route');
});

/* ---- the contract --------------------------------------------------------------------------------------------- */
/* A wrapper that does not declare itself still gives the right routes (the checks below), so nothing else would
   fail: the search just goes back to asking the chain per edge, per cell or everywhere, and the speed of this
   edition is gone without a word (one routeCost wrapper with no layer, 2.5 times slower over a night battle's
   searches; one blocked wrapper, 1.7). So the chains themselves are checked, as the battle files make them. */
test('The chains the search reads as arrays are whole as index.html loads them, and a file that breaks one is named: routeCost by its layers to battlefield.js\'s base, blocked by its layers to operations.js\'s core, every blockedByVehicle saying where its hulls are, stepBlocked operations.js\'s own',()=>{
 const fileOf=(m,fn)=>{const l=links[m].find(x=>x.fn===fn);return l?l.file:'something set after the battle files loaded';};
 /* Walked from the outside in by .layer.inner, the chain must be every link the files made, newest first, down to its core. */
 function walk(m,isCore,coreFile,why){
  const got=[];let f=P[m];
  while(f&&f.layer){got.push(f);f=f.layer.inner;}
  assert(f&&isCore(f),m+': '+fileOf(m,f)+' replaces or wraps '+m+' without declaring .layer — '+why);
  assert.equal(fileOf(m,f),coreFile,m+': the chain ends at '+fileOf(m,f)+', not at '+coreFile);
  const L=links[m],at=L.findIndex(l=>l.fn===f),want=L.slice(at+1).map(l=>l.fn).reverse();
  assert.equal(got.length,want.length,m+': '+want.length+' links were made after '+coreFile+' and '+got.length+' are in the chain');
  got.forEach((g,i)=>assert(g===want[i],m+': '+fileOf(m,want[i])+'\'s link is left out of the chain (a .layer.inner skips it)'));
  return got.map(g=>fileOf(m,g));
 }
 const cost=walk('routeCost',f=>!!f.base,'battlefield.js','the search prices every edge through the whole chain, about 2.5 times slower (operations.js pathTo, THE CONTRACT)');
 const coreBlocked=links.blocked.find(l=>l.file==='operations.js');assert(coreBlocked,'operations.js no longer defines blocked');
 const blocked=walk('blocked',f=>f===coreBlocked.fn,'operations.js','the search asks the chain for every new cell, about 1.7 times slower (operations.js pathTo, THE CONTRACT)');
 const bv=links.blockedByVehicle;
 assert(bv.length&&bv[0].file==='operations.js','blockedByVehicle is first defined by '+(bv[0]&&bv[0].file));
 assert.equal(P.blockedByVehicle,bv[bv.length-1].fn,'blockedByVehicle was replaced after the battle files loaded');
 for(const l of bv)assert.equal(typeof l.fn.boxes,'function',l.file+' wraps blockedByVehicle without .boxes: the search asks the hulls everywhere, for every cell and step');
 const sb=links.stepBlocked;
 assert(sb.length===1&&sb[0].file==='operations.js'&&P.stepBlocked===sb[0].fn,'stepBlocked is '+sb.map(l=>l.file).join(' > ')+': a man\'s route search reads its grid only while stepBlocked is operations.js\'s own, and asks the chain for every step of every search otherwise (it has no layers)');
 console.log('  routeCost: battlefield.js < '+cost.reverse().join(' < ')+'; blocked: operations.js < '+blocked.reverse().join(' < ')+'; blockedByVehicle: '+bv.map(l=>l.file).join(' < ')+', each with its boxes; stepBlocked: operations.js');
});

/* A fence across part of the field with a gate every ten metres, and a cost that varies from cell to cell: enough to
   change routes, so that a search which ignored either would be caught. */
const fence=(x,y)=>x>=60&&x<=62&&y%10!==0;
const toll=(x,y)=>((x*7+y*3)%5)*.013;
function withHook(install,f){const was={routeCost:P.routeCost,blocked:P.blocked,blockedByVehicle:P.blockedByVehicle};install();try{return f();}finally{Object.assign(P,was);}}

test('A routeCost wrapper without a layer is asked per edge by the new search, and gives the classic route',()=>{
 let fresh=0;
 withHook(()=>{const inner=P.routeCost;P.routeCost=function(u,a,b,vehicle){if(SH.in==='new')fresh++;return inner.call(this,u,a,b,vehicle)+toll(b.x,b.y);};},()=>{
  shadow(battle('battle',7),15,[],100);
 });
 assert(fresh>0,'the new search never asked the wrapper');
});
test('A routeCost wrapper that declares its layer gives the classic route and is never asked per edge',()=>{
 let fresh=0,prepared=0;
 withHook(()=>{const inner=P.routeCost;P.routeCost=function(u,a,b,vehicle){if(SH.in==='new')fresh++;return inner.call(this,u,a,b,vehicle)+toll(b.x,b.y);};
  P.routeCost.layer={inner,prepare(){prepared++;return function(x,y){return toll(x,y);};}};},()=>{
  shadow(battle('battle',7),15,[],100);
 });
 assert(prepared>0,'the layer was never read');
 assert.equal(fresh,0,'the new search asked the wrapper per edge although it declared its layer');
});
test('A layer that lies — its number depends on the cell stepped from — is caught by the comparison',()=>{
 withHook(()=>{const inner=P.routeCost;P.routeCost=function(u,a,b,vehicle){return inner.call(this,u,a,b,vehicle)+toll(a.x,a.y);};
  P.routeCost.layer={inner,prepare(){return function(x,y){return toll(x,y);};}};},()=>{
  reset();run(battle('battle',7),15);
 });
 assert(SH.mismatch>0,'a broken layer went unnoticed over '+SH.n+' searches');
});
test('A blocked wrapper without a layer is asked per cell, and one with a layer is read as one; both give the classic route',()=>{
 let fresh=0;
 withHook(()=>{const inner=P.blocked;P.blocked=function(x,y,r,vehicle){if(SH.in==='new')fresh++;return fence(x,y)||inner.apply(this,arguments);};},()=>{
  shadow(battle('battle',7),15,[],100);
 });
 assert(fresh>0,'the new search never asked the wrapper');
 let prepared=0;
 withHook(()=>{const inner=P.blocked;P.blocked=function(x,y,r,vehicle){return fence(x,y)||inner.apply(this,arguments);};
  P.blocked.layer={inner,prepare(){prepared++;return fence;}};},()=>{
  shadow(battle('battle',7),15,[],100);
 });
 assert(prepared>0,'the layer was never read');
});
test('A layer whose numbers fall below nought — ground that pays a man to cross it — still gives the classic route',()=>{
 /* The search passes by a step into a cell already reached only while every penalty is known to be nought or more;
    a layer that pays must turn that off, or the search would pass by steps the classic search took. */
 const pay=(x,y)=>((x*5+y*11)%7)*.02-.05;
 let prepared=0;
 withHook(()=>{const inner=P.routeCost;P.routeCost=function(u,a,b,vehicle){return inner.call(this,u,a,b,vehicle)+pay(b.x,b.y);};
  P.routeCost.layer={inner,prepare(){prepared++;return pay;}};},()=>{
  shadow(battle('battle',7),15,[],100);
 });
 assert(prepared>0,'the layer was never read');
});
test('Hulls all over the field — forty at every angle and eight lorries — and every route asked among them is the classic route, a vehicle\'s round them too',()=>{
 /* Direct questions, no battle: the field is the battle's, with hulls put down on it, so that most steps of most
    searches are near one and the 8 m squares that say where they are matter. Then once more with one hull whose
    size is not a number, which must send every question to the walk over all of them. */
 S.settings=JSON.parse(JSON.stringify(SETS.battle));
 const s=new S(13);let q=12345;const rand=()=>((q=(Math.imul(q,1103515245)+12345)>>>0)/4294967296);
 const w=s.map.w,h=s.map.h,men=s.units.filter(u=>u.alive),tanks=s.vehicles.filter(v=>v.hp>0);
 assert(men.length>=10&&tanks.length>=1,'the battle has men and armour');
 for(let i=0;i<40;i++)s.vehicles.push({id:'hull'+i,x:10+rand()*(w-20),y:10+rand()*(h-20),w:4+rand()*4,d:2+rand()*2,angle:rand()*6.283,hp:100});
 s.transports=(s.transports||[]).concat(Array.from({length:8},(_,i)=>({id:'lorry'+i,x:10+rand()*(w-20),y:10+rand()*(h-20),w:6.5,d:2.5,departed:false})));
 const ask=n=>{
  for(let i=0;i<n;i++){const u=men[i%men.length];s.pathTo(u,{x:4+rand()*(w-8),y:4+rand()*(h-8)});}
  for(let i=0;i<6;i++){const v=tanks[i%tanks.length];s._navAvoid=s.vehicles.filter(o=>o!==v&&o.hp>0).map(o=>({x:o.x,y:o.y,w:o.w,d:o.d}));
   try{s.pathTo(v,{x:10+rand()*(w-20),y:10+rand()*(h-20)},true);}finally{s._navAvoid=null;}}
 };
 /* Counted through a wrapper that closes what the core closes and says where its hulls are as the core does, so the
    new search still reads the boxes: the hulls must have stood in the way of some steps for this to prove anything. */
 let hits=0;
 withHook(()=>{const inner=P.blockedByVehicle;P.blockedByVehicle=function(x,y,r,vehicle){const b=inner.call(this,x,y,r,vehicle);if(b&&SH.in==='new')hits++;return b;};
  P.blockedByVehicle.boxes=inner.boxes;},()=>{
  reset();ask(80);
  assert.equal(SH.mismatch,0,'a route among the hulls differs: '+JSON.stringify(SH.first));
  assert(SH.veh>=6&&SH.n>=86,'only '+SH.n+' searches were compared');
  assert(hits>1000,'the hulls stood in the way of only '+hits+' steps');
  s.vehicles.push({id:'odd',x:w/2,y:h/2,w:undefined,d:3,angle:0,hp:100});
  reset();ask(30);
  assert.equal(SH.mismatch,0,'a route with a hull of no size differs: '+JSON.stringify(SH.first));
 });
});
test('Math.hypot is never less than the larger of its two sides, and a number squared is that number times itself (what the wire count and the zone penalty rely on to pass a zone by)',()=>{
 let q=99;const rand=()=>((q=(Math.imul(q,1103515245)+12345)>>>0)/4294967296);
 const odd=[0,-0,1e-300,5e-324,1e300,Infinity,-Infinity,NaN,.1,.2,.3,1/3,2/3];
 for(const a of odd)for(const b of odd){const H=Math.hypot(a,b);if(!(H>=Math.max(Math.abs(a),Math.abs(b))))assert(Number.isNaN(H)||Number.isNaN(a)||Number.isNaN(b),a+','+b);}
 for(const a of odd)assert(Object.is(a**2,a*a),'squared '+a);
 const sq=a=>a**2;
 for(let i=0;i<200000;i++){
  const a=(rand()-.5)*600*Math.pow(10,(rand()*6|0)-3),b=(rand()-.5)*600;
  assert(Math.hypot(a,b)>=Math.abs(a)&&Math.hypot(a,b)>=Math.abs(b),a+','+b);
  assert(Object.is(sq(a),a*a)&&Object.is(b**2,b*b),'squared '+a+' '+b);
 }
});
test('A blockedByVehicle wrapper that cannot say where its hulls are is asked everywhere, and gives the classic route',()=>{
 let fresh=0;
 withHook(()=>{const inner=P.blockedByVehicle;P.blockedByVehicle=function(x,y,r,vehicle){if(SH.in==='new')fresh++;return inner.call(this,x,y,r,vehicle)||!vehicle&&Math.abs(x-90)<1.5&&Math.abs(y-50)<6;};},()=>{
  shadow(battle('battle',7),15,[],100);
 });
 assert(fresh>0,'the new search never asked the wrapper');
});

/* ---- the same battle ------------------------------------------------------------------------------------------ */
const f64=new Float64Array(1),u32=new Uint32Array(f64.buffer);
function digest(s){
 let h=0x811c9dc5;const mixU=v=>{h^=v;h=Math.imul(h,16777619)>>>0;};
 const mixN=v=>{if(typeof v!=='number'){mixS(String(v));return;}f64[0]=v;mixU(u32[0]);mixU(u32[1]);};
 const mixS=v=>{const t=String(v);for(let i=0;i<t.length;i++)mixU(t.charCodeAt(i));mixU(0x7f);};
 for(const u of s.units){mixN(u.x);mixN(u.y);mixN(u.hp);mixN(u.facing);mixN(u.fatigue);mixN(u.suppression);mixS(u.alive);mixS(u.posture);mixS(u.intent);mixN((u.path||[]).length);}
 for(const v of s.vehicles||[]){mixN(v.x);mixN(v.y);mixN(v.angle);mixN(v.hp);}
 for(const o of s.objects)mixN(o.hp);
 return h.toString(16)+'@'+s.time.toFixed(3);
}
test('A battle fought by the new search alone is the battle fought by the classic search alone, to the last bit',()=>{
 for(const [key,seed,secs] of [['landing',2,40],['battle',11,30]]){
  const marks={};
  for(const mode of ['classic','new']){
   reset();SH.mode=mode;marks[mode]=[];
   try{const s=battle(key,seed);for(let k=0;k<secs/10;k++){run(s,10);marks[mode].push(digest(s));}}finally{SH.mode='shadow';}
  }
  assert.deepEqual(marks.new,marks.classic,key+' seed '+seed);
 }
});

for(const [name,f] of tests){f();console.log('PASS '+name);n++;}
console.log(n+' Engine 6.0 route checks passed');
