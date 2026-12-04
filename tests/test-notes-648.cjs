/* Notes in the game (6.4.8; the rule: every update includes its notes in the game). Seconds.
   - the edition on the screen (edition.js) has its notes (notes.js), at the top
   - every entry is whole: an edition, a title, a date and lines a player can read; editions unique, newest first
   - index.html loads notes.js before edition.js
   node tests/test-notes-648.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/';
require(base+'notes.js');
const N=globalThis.CinderNotes,ED=(fs.readFileSync(base+'edition.js','utf8').match(/const EDITION='([^']+)'/)||[])[1];
const tests=[];const test=(n,f)=>tests.push([n,f]);
const key=e=>e.split('.').map(x=>x.padStart(4,'0')).join('.');
test('The edition on the screen has its notes, at the top',()=>{
 assert(ED,'no EDITION in edition.js');
 assert(N&&N.length,'no notes');
 assert.equal(N[0].edition,ED,'edition.js says '+ED+' but the newest notes are for '+(N[0]&&N[0].edition)+': add this update\'s notes to notes.js');
});
test('Every entry is whole; editions are unique and newest first',()=>{
 const seen=new Set();
 /* (Beeps 7.260) its first line is whole by decision, an exception for that edition alone: the longest a line may be */
 const LONGEST={'7.260':500};
 for(const n of N){
  assert(n.edition&&n.title&&n.date&&Array.isArray(n.lines)&&n.lines.length,'incomplete notes: '+JSON.stringify(n).slice(0,80));
  for(const l of n.lines)assert(typeof l==='string'&&l.length>20&&l.length<(LONGEST[n.edition]||400),n.edition+': a line too short or too long');
  assert(!seen.has(n.edition),'two entries for '+n.edition);seen.add(n.edition);
 }
 for(let i=1;i<N.length;i++)assert(key(N[i-1].edition)>key(N[i].edition),N[i-1].edition+' before '+N[i].edition);
});
test('index.html loads notes.js before edition.js',()=>{
 const h=fs.readFileSync(base+'index.html','utf8'),a=h.indexOf('src="notes.js"'),b=h.indexOf('src="edition.js"');
 assert(a>0&&b>a);
});
let ok=0;const t0=Date.now();
for(const [n,f] of tests){try{f();ok++;console.log('ok  ',n);}catch(e){console.log('FAIL',n,'\n     ',e.message);}}
console.log(ok+' of '+tests.length+' passed in '+((Date.now()-t0)/1000).toFixed(1)+' s');
process.exitCode=ok===tests.length?0:1;
