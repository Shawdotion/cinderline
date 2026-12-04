/* GENERATED from src/wasm-core.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Hybrid H0 — loading a compiled core, and the packed store's layout (HYBRID.md §3.3, §3.4, §4).

   The same file in the page, in a worker, in a page opened from a file and in Node, and with no simulation in it, so
   workers and tests can load it alone. hybrid.js (S.cores) is built on it. Nothing in a battle uses a core yet: this
   file only defines CinderWasm, and changes nothing by being loaded.

   LOADING. CinderWasm.load(name, expect) resolves to a core {name, module, instance, exports, memory, manifest}, or to
   null with the reason in CinderWasm.why[name]. Null is not an error: every core has a JavaScript twin, and the caller
   uses it.
   - The page, served (serve.cjs, 127.0.0.1 only): wasm/<name>.json, then wasm/<name>.wasm, from the page's own folder
     by a relative URL — the game's own files, never another origin (memory: no network). The bytes' sha-256 is checked
     against the manifest with crypto.subtle before anything is compiled; then it is compiled streaming when the
     server says application/wasm, else from the bytes, with a note (why['<name>:note']).
   - A page opened from a file cannot fetch. The loader adds <script src="wasm/<name>.embed.js"> to the page (the same
     bytes as base64, written by build-wasm.cjs) and takes the bytes from it after the same check, so index.html
     carries no core's base64 for the served game.
   - Node (tests, harnesses, the depot): loadSync(name, expect), from the files beside this one.
   - expect = {prefix, version, schemaHash}: a core whose <prefix>version() is not its twin's REV is refused
     (why: 'version ...'), as is one whose <prefix>schema_hash() is not the twin's schema (HYBRID §3.4, HY-15).
   instantiate(core) gives a fresh instance of a loaded module: every engine, every shadow, every worker has its own.

   THE STORE (HYBRID §4.1, §4.2). Struct of arrays: one typed array per column over one buffer — the twin's own
   ArrayBuffer, or a region of the core's linear memory. The host lays it out here and hands the core the offsets; the
   core's column list is the same text (rust/zrow's store! macro writes it with stringify!), and the two are compared by
   their FNV-1a hashes before anything is bound.
     schema(text)          the parsed schema: {text, hash, tag, sections:[{name, count, cols}], cols}
                           text = tag, then per section '|name;' (a fixed block, capacity 1) or '|name@k;' (counted by
                           the control block's number k), then 'col:type;' or 'col:type*w;' (w elements a row);
                           types f64 f32 i32 u32 u16 u8; the first column is ctrl (f64), the agents' section is rows
     layout(schema, caps)  byte offsets, 8-aligned, in schema order: {cols, sections, at, bytes, caps}; caps by
                           section name (a fixed block is 1)
     views(buffer, base, L)  one typed array per column, made as ONE object literal (HY-11: 81 properties added in a
                           loop put an object in V8's dictionary mode and halved the prototype's twin, HYBRID §10)
     offsetTable(L), capsTable(L)   what <prefix>bind is given
     digest(v, L, a, b)    FNV-1a 32 over the state as rust/zrow's Store::digest computes it, word for word
     copyStore(vFrom, LFrom, vTo, LTo)   a re-layout's copy: each column's elements that fit
     firstDifference(vA, vB, L)          the first column, element and both values that differ (Object.is), or null */
(function(root){
'use strict';
const isNode=typeof process==='object'&&!!(process&&process.versions&&process.versions.node)&&typeof window==='undefined'&&
 (typeof self==='undefined'||typeof importScripts==='undefined');
const why     ={};
const cache     ={};
let base     =null;
function baseUrl(){
 if(base!=null)return base;
 if(isNode){const path=require('node:path');return path.join(__dirname,'wasm');}
 return 'wasm/';
}
function hex(buf     ){return Array.from(new Uint8Array(buf),b=>b.toString(16).padStart(2,'0')).join('');}
/* The checks every way in makes once it has an instance: the twin's schema and REV. */
function check(name     ,inst     ,expect     ){
 if(!expect||!expect.prefix)return true;
 const ex=inst.exports,p=expect.prefix;
 if(typeof ex[p+'schema_hash']!=='function'||typeof ex[p+'version']!=='function'||typeof ex[p+'bind']!=='function'||!ex.memory){
  why[name]='not a core: no '+p+'schema_hash, '+p+'version, '+p+'bind or memory';return false;}
 if(expect.schemaHash!=null&&(ex[p+'schema_hash']()>>>0)!==(expect.schemaHash>>>0)){
  why[name]='schema: the core was built for '+(ex[p+'schema_hash']()>>>0)+', the twin is '+(expect.schemaHash>>>0);return false;}
 if(expect.version!=null&&(ex[p+'version']()>>>0)!==(expect.version>>>0)){
  why[name]='version: the core is '+(ex[p+'version']()>>>0)+', its twin\'s REV is '+expect.version+' (port the twin\'s change and rebuild)';return false;}
 return true;
}
function wrap(name     ,mod     ,inst     ,manifest     ){return{name,module:mod,instance:inst,exports:inst.exports,memory:inst.exports.memory,manifest};}

function nodeRead(name     ){
 const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
 const dir=baseUrl(),wp=path.join(dir,name+'.wasm'),mp=path.join(dir,name+'.json');
 if(!fs.existsSync(wp)){why[name]='missing: '+wp;return null;}
 let manifest=null;try{manifest=JSON.parse(fs.readFileSync(mp,'utf8'));}catch(e){why[name]='no manifest: '+mp;return null;}
 const bytes=fs.readFileSync(wp);
 const sha=crypto.createHash('sha256').update(bytes).digest('hex');
 if(manifest.wasmSha256!==sha){why[name]='sha-256: the .wasm is not the one its manifest names ('+sha.slice(0,12)+' vs '+String(manifest.wasmSha256).slice(0,12)+')';return null;}
 return{bytes,manifest};
}
/* Synchronous: Node, and workers that have been handed a module. */
function loadSync(name     ,expect     ){
 if(cache[name]!==undefined)return cache[name];
 if(typeof WebAssembly!=='object'){why[name]='no WebAssembly';return cache[name]=null;}
 if(!isNode){why[name]='loadSync is for Node; the page uses load()';return null;}
 const t0=Date.now();
 const got=nodeRead(name);if(!got)return cache[name]=null;
 try{
  const mod=new WebAssembly.Module(got.bytes),inst=new WebAssembly.Instance(mod,{});
  if(!check(name,inst,expect))return cache[name]=null;
  const c     =wrap(name,mod,inst,got.manifest);c.compiledMs=Date.now()-t0;
  return cache[name]=c;
 }catch(e     ){why[name]='will not compile: '+e.message;return cache[name]=null;}
}
/* A fresh instance of a loaded core. */
function instantiate(core     ){
 const inst=new WebAssembly.Instance(core.module,{});
 return wrap(core.name,core.module,inst,core.manifest);
}
/* A page opened from a file: the embed is added only when it is needed. */
function injectEmbed(name     ){
 const doc=root.document;
 if(!doc||!doc.createElement)return Promise.resolve(false);
 return new Promise(res=>{
  const s=doc.createElement('script');s.src=baseUrl()+name+'.embed.js';
  s.onload=()=>res(true);s.onerror=()=>res(false);
  (doc.head||doc.body||doc.documentElement).appendChild(s);
 });
}
async function fromEmbedded(name     ,expect     ,reason     ){
 let e=root.CinderWasmEmbedded&&root.CinderWasmEmbedded[name];
 if(!e&&await injectEmbed(name))e=root.CinderWasmEmbedded&&root.CinderWasmEmbedded[name];
 if(!e){why[name]=reason;return cache[name]=null;}
 const t0=Date.now();
 const bin=atob(e.b64),bytes=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
 if(root.crypto&&root.crypto.subtle&&root.crypto.subtle.digest){
  try{const sha=hex(await root.crypto.subtle.digest('SHA-256',bytes));
   if(sha!==e.manifest.wasmSha256){why[name]='sha-256: the embedded copy is not the one its manifest names';return cache[name]=null;}}
  catch(err){/* a file: page may have no subtle crypto; the manifest travels with the bytes it names */}
 }
 try{
  const mod=await WebAssembly.compile(bytes),inst=await WebAssembly.instantiate(mod,{});
  if(!check(name,inst,expect))return cache[name]=null;
  why[name+':note']='from the embedded copy ('+reason+')';
  const c     =wrap(name,mod,inst,e.manifest);c.compiledMs=Date.now()-t0;return cache[name]=c;
 }catch(err     ){why[name]='will not compile: '+err.message;return cache[name]=null;}
}
/* The page (and a worker that fetches): asynchronous, as a browser requires of a module this size on the main thread. */
async function load(name     ,expect     ){
 if(cache[name]!==undefined)return cache[name];
 if(typeof WebAssembly!=='object'){why[name]='no WebAssembly';return cache[name]=null;}
 if(isNode)return loadSync(name,expect);
 if(root.location&&root.location.protocol==='file:')return fromEmbedded(name,expect,'opened from a file');
 try{
  const b=baseUrl(),t0=Date.now();
  const mres=await fetch(b+name+'.json',{cache:'no-cache'});
  if(!mres.ok)return fromEmbedded(name,expect,'no manifest ('+mres.status+')');
  const manifest=await mres.json();
  const res=await fetch(b+name+'.wasm',{cache:'no-cache'});
  if(!res.ok)return fromEmbedded(name,expect,'missing ('+res.status+')');
  /* The check comes before the compile, so the body is read whole first (about 60-100 KB from 127.0.0.1). */
  const bytes=await res.clone().arrayBuffer();
  if(root.crypto&&root.crypto.subtle){
   const sha=hex(await root.crypto.subtle.digest('SHA-256',bytes));
   if(sha!==manifest.wasmSha256){why[name]='sha-256: the .wasm is not the one its manifest names';return cache[name]=null;}
  }
  let mod,inst;
  const type=(res.headers.get('content-type')||'').split(';')[0].trim();
  if(type==='application/wasm'&&WebAssembly.instantiateStreaming){
   const r=await WebAssembly.instantiateStreaming(res,{});mod=r.module;inst=r.instance;
  }else{
   why[name+':note']='served as '+(type||'nothing')+', not application/wasm: compiled from the bytes';
   mod=await WebAssembly.compile(bytes);inst=await WebAssembly.instantiate(mod,{});
  }
  if(!check(name,inst,expect))return cache[name]=null;
  const c     =wrap(name,mod,inst,manifest);c.compiledMs=Date.now()-t0;return cache[name]=c;
 }catch(e     ){return fromEmbedded(name,expect,'will not load: '+e.message);}
}
/* Forget what was loaded and why not (tests; a page told its cores changed). */
function reset(name     ){
 if(name){delete cache[name];for(const k of Object.keys(why))if(k===name||k.startsWith(name+':'))delete why[k];return;}
 for(const k in cache)delete cache[k];for(const k in why)delete why[k];
}

/* ---- the store ------------------------------------------------------------------------------------------------- */
const SIZE     ={f64:8,f32:4,i32:4,u32:4,u16:2,u8:1};
const ARR={f64:Float64Array,f32:Float32Array,i32:Int32Array,u32:Uint32Array,u16:Uint16Array,u8:Uint8Array};
function fnv(s     ){let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0;}return h>>>0;}
function schema(text     ){
 const parts=text.split('|'),tag=parts[0],sections=[],cols=[];
 for(let s=1;s<parts.length;s++){
  const items=parts[s].split(';'),head=items[0],at=head.indexOf('@');
  const sec     ={name:at<0?head:head.slice(0,at),count:at<0?-1:+head.slice(at+1),cols:[]};
  for(const it of items.slice(1)){
   if(!it)continue;
   const m=/^([A-Za-z_]\w*):(f64|f32|i32|u32|u16|u8)(?:\*(\d+))?$/.exec(it);
   if(!m)throw new Error('schema '+tag+': "'+it+'" is not a column');
   const c={name:m[1],type:m[2],w:m[3]?+m[3]:1,sec:sections.length};
   sec.cols.push(c);cols.push(c);
  }
  sections.push(sec);
 }
 if(!cols.length||cols[0].name!=='ctrl'||cols[0].type!=='f64'||sections[0].count!==-1)throw new Error('schema '+tag+': the first column must be the fixed block\'s ctrl:f64');
 return{text,hash:fnv(text),tag,sections,cols};
}
function layout(sch     ,caps     ){
 caps=caps||{};
 let off=0;const cols=[],at     ={},sections=[],capOf     ={};
 for(const s of sch.sections){
  const cap=s.count<0?1:Math.max(0,Math.floor(+caps[s.name]||0));
  sections.push({name:s.name,count:s.count,cap});capOf[s.name]=cap;
 }
 for(const c of sch.cols){
  off=(off+7)&~7;
  const n=sections[c.sec].cap*c.w,col={name:c.name,type:c.type,w:c.w,sec:c.sec,off,n};
  cols.push(col);at[c.name]=col;off+=SIZE[c.type]*n;
 }
 off=(off+7)&~7;
 return{schema:sch,cols,at,sections,caps:capOf,bytes:Math.max(8,off)};
}
const FACTORIES=new Map();
function views(buffer     ,base0     ,L     ){
 const key=L.cols.map((c     )=>c.name+':'+c.type).join(',');
 let make=FACTORIES.get(key);
 if(!make){
  make=new Function('buffer','base','cols','ARR','return {'+L.cols.map((c     ,i     )=>JSON.stringify(c.name)+':new ARR.'+c.type+'(buffer,base+cols['+i+'].off,cols['+i+'].n)').join(',')+'};');
  FACTORIES.set(key,make);
 }
 return make(buffer,base0,L.cols,ARR);
}
const offsetTable=(L     )=>Uint32Array.from(L.cols.map((c     )=>c.off));
const capsTable=(L     )=>Uint32Array.from(L.sections.map((s     )=>s.cap));
/* The live part of each section, as zrow's digest takes it: [lo, hi) in rows (Infinity for a fixed block). */
function liveRange(v     ,L     ,s     ,a     ,b     ){
 if(s.count<0)return[0,Infinity];
 const x=v.ctrl[s.count],n=Math.min(x>0?Math.floor(x):0,s.cap);
 return s.name==='rows'?[Math.min(a,n),Math.min(b,n)]:[0,n];
}
function digest(v     ,L     ,a=0,b=0xffffffff){
 let h=0x811c9dc5;
 for(const c of L.cols){
  const s=L.sections[c.sec],[lo,hi]=liveRange(v,L,s,a,b),arr=v[c.name];
  const e0=lo*c.w,e1=Math.min(hi===Infinity?arr.length:hi*c.w,arr.length);
  if(e1<=e0)continue;
  if(c.type==='f64'||c.type==='f32'||c.type==='i32'||c.type==='u32'){
   const per=c.type==='f64'?2:1,u=new Uint32Array(arr.buffer,arr.byteOffset+e0*SIZE[c.type],(e1-e0)*per);
   for(let i=0;i<u.length;i++)h=Math.imul(h^u[i],0x01000193);
  }else for(let i=e0;i<e1;i++)h=Math.imul(h^arr[i],0x01000193);
 }
 return h>>>0;
}
/* A re-layout's copy (HYBRID §4.2): each column's elements, as many as both layouts hold. */
function copyStore(vf     ,Lf     ,vt     ,Lt     ){
 for(const c of Lt.cols){const a=vf[c.name],b=vt[c.name];if(!a)continue;const n=Math.min(a.length,b.length);b.set(n===a.length?a:a.subarray(0,n));}
}
/* The first difference between two stores of one layout, live parts only (Object.is: -0 and NaN count). */
function firstDifference(va     ,vb     ,L     ){
 for(const c of L.cols){
  const s=L.sections[c.sec],[lo,hi]=liveRange(va,L,s,0,0xffffffff),x=va[c.name],y=vb[c.name];
  const e1=Math.min(hi===Infinity?x.length:hi*c.w,x.length);
  for(let i=lo*c.w;i<e1;i++)if(!Object.is(x[i],y[i]))return{column:c.name,index:i,row:Math.floor(i/c.w),a:x[i],b:y[i]};
 }
 return null;
}
/* Byte-for-byte equality of two regions (as 32-bit words: the store is 8-aligned). */
function sameBytes(a     ,b     ){
 if(a.byteLength!==b.byteLength)return false;
 const n=a.byteLength>>2,x=new Uint32Array(a.buffer,a.byteOffset,n),y=new Uint32Array(b.buffer,b.byteOffset,n);
 for(let i=0;i<n;i++)if(x[i]!==y[i])return false;
 for(let i=n<<2;i<a.byteLength;i++)if(a[i]!==b[i])return false;
 return true;
}

const api={load,loadSync,instantiate,why,reset,setBase(b     ){base=b;},baseUrl,isNode,_cache:cache,
 SIZE,ARR,fnv,schema,layout,views,offsetTable,capsTable,digest,copyStore,firstDifference,sameBytes};
root.CinderWasm=api;
if(typeof module==='object'&&module&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
