/* What grows 7.329: shapes and directions. The trees, the bushes and the grass read the climate the rock reads (rock.ts
   grows): the warmest month's mean at a point's height says whether a tree stands there and how tall, whether a bush
   does, how much of the ground the turf closes and how high it grows; what the turf leaves is stony ground (kind 21).
   So: up a mountain the trees thin, stand short and end, then the bushes, then the turf breaks up; the pass, all of it
   above its treeline, has none; a warm country is as it was; and off, 7.328.  node tests/test-grows-7329.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(GAME+'/'+f);}
for(const f of ['atlas-time.js','atlas-place.js'])require(GAME+'/'+f);
const S=CinderSim.Simulation,W=globalThis.CinderWar,GM=W.rockModel.grow;
let n=0;const ok=(name,fn)=>{fn();n++;console.log('ok  ',name);};
const BASE={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'woodland',biome:'woodland',squads:3,
 armour:'none',transport:'none',fireSupport:'none',mode:'skirmish',scenario:'none',fires:'off',drones:0};
/* a 2 km window at a sheet place with the law on or off (snow off, to read the ground); or, with no place, a seed's own map */
const raise=(place,on)=>{const was=[GM.on,S.snowModel.on];GM.on=on;S.snowModel.on=false;
 try{const rec=place?S.atlasPlace.record({x:place[0],y:place[1],land:'vir',name:'here'},globalThis.CinderAtlasTime.t(2026,8,16,13,30,2),{0:{army:'coalition'},1:{army:'federation'}},'shaped',{}):null;
  S.settings=place?{...BASE,mapSize:2000,atlas:rec}:{...BASE,mapSize:240};const s=new S(61941968);s.swardGrid();return s;}   // the grass is laid when first asked for: ask now, under this switch
 finally{[GM.on,S.snowModel.on]=was;}};
/* by quarter of the window's height: trees, their mean height, bushes, the share of the grid stony, the grass's mean height (cm) */
const belts=(s)=>{const H=(x,y)=>s.heightAt(x,y),G=s.swardGrid();let lo=1e9,hi=-1e9;
 for(let y=20;y<s.map.h;y+=40)for(let x=20;x<s.map.w;x+=40){const z=H(x,y);lo=Math.min(lo,z);hi=Math.max(hi,z);}
 const b=z=>Math.min(3,Math.max(0,Math.floor((z-lo)/(hi-lo+.01)*4))),R=[0,1,2,3].map(()=>({trees:0,th:0,bushes:0,cells:0,stony:0,gh:0,gn:0}));
 for(const t of s.trees){const r=R[b(H(t.x,t.y))];r.trees++;r.th+=t.h;}
 for(const f of s.foliage)if(f.bush)R[b(H(f.x,f.y))].bushes++;
 for(let q=0;q<G.kind.length;q+=7){const x=((q%G.w)+.5)*G.c,y=(Math.floor(q/G.w)+.5)*G.c,r=R[b(H(x,y))],k=G.kind[q];r.cells++;if(k===21)r.stony++;if(k===7||k===8){r.gh+=G.hgt[q];r.gn++;}}
 return R.map(r=>({trees:r.trees,tall:r.trees?r.th/r.trees:0,bushes:r.bushes,stony:r.stony/Math.max(1,r.cells),grass:r.gn?r.gh/r.gn:0}));};

const mtn=raise([25,-469],true),mtn0=raise([25,-469],false),A=belts(mtn),B=belts(mtn0),GR=W.rock.grows(mtn);
ok('the law: colder with height, and a tree asks more warmth than a bush, a bush more than turf',()=>{
 assert.ok(GR.lapse>0&&GR.warm(1000)<GR.warm(0)-6,'lapse');
 for(const z of [0,300,600,900,1200]){assert.ok(GR.tree(z)<=GR.shrub(z)+1e-9&&GR.shrub(z)<=GR.turf(z)+1e-9,'order at '+z);assert.ok(GR.tree(z+300)<=GR.tree(z)&&GR.tall(z+300)<=GR.tall(z),'falls at '+z);}
 const dry=W.rock.climateLook({tAnn:21.4,amp:7.2,rain:60}),wet=W.rock.climateLook({tAnn:7,amp:9,rain:1300});assert.ok(dry.turf===0&&wet.turf===1,'a desert has no turf');});

ok('up a mountain the trees thin, stand short and end; then the bushes; then the turf breaks into stones, and grows short',()=>{
 console.log('  by quarter of its height (warmest month '+[0,1,2,3].map(i=>GR.warm((i+.5)*350).toFixed(0)).join(', ')+' C): trees '+A.map(r=>r.trees).join(', ')+' (7.328: '+B.map(r=>r.trees).join(', ')+
  '), their height '+A.map(r=>r.tall.toFixed(1)).join(', ')+' m; bushes '+A.map(r=>r.bushes).join(', ')+'; stony '+A.map(r=>(100*r.stony).toFixed(0)).join(', ')+' %; grass '+A.map(r=>r.grass.toFixed(0)).join(', ')+' cm');
 assert.equal(A[0].trees,B[0].trees);assert.ok(A[1].trees<B[1].trees*.5&&A[1].trees>0,'thinning');assert.ok(A[2].trees===0&&A[3].trees===0&&B[3].trees>100,'ended');
 assert.ok(A[1].tall<A[0].tall*.7,'short at the line');assert.ok(Math.abs(B[1].tall-B[0].tall)<1,'7.328: one height');
 assert.ok(A[3].bushes<B[3].bushes*.2&&A[1].bushes>=B[1].bushes*.9,'bushes end higher than trees');
 assert.ok(A[3].stony>.05&&A[0].stony===0&&B[3].stony===0,'stony ground');assert.ok(A[3].grass<A[0].grass*.6&&A[3].grass<B[3].grass*.5,'short turf');});

ok('stony ground is ground a boot meets: loose stones, no grass standing on it',()=>{
 const G=mtn.swardGrid();let q=-1;for(let i=0;i<G.kind.length&&q<0;i++)if(G.kind[i]===21)q=i;assert.ok(q>=0,'none');
 const x=((q%G.w)+.5)*G.c,y=(Math.floor(q/G.w)+.5)*G.c;assert.equal(G.hgt[q],0);
 if(mtn.footingAt){const f=mtn.footingAt(x,y);assert.ok(!f||f.water>0||f.ground==='gravel'||f.kind!=='loam','footing: '+(f&&f.ground));}});

ok('a warm country is as it was: a seed\'s own map has the same trees, bushes and ground with the law on and off',()=>{
 const a=raise(null,true),b=raise(null,false),ka=a.swardGrid().kind,kb=b.swardGrid().kind;
 assert.equal(a.trees.length,b.trees.length);assert.equal(a.foliage.length,b.foliage.length);assert.ok(a.trees.every((t,i)=>t.x===b.trees[i].x&&t.h===b.trees[i].h),'trees');
 assert.ok(ka.every((k,i)=>k===kb[i]),'kinds');console.log('  '+a.trees.length+' trees, '+a.foliage.length+' crowns and bushes, alike');});

console.log('all '+n+' passed');
