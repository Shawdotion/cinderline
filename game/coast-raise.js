/* GENERATED from src/coast-raise.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Old Coast 7.0 "The Parish" (K, the window): a fight's ground raised from the land as it was made
   (HOUSEHOLD-ROGUE.md §10.4, §10.5, §10.6, §16.3 K, §16.4 the seam). Owner: K. Switches S.coastRaiseModel (this file and
   coast-kinds.js) and S.coastStandsModel (stands.js), both in S.coastSwitches and S.livingSwitches.

   P.coastRaise(plan, rect, at) raises everything inside the rectangle of the plan (coast-plan.js, G's: pure data) for
   every agent, nothing simplified, and gives back the place: {w, h, anchor, front, gates, choke, exits, view, cinema,
   bells, people, containers, stands, kind}. It is also the Hold's place kind 'coast' (S.holdPlaces.coast), whose build
   is this raise, so S.holdSettings({place:'coast', coast:{seed, opts, window|rect, at}}) fights on it (F's settings).

   THE GROUND. The window's own relief over the prototype's ground, on this battle only (sim.heightAt and
   sim.terrainHeightAt own properties, as duel-arenas.js raises its roofs, so no other battle asks through anything of
   this): the plan's ground, sampled onto a one-metre grid, less the window's datum (the meadow by the water), with each
   holloway's cut taken out of it. Water goes through waters.js at the day's level: the river's channel, its fords at
   their depth today (a man is blocked past 1.25 m, waters.js's own limit), the stone bridge, and THE MOAT as a closed
   loop with its causeway as a bridge (P5: men crossed only by the causeway, 10 of 10 crossings in two seeds; no
   waters.js hunk needed). waters.js cuts its channels into the ground below it, so the window's relief is held level
   (nought) for a few metres either side of every channel, as a floodplain is; it rises from there.

   THE HOLLOWAY: where a lane climbs a slope, a cut 1-3 m deep (the plan's), a flat bottom 3 m wide and steep sides, with
   a hedge along each lip: a trench nobody dug. A file in it cannot turn, and the way out is behind.

   STRUCTURES through coast-kinds.js's plans and district-gen.js's P.raiseBuilding (the same walls and openings as every
   building), each with its fabric (o.fabric for the drawing; stone as masonry, timber and cob as a frame wall for the
   battle). The yard of a cour is walled to the buildings round it, with one gate on the street; the churchyard is walled
   with its lychgate; a manor's platform is walled to its gatehouse, so whoever holds the gatehouse holds the manor.
   Furniture is the period's (a trestle, a chest, the hearth), and every chest, coffer, cask and heap of sheaves is a
   container by id (place.containers; G's S.coastManifest says what is in it).

   HEDGE BANKS round the closes, as country.js lays the bocage: an earth bank (blocks feet and rounds) with its hedge on
   top (blocks sight), broken only at field gates and where a lane goes through. Runs that are not square to the window
   are laid as a stair of short pieces.

   WHAT GROWS: hedge oaks along the banks and the orchards about the cours (trees.js trees, in leaf by the date), and
   stands (stands.js: corn by the date on the strips, the hay before it is mown).

   THE PEOPLE AT THE HOUR: who is where is worked out from each household's day and the calendar, never stepped: asleep at
   home at night, at mass on a Sunday morning, at the beasts at first light, in the fields or the yard by day by trade and
   season (§10.6). F makes agents of those in the window.

   THE BELL as an emitter in the tower; THE EXITS where the roads leave the window (for the way out and each man's
   leaving); THE VIEW, a crane per kind of window (C4 of the cut list: the still view finder is cut).

   Cut (§16.12): C1 ridge and furrow (the strips are flat, read as stands and drawn as crops), C2 the mill and its leat,
   C3 the French manor as a raid target (raised, its causeway held, untouched by the raid's kinds). EST unless cited. */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S,clamp}=root.CinderSim,P=S.prototype;
const DM=()=>root.CinderDMath;
const RM=S.coastRaiseModel||(S.coastRaiseModel={on:true});
for(const L of [S.coastSwitches||(S.coastSwitches=[]),S.livingSwitches||(S.livingSwitches=[])])if(!L.includes('coastRaiseModel'))L.push('coastRaiseModel');
const on=()=>RM.on===true;
const N=RM.n=Object.assign(RM.n||{},{
 cell:1,                                   // m: the window's relief grid
 flat:3,                                   // m past a channel's reach the ground is held level (the floodplain)
 rise:12,                                  // m over which it comes back to the plan's ground
 hollow:{floor:1.5,side:.45,taper:25,lip:.7,hedge:{h:2.4,t:1}},   // half the bottom; m of side a metre of depth; ends; the lip hedge
 bank:{h:1.15,t:1.6},hedge:{h:2.7,t:1.1},gate:3.6,   // the bocage's bank and hedge (country.js's own, EST 1-1.5 m), a field gate
 yard:{h:2.2,t:.5,gate:3.2},churchyard:{h:1.5,t:.8,gate:2.6},manorWall:{h:3.2,t:.8},   // walls (EST)
 tower:14,                                 // m: the church tower's walls (EST 12-18 m; nobody climbs it in 7.0)
 moat:{width:9,depth:1.8,gap:1.5},         // EST 6-12 m wide, 1.5-2 m of water; its centre line this far off the platform
 river:{width:14,depth:2.2,ford:.55,fordLen:18,bridge:4.5},
 trees:{every:23,orchard:7,inLeaf:[4,11]}, // m between hedge oaks; m between orchard trees; months in leaf (late April to November)
 margin:30,                                // m round the window a river's course is kept for
 /* the look (drawing only, EST colours): Caen stone, a pale cream limestone, for the masonry's courses; the hedge bank's
    earth under its grass for the courses box-geom.js gives an earth ('sand') box */
 look:{caen:['#cfc5a8','#c6bb9e','#d8cfb4','#bdb295'],earth:['#6c6a47','#66643f','#737150']},
 stats:{raised:0,objects:0,buildings:0,ms:0,people:0}
});
RM.stats=N.stats;
/* an apple in an orchard (trees.js's kinds; EST): a small trunk, a low wide crown */
if(S.treeModel&&S.treeModel.kinds&&!S.treeModel.kinds.apple)S.treeModel.kinds.apple={trunk:[.18,.3],height:[4,6.5],crownBase:[1.4,2],crown:[2,3],leaf:.75};

/* ---- streams: a hash of the seed and the stage's name, arithmetic only (the town's way) ------------------------------ */
function hashS(s     ){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function stream(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
const sq=(x     )=>x*x,dist=(ax     ,ay     ,bx     ,by     )=>Math.sqrt(sq(ax-bx)+sq(ay-by));
const smooth=(t     )=>{t=clamp(t,0,1);return t*t*(3-2*t);};
function segNear(px     ,py     ,ax     ,ay     ,bx     ,by     ){const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy||1e-9,t=clamp(((px-ax)*dx+(py-ay)*dy)/l,0,1);return{d:Math.sqrt(sq(ax+dx*t-px)+sq(ay+dy*t-py)),t};}
function polyLen(pts     ){let L=0;for(let i=1;i<pts.length;i++)L+=dist(pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1]);return L;}

/* ==== the plan as the raise reads it (7.0 integration) ==================================================================
   G's plan (coast-plan.js, S.coastParishPlan) is the land; the raise reads it through this view, made once a plan and
   kept beside it: G's building kinds as this file's kinds (coast-kinds.js), each set on the centre of G's footprint at
   its kind's own size; a cour's plot and a churchyard as the enclosures walled round with their gates; the fords and
   bridges at their points, the holloways' stretches as shares of their road's length, a close's one gate as its gates,
   a manor's platform, moat and causeway in the raise's terms. Nothing of G's is written into. (The stub plan this file
   carried until G's landed is gone: G's replaces it whole.) */
const KIND     ={'coast-house':'cour-house','coast-cottage':'cottage','coast-barn':'barn','coast-byre':'byre','coast-bakehouse':'bakehouse','coast-presbytery':'presbytery',
 'coast-tithebarn':'barn','coast-smithy':'smithy','coast-church':'church','coast-gatehouse':'gatehouse','coast-hall':'hallhouse','coast-kitchen':'kitchen',
 'coast-chapel':'chapel','coast-stable':'byre'};          // (no dovecote kind yet: G's dovecotes are not raised)
const VIEWS=new WeakMap();
function viewOf(g     ){
 if(!g)return null;let v=VIEWS.get(g);if(v)return v;
 const K=S.coastKinds||{},mid=(q     )=>[(q[0]+q[2])/2,(q[1]+q[3])/2];
 const buildings=[];
 for(const b of g.buildings){const kind=KIND[b.kind],k=K[kind];if(!k)continue;
  const turned=b.front==='e'||b.front==='w',bw=turned?k.size[1]:k.size[0],bd=turned?k.size[0]:k.size[1],[cx,cy]=mid(b.fp);
  buildings.push({id:b.id,kind,fp:{x0:Math.round(cx-bw/2),y0:Math.round(cy-bd/2)},front:b.front||'s',fabric:b.fabric,roof:b.roof,age:b.age,plot:b.plot,
   household:b.household,ruin:b.state==='ruin',manor:b.manor!=null?b.manor:null,parish:b.parish!=null?b.parish:null});}
 /* the enclosures: a cour's yard walled to its buildings with one gate on its front; the churchyard with its lychgate */
 const gateAt=(rect     ,front     ,gate     )=>front==='n'||front==='s'?(gate?gate[0]:(rect[0]+rect[2])/2):front==='e'?rect[2]:rect[0];
 for(const pl of g.plots){if(pl.kind!=='cour')continue;const q=pl.rect;
  buildings.push({id:'yard'+pl.id,kind:'cour-gate',fp:{x0:q[0],y0:q[1]},fp2:{x0:q[0],y0:q[1],x1:q[2],y1:q[3]},front:pl.front||'s',gate:gateAt(q,pl.front,pl.gate),
   plot:pl.id,household:pl.hearth,ruin:pl.state==='ruin'});}
 for(const p of g.parishes){const cy=p.churchyard;if(!cy||!cy.rect)continue;const q=cy.rect;
  buildings.push({id:'churchyard'+p.id,kind:'churchyard',fp:{x0:q[0],y0:q[1]},fp2:{x0:q[0],y0:q[1],x1:q[2],y1:q[3]},front:cy.side||'s',gate:gateAt(q,cy.side,cy.gate),parish:p.id});}
 const rivers=g.rivers.map((r     )=>({id:r.id,name:r.name,kind:r.kind,pts:r.pts,width:r.width,depth0:r.depth0,
  fords:(r.fords||[]).map((f     )=>({id:f.id,at:{x:f.x,y:f.y},bed:f.bed,road:f.road})),bridges:(r.bridges||[]).map((b     )=>({id:b.id,at:{x:b.x,y:b.y},width:b.width})),mills:[]}));
 const roads=g.roads.map((r     )=>{const cum=[0];for(let i=1;i<r.pts.length;i++)cum.push(cum[i-1]+dist(r.pts[i-1][0],r.pts[i-1][1],r.pts[i][0],r.pts[i][1]));const L=cum[cum.length-1]||1;
  return{id:r.id,rank:r.rank,name:r.name,width:r.width,pts:r.pts,hollow:(r.hollow||[]).map((h     )=>({a:cum[h.a]/L,b:cum[Math.min(h.b,cum.length-1)]/L,depth:h.depth}))};});
 const closes=g.closes.map((c     )=>({id:c.id,poly:c.poly,bank:{h:c.bank&&c.bank.h||N.bank.h},gates:c.gate?[c.gate]:[]}));
 const manors=g.manors.map((m     )=>{const q=m.platform,cw=m.causeway;
  return{id:m.id,name:(g.parishes[m.parish]||{}).name,platform:{x0:q[0],y0:q[1],x1:q[2],y1:q[3]},moat:m.moat?{width:m.moat.width,depth:m.moat.depth}:null,
   causeway:cw?{x:(cw.a[0]+cw.b[0])/2,y:(cw.a[1]+cw.b[1])/2,angle:DM().atan2(cw.b[1]-cw.a[1],cw.b[0]-cw.a[0]),width:cw.width||3.5,length:Math.max(dist(cw.a[0],cw.a[1],cw.b[0],cw.b[1]),(m.moat?m.moat.width:0)+6)}:null,
   gatehouse:m.gatehouse,parish:m.parish};});
 v={seed:g.seed,w:g.w,h:g.h,opts:{tile:g.tile,year:g.year},ground:Object.assign({},g.ground,{nx:g.ground.gw,ny:g.ground.gh}),rivers,parishes:g.parishes,roads,closes,
  strips:g.strips,buildings,manors,names:g.names,windows:g.windows||{},plan:g};
 VIEWS.set(g,v);return v;
}
/* THE NAME. The seam's S.coastPlan is already shores.js's (Shores 5.9: the generated coasts' planner, S.coastPlan =
   planCoast), so the parish's plan has its own, S.coastParishPlan (G's), and the raise asks for it here by seed. */
S.coastWindowPlan=function(seed     ,opts     ){
 const g=S.coastParishPlan?S.coastParishPlan(seed,opts||{}):null;
 return g?viewOf(g):null;
};
S.coastPlanView=viewOf;
/* the windows a plan offers by kind (G's plan may name its own; otherwise one about each kind of place) */
S.coastRects=function(plan     ){return plan.windows||{};};

/* ==== the raise ======================================================================================================= */
let RAISING     =null;   // the raise under way: the furniture is the period's, not district-gen.js's
P.coastRaise=function(plan     ,rect     ,at     ){
 const t0=Date.now();
 at=Object.assign({year:1431,month:10,day:9,hour:7,dow:2,level:0},at||{});
 const x0=rect.x0,y0=rect.y0,W=Math.round(rect.x1-rect.x0),H=Math.round(rect.y1-rect.y0);
 const seed=hashS('coast-raise:'+plan.seed+':'+x0+','+y0+','+W+','+H);
 this.map={w:W,h:H};this.objects=this.objects||[];this.buildings=this.buildings||[];
 this.relief=[];this._reliefVer=(this._reliefVer|0)+1;this._reliefGrid=null;
 this.channels=null;this._chanIndex=null;this.waterBodies=null;
 this.trees=[];this.foliage=[];this.roads=[];
 const L=(x     ,y     )=>[x-x0,y-y0],inW=(x     ,y     ,m      )=>x>=-(m||0)&&y>=-(m||0)&&x<=W+(m||0)&&y<=H+(m||0);
 const place     ={kind:rect.kind||'field',w:W,h:H,rect:{x0,y0,x1:x0+W,y1:y0+H},win:rect,at,exits:[],bells:[],people:[],containers:[],gates:[],buildings:[],stands:[]};
 this.coastPlace=place;
 /* THE LOOK, drawing only and on this battle only (as its ground is): the season's palette with the walls in Caen stone,
    the banks in earth, and none of district.js's scattered decorative trees, since every tree in a window is the raise's.
    Asked lazily, so it follows the biome whenever the battle sets it; nothing in the battle reads it. */
 const lookOf={base:null,p:null};
 this.palette=function(){const b=P.palette?P.palette.call(this):{};if(b!==lookOf.base){lookOf.base=b;lookOf.p=Object.assign({},b,{masonry:N.look.caen,sandbag:N.look.earth,trees:0});}return lookOf.p;};
 /* ---- water: the river at the day's level, the moats as loops with their causeways (P5) ---- */
 const rise=clamp(at.river&&at.river.level!=null?at.river.level:at.level||0,-.4,3);
 for(const rv of plan.rivers||[]){
  const pts=rv.pts.map(([x,y]     )=>L(x,y));
  /* keep the course where it comes within the margin of the window, a point either side */
  let lo=-1,hi=-1;for(let i=0;i<pts.length;i++)if(inW(pts[i][0],pts[i][1],N.margin+rv.width)){if(lo<0)lo=i;hi=i;}
  if(lo<0)continue;const course=pts.slice(Math.max(0,lo-1),Math.min(pts.length,hi+2));if(course.length<2)continue;
  const len=polyLen(course),along=(q     )=>{let best=Infinity,a=0,acc=0;for(let i=1;i<course.length;i++){const [ax,ay]=course[i-1],[bx,by]=course[i],n=segNear(q[0],q[1],ax,ay,bx,by),l=dist(ax,ay,bx,by);if(n.d<best){best=n.d;a=acc+n.t*l;}acc+=l;}return a/len;};
  /* (only the fords and bridges on the stretch kept: one far down the river would sit at the course's end) */
  const near=(q     )=>typeof q.at==='number'||inW(q.at.x-x0,q.at.y-y0,N.margin);
  const fords=(rv.fords||[]).filter(near).map((f     )=>{const p=typeof f.at==='number'?null:L(f.at.x,f.at.y),a=p?along(p):f.at,
   depth=at.river&&at.river.fords&&at.river.fords[f.id]!=null?at.river.fords[f.id]:at.fords&&at.fords[f.id]!=null?at.fords[f.id]:(f.bed!=null?f.bed:N.river.ford)+rise;
   return{at:clamp(a,0,1),depth:Math.max(.05,depth),length:N.river.fordLen,id:f.id};});
  /* a bridge's deck runs along the road, across the river: square to the course where it stands */
  const bridges=(rv.bridges||[]).filter(near).map((b     )=>{const p=L(b.at.x,b.at.y);
   let ang=0,best=Infinity;for(let i=1;i<course.length;i++){const [ax,ay]=course[i-1],[bx,by]=course[i],n=segNear(p[0],p[1],ax,ay,bx,by);if(n.d<best){best=n.d;ang=DM().atan2(by-ay,bx-ax)+Math.PI/2;}}
   return{x:p[0],y:p[1],angle:ang,width:b.width||N.river.bridge,length:rv.width+10,id:b.id};});
  /* the bed stays where it is and the water rises over it: the level and every depth go up together */
  const ch=this.addRiver({points:course,width:rv.width,depth:(rv.depth0||N.river.depth)+rise,level:-.7+rise,name:rv.name||rv.id,fords,bridges});
  ch.coast={id:rv.id,rise,fords:fords.map((f     )=>({id:f.id,depth:f.depth}))};
  ch.fords.forEach((f     ,i     )=>{f.id=fords[i].id;});
 }
 for(const m of plan.manors||[]){
  const pf=m.platform;if(!m.moat||!m.causeway)continue;      // (a manor on a rise has no moat: G's form 'rise')
  if(!inW(pf.x0-x0,pf.y0-y0,60)&&!inW(pf.x1-x0,pf.y1-y0,60))continue;
  const g=(m.moat&&m.moat.width||N.moat.width)/2+N.moat.gap,a=L(pf.x0-g,pf.y0-g),b=L(pf.x1+g,pf.y1+g),rr=6,loop=[];
  /* a rounded rectangle round the platform, closed (its first point again at the end) */
  const cs=[[b[0]-rr,a[1]+rr,-Math.PI/2],[b[0]-rr,b[1]-rr,0],[a[0]+rr,b[1]-rr,Math.PI/2],[a[0]+rr,a[1]+rr,Math.PI]];
  for(const [cx,cy,a0] of cs)for(let k=0;k<=3;k++){const an=a0+k*Math.PI/6;loop.push([cx+DM().cos(an)*rr,cy+DM().sin(an)*rr]);}
  loop.push(loop[0].slice());
  const cw=m.causeway,cp=L(cw.x,cw.y);
  const ch=this.addRiver({points:loop,width:m.moat&&m.moat.width||N.moat.width,depth:m.moat&&m.moat.depth||N.moat.depth,level:-.7,name:'the moat of '+(m.name||m.id),
   bridges:[{x:cp[0],y:cp[1],angle:cw.angle||0,width:cw.width||3.5,length:cw.length||N.moat.width+6}]});
  ch.coast={id:m.id,moat:true};
  place.moat={id:m.id,loop,causeway:{x:cp[0],y:cp[1],angle:cw.angle||0,width:cw.width||3.5,length:cw.length||N.moat.width+6},platform:{x0:pf.x0-x0,y0:pf.y0-y0,x1:pf.x1-x0,y1:pf.y1-y0}};
 }
 /* ---- the ground: the plan's, less the datum, level by the water, the holloways cut out of it ---- */
 const Gp=plan.ground,cellP=Gp&&Gp.cell||10,gnx=Gp&&(Gp.nx||Math.round(plan.w/cellP)+1);
 const zP=(x     ,y     )=>{if(!Gp)return 0;const gx=clamp(x/cellP,0,gnx-1.001),gy=clamp(y/cellP,0,(Gp.ny||Math.round(plan.h/cellP)+1)-1.001),i=Math.floor(gx),j=Math.floor(gy),fx=gx-i,fy=gy-j,Z=Gp.z;
  return Z[j*gnx+i]*(1-fx)*(1-fy)+Z[j*gnx+i+1]*fx*(1-fy)+Z[(j+1)*gnx+i]*(1-fx)*fy+Z[(j+1)*gnx+i+1]*fx*fy;};
 const C=N.cell,nx=Math.ceil(W/C)+1,ny=Math.ceil(H/C)+1,T=new Float32Array(nx*ny);
 const chans=this.channels||[];
 /* the datum: the lowest of the plan's ground beside the water in the window, or the window's lowest */
 let datum=Infinity;
 for(const ch of chans)for(const s of ch.segs)for(let k=0;k<=4;k++){const x=s.ax+(s.bx-s.ax)*k/4,y=s.ay+(s.by-s.ay)*k/4;if(inW(x,y))datum=Math.min(datum,zP(x+x0,y+y0));}
 if(!Number.isFinite(datum)){for(let j=0;j<ny;j+=8)for(let i=0;i<nx;i+=8)datum=Math.min(datum,zP(i*C+x0,j*C+y0));}
 if(!Number.isFinite(datum))datum=0;
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  const x=i*C,y=j*C;let near=Infinity;
  for(const ch of chans){if(x<ch.bbox.x0-N.rise-N.flat||x>ch.bbox.x1+N.rise+N.flat||y<ch.bbox.y0-N.rise-N.flat||y>ch.bbox.y1+N.rise+N.flat)continue;
   for(const s of ch.segs){const n=segNear(x,y,s.ax,s.ay,s.bx,s.by);near=Math.min(near,n.d-ch.reach);}}
  const fade=near===Infinity?1:smooth((near-N.flat)/N.rise);
  T[j*nx+i]=Math.max(0,zP(x+x0,y+y0)-datum)*fade;
 }
 /* the holloways: each stretch the plan sinks, tapered in at its ends */
 const HO=N.hollow,lips=[],CUT=new Float32Array(nx*ny);
 for(const rd of plan.roads||[]){
  if(!rd.hollow||!rd.hollow.length)continue;
  const pts=rd.pts.map(([x,y]     )=>L(x,y)),len=polyLen(pts);
  for(const hs of rd.hollow){
   const a=hs.a*len,b=hs.b*len,D=hs.depth,reach=HO.floor+D*HO.side+1;
   let acc=0;
   for(let s=1;s<pts.length;s++){
    const [ax,ay]=pts[s-1],[bx,by]=pts[s],l=dist(ax,ay,bx,by),s0=acc;acc+=l;
    if(acc<a-HO.taper||s0>b+HO.taper)continue;
    const i0=clamp(Math.floor((Math.min(ax,bx)-reach)/C),0,nx-1),i1=clamp(Math.ceil((Math.max(ax,bx)+reach)/C),0,nx-1),j0=clamp(Math.floor((Math.min(ay,by)-reach)/C),0,ny-1),j1=clamp(Math.ceil((Math.max(ay,by)+reach)/C),0,ny-1);
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
     const n=segNear(i*C,j*C,ax,ay,bx,by),sAt=s0+n.t*l;
     const taper=sAt<a?smooth(1-(a-sAt)/HO.taper):sAt>b?smooth(1-(sAt-b)/HO.taper):1;if(taper<=0)continue;
     const d=D*taper,side=n.d<=HO.floor?1:1-(n.d-HO.floor)/(d*HO.side+1e-6);if(side<=0)continue;
     /* the deepest of the cuts at a point (where two stretches meet, not both) */
     const k=j*nx+i,cut=d*clamp(side,0,1);if(cut>CUT[k])CUT[k]=cut;
    }
    /* a hedge on each lip, where the cut is deep enough to have one (a metre or more) */
    if(D>=1)for(const sgn of [-1,1]){const nxv=-(by-ay)/l,nyv=(bx-ax)/l,off=HO.floor+D*HO.side+HO.lip;
     const qa=Math.max(s0,a)-s0,qb=Math.min(acc,b)-s0;if(qb-qa<2)continue;
     lips.push([ax+(bx-ax)*qa/l+nxv*off*sgn,ay+(by-ay)*qa/l+nyv*off*sgn,ax+(bx-ax)*qb/l+nxv*off*sgn,ay+(by-ay)*qb/l+nyv*off*sgn,rd.id]);}
   }
  }
 }
 for(let k=0;k<T.length;k++)if(CUT[k]>0)T[k]-=CUT[k];
 /* a moated platform is level: the moat was dug round a flat piece of the clay, and inside it the ground is the meadow's */
 if(place.moat&&S.standInPoly){const lp=place.moat.loop;let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity;for(const [x,y] of lp){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y);}
  for(let j=clamp(Math.floor(b/C),0,ny-1);j<=clamp(Math.ceil(d/C),0,ny-1);j++)for(let i=clamp(Math.floor(a/C),0,nx-1);i<=clamp(Math.ceil(c/C),0,nx-1);i++)if(S.standInPoly(lp,i*C,j*C))T[j*nx+i]=0;}
 const ground={nx,ny,cell:C,T,datum};this.coastGround=ground;
 const gAt=(x     ,y     )=>{const gx=clamp(x/C,0,nx-1.0001),gy=clamp(y/C,0,ny-1.0001),i=Math.floor(gx),j=Math.floor(gy),fx=gx-i,fy=gy-j,k=j*nx+i;
  return T[k]*(1-fx)*(1-fy)+T[k+1]*fx*(1-fy)+T[k+nx]*(1-fx)*fy+T[k+nx+1]*fx*fy;};
 place.groundAt=gAt;
 /* this battle's ground: the window's relief over the prototype's (which is waters.js's channels over the rest) */
 this.heightAt=function(x     ,y     ){return gAt(x,y)+P.heightAt.call(this,x,y);};
 this.terrainHeightAt=function(x     ,y     ){return gAt(x,y)+(P.terrainHeightAt?P.terrainHeightAt.call(this,x,y):P.heightAt.call(this,x,y));};
 /* ---- the roads: drawn on the ground (district.js paints sim.roads), and where they leave the window, its exits ---- */
 const roadsW       =[];
 for(const rd of plan.roads||[]){
  const pts=rd.pts.map(([x,y]     )=>L(x,y));roadsW.push({rd,pts});
  for(let i=1;i<pts.length;i++){const [ax,ay]=pts[i-1],[bx,by]=pts[i];
   if(!(Math.max(ax,bx)<0||Math.min(ax,bx)>W||Math.max(ay,by)<0||Math.min(ay,by)>H))this.roads.push({points:[[ax,ay],[bx,by]],width:rd.width||3.5,track:rd.rank>1,coast:rd.id});
   /* the crossings of the window's edge */
   for(const [ex,ey,fx2,fy2,ax2] of [[0,0,W,0,'y'],[0,H,W,H,'y'],[0,0,0,H,'x'],[W,0,W,H,'x']]){
    const c     =ax2==='y'?ey:ex,ua=ax2==='y'?ay:ax,ub=ax2==='y'?by:bx;if((ua-c)*(ub-c)>0||ua===ub)continue;
    const t=(c-ua)/(ub-ua),px=ax+(bx-ax)*t,py=ay+(by-ay)*t;if(px<-.1||px>W+.1||py<-.1||py>H+.1)continue;void fx2;void fy2;
    const inx=clamp(px,2,W-2),iny=clamp(py,2,H-2);
    if(!place.exits.some((e     )=>Math.abs(e.x-inx)<4&&Math.abs(e.y-iny)<4))place.exits.push({x:+inx.toFixed(2),y:+iny.toFixed(2),road:rd.id,rank:rd.rank||2,label:rd.name||rd.id,width:rd.width||3.5});
   }
  }
 }
 place.roads=roadsW.map(({rd,pts})=>({id:rd.id,pts}));
 const onRoad     =(x     ,y     ,pad     )=>roadsW.some(({rd,pts})=>{for(let i=1;i<pts.length;i++)if(segNear(x,y,pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1]).d<(rd.width||3.5)/2+(pad||0))return true;return false;});
 /* ---- what stands: walls, banks and hedges as runs of pieces; buildings through their kinds ---- */
 const rnd=stream(seed^0x51a7);
 const made0=this.objects.length;
 const put=(x     ,y     ,w     ,d     ,h     ,mat     ,hp     ,fabric     ,fixture     )=>{if(x+w/2<0||x-w/2>W||y+d/2<0||y-d/2>H)return null;const o=this.object(x,y,w,d,h,mat,hp);if(fabric)o.fabric=fabric;if(fixture)o.fixture=fixture;return o;};
 /* a straight run as pieces square to the window: along an axis, pieces up to `piece` long; slanting, a stair of short
    overlapping pieces whose steps are as wide as the run is thick, so nothing slips between them */
 const run=(ax     ,ay     ,bx     ,by     ,t     ,piece     ,make     ,gaps      )=>{
  const dx=bx-ax,dy=by-ay,len=Math.sqrt(dx*dx+dy*dy);if(len<.5)return;
  const ux=dx/len,uy=dy/len,major=Math.abs(ux)>=Math.abs(uy),slope=major?Math.abs(uy/ux):Math.abs(ux/uy),cosM=major?Math.abs(ux):Math.abs(uy);
  /* the stretches between the gaps */
  let spans=[[0,len]];
  for(const g of gaps||[]){const a=g.at-g.half,b=g.at+g.half,next=[];for(const [s0,s1] of spans){if(b<=s0||a>=s1){next.push([s0,s1]);continue;}if(a>s0)next.push([s0,a]);if(b<s1)next.push([b,s1]);}spans=next;}
  for(const [s0,s1] of spans){const sl=s1-s0;if(sl<.4)continue;
   const step=slope<.07?piece:clamp(t/Math.max(slope,1e-3),.8,piece),n=Math.max(1,Math.round(sl*cosM/step));
   for(let k=0;k<n;k++){const m=s0+(k+.5)/n*sl,cx=ax+ux*m,cy=ay+uy*m,seg=sl/n*cosM*(slope<.07?1:1.15);
    make(cx,cy,major?seg:t,major?t:seg);}}
 };
 const gapsOn=(ax     ,ay     ,bx     ,by     ,ats     ,half     )=>{const len=dist(ax,ay,bx,by),out=[];for(const [gx,gy] of ats){const n=segNear(gx,gy,ax,ay,bx,by);if(n.d<3)out.push({at:n.t*len,half});}
  /* and wherever a road goes through */
  for(let k=1;k<Math.ceil(len/2);k++){const m=k*2,px=ax+(bx-ax)*m/len,py=ay+(by-ay)*m/len;if(onRoad(px,py,.6))out.push({at:m,half:1.6});}
  return out;};
 const wallRun=(ax     ,ay     ,bx     ,by     ,h     ,t     ,mat     ,hp     ,fabric     ,gaps     ,fixture     )=>run(ax,ay,bx,by,t,6,(cx     ,cy     ,w     ,d     )=>put(cx,cy,w,d,h,mat,hp,fabric,fixture||'wall'),gaps);
 /* the buildings in the window */
 const K=S.coastKinds||{};
 const raised     =[];
 for(const b of plan.buildings||[]){
  const fp=b.fp;let bx0=fp.x0-x0,by0=fp.y0-y0;
  if(b.kind==='cour-gate'||b.kind==='churchyard'){raised.push({b,enclosure:true});continue;}
  const k=K[b.kind];if(!k)continue;
  const [Lk,Dk]=k.size,turned=b.front==='e'||b.front==='w',bw=turned?Dk:Lk,bd=turned?Lk:Dk;
  /* only what stands wholly inside the window: a building the window's edge would cut is not raised (said so) */
  bx0=Math.round(bx0);by0=Math.round(by0);if(bx0<1||by0<1||bx0+bw>W-1||by0+bd>H-1)continue;
  const fabric=S.coastFabricOf(b.kind,b),mat=S.coastMaterialOf(fabric);
  const parts=S.coastPlanKind(b.kind,{x0:bx0,y0:by0},b.front||'s');
  const rb=stream(hashS(plan.seed+':'+b.id));
  const out     ={b,fabric,parts:[],box:{x0:bx0,y0:by0,x1:bx0+bw,y1:by0+bd}};
  for(const pt of parts){
   RAISING={kind:b.kind,part:pt.name,fabric,place,b};
   const n0=this.objects.length;
   let B;try{B=this.raiseBuilding({kind:pt.kind,material:mat,rnd:rb,ruin:!!b.ruin},pt.plan);}finally{RAISING=null;}
   for(let i=n0;i<this.objects.length;i++){const o=this.objects[i];o.fabric=o.furniture?null:fabric;
    if(pt.tower&&!o.furniture&&o.h>2.5)o.h=Math.max(o.h,N.tower);}
   B.kind='coast-'+b.kind;B.part=pt.name;B.coastId=b.id;B.fabric=fabric;B.roofKind=b.roof||k.roof;B.household=b.household!=null?b.household:null;B.plot=b.plot||null;
   if(pt.tower){B.top=N.tower+.4;place.bells.push({x:(pt.plan.outer.x0+pt.plan.outer.x1)/2,y:(pt.plan.outer.y0+pt.plan.outer.y1)/2,z:N.tower-2,b:B.id,of:b.id});}
   for(const r of B.rooms)r.name=r.kind;
   out.parts.push(B);
  }
  place.buildings.push({id:b.id,kind:b.kind,fabric,parts:out.parts.map((B     )=>B.id),box:out.box,household:b.household!=null?b.household:null,ruin:!!b.ruin});
  raised.push(out);
 }
 /* the enclosures: a cour's yard walled to its buildings with one gate; the churchyard with its lychgate */
 const boxes=raised.filter((q     )=>q.box).map((q     )=>q.box);
 const inBox=(x     ,y     ,pad     )=>boxes.some((B     )=>x>B.x0-pad&&x<B.x1+pad&&y>B.y0-pad&&y<B.y1+pad);
 /* where a square run passes through a building (the house is the yard's wall there): gaps, so the wall meets the house */
 const boxGaps=(ax     ,ay     ,bx     ,by     ,pad     )=>{const out=[],h=ay===by;for(const B of boxes){if(h?ay<B.y0-pad||ay>B.y1+pad:ax<B.x0-pad||ax>B.x1+pad)continue;
  const lo=Math.max(h?Math.min(ax,bx):Math.min(ay,by),h?B.x0:B.y0),hi=Math.min(h?Math.max(ax,bx):Math.max(ay,by),h?B.x1:B.y1);if(hi<=lo)continue;
  const o=h?Math.min(ax,bx):Math.min(ay,by),a0=(h?ax>bx:ay>by)?(h?ax:ay)-hi:lo-o,a1=(h?ax>bx:ay>by)?(h?ax:ay)-lo:hi-o;out.push({at:(a0+a1)/2,half:(a1-a0)/2-.15});}return out;};
 for(const q of raised){
  if(!q.enclosure)continue;const b=q.b,e=b.fp2,c=b.kind==='churchyard'?N.churchyard:N.yard,fabric=b.kind==='churchyard'?'stone':S.coastFabricOf('cour-house',b)==='stone'?'stone':'cob';
  const ex0=e.x0-x0,ey0=e.y0-y0,ex1=e.x1-x0,ey1=e.y1-y0,gx=b.gate-x0;
  const sides     ={n:[ex0,ey0,ex1,ey0],s:[ex0,ey1,ex1,ey1],w:[ex0,ey0,ex0,ey1],e:[ex1,ey0,ex1,ey1]};
  for(const s in sides){const [ax,ay,bx,by]=sides[s];
   const gaps=(s===b.front?[{at:(s==='n'||s==='s')?gx-ax:(ey1-ey0)/2,half:c.gate/2}]:[]).concat(boxGaps(ax,ay,bx,by,.3));
   run(ax,ay,bx,by,c.t,6,(cx     ,cy     ,w     ,d     )=>{const o=put(cx,cy,w,d,b.ruin?c.h*.55:c.h,S.coastMaterialOf(fabric),fabric==='stone'?300:120,fabric,'wall');if(o)o.enclosure=b.id;},gaps);
  }
  q.gate={x:gx,y:b.front==='n'?ey0:b.front==='s'?ey1:(ey0+ey1)/2};
  place.gates.push({x:q.gate.x,y:q.gate.y,of:b.id,kind:b.kind==='churchyard'?'lychgate':'cour gate',width:c.gate});
 }
 /* a manor's platform walled round to its gatehouse */
 if(place.moat){const pf=place.moat.platform,gh     =raised.find((q     )=>q.b.kind==='gatehouse'),M=N.manorWall;
  const sides=[[pf.x0,pf.y0,pf.x1,pf.y0],[pf.x0,pf.y1,pf.x1,pf.y1],[pf.x0,pf.y0,pf.x0,pf.y1],[pf.x1,pf.y0,pf.x1,pf.y1]];
  for(const [ax,ay,bx,by] of sides)run(ax,ay,bx,by,M.t,4,(cx     ,cy     ,w     ,d     )=>{if(gh&&cx>gh.box.x0-1.6&&cx<gh.box.x1+1.6&&cy>gh.box.y0-1.6&&cy<gh.box.y1+1.6)return;   /* (the wall meets the gatehouse: G's gatehouse stands a metre in from the platform's edge) */put(cx,cy,w,d,M.h,'brick',600,'stone','wall');});
  if(gh){const B=gh.box;place.choke={x:(B.x0+B.x1)/2,y:B.y0-1,front:{x:0,y:-1},width:3,label:'the gatehouse'};}
 }
 /* the hedge banks round the closes, each shared edge once; gates where the plan says or at the corner nearest a road */
 const seen=new Set(),BK=N.bank,HG=N.hedge;
 for(const cl of plan.closes||[]){
  const poly=cl.poly.map(([x,y]     )=>L(x,y));
  if(!poly.some(([x,y]     )=>inW(x,y,20)))continue;
  const gates=(cl.gates||[]).map(([x,y]     )=>L(x,y));
  if(!gates.length){let best=null,bd=Infinity;for(let i=0;i<poly.length;i++){const [ax,ay]=poly[i],[bx,by]=poly[(i+1)%poly.length],mx=ax+(bx-ax)*.2,my=ay+(by-ay)*.2;
   for(const {pts} of roadsW)for(let s=1;s<pts.length;s++){const d=segNear(mx,my,pts[s-1][0],pts[s-1][1],pts[s][0],pts[s][1]).d;if(d<bd){bd=d;best=[mx,my];}}}
   if(best)gates.push(best);}
  for(let i=0;i<poly.length;i++){
   const [ax,ay]=poly[i],[bx,by]=poly[(i+1)%poly.length],k=[Math.round(ax),Math.round(ay),Math.round(bx),Math.round(by)],key=(k[0]<k[2]||k[0]===k[2]&&k[1]<k[3])?k.join(','):[k[2],k[3],k[0],k[1]].join(',');
   if(seen.has(key))continue;seen.add(key);
   const gaps=gapsOn(ax,ay,bx,by,gates,N.gate/2);
   run(ax,ay,bx,by,BK.t,6,(cx     ,cy     ,w     ,d     )=>{if(inBox(cx,cy,1))return;const h=cl.bank&&cl.bank.h||BK.h;
    const o=put(cx,cy,w,d,h,'sand',600,'bank','bank');
    /* the hedge on the bank: as thick as country.js's, standing from the ground through the bank */
    if(o){const ht=put(cx,cy,w>d?w:HG.t,w>d?HG.t:d,HG.h,'hedge',45,'hedge','hedge');void ht;}},gaps);
  }
 }
 for(const [ax,ay,bx,by] of lips)run(ax,ay,bx,by,HO.hedge.t,5,(cx     ,cy     ,w     ,d     )=>{if(inBox(cx,cy,.5)||onRoad(cx,cy,.2))return;put(cx,cy,w,d,HO.hedge.h,'hedge',45,'hedge','hedge');});
 /* the structures into the battle's grid now, so that what is asked next (where a tree has room, where a man is put)
    asks the window and not the ground the battle was set up on */
 this.objects.forEach((o     ,i     )=>o.id=i);if(this.rebuildSpatial)this.rebuildSpatial();
 /* ---- what grows: hedge oaks along the banks, orchards about the cours, in leaf by the date ---- */
 const TR=N.trees,month=at.month,leafy=month>=TR.inLeaf[0]&&month<=TR.inLeaf[1],Bz={inLeaf:leafy},rt=stream(seed^0x7a3e);
 const free=(x     ,y     ,r     )=>x>2&&y>2&&x<W-2&&y<H-2&&!(this.blocked&&this.blocked(x,y,r))&&!onRoad(x,y,1.5)&&!inBox(x,y,2.5)&&!(this.waterDepth&&this.waterDepth(x,y)>0);
 for(const cl of plan.closes||[]){const poly=cl.poly.map(([x,y]     )=>L(x,y));
  for(let i=0;i<poly.length;i++){const [ax,ay]=poly[i],[bx,by]=poly[(i+1)%poly.length],len=dist(ax,ay,bx,by);
   for(let m=TR.every*(.3+rt()*.7);m<len-4;m+=TR.every*(.7+rt()*.6)){const x=ax+(bx-ax)*m/len,y=ay+(by-ay)*m/len;if(!inW(x,y))continue;
    /* beside the bank, on the field side, not in it */
    const nxv=-(by-ay)/len,nyv=(bx-ax)/len,px=x+nxv*2.2,py=y+nyv*2.2;if(free(px,py,.6))this.makeTree(px,py,'broadleaf',rt,Bz);}}}
 for(const q of raised){if(!q.enclosure||q.b.kind!=='cour-gate'||q.b.ruin)continue;const e=q.b.fp2,ex0=e.x0-x0,ey0=e.y0-y0;
  /* the orchard behind the cour: two short rows on the far side of the yard's wall from the street */
  const back=q.b.front==='n'?1:-1,yb=back>0?ey0+36+5:ey0-5;
  for(let k=0;k<4;k++)for(const dy of [0,TR.orchard]){const x=ex0+4+k*TR.orchard+(rt()-.5),y=yb+back*dy+(rt()-.5);if(inW(x,y)&&free(x,y,.6))this.makeTree(x,y,'apple',rt,Bz);}
 }
 /* ---- stands (stands.js), the corn and the hay by the date ---- */
 if(this.standsOn&&S.coastStands){const st=S.coastStands({x0,y0,x1:x0+W,y1:y0+H},plan,at);this.standsOn(st,(x     ,y     )=>onRoad(x,y,.2));place.stands=st.map((s     )=>({id:s.id,kind:s.kind,height:s.height}));}
 /* ---- the people at the hour, the containers, the view, the band's ground ---- */
 place.people=this.coastPeopleAt(plan,place,at);
 const objs=this.objects.length-made0;
 N.stats.raised++;N.stats.objects=objs;N.stats.buildings=place.buildings.length;N.stats.people=place.people.length;
 kindGround(this,place,raised,plan,L);
 place.objects=objs;place.ms=Date.now()-t0;N.stats.ms=place.ms;
 this.gridVersion=(this.gridVersion||0)+1;
 /* the route search's budget for a window this size: twelve thousand cells (the default) does not go round a moat from
    its far side (a man south of the platform found no way to the gatehouse); the trench mode takes 40,000 for the same
    reason. A search that finds its way early opens no more than it did. */
 this.pathBudget=Math.max(this.pathBudget||12000,Math.min(40000,Math.round(W*H*.6)));
 return place;
};
/* the band's ground and the eye, a crane per kind (C4) */
function kindGround(sim     ,place     ,raised     ,plan     ,L     ){
 const W=place.w,H=place.h,c={x:W/2,y:H/2};
 const church=raised.find((q     )=>q.b.kind==='church'),gh=raised.find((q     )=>q.b.kind==='gatehouse');
 let anchor=c,front={x:1,y:0},eye={x:W/2,y:-20,z:30},look={x:W/2,y:H/2,z:0};
 if(place.kind==='manor'&&place.moat){const m=place.moat,pf=m.platform;
  anchor=gh?{x:(gh.box.x0+gh.box.x1)/2,y:gh.box.y1+2}:{x:(pf.x0+pf.x1)/2,y:(pf.y0+pf.y1)/2};front={x:0,y:-1};
  eye={x:pf.x0-22,y:pf.y0-26,z:12};look={x:m.causeway.x,y:m.causeway.y,z:1};}
 else if(place.kind==='ford'){const ch=(sim.channels||[]).find((q     )=>q.fords&&q.fords.length);
  if(ch){const f=ch.fords[0];anchor={x:f.x,y:f.y-12};front={x:0,y:1};
   const up=S.riverPointAlong(ch,Math.max(0,f.along-45));eye={x:up.x,y:up.y-6,z:10};look={x:f.x,y:f.y,z:0};}}
 else if(place.kind==='street'&&church){const B=church.parts[1]||church.parts[0];
  /* the street along its axis from the church: the place before the porch, and the eye over the churchyard */
  anchor={x:B.x+4,y:B.y+B.d/2+20};front={x:1,y:0};eye={x:B.x-6,y:B.y+B.d/2+10,z:16};look={x:Math.min(W-10,B.x+170),y:B.y+B.d/2+16,z:0};}
 /* (7.0 integration) the plan's window says where its holders stand and which way they face (coast-plan.js windowsOf) */
 const R=place.win||{};if(R.anchor){anchor={x:R.anchor[0]-place.rect.x0,y:R.anchor[1]-place.rect.y0};if(R.front)front={x:R.front[0],y:R.front[1]};}
 const free=(p     )=>{for(let r=0;r<12;r+=.5)for(let a=0;a<12;a++){const x=clamp(p.x+DM().cos(a*.5236)*r,2,W-2),y=clamp(p.y+DM().sin(a*.5236)*r,2,H-2);if(!(sim.blocked&&sim.blocked(x,y,.4)))return{x,y};}return p;};
 place.anchor=free(anchor);place.front=front;
 place.view={eye,at:look,fov:.62};
 place.cinema={side:-1,dist:9,height:1.3,lookZ:1.05,fovY:.5};
 /* where the other side come in: the road ends, the furthest along the front first (holdSetup takes the furthest) */
 place.gates=place.exits.map((e     )=>({x:e.x,y:e.y,road:e.road})).concat(place.gates.filter((g     )=>g.kind));
 if(!place.gates.length)place.gates=[{x:W-3,y:H/2},{x:3,y:H/2}];
}

/* ---- the period's furniture, and its containers (district-gen.js's furnish, for a coast building only) ---- */
const baseFurnish=P.furnish;
P.furnish=function(b     ,plan     ,rnd     ,obj     ){
 if(!RAISING)return baseFurnish.apply(this,arguments);
 const F=S.coastFurniture||{},R=RAISING;
 for(const r of plan.rooms){
  const set=F[r.kind];if(!set||!set.length)continue;
  const iw=r.x1-r.x0-1,id=r.y1-r.y0-1;if(iw<1.5||id<1.5)continue;
  set.forEach(([name,fw,fd,fh,fm,fhp,cont]     ,k     )=>{
   if(R.b.ruin&&cont)return;                       // an empty cour holds nothing worth the name
   const rot=fw>iw*.9;const w=rot?fd:fw,d=rot?fw:fd;if(w>iw||d>id)return;
   for(let tries=0;tries<6;tries++){
    /* against a wall (the hearth in the middle of the hall, as an open hearth is) */
    const mid=name==='hearth'||name==='font'||name==='trestle';
    let cx=mid?(r.x0+r.x1)/2+(rnd()-.5)*Math.max(0,iw-w-1):r.x0+.5+w/2+rnd()*Math.max(0,iw-w),cy=mid?(r.y0+r.y1)/2+(rnd()-.5)*Math.max(0,id-d-1):(rnd()<.5?r.y0+.5+d/2:r.y1-.5-d/2);
    if(name==='altar'){cx=(r.x0+r.x1)/2;cy=(r.y0+r.y1)/2;}
    if(plan.doors.some((dr     )=>{const px=dr.axis==='v'?dr.c:dr.at,py=dr.axis==='v'?dr.at:dr.c,ax=dr.axis==='v'?1.5:dr.w/2+.6,ay=dr.axis==='v'?dr.w/2+.6:1.5;
     return cx+w/2>px-ax&&cx-w/2<px+ax&&cy+d/2>py-ay&&cy-d/2<py+ay;}))continue;
    const o=obj(cx,cy,w,d,fh,fm,fhp);o.furniture=true;o.coastThing=name;
    if(cont){const cid=R.b.id+'/'+r.kind+'/'+name+'/'+k;o.container=cid;R.place.containers.push({id:cid,b:b.id,of:R.b.id,kind:cont,room:r.kind,x:cx,y:cy});}
    break;
   }
  });
 }
};

/* ---- the people at the hour (§10.4, §10.6): from the register's households and the calendar, never stepped ---------
   reg is G's S.coastFolk(plan), read a row at a time (S.coastRow: its hearth, role, trade and age); a building's
   household is its hearth's id. */
P.coastPeopleAt=function(plan     ,place     ,at     ){
 const reg=S.coastFolk&&plan.plan?S.coastFolk(plan.plan):null,out=[],hour=at.hour,month=at.month,sunday=at.dow===0;
 const houses=place.buildings.filter((q     )=>q.household!=null&&!q.ruin);
 const byHH=new Map();for(const q of houses){if(!byHH.has(q.household))byHH.set(q.household,[]);byHH.get(q.household).push(q);}
 const rows=[];
 /* G's register (coast-folk.js): a row by pid, its hearth the household whose buildings it lives in */
 if(reg&&reg.n&&S.coastRow){for(let i=0;i<reg.n;i++){const r=S.coastRow(reg,i);if(r)rows.push({pid:r.pid,hh:r.hearth,role:r.role,trade:r.trade,age:r.age});}}
 const sim=this,church=place.buildings.find((q     )=>q.kind==='church');
 const roomOf=(q     ,names     )=>{for(const id of q.parts){const B=sim.buildings[id];if(!B)continue;for(const r of B.rooms)if(!names||names.includes(r.kind))return{B,r};}return null;};
 const spot=(B     ,r     ,k     )=>{const rr=stream(hashS(k));for(let i=0;i<12;i++){const x=r.x0+1+rr()*(r.x1-r.x0-2),y=r.y0+1+rr()*(r.y1-r.y0-2);if(!(sim.blocked&&sim.blocked(x,y,.3)))return{x,y};}return{x:(r.x0+r.x1)/2,y:(r.y0+r.y1)/2};};
 const yardOf=(q     )=>{const g=place.gates.find((g     )=>g.of&&plan.buildings.some((b     )=>b.id===g.of&&b.household===q.household));return g;};
 for(const p of rows){
  const qs=byHH.get(p.hh)||[];const home=qs.find((q     )=>/house|cottage|presbytery|hallhouse/.test(q.kind))||qs[0];if(!home)continue;
  const key=p.pid+':'+at.year+':'+month+':'+at.day+':'+Math.floor(hour);
  let where     =null,doing='';
  if(hour<5||hour>=21){const q=roomOf(home,['chamber','hall','lodge']);if(q){where=spot(q.B,q.r,key);where.room=q.r.kind;where.b=q.B.id;}doing='asleep';}
  else if(sunday&&hour>=8&&hour<11&&church){const q=roomOf(church,p.role==='priest'?['chancel']:['nave']);if(q){where=spot(q.B,q.r,key);where.room=q.r.kind;where.b=q.B.id;}doing=p.role==='priest'?'saying mass':'at mass';}
  else if(p.role==='priest'){const q=hour<9&&church?roomOf(church,['chancel']):roomOf(home,['hall']);if(q){where=spot(q.B,q.r,key);where.room=q.r.kind;where.b=q.B.id;}doing=hour<9?'saying mass':'at his books';}
  else if(p.role==='head'&&hour>=7&&hour<17&&!(month===12||month<=2)){doing='in the fields';}      // out on his strips: off the window unless his strips are in it
  else if(p.role==='head'&&hour<7){const g=yardOf(home);if(g){where={x:g.x+(stream(hashS(key))()-.5)*6,y:g.y+(home.box.y0<g.y?-4:4),room:'yard'};}doing='at the beasts';}
  else{const q=roomOf(home,p.role==='child'&&hour>=8&&hour<18?null:['hall','kitchen','hall']);if(q){where=spot(q.B,q.r,key);where.room=q.r.kind;where.b=q.B.id;}doing=p.role==='wife'?'at the hearth':p.role==='child'?'about the house':p.role==='servant'?'at work in the house':'at home';}
  if(where&&where.x>=0&&where.y>=0&&where.x<=place.w&&where.y<=place.h)out.push({pid:p.pid,x:+where.x.toFixed(2),y:+where.y.toFixed(2),room:where.room||null,b:where.b!=null?where.b:null,doing,role:p.role,hh:p.hh});
 }
 return out;
};

/* ---- the Hold's place kind (hold.js's hunk asks S.holdPlaces.coast.of) ------------------------------------------------ */
/* not enumerable: the Hold's own screen lists its places by walking S.holdPlaces (hold-ui.js), and a window is not one
   to pick there without a parish */
if(S.holdPlaces)Object.defineProperty(S.holdPlaces,'coast',{enumerable:false,configurable:true,writable:true,value:{label:'The Old Coast',note:'A window of the parish, raised from the land as it was made.',w:300,h:200,
 of(sim     ,spec     ){
  if(!on()||!spec||!spec.coast)return null;
  const c=spec.coast,plan=S.coastWindowPlan(c.seed!=null?c.seed:1,c.opts||{}),rect=c.rect||(S.coastRects(plan)||{})[c.window||'street'];
  if(!plan||!rect)return null;
  const W=Math.round(rect.x1-rect.x0),H=Math.round(rect.y1-rect.y0);
  return{label:'The Old Coast: '+(rect.kind||c.window||'the parish'),note:'',w:W,h:H,
   build(s     ){const pl=s.coastRaise(plan,rect,c.at||{}),ap=approachOf(s,pl,c);
    /* the side that comes starts on its road, near: the holders face it (hold.js puts the other band at the gate
       furthest along the front, so the one gate given is where they stand) */
    if(ap){const dx=ap.x-pl.anchor.x,dy=ap.y-pl.anchor.y,d=Math.hypot(dx,dy)||1;pl.front={x:dx/d,y:dy/d};pl.approach=ap;}
    return{anchor:pl.anchor,front:pl.front,gates:ap?[ap]:pl.gates,choke:pl.choke||null,exits:pl.exits,cinema:pl.cinema,bells:pl.bells,outside:true};}};
 }}});
/* (7.0 integration) where the side that comes in stands when the fight begins: on the road it came by (the exit nearest
   where it came from, spec.coast.from in plan metres; else the one furthest along the holders' front), walked in from the
   window's edge until it is `near` of the holders (EST 45 m: the street's length a raid is seen at when it is too late to
   do more than stand; a ride's warning is what came before the window, R's). Raised windows are 200-300 m across, and
   from their edges a raid never met (K's and F's measures: 260 m off, or stood 70 m off at a wall). */
function approachOf(sim     ,pl     ,c     ){
 if(!pl||!pl.exits||!pl.exits.length)return null;
 const near=clamp(+c.near||45,15,120),A=pl.anchor,q=pl.rect;
 let ex=null,bd=Infinity;
 for(const e of pl.exits){const d=c.from?Math.hypot(e.x+q.x0-c.from[0],e.y+q.y0-c.from[1]):-((e.x-A.x)*pl.front.x+(e.y-A.y)*pl.front.y);if(d<bd){bd=d;ex=e;}}
 if(!ex)return null;
 const rd=(pl.roads||[]).find((r     )=>r.id===ex.road);
 let pt=null;
 if(rd){const S2=[];for(let i=1;i<rd.pts.length;i++){const [ax,ay]=rd.pts[i-1],[bx,by]=rd.pts[i],l=dist(ax,ay,bx,by),n=Math.max(1,Math.ceil(l/2));for(let k=0;k<n;k++)S2.push([ax+(bx-ax)*k/n,ay+(by-ay)*k/n]);}
  const inside=(p     )=>p[0]>=1&&p[1]>=1&&p[0]<=pl.w-1&&p[1]<=pl.h-1,near0=(p     ,x     ,y     )=>Math.hypot(p[0]-x,p[1]-y);
  let ie=0,ia=0,de=Infinity,da=Infinity;S2.forEach((p,i)=>{const a=near0(p,ex.x,ex.y),b=near0(p,A.x,A.y);if(a<de){de=a;ie=i;}if(b<da){da=b;ia=i;}});
  const step=ia>=ie?1:-1;for(let i=ie;i!==ia+step;i+=step){const p=S2[i];if(p&&inside(p)&&near0(p,A.x,A.y)<=near){pt={x:p[0],y:p[1]};break;}}
  if(!pt&&S2[ia]&&near0(S2[ia],A.x,A.y)<=near+20)pt={x:S2[ia][0],y:S2[ia][1]};}
 if(!pt){const dx=ex.x-A.x,dy=ex.y-A.y,d=Math.hypot(dx,dy)||1,k=Math.min(near,d)/d;pt={x:A.x+dx*k,y:A.y+dy*k};}
 /* a free spot there, out of the water */
 const bad=(x     ,y     )=>sim.blocked&&sim.blocked(x,y,.5)||sim.waterDepth&&sim.waterDepth(x,y)>.3;
 if(bad(pt.x,pt.y))for(let r=1;r<14;r+=1){let f=null;for(let a=0;a<16&&!f;a++){const x=clamp(pt.x+DM().cos(a*.3927)*r,2,pl.w-2),y=clamp(pt.y+DM().sin(a*.3927)*r,2,pl.h-2);if(!bad(x,y))f={x,y};}if(f){pt=f;break;}}
 return{x:+pt.x.toFixed(2),y:+pt.y.toFixed(2),road:ex.road,label:ex.label};
}
/* after the Hold has laid its band on the window: the crowns and the corn into the battle's grid of leaves, now that the
   grid is the window's size */
const baseHS=P.holdSetup;
if(baseHS)P.holdSetup=function(spec     ){
 const r=baseHS.apply(this,arguments);
 if(on()&&spec&&spec.place==='coast'&&this.coastPlace){this._treeWorld=this.objects;if(this.rebuildFoliage)this.rebuildFoliage();if(this.markCrushable)this.markCrushable();}
 return r;
};
})(typeof globalThis!=='undefined'?globalThis:this);
