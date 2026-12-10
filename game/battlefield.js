/* GENERATED from src/battlefield.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Battlefield 0.5: deterministic relief, engineering and individual tactical decisions. */
(function(){const {Simulation:S,dist,clamp,segmentBox}=CinderSim,P=S.prototype;
const setup=P.setup,step=P.step,think=P.thinkUnit,move=P.movementFactor,body=P.bodyVolumes,shoot=P.shoot;
const fixtures     ={sandbags:{cost:12,time:12,w:3,d:.7,h:1,material:'sand',hp:220},barricade:{cost:8,time:8,w:3,d:.6,h:1.5,material:'wood',hp:100},hedgehog:{cost:18,time:18,w:2,d:2,h:1.7,material:'steel',hp:300},emplacement:{cost:28,time:24,w:4,d:.8,h:1.1,material:'sand',hp:320},aidpost:{cost:24,time:22,w:2.5,d:2.5,h:2,material:'wood',hp:140}};
S.fixtures=fixtures;
P.setup=function(){setup.call(this);const size=Number(S.settings?.mapSize)||180,fx=size/120,fy=size/120;this.map={w:size,h:Math.round(88*fy)};for(const list of [this.objects,this.units,this.vehicles,this.buildings,this.sectors,this.zones])for(const o of list){o.x*=fx;o.y*=fy;}this.bases=this.bases.map((x     )=>x*fx);for(const r of this.roads)r.points=r.points.map(([x,y]     )=>[x*fx,y*fy]);
 // Keep original compound geometry coherent after moving its center.
 for(const b of this.buildings)for(const o of this.objects.filter((o     )=>o.building===b.id)){o.x=b.x+(o.x-b.x)/fx;o.y=b.y+(o.y-b.y)/fy;}
 this.relief=[];this.sites=[];this.supplies=[150,150];this.engineering={completed:0,cancelled:0};
 for(let i=0;i<12;i++)this.relief.push({x:15+this.random()*(this.map.w-30),y:10+this.random()*(this.map.h-20),r:9+this.random()*16,h:(i%4===0?-1:1)*(1+this.random()*3)});
 this.addMicroTerrain(size);
 for(let i=0;i<Math.round(size/5);i++){const p={x:18+this.random()*(size-36),y:8+this.random()*(this.map.h-16)};if(this.buildings.some((b     )=>Math.abs(p.x-b.x)<b.w/2+10&&Math.abs(p.y-b.y)<b.d/2+10)||this.sectors.some((s     )=>dist(p,s)<10))continue;this.makeBuilding(p.x,p.y,7+this.random()*5,7+this.random()*5,i%2?'brick':'concrete');}
 for(let i=0;i<size/2;i++){const p={x:15+this.random()*(size-30),y:4+this.random()*(this.map.h-8)};if(this.buildings.some((b     )=>Math.abs(p.x-b.x)<b.w/2+2&&Math.abs(p.y-b.y)<b.d/2+2)||this.sectors.some((s     )=>dist(p,s)<7))continue;const type=['boulder','log','sandbags','hedgehog'][i%4],f=type==='boulder'?{w:2,d:1.8,h:1.7,material:'concrete',hp:500}:type==='log'?{w:4,d:.7,h:.55,material:'wood',hp:120}:fixtures[type];const o=this.object(p.x,p.y,f.w,f.d,f.h,f.material,f.hp);o.fixture=type;}
 for(let i=0;i<18;i++)this.zones.push({x:10+this.random()*(size-20),y:5+this.random()*(this.map.h-10),r:3+this.random()*5,type:['grove','rubble','mud','wire'][i%4]});
 // Every force has construction capability regardless of randomized templates.
 for(const team of [0,1]){const squad=this.squads.find((s     )=>s.team===team);const u=this.units.find((u     )=>u.squad===squad.key);u.role=u.weapon='ENGINEER';squad.type='PIONEER';}
 for(const u of this.units){u.stanceOrder='auto';u.brain={mode:'ASSESS',lastRelocate:-30};}this.rebuildSpatial();this.operationLimit=540;
};
/* Indexed loop and an empty-relief early-out. The ** operators are kept verbatim: Math.pow(x,2)
   and x*x can differ by an ULP, and terrain height feeds every eye position and trajectory, so
   swapping them silently forks the simulation. */
P.heightAt=function(x     ,y     ){const relief=this.relief;if(!relief||!relief.length)return 0;
 /* With a few hundred small features the ground is indexed: only the features whose circle
    reaches this cell are summed. Same formula, same features. */
 if(relief.length>24){const R=this.reliefIndex(),gx=Math.floor(x/RC),gy=Math.floor(y/RC);
  if(gx<0||gy<0||gx>=R.w||gy>=R.h)return 0;
  /* A baked relief, or a made road's bed (below: the road beds): read from the bake or the bed. */
  const c=gy*R.w+gx;
  if(R.over!==null){const t=R.over[c];if(t>=0)return bedHeight(R,t,c,gx,gy,x,y);}
  if(R.bake!==null)return bakedAt(R.bake,c,x,y);
  const list=R.g[gy*R.w+gx];if(!list)return 0;let h=0;
  for(let i=0;i<list.length;i++){const p=list[i];const q=((x-p.x)**2+(y-p.y)**2)/(p.r*p.r);if(q<1)h+=p.h*(1-q)**2;}return h;}
 let h=0;for(let i=0;i<relief.length;i++){const p=relief[i];const q=((x-p.x)**2+(y-p.y)**2)/(p.r*p.r);if(q<1)h+=p.h*(1-q)**2;}return h;};
/* ---- the small ground ----------------------------------------------------------------------------

   The relief used to be a dozen broad rises and hollows, twenty metres across. That is the ground
   you see from a map; it is not the ground a man lies down on. Real ground is folded every few
   metres — a drainage ditch, a plough furrow, a hummock, a hollow where a tree came down — and a
   man who goes flat under fire is looking for exactly that: half a metre of dead ground between
   his back and the man shooting at him. None of it stops a man standing up. All of it can save a
   man lying down, and whether it does comes out of the same ray the round flies along. */
const RC=8;
P.addMicroTerrain=function(size     ){
 /* Whether a point is on a building's floor goes to the bucket index the generators use (district-gen.js, Engine
    6.0) when it is loaded: the same test on the buildings near the point, so the same answer and the same draws.
    With the dozen buildings a battle has at this point it saves nothing worth measuring (well under a millisecond
    at 2 km); it keeps the cost flat for ground that has a town on it first. */
 const bIx=S.boxIndex?S.boxIndex((b     ,e     )=>{e[0]=b.x-b.w/2;e[1]=b.y-b.d/2;e[2]=b.x+b.w/2;e[3]=b.y+b.d/2;}):null;
 const w=this.map.w,h=this.map.h,n=Math.round(size*.9),inBuilding=(p     )=>{const B=this.buildings||[],test=(b     )=>Math.abs(p.x-b.x)<b.w/2+1&&Math.abs(p.y-b.y)<b.d/2+1;
  return bIx?bIx.any(B,p.x-1.5,p.y-1.5,p.x+1.5,p.y+1.5,test):B.some(test);};
 for(let i=0;i<n;i++){const p={x:4+this.random()*(w-8),y:4+this.random()*(h-8)};if(inBuilding(p))continue;
  this.relief.push({x:p.x,y:p.y,r:2.4+this.random()*2.8,h:-(.45+this.random()*.5),micro:'hollow'});}
 for(let i=0;i<Math.round(n*.5);i++){const p={x:4+this.random()*(w-8),y:4+this.random()*(h-8)};if(inBuilding(p))continue;
  this.relief.push({x:p.x,y:p.y,r:1.8+this.random()*2.4,h:.35+this.random()*.45,micro:'hummock'});}
 /* Ditches: a line of dips close enough together to be one cut in the ground.
    Lie of the land: a ditch is dug where water has to be led away (lie.ts lays them from the fall, beside the roads and
    along the fields' edges), not at a random angle in a random place. These are still laid while the map is made, as
    chance lines, because what is placed after them reads the ground they make (a house goes only where the ground is
    flat enough): so every town is where it was. lie.ts lifts them out when it lays the ground from its causes. */
 for(let i=0;i<Math.round(size/14);i++){
  const x0=10+this.random()*(w-20),y0=10+this.random()*(h-20),a=this.random()*Math.PI,len=10+this.random()*26;
  for(let s=0;s<len;s+=1.9){const p={x:x0+CinderDMath.cos(a)*s,y:y0+CinderDMath.sin(a)*s};if(p.x<3||p.y<3||p.x>w-3||p.y>h-3||inBuilding(p))continue;
   this.relief.push({x:p.x,y:p.y,r:1.9,h:-.75,micro:'chance'});}
 }
 this._reliefIdx=null;
};
P.reliefIndex=function(){
 const relief=this.relief,R=this._reliefIdx;
 /* With the road beds on, the index is also the roads' (below): a road laid since it was made is a road to grade. The
    list's length is looked at here; whether it is still the battle's list, once a step (P.step, below), as the battle's
    own fields cost more to look up than the list's (and every place that lays a new list lays relief with it). */
 if(R&&R.src===relief&&R.n===relief.length&&R.mw===this.map.w&&(!RB.on||R.rd===null||R.rd.length===R.rl))return R;
 const w=Math.ceil(this.map.w/RC)+2,h=Math.ceil(this.map.h/RC)+2;
 /* (Room to set up) A relief that has only grown since its index was made, by appending to the same list (nothing edited
    in place: _reliefVer; the map, the roads and their bridges as they were; the bake as it was), has its index grown by
    what was added (growIndex), not made again from nothing: the same lists, so the same answers to the bit. */
 if(GROW.on&&R&&R.src===relief&&relief.length>R.n&&R.ver===this._reliefVer&&R.mw===this.map.w&&R.w===w&&R.h===h&&
  R.rd===(this.roads||null)&&R.rl===(this.roads?this.roads.length:0)&&R.nb===(RB.on?bridgeCount(this):0)&&
  (R.bake===null?!this._groundBake:R.bake.B===this._groundBake)){GROW.grown++;const G=growIndex(this,R);LAST_INDEX.set(this,G);return this._reliefIdx=G;}
 GROW.made++;
 /* (Clear air 7.174) Only what is laid over the relief changed (roads, bridges, pads: the index cleared for them, or the
    roads grown), not the relief (the same list, as long, at the same version, on the same map, under the same bake):
    its features' cells and the bake's view are what they were, so they are the last index's, and only the beds are laid
    again. Setting up the 172's field cleared the index for the bridges and twice for the pads and made it again from
    nothing each time, a second each (the cells and the view, then the beds). `kept` counts each. */
 const L=LAST_INDEX.get(this),keep=GROW.on&&!!L&&L.src===relief&&L.n===relief.length&&L.ver===this._reliefVer&&L.mw===this.map.w&&L.w===w&&L.h===h&&
  (L.bake===null?!this._groundBake:L.bake.B===this._groundBake);
 let g;
 if(keep){g=L.g;GROW.kept++;}
 else{g=new Array(w*h);
  for(const p of relief)for(let gx=Math.max(0,Math.floor((p.x-p.r)/RC));gx<=Math.min(w-1,Math.floor((p.x+p.r)/RC));gx++)
   for(let gy=Math.max(0,Math.floor((p.y-p.r)/RC));gy<=Math.min(h-1,Math.floor((p.y+p.r)/RC));gy++)(g[gy*w+gx]??=[]).push(p);}
 const out     ={src:relief,n:relief.length,ver:this._reliefVer,mw:this.map.w,w,h,g,bake:null,bed:null,over:null,rd:this.roads||null,rl:this.roads?this.roads.length:0,nb:RB.on?bridgeCount(this):0};
 /* A map that asked for its relief baked (below) has the bake read from here while it still holds for this list. */
 const B=this._groundBake;if(B)out.bake=keep?L.bake:bakeView(this,B,out);
 /* The made roads' beds over it (below), read from here as the bake is. */
 if(RB.on){const D=roadBedFor(this,out);if(D!==null)out.bed=bedView(D,out);}
 /* heightAt reads either through overAt (below), and the plain sum where there is neither. */
 out.over=out.bed!==null?out.bed.B.cell:null;
 LAST_INDEX.set(this,out);
 return this._reliefIdx=out;
};
/* (Zoom true 7.278) Where the battle's ground ends: an indexed relief is read on its cells, which run a cell or two past
   the map's far edges (2016 m on a 2 km map), and past them heightAt is level at 0. For whoever follows a line over the
   ground and wants groundHit's quick way, which takes a line wholly on those cells (the screen's line of sight,
   battlefield-ui.ts unproject). null for a relief of a few features, summed wherever it is asked. */
P.groundExtent=function(){
 const relief=this.relief;if(!relief||relief.length<=24)return null;
 const R=this.reliefIndex();return{x0:0,y0:0,x1:R.w*RC,y1:R.h*RC};
};
/* (Clear air 7.174) the last index each battle made or grew, whose cells and bake's view a new one may take (above) */
const LAST_INDEX=new WeakMap();
/* (Room to set up) Setting up a battle on a world's ground, the Lie of the land (lie.ts) digs its drains into the relief
   one at a time and asks a height after each (where the water goes next), and each height after a change made the whole
   index again: every feature filed into every 8 m cell it reaches (the world's own bumps, 90 m across, some 530 cells
   each, 28,000 of them on 5 km) and the bake's view packed again over the whole map: 51 times on 5 km, 39 s of a minute's
   setting up. Grown instead: the old index's list of cells is copied, and only the cells the new features reach have
   their own lists copied and the new features appended, in the order they were added; a fresh index lists each cell's
   features in the relief's order too, so each list, and so every sum over a cell, is the same one, added up in the same
   order. The bake's view is grown the same way (growView). `on` false makes every index from nothing, as before; `grown`
   and `made` count each. */
const GROW=S.reliefGrowModel||(S.reliefGrowModel={on:true,grown:0,made:0,kept:0});
function growIndex(sim     ,R     ){
 const relief=sim.relief,n0=R.n,n=relief.length,w=R.w,h=R.h,g=R.g.slice(),own=new Uint8Array(w*h);
 for(let i=n0;i<n;i++){const p=relief[i];
  for(let gx=Math.max(0,Math.floor((p.x-p.r)/RC));gx<=Math.min(w-1,Math.floor((p.x+p.r)/RC));gx++)
   for(let gy=Math.max(0,Math.floor((p.y-p.r)/RC));gy<=Math.min(h-1,Math.floor((p.y+p.r)/RC));gy++){const c=gy*w+gx;
    if(own[c]===0){own[c]=1;g[c]=g[c]?g[c].slice():[];}g[c].push(p);}}
 const out     ={src:relief,n,ver:sim._reliefVer,mw:sim.map.w,w,h,g,bake:null,bed:null,over:null,rd:R.rd,rl:R.rl,nb:R.nb};
 if(R.bake!==null)out.bake=growView(sim,R.bake,out,n0);
 if(RB.on){const D=roadBedFor(sim,out);if(D!==null)out.bed=bedView(D,out);}
 out.over=out.bed!==null?out.bed.B.cell:null;
 return out;
}
/* The features whose circle comes within `radius` of a point. Pristan 7.10: on a baked relief (below) the features
   baked are not among them. They are how a map laid its land (Pristan's lattice of hollows six metres deep adds back to
   flat terraces), not hollows or hummocks a man can use, and the cover search (ai-section.js) took every one within
   reach for a hollow to lie in at its centre: on a quay as flat as a table. */
/* The chassis (wave 3): nor are the hollows and hummocks a made road was graded over (the road beds, below): a hollow
   filled under a road is not one to lie in. */
P.reliefNear=function(p     ,radius     ){
 const relief=this.relief||[];if(relief.length<=24)return relief.filter((r     )=>dist(r,p)<radius+r.r);
 const R=this.reliefIndex(),out=[],seen=new Set(),rest=R.bake!==null?R.bake.rest:null,gone=R.bed!==null?R.bed.B.gone:null;
 for(let gx=Math.max(0,Math.floor((p.x-radius)/RC));gx<=Math.min(R.w-1,Math.floor((p.x+radius)/RC));gx++)
  for(let gy=Math.max(0,Math.floor((p.y-radius)/RC));gy<=Math.min(R.h-1,Math.floor((p.y+radius)/RC));gy++){
   const list=R.g[gy*R.w+gx];if(!list)continue;for(const r of list)if(!seen.has(r)&&dist(r,p)<radius+r.r){seen.add(r);if((rest===null||rest.has(r))&&(gone===null||!gone.has(r)))out.push(r);}}
 return out;
};
/* Only the geometry is needed downstream (segmentBox reads x/y/z/w/d/h), and static cover
   never moves, so cache the lifted box on the object instead of spreading a fresh copy on
   every candidate of every ray. */
/* Whether o's kept box is still its box: what worldBox hands back without working it out again. THE ONE RULE for it
   (Engine 6.0). sim-fastpath.js holds two copies written out (kept, keptHull: each learns its own few shapes of
   object, which a shared one would not) and trusts them to say a box's kept edges are still right; a field added
   here must be added there, and test-engine-60-sight.cjs fails until it is. The ground under a structure is read
   when its box is made and not again: ground changed under a standing structure is not followed (it never has been).
   Footing 6.0.1: the box keeps the height it was made from (sh). A seated box (seat.js) is not o.h tall (its footing
   goes below the ground), so the rule compares the source; for a box made here sh is h, and nothing changes. */
/* (Boxes that turn 7.65) and its yaw: a structure turned in place is boxed again */
/* (As it stands 7.97) A hull on the chassis is boxed along its heading. Its length w lies along where it points, as the
   chassis, the seats and the drawing have it, and its box had lain along the map's x whatever that was: a Basilisk
   turned 2.3 rad stood in a box that reached 2 m beyond its side and fell 2 m short of its nose, rounds met that box
   in the air beside it, and the plate's angle was read from the box's face and not the hull's. Its yaw is now its
   heading, read where it is boxed (o.angle; a structure keeps its own o.yaw), and the box's hv says which rule it was
   made by, so a structure's kept box is checked as before without asking it for a hull. S.boxYaw is the rule (seat.js,
   sim-fastpath.js and the sight workers' copy ask it); S.inHullXY whether a point is within a hull's footprint, turned
   with it (an eye inside its own hull is not hidden by it: mounts.js, sim-fastpath.js). S.turnedHullModel off: square
   to the map, as before. */
const TH=S.turnedHullModel||(S.turnedHullModel={on:true});
const boxYaw=(o     )=>TH.on&&o._ch?(o.angle||0):o.yaw;
S.boxYaw=boxYaw;
S.inHullXY=function(o     ,x     ,y     ){
 if(TH.on&&o._ch&&o.angle){const c=CinderDMath.cos(o.angle),s=CinderDMath.sin(o.angle),dx=x-o.x,dy=y-o.y;return Math.abs(dx*c+dy*s)<=o.w/2&&Math.abs(-dx*s+dy*c)<=o.d/2;}
 return Math.abs(x-o.x)<=o.w/2&&Math.abs(y-o.y)<=o.d/2;};
const boxKept=(o     )=>{const c=o._wb;return c!==undefined&&c.sx===o.x&&c.sy===o.y&&c.sz===o.z&&c.w===o.w&&c.d===o.d&&c.sh===o.h&&c.parts===o.parts&&c.yaw===(c.hv===1?boxYaw(o):o.yaw);};
S.worldBoxKept=boxKept;
/* A structure's x, y, z, w, d or h changed: rebuildSpatial before the next line is asked (operations.js, THE RULE). */
/* (The logbook 7.95) A hull on the chassis is boxed where it stands. chassis.ts writes its v.z as the world's height of its
   datum, the bottom of its box, and the box added the ground's height to it again, so a vehicle standing h m up was boxed
   h m above itself and a round at its hull passed under the box: on the motorway's ground, 55 m up, a Kestrel's 30 mm
   went through a Basilisk 110 m off seven times in seven and struck nothing. S.hitPlaceModel (armor.js reads it too: the
   band and the side) off: as before. */
const HB=S.hitPlaceModel||(S.hitPlaceModel={on:true});
P.worldBox=function(o     ){
 if(boxKept(o))return o._wb;
 const hv=o.vehicle||o.transport?1:0,yaw=hv===1?boxYaw(o):o.yaw;
 const box={x:o.x,y:o.y,z:(o.z||0)+(HB.on&&o._ch?0:this.heightAt(o.x,o.y)),w:o.w,d:o.d,h:o.h,sx:o.x,sy:o.y,sz:o.z,sh:o.h,yaw,yc:yaw?CinderDMath.cos(yaw):1,ys:yaw?CinderDMath.sin(yaw):0,hv,parts:o.parts};   // (Clean edges) a thing of parts is met by its parts (sim.ts segmentParts)
 try{o._wb=box;}catch(e){}
 return box;};
/* (Eye level 7.98) What a thing's own z is counted up from. A man's z and a structure's are heights over the ground, so
   the ground under it; a hull on the chassis has the world's height of its datum in its z already (the box above), so
   nothing. The eye that looks through the leaves, the grass and the corn (trees.js foliageSee, sward.js swardSee,
   stands.js), and the hull that eye is turned on, had added the ground to a hull's z again: on ground 30 m up its eye was
   30 m over its roof, and it saw over any crop. They ask this. S.hullEyeModel off: the ground, as before. */
const HE=S.hullEyeModel||(S.hullEyeModel={on:true});
P.zBase=function(o     ){return HE.on===true&&o._ch?0:this.heightAt?this.heightAt(o.x,o.y):0;};
/* Terrain intersection. A relief feature can only raise the ground under this segment if
   the segment passes inside its radius, so gather that handful first: the sampling loop then
   evaluates 0-2 features instead of all of them, and a segment that enters none is solved
   analytically against flat ground. Excluded features contribute exactly zero everywhere on
   the segment, so the result is identical to sampling the full relief set. */
/* The most the relief can raise the ground anywhere in each 4 m cell: the sum of the heights of the
   rises whose circle (plus half a metre) reaches the cell. Hollows only ever lower it. Rebuilt whenever
   the relief is, the same way the feature index is. */
const MC=4;
/* The chassis (wave 3): a road bed (below) can raise the ground over what the rises do (a hollow filled to the level
   of the road either side of it), never by more than the highest its bed is in the cell; so that is added. */
P.reliefMaxIndex=function(){
 const relief=this.relief,R=this._reliefMax,V=RB.on&&relief.length>24?this.reliefIndex().bed:null;
 if(R&&R.src===relief&&R.n===relief.length&&R.mw===this.map.w&&R.mh===this.map.h&&R.bed===V)return R;
 const w=Math.ceil(this.map.w/MC)+2,h=Math.ceil(this.map.h/MC)+2,g=new Float64Array(w*h);
 for(const p of relief){if(!(p.h>0))continue;const r=p.r+.5;
  for(let gx=Math.max(0,Math.floor((p.x-r)/MC));gx<=Math.min(w-1,Math.floor((p.x+r)/MC));gx++)
   for(let gy=Math.max(0,Math.floor((p.y-r)/MC));gy<=Math.min(h-1,Math.floor((p.y+r)/MC));gy++)g[gy*w+gx]+=p.h;}
 if(V!==null)bedBounds(V,g,w,h,keptRises(relief,w,h));
 return this._reliefMax={src:relief,n:relief.length,mw:this.map.w,mh:this.map.h,w,h,g,bed:V};
};
/* The terrain probe as it was written: kept as the reference the one below is checked against
   (test-render-physics.cjs, test-engine-60-sight.cjs). An oracle for exact editions: an intended change to how the
   ground meets a line is made in both, or the reference and its tests are retired together. */
P.groundHitReference=function(a     ,b     ,cap     ){
 const relief=this.relief,dz=b.z-a.z;
 const capped=cap!==undefined&&cap!==null;
 /* Flat ground: the crossing is solvable in closed form, but the sampled search below is
    reproduced exactly - same sample grid, same eight bisections - so that this fast path
    returns the identical t the original loop did. An "exact" answer here would be a
    different answer, and would silently fork every trajectory that touches the ground. */
 const flat=()=>{
  if(a.z>0&&b.z>0)return null;
  const n=Math.max(1,Math.ceil(dist(a,b)/.4));
  let i=a.z<=0?0:Math.max(0,Math.ceil((a.z/(a.z-b.z))*n)-1);
  while(i<=n&&!(a.z+dz*(i/n)<=0))i++;
  if(i>n)return null;
  if(capped&&(i-1)/n>=cap)return null;
  let lo=(i-1)/n,hi=i/n;
  if(i===0)lo=hi=0;
  for(let j=0;j<8;j++){const m=(lo+hi)/2;if(a.z+dz*m<=0)hi=m;else lo=m;}
  return{t:hi};};
 if(!relief||!relief.length)return flat();
 const dx=b.x-a.x,dy=b.y-a.y,len2=dx*dx+dy*dy;
 const near=this._reliefNear||(this._reliefNear=[]);near.length=0;
 let ceiling=0;
 const consider=(p     )=>{
  const t=len2?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/len2)):0;
  const ex=a.x+dx*t-p.x,ey=a.y+dy*t-p.y;
  if(ex*ex+ey*ey<p.r*p.r){near.push(p);if(p.h>0)ceiling+=p.h;}};
 /* The chassis (wave 3): a line that crosses a road bed's cell meets the bed there (the road beds, below). */
 let V=null,R=null,btop=-Infinity;
 if(relief.length>24){
  /* Walk the cells the line crosses and take only the features registered in them. */
  R=this.reliefIndex();const stamp=this._rStamp=(this._rStamp||0)+1,BC=R.bed!==null?R.bed.B.cell:null;
  let gx=Math.floor(a.x/RC),gy=Math.floor(a.y/RC);const ex_=Math.floor(b.x/RC),ey_=Math.floor(b.y/RC);
  const sx=dx>0?1:dx<0?-1:0,sy=dy>0?1:dy<0?-1:0;
  const tdx=dx!==0?Math.abs(RC/dx):Infinity,tdy=dy!==0?Math.abs(RC/dy):Infinity;
  let tmx=dx!==0?((gx+(sx>0?1:0))*RC-a.x)/dx:Infinity,tmy=dy!==0?((gy+(sy>0?1:0))*RC-a.y)/dy:Infinity;
  for(let guard=0;guard<2048;guard++){
   if(gx>=0&&gy>=0&&gx<R.w&&gy<R.h){const list=R.g[gy*R.w+gx];if(list)for(const p of list)if(p._rs!==stamp){p._rs=stamp;consider(p);}
    if(BC!==null&&BC[gy*R.w+gx]>=0){V=R.bed;const tt=R.bed.B.ttop[BC[gy*R.w+gx]];if(tt>btop)btop=tt;}}
   if(gx===ex_&&gy===ey_)break;
   if(tmx<tmy){if(tmx>1)break;gx+=sx;tmx+=tdx;}else{if(tmy>1)break;gy+=sy;tmy+=tdy;}
  }
 }else for(let i=0;i<relief.length;i++)consider(relief[i]);
 if(!near.length&&V===null)return flat();
 if(V!==null)ceiling+=Math.max(0,btop);
 if(a.z>ceiling&&b.z>ceiling)return null;          // the whole segment clears every rise
 const at=V===null?(x     ,y     )=>{let h=0;for(let i=0;i<near.length;i++){const p=near[i];const q=((x-p.x)**2+(y-p.y)**2)/(p.r*p.r);if(q<1)h+=p.h*(1-q)**2;}return h;}
  :(x     ,y     )=>{let h=0,hk=0;for(let i=0;i<near.length;i++){const p=near[i];const q=((x-p.x)**2+(y-p.y)**2)/(p.r*p.r);if(q<1){const v=p.h*(1-q)**2;h+=v;if(KEEP[p.micro]===1)hk+=v;}}return bedOver(R,V,x,y,h,hk);};
 const n=Math.max(1,Math.ceil(dist(a,b)/.4));let previous=0;
 for(let i=0;i<=n;i++){const t=i/n,x=a.x+dx*t,y=a.y+dy*t,z=a.z+dz*t;
  if(capped&&previous>=cap)return null;
  if(z<=at(x,y)){let lo=previous,hi=t;
   for(let j=0;j<8;j++){const m=(lo+hi)/2;if(a.z+dz*m<=at(a.x+dx*m,a.y+dy*m))hi=m;else lo=m;}
   return{t:hi};}
  previous=t;}
 return null;};
/* The same probe, asking fewer questions. A clear sight line across a district was sampled every
   0.4 m along its whole length, summing every hummock near it at every sample: about a sixth of the
   simulation's time. But a feature can only raise the ground inside its own circle, and never above
   its own height, so on each stretch of the line the ground is bounded by the heights of the features
   whose circles cover it — and a sample whose line height is above that bound cannot be a hit. Only the
   samples that could be are tested, with the original test, on the original sample grid, in order;
   the first hit, the cap and the bisection are the original's. The stretches are widened past each
   rim, so rounding can only ever add a sample to be tested, never drop one. */
/* Engine 6.0 — the same probe on numbers. A clear sight line across a woodland skirmish cost 8-15 microseconds,
   half the cost of all the battle's sight lines put together once the walls were quick (sim-fastpath.js): about
   forty features looked at for each 330 m line, each through a small function made afresh for every line and a stamp
   written on the feature itself, then fifty 4 m cells marched, and at every sample still in question a dozen
   features summed although only one or two reach any one cell. Now the relief is copied, whenever the feature
   index is rebuilt, into numbers (each feature's x, y, r, h and r*r, and the index's cells as runs of feature
   numbers), and the march passes over a whole 16 m block at once where the line is above the most the ground rises
   anywhere in it (the highest of its sixteen cells' bounds). In a cell still in question only the features whose
   circle comes within half a metre of the cell are summed, in the line's own order: one that does not has q of at
   least 1 at every sample in the cell, so it adds nothing, and the sum is the same sum to the last bit. Their own
   heights bound the ground in the cell as the coarse grid's do, only more closely, and the samples' heights run
   from zi to zl in order, so a cell whose samples are all above that bound is passed over as a whole. Which samples
   are passed over never changes which one is the first below the ground, nor where the eight halvings end.
   THE RULE for the relief: a feature is never changed where it lies without saying so. heightAt reads the features
   themselves, and this copy of their numbers is kept while the list, its length, the feature index, the bounds
   (_reliefMax) and `_reliefVer` are what they were: a crater deepened in place and nothing reset would put men on the
   new ground and lines and rounds over the old. So whatever edits a feature in place adds one to this._reliefVer and
   sets this._reliefIdx and this._reliefMax to null (seaborne.js resets the last two when it adds features); the
   sight workers send the ground again on the same count (sight-workers.js). Nothing edits one in place today: every
   change so far adds features or a new list (Engine 6.0 review). */
const MB=4;
P.reliefPacked=function(){
 const relief=this.relief,n=relief.length,R=n>24?this.reliefIndex():null,K=this._reliefPack;
 if(K&&K.src===relief&&K.n===n&&K.idx===R&&K.max===this._reliefMax&&K.ver===this._reliefVer)return K;
 const f=new Float64Array(n*5),place=new Map();
 for(let i=0;i<n;i++){const p=relief[i],j=i*5;f[j]=p.x;f[j+1]=p.y;f[j+2]=p.r;f[j+3]=p.h;f[j+4]=p.r*p.r;place.set(p,i);}
 let cs=null,ci=null;
 if(R){const NC=R.w*R.h;cs=new Int32Array(NC+1);let tot=0;
  for(let c=0;c<NC;c++){cs[c]=tot;const l=R.g[c];if(l)tot+=l.length;}cs[NC]=tot;
  ci=new Int32Array(tot);for(let c=0,m=0;c<NC;c++){const l=R.g[c];if(l)for(let k=0;k<l.length;k++)ci[m++]=place.get(l[k]);}}
 /* With a road bed: which features the bed keeps (the road beds, below), one to a feature. */
 let kp=null;if(R&&R.bed!==null){kp=new Uint8Array(n);for(let i=0;i<n;i++)if(KEEP[relief[i].micro]===1)kp[i]=1;}
 return this._reliefPack={src:relief,n,idx:R,max:this._reliefMax,ver:this._reliefVer,f,cs,ci,st:new Int32Array(n),stamp:0,near:new Int32Array(n),sub:new Int32Array(n),kp};
};
/* The 16 m blocks: the highest bound of the 4 m cells in each. */
function blocks(M     ){
 if(M.g2)return M;
 const w2=Math.ceil(M.w/MB),h2=Math.ceil(M.h/MB),g2=new Float64Array(w2*h2);
 for(let gy=0;gy<M.h;gy++)for(let gx=0;gx<M.w;gx++){const v=M.g[gy*M.w+gx],k=((gy/MB)|0)*w2+((gx/MB)|0);if(v>g2[k])g2[k]=v;}
 M.w2=w2;M.h2=h2;M.g2=g2;return M;
}
/* The ground under (x, y) from the features near the line, summed in their order (battlefield.js's at). */
function groundAt(F     ,list     ,nl     ,x     ,y     ){let h=0;for(let k=0;k<nl;k++){const j=list[k]*5;const q=((x-F[j])**2+(y-F[j+1])**2)/F[j+4];if(q<1)h+=F[j+3]*(1-q)**2;}return h;}
/* The same with a road bed (the road beds, below): the same sum, its kept part (kp: the features the bed keeps) beside
   it, and the bed over both where (x, y) is in one of its cells. `base` is what the ground has under the features (a
   bake's raster: 0 without one); it is never kept. */
function groundAtBed(F     ,kp     ,list     ,nl     ,x     ,y     ,R     ,V     ,base     ){let h=0,hk=0;
 for(let k=0;k<nl;k++){const i=list[k],j=i*5;const q=((x-F[j])**2+(y-F[j+1])**2)/F[j+4];if(q<1){const v=F[j+3]*(1-q)**2;h+=v;if(kp[i]===1)hk+=v;}}
 return bedOver(R,V,x,y,base===0?h:base+h,hk);}
/* Flat ground, exactly as the reference solves it. */
function flatHit(a     ,b     ,dz     ,capped     ,cap     ){
 if(a.z>0&&b.z>0)return null;
 const n=Math.max(1,Math.ceil(dist(a,b)/.4));
 let i=a.z<=0?0:Math.max(0,Math.ceil((a.z/(a.z-b.z))*n)-1);
 while(i<=n&&!(a.z+dz*(i/n)<=0))i++;
 if(i>n)return null;
 if(capped&&(i-1)/n>=cap)return null;
 let lo=(i-1)/n,hi=i/n;
 if(i===0)lo=hi=0;
 for(let j=0;j<8;j++){const m=(lo+hi)/2;if(a.z+dz*m<=0)hi=m;else lo=m;}
 return{t:hi};
}
P.groundHit=function(a     ,b     ,cap     ){
 const relief=this.relief;
 if(!relief||!relief.length)return this.groundHitReference(a,b,cap);
 const dz=b.z-a.z,capped=cap!==undefined&&cap!==null;
 const dx=b.x-a.x,dy=b.y-a.y,len2=dx*dx+dy*dy;
 const K=this.reliefPacked(),F=K.f,near=K.near;
 if(K.idx!==null&&K.idx.bake!==null){const R=K.idx,X=R.w*RC,Y=R.h*RC;
  if(a.x>=0&&a.y>=0&&b.x>=0&&b.y>=0&&a.x<X&&b.x<X&&a.y<Y&&b.y<Y)return bakedHit(R.bake,R,a,b,cap);}
 let nn=0,ceiling=0;
 /* The chassis (wave 3): a line that crosses a road bed's cell meets the bed there (V: the road beds, below). */
 let V=null,btop=-Infinity;const RI=K.idx;
 if(relief.length>24){
  const R=K.idx,cs=K.cs,ci=K.ci,st=K.st,BCL=R.bed!==null?R.bed.B.cell:null;
  if(K.stamp>=0x7ffffff0){st.fill(0);K.stamp=0;}
  const stamp=++K.stamp;
  let gx=Math.floor(a.x/RC),gy=Math.floor(a.y/RC);const ex_=Math.floor(b.x/RC),ey_=Math.floor(b.y/RC);
  const sx=dx>0?1:dx<0?-1:0,sy=dy>0?1:dy<0?-1:0;
  const tdx=dx!==0?Math.abs(RC/dx):Infinity,tdy=dy!==0?Math.abs(RC/dy):Infinity;
  let tmx=dx!==0?((gx+(sx>0?1:0))*RC-a.x)/dx:Infinity,tmy=dy!==0?((gy+(sy>0?1:0))*RC-a.y)/dy:Infinity;
  /* Two features in three the walk meets are well off the line. One whose distance from the whole line, not just
     the segment, is more than its radius by a part in a thousand million cannot pass the test below, rounding and
     all, so it is left without the division the test costs. */
  const lim=len2*(1+1e-9);
  for(let guard=0;guard<2048;guard++){
   if(gx>=0&&gy>=0&&gx<R.w&&gy<R.h){const c=gy*R.w+gx;
    if(BCL!==null&&BCL[c]>=0){V=R.bed;const tt=R.bed.B.ttop[BCL[c]];if(tt>btop)btop=tt;}
    for(let m=cs[c],e=cs[c+1];m<e;m++){const i=ci[m];if(st[i]!==stamp){st[i]=stamp;
     const j=i*5,px=F[j],py=F[j+1],cx=(px-a.x)*dy-(py-a.y)*dx;
     if(cx*cx>F[j+4]*lim)continue;
     const t=len2?Math.max(0,Math.min(1,((px-a.x)*dx+(py-a.y)*dy)/len2)):0;
     const ex=a.x+dx*t-px,ey=a.y+dy*t-py;
     if(ex*ex+ey*ey<F[j+4]){near[nn++]=i;if(F[j+3]>0)ceiling+=F[j+3];}}}}
   if(gx===ex_&&gy===ey_)break;
   if(tmx<tmy){if(tmx>1)break;gx+=sx;tmx+=tdx;}else{if(tmy>1)break;gy+=sy;tmy+=tdy;}
  }
 }else for(let i=0;i<relief.length;i++){
  const j=i*5,px=F[j],py=F[j+1];
  const t=len2?Math.max(0,Math.min(1,((px-a.x)*dx+(py-a.y)*dy)/len2)):0;
  const ex=a.x+dx*t-px,ey=a.y+dy*t-py;
  if(ex*ex+ey*ey<F[j+4]){near[nn++]=i;if(F[j+3]>0)ceiling+=F[j+3];}}
 /* (soak fix) the ground over a bed is no higher than the country's rises or the profile's highest in the bed tiles the line
    crosses with the kept rises on it (bedMix: the shoulders lie between the country and the profile), so the line's own
    tiles bound it: with the map's highest profile (maxTop) every line over a bed was marched where it cleared it all, and
    one under a profile lower than nought could be passed as clear */
 if(V!==null)return bedHit(this,K,RI,V,a,b,cap,nn,ceiling+Math.max(0,btop),btop);
 if(!nn)return flatHit(a,b,dz,capped,cap);
 if(a.z>ceiling&&b.z>ceiling)return null;
 const n=Math.max(1,Math.ceil(dist(a,b)/.4));
 /* March the line through the coarse cells: a run of samples inside one cell whose line height is
    above the most the ground can rise anywhere in that cell cannot contain a hit, and is passed over
    whole. Everywhere else each sample gets the reference's own test. */
 const M=blocks(this.reliefMaxIndex()),MW=M.w,MH=M.h,G=M.g,W2=M.w2,G2=M.g2,BC=MB*MC,sub=K.sub;
 let previous=0,hit=-1,i=0,open=-1;
 while(i<=n){
  if(capped&&previous>=cap)return null;
  const t=i/n,x=a.x+dx*t,y=a.y+dy*t;
  const gx=Math.floor(x/MC),gy=Math.floor(y/MC);
  if(gx>=0&&gy>=0&&gx<MW&&gy<MH){
   const zi=a.z+dz*t;
   /* The whole 16 m block, unless it has already been found to want a closer look. */
   if(i>open){
    const bx=(gx/MB)|0,by=(gy/MB)|0;
    let tx=Infinity,ty=Infinity;
    if(dx>0)tx=((bx+1)*BC-a.x)/dx;else if(dx<0)tx=(bx*BC-a.x)/dx;
    if(dy>0)ty=((by+1)*BC-a.y)/dy;else if(dy<0)ty=(by*BC-a.y)/dy;
    const bLast=Math.min(n,Math.max(i,Math.floor(Math.min(tx,ty,1)*n)));
    const top=G2[by*W2+bx],zl=a.z+dz*(bLast/n);
    if(Math.min(zi,zl)>top+1e-6*(1+top)){previous=bLast/n;i=bLast+1;continue;}
    open=bLast;
   }
   /* The last sample still inside this cell. */
   let tx=Infinity,ty=Infinity;
   if(dx>0)tx=((gx+1)*MC-a.x)/dx;else if(dx<0)tx=(gx*MC-a.x)/dx;
   if(dy>0)ty=((gy+1)*MC-a.y)/dy;else if(dy<0)ty=(gy*MC-a.y)/dy;
   const texit=Math.min(tx,ty,1);
   const iLast=Math.min(n,Math.max(i,Math.floor(texit*n)));
   const top=G[gy*MW+gx];
   const zl=a.z+dz*(iLast/n);
   if(Math.min(zi,zl)>top+1e-6*(1+top)){
    previous=iLast/n;i=iLast+1;continue;
   }
   /* The features that reach this cell, and the most they can raise it. */
   const x0=gx*MC-.5,x1=x0+MC+1,y0=gy*MC-.5,y1=y0+MC+1;
   let ns=0,top2=0;
   for(let k=0;k<nn;k++){const j=near[k]*5,px=F[j],py=F[j+1],ex=px<x0?x0-px:px>x1?px-x1:0,ey=py<y0?y0-py:py>y1?py-y1:0;
    if(ex*ex+ey*ey<=F[j+4]*(1+1e-6)){sub[ns++]=near[k];if(F[j+3]>0)top2+=F[j+3];}}
   if(Math.min(zi,zl)>top2+1e-6*(1+top2)){
    previous=iLast/n;i=iLast+1;continue;
   }
   for(;i<=iLast;i++){
    const t=i/n;
    if(capped&&previous>=cap)return null;
    if(a.z+dz*t<=groundAt(F,sub,ns,a.x+dx*t,a.y+dy*t)){hit=i;break;}
    previous=t;
   }
   if(hit>=0)break;
   continue;
  }
  if(a.z+dz*t<=groundAt(F,near,nn,x,y)){hit=i;break;}
  previous=t;i++;
 }
 if(hit<0)return null;
 const t=hit/n;
 let lo=previous,hi=t;
 for(let j=0;j<8;j++){const m=(lo+hi)/2;if(a.z+dz*m<=groundAt(F,near,nn,a.x+dx*m,a.y+dy*m))hi=m;else lo=m;}
 return{t:hi};};
/* Lie of the land: a field's furrows (lie.ts: its lands and dead furrows, its ridges) are this ground's own, so they are
   added here, under every layer laid over it (the trenches' cuts, the beach, the rivers' channels) and under what the
   sight's fast path (sim-fastpath.js) trusts: it answers a line only while groundHit is the one it found as it loaded,
   and a layer of furrows wrapped round the whole chain afterwards sent every line in every battle the slow way (a line
   3.9 to 14.2 microseconds, the same answers). heightAt is the relief's and the furrows' over it; groundHit asks the
   march, and over a ploughed field lie.ts walks the line from where the march says it could first touch them. A battle
   with no ploughed field (`lieFields` null) costs a property read. */
{const reliefHeight=P.heightAt,marchHit=P.groundHit;let FA=null,FH=null;
 const furrowed=function(           x     ,y     ){const h=reliefHeight.call(this,x,y),F=this.lieFields;if(F==null)return h;FA??=S.lieFurrowAt;return FA?h+FA(this,x,y):h;};
 P.heightAt=furrowed;
 P.groundHit=function(a     ,b     ,cap     ){if(this.lieFields==null)return marchHit.call(this,a,b,cap);FH??=S.lieFurrowHit;return FH?FH(this,a,b,cap,marchHit,furrowed):marchHit.call(this,a,b,cap);};}
/* Lie of the land: whether the ground over a rectangle has edges finer than half a metre, for whoever reads it on a
   lattice (seat.js: a footing's lowest ground): a made road's drained bed (its ditch's sides 1 in 1, its bottom 0.3 m
   across) or a ploughed field's furrows (ridges 0.8 m apart). */
P.groundFineIn=function(x0     ,y0     ,x1     ,y1     ){
 const F=this.lieFields;
 if(F!=null)for(let i=0;i<F.length;i++){const f=F[i],b=f.box;if(f.up>0&&x1>b[0]&&x0<b[2]&&y1>b[1]&&y0<b[3])return true;}
 const R=this._reliefIdx,V=R==null?null:R.bed;if(V==null)return false;
 const B=V.B;if(B.drT==null)return false;
 for(let gy=Math.max(0,Math.floor(y0/RC)),gy1=Math.min(R.h-1,Math.floor(y1/RC));gy<=gy1;gy++)
  for(let gx=Math.max(0,Math.floor(x0/RC)),gx1=Math.min(R.w-1,Math.floor(x1/RC));gx<=gx1;gx++){const t=B.cell[gy*R.w+gx];if(t>=0&&B.drT[t]===1)return true;}
 return false;
};
/* ---- the relief baked (Pristan 7.10) ----------------------------------------------------------------------------

   A map may lay its ground as a great many features: Pristan's lower town is a lattice of 4,119 hollows sixteen metres
   apart and 28.64 m across, which add back to the designed terraces. Every height there is then a sum of a dozen of
   them, and a sight line is worse off still: the bounds the march above passes over cells by are the most the RISES can
   raise a cell, and ground that hollows hold twenty-four metres down is under every one of them, so every sample of
   every line is summed (B1 measured a 150 m line at 36 us in the lower town, 1.4 in the upper). Such a map may ask for
   features to be baked (P.reliefBake): their sum worked out once at the nodes of a raster, a metre apart or as the map
   says, and read back by bilinear interpolation. A height is then four numbers, a sample of a line the same, and the
   march passes over each cell whose line is above the highest node round it: bilinear interpolation never goes above
   its nodes, so that bound is exact and close. The features not baked (Pristan's ravine and ramparts, and anything
   added after) are summed on top exactly as before. The answers are the features' own to within what the raster holds,
   which the map measures and says (pristan-ground.js). The sampling of a line is the march's own (every 0.4 m, eight
   halvings), so a line meets the baked ground where it met the features, to within that.

   A bake is put on the battle as _groundBake and read from the relief index (reliefIndex: R.bake) only while the
   relief is the list it was made from, at the same _reliefVer, no shorter, on the same map: THE RULE for the relief
   (above) then says no baked feature has changed. A battle that asks for none is answered by the code above, as before.
   The sight workers are sent the bake with the rest of the ground (sight-workers.js) and read the same raster. */
const BKC=MC;   // the bake's cells for the march's bounds: 4 m, sixteen to a 16 m block (MB), as above
P.reliefBake=function(pick     ,s     ,fn      ){
 const relief=this.relief;if(!relief||relief.length<=24||!(s>0))return null;
 const R=this.reliefIndex(),n0=relief.length,mask=new Uint8Array(n0);
 let xr=0,yr=0,any=false;
 for(let i=0;i<n0;i++){const p=relief[i];if(!pick(p))continue;mask[i]=1;any=true;if(p.x+p.r>xr)xr=p.x+p.r;if(p.y+p.r>yr)yr=p.y+p.r;}
 if(!any)return null;
 /* Over the relief index's grid, which heightAt never looks beyond (0 there), as far as a baked feature reaches. The
    last row and column of nodes are where none reaches any more (0), or the grid's own edge. */
 const GX=R.w*RC,GY=R.h*RC,X1=Math.min(GX,Math.ceil(xr/s)*s),Y1=Math.min(GY,Math.ceil(yr/s)*s);
 const nx=Math.round(X1/s)+1,ny=Math.round(Y1/s)+1,acc=new Float64Array(nx*ny);
 /* (Real mountains) the picked features given as a raster's function (fn: a placed world's fine country, war-battle.ts):
    each node takes its value, not the bumps' sum, which ripples between their centres by some 0.3 % of the height they
    carry: a metre every 10 m on a mountain 350 m over its datum, a hatching all over its slopes */
 if(typeof fn==='function'){for(let j=0;j<ny;j++){const row=j*nx;for(let i=0;i<nx;i++)acc[row+i]=fn(i*s,j*s);}}
 else for(let k=0;k<n0;k++){if(mask[k]!==1)continue;const p=relief[k],r2=p.r*p.r;
  const j0=Math.max(0,Math.ceil((p.y-p.r)/s)),j1=Math.min(ny-1,Math.floor((p.y+p.r)/s));
  for(let j=j0;j<=j1;j++){const ey=(j*s-p.y)**2,row=j*nx;if(!(ey<r2))continue;
   /* the row's chord of the circle, a node wider each side for rounding; the test is the feature's own */
   const w=Math.sqrt(r2-ey),i0=Math.max(0,Math.floor((p.x-w)/s)),i1=Math.min(nx-1,Math.ceil((p.x+w)/s));
   for(let i=i0;i<=i1;i++){const q=((i*s-p.x)**2+ey)/r2;if(q<1)acc[row+i]+=p.h*(1-q)**2;}}}
 /* Single precision: a millionth of a metre at twenty-four metres down, and half the memory (in shared memory where
    there is any, so that the sight workers hold one raster between them, not a copy each). */
 const h=new Float32Array(typeof SharedArrayBuffer!=='undefined'?new SharedArrayBuffer(nx*ny*4):new ArrayBuffer(nx*ny*4));
 h.set(acc);
 /* Each 4 m cell's highest node, with the ring of nodes round the cell's own: a sample a rounding past the cell's edge
    is still under it. Beyond the raster a height is its edge's (bil), so the clipped ring is the whole of it. */
 const TW=R.w*(RC/BKC),TH=R.h*(RC/BKC),ctop=new Float32Array(TW*TH);
 for(let cy=0;cy<TH;cy++){const j1=Math.min(ny-1,Math.ceil((cy+1)*BKC/s)+1),j0=Math.min(j1,Math.max(0,Math.floor(cy*BKC/s)-1));
  for(let cx=0;cx<TW;cx++){const i1=Math.min(nx-1,Math.ceil((cx+1)*BKC/s)+1),i0=Math.min(i1,Math.max(0,Math.floor(cx*BKC/s)-1));
   let m=-Infinity;
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const v=h[j*nx+i];if(v>m)m=v;}
   ctop[cy*TW+cx]=m;}}
 return{src:relief,ver:this._reliefVer,mw:this.map.w,n0,mask,s,inv:1/s,nx,ny,mx:nx-1,my:ny-1,X1,Y1,h,TW,TH,ctop,water:false};
};
/* (Snow) A layer laid on the ground: fn(x, y) metres added at every node of the bake the battle reads (a world's window,
   or Pristan's), or of a bake of the layer alone, a metre apart over the relief index's grid, where it has none: no
   feature is baked into that one, so every feature is summed on it as before. Each 4 m cell's bound is made again from
   the new nodes. The bake is a new one, so the relief index, the road beds and the sight workers take it afresh (their
   keys hold the bake itself). Null where the ground is not indexed (24 features or fewer: heightAt sums those and reads
   no bake). The ground under it is unchanged: what is laid is on top of it. */
P.groundLayer=function(fn     ){
 const relief=this.relief;if(!relief||relief.length<=24)return null;
 const R=this.reliefIndex(),B0=R.bake?R.bake.B:null;
 const s=B0?B0.s:1,GX=R.w*RC,GY=R.h*RC,nx=Math.round(GX/s)+1,ny=Math.round(GY/s)+1;
 const h=new Float32Array(typeof SharedArrayBuffer!=='undefined'?new SharedArrayBuffer(nx*ny*4):new ArrayBuffer(nx*ny*4));
 for(let j=0;j<ny;j++){const y=j*s;for(let i=0;i<nx;i++){const x=i*s;h[j*nx+i]=(B0&&x<B0.X1&&y<B0.Y1?bil(B0,x,y):0)+fn(x,y);}}
 const TW=R.w*(RC/BKC),TH=R.h*(RC/BKC),ctop=new Float32Array(TW*TH);
 for(let cy=0;cy<TH;cy++){const j1=Math.min(ny-1,Math.ceil((cy+1)*BKC/s)+1),j0=Math.min(j1,Math.max(0,Math.floor(cy*BKC/s)-1));
  for(let cx=0;cx<TW;cx++){const i1=Math.min(nx-1,Math.ceil((cx+1)*BKC/s)+1),i0=Math.min(i1,Math.max(0,Math.floor(cx*BKC/s)-1));
   let m=-Infinity;
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const v=h[j*nx+i];if(v>m)m=v;}
   ctop[cy*TW+cx]=m;}}
 const B={src:relief,ver:this._reliefVer,mw:this.map.w,n0:B0?B0.n0:relief.length,mask:B0?B0.mask:new Uint8Array(relief.length),
  s,inv:1/s,nx,ny,mx:nx-1,my:ny-1,X1:GX,Y1:GY,h,TW,TH,ctop,water:B0?B0.water:false};
 this._groundBake=B;this._reliefIdx=null;
 return B;
};
/* The bake as it holds for index R, with what it leaves out made ready: the features not baked (and any added since),
   packed as the march reads them, as runs for each of R's 8 m cells in R's order; each 4 m cell's bound (the raster's
   highest node round it, and the rises left out that come within half a metre of it), and each 16 m block's. Null if
   the bake no longer holds for this relief. */
function bakeView(sim     ,B     ,R     ){
 const relief=sim.relief,n=relief.length;
 if(B.src!==relief||B.ver!==sim._reliefVer||n<B.n0||B.mw!==sim.map.w||R.w*(RC/BKC)!==B.TW||R.h*(RC/BKC)!==B.TH)return null;
 const place=new Map();let nr=0;
 for(let i=0;i<n;i++)if(i>=B.n0||B.mask[i]!==1)place.set(relief[i],nr++);
 const f=new Float64Array(nr*5);
 for(const [p,k] of place){const j=k*5;f[j]=p.x;f[j+1]=p.y;f[j+2]=p.r;f[j+3]=p.h;f[j+4]=p.r*p.r;}
 const NC=R.w*R.h,cs=new Int32Array(NC+1);let tot=0;
 for(let c=0;c<NC;c++){cs[c]=tot;const l=R.g[c];if(l)for(let k=0;k<l.length;k++)if(place.has(l[k]))tot++;}
 cs[NC]=tot;const ci=new Int32Array(tot);
 for(let c=0,m=0;c<NC;c++){const l=R.g[c];if(l)for(let k=0;k<l.length;k++){const v=place.get(l[k]);if(v!==undefined)ci[m++]=v;}}
 const TW=B.TW,TH=B.TH,top=Float64Array.from(B.ctop);
 for(const [p,k] of place){if(!(p.h>0))continue;const r=p.r+.5;
  for(let gx=Math.max(0,Math.floor((p.x-r)/BKC));gx<=Math.min(TW-1,Math.floor((p.x+r)/BKC));gx++)
   for(let gy=Math.max(0,Math.floor((p.y-r)/BKC));gy<=Math.min(TH-1,Math.floor((p.y+r)/BKC));gy++)top[gy*TW+gx]+=p.h;}
 const TW2=Math.ceil(TW/MB),TH2=Math.ceil(TH/MB),top2=new Float64Array(TW2*TH2).fill(-Infinity);
 for(let gy=0;gy<TH;gy++)for(let gx=0;gx<TW;gx++){const v=top[gy*TW+gx],k=((gy/MB)|0)*TW2+((gx/MB)|0);if(v>top2[k])top2[k]=v;}
 return{B,nr,rest:place,f,cs,ci,TW,TH,TW2,top,top2,st:new Int32Array(nr),stamp:0,near:new Int32Array(nr)};
}
/* (Room to set up) The bake's view grown by the features added since view V0 was made for an index of n0 (all of them
   left out of the bake: it was made of the list as it was, and holds no further). The view made from nothing would hold
   the same: its packed features in the relief's order (V0's, then the new); each 8 m cell's run V0's run and then the new
   features that reach the cell, in the order they were added (as the grown index lists them); each 4 m cell's bound V0's
   with the new rises added in that order (V0's own sum went the relief's order, so each bound is the same sum, added up
   in the same order); the 16 m blocks taken again from those. V0's map of the features left out is carried on, the new
   ones added to it (V0 is no longer the index's; what it lists is the same for the features it has). */
function growView(sim     ,V0     ,R     ,n0     ){
 const B=V0.B,relief=sim.relief,n=relief.length;
 if(B.src!==relief||B.ver!==sim._reliefVer||n<B.n0||n0<B.n0||B.mw!==sim.map.w||R.w*(RC/BKC)!==B.TW||R.h*(RC/BKC)!==B.TH)return bakeView(sim,B,R);
 const place=V0.rest,nr0=V0.nr,nr=nr0+(n-n0);
 for(let i=n0,k=nr0;i<n;i++,k++)place.set(relief[i],k);
 const f=new Float64Array(nr*5);f.set(V0.f);
 for(let i=n0,k=nr0;i<n;i++,k++){const p=relief[i],j=k*5;f[j]=p.x;f[j+1]=p.y;f[j+2]=p.r;f[j+3]=p.h;f[j+4]=p.r*p.r;}
 const W=R.w,H=R.h,NC=W*H,add=new Int32Array(NC);
 for(let i=n0;i<n;i++){const p=relief[i];
  for(let gx=Math.max(0,Math.floor((p.x-p.r)/RC));gx<=Math.min(W-1,Math.floor((p.x+p.r)/RC));gx++)
   for(let gy=Math.max(0,Math.floor((p.y-p.r)/RC));gy<=Math.min(H-1,Math.floor((p.y+p.r)/RC));gy++)add[gy*W+gx]++;}
 const cs0=V0.cs,ci0=V0.ci,cs=new Int32Array(NC+1),at=new Int32Array(NC);let tot=0;
 for(let c=0;c<NC;c++){cs[c]=tot;tot+=cs0[c+1]-cs0[c]+add[c];}cs[NC]=tot;
 const ci=new Int32Array(tot);
 for(let c=0;c<NC;c++){let m=cs[c];for(let e=cs0[c],e1=cs0[c+1];e<e1;e++)ci[m++]=ci0[e];at[c]=m;}
 for(let i=n0,k=nr0;i<n;i++,k++){const p=relief[i];
  for(let gx=Math.max(0,Math.floor((p.x-p.r)/RC));gx<=Math.min(W-1,Math.floor((p.x+p.r)/RC));gx++)
   for(let gy=Math.max(0,Math.floor((p.y-p.r)/RC));gy<=Math.min(H-1,Math.floor((p.y+p.r)/RC));gy++)ci[at[gy*W+gx]++]=k;}
 const TW=B.TW,TH=B.TH,top=V0.top.slice();
 for(let i=n0;i<n;i++){const p=relief[i];if(!(p.h>0))continue;const r=p.r+.5;
  for(let gx=Math.max(0,Math.floor((p.x-r)/BKC));gx<=Math.min(TW-1,Math.floor((p.x+r)/BKC));gx++)
   for(let gy=Math.max(0,Math.floor((p.y-r)/BKC));gy<=Math.min(TH-1,Math.floor((p.y+r)/BKC));gy++)top[gy*TW+gx]+=p.h;}
 const TW2=Math.ceil(TW/MB),TH2=Math.ceil(TH/MB),top2=new Float64Array(TW2*TH2).fill(-Infinity);
 for(let gy=0;gy<TH;gy++)for(let gx=0;gx<TW;gx++){const v=top[gy*TW+gx],k=((gy/MB)|0)*TW2+((gx/MB)|0);if(v>top2[k])top2[k]=v;}
 return{B,nr,rest:place,f,cs,ci,TW,TH,TW2,top,top2,st:new Int32Array(nr),stamp:0,near:new Int32Array(nr)};
}
/* The baked features' sum at (x, y): bilinear between the four nodes round it, a convex mix of them. */
function bil(B     ,x     ,y     ){
 let fx=x*B.inv,fy=y*B.inv;
 if(fx<0)fx=0;else if(fx>B.mx)fx=B.mx;
 if(fy<0)fy=0;else if(fy>B.my)fy=B.my;
 let i=Math.floor(fx),j=Math.floor(fy);if(i>=B.mx)i=B.mx-1;if(j>=B.my)j=B.my-1;
 const u=fx-i,v=fy-j,H=B.h,k=j*B.nx+i,h0=H[k],h1=H[k+1],h2=H[k+B.nx],h3=H[k+B.nx+1];
 const p=h0+(h1-h0)*u,q=h2+(h3-h2)*u;
 return p+(q-p)*v;
}
/* heightAt on a baked relief: the raster (nothing baked reaches past its far edges), and the features left out that are
   listed in this 8 m cell. */
function bakedAt(V     ,c     ,x     ,y     ){
 const B=V.B;let h=x<B.X1&&y<B.Y1?bil(B,x,y):0;
 const F=V.f,ci=V.ci;
 for(let m=V.cs[c],e=V.cs[c+1];m<e;m++){const j=ci[m]*5,q=((x-F[j])**2+(y-F[j+1])**2)/F[j+4];if(q<1)h+=F[j+3]*(1-q)**2;}
 return h;
}
/* groundHit on a baked relief, for a line wholly on the index's grid: the features left out that reach the line found
   as groundHit finds them, then the march as above, by blocks and cells, each bound its highest node and the rises left
   out. */
function bakedHit(V     ,R     ,a     ,b     ,cap     ){
 const B=V.B,dz=b.z-a.z,capped=cap!==undefined&&cap!==null,dx=b.x-a.x,dy=b.y-a.y,len2=dx*dx+dy*dy;
 /* The chassis (wave 3): with a road bed, every sample asks the bed (bedOver: the ground as it was off the bed's cells
    and beyond its shoulders); the bounds already hold it (bedView). */
 const F=V.f,near=V.near,W=R.bed;let nn=0;
 if(V.nr>0){
  const cs=V.cs,ci=V.ci,st=V.st;
  if(V.stamp>=0x7ffffff0){st.fill(0);V.stamp=0;}
  const stamp=++V.stamp;
  let gx=Math.floor(a.x/RC),gy=Math.floor(a.y/RC);const ex_=Math.floor(b.x/RC),ey_=Math.floor(b.y/RC);
  const sx=dx>0?1:dx<0?-1:0,sy=dy>0?1:dy<0?-1:0;
  const tdx=dx!==0?Math.abs(RC/dx):Infinity,tdy=dy!==0?Math.abs(RC/dy):Infinity;
  let tmx=dx!==0?((gx+(sx>0?1:0))*RC-a.x)/dx:Infinity,tmy=dy!==0?((gy+(sy>0?1:0))*RC-a.y)/dy:Infinity;
  for(let guard=0;guard<2048;guard++){
   if(gx>=0&&gy>=0&&gx<R.w&&gy<R.h){const c=gy*R.w+gx;
    for(let m=cs[c],e=cs[c+1];m<e;m++){const i=ci[m];if(st[i]!==stamp){st[i]=stamp;
     const j=i*5,px=F[j],py=F[j+1];
     const t=len2?Math.max(0,Math.min(1,((px-a.x)*dx+(py-a.y)*dy)/len2)):0;
     const ex=a.x+dx*t-px,ey=a.y+dy*t-py;
     if(ex*ex+ey*ey<F[j+4])near[nn++]=i;}}}
   if(gx===ex_&&gy===ey_)break;
   if(tmx<tmy){if(tmx>1)break;gx+=sx;tmx+=tdx;}else{if(tmy>1)break;gy+=sy;tmy+=tdy;}
  }
 }
 const n=Math.max(1,Math.ceil(dist(a,b)/.4)),T=V.top,T2=V.top2,TW=V.TW,TH=V.TH,TW2=V.TW2,BC=MB*BKC;
 let previous=0,hit=-1,i=0,open=-1;
 while(i<=n){
  if(capped&&previous>=cap)return null;
  const t=i/n,zi=a.z+dz*t;
  let gx=Math.floor((a.x+dx*t)/BKC),gy=Math.floor((a.y+dy*t)/BKC);
  if(gx<0)gx=0;else if(gx>=TW)gx=TW-1;
  if(gy<0)gy=0;else if(gy>=TH)gy=TH-1;
  /* The whole 16 m block, unless it has already been found to want a closer look. */
  if(i>open){
   const bx=(gx/MB)|0,by=(gy/MB)|0;
   let tx=Infinity,ty=Infinity;
   if(dx>0)tx=((bx+1)*BC-a.x)/dx;else if(dx<0)tx=(bx*BC-a.x)/dx;
   if(dy>0)ty=((by+1)*BC-a.y)/dy;else if(dy<0)ty=(by*BC-a.y)/dy;
   const bLast=Math.min(n,Math.max(i,Math.floor(Math.min(tx,ty,1)*n)));
   const top=T2[by*TW2+bx],zl=a.z+dz*(bLast/n);
   if(Math.min(zi,zl)>top+1e-6*(1+Math.abs(top))){previous=bLast/n;i=bLast+1;continue;}
   open=bLast;
  }
  /* The last sample still inside this cell, and the cell's bound. */
  let tx=Infinity,ty=Infinity;
  if(dx>0)tx=((gx+1)*BKC-a.x)/dx;else if(dx<0)tx=(gx*BKC-a.x)/dx;
  if(dy>0)ty=((gy+1)*BKC-a.y)/dy;else if(dy<0)ty=(gy*BKC-a.y)/dy;
  const iLast=Math.min(n,Math.max(i,Math.floor(Math.min(tx,ty,1)*n)));
  const top=T[gy*TW+gx],zl=a.z+dz*(iLast/n);
  if(Math.min(zi,zl)>top+1e-6*(1+Math.abs(top))){previous=iLast/n;i=iLast+1;continue;}
  /* a quarter of a road bed's tile that the bed changes: its samples are the bed's (groundInQuarter) */
  let qt=-1;if(W!==null){const tb=W.B.cell[(gy>>1)*R.w+(gx>>1)];if(tb>=0&&W.B.quar[tb*4+(gy&1)*2+(gx&1)]===1)qt=tb;}
  for(;i<=iLast;i++){const t=i/n;
   if(capped&&previous>=cap)return null;
   const x=a.x+dx*t,y=a.y+dy*t;
   if(a.z+dz*t<=(qt<0?bil(B,x,y)+(nn?groundAt(F,near,nn,x,y):0):groundInQuarter(F,V.kp,near,nn,x,y,W.B,qt,gx>>1,gy>>1,bil(B,x,y)))){hit=i;break;}
   previous=t;}
  if(hit>=0)break;
 }
 if(hit<0)return null;
 let lo=previous,hi=hit/n;
 for(let j=0;j<8;j++){const m=(lo+hi)/2,x=a.x+dx*m,y=a.y+dy*m;if(a.z+dz*m<=(W===null?bil(B,x,y)+(nn?groundAt(F,near,nn,x,y):0):groundAtBed(F,V.kp,near,nn,x,y,R,W,bil(B,x,y))))hi=m;else lo=m;}
 return{t:hi};
}
/* What the rivers' line march (waters.js) bounds the ground by on a baked relief: each 4 m cell's bound, or null. */
S.reliefBakeView=function(sim     ){const r=sim.relief;if(!r||r.length<=24)return null;return sim.reliefIndex().bake;};
/* ---- the road beds (the chassis, wave 3) ------------------------------------------------------------------------

   A made road is graded. The relief is the country as it lies, folded every few metres (the small ground, above:
   hollows 0.45-0.95 m deep and 5-10 m across, hummocks, ditch lines, the broad rises), and a road laid on it as the old
   movers had it, a line painted over the ground, ran through every fold: in the battles' towns 8-13 % of the road's
   length needed a car under 5 m/s and 2-3 % was a hollow a patrol car's 0.2 m of clearance could not cross at all
   (the movers' survey, design-work/chassis/movers). The old movers never felt it. A body on wheels does, and a road
   is built so that it need not: its builders cut and fill the country to a smooth grade along it, level across it,
   and bank the cuttings and embankments down into the country either side.

   So, wherever a made road runs (sim.roads, any but a track: a track is the country worn, not a formation laid),
   with S.roadBeds.on, the ground the whole battle knows (heightAt: men, sight, vehicles, the drawing; groundHit, the
   sight workers' copy) is the road's bed:

     the profile    the country's own height over the carriageway, smoothed: the mean of it over every road's
                    carriageway within a few tens of metres, each point weighted by a Gaussian of its distance
                    (sigma 10.95 m: three box passes of 11 nodes on a 2 m grid, 2 sqrt(3 (11^2 - 1) / 12) = 10.95).
                    A mean over the carriageway alone, so a road's profile is its own and a junction's is the two
                    roads' together; level across, as a road is (cut on the uphill side, filled on the other).
                    Why that length: the worst hollow (0.95 m deep, 5.2 m in radius: a 1-D section of 16 r h / 15 =
                    5.3 m^2) smoothed by it leaves a dip of 5.3 / (sqrt(2 pi) 10.95) = 0.19 m over some 25 m, whose
                    curvature, 0.19 / 10.95^2 = 1 / 630 m, is a 50 km/h road's comfort limit at a sag (R = V^2 / a,
                    a = 0.3 m/s^2: AASHTO's sag comfort criterion; 13.9^2 / 0.3 = 643 m). Broad rises are followed,
                    their crests cut and their dips filled the more the narrower they are.
     the shoulders  beyond the carriageway's edge (d, metres out from it) the cutting or embankment slopes at 1 in 2
                    (vertical over horizontal: earthworks in soil, cuttings and embankments alike; EST from common
                    practice, 1:1.5 to 1:3) until it meets the country: the ground is the country's own, held within
                    the road's level +- d / 2. Past 6 m out (3 m of cut or fill) the earthwork eases back into the
                    country, and past 9 m nothing is changed: the country's height there is heightAt as before, to
                    the bit.
     what stays     shell craters, pits and trenches (relief micro 'crater', 'pit', 'trench'): battle damage and works
                    dug, which a road has had done to it, not ground it was built over. They are summed on the bed as
                    on the country. A hollow or a ditch that crossed a road is filled under it and ends at its
                    shoulders (a ditch runs beside a road, never across it).

   Where it is kept. A bed is worked out once for the relief and the roads as they are (layBed), into 8 m tiles over
   the relief index's cells where a bed reaches: each tile's nodes a metre apart, two numbers to a node (the profile's
   height, smooth, and the distance out from the carriageway's edge, negative on it), read back bilinearly. heightAt
   in a bed's cell reads the tile, and on the carriageway with nothing kept reaching the cell only the tile (no
   features summed: cheaper than the country beside it); in every other cell it is what it was. The bed is put on the
   battle as _roadBed and read from the relief index (R.bed) as a bake is, while the relief is the list it was laid
   from at the same _reliefVer, no shorter, the roads the same list at the same length, and no feature added since but
   the kept ones (a crater made in the fight is summed on the bed; a hill put down in the sandbox lays the bed again).
   The sight workers are sent it with the ground (sight-workers.js). A line of sight that crosses a bed's cell is
   marched against the bed (bedHit: the march above, with the bed in each sample and in each cell's bound).

   Off (S.roadBeds.on false), nothing here runs and the ground is as it was.

   Lie of the land: THE DRAINS. A made road is drained, or the water off it softens its formation and it breaks up: a
   country road sheds the rain off its crown across a verge into a ditch dug beside it, and the ditch carries it away.
   So the bed of a made road that has no pavement (a street with kerbs and a pavement drains by its gullies into a pipe)
   has, beyond its carriageway's edge (d metres out):

     the verge      grass, falling 1 in 25 from the edge to shed the water (`vfall`), `verge` wide by the road's width:
                    1 m beside a lane under 5 m, 1.5 m under 7 m, 2 m beyond (EST: rural verges 1-2.5 m)
     the ditch      its bottom `depth` under the carriageway's edge, by the country's wetness (the biome's open ground
                    with no rain falling, S.biomeWet, chassis-ground.ts): 0.55 m + 0.6 m x wet, a fifth more beside a
                    road of 6 m or more (EST: roadside ditches 0.6-1.2 m deep); its sides and bottom by the road's
                    class (Verges 7.147.8, `inner`, `outer`, `bottom`: a lane's 1 in 1.5 each side, 0.3 m across; a
                    road's 1 in 2 to the verge; a main road's 1 in 3, to be driven out of). Dug where the country at it stands over its
                    bottom; a road on a bank sheds its water down the bank (the ditch goes in by how far the country
                    stands over its bottom, over 0.3 m, so the ground never steps).
     the shoulders  the bed's own 1 in 2 cutting or embankment, from the verge's edge.

   It is the road's: the profile's level, its fall along the road (the ditch's water runs where the road's runs, Lie of
   the land's outfalls take it away at the road's low points, lie.ts) and the distance out, the same tile nodes. Each
   node keeps the ditch's depth and the verge's width of the carriageway it is nearest (`dr`, `vw`): 0 where that road
   is not drained, or where a building stands within 1.5 m of the ditch (a frontage is culverted). */
const RB     =S.roadBeds={on:true,
 grid:2,box:11,           // the profile's smoothing: a 2 m grid, three box passes of 11 nodes each way (sigma 10.95 m)
 slope:.5,                // the earthworks' side slopes: 1 in 2
 round:.5,                // m of height over which a toe or a cutting's top is rounded (EST: about a metre across at 1:2)
 full:6,fade:9,           // m out from the carriageway's edge: the 1:2 slopes in full to here, nothing changed past here
 /* (Lie of the land) and the drains dug from a road's ditch and along the fields (lie.ts): works cut into the ground
    the road was laid on, summed on its bed as a crater is; never a reason to lay the bed again */
 keep:Object.assign(Object.create(null),{crater:1,pit:1,trench:1,drain:1}),
 /* (Verges 7.147.8) the ditch's shape by the road's class, as the verge is (the same breaks: a lane under 5 m, a road
    under 7 m, a main road beyond): its side up to the verge (`inner`, rise in run), its side up the field (`outer`) and
    its bottom (`bottom`, m). A lane's ditch is a farm or forest drain, dug narrow and steep (1 in 1.5 each side, a
    spade and a half across); a road's is dug by machine at 1 in 2 to the road; a main road's is built to be driven out
    of, 1 in 3 to the road, 1 in 2 up the field, a bucket's width across (EST: road design treats a foreslope of 1 in 3
    as the steepest a vehicle can come down and back from, 1 in 4 or flatter preferred; earth ditches hold at 1 in 1.5 to
    1 in 2; forest road ditches are cut 1 in 1 to 1 in 1.5). Before, every class was dug 1 in 1 to the road, steeper
    than any wheeled vehicle can climb, and one that put a side in it lay rolled and spun its way along to get out.
    `byClass` false: the old shape for every road (inner 1, outer 1 in 1.5, bottom 0.3). */
 drain:{on:true,streets:true,verge:[1,1.5,2],vfall:.04,depth:.55,wet:.6,wide:6,wideX:1.2,byClass:true,
  bottom:[.3,.45,.6],inner:[1/1.5,1/2,1/3],outer:[1/1.5,1/2,1/2],old:[1,1/1.5,.3],dig:.3,clear:1.5,mouth:9},
 /* (Roads) a made carriageway's crown: it rises `fall` a metre from each edge to its middle, so the rain runs off it to
    its edges and verges (EST: 1 in 40 is the common cross-fall of a sealed road; 5.6 cm on a 4.5 m lane, 8.8 on 7 m);
    eased out within `mouth` of another road, where a junction is graded level for the turning traffic. A track (unmade)
    and a circuit are not crowned. */
 crown:{on:true,fall:1/40,mouth:9},
 stats:{laid:0,kept:0}};
const KEEP=RB.keep;
/* ---- (High ground) the buildings' pads ---------------------------------------------------------------------------

   A house is built level. On a slope its builders cut the uphill half of its plot down and fill the downhill half up to
   one level, the earth from the cut making the fill (a cut and fill platform: its level the mean of the ground under
   the footprint, so the two balance), with an apron round the walls and the cutting and the embankment banked down into
   the country at 1 in 2, as a road's are. Without it every wall piece took its top from the ground at its own middle
   (seat.js), so a house on a slope stepped down the hill piece by piece, its windows at a different height in each, and
   its roof, set on the highest, stood clear of the walls below it with daylight under its eaves; and the men inside
   walked a floor that fell with the hill.

   So, when setup has placed the buildings and before anything is seated on the ground (seat-seal.js), each building
   whose ground falls more than `minFall` across its footprint (more than a footing takes up: seat.js stepTol) has a pad,
   and the pad is ground the whole battle knows, laid in the road beds (above): over the footprint and its `apron` the
   pad's level, out from it the country held within the level +- d / 2, eased back into the country from `full` to
   `fade` as a road's shoulders are. A building's own footprint is always its own pad, and a carriageway always its
   road. Laid once for the buildings as they stand (sim._pads); the bed is laid again with it. On the battle's own
   ground only: not a film place's, Pristan's, the Old Coast's, an airfield's, the sea's or a landing's, whose ground is
   their maps' (a landing's pillboxes are dug into its dunes and bluffs as they are). Off, nothing is laid and every
   building stands as before. */
const PADS     =S.padModel={on:true,
 minFall:.3,     // m the ground may fall across a footprint before the plot is levelled (seat.js stepTol: a footing's thickness)
 apron:1,        // m of level ground round the walls (EST: a path, a plinth's spread, the builders' working room)
 grid:2,         // m apart the ground under a footprint is read for its level
 stats:null};
/* Lay the pads for the buildings as they stand now; the index (and the bed in it) is made again on the next height. */
P.layPads=function(){
 const B=this.buildings;
 if(!PADS.on||!RB.on||!B||!B.length||this.duelGround||this.pristanPlace||this.riverPlace||this._coastAt||this.airbase||this.atSea||this.race||this.landing){this._pads=null;return null;}
 this._pads=null;this._reliefIdx=null;
 const R=this.reliefIndex(),out=[],st={pads:0,looked:0,fallMax:0,cutMax:0,fillMax:0,cutM3:0,fillM3:0};
 for(const b of B){
  if(!(b.w>0&&b.d>0))continue;st.looked++;
  const hx=b.w/2,hy=b.d/2,nx=Math.max(1,Math.ceil(b.w/PADS.grid)),ny=Math.max(1,Math.ceil(b.d/PADS.grid));
  let lo=Infinity,hi=-Infinity,sum=0,n=0;
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const g=rawAt(R,b.x-hx+b.w*i/nx,b.y-hy+b.d*j/ny)-HK;if(g<lo)lo=g;if(g>hi)hi=g;sum+=g;n++;}
  if(!(hi-lo>PADS.minFall))continue;
  const z=sum/n,cell=b.w*b.d/n;
  out.push({x:b.x,y:b.y,hx,hy,z,b:b.id});
  st.pads++;if(hi-lo>st.fallMax)st.fallMax=hi-lo;if(hi-z>st.cutMax)st.cutMax=hi-z;if(z-lo>st.fillMax)st.fillMax=z-lo;
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const f=z-(rawAt(R,b.x-hx+b.w*i/nx,b.y-hy+b.d*j/ny)-HK);if(f>0)st.fillM3+=f*cell;else st.cutM3-=f*cell;}
 }
 this._pads=out.length?out:null;this._reliefIdx=null;
 PADS.stats=st;
 return st;
};
/* (Lie of the land) the drains' switch by a name of its own, as the battle's other models are switched */
S.roadDrainModel=RB.drain;
/* (Roads) and the crown's */
S.roadCrownModel=RB.crown;
/* A road's drain: [the ditch's depth under its edge, the verge's width], or null. Made roads only, and only on ground the
   battle made for itself (a circuit's, an airfield's, a film place's, Pristan's or the Old Coast's roads are their maps'). */
const DRN=RB.drain;
function drainsOn(sim     ){return RB.on&&DRN.on&&!sim.duelGround&&!sim.pristanPlace&&!sim.riverPlace&&!sim._coastAt&&!sim.airbase&&!sim.atSea&&!sim.race&&sim.mode!=='trench';}
RB.drainsOn=drainsOn;
/* (Suite trust 7.133, `streets`) A made road in a built-up place is a street: kerbed, its water taken by gullies into a
   pipe under it, with no open ditch beside it (as a street with kerbs and a pavement, above). Until 7.133 every made road
   of every battle was dug a country road's verge and ditch, 0.6 to 1.2 m deep, the streets of a living town's window
   and of an urban battle with the rest. A built-up place: a living town (FIRST NIGHT and its kind) or an urban battle,
   as the battle was set up (kept on it, so a road bed built again later reads the same). The country's roads, and the
   roads between the houses of a village out in it, are drained as before. */
const streetsOf=(sim     )=>sim._streets!==undefined?sim._streets:(sim._streets=!!(sim.town||S.settings&&S.settings.environment==='urban'));
RB.drainOf=function(sim     ,r     ){
 if(!r||r.track||r.pave>0||r.circuit||r.place||r.river||r.kerb||r.kind==='bulb')return null;
 if(DRN.streets!==false&&streetsOf(sim))return null;
 const bk=(sim.biome&&sim.biome.key)||'winter',W=S.biomeWet,wet=W&&W[bk]!=null?W[bk]:.3,w=r.width||4;
 return[(DRN.depth+DRN.wet*wet)*(w>=DRN.wide?DRN.wideX:1),w<5?DRN.verge[0]:w<7?DRN.verge[1]:DRN.verge[2]];
};
/* (Verges 7.147.8) The ditch's shape where the verge is v metres wide: its road side, field side (rise in run) and
   bottom, by the road's class read from its verge (drainOf: the verge is the class's). Between two classes' verges (a
   node read between two roads' nodes) the shape between theirs, so the ground never steps. Put in DSH, not a new
   array: the ground under a bed is read millions of times in a setup. */
const DSH=[1,1/1.5,.3];
function drainShape(v     ){
 const D=DRN;if(D.byClass===false){DSH[0]=D.old[0];DSH[1]=D.old[1];DSH[2]=D.old[2];return DSH;}
 const V=D.verge,n=V.length-1;let i=0;while(i<n-1&&v>V[i+1])i++;
 const t=v<=V[0]?0:v>=V[n]?1:(v-V[i])/(V[i+1]-V[i]),j=v<=V[0]?0:v>=V[n]?n-1:i;
 DSH[0]=D.inner[j]+(D.inner[j+1]-D.inner[j])*t;DSH[1]=D.outer[j]+(D.outer[j+1]-D.outer[j])*t;DSH[2]=D.bottom[j]+(D.bottom[j+1]-D.bottom[j])*t;
 return DSH;
}
RB.drainShape=(v     )=>drainShape(v).slice();
/* How far out from the carriageway's edge a drain of depth D with verge v reaches (its far lip on level ground). */
const drainReach=(D     ,v     )=>{const h=drainShape(v);return v+(D-DRN.vfall*v)/h[0]+h[2]+D/h[1];};
RB.drainReach=drainReach;
/* What the last sum below kept (sumAtK, bakedAtK): the second number they return. */
let HK=0;
/* The relief's sum in an 8 m cell, as heightAt sums it; and the same with its kept part in HK. */
function sumAt(list     ,x     ,y     ){if(!list)return 0;let h=0;for(let i=0;i<list.length;i++){const p=list[i];const q=((x-p.x)**2+(y-p.y)**2)/(p.r*p.r);if(q<1)h+=p.h*(1-q)**2;}return h;}
function sumAtK(list     ,x     ,y     ){HK=0;if(!list)return 0;let h=0,hk=0;
 for(let i=0;i<list.length;i++){const p=list[i];const q=((x-p.x)**2+(y-p.y)**2)/(p.r*p.r);if(q<1){const v=p.h*(1-q)**2;h+=v;if(KEEP[p.micro]===1)hk+=v;}}
 HK=hk;return h;}
/* A bake's features left out, which of them the bed keeps (a baked feature is ground, never kept). */
function bakeKeep(V     ){if(V.kp)return V.kp;const kp=new Uint8Array(V.nr);for(const [p,k] of V.rest)if(KEEP[p.micro]===1)kp[k]=1;return V.kp=kp;}
function bakedAtK(V     ,c     ,x     ,y     ){
 const B=V.B,kp=bakeKeep(V);let h=x<B.X1&&y<B.Y1?bil(B,x,y):0,hk=0;
 const F=V.f,ci=V.ci;
 for(let m=V.cs[c],e=V.cs[c+1];m<e;m++){const i=ci[m],j=i*5,q=((x-F[j])**2+(y-F[j+1])**2)/F[j+4];if(q<1){const v=F[j+3]*(1-q)**2;h+=v;if(kp[i]===1)hk+=v;}}
 HK=hk;return h;
}
/* The country's height at (x, y) from index R (with its bake, if any), and its kept part in HK. */
function rawAt(R     ,x     ,y     ){
 HK=0;const gx=Math.floor(x/RC),gy=Math.floor(y/RC);if(gx<0||gy<0||gx>=R.w||gy>=R.h)return 0;
 const c=gy*R.w+gx;return R.bake!==null?bakedAtK(R.bake,c,x,y):sumAtK(R.g[c],x,y);
}
/* Distance from (x, y) to the run from (ax, ay) to (bx, by). */
function runDist(ax     ,ay     ,bx     ,by     ,x     ,y     ){const dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy;let t=l2>0?((x-ax)*dx+(y-ay)*dy)/l2:0;if(t<0)t=0;else if(t>1)t=1;
 const ex=ax+dx*t-x,ey=ay+dy*t-y;return Math.sqrt(ex*ex+ey*ey);}
const shared=(n     )=>typeof SharedArrayBuffer!=='undefined'?new SharedArrayBuffer(n):new ArrayBuffer(n);
/* The bed for the relief and roads as they are now, laid again only when they have changed (above), or null. */
function roadBedFor(sim     ,R     ){
 const relief=sim.relief,roads=sim.roads,B=sim._roadBed;
 /* A copy of the ground (sight-worker.js) has no roads of its own: it reads the bed the battle sent with it. */
 if(!Array.isArray(roads))return B!=null&&B.src===relief&&B.ver===sim._reliefVer&&B.mw===sim.map.w&&B.mh===sim.map.h&&relief.length>=B.n0?B:null;
 let ng=0;for(let i=0;i<relief.length;i++)if(KEEP[relief[i].micro]!==1)ng++;
 const K=sim._roadBedKey;
 const nb=bridgeCount(sim);
 if(K!=null&&K.src===relief&&K.ver===sim._reliefVer&&K.mw===sim.map.w&&K.mh===sim.map.h&&K.rd===roads&&K.rl===roads.length&&K.ng===ng
  &&K.bake===sim._groundBake&&relief.length>=K.n0&&K.nb===nb&&K.pd===(sim._pads||null)&&K.dk===(sim.decks||null)){RB.stats.kept++;return K.B;}
 const D=layBed(sim,R,roads);
 sim._roadBed=D;
 sim._roadBedKey={src:relief,ver:sim._reliefVer,mw:sim.map.w,mh:sim.map.h,rd:roads,rl:roads.length,ng,bake:sim._groundBake,n0:relief.length,nb,pd:sim._pads||null,dk:sim.decks||null,B:D};
 RB.stats.laid++;
 return D;
}
/* (The chassis, soak fix: requests/roads.md, review fault 8) A road graded to its bridge. Over a bridge's deck
   (waters.js: a rectangle along the road, its deck 0.15 m under the top of the bank) the road's level is the deck's,
   and from the deck's ends it climbs back to its profile at no more than 1 in 20 (a road's approach to a bridge: 4 to 6
   per cent is the usual most, EST), so a carriageway that met its deck 0.3 to 0.57 m over it, a step, ramps down to it.
   Only the roads that cross the bridge are held: a node of the profile where the carriageway run it lies on passes
   over the deck's rectangle. The bridges as the battle has them (sim.bridgesOnField), each counted in the bed's key. */
const RAMP=.05;
function bridgeCount(sim     ){let n=0;const C=sim.channels;if(C)for(let i=0;i<C.length;i++)n+=C[i].bridges?C[i].bridges.length:0;return n;}
function rampToDecks(sim     ,A     ,M     ,NX     ,NY     ,X0     ,Y0     ,G     ,sg     ,ns     ){
 if(!bridgeCount(sim)||!sim.bridgesOnField)return;
 for(const b of sim.bridgesOnField()){
  const c=CinderDMath.cos(b.angle),s=CinderDMath.sin(b.angle),hl=b.length/2,hw=b.width/2,dk=b.deck;
  if(!(hl>0)||!(dk===dk))continue;
  /* the runs that pass over the deck (a run's line through the rectangle, within half its own width) */
  const on=[];
  for(let r=0;r<ns;r++){const j=r*5,ax=sg[j]-b.x,ay=sg[j+1]-b.y,bx=sg[j+2]-b.x,by=sg[j+3]-b.y;
   const u0=ax*c+ay*s,v0=-ax*s+ay*c,u1=bx*c+by*s,v1=-bx*s+by*c;let t0=0,t1=1;
   const clip=(p     ,q     ,lim     )=>{const d=q-p;if(Math.abs(d)<1e-12)return Math.abs(p)<=lim;let ta=(-lim-p)/d,tb=(lim-p)/d;if(ta>tb){const z=ta;ta=tb;tb=z;}if(ta>t0)t0=ta;if(tb<t1)t1=tb;return t0<=t1;};
   if(clip(u0,u1,hl)&&clip(v0,v1,hw+sg[j+4]))on.push(r);}
  if(!on.length)continue;
  let rise=0;for(let k=0;k<A.length;k++)if(M[k]>0&&Math.abs(A[k]-dk)>rise)rise=Math.abs(A[k]-dk);
  const reach=hl+hw+Math.min(rise,6)/RAMP+2;
  const i0=Math.max(0,Math.floor((b.x-reach-X0)/G)),i1=Math.min(NX-1,Math.ceil((b.x+reach-X0)/G)),j0=Math.max(0,Math.floor((b.y-reach-Y0)/G)),j1=Math.min(NY-1,Math.ceil((b.y+reach-Y0)/G));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*NX+i;if(!(M[k]>0))continue;
   const x=X0+i*G,y=Y0+j*G;let mine=false;
   for(let q=0;q<on.length&&!mine;q++){const r=on[q]*5;if(runDist(sg[r],sg[r+1],sg[r+2],sg[r+3],x,y)<=Math.max(sg[r+4],G/2))mine=true;}
   if(!mine)continue;
   const dx=x-b.x,dy=y-b.y,u=Math.abs(dx*c+dy*s)-hl,dd=u>0?u:0,lim=RAMP*dd;
   if(A[k]>dk+lim)A[k]=dk+lim;else if(A[k]<dk-lim)A[k]=dk-lim;}
 }
}
/* (The motorway) A designed road's bed. A road the battle lays from the country (the beds above) takes the country's own
   level, smoothed over twenty metres or so, and banks it into the country at 1 in 2 within a few metres of its edge. A
   motorway is not laid so: its level is its design's at every point (motorway.ts: the ground smoothed over hundreds of
   metres, held under the bridges that cross it and over the rivers, no grade over 4 per cent), which can be ten metres
   and more under the country (a cutting) or over it (an embankment). So a road that carries its levels (r.zs, one a
   point, battle metres) is laid by them, and by its cross-section:

     THE FORMATION  out to r.form from its line: the paving (sec.paved) at its level with its camber (each carriageway
                    falling away from the central reserve at sec's camber, 2.5 per cent) or on a bend its banking (r.es:
                    one plane, the outside of the bend raised; between the two as the banking passes the camber); past
                    the paving the verge flat at the paving's edge.
     THE SLOPES     from the formation's edge at 1 in 2 (RB.slope), up into the country in a cutting, down to it from an
                    embankment, as far as the country is further from the formation's level than the slope allows.
                    (Switchbacks) A road may carry its own: r.cut its cuttings', r.fill its embankments' (rise over run;
                    a hillside road cut into rock), and a track that carries its levels is laid by them as well (a road
                    wound up a hillside is a bench cut into it, made or not).
     TWO TOGETHER   where two designed roads' slopes meet (a slip road climbing the cutting's side), the ground is the
                    country held within both: no higher than the lowest of the slopes over it, no lower than the highest
                    under it (where they cannot both be met, half way).

   It is the ground everywhere it changes the country, but on another road's carriageway or a house's pad. DSN.on false:
   a road's levels are ignored and it is laid as any other. */
const DSN=S.designedBedModel={on:true,camber:.025};
const DW=15;
function designOf(roads     ,R     ){
 if(!DSN.on||!roads)return null;
 const a=[];let n=0;
 for(const r of roads){
  if(!r||(r.track&&!r.zs)||r.deck!=null||!r.zs||!r.points||r.zs.length!==r.points.length)continue;
  /* (The 172, 7.148) a road that is no motorway may carry its own crown (r.camber: a runway's 1.2 per cent, an apron's
     half; the motorway's 2.5 was every road's, and put an apron 55 m wide 0.7 m higher at its middle than at its edges):
     it rides in the slot a motorway keeps its central reserve in, so the array keeps its stride; none given, as before */
  const p=r.points,mw=r.cls==='motorway'&&r.sec,form=r.form||(r.width||4)/2+1.5,paved=mw?r.sec.paved:(r.width||4)/2,res=mw?r.sec.reserve:(r.camber>0?+r.camber:0);
  for(let i=0;i+1<p.length;i++){
   const ax=+p[i][0],ay=+p[i][1],bx=+p[i+1][0],by=+p[i+1][1];if(!(ax===ax&&ay===ay&&bx===bx&&by===by))continue;
   const za=+r.zs[i],zb=+r.zs[i+1],ea=r.es?+r.es[i]:0,eb=r.es?+r.es[i+1]:0;
   /* how far its slopes may reach: the formation, and twice the most the country stands off its level at either end */
   const ga=rawAt(R,ax,ay)-HK,gb=rawAt(R,bx,by)-HK,cut=r.cut>0?+r.cut:RB.slope,fill=r.fill>0?+r.fill:RB.slope;
   let off=Math.max(Math.abs(za-ga),Math.abs(zb-gb))+1.5,reach=form+off/Math.min(cut,fill)+4;
   /* (Into the hill) and as far again as the country beside it stands further off its level: on a hillside the ground
      rises (or falls) away from the line, and a reach read at the line alone ended the slope short of where it met the
      country, the rest a wall: a 300 m cutting's edge stood as a face of 85 m. The country at the reach, either side, at
      each end and the middle, read again until the slope meets it there (or 6 times) */
   {const l=Math.hypot(bx-ax,by-ay)||1,ux=-(by-ay)/l,uy=(bx-ax)/l;
    for(let it=0;it<6;it++){let o2=off;
     for(let t=0;t<=1;t+=.5)for(let sd=-1;sd<=1;sd+=2){const x=ax+(bx-ax)*t+ux*sd*reach,y=ay+(by-ay)*t+uy*sd*reach,g=rawAt(R,x,y)-HK,d=Math.abs(za+(zb-za)*t-g)+1.5;if(d>o2)o2=d;}
     if(!(o2>off+.5))break;off=o2;reach=form+off/Math.min(cut,fill)+4;}}
   a.push(ax,ay,bx,by,za,zb,ea,eb,form,paved,res,mw?1:2,reach,cut,fill);n++;
  }
 }
 return n?{a,n}:null;
}
/* the level across a designed road at offset o (left +) from its line, its level z and banking e there */
function designCross(kind     ,o     ,e     ,paved     ,res     ){
 const oo=o<-paved?-paved:o>paved?paved:o,ao=oo<0?-oo:oo;
 if(kind!==1)return -(res>0?res:DSN.camber)*ao;
 const crown=-DSN.camber*(ao>res?ao-res:0),ae=e<0?-e:e,w=ae<=.02?0:ae>=.03?1:((ae-.02)/.01)*((ae-.02)/.01)*(3-2*(ae-.02)/.01);
 return (1-w)*crown+w*e*oo;
}
/* the designed roads' ground at (x, y) given the country zg there, or NaN where they leave it */
function designAt(DS     ,dl     ,x     ,y     ,zg     ){
 const A=DS.a;let LO=-Infinity,HI=Infinity,on=NaN,onD=Infinity,mw=NaN,mwD=Infinity;
 for(let q=0;q<dl.length;q++){const j=dl[q]*DW,ax=A[j],ay=A[j+1],dx=A[j+2]-ax,dy=A[j+3]-ay,l2=dx*dx+dy*dy;
  let t=l2>0?((x-ax)*dx+(y-ay)*dy)/l2:0;if(t<0)t=0;else if(t>1)t=1;
  const px=ax+dx*t,py=ay+dy*t,ex=x-px,ey=y-py,d=Math.sqrt(ex*ex+ey*ey),l=Math.sqrt(l2)||1,o=(ex*dy-ey*dx)/l;
  const z=A[j+4]+(A[j+5]-A[j+4])*t,e=A[j+6]+(A[j+7]-A[j+6])*t,form=A[j+8],paved=A[j+9],res=A[j+10],kind=A[j+11];
  if(d>A[j+12])continue;
  /* (The motorway) on a motorway's paving its own surface is the ground, whatever else's formation reaches over it (a slip
     road's nose, laid on its hard shoulder, reached across the slow lane and put its level there) */
  if(kind===1&&d<=paved){if(d<mwD){mwD=d;mw=z+designCross(kind,o,e,paved,res);}continue;}
  if(d<=form){if(d<onD){onD=d;on=z+designCross(kind,o,e,paved,res);}continue;}
  const ze=z+designCross(kind,o<0?-paved:paved,e,paved,res),lo=ze-A[j+14]*(d-form),hi=ze+A[j+13]*(d-form);
  if(lo>LO)LO=lo;if(hi<HI)HI=hi;}
 if(mw===mw)return mw;
 if(on===on)return on;
 if(LO>HI)return (LO+HI)/2;
 if(zg<LO-.01)return LO;if(zg>HI+.01)return HI;
 return NaN;
}
/* (The motorway) The roads that come to a deck over a cutting (decks.ts) graded to it, as roads are to a river bridge's
   (rampToDecks): over the deck's length the deck is not ground (the cutting is under it), and from each of its ends the
   road that meets it climbs back to its own profile at no more than 1 in 20, from that end's level. */
function rampToOverDecks(sim     ,A     ,M     ,NX     ,NY     ,X0     ,Y0     ,G     ,sg     ,ns     ){
 const D=sim.decks;if(!D||!D.length)return;
 for(const d of D){
  const c=d.ux,s=d.uy,hl=d.L/2,hw=d.hw,cx=(d.ax+d.bx)/2,cy=(d.ay+d.by)/2;
  const on=[];
  for(let r=0;r<ns;r++){const j=r*5,ax=sg[j]-cx,ay=sg[j+1]-cy,bx=sg[j+2]-cx,by=sg[j+3]-cy;
   const u0=ax*c+ay*s,v0=-ax*s+ay*c,u1=bx*c+by*s,v1=-bx*s+by*c;
   /* a run that comes to either end of the deck along its line (within its half width and a metre of the end) */
   for(const e of [-hl,hl]){const da=Math.hypot(u0-e,v0),db=Math.hypot(u1-e,v1);if(Math.min(da,db)<=sg[j+4]+1.5){on.push(r);break;}}}
  if(!on.length)continue;
  const reach=hl+hw+6/RAMP+2;
  const i0=Math.max(0,Math.floor((cx-reach-X0)/G)),i1=Math.min(NX-1,Math.ceil((cx+reach-X0)/G)),j0=Math.max(0,Math.floor((cy-reach-Y0)/G)),j1=Math.min(NY-1,Math.ceil((cy+reach-Y0)/G));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*NX+i;if(!(M[k]>0))continue;
   const x=X0+i*G,y=Y0+j*G;let mine=false;
   for(let q=0;q<on.length&&!mine;q++){const r=on[q]*5;if(runDist(sg[r],sg[r+1],sg[r+2],sg[r+3],x,y)<=Math.max(sg[r+4],G/2))mine=true;}
   if(!mine)continue;
   const dx=x-cx,dy=y-cy,ua=dx*c+dy*s,u=Math.abs(ua)-hl,dd=u>0?u:0,dk=ua<0?d.top0:d.top1,lim=RAMP*dd;
   if(A[k]>dk+lim)A[k]=dk+lim;else if(A[k]<dk-lim)A[k]=dk-lim;}
 }
}
/* Laying it (above): the carriageway's runs, each 8 m cell's runs within reach, the profile smoothed over the
   carriageways on the 2 m grid, then the tiles. */
function layBed(sim     ,R     ,roads     ){
 const MW=sim.map.w,MH=sim.map.h,CW=Math.min(R.w,Math.ceil(MW/RC)),CH=Math.min(R.h,Math.ceil(MH/RC)),fade=RB.fade;
 /* (Lie of the land) each run's drain: sdr its ditch's depth (0: none), svw its verge, srd its road */
 const sg       =[],sdr=[],svw=[],srd=[],scf=[],dOn=drainsOn(sim),CRN=RB.crown;let anyDrain=false,ri=0;
 for(const r of roads){ri++;if(!r||r.track)continue;const p=r.points,hw=(r.width||4)/2;if(!p||p.length<2||!(hw>0))continue;
  /* (The motorway) a bridge's span over a cutting is a deck (decks.ts), not ground; a designed road is laid by its design */
  if(r.deck!=null||(DSN.on&&r.zs&&r.zs.length===p.length))continue;
  const dn=dOn?RB.drainOf(sim,r):null,cf=CRN&&CRN.on&&!r.circuit&&!r.place&&!r.river&&r.kind!=='bulb'?CRN.fall:0;
  for(let i=0;i+1<p.length;i++){const ax=+p[i][0],ay=+p[i][1],bx=+p[i+1][0],by=+p[i+1][1];if(ax===ax&&ay===ay&&bx===bx&&by===by){sg.push(ax,ay,bx,by,hw);sdr.push(dn?dn[0]:0);svw.push(dn?dn[1]:0);srd.push(ri);scf.push(cf);if(dn)anyDrain=true;}}}
 const ns=sg.length/5;
 /* (The motorway) the designed roads' runs (designOf): their levels are their own, not the country's smoothed */
 const DS     =designOf(roads,R),nds=DS?DS.n:0;
 /* (High ground) the buildings' pads (P.layPads, below): pd[5 p ..] its middle, its half sizes and its level; a pad is
    entry ns + p of a cell's list, after the runs */
 const PD=sim._pads||null,np=PD!==null?PD.length:0,pd=new Float64Array(np*5),apron=PADS.apron;
 for(let p=0;p<np;p++){const q=PD[p];pd[p*5]=q.x;pd[p*5+1]=q.y;pd[p*5+2]=q.hx;pd[p*5+3]=q.hy;pd[p*5+4]=q.z;}
 if((ns===0&&np===0)||CW<=0||CH<=0)return null;
 /* the buildings near a drain, by 8 m cell: a frontage is culverted (no ditch within `clear` of a wall) */
 let bcell=null;
 if(anyDrain&&sim.buildings&&sim.buildings.length){bcell=new Map();const pad=DRN.clear+.5;
  for(const b of sim.buildings){if(!(b.w>0&&b.d>0))continue;const x0=b.x-b.w/2-pad,x1=b.x+b.w/2+pad,y0=b.y-b.d/2-pad,y1=b.y+b.d/2+pad;
   for(let gy=Math.max(0,Math.floor(y0/RC));gy<=Math.min(CH-1,Math.floor(y1/RC));gy++)for(let gx=Math.max(0,Math.floor(x0/RC));gx<=Math.min(CW-1,Math.floor(x1/RC));gx++){const k=gy*CW+gx;let l=bcell.get(k);if(!l)bcell.set(k,l=[]);l.push(b);}}}
 const nearWall=(x     ,y     ,reach     )=>{if(bcell===null)return false;const l=bcell.get(Math.floor(y/RC)*CW+Math.floor(x/RC));if(!l)return false;
  for(let i=0;i<l.length;i++){const b=l[i],ex=Math.max(0,Math.abs(x-b.x)-b.w/2),ey=Math.max(0,Math.abs(y-b.y)-b.d/2);if(ex*ex+ey*ey<reach*reach)return true;}return false;};
 if(R.bake!==null)bakeKeep(R.bake);
 /* Each cell's runs: those whose edge comes within `fade` of the cell (from its middle, half its diagonal more), and
    where a road is drained within a junction's mouth of it: a node on a tile's edge is worked out by both tiles, and a
    tile that did not list the side road would give it a ditch the other piped */
 const reach=Math.max(fade,anyDrain?DRN.mouth:0)+RC*.71,lists=new Array(CW*CH);
 let cx0=CW,cx1=-1,cy0=CH,cy1=-1;
 for(let s=0;s<ns;s++){const j=s*5,ax=sg[j],ay=sg[j+1],bx=sg[j+2],by=sg[j+3],r=sg[j+4]+reach;
  const x0=Math.max(0,Math.floor((Math.min(ax,bx)-r)/RC)),x1=Math.min(CW-1,Math.floor((Math.max(ax,bx)+r)/RC));
  const y0=Math.max(0,Math.floor((Math.min(ay,by)-r)/RC)),y1=Math.min(CH-1,Math.floor((Math.max(ay,by)+r)/RC));
  for(let gy=y0;gy<=y1;gy++)for(let gx=x0;gx<=x1;gx++){if(runDist(ax,ay,bx,by,(gx+.5)*RC,(gy+.5)*RC)>r)continue;
   (lists[gy*CW+gx]??=[]).push(s);if(gx<cx0)cx0=gx;if(gx>cx1)cx1=gx;if(gy<cy0)cy0=gy;if(gy>cy1)cy1=gy;}}
 /* (The motorway) each cell's designed runs: those whose earthworks may reach it (DS.reach per run) */
 const dlists     =nds?new Array(CW*CH):null;
 for(let q=0;q<nds;q++){const j=q*DW,ax=DS.a[j],ay=DS.a[j+1],bx=DS.a[j+2],by=DS.a[j+3],r=DS.a[j+12]+RC*.71;
  const x0=Math.max(0,Math.floor((Math.min(ax,bx)-r)/RC)),x1=Math.min(CW-1,Math.floor((Math.max(ax,bx)+r)/RC));
  const y0=Math.max(0,Math.floor((Math.min(ay,by)-r)/RC)),y1=Math.min(CH-1,Math.floor((Math.max(ay,by)+r)/RC));
  for(let gy=y0;gy<=y1;gy++)for(let gx=x0;gx<=x1;gx++){if(runDist(ax,ay,bx,by,(gx+.5)*RC,(gy+.5)*RC)>r)continue;
   (dlists[gy*CW+gx]??=[]).push(q);if(gx<cx0)cx0=gx;if(gx>cx1)cx1=gx;if(gy<cy0)cy0=gy;if(gy>cy1)cy1=gy;}}
 for(let p=0;p<np;p++){const j=p*5,rx=pd[j+2]+apron+reach,ry=pd[j+3]+apron+reach;
  const x0=Math.max(0,Math.floor((pd[j]-rx)/RC)),x1=Math.min(CW-1,Math.floor((pd[j]+rx)/RC)),y0=Math.max(0,Math.floor((pd[j+1]-ry)/RC)),y1=Math.min(CH-1,Math.floor((pd[j+1]+ry)/RC));
  for(let gy=y0;gy<=y1;gy++)for(let gx=x0;gx<=x1;gx++){(lists[gy*CW+gx]??=[]).push(ns+p);if(gx<cx0)cx0=gx;if(gx>cx1)cx1=gx;if(gy<cy0)cy0=gy;if(gy>cy1)cy1=gy;}}
 if(cx1<0)return null;
 /* How far out from a carriageway's edge (x, y) in cell c is (negative: on it); the run it is nearest in ER. (High
    ground) Or from a pad's edge, its apron counted as the pad (EP the pad, ER -1): the pad whose own footprint is
    nearest, so a house's floor is its own level to its walls whatever its neighbour's apron; a carriageway is the road's
    wherever an apron reaches onto it. */
 let ER=-1,EP=-1;
 const edge=(c     ,x     ,y     )=>{const l=lists[c];let d     =Infinity,dp=Infinity;ER=-1;EP=-1;
  if(l)for(let k=0;k<l.length;k++){const s=l[k];
   if(s<ns){const j=s*5,e     =runDist(sg[j],sg[j+1],sg[j+2],sg[j+3],x,y)-sg[j+4];if(e<d){d=e;ER=s;}}
   else{const j=(s-ns)*5,ex=Math.abs(x-pd[j])-pd[j+2],ey=Math.abs(y-pd[j+1])-pd[j+3];let e;
    if(ex<=0&&ey<=0)e=ex>ey?ex:ey;else{const ax=ex>0?ex:0,ay=ey>0?ey:0;e=Math.sqrt(ax*ax+ay*ay);}
    if(e<dp){dp=e;EP=s-ns;}}}
  if(EP>=0){const e=dp-apron;if(d>0&&e<d){ER=-1;return e;}EP=-1;}
  return d;};
 /* The profile: on the 2 m grid over the cells that have runs, the country over each carriageway (every node within
    half a run's width of its line, or within 1 m of it, so that a lane narrower than the grid still has its nodes),
    and the mean of it by three box passes each way, normalised by the same passes over the carriageway's mask. */
 const G=RB.grid,X0=cx0*RC,Y0=cy0*RC,NX=(cx1-cx0+1)*(RC/G)+1,NY=(cy1-cy0+1)*(RC/G)+1,A=new Float64Array(NX*NY),M=new Float64Array(NX*NY);
 for(let j=0;j<NY;j++){const y=Y0+j*G,gy=Math.min(cy1,Math.floor(y/RC));
  for(let i=0;i<NX;i++){const x=X0+i*G,gx=Math.min(cx1,Math.floor(x/RC)),l=lists[gy*CW+gx];if(!l)continue;
   let on=false;for(let k=0;k<l.length;k++){if(l[k]>=ns)continue;const q=l[k]*5;if(runDist(sg[q],sg[q+1],sg[q+2],sg[q+3],x,y)<=Math.max(sg[q+4],G/2)){on=true;break;}}
   if(!on)continue;const h=rawAt(R,x,y);A[j*NX+i]=h-HK;M[j*NX+i]=1;}}
 const pre=new Float64Array(Math.max(NX,NY)+1),rad=(RB.box-1)>>1;
 const pass=(F     ,n     ,stride     ,count     ,step     )=>{for(let r=0;r<count;r++){const o=r*step;pre[0]=0;for(let i=0;i<n;i++)pre[i+1]=pre[i]+F[o+i*stride];
  for(let i=0;i<n;i++)F[o+i*stride]=pre[Math.min(n,i+rad+1)]-pre[Math.max(0,i-rad)];}};
 for(let k=0;k<3;k++){pass(A,NX,1,NY,NX);pass(M,NX,1,NY,NX);}
 for(let k=0;k<3;k++){pass(A,NY,NX,NX,1);pass(M,NY,NX,NX,1);}
 for(let k=0;k<A.length;k++)A[k]=M[k]>0?A[k]/M[k]:0;
 rampToDecks(sim,A,M,NX,NY,X0,Y0,G,sg,ns);
 rampToOverDecks(sim,A,M,NX,NY,X0,Y0,G,sg,ns);
 const prof=(x     ,y     )=>{let fx=(x-X0)/G,fy=(y-Y0)/G;if(fx<0)fx=0;else if(fx>NX-1)fx=NX-1;if(fy<0)fy=0;else if(fy>NY-1)fy=NY-1;
  let i=Math.floor(fx),j=Math.floor(fy);if(i>NX-2)i=NX-2;if(j>NY-2)j=NY-2;const u=fx-i,v=fy-j,k=j*NX+i;
  const p=A[k]+(A[k+1]-A[k])*u,q=A[k+NX]+(A[k+NX+1]-A[k+NX])*u;return p+(q-p)*v;};
 /* The tiles: a cell has one where the bed changes the ground in it, which is wherever its carriageway is, and out
    from it wherever the country is further from the road's level than the 1:2 slope allows. That is worked out at the
    tile's nodes, and holds between them: between nodes the profile and the distance are bilinear (as read), and the
    country is within E of its own bilinear reading, E the most the cell's features bend in a metre (a feature's
    h (1 - q)^2 bends at most 8 |h| / r^2 per metre squared, so a bilinear reading a metre apart misses it by no more
    than 2 |h| / r^2: (1/8)(f_xx + f_yy) over a square of side 1). A bilinear function is greatest at a node of its
    square, so where at every node the country is within the slope's reach by E, it is everywhere in the cell, and the
    cell is left as the country. (On a bake at another spacing than a metre E is scaled by its square.) */
 const cell=new Int32Array(shared(R.w*R.h*4)).fill(-1),Z=[],D=[],Q=[],DR=[],VW=[];let nt=0;
 const nz=new Float64Array(81),nd=new Float64Array(81),nc=new Int8Array(81),qf=new Uint8Array(4),k2=RB.slope,sb=R.bake!==null?Math.max(1,R.bake.B.s*R.bake.B.s):1;
 const ndr=new Float64Array(81),nvw=new Float64Array(81),ncr=new Float64Array(81),npz=new Float64Array(81);   // npz: a pad's level at the node, NaN off pads
 const ndz=new Float64Array(81);
 for(let gy=cy0;gy<=cy1;gy++)for(let gx=cx0;gx<=cx1;gx++){const c=gy*CW+gx,dl=dlists!==null?dlists[c]:undefined;if(!lists[c]&&dl===undefined)continue;
  let near=false;
  for(let j=0;j<9;j++)for(let i=0;i<9;i++){const x=gx*RC+i,y=gy*RC+j,d=edge(c,x,y);nd[j*9+i]=d;npz[j*9+i]=EP>=0?pd[EP*5+4]:NaN;if(d<fade)near=true;
   /* (Lie of the land) the drain of the carriageway this node is nearest, unless a wall is within `clear` of its ditch,
      or another road's carriageway within `mouth` (a junction's mouth: its ditches are piped under it and its corners
      graded level for the turning traffic, a bellmouth; a car cutting the corner meets the verge, not a ditch) */
   let dr=ER>=0?sdr[ER]:0,vw=ER>=0?svw[ER]:0;
   /* (the carriageway's own nodes as well. A cell across its edge reads the drain between a node on the road and one off
      it, and a node on the road that kept its ditch beside one piped in a junction's mouth laid a sliver of ditch along
      the edge, ending in a face where the country stood higher: on the first night's town a corner with a hummock on it
      had a face of 0.46 m in a quarter of a metre, and test-63-fixes's patrol car, turning there, held its wheels to it) */
   if(dr>0&&d<drainReach(dr,vw)+.5&&nearWall(x,y,DRN.clear))dr=0;
   if(dr>0){const l=lists[c],own=srd[ER];if(l)for(let k=0;k<l.length;k++){const q=l[k];if(q>=ns||srd[q]===own)continue;const j=q*5;if(runDist(sg[j],sg[j+1],sg[j+2],sg[j+3],x,y)-sg[j+4]<DRN.mouth){dr=0;break;}}}
   ndr[j*9+i]=dr;nvw[j*9+i]=dr>0?vw:0;
   /* (Roads) the crown at a node on a carriageway: its fall times how far in from the nearer edge, to the middle; eased
      out within the crown's mouth of another road's carriageway (level in the junction itself) */
   let cr=0;
   if(d<0&&ER>=0&&scf[ER]>0){cr=scf[ER]*Math.min(-d,sg[ER*5+4]);const l=lists[c],own=srd[ER];let m=Infinity;
    if(l)for(let k=0;k<l.length;k++){const q=l[k];if(q>=ns||srd[q]===own)continue;const jq=q*5,e=runDist(sg[jq],sg[jq+1],sg[jq+2],sg[jq+3],x,y)-sg[jq+4];if(e<m)m=e;}
    if(m<CRN.mouth)cr*=Math.max(0,m)/CRN.mouth;}
   ncr[j*9+i]=cr;
   /* (The motorway) the designed roads' level here, NaN where they leave the country as it is */
   ndz[j*9+i]=dl!==undefined?designAt(DS,dl,x,y,rawAt(R,x,y)-HK):NaN;if(ndz[j*9+i]===ndz[j*9+i])near=true;}
  if(!near)continue;
  for(let j=0;j<9;j++)for(let i=0;i<9;i++){const k=j*9+i;nz[k]=npz[k]===npz[k]?npz[k]:prof(gx*RC+i,gy*RC+j)+ncr[k];
   /* a designed road's earthworks are the ground wherever they change it, but on another road's carriageway or a house's
      pad (a crossing road's approach meets its deck beyond the cutting); where they leave it, and no other road's bed
      reaches, the node is the country, so a node between the two is read between the earthworks and the country */
   if(dl!==undefined){const zd=ndz[k];
    if(zd===zd){if(nd[k]>0&&!(npz[k]===npz[k])){nz[k]=zd;nd[k]=-1;ndr[k]=0;nvw[k]=0;}}
    else if(nd[k]>=fade){nz[k]=rawAt(R,gx*RC+i,gy*RC+j)-HK;}}}
  let E=0;{const l=R.g[gy*R.w+gx];if(l)for(let k=0;k<l.length;k++){const q=l[k];if(KEEP[q.micro]!==1)E+=2*Math.abs(q.h)/(q.r*q.r);}}E*=sb;
  /* by quarters (4 m, 25 nodes each): heightAt in a quarter the bed leaves alone sums the country at once */
  for(let k=0;k<81;k++){nz[k]=Math.fround(nz[k]);nd[k]=Math.fround(nd[k]>fade+1?fade+1:nd[k]);nc[k]=-1;ndr[k]=Math.fround(ndr[k]);nvw[k]=Math.fround(nvw[k]);}
  /* (Lie of the land) a node within a drain's reach is changed: its verge and its ditch are the road's */
  const changes=(k     )=>{const d=nd[k];if(d<=0)return true;if(d>=fade)return false;
   if(ndr[k]>0&&d<drainReach(ndr[k],nvw[k])+.5)return true;
   if(nc[k]<0){const zg=rawAt(R,gx*RC+(k%9),gy*RC+Math.floor(k/9))-HK;nc[k]=Math.abs(zg-nz[k])>k2*d-Math.min(k2*d,RB.round)-E-1e-6?1:0;}return nc[k]===1;};
  let used=0;
  for(let b=0;b<2;b++)for(let a=0;a<2;a++){let u=false;for(let j=4*b;j<=4*b+4&&!u;j++)for(let i=4*a;i<=4*a+4;i++)if(changes(j*9+i)){u=true;break;}
   qf[b*2+a]=u?1:0;if(u)used++;}
  if(!used)continue;
  cell[gy*R.w+gx]=nt++;for(let k=0;k<81;k++){Z.push(nz[k]);D.push(nd[k]);if(anyDrain){DR.push(ndr[k]);VW.push(nvw[k]);}}for(let k=0;k<4;k++)Q.push(qf[k]);}
 if(nt===0)return null;
 const zr=new Float32Array(shared(nt*81*4)),dd=new Float32Array(shared(nt*81*4)),top4=new Float32Array(shared(nt*16)),quar=new Uint8Array(shared(nt*4));
 zr.set(Z);dd.set(D);quar.set(Q);
 /* (Lie of the land) the drains' depth and verge at each node, or null where no road on the map is drained */
 let drA=null,vwA=null;if(anyDrain){drA=new Float32Array(shared(nt*81*4));vwA=new Float32Array(shared(nt*81*4));drA.set(DR);vwA.set(VW);}
 /* each tile with a drain in it (groundFineIn: where the ground has edges finer than a footing's lattice) */
 let drT=null;if(drA!==null){drT=new Uint8Array(nt);for(let t=0;t<nt;t++)for(let k=t*81,e=k+81;k<e;k++)if(drA[k]>0){drT[t]=1;break;}}
 /* each 4 m quarter's highest node of the profile as read (bilinear never exceeds its nodes), for the sight march */
 let maxTop=-Infinity;for(let t=0;t<nt;t++)for(let b=0;b<2;b++)for(let a=0;a<2;a++){let m=-Infinity;for(let j=4*b;j<=4*b+4;j++)for(let i=4*a;i<=4*a+4;i++){const v=zr[t*81+j*9+i];if(v>m)m=v;}
  top4[t*4+b*2+a]=m;if(m>maxTop)maxTop=m;}
 /* (soak fix) each tile's highest over the quarters it changes: a line's bound over the beds it crosses (groundHit) */
 const ttop=new Float32Array(shared(nt*4));for(let t=0;t<nt;t++){let m=-Infinity;for(let q=0;q<4;q++)if(quar[t*4+q]===1&&top4[t*4+q]>m)m=top4[t*4+q];ttop[t]=m;}
 const B={src:sim.relief,ver:sim._reliefVer,mw:MW,mh:MH,n0:sim.relief.length,gw:R.w,gh:R.h,cell,nt,zr,dd,quar,top4,ttop,maxTop,
  k:RB.slope,round:RB.round,full:RB.full,fade,gone:new Set(),runs:ns,maxCut:0,maxFill:0,cutM3:0,fillM3:0,
  dr:drA,vw:vwA,drT,vfall:DRN.vfall,dig:DRN.dig};
 /* What the bed did on the carriageway (each node a square metre; a tile's far row and column are the next tile's). */
 for(let gy=cy0;gy<=cy1;gy++)for(let gx=cx0;gx<=cx1;gx++){const t=cell[gy*R.w+gx];if(t<0)continue;
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){const k=t*81+j*9+i;if(dd[k]>0)continue;const h=rawAt(R,gx*RC+i,gy*RC+j),f=zr[k]-(h-HK);
   if(f>0){B.fillM3+=f;if(f>B.maxFill)B.maxFill=f;}else{B.cutM3-=f;if(-f>B.maxCut)B.maxCut=-f;}}}
 /* The features a bed has graded away where they lie: a hollow filled under a road is not one to lie in (reliefNear). */
 for(const p of sim.relief){if(KEEP[p.micro]===1)continue;const gx=Math.floor(p.x/RC),gy=Math.floor(p.y/RC);if(gx<0||gy<0||gx>=CW||gy>=CH)continue;
  const t=cell[gy*R.w+gx];if(t<0)continue;const h=rawAt(R,p.x,p.y),z=bedAt(B,t,gx,gy,p.x,p.y,h,HK);
  if(Math.abs(z-h)>.5*Math.abs(p.h))B.gone.add(p);}
 return B;
}
/* The bed as index R reads it: which of its tiles a kept feature reaches (heightAt then sums the cell), and, on a baked
   relief, the bake's bounds raised by the bed's (bedBounds). Null if the bed is not for this index. */
function bedView(D     ,R     ){
 if(D.gw!==R.w||D.gh!==R.h)return null;
 const kept=new Uint8Array(D.nt);
 for(let c=0;c<D.cell.length;c++){const t=D.cell[c];if(t<0)continue;const l=R.g[c];if(l)for(let k=0;k<l.length;k++)if(KEEP[l[k].micro]===1){kept[t]=1;break;}}
 const V={B:D,kept};
 if(R.bake!==null){const W=R.bake;bakeKeep(W);bedBounds(V,W.top,W.TW,W.TH,keptRises(W.rest.keys(),W.TW,W.TH));
  W.top2.fill(-Infinity);for(let gy=0;gy<W.TH;gy++)for(let gx=0;gx<W.TW;gx++){const v=W.top[gy*W.TW+gx],k=((gy/MB)|0)*W.TW2+((gx/MB)|0);if(v>W.top2[k])W.top2[k]=v;}}
 return V;
}
/* The most a 4 m cell's ground can rise over a bed (bedMix): on the carriageway the profile and what is kept on it; out
   from it the country, or the country held down to the slope, or the road's level less the slope and what is kept,
   none of which is higher than the country's bound (g: the rises reaching the cell) or the profile's highest in the
   cell with the kept rises on it (gk). So the bound is the greater of the two. */
function bedBounds(V     ,g     ,w     ,h     ,gk     ){
 const B=V.B,cw=B.gw,T=B.top4;
 for(let c=0;c<B.cell.length;c++){const t=B.cell[c];if(t<0)continue;const gx=(c%cw)*2,gy=Math.floor(c/cw)*2;
  for(let b=0;b<2;b++)for(let a=0;a<2;a++){if(gx+a>=w||gy+b>=h||B.quar[t*4+b*2+a]===0)continue;const k=(gy+b)*w+gx+a,u=T[t*4+b*2+a]+(gk!==null?gk[k]:0);if(u>g[k])g[k]=u;}}
}
/* The kept rises reaching each 4 m cell (with half a metre for rounding), as the bounds count rises; null if none. */
function keptRises(list     ,w     ,h     ){
 let g=null;
 for(const p of list){if(!(p.h>0)||KEEP[p.micro]!==1)continue;g??=new Float64Array(w*h);const r=p.r+.5;
  for(let gx=Math.max(0,Math.floor((p.x-r)/MC));gx<=Math.min(w-1,Math.floor((p.x+r)/MC));gx++)
   for(let gy=Math.max(0,Math.floor((p.y-r)/MC));gy<=Math.min(h-1,Math.floor((p.y+r)/MC));gy++)g[gy*w+gx]+=p.h;}
 return g;
}
function bil9(A     ,k     ,fu     ,fv     ){const a=A[k],b=A[k+1],c=A[k+9],e=A[k+10],p=a+(b-a)*fu,q=c+(e-c)*fu;return p+(q-p)*fv;}
/* The ground over a bed: d metres out from the carriageway's edge, zr the profile's height, h the country's and hk
   its kept part. On the carriageway the profile; out from it the country held within zr +- d/2, easing back into the
   country from `full` to `fade`, and the country itself (h, to the bit) wherever that holds it already.
   The toe of an embankment and the top of a cutting are rounded (`round`, metres of height; less within a metre of
   the carriageway, where the slope has not yet risen that far): where the country is within that of the slope, the
   two meet in a curve, not a corner (the quadratic smooth maximum: max(a, b) + e^2 / 4m, e = m - |a - b|, which is
   max(a, b) itself once they are m apart). A corner there is a V a lattice of points can miss the bottom of (seat.js
   reads the ground under a footing every half metre), and a real toe is rounded over a metre or so. */
function bedMix(B     ,d     ,zr     ,h     ,hk     ,dr     ,vw     ){
 if(d<=0)return zr+hk;
 if(d>=B.fade)return h;
 if(dr>0)return drainMix(B,d,zr,h,hk,dr,vw);
 const zg=h-hk,g=B.k*d,lo=zr-g,hi=zr+g,m=g<B.round?g:B.round;
 if(zg>=lo+m&&zg<=hi-m)return h;
 let z;
 if(zg<zr){const e=m-Math.abs(zg-lo);z=(zg>lo?zg:lo)+(e>0?e*e/(4*m):0);}
 else{const e=m-Math.abs(zg-hi);z=(zg<hi?zg:hi)-(e>0?e*e/(4*m):0);}
 if(d>B.full){const s=(d-B.full)/(B.fade-B.full);z=zg+(z-zg)*(1-s*s*(3-2*s));}
 return z+hk;
}
/* (Lie of the land) A drained road's ground out from its edge: the verge at its fall whatever the country (cut down to it
   or made up to it), the bed's 1 in 2 shoulders from the verge's edge, and the ditch dug into that: its surface s(d) a
   flat bottom dr under the carriageway's edge from d1 to d2, rising toward the road (meeting the verge at its edge) and
   away from it at the road's class's slopes (drainShape). The ditch is the lower of the two surfaces, dug by how far
   the country stands over its bottom (full over `dig`); eased back into the country from `full` to `fade` as the
   shoulders are. */
function drainMix(B     ,d     ,zr     ,h     ,hk     ,dr     ,vw     ){
 const zg=h-hk,g=B.vfall;let z;
 if(d<=vw)z=zr-g*d;
 else{
  const zv=zr-g*vw,e=d-vw,gg=B.k*e,lo=zv-gg,hi=zv+gg,m=gg<B.round?gg:B.round;
  if(zg>=lo+m&&zg<=hi-m)z=zg;
  else if(zg<zv){const ee=m-Math.abs(zg-lo);z=(zg>lo?zg:lo)+(ee>0?ee*ee/(4*m):0);}
  else{const ee=m-Math.abs(zg-hi);z=(zg<hi?zg:hi)-(ee>0?ee*ee/(4*m):0);}
  const h3=drainShape(vw),din=h3[0],zb=zr-dr,d1=vw+(dr-g*vw)/din,d2=d1+h3[2],s=zb+(d<d1?(d1-d)*din:d>d2?(d-d2)*h3[1]:0);
  if(s<z&&zg>zb){const f=zg-zb>=B.dig?1:(zg-zb)/B.dig;z-=(z-s)*f;}
 }
 if(d>B.full){const s=(d-B.full)/(B.fade-B.full);z=zg+(z-zg)*(1-s*s*(3-2*s));}
 return z+hk;
}
/* The drain's depth and verge at a node's point (0 where the map has none). */
function drAt(B     ,k     ,fu     ,fv     ){return B.dr!==null?bil9(B.dr,k,fu,fv):0;}
function vwAt(B     ,k     ,fu     ,fv     ){return B.vw!==null?bil9(B.vw,k,fu,fv):0;}
/* The same at (x, y) in tile t of 8 m cell (gx, gy). */
function bedAt(B     ,t     ,gx     ,gy     ,x     ,y     ,h     ,hk     ){
 const u=x-gx*RC,v=y-gy*RC;let i=Math.floor(u),j=Math.floor(v);if(i>7)i=7;else if(i<0)i=0;if(j>7)j=7;else if(j<0)j=0;
 if(B.quar[t*4+(j>>2)*2+(i>>2)]===0)return h;
 const k=t*81+j*9+i,fu=u-i,fv=v-j,d=bil9(B.dd,k,fu,fv);
 if(d>=B.fade)return h;
 return bedMix(B,d,bil9(B.zr,k,fu,fv),h,hk,drAt(B,k,fu,fv),vwAt(B,k,fu,fv));
}
/* heightAt in a bed's cell (tile t, cell c of index R). */
function bedHeight(R     ,t     ,c     ,gx     ,gy     ,x     ,y     ){
 const V=R.bed,B=V.B,u=x-gx*RC,v=y-gy*RC;let i=u|0,j=v|0;if(i>7)i=7;if(j>7)j=7;   // u, v in [0, 8): x/8 and its floor are exact
 /* a quarter of the tile the bed leaves alone (layBed) is the country */
 if(B.quar[t*4+(j>>2)*2+(i>>2)]===0)return R.bake!==null?bakedAt(R.bake,c,x,y):sumAt(R.g[c],x,y);
 const k=t*81+j*9+i,fu=u-i,fv=v-j,DD=B.dd,d0=DD[k]+(DD[k+1]-DD[k])*fu,d1=DD[k+9]+(DD[k+10]-DD[k+9])*fu,d=d0+(d1-d0)*fv;
 if(d>=B.fade)return R.bake!==null?bakedAt(R.bake,c,x,y):sumAt(R.g[c],x,y);
 const Z=B.zr,z0=Z[k]+(Z[k+1]-Z[k])*fu,z1=Z[k+9]+(Z[k+10]-Z[k+9])*fu,zr=z0+(z1-z0)*fv;
 /* nothing kept reaches the cell (the usual case): the carriageway is the profile, and the country is summed plain */
 if(V.kept[t]===0)return d<=0?zr:bedMix(B,d,zr,R.bake!==null?bakedAt(R.bake,c,x,y):sumAt(R.g[c],x,y),0,drAt(B,k,fu,fv),vwAt(B,k,fu,fv));
 const h=R.bake!==null?bakedAtK(R.bake,c,x,y):sumAtK(R.g[c],x,y),hk=HK;
 return bedMix(B,d,zr,h,hk,drAt(B,k,fu,fv),vwAt(B,k,fu,fv));
}
/* The ground at (x, y) given the country's sum there (h, hk kept): the bed's where (x, y) is in one of its cells. */
function bedOver(R     ,V     ,x     ,y     ,h     ,hk     ){
 const gx=Math.floor(x/RC),gy=Math.floor(y/RC);if(gx<0||gy<0||gx>=R.w||gy>=R.h)return h;
 const B=V.B,t=B.cell[gy*R.w+gx];return t<0?h:bedAt(B,t,gx,gy,x,y,h,hk);
}
/* The ground at (x, y) in a quarter of tile t (8 m cell (cx, cy)) that the bed changes: as groundAtBed, the tile known. */
function groundInQuarter(F     ,kp     ,list     ,nl     ,x     ,y     ,B     ,t     ,cx     ,cy     ,base     ){
 const u=x-cx*RC,v=y-cy*RC;let i=Math.floor(u),j=Math.floor(v);if(i>7)i=7;else if(i<0)i=0;if(j>7)j=7;else if(j<0)j=0;
 const k=t*81+j*9+i,fu=u-i,fv=v-j,D=B.dd,d=bil9(D,k,fu,fv);
 /* (soak fix) on the carriageway the ground is the profile and what is kept on it (bedMix): the country's own sum is not
    wanted there, only its kept part, the same numbers in the same order (the sight march samples a road every 0.4 m) */
 if(d<=0){let hk=0;for(let m=0;m<nl;m++){const ii=list[m];if(kp[ii]!==1)continue;const jj=ii*5;const q=((x-F[jj])**2+(y-F[jj+1])**2)/F[jj+4];if(q<1)hk+=F[jj+3]*(1-q)**2;}return bil9(B.zr,k,fu,fv)+hk;}
 let h=0,hk=0;
 for(let m=0;m<nl;m++){const ii=list[m],jj=ii*5;const q=((x-F[jj])**2+(y-F[jj+1])**2)/F[jj+4];if(q<1){const w=F[jj+3]*(1-q)**2;h+=w;if(kp[ii]===1)hk+=w;}}
 h=base+h;
 if(d>=B.fade)return h;
 return bedMix(B,d,bil9(B.zr,k,fu,fv),h,hk,drAt(B,k,fu,fv),vwAt(B,k,fu,fv));
}
/* groundHit for a line that crosses a bed's cell: the march of P.groundHit, with the bed in each sample (groundAtBed)
   and in each cell's bound (bedBounds, in reliefMaxIndex; and here for the cell's own features). nn features near the
   line are in K.near; ceiling bounds the whole line. */
function bedHit(sim     ,K     ,R     ,V     ,a     ,b     ,cap     ,nn     ,ceiling     ,btop     ){
 const dz=b.z-a.z,capped=cap!==undefined&&cap!==null,dx=b.x-a.x,dy=b.y-a.y,F=K.f,near=K.near,kp=K.kp,BT=V.B.top4,BCL=V.B.cell,QU=V.B.quar;
 {let ck=0;for(let k=0;k<nn;k++){const i=near[k];if(kp[i]===1&&F[i*5+3]>0)ck+=F[i*5+3];}const u=btop+ck;if(u>ceiling)ceiling=u;}
 if(a.z>ceiling&&b.z>ceiling)return null;
 const n=Math.max(1,Math.ceil(dist(a,b)/.4));
 const M=blocks(sim.reliefMaxIndex()),MW=M.w,MH=M.h,G=M.g,W2=M.w2,G2=M.g2,BC=MB*MC,sub=K.sub;
 let previous=0,hit=-1,i=0,open=-1;
 while(i<=n){
  if(capped&&previous>=cap)return null;
  const t=i/n,x=a.x+dx*t,y=a.y+dy*t;
  const gx=Math.floor(x/MC),gy=Math.floor(y/MC);
  if(gx>=0&&gy>=0&&gx<MW&&gy<MH){
   const zi=a.z+dz*t;
   if(i>open){
    const bx=(gx/MB)|0,by=(gy/MB)|0;
    let tx=Infinity,ty=Infinity;
    if(dx>0)tx=((bx+1)*BC-a.x)/dx;else if(dx<0)tx=(bx*BC-a.x)/dx;
    if(dy>0)ty=((by+1)*BC-a.y)/dy;else if(dy<0)ty=(by*BC-a.y)/dy;
    const bLast=Math.min(n,Math.max(i,Math.floor(Math.min(tx,ty,1)*n)));
    const top=G2[by*W2+bx],zl=a.z+dz*(bLast/n);
    if(Math.min(zi,zl)>top+1e-6*(1+top)){previous=bLast/n;i=bLast+1;continue;}
    open=bLast;
   }
   let tx=Infinity,ty=Infinity;
   if(dx>0)tx=((gx+1)*MC-a.x)/dx;else if(dx<0)tx=(gx*MC-a.x)/dx;
   if(dy>0)ty=((gy+1)*MC-a.y)/dy;else if(dy<0)ty=(gy*MC-a.y)/dy;
   const iLast=Math.min(n,Math.max(i,Math.floor(Math.min(tx,ty,1)*n)));
   const top=G[gy*MW+gx],zl=a.z+dz*(iLast/n);
   if(Math.min(zi,zl)>top+1e-6*(1+top)){previous=iLast/n;i=iLast+1;continue;}
   const x0=gx*MC-.5,x1=x0+MC+1,y0=gy*MC-.5,y1=y0+MC+1;
   let ns=0,top2=0,topk=0;
   for(let k=0;k<nn;k++){const j=near[k]*5,px=F[j],py=F[j+1],ex=px<x0?x0-px:px>x1?px-x1:0,ey=py<y0?y0-py:py>y1?py-y1:0;
    if(ex*ex+ey*ey<=F[j+4]*(1+1e-6)){sub[ns++]=near[k];if(F[j+3]>0){top2+=F[j+3];if(kp[near[k]]===1)topk+=F[j+3];}}}
   /* this 4 m cell is a quarter of a bed's tile: if the bed changes anything in it (layBed), its bound (bedBounds) is
      its profile's highest there with the kept rises, and its samples are the bed's; if not, the country's */
   let qt=-1;
   {const c8=(gy>>1)*R.w+(gx>>1),tb=c8<BCL.length?BCL[c8]:-1,qi=tb*4+(gy&1)*2+(gx&1);if(tb>=0&&QU[qi]===1){qt=tb;const u=BT[qi]+topk;if(u>top2)top2=u;}}
   if(Math.min(zi,zl)>top2+1e-6*(1+top2)){previous=iLast/n;i=iLast+1;continue;}
   for(;i<=iLast;i++){
    const t=i/n;
    if(capped&&previous>=cap)return null;
    if(a.z+dz*t<=(qt>=0?groundInQuarter(F,kp,sub,ns,a.x+dx*t,a.y+dy*t,V.B,qt,gx>>1,gy>>1,0):groundAt(F,sub,ns,a.x+dx*t,a.y+dy*t))){hit=i;break;}
    previous=t;
   }
   if(hit>=0)break;
   continue;
  }
  if(a.z+dz*t<=groundAtBed(F,kp,near,nn,x,y,R,V,0)){hit=i;break;}
  previous=t;i++;
 }
 if(hit<0)return null;
 const t=hit/n;
 let lo=previous,hi=t;
 for(let j=0;j<8;j++){const m=(lo+hi)/2;if(a.z+dz*m<=groundAtBed(F,kp,near,nn,a.x+dx*m,a.y+dy*m,R,V,0))hi=m;else lo=m;}
 return{t:hi};
}
/* Indexed loop, explicit result objects instead of spreads, and the terrain probe is capped
   at the nearest solid already found: ground beyond that point can never win, so there is no
   reason to keep marching the height field. */
/* (Glass) a ray is a line of sight (what a man sees, what he is seen by, what covers him from it): it goes through a
   clear thing, a pane. Asked for what stops a thing in flight (solid: a grenade), it meets the pane. */
P.ray=function(a     ,b     ,ignore=null,solid=false){
 let nearest=null;const cands=this.collisionCandidates(a,b);
 for(let i=0;i<cands.length;i++){const o=cands[i];
  if(o===ignore||o.clear&&!solid)continue;
  const hit=segmentBox(a,b,this.worldBox(o));
  if(hit&&(!nearest||hit.t<nearest.t))nearest=hit.nx===undefined?{t:hit.t,axis:hit.axis,o}:{t:hit.t,axis:hit.axis,o,nx:hit.nx,ny:hit.ny};}   // (Boxes that turn) a turned face's normal goes with it
 const ground=this.groundHit(a,b,nearest?nearest.t:undefined);
 if(ground&&(!nearest||ground.t<nearest.t))nearest={t:ground.t,o:{material:'earth',terrain:true,hp:Infinity}};
 return nearest;};
/* Raised onto the ground he stands on. The height was looked up once for each box, ten lookups of one point a
   call, and every box was copied to change its z; the projectile pass asks for every man's boxes for every
   round in flight, about 1,200 calls a step in the battalion landing. The boxes are this call's own (wounds.js
   builds them new), so the ground is looked up once and added in place: the same sum on the same boxes. */
/* Living 1b (F), a man lying down lies along the ground (S.lyingBodyModel). A standing or crouching man's boxes are all
   over his feet, so the ground at his feet is right for every one of them. A man lying down is 1.8 m of him along the
   ground, his head 0.62 m one way from his middle and his feet as far the other (wounds.js), and all of it was raised
   by the ground at his middle: lying up a slope his head went into the hill and his feet hung in the air behind him;
   lying down one, the other way about. Sampled every half second over two minutes of the bluffs and the cove landings
   (two seeds each, every man lying down; scratchpad fwork/lie3.cjs), the head box was more than 10 cm into the ground
   under it in 5-14 % of samples and wholly under it in 3-12 %, more than 30 cm over it in 17-23 %, and a leg box was
   more than 20 cm up in 5-16 %. Each box of a man lying down now stands on the ground under its own middle, so the body
   follows the ground along its length, as a body on the ground does (and as the drawn ragdolls lie: ragdoll.js puts
   each joint on the ground under it). Then none of those, and on the cove's steepest banks the head reaches 10 cm into
   the bank at an end of it in 0.1-4 % of samples: a box is level, a bank is not. Switched off, every box is raised by
   the ground at his middle, as before. */
const LIE={on:true};
S.lyingBodyModel=LIE;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('lyingBodyModel'))L.push('lyingBodyModel');}
P.bodyVolumes=function(u     ){const boxes=body.call(this,u);if(boxes.length){
 if(LIE.on&&u.posture==='prone'){for(let i=0;i<boxes.length;i++){const b=boxes[i];b.z=b.z+this.heightAt(b.x,b.y);}return boxes;}
 const g=this.heightAt(u.x,u.y);for(let i=0;i<boxes.length;i++){const b=boxes[i];b.z=b.z+g;}}return boxes;};
/* Asked for every edge the router opens. The heights and the wire come from the router's per-search
   cell cache while it is running (operations.js, slots 0 and 1), and the wire is counted rather than
   filtered into a new array per edge: a trench map has seventy belts of it, and every edge of every
   search walked all seventy. The arithmetic is the same, in the same order. */
P.wireCount=function(x     ,y     ){let n=0;for(const z of this.zones)if(z.type==='wire'&&Math.hypot(z.x-x,z.y-y)<z.r)n++;return n;};
/* A wrapper of routeCost declares `.layer` (operations.js pathTo, THE CONTRACT; UPDATE-ENGINE-60.md) or the route
   search prices every edge through the whole chain again, about 2.5 times slower; test-engine-60-routes.cjs names the
   file that breaks the chain. */
/* (High ground) A man's route is priced by the time its slope costs him, by the law he walks it by (S.slopeWalk, below):
   a step of length d rising dh costs d / f(dh / d) - d over the flat, so a climb is dearer than the same descent and a
   mountainside dearer than a rise, and a route goes round a hill as a walker's does. It was 3 |dh|, the time under the
   old 1 / (1 + 3 |s|). A vehicle's is as it was. */
P.routeCost=function(u     ,a     ,b     ,vehicle     ){const m=this._pathCell;const hb=(m?m(0,b.x,b.y,this.heightAt):this.heightAt(b.x,b.y)),ha=(m?m(0,a.x,a.y,this.heightAt):this.heightAt(a.x,a.y));const wire=m?m(1,b.x,b.y,this.wireCount):this.wireCount(b.x,b.y);
 if(!vehicle&&SLOPEWALK.on)return (S.slopeTimeOf?S.slopeTimeOf(this,u):S.slopeTime)(hb-ha,a.x!==b.x&&a.y!==b.y?Math.SQRT2:1)+wire*4;
 const slope=Math.abs(hb-ha);return slope*(vehicle?6:3)+wire*4;};
/* Engine 6.0: for the route search (operations.js), the cost is the slope of the step times k, plus a number for the
   cell stepped into — the wire on it, counted from the wire alone, picked out of the zones once per search: a
   village's zones are groves, rubble and mud, often with no wire among them, and every new cell walked all of them.
   The same zones in the same order, so the same count; null, none at all. A belt whose square round it does not hold
   the cell is passed by without its distance: Math.hypot is never less than the larger of its two sides (it is that
   side times a square root of one or more), so such a belt could not have been counted. */
const coreWire=P.wireCount;
P.routeCost.base={prepare(u     ,vehicle     ){
 let cell     =function(           x     ,y     ){return (+this.wireCount(x,y))*4;};
 if(this.wireCount===coreWire){const wire=this.zones.filter((z     )=>z.type==='wire'),n=wire.length;cell=n?function(x     ,y     ){let c=0;for(let i=0;i<n;i++){const z=wire[i],dx=z.x-x,dy=z.y-y;if(Math.abs(dx)<z.r&&Math.abs(dy)<z.r&&Math.hypot(dx,dy)<z.r)c++;}return c*4;}:null;}
 /* (Over the snow 7.281) the slope priced by the way he goes over it: a walker's by Tobler, a man on skis by the ski law
    (oversnow.ts S.slopeTimeOf) */
 return{k:vehicle?6:3,height:this.heightAt,cell,slope:!vehicle&&SLOPEWALK.on?(S.slopeTimeOf?S.slopeTimeOf(this,u):S.slopeTime):null};
}};
/* The wire is looked for with the same either-axis screen as operations.js's zones: no hypot for a belt that is
   further than its radius along x or y. */
/* (High ground) The slope of his way slows him as it slows a walker: Tobler's hiking function (Tobler 1993, fitted to
   Imhof's marching tables), v = 6 e^(-3.5 |s + 0.05|) km/h with s the rise over the run along his way, as a share of
   his pace on the flat, e^(-3.5 (|s + 0.05| - 0.05)); its fastest, a 5 % descent, held at his own pace (a man keeps the
   pace he is given). A 10 % climb 0.70 of it, a 25 degree climb (s 0.47) 0.19 and the same descent 0.27. It was
   1 / (1 + 3 |s|), the same up as down: 0.77 at 10 %, 0.41 on 25 degrees either way, which a mountain made plain. */
const SLOPEWALK=S.slopeWalkModel={on:true,k:3.5,s0:.05};
/* The share of his pace on the flat he keeps on a slope s (rise over run along his way). */
S.slopeWalk=(s     )=>s<=0&&s>=-2*SLOPEWALK.s0?1:Math.min(1,CinderDMath.exp(-SLOPEWALK.k*(Math.abs(s+SLOPEWALK.s0)-SLOPEWALK.s0)));   // the level and gentle descents are his pace, without the exponential
/* ...and the time a step of length d rising dh costs him over the same step on the flat, in metres of flat walking. */
S.slopeTime=(dh     ,d     )=>{const f=S.slopeWalk(dh/d);return d/f-d;};
P.movementFactor=function(u     ){const next=u.path[0]||u,wire=this.zones.some((z     )=>z.type==='wire'&&Math.abs(z.x-u.x)<z.r&&Math.abs(z.y-u.y)<z.r&&dist(z,u)<z.r)?.3:1;
 /* off: the old rule, worked as it was worked (a division, not a product by its reciprocal: the last bit) */
 if(!SLOPEWALK.on){const slope=Math.abs(this.heightAt(next.x,next.y)-this.heightAt(u.x,u.y))/Math.max(.1,dist(u,next));return move.call(this,u)*(u.posture==='crouch'?.67:1)/(1+slope*3)*wire;}
 const s=(this.heightAt(next.x,next.y)-this.heightAt(u.x,u.y))/Math.max(.1,dist(u,next));
 return move.call(this,u)*(u.posture==='crouch'?.67:1)*S.slopeWalk(s)*wire;};
P.safeCover=function(u     ,threat     ,desired     ,defensive=false){const choices=[];for(const o of this.solids()){if(o.z>1.5||dist(o,u)>16)continue;for(const side of [-1,1])for(const axis of ['x','y']){const p     ={x:o.x,y:o.y};if(o.yaw){const c=CinderDMath.cos(o.yaw),s=CinderDMath.sin(o.yaw),k=side*((axis==='x'?o.w:o.d)/2+.85);if(axis==='x'){p.x+=k*c;p.y+=k*s;}else{p.x-=k*s;p.y+=k*c;}}else p[axis]+=side*((axis==='x'?o.w:o.d)/2+.85);if(this.blocked(p.x,p.y,.3)||this.units.some((v     )=>v!==u&&v.alive&&v.tacticalGoal&&dist(v.tacticalGoal,p)<1))continue;const low=threat&&this.ray({...threat,z:this.heightAt(threat.x,threat.y)+1.5},{...p,z:this.heightAt(p.x,p.y)+.65});if(threat&&!low)continue;const fire=!threat||this.sight({...u,...p,posture:'stand'},threat);choices.push({...p,id:o.id,score:dist(u,p)*.4+dist(p,desired||u)*.6+(fire?0:defensive?1:6)-(low?4:0)-this.heightAt(p.x,p.y)*.3});}}
 choices.sort((a,b)=>a.score-b.score);for(const p of choices.slice(0,3)){const route=this.pathTo(u,p);if(route.length||dist(u,p)<1)return{...p,route};}return null;};
P.setStance=function(ids     ,stance     ){if(!['auto','stand','crouch','prone'].includes(stance))return;for(const u of this.units)if(u.alive&&ids.includes(u.id)){u.stanceOrder=stance;if(stance!=='auto')u.posture=stance;}};
/* A site may say how it lies (Honours 2.8): its own width and depth — a wall turned to face the way
   the enemy is, rather than always east-west — the side its builder works from (the side away from
   the enemy), and further parts (the return of an L-shaped fighting position). Without them a site
   is what it always was. */
P.startBuild=function(u     ,type     ,p     ){const f=fixtures[type];if(!f||!u?.alive||u.weapon!=='ENGINEER'||u.buildSite||this.supplies[u.team]<f.cost)return false;
 const fw=p.w||f.w,fd=p.d||f.d;
 if(p.x<4||p.y<4||p.x>this.map.w-4||p.y>this.map.h-4||this.solids().some((o     )=>Math.abs(p.x-o.x)<(o.w+fw)/2+.5&&Math.abs(p.y-o.y)<(o.d+fd)/2+.5)||this.sites.some((o     )=>dist(o,p)<(p.near||5))||this.units.some((v     )=>v.alive&&Math.abs(v.x-p.x)<fw/2+.4&&Math.abs(v.y-p.y)<fd/2+.4)||this.sectors.some((s     )=>dist(s,p)<3))return false;
 const work=p.work||{x:p.x,y:p.y+fd/2+1.2},path=this.pathTo(u,work);if(!path.length&&dist(u,work)>1.8)return false;const site={...p,w:fw,d:fd,type,team:u.team,progress:0,builder:u.id,work,status:'APPROACH'};this.sites.push(site);this.supplies[u.team]-=f.cost;u.buildSite=site;u.path=path;u.goal=work;return true;};
P.cancelBuild=function(u     ){const s=u.buildSite;if(!s)return;this.supplies[u.team]+=Math.floor(fixtures[s.type].cost*(1-s.progress)*.75);this.sites=this.sites.filter((v     )=>v!==s);u.buildSite=null;u.path=[];this.engineering.cancelled++;};
/* Work set aside. An enemy in sight and close is not something a man carries on digging through with
   his rifle slung: he puts the work down and fights, the site keeps what has been done, and he goes
   back to it when it has been quiet for a while. He used to crouch beside a half-dug scrape, doing
   nothing at all, while the enemy walked up to him. */
P.setWorkAside=function(u     ){
 const s=u.buildSite;if(!s)return;
 s.aside=true;s.status='SET ASIDE';u.workAside=s;u.buildSite=null;u.path=[];u.goal=null;u.commitUntil=0;
};
P.resumeWork=function(u     ){
 const s=u.workAside;
 if(!s)return;
 if(!this.sites.includes(s)){u.workAside=null;return;}
 if((u.seen||[]).length||(u.suppression||0)>.2||this.time-(u.memory?.time??-99)<8||u.buildSite)return;
 const path=this.pathTo(u,s.work);
 if(!path.length&&dist(u,s.work)>1.8)return;
 s.aside=false;s.status='APPROACH';u.buildSite=s;u.workAside=null;u.path=path;u.goal=s.work;
};
P.thinkUnit=function(u     ){if(u.buildSite){this.perceive(u);if(u.suppression>.6||!u.alive){this.cancelBuild(u);}else if(u.buildSite.status==='UNDER FIRE'&&!(this.forcedMan&&this.forcedMan(u))){this.setWorkAside(u);}else{u.posture='crouch';u.intent='Engineer: '+u.buildSite.status.toLowerCase()+' '+u.buildSite.type;return;}}
 if(u.workAside&&u.alive){this.resumeWork(u);if(u.buildSite){u.posture='crouch';u.intent='Engineer: back to the '+u.buildSite.type;return;}}
 think.call(this,u);if(!u.alive)return;const managed=this.aiControls(u);
 if(managed&&u.weapon==='ENGINEER'&&!u.seen.length&&u.suppression<.2&&this.time>(u.nextBuild||15)&&(!this.sectionAllowsWork||this.sectionAllowsWork(u))&&!(this.facilityProjects||[]).some((p     )=>p.team===u.team&&!p.done)){
  /* What to build, where and facing which way is the pioneer's plan (engineering.js, Honours 2.8). The
     old choice — sandbags or a barricade at random, three metres east or west of wherever he stood,
     long side east-west — is kept only for the stacks that do not load it. */
  if(this.engineerWork){if(this.engineerWork(u))return;}
  else{u.nextBuild=this.time+20;const plan=this.plans[u.squad],type=this.units.some((v     )=>v.team===u.team&&!v.dead&&v.vitals.bleed>.001&&dist(v,u)<15)?'aidpost':plan?.state==='DEFEND'?'emplacement':this.random()<.5?'sandbags':'barricade';if(this.startBuild(u,type,{x:u.x+(this.bases[u.team]<this.map.w/2?3:-3),y:u.y}))return;}}
 /* Posture and displacement belong to the soldier arbiter (ai-soldier.js) when it is loaded: it
    chooses the lowest position he can see from, and moves him when his drill says. */
 if(this.aiThink){if(u.brain)u.brain.mode=u.suppression>.55?'SURVIVE':u.seen.length?'ENGAGE':u.memory?'INVESTIGATE':'MANEUVER';return;}
 if(u.stanceOrder!=='auto')u.posture=u.stanceOrder;else if(u.suppression>.55)u.posture='prone';else if(u.seen.length){u.posture=u.path.length?'crouch':u.weapon==='MG'||u.weapon==='MARKSMAN'?'prone':'crouch';const target=this.entity(u.seen[0]);if(target&&!this.sight(u,target)&&u.suppression<.4)u.posture='stand';}else u.posture=u.path.length?'stand':'crouch';
 u.brain.mode=u.suppression>.55?'SURVIVE':u.seen.length?'ENGAGE':u.memory?'INVESTIGATE':'MANEUVER';
 if(managed&&u.seen.length&&!u.path.length&&this.time-u.brain.lastRelocate>12&&u.suppression>.35){const c=this.safeCover(u,u.memory,u,true);if(c&&dist(c,u)>1){u.commitUntil=0;this.assignTactical(u,c,'Displacing from exposed firing position',c);u.brain.lastRelocate=this.time;}}
};
/* The emplacement he fires from, if he is at one: standing still at it he is braced on it, and most of his tiredness is
   off his aim. Asked here for the shot, and by fire-modes.js for the spread a man expects of his next round. */
/* Speed 7.3 (fire): asked at every pull of the trigger, held or not, it looked at every object on the field (two thousand
   in a big skirmish) for the few emplacements. With S.speedFire on, the emplacements are listed once, in the order of
   the objects, and the same question is asked of them, so the first that answers is the same one. The list is made
   again each step and whenever the objects are not the same list or not as many: an emplacement is an object given
   that fixture as it is made (dug here, raised by the modes), and objects are only added or the list replaced. Off,
   every object, as before. */
const SPD=S.speedFire=S.speedFire||{on:true};
if(SPD.emplacements===undefined)SPD.emplacements=true;
const isEmplacement=(o     )=>o.fixture==='emplacement';
P.emplacementFor=function(u     ){
 if(SPD.on===true&&SPD.emplacements!==false){
  /* Room: the registry's list (fixtures.js), as the aid posts' (medical.js aidCandidates): the same objects in the same
     order, without walking all of them every step a man shoots. */
  if(this.fixtureList)return this.fixtureList('emplacement').find((o     )=>o.fixture==='emplacement'&&o.hp>0&&dist(u,o)<3.5);
  const objs=this.objects;let E=this._emplacements;
  if(!E||E.src!==objs||E.n!==objs.length||E.tick!==this.tick)E=this._emplacements={src:objs,n:objs.length,tick:this.tick,list:objs.filter(isEmplacement)};
  return E.list.find((o     )=>o.fixture==='emplacement'&&o.hp>0&&dist(u,o)<3.5);
 }
 return this.objects.find((o     )=>o.fixture==='emplacement'&&o.hp>0&&dist(u,o)<3.5);
};
P.shoot=function(u     ,target     ){if(u.buildSite)return;const f=this.emplacementFor(u);u.braced=!!f&&!u.path.length;const fatigue=u.fatigue;if(f&&!u.path.length)u.fatigue*=.3;shoot.call(this,u,target);u.fatigue=fatigue;};
P.step=function(dt     ){if(this.result)return;if(RB.on){const R=this._reliefIdx;if(R&&(R.rd!==(this.roads||null)||R.nb!==bridgeCount(this)))this._reliefIdx=null;}step.call(this,dt);for(const s of [...this.sites]){if(s.bags)continue;const u=this.unitById(s.builder);if(s.aside){if(!u||!u.alive||u.workAside!==s)this.sites=this.sites.filter((v     )=>v!==s);continue;}if(!u.alive){this.cancelBuild(u);continue;}if(u.suppression>.35||(u.seen||[]).some((id     )=>{const e=this.entity(id);return e&&dist(e,u)<60;})){s.status='UNDER FIRE';continue;}if(dist(u,s.work)>1.8){s.status='APPROACH';continue;}u.path=[];s.status='BUILDING';s.progress+=dt/fixtures[s.type].time;if(s.progress>=1){const f=fixtures[s.type],o=this.object(s.x,s.y,s.w||f.w,s.d||f.d,f.h,f.material,f.hp);o.fixture=s.type;o.team=s.team;if(s.why)o.why=s.why;for(const q of s.parts||[]){const r=this.object(q.x,q.y,q.w,q.d,q.h||f.h,f.material,f.hp);r.fixture=s.type;r.team=s.team;r.part=o.id;}this.sites=this.sites.filter((v     )=>v!==s);u.buildSite=null;u.commitUntil=0;this.engineering.completed++;this.rebuildSpatial();this.log('ENGINEERING',s.type+' completed');}}
 for(const o of (this.fixtureList?this.fixtureList('aidpost'):this.objects))if(o.fixture==='aidpost'&&o.hp>0)for(const u of this.units)if(u.alive&&u.team===o.team&&u.weapon==='MEDIC'&&dist(u,o)<5&&this.time>(u.resupplyAt||0)&&this.supplies[u.team]>=3){u.medical=Math.min(6,u.medical+1);u.resupplyAt=this.time+15;this.supplies[u.team]-=3;}
};
})();
