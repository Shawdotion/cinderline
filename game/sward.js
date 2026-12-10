/* GENERATED from src/sward.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living ground — the grass the battle knows (the sward), and the gusts.

   WHY. The drawing (ground-life.js) grows grass by the date: a June meadow to a man's shin, July's to his knee, reeds
   over his head. A man lying in a knee-high meadow is not seen from a field's length away; if the battle did not know the
   grass was there, the drawing would hide men the battle sees, and the battle would see men the drawing hides. So where
   the grass grows, and how tall, is decided here, once, and both read it.

   THE GROUND'S KINDS (S.groundPaint): one painter for any grid, the battle's coarse one (this file) and the drawing's
   2048 x 1536 picture (ground-life.js, through ground-kind.js): the open ground by the biome from a field of patches on its
   own stream (meadow with bare earth in patches, sand in the dry country, ash on burnt ground, snow), then the groves'
   forest floor, the mud, the crops' earth, the rivers and the sea, the roads by their surfaces, trodden earth round the
   buildings and nothing inside them. The same function at every point, so the two grids agree wherever they are asked.
   A map whose look is painted by its own file (the airfield, river-fx.js; Pristan, pristan-fx.js) has only what is listed
   for it in S.swardPlaces (Pristan's reed bed); their meadows are a thaw's, lying and short, and hide nothing.
   THE DATE'S GROUND (S.groundLook): how green the grass is, how tall the long grass stands, how much of it lies flattened,
   how far the leaves have turned, by the biome and the battle's day (season.js).
   THE SWARD (sim.sward, built when first asked): a cell of 0.5 m (coarser on a map over 512 m) holds its kind and the
   height its grass stands to, the kind's height by the date times its tussock (a patch a few metres across, 0.55 to 1.15).
   SIGHT (foliageSee): the leaf along a look where the line runs below the grass tops, as the crowns' leaf (trees.js), a
   metre of meadow about half a metre of crown's leaf; and whatever of the man stands above the grass at his feet is seen
   whatever the leaf, as in the crops (stands.js). A prone man in a knee-high meadow is gone from a standing man at twenty
   metres and more; a crouching one shows his head and shoulders; a standing one is in the open.
   MOVEMENT (movementFactor): a little drag pushing through, as the crops' (stands.js): knee-high meadow some 4 per cent,
   reeds over a man's head some 12.

   THE GUSTS (S.gustAt): the battle's wind (environment.js) is one mean wind; real wind comes in gusts, patches of
   stronger and weaker air some tens of metres across carried downwind at the wind's own speed. The factor on the mean
   wind at a point and a moment is 1 + 0.8 (gust - 1) m, m a value noise of the point less the wind's run since the
   battle began, stretched to run from -1 to 1, so it averages to the mean and in a gusty wind (gust 1.7) runs from
   about 0.6 to 1.4 of it, nine times in ten (a turbulence of about a quarter of the mean wind, open country's). The smoke
   field steps each tile in the wind at its middle (smoke.ts), and a fire spreads by the wind at the fire (fire.js); the
   drawing bends the grass and the crowns by the same factor. The noise is hashed in whole numbers so the GPU computes the
   same field (ground-life.js).

   SWITCHES (S.groundSwitches): swardModel (the battle's grass: sight, drag), gustModel (smoke and fire in gusts). Off,
   the battle is 7.10's; the drawing then draws no grass taller than 25 cm where the battle does not have it. EST unless
   cited. */
(function(root){
'use strict';
const S=root.CinderSim&&CinderSim.Simulation;if(!S)return;
const P=S.prototype;
const SW=S.swardModel||(S.swardModel={on:true});
const GU=S.gustModel||(S.gustModel={on:true});
/* (Breaking trail) last year's grass under the snow, standing out of it where the snow is shallower than its stems: the
   stiff share of them that stands (EST: a third of the stems of a rough meadow stand stiff through a winter's snow, the
   rest lie matted under it), how stiff, and a metre of them along a look (a third of a standing meadow's leaf) */
const STALK=S.stalkModel||(S.stalkModel={on:true});
Object.assign(STALK,{share:.35,stiff:.7,leaf:.2});
{const L=S.groundSwitches||(S.groundSwitches=[]);for(const n of ['swardModel','gustModel'])if(!L.includes(n))L.push(n);}
const N=SW.n=Object.assign(SW.n||{},{
 least:.25,           // m: grass lower than this hides nothing a man needs (a prone man is about .35 m high)
 hip:1,pow:1.5,drag:.13,dragMin:.7,   // the drag: as the crops' (stands.js N.drag), against a man's hip height
 /* the leaf along a metre of line inside the grass, as trees.js reckons a crown's (visibility e^(-1.15 x leaf path)): a
    metre of standing meadow about half a metre of broadleaf crown (EST: grass is fine, upright, and in clumps) */
 leaf:{7:.6,8:.5,15:.25,17:.55},   // (Breaking trail) and 16, the stalks out of the snow: STALK.leaf, set below
 top:{stand:1.75,crouch:1.1,prone:.4},show:.6,   // m: as stands.js: what of a man over the grass is all of him seen
 skip:1.0,            // m: the looker's own grass, parted in front of his face
 steps:48,            // samples along the low part of a line at most
 stats:{built:0,ms:0,asked:0,marched:0}
});
SW.stats=N.stats;
/* (Breaking trail) the stalks standing out of the snow, along a look: read as the leaf of kind 16 (only where the battle's
   grass there has a height, which only the stalks give it) */
Object.defineProperty(N.leaf,16,{get:()=>STALK.on===true?STALK.leaf:undefined,enumerable:true,configurable:true});
const on=()=>SW.on===true;
const gustOn=()=>GU.on===true;
const clamp=(v     ,a     ,b     )=>v<a?a:v>b?b:v;

/* ---- the kinds (ground-kind.js's numbers) ------------------------------------------------------------------------- */
const K     ={none:0,asphalt:1,slabs:2,airfield:3,setts:4,flags:5,gravel:6,grass:7,meadow:8,earth:9,plough:10,quay:11,ballast:12,
 sand:13,deck:14,forest:15,snow:16,reeds:17,rock:20,fell:21};
/* (Crags 7.276) bare rock where the battle's ground stands past `rock` (rise over run, 50 degrees: the soil's rest is 31 to
   40, a crag's 60 to 70) over `over` metres, read off the bake of its country (sim._groundBake); no soil lies there, nothing
   grows, and snow slides off it. Off: none, as before. */
const ROCK     =S.rockModel||(S.rockModel={on:true,rock:1.19,over:4});
const SURFACE     ={asphalt:1,concrete:2,slabs:2,airfield:3,setts:4,cobbles:4,flags:5,paving:5,gravel:6,dirt:9,earth:9,mud:9,
 sand:13,deck:14,quay:11,ballast:12,grass:7};
const surfaceOf=(rd     )=>rd&&rd.surface!=null&&SURFACE[rd.surface]!=null?SURFACE[rd.surface]:rd&&rd.track?K.earth:K.asphalt;

/* ---- the date's ground ---------------------------------------------------------------------------------------------

   Days of the year (1 = 1 January): 100 is 10 April, 135 15 May, 175 24 June, 213 1 August, 238 26 August, 278 5 October,
   290 17 October. */
const ramp=(d     ,a     ,b     )=>{const t=clamp((d-a)/(b-a),0,1);return t*t*(3-2*t);};
function groundLook(s     ){
 /* the atlas's day first (season.js), even when it was laid after the battle's setup */
 const A=s&&s.atlas&&s.atlas.when,se=A&&A.m>=1&&A.m<=12&&S.seasonOf?S.seasonOf(s):s&&s.season,bk=s&&s.biome&&s.biome.key||'winter';
 let d=se&&se.doy||(bk==='winter'?20:bk==='thaw'?100:bk==='summer'?215:bk==='woodland'?190:180);
 /* Pristan's late spring (mode-pristan.js season 'late'): the trees still bare, the grass coming */
 if(s&&s.coldWater&&s.coldWater.season==='late'&&(!se||se.source==='seeded'))d=118;
 const snow=!!(s&&s.biome&&s.biome.snowCover)||!!s&&s.weather==='SNOWFALL';
 /* the grass: how green (0 dead to 1 May's), how tall the long grass stands (m), how much of it lies flattened (last
    year's under the thaw, matted by the snow) */
 let green=.6,tall=.5,lodge=.08;
 if(snow){green=0;tall=0;lodge=1;}
 else if(bk==='thaw'){green=.06+.3*ramp(d,98,125);tall=.13+.08*ramp(d,105,125);lodge=.72-.4*ramp(d,105,125);}
 else if(bk==='woodland'){green=d<145?.55+.45*ramp(d,118,145):1-.38*ramp(d,213,278);tall=.18+.52*ramp(d,130,188);lodge=.04+.12*ramp(d,250,278);}
 else if(bk==='summer'){green=.9-.72*ramp(d,172,226);tall=.42+.18*ramp(d,165,200);lodge=.05;}
 else if(bk==='arid'){green=.12+.3*ramp(d,40,80)*(1-ramp(d,120,160));tall=.26;lodge=.05;}
 else if(bk==='tropical'){green=.85;tall=.5;lodge=.04;}
 else if(bk==='ashen'){green=0;tall=0;lodge=1;}
 const deciduous=!snow&&bk!=='ashen'&&bk!=='arid';
 /* the thaw's look also holds for late autumn (season.js: 28 October to 25 November): the leaves down and lying fresh,
    the grass browned by the first frosts and flattened by the rain */
 const lateAutumn=bk==='thaw'&&d>=290;
 if(lateAutumn){green=.32;tall=.34;lodge=.42;}
 /* the leaves: how far the deciduous crowns have turned (0 green to 1 all colour), how many fall from one crown a second
    in still air (a mature birch or oak carries some 200 000 leaves and sheds most of them over a month: about .1 a second
    at the height of it, EST; a stray one in summer), this year's lying (share of the ground under a crown) and last
    year's matted */
 const turn=deciduous?(lateAutumn?1:ramp(d,232,290)):0;
 const fall=deciduous&&bk!=='thaw'?.0025+.17*turn*turn:0;
 const fresh=lateAutumn?.8:bk==='thaw'||snow||!deciduous?0:.03+.55*Math.pow(turn,1.4);
 const old=snow?0:lateAutumn?.1:bk==='thaw'?.62:bk==='woodland'?.28*(1-ramp(d,135,175)):bk==='summer'?.05:bk==='tropical'?.04:0;
 return{doy:d,biome:bk,snow,green,tall,lodge,turn,fall,fresh,old,deciduous,label:se&&se.label||''};
}
/* a kind's grass by the date: the length of its blades (m), the share of the ground a tuft stands on, how stiff it is
   (0 limp, 1 a reed), how patchy (tussocks and gaps); and the height it stands to, lodged grass lying over */
function grassOf(L     ,k     ){
 if(!L||L.biome==='ashen')return null;
 if(k===K.reeds)return{len:L.snow?1.3:L.biome==='thaw'?1.4:.9+.9*Math.min(1,L.tall/.6),share:.82,stiff:.75,patch:.35};
 /* (Breaking trail) on snow, the stalks of last year's grass that stand out of it (the battle's grass says where and how high) */
 if(L.snow)return k===K.snow&&STALK.on===true?{len:.34,share:STALK.share,stiff:STALK.stiff,patch:.55}:null;
 const dry=L.biome==='arid'?.35:1;
 switch(k){
  case K.grass:return{len:L.green>.2?.075:.05,share:1,stiff:.15,patch:.15};
  case K.meadow:return{len:L.tall,share:.95*dry,stiff:.1,patch:.55};
  case K.forest:return{len:Math.min(.3,L.tall*.55),share:.14,stiff:.1,patch:.8};
  case K.earth:return{len:Math.min(.18,L.tall*.4),share:L.biome==='thaw'?.02:.05,stiff:.2,patch:.9};
  case K.gravel:return{len:.12,share:.04,stiff:.3,patch:.9};
  case K.sand:return{len:.35,share:L.biome==='tropical'?.1:.04,stiff:.35,patch:.85};
  case K.ballast:return{len:.15,share:.02,stiff:.3,patch:.9};
 }
 return null;
}
/* (Breaking trail) the grass under the snow: last year's, as late autumn left it (the thaw's look from 17 October: browned by
   the frosts, stems .34 m, flattened by the rain to .42 of the way), dead through, its kinds as the biome grows them without
   snow */
const underSnow=(L     )=>Object.assign({},L,{snow:false,green:0,tall:.34,lodge:.42,under:true});
/* how high lodged grass stands, for its length: a stem lying over to the share `lodge` of the way */
const standRatio=(L     )=>1-.55*(L?L.lodge:0);

/* ---- the field of patches: a value noise hashed in whole numbers --------------------------------------------------- */
function h2(i     ,j     ,s     ){let h=(Math.imul(i|0,0x27d4eb2d)^Math.imul(j|0,0x165667b1)^s)>>>0;h=Math.imul(h^(h>>>15),0x85ebca6b)>>>0;h^=h>>>13;h=Math.imul(h,0xc2b2ae35)>>>0;h^=h>>>16;return(h>>>0)/4294967296;}
function vn(x     ,y     ,s     ){const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,ux=fx*fx*(3-2*fx),uy=fy*fy*(3-2*fy);
 const a=h2(i,j,s),b=h2(i+1,j,s),c=h2(i,j+1,s),d=h2(i+1,j+1,s);return a+(b-a)*ux+(c-a)*uy+(a-b-c+d)*ux*uy;}
/* the open ground's patches over the map: 16 m with a 5 m edge, two octaves each. (Green) Worked out where each reader
   asks, at its own cell: the battle's sward cells, the drawing's texels, and the shader at every pixel (gl-core.js
   openField, the same hash and sums). They were read off a grid of 513 x 385 points over the map, which on 320 m is
   0.6 m between points, and on 2 km 3.9 m: coarser than the 5 m patches, so the patches came out as blots of the grid's
   size, and the kinds by them (bare earth, cut grass) as blots of earth and dark green over every meadow. Now an octave
   finer than a reader's cell can show is its mean for that reader (kept while its period is four cells and more, gone
   by two), as a picture's own smaller copies are made: the battle's 2 m cells on 2 km read the patches of 16 m and 5 m
   and the mean of the 1.6 m, the shader every octave close to and their means far off. One field, read at each size. */
const FIELD_OCT=[[1/16,0x3a91c5,0,.72*.68],[3.1/16,0x3a91c5,0x5bd1,.72*.32],[1/5,0x77e1,0,.28*.68],[3.1/5,0x77e1,0x5bd1,.28*.32]];
function fieldOcts(s     ,cell     ){
 const seed=(s.operationSeed|0)>>>0;
 return FIELD_OCT.map(([f,salt,more,w])=>{const P=1/f,t=Math.min(1,Math.max(0,(cell-P/4)/(P/4))),k=1-t*t*(3-2*t);
  return{f,salt:((seed^salt)^more)>>>0,w,k};});
}
/* the field along a row: n values at y, from x0 every dx, into out (each octave's four corners fetched once a lattice cell) */
function fieldRow(O     ,y     ,x0     ,dx     ,n     ,out     ){
 out.fill(0,0,n);
 for(const o of O){
  if(o.k<=0){for(let i=0;i<n;i++)out[i]+=o.w*.5;continue;}
  const Y=y*o.f,j=Math.floor(Y),fy=Y-j,uy=fy*fy*(3-2*fy);let ci=null,a=0,b=0,c=0,d=0;
  for(let i=0;i<n;i++){
   const X=(x0+i*dx)*o.f,ii=Math.floor(X),fx=X-ii,ux=fx*fx*(3-2*fx);
   if(ii!==ci){ci=ii;a=h2(ii,j,o.salt);b=h2(ii+1,j,o.salt);c=h2(ii,j+1,o.salt);d=h2(ii+1,j+1,o.salt);}
   const v=a+(b-a)*ux+(c-a)*uy+(a-b-c+d)*ux*uy;
   out[i]+=o.w*(o.k>=1?v:.5+(v-.5)*o.k);
  }
 }
 return out;
}
/* Ground that is kept: a drill's range and shoot house, an exercise's training area, a duel's yard. Their open ground
   is mown or trodden short (a range is kept so the targets are seen), so where the biome would grow meadow it grows cut
   grass, which hides nothing; the drawing and the battle both. */
const kept=(s     )=>!!(s&&(s.drill||s.exercise||s.scenario==='duel'));
/* the kind of open ground by the field's value, as a table of 256 steps (the biome's shares of meadow, earth, sand, cut
   grass); on kept ground the meadow is cut grass */
/* (Green) ...as three bands of the field's value, below lo, between, above hi (the drawing is handed the same) */
function bandsOf(L     ,keep     ){
 const bk=L.biome;let B;
 if(L.snow)B=[0,1,K.snow,K.snow,K.snow];else if(bk==='ashen')B=[0,1,K.earth,K.earth,K.earth];
 else if(bk==='arid')B=[.2,.5,K.meadow,K.earth,K.sand];
 else if(bk==='tropical')B=[0,.62,K.meadow,K.meadow,K.sand];
 /* (Green) bare earth in the open only where the field is at its highest, a worn spot and not a blot every few tens of
    metres (a meadow in summer is grass to its hedges, EST: it was 4.5% of a 2 km window in patches of 45 m², now under
    a percent); a thaw's mud still in patches */
 else if(bk==='thaw')B=[0,.66,K.meadow,K.meadow,K.earth];
 else if(bk==='summer')B=[0,.84,K.meadow,K.meadow,K.earth];
 else B=[.24,.85,K.grass,K.meadow,K.earth];
 if(keep)for(let i=2;i<5;i++)if(B[i]===K.meadow)B[i]=K.grass;
 return B;
}
function lutOf(L     ,keep     ){
 const T=new Uint8Array(256),[lo,hi,kl,km,kh]=bandsOf(L,keep);
 for(let q=0;q<256;q++){const n=q/255;T[q]=n>hi?kh:n<lo?kl:km;}
 return T;
}

/* ---- the painter, for any grid {w, h, data} over the map ------------------------------------------------------------
   A cell in or out by its centre, as ground-kind.js paints (a texel half road and half grass is one or the other). */
function painter(G     ,s     ){
 const sx=G.w/s.map.w,sy=G.h/s.map.h,W=G.w,H=G.h,data=G.data;
 const span=(a     ,b     ,sc     ,n     )=>[Math.max(0,Math.ceil(a*sc-.5)),Math.min(n-1,Math.ceil(b*sc-.5)-1)];
 const rect=(x0     ,y0     ,x1     ,y1     ,k     )=>{const [i0,i1]=span(Math.min(x0,x1),Math.max(x0,x1),sx,W),[j0,j1]=span(Math.min(y0,y1),Math.max(y0,y1),sy,H);if(i1<i0)return;for(let j=j0;j<=j1;j++)data.fill(k,j*W+i0,j*W+i1+1);};
 const disc=(x     ,y     ,r     ,k     )=>{if(!(r>0))return;const [j0,j1]=span(y-r,y+r+1e-9,sy,H);
  for(let j=j0;j<=j1;j++){const dy=(j+.5)/sy-y,q=r*r-dy*dy;if(q<0)continue;const h=Math.sqrt(q),i0=Math.max(0,Math.ceil((x-h)*sx-.5)),i1=Math.min(W-1,Math.floor((x+h)*sx-.5));if(i1>=i0)data.fill(k,j*W+i0,j*W+i1+1);}};
 const polyFill=(pts     ,k     )=>{const n=pts.length;if(n<3)return;let y0=Infinity,y1=-Infinity;for(const p of pts){if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1];}
  const [j0,j1]=span(y0,y1+1e-9,sy,H),xs=[];
  for(let j=j0;j<=j1;j++){const yc=(j+.5)/sy;xs.length=0;
   for(let e=0;e<n;e++){const a=pts[e],b=pts[(e+1)%n];if((a[1]<=yc)!==(b[1]<=yc))xs.push(a[0]+(yc-a[1])/(b[1]-a[1])*(b[0]-a[0]));}
   if(xs.length<2)continue;xs.sort((p,q)=>p-q);
   for(let t=0;t+1<xs.length;t+=2){const [i0,i1]=span(xs[t],xs[t+1],sx,W);if(i1>=i0)data.fill(k,j*W+i0,j*W+i1+1);}}};
 const line=(pts     ,width     ,k     ,round     )=>{const h=width/2,Q=pts.map((p     )=>Array.isArray(p)?p:[p.x,p.y]);if(Q.length<2||!(width>0))return;
  for(let i=0;i+1<Q.length;i++){const a=Q[i],b=Q[i+1],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);if(!(L>0))continue;const nx=-dy/L*h,ny=dx/L*h;
   polyFill([[a[0]+nx,a[1]+ny],[b[0]+nx,b[1]+ny],[b[0]-nx,b[1]-ny],[a[0]-nx,a[1]-ny]],k);}
  for(let i=1;i+1<Q.length;i++)disc(Q[i][0],Q[i][1],h,k);
  if(round){disc(Q[0][0],Q[0][1],h,k);disc(Q[Q.length-1][0],Q[Q.length-1][1],h,k);}};
 /* (The country at scale) every texel of a box whose middle `inside` says yes, asked once a `step` metres at most */
 const fill=(x0     ,y0     ,x1     ,y1     ,inside     ,k     ,step     )=>{const st=Math.max(step||0,1/sx,1/sy);
  for(let y=y0;y<y1;y+=st)for(let x=x0;x<x1;x+=st)if(inside(x+st/2,y+st/2))rect(x,y,Math.min(x+st,x1),Math.min(y+st,y1),k);};
 return{rect,disc,line,fill,poly:(pts     ,k     )=>polyFill(pts.map((p     )=>Array.isArray(p)?p:[p.x,p.y]),k)};
}
/* a map whose look its own file paints (river-fx.js, pristan-fx.js): not the generic open ground */
const authored=(s     )=>!!(s.pristanPlace||s.riverPlace&&(s.scenario==='river'||s.scenario==='lift'||s.scenario==='trades'));
/* ...and for the battle, also a window of the Old Coast (coast-raise.js): its hay and its corn are its own stands
   (stands.js), and the rest of a parish's open ground is commons and pasture, grazed short; it is drawn with the generic
   kinds, and none of its grass stands over 25 cm */
/* (Green) A window of the world (country.js warFieldsWorld: its crops are stands as well) is not such a map: its meadows
   are meadows to the battle as they are to the eye. Any stand at all took every blade of the battle's grass away, so on
   a world's window a man lay in a meadow the eye saw and nobody looking for him had any of it in the way; the corn's own
   ground is still the corn's (the stands' cells below). */
const authoredForBattle=(s     )=>authored(s)||!!s._coastAt||!!(s.stands&&s.stands.length&&!(s.countryPlan&&s.countryPlan.world));
/* what such a map grows that matters to the battle, by the same numbers its painter uses */
S.swardPlaces=S.swardPlaces||{
 /* Pristan's island: its reed bed along the shore, x 106 to 120 the whole length (pristan-fx.js, the island's reeds) */
 pristan:(s     )=>s.pristanPlace?[{x0:106,y0:0,x1:120,y1:s.map.h,kind:K.reeds}]:[]
};
/* Paint the ground's kinds into G {w, h, data: Uint8Array w*h} over the map; returns false where the map is not to be
   painted here (a film place; a map its own file paints, for whom only its listed places are laid) */
/* (What grows) the battle's height at a point for the law (rock.ts grows), off the bake of its country where it has one */
const growsOf=(s     )=>{const CR=(root       ).CinderRock,GR=CR&&CR.grows?CR.grows(s):null;if(!GR)return null;
 const B=s._groundBake,ok=B&&B.h&&B.s>0;
 const z=GR.lapse>0?ok?(x        ,y        )=>B.h[Math.min(B.ny-1,Math.max(0,Math.round(y*B.inv)))*B.nx+Math.min(B.nx-1,Math.max(0,Math.round(x*B.inv)))]:(x        ,y        )=>s.heightAt(x,y):()=>0;
 return{GR,z};};
/* the share t of the ground the patches' field lies under: its t-th quantile, read once off 4096 points of it (value
   noise crowds round a half, so a plain threshold of t would leave far less than 1 - t bare) */
let FELLQ                   =null;
const fellQ=(t        )=>{if(!FELLQ){const a=new Float32Array(4096);for(let i=0;i<4096;i++){const x=(i%64)*7.31+.5,y=Math.floor(i/64)*5.77+.5;a[i]=vn(x/14,y/14,1)*.6+vn(x/4.5,y/4.5,1^0x77)*.4;}FELLQ=a.sort();}
 return FELLQ[Math.min(4095,Math.max(0,Math.floor(t*4096)))];};
function groundPaint(s     ,G     ,opts     ){
 const L=opts&&opts.look||groundLook(s),D=painter(G,s),W=G.w,H=G.h,data=G.data;
 if(s.duelScenery||s.scenery)return false;
 if(opts&&opts.places?authoredForBattle(s):authored(s)){
  if(opts&&opts.places){data.fill(0);for(const f of Object.values     (S.swardPlaces))for(const p of f(s)||[])D.rect(p.x0,p.y0,p.x1,p.y1,p.kind);}
  return false;
 }
 /* the open ground */
 if(L.snow)data.fill(K.snow);
 else{
  /* (Green) the field at each cell's middle, at the cell's own size */
  const LUT=lutOf(L,kept(s)),cw=s.map.w/W,ch=s.map.h/H,O=fieldOcts(s,Math.max(cw,ch)),row=new Float64Array(W);
  for(let j=0;j<H;j++){
   fieldRow(O,(j+.5)*ch,cw/2,cw,W,row);
   const o=j*W;
   for(let i=0;i<W;i++){const n=row[i];data[o+i]=LUT[n<=0?0:n>=1?255:(n*255)|0];}
  }
 }
 const open=(k     )=>L.snow?K.snow:k,bk=L.biome;
 /* the groves' floor, the mud, the rubble (nothing grows: the district's own rubble shows) */
 for(const z of s.zones||[]){
  /* (The country at scale) a wood of the world's by its own outline, every two metres */
  if(z.type==='grove'&&z.wood&&S.inGrove){const h=z.wood.R/2;D.fill(z.x-h,z.y-h,z.x+h,z.y+h,(x     ,y     )=>S.inGrove(z,x,y),open(bk==='ashen'||bk==='arid'?K.earth:K.forest),2);}
  else if(z.type==='grove')D.disc(z.x,z.y,z.r,open(bk==='ashen'||bk==='arid'?K.earth:K.forest));
  else if(z.type==='mud')D.disc(z.x,z.y,z.r,open(K.earth));
  else if(z.type==='rubble')D.disc(z.x,z.y,z.r,K.none);
 }
 /* a field of maize or sunflowers: the earth between the rows (7.33: the battle's stands, stands.js, where they were
    foliage of their own; a hole in the field, a track across it, keeps its own ground) */
 for(const f of s.standDiscs||[])if(f&&(f.kind==='maize'||f.kind==='sunflower'))D.disc(f.x,f.y,f.r,open(K.earth));
 /* (Lie of the land) a field ploughed or in ridges (lie.ts, by its crop and the date): bare turned soil, nothing grows
    on it; a stubble, a drilled field and a fallow keep the open ground's kind */
 for(const f of s.lieFields||[])if(f&&(f.state==='ploughed'||f.state==='ridged'))D.rect(f.box[0],f.box[1],f.box[2],f.box[3],open(K.plough));
 /* (What grows) stony ground, where the summer is too cold or the country too dry for turf to close over it: the open
    ground's grass in patches a few metres to a few tens across (the share the law gives at the cell's height), stones
    between them; and a wood's floor above the last trees is open ground like the rest */
 const GW=growsOf(s);
 if(GW){const cw=s.map.w/W,ch=s.map.h/H,seed=((s.operationSeed|0)^0x5fe11)>>>0,GR=GW.GR;
  for(let j=0;j<H;j++){const o=j*W,y=(j+.5)*ch;
   for(let i=0;i<W;i++){let k=data[o+i];if(k!==K.grass&&k!==K.meadow&&k!==K.forest)continue;
    const x=(i+.5)*cw,z=GW.z(x,y);
    if(k===K.forest){if(GR.tree(z)>0)continue;k=data[o+i]=K.grass;}
    const t=GR.turf(z);if(t>=.98)continue;
    if(vn(x/14,y/14,seed)*.6+vn(x/4.5,y/4.5,seed^0x77)*.4>fellQ(t))data[o+i]=K.fell;}}
 }
 /* (Crags 7.276) the rock: each cell's slope off the bake's nodes either side of it, `over` metres apart; over the snow too */
 /* (The country's rock) and by its climate (rock.ts, sim.rock): a country bare of soil and plants (a desert, or the cold
    of the heights: the warmest month's mean 6.5 C lower a km up, little growing under 3 C) holds none on ground a
    covered one would, and stands bare from 42 degrees (0.62 of the slope) */
 const B=s._groundBake;
 if(ROCK.on&&B&&B.h&&B.s>0){
  const sx=W/s.map.w,sy=H/s.map.h,d=Math.max(1,Math.round(ROCK.over/(2*B.s))),T=ROCK.rock*2*d*B.s,T2=T*T,h=B.h,nx=B.nx;
  const CR=(root       ).CinderRock,RK=CR&&CR.of?CR.of(s):null,CL=RK&&RK.climate,w0=CL?(CL.warm0!=null?CL.warm0:CL.warm):0;
  for(let j=0;j<H;j++){const bj=Math.min(B.ny-1-d,Math.max(d,Math.round((j+.5)/sy*B.inv))),o=j*W;
   for(let i=0;i<W;i++){const bi=Math.min(nx-1-d,Math.max(d,Math.round((i+.5)/sx*B.inv))),k=bj*nx+bi;
    const gx=h[k+d]-h[k-d],gy=h[k+d*nx]-h[k-d*nx];let t2=T2;
    if(CL){const q=Math.max(0,Math.min(1,(w0-.0065*h[k]-3)/7)),f=1-.38*(1-CL.humid*q*q*(3-2*q));t2=T2*f*f;}
    if(gx*gx+gy*gy>t2)data[o+i]=K.rock;}}
 }
 /* the rivers: their banks trodden and wet, nothing in the channel; the sea to its beach's end */
 for(const ch of s.channels||[]){if(!ch.points||ch.points.length<2)continue;D.line(ch.points,(ch.width||6)+6,open(K.earth),true);D.line(ch.points,(ch.width||6)+.5,K.none,true);}
 const sh=s.shore;
 if(sh&&sh.line){const st=Math.max(.5,s.map.h/H*2);for(let y=0;y<s.map.h;y+=st){const x=sh.line(y),sand=sh.sandTo?sh.sandTo(y):x+8;D.rect(0,y,x+4,y+st,K.none);D.rect(x+4,y,sand,y+st,K.sand);}}
 for(const b of s.waterBodies||[]){
  if(!b||!b.bbox||typeof b.depthAt!=='function'||b.kind==='sea'&&sh)continue;
  const x0=Math.max(0,b.bbox.x0),x1=Math.min(s.map.w,b.bbox.x1),y0=Math.max(0,b.bbox.y0),y1=Math.min(s.map.h,b.bbox.y1),st=Math.max(.5,s.map.w/W*2);
  for(let y=y0;y<y1;y+=st)for(let x=x0;x<x1;x+=st)if(b.depthAt(x+st/2,y+st/2)>-.05)D.rect(x,y,x+st,y+st,K.none);
 }
 /* the ground laid over the open ground by whoever made the map (sim.grounds: a circuit's mown verges and its gravel
    traps), each a kind by its name over a polygon or along a line of a width, in the list's order; snow lies on it as on
    the open ground. Roads and buildings go over it. */
 for(const g of s.grounds||[]){const k=g&&K[g.kind];if(k==null)continue;if(g.poly)D.poly(g.poly,open(k));else if(g.line)D.line(g.line,g.width||4,open(k),true);}
 /* the roads: every pavement first, then every carriageway over them by its surface, narrowest first (as ground-kind.js
    roads()) */
 const roads=s.roads||[];
 for(const rd of roads)if(rd&&rd.points&&rd.pave>0&&rd.kind!=='bulb')(D.line       )(rd.points,rd.width+2*rd.pave,K.flags);
 const order=roads.map((rd     ,i     )=>[rd,i]).filter(([rd]     )=>rd&&rd.points).sort((a     ,b     )=>(a[0].width||0)-(b[0].width||0)||a[1]-b[1]).map((p     )=>p[0]);
 for(const rd of order){
  if(rd.kind==='bulb'){const a=rd.points[0],b=rd.points[rd.points.length-1];D.disc((a[0]+b[0])/2,(a[1]+b[1])/2,rd.width/2,surfaceOf(rd));}
  else if(rd.track&&rd.surface==null){(D.line       )(rd.points,rd.width||4,open(K.grass));
   /* (Roads) a track as wheels wear it: two bare ruts 1.6 m apart, half a metre wide, grass on the hump and at the sides
      (ground-kind.js lays the same for the drawing) */
   const Q=rd.points;for(const o of [-.8,.8])for(let i=0;i+1<Q.length;i++){const a=Q[i],b=Q[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!(L>1e-6))continue;
    const nx=-(b[1]-a[1])/L*o,ny=(b[0]-a[0])/L*o;(D.line       )([[a[0]+nx,a[1]+ny],[b[0]+nx,b[1]+ny]],.5,K.earth);}}
  else (D.line       )(rd.points,rd.width||4,surfaceOf(rd));
 }
 /* the buildings: a strip of trodden earth round each, and inside its walls the ground as it was drawn */
 for(const b of s.buildings||[]){if(!(b.w>0&&b.d>0))continue;if(!L.snow)D.rect(b.x-b.w/2-1.2,b.y-b.d/2-1.2,b.x+b.w/2+1.2,b.y+b.d/2+1.2,K.earth);}
 for(const b of s.buildings||[]){if(!(b.w>0&&b.d>0))continue;D.rect(b.x-b.w/2,b.y-b.d/2,b.x+b.w/2,b.y+b.d/2,K.none);}
 return true;
}
S.groundLook=groundLook;S.groundGrass=grassOf;S.groundStand=standRatio;S.groundPaint=groundPaint;S.groundKinds=K;
/* (Green) the open ground's field for the drawing (gl-core.js OPEN_GLSL): its bands and the four octaves' salts, or null
   where the open ground is not this field's (snow, a map its own file paints) */
/* ...and the field itself at a point, for a reader whose cell is `cell` metres */
S.groundFieldAt=(s     ,x     ,y     ,cell     )=>fieldRow(fieldOcts(s,cell||.05),y,x,0,1,new Float64Array(1))[0];
S.groundOpen=(s     )=>{const L=groundLook(s);if(L.snow||authored(s))return null;const seed=(s.operationSeed|0)>>>0;
 return{bands:bandsOf(L,kept(s)),salts:FIELD_OCT.map(([f,salt,more])=>((seed^salt)^more)>>>0)};};

/* ---- the battle's grid ---------------------------------------------------------------------------------------------- */
/* the cell: half a metre, coarser over a big map (at most 1024 cells across) */
const cellOf=(s     )=>Math.max(.5,Math.max(s.map.w,s.map.h)/1024);
/* Built when first asked (the battle's first look, or the drawing's first frame), from the map as it stands then, and
   again only for another map, biome or day (the Old Coast raises its window's map inside the battle). A stand of corn
   (stands.js) is its own concealment: the sward leaves its ground alone. */
P.swardGrid=function(){
 const G0=this._sward;
 if(G0&&G0.map===this.map&&G0.biome===this.biome&&G0.season===this.season&&G0.weather===this.weather&&G0.when===(this.atlas&&this.atlas.when)&&(STALK.on!==true||G0.snow===this.snow))return G0;
 const key=this.operationSeed+':'+this.map.w+'x'+this.map.h;
 const t0=Date.now(),c=cellOf(this),w=Math.max(1,Math.ceil(this.map.w/c)),h=Math.max(1,Math.ceil(this.map.h/c));
 const kind=new Uint8Array(w*h),G={w,h,data:kind};
 groundPaint(this,G,{places:true});
 const L=groundLook(this),hgt=new Uint8Array(w*h),seed=((this.operationSeed|0)^0x2b5a17)>>>0,ratio=standRatio(L);
 const byKind=[];for(let k=0;k<18;k++)byKind[k]=grassOf(L,k);
 /* (Green) the ground laid as grazed (sim.grounds' `graze`, a pasture's: country.js): stock keep the sward to about that
    height (m), and leave the tussocks round their dung and the rushes standing (EST: a grazed pasture 5 to 15 cm, its
    rejected clumps 20 to 40); a cell takes the pasture it is in */
 const grazed=(this.grounds||[]).filter((g     )=>g&&g.graze>0&&g.poly),gmask=grazed.length?new Uint8Array(w*h):null;
 if(gmask){const D=painter({w,h,data:gmask},this);grazed.slice(0,255).forEach((g     ,i     )=>D.poly(g.poly,i+1));}
 /* (What grows) and what turf there is stands shorter the colder its summer (rock.ts grows: tall) */
 const GW=growsOf(this);
 let maxH=0;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const q=j*w+i,g=kind[q]===K.snow?null:byKind[kind[q]];if(!g||!(g.len>0)||!N.leaf[kind[q]])continue;
  const x=(i+.5)*c,y=(j+.5)*c;
  /* the tussock: a patch a few metres across, 0.55 to 1.15 of the kind's height */
  const t=vn(x/2.6,y/2.6,seed)*.7+vn(x/.9,y/.9,seed^0x51ed)*.3;let top=g.len*ratio*(.55+.6*(1-g.patch+g.patch*t));
  if(gmask&&gmask[q]){const gz=grazed[gmask[q]-1].graze;top=Math.min(top,gz*(.5+.8*t)+(t>.7?(t-.7)/.3*gz*1.6:0));}
  if(GW)top*=GW.GR.tall(GW.z(x,y));
  const cm=Math.round(top*100);hgt[q]=cm>255?255:cm;if(top>maxH)maxH=top;
 }
 /* (Breaking trail) Under the snow (snow.ts sim.snow), last year's grass: its kinds and heights as the open ground would be
    without the snow (the late autumn's look, the same tussocks, the pastures grazed as they were), and the battle's grass
    there what of it stands out of the snow, its top over the snow's surface. A wind-scoured crust holds a stubble of
    stalks, a meadow under a hand of snow most of its stems' height, a lee none. The cell stays snow. */
 let stalks=0;
 if(L.snow&&this.snow&&STALK.on===true&&S.snowFieldAt){
  const Lu=underSnow(L),Gu={w,h,data:new Uint8Array(w*h)};
  if(groundPaint(this,Gu,{places:true,look:Lu})){
   const ru=standRatio(Lu),bu=[];for(let k=0;k<18;k++)bu[k]=grassOf(Lu,k);
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const q=j*w+i,ku=Gu.data[q],g=bu[ku];if(kind[q]!==K.snow||!g||!(g.len>0)||!N.leaf[ku])continue;
    const x=(i+.5)*c,y=(j+.5)*c;
    const t=vn(x/2.6,y/2.6,seed)*.7+vn(x/.9,y/.9,seed^0x51ed)*.3;let top=g.len*ru*(.55+.6*(1-g.patch+g.patch*t));
    if(gmask&&gmask[q]){const gz=grazed[gmask[q]-1].graze;top=Math.min(top,gz*(.5+.8*t)+(t>.7?(t-.7)/.3*gz*1.6:0));}
    const out=top-S.snowFieldAt(this.snow,x,y);if(!(out>=.01))continue;
    const cm=Math.round(out*100);hgt[q]=cm>255?255:cm;if(out>maxH)maxH=out;stalks++;
   }
  }
 }
 if(this.stands&&this.stands.length&&this.standAt){for(let j=0;j<h;j++)for(let i=0;i<w;i++){const q=j*w+i;if(hgt[q]&&this.standAt((i+.5)*c,(j+.5)*c))hgt[q]=0;}}
 this._sward={key,c,w,h,kind,hgt,maxH,look:L,map:this.map,biome:this.biome,season:this.season,weather:this.weather,when:this.atlas&&this.atlas.when,snow:this.snow,stalks};
 N.stats.built++;N.stats.ms=Date.now()-t0;
 return this._sward;
};
/* What is laid at a point (sim.grounds): the last patch of the list that holds it (a polygon by the even-odd rule, a
   line by its half-width), or null. For anyone who must know more than its kind: how deep a bed of loose gravel is
   (the chassis's soil, a man's going). */
const inPoly=(P     ,x     ,y     )=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;};
const nearLine=(L     ,h     ,x     ,y     )=>{for(let i=0;i+1<L.length;i++){const a=L[i],b=L[i+1],dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy||1,t=clamp(((x-a[0])*dx+(y-a[1])*dy)/l2,0,1),px=a[0]+dx*t-x,py=a[1]+dy*t-y;if(px*px+py*py<=h*h)return true;}return false;};
P.groundLaidAt=function(x     ,y     ){
 const G=this.grounds;if(!G||!G.length)return null;
 for(let n=G.length-1;n>=0;n--){const g=G[n];if(!g)continue;
  if(!g._bb){let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;const pts=g.poly||g.line||[],h=g.poly?0:(g.width||4)/2;for(const p of pts){x0=Math.min(x0,p[0]-h);y0=Math.min(y0,p[1]-h);x1=Math.max(x1,p[0]+h);y1=Math.max(y1,p[1]+h);}Object.defineProperty(g,'_bb',{value:[x0,y0,x1,y1],enumerable:false});}
  const B=g._bb;if(x<B[0]||y<B[1]||x>B[2]||y>B[3])continue;
  if(g.poly?inPoly(g.poly,x,y):g.line&&nearLine(g.line,(g.width||4)/2,x,y))return g;}
 return null;
};
/* the grass at a point: its kind and the height it stands to (m), or null */
P.swardAt=function(x     ,y     ){
 const G=this.swardGrid(),i=Math.floor(x/G.c),j=Math.floor(y/G.c);if(i<0||j<0||i>=G.w||j>=G.h)return null;
 const q=j*G.w+i,h=G.hgt[q]/100;return h>0?{kind:G.kind[q],height:h}:null;
};
/* The grass's leaf along a line from a to b ({x, y, z} with z absolute), and the highest grass the line met (for what of
   a man stands over it). Only the part of the line low enough to be in grass is marched, at most N.steps samples, the
   ground under it taken from heightAt at every fourth sample and straight between. The first `skip` metres are the
   looker's own. */
P.swardLeafAlong=function(a     ,b     ,skip     ,out     ){
 const G=this.swardGrid();if(!(G.maxH>=N.least))return 0;
 const ga=this.heightAt(a.x,a.y),gb=this.heightAt(b.x,b.y),za=a.z-ga,zb=b.z-gb;
 const top=G.maxH+.3;if(za>top&&zb>top)return 0;
 const dx=b.x-a.x,dy=b.y-a.y,L2=Math.hypot(dx,dy),L=Math.hypot(dx,dy,b.z-a.z);if(L2<.5)return 0;
 /* where the line runs below the tallest grass plus a margin for the ground's rise and fall: between t0 and t1 */
 let t0=clamp((skip||0)/L,0,1),t1=1;
 if(Math.abs(zb-za)>1e-6){const tc=(top-za)/(zb-za);if(za>top)t0=Math.max(t0,tc);else if(zb>top)t1=Math.min(t1,tc);}
 if(t1<=t0)return 0;
 const n=Math.min(N.steps,Math.max(2,Math.ceil((t1-t0)*L2/G.c))),dt=(t1-t0)/n,seg=dt*L;
 let sum=0,hi=0,gPrev=0,gNext=0,tPrev=-1,tNext=-1;
 N.stats.marched++;
 for(let k=0;k<n;k++){
  const t=t0+(k+.5)*dt,x=a.x+dx*t,y=a.y+dy*t;
  const i=Math.floor(x/G.c),j=Math.floor(y/G.c);if(i<0||j<0||i>=G.w||j>=G.h)continue;
  const q=j*G.w+i,hc=G.hgt[q];if(!hc)continue;
  if(t>tNext){tPrev=t;gPrev=this.heightAt(x,y);const t2=Math.min(t1,t+dt*4);tNext=t2;gNext=this.heightAt(a.x+dx*t2,a.y+dy*t2);}
  const g=tNext>tPrev?gPrev+(gNext-gPrev)*(t-tPrev)/(tNext-tPrev):gPrev;
  const z=a.z+(b.z-a.z)*t-g,h=hc/100;
  if(z>=h)continue;
  sum+=seg*(N.leaf[G.kind[q]]||0);if(h>hi)hi=h;
  if(sum>8)break;   // e^(-1.15 x 8) is nothing left to see
 }
 if(out)out.hi=Math.max(out.hi||0,hi);
 return sum;
};
/* how much of v the grass lets u see, 0 to 1, the same look trees.js's foliageSee makes (from his eye to v's middle) */
const HIT={hi:0};
P.swardSee=function(u     ,v     ){
 if(!on()||!u||!v||v.vehicle)return 1;
 const G=this.swardGrid();if(!(G.maxH>=N.least))return 1;
 N.stats.asked++;
 const eyeZ=u.vehicle?(u.h||2)+.3:0;   // a vehicle's eye over its roof; a man's is eyeAt's, below
 const bodyZ=v.posture==='prone'?.25:v.posture==='crouch'?.65:1.05;
 const ex=u.leanX!=null&&u.lean?u.x+u.leanX:u.x,ey=u.leanY!=null&&u.lean?u.y+u.leanY:u.y;
 HIT.hi=0;
 const eye={x:ex,y:ey,z:this.zBase(u)+eyeZ+(u.z||0)},gv=this.heightAt(v.x,v.y)+(v.z||0);   // (Eye level 7.98) a hull's z is the world's: battlefield.js zBase
 /* a man's eye is the battle's one (operations.js eyeAt: lying, at his head), raised with him off the ground */
 if(!u.vehicle&&this.eyeAt){this.eyeAt(u,eye);eye.z+=(u.z||0);}
 /* (Vision points 7.99) a vehicle's is the place its seeing is done from (vision.ts), as the battle's line of sight has it */
 else if(u.vehicle&&this.visionEyeAt)this.visionEyeAt(u,eye);
 const path=this.swardLeafAlong(eye,{x:v.x,y:v.y,z:gv+bodyZ},N.skip,HIT);
 if(!(path>0))return 1;
 const hide=(S.treeModel&&S.treeModel.hide)||1.15,mid=CinderDMath.exp(-hide*path);
 /* what of him stands over the grass at his feet: the look to his head, and that share of him seen through whatever grass
    that look meets (the looker's own grass in front of his face hides the head as well as the middle) */
 const at=this.swardAt(v.x,v.y),hv=at?at.height:0,T=N.top,top=v.posture==='prone'?T.prone:v.posture==='crouch'?T.crouch:T.stand;
 const above=clamp((top-hv)/N.show,0,1);
 if(!(above>0))return mid;
 const pathTop=this.swardLeafAlong(eye,{x:v.x,y:v.y,z:gv+top-.1},N.skip,null);
 return Math.max(mid,above*CinderDMath.exp(-hide*pathTop));
};
const baseSee=P.foliageSee;
P.foliageSee=function(u     ,v     ){
 const f=baseSee?baseSee.call(this,u,v):1;
 if(!on()||!u||!v||v.vehicle)return f;
 const g=this.swardSee(u,v);
 return g<1?f*g:f;
};
/* a place's concealment from a threat (harbours, hides) gets the grass's too */
const baseConc=P.concealedAt;
P.concealedAt=function(p     ,threat     ,posture     ){
 const c=baseConc?baseConc.call(this,p,threat,posture):0;
 if(!on()||!threat||!p)return c;
 const g=this.swardSee({x:threat.x,y:threat.y,posture:'stand'},{x:p.x,y:p.y,posture:posture==='stand'?'stand':posture==='prone'?'prone':'crouch'});
 return g<1?1-(1-c)*g:c;
};
/* his pace's factor in grass: the crops' drag (stands.js) for the grass he stands in */
P.swardDrag=function(x     ,y     ){
 const at=this.swardAt(x,y);if(!at||at.height<N.least)return 1;
 const lf=N.leaf[at.kind]||0;
 return clamp(1-N.drag*lf/.5*Math.pow(clamp(at.height/N.hip,0,1.6),N.pow),N.dragMin,1);
};
const baseMove=P.movementFactor;
P.movementFactor=function(u     ){
 const f=baseMove.call(this,u);
 if(!on()||!u||u.vehicle||u.z>.5)return f;
 const k=this.swardDrag(u.x,u.y);
 return k<1?f*k:f;
};

/* ---- the wind: one field for every reader ---------------------------------------------------------------------------

   W(x, y, z, t), sampled by every reader at its own point and time: the smoke (tile by tile), a fire (at the fire), the
   drawing's grass, crowns, bushes and leaves, and later the aircraft at each lifting panel (Wings: design-work/wings-712,
   physics, "The air"). It is the battle's mean wind (environment.js, its 10 m wind) on the log profile the smoke field
   uses, u(z) = u10 ln(z/z0)/ln(10/z0), times a frozen field of turbulence carried along by the mean wind (Taylor's
   hypothesis): three value noises of the point less the wind's run since the battle began, each on its own salt of the
   operation seed, so every battle has its own gusts and never the battle's dice:
     m1, the gust on the wind's speed: two octaves of cells 22 m across (Dryden's length for the along-wind gust near the
         ground, L_u about 23 m at 10 ft: MIL-F-8785C) and a slow one ten times wider, the lulls and freshenings a minute
         or more long; stretched to -1..1, so that the speed is u (1 + 0.8 (gust - 1) m1), 0.6 to 1.4 of the mean nine times
         in ten in a gusty wind (gust 1.7: a turbulence of about a quarter of the mean, open country's);
     m2, the veer: the gust's own direction, up to 0.35 rad either way (about 20 degrees) in a gusty wind;
     m3, the vertical gust: sigma_w = 0.1 u20 (MIL-F-8785C, below 1000 ft), dying away below 2 m.
   The pattern is the same at every height (its sizes are the lowest hundred metres'); the larger scales aloft are Wings'
   to add. The noises are hashed in whole numbers and their lattices wrap every 4096 cells, so the GPU (gl-core.js
   GUST_GLSL) computes the same field from the salts and the wind's run handed over (S.gustRun). */
const GK_=.045,SLOW=10,WRAP=4096;
function gh(i     ,j     ,salt     ){let h=(Math.imul(i&(WRAP-1),0x27d4eb2d)^Math.imul(j&(WRAP-1),0x165667b1)^salt)>>>0;h=Math.imul(h^(h>>>15),0x85ebca6b)>>>0;h^=h>>>13;h=Math.imul(h,0xc2b2ae35)>>>0;h^=h>>>16;return(h>>>0)/4294967296;}
function gn(x     ,y     ,salt     ){const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,ux=fx*fx*(3-2*fx),uy=fy*fy*(3-2*fy);
 const a=gh(i,j,salt),b=gh(i+1,j,salt),c=gh(i,j+1,salt),d=gh(i+1,j+1,salt);return a+(b-a)*ux+(c-a)*uy+(a-b-c+d)*ux*uy;}
/* the three salts of a battle: [speed, veer, vertical] */
const saltsOf=(s     )=>{const k=((s&&s.operationSeed)|0)>>>0;return[(k^0x9e3779b9)>>>0,(Math.imul(k,0x85ebca6b)^0x7f4a7c15)>>>0,(Math.imul(k,0xc2b2ae35)^0x2545f491)>>>0];};
/* the wind's run by time t, in cells of the fast noise and of the slow one, each modulo its lattice: [fx, fy, sx, sy] */
function gustRun(s     ,t     ){const w=s&&s.wind||{x:0,y:0};const ox=(w.x||0)*t*GK_,oy=(w.y||0)*t*GK_,m=(v     )=>v-Math.floor(v/WRAP)*WRAP;
 return[m(ox),m(oy),m(ox/SLOW),m(oy/SLOW)];}
const stretch=(n     )=>{const m=(n-.5)*2.6;return m<-1?-1:m>1?1:m;};
/* the three shares at a point, each -1..1 */
function gustM(s     ,x     ,y     ,run     ,salts     ){
 const qx=x*GK_-run[0],qy=y*GK_-run[1],sx=x*GK_/SLOW-run[2],sy=y*GK_/SLOW-run[3];
 const m1=stretch(gn(qx,qy,salts[0])*.5+gn(qx*2.3+7,qy*2.3+7,salts[0])*.25+gn(sx+3,sy+3,salts[0])*.25);
 const m2=stretch(gn(qx*.7+11,qy*.7+11,salts[1])*.7+gn(sx+5,sy+5,salts[1])*.3);
 const m3=stretch(gn(qx*1.6+13,qy*1.6+13,salts[2]));
 return[m1,m2,m3];
}
const gustOf=(s     )=>{const w=s&&s.wind;return w?Math.max(0,Math.min(.8,(w.gust||1)-1)):0;};
/* the factor on the mean wind's speed at (x, y) and time t (the battle's seconds): 1 in a steady wind */
S.gustAt=function(s     ,x     ,y     ,t     ,run     ){
 const g=gustOf(s);if(!(g>0))return 1;
 return 1+.8*g*gustM(s,x,y,run||gustRun(s,t),saltsOf(s))[0];
};
/* the gust as a turn and a stretch of the mean wind's vector: [f cos a, f sin a], f the factor on its speed and a its veer;
   the wind there is (wx c - wy s, wx s + wy c) */
S.gustTurn=function(s     ,x     ,y     ,t     ,run     ,salts     ){
 const g=gustOf(s);if(!(g>0))return[1,0];
 const M=gustM(s,x,y,run||gustRun(s,t),salts||saltsOf(s)),f=1+.8*g*M[0],a=.35*Math.min(1,g/.6)*M[1];
 return[f*CinderDMath.cos(a),f*CinderDMath.sin(a)];
};
/* the roughness of the ground (m) and the log profile's share of the 10 m wind at height z, as the smoke field has them
   (smoke.ts airOf, smoke-field.ts windShare) */
const z0Of=(s     )=>{const env=s&&s.environment||(S.settings&&S.settings.environment)||'';return env==='urban'?.5:env==='woodland'?.3:.1;};
function shareAt(z     ,z0     ){
 const F=root.CinderSmokeField;if(F&&F.windShare)return F.windShare(z,z0);
 if(z<=z0*2)return .05;return Math.max(.05,Math.log(z/z0)/Math.log(10/z0));
}
/* W(x, y, z, t): the wind (m/s) at a point and a moment, {x, y, z}. With the gust model off, the mean wind on its profile,
   the same everywhere and always. */
P.windAt=function(x     ,y     ,z     ,t     ){
 const w=this.wind||{x:0,y:0};const sh=shareAt(Math.max(.05,z||0),z0Of(this)),ux=(w.x||0)*sh,uy=(w.y||0)*sh;
 const g=gustOf(this);
 if(!gustOn()||!(g>0))return{x:ux,y:uy,z:0};
 const tt=t==null?this.time:t,M=gustM(this,x,y,gustRun(this,tt),saltsOf(this)),f=1+.8*g*M[0],a=.35*Math.min(1,g/.6)*M[1];
 const c=CinderDMath.cos(a),sn=CinderDMath.sin(a),u20=Math.hypot(w.x||0,w.y||0)*shareAt(6.1,z0Of(this));
 return{x:f*(ux*c-uy*sn),y:f*(ux*sn+uy*c),z:.1*u20*1.4*M[2]*Math.min(1,(z||0)/2)};
};
S.windAt=(s     ,x     ,y     ,z     ,t     )=>P.windAt.call(s,x,y,z,t);
/* (Mic wind) the ground's roughness the wind's profile and its turbulence are reckoned by (m), for whoever needs it */
S.groundRoughness=(s     )=>z0Of(s);
S.gustRun=gustRun;S.gustSalts=saltsOf;S.gustShares=gustM;
Object.defineProperty(S,'gustOn',{get:()=>gustOn(),configurable:true});
})(typeof globalThis!=='undefined'?globalThis:this);
