/* Hybrid H0 — build the compiled cores (HYBRID.md §3.1, §3.2). The only step that needs Rust; playing never does: the
   .wasm files, their manifests and their embeds are kept in the project, and the game loads them as they are.

     node scripts/build-wasm.cjs [core ...]      (default: every crate under rust/ whose Cargo.toml says crate-type cdylib)

   Run it through the slot lock (scratchpad harness/slot.cjs) like any build. For each core:
     cargo build --release --target wasm32-unknown-unknown --offline -p <core>   (std only, no crates from anywhere)
   then wasm/<core>.wasm (the bytes), wasm/<core>.embed.js (the same as base64, for a page opened from a file) and
   wasm/<core>.json, the manifest:
     sourceHash   sha-256 over the workspace's Cargo.toml and Cargo.lock and, for the core and every crate it names by
                  path (transitively), its Cargo.toml and every .rs under src; each prefixed by its path, line endings
                  made LF (a CRLF checkout must not make a core stale), in sorted order
     twinHash     the same over the JavaScript files the core translates, [package.metadata.cinder] twin = [...] in its
                  Cargo.toml: rule 2 puts every model change in the twin first, so a twin changed and not ported is
                  the likeliest staleness there is (test-hybrid-stale.cjs: "twin changed since the core was built")
     version      <prefix>version(), which must be the twin's REV; schemaHash, <prefix>schema_hash()
     wasmSha256   the loader refuses any other bytes
     targetFeatures       rustc's defaults for the target (information)
     targetFeaturesBuilt  what the module says it was built with (its target_features custom section)
     simdOps      0xFD-prefixed instructions found by walking the code section: SIMD, relaxed SIMD, and relaxed SIMD's
                  fused multiply-add, none of which a core may contain (test-hybrid-lint.cjs requires 0)
     rustc, cargo, profile, imports (none), exports, files

   NOBODY'S OWN FLAGS REACH A CORE (HYBRID §3.2, HY-16). +simd128 or +relaxed-simd would bring lane-dependent min and
   max and fused multiply-add, which are not the twin's arithmetic; a target-cpu could switch them on too. So the build
   sets CARGO_ENCODED_RUSTFLAGS to the empty string (cargo's highest-precedence source of rustflags; empty means none,
   and it then reads no RUSTFLAGS, no target.<triple>.rustflags and no build.rustflags from any config file), passes
   build.rustflags and the target's rustflags as [] on the command line besides, sets RUSTC_WRAPPER and
   RUSTC_WORKSPACE_WRAPPER empty (which overrides a configured wrapper), deletes every CARGO_PROFILE_* and
   CARGO_TARGET_*_RUSTFLAGS from the environment, and pins the release profile on the command line. The features are
   then read from the module itself, not believed. test-hybrid-lint.cjs builds a copy under a hostile
   .cargo/config.toml and requires no SIMD instruction and the same bytes. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const ROOT=path.join(__dirname,'..'),TARGET='wasm32-unknown-unknown';
const PROFILE={'opt-level':'3','lto':'"fat"','codegen-units':'1','panic':'"abort"','debug':'false','debug-assertions':'false','overflow-checks':'false'};

function rustDir(root){return path.join(root||ROOT,'rust');}
/* Where the game's files are: game/ in the project; a flat copy (the tests build one in a temporary folder) holds them
   at its top. The twins and the products are the game's; the Rust is the project's. */
function webDir(root){root=root||ROOT;const g=path.join(root,'game');return fs.existsSync(path.join(g,'index.html'))?g:root;}
function crates(root){
 const R=rustDir(root);
 return fs.readdirSync(R,{withFileTypes:true}).filter(d=>d.isDirectory()&&fs.existsSync(path.join(R,d.name,'Cargo.toml'))).map(d=>d.name).sort();
}
function toml(name,root){return fs.readFileSync(path.join(rustDir(root),name,'Cargo.toml'),'utf8');}
function isCore(name,root){return /crate-type\s*=\s*\[[^\]]*"cdylib"/.test(toml(name,root));}
/* [package.metadata.cinder]: twin = [...], prefix = "..." */
function metadata(name,root){
 const t=toml(name,root),m=/\[package\.metadata\.cinder\]([\s\S]*?)(?=\n\[|$)/.exec(t);
 const out={twin:[],prefix:null};
 if(!m)return out;
 const tw=/twin\s*=\s*\[([^\]]*)\]/.exec(m[1]);if(tw)out.twin=[...tw[1].matchAll(/"([^"]+)"/g)].map(x=>x[1]);
 const pf=/prefix\s*=\s*"([^"]*)"/.exec(m[1]);if(pf)out.prefix=pf[1];
 return out;
}
/* The crate and every crate it names by path, transitively. */
function closure(name,root,seen=new Set()){
 if(seen.has(name))return seen;seen.add(name);
 const R=rustDir(root);
 for(const [,p] of toml(name,root).matchAll(/path\s*=\s*"([^"]+)"/g))closure(path.basename(path.resolve(R,name,p)),root,seen);
 return seen;
}
function walk(dir,out){
 if(!fs.existsSync(dir))return out;
 for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())walk(p,out);else if(/\.rs$/.test(e.name))out.push(p);}
 return out;
}
/* sha-256 over files (paths relative to root), each with its path, line endings made LF, in sorted order. */
function hashFiles(root,rel){
 const h=crypto.createHash('sha256');
 for(const r of [...rel].sort()){h.update(r+'\n');h.update(fs.readFileSync(path.join(root,r),'utf8').replace(/\r\n/g,'\n'));h.update('\n\0');}
 return h.digest('hex');
}
function sourceHash(name,root){
 root=root||ROOT;const R=rustDir(root);
 const files=[path.join(R,'Cargo.toml')];
 if(fs.existsSync(path.join(R,'Cargo.lock')))files.push(path.join(R,'Cargo.lock'));
 for(const c of [...closure(name,root)].sort()){files.push(path.join(R,c,'Cargo.toml'));walk(path.join(R,c,'src'),files);}
 const rel=files.map(f=>path.relative(root,f).split(path.sep).join('/')).sort();
 return{hash:hashFiles(root,rel),files:rel};
}
function twinHash(name,root){
 root=root||ROOT;
 const rel=metadata(name,root).twin.slice().sort();
 for(const r of rel)if(!fs.existsSync(path.join(webDir(root),r)))throw new Error(name+': its twin file '+r+' is missing');
 return{hash:rel.length?hashFiles(webDir(root),rel):null,files:rel};
}

/* ---- reading a module ------------------------------------------------------------------------------------------
   The target_features custom section ('+', '-' or '=' then a name, per feature), and a walk of the code section:
   every instruction decoded with its immediates (so a 0xFD byte inside an immediate is never miscounted), counting the
   0xFD-prefixed ones. An opcode it does not know stops the build: better than a count that might be wrong. */
function reader(u8,pos){
 const r={pos,u8,
  byte(){if(r.pos>=u8.length)throw new Error('wasm: read past the end');return u8[r.pos++];},
  u32(){let x=0,s=0,b;do{b=r.byte();x+=(b&0x7f)*Math.pow(2,s);s+=7;}while(b&0x80);return x;},
  s(){let b;do{b=r.byte();}while(b&0x80);},   // a signed LEB, skipped
  skip(n){r.pos+=n;if(r.pos>u8.length)throw new Error('wasm: read past the end');},
  name(){const n=r.u32();const s=Buffer.from(u8.subarray(r.pos,r.pos+n)).toString('utf8');r.skip(n);return s;}};
 return r;
}
function sections(u8){
 if(u8[0]!==0||u8[1]!==0x61||u8[2]!==0x73||u8[3]!==0x6d)throw new Error('not a WebAssembly module');
 const r=reader(u8,8),out=[];
 while(r.pos<u8.length){const id=r.byte(),size=r.u32(),start=r.pos;out.push({id,start,end:start+size});r.skip(size);}
 return out;
}
const VALTYPES=new Set([0x7f,0x7e,0x7d,0x7c,0x7b,0x70,0x6f]);
function blocktype(r){const b=r.u8[r.pos];if(b===0x40||VALTYPES.has(b)){r.pos++;return;}r.s();}
function memarg(r){const a=r.u32();if(a&0x40)r.u32();r.u32();}
function walkCode(u8){
 const counts={instructions:0,simd:0,atomics:0};
 const code=sections(u8).find(s=>s.id===10);if(!code)return counts;
 const r=reader(u8,code.start);
 const nf=r.u32();
 for(let f=0;f<nf;f++){
  const size=r.u32(),end=r.pos+size;
  const nl=r.u32();for(let i=0;i<nl;i++){r.u32();r.byte();}
  while(r.pos<end){
   const op=r.byte();counts.instructions++;
   if(op===0x02||op===0x03||op===0x04||op===0x06)blocktype(r);                 // block loop if try
   else if(op===0x0c||op===0x0d||op===0x09||op===0x18)r.u32();                 // br br_if rethrow delegate
   else if(op===0x0e){const n=r.u32();for(let i=0;i<=n;i++)r.u32();}           // br_table
   else if(op===0x10||op===0x12||op===0x08||op===0x07||op===0xd2)r.u32();      // call return_call throw catch ref.func
   else if(op===0x11||op===0x13){r.u32();r.u32();}                             // call_indirect return_call_indirect
   else if(op===0x1c){const n=r.u32();for(let i=0;i<n;i++)r.byte();}           // select t*
   else if(op>=0x20&&op<=0x26)r.u32();                                         // locals, globals, table.get/set
   else if(op>=0x28&&op<=0x3e)memarg(r);                                       // loads and stores
   else if(op===0x3f||op===0x40)r.u32();                                       // memory.size, memory.grow
   else if(op===0x41||op===0x42)r.s();                                         // i32.const, i64.const
   else if(op===0x43)r.skip(4);
   else if(op===0x44)r.skip(8);
   else if(op===0xd0)r.byte();                                                 // ref.null t
   else if(op===0xfc){const sub=r.u32();
    if(sub<=7){}else if(sub===8){r.u32();r.u32();}else if(sub===9)r.u32();else if(sub===10){r.u32();r.u32();}else if(sub===11)r.u32();
    else if(sub===12||sub===14){r.u32();r.u32();}else if(sub===13||sub===15||sub===16||sub===17)r.u32();
    else throw new Error('wasm: unknown 0xfc '+sub);}
   else if(op===0xfd){counts.simd++;const sub=r.u32();
    if(sub<=11||sub===92||sub===93)memarg(r);else if(sub===12||sub===13)r.skip(16);else if(sub>=21&&sub<=34)r.byte();
    else if(sub>=84&&sub<=91){memarg(r);r.byte();}}
   else if(op===0xfe){counts.atomics++;const sub=r.u32();if(sub===3)r.byte();else memarg(r);}
   else if(op===0x00||op===0x01||op===0x05||op===0x0b||op===0x0f||op===0x19||op===0x1a||op===0x1b||op===0xd1||(op>=0x45&&op<=0xc4)){}
   else throw new Error('wasm: an opcode the walk does not know: 0x'+op.toString(16)+' at '+(r.pos-1));
  }
  if(r.pos!==end)throw new Error('wasm: a function body did not end where its size said');
 }
 return counts;
}
function featuresBuilt(u8){
 const mod=new WebAssembly.Module(u8),secs=WebAssembly.Module.customSections(mod,'target_features');
 if(!secs.length)return null;
 const r=reader(new Uint8Array(secs[0]),0),n=r.u32(),out=[];
 for(let i=0;i<n;i++){const pre=String.fromCharCode(r.byte()),name=r.name();out.push(pre+name);}
 return out.sort();
}
function readModule(bytes){
 const u8=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);
 const code=walkCode(u8);
 return{simdOps:code.simd,atomicOps:code.atomics,instructions:code.instructions,targetFeaturesBuilt:featuresBuilt(u8)};
}

/* ---- the build ---------------------------------------------------------------------------------------------- */
function neutralEnv(base){
 const env={...(base||process.env)};
 for(const k of Object.keys(env)){
  if(/^CARGO_PROFILE_/i.test(k)||/^CARGO_TARGET_.*_RUSTFLAGS$/i.test(k)||/^(RUSTFLAGS|CARGO_BUILD_RUSTFLAGS|CARGO_BUILD_TARGET|CARGO_BUILD_TARGET_DIR|CARGO_TARGET_DIR|RUSTDOCFLAGS)$/i.test(k))delete env[k];
 }
 env.CARGO_ENCODED_RUSTFLAGS='';env.RUSTC_WRAPPER='';env.RUSTC_WORKSPACE_WRAPPER='';
 return env;
}
function cargoArgs(name){
 const a=['build','--release','--target',TARGET,'--offline','-p',name,
  '--config','build.rustflags=[]','--config','target.'+TARGET+'.rustflags=[]'];
 for(const [k,v] of Object.entries(PROFILE))a.push('--config','profile.release.'+k+'='+v);
 return a;
}
/* build(name, {root, out, plain}): root is the project (rust/ under it), out the folder for the products (default
   root/wasm); plain:true runs cargo without the neutralising (the lint's control, never for a real build). */
function build(name,opts){
 opts=opts||{};
 const root=opts.root||ROOT,R=rustDir(root),out=opts.out||path.join(webDir(root),'wasm');
 const t0=Date.now();
 const env=opts.plain?{...process.env}:neutralEnv(process.env);
 env.CARGO_TARGET_DIR=path.join(R,'target');
 const args=opts.plain?['build','--release','--target',TARGET,'--offline','-p',name]:cargoArgs(name);
 execFileSync('cargo',args,{cwd:R,env,stdio:['ignore',opts.quiet?'ignore':'inherit',opts.quiet?'pipe':'inherit']});
 const bytes=fs.readFileSync(path.join(R,'target',TARGET,'release',name+'.wasm'));
 const meta=metadata(name,root);
 const mod=new WebAssembly.Module(bytes);
 const exports=WebAssembly.Module.exports(mod).map(e=>e.name).sort(),imports=WebAssembly.Module.imports(mod).map(i=>i.module+'.'+i.name);
 const prefix=meta.prefix||((exports.find(e=>/_schema_hash$/.test(e))||'').replace(/schema_hash$/,''));
 let schemaHash=null,version=null;
 if(!imports.length&&prefix){
  const ex=new WebAssembly.Instance(mod,{}).exports;
  if(typeof ex[prefix+'schema_hash']==='function')schemaHash=ex[prefix+'schema_hash']()>>>0;
  if(typeof ex[prefix+'version']==='function')version=ex[prefix+'version']()>>>0;
 }
 let targetFeatures=[];
 try{targetFeatures=execFileSync('rustc',['--print','cfg','--target',TARGET],{encoding:'utf8',env}).split(/\r?\n/).map(l=>(l.match(/^target_feature="([^"]+)"/)||[])[1]).filter(Boolean).sort();}catch(e){targetFeatures=['?'];}
 let rustc='?',cargo='?';
 try{rustc=execFileSync('rustc',['--version'],{encoding:'utf8',env}).trim();}catch(e){}
 try{cargo=execFileSync('cargo',['--version'],{encoding:'utf8',env}).trim();}catch(e){}
 const src=sourceHash(name,root),tw=twinHash(name,root),mm=readModule(bytes);
 const manifest={core:name,prefix,sourceHash:src.hash,twinHash:tw.hash,twinFiles:tw.files,version,schemaHash,
  wasmSha256:crypto.createHash('sha256').update(bytes).digest('hex'),bytes:bytes.length,target:TARGET,
  targetFeatures,targetFeaturesBuilt:mm.targetFeaturesBuilt,simdOps:mm.simdOps,atomicOps:mm.atomicOps,rustc,cargo,
  profile:'release ('+Object.entries(PROFILE).map(([k,v])=>k+' '+v.replace(/"/g,'')).join(', ')+'), rustflags none',
  imports,exports,files:src.files};
 fs.mkdirSync(out,{recursive:true});
 fs.writeFileSync(path.join(out,name+'.wasm'),bytes);
 fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(manifest,null,1)+'\n');
 /* The same bytes as a script, for a page opened from a file (a file: page cannot fetch): wasm-core.js adds it to the
    page only then, and checks its sha-256 like the fetched bytes'. About 4/3 of the .wasm. LF, always
    (.gitattributes), and a manifest of its own so that the page needs nothing else. */
 fs.writeFileSync(path.join(out,name+'.embed.js'),'/* '+name+'.wasm as base64, written by build-wasm.cjs: do not edit (HYBRID.md §3.3) */\n'+
  '(function(g){(g.CinderWasmEmbedded=g.CinderWasmEmbedded||{})['+JSON.stringify(name)+']='+JSON.stringify({manifest,b64:bytes.toString('base64')})+
  ';})(typeof self!==\'undefined\'?self:globalThis);\n');
 return Object.assign(manifest,{builtMs:Date.now()-t0});
}
/* The embed's manifest and bytes, read back as data (test-hybrid-stale.cjs compares them with the files). */
function readEmbed(file){
 const t=fs.readFileSync(file,'utf8'),m=/\]=(\{[\s\S]*\});\}\)\(/.exec(t);
 if(!m)throw new Error(file+': not an embed written by build-wasm.cjs');
 const o=JSON.parse(m[1]);return{manifest:o.manifest,bytes:Buffer.from(o.b64,'base64')};
}
if(require.main===module){
 const want=process.argv.slice(2);
 const cores=want.length?want:crates().filter(c=>isCore(c));
 for(const c of cores){
  const m=build(c);
  console.log(JSON.stringify({core:m.core,bytes:m.bytes,version:m.version,schemaHash:m.schemaHash,simdOps:m.simdOps,imports:m.imports,
   sourceHash:m.sourceHash.slice(0,16),twinHash:m.twinHash&&m.twinHash.slice(0,16),wasmSha256:m.wasmSha256.slice(0,16),ms:m.builtMs}));
 }
}
module.exports={ROOT,TARGET,webDir,crates,isCore,metadata,closure,sourceHash,twinHash,hashFiles,readModule,walkCode,featuresBuilt,build,readEmbed,neutralEnv,cargoArgs};
