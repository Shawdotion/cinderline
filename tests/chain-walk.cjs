/* Weight 6.1 (frame) — the chain walker, for tests: which file sets each link of a battle method's chain.

   Every file of the battle wraps prototype methods of CinderSim.Simulation loaded before it, so a method is a chain
   of links, one per file that set it, in index.html order, the last one outermost. Which file is outermost decides
   what is true for the whole of a step (step-frame.js), and which file a seam's base is in decides what a stream may
   override (PLAN-61 §1.1). This loads the battle's files (index.html, up to portraits.js) one at a time in this
   process, which must not have loaded them already, and after each records every prototype method it set.

   const {walk}=require('./chain-walk.cjs'); const W=walk(GAME);
   W.files            the simulation block, in load order
   W.links(name)      the files that set `name`, innermost first
   W.sources(name)    the source text of each link, innermost first (for lints: physio's slow-clock list)
   W.by(file)         the methods a file set
   After walk() returns the battle is loaded as usual (CinderSim is global). From physio's extract.cjs. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const fs=require('node:fs'),path=require('node:path');
function walk(tree,stop){
 if(globalThis.CinderSim)throw new Error('chain-walk: the battle is already loaded in this process');
 const all=[...fs.readFileSync(path.join(tree,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
 const end=all.indexOf(stop||'portraits.js'),files=all.slice(0,end<0?all.length:end);
 const chains=new Map(),byFile=new Map();let seen=new Map();
 for(const f of files){
  require(path.join(tree,f));
  const S=globalThis.CinderSim&&CinderSim.Simulation;if(!S)continue;
  const P=S.prototype,set=[];
  for(const k of Object.getOwnPropertyNames(P)){
   if(k==='constructor')continue;
   const d=Object.getOwnPropertyDescriptor(P,k);const fn=d&&typeof d.value==='function'?d.value:null;if(!fn)continue;
   if(seen.get(k)!==fn){seen.set(k,fn);if(!chains.has(k))chains.set(k,[]);chains.get(k).push({file:f,fn});set.push(k);}
  }
  byFile.set(f,set);
 }
 return{
  files,
  links:name=>(chains.get(name)||[]).map(l=>l.file),
  sources:name=>(chains.get(name)||[]).map(l=>String(l.fn)),
  by:file=>byFile.get(file)||[],
  names:()=>[...chains.keys()]
 };
}
module.exports={walk};
