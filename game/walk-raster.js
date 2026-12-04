/* GENERATED from src/walk-raster.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* walk-raster.js — W's (STAGE2-PLAN.md §5.2, W1): the ground the infected walk on, as a 0.5 m raster for the body core
   (zcrowd and its twin read it to stop a body at a wall and slide it along one, §4.4 step 3).

   A cell is BLOCKED (1) when its centre is within 0.25 m of a structure whose base is below 1.8 m: the cover test of
   operations.js (fixedAt) asked at the cell's centre for a body of clearance 0.25 m on foot, standing structures only,
   a wall marked climbable not a wall while the field has any (as for a man on foot), nothing crushed. Otherwise it is
   free (0). The raster covers the map, 0 to its width and height: a body never leaves it, and the core treats
   anything beyond it as a wall. 4 bytes a square metre: 2.9 MB for a 1 km x 733 m window.

   It is laid from the structures, not asked of the cover cell by cell: every structure the grid holds (the ones
   fixedAt can find), standing, low enough and not climbable, marks the cells whose centres lie within its box widened
   by 0.25 m, with fixedAt's own test, so the raster is fixedAt at every cell centre (test-living-2-works.cjs asks
   every cell on three maps, and after edits). That is about 10 ms a square kilometre, against some 100 ms asked.

   It follows the grid's versions: at the first question after a rebuild, the boxes the record of edits holds since
   the last (operations.js gridMark, gridEditsSince), widened by the clearance and a cell, are emptied and laid again
   from the structures in them; anything the record cannot follow and it is laid whole. Like everything worked out from
   the grid it is the ground as of the last rebuild: a structure knocked down between rebuilds is in it until the next
   (the sixty-step check, or the batched rebuild at the step's end).

   WHERE IT LIVES. In the core's memory (STAGE2-PLAN §3.5, §4.2): z-schema.js lays a section out for it, and the store
   hands its view over with P.walkRasterBind(view) after every layout (the epoch moves); from then on the raster is
   kept in that view, patched in place, and nothing is copied each step. Until a view is bound it lives in an array of
   its own, so that it can be read and tested without the store.

   THE CONTRACT (STAGE2-PLAN Appendix A):
     P.walkRaster() -> {cell: .5, gw, gh, view, r: .25, climb, version}   (up to date with the grid when it returns)
     P.walkRasterPatch(boxes)        lay again the cells of these boxes ({x0, y0, x1, y1}, metres), widened
     P.walkRasterBind(view)          keep the raster in this Uint8Array from now on (gw x gh bytes, row by row)
     P.walkBlocked(x, y) -> bool     the cell under a point (beyond the raster: blocked)
   Nothing in a battle reads it until the store of the infected does (Z, M2); it changes no battle by being kept. */
(function(){
'use strict';
const {Simulation:S}=CinderSim,P=S.prototype;
const WALK={cell:.5,r:.25,zMax:1.8,check:false,stats:{built:0,patched:0,cells:0,bound:0}};
S.walkRasterModel=WALK;
/* The structures the grid holds, as fixedAt finds them: in the cells of the grid, in the order of this.objects. */
function laid(sim     ,o     ,climb     ){return o.hp>0&&(o.z||0)<WALK.zMax&&!(climb&&o.climb);}
/* Mark the cells of rows j0..j1, columns i0..i1 whose centres the structure's widened box holds (fixedAt's test). */
function stamp(R     ,o     ,i0     ,i1     ,j0     ,j1     ){
 if(o.yaw)return stampTurned(R,o,i0,i1,j0,j1);
 const r=WALK.r,hw=o.w/2+r,hd=o.d/2+r,v=R.view,gw=R.gw;
 let a=Math.floor(2*(o.x-hw)-.5)-1,b=Math.ceil(2*(o.x+hw)-.5)+1,c=Math.floor(2*(o.y-hd)-.5)-1,d=Math.ceil(2*(o.y+hd)-.5)+1;
 if(!(a<=b&&c<=d))return 0;
 if(a<i0)a=i0;if(b>i1)b=i1;if(c<j0)c=j0;if(d>j1)d=j1;
 let n=0;
 for(let j=c;j<=d;j++){
  const y=(j+.5)*.5;if(!(Math.abs(y-o.y)<o.d/2+r))continue;
  for(let i=a;i<=b;i++){const x=(i+.5)*.5;if(Math.abs(x-o.x)<o.w/2+r){v[j*gw+i]=1;n++;}}
 }
 return n;
}
/* (Boxes that turn 7.65) A turned structure: the cells of the square round it, each centre asked against the box in its
   own frame (sim.js boxNear: fixedAt's test). */
function stampTurned(R     ,o     ,i0     ,i1     ,j0     ,j1     ){
 const r=WALK.r,hw=CinderSim.boxHalfX(o)+r,hd=CinderSim.boxHalfY(o)+r,v=R.view,gw=R.gw,near=CinderSim.boxNear;
 let a=Math.floor(2*(o.x-hw)-.5)-1,b=Math.ceil(2*(o.x+hw)-.5)+1,c=Math.floor(2*(o.y-hd)-.5)-1,d=Math.ceil(2*(o.y+hd)-.5)+1;
 if(!(a<=b&&c<=d))return 0;
 if(a<i0)a=i0;if(b>i1)b=i1;if(c<j0)c=j0;if(d>j1)d=j1;
 let n=0;
 for(let j=c;j<=d;j++){const y=(j+.5)*.5;for(let i=a;i<=b;i++){const x=(i+.5)*.5;if(near(o,x,y,r)){v[j*gw+i]=1;n++;}}}
 return n;
}
/* Lay the whole raster from the structures in the grid. */
function layWhole(sim     ,R     ){
 R.view.fill(0,0,R.gw*R.gh);
 const G=sim._grid,objs=sim.objects||[];
 if(G&&G.objs===objs&&G.cells===sim.cells&&G.n===objs.length){
  for(let i=0;i<G.n;i++)if(G.reg[i]===1){const o=objs[i];if(laid(sim,o,R.climb))stamp(R,o,0,R.gw-1,0,R.gh-1);}
 }else{
  /* No record of what the grid holds: every structure in its cells, once each. */
  const seen=new Set(),cells=sim.cells||[];
  for(let c=0;c<cells.length;c++){const l=cells[c];if(l)for(const o of l)if(!seen.has(o)){seen.add(o);if(laid(sim,o,R.climb))stamp(R,o,0,R.gw-1,0,R.gh-1);}}
 }
 WALK.stats.built++;
}
/* Empty and lay again the cells of one box (metres), widened by the clearance and a cell. */
function layBox(sim     ,R     ,x0     ,y0     ,x1     ,y1     ){
 const m=WALK.r+WALK.cell;
 const i0=Math.max(0,Math.floor((x0-m)*2)),i1=Math.min(R.gw-1,Math.floor((x1+m)*2)),j0=Math.max(0,Math.floor((y0-m)*2)),j1=Math.min(R.gh-1,Math.floor((y1+m)*2));
 if(!(i0<=i1&&j0<=j1))return;
 for(let j=j0;j<=j1;j++)R.view.fill(0,j*R.gw+i0,j*R.gw+i1+1);
 /* What fixedAt would look at for any centre in the box: the grid's cells within the clearance of it. */
 const C=sim.GRID_CELL,pad=sim.GRID_PAD,GW=sim.gridW,GH=sim.gridH,cells=sim.cells,r=WALK.r;
 const ax=(i0+.5)*.5-r,bx=(i1+.5)*.5+r,ay=(j0+.5)*.5-r,by=(j1+.5)*.5+r;
 const seen=new Set();
 for(let gy=Math.max(0,Math.floor(ay/C)+pad);gy<=Math.min(GH-1,Math.floor(by/C)+pad);gy++)
  for(let gx=Math.max(0,Math.floor(ax/C)+pad);gx<=Math.min(GW-1,Math.floor(bx/C)+pad);gx++){
   const l=cells&&cells[gy*GW+gx];if(!l)continue;
   for(let k=0;k<l.length;k++){const o=l[k];if(seen.has(o))continue;seen.add(o);if(laid(sim,o,R.climb))stamp(R,o,i0,i1,j0,j1);}
  }
 WALK.stats.cells+=(i1-i0+1)*(j1-j0+1);
}
/* The raster of this battle, made if the map is another size or there is none. */
function rasterOf(sim     ){
 const w=sim.map?+sim.map.w||0:0,h=sim.map?+sim.map.h||0:0,gw=Math.max(1,Math.ceil(w/WALK.cell)),gh=Math.max(1,Math.ceil(h/WALK.cell));
 let R=sim._walk;
 /* A bound view whose memory has moved on (the core grew it) is dropped until the store binds the new one. */
 if(R&&R.view&&R.view.buffer.byteLength===0){R.view=null;R.bound=false;}
 if(!R||R.w!==w||R.h!==h||!R.view||R.view.length<gw*gh){
  const keep=R&&R.view&&R.view.length>=gw*gh?R.view:null;
  R=sim._walk={w,h,gw,gh,view:keep||new Uint8Array(gw*gh),bound:!!(keep&&R.bound),mark:null,seen:NaN,climb:null,version:R?R.version+1:0};
 }
 return R;
}
/* Brought up to date with the grid. */
function sync(sim     ){
 const R=rasterOf(sim),climb=!!(sim.climbables>0);
 if(R.seen===sim.gridVersion&&R.climb===climb)return R;
 const mark=sim.gridMark?sim.gridMark():null;
 let edits=R.climb===climb&&R.mark!=null&&mark!=null?sim.gridEditsSince(R.mark):null;
 if(edits)for(const e of edits)if(!(Math.abs(e.x0)<1e9&&Math.abs(e.y0)<1e9&&Math.abs(e.x1)<1e9&&Math.abs(e.y1)<1e9)){edits=null;break;}
 R.climb=climb;
 if(!edits)layWhole(sim,R);
 else{for(const e of edits)layBox(sim,R,e.x0,e.y0,e.x1,e.y1);if(edits.length)WALK.stats.patched++;}
 if(!edits||edits.length)R.version++;
 R.mark=mark;R.seen=sim.gridVersion;
 if(WALK.check)check(sim,R);
 return R;
}
/* The check (tests): every cell is the cover test at its centre. */
function check(sim     ,R     ){
 for(let j=0;j<R.gh;j++)for(let i=0;i<R.gw;i++){
  const want=sim.fixedCoverAt((i+.5)*.5,(j+.5)*.5,WALK.r,0,R.climb)?1:0;
  if(R.view[j*R.gw+i]!==want)throw new Error('walk raster: cell '+i+','+j+' is '+R.view[j*R.gw+i]+' where the cover test says '+want);
 }
}
P.walkRaster=function(){
 const R=sync(this);
 return{cell:WALK.cell,gw:R.gw,gh:R.gh,view:R.view,r:WALK.r,climb:R.climb,version:R.version};
};
P.walkRasterPatch=function(boxes     ){
 const R=sync(this);
 for(const b of boxes||[])if(b&&Math.abs(b.x0)<1e9&&Math.abs(b.y0)<1e9&&Math.abs(b.x1)<1e9&&Math.abs(b.y1)<1e9)layBox(this,R,Math.min(b.x0,b.x1),Math.min(b.y0,b.y1),Math.max(b.x0,b.x1),Math.max(b.y0,b.y1));
 R.version++;WALK.stats.patched++;
};
P.walkRasterBind=function(view     ){
 const R=rasterOf(this);
 if(!(view instanceof Uint8Array)||view.length<R.gw*R.gh)throw new Error('walk raster: a view of '+(view&&view.length)+' bytes for '+R.gw+' x '+R.gh+' cells');
 if(view!==R.view){view.set(R.view.subarray(0,R.gw*R.gh));R.view=view;}
 R.bound=true;WALK.stats.bound++;
 return this.walkRaster();
};
P.walkBlocked=function(x     ,y     ){
 const R=sync(this),i=Math.floor(x/WALK.cell),j=Math.floor(y/WALK.cell);
 return !(i>=0&&j>=0&&i<R.gw&&j<R.gh)||R.view[j*R.gw+i]===1;
};
})();
