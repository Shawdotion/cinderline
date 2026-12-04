/* Hybrid H0 — the page's way in (HYBRID.md §3.3, §7.2), without a browser: the game's serve.cjs, and the loader and
   S.cores run as a page runs them, in a fresh context that has what a page has (fetch, WebAssembly, crypto.subtle,
   atob, location, a document) and no Node. Simulated here; confirmed in a browser at the integrator's page check.

   - serve.cjs sends a core as application/wasm and its manifest as application/json, with the isolation headers;
   - CinderWasm.load fetches the manifest and the .wasm from the page's own server, checks the sha-256 before it
     compiles, compiles streaming, and gives a core that answers with its twin's schema; a core of another version is
     refused (why: version); bytes that are not the manifest's are refused (sha-256); served as
     application/octet-stream it still loads, from the bytes, and says so; nothing to be had is null and the reason;
   - a page opened from a file takes the embed: already in the page, or added to the page by the loader itself;
   - S.cores in the page: registering a core starts its load and its kernel fuzz in idle slices; a battle begun at once
     runs on the twin, the next step boundary after the fuzz has passed hands it to the core, and the battle is the
     twin-only battle to the bit.

   A few seconds. node tests/test-hybrid-page.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const base=GAME+'/';
const Z=require('../game/hdemo-schema.js');
const tests=[];let n=0,failed=0;
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const EXPECT={prefix:Z.PREFIX,version:Z.REV,schemaHash:Z.HASH};
let server=null,origin=null;
async function serve(){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cinder-page-'));
 const port=4600+Math.floor(Math.random()*900);
 const p=spawn(process.execPath,[base+'../serve.cjs'],{env:{...process.env,PORT:String(port),CINDERLINE_SAVES:dir},stdio:['ignore','pipe','pipe']});
 const at=await new Promise((ok,no)=>{let out='';const t=setTimeout(()=>no(new Error('the server did not start')),8000);
  p.stdout.on('data',d=>{out+=d;const m=out.match(/127\.0\.0\.1:(\d+)/);if(m){clearTimeout(t);ok(+m[1]);}});});
 return{p,dir,origin:'http://127.0.0.1:'+at+'/'};
}
function page(protocol,o){
 o=o||{};
 const ctx={fetch:o.fetch||fetch,WebAssembly,crypto:globalThis.crypto,atob,Response,Headers,URL,console,setTimeout,clearTimeout,performance,
  location:{protocol,href:protocol+'//page/index.html'}};
 ctx.self=ctx;
 if(o.window){ctx.window=ctx;ctx.document=o.document||{};}else if(o.document)ctx.document=o.document;
 vm.createContext(ctx);
 const run=f=>vm.runInContext(fs.readFileSync(base+f,'utf8'),ctx,{filename:f});
 run('wasm-core.js');
 if(o.base)ctx.CinderWasm.setBase(o.base);
 for(const f of o.files||[])run(f);
 return{ctx,run};
}

test('serve.cjs sends a core as application/wasm, its manifest as application/json, with the isolation headers',async()=>{
 const w=await fetch(origin+'wasm/hdemo.wasm');
 assert.equal(w.status,200);assert.equal(w.headers.get('content-type'),'application/wasm');
 assert.equal(w.headers.get('cross-origin-opener-policy'),'same-origin');assert.equal(w.headers.get('cross-origin-embedder-policy'),'require-corp');
 await w.arrayBuffer();
 const j=await fetch(origin+'wasm/hdemo.json');assert.equal(j.headers.get('content-type'),'application/json');
 assert.equal((await j.json()).core,'hdemo');
 const s=await fetch(origin+'hybrid.js');assert.equal(s.headers.get('content-type'),'text/javascript');await s.text();
});
test('The page loads a core from its own server: sha-256 checked, compiled streaming, its twin\'s schema',async()=>{
 const {ctx}=page('http:',{base:origin+'wasm/'});
 const c=await ctx.CinderWasm.load('hdemo',EXPECT);
 assert.ok(c,'loaded: '+ctx.CinderWasm.why.hdemo);
 assert.equal(c.exports.hd_schema_hash()>>>0,Z.HASH);assert.equal(c.exports.hd_version(),Z.REV);
 assert.equal(ctx.CinderWasm.why['hdemo:note'],undefined,'compiled streaming, no note');
 assert.equal(typeof c.compiledMs,'number');
});
test('A core of another version, or bytes that are not the manifest\'s, are refused; null, and why',async()=>{
 const v=page('http:',{base:origin+'wasm/'}).ctx;
 assert.equal(await v.CinderWasm.load('hdemo',Object.assign({},EXPECT,{version:Z.REV+1})),null);
 assert.match(v.CinderWasm.why.hdemo,/^version/);
 const flip=async(u,o)=>{const r=await fetch(u,o);if(!/\.wasm$/.test(String(u)))return r;const b=new Uint8Array(await r.arrayBuffer());b[b.length-1]^=1;
  return new Response(b,{status:200,headers:{'content-type':'application/wasm'}});};
 const s=page('http:',{base:origin+'wasm/',fetch:flip}).ctx;
 assert.equal(await s.CinderWasm.load('hdemo',EXPECT),null);assert.match(s.CinderWasm.why.hdemo,/sha-256/);
 const m=page('http:',{base:origin+'nothing-here/'}).ctx;
 assert.equal(await m.CinderWasm.load('hdemo',EXPECT),null);assert.match(m.CinderWasm.why.hdemo,/no manifest|missing/);
 console.log('  why: '+v.CinderWasm.why.hdemo+' | '+s.CinderWasm.why.hdemo+' | '+m.CinderWasm.why.hdemo);
});
test('Served as application/octet-stream it still loads, from the bytes, and says so',async()=>{
 const octet=async(u,o)=>{const r=await fetch(u,o);if(!/\.wasm$/.test(String(u)))return r;
  return new Response(await r.arrayBuffer(),{status:r.status,headers:{'content-type':'application/octet-stream'}});};
 const {ctx}=page('http:',{base:origin+'wasm/',fetch:octet});
 const c=await ctx.CinderWasm.load('hdemo',EXPECT);
 assert.ok(c,'loaded: '+ctx.CinderWasm.why.hdemo);assert.match(ctx.CinderWasm.why['hdemo:note'],/octet-stream/);
});
test('Opened from a file: the embedded copy, already in the page or added by the loader',async()=>{
 const a=page('file:',{files:['wasm/hdemo.embed.js']}).ctx;
 const c=await a.CinderWasm.load('hdemo',EXPECT);
 assert.ok(c,'loaded: '+a.CinderWasm.why.hdemo);assert.equal(c.exports.hd_schema_hash()>>>0,Z.HASH);assert.match(a.CinderWasm.why['hdemo:note'],/embedded/);
 let added=null;
 const doc={createElement:()=>({}),head:{appendChild(s){added=s.src;try{vm.runInContext(fs.readFileSync(base+s.src,'utf8'),b.ctx,{filename:s.src});setTimeout(()=>s.onload(),0);}catch(e){setTimeout(()=>s.onerror(e),0);}}}};
 const b=page('file:',{document:doc});
 const d=await b.ctx.CinderWasm.load('hdemo',EXPECT);
 assert.equal(added,'wasm/hdemo.embed.js');assert.ok(d,'loaded: '+b.ctx.CinderWasm.why.hdemo);assert.equal(d.exports.hd_version(),Z.REV);
});
test('S.cores in the page: load and fuzz in idle slices, a battle begun on the twin handed to the core, the same battle',async()=>{
 const files=['dmath.js','hybrid.js','hdemo-schema.js','hdemo-twin.js','hdemo-host.js'];
 const mk=()=>{const p=page('http:',{base:origin+'wasm/',window:true,document:{}});p.ctx.CinderSim={Simulation:function(){}};for(const f of files)p.run(f);return p.ctx;};
 const STEPS=300;
 /* the twin-only battle, in a page told to keep to the twin */
 const t=mk(),TS=t.CinderSim.Simulation;TS.cores.setting.hdemo='js';TS.cores.register('hdemo',t.CinderHDemo.spec);
 const tw=TS.cores.get('hdemo'),W1=t.CinderHDemoHost.world(5,{rows:240,men:8});t.CinderHDemoHost.setup(tw,W1);
 const ref=t.CinderHDemoHost.run(tw,W1,STEPS).digest;
 assert.equal(tw.kind,'js');
 /* the page as it plays */
 const g=mk(),S=g.CinderSim.Simulation;S.cores.debug=true;
 S.cores.register('hdemo',g.CinderHDemo.spec);
 const E=S.cores.get('hdemo'),H=g.CinderHDemoHost,W=H.world(5,{rows:240,men:8});
 assert.equal(E.kind,'js','the battle starts before the core is ready');
 H.setup(E,W);
 const kinds=[];
 for(let k=0;k<40;k++){H.before(E,W,k);E.stepAll(W.dt);H.after(E,W);kinds.push(E.kind);}
 const state=await S.cores.ready('hdemo');
 assert.equal(state,'ready','the core loaded and passed the fuzz in this page: '+S.cores.stats.hdemo.why);
 for(let k=40;k<STEPS;k++){H.before(E,W,k);E.stepAll(W.dt);H.after(E,W);kinds.push(E.kind);}
 assert.equal(kinds[0],'js');assert.equal(kinds[STEPS-1],'wasm','handed to the core at a step boundary');
 assert.equal(E.stats.handOvers,1);
 assert.equal(E.stats.fuzzed.ok,true);assert.equal(E.stats.fuzzed.states,20);
 assert.equal(typeof E.stats.compiledMs,'number');
 assert.equal(E.digest(),ref,'the battle handed over is the twin-only battle');
 console.log('  handed over at step '+(kinds.indexOf('wasm')+1)+'; fuzz: '+E.stats.fuzzed.states+' states in '+E.stats.fuzzed.ms+' ms; compiled in '+E.stats.compiledMs+' ms; sampled '+E.stats.sampled+' steps');
});

(async()=>{
 const t0=Date.now();
 server=await serve();origin=server.origin;
 try{
  for(const [name,f] of tests){try{await f();console.log('PASS '+name);n++;}catch(e){failed++;console.log('FAIL '+name+'\n     '+String(e.message||e).split('\n')[0]);}}
 }finally{server.p.kill();try{fs.rmSync(server.dir,{recursive:true,force:true});}catch(e){}}
 console.log(failed?failed+' hybrid page checks failed':n+' hybrid page checks passed in '+((Date.now()-t0)/1000).toFixed(1)+' s');
 process.exitCode=failed?1:0;
})();
