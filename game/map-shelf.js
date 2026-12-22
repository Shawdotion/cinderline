/* GENERATED from src/map-shelf.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The shelf (The sand table 7.406): where drawn maps are kept, and the door to the table they are drawn on. Browser only,
   and small: it is the one part of the editor the game always loads. The table itself (sand-table.ts and the files after
   it) is fetched the first time it is opened, so a player who never draws a map pays nothing for it.

   THE MAPS. Each is a plain record (map-doc.ts). Served by serve.cjs they are files, `maps/<name>.json` beside the game,
   one item to a line, to read, change by hand, copy and send; a copy of each is kept in this browser's own database too,
   which is the only store when the game is served by something else. A list is both together, the later of any two.

   THE GROUND OF A MAP ON A HALL'S FLOOR. What is laid over the ground (sim.grounds: grass, sand, gravel) is painted on open
   country by the country's painter (sward.ts), which leaves a hall alone; so it is painted here, over the floor.

   THE KEYS. While the table is open every key is its own: this file is loaded ahead of the page's other files so that it
   hears them first. */
(function(){
'use strict';
if(typeof document==='undefined')return;
const W     =window,S=W.CinderSim&&W.CinderSim.Simulation;
if(!S||!S.mapClean)return;
const table=()=>W.CinderSandTable;
for(const k of ['keydown','keyup','keypress'])addEventListener(k,(e     )=>{const T=table();if(T&&T.open&&T.ear&&T.ear(e))e.stopImmediatePropagation();},true);

/* ---- the store ------------------------------------------------------------------------------------------------------- */
let base     =null,disk              =null;
const db=()=>base||(base=new Promise((ok,no)=>{const q=indexedDB.open('cinderline-maps',1);q.onupgradeneeded=()=>{q.result.createObjectStore('maps',{keyPath:'id'});};q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);}));
const run=async(mode     ,f               )=>{const d     =await db();return new Promise((ok,no)=>{const t=d.transaction('maps',mode),r=f(t.objectStore('maps'));t.oncomplete=()=>ok(r&&r.result);t.onerror=()=>no(t.error);t.onabort=()=>no(t.error);});};
const serve=async(path        ,o      )=>{const r=await fetch('/__maps'+path,o);if(!/json/.test(r.headers.get('content-type')||''))throw new Error('This server keeps no maps.');const j=await r.json();if(!r.ok)throw new Error(j&&j.error||'The server said '+r.status);return j;};
/* a map as its file: the head, then an item to a line */
function text(doc     ,more      ){
 const {items,...head}=doc,all     ={...head,...(more||{})},rows=Object.keys(all).map(k=>' '+JSON.stringify(k)+': '+JSON.stringify(all[k]));
 rows.push(' "items": ['+(items.length?'\n'+items.map((i     )=>'  '+JSON.stringify(i)).join(',\n')+'\n ':'')+']');
 return'{\n'+rows.join(',\n')+'\n}\n';
}
async function list(){
 const by=new Map            ();
 try{for(const r of (await run('readonly',s=>s.getAll()))         )by.set(r.id,{id:r.id,name:r.name,note:r.note,saved:r.saved,thumb:r.thumb,items:r.doc.items.length,base:r.doc.base,where:'browser'});}catch(e){}
 try{const j=await serve('');disk=true;for(const r of j.maps){const o=by.get(r.id);by.set(r.id,{...r,saved:Date.parse(r.saved)||0,where:'disk'});if(o&&o.saved>(Date.parse(r.saved)||0)+1500)by.set(r.id,o);}}catch(e){disk=false;}
 return[...by.values()].sort((a,b)=>b.saved-a.saved);
}
async function get(id        ){
 let mine     =null,file     =null;
 try{mine=await run('readonly',s=>s.get(id));}catch(e){}
 try{file=await serve('/'+encodeURIComponent(id));}catch(e){}
 if(file&&(!mine||(Date.parse(file.saved)||0)+1500>=mine.saved))return S.mapClean({...file,id});
 return mine?S.mapClean(mine.doc):null;
}
async function put(doc     ,thumb              ){
 const d=S.mapClean(doc),now=Date.now();delete d.lost;let kept          =[],why='';
 try{await run('readwrite',s=>s.put({id:d.id,name:d.name,note:d.note,saved:now,thumb:thumb||null,doc:d}));kept.push('browser');}catch(e     ){why=String(e&&e.message||e);}
 try{await serve('/'+encodeURIComponent(d.id),{method:'PUT',headers:{'Content-Type':'application/json'},body:text(d,{saved:new Date(now).toISOString(),...(thumb?{thumb}:null)})});disk=true;kept.push('disk');}catch(e     ){disk=false;why=why||String(e&&e.message||e);}
 if(!kept.length)throw new Error('The map could not be kept: '+why);
 return{id:d.id,where:kept.includes('disk')?'disk':'browser',saved:now};
}
async function remove(id        ){try{await run('readwrite',s=>s.delete(id));}catch(e){}try{await serve('/'+encodeURIComponent(id),{method:'DELETE'});}catch(e){}}
/* the one on the table, kept as it is drawn, so that a page closed by mistake loses nothing */
const DRAFT='cinderline.map.draft';
const draft=()=>{try{const t=localStorage.getItem(DRAFT);return t?S.mapClean(JSON.parse(t)):null;}catch(e){return null;}};
const setDraft=(doc     )=>{try{if(doc)localStorage.setItem(DRAFT,JSON.stringify(doc));else localStorage.removeItem(DRAFT);return true;}catch(e){return false;}};
/* a name for a new one: what it is called, and something of its own after it */
const newId=(name        )=>(String(name).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,20)||'map')+'-'+Math.floor(Math.random()*1679616).toString(36).padStart(4,'0');

/* ---- the table, fetched when it is wanted ------------------------------------------------------------------------------ */
const FILES=['sand-table.js','sand-tools.js','sand-study.js','sand-samples.js','sand-panels.js'];
let loading     =null;
function load(){
 return loading||(loading=(async()=>{
  const l=document.createElement('link');l.rel='stylesheet';l.href='sand-table.css';document.head.append(l);
  for(const f of FILES)await new Promise      ((ok,no)=>{const s=document.createElement('script');s.src=f;s.onload=()=>ok();s.onerror=()=>no(new Error(f+' could not be loaded'));document.head.append(s);});
 })().catch((e     )=>{loading=null;throw e;}));
}
async function open(what      ){
 try{await load();await table().start(what||null);}
 catch(e     ){console.error(e);const n=document.createElement('div');n.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:20000;padding:14px 20px;background:#15181b;color:#e3e7ea;border:1px solid #d9473d;border-radius:5px;font:13px system-ui';n.textContent='The sand table could not be opened: '+(e&&e.message||e);document.body.append(n);setTimeout(()=>n.remove(),6000);}
}
/* a drawn map fought, as every battle is launched */
let from     =null;
/* (one over another battle's ground is that battle, with that battle's own dice, unless another throw is asked for) */
function play(doc     ,o      ){o=o||{};from=o.back||null;const B=doc.base&&doc.base.how==='battle'?doc.base.seed:null;W.launchOperation(o.seed!=null?o.seed:B!=null?B:Math.floor(Math.random()*4294967296),o.auto!==false,S.mapLaunch(doc));}

/* ---- the way back to it, while a drawn map is being fought --------------------------------------------------------------- */
const css=document.createElement('style');
css.textContent='#mapChip{position:fixed;left:12px;top:64px;z-index:8600;display:none;gap:6px;font:700 11px/1 var(--ui-font,system-ui);letter-spacing:.06em}#mapChip.on{display:flex}'+
 '#mapChip button{padding:9px 13px;border:1px solid #d8a634;border-radius:4px;background:#15181bee;color:#f2d28a;font:inherit;letter-spacing:inherit;cursor:pointer}#mapChip button:hover{background:#d8a634;color:#15181b}';
document.head.append(css);
const chip=document.createElement('div');chip.id='mapChip';const back=document.createElement('button');chip.append(back);
back.onclick=()=>{back.blur();const d=S.settings&&S.settings.map;if(from){const f=from;from=null;f();}else if(d)open({doc:S.mapClean(d)});};
setInterval(()=>{const d=S.settings&&S.settings.map,T=table(),on=!!(d&&d.items&&W.sim&&!(T&&T.open)&&!W.sim.onTable);
 if(!chip.isConnected&&document.body)document.body.append(chip);if(!on)from=on?from:(T&&T.open?from:null);
 const w=from?'◂ BACK TO THE SAND TABLE':'OPEN THIS MAP ON THE SAND TABLE';if(back.textContent!==w)back.textContent=w;chip.classList.toggle('on',on);
 /* (beside the review when that is open, not over its name) */
 const rv     =on&&document.getElementById('arenaReview'),l=rv&&rv.offsetWidth?Math.round(rv.getBoundingClientRect().right+10)+'px':'';if(chip.style.left!==l)chip.style.left=l;},300);

/* ---- what waits for the rest of the page: the painter, which must come after every other, and the cards ----------------------- */
function late(){
 const K=()=>W.CinderGroundKind;
 if(typeof rebuildDistrict==='function'){const previous=rebuildDistrict;
  rebuildDistrict=function(         ){
   const out=previous.apply(this,arguments       ),s=W.sim,G=K();
   if(s&&s.arena&&s.scenery&&s.grounds&&s.grounds.length&&G&&G.on){
    for(const g of s.grounds)if(g.poly)G.poly(g.poly,g.kind);else if(g.line)G.line(g.line,g.width,g.kind);
    G.active=true;}
   return out;};}
 const H=W.CinderPlayHub;
 if(H&&H.ways){
  const at=Math.max(0,H.ways.findIndex((g     )=>g.group==='THE ARENA')+1);
  H.ways.splice(at,0,{group:'THE SAND TABLE',note:'Draw your own ground and your own fight on it: walls, doors and windows, houses, hills, rivers, roads and woods; men, vehicles, their orders and what they wait for; how it is won. Start from any of the arena\'s floors, from open country, or from the battle you are in, press PLAY, and the battle\'s own men fight on it.',items:[
   {key:'sandTable',title:'The sand table',open:()=>open(null),isNew:true,line:'The map editor. Pick something to start from, change what you like, and play it at once.'},
   {key:'sandHouse',title:'Change the kill house',open:()=>open({arena:{floor:'cell',problem:'house',match:'4:2',tiers:['regular','regular'],arms:'rifles',lights:'on'}}),isNew:true,line:'The arena\'s kill house laid open on the table: knock a wall through, add a window, move the men who hold it, and see what the four who clear it make of that.'},
   {key:'sandHere',title:'The battle you are in',open:()=>open({battle:true}),isNew:true,line:'The ground you are fighting over now, on the table as it stood at the start: take a house away, dig a trench, put a gun in the wood, and fight it again.'}
  ]});
 }
}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',late);else late();
W.CinderMaps={list,get,put,remove,draft,setDraft,newId,text,load,open,play,get disk(){return disk;}};
/* ?edit in the address opens it at once: the editor on its own, for whoever only wants to draw (?edit=kept past the shelf, to
   the map that was on it) */
if(/[?&]edit\b/.test(location.search))addEventListener('load',()=>setTimeout(()=>open(/[?&]edit=kept\b/.test(location.search)?{kept:true}:null),400));
})();

               
