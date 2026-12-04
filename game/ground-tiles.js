/* GENERATED from src/ground-tiles.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* ground-tiles.js — W's (STAGE2-PLAN.md §5.2, W1): the ground in 64 m tiles, each with a version that goes up when
   anything in it changes (exact; S.groundTilesModel).

   Everything worked out from the ground — the light on it, the cells the infected can walk, the sound fields, the
   distance fields people and groups share — was keyed on the grid's one version, and worked out again for the whole
   map whenever it moved: a sofa dragged across a doorway at night re-baked every light of a 1 km window. Living 1 gave
   the battle a record of where things change (operations.js: gridMark, gridEditsSince), and the caches that know
   what they read work out again only what lies in its boxes. The tiles put that record into a form a cache can hold
   on to without keeping a mark of its own: 64 m squares of the ground (the size of the plan's ground tiles, PLAN-62
   X3, so that E0's tiles and these are one), each with a version that goes up whenever a box the record holds meets
   it. A cache that keeps something per tile keeps the tile's version with it, and is up to date while the two agree.

   The versions follow the record at each new version of the grid (every rebuild), when they are first asked for after
   it: one mark, the boxes since the last, and each tile a box meets goes up by one. Anything the record cannot follow
   (a version raised elsewhere, the list of structures made again, the map another size, the record switched off, the
   ring run past the mark) and every tile goes up, once a sync however many boxes meet it. A box is the structure's
   own, as the record has it: a cache that reads further than a tile's edge (a light's reach, a man's clearance) asks
   for the tiles meeting its own reach (tilesMeeting with the box widened). W1's own caches follow the record more
   finely than a tile, box by box (operations.js's kept route grids, walk-raster.js), or keep the light in these same
   64 m squares by what was read (power.js); the versions are for what keeps a thing a tile, as W2's sound fields and
   W3's distance fields are repaired by tile.

   THE CONTRACT (STAGE2-PLAN Appendix A):
     P.tileOf(x, y) -> tile, or -1 off the map;  P.tilesMeeting(box) -> [tile];  P.tileVersion(tile) -> n
     P.tileBox(tile) -> {x0, y0, x1, y1};  P.groundTiles() -> {size, tw, th, n};  S.groundTilesModel.size (64)
   Nothing a battle reads changes with them: they only count. The switch, S.groundTilesModel, is the speed-up of the
   route grids kept by tile in operations.js, which reads the same record: off, nothing is kept there, and the versions
   here still count. */
(function(){
'use strict';
const {Simulation:S}=CinderSim,P=S.prototype;
const TILES=S.groundTilesModel||(S.groundTilesModel={on:true});
TILES.size=64;
TILES.stats=Object.assign(TILES.stats||{},{tileSyncs:0,tileBumps:0,tileWhole:0});
/* The tiles of this battle's map, made again if the map is another size. */
function tilesOf(sim     ){
 const w=sim.map?+sim.map.w||0:0,h=sim.map?+sim.map.h||0:0,C=TILES.size;
 let T=sim._groundTiles;
 if(!T||T.w!==w||T.h!==h||T.C!==C){
  const tw=Math.max(1,Math.floor(w/C)+1),th=Math.max(1,Math.floor(h/C)+1);
  T=sim._groundTiles={w,h,C,tw,th,n:tw*th,ver:new Uint32Array(tw*th),mark:null,seen:NaN};
 }
 return T;
}
/* Every tile meeting the box (x0, y0, x1, y1), as a list of tile numbers. */
function meeting(T     ,x0     ,y0     ,x1     ,y1     ,out     ){
 const C=T.C;
 if(!(x0<=x1&&y0<=y1))return out;
 const a=Math.max(0,Math.floor(x0/C)),b=Math.min(T.tw-1,Math.floor(x1/C)),c=Math.max(0,Math.floor(y0/C)),d=Math.min(T.th-1,Math.floor(y1/C));
 for(let ty=c;ty<=d;ty++)for(let tx=a;tx<=b;tx++)out.push(ty*T.tw+tx);
 return out;
}
/* The versions brought level with the record, once a version of the grid. */
function sync(sim     ){
 const T=tilesOf(sim);
 if(T.seen===sim.gridVersion)return T;
 const mark=sim.gridMark?sim.gridMark():null,edits=T.mark==null||mark==null?null:sim.gridEditsSince(T.mark);
 T.mark=mark;T.seen=sim.gridVersion;TILES.stats.tileSyncs++;
 if(!edits){for(let i=0;i<T.n;i++)T.ver[i]++;TILES.stats.tileWhole++;return T;}
 /* Each tile goes up once however many boxes meet it (a rebuild's box and the mark's drift are often the same change
    seen twice). */
 const hit       =[];
 for(const e of edits){
  if(!(Math.abs(e.x0)<1e9&&Math.abs(e.y0)<1e9&&Math.abs(e.x1)<1e9&&Math.abs(e.y1)<1e9)){for(let i=0;i<T.n;i++)T.ver[i]++;TILES.stats.tileWhole++;return T;}
  meeting(T,e.x0,e.y0,e.x1,e.y1,hit);
 }
 const once     =new Set(hit);
 for(const t of once)T.ver[t]++;TILES.stats.tileBumps+=once.size;
 return T;
}
P.groundTiles=function(){const T=tilesOf(this);return{size:T.C,tw:T.tw,th:T.th,n:T.n};};
P.tileOf=function(x     ,y     ){
 const T=tilesOf(this);
 if(!(x>=0&&y>=0&&x<=T.w&&y<=T.h))return -1;
 return Math.min(T.th-1,Math.floor(y/T.C))*T.tw+Math.min(T.tw-1,Math.floor(x/T.C));
};
P.tilesMeeting=function(box     ){
 const T=tilesOf(this);
 return box?meeting(T,+box.x0,+box.y0,+box.x1,+box.y1,[]):[];
};
P.tileBox=function(t     ){
 const T=tilesOf(this);if(!(t>=0&&t<T.n))return null;
 const tx=t%T.tw,ty=(t-tx)/T.tw;return{x0:tx*T.C,y0:ty*T.C,x1:(tx+1)*T.C,y1:(ty+1)*T.C};
};
P.tileVersion=function(t     ){
 const T=sync(this);
 return t>=0&&t<T.n?T.ver[t]:0;
};
})();
