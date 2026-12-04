/* The War 4.0 — training brains with NEAT, headless, against the simulation itself.

   node scripts/train-brains.cjs <mode> [--pop 40] [--gens 10] [--seed 1] [--workers 8] [--out brains/]

     xor       the textbook check that NEAT works here: should solve in a few dozen generations.
     imitate   record the written AI choosing targets in a few battles, then evolve a network that chooses
               the way it does (fitness: share of the written AI's choices it agrees with). A brain that
               starts competent, for the next mode to improve.
     target    evolve the soldier.target decision by fighting: each genome's side (Blue) fights staged
               section battles against the written AI (Red) on fixed seeds; fitness is the exchange
               (their losses for ours) and hits for rounds. --from file.json starts from a saved genome.
     war       evolve the war.attack decision: each genome commands Blue's attacks in short wars against
               Red's written staff; fitness is ground held and the exchange after so many days.

   The best genome of each generation is written to --out as JSON, with the run's history, and can be put
   in place of the written AI (brains.js: CinderBrains.fromGenome + assign). Evaluations run in parallel
   worker processes; every number here is a starting point, not a recipe (BRAINS.md). */
'use strict';
const fs=require('node:fs'),path=require('node:path'),{fork}=require('node:child_process');
const ROOT=path.join(__dirname,'..','game');
const argv=process.argv.slice(2);
const flag=(n,d)=>{const i=argv.indexOf('--'+n);return i<0?d:argv[i+1];};
const MODE=argv[0]&&!argv[0].startsWith('--')?argv[0]:'xor';

function loadSim(){
 for(const [,f] of fs.readFileSync(path.join(ROOT,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(ROOT,f));}
 return globalThis;
}

/* ---- evaluations (run inside workers) ------------------------------------------------------------- */

function battle(G,seed,genome,opts){
 const S=G.CinderSim.Simulation,B=G.CinderBrains;
 B.assigned={};
 if(genome){B.fromGenome('trainee','soldier.target',genome);B.assign('team:0','soldier.target','trainee');}
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',mode:'skirmish',
  squads:opts.squads||3,mapSize:opts.map||160,fireSupport:'none',scenario:'none',compactLayout:'',biome:'auto',
  transport:'none',armour:'none',obstacles:'none',power:'none',grid:'none',fires:'off'};
 const s=new S(seed);s.setAutoplay(true);
 const T=(opts.seconds||150)*30;
 for(let i=0;i<T&&!s.result;i++)s.step(1/30);
 const down=t=>s.units.filter(u=>u.team===t&&!u.editorRemoved&&(!u.alive||u.incapacitated)).length;
 const shots=t=>s.units.filter(u=>u.team===t).reduce((a,u)=>a+((s.ensurePerson(u)||{}).roundsFired||0),0);
 return{blueDown:down(0),redDown:down(1),blueShots:shots(0),result:s.result};
}
function warRun(G,seed,genome,opts){
 const W=G.CinderWar,B=G.CinderBrains;
 B.assigned={};
 if(genome){B.fromGenome('commander','war.attack',genome);B.assign('team:0','war.attack','commander');}
 const war=W.newWar({seed,size:opts.size||'small',scale:opts.scale||'light',player:null});
 W.step(war,(opts.days||5)*1440);
 const held=war.regions.filter(r=>r.owner===0).length-war.regions.filter(r=>r.owner===1).length;
 return{held,killed:war.stats.killed.slice(),regions:war.regions.length};
}
function evaluate(G,job){
 const {mode,genome,seeds,opts}=job;
 if(mode==='target'){
  let f=0;
  for(const seed of seeds){const r=battle(G,seed,genome,opts);f+=10+r.redDown-r.blueDown*1.2+(r.blueShots?r.redDown/r.blueShots*20:0);}
  return Math.max(0,f/seeds.length);
 }
 if(mode==='war'){
  let f=0;
  for(const seed of seeds){const r=warRun(G,seed,genome,opts);f+=20+r.held*2+(r.killed[1]-r.killed[0])*.1;}
  return Math.max(0,f/seeds.length);
 }
 if(mode==='imitate'){
  const N=G.CinderNEAT,net=N.networkOf(genome);
  let agree=0;
  for(const s of job.samples){let best=-1,bs=-Infinity;s.inputs.forEach((x,i)=>{const v=net.activate(x)[0];if(v>bs){bs=v;best=i;}});if(best===s.chosen)agree++;}
  return agree/Math.max(1,job.samples.length)*100;
 }
 return 0;
}

if(process.env.BRAIN_WORKER){
 const G=loadSim();
 process.on('message',job=>{let fitness=0,error=null;try{fitness=evaluate(G,job);}catch(e){error=String(e&&e.stack||e);}process.send({id:job.id,fitness,error});});
 return;
}

/* ---- the run ------------------------------------------------------------------------------------- */

const N=require('./neat.js');
const POP=+flag('pop',MODE==='xor'?150:MODE==='imitate'?80:30),GENS=+flag('gens',MODE==='xor'?100:MODE==='imitate'?40:8);
const SEED=+flag('seed',1),WORKERS=+flag('workers',Math.max(1,Math.min(12,require('node:os').cpus().length-2)));
const OUT=flag('out',path.join(__dirname,'..','brains'));
const log=(...a)=>console.log(...a);

function pool(n){
 const workers=[],queue=[],busy=new Map();let next=1;
 for(let i=0;i<n;i++){const w=fork(__filename,[MODE],{env:{...process.env,BRAIN_WORKER:'1'},silent:false});
  w.on('message',m=>{const cb=busy.get(m.id);busy.delete(m.id);if(m.error)console.error(m.error);cb(m.fitness||0);w.idle=true;pump();});w.idle=true;workers.push(w);}
 function pump(){for(const w of workers){if(!w.idle||!queue.length)continue;const j=queue.shift();w.idle=false;busy.set(j.job.id,j.cb);w.send(j.job);}}
 return{run(job){return new Promise(res=>{job.id=next++;queue.push({job,cb:res});pump();});},close(){for(const w of workers)w.kill();}};
}
function save(pop,point){
 fs.mkdirSync(OUT,{recursive:true});
 const file=path.join(OUT,point+'-'+MODE+'-seed'+SEED+'.json');
 fs.writeFileSync(file,JSON.stringify({point,mode:MODE,generation:pop.generation,best:pop.best?pop.best.toJSON():null,history:pop.history,cfg:pop.cfg},null,1));
 return file;
}

(async function main(){
 if(MODE==='xor'){
  const data=[[0,0,0],[0,1,1],[1,0,1],[1,1,0]];
  const pop=new N.Population({seed:SEED,inputs:2,outputs:1,population:POP});
  for(let g=0;g<GENS;g++){
   pop.evaluateAll((genome,net)=>{let e=0;for(const [a,b,y] of data){const o=net.activate([a,b])[0];e+=(o-y)**2;}return 4-e;});
   const best=pop.genomes.reduce((a,b)=>a.fitness>b.fitness?a:b);
   log('gen',g,'best',best.fitness.toFixed(3),'species',pop.species.length);
   if(best.fitness>3.9){log('solved at generation',g);pop.best=best;break;}
   pop.next();
  }
  log('saved',save(pop,'xor'));return;
 }
 const G=loadSim();
 const B=G.CinderBrains;
 if(MODE==='imitate'){
  /* Record the written AI. */
  B.record(['soldier.target'],6000);
  for(let i=0;i<+flag('battles',6);i++)battle(G,500+i,null,{seconds:+flag('seconds',150)});
  const samples=B.samples('soldier.target');
  log('recorded',samples.length,'target choices from the written AI');
  B.clear();
  const P=B.points['soldier.target'];
  const pop=new N.Population({seed:SEED,inputs:P.inputs.length,outputs:1,population:POP,outputActivation:'identity'});
  const work=pool(WORKERS);
  const sub=samples.filter((_,i)=>i%Math.max(1,Math.floor(samples.length/1500))===0);
  for(let g=0;g<GENS;g++){
   const fits=await Promise.all(pop.genomes.map(gn=>work.run({mode:'imitate',genome:gn.toJSON(),samples:sub})));
   pop.genomes.forEach((gn,i)=>gn.fitness=fits[i]);
   const best=Math.max(...fits);log('gen',g,'agrees with the written AI',best.toFixed(1)+'%','species',pop.species.length);
   pop.next();
  }
  work.close();log('saved',save(pop,'soldier.target'));return;
 }
 if(MODE==='target'||MODE==='war'){
  const point=MODE==='target'?'soldier.target':'war.attack';
  const P=B.points[point];
  const pop=new N.Population({seed:SEED,inputs:P.inputs.length,outputs:1,population:POP,outputActivation:MODE==='target'?'identity':'sigmoid'});
  const from=flag('from',null);
  if(from){const g=N.Genome.from(JSON.parse(fs.readFileSync(from,'utf8')).best);pop.genomes=pop.genomes.map((x,i)=>{const c=g.clone();if(i)c.mutate(pop.cfg,pop.inn,pop.r);return c;});pop.speciate();}
  const seeds=(flag('seeds',MODE==='target'?'701,702,703':'11,12')).split(',').map(Number);
  const opts=MODE==='target'?{seconds:+flag('seconds',150),squads:+flag('squads',3)}:{days:+flag('days',4),size:'small',scale:'light'};
  const work=pool(WORKERS);
  /* The written AI's own score on the same seeds, for comparison. */
  const baseline=await work.run({mode:MODE,genome:null,seeds,opts});
  log('written AI scores',baseline.toFixed(2),'on seeds',seeds.join(','));
  for(let g=0;g<GENS;g++){
   const t0=Date.now();
   const fits=await Promise.all(pop.genomes.map(gn=>work.run({mode:MODE,genome:gn.toJSON(),seeds,opts})));
   pop.genomes.forEach((gn,i)=>gn.fitness=fits[i]);
   const best=Math.max(...fits),mean=fits.reduce((a,b)=>a+b,0)/fits.length;
   log('gen',g,'best',best.toFixed(2),'mean',mean.toFixed(2),'written',baseline.toFixed(2),'species',pop.species.length,'('+Math.round((Date.now()-t0)/1000)+' s)');
   pop.next();
  }
  work.close();log('saved',save(pop,point));return;
 }
 log('Unknown mode '+MODE+'. Modes: xor, imitate, target, war.');
})();
