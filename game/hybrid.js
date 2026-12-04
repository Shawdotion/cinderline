/* GENERATED from src/hybrid.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Hybrid H0 — S.cores: the registry of compiled cores and the engine a battle steps (HYBRID.md §7; STAGE2 §3.2).

   JavaScript stays the host of every behaviour; a core is the same numeric work for many agents, called once a phase,
   in Rust compiled to WebAssembly, with a JavaScript twin that is its definition and its fallback. This file is how
   the host meets one without knowing which of the two answers. NOTHING REGISTERS A CORE YET: until Stage 2's zcrowd
   (H1) this file defines S.cores and does nothing else, so every battle is the one it was (proof.cjs 11/11 SAME).

     S.cores.register(name, spec)   spec = {schema, rev, prefix, phases:[{name, args, writes:[columns]}], twin(views, L),
                                    layout(caps), caps, derive(caps), coverage:[counter names], coverageAt:{name: index},
                                    room:{block, index, bits:{section: bit}}, fuzz(seed) -> {caps, steps, init(views, L)},
                                    fill(views, sim, L), tables(views, sim, L)}
     S.cores.get(name, opts) -> E   the engine: {kind ('wasm' | 'js'), views(), epoch, L, caps, <one method a phase>,
                                    barrier(), stepAll(...args), ensure(need), stateBytes(), digest(a, b), why, stats,
                                    handOver(kind)}. HYBRID §7.1's step(dt), every phase in order, is stepAll here:
                                    `step` is the name of zcrowd's body phase (STAGE2 §3.2).
                                    opts: caps, kind (force a side), instance (a core instance to use, for tests),
                                    writeSetCopy (false: no copy before a phase), sampleEvery (steps), derive (false:
                                    the capacities as given), debug, sim (then spec.fill and spec.tables are called)
     S.cores.setting[name]          'auto' (the core once it has loaded and passed the kernel fuzz in this engine; else
                                    the twin) | 'wasm' (the core when it loads, unfuzzed) | 'js' (the twin)
     CINDERLINE_CORES=js|wasm|auto  in Node, overrides every setting (tests, harnesses)
     S.cores.threads                'auto' | 'twin' | 'core' | 'off' (HYBRID §6.5; recorded only until Two Threads)
     S.cores.epoch                  bumped whenever any engine's views are made again (a re-layout, a hand-over)
     S.cores.debug                  the byteLength assertion around every phase call (on in every test and battery)
     S.cores.stats[name]            {kind, why, compiledMs, fuzzed, sampled, coverageLeft, stoodDown, identical, trap,
                                    mismatch, room, calls, ms, relayouts, epoch, threads}
     S.cores.fuzz(name, opts)       the kernel fuzz, now (Node and tests; the page runs it at load, in idle slices).
                                    opts: states (20), steps (each state's own, else 3), seed, perFn (the kit's inputs
                                    a function), nan (true: no NaN may appear in a float column of the store after any
                                    phase). The answer names, besides ok and why, the coverage counters the states
                                    moved and those none moved (coverage.left), so a proof can say what it exercised.
                                    harness/twin-proof.cjs runs it at the plan's size: 200 states of 30 steps each.
     S.cores.engine(name)           the engine get() last made for name while it lives (held weakly: a battle's own
                                    reference keeps it), for harnesses that digest a battle's store or hand it over in
                                    the middle (harness/core-proof.cjs); nothing in a battle reads it
     CINDERLINE_CORES_CAPS          in Node, a JSON {name: caps} laid over the capacities get() is asked for: a battle
                                    forced to start small and grow by re-layout (STAGE2 §3.6 proof 4)
     S.cores.ready(name)            a promise of the core's readiness (page: load, then the fuzz)

   THE RULES IT KEEPS (HYBRID §2, §4.2, §7.2, §7.4):
   - The engine the game runs in is checked, not only Node's. In the page a core is fetched from the game's own folder,
     compiled asynchronously, and run through a kernel fuzz — random states, every phase on the core and on the twin,
     the stores compared byte for byte, and the maths kit's two halves on their edge inputs — before 'auto' may choose
     it. A battle that starts first starts on the twin and is handed over at a step boundary (barrier()).
   - Shadowing by coverage: one step in every sampleEvery (90 steps, about 3 s) is stepped by both — the twin adopts
     the core's state before each phase, both run it, and the two are compared by digest (the core's <p>_digest
     against wasm-core.js's digest of the twin's views). Sampling stops once every counter in the core's coverage list
     has moved in a sampled step. A difference stands the core down for the battle; the twin's answer for that phase is
     the battle's, the full diff (column, row, both values) goes into the stats.
   - A trap (panic = abort, so any bounds check or failed allocation is `unreachable`) stands the core down and the
     twin carries the battle on. Before each phase call the engine copies that phase's write set (the columns the spec
     names) when it is under 1 MB; on a trap it puts them back and runs the phase on the twin, so the battle is the
     twin's to the bit (identical: true). Without the copy the twin carries on from the store as the core left it, and
     the stats say identical: false. The core is never tried again in that battle. Capacities are checked before every
     call, so a trap is always a bug, never a full list.
   - No phase grows memory. The host grows only between steps (barrier(), ensure()) by re-layout: a new store at the new
     capacities, every column copied, bound again, the old one freed; the twin does the same. The views object is
     replaced and the epoch moves on; whoever holds views compares epochs at the start of a pass.
   - The twin after a stand-down works on the same views (the core's memory, which nothing grows any more) and makes
     its step's scratch again with scratch(), from what the step recorded at its start: so taking over in the middle of
     a step is exact. */
(function(root){
'use strict';
const {Simulation:S}=CinderSim;
const CW=root.CinderWasm;
const D=root.CinderDMath;
const inNode=typeof process==='object'&&!!(process&&process.versions&&process.versions.node)&&typeof window==='undefined';
const inPage=typeof window!=='undefined'&&typeof document!=='undefined';
const now=()=>typeof performance!=='undefined'&&performance.now?performance.now():Date.now();
const REG=new Map();
const LAST     ={};
const CORES     ={setting:{},threads:'auto',epoch:0,debug:false,stats:{},sampleEvery:90,minSamples:3,writeSetLimit:1<<20,fuzzStates:20,
 verbose:false,register,get,fuzz,ready,forget,names:()=>[...REG.keys()],
 engine(name     ){const r=LAST[name];return r?(typeof r.deref==='function'?r.deref():r):undefined;}};
S.cores=CORES;

function settingOf(name     ){
 const env=inNode&&process.env&&process.env.CINDERLINE_CORES;
 if(env==='js'||env==='wasm'||env==='auto')return env;
 const s=CORES.setting[name];
 return s==='js'||s==='wasm'?s:'auto';
}
/* Node only: capacities laid over a battle's own (CINDERLINE_CORES_CAPS), to force growth from a small start. */
function capsOverride(name     ){
 const env=inNode&&process.env&&process.env.CINDERLINE_CORES_CAPS;
 if(!env)return null;
 try{const o=JSON.parse(env);return o&&typeof o[name]==='object'?o[name]:null;}catch(e){return null;}
}
/* The first NaN in a float column's live part, or null (HYBRID §5.4: no phase ever makes one). */
function firstNaN(v     ,L     ){
 for(const c of L.cols){
  if(c.type!=='f64'&&c.type!=='f32')continue;
  const s=L.sections[c.sec],a=v[c.name];
  let n=a.length;
  if(s.count>=0){const x=v.ctrl[s.count];n=Math.min(a.length,(x>0?Math.floor(x):0)*c.w);}
  for(let i=0;i<n;i++)if(a[i]!==a[i])return{column:c.name,index:i};
 }
 return null;
}
function say(msg     ){if(CORES.verbose||inPage)try{console.warn('Cores: '+msg);}catch(e){}}
function isTrap(e     ){
 if(!e||typeof e!=='object')return false;
 if(typeof WebAssembly==='object'&&WebAssembly.RuntimeError&&e instanceof WebAssembly.RuntimeError)return true;
 return e.constructor&&e.constructor.name==='RuntimeError';
}

/* ---- the registry ---------------------------------------------------------------------------------------------- */
function register(name     ,spec     ){
 if(REG.has(name))throw new Error('S.cores: '+name+' is registered already');
 for(const k of ['schema','rev','prefix','phases','twin'])if(spec[k]==null)throw new Error('S.cores.register('+name+'): no '+k);
 const sch=CW.schema(spec.schema);
 /* file: the module's name under wasm/ (the registered name unless the spec says; a test registers a doctored twin
    against the real module this way) */
 const entry={name,file:spec.file||name,spec,sch,expect:{prefix:spec.prefix,version:spec.rev,schemaHash:sch.hash},
  loaded:undefined,why:null,fuzzed:null,compiledMs:null,state:'idle',readyP:null};
 REG.set(name,entry);
 CORES.stats[name]={kind:'js',why:'not asked for yet',compiledMs:null,fuzzed:null,threads:CORES.threads};
 /* In the page the core is fetched and fuzzed as soon as it is registered, off the battle's start; in a worker or Node
    only when an engine first asks. */
 if(inPage&&settingOf(name)!=='js')prepare(entry);
 return entry;
}
function layoutOf(spec     ,sch     ,caps     ,derive     ){
 let c=Object.assign({},spec.caps||{},caps||{});
 if(spec.derive&&derive!==false)c=spec.derive(c);
 return spec.layout?spec.layout(c):CW.layout(sch,c);
}

/* The core's own store in its memory: allocated by <p>alloc, filled from `from` (views of the same or a smaller
   layout), bound by offsets. Returns {kind:'wasm', inst, ex, base, L, views} or {why}. */
function coreStore(entry     ,inst     ,L     ,from     ,Lfrom     ){
 const ex=inst.exports,p=entry.spec.prefix;
 if((ex[p+'schema_hash']()>>>0)!==entry.sch.hash)return{why:'schema: the core is '+(ex[p+'schema_hash']()>>>0)+', the twin '+entry.sch.hash};
 if((ex[p+'version']()>>>0)!==(entry.spec.rev>>>0))return{why:'version: the core is '+(ex[p+'version']()>>>0)+', its twin\'s REV '+entry.spec.rev};
 const base=ex[p+'alloc'](L.bytes)>>>0;
 if(from)CW.copyStore(from(),Lfrom,CW.views(ex.memory.buffer,base,L),L);
 const offs=CW.offsetTable(L),caps=CW.capsTable(L);
 const po=ex[p+'alloc'](offs.byteLength)>>>0,pc=ex[p+'alloc'](Math.max(4,caps.byteLength))>>>0;
 new Uint32Array(ex.memory.buffer,po,offs.length).set(offs);new Uint32Array(ex.memory.buffer,pc,caps.length).set(caps);
 const r=ex[p+'bind'](base,po,offs.length,pc,entry.sch.hash)>>>0;
 ex[p+'free'](po,offs.byteLength);ex[p+'free'](pc,Math.max(4,caps.byteLength));
 if(r!==0){ex[p+'free'](base,L.bytes);return{why:p+'bind refused the store ('+r+')'};}
 return{kind:'wasm',inst,ex,base,L,views:CW.views(ex.memory.buffer,base,L)};
}
function twinStore(entry     ,L     ,from     ,Lfrom     ){
 const buf=new ArrayBuffer(L.bytes),views=CW.views(buf,0,L);
 if(from)CW.copyStore(from(),Lfrom,views,L);
 return{kind:'js',buf,L,views,twin:entry.spec.twin(views,L)};
}

/* ---- the kernel fuzz (HYBRID §7.2; STAGE2 §3.6) ------------------------------------------------------------------
   Each state on a fresh instance of the core and on the twin, every phase of every step on both, the two stores
   compared byte for byte after each phase; then the kit's two halves on the edge inputs through dm_batch. One state
   is one slice of work, so the page runs it in idle time. */
function fuzzState(entry     ,seed     ,opts     ){
 /* the state's own capacities, not derived ones: some states' lists are meant to be too small (the room bits) */
 const spec=entry.spec,st=spec.fuzz(seed),L=spec.layout?spec.layout(st.caps):CW.layout(entry.sch,st.caps);
 const tw=twinStore(entry,L,null,null);st.init(tw.views,L);
 const co=coreStore(entry,CW.instantiate(entry.loaded),L,()=>tw.views,L);
 if(co.why)return{ok:false,seed,why:co.why};
 const dt=1/30,steps=opts&&opts.steps||st.steps||3,nan=!!(opts&&opts.nan);
 const cov=spec.coverageAt&&tw.views.count?Object.entries(spec.coverageAt).map(([name,k]     )=>[name,k,tw.views.count[k]]):[];
 for(let k=0;k<steps;k++)for(let i=0;i<spec.phases.length;i++){
  const ph=spec.phases[i],args=i===(spec.dtArg||0)?[dt]:[];
  tw.twin[ph.name](...args);
  try{co.ex[spec.prefix+ph.name](...args);}catch(e     ){return{ok:false,seed,step:k,phase:ph.name,why:'trap: '+e.message};}
  const cv=CW.views(co.ex.memory.buffer,co.base,L);
  if(!CW.sameBytes(new Uint8Array(tw.buf,0,L.bytes),new Uint8Array(co.ex.memory.buffer,co.base,L.bytes))){
   const d=CW.firstDifference(tw.views,cv,L);
   return{ok:false,seed,step:k,phase:ph.name,first:d&&{column:d.column,index:d.index,twin:d.a,core:d.b},
    why:'the core and its twin differ'+(d?' at '+d.column+'['+d.index+']: twin '+d.a+', core '+d.b:' (outside the live rows)')};
  }
  if(nan){const b=firstNaN(tw.views,L);if(b)return{ok:false,seed,step:k,phase:ph.name,why:'NaN in '+b.column+'['+b.index+'] after '+ph.name};}
 }
 return{ok:true,seed,moved:cov.filter(([,k,v0])=>tw.views.count[k]!==v0).map(([name])=>name)};
}
/* The kit's edges: signed zeros, subnormals, the ends of exp's range, multiples of pi/2, and dice of its own. */
function kitEdges(n     ){
 const sp=[0,-0,1,-1,0.5,-0.5,2,5e-324,-5e-324,2.2250738585072014e-308,-2.2250738585072014e-308,1e-300,1e300,-1e300,Infinity,
  -Infinity,NaN,709.782712893384,709.79,-745.1332191019411,-745.14,-708.4,1e-8,3e7,-3e7];
 const a=new Float64Array(n),b=new Float64Array(n);let k=0;
 const u=()=>D.livingDice(0x6b6974,7,k++);
 for(let i=0;i<n;i++){
  const j=i%4;
  a[i]=i<sp.length?sp[i]:j===0?(Math.floor(u()*400)-200)*(Math.PI/2):j===1?(u()-0.5)*1500:j===2?Math.pow(10,(u()-0.5)*600):(u()-0.5)*20;
  b[i]=i<sp.length?sp[(i*7)%sp.length]:(u()-0.5)*(j===3?20:200);
 }
 return{a,b};
}
function fuzzKit(entry     ,perFn     ){
 const inst=CW.instantiate(entry.loaded),ex=inst.exports;
 if(typeof ex.dm_batch!=='function')return{ok:true,skipped:'no dm_batch'};
 const p=entry.spec.prefix,n=perFn||2000,{a,b}=kitEdges(n),bytes=n*8;
 const pa=ex[p+'alloc'](bytes)>>>0,pb=ex[p+'alloc'](bytes)>>>0,po=ex[p+'alloc'](bytes)>>>0;
 const js=new Float64Array(n);
 try{
  for(let f=0;f<D.BATCH_NAMES.length;f++){
   new Float64Array(ex.memory.buffer,pa,n).set(a);new Float64Array(ex.memory.buffer,pb,n).set(b);
   ex.dm_batch(f,pa,pb,po,n);
   const w=new Float64Array(ex.memory.buffer,po,n);D.batch(f,a,b,js);
   for(let i=0;i<n;i++)if(!Object.is(js[i],w[i])&&!(js[i]!==js[i]&&w[i]!==w[i]))
    return{ok:false,why:'the kit\'s halves differ: '+D.BATCH_NAMES[f]+'('+a[i]+', '+b[i]+'): JavaScript '+js[i]+', core '+w[i]};
  }
 }finally{ex[p+'free'](pa,bytes);ex[p+'free'](pb,bytes);ex[p+'free'](po,bytes);}
 return{ok:true};
}
function* fuzzWork(entry     ,opts     ){
 const states=opts&&opts.states!=null?opts.states:CORES.fuzzStates,seed0=opts&&opts.seed!=null?opts.seed:20261016;
 const t0=now();
 if(!entry.spec.fuzz){return{ok:true,states:0,ms:0,note:'the core has no fuzz states'};}
 const moved=new Set();
 for(let s=0;s<states;s++){
  let r;try{r=fuzzState(entry,seed0+s,opts);}catch(e     ){r={ok:false,seed:seed0+s,why:'the fuzz failed: '+(e&&e.message)};}
  if(!r.ok)return Object.assign(r,{states:s,ms:Math.round(now()-t0)});
  for(const m of r.moved||[])moved.add(m);
  yield s;
 }
 const coverage={moved:[...moved],left:Object.keys(entry.spec.coverageAt||{}).filter(n=>!moved.has(n))};
 const k=fuzzKit(entry,opts&&opts.perFn);
 if(!k.ok)return Object.assign(k,{states,coverage,ms:Math.round(now()-t0)});
 return{ok:true,states,coverage,ms:Math.round(now()-t0)};
}
function runSync(gen     ){for(;;){const r=gen.next();if(r.done)return r.value;}}
/* The fuzz, now, on the loaded core (tests; Node). */
function fuzz(name     ,opts     ){
 const entry=REG.get(name);if(!entry)throw new Error('S.cores.fuzz: no core '+name);
 if(entry.loaded===undefined)loadSync(entry);
 if(!entry.loaded)return{ok:false,why:entry.why};
 return runSync(fuzzWork(entry,opts));
}

/* ---- getting a core ready ------------------------------------------------------------------------------------- */
function loadSync(entry     ){
 const c=CW.loadSync(entry.file,entry.expect);
 entry.loaded=c;entry.why=c?null:(CW.why[entry.file]||'not loaded');entry.compiledMs=c?c.compiledMs:null;
 return c;
}
function prepareSync(entry     ,want     ){
 if(entry.loaded===undefined){loadSync(entry);entry.state=entry.loaded?'loaded':'refused';}
 if(entry.loaded&&want==='auto'&&!entry.fuzzed){
  entry.fuzzed=runSync(fuzzWork(entry,null));
  if(!entry.fuzzed.ok){entry.why='fuzz: '+entry.fuzzed.why;entry.state='refused';}else entry.state='ready';
 }
}
function idle(f     ){if(typeof requestIdleCallback==='function')requestIdleCallback(f,{timeout:500});else setTimeout(f,0);}
function prepare(entry     ){
 if(entry.readyP)return entry.readyP;
 entry.readyP=(async()=>{
  if(inNode){prepareSync(entry,settingOf(entry.name));return entry.state;}
  entry.state='loading';
  await new Promise(r=>idle(r));
  const c=await CW.load(entry.file,entry.expect);
  entry.loaded=c;entry.compiledMs=c?c.compiledMs:null;
  if(!c){entry.why=CW.why[entry.file]||'not loaded';entry.state='refused';return entry.state;}
  entry.state='fuzzing';
  const gen=fuzzWork(entry,null);
  let r     ;
  for(;;){r=gen.next();if(r.done)break;await new Promise(res=>idle(res));}
  entry.fuzzed=r.value;
  if(!r.value.ok){entry.why='fuzz: '+r.value.why;entry.state='refused';say(entry.name+': the kernel fuzz failed in this browser ('+r.value.why+'); the twin runs');}
  else{entry.state='ready';
   /* The page says once which engine the core's battles run on (STAGE2-PLAN §12): the twin until now, the core from here. */
   if(inPage)try{console.info('Cores: '+entry.name+' runs on wasm (compiled in '+(entry.compiledMs!=null?Math.round(entry.compiledMs):'?')+' ms; the in-page fuzz passed)');}catch(e){}}
  const st=CORES.stats[entry.name];if(st){st.compiledMs=entry.compiledMs;st.fuzzed=entry.fuzzed;}
  return entry.state;
 })();
 return entry.readyP;
}
function ready(name     ){const e=REG.get(name);if(!e)return Promise.reject(new Error('no core '+name));return prepare(e);}
function forget(name     ){const e=REG.get(name);if(!e)return;e.loaded=undefined;e.why=null;e.fuzzed=null;e.state='idle';e.readyP=null;CW.reset(e.file);}
/* May an engine use the core now? */
function usable(entry     ,want     ){
 if(want==='js'||!entry.loaded)return false;
 return want==='wasm'||(entry.fuzzed&&entry.fuzzed.ok);
}

/* ---- the engine ----------------------------------------------------------------------------------------------- */
function get(name     ,opts     ){
 opts=opts||{};
 const entry=REG.get(name);if(!entry)throw new Error('S.cores.get: no core '+name);
 const ov=capsOverride(name);
 if(ov)opts=Object.assign({},opts,{caps:Object.assign({},opts.caps||{},ov)});
 const want=opts.kind||settingOf(name);
 if(want!=='js'&&!opts.instance){if(inNode)prepareSync(entry,want);else prepare(entry);}
 const E=engine(entry,opts,want);
 CORES.stats[name]=E.stats;
 LAST[name]=typeof WeakRef==='function'?new WeakRef(E):E;
 if(opts.sim&&entry.spec.fill)entry.spec.fill(E.views(),opts.sim,E.L);
 if(opts.sim&&entry.spec.tables)entry.spec.tables(E.views(),opts.sim,E.L);
 return E;
}
function engine(entry     ,opts     ,want     ){
 const spec=entry.spec,p=spec.prefix,phases=spec.phases,nph=phases.length,dtArg=spec.dtArg||0;
 const debug=()=>CORES.debug||!!opts.debug;
 const sampleEvery=opts.sampleEvery!=null?opts.sampleEvery:CORES.sampleEvery;
 let L=layoutOf(spec,entry.sch,opts.caps,opts.derive);
 let inPhase=false,side     =null,epoch=0,stepNo=0,coreSteps=0,sinceSample     =null,sampling=false,shadow     =null,cov0     =null,roomSeen=0,stood=false;
 const coverageLeft     =new Set(spec.coverage||[]);
 const stats     ={kind:'js',why:null,compiledMs:entry.compiledMs,fuzzed:entry.fuzzed,sampled:0,coverageLeft:[...coverageLeft],
  stoodDown:false,identical:true,trap:null,mismatch:null,room:0,calls:0,ms:0,relayouts:0,handOvers:0,epoch:0,threads:CORES.threads};
 const bump=()=>{epoch++;CORES.epoch++;stats.epoch=epoch;};
 const why0=()=>want==='js'?'the setting is js':(entry.why||(entry.loaded?(entry.fuzzed&&!entry.fuzzed.ok?'fuzz':'not fuzzed yet'):'not loaded yet'));

 function toCore(inst     ,fromSide     ){
  const co=coreStore(entry,inst,L,fromSide?()=>fromSide.views:null,L);
  if(co.why){stats.why=co.why;return false;}
  side=co;stats.kind='wasm';stats.why=null;coreSteps=0;sinceSample=null;shadow=null;
  return true;
 }
 function toTwin(fromSide     ){side=twinStore(entry,L,fromSide?()=>fromSide.views:null,L);stats.kind='js';}
 /* the first side */
 if(opts.instance)toCore(opts.instance,null)||toTwin(null);
 else if(usable(entry,want))toCore(CW.instantiate(entry.loaded),null)||toTwin(null);
 else{toTwin(null);stats.why=why0();}

 /* Views of the core's memory are made again if the memory has been grown (only ever between steps: an allocation for
    a re-layout or a hand-over). A twin that took over the core's memory never sees it grow: nothing calls the core
    any more. */
 function liveViews(){
  if(side.kind==='wasm'){
   const buf     =side.ex.memory.buffer;
   if(side.views.ctrl.buffer!==buf){side.views=CW.views(buf,side.base,L);bump();}
  }
  return side.views;
 }
 /* Capacities before every call (HYBRID §7.4, A.6): a count past its capacity is the host's bug, caught here rather
    than as a trap inside the core. */
 function checkCounts(v     ){
  for(const s of L.sections){
   if(s.count<0)continue;
   const x=v.ctrl[s.count];
   if(!(x>=0&&x<=s.cap&&x===Math.floor(x)))
    throw new Error('S.cores '+entry.name+': '+s.name+' count '+x+' is past its capacity '+s.cap+' (grow first: E.ensure, or E.barrier between steps)');
  }
 }
 function readRoom(v     ){
  if(!spec.room)return;
  const r=v[spec.room.block][spec.room.index]>>>0;
  if(r){roomSeen|=r;stats.room|=r;}
 }
 /* The write set of a phase, copied before the call (HYBRID §7.4): rows 0..n of the rows, every other column whole. */
 const saveBuf={u8:new Uint8Array(0)};
 function writeRanges(ph     ,v     ){
  const out=[];let total=0;
  for(const name of ph.writes||[]){
   const c=L.at[name];if(!c)continue;
   const s=L.sections[c.sec],arr=v[name],size=CW.SIZE[c.type];
   let n=arr.length;
   if(s.name==='rows'&&s.count>=0){const x=v.ctrl[s.count];n=Math.min(arr.length,(x>0?Math.floor(x):0)*c.w);}
   out.push({arr,bytes:n*size});total+=n*size;
  }
  return{out,total};
 }
 function saveWrites(ph     ,v     ){
  if(opts.writeSetCopy===false)return null;
  const w=writeRanges(ph,v);
  if(w.total>CORES.writeSetLimit)return null;
  if(saveBuf.u8.length<w.total)saveBuf.u8=new Uint8Array(Math.max(w.total,saveBuf.u8.length*2));
  let at=0;
  for(const r of w.out){saveBuf.u8.set(new Uint8Array(r.arr.buffer,r.arr.byteOffset,r.bytes),at);at+=r.bytes;}
  return w.out;
 }
 function restoreWrites(saved     ){
  let at=0;
  for(const r of saved){new Uint8Array(r.arr.buffer,r.arr.byteOffset,r.bytes).set(saveBuf.u8.subarray(at,at+r.bytes));at+=r.bytes;}
 }
 /* The core stood down for the rest of the battle: the twin goes on over the same views (the core's memory, which
    nothing grows from now on), with its step's scratch made again from the step's own record. */
 function standDown(reason     ){
  const v=liveViews();
  const mem     =side.ex.memory;
  side={kind:'js',onCore:true,mem,base:side.base,L,views:v,twin:spec.twin(v,L)};
  side.twin.scratch&&side.twin.scratch();
  stood=true;sampling=false;shadow=null;
  stats.kind='js';stats.stoodDown=true;stats.why=reason;
 }
 function trapped(i     ,args     ,e     ,saved     ){
  const ph=phases[i];
  if(saved)restoreWrites(saved);
  stats.trap={phase:ph.name,step:stepNo,message:String(e&&e.message||e)};
  if(!saved)stats.identical=false;
  standDown('trap in '+ph.name+' at step '+stepNo+': '+stats.trap .message);
  say(entry.name+' trapped in '+ph.name+' ('+stats.trap .message+'); the twin carries the battle on'+(saved?', exactly':', no longer identical to a twin-only battle'));
  side.twin[ph.name](...args);
 }
 /* ---- the sampled shadow ---- */
 function copyLive(vf     ,vt     ){
  for(const c of L.cols){
   const s=L.sections[c.sec],a=vf[c.name];
   if(s.name==='rows'&&s.count>=0){const x=vf.ctrl[s.count],n=Math.min(a.length,(x>0?Math.floor(x):0)*c.w);vt[c.name].set(a.subarray(0,n));}
   else vt[c.name].set(a);
  }
 }
 function finishSample(){
  if(!cov0)return;
  const v=liveViews();
  for(const name of [...coverageLeft]       ){const k=spec.coverageAt[name];if(v.count[k]!==cov0[name])coverageLeft.delete(name);}
  cov0=null;stats.coverageLeft=[...coverageLeft];
 }
 function decideSample(){
  finishSample();
  sampling=false;
  if(side.kind!=='wasm'||sampleEvery<=0)return;
  const wanted=coverageLeft.size>0||stats.sampled<CORES.minSamples;
  if(!wanted)return;
  if(sinceSample!==null&&sinceSample<sampleEvery){sinceSample++;return;}
  sinceSample=1;sampling=true;stats.sampled++;
  const v=liveViews();cov0={};
  for(const name of coverageLeft)cov0[name]=v.count[spec.coverageAt[name]];
  if(!shadow||shadow.L!==L)shadow=twinStore(entry,L,null,null);
 }
 function shadowBefore(){copyLive(liveViews(),shadow.views);}
 function shadowAfter(i     ,args     ){
  const ph=phases[i];
  shadow.twin[ph.name](...args);
  const a     =side.ex[p+'digest'](0,0xffffffff)>>>0,b     =CW.digest(shadow.views,L,0,0xffffffff);
  if(a===b)return;
  const v=liveViews(),d     =CW.firstDifference(shadow.views,v,L);
  stats.mismatch={phase:ph.name,step:stepNo,column:d&&d.column,index:d&&d.index,twin:d&&d.a,core:d&&d.b,digests:[b,a]};
  copyLive(shadow.views,v);   // the twin's answer is the battle's
  cov0=null;
  /* Caught in the core's first step, the battle is the twin's throughout; later, the steps since the last sample were
     the core's, so it can no longer be said to be the twin-only battle. */
  if(coreSteps>0)stats.identical=false;
  standDown('the shadow found the core and its twin differ in '+ph.name+' at step '+stepNo+(d?' ('+d.column+'['+d.index+']: twin '+d.a+', core '+d.b+')':''));
  say(entry.name+': '+stats.why+'; the core is stood down for this battle');
 }
 /* ---- one phase ---- */
 function call(i     ,args     ){
  const ph=phases[i];
  if(inPhase)throw new Error('S.cores '+entry.name+': '+ph.name+' called from inside a phase');
  if(i===0){stepNo++;decideSample();}
  const v=liveViews();
  checkCounts(v);
  inPhase=true;
  try{
   if(side.kind!=='wasm'){const t0=now();side.twin[ph.name](...args);stats.calls++;stats.ms+=now()-t0;readRoom(v);return;}
   const t0=now(),ex     =side.ex;
   if(sampling)shadowBefore();
   const saved=saveWrites(ph,v);
   const len0=debug()?ex.memory.buffer.byteLength:0;
   try{ex[p+ph.name](...args);}
   catch(e){if(!isTrap(e))throw e;trapped(i,args,e,saved);stats.calls++;readRoom(liveViews());return;}
   if(debug()&&ex.memory.buffer.byteLength!==len0)
    throw new Error('S.cores '+entry.name+': the phase '+ph.name+' grew the core\'s memory ('+len0+' to '+ex.memory.buffer.byteLength+' bytes): no phase may (HYBRID §4.2)');
   if(sampling)shadowAfter(i,args);
   stats.calls++;stats.ms+=now()-t0;
   readRoom(liveViews());
   if(side.kind==='wasm'&&i===nph-1)coreSteps++;
  }finally{inPhase=false;}
 }

 /* ---- between steps ---- */
 function relayout(caps     ){
  const L0=L,old     =side;
  if(inPhase)throw new Error('S.cores '+entry.name+': a re-layout inside a phase (HYBRID §4.2: only between steps)');
  L=layoutOf(spec,entry.sch,Object.assign({},L0.caps,caps),opts.derive);
  if(old.kind==='wasm'){
   const ex=old.ex;
   const co=coreStore(entry,old.inst,L,()=>CW.views(ex.memory.buffer,old.base,L0),L0);
   if(co.why)throw new Error('S.cores '+entry.name+': the re-layout was refused: '+co.why);
   ex[p+'free'](old.base,L0.bytes);
   side=co;
  }else{
   const v0=old.views;
   side=twinStore(entry,L,()=>v0,L0);
  }
  shadow=null;stats.relayouts++;bump();
 }
 function grown(cap     ,need     ){return Math.max(Math.ceil(cap*1.5),Math.ceil(need/0.75),8);}
 /* Grow, by re-layout, every counted section past 75 % of its capacity or whose list was full in the last step. */
 function ensure(need     ){
  const v=liveViews(),caps     ={};let any=false;
  for(const s of L.sections){
   if(s.count<0)continue;
   const n=need&&need[s.name]!=null?need[s.name]:v.ctrl[s.count];
   const full=spec.room&&spec.room.bits&&spec.room.bits[s.name]&&(roomSeen&spec.room.bits[s.name]);
   if(n>0.75*s.cap||full){caps[s.name]=grown(s.cap,full?Math.max(n,s.cap):n);any=true;}
  }
  roomSeen=0;
  if(any)relayout(caps);
  return any;
 }
 /* The step boundary: hand a twin's battle to the core once it is ready, and grow what needs room. */
 function barrier(){
  finishSample();
  if(side.kind==='js'&&!side.onCore&&!stood&&!opts.instance&&usable(entry,want)){
   const from     =side;
   if(toCore(CW.instantiate(entry.loaded),from)){stats.handOvers++;bump();}
  }
  return ensure(null);
 }
 function handOver(kind     ){
  finishSample();
  if(kind==='js'&&side.kind==='wasm'){const from     =side;toTwin({views:liveViews()});from.ex[p+'free'](from.base,L.bytes);side.twin.scratch&&side.twin.scratch();stats.handOvers++;bump();return true;}
  if(kind==='wasm'&&side.kind==='js'&&!side.onCore&&!stood){
   if(entry.loaded===undefined&&inNode)loadSync(entry);
   const inst=opts.instance||(entry.loaded?CW.instantiate(entry.loaded):null);
   if(inst&&toCore(inst,side)){stats.handOvers++;bump();return true;}
  }
  return false;
 }
 const E     ={
  get kind(){return side.kind;},get why(){return stats.why;},get L(){return L;},get caps(){return L.caps;},get epoch(){return epoch;},
  get sampling(){return sampling;},stats,name:entry.name,
  views:()=>liveViews(),
  barrier,ensure,handOver,
  stepAll(...args       ){barrier();for(let i=0;i<nph;i++)call(i,i===dtArg?args:[]);},
  stateBytes(){const v=liveViews();return new Uint8Array(v.ctrl.buffer,v.ctrl.byteOffset,L.bytes);},
  digest(a=0,b=0xffffffff){return side.kind==='wasm'?side.ex[p+'digest'](a,b)>>>0:CW.digest(liveViews(),L,a,b);}
 };
 phases.forEach((ph     ,i     )=>{if(ph.name in E)throw new Error('S.cores '+entry.name+': a phase may not be called '+ph.name);E[ph.name]=(...args       )=>call(i,args);});
 return E;
}
})(typeof globalThis!=='undefined'?globalThis:this);
