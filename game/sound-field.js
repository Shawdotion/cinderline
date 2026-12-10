/* GENERATED from src/sound-field.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* sound-field.js — W's (STAGE2-PLAN.md §5.2, W2): the sound field. A sound's level over the map as it really gets
   there: along the open ground, round the corners of the buildings and walls in its way (living-agents.md M3).

   Living 1's level function (sound-level.js) hears a sound by the straight line and takes the town's buildings as an
   average, 0.1 B r capped at 10 dB. So a shot in a closed courtyard carried as far as one at a crossroads, and the
   infected walked to the source through the houses between. Here the buildings are where they are. A sound spreads
   from its source over a raster of the ground, and every cell keeps the length of the shortest open path back to the
   source and the corner that path last turned (its apex). The level there is agents M3's

       L = L1 - 20 log10 p - 0.005 p - D - 3

   spreading over the path p, the air at about 5 dB a kilometre (ISO 9613-1), the ground's 3 dB, and D, diffraction
   round the corners: none while the line to the source is clear; otherwise Maekawa's 10 log10(3 + 20 N) with
   N = 2 delta / lambda, delta the path's excess over the straight line and lambda the wavelength at 500 Hz (EST, the
   band of a report's loudness), capped at 20 dB for one corner and 25 dB for more (ISO 9613-2's caps on a barrier),
   less 3 dB for the facades of a street canyon reflecting it on (EST, 61-sound §2). A sound also goes over the roofs:
   never quieter than the straight line less the 25 dB cap, which is also what reaches a court closed on every side.
   On a clear line the field IS the level function on ground without buildings in the way (test-living-2-sound.cjs
   holds it to the last bit): the housing average is what the field replaces, because the field has the buildings.

   WHAT STANDS IN THE WAY. Not the walk raster as it stands (STAGE2-PLAN's first word): that raster is what stops a
   body, so a sandbag wall, a car or a garden wall a metre high would turn a sound as a house does, and a house's rooms
   are open inside it. Here a sound is stopped by a building's shell, the whole footprint (a ruin still stands in the
   way, as in sound-level.js), and by a standing wall that is not part of a house and stands higher than a man's head
   (top at 2.2 m or more, EST: source and hearer at about 1.5 m, the line over a lower one is clear). Through a shell
   the level drops by its transmission loss, 10 dB with its windows open or broken (S.livingParams.shellLoss): a
   sound made indoors leaves by every side of its building, and a hearer indoors hears what reaches the nearest open
   ground round him through the shell. Two rooms of one building within 15 m share a sound, as eventLevelAt has it.

   THE GRIDS. 2 m cells within 150 m of the source (any overlap of a shell or a wall closes a cell, so a wall a third
   of a metre thick is one, and an open cell is wholly out of doors) and 8 m cells beyond (a cell closed when its
   centre is within a metre of a building or a wall); each a raster of the map laid by the 64 m ground tiles
   (ground-tiles.js) when first read, and laid again for a tile whose version has gone up (a wall blown down, a
   barricade built). The path is found by a shortest-path search in Dial's
   buckets carrying each cell's apex (any-angle, as Theta*): a cell is in sight of its neighbour's apex when the cell
   one step back toward the apex is, by the same apex, and that step is clear; otherwise the neighbour is the corner.
   A short look a cell, not a line marched, so a 1 km field costs a few milliseconds.

   KEPT AND BOUNDED. A field is kept by the 16 m square its source stood in (the square sound-level.js sums a second's
   reports in) and whether it was made indoors: at least 64 of them, and more while they fit in 24 MB, the least
   recently used dropped. A firefight from one place uses one field; only its level changes. A field reaches out to
   where the level could still stand out of the quietest background by the margin, less 6 dB, for its loudness and
   the reports to come (15 dB for shots, a firefight's second; 3 dB for anything else; EST); a louder one is worked out
   again. A field whose tiles have changed is worked out again when next asked for.

   THE CONTRACT (STAGE2-PLAN Appendix A; the infected's hearer and the households call it, Z and K):
     P.soundFieldFor(ev) -> F | null        ev as P.soundEvent hands it ({x, y, L1, indoor, ...}); null off the map or
                                            with the switch off (then the level function is the answer)
     P.fieldLevelAt(F, x, y, indoors) -> dB the level reaching a hearer at (x, y), his being indoors counted
     P.fieldArrival(key, x, y) -> {x, y} | null   the next 2 m back toward the source the way the sound came (F.key)
   With S.soundFieldModel on, P.eventLevelAt (sound-level.js) answers by the field, so every hearer that asks it hears
   the field. Off: nothing here is asked, and the level function is the answer. */
(function(){
'use strict';
const {Simulation:S}=CinderSim,P=S.prototype;
const SF=S.soundFieldModel||(S.soundFieldModel={on:true});
Object.assign(SF,{
 near:{cell:2,half:150,ring:6},  // m, m, cells searched round a hearer the sound did not reach (in a building)
 far:{cell:8,ring:2},
 lambda:343/500,                 // m: 500 Hz in air at 20 °C
 cap:{one:20,more:25},           // dB (ISO 9613-2)
 canyon:3,                       // dB (EST, 61-sound §2)
 tall:2.2,                       // m: a free-standing wall whose top is this high stands in a sound's way (EST)
 /* dB of reports to come a field is made for (a louder one makes it again): a firefight's second sums up to some thirty
    reports (15 dB), and a shot's field covers a battle's map whatever the headroom; anything else 3 dB (EST). */
 headroom:{shot:15,other:3},
 boundLess:6,                    // dB under the quietest threshold a field reaches to (STAGE2-PLAN §5.2)
 keep:64,                        // fields kept, at least (STAGE2-PLAN §5.2), and more while they fit in
 budget:24e6,                    // bytes (STAGE2-PLAN §5.2: EST 20 MB at 1 km), at most 1,024 fields
 square:16,                      // m: the squares fields are kept by (sound-level.js)
 stats:{built:0,reused:0,rebuilt:0,cells:0,ms:0,tilesLaid:0,asked:0}
});
const log10=(x     )=>CinderDMath.log10(x);
const param=(n     ,d     )=>{try{return S.livingParam?S.livingParam(n):d;}catch(e){return d;}};
const shellLoss=()=>{const s=param('shellLoss',{windowsOpen:10});return s&&s.windowsOpen!=null?s.windowsOpen:10;};
const SHOTS=new Set(['rifle','mg','pistol','suppressed','cannon']);
const headroomOf=(kind     )=>SHOTS.has(kind)?SF.headroom.shot:SF.headroom.other;
const now=()=>typeof performance!=='undefined'&&performance.now?performance.now():Date.now();

/* ---- a bucket queue (Dial's), shared with distance-fields.js ---------------------------------------------------
   Keys are whole numbers (a field's length over its quantum). A key below the one being emptied is taken as that one;
   one too far ahead for the ring waits in a list until the ring is empty. pop() answers a cell and the key it was
   pushed with (this.key): a caller skips a cell whose last push was another key. */
class BucketQueue{                                                                                                             
 constructor(nb     ){this.nb=nb;this.b=Array.from({length:nb},()=>[]);this.over=[];this.cur=0;this.inRing=0;this.key=0;}
 reset(k0     ){for(const B of this.b)B.length=0;this.over.length=0;this.cur=k0|0;this.inRing=0;}
 push(i     ,key     ){
  if(key<this.cur)key=this.cur;
  if(key-this.cur>=this.nb){this.over.push(i,key);return key;}
  this.b[key%this.nb].push(i);this.inRing++;return key;
 }
 pop(){
  for(;;){
   if(this.inRing>0){
    const B=this.b[this.cur%this.nb];
    if(B.length){this.inRing--;this.key=this.cur;return B.pop();}
    this.cur++;continue;
   }
   const o=this.over;if(!o.length)return -1;
   let m=Infinity;for(let q=1;q<o.length;q+=2)if(o[q]<m)m=o[q];
   this.cur=m;const keep=[];
   for(let q=0;q<o.length;q+=2){if(o[q+1]-m<this.nb){this.b[o[q+1]%this.nb].push(o[q]);this.inRing++;}else keep.push(o[q],o[q+1]);}
   this.over=keep;
  }
 }
}
S.BucketQueue=BucketQueue;
const DX=[1,-1,0,0,1,1,-1,-1],DY=[0,0,1,-1,1,-1,1,-1];

/* ---- the rasters of what stands in a sound's way ------------------------------------------------------------------
   One a cell size for the battle's map: 0 open, 1 a wall, 2 a building's shell. Laid tile by tile when first read, and
   again for a tile whose version has gone up. A cell lies in one tile (64 is a whole number of cells), and everything
   that closes it meets that tile, so a tile's version is all it hangs on. */
function soundRaster(sim     ,c     ){
 const w=sim.map?+sim.map.w||0:0,h=sim.map?+sim.map.h||0:0,bs=sim.buildings||[];
 const RR=sim._sfRasters||(sim._sfRasters={});let R=RR[c];
 const T=sim.groundTiles();
 if(!R||R.w!==w||R.h!==h||R.bs!==bs||R.nb!==bs.length||R.tn!==T.n){
  const gw=Math.max(1,Math.ceil(w/c)),gh=Math.max(1,Math.ceil(h/c));
  R=RR[c]={c,w,h,gw,gh,v:new Uint8Array(gw*gh),bs,nb:bs.length,tn:T.n,tw:T.tw,ts:T.size,laid:new Float64Array(T.n).fill(-1)};
 }
 return R;
}
function inBox(o     ){return o&&Math.abs(o.x)<1e9&&Math.abs(o.y)<1e9&&o.w>0&&o.d>0;}
/* Close the cells of rows j0..j1, columns i0..i1 that this box closes: with grow < 0, every cell it overlaps at all;
   otherwise every cell whose centre is within `grow` of it. */
function stampBox(R     ,x0     ,y0     ,x1     ,y1     ,grow     ,val     ,i0     ,i1     ,j0     ,j1     ){
 const c=R.c,v=R.v,gw=R.gw;let a,b,p,q;
 if(grow<0){a=Math.floor(x0/c);b=Math.ceil(x1/c)-1;p=Math.floor(y0/c);q=Math.ceil(y1/c)-1;}
 else{a=Math.ceil((x0-grow)/c-.5);b=Math.floor((x1+grow)/c-.5);p=Math.ceil((y0-grow)/c-.5);q=Math.floor((y1+grow)/c-.5);}
 if(a<i0)a=i0;if(b>i1)b=i1;if(p<j0)p=j0;if(q>j1)q=j1;
 for(let j=p;j<=q;j++)for(let i=a;i<=b;i++){const k=j*gw+i;if(v[k]<val)v[k]=val;}
}
/* A wall in a sound's way: standing, not a house's own (its shell is), from the ground up past a man's head, and long enough
   to matter: a post or a tree's trunk it goes round, and a hedge's leaves it goes through. */
function wallOf(o     ){return o.hp>0&&o.building==null&&o.carries===undefined&&(o.z||0)<1.8&&(o.z||0)+(+o.h||0)>=SF.tall&&o.material!=='hedge'&&Math.max(+o.w||0,+o.d||0)>=1.5&&inBox(o);}
function layTile(sim     ,R     ,t     ){
 const ts=R.ts,tx=t%R.tw,ty=(t-tx)/R.tw,c=R.c,X0=tx*ts,Y0=ty*ts,X1=X0+ts,Y1=Y0+ts;
 const i0=Math.floor(X0/c),i1=Math.min(R.gw-1,Math.floor(X1/c)-1),j0=Math.floor(Y0/c),j1=Math.min(R.gh-1,Math.floor(Y1/c)-1);
 if(i0>i1||j0>j1)return;
 for(let j=j0;j<=j1;j++)R.v.fill(0,j*R.gw+i0,j*R.gw+i1+1);
 const grow=c>=8?c/8:-1;
 for(const b of R.bs){
  if(!inBox(b))continue;
  const x0=b.x-b.w/2,x1=b.x+b.w/2,y0=b.y-b.d/2,y1=b.y+b.d/2;
  if(x1+c<X0||x0-c>X1||y1+c<Y0||y0-c>Y1)continue;
  /* A shell closes every 2 m cell it overlaps at all (so an open cell is wholly out of doors, and a line through open
     cells never cuts a house's corner), and on the 8 m grid those whose centres are within a metre of it. */
  stampBox(R,x0,y0,x1,y1,grow,2,i0,i1,j0,j1);
 }
 const C=sim.GRID_CELL,pad=sim.GRID_PAD,GW=sim.gridW,GH=sim.gridH,cells=sim.cells;
 if(cells){
  const seen=new Set();
  for(let gy=Math.max(0,Math.floor(Y0/C)-1+pad);gy<=Math.min(GH-1,Math.floor(Y1/C)+1+pad);gy++)
   for(let gx=Math.max(0,Math.floor(X0/C)-1+pad);gx<=Math.min(GW-1,Math.floor(X1/C)+1+pad);gx++){
    const l=cells[gy*GW+gx];if(!l)continue;
    for(let k=0;k<l.length;k++){const o=l[k];if(seen.has(o))continue;seen.add(o);
     if(wallOf(o))stampBox(R,o.x-o.w/2,o.y-o.d/2,o.x+o.w/2,o.y+o.d/2,grow,1,i0,i1,j0,j1);}
   }
 }
 SF.stats.tilesLaid++;
}
/* The raster up to date over a box (metres); the sum of the versions of the tiles under it, for a field to remember. */
function ensureRaster(sim     ,R     ,x0     ,y0     ,x1     ,y1     ){
 let sum=0;
 for(const t of sim.tilesMeeting({x0,y0,x1,y1})){const v=sim.tileVersion(t);sum+=v;if(R.laid[t]!==v){layTile(sim,R,t);R.laid[t]=v;}}
 return sum;
}

/* ---- one grid of a field ---------------------------------------------------------------------------------------- */
/* The line from (ax, ay) to (bx, by) clear of grid G's closed cells, cell by cell (a corner passed exactly between two
   closed cells is not); the source's own building (3) is no bar to its own sound (through). */
function lineClear(G     ,ax     ,ay     ,bx     ,by     ,through     ){
 const c=G.c,i0=G.i0,j0=G.j0,lw=G.lw,lh=G.lh,blk=G.blk;
 let i=Math.floor(ax/c)-i0,j=Math.floor(ay/c)-j0;const ti=Math.floor(bx/c)-i0,tj=Math.floor(by/c)-j0,dx=bx-ax,dy=by-ay;
 const sx=dx>0?1:dx<0?-1:0,sy=dy>0?1:dy<0?-1:0;
 let tx=sx?((i0+i+(sx>0?1:0))*c-ax)/dx:Infinity,ty=sy?((j0+j+(sy>0?1:0))*c-ay)/dy:Infinity;
 const ddx=sx?c/Math.abs(dx):Infinity,ddy=sy?c/Math.abs(dy):Infinity;
 const shut=(p     ,q     )=>{if(p<0||q<0||p>=lw||q>=lh)return true;const v=blk[q*lw+p];return v!==0&&!(through&&v===3);};
 for(let guard=lw+lh+4;guard>0;guard--){
  if(i===ti&&j===tj||(tx<ty?tx:ty)>=1)return true;   // at its end (an end on a cell's corner too)
  if(tx<ty-1e-12){i+=sx;tx+=ddx;}
  else if(ty<tx-1e-12){j+=sy;ty+=ddy;}
  else{if(shut(i+sx,j)&&shut(i,j+sy))return false;i+=sx;j+=sy;tx+=ddx;ty+=ddy;}
  if(shut(i,j))return false;
 }
 return false;
}
const Q     =new BucketQueue(64);
/* Spread the sound from src over the raster R within the box (metres), out to path length maxP. */
function spread(sim     ,R     ,src     ,indoor     ,bx0     ,by0     ,bx1     ,by1     ,maxP     ){
 const c=R.c;
 const i0=Math.max(0,Math.floor(bx0/c)),i1=Math.min(R.gw-1,Math.floor(bx1/c)),j0=Math.max(0,Math.floor(by0/c)),j1=Math.min(R.gh-1,Math.floor(by1/c));
 if(i0>i1||j0>j1)return null;
 const lw=i1-i0+1,lh=j1-j0+1,n=lw*lh;
 const blk=new Uint8Array(n);for(let j=0;j<lh;j++)blk.set(R.v.subarray((j0+j)*R.gw+i0,(j0+j)*R.gw+i1+1),j*lw);
 const g=new Float32Array(n).fill(Infinity),ap=new Int32Array(n).fill(-2),k=new Uint8Array(n),st=new Uint8Array(n),pk=new Int32Array(n).fill(-1);
 const F={c,i0,j0,lw,lh,g,ap,k,blk,sx:src.x,sy:src.y,cells:0};
 const si=Math.floor(src.x/c)-i0,sj=Math.floor(src.y/c)-j0;
 if(si<0||sj<0||si>=lw||sj>=lh)return null;
 const s=sj*lw+si,qn=c/4;
 const cx=(i     )=>(i0+i%lw+.5)*c,cy=(i     )=>(j0+((i/lw)|0)+.5)*c;
 const dS=(i     )=>{const dx=cx(i)-src.x,dy=cy(i)-src.y;return Math.sqrt(dx*dx+dy*dy);};
 Q.reset(0);
 const seed=(i     )=>{const d=dS(i);if(d>maxP||d>=g[i])return;g[i]=d;ap[i]=-1;k[i]=0;pk[i]=Q.push(i,Math.floor(d/qn));};
 if(!blk[s])seed(s);
 else{
  /* Made indoors: the building it was made in sends it out of every side (through the shell, counted in its level);
     its cells are the source's own, in sight of it. Made outdoors in a closed cell (against a wall, in a doorway):
     it starts in the open cells round it. */
  let b=null;
  if(indoor&&blk[s]===2)for(const q of sim.buildings||[])if(inBox(q)&&Math.abs(src.x-q.x)<q.w/2&&Math.abs(src.y-q.y)<q.d/2){b=q;break;}
  if(b){
   const ax=Math.floor((b.x-b.w/2)/c)-i0-1,bx=Math.floor((b.x+b.w/2)/c)-i0+1,ay=Math.floor((b.y-b.d/2)/c)-j0-1,by=Math.floor((b.y+b.d/2)/c)-j0+1;
   const stack=[s];st[s]=3;blk[s]=3;ap[s]=-1;
   while(stack.length){const i     =stack.pop(),li=i%lw,lj=(i-li)/lw;
    for(let d=0;d<4;d++){const ni=li+DX[d],nj=lj+DY[d];if(ni<0||nj<0||ni>=lw||nj>=lh||ni<ax||ni>bx||nj<ay||nj>by)continue;
     const m=nj*lw+ni;if(st[m]===3)continue;if(blk[m]===2){st[m]=3;blk[m]=3;ap[m]=-1;stack.push(m);}}}
   for(let i=0;i<n;i++)if(st[i]===3){const li=i%lw,lj=(i-li)/lw;
    for(let d=0;d<8;d++){const ni=li+DX[d],nj=lj+DY[d];if(ni<0||nj<0||ni>=lw||nj>=lh)continue;const m=nj*lw+ni;if(!blk[m])seed(m);}}
  }
  if(!b){st[s]=3;blk[s]=3;ap[s]=-1;}
  for(let rr=1;rr<=4&&Q.inRing+Q.over.length===0;rr++)
   for(let dj=-rr;dj<=rr;dj++)for(let di=-rr;di<=rr;di++){
    if(Math.max(Math.abs(di),Math.abs(dj))!==rr)continue;const ni=si+di,nj=sj+dj;
    if(ni<0||nj<0||ni>=lw||nj>=lh)continue;const m=nj*lw+ni;if(!blk[m])seed(m);
   }
 }
 const clearLine=(ax     ,ay     ,bx     ,by     ,through     )=>lineClear(F,ax,ay,bx,by,through);
 /* Each neighbour of a cell taken from the queue: in sight of the cell's apex (-1: the source itself), its path is the
    apex's and the straight line on; if not, the cell is the corner. In sight is answered for most cells by one look:
    the cell one step back toward the apex is in sight of it by the same apex. Where that look cannot say (the edge of
    a shadow, a line grazing a corner), the line is followed. Nothing is looked at for a neighbour that the apex's own
    line could not bring nearer (no path through this cell can be shorter than that line). */
 let cells=0;const c15=c*1.5,cd=c*Math.SQRT2;
 for(;;){
  const i=Q.pop();if(i<0)break;
  if(pk[i]!==Q.key)continue;pk[i]=-1;cells++;
  const li=i%lw,lj=(i-li)/lw,a=ap[i],gi=g[i],ki=k[i];
  const Ax=a===-1?src.x:(i0+a%lw+.5)*c,Ay=a===-1?src.y:(j0+((a/lw)|0)+.5)*c,ga=a===-1?0:g[a],ka=a===-1?0:Math.min(255,k[a]+1);
  for(let d=0;d<8;d++){
   const ni=li+DX[d],nj=lj+DY[d];if(ni<0||nj<0||ni>=lw||nj>=lh)continue;
   const nn=nj*lw+ni;if(blk[nn]||st[nn]===3)continue;
   if(d>=4&&blk[lj*lw+ni]&&blk[nj*lw+li])continue;
   const Nx=(i0+ni+.5)*c,Ny=(j0+nj+.5)*c,dx=Ax-Nx,dy=Ay-Ny,dA=Math.sqrt(dx*dx+dy*dy),gA=ga+dA;
   /* (The road out 7.323) g is kept in 32 bits: past 2,048 m a kept length is a multiple of 0.00024 m, so one can be
      kept 0.00012 m longer than it was worked out, more than the 0.0001 m a new path must win by. A neighbour by the
      same apex then "won" again with the very length already kept, was queued again, and handed it back the same
      way for ever (a tank gun's field on a map two kilometres square: the queue grew until it could not). A path
      wins only if it is also shorter as it will be kept; under 2,048 m that is always so, and nothing changes. */
   if(gA>maxP||!(gA<g[nn]-1e-4)||!(Math.fround(gA)<g[nn]))continue;
   let seen=false;
   if(dA<=c15)seen=clearLine(Ax,Ay,Nx,Ny,a===-1);
   else{
    const mi=Math.floor((Nx+dx/dA*c)/c)-i0,mj=Math.floor((Ny+dy/dA*c)/c)-j0;
    if(mi>=0&&mj>=0&&mi<lw&&mj<lh){
     const m=mj*lw+mi;
     /* ... and the step back itself is clear (a corner cut between two looks). */
     seen=(m===a||(!blk[m]||st[m]===3)&&ap[m]===a)&&clearLine(Nx,Ny,Nx+dx/dA*c,Ny+dy/dA*c,a===-1);
    }
    if(!seen)seen=clearLine(Ax,Ay,Nx,Ny,a===-1);
   }
   let ng,na,nk;
   if(seen){ng=gA;na=a;nk=ka;}
   else{ng=gi+(d>=4?cd:c);na=i;nk=Math.min(255,ki+1);if(ng>maxP||!(ng<g[nn]-1e-4)||!(Math.fround(ng)<g[nn]))continue;}
   g[nn]=ng;ap[nn]=na;k[nn]=nk;pk[nn]=Q.push(nn,Math.floor(ng/qn));
  }
 }
 F.cells=cells;
 return F;
}

/* ---- the level a grid gives at a point ---------------------------------------------------------------------------- */
function diffraction(p     ,r     ,k     ){
 if(k===0)return 0;
 const N=2*Math.max(0,p-r)/SF.lambda,IL=10*log10(3+20*N);
 return Math.max(0,Math.min(k===1?SF.cap.one:SF.cap.more,IL)-SF.canyon);
}
S.soundDiffraction=diffraction;
function levelOf(L1     ,p     ,r     ,k     ){
 if(p<r)p=r;
 return S.receivedLevel(L1,p,0)-diffraction(p,r,k);
}
/* What reaches (x, y) in grid G: {L, ax, ay} (the level, and the point the sound comes to it from), or null where the
   grid does not say (beyond its box, or nothing reached within its ring). */
function inGrid(G     ,ring     ,L1     ,x     ,y     ,r     ){
 const c=G.c,li=Math.floor(x/c)-G.i0,lj=Math.floor(y/c)-G.j0,lw=G.lw;
 if(li<0||lj<0||li>=lw||lj>=G.lh)return null;
 const i=lj*lw+li,g=G.g;
 if(g[i]<Infinity){
  const a=G.ap[i];let p,ax,ay;
  if(a===-1){ax=G.sx;ay=G.sy;}else{ax=(G.i0+a%lw+.5)*c;ay=(G.j0+((a/lw)|0)+.5)*c;}
  const dx=x-ax,dy=y-ay,d=Math.sqrt(dx*dx+dy*dy);
  p=(a===-1?0:g[a])+d;
  return{L:levelOf(L1,p,r,G.k[i]),ax,ay};
 }
 /* A cell the sound did not reach (a building's inside, a closed court): what reaches the open ground nearest round
    it, ring by ring, to one ring past the first that holds any. */
 let best=null,stop=Infinity;
 for(let rr=1;rr<=ring&&rr<=stop;rr++){
  for(let dj=-rr;dj<=rr;dj++)for(let di=-rr;di<=rr;di++){
   if(Math.max(Math.abs(di),Math.abs(dj))!==rr)continue;
   const ni=li+di,nj=lj+dj;if(ni<0||nj<0||ni>=lw||nj>=G.lh)continue;
   const m=nj*lw+ni;if(!(g[m]<Infinity))continue;
   const mx=(G.i0+ni+.5)*c,my=(G.j0+nj+.5)*c,dx=x-mx,dy=y-my;
   const L=levelOf(L1,g[m]+Math.sqrt(dx*dx+dy*dy),r,G.k[m]);
   if(!best||L>best.L)best={L,ax:mx,ay:my};
  }
  if(best&&stop===Infinity)stop=rr+1;
 }
 return best;
}

/* ---- fields, kept ----------------------------------------------------------------------------------------------- */
function boundOf(sim     ){
 const SND=S.soundLevelModel,bg=SND&&SND.background?Math.min(...Object.values(SND.background)       ):40;
 return bg+param('wakeMargin',20)-SF.boundLess;
}
function build(sim     ,key     ,x     ,y     ,indoor     ,L1     ,room     ){
 const t0=now(),w=+sim.map.w,h=+sim.map.h;
 const maxP=Math.max(SF.near.cell,S.soundReach(L1+room,0,boundOf(sim)));
 const src={x,y},nc=SF.near.cell,fc=SF.far.cell,half=Math.min(SF.near.half,maxP+nc);
 const box=(r     ,c     )=>[Math.max(0,x-r),Math.max(0,y-r),Math.min(w-.001,x+r),Math.min(h-.001,y+r)];
 const nb=box(half,nc),Rn=soundRaster(sim,nc);
 let stamp=ensureRaster(sim,Rn,nb[0],nb[1],nb[2],nb[3]);
 const near=spread(sim,Rn,src,indoor,nb[0],nb[1],nb[2],nb[3],maxP);
 let far=null;
 if(maxP>SF.near.half){
  const fb=box(maxP+fc,fc),Rf=soundRaster(sim,fc);
  stamp+=ensureRaster(sim,Rf,fb[0],fb[1],fb[2],fb[3]);
  far=spread(sim,Rf,src,indoor,fb[0],fb[1],fb[2],fb[3],maxP);
 }
 const G     ={key,sx:x,sy:y,indoor,L1built:L1+room,maxP,near,far,stamp,gv:sim.gridVersion,boxes:[nb,maxP>SF.near.half?box(maxP+fc,fc):null],bytes:0};
 G.bytes=10*((near?near.g.length:0)+(far?far.g.length:0))+200;
 const ms=now()-t0;SF.stats.built++;SF.stats.ms+=ms;SF.stats.cells+=(near?near.cells:0)+(far?far.cells:0);G.ms=ms;
 return G;
}
/* Whether the tiles under a field have changed since it was made. */
function stale(sim     ,G     ){
 if(G.gv===sim.gridVersion)return false;
 let sum=0;
 for(const b of G.boxes)if(b)for(const t of sim.tilesMeeting({x0:b[0],y0:b[1],x1:b[2],y1:b[3]}))sum+=sim.tileVersion(t);
 if(sum===G.stamp){G.gv=sim.gridVersion;return false;}
 return true;
}
P.soundFieldFor=function(ev     ){
 if(!SF.on||!ev||!this.map)return null;
 if(this._sfLast&&this._sfLast.ev===ev)return this._sfLast.F;
 const x=+ev.x,y=+ev.y,L1=+ev.L1,w=+this.map.w,h=+this.map.h;
 let F=null;
 if(x>=0&&y>=0&&x<w&&y<h&&L1>0){
  const indoor=!!ev.indoor,key=Math.floor(x/SF.square)+':'+Math.floor(y/SF.square)+':'+(indoor?1:0);
  const cache=this._sfCache||(this._sfCache=new Map());
  let G=cache.get(key);
  if(G&&(stale(this,G)||L1>G.L1built)){G=null;SF.stats.rebuilt++;}
  if(G)SF.stats.reused++;
  else G=build(this,key,x,y,indoor,L1,headroomOf(ev.kind));
  if(cache.get(key)!==G){if(cache.has(key))this._sfBytes-=cache.get(key).bytes;this._sfBytes=(this._sfBytes||0)+G.bytes;}
  cache.delete(key);cache.set(key,G);
  while(cache.size>SF.keep&&this._sfBytes>SF.budget||cache.size>1024){const k0=cache.keys().next().value;this._sfBytes-=cache.get(k0).bytes;cache.delete(k0);}
  F={key,x:G.sx,y:G.sy,L1,indoor,G,t:ev.t};
 }
 this._sfLast={ev,F};
 return F;
};
/* The level reaching (x, y), dB. */
P.fieldLevelAt=function(F     ,x     ,y     ,indoors     ){
 SF.stats.asked++;
 const G=F&&F.G,shell=shellLoss();
 if(!G)return -Infinity;
 const dx=x-G.sx,dy=y-G.sy,r=Math.sqrt(dx*dx+dy*dy);
 /* Off the map the field says nothing: the level function, as for the county. */
 if(!(x>=0&&y>=0&&x<+this.map.w&&y<+this.map.h))return this.eventLevelPlain({L1:F.L1,x:G.sx,y:G.sy,indoor:F.indoor},x,y,indoors);
 /* The rooms of one building share it. */
 if(F.indoor&&indoors&&r<15)return S.receivedLevel(F.L1,r,0);
 const L1=F.L1-(F.indoor?shell:0);
 let got=G.near?inGrid(G.near,SF.near.ring,L1,x,y,r):null;
 if(!got&&G.far)got=inGrid(G.far,SF.far.ring,L1,x,y,r);
 /* (Overheard 7.254) Past where the field was worked out to (G.maxP: as far as the infected could wake to it) it has not
    looked: there the level function answers, the straight line with the housing as an average, not the 25 dB over the
    roofs that is for a hearer the field found shut in. A soldier listens 6 dB over a country night (cry.ts), far past
    the infected's reach: told the roofs' level on open ground, he heard a groan no further than 16 m. */
 if(!got&&r>=G.maxP){let Lp=this.soundLevelAt(L1,G.sx,G.sy,x,y);if(indoors)Lp-=shell;return Lp;}
 const over=S.receivedLevel(L1,r,0)-SF.cap.more;
 let L=got&&got.L>over?got.L:over;
 if(indoors)L-=shell;
 return L;
};
/* The next 2 m back toward the source the way its sound came: straight for the corner it came round (or the source in
   sight) when the way there from (x, y) is open, else to the open cell beside nearest the source by the sound's path
   (round the corner, by the street); from inside a building, toward the open ground the sound reached it from. Null
   where the field says nothing. */
function arrivalIn(G     ,ring     ,x     ,y     ){
 const c=G.c,lw=G.lw,li=Math.floor(x/c)-G.i0,lj=Math.floor(y/c)-G.j0;
 if(li<0||lj<0||li>=lw||lj>=G.lh)return null;
 const i=lj*lw+li,g=G.g;
 if(g[i]<Infinity){
  const a=G.ap[i],ax=a===-1?G.sx:(G.i0+a%lw+.5)*c,ay=a===-1?G.sy:(G.j0+((a/lw)|0)+.5)*c;
  if(lineClear(G,x,y,ax,ay,a===-1))return{x:ax,y:ay};
  let best=-1;
  for(let d=0;d<8;d++){const ni=li+DX[d],nj=lj+DY[d];if(ni<0||nj<0||ni>=lw||nj>=G.lh)continue;const m=nj*lw+ni;
   if(G.blk[m]||!(g[m]<Infinity))continue;if(d>=4&&G.blk[lj*lw+ni]&&G.blk[nj*lw+li])continue;
   if(best<0||g[m]<g[best])best=m;}
  if(best>=0&&g[best]<g[i])return{x:(G.i0+best%lw+.5)*c,y:(G.j0+((best/lw)|0)+.5)*c};
  return{x:ax,y:ay};
 }
 const got=inGrid(G,ring,100,x,y,0);
 return got?{x:got.ax,y:got.ay}:null;
}
P.fieldArrival=function(key     ,x     ,y     ){
 const G=this._sfCache&&this._sfCache.get(key);if(!G)return null;
 let to=G.near?arrivalIn(G.near,SF.near.ring,x,y):null;
 if(!to&&G.far)to=arrivalIn(G.far,SF.far.ring,x,y);
 if(!to)return null;
 const dx=to.x-x,dy=to.y-y,d=Math.sqrt(dx*dx+dy*dy);
 if(d<1e-6)return{x,y};
 const k=Math.min(2,d)/d;
 return{x:x+dx*k,y:y+dy*k};
};
/* What the field has done (the tests and the UPDATE). */
P.soundFieldStats=function(){return{...SF.stats,kept:this._sfCache?this._sfCache.size:0};};
})();
