/* GENERATED from src/sight-worker.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Cores 5.4 — one of the machine's other cores, answering sight lines (sight-workers.js sends them).

   It loads the same files the battle is made of — the page's own list, up to the first file that draws anything —
   and keeps a copy of the battlefield's geometry: the structures and which of them are standing, the ground and what
   is dug into it, the water, the vehicles where they are now. Each batch it is sent the vehicles as they are, any
   structure that has gone, and a range of lines; it answers them with the battle's own line-of-sight code on the
   copy, writes the answers into memory the battle shares, and says it has finished. Same code, same geometry: the
   same answers the battle would have got working them out itself.

   Engine 6.0: the lines are the batch's pairs of looker and target (sight-lines.js), worked out by the battle's own
   solveSightLines on this copy, with the men looked at as stand-ins by id and the vehicles as this copy's. */
'use strict';
const isNode=typeof process!=='undefined'&&process.versions&&process.versions.node&&typeof importScripts==='undefined';
let port=null,root=null,up=null;
if(isNode){
 const wt=require('node:worker_threads'),path=require('node:path'),fs=require('node:fs');
 port=wt.parentPort;root=wt.workerData.root;up=wt.workerData.up?new Int32Array(wt.workerData.up):null;
 for(const [,f] of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(root,f));}
}else{
 /* Seed 7.1: started from a blob inside the battle worker, it is told where the game is (sight-workers.js nestedWorker). */
 const B=self.CINDER_BASE||'';
 const xhr=new XMLHttpRequest();xhr.open('GET',B+'index.html',false);xhr.send(null);
 const list=[...String(xhr.responseText).matchAll(/<script src="([^"]+)"/g)].map(m=>B+m[1]);
 const stop=list.indexOf(B+'portraits.js');importScripts(...list.slice(0,stop<0?list.length:stop));
 port=self;
}
const S=globalThis.CinderSim.Simulation;
let R     =null,V     =null,C     =null,hints     =null;
const T       =[],IGN       =[];
function world(w     ){
 R=Object.create(S.prototype);
 Object.assign(R,w.terrain);
 S.relinkRelief(R,w);   // (Clear air 7.174) the relief sent as numbers, and what points at it pointed at it again
 if(R.duelGround&&S.duelGroundOn)S.duelGroundOn(R);   // a duel's raised ground (duel-arenas.js), as the battle has it
 /* (Clear air 7.174) The structures come as numbers in memory the threads share, and are made into objects here, on
    this core (sight-workers.js packRecords); or as objects, as before. */
 R.map=w.map;R.objects=w.pack?S.unpackRecords(w.pack):w.objects;R.vehicles=[];R.transports=[];R.units=[];R.zones=[];R.smokes=[];R.time=0;R.tick=0;
 R.unitById=standIn;ROWS.clear();
 /* Each structure's box as the battle keeps it, raised on the ground as it was when the battle made it (Engine 6.0). */
 for(const o of R.objects){if(o.wb)o._wb=o.wb;delete o.wb;}
 /* The grid's version counts its rebuilds, as the battle's does: sim-fastpath.js keeps its copy of the grid against
    it, and a copy that never set it counted from undefined to NaN, which never equals itself (Engine 6.0). */
 R.gridVersion=0;
 if(hints)R._losHints=hints;
 /* The structure grid as the battle last built it: from the structures that were standing then. */
 const hp=R.objects.map((o     )=>o.hp);
 R.objects.forEach((o     ,i     )=>{o.hp=w.builtWith[i]?1:0;});
 R.rebuildSpatial();
 R.objects.forEach((o     ,i     )=>{o.hp=hp[i];});
}
function apply(b     ){
 if(b.gone)for(const [i,hp] of b.gone)if(R.objects[i])R.objects[i].hp=hp;
 /* The hulls as they are, each with the box the battle keeps for it if it keeps one (Engine 6.0). */
 R.vehicles.length=b.vehicles.length;
 b.vehicles.forEach((v     ,i     )=>{const o     =R.vehicles[i]||(R.vehicles[i]={});Object.assign(o,v);if(v.wb)o._wb=v.wb;});
 R.transports.length=b.transports.length;
 b.transports.forEach((t     ,i     )=>{const o     =R.transports[i]||(R.transports[i]={});Object.assign(o,t);if(t.wb)o._wb=t.wb;});
}
/* Faces in the crowd 7.37.24: a row of the infected's store is looked at by its id, S.Z_BASE (2^24) and up. Its stand-in is kept
   apart from the men's: an index that high in R.units would make the list sixteen million long, and the wall table is
   sized by the men there are (sim-fastpath.js losHints). unitById answers both as the battle's does (sim.js: a man by his
   place in the list, a row by its id), so the fast walk takes a row as it takes a man. */
const ZB=S.Z_BASE||16777216,ROWS=new Map();
const unitOf     =(id     )=>id>=ZB?(ROWS.get(id)||(ROWS.set(id,{id}),ROWS.get(id))):R.units[id]||(R.units[id]={id});
function standIn(id     ){return typeof id==='number'&&id>=ZB?ROWS.get(id):R.units[id];}
function solve(from     ,to     ,nL     ,nT     ){
 /* Every man looked at has his stand-in before the wall table is sized (it is sized by the men there are). */
 T.length=nT;for(let c=0;c<nT;c++)T[c]=V.kind[c]===1?R.vehicles[V.tid[c]]:unitOf(V.tid[c]);
 IGN.length=nL;for(let r=0;r<nL;r++){const g     =V.ign[r];IGN[r]=g>=0?R.vehicles[g]:null;}
 const B     ={nT,eyes:V.eyes,bodies:V.bodies,leans:V.leans,hasLean:V.hasLean,lt:V.lt,tt:V.tt,self:V.self,lid:V.lid,reach:V.reach,dup:false,L:null};
 R.solveSightLines(B,T,IGN,V.answers,from,to);
}
const onMessage     =(m     )=>{
 const d=isNode?m:m.data;
 if(d.type==='world'){world(d.world);return;}
 /* The grid as the battle rebuilt it, with whatever it reshaped since (a car flattened, a hedge cut back) reshaped
    here first (Engine 6.0). */
 if(d.type==='grid'){if(d.boxes)for(const [i,b] of d.boxes)if(R.objects[i])Object.assign(R.objects[i],b);
  R.objects.forEach((o     ,i     )=>{o.hp=d.builtWith[i]?1:0;});R.rebuildSpatial();R.objects.forEach((o     ,i     )=>{o.hp=d.hp[i];});return;}
 if(d.type==='buffers'){V=S.sightViews(d.f,d.i,d.a,d.capL,d.capT);C=new Int32Array(d.c);return;}
 if(d.type==='hints'){hints={w:d.w,tab:new Int32Array(d.buf)};if(R)R._losHints=hints;return;}
 if(d.type==='batch'){
  apply(d);
  solve(d.from,d.to,d.nL,d.nT);
  Atomics.add(C,0,1);Atomics.notify(C,0);
 }
};
if(isNode)port.on('message',onMessage);else port.onmessage=onMessage;
if(up)Atomics.add(up,0,1);
port.postMessage({type:'ready'});
