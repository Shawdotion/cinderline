/* Weight 6.1 — the battery's checks (PLAN-61 §7.1). W6, the integrator, owns this file.

   Two ways to run it.

   node tests/test-battery-61.cjs
       The ordinary suite's way (about a minute). Fights the quick battery of this tree (a few seconds of each battle,
       two drills, one short operation: battery61.cjs --set=quick) into a scratch folder, checks it, and removes it.
       What it proves is that the battery works on this tree: everything is recorded and reads back, a recorded
       battle is the battle fought with nothing watching it, no man's numbers go NaN, the infected are recorded, the
       range shows skill, the campaign completes.

   node tests/test-battery-61.cjs <root>/<stage> [--base=<root>/<stage>] [--prev=<root>/<stage>]     (or BATTERY61=<dir>)
       The merge gate's way (tier 2): checks a battery already recorded (battery61.cjs record), the same checks over
       every variant recorded, and then, against every reference there is (the stage's own switch off, every 6.1
       switch off, --prev the stage before, --base 6.0):
       - battles end: the battles fought to their end mostly reach one, and as often as in the reference, give or
         take one;
       - the infected keep apart: no more sieges with two infected within 0.3 m of each other for over 2 s, give or
         take two of twelve (6.0 itself has such a pair in 7 of 12; see infected() below);
       - with --base (the 6.0 battery): with every 6.1 switch off, this tree fights the 6.0 battles, bit for bit;
       - every stream's own checks: each file battery-<stream>-61.cjs beside this one (owned by its stream) exports
         {stream, run(t, ctx, B)}; it is called with t = {check(name, ok, detail), report(name, text)}, ctx = {stage,
         prev, base} (each from B.open: runs(variant, filter), load(variant, row), variants, meta; prev and base may
         be null) and B = battery61.cjs's exports (rows, kinematics, keyFigures, stats). A stream compares its
         switch on ('on') with off ('off', recorded with --off=<its switch>) or with the stage before (prev).
       The key figures of every case and variant are printed after the checks (battery61.cjs report).

   Every check prints PASS or FAIL; the file fails if any check does. Shape and direction, never 5.9's or 6.0's
   numbers. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawnSync}=require('node:child_process');
const B=require('./battery61.cjs');
let passed=0,failed=0;
function check(name,ok,detail){if(ok){console.log('PASS '+name);passed++;}else{console.log('FAIL '+name+(detail?' — '+detail:''));failed++;}}
function report(name,text){console.log('     '+name+': '+text);}
const argv=process.argv.slice(2);
const opt={};const pos=[];for(const a of argv){const m=a.match(/^--([^=]+)=(.*)$/);if(m)opt[m[1]]=m[2];else pos.push(a);}
const dirArg=pos[0]||process.env.BATTERY61||null;

/* ---- the checks every battery must pass (W6) ------------------------------------------------------------------- */
function general(st,quick){
 const variants=st.variants;
 check('The battery has a variant recorded',variants.length>0,'nothing under '+st.dir);
 for(const v of variants){
  const all=st.runs(v),errs=st.errors(v),L='['+v+'] ';
  check(L+'Every run was recorded',errs.length===0,errs.map(e=>e.file+': '+String(e.error).split('\n')[0]).join('; '));
  const okRuns=all.filter(r=>!r.error);
  /* Every recording reads back, in the format the streams read. */
  let unread=[];for(const r of okRuns){try{const rec=st.load(v,r);if(rec.format!==B.FORMAT||!rec.metrics||!rec.outcome)unread.push(r.file);}catch(e){unread.push(r.file+' ('+e.message+')');}}
  check(L+'Every recording reads back in format '+B.FORMAT,unread.length===0,unread.join(', '));
  const battles=okRuns.filter(r=>r.kind==='battle');
  /* Kinematics, events and series are there to be read. */
  const one=battles.find(r=>r.case==='landing')||battles[0];
  if(one){const rec=st.load(v,one),kin=B.kinematics(rec);
   const speeds=kin.flatMap(k=>k.speed.filter(x=>x!=null));
   check(L+'Every tenth man\'s motion reads back, step by step ('+one.file+')',kin.length>0&&speeds.length>0&&speeds.every(Number.isFinite)&&B.rows(rec.series).length>0,
    kin.length+' men sampled, '+speeds.length+' speeds');
   check(L+'Shots and what they struck are recorded ('+one.file+')',B.rows(rec.events.shots).length===(one.metrics.fire.shots)&&B.rows(rec.events.hits).length===one.metrics.fire.hitsAll,
    'shots '+B.rows(rec.events.shots).length+' of '+one.metrics.fire.shots);}
  const nan=okRuns.filter(r=>r.metrics&&r.metrics.nan&&r.metrics.nan.count>0);
  check(L+'No number in any man goes NaN',nan.length===0,nan.map(r=>r.file+' '+JSON.stringify(r.metrics.nan.first)).join('; '));
  /* Battles go on: the time passes (or the battle is decided), men stand, rounds are fired. */
  const short=battles.filter(r=>!r.result&&r.simTime<r.secs-.5);
  check(L+'Every battle ran its time or was decided',short.length===0,short.map(r=>r.file+' at '+r.simTime).join(', '));
  const byCase={};for(const r of battles)(byCase[r.case]||(byCase[r.case]=[])).push(r);
  for(const c in byCase){
   const rs=byCase[c],fired=rs.filter(r=>r.metrics.fire.shots>0).length,moved=rs.filter(r=>r.manSteps>0).length;
   if(quick&&c!=='landing'){check(L+c+': men on their feet were recorded',moved===rs.length);continue;}
   check(L+c+': rounds were fired in at least three battles in four',fired>=Math.ceil(rs.length*.75),fired+' of '+rs.length);
  }
  /* The infected in Zombie Siege: how often two stay within 0.3 m of each other (checked against a reference in
     infected() below). */
  const siege=sieges(st,v);
  if(siege.length){const f=infectedLine(siege);
   check(L+'The infected were recorded in every siege',siege.every(r=>r.metrics.zombies.maxAlive>0));
   report('infected ['+v+']',f.n+' sieges, '+B.sum(siege.map(r=>r.metrics.zombies.maxAlive))+' at most alive in all; '+f.fused+' with a pair within 0.3 m for over 2 s ('+
    f.pairs+' pairs, the longest '+f.longest+' s); pair-steps under 0.3 m '+B.sum(siege.map(r=>r.metrics.zombies.pairSteps)));}
  /* The range shows skill: the best groups smaller than the worst, and the best man hits at least as often. */
  const dep=okRuns.find(r=>r.kind==='depot');
  check(L+'The depot range was fired',!!dep);
  if(dep){
   const rec=st.load(v,dep),men=rec.outcome.drills.flatMap(d=>(d.men||[]).map(m=>({...m,practice:d.practice})));
   const lv=men.map(m=>m.level),lo=Math.min(...lv),hi=Math.max(...lv);
   const grp=men.filter(m=>m.practice==='grouping'&&m.mean!=null),app=men.filter(m=>m.practice==='application');
   if(grp.length){const g=l=>B.mean(grp.filter(m=>m.level===l).map(m=>m.mean));
    check(L+'Grouping at 100 m: the best shots group tighter than the worst',g(hi)<g(lo),'level '+hi+': '+g(hi)+' cm, level '+lo+': '+g(lo)+' cm');}
   if(app.length){const h=l=>{const x=app.filter(m=>m.level===l);return B.sum(x.map(m=>m.hits||0))/Math.max(1,B.sum(x.map(m=>m.exposures||0)));};
    check(L+'Application of fire: the best shots put down at least as many figures',h(hi)>=h(lo),'level '+hi+': '+h(hi).toFixed(2)+', level '+lo+': '+h(lo).toFixed(2));}
  }
  /* The campaign completes: its operations fought and recorded, its numbers numbers. */
  const camp=okRuns.filter(r=>r.kind==='campaign');
  check(L+'A short campaign was run',camp.length>0);
  for(const r of camp){
   check(L+'The campaign completes (seed '+r.seed+', '+r.ops+' of '+r.planned+' operations)',r.completes===true,r.error||'');
   const bad=(r.outcome.ops||[]).filter(o=>!Number.isFinite(o.after.front)||!Number.isFinite(o.after.available)||o.after.operation<=o.before.operation);
   check(L+'Every operation moved the campaign on, and its figures are numbers',bad.length===0,JSON.stringify(bad.map(o=>({op:o.op,before:o.before,after:o.after}))));
  }
 }
}
/* Zombie Siege's battles, and how close their infected came to one another. */
function sieges(st,v){return st.runs(v).filter(r=>r.kind==='battle'&&!r.error&&r.metrics&&r.metrics.zombies&&r.metrics.zombies.steps>0);}
function infectedLine(rs){return{n:rs.length,fused:rs.filter(r=>r.metrics.zombies.over2>0).length,pairs:B.sum(rs.map(r=>r.metrics.zombies.over2)),
 longest:Math.max(0,...rs.map(r=>r.metrics.zombies.longest||0))};}
/* What a stage is compared with: its own switch off, every 6.1 switch off, the stage before, and 6.0. */
function references(st,ctx){
 const out=[];
 if(st.has('off'))out.push({label:'with its switch off',st,v:'off'});
 if(st.has('alloff'))out.push({label:'with every 6.1 switch off',st,v:'alloff'});
 if(ctx.prev&&ctx.prev.has('on'))out.push({label:'the stage before ('+(ctx.prev.meta&&ctx.prev.meta.stage||path.basename(ctx.prev.dir))+')',st:ctx.prev,v:'on'});
 if(ctx.base&&ctx.base.has('on'))out.push({label:'6.0',st:ctx.base,v:'on'});
 return out;
}
/* The infected keep apart. The plan's line (PLAN-61 §4 W1, tier 2) is that no two stay within 0.3 m of each other for
   over 2 s. 6.0 does not hold it: in 7 of its 12 sieges a pair stays that close for over 2 s, the longest for 9.8 s
   (seed 10: two infected gone to ground under shellfire, one against a wall, where the crowding pass's shove is
   refused because it would put him in the wall; and the shove leaves two men at exactly the same point alone). So the
   check here is the direction, against every reference recorded: no more sieges with such a pair, give or take two of
   twelve for the dice. The line itself is Move's to hold, in its own checks. */
function infected(st,ctx){
 if(!st.has('on'))return;
 const a=sieges(st,'on');if(a.length<4)return;
 const fa=infectedLine(a);
 for(const ref of references(st,ctx)){
  const b=sieges(ref.st,ref.v);if(b.length<4)continue;const fb=infectedLine(b);
  check('[on] The infected keep apart at least as well as '+ref.label+': sieges with two within 0.3 m for over 2 s, '+fa.fused+' of '+fa.n+' against '+fb.fused+' of '+fb.n,
   fa.fused/fa.n<=(fb.fused+2)/fb.n,'pairs '+fa.pairs+' against '+fb.pairs+', the longest '+fa.longest+' s against '+fb.longest+' s');
 }
}
/* Battles fought to their end mostly end, and do not end less often than with the stage's switch off. Since the M1
   merge every battle here is fought to the end of its own day (battery61.cjs), where the battle's own rule calls it, so
   "ends" asks that it reaches a result at all; whether it is won or lost before the day is out, rather than drawn at
   its end, is the second check, against every reference, give or take one. */
function ends(st,ctx){
 for(const v of st.variants){
  const rs=st.runs(v,{kind:'ends'}).filter(r=>!r.error);if(!rs.length)continue;
  const by={};for(const r of rs)(by[r.case]||(by[r.case]=[])).push(r);
  for(const c in by){const n=by[c].length,e=by[c].filter(r=>r.ended).length;
   check('['+v+'] '+c+': battles fought to the end mostly end ('+e+' of '+n+')',e>=Math.ceil(n/2),by[c].filter(r=>!r.ended).map(r=>'seed '+r.seed+' undecided at '+r.simTime+' s').join(', '));
   report(c+' ['+v+'] ends at',by[c].map(r=>r.ended?Math.round(r.simTime)+' s ('+r.result+')':'—').join(', '));}
 }
 if(!st.has('on'))return;
 for(const c of new Set(st.runs('on',{kind:'ends'}).map(r=>r.case))){
  const e=(s,v)=>s.runs(v,{kind:'ends',case:c}).filter(r=>!r.error&&r.ended).length,n=(s,v)=>s.runs(v,{kind:'ends',case:c}).filter(r=>!r.error).length;
  for(const ref of references(st,ctx)){if(!n(ref.st,ref.v))continue;
   check('[on] '+c+': battles end as often as '+ref.label+', give or take one ('+e(st,'on')+' of '+n(st,'on')+' against '+e(ref.st,ref.v)+' of '+n(ref.st,ref.v)+')',
    e(st,'on')>=e(ref.st,ref.v)-1);}
  /* Won or lost, not drawn at the end of the day. A reference cut off sooner (a stage recorded before the M1 merge
     fought the landing to 600 s) counts what it decided by then; on 6.0 nothing undecided at 600 s was decided after. */
  const d=(s,v)=>s.runs(v,{kind:'ends',case:c}).filter(r=>!r.error&&r.ended&&r.result!=='DRAW').length;
  for(const ref of references(st,ctx)){if(!n(ref.st,ref.v))continue;
   check('[on] '+c+': battles are won or lost before the day is out as often as '+ref.label+', give or take one ('+d(st,'on')+' of '+n(st,'on')+' against '+d(ref.st,ref.v)+' of '+n(ref.st,ref.v)+')',
    d(st,'on')>=d(ref.st,ref.v)-1);}
 }
}
/* With every 6.1 switch off, the tree fights the 6.0 battles bit for bit (PLAN-61's invariant, over the battery). */
function againstBase(st,base){
 const v=st.has('alloff')?'alloff':(st.meta&&st.meta.switchesFound&&st.meta.switchesFound.length===0&&st.has('on')?'on':null);
 if(!v){check('A variant with every 6.1 switch off was recorded, to compare with 6.0',false,'record with --alloff');return;}
 const want=new Map(base.runs('on').filter(r=>r.digest).map(r=>[r.file,r.digest]));
 let same=0,diff=[];
 for(const r of st.runs(v).filter(r=>r.digest)){if(!want.has(r.file))continue;if(want.get(r.file)===r.digest)same++;else diff.push(r.file);}
 check('['+v+'] With every 6.1 switch off this tree fights the 6.0 battles, bit for bit ('+same+' the same)',same>0&&diff.length===0,'different: '+diff.join(', '));
 /* The range and the campaign have no digest; what they come to is compared whole, all but what belongs to the
    machine or the tree rather than the battle: times, and the count of calls to a seam the 6.0 tree does not have. */
 const machine=new Set(['wallMs','setupMs','searchMs','crackSegments']);
 const strip=o=>JSON.stringify(o,(k,x)=>machine.has(k)?undefined:x);
 for(const kind of ['depot','campaign']){
  const theirs=new Map(base.runs('on',{kind}).filter(r=>!r.error).map(r=>[r.file,r]));
  for(const r of st.runs(v,{kind}).filter(r=>!r.error)){const b=theirs.get(r.file);if(!b)continue;
   check('['+v+'] With every 6.1 switch off, '+(kind==='depot'?'the depot range scores as in 6.0':'the campaign (seed '+r.seed+') comes out as in 6.0'),strip(r.outcome)===strip(b.outcome));}
 }
}
/* Each stream's own checks, from its own file. */
function streams(ctx){
 const files=fs.readdirSync(__dirname).filter(f=>/^battery-[a-z0-9]+-61\.cjs$/.test(f)).sort();
 for(const f of files){
  let mod;try{mod=require(path.join(__dirname,f));}catch(e){check(f+' loads',false,e.message);continue;}
  const name=mod.stream||f.replace(/^battery-|-61\.cjs$/g,'');
  const t={check:(n,ok,d)=>check('['+name+'] '+n,!!ok,d),report:(n,txt)=>report('['+name+'] '+n,txt)};
  try{mod.run(t,ctx,B);}catch(e){check('['+name+'] its checks run',false,String(e&&e.stack||e).split('\n').slice(0,4).join(' | '));}
 }
 if(!files.length)report('streams','no battery-<stream>-61.cjs yet');
}
function figures(st){
 for(const v of st.variants){
  const groups={};for(const r of st.runs(v).filter(r=>(r.kind==='battle'||r.kind==='ends')&&!r.error)){const g=r.kind==='ends'?'ends '+r.case:r.case;(groups[g]||(groups[g]=[])).push(r);}
  for(const g in groups){const f=B.keyFigures(groups[g]);
   report(v+' '+g,['men','msStep','shots','hitShare','hitUnderFire','hitCalm','casualties','searchesPerManS','expPerManS','stuckManS','jumpsPer1k','speedP50','fatigueEnd','bpmEnd']
    .map(k=>k+' '+(f[k]==null?'–':f[k])).join(', '));}
 }
}

/* ---- run ------------------------------------------------------------------------------------------------------- */
if(dirArg){
 const st=B.open(dirArg);
 const prev=opt.prev?B.open(opt.prev):null,base=opt.base?B.open(opt.base):null;
 console.log('battery '+st.dir+(st.meta?' (stage '+st.meta.stage+', edition '+st.meta.edition+', '+st.meta.set+')':'')+', variants '+st.variants.join(', '));
 const ctx={stage:st,prev,base};
 general(st,st.meta&&st.meta.set==='quick');
 ends(st,ctx);
 infected(st,ctx);
 if(base)againstBase(st,base);
 streams(ctx);
 figures(st);
}else{
 /* The quick battery of this tree, fought into a scratch folder and checked. */
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'cinderline-battery61-'));
 try{
  const t0=Date.now();
  const rec=spawnSync(process.execPath,[path.join(GAME,'../tests/battery61.cjs'),'record',GAME,'--out='+root,'--stage=quick','--set=quick','--par=2'],{encoding:'utf8'});
  check('The quick battery records ('+Math.round((Date.now()-t0)/1000)+' s)',rec.status===0,(rec.stdout||'').split('\n').slice(-6).join(' | ')+(rec.stderr||'').slice(-400));
  const plain=spawnSync(process.execPath,[path.join(GAME,'../tests/battery61.cjs'),'plain',GAME,'landing','1','20'],{encoding:'utf8'});
  let pd=null;try{pd=JSON.parse(plain.stdout.trim().split('\n').pop());}catch(e){}
  const st=B.open(path.join(root,'quick'));
  const recorded=st.runs('on',{kind:'battle',case:'landing',seed:1})[0];
  check('A recorded battle is the battle fought with nothing watching it (company landing, 20 s)',!!pd&&!!recorded&&pd.digest===recorded.digest&&pd.digest.length>0,
   'plain '+(pd&&pd.digest)+' recorded '+(recorded&&recorded.digest));
  general(st,true);
  const r0=recorded;if(r0)check('Route searches and the cells they open are counted',r0.metrics.routes.expCounted===true&&r0.metrics.routes.foot>=0,JSON.stringify(r0.metrics.routes));
 }finally{fs.rmSync(root,{recursive:true,force:true});}
}
console.log(passed+' battery checks passed'+(failed?', '+failed+' FAILED':''));
if(failed)process.exitCode=1;
