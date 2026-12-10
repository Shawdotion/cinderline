/* GENERATED from src/ground-kind.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Pristan 7.10 — ground kinds: what the ground is made of, as a picture the terrain's shader reads (asphalt, slabs,
   setts, flags, gravel, grass, meadow, earth, plough, quay stone, ballast, sand, deck, forest floor, snow, reeds).

   The district texture (district.js) is one picture of 2048 x 1536 over the whole map: on a map of a kilometre and a
   half that is about three-quarters of a metre a texel, enough to say "road" or "field" and never enough to show a
   sett, a slab's joint or a furrow. So the ground also says what it is, texel for texel, in a second picture of the
   same size laid on the same UVs (u = x / map width, v = y / map height, row 0 at y = 0); the terrain's shader (the
   look's part, gl-core.js TERRAIN_FS, bound as uKind) draws each kind's own pattern at its real size over the colour
   (joints every five metres on a road of slabs, setts a hand across, furrows a stride apart) and fades it by how many
   pixels a metre is, so that the map view keeps a quiet tone and the eye down among the men sees the stones.

   A texel holds one kind, a number, or none (0: the ground as it was drawn before). So the picture is painted here, in
   a byte array, a texel in or out by its centre, never through a 2D canvas: a canvas smooths every edge it draws, and
   a texel half asphalt (1) and half quay stone (11) would come out as 6, gravel, along every kerb of the town. `data`
   is the picture; `canvas` (and its `ctx`) are made from it only when something asks for them, the kind in the red
   channel, for whoever would rather upload a canvas.

   rebuildDistrict is wrapped here, and this wrapper clears the picture and puts `active` out before calling through:
   a painter that wraps rebuildDistrict before this file loads (river-fx.js: its painting happens inside the call)
   and one that wraps it after (pristan-fx.js: it calls through first, then paints) both paint onto a clean picture,
   reading window.CinderGroundKind when they are called, and set `active` when they have painted. A map nobody paints
   has `active` false, and the terrain is drawn as before.

   S.lookModel off (or its `ground` false): nothing is painted and `active` reads false, so the ground is 7.9's.
   Drawing only: nothing here is read by the battle, and nothing in the battle is written. */
(function(){
'use strict';
const root=typeof window!=='undefined'?window:globalThis;
const S=root.CinderSim&&CinderSim.Simulation;
/* The look's switch (DESIGN 1): made here if the look's own files have not made it, named once among the edition's, and
   read where it is needed (whoever makes it, it is the one on the Simulation then). */
if(S&&!S.lookModel)S.lookModel={on:true};
if(S){const L=S.pristanSwitches||(S.pristanSwitches=[]);if(!L.includes('lookModel'))L.push('lookModel');}
const lookOn=()=>{const M=S&&S.lookModel||{};return M.on!==false&&M.ground!==false;};

/* The kinds (DESIGN 3.6), by name; the shader is given the numbers. */
const KIND     ={none:0,asphalt:1,slabs:2,airfield:3,setts:4,flags:5,gravel:6,grass:7,meadow:8,earth:9,plough:10,quay:11,ballast:12,
 sand:13,deck:14,forest:15,snow:16,reeds:17,
 /* (The arena 7.189) a training hall's floors: the courts' sealed floor and the yard's concrete pad (arena-ui.ts paints them) */
 sealed:18,pad:19,
 /* (Crags 7.276) bare rock: a crag's face, where the ground stands too steep for soil to lie (sward.js paints it) */
  rock:20,
 /* (What grows) stony ground: the frost-broken stones and grit of a height too cold, or a country too dry, for turf to
    close over (sward.ts paints it) */
 fell:21};
const NAMES=Object.keys(KIND);

/* What each kind looks like at its own size, for the shader to draw (the look's part reads it; every size in metres).
   `pattern` is the shape of the surface's units, `a` by `b` one unit and `joint` the gap between units; `tone` how
   much one unit's colour differs from the next. Then what lies on it, each a share from 0 (never) to 1 (everywhere a
   patch could be): `crack`, `puddle` (wet weather and the thaw: low spots and ruts hold water), `litter` (paper,
   ends, glass; most where people stand and wait), `leaves` (in their season, along kerbs and walls first), `stain`
   (oil, rust, soot). Litter, leaves, puddles, cracks and stains are never geometry (DESIGN 3.7): a crisp packet is
   a few centimetres, and a static mesh of them would cost more than the street. Sizes are sourced where marked, the
   rest EST from photographs of Russian river towns. */
const DETAIL=[
 {key:'none',pattern:'none',a:0,b:0,joint:0,tone:0,crack:0,puddle:0,litter:0,leaves:0,stain:0},
 /* 1 asphalt: dense asphalt concrete, its largest stone 10-20 mm (GOST 9128's mixes, as recalled); patched in
      rectangles where it was dug up, cracked along the wheel paths and crazed in blocks where it is old, oil in the
      middle of a lane, water in the ruts */
 {key:'asphalt',pattern:'grain',a:.015,b:.015,joint:0,tone:.06,patch:.15,crack:.3,puddle:.2,litter:.15,leaves:.2,stain:.15},
 /* 2 slabs: precast slabs on the design's 5 m (Soviet PDN road slabs are 6 x 2 m, as recalled: a builder may lay them
      so); a dark sealed joint of 2 cm, each slab its own pour, the corners spalled */
 {key:'slabs',pattern:'slabs',a:5,b:5,joint:.02,tone:.07,crack:.25,puddle:.15,litter:.1,leaves:.15,stain:.2},
 /* 3 airfield slabs: 7.5 m, as river-fx.js lays the apron's joints; tar in the joints, tyre marks, fuel */
 {key:'airfield',pattern:'slabs',a:7.5,b:7.5,joint:.03,tone:.05,crack:.15,puddle:.1,litter:.05,leaves:.05,stain:.3},
 /* 4 setts and cobbles: granite setts about 10 x 20 cm in courses across the street, joints of sand 1.5 cm, worn to a
      shine in the wheel tracks (EST) */
 {key:'setts',pattern:'setts',a:.2,b:.1,joint:.015,tone:.12,crack:0,puddle:.15,litter:.1,leaves:.2,stain:.1},
 /* 5 paving flags: concrete flags 50 x 50 cm (the commonest Soviet pavement flag, EST), joints 1 cm; flags cracked and
      sunk, a pavement's litter and its leaves */
 {key:'flags',pattern:'flags',a:.5,b:.5,joint:.01,tone:.08,crack:.3,puddle:.2,litter:.25,leaves:.3,stain:.1},
 /* 6 gravel: stones 2-4 cm, two ruts where it is driven, water in them, grass at the edges */
 {key:'gravel',pattern:'stones',a:.03,b:.03,joint:0,tone:.15,crack:0,puddle:.3,litter:.05,leaves:.1,stain:.05},
 /* 7 cut grass: blades a few centimetres, a mower's bands 2 m wide, paths worn across it */
 {key:'grass',pattern:'blades',a:.04,b:2,joint:0,tone:.08,crack:0,puddle:.05,litter:.05,leaves:.3,stain:0},
 /* 8 meadow: tussocks 20-40 cm, longer grass in patches a metre or three across, dry stems over the winter */
 {key:'meadow',pattern:'tussocks',a:.3,b:2,joint:0,tone:.14,crack:0,puddle:.1,litter:0,leaves:.1,stain:0},
 /* 9 bare earth and mud: clods 5-10 cm, ruts and footprints, standing water in the thaw */
 {key:'earth',pattern:'clods',a:.08,b:.08,joint:0,tone:.12,crack:.1,puddle:.5,litter:.05,leaves:.1,stain:.05},
 /* 10 ploughland: furrows 35 cm apart (a plough body's width, EST), ridge and trough, clods on the ridges */
 {key:'plough',pattern:'furrows',a:.35,b:0,joint:0,tone:.15,crack:0,puddle:.2,litter:0,leaves:0,stain:0},
 /* 11 quay stone: dressed granite blocks about 1.2 x 0.6 m with 2 cm joints (EST); rust from the cranes' rails and the
      bollards, the marks of crates dragged, rope ends and rags */
 {key:'quay',pattern:'blocks',a:1.2,b:.6,joint:.02,tone:.08,crack:.1,puddle:.2,litter:.2,leaves:.05,stain:.3},
 /* 12 rail ballast: crushed stone of 25-60 mm (the usual grade, as recalled), oil and rust down the middle of a track */
 {key:'ballast',pattern:'stones',a:.045,b:.045,joint:0,tone:.12,crack:0,puddle:.05,litter:.1,leaves:.05,stain:.3},
 /* 13 sand: wind ripples a hand apart, footprints */
 {key:'sand',pattern:'ripples',a:.12,b:0,joint:0,tone:.06,crack:0,puddle:.05,litter:.05,leaves:0,stain:0},
 /* 14 timber deck: planks 15 cm wide with 1 cm seams, their ends staggered every 4-6 m, each plank its own tone */
 {key:'deck',pattern:'planks',a:.15,b:5,joint:.01,tone:.1,crack:0,puddle:.1,litter:.1,leaves:.05,stain:.2},
 /* 15 forest floor: leaf litter and needles, twigs, moss in patches of a metre */
 {key:'forest',pattern:'litter',a:.05,b:1,joint:0,tone:.15,crack:0,puddle:.1,litter:0,leaves:.8,stain:0},
 /* 16 snow over ground: smooth, ripples where the wind laid it, tracks, grey slush beside the roads */
 {key:'snow',pattern:'ripples',a:.4,b:0,joint:0,tone:.03,crack:0,puddle:.1,litter:0,leaves:0,stain:.05},
 /* 17 reeds and water meadow: wet tussocks, water standing in the hollows, broken stems lying */
 {key:'reeds',pattern:'tussocks',a:.25,b:1.5,joint:0,tone:.12,crack:0,puddle:.4,litter:0,leaves:.1,stain:0},
 /* 18 a training hall's sealed floor and 19 a yard's concrete pad (The arena 7.189): a metre grid painted on, a bolder line
      every 5 m and an amber one every 25 m; kept clean (EST), nothing lying on them */
 {key:'sealed',pattern:'grid',a:1,b:5,joint:.014,tone:.05,crack:0,puddle:0,litter:0,leaves:0,stain:0},
 {key:'pad',pattern:'grid',a:1,b:5,joint:.014,tone:.05,crack:0,puddle:0,litter:0,leaves:0,stain:0},
 /* 20 bare rock: a crag's beds and joints a metre or two apart, lichen in patches, nothing lying on it but what falls off it
      (EST: the country's rock is not known) */
 {key:'rock',pattern:'joints',a:1.5,b:1.5,joint:.03,tone:.15,crack:.4,puddle:0,litter:0,leaves:0,stain:.1},
 /* 21 stony ground: stones of a hand to a boot across, the country's own rock, grit between them (EST) */
 {key:'fell',pattern:'stones',a:.12,b:.12,joint:0,tone:.15,crack:0,puddle:.05,litter:0,leaves:0,stain:.05}
];

/* A road's surface by the name its record gives (road.surface: drawing only, the battle reads none of it). A road with
   none is asphalt, and a track (road.track) earth. */
const SURFACE     ={asphalt:1,concrete:2,slabs:2,airfield:3,setts:4,cobbles:4,flags:5,paving:5,gravel:6,dirt:9,earth:9,mud:9,
 sand:13,deck:14,quay:11,ballast:12,grass:7};
const surfaceOf=(rd     )=>rd&&rd.cls==='motorway'?KIND.asphalt:rd&&rd.surface!=null&&SURFACE[rd.surface]!=null?SURFACE[rd.surface]:rd&&rd.track?KIND.earth:KIND.asphalt;

const W=2048,H=1536;
const data=new Uint8Array(W*H);
let active=false,serial=1,canvas     =null,ctx     =null,synced=0;
/* (Plume 7.280) the rows painted since the uploader last took them (gl-world.js kindTexture sends those alone): a paint
   that says no rows (a map's painters, a clear) is all of them */
let rowLo=0,rowHi=H;
function whole(){serial++;rowLo=0;rowHi=H;}
function rows(j0        ,j1        ){serial++;j0=Math.max(0,j0|0);j1=Math.min(H,j1|0);if(j0<rowLo)rowLo=j0;if(j1>rowHi)rowHi=j1;}
/* the map the picture is over, read when painting: the battle on the page */
const mapOf=()=>{const s=typeof sim!=='undefined'?sim:null;return s&&s.map?s.map:null;};
const kindOf=(k     )=>typeof k==='string'?(KIND[k]!=null?KIND[k]:0):Math.max(0,Math.min(255,k|0));

/* The texels whose centres lie in [a, b) along one axis, `s` texels a metre: texel i is centred on (i + .5) / s. */
function span(a     ,b     ,s     ,n     ){return[Math.max(0,Math.ceil(a*s-.5)),Math.min(n-1,Math.ceil(b*s-.5)-1)];}
function rect(x0     ,y0     ,x1     ,y1     ,k     ){
 const m=mapOf();if(!m||!lookOn())return;k=kindOf(k);
 const sx=W/m.w,sy=H/m.h,[i0,i1]=span(Math.min(x0,x1),Math.max(x0,x1),sx,W),[j0,j1]=span(Math.min(y0,y1),Math.max(y0,y1),sy,H);
 if(i1<i0)return;
 for(let j=j0;j<=j1;j++)data.fill(k,j*W+i0,j*W+i1+1);
 whole();
}
function disc(x     ,y     ,r     ,k     ){
 const m=mapOf();if(!m||!lookOn()||!(r>0))return;k=kindOf(k);
 const sx=W/m.w,sy=H/m.h,[j0,j1]=span(y-r,y+r+1e-9,sy,H);
 for(let j=j0;j<=j1;j++){
  const dy=(j+.5)/sy-y,q=r*r-dy*dy;if(q<0)continue;
  const h=Math.sqrt(q),i0=Math.max(0,Math.ceil((x-h)*sx-.5)),i1=Math.min(W-1,Math.floor((x+h)*sx-.5));
  if(i1>=i0)data.fill(k,j*W+i0,j*W+i1+1);
 }
 whole();
}
/* A polygon, even-odd, row by row of texel centres: where the row's line crosses the edges, sorted, filled in pairs
   (an edge counts where one end lies on or above the line and the other below, so a corner on the line is met once). */
function polyFill(pts     ,k     ,m     ){
 const sx=W/m.w,sy=H/m.h,n=pts.length;if(n<3)return;
 let y0=Infinity,y1=-Infinity;for(const p of pts){if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1];}
 const [j0,j1]=span(y0,y1+1e-9,sy,H),xs=[];
 for(let j=j0;j<=j1;j++){
  const yc=(j+.5)/sy;xs.length=0;
  for(let e=0;e<n;e++){const a=pts[e],b=pts[(e+1)%n];if((a[1]<=yc)!==(b[1]<=yc))xs.push(a[0]+(yc-a[1])/(b[1]-a[1])*(b[0]-a[0]));}
  if(xs.length<2)continue;
  xs.sort((p,q)=>p-q);
  for(let t=0;t+1<xs.length;t+=2){const [i0,i1]=span(xs[t],xs[t+1],sx,W);if(i1>=i0)data.fill(k,j*W+i0,j*W+i1+1);}
 }
}
function poly(pts     ,k     ){const m=mapOf();if(!m||!lookOn()||!pts||pts.length<3)return;polyFill(pts.map((p     )=>Array.isArray(p)?p:[p.x,p.y]),kindOf(k),m);whole();}
/* A line `width` metres wide through the points: each leg a rectangle, square at its ends (as district.js strokes a
   road), the bends filled round; opts.cap 'round' rounds the two ends too. */
function line(pts     ,width     ,k     ,opts      ){
 const m=mapOf();if(!m||!lookOn()||!pts||pts.length<2||!(width>0))return;k=kindOf(k);
 const h=width/2,P=pts.map((p     )=>Array.isArray(p)?p:[p.x,p.y]);
 for(let i=0;i+1<P.length;i++){
  const a=P[i],b=P[i+1],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);if(!(L>0))continue;
  const nx=-dy/L*h,ny=dx/L*h;
  polyFill([[a[0]+nx,a[1]+ny],[b[0]+nx,b[1]+ny],[b[0]-nx,b[1]-ny],[a[0]-nx,a[1]-ny]],k,m);
 }
 for(let i=1;i+1<P.length;i++)disc(P[i][0],P[i][1],h,k);
 if(opts&&opts.cap==='round'){disc(P[0][0],P[0][1],h,k);disc(P[P.length-1][0],P[P.length-1][1],h,k);}
 whole();
}
/* The roads of a map by their records: every pavement first (road.pave metres of flags each side), then every
   carriageway over them by its surface, narrowest first, so that where two roads cross the carriageway wins, and the
   wider road's surface is the one laid through the crossing. A turning circle (kind 'bulb', town-raise.js) is painted
   as the disc it is. */
function roads(list     ){
 if(!list||!lookOn())return;
 for(const rd of list)if(rd&&rd.points&&rd.pave>0&&rd.kind!=='bulb')line(rd.points,rd.width+2*rd.pave,KIND.flags);
 const order=list.map((rd     ,i     )=>[rd,i]).filter(([rd]     )=>rd&&rd.points).sort((a     ,b     )=>(a[0].width||0)-(b[0].width||0)||a[1]-b[1]).map((p     )=>p[0]);
 for(const rd of order){
  if(rd.kind==='bulb'){const a=rd.points[0],b=rd.points[rd.points.length-1];disc((a[0]+b[0])/2,(a[1]+b[1])/2,rd.width/2,surfaceOf(rd));}
  else if(rd.track&&rd.surface==null){line(rd.points,rd.width,KIND.grass);ruts(rd.points,KIND.earth);}
  else line(rd.points,rd.width,surfaceOf(rd));}
}
/* (Roads) a track as wheels wear it: two bare ruts 1.6 m apart (a vehicle's track, EST), each half a metre wide, and
   on the hump between them and at their sides the grass that grows where wheels do not go (sward.js lays the same) */
function ruts(pts     ,k     ){const Q=pts.map((p     )=>Array.isArray(p)?p:[p.x,p.y]);
 for(const o of [-.8,.8])for(let i=0;i+1<Q.length;i++){const a=Q[i],b=Q[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!(L>1e-6))continue;
  const nx=-(b[1]-a[1])/L*o,ny=(b[0]-a[0])/L*o;line([[a[0]+nx,a[1]+ny],[b[0]+nx,b[1]+ny]],.5,k);}}
function clear(){data.fill(0);active=false;whole();}
/* the kind at a point of the map (0 off the map) */
function at(x     ,y     ){const m=mapOf();if(!m)return 0;const i=Math.floor(x/m.w*W),j=Math.floor(y/m.h*H);return i<0||j<0||i>=W||j>=H?0:data[j*W+i];}
/* The picture as a canvas, the kind in the red channel, made from `data` when it is asked for and has changed. */
function syncCanvas(){
 if(!canvas){if(typeof document==='undefined'||!document.createElement)return null;canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;}
 if(synced===serial)return canvas;
 ctx=ctx||(canvas.getContext&&canvas.getContext('2d'));
 const img=ctx&&ctx.createImageData?ctx.createImageData(W,H):null;
 if(img&&img.data){const d=img.data;for(let k=0,o=0;k<data.length;k++,o+=4){d[o]=data[k];d[o+1]=0;d[o+2]=0;d[o+3]=255;}ctx.putImageData(img,0,0);}
 synced=serial;
 return canvas;
}

const K     ={KIND,NAMES,DETAIL,SURFACE,surfaceOf,width:W,height:H,data,
 clear,rect,line,disc,poly,roads,at,
 /* (Living ground) a painter that writes `data` itself (sward.js S.groundPaint) says so: the picture is sent again */
 touch(){whole();},
 /* (Plume 7.280) a painter that writes rows j0 to j1 (not j1) of `data` itself, and knows which, says so: the uploader
    sends those rows alone (a crater's turned earth, gl-world.js craterKinds) */
 touchRows(j0        ,j1        ){rows(j0,j1);},
 /* the rows painted since this was last asked, [from, to) (from >= to: none), and none from now: for the one uploader */
 takeRows(){const r=[rowLo,rowHi];rowLo=H;rowHi=0;return r;},
 /* whether painting is wanted now (the look's switch): a painter may skip its own work when it is not */
 get on(){return lookOn();},
 /* true once a painter has painted this map; reads false while the look is off */
 get active(){return active&&lookOn();},set active(v){active=!!v;},
 /* bumped by every clear and every paint: the uploader sends the picture again when it has moved */
 get serial(){return serial;},
 get canvas(){return syncCanvas();},
 get ctx(){syncCanvas();return ctx;}
};
root.CinderGroundKind=K;

/* Cleared before the district and its painters run (see above). */
if(typeof rebuildDistrict==='function'){
 const previous=rebuildDistrict;
 rebuildDistrict=function(         ){clear();return previous.apply(this,arguments);};
}
})();
