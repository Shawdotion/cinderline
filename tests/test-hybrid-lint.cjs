/* Hybrid H0 — the arithmetic rules, read in the sources and in the built modules (HYBRID.md §5.4, §3.2, §4.2).

   A core and its twin give the same bits only if both compute with what IEEE 754 and the kit make exact. So:
   - a TWIN (the files a core's Cargo.toml lists as its twin) may use of Math only abs, ceil, floor, trunc, sign, imul,
     min, max, sqrt, fround, clz32 (and PI): every exp, log, pow, trigonometric function and hypot goes through the kit
     (dmath.js); no Math.random, Date or performance.now; and no |0, >>0 or >>>0 except on Math.imul's result (on a
     float they wrap where Rust's casts saturate: floor or trunc a clamped value instead);
   - a CORE (rust/<core>/src, and zrow, whose macro becomes part of every core) may not call f64's transcendentals,
     mul_add, signum (+0 gives 1), round (ties away from zero, JavaScript's go up), rem_euclid or rem, nor f64's min
     and max (not JavaScript's on -0 and NaN; the kit's jmin and jmax are) — .min and .max only on an integer literal;
     no % with a float operand (wasm32 has no f64 remainder: it calls libm's fmod); and every cast of a float to an
     integer is of .floor() or .trunc() (of a value clamped first: review checks that part);
   - a core's PHASE MODULE (src/phases.rs) allocates nothing: no push, reserve, extend, Vec::new, vec!, Box::new,
     format!, collect, resize or insert (HYBRID §4.2: scratch is reserved at bind);
   - every BUILT MODULE was built without simd128 or relaxed-simd (rustc's defaults and the module's own
     target_features), has no 0xFD-prefixed instruction in its code section (counted again here from the bytes, not
     taken from the manifest), no atomics, and imports nothing;
   - the lint is tried on hostile snippets, each of which it must flag, and on clean ones it must pass;
   - the HOSTILE-CONFIG BUILD (§3.2): a copy of the workspace under a .cargo/config.toml asking for
     +simd128,+relaxed-simd (in [build] and for the target) is built through build-wasm.cjs and must come out with no
     SIMD instruction and the same bytes as the committed core; built plainly with cargo under the same config, it
     must differ, which shows the config was hostile enough for the first build to mean something.

   About 10-30 s (two release builds of the copy). node tests/test-hybrid-lint.cjs, through the slot lock. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const B=require('../scripts/build-wasm.cjs');
const ROOT=GAME;
const tests=[];let n=0,failed=0;
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const cores=B.crates().filter(c=>B.isCore(c));

/* ---- the lint ---- */
const stripRust=s=>s.replace(/\/\*[\s\S]*?\*\//g,m=>m.replace(/[^\n]/g,' ')).replace(/\/\/[^\n]*/g,'').replace(/"(?:[^"\\\n]|\\.)*"/g,'""');
const stripJs=s=>s.replace(/\/\*[\s\S]*?\*\//g,m=>m.replace(/[^\n]/g,' ')).replace(/\/\/[^\n]*/g,'').replace(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g,'""');
/* The expression just before index i (an identifier chain with calls and indexing, or a parenthesised group). */
function operandBefore(src,i){
 let k=i-1;while(k>=0&&/\s/.test(src[k]))k--;
 const end=k+1;
 while(k>=0){
  const ch=src[k];
  if(ch===')'||ch===']'){const open=ch===')'?'(':'[';let depth=0;for(;k>=0;k--){if(src[k]===ch)depth++;else if(src[k]===open){depth--;if(depth===0)break;}}k--;continue;}
  if(/[\w.:]/.test(ch)){k--;continue;}
  break;
 }
 return src.slice(k+1,end).trim();
}
function operandAfter(src,i){
 let k=i;while(k<src.length&&/\s/.test(src[k]))k++;
 const start=k;
 while(k<src.length){
  const ch=src[k];
  if(ch==='('||ch==='['){const close=ch==='('?')':']';let depth=0;for(;k<src.length;k++){if(src[k]===ch)depth++;else if(src[k]===close){depth--;if(depth===0)break;}}k++;continue;}
  if(/[\w.:]/.test(ch)){k++;continue;}
  break;
 }
 return src.slice(start,k).trim();
}
/* Which names are floats, by scope: a function's own (its f32/f64 parameters, lets typed so or made from a float
   literal or an `as f64`), and fields (a struct's or the store's f32/f64 columns, met as `.name`). */
const TYPED=/\b([A-Za-z_]\w*)\s*:\s*(?:&\s*(?:'static\s+)?(?:mut\s+)?)?(?:\[\s*|Vec<\s*)?f(?:32|64)\b/g;
const FLOATLET=/\blet\s+(?:mut\s+)?([A-Za-z_]\w*)\s*=\s*[^;]*?(?:\b\d+\.\d*|\bas\s+f(?:32|64)\b|\bf64::|\bf32::)[^;]*;/g;
function scopes(src){
 const fns=[];
 for(const m of src.matchAll(/\bfn\s+[A-Za-z_]\w*\s*(?:<[^>]*>)?\s*\(/g)){
  let k=m.index+m[0].length-1,depth=0;for(;k<src.length;k++){if(src[k]==='(')depth++;else if(src[k]===')'){depth--;if(depth===0)break;}}
  const params=src.slice(m.index,k+1);
  let b=src.indexOf('{',k);if(b<0)continue;const semi=src.indexOf(';',k);if(semi>=0&&semi<b)continue;
  let e=b;depth=0;for(;e<src.length;e++){if(src[e]==='{')depth++;else if(src[e]==='}'){depth--;if(depth===0)break;}}
  const body=src.slice(b,e+1),names=new Set();
  for(const t of params.matchAll(TYPED))names.add(t[1]);
  for(const t of body.matchAll(TYPED))names.add(t[1]);
  for(const t of body.matchAll(FLOATLET))names.add(t[1]);
  fns.push({start:m.index,end:e,names});
 }
 let outside=src;for(const f of fns.slice().sort((a,b)=>b.start-a.start))outside=outside.slice(0,f.start)+' '.repeat(f.end-f.start+1)+outside.slice(f.end+1);
 const fields=new Set();for(const t of outside.matchAll(TYPED))fields.add(t[1]);
 return{fields,at(i){let best=null;for(const f of fns)if(i>=f.start&&i<=f.end&&(!best||f.start>best.start))best=f;return best?best.names:new Set();}};
}
const FLOATLIT=/\b\d+\.\d*(?:e[+-]?\d+)?\b|\b\d+e[+-]?\d+\b|\bf(?:32|64)::|\bas\s+f(?:32|64)\b/;
function isFloaty(expr,locals,fields){
 if(FLOATLIT.test(expr))return true;
 for(const m of expr.matchAll(/(\.?)([A-Za-z_]\w*)/g))if(m[1]?fields.has(m[2]):locals.has(m[2]))return true;
 return false;
}
const RUST_BAD=/\.(exp|exp2|ln|log|log2|log10|powf|powi|sin|cos|tan|sin_cos|asin|acos|atan|atan2|hypot|cbrt|exp_m1|ln_1p|sinh|cosh|tanh|asinh|acosh|atanh|mul_add|to_degrees|to_radians|signum|round|round_ties_even|rem_euclid|div_euclid|rem|abs_sub|copysign|clamp)\(|\bf(?:32|64)::(min|max|exp|ln|log10|sin|cos|powf|hypot|atan2)\b|\.(min|max)\((?!\s*\d+(?:usize|u32|i32|u64|i64|u16|u8)?\s*\))/g;
/* crateFields: the float fields of the whole crate (a phase module reads the store's columns, declared in lib.rs). */
function lintRust(text,crateFields){
 const src=stripRust(text),sc=scopes(src),hits=[];
 if(crateFields)for(const x of crateFields)sc.fields.add(x);
 const line=i=>src.slice(0,i).split('\n').length;
 for(const m of src.matchAll(RUST_BAD))hits.push(line(m.index)+': '+m[0]);
 for(const m of src.matchAll(/%=?/g)){
  const l=operandBefore(src,m.index),r=operandAfter(src,m.index+m[0].length),loc=sc.at(m.index);
  if(!l||!r||isFloaty(l,loc,sc.fields)||isFloaty(r,loc,sc.fields))hits.push(line(m.index)+': % with a float operand, or not plainly integer ('+l+' % '+r+')');
 }
 for(const m of src.matchAll(/\bas\s+(i8|i16|i32|i64|i128|isize|u8|u16|u32|u64|u128|usize)\b/g)){
  const o=operandBefore(src,m.index);
  if(/\.(floor|trunc)\(\)$/.test(o))continue;
  if(isFloaty(o,sc.at(m.index),sc.fields))hits.push(line(m.index)+': a float cast to '+m[1]+' without .floor() or .trunc() ('+o+')');
 }
 return hits;
}
const ALLOC=/\.push\(|\.reserve(?:_exact)?\(|\.extend(?:_from_slice)?\(|\bVec::(?:new|with_capacity)\b|\bvec!\s*\[|\bBox::new\b|\bformat!|\.to_string\(|\.collect\(|\bString::|\.resize\(|\.insert\(|\.to_vec\(/g;
function lintPhases(text){
 const src=stripRust(text),hits=[];
 for(const m of src.matchAll(ALLOC))hits.push(src.slice(0,m.index).split('\n').length+': '+m[0]+' (a phase allocates nothing)');
 return hits;
}
const MATH_OK=new Set(['abs','ceil','floor','trunc','sign','imul','min','max','sqrt','fround','clz32','PI']);
function lintTwin(text){
 const src=stripJs(text),hits=[];
 const line=i=>src.slice(0,i).split('\n').length;
 for(const m of src.matchAll(/\bMath\.([A-Za-z0-9_]+)/g))if(!MATH_OK.has(m[1]))hits.push(line(m.index)+': Math.'+m[1]+' (use the kit, dmath.js)');
 for(const m of src.matchAll(/\bDate\b|\bperformance\.now\b/g))hits.push(line(m.index)+': '+m[0]+' (nothing of the clock in a twin)');
 for(const m of src.matchAll(/((?<!\|)\|\s*0|>>>?\s*0)(?![\w.])/g)){
  const o=operandBefore(src,m.index);
  if(!/^Math\.imul\(/.test(o))hits.push(line(m.index)+': '+m[0].replace(/\s/g,'')+' on '+(o||'?')+' (only on Math.imul\'s result; floor or trunc a clamped value instead)');
 }
 return hits;
}

/* ---- the sources ---- */
for(const c of cores){
 const meta=B.metadata(c);
 for(const f of meta.twin)test(c+': its twin '+f+' computes only with exact Math and the kit',()=>{
  const hits=lintTwin(fs.readFileSync(path.join(ROOT,f),'utf8'));
  assert.deepEqual(hits,[],f+': '+hits.join('; '));
 });
}
const rustCrates=B.crates().filter(c=>c!=='dmath');
for(const c of rustCrates){
 const dir=path.join(ROOT,'../rust',c,'src');
 const files=fs.readdirSync(dir,{recursive:true}).filter(f=>/\.rs$/.test(f)).map(f=>String(f).split(path.sep).join('/'));
 const fields=new Set();for(const f of files)for(const x of scopes(stripRust(fs.readFileSync(path.join(dir,f),'utf8'))).fields)fields.add(x);
 for(const f of files)test('rust/'+c+'/src/'+f+': + - * / sqrt, the kit, and nothing else',()=>{
  const hits=lintRust(fs.readFileSync(path.join(dir,f),'utf8'),fields);
  assert.deepEqual(hits,[],'rust/'+c+'/src/'+f+' computes outside the rules: '+hits.join('; '));
 });
 if(B.isCore(c))test('rust/'+c+': its phases are in src/phases.rs, and allocate nothing',()=>{
  const ph=files.filter(f=>/(^|\/)phases(\.rs$|\/)/.test(f));
  assert.ok(ph.length>0,c+': no phase module (src/phases.rs): the lint cannot tell its phases from its binding');
  for(const f of ph){const hits=lintPhases(fs.readFileSync(path.join(dir,f),'utf8'));assert.deepEqual(hits,[],'rust/'+c+'/src/'+f+': '+hits.join('; '));}
 });
}
/* ---- the built modules ---- */
for(const c of cores)test(c+': built without SIMD (by rustc\'s account, by its own, and by its code), no atomics, no imports',()=>{
 const m=JSON.parse(fs.readFileSync(path.join(ROOT,'wasm',c+'.json'),'utf8'));
 for(const bad of ['simd128','relaxed-simd']){
  assert.ok(!m.targetFeatures.includes(bad),c+': rustc\'s defaults include '+bad);
  assert.ok(Array.isArray(m.targetFeaturesBuilt)&&!m.targetFeaturesBuilt.some(f=>f.slice(1)===bad&&f[0]!=='-'),c+': built with '+bad);
 }
 const mm=B.readModule(fs.readFileSync(path.join(ROOT,'wasm',c+'.wasm')));
 assert.equal(mm.simdOps,0,c+': '+mm.simdOps+' SIMD instructions in the code');
 assert.equal(mm.atomicOps,0);
 assert.equal(m.simdOps,0);
 assert.deepEqual(m.imports,[],c+': a core imports nothing from the host');
 assert.ok(mm.instructions>1000,'the walk read the code ('+mm.instructions+' instructions)');
 console.log('  '+c+': '+mm.instructions+' instructions walked, none SIMD; built with '+m.targetFeaturesBuilt.join(' '));
});
/* ---- the lint, tried ---- */
test('The lint flags what breaks the rules, and passes what keeps them',()=>{
 const bad={
  'a float %':'fn f(x: f64) -> f64 { x % 2.0 }',
  'a float column %':'fn f(&mut self, i: usize, k: usize) -> f64 { self.z.x[i] % (k as f64) }',
  'a float column cast':'struct Z { x: &\'static mut [f64] } fn f(z: &Z, i: usize) -> usize { z.x[i] as usize }',
  'a float parameter cast':'fn f(a: f64, i: u32) -> u32 { i + a as u32 }',
  'rem_euclid':'fn f(a: f64) -> f64 { a.rem_euclid(2.0) }',
  'signum':'fn f(a: f64) -> f64 { a.signum() }',
  'round':'fn f(a: f64) -> f64 { a.round() }',
  'f64 min':'fn f(a: f64, b: f64) -> f64 { a.min(b) }',
  'f64::max':'fn f(a: f64, b: f64) -> f64 { f64::max(a, b) }',
  'exp':'fn f(a: f64) -> f64 { a.exp() }',
  'mul_add':'fn f(a: f64) -> f64 { a.mul_add(2.0, 1.0) }',
  'a bare float cast':'fn f(v: f64) -> i32 { v as i32 }',
  'a sum cast':'fn f(v: f64) -> usize { (v * 2.0) as usize }',
 };
 for(const [k,s] of Object.entries(bad))assert.ok(lintRust(s).length>0,'the Rust lint missed: '+k);
 const good=['fn f(i: usize, n: usize) -> usize { (i + 1) % n }','fn f(v: f64, c: f64) -> i32 { (v / c).floor() as i32 }',
  'fn f(a: u32, b: u32) -> u32 { a.min(5) + b }','fn f(n: u32) -> usize { n as usize }','fn f(i: usize) -> f64 { i as f64 }',
  'fn f(x: f64) -> usize { clamp(x, 0.0, 9.0).trunc() as usize }',
  'fn g(b: f64) -> f64 { b } fn f(b: u32) -> usize { b as usize }','struct Z { rb: Vec<u32>, gx: Vec<f64> } fn f(z: &Z, i: usize) -> usize { z.rb[i] as usize }'];
 for(const s of good)assert.deepEqual(lintRust(s),[],'the Rust lint flagged clean code: '+s);
 for(const s of ['let v=Vec::new();','v.push(1);','let s=format!("{}",1);','let b=Box::new(1);','let v=vec![0;4];'])
  assert.ok(lintPhases(s).length>0,'the phase lint missed: '+s);
 const tbad={'Math.exp':'const y=Math.exp(x);','Math.random':'const r=Math.random();','hypot':'const d=Math.hypot(a,b);',
  '|0 on a float':'const i=(x/c)|0;','>>>0 on a float':'const u=x>>>0;','the clock':'const t=Date.now();'};
 for(const [k,s] of Object.entries(tbad))assert.ok(lintTwin(s).length>0,'the twin lint missed: '+k);
 for(const s of ['const h=Math.imul(a,b)>>>0;','const n=a.n||0;','const k=(x||0)+1;','const i=Math.floor(Math.max(0,Math.min(9,x)));','const m=0x7f|0x80;','// Math.exp in a comment','const s="Math.exp";'])
  assert.deepEqual(lintTwin(s),[],'the twin lint flagged clean code: '+s);
});
/* ---- the hostile configuration ---- */
test('Somebody\'s .cargo/config.toml asking for SIMD changes nothing: the same bytes, no SIMD instruction',()=>{
 const c=cores[0],committed=JSON.parse(fs.readFileSync(path.join(ROOT,'wasm',c+'.json'),'utf8'));
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'cinder-hostile-'));
 try{
  const copy=(s,d)=>{fs.mkdirSync(d,{recursive:true});for(const e of fs.readdirSync(s,{withFileTypes:true})){if(e.name==='target')continue;const a=path.join(s,e.name),b=path.join(d,e.name);if(e.isDirectory())copy(a,b);else fs.copyFileSync(a,b);}};
  copy(path.join(ROOT,'../rust'),path.join(tmp,'rust'));
  for(const f of B.metadata(c).twin)fs.copyFileSync(path.join(ROOT,f),path.join(tmp,f));
  const flags='["-C", "target-feature=+simd128,+relaxed-simd"]';
  fs.mkdirSync(path.join(tmp,'rust','.cargo'),{recursive:true});
  fs.writeFileSync(path.join(tmp,'rust','.cargo','config.toml'),'[build]\nrustflags = '+flags+'\n\n[target.wasm32-unknown-unknown]\nrustflags = '+flags+'\n');
  const t0=Date.now();
  const m=B.build(c,{root:tmp,quiet:true});
  assert.equal(m.simdOps,0,'the hostile config reached the core: '+m.simdOps+' SIMD instructions');
  assert.ok(!(m.targetFeaturesBuilt||[]).some(f=>/^\+(simd128|relaxed-simd)$/.test(f)),'built with '+m.targetFeaturesBuilt.join(' '));
  assert.equal(m.wasmSha256,committed.wasmSha256,'the hostile config changed the core\'s bytes');
  const p=B.build(c,{root:tmp,out:path.join(tmp,'wasm-plain'),plain:true,quiet:true});
  assert.ok(p.simdOps>0||p.wasmSha256!==committed.wasmSha256,'built plainly under the hostile config the core was unchanged: the self-test would prove nothing');
  console.log('  neutralised: '+m.simdOps+' SIMD instructions, the committed bytes; plain cargo under the same config: '+p.simdOps+
   ' SIMD instructions, features '+(p.targetFeaturesBuilt||[]).filter(f=>/simd/.test(f)).join(' ')+' ('+((Date.now()-t0)/1000).toFixed(1)+' s)');
 }finally{fs.rmSync(tmp,{recursive:true,force:true});}
});

const t0=Date.now();
for(const [name,f] of tests){try{f();console.log('PASS '+name);n++;}catch(e){failed++;console.log('FAIL '+name+'\n     '+String(e.message||e).split('\n')[0]);}}
console.log(failed?failed+' hybrid lint checks failed':n+' hybrid lint checks passed in '+((Date.now()-t0)/1000).toFixed(1)+' s');
process.exitCode=failed?1:0;
