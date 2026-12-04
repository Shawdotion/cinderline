/* GENERATED from src/director-stream.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Battle Director, part one: the event stream and an eye for a moment (the brief: "a minimalistic indicator ... to
   quickly jump to other interesting povs, or a way to see whos firing ... or perhaps some type of battle dashboard").

   A battle of three hundred men has thirty things happening in it at once, and the map draws them all the same size.
   This keeps what happens, as it happens, and works out where to look. director.js draws it.

     THE STREAM    a ring of the battle's events, the last 8,192 (half a minute of a battalion's firefight): each round
                   fired and by whom, at whom; where rounds struck; each wound, and whose round it was; each man down and
                   each death; bursts; blows in hand to hand; bites; breaches; a police officer's task and his shouted
                   commands; a townsman's gun coming out; the dispatcher on the air; the battle's log. Each is written by a
                   wrapper round the method that does the thing, after it has done it.
     INTEREST      each man's, from what is happening to him and round him: rounds he fires, rounds fired at him, rounds
                   striking near him, his wounds and the wounds he gives, going down, a blow, a bite, a burst or a breach
                   beside him, how far under fire he is, a crowd of the infected on him, a man with the enemy in sight and
                   no friend within 40 m. It falls away by e every 8 s of battle, so a man is interesting while it lasts.
     THE MOMENTS   the five most interesting men at least 12 m from each other (one moment is one place), each in a line.
     HIS CARD      what a man pinned to the roster shows: heart, stress, blood, rounds, posture, intent, shots, hits and
                   kills, distance covered, his body.
     THE COUNT     rounds a minute by side, hit rates, men down and dead over time, rounds left, the infected on the map,
                   911 calls a minute where there is a town, and where the shots are fired from.

   READ-ONLY. Nothing in the simulation reads any of it, and nothing here writes the simulation: what is kept is kept
   beside each battle (a WeakMap), the wrappers call through with what they were given and hand back what came back, and
   fields are read as fields, never through a method that makes or caches something the first time it is asked (a man's
   person, his body, a townsman's arms, the men index): a man without one yet shows without it. test-director.cjs fights
   the same battles with and without this loaded, reading every card as it goes. */
(function(root){
'use strict';
const CS=root.CinderSim;if(!CS||!CS.Simulation)return;
const S=CS.Simulation,P=S.prototype;
const CAP=8192,ROW=16777216;
const K={shot:1,impact:2,wound:3,down:4,dead:5,blast:6,melee:7,breach:8,bite:9,police:10,shout:11,armed:12,log:13,surge:14,cutoff:15,radio:16,task:17};
const DIR={on:true,tau:8,tick:.25,cell:8,near:4,sep:12,top:5,trail:120,
 /* What each thing is worth to the eye, in the units the decay runs in: a shot about a third, a wound six to ten,
    a man down twelve. A rate (under fire, a crowd on him, cut off, in hand to hand) is so much a second. */
 w:{shot:.35,shotAt:.5,near:.6,wound:6,woundSev:4,woundBy:2.5,down:12,dead:3,melee:6,bite:8,blast:4,breach:5,police:1.5,shout:1,
  armed:4,suppression:1.2,crowd:.5,crowdFrom:4,surge:8,cut:.8,cutM:40,inMelee:3},
 bin:10,bins:60,heat:48,heatTau:120,stats:{events:0,updates:0,ms:0}};
S.directorModel=DIR;

/* ---- the state kept beside each battle -------------------------------------------------------------------------- */
const STATES=new WeakMap();let lastSim     =null,lastSt     =null;
function stateOf(sim     ){
 if(sim===lastSim)return lastSt;
 let St=STATES.get(sim);
 if(!St){St=fresh(sim);STATES.set(sim,St);}
 lastSim=sim;lastSt=St;return St;
}
function fresh(sim     ){
 return{sim,n:0,k:new Uint8Array(CAP),t:new Float64Array(CAP),a:new Int32Array(CAP),b:new Int32Array(CAP),
  x:new Float32Array(CAP),y:new Float32Array(CAP),v:new Float32Array(CAP),side:new Int8Array(CAP),text:new Array(CAP).fill(null),
  wound:{u:-1,tick:-1,by:-1},why:new Map(),cursor:0,lastT:null,N:0,m:null,g:{w:0,h:0,head:null,inf:null,next:new Int32Array(64)},
  top:[],seen0:new Set(),armedSeen:new Set(),radioSeen:null,trails:new Map(),infected:0,tasks:new Map(),taskN:0,
  tot:{shots:[0,0,0,0],hits:[0,0,0,0],down:[0,0,0,0],dead:[0,0,0,0],rounds:[0,0,0,0],men:[0,0,0,0]},
  bins:[],heat:new Float32Array(DIR.heat*DIR.heat),phones:null,tick:0};
}
function push(St     ,kind     ,t     ,a     ,b     ,x     ,y     ,v     ,side     ,text     ){
 const i=St.n%CAP;
 St.k[i]=kind;St.t[i]=t;St.a[i]=a;St.b[i]=b;St.x[i]=+x||0;St.y[i]=+y||0;St.v[i]=+v||0;St.side[i]=side;St.text[i]=text||null;
 St.n++;DIR.stats.events++;
}
const idOf=(e     )=>e&&typeof e.id==='number'?e.id:-1;
/* 0 the blue side, 1 the red, 2 townspeople and anybody else, 3 the infected. */
const sideOf=(e     )=>!e?2:e.zombie||e.isRow?3:e.civilian?2:e.team===0?0:e.team===1?1:2;
function unitAt(sim     ,id     ){if(typeof id!=='number'||id<0||id>=ROW)return null;const u=sim.units[id];return u&&u.id===id?u:null;}

/* ---- the wrappers: each calls through, then notes what happened ------------------------------------------------- */
function wrap(name     ,make     ){const base=P[name];if(typeof base==='function')P[name]=make(base);}
wrap('shoot',(base     )=>function(           u     ,target     ){
 const s=this.stats,n0=s?s.shots:0,r=base.apply(this,arguments);
 if(DIR.on&&s&&s.shots>n0&&u)try{
  push(stateOf(this),K.shot,this.time,idOf(u),idOf(target),u.x,u.y,s.shots-n0,u.vehicle?(u.team===1?1:0):sideOf(u),u.vehicle?String(u.id):null);
 }catch(e){}
 return r;
});
wrap('addWound',(base     )=>function(           u     ,region     ,severity     ,cause     ,energy     ,owner     ){
 const n0=u&&u.wounds?u.wounds.length:0,r=base.apply(this,arguments);
 if(DIR.on&&u&&u.wounds&&u.wounds.length>n0)try{
  const St=stateOf(this),W=St.wound,by=typeof owner==='number'?owner:-1;
  /* One round or one burst makes a track and what it did inside: one hit, however many wounds. */
  const first=!(W.u===u.id&&W.tick===this.tick&&W.by===by);W.u=u.id;W.tick=this.tick;W.by=by;
  push(St,K.wound,this.time,idOf(u),by,u.x,u.y,+severity||0,sideOf(u),(region||'')+'|'+(cause||'')+'|'+(first?1:0));
 }catch(e){}
 return r;
});
/* (6.3.4) The infected's own injury path (zbody.js zInjure: by parts, no wound model, so addWound never hears it): a
   round or a blow on one of them is a hit for the man it came from, so the count's hits and hit rate are true in an
   outbreak too (they read 0 % there before). */
wrap('zInjure',(base     )=>function(           u     ,hp     ,E     ,kind     ,from     ){
 const wasDead=!!(u&&u.dead),r=base.apply(this,arguments);
 if(DIR.on&&u&&!wasDead)try{
  const St=stateOf(this),W=St.wound,by=typeof from==='number'?from:from&&typeof from.id==='number'?from.id:-1;
  const first=!(W.u===u.id&&W.tick===this.tick&&W.by===by);W.u=u.id;W.tick=this.tick;W.by=by;
  push(St,K.wound,this.time,idOf(u),by,u.x,u.y,Math.min(1.5,(+E||0)/1200),3,((hp&&hp.region)||'')+'|'+(kind||'')+'|'+(first?1:0));
 }catch(e){}
 return r;
});
wrap('incapacitate',(base     )=>function(           u     ,dead     ,reason     ){
 const wasAlive=!!(u&&u.alive),wasDead=!!(u&&u.dead),r=base.apply(this,arguments);
 if(DIR.on&&u)try{
  if(wasAlive&&!u.alive)push(stateOf(this),K.down,this.time,idOf(u),-1,u.x,u.y,u.dead?1:0,sideOf(u),reason?String(reason):null);
  else if(!wasDead&&u.dead)push(stateOf(this),K.dead,this.time,idOf(u),-1,u.x,u.y,1,sideOf(u),reason?String(reason):null);
 }catch(e){}
 return r;
});
wrap('meleeAttack',(base     )=>function(           a     ,d     ){
 const r=base.apply(this,arguments);
 if(DIR.on&&r&&a&&d)try{push(stateOf(this),K.melee,this.time,idOf(a),idOf(d),a.x,a.y,1,sideOf(a),r.outcome?String(r.outcome):null);}catch(e){}
 return r;
});
wrap('exposeBite',(base     )=>function(           u     ,part     ,by     ){
 const had=!!(u&&u.exposure),r=base.apply(this,arguments);
 if(DIR.on&&r&&u)try{push(stateOf(this),K.bite,this.time,idOf(u),typeof by==='number'?by:-1,u.x,u.y,had?0:1,sideOf(u),part?String(part):null);}catch(e){}
 return r;
});
wrap('sound',(base     )=>function(           type     ,p     ){
 const r=base.apply(this,arguments);
 if(DIR.on&&p)try{
  if(type==='impact'||type==='ricochet')push(stateOf(this),K.impact,this.time,-1,-1,p.x,p.y,1,-1,null);
  else if(type==='blast')push(stateOf(this),K.blast,this.time,typeof p.owner==='number'?p.owner:-1,-1,p.x,p.y,p.blastScale||1,p.team===0?0:p.team===1?1:2,null);
  else if(type==='breach')push(stateOf(this),K.breach,this.time,-1,-1,p.x,p.y,1,-1,null);
 }catch(e){}
 return r;
});
wrap('policeErrand',(base     )=>function(           u     ,at     ,why     ){
 const r=base.apply(this,arguments);
 if(DIR.on&&u&&why)try{
  const St=stateOf(this);
  if(St.why.get(u.id)!==why){St.why.set(u.id,why);push(St,K.police,this.time,idOf(u),-1,u.x,u.y,1,sideOf(u),String(why));}
 }catch(e){}
 return r;
});
wrap('policeSound',(base     )=>function(           kind     ,x     ,y     ,reach     ,by     ){
 const r=base.apply(this,arguments);
 if(DIR.on&&kind==='shout'&&typeof by==='number')try{push(stateOf(this),K.shout,this.time,by,-1,x,y,1,-1,null);}catch(e){}
 return r;
});
wrap('log',(base     )=>function(           title     ,body     ){
 const r=base.apply(this,arguments);
 if(DIR.on)try{push(stateOf(this),K.log,this.time,-1,-1,0,0,0,-1,String(title||'')+(body?' — '+body:''));}catch(e){}
 return r;
});
/* (6.3.4) Bring him in (bring-in.js) and the detachments' tasks it hands on to (extraction.js's star, hunters.js's
   snatch): every line a task says, as it says it — the order taken, how it goes, how it ends. A K.task event each, with
   the man it is for (a), the task's own number here (b), and v 1 for its first line, 2 for its last; the task itself in
   St.tasks, its fields copied (kind, team, whom, state, open, result, its last twelve lines). Heard, never asked: the
   order is the player's, given through sim.orderBringIn (director.js HUNT, or bring-in-ui.js's row on a card). */
const TASKS_KEPT=40;
function heardTask(sim     ,task     ,line     ,kind     ,targetId     ,team     ,target     ){
 const St=stateOf(sim);
 let r=St.tasks.get(task.id);const first=!r;
 if(!r){
  r={id:task.id,n:++St.taskN,kind,team:String(team||''),target:String(target||''),targetId:typeof targetId==='number'?targetId:-1,
   at:+sim.time||0,state:'',open:true,result:null,closedAt:null,lines:[],obj:task};
  St.tasks.set(task.id,r);
  if(St.tasks.size>TASKS_KEPT)for(const [k,o] of St.tasks)if(!o.open){St.tasks.delete(k);break;}
 }
 r.state=String(task.state||r.state||'');
 if(line){r.lines.unshift({t:+sim.time||0,line:String(line)});if(r.lines.length>12)r.lines.pop();}
 let last=false;
 if(r.open&&task.open===false){r.open=false;r.result=task.result||r.state||'DONE';r.closedAt=+sim.time||0;last=true;}
 push(St,K.task,+sim.time||0,r.targetId,r.n,0,0,first?1:last?2:0,0,line?String(line):r.result);
}
wrap('bringInSay',(base     )=>function(           task     ,line     ){
 const r=base.apply(this,arguments);
 if(DIR.on&&task&&task.id!=null)try{heardTask(this,task,line,task.kind,task.targetId,task.teamName,task.targetName);}catch(e){}
 return r;
});
wrap('huntSay',(base     )=>function(           task     ,line     ){
 const r=base.apply(this,arguments);
 if(DIR.on&&task&&task.id!=null)try{heardTask(this,task,line,task.friendly?'SECURE':'CAPTURE',task.targetId,task.detachment,task.targetName);}catch(e){}
 return r;
});
/* extraction.js's narrate (a hunt's goes on to huntSay, heard above). */
wrap('narrate',(base     )=>function(           task     ,line     ){
 const r=base.apply(this,arguments);
 if(DIR.on&&task&&task.id!=null&&task.kind!=='hunt'&&task.casualtyId!=null)try{heardTask(this,task,line,'RECOVER',task.casualtyId,task.detachment,task.casualtyName);}catch(e){}
 return r;
});
/* A task that ended without a word, or whose state moved on between its lines: read from its own fields. */
function tasksWatch(St     ,sim     ,now     ){
 for(const r of St.tasks.values()){
  if(!r.open)continue;
  const o=r.obj;if(!o)continue;
  if(o.state)r.state=String(o.state);
  if(o.open===false){r.open=false;r.result=o.result||r.state||'DONE';r.closedAt=now;push(St,K.task,now,r.targetId,r.n,0,0,2,0,r.result);}
 }
}

/* ---- per man: what the eye keeps --------------------------------------------------------------------------------- */
const F32=['I','sh','nr','wSev','dist','px','py','cut'],F64=['wT','dT','mT','bT','biteT','pT','aT','brT','atT','surgeT','cutT','shT'],
 I32=['wBy','mWith','aim','shots','hits','crowd'],U8=['seen','was','down'],STR=['wReg','dWhy','mOut','pWhy'];
function grow(St     ,n     ){
 const m=St.m,cap=m?m.cap:0;
 if(n<=cap)return;
 const c=Math.max(64,n+64,cap*2),M     ={cap:c};
 for(const k of F32){M[k]=new Float32Array(c);if(m)M[k].set(m[k]);}
 for(const k of F64){M[k]=new Float64Array(c).fill(-1e9);if(m)M[k].set(m[k]);}
 for(const k of I32){M[k]=new Int32Array(c).fill(k==='shots'||k==='hits'||k==='crowd'?0:-1);if(m)M[k].set(m[k]);}
 for(const k of U8){M[k]=new Uint8Array(c);if(m)M[k].set(m[k]);}
 for(const k of STR){M[k]=new Array(c).fill(null);if(m)for(let i=0;i<cap;i++)M[k][i]=m[k][i];}
 St.m=M;
}

/* ---- the grid the update finds men by (its own: the simulation's index is not asked) ---------------------------- */
function grid(St     ,sim     ){
 const G=St.g,c=DIR.cell,mw=(sim.map&&sim.map.w)||400,mh=(sim.map&&sim.map.h)||400;
 const w=Math.ceil(mw/c)+2,h=Math.ceil(mh/c)+2,units=sim.units,n=units.length;
 if(!G.head||G.w!==w||G.h!==h){G.w=w;G.h=h;G.head=new Int32Array(w*h);G.inf=new Uint16Array(w*h);}
 if(G.next.length<n)G.next=new Int32Array(n+64);
 G.head.fill(-1);G.inf.fill(0);
 let inf=0;
 for(let i=0;i<n;i++){
  const u=units[i];if(!u||u.editorRemoved)continue;
  if(u.zombie){if(u.alive){inf++;const k=cellOf(G,u.x,u.y);if(G.inf[k]<65535)G.inf[k]++;}continue;}
  if(!u.alive)continue;
  const k=cellOf(G,u.x,u.y);G.next[i]=G.head[k];G.head[k]=i;
 }
 /* The infected as rows of the store (Stage 2): on, and not dead. */
 const Z=sim.Z,zc=Z&&Z.c;
 if(zc&&zc.flag){const zn=Z.n|0;for(let i=0;i<zn;i++){const f=zc.flag[i];if(!(f&1)||(f&1024))continue;inf++;const k=cellOf(G,zc.x[i],zc.y[i]);if(G.inf[k]<65535)G.inf[k]++;}}
 St.infected=inf;
}
function cellOf(G     ,x     ,y     ){
 let cx=Math.floor((+x||0)/DIR.cell)+1,cy=Math.floor((+y||0)/DIR.cell)+1;
 cx=cx<0?0:cx>=G.w?G.w-1:cx;cy=cy<0?0:cy>=G.h?G.h-1:cy;
 return cy*G.w+cx;
}
/* Every live man within r of (x, y): fn(i, d). */
function near(St     ,sim     ,x     ,y     ,r     ,fn     ){
 const G=St.g;if(!G.head)return;
 const c=DIR.cell,cx=Math.floor(x/c)+1,cy=Math.floor(y/c)+1,R=Math.ceil(r/c),units=sim.units;
 for(let gy=Math.max(0,cy-R);gy<=Math.min(G.h-1,cy+R);gy++)for(let gx=Math.max(0,cx-R);gx<=Math.min(G.w-1,cx+R);gx++){
  for(let i=G.head[gy*G.w+gx];i>=0;i=G.next[i]){const u=units[i],d=Math.hypot(u.x-x,u.y-y);if(d<=r)fn(i,d);}
 }
}

function friendWithin(St     ,sim     ,u     ,self     ,r     ){
 const G=St.g,c=DIR.cell,cx=Math.floor(u.x/c)+1,cy=Math.floor(u.y/c)+1,R=Math.ceil(r/c),units=sim.units,r2=r*r;
 for(let ring=0;ring<=R;ring++)for(let gy=cy-ring;gy<=cy+ring;gy++){
  if(gy<0||gy>=G.h)continue;
  const edge=gy===cy-ring||gy===cy+ring;
  for(let gx=cx-ring;gx<=cx+ring;gx+=edge?1:2*ring||1){
   if(gx<0||gx>=G.w)continue;
   for(let i=G.head[gy*G.w+gx];i>=0;i=G.next[i]){if(i===self)continue;const v=units[i];if(v.team!==u.team||v.civilian)continue;const dx=v.x-u.x,dy=v.y-u.y;if(dx*dx+dy*dy<=r2)return true;}
  }
 }
 return false;
}

/* ---- the update: a quarter of a second of battle at a time ------------------------------------------------------- */
function update(sim     ,opts     ){
 const St=stateOf(sim);
 if(!DIR.on||!sim||!sim.units)return St;
 const now=+sim.time||0;
 if(St.lastT==null||now<St.lastT-1){St.lastT=now-DIR.tick;}
 const dt=now-St.lastT;
 if(dt<DIR.tick&&!(opts&&opts.force))return St;
 const t0=typeof performance!=='undefined'?performance.now():Date.now();
 St.lastT=now;St.tick++;
 grow(St,sim.units.length);St.N=sim.units.length;
 grid(St,sim);
 binAt(St,now);
 const M=St.m,N=St.N,e=Math.exp(-dt/DIR.tau),e10=Math.exp(-dt/10);
 for(let i=0;i<N;i++){M.I[i]*=e;M.sh[i]*=e10;M.nr[i]*=e10;}
 const hk=Math.exp(-dt/DIR.heatTau);for(let i=0;i<St.heat.length;i++)St.heat[i]*=hk;
 consume(St,sim,now);
 watch(St,sim,dt,now);
 if(St.tasks.size)tasksWatch(St,sim,now);
 rank(St,sim,now,!!(opts&&opts.honest));
 count(St,sim);
 DIR.stats.updates++;
 const ms=(typeof performance!=='undefined'?performance.now():Date.now())-t0;DIR.stats.ms=DIR.stats.ms*.9+ms*.1;
 return St;
}
/* The count's ten-second bins, each event in the bin of its own moment (a backlog read late still lands where it
   happened), empty bins for quiet stretches, the last ten minutes kept. */
function binAt(St     ,t     ){
 const b=Math.floor(t/DIR.bin),B=St.bins;
 let last=B[B.length-1];
 if(last&&b<=last.b){for(let i=B.length-1;i>=0;i--)if(B[i].b===b)return B[i];return null;}
 for(let k=last?Math.max(last.b+1,b-DIR.bins+1):b;k<=b;k++){
  B.push({b:k,t:k*DIR.bin,shots:[0,0,0,0],hits:[0,0,0,0],down:[0,0,0,0],dead:[0,0,0,0],inf:St.infected,calls:0,answered:0});
  if(B.length>DIR.bins)B.shift();
 }
 return B[B.length-1];
}
function consume(St     ,sim     ,now     ){
 if(St.n-St.cursor>CAP)St.cursor=St.n-CAP;
 const M=St.m,N=St.N,W=DIR.w,units=sim.units;
 const hs=DIR.heat,mw=(sim.map&&sim.map.w)||400,mh=(sim.map&&sim.map.h)||400;
 for(let j=St.cursor;j<St.n;j++){
  const i=j%CAP,k=St.k[i],a=St.a[i],b=St.b[i],t=St.t[i],v=St.v[i],x=St.x[i],y=St.y[i];
  const okA=a>=0&&a<N,okB=b>=0&&b<N,bin=k===K.shot||k===K.wound||k===K.down||k===K.dead?binAt(St,t):null;
  switch(k){
   case K.shot:{
    const side=St.side[i]<0?2:St.side[i];
    if(okA){M.I[a]+=W.shot*Math.min(3,v);M.sh[a]+=v;M.shots[a]+=v;M.aim[a]=b;}
    if(okB){M.I[b]+=W.shotAt;M.atT[b]=t;}
    St.tot.shots[side]+=v;if(bin)bin.shots[side]+=v;
    const hx=Math.floor(x/mw*hs),hy=Math.floor(y/mh*hs);if(hx>=0&&hy>=0&&hx<hs&&hy<hs)St.heat[hy*hs+hx]+=v;
    break;}
   case K.impact:near(St,sim,x,y,DIR.near,(i2     )=>{M.I[i2]+=W.near;M.nr[i2]+=1;});break;
   case K.wound:{
    const parts=(St.text[i]||'').split('|'),first=parts[2]==='1';
    if(okA){M.I[a]+=(first?W.wound:0)+W.woundSev*Math.min(1.5,v);M.wT[a]=t;M.wBy[a]=b;M.wReg[a]=parts[0]||null;M.wSev[a]=first?v:Math.max(M.wSev[a],v);}
    if(first&&b>=0){
     /* A bite or a blow by one of the infected (a row's id) is theirs, not the town's (6.3.4). */
     const by=unitAt(sim,b),bs=by?sideOf(by):b>=ROW?3:2;
     if(okB){M.I[b]+=W.woundBy;M.hits[b]++;}
     St.tot.hits[bs]++;if(bin)bin.hits[bs]++;
    }
    break;}
   case K.down:{const s=St.side[i]<0?2:St.side[i];
    if(okA){M.I[a]+=W.down+(v?W.dead:0);M.dT[a]=t;M.dWhy[a]=St.text[i];M.down[a]=1;}
    St.tot.down[s]++;if(bin)bin.down[s]++;if(v){St.tot.dead[s]++;if(bin)bin.dead[s]++;}
    break;}
   case K.dead:{const s=St.side[i]<0?2:St.side[i];if(okA){M.I[a]+=W.dead;M.dWhy[a]=St.text[i]||M.dWhy[a];}St.tot.dead[s]++;if(bin)bin.dead[s]++;break;}
   case K.blast:{const r=5*Math.max(.3,v);near(St,sim,x,y,r,(i2     ,d     )=>{M.I[i2]+=W.blast*(1-d/r)*Math.min(2,v);M.bT[i2]=t;});break;}
   case K.melee:if(okA){M.I[a]+=W.melee;M.mT[a]=t;M.mWith[a]=b;M.mOut[a]=St.text[i];}if(okB){M.I[b]+=W.melee;M.mT[b]=t;M.mWith[b]=a;M.mOut[b]=St.text[i];}break;
   case K.bite:if(okA){M.I[a]+=W.bite;M.biteT[a]=t;}break;
   case K.breach:near(St,sim,x,y,12,(i2     )=>{M.I[i2]+=W.breach;M.brT[i2]=t;});break;
   case K.police:if(okA){M.I[a]+=W.police;M.pT[a]=t;M.pWhy[a]=St.text[i];}break;
   case K.shout:if(okA){M.I[a]+=W.shout;M.shT[a]=t;}break;
   case K.armed:if(okA){M.I[a]+=W.armed;M.aT[a]=t;}break;
  }
 }
 St.cursor=St.n;
}
/* What is true of a man for as long as it lasts: under fire, in hand to hand, a crowd on him, cut off; and a man
   who went down some other way than the wound model (an infected's body, a fall) is noted down too. */
function watch(St     ,sim     ,dt     ,now     ){
 const M=St.m,N=St.N,W=DIR.w,G=St.g,units=sim.units,seen0=St.seen0;
 seen0.clear();
 for(let i=0;i<N;i++){const u=units[i];if(u&&u.alive&&u.team===0&&!u.zombie){if(u.seen)for(const s of u.seen)seen0.add(s);if(u.sighted)for(const s of u.sighted)seen0.add(s);}}
 for(let i=0;i<N;i++){
  const u=units[i];if(!u||u.editorRemoved)continue;
  if(u.zombie){M.was[i]=u.alive?1:0;continue;}
  if(!u.alive){
   /* Noted as an event, which the next update counts like any other. */
   if(M.was[i]&&!M.down[i]){M.down[i]=1;push(St,K.down,now,i,-1,u.x,u.y,u.dead?1:0,sideOf(u),u.intent||null);}
   M.was[i]=0;continue;
  }
  M.was[i]=1;M.down[i]=0;
  const x=+u.x||0,y=+u.y||0;
  if(M.seen[i]){const d=Math.hypot(x-M.px[i],y-M.py[i]);if(d>.04&&d<40)M.dist[i]+=d;}
  M.px[i]=x;M.py[i]=y;M.seen[i]=1;
  M.I[i]+=W.suppression*(u.suppression||0)*dt;
  const ml=u.melee;if(ml&&(ml.with!=null||ml.grappledBy!=null||ml.grappling!=null))M.I[i]+=W.inMelee*dt;
  /* The infected round him: the nine cells about him, about a dozen metres. */
  let crowd=0;
  if(St.infected){const c=DIR.cell,cx=Math.floor(x/c)+1,cy=Math.floor(y/c)+1;
   for(let gy=Math.max(0,cy-1);gy<=Math.min(G.h-1,cy+1);gy++)for(let gx=Math.max(0,cx-1);gx<=Math.min(G.w-1,cx+1);gx++)crowd+=G.inf[gy*G.w+gx];}
  if(crowd>=W.crowdFrom){M.I[i]+=W.crowd*(crowd-W.crowdFrom+1)*dt;
   if(crowd>=8&&now-M.surgeT[i]>30){M.surgeT[i]=now;M.I[i]+=W.surge;push(St,K.surge,now,i,-1,x,y,crowd,sideOf(u),null);}}
  M.crowd[i]=crowd;
  /* Cut off: the enemy in sight or rounds on him, and none of his own within 40 m. Half the men are looked at on each
     update (each once in half a second), the nearest cells first, and the first friend found ends it. */
  const contact=!u.civilian&&((u.seen&&u.seen.length)||(u.suppression||0)>.3);
  if(!contact)M.cut[i]=0;
  else if((i+St.tick)%2===0)M.cut[i]=friendWithin(St,sim,u,i,W.cutM)?0:W.cutM;
  if(M.cut[i]){M.I[i]+=W.cut*dt;if(now-M.cutT[i]>45){M.cutT[i]=now;push(St,K.cutoff,now,i,-1,x,y,W.cutM,sideOf(u),null);}}
  const tr=St.trails.get(i);if(tr&&St.tick%2===0){const j=tr.n%DIR.trail;tr.x[j]=x;tr.y[j]=y;tr.t[j]=now;tr.vis[j]=u.team===0||seen0.has(i)?1:0;tr.n++;}
 }
 /* A townsman's gun out (civ-arms.js keeps the set; read, never made). */
 const armed=sim._caArmed;
 if(armed&&armed.size)for(const id of armed)if(!St.armedSeen.has(id)){St.armedSeen.add(id);const u=unitAt(sim,id);push(St,K.armed,now,id,-1,u?u.x:0,u?u.y:0,1,2,null);}
 /* The dispatcher on the air (dispatch.js keeps the last 120 lines). */
 const D=sim.dispatch,L=D&&D.log;
 if(L&&L.length){let j=L.length;if(St.radioSeen)for(j=L.length-1;j>=0&&L[j]!==St.radioSeen;j--);else j=-1;
  for(let q=j+1;q<L.length;q++){const r=L[q];push(St,K.radio,now,typeof r.from==='number'?r.from:-1,-1,0,0,0,-1,String(r.text||''));}
  St.radioSeen=L[L.length-1];}
}
function rank(St     ,sim     ,now     ,honest     ){
 const M=St.m,N=St.N,units=sim.units,c=[];
 for(let i=0;i<N;i++){
  if(M.I[i]<.25)continue;
  const u=units[i];if(!u||u.zombie||u.editorRemoved)continue;
  if(!u.alive&&now-M.dT[i]>3)continue;
  if(honest&&u.team!==0&&!St.seen0.has(i))continue;
  c.push(i);
 }
 c.sort((a,b)=>M.I[b]-M.I[a]);
 const top=[];
 for(const i of c){
  const u=units[i];let close=false;
  for(const m of top)if(Math.hypot(m.x-u.x,m.y-u.y)<DIR.sep){close=true;break;}
  if(close)continue;
  top.push({id:i,score:M.I[i],x:u.x,y:u.y,side:sideOf(u),alive:!!u.alive,text:describe(St,sim,u,i,now)});
  if(top.length>=DIR.top)break;
 }
 St.top=top;
}
function count(St     ,sim     ){
 const tot=St.tot;for(let s=0;s<4;s++){tot.rounds[s]=0;tot.men[s]=0;}
 for(const u of sim.units){if(!u||!u.alive||u.zombie||u.editorRemoved)continue;const s=sideOf(u);tot.men[s]++;tot.rounds[s]+=(u.rounds>0?u.rounds:0)+(u.reserveRounds>0?u.reserveRounds:0);}
 tot.men[3]=St.infected;
 const bin=St.bins[St.bins.length-1];if(bin)bin.inf=St.infected;
 /* 911 (phones.js): the centre's answered calls and those that could not get through, by the bin they came in. */
 const N=sim.town&&sim.town.works&&sim.town.works.phones,s=N&&N.stats;
 if(s){const ans=s.answered|0,blk=s.blocked911|0;
  if(St.phones&&bin){bin.calls+=Math.max(0,ans+blk-St.phones.ans-St.phones.blk);bin.answered+=Math.max(0,ans-St.phones.ans);}
  St.phones={ans,blk};}
}

/* ---- words ------------------------------------------------------------------------------------------------------- */
const ROLE     ={RIFLE:'rifleman',MG:'machine gunner',AT:'anti-tank',MARKSMAN:'marksman',SNIPER:'sniper',MEDIC:'medic',SMG:'sub-machine gunner',
 SHOTGUN:'shotgun',PISTOL:'pistol',GL:'grenadier',MORTAR:'mortarman',ENGINEER:'engineer',DMR:'marksman',LMG:'machine gunner'};
function nameOf(u     ){
 if(!u)return'nobody';
 const p=u.person,n=p&&p.name;
 const call=u.police&&u.police.callsign?u.police.callsign+' ':'';
 return call+(n||(u.civilian?'a townsman':(ROLE[u.weapon]||String(u.weapon||'man').toLowerCase()))+(n?'':' '+u.id));
}
function roleOf(u     ){
 if(!u)return'';
 if(u.zombie)return'infected';
 if(u.police)return(u.police.role||'officer').toString().toLowerCase();
 if(u.civilian)return u.cvArms?'armed townsman':'townsman';
 return ROLE[u.weapon]||String(u.weapon||'').toLowerCase();
}
function sideWord(sim     ,s     ){
 if(s===3)return'infected';if(s===2)return'town';
 try{if(sim.sideName)return String(sim.sideName(s,'short'));}catch(e){}
 return s?'red':'blue';
}
const ago=(now     ,t     )=>now-t;
function describe(St     ,sim     ,u     ,i     ,now     ){
 const M=St.m,nm=nameOf(u);
 if(!u.alive)return nm+(u.dead?' is killed':' is down')+(M.dWhy[i]?' — '+String(M.dWhy[i]).replace(/^(Killed|Incapacitated): /,''):'');
 if(ago(now,M.mT[i])<4){const o=unitAt(sim,M.mWith[i]);return nm+' in hand to hand'+(o?' with '+nameOf(o):'')+(M.mOut[i]?' ('+M.mOut[i]+')':'');}
 if(ago(now,M.biteT[i])<8)return nm+' is bitten';
 if(ago(now,M.wT[i])<6){const by=unitAt(sim,M.wBy[i]);
  return nm+' is hit'+(M.wReg[i]?' in the '+M.wReg[i]:'')+(by?' by '+nameOf(by)+' at '+Math.round(Math.hypot(by.x-u.x,by.y-u.y))+' m':'');}
 if(M.crowd[i]>=6)return M.crowd[i]+' of the infected on '+nm;
 if(ago(now,M.bT[i])<4)return'a burst beside '+nm;
 if(ago(now,M.brT[i])<8)return'a breach by '+nm;
 if(M.nr[i]>=3||(u.suppression||0)>.6)return nm+' under fire'+(M.nr[i]>=1?' — '+Math.round(M.nr[i])+' rounds near him':'')+((u.suppression||0)>.65?', pinned':'');
 if(M.cut[i])return nm+' cut off — none of his own within '+Math.round(M.cut[i])+' m';
 if(M.sh[i]>=2){const t=unitAt(sim,M.aim[i]);return nm+' firing — '+Math.round(M.sh[i])+' rounds'+(t?' at '+nameOf(t)+' ('+Math.round(Math.hypot(t.x-u.x,t.y-u.y))+' m)':'');}
 if(ago(now,M.aT[i])<15)return nm+' has his gun out';
 if(ago(now,M.pT[i])<10&&M.pWhy[i])return nm+': '+M.pWhy[i];
 if(ago(now,M.atT[i])<5)return nm+' is being shot at';
 return nm+': '+(u.intent||'—');
}

/* ---- what director.js asks ---------------------------------------------------------------------------------------- */
function card(sim     ,u     ){
 const St=stateOf(sim);if(!u)return null;
 grow(St,sim.units.length);
 const M=St.m,i=u.id,ok=typeof i==='number'&&i>=0&&i<M.cap,p=u.person||null,b=u.physique||null,v=u.vitals||null;
 return{id:i,name:nameOf(u),role:roleOf(u),squad:u.squad||'',side:sideOf(u),sideWord:sideWord(sim,sideOf(u)),alive:!!u.alive,dead:!!u.dead,
  bpm:u.bpm>0?u.bpm:null,stress:p&&typeof p.stress==='number'?p.stress:null,blood:v&&typeof v.blood==='number'?v.blood:null,
  rounds:typeof u.rounds==='number'?u.rounds:null,reserve:typeof u.reserveRounds==='number'?u.reserveRounds:null,
  posture:u.posture||'',intent:u.intent||'',suppression:u.suppression||0,wounds:(u.wounds||[]).length,kills:u.kills||0,
  shots:ok?M.shots[i]:0,hits:ok?M.hits[i]:0,dist:ok?M.dist[i]:0,interest:ok?M.I[i]:0,crowd:ok?M.crowd[i]:0,cut:ok?M.cut[i]:0,
  nearRounds:ok?M.nr[i]:0,woundAt:ok?M.wT[i]:-1e9,woundWhere:ok?M.wReg[i]:null,meleeAt:ok?M.mT[i]:-1e9,
  body:b&&b.stature?{stature:b.stature,mass:b.mass,age:b.age,sex:b.sex,pop:b.popLabel||b.pop||'',vo2:b.fitness&&b.fitness.vo2max}:null,
  line:ok?describe(St,sim,u,i,+sim.time||0):''};
}
function find(sim     ,q     ,honest     ,max     ){
 const St=stateOf(sim),out=[],s=String(q||'').trim().toLowerCase();
 for(const u of sim.units){
  if(!u||u.editorRemoved||u.zombie)continue;
  if(honest&&u.team!==0&&!St.seen0.has(u.id))continue;
  const sd=sideOf(u);
  /* Found by what a man would call him: his name, his job, his squad, his side by its name or its colour, ours or the
     enemy, his weapon's short name, and how he is. */
  const hay=(nameOf(u)+' '+roleOf(u)+' '+(u.squad||'')+' '+sideWord(sim,sd)+' '+['blue','red','town civilian','infected'][sd]+' '+
   (u.team===0&&!u.civilian?'ours friendly':u.civilian?'':'enemy hostile')+' '+(u.weapon||'')+' '+(u.police?'police officer':'')+' '+
   (u.alive?'up':u.dead?'killed dead':'down wounded')).toLowerCase();
  if(s&&!s.split(/\s+/).every(w=>hay.includes(w)))continue;
  out.push(u);if(out.length>=(max||40))break;
 }
 return out;
}
/* (6.3.4) The infected for the hunt, found only when asked for by name ("infected", "zombie", or a kind): those on their
   feet nearest our men, each {id, x, y, d (m to the nearest of ours), kind}. Units (no store) and the store's rows,
   read from its columns; no handle is made (one is, when the player picks one: sim.unitById, the pure-view rule). */
const Z_WORDS=/^(infected|zombies?|walkers?|runners?|brutes?|crawlers?|screamers?|bloaters?)$/;
function findInfected(sim     ,q     ,max     ){
 const words=String(q||'').trim().toLowerCase().split(/\s+/).filter(Boolean);
 if(!words.length||!words.some(w=>Z_WORDS.test(w)))return[];
 const KIND=(root.CinderZSchema&&root.CinderZSchema.KIND)||[],kindWant=words.map(w=>w.replace(/s$/,'')).find(w=>KIND.includes(w))||null;
 const ours       =[];for(const u of sim.units)if(u&&u.alive&&u.team===0&&!u.zombie&&!u.civilian&&!u.editorRemoved)ours.push(u);
 const near     =(x     ,y     )=>{let b=1e9;for(const u of ours){const d=Math.hypot(u.x-x,u.y-y);if(d<b)b=d;}return b;};
 const out=[];
 for(const u of sim.units)if(u&&u.zombie&&u.alive&&!u.editorRemoved&&(!kindWant||u.zombie===kindWant))out.push({id:u.id,x:u.x,y:u.y,d:near(u.x,u.y),kind:String(u.zombie)});
 const Z=sim.Z,c=Z&&Z.c;
 if(c&&c.flag&&c.zid){const n=Z.n|0;for(let i=0;i<n;i++){const f=c.flag[i];if(!(f&1)||(f&1024))continue;const k=c.kind?KIND[c.kind[i]]||null:null;if(kindWant&&k!==kindWant)continue;out.push({id:(S.Z_BASE||ROW)+c.zid[i],x:c.x[i],y:c.y[i],d:near(c.x[i],c.y[i]),kind:k});/* a row's own number counts from 0; its handle's id is Z_BASE on (z-store.js) */}}
 out.sort((a,b)=>a.d-b.d);
 return out.slice(0,max||8);
}
/* (6.3.4) The infected counted as the page's panels count them (zfix: z-draw.js tally, the store's on their feet, down and
   killed), with any still units added: {alive, down, killed}. */
function infectedTally(sim     ){
 const o={alive:0,down:0,killed:0};
 for(const u of sim.units){if(!u||!u.zombie||u.editorRemoved)continue;if(u.alive)o.alive++;else if(u.dead)o.killed++;else o.down++;}
 const ZD=root.CinderZDraw;
 if(sim.Z&&ZD&&ZD.tally){const t=ZD.tally(sim);o.alive+=t.alive;o.down+=t.down;o.killed+=t.killed;}
 return o;
}
function track(sim     ,id     ,on     ){
 const St=stateOf(sim);
 if(on){if(!St.trails.has(id))St.trails.set(id,{n:0,x:new Float32Array(DIR.trail),y:new Float32Array(DIR.trail),t:new Float64Array(DIR.trail),vis:new Uint8Array(DIR.trail)});}
 else St.trails.delete(id);
 return St.trails.get(id)||null;
}
/* A firefight is louder than a street: the sum of the interest within r of (x, y). */
function interestNear(sim     ,x     ,y     ,r     ){
 const St=stateOf(sim);let s=0;
 if(St.m)near(St,sim,x,y,r,(i     )=>{s+=St.m.I[i];});
 return s;
}
const API={K,model:DIR,stateOf,update,card,find,findInfected,infectedTally,track,nameOf,roleOf,sideOf,sideWord,unitAt,describe,interestNear,CAP,
 /* The events since `from` (a count of events written), each handed to fn(kind, i) with the ring's index. */
 each(sim     ,from     ,fn     ){const St=stateOf(sim);let j=Math.max(from,St.n-CAP);for(;j<St.n;j++)fn(St.k[j%CAP],j%CAP,St);return St.n;}};
root.CinderDirector=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
