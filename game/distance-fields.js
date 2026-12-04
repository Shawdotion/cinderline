/* GENERATED from src/distance-fields.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* distance-fields.js — W's (STAGE2-PLAN.md §5.2, W3): shared distance fields (living-population §9.2, organized M6, R30).

   Many people in a town want to get to one of a few places: the church, the school, the staging point, an exit, a
   spot a group has made. Each asking his own route there costs 4-6 ms (organized M6, measured), and 61 % of a
   civilian's thinking is route searches (population §9.4). One field from the place answers every one of them: the
   walking distance from anywhere to the nearest seed, and the next step toward it, by a lookup. K's people going to
   shared places, O's route risk and holdout reckoning, and Z's minds going for what is not a sound read it.

   THE GROUND. The walk raster (walk-raster.js): the cover test of a body on foot at every half metre, as the infected
   walk it and within five centimetres of a man's own (0.25 m against his 0.3). A field's cell is 2, 4 or 8 m; each
   cell stands at its open half-metre nearest its middle (closed if it has none), and two cells next to each other are
   joined when the straight line between those points is open all the way, so a wall between two rooms of one cell's
   width is a wall, and a street is open; two side by side whose straight line fails are joined still if a way on
   foot links the two points without leaving the two cells (round a pillar, through a doorway off the line). A cell
   holding two places a wall parts stands for the one its point is in; the field is the planner's picture, and the
   walker's own route search does the last metres. The cells and joins are laid by the 64 m ground tiles
   (ground-tiles.js) when first read, and again for a tile when it or a tile next to it changes (a barricade, a
   breach, a door barred).

   THE FIELD. Dial's buckets from the seeds, each with a starting cost if it has one (a place that matters less, as the
   horde's own field does it): the cost at a cell is the length of the shortest joined path to the nearest seed, its
   own cost added. A field reaches out to r metres of cost, or the whole map.

   KEPT. By key: asked again with the same key and seeds (to the cell) on ground that has not changed, it is the field
   already made; seeds moved to another cell, another cell size or reach, or a tile under it changed, and it is made
   again. Kept while they fit in 32 MB, the least recently used dropped first.

   THE CONTRACT (STAGE2-PLAN Appendix A):
     P.distanceField(key, seeds, {cell: 2|4|8, r}) -> {cost(x, y), step(x, y)} | null
       seeds: [{x, y, c}] (c, a starting cost in metres, 0 if not given); r: the reach in metres (default: no limit)
       cost(x, y): the walking metres from (x, y) to the nearest seed (its c added); Infinity where it cannot be walked
       step(x, y): the next point toward it, {x, y} (the seed itself from its own cell); null where cost is Infinity
     null with S.distanceFieldModel off: the caller searches its own routes, as before. */
(function(){
'use strict';
const {Simulation:S}=CinderSim,P=S.prototype;
const DF=S.distanceFieldModel||(S.distanceFieldModel={on:true});
Object.assign(DF,{budget:32e6,keepAtLeast:4,stats:{built:0,reused:0,rebuilt:0,ms:0,cells:0,tilesLaid:0}});
const FINE=.5;
const now=()=>typeof performance!=='undefined'&&performance.now?performance.now():Date.now();

/* ---- the cells and their joins, by tile --------------------------------------------------------------------------- */
const ORDERS     ={};
/* The half-metre cells of a cell of k x k, nearest its middle first (ties in a fixed order). */
function orderOf(k     ){
 if(ORDERS[k])return ORDERS[k];
 const o=[];for(let j=0;j<k;j++)for(let i=0;i<k;i++)o.push([i,j,(i+.5-k/2)**2+(j+.5-k/2)**2]);
 o.sort((a,b)=>a[2]-b[2]||a[1]-b[1]||a[0]-b[0]);
 return ORDERS[k]=Int32Array.from(o.flatMap(p=>[p[0],p[1]]));
}
function passOf(sim     ,c     ){
 const w=sim.map?+sim.map.w||0:0,h=sim.map?+sim.map.h||0:0,T=sim.groundTiles(),Wr=sim.walkRaster();
 const RR=sim._dfPass||(sim._dfPass={});let R=RR[c];
 if(!R||R.w!==w||R.h!==h||R.tn!==T.n||R.climb!==Wr.climb){
  const gw=Math.max(1,Math.ceil(w/c)),gh=Math.max(1,Math.ceil(h/c));
  R=RR[c]={c,k:Math.round(c/FINE),w,h,gw,gh,rep:new Int32Array(gw*gh).fill(-1),e:new Uint8Array(gw*gh),
   tn:T.n,tw:T.tw,th:T.th,ts:T.size,climb:Wr.climb,laidRep:new Float64Array(T.n).fill(-1),laidEdge:new Float64Array(T.n).fill(-1)};
 }
 R.W=Wr;
 return R;
}
/* The half-metre line from fine cell a to fine cell b open all the way (a corner passed exactly between two closed
   cells is not). */
function lineOpen(Wr     ,a     ,b     ){
 const gw=Wr.gw,gh=Wr.gh,v=Wr.view;
 let i=a%gw,j=(a-i)/gw;const ti=b%gw,tj=(b-ti)/gw,dx=ti-i,dy=tj-j;
 const sx=dx>0?1:dx<0?-1:0,sy=dy>0?1:dy<0?-1:0;
 let tx=sx?.5/Math.abs(dx):Infinity,ty=sy?.5/Math.abs(dy):Infinity;const ddx=sx?1/Math.abs(dx):Infinity,ddy=sy?1/Math.abs(dy):Infinity;
 const shut=(p     ,q     )=>p<0||q<0||p>=gw||q>=gh||v[q*gw+p]!==0;
 for(let guard=Math.abs(dx)+Math.abs(dy)+2;guard>0;guard--){
  if(i===ti&&j===tj||(tx<ty?tx:ty)>=1)return true;   // at its end (an end on a cell's corner too)
  if(tx<ty-1e-12){i+=sx;tx+=ddx;}
  else if(ty<tx-1e-12){j+=sy;ty+=ddy;}
  else{if(shut(i+sx,j)&&shut(i,j+sy))return false;i+=sx;j+=sy;tx+=ddx;ty+=ddy;}
  if(shut(i,j))return false;
 }
 return false;
}
/* Failing the straight line, cells side by side are still joined if a way on foot links their points without leaving
   the two of them (round a pillar, through a doorway off the line): a search of their half-metre cells, 8 ways, no
   corner cut. */
let BQ=new Int32Array(1024),BV=new Uint32Array(1024),BS=0;
function linkedWithin(Wr     ,a     ,b     ,x0     ,y0     ,w     ,h     ){
 const fw=Wr.gw,v=Wr.view,n=w*h;
 if(BQ.length<n){BQ=new Int32Array(n);BV=new Uint32Array(n);BS=0;}
 BS=(BS+1)>>>0;if(BS===0){BV.fill(0);BS=1;}
 const loc=(f     )=>{const i=f%fw-x0,j=((f/fw)|0)-y0;return i<0||j<0||i>=w||j>=h?-1:j*w+i;};
 const la=loc(a),lb=loc(b);if(la<0||lb<0)return false;
 const open=(i     ,j     )=>i>=0&&j>=0&&i<w&&j<h&&v[(y0+j)*fw+x0+i]===0;
 let head=0,tail=0;BQ[tail++]=la;BV[la]=BS;
 while(head<tail){const q=BQ[head++];if(q===lb)return true;const i=q%w,j=(q-i)/w;
  for(let d=0;d<8;d++){const ox=DIRS[d][0],oy=DIRS[d][1],ni=i+ox,nj=j+oy;if(!open(ni,nj))continue;
   if(ox&&oy&&!open(i+ox,j)&&!open(i,j+oy))continue;const m=nj*w+ni;if(BV[m]===BS)continue;BV[m]=BS;BQ[tail++]=m;}}
 return false;
}
function tileCells(R     ,t     ){
 const tx=t%R.tw,ty=(t-tx)/R.tw,c=R.c;
 return[Math.floor(tx*R.ts/c),Math.min(R.gw-1,Math.floor((tx+1)*R.ts/c)-1),Math.floor(ty*R.ts/c),Math.min(R.gh-1,Math.floor((ty+1)*R.ts/c)-1)];
}
function layReps(R     ,t     ){
 const [i0,i1,j0,j1]=tileCells(R,t),k=R.k,O=orderOf(k),Wr=R.W,v=Wr.view,fw=Wr.gw,fh=Wr.gh;
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
  let rep=-1;
  for(let q=0;q<O.length;q+=2){const fi=i*k+O[q],fj=j*k+O[q+1];if(fi<fw&&fj<fh&&v[fj*fw+fi]===0){rep=fj*fw+fi;break;}}
  R.rep[j*R.gw+i]=rep;
 }
 DF.stats.tilesLaid++;
}
function layEdges(R     ,t     ){
 const [i0,i1,j0,j1]=tileCells(R,t),gw=R.gw,gh=R.gh,rep=R.rep,Wr=R.W;
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
  const a=j*gw+i,ra=rep[a];let e=0;
  if(ra>=0){
   const k=R.k;
   if(i+1<gw&&rep[a+1]>=0&&(lineOpen(Wr,ra,rep[a+1])||linkedWithin(Wr,ra,rep[a+1],i*k,j*k,2*k,k)))e|=1;
   if(j+1<gh&&rep[a+gw]>=0&&(lineOpen(Wr,ra,rep[a+gw])||linkedWithin(Wr,ra,rep[a+gw],i*k,j*k,k,2*k)))e|=2;
   if(i+1<gw&&j+1<gh&&rep[a+gw+1]>=0&&lineOpen(Wr,ra,rep[a+gw+1]))e|=4;
   if(i>0&&j+1<gh&&rep[a+gw-1]>=0&&lineOpen(Wr,ra,rep[a+gw-1]))e|=8;
  }
  R.e[a]=e;
 }
}
/* The cells and joins up to date over the tiles ts. A tile's cells hang on the walk raster within half a metre and a
   clearance of it, and its joins on the cells of the tiles beside it: so each is laid again when the version of any
   tile of the nine round it has gone up. Answers the sum of the versions, for a field to remember. */
function ensurePass(sim     ,R     ,ts     ){
 const ver=new Map(),V=(t     )=>{let v=ver.get(t);if(v===undefined){v=sim.tileVersion(t);ver.set(t,v);}return v;};
 const stamp=(t     )=>{const tx=t%R.tw,ty=(t-tx)/R.tw;let s=0;
  for(let y=Math.max(0,ty-1);y<=Math.min(R.th-1,ty+1);y++)for(let x=Math.max(0,tx-1);x<=Math.min(R.tw-1,tx+1);x++)s+=V(y*R.tw+x);
  return s;};
 const repOk=(t     )=>{const s=stamp(t);if(R.laidRep[t]!==s){layReps(R,t);R.laidRep[t]=s;}};
 let sum=0;
 for(const t of ts){
  const s=stamp(t);sum+=s;
  if(R.laidEdge[t]===s)continue;
  const tx=t%R.tw,ty=(t-tx)/R.tw;
  for(let y=Math.max(0,ty-1);y<=Math.min(R.th-1,ty+1);y++)for(let x=Math.max(0,tx-1);x<=Math.min(R.tw-1,tx+1);x++)repOk(y*R.tw+x);
  layEdges(R,t);R.laidEdge[t]=s;
 }
 return sum;
}

/* ---- a field --------------------------------------------------------------------------------------------------- */
const DIRS=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[-1,1],[1,-1]];
/* Whether cell a and its neighbour in direction d are joined, in joins e of rows gw wide. */
function joined(e     ,gw     ,a     ,d     ){
 switch(d){
  case 0:return(e[a]&1)!==0;case 1:return(e[a-1]&1)!==0;case 2:return(e[a]&2)!==0;case 3:return(e[a-gw]&2)!==0;
  case 4:return(e[a]&4)!==0;case 5:return(e[a-gw-1]&4)!==0;case 6:return(e[a]&8)!==0;default:return(e[a-gw+1]&8)!==0;
 }
}
const Q=new S.BucketQueue(64);
class DistanceField{                                                                                                                                                                                                                                       
 constructor(key     ,c     ,i0     ,j0     ,lw     ,lh     ,fw     ){this.key=key;this.cell=c;this.i0=i0;this.j0=j0;this.lw=lw;this.lh=lh;this.fw=fw;
  const n=lw*lh;this.e=new Uint8Array(n);this.d=new Float32Array(n).fill(Infinity);this.par=new Int8Array(n).fill(-1);this.rep=new Int32Array(n);this.seedOf=new Int32Array(n).fill(-1);this.seeds=[];}
 _local(x     ,y     ){const li=Math.floor(x/this.cell)-this.i0,lj=Math.floor(y/this.cell)-this.j0;return li<0||lj<0||li>=this.lw||lj>=this.lh?-1:lj*this.lw+li;}
 _rx(i     ){const r=this.rep[i];return(r%this.fw+.5)*FINE;}
 _ry(i     ){const r=this.rep[i];return(((r/this.fw)|0)+.5)*FINE;}
 /* The cost from a point by cell m: straight to the seed from a seed's cell, else to m's point and on. */
 _via(m     ,x     ,y     ){
  const s=this.seedOf[m];
  if(s>=0){const p=this.seeds[s],dx=x-p.x,dy=y-p.y;return p.c+Math.sqrt(dx*dx+dy*dy);}
  const dx=x-this._rx(m),dy=y-this._ry(m);return this.d[m]+Math.sqrt(dx*dx+dy*dy);
 }
 /* The cell a point is reckoned by: of its own and the cells joined to it, the one it is nearest the seed by (on open
    ground the straight line, not by its own cell's point behind it); in a cell not reached (a closed one), of the
    reached cells round it. */
 _from(x     ,y     ){
  const i=this._local(x,y);if(i<0)return null;
  const reached=this.d[i]<Infinity,li=i%this.lw,lj=(i-li)/this.lw;
  let best=reached?{i,cost:this._via(i,x,y)}:null;
  for(let q=0;q<8;q++){const ni=li+DIRS[q][0],nj=lj+DIRS[q][1];if(ni<0||nj<0||ni>=this.lw||nj>=this.lh)continue;const m=nj*this.lw+ni;
   if(!(this.d[m]<Infinity)||reached&&!joined(this.e,this.lw,i,q))continue;
   const cst=this._via(m,x,y);if(!best||cst<best.cost)best={i:m,cost:cst};}
  return best;
 }
 cost(x     ,y     ){const f=this._from(x,y);return f?f.cost:Infinity;}
 step(x     ,y     ){
  const f=this._from(x,y);if(!f)return null;
  const i=f.i;
  if(this.seedOf[i]>=0){const s=this.seeds[this.seedOf[i]];return{x:s.x,y:s.y};}
  /* By a cell beside its own: to that cell's point. */
  if(this._local(x,y)!==i)return{x:this._rx(i),y:this._ry(i)};
  const p=this.par[i];if(p<0)return null;
  const li=i%this.lw,lj=(i-li)/this.lw,m=(lj+DIRS[p][1])*this.lw+li+DIRS[p][0];
  return{x:this._rx(m),y:this._ry(m)};
 }
}
function seedList(seeds     ){
 const a=Array.isArray(seeds)?seeds:seeds&&typeof seeds==='object'?[seeds]:[];
 return a.filter(s=>s&&Math.abs(+s.x)<1e9&&Math.abs(+s.y)<1e9).map(s=>({x:+s.x,y:+s.y,c:Math.max(0,+s.c||0)}));
}
function build(sim     ,key     ,c     ,reach     ,seeds     ,sig     ){
 const t0=now(),R=passOf(sim,c),w=R.w,h=R.h;
 let x0=0,y0=0,x1=w,y1=h;
 if(reach<Infinity){x0=Infinity;y0=Infinity;x1=-Infinity;y1=-Infinity;
  for(const s of seeds){x0=Math.min(x0,s.x-reach);y0=Math.min(y0,s.y-reach);x1=Math.max(x1,s.x+reach);y1=Math.max(y1,s.y+reach);}
  x0=Math.max(0,x0);y0=Math.max(0,y0);x1=Math.min(w,x1);y1=Math.min(h,y1);}
 /* Whole tiles, so that every join inside the box is laid. */
 const ts=R.ts;x0=Math.floor(x0/ts)*ts;y0=Math.floor(y0/ts)*ts;x1=Math.min(w,Math.ceil((x1+1e-6)/ts)*ts);y1=Math.min(h,Math.ceil((y1+1e-6)/ts)*ts);
 const tiles=sim.tilesMeeting({x0,y0,x1:x1-1e-6,y1:y1-1e-6});
 const stamp=ensurePass(sim,R,tiles);
 const i0=Math.floor(x0/c),j0=Math.floor(y0/c),i1=Math.min(R.gw-1,Math.ceil(x1/c)-1),j1=Math.min(R.gh-1,Math.ceil(y1/c)-1);
 const lw=Math.max(1,i1-i0+1),lh=Math.max(1,j1-j0+1),F     =new DistanceField(key,c,i0,j0,lw,lh,R.W.gw);
 for(let j=0;j<lh;j++){const a=(j0+j)*R.gw+i0;F.rep.set(R.rep.subarray(a,a+lw),j*lw);F.e.set(R.e.subarray(a,a+lw),j*lw);}
 const d=F.d,par=F.par,rep=F.rep,pk=new Int32Array(lw*lh).fill(-1),qn=c/4;
 Q.reset(0);
 seeds.forEach((s     ,si     )=>{
  const li=Math.floor(s.x/c)-i0,lj=Math.floor(s.y/c)-j0;if(li<0||lj<0||li>=lw||lj>=lh)return;
  let best=-1,bc=Infinity;
  for(let q=-1;q<8;q++){const ni=li+(q<0?0:DIRS[q][0]),nj=lj+(q<0?0:DIRS[q][1]);if(ni<0||nj<0||ni>=lw||nj>=lh)continue;
   const m=nj*lw+ni;if(rep[m]<0)continue;const dx=s.x-F._rx(m),dy=s.y-F._ry(m),cs=s.c+Math.sqrt(dx*dx+dy*dy);
   if(q<0){best=m;bc=cs;break;}if(cs<bc){best=m;bc=cs;}}
  if(best<0||!(bc<d[best])||bc>reach)return;
  F.seeds.push(s);d[best]=bc;par[best]=-1;F.seedOf[best]=F.seeds.length-1;pk[best]=Q.push(best,Math.floor(bc/qn));
 });
 let cells=0;
 for(;;){
  const i=Q.pop();if(i<0)break;
  if(pk[i]!==Q.key)continue;pk[i]=-1;cells++;
  const li=i%lw,lj=(i-li)/lw,di=d[i],ax=F._rx(i),ay=F._ry(i);
  for(let q=0;q<8;q++){
   const ni=li+DIRS[q][0],nj=lj+DIRS[q][1];if(ni<0||nj<0||ni>=lw||nj>=lh)continue;
   const m=nj*lw+ni;if(rep[m]<0||!joined(F.e,lw,i,q))continue;
   const dx=F._rx(m)-ax,dy=F._ry(m)-ay,nd=di+Math.sqrt(dx*dx+dy*dy);
   if(nd>reach||!(nd<d[m]-1e-4))continue;
   d[m]=nd;par[m]=q^1;F.seedOf[m]=-1;pk[m]=Q.push(m,Math.floor(nd/qn));
  }
 }
 /* par holds the direction back toward the seed: the opposite of the step taken (0<->1, 2<->3, 4<->5, 6<->7). */
 Object.assign(F,{sig,reach,stamp,tiles,gv:sim.gridVersion,climb:R.climb,bytes:lw*lh*14+200,cells});
 const ms=now()-t0;F.ms=ms;DF.stats.built++;DF.stats.ms+=ms;DF.stats.cells+=cells;
 return F;
}
function stale(sim     ,F     ){
 if(F.gv===sim.gridVersion)return false;
 const R=passOf(sim,F.cell);
 if(R.climb!==F.climb)return true;
 if(ensurePass(sim,R,F.tiles)!==F.stamp)return true;
 F.gv=sim.gridVersion;return false;
}
P.distanceField=function(key     ,seeds     ,opts     ){
 if(!DF.on||!this.map)return null;
 opts=opts||{};
 const want=+opts.cell||4,c=want<=3?2:want<=6?4:8,reach=+opts.r>0?+opts.r:Infinity;
 const list=seedList(seeds);
 const sig=c+'|'+reach+'|'+list.map(s=>Math.floor(s.x/c)+','+Math.floor(s.y/c)+','+Math.round(s.c*10)).join(';');
 const cache=this._dfCache||(this._dfCache=new Map());
 let F=cache.get(key);
 if(F&&(F.sig!==sig||stale(this,F))){F=null;DF.stats.rebuilt++;}
 if(F)DF.stats.reused++;
 else{
  const old=cache.get(key);if(old){this._dfBytes-=old.bytes;cache.delete(key);}
  F=build(this,key,c,reach,list,sig);this._dfBytes=(this._dfBytes||0)+F.bytes;
 }
 cache.delete(key);cache.set(key,F);
 while(cache.size>DF.keepAtLeast&&this._dfBytes>DF.budget){const k0=cache.keys().next().value;this._dfBytes-=cache.get(k0).bytes;cache.delete(k0);}
 return F;
};
P.distanceFieldStats=function(){return{...DF.stats,kept:this._dfCache?this._dfCache.size:0,bytes:this._dfBytes||0};};
})();
