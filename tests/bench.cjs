/* Simulation benchmark and combat-shape probe.

   Two jobs, deliberately in one tool so a performance change can never be landed without
   showing what it did to the fighting:

     performance  - wall time per simulation step at several unit counts and map sizes
     shape        - the emergent combat profile: engagement distance spread, plan mix,
                    how close the sides actually get, hit rates

   Usage:  node tests/bench.cjs [--seconds 60] [--seeds 3] [--json out.json] [--quick] [--shape-only]

   Determinism note: the simulation is seeded, so shape numbers are reproducible for a given
   seed set. Timing numbers are not; they move with machine load. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path=require('node:path');
/* The whole simulation stack, in load order — the same set index.html serves, minus the
   renderer and the interface. Benchmarking a subset measures a build nobody plays: the
   command net, logistics, individual layer, comms and supporting arms all cost something, and
   a number that excludes them cannot show when that cost changes. */
/* Read from index.html rather than listed here: a hand-kept list had fallen twenty-odd layers
   behind the page (bodies, casings, fire, storm, prisoners, extraction, the conduct and command
   layers), so the benchmark was timing a build nobody played. Stops where the tests stop, at the
   first presentation file. */
for(const [,f] of require('node:fs').readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
const S=globalThis.CinderSim.Simulation,dist=globalThis.CinderSim.dist;

const argv=process.argv.slice(2);
const flag=(n,d)=>{const i=argv.indexOf('--'+n);return i<0?d:argv[i+1];};
const has=n=>argv.includes('--'+n);
const SECONDS=+flag('seconds',has('quick')?30:60);
const SEEDS=+flag('seeds',has('quick')?1:3);
const HZ=30;

const q=(a,p)=>{if(!a.length)return 0;const b=[...a].sort((x,y)=>x-y);return b[Math.min(b.length-1,Math.floor(b.length*p))];};
const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;

/* One run. Instruments shoot() and samples plan/proximity state on a coarse cadence so the
   probe itself does not dominate the timing it is measuring. */
function run(opts){
 S.settings={mode:opts.mode||'battle',mapSize:opts.mapSize,environment:opts.environment||'winter'};
 const sim=new S(opts.seed);
 // Both sides must be under AI command, or team 0 sits still awaiting player orders and
 // half the battlefield never manoeuvres.
 if(sim.setAutoplay)sim.setAutoplay(true);
 const shotD=[],plans={},stepMs=[];
 let closest=Infinity,losSamples=0,losUnder50=0;
 const realShoot=S.prototype.shoot;
 S.prototype.shoot=function(u,target){
  const before=this.stats.shots,r=realShoot.call(this,u,target);
  if(this.stats.shots>before)shotD.push(dist(u,target));
  return r;};
 const steps=SECONDS*HZ;
 try{
  for(let i=0;i<steps;i++){
   const t0=process.hrtime.bigint();
   sim.step(1/HZ);
   stepMs.push(Number(process.hrtime.bigint()-t0)/1e6);
   if(i%30===0)for(const u of sim.units){
    if(!u.alive)continue;
    plans[u.plan||'(none)']=(plans[u.plan||'(none)']||0)+1;
    for(const v of sim.units){
     if(!v.alive||v.team===u.team)continue;
     const d=dist(u,v);
     if(d<closest)closest=d;
     if(d<50){losSamples++;if(sim.sight(u,v))losUnder50++;}
    }
   }
  }
 }finally{S.prototype.shoot=realShoot;}
 const units=sim.units.length;
 return{
  mapSize:opts.mapSize,seed:opts.seed,units,
  map:sim.map.w+'x'+sim.map.h,
  msPerStep:mean(stepMs),msP95:q(stepMs,.95),
  usPerUnitStep:units?mean(stepMs)*1000/units:0,
  realtimeFactor:mean(stepMs)>0?(1000/HZ)/mean(stepMs):Infinity,
  shots:sim.stats.shots,hits:sim.stats.hits,
  hitRate:sim.stats.shots?sim.stats.hits/sim.stats.shots:0,
  d:{min:shotD.length?Math.min(...shotD):0,p5:q(shotD,.05),median:q(shotD,.5),p95:q(shotD,.95),
     max:shotD.length?Math.max(...shotD):0,
     under50:shotD.filter(v=>v<50).length,under100:shotD.filter(v=>v<100).length,
     over300:shotD.filter(v=>v>300).length,over500:shotD.filter(v=>v>500).length,
     spread:q(shotD,.95)-q(shotD,.05)},
  closest:Number.isFinite(closest)?closest:0,
  closeContactSamples:losUnder50,
  plans,result:sim.result,
 };
}

function planMix(plans){
 const tot=Object.values(plans).reduce((a,b)=>a+b,0)||1;
 return Object.entries(plans).sort((a,b)=>b[1]-a[1])
  .map(([k,v])=>k+' '+Math.round(100*v/tot)+'%').join(' · ');
}

const MAPS=flag('maps',null);
const CONFIGS=MAPS?MAPS.split(',').map(v=>({mapSize:+v}))
 :has('quick')?[{mapSize:180}]
 :[{mapSize:120},{mapSize:180},{mapSize:240}];
const SEED_LIST=[404,11,7777].slice(0,SEEDS);

const rows=[];
for(const cfg of CONFIGS)for(const seed of SEED_LIST)rows.push(run({...cfg,seed}));

const out={when:new Date().toISOString(),seconds:SECONDS,hz:HZ,node:process.version,rows};

console.log('CINDERLINE BENCH  '+SECONDS+' s at '+HZ+' Hz  ·  node '+process.version);
console.log();
if(!has('shape-only')){
 console.log('PERFORMANCE');
 console.log('  map        units   ms/step   p95     us/unit   realtime');
 for(const r of rows)console.log('  '+r.map.padEnd(10)+String(r.units).padStart(5)+
  r.msPerStep.toFixed(3).padStart(10)+r.msP95.toFixed(2).padStart(8)+
  r.usPerUnitStep.toFixed(1).padStart(10)+(r.realtimeFactor.toFixed(1)+'x').padStart(11));
 const agg=rows.filter(r=>r.mapSize===180);
 if(agg.length)console.log('  180 m mean: '+mean(agg.map(r=>r.msPerStep)).toFixed(3)+' ms/step');
 console.log();
}
console.log('COMBAT SHAPE');
console.log('  map        shots  hit%   min   p5  med  p95   max  spread  <50m <100m >300m >500m  closest');
for(const r of rows)console.log('  '+r.map.padEnd(10)+String(r.shots).padStart(5)+
 (100*r.hitRate).toFixed(0).padStart(6)+'%'+
 r.d.min.toFixed(0).padStart(6)+r.d.p5.toFixed(0).padStart(5)+r.d.median.toFixed(0).padStart(5)+
 r.d.p95.toFixed(0).padStart(5)+r.d.max.toFixed(0).padStart(6)+r.d.spread.toFixed(0).padStart(8)+
 String(r.d.under50).padStart(6)+String(r.d.under100).padStart(6)+String(r.d.over300).padStart(6)+
 String(r.d.over500).padStart(6)+r.closest.toFixed(0).padStart(9));
console.log();
console.log('PLAN MIX');
for(const r of rows)console.log('  '+r.map.padEnd(10)+'seed '+String(r.seed).padEnd(6)+planMix(r.plans));

const jsonPath=flag('json',null);
if(jsonPath){require('node:fs').writeFileSync(path.resolve(jsonPath),JSON.stringify(out,null,1));console.log('\nwrote '+jsonPath);}
