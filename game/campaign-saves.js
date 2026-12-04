/* GENERATED from src/campaign-saves.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Saves 5.0 — the campaign kept properly: slots, backups, a file you can carry, and saves that stay put.

   The campaign was one key in the browser's storage, written over every week. Three things were wrong
   with that, and each of them was a way to lose a campaign:

     IT WAS ONE.      Raising a new company wrote over the old one ("the one you have is written over"), and
                      there was no going back a week: a bad decision saved at once and stayed made.
     IT WAS FULL.     A campaign is the depot's records as much as the company's — every class, every bout
                      kept to be watched — and measured, a raised company is 1.9 million characters of text
                      and grows by about a hundred thousand a week. Twelve weeks on it is 2.5 million. A
                      browser keeps five to ten megabytes for a site, the other features share it, and when it
                      refused, the save failed with a word in the console's foot and the campaign carried on
                      in the page until it was closed.
     IT WAS LOST.     The browser keeps storage by address, and the address has the port in it. The server
                      moves to the next port when its own is taken — another copy of the game running is
                      enough — and the campaign disappeared from the screen: not deleted, simply in a store
                      nobody was looking at.

   Now a campaign is a set of SLOTS: its autosave, written every time the campaign is saved; a BACKUP of each
   of its last three weeks, made when the week turns; and as many SAVES of your own as you want, named. Where
   they are kept:

     ON DISK          when the game is served by serve.cjs: in `saves/` beside the game, gzipped. The port does
                      not matter, the browser does not matter, and there is no quota.
     IN THIS BROWSER  in the browser's database (IndexedDB), compressed where the browser can compress. A copy
                      of everything on disk is kept here as well, and it is the store when the game is opened
                      as a file. The old single key is read once, made into a slot, and left alone after.

   Any slot can be EXPORTED to a file and IMPORTED from one, which is how a campaign goes to another machine
   or into a new edition's folder. Every save carries a checksum of the campaign it holds, and a save that
   does not match it is said to before it is loaded. A battle in progress is not saved: the campaign is saved
   before it begins and after it is recorded, and a battle abandoned halfway leaves the campaign where it was
   when the battle began. */
(function(root){
'use strict';
const C=root.CinderCampaign;
if(!C||typeof document==='undefined')return;

const FORMAT='cinderline-campaign',FORMAT_VERSION=1;
const MODEL={keepBackups:3,debounce:350,legacyKey:C.storageKey||'cinderline.campaign',currentKey:'cinderline.saves.current',
 dbName:'cinderline-saves'};

/* ---- small things ------------------------------------------------------------------------------------- */

function fnv(text     ){
 let h=0x811c9dc5;
 for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,0x01000193);}
 return('0000000'+(h>>>0).toString(16)).slice(-8)+':'+text.length.toString(36);
}
const now=()=>new Date().toISOString();
function slug(s     ){return String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,24)||'company';}
function newCampaignId(c     ){return'c'+((c.seed>>>0).toString(36))+'-'+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36);}
function bytes(n     ){return n>=1048576?(n/1048576).toFixed(n>=10485760?0:1)+' MB':n>=1024?Math.round(n/1024)+' KB':n+' B';}
function ago(iso     ){
 const t=Date.parse(iso);if(!t)return'—';
 const s=Math.max(0,(Date.now()-t)/1000);
 if(s<50)return'just now';if(s<3600)return Math.round(s/60)+' min ago';if(s<86400)return Math.round(s/3600)+' h ago';
 const d=new Date(t);return d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:s>3e7?'numeric':undefined})+' '+d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
}
const gzipOK=typeof CompressionStream==='function'&&typeof DecompressionStream==='function'&&typeof Response==='function';
async function gzip(text     ){return await new Response(new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();}
async function gunzip(buf     ){return await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text();}

/* What the list shows of a save without opening it. */
function metaOf(c     ){
 const s=C.strength(c);
 let t=null;try{t=C.theatreSummary?C.theatreSummary(c):null;}catch(e){}
 const A=root.CinderSim&&CinderSim.Simulation.armies;
 return{name:c.name||'Cinderline',seed:c.seed>>>0,factions:(c.factions||[]).slice(0,2),
  armies:(c.factions||[]).slice(0,2).map((k     )=>A&&A[k]?A[k].name:k),
  operation:c.operation||0,week:t?t.week:c.operation||0,season:t?t.season:null,objective:t?t.objectiveName:null,
  held:t?t.mine:null,sectors:t?t.mine+t.theirs:null,fit:s.fit,holding:s.holding,dead:s.dead,wounded:s.wounded,
  establishment:c.establishment||null,over:c.over||null,
  founding:c.founding?c.founding.state:null,foundingWeek:c.founding?c.founding.week||0:null};
}
/* The week a save is of, as a key: a founding week and an operation are different calendars. */
function weekKey(m     ){return m?(m.founding&&m.founding!=='RAISED'?'f'+(m.foundingWeek||0):'o'+(m.operation||0)):null;}
function weekLabel(m     ){
 if(!m)return'';
 if(m.founding&&m.founding!=='RAISED')return'Founding course, week '+(m.foundingWeek||0);
 return m.operation?'After operation '+m.operation+(m.week!=null&&m.week!==m.operation?' (week '+m.week+')':''):'Before the first operation';
}

/* The save as it is written: a description, a checksum of the campaign, and the campaign. The campaign is
   stringified once and the description put round it, rather than stringifying a wrapper that holds it. */
function envelope(c     ,rec     ){
 const json=JSON.stringify(c);
 const head={format:FORMAT,formatVersion:FORMAT_VERSION,edition:root.CINDERLINE_EDITION||null,savedAt:now(),
  id:rec.id,campaignId:rec.campaignId,kind:rec.kind,label:rec.label||'',meta:metaOf(c),checksum:fnv(json)};
 const h=JSON.stringify(head);
 const text=h.slice(0,-1)+',"campaign":'+json+'}';
 return{text,meta:{...head.meta,id:rec.id,campaignId:rec.campaignId,kind:rec.kind,label:rec.label||'',savedAt:head.savedAt,
  edition:head.edition,checksum:head.checksum,size:text.length}};
}
/* A save read back: the campaign in it, and whether it is the campaign it says it is. Takes a bare campaign
   too — the old key, or a file somebody saved by hand. */
function unwrap(text     ){
 let o;
 try{o=JSON.parse(text);}catch(e){throw new Error('It is not a save: it is not JSON.');}
 if(o&&o.format===FORMAT&&o.campaign){
  const sum=o.checksum?fnv(JSON.stringify(o.campaign)):null;
  return{campaign:o.campaign,envelope:o,intact:!o.checksum||sum===o.checksum};
 }
 if(o&&Array.isArray(o.roster))return{campaign:o,envelope:null,intact:true,bare:true};
 throw new Error('It is not a campaign save.');
}

/* ---- where saves are kept ------------------------------------------------------------------------------ */

/* On disk, through the server that is serving the game (serve.cjs). */
function diskStore(){
 const S={key:'disk',label:'on disk',available:false,dir:null,
  async probe(){
   if(!/^https?:$/.test(location.protocol))return false;
   try{
    const r=await fetch('/__saves',{cache:'no-store'});
    if(!r.ok)return false;
    const j=await r.json();
    if(!j||!j.ok||!Array.isArray(j.saves))return false;
    S.available=true;S.dir=j.dir||null;S.label='on disk'+(j.dir?' ('+j.dir+')':'');
    return true;
   }catch(e){return false;}
  },
  async list(){
   const r=await fetch('/__saves',{cache:'no-store'});const j=await r.json();
   if(!j.ok)throw new Error(j.error||'The server would not list the saves.');
   return j.saves;
  },
  async read(id     ){
   const r=await fetch('/__saves/'+encodeURIComponent(id),{cache:'no-store'});
   if(!r.ok)throw new Error((await r.json().catch(()=>({}))).error||'The save could not be read from disk.');
   return await r.text();
  },
  async write(id     ,text     ){
   const r=await fetch('/__saves/'+encodeURIComponent(id),{method:'PUT',headers:{'Content-Type':'application/json'},body:text});
   const j=await r.json().catch(()=>({ok:false,error:'The server did not answer.'}));
   if(!r.ok||!j.ok)throw new Error(j.error||'The save could not be written to disk.');
   return j.meta;
  },
  async copy(from     ,to     ,patch     ){
   const r=await fetch('/__saves/'+encodeURIComponent(to)+'?copyFrom='+encodeURIComponent(from),{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(patch||{})});
   const j=await r.json().catch(()=>({ok:false}));
   if(!r.ok||!j.ok)throw new Error(j.error||'The backup could not be made on disk.');
   return j.meta;
  },
  async remove(id     ){
   const r=await fetch('/__saves/'+encodeURIComponent(id),{method:'DELETE'});
   const j=await r.json().catch(()=>({ok:false}));
   if(!r.ok||!j.ok)throw new Error(j.error||'The save could not be deleted.');
  },
  async patch(id     ,patch     ){
   /* Renaming is copying onto itself with a new description. */
   return S.copy(id,id,patch);
  }
 };
 return S;
}

/* In the browser's database. */
function idbStore(){
 let dbp     =null;
 const open     =()=>dbp||(dbp=new Promise((resolve,reject)=>{
  let r;try{r=indexedDB.open(MODEL.dbName,1);}catch(e){reject(e);return;}
  r.onupgradeneeded=()=>{const db=r.result;
   if(!db.objectStoreNames.contains('meta'))db.createObjectStore('meta',{keyPath:'id'});
   if(!db.objectStoreNames.contains('data'))db.createObjectStore('data',{keyPath:'id'});};
  r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error||new Error('The browser database would not open.'));
  r.onblocked=()=>reject(new Error('The browser database is held open by another tab.'));
 }));
 const req=(q     )=>new Promise((res,rej)=>{q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error);});
 const done=(t     )=>new Promise      ((res,rej)=>{t.oncomplete=()=>res();t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error||new Error('The browser database refused the write.'));});
 const S={key:'browser',label:'in this browser',available:false,
  async probe(){
   if(typeof indexedDB==='undefined')return false;
   try{await open();S.available=true;return true;}catch(e){return false;}
  },
  async list(){const db=await open();return await req(db.transaction('meta','readonly').objectStore('meta').getAll());},
  async read(id     ){
   const db=await open();const rec     =await req(db.transaction('data','readonly').objectStore('data').get(id));
   if(!rec)throw new Error('There is no such save in this browser.');
   return rec.gz?await gunzip(rec.body):rec.body;
  },
  async write(id     ,text     ,meta     ){
   const body=gzipOK?await gzip(text):text;
   const db=await open();const t=db.transaction(['meta','data'],'readwrite');
   const m={...meta,id,stored:gzipOK?body.byteLength:text.length*2};
   t.objectStore('data').put({id,gz:gzipOK,body});t.objectStore('meta').put(m);
   await done(t);return m;
  },
  async copy(from     ,to     ,patch     ){
   const db=await open();
   const t=db.transaction(['meta','data'],'readwrite');
   const d=await req(t.objectStore('data').get(from)),m=await req(t.objectStore('meta').get(from));
   if(!d||!m){try{t.abort();}catch(e){}throw new Error('There is no such save in this browser to copy.');}
   const out={...m,...(patch||{}),id:to};
   t.objectStore('data').put({...d,id:to});t.objectStore('meta').put(out);
   await done(t);return out;
  },
  async remove(id     ){
   const db=await open();const t=db.transaction(['meta','data'],'readwrite');
   t.objectStore('data').delete(id);t.objectStore('meta').delete(id);await done(t);
  },
  async patch(id     ,patch     ){
   const db=await open();const t=db.transaction('meta','readwrite');
   const m=await req(t.objectStore('meta').get(id));if(!m)throw new Error('There is no such save in this browser.');
   const out={...m,...patch,id};t.objectStore('meta').put(out);await done(t);return out;
  }
 };
 return S;
}

/* ---- the manager ----------------------------------------------------------------------------------------- */

const stores={disk:diskStore(),browser:idbStore()};
const state     ={primary:null,mirror:null,status:{state:'starting',where:null,lastSaved:null,error:null,pending:0},
 list:[],lastKey:new Map(),queues:new Map(),timers:new Map(),ready:null,legacy:null};

function emit(){try{root.dispatchEvent(new CustomEvent('cinderline:saves',{detail:{...state.status}}));}catch(e){}}
function setStatus(patch     ){Object.assign(state.status,patch);emit();}
function chain(cid     ,job     ){
 const prev=state.queues.get(cid)||Promise.resolve();
 const next=prev.catch(()=>{}).then(job);
 state.queues.set(cid,next);
 state.status.pending++;
 next.finally(()=>{state.status.pending=Math.max(0,state.status.pending-1);emit();});
 return next;
}
function durable()     {return[state.primary,state.mirror].filter(Boolean);}

async function refresh(){
 const merged=new Map();
 for(const s of durable()){
  let list=[];try{list=await s.list();}catch(e){continue;}
  for(const m of list){
   if(!m||!m.id)continue;
   const had=merged.get(m.id);
   if(!had||Date.parse(m.savedAt||0)>Date.parse(had.savedAt||0))merged.set(m.id,{...m,where:had?[...had.where,s.key]:[s.key]});
   else had.where.push(s.key);
  }
 }
 state.list=[...merged.values()].sort((a,b)=>Date.parse(b.savedAt||0)-Date.parse(a.savedAt||0));
 for(const m of state.list)if(m.kind==='auto'&&m.campaignId&&!state.lastKey.has(m.campaignId))state.lastKey.set(m.campaignId,weekKey(m));
 return state.list;
}

/* Write one slot to everywhere saves are kept. The primary failing is the save failing; the mirror failing is
   noted and nothing more. */
async function writeEverywhere(id     ,text     ,meta     ){
 if(!state.primary)throw new Error('There is nowhere to keep saves in this browser.');
 const m=await state.primary.write(id,text,meta);
 if(state.mirror)try{await state.mirror.write(id,text,meta);}catch(e){console.warn('Cinderline: the browser copy of a save failed',e);}
 return m;
}
async function copyEverywhere(from     ,to     ,patch     ){
 let ok=false;
 for(const s of durable()){try{await s.copy(from,to,patch);ok=true;}catch(e){}}
 return ok;
}
async function removeEverywhere(id     ){for(const s of durable()){try{await s.remove(id);}catch(e){}}}

/* The week has turned since the autosave was written: what was the autosave becomes that week's backup,
   and the oldest backups beyond the three kept go. */
async function rotate(cid     ,oldKey     ,oldMeta     ){
 const id=cid+'.wk-'+oldKey;
 const label=weekLabel(oldMeta);
 await copyEverywhere(cid+'.auto',id,{kind:'backup',label});
 await refresh();
 const backups=state.list.filter((m     )=>m.campaignId===cid&&m.kind==='backup').sort((a     ,b     )=>Date.parse(b.savedAt||0)-Date.parse(a.savedAt||0));
 for(const m of (backups.slice(MODEL.keepBackups)       ))await removeEverywhere(m.id);
}

function ensureId(c     ){
 if(!c.saveId)c.saveId=newCampaignId(c);
 return c.saveId;
}

/* The autosave. Serialised now — what is written is the campaign as it is at this moment, not as it is by
   the time the write happens — and a burst of calls is one write. A turned week is written at once. With
   nowhere durable to keep it (a browser with its database switched off), it is the browser's single key,
   as it always was. */
function autosave(c     ,opts      ){
 if(!c||!Array.isArray(c.roster))return false;
 if(state.status.state!=='starting'&&!state.primary)return baseSave.call(C,c);
 const cid=ensureId(c);
 remember(cid);
 const key=weekKey(metaOf(c));
 const turned=state.lastKey.has(cid)&&state.lastKey.get(cid)!==key;
 const run=()=>{
  const t=state.timers.get(cid);if(t){clearTimeout(t.t);state.timers.delete(cid);}
  if(!state.primary)return Promise.resolve(baseSave.call(C,c));
  let env;
  try{env=envelope(c,{id:cid+'.auto',campaignId:cid,kind:'auto',label:'Autosave'});}
  catch(e     ){setStatus({state:'error',error:'The campaign could not be written out: '+(e&&e.message||e)});return Promise.reject(e);}
  setStatus({state:'saving'});
  return chain(cid,async()=>{
   const prevKey=state.lastKey.get(cid);
   const prevMeta=state.list.find((m     )=>m.id===cid+'.auto');
   if(prevKey&&prevKey!==key&&prevMeta)await rotate(cid,prevKey,prevMeta);
   const m=await writeEverywhere(cid+'.auto',env.text,env.meta);
   state.lastKey.set(cid,key);
   const i=state.list.findIndex((x     )=>x.id===m.id);const row={...env.meta,...m,where:durable().map((s     )=>s.key)};
   if(i>=0)state.list[i]=row;else state.list.unshift(row);
   setStatus({state:'saved',lastSaved:now(),error:null,where:state.primary .key});
   return m;
  }).catch((e     )=>{setStatus({state:'error',error:String(e&&e.message||e)});throw e;});
 };
 const old=state.timers.get(cid);if(old){clearTimeout(old.t);state.timers.delete(cid);}
 if(state.status.state==='starting'){
  /* Before the stores have been found, the write waits for them. */
  state.ready .then(()=>run()).catch(()=>{});
  return true;
 }
 if(turned||opts&&opts.now)run().catch(()=>{});
 else state.timers.set(cid,{run,t:setTimeout(()=>run().catch(()=>{}),MODEL.debounce)});
 return true;
}
/* Everything waiting to be written, written now. */
function flush(){
 for(const {run} of [...state.timers.values()])run().catch(()=>{});
 return Promise.all([...state.queues.values()].map(p=>p.catch(()=>{})));
}

async function saveAs(c     ,label     ){
 const cid=ensureId(c);
 const id=cid+'.m-'+Date.now().toString(36);
 const env=envelope(c,{id,campaignId:cid,kind:'manual',label:label||('Saved '+new Date().toLocaleString('en-GB'))});
 const m=await chain(cid,()=>writeEverywhere(id,env.text,env.meta));
 await refresh();
 setStatus({state:'saved',lastSaved:now(),error:null});
 return m;
}

async function readSlot(id     ){
 const m     =state.list.find((x     )=>x.id===id);
 const order     =durable().filter((s     )=>!m||!m.where||m.where.includes(s.key));
 let last=null,best=null;
 for(const s of order){
  try{
   const u=unwrap(await s.read(id));
   if(u.intact)return{...u,from:s.key,meta:m};
   best=best||{...u,from:s.key,meta:m};
  }catch(e){last=e;}
 }
 if(best)return best;
 throw last||new Error('That save could not be found.');
}
/* Open a slot: the campaign in it, made current by every hook (campaign.js hydrate). The campaign keeps the
   identity of the campaign it was saved from, so its autosave goes on being its own. */
async function load(id     ,opts     ){
 const r     =await readSlot(id);
 if(!r.intact&&!(opts&&opts.anyway)){
  const e     =new Error('This save does not match its checksum: it has been edited or damaged.');e.damaged=true;e.id=id;throw e;
 }
 const c=C.hydrate(r.campaign);
 if(!c)throw new Error('That save is a campaign this edition cannot run.');
 c.saveId=c.saveId||(r.envelope&&r.envelope.campaignId)||(r.meta&&r.meta.campaignId)||newCampaignId(c);
 const cid=c.saveId,key=weekKey(metaOf(c));
 /* Going back to an earlier save of a campaign: the autosave it is about to write over is a later week, and
    becomes a backup first, so going back is never the end of going forward. */
 const auto     =state.list.find((m     )=>m.id===cid+'.auto');
 if(auto&&id!==auto.id&&weekKey(auto)!==key&&state.primary){
  await chain(cid,async()=>{await copyEverywhere(auto.id,cid+'.wk-'+weekKey(auto),{kind:'backup',label:weekLabel(auto)+' (before going back)'});await refresh();});
 }
 state.lastKey.set(cid,key);
 remember(cid);
 return c;
}
async function remove(id     ){await removeEverywhere(id);await refresh();emit();}
async function rename(id     ,label     ){for(const s of durable()){try{await s.patch(id,{label});}catch(e){}}await refresh();emit();}

/* A slot to a file. */
async function exportSlot(id     ){
 const r=await readSlot(id);
 const text=r.envelope?JSON.stringify(r.envelope):JSON.stringify({format:FORMAT,formatVersion:FORMAT_VERSION,edition:root.CINDERLINE_EDITION||null,
  savedAt:now(),campaignId:r.campaign.saveId||null,kind:'export',meta:metaOf(r.campaign),checksum:fnv(JSON.stringify(r.campaign)),campaign:r.campaign});
 const m=r.envelope&&r.envelope.meta||metaOf(r.campaign);
 const name='cinderline-'+slug(m.name)+'-'+(m.founding&&m.founding!=='RAISED'?'founding'+(m.foundingWeek||0):'op'+(m.operation||0))+'-'+new Date().toISOString().slice(0,10)+'.cinder.json';
 download(name,text);
 return name;
}
/* The campaign in hand, to a file, without its being a slot first. */
function exportCampaign(c     ){
 const cid=ensureId(c);
 const env=envelope(c,{id:cid+'.export',campaignId:cid,kind:'export',label:'Exported'});
 const m=env.meta;
 const name='cinderline-'+slug(m.name)+'-'+(m.founding&&m.founding!=='RAISED'?'founding'+(m.foundingWeek||0):'op'+(m.operation||0))+'-'+new Date().toISOString().slice(0,10)+'.cinder.json';
 download(name,env.text);
 return name;
}
function download(name     ,text     ){
 const blob=new Blob([text],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;
 document.body.append(a);a.click();
 setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},2000);
}
/* A file to a slot: a save exported from here, from another machine, from another edition — or a bare
   campaign. It comes in as a save of its own and does not replace anything. */
async function importText(text     ,fileName     ){
 const u=unwrap(text);
 const c=u.campaign;
 if(!c||!Array.isArray(c.roster))throw new Error('That file has no company in it.');
 const cid=(u.envelope&&u.envelope.campaignId)||c.saveId||newCampaignId(c);
 c.saveId=cid;
 const id=cid+'.i-'+Date.now().toString(36);
 const env=envelope(c,{id,campaignId:cid,kind:'import',label:'Imported'+(fileName?' from '+fileName:'')});
 const m=await chain(cid,()=>writeEverywhere(id,env.text,env.meta));
 await refresh();
 return{meta:m,intact:u.intact,bare:!!u.bare};
}
function pickFile(){
 return new Promise((resolve,reject)=>{
  const input=document.createElement('input');input.type='file';input.accept='.json,.cinder,application/json';
  input.onchange=()=>{const f=input.files&&input.files[0];if(!f){reject(new Error('No file.'));return;}
   f.text().then(t=>resolve({text:t,name:f.name}),reject);};
  input.click();
 });
}

/* Which campaign was open last, so the game opens on it. */
function remember(cid     ){try{root.localStorage.setItem(MODEL.currentKey,cid);}catch(e){}}
function current(){try{return root.localStorage.getItem(MODEL.currentKey);}catch(e){return null;}}

/* The campaign to open with: the one open last, or the newest — its autosave if it has one. */
function latestFor(cid     ){
 const mine=state.list.filter((m     )=>m.campaignId===cid);
 return mine.find((m     )=>m.kind==='auto')||mine[0]||null;
}
async function openLatest(){
 const cid=current();
 const pick     =(cid&&latestFor(cid))||state.list.find((m     )=>m.kind==='auto')||state.list[0];
 if(!pick)return null;
 try{return await load(pick.id,{anyway:true});}catch(e){console.warn('Cinderline: the last campaign would not open',e);return null;}
}

/* The single key the campaign was kept in before this, read once and made a slot. Left where it is until
   the slot has been read back and found to be the same campaign, and then removed: it is most of what the
   browser's small storage holds, and the other features need the room. */
async function adoptLegacy(){
 let raw=null;try{raw=root.localStorage.getItem(MODEL.legacyKey);}catch(e){}
 if(!raw||!state.primary)return null;
 let c;try{c=JSON.parse(raw);}catch(e){return null;}
 if(!c||!Array.isArray(c.roster))return null;
 const cid=c.saveId||newCampaignId(c);c.saveId=cid;
 if(!state.list.some((m     )=>m.campaignId===cid&&m.kind==='auto')){
  const env=envelope(c,{id:cid+'.auto',campaignId:cid,kind:'auto',label:'Recovered from the browser\'s old storage'});
  await writeEverywhere(cid+'.auto',env.text,env.meta);
 }
 const back=unwrap(await state.primary.read(cid+'.auto'));
 if(back.intact&&back.campaign.roster.length===c.roster.length&&back.campaign.seed===c.seed){
  try{root.localStorage.removeItem(MODEL.legacyKey);}catch(e){}
  if(!current())remember(cid);
 }
 await refresh();
 state.legacy={cid,name:c.name,operation:c.operation};
 return cid;
}

async function init(){
 const disk=await stores.disk.probe();
 const idb=await stores.browser.probe();
 if(disk){state.primary=stores.disk;state.mirror=idb?stores.browser:null;}
 else if(idb)state.primary=stores.browser;
 await refresh();
 try{await adoptLegacy();}catch(e){console.warn('Cinderline: the old campaign key could not be made a save',e);}
 setStatus({state:state.primary?'ready':'legacy',where:state.primary?state.primary.key:null,
  error:state.primary?null:'This browser keeps one campaign in its small storage, as before: export it to keep it safe.'});
}

/* Everything that already says C.save(campaign) now saves into the campaign's slots. The browser's single
   key is no longer written: it is what filled up. */
const baseSave=C.save;
C.save=function(c     ){
 try{return autosave(c);}catch(e){console.warn('Cinderline: save',e);return baseSave.call(C,c);}
};
state.ready=init().catch(e=>{console.warn('Cinderline: saves',e);setStatus({state:'legacy',error:String(e&&e.message||e)});});

/* A page being closed with a save still waiting: the wait is cut short and it is written now. A browser
   gives a closing page a moment, and a write to the machine's own server or its own database usually makes
   it in that moment. */
addEventListener('pagehide',()=>{for(const {run} of [...state.timers.values()])run().catch(()=>{});});

const API={
 model:MODEL,ready:state.ready .then(()=>state.list),
 status:()=>({...state.status,primary:state.primary&&state.primary.label,mirror:state.mirror&&state.mirror.label,
  dir:stores.disk.dir,gzip:gzipOK}),
 list:()=>state.list.slice(),refresh,autosave,flush,saveAs,load,remove,rename,openLatest,
 exportSlot,exportCampaign,importText,pickFile,metaOf,weekLabel,ago,bytes,
 campaigns(){
  /* The list as campaigns: each with its autosave, backups and saves, newest first. */
  const by=new Map();
  for(const m of state.list){
   const k=m.campaignId||m.id;
   if(!by.has(k))by.set(k,{campaignId:k,slots:[],latest:m});
   by.get(k).slots.push(m);
  }
  for(const g of by.values()){
   g.auto=g.slots.find((m     )=>m.kind==='auto')||null;
   g.head=g.auto||g.slots[0];
   g.slots.sort((a     ,b     )=>Date.parse(b.savedAt||0)-Date.parse(a.savedAt||0));
  }
  return[...by.values()].sort((a,b)=>Date.parse(b.latest.savedAt||0)-Date.parse(a.latest.savedAt||0));
 },
 legacy:()=>state.legacy,
 /* For tests and the console. */
 _envelope:envelope,_unwrap:unwrap,_fnv:fnv
};
root.CinderSaves=API;
})(typeof globalThis!=='undefined'?globalThis:this);
