const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const PORT=Number(process.env.PORT)||4173,root=path.join(__dirname,'game'),TOOLS=path.join(__dirname,'tools'),types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.md':'text/plain',
 /* Hybrid H0: a core's manifest, and the core itself as application/wasm, which WebAssembly.instantiateStreaming
    requires (served as anything else, wasm-core.js still loads it, compiled from the bytes, and says why). */
 '.json':'application/json','.wasm':'application/wasm',
 /* Spoken 7.279: onnxruntime-web loads its WebAssembly's glue as a module, which a browser runs only if it is served as
    script */
 '.mjs':'text/javascript'};
/* Which copy of the game this is. Several copies of the folder side by side each have a server, and
   the one already holding the port is the one the browser gets — which is how an old edition ends up
   on screen after an update. The server says which folder it serves, and moves to the next free port
   rather than quietly leaving the old one answering. */

/* ---- saves -------------------------------------------------------------------------------------------

   The campaign used to live in one key of the browser's storage, and that has two faults it cannot get
   out of. The storage belongs to the address, and the address has the port in it: the moment this server
   found its port taken and moved to the next one, the campaign was gone from the screen — not lost,
   but in a browser storage nobody was looking at. And a campaign that has run thirty weeks is several
   megabytes of text, which is most of what a browser will hold for one site before it refuses.

   So when the game is served from here its saves are files, in `saves/` beside the game: each slot a
   gzipped save and a small description of it, so the list can be read without opening every save.
   Only this machine is answered (the server listens on 127.0.0.1, and a page that is not addressed to
   127.0.0.1 or localhost is refused, which is what stops a page somewhere else from reaching it through
   a name that happens to point here), only PUT and DELETE change anything (neither can be sent from
   another site's page without a check this server never answers), and a deleted save goes to
   `saves/trash/` rather than nowhere. */
/* CINDERLINE_SAVES puts them somewhere else (the tests keep theirs in a folder of their own). */
const SAVES=process.env.CINDERLINE_SAVES?path.resolve(process.env.CINDERLINE_SAVES):path.join(__dirname,'saves'),TRASH=path.join(SAVES,'trash');
const SAVE_ID=/^[A-Za-z0-9][A-Za-z0-9_.-]{0,95}$/;
const MAX_SAVE=128*1024*1024,KEEP_TRASH=40;
const isLocal=req=>/^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/i.test(String(req.headers.host||''));
function json(res,code,obj){res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(obj));}
function ensureDir(dir,cb){fs.mkdir(dir,{recursive:true},err=>cb(err&&err.code!=='EEXIST'?err:null));}
/* Written beside where it is going and moved into place, so a save interrupted halfway is the old save
   and not half of the new one. */
function writeAtomic(file,data,cb){
 const tmp=file+'.tmp-'+process.pid+'-'+Date.now();
 fs.writeFile(tmp,data,err=>{if(err)return cb(err);fs.rename(tmp,file,err2=>{if(err2)fs.unlink(tmp,()=>{});cb(err2||null);});});
}
function readBody(req,res,cb){
 const chunks=[];let size=0,done=false;
 req.on('data',d=>{if(done)return;size+=d.length;if(size>MAX_SAVE){done=true;json(res,413,{ok:false,error:'That save is larger than the server will take.'});req.destroy();return;}chunks.push(d);});
 req.on('end',()=>{if(!done){done=true;cb(Buffer.concat(chunks));}});
 req.on('error',()=>{if(!done){done=true;json(res,400,{ok:false,error:'The save did not arrive.'});}});
}
function listSaves(res){
 ensureDir(SAVES,err=>{
  if(err)return json(res,500,{ok:false,error:err.message});
  fs.readdir(SAVES,(err2,files)=>{
   if(err2)return json(res,500,{ok:false,error:err2.message});
   const metas=files.filter(f=>f.endsWith('.meta.json'));
   const out=[];let left=metas.length;
   if(!left)return json(res,200,{ok:true,dir:SAVES,saves:[]});
   for(const f of metas)fs.readFile(path.join(SAVES,f),'utf8',(e,t)=>{
    if(!e)try{const m=JSON.parse(t);if(m&&m.id&&fs.existsSync(path.join(SAVES,m.id+'.cinder.gz')))out.push(m);}catch(_){}
    if(--left===0)json(res,200,{ok:true,dir:SAVES,saves:out});
   });
  });
 });
}
function pruneTrash(){
 fs.readdir(TRASH,(err,files)=>{
  if(err)return;
  const saves=files.filter(f=>f.endsWith('.cinder.gz')).map(f=>({f,t:(()=>{try{return fs.statSync(path.join(TRASH,f)).mtimeMs;}catch(e){return 0;}})()}))
   .sort((a,b)=>b.t-a.t);
  for(const {f} of saves.slice(KEEP_TRASH)){fs.unlink(path.join(TRASH,f),()=>{});fs.unlink(path.join(TRASH,f.replace(/\.cinder\.gz$/,'.meta.json')),()=>{});}
 });
}
function savesRoute(req,res,name){
 if(!isLocal(req))return json(res,403,{ok:false,error:'Saves are only kept for this machine.'});
 const rest=name.slice('/__saves'.length).replace(/^\/+/,'');
 if(!rest){
  if(req.method!=='GET')return json(res,405,{ok:false,error:'List with GET.'});
  return listSaves(res);
 }
 if(!SAVE_ID.test(rest))return json(res,400,{ok:false,error:'Not a save name this server keeps.'});
 const data=path.join(SAVES,rest+'.cinder.gz'),meta=path.join(SAVES,rest+'.meta.json');
 if(req.method==='GET'){
  return fs.readFile(data,(err,buf)=>{
   if(err)return json(res,404,{ok:false,error:'There is no such save.'});
   res.writeHead(200,{'Content-Type':'application/json','Content-Encoding':'gzip','Cache-Control':'no-store'});res.end(buf);
  });
 }
 if(req.method==='PUT'){
  const q=new URL(req.url,'http://localhost').searchParams;
  const from=q.get('copyFrom');
  return ensureDir(SAVES,err=>{
   if(err)return json(res,500,{ok:false,error:err.message});
   /* A backup is the save as it stood, copied whole: the bytes are not touched, only its description. */
   if(from){
    if(!SAVE_ID.test(from))return json(res,400,{ok:false,error:'Not a save name this server keeps.'});
    return readBody(req,res,body=>{
     let patch={};try{patch=body.length?JSON.parse(body.toString('utf8')):{};}catch(e){return json(res,400,{ok:false,error:'The description is not JSON.'});}
     fs.readFile(path.join(SAVES,from+'.cinder.gz'),(e1,gz)=>{
      if(e1)return json(res,404,{ok:false,error:'There is no such save to copy.'});
      fs.readFile(path.join(SAVES,from+'.meta.json'),'utf8',(e2,mt)=>{
       let m={};try{m=e2?{}:JSON.parse(mt);}catch(_){}
       const out={...m,...patch,id:rest};
       writeAtomic(data,gz,e3=>{
        if(e3)return json(res,500,{ok:false,error:e3.message});
        writeAtomic(meta,JSON.stringify(out),e4=>e4?json(res,500,{ok:false,error:e4.message}):json(res,200,{ok:true,meta:out}));
       });
      });
     });
    });
   }
   readBody(req,res,body=>{
    let env;
    try{env=JSON.parse(body.toString('utf8'));}catch(e){return json(res,400,{ok:false,error:'That is not a save: it is not JSON.'});}
    if(!env||env.format!=='cinderline-campaign'||!env.campaign||!Array.isArray(env.campaign.roster))
     return json(res,400,{ok:false,error:'That is not a campaign save.'});
    const m={...(env.meta||{}),id:rest,campaignId:env.campaignId||null,kind:env.kind||'manual',label:env.label||'',
     savedAt:env.savedAt||new Date().toISOString(),edition:env.edition||null,checksum:env.checksum||null,size:body.length};
    zlib.gzip(body,{level:6},(e1,gz)=>{
     if(e1)return json(res,500,{ok:false,error:e1.message});
     m.stored=gz.length;
     writeAtomic(data,gz,e2=>{
      if(e2)return json(res,500,{ok:false,error:e2.message});
      writeAtomic(meta,JSON.stringify(m),e3=>e3?json(res,500,{ok:false,error:e3.message}):json(res,200,{ok:true,meta:m,dir:SAVES}));
     });
    });
   });
  });
 }
 if(req.method==='DELETE'){
  return ensureDir(TRASH,err=>{
   if(err)return json(res,500,{ok:false,error:err.message});
   const stamp=new Date().toISOString().replace(/[:.]/g,'-');
   fs.rename(data,path.join(TRASH,rest+'.'+stamp+'.cinder.gz'),e1=>{
    if(e1&&e1.code!=='ENOENT')return json(res,500,{ok:false,error:e1.message});
    fs.rename(meta,path.join(TRASH,rest+'.'+stamp+'.meta.json'),()=>{pruneTrash();json(res,200,{ok:true,trashed:!e1});});
   });
  });
 }
 return json(res,405,{ok:false,error:'GET, PUT or DELETE.'});
}

/* ---- maps ---------------------------------------------------------------------------------------------
   A map drawn on the sand table (map-shelf.ts) is a plain JSON file in `maps/` beside the game, one item a line: it can
   be read, changed by hand, copied and sent. The same rules as the saves: this machine only, PUT and DELETE alone change
   anything, and a deleted map goes to `maps/trash/`. */
const MAPS=process.env.CINDERLINE_MAPS?path.resolve(process.env.CINDERLINE_MAPS):path.join(__dirname,'maps'),MAX_MAP=16*1024*1024;
function mapsRoute(req,res,name){
 if(!isLocal(req))return json(res,403,{ok:false,error:'Maps are only kept for this machine.'});
 const rest=name.slice('/__maps'.length).replace(/^\/+/,'');
 if(!rest){
  if(req.method!=='GET')return json(res,405,{ok:false,error:'List with GET.'});
  return fs.readdir(MAPS,(err,files)=>{
   const list=err?[]:files.filter(f=>f.endsWith('.json')),out=[];let left=list.length;
   if(!left)return json(res,200,{ok:true,dir:MAPS,maps:[]});
   for(const f of list)fs.readFile(path.join(MAPS,f),'utf8',(e,t)=>{
    if(!e)try{const m=JSON.parse(t);if(m&&m.format==='cinderline-map')out.push({id:f.slice(0,-5),name:String(m.name||''),note:String(m.note||'').slice(0,300),
     saved:m.saved||fs.statSync(path.join(MAPS,f)).mtime.toISOString(),thumb:typeof m.thumb==='string'&&m.thumb.length<200000?m.thumb:null,items:Array.isArray(m.items)?m.items.length:0,base:m.base||null,size:t.length});}catch(_){}
    if(--left===0)json(res,200,{ok:true,dir:MAPS,maps:out});
   });
  });
 }
 if(!SAVE_ID.test(rest))return json(res,400,{ok:false,error:'Not a map name this server keeps.'});
 const file=path.join(MAPS,rest+'.json');
 if(req.method==='GET')return fs.readFile(file,(err,buf)=>{if(err)return json(res,404,{ok:false,error:'There is no such map.'});res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(buf);});
 if(req.method==='PUT')return ensureDir(MAPS,err=>{
  if(err)return json(res,500,{ok:false,error:err.message});
  readBody(req,res,body=>{
   if(body.length>MAX_MAP)return json(res,413,{ok:false,error:'That map is larger than the server will take.'});
   let m;try{m=JSON.parse(body.toString('utf8'));}catch(e){return json(res,400,{ok:false,error:'That is not a map: it is not JSON.'});}
   if(!m||m.format!=='cinderline-map'||!Array.isArray(m.items))return json(res,400,{ok:false,error:'That is not a map.'});
   writeAtomic(file,body,e=>e?json(res,500,{ok:false,error:e.message}):json(res,200,{ok:true,dir:MAPS,size:body.length}));
  });
 });
 if(req.method==='DELETE'){const bin=path.join(MAPS,'trash');return ensureDir(bin,err=>{
  if(err)return json(res,500,{ok:false,error:err.message});
  fs.rename(file,path.join(bin,rest+'.'+new Date().toISOString().replace(/[:.]/g,'-')+'.json'),e=>e&&e.code!=='ENOENT'?json(res,500,{ok:false,error:e.message}):json(res,200,{ok:true,trashed:!e}));
 });}
 return json(res,405,{ok:false,error:'GET, PUT or DELETE.'});
}

/* ---- battles fought beforehand ------------------------------------------------------------------------------
   A battle's file (src/fought-store.ts) is tens of megabytes and is asked for a piece at a time, so a Range is answered with that
   piece, read from the disk as it is sent; asked for whole, it goes as it is read. */
function sendPiece(req,res,file){
 fs.stat(file,(err,s)=>{
  if(err||!s.isFile()){res.writeHead(404);return res.end('Not found');}
  const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||''),head={'Content-Type':'application/octet-stream','Cache-Control':'no-store','Accept-Ranges':'bytes'};
  const some=m&&(m[1]||m[2]),a=!some?0:m[1]?+m[1]:Math.max(0,s.size-+m[2]),b=some&&m[1]&&m[2]?Math.min(+m[2],s.size-1):s.size-1;
  if(some&&a>b){res.writeHead(416,{...head,'Content-Range':'bytes */'+s.size});return res.end();}
  res.writeHead(some?206:200,{...head,'Content-Length':Math.max(0,b-a+1),...(some?{'Content-Range':'bytes '+a+'-'+b+'/'+s.size}:{})});
  if(req.method==='HEAD'||!s.size)return res.end();
  fs.createReadStream(file,{start:a,end:b}).on('error',()=>res.destroy()).pipe(res);
 });
}

const server=http.createServer((req,res)=>{
 /* Isolated (Cores 5.4): the page may then share memory with its worker threads, which is what lets the next step wait
    for sight lines worked out on the machine's other cores (sight-workers.js). Everything the page loads is its own,
    from this folder, so nothing it uses is turned away by it. */
 res.setHeader('Cross-Origin-Opener-Policy','same-origin');res.setHeader('Cross-Origin-Embedder-Policy','require-corp');
 let name;try{name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}catch{res.writeHead(400);return res.end();}
 if(name==='/__cinderline'){res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end(JSON.stringify({folder:__dirname,saves:true}));}
 if(name==='/__saves'||name.startsWith('/__saves/'))return savesRoute(req,res,name);
 if(name==='/__maps'||name.startsWith('/__maps/'))return mapsRoute(req,res,name);
 /* The game is game/. A developer's page helpers, in tools/ beside it when there is one, are served under /tools/. */
 const [dir,rel]=name.startsWith('/tools/')?[TOOLS,name.slice('/tools'.length)]:[root,name==='/'?'/index.html':name];
 const file=path.resolve(dir,'.'+rel);if(!file.startsWith(dir+path.sep)){res.writeHead(403);return res.end();}
 /* The saves are the API's to hand out, not the file server's. */
 if(file===SAVES||file.startsWith(SAVES+path.sep)){res.writeHead(403);return res.end();}
 if(path.extname(file)==='.fought')return sendPiece(req,res,file);
 fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);return res.end('Not found');}res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(data);});});
let port=PORT;
server.on('error',e=>{
 if(e.code==='EADDRINUSE'&&port<PORT+20){
  console.warn('Port '+port+' is taken — probably another copy of the game is being served there. Trying '+(port+1)+'.');
  port++;setTimeout(()=>server.listen(port,'127.0.0.1'),50);return;
 }
 throw e;
});
server.on('listening',()=>console.log('Cinderline ready: http://127.0.0.1:'+port+'\n  serving '+root+'\n  saves in '+SAVES));
server.listen(port,'127.0.0.1');
