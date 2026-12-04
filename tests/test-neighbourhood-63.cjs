/* Neighbourhood 6.3 — the release's own checks (UPDATE-NEIGHBOURHOOD-63.md). Stage 2's streams test their own parts
   (test-living-2-*.cjs, test-hybrid-*.cjs); this file holds what only the release says:
   - the release: edition 6.3, the README's top entry, the record, and every Stage 2 switch a table, on by default;
   - the compiled core: zcrowd is registered, loads from the folder and passes its fuzz, so 'auto' runs it;
   - the town pre-roll's key knows a grown town from Stage 1's (found at the release's page check: the page's worker,
     which has no settings, handed a grown FIRST NIGHT the filler town, and the battle opened Stage 1's district), and a
     pre-roll asked for a grown town comes back grown whatever the settings of the moment say.
   Seconds. node tests/test-neighbourhood-63.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation;
const tests=[];let n=0;
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}

test('The release: edition 6.3, the README\'s top entry and the record; Stage 2\'s switches on by default',()=>{
 const ed=(fs.readFileSync(base+'edition.js','utf8').match(/const EDITION='([^']+)'/)||[])[1];
 /* 6.3, a fix of it (6.3.1: the first nights played), or a later edition: from Hands 6.4 Neighbourhood is the README's
    previous entry, as First Night 6.2 became at 6.3 */
 assert(/^6\.3(\.\d+)?$/.test(ed)||+ed.split('.')[1]>=4||+ed.split('.')[0]>6,'the edition is 6.3, a fix of it, or later: '+ed);
 if(fs.existsSync(base+'../notes/EDITIONS.md')){   // the development notes: a published copy has none
 const readme=fs.readFileSync(base+'../notes/EDITIONS.md','utf8');
 if(/^6\.3/.test(ed))assert(readme.split(/\r?\n/)[0].startsWith('# Current update: Neighbourhood 6.3'),'the README\'s top entry');
 else assert(/^# Previous update: Neighbourhood 6\.3/m.test(readme),'the README keeps Neighbourhood 6.3 as a previous entry');
 assert(readme.includes('UPDATE-NEIGHBOURHOOD-63.md'),'the README points to the record');
 assert(/^# Previous update: First Night 6\.2/m.test(readme),'First Night 6.2 is the previous entry');
 assert(fs.existsSync(base+'../notes/updates/UPDATE-NEIGHBOURHOOD-63.md'),'the record');
 }
 const all=[...(S.living2Switches||[]),...(S.living2ExactSwitches||[])];
 assert(all.length>=20,'Stage 2 has its switches: '+all.length);
 for(const k of all){assert(S[k]&&typeof S[k]==='object','S.'+k+' is a table');assert.equal(S[k].on,true,'S.'+k+' is on by default');}
});

test('The compiled core: zcrowd is registered, loads from the folder and passes its fuzz',()=>{
 assert(S.cores&&typeof S.cores.fuzz==='function','the registry');
 const r=S.cores.fuzz('zcrowd');
 assert(r&&r.ok,'the fuzz passes: '+(r&&r.why));
});

test('The town pre-roll knows a grown town from Stage 1\'s, and comes back grown when asked',async()=>{
 const key=S.townPrerollKey,o={maxHours:5,tries:6,seedOpts:{arrivals:true}};
 const keep=S.settings;
 try{
  S.settings={};
  assert.notEqual(key({seed:5,size:'standard',grown:true},o),key({seed:5,size:'standard',grown:false},o),'grown is in the key');
  /* The battle looks up with no grown in the spec: its settings answer, so it finds the one the hub asked for. */
  const asked=key({seed:5,size:'standard',grown:true},o);
  S.settings={town:{grown:true,size:'standard'}};
  assert.equal(key({seed:5,size:'standard'},o),asked,'a grown battle finds the grown pre-roll');
  S.settings={};
  assert.notEqual(key({seed:5,size:'standard'},o),asked,'a Stage 1 battle does not');
  /* Asked for grown while the settings of the moment are not (as the hub asks before it launches): grown. */
  const R=await S.firstNightPrerollAsync({seed:3,size:'small',grown:true,seedOpts:{arrivals:true}});
  assert(R&&R.town&&R.town.plan,'a town came back');
  assert.equal(!!R.town.plan.grown,true,'and it is the grown town');
 }finally{S.settings=keep;if(S.townWorkerModel&&S.townWorkerModel.cache)S.townWorkerModel.cache.clear();}
});

(async()=>{
 for(const [name,f] of tests){await f();console.log('PASS '+name);n++;}
 console.log(n+' Neighbourhood 6.3 checks passed');
})().catch(e=>{console.error(e);process.exit(1);});
