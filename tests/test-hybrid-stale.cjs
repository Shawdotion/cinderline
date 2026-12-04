/* Hybrid H0 — stale cores (HYBRID.md §3.2, HY-15): a .wasm in the project is the build of the sources beside it, and of
   the twin it translates, or this fails.

   For every core under rust/ (a crate whose Cargo.toml says cdylib):
   - wasm/<core>.json exists and parses; its sourceHash is the hash of the Rust sources now (the crate, the crates it
     names by path, the workspace's Cargo.toml and Cargo.lock; line endings made LF) — else "STALE — run node
     build-wasm.cjs";
   - its twinHash is the hash of the twin and schema files now ([package.metadata.cinder] twin) — else "twin changed
     since the core was built: port and rebuild" (rule 2 puts every model change in the twin first, so this is the
     staleness most likely to happen);
   - the .wasm's sha-256 is the manifest's; the embed, decoded from its base64, is the same bytes, and the manifest it
     carries, parsed, is the same manifest (never compared as raw text, so line endings cannot fail it);
   - the core answers <prefix>schema_hash with its twin's schema and <prefix>version with its twin's REV, as the
     manifest says;
   - .gitattributes keeps the .wasm binary and the manifests and embeds LF.
   And the check is checked, on a copy: CRLF line endings change neither hash; a changed line in a path dependency
   changes the source hash, and a changed line in the twin the twin hash.

   Shape, not golden numbers; under a second. node tests/test-hybrid-stale.cjs (fails: node scripts/build-wasm.cjs, then commit the
   .wasm, .json and .embed.js with the sources). */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto');
const B=require('../scripts/build-wasm.cjs');
const ROOT=GAME;
const tests=[];let n=0,failed=0;
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const cores=B.crates().filter(c=>B.isCore(c));
const manifest=c=>JSON.parse(fs.readFileSync(path.join(ROOT,'wasm',c+'.json'),'utf8'));
/* The twin's REV and schema, from whichever of its files exports them. */
function twinFacts(c){
 for(const f of B.metadata(c).twin){const m=require(path.join(ROOT,f));if(m&&typeof m.REV==='number'&&typeof m.SCHEMA==='string')return{rev:m.REV,schema:m.SCHEMA,file:f};}
 return null;
}
const fnv=s=>{let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0;}return h>>>0;};

test('There is a core, and each names its twin',()=>{
 assert.ok(cores.length>0,'no cores under rust/');
 for(const c of cores){const t=B.metadata(c);assert.ok(t.twin.length>0,c+': no [package.metadata.cinder] twin');assert.ok(t.prefix,c+': no prefix');}
 console.log('  cores: '+cores.join(', '));
});
for(const c of cores){
 test(c+': built from the sources as they are now',()=>{
  const m=manifest(c),now=B.sourceHash(c);
  assert.equal(now.hash,m.sourceHash,c+': STALE — its Rust sources changed since wasm/'+c+'.wasm was built; run node scripts/build-wasm.cjs');
  assert.deepEqual(m.files,now.files,c+': the manifest lists other files than the sources');
 });
 test(c+': built against the twin as it is now',()=>{
  const m=manifest(c),now=B.twinHash(c);
  assert.equal(now.hash,m.twinHash,c+': twin changed since the core was built: port and rebuild ('+now.files.join(', ')+')');
  assert.deepEqual(m.twinFiles,now.files);
 });
 test(c+': the .wasm, its embed and its manifest are one build',()=>{
  const m=manifest(c),bytes=fs.readFileSync(path.join(ROOT,'wasm',c+'.wasm'));
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),m.wasmSha256,c+': wasm/'+c+'.wasm is not the file its manifest names; run node scripts/build-wasm.cjs');
  assert.equal(bytes.length,m.bytes);
  const e=B.readEmbed(path.join(ROOT,'wasm',c+'.embed.js'));
  assert.ok(Buffer.compare(e.bytes,bytes)===0,c+': the embed\'s bytes are not the .wasm\'s');
  assert.deepEqual(e.manifest,m,c+': the embed carries another manifest');
 });
 test(c+': the core is its twin\'s schema and revision',()=>{
  const m=manifest(c),t=twinFacts(c);
  assert.ok(t,c+': no twin file exports REV and SCHEMA');
  const ex=new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(path.join(ROOT,'wasm',c+'.wasm'))),{}).exports;
  assert.equal(ex[m.prefix+'schema_hash']()>>>0,fnv(t.schema),c+': built against another schema than '+t.file);
  assert.equal(m.schemaHash,fnv(t.schema));
  assert.equal(ex[m.prefix+'version']()>>>0,t.rev,c+': the core\'s version is not '+t.file+'\'s REV');
  assert.equal(m.version,t.rev);
  console.log('  '+c+': fresh, '+m.bytes+' bytes, schema '+m.schemaHash+', version '+m.version+', '+m.rustc);
 });
}
test('.gitattributes keeps the cores binary and their manifests and embeds LF',()=>{
 const g=fs.readFileSync(path.join(ROOT,'../.gitattributes'),'utf8');
 assert.match(g,/^\*\.wasm\s+binary\s*$/m);
 assert.match(g,/^game\/wasm\/\*\.embed\.js\s+.*eol=lf/m);
 assert.match(g,/^game\/wasm\/\*\.json\s+.*eol=lf/m);
});
test('The check checked: CRLF does not make a core stale; a changed line does, in a dependency or in the twin',()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'cinder-stale-'));
 try{
  const copy=(s,d)=>{fs.mkdirSync(d,{recursive:true});for(const e of fs.readdirSync(s,{withFileTypes:true})){if(e.name==='target')continue;const a=path.join(s,e.name),b=path.join(d,e.name);if(e.isDirectory())copy(a,b);else fs.copyFileSync(a,b);}};
  copy(path.join(ROOT,'../rust'),path.join(tmp,'rust'));
  for(const c of cores)for(const f of B.metadata(c).twin)fs.copyFileSync(path.join(ROOT,f),path.join(tmp,f));
  const c=cores[0];
  const s0=B.sourceHash(c,tmp).hash,t0=B.twinHash(c,tmp).hash;
  assert.equal(s0,B.sourceHash(c).hash,'the copy hashes as the original');
  assert.equal(t0,B.twinHash(c).hash);
  const kit=path.join(tmp,'rust','dmath','src','lib.rs'),tw=path.join(tmp,B.metadata(c).twin[0]);
  const crlf=f=>fs.writeFileSync(f,fs.readFileSync(f,'utf8').replace(/\r?\n/g,'\r\n'));
  crlf(kit);crlf(tw);
  assert.equal(B.sourceHash(c,tmp).hash,s0,'CRLF line endings must not make a core stale');
  assert.equal(B.twinHash(c,tmp).hash,t0,'CRLF line endings must not make a twin stale');
  fs.appendFileSync(kit,'// a change in a path dependency\r\n');
  assert.notEqual(B.sourceHash(c,tmp).hash,s0,'a change in a dependency must make the core stale');
  fs.appendFileSync(tw,'/* a model change in the twin, not yet ported */\r\n');
  assert.notEqual(B.twinHash(c,tmp).hash,t0,'a change in the twin must make the core stale');
 }finally{fs.rmSync(tmp,{recursive:true,force:true});}
});

const t0=Date.now();
for(const [name,f] of tests){try{f();console.log('PASS '+name);n++;}catch(e){failed++;console.log('FAIL '+name+'\n     '+String(e.message||e).split('\n')[0]);}}
console.log(failed?failed+' hybrid stale checks failed':n+' hybrid stale checks passed in '+((Date.now()-t0)/1000).toFixed(1)+' s');
process.exitCode=failed?1:0;
