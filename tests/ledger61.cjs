/* Weight 6.1 — the CPU and memory ledger (PLAN-61 §7.3). W6, the integrator, owns this file.

   Every stream says what its change costs a step, and the plan adds the lines up into what a big battle costs. The
   ledger measures them the same way for every stream, on the same battles: a battle is warmed, then stepped for a
   measured stretch with the CPU profiler on, and the time spent in every file of the battle is added up by whose
   file it is (PLAN-61 §4's ownership):

     frame    new: step-frame.js men-index.js fixtures.js      owned: sim.js soldier-shape.js operations.js ballistics.js
                                                                      senses.js ai-net.js fieldcraft.js
     move     new: locomotion.js routes-pull.js                owned: ai-soldier.js ai-section.js reorganisation.js cqc.js
                                                                      drills.js embark.js extraction.js prisoners.js
                                                                      bodies.js breaking.js hunters.js inspect.js
                                                                      wing-exercises.js war-forces.js
     motor    new: body.js                                     owned: weapons.js fire-modes.js fall-of-shot.js
                                                                      experience.js possess.js mounts.js amphibians.js
                                                                      zombies.js corners.js
     physio   new: body-clock.js effort.js                     owned: heart.js wounds.js medical.js injuries.js
                                                                      malfunctions.js talent.js combat-options.js
     ears     new: acoustics.js hearing.js                     owned: ai-picture.js comms.js blast-throw.js grenades.js
     rest     every other file of the battle (thinking, sight, vehicles, fire support ...); native: the engine's own
              (garbage collection, builtins)

   Each line is µs per man-step (a man-step is one man alive on the field for one step) and ms a step, so that lines
   measured on a few hundred men can be read at 1,000 and 1,500 (a skirmish fields at most 438 men; until a bigger
   battle exists those two columns are worked out from the per-man figure, and say so). A stage is measured with its
   switch on and off (`--off=`), and every 6.1 switch off (`--alloff`): the difference is what the stage costs. Battles
   with a switch off are different battles, so a difference within a few per cent is noise; the per-file lines are
   the steadier measure. Figures are indicative on a shared machine (PLAN-61 §7.3).

   The gates (PLAN-61 §7.3), worked out where the stream has built its files:
     ears     its new files at most 4 ms a step at 1,000 men
     motor    body.js at most 0.5 µs a man-step
     move     net no dearer: total µs a man-step with locomotionModel on no more than off
     physio   at most what it measured when it merged (reported)
   A line over its gate is to be made cheaper, never paid for by men seeing or thinking less.

   Memory (--memory): heap and typed-array bytes after setup and at the end of the run, after a collection, for the
   ledger's memory line (big480 and the 1 km case, 10 s warm and 110 s measured, is the plan's 120 s).

   USE
     node tests/ledger61.cjs <tree> [--case=battle360:3,big480:3,landing-bn:3] [--warm=10] [--measure=30] [--off=a,b]
                       [--alloff] [--vs=<tree> --vslabel=<name>] [--noprof] [--memory] [--par=3] [--out=<file.json>]
                       [--label=<name>]
         --vs runs the same battles on another tree (the stage before, or 6.0), each beside this tree's, so that the
         two are compared under the same load (separate runs on a shared machine can differ by half)
     node tests/ledger61.cjs show <file.json> [<other.json>]     the table of one ledger, or of two side by side */
'use strict';
const fs=require('node:fs'),path=require('node:path');
const {spawn}=require('node:child_process');
const CASES=require('./cases61.cjs');
const SWITCHES=['bodyClockModel','effortModel','locomotionModel','motorModel','earModel'];
const OWN={
 frame:{new:['step-frame.js','men-index.js','fixtures.js'],owned:['sim.js','soldier-shape.js','operations.js','ballistics.js','senses.js','ai-net.js','fieldcraft.js']},
 move:{new:['locomotion.js','routes-pull.js'],owned:['ai-soldier.js','ai-section.js','reorganisation.js','cqc.js','drills.js','embark.js','extraction.js','prisoners.js',
  'bodies.js','breaking.js','hunters.js','inspect.js','wing-exercises.js','war-forces.js']},
 motor:{new:['body.js'],owned:['weapons.js','fire-modes.js','fall-of-shot.js','experience.js','possess.js','mounts.js','amphibians.js','zombies.js','corners.js']},
 physio:{new:['body-clock.js','effort.js'],owned:['heart.js','wounds.js','medical.js','injuries.js','malfunctions.js','talent.js','combat-options.js']},
 ears:{new:['acoustics.js','hearing.js'],owned:['ai-picture.js','comms.js','blast-throw.js','grenades.js']}
};
const STREAMS=Object.keys(OWN);
const fileGroup={};for(const s of STREAMS){for(const f of OWN[s].new)fileGroup[f]=[s,'new'];for(const f of OWN[s].owned)fileGroup[f]=[s,'owned'];}
const r2=v=>v==null||!Number.isFinite(v)?null:Math.round(v*100)/100,r3=v=>v==null||!Number.isFinite(v)?null:Math.round(v*1000)/1000;
function args(list){const o={_:[]};for(const a of list){if(a.startsWith('--')){const eq=a.indexOf('=');if(eq>0)o[a.slice(2,eq)]=a.slice(eq+1);else o[a.slice(2)]=true;}else o._.push(a);}return o;}

/* ---- one measured battle (a child process) --------------------------------------------------------------------- */
async function child(job){
 const html=fs.readFileSync(path.join(job.tree,'index.html'),'utf8'),files=[];
 for(const [,f] of html.matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;files.push(f);require(path.join(job.tree,f));}
 const S=globalThis.CinderSim.Simulation;
 const found=SWITCHES.filter(n=>S[n]&&typeof S[n]==='object'),off=[];
 for(const n of job.off==='all'?SWITCHES:job.off||[])if(S[n]&&typeof S[n]==='object'){S[n].on=false;off.push(n);}
 const mem=()=>{if(global.gc){global.gc();global.gc();}const m=process.memoryUsage();return{heapMB:r2(m.heapUsed/1e6),arrayMB:r2(m.arrayBuffers/1e6),rssMB:r2(m.rss/1e6)};};
 const before=job.memory?mem():null;
 S.settings=JSON.parse(JSON.stringify(CASES[job.case]||JSON.parse(job.case)));
 const t0=Date.now();const s=new S(+job.seed);s.setAutoplay(true);const setupMs=Date.now()-t0;
 const afterSetup=job.memory?mem():null;
 for(let i=0;i<job.warm*30&&!s.result;i++)s.step(1/30);
 let session=null;
 if(job.prof){const insp=require('node:inspector/promises');session=new insp.Session();session.connect();
  await session.post('Profiler.enable');await session.post('Profiler.setSamplingInterval',{interval:job.interval||250});await session.post('Profiler.start');}
 const ms=[];let manSteps=0,unitSteps=0;const men0=s.units.filter(u=>u.alive&&!u.zombie).length;
 for(let i=0;i<job.measure*30&&!s.result;i++){
  const a=process.hrtime.bigint();s.step(1/30);ms.push(Number(process.hrtime.bigint()-a)/1e6);
  for(const u of s.units)if(u.alive){unitSteps++;if(!u.zombie)manSteps++;}
 }
 let prof=null;
 if(session){
  const {profile}=await session.post('Profiler.stop');session.disconnect();
  const byId=new Map(profile.nodes.map(n=>[n.id,n])),self=new Map();let total=0;
  for(let i=0;i<profile.samples.length;i++){const id=profile.samples[i],dt=profile.timeDeltas[i]||0;total+=dt;self.set(id,(self.get(id)||0)+dt);}
  const byFile=new Map();
  for(const [id,t] of self){const n=byId.get(id),url=n.callFrame.url||'';const f=url?path.basename(url.replace(/^file:\/\/\/?/,'')):'(native) '+(n.callFrame.functionName||'');byFile.set(f,(byFile.get(f)||0)+t);}
  const loaded=new Set(files);
  const groups={native:0,rest:0,harness:0};for(const s_ of STREAMS)groups[s_]={new:0,owned:0};
  for(const [f,t] of byFile){
   if(fileGroup[f])groups[fileGroup[f][0]][fileGroup[f][1]]+=t;
   else if(loaded.has(f))groups.rest+=t;
   else if(f==='ledger61.cjs')groups.harness+=t;
   else groups.native+=t;
  }
  const us=t=>r3(t/Math.max(1,manSteps));   // profile times are µs
  const out={totalMs:r2(total/1e3),usPerManStep:{},msPerStep:{}};
  for(const k in groups){if(typeof groups[k]==='number'){out.usPerManStep[k]=us(groups[k]);out.msPerStep[k]=r3(groups[k]/1e3/ms.length);}
   else{out.usPerManStep[k]={new:us(groups[k].new),owned:us(groups[k].owned)};out.msPerStep[k]={new:r3(groups[k].new/1e3/ms.length),owned:r3(groups[k].owned/1e3/ms.length)};}}
  out.topFiles=[...byFile].sort((a,b)=>b[1]-a[1]).slice(0,15).map(([f,t])=>[f,r2(100*t/total)]);
  prof=out;
 }
 const sorted=ms.slice().sort((a,b)=>a-b),n=sorted.length,sum=ms.reduce((a,b)=>a+b,0);
 return{case:job.case,seed:+job.seed,variant:job.variant,switchesFound:found,switchedOff:off,men:men0,steps:n,setupMs,profiled:!!job.prof,
  ms:{mean:r3(sum/n),p50:r3(sorted[Math.floor(n*.5)]),p95:r3(sorted[Math.floor(n*.95)])},manSteps,unitSteps,
  usPerManStep:r3(sum*1000/Math.max(1,manSteps)),usPerUnitStep:r3(sum*1000/Math.max(1,unitSteps)),prof,
  memory:job.memory?{before,afterSetup,end:mem()}:null};
}

/* ---- the ledger ------------------------------------------------------------------------------------------------ */
function runAll(jobs,par){
 return new Promise(resolve=>{
  const out=[];let next=0,running=0,done=0;if(!jobs.length)return resolve(out);
  const launch=()=>{while(running<par&&next<jobs.length){const j=jobs[next++];running++;
   const ch=spawn(process.execPath,[...(j.memory?['--expose-gc']:[]),__filename,'child',JSON.stringify(j)],{stdio:['ignore','pipe','pipe']});
   let o='',e='';ch.stdout.on('data',d=>o+=d);ch.stderr.on('data',d=>e+=d);
   ch.on('close',code=>{running--;done++;let row;try{row=JSON.parse(o.trim().split('\n').pop());}catch(x){row={case:j.case,seed:j.seed,variant:j.variant,error:(e||o).split('\n').slice(-10).join('\n')};}
    out.push(row);console.log(String(done).padStart(2)+'/'+jobs.length+' '+j.variant.padEnd(7)+' '+(j.case+' s'+j.seed).padEnd(16)+(row.error?' ERROR '+row.error.split('\n')[0]:' '+row.men+' men, '+row.ms.mean+' ms a step, '+row.usPerManStep+' µs a man-step'));
    if(done===jobs.length)resolve(out);else launch();});}};
  launch();
 });
}
/* The lines of one row: a stream's own new files and the files it owns, and the gates where they apply. */
function lines(row,offRow){
 const P=row.prof;if(!P)return null;
 const L={};
 for(const s of STREAMS)L[s]={newUs:P.usPerManStep[s].new,ownedUs:P.usPerManStep[s].owned,newMs:P.msPerStep[s].new,ownedMs:P.msPerStep[s].owned};
 const at=(us,men)=>r2(us*men/1000);   // µs a man-step to ms a step at that many men
 const gates={
  ears:L.ears.newUs>0?{ms1000:at(L.ears.newUs,1000),pass:at(L.ears.newUs,1000)<=4,gate:'≤ 4 ms a step at 1,000 men'}:{built:false},
  motor:L.motor.newUs>0?{us:L.motor.newUs,pass:L.motor.newUs<=.5,gate:'≤ 0.5 µs a man-step'}:{built:false},
  move:offRow&&offRow.switchedOff.includes('locomotionModel')?{delta:r3(row.usPerManStep-offRow.usPerManStep),pass:row.usPerManStep<=offRow.usPerManStep,gate:'net ≤ 0 (indicative)'}:{built:L.move.newUs>0,note:'needs an --off=locomotionModel run'},
  physio:{us:r3(L.physio.newUs),note:'≤ its measured value at merge'}
 };
 return{lines:L,gates,at1000:r2(row.usPerManStep*1000/1000),at1500:r2(row.usPerManStep*1500/1000)};
}
function show(ledgers){
 for(const lg of ledgers){
  console.log('\n## ledger '+(lg.label||'')+' — '+lg.tree+(lg.edition?' ('+lg.edition+')':'')+', '+lg.recordedAt+(lg.vs?'; vs: '+(lg.vsLabel?lg.vsLabel+' ':'')+lg.vs:''));
  const cases=[...new Set(lg.rows.map(r=>r.case+' s'+r.seed))];
  for(const c of cases){
   const rs=lg.rows.filter(r=>r.case+' s'+r.seed===c&&!r.error);if(!rs.length)continue;
   console.log('\n### '+c+' ('+rs[0].men+' men)\n');
   console.log('| variant | ms a step (p50) | µs a man-step | '+STREAMS.map(s=>s+' new / owned').join(' | ')+' | rest | native |');
   console.log('|---|---|---|'+STREAMS.map(()=>'---').join('|')+'|---|---|');
   for(const r of rs){const P=r.prof;
    console.log('| '+r.variant+(r.switchedOff.length?' (off: '+r.switchedOff.join(', ')+')':'')+' | '+r.ms.mean+' ('+r.ms.p50+') | '+r.usPerManStep+' | '+
     STREAMS.map(s=>P?P.usPerManStep[s].new+' / '+P.usPerManStep[s].owned:'–').join(' | ')+' | '+(P?P.usPerManStep.rest:'–')+' | '+(P?P.usPerManStep.native:'–')+' |');}
   const on=rs.find(r=>r.variant==='on'),offs=rs.filter(r=>r!==on);
   if(on)for(const o of offs)console.log('\nΔ on − '+o.variant+': '+r3(on.usPerManStep-o.usPerManStep)+' µs a man-step ('+r2(100*(on.usPerManStep/o.usPerManStep-1))+'%)');
   if(on){const L=lines(on,offs.find(o=>o.variant==='off'));if(L){console.log('\ngates: '+Object.entries(L.gates).map(([k,g])=>k+' '+(g.built===false?'not built':g.pass==null?JSON.stringify(g):(g.pass?'PASS':'OVER')+' '+JSON.stringify(g))).join('; '));
    console.log('at 1,000 / 1,500 men (from the per-man figure): '+L.at1000+' / '+L.at1500+' ms a step');}}
   const mem=rs.filter(r=>r.memory);for(const r of mem)console.log('memory '+r.variant+': after setup '+JSON.stringify(r.memory.afterSetup)+', end '+JSON.stringify(r.memory.end));
  }
 }
}
async function main(){
 const [cmd,...rest]=process.argv.slice(2);
 if(cmd==='child'){console.log(JSON.stringify(await child(JSON.parse(rest[0]))));return;}
 if(cmd==='show'){show(rest.map(f=>JSON.parse(fs.readFileSync(f,'utf8'))));return;}
 if(!cmd||cmd.startsWith('--')){console.log('usage: node tests/ledger61.cjs <tree> [--case=c:seed,...] [--warm=10] [--measure=30] [--off=a,b] [--alloff] [--vs=<tree>] [--noprof] [--memory] [--par=3] [--out=f.json]\n       node tests/ledger61.cjs show <f.json> [<g.json>]');process.exit(cmd?2:0);}
 const a=args([cmd,...rest]),tree=path.resolve(a._[0]);
 const cases=String(a.case||'battle360:3,big480:3,landing-bn:3').split(',').map(x=>{const [c,s]=x.split(':');return[c,+(s||3)];});
 const variants=[['on',[]]];if(a.off&&a.off!==true)variants.push(['off',String(a.off).split(',')]);if(a.alloff)variants.push(['alloff','all']);
 /* --vs=<tree>: the same battles on another tree (the stage before, or 6.0), each run beside this tree's so that
    both are measured under the same load; its rows are the variant 'vs'. */
 const vs=a.vs&&a.vs!==true?path.resolve(a.vs):null;
 const jobs=[];for(const [c,seed] of cases){
  for(const [v,off] of variants)jobs.push({tree,case:c,seed,variant:v,off,warm:+(a.warm||10),measure:+(a.measure||30),prof:!a.noprof,memory:!!a.memory,interval:+(a.interval||250)});
  if(vs)jobs.push({tree:vs,case:c,seed,variant:'vs',off:[],warm:+(a.warm||10),measure:+(a.measure||30),prof:!a.noprof,memory:!!a.memory,interval:+(a.interval||250)});}
 const t0=Date.now();
 const rows=await runAll(jobs,+(a.par||3));
 let edition=null;try{edition=(fs.readFileSync(path.join(tree,'edition.js'),'utf8').match(/EDITION\s*=\s*'([^']+)'/)||[])[1]||null;}catch(e){}
 const lg={label:a.label||null,tree,edition,vs,vsLabel:a.vslabel||null,recordedAt:new Date().toISOString(),node:process.version,wallMs:Date.now()-t0,warm:+(a.warm||10),measure:+(a.measure||30),rows};
 if(a.out&&a.out!==true){fs.mkdirSync(path.dirname(path.resolve(a.out)),{recursive:true});fs.writeFileSync(a.out,JSON.stringify(lg,null,1));}
 show([lg]);
 process.exitCode=rows.some(r=>r.error)?1:0;
}
if(require.main===module)main().catch(e=>{console.error(e);process.exit(2);});
module.exports={OWN,STREAMS,lines,show};
