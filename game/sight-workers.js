/* GENERATED from src/sight-workers.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Cores 5.4 — the batch of sight lines (sight-lines.js), answered on the machine's other cores.

   A pool of workers (sight-worker.js), each holding a copy of the battlefield's geometry. At the end of a step the
   battle sends each worker the vehicles as they now are, any structure that has fallen since the last batch, and a
   share of the lines, written into memory the battle and the workers share; the workers answer while the page draws;
   the next step waits, if it must, until every share is in. Same code, same geometry, same answers — and for the first
   batches of every battle the battle works the lines out itself as well and compares, and if a single answer differs
   the workers are stood down and it goes on alone.

   In the page this needs memory the threads can share, which the browser allows only to a page served with the
   isolation headers serve.cjs now sends; opened from a file, or in an old browser, the battle works the lines out
   itself, as it always did. Under Node it is asked for: CINDERLINE_SIGHT_WORKERS=4.

   Engine 6.0. What is shared is the batch as sight-lines.js now writes it: each looker's eye and each target's body
   once (three numbers each), not twelve numbers for every pair, and an answer of one byte for each pair. A man is
   sent as his id and a vehicle as its place in the battle's list, as before. The workers also share the table of
   walls that last hid one man from another (sim-fastpath.js) with the battle and with each other: a guess any of
   them may have made, checked before it is used, so which core learnt it never matters. */
(function(root){
'use strict';
const {Simulation:S}=CinderSim,P=S.prototype;
const POOL     ={workers:[],size:0,ready:0,broken:false,started:false,capL:0,capT:0,capN:0,buf:null,raw:null,c:null,checks:12,mismatches:0,first:null,hints:null};
if(typeof process!=='undefined'&&process.env&&process.env.CINDERLINE_SIGHT_CHECKS==='all')POOL.checks=Infinity;
S.sightWorkerPool=POOL;
/* Which structures were standing when the battle last built its grid of them: the workers build theirs from the same.
   The grid keeps that record itself now (operations.js, Engine 6.0); asking every object again is the fallback. */
const rebuild=P.rebuildSpatial;
if(rebuild)P.rebuildSpatial=function(){const r=rebuild.apply(this,arguments);
 this._spatialBuiltWith=(this.spatialBuiltWith&&this.spatialBuiltWith())||Uint8Array.from(this.objects,(o     )=>o.hp>0?1:0);return r;};
const inNode=typeof process!=='undefined'&&!!(process.versions&&process.versions.node)&&typeof window==='undefined';
/* Seed 7.1: "in a browser" is the page or a worker of it. A battle fought in the battle worker (battle-worker.js) keeps
   its sight workers, nested in its own, with the same answers; it takes a core itself, so the pool is one smaller. */
const inWorker=!inNode&&typeof window==='undefined'&&typeof importScripts==='function';
const inPage=!inNode&&(typeof window!=='undefined'||inWorker)&&typeof Worker!=='undefined';
function wanted(){
 if(inNode)return Math.max(0,Math.min(16,Number(process.env.CINDERLINE_SIGHT_WORKERS)||0));
 if(inPage&&root.crossOriginIsolated&&typeof SharedArrayBuffer!=='undefined'&&location.protocol!=='file:')
  return Math.max(1,Math.min(4,(navigator.hardwareConcurrency||4)-(inWorker?3:2)));
 return 0;
}
/* A sight worker started from inside the battle worker. Chromium 152 in an embedded browser refuses a nested worker started
   from an address, with an error that says nothing, but runs one started from a blob; so the blob says where the game is
   and loads sight-worker.js from there by its full address (sight-worker.js reads CINDER_BASE). */
function nestedWorker(){
 const url=new URL('sight-worker.js',location.href).href,base=new URL('.',url).href;
 const boot='self.CINDER_BASE='+JSON.stringify(base)+';importScripts('+JSON.stringify(url)+');';
 return new Worker(URL.createObjectURL(new Blob([boot],{type:'text/javascript'})));
}
function start(){
 POOL.started=true;
 const n=wanted();if(!n)return;
 POOL.size=n;
 /* Under Node a worker that has loaded also counts itself in memory the battle can read at any moment: a battle stepped
    in one unbroken loop (bench.cjs, a test) never pauses for the "ready" message, and would never use its workers. */
 if(inNode)POOL.up=new Int32Array(new SharedArrayBuffer(4));
 const onReady=()=>{POOL.ready=POOL.up?Atomics.load(POOL.up,0):POOL.ready+1;};
 for(let i=0;i<n;i++){
  let w;
  try{
   if(inNode){const {Worker}=require('node:worker_threads');w=new Worker(require('node:path').join(__dirname,'sight-worker.js'),{workerData:{root:__dirname,up:POOL.up.buffer}});
    w.on('message',(m     )=>{if(m&&m.type==='ready')onReady();});w.on('error',(e     )=>{POOL.broken=true;console.warn('sight worker:',e&&e.message);});w.unref();}
   else{w=inWorker?nestedWorker():new Worker('sight-worker.js');w.onmessage=e=>{if(e.data&&e.data.type==='ready')onReady();};w.onerror=()=>{POOL.broken=true;};}
  }catch(e){POOL.broken=true;return;}
  POOL.workers.push(w);
 }
 POOL.c=new Int32Array(new SharedArrayBuffer(8));
}
/* The shared batch, as views on three blocks of shared memory (here and in sight-worker.js): per looker the eye and
   side, own column, id and hull left out; per target the body, leaning head, side, kind (0 a man, 1 a vehicle), id
   or place, and whether it leans; and the answers. */
S.sightViews=function(f     ,i     ,a     ,capL     ,capT     ){
 const F=new Float64Array(f),I=new Int32Array(i),L3=capL*3,T3=capT*3,L4=capL*4;
 return{eyes:F.subarray(0,L3),bodies:F.subarray(L3,L3+T3),leans:F.subarray(L3+T3,L3+2*T3),reach:F.subarray(L3+2*T3,L3+2*T3+capL),
  lt:I.subarray(0,capL),self:I.subarray(capL,2*capL),lid:I.subarray(2*capL,3*capL),ign:I.subarray(3*capL,L4),
  tt:I.subarray(L4,L4+capT),kind:I.subarray(L4+capT,L4+2*capT),tid:I.subarray(L4+2*capT,L4+3*capT),hasLean:I.subarray(L4+3*capT,L4+4*capT),
  answers:new Int8Array(a)};
};
function grow(nL     ,nT     ,n     ){
 if(POOL.buf&&nL<=POOL.capL&&nT<=POOL.capT&&n<=POOL.capN)return;
 const capL=Math.max(nL,POOL.capL*2,64),capT=Math.max(nT,POOL.capT*2,256),capN=Math.max(n,POOL.capN*2,4096);
 const f=new SharedArrayBuffer((capL*4+capT*6)*8),i=new SharedArrayBuffer((capL*4+capT*4)*4),a=new SharedArrayBuffer(capN);
 POOL.capL=capL;POOL.capT=capT;POOL.capN=capN;POOL.buf=S.sightViews(f,i,a,capL,capT);
 for(const w of POOL.workers)w.postMessage({type:'buffers',f,i,a,capL,capT,c:POOL.c .buffer});
}
/* With its box as the battle keeps it, raised onto the ground as the ground was when it was made (battlefield.js
   worldBox): the battle never raises a kept box again, and a worker boxing the structure afresh on ground changed
   since (a hill put down in the sandbox, a feature changed in place) answered lines against another box: in a
   240 m battle with every rise made three times as high, a line to a tank the battle saw past was hidden for the
   worker on the first batch after the ground was sent again (Engine 6.0). */
const keptBox=(o     )=>{const c=o._wb;return c!==undefined&&S.worldBoxKept&&S.worldBoxKept(o)?c:null;};
/* Footing 6.0.1: with its seat (seat.js), so that the copy seats a structure reshaped since by the battle's own rule. */
/* (The logbook 7.95) and whether it is a hull on the chassis, boxed where it stands (battlefield.js worldBox), told only
   while the battle's S.hitPlaceModel is on: the copy boxes it as the battle does either way. */
/* (As it stands 7.97) and its heading, while the battle's S.turnedHullModel is on (battlefield.js S.boxYaw): the copy's
   box turns with it as the battle's does, and stands square to the map as the battle's does while it is off; and whether
   it is a transport, which is boxed by the hull's rule too. */
const TH=S.turnedHullModel;
const box=(o     )=>({id:o.id,x:o.x,y:o.y,z:o.z,w:o.w,d:o.d,h:o.h,yaw:o.yaw,hp:o.hp,vehicle:!!o.vehicle,departed:!!o.departed,alive:o.alive,wb:keptBox(o),
 _sc:o._sc,_z0:o._z0,_zt:o._zt,_ch:o._ch&&S.hitPlaceModel&&S.hitPlaceModel.on?1:0,angle:TH&&TH.on&&o._ch?o.angle:undefined,transport:!!o.transport,
 parts:o.parts,clear:!!o.clear});   // (Both sides) a thing of parts is met by its parts in the workers as in the battle (sim.ts segmentParts); (Glass) a pane is seen through
/* What the ground is: everything the line-of-sight code reads about it (battlefield.js, mode-trench.js, landing.js,
   waters.js), sent together so that the indexes keep pointing at the features they index. A relief feature edited
   in place says so in _reliefVer (battlefield.js, THE RULE for the relief), and the ground is sent again.
   Pristan 7.10: a baked relief (battlefield.js P.reliefBake) is sent with the features it was made from, and the count
   it holds for, so that the copy reads the same raster (in memory the threads share, where there is any) and is told
   when it is made again or taken away. */
/* The chassis (wave 3): a road bed (battlefield.js, the road beds) is sent with the ground it was laid on, as a bake is. */
function terrainKey(sim     ){return [sim.relief,sim.relief&&sim.relief.length,sim._reliefVer,sim.cuts&&sim.cuts.length,sim.channels,sim.shore,sim.map.w,sim.map.h,sim.duelGround,sim._groundBake,sim._roadBed,sim.lieFields];}
function sameKey(a     ,b     ){if(!a||a.length!==b.length)return false;for(let i=0;i<a.length;i++)if(a[i]!==b[i])return false;return true;}
/* (Clear air 7.174) written out: Uint8Array.from with a function to call for each was 20 ms on the 172's field */
const standing=(sim     )=>{const objs=sim.objects,n=objs.length,a=new Uint8Array(n);for(let i=0;i<n;i++)a[i]=objs[i].hp>0?1:0;return a;};
/* Each structure's shape as the workers last had it: x, y, z, w, d and h, six to a structure, the values themselves
   (z is often not there at all). A structure can be reshaped without the list changing: a car a tank drives over is
   flattened from 1.4 m to 0.55 (trees.js crushUnder), and a hedge a tank drives through is cut down to the piece
   left standing (breachStrip). Both rebuild the grid, and the workers were told only which structures stood, so they
   went on answering lines against the car as it had been: in a convoy battle with two workers, a line the car no
   longer hid was answered hidden 93 s in, and the battle parted from the one fought without workers at 105 s. That
   was so in 5.9 as well; the first batches' check had long finished. Now whatever was reshaped is sent with the
   grid, and the check starts again (Engine 6.0). */
/* (Boxes that turn 7.65) and its yaw: a structure turned in place is reshaped */
const SHAPE=['x','y','z','w','d','h','yaw'],NS=SHAPE.length;
/* (Clear air 7.174) in SHAPE's order, each read by its name: by SHAPE[k] it was 32 ms on the 172's field */
function shapes(sim     ){const objs=sim.objects,n=objs.length,g=new Array(n*NS);
 for(let i=0,j=0;i<n;i++,j+=NS){const o=objs[i];g[j]=o.x;g[j+1]=o.y;g[j+2]=o.z;g[j+3]=o.w;g[j+4]=o.d;g[j+5]=o.h;g[j+6]=o.yaw;}return g;}
/* (Clear air 7.174) The structures as numbers. postMessage copies what it is given by writing it out, object by
   object and key by key, once for each worker: the 172's field (148,786 boxes, each with its kept box inside it) was
   57 MB a worker, and the page stood still 1.5 s in one picture while it wrote it out four times. The boxes are now
   written once, into memory the threads share: each record's shape (its keys, in their order) once in a table, its
   values one after another as numbers, and a byte for each saying what it is (a number, undefined, null, true, false,
   a record inside it, a string from a table). Each worker builds its own objects from that on its own core: the same
   keys in the same order, holding the same values, as the copy postMessage made. A record that is not a plain one of
   those (an array in it, a record inside a record inside it, a key named __proto__) is sent by itself as before.
   S.sightPackModel.on false: every box sent as an object, as before. */
const PACK=S.sightPackModel||(S.sightPackModel={on:true,stats:{packs:0,records:0,values:0,shapes:0,odd:0,ms:0}});
const plain=(o     )=>o!==null&&typeof o==='object'&&Object.getPrototypeOf(o)===Object.prototype;
function packRecords(n        ,get                  ){
 const t0=typeof performance!=='undefined'?performance.now():Date.now();
 const shapes            =[],shapeOf=new Map               (),strs          =[],strOf=new Map               (),odd       =[];
 /* Written straight into memory the threads share (a worker only ever runs where there is some), so posting it copies
    nothing; made larger, if it must be, by a new block with what is written copied into it. */
 const mk=(C     ,len        )=>new C(typeof SharedArrayBuffer!=='undefined'?new SharedArrayBuffer(len*C.BYTES_PER_ELEMENT):new ArrayBuffer(len*C.BYTES_PER_ELEMENT));
 let rc=Math.max(64,n+(n>>1)),sh=mk(Int32Array,rc),at=mk(Int32Array,rc),nr=n;
 let vc=Math.max(1024,n*8),v=mk(Float64Array,vc),t=mk(Uint8Array,vc),nv=0;
 /* The shape of the record before, at each depth: a field's records are nearly all one shape, so the keys are compared
    with the last record's and joined into a name only when they differ. */
 const last       =[null,null],lastId=[-1,-1];
 const shapeId=(keys          ,d        )=>{const L=last[d];
  if(L!==null&&L.length===keys.length){let k=0;while(k<keys.length&&L[k]===keys[k])k++;if(k===keys.length)return lastId[d];}
  const s=keys.join('\u0000');let id=shapeOf.get(s);
  if(id===undefined){id=keys.indexOf('__proto__')>=0?-1:shapes.length;if(id>=0)shapes.push(keys);shapeOf.set(s,id);}
  last[d]=keys;lastId[d]=id;return id;};
 const room=(m        )=>{if(nv+m<=vc)return;vc=Math.max(vc*2,nv+m);
  const v2=mk(Float64Array,vc);v2.set(v.subarray(0,nv));v=v2;const t2=mk(Uint8Array,vc);t2.set(t.subarray(0,nv));t=t2;};
 const records=(want        )=>{if(want<=rc)return;rc=want;const s2=mk(Int32Array,rc);s2.set(sh.subarray(0,nr));sh=s2;const a2=mk(Int32Array,rc);a2.set(at.subarray(0,nr));at=a2;};
 const record=()=>{if(nr>=rc)records(rc*2);return nr++;};
 /* Record id's values, one after another from the next free slot; false if any is not one of the kinds above (its
    slots are then never read). The keys are walked by for-in, which reads each value by its place in the object's own
    layout and makes no list of keys: asking Object.keys of every record and reading each value by its name was 60 ns
    a value. A record inside this one is given its number here and written after this one's values. */
 const inner       =[];
 const put=(id        ,o     ,d        )         =>{
  const a=nv,L=last[d],nIn=inner.length;let k=0,same=L!==null;
  for(const key in o){
   if(same&&(k>=L.length||L[k]!==key))same=false;
   if(nv>=vc)room(1);
   const x=o[key],j=nv++;k++;
   if(typeof x==='number'){t[j]=0;v[j]=x;}
   else if(x===undefined)t[j]=1;
   else if(x===null)t[j]=2;
   else if(x===true)t[j]=3;
   else if(x===false)t[j]=4;
   else if(typeof x==='string'){let q=strOf.get(x);if(q===undefined){q=strs.length;strs.push(x);strOf.set(x,q);}t[j]=6;v[j]=q;}
   else if(d===0&&plain(x)){const c=record();t[j]=5;v[j]=c;inner.push(c,x);}
   else{inner.length=nIn;return false;}}
  /* for-in also names what a record inherits: a plain record inherits nothing, and one whose keys are not its own is
     sent by itself. */
  let s;if(same&&k===L.length)s=lastId[d];
  else{const keys=Object.keys(o);s=keys.length===k?shapeId(keys,d):-1;}
  if(s<0){inner.length=nIn;return false;}
  sh[id]=s;at[id]=a;
  while(inner.length>nIn){const x=inner.pop(),c=inner.pop();if(!put(c,x,1)){inner.length=nIn;return false;}}
  return true;};
 for(let i=0;i<n;i++){const o=get(i);
  if(o===null)sh[i]=-1;else if(o===undefined)sh[i]=-2;
  else if(!plain(o)||!put(i,o,0)){sh[i]=-3;odd.push([i,o]);}
  /* After the first record, room for as many more as the list holds, by its count of values and records within it: the
     doubling would otherwise copy the field's values three times over. */
  if(i===0&&nv>0){room(Math.ceil(nv*n*1.02)+16-nv);records(n+Math.ceil((nr-n)*n*1.02)+16);}}
 const P={n,nr,shapes,strs,sh:sh.subarray(0,nr),at:at.subarray(0,nr),t:t.subarray(0,nv),v:v.subarray(0,nv),odd};
 const st=PACK.stats;st.packs++;st.records=nr;st.values=nv;st.shapes=shapes.length;st.odd=odd.length;
 st.ms=(typeof performance!=='undefined'?performance.now():Date.now())-t0;
 return P;
}
/* A worker's side (sight-worker.js world): the records again, each key set in its shape's order. */
S.unpackRecords=function(P     ){
 const shapes=P.shapes,strs=P.strs,sh=P.sh,at=P.at,t=P.t,v=P.v,out=new Array(P.n);
 const rec=(id        )     =>{const keys=shapes[sh[id]],a=at[id],o     ={};
  for(let k=0;k<keys.length;k++){const j=a+k,g=t[j];
   o[keys[k]]=g===0?v[j]:g===1?undefined:g===2?null:g===3?true:g===4?false:g===5?rec(v[j]):strs[v[j]];}
  return o;};
 for(let i=0;i<P.n;i++){const s=sh[i];out[i]=s>=0?rec(i):s===-1?null:undefined;}
 for(const [i,o] of P.odd)out[i]=o;
 return out;
};
S.packRecords=packRecords;S.sightBoxOf=box;   // what a structure is sent as (the edition's test packs it both ways)
/* The relief the same way (112,408 features on the 172's field, the most of what was left). Three things in the ground
   point at it, and postMessage kept them pointing at the copy's: the bake's list and the road bed's (src), and the bed's
   set of the features it graded away (gone). They go without it (the list as null, the set as the features' places)
   and the worker points them at the list it builds (relinkRelief). A list that holds one feature twice, a bake or bed
   made from another list, or a set holding something else, is sent as before. */
function packRelief(world     ,terrain     ){
 const L=terrain.relief;if(!Array.isArray(L)||L.length===0)return;
 const place=new Map();for(let i=0;i<L.length;i++)place.set(L[i],i);
 if(place.size!==L.length)return;
 const bake=terrain._groundBake,bed=terrain._roadBed;
 let gone=null;
 if(bed&&bed.src===L&&bed.gone instanceof Set){gone=new Int32Array(bed.gone.size);let k=0;
  for(const f of bed.gone){const i=place.get(f);if(i===undefined)return;gone[k++]=i;}}
 const pack=packRecords(L.length,(i        )=>L[i]);
 if(bake&&bake.src===L){terrain._groundBake={...bake,src:null};world.bakeSrc=true;}
 if(bed&&bed.src===L){terrain._roadBed={...bed,src:null,gone:gone===null?bed.gone:null};world.bedSrc=true;world.bedGone=gone;}
 terrain.relief=null;world.reliefPack=pack;
}
S.relinkRelief=function(R     ,w     ){
 if(!w.reliefPack)return;
 const L=S.unpackRecords(w.reliefPack);R.relief=L;
 if(w.bakeSrc)R._groundBake.src=L;
 if(w.bedSrc){R._roadBed.src=L;if(w.bedGone){const g=new Set();for(let k=0;k<w.bedGone.length;k++)g.add(L[w.bedGone[k]]);R._roadBed.gone=g;}}
};
const now=()=>typeof performance!=='undefined'?performance.now():Date.now();
function sendWorld(sim     ){
 const t0=now();
 /* (Lie of the land) a field's furrows are the ground's too (lie.ts heightAt, groundHit) */
 const terrain     ={relief:sim.relief,buildings:sim.buildings,cuts:sim.cuts,_reliefGrid:sim._reliefGrid,shore:sim.shore,channels:sim.channels,_chanIndex:sim._chanIndex,duelGround:sim.duelGround||null,lieFields:sim.lieFields||null};
 if(sim._groundBake){terrain._groundBake=sim._groundBake;terrain._reliefVer=sim._reliefVer;}
 if(sim._roadBed&&sim._roadBed.src===sim.relief){terrain._roadBed=sim._roadBed;terrain._reliefVer=sim._reliefVer;}
 const objs=sim.objects,packed=PACK.on===true;
 const world     ={map:{w:sim.map.w,h:sim.map.h},objects:packed?null:objs.map(box),pack:packed?packRecords(objs.length,(i        )=>box(objs[i])):null,
  builtWith:Array.from(sim._spatialBuiltWith||standing(sim)),terrain};
 if(packed)packRelief(world,terrain);
 const t1=now();
 for(const w of POOL.workers)w.postMessage({type:'world',world});
 const t2=now();
 sim._sightWorld={terrain:terrainKey(sim),grid:sim.gridVersion,objects:sim.objects.length,hp:standing(sim),shape:shapes(sim),checked:0};
 /* what the copy cost the battle's thread, made, posted and kept (the gallery and the edition's papers read it) */
 const st=PACK.stats;st.worlds=(st.worlds||0)+1;st.atMs=t0;st.makeMs=t1-t0;st.postMs=t2-t1;st.keepMs=now()-t2;st.workers=POOL.workers.length;
}
/* The structures reshaped since the workers last heard, as [place, {x, y, z, w, d, h}]; null if none. */
function reshaped(sim     ,W     ){
 const objs=sim.objects,g=W.shape;let out=null;
 for(let i=0;i<objs.length;i++){const o=objs[i],j=i*NS;
  if(Object.is(o.x,g[j])&&Object.is(o.y,g[j+1])&&Object.is(o.z,g[j+2])&&Object.is(o.w,g[j+3])&&Object.is(o.d,g[j+4])&&Object.is(o.h,g[j+5])&&Object.is(o.yaw,g[j+6]))continue;
  const b     ={};for(let k=0;k<NS;k++){const v=o[SHAPE[k]];b[SHAPE[k]]=v;g[j+k]=v;}
  (out||(out=[])).push([i,b]);}
 return out;
}
P.postSightBatch=function(batch     ){
 if(!POOL.started)start();
 if(POOL.up)POOL.ready=Atomics.load(POOL.up,0);
 if(POOL.broken||!POOL.size||POOL.ready<POOL.size)return false;
 /* A target listed twice is the battle's own to work out (sight-lines.js). */
 if(batch.dup)return false;
 /* A batch still out (a battle that ended and another begun) is let finish before its buffers are reused. */
 if(POOL.out!=null){if(!answered(POOL.out))return false;POOL.out=null;}
 const vs=this.vehicles||[],vi=new Map(vs.map((v     ,i     )=>[v,i]));
 const nL=batch.nL,nT=batch.nT,n=nL*nT;grow(nL,nT,n);
 const V     =POOL.buf,T=batch.T;
 /* A man is sent by his id, which must be a whole number to be one; anything else is the battle's own to work out,
    decided before the workers are told of anything that has changed, so that nothing told is lost. */
 for(let c=0;c<nT;c++){const v=T[c],k=vi.get(v);
  if(k!==undefined){V.kind[c]=1;V.tid[c]=k;}
  else if(Number.isInteger(v.id)&&v.id>=0&&v.id<0x7fffffff){V.kind[c]=0;V.tid[c]=v.id;}
  else return false;}
 /* The workers' copy of the field: rebuilt whenever the battle rebuilt its grid or the ground changed; otherwise only
    the structures that have fallen since. */
 const W=this._sightWorld;
 let gone=null;
 /* A grid rebuilt with the same structures (every burst rebuilds it): the workers rebuild theirs from the same list,
    with any structure reshaped since given its new shape first. Anything that reshapes a structure rebuilds the grid
    before the next line is asked (operations.js rebuildSpatial), so this is where a new shape is always seen. */
 if(W&&W.grid!==this.gridVersion&&W.objects===this.objects.length&&sameKey(W.terrain,terrainKey(this))){
  const built=Array.from(this._spatialBuiltWith||standing(this)),hp=this.objects.map((o     )=>o.hp),boxes=reshaped(this,W);
  for(const w of POOL.workers)w.postMessage({type:'grid',builtWith:built,hp,boxes});
  W.grid=this.gridVersion;W.hp=standing(this);
  if(boxes)W.checked=0;
 }
 if(!W||W.grid!==this.gridVersion||W.objects!==this.objects.length||!sameKey(W.terrain,terrainKey(this))){
  try{sendWorld(this);}catch(e     ){POOL.broken=true;if(typeof console!=='undefined')console.warn('Sight lines: the field could not be copied to the workers ('+(e&&e.message)+'); working them out here.');return false;}
 }
 else{const objs=this.objects,hp=W.hp;for(let i=0;i<objs.length;i++){const up=objs[i].hp>0?1:0;if(up!==hp[i]){(gone||(gone=[])).push([i,objs[i].hp]);hp[i]=up;}}}
 const vehicles=vs.map(box),transports=(this.transports||[]).map(box);
 V.eyes.set(batch.eyes);V.bodies.set(batch.bodies);V.leans.set(batch.leans);V.hasLean.set(batch.hasLean);
 /* Room: each looker's reach, as the battle's own batch leaves pairs out (sight-lines.js). */
 if(batch.reach)V.reach.set(batch.reach);else V.reach.fill(Infinity,0,nL);
 V.lt.set(batch.lt);V.self.set(batch.self);V.lid.set(batch.lid);V.tt.set(batch.tt);
 for(let r=0;r<nL;r++){const g=batch.ign[r],k=g?vi.get(g):undefined;V.ign[r]=k===undefined?-1:k;}
 /* The walls remembered, shared: sent again only when the table has been made afresh (more men than it had room for). */
 const H=S.losHints?S.losHints(this):null;
 if(H&&H.tab!==POOL.hints&&typeof SharedArrayBuffer!=='undefined'&&H.tab.buffer instanceof SharedArrayBuffer){
  for(const w of POOL.workers)w.postMessage({type:'hints',w:H.w,buf:H.tab.buffer});POOL.hints=H.tab;}
 const base     =Atomics.load(POOL.c       ,0),k=POOL.size,per=Math.ceil(n/k);
 let parts=0;
 for(let j=0;j<k;j++){const from=j*per,to=Math.min(n,from+per);if(from>=to)continue;parts++;
  POOL.workers[j].postMessage({type:'batch',from,to,nL,nT,gone,vehicles,transports});}
 batch.pending={base,parts,n};POOL.out=base+parts;
 /* The first batches of a battle: the battle's own answers, worked out now, to compare with the workers'. */
 if(this._sightWorld.checked<POOL.checks)batch.check=this.solveSightBatch(batch);
 return true;
};
/* Whether every share up to target is in. A thread that may sleep (Node, the battle worker) sleeps until it is; the page
   may not, and spins. (One copy 7.177) Not for ever: a worker that never answers (one that died, out of memory on a
   loaded machine or on an error in its copy; its death is told by an event the waiting thread never gets to read) had
   held the battle, the page and a test frozen with it, for good. After POOL.waitMs with no answer the workers are stood
   down and the battle works the lines out itself: the same answers, later. */
POOL.waitMs=10000;POOL.stalls=0;
function answered(target        ){
 const t0=now();let v;
 while((v=Atomics.load(POOL.c       ,0))<target){
  if(now()-t0>POOL.waitMs){POOL.broken=true;POOL.stalls++;POOL.out=null;
   if(typeof console!=='undefined')console.warn('Sight lines: the workers gave no answer in '+POOL.waitMs+' ms; working them out here from now on.');
   return false;}
  if(inNode||inWorker)Atomics.wait(POOL.c       ,0,v,50);}
 return true;
}
P.waitSightBatch=function(batch     ){
 const p=batch.pending;if(!p)return;
 const target=p.base+p.parts;
 if(!answered(target)){batch.pending=null;batch.answers=batch.check||this.solveSightBatch(batch);batch.check=null;return;}
 const answers=POOL.buf .answers.slice(0,p.n);
 batch.pending=null;if(POOL.out===target)POOL.out=null;
 /* The first batches of a battle are checked line for line against the battle's own answers. */
 const W=this._sightWorld;
 if(W&&batch.check){
  W.checked++;
  const own=batch.check;batch.check=null;
  for(let i=0;i<p.n;i++)if(own[i]!==answers[i]){
   const r=(i/batch.nT)|0,c=i-r*batch.nT,u=batch.L[r],v=batch.T[c];
   POOL.broken=true;POOL.mismatches++;POOL.first={tick:this.tick,i,own:own[i],worker:answers[i],u:u&&u.id,v:v&&v.id,uv:!!(u&&u.vehicle),vv:!!(v&&v.vehicle),
    eye:[batch.eyes[r*3],batch.eyes[r*3+1],batch.eyes[r*3+2]],body:[batch.bodies[c*3],batch.bodies[c*3+1],batch.bodies[c*3+2]],ignore:batch.ign[r]&&batch.ign[r].id,checked:W.checked};
   if(typeof console!=='undefined')console.warn('Sight lines: a worker\'s answer differed from the battle\'s; working them out here from now on.');
   batch.answers=own;return;
  }
 }
 batch.answers=answers;
};
})(typeof globalThis!=='undefined'?globalThis:this);
