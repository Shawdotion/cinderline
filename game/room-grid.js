/* GENERATED from src/room-grid.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Close Quarters 2, Stage 1 (SEE) — the room grid and the kernel (design/CQB2.md §4.1, §8.3).

   Nobody in 6.3.4 knows what has not been seen. To know it, a room has to be cut into places a man could be, and each of
   those places asked, from where a man's eye is, "could he see a man there?". The battle can answer that question already
   (operations.js `sight`, the cell walk of sim-fastpath.js), but asked for every half-metre of a house for every man ten
   times a second it would cost more than the rest of the battle. So each room gets its own small copy of the question:

   - A RoomGrid: the room cut into half-metre cells, never coarser (a man crouched in a corner is in a corner, not in a
     metre-square average of it). A cell is floor when a man could stand there by the route search's own test (the fixed
     cover at a quarter of a metre: what `blocked` asks). Each cell has two probe points, where the battle's `sight` would
     look for a crouched man (1.0 m) and for a man lying behind something low (0.45 m), over the ground as the battle has
     it (heightAt: the battle is not yet on its floors, and a slope under a house moves the floor; critique-perf S2).
   - The occluders: the structures over the room and 0.6 m round it, read from the battle's own spatial grid with the
     battle's own boxes (worldBox, seated and all). Built from those boxes the kernel agreed with `losBlocked` on 30,944 of
     30,944 lines on the sloped 1 km town; built from the raw structures it disagreed on 16% (critique-perf §1). That
     agreement is what pays for the design: if the kernel had to fall back to the battle's sight it would cost 10-30 times
     as much. test-cqb2-see.cjs pins it.
   - The kernel: the slab test of sim.js, unrolled as the probe wrote it, over that short list. Three exact speed-ups and
     nothing else: (1) bearing bins: the boxes are sorted into 64 bins by bearing from the eye (a pseudo-angle, no atan2),
     each widened by a bin either side, and a line is tested only against its own bin, which cannot change the answer
     because a box a line crosses in plan lies across that line's bearing; (2) nearest first within a bin, so a blocked
     line stops at the first wall; (3) the other men in the room as a second pass, applied only to the cells behind each
     one on his bearing, so the row itself stays cacheable on the walls and furniture.
   - Rows: a man's row is both probe points of every cell of a room from his exact eye (no rounding of where he stands:
     a row worked out at one man's eye and handed to another would make one man's belief depend on who asked first).
     They live in a ring per grid (nothing allocated on a miss) keyed by the eye and by the room he looks from, because
     the line from a man in the hall to the kitchen crosses the hall's furniture as well as the kitchen's.
   - Regional serials: each room's geometry has a number that goes up only when something changes inside its padded box
     (a wall comes down, a structure is reshaped, furniture is destroyed, from Stage 3 a door leaf moves), read from the
     battle's own record of edits (operations.js gridMark / gridEditsSince). Every CQB 2 cache keys on (room, serial),
     never on the battle-wide gridVersion, which goes up on every burst anywhere: a grenade across town would otherwise
     throw away every room's rows in exactly the fights where they matter.
   - S.geoJobs: one small runner for answers that depend only on geometry (a room's danger features, the rows from a
     doorway, candidate standpoints). Pure functions, run a few a step ahead of need, and never late: an answer asked
     for before its job has run is worked out there and then, the same answer a little dearer.

   This file reads the battle and writes nothing the battle reads. With coverageModel off nothing here is ever called;
   P.roomSerial is the contract's stub (0). Deterministic: no dice, no trigonometry (the bins use a pseudo-angle). */
(function(){
'use strict';
const {Simulation:S}=CinderSim,P=S.prototype;
const M=S.coverageModel;
const GEO={
 probe:{hi:1.0,lo:.45,hider:1.05},  // m over the ground: a crouched man's body point, a man lying behind something low (sight's
                                    // own heights, §4.1), and a crouched hider's eye
 pad:.6,                            // m round a room from which its occluders are taken (§4.1)
 bins:64,                           // bearing bins (critique-perf S3: 1.7x faster in house rooms, 4.4x in halls)
 ring:40,                           // rows kept per grid
 clear:.25,                         // m: a cell is floor when the fixed cover at this clearance leaves it free (the route search's test)
 lowTop:[.3,1.05],lowReach:.45,     // a cell is behind low cover within this of something whose top is this high over the floor
                                    // (the harness instrument's rule, so the game and the yardstick agree)
 body:{half:.2,stand:1.75,crouch:1.1,prone:.4},  // a man as an occluder: 0.4 m square, his posture's height (EST)
 store:3000,                        // candidate rows kept per grid
 jobsPerStep:4                      // geometry jobs run ahead of need each step
};
if(!M.geo)M.geo=GEO;
S.geoJobs={perStep:GEO.jobsPerStep,stats:{queued:0,run:0,late:0}};
const on=()=>S.cqb2Part('coverageModel');
const NB=GEO.bins;

/* The battle's coverage state, made on first use (a battle that never clears a room carries nothing). */
function cov(sim     ){
 return sim.coverage||(sim.coverage={grids:new Map(),men:new Map(),teams:new Map(),houses:new Map(),heard:new Map(),
  mark:null,ver:-1,next:0,last:-1,ticks:0,jobs:[],jobKeys:new Set(),done:new Map(),
  stats:{grids:0,rows:0,rowHits:0,cells:0,serials:0,picks:0,ms:0}});
}
S.coverState=cov;

/* ---- the kernel ------------------------------------------------------------------------------------------------- */
/* A pseudo-angle in [0,4): monotone in the true bearing, opposite directions exactly 2 apart, no trigonometry. */
function pa(dx     ,dy     ){
 if(dy>=0)return dx>=0?(dx+dy===0?0:dy/(dx+dy)):1-dx/(dy-dx);
 return dx<0?2-dy/(-dx-dy):3+dx/(dx-dy);
}
/* The probe's slab test (perf-probe/bins.cjs), boxes as [x0,x1,y0,y1,z0,z1]: sim.js's arithmetic, axis by axis. */
function hitBox(F     ,o     ,ax     ,ay     ,az     ,dx     ,dy     ,dz     ){
 /* (Walls at any angle 7.67) a turned box: the line into its own frame first (its edges are its own) */
 const T=F.turn;if(T!==undefined){const j=o/6*4,cx=T[j];if(cx===cx){const c=T[j+2],s=T[j+3],px=ax-cx,py=ay-T[j+1];return hitLocal(F,o,px*c+py*s,-px*s+py*c,az,dx*c+dy*s,-dx*s+dy*c,dz);}}
 return hitLocal(F,o,ax,ay,az,dx,dy,dz);
}
function hitLocal(F     ,o     ,ax     ,ay     ,az     ,dx     ,dy     ,dz     ){
 let lo=0,hi=1,t1,t2,t;
 if(dx<1e-9&&dx>-1e-9){if(ax<F[o]||ax>F[o+1])return false;}
 else{t1=(F[o]-ax)/dx;t2=(F[o+1]-ax)/dx;if(t1>t2){t=t1;t1=t2;t2=t;}if(t1>lo)lo=t1;if(t2<hi)hi=t2;if(lo>hi)return false;}
 if(dy<1e-9&&dy>-1e-9){if(ay<F[o+2]||ay>F[o+3])return false;}
 else{t1=(F[o+2]-ay)/dy;t2=(F[o+3]-ay)/dy;if(t1>t2){t=t1;t1=t2;t2=t;}if(t1>lo)lo=t1;if(t2<hi)hi=t2;if(lo>hi)return false;}
 if(dz<1e-9&&dz>-1e-9){if(az<F[o+4]||az>F[o+5])return false;}
 else{t1=(F[o+4]-az)/dz;t2=(F[o+5]-az)/dz;if(t1>t2){t=t1;t1=t2;t2=t;}if(t1>lo)lo=t1;if(t2<hi)hi=t2;if(lo>hi)return false;}
 return lo>=0&&lo<=1&&lo<.999;
}
/* One line, every box: the plain kernel, against which the binned one is proven. */
function linePlain(F     ,ax     ,ay     ,az     ,bx     ,by     ,bz     ){
 const n=F.length/6,dx=bx-ax,dy=by-ay,dz=bz-az;
 for(let i=0;i<n;i++)if(hitBox(F,i*6,ax,ay,az,dx,dy,dz))return true;
 return false;
}
/* Scratch for the bins, grown as needed and never shrunk (no allocation per row). */
const SC     ={cap:0,lo:null,hi:null,all:null,dist:null,order:null,cnt:new Int32Array(NB),start:new Int32Array(NB+1),fill:new Int32Array(NB),list:new Int32Array(1024)};
function scratch(n     ){
 /* SC.order is checked too: a room with no boxes at all (n = 0) asked first would otherwise leave the arrays unmade. */
 if(n<=SC.cap&&SC.order)return;
 const m=Math.max(n,SC.cap*2,64);
 SC.lo=new Int32Array(m);SC.hi=new Int32Array(m);SC.all=new Uint8Array(m);SC.dist=new Float64Array(m);SC.order=new Int32Array(m);SC.cap=m;
}
/* Bin the boxes of F by bearing from (ex, ey): SC.start/SC.list, each bin nearest first. */
function binBoxes(F     ,ex     ,ey     ){
 const n=F.length/6;scratch(n);
 const lo     =SC.lo,hi     =SC.hi,all     =SC.all,dist     =SC.dist,order     =SC.order,cnt=SC.cnt,start=SC.start,fill=SC.fill;
 cnt.fill(0);
 let total=0;
 for(let i=0;i<n;i++){
  const o=i*6;let x0=F[o],x1=F[o+1],y0=F[o+2],y1=F[o+3],p0,p1,p2,p3;
  /* (Walls at any angle 7.67) a turned box: its corners turned into the world, its square for the distance, the eye
     inside it asked in its own frame */
  const T=F.turn,j=i*4,tc=T!==undefined&&T[j]===T[j];
  if(tc){const cx0=T[j],cy0=T[j+1],c=T[j+2],s=T[j+3],X=[x0,x1,x0,x1],Y=[y0,y0,y1,y1],wx=[],wy=[];
   for(let q=0;q<4;q++){wx.push(cx0+X[q]*c-Y[q]*s);wy.push(cy0+X[q]*s+Y[q]*c);}
   const lx=(ex-cx0)*c+(ey-cy0)*s,ly=-(ex-cx0)*s+(ey-cy0)*c,inside=lx>=x0-1e-6&&lx<=x1+1e-6&&ly>=y0-1e-6&&ly<=y1+1e-6;
   x0=Math.min(...wx);x1=Math.max(...wx);y0=Math.min(...wy);y1=Math.max(...wy);
   const cx=ex<x0?x0-ex:ex>x1?ex-x1:0,cy=ey<y0?y0-ey:ey>y1?ey-y1:0;dist[i]=cx*cx+cy*cy;order[i]=i;
   if(inside){all[i]=1;total+=NB;continue;}
   all[i]=0;p0=pa(wx[0]-ex,wy[0]-ey);p1=pa(wx[1]-ex,wy[1]-ey);p2=pa(wx[2]-ex,wy[2]-ey);p3=pa(wx[3]-ex,wy[3]-ey);
  }else{
  const cx=ex<x0?x0-ex:ex>x1?ex-x1:0,cy=ey<y0?y0-ey:ey>y1?ey-y1:0;
  dist[i]=cx*cx+cy*cy;order[i]=i;
  if(ex>=x0-1e-6&&ex<=x1+1e-6&&ey>=y0-1e-6&&ey<=y1+1e-6){all[i]=1;total+=NB;continue;}
  all[i]=0;
  p0=pa(x0-ex,y0-ey);p1=pa(x1-ex,y0-ey);p2=pa(x0-ex,y1-ey);p3=pa(x1-ex,y1-ey);
  }
  let mn=0,mx=0;
  for(const p of [p1,p2,p3]){let d=p-p0;if(d>2)d-=4;else if(d<=-2)d+=4;if(d<mn)mn=d;if(d>mx)mx=d;}
  let a=p0+mn;if(a<0)a+=4;
  const b0=Math.floor(a/4*NB)-1,span=Math.floor((mx-mn)/4*NB)+3;
  lo[i]=b0;hi[i]=b0+span;total+=Math.min(NB,span+1);
 }
 /* Nearest first: sorted by distance, ties by index (a fixed order). */
 const ord=Array.prototype.slice.call(order,0,n).sort((a,b)=>dist[a]-dist[b]||a-b);
 for(let k=0;k<n;k++){const i=ord[k];if(all[i]){for(let b=0;b<NB;b++)cnt[b]++;continue;}
  const span=hi[i]-lo[i]+1;if(span>=NB){for(let b=0;b<NB;b++)cnt[b]++;continue;}
  for(let b=lo[i];b<=hi[i];b++)cnt[((b%NB)+NB)%NB]++;}
 start[0]=0;for(let b=0;b<NB;b++)start[b+1]=start[b]+cnt[b];
 if(SC.list.length<start[NB])SC.list=new Int32Array(Math.max(start[NB],SC.list.length*2));
 const list=SC.list;for(let b=0;b<NB;b++)fill[b]=start[b];
 for(let k=0;k<n;k++){const i=ord[k];
  if(all[i]||hi[i]-lo[i]+1>=NB){for(let b=0;b<NB;b++)list[fill[b]++]=i;continue;}
  for(let b=lo[i];b<=hi[i];b++){const q=((b%NB)+NB)%NB;list[fill[q]++]=i;}}
 return total;
}
/* A row: for every floor cell of G, whether the line from the eye (ex, ey, ez) to its point zhi over the ground (bit 0)
   and to zlo (bit 1) is clear of every box in F. Binned (exact) unless `plain`. */
function computeRow(G     ,F     ,ex     ,ey     ,ez     ,zhi     ,zlo     ,out     ,plain     ){
 const n=G.n,floor=G.floor,gx=G.gx,gy=G.gy,gz=G.gz;
 if(plain){
  const nb=F.length/6;
  for(let c=0;c<n;c++){
   if(!floor[c]){out[c]=0;continue;}
   const dx=gx[c]-ex,dy=gy[c]-ey;let b1=0,b2=0;
   for(let i=0;i<nb;i++){if(!b1&&hitBox(F,i*6,ex,ey,ez,dx,dy,gz[c]+zhi-ez))b1=1;if(!b2&&hitBox(F,i*6,ex,ey,ez,dx,dy,gz[c]+zlo-ez))b2=1;if(b1&&b2)break;}
   out[c]=(b1?0:1)|(b2?0:2);
  }
  return;
 }
 binBoxes(F,ex,ey);
 const start=SC.start,list=SC.list;
 for(let c=0;c<n;c++){
  if(!floor[c]){out[c]=0;continue;}
  const dx=gx[c]-ex,dy=gy[c]-ey;
  let q=Math.floor(pa(dx,dy)/4*NB);if(q>=NB)q=NB-1;else if(q<0)q=0;
  let b1=0,b2=0;
  const zh=gz[c]+zhi-ez,zl=gz[c]+zlo-ez;
  for(let k=start[q],e=start[q+1];k<e;k++){const o=list[k]*6;
   if(!b1&&hitBox(F,o,ex,ey,ez,dx,dy,zh))b1=1;
   if(!b2&&hitBox(F,o,ex,ey,ez,dx,dy,zl))b2=1;
   if(b1&&b2)break;}
  out[c]=(b1?0:1)|(b2?0:2);
 }
}

/* ---- grids -------------------------------------------------------------------------------------------------------- */
function okObj(o     ){return o.hp>0&&!o.editorRemoved;}
/* The structures over a box, from the battle's spatial grid (the same lists the sight walk reads), in a fixed order. */
function objsIn(sim     ,x0     ,y0     ,x1     ,y1     ){
 const out       =[];
 const cells=sim.cells,C=sim.GRID_CELL,pad=sim.GRID_PAD,gw=sim.gridW,gh=sim.gridH;
 const take=(o     )=>{if(!okObj(o))return;if(o.yaw){const hx=CinderSim.boxHalfX(o),hy=CinderSim.boxHalfY(o);if(o.x+hx<x0||o.x-hx>x1||o.y+hy<y0||o.y-hy>y1)return;out.push(o);return;}const ox0=o.x-o.w/2,oy0=o.y-o.d/2;if(ox0+o.w<x0||ox0>x1||oy0+o.d<y0||oy0>y1)return;out.push(o);};   // (Walls at any angle) a turned one by the square round it
 if(!cells){for(const o of sim.objects||[])take(o);return out;}
 const seen=new Set();
 for(let b=Math.floor(y0/C);b<=Math.floor(y1/C);b++)for(let a=Math.floor(x0/C);a<=Math.floor(x1/C);a++){
  const gx=a+pad,gy=b+pad;if(gx<0||gy<0||gx>=gw||gy>=gh)continue;
  const list=cells[gy*gw+gx];if(!list)continue;
  for(let i=0;i<list.length;i++){const o=list[i];if(seen.has(o))continue;seen.add(o);take(o);}
 }
 return out;
}
/* Boxes as the kernel reads them, from the battle's own worldBox. */
function boxesOf(sim     ,objs     ){
 const F     =new Float64Array(objs.length*6);let T;
 for(let i=0;i<objs.length;i++){const o=objs[i],W=sim.worldBox(o),z=W.z||0,k=i*6;
  /* (Walls at any angle 7.67) a turned box: its own edges, and its middle, cosine and sine in F.turn */
  /* (As it stands 7.97) the box's own yaw, which is a hull's heading where worldBox turns it (battlefield.js S.boxYaw) */
  if(W.yaw){if(T===undefined)T=new Float64Array(objs.length*4).fill(NaN);const j=i*4;T[j]=W.x;T[j+1]=W.y;T[j+2]=W.yc!==undefined?W.yc:CinderDMath.cos(W.yaw);T[j+3]=W.ys!==undefined?W.ys:CinderDMath.sin(W.yaw);
   F[k]=-o.w/2;F[k+1]=F[k]+o.w;F[k+2]=-o.d/2;F[k+3]=F[k+2]+o.d;F[k+4]=z;F[k+5]=z+W.h;continue;}
  F[k]=o.x-o.w/2;F[k+1]=F[k]+o.w;F[k+2]=o.y-o.d/2;F[k+3]=F[k+2]+o.d;F[k+4]=z;F[k+5]=z+W.h;}
 if(T!==undefined)F.turn=T;
 return F;
}
const keyOf=(b     ,r     )=>b.id+':0:'+r.id;
/* A door's or window's frame seen from room r: the normal into r (cqc.js frame). */
function inward(o     ,r     ){
 if(o.axis==='v')return{nx:Math.abs(r.x0-o.x)<.6?1:-1,ny:0};
 return{nx:0,ny:Math.abs(r.y0-o.y)<.6?1:-1};
}
function openingsOf(b     ,plan     ,r     ){
 const out=[];
 for(const d of plan.doors||[]){
  if(!d.rooms||!d.rooms.includes(r.id))continue;
  const other=d.rooms[0]===r.id?d.rooms[1]:d.rooms[0],N=inward(d,r);
  out.push({kind:'door',x:d.x,y:d.y,w:d.w||1.1,axis:d.axis,nx:N.nx,ny:N.ny,other:other==null||other<0?-1:other,ref:d,exterior:!!d.exterior||other==null||other<0});
 }
 for(const w of plan.windows||[]){
  if(w.room!==r.id)continue;
  const N=inward(w,r);
  out.push({kind:'window',x:w.x,y:w.y,w:w.w||1.2,axis:w.axis,nx:N.nx,ny:N.ny,other:-1,ref:w,exterior:true});
 }
 return out;
}
/* The grid's cells and what depends only on the geometry; rebuilt in place when the serial goes up. */
function fill(sim     ,G     ){
 const r=G.r,pad=GEO.pad;
 G.objs=objsIn(sim,r.x0-pad,r.y0-pad,r.x1+pad,r.y1+pad);
 G.F=boxesOf(sim,G.objs);
 const n=G.n,cw=G.cw,ch=G.ch;
 const fixed=sim.fixedCoverAt?(x     ,y     )=>sim.fixedCoverAt(x,y,GEO.clear,0,false):(x     ,y     )=>sim.blocked(x,y,GEO.clear);
 for(let j=0,c=0;j<G.ny;j++)for(let i=0;i<G.nx;i++,c++){
  const x=r.x0+(i+.5)*cw,y=r.y0+(j+.5)*ch;
  G.gx[c]=x;G.gy[c]=y;G.gz[c]=sim.heightAt?sim.heightAt(x,y)||0:0;
  G.floor[c]=fixed(x,y)?0:1;
 }
 /* Low cover: furniture, a sill, a counter, whose top is chest-high or lower over the floor, within reach of the cell. */
 const F=G.F,nbx=F.length/6,[tLo,tHi]=GEO.lowTop,R=GEO.lowReach;
 for(let c=0;c<n;c++){
  G.low[c]=0;if(!G.floor[c])continue;
  const x=G.gx[c],y=G.gy[c],z=G.gz[c];
  for(let k=0;k<nbx;k++){const o=k*6,top=F[o+5]-z;if(F[o+4]-z>.2||top<tLo||top>tHi)continue;
   const dx=x<F[o]?F[o]-x:x>F[o+1]?x-F[o+1]:0,dy=y<F[o+2]?F[o+2]-y:y>F[o+3]?y-F[o+3]:0;
   if(dx*dx+dy*dy<=R*R){G.low[c]=1;break;}}
 }
 /* Each floor cell's floor neighbours, eight ways (contamination spreads along them). */
 for(let j=0,c=0;j<G.ny;j++)for(let i=0;i<G.nx;i++,c++){
  let k=0;
  for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;
   const ii=i+di,jj=j+dj,q=jj*G.nx+ii;
   G.nb[c*8+k++]=ii>=0&&jj>=0&&ii<G.nx&&jj<G.ny&&G.floor[q]&&G.floor[c]?q:-1;}
 }
 G.nFloor=0;for(let c=0;c<n;c++)G.nFloor+=G.floor[c];
 G.rows.clear();G.ringKeys.fill(null);G.ringNext=0;G.pairs.clear();G.store.clear();G.near.clear();G.feat=null;G.light=null;
}
function makeGrid(sim     ,b     ,r     ){
 const C=cov(sim),cs=M.cell||.5;
 if(C.mark==null&&sim.gridMark){C.mark=sim.gridMark();C.ver=sim.gridVersion;}
 else if(C.ver<0)C.ver=sim.gridVersion;
 const nx=Math.max(1,Math.round((r.x1-r.x0)/cs)),ny=Math.max(1,Math.round((r.y1-r.y0)/cs)),n=nx*ny;
 const plan=sim.planOf?sim.planOf(b):b;
 const G     ={key:keyOf(b,r),b,r,bid:b.id,rid:r.id,plan,nx,ny,n,cw:(r.x1-r.x0)/nx,ch:(r.y1-r.y0)/ny,
  bx0:r.x0-GEO.pad,by0:r.y0-GEO.pad,bx1:r.x1+GEO.pad,by1:r.y1+GEO.pad,serial:1,
  gx:new Float64Array(n),gy:new Float64Array(n),gz:new Float64Array(n),floor:new Uint8Array(n),low:new Uint8Array(n),
  nb:new Int32Array(n*8),nFloor:0,objs:null,F:null,openings:openingsOf(b,plan,r),where:{b,room:r},
  rows:new Map(),arena:new Uint8Array(GEO.ring*n),views:[],ringKeys:new Array(GEO.ring).fill(null),ringNext:0,
  pairs:new Map(),store:new Map(),near:new Map(),feat:null,light:null};
 for(let k=0;k<GEO.ring;k++)G.views.push(G.arena.subarray(k*n,(k+1)*n));
 fill(sim,G);
 C.grids.set(G.key,G);C.stats.grids++;
 return G;
}
/* The grid of room r of building b, made when first asked for. */
function gridOf(sim     ,b     ,r     ){
 const C=cov(sim);
 const G=C.grids.get(keyOf(b,r));
 if(G&&G.b===b&&G.r===r)return G;
 return makeGrid(sim,b,r);
}
/* The room's geometry serial (§4.1): the contract's P.roomSerial. A grid is made for the asking: its serial is what a
   cache of anything about this room keys on. Off: the stub's 0. */
const baseSerial=P.roomSerial;
P.roomSerial=function(b     ,r     ){
 if(!on()||!b||!r)return baseSerial.call(this,b,r);
 serials(this);
 return gridOf(this,b,r).serial;
};
/* Serials: on a new grid version, the record of edits since the last look says which rooms' boxes changed. */
function serials(sim     ){
 const C=sim.coverage;if(!C||!C.grids.size||sim.gridVersion===C.ver)return;
 const edits=C.mark!=null&&sim.gridEditsSince?sim.gridEditsSince(C.mark):null;
 for(const G of C.grids.values()){
  let hit=edits==null;
  if(!hit)for(const e of edits){if(e.x1<G.bx0||e.x0>G.bx1||e.y1<G.by0||e.y0>G.by1)continue;hit=true;break;}
  if(hit){G.serial++;C.stats.serials++;fill(sim,G);}
 }
 C.mark=sim.gridMark?sim.gridMark():null;C.ver=sim.gridVersion;
}

/* The boxes for lines from room R (the observer's; null outside) to the cells of G: G's and R's together, once per pair
   and serial. A man two rooms off looks through the room between (`via`). */
function pairBoxes(sim     ,G     ,R     ,via     ){
 const key=(R?R.key+'@'+R.serial:'out')+(via?'/'+via.key+'@'+via.serial:'');
 let p=G.pairs.get(key);
 if(p)return p;
 if((!R||R===G)&&(!via||via===G)){p={key,F:G.F};G.pairs.set(key,p);return p;}
 const set=new Set(G.objs),objs=G.objs.slice();
 for(const X of [R,via])if(X&&X!==G)for(const o of X.objs)if(!set.has(o)){set.add(o);objs.push(o);}
 p={key,F:boxesOf(sim,objs)};
 G.pairs.set(key,p);
 return p;
}
/* A row of G from an eye, through the ring (a still man reads his again for nothing; a moving one pays). Read it at once:
   the next miss may reuse its place. */
function rowOf(sim     ,G     ,R     ,via     ,ex     ,ey     ,ez     ,zhi     ,zlo     ){
 const p=pairBoxes(sim,G,R,via);
 const key=p.key+'|'+ex+','+ey+','+ez+','+zhi+','+zlo;
 const C=sim.coverage;
 const k=G.rows.get(key);
 if(k!==undefined){C.stats.rowHits++;return G.views[k];}
 const slot=G.ringNext;G.ringNext=(slot+1)%GEO.ring;
 const old=G.ringKeys[slot];if(old!=null)G.rows.delete(old);
 G.ringKeys[slot]=key;G.rows.set(key,slot);
 const out=G.views[slot];
 computeRow(G,p.F,ex,ey,ez,zhi,zlo,out,false);
 C.stats.rows++;C.stats.cells+=G.n;
 return out;
}
/* A row for a fixed point (a doorway's outside, a candidate standpoint), in the grid's store keyed by its serial, apart from
   the men's ring so that nothing a man is using is pushed out by a query. */
function storeRow(sim     ,G     ,R     ,via     ,ex     ,ey     ,ez     ,zhi     ,zlo     ){
 const p=pairBoxes(sim,G,R,via);
 const key=p.key+'|'+ex+','+ey+','+ez+','+zhi+','+zlo;
 let r=G.store.get(key);
 if(r)return r;
 if(G.store.size>=GEO.store){const first=G.store.keys().next().value;G.store.delete(first);}
 r=new Uint8Array(G.n);
 computeRow(G,p.F,ex,ey,ez,zhi,zlo,r,false);
 G.store.set(key,r);
 sim.coverage.stats.rows++;
 return r;
}
/* The men in a room as occluders, after the row: the cells behind each on his bearing are tested against his box.
   bodies: flat [x0,x1,y0,y1,z0,z1,...]. Writes into `vis` (a copy of the row the caller owns). */
function applyBodies(G     ,vis     ,ex     ,ey     ,ez     ,zhi     ,zlo     ,bodies     ,nb     ){
 const n=G.n,gx=G.gx,gy=G.gy,gz=G.gz;
 for(let k=0;k<nb;k++){
  const o=k*6,x0=bodies[o],x1=bodies[o+1],y0=bodies[o+2],y1=bodies[o+3];
  if(ex>=x0&&ex<=x1&&ey>=y0&&ey<=y1)continue;
  const p0=pa(x0-ex,y0-ey);let mn=0,mx=0;
  for(const p of [pa(x1-ex,y0-ey),pa(x0-ex,y1-ey),pa(x1-ex,y1-ey)]){let d=p-p0;if(d>2)d-=4;else if(d<=-2)d+=4;if(d<mn)mn=d;if(d>mx)mx=d;}
  const cx=ex<x0?x0-ex:ex>x1?ex-x1:0,cy=ey<y0?y0-ey:ey>y1?ey-y1:0,near=cx*cx+cy*cy;
  for(let c=0;c<n;c++){
   if(!vis[c])continue;
   const dx=gx[c]-ex,dy=gy[c]-ey;
   if(dx*dx+dy*dy<near)continue;
   let d=pa(dx,dy)-p0;if(d>2)d-=4;else if(d<=-2)d+=4;
   if(d<mn-.02||d>mx+.02)continue;
   let v=vis[c];
   if(v&1&&hitBox(bodies,o,ex,ey,ez,dx,dy,gz[c]+zhi-ez))v&=~1;
   if(v&2&&hitBox(bodies,o,ex,ey,ez,dx,dy,gz[c]+zlo-ez))v&=~2;
   vis[c]=v;
  }
 }
}
/* Smoke, as `sight` takes it. A cloud in sim.smokes is a disc: a line passing within its radius of its middle is no
   line. With the smoke field on (smoke.ts smokeCellsSeen) each bit is asked of the field: the high line (a man
   standing in the cell) and the low line (one crouched or crawling) apart, so a room with smoke under its ceiling is
   blind standing and seen crawling. */
function applySmoke(sim     ,G     ,vis     ,ex     ,ey     ,ez     ,zhi     ,zlo     ){
 const sm=sim.smokes;
 if(sm&&sm.length){
  const n=G.n,gx=G.gx,gy=G.gy;
  for(const s of sm){
   if(s.x+s.r<Math.min(ex,G.bx0)-1||s.x-s.r>Math.max(ex,G.bx1)+1||s.y+s.r<Math.min(ey,G.by0)-1||s.y-s.r>Math.max(ey,G.by1)+1)continue;
   for(let c=0;c<n;c++){if(!vis[c])continue;
    const dx=gx[c]-ex,dy=gy[c]-ey,L=dx*dx+dy*dy||1;let t=((s.x-ex)*dx+(s.y-ey)*dy)/L;t=t<0?0:t>1?1:t;
    const qx=ex+dx*t-s.x,qy=ey+dy*t-s.y;if(qx*qx+qy*qy<s.r*s.r)vis[c]=0;}
  }
 }
 if(sim.smokeField&&sim.smokeCellsSeen)sim.smokeCellsSeen(G,vis,ex,ey,ez,zhi,zlo);
}
/* One line through the pair's boxes (a door seen from a man, a mate seen from a mate). */
function lineClear(sim     ,G     ,R     ,via     ,ax     ,ay     ,az     ,bx     ,by     ,bz     ){
 const p=pairBoxes(sim,G,R,via);
 return !linePlain(p.F,ax,ay,az,bx,by,bz);
}
/* The cell a point is in, or -1. */
function cellAt(G     ,x     ,y     ){
 const i=Math.floor((x-G.r.x0)/G.cw),j=Math.floor((y-G.r.y0)/G.ch);
 if(i<0||j<0||i>=G.nx||j>=G.ny)return -1;
 return j*G.nx+i;
}
/* The nearest floor cell to a point, or -1 (kept per grid and serial: the same doors and windows are asked about every
   tick). */
function floorNear(G     ,x     ,y     ,reach     ){
 const key=x+','+y+','+reach,k=G.near.get(key);if(k!==undefined)return k;
 let best=-1,bd=(reach||1.5)*(reach||1.5);
 for(let c=0;c<G.n;c++){if(!G.floor[c])continue;const dx=G.gx[c]-x,dy=G.gy[c]-y,d=dx*dx+dy*dy;if(d<bd){bd=d;best=c;}}
 if(G.near.size>512)G.near.clear();
 G.near.set(key,best);
 return best;
}

/* ---- geometry jobs (S.geoJobs) ------------------------------------------------------------------------------------ */
/* Queue a pure job under a key; its answer is kept until the key's serial part changes (the caller puts it in the key). */
P.coverJob=function(key     ,fn     ){
 const C=cov(this);
 if(C.done.has(key)||C.jobKeys.has(key))return;
 C.jobKeys.add(key);C.jobs.push({key,fn});S.geoJobs.stats.queued++;
};
/* The answer now: from the queue's work if it has been done, else worked out here (never late, only dearer). */
P.coverJobNow=function(key     ,fn     ){
 const C=cov(this);
 if(C.done.has(key))return C.done.get(key);
 const v=fn.call(this);
 C.done.set(key,v);if(C.jobKeys.has(key))S.geoJobs.stats.late++;
 if(C.done.size>4000){const first=C.done.keys().next().value;C.done.delete(first);}
 return v;
};
if(S.onStepStart)S.onStepStart('coverJobs',function(         ){
 const C=this.coverage;if(!C||!C.jobs.length||!on())return;
 let k=0;
 while(C.jobs.length&&k<S.geoJobs.perStep){
  const j=C.jobs.shift();C.jobKeys.delete(j.key);
  if(!C.done.has(j.key)){C.done.set(j.key,j.fn.call(this));S.geoJobs.stats.run++;k++;}
 }
});

S.coverKernel={GEO,pa,hitBox,linePlain,computeRow,binBoxes,objsIn,boxesOf,gridOf,makeGrid,serials,pairBoxes,rowOf,storeRow,
 applyBodies,applySmoke,lineClear,cellAt,floorNear,keyOf,cov,inward};
})();
