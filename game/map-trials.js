/* GENERATED from src/map-trials.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* A drawn map fought many times over (The sand table 7.406), on threads of their own: who wins it, how long it takes, where
   men stand, where they shoot from and where they go down.

   NOTHING IS ESTIMATED. Each round is the battle itself: index.html's scripts up to portraits.js (battle-worker.ts loads
   it the same way), the settings PLAY would launch it with, a seed, and the page's own step. So a round fought here is the
   round PLAY gives for that number, and any one of them can be watched afterwards (sand-study.ts).

   WHAT IS READ. The arena keeps a record of every round as it goes (arena.ts: each man's place twice a second, each time he
   fires, each man down and by whose hand). It is only added up here, on a grid laid over the map. A map over another
   battle's ground has no such record; its men are looked at here at the same half seconds, for where they were and fell.

   The page asks: {settings, seeds, cap}. The thread answers {ready}, then {at} each second of a round (how far it has got),
   {round} for each as it ends, then {done}.
   Under Node the same file is a library (CinderMapTrials.round), for the tests. */
(function(root     ){
'use strict';
const isNode=typeof root.process!=='undefined'&&!!(root.process.versions&&root.process.versions.node)&&typeof root.importScripts==='undefined';
/* the grid: a cell of a metre on a small floor, and never more than about a hundred across */
const grid=(w        ,h        )=>{const s=Math.max(1,Math.ceil(Math.max(w,h)/100)),nx=Math.ceil(w/s),ny=Math.ceil(h/s);return{s,nx,ny};};
const add=(G     ,l     ,x        ,y        ,n        )=>{const i=Math.floor(x/G.s),j=Math.floor(y/G.s);if(i>=0&&j>=0&&i<G.nx&&j<G.ny)l[j*G.nx+i]+=n;};
/* one round, from its first step to its end. `cap` ends one that would go on for ever (a map with no end to it). */
function round(S     ,settings     ,seed        ,cap        ,tell                 ){
 const t0=Date.now();S.settings=JSON.parse(JSON.stringify(settings));
 const sim=new S(seed>>>0);sim.setAutoplay(true);sim.onSound=()=>{};
 const h=sim.stepSeconds||1/60,G=grid(sim.map.w,sim.map.h),n=G.nx*G.ny,went=[new Float32Array(n),new Float32Array(n)],fired=[new Float32Array(n),new Float32Array(n)],falls       =[],up=S.arenaUp||((u     )=>u.alive&&!u.incapacitated);
 const own=!sim.arena,was=new Map             ();let next=0,quiet=0,shots=0,told=t0,k=0;
 /* to where it is decided: what a battle goes on to after that (aftermath.ts: the withdrawal, the hurt fetched in) is minutes
    more, and changes nothing asked here */
 while(!sim.result&&!sim.decided&&sim.time<cap){
  sim.step(h);
  if(own&&sim.time>=next){next+=.5;for(const u of sim.units){if(u.civilian||u.editorRemoved)continue;const ok=!!up(u),b=was.get(u.id);if(ok)add(G,went[u.team],u.x,u.y,.5);if(b===true&&!ok)falls.push([+sim.time.toFixed(1),u.team,+u.x.toFixed(1),+u.y.toFixed(1),null,null]);was.set(u.id,ok);}}
  /* a battle nobody is fighting any more (three minutes with no shot, once there has been one) is over, whatever its clock
     says; the walk before the first shot is as long as the country makes it */
  if(sim.stats&&sim.stats.shots!==shots){shots=sim.stats.shots;quiet=sim.time;}else if(own&&shots&&sim.time-quiet>180)break;
  if(tell&&!(++k&15)&&Date.now()-told>1000){told=Date.now();const left=[0,0];for(const u of sim.units)if(!u.civilian&&!u.editorRemoved&&up(u))left[u.team]++;tell({seed:seed>>>0,time:+sim.time.toFixed(1),shots,left});}
 }
 const A=sim.arena,R=A&&A.rec,V=R&&R.review,at=(id     )=>sim.unitById?sim.unitById(id):sim.units[id];
 if(R){
  if(V){for(const id in V.tracks){const m=R.men[id],k=V.tracks[id];if(!m)continue;for(let i=0;i<k.length;i+=6)if(k[i+4]<2)add(G,went[m.team],k[i+1],k[i+2],V.dt);}
   for(const f of V.fire){const m=R.men[f[1]];if(m)add(G,fired[m.team],f[3],f[4],f[7]||1);}}
  for(const l of R.log)if(l.k==='down'){const m=R.men[l.id];if(!m)continue;let from     =null;
   /* who put him there, and from where: the hit on him nearest his going down */
   if(V)for(let i=V.hits.length-1;i>=0;i--){const q=V.hits[i];if(q[2]===l.id&&q[0]<=l.t+.05){if(q[4]!=null)from=[q[4],q[5]];break;}}
   if(!from&&l.by!=null){const u=at(l.by);if(u)from=[+u.x.toFixed(1),+u.y.toFixed(1)];}
   falls.push([+l.t.toFixed(1),m.team,+l.x.toFixed(1),+l.y.toFixed(1),from?from[0]:null,from?from[1]:null]);}
 }
 const men=[0,0],left=[0,0];for(const u of sim.units){if(u.civilian||u.editorRemoved)continue;men[u.team]++;if(up(u))left[u.team]++;}
 const Z=sim.decided||{},end=sim.result||Z.result||null,win=A&&A.winner!=null?A.winner:end==='VICTORY'?0:end==='DEFEAT'?1:-1;
 return{seed:seed>>>0,win,result:end,why:String(sim.endReason||Z.reason||''),time:+sim.time.toFixed(1),men,left,shots:sim.stats?sim.stats.shots:0,falls,grid:G,went,fired,first:R&&R.first?{sight:R.first.sight?+R.first.sight.t.toFixed(1):null,shot:R.first.shot?+R.first.shot.t.toFixed(1):null}:null,ms:Date.now()-t0};
}
root.CinderMapTrials={round,grid};
if(isNode||typeof root.document!=='undefined')return;
/* ---- the thread ------------------------------------------------------------------------------------------------------------ */
try{
 const x=new XMLHttpRequest();x.open('GET','index.html',false);x.send(null);
 const list=[...String(x.responseText).matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]),end=list.indexOf('portraits.js');
 root.importScripts(...list.slice(0,end<0?list.length:end));
 const S=root.CinderSim.Simulation;
 /* (a few men's sight lines are worked out here: more threads than this one would only stand in each other's way) */
 if(S.sightWorkerPool&&!S.sightWorkerPool.started)S.sightWorkerPool.started=true;
 const queue       =[];let busy=false;
 const next=()=>{if(busy)return;const j=queue.shift();if(!j){root.postMessage({t:'done'});return;}busy=true;
  try{const r=round(S,j.settings,j.seed,j.cap,(at     )=>root.postMessage({t:'at',job:j.job,at}));root.postMessage({t:'round',job:j.job,round:r},[...r.went,...r.fired].map((a     )=>a.buffer));}
  catch(e     ){root.postMessage({t:'error',job:j.job,seed:j.seed,message:String(e&&e.message||e)});}
  busy=false;setTimeout(next,0);};   // (a breath between two, so that a stop is heard)
 root.onmessage=(e     )=>{const m=e.data||{};if(m.t==='fight'){for(const s of m.seeds)queue.push({settings:m.settings,seed:s,cap:m.cap||900,job:m.job});next();}else if(m.t==='stop')queue.length=0;};
 root.postMessage({t:'ready'});
}catch(e     ){root.postMessage({t:'error',message:String(e&&e.message||e)});}
})(typeof globalThis!=='undefined'?globalThis:this);

               
