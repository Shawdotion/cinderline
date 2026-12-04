/* Neighbourhood 6.3 (Stage 2) — the batteries of STAGE2-PLAN.md §11, run at every merge: measurements, not tests.
     node tests/living-battery-2.cjs <tree> <outDir> [difficulty|firstnight|all] [parallel=3] [seeds=6] [minutes=90]
   - difficulty (§11.4): every infected mode, six seeds, at its default stage and at early (`mission~early`): the
     relay, the nests, the evacuation, bring them out, the lone man, the demolition, the recovery, the siege from the
     hub, the House; one JSON line a battle from the difficulty measure (W/D/L, casualties and bitten a man, infected
     that came and put down a man a minute, first man down, rounds, ms a step, the edge hold's peak);
   - firstnight (§11.3): FIRST NIGHT small, standard and large, six seeds, to relief or `minutes` of battle, one JSON
     line a night from the FIRST NIGHT measure (calls offered, answered, blocked, abandoned and unique callers; the
     town's exposures, turns and dead; households barred; the ending).
   Each battle is its own process, `parallel` at once, every one through the slot lock when there is one
   (harness/slot.cjs, beside the measures: the build's machine-wide pool); a battle already measured in outDir is not
   run again, so a battery stopped half way goes on where it stopped. At the end, one line a case: W/D/L and the
   battles that failed.
   The measures are the build's (scratchpad/s-work/measure-s.cjs, fnmeasure-s.cjs), found beside this tree's parent
   or named by MEASURE, FNMEASURE and SLOT; without them the battery says so and runs nothing (the game never needs
   them). */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const {spawn}=require('node:child_process'),fs=require('node:fs'),path=require('node:path');
const [treeArg,outArg,whichArg,parArg,seedsArg,minArg]=process.argv.slice(2);
if(!treeArg||!outArg){console.error('usage: node tests/living-battery-2.cjs <tree> <outDir> [difficulty|firstnight|all] [parallel=3] [seeds=6] [minutes=90]');process.exit(2);}
const tree=path.resolve(treeArg),out=path.resolve(outArg),which=whichArg||'all',P=+(parArg||3),SEEDS=+(seedsArg||6),MIN=+(minArg||90);
const scratch=path.join(GAME,'../..','..');
const find=(env,rel)=>{const p=process.env[env]||path.join(scratch,rel);return fs.existsSync(p)?p:null;};
const MEASURE=find('MEASURE','s-work/measure-s.cjs'),FNMEASURE=find('FNMEASURE','s-work/fnmeasure-s.cjs'),SLOT=find('SLOT','harness/slot.cjs');
const MODES=['hold','nest','evacuate','rescue','lone','demolish','recover','siegeHub','house'];
const STAGED=new Set(['hold','nest','evacuate','rescue','lone','demolish','recover']);
const jobs=[];
if(which==='all'||which==='difficulty'){
 if(!MEASURE)console.error('no difficulty measure (MEASURE): the difficulty battery is skipped');
 else for(const m of MODES)for(const c of STAGED.has(m)?[m,m+'~early']:[m])for(let s=1;s<=SEEDS;s++)
  jobs.push({group:'difficulty',key:c+'-'+s,args:[MEASURE,tree,c,String(s)]});
}
if(which==='all'||which==='firstnight'){
 if(!FNMEASURE)console.error('no FIRST NIGHT measure (FNMEASURE): the night battery is skipped');
 else for(const size of ['small','standard','large'])for(let s=1;s<=SEEDS;s++)
  jobs.push({group:'firstnight',key:size+'-'+s,args:[FNMEASURE,tree,size,String(s),String(MIN)]});
}
for(const g of ['difficulty','firstnight'])fs.mkdirSync(path.join(out,g),{recursive:true});
const todo=jobs.filter(j=>!fs.existsSync(path.join(out,j.group,j.key+'.json')));
console.log(jobs.length+' battles, '+todo.length+' to run, '+P+' at a time'+(SLOT?' through the slot lock':''));
let next=0,running=0;const t0=Date.now();
function launch(){
 while(running<P&&next<todo.length){
  const j=todo[next++];running++;
  const cmd=SLOT?[SLOT,'--',process.execPath,...j.args]:j.args;
  const ch=spawn(process.execPath,cmd,{env:process.env});let o='',e='';
  ch.stdout.on('data',d=>o+=d);ch.stderr.on('data',d=>e+=d);
  ch.on('close',code=>{
   running--;const line=o.trim().split('\n').pop()||'';
   const f=path.join(out,j.group,j.key);
   if(line[0]==='{')fs.writeFileSync(f+'.json',line+'\n');else fs.writeFileSync(f+'.err',(e||o).slice(-3000)+'\nexit '+code+'\n');
   console.log(j.group,j.key,code,Math.round((Date.now()-t0)/1000)+' s');
   if(next<todo.length)launch();else if(running===0)summary();
  });
 }
 if(!todo.length)summary();
}
function summary(){
 const rows={};
 for(const j of jobs){
  const f=path.join(out,j.group,j.key);const c=j.group+' '+j.key.replace(/-\d+$/,'');
  const r=rows[c]||(rows[c]={W:0,D:0,L:0,failed:0,n:0});
  if(!fs.existsSync(f+'.json')){r.failed++;continue;}
  let x;try{x=JSON.parse(fs.readFileSync(f+'.json','utf8'));}catch(e){r.failed++;continue;}
  r.n++;const res=String(x.result||x.outcome||x.end||'').toLowerCase();
  if(/win|won|victory|relief|held|success/.test(res))r.W++;else if(/lose|lost|defeat|fail|overrun/.test(res))r.L++;else r.D++;
 }
 for(const [c,r] of Object.entries(rows))console.log(c.padEnd(32)+' n '+r.n+'  W/D/L '+r.W+'/'+r.D+'/'+r.L+(r.failed?'  failed '+r.failed:''));
 console.log('battery done in '+Math.round((Date.now()-t0)/1000)+' s');
}
launch();
