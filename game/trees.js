/* GENERATED from src/trees.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Field Kit 3.1 — trees, and the things on the ground that break.

   The trees were paint. The renderer scattered them from the operation seed after the battle had been
   set up, and the simulation never heard of them: a round went through the trunk of an oak, a man
   stood inside one, and a tank drove through a wood as if it were a field. They are now things.

   A TREE is a trunk and a crown.
     THE TRUNK is solid: it stops what a trunk of that thickness stops (wounds.js prices wood by the
               metre, and a trunk is as thick as it is — half a metre of oak stops a rifle round, a
               birch the thickness of an arm does not), it is cover for a man who gets behind a big
               one and none worth the name behind a sapling, and nobody walks through it.
     THE CROWN is leaves and branches: it stops nothing, and it hides. A spruce's branches come down
               to the ground and a man inside them is hard to see from anywhere; an oak's crown is over
               everybody's head and hides nothing at ground level — until the line of sight comes from
               a window or a hill, which is when a crown is between the eye and the man. Bare winter
               branches hide very little.
   BUSHES are crowns without trunks: undergrowth in the copses and along the edges of fields. They hide
   a man and stop nothing, which is the whole difference between concealment and cover — and a man who
   hides in a bush from a machine gun has learned it.

   What grows depends on where: spruce and birch in the snow, broadleaves in leaf in summer and in the
   woods, stunted scrub in the dry country, black dead stems on ground that has already burned. The
   biome used to be only paint and said so; the trees it grows are real, so the same seed on woodland
   and on desert is not the same battle — as it would not be.

   THINGS BREAK.
     A tree hit hard enough comes down: shelled, blasted, or — a sapling — cut through by a gun. It
               falls away from what hit it and lies where it fell, a trunk on the ground with its crown
               at the far end: new cover, a new hide, and a road blocked for anything on wheels. What is
               under it when it falls is hurt. The stump stays.
     A vehicle drives through what it is heavy enough to push over: tracks go through hedges, bushes,
               fences and saplings, a carrier through a young tree, a tank through most trees, garden
               walls and parked cars. The route-finder knows what each vehicle can push through, so a
               tank takes the straight way through the copse and a lorry goes round.
     Leaves go in a blast: a burst strips the crowns round it and flattens the bushes.

   Deterministic, and on its own stream: where trees grow is drawn from a hash of the operation seed, so
   growing them does not move a single draw of the combat sequence. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const baseSetup=P.setup,baseStep=P.step,baseBlast=P.blast,basePathTo=P.pathTo,baseDrive=P.driveVehicle;

const TREES     ={
 /* Per kind: trunk diameter at chest height (m), height (m), where the crown starts and its radius (m),
    and how dense it is in leaf (leaf path per metre). */
 kinds:{
  conifer:  {trunk:[.2,.55],height:[9,17],crownBase:[.5,1.4],crown:[1.3,2.5],leaf:1.1,evergreen:true,shape:'cone'},
  broadleaf:{trunk:[.24,.72],height:[8,16],crownBase:[2.6,4.2],crown:[2.2,4],leaf:.8},
  birch:    {trunk:[.13,.3],height:[8,14],crownBase:[3,4.6],crown:[1.3,2.2],leaf:.55},
  scrub:    {trunk:[.1,.22],height:[3,5.5],crownBase:[.7,1.3],crown:[1.2,2],leaf:.85,evergreen:true},
  /* Shores 5.9: a coconut palm — a bare, leaning stem and a head of fronds at the very top (`crownTop`: the crown
     starts that far below the top, whatever the height; its fronds hide a man in them and little else). */
  palm:     {trunk:[.24,.38],height:[9,17],crownBase:[0,0],crown:[2.6,3.8],leaf:.38,evergreen:true,crownTop:1.9},
  dead:     {trunk:[.16,.48],height:[4,10],crownBase:[0,0],crown:[0,0],leaf:0},
  /* 7.33: an orchard's apple or pear, a half-standard on a vigorous stock (MM111, M25) as farm orchards are planted: a
     clear stem of 1.2 to 1.8 m (half-standard to standard), 3.5 to 6 m tall, a crown 3.5 to 6 m across, a stem a hand
     or two thick in a grown tree. All EST from the nurseries' and the traditional-orchard guides' figures. Planted only
     where a map plants it (the wheat's orchard): no biome's mix has it, so no other map's trees change. */
  fruit:    {trunk:[.15,.3],height:[3.5,6],crownBase:[1.2,1.8],crown:[1.8,3],leaf:.7}
 },
 /* What grows where: [kind, share], and whether deciduous crowns are in leaf. */
 biomes:{
  winter:  {mix:[['conifer',.45],['birch',.3],['broadleaf',.25]],inLeaf:false},
  thaw:    {mix:[['broadleaf',.45],['birch',.3],['conifer',.25]],inLeaf:false},
  summer:  {mix:[['broadleaf',.6],['birch',.2],['scrub',.2]],inLeaf:true},
  woodland:{mix:[['broadleaf',.5],['conifer',.35],['birch',.15]],inLeaf:true},
  arid:    {mix:[['scrub',.85],['dead',.15]],inLeaf:true},
  ashen:   {mix:[['dead',.85],['conifer',.15]],inLeaf:false,burnt:true},
  tropical:{mix:[['palm',.8],['scrub',.2]],inLeaf:true}
 },
 /* Bare branches still hide a little. */
 bareLeaf:.12,
 /* Trees per square metre of copse, and scattered over the open, per 180 × 132 m of ground, before the
    biome's own vegetation factor. Bushes the same. */
 copse:.055,scatter:30,bushCopse:.05,bushScatter:22,
 spacing:1.9,              // metres between trunks: a man can walk through a wood
 clearRoad:1.2,            // metres off the edge of a road
 clearBuilding:1.6,
 clearSector:7,
 /* A trunk is cover worth taking only from this thick up (m): a man is half a metre wide. */
 coverTrunk:.34,
 /* What leaves do to being seen: visibility is e^(−k × leaf path). Two metres of spruce hides a man. */
 hide:1.15,
 /* (Crowns) A crown's own shape, one for the eye, the light and the drawing: a broadleaf's (a birch's, a fruit tree's,
    the scrub's, a palm's head) a spheroid from its foot to its top as wide as its radius, the ball its clumps of leaf are
    drawn over; a conifer's a cone from its foot to its point, as its tiers narrow; a bush's, or a felled crown on the
    ground, a dome. Each record carries its shape's number (`shape`); one without it is the upright cylinder every crown
    was, as is every crown with `shaped` false. */
 shapes:{ball:1,cone:2,dome:3},shaped:true,
 /* A trunk's strength, hit points against its diameter, so a sapling goes to a burst of machine-gun fire
    and an oak to nothing short of a shell. */
 hp:(d     )=>Math.round(40+1600*d*d),
 /* A falling trunk: how hard it lands on whoever is under it, by its diameter. */
 crush:(d     )=>clamp(d*1.6,.25,1),
 /* Vehicles: what each can push through (crush level), by class. Tracked only: a wheel climbs nothing. */
 crushLevel:{recce:1,carrier:2,tank:3},
 /* A blast strips leaves within this many metres per unit of blast scale, and flattens bushes. */
 strip:4.5,
 /* (The country at scale) A wood of the world's (war-battle.js W.woodAt), planted from the world's own lattice: a point
    every `step` metres, each moved off it by at most `jitter` of a step along each axis, so that no two trunks stand
    nearer than (1 - 2 jitter) step (1.92 m: more than `spacing`), and kept where the stand is thick enough: `dense` of
    the points, `vary` more or less by the ground's own noise at `patch` metres, never under `thin` (EST: a full stand is
    625 trunks a hectare, some 480 on the whole; a grown mixed wood stands 300 to 600). The undergrowth on a lattice of
    `bushStep`: in the band of `edgeBand` inside the edge (some ten metres) `bushEdge` of its points, under the stand
    `bushIn`, and more as the stand thins. */
 wood:{step:4,jitter:.26,dense:.78,vary:.9,patch:70,thin:.25,bushStep:5,edgeBand:.1,bushEdge:.55,bushIn:.07}
};
S.treeModel=TREES;
/* (The country at scale) Whether a place is in a grove zone, or within `pad` metres of one: a disc's own test, as every
   reader of the zones asked it before; a wood of the world's by its own outline (W.woodAt: its blend falls some
   hundredth a metre across the edge, so a pad is taken as that much of the blend). Everything that asks whether a
   place is in a wood asks this, so that the trees, the sound, the ground drawn and a man's concealment agree. */
S.inGrove=function(z     ,x     ,y     ,pad     ){
 const p=pad||0;
 if(z.wood&&typeof CinderWar!=='undefined'&&CinderWar.woodAt){
  const h=z.wood.R/2+p;
  return Math.abs(x-z.x)<=h&&Math.abs(y-z.y)<=h&&CinderWar.woodAt(z.wood,x,y)>-p/z.wood.R;
 }
 return Math.hypot(z.x-x,z.y-y)<z.r+p;
};

/* ---- the stream ------------------------------------------------------------------------------------ */

function hash(n     ){n=Math.imul((n>>>0)^0x9e3779b9,2654435761)>>>0;n^=n>>>15;n=Math.imul(n,2246822519)>>>0;n^=n>>>13;return n>>>0;}
function rngFrom(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
const between=(r     ,[a,b]     )=>a+(b-a)*r();
function pickKind(r     ,mix     ){let t=0;for(const [,w] of mix)t+=w;let x=r()*t;for(const [k,w] of mix){x-=w;if(x<=0)return k;}return mix[mix.length-1][0];}

/* ---- where they grow ------------------------------------------------------------------------------- */

function segDist(px     ,py     ,ax     ,ay     ,bx     ,by     ){const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy||1,t=clamp(((px-ax)*dx+(py-ay)*dy)/l,0,1);return Math.hypot(ax+dx*t-px,ay+dy*t-py);}
/* `ix` (treeRoomIndex below), when the caller has one, asks the buildings and the men through bucket indexes: the
   same tests on those near, so the same answers. Only while nothing on the map moves — the trees being grown. */
/* (Real mountains) A tree roots where soil lies, and soil lies on a slope only up to the angle the country's rock lets it
   come to rest at (landform.ts: 31 to 40 degrees): past 40 degrees the ground is bare rock and scree and grows no tree;
   between 30 and 40 the trees thin out the steeper it is (EST), chosen by the place's own hash so no planter's dice move.
   Asked by both rooms (treeRoom, treeRoomWorld) for a trunk (r over 0), so every planter has it: the country's woods,
   hedges and standards, the groves, the orchards. Trees had stood anywhere: on the alpine pass two in five on ground
   over 35 degrees. */
const T30=.5774,T40=.8391;
P.treeTooSteep=function(x        ,y        ){
 if(typeof this.heightAt!=='function')return false;
 const gx=(this.heightAt(x+1,y)-this.heightAt(x-1,y))/2,gy=(this.heightAt(x,y+1)-this.heightAt(x,y-1))/2,g=Math.sqrt(gx*gx+gy*gy);
 if(g<=T30)return false;if(g>=T40)return true;
 let k=(Math.imul(Math.round(x*10),73856093)^Math.imul(Math.round(y*10),19349663))>>>0;k=Math.imul(k^(k>>>15),2246822507)>>>0;k=(k^(k>>>13))>>>0;
 return k/4294967296>(T40-g)/(T40-T30);
};
/* (What grows) ...and where the summer is warm enough for it (rock.ts grows: the warmest month's mean at the place's
   height): no tree under 9 C, all of them over 11, between the two the share the law gives, chosen by the place's own
   hash as the steep ground's is; a bush (shrub) the same from 6 to 8. Asked by both rooms: for a trunk (r over 0) as a
   tree, for a bush (r nought) as a shrub.
   The alpine pass (its warmest month 7.7 C at its lowest ground) had its conifers to its summits. */
P.treeTooCold=function(x        ,y        ,shrub          ){
 const CR=(globalThis       ).CinderRock,G=CR&&CR.grows?CR.grows(this):null;if(!G)return false;
 const z=G.lapse>0&&typeof this.heightAt==='function'?this.heightAt(x,y):0,p=shrub?G.shrub(z):G.tree(z);
 if(p>=1)return false;if(p<=0)return true;
 let k=(Math.imul(Math.round(x*10),83492791)^Math.imul(Math.round(y*10),50331653))>>>0;k=Math.imul(k^(k>>>15),2246822507)>>>0;k=(k^(k>>>13))>>>0;
 return k/4294967296>p;
};
/* ...and how tall it stands there: its own height, less near the treeline (1 where the law has nothing to say) */
P.treeSizeAt=function(x        ,y        ){
 const CR=(globalThis       ).CinderRock,G=CR&&CR.grows?CR.grows(this):null;if(!G)return 1;
 return G.size(G.lapse>0&&typeof this.heightAt==='function'?this.heightAt(x,y):0);
};
P.treeRoom=function(x     ,y     ,r     ,ix     ){
 const W=this.map.w,H=this.map.h;
 if(x<3||y<3||x>W-3||y>H-3)return false;
 if(r>0?this.treeTooSteep(x,y)||this.treeTooCold(x,y):this.treeTooCold(x,y,true))return false;
 /* A grown town's hundreds of streets through their segment index (town-raise.js): the same test on those near. */
 if(this.roads&&this.roads.length>24&&this.roadSegmentIndex){
  const X=this.roadSegmentIndex(),pad=TREES.clearRoad+r+.5,f=(s     )=>segDist(x,y,s.ax,s.ay,s.bx,s.by)<s.hw+TREES.clearRoad+r;
  if(X.I?X.I.any(X.segs,x-pad,y-pad,x+pad,y+pad,f):X.segs.some(f))return false;
 }else
 for(const road of this.roads||[]){
  const pts=road.points||[];const half=(road.width||4)/2+TREES.clearRoad+r;
  for(let i=0;i<pts.length-1;i++)if(segDist(x,y,pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1])<half)return false;
 }
 const onFloor=(b     )=>Math.abs(x-b.x)<b.w/2+TREES.clearBuilding+r&&Math.abs(y-b.y)<b.d/2+TREES.clearBuilding+r,fb=TREES.clearBuilding+r+.5;
 if(ix?ix.b.any(this.buildings||[],x-fb,y-fb,x+fb,y+fb,onFloor):(this.buildings||[]).some(onFloor))return false;
 for(const s of this.sectors||[])if(Math.hypot(x-s.x,y-s.y)<TREES.clearSector)return false;
 /* ...and round a headquarters that has to be held, the ground is cleared for its fire. */
 for(const h of this.hqs||[])if(h&&Math.hypot(x-h.x,y-h.y)<(this.mode==='survival'?26:12))return false;
 const byMan=(u     )=>Math.hypot(x-u.x,y-u.y)<2.2+r,fu=2.2+r+.5;
 if(ix?ix.u.any(this.units||[],x-fu,y-fu,x+fu,y+fu,byMan):(this.units||[]).some(byMan))return false;
 for(const v of this.vehicles||[])if(Math.hypot(x-v.x,y-v.y)<Math.max(v.w||4,v.d||2)/2+2+r)return false;
 if(this.blocked(Math.round(x),Math.round(y),.9+r))return false;
 for(const c of this.cuts||[])if(x>c.x0-1&&x<c.x1+1&&y>c.y0-1&&y<c.y1+1)return false;
 /* A way a scenario has reserved through the district — the track a convoy is to take — is kept clear as
    a road is; and nothing grows through a lorry. */
 for(const way of this.keepClear||[]){
  const pts=way.points||[],half=(way.width||4)/2+r;
  for(let i=0;i<pts.length-1;i++)if(segDist(x,y,pts[i].x,pts[i].y,pts[i+1].x,pts[i+1].y)<half)return false;
 }
 for(const t of this.transports||[])if(Math.hypot(x-t.x,y-t.y)<Math.max(t.w||5,t.d||2.5)/2+2+r)return false;
 return true;
};
/* (Room to set up) The roads' runs in a grid of 16 m cells, each run in every cell its box covers widened by the most a
   tree asks (half the road's width, clearRoad, and 1.3 m: a trunk asks 0.3, a bush 0), as five numbers (its two ends and
   the road's half width with clearRoad). A world's wood of 200,000 trees on 5 km asked each of them of every run of every
   road (2.2 s of setting up). Kept while the roads are the same list at the same length. */
function roadRuns(sim     ){
 const roads=sim.roads||[],K=sim._treeRoadRuns;
 if(K&&K.src===roads&&K.n===roads.length)return K;
 const c=16,g=new Map();
 for(const road of roads){const pts=road.points||[],ld=road.lands;
  /* (The motorway) a road that carries its land each side keeps every tree off all of it (its slopes are bare) */
  let base=(road.width||4)/2+TREES.clearRoad,pad=base+1.3;
  if(ld)for(const v of ld)if(v+1.3>pad){pad=v+1.3;}
  for(let i=0;i<pts.length-1;i++){const ax=pts[i][0],ay=pts[i][1],bx=pts[i+1][0],by=pts[i+1][1];if(ld)base=Math.max(ld[i],ld[i+1]);
   for(let gx=Math.floor((Math.min(ax,bx)-pad)/c);gx<=Math.floor((Math.max(ax,bx)+pad)/c);gx++)
    for(let gy=Math.floor((Math.min(ay,by)-pad)/c);gy<=Math.floor((Math.max(ay,by)+pad)/c);gy++){
     const k=gx*100003+gy;let l=g.get(k);if(!l)g.set(k,l=[]);l.push(ax,ay,bx,by,base);}}}
 return sim._treeRoadRuns={src:roads,n:roads.length,c,g};
}
/* Room for a tree of the world's (The world 7.20): the ground's own answer, the same through any window. A tree does
   not stand in a road, a house, a river, a work or another thing standing there; it does not get out of the way of a
   man, a vehicle, or the place a battle happens to be fought for (those are the window's, and the men find their own
   room among the trees). */
P.treeRoomWorld=function(x     ,y     ,r     ,ix     ){
 const W=this.map.w,H=this.map.h;
 if(x<3||y<3||x>W-3||y>H-3)return false;
 if(r>0?this.treeTooSteep(x,y)||this.treeTooCold(x,y):this.treeTooCold(x,y,true))return false;
 /* (Room to set up) asked of the roads' runs near the place (roadRuns), not of every run of every road: the runs that can
    say no to it are among them, so the same answer */
 if(r<=1.3){const RR=roadRuns(this),l=RR.g.get(Math.floor(x/RR.c)*100003+Math.floor(y/RR.c));
  if(l)for(let k=0;k<l.length;k+=5)if(segDist(x,y,l[k],l[k+1],l[k+2],l[k+3])<l[k+4]+r)return false;}
 else for(const road of this.roads||[]){
  const pts=road.points||[];const half=(road.width||4)/2+TREES.clearRoad+r;
  for(let i=0;i<pts.length-1;i++)if(segDist(x,y,pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1])<half)return false;
 }
 const onFloor=(b     )=>Math.abs(x-b.x)<b.w/2+TREES.clearBuilding+r&&Math.abs(y-b.y)<b.d/2+TREES.clearBuilding+r,fb=TREES.clearBuilding+r+.5;
 if(ix?ix.b.any(this.buildings||[],x-fb,y-fb,x+fb,y+fb,onFloor):(this.buildings||[]).some(onFloor))return false;
 /* (asked at the place itself, a hair off any whole metre: at a whole metre the battle keeps its answer, and an answer
    kept from before the trees round it were planted is one window's history, not the ground's) */
 if(this.blocked(x+1e-4,y+1e-4,.9+r))return false;
 for(const c of this.cuts||[])if(x>c.x0-1&&x<c.x1+1&&y>c.y0-1&&y<c.y1+1)return false;
 return true;
};
/* The indexes treeRoom can ask (Engine 6.0): every tree and bush of a wooded town at 2 km asked all 900 buildings,
   a third of setting it up, and every one in a forest asked every man. Null without the generators' index
   (district-gen.js). Good while the buildings and the men stay where they are. */
P.treeRoomIndex=function(){const I=S.boxIndex;if(!I)return null;
 return{b:I((b     ,e     )=>{e[0]=b.x-b.w/2;e[1]=b.y-b.d/2;e[2]=b.x+b.w/2;e[3]=b.y+b.d/2;}),u:I((u     ,e     )=>{e[0]=e[2]=u.x;e[1]=e[3]=u.y;})};};
/* Where scattered trees and bushes go: anywhere open, on generated ground. Authored ground — the shoot
   house, the range, the duel's yard, the trench line — has what it was built with, and a copse only where
   it has one. */
P.treeScatterWanted=function(){
 if(this.compactLayout||this.drill)return false;
 if(['duel','house','drill','exercise'].includes(this.scenario))return false;
 /* A position built to be held all round has had its field of fire cleared. */
 if(['trench','lab','fortress','siege'].includes(this.mode)||this.siege)return false;
 if(this.mode==='sandbox'&&this.sandboxEnvironment==='barren')return false;
 return true;
};
P.growTrees=function(){
 this.trees=[];this.foliage=[];
 /* Bare ground on request: a test of a man in an open field is a test of an open field. */
 if(S.settings&&S.settings.trees==='none'){this._treeWorld=this.objects;this.rebuildFoliage();return;}
 const pal=(this.palette&&this.palette())||{};
 const key=(this.biome&&this.biome.key)||'winter';
 const B=TREES.biomes[key]||TREES.biomes.winter;
 const vegetation=pal.trees===undefined?1:pal.trees;
 const r=rngFrom(hash((this.operationSeed||this.seed||1)^0x7a3e));
 const scale=this.map.w*this.map.h/(180*132);
 /* (Crowns) a bush in leaf by the day's share, as a tree (1.25 in full leaf, 0.7 its bare twigs) */
 const frB=this.leafShare(B);
 const trunks       =[];
 /* Indexed by the spacing (Hunters 4.2): a forest of seven thousand trees was checked against every tree
    already planted, which was six seconds of setting up a fight in a wood. Same answer. */
 const grid=new Map(),G=TREES.spacing,gk=(i     ,j     )=>i*100003+j;
 const spaced=(x     ,y     )=>{const i=Math.floor(x/G),j=Math.floor(y/G);
  for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){const l=grid.get(gk(i+di,j+dj));if(l)for(const t of l)if(Math.hypot(t.x-x,t.y-y)<G)return false;}
  return true;};
 let thickest=0;const roomIx=this.treeRoomIndex();
 const plant=(x     ,y     ,kind     )=>{
  if(!spaced(x,y)||!this.treeRoom(x,y,.3,roomIx))return null;
  const t=this.makeTree(x,y,kind,r,B);trunks.push(t);if(t.d>thickest)thickest=t.d;
  const k=gk(Math.floor(t.x/G),Math.floor(t.y/G));let l=grid.get(k);if(!l)grid.set(k,l=[]);l.push(t);
  return t;
 };
 /* A bush is not grown against a trunk. Every bush asked every tree planted (Engine 6.0): a forest of two hundred
    thousand trees at 2 km never finished setting up. It asks the trunks in the cells of the same index within reach
    of the thickest trunk there is, the reach padded a quarter of a metre: the same trunks say yes, so the same
    answer. With the generators' index check on (S.districtIndexModel.check, the tests) it asks every trunk as well. */
 const trunkBy     =(x     ,y     ,rad     )=>{const R=thickest/2+rad*.6+.25,test=(t     )=>Math.hypot(t.x-x,t.y-y)<t.d/2+rad*.6;
  if(!(R<100&&Math.abs(x)<1e7&&Math.abs(y)<1e7))return trunks.some(test);
  const near=()=>{for(let i=Math.floor((x-R)/G);i<=Math.floor((x+R)/G);i++)for(let j=Math.floor((y-R)/G);j<=Math.floor((y+R)/G);j++){
   const l=grid.get(gk(i,j));if(l)for(const t of l)if(test(t))return true;}return false;};
  const yes=near(),IX=S.districtIndexModel;
  if(IX&&IX.check){IX.checked++;if(yes!==trunks.some(test))throw new Error('trunk index: '+yes+' where the scan says '+!yes);}
  return yes;};
 const bush=(x     ,y     ,big     )=>{
  if(!this.treeRoom(x,y,0,roomIx))return;
  const rad=big?.9+r()*.8:.6+r()*.5;
  if(trunkBy(x,y,rad))return;
  this.foliage.push({id:this.foliage.length,x,y,r:rad,z0:0,z1:.7+r()*(big?1:.6),density:(B.burnt?.35:.7+.55*frB)*(.8+r()*.4),bush:true,gone:false,shape:3});
 };
 /* A copse of the world's (The world 7.20): one that carries its own seed is planted from that seed alone, so it is
    the same copse through whichever window of the world it is seen. Three rules make that so. Every draw for a
    tree is made before the tree is tested, so a refusal never shifts the draws after it. The trees are spaced
    against every tree of the copse, those beyond the window's edge as well, which are worked out and not planted.
    And whether there is room is asked of the ground and what is built on it (treeRoomWorld), never of where men
    happen to stand. A wood's trees are a wood's whatever the country round the window is (z.biome). */
 const worldCopse=(z     )=>{
  const rz=rngFrom(hash(z.seed)),ZB=z.biome&&TREES.biomes[z.biome]?{...B,mix:TREES.biomes[z.biome].mix}:B;
  const veg=z.biome&&S.biomes&&S.biomes[z.biome]&&S.biomes[z.biome].trees!==undefined?S.biomes[z.biome].trees:vegetation;
  const area=Math.PI*z.r*z.r,n=Math.max(2,Math.round(area*TREES.copse*Math.max(.6,veg)));
  const own=new Map(),ownNear=(x     ,y     ,reach     ,test     )=>{for(let i=Math.floor((x-reach)/G);i<=Math.floor((x+reach)/G);i++)for(let j=Math.floor((y-reach)/G);j<=Math.floor((y+reach)/G);j++){
   const l=own.get(gk(i,j));if(l)for(const t of l)if(test(t))return true;}return false;};
  for(let i=0,tries=0;i<n&&tries<n*6;tries++){
   const a=rz()*Math.PI*2,d=Math.sqrt(rz())*z.r,kind=pickKind(rz,ZB.mix),ts=Math.floor(rz()*4294967296);
   const x=Math.round((z.x+CinderDMath.cos(a)*d)*10)/10,y=Math.round((z.y+CinderDMath.sin(a)*d)*10)/10;
   /* (counted in whole tenths of a metre: trunks stand on tenths, so two exactly 1.9 m apart are common, and whether
      1.9 is less than 1.9 in floating point depends on how far the pair is from the window's corner) */
   const G10=Math.round(G*10),near10=(t     )=>{const dx=Math.round((t.x-x)*10),dy=Math.round((t.y-y)*10);return dx*dx+dy*dy<G10*G10;};
   if(ownNear(x,y,G,near10))continue;
   const k=gk(Math.floor(x/G),Math.floor(y/G));let l=own.get(k);if(!l)own.set(k,l=[]);l.push({x,y});i++;
   if(!this.treeRoomWorld(x,y,.3,roomIx))continue;
   const t=this.makeTree(x,y,kind,rngFrom(ts),ZB);trunks.push(t);if(t.d>thickest)thickest=t.d;
   let g=grid.get(k);if(!g)grid.set(k,g=[]);g.push(t);
  }
  const nb=Math.round(area*TREES.bushCopse*Math.max(.5,veg));
  for(let i=0;i<nb;i++){
   const a=rz()*Math.PI*2,d=Math.sqrt(rz())*z.r*1.1,big=rz()<.5,rad=big?.9+rz()*.8:.6+rz()*.5,top=.7+rz()*(big?1:.6),dens=.8+rz()*.4;
   const x=z.x+CinderDMath.cos(a)*d,y=z.y+CinderDMath.sin(a)*d;
   if(!this.treeRoomWorld(x,y,0,roomIx)||ownNear(x,y,.3+rad*.6,(t     )=>Math.hypot(t.x-x,t.y-y)<.25+rad*.6))continue;
   this.foliage.push({id:this.foliage.length,x,y,r:rad,z0:0,z1:top,density:(ZB.burnt?.35:.7+.55*this.leafShare(ZB))*dens,bush:true,gone:false,shape:3});
  }
 };
 /* (The country at scale) A wood of the world's, its square of it: TREES.wood above. Every number a point draws is the
    world's hash of the point itself, so the wood is the same through any window and asks nothing of its neighbours;
    a point belongs to the square its own place (before its jitter) is in. */
 const worldWood=(z     )=>{
  const WD=z.wood,TW=TREES.wood,s=TW.step,Wr=CinderWar,R=WD.R,seed=WD.seed;
  const ZB=z.biome&&TREES.biomes[z.biome]?{...B,mix:TREES.biomes[z.biome].mix}:B,frZ=this.leafShare(ZB);
  const i0=Math.ceil(WD.cx*R/s),i1=Math.ceil((WD.cx+1)*R/s)-1,j0=Math.ceil(WD.cy*R/s),j1=Math.ceil((WD.cy+1)*R/s)-1;
  const stand=(wx     ,wy     )=>clamp(TW.dense+(Wr.fbm(wx/TW.patch,wy/TW.patch,seed+3,2)-.5)*2*TW.vary,TW.thin,1);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
   const jx=Wr.hash2(i,j,seed^0x51),jy=Wr.hash2(i,j,seed^0x52),keep=Wr.hash2(i,j,seed^0x53),ks=Wr.hash2(i,j,seed^0x54),ts=Wr.hash2(i,j,seed^0x55);
   const wx=(i+(jx-.5)*2*TW.jitter)*s,wy=(j+(jy-.5)*2*TW.jitter)*s;
   const x=Math.round((wx-WD.x0)*10)/10,y=Math.round((wy-WD.y0)*10)/10;
   if(keep>=stand(wx,wy)||Wr.woodAt(WD,x,y)<=0)continue;
   if(!this.treeRoomWorld(x,y,.3,roomIx))continue;
   const t=this.makeTree(x,y,pickKind(rngFrom(Math.floor(ks*4294967296)),ZB.mix),rngFrom(Math.floor(ts*4294967296)),ZB);
   trunks.push(t);if(t.d>thickest)thickest=t.d;
   const k=gk(Math.floor(t.x/G),Math.floor(t.y/G));let g=grid.get(k);if(!g)grid.set(k,g=[]);g.push(t);
  }
  const b=TW.bushStep,bi0=Math.ceil(WD.cx*R/b),bi1=Math.ceil((WD.cx+1)*R/b)-1,bj0=Math.ceil(WD.cy*R/b),bj1=Math.ceil((WD.cy+1)*R/b)-1;
  for(let j=bj0;j<=bj1;j++)for(let i=bi0;i<=bi1;i++){
   const jx=Wr.hash2(i,j,seed^0x61),jy=Wr.hash2(i,j,seed^0x62),keep=Wr.hash2(i,j,seed^0x63),bs=Wr.hash2(i,j,seed^0x64);
   const wx=(i+jx-.5)*b,wy=(j+jy-.5)*b,x=wx-WD.x0,y=wy-WD.y0,g=Wr.woodAt(WD,x,y);
   if(g<=0)continue;
   const want=g<TW.edgeBand?TW.bushEdge:TW.bushIn+(1-stand(wx,wy))*TW.bushEdge;
   if(keep>=want)continue;
   const rb=rngFrom(Math.floor(bs*4294967296)),big=rb()<.5,rad=big?.9+rb()*.8:.6+rb()*.5,top=.7+rb()*(big?1:.6),dens=.8+rb()*.4;
   if(!this.treeRoomWorld(x,y,0,roomIx)||trunkBy(x,y,rad))continue;
   this.foliage.push({id:this.foliage.length,x,y,r:rad,z0:0,z1:top,density:(ZB.burnt?.35:.7+.55*frZ)*dens,bush:true,gone:false,shape:3});
  }
 };
 /* The copses. */
 for(const z of this.zones||[]){
  if(z.type!=='grove')continue;
  if(z.wood&&typeof CinderWar!=='undefined'&&CinderWar.woodAt){worldWood(z);continue;}
  if(z.seed!=null){worldCopse(z);continue;}
  const area=Math.PI*z.r*z.r,n=Math.max(2,Math.round(area*TREES.copse*Math.max(.6,vegetation)));
  for(let i=0,tries=0;i<n&&tries<n*6;tries++){
   const a=r()*Math.PI*2,d=Math.sqrt(r())*z.r;
   if(plant(z.x+CinderDMath.cos(a)*d,z.y+CinderDMath.sin(a)*d,pickKind(r,B.mix)))i++;
  }
  const nb=Math.round(area*TREES.bushCopse*Math.max(.5,vegetation));
  for(let i=0;i<nb;i++){const a=r()*Math.PI*2,d=Math.sqrt(r())*z.r*1.1;bush(z.x+CinderDMath.cos(a)*d,z.y+CinderDMath.sin(a)*d,r()<.5);}
 }
 /* Scattered over the open ground. */
 if(this.treeScatterWanted()){
  const n=Math.round(TREES.scatter*vegetation*scale);
  for(let i=0;i<n;i++)plant(3+r()*(this.map.w-6),3+r()*(this.map.h-6),pickKind(r,B.mix));
  const nb=Math.round(TREES.bushScatter*vegetation*scale);
  for(let i=0;i<nb;i++){
   /* Undergrowth grows at the foot of what is already there: a bush next to a tree or a wall more
      often than in the middle of a field. */
   const near     =trunks.length&&r()<.55?trunks[Math.floor(r()*trunks.length)]:null;
   if(near){const a=r()*Math.PI*2;bush(near.x+CinderDMath.cos(a)*(1.4+r()*2),near.y+CinderDMath.sin(a)*(1.4+r()*2),r()<.4);}
   else bush(3+r()*(this.map.w-6),3+r()*(this.map.h-6),r()<.3);
  }
 }
 this.markCrushable();
 this.rebuildSpatial();
 this.rebuildFoliage();
 this.treesGrown=true;
 /* The world the leaves belong to. Whatever replaces the whole list of things on the ground (a test
    clearing the field, an editor starting again) has taken the trees with it. */
 this._treeWorld=this.objects;
};
/* (Crowns) How much of its leaf a tree that sheds it carries on the battle's day, from 0 bare to 1 in full leaf: the
   atlas's own figure for the day (atlas-time.ts weather: the spring's warmth over 5 degrees, summed from the new year,
   brings the leaves out; each autumn day under 9 degrees takes a twentieth of them). Off the atlas, and on snow or burnt
   ground (bare whatever the day), the biome's in leaf or bare, as before. */
P.leafShare=function(B     ){
 const A=this.atlas,L=A&&A.season&&typeof A.season.leaf==='number'?A.season.leaf:null,key=this.biome&&this.biome.key;
 if(L===null||B.burnt||key==='winter'||key==='ashen')return B.inLeaf?1:0;
 return clamp(L,0,1);
};
P.makeTree=function(x     ,y     ,kind     ,r     ,B     ){
 const K=TREES.kinds[kind]||TREES.kinds.broadleaf;
 /* (What grows) near the treeline a tree stands short (treeSizeAt: 1 elsewhere, and then every figure is as it was) */
 const sz=this.treeSizeAt(x,y);
 const d=Math.round(between(r,K.trunk)*sz*100)/100,h=Math.round(between(r,K.height)*sz*10)/10;
 /* (Crowns) a tree that sheds its leaves has the day's share of them over its bare branches' own; drawn in leaf from a
    twentieth of them */
 const fr=kind==='dead'?0:K.evergreen?1:this.leafShare(B);
 const leafy=kind==='dead'?0:K.evergreen?K.leaf:TREES.bareLeaf+(K.leaf-TREES.bareLeaf)*fr;
 const t={id:this.trees.length,kind,x:Math.round(x*10)/10,y:Math.round(y*10)/10,d,h,
  crownZ:Math.round(between(r,K.crownBase)*sz*10)/10,crownR:Math.round(between(r,K.crown)*Math.sqrt(sz)*10)/10,
  leaf:Math.round(leafy*(.85+r()*.3)*100)/100,inLeaf:kind!=='dead'&&fr>=.05,
  burnt:!!B.burnt&&kind==='dead',seed:Math.floor(r()*1e9),felled:false,trunk:null,crown:null,leafShare:fr};
 if(K.crownTop)t.crownZ=Math.max(1,Math.round((h-K.crownTop)*10)/10);
 /* The trunk, as a box as thick as the tree: what rays, rounds and routes meet. */
 const o=this.object(t.x,t.y,d,d,h,'wood',TREES.hp(d));
 o.fixture='tree';o.treeId=t.id;
 o.crush=d<.18?1:d<.28?2:d<.42?3:0;
 t.trunk=o.id;
 if(t.crownR>0){
  const c={id:this.foliage.length,x:t.x,y:t.y,r:t.crownR,z0:t.crownZ,z1:h,density:t.leaf,tree:t.id,gone:false,shape:K.shape==='cone'?2:1};
  this.foliage.push(c);t.crown=c.id;
 }
 this.trees.push(t);
 return t;
};
/* What the vehicles can push through, of what was already on the ground. */
P.markCrushable=function(){
 for(const o of this.objects){
  if(o.crush!==undefined||o.team!=null||o.building!=null)continue;
  if(o.material==='hedge'||o.fixture==='hedge')o.crush=1;
  else if(o.fixture==='log')o.crush=1;
  else if(o.fixture==='barricade'&&o.material==='wood')o.crush=2;
  else if(o.fixture==='car')o.crush=3;
  /* A garden wall a man can see over goes down under a tank; a house wall does not. */
  else if(o.fixture==='wall'&&o.h<1.45&&o.hp<=260&&o.material!=='concrete')o.crush=3;
 }
};

/* ---- the crowns: what is hidden ------------------------------------------------------------------ */

P.rebuildFoliage=function(){
 const C=this.GRID_CELL||6,pad=this.GRID_PAD||2;
 this.foliageGrid=new Array(this.gridW*this.gridH);
 for(const f of this.foliage||[]){
  /* (Crowns) a crown stands on the ground at its stem: its heights are over that ground (sight read them as heights over
     the datum, so on a rise a crown hid nothing and in a hollow it hid what passed over it) */
  if(f.shape)f.g=this.heightAt?this.heightAt(f.x,f.y):0;
  if(f.gone)continue;
  const x0=Math.floor((f.x-f.r)/C)+pad,x1=Math.floor((f.x+f.r)/C)+pad,y0=Math.floor((f.y-f.r)/C)+pad,y1=Math.floor((f.y+f.r)/C)+pad;
  for(let gx=Math.max(0,x0);gx<=Math.min(this.gridW-1,x1);gx++)for(let gy=Math.max(0,y0);gy<=Math.min(this.gridH-1,y1);gy++){
   const i=gy*this.gridW+gx;(this.foliageGrid[i]||(this.foliageGrid[i]=[])).push(f);
  }
 }
 this.foliageVersion=(this.foliageVersion||0)+1;
};
/* (Crowns) How much of the line from (ax, ay, az) along (dx, dy, dz) (t from 0 to 1) runs inside crown f's own shape,
   from t0 on, as a share of the line. Where the line meets the shape's skin is a root of a quadratic in t, as where it
   met the old cylinder's was. */
function crownSpan(f     ,ax     ,ay     ,az     ,dx     ,dy     ,dz     ,t0     ){
 const px=ax-f.x,py=ay-f.y;
 let lo,hi;
 if(f.shape===2){
  /* a cone, r wide at its foot (z0) and coming to a point at its top (z1): inside where the distance from its axis is
     at most k(z1 - z), k = r/(z1 - z0), and between its foot and its point */
  const H=f.z1-f.z0;if(!(H>0))return 0;
  const k2=(f.r/H)*(f.r/H),Q=f.z1-az;
  const A=dx*dx+dy*dy-k2*dz*dz,Bq=2*(px*dx+py*dy+k2*Q*dz),Cq=px*px+py*py-k2*Q*Q;
  let s0=-Infinity,s1=Infinity;
  if(Math.abs(dz)<1e-9){if(az<f.z0||az>f.z1)return 0;}
  else{s0=(f.z0-az)/dz;s1=(f.z1-az)/dz;if(s0>s1){const t=s0;s0=s1;s1=t;}}
  s0=Math.max(s0,t0);s1=Math.min(s1,1);if(s1<=s0)return 0;
  if(Math.abs(A)<1e-12){
   if(Math.abs(Bq)<1e-12)return Cq>0?0:s1-s0;
   const ts=-Cq/Bq;if(Bq>0){lo=s0;hi=Math.min(s1,ts);}else{lo=Math.max(s0,ts);hi=s1;}
   return hi>lo?hi-lo:0;
  }
  const disc=Bq*Bq-4*A*Cq;
  if(A>0){if(disc<=0)return 0;const s=Math.sqrt(disc);lo=Math.max(s0,(-Bq-s)/(2*A));hi=Math.min(s1,(-Bq+s)/(2*A));return hi>lo?hi-lo:0;}
  /* a line steeper than the cone's side is inside it beyond its two roots; the other cone, above the point, is outside
     the slab, so what the slab keeps of either side is the line's one stretch inside */
  if(disc<=0)return s1-s0;
  const s=Math.sqrt(disc);let r1=(-Bq-s)/(2*A),r2=(-Bq+s)/(2*A);if(r1>r2){const t=r1;r1=r2;r2=t;}
  return Math.max(0,Math.min(s1,r1)-s0)+Math.max(0,s1-Math.max(s0,r2));
 }
 /* a spheroid, made a sphere of radius r by stretching its height by k = r/c (c its half height): 1, from its foot to
    its top with its middle half way; 3, a dome, its middle on the ground and only the half above it */
 const dome=f.shape===3,c=dome?f.z1-f.z0:(f.z1-f.z0)*.5;if(!(c>0))return 0;
 const k=f.r/c,pz=(az-(dome?f.z0:f.z0+c))*k,ez=dz*k;
 const A=dx*dx+dy*dy+ez*ez,Bq=2*(px*dx+py*dy+pz*ez),Cq=px*px+py*py+pz*pz-f.r*f.r;
 if(A<1e-12)return 0;
 const disc=Bq*Bq-4*A*Cq;if(disc<=0)return 0;
 const s=Math.sqrt(disc);lo=(-Bq-s)/(2*A);hi=(-Bq+s)/(2*A);
 if(dome){if(Math.abs(dz)<1e-9){if(az<f.z0)return 0;}else{const tz=(f.z0-az)/dz;if(dz>0)lo=Math.max(lo,tz);else hi=Math.min(hi,tz);}}
 lo=Math.max(lo,t0);hi=Math.min(hi,1);
 return hi>lo?hi-lo:0;
}
S.crownSpan=crownSpan;
/* Leaf between two points: the sum, over every crown and bush the line passes through, of how far it
   runs inside and how dense the leaves are. The first `skip` metres from `a` are the looker's own: a man
   inside a bush can see out of it. */
P.foliageAlong=function(a     ,b     ,skip     ){
 const grid=this.foliageGrid;if(!grid||this.objects!==this._treeWorld)return 0;
 const C=this.GRID_CELL||6,pad=this.GRID_PAD||2,GW=this.gridW,GH=this.gridH;
 const dx=b.x-a.x,dy=b.y-a.y,dz=(b.z||0)-(a.z||0),L=Math.hypot(dx,dy,dz);
 if(L<.5)return 0;
 const t0=clamp((skip||0)/L,0,1);
 const stamp=this._folStamp=(this._folStamp||0)+1;
 let sum=0;
 let gx=Math.floor(a.x/C)+pad,gy=Math.floor(a.y/C)+pad;
 const ex=Math.floor(b.x/C)+pad,ey=Math.floor(b.y/C)+pad;
 const stepX=dx>0?1:dx<0?-1:0,stepY=dy>0?1:dy<0?-1:0;
 const tDX=dx!==0?Math.abs(C/dx):Infinity,tDY=dy!==0?Math.abs(C/dy):Infinity;
 let tMX=dx!==0?(((gx-pad)+(stepX>0?1:0))*C-a.x)/dx:Infinity,tMY=dy!==0?(((gy-pad)+(stepY>0?1:0))*C-a.y)/dy:Infinity;
 const A=dx*dx+dy*dy;
 for(let guard=0;guard<4096;guard++){
  if(gx>=0&&gy>=0&&gx<GW&&gy<GH){
   const list=grid[gy*GW+gx];
   if(list)for(let i=0;i<list.length;i++){
    const f=list[i];if(f.gone||f._fs===stamp)continue;f._fs=stamp;
    /* (Crowns) the crown's own shape */
    if(f.shape&&TREES.shaped){const k=crownSpan(f,a.x,a.y,(a.z||0)-(f.g||0),dx,dy,dz,t0);if(k>0)sum+=k*L*f.density;continue;}
    /* The line against the crown's circle on the ground... */
    const fx=a.x-f.x,fy=a.y-f.y,Bq=2*(fx*dx+fy*dy),Cq=fx*fx+fy*fy-f.r*f.r;
    let lo,hi;
    if(A<1e-9){if(Cq>0)continue;lo=0;hi=1;}
    else{const disc=Bq*Bq-4*A*Cq;if(disc<=0)continue;const s=Math.sqrt(disc);lo=(-Bq-s)/(2*A);hi=(-Bq+s)/(2*A);}
    lo=Math.max(lo,t0);hi=Math.min(hi,1);if(hi<=lo)continue;
    /* ...and between its bottom and its top. */
    const za=a.z||0;
    if(Math.abs(dz)<1e-9){if(za<f.z0||za>f.z1)continue;}
    else{let z0=(f.z0-za)/dz,z1=(f.z1-za)/dz;if(z0>z1){const t=z0;z0=z1;z1=t;}lo=Math.max(lo,z0);hi=Math.min(hi,z1);if(hi<=lo)continue;}
    sum+=(hi-lo)*L*f.density;
   }
  }
  if(gx===ex&&gy===ey)break;
  if(tMX<tMY){if(tMX>1)break;gx+=stepX;tMX+=tDX;}
  else{if(tMY>1)break;gy+=stepY;tMY+=tDY;}
 }
 return sum;
};
/* How much of a man the leaves let another see, 0 to 1: from the looker's eye to the middle of the man. */
P.foliageSee=function(u     ,v     ){
 if(!this.foliage||!this.foliage.length)return 1;
 const eyeZ=u.vehicle?(u.h||2)+.3:0;   // a vehicle's eye over its roof; a man's is eyeAt's, below
 const bodyZ=v.vehicle?(v.h||2)*.6:v.posture==='prone'?.25:v.posture==='crouch'?.65:1.05;
 const ex=u.leanX!=null&&u.lean?u.x+u.leanX:u.x,ey=u.leanY!=null&&u.lean?u.y+u.leanY:u.y;
 /* (Eye level 7.98) a hull's z is the world's height already: zBase (battlefield.js) is nothing for it, the ground for
    anything else, for the looker and for a hull looked at */
 const eye={x:ex,y:ey,z:this.zBase(u)+eyeZ+(u.z||0)};
 /* a man's eye is the battle's one (operations.js eyeAt: lying, at his head), raised with him off the ground */
 if(!u.vehicle&&this.eyeAt){this.eyeAt(u,eye);eye.z+=(u.z||0);}
 /* (Vision points 7.99) a vehicle's is the place its seeing is done from (vision.ts), as the battle's line of sight has it */
 else if(u.vehicle&&this.visionEyeAt)this.visionEyeAt(u,eye);
 const path=this.foliageAlong(eye,{x:v.x,y:v.y,z:this.zBase(v)+bodyZ+(v.z||0)},.8);
 /* A vehicle is a big thing in a bush; a man is a small one. */
 return CinderDMath.exp(-TREES.hide*path*(v.vehicle?.45:1));
};
/* The same asked of a place rather than a man — how hidden a spot is from a threat (harbours, hides). */
P.concealedAt=function(p     ,threat     ,posture     ){
 if(!threat||!this.foliage||!this.foliage.length)return 0;
 const g=this.heightAt?(x     ,y     )=>this.heightAt(x,y):()=>0;
 const z=posture==='prone'?.25:posture==='stand'?1.05:.65;
 const path=this.foliageAlong({x:threat.x,y:threat.y,z:g(threat.x,threat.y)+1.5},{x:p.x,y:p.y,z:g(p.x,p.y)+z},0);
 return 1-CinderDMath.exp(-TREES.hide*path);
};

/* ---- falling ------------------------------------------------------------------------------------- */

P.treeOf=function(o     ){return o&&o.treeId!=null&&this.trees?this.trees[o.treeId]:null;};
/* Down it comes: away from what hit it. The trunk becomes a stump and a line of log on the ground, the
   crown goes to the far end of it, and whatever was under it is hit. */
P.fellTree=function(t     ,angle     ,cause     ){
 if(!t||t.felled)return;
 t.felled=true;t.fellAngle=angle;t.fellCause=cause||null;t.felledAt=this.time;
 const trunk=this.objects[t.trunk];if(trunk){trunk.hp=0;trunk.felled=true;}
 const stump=this.object(t.x,t.y,Math.max(.14,t.d*1.05),Math.max(.14,t.d*1.05),Math.min(.55,.25+t.d*.5),'wood',TREES.hp(t.d)*2);
 stump.fixture='stump';stump.treeId=t.id;stump.crush=t.d<.42?1:0;t.stump=stump.id;
 /* The log: a row of short pieces along where it fell, each as thick as the trunk, so a diagonal fall is
    a diagonal log to the rounds and routes and not a square box round it. Only the thick part lies as a
    log — the top of it is branches and goes with the crown. */
 const len=Math.min(t.h*.72,11),c=CinderDMath.cos(angle),s=CinderDMath.sin(angle);
 const pieces=Math.max(1,Math.round(len/1.1)),size=Math.max(.16,t.d*.95);
 t.log=[];
 for(let i=0;i<pieces;i++){
  const along=.9+(i+.5)*(len-.9)/pieces;
  const x=t.x+c*along,y=t.y+s*along;
  if(x<1||y<1||x>this.map.w-1||y>this.map.h-1)continue;
  const long=Math.abs(c)>=Math.abs(s);
  const piece=this.object(x,y,long?(len-.9)/pieces+.05:size,long?size:(len-.9)/pieces+.05,size,'wood',TREES.hp(t.d));
  piece.fixture='log';piece.treeId=t.id;piece.crush=1;
  t.log.push(piece.id);
 }
 /* The crown, at the end of the log, lying on the ground and hiding what is in it. */
 const crown=t.crown!=null?this.foliage[t.crown]:null;
 if(crown){
  const at=Math.min(t.h*.78,t.h-crown.r*.5);
  crown.x=t.x+c*at;crown.y=t.y+s*at;crown.z0=0;crown.z1=Math.min(2.2,crown.r*.9);if(crown.shape)crown.shape=3;
  crown.r=Math.max(.8,crown.r*.85);crown.density=Math.max(crown.density,.45);this.foliageLook=(this.foliageLook||0)+1;
 }
 /* Under it. */
 const hurt=[];
 for(const u of this.units){
  if(!u.alive||u.vehicle||u.editorRemoved)continue;
  const along=(u.x-t.x)*c+(u.y-t.y)*s,off=Math.abs(-(u.x-t.x)*s+(u.y-t.y)*c);
  if(along<.4||along>t.h*.9||off>Math.max(.55,t.d)+(along>t.h*.6?crown?crown.r*.6:0:0))continue;
  const sev=TREES.crush(t.d)*(along>t.h*.6?.45:1);
  if(this.addWound)this.addWound(u,along<t.h*.45?'chest':'legs',sev,'struck by a falling tree',60,null);
  else this.damage(u,sev*60,null);
  u.suppression=clamp((u.suppression||0)+.6,0,1);
  hurt.push(u);
 }
 for(const v of this.vehicles||[]){
  if(v.hp<=0||v.editorRemoved)continue;
  const along=(v.x-t.x)*c+(v.y-t.y)*s,off=Math.abs(-(v.x-t.x)*s+(v.y-t.y)*c);
  if(along<1||along>t.h*.8||off>Math.max(v.w||4,v.d||2)/2)continue;
  if(v.systems&&t.d>.35&&v.systems.optics!=null)v.systems.optics=clamp(v.systems.optics-.15,0,1);
 }
 this.rebuildSpatial();this.rebuildFoliage();
 this.effects.push({x:t.x+c*t.h*.5,y:t.y+s*t.h*.5,z:(this.heightAt?.(t.x,t.y)||0)+.3,type:'treefall',life:1.6,max:1.6,tree:t.id});
 this.sound?.('impact',{x:t.x,y:t.y,material:'wood'});
 const blocks=(this.roads||[]).some((road     )=>{const pts=road.points||[];for(let i=0;i<pts.length-1;i++)for(const id of t.log){const o=this.objects[id];if(o&&segDist(o.x,o.y,pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1])<(road.width||4)/2)return true;}return false;});
 if(hurt.length)this.log('TREE DOWN',(this.ensurePerson?.(hurt[0])?.name||hurt[0].squad)+(hurt.length>1?' and '+(hurt.length-1)+' more':'')+' caught under a falling tree'+(cause?' brought down by '+cause:'')+'.');
 else if(blocks)this.log('TREE DOWN','A tree has come down across the road at grid '+(this.gridOf?this.gridOf({x:t.x,y:t.y}):Math.round(t.x)+','+Math.round(t.y))+'. Nothing on wheels gets past it.');
 this.treesFelled=(this.treesFelled||0)+1;
};
/* Which way a trunk goes when it has been knocked out from under itself by something the simulation did
   not aim: away from the last blast near it, or the tree's own lean. */
P.fallAngleOf=function(t     ){
 if(t.pushed)return CinderDMath.atan2(t.pushed.y,t.pushed.x);
 if(t.lastBlast)return CinderDMath.atan2(t.y-t.lastBlast.y,t.x-t.lastBlast.x);
 return (t.seed%6283)/1000;
};

/* ---- blasts --------------------------------------------------------------------------------------- */

/* A blast does to a tree what it does to a tree, not what it does to a wall. The general model pushes on
   the face of whatever is in reach, which is right for a wall and badly wrong for a trunk half a metre
   across: one heavy shell brought down every tree in fifteen metres. A trunk is felled by a burst close to
   it — a heavy shell within a couple of metres, a mortar bomb only a sapling beside it — and the leaves,
   not the wood, take the rest (below). */
const treeBlast=(k     ,d     )=>{const R=2.2*Math.sqrt(k);if(d>=R)return 0;const f=1-d/R;return 260*k*f*f;};
P.blast=function(p     ){
 const trees=this.trees;
 const k=clamp(p.blastScale||1,.1,6);
 const held=[];
 if(trees&&trees.length){
  const R=5*k+1;
  for(const t of trees){
   const d=Math.hypot(t.x-p.x,t.y-p.y);
   if(d>=R+12)continue;
   if(!t.felled&&d<R){t.lastBlast={x:p.x,y:p.y};t.lastBlastAt=this.time;}
   for(const id of [t.felled?null:t.trunk,t.stump,...(t.log||[])]){
    if(id==null)continue;const o=this.objects[id];
    if(o&&o.hp>0&&Math.hypot(o.x-p.x,o.y-p.y)<R)held.push([o,o.hp]);
   }
  }
 }
 baseBlast.call(this,p);
 if(held.length){
  let back=false;
  for(const [o,hp] of held){
   const d=Math.max(0,Math.hypot(o.x-p.x,o.y-p.y)-o.w/2);
   if(o.hp<=0)back=true;
   o.hp=hp-treeBlast(k,d);
  }
  if(back)this.rebuildSpatial();
 }
 /* Leaves. A burst strips the crowns round it and flattens undergrowth: the hide it was is gone. */
 if(this.foliage&&this.foliage.length){
  const k=clamp(p.blastScale||1,.1,6),R=TREES.strip*Math.sqrt(k)+.5;
  let changed=false;
  for(const f of this.foliage){
   if(f.gone)continue;
   const d=Math.hypot(f.x-p.x,f.y-p.y)-f.r;
   if(d>R)continue;
   const lift=f.z0>(p.z||0)+2.5?.4:1;
   const loss=clamp((1-Math.max(0,d)/R)*.6*lift,0,.6);
   const band=Math.round(f.density*4);
   f.density=Math.max(0,f.density*(1-loss));
   if(f.bush&&(d<R*.35||f.density<.12))f.gone=true;
   /* What is drawn changes only when a bush goes or a crown is visibly thinner. */
   if(f.gone||Math.round(f.density*4)!==band)this.foliageLook=(this.foliageLook||0)+1;
   changed=true;
  }
  if(changed)this.rebuildFoliage();
 }
};

/* ---- vehicles through things ---------------------------------------------------------------------- */

/* What a vehicle can push through, from its class. */
P.crushLevelOf=function(v     ){
 if(!v||!v.vehicle)return 0;
 const cls=this.vehicleClass?this.vehicleClass(v):null;
 if(!cls||cls.wheeled)return 0;
 return TREES.crushLevel[cls.key]||(cls.mass>40?3:cls.mass>12?2:1);
};
/* The route-finder and the driver both ask `blocked` with the vehicle's crush level in force, so a tank
   is routed through the saplings it will push over and a lorry round them (operations.js `blocked`). */
P.pathTo=function(u     ,target     ,vehicle     ){
 if(!vehicle||!u||!u.vehicle)return basePathTo.apply(this,arguments);
 const was=this._crushing;this._crushing=this.crushLevelOf(u);
 try{return basePathTo.apply(this,arguments);}finally{this._crushing=was;}
};
/* The reference router (operations.js) knows it too, so that swapping one router for the other — which is
   how the fast one is proved identical (test-render-physics.cjs) — changes nothing about who drives through
   what. */
const baseReference=P.pathToReference;
if(baseReference)P.pathToReference=function(u     ,target     ,vehicle     ){
 if(!vehicle||!u||!u.vehicle)return baseReference.apply(this,arguments);
 const was=this._crushing;this._crushing=this.crushLevelOf(u);
 try{return baseReference.apply(this,arguments);}finally{this._crushing=was;}
};
if(baseDrive)P.driveVehicle=function(v     ,dt     ){
 const was=this._crushing,level=this.crushLevelOf(v);this._crushing=level;
 const x=v.x,y=v.y;
 try{baseDrive.call(this,v,dt);}finally{this._crushing=was;}
 /* Whatever the hull is now on that it could push through, it has pushed through. */
 if(level&&(Math.abs(v.x-x)>1e-4||Math.abs(v.y-y)>1e-4))this.crushUnder(v,CinderDMath.atan2(v.y-y,v.x-x));
};
P.crushUnder=function(v     ,heading     ){
 const level=this.crushLevelOf(v);if(!level)return;
 const hw=(v.w||4)/2+.15,hd=(v.d||2)/2+.15,a=v.angle||0,c=CinderDMath.cos(a),s=CinderDMath.sin(a);
 const R=Math.hypot(hw,hd)+1;
 let changed=false,foliage=false;
 const C=this.GRID_CELL||6,pad=this.GRID_PAD||2;
 const x0=Math.floor((v.x-R)/C)+pad,x1=Math.floor((v.x+R)/C)+pad,y0=Math.floor((v.y-R)/C)+pad,y1=Math.floor((v.y+R)/C)+pad;
 const under=(ox     ,oy     ,ow     ,od     )=>{
  /* The object's box against the hull's: in the hull's own frame, near enough. */
  const dx=ox-v.x,dy=oy-v.y,lx=dx*c+dy*s,ly=-dx*s+dy*c;
  const ex=Math.abs(ow*c)/2+Math.abs(od*s)/2,ey=Math.abs(ow*s)/2+Math.abs(od*c)/2;
  return Math.abs(lx)<hw+ex*.6&&Math.abs(ly)<hd+ey*.6;
 };
 const seen=new Set();
 for(let gx=Math.max(0,x0);gx<=Math.min(this.gridW-1,x1);gx++)for(let gy=Math.max(0,y0);gy<=Math.min(this.gridH-1,y1);gy++){
  const list=this.cells&&this.cells[gy*this.gridW+gx];if(!list)continue;
  for(const o of list){
   if(seen.has(o)||o.hp<=0||!o.crush||o.crush>level)continue;seen.add(o);
   if(!under(o.x,o.y,o.w,o.d))continue;
   if(o.fixture==='tree'){
    const t=this.treeOf(o);if(t&&!t.felled){t.pushed={x:CinderDMath.cos(heading),y:CinderDMath.sin(heading)};this.fellTree(t,heading,'a '+(this.vehicleClass?.(v)?.name||'vehicle'));changed=true;}
   }else if(o.fixture==='log'||o.fixture==='stump'){/* driven over */}
   else if(o.fixture==='car'){
    if(!o.flattened){o.flattened=true;o.h=Math.min(o.h,.55);o.crush=1;changed=true;
     this.log('ARMOUR','A '+(this.vehicleClass?.(v)?.name||'vehicle')+' has driven over a car.');}
   }else if(Math.max(o.w,o.d)>3.2){this.breachStrip(o,v);changed=true;}
   else{o.hp=0;o.crushed=true;changed=true;this.structureFell?.(o);}
  }
 }
 for(const f of this.foliage||[]){
  if(f.gone||!f.bush)continue;
  if(Math.abs(f.x-v.x)>R||Math.abs(f.y-v.y)>R)continue;
  if(under(f.x,f.y,f.r*1.4,f.r*1.4)){f.gone=true;foliage=true;this.foliageLook=(this.foliageLook||0)+1;}
 }
 if(changed)this.rebuildSpatial();
 if(changed||foliage)this.rebuildFoliage();
};

/* A vehicle through a long hedge or a garden wall makes a gap the width of itself, not the whole hedge
   gone: what is left either side stands. */
P.breachStrip=function(o     ,v     ){
 const along=o.w>=o.d,len=along?o.w:o.d,gap=Math.max(v.w||4,v.d||2)*.55+1.2;
 const at=along?v.x:v.y,lo=(along?o.x:o.y)-len/2,hi=lo+len;
 const g0=clamp(at-gap/2,lo,hi),g1=clamp(at+gap/2,lo,hi);
 const piece=(a     ,b     )=>{if(b-a<.6)return null;const m=(a+b)/2;return along?{x:m,y:o.y,w:b-a,d:o.d}:{x:o.x,y:m,w:o.w,d:b-a};};
 const left=piece(lo,g0),right=piece(g1,hi);
 if(!left&&!right){o.hp=0;o.crushed=true;this.structureFell?.(o);return;}
 const first=left||right;
 Object.assign(o,first);o.breached=true;
 if(left&&right){const p=this.object(right.x,right.y,right.w,right.d,o.h,o.material,o.hp,o.z||0);
  p.fixture=o.fixture;p.crush=o.crush;p.breached=true;if(o.building!=null)p.building=o.building;}
};

/* ---- the step ------------------------------------------------------------------------------------- */

P.setup=function(){
 baseSetup.call(this);
 if(this.mode==='lab')return;
 this.growTrees();
};
P.step=function(dt     ){
 if(this.result)return;
 baseStep.call(this,dt);
 /* A trunk that has run out of strength comes down. Asked a few times a second, not every step. (Clear air 7.174)
    Asked of the trunks the battle's record says came down since the last asking (operations.js fallsSince), not of
    every tree: on the 172's field that was 254,000 trees, 5-8 ms each time. When the record cannot say, every tree. */
 if(this.trees&&this.trees.length&&this.tick%6===0){
  const at=TREE_FALLS.get(this),fell=at!=null&&this.fallsSince?this.fallsSince(at):null;
  TREE_FALLS.set(this,this.fallsMark?this.fallsMark():null);
  const down=(t     )=>{
   if(!t||t.felled)return;
   const o=this.objects[t.trunk];
   if(o&&o.hp<=0&&!o.editorRemoved)this.fellTree(t,this.fallAngleOf(t),t.lastBlast&&this.time-(t.lastBlastAt||0)<2?'a shell':'fire');
  };
  if(fell){for(const f of fell){const t=this.treeOf(f.o);if(t&&this.objects[t.trunk]===f.o)down(t);}}
  else for(const t of this.trees)down(t);
 }
};
/* (Clear air 7.174) where each battle's trees are up to in the record of falls */
const TREE_FALLS=new WeakMap();
/* The sandbox plants a copse where one is put, and takes the trees away with one that is erased. */
const baseSandbox=P.sandboxApply;
if(baseSandbox)P.sandboxApply=function(input     ,record     ){
 const before     =new Set(this.zones||[]);
 const out=baseSandbox.apply(this,arguments);
 if(out||!this.treesGrown)return out;
 const after     =new Set(this.zones||[]);
 for(const z of after)if(!before.has(z)&&z.type==='grove')this.plantCopse(z);
 for(const z of before)if(!after.has(z)&&z.type==='grove'){
  for(const t of this.trees||[]){
   if(Math.hypot(t.x-z.x,t.y-z.y)>z.r+.5)continue;
   for(const id of [t.trunk,t.stump,...(t.log||[])]){const o=id!=null?this.objects[id]:null;if(o){o.hp=0;o.editorRemoved=true;}}
   if(t.crown!=null&&this.foliage[t.crown])this.foliage[t.crown].gone=true;
   t.felled=true;t.removed=true;
  }
  for(const f of this.foliage||[])if(f.bush&&Math.hypot(f.x-z.x,f.y-z.y)<z.r+1)f.gone=true;
  this.foliageLook=(this.foliageLook||0)+1;this.rebuildSpatial();this.rebuildFoliage();
 }
 return out;
};
/* The sandbox plants a copse where it is put. */
P.plantCopse=function(z     ){
 if(!this.trees)this.trees=[];if(!this.foliage)this.foliage=[];
 const B=TREES.biomes[(this.biome&&this.biome.key)||'winter']||TREES.biomes.winter;
 const r=rngFrom(hash(((this.operationSeed||1)^Math.round(z.x*97+z.y*131))>>>0));
 const n=Math.max(2,Math.round(Math.PI*z.r*z.r*TREES.copse));
 for(let i=0,tries=0;i<n&&tries<n*6;tries++){
  const a=r()*Math.PI*2,d=Math.sqrt(r())*z.r,x=z.x+CinderDMath.cos(a)*d,y=z.y+CinderDMath.sin(a)*d;
  if(this.trees.some((t     )=>!t.felled&&Math.hypot(t.x-x,t.y-y)<TREES.spacing)||!this.treeRoom(x,y,.3))continue;
  this.makeTree(x,y,pickKind(r,B.mix),r,B);i++;
 }
 this.rebuildSpatial();this.rebuildFoliage();
};
})();
