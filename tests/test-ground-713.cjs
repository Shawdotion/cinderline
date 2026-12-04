/* Living ground 7.13: shapes and directions. Every battle has a day of the year that agrees with its biome, on a stream of
   its own; the ground's kinds are painted on every map by one painter that the battle's own grid shares; the grass the
   battle knows hides a man lying in a July meadow from a field's length and not a man standing in it, and nothing grows
   in deep winter, on burnt ground or on a road; the gusts average to the battle's wind and smoke keeps its mass in them;
   with the edition's switches off, a battle is the battle it was.
   node tests/test-ground-713.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
const make=(o,seed)=>{S.settings=Object.assign({mapSize:180,squads:2,mode:'skirmish',timeOfDay:'day',weather:'CLEAR',armour:'none',transport:'none',fireSupport:'none',drones:0},o);const s=new S(seed||4242);s.setAutoplay(true);return s;};
const inRanges=(d,R)=>R.some(([a,b])=>a<=b?d>=a&&d<=b:d>=a||d<=b);

test('every battle has a day that agrees with its biome, the same for the same seed',()=>{
 for(const biome of ['winter','thaw','summer','woodland','arid','ashen'])for(const seed of [3,77,4242]){
  const s=make({biome},seed),d=s.season;
  assert.ok(d&&d.doy>=1&&d.doy<=365,biome+' has a day');
  assert.ok(inRanges(d.doy,S.seasonRanges[biome]),biome+' '+d.label+' lies in its months');
  assert.equal(make({biome},seed).season.doy,d.doy,'the same seed, the same day');
 }
 /* a month asked for with the biome left to the seed: the month's biome */
 assert.equal(make({season:'1'},9).biome.key,'winter');
 assert.equal(make({season:'11'},9).biome.key,'thaw');
 assert.equal(make({season:'11'},9).season.month,11,'November holds for the thaw\'s look');
 /* the atlas's day comes first, even laid after the battle's setup */
 const a=make({biome:'woodland'},4242);a.atlas={when:{y:1958,m:9,d:21,hh:5,mm:40,doy:264}};
 assert.equal(S.groundLook(a).doy,264,'the ground reads the atlas\'s day');assert.equal(a.swardGrid().look.doy,264,'and so does the battle\'s grass');
 assert.ok(S.seasonBiomeFor(9,21).includes('woodland')&&!S.seasonBiomeFor(9,21).includes('winter'),'a day\'s biomes, for the atlas to fit its ground');
});

test('one painter for both: the battle\'s grid and the drawing\'s picture say the same kind at a point',()=>{
 const s=make({biome:'woodland',season:'7'});
 const fine={w:2048,h:1536,data:new Uint8Array(2048*1536)};
 assert.ok(S.groundPaint(s,fine),'a generated map is painted');
 const G=s.swardGrid();let agree=0,n=0;
 for(let j=2;j<G.h-2;j+=7)for(let i=2;i<G.w-2;i+=7){const x=(i+.5)*G.c,y=(j+.5)*G.c,k=fine.data[Math.floor(y/s.map.h*1536)*2048+Math.floor(x/s.map.w*2048)];n++;if(k===G.kind[j*G.w+i])agree++;}
 assert.ok(agree/n>.97,'the two grids agree at '+(agree/n*100).toFixed(1)+'% of points (they differ only within a cell of an edge)');
 const K=S.groundKinds;let road=0,meadow=0;for(let q=0;q<G.kind.length;q++){if(G.kind[q]===K.asphalt&&G.hgt[q])road++;if(G.kind[q]===K.meadow)meadow++;}
 assert.equal(road,0,'nothing grows on a road');assert.ok(meadow>G.kind.length*.3,'most of the open ground is meadow');
});

test('July meadow: a man lying in it is gone from a field\'s length, a crouching one shows his head, a standing one is seen',()=>{
 const s=make({biome:'woodland',season:'7',country:'TREE BELTS',mapSize:240}),G=s.swardGrid();
 assert.ok(G.maxH>.6,'knee-high in July: '+G.maxH.toFixed(2)+' m');
 /* a man lying in meadow with 45 m of it to the west, nine samples in ten of it standing over 45 cm */
 let p=null;for(let j=40;j<G.h-40&&!p;j+=3)for(let i=100;i<G.w-40;i+=3){if(G.hgt[j*G.w+i]<45)continue;let tall=0,n=0;for(let k=0;k<=90;k+=3){n++;if(G.hgt[j*G.w+i-k]>=45)tall++;}if(tall>=.9*n){p={x:(i+.5)*G.c,y:(j+.5)*G.c};break;}}
 assert.ok(p,'45 m of standing meadow');
 const at=(d,post)=>s.swardSee({x:p.x-d,y:p.y,posture:'stand'},{x:p.x,y:p.y,posture:post});
 assert.ok(at(40,'prone')<.05,'prone at 40 m: '+at(40,'prone').toFixed(3));
 assert.ok(at(5,'prone')>at(40,'prone'),'nearer, more of him');
 assert.ok(at(40,'crouch')>.4&&at(40,'crouch')<1,'crouching at 40 m shows his head and shoulders: '+at(40,'crouch').toFixed(2));
 assert.equal(at(40,'stand'),1,'standing at 40 m');
 assert.ok(s.swardDrag(p.x,p.y)<1&&s.swardDrag(p.x,p.y)>.85,'a little drag pushing through: '+s.swardDrag(p.x,p.y).toFixed(3));
});

test('dead places stay dead: deep winter, burnt ground',()=>{
 for(const biome of ['winter','ashen']){const s=make({biome}),G=s.swardGrid();
  /* (Breaking trail 7.82) Under the snow lies last year's grass, and where the snow is shallower than its stems they stand
     out of it (sward.js S.stalkModel): what stands tall enough to hide anything stands only where the snow is thin, and
     is little of the snow. Deep winter still grows nothing. */
  if(biome==='winter'&&s.snow){
   let tall=0,snowy=0;
   for(let j=0;j<G.h;j++)for(let i=0;i<G.w;i++){const q=j*G.w+i;if(G.kind[q]!==16)continue;snowy++;
    if(G.hgt[q]>=25){tall++;assert.ok(s.snowAt((i+.5)*G.c,(j+.5)*G.c)<.1,'a stalk 25 cm out of snow 10 cm deep or more');}}
   assert.ok(tall<.02*snowy,'winter grows a meadow: '+tall+' of '+snowy+' snow cells');
  }else assert.ok(!(G.maxH>=.25),biome+' grows nothing that hides: '+G.maxH);}
});

test('the wind is one field: its gusts average the battle\'s wind, run four tenths either way of it, veer, and differ battle to battle; off, it is steady',()=>{
 const s={wind:{x:5,y:1.5,gust:1.7},time:120,operationSeed:4242};const f=[];
 /* over some kilometres and several minutes: the slow octave's lulls are 220 m across */
 for(let i=0;i<8000;i++)f.push(S.gustAt(s,(i%89)*41.3,Math.floor(i/89)*39.7,s.time+(i%7)*60));f.sort((a,b)=>a-b);
 const mean=f.reduce((a,b)=>a+b)/f.length;
 assert.ok(Math.abs(mean-1)<.05,'mean '+mean.toFixed(3));assert.ok(f[7600]>1.25&&f[400]<.75,"p5 "+f[400].toFixed(2)+", p95 "+f[7600].toFixed(2));
 assert.equal(S.gustAt({wind:{x:5,y:0,gust:1}},10,10,5),1,'a steady wind');
 assert.equal(S.gustAt(s,33,44,7),S.gustAt(s,33,44,7),'the same field every time it is asked');
 let other=0;for(let i=0;i<50;i++)if(S.gustAt(s,i*9,i*5,7)!==S.gustAt({...s,operationSeed:4243},i*9,i*5,7))other++;
 assert.ok(other>40,'another battle, other gusts');
 /* the field W(x, y, z, t): the log profile below 10 m, the gust's veer, a vertical gust above the ground */
 const b=make({biome:'woodland',season:'7'});b.wind={x:5,y:1.5,gust:1.7,speed:Math.hypot(5,1.5),dir:Math.atan2(1.5,5)};
 const lo=b.windAt(50,50,1,10),hi=b.windAt(50,50,10,10),u10=Math.hypot(5,1.5);
 assert.ok(Math.hypot(lo.x,lo.y)<Math.hypot(hi.x,hi.y),'slower near the ground');
 let veer=0,vert=0;for(let i=0;i<200;i++){const w=b.windAt(i*7,i*3,10,i);veer=Math.max(veer,Math.abs(Math.atan2(w.y,w.x)-Math.atan2(1.5,5)));vert=Math.max(vert,Math.abs(w.z));}
 assert.ok(veer>.1&&veer<.4,'it veers: '+veer.toFixed(2)+' rad');assert.ok(vert>0&&vert<.3*u10,'a vertical gust: '+vert.toFixed(2)+' m/s');
 S.gustModel.on=false;try{const w=b.windAt(10,10,10,5),w2=b.windAt(90,40,10,50);assert.ok(w.x===w2.x&&w.y===w2.y&&w.z===0,'off: the mean, the same everywhere');}finally{S.gustModel.on=true;}
});

test('smoke keeps its mass in gusts, and a gust carries it further',()=>{
 const F=CinderSmokeField,geo={groundAt:()=>0,roofedAt:()=>false,solidsIn:()=>[],solidity:()=>1};
 const runOf=gusts=>{const fl=F.create(200,200,geo),w={x:5,y:1.5,gust:1.7},sm={wind:w,time:0};F.inject(fl,40,100,0,500);F.inject(fl,40,100,1,300);
  for(let k=0;k<200;k++){sm.time=k*.1;const air={wx:5,wy:1.5,z0:.1,night:false};if(gusts){const r=S.gustRun(sm,sm.time),sa=S.gustSalts(sm);air.gust=(x,y)=>S.gustTurn(sm,x,y,sm.time,r,sa);air.gustMax=1.56;}F.step(fl,.1,air);}
  const t=F.total(fl);return{total:typeof t==='number'?t:t.smoke,box:fl.smoke.box};};
 const a=runOf(false),b=runOf(true);
 assert.ok(Math.abs(a.total-b.total)/a.total<.02,'steady '+a.total.toFixed(1)+', gusts '+b.total.toFixed(1));
 assert.ok(b.box.x1>=a.box.x1,'as far downwind at least');
});

test('with the edition\'s switches off a battle is the battle it was; on, the grass and the gusts are read',()=>{
 const digest=s=>s.units.map(u=>u.x.toFixed(6)+','+u.y.toFixed(6)+','+u.alive).join(';');
 const fight=on=>{for(const n of S.groundSwitches)S[n].on=on;try{const s=make({biome:'woodland',season:'7',squads:3},31);for(let i=0;i<30*20;i++)s.step(1/30);return digest(s);}finally{for(const n of S.groundSwitches)S[n].on=true;}};
 const off1=fight(false),off2=fight(false);
 assert.equal(off1,off2,'off, the same battle each time');
 S.seasonModel.on=false;let noDate;try{noDate=fight(false);}finally{S.seasonModel.on=true;}
 assert.equal(noDate,off1,'the date alone moves nothing in the battle');
 assert.deepEqual(S.groundSwitches.slice().sort(),['gustModel','swardModel']);
});

let failed=0;
for(const [n,f] of tests){const t0=Date.now();try{f();console.log('ok  ',n,'('+((Date.now()-t0)/1000).toFixed(1)+' s)');}catch(e){failed++;console.log('FAIL',n,'\n  ',e.message);}}
console.log(tests.length-failed+' of '+tests.length);
process.exitCode=failed?1:0;
