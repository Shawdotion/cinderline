/* Neighbourhood 6.3 (Stage 2), V — the view: the infected drawn as rows of the store (z-draw.js; gl-world.js, game.js),
   and the draw-layer hooks (STAGE2-PLAN.md §4.6, §5.3a, §10).

   The store is Z's (z-store.js); until it lands these checks run on a stand-in with the store's own layout (z-schema.js
   through CinderWasm's layout and views, HYBRID Appendix A's zrow/1 columns) and the contract z-draw.js reads: Z.n,
   Z.c, Z.drawRow(i, out) giving out.h only for a row that already has a handle, Z.handlesMade, Z.dead. The drawing is
   driven with a recording kit in place of gl-world.js's GPU parts, and a recording 2D context.

   - Drawing makes no handle and reads nothing of the battle but its store, over a hundred pictures at every tier and
     through the eye, with the 2D map and the minimap.
   - Between the steps a row is drawn on the straight line from where the step began to where it ended, by the drawn
     fraction; a row that jumped is drawn where it is.
   - The tiers: whole figures near (at most A_MAX, the nearest the middle), six parts farther, one stroke very far, with
     hysteresis; through the eye by each row's own distance.
   - The gait: the walk phase turns with the row's speed so the planted foot does not slide, and a row standing still
     stops; it follows the rows through compaction.
   - The look: every part's colour is gl-world.js's own tone for the row's id and kind, so a row is the same figure at
     every tier.
   - On the ground and the dead: a crawling or fallen row lies on the ground; a dead row and the store's dead are drawn
     as bodies, the same body before and after compaction, and a corpse the player's side has not seen is not drawn.
   - The 2D map and the minimap; eachRow for the page's other files.
   - A unit is drawn exactly as before (gl-world.js glZombie against the First Night release's, word for word).
   - The hooks: with nothing registered and no store, game.js's frame is the same picture call for call and the same
     battle as without the hooks; the draw-layer registry calls what is registered, in order, and switches off a layer
     that throws.
   V2, crowd percepts (z-percept.js; plan §4.7, §10), on Z's store when the tree has it, else a stand-in of its contract:
   - Crowds: squares of four or more joined to their neighbours; a crowd's name kept as it walks, the larger part's when
     it splits; rows standing apart in none.
   - A man facing 300 is handed the front rank and the near field, not the 300, and holds one percept whose count is
     his own, within his error band; off, every row is handed to his eyes.
   - One breaking toward him is a figure at his next look; one his section aims at is a figure to him.
   - Nothing he cannot see: behind him, no percept; half behind a wall, half counted, and more as they come round.
   - His count (agents M10), kept and counted again, on his own dice; K1's count used once it is there.
   - The card's words, and a sergeant hearing his men.
   - Off or with no store, what sim.js hands him, the same objects in the same order; on, fewer rows and lines. */
'use strict';
/* gl-world.js is read as text through source-text.cjs: without the spaces its types leave (Typed 7.128). */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const base=GAME+'/';
const order=[...fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of order){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation;
const TW=require(base+'draw-tween.js');
globalThis.CinderTween=TW;
require(base+'draw-layers.js');
const ZD=require(base+'z-draw.js');
const KIND=CinderZSchema.KIND,FLAG=CinderZSchema.FLAG;
let pass=0;const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
let seedR=4242;const rnd=()=>(seedR=(Math.imul(seedR,1103515245)+12345)>>>0)/4294967296;

/* ---- a stand-in for Z's store: the real layout, the drawing's side of the contract ---------------------------------- */
function standIn(cap){
 const W=CinderWasm,sch=W.schema(CinderZSchema.SCHEMA),L=W.layout(sch,{rows:cap,men:8,contacts:128});
 const c=W.views(new ArrayBuffer(L.bytes),0,L);
 const Z={c,L,dead:[],handlesMade:0,H:[],nextZid:0,handleCalls:0,
  get n(){return c.ctrl[4]|0;},
  add(o){
   const i=this.n;
   c.x[i]=c.px[i]=o.x;c.y[i]=c.py[i]=o.y;c.vx[i]=o.vx||0;c.vy[i]=o.vy||0;
   const s=Math.hypot(c.vx[i],c.vy[i]);c.hx[i]=s>.1?c.vx[i]/s:1;c.hy[i]=s>.1?c.vy[i]/s:0;
   c.flag[i]=o.flag==null?FLAG.ON|FLAG.AWAKE:o.flag;c.kind[i]=o.kind||0;c.mode[i]=o.mode||0;c.zid[i]=this.nextZid++;
   c.partner[i]=-1;c.pid[i]=-1;c.rad[i]=.25;c.mass[i]=70;c.ctrl[4]=i+1;this.H[i]=null;return i;
  },
  /* What the simulation's own call sites do (entity, a lane think): make the row's handle. Drawing must never. */
  handle(i){this.handleCalls++;if(!this.H[i]){this.H[i]={id:S.Z_BASE+c.zid[i],zombie:KIND[c.kind[i]],team:1,alive:!(c.flag[i]&FLAG.DEAD),zid:c.zid[i]};this.handlesMade++;}return this.H[i];},
  drawRow(i,out){out.h=this.H[i]||null;return out;},
  /* A step: the place at its start kept (zc_begin), then moved by the velocity. */
  step(dt){const n=this.n;for(let i=0;i<n;i++){c.px[i]=c.x[i];c.py[i]=c.y[i];c.x[i]+=c.vx[i]*dt;c.y[i]+=c.vy[i]*dt;}},
  /* Compaction: the dead rows leave, stably, into Z.dead. */
  compact(){
   const n=this.n;let j=0;
   for(let i=0;i<n;i++){
    if(c.flag[i]&FLAG.DEAD){this.dead.push({x:c.x[i],y:c.y[i],angle:Math.atan2(c.hy[i],c.hx[i]),kind:c.kind[i],pose:'down',pid:c.pid[i],t:0,zid:c.zid[i],h:this.H[i]||null,corpseKnownTeams:this.H[i]&&this.H[i].corpseKnownTeams||null});continue;}
    if(j!==i)for(const col of L.cols)if(L.sections[col.sec].name==='rows'){const a=c[col.name];for(let w=0;w<col.w;w++)a[j*col.w+w]=a[i*col.w+w];}
    this.H[j]=this.H[i];j++;
   }
   for(let i=j;i<n;i++)this.H[i]=null;
   c.ctrl[4]=j;
  }
 };
 return Z;
}
/* The battle as the drawing sees it: only Z, and it says what else was read. */
function viewSim(Z,extra){
 const touched=new Set();const t=Object.assign({Z,map:{w:600,h:600},tick:0,units:[],time:0},extra||{});
 const sim=new Proxy(t,{get(o,k){if(typeof k==='string'&&k!=='Z')touched.add(k);return o[k];}});
 return{sim,raw:t,touched};
}
/* gl-world.js's parts, recording what they are given. */
function stubKit(o){
 const L={seg:[],disc:[],decal:[],A:[],body:[]};
 const K={L,
  seg(ax,ay,az,bx,by,bz,w,min,colour,flags){for(const v of arguments)if(typeof v==='number')assert(Number.isFinite(v),'seg given '+v);L.seg.push([ax,ay,az,bx,by,bz,w,min,colour,flags]);},
  disc(x,y,z,r,min,colour){for(const v of arguments)if(typeof v==='number')assert(Number.isFinite(v),'disc given '+v);L.disc.push([x,y,z,r,min,colour]);},
  groundDecal(){L.decal.push([...arguments]);},
  decalCS(x,y,su,sv,c,s){for(const v of arguments)if(typeof v==='number')assert(Number.isFinite(v),'decal given '+v);L.decal.push([x,y,c,s]);},
  hAt:()=>0,col:x=>x,shade:(c,f)=>c+(f*1000|0)*100000,
  inView:(x,y,e)=>x>o.x0-e&&x<o.x1+e&&y>o.y0-e&&y<o.y1+e,
  ZTONE:{type:{runner:9001,brute:9002,screamer:9003,bloater:9004,crawler:9005},cloth:[101,102,103,104,105,106,107,108],skin:[201,202,203],hair:[301,302,303],boot:401,blood:402},
  SHADOW:77,SEG_ROUND:1,SEG_SHADED:4,DISC_SHADED:4,
  dT:()=>o.t,bodies:new Map(),get view(){return o.view||{k:o.k};},dpr:1,get POV(){return o.pov||{on:false};},
  sees:id=>o.sees?o.sees(id):true,focus:()=>o.focus||{x:300,y:300},
  glZombie(u,at){for(const k of ['x','y','f','phase','ss'])assert(Number.isFinite(at[k]),'glZombie at.'+k);L.A.push({u,x:at.x,y:at.y,f:at.f,phase:at.phase,ss:at.ss,low:at.low,down:at.down,grip:at.grip});},
  glBody(u){L.body.push(u);if(!K.bodies.has(u))K.bodies.set(u,{madeFor:u});}
 };
 K.clear=()=>{for(const k in L)L[k].length=0;};
 return K;
}
/* A picture: the tween's bracket over a step, then the frame at alpha. */
function stepAndFrame(raw,Z,dt,alpha){
 if(dt>0){TW.before(raw);Z.step(dt);raw.tick++;raw.time+=dt;TW.after(raw);}
 TW.frame(raw,alpha,dt||1/30);
}
function fill(Z,n,o){
 o=o||{};
 for(let i=0;i<n;i++){
  const a=rnd()*Math.PI*2,v=o.still?0:rnd()<.2?0:.2+rnd()*1.6;
  Z.add({x:(o.x0||150)+rnd()*(o.w||300),y:(o.y0||150)+rnd()*(o.w||300),vx:Math.cos(a)*v,vy:Math.sin(a)*v,kind:o.kind!=null?o.kind:(rnd()*KIND.length)|0,mode:(rnd()*4)|0,flag:o.flag});
 }
}

test('The drawing loads after gl-world.js, and both renderers call it behind sim.Z: gl-world.js after the units (GL.zkit), game.js after render() for the 2D map and the minimap; nothing in z-draw.js makes a handle or reads the battle',()=>{
 const at=f=>order.indexOf(f);
 /* (Beauty 6.5 on: head-mesh.js, then gl-vehicles.js 7.37.6, gl-lorries.js 7.37.14, gl-things.js 7.40 and the heads'
    styles load between them, renderer files of their own) */
 assert(at('z-draw.js')>at('gl-world.js'),'z-draw.js after gl-world.js');
 const gw=require('./source-text.cjs')(base+'gl-world.js'),gm=fs.readFileSync(base+'game.js','utf8'),zd=fs.readFileSync(base+'z-draw.js','utf8');
 assert(/\n if\(sim\.Z&&window\.CinderZDraw\)CinderZDraw\.world\(sim,ZKIT\);/.test(gw.replace(/\r/g,'')),'glRender draws the rows behind sim.Z');
 assert(gw.indexOf('CinderZDraw.world(sim,ZKIT)')>gw.indexOf('for(const u of sim.units){\r\n  if(POV.on?!povNear(u):!onScreen(u))continue;')&&gw.indexOf('CinderZDraw.world(sim,ZKIT)')<gw.indexOf('if(POV.on&&POV.nvg)glLasers();'),'after the units, before the lasers');
 /* (Pristan 7.10) in a Pristan battle the other side is drawn from our side's picture under autoplay too; and Typed
    7.128's source text keeps the parentheses its arrow's typed parameter had */
 assert(/GL\.sees=\(?id\)?=>!!\(\(sim\.autoplay&&sim\.scenario!=='pristan'\)\|\|debug\|\|friendlySees\(id\)\);/.test(gw)&&gw.indexOf('GL.sees=')<gw.indexOf('GL.setActive=()=>false;'),'who is seen, by id, for the 2D path too');
 assert(/GL\.zkit=ZKIT;/.test(gw),'the kit');
 assert(gm.includes('render();/* The infected as rows of the store (Stage 2, z-draw.js)')&&/if\(sim\.Z&&window\.CinderZDraw\)CinderZDraw\.overlay\(ctx,mc,sim,/.test(gm),'game.js: the 2D map and minimap behind sim.Z, after render()');
 /* What a handle is made by (z-store.js, z-access.js, sim.js, operations.js): none of it is called here. */
 const code=zd.replace(/\/\*[\s\S]*?\*\//g,'');
 for(const k of ['.handle(','zHandle','entity(','unitById','zEntity','forInfected','infectedAll','infectedList','perceptionCandidates','.units'])assert(!code.includes(k),'z-draw.js calls '+k);
 for(const k of ['sim.time','sim.tick','sim.units','Math.random'])assert(!code.includes(k),'z-draw.js reads '+k);
});

test('Drawing makes no handle and reads nothing of the battle but its store: a hundred pictures, near, middle, far, through the eye and on the 2D map and minimap, with a step every other picture',()=>{
 const Z=standIn(4096);fill(Z,1500);
 for(let i=0;i<1500;i+=5)Z.handle(i);                 // the rows that have thought have handles
 for(let i=3;i<1500;i+=97)Z.c.flag[i]|=FLAG.DEAD;    // a few dying
 for(let i=7;i<1500;i+=53)Z.c.flag[i]|=FLAG.LOW;
 for(let i=11;i<1500;i+=61)Z.c.flag[i]|=FLAG.DOWN;
 const made=Z.handlesMade,calls=Z.handleCalls;
 const {sim,raw,touched}=viewSim(Z);
 const o={t:0,k:20,x0:-1e9,x1:1e9,y0:-1e9,y1:1e9,focus:{x:300,y:300}},K=stubKit(o);
 const log=[];const rec=new Proxy({},{get(t,k){if(k in t)return t[k];return(...a)=>{log.push(k);};},set(t,k,v){t[k]=v;return true;}});
 const proj=(x,y,z)=>({x:(x-y)*3+640,y:(x+y)*1.5-(z||0)*4});
 ZD.reset();let tiers={A:0,C:0,D:0,dead:0,body:0};
 for(let f=0;f<100;f++){
  o.k=[40,20,6,3,.6,.4][f%6];o.t=raw.time;
  o.pov=f%10===9?{on:true,eye:{x:300,y:300},F:[1,0],focalPx:1400}:null;
  stepAndFrame(raw,Z,f%2?1/30:0,rnd());
  K.clear();ZD.world(sim,K);
  tiers.A+=ZD.stats.A;tiers.C+=ZD.stats.C;tiers.D+=ZD.stats.D;tiers.dead+=ZD.stats.dead;tiers.body+=K.L.body.length;
  ZD.overlay(rec,rec,sim,{project:proj,W:1280,H:800,k:o.k,sees:()=>true},{sx:230/600,sy:164/600},f%3===0);
  ZD.eachRow(sim,r=>{void r.h;});
 }
 assert.equal(Z.handlesMade,made,'handles made by drawing');
 assert.equal(Z.handleCalls,calls,'Z.handle asked by drawing');
 assert.deepEqual([...touched],[],'what the drawing read of the battle besides its store');
 assert(tiers.A>0&&tiers.C>0&&tiers.D>0&&tiers.dead>0&&tiers.body>0&&log.length>0,'every tier drew: '+JSON.stringify(tiers));
 console.log('  100 pictures of 1,500 rows (300 with handles): '+JSON.stringify(tiers)+'; handles made 0; 2D calls '+log.length);
});

test('Between the steps a row is on the straight line from where its step began to where it ended, by the drawn fraction, near and far; a row that jumped is drawn where it is',()=>{
 const Z=standIn(1024);fill(Z,200,{x0:280,y0:280,w:40,kind:0});
 const jumper=Z.add({x:300,y:300,vx:0,vy:0,kind:0});
 const {sim,raw}=viewSim(Z);
 const o={t:0,k:6,x0:-1e9,x1:1e9,y0:-1e9,y1:1e9},K=stubKit(o);
 ZD.reset();let checked=0,near=0;
 for(let f=0;f<60;f++){
  const a=rnd();
  if(f%2===0){stepAndFrame(raw,Z,1/30,a);if(f%10===0)Z.c.x[jumper]+=5;}
  else TW.frame(raw,a,1/30);
  o.k=f%4===3?30:6;
  K.clear();ZD.world(sim,K);
  const c=Z.c,al=TW.valid?TW.alpha:1;
  if(o.k===6){
   /* Tier C, in row order: each standing figure's shadow is laid at its feet. */
   let q=0;
   for(let i=0;i<Z.n;i++){
    if(c.flag[i]&(FLAG.LOW|FLAG.DOWN|FLAG.DEAD)||c.kind[i]===KIND.indexOf('crawler'))continue;
    const d=K.L.decal[q++],dx=c.x[i]-c.px[i],dy=c.y[i]-c.py[i],jump=dx*dx+dy*dy>9;
    const ex=jump?c.x[i]:c.px[i]+dx*al,ey=jump?c.y[i]:c.py[i]+dy*al;
    assert(Math.abs(d[0]-ex)<1e-9&&Math.abs(d[1]-ey)<1e-9,'row '+i+' at alpha '+al.toFixed(3)+': drawn ('+d[0]+','+d[1]+') not ('+ex+','+ey+')');
    if(!jump){const t=Math.abs(dx)>1e-9?(d[0]-c.px[i])/dx:Math.abs(dy)>1e-9?(d[1]-c.py[i])/dy:al;assert(t>=-1e-9&&t<=1+1e-9,'between');}
    checked++;
   }
  }else{
   for(const r of K.L.A){
    const i=[...Array(Z.n).keys()].find(k=>S.Z_BASE+c.zid[k]===r.u.id);
    const dx=c.x[i]-c.px[i],dy=c.y[i]-c.py[i],jump=dx*dx+dy*dy>9;
    const ex=jump?c.x[i]:c.px[i]+dx*al,ey=jump?c.y[i]:c.py[i]+dy*al;
    assert(Math.abs(r.x-ex)<1e-9&&Math.abs(r.y-ey)<1e-9,'near row '+i);near++;
   }
  }
 }
 assert(checked>3000&&near>100,'checked '+checked+' far and '+near+' near');
 console.log('  '+checked+' far figures and '+near+' near ones on the line between their steps; the jumper drawn where it landed');
});

test('The tiers: whole near (at most A_MAX, the nearest the middle of the screen), six parts farther, one stroke very far, with hysteresis; through the eye by each row\'s own distance',()=>{
 const Z=standIn(4096);fill(Z,1000,{kind:0,flag:FLAG.ON|FLAG.AWAKE});
 const {sim,raw}=viewSim(Z);
 const o={t:0,k:6,x0:-1e9,x1:1e9,y0:-1e9,y1:1e9,focus:{x:300,y:300}},K=stubKit(o);
 ZD.reset();stepAndFrame(raw,Z,1/30,1);
 const run=k=>{o.k=k;K.clear();ZD.world(sim,K);return{A:ZD.stats.A,C:ZD.stats.C,D:ZD.stats.D,seg:K.L.seg.length,disc:K.L.disc.length,decal:K.L.decal.length};};
 let r=run(6);
 assert.deepEqual([r.A,r.C,r.D],[0,1000,0],'at 6 px a metre every row in C');
 assert.equal(r.seg,5000,'C: trunk, two legs, two arms');assert.equal(r.disc,1000,'C: the head');assert.equal(r.decal,1000,'C: the shadow');
 r=run(15);assert.equal(r.A,0,'15 is not yet near coming from C (hysteresis to 16.1)');
 r=run(17);assert.equal(r.A,ZD.TIER.A_MAX,'near: A_MAX whole');assert.equal(r.C,1000-ZD.TIER.A_MAX,'the rest in C, none left out');
 /* the nearest the middle */
 const c=Z.c,d=i=>Math.hypot(c.x[i]-300,c.y[i]-300),ids=new Set(K.L.A.map(a=>a.u.id));
 let farA=0,nearC=Infinity;for(let i=0;i<Z.n;i++){const id=S.Z_BASE+c.zid[i];if(ids.has(id))farA=Math.max(farA,d(i));else nearC=Math.min(nearC,d(i));}
 assert(farA<=nearC+1e-6,'whole figures are the nearest the middle: farthest whole '+farA.toFixed(2)+' m, nearest in C '+nearC.toFixed(2));
 r=run(13);assert.equal(r.A,ZD.TIER.A_MAX,'13 stays near coming from near (hysteresis to 11.9)');
 r=run(11);assert.equal(r.A,0,'11 is C');
 r=run(1);assert.equal(r.C,1000,'1.0 stays C coming from C (hysteresis to 0.94)');
 r=run(.9);assert.deepEqual([r.D,r.seg,r.disc,r.decal],[1000,1000,0,0],'very far: one stroke each');
 r=run(1.2);assert.equal(r.D,1000,'1.2 stays D (hysteresis to 1.27)');
 /* Through the eye: by each row's distance (focal 1,400 px: near within 100 m, D beyond 1,270 m, past 420 m not drawn). */
 o.pov={on:true,eye:{x:300,y:300},F:[1,0],focalPx:1400};o.k=6;
 const Z2=standIn(64),v2=viewSim(Z2);
 for(const [x,y] of [[310,300],[380,300],[700,300],[300,310],[200,300],[297,300]])Z2.add({x,y,kind:0});
 ZD.reset();stepAndFrame(v2.raw,Z2,1/30,1);K.clear();ZD.world(v2.sim,K);
 const whole=new Set(K.L.A.map(a=>a.u.id-S.Z_BASE));
 assert(whole.has(0)&&whole.has(1)&&whole.has(3)&&whole.has(5),'within 100 m and in front, or within 5 m: whole');
 assert(!whole.has(2)&&ZD.stats.drawn===5,'400 m: C; 100 m behind: not drawn ('+ZD.stats.drawn+' drawn)');
 o.pov=null;
 console.log('  C 5 parts + head + shadow; near '+ZD.TIER.A_MAX+' whole, the nearest; D one stroke; hysteresis both ways; through the eye by distance');
});

test('In the map\'s view only what is on the screen is drawn: a row is drawn when its feet, or its head above them, fall on the screen by gl-core.js cameraMatrix\'s projection, at any rotation and pan',()=>{
 const Z=standIn(8192);
 for(let x=0;x<=600;x+=8)for(let y=0;y<=600;y+=8)Z.add({x,y,kind:0});
 const {sim,raw}=viewSim(Z);stepAndFrame(raw,Z,1/30,1);
 let checked=0;
 for(const [rot,panX,panY,k] of [[0,0,0,6],[Math.PI/2,120,-80,9],[Math.PI*1.25,-300,200,5],[.4,0,0,20]]){
  const view={W:1280,H:800,k,rot,panX,panY,mw:600,mh:600};
  const o={t:0,k,view,x0:-1e9,x1:1e9,y0:-1e9,y1:1e9},K=stubKit(o);
  ZD.reset();K.clear();ZD.world(sim,K);
  /* drawn: the shadows of the figures in C, and the whole figures (at 20 px a metre they are near) */
  const c=Math.cos(rot),s=Math.sin(rot),drawn=new Set([...K.L.decal.map(d=>Math.round(d[0])+','+Math.round(d[1])),...K.L.A.map(a=>Math.round(a.x)+','+Math.round(a.y))]);
  for(let i=0;i<Z.n;i++){
   const x=Z.c.x[i],y=Z.c.y[i],dx=x-300,dy=y-300;
   const sx=1280/2+panX+k*((c-s)*dx-(s+c)*dy),sy=800*.49+panY+.51*k*((c+s)*dx+(c-s)*dy);
   const key=Math.round(x)+','+Math.round(y);
   const inside=sx>10&&sx<1270&&sy>10&&sy<790,outside=sx<-60||sx>1340||sy<-60||sy>800+60+2.4*1.25*k;
   if(inside){assert(drawn.has(key),'on the screen and not drawn: '+key+' at '+sx.toFixed(0)+','+sy.toFixed(0));checked++;}
   if(outside)assert(!drawn.has(key),'off the screen and drawn: '+key+' at '+sx.toFixed(0)+','+sy.toFixed(0));
  }
 }
 assert(checked>1000,'checked '+checked);
 console.log('  '+checked+' rows on the screen drawn, none off it, at four rotations, pans and zooms');
});

test('The gait: the walk phase turns with the row\'s speed so the planted foot does not slide (2A·ω/π = v), a row standing still stops, and its gait follows it through compaction',()=>{
 const Z=standIn(64),{sim,raw}=viewSim(Z);
 const speeds=[0,.3,.7,1.2,2.5];
 for(const v of speeds)Z.add({x:300,y:300,vx:v,vy:0,kind:0});
 Z.add({x:300,y:302,vx:3,vy:0,kind:KIND.indexOf('runner')});
 const o={t:0,k:6,x0:-1e9,x1:1e9,y0:-1e9,y1:1e9},K=stubKit(o);
 ZD.reset();
 const h=1/60;let ph0=null;
 for(let f=0;f<480;f++){
  stepAndFrame(raw,Z,h,1);o.t=raw.time;
  /* keep them in view: put each back where it began, as a treadmill (the step's px follows) */
  for(let i=0;i<Z.n;i++){Z.c.x[i]=Z.c.px[i]=300;}
  K.clear();ZD.world(sim,K);
  if(f===240)ph0=[...Array(Z.n).keys()].map(i=>ZD.memoryOf(i).phase);
 }
 const ph1=[...Array(Z.n).keys()].map(i=>ZD.memoryOf(i).phase),T=240*h;
 const F=ZD.FIG;
 for(let i=0;i<Z.n;i++){
  const m=ZD.memoryOf(i),ki=Z.c.kind[i],v=Math.hypot(Z.c.vx[i],Z.c.vy[i]),omega=(ph1[i]-ph0[i])/T,A=F[ki].A1*m.ss;
  if(v===0){assert.equal(omega,0,'still: no stride');assert(m.ss<1e-6,'still: stride eased out');continue;}
  const foot=2*A*omega/Math.PI;
  assert(Math.abs(foot-v)/v<.02,KIND[ki]+' at '+v+' m/s: the foot moves at '+foot.toFixed(3)+' (stride '+A.toFixed(3)+', '+omega.toFixed(2)+' rad/s)');
 }
 assert(ph1[3]-ph0[3]>ph1[1]-ph0[1],'faster turns the phase faster');
 /* compaction: rows 0 and 2 die and leave; the others keep their gait by zid */
 const before=[...Array(Z.n).keys()].map(i=>({zid:Z.c.zid[i],ph:ZD.memoryOf(i).phase,ss:ZD.memoryOf(i).ss}));
 Z.c.flag[0]|=FLAG.DEAD;Z.c.flag[2]|=FLAG.DEAD;Z.compact();Z.add({x:300,y:300,vx:1,vy:0,kind:0});
 K.clear();ZD.world(sim,K);
 for(let i=0;i<Z.n-1;i++){
  const b=before.find(r=>r.zid===Z.c.zid[i]),m=ZD.memoryOf(i);
  assert.equal(m.zid,Z.c.zid[i],'memory tagged by zid');
  assert(Math.abs(m.phase-b.ph)<1e-6&&Math.abs(m.ss-b.ss)<1e-6,'zid '+b.zid+' kept its gait through compaction');
 }
 const nw=ZD.memoryOf(Z.n-1);assert.equal(nw.zid,Z.c.zid[Z.n-1],'a new row gets a fresh memory');
 console.log('  feet planted at 0.3-3 m/s (within 2 %), still rows stop, the gait kept by zid through compaction');
});

/* gl-world.js's tone, by id and kind, evaluated on the stub's colours. */
function glTone(ZTONE){
 const gw=require('./source-text.cjs')(base+'gl-world.js').replace(/\r/g,'');
 const m=/\nfunction zombieToneOf\(id,kind\)\{[\s\S]*?\n\}\n/.exec(gw);assert(m,'gl-world.js zombieToneOf');
 return new Function('ZTONE',m[0]+'return zombieToneOf;')(ZTONE);
}
test('The look: every part\'s colour is gl-world.js\'s own tone for the row\'s id and kind (zombieToneOf), so a row is the same figure at every tier',()=>{
 const Z=standIn(2048);fill(Z,600,{flag:FLAG.ON|FLAG.AWAKE});
 const {sim,raw}=viewSim(Z),o={t:0,k:6,x0:-1e9,x1:1e9,y0:-1e9,y1:1e9},K=stubKit(o),tone=glTone(K.ZTONE);
 ZD.reset();stepAndFrame(raw,Z,1/30,.5);K.clear();ZD.world(sim,K);
 const crawler=KIND.indexOf('crawler');let s=0,dd=0,n=0;
 for(let i=0;i<Z.n;i++){
  const t=tone(S.Z_BASE+Z.c.zid[i],KIND[Z.c.kind[i]]);
  for(let k=0;k<5;k++)assert.equal(K.L.seg[s+k][8],t.cloth,'row '+i+' part '+k+' cloth');
  assert.equal(K.L.disc[dd][5],t.skin,'row '+i+' head');
  s+=5;dd++;n++;void crawler;
 }
 assert.equal(n,600);
 console.log('  600 rows, 3,600 parts, each coloured as gl-world.js colours that id and kind');
});

test('On the ground and the dead: a crawling or fallen row lies on the ground, a dead row and the store\'s dead are drawn as bodies, the same body before and after compaction, and a corpse nobody of ours has seen is not drawn',()=>{
 const Z=standIn(256),{sim,raw}=viewSim(Z,{});
 const low=Z.add({x:300,y:300,vx:.3,vy:0,kind:0,flag:FLAG.ON|FLAG.AWAKE|FLAG.LOW});
 const down=Z.add({x:302,y:300,kind:2,flag:FLAG.ON|FLAG.DOWN});
 const off=Z.add({x:304,y:300,kind:0,flag:0});
 const dying=Z.add({x:306,y:300,kind:0,flag:FLAG.ON|FLAG.DEAD});
 const dyingH=Z.handle(dying);dyingH.alive=false;dyingH.dead=true;
 const unseen=Z.add({x:308,y:300,kind:0,flag:FLAG.ON|FLAG.DEAD});
 const seenIds=new Set([S.Z_BASE+Z.c.zid[low],S.Z_BASE+Z.c.zid[down],S.Z_BASE+Z.c.zid[dying]]);
 const o={t:0,k:6,x0:-1e9,x1:1e9,y0:-1e9,y1:1e9,sees:id=>seenIds.has(id),focus:{x:300,y:300}},K=stubKit(o);
 ZD.reset();stepAndFrame(raw,Z,1/30,1);K.clear();ZD.world(sim,K);
 assert.equal(ZD.stats.drawn,3,'off the map, and an unseen corpse, are not drawn ('+ZD.stats.drawn+')');
 for(const sg of K.L.seg)assert(sg[2]<.4&&sg[5]<.4,'every part of these lies within 0.4 m of the ground: '+sg.slice(0,6).map(v=>v.toFixed(2)));
 for(const dk of K.L.disc)assert(dk[2]<.4,'their heads too');
 /* near: the dying row's fall is drawn on its handle's body */
 o.k=30;K.clear();ZD.world(sim,K);
 assert(K.L.body.includes(dyingH),'near, a dead row with a handle is drawn by glBody on its handle');
 const st=K.bodies.get(dyingH);assert(st,'its body');
 assert.equal(K.L.A.length,2,'the crawler and the fallen one drawn whole');
 assert(K.L.A.every(a=>a.low||a.down),'with their state');
 /* compaction: it leaves for Z.dead with its zid and handle; the same body goes on */
 const zid=Z.c.zid[dying];Z.compact();
 assert.equal(Z.dead.length,2);
 K.clear();ZD.world(sim,K);
 const view=K.L.body.find(b=>b!==dyingH&&b.id===S.Z_BASE+zid);
 assert(view,'after compaction its body is drawn on a frozen stand-in, not on the retired handle');
 assert.equal(K.bodies.get(view),st,'and it is the same body');assert(!K.bodies.has(dyingH),'carried over');
 assert(!K.L.body.some(b=>b.id===S.Z_BASE+Z.dead[1].zid),'the unseen corpse stays undrawn');
 Z.dead[1].corpseKnownTeams=[1,0];K.clear();ZD.world(sim,K);
 assert(K.L.body.some(b=>b.id===S.Z_BASE+Z.dead[1].zid),'once our side knows of it, it is drawn');
 /* (zfix) The stand-in's dead died at t 0, the moment drawn so far: far, they are drawn starting their fall, on their
    feet; five seconds on, lying. */
 o.k=6;K.clear();ZD.world(sim,K);
 assert(K.L.seg.some(sg=>sg[5]>1),'far, a body that has just died starts its fall from its feet');
 o.t=5;K.clear();ZD.world(sim,K);
 assert(K.L.seg.filter(sg=>sg[8]>100000).length>=10,'far, the dead lie in their shaded clothes');
 for(const sg of K.L.seg)assert(sg[2]<.4&&sg[5]<.4,'and on the ground');
 /* A new battle with a dead row of the same zid and another kind: nothing of the last battle's is drawn for it. */
 const Z2=standIn(16),v2=viewSim(Z2);for(let k=0;k<=zid;k++)Z2.add({x:300,y:300,kind:5,flag:FLAG.ON|FLAG.DEAD});
 Z2.dead.push({x:301,y:300,angle:0,kind:5,zid:Z.dead[1].zid,corpseKnownTeams:[0]});
 o.k=30;stepAndFrame(v2.raw,Z2,1/30,1);K.clear();ZD.world(v2.sim,K);
 assert(K.L.body.length>0&&K.L.body.every(b=>b.zombie==='bloater'),'a new battle\'s dead are its own: '+K.L.body.map(b=>b.zombie));
 /* One that fell unwatched and is first seen after compaction lies as it fell: its retired handle's record of the fall. */
 const fall={from:{x:310,y:300},facing:1,mode:'pitched',born:0},retired={id:S.Z_BASE+99,zombie:'walker',body:fall,lastHit:{part:'brain'}};
 Z2.dead.push({x:310,y:300,angle:1,kind:'walker',zid:99,h:retired,corpseKnownTeams:[0]});
 K.clear();ZD.world(v2.sim,K);
 const lay=K.L.body.find(b=>b.id===S.Z_BASE+99);
 assert(lay&&lay!==retired&&lay.body===fall&&lay.lastHit===retired.lastHit,'drawn on a frozen stand-in with the fall it had');
 console.log('  crawling and fallen on the ground; dead rows and Z.dead as bodies, one body through compaction; corpses by what our side knows');
});

test('The 2D map and the minimap: the rows drawn in one path a kind when the GPU is not drawing, a dot each on the minimap; with no store nothing at all',()=>{
 const Z=standIn(1024);fill(Z,300);
 const {sim,raw}=viewSim(Z);stepAndFrame(raw,Z,1/30,.5);
 const calls=[];const rec=new Proxy({},{get(t,k){if(k in t)return t[k];return(...a)=>{calls.push(k);};},set(t,k,v){t[k]=v;return true;}});
 const proj=(x,y,z)=>({x:(x-y)*2+640,y:(x+y)*1+100-(z||0)*3});
 const doc=globalThis.document;delete globalThis.document;
 try{
  ZD.overlay(rec,rec,sim,{project:proj,W:1280,H:800,k:8,sees:()=>true},{sx:230/600,sy:164/600},false);
  const strokes=calls.filter(k=>k==='stroke').length,rects=calls.filter(k=>k==='fillRect').length;
  const kinds=new Set();for(let i=0;i<Z.n;i++)kinds.add(Z.c.kind[i]);
  assert.equal(strokes,kinds.size,'one stroked path a kind');
  let alive=0;for(let i=0;i<Z.n;i++)if(!(Z.c.flag[i]&FLAG.DEAD))alive++;
  assert.equal(rects,alive,'a minimap dot for every row on its feet');
  calls.length=0;ZD.overlay(rec,rec,sim,{project:proj,W:1280,H:800,k:8,sees:()=>true},{sx:230/600,sy:164/600},true);
  assert.equal(calls.filter(k=>k==='stroke').length,0,'the GPU draws the map: nothing on the 2D map');
  assert.equal(calls.filter(k=>k==='fillRect').length,alive,'the minimap still');
  calls.length=0;ZD.overlay(rec,rec,{Z:undefined},{project:proj,W:1280,H:800,k:8},{sx:1,sy:1},false);ZD.world({Z:undefined},stubKit({t:0,k:6}));
  assert.equal(calls.length,0,'no store: nothing');
 }finally{if(doc)globalThis.document=doc;}
 console.log('  2D: one path a kind; minimap a dot a row on its feet; nothing without a store');
});

test('For the page\'s other files: eachRow gives every row on the map once, its handle only if it has one, and makes none; drawnAt is where it is drawn',()=>{
 const Z=standIn(512);fill(Z,200);for(let i=0;i<200;i+=3)Z.handle(i);Z.c.flag[5]=0;
 const {sim,raw}=viewSim(Z);stepAndFrame(raw,Z,1/30,.4);
 const made=Z.handlesMade,seen=new Set();let withH=0;
 const k=ZD.eachRow(sim,r=>{assert(!seen.has(r.zid));seen.add(r.zid);if(r.h){withH++;assert.equal(r.h,Z.H[r.i]);}
  const p=ZD.drawnAt(sim,r.i,{x:0,y:0});assert(p.x===r.x&&p.y===r.y);});
 assert.equal(k,199);assert.equal(withH,67);assert.equal(Z.handlesMade,made);
 let stop=0;ZD.eachRow(sim,()=>{stop++;return stop<10;});assert.equal(stop,10,'false stops the walk');
});

/* ---- a unit is drawn as before ----------------------------------------------------------------------------------
   glZombie as it was in the First Night release (gl-world.js, v6.2-firstnight), word for word. */
const GLZOMBIE_FN=`function glZombie(u){
 /* At the moment drawn, as the living are (Engine 6.0). */
 const x=dX(u),y=dY(u),f=dA(u),now=dT();
 const g=hAt(x,y);
 const moving=u._speed!==undefined?u._speed>.12&&!!(u.path&&u.path.length):!!(u.path&&u.path.length);
 const attacking=u.intent==='Attacking survivor'||u.intent==='Tearing at the headquarters'||u.intent==='Tearing at cover'||u.intent==='Tearing at a barricade';
 const bal=u.bal&&u.zb?u.bal:null;
 const staggered=bal?bal.mode==='stagger':sim.time<(u.staggerUntil||0);
 const screaming=sim.time-((u.screamAt??-99)-6)<1.6;
 let m=ZMOTION.get(u);
 if(!m||m.sim!==sim){m={sim,stride:moving?1:0,attack:0,stagger:0,scream:0,t:now};ZMOTION.set(u,m);}
 const dt=Math.max(0,Math.min(.25,now-m.t));m.t=now;
 m.stride=easeTo(m.stride,moving?1:0,2.6,dt);
 m.attack=easeTo(m.attack,attacking?1:0,attacking?5:2,dt);
 m.stagger=easeTo(m.stagger,staggered?1:0,staggered?9:3,dt);
 m.scream=easeTo(m.scream,screaming?1:0,screaming?6:2,dt);
 const Z=ZARGS;
 Z.x=x;Z.y=y;Z.g=g;Z.facing=f;Z.type=u.zombie;Z.moving=moving||m.stride>.02;Z.strideScale=m.stride;
 Z.phase=now*(ZRATE[u.zombie]||4.4)+u.id*1.3;Z.attack=m.attack;Z.stagger=m.stagger;Z.scream=m.scream;
 Z.seed=Math.imul((u.id|0)+7,2246822519)>>>0;Z.time=now;Z.headYaw=dHead(u)??null;
 Z.limp=bal?zLimp(u):null;Z.staggerSign=1;
 if(bal&&bal.mode!=='up'&&bal.mode!=='stagger'&&glZombieDown(u,x,y,f,g,now,Z))return;
 if(bal){const st=ZSTATE.get(u);if(st)ZSTATE.delete(u);}
 if(bal&&bal.mode==='stagger'&&bal.dir)Z.staggerSign=-(bal.dir.x*Math.cos(f)+bal.dir.y*Math.sin(f))>=0?1:-1;
 RD.zombiePose(ZPOSE,Z);
 if(bal)reactedZ(u,ZPOSE);
 groundDecal(x,y,.34,.3,f,LIVE.shadow,1,u.id,1,0,0,g);
 drawSkeleton(ZPOSE,1,false,{zombie:zombieTone(u),facing:f});
}`;
function runGlZombie(src,units,frames){
 /* (Dressed) gl-world.js hands drawSkeleton the unit as well (opts.unit), so that the infected's own body sets their limbs'
    widths (limbsFor): the release had none to hand. The skeleton's call is compared without it, and which unit was handed
    in is kept apart (log.unit: how many calls handed one, and how many of those the infected being drawn). */
 const log=[];let drawing=null;log.unit={handed:0,his:0};
 const env={sim:{time:0},ZMOTION:new WeakMap(),ZSTATE:new WeakMap(),ZARGS:{},ZPOSE:new Float32Array(3),ZRATE:{walker:4.4,runner:9.5,brute:3.8,crawler:3.2,screamer:4.8,bloater:3.6},
  dX:u=>u.x+.01,dY:u=>u.y-.02,dA:u=>u.angle||0,dT:()=>env.sim.time-.01,dHead:u=>u.head,hAt:(x,y)=>x*.001+y*.002,
  easeTo:(v,to,rate,dt)=>v<to?Math.min(to,v+rate*dt):Math.max(to,v-rate*dt),
  zLimp:u=>u.zb&&u.zb.limp?{lLeg:true}:null,
  glZombieDown:(u,x,y,f,g,now,Z)=>{log.push('down '+JSON.stringify([x,y,f,g,now,Z],(k,v)=>k==='build'&&v==null?undefined:v));return u.bal.mode==='down';},
  /* (6.3.2) Bodies (physique.js): gl-world.js gives the pose the body the unit kept (zBuild); with the switch off, or
     for the standard man, none (null), and the pose is the release's: a null build is left out of the comparison. */
  zBuild:()=>null,
  RD:{zombiePose:(out,Z)=>log.push('pose '+JSON.stringify(Z,(k,v)=>k==='build'&&v==null?undefined:v))},
  reactedZ:(u,p)=>{log.push('react '+u.id);return p;},
  groundDecal:(...a)=>log.push('decal '+JSON.stringify(a)),LIVE:{shadow:7},
  drawSkeleton:(p,t,d,o)=>{if(o&&'unit' in o){log.unit.handed++;if(o.unit===drawing)log.unit.his++;}
   log.push('skel '+JSON.stringify([t,d,o],(k,v)=>k==='unit'?undefined:v));},
  zombieTone:u=>({tone:u.id%7,kind:u.zombie})};
 const names=Object.keys(env);
 const fn=new Function(...names,src+'\nreturn glZombie;')(...names.map(k=>env[k]));
 for(let f=0;f<frames;f++){env.sim.time=f/30;for(const u of units){drawing=u;fn(u);}}
 return log;
}
test('A unit of the infected is drawn exactly as before: glZombie without a row\'s `at` gives zombiePose, the decal and the skeleton the First Night release\'s glZombie gives, call for call',()=>{
 const gw=require('./source-text.cjs')(base+'gl-world.js').replace(/\r/g,'');
 const m=/\nfunction glZombie\(u,at\)\{[\s\S]*?\n\}\n/.exec(gw);assert(m,'glZombie(u,at) in gl-world.js');
 const mk=()=>{const U=[];const modes=['up','stagger','falling','down',null];
  for(let i=0;i<60;i++){const u={id:i*37+5,zombie:KIND[i%6],x:100+i,y:50+i*.5,angle:i*.3,head:i%3?i*.2:undefined,
   _speed:i%4?(i%7)*.1:undefined,path:i%5?[{x:1,y:1}]:[],intent:['Attacking survivor','Tearing at cover','Wandering',undefined][i%4],
   screamAt:i%9===0?.5:undefined,staggerUntil:i%11===0?1:undefined};
   const md=modes[i%5];if(md){u.bal={mode:md,dir:{x:.6,y:.8}};u.zb={limp:i%2===0};}
   U.push(u);}return U;};
 const a=runGlZombie(GLZOMBIE_FN,mk(),45),b=runGlZombie(m[0],mk(),45);
 assert.equal(b.length,a.length,'calls');
 for(let i=0;i<a.length;i++)assert.equal(b[i],a[i],'call '+i);
 /* (Dressed) and every skeleton drawn is handed the infected it is (opts.unit), for their own limbs' widths */
 const skels=b.filter(s=>s.startsWith('skel ')).length;
 assert(skels>0&&b.unit.handed===skels&&b.unit.his===skels,'each skeleton handed the infected drawn: '+b.unit.his+' of '+skels+' ('+b.unit.handed+' handed one)');
 console.log('  60 units of every kind and state, 45 pictures: '+a.length+' calls, the same; '+skels+' skeletons, each handed its own infected');
});

/* ---- the light texture (W1's request v-1) ---------------------------------------------------------------------- */
/* gl-world.js's luxTexture, evaluated on a stub renderer, a stub view and a battle whose lights are baked by 64 m tiles. */
function luxRunner(env){
 const gw=require('./source-text.cjs')(base+'gl-world.js').replace(/\r/g,'');
 const m=/\nfunction luxTexture\(\)\{[\s\S]*?\n\}\n/.exec(gw);assert(m,'gl-world.js luxTexture');
 return new Function('env','let sim,ST,view,POV,gl;'+m[0]+'return ()=>{sim=env.sim;ST=env.ST;view=env.view;POV=env.POV;gl=env.gl;luxTexture();};')(env);
}
test('The light texture holds the tiles in view and one round them, as the whole patches would light them, and grows as the view moves (W1: the light is baked where it is read, so the first picture need not bake the whole town)',()=>{
 const lw=640,lh=512,T=64,lights=[];
 for(let k=0;k<60;k++){
  const x=20+rnd()*(lw-40),y=20+rnd()*(lh-40),r=6+rnd()*30,idx=[],val=[];
  for(let yy=Math.max(0,Math.floor(y-r));yy<=Math.min(lh-1,Math.ceil(y+r));yy++)for(let xx=Math.max(0,Math.floor(x-r));xx<=Math.min(lw-1,Math.ceil(x+r));xx++){
   const d=Math.hypot(xx-x,yy-y);if(d<=r){idx.push(yy*lw+xx);val.push(Math.fround(40/(1+d*d)));}}
  lights.push({id:k,lit:k%7!==3,colour:[1,.8+rnd()*.2,.6+rnd()*.4],patch:{idx:Int32Array.from(idx),val:Float32Array.from(val)}});
 }
 /* What power.js's lightPiecesIn gives: a lit light's patch, a 64 m tile at a time, for the tiles of the box it reaches. */
 const asked=[],baked=new Set();
 const pieces=function(x0,y0,x1,y1,fn){
  asked.push([x0,y0,x1,y1]);const a=Math.floor(x0/T),b=Math.floor(x1/T),c=Math.floor(y0/T),d=Math.floor(y1/T);
  for(const l of this.power.lights){if(!l.lit||!l.patch)continue;const by=new Map();
   for(let i=0;i<l.patch.idx.length;i++){const q=l.patch.idx[i],tx=Math.floor(q%lw/T),ty=Math.floor(q/lw/T);if(tx<a||tx>b||ty<c||ty>d)continue;
    const t=ty*100+tx;if(!by.has(t))by.set(t,{idx:[],val:[]});by.get(t).idx.push(q);by.get(t).val.push(l.patch.val[i]);}
   for(const [t,p] of by){baked.add(t);fn(l,p.idx,p.val);}
  }
 };
 const uploads=[];
 const gl=new Proxy({},{get(o,k){if(k==='createTexture')return()=>({tex:1});if(k==='texImage2D')return(...a)=>uploads.push(Float32Array.from(a[8]));return()=>{};}});
 const battle=(withPieces,serial)=>{const s={power:{lux:new Float32Array(lw*lh),serial,lw,lh,lights}};if(withPieces)s.lightPiecesIn=pieces;return s;};
 const env={sim:battle(true,1),ST:{},view:{x0:100,y0:100,x1:200,y1:180},POV:{on:false},gl};
 const run=luxRunner(env);
 /* The whole patches' light, as the texture was made before W1. */
 const whole=new Float32Array(lw*lh*4);for(const l of lights){if(!l.lit)continue;const c=l.colour,p=l.patch;
  for(let i=0;i<p.idx.length;i++){const k=p.idx[i]*4,v=p.val[i];whole[k]+=v*c[0];whole[k+1]+=v*c[1];whole[k+2]+=v*c[2];}}
 const bits=a=>new Uint32Array(a.buffer,a.byteOffset,a.length);
 const inBox=(data,box)=>{const W=bits(whole),D=bits(data);let n=0;
  for(let y=0;y<lh;y++)for(let x=0;x<lw;x++){const tx=Math.floor(x/T),ty=Math.floor(y/T),inside=tx>=box[0]&&tx<=box[2]&&ty>=box[1]&&ty<=box[3];
   for(let ch=0;ch<4;ch++){const k=(y*lw+x)*4+ch;if(inside){if(D[k]!==W[k])return 'differs at '+x+','+y;n+=whole[k]>0;}else if(data[k]!==0)return 'lit outside at '+x+','+y;}}
  return n;};
 run();
 assert.equal(uploads.length,1);assert.equal(env.ST.luxOn,true);
 assert.deepEqual(env.ST.luxBox,[0,0,4,3],'the view, 100-200 by 100-180 m, and a tile round it');
 assert.deepEqual(asked[0],[0,0,319,255]);
 let r=inBox(uploads[0],[0,0,4,3]);assert(typeof r==='number'&&r>1000,'in the tiles drawn, the whole patches\' light to the bit; nothing outside: '+r);
 assert(![...baked].some(t=>t%100>4||Math.floor(t/100)>3),'no tile outside the box baked');
 run();assert.equal(uploads.length,1,'the same view: nothing made again');
 env.view={x0:420,y0:300,x1:500,y1:380};run();
 assert.equal(uploads.length,2);assert.deepEqual(env.ST.luxBox,[0,0,8,6],'the box drawn so far and the new view\'s');
 r=inBox(uploads[1],[0,0,8,6]);assert(typeof r==='number','after the pan: '+r);
 env.view={x0:150,y0:150,x1:250,y1:250};run();assert.equal(uploads.length,2,'back inside what is drawn: nothing made again');
 env.sim.power.serial=2;run();assert.equal(uploads.length,3);assert.deepEqual(env.ST.luxBox,[1,1,4,4],'the network changed: the view alone');
 r=inBox(uploads[2],[1,1,4,4]);assert(typeof r==='number','after the network changed: '+r);
 env.POV={on:true};env.view={x0:200,y0:200,x1:240,y1:240};run();
 assert.deepEqual(env.ST.luxBox.slice(0,2),[-7,-7],'through the eye, ten tiles round');assert.equal(inBox(uploads[3],[-7,-7,13,13]),inBox(whole,[0,0,99,99]),'through the eye: every light on this ground');
 env.POV={on:false};env.sim=battle(false,1);env.view={x0:100,y0:100,x1:200,y1:180};run();
 assert.equal(inBox(uploads[4],[0,0,99,99]),inBox(whole,[0,0,99,99]),'a battle with no tiles (S.powerScaleModel off): every patch whole, as before');
 env.sim=battle(true,1);run();assert.deepEqual(env.ST.luxBox,[0,0,4,3],'a new battle starts from its own view');
 console.log('  lit values matched in the first view: '+inBox(uploads[0],[0,0,4,3]).toLocaleString()+'; pictures made again: '+(uploads.length-1));
});

/* ---- the hooks ------------------------------------------------------------------------------------------------- */
test('The draw-layer registry: nothing registered draws nothing; a layer is called from each hook with its arguments, in order; a layer that throws is switched off and the frame goes on',()=>{
 const D=globalThis.CinderDrawLayers;assert(D&&S.drawLayers===D);
 for(const nm of D.names())D.unregister(nm);
 let calls=0;const ctx=new Proxy({},{get(){return()=>{calls++;};}});
 D.overlay(ctx,ctx,{},{},{});D.world(null,{},{});assert.deepEqual(D.cardLines({},1),[]);assert.equal(calls,0,'nothing registered draws nothing');
 const seen=[];
 D.register('second',{order:2,map2d:(c,s,v)=>seen.push('second map2d '+v.tag),minimap:(c,s,v)=>seen.push('second mini '+v.tag),world:(g,s,f)=>seen.push('second world '+f.tag),card:(s,id)=>['two '+id]});
 D.register('first',{order:1,map2d:(c,s,v)=>seen.push('first map2d'),world:()=>seen.push('first world'),card:()=>['one']});
 D.register('broken',{order:3,map2d:()=>{throw new Error('broken on purpose');}});
 const warn=console.warn;let warned=0;console.warn=()=>{warned++;};
 try{
  D.overlay(ctx,ctx,{},{tag:'v'},{tag:'m'});D.overlay(ctx,ctx,{},{tag:'v'},{tag:'m'});D.world({},{},{tag:'f'});
 }finally{console.warn=warn;}
 assert.deepEqual(seen.slice(0,3),['first map2d','second map2d v','second mini m'],'in order, with the hooks\' arguments');
 assert.equal(warned,1,'the broken layer is named once and switched off');
 assert.deepEqual(D.cardLines({},9),['one','two 9']);
 for(const nm of D.names())D.unregister(nm);assert.equal(D.count,0);
});

test('The hooks change no picture and no battle: game.js\'s frame, stepped and drawn for sixty pictures with no store and nothing registered, makes the same 2D calls with every argument and leaves the same battle as the same file with the two hooks taken out; and that battle is the one stepped bare',()=>{
 /* A page in a context of its own for each version of game.js: the battle's files, the tween, the registry, z-draw. */
 const src=fs.readFileSync(base+'game.js','utf8');
 const hookZ=/\/\* The infected as rows of the store \(Stage 2, z-draw\.js\)[^*]*\*\/if\(sim\.Z&&window\.CinderZDraw\)CinderZDraw\.overlay\([^;]*\);/;
 const hookL=/\/\* Stage 2's draw layers \(draw-layers\.js\)[^*]*\*\/if\(window\.CinderDrawLayers&&CinderDrawLayers\.count\)CinderDrawLayers\.overlay\([^;]*\);/;
 assert(hookZ.test(src)&&hookL.test(src),'both hooks found in game.js');
 const bare=src.replace(hookZ,'').replace(hookL,'');
 assert(!bare.includes('CinderZDraw')&&!bare.includes('CinderDrawLayers'),'the hooks taken out');
 const sims=order.slice(0,order.indexOf('portraits.js'));
 const files=sims.map(f=>[f,fs.readFileSync(base+f,'utf8')]);
 const extra=['draw-tween.js','draw-layers.js'].map(f=>[f,fs.readFileSync(base+f,'utf8')]);
 function run(gameSrc){
  const hash={h:0x811c9dc5,n:0};
  const put=s=>{for(let i=0;i<s.length;i++){hash.h^=s.charCodeAt(i);hash.h=Math.imul(hash.h,0x01000193)>>>0;}hash.n++;};
  /* A clock that moves the same way in both runs, so the frame's budget for stepping takes the same steps. */
  let tick=0;const perf={now:()=>(tick+=.001)};
  /* (The trial 7.81) trial.js, among the battle's scripts, starts its card's half-second redraw wherever there is a
     document, and reschedules it for ever: on this stub page node's own timers kept the test alive after its checks, and
     both battles with it. Its timers here are its own, let go when the pictures are taken. */
  const timers=[];const st=(f,ms,...a)=>{const t=setTimeout(f,ms,...a);t.unref();timers.push(t);return t;};
  const ctx=vm.createContext({console:{log(){},warn(){},error(){}},performance:perf,setTimeout:st,clearTimeout,queueMicrotask,structuredClone,TextEncoder,TextDecoder,URLSearchParams,WebAssembly});
  vm.runInContext('globalThis.window=globalThis;',ctx);
  /* the stubbed page first, as the page has its document before any script: a 2D context that hashes every call and setting */
  ctx.__put=put;
  vm.runInContext(STUB,ctx,{filename:'stub'});
  for(const [f,s] of files)vm.runInContext(s,ctx,{filename:f});
  for(const [f,s] of extra)vm.runInContext(s,ctx,{filename:f});
  vm.runInContext(fs.readFileSync(base+'z-draw.js','utf8'),ctx,{filename:'z-draw.js'});
  vm.runInContext(gameSrc,ctx,{filename:'game.js'});
  vm.runInContext('paused=false;var __t=1000;for(let i=0;i<60;i++){__t+=33;frame(__t);}',ctx);
  const out={hash:hash.h,calls:hash.n,battle:vm.runInContext(DIGEST,ctx),steps:vm.runInContext('sim.tick',ctx),mode:vm.runInContext('sim.mode',ctx),units:vm.runInContext('sim.units.length',ctx)};
  for(const t of timers)clearTimeout(t);
  return out;
 }
 const A=run(src),B=run(bare);
 assert(A.calls>100000,'a real picture: '+A.calls+' calls');
 assert.equal(A.calls,B.calls,'the same number of calls');
 assert.equal(A.hash,B.hash,'the same calls, arguments and settings');
 assert.equal(A.battle,B.battle,'the same battle');
 /* and bare: the same battle stepped with no drawing at all */
 const s=new S(4322);assert.equal(s.mode,A.mode);   // game.js's seed: the stub's 4321, + 1
 for(let i=0;i<A.steps;i++)s.step(s.stepSeconds||1/60);
 /* (the men counted once both have stepped: men come onto the map in the first steps of a battle now) */
 assert.equal(s.units.length,A.units,'as many men');
 const dg=new Function('sim','return '+DIGEST)(s);
 assert.equal(dg,A.battle,'drawn or not, the same battle');
 console.log('  60 pictures, '+A.calls+' 2D calls the same with and without the hooks; '+A.steps+' steps, the same battle as bare');
});
/* ==== V2: crowd percepts (z-percept.js; STAGE2-PLAN §4.7, §10) ==========================================================
   On a skirmish on barren ground by day, with a field cleared in its middle (every object over it knocked down, hp 0:
   only the test's own wall stands there), with the store Z's when the tree has it (P.zOpen), else a stand-in
   with its contract: Z.n, Z.c (x y vx vy flag zid), Z.handle(row), Z.rowOf(zid), Z.perceiveR, and z-access.js's backend.
   A man is made to look (P.perceive, the whole chain: weapons.js's eyes, every wrapper, the percepts) at times we choose,
   with the rows moved between his looks by their velocities; nothing else of the battle is stepped. */
const ZP=globalThis.CinderZPercept,CP=S.crowdPerceptModel,FLAGS=CinderZSchema.FLAG;
const SETTINGS0=S.settings;
function fieldBattle(seed){
 S.settings={mode:'skirmish',scenario:'none',squads:3,mapSize:300,timeOfDay:'day',weather:'CLEAR',environment:'barren',biome:'summer',country:'off',
  armour:'none',transport:'none',fireSupport:'none',obstacles:'none',drones:0,factions:['coalition','federation']};
 const s=new S(seed);s.setAutoplay(true);
 for(const u of s.units)if(u.zombie){u.alive=false;u.editorRemoved=true;}
 /* one step, so every man has his body (senses.js: his head and the field of his eye) */
 s.step(1/30);
 return s;
}
/* The field: 75 x 40 m in the middle of the map, nothing standing on it (the test's geometry, not the game's). */
function openPlace(s){
 const w=75,h=40,x0=Math.round(s.map.w/2-w/2),y0=Math.round(s.map.h/2-h/2);
 for(const o of s.objects)if(o.hp>0&&o.x+o.w/2>x0-3&&o.x-o.w/2<x0+w+3&&o.y+o.d/2>y0-3&&o.y-o.d/2<y0+h+3)o.hp=0;
 if(s.rebuildSpatial)s.rebuildSpatial();
 return{x:x0,y:y0};
}
/* A handle of the stand-in: the row's columns behind the fields a man's eyes read. */
class SH{
 constructor(Z,r){this.Z=Z;this.r=r;this.zid=Z.c.zid[r];this.zs={mode:'ALERT'};}
 get id(){return S.Z_BASE+this.zid;}
 get x(){return this.Z.c.x[this.r];}set x(v){this.Z.c.x[this.r]=v;}
 get y(){return this.Z.c.y[this.r];}set y(v){this.Z.c.y[this.r]=v;}
 get alive(){return(this.Z.c.flag[this.r]&FLAGS.DEAD)===0;}
 get team(){return 1;}get zombie(){return'walker';}get posture(){return'stand';}get isRow(){return true;}
 get _speed(){const c=this.Z.c;return Math.hypot(c.vx[this.r],c.vy[this.r]);}
 get angle(){const c=this.Z.c;return Math.atan2(c.vy[this.r],c.vx[this.r]);}
 get path(){const c=this.Z.c,r=this.r;return c.vx[r]||c.vy[r]?[{x:c.x[r]+c.vx[r],y:c.y[r]+c.vy[r]}]:[];}
}
function standInStore(s,cap){
 const c={x:new Float64Array(cap),y:new Float64Array(cap),vx:new Float32Array(cap),vy:new Float32Array(cap),flag:new Uint16Array(cap),zid:new Uint32Array(cap)};
 const Z={open:true,c,perceiveR:2000,H:[],nextZid:0,len:0,handles:0,
  get n(){return this.len;},
  add(o){const i=this.len++;c.x[i]=o.x;c.y[i]=o.y;c.vx[i]=o.vx||0;c.vy[i]=o.vy||0;c.flag[i]=FLAGS.ON|FLAGS.AWAKE;c.zid[i]=this.nextZid++;this.H[i]=null;return i;},
  handle(r){if(!this.H[r]){this.H[r]=new SH(this,r);this.handles++;}return this.H[r];},
  rowOf(z){let lo=0,hi=this.len-1;while(lo<=hi){const m=(lo+hi)>>1,v=c.zid[m];if(v===z)return m;if(v<z)lo=m+1;else hi=m-1;}return -1;},
  zEntity(id){const r=this.rowOf(id-S.Z_BASE);return r>=0?this.handle(r):undefined;},
  forRows(fn){for(let i=0;i<this.len;i++)fn(this.handle(i));},
  near(x,y,r,fn){for(let i=0;i<this.len;i++)if((c.flag[i]&FLAGS.ON)&&Math.abs(c.x[i]-x)<=r+2&&Math.abs(c.y[i]-y)<=r+2)fn(this.handle(i));},
  along(ax,ay,bx,by,r,out){for(let i=0;i<this.len;i++)if((c.flag[i]&FLAGS.ON)&&c.x[i]>=Math.min(ax,bx)-r&&c.x[i]<=Math.max(ax,bx)+r&&c.y[i]>=Math.min(ay,by)-r&&c.y[i]<=Math.max(ay,by)+r)out.push(this.handle(i));return out;},
  inBlast(x,y,r,fn){this.near(x,y,r,fn);},
  candidates(u,out){for(let i=0;i<this.len;i++)if(c.flag[i]&FLAGS.ON)out.push(this.handle(i));return out;},
  count(){let k=0;for(let i=0;i<this.len;i++)if((c.flag[i]&FLAGS.ON)&&!(c.flag[i]&FLAGS.DEAD))k++;return k;}
 };
 s.Z=Z;return Z;
}
/* The store for a test: Z's own when the tree has it, else the stand-in; add(x, y, vx, vy) -> row. */
function storeFor(s,cap){
 s._cpState=null;
 if(typeof s.zOpen==='function'){
  if(s.Z&&s.zClose)s.zClose();
  const Z=s.zOpen({rows:cap});
  return{Z,real:true,add(x,y,vx,vy){const r=Z.add({x,y,kind:'walker',target:{x:x+(vx||0)*100,y:y+(vy||0)*100}});Z.c.vx[r]=vx||0;Z.c.vy[r]=vy||0;return r;}};
 }
 const Z=standInStore(s,cap);return{Z,real:false,add(x,y,vx,vy){return Z.add({x,y,vx,vy});}};
}
/* A block of rows: `cols` across (along y) and `rows` deep (along x, away from him), `sp` metres apart, its near edge at
   (x0, yc), walking at (vx, vy). Returns their rows. */
function block(st,x0,yc,cols,rows,sp,vx,vy){
 const out=[];for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)out.push(st.add(x0+j*sp,yc+(i-(cols-1)/2)*sp,vx||0,vy||0));return out;
}
/* One look of his at time t + .4 s, the rows first moved by their velocities over it. */
function lookAgain(s,u,st,dt){
 dt=dt||.4;const c=st.Z.c;for(let r=0;r<st.Z.n;r++){c.x[r]+=c.vx[r]*dt;c.y[r]+=c.vy[r]*dt;}
 s.time+=dt;s.tick+=Math.round(dt*30);s._sightLines=null;s.perceive(u);
}
/* The rows handed to his eyes in his last look (weapons.js gives every candidate a certainty, 0 included). */
const handedIds=(s,u)=>Object.keys(u.spotted||{}).map(Number).filter(id=>id>=S.Z_BASE);
/* His man for a test: a soldier of ours at (x, y), facing `a`, with nothing in his memory. */
function placeMan(s,x,y,a){
 const u=s.units.find(v=>v.alive&&v.team===0&&!v.zombie&&!v.vehicle&&!v.civilian&&!v.mounted);
 u.x=x;u.y=y;u.path=[];u.spotted={};u.seen=[];u.crowds=undefined;u._cpMemo=undefined;u.memory=null;u.suppression=0;u.lastPerception=s.time;
 if(s.faceNow)s.faceNow(u,a);else u.angle=a;
 return u;
}
const band=(n,est,trained)=>{const C=CP.count;const m=n>C.above?C.above*Math.pow(n/C.above,1-(1-C.exponent)*(trained?C.trainedBias:1)):n;return Math.abs(Math.log(est/m));};

test('V2 crowds: squares holding four or more joined to their neighbours that do; a crowd keeps its name as it walks and the larger part keeps it when it splits; rows standing apart are in none',()=>{
 const s=fieldBattle(3),st=storeFor(s,600),W=s.map.w,H=s.map.h;
 console.log('  on '+(st.real?'Z\'s store (z-store.js)':'the stand-in of the store\'s contract (Z\'s store is not in this tree)'));
 const A=block(st,W*.3,H*.5,10,10,1.2,1,0);              // 100 rows, a crowd
 const lone=[];for(let k=0;k<8;k++)lone.push(st.add(20+k*25,H*.15,0,0));   // 8 apart, 25 m between them
 const K=s.crowdState();
 assert.equal(K.K.length,1,'one crowd');assert.equal(K.K[0].n,100,'of its 100');
 const id=K.K[0].id;
 const sparse=[...K.sparse.subarray(0,K.nsparse)];assert.deepEqual(sparse,lone,'the eight standing apart are in none');
 /* it walks: a second later the same crowd, the same name */
 for(let t=0;t<3;t++){const c=st.Z.c;for(const r of A)c.x[r]+=1;s.time+=1;const K2=s.crowdState();assert.equal(K2.K.length,1);assert.equal(K2.K[0].id,id,'its name kept as it walks');}
 /* it splits, 60 to 40: the sixty keep the name */
 const c=st.Z.c;for(let k=60;k<100;k++){c.x[A[k]]+=70;}
 s.time+=1;const K3=s.crowdState();
 assert.equal(K3.K.length,2,'two crowds');
 const big=K3.K.find(C=>C.n===60),small=K3.K.find(C=>C.n===40);
 assert(big&&small,'of sixty and forty');assert.equal(big.id,id,'the larger keeps the name');assert.notEqual(small.id,id,'the smaller is new');
 /* three in a square are no crowd; four are */
 const s2=fieldBattle(3),st2=storeFor(s2,64);
 for(let k=0;k<3;k++)st2.add(100+k,100,0,0);
 assert.equal(s2.crowdState().K.length,0,'three are three figures');
 st2.add(103,100,0,0);s2.time+=1;assert.equal(s2.crowdState().K.length,1,'four are a crowd');
 S.settings=SETTINGS0;
});

test('V2 a man facing a crowd of 300: his eyes are handed the front rank and the near field, not the 300; he holds one percept whose count is his own, within his error band; off, every row is handed to his eyes as before',()=>{
 let good=0,cases=0;const notes=[];
 for(const seed of [1,2,3,4]){
  const s=fieldBattle(seed),o=openPlace(s);if(!o)continue;
  const st=storeFor(s,700);
  const u=placeMan(s,o.x+2,o.y+20,0);
  const rows=block(st,o.x+40,o.y+20,20,15,1.2,-.5,0);     // 300, 38 m off and walking at him
  for(let k=0;k<8;k++)lookAgain(s,u,st);
  const handed=handedIds(s,u).length,ps=u.crowds||[];
  /* off: every row handed to his eyes, as sim.js does */
  CP.on=false;
  let off;try{off=s.perceptionCandidates(u).filter(v=>v.isRow).length;}finally{CP.on=true;}
  cases++;
  const p=ps[0];
  const ok=ps.length===1&&handed<=70&&handed>=10&&off===300&&p._n>=200&&p._n<=300&&band(p._n,p.n,true)<=3*CP.count.max&&p.ind>=1&&Math.abs(p.closing-.5)<.25&&
   Math.abs(p.near-(rows.reduce((m,r)=>Math.min(m,Math.hypot(st.Z.c.x[r]-u.x,st.Z.c.y[r]-u.y)),1e9)))<.01;
  if(ok)good++;
  notes.push('seed '+seed+': handed '+handed+' of 300 (off '+off+'), percepts '+ps.length+(p?', he sees '+p._n+' and counts '+p.n+', '+p.ind+' as figures, closing '+p.closing.toFixed(2):''));
 }
 console.log('  '+notes.join('\n  '));
 assert(cases>=3,'open ground found');
 assert(good>cases/2,'by majority: '+good+' of '+cases);
 S.settings=SETTINGS0;
});

test('V2 one that breaks toward him is a figure at his next look (and made out in two), its certainty the crowd\'s; one his section aims at is a figure to him',()=>{
 let broke=0,seenIn2=0,aimed=0,cases=0,lined=0;const notes=[];
 for(const seed of [1,2,3,4]){
  const s=fieldBattle(seed),o=openPlace(s);if(!o)continue;
  const st=storeFor(s,700),c=st.Z.c;
  const u=placeMan(s,o.x+2,o.y+20,0);
  const rows=block(st,o.x+40,o.y+20,20,15,1.2,-.5,0);
  for(let k=0;k<6;k++)lookAgain(s,u,st);
  cases++;
  /* the middle of the crowd, ten ranks back: never handed so far */
  const r=rows[10*20+9],id=S.Z_BASE+c.zid[r];
  const before=u.spotted[id];
  c.vx[r]=-2.6;c.vy[r]=0;                                     // it breaks from the crowd, at him
  /* (Lie of the land 7.61) made out only where he has a line to it at both looks: the field is cleared of what stands on
     it, not of its ground (battlefield.js's relief: on seed 4 a rise 1.5 m high 33 m out, which 7.61's road drains, a
     ditch dug under the breaker's feet, put 4 cm over the line from his eye to it; on seed 1 he stands in a hollow
     0.7 m deep). Nobody makes out what the ground hides. */
  const line=()=>{const h=st.Z.zEntity?st.Z.zEntity(id):st.Z.handle?st.Z.handle(r):null;return !!(h&&s.sight(u,h));};
  lookAgain(s,u,st);
  if(before===undefined&&u.spotted[id]!==undefined)broke++;
  const line1=line();
  lookAgain(s,u,st);
  const line2=line();
  if(line1&&line2){lined++;if(u.seen.includes(id))seenIn2++;}
  notes.push('seed '+seed+': a line at the looks '+line1+', '+line2+'; made out '+u.seen.includes(id)+', certainty '+(u.spotted[id]||0).toFixed(2));
  /* a mate of his section aims at another, deep in it */
  const r2=rows[12*20+4],id2=S.Z_BASE+c.zid[r2];
  const mate=s.units.find(v=>v!==u&&v.alive&&v.team===0&&!v.zombie&&v.squad===u.squad);
  if(mate&&u.spotted[id2]===undefined){mate.aimPoint={x:c.x[r2],y:c.y[r2],t:s.time,id:id2};lookAgain(s,u,st);if(u.spotted[id2]!==undefined)aimed++;mate.aimPoint=null;}
 }
 console.log('  of '+cases+': the breaker handed at the next look '+broke+', made out within two '+seenIn2+' of the '+lined+' he had a line to; the aimed-at handed '+aimed+'\n  '+notes.join('\n  '));
 assert(cases>=3);assert(broke>cases/2,'the breaker is a figure at once');assert(lined>=2,'a line to the breaker on most fields: '+lined);assert(seenIn2>lined/2,'and made out in two looks');assert(aimed>cases/2,'what his section aims at');
 S.settings=SETTINGS0;
});

test('V2 nothing he cannot see: a crowd behind him is no percept; turned to it, it is; half of it behind a wall, he counts the half he sees, and more as it comes round',()=>{
 let behind=0,turned=0,walled=0,round=0,cases=0;const notes=[];
 for(const seed of [1,2,3,4]){
  const s=fieldBattle(seed),o=openPlace(s);if(!o)continue;
  cases++;
  {const st=storeFor(s,700);
   const u=placeMan(s,o.x+2,o.y+20,Math.PI);                 // facing away
   block(st,o.x+40,o.y+20,20,15,1.2,0,0);
   for(let k=0;k<5;k++)lookAgain(s,u,st);
   if(!(u.crowds&&u.crowds.length))behind++;
   if(s.faceNow)s.faceNow(u,0);else u.angle=0;
   for(let k=0;k<4;k++)lookAgain(s,u,st);
   if(u.crowds&&u.crowds.length===1)turned++;}
  /* a wall 3 m high across half his view of it */
  {const st=storeFor(s,700);
   const wall=s.object(o.x+20,o.y+12,1,16,3,'concrete',1e6,0);if(s.rebuildSpatial)s.rebuildSpatial();
   const u=placeMan(s,o.x+2,o.y+20,0);
   const rows=block(st,o.x+40,o.y+20,24,10,1.2,0,0);         // 240 across y = o.y+5.6 .. o.y+34.4
   const cut=s.ray({x:u.x,y:u.y,z:1.65},{x:o.x+40,y:o.y+12,z:1.4})&&!s.ray({x:u.x,y:u.y,z:1.65},{x:o.x+40,y:o.y+30,z:1.4});
   for(let k=0;k<6;k++)lookAgain(s,u,st);
   const p=u.crowds&&u.crowds[0],half=p?p._n:0;
   if(cut&&p&&half<200&&half>40)walled++;
   /* they come out from behind it: all walking to +y, past the wall's end */
   const c=st.Z.c;for(const r of rows){c.vy[r]=1.4;}
   for(let k=0;k<10;k++)lookAgain(s,u,st);
   const q=u.crowds&&u.crowds[0];
   if(q&&q._n>half)round++;
   notes.push('seed '+seed+': the wall cuts the line '+cut+'; behind it he sees '+half+' of 240, then '+(q?q._n:0)+' as they come round');
   wall.hp=0;s.objects.pop();if(s.rebuildSpatial)s.rebuildSpatial();}
 }
 console.log('  '+notes.join('\n  '));
 assert(cases>=3);
 assert(behind>cases/2,'behind him, no percept');assert(turned>cases/2,'turned to it, one');
 assert(walled>cases/2,'half behind the wall: half counted');assert(round>cases/2,'more as they come round');
 S.settings=SETTINGS0;
});

test('V2 his count: what four or fewer are, exactly; a glance at more an estimate whose error grows with stress and the dark, compressed above twenty (less for a trained eye); kept for 3 s while the crowd stays within a tenth; on his own dice, never the battle\'s stream',()=>{
 const C=ZP.countStandIn;let k=0;const r=()=>S.livingDice(77,5,k++);
 for(const n of [1,2,3,4])assert.equal(C(n,{rand:r}),n,'four or fewer: how many');
 const stats=(n,o)=>{let a=0,b=0;const N=600;for(let i=0;i<N;i++){const l=Math.log(C(n,Object.assign({rand:r},o)));a+=l;b+=l*l;}const m=a/N;return{m,sd:Math.sqrt(b/N-m*m)};};
 const calm=stats(200,{}),scared=stats(200,{stress:1,dark:1}),trained=stats(200,{trained:true}),few=stats(12,{});
 assert(Math.abs(calm.sd-CP.count.weber)<.03,'calm, in daylight: the Weber fraction ('+calm.sd.toFixed(3)+')');
 assert(scared.sd>calm.sd*1.8&&scared.sd<=CP.count.max+.03,'frightened, in the dark: wider ('+scared.sd.toFixed(3)+')');
 assert(calm.m<Math.log(200)-.12,'two hundred, untrained: fewer than there are ('+Math.exp(calm.m).toFixed(0)+')');
 assert(trained.m>calm.m+.05&&trained.m<Math.log(200),'a trained eye: half the bias ('+Math.exp(trained.m).toFixed(0)+')');
 assert(Math.abs(few.m-Math.log(12))<.03,'a dozen: about right ('+Math.exp(few.m).toFixed(1)+')');
 /* kept, then counted again; the battle's stream untouched */
 const s=fieldBattle(2),u=placeMan(s,50,50,0);
 const seed0=s.seed,d0=s._dice&&s._dice.s;
 const p={id:7,x:90,y:50,ext:8};Object.defineProperty(p,'_n',{value:150,writable:true});
 /* The count he holds: K1's (know.js P.knowCrowd, keyed 'z'+id) once K1 has landed, else the stand-in's. */
 const M=()=>(u._kcrowd&&u._kcrowd.z7)||(u._cpMemo&&u._cpMemo[7]);
 const a=s.crowdCount(u,p);s.time+=1;p._n=160;const b=s.crowdCount(u,p);
 assert.equal(b,a,'within a tenth and 3 s: the count he has');
 assert.equal(M().n,150,'still the count made of 150');
 s.time+=1;p._n=200;const c2=s.crowdCount(u,p);
 assert.equal(M().n,200,'a third more: counted again');assert.equal(M().t,s.time);
 s.time+=4;const d=s.crowdCount(u,p);
 assert.equal(M().t,s.time,'4 s on: counted again');
 assert.equal(s.seed,seed0,'the battle\'s stream not drawn from');assert.equal(s._dice&&s._dice.s,d0);
 assert(Number.isFinite(c2)&&Number.isFinite(d)&&c2>=1&&d>=1);
 /* K1's count, when it is there, is the count */
 const was=S.countEstimate;S.countEstimate=(n)=>n*2;
 try{p._n=30;s.time+=10;assert.equal(s.crowdCount(u,p),60,'K\'s count is the one used once it is not the gate\'s stub');}
 finally{S.countEstimate=was;}
 if(s.knowCrowd)assert(!ZP.isStub(was),'K1 has landed: S.countEstimate is K\'s, not the gate\'s stub');
 S.settings=SETTINGS0;
});

test('V2 the card says it as a man does, and a sergeant hears his men: "a crowd of about 200, north, 120 m, coming at us"',()=>{
 const from={x:100,y:300};
 const mk=(n,x,y,closing,speed,heading)=>({n,x,y,closing,speed,heading});
 assert.equal(S.crowdLine(mk(212,100,180,1,1,Math.PI/2),from),'a crowd of about 200, north, 120 m, coming at us');
 assert.equal(S.crowdLine(mk(14,160,300,-.8,.9,0),from),'a group of about 15, east, 60 m, moving east');
 assert.equal(S.crowdLine(mk(3,100,340,0,0,0),from),'3 of them, south, 40 m, standing');
 assert.equal(S.crowdLine(mk(1,104,302,2,2,0),from),'one of them, on us, coming at us');
 assert.equal(S.crowdLine(mk(1340,100+400,300-400,.2,.6,-Math.PI/4),from),'a crowd of about 1300, north-east, 570 m, moving north-east');
 /* a section's leader hears what his men within voice see */
 const lead={id:1,squad:'A',x:0,y:0,alive:true},near={id:2,squad:'A',x:10,y:0,alive:true,person:{name:'Riley Ward'}},far={id:3,squad:'A',x:40,y:0,alive:true};
 const P_=(id,n)=>({id,n,x:0,y:-100,closing:1,speed:1,heading:0,rest:n});
 const sim={time:10,units:[lead,near,far],commandNet:{squads:{A:{leader:1}}},crowdsOf(u){return u===lead?[P_(1,200)]:u===near?[P_(1,180),P_(2,30)]:u===far?[P_(3,50)]:[];}};
 const L=S.crowdCardLines(sim,lead);
 assert.deepEqual(L,['a crowd of about 200, north, 100 m, coming at us','a crowd of about 30, north, 100 m, coming at us (says Riley Ward)'],'his own, and his man\'s that he has not, not one out of voice');
 assert.deepEqual(S.crowdCardLines(sim,near),['a crowd of about 200, north, 100 m, coming at us','a crowd of about 30, north, 100 m, coming at us'],'a man who leads nobody: his own (180 said as about 200)');
});

test('V2 off, or with no store, the man is handed what sim.js hands him, the same objects in the same order; with the percepts on the rows he is handed are a fifth or less of a crowd and its lines of sight fewer',()=>{
 const s=fieldBattle(4),o=openPlace(s)||{x:40,y:40};
 const u=placeMan(s,o.x+2,o.y+20,0);
 /* no store: the very list sim.js makes */
 s.Z=undefined;s._cpState=null;
 const a=s.perceptionCandidates(u),b=[...s.units,...s.vehicles];
 assert.equal(a.length,b.length);for(let i=0;i<a.length;i++)assert.equal(a[i],b[i]);
 /* a store, the percepts off: every row on the map after the men, in row order (Z.candidates) */
 const st=storeFor(s,700);block(st,o.x+40,o.y+20,20,15,1.2,-.5,0);
 CP.on=false;
 try{const x=s.perceptionCandidates(u),y=[...s.units,...s.vehicles];st.Z.candidates(u,y);
  assert.equal(x.length,y.length);for(let i=0;i<x.length;i++)assert.equal(x[i],y[i],'the same objects, in the same order');}
 finally{CP.on=true;}
 /* on: fewer rows and fewer lines of sight a look */
 const sight=s.sight;let n=0;s.sight=function(p,q){n++;return sight.call(this,p,q);};
 const look=on=>{CP.on=on;n=0;u.spotted={};u.lastPerception=s.time;s.time+=.4;s.tick+=12;s._sightLines=null;s.perceive(u);CP.on=true;return{rows:handedIds(s,u).length,lines:n};};
 const off1=look(false),on1=look(true);
 delete s.sight;
 console.log('  a look at 300: off '+off1.rows+' rows handed, '+off1.lines+' lines of sight; on '+on1.rows+' and '+on1.lines);
 assert.equal(off1.rows,300);assert(on1.rows<=60,'a fifth or less');assert(on1.lines<off1.lines,'fewer lines of sight');
 S.settings=SETTINGS0;
});

/* A recording page, in the context's own globals. */
const STUB=`(function(){
 const put=globalThis.__put;
 const fmt=v=>typeof v==='number'?String(Math.round(v*1e6)/1e6):typeof v==='string'?v:v&&typeof v==='object'?'o':String(v);
 const grad={addColorStop(){}};
 function rec(name){const t={};return new Proxy(t,{get(o,k){if(k in o)return o[k];if(k==='canvas')return{width:1280,height:800};
   if(k==='createRadialGradient'||k==='createLinearGradient'||k==='createPattern')return(...a)=>{put(name+k+a.map(fmt).join(','));return grad;};
   if(k==='measureText')return s=>({width:String(s).length*6});if(k==='getImageData'||k==='createImageData')return(w,h)=>({width:w,height:h,data:new Uint8ClampedArray((w|0)*(h|0)*4)});
   if(k==='getLineDash')return()=>[];if(typeof k==='symbol')return undefined;
   return(...a)=>{put(name+String(k)+'('+a.map(fmt).join(','));};},
  set(o,k,v){put(name+String(k)+'='+fmt(v));o[k]=v;return true;}});}
 function el(tag){const style={},cl=new Set(),kids=[];const e={tagName:String(tag).toUpperCase(),style,dataset:{},children:kids,width:1280,height:800,value:'',
  classList:{add:c=>cl.add(c),remove:c=>cl.delete(c),toggle:(c,on)=>{if(on===undefined?!cl.has(c):on)cl.add(c);else cl.delete(c);},contains:c=>cl.has(c)},
  getContext(k){if(k!=='2d')return null;if(!e._c)e._c=rec((e.id||'c')+'.');return e._c;},appendChild:c=>c,append(){},prepend(){},remove(){},insertBefore:c=>c,
  setAttribute(k,v){e[k]=v;},getAttribute:k=>e[k]??null,addEventListener(){},removeEventListener(){},setPointerCapture(){},querySelector:()=>el('div'),querySelectorAll:()=>[],
  matches:()=>false,closest:()=>null,getBoundingClientRect:()=>({left:0,top:0,right:1280,bottom:800,width:1280,height:800}),focus(){},blur(){},
  innerHTML:'',textContent:'',hidden:false,disabled:false,parentNode:{insertBefore:c=>c,appendChild:c=>c}};return e;}
 const byId=new Map();const q=s=>{if(!byId.has(s)){const e=el(s==='#battlefield'||s==='#minimap'?'canvas':'div');e.id=String(s).replace(/^#/,'');byId.set(s,e);}return byId.get(s);};
 globalThis.document={querySelector:q,querySelectorAll:()=>[],getElementById:i=>q('#'+i),createElement:t=>el(t),body:el('body'),head:el('head'),documentElement:el('html'),
  addEventListener(){},removeEventListener(){},readyState:'complete',visibilityState:'visible'};
 globalThis.innerWidth=1280;globalThis.innerHeight=800;globalThis.devicePixelRatio=1;globalThis.addEventListener=()=>{};globalThis.removeEventListener=()=>{};
 globalThis.requestAnimationFrame=()=>0;globalThis.setInterval=()=>0;globalThis.clearInterval=()=>{};
 const st=new Map();globalThis.localStorage={getItem:k=>st.has(k)?st.get(k):null,setItem:(k,v)=>st.set(k,String(v)),removeItem:k=>st.delete(k)};
 globalThis.location={search:'',href:'http://localhost/',protocol:'http:'};globalThis.navigator={userAgent:'node'};
 globalThis.crypto={getRandomValues:a=>{for(let i=0;i<a.length;i++)a[i]=4321+i;return a;}};
 globalThis.AudioContext=function(){};
})();`;
/* The battle, as bits: every man's place, facing, health, state; the clock and the counts. Evaluated in the battle's context. */
const DIGEST=`(()=>{const b=new Float64Array(1),u=new Uint32Array(b.buffer);let h=0x811c9dc5;const n=v=>{b[0]=typeof v==='number'?v:v?1:0;for(let k=0;k<2;k++){h^=u[k];h=Math.imul(h,0x01000193)>>>0;}};
 n(sim.time);n(sim.tick);for(const m of sim.units){n(m.x);n(m.y);n(m.angle);n(m.hp);n(m.alive);n(m.suppression);n(m.fatigue);n(m.ammo);}
 const s=JSON.stringify(sim.stats||{});for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0;}return h;})()`;

(async()=>{
 for(const [name,f] of tests){
  const t0=Date.now();
  try{await f();pass++;console.log('ok   '+name.slice(0,150)+' ('+((Date.now()-t0)/1000).toFixed(1)+' s)');}
  catch(e){console.log('FAIL '+name);console.log(e&&e.stack||e);process.exitCode=1;}
 }
 console.log(pass+'/'+tests.length+' passed');
})();
