/* Engine 6.0 — map generation and blasts at scale, exactly.

   Exactness checks, not golden numbers: that every question the generators put to their bucket indexes (the town,
   district-gen.js; the country, country.js; the trees and the room they need, trees.js; the small ground,
   battlefield.js) gets the answer the scan of the whole list gave, on every style of town and country and on the
   battle's own ground, and that the ground comes out the same whatever size the buckets are; that the birds sit
   where they sat (birds.js) and leave their stream where it was; that a burst finds the fuel it found (fire.js);
   that the spatial grid kept up to date (operations.js)
   after deaths, trees stood up again, objects moved, cut to size, added and taken away is, cell by cell and in the
   same order, the grid built from nothing, and that whatever it cannot follow is built from nothing; that whoever
   holds the old grid still has the old grid; that the version goes up once a call, as it did; that the record of
   what was standing is the same record; and that a battle with blasts in it, fought with the grid kept up to date,
   is bit for bit the battle fought with it built from nothing every time. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
const S=CinderSim.Simulation,IX=S.districtIndexModel,SP=S.spatialModel;
let n=0;const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const tac={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',drones:0,factions:['coalition','federation'],
 armour:'none',transport:'none',fireSupport:'none'};
const make=(set,seed)=>{S.settings=JSON.parse(JSON.stringify(set));const s=new S(seed);s.setAutoplay(true);return s;};
/* Run f with the index check on; returns how many questions were checked. */
const checking=f=>{const was=IX.check,before=IX.checked;IX.check=true;try{f();}finally{IX.check=was;}return IX.checked-before;};
const spatialChecking=f=>{const was=SP.check;SP.check=true;try{return f();}finally{SP.check=was;}};
/* Everything generation makes, as exact bits. */
const f64=new Float64Array(1),u32=new Uint32Array(f64.buffer);
function setupHash(s){
 let h=0x811c9dc5;const mu=v=>{h^=v;h=Math.imul(h,16777619)>>>0;};
 const ms=v=>{const t=String(v);for(let i=0;i<t.length;i++)mu(t.charCodeAt(i));mu(0x7f);};
 const mn=v=>{if(typeof v!=='number'){ms(typeof v+':'+v);return;}f64[0]=v;mu(u32[0]);mu(u32[1]);};
 const flat=o=>{for(const k of Object.keys(o)){if(k[0]==='_')continue;const v=o[k];if(v!==null&&typeof v==='object')continue;ms(k);mn(v);}};
 ms(s.mapStyle);mn(s.objects.length);for(const o of s.objects)flat(o);
 for(const b of s.buildings||[])flat(b);for(const r of s.relief||[])flat(r);for(const t of s.trees||[])flat(t);
 for(const f of s.foliage||[])flat(f);for(const z of s.zones||[])flat(z);for(const u of s.units){mn(u.x);mn(u.y);}
 return h.toString(16);
}
/* The grid as object indexes, cell by cell. */
const gridOf=s=>{const at=new Map(s.objects.map((o,i)=>[o,i]));return s.cells.map(l=>l?l.map(o=>at.get(o)):null);};
/* The grid built from nothing, the way it always was. */
function freshGrid(s){
 const C=s.GRID_CELL,pad=s.GRID_PAD,GW=s.gridW,GH=s.gridH,cells=new Array(GW*GH);
 for(const o of s.objects)if(o.hp>0){
  const x0=Math.floor((o.x-o.w/2)/C)+pad,x1=Math.floor((o.x+o.w/2)/C)+pad,y0=Math.floor((o.y-o.d/2)/C)+pad,y1=Math.floor((o.y+o.d/2)/C)+pad;
  for(let gx=Math.max(0,x0);gx<=Math.min(GW-1,x1);gx++)for(let gy=Math.max(0,y0);gy<=Math.min(GH-1,y1);gy++){const i=gy*GW+gx;(cells[i]||(cells[i]=[])).push(o);}}
 return cells;
}
function sameGrid(s,why){
 const want=freshGrid(s);assert.equal(s.cells.length,want.length,why+': cells');
 for(let i=0;i<want.length;i++){const a=want[i],b=s.cells[i];
  if(!a){assert.equal(b,undefined,why+': cell '+i+' should have no list');continue;}
  assert(b&&b.length===a.length&&a.every((o,j)=>o===b[j]),why+': cell '+i+' differs from a fresh build');}
 assert.deepEqual([...s._spatialBuiltWith],s.objects.map(o=>o.hp>0?1:0),why+': the record of what was standing');
}

test('Every question the town asks its index gets the scan\'s answer, on every style and size',()=>{
 for(const [style,size,seed] of [['FACTORY BELT',240,1],['SHATTERED VILLAGE',360,2],['RAIL QUARTER',360,3],['WALLED DISTRICT',240,4],
  ['OPEN FIELDS',360,5],['WOODLAND',240,6],['BURNT TOWN',360,7],['FACTORY BELT',480,8]]){
  let s;const asked=checking(()=>{s=make({...tac,mode:'skirmish',mapSize:size,squads:6,districtStyle:style},seed);});
  assert(s.districtGenerated&&s.buildings.length>0,style+': no town was built');
  assert(asked>200,style+': only '+asked+' questions were checked');
 }
 /* A campaign's attack widens the plazas and moves the works; the survival mode's district has a headquarters. */
 let asked=checking(()=>make({mode:'survival',mapSize:240,environment:'winter'},3));
 assert(asked>100,'survival: '+asked+' questions');
});

test('The country\'s questions, the trunks a bush is kept off and the small ground\'s likewise',()=>{
 for(const [country,biome,seed] of [['HEDGEROWS','woodland',1],['TREE BELTS','summer',2],['FOREST','woodland',3],['BALKA','summer',4],
  ['GREEN ZONE','arid',5],['RIDGE','winter',6]]){
  let s;const asked=checking(()=>{s=make({...tac,mode:'skirmish',mapSize:300,squads:6,country,biome},seed);});
  assert.equal(s.mapStyle,country);
  assert(asked>20,country+': only '+asked+' questions were checked');
 }
 /* The battle's own ground (micro-terrain round the base buildings) and the fortress's (after its hamlet). */
 assert(checking(()=>make({mode:'battle',mapSize:360,environment:'winter'},2))>100,'battle: the small ground was not asked');
 assert(checking(()=>make({mode:'fortress',mapSize:240,environment:'winter'},2))>50,'fortress: the small ground was not asked');
});

test('The ground is the same whatever size the buckets are',()=>{
 const was=IX.cell;
 try{
  for(const [set,seed] of [[{...tac,mode:'skirmish',mapSize:360,squads:6,districtStyle:'SHATTERED VILLAGE'},4],
   [{...tac,mode:'skirmish',mapSize:300,squads:6,country:'HEDGEROWS',biome:'woodland'},5],[{mode:'battle',mapSize:300,environment:'winter'},6]]){
   const got=[];
   for(const cell of [8,1.5,1e7]){IX.cell=cell;got.push(setupHash(make(set,seed)));}
   assert.equal(got[1],got[0],JSON.stringify(set).slice(0,60)+': 1.5 m buckets');
   assert.equal(got[2],got[0],JSON.stringify(set).slice(0,60)+': one bucket for everything (the scan)');
  }
 }finally{IX.cell=was;}
});

test('The grid kept up to date is the grid built from nothing, through every kind of change',()=>spatialChecking(()=>{
 const s=make({mode:'battle',mapSize:240,environment:'winter'},3);
 s.rebuildSpatial();sameGrid(s,'after a build');
 const standing=s.objects.map((o,i)=>i).filter(i=>s.objects[i].hp>0&&s.objects[i].w<6);
 const pick=k=>s.objects[standing[(k*7919)%standing.length]];
 const step=(why,f,expect)=>{const b=SP.built,k=SP.kept,v=s.gridVersion;f();s.rebuildSpatial();
  assert.equal(s.gridVersion,v+1,why+': the version goes up once');
  if(expect==='kept')assert.equal(SP.kept,k+1,why+': should have been kept up to date');
  if(expect==='built')assert.equal(SP.built,b+1,why+': should have been built from nothing');
  sameGrid(s,why);};
 const dead=[pick(1),pick(2),pick(3)];
 step('three objects down',()=>{for(const o of dead)o.hp=0;},'kept');
 step('two of them stood up again',()=>{dead[0].hp=50;dead[2].hp=80;},'kept');
 step('nothing changed',()=>{},'kept');
 const m=pick(4);
 step('one moved a few centimetres',()=>{m.x+=.03;},'kept');
 step('one moved into other cells',()=>{m.x+=13;m.y-=7;},'kept');
 step('one cut to another size',()=>{const o=pick(5);o.w+=9;o.d=.2;},'kept');
 step('two added, one standing and one not',()=>{s.object(40,30,2,2,1,'wood',50);const o=s.object(41,33,2,2,1,'wood',50);o.hp=0;},'kept');
 step('the one added down stood up, another down',()=>{s.objects.at(-1).hp=10;pick(6).hp=-5;},'kept');
 step('one off the map, one with no place at all',()=>{pick(7).x=-500;const o=pick(8);o.y=NaN;},'kept');
 step('one taken out of the middle of the list',()=>{s.objects.splice(10,1);},'built');
 step('the list replaced',()=>{s.objects=s.objects.filter(o=>o.hp>0);},'built');
 step('the same object in the list twice, then one stood up',()=>{s.objects.push(s.objects[5]);},'kept');
 step('...a standing one goes in among the others',()=>{const o=s.objects.find(o=>o.hp>0&&o.w<6);o.hp=0;},'kept');
 step('...and comes back, which needs the order',()=>{s.objects.find(o=>o.hp===0&&o.w<6).hp=1;},'built');
 step('the map another size',()=>{s.map={w:s.map.w+30,h:s.map.h};},'built');
}));

test('Whoever holds the old grid still holds the old grid',()=>spatialChecking(()=>{
 const s=make({mode:'battle',mapSize:240,environment:'winter'},4);
 s.rebuildSpatial();
 const old=s.cells,c=old.findIndex(l=>l&&l.length>=2),list=old[c],was=list.slice(),victim=list[0];
 victim.hp=0;s.rebuildSpatial();
 assert.notEqual(s.cells,old,'a new grid each call');
 assert.equal(old[c],list,'the old grid still has its old cell');
 assert.deepEqual(list,was,'and the old cell its old contents');
 assert(!(s.cells[c]||[]).includes(victim),'the new grid has lost what fell');
}));

test('A battle with blasts in it is the same battle with the grid kept up to date as with it built every time',()=>{
 const set={...tac,drones:1,environment:'barren',mode:'skirmish',scenario:'landing',compactLayout:'beach',mapSize:240,fireSupport:'mortars',squads:6,
  landingScale:'company',landingPrep:{}};
 const fight=incremental=>{
  const was=SP.incremental;SP.incremental=incremental;
  try{
   const s=make(set,2),out=[],b0=s.stats.blasts,k0=SP.kept;
   let h=0x811c9dc5;const mu=v=>{h^=v;h=Math.imul(h,16777619)>>>0;};
   const mn=v=>{f64[0]=typeof v==='number'?v:NaN;mu(u32[0]);mu(u32[1]);};
   while(s.time<40&&!s.result){s.step(1/30);
    if(s.tick%150===0){for(const u of s.units){mn(u.x);mn(u.y);mn(u.hp);mn(u.facing);mn(u.suppression);}for(const o of s.objects)mn(o.hp);out.push(h.toString(16));}}
   return{out,grid:JSON.stringify(gridOf(s)),blasts:s.stats.blasts-b0,kept:SP.kept-k0,version:s.gridVersion};
  }finally{SP.incremental=was;}
 };
 const kept=spatialChecking(()=>fight(true)),built=fight(false);
 assert(kept.blasts>3,'only '+kept.blasts+' blasts in the battle');
 assert(kept.kept>3,'the grid was kept up to date only '+kept.kept+' times');
 assert.deepEqual(kept.out,built.out,'the battles differ');
 assert.equal(kept.grid,built.grid,'the grids differ at the end');
 assert.equal(kept.version,built.version,'the versions differ');
});

test('Shells in a wood: trees knocked down and stood up again, the grid each time the fresh one',()=>spatialChecking(()=>{
 const s=make({...tac,mode:'skirmish',mapSize:240,squads:4,districtStyle:'WOODLAND',biome:'woodland'},5);
 const trunks=s.objects.filter(o=>o.fixture==='tree'&&o.hp>0);
 assert(trunks.length>50,'a wood has trees');
 const k0=SP.kept;
 for(let i=0;i<12;i++){const t=trunks[(i*37)%trunks.length];s.blast({x:t.x+.8,y:t.y,z:.3,blastScale:i%3?1:3,team:1,owner:null});sameGrid(s,'blast '+i);}
 assert(SP.kept-k0>=12,'kept up to date at every blast');
}));

test('The birds sit where they sat, and their stream is where it was',()=>{
 /* placeBirds as it was before Engine 6.0, word for word. */
 const BIRD=S.birdModel;
 function rngOf(seed){let s=(seed>>>0)||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
 function placeBirdsBefore(){
  this.birds=[];
  if(!this.map)return;
  const r=this._birdRng=rngOf(((this.operationSeed||this.seed||1)^0x9e3779b9)>>>0);
  const place=this.birdPlace(),pool=BIRD.places[place];
  const perches=this.birdPerches(r);
  const n=BIRD.flocks(this.map.w*this.map.h);
  for(let i=0;i<n;i++){
   const kind=pool[Math.floor(r()*pool.length)],K=BIRD.kinds[kind];
   const spots=perches.filter(p=>this.birdPerchSuits(p,K)&&!(this.units||[]).some(u=>u.alive&&Math.hypot(u.x-p.x,u.y-p.y)<K.fid*1.1));
   if(!spots.length)continue;
   const home=spots[Math.floor(r()*spots.length)];
   const count=Math.round(K.flock[0]+r()*(K.flock[1]-K.flock[0]));
   this.birds.push({id:i,kind,n:count,home:{...home},at:{x:home.x,y:home.y,z:home.z},vel:{x:0,y:0,z:0},
    state:home.kind==='ground'?'FEEDING':'PERCHED',since:this.time,until:0,heading:r()*6.283,seed:Math.floor(r()*1e9),
    flushedAt:null,flushedBy:null,alarmAt:null,gone:false,lastLoud:-1e9,dest:null});
  }
 }
 let flocks=0;
 for(const [set,seed] of [[{...tac,mode:'skirmish',mapSize:360,squads:6,districtStyle:'WOODLAND',biome:'woodland'},2],
  [{...tac,mode:'skirmish',mapSize:300,squads:6,country:'FOREST',biome:'woodland'},3],[{mode:'battle',mapSize:360,environment:'winter'},4],
  [{...tac,mode:'skirmish',mapSize:240,squads:6,biome:'winter'},5]]){
  const s=make(set,seed);
  /* Men among the trees and on the roofs, some of them dead, so that the nearest man decides. */
  const trees=s.trees||[];s.units.forEach((u,i)=>{if(i%3===0&&trees.length){const t=trees[(i*13)%trees.length];u.x=t.x+1;u.y=t.y;}if(i%5===0)u.alive=false;});
  const after=()=>JSON.stringify(s.birds)+[1,2,3].map(()=>s._birdRng()).join(',');
  s.placeBirds();const now=after();
  placeBirdsBefore.call(s);const then=after();
  assert.equal(now,then,JSON.stringify(set).slice(0,70)+': the birds differ');
  flocks+=s.birds.length;
 }
 assert(flocks>8,'only '+flocks+' flocks placed');
});

test('A burst finds the same fuel it found (fire.js)',()=>{
 /* fireFuelAt as it was before Engine 6.0, word for word. */
 const MATERIAL=S.fireModel.material;
 const material=o=>{if(o&&(o.fixture==='tree'||o.fixture==='log'||o.fixture==='stump'))return MATERIAL.tree;return MATERIAL[o&&o.material]||MATERIAL.default;};
 function fuelBefore(x,y){
  let best=null,bestScore=0;
  for(const o of this.solids?.()||this.objects||[]){
   if(o.hp<=0||o.wreck||o.vehicle||o.transport||o.burning)continue;
   const d=Math.hypot(Math.max(0,Math.abs(o.x-x)-o.w/2),Math.max(0,Math.abs(o.y-y)-o.d/2));
   if(d>3.2)continue;
   const m=material(o);
   if(!m.fuel)continue;
   const score=m.ignite/(1+d*.8);
   if(score>bestScore){bestScore=score;best=o;}
  }
  return best;
 }
 let found=0,asked=0;
 for(const [set,seed] of [[{...tac,mode:'skirmish',mapSize:240,squads:4,districtStyle:'WOODLAND',biome:'woodland',armour:'auto',transport:'seeded'},2],
  [{...tac,mode:'skirmish',mapSize:240,squads:4,districtStyle:'SHATTERED VILLAGE'},3]]){
  const s=make(set,seed);
  /* On and beside things, at their edges, and in the open; some of it already burning or down. */
  s.objects.forEach((o,i)=>{if(i%11===0)o.burning=true;if(i%13===0)o.hp=0;});
  for(let i=0;i<s.objects.length;i+=3){const o=s.objects[i];
   for(const [dx,dy] of [[0,0],[o.w/2+3.2,0],[o.w/2+3.19999,o.d/2],[0,o.d/2+3.2000001],[7,-5]]){
    const x=o.x+dx,y=o.y+dy;asked++;
    const a=s.fireFuelAt(x,y),b=fuelBefore.call(s,x,y);
    assert.equal(a,b,'fuel at '+x+','+y);if(a)found++;}}
 }
 assert(found>asked/10,'fuel found only '+found+' times in '+asked);
});

for(const [name,f] of tests){f();console.log('PASS '+name);n++;}
console.log(n+' Engine 6.0 district checks passed');
