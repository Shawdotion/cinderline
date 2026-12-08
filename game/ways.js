/* GENERATED from src/ways.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Ways 7.8 — a route is a reading of the ground (WAYS.md).

   A route used to be the shortest path over the metre grid, priced by the slope, wire, known mines, lit ground, rubble
   and a flat charge inside twelve metres of the man's own last contact. The section's route (ground-sense.js, Honours
   2.8) knew better: it was planned over a coarse map of what the enemy was known to be able to see, with ground where
   its men were hit remembered. The men did not share it: a man cutting to his slot, a medic going to a casualty, a man
   walking back to his section after landing, all took the shortest line through ground the side knew was watched. And
   the coarse map was worked out inside the asking, a sight line at a time.

   Here the three things the search mixed are kept apart:
   - THE GROUND: where a body can go. The grids kept by tile, unchanged; and a raster of heights for the casts below.
   - WHAT A HOLDER KNOWS OF IT: fields read by whoever holds a picture, never worked out inside a search. A holder is a
     company (its commander's picture, which the section's route and the flank are planned on, as Honours 2.8 had it) or
     a section (its leader's picture, what his men have seen and shouted: ai-picture.js sectionPicture), so a rifleman
     routes by what has reached his section and not by what only the company knows; a man cut off from his section reads
     the twelve-metre ring round his own last contact, as before, until he joins one. `seen`: how many of the holder's
     known enemy positions can see a cell, at two heights, a man walking and a man crouching; each position's view is
     cast once, by shadow-casting over the height raster, and kept while the walls stand, whichever holder asked (a cast
     is geometry; knowledge is which casts a holder sums). `danger`, per side (being shot at is shouted about): where its
     men were hit or killed, a slow lesson, and where they lay pinned or had rounds crack past them unprotected, a fast
     one; spread over ten metres, fading. `cover`: whether a man could go to ground beside something here. The fields the
     battle already had (light, mines, rubble, the ring) stay where they are.
   - THE MAN WHO READS IT: a profile, a few numbers that say how much he weighs each field. His fieldcraft above all (the
     band minds.js gives the section leader), his task (a man in a rush is committed to the dash; one told to move
     unseen pays double; one getting out of a fire has no time for any of it) and his fear.

   A route is then the shortest path where a cell costs 1 + what the man makes of the fields there, through the very
   search the battle had: a routeCost layer read once per cell (Engine 6.0's contract). Ground seen standing but not
   crouching is passed crouching, at a crouch's price, and the man keeps his head down there (ai-soldier.js reads
   waysCrouchHere). The coarse planner the section used runs over the same fields for anybody: a foot route longer than
   `far` is planned coarse at the man's own reading (kept scratch, a corridor, a budget of pops, so many plans a step),
   the first `leg` metres searched on the metre grid with a small budget, and the rest left as turning points that the
   system `ways.legs` turns into the next metre leg as he reaches each. In Lift after lift a man a hundred metres from
   his place searched his whole budget of cells, failed, and stood eight seconds saying "No way through to his position",
   sixty to seventy times a minute; a plan and a leg cost about a millisecond and go.

   Kept by four engine systems: `ways.ground` (the height raster and cover, by the battle's record of edits), `ways.seen`
   (the holders' pictures, a few casts a run, the views kept), `ways.learn` (the deposits and the fading) and `ways.legs`.
   Every budget is a count, so the same steps do the same work on every machine; the rays are laid with the maths kit's
   own cos and sin. Nothing here draws dice, no man gains a field (the tables are a WeakMap on the battle and Maps by
   id), and vehicles, civilians, the infected and the townspeople read nothing yet.

   S.waysModel.on is the switch (S.livingSwitches). Off, the layer adds nothing, the systems do nothing and
   ground-sense.js takes its own paths: every battle is 7.7's to the bit. On, the battles change, and are measured
   (UPDATE-WAYS-78.md). sim.ways() is the store, sim.waysAt(team,x,y) one cell as the company reads it,
   S.waysModel.stats the counts. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const DM=CinderDMath;
const WAYS=S.waysModel||(S.waysModel={on:true});
Object.assign(WAYS,{
 cells:250000,                      // two-metre cells while the field has no more than this many, else four, else eight
 stand:1.4,crouch:.95,              // the two heights a cell is seen at: a man walking, a man crouching
 low:1.5,                           // a structure that begins this high above its ground (a lintel) is over every such line, and does not block
 /* What a known position is, by the picture's kind of it: how far it sees, the height of its eye, how much it counts.
    A machine gun is fired kneeling or prone and reaches far; a vehicle's gunner sits high; a sound report is a place
    to look, not a man; a crowd of the infected sees a few dozen metres and does not fire. */
 kind:{infantry:{reach:340,eye:1.5,w:1},marksman:{reach:600,eye:1.5,w:1.2},MG:{reach:700,eye:1.1,w:1.5},vehicle:{reach:900,eye:2.2,w:1.3},
  AT:{reach:200,eye:1.5,w:.6},sound:{reach:200,eye:1.5,w:.5},crowd:{reach:60,eye:1.5,w:1,flat:true},brief:{reach:340,eye:1.5,w:1},unknown:{reach:340,eye:1.5,w:.8}},
 eyes:12,merge:10,age:75,           // positions a holder counts, merged within, counted for this long after the report
 casts:3,views:96,                  // views cast in one run of ways.seen; views kept, whichever holder asked
 sectionsEvery:4,                   // a section's picture is read again every so many runs (the companies' every run)
 fall:{to:120,at:.4},               // a position counts in full to 120 m, falling to .4 at its reach
 cap:2.5,                           // watchers counted up to this many
 weight:1.3,band:{worst:.25,best:2},// ground-sense's charge per watcher, scaled by fieldcraft: a man who reads ground well pays 2.6 a watcher, a recruit a third of that (minds.js's band for a leader starts at .6; a recruit on his own goes straighter than a leader plans)
 crouchCost:.3,                     // a cell passed crouching, where that keeps him unseen: slower, not seen
 fear:.5,rush:.35,stealth:2,
 cover:{r:2.5,h:.9,k:.25},          // something at least h high within r m counts as cover; the charge, against the unknown, for a cell without it
 learn:{hit:1.4,dead:.6,pinned:.22,crack:.1,slow:300,fast:60,spread:[[0,1],[3,.7],[6,.4],[10,.15]]},
 far:60,leg:24,legBudget:4000,legBox:30,planCap:6000,planBox:60,plansAStep:16,
 memory:30,memoryNear:6,            // a man's last answer (his route, or that there was no way) is kept for this many steps, from within 2 m of where he stood, to a target within this many metres of it (a target drifts: a place at a moving man's back, a section's centre)
 every:{ground:1,seen:.5,learn:1,legs:.5},
 stats:{lays:0,relays:0,casts:0,castMs:0,holders:0,layers:0,plans:0,planMs:0,planFails:0,plansCapped:0,legs:0,legFails:0,legsOn:0,deposits:0,noWayKept:0,wayKept:0}
});
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('waysModel'))L.push('waysModel');}
const on=()=>WAYS.on===true;
/* `read` false (a yardstick for measuring and for the before frames): the fields are kept as if on, and nobody reads
   them, so the routes are 7.7's and the fields can score them. */
const reads=()=>WAYS.on===true&&WAYS.read!==false;
P.waysOn=function(){return reads();};
const now=typeof performance!=='undefined'&&performance.now?()=>performance.now():()=>Date.now();   // the stats only
const NO_EYES       =[];

/* ---- the store ---------------------------------------------------------------------------------------------------- */
/* Beside the battle, never on it (the engine does the same with its timings): the battle's own state is untouched. */
const STORES=new WeakMap();
let viewSerial=0;
function sideNew(N     ){return{slow:new Float32Array(N),fast:new Float32Array(N),danger:new Float32Array(N),any:false};}
function cellFor(mw     ,mh     ){let c=2;while(c<8&&(Math.ceil(mw/c)+1)*(Math.ceil(mh/c)+1)>WAYS.cells)c*=2;return c;}
function store(sim     ){
 const mw=sim.map.w,mh=sim.map.h,cell=cellFor(mw,mh);
 let W=STORES.get(sim);
 if(W&&W.mw===mw&&W.mh===mh&&W.cell===cell)return W;
 const nx=Math.ceil(mw/cell)+1,ny=Math.ceil(mh/cell)+1,N=nx*ny;
 /* A cell k = j*nx+i stands at (i*cell, j*cell): a point reads the cell whose middle is nearest. */
 W={mw,mh,cell,nx,ny,N,diag:Math.hypot(mw,mh),top:new Float32Array(N),ground:new Float32Array(N),cover:new Uint8Array(N),laid:false,mark:null,version:-1,sv:null,gv:-1,n:-1,
  relief:null,reliefVer:-1,side:[sideNew(N),sideNew(N)],views:new Map(),holders:new Map(),men:new Map(),learnAt:0,edge:null,plan:null,planTick:-1,plansThisStep:0};
 STORES.set(sim,W);
 return W;
}
P.ways=function(){return store(this);};
const cellOf=(W     ,x     ,y     )=>{let i=Math.round(x/W.cell),j=Math.round(y/W.cell);if(i<0)i=0;else if(i>=W.nx)i=W.nx-1;if(j<0)j=0;else if(j>=W.ny)j=W.ny-1;return j*W.nx+i;};

/* ---- the ground, as a raster of heights ------------------------------------------------------------------------- */
/* `ground` is the terrain at each cell's middle; `top` the highest standing structure over it that begins below `low`
   (a sill, a wall, a hedge, a sandbag), or the ground itself. A line of sight between an eye and a man walking or
   crouching never rises above the eye, so a lintel over a window is over every such line and is left out: the window is
   a gap in the wall, as it is to the battle's own rays. Trees and poles are left out too: a trunk at a two-metre cell
   would throw a two-metre shadow. A cell is marked by any structure whose box reaches within half a cell of its middle,
   so a thin wall between two middles always marks one of them and the field errs toward exposed. Laid once from every
   structure and kept by the battle's record of edits (operations.js gridMark, gridEditsSince): a wall that comes down
   relays the cells in its box and drops the views that saw across it. */
const treeish=(o     )=>o.fixture==='tree'||o.fixture==='log'||o.fixture==='stump';
function layObject(sim     ,W     ,o     ,clip     ){
 if(!(o.hp>0)||o.editorRemoved||o.wreck||treeish(o)||(o.z||0)>=WAYS.low)return;
 const w=o.w,d=o.d;
 if(!(w>=.5||d>=.5)||!(w<1e6&&d<1e6))return;
 const b=sim.worldBox?sim.worldBox(o):o,top=(b.z||0)+b.h,c=W.cell,nx=W.nx,ny=W.ny,t=W.top;
 let i0=Math.round((b.x-w/2)/c),i1=Math.round((b.x+w/2)/c),j0=Math.round((b.y-d/2)/c),j1=Math.round((b.y+d/2)/c);
 if(clip){i0=Math.max(i0,clip.i0);i1=Math.min(i1,clip.i1);j0=Math.max(j0,clip.j0);j1=Math.min(j1,clip.j1);}
 if(i0<0)i0=0;if(j0<0)j0=0;if(i1>=nx)i1=nx-1;if(j1>=ny)j1=ny-1;
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*nx+i;if(top>t[k])t[k]=top;}
}
function coverBox(W     ,i0     ,j0     ,i1     ,j1     ){
 const c=W.cell,r=Math.max(1,Math.round(WAYS.cover.r/c)),h=WAYS.cover.h,nx=W.nx,ny=W.ny,t=W.top,g=W.ground,cv=W.cover;
 i0=Math.max(0,i0);j0=Math.max(0,j0);i1=Math.min(nx-1,i1);j1=Math.min(ny-1,j1);
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
  const k=j*nx+i;
  if(t[k]-g[k]>=.3){cv[k]=0;continue;}   // something stands here: not a place to lie beside anything
  let any=0;
  for(let dj=-r;dj<=r&&!any;dj++){const b=j+dj;if(b<0||b>=ny)continue;
   for(let di=-r;di<=r;di++){const a=i+di;if(a<0||a>=nx)continue;const q=b*nx+a;if(t[q]-g[q]>=h){any=1;break;}}}
  cv[k]=any;
 }
}
function layWhole(sim     ,W     ){
 const c=W.cell,nx=W.nx,ny=W.ny,g=W.ground,t=W.top,hz=sim.heightAt?(x     ,y     )=>sim.heightAt(x,y):()=>0;
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*nx+i,h=hz(i*c,j*c);g[k]=h;t[k]=h;}
 for(const o of sim.objects)layObject(sim,W,o,null);
 coverBox(W,0,0,nx-1,ny-1);
 W.views.clear();
 WAYS.stats.lays++;
}
/* Whether a view saw any cell of a box (a wall the eye could not see shadowed nothing, and such a view is kept). */
function viewSaw(v     ,i0     ,j0     ,i1     ,j1     ){
 const a0=Math.max(i0,v.x0),a1=Math.min(i1,v.x1),b0=Math.max(j0,v.y0),b1=Math.min(j1,v.y1);
 for(let j=b0;j<=b1;j++)for(let i=a0;i<=a1;i++){const o=(j-v.y0)*v.bw+(i-v.x0);if((v.bits[o>>2]>>((o&3)*2))&3)return true;}
 return false;
}
/* The cells of a box laid again: back to the ground, then every standing structure the battle's grid holds there. */
function layBox(sim     ,W     ,x0     ,y0     ,x1     ,y1     ){
 const c=W.cell,nx=W.nx,ny=W.ny;
 const clip={i0:Math.max(0,Math.floor(x0/c)),j0:Math.max(0,Math.floor(y0/c)),i1:Math.min(nx-1,Math.ceil(x1/c)),j1:Math.min(ny-1,Math.ceil(y1/c))};
 if(clip.i1<clip.i0||clip.j1<clip.j0)return;
 for(let j=clip.j0;j<=clip.j1;j++)for(let i=clip.i0;i<=clip.i1;i++){const k=j*nx+i;W.top[k]=W.ground[k];}
 const cells=sim.cells,C=sim.GRID_CELL||6,pad=sim.GRID_PAD||0,gw=sim.gridW,gh=sim.gridH;
 if(cells&&gw&&gh){
  const seen=new Set();
  for(let gy=Math.floor((y0-1)/C)+pad;gy<=Math.floor((y1+1)/C)+pad;gy++)for(let gx=Math.floor((x0-1)/C)+pad;gx<=Math.floor((x1+1)/C)+pad;gx++){
   if(gx<0||gy<0||gx>=gw||gy>=gh)continue;
   const list=cells[gy*gw+gx];if(!list)continue;
   for(let i=0;i<list.length;i++){const o=list[i];if(seen.has(o))continue;seen.add(o);layObject(sim,W,o,clip);}
  }
 }else for(const o of sim.objects)layObject(sim,W,o,clip);
 coverBox(W,clip.i0-1,clip.j0-1,clip.i1+1,clip.j1+1);
 for(const [key,v] of W.views)if(v.x1>=clip.i0&&v.x0<=clip.i1&&v.y1>=clip.j0&&v.y0<=clip.j1&&viewSaw(v,clip.i0,clip.j0,clip.i1,clip.j1))W.views.delete(key);
}
function groundSync(sim     ,W     ){
 const rel=sim.relief,rv=sim._reliefVer|0;
 /* (Clear air 7.174) What the raster reads of a structure (whether it stands, its box and height) changes only with the
    grid's version (THE RULE, operations.js), a structure falling or standing again (the record of falls there) or one
    added; with none of the three moved since the last sync there is nothing to lay, and the mark is not taken. A mark
    compares every structure with its copy: 23-50 ms a second on the 172's field, for its one pilot. When one of them
    moves, the mark's comparison finds everything since the last mark, as before. */
 const sv=sim.standingVersion?sim.standingVersion():null,n=sim.objects?sim.objects.length:0;
 if(W.laid&&sv!=null&&W.sv===sv&&W.gv===sim.gridVersion&&W.n===n&&W.relief===rel&&W.reliefVer===rv)return;
 W.sv=sv;W.gv=sim.gridVersion;W.n=n;
 let whole=!W.laid||W.relief!==rel||W.reliefVer!==rv;
 const prev=W.mark;
 W.mark=sim.gridMark?sim.gridMark():null;
 let edits=null;
 if(!whole){edits=prev!=null&&sim.gridEditsSince?sim.gridEditsSince(prev):null;if(edits==null)whole=true;}
 if(whole){layWhole(sim,W);W.relief=rel;W.reliefVer=rv;W.laid=true;}
 else if(edits.length){const c=W.cell;for(const e of edits)layBox(sim,W,e.x0-c,e.y0-c,e.x1+c,e.y1+c);WAYS.stats.relays++;}
 W.version=sim.gridVersion;
}

/* ---- what a known position sees -------------------------------------------------------------------------------- */
/* Rays from the eye to the rim of its reach, a cell apart at the rim; along each ray the steepest line to a blocker so
   far is kept, and a cell is seen while the line to a man there is no lower than it (the usual test of sight over a
   height field), once for a man walking and once for a man crouching: two bits a cell. A cell is tested before its own
   top is counted, so a man at the near face of a wall is seen. The eye's own cell and its neighbours block nothing: a
   man reported at a window or in a sandbag post stands in a cell his own cover fills. A thousand rays of a hundred and
   seventy cells each at 2 m over 340 m: a millisecond or so; a vehicle's 900 m, three. */
function cast(sim     ,W     ,e     ){
 const t0=now(),c=W.cell,nx=W.nx,ny=W.ny,rc=Math.ceil(e.reach/c);
 let ci=Math.round(e.x/c),cj=Math.round(e.y/c);
 if(ci<0)ci=0;else if(ci>=nx)ci=nx-1;if(cj<0)cj=0;else if(cj>=ny)cj=ny-1;
 const x0=Math.max(0,ci-rc),y0=Math.max(0,cj-rc),x1=Math.min(nx-1,ci+rc),y1=Math.min(ny-1,cj+rc),bw=x1-x0+1,bh=y1-y0+1;
 const bits=new Uint8Array((bw*bh+3)>>2),top=W.top,ground=W.ground;
 const ez=ground[cj*nx+ci]+e.eye,ts=WAYS.stand,tc=WAYS.crouch;
 const mark=(i     ,j     ,b     )=>{const o=(j-y0)*bw+(i-x0);bits[o>>2]|=b<<((o&3)*2);};
 mark(ci,cj,3);
 const n=Math.max(72,Math.ceil(2*Math.PI*rc)),TAU=2*Math.PI,rc2=rc*rc;
 for(let r=0;r<n;r++){
  const a=r/n*TAU,dx=DM.cos(a),dy=DM.sin(a);
  /* Every cell the ray crosses, in order (the grid walk of Amanatides and Woo), not a sample a cell along it: a sampled
     ray stepped over the corner of a wall on a diagonal and let the view through it, and two neighbouring rays left a
     spoke of cells between them unmarked, which the men then took as the one unseen lane. */
  const sx=dx>0?1:dx<0?-1:0,sy=dy>0?1:dy<0?-1:0;
  const tdx=sx?Math.abs(1/dx):Infinity,tdy=sy?Math.abs(1/dy):Infinity;
  let tmx=sx?tdx*.5:Infinity,tmy=sy?tdy*.5:Infinity,i=ci,j=cj,steep=-Infinity;
  for(;;){
   if(tmx<tmy){i+=sx;tmx+=tdx;}else{j+=sy;tmy+=tdy;}
   if(i<0||j<0||i>=nx||j>=ny)break;
   const di=i-ci,dj=j-cj,q2=di*di+dj*dj;
   if(q2>rc2)break;
   const k=j*nx+i,d=Math.sqrt(q2)*c,g=ground[k];
   let b=0;
   if((g+ts-ez)/d>=steep){b=1;if((g+tc-ez)/d>=steep)b=3;}
   if(b)mark(i,j,b);
   if(q2>=4){const bs=(top[k]-ez)/d;if(bs>steep)steep=bs;}
  }
 }
 WAYS.stats.casts++;WAYS.stats.castMs+=now()-t0;
 return{id:++viewSerial,ci,cj,x0,y0,x1,y1,bw,bh,bits,used:0};
}
/* What a holder believes is looking from where: the picture's recent reports, one to a position, the freshest first,
   each by what it is; and anything the operation has briefed. */
function eyesOf(sim     ,team     ,reports     ){
 const out       =[],t=sim.time,age=WAYS.age,K=WAYS.kind;
 const recent=[];
 for(const r of reports||[])if(r&&t-r.time<age&&Number.isFinite(r.x+r.y))recent.push(r);
 recent.sort((a,b)=>b.time-a.time);
 const add     =(x     ,y     ,kind     ,fresh     )=>{
  if(out.length>=WAYS.eyes||out.some(e=>dist(e,{x,y})<WAYS.merge))return;
  const k=K[kind]||K.unknown;
  out.push({x,y,kind,reach:Math.min(k.reach,sim.ways().diag),eye:k.eye,flat:!!k.flat,w:Math.round(k.w*fresh*10)/10,v:null});
 };
 for(const r of recent)add(r.x,r.y,r.source==='sound'?'sound':r.vehicle?'vehicle':(K[r.kind]?r.kind:'unknown'),1-.5*(t-r.time)/age);
 if(sim.briefedEnemy)for(const b of sim.briefedEnemy(team)||[])if(b&&Number.isFinite(b.x+b.y))add(b.x,b.y,'brief',1);
 return out;
}
/* The views a holder's eyes need, a few cast each run (the cache is the battle's, so a position every holder knows is
   cast once); a holder is its eyes, their views and whether any is in. */
function holderSync(sim     ,W     ,key     ,team     ,reports     ,budget     ){
 const eyes=eyesOf(sim,team,reports);
 let any=false;
 for(const e of eyes){
  /* One view serves the positions in one `merge` square (10 m): a contact reported a few metres on from where it was
     last reported does not cost a cast, which is what keeps a picture of moving men from eating every cast. */
  const vk=e.reach+'/'+e.eye+'@'+Math.round(e.y/WAYS.merge)*W.nx+Math.round(e.x/WAYS.merge);
  let v=W.views.get(vk);
  if(!v){
   if(budget.left<=0)continue;
   v=cast(sim,W,e);budget.left--;W.views.set(vk,v);
   if(W.views.size>WAYS.views){let old=null,ok=null;for(const [k,x] of W.views)if(!old||x.used<old.used){old=x;ok=k;}W.views.delete(ok);}
  }
  v.used=sim.tick;e.v=v;any=true;
 }
 W.holders.set(key,{key,team,eyes,any,at:sim.tick});
}
/* What a holder's eyes make of a cell: seen standing (S) and seen crouching (C), weighted by the eye and its distance. */
const SC={S:0,C:0};
function seenAt(W     ,eyes     ,i     ,j     ,out     ){
 let S=0,C=0;
 const c=W.cell,to=WAYS.fall.to,at=WAYS.fall.at;
 for(let n=0;n<eyes.length;n++){
  const e=eyes[n],v=e.v;
  if(!v||i<v.x0||i>v.x1||j<v.y0||j>v.y1)continue;
  const o=(j-v.y0)*v.bw+(i-v.x0),b=(v.bits[o>>2]>>((o&3)*2))&3;
  if(!b)continue;
  let w=e.w;
  if(!e.flat){const dx=(i-v.ci)*c,dy=(j-v.cj)*c,d=Math.sqrt(dx*dx+dy*dy);if(d>to)w*=1-(d-to)/Math.max(1,e.reach-to)*(1-at);}
  S+=w;if(b&2)C+=w;
 }
 out.S=S;out.C=C;return out;
}
function holderOf(W     ,key     ){const h=W.holders.get(key);return h||null;}
/* One cell, read as the company reads it: what watches it standing and crouching, what the side has learnt, cover. */
P.waysAt=function(team     ,x     ,y     ){
 const W=store(this),k=cellOf(W,x,y),i=k%W.nx,j=(k-i)/W.nx,h=holderOf(W,'co:'+(team===1?1:0)),side=W.side[team===1?1:0];
 const r     =seenAt(W,h?h.eyes:NO_EYES,i,j,{S:0,C:0});
 return{seen:r.S,seenCrouch:r.C,danger:side.danger[k],cover:W.cover[k],top:W.top[k],ground:W.ground[k],cell:W.cell};
};
P.waysExposure=function(team     ,x     ,y     ){const a=this.waysAt(team,x,y);return a.seen+a.danger;};
/* The company's reading of the whole field, for the overlay and the gallery (allocates; not for the search). */
P.waysField=function(team     ){
 const W=store(this),h=holderOf(W,'co:'+(team===1?1:0)),eyes       =h?h.eyes:NO_EYES,S=new Float32Array(W.N),C=new Float32Array(W.N),r={S:0,C:0};
 for(let j=0;j<W.ny;j++)for(let i=0;i<W.nx;i++){seenAt(W,eyes,i,j,r);const k=j*W.nx+i;S[k]=r.S;C[k]=r.C;}
 return{seen:S,seenCrouch:C,danger:W.side[team===1?1:0].danger,cover:W.cover,eyes,nx:W.nx,ny:W.ny,cell:W.cell};
};

/* ---- what a side has learnt ------------------------------------------------------------------------------------ */
/* Ground where our men have been hit, killed, pinned or shot at is ground somebody is watching, whether or not anybody
   saw who (ground-sense.js's lesson, kept here at the fields' own resolution, in metres). A death or a hit is a lesson a
   section keeps most of the fight (a half-life of five minutes); a minute pinned, or a crack past a man with nothing
   between him and where it came from, a passing one (a minute). Deposited where it happened, spread over ten metres. */
function deposit(sim     ,W     ,team     ,x     ,y     ,w     ,fast     ){
 if(!(w>0)||team!==0&&team!==1)return;
 const side=W.side[team],d=fast?side.fast:side.slow,sum=side.danger,c=W.cell,nx=W.nx,ny=W.ny,SP=WAYS.learn.spread,R=SP[SP.length-1][0],rc=Math.ceil(R/c);
 const ci=Math.round(x/c),cj=Math.round(y/c);
 for(let j=cj-rc;j<=cj+rc;j++){
  if(j<0||j>=ny)continue;
  for(let i=ci-rc;i<=ci+rc;i++){
   if(i<0||i>=nx)continue;
   const dd=Math.sqrt(((i-ci)*c)**2+((j-cj)*c)**2);
   let f=0;for(let q=0;q<SP.length;q++)if(dd<=SP[q][0]+1e-9){f=SP[q][1];break;}
   if(f>0){const k=j*nx+i;d[k]+=w*f;sum[k]+=w*f;}
  }
 }
 side.any=true;WAYS.stats.deposits++;
}
P.waysDeposit=function(team     ,x     ,y     ,w     ,fast     ){deposit(this,store(this),team,x,y,w,!!fast);};
function stepLearn(sim     ,W     ,dt     ){
 const L=WAYS.learn,fs=Math.pow(.5,dt/L.slow),ff=Math.pow(.5,dt/L.fast);
 for(const side of W.side){
  if(!side.any)continue;
  const a=side.slow,b=side.fast,d=side.danger;let any=false;
  for(let i=0;i<d.length;i++){
   let s=a[i]*fs,f=b[i]*ff;
   if(s<.02)s=0;if(f<.02)f=0;
   a[i]=s;b[i]=f;d[i]=s+f;if(s>0||f>0)any=true;
  }
  side.any=any;
 }
 const men=W.men,last=W.learnAt,t=sim.time;
 for(const u of sim.units){
  if(u.zombie||u.vehicle||u.editorRemoved||u.team!==0&&u.team!==1)continue;
  let m=men.get(u.id);
  if(!m){m={hurt:-1,dead:false,shot:-1};men.set(u.id,m);}
  const hurt=(u.wounds?u.wounds.length:0)+(u.dead?1:0)+(u.exOut?1:0);
  if(m.hurt>=0&&hurt>m.hurt)deposit(sim,W,u.team,u.x,u.y,L.hit+(u.dead&&!m.dead?L.dead:0),false);
  m.hurt=hurt;m.dead=!!u.dead;
  if(u.alive&&u.suppression>.7)deposit(sim,W,u.team,u.x,u.y,L.pinned,true);
  /* The crack of a round past him (ai-picture.js crackHeard stamps shotAtAt, no oftener than every 1.5 s): a lesson
     only where nothing he knows of stood between him and where it came from; a trench with fire going over it is
     where a soldier wants to be. */
  const sa=u.shotAtAt;
  if(sa!=null&&sa>m.shot&&sa>last&&sa<=t&&u.alive){
   const mem=u.memory;
   if(!mem||!(t-mem.time<3)||!sim.protectedAt||!sim.protectedAt(u,mem,u.posture))deposit(sim,W,u.team,u.x,u.y,L.crack,true);
  }
  if(sa!=null)m.shot=sa;
 }
 W.learnAt=t;
}

/* ---- the man who reads it --------------------------------------------------------------------------------------- */
/* Whose picture he reads: his section's (a man of a section), the company's (the section's route and the flank, asked
   through a proxy with no id, at the leader's weighting minds.js hands down), or one named on him (`ways:{holder,k}`).
   His fieldcraft is read, never made: ensurePerson draws dice, so a man without a person reads as middling. Null when
   there is nothing to read, and the search is then as fast as it was. */
function profileOf(sim     ,u     ,vehicle     ){
 if(vehicle||!u||u.zombie||u.civilian||u.civ||u.id<0)return null;
 const team=u.team;
 if(team!==0&&team!==1)return null;
 const W=store(sim),side=W.side[team];
 const named=u.ways&&typeof u.ways==='object'?u.ways:null;
 const holder=named&&named.holder?holderOf(W,named.holder):u.id===undefined?holderOf(W,'co:'+team):u.squad?holderOf(W,'sec:'+u.squad):null;
 const anySeen=!!(holder&&holder.any);
 if(!anySeen&&!side.any)return null;
 const p=u.person,f=clamp(p&&p.skills&&p.skills.fieldcraft!=null?p.skills.fieldcraft:p&&p.training!=null?p.training:.5,0,1);
 let k;
 if(named&&named.k!=null)k=named.k;
 else if(u.id===undefined)k=sim._groundWeight??WAYS.weight*(WAYS.band.worst+(WAYS.band.best-WAYS.band.worst)*.5);
 else{
  k=WAYS.weight*(WAYS.band.worst+(WAYS.band.best-WAYS.band.worst)*f);
  if(u.fireEscape)return null;
  k*=1-WAYS.fear*clamp(u.suppression||0,0,1);
  if(u.rush&&u.rush.up||u.slotPace==='sprint')k*=WAYS.rush;
  if(u.covert||u.slot&&u.slot.stealth)k*=WAYS.stealth;
 }
 let kc=anySeen&&u.id!==undefined?WAYS.cover.k*(.3+.7*f):0;
 if(kc>0&&(u.covert||u.slot&&u.slot.stealth))kc*=WAYS.stealth;
 if(!(k>0)&&!(kc>0))return null;
 return{W,side,eyes:anySeen?holder.eyes:NO_EYES,ks:anySeen?k:0,kd:side.any?k:0,kc,f};
}
P.waysProfile=function(u     ,vehicle     ){return reads()&&u&&this.map?profileOf(this,u,!!vehicle):null;};
/* The layer's own function of a cell for this man (the tests and the inspector; the outermost routeCost.layer on the
   prototype is whichever file wrapped the chain last). */
P.waysCellFn=function(u     ,vehicle     ){const pr=reads()&&u&&this.map?profileOf(this,u,!!vehicle):null;return pr?cellFn(pr):null;};
/* The number a cell adds for this man: seen standing he is seen; seen standing and not crouching he goes through at a
   crouch, for a crouch's price; what has been learnt of the cell; and, where nothing he knows of watches it, whether
   there is cover beside it against what he does not know of. Never below nought. */
function cellFn(pr     ){
 const {W,side,eyes,ks,kd,kc}=pr,danger=side.danger,cover=W.cover,nx=W.nx,ny=W.ny,inv=1/W.cell,cap=WAYS.cap,cc=WAYS.crouchCost,r=SC;
 return function(x     ,y     ){
  let i=Math.round(x*inv),j=Math.round(y*inv);
  if(i<0)i=0;else if(i>=nx)i=nx-1;if(j<0)j=0;else if(j>=ny)j=ny-1;
  const k=j*nx+i;let v=0,S=0;
  if(ks>0&&eyes.length){
   seenAt(W,eyes,i,j,r);S=r.S;
   if(S>0){const a=ks*(S<cap?S:cap),C=r.C,b=cc+ks*(C<cap?C:cap);v+=b<a?b:a;}
  }
  if(kd>0){const d=danger[k];if(d>0)v+=kd*(d<cap?d:cap);}
  if(kc>0&&S===0&&!cover[k])v+=kc;
  return v;
 };
}
/* Where he stands, is he seen walking and not crouching: then he keeps his head down (ai-soldier.js executeSlot). */
P.waysCrouchHere=function(u     ){
 if(!reads()||!u||!this.map)return false;
 const pr=profileOf(this,u,false);
 if(!pr||!pr.eyes.length)return false;
 const W=pr.W,k=cellOf(W,u.x,u.y),i=k%W.nx,j=(k-i)/W.nx,r=seenAt(W,pr.eyes,i,j,SC);
 return r.S>0&&r.C<r.S;
};
/* Into the route search as a layer (operations.js, THE CONTRACT): prepare gives, for this man and this search, null or a
   pure function of a cell; the search works it out once per cell and adds it in the chain's order. Loaded right after
   ground-sense.js, so the layers of mines, light and the trench sit above this one; off, prepare gives null and the
   chain is the chain it was. A chain asked per edge (a wrapper that declares no layer) asks the same function, kept for
   the man and the step. */
const baseCost=P.routeCost;
function edgeFn(sim     ,u     ,vehicle     ){
 /* Kept for the search in hand (the classic search sets _pathCell for its length, a new one each search), not for the
    step: a man may ask twice in one think, and between the two his reading may change (a rush begun, fear). */
 const W=store(sim),pc=sim._pathCell||null,e=W.edge;
 if(e&&e.u===u&&e.vehicle===!!vehicle&&e.pc===pc&&(pc||e.tick===sim.tick))return e.fn;
 const pr=profileOf(sim,u,!!vehicle),fn=pr?cellFn(pr):null;
 W.edge={u,tick:sim.tick,vehicle:!!vehicle,pc,fn};
 return fn;
}
P.routeCost=function(u     ,a     ,b     ,vehicle     ){
 const c=baseCost.call(this,u,a,b,vehicle);
 if(!reads()||!u||!this.map)return c;
 const f=edgeFn(this,u,vehicle);
 return f?c+f.call(this,b.x,b.y):c;
};
P.routeCost.layer={ways:true,inner:baseCost,prepare(u     ,vehicle     ){
 if(!reads()||!u||!this.map)return null;
 const pr=profileOf(this,u,!!vehicle);
 if(!pr)return null;
 WAYS.stats.layers++;
 return cellFn(pr);
}};

/* ---- the planner, at the fields' scale ----------------------------------------------------------------------------- */
/* ground-sense.js's coarse planner over the fields: A* over the ways cells (or two-by-two blocks of them on a field over
   ninety thousand cells), each step costing its length and more for what the holder's eyes see of the cell and what the
   side has learnt of it, at the asker's weighting; a cell something stands in is dear, not refused; a corridor round the
   start and the goal and a budget of pops bound it. Kept scratch, stamped by search, so nothing is allocated per plan.
   Returns the plan as ground-sense.js's groundPath did: its cells, its exposure times length, its length and the raster
   it is on; null when there is no way within the budget. */
function plannerOf(sim     ,W     ){
 const m=W.N>90000?2:1,pnx=Math.ceil(W.nx/m),pny=Math.ceil(W.ny/m),PN=pnx*pny;
 let Pl=W.plan;
 if(Pl&&Pl.m===m&&Pl.pnx===pnx&&Pl.pny===pny)return Pl;
 Pl=W.plan={m,pnx,pny,PN,C:W.cell*m,g:new Float64Array(PN),par:new Int32Array(PN),stamp:new Uint32Array(PN),done:new Uint32Array(PN),gen:0,
  hk:new Int32Array(4096),hf:new Float64Array(4096)};
 return Pl;
}
const PDIRS=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,Math.SQRT2],[1,-1,Math.SQRT2],[-1,1,Math.SQRT2],[-1,-1,Math.SQRT2]];
function planCentre(Pl     ,W     ,I     ,J     ){const h=(Pl.m-1)/2;return{x:(I*Pl.m+h)*W.cell,y:(J*Pl.m+h)*W.cell};}
/* ---- where a man can walk to (Pace 7.315) ---------------------------------------------------------------------- */
/* A field with water on it: a river (waters.ts) or the sea (landing.ts). */
const hasWater=(sim     )=>!!(S.waterModel&&sim.waterDepth&&(sim._chanIndex||sim.seaDepth));
/* A plan cell is shut by water when the water at its middle is deeper than a man can stand in (waters.ts,
   S.waterModel.stand, 1.25 m), except where a river's own crossings are (its bridges and fords, waters.ts): the cells
   round a bridge's span and across a ford's width are open whatever is under them, for the metre legs to find the deck
   or the shallows. Read at a cell's middle and joined only side to side (below), a river at least a cell wide is a
   wall; a test that let a cell through when any of five points in it was dry let the flood across the Harta (34 m
   wide, at 16 m cells) by the cells on its banks. Water does not move, so each cell is asked once and kept (1 dry, 2
   too deep). */
function wetPrepare(sim     ,Pl     ,W     ){
 if(Pl.wet)return;
 Pl.wet=new Uint8Array(Pl.PN);
 for(const ch of sim.channels||[]){
  for(const b of ch.bridges||[])if(b&&Number.isFinite(b.x+b.y))dryDisc(Pl,W,b.x,b.y,(b.length||(ch.width||20)+10)/2+Pl.C/2);
  for(const f of ch.fords||[])if(f&&Number.isFinite(f.x+f.y))dryDisc(Pl,W,f.x,f.y,(ch.width||20)/2+Pl.C);
 }
}
function dryDisc(Pl     ,W     ,x        ,y        ,r        ){
 const c=planAt(Pl,W,{x,y}),cI=c%Pl.pnx,cJ=(c-cI)/Pl.pnx,n=Math.ceil(r/Pl.C)+1;
 for(let J=Math.max(0,cJ-n);J<=Math.min(Pl.pny-1,cJ+n);J++)for(let I=Math.max(0,cI-n);I<=Math.min(Pl.pnx-1,cI+n);I++){
  const p=planCentre(Pl,W,I,J);if(Math.hypot(p.x-x,p.y-y)<=r)Pl.wet[J*Pl.pnx+I]=1;
 }
}
function wetCell(sim     ,Pl     ,W     ,q        ,I        ,J        ){
 let w=Pl.wet[q];
 if(!w){const p=planCentre(Pl,W,I,J);w=Pl.wet[q]=sim.waterDepth(p.x,p.y)>S.waterModel.stand?2:1;}
 return w===2;
}
/* Every piece of ground a man can walk to without going deeper than he can stand, numbered: one flood over the plan's
   cells, once (water does not move), each bank of a river with no crossing its own number, the banks of one that is
   bridged or forded the same. Wet cells are -1. */
function footRegions(sim     ){
 const W=store(sim),Pl=plannerOf(sim,W);
 if(Pl.region)return Pl;
 const t0=now(),PN=Pl.PN,pnx=Pl.pnx,pny=Pl.pny,R=Pl.region=new Int32Array(PN);
 if(!hasWater(sim)){R.fill(1);Pl.regions=1;return Pl;}
 wetPrepare(sim,Pl,W);
 const stack=new Int32Array(PN);
 let n=0;
 for(let s0=0;s0<PN;s0++){
  if(R[s0])continue;
  const sI=s0%pnx,sJ=(s0-sI)/pnx;
  if(wetCell(sim,Pl,W,s0,sI,sJ)){R[s0]=-1;continue;}
  let top=0;stack[top++]=s0;R[s0]=++n;
  while(top){
   const k=stack[--top],I=k%pnx,J=(k-I)/pnx;
   for(let d=0;d<4;d++){             // side to side only: a diagonal step would slip between two wet cells
    const a=I+PDIRS[d][0],b=J+PDIRS[d][1];
    if(a<0||b<0||a>=pnx||b>=pny)continue;
    const q=b*pnx+a;
    if(R[q])continue;
    if(wetCell(sim,Pl,W,q,a,b)){R[q]=-1;continue;}
    R[q]=n;stack[top++]=q;
   }
  }
 }
 Pl.regions=n;WAYS.stats.regionMs=now()-t0;
 return Pl;
}
const planAt=(Pl     ,W     ,p     )=>{let I=Math.floor(Math.round(p.x/W.cell)/Pl.m),J=Math.floor(Math.round(p.y/W.cell)/Pl.m);
 if(I<0)I=0;else if(I>=Pl.pnx)I=Pl.pnx-1;if(J<0)J=0;else if(J>=Pl.pny)J=Pl.pny-1;return J*Pl.pnx+I;};
/* The piece of ground a man at p stands on (0 in water too deep to stand in), and whether a man can walk from a to b. A
   point in deep water says nothing either way, so it is let through: its own route will find out. */
P.footRegion=function(p     ){const Pl=footRegions(this),r=Pl.region[planAt(Pl,store(this),p)];return r>0?r:0;};
P.footReach=function(a     ,b     ){
 if(!hasWater(this))return true;
 const ra=this.footRegion(a),rb=this.footRegion(b);
 return !ra||!rb||ra===rb;
};
P.waysPlan=function(team     ,from     ,to     ,weight     ,holderKey     ,hard     ){
 const t0=now(),W=store(this);
 if(!W.laid)groundSync(this,W);
 const Pl=plannerOf(this,W),m=Pl.m,pnx=Pl.pnx,pny=Pl.pny,C=Pl.C,nx=W.nx,ny=W.ny,top=W.top,ground=W.ground;
 const side=W.side[team===1?1:0],danger=side.danger,cap=WAYS.cap,wt=weight>0?weight:0;
 const h=holderOf(W,holderKey||('co:'+(team===1?1:0))),eyes       =h&&h.any?h.eyes:NO_EYES,r=SC;
 const at=(p     )=>{let I=Math.floor(Math.round(p.x/W.cell)/m),J=Math.floor(Math.round(p.y/W.cell)/m);if(I<0)I=0;else if(I>=pnx)I=pnx-1;if(J<0)J=0;else if(J>=pny)J=pny-1;return J*pnx+I;};
 const exposure=(I     ,J     )=>{let e=0;for(let dj=0;dj<m;dj++){const j=J*m+dj;if(j>=ny)break;for(let di=0;di<m;di++){const i=I*m+di;if(i>=nx)break;
  let v=danger[j*nx+i];if(eyes.length){seenAt(W,eyes,i,j,r);v+=r.S;}if(v>e)e=v;}}return e<cap?e:cap;};
 const open=(I     ,J     )=>{const p=planCentre(Pl,W,I,J),k=cellOf(W,p.x,p.y);return top[k]-ground[k]<.3;};
 /* (Pace 7.315) Water deeper than a man can stand in is shut to the plan, as it is to his own steps (wetCell below). A
    plan across a woodland pond 3.3 m deep laid its turning points in it, and a section whose places were all under
    water stood on the bank saying it was moving, for five minutes and more. */
 const wets=hasWater(this);
 if(wets)wetPrepare(this,Pl,W);
 const gen=++Pl.gen,g=Pl.g,par=Pl.par,stamp=Pl.stamp,done=Pl.done;
 if(gen>=0xfffffff0){stamp.fill(0);done.fill(0);Pl.gen=1;}
 let hk=Pl.hk,hf=Pl.hf,hn=0;
 const push=(k     ,f     )=>{if(hn>=hk.length){const k2=new Int32Array(hk.length*2),f2=new Float64Array(hf.length*2);k2.set(hk);f2.set(hf);hk=Pl.hk=k2;hf=Pl.hf=f2;}
  let i=hn++;while(i){const q=(i-1)>>1;if(hf[q]<=f)break;hk[i]=hk[q];hf[i]=hf[q];i=q;}hk[i]=k;hf[i]=f;};
 const pop=()=>{const k=hk[0];hn--;if(hn){const lk=hk[hn],lf=hf[hn];let i=0;while(i*2+1<hn){let j=i*2+1;if(j+1<hn&&hf[j+1]<hf[j])j++;if(hf[j]>=lf)break;hk[i]=hk[j];hf[i]=hf[j];i=j;}hk[i]=lk;hf[i]=lf;}return k;};
 const s=at(from),goal=at(to),sI=s%pnx,sJ=(s-sI)/pnx,gI=goal%pnx,gJ=(goal-gI)/pnx;
 /* (Pace 7.315) across water with no bridge or ford between: no plan, at once, rather than a search of the whole
    corridor that cannot end at the goal */
 if(wets&&!this.footReach(from,to)){WAYS.stats.planShut=(WAYS.stats.planShut|0)+1;return null;}
 /* (The way 7.287) the ground, priced for the asker by the battle's own route layers along each step (way.ts
    S.wayGroundOf), and the rest of the way guessed at the going rate of the country between; a plan for a bare point, or
    with the model off, prices what is seen and the walls alone, as it did */
 const gw=S.wayGroundOf?S.wayGroundOf(this,from):null,hc=(m-1)/2,cw=W.cell;
 const rate=gw?gw.rate(from.x,from.y,to.x,to.y):1.2;
 /* the corridor: the box round the start and the goal, widened */
 const mg=Math.ceil(WAYS.planBox/C),bI0=Math.max(0,Math.min(sI,gI)-mg),bI1=Math.min(pnx-1,Math.max(sI,gI)+mg),bJ0=Math.max(0,Math.min(sJ,gJ)-mg),bJ1=Math.min(pny-1,Math.max(sJ,gJ)+mg);
 /* the budget: so many pops, or twice the corridor's cells when that is more. The floor suits Lift's eight-metre plan cells;
    at two-metre cells a plan across a 240 m field at a good reader's weighting walks most of the corridor, and failed. */
 const pops=Math.max(WAYS.planCap,2*(bI1-bI0+1)*(bJ1-bJ0+1));
 stamp[s]=gen;g[s]=0;par[s]=-1;push(s,0);
 let loops=0,found=s===goal;
 while(hn&&!found&&loops++<pops){
  const k=pop();
  if(done[k]===gen)continue;done[k]=gen;
  if(k===goal){found=true;break;}
  const I=k%pnx,J=(k-I)/pnx;
  for(let d=0;d<8;d++){
   const dir=PDIRS[d],a=I+dir[0],b=J+dir[1];
   if(a<bI0||b<bJ0||a>bI1||b>bJ1)continue;
   const q=b*pnx+a;
   if(done[q]===gen)continue;
   /* A cell something stands in is dear (eight cells' worth: a wall is crossed only where going round costs more, a
      door being in it somewhere for the metre leg to find), or, asked `hard`, shut: the second plan when the first
      leg could not get through. */
   const isOpen=q===goal||open(a,b);
   if(!isOpen&&hard)continue;
   if(wets&&q!==goal&&wetCell(this,Pl,W,q,a,b))continue;
   let cost=g[k]+C*dir[2]*(1+wt*exposure(a,b))+(isOpen?0:C*8);
   if(gw)cost+=gw.edge(k,d,C,(I*m+hc)*cw,(J*m+hc)*cw,(a*m+hc)*cw,(b*m+hc)*cw,dir[0],dir[1]);
   if(stamp[q]!==gen||cost<g[q]){stamp[q]=gen;g[q]=cost;par[q]=k;push(q,cost+rate*C*Math.hypot(a-gI,b-gJ));}
  }
 }
 WAYS.stats.plans++;WAYS.stats.planMs+=now()-t0;WAYS.stats.planPops=(WAYS.stats.planPops|0)+loops;
 if(!found){WAYS.stats.planFails++;return null;}
 const cells=[];
 for(let k=goal,n=0;k>=0&&n<=Pl.PN;k=par[k],n++){cells.push(k);if(k===s)break;}
 cells.reverse();
 let e=0,shut=0;for(const k of cells){e+=exposure(k%pnx,(k/pnx)|0)*C;if(k!==goal&&k!==s&&!open(k%pnx,(k/pnx)|0))shut++;}
 return{cells,exposure:e,shut,length:cells.length*C,f:{nx:pnx,ny:pny,C}};
};
/* The plan's turning points, one every `legM` metres along it (the last cell too), as points on the ground. */
P.waysTurns=function(plan     ,legM     ){
 const W=store(this),Pl=plannerOf(this,W),cells=plan.cells,out=[];
 let acc=0,prev=null;
 for(let n=0;n<cells.length;n++){
  const k=cells[n],I=k%Pl.pnx,J=(k-I)/Pl.pnx;
  if(prev)acc+=Pl.C*Math.hypot(I-prev.I,J-prev.J);
  prev={I,J};
  if(n>0&&(acc>=legM||n===cells.length-1)){out.push(planCentre(Pl,W,I,J));acc=0;}
 }
 return out;
};

/* ---- a long route: planned coarse, walked a leg at a time -------------------------------------------------------- */
/* A foot route longer than `far`, asked without a box, budget or keep of its own: the plan at the man's own reading, the
   first leg searched on the metre grid with a small budget, the turning points after it as the rest of the route, each
   marked (t:1) so that `ways.legs` turns it into the next metre leg as he comes to it. A plan or a first leg that
   fails, or a plan asked past the step's allowance, falls back to the search as it was. */
const basePathTo=P.pathTo;
/* (The way 7.287) the turning points of the last plan whose legs could not be walked, by its asker: a section that finds no
   metre way follows these (ai-section.ts sectionRoute), not a line laid over everything */
const PLANNED=new WeakMap();
P.waysPlanTurns=function(u     ){return u?PLANNED.get(u)||null:null;};
function legged(sim     ,u     ,target     ){
 const W=store(sim);
 PLANNED.delete(u);
 if(!W.laid)groundSync(sim,W);
 if(W.planTick!==sim.tick){W.planTick=sim.tick;W.plansThisStep=0;}
 /* past the step's allowance of plans, the search as it was (a step that asks for more than sixteen long routes is a
    landing's first think; the next step plans again) */
 if(W.plansThisStep>=WAYS.plansAStep){WAYS.stats.plansCapped++;return null;}
 W.plansThisStep++;
 const pr=profileOf(sim,u,false),weight=pr?Math.max(pr.ks,pr.kd):0;
 const holder=u.squad?'sec:'+u.squad:undefined;
 const w=sim.map.w,h=sim.map.h,last={x:clamp(Math.round(target.x),2,w-2),y:clamp(Math.round(target.y),2,h-2)};
 /* The plan through soft walls first (a goal inside a building has to cross one); if its first legs cannot be walked,
    the plan round every wall; then the search as it was. */
 for(let pass=0;pass<2;pass++){
  const plan=sim.waysPlan(u.team,u,target,weight,holder,pass===1);
  if(!plan||plan.cells.length<2){if(pass===0)continue;return null;}
  const turns=sim.waysTurns(plan,WAYS.leg);
  if(!turns.length||dist(turns[turns.length-1],last)<WAYS.leg*.5)turns.pop();
  turns.push(last);
  if(S.mountainWayModel&&S.mountainWayModel.on===true&&S.mountainWayModel.plan!==false)PLANNED.set(u,turns.map((p     ,i     )=>i===turns.length-1?{x:last.x,y:last.y}:(sim.standable?sim.standable(p):{x:p.x,y:p.y})));
  const tries=Math.min(2,turns.length-1);
  for(let t=0;t<tries;t++){
   const p=sim.standable?sim.standable(turns[t]):turns[t];
   const leg=basePathTo.call(sim,u,p,false,{budget:WAYS.legBudget});
   if(!leg.length)continue;
   for(let q=t+1;q<turns.length;q++){
    const r=q===turns.length-1?last:(sim.standable?sim.standable(turns[q]):turns[q]);
    leg.push({x:r.x,y:r.y,t:1});
   }
   WAYS.stats.legs++;
   return leg;
  }
  WAYS.stats.legFails++;
  /* (The way 7.287) a plan through no wall is the plan round every wall as well (shutting walls only dears ways it did
     not take): asking it again found the same way and its legs failed again, the dearest part of a section's search */
  if(plan.shut===0)break;
 }
 return null;
}
function routeOf(           u     ,target     ,vehicle     ,opts     ){
 if(!reads()||vehicle||!u||u.zombie||u.team!==0&&u.team!==1||!this.map||!target)return basePathTo.apply(this,arguments);
 if(opts&&(opts.box!=null||opts.budget||opts.keep))return basePathTo.apply(this,arguments);
 if(!Number.isFinite(target.x+target.y)||!(dist(u,target)>WAYS.far))return basePathTo.apply(this,arguments);
 return legged(this,u,target)||basePathTo.apply(this,arguments);
}
/* The last answer, kept a second: per man, from within two metres of where he stood, to within six metres of the same
   target (a target drifts: a place at a moving carrier's back, a section's centre). Two of 7.7.1's loops ask a route
   every step while a man's path is thrown away as fast as it is given: the second man of a two-man carry whose place had
   gone over a hundred-metre barrier (medical.js asks again at once while his path is empty) ran a full search to find
   nothing every step, twelve milliseconds a step for the rest of a Lift; a man rejoining his section (reorganisation.js)
   asked for the same 76 m route 452 times in twelve seconds. Kept, each asks once a second and is handed his own copy
   of the answer between. Vehicles, the infected and the proxies are not kept; a search with a box, a budget or `keep` is
   a search of its own. */
const LAST=new WeakMap();
const copyRoute=(r     )=>r.map((p     )=>({...p}));
P.pathTo=function(u     ,target     ,vehicle     ,opts     ){
 const man=on()&&!vehicle&&u&&u.id!=null&&!u.zombie&&target&&Number.isFinite(target.x+target.y)&&!(opts&&(opts.keep||opts.box!=null||opts.budget));
 if(man){const m=LAST.get(u);
  if(m&&this.tick-m.tick<WAYS.memory&&Math.abs(m.tx-target.x)<WAYS.memoryNear&&Math.abs(m.ty-target.y)<WAYS.memoryNear&&Math.abs(m.x-u.x)<2&&Math.abs(m.y-u.y)<2){
   if(m.route){WAYS.stats.wayKept++;return copyRoute(m.route);}
   WAYS.stats.noWayKept++;return[];}}
 const r=routeOf.apply(this,arguments       );
 if(man)LAST.set(u,{x:u.x,y:u.y,tx:target.x,ty:target.y,tick:this.tick,route:r&&r.length?copyRoute(r):null});
 return r;
};
/* The next leg: a man whose route's head is a turning point of a plan searches the metre way to it from where he stands,
   inside a box round the two, and walks that instead of the straight line. No way found and he walks the line, and the
   mover's own rule re-routes him if it meets a wall. */
function stepLegs(sim     ,W     ){
 const B=WAYS.legBox;
 for(const u of sim.units){
  if(!u.alive||u.vehicle||u.zombie||u.editorRemoved)continue;
  const p=u.path;
  if(!p||!p.length||p[0].t!==1)continue;
  const t=p[0],box={x0:Math.min(u.x,t.x)-B,y0:Math.min(u.y,t.y)-B,x1:Math.max(u.x,t.x)+B,y1:Math.max(u.y,t.y)+B};
  const leg=basePathTo.call(sim,u,t,false,{budget:WAYS.legBudget,box});
  WAYS.stats.legsOn++;
  if(leg.length)p.splice(0,1,...leg);
  else p[0]={x:t.x,y:t.y};   // walked as the line; not asked again
 }
}

/* ---- into the step ------------------------------------------------------------------------------------------------ */
const E=typeof CinderEngine!=='undefined'?CinderEngine:null;
if(E&&E.system){
 const want=(sim     )=>on()&&!!sim.map&&!sim.result&&!!sim.units;
 E.system({name:'ways.ground',phase:'start',every:WAYS.every.ground,reads:['structures','relief'],writes:['ways.top','ways.cover'],when:want,
  run(sim     ){groundSync(sim,store(sim));}});
 E.system({name:'ways.seen',phase:'start',every:WAYS.every.seen,after:['ways.ground'],reads:['picture','ways.top'],writes:['ways.views','ways.holders'],when:want,
  run(sim     ){
   const W=store(sim);
   if(!W.laid)groundSync(sim,W);
   const budget={left:WAYS.casts},run=W.seenRuns=(W.seenRuns|0)+1;
   /* the companies first, every run; then the sections with a living man, a share of them each run, in the battle's
      own order, so that fifty sections' pictures are not all read in one step */
   for(let team=0;team<2;team++)holderSync(sim,W,'co:'+team,team,sim.picture?sim.picture(team):null,budget);
   const live=new Set();
   for(const u of sim.units)if(u.alive&&!u.zombie&&!u.vehicle&&u.squad&&(u.team===0||u.team===1))live.add(u.squad);
   let n=0;
   for(const q of sim.squads||[]){
    if(!q||!q.key||!live.has(q.key)||q.team!==0&&q.team!==1)continue;
    if((n++ +run)%WAYS.sectionsEvery===0||!W.holders.has('sec:'+q.key))holderSync(sim,W,'sec:'+q.key,q.team,sim.sectionPicture?sim.sectionPicture(q.key):null,budget);
   }
   WAYS.stats.holders=W.holders.size;
  }});
 E.system({name:'ways.learn',phase:'start',every:WAYS.every.learn,after:['ways.ground'],reads:['men'],writes:['ways.danger'],when:want,
  run(sim     ,dt     ){stepLearn(sim,store(sim),dt);}});
 E.system({name:'ways.legs',phase:'start',every:WAYS.every.legs,after:['ways.seen'],reads:['men.path','ways.views'],writes:['men.path'],when:(sim     )=>want(sim)&&reads(),
  run(sim     ){stepLegs(sim,store(sim));}});
}
if(typeof module!=='undefined'&&module.exports)module.exports={WAYS};
})();
